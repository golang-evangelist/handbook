# Exercises — level map

> **Track:** `extras/03-exercises`
>
> **Folder:** `module-2` (a seniority ladder for course module 2)
>
> **Lesson:** [Module 2 — Coordination](../../../module-2/README.md)
>
> **Rule:** predict, then run. Wherever the code is concurrent, the solution has to pass `go test -race`. Do not synchronize with `Sleep`.

---

# Contents

- [How to do the exercises](#how-to-do-the-exercises)
- [Level map](#level-map)
- [What "done" means](#what-done-means)
- [How this track fits the others](#how-this-track-fits-the-others)
- [Where to keep the code](#where-to-keep-the-code)
- [Minimal test skeleton](#minimal-test-skeleton)

---

Every level is a harder step in `select`, `WaitGroup`, worker pools, pipelines, fan-out, and fan-in. The filename is the seniority. Beginner writes the easiest `select` and leaves `default` out. Each later file keeps those rules and adds the next topic from [module 2](../../../module-2/README.md).

Each exercise is a tiny program. The point is the outcome you named before the run. These files do not replace the exercises at the end of the module. Each level file says what done means, exercise by exercise. Each exercise also has a **Hint** and a collapsed **Solution**. Try each exercise before you open its solution.

---

<a id="how-to-do-the-exercises"></a>
# How to do the exercises

1. Read the lesson named in the table. The map of the module is [module 2](../../../module-2/README.md).
2. Make a small package, or a `_test.go`, in your own sandbox. It does not belong under `examples/`.
3. Write the prediction in a comment: blocks, panics, leaks, prints a value, or `fatal error: all goroutines are asleep - deadlock!`.
4. Run it. Meet the **Done when:** line in the level file.
5. Then read the [best practices](../../02-best-practices/module-2/README.md) for the same level, and use them as a review list.

A blocked program is reported differently depending on how you run it. When every goroutine is asleep, a plain `go run` prints `fatal error: all goroutines are asleep - deadlock!` and then `exit status 2` (`go run` itself returns 1; the built binary exits with status 2). The same program built with `-race` hangs instead. Inside `go test` the deadlock error is not printed: the test hangs until `panic: test timed out after <d>`, for example with `go test -timeout 5s`. So an exercise that asks for the deadlock error uses `go run`, for example `timeout 10 go run .`, and a test that expects a block expects the timeout panic.

---

<a id="level-map"></a>
# Level map

| File | Level | Topic of module 2 |
| --- | --- | --- |
| [01-beginner](01-beginner.md) | beginner | `select` waits; one ready case; several ready cases; no `default` |
| [02-junior](02-junior.md) | junior | `default` as a poll; a spinning loop; a nil case; `select{}` |
| [03-junior-to-medior](03-junior-to-medior.md) | junior to intermediate | `WaitGroup`, including `WaitGroup.Go` |
| [04-medior](04-medior.md) | intermediate | a pool of N and one closer |
| [05-medior-to-senior](05-medior-to-senior.md) | intermediate to senior | pipelines: ownership, an early exit with `done`, errors as values, a bounded fan-out stage, backpressure |
| [06-senior](06-senior.md) | senior | fan-out, then `Merge(done, inputs)` |
| [07-senior-plus](07-senior-plus.md) | senior+ | buffer size, leaving `range` early, shutting a pool down with `done`, a new `Wait` after zero |

Interview map: [Interview questions, module 2](../../01-interview-questions/module-2/README.md).

---

<a id="what-done-means"></a>
# What "done" means

A program that compiles is not done. It is done when:

- the comment you wrote first matches the run, including which case ran and how the stream ends;
- `-race` is clean wherever goroutines share memory or synchronize on a channel;
- `Sleep` is not used as synchronization;
- the stop, when there is one, is `done <-chan struct{}`. The file does not import `context` to satisfy the exercise;
- one closer calls `close`, once.

---

<a id="how-this-track-fits-the-others"></a>
# How this track fits the others

| Track | Role |
| --- | --- |
| [Interview](../../01-interview-questions/module-2/README.md) | the prediction, written down |
| [Best practices](../../02-best-practices/module-2/README.md) | a review list |
| [Case study](../../04-case-studies/module-2/README.md) | one scenario, in depth |

Work the ladder from beginner `select` through senior+. The case study for that level is easier the day after the exercise.

---

<a id="where-to-keep-the-code"></a>
# Where to keep the code

These exercises are the spec. Write yours in a scratch module. The packages you compare against, without editing them, are:

| Package | What it locks |
| --- | --- |
| [`examples/module-2/selectpatterns`](../../../../examples/module-2/selectpatterns/) | `TrySend` and `TryRecv` are non-blocking `select`s with `default` |
| [`examples/module-2/waitgroup`](../../../../examples/module-2/waitgroup/) | `Squares` and `Gather` start their goroutines with `WaitGroup.Go`; `Gather` sends results on a buffered channel and closes it after `Wait` |
| [`examples/module-2/workerpool`](../../../../examples/module-2/workerpool/) | `Run`: n workers, the producer closes the jobs, one closer closes the results after the workers finish |
| [`examples/module-2/pipeline`](../../../../examples/module-2/pipeline/) | `Gen` and `Square` close only their own output and stop early when `done` is closed; `Sum` only receives |
| [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) | the same stage shape without `done`, used to show the leak after an early exit |
| [`examples/module-2/fanout`](../../../../examples/module-2/fanout/) | `Run`: each value goes to exactly one of n workers |
| [`examples/module-2/fanin`](../../../../examples/module-2/fanin/) | `Merge(done, inputs)` returns when `done` is closed |

`go test -race ./...` from `golang/go-concurrency` is the bar for those packages. The tests must not synchronize with `Sleep`. The pipeline and fan-in tests use `testing/synctest`, which is in the standard library in Go 1.25.

If an exercise says "no `default`", leave `default` out even when you already know it. The level covers one part of module 2.

---

<a id="minimal-test-skeleton"></a>
# Minimal test skeleton

```go
func TestSomething(t *testing.T) {
	// arrange → act → assert
	// write the predicted outcome in a comment before the assertion
	// do not use time.Sleep as synchronization
}
```

Run `go test -race -timeout 30s ./...` in the scratch package. The timeout is a safety stop for a program you predicted would block. It is not production synchronization.
