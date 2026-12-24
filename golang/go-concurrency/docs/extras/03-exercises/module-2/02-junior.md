# Exercises — Junior

> **Module:** 2 · [`default`](../../../module-2/02-select-default.md) · a nil case · `select{}`
>
> `default` is a poll, not a wait. A tight loop with an empty `default` keeps running and keeps a processor slot (P) busy. A nil case never fires. `select{}` blocks forever. A `Sleep` inside `default` is still a poll.

Write the prediction before the run. To see the deadlock error of a program you predict will block, use `timeout 10 go run .`: it prints `fatal error: all goroutines are asleep - deadlock!` and then `exit status 2` (`go run` itself returns 1; the built binary exits with status 2). The same program built with `-race` hangs instead, and inside `go test` it hangs until `panic: test timed out after <d>`. A test timeout is a safety stop, not synchronization.

A timeout is a different tool from `default`: it is a `case <-time.After(d)`, as [lesson 02](../../../module-2/02-select-default.md) shows. The exercises below do not need one.

Try each exercise before you open its solution.

---

# Contents

- [Exercise A — default on an empty channel](#exercise-a-default-on-an-empty-channel)
- [Exercise B — default beside a ready case](#exercise-b-default-beside-a-ready-case)
- [Exercise C — the spinning loop](#exercise-c-the-spinning-loop)
- [Exercise D — a nil case](#exercise-d-a-nil-case)
- [Exercise E — an empty select](#exercise-e-an-empty-select)
- [Exercise F — a send that takes default](#exercise-f-a-send-that-takes-default)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-default-on-an-empty-channel"></a>
# Exercise A — default on an empty channel

`make(chan int, 1)` and send nothing. `select` a receive and a `default`. Print a different line in each.

**Done when:** the comment says `default` runs immediately, and the program prints that line and returns. A second comment says deleting `default` would wait, and with only `main` blocked would print the deadlock error.

**Hint:** `default` runs when no other case is ready. The buffer is empty, so the receive is not ready and `default` runs at once.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import "fmt"

func main() {
	ch := make(chan int, 1)
	// Prediction: the buffer is empty, so default runs immediately and prints "default".
	// Without default, the select would wait, and go run would print
	// "fatal error: all goroutines are asleep - deadlock!" and "exit status 2".
	select {
	case v := <-ch:
		fmt.Println("received", v)
	default:
		fmt.Println("default")
	}
}
```

`go run .` prints `default` and exits with status 0. With the `default` case removed, `timeout 10 go run .` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`.

</details>

---

<a id="exercise-b-default-beside-a-ready-case"></a>
# Exercise B — default beside a ready case

Send one value into a buffer of 1. `select` the receive, a second ready receive if you want one, and `default`. Put `default` above the cases in the source.

**Done when:** the comment says a ready channel case runs and `default` does not. The program prints the case label. When two channel cases are ready, a count across runs shows both labels and never the `default` label.

**Hint:** `default` is chosen only when no channel case is ready, wherever it is written. When two channel cases are ready, `select` picks between them pseudo-randomly.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import "fmt"

func oneReady() string {
	a := make(chan string, 1)
	a <- "A"
	// Prediction: a is ready, so its case runs even though default is written first.
	select {
	default:
		return "default"
	case s := <-a:
		return s
	}
}

func twoReady() string {
	a := make(chan string, 1)
	b := make(chan string, 1)
	a <- "A"
	b <- "B"
	// Prediction: both channel cases are ready, so one of them runs and default never does.
	select {
	default:
		return "default"
	case <-a:
		return "A"
	case <-b:
		return "B"
	}
}

func main() {
	fmt.Println("one ready:", oneReady())
	counts := map[string]int{}
	for range 1000 {
		counts[twoReady()]++
	}
	fmt.Printf("two ready, 1000 rounds: A=%d B=%d default=%d\n", counts["A"], counts["B"], counts["default"])
}
```

`go run .` printed `one ready: A` and, for example, `two ready, 1000 rounds: A=503 B=497 default=0`. The `default` count stayed 0 in every run.

</details>

---

<a id="exercise-c-the-spinning-loop"></a>
# Exercise C — the spinning loop

Write a `for` that `select`s a receive and an empty `default`, with nobody sending. Bound the loop with a counter you increment in `default`, and stop at a fixed large count so the program can exit. Then delete `default` and predict the new outcome.

**Done when:** the comment says the counted loop stays runnable and keeps a processor slot (P) busy, and the run finishes only because the counter stopped it. The second comment says the blocking `select` waits, and a lone `main` prints `fatal error: all goroutines are asleep - deadlock!`. There is no `time.Sleep` in `default`.

**Hint:** with an empty `default`, the `select` never waits, so the loop spins as fast as the CPU allows. Keep the two versions in two directories, because each needs its own `main`.

<details>
<summary>Solution</summary>

```go
// spin/main.go
package main

import "fmt"

func main() {
	ch := make(chan int)
	spins := 0
	// Prediction: nobody sends, so every select takes default. The loop stays runnable,
	// keeps a processor slot (P) busy, and ends only because spins reaches 1_000_000.
	for spins < 1_000_000 {
		select {
		case <-ch:
		default:
			spins++
		}
	}
	fmt.Println("spins:", spins)
}
```

```go
// block/main.go
package main

func main() {
	ch := make(chan int)
	// Prediction: without default the select waits, and go run prints
	// "fatal error: all goroutines are asleep - deadlock!" and "exit status 2".
	for {
		select {
		case <-ch:
		}
	}
}
```

`go run .` in `spin/` prints `spins: 1000000` and exits with status 0. `timeout 10 go run .` in `block/` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`.

</details>

---

<a id="exercise-d-a-nil-case"></a>
# Exercise D — a nil case

`var ch chan int`, and a second channel from `make` that already holds one value. `select` both receives.

**Done when:** the comment says the nil case never fires, and the program prints the real channel's label. A second program has only the nil case and no `default`. Its comment names the deadlock error, and you run it with `timeout 10 go run .`. A comment says assigning `nil` on purpose is how you disable a case, and an accidental nil is a case that cannot run.

**Hint:** a send or a receive on a nil channel blocks forever, so a nil case is never ready. It is skipped, and the other case runs if it can. [Lesson 07](../../../module-2/07-fan-in.md) uses this on purpose: it sets a finished input to `nil` to switch that case off in a merge loop.

<details>
<summary>Solution</summary>

```go
// nilcase/main.go
package main

import "fmt"

func main() {
	var ch chan int // nil
	real := make(chan int, 1)
	real <- 7
	// Prediction: the nil case never fires, so the select prints "real: 7".
	// Assigning nil on purpose is how you disable a case.
	// An accidental nil is a case that cannot run.
	select {
	case v := <-ch:
		fmt.Println("nil:", v)
	case v := <-real:
		fmt.Println("real:", v)
	}
}
```

```go
// nilonly/main.go
package main

import "fmt"

func main() {
	var ch chan int // nil
	// Prediction: the only case can never be ready, so main waits.
	// go run prints "fatal error: all goroutines are asleep - deadlock!" and "exit status 2".
	select {
	case v := <-ch:
		fmt.Println(v)
	}
}
```

`go run .` in `nilcase/` prints `real: 7` on every run. `timeout 10 go run .` in `nilonly/` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`.

</details>

---

<a id="exercise-e-an-empty-select"></a>
# Exercise E — an empty select

Write `select {}` in `main`. In a second program write `select { default: fmt.Println("ran") }`.

**Done when:** the first comment says `select{}` blocks forever, and the run prints the deadlock error. The second comment says `default` runs immediately, and that program prints `ran` and exits. A comment says the empty `select` is not a pause and not a wait for a group of workers.

**Hint:** `select {}` has no case that could ever become ready, so it waits forever. Adding `default` turns it into a statement that returns at once.

<details>
<summary>Solution</summary>

```go
// empty/main.go
package main

func main() {
	// Prediction: select{} blocks forever. It is not a pause and not a wait for a group of workers.
	// go run prints "fatal error: all goroutines are asleep - deadlock!" and "exit status 2".
	select {}
}
```

```go
// withdefault/main.go
package main

import "fmt"

func main() {
	// Prediction: default runs immediately, so the program prints "ran" and exits.
	select {
	default:
		fmt.Println("ran")
	}
}
```

`timeout 10 go run .` in `empty/` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`. `go run .` in `withdefault/` prints `ran` and exits with status 0.

</details>

---

<a id="exercise-f-a-send-that-takes-default"></a>
# Exercise F — a send that takes default

`select` a send of `1` on `make(chan int)` with no receiver, plus `default`. Print `sent` or `dropped`. Repeat with `make(chan int, 1)` twice.

**Done when:** the comment says the unbuffered send prints `dropped` and the value was not delivered. The buffered channel prints `sent` once and `dropped` the second time. Code after `default` does not treat the send as done. No `time.Sleep`.

**Hint:** a send case is ready when the send can complete at once: a receiver is waiting, or the buffer has room. When `default` ran, the value was not delivered, so do not count it as sent.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import "fmt"

func trySend(ch chan<- int, v int) string {
	select {
	case ch <- v:
		return "sent"
	default:
		return "dropped" // the value was not delivered
	}
}

func main() {
	// Prediction: the unbuffered send has no receiver, so it prints "dropped".
	unbuffered := make(chan int)
	fmt.Println("unbuffered:", trySend(unbuffered, 1))

	// Prediction: the buffer of 1 has room once, so the first send prints "sent"
	// and the second prints "dropped".
	buffered := make(chan int, 1)
	fmt.Println("buffered, first:", trySend(buffered, 1))
	fmt.Println("buffered, second:", trySend(buffered, 1))
	fmt.Println("buffered holds:", len(buffered), "value:", <-buffered)
}
```

`go run .` prints:

```text
unbuffered: dropped
buffered, first: sent
buffered, second: dropped
buffered holds: 1 value: 1
```

The same non-blocking send is `selectpatterns.TrySend` in [`examples/module-2/selectpatterns`](../../../../examples/module-2/selectpatterns/).

</details>

---

<a id="level-checklist"></a>
# Level checklist

- [ ] A–F done, each with the prediction comment
- [ ] You can say `default` is a poll, a tight loop keeps a processor slot (P) busy, a nil case never fires, and `select{}` blocks forever
- [ ] You can say a timeout is a `time.After` case, not `default`
- [ ] No `WaitGroup`, and no `Sleep` used as synchronization
