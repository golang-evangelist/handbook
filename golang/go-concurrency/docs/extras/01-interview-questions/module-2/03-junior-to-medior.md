# Interview — Junior to intermediate

> **Track:** interview
>
> **Level:** junior to intermediate
>
> **Material:** [module 2, `sync.WaitGroup`](../../../module-2/03-waitgroup.md). `Squares` and `Gather` in `examples/module-2/waitgroup` are the `WaitGroup.Go` loops.
>
> **Out of scope:** `errgroup` as the answer (lesson 03 names it for "first error wins"), a mutex as the way to publish results, `context`. Here results and errors move on a channel.

Predict the program before you run it. `Wait` blocks until the counter is zero, returns no error, and does not make a shared slice safe. `time.Sleep` is not a stand-in for `Done`.

---

# Contents

- [Why does Add sit before go?](#why-does-add-sit-before-go)
- [What does Wait return when Done is missing?](#what-does-wait-return-when-done-is-missing)
- [Why does Done belong in defer?](#why-does-done-belong-in-defer)
- [What does a second Done do?](#what-does-a-second-done-do)
- [Does Wait return the error from the work?](#does-wait-return-the-error-from-the-work)
- [Does Wait make a shared slice safe?](#does-wait-make-a-shared-slice-safe)
- [What does WaitGroup.Go do when the function panics?](#what-does-waitgroupgo-do-when-the-function-panics)
- [What does the return of the function synchronize with?](#what-does-the-return-of-the-function-synchronize-with)
- [What happens when WaitGroup.Go is used with go 1.24 in go.mod?](#what-happens-when-waitgroupgo-is-used-with-go-124-in-gomod)

---

<a id="why-does-add-sit-before-go"></a>
# Why does Add sit before go?

```go
package main

import "sync"

func main() {
	var wg sync.WaitGroup
	go func() {
		wg.Add(1)
		defer wg.Done()
		// work
	}()
	wg.Wait()
}
```

`Wait` and `Add` have no agreement when `Add` runs inside the new goroutine. `Wait` can observe a zero counter and return before `Add` runs. The `Wait` in `main` then does not cover that work. Call `Add` in the caller, before `go`, so the counter is already positive when `Wait` looks. `go vet` reports this mistake as `WaitGroup.Add called from inside new goroutine`. `WaitGroup.Go` does that `Add` inside the method, before it starts the goroutine. Calling `Go` after a `Wait` that already returned is a new count, covered by a later `Wait`.

---

<a id="what-does-wait-return-when-done-is-missing"></a>
# What does Wait return when Done is missing?

```go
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
	}()
	wg.Wait()
	fmt.Println("after")
}
```

`Add(1)` makes the counter 1. The goroutine prints `work` and returns without `Done`. `Wait` blocks until the counter is zero, so `after` never prints. If `main` is stuck in `Wait` and every other goroutine has exited, a plain `go run` prints `fatal error: all goroutines are asleep - deadlock!` and exits with status 2. `defer wg.Done()` is the form that runs on the way out. `time.Sleep` after `Wait` does not decrement the counter. Sleep is not synchronization.

---

<a id="why-does-done-belong-in-defer"></a>
# Why does Done belong in defer?

```go
package main

import "sync"

func main() {
	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		if false {
			return
		}
		// work
	}()
	wg.Wait()
}
```

`defer wg.Done()` runs on every return from that function, including the early return. The counter still reaches zero, and `Wait` returns. A `Done` that sits on only one path leaves `Wait` blocked when that path is skipped. `Add` does not belong in a `defer`. `Add` belongs before `go`. One `Done` matches one unit passed to `Add`. The `WaitGroup` still carries no value. The work that must be published goes on a channel.

---

<a id="what-does-a-second-done-do"></a>
# What does a second Done do?

```go
package main

import "sync"

func main() {
	var wg sync.WaitGroup
	wg.Add(1)
	wg.Done()
	wg.Done()
}
```

The first `Done` brings the counter to zero. The second `Done` drives it negative. The program panics with `sync: negative WaitGroup counter`. `Done` is `Add(-1)`. The number of `Done` calls has to equal the sum of every `Add`. An extra `Done` is not a harmless double-check, and a copied `WaitGroup` is a different bug: `Done` on the copy updates the copy, and the caller's `Wait` never sees it. Pass a pointer, or close over the one value in the same function.

---

<a id="does-wait-return-the-error-from-the-work"></a>
# Does Wait return the error from the work?

```go
package main

import (
	"errors"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		_ = errors.New("boom")
	}()
	wg.Wait()
}
```

`Wait` has no result. It returns when the counter is zero, and this program's `Wait` does return, because `Done` ran. The error value was discarded inside the goroutine. `Wait` did not carry it, and it did not fail the call. Lesson 03 names `errgroup` (`golang.org/x/sync/errgroup`) for the case where the first error should win; here, send the outcome on a channel, including a failure, and let one receiver read it. A `WaitGroup` is only the barrier that says every counted goroutine has finished.

---

<a id="does-wait-make-a-shared-slice-safe"></a>
# Does Wait make a shared slice safe?

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	var out []int
	for i := 0; i < 2; i++ {
		wg.Add(1)
		go func(v int) {
			defer wg.Done()
			out = append(out, v)
		}(i)
	}
	wg.Wait()
	fmt.Println(out)
}
```

`Add` runs before each `go`, and each goroutine calls `Done`, so `Wait` does wait until both calls return. Both goroutines still `append` to `out`. That is a data race. The program is incorrect. This is a `main` program, so `go run -race` reports it with `WARNING: DATA RACE`. A plain `go run` usually looks fine and prints both values, for example `[1 0]`, which is why the race needs the detector. `Wait` does not make the slice safe, and it does not publish the elements. Send each result on a channel. The one receiver appends. This module does not reach for a mutex to silence the race, and it does not need `errgroup` to collect it.

---

<a id="what-does-waitgroupgo-do-when-the-function-panics"></a>
# What does WaitGroup.Go do when the function panics?

```go
package main

import "sync"

func main() {
	var wg sync.WaitGroup
	wg.Go(func() {
		panic("job")
	})
	wg.Wait()
}
```

`WaitGroup.Go` does `Add`, starts the goroutine, and calls `Done` when the function returns normally. The function must not panic. `Go` does not swallow the panic: it recovers it and panics again without calling `Done`, so `Wait` does not return. This program crashes with `panic: job [recovered, repanicked]`. `Wait` is not an error return for that panic, and a panic is not a value you send by omitting a channel. Keep the failure inside the function as a value on a channel if the caller must hear it. `Squares` and `Gather` in `examples/module-2/waitgroup` are the loops that call `Go` and then `Wait`.

---

<a id="what-does-the-return-of-the-function-synchronize-with"></a>
# What does the return of the function synchronize with?

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	n := 0
	wg.Go(func() {
		n = 1
	})
	wg.Wait()
	fmt.Println(n)
}
```

`Go` starts the function. The return of that function synchronizes before the `Wait` it unblocks. After `Wait` returns, this program prints `1`. The write to `n` happened before the return, and that return happens before this `Wait` proceeds, so the print sees the write. That is the `WaitGroup` edge. It is not a license to `append` from many goroutines: each of those appends would still race with the others. One writer, or a channel into one writer, is the publication this module uses. `Squares` in `examples/module-2/waitgroup` relies on the same edge, checked with `go test -race ./examples/module-2/waitgroup`.

---

<a id="what-happens-when-waitgroupgo-is-used-with-go-124-in-gomod"></a>
# What happens when WaitGroup.Go is used with go 1.24 in go.mod?

The module's `go.mod` says `go 1.24`:

```text
module example

go 1.24
```

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	wg.Go(func() {
		fmt.Println("work")
	})
	wg.Wait()
}
```

`WaitGroup.Go` was added in Go 1.25. The `go` line in `go.mod` does not remove it from the toolchain you have installed: if that toolchain is Go 1.25 or later, `go build` and `go run` succeed and the program prints `work`. Only `go vet` reports the mismatch, with `sync.(*WaitGroup).Go requires go1.25 or later (module is go1.24)`. The method is part of the library; the `go` line says which language version the module promises to its users. Raise the `go` line to `1.25` or later, or write `wg.Add(1)` before `go func() { defer wg.Done(); ... }()`, which does the same three steps by hand.
