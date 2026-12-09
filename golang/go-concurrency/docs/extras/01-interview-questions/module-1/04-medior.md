# Interview — Intermediate

> **Level:** intermediate
>
> **Time:** about 10–15 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — one closer, two senders, `close` wakes every receiver, a second `close` panics, `close` on a `nil` channel panics, `close` does not drain and does not kill a goroutine
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. The closer waits on a channel.

This is the intermediate level. One `close` releases every receiver in `TestCloseWakesEveryWaiter`, in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/).

---

## Contents

- [Who closes when there is one sender?](#who-closes-when-there-is-one-sender)
- [Why must two senders not each close?](#why-must-two-senders-not-each-close)
- [How does one closer learn that both senders finished?](#how-does-one-closer-learn-that-both-senders-finished)
- [What does one close do to waiting receivers?](#what-does-one-close-do-to-waiting-receivers)
- [Does that wake copy the last value?](#does-that-wake-copy-the-last-value)
- [What does a second close do?](#what-does-a-second-close-do)
- [What does close of nil do?](#what-does-close-of-nil-do)
- [What is left in the buffer after close?](#what-is-left-in-the-buffer-after-close)
- [Does close kill a goroutine?](#does-close-kill-a-goroutine)

---

<a id="who-closes-when-there-is-one-sender"></a>
## Who closes when there is one sender?

The code that creates the channel owns it. With one sender, that sender is the closer: it sends the last value, then closes once. The receiver usually cannot know that no further send will start, so the receiver does not close. Giving the receiver `<-chan T` makes a `close` in the receiver a compile error. `Generate` in `examples/module-1/pipeline` is this shape. It closes the channel it created, and `Sum` only ranges.

---

<a id="why-must-two-senders-not-each-close"></a>
## Why must two senders not each close?

Each sender knows that it is done. It does not know that the other sender is done. If both call `close`, the second call panics. If one closes while the other still sends, that send panics too. Which goroutine hits the panic depends on scheduling, so the stack looks unstable. The panic is the second `close` or the send after `close`, and it is reliable once that operation runs. A plain run can still exit cleanly, because `main` may leave its `range` at the first `close` and return before the other sender gets there. `go run -race` fails on every run: almost always with a `WARNING: DATA RACE` report on the send and the `close`, and in a few runs with the panic, which can come before the report. Use it as the check. None of the senders may close on the way out.

---

<a id="how-does-one-closer-learn-that-both-senders-finished"></a>
## How does one closer learn that both senders finished?

Each sender sends its data value first, then sends a completion on a second channel. A single closer goroutine receives two completions and only then closes the data channel. Those two receives are sequential on the completion channel, so one receiver is enough. The data channel stays open until both completions have arrived, which means both data sends have already been accepted. Start the closer before the senders block on their completion sends. One goroutine calls `close`, once.

---

<a id="what-does-one-close-do-to-waiting-receivers"></a>
## What does one close do to waiting receivers?

One `close` unblocks every receiver waiting on that channel. Each of them observes the end of the stream. A receive that starts after the `close`, on a closed empty channel, also returns immediately with the end. `TestCloseWakesEveryWaiter` starts three goroutines that receive from one `chan struct{}`, closes it once, and receives three completions. Some of the three may already be waiting when `close` runs, and some may arrive after it; either way the single `close` releases all three. One send would have released only one of them.

---

<a id="does-that-wake-copy-the-last-value"></a>
## Does that wake copy the last value?

The wake is the signal that no further send will start. It is not an extra copy of the last element. A value that was sent is still taken by one receive. Two receivers sharing the data channel split the queue. They do not each see every element. You may use `close` on a `chan struct{}` when the only information is the end, as the pipeline test does. You still send real elements one receive at a time.

---

<a id="what-does-a-second-close-do"></a>
## What does a second close do?

The second `close` on the same channel panics. The panic is in the goroutine that executes that call. A channel that is already closed stays closed. There is no reset. `defer close(ch)` in two goroutines that share `ch` is two closes. Direction does not prevent this when both goroutines hold `chan T` or `chan<- T`, because a send-only channel still permits `close`. Ownership is what keeps the call to one goroutine.

---

<a id="what-does-close-of-nil-do"></a>
## What does close of nil do?

`close` on a `nil` channel panics. `var ch chan T` is `nil`, so `close(ch)` panics even though nobody has closed it before. An optional channel that was never made is not an idle stream you can shut. Make the channel before anyone can close it, or skip the `close` when the variable was never opened. A closed channel and a `nil` channel are different states. Only the open channel, the one `make` returned, can be closed, and only once.

---

<a id="what-is-left-in-the-buffer-after-close"></a>
## What is left in the buffer after close?

`close` returns without discarding queued values and without waiting for receivers to take them. `len` can stay non-zero. A later receive returns the next queued value with `ok == true`. Only after the buffer is empty does a receive return the zero value with `ok == false`. `range` drains those values and then stops. Code that closes and walks away, assuming the queue evaporated, leaves those values unread until some receiver takes them.

---

<a id="does-close-kill-a-goroutine"></a>
## Does close kill a goroutine?

`close` does not stop a goroutine, and it does not run that goroutine's `defer`. It is a fact about the channel, observed by receivers. A sender that is busy with other work keeps running. A sender blocked in `ch <- v` is not finished by a wish that `close` would cancel it. Do not call `close` as a kill switch. The sender returns when its own function returns, after the sends it was supposed to perform, and the single closer closes after those sends.

---

**Lessons:** [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Best practices](../../02-best-practices/module-1/04-medior.md) · [Exercises](../../03-exercises/module-1/04-medior.md) · [Case study](../../04-case-studies/module-1/04-medior.md)

**Levels:** ← [03 Junior to intermediate](03-junior-to-medior.md) · [Level map](README.md) · [05 Intermediate to senior](05-medior-to-senior.md) →
