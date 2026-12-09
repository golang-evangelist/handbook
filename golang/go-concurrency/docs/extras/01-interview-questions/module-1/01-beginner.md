# Interview — Beginner

> **Level:** beginner
>
> **Time:** about 10–15 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — what `go` does, `main` receives, `make` versus `nil`, an unbuffered send and receive meet
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. The caller receives. This level does not build a close protocol yet.

After this file you can say what `go` does, why `main` has to receive, why `nil` is not an open channel, and why an unbuffered send and receive have to meet.

---

## Contents

- [What does the go statement do?](#what-does-the-go-statement-do)
- [What happens when main returns first?](#what-happens-when-main-returns-first)
- [How does a result get back to main?](#how-does-a-result-get-back-to-main)
- [What is var ch chan int?](#what-is-var-ch-chan-int)
- [What does make of a channel allocate?](#what-does-make-of-a-channel-allocate)
- [Why does send then receive in main deadlock?](#why-does-send-then-receive-in-main-deadlock)
- [Why does Sleep fail as the wait?](#why-does-sleep-fail-as-the-wait)
- [Is the scheduler a source of order?](#is-the-scheduler-a-source-of-order)
- [What if main never receives?](#what-if-main-never-receives)

---

<a id="what-does-the-go-statement-do"></a>
## What does the go statement do?

The `go` statement evaluates the call's arguments in the caller, puts the call on the runtime's queue, and continues with the next statement. It does not wait for the function to return. It does not deliver that function's result to the line after `go`. The runtime chooses when the body runs, and several `go` lines do not stamp an order on those bodies. If `main` returns before the body runs, the process can exit and the body never runs. A value `main` must see has to be received on a channel `main` actually waits on.

---

<a id="what-happens-when-main-returns-first"></a>
## What happens when main returns first?

`main` is the goroutine the process starts in. When `main` returns, the process exits. Other goroutines are abandoned, including one that has not been scheduled and one that is blocked on a send. A `defer` in that goroutine does not run if execution has not reached it. Nothing in the language drains background work on the way out. If the result has to exist before exit, `main` has to be blocked on the receive that carries it.

---

<a id="how-does-a-result-get-back-to-main"></a>
## How does a result get back to main?

`return` ends the goroutine that executes it. The caller that wrote `go` never observes that returned value. At this level the handoff is a send paired with a receive in `main`. `main` creates the channel with `make`, starts the goroutine, and blocks on `<-ch`. The goroutine sends the result, the two sides meet, and only then does `main` continue. That receive is the whole wait. This level does not add a second way to notice completion.

---

<a id="what-is-var-ch-chan-int"></a>
## What is var ch chan int?

`var ch chan int` leaves `ch` as `nil`, the zero value of a channel type. A `nil` channel is not an open channel, and it is not a buffer that happens to be empty. A send on it blocks forever. A receive on it blocks forever. `make` is the step that allocates an open channel where a sender and a receiver can meet. If `main` receives on the `nil` variable and the goroutine sends on it, both block, and a program with nothing else runnable stops as a deadlock.

---

<a id="what-does-make-of-a-channel-allocate"></a>
## What does make of a channel allocate?

`make(chan int)` allocates an open channel of `int` with capacity zero. There is no slot that can hold a value in the absence of a receiver. The sender blocks until some receiver is ready, and a receiver blocks until some sender is ready. When they meet, the value moves and both continue. That meeting is the unbuffered channel. A `nil` variable never enters this state, because `make` was the allocation.

---

<a id="why-does-send-then-receive-in-main-deadlock"></a>
## Why does send then receive in main deadlock?

An unbuffered send needs a receiver that can run while the sender waits. If `main` executes `ch <- v` and the matching `<-ch` is the next line in `main`, the receive cannot start. The same goroutine would have to be its own partner. No other goroutine is waiting, so the meeting never happens. Run as a plain program, it stops at once with `fatal error: all goroutines are asleep - deadlock!` and exit status 2. Put the send in the goroutine started with `go`, and leave the receive in `main`.

---

<a id="why-does-sleep-fail-as-the-wait"></a>
## Why does Sleep fail as the wait?

`time.Sleep` suspends the caller until a duration passes. It does not wait for a send. A short sleep lets `main` return while the other goroutine is still queued, and the process exits. A long sleep returns because the clock fired, whether or not anyone sent the value you hoped to see. The value you can rely on is the one a receive copied out of the channel. After that receive, `main` may return.

---

<a id="is-the-scheduler-a-source-of-order"></a>
## Is the scheduler a source of order?

The runtime may run a new goroutine immediately, later, or not at all if the process exits first. Two `go` statements do not define which body runs first. Text printed by those bodies is an observation of one schedule. A receive waits for the send on that channel, so the received value is the same on every run that reaches the receive. You still have not learned a global order of the two bodies. You have ordered one handoff.

---

<a id="what-if-main-never-receives"></a>
## What if main never receives?

The goroutine may send, print, or do neither, depending on whether it runs before `main` returns. Repeating the program and counting prints does not turn that into a guarantee. The process is allowed to exit first. A receive in `main` keeps the process up until that send and receive meet. One run that happened to print is a schedule you saw once. The receive is what the next run still has.

---

**Lessons:** [01 — Goroutines](../../../module-1/01-goroutines.md) · [02 — Channels](../../../module-1/02-channels.md) · [03 — Unbuffered channels](../../../module-1/03-unbuffered-channels.md)

**Same level in the other tracks:** [Best practices](../../02-best-practices/module-1/01-beginner.md) · [Exercises](../../03-exercises/module-1/01-beginner.md) · [Case study](../../04-case-studies/module-1/01-beginner.md)

**Levels:** [Level map](README.md) · [02 Junior](02-junior.md) →
