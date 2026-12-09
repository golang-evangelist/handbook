# Case study — Senior: one missing close, two symptoms

> **Level:** senior
>
> **Time:** about 20–30 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — deadlock versus leak, send on a closed channel, happens-before, `Sleep`, scheduling, the stack size
>
> **Scenario:** a sampler returns without `close`. The small reproduction program stops with the deadlock error, the unit test hangs, and the admin server hides the same bug while the exporter leaks
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. The sampler closes. The exporter only receives.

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

A process samples one gauge and an exporter ranges that channel for as long as the process lives. In the small reproduction program, `main` is the exporter and nothing else runs. The unit test has the same shape inside a test function. In the binary, `main` serves an admin HTTP handler and the exporter is another goroutine. The sampler sends `1` and returns. Nobody closes.

Someone "stops" the exporter by closing from the exporter side. Someone else inserts a sleep and points at an initial stack of about 2 KiB to argue that a stuck exporter is cheap.

---

<a id="symptom"></a>
## Symptom

- The reproduction program, run with plain `go run`, prints `1` and then `fatal error: all goroutines are asleep - deadlock!` (exit status 2).
- The unit test does not print that error. It prints `1` and hangs until `panic: test timed out after 10m0s` (the default timeout), because the test framework's timer keeps the detector quiet. Built with `-race`, even the plain program hangs instead of printing the error.
- The binary prints `1`, keeps serving `GET /admin`, and never prints that line.
- Goroutine stacks from the live process still show the exporter blocked in `range`.
- The close-from-the-exporter patch panics in the sampler on its next send, once the sampler sends more than one value.
- A sleep makes one test run look finished and fails the next time the schedule slips.

---

<a id="reproduction"></a>
## Reproduction

The reproduction program, with nothing else running:

```go
package main

import "fmt"

func main() {
	ch := make(chan int)
	go func() {
		ch <- 1
	}()
	for v := range ch {
		fmt.Println(v)
	}
}
```

After `1` is printed, the sampler has returned, `main` is blocked in `range`, and no `close` is coming. A plain run prints `fatal error: all goroutines are asleep - deadlock!`. Run the same body inside a test, or build with `-race`, and it hangs instead.

The binary moves that `range` into a goroutine and blocks `main` in `http.ListenAndServe`. The server can still accept a connection, so the detector stays quiet. The exporter goroutine leaks. Same missing `close`.

---

<a id="wrong-design"></a>
## Wrong design

The team treated "no deadlock error" as "no stuck `range`." The detector speaks only when every goroutine is asleep. The admin server is still able to run, so the exporter's wait is silent.

Closing `ch` in the exporter makes the sampler's next `ch <- v` panic: send on a closed channel. Receives do not panic just because the channel is closed. The sender does.

`time.Sleep` before giving up on the test orders the test against the clock. It is not a happens-before edge with the sampler. A completed send happens-before the receive of that value. `close` happens-before a receive that sees the end. Source order of `go` is not that edge, and it is not a deterministic schedule.

The initial stack is on the order of 2 KiB (adaptive since Go 1.19), and it grows. That size is a runtime detail, not a contract. A leaked exporter is not a budget of `N` times 2 KiB.

---

<a id="correct-design"></a>
## Correct design

The sampler closes after its last send. The exporter only ranges. The test's `range` returns. In the binary the exporter's `range` returns too, while the server stays up.

```go
ch := make(chan int)
go func() {
	defer close(ch)
	ch <- 1
}()
for v := range ch {
	fmt.Println(v)
}
```

Put that same goroutine beside `ListenAndServe` when you need the long-lived shape. Do not close `ch` from the exporter. Do not read a field the sampler wrote until after the receive of the value, or until the receive that observes `close`. Those are the edges. The sleep is not.

---

<a id="what-to-measure"></a>
## What to measure

Keep the deadlock error from the old reproduction program (plain `go run`) as the record of the bug. Run the unit test with `go test -race -timeout 5s`: the old version fails with `panic: test timed out after 5s`, and the fixed version returns from `range` and passes.

For the server shape, record `runtime.NumGoroutine` after the sample has been received and the exporter should have returned. The exporter is gone. The accept loop is the goroutine you still expect. A send after `close` belongs in a `recover` test that expects a panic, not in the exporter.

Run the publish check with `-race`: write the field, send, receive, then read the field. No `Sleep` in that test.

---

<a id="checklist"></a>
## Checklist

- [ ] The sampler is the only closer, and it closes after the last send
- [ ] The write-up names the deadlock error for the old program and the timeout for the old test
- [ ] The server shape is described as a leak of the same missing `close`
- [ ] A send on the closed channel is a panic, not a shutdown path
- [ ] The stack size is not used to accept a blocked `range`

---

**Lessons:** [02 — Channels](../../../module-1/02-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md) · [08 — Summary and exercises](../../../module-1/08-module-1-summary-and-exercises.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/06-senior.md) · [Best practices](../../02-best-practices/module-1/06-senior.md) · [Exercises](../../03-exercises/module-1/06-senior.md)

**Levels:** ← [05 Intermediate to senior](05-medior-to-senior.md) · [Level map](README.md) · [07 Senior+](07-senior-plus.md) →
