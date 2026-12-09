# Case study — Senior+: the order channel was asked to be a bus

> **Level:** senior+
>
> **Time:** about 20–30 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — the limit of a channel inside one process
>
> **Scenario:** one channel is treated as a topic, a journal, a cancel button, and an exactly-once pipe for order ids
>
> **Not allowed as the fix:** importing `select`, `WaitGroup`, a mutex, or `errgroup` and renaming the channel. A channel does not become those tools.

---

## Contents

- [Context](#context)
- [Symptom](#symptom)
- [Reproduction](#reproduction)
- [Wrong design](#wrong-design)
- [Correct design](#correct-design)
- [What to measure](#what-to-measure)
- [Checklist](#checklist)

---

<a id="context"></a>
## Context

Three handlers in one process must each see every order id: pick, ship, and mail. They all range a single `orders` channel with a buffer of ten thousand. The buffer is called the journal. On shutdown the owner closes `orders` to cancel a handler that has already left that range and is blocked sending the id onward to `audit`. A retry sends `42` again and the design calls the channel exactly-once.

---

<a id="symptom"></a>
## Symptom

- Two sends of `42` produce two receives, not three. `main` blocks on the third report, and a plain run prints `fatal error: all goroutines are asleep - deadlock!`.
- Which handler prints is the schedule. One handler can take both sends. The others do not receive a copy.
- The buffer of ten thousand did not hand the id to every waiter.
- Ids left only in that buffer are gone if the process exits first.
- The handler stuck on `audit <- id` is still stuck after `close(orders)`.
- Closing `audit` to free that send panics the handler.

---

<a id="reproduction"></a>
## Reproduction

```go
package main

import "fmt"

func handle(name string, orders <-chan int, seen chan<- string) {
	for id := range orders {
		fmt.Println(name, id)
		seen <- name
	}
}

func main() {
	orders := make(chan int, 10_000)
	seen := make(chan string)
	go handle("pick", orders, seen)
	go handle("ship", orders, seen)
	go handle("mail", orders, seen)
	orders <- 42
	orders <- 42
	fmt.Println(<-seen)
	fmt.Println(<-seen)
	fmt.Println(<-seen) // a third report never arrives
}
```

One send completes one receive. Two sends complete two receives, which may be the same handler looping twice. `main` can take two values from `seen` and then blocks on the third, and a plain run prints `fatal error: all goroutines are asleep - deadlock!` (200 of 200 runs; the same handler took both sends in 109 of them). The buffer of ten thousand did not copy `42` to every handler. A later exit of the process would also drop any id still sitting in that buffer. The blocked third receive is the fact you can see without leaving the process.

---

<a id="wrong-design"></a>
## Wrong design

A channel is one queue inside one process. It is not a topic. `close` wakes every receiver of *that* channel, which is the end of sends, and `TestCloseWakesEveryWaiter` shows that for a `chan struct{}`. The wake is not a copy of id `42`. Three rangers on `orders` share values.

The buffer is memory. Ten thousand is the count of ids you agreed to retain until a receive or until process exit. It is not a journal, and send 10001 still blocks.

`close(orders)` does not cancel a goroutine that never receives on `orders` again. The handler blocked in `audit <- id` is waiting for a receiver on `audit`. Closing `orders` does not free `audit`. Closing `audit` makes that send panic. A channel does not become a cancel API.

The second `orders <- 42` is a second value. Exactly-once is not a property of the send or of `close`. If the owner must not hand `42` to a handler twice, the owner must not send it twice.

---

<a id="correct-design"></a>
## Correct design

One channel per handler. For each id the owner sends, the owner sends that id on pick, on ship, and on mail. The owner closes each channel once, after the last id on that channel. A map touched only by the owner records an id already sent, and the owner skips a repeat. The audit send has its own receiver. Shutdown of `orders` is `close` on each handler channel after the sends, which ends those ranges. It is not a kill of the audit sender.

```go
func handle(name string, orders <-chan int, finished chan<- string) {
	for id := range orders {
		fmt.Println(name, id)
	}
	finished <- name
}

func main() {
	pickC, shipC, mailC := make(chan int), make(chan int), make(chan int)
	finished := make(chan string)
	go handle("pick", pickC, finished)
	go handle("ship", shipC, finished)
	go handle("mail", mailC, finished)

	sent := map[int]bool{} // touched only by the owner
	for _, id := range []int{42, 42} {
		if sent[id] {
			continue // the retry is skipped by the owner, not by the channel
		}
		sent[id] = true
		for _, out := range []chan<- int{pickC, shipC, mailC} {
			out <- id
		}
	}
	close(pickC)
	close(shipC)
	close(mailC)
	for range 3 {
		<-finished
	}
}
```

Each handler prints `42` exactly once, and `main` returns after all three finished. The owner sends in sequence, so on unbuffered channels a slow handler delays the sends to the others. Capacity on each channel, if you set one, is how many ids may sit in this process before that handler receives. A channel does not become a `WaitGroup`, an `errgroup`, a mutex, or `select` by standing next to an import. Those tools would not turn this queue into a broadcast, a durable log, a cancel for a non-receiver, or exactly-once delivery either.

---

<a id="what-to-measure"></a>
## What to measure

With one shared channel, collect the three handlers' slices and show that a single send appears in only one slice. After the fix, each slice contains every id the owner sent, once.

Send `42` twice with no owner-side skip and expect length 2. Send it twice with the owner's map and expect length 1. The map is not shared with the handlers.

Fill a buffer of `n` without a receiver, record that those values are only reachable by a later receive in this process, and state that process exit drops them. Block a goroutine on `audit <- id`, close a different channel, and show the goroutine is still blocked until the test receives on `audit`. `go test -race` covers the tests. No `Sleep` orders them.

---

<a id="checklist"></a>
## Checklist

- [ ] Each handler has its own channel, and the owner sends once per handler
- [ ] The buffer is described as process memory with a named `n`
- [ ] `close` is the end of a stream the handlers receive, not a cancel of `audit`
- [ ] A repeated send is visible unless the owner skips it
- [ ] The repair does not import another package to redefine the channel

---

**Lessons:** [08 — Summary and exercises](../../../module-1/08-module-1-summary-and-exercises.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/07-senior-plus.md) · [Best practices](../../02-best-practices/module-1/07-senior-plus.md) · [Exercises](../../03-exercises/module-1/07-senior-plus.md)

**Levels:** ← [06 Senior](06-senior.md) · [Level map](README.md)
