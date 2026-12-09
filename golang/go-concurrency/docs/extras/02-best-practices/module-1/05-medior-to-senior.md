# Best practices — Intermediate to senior

> **Level:** intermediate to senior
>
> **Time:** about 10 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — leaving `range` early blocks the sender; a stage does not close a channel it was given; direction in the API
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. Keep receiving until the input ends. Close only the channel this stage created.

`Double` in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) ranges `in <-chan int` and closes `out` only.

---

## Contents

- [Do not return from range while the sender still has values](#do-not-return-from-range-while-the-sender-still-has-values)
- [Close the channel this stage created](#close-the-channel-this-stage-created)
- [Accept the input as receive-only](#accept-the-input-as-receive-only)
- [Return the output as receive-only](#return-the-output-as-receive-only)
- [Leave chan T with the owner](#leave-chan-t-with-the-owner)
- [Remember that chan-send still allows close](#remember-that-chan-send-still-allows-close)

---

<a id="do-not-return-from-range-while-the-sender-still-has-values"></a>
## Do not return from range while the sender still has values

An early `return` stops receiving. The next unbuffered send, or the next send into a full buffer, blocks. The sender's `defer close` has not run, because the sender has not returned. Drain the input. Ignore values you do not want to forward.

Wrong:

```go
for v := range in {
	if v < 0 {
		return // sender blocks on the next send; its close never runs
	}
	out <- v
}
```

Correct:

```go
for v := range in {
	if v < 0 {
		continue
	}
	out <- v
}
```

---

<a id="close-the-channel-this-stage-created"></a>
## Close the channel this stage created

`defer close` names `out`, the channel this function made. Closing `in` panics the owner's next send or the owner's own `close`. `Double` closes only its output. `TestDoubleClosesOwnOutput` depends on that.

Wrong:

```go
func KeepPositive(in chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(in) // this stage did not create in
		for v := range in {
			if v >= 0 {
				out <- v
			}
		}
	}()
	return out
}
```

Correct:

```go
func KeepPositive(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			if v >= 0 {
				out <- v
			}
		}
	}()
	return out
}
```

---

<a id="accept-the-input-as-receive-only"></a>
## Accept the input as receive-only

`<-chan T` makes `close(in)` and `in <- v` fail to compile. That is the stage's permission. The same queue sits behind the caller's `chan T`.

Wrong:

```go
func Double(in chan int) <-chan int { // close(in) would compile here
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			out <- v * 2
		}
	}()
	return out
}
```

Correct:

```go
func Double(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			out <- v * 2
		}
	}()
	return out
}
```

---

<a id="return-the-output-as-receive-only"></a>
## Return the output as receive-only

The caller of the stage receives and must not close or send. Returning `chan T` hands the caller the right to close a channel the stage is still sending on.

Wrong:

```go
func Double(in <-chan int) chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			out <- v * 2
		}
	}()
	return out // caller can close out under the sender
}
```

Correct:

```go
func Double(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			out <- v * 2
		}
	}()
	return out
}
```

---

<a id="leave-chan-t-with-the-owner"></a>
## Leave chan T with the owner

The function that calls `make` keeps the bidirectional value long enough to send and to close. It passes `<-chan T` to the next stage. `Generate` returns `<-chan int` and closes inside the goroutine that owns the sends.

Wrong:

```go
func Generate(n int) chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for i := range n {
			out <- i
		}
	}()
	return out // caller and Generate can both close
}
```

Correct:

```go
func Generate(n int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for i := range n {
			out <- i
		}
	}()
	return out
}
```

---

<a id="remember-that-chan-send-still-allows-close"></a>
## Remember that chan-send still allows close

`chan<- T` permits `close`. Two helpers with that type can both compile a `close`. Direction does not count closers. Give readers `<-chan T`. Keep a single closer in the owner, and do not pass a send-only channel to code that might shut the stream.

Wrong:

```go
func worker(out chan<- int) {
	out <- 1
	close(out) // compiles, and a second worker panics
}
```

Correct:

```go
func worker(out chan<- int, done chan<- struct{}) {
	out <- 1
	done <- struct{}{}
}
```

The owner receives every `done` and closes `out` once. `worker` never closes.

---

**Lessons:** [05 — Channel directions](../../../module-1/05-channel-directions.md) · [06 — Range over a channel](../../../module-1/06-range-over-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/05-medior-to-senior.md) · [Exercises](../../03-exercises/module-1/05-medior-to-senior.md) · [Case study](../../04-case-studies/module-1/05-medior-to-senior.md)

**Levels:** ← [04 Intermediate](04-medior.md) · [Level map](README.md) · [06 Senior](06-senior.md) →
