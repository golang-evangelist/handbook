# Interview — Junior

> **Level:** junior
>
> **Time:** about 10–15 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — buffered versus unbuffered, capacity is the design, a full buffer blocks, direction in the type
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. `range` and the close protocol come at the next levels.

After this file you can say what a capacity is for, when a buffered send blocks, and what a directional type allows. You still receive a known number of values. You do not end a stream yet.

---

## Contents

- [What does the capacity argument change?](#what-does-the-capacity-argument-change)
- [Why is capacity a design choice?](#why-is-capacity-a-design-choice)
- [When does a buffered send block?](#when-does-a-buffered-send-block)
- [What do the first n sends do with no receiver running?](#what-do-the-first-n-sends-do-with-no-receiver-running)
- [Why is a huge capacity not a receiver?](#why-is-a-huge-capacity-not-a-receiver)
- [Why does a len check fail to reserve a slot?](#why-does-a-len-check-fail-to-reserve-a-slot)
- [What do the three channel types allow?](#what-do-the-three-channel-types-allow)
- [Does a directional conversion allocate?](#does-a-directional-conversion-allocate)
- [Does direction change blocking?](#does-direction-change-blocking)

---

<a id="what-does-the-capacity-argument-change"></a>
## What does the capacity argument change?

`make(chan T)` and `make(chan T, n)` allocate different queues. Capacity zero is the unbuffered rendezvous: a send waits for a receive, and a receive waits for a send. Capacity `n` greater than zero is a queue of `n` slots. `cap` reports `n`, and `len` reports how many values sit in the queue right now. The element type is still `T` either way. Capacity changes when a send can complete without a receiver, and it does not change the type of the value that moves.

---

<a id="why-is-capacity-a-design-choice"></a>
## Why is capacity a design choice?

The number `n` is the count of values you are willing to hold before a receiver has taken them. You should be able to say what `n` is and what send `n+1` means. An unbuffered channel is the right queue when the sender must not continue until a receiver has the value. A buffer is the right queue when those `n` values may sit in memory on purpose. A buffer is not an upgraded unbuffered channel you should always turn on. Without a sentence for `n`, keep the capacity at zero.

---

<a id="when-does-a-buffered-send-block"></a>
## When does a buffered send block?

A send on an open buffered channel blocks when `len` is already `cap`, which means the queue is full. It completes without a receiver while a free slot exists. A receive on an open buffered channel blocks when the queue is empty. A full-buffer send then looks like an unbuffered send: the goroutine waits for a partner. The difference is only that the first `n` sends were allowed to finish alone. Slot `n+1` waits.

---

<a id="what-do-the-first-n-sends-do-with-no-receiver-running"></a>
## What do the first n sends do with no receiver running?

On `make(chan T, n)`, the first `n` sends can run in the sender before any receive exists. Each one occupies a slot and returns. The sender has observed a free slot, not a receiver. Send `n+1` blocks until some receive frees a slot. If that send sits in `main` and the `go` that would receive is the next line, `main` never reaches `go`. The first `n` successes are the design, not evidence that the channel has stopped blocking.

---

<a id="why-is-a-huge-capacity-not-a-receiver"></a>
## Why is a huge capacity not a receiver?

`make(chan Job, 1_000_000)` lets the first million sends complete with nobody receiving. The values sit in memory. Send one past that capacity blocks until a receive frees a slot. If no receiver ever runs, the block is the same missing partner as an unbuffered send, after the queue has already retained a million values. A larger `n` moves the wait later. It does not create the goroutine that takes the values out.

---

<a id="why-does-a-len-check-fail-to-reserve-a-slot"></a>
## Why does a len check fail to reserve a slot?

`len(ch)` is a snapshot of how many values are queued at that moment. Another sender can fill the last slot after you read `len` and before you send. The comparison `len(ch) < cap(ch)` does not hold a reservation. The following send still blocks if the queue is full by then, or it still sends if you had hoped to drop the value. The send itself is the operation that takes a slot or waits. A length check beside it is not a lock on the buffer.

---

<a id="what-do-the-three-channel-types-allow"></a>
## What do the three channel types allow?

`chan T` may send, receive, and close; `chan<- T` may send and close; `<-chan T` may only receive, and `close` on it does not compile. `make` returns `chan T`, and you assign that value to the narrower type when you pass it. The compiler rejects a send on `<-chan T` and a receive on `chan<- T`. The reverse assignment, from a directional type back to `chan T`, does not compile. Direction is a compile-time constraint on the operations a piece of code may write.

---

<a id="does-a-directional-conversion-allocate"></a>
## Does a directional conversion allocate?

Assigning a `chan T` to a `chan<- T` or a `<-chan T` does not allocate a second channel and does not copy the buffer. Both variables name the same queue. A value sent through the original variable can be received through the receive-only variable. Capacity, `len`, and the blocking rule stay the properties of that one channel. The conversion changes which operations the compiler will allow at that variable. It does not fork the stream.

---

<a id="does-direction-change-blocking"></a>
## Does direction change blocking?

A send on a `chan<- T` blocks in the same situations as a send on the underlying `chan T`. An unbuffered send still waits for a receiver. A buffered send still waits only when the queue is full. A receive on `<-chan T` still waits when the open queue is empty. Direction does not add a slot, remove a slot, or decide who is scheduled. It stops the wrong end from writing an operation the protocol does not give it.

---

**Lessons:** [04 — Buffered channels](../../../module-1/04-buffered-channels.md) · [05 — Channel directions](../../../module-1/05-channel-directions.md)

**Same level in the other tracks:** [Best practices](../../02-best-practices/module-1/02-junior.md) · [Exercises](../../03-exercises/module-1/02-junior.md) · [Case study](../../04-case-studies/module-1/02-junior.md)

**Levels:** ← [01 Beginner](01-beginner.md) · [Level map](README.md) · [03 Junior to intermediate](03-junior-to-medior.md) →
