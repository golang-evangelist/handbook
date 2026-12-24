# Exercises — Intermediate to senior

> **Module:** 2 · [pipelines](../../../module-2/05-pipelines.md)
>
> A stage closes only its own output, never the input. [`examples/module-2/pipeline`](../../../../examples/module-2/pipeline/) is `Gen(done, nums...)`, `Square(done, in)`, and `Sum(in)`: the stages stop early when `done` is closed. [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) has the same shape without `done`. Compare with both. Do not edit them. `close` does not kill the previous stage.

`time.Sleep` does not end a stream. One closer per channel. Some checks below use `testing/synctest` (Go 1.25+), which the lessons do not teach: `synctest.Test` runs its function in a bubble of goroutines with a fake clock, and it fails with `deadlock: main bubble goroutine has exited but blocked goroutines remain` if the function returns while goroutines in the bubble are still blocked. That makes it a leak check.

Try each exercise before you open its solution.

---

# Contents

- [Exercise A — a stage closes its output](#exercise-a-a-stage-closes-its-output)
- [Exercise B — a stage closes its input](#exercise-b-a-stage-closes-its-input)
- [Exercise C — an early exit with done](#exercise-c-an-early-exit-with-done)
- [Exercise D — an error as a value in the stream](#exercise-d-an-error-as-a-value-in-the-stream)
- [Exercise E — a bounded fan-out stage](#exercise-e-a-bounded-fan-out-stage)
- [Exercise F — backpressure between stages](#exercise-f-backpressure-between-stages)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-a-stage-closes-its-output"></a>
# Exercise A — a stage closes its output

Write a three-stage pipeline: `generate`, then `square(in <-chan int) <-chan int`, then `addOne(in <-chan int) <-chan int`. Each stage ranges its input, sends its result, and closes its own output with `defer close(out)`. `generate` closes its own output too. Feed `2, 3, 4, 5` through and sum the results by ranging the last output.

**Done when:** a comment beside each function says which channel it created and that it closes only that channel. The sum is (4+1)+(9+1)+(16+1)+(25+1) = 58. `go test -race` is clean. Every stage parameter stays `<-chan int`. No `time.Sleep`.

**Hint:** each stage creates its `out`, starts one goroutine, and returns `out` as `<-chan int`. The goroutine's `defer close(out)` runs when its `range` ends, which happens when the previous stage closes the input.

<details>
<summary>Solution</summary>

```go
// stages_test.go
package scratch

import "testing"

// generate creates out and closes out.
func generate(nums ...int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for _, n := range nums {
			out <- n
		}
	}()
	return out
}

// square creates out and closes out. It never closes in, which generate owns.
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

// addOne creates out and closes out. It never closes in, which square owns.
func addOne(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			out <- v + 1
		}
	}()
	return out
}

func TestThreeStages(t *testing.T) {
	sum := 0
	for v := range addOne(square(generate(2, 3, 4, 5))) {
		sum += v
	}
	if sum != 58 {
		t.Fatalf("sum = %d, want 58", sum)
	}
}
```

`go test -race -count=20 -v .` passes, with the sum 5+10+17+26 = 58.

</details>

---

<a id="exercise-b-a-stage-closes-its-input"></a>
# Exercise B — a stage closes its input

Copy the `square` stage from Exercise A and widen the input to `chan int`. Add `defer close(in)` next to `defer close(out)`. The generator also closes that channel. Predict the panic.

**Done when:** the comment says `range` ends because the generator already closed the input, then the stage's `close(in)` panics with `close of closed channel`. The run matches. The repair deletes `close(in)` and narrows the parameter to `<-chan int`, so a later `close(in)` does not compile. A comment says closing the input before the generator finishes would panic the generator's send instead.

**Hint:** deferred calls run in reverse order, so with `defer close(in)` written first and `defer close(out)` second, `out` is closed first and then `in`. By then the generator has closed `in` already.

<details>
<summary>Solution</summary>

```go
// closeinput/main.go
package main

import "fmt"

func generate(nums ...int) chan int { // bidirectional, so the widened stage accepts it
	out := make(chan int)
	go func() {
		defer close(out)
		for _, n := range nums {
			out <- n
		}
	}()
	return out
}

func squareClosingInput(in chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(in)  // not the stage's channel
		defer close(out) // runs first
		for v := range in {
			out <- v * v
		}
		// range ended because generate closed in; close(in) then panics
		// with "close of closed channel". Closing in before generate
		// finished would panic generate's send instead.
	}()
	return out
}

func main() {
	// Prediction: panic: close of closed channel.
	sum := 0
	for v := range squareClosingInput(generate(2, 3, 4)) {
		sum += v
	}
	fmt.Println("sum:", sum)
}
```

The repair is Exercise A's `square` with `in <-chan int` and no `close(in)`. `go run .` in `closeinput/` prints `panic: close of closed channel` and `exit status 2`; `sum:` may or may not be printed first, depending on the scheduler.

</details>

---

<a id="exercise-c-an-early-exit-with-done"></a>
# Exercise C — an early exit with done

Build `pipeline.Square(done, pipeline.Gen(done, 1, 2, 3, 4, 5))` from [`examples/module-2/pipeline`](../../../../examples/module-2/pipeline/). The consumer takes the first value and stops. Before it stops, it closes `done`. Check that every stage returns. Then do the same with `pipeline.Double(pipeline.Generate(5))` from [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/), which has no `done`, and show that the stages leak.

**Done when:** the comment says each stage's send is a `select` on `done`, so closing `done` lets a stage blocked on send return and close its output. With `done`, the goroutine count is back at the baseline after the early exit. Without `done`, it stays above the baseline, and a `synctest.Test` around the leak fails with `deadlock: main bubble goroutine has exited but blocked goroutines remain`. `-race` is clean. No `time.Sleep`.

**Hint:** right after a goroutine returns, `runtime.NumGoroutine` may still count it, so poll with `runtime.Gosched()` until the count is back at the baseline or a deadline passes. Or use `synctest.Test`: the version with `done` passes, and the version without it fails because the stages stay blocked.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import (
	"fmt"
	"runtime"
	"time"

	"github.com/golang-evangelist/handbook/golang/go-concurrency/examples/module-1/pipeline"
	p2 "github.com/golang-evangelist/handbook/golang/go-concurrency/examples/module-2/pipeline"
)

// waitForBaseline polls until the goroutine count is back at base or the deadline passes.
func waitForBaseline(base int) int {
	deadline := time.Now().Add(2 * time.Second)
	for runtime.NumGoroutine() > base && time.Now().Before(deadline) {
		runtime.Gosched()
	}
	return runtime.NumGoroutine()
}

func main() {
	base := runtime.NumGoroutine()
	done := make(chan struct{})
	squares := p2.Square(done, p2.Gen(done, 1, 2, 3, 4, 5))
	fmt.Println("with done, first:", <-squares)
	// Prediction: closing done releases Gen and Square, even though nobody reads the rest.
	close(done)
	fmt.Println("with done: baseline", base, "after", waitForBaseline(base))

	base = runtime.NumGoroutine()
	leak := pipeline.Double(pipeline.Generate(5))
	fmt.Println("without done, first:", <-leak)
	// Prediction: Double stays blocked on its send and Generate on its send, so the count stays above the baseline.
	fmt.Println("without done: baseline", base, "after", runtime.NumGoroutine())
}
```

```go
// earlytest/early_test.go
package scratch

import (
	"testing"
	"testing/synctest"

	p2 "github.com/golang-evangelist/handbook/golang/go-concurrency/examples/module-2/pipeline"
)

func TestEarlyExitWithDone(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		done := make(chan struct{})
		squares := p2.Square(done, p2.Gen(done, 1, 2, 3, 4, 5))
		if got := <-squares; got != 1 {
			t.Fatalf("first = %d, want 1", got)
		}
		close(done) // the consumer leaves; every stage returns, so the bubble ends cleanly
	})
}
```

`go run .` printed the following on 20 of 20 runs, and `go run -race .` was clean:

```text
with done, first: 1
with done: baseline 1 after 1
without done, first: 0
without done: baseline 1 after 3
```

`go run .` runs `main.go`; put `early_test.go` in its own directory, because `package main` and `package scratch` cannot share one. There `go test -race .` passes `TestEarlyExitWithDone`. The same test written with `pipeline.Double(pipeline.Generate(5))` and no `close(done)` fails as predicted, with `panic: deadlock: main bubble goroutine has exited but blocked goroutines remain`; run that leak check on its own with `go test -run TestEarlyExitWithoutDoneLeaks`.

</details>

---

<a id="exercise-d-an-error-as-a-value-in-the-stream"></a>
# Exercise D — an error as a value in the stream

Parse a stream of strings into integers. Carry each result as a value `struct { V int; Err error }` on the channel. The generator sends a `result` for every word, with `Err` set when parsing fails. A `double` stage doubles `V` when `Err` is nil and passes errors through. The consumer adds the values until the first error, then closes `done` and stops. Use `"1", "2", "x", "4"` and then `"1", "2", "3"`.

**Done when:** the comment says the error travels as a value in the stream, and the consumer, not a stage, decides to stop. The first input prints that it stopped after 2 values with sum 6 and names the error for `"x"`. The second prints the sum 12. Both stages return after `done` is closed, and `-race` is clean. The file does not import `errgroup`.

**Hint:** a stage cannot return an error to its caller, because it returns a channel. Put the error next to the value instead. Every send in the generator and in `double` is a `select` with `case <-done`, so closing `done` releases them when the consumer stops early. [Lesson 03](../../../module-2/03-waitgroup.md) names `errgroup` for "the first error wins"; here the error is a value on a channel.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import (
	"fmt"
	"strconv"
)

type result struct {
	V   int
	Err error
}

// gen parses each word and sends one result per word, or stops when done is closed.
func gen(done <-chan struct{}, words ...string) <-chan result {
	out := make(chan result)
	go func() {
		defer close(out)
		for _, w := range words {
			v, err := strconv.Atoi(w)
			if err != nil {
				err = fmt.Errorf("%q: %w", w, err)
			}
			select {
			case out <- result{V: v, Err: err}:
			case <-done:
				return
			}
		}
	}()
	return out
}

// double doubles V unless the result carries an error, which it passes on.
func double(done <-chan struct{}, in <-chan result) <-chan result {
	out := make(chan result)
	go func() {
		defer close(out)
		for r := range in {
			if r.Err == nil {
				r.V *= 2
			}
			select {
			case out <- r:
			case <-done:
				return
			}
		}
	}()
	return out
}

func run(words ...string) {
	done := make(chan struct{})
	sum, n := 0, 0
	var firstErr error
	for r := range double(done, gen(done, words...)) {
		if r.Err != nil {
			firstErr = r.Err
			close(done) // the consumer stops; both stages return
			break
		}
		sum += r.V
		n++
	}
	if firstErr != nil {
		fmt.Println("stopped after", n, "values, sum", sum, "error:", firstErr)
		return
	}
	close(done)
	fmt.Println("all", n, "values, sum", sum)
}

func main() {
	run("1", "2", "x", "4")
	run("1", "2", "3")
}
```

`go run .` prints:

```text
stopped after 2 values, sum 6 error: "x": strconv.Atoi: parsing "x": invalid syntax
all 3 values, sum 12
```

`go run -race .` prints the same and is clean.

</details>

---

<a id="exercise-e-a-bounded-fan-out-stage"></a>
# Exercise E — a bounded fan-out stage

Put a stage with 3 workers inside a pipeline: a generator sends items, the 3 workers square them and send the results on one shared output, and one closer goroutine closes that output after a `Wait`. The workers are bounded by N = 3, not by the number of items. Keep the ownership rule: the generator closes the input, the workers close nothing, and the closer closes the output. The results arrive in any order, so give each item its position and put the results back in order. Use `1..6`, and compare the ordered result with `pipeline.Sum` of the one-goroutine pipeline.

**Done when:** the comment names the three owners: the generator for the input, the closer for the shared output, and no close in a worker. The output is `[1 4 9 16 25 36]` on every run, and the sum is 91, the same as the serial pipeline. `go test -race` is clean. Every send from a worker is a `select` on `done`.

**Hint:** lesson 05 calls this "more than one goroutine per stage": several workers send on the same `out`, so a `WaitGroup` and one closer close it, as in a worker pool. The workers share `in`, which is fan-out: each item goes to one worker. Send a `struct{ seq, v int }` so the consumer can write `out[seq] = v`.

<details>
<summary>Solution</summary>

```go
// fanout_stage_test.go
package scratch

import (
	"reflect"
	"sync"
	"testing"

	"github.com/golang-evangelist/handbook/golang/go-concurrency/examples/module-2/pipeline"
)

type item struct {
	seq int
	v   int
}

// gen creates out and closes out: the generator owns the input of the next stage.
func gen(done <-chan struct{}, nums ...int) <-chan item {
	out := make(chan item)
	go func() {
		defer close(out)
		for i, n := range nums {
			select {
			case out <- item{seq: i, v: n}:
			case <-done:
				return
			}
		}
	}()
	return out
}

// parallelSquare runs n workers that share in and out. No worker closes anything.
// The closer goroutine owns out and closes it after Wait.
func parallelSquare(done <-chan struct{}, in <-chan item, n int) <-chan item {
	out := make(chan item)
	var wg sync.WaitGroup
	for range n {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for it := range in {
				it.v *= it.v
				select {
				case out <- it:
				case <-done:
					return
				}
			}
		}()
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}

func TestFanOutStageKeepsOrder(t *testing.T) {
	done := make(chan struct{})
	defer close(done)
	nums := []int{1, 2, 3, 4, 5, 6}
	got := make([]int, len(nums))
	sum := 0
	for it := range parallelSquare(done, gen(done, nums...), 3) {
		got[it.seq] = it.v // back in input order
		sum += it.v
	}
	if want := []int{1, 4, 9, 16, 25, 36}; !reflect.DeepEqual(got, want) {
		t.Fatalf("got %v, want %v", got, want)
	}
	if serial := pipeline.Sum(pipeline.Square(done, pipeline.Gen(done, nums...))); sum != serial {
		t.Fatalf("sum = %d, serial pipeline = %d", sum, serial)
	}
}
```

`go test -race -count=20 -v .` passes on every run, with `[1 4 9 16 25 36]` and the sum 91.

</details>

---

<a id="exercise-f-backpressure-between-stages"></a>
# Exercise F — backpressure between stages

A generator sends `1..5` to a stage and counts its completed sends in a local variable. The stage receives one value and then stops reading for a while. Show how many sends the generator has completed at that moment, first with an unbuffered channel between them and then with a buffer of 2. After the measurement, let the stage read the rest so every goroutine finishes.

**Done when:** the comment says an unbuffered channel lets the generator complete only the send the stage received, while a buffer of k lets it complete k more sends before it blocks. The counts are 1 and 3. The measurement does not use `time.Sleep`. The comment says a buffer delays the pressure and does not remove it.

**Hint:** use `synctest.Test`. After the stage has taken its one value, `synctest.Wait()` returns when every other goroutine in the bubble is blocked, so the generator is stalled and its counter can be read without a race. Then drain the channel so the generator finishes and the bubble ends cleanly.

<details>
<summary>Solution</summary>

```go
// backpressure_test.go
package scratch

import (
	"testing"
	"testing/synctest"
)

// sentWhileStagePaused returns how many sends the generator completed
// while the stage held one value and was not reading.
func sentWhileStagePaused(t *testing.T, buf int) int {
	in := make(chan int, buf)
	sent := 0 // local to the generator
	go func() {
		for i := 1; i <= 5; i++ {
			in <- i
			sent++
		}
		close(in)
	}()
	<-in            // the stage takes one value
	synctest.Wait() // every other goroutine in the bubble is now blocked
	paused := sent  // safe: the generator is blocked and not writing sent
	for range in {  // the stage reads the rest, so the generator finishes
	}
	return paused
}

func TestBackpressure(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		// Prediction: unbuffered, the generator's second send waits for the stage, so 1 send completed.
		if got := sentWhileStagePaused(t, 0); got != 1 {
			t.Errorf("unbuffered: generator completed %d sends, want 1", got)
		}
	})
	synctest.Test(t, func(t *testing.T) {
		// Prediction: a buffer of 2 takes two more values, so 1+2 = 3 sends completed.
		// The buffer delays the pressure; once it is full, the generator blocks.
		if got := sentWhileStagePaused(t, 2); got != 3 {
			t.Errorf("buffer 2: generator completed %d sends, want 3", got)
		}
	})
}
```

`go test -race -count=20 -v .` passes on every run. With a log line added, it prints `unbuffered: generator completed 1 sends` and `buffer 2: generator completed 3 sends`.

</details>

---

<a id="level-checklist"></a>
# Level checklist

- [ ] A–F done
- [ ] You can point at a stage and name the one channel it closes
- [ ] You can stop a pipeline early with `done` and show that the stages returned
- [ ] You can explain backpressure with the number of sends a generator completed
- [ ] No `context` import, no `Sleep` used as synchronization
