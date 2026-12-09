# Exercises — Junior

> **Level:** junior
>
> **Time:** about 60 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — buffered versus unbuffered, capacity is the design, a full buffer blocks, direction in the type
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. Receive a known count. Do not end a stream with `close` yet.

Try each exercise before you open its solution.

---

## Contents

- [Exercise A — two slots, then a third send](#exercise-a-two-slots-then-a-third-send)
- [Exercise B — write the sentence for n](#exercise-b-write-the-sentence-for-n)
- [Exercise C — direction in the functions](#exercise-c-direction-in-the-functions)
- [Exercise D — send without consulting len](#exercise-d-send-without-consulting-len)
- [Exercise E — pick zero or n on purpose](#exercise-e-pick-zero-or-n-on-purpose)
- [Exercise F — one buffer, two types](#exercise-f-one-buffer-two-types)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-two-slots-then-a-third-send"></a>
## Exercise A — two slots, then a third send

Create `make(chan string, 2)`. From the test goroutine, send `"A"` and `"B"` with no receiver running, then receive both. After that, start a goroutine that sends `"C"`, and receive `"C"` in the test as well.

**Done when:** a comment says why the first two sends return, and why a third send in the test goroutine, written before any receive, would block forever.

**Hint:** count the free slots before each send. Then ask which goroutine could free a slot if the buffer were full.

<details>
<summary>Solution</summary>

```go
// slots_test.go
package scratch

import "testing"

func TestTwoSlots(t *testing.T) {
	// Capacity 2: each of the first two sends takes a free slot and returns.
	// No receiver is needed for that. A third send here, before any receive,
	// would find the buffer full and block forever: the only goroutine that
	// could receive is this one, and it would be stuck in the send.
	skus := make(chan string, 2)
	skus <- "A"
	skus <- "B"
	if a, b := <-skus, <-skus; a != "A" || b != "B" {
		t.Fatalf("got %q %q, want A B", a, b)
	}

	go func() { skus <- "C" }()
	if c := <-skus; c != "C" {
		t.Fatalf("got %q, want C", c)
	}
}
```

</details>

---

<a id="exercise-b-write-the-sentence-for-n"></a>
## Exercise B — write the sentence for n

Choose a capacity for a `chan int` used by a test that sends five values. The comment must say what `n` holds and what send `n+1` does. Do not use a capacity of `1_000_000` or any other number you cannot explain as a burst.

**Done when:** the comment names `n` and `n+1`, the test receives all five values, and a search of the file finds no six-digit capacity.

**Hint:** if all five sends happen in the test goroutine before any receive, the capacity has to hold all five. Capacity 5 is then a sentence, not a guess.

<details>
<summary>Solution</summary>

```go
// burst_test.go
package scratch

import "testing"

func TestFiveValues(t *testing.T) {
	// n == 5: the five test values may sit in the buffer before the test receives.
	// Send n+1 (a sixth value) would block until a receive frees a slot.
	vals := make(chan int, 5)
	for i := range 5 {
		vals <- i
	}
	sum := 0
	for range 5 {
		sum += <-vals
	}
	if sum != 10 {
		t.Fatalf("sum = %d, want 10", sum)
	}
}
```

</details>

---

<a id="exercise-c-direction-in-the-functions"></a>
## Exercise C — direction in the functions

`scan(ch chan<- string, sku string)` only sends. `record(ch <-chan string) string` receives one SKU and returns it. The test makes `chan string`, starts `scan` in a goroutine, and calls `record` with that channel.

**Done when:** the test gets the SKU back, and adding `ch <- "ack"` inside `record` is a compile error you have not committed. A comment says the conversion did not allocate a second channel.

**Hint:** try the forbidden send once, read the compiler error, then delete it and keep the message in a comment.

<details>
<summary>Solution</summary>

```go
// direction_test.go
package scratch

import "testing"

// scan only sends.
func scan(ch chan<- string, sku string) {
	ch <- sku
}

// record only receives. Adding ch <- "ack" here fails to compile with:
// invalid operation: cannot send to receive-only channel <-chan string ch (variable of type <-chan string)
func record(ch <-chan string) string {
	return <-ch
}

func TestDirection(t *testing.T) {
	// Passing ch to scan and record converts its type at each call.
	// Both functions see the same channel; nothing is allocated or copied.
	ch := make(chan string)
	go scan(ch, "4011")
	if got := record(ch); got != "4011" {
		t.Fatalf("got %q, want 4011", got)
	}
}
```

</details>

---

<a id="exercise-d-send-without-consulting-len"></a>
## Exercise D — send without consulting len

Two goroutines each send one `int` on `make(chan int, 1)`. The test receives twice. There is no `len` check before either send. The sum is `3` if the values are `1` and `2`. The order of the two receives is not asserted.

**Done when:** the test's sum is `3` under `go test -race`, and the exercise file does not call `len`.

**Hint:** one goroutine finds the free slot, the other waits in its send until the test receives. The send does the waiting for you.

<details>
<summary>Solution</summary>

```go
// nolen_test.go
package scratch

import "testing"

func TestSendWithoutLen(t *testing.T) {
	ch := make(chan int, 1)
	go func() { ch <- 1 }()
	go func() { ch <- 2 }()
	if sum := <-ch + <-ch; sum != 3 {
		t.Fatalf("sum = %d, want 3", sum)
	}
}
```

</details>

---

<a id="exercise-e-pick-zero-or-n-on-purpose"></a>
## Exercise E — pick zero or n on purpose

Write two functions. `meet(work func())` uses `make(chan struct{})` because the caller must not continue until the goroutine has finished `work` and sent. `burst() (int, int)` uses `make(chan int, 2)` because two results may sit before the caller receives. Each comment is one sentence naming that reason.

**Done when:** both tests finish without `Sleep`, `meet` does not return before the send, and `burst` sends both values before either receive. You show the second fact by sending both values from the same goroutine and only then receiving.

**Hint:** for `meet`, let `work` set a variable, and read it in the test after `meet` returns. `-race` will tell you whether the receive really ordered that read after the write.

<details>
<summary>Solution</summary>

```go
// capacity_test.go
package scratch

import "testing"

// meet uses capacity 0 because the caller must not continue until the goroutine has sent.
func meet(work func()) {
	done := make(chan struct{})
	go func() {
		work()
		done <- struct{}{}
	}()
	<-done
}

// burst uses capacity 2 because two results may sit before the caller receives.
func burst() (int, int) {
	results := make(chan int, 2)
	results <- 1 // both sends complete with no receiver running
	results <- 2
	return <-results, <-results
}

func TestMeet(t *testing.T) {
	ran := false
	meet(func() { ran = true })
	if !ran { // safe: the send in meet happens-before its receive
		t.Fatal("meet returned before work ran")
	}
}

func TestBurst(t *testing.T) {
	if a, b := burst(); a != 1 || b != 2 {
		t.Fatalf("got %d %d, want 1 2", a, b)
	}
}
```

With capacity 0 in `burst`, the first send would block forever, because the only receiver is the same goroutine.

</details>

---

<a id="exercise-f-one-buffer-two-types"></a>
## Exercise F — one buffer, two types

`ch := make(chan int, 2)`. Send `7` and `9` through `ch`. Assign `var in <-chan int = ch` and receive both through `in`.

**Done when:** the test sees `7` then `9`, and a comment says `in` and `ch` are the same buffer. Do not `make` a second channel to "convert" the direction.

**Hint:** an assignment to a directional type is a view of the same channel, not a copy.

<details>
<summary>Solution</summary>

```go
// view_test.go
package scratch

import "testing"

func TestOneBufferTwoTypes(t *testing.T) {
	ch := make(chan int, 2)
	ch <- 7
	ch <- 9
	var in <-chan int = ch // the same buffer, seen as receive-only; nothing is copied
	if a, b := <-in, <-in; a != 7 || b != 9 {
		t.Fatalf("got %d %d, want 7 9", a, b)
	}
}
```

</details>

---

<a id="level-checklist"></a>
## Level checklist

**Done when:** all of the following are true.

- [ ] A–F meet their own **Done when** lines
- [ ] Every capacity in the scratch module has a sentence for `n` and for send `n+1`
- [ ] A full buffer is described as a block, not as a channel that has stopped blocking
- [ ] Send and receive parameters use `chan<-` and `<-chan` where the exercise asked
- [ ] `go test -race` is clean
- [ ] The files do not import another package to wait, and they do not use `close` to finish a counted receive

---

**Lessons:** [04 — Buffered channels](../../../module-1/04-buffered-channels.md) · [05 — Channel directions](../../../module-1/05-channel-directions.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/02-junior.md) · [Best practices](../../02-best-practices/module-1/02-junior.md) · [Case study](../../04-case-studies/module-1/02-junior.md)

**Levels:** ← [01 Beginner](01-beginner.md) · [Level map](README.md) · [03 Junior to intermediate](03-junior-to-medior.md) →
