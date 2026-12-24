# Interview questions — level map

> **Track:** `extras/01-interview-questions`
>
> **Folder:** `module-2` (seniority ladder for course module 2)
>
> **Lesson:** [Module 2 — Coordination](../../../module-2/README.md)
>
> **Answer form:** one short model paragraph; the question is a program, and the answer names what it does

---

# Contents

- [Why this track exists](#why-this-track-exists)
- [How to read the levels](#how-to-read-the-levels)
- [Level map](#level-map)
- [What an answer must not say](#what-an-answer-must-not-say)
- [How this track relates to the others](#how-this-track-relates-to-the-others)

---

Every level is a harder look at `select`, `WaitGroup`, worker pools, pipelines, fan-out, and fan-in. The filename is the seniority. Beginner is the easiest `select`: it waits, one case runs, and several ready cases are a pseudo-random choice. Later files add `default`, `WaitGroup`, a pool, a pipeline stage, fan-out with fan-in, and the backpressure leaks that stay inside this module.

Before you run a program from [course module 2](../../../module-2/README.md), name what it does: it blocks, it panics, it leaks, it prints a value, or the runtime prints `fatal error: all goroutines are asleep - deadlock!`. That deadlock message belongs to a plain `go run`, which then exits with status 2. A build made with `-race` hangs instead, and `go test` hangs until it fails with `panic: test timed out`.

---

<a id="why-this-track-exists"></a>
# Why this track exists

The lessons under `docs/module-2` build the model. This track checks that you can apply it to a program you have not executed. Each file holds nine questions. Each question shows a small program, and the model answer is one paragraph that says what that program does.

`time.Sleep` is not synchronization. `close` does not kill a goroutine. One closer owns each channel. Lesson 03 names `errgroup` (`golang.org/x/sync/errgroup`) for "first error wins"; this track keeps errors as values on a channel. A fan-in stops with `done <-chan struct{}`. Context is course module 3.

---

<a id="how-to-read-the-levels"></a>
# How to read the levels

1. Read [module 2](../../../module-2/README.md), then the lesson named for that level.
2. Cover the model answer. Write one of: blocks, panics, leaks, prints a value, or the deadlock message.
3. Then run the program, when it is safe to, and compare. A hang you did not predict is the point of the exercise.
4. If the answer imports a mutex, `context`, atomics, or `errgroup` as the fix, drop it. A timer case, `case <-time.After(d)`, is a timeout, and the junior and senior+ levels use it that way; `default` is not a timeout. The levels are narrow on purpose.

---

<a id="level-map"></a>
# Level map

| File | Level | Focus in module 2 |
| --- | --- | --- |
| [01-beginner](01-beginner.md) | beginner | [`select`](../../../module-2/01-select.md) waits. One case runs. Several ready cases are pseudo-random. Source order is not priority. No `default` yet. |
| [02-junior](02-junior.md) | junior | [`default`](../../../module-2/02-select-default.md) is a poll, not a wait. A tight `default` loop keeps a P busy, where a P is a processor slot. A nil case never fires. `select{}` blocks forever. |
| [03-junior-to-medior](03-junior-to-medior.md) | junior to intermediate | [`WaitGroup`](../../../module-2/03-waitgroup.md). `Add` before `go`. `Done` in `defer`. `Wait` carries no error and does not make a shared slice safe. `WaitGroup.Go` on Go 1.25. |
| [04-medior](04-medior.md) | intermediate | A [pool](../../../module-2/04-worker-pools.md) of N. The producer closes `jobs`. One closer closes `results`. Every worker closing `results` means more than one closer, and the second `close` can panic. |
| [05-medior-to-senior](05-medior-to-senior.md) | intermediate to senior | A [pipeline](../../../module-2/05-pipelines.md) stage closes only its own output. `examples/module-1/pipeline` is the basic stage shape, and `examples/module-2/pipeline` adds `done` for an early exit. |
| [06-senior](06-senior.md) | senior | [Fan-out](../../../module-2/06-fan-out.md) is one value, one receiver. [Fan-in](../../../module-2/07-fan-in.md) is `Merge(done, inputs)`. `examples/module-2/fanin`. |
| [07-senior-plus](07-senior-plus.md) | senior+ | Backpressure and leaks that stay inside module 2. A huge buffer hides the block. `done` is the stop. Context is the later tool. |

---

<a id="what-an-answer-must-not-say"></a>
# What an answer must not say

- That `time.Sleep` synchronizes two sides of a channel.
- That `close` kills a goroutine, drains a buffer, or sets the variable to `nil`.
- That the `case` written first wins when several cases are ready.
- That `default` waits, or that an empty `default` loop is parked.
- That a nil case fires. A nil case never fires. An empty channel from `make` is a different state: the operation is real, and it is not ready yet.
- That fan-out delivers one value to every receiver on that channel.
- That every worker may close `results`, or that a stage closes the input it was given.
- That `Wait` returns an error, or that `Wait` makes `append` on a shared slice safe.
- That a huge buffer removes the block. It postpones the block.
- That `errgroup`, a mutex, or `context` is the fix. This module stops a fan-in by closing `done`.
- That `default` is a timeout. A timeout is a `case <-time.After(d)` or a timer case, and neither a timeout nor `default` replaces `done` or the one closer.

---

<a id="how-this-track-relates-to-the-others"></a>
# How this track relates to the others

| Track | Role |
| --- | --- |
| [Best practices](../../02-best-practices/module-2/README.md) | the wrong snippet that causes the outcome, beside the correct one |
| [Exercises](../../03-exercises/module-2/README.md) | a tiny program whose point is the prediction |
| [Case study](../../04-case-studies/module-2/README.md) | one wrong program, and the symptom you would have named first |

All four tracks use this ladder. If you are on the pool file and you still treat case order as priority, go back to the beginner questions before the pool exercises.

Read in this order: the lesson, these questions for that level, the best practices, the exercise, then the case study.
