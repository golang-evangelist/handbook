# Exercises — Intermediate

> **Level:** intermediate
>
> **Time:** about 60 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — one closer, two senders, `close` wakes every receiver, a second `close` panics, `close` on a `nil` channel panics, `close` does not drain and does not kill a goroutine
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. Completions travel on a channel. One goroutine closes.

`TestCloseWakesEveryWaiter` in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) is the check to compare with exercise E. Try each exercise before you open its solution.

---

## Contents

- [Exercise A — two senders, one close](#exercise-a-two-senders-one-close)
- [Exercise B — the second close stays in a comment](#exercise-b-the-second-close-stays-in-a-comment)
- [Exercise C — the buffer outlives close](#exercise-c-the-buffer-outlives-close)
- [Exercise D — close of nil panics](#exercise-d-close-of-nil-panics)
- [Exercise E — one close, three receivers](#exercise-e-one-close-three-receivers)
- [Exercise F — the sender returns on its own](#exercise-f-the-sender-returns-on-its-own)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-two-senders-one-close"></a>
## Exercise A — two senders, one close

Two goroutines each send one `int` on a shared channel, then send a completion on a second channel. A third goroutine receives two completions and closes the data channel once. The test ranges the data channel. Send the data value before the completion in each sender.

**Done when:** the two values sum to `3` (use `1` and `2`), `range` ends, and a search shows one `close` of the data channel.

**Hint:** a sender only reaches its completion send after its data send was received. So two completions mean both data values were already handed over, and the closer may close.

<details>
<summary>Solution</summary>

```go
// onecloser_test.go
package scratch

import "testing"

func TestTwoSendersOneClose(t *testing.T) {
	data := make(chan int)
	done := make(chan struct{})

	go func() { // the only closer
		<-done
		<-done
		close(data)
	}()
	go func() { data <- 1; done <- struct{}{} }()
	go func() { data <- 2; done <- struct{}{} }()

	sum := 0
	for v := range data {
		sum += v
	}
	if sum != 3 {
		t.Fatalf("sum = %d, want 3", sum)
	}
}
```

Run it with `go test -race -count=100`. It never panics, because only one goroutine can call `close`.

</details>

---

<a id="exercise-b-the-second-close-stays-in-a-comment"></a>
## Exercise B — the second close stays in a comment

Write the two-sender body that calls `defer close` in both goroutines, as a comment, and write the word `panic` next to it. The code you run is exercise A.

**Done when:** the test does not panic, and the comment is the only second `close`.

**Hint:** write down both possible panics and say why a plain run can still exit cleanly. Mention the tool that catches it every time.

<details>
<summary>Solution</summary>

```go
// secondclose_test.go
package scratch

import "testing"

// Two owners of close, never run:
//
//	go func() { defer close(data); data <- 1 }() // panic: close of closed channel,
//	go func() { defer close(data); data <- 2 }() // or panic: send on closed channel
//
// Which one fires depends on scheduling. A plain run often exits cleanly,
// because main leaves its range at the first close and returns first.
// go run -race fails on every run: almost always a send/close race report, rarely the panic first.
func TestOneCloserOnly(t *testing.T) {
	data := make(chan int)
	done := make(chan struct{})
	go func() {
		<-done
		<-done
		close(data)
	}()
	go func() { data <- 1; done <- struct{}{} }()
	go func() { data <- 2; done <- struct{}{} }()
	n := 0
	for range data {
		n++
	}
	if n != 2 {
		t.Fatalf("got %d values, want 2", n)
	}
}
```

</details>

---

<a id="exercise-c-the-buffer-outlives-close"></a>
## Exercise C — the buffer outlives close

`ch := make(chan int, 2)`. Send `10` and `20`. `close(ch)`. Receive twice with `ok`, then once more.

**Done when:** the test records `(10, true)`, `(20, true)`, `(0, false)`, and a comment says `close` did not discard the queue.

**Hint:** `close` only says no more sends will start. Values already in the buffer still belong to the receivers.

<details>
<summary>Solution</summary>

```go
// buffer_test.go
package scratch

import "testing"

func TestBufferOutlivesClose(t *testing.T) {
	ch := make(chan int, 2)
	ch <- 10
	ch <- 20
	close(ch) // close does not discard the queue

	type rcv struct {
		v  int
		ok bool
	}
	var got []rcv
	for range 3 {
		v, ok := <-ch
		got = append(got, rcv{v, ok})
	}
	want := []rcv{{10, true}, {20, true}, {0, false}}
	for i := range want {
		if got[i] != want[i] {
			t.Fatalf("receive %d: got %+v, want %+v", i, got[i], want[i])
		}
	}
}
```

</details>

---

<a id="exercise-d-close-of-nil-panics"></a>
## Exercise D — close of nil panics

Call `close` on `var ch chan int` inside a test. Recover. Fail the test if `recover` returns nil.

**Done when:** the test passes, and a second test makes a channel before closing it once, with no recover, because that `close` must not panic.

**Hint:** `recover` only works inside a deferred function in the goroutine that panics.

<details>
<summary>Solution</summary>

```go
// closenil_test.go
package scratch

import "testing"

func TestCloseNilPanics(t *testing.T) {
	defer func() {
		if r := recover(); r == nil {
			t.Fatal("close of a nil channel did not panic")
		}
	}()
	var ch chan int
	close(ch) // panic: close of nil channel
}

func TestCloseMadeChannelOnce(t *testing.T) {
	ch := make(chan int)
	close(ch) // made, then closed once by its owner: no panic
}
```

</details>

---

<a id="exercise-e-one-close-three-receivers"></a>
## Exercise E — one close, three receivers

Repeat the shape of `TestCloseWakesEveryWaiter`. Three goroutines each receive from one `chan struct{}` and then send on `arrived := make(chan struct{}, 3)`. Close the first channel once. Receive three times from `arrived`.

**Done when:** the test finishes without `Sleep`, and a comment says one send would have completed only one of the three receives.

**Hint:** some of the three goroutines may not have reached `<-done` yet when `close` runs. That is fine: a receive that starts after `close` also returns at once.

<details>
<summary>Solution</summary>

```go
// release_test.go
package scratch

import "testing"

func TestOneCloseThreeReceivers(t *testing.T) {
	done := make(chan struct{})
	arrived := make(chan struct{}, 3)
	for range 3 {
		go func() {
			<-done // returns at once after close, whether it was waiting already or not
			arrived <- struct{}{}
		}()
	}
	// One send on done would have completed only one of the three receives.
	close(done)
	for range 3 {
		<-arrived
	}
}
```

</details>

---

<a id="exercise-f-the-sender-returns-on-its-own"></a>
## Exercise F — the sender returns on its own

One goroutine sends `7`, then sends a completion. The closer receives that completion and closes. The test ranges one value. In a comment, state that `close` did not stop the sender: the sender returned after its send, and the closer ran after the completion.

**Done when:** the test sees `7` and the `range` ends, and the sender function contains no `close`.

**Hint:** follow the order of events: data received, completion received, `close`, `range` ends.

<details>
<summary>Solution</summary>

```go
// sender_test.go
package scratch

import "testing"

func sender(data chan<- int, done chan<- struct{}) {
	data <- 7
	done <- struct{}{}
	// sender returns here on its own. close did not stop it;
	// the closer only runs after this completion was received.
}

func TestSenderReturnsOnItsOwn(t *testing.T) {
	data := make(chan int)
	done := make(chan struct{})
	go func() {
		<-done
		close(data)
	}()
	go sender(data, done)
	var got []int
	for v := range data {
		got = append(got, v)
	}
	if len(got) != 1 || got[0] != 7 {
		t.Fatalf("got %v, want [7]", got)
	}
}
```

</details>

---

<a id="level-checklist"></a>
## Level checklist

**Done when:** all of the following are true.

- [ ] A–F meet their own **Done when** lines
- [ ] Every running example has one closer
- [ ] Two senders signal on a channel before that closer runs
- [ ] `close` on a `nil` channel is tested only inside `recover`
- [ ] Buffered values are received after `close`
- [ ] `go test -race` is clean, and the answer does not import another package to wait for the two senders

---

**Lessons:** [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/04-medior.md) · [Best practices](../../02-best-practices/module-1/04-medior.md) · [Case study](../../04-case-studies/module-1/04-medior.md)

**Levels:** ← [03 Junior to intermediate](03-junior-to-medior.md) · [Level map](README.md) · [05 Intermediate to senior](05-medior-to-senior.md) →
