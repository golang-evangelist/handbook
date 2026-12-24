package channels

import (
	"sync/atomic"
	"testing"
	"testing/synctest"
)

// mustPanic runs f and requires a runtime panic with exactly this message.
func mustPanic(t *testing.T, want string, f func()) {
	t.Helper()
	defer func() {
		r := recover()
		err, ok := r.(error)
		if !ok || err.Error() != want {
			t.Fatalf("panic = %v, want %q", r, want)
		}
	}()
	f()
}

func TestReceiveFromClosedChannel(t *testing.T) {
	ch := make(chan int)
	close(ch)
	v, ok := <-ch
	if v != 0 || ok {
		t.Fatalf("receive on a closed channel = %d, %v, want 0, false", v, ok)
	}
}

func TestCloseDoesNotClearTheBuffer(t *testing.T) {
	ch := make(chan int, 3)
	ch <- 1
	ch <- 2
	close(ch)
	if len(ch) != 2 || cap(ch) != 3 {
		t.Fatalf("len, cap = %d, %d, want 2, 3", len(ch), cap(ch))
	}
	var got []int
	for v := range ch {
		got = append(got, v)
	}
	if len(got) != 2 || got[0] != 1 || got[1] != 2 {
		t.Fatalf("range saw %v, want [1 2]", got)
	}
	if v, ok := <-ch; v != 0 || ok {
		t.Fatalf("after the buffer drained: %d, %v, want 0, false", v, ok)
	}
}

func TestSendOnClosedChannelPanics(t *testing.T) {
	ch := make(chan int, 1)
	close(ch)
	mustPanic(t, "send on closed channel", func() { ch <- 1 })
}

func TestSecondClosePanics(t *testing.T) {
	ch := make(chan int)
	close(ch)
	mustPanic(t, "close of closed channel", func() { close(ch) })
}

func TestCloseOfNilChannelPanics(t *testing.T) {
	var ch chan int
	mustPanic(t, "close of nil channel", func() { close(ch) })
}

// select is module 2. Here it only probes, so the test never blocks.
func TestNilChannelIsNeverReady(t *testing.T) {
	var ch chan int
	select {
	case <-ch:
		t.Fatal("receive from a nil channel was ready")
	case ch <- 1:
		t.Fatal("send on a nil channel was ready")
	default:
	}
}

func TestDirectionalViews(t *testing.T) {
	ch := make(chan int, 1)
	var send chan<- int = ch
	var recv <-chan int = ch
	send <- 7
	if got := <-recv; got != 7 {
		t.Fatalf("received %d, want 7", got)
	}
	close(send) // close is allowed on a send-only channel
	if _, ok := <-recv; ok {
		t.Fatal("the receive-only view still sees an open channel")
	}
}

func TestUnbufferedSendWaitsForReceive(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		ch := make(chan int)
		var sent atomic.Bool
		go func() {
			ch <- 1
			sent.Store(true)
		}()
		synctest.Wait() // the goroutine is blocked in the send
		if sent.Load() {
			t.Fatal("the send completed with no receiver")
		}
		if got := <-ch; got != 1 {
			t.Fatalf("received %d, want 1", got)
		}
		synctest.Wait()
		if !sent.Load() {
			t.Fatal("the send did not complete after the receive")
		}
	})
}

// With capacity C, the k-th receive happens before the (k+C)-th send
// completes. Here C is 1: the second send waits for the first receive.
func TestBufferedSendBlocksWhenFull(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		ch := make(chan int, 1)
		ch <- 1 // fits in the buffer
		var second atomic.Bool
		go func() {
			ch <- 2
			second.Store(true)
		}()
		synctest.Wait()
		if second.Load() {
			t.Fatal("the second send completed on a full buffer")
		}
		<-ch // the first receive lets the (1+1)-th send complete
		synctest.Wait()
		if !second.Load() {
			t.Fatal("the second send did not complete after the first receive")
		}
	})
}

// A sender that is already blocked when the channel is closed panics too.
func TestBlockedSenderPanicsWhenChannelIsClosed(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		ch := make(chan int)
		got := make(chan any, 1)
		go func() {
			defer func() { got <- recover() }()
			ch <- 1
		}()
		synctest.Wait() // the sender is blocked: nobody receives
		close(ch)       // close wakes it, and the send panics
		r := <-got
		err, ok := r.(error)
		if !ok || err.Error() != "send on closed channel" {
			t.Fatalf("blocked sender recovered %v, want send on closed channel", r)
		}
	})
}
