# Case studies — level map

> **Track:** `extras/04-case-studies`
>
> **Folder:** `module-1` (seniority ladder for course module 1)
>
> **Format:** one scenario per file — Context, Symptom, Reproduction, Wrong design, Correct design, What to measure, Checklist

---

## Contents

- [Why this track exists](#why-this-track-exists)
- [How to read a case study](#how-to-read-a-case-study)
- [Scenario map](#scenario-map)
- [What the write-up must not say](#what-the-write-up-must-not-say)
- [How this track relates to the others](#how-this-track-relates-to-the-others)

---

This directory practices [docs/module-1](../../../module-1/README.md). Every file covers the same topics at a harder level: goroutines, channels, `nil` versus `make`, unbuffered and buffered channels, direction, `range`, `close`, and ownership. The filename is seniority over that material. Each scenario is one incident about channels inside one process.

---

<a id="why-this-track-exists"></a>
## Why this track exists

The other three tracks ask you to explain the rules, reject a snippet, and write a small program. This track starts from a symptom. You name the channel fact that produced it, then you change the protocol and name a measurement that would catch a regression.

Each file is about 100 to 160 lines, on purpose. The depth is in `01` through `07`. This map stays a short pointer.

---

<a id="how-to-read-a-case-study"></a>
## How to read a case study

1. Read [module 1](../../../module-1/README.md) before the scenario.
2. Read through Symptom. Close the file and name the cause.
3. Read Reproduction and predict the outcome before you run it.
4. Compare that prediction with Wrong design and Correct design.
5. Keep the measurement. A file you finish with no check that would fail on the old program is not finished.

The correct design uses channels only. Where [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) already checks the same fact, the file points at that test.

How to run a reproduction:

- Run a reproduction as a plain program: `go run main.go`, without `-race`. A deadlock then stops at once with `fatal error: all goroutines are asleep - deadlock!` and exit status 2.
- The same deadlock under `-race`, or inside a test, does not print that error. It hangs. A test ends with `panic: test timed out after …`, so run tests with `-timeout 5s`.
- Use `-race` for data races and for two goroutines that send and close the same channel. It reports those even on runs that happen to exit cleanly.

---

<a id="scenario-map"></a>
## Scenario map

| File | Level | Topics from [module 1](../../../module-1/README.md) | Scenario |
| --- | --- | --- | --- |
| [01-beginner](01-beginner.md) | beginner | `go`, `main` receives, `make` versus `nil`, unbuffered rendezvous | a receipt total is sent on a channel the caller never made |
| [02-junior](02-junior.md) | junior | capacity, a full buffer, direction in the type | the third barcode does not fit in a buffer of two |
| [03-junior-to-medior](03-junior-to-medior.md) | junior to intermediate | `range`, `close`, zero is data, `ok` | a quantity of zero was treated as the end of the feed |
| [04-medior](04-medior.md) | intermediate | one closer, two senders, `close` wakes waiters, panics, no drain | two packers close the same crate channel |
| [05-medior-to-senior](05-medior-to-senior.md) | intermediate to senior | early `return` from `range`, do not close a given channel, direction in the API | a discount stage returns on the first negative and closes the inlet |
| [06-senior](06-senior.md) | senior | deadlock versus leak, send on closed, happens-before, `Sleep`, the stack | the same missing `close` stops a small program with the deadlock error, hangs its test, and leaks beside an admin server |
| [07-senior-plus](07-senior-plus.md) | senior+ | one process: not a broadcast, not a durable queue, not cancellation, not exactly-once | one order channel was asked to be a topic and a journal |

---

<a id="what-the-write-up-must-not-say"></a>
## What the write-up must not say

- That `time.Sleep` is the wait that makes the symptom go away.
- That `close` drains the buffer or kills a goroutine.
- That a `nil` channel is a closed channel, or that `close` on a `nil` channel is harmless.
- That one send on a shared channel delivers a copy to every handler.
- That a buffer survives process exit.
- That exactly-once is a property of the channel.
- That the repair is `select`, `WaitGroup`, a mutex, or `errgroup`. A channel does not become those tools. Senior+ says so in channel code, and the earlier files do not reach for them either.

`Sleep` is not a happens-before edge. Scheduling is not deterministic. The initial stack, on the order of 2 KiB and adaptive since Go 1.19, is a runtime detail, not a contract. Those three belong to the senior file. Do not use them to excuse a mistake at an earlier level.

---

<a id="how-this-track-relates-to-the-others"></a>
## How this track relates to the others

| Track | After the case study |
| --- | --- |
| [Interview](../../01-interview-questions/module-1/README.md) | you can explain the cause in one paragraph |
| [Best practices](../../02-best-practices/module-1/README.md) | the wrong snippet in the incident matches a rule |
| [Exercises](../../03-exercises/module-1/README.md) | you can write the correct protocol without the story in front of you |

Stay on the same filename across the four tracks. All of them practice the [lesson](../../../module-1/README.md). If a scenario tempts you to import a later package, stop and name the channel fact instead.
