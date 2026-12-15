# `sync.WaitGroup`

> **Module:** 2 — Coordination
>
> **Lesson:** 3/8
>
> **File:** `docs/module-2/03-waitgroup.md`

---

# Contents

- [What is `sync.WaitGroup`?](#what-is-sync-waitgroup)
- [Why it exists](#why-it-exists)
- [The problem it solves](#the-problem-it-solves)
- [How it works](#how-it-works)
- [`Add`](#add)
- [`Done`](#done)
- [`Wait`](#wait)
- [Lifecycle of a WaitGroup](#lifecycle-of-a-waitgroup)
- [Multiple goroutines](#multiple-goroutines)
- [`defer wg.Done()`](#defer-wg-done)
- [WaitGroup and channels](#waitgroup-and-channels)
- [Limits of a WaitGroup](#limits-of-a-waitgroup)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

By the end of this lesson you should be able to explain what a `sync.WaitGroup` is, and why it replaces `time.Sleep` when you are waiting for a group of goroutines to finish. You should know how `Add`, `Done`, and `Wait` work, what a valid lifecycle looks like, and why `Done` belongs in a `defer`. You should also be clear about what a WaitGroup will not do: it carries no error and no result. Finally, you should recognize the mistakes that panic and the ones that go wrong without any panic at all.

---

<a id="what-is-sync-waitgroup"></a>
# What is `sync.WaitGroup`?

A `WaitGroup` is a counter in package `sync`. Call `Add` with the number of jobs you expect. Each job calls `Done` when it finishes. `Wait` blocks until the counter reaches zero.

```go
var wg sync.WaitGroup

wg.Add(1)
go func() {
	defer wg.Done()
	fmt.Println("work")
}()
wg.Wait()
```

A WaitGroup is not a channel. It moves no value, and it does not cancel work. It is only a barrier: every goroutine you counted has finished.

---

<a id="why-it-exists"></a>
# Why it exists

`go f()` returns no handle, and it does not wait. `main` may return before `f` runs. A channel is a good signal for one goroutine, and a good fit for a protocol that sends messages. When all you need is "these N goroutines are finished," with no payload, a `WaitGroup` is a smaller contract than N channel sends.

It exists so you do not write a sleep:

```go
time.Sleep(time.Second) // this does not wait for the work
```

A counter you increment by hand, with no synchronization, is not a substitute. That counter is a data race.

---

<a id="the-problem-it-solves"></a>
# The problem it solves

```go
func main() {
	go fmt.Println("running")
}
```

The process often exits before that line is printed. A `Sleep` in a demo hides the problem only some of the time. A `WaitGroup` waits for the goroutine to finish. It does not wait for time to pass.

More workers, same problem. You still have to wait until every one of them has finished, rather than until "enough time" has passed.

---

<a id="how-it-works"></a>
# How it works

A `WaitGroup` holds a counter, and a semaphore for callers blocked in `Wait`. Simplified:

```text
Add(n)  → counter += n
Done()  → counter -= 1   (the same as Add(-1))
Wait()  → block while the counter is not 0
```

When the counter hits zero, every caller blocked in `Wait` continues. Call `Done` more times than `Add` and the counter goes negative, which panics. If `Wait` already sees zero, it does not block.

Copying a `WaitGroup` value does not work. The methods use a pointer receiver, so a copy has a separate counter. `go vet` reports the copy (`copylocks`). Pass a `*sync.WaitGroup`, or keep a single `WaitGroup` in the surrounding scope.

---

<a id="add"></a>
# `Add`

```go
wg.Add(1)   // one job
wg.Add(n)   // n jobs in one call
```

`Add` has to run before the corresponding goroutine can call `Done`, and before the `Wait` that should cover that work. If it does not, `Wait` may see zero and return too early.

Correct:

```go
wg.Add(1)
go func() {
	defer wg.Done()
	work()
}()
```

A race:

```go
go func() {
	wg.Add(1) // too late: Wait may already have returned
	defer wg.Done()
	work()
}()
wg.Wait()
```

Calling `Add` from inside the goroutine, after `go`, is not a sound contract with `Wait` in the parent.

---

<a id="done"></a>
# `Done`

```go
wg.Done() // counter - 1
```

Call it once per `Add(1)`. The total number of `Done` calls must equal the sum of every `Add`. Fewer calls and `Wait` blocks forever. More calls and the program stops with `panic: sync: negative WaitGroup counter`.

`Done` sends no error and returns no result. It only decrements the counter.

---

<a id="wait"></a>
# `Wait`

```go
wg.Wait()
```

`Wait` blocks until the counter is zero. If the counter is already zero, `Wait` returns immediately.

It is not a timeout, and it is not cancellation. If a worker never calls `Done`, `Wait` stays blocked. The program is no longer making progress. That is a goroutine leak, or a deadlock.

---

<a id="lifecycle-of-a-waitgroup"></a>
# Lifecycle of a WaitGroup

```text
Add(N)
   │
   ├── go worker 1 ──► ... ──► Done
   ├── go worker 2 ──► ... ──► Done
   ├── ...
   └── go worker N ──► ... ──► Done
   │
Wait()  ◄── returns once Done has run N times
   │
the code that follows
```

You may reuse one `WaitGroup` for another round. After `Wait` returns, the counter is zero, so you can `Add` again and start new goroutines. Do not call `Add` concurrently with a `Wait` that is supposed to include that same `Add`. There is no synchronization between them. Start the next round only after the previous `Wait` has returned.

Do not share one `WaitGroup` between unrelated subsystems unless ownership is explicit.

---

<a id="multiple-goroutines"></a>
# Multiple goroutines

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	for i := 0; i < 3; i++ {
		wg.Add(1)
		go func(id int) {
			defer wg.Done()
			fmt.Println("worker", id)
		}(i)
	}
	wg.Wait()
	fmt.Println("all done")
}
```

`Add(1)` in the loop, before each `go`, is easy to read. `wg.Add(3)` once before the loop is fine too, when the count is known.

The `id` argument records the intent "this iteration." As of Go 1.22 each iteration has its own `i`. Passing the value in still makes that contract obvious.

---

<a id="defer-wg-done"></a>
# `defer wg.Done()`

```go
go func() {
	defer wg.Done()
	doWork() // defer runs on every return, and while a panic unwinds
}()
```

`defer wg.Done()` drops the counter on every return path out of the function, and also while a panic unwinds the goroutine. That does not save the program: a panic that nothing recovers still crashes the whole process, right after the deferred calls run (module 1). Because the deferred `Done` runs while the panic unwinds, `Wait` may return, and the code after it may run, before the process crashes. Miss `Done` on a single branch and `Wait` blocks forever.

Do not put `Add` in a `defer`. `Add` belongs before the goroutine starts. `Done` belongs at the end.

---

<a id="waitgroup-and-channels"></a>
# WaitGroup and channels

The two are often used side by side. The channel carries the data. The `WaitGroup` waits for the workers to finish before `close(results)`.

```go
jobs := make(chan int)
results := make(chan int)
var wg sync.WaitGroup

for w := 0; w < 3; w++ {
	wg.Add(1)
	go func() {
		defer wg.Done()
		for j := range jobs {
			results <- j * 2
		}
	}()
}

// a producer sends on jobs and then calls close(jobs)

go func() {
	wg.Wait()
	close(results) // one closer, after every worker has finished
}()
```

A `WaitGroup` is not a replacement for a channel. It does not close a channel, and it does not carry `j * 2`. It only tells you when a close is allowed, or when `main` may exit.

You can build the same barrier from a `done` channel and N tokens. For a plain "wait for N," the idiomatic tool is a `WaitGroup`.

Since Go 1.25, `WaitGroup.Go` does the `Add`, the `go`, and the `Done`. It needs Go 1.25 or later; `go vet` flags it when the `go` line in `go.mod` is older:

```go
var wg sync.WaitGroup
for range n {
	wg.Go(func() {
		work() // must not panic; Go does not recover
	})
}
wg.Wait()
```

`Go` must be called before `Wait` on an empty group, the same rule as `Add` before `go`. A goroutine started by `Go` may itself call `Go`. The return from the function synchronizes before the `Wait` that it unblocks. `Squares` and `Gather` in `examples/module-2/waitgroup` use that loop: `go test -race ./examples/module-2/waitgroup`.

---

<a id="limits-of-a-waitgroup"></a>
# Limits of a WaitGroup

| You need | `WaitGroup`? |
| --- | --- |
| to wait for N goroutines | yes |
| an error returned | no — see `errgroup` (`golang.org/x/sync/errgroup`), which is not in the standard library |
| a result returned | no — a channel, or a mutex and a slice, under the usual rules |
| the work cancelled | no — `context` (module 3) |
| parallelism bounded | not by itself — a worker pool (the next lesson) |
| finish order | no — only "all of them are done" |

A `WaitGroup` carries neither errors nor return values. When a barrier is all you need, that is the right shape. It is the wrong shape when you also need it to carry values.

---

<a id="common-mistakes"></a>
# Common mistakes

## 1. `Add` inside the goroutine

`Wait` in `main` may see zero before `Add` runs, and then `main` continues too early. The outcome depends on timing; the code is wrong either way. Call `Add` before `go`.

## 2. A forgotten `Done`

`Wait` never returns. When every goroutine is blocked, a normal build stops with `fatal error: all goroutines are asleep - deadlock!`; if other goroutines can still run, the program just hangs. The fix is `defer Done()`.

## 3. `Done` twice, or too many times

Panic: `panic: sync: negative WaitGroup counter`.

## 4. `Wait` before every `Add`

If `Wait` runs while the counter is still zero, it returns. A later `Add` is not covered by that call.

## 5. Copying a `WaitGroup`

```go
func bad(wg sync.WaitGroup) { // a copy
	wg.Done()
}
```

`Done` updates the copy. Pass a pointer.

## 6. `Sleep` beside `Wait`, "just in case"

Leave it out. If `Wait` is not enough, a `Done` is missing or the lifecycle is wrong. Sleep does not repair either one.

---

<a id="best-practices"></a>
# Best practices

- Call `Add` before `go`, and `defer Done()` in the goroutine body.
- One owner of the lifecycle: the code that calls `Add` is the code that calls `Wait`.
- Do not use a WaitGroup to move data.
- When the first error should win and the rest should stop, use `errgroup`. Do not pair a `WaitGroup` with a shared `error` and no rules.
- Do not copy the value. Pass a pointer, or close over the `WaitGroup` in the same function.
- After `Wait` returns, another round is fine. Do not overlap two rounds.

---

<a id="summary"></a>
# Summary

- A `WaitGroup` is a barrier over a counter: `Add`, `Done`, `Wait`.
- It replaces `Sleep` when you are waiting for goroutines to finish.
- `Add` before they start, `Done` once per unit, `Wait` until the counter is zero.
- `defer Done()` is the normal form.
- It carries no error and no result, and it does not cancel.
- A copy and a negative counter are bugs. A missing `Done` hangs.

---

<a id="questions"></a>
# Questions

1. What does a `WaitGroup` guarantee, and what does it not?
2. Why does `Add` inside the goroutine race with `Wait`?
3. What happens if `Done` is called too many times?
4. Why `defer Done()`?
5. How does this differ from a signal on a channel?
6. Where does `errgroup` live, and why is it not "a WaitGroup with an error, in the standard library"?
7. Why does copying a `WaitGroup` break the program?
8. Does `Wait` know the order in which the workers stopped?
9. When may you call `Add` again after `Wait`?
10. Why is `Sleep` after `Wait` unnecessary?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Start one goroutine with `Add(1)`, `Done`, and `Wait`. Do not use `Sleep`.
2. Start five goroutines from a loop. Wait for all of them, then print "done".
3. Omit one `Done` on purpose. Confirm that `Wait` does not return. With nothing else left to run, a normal build stops with `fatal error: all goroutines are asleep - deadlock!`. In a program that still has other live goroutines, it just hangs.
4. Replace the `Sleep` in an old demo with a `WaitGroup`.

## Medium

5. Call `wg.Add(3)` once, then start three goroutines. Compare that with `Add(1)` in the loop.
6. Write a function that takes `*sync.WaitGroup` and does the work. Show why passing the WaitGroup by value is wrong: a short comment, and the fix.
7. Put the pieces together. Workers send on `results`, a helper goroutine calls `Wait` and then `close(results)`, and `main` ranges over `results`.
8. In a short program you control, call `Done` once too often and trigger the panic.

## Challenge

9. Run two rounds: `Add`, workers, `Wait`, then the same sequence again. Check that the second round waits for its own workers.
10. In one sentence, explain why a `WaitGroup` does not fix a data race on a shared results slice unless you add more synchronization.

---

Check: in `examples/module-2/waitgroup`, `Squares` uses `WaitGroup.Go` to start one goroutine per input, and each goroutine writes only its own slot of the result slice. `Gather` also uses `WaitGroup.Go`, one goroutine per index, but each result travels on a buffered channel instead. In both, after `Wait` every result is visible, with no mutex and no race report; `go test -race ./examples/module-2/waitgroup` checks both. A separate point: an `Add` that runs after `Wait` has already seen zero starts a new wait. It does not fix an `Add` that came too late.

Next lesson: [Worker pools](04-worker-pools.md).
