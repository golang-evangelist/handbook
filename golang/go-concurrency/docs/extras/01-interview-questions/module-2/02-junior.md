# Interview — Junior

> **Track:** interview
>
> **Level:** junior
>
> **Material:** [module 2, `default`](../../../module-2/02-select-default.md), plus a nil case and an empty `select` from the [`select` lesson](../../../module-2/01-select.md).
>
> **Out of scope:** `WaitGroup`, pools, `context`. `default` is not a timeout; a timeout is a `time.After` or timer case, as the `default` lesson shows.

Predict the program before you run it. A plain `go run` of a blocking `select` can end with `fatal error: all goroutines are asleep - deadlock!` and exit status 2. A `default` loop does not: the caller stays runnable and keeps a P busy. A P is a processor slot, one of the runtime's places for running Go code. `time.Sleep` inside `default` is still a poll.

---

# Contents

- [When does default run?](#when-does-default-run)
- [What happens when a case is ready and default is present?](#what-happens-when-a-case-is-ready-and-default-is-present)
- [What does a tight default loop do?](#what-does-a-tight-default-loop-do)
- [What does a nil case do?](#what-does-a-nil-case-do)
- [What does an empty select do?](#what-does-an-empty-select-do)
- [Is default a short wait?](#is-default-a-short-wait)
- [What does a non-blocking send that takes default deliver?](#what-does-a-non-blocking-send-that-takes-default-deliver)
- [Does sleep inside default synchronize?](#does-sleep-inside-default-synchronize)
- [How does a non-blocking receive tell an empty channel from a closed one?](#how-does-a-non-blocking-receive-tell-an-empty-channel-from-a-closed-one)

---

<a id="when-does-default-run"></a>
# When does default run?

```go
package main

import "fmt"

func main() {
	ch := make(chan int, 1)
	select {
	case v := <-ch:
		fmt.Println("got", v)
	default:
		fmt.Println("poll")
	}
}
```

`ch` is empty, so the receive is not ready. `default` runs immediately and the program prints `poll`. The statement does not wait. `default` is a poll: look once, and continue when no channel case can proceed. It is not a wait of a few milliseconds, and it is not the branch you use when the program needs the value. Delete `default` when the receive is the point, and let that case block.

---

<a id="what-happens-when-a-case-is-ready-and-default-is-present"></a>
# What happens when a case is ready and default is present?

```go
package main

import "fmt"

func main() {
	a := make(chan int, 1)
	b := make(chan int, 1)
	a <- 1
	b <- 2

	select {
	default:
		fmt.Println("poll")
	case <-a:
		fmt.Println("A")
	case <-b:
		fmt.Println("B")
	}
}
```

`default` is not a candidate while a channel case is ready. The program prints `A` or `B`, never `poll`. Placing `default` above the cases does not give it priority, and it does not rank `A` above `B`. Among the ready channel cases the choice is still pseudo-random. One `select` may contain at most one `default`. A ready receive takes a channel case.

---

<a id="what-does-a-tight-default-loop-do"></a>
# What does a tight default loop do?

```go
package main

func main() {
	ch := make(chan int)
	for {
		select {
		case <-ch:
			return
		default:
		}
	}
}
```

Nothing sends on `ch`, and `default` is empty, so the loop starts another `select` at once. The caller stays runnable. It keeps a P busy instead of parking in `select`. The receive does not arrive sooner. The deadlock detector stays quiet because this caller is not asleep: one core sits in the empty check. Delete `default` when the loop's job is to wait. The blocking form parks until `ch` is ready. With no sender, a plain `go run` of that blocking form ends with the deadlock message, which is the honest result. The spin hides it.

---

<a id="what-does-a-nil-case-do"></a>
# What does a nil case do?

```go
package main

import "fmt"

func main() {
	var ch chan int
	other := make(chan int, 1)
	other <- 1

	select {
	case <-ch:
		fmt.Println("nil")
	case <-other:
		fmt.Println("other")
	}
}
```

`ch` is nil. A nil case is never ready, so it never fires. The program prints `other`. Assigning `nil` on purpose is how you disable a case. An accidental nil is a case that cannot run. If this `select` had only `case <-ch` and no `default`, it would wait forever, and a plain `go run` with only `main` left would end with the deadlock message. A nil channel is not an empty buffer from `make`. The empty buffer is a real channel whose receive is simply not ready yet.

---

<a id="what-does-an-empty-select-do"></a>
# What does an empty select do?

```go
package main

func main() {
	select {}
}
```

`select{}` has no case. It blocks forever. `main` waits there, and the runtime prints `fatal error: all goroutines are asleep - deadlock!`. It is not a pause, not a timer, and not a wait for a set of workers. `select { default: }` is a different statement: that one runs `default` and returns. The empty form has nothing to run, so it stays blocked. Waiting for workers is the job of `WaitGroup`, later in this module. This statement does not do that wait.

---

<a id="is-default-a-short-wait"></a>
# Is default a short wait?

```go
package main

import "fmt"

func main() {
	ch := make(chan int)
	select {
	case <-ch:
		fmt.Println("got")
	default:
		fmt.Println("now")
	}
	fmt.Println("after")
}
```

The program prints `now` and then `after`, with no delay on `ch`. `default` ran because the receive was not ready, and the statement returned immediately. It did not wait "up to" any duration. A timeout is a different tool: a `case <-time.After(d)`, or a receive from a timer, which waits until the value arrives or the time runs out. `default` never waits. If the next line must run only after a value arrives, the `select` has one case, the receive, and no `default`.

---

<a id="what-does-a-non-blocking-send-that-takes-default-deliver"></a>
# What does a non-blocking send that takes default deliver?

```go
package main

import "fmt"

func main() {
	ch := make(chan int)
	select {
	case ch <- 1:
		fmt.Println("sent")
	default:
		fmt.Println("dropped")
	}
}
```

The send is not ready: the capacity is 0 and no receiver is waiting. `default` runs and the program prints `dropped`. The value was not sent. Code after the `select` must treat the send as skipped. The same shape on `make(chan int, 1)` prints `sent` the first time, because the buffer has room, and `dropped` the second time, because the buffer is full. A best-effort send is a real contract only when losing the value is acceptable. It is not a delivery guarantee.

---

<a id="does-sleep-inside-default-synchronize"></a>
# Does sleep inside default synchronize?

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	ch := make(chan int)
	for i := 0; i < 3; i++ {
		select {
		case v := <-ch:
			fmt.Println(v)
			return
		default:
			time.Sleep(time.Millisecond)
		}
	}
	fmt.Println("gave up")
}
```

Nothing sends. Each iteration takes `default`, sleeps, and tries again. The program prints `gave up`. The sleep lowers how hot the loop is. It does not park on `ch`, and it does not create a happens-before edge with a send this program never performs. The loop is still a poll. Sleep is not synchronization. Three quiet iterations are not evidence that a sender and this loop agreed on anything.

---

<a id="how-does-a-non-blocking-receive-tell-an-empty-channel-from-a-closed-one"></a>
# How does a non-blocking receive tell an empty channel from a closed one?

```go
package main

import "fmt"

func tryRecv(ch <-chan int) (v int, received, closed bool) {
	select {
	case v, ok := <-ch:
		if !ok {
			return 0, false, true
		}
		return v, true, false
	default:
		return 0, false, false
	}
}

func main() {
	ch := make(chan int, 1)
	fmt.Println(tryRecv(ch))
	ch <- 7
	fmt.Println(tryRecv(ch))
	close(ch)
	fmt.Println(tryRecv(ch))
	fmt.Println(tryRecv(ch))
}
```

The program prints `0 false false`, `7 true false`, `0 false true`, and `0 false true`. A receive from a closed channel is always ready, even when the buffer is empty, and it returns the zero value with `ok == false`. So the `case` form `v, ok := <-ch` separates the two outcomes: `default` runs only when nothing is waiting and the channel is still open. A `TryRecv` that returns only `(int, bool)` cannot make that distinction, because `ok == false` then covers both "nothing waiting" and "closed and drained"; that is `TryRecv` in `examples/module-2/selectpatterns`. The third result, `closed`, is what tells them apart. After the `close`, every later call reports `closed`, because a closed channel stays closed.
