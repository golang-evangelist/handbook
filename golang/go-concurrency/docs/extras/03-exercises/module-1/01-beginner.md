# Exercises — Beginner

> **Level:** beginner
>
> **Time:** about 45 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — what `go` does, `main` receives, `make` versus `nil`, an unbuffered send and receive meet
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`, and `close`. The caller receives.

Write these in a scratch module. `main` or the test has to receive. `Sleep` is not the wait. Try each exercise before you open its solution.

---

## Contents

- [Exercise A — main receives the line](#exercise-a-main-receives-the-line)
- [Exercise B — a sum through a channel](#exercise-b-a-sum-through-a-channel)
- [Exercise C — nil is not make](#exercise-c-nil-is-not-make)
- [Exercise D — the unbuffered meeting](#exercise-d-the-unbuffered-meeting)
- [Exercise E — delete the sleep](#exercise-e-delete-the-sleep)
- [Exercise F — two results, two receives](#exercise-f-two-results-two-receives)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-main-receives-the-line"></a>
## Exercise A — main receives the line

A goroutine sends the string `"ready"`. `main` receives it and prints it, then returns. Use `make(chan string)`. No `Sleep`.

**Done when:** ten runs in a row each print `ready`, and the file contains a receive in `main`.

**Hint:** the receive `<-ready` is the wait. `main` cannot return before that receive completes, and it cannot complete before the goroutine sends.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import "fmt"

func main() {
	ready := make(chan string)
	go func() {
		ready <- "ready"
	}()
	fmt.Println(<-ready)
}
```

Check it with `for i in $(seq 10); do go run .; done`. Every run prints `ready`, because `main` is blocked on the receive until the goroutine sends.

</details>

---

<a id="exercise-b-a-sum-through-a-channel"></a>
## Exercise B — a sum through a channel

`sum(nums []int) int` starts one goroutine. That goroutine adds the slice and sends the total. `sum` receives the total and returns it. The caller never reads a shared total.

**Done when:** a test checks `[]int{}`, `[]int{0}`, and `[]int{1, 2, 3}`, and `go test -race` is clean.

**Hint:** keep the running total in a local variable inside the goroutine. Only the finished total crosses the channel.

<details>
<summary>Solution</summary>

```go
// sum_test.go
package scratch

import "testing"

func sum(nums []int) int {
	total := make(chan int)
	go func() {
		s := 0
		for _, n := range nums {
			s += n
		}
		total <- s
	}()
	return <-total
}

func TestSum(t *testing.T) {
	cases := []struct {
		in   []int
		want int
	}{
		{[]int{}, 0},
		{[]int{0}, 0},
		{[]int{1, 2, 3}, 6},
	}
	for _, c := range cases {
		if got := sum(c.in); got != c.want {
			t.Errorf("sum(%v) = %d, want %d", c.in, got, c.want)
		}
	}
}
```

`s` belongs to the goroutine. The value `sum` returns is the one it received, so there is no shared write and `-race` stays quiet.

</details>

---

<a id="exercise-c-nil-is-not-make"></a>
## Exercise C — nil is not make

Write `mustMake() chan int` so it always returns `make(chan int)`. Above it, a comment states that `var ch chan int` is `nil`, and that send and receive on `nil` block forever. Do not receive on a `nil` channel inside the test. Do not call `close`.

**Done when:** the comment is present, a test checks that `mustMake()` is not `nil`, has capacity `0`, and carries one value from a goroutine to the test, and every channel in your tests for A, B, D, E, and F comes from `make` or `mustMake`.

**Hint:** you can compare a channel with `nil` without sending or receiving on it. That comparison is safe; a receive on a `nil` channel is not.

<details>
<summary>Solution</summary>

```go
// mustmake_test.go
package scratch

import "testing"

// var ch chan int leaves ch nil. A send or a receive on a nil channel
// blocks forever. make creates the channel a sender and a receiver can meet on.
func mustMake() chan int {
	return make(chan int)
}

func TestMustMake(t *testing.T) {
	ch := mustMake()
	if ch == nil {
		t.Fatal("mustMake returned a nil channel")
	}
	if cap(ch) != 0 {
		t.Fatalf("cap = %d, want 0 (unbuffered)", cap(ch))
	}
	go func() { ch <- 7 }()
	if got := <-ch; got != 7 {
		t.Fatalf("got %d, want 7", got)
	}
}
```

