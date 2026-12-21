# Fan-out

> **Module:** 2 — Coordination
>
> **Lesson:** 6/8
>
> **File:** `docs/module-2/06-fan-out.md`

---

# Contents

- [What is fan-out?](#what-is-fan-out)
- [Why it exists](#why-it-exists)
- [The problem it solves](#the-problem-it-solves)
- [How it works](#how-it-works)
- [Fan-out architecture](#fan-out-architecture)
- [Fan-out vs worker pool](#fan-out-vs-worker-pool)
- [Fan-out vs pipeline](#fan-out-vs-pipeline)
- [One channel, many goroutines](#one-channel-many-goroutines)
- [Execution order](#execution-order)
- [When to use fan-out](#when-to-use-fan-out)
- [When to avoid it](#when-to-avoid-it)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

After this lesson you can explain fan-out: why many receivers on one channel are not a broadcast, how the pattern relates to a worker pool and to a pipeline, what order does and does not guarantee, and which bugs come from assuming that every worker sees every message.

---

<a id="what-is-fan-out"></a>
# What is fan-out?

Fan-out is one source of work and several goroutines taking that work.

```text
        ┌──► worker 1
source ─┼──► worker 2
        └──► worker 3
```

In Go, the usual shape is that every worker ranges over, or receives from, the **same** channel. Each value is delivered to **exactly one** receiver. That is not pub/sub.

---

<a id="why-it-exists"></a>
# Why it exists

A single consumer falls behind. You have N independent units of work, and you want them in parallel, without maintaining N queues that you fill yourself by hashing. Do that only when you mean to partition.

A channel already has the behavior you want. Many goroutines receive, and each value goes to one of them.

---

<a id="the-problem-it-solves"></a>
# The problem it solves

```go
for _, job := range jobs {
	handle(job) // sequential
}
```

The loop is slow when `handle` blocks on I/O. Spawning `go handle(job)` for each item drops the limit on how much work runs at once. Fan-out with N workers keeps that limit, and the workers share one queue.

There is a second problem people expect fan-out to solve, and it does not: "send this event to every listener." That needs N channels, a broadcast library, or a different design. One `chan` with N `range` loops will not do it.

---

<a id="how-it-works"></a>
# How it works

```go
jobs := make(chan int)
var wg sync.WaitGroup

for w := 0; w < 3; w++ {
	wg.Go(func() {
		for j := range jobs {
			fmt.Println(w, j)
		}
	})
}

for i := 0; i < 9; i++ {
	jobs <- i
}
close(jobs)
wg.Wait() // main must not return before the workers have printed
```

Nine jobs, three workers. Which worker takes a job depends on who was ready to receive. Add up the jobs across the workers and you still get 9. No job is handed to two workers.

The sender closes `jobs` when it has finished sending. Each worker's `range` then ends.

---

<a id="fan-out-architecture"></a>
# Fan-out architecture

```text
Producer
   │
   ▼
 jobs (one channel)
   │
   ├── receive ──► W1
   ├── receive ──► W2
   └── receive ──► W3
```

After that you can fan the results in on a `results` channel. That is the next lesson. Fan-out itself only decides who does the work.

The producer owns `jobs` and closes it. The workers do not.

---

<a id="fan-out-vs-worker-pool"></a>
# Fan-out vs worker pool

| | Fan-out | Worker pool |
| --- | --- | --- |
| What it is | many receivers on one channel | the same pattern, often plus `results`, a `WaitGroup`, and a closer |
| Focus | spreading the work | the full lifecycle of input and output |
| Name | a communication pattern | a common way to structure a service |

A worker pool **is** fan-out on `jobs`, plus a convention for `results`. The course separates them so you see the distribution first and the whole pool second.

The runtime mechanism is the same either way. A pool is that mechanism with more of the lifecycle written down.

---

<a id="fan-out-vs-pipeline"></a>
# Fan-out vs pipeline

| | Fan-out | Pipeline |
| --- | --- | --- |
| Direction | width: the same step, more workers | depth: different steps in series |
| Channels | usually one shared input | a channel at each stage boundary |
| Goal | throughput of one phase | the shape of a multi-phase flow |

The two fit together. One stage of a pipeline can fan out internally.

---

<a id="one-channel-many-goroutines"></a>
# One channel, many goroutines

Run this receive from N goroutines, all on the same `ch`:

```go
v := <-ch // or: for v := range ch { ... }, or a case in a select
```

One value, one receiver. The runtime does not copy that value to the other goroutines waiting on `ch`. After `close`, every `range` ends once the buffer is empty. Each worker sees that the stream is finished. They do not all receive a shared final value, the way a broadcast would deliver one. Sending has stopped.

If N goroutines must all handle the **same** message, send it N times on N channels, or use a different tool. One send is not N successful receives of that element.

---

<a id="execution-order"></a>
# Execution order

- The order in which workers take jobs is not part of the contract.
- The order in which they finish is not part of the contract.
- If the producer sends `0` through `n-1`, the workers will not necessarily print that sequence sorted.
- With a correct shutdown protocol, the number of completed jobs is `n`.

If the output has to come out in order, use a single consumer after fan-in and carry a sequence number on the value. Or do not fan out.

A `Sleep` in a worker only changes how likely each worker is to win the next receive in a demo. It is not part of the semantics.

---

<a id="when-to-use-fan-out"></a>
# When to use fan-out

- The jobs are independent and of the same kind.
- You want parallelism inside one phase.
- One shared queue, a `chan Job`, is the natural model.
- You can live with the work being handled out of order.

---

<a id="when-to-avoid-it"></a>
# When to avoid it

- The work has to stay strictly serial.
- Every listener must see every event. That is a broadcast.
- The jobs are badly unbalanced, and you need priorities or a scheduler that knows more than a channel does. A plain channel will not invent that policy.
- `N` is unknown and grows with the input, with no ceiling. That is unbounded `go` again.

---

<a id="common-mistakes"></a>
# Common mistakes

## 1. Treating fan-out as a broadcast

You expect all three workers to print the same `job`. You will see one line per job. Change the model, or change the expectation.

## 2. A worker closes the shared `jobs` channel

The producer's next send panics with `send on closed channel`. A second worker that also closes it panics with `close of closed channel`. The other workers leave `range` early. Only the sender closes it.

## 3. Forgetting `close(jobs)`

The workers block in `range` and never return.

## 4. Giving each worker its own channel, for no reason

Separate channels can be a real partition: fan-out by key. That is fine when you meant it. The mistake is believing it is the same thing as one shared channel.

## 5. A data race on a result that lives outside the channel

Fan-out does not protect a map that every worker writes. Send results on a channel, or synchronize the map. Module 3 covers that synchronization (`sync.Mutex`).

---

<a id="best-practices"></a>
# Best practices

- One shared `jobs` channel, and a fixed number of workers.
- The producer closes `jobs` once.
- Document that this is not a broadcast.
- Collect results with fan-in, or with the pool's closer. Do not use `Sleep`.
- Give each worker an id, as an argument or as the per-iteration loop variable (Go 1.22 and later), so a log line can name the worker.
- Measure `N`. More workers are not automatically faster.

---

<a id="summary"></a>
# Summary

- Fan-out is one source and many workers.
- On one channel, each value reaches exactly one receiver. It is not a broadcast.
- A worker pool is built on top of fan-out.
- A pipeline is the other direction: depth. You can use both in the same program.
- Processing order is not part of the contract.
- The sender closes. Workers only receive.

---

<a id="questions"></a>
# Questions

1. What does fan-out do, in one sentence?
2. Why is it not a broadcast?
3. Who closes `jobs`?
4. In what way is a worker pool "fan-out plus"?
5. How does fan-out differ from a pipeline?
6. Does the pattern promise an even split of jobs across workers?
7. What happens to `range` when you close `jobs`?
8. When would you send the same message on three channels instead of one?
9. Why doesn't `Sleep` define how the jobs are spread?
10. Which mistake leaves the workers blocked forever?

---

<a id="practical-exercises"></a>
# Practical exercises

## Easy

1. Start three workers on one `jobs` channel and send the numbers 1 through 6. Each worker prints its id and the number.
2. Count how many numbers each id saw. The counts must sum to 6.
3. Check that no number was printed twice.

## Medium

4. Run the program ten times. Note that the split by worker id is not stable.
5. Leave `close` out. The workers never leave `range`, `wg.Wait()` never returns, and the runtime reports a deadlock (a `-race` build just hangs). Put `close` back.
6. Write the "broadcast" expectation in a comment. Then have the workers report each job id on a `results` channel, count the ids in a `map[int]int` in `main`, and explain why no count ever goes above 1.

## Challenge

7. Build a real broadcast. For each job, send a copy on three channels, to three workers. Compare that with fan-out on one channel.
8. Fan out, and have the workers send on `results`, without closing `results` inside the workers. That is the setup for fan-in.

---

Check: one send, N workers. Exactly one worker receives that value. Fan-out is a split of the stream, not a broadcast.

Next lesson: [Fan-in](07-fan-in.md).
