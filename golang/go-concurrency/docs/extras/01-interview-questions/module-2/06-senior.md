# Interview — Senior

> **Track:** interview
>
> **Level:** senior
>
> **Material:** [fan-out](../../../module-2/06-fan-out.md) and [fan-in](../../../module-2/07-fan-in.md). The tested merge is `examples/module-2/fanin.Merge`.
>
> **Out of scope:** `context` as the required stop, a mutex. The stop in this module is `done <-chan struct{}`.

Predict the program before you run it. Fan-out delivers each value to one receiver. A proxy that only does `out <- v` leaks when the consumer stops. A nil `done` never fires.

---

# Contents

- [Why is fan-out not a broadcast?](#why-is-fan-out-not-a-broadcast)
- [How many receivers take one value?](#how-many-receivers-take-one-value)
- [What does Merge take before the inputs?](#what-does-merge-take-before-the-inputs)
- [What leaks when the proxy only sends?](#what-leaks-when-the-proxy-only-sends)
- [When is a nil done safe?](#when-is-a-nil-done-safe)
- [Who closes the merge output?](#who-closes-the-merge-output)
- [Does fan-in preserve source order?](#does-fan-in-preserve-source-order)
- [Who closes the inputs passed to Merge?](#who-closes-the-inputs-passed-to-merge)
- [How does a select merge stop reading a closed input?](#how-does-a-select-merge-stop-reading-a-closed-input)

---

<a id="why-is-fan-out-not-a-broadcast"></a>
# Why is fan-out not a broadcast?

Three workers `range` the same `jobs` channel. The producer sends `0, 1, 2` and closes `jobs`. Each integer is delivered to one worker. The workers do not each print `0`, then each print `1`, then each print `2`. A broadcast would copy every value to every listener. One `chan` does not do that. Fan-out is the width of one stage: many receivers, one queue. A worker pool is that pattern plus `results`, `Wait`, and one closer. If every listener must see every event, you need a channel per listener and a sender that writes each event to each of them. That sender is not `range` on one shared `jobs`.

---

<a id="how-many-receivers-take-one-value"></a>
# How many receivers take one value?

```go
jobs := make(chan int, 3)
jobs <- 1
jobs <- 2
jobs <- 3
close(jobs)
```

Start two goroutines that `range jobs` and count their receives, then `Wait`. The counts add up to 3. One of them may be 3 and the other 0, or 2 and 1. The split is usually very uneven: in 300 measured runs one worker took all three jobs 296 times (the first worker in 273 runs, the second in 23), and the split was 2 and 1 only 4 times. That is fine, because a pool promises only that each job goes to one worker. Neither count is a duplicate of the same send. One value, one receiver. After `close`, each `range` ends once the buffer is empty. The workers all observe that the stream finished. They do not all receive a shared final value. `close` does not kill a worker that is still sending somewhere else. It ends this `range`.

---

<a id="what-does-merge-take-before-the-inputs"></a>
# What does Merge take before the inputs?

`examples/module-2/fanin.Merge` is `Merge(done <-chan struct{}, cs ...<-chan int) <-chan int`. `done` is how this module stops the copy goroutines when the consumer leaves. Each input has a proxy. The proxy `select`s on `<-done` and on the input, and it `select`s again on `<-done` and on `out <- v` before forwarding. A closed `done` makes `<-done` ready. If the input or the send is also ready, `select` may still take that other case, because source order is not priority. The proxy returns once it takes the `done` case, so a later iteration is not required for it to notice. Context is course module 3. This function does not import it.

---

<a id="what-leaks-when-the-proxy-only-sends"></a>
# What leaks when the proxy only sends?

```go
for v := range ch {
	out <- v
}
```

That is the whole proxy. The consumer reads one value from `out` and returns. The input stays open, or its sender keeps going. The next `out <- v` has no receiver, so the proxy blocks. `defer wg.Done()` does not run. `Wait` does not return. `close(out)` does not run. If the process stays up, those goroutines leak. If every goroutine is blocked, a plain `go run` prints `fatal error: all goroutines are asleep - deadlock!`. `close` on the input is the owner's job, and it does not kill a proxy already blocked on `out`. `Sleep` does not unblock the send. `Merge` in `examples/module-2/fanin` puts `done` on that send so the proxy can return.

---

<a id="when-is-a-nil-done-safe"></a>
# When is a nil done safe?

A nil `done` is a nil case. It never fires. `Merge` still forwards until each input closes, and the closer still closes `out` after `Wait`, as long as every proxy returns. That happens when every input is closed and the consumer reads `out` until `out` closes, so each `out <- v` completes. A nil `done` is safe only in that situation. If the consumer stops early, the proxy blocks on the send, the nil case cannot wake it, and the leak from the previous question is back. Pass a real `done` and close it when the consumer stops. Do not use nil as a synonym for "already cancelled".

---

<a id="who-closes-the-merge-output"></a>
# Who closes the merge output?

`Merge` creates `out`. One goroutine calls `wg.Wait()` and then `close(out)`, once. The proxies do not close `out`. A proxy that closes `out` when its own input ends can panic the next proxy, or panic a send: `close of closed channel` or `send on closed channel`. `Wait` is what tells the closer that every proxy has returned, either because its input closed or because it took `<-done`. The consumer only receives. `TestMergeStopsWhenConsumerCancels` in `examples/module-2/fanin` closes `done` and then observes `out` closed. That is the check. The closer is the one goroutine that waits, not `errgroup`.

---

<a id="does-fan-in-preserve-source-order"></a>
# Does fan-in preserve source order?

Input A sends `1, 2, 3`. Input B sends `10, 20`. `Merge` may deliver `1, 10, 2, 20, 3` or `10, 1, 20, 2, 3` or another interleaving. Each proxy sends when it can. When several sends are ready, nothing in `Merge` sorts them, and a `select` across inputs would still choose pseudo-randomly among ready cases. The order within one input is kept, because one proxy handles one input and forwards its values one at a time: `1` comes before `2` before `3`, and `10` before `20`. In 500 measured runs of `Merge` the per-input order held every time, and all 10 possible interleavings appeared; `TestMergeKeepsOrderOfOneInput` in `examples/module-2/fanin` checks it. The order across inputs is not kept. The stream is complete when every input value that was forwarded has arrived and `out` is closed. It is not in one global source order. Put a sequence number on the value and sort in the consumer if the consumer needs that order. Fan-in does not add it.

---

<a id="who-closes-the-inputs-passed-to-merge"></a>
# Who closes the inputs passed to Merge?

Each input is a `<-chan int`. The sender that created it closes it, once, when that sender is finished. `Merge` only receives. Closing an input inside a proxy panics if the owner also closes it, and it panics the owner's send if the proxy closes early. Leave the inputs alone. After `close(done)`, a proxy may return while the owner is still sending. The owner then needs its own `select` on `done` around its send, or it blocks. That owner-side stop is the same `done`. It is not `close` of the owner's channel by `Merge`, and it is not `context`.

---

<a id="how-does-a-select-merge-stop-reading-a-closed-input"></a>
# How does a select merge stop reading a closed input?

```go
package main

import "fmt"

func src(vs ...int) <-chan int {
	ch := make(chan int)
	go func() {
		defer close(ch)
		for _, v := range vs {
			ch <- v
		}
	}()
	return ch
}

func merge(ch1, ch2 <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for ch1 != nil || ch2 != nil {
			select {
			case v, ok := <-ch1:
				if !ok {
					ch1 = nil
					continue
				}
				out <- v
			case v, ok := <-ch2:
				if !ok {
					ch2 = nil
					continue
				}
				out <- v
			}
		}
	}()
	return out
}

func main() {
	var got []int
	for v := range merge(src(1, 2, 3), src(10, 20)) {
		got = append(got, v)
	}
	fmt.Println(got)
}
```

The program prints all five values, `1`, `2`, `3`, `10`, and `20`, in some interleaving, and then ends. A receive from a closed channel is always ready, so without the `nil` assignment the case of a closed input would keep firing and keep returning the zero value. Setting `ch1 = nil` disables that case, because a case on a `nil` channel never fires. The loop condition `ch1 != nil || ch2 != nil` sits in the loop header, so the `continue` after the assignment goes back to that test; a check written at the bottom of the loop body would be skipped by `continue`, and the last closed input would leave the `select` with two `nil` cases, blocked forever. When both inputs are `nil`, the loop ends and `defer close(out)` lets `main` leave `range`. One goroutine does the merge, with no proxy per input, which suits two or three fixed inputs; for a variable number of inputs, `fanin.Merge` with one proxy per input is easier to read.
