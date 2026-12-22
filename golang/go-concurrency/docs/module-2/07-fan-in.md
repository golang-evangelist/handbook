# Fan-in

> **Module:** 2 — Coordination
>
> **Lesson:** 7/8
>
> **File:** `docs/module-2/07-fan-in.md`

---

# Contents

- [What is fan-in?](#what-is-fan-in)
- [The problem it solves](#the-problem-it-solves)
- [How it works](#how-it-works)
- [Fan-in architecture](#fan-in-architecture)
- [Merging many channels into one](#merging-many-channels-into-one)
- [Fan-in vs fan-out](#fan-in-vs-fan-out)
- [Fan-in and `select`](#fan-in-and-select)
- [Fan-in and `sync.WaitGroup`](#fan-in-and-syncwaitgroup)
- [Result order](#result-order)
- [When to use fan-in](#when-to-use-fan-in)
- [When to avoid it](#when-to-avoid-it)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

After this lesson you can explain fan-in and merge several channels into one. You know who closes the output, why a `WaitGroup` (or an equivalent) has to finish before that close, how `select` can do the merge, why order is not preserved, and how fan-in relates to fan-out, a worker pool, and a pipeline.

---

<a id="what-is-fan-in"></a>
# What is fan-in?

Fan-in is several sources sending into one channel.

```text
source A ──╗
source B ──╬──► out
source C ──╝
```

It runs in the opposite direction from fan-out. It usually shows up immediately afterward: N result streams become one `results` channel for a single consumer.

---

<a id="the-problem-it-solves"></a>
# The problem it solves

You have three goroutines. Each exposes its own `<-chan int`, or they all send on one channel already, so the merge has already happened. The consumer wants a single `for range`, or a single input to the next pipeline stage.

Without a helper you nest the receives yourself, or you write a new `select` loop every time. Fan-in is that merge as a function, ending in a clear `close(out)`.

---

<a id="how-it-works"></a>
# How it works

For each input, start a proxy goroutine that copies values from `in` to `out`. Wait until every proxy has finished. Then close `out`.

A proxy that only does `out <- v` leaks when the consumer stops reading: the send blocks, `Wait` never returns, and `close(out)` never runs. `done` is how this module cancels that wait. `context` is the same idea in module 3. Close `done` when the consumer leaves. The tested version is `Merge` in `examples/module-2/fanin`.

```go
func merge(done <-chan struct{}, cs ...<-chan int) <-chan int {
	out := make(chan int)
	var wg sync.WaitGroup
	wg.Add(len(cs))
	for _, c := range cs {
		go func(ch <-chan int) {
			defer wg.Done()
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
		}(c)
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}
```

Call `Add` before `go`. One closer runs after `Wait`. Leave the inputs alone. The senders that own them are the ones that close them. A nil `done` never fires, which is safe only when every input will close and the consumer reads `out` until it closes.

---

<a id="fan-in-architecture"></a>
# Fan-in architecture

```text
ch1 ──► copy goroutine ──╗
ch2 ──► copy goroutine ──╬──► out ──► consumer
ch3 ──► copy goroutine ──╝
              │
         Wait + close(out)
```

`merge` owns `out`. The consumer only receives. The senders on `ch1` through `ch3` close their own channels when they are done.

---

<a id="merging-many-channels-into-one"></a>
# Merging many channels into one

Two shapes show up often.

1. **One `results` channel from the start.** Workers send straight to that channel. The fan-in happens in place, at the send. After `Wait` on the workers, one closer closes the channel, the same way a pool does. There is no separate `merge`.
2. **Separate outputs.** Each stage or worker has its own channel, and `merge` joins them as in the function above.

Both are fan-in. The difference is whether the streams meet at the send, or later, when you merge channels the producers already own.

A channel does not write the protocol for you. You do: one send per result, and one close.

---

<a id="fan-in-vs-fan-out"></a>
# Fan-in vs fan-out

| | Fan-out | Fan-in |
| --- | --- | --- |
| Direction | 1 → N | N → 1 |
| Typical channel | a shared `jobs` | a shared `results`, or `merge` |
| Close hazard | a worker closes `jobs` | several writers close `out` |
| Order | how the jobs are spread | result order comes out mixed |

The usual pair is fan-out for the work and fan-in for the results.

---

<a id="fan-in-and-select"></a>
# Fan-in and `select`

When the number of inputs is small and fixed, one goroutine can merge them with `select` and no per-input proxy:

```go
for ch1 != nil || ch2 != nil {
	select {
	case v, ok := <-ch1:
		if !ok {
			ch1 = nil // disable this case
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
close(out)
```

The loop condition is the test for "both inputs are finished". Put that test **in the loop header**, not after the `select`: a `continue` jumps to the next iteration and would skip a check written at the bottom of the loop body, so the last `close` of an input would leave the `select` with two `nil` cases and block forever. `examples/module-2/fanin` has the `WaitGroup` version, and `examples/module-4/patterns` (`MergeTwo`) has this `nil`-channel version with a test.

A `case` on a `nil` channel is never chosen. That is the `nil`-channel technique from the lesson on `select`. When `N` is not a small fixed number, a `WaitGroup` and one proxy per channel is easier to read.

`default` does not belong here. You want to wait for the next value, not spin in a busy loop.

---

<a id="fan-in-and-syncwaitgroup"></a>
# Fan-in and `sync.WaitGroup`

The `WaitGroup` counts the copy goroutines, or the workers that send on `out`. When every one of them has finished ranging over its input, the counter is zero and the closer closes `out`.

Skip the wait and you have two ways to get it wrong. Close `out` too early and a later send panics. Never close it and the consumer blocks forever.

The rule is the same as in a pool. Call `close(out)` **once**.

---

<a id="result-order"></a>
# Result order

Fan-in does **not** keep the order of its inputs unless you add that yourself.

```text
input A: 1, 2, 3
input B: a, b
out may be: 1, a, 2, b, 3  or  a, 1, b, 2, 3  ...
```

If the consumer needs the producer's order, put a `seq int` in the struct and sort at the end. Or skip fan-out and fan-in.

A channel is not a priority queue keyed by source. When several `select` cases are ready, the case that appears first in the file is not preferred either.

---

<a id="when-to-use-fan-in"></a>
# When to use fan-in

- You have several producers and one consumer, or one next stage.
- The workers have just fanned out, and you need their results in one place.
- You want a single `range` over the combined stream.
- A mixed order is acceptable, or you will restore the order yourself.

---

<a id="when-to-avoid-it"></a>
# When to avoid it

- You already have one channel and one writer. There is nothing to merge.
- You need a strict order and you do not want an extra protocol. Keep a single sender.
- There are so many sources that the single `out` channel becomes the bottleneck. Measure first. A hierarchical merge is sometimes the fix.

---

<a id="common-mistakes"></a>
# Common mistakes

## 1. Every proxy closes `out`

The program panics. One closer, after `Wait`.

## 2. Closing without waiting

`close` runs too early, or it races the last send.

## 3. Assuming an order

The test passes locally because the schedule happened to look sorted. Somewhere else it flakes.

## 4. Closing the input channels inside `merge`

`merge` only reads those channels. The sender that owns an input is the one that closes it.

## 5. `default` in the hot loop

You get a busy loop where you meant to wait for the next value.

## 6. Expecting an order across inputs

Fan-in keeps the order of values within one input. It promises nothing about how values from different inputs interleave. If the consumer needs a logical order, the values must carry one.

---

<a id="best-practices"></a>
# Best practices

- `merge` returns a `<-chan`, and `merge` is what closes it.
- Use a `WaitGroup` and a single closer goroutine.
- Take the inputs as `<-chan`. Do not close them in `merge`.
- Document that the order is not stable.
- For two or three fixed inputs, `select` and `nil` are enough. For a variable `N`, use one proxy per input.
- When you combine this with fan-out or a pool, keep the same ownership rules.

---

<a id="summary"></a>
# Summary

- Fan-in joins N channels, or N writers, into one stream.
- `close(out)` runs once, after every input has ended. A `WaitGroup` tells you when that is.
- `select` can merge a small fixed set. Assigning `nil` drops an input that has already closed.
- Order is not preserved unless you carry an explicit sequence.
- Fan-in usually follows fan-out.
- Close at the wrong time and the program panics, or the consumer blocks.

---

<a id="questions"></a>
# Questions

1. What does fan-in do?
2. Who closes the output channel?
3. Why does `merge` use a `WaitGroup`?
4. How does fan-in differ from fan-out?
5. When would you merge with `select` instead of N proxy goroutines?
6. Why set `ch = nil` in a `select` merge?
7. Does `out` preserve the order of the sources?
8. Who closes the inputs passed to `merge(cs...)`?
9. How does this relate to `results` in a worker pool?
10. Why is `default` a poor fit for a merge loop?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Write two generators. `gen` sends a couple of numbers, then closes. Merge them and print every value.
2. Check that the number of values printed equals the number of values sent.
3. Remove the closer and watch `range` on `out` never end. With nothing else left to run, the runtime reports a deadlock.

## Medium

4. Use three inputs. Have each worker log a tag of its own, and watch the lines interleave.
5. On purpose, have every proxy call `close(out)` when its input ends. Run it many times, and once with `-race`. Some runs panic with `close of closed channel` or `send on closed channel`. Others lose values, or exit cleanly, because `main` leaves first. Then fix it.
6. Write a merge of two inputs that uses only `select` and `nil`, with no `WaitGroup`.
7. Put fan-out (one `jobs` channel) together with fan-in (one `results` channel, `Wait`, then `close`).

## Challenge

8. Put a `seq` field on the struct. After `merge`, sort in the consumer. Show arrival order next to logical order.
9. In one sentence, say what order fan-in keeps and what order it does not.

---

Check: close `done` and stop reading `out`, with the inputs left open. The copy goroutines must return and `out` must close. `go test -race ./examples/module-2/fanin` is that case (`TestMergeStopsWhenConsumerCancels`). The same merge with no `done`, and a consumer that returns early, leaks.

Next lesson: [Module 2 — Summary and Practical Exercises](08-module-2-summary-and-exercises.md).
