# Examples

Every package here is a runnable check of something a lesson claims. The tests are the specification: when a lesson says "a send on a closed channel panics" or "a blocked sender panics when the channel is closed", a test in this folder asserts it. Read a lesson, then read its test.

```sh
go vet ./...
go test -race -count=1 ./...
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

The `exercises/` folder has starter code and the same tests for 8 of these packages. Write your own version there, then compare it with the reference here.
