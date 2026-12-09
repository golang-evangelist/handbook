# Best practices — level map

> **Track:** `extras/02-best-practices`
>
> **Folder:** `module-1` (seniority ladder for course module 1)
>
> **Shape of each rule:** the rule, why it holds, a wrong snippet, a correct snippet

---

## Contents

- [Why this track exists](#why-this-track-exists)
- [How to read the levels](#how-to-read-the-levels)
- [Level map](#level-map)
- [What a rule must not say](#what-a-rule-must-not-say)
- [How this track relates to the others](#how-this-track-relates-to-the-others)

---

This directory practices [docs/module-1](../../../module-1/README.md). Every file covers the same topics at a harder level: goroutines, channels, `nil` versus `make`, unbuffered and buffered channels, direction, `range`, `close`, and ownership. The filename is seniority over that material.

---

<a id="why-this-track-exists"></a>
## Why this track exists

The interview track checks that you can explain the rules. This track checks that a code change follows them. Each file is a list of rules. The wrong snippet is the one a review should catch. The correct snippet uses only that level's topics from module 1.

The rules do not repeat the lessons. A reviewer should be able to hold one file next to one change and finish in a few minutes.

---

<a id="how-to-read-the-levels"></a>
## How to read the levels

1. Read [module 1](../../../module-1/README.md), then open the file whose level matches the code under review.
2. For each rule, decide whether the diff looks like the wrong snippet.
3. Replace that shape. Run `go test -race -timeout 5s` on a test that actually sends and receives. A test that hangs until the timeout is missing a partner or a `close`.
4. Keep the replacement inside the file. Do not "fix" a beginner receive by importing a package this module does not use.

After a change, confirm three things. The channel the test receives on was created with `make`. `main` or the test is blocked on a receive until the value arrives. A `range` that is supposed to end has a single `close` from the owner.

---

<a id="level-map"></a>
## Level map

| File | Level | Topics from [module 1](../../../module-1/README.md) |
| --- | --- | --- |
| [01-beginner](01-beginner.md) | beginner | what `go` does; `main` receives or the process can exit first; `make` versus `nil`; an unbuffered send and receive meet |
| [02-junior](02-junior.md) | junior | buffered versus unbuffered; capacity is the design; a full buffer blocks; direction in the type |
| [03-junior-to-medior](03-junior-to-medior.md) | junior to intermediate | `range`; `close` ends the stream; zero is data; the `ok` result |
| [04-medior](04-medior.md) | intermediate | one closer; two senders; `close` wakes every receiver; a second `close` panics; `close` on a `nil` channel panics; `close` does not drain and does not kill a goroutine |
| [05-medior-to-senior](05-medior-to-senior.md) | intermediate to senior | leaving `range` early blocks the sender; a stage does not close a channel it was given; direction in the API |
| [06-senior](06-senior.md) | senior | deadlock versus leak; send on a closed channel panics; happens-before; `Sleep` is not an edge; scheduling is not deterministic; the stack size is not a contract |
| [07-senior-plus](07-senior-plus.md) | senior+ | the limit of a channel inside one process |

Where a check already exists, the rule points at [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/).

---

<a id="what-a-rule-must-not-say"></a>
## What a rule must not say

A correct snippet in this folder does not import `select`, `WaitGroup`, a mutex, or `errgroup` as the repair. Senior+ may say a channel does not become those tools. The repair stays on channel code from [module 1](../../../module-1/README.md).

| "Fix" | What is still true |
| --- | --- |
| A longer `Sleep` | the caller waited for the clock |
| `make(chan T, 1_000_000)` | the queue moved into memory; send `1_000_001` still blocks |
| `close` in every sender | a second `close` panics |
| `close` on the consumer's input | the next send panics, and the stage closed a channel it was given |
| Turn `-race` off | a shared write beside the channel is still a race |
| Call the channel exactly-once | a second send is a second value, inside one process |

In review, open the file for the level the change actually uses. One change, one level.

---

<a id="how-this-track-relates-to-the-others"></a>
## How this track relates to the others

| Track | Role |
| --- | --- |
| [Interview](../../01-interview-questions/module-1/README.md) | say the rule before you open the snippet |
| [Exercises](../../03-exercises/module-1/README.md) | write the correct shape yourself |
| [Case studies](../../04-case-studies/module-1/README.md) | one incident where the wrong snippet shipped |

The map matches the interview ladder, and it is still `docs/module-1` at every filename. Read the [lesson](../../../module-1/README.md), then the interview file, then this file, then the exercise, then the case study.
