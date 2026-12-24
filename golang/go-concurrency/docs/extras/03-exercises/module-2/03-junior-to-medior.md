# Exercises — Junior to intermediate

> **Module:** 2 · [`sync.WaitGroup`](../../../module-2/03-waitgroup.md) · `WaitGroup.Go` on Go 1.25
>
> `Add` before `go`. `Done` in `defer`. `Wait` carries no error and does not make a shared slice safe. The return of the function passed to `Go` synchronizes before the `Wait` it unblocks. [`examples/module-2/waitgroup`](../../../../examples/module-2/waitgroup/) shows that loop in `Squares` and `Gather`. [Lesson 03](../../../module-2/03-waitgroup.md) names `errgroup` (`golang.org/x/sync`) for "the first error wins"; these exercises keep errors as values and do not use it.

`go test -race` is required on the slice exercise. `time.Sleep` is not a substitute for `Done`. When a missing `Done` leaves every goroutine asleep, `timeout 10 go run .` prints `fatal error: all goroutines are asleep - deadlock!` and then `exit status 2` (`go run` itself returns 1; the built binary exits with status 2). The same program built with `-race` hangs instead, and inside `go test` it hangs until `panic: test timed out after <d>`.

Try each exercise before you open its solution.

---

# Contents

- [Exercise A — Add before go](#exercise-a-add-before-go)
- [Exercise B — Done in defer](#exercise-b-done-in-defer)
- [Exercise C — a missing Done](#exercise-c-a-missing-done)
- [Exercise D — Done twice](#exercise-d-done-twice)
- [Exercise E — a shared slice](#exercise-e-a-shared-slice)
- [Exercise F — WaitGroup.Go](#exercise-f-waitgroupgo)
- [Level checklist](#level-checklist)

---

<a id="exercise-a-add-before-go"></a>
# Exercise A — Add before go

Write two programs. In the first, `Add(1)` runs inside the goroutine and `main` calls `Wait`. In the second, `Add(1)` runs in `main` before `go`, and the goroutine uses `defer wg.Done()`.

**Done when:** the first comment says `Wait` can observe zero and return before `Add`. The second program reaches the line after `Wait` only after the goroutine has called `Done`, with no `time.Sleep`. You ran the second under `go test -race`. You ran `go vet` on the first and noted what it reports.

**Hint:** nothing orders the goroutine's first line before `main`'s `Wait`. If `Wait` runs while the counter is still zero, it returns at once. `go vet` knows this pattern.

<details>
<summary>Solution</summary>

```go
// addinside/main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	go func() {
		wg.Add(1) // too late: Wait may already have seen zero
		defer wg.Done()
		fmt.Println("work")
	}()
	// Prediction: Wait can observe zero and return before Add, so main may print "after"
	// and exit before the goroutine prints "work".
	wg.Wait()
	fmt.Println("after")
}
```

```go
// addbefore/main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	wg.Add(1) // before go
	go func() {
		defer wg.Done()
		fmt.Println("work")
	}()
	// Prediction: Wait returns only after the goroutine has called Done, so "work" comes before "after".
	wg.Wait()
	fmt.Println("after")
}
```

In `addinside/`, `go vet .` reports `WaitGroup.Add called from inside new goroutine`. `go run .` usually printed only `after`, because `main` returned and the process exited before the goroutine ran. Usually it prints only `after`; now and then the goroutine runs first and prints `work` too. In `addbefore/`, `go run .` printed `work` then `after` on every run, and `go run -race .` was clean.

</details>

---

<a id="exercise-b-done-in-defer"></a>
# Exercise B — Done in defer

Start one goroutine that returns early on one path and falls through on another. `Done` is deferred at the top. `Wait` in `main`, then print `after`.

**Done when:** the comment says both paths call `Done`, and the program prints `after` for each path. A variant that calls `Done` only on the fall-through path is commented as a blocked `Wait`, and you do not leave that variant running without a timeout.

**Hint:** a deferred call runs on every return from the function, including an early one. A `Done` written at the bottom runs only when the function reaches the bottom.

<details>
<summary>Solution</summary>

```go
// done_test.go
package scratch

import (
	"sync"
	"testing"
)

func work(wg *sync.WaitGroup, early bool, result chan<- string) {
	defer wg.Done() // runs on both paths
	if early {
		result <- "early return"
		return
	}
	result <- "fell through"
}

func TestDoneInDefer(t *testing.T) {
	for _, early := range []bool{true, false} {
		var wg sync.WaitGroup
		result := make(chan string, 1)
		wg.Add(1)
		go work(&wg, early, result)
		// Prediction: both paths call Done, so Wait returns and the test sees the path's message.
		wg.Wait()
		t.Logf("after Wait, early=%v: %s", early, <-result)
	}
}

// A variant that calls Done only on the fall-through path:
//
//	func work(wg *sync.WaitGroup, early bool) {
//		if early {
//			return // Done never runs
//		}
//		wg.Done()
//	}
//
// With early == true, Wait never returns. Under go run the program prints
// "fatal error: all goroutines are asleep - deadlock!" and "exit status 2";
// inside go test it hangs until "panic: test timed out".
```

`go test -race -v .` in the scratch package passes and logs `after Wait, early=true: early return` and `after Wait, early=false: fell through`.

</details>

---

<a id="exercise-c-a-missing-done"></a>
# Exercise C — a missing Done

`Add(1)`, start the goroutine, and omit `Done`. Predict the line after `Wait`.

**Done when:** the comment says `Wait` does not return, and a run that is otherwise idle prints `fatal error: all goroutines are asleep - deadlock!` under `timeout 10 go run .`. A comment says `time.Sleep` after `Wait` does not decrement the counter. The fixed program uses `defer wg.Done()` and prints the line after `Wait`.

**Hint:** the counter goes back to zero only through `Done`. When the goroutine returns without it, `Wait` has nothing left that could wake it.

<details>
<summary>Solution</summary>

```go
// missing/main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		fmt.Println("work")
		// Done is missing
	}()
	// Prediction: the goroutine returns without Done, so Wait does not return.
	// go run prints "work", then "fatal error: all goroutines are asleep - deadlock!", and "exit status 2".
	// A time.Sleep after Wait would not decrement the counter either.
	wg.Wait()
	fmt.Println("after")
}
```

```go
// fixed/main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		fmt.Println("work")
	}()
	wg.Wait()
	fmt.Println("after")
}
```

`timeout 10 go run .` in `missing/` prints `work`, then `fatal error: all goroutines are asleep - deadlock!`, and `exit status 2`. `go run .` in `fixed/` prints `work` then `after`.

</details>

---

<a id="exercise-d-done-twice"></a>
# Exercise D — Done twice

`Add(1)`, then call `Done` twice in a test that expects a panic. In a second function, pass `sync.WaitGroup` by value and call `Done` on the parameter.

**Done when:** the test recovers or expects `sync: negative WaitGroup counter`. The by-value comment says `Done` updates the copy and the caller's `Wait` does not see it. The repaired signature takes `*sync.WaitGroup`.

**Hint:** the second `Done` makes the counter negative, and that panics in the goroutine that calls it. To test it, recover in the same goroutine with a deferred function registered before the call. For the copy, note that a `WaitGroup` parameter that is not a pointer is a separate counter.

<details>
<summary>Solution</summary>

```go
// done_twice_test.go
package scratch

import (
	"fmt"
	"sync"
	"testing"
)

func TestDoneTwicePanics(t *testing.T) {
	defer func() {
		r := recover()
		if r == nil {
			t.Fatal("the second Done did not panic")
		}
		if got := fmt.Sprint(r); got != "sync: negative WaitGroup counter" {
			t.Fatalf("panic = %q, want %q", got, "sync: negative WaitGroup counter")
		}
	}()
	var wg sync.WaitGroup
	wg.Add(1)
	wg.Done()
	wg.Done() // panic: sync: negative WaitGroup counter
}

func finishCopy(wg sync.WaitGroup) {
	wg.Done() // updates the copy; the caller's counter does not change
}

func finish(wg *sync.WaitGroup) {
	wg.Done()
}

func TestByValueCopy(t *testing.T) {
	var wg sync.WaitGroup
	wg.Add(1)
	finishCopy(wg)
	// The caller's Wait would block here, because its counter is still 1.
	// The repaired function takes a pointer:
	finish(&wg)
	wg.Wait() // returns: the pointer version decremented the original
}
```

`go test -race -v .` passes both tests. `go vet .` reports `finishCopy passes lock by value: sync.WaitGroup contains sync.noCopy`, which is exactly the mistake this variant shows. Calling the broken variant's `Wait` after `finishCopy` would block: under `go run` it prints `fatal error: all goroutines are asleep - deadlock!`, and inside `go test` it hangs until `panic: test timed out`.

</details>

---

<a id="exercise-e-a-shared-slice"></a>
# Exercise E — a shared slice

`Add` before each `go`. Two goroutines `append` to one slice. `Wait`, then print the slice. Run `go test -race`. Then change the program so each goroutine sends on a channel and one receiver appends after `Wait`.

**Done when:** the first comment says `Wait` returns and the appends are still a data race. `-race` reports that race. The second program is clean under `-race`, the slice has both values, and `Wait` is not treated as an error return. The file does not import `errgroup` and does not add a mutex. The publication is the channel.

**Hint:** for the second program, give the channel room for every sender (buffer 2 for two goroutines), so no sender blocks while nobody receives. Then `Wait`, `close` the channel, and `range` it. On an unbuffered channel the senders would block, `Wait` would never return, and receiving after `Wait` would deadlock. The other safe shape is a closer goroutine that calls `Wait` and then `close`, while `main` receives with `range` at the same time, as [`examples/module-2/waitgroup`](../../../../examples/module-2/waitgroup/) does in `Gather`.

<details>
<summary>Solution</summary>

```go
// shared/main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	var out []int
	for _, v := range []int{1, 2} {
		wg.Add(1)
		go func() {
			defer wg.Done()
			out = append(out, v) // two goroutines write the same slice header
		}()
	}
	wg.Wait()
	// Prediction: Wait returns, but the appends are still a data race, and -race reports it.
	fmt.Println(out)
}
```

```go
// channel/main.go
package main

import (
	"fmt"
	"sort"
	"sync"
)

func main() {
	results := make(chan int, 2) // room for both senders, so neither blocks
	var wg sync.WaitGroup
	for _, v := range []int{1, 2} {
		wg.Add(1)
		go func() {
			defer wg.Done()
			results <- v
		}()
	}
	wg.Wait()
	close(results) // both senders are done, and nobody else sends
	var out []int
	for v := range results {
		out = append(out, v) // one receiver appends
	}
	sort.Ints(out) // the arrival order is not guaranteed
	fmt.Println(out)
}
```

In `shared/`, `go run -race .` reports `WARNING: DATA RACE` on the `append`. A plain `go run .` usually prints `[2 1]` or `[1 2]`, and sometimes `[1]`, which hides the bug until you look closely. In `channel/`, `go run .` prints `[1 2]` and `go run -race .` is clean.

</details>

---

<a id="exercise-f-waitgroupgo"></a>
# Exercise F — WaitGroup.Go

Call `WaitGroup.Go` for a function that sets an integer to 1 and returns. `Wait`, then print the integer. Compare the loop with `Squares` and `Gather` in [`examples/module-2/waitgroup`](../../../../examples/module-2/waitgroup/). In a comment, write what a panic inside the function does.

**Done when:** the program prints `1` under `go test -race`, and the comment says the return synchronizes before the `Wait` it unblocks. A second comment says `f` must not panic: `Go` recovers the panic and panics again without calling `Done`, so the program crashes. `go test -race ./examples/module-2/waitgroup`, run from `golang/go-concurrency`, stays green, and you did not edit that package.

**Hint:** `wg.Go(f)` does the `Add`, the `go`, and the `Done` when `f` returns. It needs Go 1.25 or later. Read the deferred function in `sync/waitgroup.go` to see what happens to a panic.

<details>
<summary>Solution</summary>

```go
// go_test.go
package scratch

import (
	"sync"
	"testing"
)

func TestWaitGroupGo(t *testing.T) {
	var wg sync.WaitGroup
	x := 0
	wg.Go(func() {
		x = 1
	})
	wg.Wait()
	// The return of the function synchronizes before the Wait it unblocks,
	// so reading x here is safe and sees 1.
	if x != 1 {
		t.Fatalf("x = %d, want 1", x)
	}
}

// A panic inside the function passed to Go: Go recovers it and panics again
// without calling Done ("panic: job [recovered, repanicked]"), and the program
// exits with status 2. So f must not panic.
```

`go test -race -count=20 .` in the scratch package passes. A separate `main` whose `wg.Go` function panics with `"job"` prints `panic: job [recovered, repanicked]` and `exit status 2`, both plain and with `-race`.

</details>

---

<a id="level-checklist"></a>
# Level checklist

- [ ] A–F done
- [ ] `Add` is before `go` in every program you keep, and `go vet` is quiet
- [ ] No `errgroup`, no mutex, no `Sleep` used as synchronization
