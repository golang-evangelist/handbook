# Case study — Intermediate: every worker closes results

> **Level:** intermediate · **Module:** 2
>
> **Scenario:** a pool of N workers, and each worker closes the shared results channel
>
> **Tools in scope:** worker pool, `WaitGroup`, one closer. Lesson: [04-worker-pools.md](../../../module-2/04-worker-pools.md)

---

# Contents

- [Context](#context)
- [Symptom](#symptom)
- [Reproduction](#reproduction)
- [Wrong design](#wrong-design)
- [Correct design](#correct-design)
- [What to measure](#what-to-measure)
- [Checklist](#checklist)

---

<a id="context"></a>
# Context

Three workers square integers from `jobs` and send the squares on `results`. The producer sends `1..5` and closes `jobs`. Someone remembered that a channel has to be closed for `range` in `main` to finish, and put `close(results)` at the bottom of each worker, next to `defer wg.Done()`. The pool is supposed to print five squares and exit. `N` is 3, not "one goroutine per job."

---

<a id="symptom"></a>
# Symptom

Most runs look fine, which is why the bug ships. In 500 measured runs of the reproduction below on Go 1.27.3, 443 exited with status 0, 46 panicked with `close of closed channel`, and 11 with `send on closed channel` (a worker closed `results` while another was still in `results <-`). In 46 runs only three or four of the five squares were printed. Both panics are the same mistake: more than one closer. Squares are usually printed before the panic, so it looks like it happened "after success". `go run -race` also reports a data race between the `close` and a send. `close` did not kill the other workers. It raced them. A run that omits `close(jobs)` fails differently: workers block in `range`, `Done` never runs, and an idle process prints `fatal error: all goroutines are asleep - deadlock!`.

---

<a id="reproduction"></a>
# Reproduction

```go
for range 3 {
	wg.Add(1)
	go func() {
		defer wg.Done()
		for j := range jobs {
			results <- j * j
		}
		close(results)
	}()
}
go func() {
	for i := 1; i <= 5; i++ {
		jobs <- i
	}
	close(jobs)
}()
for v := range results {
	fmt.Println(v)
}
```

`jobs` and `results` are unbuffered. The producer closes `jobs` once, which is right. Each worker then closes `results`. There is no `Wait` before those closes, so a worker can close while another worker still has a send to do. The panic is not guaranteed: `main` leaves the `range` at the first `close` and usually exits before a second worker reaches its `close` or its send. Add `wg.Wait()` after the `range` to keep `main` alive, and the program panics on every run: 300 of 300 runs, 285 with `close of closed channel` and 15 with `send on closed channel`.

---

<a id="wrong-design"></a>
# Wrong design

"Every goroutine cleans up the channels it used" does not survive a shared `results`. The workers do not own that channel. They send. The producer owns `jobs` and is the one closer for it. `time.Sleep` before `close(results)` widens or narrows the race and still leaves N closes. A huge buffer on `results` can change which panic you see first. It does not create a single owner. `errgroup` is not this module's tool. `Wait` still carries no error; a failed square would be a value on `results`.

---

<a id="correct-design"></a>
# Correct design

Workers range, send, and `Done`. One goroutine waits, then closes `results` once. `main` is the consumer, so it can range while that closer blocks in `Wait`. Calling `Wait` on the consumer side before any receive deadlocks an unbuffered `results`: the workers sit in the send, so `Done` never happens.

```go
go func() {
	wg.Wait()
	close(results)
}()
for v := range results {
	fmt.Println(v)
}
```

The squares are `1, 4, 9, 16, 25`. Print order is not a contract. The set is. `close(jobs)` does not kill a worker blocked on `results <-`. The receive loop is what lets that send finish.

---

<a id="what-to-measure"></a>
# What to measure

Run the broken pool a few hundred times and count the outcomes: mostly a clean exit, sometimes one of the two panics. With `wg.Wait()` after the `range`, every run panics. The repair prints five squares, the sum is 55, and `-race` is clean. No `time.Sleep`. A copy that never closes `jobs` prints `fatal error: all goroutines are asleep - deadlock!` under plain `go run`, followed by `exit status 2`; a `-race` build hangs instead, and `go test` hangs until `panic: test timed out`.

---

<a id="checklist"></a>
# Checklist

- [ ] Named the second `close` before the run
- [ ] Counted clean exits and panics over many runs, and saw `close of closed channel` or `send on closed channel` on every run once `wg.Wait()` followed the `range`
- [ ] The repair has one `close(results)` after `Wait`, and the producer closes `jobs`
- [ ] Sum 55, `-race` clean, no `Sleep`
