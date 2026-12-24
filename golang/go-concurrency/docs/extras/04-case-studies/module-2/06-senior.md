# Case study — Senior: fan-in without done

> **Level:** senior · **Module:** 2
>
> **Scenario:** copy goroutines only do `out <- v`, and the consumer stops after one value
>
> **Tools in scope:** fan-out, `Merge(done, inputs)`. Lessons: [06-fan-out.md](../../../module-2/06-fan-out.md), [07-fan-in.md](../../../module-2/07-fan-in.md)

---

# Contents

- [Context](#context)
- [Symptom](#symptom)
- [Reproduction](#reproduction)
- [Wrong design](#wrong-design)
- [Correct design](#correct-design)
- [What to measure](#what-to-measure)
- [Checklist](#checklist)

---

<a id="context"></a>
# Context

Two producers each own a channel. A handler should take the first merged value and return. Workers upstream share one `jobs` channel, which is fan-out: each job is received once, not broadcast. The join is the bug. The merge starts a proxy per input. The proxy ranges the input and sends on `out`. There is no `done`. The process is a server, so `main` does not exit when the handler returns. `examples/module-2/fanin.Merge` is the function that already takes `done <-chan struct{}`.

---

<a id="symptom"></a>
# Symptom

Each request that returns early leaves goroutines behind. The next `out <- v` has no receiver, so the proxy blocks. `defer wg.Done()` does not run. `Wait` does not return. `close(out)` does not run. The deadlock detector stays quiet because the server is still runnable. `close` on the producer's channel does not kill a proxy that is already blocked on `out`. A nil `done` does not help: a nil case never fires. The leak remains for any consumer that stops before both inputs close and before `out` is drained.

---

<a id="reproduction"></a>
# Reproduction

```go
func merge(cs ...<-chan int) <-chan int {
	out := make(chan int)
	var wg sync.WaitGroup
	wg.Add(len(cs))
	for _, c := range cs {
		go func(ch <-chan int) {
			defer wg.Done()
			for v := range ch {
				out <- v
			}
		}(c)
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}
```

The handler does `v := <-merge(a, b)` and returns. `a` and `b` stay open, or their owners keep sending. The proxy that took the first value loops and blocks on the next send. Fan-out of `jobs` can be correct in the same process. Nine jobs and three workers still add up to nine receives. That count does not close this leak.

---

<a id="wrong-design"></a>
# Wrong design

The proxy treats a send as something that will complete because "someone is listening." The listener left. Sleeping in the handler does not receive the next value. A huge buffer on `out` hides the blocked send until the buffer fills, which is the next level's mistake, and it is not an owner for `close`. Each proxy calling `close(out)` panics with `close of closed channel`. Closing `a` or `b` inside the proxy races the real owner. Context is course module 3. This module's stop is already on `Merge`. Importing `context` is not required, and `errgroup` is not the closer.

---

<a id="correct-design"></a>
# Correct design

Use `fanin.Merge(done, a, b)`. The handler owns `done` and closes it when it stops reading. Each proxy selects on `done` around the receive and around the send. One goroutine still closes `out` after `Wait`. If `<-done` and the send are both ready, either case may run; once the handler has left, the send has no receiver and is not ready, so the closed `done` is the case that proceeds.

```go
done := make(chan struct{})
out := fanin.Merge(done, a, b)
v := <-out
close(done)
for range out { // join: out closes after every proxy has returned
}
use(v)
```

The owners of `a` and `b` need the same stop. A producer that keeps doing `a <- v` after the proxies have left is blocked on its own send, and it leaks just like the old proxy did. Each owner creates its channel, selects on `done` around its send, and closes its channel once:

```go
a := make(chan int)
go func() {
	defer close(a)
	for i := 0; ; i++ {
		select {
		case <-done:
			return
		case a <- i:
		}
	}
}()
```

A nil `done` is safe only when every input closes and the consumer reads `out` until it closes. This handler does not do that. Values from one input keep their order, because one proxy forwards that input; values from different inputs interleave. `TestMergeStopsWhenConsumerLeavesWhileSending` in `examples/module-2/fanin` checks exactly this scenario: a proxy holding a value with nobody to receive it still returns when `done` closes.

---

<a id="what-to-measure"></a>
# What to measure

Record `runtime.NumGoroutine` before the handler. After `close(done)`, join first (drain `out` until it closes), then poll the count with `runtime.Gosched()` until it is back at the baseline or a deadline passes: a goroutine that has just returned can still be counted for a moment. Measured on Go 1.27.3 with owners that do not watch `done`: baseline 1, 6 right after `close(done)`, and still 3 after the proxies were gone (`main` plus the two blocked owners). With the owners above, the count returns to the baseline on every run, also under `-race`. The reproduction climbs with each request and stays up. `go test -race ./examples/module-2/fanin` passes. One closer for `out`.

---

<a id="checklist"></a>
# Checklist

- [ ] Named the blocked `out <- v` before the run
- [ ] Goroutine count stayed high without `done`, and returned to baseline once the proxies and the owners stopped on `done` and you joined before counting
- [ ] `Merge(done, inputs)` matches `examples/module-2/fanin`, file untouched
- [ ] No `context` import, no `Sleep`, no second `close(out)`