</details>

---

<a id="exercise-d-the-unbuffered-meeting"></a>
## Exercise D — the unbuffered meeting

Send `42` on `make(chan int)` from a goroutine. Receive it in the test. In a comment, write the two-line version that sends and then receives in the same goroutine, and write what that version does: the receive never runs.

**Done when:** the test gets `42` without `Sleep`, and the comment is the only place the same-goroutine send appears.

**Hint:** an unbuffered send waits until another goroutine receives. In the same goroutine, nobody can.

<details>
<summary>Solution</summary>

```go
// meet_test.go
package scratch

import "testing"

func TestUnbufferedMeeting(t *testing.T) {
	ch := make(chan int)
	go func() { ch <- 42 }()
	if got := <-ch; got != 42 {
		t.Fatalf("got %d, want 42", got)
	}
	// Never in one goroutine:
	//   ch <- 42  // blocks forever: no other goroutine will receive
	//   v := <-ch // never runs
}
```

As a plain program, that two-line version stops with `fatal error: all goroutines are asleep - deadlock!`. Inside a test it hangs until the test timeout.

</details>

---

<a id="exercise-e-delete-the-sleep"></a>
## Exercise E — delete the sleep

Start from this shape and replace the wait:

```go
go func() { result = "done" }()
time.Sleep(time.Millisecond)
```

The goroutine sends `"done"`. The test receives it. Delete the package-level `result` if the receive makes it unused.

**Done when:** `grep Sleep` in the scratch module finds nothing except a comment that says not to use it, and the test still sees `"done"`.

**Hint:** turn the package-level variable into a channel that lives inside the test.

<details>
<summary>Solution</summary>

```go
// sleep_test.go
package scratch

import "testing"

func TestNoSleep(t *testing.T) {
	result := make(chan string)
	go func() { result <- "done" }()
	if got := <-result; got != "done" {
		t.Fatalf("got %q, want %q", got, "done")
	}
}
```

The old version also had a data race: `go test -race` reports the write in the goroutine against the read in the test. The receive removes both problems.

</details>

---

<a id="exercise-f-two-results-two-receives"></a>
## Exercise F — two results, two receives

Start two goroutines. Each sends its own string on its own channel. The test receives both. You choose the order of the receives. Do not read a shared `var msg string`.

**Done when:** the test always observes both strings, on every run, and the two sends are on two channels.

```go
a := make(chan string)
b := make(chan string)
go func() { a <- "left" }()
go func() { b <- "right" }()
_, _ = <-a, <-b
```

**Hint:** the order of the receives does not have to match the order in which the goroutines run. If `b` sends first, it simply waits until the test receives from `b`.

<details>
<summary>Solution</summary>

```go
// two_test.go
package scratch

import "testing"

func TestTwoResults(t *testing.T) {
	left := make(chan string)
	right := make(chan string)
	go func() { left <- "left" }()
	go func() { right <- "right" }()
	l, r := <-left, <-right
	if l != "left" || r != "right" {
		t.Fatalf("got %q and %q", l, r)
	}
}
```

Run it with `go test -race -count=50`. Both strings arrive on every run, whatever order the goroutines were scheduled in.

</details>

---

<a id="level-checklist"></a>
## Level checklist

**Done when:** all of the following are true.

- [ ] A–F meet their own **Done when** lines
- [ ] `go test -race` is clean on the scratch package
- [ ] Every channel used in a test comes from `make`
- [ ] `main` or the test receives every value the exercise claims to observe
- [ ] No `time.Sleep`, and no `close` added as a completion trick
- [ ] The answer does not import another package to wait

---

**Lessons:** [01 — Goroutines](../../../module-1/01-goroutines.md) · [02 — Channels](../../../module-1/02-channels.md) · [03 — Unbuffered channels](../../../module-1/03-unbuffered-channels.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/01-beginner.md) · [Best practices](../../02-best-practices/module-1/01-beginner.md) · [Case study](../../04-case-studies/module-1/01-beginner.md)

**Levels:** [Level map](README.md) · [02 Junior](02-junior.md) →
