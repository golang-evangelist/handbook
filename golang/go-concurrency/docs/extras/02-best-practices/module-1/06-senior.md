# Best practices — Senior

> **Level:** senior
>
> **Time:** about 10 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — deadlock versus leak, send on a closed channel, happens-before, `Sleep`, scheduling, the stack size
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. Name whether any goroutine can still proceed, then close from the owner.

The deadlock error (`fatal error: all goroutines are asleep - deadlock!`) and the quiet leak are the same missing `close`.

---

## Contents

- [Expect the deadlock error when nothing else can run](#expect-the-deadlock-error-when-nothing-else-can-run)
- [Treat a live server as a place the detector stays quiet](#treat-a-live-server-as-a-place-the-detector-stays-quiet)
- [Do not send after close](#do-not-send-after-close)
- [Do not sleep across a missing close](#do-not-sleep-across-a-missing-close)
- [Publish the write before the send](#publish-the-write-before-the-send)
- [Do not budget a leak as 2 KiB times N](#do-not-budget-a-leak-as-2-kib-times-n)

---

<a id="expect-the-deadlock-error-when-nothing-else-can-run"></a>
## Expect the deadlock error when nothing else can run

If `main` is blocked in `range`, the producer has returned without `close`, and no other goroutine runs, a plain run (`go run`, no `-race`) prints `fatal error: all goroutines are asleep - deadlock!` and exits with status 2. That error is the expected observation for this broken program. Built with `-race`, or written as a test, the same bug hangs instead: the race runtime and the test timer keep the detector quiet, and `go test` ends with `panic: test timed out`. The repair is `defer close` in the producer, after which `range` ends and the error is gone.

Wrong:

```go
func main() {
	ch := make(chan int)
	go func() { ch <- 1 }()
	for v := range ch {
		fmt.Println(v)
	}
}
```

Correct:

```go
func main() {
	ch := make(chan int)
	go func() {
		defer close(ch)
		ch <- 1
	}()
	for v := range ch {
		fmt.Println(v)
	}
}
```

---

<a id="treat-a-live-server-as-a-place-the-detector-stays-quiet"></a>
## Treat a live server as a place the detector stays quiet

The same missing `close`, with `range` in a worker and `main` in `http.ListenAndServe`, does not print the deadlock error. The server can still accept a connection. The worker leaks. Silence from the detector is not a clean run. Close from the producer so the worker's `range` returns while the server stays up.

Wrong:

```go
func main() {
	ch := make(chan int)
	go func() { ch <- 1 }()
	go func() {
		for v := range ch {
			fmt.Println(v)
		}
	}()
	_ = http.ListenAndServe("127.0.0.1:8080", nil)
}
```

Correct:

```go
func main() {
	ch := make(chan int)
	go func() {
		defer close(ch)
		ch <- 1
	}()
	go func() {
		for v := range ch {
			fmt.Println(v)
		}
	}()
	_ = http.ListenAndServe("127.0.0.1:8080", nil)
}
```

Count goroutines after the sample has been received. The ranger has to be gone. The server is the goroutine you meant to keep.

---

<a id="do-not-send-after-close"></a>
## Do not send after close

A send on a closed channel panics in the sender. Closing from the consumer, to "stop" a producer, is that panic on the next send. The consumer ranges. The producer closes, once, after its last send.

Wrong:

```go
ch := make(chan int)
close(ch)
ch <- 1 // panics: send on closed channel
```

Correct:

```go
go func() {
	defer close(ch)
	for _, v := range []int{1, 2} {
		ch <- v
	}
}()
for v := range ch {
	fmt.Println(v)
}
```

---

<a id="do-not-sleep-across-a-missing-close"></a>
## Do not sleep across a missing close

`time.Sleep` is not a happens-before edge and it does not close a channel. A test that sleeps, receives the one value it expected, and returns never asks whether the stream ends. Range to the end, under a short `-timeout`. A test that hangs until `panic: test timed out` is the missing `close`. A `range` that returns is the fixed version.

Wrong:

```go
go func() { ch <- 1 }() // no close
time.Sleep(time.Millisecond)
fmt.Println(<-ch) // passes: the test took exactly one value and never asked for the end
```

Correct:

```go
go func() {
	defer close(ch)
	ch <- 1
}()
var got []int
for v := range ch {
	got = append(got, v)
}
```

---

<a id="publish-the-write-before-the-send"></a>
## Publish the write before the send

A completed send happens-before the receive of that value. Writes the sender performed before that send are visible after the receive. `close` happens-before a receive that sees the end. A sleep between the two goroutines is not either edge. Read the field after the receive.

Wrong:

```go
go func() {
	ready = true
	time.Sleep(time.Millisecond)
}()
time.Sleep(time.Millisecond)
fmt.Println(ready) // the clock is not the edge
```

Correct:

```go
ch := make(chan struct{})
var ready bool
go func() {
	ready = true
	ch <- struct{}{}
}()
<-ch
fmt.Println(ready)
```

The receive is the edge. Do not keep writing `ready` from both goroutines after it.

---

<a id="do-not-budget-a-leak-as-2-kib-times-n"></a>
## Do not budget a leak as 2 KiB times N

The initial stack is on the order of 2 KiB (since Go 1.19 the runtime adapts it to the average use), and it grows. That figure is a runtime detail, not a contract, and it is not a reason to leave a `range` blocked. Finish the goroutines with `close` from the owner. Do not multiply a leaked count by 2 KiB and call the leak a budget.

Wrong:

```go
// 100 blocked ranges * 2 KiB is "only" 200 KiB, so ship it
for range 100 {
	go func() {
		for v := range ch {
			_ = v
		}
	}()
}
```

Correct:

```go
exited := make(chan struct{})
for range 100 {
	go func() {
		for v := range ch {
			_ = v
		}
		exited <- struct{}{}
	}()
}
go func() {
	defer close(ch) // the owner closes once; all 100 ranges end
	for i := range 1000 {
		ch <- i
	}
}()
for range 100 {
	<-exited
}
```

---

**Lessons:** [02 — Channels](../../../module-1/02-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md) · [08 — Summary and exercises](../../../module-1/08-module-1-summary-and-exercises.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/06-senior.md) · [Exercises](../../03-exercises/module-1/06-senior.md) · [Case study](../../04-case-studies/module-1/06-senior.md)

**Levels:** ← [05 Intermediate to senior](05-medior-to-senior.md) · [Level map](README.md) · [07 Senior+](07-senior-plus.md) →
