# Interview — Intermediate to senior

> **Track:** interview
>
> **Level:** intermediate to senior
>
> **Material:** [module 2, pipelines](../../../module-2/05-pipelines.md). `examples/module-1/pipeline` is the basic stage shape: `Generate`, `Double`, `Sum`. `examples/module-2/pipeline` adds `done` to `Gen` and `Square`, so a consumer can leave early.
>
> **Out of scope:** `context` as the way to leave early, a mutex. A stage closes only its own output. The early exit here uses `done`.

Predict the program before you run it. The owner closes a channel once. A stage that closes its input panics, or it makes the previous sender panic. `close` does not kill the previous stage. `time.Sleep` does not end a stream.

---

# Contents

- [What does a stage close?](#what-does-a-stage-close)
- [What happens when a stage closes its input?](#what-happens-when-a-stage-closes-its-input)
- [Who closes the channel Generate returns?](#who-closes-the-channel-generate-returns)
- [What does Double close?](#what-does-double-close)
- [What does Sum close?](#what-does-sum-close)
- [What does a second close on the same channel do?](#what-does-a-second-close-on-the-same-channel-do)
- [Does closing a stage output kill the previous stage?](#does-closing-a-stage-output-kill-the-previous-stage)
- [Why is the module-1 pipeline the shape for this module?](#why-is-the-module-1-pipeline-the-shape-for-this-module)
- [How does a pipeline stop when the consumer leaves early?](#how-does-a-pipeline-stop-when-the-consumer-leaves-early)

---

<a id="what-does-a-stage-close"></a>
# What does a stage close?

```go
func square(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			out <- v * v
		}
	}()
	return out
}
```

The stage creates `out`, sends on it, and closes `out` when `range` over `in` ends. It does not close `in`. The signature `<-chan int` is the receive-only view: `close(in)` does not compile. The previous owner closes `in`. When that close happens and the buffer drains, `range` ends, `defer close(out)` runs, and the next stage observes the end of its input. One stage, one closer, and the channel it closes is the one it created.

---

<a id="what-happens-when-a-stage-closes-its-input"></a>
# What happens when a stage closes its input?

```go
func double(in chan int) <-chan int {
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

`range` ends because the previous stage already closed `in`. Defers run in LIFO order, so `close(out)` runs, then `close(in)`. That second close panics: `close of closed channel`. The widened type `chan int` is what made `close(in)` compile. If this stage closes `in` before the owner finishes sending, the owner's send panics with `send on closed channel` instead. Either panic is the stage closing a channel it does not own. Close `out` only. Take the input as `<-chan int`.

---

<a id="who-closes-the-channel-generate-returns"></a>
# Who closes the channel Generate returns?

`Generate(n)` in `examples/module-1/pipeline` creates the output, sends `0..n-1`, and `defer close(out)` closes that channel. For `n == 0` it closes without a send. The caller receives the `<-chan int` and does not close it. `Double` and `Sum` are callers of that kind when they sit downstream. `Generate` is the one closer for its own channel. A second `close` in the next stage panics. `close` does not kill `Generate`'s goroutine from outside: the goroutine exits because its own loop finished and the deferred close ran.

---

<a id="what-does-double-close"></a>
# What does Double close?

`Double` in `examples/module-1/pipeline` ranges its input until that input ends, sends `v * 2` on a channel it created, and closes that output with `defer close(out)`. It does not close the input. Wiring `pipeline.Sum(pipeline.Double(pipeline.Generate(n)))` is three stages. Each of `Generate` and `Double` closes only the channel it created. The values that reach `Sum` are `0, 2, 4, ...` when `Generate` sent `0, 1, 2, ...`. The example sits in the module-1 folder. The ownership rule is the pipeline rule from module 2.

---

<a id="what-does-sum-close"></a>
# What does Sum close?

```go
func Sum(in <-chan int) int {
	var s int
	for v := range in {
		s += v
	}
	return s
}
```

`Sum` receives until `in` is closed and empty, adds the values, and returns the total. It closes nothing. The previous stage owns `in` and is the one that closes it. `Sum` returning is the consumer finishing a read of a finished stream. It is not a `close`, and it does not kill `Double`. If `Sum` stopped the `range` early and returned while `Double` still had values to send, `Double` would block on `out <-`. Draining the stream is how this stage ends. An early exit needs a `done` channel that every stage watches, as `Gen` and `Square` in `examples/module-2/pipeline` do. `Sleep` does not finish `range`.

---

<a id="what-does-a-second-close-on-the-same-channel-do"></a>
# What does a second close on the same channel do?

`Generate` closes its output. `Double` also calls `close` on that same channel at the end of its loop. The first `close` marks the end of the stream. The second panics: `close of closed channel`. The process crashes even when the doubled values were already sent, because the panic is unrecovered in the stage goroutine. One closer is the whole rule. Narrowing the parameter to `<-chan` makes the illegal close a compile error, which is the check you want before the panic. Closing a `nil` channel is a different panic, `close of nil channel`, and it is not how you spell "no stream".

---

<a id="does-closing-a-stage-output-kill-the-previous-stage"></a>
# Does closing a stage output kill the previous stage?

`Double` closes the channel `Sum` reads. That close lets `Sum`'s `range` end after the buffer drains. It does not reach back into `Generate` and stop it. `Generate` stops by finishing its sends and closing the channel it owns. `close` does not kill a goroutine. A goroutine blocked on send stays blocked until that send completes or the goroutine chooses another `select` case. Closing the channel it is sending on panics the send. The previous stage is not a process you cancel with `close` on a downstream channel.

---

<a id="why-is-the-module-1-pipeline-the-shape-for-this-module"></a>
# Why is the module-1 pipeline the shape for this module?

`examples/module-1/pipeline` is three functions with the module 2 stage rule written out. `Generate` owns its output and closes it. `Double` owns a new output and closes that, and it only receives from its input. `Sum` only receives. Module 2's pipeline lesson is that shape moved into a chain of stages: values move forward, `close` moves forward with the stage that owns the channel, and a slow consumer pushes back because a send blocks. The example sits in the module-1 folder, and the rule you are practicing is from module 2. You compare against that package. You do not retarget it into a pool inside `Double`.

---

<a id="how-does-a-pipeline-stop-when-the-consumer-leaves-early"></a>
# How does a pipeline stop when the consumer leaves early?

```go
package main

import (
	"fmt"
	"runtime"

	"github.com/golang-evangelist/handbook/golang/go-concurrency/examples/module-2/pipeline"
)

func main() {
	before := runtime.NumGoroutine()
	done := make(chan struct{})
	out := pipeline.Square(done, pipeline.Gen(done, 1, 2, 3, 4, 5))
	fmt.Println(<-out)
	close(done)

	for range 1000 {
		if runtime.NumGoroutine() == before {
			break
		}
		runtime.Gosched()
	}
	fmt.Println("back to baseline:", runtime.NumGoroutine() == before)
}
```

The program prints `1` and then `back to baseline: true`. `Gen` and `Square` in `examples/module-2/pipeline` both take `done`. Each send in a stage is a `select` with `case <-done` beside it. When every value is read, `Square`'s `range` ends because `Gen` has returned and closed its output. The consumer reads one square and closes `done`. Both stages then return, and each one closes its own output on the way out, so the goroutine count comes back to the number recorded before the pipeline started. Without `done`, a consumer that stops after one value leaves `Square` blocked on its send and `Gen` blocked on its send: two leaked goroutines. `TestEarlyExitDoesNotLeakStages` in that package is the check. The count is polled for a short while, because a goroutine can still be on its way out right after `done` is closed.
