# Case study — Intermediate to senior: the stage closed its input

> **Level:** intermediate to senior · **Module:** 2
>
> **Scenario:** `Double` closes the channel `Generate` already owns
>
> **Tools in scope:** a pipeline stage. Lesson: [05-pipelines.md](../../../module-2/05-pipelines.md). Shape: `examples/module-1/pipeline`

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

A small pipeline should sum the doubles of `0..3`. `Generate` sends those integers and closes its output. `Double` should send `v*2` and close only the channel it creates. `Sum` should add until that channel ends. The parameter of `Double` was widened from `<-chan int` to `chan int` so a `defer close(in)` would compile. The comment says both ends "finish the stream." `examples/module-1/pipeline` already has the stage shape. The package path says module-1. This module uses that rule.

---

<a id="symptom"></a>
# Symptom

The doubled values can leave `Double` before the process dies. `Sum` may even return 12. Then the stage goroutine panics: `close of closed channel`. The panic is unrecovered, so the process crashes after a total that looked right. `range` ended because `Generate` had already closed the input. The stage's `close(in)` is the second close.

If `Double` closes `in` before `Generate` finishes sending, the panic moves to the generator: `send on closed channel`. `close` does not kill `Generate`. It makes `Generate`'s next send illegal. `time.Sleep` between the stages changes which panic you see. It does not assign an owner.

---

<a id="reproduction"></a>
# Reproduction

```go
func Double(in chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(in)
		defer close(out)
		for v := range in {
			out <- v * 2
		}
	}()
	return out
}
```

Defers run last-in, first-out. `close(out)` runs, then `close(in)`. `Generate` in `examples/module-1/pipeline` already deferred `close` on that same channel. The second close panics. `pipeline.Double` does not do this. `pipeline.Sum` only receives. A scratch test that calls `Sum(Double(Generate(4)))` with the widened `Double` is the crash. The stock chain is the comparison, and you do not edit the example package.

---

<a id="wrong-design"></a>
# Wrong design

"Close every channel when you are done with it" ignores who created it. The previous stage owns the input. Widening `<-chan` to `chan` deletes the compile error that was protecting that rule. Closing `out` and then sending panics with `send on closed channel`, which is a separate mistake: the stage does own `out`, and it may close it once, after its sends. A pool-style "every worker closes the shared output" is the previous level's bug, showing up here if `Double` fans out and each worker closes `out`. One closer. `errgroup` does not close channels for you, and it is not this module's tool.

---

<a id="correct-design"></a>
# Correct design

Take `in <-chan int`. `defer close(out)` only. Range until the input ends.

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

`pipeline.Generate` closes its output, including a zero-length generate that closes with no send. `pipeline.Double` closes the channel it creates. `pipeline.Sum` does not close what it reads. `Sum(Double(Generate(4)))` is 12. `close` on `Double`'s output lets `Sum`'s `range` finish. It does not kill `Generate`. `Generate` exits because its own loop finished.

---

<a id="what-to-measure"></a>
# What to measure

The widened stage panics with `close of closed channel` on `Sum(Double(Generate(4)))`. The narrowed stage returns 12, and `go test -race` on the scratch test is clean. `go test -race ./examples/module-1/pipeline` stays green and was not modified. A comment lists one closer per channel: `Generate` for its output, `Double` for its output, none in `Sum`. No `time.Sleep`. No `context` import. Leaving `Sum`'s `range` early would block `Double` on send. When a consumer must stop early, use the stages in `examples/module-2/pipeline`: `Gen` and `Square` take `done` and return when it closes.

---

<a id="checklist"></a>
# Checklist

- [ ] Named the second close before the run
- [ ] Saw `close of closed channel` on the widened input
- [ ] The kept `Double` takes `<-chan int` and closes only `out`
- [ ] Stock `Generate` / `Double` / `Sum` still sums 12, with the example package untouched
