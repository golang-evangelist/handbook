// Package fanout distributes the values of one channel across n workers.
// Fan-out is not a broadcast: each value goes to exactly one worker.
package fanout

import "sync"

// Run starts n workers that all receive from in. Results arrive on the
// returned channel, which is closed after every worker has finished. n less
// than 1 is treated as 1.
func Run(in <-chan int, n int, f func(int) int) <-chan int {
	if n < 1 {
		n = 1
	}
	out := make(chan int)
	var wg sync.WaitGroup
	for range n {
		wg.Go(func() {
			for v := range in {
				out <- f(v)
			}
		})
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}
