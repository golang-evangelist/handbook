# Case study — Junior: the third barcode does not fit

> **Level:** junior
>
> **Time:** about 20–30 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — buffered versus unbuffered, capacity is the design, a full buffer blocks, direction in the type
>
> **Scenario:** a scanner buffer of two accepts two scans, and the third send in `main` never starts the recorder
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. Receive a known count. This level does not close the stream.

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

A barcode scanner sends SKU strings to a recorder. The author picked `make(chan string, 2)` and wrote "burst of two" with no sentence for the third scan. The recorder goroutine is started after the three sends, on the theory that a buffer does not block. The recorder's parameter is `chan string`, so a later edit sends `"ack"` back on the same channel.

---

<a id="symptom"></a>
## Symptom

- Two scans are accepted, then the program stops at once with `fatal error: all goroutines are asleep - deadlock!` and exit status 2.
- The recorder goroutine's `go` line is never reached.
- There is no output.
- Raising the capacity to a large number makes three scans "work" and leaves the next burst for a later outage.

---

<a id="reproduction"></a>
## Reproduction

```go
package main

import "fmt"

func main() {
	skus := make(chan string, 2)
	skus <- "4011"
	skus <- "4131"
	skus <- "4225" // full; the recorder is the next statement
	go func() {
		for i := 0; i < 3; i++ {
			fmt.Println(<-skus)
		}
	}()
}
```

Capacity is 2. The first two sends return with no receiver. The third send blocks inside `main`. The `go` statement that would receive is not running. Every goroutine is asleep, and a plain run prints `fatal error: all goroutines are asleep - deadlock!` and exits with status 2.

---

<a id="wrong-design"></a>
## Wrong design

The capacity was a guess that "channels do not block." A full buffer blocks. Send `n+1` waits for a receive to free a slot. Putting that send in `main` before the receiver exists means the receiver never starts.

`len(skus) < cap(skus)` before the third send does not reserve the slot. It is also the wrong question here: the slot is already gone, and the check still would not start the recorder.

The recorder takes `chan string` and can send `"ack"`, which occupies a slot a scan needed. Direction was left at the wide type, so the compiler accepts that send. The buffer is still one queue. The ack is not a second channel.

---

<a id="correct-design"></a>
## Correct design

Start the recorder before the scans that can fill the buffer. Name `n` as two SKUs that may sit, and name the third send as a wait until `record` receives. Give `record` a `<-chan string` so it cannot send an ack on the scan queue.

```go
func record(skus <-chan string, done chan<- struct{}) {
	for i := 0; i < 3; i++ {
		fmt.Println(<-skus)
	}
	done <- struct{}{} // one completion value; no close at this level
}

func main() {
	// n == 2. The third send blocks until record receives.
	skus := make(chan string, 2)
	done := make(chan struct{})
	go record(skus, done)
	skus <- "4011"
	skus <- "4131"
	skus <- "4225"
	<-done // main waits until record has received all three, so no print is lost
}
```

The first two sends may still complete before `record` runs. The third send waits only while the buffer is full, and `record` is already a live receiver. An unbuffered channel would also be a valid design if every scan must meet the recorder before the scanner continues. That is a different sentence for `n`, and it is capacity zero.

---

<a id="what-to-measure"></a>
## What to measure

Run the reproduction with plain `go run` and keep the deadlock error. After the fix, a test receives the three SKUs and compares the set. Repeat it. The set does not depend on a sleep.

The comment next to `make` states `n` and send `n+1`. A review fails the change if the capacity grows without that sentence changing. `record` does not compile if a send is added. `go test -race` on the test is clean.

---

<a id="checklist"></a>
## Checklist

- [ ] Capacity 2 is written down as two queued scans, and the third send is a wait
- [ ] The receiver is running before a send that would block `main`
- [ ] The recorder's parameter is `<-chan string`
- [ ] No `len` check is used as a reservation
- [ ] A huge capacity is not the repair, and no later package is imported to drain the scanner

---

**Lessons:** [04 — Buffered channels](../../../module-1/04-buffered-channels.md) · [05 — Channel directions](../../../module-1/05-channel-directions.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/02-junior.md) · [Best practices](../../02-best-practices/module-1/02-junior.md) · [Exercises](../../03-exercises/module-1/02-junior.md)

**Levels:** ← [01 Beginner](01-beginner.md) · [Level map](README.md) · [03 Junior to intermediate](03-junior-to-medior.md) →
