# Interview — Junior to intermediate

> **Level:** junior to intermediate
>
> **Time:** about 10–15 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — `range`, `close` ends the stream, zero is data, the `ok` result
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. Two senders and a second `close` come at the next level.

This level is about the end of a single stream. [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) checks the same facts: `Generate` closes, including when `n == 0`, and `TestZeroIsData` keeps a real zero.

---

## Contents

- [What does range over a channel do?](#what-does-range-over-a-channel-do)
- [When does the range loop stop?](#when-does-the-range-loop-stop)
- [What must the producer do so the loop can stop?](#what-must-the-producer-do-so-the-loop-can-stop)
- [What if the producer returns without close?](#what-if-the-producer-returns-without-close)
- [Why is zero data?](#why-is-zero-data)
- [What does the ok result report?](#what-does-the-ok-result-report)
- [Why does stopping on zero drop a value?](#why-does-stopping-on-zero-drop-a-value)
- [How is nil different from make then close?](#how-is-nil-different-from-make-then-close)
- [What do Generate and TestZeroIsData check?](#what-do-generate-and-testzeroisdata-check)

---

<a id="what-does-range-over-a-channel-do"></a>
## What does range over a channel do?

`for v := range ch` receives from `ch` and runs the body once per value. There is no index. The loop does not know the length in advance, and it does not close `ch`. Each iteration is one receive. This is a different `range` from `for i := range n`, which counts integers and does not touch a channel. The body sees values that were sent. It does not see a separate "end" value of type `T`.

---

<a id="when-does-the-range-loop-stop"></a>
## When does the range loop stop?

The loop stops when the channel is closed and the buffer is empty. Values already queued are delivered first, and then the loop ends. An open channel keeps the loop waiting after the buffer has been read, because another send is still allowed. `range` on a `nil` channel waits forever, since a `nil` channel is not closed. Leaving the loop is the end. The body itself does not observe a sentinel.

---

<a id="what-must-the-producer-do-so-the-loop-can-stop"></a>
## What must the producer do so the loop can stop?

The producer that owns the channel closes it after the last send. `close` tells receivers that no further send will start. It is not itself a value of type `T`. `defer close(ch)` in that producer runs when the producer function returns, which is after the sends, provided the producer is not stuck on a send. One producer and one `close` are enough at this level. The receiver's `range` then ends, including when the producer sent nothing.

---

<a id="what-if-the-producer-returns-without-close"></a>
## What if the producer returns without close?

The channel stays open. `range` has no signal that the stream is finished, so it waits for another value. The wait remains after every buffered value has already been received. The loop has not quietly ended. The goroutine blocked in that `range` is still alive. How that wait shows up in the process is a later level. At this level the fact to name is that `range` does not invent an end the producer never sent.

---

<a id="why-is-zero-data"></a>
## Why is zero data?

`close` is not a send of the zero value. A sender may send `0` on a `chan int` as an ordinary element, and that `0` is data. After the channel is closed and empty, a receive also yields `0`, because `0` is the zero value of `int`. The number alone does not say which of those two happened. A stream of quantities, counts, or indexes can contain a real zero. Dropping it drops a sent value.

---

<a id="what-does-the-ok-result-report"></a>
## What does the ok result report?

`v, ok := <-ch` reports whether `v` was sent. `ok == true` means a sender placed `v`, or `v` was still in the buffer. `ok == false` means the channel is closed and empty, and `v` is the zero value. On an open, empty channel the same receive still waits. `ok` does not make the receive give up. `range` performs this check for you. The loop body never mentions `ok`, and the loop ends when `ok` would be false.

---

<a id="why-does-stopping-on-zero-drop-a-value"></a>
## Why does stopping on zero drop a value?

A loop that breaks when `v == 0` treats a sent zero as the end. Every value after that zero is still in the protocol, and this loop will not receive it. On an unbuffered channel the sender of the next value then waits for a receiver that has already left. The sent zero never appears in the output, because it was used as a signal instead of as data. The end of the stream is `close`, observed by `range` or by `ok == false`.

---

<a id="how-is-nil-different-from-make-then-close"></a>
## How is nil different from make then close?

A finished empty stream is `make`, then `close`, with no send in between. `range` on that channel stops, and it does not spin. `var ch chan int` is `nil`. `range` on `nil` waits forever, and a receive on `nil` waits forever. `close` does not turn a variable into `nil`, and declaring a variable does not close anything. `Generate(0)` in `examples/module-1/pipeline` is the empty stream: the goroutine closes and returns without a send, and `Sum` comes back with `0`.

---

<a id="what-do-generate-and-testzeroisdata-check"></a>
## What do Generate and TestZeroIsData check?

`Generate` sends `0..n-1` and closes its own channel with `defer close`. For `n == 0` the loop sends nothing, the `close` still runs, and `TestGenerateSum` expects a sum of `0` because the stream was empty, not because a zero was delivered. `TestZeroIsData` sends `0` and then `1`, closes, and `range` collects both. A real zero stays in the slice. The empty stream and the sent zero are different receives, and those two tests refuse to collapse them.

---

**Lessons:** [06 — Range over a channel](../../../module-1/06-range-over-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Best practices](../../02-best-practices/module-1/03-junior-to-medior.md) · [Exercises](../../03-exercises/module-1/03-junior-to-medior.md) · [Case study](../../04-case-studies/module-1/03-junior-to-medior.md)

**Levels:** ← [02 Junior](02-junior.md) · [Level map](README.md) · [04 Intermediate](04-medior.md) →
