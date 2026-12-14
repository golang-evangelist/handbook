# Module 2 — Coordination

Module 2 builds on the channels from Module 1. Send and receive are no longer enough. You coordinate several events, wait for a group of goroutines, and assemble patterns that neither leak nor panic on `close`.

The lessons have the full discussion. This file is the map: what each piece is, who closes, where backpressure appears, and which claims only sound true.

---

# Contents

- [The module at a glance](#the-module-at-a-glance)
- [Module goal](#module-goal)
- [Prerequisites](#prerequisites)
- [`select`](#select)
- [`default` in `select`](#default-in-select)
- [`sync.WaitGroup`](#sync-waitgroup)
- [Worker pool](#worker-pool)
- [Pipeline](#pipeline)
- [Fan-out](#fan-out)
- [Fan-in](#fan-in)
- [Channel ownership](#channel-ownership)
- [Who closes](#who-closes)
- [Backpressure](#backpressure)
- [Goroutine leak](#goroutine-leak)
- [How the pieces fit](#how-the-pieces-fit)
- [Module completion criterion](#module-completion-criterion)
- [Lesson list](#lesson-list)

---

<a id="the-module-at-a-glance"></a>
# The module at a glance

```text
module-2/
├── README.md
├── 01-select.md
├── 02-select-default.md
├── 03-waitgroup.md
├── 04-worker-pools.md
├── 05-pipelines.md
├── 06-fan-out.md
├── 07-fan-in.md
└── 08-module-2-summary-and-exercises.md
```

```text
select → default → WaitGroup → worker pool → pipeline
                                      ↘ fan-out ↔ fan-in ↙
```

---

<a id="module-goal"></a>
# Module goal

By the end you can:

- wait on several channel operations with `select`, and explain that the choice among ready cases is pseudo-random;
- use `default` only when leaving the goroutine unblocked is the right behavior, and never spin a busy loop to get there;
- wait for N goroutines with a `WaitGroup`, with no `Sleep`;
- build a worker pool that has a single closer for `results`;
- wire a pipeline in which each stage closes only its own output;
- tell fan-out apart from fan-in: fan-out is not a broadcast, and fan-in does not preserve order;
- name the owner of a channel, the goroutine that closes it, and the places where backpressure and leaks appear.

---

<a id="prerequisites"></a>
# Prerequisites

Module 1: goroutines, channels, buffered and unbuffered channels, direction, `range`, `close`, and basic ownership. Without that model, `select` and a pool are syntax you cannot reason about.

---

<a id="select"></a>
# `select`

`select` waits on a set of sends and receives. One statement runs one `case`. If several are ready, the runtime picks one pseudo-randomly. A send `case` on a closed channel can be picked, and it panics. Order in the source is not a priority. With no `default`, `select` blocks. A `nil` case is never chosen. `select{}` blocks forever.

Lesson: [01-select.md](01-select.md).

---

<a id="default-in-select"></a>
# `default` in `select`

When no channel `case` is ready, `default` runs immediately. That is a non-blocking `select`. A `for` whose `default` is empty becomes a busy loop and burns CPU. A timeout is a `case` on a timer. It is not `default`.

Lesson: [02-select-default.md](02-select-default.md).

---

<a id="sync-waitgroup"></a>
# `sync.WaitGroup`

A barrier. Call `Add` before `go`, `defer Done()`, and `Wait` until the counter is zero. Since Go 1.25, `wg.Go(f)` does the `Add`, the `go`, and the `Done`. A `WaitGroup` carries neither an error nor a result. Copying the value is a bug. A negative counter panics. `errgroup` is `golang.org/x/sync/errgroup`. It is not in the standard library.

Lesson: [03-waitgroup.md](03-waitgroup.md).

---

<a id="worker-pool"></a>
# Worker pool

A fixed set of N workers, with `jobs` and `results`. The producer closes `jobs`. The workers `range` over `jobs`. After `Wait` returns, one closer closes `results`. Workers do not close the shared `results` channel.

Lesson: [04-worker-pools.md](04-worker-pools.md).

---

<a id="pipeline"></a>
# Pipeline

A sequence of stages joined by channels. A stage reads from a `<-chan`, writes its own output, and closes **only** that output. It does not close the input it was given. Backpressure travels backward through a blocking send.

Lesson: [05-pipelines.md](05-pipelines.md).

---

<a id="fan-out"></a>
# Fan-out

One channel, many receivers. Each value is delivered to exactly one worker. **Fan-out is not a broadcast.** A worker pool is fan-out plus the lifecycle of the results.

Lesson: [06-fan-out.md](06-fan-out.md).

---

<a id="fan-in"></a>
# Fan-in

Many sources, one channel. Call `close(out)` once, after every input has finished. Order is preserved only if you add an explicit sequence. Fan-in often follows fan-out.

Lesson: [07-fan-in.md](07-fan-in.md).

---

<a id="channel-ownership"></a>
# Channel ownership

The goroutine that creates a channel in order to send decides when sending is finished. Receiving on that channel does not confer the right to close it, even when the static type is `chan` rather than `<-chan`. Narrow the types at the boundary.

Memory shared outside a channel still needs rules. Describing a data race as "maybe stale" understates it. A data race makes the program incorrect ([Go memory model](https://go.dev/ref/mem)).

---

<a id="who-closes"></a>
# Who closes

| Situation | Who calls `close` |
| --- | --- |
| one sender | that sender, once |
| `jobs` in a pool | the producer |
| `results` in a pool | one closer, after `Wait` |
| a stage's output | that stage |
| a stage's input | **not** the stage — the previous owner |
| `merge` output | `merge`, after `Wait` |

`close` does not empty the buffer, and it does not stop goroutines. A send on a closed channel, a second `close`, and `close` on a `nil` channel all panic. A receive on a closed, empty channel returns the zero value and `ok` false.

---

<a id="backpressure"></a>
# Backpressure

When the consumer is slow, send blocks, and the stages upstream stall. That bounds memory. A large buffer delays the signal. The stream still needs an end. A busy loop on `default` burns CPU. It does not apply backpressure.

---

<a id="goroutine-leak"></a>
# Goroutine leak

A goroutine leaks when it blocks forever on a send, a receive, or a `Wait` whose last `Done` never comes, while the process stays up. The usual causes in this module are a forgotten `close`, a consumer that returns while stages are still sending, a `Wait` with no matching `Done`, and a `for`-`select` that never takes an exit branch.

`time.Sleep` does not fix a leak. It only postpones the leak.

---

<a id="how-the-pieces-fit"></a>
# How the pieces fit

```text
select          — choice among events
default         — choice with no wait (caution)
WaitGroup       — a barrier, no payload
worker pool     — fan-out + results + Wait + close
pipeline        — stage depth + close ownership
fan-out / in    — width of one phase and the join
```

Module 3 goes further: mutex, `RWMutex`, `Once`, timeouts, `context` for cancellation, the scheduler and `GOMAXPROCS`. The memory model and `atomic` follow in module 4.

---

<a id="module-completion-criterion"></a>
# Module completion criterion

Without looking back at the notes, you can:

1. explain the random choice inside `select`;
2. draw a pool and mark both `close` calls;
3. say why fan-out is not a broadcast;
4. write a stage that closes only its own output;
5. recognize a busy loop and a forgotten `Done`.

Then do the exercises in [08-module-2-summary-and-exercises.md](08-module-2-summary-and-exercises.md).

---

<a id="lesson-list"></a>
# Lesson list

1. [`select`](01-select.md)
2. [`default` in `select`](02-select-default.md)
3. [`sync.WaitGroup`](03-waitgroup.md)
4. [Worker pools](04-worker-pools.md)
5. [Pipelines](05-pipelines.md)
6. [Fan-out](06-fan-out.md)
7. [Fan-in](07-fan-in.md)
8. [Summary and exercises](08-module-2-summary-and-exercises.md)

The first lesson: [01-select.md](01-select.md).
