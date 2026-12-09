# Interview — Senior

> **Level:** senior
>
> **Time:** about 10–15 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — deadlock versus leak, send on a closed channel, happens-before, `Sleep`, scheduling, the stack size
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. The missing `close` stays a channel fact. Name which goroutines are still able to run.

The same missing `close` has two symptoms. Which one you see depends on whether any goroutine can still make progress.

---

## Contents

- [When does the runtime print the deadlock error?](#when-does-the-runtime-print-the-deadlock-error)
- [What if main ranges and the producer never closes?](#what-if-main-ranges-and-the-producer-never-closes)
- [What if an HTTP server is still running?](#what-if-an-http-server-is-still-running)
- [Why are those the same bug?](#why-are-those-the-same-bug)
- [What does a send on a closed channel do?](#what-does-a-send-on-a-closed-channel-do)
- [What happens-before edge does a completed handoff give?](#what-happens-before-edge-does-a-completed-handoff-give)
- [What happens-before edge does close then receive give?](#what-happens-before-edge-does-close-then-receive-give)
- [Why is Sleep not an edge, and why is the schedule not a contract?](#why-is-sleep-not-an-edge-and-why-is-the-schedule-not-a-contract)
- [Why is the 2 KiB stack not a contract?](#why-is-the-2-kib-stack-not-a-contract)

---

<a id="when-does-the-runtime-print-the-deadlock-error"></a>
## When does the runtime print the deadlock error?

The runtime prints `fatal error: all goroutines are asleep - deadlock!` when every goroutine is blocked and none of them can be woken. A channel wait with no partner, and no other runnable goroutine, is that condition. The process stops with exit status 2 and you get stacks. The detector stays quiet while any goroutine can still proceed, including a goroutine blocked in a way the runtime treats as able to resume, such as an HTTP server accepting connections. Pending timers keep it quiet too. That is why the same bug behaves differently in two common setups. Under `go test` the test hangs until `panic: test timed out after …` (default 10 minutes, so use `-timeout 5s`). A program built with `-race` hangs instead of printing the error. Only a plain run (`go run`, no `-race`) prints the deadlock error. Absence of the error means something is still live. It does not mean every channel wait has a partner.

---

<a id="what-if-main-ranges-and-the-producer-never-closes"></a>
## What if main ranges and the producer never closes?

`main` is in `for v := range ch`. The producer sent its values and returned without `close`, and nothing else is running. After the last sent value is received, `range` waits, the producer is gone, and no `close` will arrive. Every goroutine is asleep, and a plain run prints `fatal error: all goroutines are asleep - deadlock!` and exits with status 2. The value you already printed is not evidence the stream ended. The error is the evidence that `range` was left without an end. The same code inside a test hangs until the test timeout instead.

---

<a id="what-if-an-http-server-is-still-running"></a>
## What if an HTTP server is still running?

Keep the same producer: one send, then return, no `close`. Put the `range` in another goroutine, and let `main` serve HTTP. The server can still accept a connection, so the detector does not decide that every goroutine is asleep. There is no `fatal error: all goroutines are asleep - deadlock!`, in a plain run or under `-race`. The goroutine blocked in `range` never returns. That is a leak. The process stays up, and the missing `close` is quiet for as long as the server runs.

---

<a id="why-are-those-the-same-bug"></a>
## Why are those the same bug?

Both programs omitted the owner's `close` after the last send. In the first program, `main` was the receiver and nothing else could run, so the plain run stopped with the deadlock error. Beside the server, the same wait cannot end, and the server hides it from the detector. A longer `Sleep` changes neither program into a `close`. A larger buffer changes neither program into a `close`, once the queued values have been read and `range` is waiting on an open channel. The repair is the one `close` from the producer that finished sending.

---

<a id="what-does-a-send-on-a-closed-channel-do"></a>
## What does a send on a closed channel do?

A send on a closed channel panics in the sending goroutine. Receives do not panic merely because the channel is closed: they take any buffered values, then return the zero value with `ok == false`. Closing from the receiver, so that a stuck sender will "stop", turns the sender's next send into that panic. A second `close` panics as well. The owner closes once, after the last send, from code that still knows the channel is open. The receiver ranges, and it does not close the data channel to silence the sender.

---

<a id="what-happens-before-edge-does-a-completed-handoff-give"></a>
## What happens-before edge does a completed handoff give?

A send that completes happens-before the receive of that value. After the receive returns, the receiver may observe the writes the sender performed before that send. The [Go memory model](https://go.dev/ref/mem) is the rule. The edge is that completed pair, not the order of the `go` statements and not the order of two prints. Writes that happen after the send, or writes to a shared object that both sides keep mutating, sit outside the edge. The channel synchronized the handoff of the value. It did not publish every later store. The memory model has two more channel rules worth knowing at this level. On an unbuffered channel, the receive is also synchronized before the matching send completes, so the sender may observe what the receiver wrote before receiving. On a channel with capacity C, the k-th receive is synchronized before the (k+C)-th send completes, which is why a buffered channel can count free slots.

---

<a id="what-happens-before-edge-does-close-then-receive-give"></a>
## What happens-before edge does close then receive give?

Closing a channel happens-before a receive that returns the zero value because the channel is closed. After that receive, the receiver may observe writes the closer performed before `close`. Buffered values received with `ok == true` are still ordinary sends: each of those sends happens-before its receive. The end itself is the `close`, not a sent zero. `Sleep` between the closer and the receiver does not create this edge. The receive that observes the closed channel does.

---

<a id="why-is-sleep-not-an-edge-and-why-is-the-schedule-not-a-contract"></a>
## Why is Sleep not an edge, and why is the schedule not a contract?

`time.Sleep` orders a goroutine against the clock. It does not happen-before a write in another goroutine. A program that sleeps, then reads a variable another goroutine stores, is relying on the scheduler to have run that store. The scheduler is not deterministic. Two `go` statements do not run in source order, and a result that showed up once can be missing on the next run if no channel edge connects them. The completed send and receive, or the close and the receive of the end, are the edges this module gives you.

---

<a id="why-is-the-2-kib-stack-not-a-contract"></a>
## Why is the 2 KiB stack not a contract?

The initial goroutine stack has been on the order of 2 KiB since Go 1.4, and it grows as the calls require. Go 1.19 already made the starting size adaptive, based on the stack use the runtime has observed. That size is a runtime detail. It is not in the language specification, and a later release may change the growth step or the adaptation rule again. A leak is a goroutine that cannot finish while the process stays up. It is not cheap because someone multiplied a goroutine count by 2 KiB. The stack is only part of what that goroutine retains. Correctness does not depend on the initial size, and a leak is not excused by it.

---

**Lessons:** [02 — Channels](../../../module-1/02-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md) · [08 — Summary and exercises](../../../module-1/08-module-1-summary-and-exercises.md)

**Same level in the other tracks:** [Best practices](../../02-best-practices/module-1/06-senior.md) · [Exercises](../../03-exercises/module-1/06-senior.md) · [Case study](../../04-case-studies/module-1/06-senior.md)

**Levels:** ← [05 Intermediate to senior](05-medior-to-senior.md) · [Level map](README.md) · [07 Senior+](07-senior-plus.md) →
