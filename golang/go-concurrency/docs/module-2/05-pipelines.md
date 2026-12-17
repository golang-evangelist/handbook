# Pipelines

> **Module:** 2 — Coordination
>
> **Lesson:** 5/8
>
> **File:** `docs/module-2/05-pipelines.md`

---

# Contents

- [What is a pipeline?](#what-is-a-pipeline)
- [Why it exists](#why-it-exists)
- [The problem it solves](#the-problem-it-solves)
- [What a stage is](#what-a-stage-is)
- [How values move](#how-values-move)
- [A pipeline with one stage](#a-pipeline-with-one-stage)
- [A pipeline with several stages](#a-pipeline-with-several-stages)
- [Producer → stage → stage → consumer](#producer-stage-stage-consumer)
- [What the shape gives you](#what-the-shape-gives-you)
- [Tracing a run](#tracing-a-run)
- [Closing channels](#closing-channels)
- [More than one goroutine per stage](#more-than-one-goroutine-per-stage)
- [Pipelines and `sync.WaitGroup`](#pipelines-and-sync-waitgroup)
- [Backpressure](#backpressure)
- [Fan-out and pipelines](#fan-out-and-pipelines)
- [Fan-in and pipelines](#fan-in-and-pipelines)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

By the end of this lesson you should be able to explain what a pipeline is, what a stage is, and how values move through a chain of channels. You should know who closes which channel: a stage closes only the output it owns. You should be able to describe backpressure in that chain, and how a pipeline fits together with fan-out and fan-in without mixing up who owns each channel.

---

<a id="what-is-a-pipeline"></a>
# What is a pipeline?

A pipeline is a sequence of stages connected by channels. The output of one stage is the input of the next. Each stage does one job on the stream of values.

```text
input ──► stage A ──► stage B ──► stage C ──► output
```

It is not one giant `for` that runs every step inside a single goroutine. A small pipeline may stay sequential. In the concurrent form, the stages run at the same time, each on a different element of the stream.

---

<a id="why-it-exists"></a>
# Why it exists

The split is about responsibility: reading, transforming, filtering, writing. A single stage is easier to test, and you can replace one stage without touching the others. While stage B is still working on element 2, stage A can already send element 3.

Without a pipeline you often end up with one goroutine that does all of the work, or with a tangle of channels and no rule for who closes which one.

---

<a id="the-problem-it-solves"></a>
# The problem it solves

All in one loop:

```go
for _, x := range inputs {
	y := step1(x)
	z := step2(y)
	out(z)
}
```

That is a fine program while a serial model is enough. When `step1` and `step2` are allowed to overlap on different values of `x`, you need a boundary between the steps, which is a channel, and a rule for the end of the stream, which is `close`.

A pipeline is that structure: a shape for the stream, stages that overlap, and a definite end.

---

<a id="what-a-stage-is"></a>
# What a stage is

A stage is a function that does four things:

1. It reads from an input channel (`<-chan T`).
2. It transforms each value.
3. It sends on an output channel (`chan<- U`).
4. When the input runs out (`range` ends), it **closes its own output**.

```go
func square(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out) // this stage owns out
		for v := range in {
			out <- v * v
		}
	}()
	return out
}
```

The stage does not close `in`. That channel belongs to someone else.

---

<a id="how-values-move"></a>
# How values move

```text
v1 ──► [A] ──► a1 ──► [B] ──► b1 ──► consumer
v2 ──► [A] ──► a2 ──► [B] ──► b2 ──► ...
```

Values travel forward. Close does too. When A closes its output, B's `range` ends, B closes its own output, and the consumer stops.

Pressure travels backward. That pressure is backpressure. If the consumer stops reading, B blocks on send, and A blocks on the send into B.

---

<a id="a-pipeline-with-one-stage"></a>
# A pipeline with one stage

```go
func main() {
	gen := func(nums ...int) <-chan int {
		out := make(chan int)
		go func() {
			defer close(out)
			for _, n := range nums {
				out <- n
			}
		}()
		return out
	}

	out := square(gen(2, 3, 4))
	for v := range out {
		fmt.Println(v)
	}
}
```

One generator, one transform, and the consumer in `main`. The same rule applies: the goroutine that sends on a channel closes it when the sends are done. Here that is the function that created it.

---

<a id="a-pipeline-with-several-stages"></a>
# A pipeline with several stages

```go
func gen(nums ...int) <-chan int { /* ... defer close(out) ... */ }

func square(in <-chan int) <-chan int { /* ... */ }

func double(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			out <- v * 2
		}
	}()
	return out
}

func main() {
	for v := range double(square(gen(1, 2, 3))) {
		fmt.Println(v)
	}
}
```

The calls are nested. The channel returned by one function is the input of the next. Each stage closes only the `out` it created.

---

<a id="producer-stage-stage-consumer"></a>
# Producer → stage → stage → consumer

| Piece | Responsibility |
| --- | --- |
| Producer / `gen` | produces values and closes its own `out` |
| Stage | transforms values and closes its own `out` |
| Consumer | only reads; it does not close a channel it does not own |

A consumer that calls `close(in)` breaks ownership. The `<-chan` type rejects that `close` at compile time, if you actually use the narrowed type.

---

<a id="what-the-shape-gives-you"></a>
# What the shape gives you

- One stage, one responsibility.
- You can test `square` with none of the rest of the system present.
- You can reorder the stages, or insert a filter between them.
- Backpressure comes from ordinary blocking send and receive.
- The stream ends because `close` propagates, not because someone called `Sleep`.

None of that is free. You have more goroutines and more channels, and you will leak them if some consumer stops reading before the stream ends.

---

<a id="tracing-a-run"></a>
# Tracing a run

Take `double(square(gen(1, 2)))`.

1. `gen` sends 1, `square` computes 1, `double` sends 2, and the consumer can receive that 2.
2. Meanwhile `gen` may already be sending its second input (2), while the consumer is still printing the first result (2). That overlap depends on the buffer and on the pace of each stage.
3. `gen` closes its output, `square` drains and closes, `double` closes, and `range` in `main` ends.

If the consumer returns early and stops reading, goroutines inside the stages can sit forever blocked on send. That is a goroutine leak. Module 3 brings in cancellation. For now, remember the choice: read the pipeline through to the end, or design an early exit. The early exit comes later, with `context` or a `done` channel.

---

<a id="closing-channels"></a>
# Closing channels

The rule is short. **A stage closes only the channel it created: its own output.**

```text
gen creates c1              → gen closes c1
square reads c1, creates c2 → square closes c2  (not c1)
double reads c2, creates c3 → double closes c3
```

Do not close an input that was handed to you as `<-chan`. Do not `close` a channel while some other goroutine might still send on it.

`close` does not erase values sitting in the buffer, and it does not stop the stages. It refuses any later send, which is what lets `range` finish.

---

<a id="more-than-one-goroutine-per-stage"></a>
# More than one goroutine per stage

A stage may run N workers. That is fan-out inside the stage. Their outputs are then fanned back in to one channel:

```text
in ──► worker×N ──► merge ──► out
```

In that arrangement:

- the workers do not close the shared output;
- a `WaitGroup` and a single closer close `out`, the same way a worker pool does;
- the previous stage is still the one that closes the input.

Lessons 4, 6, and 7 meet here. Stay with one goroutine per stage until the ownership is clear.

---

<a id="pipelines-and-sync-waitgroup"></a>
# Pipelines and `sync.WaitGroup`

A linear pipeline, one goroutine per stage, does not need a `WaitGroup`. You reach for one when:

- more than one goroutine sends on the same output channel;
- the stage has to wait for those workers before `close(out)`.

```go
func parallelSquare(in <-chan int, n int) <-chan int {
	out := make(chan int)
	var wg sync.WaitGroup
	for i := 0; i < n; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for v := range in {
				out <- v * v
			}
		}()
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}
```

That shared `in` is fan-out. Each value `v` is delivered to one worker, not to all of them.

Since Go 1.25 you can write `wg.Go(func() { ... })` instead of `Add`, `go` and `defer Done` (lesson 3). The closer still waits in its own goroutine.

---

<a id="backpressure"></a>
# Backpressure

A slow consumer fills the last channel, or blocks on it. The previous stage then blocks on send, and that pressure reaches the producer, which blocks too.

That is the behavior you want. You are not accumulating an unbounded queue in memory, unless the buffers you chose are large. A buffer delays the pressure. It does not cancel it.

Backpressure is not a busy loop. The goroutines are asleep inside a channel operation.

---

<a id="fan-out-and-pipelines"></a>
# Fan-out and pipelines

Fan-out (lesson 6), used inside a stage or between stages, is how you add parallelism to one step. The pipeline is still the path forward through the steps. Fan-out is the width of a single step.

Keep the two ideas separate. Fan-out does not mean broadcasting the same value to every worker.

---

<a id="fan-in-and-pipelines"></a>
# Fan-in and pipelines

Fan-in (lesson 7) merges several outputs into one channel, ahead of the next stage or of the consumer. After a stage that runs in parallel, you almost always want fan-in, so the following stage sees one stream again.

Nothing about fan-in preserves order, unless the values themselves carry a sequence number.

---

<a id="common-mistakes"></a>
# Common mistakes

## 1. Closing the input channel

The stage calls `close(in)`. With `in <-chan int` that does not compile. With a bidirectional type it panics as soon as the owner sends or closes again, or it ends the stream before the owner is done.

## 2. No `close` on the output

The consumer's `range` never ends. If the consumer is `main` and nothing else can run, the runtime reports a deadlock (exercise 3). If the program keeps running, the waiting goroutines stay behind: a goroutine leak.

## 3. Several writers close the same `out`

The second `close` panics if the program is still running. It does not always show up: `main` can return after the first `close`, and some runs lose results without a panic. A `-race` build reports the problem far more reliably. Use a `WaitGroup` and one closer.

## 4. The consumer leaves early

Stages stay blocked on send forever. If `main` was the consumer, the process exits and hides that. In a long-running program, every early return leaves goroutines behind: a goroutine leak.

## 5. A huge buffer, "so it will not block"

You have given up backpressure. Memory grows, and the bug shows up later.

## 6. `Sleep` between stages, used as synchronization

`Sleep` is not synchronization here. `close` and `range` are.

---

<a id="best-practices"></a>
# Best practices

- A stage returns the `<-chan` it created, and closes that channel when it has finished sending.
- It takes the input as `<-chan` and does not close it.
- Keep each stage small.
- If you start N goroutines inside a stage, also start the one goroutine that closes the output.
- Read a pipeline to the end, or design cancellation. Cancellation comes later.
- Pick a buffer size by measuring. Do not pick it because blocking makes you nervous.

---

<a id="summary"></a>
# Summary

- A pipeline is a sequence of stages joined by channels.
- A stage reads its input, writes its output, and closes only that output.
- `close` moves forward along the chain. Backpressure moves backward.
- Several goroutines in one stage need a `WaitGroup` and a single `close`.
- Fan-out widens a step. Fan-in joins streams. Either one can sit inside a stage or between stages.
- Close a channel you do not own and you can end the stream early, or make its owner panic on its next send or `close`.

---

<a id="questions"></a>
# Questions

1. In one sentence, what is a stage?
2. Who is allowed to close the channel between A and B?
3. How does `close` move through a pipeline?
4. What does backpressure mean here?
5. Why must the consumer not close its input?
6. When does a stage need a `WaitGroup`?
7. How is a pipeline different from a worker pool?
8. What happens if `main` stops reading in the middle of the stream?
9. Does fan-out inside a stage deliver the same element to every worker?
10. Why is a large buffer not always an improvement?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Write `gen`, `square`, and a `range` loop in `main`. Do not use `Sleep`.
2. Add `double` after `square`. Check the results.
3. Delete the `close` in one stage. The `range` after it never ends, and with nothing else left to run, the runtime reports a deadlock. (A `-race` build may hang instead.) Put the `close` back.

## Medium

4. Narrow every stage to take `<-chan` and to return `<-chan`.
5. Write a stage that keeps even numbers, and place it in the chain.
6. Close the input inside `square` on purpose. See why that is wrong: the type rejects it, or the program panics.
7. Run two workers inside `square`, with a `WaitGroup` and a single `close(out)`.

## Challenge

8. Have the consumer read one value and return. Watch the leak: the stage goroutines are still there. In a comment, write what module 3 would add.
9. On paper, draw the three channels in a three-stage chain, and draw an arrow for each `close`.

---

Check: `Generate` closes, `Double` closes only its own output, `Sum` does not. `go test -race ./examples/module-1/pipeline` runs that pipeline. `go test -race ./examples/module-2/pipeline` is the same chain with a `done` channel, so a consumer that leaves early does not strand the stages (lesson 7 explains `done`). A stage that closes its input panics when the owner closes too.

Next lesson: [Fan-out](06-fan-out.md).
