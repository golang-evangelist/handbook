# Case study — Intermediate to senior: the discount stage closed the inlet

> **Level:** intermediate to senior
>
> **Time:** about 20–30 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — leaving `range` early blocks the sender; a stage does not close a channel it was given; direction in the API
>
> **Scenario:** a discount stage returns on the first negative price and closes the channel the generator still owns
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. The stage keeps reading. It closes only the channel it created.

`Double` in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) is the shape to copy: `in <-chan int`, `defer close(out)`.

---

## Contents

- [Context](#context)
- [Symptom](#symptom)
- [Reproduction](#reproduction)
- [Wrong design](#wrong-design)
- [Correct design](#correct-design)
- [What to measure](#what-to-measure)
- [Checklist](#checklist)

---

<a id="context"></a>
## Context

Prices move through a small pipeline. The generator sends `8, 4, -1, 2`, then closes, then signals `ack` so the caller knows the generator returned. `ApplyDiscount` is supposed to drop negatives and pass the rest on. The first version returns on `-1`. A follow-up, still wrong, takes `chan int` and closes the inlet so the generator will "stop."

---

<a id="symptom"></a>
## Symptom

- The log shows `8` and `4`. It never shows `2`.
- `main` blocks on `ack`, and a plain run stops with `fatal error: all goroutines are asleep - deadlock!` (exit status 2).
- The `close` after the generator's loop does not run, because the generator is stuck on the send of `2`.
- The version that closes the inlet crashes instead with `panic: send on closed channel` in the generator (300 of 300 runs). If the generator used `defer close(in)`, a nested `panic: close of closed channel` would follow.

---

<a id="reproduction"></a>
## Reproduction

```go
package main

import "fmt"

func ApplyDiscount(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			if v < 0 {
				return
			}
			out <- v
		}
	}()
	return out
}

func main() {
	in := make(chan int)
	out := ApplyDiscount(in)
	ack := make(chan struct{})
	go func() {
		for _, v := range []int{8, 4, -1, 2} {
			in <- v
		}
		close(in)
		ack <- struct{}{}
	}()
	for v := range out {
		fmt.Println(v)
	}
	<-ack
}
```

The stage sends `8` and `4`, receives `-1`, and returns. `defer close(out)` runs, so `main`'s range ends. The generator is blocked in `in <- 2`, so the `close(in)` after the loop never runs and `ack` is never sent. `main` waits on `ack`. Every goroutine is asleep, and a plain run prints `fatal error: all goroutines are asleep - deadlock!`.

---

<a id="wrong-design"></a>
## Wrong design

Leaving `range` removed the receiver the next send needs. On this unbuffered inlet the sender parks in `in <- 2`, so the `close` written after the loop does not run. A `defer close` in that same function would not run either, for the same reason: the function has not returned. Closing `out` made the downstream range look finished. The inlet was not finished.

Closing `in` from the stage is the other wrong repair. The stage did not create `in`. The generator's next send panics. A `close` from the generator after that, or a `defer close` that runs because the send panicked, panics again on a channel that is already closed. `Double` never closes the channel it was given. `TestDoubleClosesOwnOutput` sums `Double(Generate(4))` to `12` because each stage closes only its own output.

A signature of `chan int` compiles that mistaken `close`. `<-chan int` does not. `chan<- int` would still allow `close`, so a send-only helper is not a closer-counter. The bidirectional channel stays with the generator.

---

<a id="correct-design"></a>
## Correct design

The stage ranges until the inlet is closed and empty. It skips negatives and still receives them, so the generator can send `2`, close, and send `ack`. The stage closes `out` only.

```go
func ApplyDiscount(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			if v < 0 {
				continue
			}
			out <- v
		}
	}()
	return out
}
```

Downstream sees `8`, `4`, `2`. `<-ack` returns because the generator left the send of `2`. The early `return` is gone. No later package is imported to stop the generator. At this level, the protocol is to keep reading.

---

<a id="what-to-measure"></a>
## What to measure

Assert the output slice `[8 4 2]` and assert that `ack` is received. A test that only looks at `out` can pass while the generator is still blocked, if the test returns when `out` closes. Receive `ack` in the test.

`ApplyDiscount` must not contain `close(in)`. `go test` of a draft that takes `chan int` and calls `close(in)` is not a green bar. Run `go test -race ./examples/module-1/pipeline` from `golang/go-concurrency` so `TestDoubleClosesOwnOutput` still holds.

---

<a id="checklist"></a>
## Checklist

- [ ] The stage does not return from `range` while the generator still has values
- [ ] The stage's parameter is `<-chan int` and its result is `<-chan int`
- [ ] `defer close` names the channel the stage created
- [ ] The generator's `ack` is received, so its `close` ran
- [ ] `Double` remains the pipeline check: it does not close `Generate`'s channel

---

**Lessons:** [05 — Channel directions](../../../module-1/05-channel-directions.md) · [06 — Range over a channel](../../../module-1/06-range-over-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/05-medior-to-senior.md) · [Best practices](../../02-best-practices/module-1/05-medior-to-senior.md) · [Exercises](../../03-exercises/module-1/05-medior-to-senior.md)

**Levels:** ← [04 Intermediate](04-medior.md) · [Level map](README.md) · [06 Senior](06-senior.md) →
