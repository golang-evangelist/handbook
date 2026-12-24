# Case study — Junior: the poll that occupied a processor

> **Level:** junior · **Module:** 2
>
> **Scenario:** an empty `default` loop spins while a job channel stays quiet
>
> **Tools in scope:** `default`, a nil case, `select{}`. Lesson: [02-select-default.md](../../../module-2/02-select-default.md)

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

A readiness helper is supposed to wait until a job arrives on `ch` or until `done` is closed. The author put an empty `default` in the loop so the helper would "keep checking." Nothing sends, and nothing closes `done`. The process is a small command, so this loop is the whole program. You are asked to name what it does before anyone reaches for a sleep inside `default`.

---

<a id="symptom"></a>
# Symptom

One core sits near 100%. The job does not arrive sooner. The runtime does not print `fatal error: all goroutines are asleep - deadlock!`, because the goroutine is never asleep. It stays runnable, and the tight loop keeps a processor slot (a P in the Go scheduler) busy. A nil channel left in a third case changes nothing: a nil case never fires, so it is not an exit either. Replacing the loop with `select{}` does the opposite of a poll. That statement blocks forever, and a lone `main` then does print the deadlock line.

---

<a id="reproduction"></a>
# Reproduction

```go
package main

import "fmt"

func main() {
	ch := make(chan int)
	done := make(chan struct{})
	var spins int
	for spins < 1_000_000 {
		select {
		case <-ch:
			return
		case <-done:
			return
		default:
			spins++
		}
	}
	fmt.Println("spins", spins)
}
```

The program prints `spins 1000000` and exits with status 0. The bound is only there so a demo can exit. Delete the bound and the loop runs until the process is killed. `ch` and `done` are real channels; neither ever becomes ready. `default` runs, `spins` grows, and the next `select` starts at once.

```go
select {} // different program: blocks, deadlock line in main
```

---

<a id="wrong-design"></a>
# Wrong design

`default` was read as a short wait. It is a poll. An empty body means "try again" with no park in between. `time.Sleep` inside `default` lowers the heat and still does not wait on `ch`. Sleep is not synchronization. There is no happens-before edge with a send this program never performs.

A nil `done` would not help. The nil case never fires, and `default` would still spin whenever `ch` is empty. `select{}` is not a calmer version of the same loop. It has no case, so it blocks forever.

---

<a id="correct-design"></a>
# Correct design

Delete `default`. The `select` parks until `ch` or `done` is ready. With neither ever ready, and with only `main` blocked, the honest result is the deadlock line. That is the signal that no event is coming. In the real helper, the producer sends or closes `done`, and this statement wakes for that.

```go
select {
case v := <-ch:
	handle(v)
case <-done:
	return
}
```

No sleep. No empty `default`. A `default` that remains has to be a real poll whose skipped value is an acceptable loss, and this helper's job is to wait. If the helper also needs a time limit, add a timer case, `case <-time.After(d)`, as lesson 02 shows. A timer case parks like the other cases; `default` never waits.

---

<a id="what-to-measure"></a>
# What to measure

On the bounded spin, confirm that it prints `spins 1000000` and returns without the deadlock message. That is the evidence that the goroutine stayed runnable. Then run the `select` with no `default` and no sender with plain `go run` (`timeout 10 go run .` is a safe wrapper): it prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`. Do not expect that message elsewhere: a `-race` build of the same program hangs, and inside `go test` it hangs until `panic: test timed out after ...`. Time the bounded spin if you want a cost; the iteration count already shows that the loop never parked. Do not put `time.Sleep` in `default` and call the cooler profile a fix.

---

<a id="checklist"></a>
# Checklist

- [ ] Named "occupies a P" before looking at a CPU graph
- [ ] The bounded spin exits without the deadlock line
- [ ] The blocking `select` prints the deadlock line when nothing is sent
- [ ] No `Sleep` left in `default`, and `select{}` was not used as the pause
