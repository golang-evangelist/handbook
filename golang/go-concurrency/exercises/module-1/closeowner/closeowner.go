package closeowner

// Collect starts n producers and returns one channel with all their values.
// Producer i calls send for each value and returns. No producer closes the
// channel. One owner goroutine closes it exactly once, after all n producers
// have reported on a completion channel that they are finished. With n == 0 the
// channel is closed at once.
func Collect(n int, produce func(i int, send func(int))) <-chan int {
	panic("TODO: implement Collect")
}
