# Best practices — Junior to intermediate

> **Level:** junior to intermediate · **Module:** 2 · **Tools:** `sync.WaitGroup`, `WaitGroup.Go`
>
> Lesson: [`sync.WaitGroup`](../../../module-2/03-waitgroup.md). `Add` before `go`. `Done` in `defer`. `Wait` carries no error and does not make a shared slice safe. In `examples/module-2/waitgroup`, `Squares` and `Gather` start their goroutines with `WaitGroup.Go`.

Predict the wrong snippet first. A missing `Done` leaves `Wait` blocked. An extra `Done` panics. Two goroutines that `append` to one slice race, even though `Wait` returns. Lesson 03 names `errgroup` (`golang.org/x/sync/errgroup`) for "the first error wins"; this level keeps errors as values on a channel.

---

# Contents

- [Call Add before go](#call-add-before-go)
- [Put Done in defer](#put-done-in-defer)
- [Send the error on a channel](#send-the-error-on-a-channel)
- [Publish through one receiver](#publish-through-one-receiver)
- [Keep WaitGroup.Go free of panic](#keep-waitgroupgo-free-of-panic)
- [Do not copy a WaitGroup](#do-not-copy-a-waitgroup)

---

<a id="call-add-before-go"></a>
# Call Add before go

`Wait` can observe zero and return before an `Add` that runs inside the goroutine. The counter has to be positive before `Wait` looks. `go vet` reports the wrong form as `WaitGroup.Add called from inside new goroutine`.

Wrong:

```go
go func() {
	wg.Add(1)
	defer wg.Done()
	work()
}()
wg.Wait()
```

Correct:

```go
wg.Add(1)
go func() {
	defer wg.Done()
	work()
}()
wg.Wait()
```
---

<a id="put-done-in-defer"></a>
# Put Done in defer

Every return path has to decrement. `defer` covers every path. `Add` stays in the caller. One `Done` per unit of `Add`. A second `Done` panics with `panic: sync: negative WaitGroup counter`.

Wrong:

```go
wg.Add(1)
go func() {
	if err := work(); err != nil {
		return // Done skipped; Wait blocks
	}
	wg.Done()
}()
```

Correct:

```go
wg.Add(1)
go func() {
	defer wg.Done()
	if err := work(); err != nil {
		return // Done still runs
	}
}()
```
---

<a id="send-the-error-on-a-channel"></a>
# Send the error on a channel

`Wait` returns no error. Each goroutine sends its outcome, and one receiver reads them. If the receive happens after `Wait`, the buffer needs one slot per sender, or the sends block, `Done` never runs, and `Wait` never returns.

Wrong:

```go
var err error
for _, j := range jobs {
	wg.Add(1)
	go func() {
		defer wg.Done()
		err = process(j) // shared write: a data race, and the last writer wins
	}()
}
wg.Wait()
return err
```

Correct:

```go
errs := make(chan error, len(jobs)) // one slot per sender
for _, j := range jobs {
	wg.Add(1)
	go func() {
		defer wg.Done()
		errs <- process(j)
	}()
}
wg.Wait()
close(errs)
for err := range errs {
	if err != nil {
		return err
	}
}
return nil
```
---

<a id="publish-through-one-receiver"></a>
# Publish through one receiver

`Wait` waits for `Done`. It does not make `append` on a shared slice safe when two or more goroutines append. `go run -race` reports that race. Send the values instead, and let one goroutine append. Size the buffer to the number of senders when you receive after `Wait`.

Wrong:

```go
var out []int
for _, v := range values {
	wg.Add(1)
	go func() {
		defer wg.Done()
		out = append(out, v) // two or more appends race
	}()
}
wg.Wait()
```

Correct:

```go
var out []int
ch := make(chan int, len(values)) // one slot per sender
for _, v := range values {
	wg.Add(1)
	go func() {
		defer wg.Done()
		ch <- v
	}()
}
wg.Wait()
close(ch)
for n := range ch {
	out = append(out, n) // one goroutine appends
}
```
---

<a id="keep-waitgroupgo-free-of-panic"></a>
# Keep WaitGroup.Go free of panic

`WaitGroup.Go` does `Add`, starts the goroutine, and calls `Done` when the function returns. The function must not panic. `Go` does not swallow a panic: it recovers only to panic again, without calling `Done`, and the program crashes with `panic: job [recovered, repanicked]`. The return of the function synchronizes before the `Wait` it unblocks. `Squares` and `Gather` in `examples/module-2/waitgroup` use this form.

Wrong:

```go
wg.Go(func() {
	if err := work(); err != nil {
		panic(err) // crashes the program; Wait never returns
	}
})
wg.Wait()
```

Correct:

```go
errs := make(chan error, 1)
wg.Go(func() {
	errs <- work() // the failure is a value, not a panic
})
wg.Wait()
close(errs)
```
---

<a id="do-not-copy-a-waitgroup"></a>
# Do not copy a WaitGroup

The methods use the receiver they are called on. A copy has its own counter. `Done` on the copy does not release the caller's `Wait`. Pass a pointer or close over the variable. `go vet` catches the copy: `finish passes lock by value: sync.WaitGroup contains sync.noCopy`.

Wrong:

```go
func finish(wg sync.WaitGroup) {
	wg.Done()
}
```

Correct:

```go
func finish(wg *sync.WaitGroup) {
	wg.Done()
}
```
