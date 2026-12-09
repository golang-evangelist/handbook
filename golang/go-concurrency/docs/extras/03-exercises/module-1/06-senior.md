# Exercises — Senior

> **Level:** senior
>
> **Time:** about 90 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — deadlock versus leak, send on a closed channel, happens-before, `Sleep`, scheduling, the stack size
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. The producer closes. Say which goroutines can still run.

This level is about diagnosis: you prove a bug with a tool before you fix it. Try each exercise before you open its solution.

---

## Contents

- [Exercise A — two symptoms, one missing close](#exercise-a-two-symptoms-one-missing-close)
- [Exercise B — send on a closed channel panics](#exercise-b-send-on-a-closed-channel-panics)
- [Exercise C — read the field after the receive](#exercise-c-read-the-field-after-the-receive)
- [Exercise D — close, then the receive of the end](#exercise-d-close-then-the-receive-of-the-end)
- [Exercise E — make -race prove the two-closer bug](#exercise-e-make-race-prove-the-two-closer-bug)
- [Exercise F — find the leak, then fix it](#exercise-f-find-the-leak-then-fix-it)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-two-symptoms-one-missing-close"></a>
## Exercise A — two symptoms, one missing close

In a comment, write a `main` that ranges a channel whose producer sent one value and returned without `close`, with no other goroutine. State what each way of running it shows:

- plain `go run` prints `fatal error: all goroutines are asleep - deadlock!` and exits with status 2
- the same code built with `-race` hangs
- the same body inside a test hangs until `panic: test timed out`

In a second comment, put that same `range` beside `http.ListenAndServe` and state that the detector stays quiet and the ranger leaks. The test you run uses `defer close` in the producer and ranges one value.

**Done when:** the test finishes, both comments name the same missing `close`, and only the first comment names the deadlock error.

**Hint:** the detector fires only when no goroutine can ever run again. A pending timer (the test framework has one, and so does the race runtime) or a live network listener means some goroutine still could.

<details>
<summary>Solution</summary>

```go
// symptoms_test.go
package scratch

import "testing"

// Symptom 1, nothing else running:
//
//	func main() {
//		ch := make(chan int)
//		go func() { ch <- 1 }() // no close
//		for v := range ch {
//			fmt.Println(v)
//		}
//	}
//
// go run: prints 1, then "fatal error: all goroutines are asleep - deadlock!", exit status 2.
// Built with -race: prints 1 and hangs. Inside a test: hangs until "panic: test timed out".
//
// Symptom 2, the same missing close beside a server:
//
//	go func() { for v := range ch { fmt.Println(v) } }()
//	http.ListenAndServe("127.0.0.1:8080", nil)
//
// The listener can still accept a connection, so the detector stays quiet.
// The ranger leaks for as long as the process lives.
func TestProducerCloses(t *testing.T) {
	ch := make(chan int)
	go func() {
		defer close(ch)
		ch <- 1
	}()
	n := 0
	for range ch {
		n++
	}
	if n != 1 {
		t.Fatalf("got %d values, want 1", n)
	}
}
```

</details>

---

<a id="exercise-b-send-on-a-closed-channel-panics"></a>
## Exercise B — send on a closed channel panics

`close` a `chan int`, then send on it in a function that has a deferred `recover`. Fail the test if `recover` returns nil. A second test sends, then closes from the sender, and the receiver's `range` ends without `recover`.

**Done when:** the panic test passes, the clean test passes, and the clean sender is the only closer.

**Hint:** the deferred function must be registered before the send that panics.

<details>
<summary>Solution</summary>

```go
// sendclosed_test.go
package scratch

import "testing"

func TestSendOnClosedPanics(t *testing.T) {
	defer func() {
		if r := recover(); r == nil {
			t.Fatal("send on a closed channel did not panic")
		}
	}()
	ch := make(chan int, 1)
	close(ch)
	ch <- 1 // panic: send on closed channel
}

func TestSenderIsTheCloser(t *testing.T) {
	ch := make(chan int)
	go func() {
		defer close(ch) // the only closer
		ch <- 1
		ch <- 2
	}()
	sum := 0
	for v := range ch {
		sum += v
	}
	if sum != 3 {
		t.Fatalf("sum = %d, want 3", sum)
	}
}
```

</details>

---

<a id="exercise-c-read-the-field-after-the-receive"></a>
## Exercise C — read the field after the receive

A goroutine sets `seen = true` and then sends on `make(chan struct{})`. The test receives, then reads `seen`. There is no `Sleep`. Do not write `seen` from the test goroutine.

**Done when:** the test observes `true` after the receive, `go test -race` is clean, and a comment says the completed send happens-before that receive.

**Hint:** move the read of `seen` above the receive once and run with `-race`. The report shows you why the order matters.

<details>
<summary>Solution</summary>

```go
// publish_test.go
package scratch

import "testing"

func TestReadAfterReceive(t *testing.T) {
	seen := false
	ready := make(chan struct{})
	go func() {
		seen = true
		ready <- struct{}{}
	}()
	<-ready // the completed send happens-before this receive returns
	if !seen {
		t.Fatal("seen is false after the receive")
	}
}
```

</details>

---

<a id="exercise-d-close-then-the-receive-of-the-end"></a>
## Exercise D — close, then the receive of the end

A goroutine sets `published = 1`, then `close(ch)`. The test receives with `ok`. Use a buffered channel of capacity 1 only if you also send a real value before `close`; otherwise `make(chan int)` and close with no send is enough.

**Done when:** `ok` is false, `published == 1` is read only after that receive, and a comment says `close` happens-before the receive that observes the end. `Sleep` is absent.

**Hint:** the receive that returns `ok == false` is the synchronization point, not the call to `close` itself.

<details>
<summary>Solution</summary>

```go
// closeedge_test.go
package scratch

import "testing"

func TestCloseThenEnd(t *testing.T) {
	published := 0
	ch := make(chan int)
	go func() {
		published = 1
		close(ch)
	}()
	_, ok := <-ch // close happens-before this receive, which observes the end
	if ok {
		t.Fatal("ok = true, want false")
	}
	if published != 1 {
		t.Fatalf("published = %d, want 1", published)
	}
}
```

</details>

---

<a id="exercise-e-make-race-prove-the-two-closer-bug"></a>
## Exercise E — make -race prove the two-closer bug

Save this program as `main.go` in its own directory. It is the two-packer bug from case study 04.

```go
package main

import "fmt"

func pack(ch chan string, label string) {
	defer close(ch)
	ch <- label
}

func main() {
	ch := make(chan string)
	go pack(ch, "north")
	go pack(ch, "south")
	for label := range ch {
		fmt.Println(label)
	}
}
```

Build it twice, once plain and once with `-race`. Run each binary 20 times and record the exit codes and the first error line. Then write the fixed protocol (two senders, a completion channel, one closer) as a test, and run it with `go test -race -count=200`.

**Done when:** you have the two tallies, a sentence explaining why most plain runs exit 0 although the code is wrong, and the fixed test passes `-race -count=200`.

**Hint:** most plain runs exit cleanly because `main` leaves its `range` at the first `close` and returns before the second packer acts. The race detector does not need the panic to happen: it sees the send and the `close` touch the channel without ordering between them.

<details>
<summary>Solution</summary>

```bash
go build -o plain . && go build -race -o raced .
for i in $(seq 20); do ./plain >/dev/null 2>err.txt; echo "rc=$? $(grep -m1 -E '^panic' err.txt)"; done | sort | uniq -c
for i in $(seq 20); do ./raced >/dev/null 2>err.txt; echo "rc=$? $(grep -m1 -oE 'WARNING: DATA RACE' err.txt)"; done | sort | uniq -c
```

One run of those two loops on Go 1.27.3, linux/amd64, 8 CPUs (your numbers will differ):

```text
     17 rc=0
      3 rc=2 panic: send on closed channel
     20 rc=2 WARNING: DATA RACE
```

The race report pairs `runtime.chansend()` in one packer with `runtime.closechan()` in the other. A plain run exits 0 most of the time because `main` returns after the first `close` ends its `range`; the second packer's send or `close` usually never runs. That makes `-race` the regression check here: it fails on every run, even the clean ones.

```go
// packers_test.go
package scratch

import (
	"slices"
	"testing"
)

func TestPackersOneCloser(t *testing.T) {
	ch := make(chan string)
	done := make(chan struct{})
	go func() {
		<-done
		<-done
		close(ch) // the only closer
	}()
	for _, label := range []string{"north", "south"} {
		go func() {
			ch <- label
			done <- struct{}{}
		}()
	}
	var got []string
	for label := range ch {
		got = append(got, label)
	}
	slices.Sort(got)
	if !slices.Equal(got, []string{"north", "south"}) {
		t.Fatalf("got %v", got)
	}
}
```

`go test -race -count=200` passes: no panic and no race report.

</details>

---

<a id="exercise-f-find-the-leak-then-fix-it"></a>
## Exercise F — find the leak, then fix it

This stage forwards values until the first negative one, and then returns. The output closes, so callers see a clean, finished stream:

```go
func UntilNegative(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			if v < 0 {
				return
			}
			out <- v
		}
	}()
	return out
}
```

1. Write a test that proves the leak. Feed `1, 2, -1, 3, 4` from a producer that owns and closes its channel. After collecting the output, show that the goroutine count stays one above the count at the start of the test, and that a dump of all goroutine stacks (`runtime.Stack(buf, true)`) has the producer in `[chan send]`.
2. Fix the stage without closing its input: after the first negative, it keeps receiving but stops forwarding.
3. Write a second test that shows the count returns to the starting value.

**Done when:** both tests pass under `go test -race -count=5`, the fixed stage contains no `close(in)`, and the output is `[1 2]` in both versions.

**Hint:** when your `range` ends, a goroutine that has just closed its output may not have exited yet, and the producer may not have reached its blocked send yet. Poll `runtime.NumGoroutine()` (and the stack dump) with `runtime.Gosched()` until you see the expected state or a deadline passes. That loop only measures; it never orders your program's logic, so it is not a `Sleep` used as a wait.

<details>
<summary>Solution</summary>

```go
// leak_test.go
package scratch

import (
	"runtime"
	"slices"
	"strings"
	"testing"
	"time"
)

func UntilNegative(in <-chan int) <-chan int { // the leaky version
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			if v < 0 {
				return
			}
			out <- v
		}
	}()
	return out
}

func UntilNegativeDrained(in <-chan int) <-chan int { // the fix
	out := make(chan int)
	go func() {
		defer close(out)
		stopped := false
		for v := range in { // keep receiving to the end, so the producer can finish
			if v < 0 {
				stopped = true
			}
			if !stopped {
				out <- v
			}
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

func collect(in <-chan int) []int {
	var got []int
	for v := range in {
		got = append(got, v)
	}
	return got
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

func TestUntilNegativeLeaks(t *testing.T) {
	base := runtime.NumGoroutine()
	got := collect(UntilNegative(feed(1, 2, -1, 3, 4)))
	if !slices.Equal(got, []int{1, 2}) {
		t.Fatalf("got %v, want [1 2]", got)
	}
	if n := settle(base + 1); n != base+1 {
		t.Fatalf("goroutines = %d, want %d (one leaked producer)", n, base+1)
	}
	if dump, ok := blockedInSend(".feed.func1"); !ok {
		t.Fatalf("no producer blocked in a send:\n%s", dump)
	}
}

// blockedInSend polls a dump of all goroutine stacks until the function fn shows up
// in a goroutine whose state is [chan send], or the deadline passes. It only measures.
func blockedInSend(fn string) (string, bool) {
	buf := make([]byte, 1<<20)
	deadline := time.Now().Add(2 * time.Second)
	for {
		dump := string(buf[:runtime.Stack(buf, true)])
		for _, g := range strings.Split(dump, "\n\n") {
			if strings.Contains(g, "[chan send]") && strings.Contains(g, fn) {
				return dump, true
			}
		}
		if time.Now().After(deadline) {
			return dump, false
		}
		runtime.Gosched()
	}
}

func TestUntilNegativeDrainedNoLeak(t *testing.T) {
	base := runtime.NumGoroutine()
	got := collect(UntilNegativeDrained(feed(1, 2, -1, 3, 4)))
	if !slices.Equal(got, []int{1, 2}) {
		t.Fatalf("got %v, want [1 2]", got)
	}
	if n := settle(base); n != base {
		t.Fatalf("goroutines = %d, want %d", n, base)
	}
}
```

The leaky version looks finished from the outside: its output closes and the result is correct. The producer is stuck on `in <- 3` forever, and the deadlock detector is no help, because the test framework is still alive. Only the goroutine count and the stack dump show it.

</details>

---

<a id="level-checklist"></a>
## Level checklist

**Done when:** all of the following are true.

- [ ] A–F meet their own **Done when** lines
- [ ] The deadlock error and the quiet leak are both described, for one missing `close`, and you can say when each one appears
- [ ] A send on a closed channel is a panic test, not a control path
- [ ] Field reads that claim a publish happen after the receive or after the receive of the end
- [ ] A leak is proved with a goroutine count or a stack dump, not with a guess
- [ ] `go test -race` is clean, with no `Sleep` used as a wait

---

**Lessons:** [02 — Channels](../../../module-1/02-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md) · [08 — Summary and exercises](../../../module-1/08-module-1-summary-and-exercises.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/06-senior.md) · [Best practices](../../02-best-practices/module-1/06-senior.md) · [Case study](../../04-case-studies/module-1/06-senior.md)

**Levels:** ← [05 Intermediate to senior](05-medior-to-senior.md) · [Level map](README.md) · [07 Senior+](07-senior-plus.md) →
