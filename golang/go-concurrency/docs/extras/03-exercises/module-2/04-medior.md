# Exercises — Intermediate

> **Module:** 2 · [worker pools](../../../module-2/04-worker-pools.md)
>
> A fixed N. The producer closes `jobs`. One closer closes `results` after `Wait`. Every worker closing `results` panics. `close` does not kill a worker blocked on send. `time.Sleep` is not `Wait`.

`go test -race -timeout 30s` on the scratch package. The timeout catches a missing close. It is not the lifecycle. A pool in which every goroutine is blocked is reported differently depending on how you run it: `timeout 10 go run .` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`, the same program built with `-race` hangs instead, and inside `go test` it hangs until `panic: test timed out after <d>`.

Try each exercise before you open its solution.

---

# Contents

- [Exercise A — the producer closes jobs](#exercise-a-the-producer-closes-jobs)
- [Exercise B — one closer](#exercise-b-one-closer)
- [Exercise C — every worker closes results](#exercise-c-every-worker-closes-results)
- [Exercise D — jobs left open](#exercise-d-jobs-left-open)
- [Exercise E — a fixed N](#exercise-e-a-fixed-n)
- [Exercise F — close does not unblock results](#exercise-f-close-does-not-unblock-results)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-the-producer-closes-jobs"></a>
# Exercise A — the producer closes jobs

Start 3 workers ranging `jobs` and sending `j*2` on `results`. The producer sends `1, 2, 3, 4, 5` and closes `jobs`. A closer goroutine `Wait`s and closes `results`. `main` ranges `results` and sums them.

**Done when:** the comment names both closes and who calls them. The sum is 30. `go test -race` is clean. There is no `time.Sleep`. Workers do not close either channel.

**Hint:** the producer owns `jobs`, so it closes `jobs` after its last send. Nobody but the closer goroutine may close `results`, because only it knows that every worker has returned.

<details>
<summary>Solution</summary>

```go
// pool_test.go
package scratch

import (
	"sync"
	"testing"
)

func pool(jobs []int) int {
	in := make(chan int)
	results := make(chan int)
	var wg sync.WaitGroup
	for range 3 {
		wg.Add(1)
		go func() { // worker: closes nothing
			defer wg.Done()
			for j := range in {
				results <- j * 2
			}
		}()
	}
	go func() { // the producer owns jobs and closes jobs
		for _, j := range jobs {
			in <- j
		}
		close(in)
	}()
	go func() { // the one closer closes results after Wait
		wg.Wait()
		close(results)
	}()
	sum := 0
	for r := range results {
		sum += r
	}
	return sum
}

