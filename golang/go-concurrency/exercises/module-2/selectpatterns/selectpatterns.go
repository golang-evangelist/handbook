package selectpatterns

// TrySend sends v without blocking and reports whether it was accepted.
func TrySend[T any](ch chan<- T, v T) bool {
	panic("TODO: implement TrySend")
}

// TryRecv receives without blocking. ok is false when nothing was ready, and
// also when the channel is closed and drained.
func TryRecv[T any](ch <-chan T) (v T, ok bool) {
	panic("TODO: implement TryRecv")
}

// Recv waits for a value from in or for done. Cancellation has priority: when
// done is already closed, Recv reports canceled even if a value is ready too.
func Recv[T any](done <-chan struct{}, in <-chan T) (v T, ok bool, canceled bool) {
	panic("TODO: implement Recv")
}
