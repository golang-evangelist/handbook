# Interview — Beginner

> **Track:** interview
>
> **Level:** beginner
>
> **Material:** [module 2, `select`](../../../module-2/01-select.md). One statement waits on channel operations and runs one ready case.
>
> **Out of scope:** `default`, `WaitGroup`, pools, pipelines, fan-in.

Predict the program before you run it. The outcomes at this level are a printed value, or `fatal error: all goroutines are asleep - deadlock!` when `main` waits in `select` and nothing becomes ready. `time.Sleep` does not choose a case.

---

# Contents

- [What does select do when one case is ready?](#what-does-select-do-when-one-case-is-ready)
- [What does select do when no case is ready?](#what-does-select-do-when-no-case-is-ready)
- [What happens when several cases are ready?](#what-happens-when-several-cases-are-ready)
- [Does the case written first have priority?](#does-the-case-written-first-have-priority)
- [Does one select run every ready case?](#does-one-select-run-every-ready-case)
- [Why is a receive from alerts and then from metrics a different program?](#why-is-a-receive-from-alerts-and-then-from-metrics-a-different-program)
- [What does a select with one case do?](#what-does-a-select-with-one-case-do)
- [Does a sleep before select choose the case?](#does-a-sleep-before-select-choose-the-case)
- [Does break inside a select case leave the loop?](#does-break-inside-a-select-case-leave-the-loop)

---

<a id="what-does-select-do-when-one-case-is-ready"></a>
# What does select do when one case is ready?

```go
package main

import "fmt"

func main() {
	slow := make(chan string, 1)
	fast := make(chan string, 1)
	fast <- "fast"

	select {
	case v := <-slow:
		fmt.Println(v)
	case v := <-fast:
		fmt.Println(v)
	}
}
```

`fast` already holds a value, so that receive is ready. `slow` is empty, so that receive is not ready. `select` runs the one ready case and prints `fast`. It does not wait for `slow`. With no `default` in this program, a ready case is still required for the statement to proceed, and here one case meets that bar. Source order does not matter in this run because only one case can proceed.

---

<a id="what-does-select-do-when-no-case-is-ready"></a>
# What does select do when no case is ready?

```go
package main

import "fmt"

func main() {
	alerts := make(chan string)
	metrics := make(chan string)

	select {
	case v := <-alerts:
		fmt.Println(v)
	case v := <-metrics:
		fmt.Println(v)
	}
}
```

Both channels come from `make`, neither holds a value, and nobody sends. Neither receive is ready. This `select` has no `default`, so it waits. `main` is the only goroutine, and it is blocked in that wait, so a plain `go run` prints `fatal error: all goroutines are asleep - deadlock!` and exits with status 2. The print never runs. The wait is the `select`. `time.Sleep` is not in the program and would not make a case ready.

---

<a id="what-happens-when-several-cases-are-ready"></a>
# What happens when several cases are ready?

```go
package main

import "fmt"

func main() {
	a := make(chan int, 1)
	b := make(chan int, 1)
	a <- 1
	b <- 2

	select {
	case <-a:
		fmt.Println("A")
	case <-b:
		fmt.Println("B")
	}
}
```

Both receives can proceed. `select` runs exactly one of them and prints either `A` or `B`. The choice is pseudo-random. One run that prints `A` does not establish a rule. The value that was not received stays in its buffer. A later receive outside this `select` can take it. This statement does not drain every ready channel.

---

<a id="does-the-case-written-first-have-priority"></a>
# Does the case written first have priority?

```go
package main

import "fmt"

func main() {
	alerts := make(chan string, 1)
	metrics := make(chan string, 1)
	alerts <- "disk"
	metrics <- "cpu"

	select {
	case <-alerts:
		fmt.Println("alerts")
	case <-metrics:
		fmt.Println("metrics")
	}
}
```

Both cases are ready before the `select` runs. Writing `alerts` first does not give it priority. The program may print `metrics`. `select` is not `switch`: there is no top-to-bottom match and no `fallthrough`. If the service must take the alert whenever it is present, that rule has to live outside this statement. Moving the alert case to the top of the `select` does not encode it. This level still has no `default`.

---

<a id="does-one-select-run-every-ready-case"></a>
# Does one select run every ready case?

```go
package main

import "fmt"

func main() {
	a := make(chan int, 1)
	b := make(chan int, 1)
	a <- 10
	b <- 20

	select {
	case v := <-a:
		fmt.Println("first", v)
	case v := <-b:
		fmt.Println("first", v)
	}

	fmt.Println("left", len(a)+len(b))
}
```

The program prints one `first` line, either `10` or `20`, then `left 1`. One `select` executes one case. The other buffered value is still there, which is why the length sum is 1. Looping around `select` is how a later statement takes the remaining value. A single statement never walks the ready cases in source order and runs each body.

---

<a id="why-is-a-receive-from-alerts-and-then-from-metrics-a-different-program"></a>
# Why is a receive from alerts and then from metrics a different program?

```go
package main

import "fmt"

func main() {
	alerts := make(chan string, 1)
	metrics := make(chan string, 1)
	metrics <- "cpu"

	fmt.Println(<-alerts)
	fmt.Println(<-metrics)
}
```

`metrics` is ready. The program still waits on `<-alerts`, and `cpu` sits in its buffer until that first receive completes. Nothing sends on `alerts`, so `main` blocks on the first line, and a plain `go run` prints `fatal error: all goroutines are asleep - deadlock!`. The second print does not run. Two receives in a row are a fixed order. `select` is the statement that can take the operation that is already ready. They are different programs.

---

<a id="what-does-a-select-with-one-case-do"></a>
# What does a select with one case do?

```go
package main

import "fmt"

func main() {
	ch := make(chan string, 1)
	ch <- "one"

	select {
	case v := <-ch:
		fmt.Println(v)
	}
}
```

The only case is ready, so the statement runs it and prints `one`. A single case is a valid `select`. It waits when that operation is not ready, the same way a plain `v := <-ch` waits, and it proceeds when the operation can proceed. The shape is what you keep when a later change adds another case. This file adds no `default`, so the statement has no immediate "continue without a value" path.

---

<a id="does-a-sleep-before-select-choose-the-case"></a>
# Does a sleep before select choose the case?

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	a := make(chan int, 1)
	b := make(chan int, 1)
	a <- 1
	b <- 2
	time.Sleep(time.Millisecond)

	select {
	case <-a:
		fmt.Println("A")
	case <-b:
		fmt.Println("B")
	}
}
```

Both values are buffered before the sleep. After the sleep, both receives are still ready. `Sleep` does not pick a case and does not create an ordering between the two operations. The `select` still prints `A` or `B` by a pseudo-random choice. Sleep is not synchronization. Delete it. The prediction is the same program without the delay: one print, either label, and one value left in a buffer.

---

<a id="does-break-inside-a-select-case-leave-the-loop"></a>
# Does break inside a select case leave the loop?

```go
package main

import "fmt"

func main() {
	ch := make(chan int, 3)
	ch <- 1
	ch <- 2
	ch <- 3
	close(ch)

	for {
		select {
		case v, ok := <-ch:
			if !ok {
				break
			}
			fmt.Println(v)
		}
	}
	fmt.Println("done")
}
```

The program prints `1`, `2`, and `3`, and then it never prints `done`. A `break` with no label ends the innermost `for`, `switch`, or `select`, and a `select` counts as one of those. Here the `break` ends the `select`, not the `for`. After `close(ch)`, every receive is ready and returns `ok == false`, so each iteration takes the same case, breaks out of the `select`, and starts the next iteration. The loop spins forever, and the goroutine stays runnable, so the deadlock detector stays quiet. `go vet` reports `unreachable code` for the line after the loop. To leave the loop, label it (`loop:` before `for`) and write `break loop`, or `return` from the function. With `break loop`, the program prints `1`, `2`, `3`, and `done`.
