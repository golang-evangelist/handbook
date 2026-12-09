# Interview — Senior+

> **Level:** senior+
>
> **Time:** about 10–15 minutes
>
> **Material:** [module 1](../../../module-1/README.md) — the limit of a channel inside one process
>
> **Not allowed as the fix:** importing `select`, `WaitGroup`, a mutex, or `errgroup` to change what the channel is. A channel does not become those tools. Stay on channel code.

This level is the boundary. The protocol from the earlier files still holds. It does not grow into a broadcast, a durable queue, cancellation of a goroutine that never receives, or exactly-once delivery.

---

## Contents

- [Where does a channel's guarantee stop?](#where-does-a-channels-guarantee-stop)
- [Why is one channel not a broadcast?](#why-is-one-channel-not-a-broadcast)
- [What does close wake, and what does a send still do?](#what-does-close-wake-and-what-does-a-send-still-do)
- [Why is a buffer not a durable queue?](#why-is-a-buffer-not-a-durable-queue)
- [Why does close fail to cancel a goroutine that never receives?](#why-does-close-fail-to-cancel-a-goroutine-that-never-receives)
- [Why is a second send not exactly-once?](#why-is-a-second-send-not-exactly-once)
- [What happens to the buffer when the process exits?](#what-happens-to-the-buffer-when-the-process-exits)
- [How do three handlers each see every id?](#how-do-three-handlers-each-see-every-id)
- [Why do later tools not rewrite the channel?](#why-do-later-tools-not-rewrite-the-channel)

---

<a id="where-does-a-channels-guarantee-stop"></a>
## Where does a channel's guarantee stop?

A channel copies a value from one goroutine to one receive inside the same process, and a completed send happens-before that receive. `close` ends sends on that channel and wakes receivers. The guarantee stops at the process. It does not cross a network, a restart, or a second process. It does not remember which values a handler has already applied. The earlier levels describe how to use that in-process handoff correctly. This level describes the promises people add that the handoff never made.

---

<a id="why-is-one-channel-not-a-broadcast"></a>
## Why is one channel not a broadcast?

One send completes one receive. Two goroutines ranging the same channel share the queue. Whoever receives first takes the value, and the other waits for a later send. Three handlers on one order channel split the orders among themselves. A handler that must see every id needs a value that was sent for that handler. The channel will not duplicate an element because several goroutines are blocked in receive. Several receivers on one channel still share one queue.

---

<a id="what-does-close-wake-and-what-does-a-send-still-do"></a>
## What does close wake, and what does a send still do?

`close` wakes every receiver waiting on that channel, and a later receive on the closed empty channel also sees the end. That signal carries no element. It says that sends are finished. A send remains one value and one receive, including the last value before the `close`. `TestCloseWakesEveryWaiter` in [`examples/module-1/pipeline`](../../../../examples/module-1/pipeline/) releases three receivers with one `close` on a `chan struct{}` because the information is only the end. Releasing those receivers does not turn `ch <- orderID` into a copy for each handler.

---

<a id="why-is-a-buffer-not-a-durable-queue"></a>
## Why is a buffer not a durable queue?

`make(chan T, n)` stores up to `n` values in the process memory. They sit there until a receive takes them, the process exits, or the senders block because the queue is full. Nothing writes them to disk. Nothing replays them after a crash. A capacity of ten thousand is ten thousand values you chose to retain in RAM, and send ten thousand and one still blocks. Calling the variable a journal does not change the lifetime of the buffer. It is the same `n` from the junior level; only the claims around it got bigger.

---

<a id="why-does-close-fail-to-cancel-a-goroutine-that-never-receives"></a>
## Why does close fail to cancel a goroutine that never receives?

`close` is observed by receivers of that channel. A goroutine that never receives on it does not see the end, so the `close` does not make that goroutine return. A goroutine blocked sending on a different channel is waiting for a receive on that other channel. Closing the data stream it already finished reading does not free that send. Closing the channel it is blocked sending on is not a cancellation either: a send on a closed channel panics. The goroutine returns when its function returns. This module's channel does not become a cancel signal for code that is not receiving it.

---

<a id="why-is-a-second-send-not-exactly-once"></a>
## Why is a second send not exactly-once?

Each successful send is a separate value. Sending the same id again places a second value in the protocol, and some receive will take it. The channel does not look at the id, drop a duplicate, or remember a handler's side effect. `close` records that this process will not send on that channel anymore, and it does not record that an effect happened. Exactly-once is a promise about an effect, often across a retry and a crash, and a channel inside one process does not make that promise. If the owner must not deliver the id twice, the owner must not send it twice.

---

<a id="what-happens-to-the-buffer-when-the-process-exits"></a>
## What happens to the buffer when the process exits?

When `main` returns, the process exits and the buffer disappears with it. Values that were queued and not received are gone. Goroutines blocked on a send or a `range` are abandoned, and their defers do not run if they have not reached them. A buffer that "saved" the burst saved it for this process lifetime only. Restarting the process does not continue the queue from send `n`. There is no reader on the other side of exit. The in-process queue ended because the process ended.

---

<a id="how-do-three-handlers-each-see-every-id"></a>
## How do three handlers each see every id?

The owner allocates one channel per handler and keeps `chan T` for each. For every id, the owner sends that id on each of the three channels. Each handler ranges its own `<-chan T` and therefore sees every id the owner sent there. The owner closes each channel once, after the last id has been sent on it. A buffer on each channel is only the number of ids that may sit in memory before that handler receives. This is three streams. It is still the module 1 rule: one send, one receive, one closer per channel. The cost is honest: the owner sends in sequence, so on unbuffered channels a slow handler delays the sends to the other two. A small buffer per handler absorbs short bursts. Fully independent handlers need the tools of later modules.

---

<a id="why-do-later-tools-not-rewrite-the-channel"></a>
## Why do later tools not rewrite the channel?

A channel does not become a `WaitGroup`, an `errgroup`, a mutex, or `select` by importing them beside it. Those tools do not turn one queue into a broadcast, a durable journal, a cancel for a goroutine that never receives, or exactly-once delivery. The repair for three handlers is the three sends. The repair for a duplicate id is the owner's decision not to send it again. The repair for a goroutine blocked on a send is a receiver for that send, or a design in which that send is not started. The channel stays a channel inside one process.

---

**Lessons:** [08 — Summary and exercises](../../../module-1/08-module-1-summary-and-exercises.md)

**Same level in the other tracks:** [Best practices](../../02-best-practices/module-1/07-senior-plus.md) · [Exercises](../../03-exercises/module-1/07-senior-plus.md) · [Case study](../../04-case-studies/module-1/07-senior-plus.md)

**Levels:** ← [06 Senior](06-senior.md) · [Level map](README.md)