func TestPoolSum(t *testing.T) {
	if got := pool([]int{1, 2, 3, 4, 5}); got != 30 {
		t.Fatalf("sum = %d, want 30", got)
	}
}
```

`go test -race -count=20 -v .` passes on every run, with the sum 2+4+6+8+10 = 30.

</details>

---

<a id="exercise-b-one-closer"></a>
# Exercise B — one closer

Take Exercise A and add a second `close(results)` after the closer's `Wait`, in a copy of the program you expect to panic.

**Done when:** the comment says the second close panics with `close of closed channel`, and the run matches that panic (almost always: in a rare run `main` leaves the `range` and exits before the second `close`). The kept program has one `close(results)`, after `Wait`, and still sums to 30.

**Hint:** after `wg.Wait()` in the closer, `results` is already closed. A second `close` in `main` is a bug unless `main` exits first. To make the panic reliable, let `main` wait for the second close before it returns.

<details>
<summary>Solution</summary>

```go
// twoclosers/main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	in := make(chan int)
	results := make(chan int)
	var wg sync.WaitGroup
	for range 3 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range in {
				results <- j * 2
			}
		}()
	}
	go func() {
		for _, j := range []int{1, 2, 3, 4, 5} {
			in <- j
		}
		close(in)
	}()
	closed := make(chan struct{})
	go func() {
		wg.Wait()
		close(results) // the one closer
		close(closed)
	}()
	sum := 0
	for r := range results {
		sum += r
	}
	fmt.Println("sum:", sum)
	<-closed // wait until the closer has closed results, so the second close always panics
	// Prediction: results is already closed, so this panics with "close of closed channel".
	close(results)
}
```

The kept program is Exercise A's, with one `close(results)`. `go run .` in `twoclosers/` prints `sum: 30` and then `panic: close of closed channel`, and `exit status 2`. Without the `<-closed` line, the panic is only almost certain: `main` can return first.

</details>

---

<a id="exercise-c-every-worker-closes-results"></a>
# Exercise C — every worker closes results

Move `close(results)` into each worker, after its `range`. Keep the producer closing `jobs`. Predict the panic before you run it.

**Done when:** the comment allows `close of closed channel` or `send on closed channel`, and the run panics with one of those. The repair puts `close(results)` back in the single closer after `Wait`. A comment says `close` does not kill the other workers.

**Hint:** the first worker that finishes closes `results`. The next worker to finish closes it again, and a worker that still has a result to send sends on a closed channel. Which one happens first depends on the scheduler.

<details>
<summary>Solution</summary>

```go
// workerclose/main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	in := make(chan int)
	results := make(chan int)
	var wg sync.WaitGroup
	for range 3 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range in {
				results <- j * 2
			}
			close(results) // every worker closes: the second close panics,
			// or a worker that still has a result sends on the closed channel.
			// close does not kill the other workers.
		}()
	}
	go func() {
		for _, j := range []int{1, 2, 3, 4, 5} {
			in <- j
		}
		close(in)
	}()
	// Prediction: the run panics with "close of closed channel" or "send on closed channel".
	sum := 0
	for r := range results {
		sum += r
	}
	fmt.Println("sum:", sum)
	wg.Wait() // stay alive until every worker has returned, so exit does not cut the panic off
}
```

The repair is Exercise A's single closer. With the final `wg.Wait()`, `go run .` in `workerclose/` panicked on every run: usually with `panic: close of closed channel`, sometimes with `panic: send on closed channel`, sometimes after printing `sum: 30` and sometimes after a smaller sum or no sum. Without that `wg.Wait()`, `main` often returns after the `range` and the process exits with status 0 before another worker closes or sends, so the panic is missed in about half of the runs.

</details>

---

<a id="exercise-d-jobs-left-open"></a>
# Exercise D — jobs left open

Send the five jobs and do not close `jobs`. Predict where the workers sit.

**Done when:** the comment says each worker blocks in `range`, `Done` does not run, and `Wait` does not return. Run it with `timeout 10 go run .`: it prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`. Inside `go test` the same program hangs until `panic: test timed out`. Restoring `close(jobs)` makes the sum 30 again. `time.Sleep` in the producer is not the repair you keep.

**Hint:** `range` over a channel ends only when the channel is closed and drained. With `jobs` open, the workers wait for a sixth job, so the closer never reaches `close(results)` and `main` waits in its `range`.

<details>
<summary>Solution</summary>

```go
// open/main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	in := make(chan int)
	results := make(chan int)
	var wg sync.WaitGroup
	for range 3 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range in {
				results <- j * 2
			}
		}()
	}
	go func() {
		for _, j := range []int{1, 2, 3, 4, 5} {
			in <- j
		}
		// jobs is not closed
	}()
	go func() {
		wg.Wait()
		close(results)
	}()
	// Prediction: each worker blocks in range, Done does not run, and Wait does not return.
	// The closer, the workers, and main are all asleep, so go run prints
	// "fatal error: all goroutines are asleep - deadlock!" and "exit status 2".
	// Inside go test the same program hangs until "panic: test timed out".
	sum := 0
	for r := range results {
		sum += r
	}
	fmt.Println("sum:", sum)
}
```

The repair is Exercise A's `close(in)` after the last job. `timeout 10 go run .` in `open/` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`. With the same body in a test, `go test -timeout 5s` hangs and then fails with `panic: test timed out after 5s`.

</details>

---

<a id="exercise-e-a-fixed-n"></a>
# Exercise E — a fixed N

Write the unbounded form: `go handle(item)` for each item, with no `Wait`. Then write the pool with `workers := 3` over a slice of 20 items.

**Done when:** the comment says the unbounded form's N is the length of the input and `main` can return while `handle` is still running. The pool comment says N stays 3, extra items wait on `jobs`, the producer closes `jobs`, and the sum of a known function of the items matches a serial loop. `-race` is clean.

**Hint:** in the unbounded form nothing tells `main` when the handlers finish, and the number of goroutines grows with the input. In the pool, 3 workers share one `jobs` channel, so at most 3 items are handled at once.

