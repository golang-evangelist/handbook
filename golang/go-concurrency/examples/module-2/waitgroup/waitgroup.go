// Package waitgroup collects results from goroutines started with
// WaitGroup.Go. The group waits for the goroutines. It carries no results.
package waitgroup

import (
	"slices"
	"sync"
)

// Squares returns v*v for each input, in input order. Each goroutine writes
// only its own index, so no mutex is needed, and Wait makes those writes
// visible to the caller.
func Squares(in []int) []int {
	out := make([]int, len(in))
	var wg sync.WaitGroup
	for i, v := range in {
		wg.Go(func() { out[i] = v * v })
	}
	wg.Wait()
	return out
}

// Gather runs f(i) for every i in [0, n) in its own goroutine and returns the
// results sorted. The results travel on a channel with room for all of them, so
// no goroutine blocks on send, and the channel is closed after Wait.
func Gather(n int, f func(int) int) []int {
	results := make(chan int, n)
	var wg sync.WaitGroup
	for i := range n {
		wg.Go(func() { results <- f(i) })
	}
	wg.Wait()
	close(results)
	var out []int
	for v := range results {
		out = append(out, v)
	}
	slices.Sort(out)
	return out
}
