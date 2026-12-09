# Best practices — Senior+

> **Level:** senior+
>
> **Time:** about 10 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — the limit of a channel inside one process
>
> **Not allowed as the fix:** importing `select`, `WaitGroup`, a mutex, or `errgroup` and calling the channel something else. A channel does not become those tools.

One send is one receive. A buffer lives in this process. `close` wakes receivers of that channel. A second send is a second value.

---

## Contents

- [Duplicate explicitly when each handler must see the id](#duplicate-explicitly-when-each-handler-must-see-the-id)
- [Size the buffer as memory, not as a journal](#size-the-buffer-as-memory-not-as-a-journal)
- [Do not close in order to cancel a goroutine that never receives](#do-not-close-in-order-to-cancel-a-goroutine-that-never-receives)
- [Treat a repeated id as a second send](#treat-a-repeated-id-as-a-second-send)
- [Assume the buffer dies with the process](#assume-the-buffer-dies-with-the-process)
- [Keep the repair on channel code](#keep-the-repair-on-channel-code)

---

<a id="duplicate-explicitly-when-each-handler-must-see-the-id"></a>
## Duplicate explicitly when each handler must see the id

Three handlers ranging one channel split the values. The handler that receives an id is the only handler that receives it. Send the id once on each handler's channel.

Wrong:

```go
bus := make(chan int)
go func() { for id := range bus { pick(id) } }()
go func() { for id := range bus { ship(id) } }()
go func() { for id := range bus { mail(id) } }()
bus <- 42 // one of the three handlers gets 42
```

Correct:

```go
pickC, shipC, mailC := make(chan int), make(chan int), make(chan int)
finished := make(chan struct{})
go func() { for id := range pickC { pick(id) }; finished <- struct{}{} }()
go func() { for id := range shipC { ship(id) }; finished <- struct{}{} }()
go func() { for id := range mailC { mail(id) }; finished <- struct{}{} }()
for _, out := range []chan<- int{pickC, shipC, mailC} {
	out <- 42
}
close(pickC) // the owner closes each stream once
close(shipC)
close(mailC)
for range 3 {
	<-finished // main returns only after every handler has finished
}
```

One send, one receive, on each channel. The owner sends in sequence, so with unbuffered channels a slow `mail` delays the sends to the others. A small buffer per handler absorbs short bursts. Fully independent handlers need the tools of later modules.

---

<a id="size-the-buffer-as-memory-not-as-a-journal"></a>
## Size the buffer as memory, not as a journal

`make(chan T, n)` retains at most `n` values in this process. Send `n+1` blocks until a receive frees a slot. Nothing in the channel writes those values anywhere that survives the process.

Wrong:

```go
journal := make(chan int, 10_000) // "durable"
journal <- orderID
```

Correct:

```go
// n == 8: eight ids may sit in memory before this handler receives.
// Send 9 blocks. Process exit drops whatever is still queued.
pending := make(chan int, 8)
```

---

<a id="do-not-close-in-order-to-cancel-a-goroutine-that-never-receives"></a>
## Do not close in order to cancel a goroutine that never receives

`close` wakes receivers of that channel. A goroutine blocked on a send to a different channel is not one of those receivers. Close does not make it return. Unblock it by receiving on the channel it is sending on, or do not start that send.

Wrong:

```go
close(orders) // handler is blocked in audit <- id, and never receives orders again
```

Correct:

```go
go func() {
	for id := range orders {
		audit <- id // audit has a receiver; this send can finish
	}
}()
```

A channel does not become a cancel API for a goroutine that never receives on it. Closing the channel a sender is blocked on panics that send. That is not a clean stop either.

---

<a id="treat-a-repeated-id-as-a-second-send"></a>
## Treat a repeated id as a second send

The channel does not compare ids. Two sends of `42` are two values. If the handler must apply `42` once, the owner must send `42` once. `close` does not record the handler's effect.

Wrong:

```go
orders <- 42
orders <- 42 // "the channel will deliver exactly once"
```

Correct:

```go
sent := map[int]bool{}
if !sent[42] {
	sent[42] = true
	orders <- 42
}
```

`sent` is touched only by the owner goroutine. The channel still delivered every value the owner sent. It did not deduplicate.

---

<a id="assume-the-buffer-dies-with-the-process"></a>
## Assume the buffer dies with the process

Queued values that nobody has received are gone when the process exits. A restart does not continue from the unread slot. Keep in the channel only what this process may still receive before exit.

Wrong:

```go
buf := make(chan int, 100)
buf <- 7
// main returns; 7 is described as "saved on the bus"
```

Correct:

```go
buf := make(chan int, 1)
done := make(chan struct{})
go func() {
	defer close(done)
	fmt.Println(<-buf)
}()
buf <- 7
<-done // the receive and the print finish before main returns
```

The value has a receiver in this process. Exit after that receive, or accept that an unread slot does not outlive `main`.

---

<a id="keep-the-repair-on-channel-code"></a>
## Keep the repair on channel code

Importing another package next to the channel does not turn the channel into a broadcast, a durable queue, a cancel for a non-receiver, or exactly-once delivery. A channel does not become a `WaitGroup`, an `errgroup`, a mutex, or `select`. The three handlers get three sends. The owner closes each stream once. The owner refrains from a second send when a second value would be wrong.

Wrong:

```go
// import a helper and keep one shared orders channel as "the bus"
bus <- id
```

Correct:

```go
for _, out := range []chan<- int{pickC, shipC, mailC} {
	out <- id
}
```

---

**Lessons:** [08 — Summary and exercises](../../../module-1/08-module-1-summary-and-exercises.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/07-senior-plus.md) · [Exercises](../../03-exercises/module-1/07-senior-plus.md) · [Case study](../../04-case-studies/module-1/07-senior-plus.md)

**Levels:** ← [06 Senior](06-senior.md) · [Level map](README.md)
