# Range over a Channel

> **Module:** 1 — Fundamentals
>
> **Lesson:** 6/8
>
> **File:** `docs/module-1/06-range-over-channels.md`

---

# Contents

- [What is `range` over a channel?](#what-is-range-over-a-channel)
- [Why it exists](#why-it-exists)
- [How it works](#how-it-works)
- [How `range` and `close()` fit together](#how-range-and-close-fit-together)
- [A manual receive versus `range`](#a-manual-receive-versus-range)
- [When `range` stops](#when-range-stops)
- [`range` over a buffered channel](#range-over-a-buffered-channel)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

After this lesson you can read every value from a channel with `for v := range ch`, say when the loop ends, and connect that to `close`.

You can also tell apart three cases that look alike: a channel that is closed and drained, a channel that is open but currently empty, and a `nil` channel. Only the first one ends a `range`.

---

<a id="what-is-range-over-a-channel"></a>
# What is `range` over a channel?

`range` over a channel is a loop that receives values.

```go
for v := range ch {
	fmt.Println(v)
}
```

Each iteration takes one value, the same value `v := <-ch` would take. There is no index. A channel is not a slice, so `for i, v := range ch` does not compile. A receive produces only the value.

This is not the integer `range` added in Go 1.22 (`for i := range n`). That loop counts iterations. It does not touch a channel.

`range` is legal on `chan T` and on `<-chan T`. It does not compile on `chan<- T`, because a `range` has to receive.

The compiler says so in words. These are real messages from Go 1.27.3:

```text
range over ch (variable of type chan int) permits only one iteration variable
cannot range over ch (variable of type chan<- int): receive from send-only channel chan<- int
```

---

<a id="why-it-exists"></a>
# Why it exists

A hand-written receive makes you count, or watch `ok`, or know in advance how many values will arrive. A stream often has no known length. The producer sends while it has work, then signals that it is done.

`range` is the form you want when you want every value that will arrive, not a fixed N, and when the end is a close rather than a sentinel. A sentinel (`0`, `nil`, `-1`) collides with real data. A closed channel is a signal about the stream. It is not another element of type `T`.

That is why `range` is the usual way for a consumer to read a stream through to the end. It is not the only correct receive. A single `v := <-ch` is still the right call when exactly one value is coming.

---

<a id="how-it-works"></a>
# How it works

Each iteration does one of three things:

1. If a value is available, because it just arrived or because it is sitting in the buffer, take it and run the body.
2. If the channel is open and empty, wait for the next value or for `close`.
3. If the channel is closed and empty, leave the loop.

Written out by hand, that is:

```go
for {
	v, ok := <-ch
	if !ok {
		break
	}
	fmt.Println(v)
}
```

`range` does not count in advance. It does not call `len`. It does not know how many senders exist, and it does not close the channel. It receives, and it stops when a receive reports that no values remain.

The body sees values in the order they are received on that channel. A single channel is FIFO. `range` does not sort, and it does not wait until every producer is ready. It reads what has already been sent, and what will be sent before the close.

One value goes to one receiver. Two `range` loops on the same channel share the queue. They are not two copies of the stream.

---

<a id="how-range-and-close-fit-together"></a>
# How `range` and `close()` fit together

`range` ends because someone calls `close` and the queue then drains. Without `close`, an open channel has no end event. An empty open channel means "wait," not "done."

```go
ch := make(chan int)
go func() {
	defer close(ch)
	ch <- 1
	ch <- 2
}()
for v := range ch {
	fmt.Println(v)
}
```

Here, `defer close` is the end of the stream. After 2, the next receive sees a closed, empty channel and the loop stops. `main` can return. You do not need `Sleep`.

`close` does not discard what is already in the buffer. `range` reads the rest first, then stops. Closing is not "drop everything that has not been read."

`close` does not interrupt a goroutine that is busy in the loop body. If the body is in the middle of a long piece of work, that work finishes. The loop then receives again. If values are still queued, it takes them first. Once the queue is empty, the receive reports the close and the loop exits.

If nobody closes, and nothing more is sent, `range` waits. The loop has not quietly finished. The goroutine blocked in that `range` is still alive. If every goroutine in the program is blocked, the runtime reports a deadlock. If any other goroutine can still run, the wait can stay invisible for as long as the process lives. That is a hole in the lifecycle. `range` will not decide, on its own, that it is time to stop.

---

<a id="a-manual-receive-versus-range"></a>
# A manual receive versus `range`

Write the receive yourself when you need something `range` cannot express.

| You need | Form |
| --- | --- |
| every value until the stream ends | `for v := range ch` |
| exactly one value | `v := <-ch` or `v, ok := <-ch` |
| to tell a zero from the end, on one receive | `v, ok := <-ch` |
| `select`, a timeout, or another channel | a receive inside `select` (module 2) |
| to stop after N while the stream continues | a manual receive, plus a separate agreement about the rest |

`range` does not give you `ok` inside the body. Leaving the loop is the moment `ok` would have been `false`. Every value the body sees is one for which `ok` would have been `true`, and that includes a real zero.

```go
ch := make(chan int, 1)
ch <- 0
close(ch)
for v := range ch {
	fmt.Println(v) // prints 0, then stops
}
```

A loop that stops on `v == 0` does not stop because the stream is finished. It stops because it saw a 0, and 0 is also data. More values may follow, and the loop has abandoned them.

A hand-written loop and `range` are the same mechanism. `range` is the shorter form of the same check. There are fewer places to forget `ok` and then spin forever, printing zeros from a closed channel.

---

<a id="when-range-stops"></a>
# When `range` stops

The loop stops when the channel is closed and no unread values remain.

It does not stop when:

- the channel is open and empty (the receive waits)
- the channel is `nil` (the receive waits forever; a `nil` channel cannot be closed, because `close` on it panics)
- the producer returned without closing the channel
- `len` drops to 0 while the channel is still open
- the body sees a zero value once

The loop also stops when you leave it yourself, with `break`, `return`, or a jump to a label outside the loop. That ends this reader. It does not end the stream. A sender still executing `ch <- v` can stay blocked, because nobody is receiving. Leaving the `range` does not cancel the producer.

```go
for v := range ch {
	if v == stop {
		return
	}
}
```

After that `return`, the channel is still open. A consumer can call `close` at that point only if it holds `chan T` or `chan<- T`. If it does, the producer's next send panics. An early exit needs a signal traveling the other way. In this module, seeing the hole is enough. The tools that carry that signal come later: a `done` channel in a `select` in module 2, and `context` in module 3.

---

<a id="range-over-a-buffered-channel"></a>
# `range` over a buffered channel

A buffer does not change how the stream ends. It only lets values sit in the queue before the loop reaches them.

```go
ch := make(chan int, 2)
ch <- 10
ch <- 20
close(ch)
for v := range ch {
	fmt.Println(v)
}
```

The program prints 10, then 20. `close` ran before the loop, and the loop still sees both values, because `close` does not empty the buffer. The third receive sees an empty closed channel, and the loop stops. This is legal in a single goroutine. After `close`, a receive does not need a live sender.

Forget `close` on a full buffer, then `range` over it in the same goroutine, and the loop reads what is already queued. It then waits forever on the empty open channel. The buffer delayed the wait. It did not create an end.

`cap` does not tell `range` how many iterations to run. A capacity of 2 does not mean two iterations: a producer can send three values over time, as long as a receiver takes one out before the third send. `range` sees only what receive returns. It does not follow a plan based on capacity.

---

<a id="common-mistakes"></a>
# Common mistakes

## No `close`, so `range` hangs

The producer sends N values and returns. The consumer stays in `range`. The values were not lost. There is no end event. Close from the sender, once, after the last send.

## `close` before the last send

`range` stops after the values already in the channel. A send after `close` panics. Signal the end when sending is finished, not early in the hope of unblocking the loop.

## Stopping on zero instead of on the end of the stream

`if v == 0 { break }` inside `range` treats data as a terminator. The end of the stream is the loop exiting after the close, not a magic value.

## Two consumers, and the hope that both see everything

Each element is delivered once. The second `range` sees what is left, not a copy. If both consumers must see every value, one channel used as a single-delivery queue is the wrong tool.

## `range` over `nil`

```go
var ch chan int
for v := range ch { // waits forever
	fmt.Println(v)
}
```

`nil` is not a closed channel. There is no buffer to drain, and `close` on it is not allowed.

## Using `range` as a counter

`range` does not know to stop after 10 if the producer sends 10 values and never closes. Ten sends without `close` are not the end.

## An early `return` that strands the sender

The loop stopped. The stream did not. The next send still needs a receiver.

---

<a id="best-practices"></a>
# Best practices

- Use `range` when you handle every value and the producer closes the channel.
- Use a plain receive when you expect exactly one value.
- Use `v, ok := <-ch` when one receive must give you both the value and the answer to "is the stream finished?", outside a read-until-the-end loop.
- The sender closes, once, after the last send.
- Do not write an infinite loop and then forget `ok`, when `range` already says the same thing.
- After `close`, assume the buffer may still hold values, and that `range` will read them.
- If you leave `range` early, name who is still blocked on a send and how that sender stops. Do not leave that implicit.

---

<a id="summary"></a>
# Summary

- `for v := range ch` receives until the channel is closed and empty.
- The loop has no index, and it does not count in advance.
- It is the same mechanism as `v, ok := <-ch` with a `break` when `ok` is false.
- Without `close` on an open channel, the loop waits.
- `close` does not clear the buffer. `range` drains the queue first.
- A `nil` channel does not end the loop.
- Leaving the loop early is not a `close`, and it does not release the sender.
- One value still belongs to one receiver.

---

<a id="questions"></a>
# Questions

1. How is `for v := range ch` different from `for i := range n`?
2. Which receive in a hand-written loop matches the moment `range` exits?
3. What does `range` do with values that are sitting in the buffer when `close` is called?
4. Why does a producer that sends three values and never closes leave the consumer inside the loop?
5. Does the body see a zero that was sent before `close`?
6. What does `range` do with `var ch chan int`?
7. Two `range` loops read the same channel. Do both print the same value?
8. How is a `return` from the loop different from the end that `close` produces?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Write a `generate` that sends 1, 2, and 3, closes the channel, and returns `<-chan int`. In `main`, print every value with `range`. No `Sleep`.
2. Remove the `close`. Run the program, without `-race`, and read the runtime's deadlock message. Put the `close` back.
3. Send `0`, then `1`, then close. Do the sends from a goroutine, or into a buffer of 2. Confirm that the loop prints both numbers, including the zero.

## Medium

4. Use `make(chan int, 3)`, send three values, `close`, then `range` in the same goroutine. Write down the output, and why the loop is legal without a second goroutine.
5. Use the same buffer, skip `close`, and `range` in the same goroutine. Predict where it blocks: after the third value, never before the first. Run it without `-race`, so the runtime reports the deadlock.
6. Write a hand-written loop with `ok` that prints the same output as `range`. Keep the two side by side until the outputs match.
7. Run `range` in two goroutines on the same channel. One producer sends 0..9 and closes. Confirm that each number is received exactly once, and that the split between the two loops is not part of the contract. You do not have `WaitGroup` yet: have each loop send its values on a result channel when its `range` ends, and have `main` receive both results. Do not use `Sleep`.

## Challenge

8. The producer sends 0..99. The consumer returns when it sees 10. Let the producer keep sending after that. Explain why the next send blocks. Do not "fix" it by having the consumer call `close`. In a comment, write what the other signal must tell the producer: stop sending. It must not say "I will close your channel." If the consumer runs in `main`, print `runtime.NumGoroutine()` after it returns: the stuck producer is still counted.

---

Check: send `0` and then `1`, close, and `range`. Both values arrive. Zero is data. `examples/module-1/pipeline` checks that, and the sum of `0..n-1`.

Next lesson: Closing Channels (`07-close-channel.md`).
