# Best practices — Junior

> **Level:** junior
>
> **Time:** about 10 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — buffered versus unbuffered, capacity is the design, a full buffer blocks, direction in the type
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. This file receives a known count. It does not end a stream with `close`.

Capacity is how many values may sit in memory before a receiver takes them. The type says who may send and who may receive.

---

## Contents

- [Name what n and n+1 mean](#name-what-n-and-n-plus-1-mean)
- [Treat a full buffer as a block](#treat-a-full-buffer-as-a-block)
- [Do not replace a receiver with a huge capacity](#do-not-replace-a-receiver-with-a-huge-capacity)
- [Do not use len as a reservation](#do-not-use-len-as-a-reservation)
- [Put the direction in the parameter](#put-the-direction-in-the-parameter)
- [Keep the unbuffered channel when the meeting is the point](#keep-the-unbuffered-channel-when-the-meeting-is-the-point)

---

<a id="name-what-n-and-n-plus-1-mean"></a>
## Name what n and n+1 mean

`n` is a design. Write down which values may be queued and what the next send does. A bare `2` with no sentence is a guess.

Wrong:

```go
skus := make(chan string, 2) // big enough
```

Correct:

```go
// n == 2: two scans may sit before the recorder receives.
// The third send blocks until a receive frees a slot.
skus := make(chan string, 2)
```

---

<a id="treat-a-full-buffer-as-a-block"></a>
## Treat a full buffer as a block

The first `n` sends can finish with no receiver. Send `n+1` waits. If that send runs in `main` before the receiving goroutine is started, `main` never starts it.

Wrong:

```go
func main() {
	skus := make(chan string, 2)
	skus <- "A"
	skus <- "B"
	skus <- "C" // blocks; the recorder is the next line
	go record(skus)
}
```

Correct:

```go
func record(skus <-chan string, done chan<- struct{}) {
	for i := 0; i < 3; i++ {
		fmt.Println(<-skus)
	}
	done <- struct{}{} // one completion value; no close at this level
}

func main() {
	skus := make(chan string, 2)
	done := make(chan struct{})
	go record(skus, done)
	skus <- "A"
	skus <- "B"
	skus <- "C" // waits only while the buffer is full
	<-done      // main waits for the three receives before it returns
}
```

`record` must receive three times. The third send is in `main` only because `record` is already running and can free a slot.

---

<a id="do-not-replace-a-receiver-with-a-huge-capacity"></a>
## Do not replace a receiver with a huge capacity

The first million sends succeed with nobody receiving, and the values sit in memory. There is still no receiver. The next send blocks. Keep `n` equal to the burst you can name.

Wrong:

```go
jobs := make(chan int, 1_000_000)
for i := 0; i < 1_000_000; i++ {
	jobs <- i
}
```

Correct:

```go
jobs := make(chan int) // meet the worker; do not store the whole run
done := make(chan struct{})
go func() {
	for i := 0; i < 3; i++ {
		fmt.Println(<-jobs)
	}
	done <- struct{}{}
}()
jobs <- 1
jobs <- 2
jobs <- 3
<-done // main waits for the worker's last print
```

---

<a id="do-not-use-len-as-a-reservation"></a>
## Do not use len as a reservation

`len` is a snapshot. Another sender can take the last slot before your send. The send is what takes a slot or blocks.

Wrong:

```go
if len(ch) < cap(ch) {
	ch <- v // the slot may already be gone
}
```

Correct:

```go
// The receiver is running. This send blocks when the buffer is full.
ch <- v
```

---

<a id="put-the-direction-in-the-parameter"></a>
## Put the direction in the parameter

`chan T` lets either function send. The scanner should only send. The recorder should only receive. The assignment does not allocate a second buffer.

Wrong:

```go
func record(ch chan string) {
	ch <- "ack" // steals a slot the scanner needed
	fmt.Println(<-ch)
}
```

Correct:

```go
func scan(ch chan<- string, sku string) {
	ch <- sku
}

func record(ch <-chan string) {
	fmt.Println(<-ch)
	fmt.Println(<-ch)
}
```

---

<a id="keep-the-unbuffered-channel-when-the-meeting-is-the-point"></a>
## Keep the unbuffered channel when the meeting is the point

Use a buffer when those `n` values may sit on purpose. Use capacity zero when the sender must not continue until a receiver has the value. Here the worker must not start the next step until `main` has taken the result.

Wrong:

```go
// "so the handoff does not block"
results := make(chan int, 1)
go func() {
	results <- work()
	cleanup() // can run before main has taken the result
}()
fmt.Println(<-results)
```

Correct:

```go
results := make(chan int)
go func() {
	results <- work() // returns only when main has received
	cleanup()         // runs after the handoff
}()
fmt.Println(<-results)
```

Both versions receive in `main`. The difference is what the sender knows when its send returns. With capacity 1 it knows only that a slot was free. With capacity 0 it knows `main` has the value.

---

**Lessons:** [04 — Buffered channels](../../../module-1/04-buffered-channels.md) · [05 — Channel directions](../../../module-1/05-channel-directions.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/02-junior.md) · [Exercises](../../03-exercises/module-1/02-junior.md) · [Case study](../../04-case-studies/module-1/02-junior.md)

**Levels:** ← [01 Beginner](01-beginner.md) · [Level map](README.md) · [03 Junior to intermediate](03-junior-to-medior.md) →
