# Exercises — Senior+

> **Module:** 2 · backpressure and leaks
>
> A huge buffer hides the block. Leaving `range` early blocks the sender. `Add` after `Wait` has already observed zero starts a new wait. The stop is `done <-chan struct{}`. Do not import `context`. `close` does not kill a goroutine. `time.Sleep` is not synchronization. [Lesson 03](../../../module-2/03-waitgroup.md) names `errgroup` (`golang.org/x/sync`) for "the first error wins"; these exercises keep errors as values on a channel.

Use `go test -race -timeout 30s`. A timeout that fires is a failed prediction of a block, not a pass. A program in which every goroutine is blocked is reported differently depending on how you run it: `timeout 10 go run .` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`, the same program built with `-race` hangs instead, and inside `go test` it hangs until `panic: test timed out after <d>`.

Try each exercise before you open its solution.

---

# Contents

- [Exercise A — a huge buffer](#exercise-a-a-huge-buffer)
- [Exercise B — leave range early](#exercise-b-leave-range-early)
- [Exercise C — done on the send](#exercise-c-done-on-the-send)
- [Exercise D — Add after Wait saw zero](#exercise-d-add-after-wait-saw-zero)
- [Exercise E — the next round](#exercise-e-the-next-round)
- [Exercise F — default is not backpressure](#exercise-f-default-is-not-backpressure)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-a-huge-buffer"></a>
# Exercise A — a huge buffer

Send 1000 integers on `make(chan int, 1_000_000)` with no worker receiving yet. Record that the sends return. Then send on `make(chan int)` with no receiver, in a program you expect to block.

**Done when:** the comment says the large buffer hid the block and the unbuffered send does not return. The blocking program is run with `timeout 10 go run .` and prints `fatal error: all goroutines are asleep - deadlock!`; inside `go test` it would hang until `panic: test timed out`. The capacity you keep in the pool exercise is 0, or a small number you can justify in one sentence. No `time.Sleep`.

**Hint:** a send returns as soon as the value is stored in the buffer, even if nobody ever receives it. That hides a missing receiver until the buffer is full, and it keeps a million slots of memory.

<details>
<summary>Solution</summary>

```go
// huge/main.go
package main

import "fmt"

func main() {
	ch := make(chan int, 1_000_000)
	for i := 0; i < 1000; i++ {
		ch <- i
	}
	// Prediction: every send returned, although nobody received. The large buffer hid the block.
	fmt.Println("buffered sends returned, len =", len(ch))
}
```

```go
// unbuffered/main.go
package main

func main() {
	ch := make(chan int)
	// Prediction: with no receiver the send does not return. go run prints
	// "fatal error: all goroutines are asleep - deadlock!" and "exit status 2".
	// Inside go test it would hang until "panic: test timed out".
	ch <- 1
}
```

`go run .` in `huge/` prints `buffered sends returned, len = 1000`. `timeout 10 go run .` in `unbuffered/` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`. The pool keeps capacity 0, so a slow consumer slows the producer instead of filling a hidden queue.

</details>

---

<a id="exercise-b-leave-range-early"></a>
# Exercise B — leave range early

A pool of 2 workers sends on an unbuffered `results`. `main` ranges `results` and `break`s after 1 value. Do not close `done`. Predict where the workers sit.

**Done when:** the comment says a worker blocks in `results <-` and `close(jobs)` does not kill it. Run the program with `timeout 10 go run .` if you then wait for the workers; if every goroutine is asleep, it prints `fatal error: all goroutines are asleep - deadlock!`, and inside `go test` it hangs until `panic: test timed out`. If `main` returns after the `break`, the program exits and hides the leak. A comment says closing `results` under that send would panic with `send on closed channel`. You do not keep that close.

**Hint:** `break` leaves the loop in `main`. It does not tell the workers anything. A worker that has a result and no receiver waits on its send, and the closer waits for that worker.

<details>
<summary>Solution</summary>

```go
// break/main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	jobs := make(chan int)
	results := make(chan int) // unbuffered
	var wg sync.WaitGroup
	for range 2 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range jobs {
				results <- j * 2
			}
		}()
	}
	go func() {
		for i := 0; i < 1000; i++ {
			jobs <- i
		}
		close(jobs) // does not kill a worker blocked on results
	}()
	go func() {
		wg.Wait()
		close(results)
	}()
	for v := range results {
		fmt.Println("got", v)
		break
	}
	// Prediction: a worker blocks in results <-, the closer waits for it, and the producer
	// blocks on jobs <-. Waiting for the closer here leaves every goroutine asleep, so
	// go run prints "fatal error: all goroutines are asleep - deadlock!" and "exit status 2".
	// Closing results under that send would panic with "send on closed channel".
	wg.Wait()
	fmt.Println("never reached")
}
```

