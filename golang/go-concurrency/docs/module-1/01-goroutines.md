# Goroutines

> **Module:** 1 — Fundamentals
>
> **Lesson:** 1/8
>
> **File:** `docs/module-1/01-goroutines.md`

---

# Contents

- [What are goroutines?](#what-are-goroutines)
- [Why were they introduced?](#why-were-they-introduced)
- [Thread vs goroutine](#thread-vs-goroutine)
- [How the `go` statement works](#how-the-go-statement-works)
- [How the Go runtime runs goroutines](#how-the-go-runtime-runs-goroutines)
- [Goroutine lifecycle](#goroutine-lifecycle)
- [The goroutine stack](#the-goroutine-stack)
- [Creating your first goroutine](#creating-your-first-goroutine)
- [Anonymous goroutines](#anonymous-goroutines)
- [Passing arguments](#passing-arguments)
- [Return values](#return-values)
- [Goroutines and `main()`](#goroutines-and-main)
- [Common mistakes](#common-mistakes)
- [Best practices](#best-practices)
- [Summary](#summary)
- [Questions](#questions)
- [Practical exercises](#practical-exercises)

---

# Lesson goal

After this lesson you can explain what a goroutine is, how it is created, who runs it, and how it differs from an OS thread. You can say what `go` does and what it does not do, walk through the lifecycle, and say what the stack is for. You can write a named goroutine and an anonymous one, pass arguments, explain why there is no return value, and say what happens when `main` finishes first.

You can also spot five beginner mistakes: a program that exits too early, an order you only assumed, an unbounded number of goroutines, `time.Sleep` used as synchronization, and a variable shared through a closure or a pointer.

This lesson deliberately leaves out channels, `WaitGroup`, and `context`. It names them only as the places where a wait will later be written correctly.

---

<a id="what-are-goroutines"></a>
# What are goroutines?

A goroutine is a unit of execution that the Go runtime creates and schedules. The body is an ordinary function. The difference from an ordinary call is that the caller does not wait for that function to return.

An ordinary call:

```text
main
  │
  ▼
hello()          main waits here until hello returns
  │
  ▼
return to main
```

The same call, started as a goroutine:

```text
main
  │
  ├──────────────► hello()     runs concurrently
  │
  ▼
main continues immediately
```

"Concurrently" here means both pieces of work are in progress. It does not mean they execute at the same instant on two cores. That is parallelism, and it depends on `GOMAXPROCS` and on whether both goroutines are actually ready to run. Module 3 separates the two. Here it is enough that `go` changes the shape of the program: more than one piece of work may be started, and the caller moves on.

A goroutine is not a process, not a thread you open through the operating system, and not a separate program. It shares the process address space with every other goroutine. That is why shared memory becomes a real problem later. The `go` keyword does not solve it.

---

<a id="why-were-they-introduced"></a>
# Why were they introduced?

A server program often has many jobs that are waiting: on the network, on disk, on another service, on a timer. The classic approach is one operating-system thread per job.

A thread has a cost you pay even while the job is only waiting:

- creating a thread is a system call, slower than putting an object on a runtime queue;
- a thread usually reserves a large stack up front (1 MiB by default on Windows, typically 8 MiB of address space on Linux), even though the function uses little of it;
- the operating system schedules the thread, and you pay for the preemption and the context switch;
- a process can have far fewer threads than the number of requests a server wants to keep open.

You describe the job as a function. The runtime keeps a large number of those jobs on a smaller number of threads. A goroutine is that description. While one goroutine waits on the network, the runtime runs another, on the same thread, that has CPU work ready.

A common misreading is: "a goroutine is almost free, so start one whenever you can." Creating one is cheaper than creating a thread. It is not free. Every goroutine has a stack, a record in the scheduler, and whatever the function holds onto: pointers, a buffer, a connection. Thousands of goroutines blocked in I/O are why the model exists. A million goroutines that are all computing, or that you have no way to stop, spend memory and scheduling time for nothing.

---

<a id="thread-vs-goroutine"></a>
# Thread vs goroutine

| | OS thread | Goroutine |
| --- | --- | --- |
| Who creates it | the operating system | the Go runtime, at `go f()` |
| Who schedules it | the OS scheduler | the Go scheduler, on top of threads |
| Initial stack | large, usually reserved up front and fixed | small, and it grows if the call chain needs more |
| Typical count in a process | tens to the low thousands, and then it gets expensive | thousands, and tens of thousands, are ordinary when the work is waiting on I/O |
| Blocking on I/O | the thread is occupied by that wait | on network I/O the goroutine parks and the thread runs other goroutines; a blocking system call (file I/O, for example) holds its thread, and the runtime moves the other goroutines to another thread |
| Identity the program sees | an OS thread ID | `go` returns no handle, and the language has no goroutine ID you can use as an API |

"Fewer threads, more goroutines" is not a 1:1 mapping, and this lesson does not give you a formula for the ratio. The runtime may use more threads than there are logical processors, because a blocking system call holds a thread while other Go code still needs to run. The precise model (G, M, P) belongs to the scheduler lesson in module 3. The conclusion here: `go f()` does not mean "create a thread".

The language does not define a maximum number of goroutines. The practical limit is memory, the work they do, and whether they ever finish. Real servers do run hundreds of thousands of goroutines, most of them asleep on the network. The same number, spinning in a tight CPU loop, does not speed the program up. You still have only as many cores as `GOMAXPROCS` allows. Since Go 1.25 its default also respects a container's CPU limit.

---

<a id="how-the-go-statement-works"></a>
# How the `go` statement works

The syntax is a function call with the prefix `go`:

```go
go someFunction()
go someFunction(arg)
go obj.Method()
```

`go` is a statement, not an expression. This does not compile:

```go
result := go calculate()
```

The call is prepared the same way as an ordinary call. The arguments are evaluated immediately, in the goroutine that wrote `go`. The function value is evaluated there too: in `go obj.Method()`, a value receiver `obj` is copied at the `go` line. Only the function body runs in the new goroutine, and only once the scheduler places it on a thread. The caller does not wait for that moment. It continues with the next line at once.

Consequences:

- each argument is a copy of the value at the `go` statement, not a live view of the caller's variable, unless you pass a pointer, a map, or a slice header that still refers to the same array;
- `go` does not wait for the body to finish;
- `go` returns nothing, not even an error: the caller never learns whether the body ran, and an unrecovered panic in the body crashes the whole program;
- `go A(); go B()` does not mean A enters its body before B.

The keyword changes only who is allowed to continue. It adds no wait, no channel, and no lock.

---

<a id="how-the-go-runtime-runs-goroutines"></a>
# How the Go runtime runs goroutines

When `go work()` executes:

1. The runtime allocates a goroutine.
2. It gives that goroutine an initial stack and places the call to `work` on it, with the arguments already evaluated.
3. It puts the goroutine on the scheduler queue as runnable. It is not yet running on a CPU.
4. Later, the scheduler picks a runnable goroutine and binds it to a thread that is allowed to execute Go code.
5. The thread runs the body until the goroutine returns, blocks, or is preempted so another goroutine can run.

```text
go work()
    │
    ▼
runtime creates G and a stack
    │
    ▼
scheduler (runnable queue)
    │
    ▼
OS thread currently executing Go code
    │
    ▼
CPU
```

You do not choose the thread, and you do not choose the moment. `runtime.Gosched` only asks the scheduler to let other runnable goroutines run. It is not a wait for something to finish, and it is not an ordering. If the program "works" only after you add `Gosched` or `Sleep`, the real wait is missing. These lessons have not introduced it yet.

Asynchronous preemption, added in Go 1.14, may interrupt a long loop that contains no function call, so that one goroutine does not hold the processor forever. The exact moment is not part of the language. Do not write code that is correct only because "the scheduler will preempt it".

---

<a id="goroutine-lifecycle"></a>
# Goroutine lifecycle

```text
created
    │
    ▼
runnable ─────────────────────────┐
    │                              │
    ▼                              │
running                            │
    │                              │
    ├── blocked (channel, lock, I/O, sleep)
    │         │                    │
    │         └────────────────────┘  runnable again when the condition passes
    │
    ▼
done (the function returned, or called runtime.Goexit)
```

A panic is not a way to finish one goroutine. If no deferred call in that goroutine recovers it, the whole program terminates, `main` included, with `panic: ...` and exit status 2. The code that wrote `go` cannot catch it: `recover` works only in a deferred call inside the goroutine that panicked.

Blocking does not burn CPU. A goroutine waiting on a channel, or on the network, is parked, and the scheduler runs something else that is runnable. A goroutine spinning with no wait (`for { }`, or `for { select { default: } }`) stays runnable the whole time and keeps a processor busy.

The runtime moves a goroutine from one state to the next. From your code you can see only three things: the function is running, it is waiting for something you told it to wait for, or it has returned. If it waits for an event that never comes, it stays in the process until the process dies. That is a leak. This lesson has no channel yet, but the same shape is already here. A goroutine that should have done some work, while `main` returns before it runs, does not leak into a live process: the process has exited. Once `main` stays alive, as it does in a server, a goroutine with no end stays alive with it.

The language has no goroutine ID you can put in an API. `runtime.Stack` and profiles are for diagnosis, not for stopping a goroutine. Go has no `kill` for another goroutine. It stops when its function returns, or when it calls `runtime.Goexit`.

---

<a id="the-goroutine-stack"></a>
# The goroutine stack

A thread usually reserves a large stack in one step, so a deep call does not overwrite neighboring memory. Most functions never touch that space. A goroutine starts on a small stack, and the runtime grows it when the call chain no longer fits.

Since Go 1.4 the minimum initial stack is 2 KiB. Since Go 1.19 the runtime may start new goroutines on a larger stack, based on the average stack use it has observed. Growth works by allocating a larger block, usually twice the size (2, 4, 8, 16, …), and copying the stack onto it. The garbage collector can shrink it again. That is a description of the runtime, not a guarantee in the specification. A later release may change the initial size and the growth step. Do not size a server with the formula "number of goroutines times 2 KiB" and treat the result as a contract. The real stack is as large as the calls require, plus the other objects on the heap.

Why this matters when you design:

- thousands of goroutines in a shallow function, waiting on I/O, cost far less than thousands of threads;
- a goroutine that keeps a large array on its stack, or that recurses deeply, grows the way any stack grows;
- a goroutine that never returns holds its stack until the process ends.

The stack is not an isolation boundary. A pointer passed to another goroutine still refers to the same object on the heap. A small stack does not make shared memory safe.

---

<a id="creating-your-first-goroutine"></a>
# Creating your first goroutine

```go
package main

import "fmt"

func hello() {
	fmt.Println("Hello from Goroutine!")
}

func main() {
	go hello()
	fmt.Println("Hello from main!")
}
```

`main` is itself a goroutine. It starts `hello` and immediately prints its own line. What you will see:

- often only `Hello from main!`, because `main` returns and the process exits before the scheduler runs `hello`;
- sometimes both lines, if `hello` prints before the exit;
- when both lines appear, their order is not a contract.

Step by step, in the run where only main is visible:

```text
main starts
    │
    ▼
go hello()     hello has only been queued
    │
    ▼
fmt.Println    "Hello from main!"
    │
    ▼
main returns
    │
    ▼
process exits  hello no longer has a process to run in
```

The two goroutines are not two columns that are guaranteed to run side by side:

```text
main:   start ── go hello() ── println ── return ── process dead
hello:            queued .............. never got a CPU
```

Temporarily, so the example can show the line from `hello` at all, you can hold `main` open:

```go
package main

import (
	"fmt"
	"time"
)

func hello() {
	fmt.Println("Hello from Goroutine!")
}

func main() {
	go hello()
	time.Sleep(time.Second)
	fmt.Println("Program finished.")
}
```

`Sleep` here only postpones process exit so the demonstration has time to happen. It does not prove that `hello` finished. If `hello` takes longer than a second, `main` still returns in the middle of it. If `hello` takes less, the second was wasted. In production you wait for an event: a channel (module 1) or a `WaitGroup` (module 2). A `context` (module 3) is how you tell a goroutine to stop. It is not a wait for it to finish. Until that lesson, a `Sleep` in an example has to be labeled as a demonstration. It is not a pattern.

---

<a id="anonymous-goroutines"></a>
# Anonymous goroutines

A function does not need a name. `go` accepts a call, including a call of a function literal.

```go
package main

import "fmt"

func main() {
	go func() {
		fmt.Println("Anonymous Goroutine")
	}()

	fmt.Println("Main")
}
```

The two pairs of parentheses do different jobs:

```go
go func() {
	fmt.Println("Anonymous Goroutine")
}()
```

`func() { ... }` builds a function value. The `()` immediately after it calls that value. Without the call, `go` has nothing to start: `go` precedes a call, not a declaration. A missing `()` is a compiler error. It is not a goroutine that runs silently.

An anonymous goroutine can see variables from the enclosing block. That is a closure. Since Go 1.22, each iteration of a `for` loop has its own variable, so `go func() { fmt.Println(i) }()` inside the loop sees the `i` of that iteration when the module is on `go 1.22` or later. On `go 1.21` and earlier, every goroutine sees the same variable, and often the value it has after the loop ends. Passing the value as an argument still makes a copy, on every language version. The next section shows that.

The same end-of-process problem applies here. `fmt.Println("Main")` may be the last thing you see.

---

<a id="passing-arguments"></a>
# Passing arguments

Arguments of the call after `go` are evaluated immediately and passed under the ordinary Go rules. A number, a string, and a struct are copied. A pointer is copied as an address, and the object remains a single object.

A named function:

```go
package main

import (
	"fmt"
	"time"
)

func greet(name string) {
	fmt.Println("Hello,", name)
}

func main() {
	go greet("Marko")
	time.Sleep(time.Second) // only so the process stays alive long enough to print
}
```

An anonymous function with a parameter does the same thing:

```go
go func(name string) {
	fmt.Println("Hello,", name)
}("Marko")
```

`"Marko"` is stored in the parameter `name` before the body starts. Even if the caller, after the `go`, overwrites the local variable the argument came from, `name` inside the goroutine is already a copy.

In the next comparison, one branch depends on the `go` line in `go.mod`, and the other behaves the same on every version:

```go
for i := 0; i < 3; i++ {
	go func() {
		fmt.Println("closure", i)
	}()

	go func(n int) {
		fmt.Println("arg", n)
	}(i)
}
```

The branch that takes `n` always prints the value of `i` at the moment of that call. The branch that reads `i` from the enclosing scope depends on the language version in `go.mod`. On `go 1.21` and earlier, the closure branch is also a data race: the goroutine reads `i` while the loop keeps incrementing it, and `-race` reports it. It often prints `closure 3` three times, a value no iteration had. In new code, still pass an argument when you mean "this iteration". The intent is visible in the signature, and you do not have to remember what Go 1.22 changed.

A pointer is not a copy of the object:

```go
type User struct{ Name string }

u := User{Name: "Ana"}
go func(p *User) {
	fmt.Println(p.Name)
}(&u)
u.Name = "Eva" // data race: the goroutine may be reading p.Name right now
```

Both goroutines see the same `User`, and this snippet is itself a data race: `main` writes `u.Name` while the goroutine may be reading it, and nothing orders the two. `go run -race` reports it. Without `-race` you cannot rely on either name, and you often see nothing at all, because `main` returns first. A string is two machine words, so the memory model does not even promise that a racing read sees one of the two values. Do not write this. The lesson stops at the fact: a value argument copies, and a pointer shares the object. Sharing without synchronization is a data race as soon as one side writes and the other reads. The goroutine stack does not fix that. The safe version hands the pointer over and stops touching the object, which is what [Channels](02-channels.md) shows.

The `Sleep` in the `greet` example is there only so the demo can print. It does not pass `name`.

---

<a id="return-values"></a>
# Return values

A function can `return` a value. The goroutine has nobody to give that value to, because the caller did not wait for the call.

```go
func calculate() int { return 42 }

func main() {
	// result := go calculate() // this syntax does not exist
	go calculate()              // 42 is discarded
}
```

The reason is not style. The result may not exist at the moment `main` wants to read it, and it may exist only after `main` has already moved on. The language does not invent a wait you did not write.

Later lessons add ways to get a result back. Do not mix them up:

| Need | Mechanism | Where |
| --- | --- | --- |
| Pass a value to another goroutine | channel | the rest of module 1 |
| Wait until N functions finish, with no value to collect | `sync.WaitGroup` (with `wg.Go` since Go 1.25) | module 2 |
| Return the first error and stop the rest | `errgroup` | module 4 |
| Tell them to stop | `context` | module 3 |
| One shared variable | mutex or atomic | modules 3 and 4 |

Writing a package-level variable from the goroutine and then reading it in `main` does not replace a return value. With no synchronization, that is a data race. The Go memory model does not promise which value `main` sees. For an `int` it is either 0 or the value written, but nothing tells you which, and the race detector stops the program. For larger values, such as a string or an interface, a racing read can even see a mix of two writes. A race is a bug even when the output looks right. Until your code has a channel, a goroutine in this lesson should do only work whose result you do not read back. A demo may use `Sleep` if you label it as a demo.

---

<a id="goroutines-and-main"></a>
# Goroutines and `main()`

`main` is the goroutine the process starts on. When that function returns, the process exits. The other goroutines do not keep running as a separate program, and a `defer` they have not reached does not get a chance to run. The operating system tears the process down.

```go
func main() {
	go func() {
		time.Sleep(time.Hour)
		fmt.Println("never")
	}()
}
```

`never` is not printed. There is no deadlock message, because `main` did not block. It returned. The runtime reports a deadlock only when no goroutine can ever run again, `main` included. A goroutine sleeping in `time.Sleep`, or waiting on the network, still counts as alive. That is a different failure. It can show up when a channel has no partner, as the next lesson shows, but it can also come late, or never.

For a server, the consequence is direct. `http.Server.ListenAndServe`, or a wait for a signal, has to hold `main` — or hold a goroutine that `main` itself waits for — for as long as the process should live. The pattern `go server()` followed by the end of `main` shuts the server down immediately. A `Sleep` at the end of `main` only postpones shutdown by a fixed amount of time.

Several goroutines still have no defined order while `main` is alive:

```go
go A()
go B()
go C()
```

A, B, and C may enter their bodies in any order. They may interleave. One of them may not start before the process ends. If the order must be A and then B, write a wait. The order of the `go` lines does not establish it.

---

<a id="common-mistakes"></a>
# Common mistakes

## 1. The program ends before the goroutine

You write `go f()` and then let `main` return, while expecting `f` to have run. Sometimes it does run, so the example looks correct. That is the schedule. It is not a test.

At this point in the course, the fix is to know that the process dies with `main`. As soon as you have a channel, the fix is that `main` receives a signal `f` sends at the end. `WaitGroup` is the same contract for more than one goroutine.

## 2. An assumed order

`go A(); go B()`, followed by code that is correct only if A ran first. The scheduler does not promise that in the specification. The fix: do not read another goroutine's writes until a synchronization event says those writes are done.

## 3. Too many goroutines

`for _, job := range jobs { go handle(job) }` starts one goroutine per item. A short list in a demo gets away with that. When the input grows with the request, memory grows with it, and so does whatever sits downstream: a database, an API. More goroutines are not faster. A bound, meaning a fixed number of workers, is module 2. You can already see the mistake here. The number of `go` statements must not equal the size of an input you do not control.

## 4. `time.Sleep` as synchronization

```go
func work() {
	time.Sleep(1500 * time.Millisecond) // stands in for real work
	fmt.Println("work done")
}

func main() {
	go work()
	time.Sleep(time.Second) // "enough"
	fmt.Println("main exits")
}
```

`work done` never appears: `main` returns after one second, in the middle of the work. A second is "usually" enough on your machine. On a slower machine it is not. On a fast machine it only spends time. It does not order writes. In a test it produces a slow, flaky pass. It is acceptable only in an isolated example whose purpose is to keep the process from exiting before a print, and only with a sentence that says this is not how you wait for a goroutine. The fix is to wait for the event, not for a longer time. [Channels](02-channels.md) shows it with `<-done`.

## 5. Sharing a variable through a closure or a pointer

The failure is not always "the program exited". Two goroutines write the same `int`, or the same map. A map can crash the process with `fatal error: concurrent map writes`, which `recover` cannot catch. A plain `int` can pass the test and still be a data race. `-race`, on a test that actually performs that access, reports it. A `Sleep` between the writes is not the fix.

---

<a id="best-practices"></a>
# Best practices

- Start a goroutine when other work can proceed while this one waits, or when the work is independent and you know how long it should live.
- Do not start one for a short calculation that `main` needs immediately.
- Do not assume an order.
- Pass the iteration value as an argument. Do not rely on remembering which `go` line in `go.mod` changes how closures capture variables.
- Do not read a result through a shared variable. Wait on a channel or a `WaitGroup` when those lessons arrive.
- Do not put `Sleep` in production code and call it a barrier.
- Every goroutine needs a sentence that says how it stops. In this lesson the only stop signal is process exit, and it stops everything. Once you are writing a server, that is no longer enough.
- Keep the body of a goroutine on one job. If the body accepts requests, loops forever, and shuts the process down, you do not have a lifecycle yet. You have a `go` statement.

---

<a id="summary"></a>
# Summary

- A goroutine is a function the runtime runs concurrently with its caller.
- Goroutines exist so that a large number of waits does not require a large number of OS threads.
- A goroutine is not a thread: the initial stack is smaller, the scheduler is different, and the count that makes sense is different.
- `go f(x)` evaluates `x` immediately, queues the body, and does not wait for it. The statement is not an expression, and it has no return value.
- The runtime creates the goroutine, gives it a stack, and leaves the scheduler to decide when a thread will run it.
- The lifecycle is runnable, running, blocked, runnable again, and finished. There is no `kill`. An unrecovered panic in any goroutine ends the whole program.
- The initial stack is small (at least 2 KiB since Go 1.4, adaptive since Go 1.19) and it grows. The size is not part of the language specification.
- An anonymous goroutine is written `go func() { ... }()`, with the call `()` at the end.
- When `main` returns, the process exits, including goroutines that have not yet been given a CPU.
- The order of several `go` statements is not a contract. `Sleep` is not synchronization.

---

<a id="questions"></a>
# Questions

1. What is a goroutine, in one sentence that mentions both the function and the runtime?
2. How does it differ from an OS thread in who creates it, who schedules it, and what stack it starts with?
3. What exactly does `go` do, and what does it not do?
4. Why does the body sometimes never run, even though the `go` statement already executed?
5. Who decides when the body gets a CPU?
6. Draw the lifecycle, and say what blocking means for the CPU.
7. Why is "2 KB, then 4, then 8" not a size you can build program correctness on?
8. Why does `result := go f()` not exist?
9. What happens to a pointer passed into a goroutine if the caller then mutates the object?
10. How does the return from `main` differ from a deadlock in which every goroutine is asleep?
11. Give three reasons `time.Sleep` is not a way to wait for a goroutine.
12. As of which Go release is the loop variable no longer a single shared variable, and why does passing an argument still matter?

---

<a id="practical-exercises"></a>
# Practical exercises

Run each program more than once. Where the exercise says the order is not a contract, record at least two different outputs, or record that a second output never appeared and why that, too, is a result.

## Easy

1. Start one named goroutine that prints a message. Watch whether the message appears at all.
2. Start two goroutines that print different text. Do not expect a fixed order.
3. Pass a name into an anonymous goroutine as an argument. Do not close over a variable in `main` and then change that variable after the `go`.
4. Write `printNumbers` so that it prints 1, 2, and 3, and start it with `go`. Explain which of those three numbers can fail to appear.
5. Run the same program ten times and write down the set of outputs.

## Medium

6. Start 10 goroutines. Each receives its own index as an argument and prints it. Check that both 0 and 9 appeared, not only the last value, and say which language version would break the version that passes no argument.
7. Write a function that sleeps for 100 ms and then prints a name. Start three of them, sleeping 100 ms, 200 ms, and 50 ms. Explain why an output sorted by duration is not a contract, even when you often see that order.
8. Remove every `Sleep` from `main`. Explain the output. Put one `Sleep` back into `main`, and write a comment that says why it is only a demo.
9. Have a goroutine write a local `int` through a pointer, while `main` changes the same `int` with no wait between them. Predict what `-race` reports, then run it. `-race` reports only races that actually happen during the run, so if you see no report, check whether the goroutine ran at all. Do not "fix" it with `Sleep`.
10. Write a `main` that starts a goroutine with `Sleep(time.Hour)` and returns immediately. Confirm that an hour does not elapse.

## Challenge

11. Start 100 goroutines, passing an identifier as an argument. Measure how long the single `Sleep` in `main` has to last before all 100 lines show up on your machine. Then give the goroutine more work (a loop is enough) and show that the same `Sleep` is no longer enough. In a comment, name the mechanism from the later lessons that replaces that `Sleep`: a wait for an event, not a longer sleep.
12. For each mistake in Common mistakes, write one sentence naming the symptom you see in the output or under `-race`, and the symptom you do not see when the program only "sometimes passes".

---

Check, after lesson 2: start one goroutine that sends a value, and receive it in `main`. Do not use `Sleep`. A goroutine that only prints can still be running when `main` returns, and then you see nothing.

Next lesson: [Channels](02-channels.md). It shows how two goroutines exchange a value so the caller actually waits, with no `Sleep`.
