package selectpatterns

import "testing"

func TestTrySend(t *testing.T) {
	ch := make(chan int, 1)
	if !TrySend(ch, 1) {
		t.Fatal("first TrySend = false, want true")
	}
	if TrySend(ch, 2) {
		t.Fatal("second TrySend = true on a full channel, want false")
	}
}

func TestTryRecv(t *testing.T) {
	ch := make(chan int, 1)
	if _, ok := TryRecv(ch); ok {
		t.Fatal("TryRecv on an empty channel reported a value")
	}
	ch <- 4
	if v, ok := TryRecv(ch); !ok || v != 4 {
		t.Fatalf("TryRecv = %d, %v, want 4, true", v, ok)
	}
	close(ch)
	if _, ok := TryRecv(ch); ok {
		t.Fatal("TryRecv on a closed, drained channel reported a value")
	}
}

// Both cases are ready every time. Recv must report cancellation every time.
func TestRecvCancellationWins(t *testing.T) {
	for range 500 {
		done := make(chan struct{})
		close(done)
		in := make(chan int, 1)
		in <- 1
		_, _, canceled := Recv(done, in)
		if !canceled {
			t.Fatal("Recv delivered a value although done was closed")
		}
	}
}

func TestRecvDeliversAValue(t *testing.T) {
	done := make(chan struct{})
	in := make(chan int, 1)
	in <- 9
	v, ok, canceled := Recv(done, in)
	if canceled || !ok || v != 9 {
		t.Fatalf("Recv = %d, %v, %v, want 9, true, false", v, ok, canceled)
	}
}
