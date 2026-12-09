# Case study — Junior to intermediate: a quantity of zero ended the feed

> **Level:** junior to intermediate
>
> **Time:** about 20–30 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — `range`, `close` ends the stream, zero is data, the `ok` result
>
> **Scenario:** an inventory feed treats a sent `0` as the end, so the following quantity never arrives
>
> **Not allowed as the fix:** `select`, `WaitGroup`, mutex, `errgroup`. One producer closes. The consumer ranges or checks `ok`.

`TestZeroIsData` and `Generate` in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) check the same facts.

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

A shelf feed sends integer quantities, and zero means the shelf is empty. That zero is a real update. The consumer was written when the author still thought of `0` as a sentinel. The producer does close, after the last quantity, and then sends on `ack` so the caller can see that the feed function returned.

---

<a id="symptom"></a>
## Symptom

- The log shows `qty 4` and then nothing.
- The empty-shelf update and the later `qty 2` never print.
- The program stops at once with `fatal error: all goroutines are asleep - deadlock!` and exit status 2.
- Replacing `0` in the fixture with `1` prints all three quantities and then stops with the same deadlock error: the loop's only end was the sentinel, the producer sits on `ack`, and `main` sits on the next receive.

---

<a id="reproduction"></a>
## Reproduction

```go
package main

import "fmt"

func main() {
	ch := make(chan int)
	ack := make(chan struct{})
	go func() {
		defer close(ch)
		for _, q := range []int{4, 0, 2} {
			ch <- q
		}
		ack <- struct{}{}
	}()
	for {
		q := <-ch
		if q == 0 {
			break
		}
		fmt.Println("qty", q)
	}
	<-ack
}
```

The consumer prints `qty 4`, receives `0`, and breaks. The producer is then blocked in `ch <- 2`. Its `defer close` has not run, and `ack` has not been sent. `main` is blocked on `<-ack`. A plain run prints `fatal error: all goroutines are asleep - deadlock!` and exits with status 2.

---

<a id="wrong-design"></a>
## Wrong design

The end of the stream was stored in the element. On `chan int`, the zero value and a sent zero look the same to code that only reads `q`. `close` is the end. A sent `0` is data, the same way `TestZeroIsData` sends `0` and then `1` and expects both.

Breaking also stops the only receiver. The producer's later send has nobody to meet, so the producer never returns and never closes. A hand-written loop that ignores `ok` has the opposite bug after a real `close`: it prints `0` forever. `ok == false` is the end. `0` with `ok == true` is a quantity.

A `nil` channel is not a stand-in for "no rows." `range` on `nil` waits. An empty feed is `make`, then `close`, which is what `Generate(0)` does before `Sum` returns `0`.

---

<a id="correct-design"></a>
## Correct design

The producer sends `4`, `0`, and `2`, then closes. The consumer ranges. Leaving the loop is the end. The body prints every value, including zero. The close is the signal `main` was trying to get from `ack`, so the extra ack is removed and the range ending is the wait.

```go
go func() {
	defer close(ch)
	for _, q := range []int{4, 0, 2} {
		ch <- q
	}
}()
var got []int
for q := range ch {
	got = append(got, q)
}
```

`got` is `[4 0 2]`. The same loop written with `ok` breaks only when `ok` is false and appends when `ok` is true, so the sent zero stays. `Generate` in `examples/module-1/pipeline` closes with `defer` even when `n == 0`, and `TestGenerateSum` expects that empty stream to sum to `0`.

---

<a id="what-to-measure"></a>
## What to measure

Assert the slice `[4 0 2]`, in order. A test that only checks "something printed" still passes if zero is dropped and `2` is never sent.

Add the empty stream: `range` on `make` plus `close` with no send collects nothing and returns. Run `go test -race ./examples/module-1/pipeline` and keep `TestZeroIsData` green. The reproduction's deadlock error (plain `go run`) is the record of the old consumer. It must not appear once the consumer ranges. A test of the old consumer would not show that error; it would hang until `panic: test timed out`.

---

<a id="checklist"></a>
## Checklist

- [ ] A sent `0` is in the collected feed
- [ ] The consumer stops on `close`, observed by `range` or by `ok == false`
- [ ] The producer closes, including when it sends nothing
- [ ] The consumer does not close the feed
- [ ] `examples/module-1/pipeline` still passes `TestZeroIsData` and `TestGenerateSum`

---

**Lessons:** [06 — Range over a channel](../../../module-1/06-range-over-channels.md) · [07 — Closing channels](../../../module-1/07-close-channel.md)

**Same level in the other tracks:** [Interview](../../01-interview-questions/module-1/03-junior-to-medior.md) · [Best practices](../../02-best-practices/module-1/03-junior-to-medior.md) · [Exercises](../../03-exercises/module-1/03-junior-to-medior.md)

**Levels:** ← [02 Junior](02-junior.md) · [Level map](README.md) · [04 Intermediate](04-medior.md) →
