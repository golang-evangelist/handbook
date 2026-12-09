# Best practices — Intermediate

> **Level:** intermediate
>
> **Time:** about 10 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — one closer, two senders, `close` wakes every receiver, a second `close` panics, `close` on a `nil` channel panics, `close` does not drain and does not kill a goroutine
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. Two senders report completion on a channel. One goroutine closes.

`TestCloseWakesEveryWaiter` in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) is the check for the release of every receiver.

---

## Contents

- [Close from one goroutine](#close-from-one-goroutine)
- [Let two senders finish on a completion channel](#let-two-senders-finish-on-a-completion-channel)
- [Do not close a nil channel](#do-not-close-a-nil-channel)
- [Receive what close left in the buffer](#receive-what-close-left-in-the-buffer)
- [Use close to wake every waiter of the end](#use-close-to-wake-every-waiter-of-the-end)
- [Do not close in order to kill a sender](#do-not-close-in-order-to-kill-a-sender)

---

<a id="close-from-one-goroutine"></a>
## Close from one goroutine

The second `close` panics in whichever goroutine runs it. `defer close` in every sender is two closes. One owner closes once, after every sender has finished sending.

Wrong:

```go
func pack(ch chan int, n int) {
	defer close(ch)
	ch <- n
}

// go pack(ch, 1); go pack(ch, 2)
```

Correct:

```go
func pack(ch chan<- int, done chan<- struct{}, n int) {
	ch <- n
	done <- struct{}{}
}
```

The closer is the next rule. `pack` does not call `close`.

---

<a id="let-two-senders-finish-on-a-completion-channel"></a>
## Let two senders finish on a completion channel

Each sender sends the data value first, then a completion. One goroutine receives both completions and closes the data channel once. Start that goroutine so the completion sends have a receiver. `main` ranges the data channel and therefore frees the data sends.

Wrong:

```go
go func() { ch <- 1; close(ch) }()
go func() { ch <- 2; close(ch) }()
```

A plain run of this shape often exits cleanly, because `main` leaves its `range` at the first `close`. `go run -race` fails on every run: almost always with a race report on the send and the `close`, and in a few runs with the panic first. Use `-race` as the check, not one clean run.

Correct:

```go
ch := make(chan int)
done := make(chan struct{})
go func() {
	<-done
	<-done
	close(ch)
}()
go func() { ch <- 1; done <- struct{}{} }()
go func() { ch <- 2; done <- struct{}{} }()
for v := range ch {
	fmt.Println(v)
}
```

---

<a id="do-not-close-a-nil-channel"></a>
## Do not close a nil channel

`close` on a `nil` channel panics. An optional lane that was never made is not an open channel you can shut down. Make it before anyone closes it, or do not close a variable that is still `nil`.

Wrong:

```go
var extra chan int // no second lane in this run
close(extra)
```

Correct:

```go
extra := make(chan int)
close(extra) // made, then closed once, by the owner
```

---

<a id="receive-what-close-left-in-the-buffer"></a>
## Receive what close left in the buffer

`close` returns while queued values are still there. `len` can stay non-zero. The next receives return those values with `ok == true`, and only then `ok == false`.

Wrong:

```go
ch := make(chan int, 2)
ch <- 10
ch <- 20
close(ch)
// assumed empty; 10 and 20 are still queued
```

Correct:

```go
ch := make(chan int, 2)
ch <- 10
ch <- 20
close(ch)
a, ok1 := <-ch
b, ok2 := <-ch
c, ok3 := <-ch
fmt.Println(a, ok1, b, ok2, c, ok3) // 10 true 20 true 0 false
```

---

<a id="use-close-to-wake-every-waiter-of-the-end"></a>
## Use close to wake every waiter of the end

One `close` releases every receiver of that channel: the ones already waiting and the ones that arrive later. One send would release only one of them. `TestCloseWakesEveryWaiter` closes a `chan struct{}` once and collects three completions. The wake is the end signal. It is not a copy of a data value.

Wrong:

```go
done <- struct{}{} // one waiter proceeds; the other two stay blocked
```

Correct:

```go
done := make(chan struct{})
arrived := make(chan struct{}, 3)
for range 3 {
	go func() {
		<-done
		arrived <- struct{}{}
	}()
}
close(done)
for range 3 {
	<-arrived
}
```

The buffer on `arrived` is the three completions this goroutine will receive. It is not a broadcast of a payload.

---

<a id="do-not-close-in-order-to-kill-a-sender"></a>
## Do not close in order to kill a sender

`close` does not stop a goroutine and does not run its `defer`. A sender returns after its own sends. The single closer closes after those sends. Closing so that a sender will "go away" is the wrong tool.

Wrong:

```go
func stopPacker(ch chan int) {
	close(ch) // hoped this would make the packer return
}
```

Correct:

```go
go func() {
	ch <- nextLabel()
	done <- struct{}{}
}()
// the closer closes ch only after every done value has been received
```

---

**Lessons:** [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/04-medior.md) · [Exercises](../../03-exercises/module-1/04-medior.md) · [Case study](../../04-case-studies/module-1/04-medior.md)

**Levels:** ← [03 Junior to intermediate](03-junior-to-medior.md) · [Level map](README.md) · [05 Intermediate to senior](05-medior-to-senior.md) →
