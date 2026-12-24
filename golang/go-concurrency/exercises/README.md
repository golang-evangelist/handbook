# Exercises

Starter code and tests for 30 exercises from the lessons. Each package has a stub with the exported API and a `panic("TODO")` body, and the same tests as the reference package in `examples/`. Your job is to make the tests pass.

This is a separate Go module, so `go test ./...` at the root of the course is not affected by the stubs.

```sh
cd exercises
go vet ./...                                   # the stubs compile
go test ./module-2/workerpool/...              # fails until you implement Run
go test -race -count=20 ./module-2/workerpool/...
```

Work in this order, one package at a time. Read the doc comment of every function: it is the specification. When your tests pass, compare your code with the reference in `examples/`, and run it with `-race`.

| Exercise | What it teaches | Lesson | Reference |
|---|---|---|---|
| `module-1/pipeline` | Generate, Double and Sum: each stage closes only its own output | module 1, lessons 3 to 7 | `examples/module-1/pipeline` |
| `module-1/closeowner` | several senders, one owner that closes | module 1, lesson 7 | `examples/module-1/closeowner` |
| `module-2/workerpool` | a worker pool with ordered results | module 2, lesson 4 | `examples/module-2/workerpool` |
| `module-2/fanout` | fan-out is not a broadcast | module 2, lesson 6 | `examples/module-2/fanout` |
| `module-2/selectpatterns` | select with default and a priority select | module 2, lessons 1 and 2 | `examples/module-2/selectpatterns` |
| `module-2/pipeline` | a pipeline that does not leak when the consumer leaves | module 2, lesson 5 | `examples/module-2/pipeline` |
| `module-2/waitgroup` | `WaitGroup.Go` collects results by index and through a buffered channel | module 2, lesson 3 | `examples/module-2/waitgroup` |
| `module-2/fanin` | `Merge(done, ...)` stops when `done` is closed, even while a proxy is blocked on send | module 2, lesson 7 | `examples/module-2/fanin` |
| `module-3/oncefn` | Once, OnceValues and a loader that retries | module 3, lesson 3 | `examples/module-3/oncefn` |
| `module-3/ticker` | periodic work with a Ticker and a context | module 5, lesson 2 | `examples/module-3/ticker` |
| `module-3/rwcache` | an RWMutex cache with GetOrSet | module 3, lesson 2 | `examples/module-3/rwcache` |
| `module-3/sync` | a mutex counter and `WaitGroup.Go` (package `counter`) | module 3, lesson 1 | `examples/module-3/sync` |
| `module-3/timer` | `Take` with a timer, a closed channel, a deadline and a cancel | module 3, lesson 4 | `examples/module-3/timer` |
| `module-3/ctxcause` | cancel with a cause, and `AfterFunc` | module 3, lesson 5 | `examples/module-3/ctxcause` |
| `module-3/shutdown` | cancel the workers, then wait with a deadline | module 3, lesson 5, and module 5, lesson 4 | `examples/module-3/shutdown` |
| `module-4/boundedgroup` | errgroup with SetLimit and TryGo | module 4, lessons 5 and 8 | `examples/module-4/boundedgroup` |
| `module-4/semaphore` | a channel semaphore that acquires before go | module 4, lesson 7 | `examples/module-4/semaphore` |
| `module-4/ratelimit` | a token bucket | module 5, lesson 2 | `examples/module-4/ratelimit` |
| `module-4/cow` | copy-on-write with atomic.Pointer | module 4, lesson 2 | `examples/module-4/cow` |
| `module-4/treiber` | a Treiber stack | module 4, lesson 4 | `examples/module-4/treiber` |
| `module-4/patterns` | or-done, tee and the nil-channel merge | module 4, lesson 8 | `examples/module-4/patterns` |
| `module-4/idempotent` | idempotency key: at-least-once delivery plus an idempotent handler | module 4, lesson 12 | `examples/module-4/idempotent` |
| `module-4/publish` | publish a value once with an atomic flag | module 4, lesson 3 | `examples/module-4/publish` |
| `module-4/pool` | an errgroup pool that returns the first error and does not deadlock | module 4, lesson 5 | `examples/module-4/pool` |
| `module-4/dedupe` | `singleflight` collapses concurrent loads of one key | module 4, lesson 8 | `examples/module-4/dedupe` |
| `module-4/httpshutdown` | graceful `http.Server` shutdown with a grace period | module 5, lesson 4 | `examples/module-4/httpshutdown` |
| `module-5/safego` | turn a goroutine panic into an error | module 5, lesson 3 | `examples/module-5/safego` |
| `module-5/capstone/fetcher` | a bounded, cancellable fetcher | module 5, capstone | `examples/module-5/capstone/fetcher` |
| `module-5/leak` | a leaky generator and the fix with `done` | module 5, lesson 1 | `examples/module-5/leak` |
| `module-5/signalctx` | an OS signal turned into a context cancellation | module 5, lesson 4 | `examples/module-5/signalctx` |

The tests in `exercises/` are copies of the reference tests. Where the reference tests reach into unexported fields, the copy leaves those tests out, so your implementation is free to name its fields as it likes.

Back to the [course README](../README.md).
