package waitgroup

// Squares returns v*v for each input, in input order. Each goroutine writes
// only its own index, so no mutex is needed, and Wait makes those writes
// visible to the caller.
func Squares(in []int) []int {
	panic("TODO: implement Squares")
}

// Gather runs f(i) for every i in [0, n) in its own goroutine and returns the
// results sorted. The results travel on a channel with room for all of them, so
// no goroutine blocks on send, and the channel is closed after Wait.
func Gather(n int, f func(int) int) []int {
	panic("TODO: implement Gather")
}
