# Case study — Beginner: the receipt channel was never made

> **Level:** beginner
>
> **Time:** about 20–30 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — what `go` does, `main` receives, `make` versus `nil`, an unbuffered send and receive meet
>
> **Scenario:** a receipt total is sent on a channel the caller declared and never made
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`, and a close protocol. The caller receives.

---

## Contents

- [Context](#context)
- [Symptom](#symptom)
- [Reproduction](#reproduction)
- [Wrong design](#wrong-design)
- [Correct design](#correct-design)
- [What to measure](#what-to-measure)
- [Checklist](#checklist)

---

<a id="context"></a>
## Context

A counter CLI prints one line, `total 12.40`, from a goroutine that formats the basket. `main` is supposed to receive that line and print it. The author declared `var line chan string` and thought the declaration was an empty channel waiting for a value.

The formatter and `main` both reach the channel. Neither can complete. A coworker then deletes the receive so the process will "stop hanging."

---

<a id="symptom"></a>
## Symptom

- The first version prints no total. It stops at once with `fatal error: all goroutines are asleep - deadlock!` and exit status 2.
- There is no formatted total, because the send and the receive never meet.
- After the receive is deleted, the process returns at once. `main` was the only printer, so the total is gone with it. A print moved into the goroutine shows up only on runs where that goroutine is scheduled before the process exits.

---

<a id="reproduction"></a>
## Reproduction

```go
package main

import "fmt"

func main() {
	var line chan string
	go func() {
		line <- "total 12.40"
	}()
	fmt.Println(<-line)
}
```

`line` is `nil`. The send blocks forever. The receive blocks forever. `main` is one of those two goroutines, and the formatter is the other. Nothing else can run, so a plain run prints `fatal error: all goroutines are asleep - deadlock!` and exits with status 2. Built with `-race`, the same program hangs instead of printing the error.

---

<a id="wrong-design"></a>
## Wrong design

The declaration was treated as `make`. A `nil` channel has no rendezvous. Send and receive on it do not queue a value. They wait.

Deleting the receive removes the deadlock and also removes the only reason the process stays up. `go` does not wait for the formatter. When `main` returns, the process can exit before that goroutine runs. Moving the print into the goroutine does not create a receive. The line appears only when the scheduler runs the goroutine before exit.

```go
func main() {
	var line chan string
	go func() {
		fmt.Println("total 12.40")
		line <- "total 12.40"
	}()
}
```

A `time.Sleep` in `main` waits for the clock. The channel is still `nil`, and `main` still has not received the string.

---

<a id="correct-design"></a>
## Correct design

`make` allocates the unbuffered channel. The formatter sends. `main` receives, prints the value it received, and only then returns.

```go
func main() {
	line := make(chan string)
	go func() {
		line <- "total 12.40"
	}()
	fmt.Println(<-line)
}
```

The send and the receive are in different goroutines, so they can meet. The value `main` prints is the value it received. A shared `var total string` written by the formatter is not this handoff.

---

<a id="what-to-measure"></a>
## What to measure

Run the reproduction with plain `go run` (no `-race`) and keep the deadlock error as the record of the bug. After the fix, run the program ten times and require `total 12.40` on every run. A single lucky print is not the measurement.

Search the package for `time.Sleep`. The count is zero. Search for `var line chan` used as the receipt channel. The count is zero. The test receives the string and compares it. `go test -race` on that test is clean.

---

<a id="checklist"></a>
## Checklist

- [ ] The channel in the running program comes from `make`
- [ ] `main` receives the total before it returns
- [ ] The send and the receive are not the same goroutine on an unbuffered channel
- [ ] No `Sleep` stands in for that receive
- [ ] The answer does not import another package to wait for the formatter

---

**Lessons:** [01 — Goroutines](../../../module-1/01-goroutines.md) · [02 — Channels](../../../module-1/02-channels.md) · [03 — Unbuffered channels](../../../module-1/03-unbuffered-channels.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/01-beginner.md) · [Best practices](../../02-best-practices/module-1/01-beginner.md) · [Exercises](../../03-exercises/module-1/01-beginner.md)

**Levels:** [Level map](README.md) · [02 Junior](02-junior.md) →
