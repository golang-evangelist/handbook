// Package selectpatterns collects the small select patterns of module 2.
package selectpatterns

// TrySend sends v without blocking and reports whether it was accepted.
func TrySend[T any](ch chan<- T, v T) bool {
	select {
	case ch <- v:
		return true
	default:
		return false
	}
}

// TryRecv receives without blocking. ok is false when nothing was ready, and
// also when the channel is closed and drained.
func TryRecv[T any](ch <-chan T) (v T, ok bool) {
	select {
	case v, ok = <-ch:
		return v, ok
	default:
		var zero T
		return zero, false
	}
}

// Recv waits for a value from in or for done. Cancellation has priority: when
// done is already closed, Recv reports canceled even if a value is ready too.
// A plain select with both cases would choose between them at random.
func Recv[T any](done <-chan struct{}, in <-chan T) (v T, ok bool, canceled bool) {
	select { // first look at done alone, with default so this step never blocks
	case <-done:
		return v, false, true
	default:
	}
	select {
	case <-done:
		return v, false, true
	case v, ok = <-in:
		return v, ok, false
	}
}
