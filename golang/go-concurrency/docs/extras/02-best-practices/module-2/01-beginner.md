# Best practices — Beginner

> **Level:** beginner · **Module:** 2 · **Tools:** `select` with no `default`
>
> Lesson: [`select`](../../../module-2/01-select.md). One case runs. Several ready cases are pseudo-random. Source order is not priority.

Predict the wrong snippet first. The outcome is one printed case, or the deadlock line when `main` waits and nothing is ready. `time.Sleep` does not choose a case.

---

# Contents

- [Wait with select when either receive may be first](#wait-with-select-when-either-receive-may-be-first)
- [Leave case order out of the business rule](#leave-case-order-out-of-the-business-rule)
- [Expect one case from one select](#expect-one-case-from-one-select)
- [Leave default out at this level](#leave-default-out-at-this-level)
- [Delete sleep in front of select](#delete-sleep-in-front-of-select)
- [Do not spell select as two receives](#do-not-spell-select-as-two-receives)

---

<a id="wait-with-select-when-either-receive-may-be-first"></a>
# Wait with select when either receive may be first

`metrics` already holds a value. A receive on `alerts` first waits there anyway. `select` runs the ready case.

Wrong:

```go
fmt.Println(<-alerts) // blocks; "cpu" sits in metrics
fmt.Println(<-metrics)
```

Correct:

```go
select {
case v := <-alerts:
	fmt.Println(v)
case v := <-metrics:
	fmt.Println(v)
}
```

---

<a id="leave-case-order-out-of-the-business-rule"></a>
# Leave case order out of the business rule

Both buffers are full. The case written first has no priority. The program has to be correct whichever case runs, so each branch handles its own value and nothing checks which branch "should" have won.

Wrong:

```go
var got string
select {
case <-alerts:
	got = "alerts"
case <-metrics:
	got = "metrics"
}
if got != "alerts" {
	panic("expected source order") // fails on the runs that pick metrics
}
```

Correct:

```go
select {
case v := <-alerts:
	handleAlert(v)
case v := <-metrics:
	handleMetric(v)
}
// either branch is a valid outcome; the other value stays buffered
```
---

<a id="expect-one-case-from-one-select"></a>
# Expect one case from one select

One statement runs one case. The other buffered value is still there. Read it with another receive or another `select`.

Wrong:

```go
select {
case v := <-a:
	fmt.Println(v)
case v := <-b:
	fmt.Println(v)
}
// treats both buffers as drained
```

Correct:

```go
select {
case v := <-a:
	fmt.Println("one", v)
case v := <-b:
	fmt.Println("one", v)
}
fmt.Println("still buffered", len(a)+len(b)) // 1, when both started full
```

---

<a id="leave-default-out-at-this-level"></a>
# Leave default out at this level

This level waits. `default` returns immediately when no case is ready, and that is the next level. A wait for a value has no `default`.

Wrong:

```go
select {
case v := <-ch:
	fmt.Println(v)
default:
	fmt.Println("missing")
}
```

Correct:

```go
select {
case v := <-ch:
	fmt.Println(v)
}
```
---

<a id="delete-sleep-in-front-of-select"></a>
# Delete sleep in front of select

Both cases are already ready. A sleep does not make one of them the winner. Sleep is not synchronization.

Wrong:

```go
time.Sleep(time.Millisecond)
select {
case <-a:
	fmt.Println("A")
case <-b:
	fmt.Println("B")
}
```

Correct:

```go
select {
case <-a:
	fmt.Println("A")
case <-b:
	fmt.Println("B")
}
```

---

<a id="do-not-spell-select-as-two-receives"></a>
# Do not spell select as two receives

A fixed order blocks on the first channel even when the second receive is ready. With nothing to send on that first channel, `main` hits `fatal error: all goroutines are asleep - deadlock!`.

Wrong:

```go
fmt.Println(<-empty)
fmt.Println(<-ready)
```

Correct:

```go
select {
case v := <-empty:
	fmt.Println(v)
case v := <-ready:
	fmt.Println(v)
}
```
