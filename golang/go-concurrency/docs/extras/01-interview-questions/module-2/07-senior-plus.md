# Interview — Senior+

> **Track:** interview
>
> **Level:** senior+
>
> **Material:** [module 2](../../../module-2/README.md) backpressure and leaks. The tools stay `select`, `WaitGroup`, pools, pipelines, fan-out, and fan-in.
>
> **Out of scope:** importing `context` as the required stop, a mutex, atomics. Course module 3 is where `context` lives.

Predict the program before you run it. A huge buffer hides a block. Leaving `range` early blocks the sender. `Add` after `Wait` has already observed zero starts a new wait. `time.Sleep` does not repair a leak. `close` does not kill a goroutine.

---

# Contents

- [What does a huge buffer change about the block?](#what-does-a-huge-buffer-change-about-the-block)
- [What happens when the consumer leaves range early?](#what-happens-when-the-consumer-leaves-range-early)
- [Does close kill the sender that is blocked?](#does-close-kill-the-sender-that-is-blocked)
- [What does Add do after Wait already returned?](#what-does-add-do-after-wait-already-returned)
- [Why is context not the stop in this module?](#why-is-context-not-the-stop-in-this-module)
- [How does a sender leave without context?](#how-does-a-sender-leave-without-context)
- [Does sleep make a leaked send finish?](#does-sleep-make-a-leaked-send-finish)
- [Does a default loop apply backpressure?](#does-a-default-loop-apply-backpressure)
- [Is time.After inside a loop a total deadline?](#is-timeafter-inside-a-loop-a-total-deadline)

---

<a id="what-does-a-huge-buffer-change-about-the-block"></a>
# What does a huge buffer change about the block?

```go
jobs := make(chan int, 1_000_000)
for i := 0; i < 1000; i++ {
	jobs <- i
}
```

The thousand sends return. The producer looks finished. The workers may be far behind, and the values sit in the buffer. The block was moved into memory. It was not removed. The send after the buffer is full blocks the same way an unbuffered send blocks when no receiver is waiting. A capacity you can justify, often zero, stalls the producer while the queue is still small. That stall is backpressure. `cap` of a million hides it until the process is already holding a large queue, or until it runs out of memory first.

---

<a id="what-happens-when-the-consumer-leaves-range-early"></a>
# What happens when the consumer leaves range early?

```go
for v := range results {
	if seen == 10 {
		break
	}
	seen++
	_ = v
}
```

`break` leaves the loop. Workers are in `results <-`, or they reach that send with no receiver left. The send blocks. `Done` does not run while the worker sits there, so a closer waiting on `Wait` does not close `results` either. If the rest of the process stays up, the workers leak. If nothing else is runnable, the runtime prints `fatal error: all goroutines are asleep - deadlock!`. The consumer that must stop closes `done` and returns. The sender's `select` includes `case <-done` beside `case results <- v`. Draining `results` until the one closer shuts it is the other module 2 ending. `Sleep` is neither ending.

---

<a id="does-close-kill-the-sender-that-is-blocked"></a>
# Does close kill the sender that is blocked?

A worker is blocked on `results <- v`. Another goroutine closes `jobs`. The worker is not in `range` at that moment, so the close of `jobs` does not reach it. `close` does not kill a goroutine. The worker stays on the results send until a receiver takes the value or the worker takes a `done` case in a `select`. Closing `results` under the blocked send panics: `send on closed channel`. One closer still closes `results`, and only after every sender has left. The way a sender leaves early is the `done` case, not a second `close`.

---

<a id="what-does-add-do-after-wait-already-returned"></a>
# What does Add do after Wait already returned?

```go
var wg sync.WaitGroup
wg.Wait()
wg.Add(1)
go func() {
	defer wg.Done()
	work()
}()
```

The counter is zero, so the first `Wait` returns immediately. It has already observed zero. `Add(1)` after that return starts a new count. It does not attach `work` to the `Wait` that already returned, and it does not make that call block retroactively. `work` is covered by a later `Wait`, and only if `Add` ran before that later `Wait` looks. Call `Add` before `go`, then `Wait`. Start the next round only after the previous `Wait` has returned. A late `Add` is not a repair for a goroutine you forgot to count.

---

<a id="why-is-context-not-the-stop-in-this-module"></a>
# Why is context not the stop in this module?

The leak in this module is a send or a `Wait` that never completes. The stop that unblocks it here is `done <-chan struct{}`, closed by the consumer that is leaving. `Merge` in `examples/module-2/fanin` already takes that channel. A pipeline stage and a pool worker use the same case next to their send. Context is course module 3. Importing it is not required to finish these programs, and it is not a substitute for the one closer on `jobs` or `results`. Lesson 03 names `errgroup` (`golang.org/x/sync/errgroup`) for "first error wins"; here an error still travels as a value on a channel. This `select` does not give exactly-once delivery.

---

<a id="how-does-a-sender-leave-without-context"></a>
# How does a sender leave without context?

```go
select {
case <-done:
	return
case results <- v:
}
```

The consumer closes `done` before it stops reading. `<-done` becomes ready. If the send is also ready, this `select` may still take the send, because several ready cases are pseudo-random and source order is not priority. The sender returns once it takes the `done` case. A following loop sees `done` still closed, so `<-done` stays ready. The goroutine can leave, `Done` can run, and the closer can `close(results)` after `Wait`. Nobody imported `context`. A nil `done` never fires, so this exit exists only when `done` is a real channel that gets closed.

---

<a id="does-sleep-make-a-leaked-send-finish"></a>
# Does sleep make a leaked send finish?

The test starts a pool, breaks out of `range results` after one value, sleeps, and checks the goroutine count. The sleep does not receive the value the worker is blocked on, and it does not close `done`. When the sleep ends, the worker is still blocked if nobody is receiving. A short sleep flakes. A long sleep lets the leak survive the test. Sleep is not synchronization. Count goroutines around `close(done)` with the send written as a `select` on `done`. The count returns to baseline because the worker took `<-done`, called `Done`, and returned. The clock never closed that channel.

---

<a id="does-a-default-loop-apply-backpressure"></a>
# Does a default loop apply backpressure?

```go
for {
	select {
	case jobs <- v:
		return
	default:
	}
}
```

The send is attempted and, when it is not ready, `default` runs and the loop repeats. The goroutine stays runnable and keeps a P busy. The producer is not parked on a full channel. Downstream slowness does not stall this loop through a blocking send, so the loop does not apply backpressure. It burns a processor until the send happens to be ready, or it drops the value if the `default` branch gives up. Backpressure is the blocking send: capacity zero, or a full buffer, and no `default`. The queue then stays bounded by the capacity you chose, and a slow consumer is visible as a blocked sender.

---

<a id="is-timeafter-inside-a-loop-a-total-deadline"></a>
# Is time.After inside a loop a total deadline?

```go
package main

import (
	"fmt"
	"time"
)

func startFeed() <-chan int {
	ch := make(chan int)
	go func() {
		for i := 1; i <= 20; i++ {
			time.Sleep(50 * time.Millisecond)
			ch <- i
		}
	}()
	return ch
}

func main() {
	ch := startFeed()
	start := time.Now()
	count := 0
	for done := false; !done; {
		select {
		case <-ch:
			count++
		case <-time.After(300 * time.Millisecond):
			done = true
		}
	}
	fmt.Printf("loop timer: %d values after %v\n", count, time.Since(start).Round(100*time.Millisecond))

	ch = startFeed()
	start = time.Now()
	count = 0
	timeout := time.After(300 * time.Millisecond)
	for done := false; !done; {
		select {
		case <-ch:
			count++
		case <-timeout:
			done = true
		}
	}
	fmt.Printf("one timer: %d values after %v\n", count, time.Since(start).Round(100*time.Millisecond))
}
```

The program prints `loop timer: 20 values after 1.3s` and then `one timer: 5 values after 300ms`, give or take the timing. `time.After(d)` creates a new timer every time the expression is evaluated. Written inside the `select`, it is evaluated again on every iteration, so its 300 ms start over after each received value. A value arrives every 50 ms, well inside 300 ms, so the timer case never fires while the feed is sending; it fires only after the feed goes quiet, and all 20 values are read. That is an idle timeout, not a total deadline. The second loop creates the timer once, before the loop, and reuses the same channel, so 300 ms after the start it stops, after about 5 values. For a total deadline, create the timer once before the loop. Since Go 1.23 a timer that nothing references is garbage-collected, so the per-iteration timer is a question of meaning, not a leak. After either timeout, the feed's goroutine is still blocked on its send; that leak is one reason module 3 introduces `context`.
