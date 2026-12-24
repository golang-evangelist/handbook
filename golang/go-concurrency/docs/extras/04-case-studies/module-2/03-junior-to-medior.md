# Case study — Junior to intermediate: Wait returned and the slice was short

> **Level:** junior to intermediate · **Module:** 2
>
> **Scenario:** `Add` runs inside the goroutine, `Wait` returns, and a shared slice is read as if `Wait` published it
>
> **Tools in scope:** `sync.WaitGroup`, `WaitGroup.Go`. Lesson: [03-waitgroup.md](../../../module-2/03-waitgroup.md)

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

A batch of ten jobs should append an id onto one slice, and `main` should print the length after `Wait`. `Add` was placed inside the goroutine so it would sit "next to `Done`." The same slice is the only place results are stored. There is no channel. You are asked to say what `Wait` guarantees before the flaky length is blamed on the printer.

---

<a id="symptom"></a>
# Symptom

The printed length is anywhere from 0 to 9, and the ids that made it in are in no particular order. In 500 measured runs on Go 1.27.3 it was 0 in 242 runs and never 10. `Wait` has no error to inspect, so a zero length looks like a successful empty batch. In 42 of those 500 runs the process crashed instead, with `panic: sync: WaitGroup is reused before previous Wait has returned` (36) or `panic: sync: WaitGroup misuse: Add called concurrently with Wait` (6). `go run -race` reports a data race on every run. `go vet` already flags the code: `WaitGroup.Add called from inside new goroutine`. A missing `Done` is a different failure: `Wait` never returns, and an otherwise idle process prints `fatal error: all goroutines are asleep - deadlock!`. An extra `Done` panics with `sync: negative WaitGroup counter`. Sleep before the print changes which length you happen to see. It does not publish the slice.

---

<a id="reproduction"></a>
# Reproduction

```go
var wg sync.WaitGroup
var out []int
for i := 0; i < 10; i++ {
	go func(v int) {
		wg.Add(1)
		defer wg.Done()
		out = append(out, v)
	}(i)
}
wg.Wait()
fmt.Println(len(out))
```

`Wait` can observe a zero counter and return before any `Add`. The print then runs while the goroutines are still appending, or before they start. Even after you move `Add` before `go`, the appends race with each other and lose elements: in 200 runs of that version the length was 10 only 87 times. `Wait` still carries no value.

---

<a id="wrong-design"></a>
# Wrong design

`Add` inside the goroutine has no agreement with `Wait`. `defer Done()` is right only once `Add` has already happened in the caller. Reading `out` after `Wait` treats the barrier as a publication of the slice. It is not. `errgroup` is not this module's tool, and a mutex is not the repair in this module. `time.Sleep` after `Wait` is not synchronization. Copying the `WaitGroup` by value would make `Done` hit a different counter, so `Wait` on the original would not return.

`WaitGroup.Go` does `Add`, the `go`, and `Done`. The function passed to `Go` must not panic: `Go` recovers only to panic again without calling `Done`, so the program crashes. A panic is not how this batch reports a failed job.

---

<a id="correct-design"></a>
# Correct design

`Add` before `go`. `defer Done()` in the goroutine. Send each id on a channel. After `Wait`, one receiver appends. The buffer has room for all ten sends, so each send completes before its `Done`, `Wait` returns once all ten are in the buffer, and the single consumer drains them after `close`. With a smaller buffer, receive in `main` while a separate goroutine runs `Wait` and then `close(ch)`.

```go
ch := make(chan int, 10)
var wg sync.WaitGroup
for i := 0; i < 10; i++ {
	wg.Add(1)
	go func(v int) {
		defer wg.Done()
		ch <- v
	}(i)
}
wg.Wait()
close(ch)
for v := range ch {
	out = append(out, v)
}
```

`Squares` and `Gather` in `examples/module-2/waitgroup` are the `WaitGroup.Go` form of "start N, then `Wait`". Each goroutine there writes only its own slot of the result slice, which is the other safe publication. The return of the function synchronizes before the `Wait` it unblocks.

---

<a id="what-to-measure"></a>
# What to measure

On the reproduction, `go run -race` reports the race, and a loop of runs shows several lengths and the occasional `WaitGroup` misuse panic. On the repair, `-race` is clean and `len(out)` is 10 on every run. The set of ids is `0..9` with no duplicates. No `time.Sleep`, no `errgroup`. Compare with `go test -race ./examples/module-2/waitgroup`, run from `golang/go-concurrency`, and leave that package unchanged.

---

<a id="checklist"></a>
# Checklist

- [ ] Named "Wait may see zero" and "the slice still races" before the run
- [ ] `-race` failed on the shared append and passed on the channel
- [ ] Length 10 from the channel version, with `Add` before `go`
- [ ] No mutex, no `errgroup`, no `Sleep`
