# Exercises — Intermediate to senior

> **Level:** intermediate to senior
>
> **Time:** about 75 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — leaving `range` early blocks the sender; a stage does not close a channel it was given; direction in the API
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. Drain the input. Close only the channel the stage created.

Compare the stage with `Double` and `TestDoubleClosesOwnOutput` in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/). Try each exercise before you open its solution.

---

## Contents

- [Exercise A — double, and close only out](#exercise-a-double-and-close-only-out)
- [Exercise B — a negative does not abandon the sender](#exercise-b-a-negative-does-not-abandon-the-sender)
- [Exercise C — the signature refuses close](#exercise-c-the-signature-refuses-close)
- [Exercise D — the owner's close runs](#exercise-d-the-owners-close-runs)
- [Exercise E — generate, double, sum](#exercise-e-generate-double-sum)
- [Exercise F — merge two sorted streams](#exercise-f-merge-two-sorted-streams)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-double-and-close-only-out"></a>
## Exercise A — double, and close only out

Write `Double(in <-chan int) <-chan int`. Range `in`, send `v*2` on a channel you made, and `defer close` that channel. Do not close `in`.

**Done when:** `Sum(Double(Generate(4)))` is `12`, the same total as `TestDoubleClosesOwnOutput`, and `Double` contains no `close(in)`.

**Hint:** the stage's `range` ends when the owner of `in` closes it. Its own `defer close(out)` then passes that end downstream.

<details>
<summary>Solution</summary>

```go
// double_test.go
package scratch

import "testing"

func Generate(n int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for i := range n {
			out <- i
		}
	}()
	return out
}

func Double(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out) // the only channel this stage closes
		for v := range in {
			out <- v * 2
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

func TestDouble(t *testing.T) {
	if got := Sum(Double(Generate(4))); got != 12 {
		t.Fatalf("got %d, want 12", got)
	}
}
```

</details>

---

<a id="exercise-b-a-negative-does-not-abandon-the-sender"></a>
## Exercise B — a negative does not abandon the sender

`KeepPositive(in <-chan int) <-chan int` forwards values that are `>= 0`. On a negative value it does not `return`. It keeps ranging until `in` ends, then closes its own output.

Feed `8, 4, -1, 2` from an owner that `defer close`s the input. Collect the output.

**Done when:** the collected values are `8`, `4`, `2`, the `range` over the output ends, and a comment shows the early `return` you did not ship, with the words "the next send blocks".

**Hint:** `continue` skips a value and keeps receiving. `return` stops receiving, and the owner is left holding its next value.

<details>
<summary>Solution</summary>

```go
// keeppositive_test.go
package scratch

import (
	"slices"
	"testing"
)

// Not shipped:
//
//	if v < 0 {
//		return // stops receiving: the next send blocks, and the owner's close never runs
//	}
func KeepPositive(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			if v < 0 {
				continue // still received; the owner can move on
			}
			out <- v
		}
	}()
	return out
}

func feed(vals ...int) <-chan int {
	in := make(chan int)
	go func() {
		defer close(in)
		for _, v := range vals {
			in <- v
		}
	}()
	return in
}

func TestKeepPositive(t *testing.T) {
	var got []int
	for v := range KeepPositive(feed(8, 4, -1, 2)) {
		got = append(got, v)
	}
	if !slices.Equal(got, []int{8, 4, 2}) {
		t.Fatalf("got %v, want [8 4 2]", got)
	}
}
```

</details>

---

<a id="exercise-c-the-signature-refuses-close"></a>
## Exercise C — the signature refuses close

Change any draft of `KeepPositive` that took `chan int` so the parameter is `<-chan int` and the result is `<-chan int`. Write `close(in)` inside the function once, run `go vet`, and read the error. Then delete the line and keep the error message in a comment.

**Done when:** the file that `go test` builds has both directional types, and the only `close` in `KeepPositive` is `close` of the channel `KeepPositive` created.

**Hint:** the compiler error starts with `invalid operation: cannot close receive-only channel`.

<details>
<summary>Solution</summary>

```go
// signature_test.go
package scratch

import "testing"

// KeepPositive takes a receive-only input. Writing close(in) here fails with:
// invalid operation: cannot close receive-only channel in (variable of type <-chan int)
func KeepPositive(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			if v >= 0 {
				out <- v
			}
		}
	}()
	return out
}

func TestSignature(t *testing.T) {
	in := make(chan int) // the owner keeps chan int
	go func() {
		defer close(in)
		in <- -3
		in <- 5
	}()
	var out <-chan int = KeepPositive(in) // the caller only gets receive permission
	n := 0
	for v := range out {
		if v != 5 {
			t.Fatalf("got %d, want 5", v)
		}
		n++
	}
	if n != 1 {
		t.Fatalf("got %d values, want 1", n)
	}
}
```

</details>

---

<a id="exercise-d-the-owners-close-runs"></a>
## Exercise D — the owner's close runs

The owner sends `8, 4, -1, 2`, then closes the input with a plain `close(in)` statement, then sends on `ack`. The stage is `KeepPositive` from exercise B. The test ranges the stage output, then receives `ack`.

Do not use `defer close(in)` here. A deferred close runs only when the owner function returns, which is after the `ack` send. The test receives `ack` only after the stage output has ended, and the output ends only after `in` is closed. With `defer`, each side waits for the other: the program deadlocks on every run.

**Done when:** the receive of `ack` happens, which means the owner was not left blocked in a send. A comment says an early `return` in the stage would leave this receive waiting.

**Hint:** write down the order of events: last send received, `close(in)`, the stage's `range` ends, `close(out)`, the test's `range` ends, `ack`.

<details>
<summary>Solution</summary>

```go
// ack_test.go
package scratch

import (
	"slices"
	"testing"
)

func KeepPositive(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			if v >= 0 {
				out <- v
			}
		}
	}()
	return out
}

func TestOwnersCloseRuns(t *testing.T) {
	in := make(chan int)
	ack := make(chan struct{})
	go func() {
		for _, v := range []int{8, 4, -1, 2} {
			in <- v
		}
		close(in) // a plain statement, not defer: it must run before the ack send
		ack <- struct{}{}
	}()

	var got []int
	for v := range KeepPositive(in) {
		got = append(got, v)
	}
	// An early return in the stage would leave the owner stuck on "in <- 2",
	// and this receive would wait forever.
	<-ack
	if !slices.Equal(got, []int{8, 4, 2}) {
		t.Fatalf("got %v, want [8 4 2]", got)
	}
}
```

</details>

---

<a id="exercise-e-generate-double-sum"></a>
## Exercise E — generate, double, sum

Wire `Generate` into `Double` into `Sum` for `n == 0` and `n == 4`. `Generate` closes its channel. `Double` closes only the doubled channel. `Sum` closes nothing.

**Done when:** the sums are `0` and `12`, and each function's parameters match the directions in `examples/module-1/pipeline`.

**Hint:** for `n == 0`, every stage must still close or return. One missing `close` and the test hangs.

<details>
<summary>Solution</summary>

```go
// wire_test.go
package scratch

import "testing"

func Generate(n int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for i := range n {
			out <- i
		}
	}()
	return out
}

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

func Sum(in <-chan int) int { // closes nothing
	s := 0
	for v := range in {
		s += v
	}
	return s
}

func TestWire(t *testing.T) {
	for _, c := range []struct{ n, want int }{{0, 0}, {4, 12}} {
		if got := Sum(Double(Generate(c.n))); got != c.want {
			t.Errorf("n=%d: got %d, want %d", c.n, got, c.want)
		}
	}
}
```

</details>

---

<a id="exercise-f-merge-two-sorted-streams"></a>
## Exercise F — merge two sorted streams

`Merge(a, b <-chan int) <-chan int` merges two input streams, each sorted ascending, into one sorted output stream. Each input is owned and closed by its own producer. `Merge` closes only its output. Track each input with `v, ok := <-a`. Do not use `select`.

**Done when:**

- `Merge(gen(1, 4, 9), gen(2, 3, 10, 11))` collects `[1 2 3 4 9 10 11]`
- two empty inputs give an empty output, and one empty input gives the other input unchanged
- duplicates are kept: `Merge(gen(1, 1), gen(1))` collects `[1 1 1]`
- both inputs are read to the end, so both producers can finish
- `go test -race -count=50` is clean

**Hint:** keep the current head of each input and its `ok` flag. Send the smaller head, then receive the next value from that input only. Waiting on `a` while `b` holds a value is not a deadlock, because each producer runs in its own goroutine.

<details>
<summary>Solution</summary>

```go
// merge_test.go
package scratch

import (
	"slices"
	"testing"
)

func Merge(a, b <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		va, okA := <-a
		vb, okB := <-b
		for okA || okB {
			if okA && (!okB || va <= vb) {
				out <- va
				va, okA = <-a
			} else {
				out <- vb
				vb, okB = <-b
			}
		}
	}()
	return out
}

func gen(vals ...int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for _, v := range vals {
			out <- v
		}
	}()
	return out
}

func collect(in <-chan int) []int {
	var got []int
	for v := range in {
		got = append(got, v)
	}
	return got
}

func TestMerge(t *testing.T) {
	cases := []struct {
		a, b, want []int
	}{
		{[]int{1, 4, 9}, []int{2, 3, 10, 11}, []int{1, 2, 3, 4, 9, 10, 11}},
		{nil, nil, nil},
		{nil, []int{5, 6}, []int{5, 6}},
		{[]int{5, 6}, nil, []int{5, 6}},
		{[]int{1, 1}, []int{1}, []int{1, 1, 1}},
	}
	for _, c := range cases {
		got := collect(Merge(gen(c.a...), gen(c.b...)))
		if !slices.Equal(got, c.want) {
			t.Errorf("Merge(%v, %v) = %v, want %v", c.a, c.b, got, c.want)
		}
	}
}
```

The loop ends only when both `ok` flags are false, so both inputs have been read to their `close`. Neither producer is left blocked.

</details>

---

<a id="level-checklist"></a>
## Level checklist

**Done when:** all of the following are true.

- [ ] A–F meet their own **Done when** lines
- [ ] No stage closes a channel it was given
- [ ] An early match still leaves the input ranged to the end
- [ ] Returned channels are `<-chan T`
- [ ] `go test -race` is clean on the scratch package, and on `./examples/module-1/pipeline` run from `golang/go-concurrency`
- [ ] The answer does not import another package to stop the sender

---

**Lessons:** [05 — Channel directions](../../../module-1/05-channel-directions.md) · [06 — Range over a channel](../../../module-1/06-range-over-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/05-medior-to-senior.md) · [Best practices](../../02-best-practices/module-1/05-medior-to-senior.md) · [Case study](../../04-case-studies/module-1/05-medior-to-senior.md)

**Levels:** ← [04 Intermediate](04-medior.md) · [Level map](README.md) · [06 Senior](06-senior.md) →
