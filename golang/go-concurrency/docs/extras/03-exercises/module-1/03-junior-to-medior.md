# Exercises — Junior to intermediate

> **Level:** junior to intermediate
>
> **Time:** about 60 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — `range`, `close` ends the stream, zero is data, the `ok` result
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. One producer closes the channel it created.

Compare with `Generate`, `TestGenerateSum`, and `TestZeroIsData` in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/). Try each exercise before you open its solution.

---

## Contents

- [Exercise A — send, close, range](#exercise-a-send-close-range)
- [Exercise B — zero stays in the slice](#exercise-b-zero-stays-in-the-slice)
- [Exercise C — the same loop with ok](#exercise-c-the-same-loop-with-ok)
- [Exercise D — stop on close, not on zero](#exercise-d-stop-on-close-not-on-zero)
- [Exercise E — the missing close, written as a comment](#exercise-e-the-missing-close-written-as-a-comment)
- [Exercise F — an empty stream is make then close](#exercise-f-an-empty-stream-is-make-then-close)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-send-close-range"></a>
## Exercise A — send, close, range

Write `generate(n int) <-chan int` that sends `0..n-1` and closes, including when `n == 0`. `sum(in <-chan int) int` ranges until the stream ends. This is the shape of `Generate` and `Sum` in `examples/module-1/pipeline`.

**Done when:** `sum(generate(0)) == 0` and `sum(generate(5)) == 10`, with no `Sleep`.

**Hint:** put `defer close(out)` as the first line of the producer goroutine. It then runs on every return, including when the loop body never runs.

<details>
<summary>Solution</summary>

```go
// generate_test.go
package scratch

import "testing"

func generate(n int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for i := range n {
			out <- i
		}
	}()
	return out
}

func sum(in <-chan int) int {
	s := 0
	for v := range in {
		s += v
	}
	return s
}

func TestGenerateSum(t *testing.T) {
	if got := sum(generate(0)); got != 0 {
		t.Fatalf("n=0: got %d, want 0", got)
	}
	if got := sum(generate(5)); got != 10 {
		t.Fatalf("n=5: got %d, want 10", got)
	}
}
```

</details>

---

<a id="exercise-b-zero-stays-in-the-slice"></a>
## Exercise B — zero stays in the slice

Send `0`, then `1`, then `close`. Collect with `range` into a slice. Match `TestZeroIsData`: length 2, then `0`, then `1`.

**Done when:** the test fails if the `0` is missing, and it fails if a trailing zero appears after `close`.

**Hint:** check the length and each element. A check like "contains 1" passes even when the zero was dropped.

<details>
<summary>Solution</summary>

```go
// zero_test.go
package scratch

import (
	"slices"
	"testing"
)

func TestZeroIsData(t *testing.T) {
	ch := make(chan int)
	go func() {
		defer close(ch)
		ch <- 0
		ch <- 1
	}()
	var got []int
	for v := range ch {
		got = append(got, v)
	}
	if !slices.Equal(got, []int{0, 1}) { // fails on [1] and on [0 1 0]
		t.Fatalf("got %v, want [0 1]", got)
	}
}
```

</details>

---

<a id="exercise-c-the-same-loop-with-ok"></a>
## Exercise C — the same loop with ok

Receive the channel from exercise B with `v, ok := <-ch` instead of `range`. Break when `ok` is false. Append only when `ok` is true.

**Done when:** the slice is again `[0 1]`, and a comment says `ok == false` is the end, while `0, true` is data.

**Hint:** test `ok` before you use `v`. After the end, `v` is the zero value and means nothing.

<details>
<summary>Solution</summary>

```go
// ok_test.go
package scratch

import (
	"slices"
	"testing"
)

func TestOkLoop(t *testing.T) {
	ch := make(chan int)
	go func() {
		defer close(ch)
		ch <- 0
		ch <- 1
	}()
	var got []int
	for {
		v, ok := <-ch
		if !ok { // ok == false: closed and empty, the end of the stream
			break
		}
		got = append(got, v) // 0 with ok == true is data
	}
	if !slices.Equal(got, []int{0, 1}) {
		t.Fatalf("got %v, want [0 1]", got)
	}
}
```

</details>

---

<a id="exercise-d-stop-on-close-not-on-zero"></a>
## Exercise D — stop on close, not on zero

A producer sends `4`, `0`, `2`, then closes. Replace a consumer that `break`s on `v == 0` with a `range`. The collected values are `4`, `0`, `2`.

**Done when:** the test sees all three numbers, in that order, and the consumer has no `v == 0` break.

**Hint:** with the old consumer, the producer would be stuck sending `2` to a receiver that has already left.

<details>
<summary>Solution</summary>

```go
// feed_test.go
package scratch

import (
	"slices"
	"testing"
)

func feed() <-chan int {
	ch := make(chan int)
	go func() {
		defer close(ch)
		for _, q := range []int{4, 0, 2} {
			ch <- q
		}
	}()
	return ch
}

func TestStopOnClose(t *testing.T) {
	var got []int
	for q := range feed() { // ends on close, not on a value
		got = append(got, q)
	}
	if !slices.Equal(got, []int{4, 0, 2}) {
		t.Fatalf("got %v, want [4 0 2]", got)
	}
}
```

</details>

---

<a id="exercise-e-the-missing-close-written-as-a-comment"></a>
## Exercise E — the missing close, written as a comment

Above `generate`, write a comment that shows the body without `defer close`, and state that `range` then waits. Do not run that body in the test. The function you do run closes on every return, including `n == 0`.

**Done when:** the comment names the wait, the running function closes, and `sum(generate(0))` returns.

**Hint:** say what you would observe. In a test, a `range` that never ends hangs until `go test` gives up with `panic: test timed out`.

<details>
<summary>Solution</summary>

```go
// missingclose_test.go
package scratch

import "testing"

// Without the close, the body would be:
//
//	go func() {
//		for i := range n {
//			out <- i
//		}
//	}()
//
// A range over out then waits forever after the last value: nobody will close it.
// A plain program stops with "fatal error: all goroutines are asleep - deadlock!";
// a test hangs until "panic: test timed out".
func generate(n int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for i := range n {
			out <- i
		}
	}()
	return out
}

func TestEmptyGenerateReturns(t *testing.T) {
	count := 0
	for range generate(0) {
		count++
	}
	if count != 0 {
		t.Fatalf("got %d values, want 0", count)
	}
}
```

</details>

---

<a id="exercise-f-an-empty-stream-is-make-then-close"></a>
## Exercise F — an empty stream is make then close

`empty() <-chan int` returns a channel that was made and closed, with no send. `range` on it yields nothing and returns. In a comment, state what `range` does on `var ch chan int`.

**Done when:** a test ranges `empty()` and sees zero values, and the test never ranges a `nil` channel.

**Hint:** `close` right after `make` is allowed. The stream is finished before anyone receives.

<details>
<summary>Solution</summary>

```go
// empty_test.go
package scratch

import "testing"

// empty returns a finished stream with no elements.
// range over a nil channel (var ch chan int) would wait forever instead:
// a nil channel is never closed.
func empty() <-chan int {
	ch := make(chan int)
	close(ch)
	return ch
}

func TestEmptyStream(t *testing.T) {
	n := 0
	for range empty() {
		n++
	}
	if n != 0 {
		t.Fatalf("got %d values, want 0", n)
	}
}
```

</details>

---

<a id="level-checklist"></a>
## Level checklist

**Done when:** all of the following are true.

- [ ] A–F meet their own **Done when** lines
- [ ] A sent `0` is still in the collected values
- [ ] `n == 0` closes and `range` returns
- [ ] `go test -race ./examples/module-1/pipeline` (run from `golang/go-concurrency`) still passes, and your scratch tests pass with `-race`
- [ ] The consumer does not close the channel it ranges
- [ ] The answer does not import another package to notice the end of the stream

---

**Lessons:** [06 — Range over a channel](../../../module-1/06-range-over-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/03-junior-to-medior.md) · [Best practices](../../02-best-practices/module-1/03-junior-to-medior.md) · [Case study](../../04-case-studies/module-1/03-junior-to-medior.md)

**Levels:** ← [02 Junior](02-junior.md) · [Level map](README.md) · [04 Intermediate](04-medior.md) →
