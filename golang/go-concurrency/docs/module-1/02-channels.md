# Channels

> **Module:** 1 — Fundamentals
>
> **Lesson:** 2/8
>
> **File:** `docs/module-1/02-channels.md`

---

# Contents

- [What channels are](#what-channels-are)
- [Why channels exist](#why-channels-exist)
- [The CSP idea](#the-csp-idea)
- [Communication between goroutines](#communication-between-goroutines)
- [Declaring and creating a channel](#declaring-and-creating-a-channel)
- [Sending and receiving](#sending-and-receiving)
- [Blocking](#blocking)
- [A channel as a pipe](#a-channel-as-a-pipe)
- [Execution flow](#execution-flow)
- [Channel types](#channel-types)
- [The zero value](#the-zero-value)
- [A nil channel](#a-nil-channel)
- [When to use a channel](#when-to-use-a-channel)
- [When not to use a channel](#when-not-to-use-a-channel)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

After this lesson you can explain what a channel is, and why you would use one when a shared variable is the obvious alternative. You can declare a channel and create one with `make`. You can describe send and receive, and why those operations block. You know what a `nil` channel is, and you know when a channel is the wrong tool.

Buffered and unbuffered behavior are separated here only enough for the examples to make sense. Capacity 0 is the next lesson. Capacity greater than zero is the one after that. `close` and `range` come later.

---

<a id="what-channels-are"></a>
# What channels are

A channel is a typed value one goroutine uses to pass a value to another. It is not an array, not a queue you lock by hand, and not a global variable.

```go
ch := make(chan int)
```

The type is `chan int`. Only an `int` may pass through this channel. The compiler rejects `ch <- "text"`.

There are two operations:

```go
ch <- 42      // send
v := <-ch     // receive
<-ch          // receive, discard the value
```

A channel both carries the value and synchronizes the two goroutines. Unless the buffer has room, a send does not complete while nobody is receiving. That wait is what the operation is for.

---

<a id="why-channels-exist"></a>
# Why channels exist

Goroutines share an address space. Two of them can see the same `int`, the same map, the same pointer. That looks simple:

```go
var n int

go func() { n = 42 }()
fmt.Println(n)
```

There are two problems at once. `main` does not wait for the write, so the program can print 0. Even if the write happens to run before the read, an ordinary write in one goroutine and an ordinary read in another, with no synchronization, are a data race. The Go memory model does not promise which value the read sees. For an `int` it is either 0 or 42, but nothing tells you which, and the race detector stops the program. For larger values, such as a string or an interface, a racing read can even see a mix of two writes. A race is a bug even when the output looks right.

A channel covers both problems when the job is to pass one value. The receiver waits until the value arrives, and the send happens-before the matching receive completes. Everything the sender wrote before `ch <- v` is visible to the receiver after `v := <-ch`. You can use `v` without an extra mutex for that handoff. If `v` is a pointer, the object it points at is still shared. The channel copies the value by the rules of assignment. It does not deep-copy the graph behind the value.

The same program, with the handoff written as a channel:

```go
ch := make(chan int)

go func() { ch <- 42 }()
n := <-ch
fmt.Println(n)
```

It always prints 42, and `go run -race` stays silent. `main` waits for the value, and the send is ordered before the receive completes.

---

<a id="the-csp-idea"></a>
# The CSP idea

Go borrows an idea from CSP, Communicating Sequential Processes. Processes communicate, and the communication is how they agree, rather than sharing a memory cell and then deciding who may touch it.

A mutex is still the right tool when several goroutines have to hold the same state. You start using one in module 3. The model to learn first is the handoff: the producer has a value, passes it, the receiver has it, and the producer stops changing it.

The line people quote is "do not communicate by sharing memory; share memory by communicating." It is not a ban on `sync.Mutex`. It says where to start when the problem is transferring ownership. If both sides must read and write the same counter, sending `+1` on a channel can cost more than a mutex. Later modules weigh that choice. Here, learn the handoff.

---

<a id="communication-between-goroutines"></a>
# Communication between goroutines

```text
goroutine A                goroutine B
    │                          │
    │  ch <- v                 │
    └──────────► channel ──────► v := <-ch
```

A and B do not need each other's names. They only need the channel. The channel is the boundary: one side produces, the other consumes. Exactly one receive takes a given value. Sending is not a broadcast. The kind of broadcast you get from `close` belongs to a later lesson.

Many goroutines may send on one channel, and many may receive. Each successful send still has exactly one receiver. If several receivers are waiting, the runtime does not promise round-robin.

---

<a id="declaring-and-creating-a-channel"></a>
# Declaring and creating a channel

A declaration with no `make`:

```go
var ch chan int
```

`ch` is a real variable, and its value is `nil`. There is no queue behind it, and no goroutine is waiting to send or to receive. A `nil` channel is not an empty one. `make` creates the empty channel.

```go
ch := make(chan int)     // capacity 0
ch2 := make(chan int, 4) // capacity 4, the lesson after unbuffered channels
```

`make` allocates the channel structure in the runtime and returns a value that refers to it. A channel behaves as a reference. A function that takes a `chan int` and sends on it sees the same channel the caller has. The copy is the handle, not the contents of the queue.

`cap(ch)` is the capacity you passed to `make`, and `len(ch)` is how many values sit in the buffer right now. At capacity 0 both are 0. The buffered-channel lesson covers them. One rule already applies: do not use `len` to decide whether a send is allowed. The state can change between the check and the send.

---

<a id="sending-and-receiving"></a>
# Sending and receiving

Send:

```go
ch <- value
```

The sending goroutine evaluates the channel and `value` before the send starts to wait. A side effect in that expression still happens if the send blocks afterward.

Receive has two forms:

```go
v := <-ch
<-ch
```

The second form discards the value. It still waits until a value arrives, or until the channel is closed; then it returns the zero value at once. `close` is a later lesson. A receive is not always "a useful value arrived."

The two-result form gives you a second boolean:

```go
v, ok := <-ch
```

`ok` is false when the channel is closed and drained. On an open channel `ok` is true even when the value is the zero value of the element type. A zero and the end of the stream look the same until you read `ok`. The lesson on `close` fills in the detail. What matters here is that a receive can produce two results, not one.

---

<a id="blocking"></a>
# Blocking

On a channel of capacity 0:

- a send blocks until some other goroutine receives that value
- a receive blocks until some other goroutine sends

The goroutine is parked. It is not spinning. The scheduler runs other goroutines that have work. If nobody else exists, or every goroutine is waiting, the runtime reports:

```text
fatal error: all goroutines are asleep - deadlock!

goroutine 1 [chan send]:
```

The line under the message names the operation that is stuck. On a `nil` channel it reads `goroutine 1 [chan send (nil chan)]:`, which points straight at a forgotten `make`.

A goroutine that is sleeping, or waiting on the network, still counts as alive. While one exists, the runtime stays silent, so the message can come late or not at all.

You get that report when every goroutine, including `main`, is blocked. If `main` is still running, and one goroutine waits forever on a channel nobody uses anymore, the process stays alive. That is a goroutine leak, not the fatal message above.

Blocking is the right behavior when you know who will show up on the other side. It is a bug when the other side does not exist and never will.

---

<a id="a-channel-as-a-pipe"></a>
# A channel as a pipe

The pipe is a good picture until you trust it too far.

A value moves from one end to the other. An unbuffered pipe has no reservoir: the sender holds the value until the receiver takes it. Neither goroutine can walk away before that handoff.

A pipe is not:

- a box you drop a value into and forget, except while the buffer has room
- a list both sides are free to rearrange
- a mechanism that copies an object graph
- an "A, then B" order between goroutines that do not communicate on this channel

Several values in a row are a stream: send, send, send on one side, receive, receive, receive on the other. On one channel, values that were successfully sent come out FIFO. Goroutines that send at the same time have no FIFO agreement among themselves. Whichever send completes first, that value is first.

---

<a id="execution-flow"></a>
# Execution flow

```go
package main

import "fmt"

func main() {
	ch := make(chan int)

	go func() {
		ch <- 42
	}()

	fmt.Println(<-ch)
}
```

1. `main` creates the channel.
2. `go` puts the anonymous function on the run queue. The function takes no arguments. The send may not have started yet.
3. `main` reaches `<-ch`. If the sender is not there yet, `main` parks.
4. The scheduler runs the anonymous goroutine. That goroutine executes `ch <- 42`.
5. The send and the receive pair. `main` gets 42 and prints it.
6. After the handoff, `main` prints and returns. Whether the sender's own return runs first does not matter: the value was delivered, and nothing waits on it. The process exits because the work is done, not because anyone slept.

Delete `go` and leave `ch <- 42` in `main`, ahead of the receive. The same goroutine wants to send and then receive. Nobody else can receive, so the send blocks forever. That is a deadlock, and the runtime reports it.

`time.Sleep` is not part of this flow. The channel is the wait.

---

<a id="channel-types"></a>
# Channel types

The element can be any type:

```go
chan int
chan string
chan struct{}
chan *User
chan []byte
chan error
```

`chan struct{}` carries a fact, not fields. A `struct{}` value occupies no space. Send, receive, and later `close` still apply.

`chan *User` carries an address. After the send, both sides can see the same `User` if the sender kept the pointer. Ownership is a convention, not a check the compiler performs: after a successful send, the sender stops writing the object.

A channel of channels (`chan chan int`) is a real type. The usual case is a request that carries its own reply channel: the server answers on the channel it received. A pipeline stage that produces a new stream is another. You do not need it in this module.

Direction (`chan<-` and `<-chan`) is its own lesson. Every channel in this lesson is bidirectional.

---

<a id="the-zero-value"></a>
# The zero value

The zero value of `chan T` is `nil`, as with maps, slices, and pointers. The zero value is not `make(chan T)`.

| | `var ch chan int` | `make(chan int)` |
| --- | --- | --- |
| `ch == nil` | yes | no |
| send | blocks forever | blocks until a receive |
| receive | blocks forever | blocks until a send |
| `close` | panics | allowed once |
| `len` | 0 | 0 |
| `cap` | 0 | 0 |

Sending on a `nil` channel does not open it later. The variable starts referring to a real channel only when you store a `make` result in it, or some other channel that already exists.

---

<a id="a-nil-channel"></a>
# A nil channel

Send and receive on `nil` block forever. In ordinary code that is almost always a bug: a forgotten `make`.

In `select`, in module 2, the same fact becomes a tool. An operation on a `nil` channel is never ready, so `ch = nil` disables that case. A closed channel is a different thing. A receive on a closed channel is ready at once.

`close(nil)` panics. Who is allowed to close a channel, and how many times, is the lesson on `close`.

---

<a id="when-to-use-a-channel"></a>
# When to use a channel

- One goroutine produces a value, and one other goroutine is the only code allowed to handle it.
- You need to wait until work has finished. Use a signal. Do not sleep.
- You need to pass ownership of a result.
- Several jobs go into one queue. The lessons on buffers and pools will put a bound on that queue.

If nobody touches the object after the transfer, a channel is enough. If both sides keep changing it, the channel does not protect that object.

---

<a id="when-not-to-use-a-channel"></a>
# When not to use a channel

- One function call in the same goroutine. A plain `return` is clearer than `go` plus a channel.
- A counter incremented by two goroutines. Use a mutex or an atomic. A stream of `+1` messages is the wrong tool, unless one goroutine owns the counter and the others send it commands. That design is a channel aimed at the owner. The counter is not a shared variable.
- "Make it concurrent" when no other work is free to proceed while this call waits.

---

<a id="common-mistakes"></a>
# Common mistakes

## Send or receive in one goroutine, with no partner

`ch := make(chan int); ch <- 1` in `main`. Nobody receives. Deadlock.

## A forgotten `make`

`var ch chan int`, then a send. The send waits forever. If that goroutine is the only one running, the runtime reports a deadlock. If `main` is off doing other work, the blocked send is a goroutine leak.

## A shared pointer after the send

You sent a `*User` and kept writing its fields while the receiver reads them. The data race is still there. The channel passed an address. It did not pass exclusive ownership.

## `Sleep` next to a channel

The channel is already the wait. `Sleep` after the receive adds no correctness. `Sleep` in place of the receive brings back the problem from the goroutine lesson.

## Expecting every receiver to see the same value

One send wakes one receive. Every other receiver keeps waiting for a later send.

---

<a id="best-practices"></a>
# Best practices

- Call `make` at the point the channel is born, not "somewhere later, if we need it."
- Let the element type be a value the receiver is allowed to keep. If you send a pointer, the sender does not write the object after the send.
- Give the channel one direction in the story you tell: these goroutines send, those receive. `main` may still hold the bidirectional type. Direction in a function signature is lesson 5, [Channel Directions](05-channel-directions.md).
- Do not let `len` drive the protocol.
- Wait for a result with a receive. Sleep is the wrong wait.
- If an operation is allowed to block, some other goroutine has to be able to unblock it. Put that goroutine in the structure, or name it in a comment.

---

<a id="summary"></a>
# Summary

- A channel is a typed transfer between goroutines, and a synchronization point.
- It exists so that passing a value is not a shared write with no happens-before edge.
- `var ch chan T` is `nil`. `make` creates the channel.
- At capacity 0, send and receive wait for the other side. On `nil`, they wait forever.
- One send feeds one receive.
- `go`, plus a receive in `main`, is how you wait for a result. `result := go f()` does not exist.
- A channel does not protect the shared object behind a pointer.

---

<a id="questions"></a>
# Questions

1. In what way is a channel different from a global variable?
2. In `ch <- expensive()`, if the send blocks afterward, has `expensive` already been called?
3. Why is `n = 42` in a goroutine, with `fmt.Println(n)` in `main`, both a data race and an ordering problem?
4. What is the zero value of a channel, and how does a send on it differ from a send on `make(chan int)`?
5. When does the runtime print that every goroutine is asleep?
6. When is that same picture a leak, rather than a fatal error?
7. How many receivers does one send reach?
8. What does a channel guarantee for a `*T`, and what does it leave open about the fields of that `T`?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Write a program in which a goroutine sends `42` and `main` prints the value it receives. Do not use `Sleep`.
2. Remove `go`. Leave the send, then the receive, in `main`. Predict the message before you run it.
3. Replace `make` with `var ch chan int`. Predict the difference.

## Medium

4. Three goroutines send 1, 2, and 3 on the same channel. `main` receives exactly three values. The order does not have to be 1, 2, 3. Explain why.
5. Send a `*User`. In the sender, change `Name` after the send, and print it in the receiver. Run with `-race` if the two accesses can overlap. Move the write to before the send, and say what changed in the model, not only in the output.
6. Write a `chan struct{}` signal that a goroutine sends when its work is finished. `main` waits for that receive, and only then prints "done".

## Challenge

7. Two goroutines receive from the same channel. Send five values. Show that the sum of everything both received still equals the sum of everything sent, and that one goroutine is allowed to receive nothing if the other takes every value. Do not close the channel. The `close` lesson has not happened yet. Each receiver forwards every value it gets on a second channel. `main` receives exactly five results from that channel and adds them up.

---

Check: write three programs and predict each one before you run it. `var ch chan int` then send. `make(chan int)` then send from `main` with no receiver. `close` on the `nil` channel. The state diagram in the [module README](README.md) is the answer key.

Next lesson: [Unbuffered Channels](03-unbuffered-channels.md). It treats capacity 0 as a handshake, not as a small queue.
