# Worker pools

> **Module:** 2 — Coordination
>
> **Lesson:** 4/8
>
> **File:** `docs/module-2/04-worker-pools.md`

---

# Contents

- [What is a worker pool?](#what-is-a-worker-pool)
- [The problem it solves](#the-problem-it-solves)
- [Why use a worker pool](#why-use-a-worker-pool)
- [Basic architecture](#basic-architecture)
- [Producer → workers → consumer](#producer-workers-consumer)
- [The jobs channel](#the-jobs-channel)
- [The results channel](#the-results-channel)
- [One worker](#one-worker)
- [More than one worker](#more-than-one-worker)
- [`sync.WaitGroup`](#sync-waitgroup)
- [Tracing a run](#tracing-a-run)
- [Under the hood](#under-the-hood)
- [The results channel, closed once](#the-results-channel-2)
- [A complete worker pool](#a-complete-worker-pool)
- [Tracing the shutdown](#tracing-a-run-2)
- [Closing `jobs` and `results`](#closing-jobs-and-results)
- [Common mistakes](#common-mistakes)
- [Performance](#performance)
- [When to use a worker pool](#when-to-use-a-worker-pool)
- [When to avoid one](#when-to-avoid-one)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

By the end of this lesson you should be able to explain what a worker pool is, and which problem it solves compared with "one goroutine per job." You should be able to sketch producer, then workers, then consumer; say who closes `jobs` and who closes `results`; explain why the `WaitGroup` sits between those two closes; and name the mistakes that panic or leak goroutines.

---

<a id="what-is-a-worker-pool"></a>
# What is a worker pool?

A worker pool is a fixed number of goroutines. They take jobs from a shared channel and send results on another.

```text
jobs ──► [jobs chan] ──► worker × N ──► [results chan] ──► consumer
```

It is not "start a thousand `go` statements." N is the concurrency limit. When every worker is busy, further jobs wait in the channel. That wait is backpressure.

---

<a id="the-problem-it-solves"></a>
# The problem it solves

```go
for _, job := range jobs {
	go handle(job) // N = len(jobs), unknown, and it grows
}
```

A small demo gets away with this. Point it at real requests and it does not. Memory, file descriptors, and database connections grow with the input, and something downstream breaks. More goroutines are not automatically faster. Cores and I/O both have a ceiling.

A worker pool fixes N. The queue of jobs may grow. The number of workers does not.

---

<a id="why-use-a-worker-pool"></a>
# Why use a worker pool

- You choose the parallelism.
- `jobs` holds the producer back when the buffer is full, or when the workers are slow.
- The same code scales with `N`. The work itself does not change.
- Shutdown is explicit: close `jobs`, the workers leave the `range`, then close `results`.

Without a pool you usually end up with unbounded `go`, or with a semaphore you built by hand. A semaphore bounds how many calls run at once, but it usually still starts one goroutine per job (acquiring before `go` only caps how many exist at once), and it has no job queue. A pool starts N workers up front and feeds them from a queue. Module 4, lesson 7, compares the two.

---

<a id="basic-architecture"></a>
# Basic architecture

Three roles:

| Role | What it does |
| --- | --- |
| Producer | sends jobs on `jobs`, then closes `jobs` **once** |
| Workers | `range` over `jobs`, do the work, send on `results` |
| Closer / consumer | after every worker has finished, closes `results`; someone reads `results` |

Workers do **not** close the shared `results` channel. One closer does that, after `WaitGroup.Wait()`.

---

<a id="producer-workers-consumer"></a>
# Producer → workers → consumer

```text
Producer          Workers           Consumer
   │                 │                  │
   │ jobs <- x       │                  │
   │ ...             │ range jobs       │
   │ close(jobs)     │ results <- y     │
   │                 │ Done             │
   │                 │                  │ range results
   │            Wait + close(results)   │
```

The producer does not wait for results inside the loop that sends jobs, unless you mean that loop to be synchronous. The consumer is often `main`, or a goroutine of its own.

---

<a id="the-jobs-channel"></a>
# The jobs channel

```go
jobs := make(chan Job)           // unbuffered: backpressure is immediate
// or
jobs := make(chan Job, 64)       // buffer: absorbs a short burst
```

Workers:

```go
for job := range jobs {
	// process the job
}
```

`range` stops when `jobs` is closed and empty. The producer is the one that closes `jobs`, once there is no more input. The workers do not.

---

<a id="the-results-channel"></a>
# The results channel

`results` is the channel the workers send their output on.

```go
results := make(chan Result)
// inside the worker:
results <- result
```

While the workers run, `results` stays open. The close happens after every worker has finished. The later section [The results channel, closed once](#the-results-channel-2) has the details and the full program. For now: the worker sends, and the worker does not close.

---

<a id="one-worker"></a>
# One worker

```go
jobs := make(chan int)
results := make(chan int)

go func() {
	for j := range jobs {
		results <- j * 2
	}
	close(results) // fine only while this single worker owns results
}()

go func() {
	for i := 1; i <= 3; i++ {
		jobs <- i
	}
	close(jobs)
}()

for r := range results {
	fmt.Println(r)
}
```

With one worker, that worker may close `results` after it finishes ranging over `jobs`. The moment you have more than one worker, the pattern breaks. The first worker to finish must not close the channel while another worker can still send.

---

<a id="more-than-one-worker"></a>
# More than one worker

```go
for w := 0; w < nWorkers; w++ {
	go worker(jobs, results)
}
```

Every worker ranges over the **same** `jobs` channel. That is not a broadcast. Each job is received by exactly one worker. This is fan-out on a single channel (lesson 6).

No worker calls `close(results)`.

---

<a id="sync-waitgroup"></a>
# `sync.WaitGroup`

The `WaitGroup` counts workers, not jobs:

```go
var wg sync.WaitGroup
for w := 0; w < nWorkers; w++ {
	wg.Add(1)
	go func() {
		defer wg.Done()
		for j := range jobs {
			results <- process(j)
		}
	}()
}

go func() {
	wg.Wait()
	close(results)
}()
```

Call `Add` before `go`. `Done` runs when the worker leaves the `range`, which is after `close(jobs)`. A separate goroutine waits and then closes `results`, so `main` can range over `results` while the workers are still sending. If `main` called `Wait` first, the workers would block on the unbuffered `results`, and `Wait` would never return.

Since Go 1.25 you can write `wg.Go(func() { ... })` instead of `Add`, `go` and `defer Done` (lesson 3). The pool does not change: `Go` is called before `Wait`, and the closer still waits in its own goroutine.

---

<a id="tracing-a-run"></a>
# Tracing a run

First pass: one job, from send to receive.

```text
1. the producer sends a job
2. one idle worker receives it (range)
3. the worker computes
4. the worker sends on results
5. the consumer receives
```

If the producer outruns the workers, it blocks on `jobs <-`. With a buffer, it fills the buffer and then blocks. That block is backpressure, and it is intentional. It is not a bug.

Once `jobs` is closed, the workers drain what is left and return. `Wait` releases the closer. The consumer's `range` over `results` ends.

---

<a id="under-the-hood"></a>
# Under the hood

The runtime has no idea there is a "pool." What you have is N goroutines and a channel used as a queue. The scheduler runs them. No language feature is doing this for you.

What you control:

- N, how many goroutines run `process` at the same time;
- the capacity of `jobs`, how many jobs are allowed to wait;
- the capacity of `results`, how many finished values are allowed to wait before a worker blocks on send.

Closing is a protocol you write yourself. The channel does not know which worker is the last one.

---

<a id="the-results-channel-2"></a>
# The results channel, closed once

Here is the fuller picture. `results` has to stay open for as long as any worker might send.

```text
close(jobs)
    │
workers finish ranging and call Done
    │
Wait()
    │
close(results)   ← exactly once, from one closer
    │
the consumer's range ends
```

If every worker calls `close(results)`, the second `close` panics. If nobody closes the channel, the consumer's `range` hangs. Close it too early and a send on the closed channel panics.

---

<a id="a-complete-worker-pool"></a>
# A complete worker pool

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	jobs := make(chan int)
	results := make(chan int)

	var wg sync.WaitGroup
	const workers = 3

	for w := 0; w < workers; w++ {
		wg.Add(1)
		go func(id int) {
			defer wg.Done()
			for j := range jobs {
				results <- j * j
			}
		}(w)
	}

	go func() {
		wg.Wait()
		close(results)
	}()

	go func() {
		for i := 1; i <= 5; i++ {
			jobs <- i
		}
		close(jobs)
	}()

	for r := range results {
		fmt.Println(r)
	}
}
```

Do not treat the print order as a contract. You will not necessarily see 1, then 4, then 9. Which worker takes which job is not fixed. The set of results is.

There is no `Sleep`. The program ends because of `close`, `Wait`, and `range`.

---

<a id="tracing-a-run-2"></a>
# Tracing the shutdown

Second pass: how the program ends, and what breaks.

| Mistake | What happens |
| --- | --- |
| you forget `close(jobs)` | workers block forever in `range` |
| a worker closes `results` | a panic, or a close that comes too early |
| no `Wait` before `close(results)` | a send on a closed channel, or a goroutine leak |
| `Wait` in `main` before anything reads `results`, and no helper closer | deadlock once a worker blocks sending on `results` (unbuffered, or its buffer is full) |
| N is far too large | the same problem as having no pool, except the ceiling is one you chose badly |

The helper that only calls `Wait` and then `close(results)` is there so `main` can start reading `results` at once, while the producer is still sending.

---

<a id="closing-jobs-and-results"></a>
# Closing `jobs` and `results`

The rules:

1. The **sender** on `jobs` (the producer) closes `jobs` once, when there are no more jobs.
2. Workers only receive from `jobs`. If you narrow the type, that parameter is `<-chan`. They do not close the input.
3. Workers send on `results`. They do not close it.
4. One closer, after `wg.Wait()`, closes `results`.
5. `close` does not discard values already buffered, and it does not kill goroutines. It only means there will be no further sends.

`close` of a nil channel panics. A second `close` panics. A send on a closed channel panics. A receive from a closed channel that is already empty returns the zero value and `ok == false`.

---

<a id="common-mistakes"></a>
# Common mistakes

## 1. A goroutine per job, instead of a pool

You are back at the problem the pool was introduced to solve.

## 2. Every worker calls `close(results)`

The second `close` panics, but only if the program is still running when it happens. `main` can return right after the first `close`, so a normal run may exit cleanly and quietly drop a result. A `-race` build reports the problem far more reliably. There is one closer.

## 3. The producer never closes `jobs`

The workers leak. They stay blocked in `range`.

## 4. `Wait` in `main`, before anything reads `results`

If `results` is unbuffered (or its buffer is full), a worker blocks on send, never reaches `Done`, and `Wait` never returns. That is a deadlock. Run the closer in its own goroutine, and let the consumer read at the same time. Calling `Wait` from a separate goroutine is fine, for example a producer goroutine that waits after `close(jobs)`, as long as someone else is reading `results`.

## 5. Ownership gets mixed up

A function takes `chan Result` and closes a channel it does not own. Narrow the types. The worker receives `<-chan Job` and `chan<- Result`.

---

<a id="performance"></a>
# Performance

- For pure CPU work, N around the number of cores is a reasonable start. For I/O, N may be higher. Measure.
- A buffer on `jobs` shortens the time the producer spends waiting. Too large a buffer postpones backpressure and spends memory.
- The pool does not make one job faster. It raises the throughput of many independent jobs.
- An oversized N on a shared resource (one database, one rate limit) slows everyone down.

---

<a id="when-to-use-a-worker-pool"></a>
# When to use a worker pool

- You have many independent jobs of the same kind.
- You need an upper bound on concurrency.
- The producer and the consumer can be separated by channels.
- The work is I/O or CPU, and parallelism helps up to some N.

---

<a id="when-to-avoid-one"></a>
# When to avoid one

- One or two jobs. An ordinary `go` and a wait is enough.
- The jobs must run strictly one after another.
- Some other limiter already owns the bound: a semaphore, or a connection pool.
- You need cancellation per request, and the pool is all you have. A plain pool cannot cancel a job. Add a `context` (module 3).

---

<a id="best-practices"></a>
# Best practices

- Keep N fixed. The producer closes `jobs`. One closer closes `results` after `Wait`.
- In the worker: `defer Done()`, `range` over `jobs`, and only send on `results`.
- Use directional channel types at the boundaries.
- Do not use `Sleep` to decide that the pool is finished.
- Measure N. Do not keep guessing.

---

<a id="summary"></a>
# Summary

- A pool is N workers, a queue of jobs, and a channel of results.
- It is the answer to an unbounded `go` per item.
- The producer closes `jobs`. One closer closes `results` after the `WaitGroup`.
- Fan-out on `jobs` means one job goes to one worker. It is not a broadcast.
- Backpressure is blocking on the channel.
- A `close` in the wrong place is a panic or a goroutine leak.

---

<a id="questions"></a>
# Questions

1. What does a worker pool limit?
2. Who closes `jobs`, and who closes `results`?
3. Why must the workers not all close `results`?
4. What is the `WaitGroup` doing in the pool?
5. Why does the closer run in its own goroutine?
6. What is backpressure in this design?
7. Does every worker see the same job?
8. When may a single worker close `results` itself?
9. What happens if you forget `close(jobs)`?
10. Why is `Sleep` not how a pool ends?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Build a pool of 2 workers and 6 jobs. The result is the job times 10. Print every result.
2. Run the same program with `N=1` and with `N=4`. Compare only whether every result arrives, not the order.
3. In a copy of the program, leave out `close(jobs)`. The workers wait in `range` forever, and with nothing else left to run, the runtime reports `all goroutines are asleep - deadlock!`. (A `-race` build may hang instead.) Put the `close` back.

## Medium

4. Have each worker print its own id and the job id. Confirm that one job never shows up under two worker ids.
5. After the loop, call `close(results)` from every worker on purpose. Run it many times, and once with `-race`. Not every normal run panics: `main` can leave after the first `close`, before the second one runs, and some runs lose a result. Then fix the program so there is one closer.
6. Give `jobs` and `results` a buffer. In a comment, say what that changes about backpressure.
7. Narrow the signature to `worker(id int, jobs <-chan int, results chan<- int)`.

## Challenge

8. Build the deadlock: call `wg.Wait()` in `main` before ranging over an unbuffered `results`. Explain it. Move the close into a closer goroutine.
9. Roughly time 1000 jobs, simulating each job with a short computation, for N = 1, 2, 4, and 8. Write down the point at which more workers stop paying off.

---

Check: name the closer of the job channel and the closer of the result channel before you write the pool. If `main` stops ranging results early, the worker blocked on send is still alive.

Next lesson: [Pipelines](05-pipelines.md).
