# Module 2 — Summary and Practical Exercises

> **Module:** 2 — Coordination
>
> **Lesson:** 8/8
>
> **File:** `docs/module-2/08-module-2-summary-and-exercises.md`

---

# Contents

- [What you learned](#what-you-learned)
- [Concept map](#concept-map)
- [How the pieces connect](#how-the-pieces-connect)
- [Choosing a pattern](#choosing-a-pattern)
- [Common mistakes in this module](#common-mistakes-in-this-module)
- [Rules to keep](#rules-to-keep)
- [Self-check](#self-check)
- [Practical exercises](#practical-exercises)
- [Mini projects](#mini-projects)
- [What comes in module 3](#what-comes-in-module-3)

---

# Lesson goal

This summary puts `select`, `default`, `WaitGroup`, the worker pool, the pipeline, fan-out, and fan-in into one model of ownership and of how a stream ends. You can pick a pattern, say who closes, and do the exercises without using `Sleep` as synchronization.

---

<a id="what-you-learned"></a>
# What you learned

- **`select`** waits on several channel operations and runs one case that is ready. If more than one case is ready, the choice is pseudo-random. Order in the source file is not a priority.
- **`default`** is the branch a `select` takes when no case is ready, so the statement does not block. In a loop, it turns into a busy loop very easily.
- **`WaitGroup`** is the barrier `Add` / `Done` / `Wait`. It carries no error and no result. `errgroup` is not in the standard library. It lives at `golang.org/x/sync/errgroup`.
- **Worker pool.** N workers. The producer closes `jobs`. One closer closes `results` after `Wait`.
- **Pipeline.** Stages in series. Each stage closes only its own output.
- **Fan-out.** One channel, many receivers. Not a broadcast.
- **Fan-in.** Many sources, one output. Order survives only if you add a sequence number.

Module 1 gave you the pipes. Module 2 gives you the junctions, the barriers, and the patterns you build from them.

---

<a id="concept-map"></a>
# Concept map

```text
                    ┌──────── select ────────┐
                    │  (+ default / busy?)   │
                    └───────────┬────────────┘
                                │
              ┌─────────────────┼─────────────────┐
              ▼                 ▼                 ▼
         WaitGroup         worker pool        pipeline
         (barrier)         (N + jobs +         (stage→stage)
                            results)               │
                               │              fan-out width
                               └──── fan-in ───────┘
                                      │
                                      ▼
                              ownership / close
                              backpressure / leak
```

| Term | One sentence |
| --- | --- |
| `select` | Choose one channel operation that is ready. |
| `default` | If nothing is ready, continue immediately. |
| `WaitGroup` | Wait until the counter drops to zero. |
| Pool | Cap concurrency with a fixed number of workers on a shared queue of jobs. |
| Pipeline | Split the work into stages joined by channels. |
| Fan-out | Hand jobs out from one channel. |
| Fan-in | Merge streams into one channel. |

---

<a id="how-the-pieces-connect"></a>
# How the pieces connect

1. `select` has something to wait on only because module 1 gave you channels.
2. A `WaitGroup` is often paired with a channel: wait for the workers, then `close(results)`.
3. A worker pool is fan-out on `jobs`, fan-in on `results`, and a closer that waits on a `WaitGroup`.
4. A pipeline stage may fan out and fan in internally. Who is allowed to `close` which channel does not change.
5. `default` is independent of the patterns above. Any `select` can include one. A worker's main loop almost never should have one.
6. A goroutine leaks when a `close` is missing, a `Done` is missing, or the consumer leaves while a sender is still blocked.

`time.Sleep` is not one of these tools. It only delays a demo.

---

<a id="choosing-a-pattern"></a>
# Choosing a pattern

| Need | Pattern |
| --- | --- |
| Whichever of several channels is ready first | `select` |
| A send or receive that must not block | `select` with `default` |
| Wait for N goroutines, with no values to collect | `WaitGroup` |
| The first error, and cancellation of the rest | `errgroup.WithContext` (x/sync), not a hand-rolled `WaitGroup` with an error field |
| Many jobs, with a cap on concurrency | a worker pool |
| Several transformations in series | a pipeline |
| Splitting one queue, and nothing more | fan-out |
| Joining several outputs | fan-in |
| Cancellation when the caller asks for it | `context`, in module 3 |
| Protecting a shared data structure | a mutex, in module 3 |

---

<a id="common-mistakes-in-this-module"></a>
# Common mistakes in this module

1. Treating the order of `case` clauses in `select` as a priority.
2. `for { select { default: } }` — a busy loop.
3. `Add` after `go`, a forgotten `Done`, or a `WaitGroup` copied by value.
4. Every worker calls `close(results)`.
5. A stage closes its input channel.
6. Fan-out treated as a broadcast.
7. Fan-in treated as a sorted merge.
8. `Sleep` where you needed `Wait`, `close`, or `range`.
9. A data race on a shared result, waved off with a comment that the value is "probably stale." A data race makes the program incorrect. See the [memory model](https://go.dev/ref/mem).
10. Expecting an order across fan-in inputs that nothing in the program establishes.

---

<a id="rules-to-keep"></a>
# Rules to keep

- The sender closes, and it closes once. With several senders, one closer closes after waiting for all of them. A receiver does not close an input it does not own.
- `close` does not stop goroutines, and it does not drop values already sitting in the buffer.
- A send on a closed channel, a second `close`, or `close` on a `nil` channel panics.
- A receive from a closed channel that has been drained returns the zero value and `ok == false`. It does not panic.
- In `select`, a case on a `nil` channel is never chosen. Outside `select`, a send or a receive on `nil` blocks forever.
- When several `select` cases are ready, Go's choice is pseudo-random.
- Fan-out on one `chan` gives each value to one receiver.
- As of Go 1.22, each loop iteration has its own variable. Passing that variable as an argument still makes the contract obvious.
- A new goroutine starts on a small stack, about 2 KiB since Go 1.4 (adaptive since Go 1.19). That size is a runtime detail, not a language guarantee.

---

<a id="self-check"></a>
# Self-check

- [ ] I can explain why the first `case` in a `select` has no priority.
- [ ] I can tell a blocking `select` from a `select` with `default`.
- [ ] I call `Add` before `go`, and I use `defer Done()`.
- [ ] On paper, I can mark who closes `jobs` and who closes `results`.
- [ ] I can write a stage that takes a `<-chan` and closes its output with `defer close(out)`.
- [ ] I know that fan-out is not a broadcast.
- [ ] I know that fan-in does not preserve order.
- [ ] I recognize a busy loop, and a leak after the consumer returns early.
- [ ] I do not use `Sleep` as a barrier in new code.
- [ ] I know where `errgroup` lives.

If you cannot check an item, go back to the lesson it came from. That is one of lessons 1–7.

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. `select` on two channels. Delay one producer with `Sleep`, and keep that `Sleep` in the producer. It is only a demo. Print which value arrives.
2. Non-blocking receive with `default`, once against an empty buffer and once against a full one.
3. Three goroutines and a `WaitGroup`, with no `Sleep` in `main`.
4. A small pool: 2 workers, 5 jobs, printing the results.

## Medium

5. A `for`/`select` on `done`, with no `default`. Then add an empty `default` on purpose, watch the CPU, and take it out.
6. A pipeline: `gen → square → filterEven → main`.
7. Fan out to 3 workers. Have them send each job id on `results`, and count the ids in `main`. Show that each job id is seen once. A counter that the workers update directly would be a data race.
8. `merge` two generators, and check that the message counts add up.
9. Cause the bug: two workers both call `close(results)`. Run it many times, and once with `-race`. Not every normal run panics, because `main` may leave first. Fix it with a single closer.
10. Narrow every pool signature to `<-chan` or `chan<-`.

## Harder

11. Add a timeout branch to a pool. In the consumer, `select` between `results` and a timeout. Create the timer once, before the loop (`timeout := time.After(d)`), and use `case <-timeout`. A `time.After` written inside the `select` starts a new timer on every iteration, so while results keep arriving faster than `d`, it never fires. Do not use `default` as a timeout. After the timeout, say what the workers are still doing. If `results` is unbuffered, a worker still waiting to send is blocked, and so is the closer goroutine that waits on the `WaitGroup`. They have leaked, and that leak is why module 3 exists.
12. A pipeline whose middle stage fans out to 3 workers and fans back into one output.
13. Make a table. For each of five symptoms — a hang, a panic on `close`, 100% CPU, a wrong sum of results, flaky order — write the most likely cause from this module.

---

<a id="mini-projects"></a>
# Mini projects

1. **Downloader pool (simulation).** N workers "download" URLs from a slice. `Sleep` only inside the worker, standing in for the network. `main` prints the results. `main` does not call `Sleep`.
2. **Number pipeline.** Generate, then multiply, then sum in the consumer. The sum may live in `main` after `range`. Do not let workers update a shared variable unless you synchronize it.
3. **Fan-out/in metrics.** Workers send a struct `{WorkerID, JobID, Ms}`. The consumer counts how many results each `WorkerID` produced.
4. **Select mux.** One loop, three signals: `tick`, `job`, and `quit`. On `quit`, close the channels this loop owns, and return.
5. **An intentional bug, then the fix.** Keep a branch with a busy loop or an early `close`. In the pull-request description, or in a comment, name the symptom and the fix.

---

<a id="what-comes-in-module-3"></a>
# What comes in module 3

Module 3 is shared memory, and control over how long a goroutine lives. A channel on its own does not give you either.

- `sync.Mutex`, `RWMutex` and `sync.Once`
- timeouts and timers
- the scheduler (G, M, P) and `GOMAXPROCS`
- `context`, for cancellation and deadlines: the cure for a consumer that returns early, and for a stage that leaks

Make this module solid before you move on. Leaving out mutexes and `context` is an intentional ceiling. `atomic` and the full memory model wait for module 4.

---

Next module: Module 3 (mutex, timeouts, scheduler, `context`).
