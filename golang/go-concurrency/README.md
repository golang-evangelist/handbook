# Go Concurrency

This course takes you from goroutines and channels, through coordination and synchronization, to the memory model, atomics, lock-free techniques, profiling, and production architecture.

It is not a catalog of APIs. It is a model of who runs the work, who owns the state, who waits for whom, what establishes happens-before, how work stops, and how you measure that.

The text assumes Go 1.23 or later in the `go` line of `go.mod`, and it notes where Go 1.25 changes the default `GOMAXPROCS`. When behavior depends on a version, that version is stated. Scheduler details outside the specification are a model of the runtime. They are not a contract of the language.

The course follows these sources:

- [Go memory model](https://go.dev/ref/mem)
- [Effective Go — concurrency](https://go.dev/doc/effective_go#concurrency)
- [`sync`](https://pkg.go.dev/sync), [`sync/atomic`](https://pkg.go.dev/sync/atomic), [`context`](https://pkg.go.dev/context)
- [Go 1.22 loop variables](https://go.dev/doc/go1.22)
- [Go 1.23 timers](https://go.dev/doc/go1.23#timer-changes)
- [Go 1.25 container-aware GOMAXPROCS](https://go.dev/blog/container-aware-gomaxprocs)

---

## Four questions for every design

1. **Correctness.** Do ordering and memory visibility follow from synchronization, or from a lucky schedule?
2. **Safety.** Is there a data race, a deadlock, or an access to state outside the agreed protocol?
3. **Liveness.** Does every goroutine that can block have an event that unblocks it, including cancellation and shutdown?
4. **Performance.** Were the concurrency bound, the buffer, and the critical section chosen by measurement, or by habit?

---

## Learning path

```text
Module 1  Fundamentals          goroutine, channel, close
    │
Module 2  Coordination          select, WaitGroup, pool, pipeline, fan-out/in
    │
Module 3  Synchronization       Mutex, RWMutex, Once, timeout, cancel, scheduler
    │
Module 4  Advanced              atomic, memory model, lock-free, architecture
    │
Module 4 / extra                internals, test, profiling, exercises
```

Skipping an earlier module leaves gaps: lock-free code with no memory model behind it, a worker pool that does not understand `close`, a timeout with no cancellation.

---

## File map

Paths are relative to this folder.

```text
README.md
docs/
├── module-1/
│   ├── README.md
│   ├── 01-goroutines.md
│   ├── 02-channels.md
│   ├── 03-unbuffered-channels.md
│   ├── 04-buffered-channels.md
│   ├── 05-channel-directions.md
│   ├── 06-range-over-channels.md
│   ├── 07-close-channel.md
│   └── 08-module-1-summary-and-exercises.md
├── module-2/
│   ├── README.md
│   ├── 01-select.md
│   ├── 02-select-default.md
│   ├── 03-waitgroup.md
│   ├── 04-worker-pools.md
│   ├── 05-pipelines.md
│   ├── 06-fan-out.md
│   ├── 07-fan-in.md
│   └── 08-module-2-summary-and-exercises.md
├── module-3/
│   ├── README.md
│   ├── 01-mutex.md
│   ├── 02-rwmutex.md
│   ├── 03-once.md
│   ├── 04-timeouts.md
│   ├── 05-cancellation.md
│   ├── 06-go-scheduler.md
│   ├── 07-gomaxprocs.md
│   ├── 08-parallelism-vs-concurrency.md
│   └── 09-module-3-summary-and-exercises.md
├── module-4/
│   ├── README.md
│   ├── 01-sync-atomic.md
│   ├── 02-atomic-operations-patterns.md
│   ├── 03-go-memory-model.md
│   ├── 04-lock-free-programming.md
│   ├── 05-worker-pools.md
│   ├── 06-pipelines.md
│   ├── 07-semaphore-pattern.md
│   ├── 08-concurrency-patterns.md
│   ├── 09-concurrency-anti-patterns.md
│   ├── 10-performance-and-profiling.md
│   ├── 11-advanced-concurrency-architecture.md
│   ├── 12-distributed-concurrency.md
│   ├── 13-mastering-go-concurrency.md
│   └── extra/
│       ├── 01-go-memory-model.md
│       ├── 02-atomic-operations-patterns.md
│       ├── 03-data-races-deep-dive.md
│       ├── 04-lock-free-programming.md
│       ├── 05-channels-internals.md
│       ├── 06-advanced-channel-patterns.md
│       ├── 07-context-advanced-patterns.md
│       ├── 08-concurrency-performance-tuning.md
│       ├── 09-profiling-concurrent-applications.md
│       ├── 10-concurrency-testing-strategies.md
│       ├── 11-concurrency-exercises.md
│       ├── 12-go-scheduler-internals.md
│       └── 13-common-concurrency-mistakes.md
└── extras/
    ├── 01-interview-questions/
    │   ├── module-1/
    │   ├── module-2/
    │   ├── module-3/
    │   └── module-4/
    ├── 02-best-practices/
    │   ├── module-1/
    │   ├── module-2/
    │   ├── module-3/
    │   └── module-4/
    ├── 03-exercises/
    │   ├── module-1/
    │   ├── module-2/
    │   ├── module-3/
    │   └── module-4/
    └── 04-case-studies/
        ├── module-1/
        ├── module-2/
        ├── module-3/
        └── module-4/
```

Interview questions, best practices, exercises, and case studies each have `module-1` through `module-4`. That folder practices the course module of the same number. Inside it, `01-beginner.md` through `07-senior-plus.md` are a seniority ladder over that module's topics, from the easiest cut to the hardest. A beginner file in `module-4` is the easiest atomic, not a channel lesson. The role of each folder and of each file is [docs/extras/README.md](docs/extras/README.md).

---

## Choosing a mechanism

| Problem | Mechanism |
| --- | --- |
| Handing off ownership of a value | channel |
| A rendezvous, or a completion signal | unbuffered channel or `close` |
| A bounded queue | a buffered channel whose capacity is part of the design |
| Waiting for a group of goroutines | `sync.WaitGroup` |
| Several channel events | `select` |
| Shared mutable state, one access at a time | `sync.Mutex` |
| Many reads, rare writes, and a gain you have measured | `sync.RWMutex` |
| Initialization exactly once | `sync.Once` |
| A single counter or flag | `sync/atomic` |
| Waiting together, and taking the first error | `golang.org/x/sync/errgroup` |
| A bound of N concurrent operations, with no job queue | a semaphore (a channel, or `golang.org/x/sync/semaphore`) |
| A deadline and cancellation down the call chain | `context.Context` |
| Waiting for a condition on protected state | `sync.Cond`, or a redesign around a channel |

`sync.Cond`, `sync.Map`, and `sync.Pool` have no lessons of their own in the core of the course. They are rarely the right choice. They come up only where they change the decision: `Cond` among the advanced patterns, `Map` and `Pool` in the mistakes and the performance material.

---

## Runnable code

The lessons name the contract. The module under this folder is what has to pass:

```text
go test ./...
go vet ./...
```

`go test -race ./...` is the check that matters, and CI runs it. On a machine without cgo, `go test ./...` still runs the same tests. The packages:

| Package | What it locks in |
| --- | --- |
| `examples/module-1/pipeline` | generate, close, double, zero is data, one close wakes every waiter |
| `examples/module-2/fanin` | merge stops when `done` is closed |
| `examples/module-3/sync` | mutex counter, `Once` does not retry after panic, `WaitGroup.Go` |
| `examples/module-3/timer` | `NewTimer` without a drain, under `testing/synctest` |
| `examples/module-3/shutdown` | cancel, then wait, with a deadline |
| `examples/module-4/pool` | errgroup pool does not deadlock on the first error |
| `examples/module-4/publish` | `Store`/`Load` publication is not a data race |

`WaitGroup.Go` and `testing/synctest` need Go 1.25, which is the `go` line in `go.mod`.

---

## What this course deliberately does not do

- It does not claim that more goroutines are faster.
- It does not use `time.Sleep` as synchronization.
- It does not treat the scheduler's exact run order as a language guarantee.
- It does not treat an in-process channel as network message delivery.
- It does not teach a lock-free structure before the memory model.

Start with [Module 1](docs/module-1/README.md).
