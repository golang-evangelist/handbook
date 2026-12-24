# Best practices — Intermediate to senior

> **Level:** intermediate to senior · **Module:** 2 · **Tools:** pipeline stages, a `done` channel
>
> Lesson: [pipelines](../../../module-2/05-pipelines.md). A stage closes only its own output. `examples/module-1/pipeline` is the plain chain (`Generate`, `Double`, `Sum`). `examples/module-2/pipeline` is the same idea with `done` threaded through `Gen` and `Square`, so a consumer can stop early.

Predict the wrong snippet first. Each rule below is about a different part of a stage: what it closes, what its signature allows, when it starts, how it stops, how it reports a failure, and the order of its last send and its close.

---

# Contents

- [Close the channel the stage created](#close-the-channel-the-stage-created)
- [Use directional channel types in the signature](#use-directional-channel-types-in-the-signature)
- [Start the stage goroutine and return the channel at once](#start-the-stage-goroutine-and-return-the-channel-at-once)
- [Thread done through every stage for an early exit](#thread-done-through-every-stage-for-an-early-exit)
- [Send a failure down the stream as a value](#send-a-failure-down-the-stream-as-a-value)
- [Finish the send before closing the output](#finish-the-send-before-closing-the-output)

---

<a id="close-the-channel-the-stage-created"></a>
# Close the channel the stage created

`range` over the input ends because the previous stage closed it. The stage then closes `out`. It does not close `in`: that second close panics with `close of closed channel`, or, if it happens early, the previous stage's next send panics with `send on closed channel`.

Wrong:

```go
go func() {
	defer close(in) // in belongs to the previous stage
	defer close(out)
	for v := range in {
		out <- v * v
	}
}()
```

Correct:

```go
go func() {
	defer close(out)
	for v := range in {
		out <- v * v
	}
}()
```

---

<a id="use-directional-channel-types-in-the-signature"></a>
# Use directional channel types in the signature

Take the input as `<-chan int` and return `<-chan int`. Then `close(in)` does not compile inside the stage, and the caller cannot send on or close the stage's output. A bidirectional `chan int` in either position removes that check.

Wrong:

```go
func Double(in chan int) chan int // the stage may close in; the caller may close out
```

Correct:

```go
func Double(in <-chan int) <-chan int // receive-only in, receive-only out
```

---

<a id="start-the-stage-goroutine-and-return-the-channel-at-once"></a>
# Start the stage goroutine and return the channel at once

A stage returns its output first and does the work in a goroutine. A stage that sends in its own body blocks on the first unbuffered send, because the caller does not have the channel yet. With nothing else runnable, `go run` prints `fatal error: all goroutines are asleep - deadlock!`.

Wrong:

```go
func Double(in <-chan int) <-chan int {
	out := make(chan int)
	defer close(out)
	for v := range in {
		out <- v * 2 // blocks: nobody can receive from out yet
	}
	return out
}
```

Correct:

```go
func Double(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			out <- v * 2
		}
	}()
	return out
}
```

---

<a id="thread-done-through-every-stage-for-an-early-exit"></a>
# Thread done through every stage for an early exit

A consumer that stops reading leaves every upstream stage blocked on its next send. Pass a `done` channel to each stage, send with `select` on `done`, and close `done` when the consumer leaves. `examples/module-2/pipeline` does this, and `TestEarlyExitDoesNotLeakStages` checks it.

Wrong:

```go
out := pipeline.Double(pipeline.Generate(1000)) // module-1 stages: no done
first := <-out
return first // Generate and Double stay blocked on their next send
```

Correct:

```go
done := make(chan struct{})
defer close(done) // every stage selects on done and returns
out := pipeline.Square(done, pipeline.Gen(done, nums...)) // module-2 stages
first := <-out
return first
```

---

<a id="send-a-failure-down-the-stream-as-a-value"></a>
# Send a failure down the stream as a value

A stage that hits a bad input should not panic, and it should not drop the input without a trace. Send a result that carries the error, and let the consumer decide whether to skip it or stop by closing `done`.

Wrong:

```go
func parse(in <-chan string, out chan<- int) {
	defer close(out)
	for s := range in {
		n, err := strconv.Atoi(s)
		if err != nil {
			continue // the failure disappears
		}
		out <- n
	}
}
```

Correct:

```go
type Result struct {
	N   int
	Err error
}

func parse(in <-chan string, out chan<- Result) {
	defer close(out)
	for s := range in {
		n, err := strconv.Atoi(s)
		out <- Result{N: n, Err: err} // the consumer sees every failure
	}
}
```

---

<a id="finish-the-send-before-closing-the-output"></a>
# Finish the send before closing the output

`close(out)` means no further send. A send after that close panics. Close from `defer` so it runs when the loop ends, after the last send.

Wrong:

```go
close(out)
out <- v // panic: send on closed channel
```

Correct:

```go
defer close(out)
for v := range in {
	out <- step(v)
}
```
