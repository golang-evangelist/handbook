package fanin

// Merge copies values from each input onto one channel.
//
// done must be closed when the consumer stops reading. A nil done is allowed
// only when every input will be closed and the consumer will read until out
// closes. Sending on out with no receiver, and with done still open, blocks
// the proxy. That is a leak.
func Merge(done <-chan struct{}, cs ...<-chan int) <-chan int {
	panic("TODO: implement Merge")
}
