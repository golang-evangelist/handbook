# Unbuffered Channels

> **Module:** 1 — Fundamentals
>
> **Lesson:** 3/8
>
> **File:** `docs/module-1/03-unbuffered-channels.md`

---

# Contents

- [What an unbuffered channel is](#what-an-unbuffered-channel-is)
- [Why it exists](#why-it-exists)
- [Synchronous communication](#synchronous-communication)
- [A handshake between goroutines](#a-handshake-between-goroutines)
- [Blocking](#blocking)
- [When execution continues](#when-execution-continues)
- [Step by step](#step-by-step)
- [Visual diagrams](#visual-diagrams)
- [Typical examples](#typical-examples)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

After this lesson you can explain why `make(chan T)` with no capacity has no queue, when send and receive block, and why that exchange is called a handshake. You can describe what happens when the other side is late. You can also explain why a buffer is a different kind of channel, not a patch for the wait.

---

<a id="what-an-unbuffered-channel-is"></a>
# What an unbuffered channel is

An unbuffered channel has capacity 0.

```go
ch := make(chan int)
```

`cap(ch)` is 0. The send cannot drop the value somewhere and return before a receiver takes it. The value moves from sender to receiver while both goroutines are inside the operation.

The runtime still allocates a channel: a queue of waiting senders, a queue of waiting receivers, and a bit of state. It does not allocate an array of N values. Capacity is chosen in `make` and never grows.

---

<a id="why-it-exists"></a>
# Why it exists

This is a direct handoff. The sender stays until the receiver has taken the value. Use that when:

- ownership of the value should pass from one side to the other at a known moment
- you want a signal that the work was actually taken, not merely placed in a queue
- a slow receiver should stop the sender at once

A buffered channel delays that moment for `cap` values. An unbuffered channel does not delay it for even one.

---

<a id="synchronous-communication"></a>
# Synchronous communication

Synchronous, here, means that neither operation can finish until the other side has arrived. A send does not finish before a receive takes its value, and a receive does not return before a send gives it one. It does not mean the goroutines are executing the same code at the same instant, and it does not decide which of the two continues first once the handoff is done.

In the [Go memory model](https://go.dev/ref/mem), the send happens-before the matching receive completes. After the receive returns, the receiver can see `v` and every write the sending goroutine did before `ch <- v`.

An unbuffered channel adds a second edge: the receive happens-before the send of the same value completes. A buffered channel gives a guarantee in that direction only for a later send, the (k+C)-th, which lesson 4 covers. So after `ch <- v` returns on an unbuffered channel, the sender can see every write the receiving goroutine did before `<-ch`. On a buffered channel the sender cannot assume that. A later write to some other object that both sides still share sits outside both edges.

---

<a id="a-handshake-between-goroutines"></a>
# A handshake between goroutines

```text
sender                             receiver
    │                                 │
    │  ch <- 42                       │  v := <-ch
    │  (waits if it arrived first)    │  (waits if it arrived first)
    │                                 │
    └──────── handoff 42 ─────────────┘
    │                                 │
 continues                          has 42
```

Whichever side arrives first waits. The value never sits in the channel while both goroutines run on.

When both sides are ready, the runtime can copy the value directly from sender to receiver. There is no buffer to stage it in. How the copy is done is an implementation detail. What you can rely on is the handshake.

---

<a id="blocking"></a>
# Blocking

| Who is ready | Send | Receive |
| --- | --- | --- |
| both | the value moves; both continue | same |
| sender only | sender parked | — |
| receiver only | — | receiver parked |
| nobody else, ever | deadlock or a leak | deadlock or a leak |

A parked goroutine does not burn CPU while it waits. A loop that polls for the value, and never receives, does. Waiting on an unbuffered channel is waiting for an event.

A `nil` channel blocks as well, and no send or receive can wake it, because the channel was never created. An unbuffered channel wakes up when the other side arrives. That is the difference.

---

<a id="when-execution-continues"></a>
# When execution continues

A send continues only after it pairs with a receive. A receive continues once that pairing has produced a value, or once the channel is closed, which the lesson on `close` covers.

The goroutine continues because the other operation on the same channel happened, not because the scheduler eventually remembers it. If the receiver returns before it receives, the sender stays parked. A `defer` in the sender does not run until the send finishes. That goroutine is still inside the send.

You will see the same stuck sender when a `range` loop returns early. An unbuffered channel shows it with one value.

---

<a id="step-by-step"></a>
# Step by step

```go
func main() {
	ch := make(chan string)

	go func() {
		ch <- "done"
	}()

	fmt.Println(<-ch)
}
```

1. `main` creates a channel of capacity 0.
2. The new goroutine is only runnable. The send may not have started.
3. `main` enters the receive. If the send is not there yet, `main` parks and the scheduler runs the other goroutine.
4. The other goroutine performs the send. The receive in `main` completes with `"done"`.
5. Both continue. `main` prints and returns. The process can exit.

Reverse the timing so the receive is late. The ending is the same. The sender stays parked on the send until `main` reaches the receive. If `main` never gets there, the sender stays where it is. If `main` is the sender, nobody receives, and no other goroutine is alive, the runtime reports the deadlock at once. That message comes from the runtime's own check, and a `-race` build does not print it: the program just hangs. Run the deadlock examples without `-race`.

The other way around, receive first:

```go
go func() {
	fmt.Println(<-ch)
}()
ch <- "later"
```

`main` sends. If the receiver has not entered the receive yet, `main` waits. That wait is correct when the receiver will arrive. It is a bug when you forgot the `go`.

One more detail: once the send completes, `main` returns. The print runs in the other goroutine, after its receive, so nothing guarantees that `later` appears before the process exits. It usually does, and that is still an observation, not a guarantee. When the print matters, do it on the receiving side in `main`, as in the first example.

---

<a id="visual-diagrams"></a>
# Visual diagrams

Sender first:

```text
time →
A:  send .............. handed off, A goes on
B:       (not here yet) receive
```

Receiver first:

```text
time →
B:  receive ........... received, B goes on
A:       (not here yet) send
```

The same goroutine, both ends:

```text
main: send .............. (no other goroutine)
      receive never runs
      deadlock
```

---

<a id="typical-examples"></a>
# Typical examples

A signal that the work is finished, with no useful payload:

```go
done := make(chan struct{})

go func() {
	work()
	done <- struct{}{}
}()

<-done
```

`work` happens-before the send, the send happens-before the receive, and the receive happens-before the code after `<-done`. So after `<-done`, `main` may read what `work` wrote, as long as nobody writes there anymore. If `work` and `main` touch the same object at the same time, outside this signal, the signal does not cover those other writes.

Several senders, one receiver: each send still waits until the receiver is free for that value. The senders cannot pass each other through a buffer, because there is no buffer. Whoever completes the handshake first delivers first. The others wait.

Several receivers, one sender: each send wakes exactly one receiver. The other receivers stay in their receive.

The language does not promise that the receiver that started waiting first gets the value. The current runtime usually does wake waiting receivers in that order, but that is an implementation detail, and which goroutine reaches its receive first already depends on the scheduler. Do not build an algorithm on that choice.

---

<a id="common-mistakes"></a>
# Common mistakes

## A send and no receive anywhere

In `main`, with no `go`, and no other goroutine alive. Fatal deadlock.

## A receive and no send anywhere

The same result, if nobody sends and the channel is not closed. Closing comes later. With no `close`, the receive waits forever.

## "I will add a buffer so it gets through"

`make(chan int, 1)` lets the first send finish with no receiver. That channel is buffered, so it is outside this lesson. If there is still no receiver, the second send blocks, or the buffered value is never read. The missing receiver is still the bug.

## Expecting the handshake to copy the graph

What you sent was a pointer. The handshake synchronizes the transfer of the address. It does not synchronize later writes to the object.

## Sleep, so the handshake is "sure to happen"

The handshake happens at the receive, or it does not happen. Sleep does not pair a send with anything.

---

<a id="best-practices"></a>
# Best practices

- Use capacity 0 when the transfer has to be seen at once, not dropped into a queue.
- Make sure the other side exists before you accept a goroutine that waits forever. In `main`, start the goroutine and then receive, or receive inside `go` and send from `main`.
- A signal with no data is a `chan struct{}`.
- Do not measure `len`. It is 0 for the whole handshake. The value is not "in" the channel.
- Give each channel one clear sentence: what gets passed, and who is allowed to wait.

---

<a id="summary"></a>
# Summary

- `make(chan T)` has capacity 0.
- Send and receive are a handshake. Whichever side arrives first waits.
- No value is stored. This is a handshake, not a queue.
- Happens-before runs from the send to the completed receive of that value. On an unbuffered channel it also runs from the receive to the completed send.
- More senders, or more receivers, still means one send paired with one receive.
- A buffer that "solves" a deadlock changes the kind of channel. It does not replace a partner who is absent.
- On an unbuffered channel, the same goroutine cannot be both the sender and the receiver of one value.

---

<a id="questions"></a>
# Questions

1. What is `cap` equal to after `make(chan T)`?
2. Where is the value while the send waits?
3. What happens if the receiver enters the receive before the sender does?
4. How is that different from `var ch chan T`?
5. Why does `len` tell you nothing you can act on with this channel?
6. If three goroutines are blocked in receive, how many of them does one send wake?
7. Why is `make(chan T, 1)` not "unbuffered, but a little better"?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Write a handshake that sends a string. Print what you received. Run the program ten times. The output should be the same each time.
2. Move the send into `main`, ahead of the receive, with no second goroutine. Write down the fatal message. Run this one without `-race`: a `-race` build does not report the deadlock, it hangs.
3. Put the receiver in a `go` statement and let it do a short piece of work before it receives (a print and a `time.Sleep(100 * time.Millisecond)` are enough; the sleep only makes the delay visible, it is not how the goroutines coordinate). In `main`, print right before the send and right after it. Confirm that the send does not return until the receiver reaches its receive. Then move the delay into `main`, before the send, and confirm that this time the receive is the one that waits.

## Medium

4. Two senders send `"A"` and `"B"`. One receiver takes both, in a loop of two receives, in the order the handshakes complete. Explain why the order is allowed to change, and why both values still have to arrive.
5. Start three receivers. Each one forwards what it received on a second channel, `got`. `main` sends a single value and then receives exactly one result from `got`. The send completes once exactly one receiver has taken the value, and the other two stay waiting. Write a comment that those two are a leak for as long as the process stays alive, and that `main` returning only hides it. Do not call `close` yet.
6. A goroutine writes to a variable that `main` can also reach (through a pointer or a closure), then sends on a `chan struct{}`. `main` reads the variable only after the receive. Explain the order: write, then send, then receive, then read. Run it with `-race`, then move the read above the receive and run it again.

## Challenge

7. Build a case in which the receiver performs the receive only when a condition it checks first is true, for example `if limit > 10 { <-ch }` with `limit := 3`. The sender sends 3. Show that the sender stays blocked. Draw which goroutine is parked. Do not add a buffer. The receiver cannot look at a value before it receives it, so a condition on the value itself would come too late to decide whether to receive.

---

Check: an unbuffered send in `main`, with no other goroutine alive, deadlocks. The same send from a second goroutine, with `main` receiving, completes. That is the handshake.

Next lesson: Buffered Channels (`04-buffered-channels.md`).
