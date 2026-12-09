# Exercises — level map

> **Track:** `extras/03-exercises`
>
> **Folder:** `module-1` (a seniority ladder for course module 1)
>
> **Rule:** use only what [module 1](../../../module-1/README.md) teaches. Wherever the code is concurrent, the solution has to pass `go test -race`

---

## Contents

- [Why this track exists](#why-this-track-exists)
- [How to read the levels](#how-to-read-the-levels)
- [Level map](#level-map)
- [What done must not mean](#what-done-must-not-mean)
- [How this track relates to the others](#how-this-track-relates-to-the-others)

---

This directory practices [docs/module-1](../../../module-1/README.md). Every file covers the same topics at a harder level: goroutines, channels, `nil` versus `make`, unbuffered and buffered channels, direction, `range`, `close`, and ownership. The number in the filename is the level, from beginner to senior+.

---

<a id="why-this-track-exists"></a>
## Why this track exists

These exercises are short practice beside the lessons. They do not replace the exercises at the end of module 1. Each file has exercises A through F and a checklist. Each exercise has a **Done when** line you can fail, a **Hint**, and a collapsed **Solution**. Try the exercise first, then read the hint, and open the solution last. Every solution compiles, runs, and passes `go test -race` with Go 1.27.

The reference package for this module is [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/). `Generate` closes its output. `Double` closes only its output. Zero is data. One `close` wakes every waiter. Run its tests from the `golang/go-concurrency` directory:

```bash
go test -race ./examples/module-1/pipeline
```

Write your own answers in a scratch module first.

---

<a id="how-to-read-the-levels"></a>
## How to read the levels

1. Read [module 1](../../../module-1/README.md).
2. Make a scratch module with `go mod init scratch` in an empty directory. It does not have to live in this repository.
3. Write each answer as a `_test.go` file, meet every **Done when** line, then the checklist.
4. Compare with `examples/module-1/pipeline` where that package tests the same topic.

A test in this folder looks like this. The wait is a channel receive, not `time.Sleep`:

```go
// first_test.go
package scratch

import "testing"

func TestReceiveWaits(t *testing.T) {
	ch := make(chan string)
	go func() { ch <- "ready" }()
	if got := <-ch; got != "ready" { // the receive is the wait
		t.Fatalf("got %q, want %q", got, "ready")
	}
}
```

Run `go test -race -timeout 5s` in the scratch module. A test that is missing a partner or a `close` does not print the deadlock error. It hangs until the timeout, then fails with `panic: test timed out after 5s` and a stack dump that shows where each goroutine is blocked. The hang is the signal. Do not hide it with `Sleep`.

| File | Time |
| --- | --- |
| 01-beginner | about 45 minutes |
| 02-junior | about 60 minutes |
| 03-junior-to-medior | about 60 minutes |
| 04-medior | about 60 minutes |
| 05-medior-to-senior | about 75 minutes |
| 06-senior | about 90 minutes |
| 07-senior-plus | about 2 hours |

---

<a id="level-map"></a>
## Level map

| File | Level | Topics from [module 1](../../../module-1/README.md) |
| --- | --- | --- |
| [01-beginner](01-beginner.md) | beginner | what `go` does; `main` receives or the process can exit first; `make` versus `nil`; an unbuffered send and receive meet |
| [02-junior](02-junior.md) | junior | buffered versus unbuffered; capacity is the design; a full buffer blocks; direction in the type |
| [03-junior-to-medior](03-junior-to-medior.md) | junior to intermediate | `range`; `close` ends the stream; zero is data; the `ok` result |
| [04-medior](04-medior.md) | intermediate | one closer; two senders; `close` wakes every receiver; a second `close` panics; `close` on a `nil` channel panics; `close` does not drain and does not stop a goroutine |
| [05-medior-to-senior](05-medior-to-senior.md) | intermediate to senior | leaving `range` early blocks the sender; a stage does not close a channel it was given; direction in the API; merging two sorted streams |
| [06-senior](06-senior.md) | senior | deadlock versus leak; send on a closed channel panics; happens-before; proving a race with `-race`; proving a leak with a goroutine count |
| [07-senior-plus](07-senior-plus.md) | senior+ | the limit of a channel inside one process; measuring capacity; a capstone pipeline with N producers and one closer |

The filenames use "medior", a common word in European job ads for the intermediate level. The text says "intermediate".

Interview map: [../../01-interview-questions/module-1/README.md](../../01-interview-questions/module-1/README.md).

Work beginner before junior, and keep going in filename order. All seven are still module 1. Do not do them in one sitting.

---

<a id="what-done-must-not-mean"></a>
## What done must not mean

A program that compiles is not done. It is also not done when the only evidence is one lucky run.

- `Sleep` is not the wait.
- A `nil` channel is not a finished stream and not an empty buffer.
- `select`, `WaitGroup`, a mutex, and `errgroup` are not the solution in this folder. They come in later modules.
- Stopping a `range` on `v == 0` is not the end of an `int` stream.
- A second `close`, or `close` on a channel the stage was given, is not ownership.
- A green run beside a live extra goroutine does not prove a missing `close` is gone. The senior file separates that leak from the deadlock error.

---

<a id="how-this-track-relates-to-the-others"></a>
## How this track relates to the others

| Track | Role |
| --- | --- |
| [Interview](../../01-interview-questions/module-1/README.md) | explain the topic before you code it |
| [Best practices](../../02-best-practices/module-1/README.md) | compare a wrong snippet with the correct one |
| [Case studies](../../04-case-studies/module-1/README.md) | one incident at the same level |

Read the [lesson](../../../module-1/README.md) first. Then the interview file, the best-practices file, this exercise, and the case study with the same filename.
