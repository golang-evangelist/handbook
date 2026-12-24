# Case studies — level map

> **Track:** `extras/04-case-studies`
>
> **Folder:** `module-2` (seniority ladder for course module 2)
>
> **Lesson:** [Module 2 — Coordination](../../../module-2/README.md)
>
> **Format:** one scenario per file. Name the symptom before you read the fix

---

# Contents

- [How to read a case study](#how-to-read-a-case-study)
- [Scenario map](#scenario-map)
- [How this track fits the others](#how-this-track-fits-the-others)
- [Shared rules](#shared-rules)
- [Length and depth](#length-and-depth)

---

Every level is a harder step through `select`, `WaitGroup`, worker pools, pipelines, fan-out, and fan-in. The filename is the seniority. Each file is one module 2 failure: a `select` read as if it were `switch`, a `default` spin, a `WaitGroup` that does not publish a slice, a double close in a pool, a stage that closes its input, a fan-in with no `done`, or a buffer that hides a blocked send.

The lesson is [module 2](../../../module-2/README.md). Name the outcome before the first run: a block, a panic, a leak, a printed value, or `fatal error: all goroutines are asleep - deadlock!`.

---

<a id="how-to-read-a-case-study"></a>
# How to read a case study

1. Read the matching lesson in [module 2](../../../module-2/README.md) before the scenario.
2. Read the reproduction. Close the file and name the outcome yourself.
3. Compare that with "Wrong design" and "Correct design".
4. When you can, run the measurements in your own sandbox. Do not wait with `Sleep`. Do not import `context` to stop the program. Close `done`.

How to run a reproduction:

- Run a reproduction as a plain program: `go run .`, without `-race`. A deadlock then stops at once with `fatal error: all goroutines are asleep - deadlock!` and exit status 2.
- The same deadlock under `-race`, or inside a test, does not print that error. It hangs. A test ends with `panic: test timed out after …`, so run tests with `-timeout 5s`.
- Use `-race` for data races and for goroutines that send on and close the same channel. It reports those even on runs that happen to exit cleanly.
- A panic that depends on timing (several closers, for example) may not show on every run. Run the program a few hundred times and count the outcomes.

---

<a id="scenario-map"></a>
# Scenario map

| File | Level | Scenario |
| --- | --- | --- |
| [01-beginner](01-beginner.md) | beginner | both cases ready; the case written first is treated as the winner |
| [02-junior](02-junior.md) | junior | a `default` spin occupies a P, and the deadlock detector stays quiet |
| [03-junior-to-medior](03-junior-to-medior.md) | junior to intermediate | `Add` inside the goroutine, then `Wait`, then a read of a shared slice |
| [04-medior](04-medior.md) | intermediate | every worker closes `results` |
| [05-medior-to-senior](05-medior-to-senior.md) | intermediate to senior | a stage closes the input it was given |
| [06-senior](06-senior.md) | senior | fan-in whose proxy only does `out <- v` |
| [07-senior-plus](07-senior-plus.md) | senior+ | a huge buffer, a `range` left early, and `Add` after `Wait` already saw zero |

The same levels as questions: [interview module 2](../../01-interview-questions/module-2/README.md).

---

<a id="how-this-track-fits-the-others"></a>
# How this track fits the others

| Track | After the case study |
| --- | --- |
| [Interview](../../01-interview-questions/module-2/README.md) | check that you can explain the cause as a prediction |
| [Best practices](../../02-best-practices/module-2/README.md) | the rules that keep the same incident from happening again |
| [Exercises](../../03-exercises/module-2/README.md) | practice the prediction by hand |

---

<a id="shared-rules"></a>
# Shared rules

- `time.Sleep` is not synchronization.
- `close` does not kill a goroutine, drain a buffer, or set the variable to `nil`. There is one closer.
- Several ready `select` cases are a pseudo-random choice. Source order is not priority.
- `default` is a poll. A tight loop on it keeps a processor busy. A time limit is a timer case, `case <-time.After(d)` (lesson 02), not `default`.
- A nil case never fires. `select{}` blocks forever.
- `Wait` carries no error and does not make a shared slice safe. Errors travel as values on a channel. Lesson 03 names `errgroup` (`golang.org/x/sync`) as the later tool for "the first error wins".
- Fan-out is one value, one receiver. Fan-in stops with `done <-chan struct{}`, and so does every producer that feeds it.
- A huge buffer hides the block. Leaving `range` early blocks the sender. Context is course module 3.

---

<a id="length-and-depth"></a>
# Length and depth

Each scenario is one incident: symptom, reproduction, the wrong design, the right design, what you measure. The files are about 100–160 lines long on purpose. This map stays a short pointer. The depth is in `01` through `07`.

If a scenario seems to need a mutex or `context` to make the repair work, stop. The repair in these files stays inside module 2. A timer case can bound a wait, but it does not repair a leak or replace `done`.
