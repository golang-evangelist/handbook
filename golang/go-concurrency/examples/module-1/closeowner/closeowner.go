// Package closeowner shows the closing rule for several senders: no sender
// closes the channel. One owner closes it, after every sender has reported
// that it is finished.
package closeowner

// Collect starts n producers and returns one channel with all their values.
// Producer i calls send for each value and returns. The channel is closed
// exactly once, by the owner goroutine, after all n producers have reported
// on the done channel. With n == 0 it is closed at once.
func Collect(n int, produce func(i int, send func(int))) <-chan int {
	out := make(chan int)
	done := make(chan struct{})
	for i := range n {
		go func() {
			produce(i, func(v int) { out <- v })
			done <- struct{}{} // report: this sender is finished
		}()
	}
	go func() {
		for range n {
			<-done
		}
		close(out) // the one owner closes, after every sender reported
	}()
	return out
}
