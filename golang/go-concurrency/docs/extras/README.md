# Extras

> **Directory:** `docs/extras`
>
> **Pattern:** `extras/<track>/module-N` practices `docs/module-N`. The files inside that folder are seven levels over that module only.

This directory is the practice beside the lessons. Modules 1 and 2 are available now. Modules 3 and 4 will be added as they are published. Read the lesson first. Then open the same `module-N` in the track you are using, and pick the level file that matches how hard you want the practice to be.

---

## Contents

- [How a path is built](#how-a-path-is-built)
- [The four tracks](#the-four-tracks)
- [What module-N is](#what-module-n-is)
- [What each filename is](#what-each-filename-is)
- [Module 1 — channels](#module-1-channels)
- [Module 2 — coordination](#module-2-coordination)
- [Time and verification](#time-and-verification)
- [Every file](#every-file)

---

<a id="how-a-path-is-built"></a>
## How a path is built

```text
docs/extras/<track>/module-N/<seniority>.md
```

| Piece | Role |
| --- | --- |
| `<track>` | The kind of practice: say it, check a snippet, do it, or walk one incident |
| `module-N` | The same N as `docs/module-N`. The folder does not borrow topics from another course module |
| `<seniority>.md` | The level of practice on that module's topics, from `01-beginner` (easiest) to `07-senior-plus` (hardest) |
| `README.md` | The map of that one unit: which file is which seniority, and where the other three tracks sit for the same module |

There are four tracks, two modules so far, and eight markdown files in each module folder.

---

<a id="the-four-tracks"></a>
## The four tracks

| Folder | Role of every file in it |
| --- | --- |
| [01-interview-questions](01-interview-questions/module-1/README.md) | Questions and a model paragraph under each one. You answer before you open the paragraph. At least eight questions. Code appears when the question is about behavior. |
| [02-best-practices](02-best-practices/module-1/README.md) | Rules a review can check. Each rule is a wrong snippet beside a correct one, using only the tools of that seniority. |
| [03-exercises](03-exercises/module-1/README.md) | Small programs. Each one ends with **Done when**, then a hint and a collapsed solution. These do not replace the exercises at the end of a lesson. Reference packages under `examples/` are the checks that must stay green. |
| [04-case-studies](04-case-studies/module-1/README.md) | One incident: symptom, reproduction, wrong design, correct design, and what you measure. |

For one module and one seniority, read interview, then best practices, then the exercise, then the case study.

---

<a id="what-module-n-is"></a>
## What `module-N` is

| Folder | Practices | Beginner starts at | Senior+ ends at |
| --- | --- | --- | --- |
| `module-1` | [docs/module-1](../module-1/README.md) | `go`, `make`, a receive in `main` | what one channel, inside one process, cannot be |
| `module-2` | [docs/module-2](../module-2/README.md) | `select` with no `default` | backpressure and a fan-in that can be stopped with `done` |
| Modules 3–4 | coming soon | | |

A senior+ file in `module-1` is the hardest channel question. It is not a lesson on the tools of later modules.

---

<a id="what-each-filename-is"></a>
## What each filename is

The name is the level. The topics are always the module's topics. The practice gets harder as the number rises.

| File | Seniority | What changes as the number rises |
| --- | --- | --- |
| `README.md` | the map | No exercises. It points at the seven files and at the same module in the other tracks. |
| `01-beginner.md` | beginner | The smallest correct use of the module's first tool. |
| `02-junior.md` | junior | The next edge of that tool: the case that blocks, panics, or looks atomic and is not. |
| `03-junior-to-medior.md` | junior to intermediate | Several of the module's tools used together. |
| `04-medior.md` | intermediate | The composition the module is for. In module 1, that is the close protocol. |
| `05-medior-to-senior.md` | intermediate to senior | Ownership and shutdown inside the module: who closes, who stops, who must not drain. |
| `06-senior.md` | senior | The failure you can name precisely and prove with a tool. In module 1: deadlock versus leak. |
| `07-senior-plus.md` | senior+ | The limit of the module: what you still must not claim after you can use every tool it teaches. |

Filenames use *medior*, a common word in Central European job ads, for *intermediate*. The text says intermediate.

---

<a id="module-1-channels"></a>
## Module 1 — channels

Lessons: goroutine, channel, unbuffered, buffered, direction, `range`, `close`.

| File | Topics |
| --- | --- |
| `README.md` | Map. Sibling links stay on `module-1` of the other tracks. |
| `01-beginner.md` | `go` does not wait. `main` receives, or the process can exit first. `make` versus `nil`. |
| `02-junior.md` | Capacity is the design. A full buffer blocks. Direction is a type. |
| `03-junior-to-medior.md` | `range` stops when the channel is closed and empty. Zero is data. `ok` separates zero from closed. |
| `04-medior.md` | One closer. Two senders. A second `close` panics. `close` does not drain and does not kill a goroutine. |
| `05-medior-to-senior.md` | Leaving `range` early blocks the sender. A stage does not close a channel it was given. |
| `06-senior.md` | One missing `close`, two symptoms: the deadlock error (`fatal error: all goroutines are asleep - deadlock!`) when nothing else can run, a leak when a server still runs. |
| `07-senior-plus.md` | A channel is not a broadcast, not a journal, and not exactly-once. Later tools do not rewrite it. |

The case studies, in that order: the receipt channel was never made; the third barcode does not fit; a quantity of zero ended the feed; two packers close the same crate; the discount stage closed the inlet; one missing close, two symptoms; the order channel was asked to be a bus.

[`examples/module-1/pipeline`](../../examples/module-1/pipeline/) is the check for generate, close, zero, and one `close` waking every waiter. Run `go test -race ./examples/module-1/pipeline` from the `golang/go-concurrency` directory.

---

<a id="module-2-coordination"></a>
## Module 2 — coordination

Lessons: `select`, `default`, `WaitGroup`, worker pool, pipeline, fan-out, fan-in.

| File | Topics |
| --- | --- |
| `README.md` | Map for module 2 only. Sibling links stay on `module-2` of the other tracks. |
| `01-beginner.md` | `select` waits, runs one ready case, and does not rank cases by source order. A `break` inside a case leaves only the `select`. No `default`. |
| `02-junior.md` | `default` is a poll, not a timeout. A loop on it spins. A nil case never fires. `select{}` blocks forever. A closed channel is always ready. |
| `03-junior-to-medior.md` | `Add` before `go`. `Done` in `defer`. `Wait` carries no error and does not make a shared slice safe. `WaitGroup.Go` needs Go 1.25 and re-panics without `Done`. |
| `04-medior.md` | N workers. The producer closes `jobs`. One closer closes `results`. Every worker closing `results` panics, though not on every run. Failures travel as values. |
| `05-medior-to-senior.md` | A stage closes only its own output, uses directional types, starts its goroutine and returns, stops on `done`, and sends failures down the stream. |
| `06-senior.md` | Fan-out is not a broadcast. Fan-in takes `done`, keeps the order within one input, and turns a finished input off with `ch = nil`. Producers stop on `done` too. |
| `07-senior-plus.md` | A huge buffer hides the block. Every sender and receiver of a stream watches `done`. Join before you count goroutines. `time.After` in a loop is a per-iteration timeout. |

The case studies, in that order: the first case is not the winner; the poll that occupied a processor; `Wait` returned and the slice was short; every worker closes results; the stage closed its input; fan-in without `done`; the queue that hid the block.

[`examples/module-2/waitgroup`](../../examples/module-2/waitgroup/), [`examples/module-2/pipeline`](../../examples/module-2/pipeline/) and [`examples/module-2/fanin`](../../examples/module-2/fanin/) are the checks for `WaitGroup.Go`, a pipeline that stops on `done`, and a merge that stops when `done` closes. `examples/module-1/pipeline` is the plain stage chain. Run `go test -race ./examples/module-2/...` from the `golang/go-concurrency` directory.

---

<a id="time-and-verification"></a>
## Time and verification

| Track | Suggested time per level file |
| --- | --- |
| Interview questions | about 10–15 minutes |
| Best practices | about 10 minutes |
| Exercises | about 45 minutes to 2 hours |
| Case studies | about 20–30 minutes |

> **How to verify**
>
> - A program with `main`: `go run .` A missing partner or `close` prints `fatal error: all goroutines are asleep - deadlock!` and exits with status 2. Built with `-race`, the same program hangs instead.
> - A test: `go test -race -timeout 5s`. A missing partner or `close` does not print the deadlock error. The test hangs until `panic: test timed out after 5s`, and the stack dump shows where each goroutine is blocked.
> - A race: `-race` reports `WARNING: DATA RACE` even on runs that happen to print the right answer.

---

<a id="every-file"></a>
## Every file

Each row is one file. The role is the track's job, at that seniority, on that module's topics from the tables above. `README.md` in the same folder is the map, not a second lesson.

| Path | Role |
| --- | --- |
| `01-interview-questions/module-1/README.md` | Level map for interview questions on course module 1. |
| `01-interview-questions/module-1/01-beginner.md` | Easiest interview: `go`, `make`, a receive in `main`. |
| `01-interview-questions/module-1/02-junior.md` | Junior interview: buffer capacity and channel direction. |
| `01-interview-questions/module-1/03-junior-to-medior.md` | Harder interview: `range`, zero, and `ok`. |
| `01-interview-questions/module-1/04-medior.md` | Intermediate interview: one closer, `close` does not drain or kill. |
| `01-interview-questions/module-1/05-medior-to-senior.md` | Interview: who may close, and what an early `range` return blocks. |
| `01-interview-questions/module-1/06-senior.md` | Interview: deadlock versus leak from one missing `close`. |
| `01-interview-questions/module-1/07-senior-plus.md` | Hardest module-1 interview: what a channel is not. |
| `01-interview-questions/module-2/README.md` | Level map for interview questions on course module 2. |
| `01-interview-questions/module-2/01-beginner.md` | Easiest interview: `select`, one case, no priority, no `default`. |
| `01-interview-questions/module-2/02-junior.md` | Junior interview: `default`, a nil case, `select{}`. |
| `01-interview-questions/module-2/03-junior-to-medior.md` | Interview: `WaitGroup` order, and `WaitGroup.Go`. |
| `01-interview-questions/module-2/04-medior.md` | Interview: N workers and one closer of results. |
| `01-interview-questions/module-2/05-medior-to-senior.md` | Interview: a stage closes only its output; an early exit needs `done` in every stage. |
| `01-interview-questions/module-2/06-senior.md` | Interview: fan-out is not a broadcast; fan-in needs `done`. |
| `01-interview-questions/module-2/07-senior-plus.md` | Hardest module-2 interview: backpressure, still without context as the stop. |
| `02-best-practices/module-1/README.md` | Level map for channel rules. |
| `02-best-practices/module-1/01-beginner.md` | Rules: wait on a receive, `make` the channel. |
| `02-best-practices/module-1/02-junior.md` | Rules: capacity and direction. |
| `02-best-practices/module-1/03-junior-to-medior.md` | Rules: `range`, zero, `ok`. |
| `02-best-practices/module-1/04-medior.md` | Rules: one closer. |
| `02-best-practices/module-1/05-medior-to-senior.md` | Rules: do not close an input you were given. |
| `02-best-practices/module-1/06-senior.md` | Rules: name deadlock and leak from the same missing `close`. |
| `02-best-practices/module-1/07-senior-plus.md` | Rules: do not ask a channel to be a bus, a journal, or exactly-once. |
| `02-best-practices/module-2/README.md` | Level map for coordination rules. |
| `02-best-practices/module-2/01-beginner.md` | Rules: one `select`, no case priority, no `default` yet. |
| `02-best-practices/module-2/02-junior.md` | Rules: `default` is not a wait; nil turns a case off. |
| `02-best-practices/module-2/03-junior-to-medior.md` | Rules: `Add` before `go`; `Wait` is not an error. |
| `02-best-practices/module-2/04-medior.md` | Rules: one closer of the results channel. |
| `02-best-practices/module-2/05-medior-to-senior.md` | Rules: what a stage closes, its signature, when it starts, how it stops, and how it reports a failure. |
| `02-best-practices/module-2/06-senior.md` | Rules: fan-out competes; fan-in has `done`. |
| `02-best-practices/module-2/07-senior-plus.md` | Rules: keep the buffer small enough that backpressure is real. |
| `03-exercises/module-1/README.md` | How "done" works for the channel exercises. |
| `03-exercises/module-1/01-beginner.md` | Exercises: receive before `main` returns; `make`. |
| `03-exercises/module-1/02-junior.md` | Exercises: fill a buffer; direction in the signature. |
| `03-exercises/module-1/03-junior-to-medior.md` | Exercises: `range` delivers zero; `ok` tells closed from zero. |
| `03-exercises/module-1/04-medior.md` | Exercises: one closer, two senders; a second `close` panics. |
| `03-exercises/module-1/05-medior-to-senior.md` | Exercises: do not close the input; an early return blocks the sender; merge two sorted streams. |
| `03-exercises/module-1/06-senior.md` | Exercises: both symptoms of a missing `close`; prove a race with `-race`; prove and fix a leak. |
| `03-exercises/module-1/07-senior-plus.md` | Exercises: send to each handler that must see the value; measure capacity; a capstone pipeline with N producers. |
| `03-exercises/module-2/README.md` | How "done" works for the coordination exercises. |
| `03-exercises/module-2/01-beginner.md` | Exercises: one ready `select`, two ready cases, no `default`. |
| `03-exercises/module-2/02-junior.md` | Exercises: `default` returns immediately; a nil case never runs. |
| `03-exercises/module-2/03-junior-to-medior.md` | Exercises: `WaitGroup` ordering, a channel for results, and `WaitGroup.Go`. |
| `03-exercises/module-2/04-medior.md` | Exercises: a pool of N and one results closer. |
| `03-exercises/module-2/05-medior-to-senior.md` | Exercises: pipeline ownership, an early exit with `done`, errors in the stream, a bounded stage, backpressure. |
| `03-exercises/module-2/06-senior.md` | Exercises: fan-out delivers once; fan-in stops on `done`. |
| `03-exercises/module-2/07-senior-plus.md` | Exercises: a huge buffer hides the block; a full shutdown with `done` and a join. |
| `04-case-studies/module-1/README.md` | How to read a channel incident. |
| `04-case-studies/module-1/01-beginner.md` | Incident: the receipt channel was never made. |
| `04-case-studies/module-1/02-junior.md` | Incident: the third barcode does not fit. |
| `04-case-studies/module-1/03-junior-to-medior.md` | Incident: a quantity of zero ended the feed. |
| `04-case-studies/module-1/04-medior.md` | Incident: two packers close the same crate. |
| `04-case-studies/module-1/05-medior-to-senior.md` | Incident: the discount stage closed the inlet. |
| `04-case-studies/module-1/06-senior.md` | Incident: one missing close, two symptoms. |
| `04-case-studies/module-1/07-senior-plus.md` | Incident: the order channel was asked to be a bus. |
| `04-case-studies/module-2/README.md` | How to read a coordination incident. |
| `04-case-studies/module-2/01-beginner.md` | Incident: the first case is not the winner. |
| `04-case-studies/module-2/02-junior.md` | Incident: the poll that occupied a processor. |
| `04-case-studies/module-2/03-junior-to-medior.md` | Incident: `Wait` returned and the slice was short. |
| `04-case-studies/module-2/04-medior.md` | Incident: every worker closes results. |
| `04-case-studies/module-2/05-medior-to-senior.md` | Incident: the stage closed its input. |
| `04-case-studies/module-2/06-senior.md` | Incident: fan-in without `done`. |
| `04-case-studies/module-2/07-senior-plus.md` | Incident: the queue that hid the block. |
