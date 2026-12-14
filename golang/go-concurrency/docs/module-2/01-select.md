# `select`

> **Module:** 2 — Coordination
>
> **Lesson:** 1/8
>
> **File:** `docs/module-2/01-select.md`

---

# Contents

- [What is `select`?](#what-is-select)
- [Why does it exist?](#why-does-it-exist)
- [The problem `select` solves](#the-problem-select-solves)
- [Syntax](#syntax)
- [How does it work?](#how-does-it-work)
- [Comparison with `switch`](#comparison-with-switch)
- [One `case`](#one-case)
- [Multiple `case` branches](#multiple-case-branches)
- [Sending with `select`](#sending-with-select)
- [Receiving with `select`](#receiving-with-select)
- [What if several `case` branches are ready?](#what-if-several-case-branches-are-ready)
- [Blocking behavior](#blocking-behavior)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

After this lesson you can explain what `select` is, and why a single `<-ch` is not enough once you have more than one channel. You can read the syntax, describe how the runtime chooses a `case`, and say how that choice differs from `switch`. You can send and receive inside `select`, describe what happens when several branches are ready at once, and say when `select` blocks.

You can also spot the mistakes that usually come with it: treating `case` order as a priority, leaving a `nil` channel in a `case`, using an empty `select{}` as a pause, and adding `time.Sleep` as if that were the wait.

This lesson leaves `default` out on purpose. With no `default`, `select` runs a ready `case` or it waits. The non-blocking form is the next lesson.

---

<a id="what-is-select"></a>
# What is `select`?

`select` waits on several channel operations at once and runs exactly one branch that is ready.

Without it, you write a single receive or a single send:

```go
v := <-ch
ch <- 1
```

With it, you list the candidates:

```go
select {
case v := <-ch1:
	fmt.Println("ch1", v)
case v := <-ch2:
	fmt.Println("ch2", v)
}
```

`select` is not a loop, not the scheduler, and not a mutex. One statement makes one choice. When the same wait has to happen again, put the `select` in a `for`.

---

<a id="why-does-it-exist"></a>
# Why does it exist?

A server, or any concurrent program, often has several events that may arrive first: a reply on one channel, an error on another, a done signal on a third. Receive from them in order and the second event waits behind the first, even when the second is already ready.

`select` puts that choice in the language. Wait on a set of operations and take one that can proceed. You do not build a single "super channel" only to join them, and you do not spin a loop that keeps asking whether anything has shown up.

Without `select`, several sources collapse into the wrong order, or into a busy loop you wrote by hand. With `select`, the waiting goroutine parks. It does not burn CPU.

---

<a id="the-problem-select-solves"></a>
# The problem `select` solves

Two channels, written the obvious way:

```go
ch1 := make(chan string)
ch2 := make(chan string)

go func() { ch2 <- "fast" }()
go func() {
	time.Sleep(time.Second) // demo: slow ch1 down
	ch1 <- "slow"
}()

fmt.Println(<-ch1) // waits one second
fmt.Println(<-ch2) // only after that
```

`ch2` is ready at once. The program still blocks on `ch1`. `ch2` is unbuffered, so its sender stays blocked until execution reaches the next line.

The same wait, with `select`:

```go
select {
case v := <-ch1:
	fmt.Println(v)
case v := <-ch2:
	fmt.Println(v)
}
```

The first operation that can proceed runs. The other value is still there. One `select` executes one `case`. It does not drain every ready channel.

---

<a id="syntax"></a>
# Syntax

```go
select {
case v := <-ch:
	// receive
case ch <- x:
	// send
case <-done:
	// signal; the value is discarded
}
```

The rules:

- every `case` is a channel send or a channel receive (a receive may use `:=`, `=`, or `ok`);
- the body of a `case` is an ordinary block;
- there is no `fallthrough`;
- `default` is legal, and this lesson does not cover it;
- an empty `select{}` is valid, and it blocks forever.

Every `case` is a send or a receive. The compiler rejects the plain expressions a `switch` would accept. `select` chooses among operations that may proceed. It does not branch on the value stored in a channel.

---

<a id="how-does-it-work"></a>
# How does it work?

What the runtime does, simplified:

1. Look at every `case`.
2. Decide which are ready now. A receive is ready when a value is available or the channel is closed. A send is ready when the buffer has room or a receiver is waiting.
3. If exactly one `case` is ready, run it.
4. If several are ready, pick one pseudo-randomly.
5. If none is ready, and there is no `default`, park the goroutine until one becomes ready.

```text
select
  │
  ├─ ready cases ──► pick one ──► run the body
  │
  └─ none ready ──► block until an event
```

"Ready" does not mean "the channel variable exists". An unbuffered send is ready only when a receiver is waiting. An unbuffered receive is ready only when a sender is waiting. A buffered send is ready while the buffer has room. A receive on a closed channel is always ready. Once the buffer is empty, it returns the zero value with `ok == false`.

---

<a id="comparison-with-switch"></a>
# Comparison with `switch`

| | `switch` | `select` |
| --- | --- | --- |
| What it matches | a value or a condition | whether a channel operation can proceed |
| Branch order | top to bottom, first match | not a priority; several ready cases means a pseudo-random choice |
| Blocking | no | yes, when no `case` is ready |
| `default` | optional | optional (next lesson) |
| `fallthrough` | exists | does not exist |

Reading `select` as if it were `switch` is a beginner mistake. The `case` written first does not win because it is first. When both operations are ready, the choice is pseudo-random. "First in the file" is not a rule.

---

<a id="one-case"></a>
# One `case`

```go
select {
case v := <-ch:
	fmt.Println(v)
}
```

This waits until the receive can proceed, much as `v := <-ch` does. The useful difference is the form. Later you can add another `case`, or a `default`, without rewriting the loop around the statement.

A single `case` is valid. Use it when you want the same shape as a multi-channel `select` from the start, or when you are about to add a done signal.

---

<a id="multiple-case-branches"></a>
# Multiple `case` branches

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	ch1 := make(chan string)
	ch2 := make(chan string)

	go func() {
		time.Sleep(50 * time.Millisecond) // demo delay
		ch1 <- "one"
	}()
	go func() {
		ch2 <- "two"
	}()

	select {
	case v := <-ch1:
		fmt.Println("got", v)
	case v := <-ch2:
		fmt.Println("got", v)
	}
}
```

You will often see `"two"`, because `ch2` becomes ready sooner. That observation is not a contract that `ch2` has higher priority. If both values arrive before the `select` runs, the runtime picks one of the ready cases pseudo-randomly.

The goroutine whose value was not taken stays blocked on its send. Here `main` returns and the process ends, so nobody notices. In a function inside a long-running program, that goroutine would be leaked.

The `Sleep` only separates the two sends so the demo is easy to watch. It is not synchronization, and it is not part of what `select` means.

---

<a id="sending-with-select"></a>
# Sending with `select`

A `case` may send:

```go
select {
case ch <- "message":
	fmt.Println("sent")
case <-quit:
	fmt.Println("giving up the send")
}
```

A send inside `select` is ready when the channel can take the value: the buffer has room, or a receiver is already waiting. If `quit` is ready first, that branch runs, and the goroutine does not block forever on a full channel.

This is not "try the send, then abandon it". There is no `default` here. If neither the send nor `quit` can proceed, the goroutine still waits.

`select` does not protect a send from a closed channel. A send on a closed channel counts as ready, so that `case` can be chosen, and it panics with `send on closed channel`, exactly as a plain send would.

---

<a id="receiving-with-select"></a>
# Receiving with `select`

A `case` can receive in any of these forms:

```go
select {
case v := <-ch:
	fmt.Println(v)
case v, ok := <-ch:
	if !ok {
		fmt.Println("closed")
		return
	}
	fmt.Println(v)
case <-ch:
	// value discarded; useful for a signal channel
}
```

A closed channel still makes a receive ready. `case <-done` on a closed `done` runs immediately. That is the usual done signal, not a bug.

A `nil` channel in a `case` is never ready. The branch stays out of the choice until the variable holds a real channel. That is intentional. Assign `nil` when you want that `case` disabled.

---

<a id="what-if-several-case-branches-are-ready"></a>
# What if several `case` branches are ready?

When two or more operations are ready at the same moment, Go picks one of them uniformly at random. Source order is not a priority. The first `case` in the file does not win. The choice is not a round-robin you control.

```go
ch := make(chan int, 2)
ch <- 1
ch <- 2

select {
case <-ch:
	fmt.Println("A")
case <-ch:
	fmt.Println("B")
}
```

Both receives can proceed. The program prints `A` or `B`. It does not always print `A`.

Do not hide a business rule in the order of the `case` lines. If one event has to win — cancellation before the work, for example — say so in the program. Check that channel in a separate step first, or close it, or arrange for it to be the only operation that is ready. Moving the line to the top of the `select` does not give it priority.

---

<a id="blocking-behavior"></a>
# Blocking behavior

With no `default`, `select` blocks until at least one `case` is ready. The goroutine is parked. It does not spin.

| Situation | Behavior |
| --- | --- |
| at least one `case` is ready | run one (at random, if several are ready) |
| none ready, and no `default` | block |
| every `case` uses a `nil` channel | never ready, so block forever (with no `default`) |
| `select{}` with no branches | block forever |
| receive on a closed channel | ready; the zero value, `ok` false |

Blocking is the normal behavior. The bug is expecting progress when a ready event will never arrive. That is a goroutine leak or a deadlock, depending on whether other goroutines are still running.

---

<a id="common-mistakes"></a>
# Common mistakes

## 1. Case order treated as priority

Cancellation is the first `case`, and the code assumes that case always wins. When the work and the cancellation are both ready, the runtime chooses at random. Source order is not the rule. State the rule outside the `select`.

## 2. A `nil` channel in a `case`, by accident

`var ch chan int` and then `case <-ch` is a branch the runtime never chooses. The goroutine waits on the other branches, or forever. Setting `ch = nil` on purpose, to turn a branch off, is a real technique. An accidental `nil` is a bug.

## 3. `select{}` used as a pause

`select{}` blocks the current goroutine forever. In `main`, the process stays alive only as long as some other goroutine can still run (a server, a ticker). When no other goroutine can ever run again, a normal build usually reports `fatal error: all goroutines are asleep - deadlock!`. A binary built with `-race` hangs instead. It is not a timer, and it does not wait for workers. Wait for a group with a `WaitGroup` (lesson 3), or with a channel used as a signal.

## 4. One receive now, the second "added later"

A receive from `ch1` followed by a receive from `ch2` is a different program. It is not a `select` with the second case still to be written. If you need whichever event comes first, write the `select` from the start.

## 5. `time.Sleep` beside `select`, as if it settled a race

`Sleep` does not choose a `case`, and it creates no happens-before relation between goroutines. A delay in a demo is not a pattern you copy.

---

<a id="best-practices"></a>
# Best practices

- Use `select` when several channel events may genuinely arrive first.
- Do not assume an order among the `case` lines.
- Signal shutdown by closing a channel and receiving with `case <-done`. Use a sentinel value only when the protocol actually needs a value.
- Put a `nil` channel in a `case` only when that branch is meant to be off.
- One `select` chooses one `case`. Handle further events by looping around `select`.
- This lesson has no `default`. Blocking is what you want here. A busy loop appears when `default` sits inside a loop, which is the next lesson.
- Do not use `select{}` as the lifecycle of a worker.

---

<a id="summary"></a>
# Summary

- `select` waits on channel sends and receives and runs one operation that is ready.
- It exists so the program does not have to receive from channels in a fixed order while another channel already holds a value.
- The syntax is a set of `case` branches. It is not a `switch` on a value.
- Several ready cases means a pseudo-random choice. Order in the source is not a priority.
- Send and receive inside a `case` follow the same readiness rules as send and receive outside `select`.
- With no `default`, a `select` that has nothing ready blocks. An empty `select{}` blocks forever.
- A `case` on a `nil` channel is never chosen. A closed channel makes a receive ready.

---

<a id="questions"></a>
# Questions

1. What does `select` do, in one sentence?
2. Why is `fmt.Println(<-ch1); fmt.Println(<-ch2)` not a substitute for `select`?
3. How does the choice of branch differ from `switch`?
4. What happens when two `case` branches are ready at the same time?
5. When is a send inside a `case` ready on an unbuffered channel, and when on a buffered channel?
6. What does a receive on a closed channel do inside `select`?
7. Why does `case <-nilChan` never run?
8. What does an empty `select{}` do?
9. Does the `case` nearest the top of the file have priority?
10. Why is `time.Sleep` not part of what `select` means?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Create two channels. From two goroutines, send two different strings. In `main`, print whichever arrives, using one `select`.
2. Run that program ten times. Record whether the same `case` always runs when both sends happen with no delay.
3. Add a third `case` on `done := make(chan struct{})`, and close `done` immediately. Watch how often `done` wins.
4. Write a `select` whose only `case` is a receive. Compare it with a plain `<-ch`.

## Medium

5. In one `select`, send on a buffered channel of capacity 1 and receive from a second channel. Fill the buffer before the `select`, and explain which branches are allowed to be ready.
6. Point one `case` at `var ch chan int`, which is `nil`. Point the other `case` at a real channel. Confirm that the `nil` branch never runs.
7. Close a channel and, inside `select`, receive with `v, ok := <-ch`. Confirm that `ok == false` and that the receive does not panic.
8. On purpose, write two identical `case <-ch` branches against one buffered channel that already holds two values. Run the program several times and record how the `A` and `B` prints split.

## Challenge

9. Loop five times, and on each iteration `select` over two channels that two goroutines are filling. Explain why five iterations is not a contract that you receive one value from each channel.
10. For each mistake in "Common mistakes", write one sentence on the symptom: what shows up in the output, or how the program hangs.

---

Check: two cases ready at once. `select` may take either. A `nil` channel in a case never fires. Write that down before you treat the first run as the rule.

Next lesson: [`default` in `select`](02-select-default.md).
