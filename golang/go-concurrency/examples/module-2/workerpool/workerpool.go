// Package workerpool is the module 2 pool: n workers read jobs from one
// channel, the WaitGroup counts the workers, and one closer goroutine closes
// results after the counter reaches zero.
package workerpool

import "sync"

type item struct {
	index int
	value int
}

// Run applies work to every job with n workers and returns the results in job
// order. n less than 1 is treated as 1.
func Run(n int, jobs []int, work func(int) int) []int {
	if n < 1 {
		n = 1
	}
	in := make(chan item)
	results := make(chan item)
	var wg sync.WaitGroup
	for range n {
		wg.Go(func() {
			for j := range in {
				results <- item{index: j.index, value: work(j.value)}
			}
		})
	}
	go func() { // the producer owns in
		for i, v := range jobs {
			in <- item{index: i, value: v}
		}
		close(in)
	}()
	go func() { // the closer owns results
		wg.Wait()
		close(results)
	}()
	out := make([]int, len(jobs))
	for r := range results {
		out[r.index] = r.value
	}
	return out
}
