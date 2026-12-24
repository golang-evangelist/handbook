# Exercises

Starter code and tests for 8 exercises from the Module 1 and Module 2 lessons. Each package has a stub with the exported API and a `panic("TODO")` body, and the same tests as the reference package in `examples/`. Your job is to make the tests pass.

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

The tests in `exercises/` are copies of the reference tests. Where the reference tests reach into unexported fields, the copy leaves those tests out, so your implementation is free to name its fields as it likes.

Back to the [course README](../README.md).