`timeout 10 go run .` in `break/` prints `got 0` (or another doubled job), then `fatal error: all goroutines are asleep - deadlock!`, and `exit status 2`. Without the final `wg.Wait()`, `main` returns after the `break` and the program exits with status 0, which hides the blocked workers.

</details>

---

<a id="exercise-c-done-on-the-send"></a>
# Exercise C — done on the send

Same pool. Each worker's send is a `select` of `<-done` and `results <- v`, and each worker's receive from `jobs` is a `select` on `<-done` too. The producer also sends with a `select` on `<-done`. After the first results, `main` closes `done` and stops reading. Every goroutine must return.

**Done when:** the comment says the stop is `done`, not `context`, and that the producer must watch `done` as well: a producer that only sends `jobs <- v` stays blocked after the workers leave. After `main` closes `done`, it drains `results` until the one closer closes it and waits for the producer, then compares `runtime.NumGoroutine` with the baseline by polling with `runtime.Gosched()` until a deadline. The count returns to the baseline. `go test -race` is clean. If `done` and the send are both ready, a comment says either case may run, and an unbuffered send with no receiver is not ready, so `<-done` proceeds. The file does not import `context`.

**Hint:** a worker blocked in `range jobs` does not see `done`, so replace the `range` with a loop around a `select`. A producer blocked on `jobs <- v` does not see `done` either. Right after `Wait` or `Done`, an exiting goroutine may still be counted, so poll instead of checking once.

<details>
<summary>Solution</summary>

```go
// stop_test.go
package scratch

import (
	"runtime"
	"sync"
	"testing"
	"time"
)

func waitForBaseline(base int) int {
	deadline := time.Now().Add(2 * time.Second)
	for runtime.NumGoroutine() > base && time.Now().Before(deadline) {
		runtime.Gosched()
	}
	return runtime.NumGoroutine()
}

func TestEarlyStopJoinsEverything(t *testing.T) {
	base := runtime.NumGoroutine()
	jobs := make(chan int)
	results := make(chan int)
	done := make(chan struct{})
	var prod, wg sync.WaitGroup

	prod.Add(1)
	go func() { // the producer owns jobs and watches done
		defer prod.Done()
		defer close(jobs)
		for i := 0; i < 1000; i++ {
			select {
			case <-done:
				return
			case jobs <- i:
			}
		}
	}()

	for range 2 {
		wg.Add(1)
		go func() { // done around the receive and around the send
			defer wg.Done()
			for {
				select {
				case <-done:
					return
				case j, ok := <-jobs:
					if !ok {
						return
					}
					// If done and the send are both ready, either case may run.
					// An unbuffered send with no receiver is not ready, so <-done proceeds.
					select {
					case <-done:
						return
					case results <- j * 2:
					}
				}
			}
		}()
	}
	go func() { // the one closer
		wg.Wait()
		close(results)
	}()

	seen := 0
	for range results {
		seen++
		if seen == 10 {
			close(done) // the stop is done, not context
			break
		}
	}
	for range results { // drain until the closer closes results: joins the workers
	}
	prod.Wait() // joins the producer
	after := waitForBaseline(base)
	t.Logf("seen %d, baseline %d, after %d", seen, base, after)
	if seen != 10 {
		t.Fatalf("seen = %d, want 10", seen)
	}
	if after != base {
		t.Fatalf("goroutines = %d, baseline %d", after, base)
	}
}
```

`go test -race -v -count=20 .` passes and logs `seen 10, baseline 2, after 2`. A version whose producer sends `jobs <- i` without `select`ing on `done` leaves the producer blocked, and its count stays one above the baseline.

</details>

---

<a id="exercise-d-add-after-wait-saw-zero"></a>
# Exercise D — Add after Wait saw zero

Call `Wait` on a new `WaitGroup`. Then `Add(1)` and start `work`. Print a line between the first `Wait` and the `Add`.

**Done when:** the comment says the first `Wait` already observed zero and returned, and the `Add` starts a new wait. The print runs before `work` is counted. A second `Wait` after the `Add` and the `go` is what covers `work`. The first `Wait` is not edited into a block by the later `Add`.

