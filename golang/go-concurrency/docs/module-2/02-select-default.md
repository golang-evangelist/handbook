# `default` in `select`

> **Module:** 2 — Coordination
>
> **Lesson:** 2/8
>
> **File:** `docs/module-2/02-select-default.md`

---

# Contents

- [What `default` is](#what-default-is)
- [Why does it exist?](#why-does-it-exist)
- [Blocking and non-blocking `select`](#blocking-and-non-blocking-select)
- [How `default` works](#how-default-works)
- [Non-blocking receive](#non-blocking-receive)
- [Non-blocking send](#non-blocking-send)
- [`default` in a `for-select` loop](#default-in-a-for-select-loop)
- [Busy waiting (busy loop)](#busy-waiting-busy-loop)
- [When to use `default`](#when-to-use-default)
- [When to avoid `default`](#when-to-avoid-default)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

After this lesson you can explain what `default` does inside `select`, and why that statement no longer blocks. You can write a non-blocking receive and a non-blocking send, explain why `for { select { default: } }` burns CPU, and decide when `default` belongs in the program and when it does not.

You can also recognize a busy loop, the claim that "polling is always faster", and a `default` standing in for a real wait.

---

<a id="what-default-is"></a>
# What `default` is

`default` is the branch `select` runs when no channel operation can proceed at that moment.

```go
select {
case v := <-ch:
	fmt.Println(v)
default:
	fmt.Println("nothing ready")
}
```

If `ch` is ready, that `case` runs. If several cases are ready, one of them is chosen at random. If none is ready, `default` runs immediately. The goroutine does not wait.

`default` is not a timer, and it does not mean "wait briefly, then try again". It is not a low-priority branch. It is the path taken when no channel `case` can proceed right now.

---

<a id="why-does-it-exist"></a>
# Why does it exist?

Sometimes you need to look at a channel without parking. If a value is waiting, take it. Otherwise keep going. An ordinary receive cannot do that. It blocks until a value arrives.

`default` is the language's way to express that choice. The alternatives are a busy loop with timeouts, or an extra goroutine whose only job is to keep the caller moving. One `select` either takes a channel operation or continues.

The easy mistake is a loop that hits `default` on every iteration and never sleeps. That mistake is why `default` has a lesson of its own, instead of a sentence in the previous one.

---

<a id="blocking-and-non-blocking-select"></a>
# Blocking and non-blocking `select`

| Form | When no channel `case` is ready |
| --- | --- |
| `select` with no `default` | blocks; the goroutine is parked |
| `select` with `default` | runs `default` immediately |

```go
// blocks until ch1 or ch2 is ready
select {
case <-ch1:
case <-ch2:
}

// does not block on a channel; a case runs, or default does
select {
case <-ch1:
case <-ch2:
default:
}
```

"Non-blocking" describes this `select` statement: it does not wait on a channel. The body of `default` can still do slow work. Choosing the branch does not wait.

---

<a id="how-default-works"></a>
# How `default` works

1. The runtime looks at the channel cases.
2. If one or more are ready, it chooses among those, pseudo-randomly. `default` is not a candidate.
3. If none is ready, it runs `default`.

```text
select with default
        │
        ├─ a case is ready ──► pick that case (not default)
        │
        └─ none ready ──► default, immediately
```

Writing a channel `case` above `default` does not give that case priority. `default` is passed over only when a channel operation is actually ready. A ready channel takes the channel case. If nothing is ready, `default` runs.

A single `select` may contain at most one `default`.

---

<a id="non-blocking-receive"></a>
# Non-blocking receive

```go
select {
case v := <-ch:
	fmt.Println("got", v)
default:
	fmt.Println("empty, moving on")
}
```

The receive runs when the buffer holds a value, when an unbuffered sender is waiting on the other side, or when the channel is closed (the receive is ready and returns the zero value; the `ok` form below tells you the channel was closed). Otherwise `default` runs.

The same attempt, keeping `ok`:

```go
select {
case v, ok := <-ch:
	if !ok {
		fmt.Println("closed")
		return
	}
	fmt.Println(v)
default:
	// no value right now
}
```

This is one attempt, not a `range`. Receiving a stream still requires a loop. A loop that never waits is the mistake covered below.

---

<a id="non-blocking-send"></a>
# Non-blocking send

```go
select {
case ch <- x:
	fmt.Println("sent")
default:
	fmt.Println("no room or no receiver, giving up")
}
```

This fits a sample, a metric, or any other best-effort event you can afford to drop. Losing it is better than blocking a critical path. It is not a reliable protocol. If the value has to arrive, use a blocking send, or a buffer with an explicit backpressure policy. That is a different contract.

On a full buffered channel the send is not ready, so `default` runs. On an unbuffered channel with no receiver, the same thing happens.

---

<a id="default-in-a-for-select-loop"></a>
# `default` in a `for-select` loop

```go
for {
	select {
	case v := <-ch:
		fmt.Println(v)
	case <-done:
		return
	default:
		// nothing there — now what?
	}
}
```

If `default` only continues, or its block is empty, the loop spins millions of times a second until a message arrives. That is a busy loop.

The loop you usually want has no `default`:

```go
for {
	select {
	case v := <-ch:
		fmt.Println(v)
	case <-done:
		return
	}
}
```

The goroutine sleeps until something is ready. That is an ordinary `for`-`select`.

`default` inside a loop is justified only when that branch does real other work, such as a small piece of local computation, and you accept that the loop will not park. It can also be reasonable off the hot path. An empty `default` that means "try again" is a bug.

---

<a id="busy-waiting-busy-loop"></a>
# Busy waiting (busy loop)

Busy waiting is a loop that tests a condition over and over and never parks.

```go
for {
	select {
	case <-ch:
		return
	default:
		// straight back around
	}
}
```

One core sits at 100%. The machine warms up, the battery drops, and other goroutines get less time. The process looks busy. It is spending power on an empty check.

```text
time  ──────────────────────────────────►
CPU:  ████████████████████████████████    (default, default, default…)
ch:   ........message.....................
```

A blocking `select` leaves the CPU idle. The runtime wakes the goroutine when the channel becomes ready.

`time.Sleep` in the `default` branch lowers the cost. The goroutine is still not waiting on the channel. It is polling, with a delay between checks. In most programs, delete `default` and block in a `case`.

---

<a id="when-to-use-default"></a>
# When to use `default`

- A single check: if a message is waiting, take it; otherwise continue in the same function.
- A best-effort send: metrics, a sampled log line, a signal that is allowed to be lost.
- The reason to reach for it is that this path must not block. It is not a switch you flip to "turn off" a busy-wait.
- Rarely, inside a loop whose `default` does a bounded amount of useful work, and whose channel is not the only source of work. Measure the CPU anyway.

A single check at the end of a tick:

```go
select {
case cmd := <-commands:
	handle(cmd)
default:
	// no command this round
}
```

---

<a id="when-to-avoid-default"></a>
# When to avoid `default`

- The goroutine has to wait for an event. Remove `default` and let `select` block.
- The loop is hot, and `default` has no other work to do.
- You wanted a `WaitGroup`, a `done` channel, or `context`. `context` is Module 3.
- You hoped a spin would make the program faster. A busy loop does not make a receive arrive sooner. It burns CPU during the same wait.
- Dropping a value on a non-blocking send is unacceptable.

A timeout is a different tool. Write `case <-time.After(...)`, or receive from a timer you reuse. `default` does not wait for time to pass.

---

<a id="common-mistakes"></a>
# Common mistakes

## 1. A `for`-`select` with an empty `default`

This is the classic busy loop. Delete `default`, or put real work in that branch, and decide whether the loop should exist at all.

## 2. `default` used where a timeout belongs

`default` runs immediately. A timeout is another `case`, on a timer. Mix the two up and the code never waits "up to N ms".

## 3. A non-blocking send, then code that assumes the value left

The `select` took `default`. The value was not sent. Later code that treats the send as done is wrong.

## 4. `default` treated as lower priority than an earlier `case`

The runtime compares one thing: a channel case is ready, or none is. Among ready channel cases the choice is still random. `default` is not in that set. Placing it under another case in the file does not rank it lower.

## 5. `Sleep` in `default`, used as synchronization

The sleep lowers CPU use. It does not create an agreement with the sender. Flaky tests stay flaky. They only take longer.

---

<a id="best-practices"></a>
# Best practices

- Prefer a blocking `select`. Leave `default` out until you need it.
- Add `default` when the program has a real branch that means "continue without the channel".
- Document a non-blocking send as best-effort.
- In a loop, either block on a `case`, or measure why a spin is acceptable.
- Do not paper over a deadlock with `default`. The symptom disappears. The cause stays.
- A timeout is a `case` on a timer, not a `default`.

---

<a id="summary"></a>
# Summary

- `default` runs when no channel `case` is ready.
- That `select` does not block on a channel operation.
- It is how you write a non-blocking receive and a non-blocking send.
- `for { select { default: } }` with nothing useful to do is a busy loop, and it burns CPU.
- Use `default` for a single check or for best-effort. It is a poor stand-in for a wait.
- A timeout is not `default`.

---

<a id="questions"></a>
# Questions

1. When does `default` run?
2. What happens when a channel `case` is ready and the `select` also has a `default`?
3. How does a non-blocking receive differ from `v := <-ch`?
4. When does a non-blocking send take the `default` branch?
5. Why is a `for`-`select` with an empty `default` dangerous?
6. What does a correct `for`-`select` that waits on `ch` or `done` look like?
7. Why is `default` not a timeout?
8. Name one good use of `default` and one bad use.
9. Does `Sleep` inside `default` turn polling into correct synchronization?
10. How many `default` clauses may one `select` contain?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Create a buffered channel and send nothing. `select` on a receive plus `default`. Confirm that `default` runs.
2. Send a value, then run the same `select` again. Confirm that the receive runs.
3. Try a non-blocking send on a channel of capacity 0, with no receiver. Confirm that `default` runs.
4. Non-blocking send on `make(chan int, 1)`. Confirm that the first send succeeds, then that a second send takes `default`.

## Medium

5. Write a busy loop that uses `default`. Measure the time and watch the CPU. Remove `default` and compare.
6. In a loop, handle either `jobs` or `done`, with no `default`. Close `done` and confirm that the loop exits cleanly.
7. From a tight loop, send a counter into a channel of capacity 1, best-effort. Count how many attempts took `default`.
8. On purpose, write `default` where you expected a wait of about 100 ms. Show that the `select` does not wait. Replace it with a timer `case`, for example `time.After`, and compare.

## Challenge

9. Write `tryRecv(ch <-chan int) (v int, received, closed bool)` with `select` and `default`. Return `received == false` and `closed == false` when no value is waiting, and `closed == true` when the channel is closed and empty. With only `(int, bool)` those two results look the same: compare `TryRecv` in `examples/module-2/selectpatterns`, whose `ok == false` covers both.
10. In a three-sentence comment, explain why a production worker almost never has an empty `default` in its main loop.

---

Check: a `select` whose only other case is not ready, plus `default`, returns immediately. Put that in a loop and you keep one CPU core busy. `default` is a poll, not a wait.

Next lesson: [`sync.WaitGroup`](03-waitgroup.md).
