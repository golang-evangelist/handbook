# Best practices — Intermediate

> **Level:** intermediate · **Module:** 2 · **Tools:** a worker pool, `WaitGroup`, one closer
>
> Lesson: [worker pools](../../../module-2/04-worker-pools.md). The producer closes `jobs`. One closer closes `results` after `Wait`. Every worker closing `results` panics.

Predict the wrong snippet first. The panic is `close of closed channel` or `send on closed channel`. A missing `close(jobs)` leaves workers in `range`. `close` does not kill a worker. Sleep is not `Wait`.

---

# Contents

- [Bound the pool with a fixed N](#bound-the-pool-with-a-fixed-n)
- [Let the producer close jobs](#let-the-producer-close-jobs)
- [Close results once after Wait](#close-results-once-after-wait)
- [Keep close off the worker](#keep-close-off-the-worker)
- [Keep workers from closing jobs](#keep-workers-from-closing-jobs)
- [Keep receiving while a worker is sending](#keep-receiving-while-a-worker-is-sending)

---

<a id="bound-the-pool-with-a-fixed-n"></a>
# Bound the pool with a fixed N

N is the number of workers, chosen up front. A goroutine per item lets N grow with the input and skips `Wait`.

Wrong:

```go
for _, item := range items {
	go handle(item)
}
```

Correct:

```go
const workers = 3
for range workers {
	wg.Add(1)
	go func() {
		defer wg.Done()
		for j := range jobs {
			results <- handle(j)
		}
	}()
}
```

---

<a id="let-the-producer-close-jobs"></a>
# Let the producer close jobs

The sender closes `jobs`, once, after the last send. `range` in each worker ends when that channel is closed and empty. Without the close, `Done` never runs.

Wrong:

```go
for i := 1; i <= 5; i++ {
	jobs <- i
}
// jobs stays open; workers block in range
```

Correct:

```go
for i := 1; i <= 5; i++ {
	jobs <- i
}
close(jobs)
```

---

<a id="close-results-once-after-wait"></a>
# Close results once after Wait

`Wait` returns after every worker has finished and called `Done`. One goroutine then closes `results`. The consumer ranges that channel.

Wrong:

```go
wg.Wait()
close(results)
close(results) // panic: close of closed channel
```

Correct:

```go
go func() {
	wg.Wait()
	close(results)
}()
for v := range results {
	fmt.Println(v)
}
```

---

<a id="keep-close-off-the-worker"></a>
# Keep close off the worker

N workers each reaching `close(results)` means the second close panics when it runs, unless `main` has already exited. A send that loses the race panics with `send on closed channel`. Workers only send.

Wrong:

```go
for j := range jobs {
	results <- j * 2
}
close(results)
```

Correct:

```go
defer wg.Done()
for j := range jobs {
	results <- j * 2
}
```

---

<a id="keep-workers-from-closing-jobs"></a>
# Keep workers from closing jobs

Workers receive. The producer owns `jobs`. A worker that closes `jobs` races the producer's sends and the other workers' `range`.

Wrong:

```go
for j := range jobs {
	results <- j * 2
	close(jobs)
}
```

Correct:

```go
for j := range jobs {
	results <- j * 2
}
```

---

<a id="keep-receiving-while-a-worker-is-sending"></a>
# Keep receiving while a worker is sending

`close(jobs)` does not kill a worker blocked on `results <-`. Something has to receive, or that send stays blocked and `Done` waits with it. The closer goroutine exists so `main` can be the receiver.

Wrong:

```go
close(jobs)
wg.Wait() // workers still blocked on results <- if nobody receives
close(results)
```

Correct:

```go
go func() {
	wg.Wait()
	close(results)
}()
for v := range results {
	use(v)
}
```
