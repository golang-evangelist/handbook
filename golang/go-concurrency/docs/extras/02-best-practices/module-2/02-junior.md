# Best practices — Junior

> **Level:** junior · **Module:** 2 · **Tools:** `default`, a nil case, `select{}`
>
> Lesson: [`default` in `select`](../../../module-2/02-select-default.md). `default` is a poll, not a wait. A tight loop occupies a P. A nil case never fires. `select{}` blocks forever.

Predict the wrong snippet first. A spin stays runnable. An empty `select` in `main` prints the deadlock line. Sleep inside `default` is still a poll.

---

# Contents

- [Use default only for a real poll](#use-default-only-for-a-real-poll)
- [Delete an empty default loop](#delete-an-empty-default-loop)
- [Keep an accidental nil out of a case](#keep-an-accidental-nil-out-of-a-case)
- [Do not use an empty select as a pause](#do-not-use-an-empty-select-as-a-pause)
- [Treat a default send as a dropped value](#treat-a-default-send-as-a-dropped-value)
- [Do not sleep inside default and call it a wait](#do-not-sleep-inside-default-and-call-it-a-wait)

---

<a id="use-default-only-for-a-real-poll"></a>
# Use default only for a real poll

`default` runs immediately when no channel case is ready. Use it when skipping the value is the contract. A wait deletes `default`. If the wait needs a time limit, add a timer case such as `case <-time.After(d)` (lesson 02). A timer case still waits; `default` does not.

Wrong:

```go
select {
case v := <-ch:
	handle(v)
default:
	// hoped this would wait a moment
}
```

Correct:

```go
select {
case v := <-ch:
	handle(v)
case <-done:
	return
}
```

---

<a id="delete-an-empty-default-loop"></a>
# Delete an empty default loop

The empty `default` keeps the goroutine runnable, so it holds a processor slot (a P in the Go scheduler) and spins. The receive does not arrive sooner, and the runtime's deadlock check stays quiet because the goroutine is never asleep.

Wrong:

```go
for {
	select {
	case v := <-ch:
		handle(v)
		return
	default:
	}
}
```

Correct:

```go
select {
case v := <-ch:
	handle(v)
}
```

---

<a id="keep-an-accidental-nil-out-of-a-case"></a>
# Keep an accidental nil out of a case

A nil case never fires. `var jobs chan int` is nil until `make`, so its case is switched off even though nobody meant that. Assign `nil` only when you want to turn a case off, as the fan-in lesson does with `ch = nil` after a channel closes.

Wrong:

```go
var jobs chan int // never made: nil
other := make(chan int, 1)
other <- 1
select {
case v := <-jobs: // nil case: it can never fire
	fmt.Println("job", v)
case v := <-other:
	fmt.Println("other", v)
}
```

Correct:

```go
jobs := make(chan int, 1)
jobs <- 7
other := make(chan int, 1)
other <- 1
select {
case v := <-jobs: // a real channel: this case can run
	fmt.Println("job", v)
case v := <-other:
	fmt.Println("other", v)
}
```
---

<a id="do-not-use-an-empty-select-as-a-pause"></a>
# Do not use an empty select as a pause

`select{}` blocks forever. In `main`, with nothing else running, the runtime prints `fatal error: all goroutines are asleep - deadlock!`. `select { default: }` returns immediately. They are different statements.

Wrong:

```go
select {} // not a timer and not a group wait
```

Correct:

```go
select {
case <-done:
	return
case v := <-ch:
	handle(v)
}
```

---

<a id="treat-a-default-send-as-a-dropped-value"></a>
# Treat a default send as a dropped value

No receiver and a capacity of 0 means the send is not ready. `default` runs. The value was not sent.

Wrong:

```go
select {
case ch <- event:
default:
}
logSent(event) // runs even when default took the statement
```

Correct:

```go
select {
case ch <- event:
	logSent(event)
default:
	logDropped(event)
}
```

---

<a id="do-not-sleep-inside-default-and-call-it-a-wait"></a>
# Do not sleep inside default and call it a wait

The sleep spaces out the polls. It does not park on the channel. Sleep is not synchronization.

Wrong:

```go
for {
	select {
	case v := <-ch:
		handle(v)
		return
	default:
		time.Sleep(time.Millisecond)
	}
}
```

Correct:

```go
select {
case v := <-ch:
	handle(v)
}
```
