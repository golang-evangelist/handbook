# Best practices — Beginner

> **Level:** beginner
>
> **Time:** about 10 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — what `go` does, `main` receives, `make` versus `nil`, an unbuffered send and receive meet
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. The caller receives. Do not build a close protocol in this file.

`main` stays up by receiving. The channel is created with `make`. The unbuffered send and the receive run in two goroutines so they can meet.

---

## Contents

- [Receive in main before main returns](#receive-in-main-before-main-returns)
- [Allocate the channel with make](#allocate-the-channel-with-make)
- [Put the unbuffered send in the other goroutine](#put-the-unbuffered-send-in-the-other-goroutine)
- [Wait on the receive, not on the clock](#wait-on-the-receive-not-on-the-clock)
- [Take the result from the channel](#take-the-result-from-the-channel)
- [Order one handoff, not the scheduler](#order-one-handoff-not-the-scheduler)

---

<a id="receive-in-main-before-main-returns"></a>
## Receive in main before main returns

When `main` returns, the process exits and abandons every other goroutine. A print inside `go` is not a result `main` has received.

Wrong:

```go
func main() {
	go fmt.Println("total 12.40")
}
```

Correct:

```go
func main() {
	ch := make(chan string)
	go func() {
		ch <- "total 12.40"
	}()
	fmt.Println(<-ch)
}
```

---

<a id="allocate-the-channel-with-make"></a>
## Allocate the channel with make

`var ch chan T` is `nil`. Send and receive on `nil` block forever. If `main` receives and the goroutine sends, both stay blocked.

Wrong:

```go
func main() {
	var line chan string
	go func() { line <- "total 12.40" }()
	fmt.Println(<-line)
}
```

Correct:

```go
func main() {
	line := make(chan string)
	go func() { line <- "total 12.40" }()
	fmt.Println(<-line)
}
```

---

<a id="put-the-unbuffered-send-in-the-other-goroutine"></a>
## Put the unbuffered send in the other goroutine

An unbuffered send in `main`, with the receive on the next line of `main`, never reaches that receive. The partner has to be a different goroutine.

Wrong:

```go
func main() {
	ch := make(chan int)
	ch <- 42
	fmt.Println(<-ch)
}
```

Correct:

```go
func main() {
	ch := make(chan int)
	go func() { ch <- 42 }()
	fmt.Println(<-ch)
}
```

---

<a id="wait-on-the-receive-not-on-the-clock"></a>
## Wait on the receive, not on the clock

`time.Sleep` waits for a duration. It does not wait for the send. A short sleep lets `main` return first. A long sleep returns when the clock says so. In the correct version `produce` returns its result instead of writing a package-level variable, so the value can travel on the channel.

Wrong:

```go
func main() {
	go produce()
	time.Sleep(10 * time.Millisecond)
	fmt.Println(result)
}
```

Correct:

```go
func main() {
	ch := make(chan int)
	go func() { ch <- produce() }()
	fmt.Println(<-ch)
}
```

---

<a id="take-the-result-from-the-channel"></a>
## Take the result from the channel

A package-level variable written in the goroutine and read in `main` is a shared write. `go run -race` reports it as a data race on every run. The receive is the handoff this level uses. `main` prints the value it received.

Wrong:

```go
var total int

func main() {
	go func() { total = 40 + 2 }()
	fmt.Println(total)
}
```

Correct:

```go
func main() {
	ch := make(chan int)
	go func() { ch <- 40 + 2 }()
	fmt.Println(<-ch)
}
```

---

<a id="order-one-handoff-not-the-scheduler"></a>
## Order one handoff, not the scheduler

Two goroutines that only print have no agreed order. Receive each result on its own channel if both have to be observed before `main` returns.

Wrong:

```go
func main() {
	go fmt.Println("a")
	go fmt.Println("b")
}
```

Correct:

```go
func main() {
	a := make(chan string)
	b := make(chan string)
	go func() { a <- "a" }()
	go func() { b <- "b" }()
	fmt.Println(<-a, <-b)
}
```

---

**Lessons:** [01 — Goroutines](../../../module-1/01-goroutines.md) · [02 — Channels](../../../module-1/02-channels.md) · [03 — Unbuffered channels](../../../module-1/03-unbuffered-channels.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/01-beginner.md) · [Exercises](../../03-exercises/module-1/01-beginner.md) · [Case study](../../04-case-studies/module-1/01-beginner.md)

**Levels:** [Level map](README.md) · [02 Junior](02-junior.md) →
