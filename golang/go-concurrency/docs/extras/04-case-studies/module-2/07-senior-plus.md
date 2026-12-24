# Case study — Senior+: the queue that hid the block

> **Level:** senior+ · **Module:** 2
>
> **Scenario:** a million-slot buffer, a consumer that leaves `range` early, and `Add` after `Wait` already saw zero
>
> **Tools in scope:** backpressure, `done <-chan struct{}`, `WaitGroup`. Lesson: [module 2](../../../module-2/README.md)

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

A pool of two workers reads `jobs` and sends doubles on `results`. The consumer wants ten values and then is done with the stream. The first review said the producer "must not block," so `jobs` was created with capacity `1_000_000`. The follow-up saw workers still alive after the `break` and called `Wait` on a group that had already returned at zero, then `Add`. The stop someone reached for was `context`. This module does not import it. The stop is `done`.

---

<a id="symptom"></a>
# Symptom

The producer sends a thousand jobs and returns, so the block is invisible until the buffer is enormous or the process holds a large queue. After `break`, a worker sits in `results <-`. `close(jobs)` does not kill it. `close` does not kill a goroutine. If the rest of the process stays up, the worker leaks and the deadlock detector stays quiet. If nothing else is runnable, the runtime prints `fatal error: all goroutines are asleep - deadlock!`. Closing `results` under that send panics: `send on closed channel`. The `Wait` that already observed zero has returned. The later `Add` starts a new count. It does not pull that finished `Wait` back into a block.

---

<a id="reproduction"></a>
# Reproduction

```go
jobs := make(chan int, 1_000_000)
results := make(chan int)
var wg sync.WaitGroup
wg.Wait() // already zero; this call returns
wg.Add(2)
for range 2 {
	go func() {
		defer wg.Done()
		for j := range jobs {
			results <- j * 2
		}
	}()
}
for i := 0; i < 1000; i++ {
	jobs <- i // returns; the block is hidden in the buffer
}
seen := 0
for v := range results {
	seen++
	_ = v
	if seen == 10 {
		break // receiver gone; a worker blocks in results <-
	}
}
```

The first `Wait` returns before `Add`. Nothing waits after the workers start. The thousand sends return. `break` drops the only receiver, and the next `results <-` blocks. `close(jobs)` would not kill that worker. Run this fragment as `main` and the process can exit on the way out, which hides the blocked send. Keep another goroutine runnable and the worker remains. A `default` loop on the producer would occupy a P instead of applying pressure. That is not the repair.

---

<a id="wrong-design"></a>
# Wrong design

Capacity `1_000_000` stores the queue in memory. The send after a full buffer still blocks. `break` is a local exit from `range`. It is not a signal the workers can see. `time.Sleep` after `break` does not receive the blocked value. Sleep is not synchronization. `Add` after a zero `Wait` does not cover the goroutines that the finished `Wait` missed. `errgroup` is not this module's tool. Context is course module 3. Importing it is not required to let these workers return.

---

<a id="correct-design"></a>
# Correct design

`jobs` is unbuffered, or a small capacity you can justify. `Add` runs before `go`. Every goroutine that sends or receives on behalf of this stream watches `done`: the producer around `jobs <- i`, and each worker around the receive from `jobs` and around the send on `results`. A worker that only guards its send can still sit in the receive while the producer is stuck, and a producer that does not watch `done` stays blocked on `jobs <- i` after the workers have left. Measured with only the worker's send guarded: baseline 1, still 2 goroutines after `Wait` in 10 of 10 runs, which is the leaked producer.

```go
prod.Add(1)
go func() { // producer: owns jobs
	defer prod.Done()
	defer close(jobs)
	for i := 0; i < 1000; i++ {
		select {
		case <-done:
			return
		case jobs <- i:
		}
	}
}()
for range 2 {
	wg.Add(1)
	go func() { // worker
		defer wg.Done()
		for {
			select {
			case <-done:
				return
			case j, ok := <-jobs:
				if !ok {
					return
				}
				select {
				case <-done:
					return
				case results <- j * 2:
				}
			}
		}
	}()
}
go func() { wg.Wait(); close(results) }() // the one closer
```

The consumer reads ten values, closes `done`, and leaves the loop. To join, it drains `results` until the closer closes it, and waits for the producer with `prod.Wait()`. If both cases of a `select` are ready, the choice is still pseudo-random; the next loop iteration sees `done` closed. No `context` import.

---

<a id="what-to-measure"></a>
# What to measure

An unbuffered send with no receiver prints `fatal error: all goroutines are asleep - deadlock!` under plain `go run`, hangs under `-race`, and hangs until `panic: test timed out` under `go test`. The million-slot send of 1000 values returns, which is the hidden block, not a proof that the producer cannot block. After `close(done)`, drain `results`, call `prod.Wait()`, then poll `runtime.NumGoroutine` with `runtime.Gosched()` until it matches the baseline or a deadline passes. With the design above it matched on 20 of 20 runs, also under `-race`. A log line between the early `Wait` and the late `Add` runs before the workers are counted. The second round of the pool calls `Add` only after the previous `Wait` has returned, then `Wait`s again.

---

<a id="checklist"></a>
# Checklist

- [ ] Named the hidden block, the stuck send, and the finished `Wait` before the run
- [ ] `close(done)`, with `done` watched by the producer and by both worker operations, plus a join, brings the goroutine count back
- [ ] `Add` for the round sits before `go`, and the `Wait` that matters comes after
- [ ] No `context` import, no `errgroup`, no `Sleep`, buffer not a million