**Hint:** `Wait` returns when the counter is zero at the moment it checks. It does not stay registered for later `Add` calls.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	// Prediction: the counter is zero, so the first Wait returns at once.
	wg.Wait()
	fmt.Println("first Wait returned")
	wg.Add(1) // starts a new wait; it does not change the Wait that already returned
	finished := make(chan struct{})
	go func() {
		defer wg.Done()
		fmt.Println("work")
		close(finished)
	}()
	wg.Wait() // covers work
	<-finished
	fmt.Println("second Wait returned")
}
```

`go run .` prints:

```text
first Wait returned
work
second Wait returned
```

The receive from `finished` keeps the print of `work` before the last line; without it, `work` could appear after `second Wait returned`, because `Done` runs before the print in the goroutine. `go run -race .` is clean.

</details>

---

<a id="exercise-e-the-next-round"></a>
# Exercise E — the next round

Run two rounds. Each round is `Add`, one goroutine, `Wait`, then a print. The goroutine appends its round number via a channel the test receives after `Wait`.

**Done when:** both prints happen, in order, and each `Wait` covers only the `Add` from its own round. A comment says the second `Add` runs after the first `Wait` has returned. `-race` is clean. No shared slice appended from the goroutine and from the test.

**Hint:** a `WaitGroup` can be reused once the previous `Wait` has returned. Give the channel room for one value so the goroutine's send never blocks the round.

<details>
<summary>Solution</summary>

```go
// rounds_test.go
package scratch

import (
	"sync"
	"testing"
)

func TestTwoRounds(t *testing.T) {
	var wg sync.WaitGroup
	got := make(chan int, 1)
	for round := 1; round <= 2; round++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			got <- round
		}()
		wg.Wait() // covers only the Add from this round
		// The second Add runs after the first Wait has returned.
		if v := <-got; v != round {
			t.Fatalf("round %d received %d", round, v)
		}
		t.Logf("round %d done", round)
	}
}
```

`go test -race -v -count=20 .` passes and logs `round 1 done` then `round 2 done`.

</details>

---

<a id="exercise-f-default-is-not-backpressure"></a>
# Exercise F — default is not backpressure

Fill `make(chan int, 1)` so the next send is not ready. In one loop, `select` the send against an empty `default` and count iterations, stopping at a fixed bound. In the other, send with no `default` and no receiver beyond the one buffered value.

**Done when:** the comment says the `default` loop stays runnable, keeps a processor slot (P) busy, and does not apply backpressure. The plain send blocks, which is the pressure. The blocking program is run with `timeout 10 go run .` and prints `fatal error: all goroutines are asleep - deadlock!`; inside `go test` it would hang until `panic: test timed out`. The loop you keep for a real producer has `case <-done` and `case jobs <- v`, and no empty `default`.

**Hint:** backpressure means the producer waits until the consumer is ready. A loop that takes `default` never waits, so the producer keeps running while the consumer is behind, and the value is dropped each time.

<details>
<summary>Solution</summary>

```go
// spin/main.go
package main

import "fmt"

func main() {
	jobs := make(chan int, 1)
	jobs <- 0 // full, so the next send is not ready
	spins, dropped := 0, 0
	// Prediction: the loop stays runnable, keeps a processor slot (P) busy, and drops every value.
	// It does not apply backpressure.
	for spins < 1_000_000 {
		select {
		case jobs <- spins:
		default:
			dropped++
		}
		spins++
	}
	fmt.Println("spins:", spins, "dropped:", dropped, "buffer holds:", len(jobs))
}
```

```go
// block/main.go
package main

func main() {
	jobs := make(chan int, 1)
	jobs <- 0
	// Prediction: the plain send blocks until someone receives, which is the pressure.
	// go run prints "fatal error: all goroutines are asleep - deadlock!" and "exit status 2".
	// Inside go test it would hang until "panic: test timed out".
	jobs <- 1
}
```

```go
// producer/main.go
package main

import "fmt"

// produce sends every value, waiting when jobs is full, and stops when done is closed.
func produce(done <-chan struct{}, jobs chan<- int, n int) {
	defer close(jobs)
	for v := 0; v < n; v++ {
		select {
		case <-done:
			return
		case jobs <- v:
		}
	}
}

func main() {
	done := make(chan struct{})
	defer close(done)
	jobs := make(chan int)
	go produce(done, jobs, 5)
	sum := 0
	for v := range jobs {
		sum += v
	}
	fmt.Println("sum:", sum)
}
```

`go run .` in `spin/` prints `spins: 1000000 dropped: 1000000 buffer holds: 1`. `timeout 10 go run .` in `block/` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`. `go run .` in `producer/` prints `sum: 10`, and `go run -race .` is clean.

</details>

---

<a id="level-checklist"></a>
# Level checklist

- [ ] A–F done
- [ ] You can say a huge buffer hides the block, an early `range` exit blocks the sender, and a late `Add` starts a new wait
- [ ] You can shut down a pool so that the producer, the workers, and the closer all return
- [ ] No `context` import, no `errgroup`, no `Sleep` used as synchronization
