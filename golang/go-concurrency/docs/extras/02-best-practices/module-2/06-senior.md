# Best practices — Senior

> **Level:** senior · **Module:** 2 · **Tools:** fan-out, `Merge(done, inputs)`
>
> Lessons: [fan-out](../../../module-2/06-fan-out.md), [fan-in](../../../module-2/07-fan-in.md). The tested function is `examples/module-2/fanin.Merge`. Fan-out is one value, one receiver. A proxy that only does `out <- v` leaks when the consumer stops.

Predict the wrong snippet first. A nil `done` is safe only when every input closes and the consumer drains `out`. Context is course module 3. This module closes `done`.

---

# Contents

- [Share one jobs channel across workers](#share-one-jobs-channel-across-workers)
- [Pass done into Merge](#pass-done-into-merge)
- [Select on done around the forward](#select-on-done-around-the-forward)
- [Use a nil done only when the consumer drains](#use-a-nil-done-only-when-the-consumer-drains)
- [Close out once after Wait](#close-out-once-after-wait)
- [Leave the inputs to their owners](#leave-the-inputs-to-their-owners)

---

<a id="share-one-jobs-channel-across-workers"></a>
# Share one jobs channel across workers

Each value is received once. Copying the value onto a channel per worker is a broadcast, which is a different program.

Wrong:

```go
for _, workerCh := range workers {
	workerCh <- job // every worker sees this job
}
```

Correct:

```go
jobs <- job // one of the workers in range jobs receives it
```

---

<a id="pass-done-into-merge"></a>
# Pass done into Merge

`Merge(done, inputs...)` is the signature in `examples/module-2/fanin`. Within one input the order of values is kept, because one proxy forwards that input; across inputs it is not. The consumer closes `done` when it stops reading. A merge with no `done` parameter cannot unblock `out <- v`.

Wrong:

```go
func merge(cs ...<-chan int) <-chan int {
	// proxies do out <- v and nothing else
}
```

Correct:

```go
done := make(chan struct{})
defer close(done)
for v := range fanin.Merge(done, a, b) {
	use(v)
}
```

---

<a id="select-on-done-around-the-forward"></a>
# Select on done around the forward

A proxy that only sends leaks when the consumer stops. `select` on `done` around the receive and around the send lets the proxy return. If `done` and the send are both ready, either case may run. The proxy leaves once it takes `<-done`.

Wrong:

```go
for v := range ch {
	out <- v
}
```

Correct:

```go
for {
	select {
	case <-done:
		return
	case v, ok := <-ch:
		if !ok {
			return
		}
		select {
		case <-done:
			return
		case out <- v:
		}
	}
}
```

---

<a id="use-a-nil-done-only-when-the-consumer-drains"></a>
# Use a nil done only when the consumer drains

A nil case never fires. Nil is safe only when every input closes and the consumer reads `out` until it closes. An early return with a nil `done` leaves the proxies blocked on `out <- v`. With a real `done`, the proxies return; the owners of `a` and `b` must also stop on `done` (see the last rule), or they stay blocked on their own sends.

Wrong:

```go
out := fanin.Merge(nil, a, b)
v := <-out
use(v)
return // inputs still open; the proxies block forever
```

Correct:

```go
done := make(chan struct{})
out := fanin.Merge(done, a, b)
v := <-out
use(v)
close(done) // the proxies take <-done and return
return
```
---

<a id="close-out-once-after-wait"></a>
# Close out once after Wait

`Merge` owns `out`. One goroutine waits for the proxies and closes `out`. A proxy that closes `out` panics the next closer or the next send.

Wrong:

```go
for v := range ch {
	out <- v
}
close(out) // every proxy
```

Correct:

```go
go func() {
	wg.Wait()
	close(out)
}()
```

---

<a id="leave-the-inputs-to-their-owners"></a>
# Leave the inputs to their owners

The goroutine that creates an input sends on it and closes it, once. `Merge` only receives. A proxy that closes `ch` causes a second close, or makes the owner's next send panic. The owner also watches `done`, so it can stop when the consumer leaves.

Wrong:

```go
// inside a proxy
for v := range ch {
	out <- v
}
close(ch) // ch belongs to its owner
```

Correct:

```go
// the owner of a: creates it, stops on done, and closes it once
a := make(chan int)
go func() {
	defer close(a)
	for _, v := range values {
		select {
		case <-done:
			return
		case a <- v:
		}
	}
}()
```
