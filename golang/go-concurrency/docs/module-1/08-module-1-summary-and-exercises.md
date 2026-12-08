# Module 1 — Summary and Practical Exercises

> **Module:** 1 — Fundamentals
>
> **Lesson:** 8/8
>
> **File:** `docs/module-1/08-module-1-summary-and-exercises.md`

---

# Contents

- [What you learned](#what-you-learned)
- [Module 1 map](#module-1-map)
- [How the pieces fit](#how-the-pieces-fit)
- [Which channel to use](#which-channel-to-use)
- [Common beginner mistakes](#common-beginner-mistakes)
- [Rules to remember](#rules-to-remember)
- [Checklist](#checklist)
- [Mini projects](#mini-projects)
- [Final exercises](#final-exercises)
- [What module 2 adds](#what-module-2-adds)

---

# Lesson goal

This lesson adds no new primitive. It checks that the eight lessons are one model, not eight separate bits of syntax.

After it, you can look at a small program and say who sends, who receives, who closes, when an operation waits, and what happens if `main` returns, if nobody closes, or if someone closes twice. You can show the same thing in a program that does not use `time.Sleep` as synchronization.

---

<a id="what-you-learned"></a>
# What you learned

A goroutine is a function that `go` places on the runtime's queue. The caller does not wait for it to return. `go` is not an expression, and it has no result. When `main` returns, the process exits, including goroutines that have not yet been given any CPU time. The order of several `go` statements is not a contract. The initial stack is small (at least 2 KiB since Go 1.4, adaptive since Go 1.19) and it grows. That is a runtime detail, not a number your program's correctness may depend on. `Sleep` shows that something happened. It does not wait for an event.

A channel is a typed transfer between goroutines, and a point where an operation can wait. `make` creates a channel. A `nil` channel was never created: send and receive on it wait forever, and `close` on it panics.

An unbuffered channel is a rendezvous. Send waits for a receiver, and receive waits for a sender. A send happens-before the matching receive completes, and on an unbuffered channel the receive also happens-before the send completes. That is not a wall-clock ordering of arbitrary lines in two goroutines.

A buffered channel has a queue with room for `cap` values. `len` is how many slots are occupied right now, and it is not a lock. Send blocks when the queue is full. Receive blocks when the queue is empty and the channel is open. A buffer delays backpressure. It does not remove backpressure, and a capacity of N does not give you N goroutines.

Direction is part of the type. `chan<- T` may send and may close. `<-chan T` may receive and may not close. You can narrow `chan T` to a directional type. The widening conversion does not compile. The runtime behavior does not change.

`range` receives until the channel is closed and empty. `close` says that no further values will be sent. It does not clear the buffer, it does not stop goroutines, and it does not set the channel to `nil`. A second `close`, and a send on a closed channel, both panic. A receive on a closed, empty channel returns the zero value and `ok == false`. There is one closer, and it is the code that knows sending is finished.

---

<a id="module-1-map"></a>
# Module 1 map

```text
go f()                 run without waiting
                       returning from main exits the process

channel                a type, and a place to wait
  nil                  send and receive wait forever; close panics
  unbuffered           rendezvous; send happens-before receive
  buffered             a queue of length 0..cap, then waiting again
  direction            the compiler restricts the operations

receive to the end     range, or v, ok := <-ch
end of sending         close once, from the owner of the sends
```

| Lesson | If you remember only this |
| --- | --- |
| [Goroutines](01-goroutines.md) | `go` does not wait; `main` does not wait for `go` |
| [Channels](02-channels.md) | the transfer is typed, and it can block |
| [Unbuffered](03-unbuffered-channels.md) | the handoff is synchronous |
| [Buffered](04-buffered-channels.md) | N slots, not permission to forget the receiver |
| [Directions](05-channel-directions.md) | the role lives in the signature, and it is checked before the program runs |
| [Range](06-range-over-channels.md) | read for as long as the stream lasts |
| [Close](07-close-channel.md) | the end of sending, not the end of another goroutine |

---

<a id="how-the-pieces-fit"></a>
# How the pieces fit

A goroutine with no channel can run only while the process stays alive, and it is correct only if it shares no memory without synchronization. The moment a result has to come back, or a receiver has to learn that the stream is finished, you need a channel.

A channel with no defined end leaves `range` waiting. `close` is not an appendix bolted on at the end of the course. It is what lets the loop from the `range` lesson stop.

`close` with no agreement about who calls it panics. Direction takes `close` away from the consumer. Ownership leaves a single closer on the sending side.

A buffer changes when a send waits. It does not change who closes, and it does not change what `ok` means. After `close`, an unbuffered channel and a buffered channel follow the same receive rule: first the values still in the buffer (an unbuffered channel has none), then the zero value with `ok == false`.

`main` still decides whether the process lives. If `main` returns while a goroutine is blocked on a send, the process exits, and `defer close` in that goroutine does not run. A deferred call runs when its function returns or panics, not when the process exits. A channel does not keep the process alive.

---

<a id="which-channel-to-use"></a>
# Which channel to use

| Situation | Choice |
| --- | --- |
| the handoff has to be observed immediately | unbuffered, `make(chan T)` |
| a known short burst, and a receiver exists | buffered, with an N you can justify |
| exactly one result, and the receiver arrives later | capacity 1, and exactly one receive |
| a stream of unknown length | the producer sends and closes; the consumer uses `range` |
| the signature of a function that only sends | `chan<- T` |
| the signature, or the result, of a stream that is only read | `<-chan T` |
| "use a huge buffer so it never blocks" | a postponed deadlock, or postponed memory use |

`nil` is not how you spell an empty stream. An empty stream that is already finished is a channel you created and closed at once:

```go
ch := make(chan int)
close(ch)
```

`range` over that channel never enters the body. `range` over `var ch chan int` never leaves the loop.

A single value does not need `range`. `v := <-ch` is enough when you know the send will happen. You need `ok` when the end of the stream and a real value are both allowed to look like zero.

---

<a id="common-beginner-mistakes"></a>
# Common beginner mistakes

1. Start a goroutine with `go`, return from `main` immediately, and wonder why nothing was printed.
2. Use `time.Sleep` instead of waiting for a value or for the end of the stream.
3. Share a map or an `int` across goroutines, then decide it is fine because you never ran with `-race`.
4. Send on an unbuffered channel from `main`, with no receiver. Deadlock.
5. Allocate a large buffer instead of writing a receiver. The same deadlock, later.
6. Call `len`, then send, as if `len` had reserved a slot.
7. Forget `close`, so `range` waits.
8. Call `close` twice, or send after `close`.
9. Let the consumer call `close`, so the producer panics on its next send.
10. Stop on `v == 0` instead of on `ok`, or instead of leaving `range`.
11. Run two `range` loops and expect both to see every value.
12. `return` from `range` early, and leave the producer blocked on send.
13. `defer close` a `nil` channel because `make` is written below the `defer`.
14. Believe that `close` stops goroutines or empties the buffer.
15. Turn the arrow around: write `chan<-` where the signature needs `<-chan`.

Each of these fails in a specific way before it looks like a "random" crash: a deadlock message, a panic that mentions a closed channel, output that sometimes disappears, or a report from `-race`. A program that passes only sometimes is not evidence that the model holds.

---

<a id="rules-to-remember"></a>
# Rules to remember

- Every goroutine has an owner, and a sentence that says how it stops. Nothing outside it can stop it: it stops when its function returns. The only thing in this module that stops every goroutine at once is the process ending, for example when `main` returns.
- The sender closes. There is one closer. It closes after the last send, not before.
- `close` does not clear the buffer, and it does not kill goroutines.
- Blocking is correct when some event will unblock it: the other party in a rendezvous, a free buffer slot, or `close` for a receiver.
- Blocking is a bug when that event will never happen.
- A `nil` channel waits forever. A closed, empty channel completes at once with the zero value.
- `ok == false` means the stream has ended. It does not mean "a zero arrived."
- Direction narrows what you may do. It does not widen a channel, and it does not count closers.
- One send delivers to one receive. `close` is the signal every receiver is allowed to observe.
- Capacity is part of the design. If you cannot say what happens at N+1, N is the wrong number.
- Happens-before applies to the send and the receive of that value. It is not a wall-clock schedule of the whole program.
- Concurrency is not the default. A direct call in the same goroutine is easier to read when nothing has to wait and there is no other work to overlap.

---

<a id="checklist"></a>
# Checklist

- [ ] I can explain what `go` does immediately, and what it does not do.
- [ ] I can explain why `main` returning is not a deadlock, while a program in which every goroutine is blocked forever is one.
- [ ] For `make(chan T)` and `make(chan T, n)`, I know when send blocks and when receive blocks.
- [ ] I know that `len` does not reserve a slot.
- [ ] I know what compiles on `chan<- T` and on `<-chan T`, including `close`.
- [ ] I know that `chan T` can be narrowed, and that a directional channel cannot be widened.
- [ ] I know when `range` stops, and what it does with values left in the buffer.
- [ ] I know the three panics: `close` twice, send on a closed channel, and `close` on a `nil` channel.
- [ ] I know that receive on a closed, empty channel does not panic.
- [ ] I know who calls `close` when there is one producer, and why two `defer close` calls on the same channel are wrong.
- [ ] I know that leaving `range` early leaves the sender blocked.
- [ ] The program from the mini project below runs without `Sleep`, and it passes `go test -race` when it lives in a package that has a test.

If an item sends you back to a lesson, go back before you start the exercises. The exercises check the model. They do not replace it. The reference that has to stay green is `go test -race ./examples/module-1/pipeline`: generate and close, double closes only its own output, zero is data, and one `close` wakes every waiter.

---

<a id="mini-projects"></a>
# Mini projects

Each one is a small `main` package. Run each program more than once. Where more than one goroutine is involved, run it with `go run -race` (or `go test -race`, once it has a test) even if the only thing you share is a channel. Channel operations are synchronized. A race appears when, next to those operations, you also touch the same variable.

## 1. A counter that is not a shared variable

`generate(n int) <-chan int` sends `0..n-1` and closes. `main` sums the values with `range` and prints the sum. For `n == 0` the sum is 0 and the program exits. No `Sleep`. No global `int`.

## 2. Three predictions, written down before you run

Write three programs of a few lines each. Before `go run`, write down the outcome: deadlock, panic, or printed output.

- send on an unbuffered channel from `main`, with no receiver
- `close`, then send
- `make(chan int)`, `close`, then a `range` that only counts how many times the body runs

The third program enters the body zero times.

## 3. Zero is data

A `chan int` sends `0`, then `1`, then closes. The output must contain 0. A loop that stops on `v == 0` is not a solution. Show that loop's output next to the correct output.

## 4. A buffer is not the fix

First, send on an unbuffered channel from `main` with no receiver. Then use `make(chan int, 2)` and send three times from `main`. The third send still blocks. In a comment, say what would have to exist for that third send to complete while the capacity stays 2.

## 5. Direction at the boundary

Write `produce(chan<- int)` and `consume(<-chan int)` over the same channel from `make`. `consume` reads with `range`. Try to send from `consume` and confirm that the file does not compile. Then return `<-chan int` from `generate` and reach the same conclusion for the caller.

## 6. One `close`, three waiters

Three goroutines wait on `<-done` where `done` is a `chan struct{}`, and each one reports that it got past the receive. `main` calls `close(done)` once. All three must report, and you must not send three times. Keep `main` alive until all three have reported, with a result channel that `main` receives from three times. Do not use `Sleep`.

---

<a id="final-exercises"></a>
# Final exercises

## 1. A two-stage pipeline

`generate(n)` returns `<-chan int`. `double(in <-chan int) <-chan int` reads its input to the end, sends `v*2`, and closes its own output. `main` prints every value with `range`.

Check `n == 0` and `n == 1`. Check that each `close` runs exactly once: `generate` closes the input, and `double` closes the output. `main` does not call `close`.

## 2. An early consumer, with no fake fix

The producer sends 0..99 on an unbuffered channel. The consumer returns at 10. Show that the producer stays blocked on the next send. Do not call `close` from the consumer.

In a comment, describe a second channel, `stop`, that the producer is allowed to watch. Skip `select` for now if you do not want to jump ahead to module 2. It is enough to say why `stop` must not be the data channel: `close` on the data channel makes the next send panic, and what you want is for sending to stop.

## 3. Two producers, one queue

Two goroutines each send three distinct values on one channel. Neither calls `close`. Write it two ways. In the first, `main` receives exactly six values with ordinary receives. Nobody reads to the end, so no `close` is needed. In the second, `main` reads with `range`. Now someone has to close, and it must be one closer that runs after both producers have finished sending: each producer reports on a second channel when it is done, and a separate goroutine receives both reports and then closes the data channel once. Say why there is still exactly one closer in the second program.

If you add `defer close` in both goroutines, write down the panic before you leave the code that way.

## 4. What `-race` reports, and what a channel does not fix

One goroutine writes `nums[i] = i` on a shared slice. Another reads that same slice. There is no channel between the two accesses. Run with `-race`. Then turn each write into a send, and the read into a receive, so that the slice is not shared. `-race` must go quiet. In a comment, note that the channel did not lock the slice. It removed the shared write.

---

<a id="what-module-2-adds"></a>
# What module 2 adds

Module 1 has one channel, and a wait on that channel. Module 2 adds a wait on several events, and a wait on several goroutines.

- `select` waits until one of several channel operations is ready, and picks one at random when more than one is ready. It is also the tool for the `stop` channel in the early-consumer exercise.
- `default` in a `select` is a non-blocking attempt. It is not a replacement for `ok`.
- `WaitGroup` waits until N goroutines have finished. It is how you coordinate the closer when there are several producers: wait for all of them, then `close` once.
- A worker pool, a pipeline, fan-out, and fan-in arrange these primitives into shapes with more than one worker. The same rules still hold. There is one closer, a buffer is not magic, and `main` does not wait for other goroutines by itself.

Until you can state those rules without opening the lesson, module 2 only adds more places where the same mistake shows up with a new symptom.

---

Next module: Module 2 (`select`, `WaitGroup`, worker pools).
