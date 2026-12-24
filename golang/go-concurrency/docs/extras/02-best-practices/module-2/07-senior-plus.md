# Best practices — Senior+

> **Level:** senior+ · **Module:** 2 · **Tools:** backpressure and a `done` channel on the send
>
> Lesson: [module 2](../../../module-2/README.md), the backpressure and leak sections. A huge buffer hides the block. Leaving `range` early blocks the sender. `Add` after `Wait` has already observed zero starts a new wait. Do not import `context` as the required stop.

Predict the wrong snippet first. `close` does not kill a blocked sender. `time.Sleep` does not finish a leak. `errgroup` is not this module's tool.

---

# Contents

- [Keep the buffer small enough to see the block](#keep-the-buffer-small-enough-to-see-the-block)
- [Close done before leaving the receive loop](#close-done-before-leaving-the-receive-loop)
- [Stop the send with done](#stop-the-send-with-done)
- [Add before the Wait that should cover it](#add-before-the-wait-that-should-cover-it)
- [Apply backpressure with a blocking send](#apply-backpressure-with-a-blocking-send)
- [Join the goroutines before you count them](#join-the-goroutines-before-you-count-them)

---

<a id="keep-the-buffer-small-enough-to-see-the-block"></a>
# Keep the buffer small enough to see the block

A capacity of a million lets the producer return while the workers are behind. The next send after a full buffer still blocks. Choose a capacity you can justify. Zero makes a slow consumer stall the producer immediately.

Wrong:

```go
jobs := make(chan int, 1_000_000)
```

Correct:

```go
jobs := make(chan int)
```

---

<a id="close-done-before-leaving-the-receive-loop"></a>
# Close done before leaving the receive loop

`break` stops the consumer. It does not stop a worker blocked in `results <-`. Close `done` first, and give the worker a `done` case. Draining until the one closer shuts `results` is the other ending, when the stream is meant to finish.

Wrong:

```go
for v := range results {
	if enough(v) {
		break
	}
}
```

Correct:

```go
for v := range results {
	if enough(v) {
		close(done)
		break
	}
}
```

---

<a id="stop-the-send-with-done"></a>
# Stop the send with done

`close(jobs)` does not kill a worker already blocked on `results`. Closing `results` under that send panics. The worker `select`s on `done`. The producer's `jobs <- v` needs the same `select`, or the producer stays blocked once the workers have left. `context` comes in course module 3; this module stops with `done`.

Wrong:

```go
results <- v // blocks after the consumer has left
```

Correct:

```go
select {
case <-done:
	return
case results <- v:
}
```

---

<a id="add-before-the-wait-that-should-cover-it"></a>
# Add before the Wait that should cover it

`Wait` on a zero counter returns. `Add` after that return starts a new wait. The next `Wait` is the one that covers the new goroutine. Call `Add` before `go`.

Wrong:

```go
wg.Wait()
wg.Add(1)
go func() {
	defer wg.Done()
	work()
}()
```

Correct:

```go
wg.Add(1)
go func() {
	defer wg.Done()
	work()
}()
wg.Wait()
```

---

<a id="apply-backpressure-with-a-blocking-send"></a>
# Apply backpressure with a blocking send

`default` around the send keeps the goroutine runnable and occupies a P. It does not stall the producer on a full channel. Drop the value only when dropping is the contract. Backpressure is the send with no `default`.

Wrong:

```go
for {
	select {
	case jobs <- v:
		return
	default:
	}
}
```

Correct:

```go
select {
case <-done:
	return
case jobs <- v:
}
```

---

<a id="join-the-goroutines-before-you-count-them"></a>
# Join the goroutines before you count them

A sleep in the test does not receive the blocked value and does not close `done`. A count taken right after `close(done)` is flaky too: the senders still need time to take the `done` case and return. Even right after `wg.Wait()`, a goroutine that has already called `Done` can still be on its way out and still be counted. Measured on Go 1.27.3: above the baseline in 0–2 of 2,000 tries without `-race`, and in about 50 of 2,000 with `-race`. So close `done`, join, and then poll the count until it returns to the baseline or a deadline passes.

Wrong:

```go
time.Sleep(time.Second)
if runtime.NumGoroutine() > baseline {
	t.Fatal("leak")
}
```

Correct:

```go
close(done)
wg.Wait() // every sender has taken <-done and called Done
deadline := time.Now().Add(time.Second)
for runtime.NumGoroutine() > baseline && time.Now().Before(deadline) {
	runtime.Gosched() // a goroutine that called Done may still be exiting
}
if n := runtime.NumGoroutine(); n > baseline {
	t.Fatalf("leak: %d goroutines, baseline %d", n, baseline)
}
```

The deadline only ends a failing test. It is not synchronization: a passing test leaves the loop as soon as the count is back.

The lessons do not cover `testing/synctest` (Go 1.25+), but it is the cleaner check. `synctest.Test` runs the function in an isolated "bubble" and waits for every goroutine started inside it. If any goroutine is still blocked when the function returns, the test fails with `deadlock: main bubble goroutine has exited but blocked goroutines remain`:

```go
synctest.Test(t, func(t *testing.T) {
	a := make(chan int)
	b := make(chan int)
	done := make(chan struct{})
	out := fanin.Merge(done, a, b)
	close(done)
	for range out { // drains until Merge has closed out
	}
})
```

The tests in `examples/module-2/fanin` and `examples/module-2/pipeline` use this form.
