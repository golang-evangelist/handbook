# Interview questions — level map

> **Track:** `extras/01-interview-questions`
>
> **Folder:** `module-1` (seniority ladder for course module 1)
>
> **Answer form:** one short model paragraph; code only when the question asks about behavior

---

## Contents

- [Why this track exists](#why-this-track-exists)
- [How to read the levels](#how-to-read-the-levels)
- [Level map and modules](#level-map-and-modules)
- [What an answer must not say](#what-an-answer-must-not-say)
- [How this track relates to the others](#how-this-track-relates-to-the-others)

---

This directory practices [docs/module-1](../../../module-1/README.md). Every file covers the same topics at a harder level: goroutines, channels, `nil` versus `make`, unbuffered and buffered channels, direction, `range`, `close`, and ownership. The number in the filename is the level, from beginner to senior+.

---

<a id="why-this-track-exists"></a>
## Why this track exists

The lessons in `docs/module-1` build the model. This track checks that you can explain one level of it with no notes in front of you. Each file holds at least eight questions, and each question has one model paragraph under it.

A channel lives in one process. The senior+ file spells out what that rules out. The earlier files build the protocol; the last file explains what the protocol does not promise.

---

<a id="how-to-read-the-levels"></a>
## How to read the levels

1. Read [module 1](../../../module-1/README.md). Every file in this folder stays on that lesson.
2. Answer out loud or on paper before you open the model paragraph.
3. Name the behavior: blocks, panics, returns, or stops with the deadlock error. Syntax alone is not an answer.
4. Stay inside the topics in the table. A harder filename is a harder question about channels. It is not permission to import a tool from outside this module.

---

<a id="level-map-and-modules"></a>
## Level map and modules

| File | Level | Topics from [module 1](../../../module-1/README.md) |
| --- | --- | --- |
| [01-beginner](01-beginner.md) | beginner | what `go` does; `main` receives or the process can exit first; `make` versus `nil`; an unbuffered send and receive meet |
| [02-junior](02-junior.md) | junior | buffered versus unbuffered; capacity is the design; a full buffer blocks; direction in the type |
| [03-junior-to-medior](03-junior-to-medior.md) | junior to intermediate | `range`; `close` ends the stream; zero is data; the `ok` result |
| [04-medior](04-medior.md) | intermediate | one closer; two senders; `close` wakes every receiver; a second `close` panics; `close` on a `nil` channel panics; `close` does not drain and does not kill a goroutine |
| [05-medior-to-senior](05-medior-to-senior.md) | intermediate to senior | leaving `range` early blocks the sender; a stage does not close a channel it was given; direction in the API |
| [06-senior](06-senior.md) | senior | deadlock versus leak; send on a closed channel panics; happens-before; `Sleep` is not an edge; scheduling is not deterministic; the stack size is not a contract |
| [07-senior-plus](07-senior-plus.md) | senior+ | the limit of a channel inside one process |

[`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) checks four of these facts: `Generate` closes, `Double` closes only its output, zero is data, and one `close` wakes every waiter.

---

<a id="what-an-answer-must-not-say"></a>
## What an answer must not say

- That `time.Sleep` waits for a goroutine.
- That `var ch chan T` is an empty open channel.
- That a buffered channel never blocks, or that a huge capacity is a receiver.
- That `close` drains the buffer or stops a goroutine.
- That one send copies the value to every receiver blocked on that channel.
- That exactly-once is a property of a channel or of one send.
- That `select`, `WaitGroup`, a mutex, or `errgroup` is the way through a question in this folder. Senior+ may say a channel does not become those tools. It may not import them as the fix.

A shared write beside the channel is still a data race. See the [Go memory model](https://go.dev/ref/mem). Module 1 moves the value across the channel so that write is not shared.

---

<a id="how-this-track-relates-to-the-others"></a>
## How this track relates to the others

| Track | Role |
| --- | --- |
| [Best practices](../../02-best-practices/module-1/README.md) | the same topics, as a wrong snippet beside a correct one |
| [Exercises](../../03-exercises/module-1/README.md) | the same topics, with a concrete "done when" check |
| [Case studies](../../04-case-studies/module-1/README.md) | the same topics, as one incident |

All four tracks use this ladder, and every file still practices `docs/module-1`. If the intermediate file still treats `0` as the end of the stream, go back to [03-junior-to-medior](03-junior-to-medior.md) before the one-closer questions.

Read in this order: the [lesson](../../../module-1/README.md), these questions, the best practices, the exercise, then the case study. Leave senior+ until you can say why a channel inside one process is not a broadcast, not a durable queue, and not exactly-once delivery.
