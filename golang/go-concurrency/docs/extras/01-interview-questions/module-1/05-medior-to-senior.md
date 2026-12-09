# Interview — Intermediate to senior

> **Level:** intermediate to senior
>
> **Time:** about 10–15 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — leaving `range` early blocks the sender; a stage does not close a channel it was given; direction in the API
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. The stage keeps reading, and it closes only the channel it created.

`Double` in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) is the check: it ranges the channel it was given and closes only its own output.

---

## Contents

- [What happens if range returns early?](#what-happens-if-range-returns-early)
- [Why does the sender's defer close stay unrun?](#why-does-the-senders-defer-close-stay-unrun)
- [What does the next stage see?](#what-does-the-next-stage-see)
- [Why does a stage leave a given channel open?](#why-does-a-stage-leave-a-given-channel-open)
- [What does Double close?](#what-does-double-close)
- [How does direction show up in the signature?](#how-does-direction-show-up-in-the-signature)
- [Can direction count the closers?](#can-direction-count-the-closers)
- [What do you do with the rest of the input?](#what-do-you-do-with-the-rest-of-the-input)
- [Does direction change the queue?](#does-direction-change-the-queue)

---

<a id="what-happens-if-range-returns-early"></a>
## What happens if range returns early?

`return` inside `for v := range in` stops receiving. The channel stays open unless some other owner closes it. The sender's next `in <- v` still needs a receiver. On an unbuffered channel, or on a full buffer, that send blocks. The values after the early return are still part of the stream the sender is producing. Leaving the loop did not tell the sender to stop. It removed the partner the next send was counting on.

---

<a id="why-does-the-senders-defer-close-stay-unrun"></a>
## Why does the sender's defer close stay unrun?

`defer close(in)` runs when the sender's function returns. A sender blocked on `in <- v` has not returned, so the deferred close has not run. Downstream code that waits for `in` to close waits with it. The early return in the receiver is what left the sender parked on the send. Closing from the receiver does not repair that. The sender is stuck before its own `close`, and a `close` of `in` from the other side is a different bug.

---

<a id="what-does-the-next-stage-see"></a>
## What does the next stage see?

If the stage that returned early used `defer close(out)` on a channel it created, `out` does close, and a `range` on `out` ends. That looks like a finished stage. The goroutine blocked on the send to `in` is still blocked, and its close of `in` has not happened. Anyone still receiving on `in` waits. The output ended because the stage returned. The input did not end. A pipeline that only reads `out` can miss the stuck sender entirely until something waits for that sender.

---

<a id="why-does-a-stage-leave-a-given-channel-open"></a>
## Why does a stage leave a given channel open?

The stage did not create `in`, and it does not know the other senders. Closing `in` is a claim that no further send will start. The next send, or the owner's `defer close(in)`, then panics. The owner's close is the end of `in`. The stage's job is to read `in` until that end and to close the channel it allocated for its own output. `Double` takes `in <-chan int` and never closes `in`. Its `defer close` names `out` only.

---

<a id="what-does-double-close"></a>
## What does Double close?

`Double` allocates `out` with `make`, ranges `in`, sends `v*2` on `out`, and `defer close(out)` runs when that range ends. The range ends because the owner of `in` closed `in`. `TestDoubleClosesOwnOutput` sums `Double(Generate(4))` and expects `0+2+4+6`. That sum is only possible if `Generate`'s close ends `Double`'s range, and `Double`'s close ends `Sum`'s range. `Double` never closes the channel `Generate` returned.

---

<a id="how-does-direction-show-up-in-the-signature"></a>
## How does direction show up in the signature?

A stage accepts `<-chan T` and returns `<-chan T`. The caller can range the result and cannot send on it or close it. The stage can range the input and cannot close it. The bidirectional `chan T` stays in the function that called `make`, which is the owner. Assigning that value to the narrower parameter does not copy the buffer; it copies the permission. `Generate` returns `<-chan int` for the same reason: the caller receives the stream and does not own its end.

---

<a id="can-direction-count-the-closers"></a>
## Can direction count the closers?

`close` is legal on `chan T` and on `chan<- T`. Two functions that both accept `chan<- T` can both compile a `close`. The type checker does not count closers across functions. `<-chan T` is what removes `close` from the stage that must not close. Use that type for every function that only reads. Keep a single closer as a property of the owner, not as a hope that the send-only type will refuse the call.

---

<a id="what-do-you-do-with-the-rest-of-the-input"></a>
## What do you do with the rest of the input?

If the stage only needs the first matching value, it still receives until `in` is closed and empty. It may ignore the later values, and it sends on `out` only what the next stage should see. Then it closes `out` and returns. The sender of `in` can finish its sends, run its `defer close`, and exit. A bare `return` on the first match leaves that sender without a receiver. At this level, the protocol is to keep reading. It does not stop the sender by closing the caller's channel.

---

<a id="does-direction-change-the-queue"></a>
## Does direction change the queue?

The directional parameter is the same channel the caller made. Capacity, fullness, and the rendezvous are unchanged. A send from the owner still blocks when the unbuffered partner is missing or the buffer is full. Happens-before for a completed send and its receive stays the property of that handoff, not of the type in the signature. Direction fails the build when the stage calls `close(in)` or sends on `in`. It does not change the wait the owner hits if the stage stops receiving.

---

**Lessons:** [05 — Channel directions](../../../module-1/05-channel-directions.md) · [06 — Range over a channel](../../../module-1/06-range-over-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Best practices](../../02-best-practices/module-1/05-medior-to-senior.md) · [Exercises](../../03-exercises/module-1/05-medior-to-senior.md) · [Case study](../../04-case-studies/module-1/05-medior-to-senior.md)

**Levels:** ← [04 Intermediate](04-medior.md) · [Level map](README.md) · [06 Senior](06-senior.md) →
