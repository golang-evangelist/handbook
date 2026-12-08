# Channel Directions

> **Module:** 1 — Fundamentals
>
> **Lesson:** 5/8
>
> **File:** `docs/module-1/05-channel-directions.md`

---

# Contents

- [What are channel directions?](#what-are-channel-directions)
- [Why do they exist?](#why-do-they-exist)
- [Bidirectional channel](#bidirectional-channel)
- [Send-only channel (`chan<-`)](#send-only-channel)
- [Receive-only channel (`<-chan`)](#receive-only-channel)
- [Converting between channel types](#converting-between-channel-types)
- [Channel directions in functions](#channel-directions-in-functions)
- [Benefits in API design](#benefits-in-api-design)
- [Compile-time protection](#compile-time-protection)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

After this lesson you can tell `chan T`, `chan<- T`, and `<-chan T` apart, say which operation compiles on which type, and narrow a function signature to the operations that function is allowed to perform.

You can also explain the limits. Direction does not change runtime behavior, it does not choose a single closer when several senders exist, and it does not turn a receive-only channel back into a bidirectional one.

---

<a id="what-are-channel-directions"></a>
# What are channel directions?

Direction is part of a channel's type. It decides which operations you may write on that variable.

```text
chan T       send and receive
chan<- T     send only
<-chan T     receive only
```

The arrow points the way the value moves. In `chan<- T` it points into the channel: a value goes in. In `<-chan T` it points out of the channel: a value is read. Those characters are the type, not decoration. `chan<- int` and `<-chan int` are two different types.

The element type is still `T`. Direction does not change what moves across the channel. It changes which operations are legal on that variable.

`make` always creates a bidirectional channel. A direction appears when you bind that value to a narrower type: a parameter, a result, or a variable.

---

<a id="why-do-they-exist"></a>
# Why do they exist?

A channel carries values and synchronizes the goroutines on both ends. Code that holds a `chan T` may send, receive, and close. In producer-consumer code that is too much. A consumer that sends by accident, or a producer that reads its own value by accident, still compiles. The failure shows up only at run time.

Direction cuts the signature down to the role:

- a function that produces may only send
- a function that consumes may only receive
- a caller that is handed `<-chan T` cannot push a value into that stream

The compiler does the check. The illegal operation never reaches a test.

Direction does not replace the agreement about who calls `close` when there is more than one sender. Any code that holds `chan T` or `chan<- T` may still close. Two such calls are still a panic. That is an ownership rule. The type system does not count closers for you.

---

<a id="bidirectional-channel"></a>
# Bidirectional channel

`chan T` is the type `make` returns.

```go
ch := make(chan int, 1) // type chan int; capacity 1, so one goroutine can send and then receive
ch <- 1
v := <-ch
fmt.Println(v, len(ch), cap(ch)) // 1 0 1
close(ch)
```

With `make(chan int)` the same lines would deadlock on the first send: `main` would have to be its own receiver, as the lesson on unbuffered channels showed.

Send, receive, `close`, `len`, and `cap` are all legal. So is `range`, because `range` receives.

This is the channel the owner holds: the code that created it and that knows who sends, who receives, and who closes. When you pass that value on, you often pass a narrower type instead of `chan T`.

A bidirectional channel is not a better channel. It is a wider one. The extra operations are useful inside a function that both sends and closes. At a package boundary they are often more than you want to expose.

---

<a id="send-only-channel"></a>
# Send-only channel (`chan<-`)

`chan<- T` permits send and `close`. It does not permit receive, and it does not permit `range`, because `range` has to receive.

```go
func produce(out chan<- int) {
	defer close(out)
	for i := 0; i < 3; i++ {
		out <- i
	}
	// v := <-out   // does not compile
}
```

`close(out)` compiles here. Send-only forbids receive. It does not forbid `close`. A function that takes `chan<- T` can still be the closer. One `defer close` in a single producer is fine. Two producers that are both given `chan<- T`, and that both call `close`, are not.

`len` and `cap` work on a directional channel too. They are still not a lock. `len` followed by a send is still a check-then-act race, just as on a bidirectional channel: a logic race, not a data race, as the buffered channels lesson showed.

A send on a full channel, or on an unbuffered channel, still blocks. Direction does not change when the operation waits. It only decides whether you are allowed to write that operation.

---

<a id="receive-only-channel"></a>
# Receive-only channel (`<-chan`)

`<-chan T` permits receive and `range`. It does not permit send, and it does not permit `close`.

```go
func consume(in <-chan int) {
	for v := range in {
		fmt.Println(v)
	}
	// in <- 1      // does not compile
	// close(in)    // does not compile
}
```

This is why the consumer in the usual pattern does not close the channel. If the signature exposes only `<-chan T`, the compiler rejects `close`. The owner that wanted to keep the right to close kept `chan T` or `chan<- T` for itself.

Receive still follows every rule from the earlier lessons. A receive on an empty open channel waits. A receive on a closed, drained channel returns the zero value. `ok` still distinguishes a real zero from the end of the stream. Direction changes none of that.

`range` on a `nil` receive-only channel still waits forever. A `nil` channel is not an empty stream that ends immediately.

---

<a id="converting-between-channel-types"></a>
# Converting between channel types

You may narrow a channel. You may not widen it.

```go
ch := make(chan int)

var sendOnly chan<- int = ch
var recvOnly <-chan int = ch
```

One value, three views. Underneath there is a single channel. Code that holds `ch` may still do everything. Code that holds `sendOnly` may only send and close. Code that holds `recvOnly` may only receive.

The opposite assignment does not compile:

```go
func widen(in <-chan int) {
	// var both chan int = in  // does not compile
}
```

No conversion in the language gets around that. `(chan int)(in)` is not a legal way to turn a receive-only channel into a `chan int`. If it were, direction would not be a contract: any consumer could give itself send and `close` again.

A send-only channel does not convert to receive-only, and a receive-only channel does not convert to send-only. Those are two different permissions, each narrower than `chan T`.

Conversion does not copy the channel and does not allocate a new buffer. `sendOnly` and `ch` are the same queue, with the same blocking and the same `close`.

---

<a id="channel-directions-in-functions"></a>
# Channel directions in functions

The signature is the usual place to state a direction.

```go
func produce(out chan<- int) { /* sends and, by convention, closes */ }

func consume(in <-chan int) { /* reads only */ }

func step(in <-chan int, out chan<- int) { /* one pipeline stage */ }
```

A result often hides send from the caller:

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

The caller gets a `<-chan int`. It cannot send, and it cannot close. The goroutine inside still sees `ch` as a `chan int`, because `ch` is declared in that function. The direction on the result says what the caller may do. It says nothing about what the code that created the channel may do.

The promise ends there. `defer close(ch)` does not help if `ch <- i` blocks forever because the caller stopped reading. Direction does not unblock the sender when the receiver returns early. It only stops the receiver from closing a stream it does not own. Telling the sender to stop takes a signal that travels the other way, and `close` from the consumer is not that signal.

A `chan<- T` parameter means the function may send. It does not mean the function is the only sender in the program. Pass the same channel to two `produce` functions and both may send. Both may also call `close` if that is what you wrote. The compiler does not count closers.

---

<a id="benefits-in-api-design"></a>
# Benefits in API design

At a package boundary, direction is documentation the compiler checks.

`func Events() <-chan Event` says: you receive a stream, you do not push into it, and you do not close it. `func Publish(out chan<- Event)` says: this function is a sender. You can see the role without opening the body.

In a library this removes a class of bugs: the client closes a channel the library is still sending on, or sends on a channel it was only supposed to read. For a client that holds only `<-chan T`, a `close` or a send is a compile error instead of a panic. That holds only for code that no longer holds the wider type.

Inside a short `main`, where one function creates a channel and reads it a few lines later, a direction is often noise. Use one when the role crosses a function boundary and the wrong operation must be impossible to write.

Direction does not fan out. Two receivers on the same `<-chan T` still share one queue: each value is delivered to exactly one receiver. Direction does not duplicate the message.

---

<a id="compile-time-protection"></a>
# Compile-time protection

These lines fail before the program runs:

```text
receive from chan<- T
range over chan<- T
send on <-chan T
close on <-chan T
assign <-chan T to chan T
assign chan<- T to chan T
assign chan<- T to <-chan T
assign <-chan T to chan<- T
```

The compiler says so in words. These are real messages from Go 1.27.3:

```text
invalid operation: cannot receive from send-only channel chan<- int out (variable of type chan<- int)
cannot range over out (variable of type chan<- int): receive from send-only channel chan<- int
invalid operation: cannot send to receive-only channel <-chan int in (variable of type <-chan int)
invalid operation: cannot close receive-only channel in (variable of type <-chan int)
cannot use in (variable of type <-chan int) as chan int value in variable declaration
cannot convert in (variable of type <-chan int) to type chan int
```

These lines compile, and they behave as they do on an ordinary channel:

```text
send on chan<- T
close on chan<- T
receive from <-chan T
range over <-chan T
len and cap on both directional types
assign chan T to chan<- T or to <-chan T
```

There is no separate runtime object called a directional channel. After compilation it is the same channel. Direction does not make send faster, it does not change capacity, and it does not change happens-before. A send still happens-before the matching receive, as in the lessons on unbuffered and buffered channels.

The check applies only to code whose declared type is narrow. If `produce` and `consume` both declare `chan T` parameters, the compiler has nothing to reject, even though one of them only sends. The owner's own variable stays `chan T`, so the owner's code is not restricted. Passing it to a function that declares a narrow parameter is what applies the check. Direction protects the code that is given the narrow type.

---

<a id="common-mistakes"></a>
# Common mistakes

## The arrow points the wrong way

`chan<- int` and `<-chan int` are different types. A mistake in the signature swaps the roles: the consumer is allowed to send, and the producer is allowed to receive. Read the arrow as the direction the value travels.

## Assuming send-only forbids `close`

It does not. `close` on a `chan<- T` compiles. If two functions are given the same send-only channel and both close it, the second `close` panics. The type removed receive. It did not count the closers.

## Trying to turn `<-chan T` into `chan T`

That does not compile, and it should not. If the caller must send, the function should not have returned a receive-only channel. Return `chan T` only when the wider type is the real contract. Otherwise keep the wider channel inside and return the narrow type.

## Using direction as a substitute for lifecycle

A `generate` that returns `<-chan int` and never closes the channel leaves `range` waiting forever. The direction on the result closes nothing. The body that holds the wider type closes, once, when sending is finished.

## `close` from a consumer that was given `chan T`

If the consumer sees a bidirectional channel, the compiler allows `close`. The panic comes later, when the producer sends. The fix is a narrower type on the consumer side, not a `recover` around the other goroutine's send.

---

<a id="best-practices"></a>
# Best practices

- Use `chan<- T` for a function that only sends.
- Use `<-chan T` for a function that only receives, and as the result of a stream the caller must not fill.
- In the function that creates the channel, keep `chan T` while you send and close. Return `<-chan T`.
- Do not pass `chan T` just to make the call easier, when the caller does not both send and receive.
- There is still exactly one closer. Direction will not count them for you.
- In short local code, skip the direction unless it rules out a real mistake. Add it when a wrong operation must be impossible.

---

<a id="summary"></a>
# Summary

- `chan T` allows send, receive, and `close`.
- `chan<- T` allows send and `close`. Receive does not compile.
- `<-chan T` allows receive and `range`. Send and `close` do not compile.
- A `chan T` may be assigned to a narrower direction. The reverse assignment does not compile.
- A conversion does not create a new channel.
- Direction is a contract checked by the compiler. The runtime, the buffer, and happens-before stay the same.
- Direction does not pick a single closer among several senders that all see `chan<- T`.

---

<a id="questions"></a>
# Questions

1. Which three operations does `chan int` allow, and which of them are gone on `<-chan int`?
2. Why does `close` on a `chan<- int` compile?
3. What happens to the buffer when you assign a `chan int` to a `chan<- int`?
4. Why does `var ch chan int = recvOnly` fail to compile?
5. In `generate() <-chan int`, who sees the type on which `close` is allowed?
6. Does direction change the rule that send blocks on a full buffer?
7. Two functions take the same `chan<- int` and both call `close`. What does the compiler catch, and what does the runtime catch?
8. Why does `range` fail to compile on a `chan<- T`?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Write `produce(out chan<- int)` so that it sends 1, 2, and 3, then closes. Write `consume(in <-chan int)` so that it prints every value with `range`. In `main`, create one `chan int` and pass it to both.
2. Inside `consume`, add `in <- 0` and `close(in)`. Write down the compiler's exact text.
3. Swap `chan<-` and `<-chan` in the signatures and read the errors. Put the arrows back.

## Medium

4. Write `generate(n int) <-chan int` from the example in this lesson. In `main`, try to `close` the result and try to send on it. Both must fail at compile time. Then read every value with `range`.
5. Create the output with `make(chan int, 2)`, so both sends fit without a reader, and pass it as `chan<- int` to two goroutines. Each sends one value and then calls `close`. `main` reads the output with `range`. Predict the outcome before you run the program, then run it several times, with and without `-race`. A plain run usually prints only one value and shows no panic, because `main` exits before the second goroutine crashes. Under `-race` you see the report and the panic. A narrower type is not the fix. One closer, after both sends, is. If you do not have `WaitGroup` yet, have each goroutine report on a second channel after its send, have `main` receive both reports, close the output once, and only then read it with `range`. Do not use `Sleep`.
6. Write `step(in <-chan int, out chan<- int)` that adds 1 to each value and forwards it. When `in` is closed and drained, `step` closes `out`. Wire `generate`, `step`, and `range` together in `main`.

## Challenge

7. Have the consumer leave `range` after the first value. The producer still holds a `chan int` inside and sends the next value. Explain why the direction on the result did not unblock that send, and which signal would have to travel the other way. Do not fix it by calling `close` from the consumer.

---

Check: pass a `chan int` to a function that takes `chan<- int` and try to receive inside it. The compiler rejects the receive. Direction is a type, not a comment.

Next lesson: Range over a Channel (`06-range-over-channels.md`).
