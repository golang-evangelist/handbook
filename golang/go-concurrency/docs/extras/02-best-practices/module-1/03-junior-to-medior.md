# Best practices — Junior to intermediate

> **Level:** junior to intermediate
>
> **Time:** about 10 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — `range`, `close` ends the stream, zero is data, the `ok` result
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. One producer closes its own channel.

`Generate` and `TestZeroIsData` in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) are the checks for this level.

---

## Contents

- [Close so range can end](#close-so-range-can-end)
- [Defer the close in the producer](#defer-the-close-in-the-producer)
- [Keep a sent zero](#keep-a-sent-zero)
- [Use ok when you receive by hand](#use-ok-when-you-receive-by-hand)
- [Make and close an empty stream](#make-and-close-an-empty-stream)
- [Let range receive, and let the owner close](#let-range-receive-and-let-the-owner-close)

---

<a id="close-so-range-can-end"></a>
## Close so range can end

`for v := range ch` stops when `ch` is closed and empty. If the producer returns without `close`, the loop waits. `range` does not invent that end.

Wrong:

```go
func feed() <-chan int {
	ch := make(chan int)
	go func() {
		ch <- 4
		ch <- 0
		ch <- 2
	}()
	return ch
}
```

Correct:

```go
func feed() <-chan int {
	ch := make(chan int)
	go func() {
		defer close(ch)
		ch <- 4
		ch <- 0
		ch <- 2
	}()
	return ch
}
```

---

<a id="defer-the-close-in-the-producer"></a>
## Defer the close in the producer

`defer close(ch)` runs when the producer returns, after the sends, including when `n == 0` and the send loop never runs. That is `Generate` in `examples/module-1/pipeline`.

Wrong:

```go
func Generate(n int) <-chan int {
	out := make(chan int)
	go func() {
		for i := range n {
			out <- i
		}
		// n == 0 skips the loop and also skips a close written inside it
	}()
	return out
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

<a id="keep-a-sent-zero"></a>
## Keep a sent zero

`0` on a `chan int` can be a quantity that was sent. Stopping the loop there drops that update and leaves the sender of the next value without a receiver. `TestZeroIsData` sends `0` then `1` and expects both.

Wrong:

```go
for {
	q := <-ch
	if q == 0 {
		break
	}
	fmt.Println(q)
}
```

Correct:

```go
for q := range ch {
	fmt.Println(q) // 0 is printed; close ends the loop
}
```

---

<a id="use-ok-when-you-receive-by-hand"></a>
## Use ok when you receive by hand

`v, ok := <-ch` is the same check `range` hides. `ok == false` means closed and empty. `ok == true` with `v == 0` means a zero was sent. A loop that ignores `ok` prints zeros forever after the end.

Wrong:

```go
for {
	v := <-ch
	fmt.Println(v) // after close, prints 0 forever
}
```

Correct:

```go
for {
	v, ok := <-ch
	if !ok {
		break
	}
	fmt.Println(v)
}
```

---

<a id="make-and-close-an-empty-stream"></a>
## Make and close an empty stream

A finished stream with no elements is `make` followed by `close`. `var ch chan int` is `nil`, and `range` on `nil` waits forever. `Sum(Generate(0))` is `0` because the stream was empty.

Wrong:

```go
func empty() <-chan int {
	var ch chan int
	return ch
}
```

Correct:

```go
func empty() <-chan int {
	ch := make(chan int)
	close(ch)
	return ch
}
```

---

<a id="let-range-receive-and-let-the-owner-close"></a>
## Let range receive, and let the owner close

The loop body does not close the channel, and it does not count the length in advance. The owner closes once. `for i := range n` counts integers. It is not this loop.

The damage in the wrong version depends on timing, which makes it easy to miss. With an unbuffered producer, `range` simply ends after the receiver's `close`, `main` often returns, and the run exits cleanly before the producer's next send panics. With values still in a buffer, the loop runs again and the second `close` panics with `close of closed channel`. Neither run proves the code is fine.

Wrong:

```go
for v := range ch {
	fmt.Println(v)
	close(ch) // not the owner: the producer's next send panics, or, if values are still buffered, this close panics on the next iteration
}
```

Correct:

```go
for v := range ch {
	fmt.Println(v)
}
```

---

**Lessons:** [06 — Range over a channel](../../../module-1/06-range-over-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/03-junior-to-medior.md) · [Exercises](../../03-exercises/module-1/03-junior-to-medior.md) · [Case study](../../04-case-studies/module-1/03-junior-to-medior.md)

**Levels:** ← [02 Junior](02-junior.md) · [Level map](README.md) · [04 Intermediate](04-medior.md) →
