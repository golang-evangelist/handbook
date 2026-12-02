# Buffered Channels

> **Module:** 1 — Fundamentals
>
> **Lesson:** 4/8
>
> **File:** `docs/module-1/04-buffered-channels.md`

---

# Contents

- [What a buffered channel is](#what-a-buffered-channel-is)
- [Why it exists](#why-it-exists)
- [Creating a buffered channel](#creating-a-buffered-channel)
- [Capacity (`cap`)](#capacity-cap)
- [Length (`len`)](#length-len)
- [How the internal buffer works](#how-the-internal-buffer-works)
- [When the sender blocks](#when-the-sender-blocks)
- [When the receiver blocks](#when-the-receiver-blocks)
- [Buffered and unbuffered](#buffered-and-unbuffered)
- [Typical uses](#typical-uses)
- [Advantages and disadvantages](#advantages-and-disadvantages)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

After this lesson you can create a channel of capacity N, tell `cap` from `len`, and say when send and receive block. You can describe the FIFO order and choose N as part of the design. You can also explain why a larger buffer leaves synchronization in place, and why it cannot hide a missing receiver forever.

---

<a id="what-a-buffered-channel-is"></a>
# What a buffered channel is

A buffered channel is a queue of fixed length.

```go
ch := make(chan int, 3)
```

A send may put a value in the queue and return while fewer than 3 values are queued, even if nobody is receiving. A receive may take a value out and return while the queue is not empty, even if nobody is sending.

When the queue is full, send behaves like an unbuffered send: it waits for a receive that frees a slot. When the queue is empty, receive waits for a send.

---

<a id="why-it-exists"></a>
# Why it exists

Sender and receiver are often ready at different times. A short burst can sit in the queue instead of parking the producer on every send.

That only separates them in time. The synchronization rules are the same. Once the queue is full, the next send waits again, as on an unbuffered channel, until a receive frees a slot. The queue has a fixed bound. It is not an unlimited queue, and a large bound is not evidence that the program is fast.

The other use is narrower: returning one result. The goroutine sends it on `make(chan T, 1)` and can return before the caller reaches the receive, as long as the caller really does receive. If nobody receives, that value is never read, and a second send blocks.

---

<a id="creating-a-buffered-channel"></a>
# Creating a buffered channel

The second argument to `make` is the capacity, an integer greater than zero. Zero is unbuffered, and that was the previous lesson.

```go
ch := make(chan Job, 8)
```

You cannot change the capacity later. Channels have no `append` and no resize. To get a different capacity, create another channel and point the senders and receivers at it. Values left in the old channel stay there.

---

<a id="capacity-cap"></a>
# Capacity (`cap`)

`cap(ch)` is the N from `make`. It is the largest number of values allowed to sit in the channel with no receiver taking them off at the same time.

N is the queue depth. It is not how many goroutines you start, and it is not `GOMAXPROCS`.

N costs memory, and `make` pays all of it at once: it allocates room for N values even if nothing is ever sent. `make(chan [1024]byte, 100000)` takes about 100 MB while `len` is still 0. If a value is a pointer or a slice header, the objects behind it stay alive until a receive takes the value out and nothing else holds a reference. A large N is a large fixed cost. It is not spare room that costs nothing.

---

<a id="length-len"></a>
# Length (`len`)

`len(ch)` is how many values are in the buffer right now. It is not the capacity.

```go
ch := make(chan int, 2)
fmt.Println(len(ch), cap(ch)) // 0 2
ch <- 10
fmt.Println(len(ch), cap(ch)) // 1 2
```

`len` is a snapshot. It is still true when you act on it only if no other goroutine touches the channel in between. Another goroutine can send or receive in the gap after `len` returns. So this:

```go
if len(ch) < cap(ch) {
	ch <- v
}
```

is not a safe protocol. Between the `if` and the send the queue can fill, and the send blocks even though you just checked. "Send if there is room, otherwise give up" is `select` with `default`, in module 2. That is a deliberate drop. It is not a check of `len`.

---

<a id="how-the-internal-buffer-works"></a>
# How the internal buffer works

The queue is FIFO. The first value sent is the first value received, for values that entered the same channel.

```text
cap 3

send 1 → [1]
send 2 → [1 2]
send 3 → [1 2 3]  full
receive → 1, left [2 3]
send 4 → [2 3 4]
```

A full buffer does not throw away the old value. The send waits. Nothing overwrites the head unless you build that behavior yourself, with some other mechanism.

`close` does not clear the queue. Values already inside still come out in order. The lesson on `close` returns to this point. Closing is not the same as draining.

If a receiver is already waiting, the runtime may hand it the value directly and skip the buffer array. You still observe FIFO for the operations that paired. In that case `len` stays 0 after the send, because the value never sat in the queue.

---

<a id="when-the-sender-blocks"></a>
# When the sender blocks

A send blocks only when the queue is full, that is, when `len == cap`.

```go
ch := make(chan int, 1)
ch <- 1 // does not block
ch <- 2 // blocks until someone receives
```

Once a receive takes 1, the send of 2 may proceed.

If nobody ever receives, the first `cap` sends succeed and the next one blocks. A test that sends no more values than the capacity can pass with no receiver at all. The test is incomplete. A pass does not show that the channel is wired up correctly.

---

<a id="when-the-receiver-blocks"></a>
# When the receiver blocks

A receive blocks when the queue is empty, the channel is open, and nobody is sending at that moment.

```go
ch := make(chan int, 2)
<-ch // blocks; capacity 2 does not help an empty queue
```

Capacity does not create values. It helps a send only while a slot is free, and a receive only while something is there to take.

One sentence covers it: send waits on a full queue, receive waits on an empty queue. On an unbuffered channel both rules apply all the time, because a queue of size 0 is always full and always empty. A send waits unless a receiver is already waiting, and a receive waits unless a sender is.

---

<a id="buffered-and-unbuffered"></a>
# Buffered and unbuffered

| | Unbuffered | Buffered |
| --- | --- | --- |
| `make` | `make(chan T)` | `make(chan T, n)`, n > 0 |
| send, no receiver | waits | waits only once the queue is full |
| receive, no sender | waits | waits only once the queue is empty |
| transfer | seen at once | may wait in the queue |
| backpressure | from the first send | after N sends |
| `len` | 0 | 0 to n |

Both kinds still share the same facts: one send pairs with one receive, the element type is fixed, `nil` is a different case, and `close` is its own lesson.

A buffered channel does not cancel synchronization. It postpones synchronization while a slot is free. Happens-before still ties the send of a value to the receive of that same value. A value sitting in the queue has not been seen by the receiver yet.

The memory model has one more rule for capacity C: the k-th receive happens-before the (k+C)-th send completes. That rule is what lets a buffered channel work as a counting semaphore, which module 4 uses.

---

<a id="typical-uses"></a>
# Typical uses

- A job queue whose depth you chose, on purpose, to be N, with workers that drain it. The number of workers is not N. Each number has its own reason. The pool is module 2.
- One result: capacity 1, and exactly one receive in the caller.
- A short burst the receiver can absorb before the queue fills. If the sender stays ahead of the receiver, the queue fills and the sender blocks. That block is backpressure, which is what you want from a full queue.

---

<a id="advantages-and-disadvantages"></a>
# Advantages and disadvantages

Advantage: the producer does not stop on every item when the consumer is briefly late. You park less often when the pace is uneven and the average rates are similar.

Disadvantage: latency. A value waits behind whatever was sent earlier. Under load, a deeper queue means the oldest item has been waiting longer.

Disadvantage: memory. All N slots are allocated by `make`, used or not.

Disadvantage: diagnosis. The program "works" until someone sends item N+1. The bug shows up later.

Disadvantage: this is not faster CPU work. A queue does not add cores.

---

<a id="common-mistakes"></a>
# Common mistakes

## An N picked so the send would not block

`make(chan Job, 10000)`, and no receiver that keeps up. The first 10000 sends succeed. Then send 10001 blocks, just as it would have without the buffer: a deadlock if nothing else is alive, a silent leak if something is, and only after the program has already held 10000 values.

## `len`, then send

That is a check-then-act race. It is not a data race: `len` on a channel is safe to call, and `-race` reports nothing. The send can still block. If you had meant to drop the value, you may have sent it anyway.

## Mixing up capacity and goroutine count

Eight workers and a buffer of 8 are not the same decision. A buffer of 8 lets eight jobs wait beside the jobs the workers already hold.

## Expecting a receive on an empty buffer to return zero at once

It returns zero at once only when the channel is closed. An open buffer that is empty waits.

## Believing FIFO spans different channels

Each channel has its own queue. Two channels do not share one order.

---

<a id="best-practices"></a>
# Best practices

- Write down why N is that size: a burst you are willing to hold, or a match for a limit you already know.
- If you cannot say what happens at N+1, N is the wrong number.
- One result and one reader means capacity 1, and the reader has to exist.
- Do not use `len` for flow control.
- Keep FIFO in mind when you debug "why did an old value show up?" It showed up because it was sent earlier, not because the scheduler reordered it after it entered the queue.

---

<a id="summary"></a>
# Summary

- `make(chan T, n)` has a queue with room for n values.
- `cap` is n. `len` is how much of the queue is occupied. `len` is a snapshot, not a lock.
- Send blocks on a full queue. Receive blocks on an empty one.
- The queue is FIFO, and it does not discard values by itself.
- A buffer delays backpressure. The pressure is still there once the queue fills.
- A large n delays the bug, and its memory is paid up front, at `make`.
- Unbuffered is still the right choice when the transfer has to be seen at once.

---

<a id="questions"></a>
# Questions

1. After `make(chan int, 3)` and two sends, what are `len` and `cap`?
2. If nobody receives, what does the third send do, and what does the fourth do?
3. Why is `if len(ch) < cap(ch) { ch <- v }` not a protocol?
4. Does a receive on an empty buffered channel return zero?
5. In what way does a send on a full buffered channel resemble an unbuffered send?
6. What happens to the values in the queue if you later call `close`?
7. Why does capacity 1, used for a result, still require a receiver?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Create `make(chan int, 2)`. From `main`, send 10 and 20, then receive both and print them. Use no extra goroutine. Explain why those first two sends are allowed to run in `main`.
2. Add a third send before any receive. Predict the block.
3. Print `len` and `cap` after every successful send and every successful receive.

## Medium

4. Use capacity 1. A goroutine sends a result and returns. `main` does other work, then receives. Confirm that the goroutine can finish before the receive. Do the same with capacity 0, and explain the difference.
5. Send 1, 2, and 3 into a channel of capacity 3, then receive them. The order has to be 1, 2, 3. Compare that with three goroutines sending on an unbuffered channel, where the order does not have to follow the order of the `go` lines.
6. Explain why `make(chan int, 1000)`, together with a single send in a test, would hide a missing receiver.

## Challenge

7. A producer sends 100 values as fast as it can. After each receive, the consumer does a short piece of work. Try capacity 0 and capacity 8. Do not treat one run of "which is faster" as a law. Record whether the producer blocked, and when: from the first item, or only after the queue had filled.

---

Check: `make(chan int, 1)`, send once, send again from `main`. The second send blocks. Capacity is part of the program, not a hint.

Next lesson: Channel Directions (`05-channel-directions.md`).
