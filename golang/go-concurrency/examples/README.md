# Examples

Every package here is a runnable check of something a lesson claims. The tests are the specification: when a lesson says "a send on a closed channel panics" or "`Stop` returns true", a test in this folder asserts it. Read a lesson, then read its test.

```sh
go vet ./...
go test -race -count=1 ./...
go test -race -tags racedemo ./examples/module-5/racedemo   # fails on purpose: read the race report
go test -bench . -benchmem -cpu 1,4,8 ./examples/module-5/counters
```

Time-dependent tests run under `testing/synctest`, so they use a fake clock and never sleep. That needs Go 1.25 or later.

Packages are numbered by the module that introduces their contract. Later modules reuse them, and a lesson says so where it does.

| Package | Lesson | What it checks |
|---|---|---|
| `examples/module-1/channels` | 2 to 7 | the channel state table as tests: closed, nil, buffered, blocked senders, directions |
| `examples/module-1/pipeline` | 5 | three stages, each closing only its own output |
| `examples/module-1/closeowner` | 7 | several senders, one owner that closes |
| `examples/module-2/selectpatterns` | 1, 2 | `TrySend`, `TryRecv`, and a priority select where cancellation wins |
| `examples/module-2/waitgroup` | 3 | `WaitGroup.Go`, index writes, a buffered result channel |
| `examples/module-2/workerpool` | 4 | a pool with ordered results |
| `examples/module-2/pipeline` | 5 | a pipeline whose stages stop on `done`; early exit does not leak |
| `examples/module-2/fanout` | 6 | each value goes to exactly one worker |
| `examples/module-2/fanin` | 7 | `Merge(done, ...)`, tested on both sides of the inner select |
| `examples/module-3/sync` | 1 | mutex counter, `Once`, `WaitGroup.Go` (package `counter`) |
| `examples/module-3/fatalerr` | 1, module 5 lesson 3 | fatal errors observed from a child process |
| `examples/module-3/rwcache` | 2 | an `RWMutex` cache, `GetOrSet`, a benchmark against `Mutex` |
| `examples/module-3/oncefn` | 3 | `Once`, `OnceFunc`, `OnceValues` after a failure, and a retrying loader |
| `examples/module-3/timer` | 4 | `Take` with a timer: the `Stop` and `Reset` contract on Go 1.23+ |
| `examples/module-3/ctxcause` | 5 | `WithCancelCause`, `Cause`, `AfterFunc` |
| `examples/module-3/shutdown` | 5, module 5 lesson 4 | cancel the workers, then wait with a deadline |
| `examples/module-3/gomaxprocs` | 7 | `GOMAXPROCS(1)` still interleaves; a scaling benchmark |
| `examples/module-3/ticker` | 5, module 5 lesson 2 | periodic work with a `Ticker` |
| `examples/module-4/publish` | 3 | publication with an atomic flag, enforced to happen once |
| `examples/module-4/cow` | 2 | copy-on-write snapshot with `atomic.Pointer` |
| `examples/module-4/treiber` | 4 | a lock-free stack; ABA-free because nodes are never reused |
| `examples/module-4/pool` | 5 | `errgroup` pool: first error, cancel, no deadlock |
| `examples/module-4/boundedgroup` | 5, 8 | `errgroup.SetLimit` and `TryGo` |
| `examples/module-4/semaphore` | 7 | a channel semaphore that acquires before `go` |
| `examples/module-4/patterns` | 8 | or-done, tee, and the nil-channel merge |
| `examples/module-4/dedupe` | 8 | `singleflight` |
| `examples/module-4/ratelimit` | 8, module 5 lesson 2 | a token bucket |
| `examples/module-4/idempotent` | 12 | an idempotency key |
| `examples/module-4/httpshutdown` | module 5 lesson 4 | graceful HTTP shutdown |
| `examples/module-5/leak` | 1 | a leaky and a fixed generator |
| `examples/module-5/safego` | 3 | a goroutine panic becomes an error |
| `examples/module-5/signalctx` | 4 | a signal as a context |
| `examples/module-5/racedemo` | 5 | a deliberate race behind the `racedemo` build tag |
| `examples/module-5/counters` | 6 | mutex, atomic and channel counters; false sharing |
| `examples/module-5/capstone/fetcher` | 7 | the capstone |

The `exercises/` folder has starter code and the same tests for 30 of these packages. Write your own version there, then compare it with the reference here.
