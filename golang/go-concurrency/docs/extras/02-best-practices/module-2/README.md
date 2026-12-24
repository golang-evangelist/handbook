# Best practices — level map

> **Track:** `extras/02-best-practices`
>
> **Folder:** `module-2` (seniority ladder for course module 2)
>
> **Lesson:** [Module 2 — Coordination](../../../module-2/README.md)
>
> **Shape of each rule:** the rule, why it holds, a wrong snippet, a correct snippet

---

# Contents

- [How to use this track](#how-to-use-this-track)
- [Level map](#level-map)
- [How it lines up with the interview track](#how-it-lines-up-with-the-interview-track)
- [What to check after a change](#what-to-check-after-a-change)
- [Fixes that do not fix anything](#fixes-that-do-not-fix-anything)

---

Every level is a harder step through `select`, `WaitGroup`, worker pools, pipelines, fan-out, and fan-in. The filename is the seniority over those tools. Beginner is the easiest `select`, with no `default` yet. Senior+ stays inside module 2: backpressure, a leak when the consumer leaves early, and a `Wait` that already observed zero.

The lesson is [module 2](../../../module-2/README.md). Each rule shows the snippet that blocks, panics, leaks, or races, and the snippet that does not. `time.Sleep` is not synchronization. `close` does not kill a goroutine. There is one closer per channel.

---

<a id="how-to-use-this-track"></a>
# How to use this track

1. Open the level that matches the topic you are practicing. Read that lesson in [module 2](../../../module-2/README.md) first.
2. For each rule, predict the wrong snippet before you compare it with the correct one.
3. Replace the wrong shape in your code. Run `go test -race` when goroutines share state or a channel has a lifetime you just changed.
4. Keep the fix inside the level. A blocking `select` is the wait. `done <-chan struct{}` is the stop. Context is course module 3.

---

<a id="level-map"></a>
# Level map

| File | Level | Cut of module 2 |
| --- | --- | --- |
| [01-beginner](01-beginner.md) | beginner | `select` waits, one case runs, source order is not priority, no `default` |
| [02-junior](02-junior.md) | junior | `default` is a poll, a tight loop occupies a P, a nil case never fires, `select{}` blocks forever |
| [03-junior-to-medior](03-junior-to-medior.md) | junior to intermediate | `Add` before `go`, `defer Done`, `Wait` carries nothing, `WaitGroup.Go` re-panics without `Done` |
| [04-medior](04-medior.md) | intermediate | pool of N, producer closes `jobs`, one closer closes `results` |
| [05-medior-to-senior](05-medior-to-senior.md) | intermediate to senior | a stage closes only its own output, uses directional types, starts its goroutine and returns, stops on `done`, and sends failures as values |
| [06-senior](06-senior.md) | senior | fan-out is one value to one receiver; `Merge(done, inputs)` |
| [07-senior-plus](07-senior-plus.md) | senior+ | a huge buffer, an early `range` exit, `Add` after a finished `Wait` |

The same map, as questions: [interview module 2](../../01-interview-questions/module-2/README.md).

---

<a id="how-it-lines-up-with-the-interview-track"></a>
# How it lines up with the interview track

The interview track checks that you can say what the program does. Best practices checks that the snippet matches that prediction. The other two tracks are the [exercises](../../03-exercises/module-2/README.md) and the [case studies](../../04-case-studies/module-2/README.md).

In a code review, open the file for the author's level. Keep one pull request to one topic of module 2, unless the change deliberately moves from a pool to a pipeline or from fan-in to a stop.

---

<a id="what-to-check-after-a-change"></a>
# What to check after a change

- You can point at the line that blocks, panics, or returns, and you wrote that down before the run.
- `-race` is clean on the tests that share a slice or synchronize on a channel.
- The program stops. A `range` ends because its channel was closed by the one owner.
- The goroutine count returns to baseline after the scenario ends. A proxy blocked on `out <- v` is a leak when the process stays up.
- A tight `default` loop is gone. That loop spins on a processor; a blocking `select` parks.

---

<a id="fixes-that-do-not-fix-anything"></a>
# Fixes that do not fix anything

| "Fix" | Why it changes nothing |
| --- | --- |
| A longer `Sleep` | still the clock, not an event |
| Moving a `case` to the top of `select` | several ready cases stay pseudo-random |
| `cap = 1_000_000` | the queue moves into RAM; the send after a full buffer still blocks |
| `close` in every worker | panic: close of closed channel |
| `default` in the wait loop | the goroutine stays runnable and spins on a processor |
| `default` as a timeout | `default` does not wait at all; a time limit is a timer case, `case <-time.After(d)` (lesson 02) |
| `import errgroup` | lesson 03 names it for "first error wins"; this track keeps errors as values on a channel, and `Wait` still carries no error |
| `context.WithCancel` as the required stop | course module 3; this module closes `done` |
