# Case study — Intermediate: two packers close the same crate

> **Level:** intermediate
>
> **Time:** about 20–30 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — one closer, two senders, `close` wakes every receiver, a second `close` panics, `close` on a `nil` channel panics, `close` does not drain and does not kill a goroutine
>
> **Scenario:** two packers each defer-close the crate channel, and shutdown also closes a lane that was never made
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. Completions are channel values. One goroutine closes.

`TestCloseWakesEveryWaiter` in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) checks that one `close` releases every receiver.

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

North and south each send one crate label on a shared channel. Both functions were copied from a single-producer helper, so both use `defer close`. A supervisor and a logger also wait on that channel, and the author expects the last label to be delivered to both. On shutdown an optional third lane, still `nil` when it is unused, is closed "to be tidy." Labels were sometimes sent into a buffer of two, and the code after `close` assumed the buffer was empty.

---

<a id="symptom"></a>
## Symptom

- Most runs look fine. In 2,000 plain runs of the reproduction on Go 1.27.3 (linux/amd64, 8 CPUs), 1,633 exited with status 0 and printed one label. 367 died with `panic: send on closed channel`, sometimes followed by a nested `panic: close of closed channel`. None started with `close of closed channel`. Expect a different ratio on your machine.
- The `-race` build exited with status 2 in 500 of 500 runs. In 493 it printed `WARNING: DATA RACE` (a `chansend` racing a `closechan`). In the other 7, the second `close` panicked with `close of closed channel` before the report was printed.
- Which packer appears on the stack changes between runs.
- One label may print before the panic. The other may not.
- A run that skips the third lane panics on `close` of a `nil` channel instead.
- After a buffered send, a label that was queued is missing from the log even though `close` returned.

---

<a id="reproduction"></a>
## Reproduction

```go
package main

import "fmt"

func pack(ch chan string, label string) {
	defer close(ch)
	ch <- label
}

func main() {
	ch := make(chan string)
	go pack(ch, "north")
	go pack(ch, "south")
	for label := range ch {
		fmt.Println(label)
	}
}
```

Both goroutines send, then both close. If both sends complete first, the second `close` panics. If one goroutine closes while the other has not sent yet, that send panics with `send on closed channel`. Scheduling decides which `pack` hits which, and whether `main` has printed one label yet. Neither panic is guaranteed: `main` leaves the `range` at the first `close` and often exits before the other goroutine reaches its send or its `close`. A clean run does not prove one owner. The panic is not a flaky label. It is two owners of `close`.

---

<a id="wrong-design"></a>
## Wrong design

Each packer knows that it has sent. Neither knows that the other has sent. `defer close` in both is a second `close` as soon as both return. `chan string` and even `chan<- string` still allow that call. The type does not count closers.

`close` wakes every receiver waiting for the end. It does not copy the last label to the supervisor and the logger. One send is one receive. Two waiters of the labels split the labels. `TestCloseWakesEveryWaiter` closes a `chan struct{}` once because the only information is the end, and three waiters all proceed.

`var extra chan string` followed by `close(extra)` panics. The lane was never made. `close` also does not drain a buffer: `make(chan string, 2)`, two sends, then `close`, and both strings are still queued until something receives them. `close` does not kill `pack`. The packer returns only after its own send.

---

<a id="correct-design"></a>
## Correct design

Each packer sends its label, then a completion. One goroutine receives two completions and closes once. `main` ranges the labels. Start the closer first so the completion sends have a receiver.

```go
ch := make(chan string)
done := make(chan struct{})
go func() {
	<-done
	<-done
	close(ch)
}()
go func() { ch <- "north"; done <- struct{}{} }()
go func() { ch <- "south"; done <- struct{}{} }()
for label := range ch {
	fmt.Println(label)
}
```

The label send happens before the completion send, so the closer cannot close under a later label. An unused lane stays unclosed while it is `nil`. A made lane is closed by this same single-closer rule. Queued labels are received after `close`, with `ok == true`, until `ok == false`.

---

<a id="what-to-measure"></a>
## What to measure

The fixed program prints both labels and returns, with no panic, across repeated runs. `go run -race` on the reproduction fails on every run, almost always with the race report; on the fix it reports nothing. That makes `-race` the regression check, because a clean plain run proves nothing here. The set of labels is `{north, south}`. Order is not asserted.

A separate test closes one `chan struct{}` and receives three completions, matching `TestCloseWakesEveryWaiter`. Another test sends two buffered labels, closes, and still receives both with `ok == true`. `close` of `var extra chan string` is asserted only inside `recover`. `go test -race ./examples/module-1/pipeline`, run from `golang/go-concurrency`, stays green.

---

<a id="checklist"></a>
## Checklist

- [ ] One goroutine closes the crate channel, once
- [ ] Both packers send a completion and do not close
- [ ] `close` on a `nil` channel is not on the shutdown path
- [ ] Buffered labels are received after `close`
- [ ] The end signal is not mistaken for a second copy of the last label

---

**Lessons:** [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/04-medior.md) · [Best practices](../../02-best-practices/module-1/04-medior.md) · [Exercises](../../03-exercises/module-1/04-medior.md)

**Levels:** ← [03 Junior to intermediate](03-junior-to-medior.md) · [Level map](README.md) · [05 Intermediate to senior](05-medior-to-senior.md) →
