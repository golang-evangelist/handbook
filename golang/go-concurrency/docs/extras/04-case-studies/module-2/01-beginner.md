# Case study — Beginner: the first case is not the winner

> **Level:** beginner · **Module:** 2
>
> **Scenario:** both receives are ready, and the case written first is treated as the winner
>
> **Tools in scope:** `select` with no `default`. Lesson: [01-select.md](../../../module-2/01-select.md)

---

# Contents

- [Context](#context)
- [Symptom](#symptom)
- [Reproduction](#reproduction)
- [Wrong design](#wrong-design)
- [Correct design](#correct-design)
- [What to measure](#what-to-measure)
- [Checklist](#checklist)

---

<a id="context"></a>
# Context

A status page reads an alerts channel and a metrics channel. Both are buffers of one, and both already hold a value when the handler runs. The author lists the alerts receive first and writes a comment that an alert therefore wins whenever both are ready. The page is supposed to record whichever case ran, and it is supposed to be correct for either result. You are asked to say what one `select` does before anyone treats a single print as the rule.

---

<a id="symptom"></a>
# Symptom

Some runs print `alerts`. Some print `metrics`. There is no panic and no deadlock line. The log line the runbook promised, "alerts always, because it is first," fails on the runs that print `metrics`. One green run that printed `alerts` is how the comment survived review. The other buffered value is still sitting in its channel after the statement. The handler never looked.

An earlier version received from alerts with a plain `<-` and only then from metrics. That version waited on alerts even when metrics was the channel that already held a value. With nothing left to send on alerts, `main` blocked and the runtime printed `fatal error: all goroutines are asleep - deadlock!`. The `select` fixed that wait. It did not add priority.

---

<a id="reproduction"></a>
# Reproduction

```go
package main

import "fmt"

func main() {
	alerts := make(chan string, 1)
	metrics := make(chan string, 1)
	alerts <- "disk"
	metrics <- "cpu"

	select {
	case <-alerts:
		fmt.Println("alerts")
	case <-metrics:
		fmt.Println("metrics")
	}
	fmt.Println("left", len(alerts)+len(metrics))
}
```

Run it in a loop of a few hundred iterations. Both labels appear. `left 1` prints every time. Swap the two cases and both labels still appear. `time.Sleep` before the `select` does not change the split: both values were ready before the sleep.

---

<a id="wrong-design"></a>
# Wrong design

The comment treats `select` as `switch`. Source order is not a priority, there is no `fallthrough`, and one statement runs one case. Moving `alerts` to the top of the file is the same program. Sleep is not synchronization, so a delay does not elect a case.

The plain two-receive program is a different bug. It waits on the first expression even when the second channel is ready. That is why the `select` belongs here. Adding `default` would turn the wait into a poll, which is the next cut of this module. This incident stops at the choice among ready cases.

---

<a id="correct-design"></a>
# Correct design

Keep the `select`. Handle both outcomes. The value that was not taken stays buffered for a later receive. If the product cannot accept a metrics tick while an alert is also buffered, this statement does not encode that rule, and case order will not start encoding it.

```go
select {
case <-alerts:
	fmt.Println("alerts")
case <-metrics:
	fmt.Println("metrics")
}
fmt.Println("left", len(alerts)+len(metrics))
```

No `default` at this level. No sleep. The prediction you write down before a single run is: one label, either one, and one value left.

---

<a id="what-to-measure"></a>
# What to measure

Count the two labels over at least 200 runs. A split that includes both labels falsifies "the first case always wins." Record `len` after one `select` and expect `1` when both buffers started full. Run the two-receive form once, under a timeout, and expect the deadlock line when alerts has no sender. Do not use `time.Sleep` as the measurement.

---

<a id="checklist"></a>
# Checklist

- [ ] Named "either label" before the first run
- [ ] Both labels showed up across runs, including after a swap of the cases
- [ ] `left 1` after one `select`
- [ ] No `default`, no `Sleep`, no second tool brought in to invent priority
