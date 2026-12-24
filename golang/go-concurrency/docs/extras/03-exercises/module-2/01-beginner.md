# Exercises — Beginner

> **Module:** 2 · [`select`](../../../module-2/01-select.md) · no `default`, no `WaitGroup`
>
> Write the prediction in a comment before you run the program. One `select` runs one case. Several ready cases are pseudo-random. Source order is not priority. `time.Sleep` is not how a case is chosen.

Scratch code stays out of `examples/`. This level does not import `sync`. Try each exercise before you open its solution.

**Deadlocks in these exercises.** When a `select` has no ready case and no `default`, it waits. If every goroutine is waiting like that, a plain `go run` prints `fatal error: all goroutines are asleep - deadlock!` and then `exit status 2` (`go run` itself returns 1; the built binary exits with status 2). The same program built with `-race` hangs instead. Inside `go test` the deadlock error is not printed: the test hangs until `panic: test timed out after <d>`, for example with `go test -timeout 5s`. So an exercise that asks for the deadlock error uses `go run`, for example `timeout 10 go run .`.

---

# Contents

- [Exercise A — one ready case](#exercise-a-one-ready-case)
- [Exercise B — no case ready](#exercise-b-no-case-ready)
- [Exercise C — two ready cases](#exercise-c-two-ready-cases)
- [Exercise D — case order](#exercise-d-case-order)
- [Exercise E — one statement, one body](#exercise-e-one-statement-one-body)
- [Exercise F — two plain receives](#exercise-f-two-plain-receives)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-one-ready-case"></a>
# Exercise A — one ready case

Create two buffered channels of capacity 1. Send a string on only one of them. `select` on a receive from each. Print the string the statement took.

**Done when:** the comment names the channel you filled, and the program prints that string. The empty channel's case does not run. The file has no `default` and no `time.Sleep`.

**Hint:** a receive case is ready only when its channel has a value to give. With one value buffered on `b` and nothing on `a`, only the case for `b` can run.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import "fmt"

func main() {
	a := make(chan string, 1)
	b := make(chan string, 1)
	// Prediction: only b holds a value, so the b case runs and prints "from b".
	b <- "from b"
	select {
	case s := <-a:
		fmt.Println("a:", s)
	case s := <-b:
		fmt.Println("b:", s)
	}
}
```

Run `go run .` in the directory with `main.go`. It prints `b: from b` on every run, and `go vet .` and `go run -race .` are clean.

</details>

---

<a id="exercise-b-no-case-ready"></a>
# Exercise B — no case ready

`select` on two channels from `make(chan string)`, with nothing sent. Predict the outcome in a comment. Run the program with `timeout 10 go run .` so the wait cannot hang your terminal forever.

**Done when:** the comment says `main` waits in `select`, and the run prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`. You do not add `default` to hide the wait. A comment also says what `go run -race .` and the same body inside `go test` do instead.

**Hint:** nothing is ever sent, and no other goroutine exists, so every goroutine is asleep in the `select`. Only `go run` reports that as a deadlock; see the note at the top of this file.

<details>
<summary>Solution</summary>

```go
// main.go
package main

func main() {
	a := make(chan string)
	b := make(chan string)
	// Prediction: nothing is sent on a or b, so main waits in the select.
	// No other goroutine exists, so go run prints
	// "fatal error: all goroutines are asleep - deadlock!" and "exit status 2".
	// Built with -race, the same program hangs instead.
	// Inside go test, it hangs until "panic: test timed out after 5s" (go test -timeout 5s).
	select {
	case <-a:
	case <-b:
	}
}
```

`timeout 10 go run .` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`. `timeout 5 go run -race .` prints nothing and is killed by `timeout` (status 124). With the same `select` in a test, `go test -timeout 5s` hangs and then fails with `panic: test timed out after 5s`.

</details>

---

<a id="exercise-c-two-ready-cases"></a>
# Exercise C — two ready cases

Buffer two values, one on each channel, before the `select`. Print a different label in each case. Run the program many times and count the labels.

**Done when:** the comment says the choice is pseudo-random and that one run is not a rule. The counts include both labels across the runs. After one `select`, a comment records that the other buffer still holds its value (`len` sum 1).

**Hint:** repeat the whole experiment, not just the `select`: make fresh channels, send on both, run one `select`, and count the label. A loop of 1000 rounds in one program gives the same picture as 1000 separate runs.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import "fmt"

func main() {
	// Prediction: both cases are ready, so the choice is pseudo-random.
	// One run is not a rule; across 1000 rounds both labels appear.
	countA, countB := 0, 0
	for range 1000 {
		a := make(chan string, 1)
		b := make(chan string, 1)
		a <- "A"
		b <- "B"
		select {
		case <-a:
			countA++
		case <-b:
			countB++
		}
		// One select took one value, so the other buffer still holds its value.
		if left := len(a) + len(b); left != 1 {
			panic(fmt.Sprintf("left %d, want 1", left))
		}
	}
	fmt.Println("A:", countA, "B:", countB, "left after each select: 1")
}
```

`go run .` printed, for example, `A: 497 B: 503 left after each select: 1`. The two counts change from run to run, but both were above zero in every run, and `go run -race .` is clean.

</details>

---

<a id="exercise-d-case-order"></a>
# Exercise D — case order

Keep both values buffered. Swap the source order of the two cases and run the same count as in Exercise C.

**Done when:** the comment says the first case in the file still has no priority. Both orders produce both labels across runs. No `time.Sleep` sits between the sends and the `select`.

**Hint:** reuse the loop from Exercise C and only swap the two `case` lines. If source order were priority, the case written first would win every round.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import "fmt"

func main() {
	// Prediction: b is written first, but the first case in the file still has no priority.
	// Across 1000 rounds both labels appear.
	countA, countB := 0, 0
	for range 1000 {
		a := make(chan string, 1)
		b := make(chan string, 1)
		a <- "A"
		b <- "B"
		select {
		case <-b:
			countB++
		case <-a:
			countA++
		}
	}
	fmt.Println("A:", countA, "B:", countB)
}
```

`go run .` printed, for example, `A: 505 B: 495`. Writing `b` first did not make `B` win more often, and both labels appeared in every run.

</details>

---

<a id="exercise-e-one-statement-one-body"></a>
# Exercise E — one statement, one body

Fill two buffers. Run one `select`. Print which case ran, then print `len` of both channels.

**Done when:** the comment says one `select` executes one case. The program prints one label and a combined length of 1. A second receive after the `select` prints the value that stayed buffered.

**Hint:** remember which case ran, then receive from the other channel with a plain `<-`. That value is still in its buffer, so the plain receive does not block.

<details>
<summary>Solution</summary>

```go
// main.go
package main

import "fmt"

func main() {
	a := make(chan string, 1)
	b := make(chan string, 1)
	a <- "A"
	b <- "B"
	// Prediction: one select executes one case, so one label is printed
	// and len(a)+len(b) is 1 afterwards.
	tookA := false
	select {
	case s := <-a:
		tookA = true
		fmt.Println("case a:", s)
	case s := <-b:
		fmt.Println("case b:", s)
	}
	fmt.Println("len(a) =", len(a), "len(b) =", len(b), "sum =", len(a)+len(b))
	if tookA {
		fmt.Println("still buffered:", <-b)
	} else {
		fmt.Println("still buffered:", <-a)
	}
}
```

`go run .` printed either

```text
case a: A
len(a) = 0 len(b) = 1 sum = 1
still buffered: B
```

or the same three lines with `case b: B`, `len(a) = 1 len(b) = 0 sum = 1`, and `still buffered: A`.

</details>

---

<a id="exercise-f-two-plain-receives"></a>
# Exercise F — two plain receives

Send on the second channel only. Receive from the first channel, then from the second, with ordinary `<-` expressions. In a second program, replace those two lines with one `select`.

**Done when:** the first comment names the deadlock error, and that run matches it. The second comment says the `select` prints the value that was already buffered. The two programs stay as two functions in a test file, or as two files, so the difference is visible. No `default`.

**Hint:** one file cannot hold two `func main`. Put the blocking version and the `select` version in two directories, `plain/` and `sel/`, each with its own `main`. A plain receive from an empty unbuffered channel waits for a sender, even when the next line would receive a value that is already there.

<details>
<summary>Solution</summary>

```go
// plain/main.go
package main

import "fmt"

func main() {
	first := make(chan string)
	second := make(chan string, 1)
	second <- "from second"
	// Prediction: the receive from first waits for a sender that never comes.
	// go run prints "fatal error: all goroutines are asleep - deadlock!" and "exit status 2".
	fmt.Println(<-first)
	fmt.Println(<-second)
}
```

```go
// sel/main.go
package main

import "fmt"

func main() {
	first := make(chan string)
	second := make(chan string, 1)
	second <- "from second"
	// Prediction: the select takes the ready case, prints "from second", and returns.
	select {
	case s := <-first:
		fmt.Println(s)
	case s := <-second:
		fmt.Println(s)
	}
}
```

`timeout 10 go run .` in `plain/` prints `fatal error: all goroutines are asleep - deadlock!` and `exit status 2`. `go run .` in `sel/` prints `from second` on every run.

</details>

---

<a id="level-checklist"></a>
# Level checklist

- [ ] A–F done, each with the prediction comment above the run
- [ ] You can say that several ready cases are pseudo-random, and that source order is not priority
- [ ] You can say how a deadlock shows up under `go run`, under `-race`, and inside `go test`
- [ ] No `default`, no `WaitGroup`, no `time.Sleep` used as synchronization
