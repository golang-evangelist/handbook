// Package fanin merges channels and stops when done is closed, so a consumer
// that leaves early does not leave the copy goroutines blocked on send.
package fanin

import "sync"

// Merge copies values from each input onto one channel.
//
// done must be closed when the consumer stops reading. A nil done is allowed
// only when every input will be closed and the consumer will read until out
// closes. Sending on out with no receiver, and with done still open, blocks
// the proxy. That is a leak.
func Merge(done <-chan struct{}, cs ...<-chan int) <-chan int {
	out := make(chan int)
	var wg sync.WaitGroup
	wg.Add(len(cs))
	for _, c := range cs {
		go func(ch <-chan int) {
			defer wg.Done()
			for {
				select {
				case <-done:
					return
				case v, ok := <-ch:
					if !ok {
						return
					}
					select {
					case <-done:
						return
					case out <- v:
					}
				}
			}
		}(c)
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}
