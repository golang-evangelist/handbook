# Interview — Intermediate

> **Track:** interview
>
> **Level:** intermediate
>
> **Material:** [module 2, worker pools](../../../module-2/04-worker-pools.md). N goroutines, one `jobs` channel, one `results` channel, one closer.
>
> **Out of scope:** a stage that owns a pipeline input, `context`. `close` does not kill a worker.

Predict the program before you run it. The producer closes `jobs`. One closer closes `results` after `Wait`. A second `close` panics. `time.Sleep` does not replace `Wait`.

---

# Contents

- [Who closes jobs?](#who-closes-jobs)
- [Who closes results?](#who-closes-results)
- [What happens when every worker closes results?](#what-happens-when-every-worker-closes-results)
- [What happens when nobody closes jobs?](#what-happens-when-nobody-closes-jobs)
- [Is one goroutine per job a pool?](#is-one-goroutine-per-job-a-pool)
- [Do three workers each see every job?](#do-three-workers-each-see-every-job)
- [Why is the closer its own goroutine?](#why-is-the-closer-its-own-goroutine)
- [Does close on jobs kill a worker blocked on results?](#does-close-on-jobs-kill-a-worker-blocked-on-results)
- [How does a worker report a failed job?](#how-does-a-worker-report-a-failed-job)

---

<a id="who-closes-jobs"></a>
# Who closes jobs?

```go
jobs := make(chan int)
go func() {
	for i := 1; i <= 5; i++ {
		jobs <- i
	}
	close(jobs)
}()
```

The producer is the sender, so the producer closes `jobs`, once, after the last send. Workers `range` over `jobs`. `range` ends when `jobs` is closed and empty. Workers do not close `jobs`. A second `close` panics with `close of closed channel`. `close` does not discard values already buffered, and it does not kill a worker. It tells `range` that no further send is coming. Until that `close`, a worker blocked in `range` stays blocked.

---

<a id="who-closes-results"></a>
# Who closes results?

```go
var wg sync.WaitGroup
// workers already started with Add before go, sending on results
go func() {
	wg.Wait()
	close(results)
}()
```

One closer closes `results`, after `Wait` returns. `Wait` returns after every worker has called `Done`. `Done` belongs in `defer` at the start of the worker, so it runs when the worker leaves `range`. Workers send on `results`. They do not close it. The consumer `range`s `results` and stops when that one `close` has happened and the buffer is empty. `Wait` carries no error. A failed job is a value on `results`, not a result of `Wait`. Lesson 03 names `errgroup` (`golang.org/x/sync/errgroup`) for "first error wins"; this track keeps the error as a value on a channel.

---

<a id="what-happens-when-every-worker-closes-results"></a>
# What happens when every worker closes results?

```go
wg.Add(1)
go func() {
	defer wg.Done()
	for j := range jobs {
		results <- j * 2
	}
	close(results)
}()
```

That snippet is the body of each of N workers, and the producer does close `jobs`. Every worker reaches `close(results)`. The second `close` panics with `close of closed channel`, unless `main` has already left `range` and the process has exited. In a measured program of this shape, most runs ended cleanly and only about one run in ten panicked. If one worker closes while another is still in `results <-`, that send panics with `send on closed channel` instead. Both panics are the same mistake: more than one closer. `close` does not kill the remaining workers. One goroutine calls `close(results)` after `wg.Wait()`.

---

<a id="what-happens-when-nobody-closes-jobs"></a>
# What happens when nobody closes jobs?

The producer sends five values and returns without `close(jobs)`. Each worker is in `for j := range jobs`. After the five values are taken, every worker blocks in `range`. `Done` never runs, so the closer's `Wait` never returns, and `close(results)` never runs. The consumer blocks in `range results` if it is still reading. When every goroutine is asleep that way, the runtime prints `fatal error: all goroutines are asleep - deadlock!`. When some other goroutine stays runnable, the workers leak and the detector stays quiet. `time.Sleep` in the producer does not close `jobs`.

---

<a id="is-one-goroutine-per-job-a-pool"></a>
# Is one goroutine per job a pool?

```go
for _, j := range items {
	go handle(j)
}
```

N here is `len(items)`, and it grows with the input. That is not a pool. A pool starts a fixed number of workers, and further jobs wait on the `jobs` channel. That wait is backpressure: a slow worker stalls the producer on `jobs <-` once the buffer, if any, is full. The snippet above has no `Wait`, no close, and no bound. `main` can return while `handle` is still running. The senior+ level of this track looks at what a huge buffer hides. At this level the rule is the fixed N, with the producer closing `jobs` and one closer closing `results`.

---

<a id="do-three-workers-each-see-every-job"></a>
# Do three workers each see every job?

Nine sends on one `jobs` channel, three workers in `range jobs`, then `close(jobs)` and `Wait`. Each value is received by one worker. The nine receives add up to nine, not twenty-seven. Which worker takes which job depends on who reaches the receive first. The set of jobs is fixed. The split across workers is not a contract, and it is not a broadcast. Printing the worker id beside the job will interleave. Summing the jobs across workers still yields the nine inputs. A pool is that sharing of one channel, plus the lifecycle of `results`.

---

<a id="why-is-the-closer-its-own-goroutine"></a>
# Why is the closer its own goroutine?

`results` is unbuffered. Workers send on it. `main` must receive, and something must `Wait` and then `close(results)`. If `main` calls `Wait` before it receives, each worker blocks on `results <-` because nobody is receiving, `Done` cannot run until that send completes, and `Wait` never returns. Everyone sits there, and a plain `go run` prints `fatal error: all goroutines are asleep - deadlock!`. The closer runs beside the consumer: `go func() { wg.Wait(); close(results) }()`, and `main` ranges `results`. `Wait` in that goroutine is what makes the single `close` legal. It is not a second closer.

---

<a id="does-close-on-jobs-kill-a-worker-blocked-on-results"></a>
# Does close on jobs kill a worker blocked on results?

A worker has received a job and is blocked in `results <- v`. The producer then closes `jobs`. `close` does not kill the worker. The worker stays in the send until a receiver takes the value. Only after that send returns does the worker go back to `range`, observe the closed `jobs`, exit, and `Done`. Closing `results` under that worker panics the send. The consumer has to keep receiving until the one closer closes `results`, or the send needs a `done` case, as in fan-in and at the senior+ level, so the worker can leave. `Sleep` does not unblock the send.

---

<a id="how-does-a-worker-report-a-failed-job"></a>
# How does a worker report a failed job?

```go
package main

import (
	"errors"
	"fmt"
	"sync"
)

type result struct {
	ID  int
	Err error
}

func main() {
	jobs := make(chan int)
	results := make(chan result)
	var wg sync.WaitGroup
	for range 3 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range jobs {
				r := result{ID: j}
				if j == 3 {
					r.Err = errors.New("job 3 failed")
				}
				results <- r
			}
		}()
	}
	go func() {
		for i := 1; i <= 5; i++ {
			jobs <- i
		}
		close(jobs)
	}()
	go func() {
		wg.Wait()
		close(results)
	}()

	ok, failed := 0, 0
	for r := range results {
		if r.Err != nil {
			failed++
			fmt.Println("error:", r.Err)
			continue
		}
		ok++
	}
	fmt.Println("ok", ok, "failed", failed)
}
```

The program prints `error: job 3 failed` and then `ok 4 failed 1`. The worker does not panic and does not stop the pool. It sends the failure as a value, a `result` whose `Err` is set, on the same `results` channel as the successful jobs, and then takes the next job. `Wait` returns when every worker has returned, and it carries no error, so the consumer that reads `results` is the one that decides what a failure means: count it, log it, or stop. The order of the results depends on which worker finishes first, so the error line can appear at any point before the summary line. When the first error should stop the rest of the work, lesson 03 names `errgroup` (`golang.org/x/sync/errgroup`) as the next step; this track keeps the error as a value on a channel.
