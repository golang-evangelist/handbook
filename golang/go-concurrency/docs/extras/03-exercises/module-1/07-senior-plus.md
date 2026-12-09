# Exercises — Senior+

> **Level:** senior+
>
> **Time:** about 2 hours
>
> **Material:** [module 1](../../../module-1/README.md) — the limit of a channel inside one process, buffer capacity, fan-in with one closer
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. A channel does not become those tools by being placed next to them.

Stay on sends, receives, buffers, and `close`. Exercise E measures, and exercise F puts the whole module together. Try each exercise before you open its solution.

---

## Contents

- [Exercise A — three handlers, three channels](#exercise-a-three-handlers-three-channels)
- [Exercise B — the buffer is n slots in this process](#exercise-b-the-buffer-is-n-slots-in-this-process)
- [Exercise C — close does not free a different send](#exercise-c-close-does-not-free-a-different-send)
- [Exercise D — the same id sent twice is two values](#exercise-d-the-same-id-sent-twice-is-two-values)
- [Exercise E — measure what capacity costs](#exercise-e-measure-what-capacity-costs)
- [Exercise F — capstone: N producers, one closer, a pipeline](#exercise-f-capstone-n-producers-one-closer-a-pipeline)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-three-handlers-three-channels"></a>
## Exercise A — three handlers, three channels

An owner has ids `10` and `20`. Three handler goroutines each range their own `<-chan int`. Put the three input channels in a slice of `chan<- int`. For each id, the owner loops over the slice and sends the id on every channel. After the loop, the owner closes each channel once. When its `range` ends, each handler sends the slice it collected on its own result channel.

**Done when:** each handler's slice is `[10 20]`, and a comment says one shared channel would have given each id to only one handler.

**Hint:** a value sent on a channel is received exactly once. To deliver one id to three handlers, the owner sends three times.

<details>
<summary>Solution</summary>

```go
// handlers_test.go
package scratch

import (
	"slices"
	"testing"
)

func TestThreeHandlers(t *testing.T) {
	const handlers = 3
	inputs := make([]chan<- int, handlers)
	results := make([]chan []int, handlers)
	for i := range handlers {
		in := make(chan int)
		res := make(chan []int)
		inputs[i], results[i] = in, res
		go func() {
			var got []int
			for id := range in {
				got = append(got, id)
			}
			res <- got
		}()
	}

	// One shared channel would give each id to only one handler.
	for _, id := range []int{10, 20} {
		for _, in := range inputs {
			in <- id
		}
	}
	for _, in := range inputs {
		close(in) // the owner closes each channel once
	}

	for i, res := range results {
		if got := <-res; !slices.Equal(got, []int{10, 20}) {
			t.Errorf("handler %d got %v, want [10 20]", i, got)
		}
	}
}
```

</details>

---

<a id="exercise-b-the-buffer-is-n-slots-in-this-process"></a>
## Exercise B — the buffer is n slots in this process

Use `make(chan int, 2)`. Send two values from the test goroutine with no receiver. Start a goroutine for the third send, then receive three times. A comment says the two queued values disappear if the process exits before those receives, and that the channel is not a journal.

**Done when:** the test receives three values, the comment names process exit, and the capacity is `2`, not a stand-in for disk.

**Hint:** the third send would block the test goroutine, because nobody is receiving yet. That is why it runs in its own goroutine.

<details>
<summary>Solution</summary>

```go
// buffer_test.go
package scratch

import "testing"

func TestBufferIsMemory(t *testing.T) {
	ch := make(chan int, 2)
	ch <- 1 // queued in this process's memory
	ch <- 2 // queued; the buffer is now full
	// If the process exited here, 1 and 2 would be gone. The channel is not a journal.
	go func() { ch <- 3 }() // would block the test goroutine: nobody receives yet

	sum := 0
	for range 3 {
		sum += <-ch
	}
	if sum != 6 {
		t.Fatalf("sum = %d, want 6", sum)
	}
}
```

</details>

---

<a id="exercise-c-close-does-not-free-a-different-send"></a>
## Exercise C — close does not free a different send

A goroutine receives one id from `orders`, then sends it on `audit`, then signals `finished`. If nobody receives on `audit`, that goroutine stays blocked after it has left `orders`. Closing `orders` does not complete the `audit` send. The test sends the id, receives it from `audit`, receives from `finished`, and only then closes `orders`.

**Done when:** the test observes the id on `audit`, a comment says `close(orders)` is not what unblocked `audit`, and the goroutine returns because all of its channel operations completed.

**Hint:** `close` affects receivers of the channel being closed, and nothing else. A goroutine blocked in a send on another channel never notices it.

<details>
<summary>Solution</summary>

```go
// audit_test.go
package scratch

import "testing"

func TestCloseDoesNotFreeAudit(t *testing.T) {
	orders := make(chan int)
	audit := make(chan int)
	finished := make(chan struct{})
	go func() {
		id := <-orders
		audit <- id // blocks until someone receives on audit; close(orders) cannot help
		finished <- struct{}{}
	}()

	orders <- 7
	if got := <-audit; got != 7 { // this receive is what unblocked the audit send
		t.Fatalf("audit got %d, want 7", got)
	}
	<-finished
	close(orders) // after the goroutine finished; it did not unblock anything
}
```

</details>

---

<a id="exercise-d-the-same-id-sent-twice-is-two-values"></a>
## Exercise D — the same id sent twice is two values

Send `42` twice on one channel, close, and range. The slice has length 2. Then change the owner so a map only that goroutine touches records `42`, and the second send is skipped. Range again.

**Done when:** the first test slice is `[42 42]`, the second is `[42]`, and a comment says the channel did not collapse the pair. The map is not shared with another goroutine.

**Hint:** deduplication is a decision of the owner, made before the send. The channel delivers whatever it is given.

<details>
<summary>Solution</summary>

```go
// dedup_test.go
package scratch

import (
	"slices"
	"testing"
)

func send(ids []int, dedup bool) <-chan int {
	ch := make(chan int)
	go func() {
		defer close(ch)
		seen := map[int]bool{} // touched only by this goroutine
		for _, id := range ids {
			if dedup && seen[id] {
				continue
			}
			seen[id] = true
			ch <- id
		}
	}()
	return ch
}

func collect(in <-chan int) []int {
	var got []int
	for v := range in {
		got = append(got, v)
	}
	return got
}

func TestSameIDTwice(t *testing.T) {
	// The channel did not collapse the pair: two sends are two values.
	if got := collect(send([]int{42, 42}, false)); !slices.Equal(got, []int{42, 42}) {
		t.Fatalf("got %v, want [42 42]", got)
	}
	if got := collect(send([]int{42, 42}, true)); !slices.Equal(got, []int{42}) {
		t.Fatalf("got %v, want [42]", got)
	}
}
```

</details>

---

<a id="exercise-e-measure-what-capacity-costs"></a>
## Exercise E — measure what capacity costs

Write `transfer(capacity, n int) int`: one goroutine sends `0 … n-1` on `make(chan int, capacity)` and closes it, and the caller ranges the channel and returns the sum. Write a test for the sum, then a benchmark with one sub-benchmark per capacity: `0`, `1`, `16`, `1024`.

Benchmarks use the standard `testing.B` type. The lessons did not cover it; you need only `b.Run` for each sub-benchmark and `for b.Loop()` around the measured call. Run:

```bash
go test -run TestTransfer -bench Capacity -benchtime=200x
```

**Done when:** `transfer(0, 10_000)` and `transfer(1024, 10_000)` both return `49995000`, the benchmark prints four lines, and you can say in one sentence why capacity `0` is the slowest.

**Hint:** with capacity `0`, every value needs both goroutines at the channel at the same moment, which means a hand-off between them for each value. A buffer lets the sender run ahead and fill several slots per switch. Capacity changes speed, never the result.

<details>
<summary>Solution</summary>

```go
// capacity_test.go
package scratch

import (
	"fmt"
	"testing"
)

func transfer(capacity, n int) int {
	ch := make(chan int, capacity)
	go func() {
		defer close(ch)
		for i := range n {
			ch <- i
		}
	}()
	sum := 0
	for v := range ch {
		sum += v
	}
	return sum
}

func TestTransfer(t *testing.T) {
	for _, c := range []int{0, 1, 16, 1024} {
		if got := transfer(c, 10_000); got != 49_995_000 {
			t.Errorf("capacity %d: got %d, want 49995000", c, got)
		}
	}
}

func BenchmarkCapacity(b *testing.B) {
	for _, c := range []int{0, 1, 16, 1024} {
		b.Run(fmt.Sprintf("cap=%d", c), func(b *testing.B) {
			for b.Loop() {
				transfer(c, 10_000)
			}
		})
	}
}
```

One run on Go 1.27.3, linux/amd64, 8 CPUs (your numbers will differ):

```text
BenchmarkCapacity/cap=0-8         	     200	   1879921 ns/op
BenchmarkCapacity/cap=1-8         	     200	   1543275 ns/op
BenchmarkCapacity/cap=16-8        	     200	    686956 ns/op
BenchmarkCapacity/cap=1024-8      	     200	    645618 ns/op
```

The sum is the same for every capacity. Capacity `0` needs a hand-off for each value; a larger buffer lets the sender fill many slots before the receiver runs, so there are fewer switches per value. Capacity is a performance setting here, not a correctness fix.

</details>

---

<a id="exercise-f-capstone-n-producers-one-closer-a-pipeline"></a>
## Exercise F — capstone: N producers, one closer, a pipeline

Build a three-stage pipeline:

- `Produce(n, k int) <-chan int` starts `n` producer goroutines. Producer `p` sends `p*k + i` for `i` in `0 … k-1` on one shared output channel. Each producer then sends on a completion channel. One closer goroutine receives `n` completions and only then closes the output. No producer closes it.
- `Square(in <-chan int) <-chan int` sends `v*v` for each value and closes only its own output.
- `Sum(in <-chan int) int` ranges and adds. It closes nothing.

**Done when:**

- `Sum(Square(Produce(n, 100)))` equals `(m-1)·m·(2m-1)/6` with `m = n·100`, for `n` = `0`, `1`, `3`, `8`
- `n == 0` returns `0` and does not hang
- after each pipeline the goroutine count returns to the value it had before the call
- `go test -race -count=20` is clean

**Hint:** start from exercise E of the senior level, which already has two senders and one closer. Replace the fixed two receives with a loop over `n`. Then check each stage against the rule "close only what you created".

<details>
<summary>Solution</summary>

```go
// capstone_test.go
package scratch

import (
	"runtime"
	"testing"
	"time"
)

func Produce(n, k int) <-chan int {
	out := make(chan int)
	done := make(chan struct{})
	for p := range n {
		go func() {
			for i := range k {
				out <- p*k + i
			}
			done <- struct{}{} // this producer is finished; it does not close out
		}()
	}
	go func() {
		for range n {
			<-done
		}
		close(out) // the only closer, after every producer finished
	}()
	return out
}

func Square(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			out <- v * v
		}
	}()
	return out
}

func Sum(in <-chan int) int {
	s := 0
	for v := range in {
		s += v
	}
	return s
}

// settle polls the goroutine count until it is at most want, or the deadline passes.
// It only measures: it never orders program logic.
func settle(want int) int {
	deadline := time.Now().Add(2 * time.Second)
	n := runtime.NumGoroutine()
	for n > want && time.Now().Before(deadline) {
		runtime.Gosched()
		n = runtime.NumGoroutine()
	}
	return n
}

func TestCapstone(t *testing.T) {
	const k = 100
	for _, n := range []int{0, 1, 3, 8} {
		base := runtime.NumGoroutine()
		m := n * k
		want := (m - 1) * m * (2*m - 1) / 6
		if got := Sum(Square(Produce(n, k))); got != want {
			t.Errorf("n=%d: got %d, want %d", n, got, want)
		}
		if g := settle(base); g != base {
			t.Errorf("n=%d: goroutines = %d, want %d", n, g, base)
		}
	}
}
```

Producers send their values in an interleaved order, but the sum does not depend on order. For `n == 0`, the closer's loop runs zero times and closes the output at once, so every stage ends.

</details>

---

<a id="level-checklist"></a>
## Level checklist

**Done when:** all of the following are true.

- [ ] A–F meet their own **Done when** lines
- [ ] No handler shares a data channel with another handler and still expects every id
- [ ] The buffer comment names memory in this process, not durability
- [ ] A repeated send is visible as a repeated value unless the owner skips it
- [ ] You can explain a capacity benchmark without calling the buffer a fix
- [ ] `go test -race` is clean, with no `Sleep` used as a wait
- [ ] Nothing in the scratch module imports `sync` or `golang.org/x/sync/errgroup` as the repair

---

**Lessons:** [08 — Summary and exercises](../../../module-1/08-module-1-summary-and-exercises.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/07-senior-plus.md) · [Best practices](../../02-best-practices/module-1/07-senior-plus.md) · [Case study](../../04-case-studies/module-1/07-senior-plus.md)

**Levels:** ← [06 Senior](06-senior.md) · [Level map](README.md)
