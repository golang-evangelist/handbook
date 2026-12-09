# Module 1 — Concurrency fundamentals

Module 1 is the foundation of the course. Finish it, and a goroutine, a channel, blocking, and the end of a stream should be one model in your head. `go`, `<-`, and `close` without that model produce programs that only happen to work.

The lessons are complete examples. This page is the map: what each piece is, when you wait, who closes, and which claims only sound right.

---

# Contents

- [Module at a glance](#module-at-a-glance)
- [Module goal](#module-goal)
- [What you should be able to do by the end](#what-you-should-be-able-to-do-by-the-end)
- [Prerequisites](#prerequisites)
- [The central mental model](#the-central-mental-model)
- [Goroutines](#goroutines)
- [`main` goroutine](#main-goroutine)
- [A goroutine is not an OS process](#a-goroutine-is-not-an-os-process)
- [Communication between goroutines](#communication-between-goroutines)
- [Channels](#channels)
- [Send](#send)
- [Receive](#receive)
- [The channel as a boundary](#the-channel-as-a-boundary)
- [Blocking](#blocking)
- [Unbuffered channel](#unbuffered-channel)
- [Buffered channel](#buffered-channel)
- [Channel direction](#channel-direction)
- [`range` over a channel](#range-over-a-channel)
- [`close`](#close)
- [Channel states](#channel-states)
- [`ok`](#ok)
- [Ownership and who closes](#ownership-and-who-closes)
- [Multiple senders](#multiple-senders)
- [Backpressure](#backpressure)
- [Goroutine leak](#goroutine-leak)
- [Deadlock and leaks](#deadlock-and-leaks)
- [The receiver returns early](#the-receiver-returns-early)
- [Concurrency is not the default](#concurrency-is-not-the-default)
- [Concurrency and parallelism](#concurrency-and-parallelism)
- [Practice](#practice)
- [Module completion criteria](#module-completion-criteria)
- [What comes next in module 2](#what-comes-next-in-module-2)

---

<a id="module-at-a-glance"></a>
# Module at a glance

```text
docs/module-1/
├── README.md
├── 01-goroutines.md
├── 02-channels.md
├── 03-unbuffered-channels.md
├── 04-buffered-channels.md
├── 05-channel-directions.md
├── 06-range-over-channels.md
├── 07-close-channel.md
└── 08-module-1-summary-and-exercises.md
```

| # | Lesson | What it solves |
| --- | --- | --- |
| 1 | [Goroutines](01-goroutines.md) | `go` does not wait; the return from `main` exits the process |
| 2 | [Channels](02-channels.md) | a typed handoff, and a wait |
| 3 | [Unbuffered](03-unbuffered-channels.md) | a rendezvous, and happens-before for a send/receive pair |
| 4 | [Buffered](04-buffered-channels.md) | a finite queue, `len`, `cap`, backpressure |
| 5 | [Direction](05-channel-directions.md) | `chan T`, `chan<- T`, `<-chan T` |
| 6 | [Range](06-range-over-channels.md) | reading while the stream lasts |
| 7 | [Close](07-close-channel.md) | the end of sending, not the end of the goroutine |
| 8 | [Summary and exercises](08-module-1-summary-and-exercises.md) | one model, before module 2 |

Read them in order. `range` has no end without `close`. `close` is meaningless until you know how a receive waits. Until `chan T` is clear, a channel direction has nothing to restrict.

---

<a id="module-goal"></a>
# Module goal

Being able to type `go worker()` is not the goal. For a program that fits on one page, you should be able to say:

- who runs alongside the caller
- which value moves from one goroutine to the other
- which line waits, and which event releases that wait
- who reports that there will be no more sends
- what happens if `main` returns before that

If the answer to any of these is "I'll add a `Sleep`", you are not done with the module.

---

<a id="what-you-should-be-able-to-do-by-the-end"></a>
# What you should be able to do by the end

- Explain the difference between the call `f()` and the statement `go f()`.
- Predict a deadlock on a send with no receiver, and on a receive with no sender.
- Predict the three panics: a second `close`, a send on a closed channel, and `close(nil)`.
- Write a producer that sends `0..n-1`, closes the channel, and returns `<-chan int`, and a consumer that reads it with `range`, including the case `n == 0`.
- Explain why `0` can be both a real value and the zero value after the stream ends, and how `ok` distinguishes them.
- Explain why a buffer of capacity N does not stand in for a receiver on send N+1.
- Reject a shared map or a shared `int` offered as "communication", and know what `-race` is looking for.

The exact self-check is in the [summary](08-module-1-summary-and-exercises.md).

---

<a id="prerequisites"></a>
# Prerequisites

Ordinary Go is enough: functions, `for`, `make` for a slice or a map, errors as return values, `go run`, and `go test`. The `sync` package, `select`, and `context` are omitted on purpose. You will see the names later, in the lessons that show how to wait. They are not tools for this module.

You need a Go toolchain with `-race`. Claims about data races are checked with the race detector, not by deciding that the output "looks fine".

---

<a id="the-central-mental-model"></a>
# The central mental model

In this module, one piece of work can depend on another in two ways.

The first is an ordinary call. The caller does not continue until the function returns. There is no second stack running alongside it.

The second is `go`. The caller continues. The runtime runs the function body later. The result does not come back to the `go` line. If a result has to exist, it travels on a channel, or through shared memory. Shared memory without synchronization is a data race. Under the [Go memory model](https://go.dev/ref/mem), the program is incorrect and not sequentially consistent. "Maybe stale data" is too weak a description, and "the compiler may do anything" is the C/C++ rule, not this one.

A channel is both a transfer and a synchronization point. A successful send happens-before the receive of that value. That is an ordering rule in the memory model. It does not promise that two goroutines will take turns in the order their `go` statements were written.

Completion is not implicit. The process stops when `main` returns, or when every goroutine waits forever and the runtime reports a deadlock. A goroutine blocked on a channel that nobody will ever unblock can stay alive until the process ends, as long as something else is still running. That is a leak. A leak is not a third way to finish successfully.

---

<a id="goroutines"></a>
# Goroutines

A goroutine is a unit of execution that the Go runtime creates and schedules. Its body is a function. `go f(x)` evaluates `x` immediately, puts the call on a queue, and does not wait for it.

The runtime decides when the body gets a CPU. The language does not offer the operating system as the API for that decision. Output from two goroutines therefore has no agreed order, and the body may never run at all if `main` returns immediately.

The full lesson is [01-goroutines.md](01-goroutines.md). The part that matters for the rest of the module is this: a goroutine with no channel for its result, and with nobody waiting for it to finish, is a demo, not a program.

---

<a id="main-goroutine"></a>
# `main` goroutine

`main` is the goroutine where the program starts. It is not a special kind of thread. The process has one special rule: when `main` returns, the process exits. Nothing waits for the other goroutines, and a `defer` they have not reached does not run.

Seeing a print immediately after `go` is an observation, not a guarantee. The print appears only if that goroutine gets a CPU before the process exits.

Deadlock is the other extreme. If `main` blocks on a receive, nobody sends, and nothing else is runnable, the runtime stops the process and reports that every goroutine is asleep. That message is a clearer signal than a silent exit. Both mean the same thing: the wait is not connected to an event that will happen.

---

<a id="a-goroutine-is-not-an-os-process"></a>
# A goroutine is not an OS process

It is not an OS thread either. The operating system creates a thread, the thread starts with a large stack, and a large number of blocked threads is expensive. The runtime creates a goroutine. The initial stack is small: since Go 1.4, on the order of 2 KiB, and it grows from there. That size is not a language contract. Do not cite "2, then 4, then 8, then 16" as if it were the specification.

A large number of goroutines makes sense when a large number of them are waiting. It does not make sense as a way to speed up a short computation whose result the caller needs immediately. The scheduler does not promise parallelism. Parallelism depends on how many threads may run at once. That limit is `GOMAXPROCS`, covered in module 3. For module 1, one fact is enough: concurrent does not mean "at the same time, on several cores".

---

<a id="communication-between-goroutines"></a>
# Communication between goroutines

Two goroutines that share no memory, and that do not communicate, cannot exchange a result. The moment they share a variable, they need synchronization. A channel is how you transfer a value and synchronize that transfer in one step.

"Do not communicate by sharing memory; share memory by communicating" is a design rule. It is not a ban on every mutex. The mutex arrives in module 3, for state that really is shared. In module 1, a shared `int` written by two goroutines is a race, even when a test sometimes passes. A channel between them removes the shared write. It does not lock the `int` by magic.

A pointer sent on a channel still points at the same object. If both sides mutate that object after the send, they are sharing memory again. The channel synchronized the handoff of the pointer. It did not synchronize later writes to the object.

---

<a id="channels"></a>
# Channels

A channel is a type. `chan int` carries `int` values. The compiler rejects a `string` sent on that channel. The zero value of `chan T` is `nil`. It is not an open channel. `make` creates an open channel.

```go
ch := make(chan int)     // unbuffered
buf := make(chan int, 4) // buffer of 4
var missing chan int     // nil
```

One send hands one value to one receive. A channel is not a fan-out that duplicates a message. Two receivers share the queue.

The full lesson is [02-channels.md](02-channels.md).

---

<a id="send"></a>
# Send

`ch <- v` hands over `v`.

On an unbuffered channel, the send waits for a receiver. On a buffered channel, it waits only when the queue is full. On a closed channel, it panics. On `nil`, it waits forever.

A send that completes happens-before the receive of that value. After the receive, the receiver may observe what the sender wrote before that send. Lines outside that pair stay unordered.

`close` is not a send of a value of type `T`. It is a separate operation, covered in the lesson on closing.

---

<a id="receive"></a>
# Receive

`v := <-ch` waits for a value when the channel is open and empty. `v, ok := <-ch` also reports whether the value was sent.

A receive on a closed, empty channel does not panic. It returns the zero value and `ok == false`, and it returns immediately. A receive while the buffer still holds values returns those values, even after `close`.

A receive on `nil` waits forever. That is not the end of the stream.

---

<a id="the-channel-as-a-boundary"></a>
# The channel as a boundary

A channel is the boundary between a producer and a consumer. A value crosses it. A shared object that both sides keep mutating does not, unless you deliberately sent a pointer and agreed who may write after the receive.

The boundary is also in the signature. A function that returns `<-chan T` says: read. Do not send, and do not close. A function that accepts `chan<- T` says: you may send. The full type `chan T` stays with the owner that created the channel.

The boundary does not keep the process alive. If nobody receives, the sender blocks. If `main` then returns, the process exits, and the blocked sender disappears with it.

---

<a id="blocking"></a>
# Blocking

Blocking means this goroutine makes no progress until an event occurs. On a channel, the event is a partner for the rendezvous, a free slot in the buffer, a value in the buffer, or `close` for a receiver.

Blocking is not a fault by itself. The fault is a block whose event does not exist. A send with no receiver and no free buffer slot is that fault. A receive with no sender and no `close` is that fault.

`time.Sleep` does not wait for a channel event. It waits for the clock. If the work outlasts the sleep, the sleep is too short. If the work finishes sooner, the sleep was wasted. In the examples in this module, a sleep may be used to show that a print happens at all. It must not be the way you wait for a goroutine.

---

<a id="unbuffered-channel"></a>
# Unbuffered channel

`make(chan T)` has capacity zero. There is no queue where a value can sit without a receiver. Send and receive meet. Until they meet, whichever side arrived first waits.

An unbuffered send in `main`, with no other goroutine receiving, therefore deadlocks with itself. The receiver would have to be `main`, and `main` is stuck in the send.

Choose this when the handoff has to be observed before the sender continues. An unbuffered channel is not a slower, obsolete channel. A buffer is not an upgrade you should always turn on.

The full lesson is [03-unbuffered-channels.md](03-unbuffered-channels.md).

---

<a id="buffered-channel"></a>
# Buffered channel

`make(chan T, n)` with `n > 0` has a queue of n slots. `cap` is n. `len` is how many values currently sit in the queue. `len` changes as soon as someone else sends or receives. That is why `if len(ch) < cap(ch) { ch <- v }` does not reserve a slot.

A send blocks only on a full queue. A receive blocks on an empty open queue. A send into a full buffer looks like an unbuffered send: the goroutine waits for an event. The difference is that the first n sends can complete with no receiver.

A large n delays both the symptom of the bug and the memory cost. The program "works" until the queue fills up.

FIFO applies inside a single channel. Two channels do not share a queue.

The full lesson is [04-buffered-channels.md](04-buffered-channels.md).

---

<a id="channel-direction"></a>
# Channel direction

```text
chan T       send, receive, close
chan<- T     send and close
<-chan T     receive and range
```

`make` returns `chan T`. Assignment produces the narrower type. The reverse assignment does not compile. A conversion does not allocate a second buffer.

`close` on a `chan<- T` compiles. The direction does not limit you to a single closer. Two producers that both hold `chan<- T`, and that both call `close`, still panic.

Direction is a contract the compiler checks. It does not change when a send blocks, and it does not change happens-before.

The full lesson is [05-channel-directions.md](05-channel-directions.md).

---

<a id="range-over-a-channel"></a>
# `range` over a channel

`for v := range ch` receives while the channel is open, and while anything remains in the buffer. It stops when the channel is closed and empty. There is no index. The loop does not close the channel. It does not count in advance.

The same loop, written by hand, is `v, ok := <-ch`, leaving the loop when `ok` is false. The body of `range` does not observe the end. The end is leaving the loop.

`range` on `nil` waits forever. `range` on an open channel that nobody closes waits forever, even after the buffer has already been read.

This is not `for i := range n` from Go 1.22. That `range` counts integers. It does not touch a channel.

The full lesson is [06-range-over-channels.md](06-range-over-channels.md).

---

<a id="close"></a>
# `close`

`close(ch)` tells receivers that no further values will be sent.

It does not discard the buffer. It does not stop goroutines. It does not set `ch` to `nil`. It does not wait for the queue to drain. One call wakes every receiver waiting for the end. One send wakes exactly one receiver.

A second `close` panics. A send after `close` panics. `close(nil)` panics. A receive after `close` does not panic.

In a producer, `defer close(ch)` runs on every return from that function. It does not run while the function is still blocked in a send.

The full lesson is [07-close-channel.md](07-close-channel.md).

---

<a id="channel-states"></a>
# Channel states

| | `nil` | open, empty, cap 0 | open, buffered | closed, buffer empty | closed, values still buffered |
| --- | --- | --- | --- | --- | --- |
| send | waits forever | waits for a receiver | waits only if full | panic | panic |
| receive | waits forever | waits for a sender | waits only if empty | zero value, `ok == false` | value, `ok == true` |
| `close` | panic | once | once | panic | panic |
| `range` | waits forever | waits | waits after the buffer drains | stops | drains first, then stops |

A `nil` channel is not a closed channel. A closed channel went through `make`, then through `close`. `close` does not erase the channel's identity, and it does not create a new channel.

```text
nil --make--> open --close--> closed
                |                |
                send/recv        receive drains the buffer
                may block        then ok == false
                                 send and a second close panic
```

A finished empty stream, the kind `range` stops on immediately, is `make` followed by `close`. It is not `var ch chan int`. The checks that have to pass are `go test -race ./examples/module-1/pipeline`.

---

<a id="ok"></a>
# `ok`

`v, ok := <-ch` separates "a value arrived" from "the stream is finished".

For `chan int`, both cases can produce `0`. Only `ok` tells them apart. A loop that stops on `v == 0` drops real data. The loop `for { v := <-ch }`, with no `ok`, prints zero forever once the channel is closed.

`ok` does not make the receive non-blocking. On an open, empty channel, `v, ok := <-ch` still waits. The non-blocking attempt is a `select` with `default`, in module 2.

`range` performs the same check. The loop body does not mention `ok`.

---

<a id="ownership-and-who-closes"></a>
# Ownership and who closes

The code that creates the channel decides who sends, who receives, and who closes. That is ownership. It is not "whoever finishes the work first".

The closer is the code that knows no further send will start. With a single producer, the producer is the closer: once, after the last send. The consumer usually does not know that. If the consumer closes, the next send panics. That is why the consumer is given `<-chan T`.

Not every channel needs to be closed. Close for the reader who reads until the end, with `range` or with `ok`. A single receive, when the send is known to happen, does not need an end of stream. Closing "just to be tidy", while the channel still has a sender, panics.

---

<a id="multiple-senders"></a>
# Multiple senders

Each element still has one receiver. Several senders only share the same queue. The order among them is not the order of the `go` lines.

None of them may call `close` as soon as that sender is done. Another sender may still be in progress, so a second `close`, or a send on the closed channel, panics. The panic fires in whichever goroutine reaches `close` or the send second. It looks random. It is not.

One closer, separate from the senders, waits until every sender has finished, then closes once. Waiting for N goroutines is `WaitGroup`, in module 2. The rule holds before that tool exists: there is one closer.

Several receivers are not several copies. Whoever receives first took the value. `close` is what every receiver is allowed to observe, because the end is not an element of type `T`.

---

<a id="backpressure"></a>
# Backpressure

Backpressure stops the sender when the consumer cannot keep up. On an unbuffered channel it begins at the first send that has no receiver. On a buffered channel it begins when the queue is full.

That is the correct behavior when a fast producer must not pile up unbounded work. It is a bug if the buffer was added so the send "would not block", while the consumer is absent or slow forever. Then N is only a delay.

`len` is not a throttle. Between reading `len` and sending, another sender can fill the queue. The send blocks anyway — or, if you meant to drop the extra value, you sent it anyway.

A buffer trades latency for memory. A value can sit in the queue until it is stale. Under load, a longer queue means the oldest item has been waiting longer. The buffer is not a promise about latency.

---

<a id="goroutine-leak"></a>
# Goroutine leak

A leak is a goroutine that can no longer finish, while the process is still alive.

In this module the usual cause is a send on a channel nobody will read, or a `range` over a channel nobody will close, while `main` is busy with something else: a server, an infinite loop, or a wait on another channel.

The symptom is not always the deadlock message. That message requires every goroutine to be asleep. One goroutine that is still running hides the others that are stuck.

`close` does not repair a leak if you call it from the consumer and crash the sender that way. It also does not repair a leak when `defer close` sits in a function that is already blocked on a send. That `defer` has not run.

Every goroutine you start needs a sentence that says what makes it return. In this module the sentence is either "the process exits with `main`" or "the channel event will happen". The first sentence stops being enough as soon as the process is supposed to stay up.

---

<a id="deadlock-and-leaks"></a>
# Deadlock and leaks

Deadlock, as the runtime detector defines it: no goroutine can make progress. The process stops, and you get a stack. The failure is loud.

A leak: at least one goroutine can still make progress, while others wait for an event that will not come. The process stays alive. The failure is quiet.

Both are the same design failure, with different symptoms. The repair is not a longer `Sleep` in the hope that the detector stays silent, and it is not a larger buffer that pushes the send past the end of the test.

A loud example: `main` executes `<-ch`, nobody sends, and nobody closes.

A quiet example: a goroutine executes `for v := range ch`, nobody closes, and `main` waits on another channel that is still live. The first goroutine is not what keeps the process alive, and it never finishes.

---

<a id="the-receiver-returns-early"></a>
# The receiver returns early

```go
for v := range ch {
    if done(v) {
        return
    }
}
```

The loop has stopped. The channel is not closed. On the next `ch <- v`, the sender still needs a receiver. If there is none, the sender blocks. Its `defer close` blocks with it.

A consumer that calls `close` at that point must see `chan T` or `chan<- T`. The next send panics. That is a crash. It is not cancellation.

Cancellation is a different signal: stop sending. It is not `close` on the data channel. In module 2 the signal can be another channel in a `select`. In module 3 it can be a `context`. In module 1, notice the gap. Do not paper over it with the wrong `close`.

If the consumer must stop, and the producer is still allowed to finish sending, someone still has to read, or the producer has to stop. Both are part of the protocol. A bare `return` is not a protocol.

---

<a id="concurrency-is-not-the-default"></a>
# Concurrency is not the default

`go` has a cost in readability: order, completion, ownership, and a race if memory is shared beside the channel. A single call in the same goroutine, when nothing is waiting and there is no other work, stays simpler.

Start a goroutine when some other work can proceed during a wait, or when the work is independent and you know how to wait for it to finish. Do not start one because the lesson exists.

The same standard applies to a buffer. A capacity greater than zero needs a sentence that says what N is and what N+1 is. Without that sentence, keep the unbuffered channel, or keep the ordinary call.

---

<a id="concurrency-and-parallelism"></a>
# Concurrency and parallelism

Concurrency is structure: several pieces of work are in progress. They do not have to occupy several cores at the same instant. Parallelism is real overlap on more than one processor.

Module 1 teaches the structure. A program with ten goroutines on one processor still obeys every channel rule. The bodies simply do not overlap on two cores. A race still exists if they share memory, because they interleave on a single processor too.

Do not measure "a channel is slower than a mutex" with one microbenchmark in this module. You do not yet have a mutex as a tool, and you have not yet asked which state is shared. First make the program correct, with no `Sleep` and no race.

---

<a id="practice"></a>
# Practice

After each lesson, practise the same topic in the extras. Every track has seven levels, from beginner to senior+.

| Track | What you do |
| --- | --- |
| [Interview questions](../extras/01-interview-questions/module-1/README.md) | Answer out loud, then compare with the model answer |
| [Best practices](../extras/02-best-practices/module-1/README.md) | Spot the wrong snippet a code review should reject |
| [Exercises](../extras/03-exercises/module-1/README.md) | Write small programs that must pass `go test -race`. Each exercise has a hint and a collapsed solution |
| [Case studies](../extras/04-case-studies/module-1/README.md) | Diagnose one realistic incident and fix it |

Which level after which lesson:

| After lesson | Level |
| --- | --- |
| [01 Goroutines](01-goroutines.md) · [02 Channels](02-channels.md) · [03 Unbuffered channels](03-unbuffered-channels.md) | `01-beginner` |
| [04 Buffered channels](04-buffered-channels.md) · [05 Channel directions](05-channel-directions.md) | `02-junior` |
| [06 Range over a channel](06-range-over-channels.md) | `03-junior-to-medior` |
| [07 Closing channels](07-close-channel.md) | `04-medior`, `05-medior-to-senior` |
| [08 Summary and exercises](08-module-1-summary-and-exercises.md) | `06-senior`, `07-senior-plus` |

Start each level with the interview file, then best practices, the exercise, and the case study. The reference package for this module is [`examples/module-1/pipeline`](../../examples/module-1/pipeline/). Run `go test -race ./examples/module-1/pipeline` from the `golang/go-concurrency` directory. Filenames use *medior* for *intermediate*.

---

<a id="module-completion-criteria"></a>
# Module completion criteria

The module is done when:

- you can work through the [summary](08-module-1-summary-and-exercises.md) without opening a lesson for more than one item
- the small projects in that lesson run without `Sleep`
- you can look at someone else's snippet and say whether the outcome is a deadlock, a panic, a silent wait, or a correct finish
- `-race` is a habit on any test that actually runs the concurrent part

If you still add a buffer so a send will not block, and you cannot name the receiver, you are not done.

---

<a id="what-comes-next-in-module-2"></a>
# What comes next in module 2

Module 2 keeps the same rules. It adds more than one wait.

- `select` waits on several channels and continues with the one that is ready
- `default` in a `select` tries without waiting
- `WaitGroup` waits for N goroutines, and then a single closer may close
- a pool, a pipeline, fan-out, and fan-in arrange several workers under the same ownership rules

Next: [Module 2](../module-2/README.md).
