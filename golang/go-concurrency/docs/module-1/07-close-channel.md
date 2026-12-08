# Closing Channels (`close()`)

> **Module:** 1 — Fundamentals
>
> **Lesson:** 7/8
>
> **File:** `docs/module-1/07-close-channel.md`

---

# Contents

- [What `close()` means](#what-close-means)
- [Why it exists](#why-it-exists)
- [What a closed channel means](#what-a-closed-channel-means)
- [How `close()` works](#how-close-works)
- [Receiving from a closed channel](#receiving-from-a-closed-channel)
- [`value, ok := <-ch`](#value-ok-ch)
- [`range` and `close()`](#range-and-close)
- [Who closes the channel](#who-closes-the-channel)
- [Closing a channel more than once](#closing-a-channel-more-than-once)
- [Sending on a closed channel](#sending-on-a-closed-channel)
- [`nil`, open, and closed](#nil-open-and-closed)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

After this lesson you can say what `close` is: a signal to receivers that no further values will be sent. You can also say what it is not. It does not delete the buffer, it does not stop a goroutine, it does not free memory as a separate step, and it is not cancellation.

You can predict what send, receive, and `close` do on a `nil` channel, on an open channel, and on a closed channel, and you can name who is allowed to close.

---

<a id="what-close-means"></a>
# What `close()` means

`close(ch)` closes the channel `ch`. After a successful call, the channel no longer accepts sends.

```go
ch := make(chan int, 2)
ch <- 10
ch <- 20
close(ch)
```

The call is on the channel, not on a goroutine. There is no `close(goroutine)`. There is no argument meaning "discard the buffer," and there is no result that tells you whether anyone is still blocked receiving.

`close` is legal on `chan T` and on `chan<- T`. It does not compile on `<-chan T`: `invalid operation: cannot close receive-only channel in (variable of type <-chan int)`. It panics on a `nil` channel. A second `close` on the same channel panics.

---

<a id="why-it-exists"></a>
# Why it exists

A receive on an open, empty channel waits. That is the right behavior while data can still arrive. Once the sender knows it will not send again, the receiver needs an event that is not another value of type `T`.

`close` is that event. One call is visible to every receiver that is waiting now, and to every receiver that receives later. A send cannot do this. One send wakes exactly one receive. That is why "done" is not sent as an ordinary value when several receivers are waiting, and why it is not sent as zero when zero is legal data.

`close` exists so that `range` and `ok` have an end. It does not exist to stop another goroutine in the middle of a function body.

---

<a id="what-a-closed-channel-means"></a>
# What a closed channel means

A closed channel means sending is finished. It does not mean the channel was deleted, the buffer is empty, goroutines have exited, or memory was freed on the spot.

After `close`:

- a new send panics
- a send that is blocked at that moment is woken, and it panics too
- a second `close` panics
- values already in the buffer are still received, in order, with `ok == true`
- once the buffer is empty, receive returns immediately with the zero value and `ok == false`
- every goroutine already blocked on receive is woken, and receives the zero value with `ok == false`

The channel still exists as a value. The variable `ch` still refers to it. After `close`, `len` still reports whatever remains in the buffer, until those values are received.

Closed is not a third direction. It is the same channel, with further sends forbidden.

---

<a id="how-close-works"></a>
# How `close()` works

`close` is a single call. It does not loop, and it does not wait for a receiver.

```go
close(ch)
```

If a goroutine is already blocked in `v := <-ch` and the buffer is empty, that receive completes with the zero value and `ok == false`. If the buffer still holds values, receivers get those values first. `close` does not skip the queue.

If nobody is waiting, `close` still returns at once. The next receive observes a closed channel. You do not need a receiver at the moment you call `close`. That is why closing a buffered channel in the same goroutine, before `range`, is correct: the later receive does not need a live sender.

`close` does not wait for the buffer to drain. It returns while values are still queued. Later receives drain them.

A send that has already found a receiver, or a free buffer slot, is not undone by a later `close`. Happens-before still ties that successful send to its receive. The Go memory model also orders the close itself: it is synchronized before a receive that returns because the channel is closed. A send that is still blocked when `close` runs is a different case: it does not complete, it panics with `send on closed channel`. So does every send that starts after the channel is closed. `-race` also reports a `close` that is not ordered after a send on the same channel.

---

<a id="receiving-from-a-closed-channel"></a>
# Receiving from a closed channel

A receive does not panic merely because the channel is closed.

```go
ch := make(chan int, 2)
ch <- 10
ch <- 20
close(ch)

a, ok1 := <-ch // 10, true
b, ok2 := <-ch // 20, true
c, ok3 := <-ch // 0, false
d, ok4 := <-ch // 0, false
fmt.Println(a, ok1, b, ok2, c, ok3, d, ok4) // 10 true 20 true 0 false 0 false
```

The first two receives are data. The third is the end. The fourth is the end again. You may receive from a closed, empty channel as many times as you like. Each receive is the zero value with `ok == false`. A loop that does not check `ok` therefore runs forever and prints zeros. `range` performs that check for you and stops.

If the channel is closed and the buffer still holds values, receive does not report the end. It returns the next value. The end arrives only after the queue is empty.

Several receivers blocked on an open, empty channel all observe the end when it is closed, and every receive after that observes it too. That broadcasts the signal "there will be no more sends." It does not broadcast a value. Each value that was sent is still delivered to exactly one receiver.

---

<a id="value-ok-ch"></a>
# `value, ok := <-ch`

`ok` answers one question: was this value sent?

```go
v, ok := <-ch
```

| `ok` | Meaning |
| --- | --- |
| `true` | a send delivered `v`, directly or through the buffer |
| `false` | the channel is closed and empty; `v` is the zero value of the element type |

`ok == false` does not mean "a zero arrived as data." On a `chan int`, the value `0` arrives with `ok == true`. Without `ok`, the two cases look the same.

```go
ch := make(chan int, 1)
ch <- 0
close(ch)
v, ok := <-ch
fmt.Println(v, ok) // 0 true
v, ok = <-ch
fmt.Println(v, ok) // 0 false
```

`v := <-ch` on a closed, empty channel still returns zero. You just have no `ok`, so you cannot tell whether to stop. When the end of the stream has to be visible, use `ok` or `range`.

`ok` does not tell you whether the channel is buffered, what `len` is, or whether any goroutine is still alive. It describes this receive only.

On an open channel, `v, ok := <-ch` still blocks until a value arrives or someone closes. The comma-ok form is not a non-blocking receive. A non-blocking receive is a `select` with `default`, which belongs to the next module. It is not a stand-in for `ok`.

---

<a id="range-and-close"></a>
# `range` and `close()`

`for v := range ch` stops after it has received every sent value and then seen a closed, empty channel. The link is direct: without `close`, that end never arrives.

```go
func generate(n int) <-chan int {
	ch := make(chan int)
	go func() {
		defer close(ch)
		for i := 0; i < n; i++ {
			ch <- i
		}
	}()
	return ch
}
```

`defer close` runs both when the loop finishes normally and when the goroutine returns early. It does not run in the case where `ch <- i` never completes. While that send is blocked, the function has not returned, so `defer` has not run.

`range` after `close` on a buffered channel reads whatever remains. If you expect `close` to discard unread values, you are expecting behavior Go does not provide.

A consumer that leaves `range` early has not called `close`. The producer's `defer close` still waits for the producer function to return, and that function is blocked on a send nobody will receive.

---

<a id="who-closes-the-channel"></a>
# Who closes the channel

The sender. More precisely, the code that knows there will be no further send.

A single producer knows that at the end of its own sending. It calls `close`, usually from `defer`, so a `return` on another path does not skip the end of the stream.

The consumer usually does not know. It sees values, not the sender's plan. If the consumer closes the channel, the producer's next send panics. Give the consumer `<-chan T`, where `close` does not compile.

With several producers, none of them may close merely because its own sends are finished. Another producer may still be sending. One separate piece of code waits until every sender is done, then closes once. The tool for that wait is `WaitGroup`, in module 2. Until then the rule is enough: one closer, and it closes only when no sends remain.

The code that creates the channel chooses the closer. That is ownership. Ownership is not "whoever runs out of work first."

`close` is not required on every channel. If nobody ranges and nobody inspects `ok`, and the channel exists for exactly one receive that will happen, the stream does not need an end signal. Closing "just in case," on a channel that still has a sender, makes that sender's next send panic. It is not hygiene.

---

<a id="closing-a-channel-more-than-once"></a>
# Closing a channel more than once

The second `close` panics. The message is `close of closed channel`. It is a runtime panic, not something `ok` can report. If nothing recovers it, the process exits.

```go
close(ch)
close(ch) // panic
```

There is no "close if it is not already closed." Go has no `closed(ch) bool` check, and one would not be safe anyway: between the check and the `close`, another goroutine can close. You do not pick the closer by polling. You pick it in the structure of the program: exactly one place calls `close`.

A `recover` around the second `close` hides a double close. It does not turn two closers into one correct protocol.

---

<a id="sending-on-a-closed-channel"></a>
# Sending on a closed channel

The send panics. The message is `send on closed channel`.

```go
close(ch)
ch <- 1 // panic
```

This is the same for a full channel and an empty one, buffered and unbuffered. What matters is that the channel is closed, not what `len` reports.

The panic happens in the sender. The stack trace points at the line with the send, not at the goroutine that called `close`. This bug is easy to misread: the goroutine that crashes is the one sending, and some other goroutine did the close.

A send that entered the buffer before `close` is not a send on a closed channel. It already succeeded. The panic is for a send that starts after `close`, and for a send that was still blocked, waiting for a receiver or for a free slot, when `close` ran.

---

<a id="nil-open-and-closed"></a>
# `nil`, open, and closed

Three states get confused, because a receive either returns something or waits:

| | `nil` | open | closed, buffer empty | closed, values still buffered |
| --- | --- | --- | --- | --- |
| send | waits forever | waits if there is no receiver, or the buffer is full | panic | panic |
| receive | waits forever | waits if empty | zero, `ok == false`, immediately | the next value, `ok == true` |
| `close` | panic | allowed once | panic | panic |
| `range` | waits forever | waits when empty | stops immediately | drains first, then stops |

`nil` is not closed. A closed channel was created with `make`, then closed. `var ch chan int` was never open and was never closed.

`close` does not turn the channel into `nil`. After `close`, `ch == nil` is still false.

Open and empty is not the end. The end is only the closed, empty column, and you reach it only after the buffer has drained.

In a `select`, a `nil` channel is never chosen. That is useful later, when you want to turn a branch off. An ordinary `v := <-ch` on `nil` has no `select` around it. The receive waits forever.

---

<a id="common-mistakes"></a>
# Common mistakes

## `close` as a way to stop a goroutine

`close(ch)` is a signal on `ch`, not on a goroutine. A goroutine that is running, sleeping, or waiting on something else carries on. Only a send or a receive on this channel observes the close. `close` does not tear down a stack, and it does not interrupt a `Sleep`.

## `close` as a way to clear the buffer

The values stay, and the receiver sees them. If you want them dropped, receive them and discard them.

## The consumer calls `close`

The next send panics. A narrower type on the consumer side keeps that call from compiling.

## Two producers, each with its own `defer close`

The second close panics, or a send that comes after the first close panics. Which goroutine crashes, and when, depends on scheduling, so the crash looks random. There is one closer, and it runs after every send.

## A loop with no `ok` on a closed channel

```go
for {
	v := <-ch
	fmt.Println(v)
}
```

Past the end, this prints zero forever. `range` or `ok` stops it.

## `close` on a `nil` channel

This panics with `close of nil channel`. (The literal `close(nil)` does not even compile.) `defer close(ch)` on a `var ch chan int` panics too, even when `make` is assigned to `ch` later in the same function: `defer` evaluates `ch` on its own line, where it is still `nil`, just as `go` evaluates its arguments (lesson 1). `defer` does not test for `nil`.

## Treating `close` as an operation that frees memory

`close` does not walk the buffer and hand it back to the runtime as part of your call. Values still in the buffer keep whatever they point at, until something receives them or the channel becomes unreachable and the garbage collector can reclaim it. A goroutine blocked on send still holds its stack. A stuck sender is not fixed by a `close` from the consumer, because that makes the sender panic. It is not fixed by a `defer close` either, because that `defer` has not run while the send is stuck.

## Sending after `close` "to report one more value"

That send is not another element. It is a panic. The end of the stream is `close`, not an extra send.

---

<a id="best-practices"></a>
# Best practices

- Close from the side that sends, once, when no sends remain.
- In a single producer, put `defer close(ch)` at the top of the producer function, before the first send, so every return path closes. `ch` must already be made at that line.
- Do not close from the consumer. Give it a `<-chan T`.
- With several producers, do not put `defer close` on the shared channel. One closer runs after all of them.
- Read the end of the stream with `range` or with `ok`. Do not test `v == 0`.
- Do not close a channel that nobody reads to the end, just out of habit. Close the channel whose receiver must observe the end.
- Do not send after `close`. If you still need another value, you have not finished sending.

---

<a id="summary"></a>
# Summary

- `close(ch)` means no further values will be sent.
- The buffer stays. Goroutines are not shut down. `ch` does not become `nil`.
- A receive on a closed, empty channel returns the zero value and `ok == false`. It does not panic.
- A receive while the buffer still holds values returns those values.
- A second `close` panics. A send on a closed channel panics. `close` on a `nil` channel panics.
- One `close` wakes every receiver waiting for the end. One send wakes one receiver.
- The closer is the code that knows sending is finished. That is usually one sender, not the consumer.
- `range` stops only once the channel is closed and drained.

---

<a id="questions"></a>
# Questions

1. What does `close` promise, in one sentence?
2. After `ch <- 1`, `ch <- 2`, and `close(ch)` on a channel of capacity 2, what do the next three `v, ok := <-ch` return?
3. How do you tell a zero that was sent from the zero you get because the channel is closed?
4. Why is a second `close` still unsafe when you put it behind an `if` that checks a flag first?
5. Which call panics: send on a closed channel, receive on a closed channel, or both?
6. Why may several receivers wait on the same `close`, while several closers may not each call `close`?
7. What does `defer close(ch)` fail to do while `ch <- v` is blocked?
8. For `range` and for `close`, how is `nil` different from a closed channel?
9. When is it correct to never call `close`?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Send 10 and 20 on `make(chan int, 2)`, close, then print `v` and `ok` three times. The third line must be zero and false.
2. Send `0`, close, and print both receives. The first `ok` is true.
3. Call `close` twice and read the panic. Do not swallow it with `recover` and call that the solution. Write down why the second call is a mistake in the structure of the program.

## Medium

4. Write `generate(n int) <-chan int` with `defer close`. Have `main` sum every value with `range`. Try `n == 0`: the loop must not spin, and the program must not deadlock.
5. Three goroutines each do `<-done` on the same `chan struct{}`, then report on a second channel, `woke`. `main` receives three times from `woke`, with no `WaitGroup` and no `Sleep`. One `close(done)` unblocks all three. Compare that with sends of `struct{}{}` on `done`: each send feeds exactly one receive. If you send only two, the third goroutine stays blocked, and the runtime reports a deadlock. If you close, it does not.
6. Two producers send on the same unbuffered channel, and both use `defer close`. Have each send one value, and have `main` receive twice and print both values. Predict the outcome, then run it many times, with and without `-race`. Usually the first `defer close` runs before the second value is sent: `main` prints a `0` that nobody sent, and the second producer panics with `send on closed channel`, often after `main` has already exited, so a plain run may show no panic at all. When the panic does show, a second line follows it, `close of closed channel`: while the first panic unwinds, that producer's own `defer close` runs. Under `-race` you see the race report and the panic. (On Go 1.27.3, linux/amd64, `main` printed the extra `0` in 20 of 20 plain runs, a panic was visible in only a few of them, and `-race` showed the race report in every run and the panic in nearly every run. Your counts will differ.) Then leave `close` only in `main`, after `main` has received exactly two values. No `Sleep`.
7. Declare `var ch chan int` and `defer close(ch)` before `make`. Explain the panic. Move `make` above the `defer`.

## Challenge

8. Use a buffer of capacity 2, send two values, `close`, then have a slow receiver do visible work after each receive. Confirm that both values arrive after `close`. In a comment, write what would be different if `close` emptied the buffer.
9. The producer sends 100 values. The receiver returns after 10. Show that the producer's `defer close` has not run, because the send is stuck: print from the deferred function, and print `runtime.NumGoroutine()` from `main` after a short wait. Do not close the channel from the receiver. Name another channel that could carry a "stop" signal, and explain why that signal must not be `close` on the data channel.

---

Check: three goroutines blocked on `<-done`, then one `close(done)`. All three wake. A second `close` panics. `go test -race ./examples/module-1/pipeline` is the reference for the first, and for `Generate(0)`: `TestCloseWakesEveryWaiter` and `TestGenerateSum` check them.

Next lesson: Summary and Exercises (`08-module-1-summary-and-exercises.md`).
