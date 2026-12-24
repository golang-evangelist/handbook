# Exercises — Senior

> **Module:** 2 · [fan-out](../../../module-2/06-fan-out.md) and [fan-in](../../../module-2/07-fan-in.md)
>
> Fan-out is one value, one receiver. Fan-in is `Merge(done, inputs)` as in [`examples/module-2/fanin`](../../../../examples/module-2/fanin/). A proxy that only does `out <- v` leaks when the consumer stops. A nil `done` is safe only when every input closes and the consumer drains. Do not import `context`. `close` does not kill a proxy blocked on send.

`go test -race -timeout 30s` in the scratch module. You may read `examples/module-2/fanin`. Do not edit it. Try each exercise before you open its solution.

---

# Contents

- [Exercise A — counts add up](#exercise-a-counts-add-up)
- [Exercise B — not a broadcast](#exercise-b-not-a-broadcast)
- [Exercise C — Merge with done](#exercise-c-merge-with-done)
- [Exercise D — a proxy with no done](#exercise-d-a-proxy-with-no-done)
- [Exercise E — nil done, consumer drains](#exercise-e-nil-done-consumer-drains)
- [Exercise F — nil done, consumer returns](#exercise-f-nil-done-consumer-returns)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-counts-add-up"></a>
# Exercise A — counts add up

Send `0..8` on one `jobs` channel, close it, and start 3 workers that each count how many values they receive. Give each job a small amount of work, so the split is easier to see. `Wait` for the workers. Print the three counts and the total.

**Done when:** the comment says one value reaches one receiver. The total is 9. A single count may be 9 and the others 0. The split may change between runs, and it depends on the scheduler and on how much work each job takes. The total does not. `-race` is clean. No `time.Sleep`.

**Hint:** each worker counts into its own slot, `counts[w]`, so the workers never write the same variable. Without any work per job, one worker often takes all nine values. A short computation per job gives the other workers a chance, but no split is guaranteed.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import (
	"fmt"
	"sync"
)

// work is a small, fixed computation per job.
func work(j int) int {
	x := 0
	for i := 0; i < 2000; i++ {
		x += (j + i) % 7
	}
	return x
}

func main() {
	jobs := make(chan int)
	var wg sync.WaitGroup
	counts := make([]int, 3)
	for w := range 3 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			local := 0
			for j := range jobs { // one value reaches one receiver
				local += work(j)
				counts[w]++
			}
			_ = local
		}()
	}
	for i := range 9 {
		jobs <- i
	}
	close(jobs)
	wg.Wait()
	// Prediction: the total is 9. The split between workers is scheduler-dependent.
	fmt.Println("counts:", counts, "total:", counts[0]+counts[1]+counts[2])
}
```

`go run .` always printed `total: 9`. The split changed between runs, for example `counts: [0 0 9] total: 9`, `counts: [1 1 7] total: 9`, `counts: [3 3 3] total: 9`, and `counts: [5 1 3] total: 9`. `go run -race .` was clean.

</details>

---

<a id="exercise-b-not-a-broadcast"></a>
# Exercise B — not a broadcast

Write the broadcast you might have expected: for each job, send it on three separate channels, one per worker. Run it beside Exercise A on the same nine jobs.

**Done when:** the comment says the broadcast delivers 27 receives and Exercise A delivers 9. You can say which program is fan-out. The broadcast's extra channels are closed by the one sender that owns them, once each.

**Hint:** in the broadcast, each worker ranges its own channel, so every job is received three times, once per worker. Count the receives per worker and add them up.

<details>
<summary>Solution</summary>

```go
// broadcast_test.go
package scratch

import (
	"sync"
	"testing"
)

func fanOut(n int) (int, []int) {
	jobs := make(chan int)
	counts := make([]int, n)
	var wg sync.WaitGroup
	for w := range n {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for range jobs {
				counts[w]++
			}
		}()
	}
	for i := range 9 {
		jobs <- i
	}
	close(jobs)
	wg.Wait()
	total := 0
	for _, c := range counts {
		total += c
	}
	return total, counts
}

func broadcast(n int) int {
	chans := make([]chan int, n)
	counts := make([]int, n)
	var wg sync.WaitGroup
	for w := range n {
		chans[w] = make(chan int)
		wg.Add(1)
		go func() {
			defer wg.Done()
			for range chans[w] {
				counts[w]++
			}
		}()
	}
	for i := range 9 { // the one sender owns all three channels
		for w := range n {
			chans[w] <- i
		}
	}
	for w := range n {
		close(chans[w]) // once each
	}
	wg.Wait()
	total := 0
	for _, c := range counts {
		total += c
	}
	return total
}

func TestFanOutIsNotBroadcast(t *testing.T) {
	// Prediction: fan-out delivers each of the 9 jobs once, the broadcast delivers each job to all 3 workers.
	total, counts := fanOut(3)
	if total != 9 {
		t.Errorf("fan-out receives = %d, want 9 (counts %v)", total, counts)
	}
	if got := broadcast(3); got != 27 {
		t.Errorf("broadcast receives = %d, want 27", got)
	}
	t.Logf("fan-out: %v, total %d; broadcast total %d", counts, total, broadcast(3))
}
```

`go test -race -count=20 -v .` passes and logs, for example, `fan-out: [3 3 3], total 9; broadcast total 27`. Exercise A's program is the fan-out.

</details>

---

<a id="exercise-c-merge-with-done"></a>
# Exercise C — Merge with done

Use `fanin.Merge`. Two inputs: one sends `1, 2` and closes, the other sends `10` and closes. `done` is a real channel, closed with `defer` after the range. Sum the merged values.

**Done when:** the sum is 13. The comment says order is not part of the contract, and the set of values is, but the values of one input keep their order relative to each other. `go test ./examples/module-2/fanin`, run from `golang/go-concurrency`, stays green, including `TestMergeStopsWhenConsumerCancels` and `TestMergeStopsWhenConsumerLeavesWhileSending`. You did not edit that package. The scratch test does not use `time.Sleep`.

**Hint:** `defer close(done)` right after `done` is created covers every return path. Collect the merged values and compare them as a set, or sum them, because the interleaving of the two inputs is not fixed.

<details>
<summary>Solution</summary>

```go
// merge_test.go
package scratch

import (
	"testing"

	"github.com/golang-evangelist/handbook/golang/go-concurrency/examples/module-2/fanin"
)

func TestMergeWithDone(t *testing.T) {
	a := make(chan int)
	b := make(chan int)
	go func() {
		defer close(a)
		a <- 1
		a <- 2
	}()
	go func() {
		defer close(b)
		b <- 10
	}()
	done := make(chan struct{})
	defer close(done)
	// Prediction: the order across inputs is not part of the contract; the sum is 1+2+10 = 13.
	// The values of one input keep their order relative to each other.
	sum := 0
	var got []int
	for v := range fanin.Merge(done, a, b) {
		got = append(got, v)
		sum += v
	}
	if sum != 13 {
		t.Fatalf("sum = %d, want 13 (values %v)", sum, got)
	}
}
```

`go test -race -count=20 .` in the scratch package passes. The merged order varied, for example `[1 2 10]`, `[1 10 2]`, and `[10 1 2]`, but `1` always came before `2`, and the sum was always 13.

</details>

---

<a id="exercise-d-a-proxy-with-no-done"></a>
# Exercise D — a proxy with no done

Write a merge whose proxy is `for v := range ch { out <- v }`, with `Wait` then `close(out)`. Leave both inputs open. Read one value from `out` and return. Predict the goroutine count.

**Done when:** the comment says the next `out <- v` blocks, `Done` does not run, and `close(out)` does not run. With a timeout, the test fails by hanging rather than by a passing sleep. The repair is Exercise C's `done`, closed before the consumer gives up, with the proxy `select`ing on `<-done` around the receive and around the send.

**Hint:** after the consumer takes one value and stops reading, each proxy that has a value to forward blocks on `out <- v`. Nothing wakes it. Check the goroutine count, or put the code in `synctest.Test`, which fails when blocked goroutines remain.

<details>
<summary>Solution</summary>

```go
// leaky_test.go
package scratch

import (
	"runtime"
	"sync"
	"testing"
)

func leakyMerge(cs ...<-chan int) <-chan int {
	out := make(chan int)
	var wg sync.WaitGroup
	wg.Add(len(cs))
	for _, c := range cs {
		go func() {
			defer wg.Done()
			for v := range c {
				out <- v // blocks forever once nobody receives
			}
		}()
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}

func infinite(start int) <-chan int {
	c := make(chan int)
	go func() {
		for i := start; ; i++ {
			c <- i
		}
	}()
	return c
}

func TestProxyWithoutDoneLeaks(t *testing.T) {
	base := runtime.NumGoroutine()
	out := leakyMerge(infinite(0), infinite(100))
	<-out // the consumer reads one value and returns
	for range 1000 {
		runtime.Gosched()
	}
	// Prediction: the proxies block on out <- v, Done does not run, and close(out) does not run.
	// Two owners, two proxies, and the closer stay alive: the count is above the baseline.
	after := runtime.NumGoroutine()
	t.Logf("baseline %d, after the consumer left %d", base, after)
	if after <= base {
		t.Fatalf("expected leaked goroutines, baseline %d, after %d", base, after)
	}
}
```

`go test -race -v -count=1 .` passes and logs `baseline 2, after the consumer left 7`: the two owners, the two proxies, and the closer are still there. With `-count=20` each repetition leaks five more goroutines, so the logged baseline grows by 5 each time. The test itself passes because it only observes the leak; a version that waits for the proxies, for example by ranging `out`, hangs until `panic: test timed out`.

</details>

---

<a id="exercise-e-nil-done-consumer-drains"></a>
# Exercise E — nil done, consumer drains

Call your merge, or `Merge`, with a nil `done`. Close both inputs after a known set of sends. Range `out` until it closes. Sum the values.

**Done when:** the comment says a nil case never fires, and nil is safe here because every input closes and the consumer drains. The sum matches the sends. `-race` is clean.

**Hint:** a receive from a nil channel never succeeds, so `case <-done` with `done == nil` is never chosen. The proxies then end only when their inputs close, and the closer closes `out` after that.

<details>
<summary>Solution</summary>

```go
// nildone_test.go
package scratch

import (
	"testing"

	"github.com/golang-evangelist/handbook/golang/go-concurrency/examples/module-2/fanin"
)

func TestNilDoneConsumerDrains(t *testing.T) {
	a := make(chan int)
	b := make(chan int)
	go func() {
		defer close(a)
		for _, v := range []int{1, 2, 3} {
			a <- v
		}
	}()
	go func() {
		defer close(b)
		for _, v := range []int{10, 20} {
			b <- v
		}
	}()
	// Prediction: a nil case never fires. Nil is safe here because both inputs close
	// and the consumer drains out until it closes.
	sum := 0
	for v := range fanin.Merge(nil, a, b) {
		sum += v
	}
	if sum != 36 {
		t.Fatalf("sum = %d, want 36", sum)
	}
}
```

`go test -race -count=20 .` passes, with the sum 1+2+3+10+20 = 36.

</details>

---

<a id="exercise-f-nil-done-consumer-returns"></a>
# Exercise F — nil done, consumer returns

Same nil `done`, but return after the first value, with the inputs left open or still sending.

**Done when:** the comment says the nil `done` cannot unblock `out <- v`, so this is the leak from Exercise D. The kept program passes a real `done`, and the owners of the inputs also `select` on `done`, because an owner that keeps sending on its open input stays blocked on that send. After the consumer closes `done` on its early return, it joins the owners and drains `out` until the closer closes it; only then is the goroutine count compared with the baseline, by polling with `runtime.Gosched()` until a deadline. Counting right after `close(done)` is flaky. No `context` import. No `time.Sleep`.

**Hint:** closing `done` releases the proxies inside `Merge`, but not the goroutines that feed the inputs unless they watch `done` too. Give each owner a `select` with `case <-done` around its send, and let it close its own input when it returns. Join the owners with a `WaitGroup`, drain `out`, and then poll the goroutine count.

<details>
<summary>Solution</summary>

```go
// early_test.go
package scratch

import (
	"runtime"
	"sync"
	"testing"
	"time"

	"github.com/golang-evangelist/handbook/golang/go-concurrency/examples/module-2/fanin"
)

func waitForBaseline(base int) int {
	deadline := time.Now().Add(2 * time.Second)
	for runtime.NumGoroutine() > base && time.Now().Before(deadline) {
		runtime.Gosched()
	}
	return runtime.NumGoroutine()
}

func TestNilDoneEarlyReturnLeaks(t *testing.T) {
	base := runtime.NumGoroutine()
	plainOwner := func() <-chan int {
		c := make(chan int)
		go func() {
			for i := 0; ; i++ {
				c <- i // no done: stays blocked here after the consumer leaves
			}
		}()
		return c
	}
	out := fanin.Merge(nil, plainOwner(), plainOwner())
	<-out // return after the first value
	for range 1000 {
		runtime.Gosched()
	}
	// Prediction: the nil done cannot unblock out <- v, so this is the leak from Exercise D.
	after := runtime.NumGoroutine()
	t.Logf("nil done: baseline %d, after %d", base, after)
	if after <= base {
		t.Fatalf("expected a leak, baseline %d, after %d", base, after)
	}
}

func TestRealDoneOwnersWatchDone(t *testing.T) {
	base := runtime.NumGoroutine()
	done := make(chan struct{})
	var owners sync.WaitGroup
	owner := func() <-chan int {
		c := make(chan int)
		owners.Add(1)
		go func() {
			defer owners.Done()
			defer close(c) // the owner closes its own input
			for i := 0; ; i++ {
				select {
				case c <- i:
				case <-done:
					return
				}
			}
		}()
		return c
	}
	out := fanin.Merge(done, owner(), owner())
	<-out       // the consumer takes the first value
	close(done) // and stops
	owners.Wait()
	for range out { // drain until the closer closes out
	}
	after := waitForBaseline(base)
	t.Logf("real done: baseline %d, after join %d", base, after)
	if after != base {
		t.Fatalf("goroutines = %d, baseline %d", after, base)
	}
}
```

`go test -race -v -count=1 .` passes both tests and logs `nil done: baseline 2, after 7` (two owners, two proxies, and the closer stay alive) and `real done: baseline 7, after join 7`. The first test leaks on purpose, so the second test starts from a higher baseline; what matters is that the second test ends at its own baseline. With `-count=20` both tests passed on every repetition, and the real-`done` test always ended at its baseline. If the owners send without watching `done`, they stay blocked, and the count stays above the baseline.

</details>

---

<a id="level-checklist"></a>
# Level checklist

- [ ] A–F done
- [ ] You can say fan-out is not a broadcast, and you can point at `done` on the send inside the proxy
- [ ] You can say why the owners of the inputs must watch `done` too
- [ ] One closer for the merge output, after `Wait`
