package fanin

import (
	"testing"
	"testing/synctest"
)

func TestMergeSumsBothInputs(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		a := make(chan int)
		b := make(chan int)
		go func() {
			defer close(a)
			a <- 1
			a <- 2
		}()
		go func() {
			defer close(b)
			b <- 10
		}()
		done := make(chan struct{})
		defer close(done)
		var sum int
		for v := range Merge(done, a, b) {
			sum += v
		}
		if sum != 13 {
			t.Fatalf("sum = %d, want 13", sum)
		}
	})
}

func TestMergeStopsWhenConsumerCancels(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		a := make(chan int)
		b := make(chan int)
		done := make(chan struct{})
		out := Merge(done, a, b)
		close(done)
		synctest.Wait()
		if _, ok := <-out; ok {
			t.Fatal("out still open after done was closed")
		}
	})
}

// The inner select around out <- v matters: a proxy that has taken a value
// and has nobody to give it to must still notice done.
func TestMergeStopsWhenConsumerLeavesWhileSending(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		a := make(chan int)
		done := make(chan struct{})
		out := Merge(done, a)
		a <- 1          // a proxy takes the value and blocks on out <- v
		synctest.Wait() // the proxy is durably blocked in the inner select
		close(done)
		synctest.Wait()
		if _, ok := <-out; ok {
			t.Fatal("out delivered a value after done was closed")
		}
	})
}

func TestMergeKeepsOrderOfOneInput(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		a := make(chan int)
		go func() {
			defer close(a)
			for i := range 5 {
				a <- i
			}
		}()
		var got []int
		for v := range Merge(nil, a) {
			got = append(got, v)
		}
		for i, v := range got {
			if v != i {
				t.Fatalf("got %v, want 0 1 2 3 4 in order", got)
			}
		}
		if len(got) != 5 {
			t.Fatalf("got %d values, want 5", len(got))
		}
	})
}