<details>
<summary>Solution</summary>

```go
// unbounded/main.go
package main

import "fmt"

func handle(item int, out chan<- int) {
	out <- item * item
}

func main() {
	items := make([]int, 20)
	for i := range items {
		items[i] = i + 1
	}
	out := make(chan int, len(items))
	// Prediction: N is the length of the input (20 goroutines), and nothing waits for them.
	// main can return while handle is still running; here main returns right after starting them.
	for _, item := range items {
		go handle(item, out)
	}
	fmt.Println("started", len(items), "handlers and returned")
}
```

```go
// pool_test.go
package scratch

import (
	"sync"
	"testing"
)

func TestBoundedPool(t *testing.T) {
	items := make([]int, 20)
	want := 0
	for i := range items {
		items[i] = i + 1
		want += (i + 1) * (i + 1)
	}

	workers := 3 // N stays 3; extra items wait on jobs
	jobs := make(chan int)
	results := make(chan int)
	var wg sync.WaitGroup
	for range workers {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range jobs {
				results <- j * j
			}
		}()
	}
	go func() { // the producer closes jobs
		for _, item := range items {
			jobs <- item
		}
		close(jobs)
	}()
	go func() {
		wg.Wait()
		close(results)
	}()
	got := 0
	for r := range results {
		got += r
	}
	if got != want {
		t.Fatalf("sum = %d, want %d", got, want)
	}
}
```

`go run .` in `unbounded/` prints `started 20 handlers and returned`; whether any handler ran first depends on the scheduler. The pool test passes under `go test -race -count=20 .`, with the sum 2870, the same as the serial loop. [`examples/module-2/workerpool`](../../../../examples/module-2/workerpool/) (`Run`) is the same pool shape.

</details>

---

<a id="exercise-f-close-does-not-unblock-results"></a>
# Exercise F — close does not unblock results

Use an unbuffered `results`. In one program, `main` calls `Wait` before it receives. In the other, a goroutine calls `Wait` and `close(results)` while `main` ranges `results`.

**Done when:** the first comment names the deadlock: workers block on `results <-`, so `Done` and `Wait` never finish. Run the first program with `timeout 10 go run .` and expect `fatal error: all goroutines are asleep - deadlock!`; inside `go test` it hangs until `panic: test timed out`. The second program prints every result and returns. A comment says `close(jobs)` does not kill a worker blocked on `results`.

**Hint:** `Wait` returns only when every worker has returned, and a worker returns only after its last send on `results` was received. If `main` waits before receiving, nobody receives.

<details>
<summary>Solution</summary>

```go
// waitfirst/main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	jobs := make(chan int)
	results := make(chan int) // unbuffered
	var wg sync.WaitGroup
	for range 3 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range jobs {
				results <- j * 2
			}
		}()
	}
	go func() {
		for _, j := range []int{1, 2, 3, 4, 5} {
			jobs <- j
		}
		close(jobs) // does not kill a worker blocked on results
	}()
	// Prediction: main waits here, nobody receives from results, so the workers block on
	// results <- and Done and Wait never finish. go run prints
	// "fatal error: all goroutines are asleep - deadlock!" and "exit status 2".
	// Inside go test it hangs until "panic: test timed out".
	wg.Wait()
	close(results)
	for r := range results {
		fmt.Println(r)
	}
}
```

```go
// closer/main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	jobs := make(chan int)
	results := make(chan int) // unbuffered
	var wg sync.WaitGroup
	for range 3 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range jobs {
				results <- j * 2
			}
		}()
	}
	go func() {
		for _, j := range []int{1, 2, 3, 4, 5} {
			jobs <- j
		}
		close(jobs)
	}()
	go func() { // the closer waits while main receives
		wg.Wait()
		close(results)
	}()
	sum := 0
	for r := range results {
		sum += r
	}
	fmt.Println("sum:", sum)
}
```

`timeout 10 go run .` in `waitfirst/` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`. `go run .` in `closer/` prints `sum: 30` on every run, and `go run -race .` is clean.

</details>

---

<a id="level-checklist"></a>
# Level checklist

- [ ] A–F done
- [ ] You can point at the one closer for `results` and the producer's close of `jobs`
- [ ] No `errgroup`, no `Sleep` used as synchronization
