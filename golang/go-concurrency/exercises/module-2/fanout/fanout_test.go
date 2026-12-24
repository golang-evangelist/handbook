package fanout

import "testing"

func TestEveryValueIsProcessedExactlyOnce(t *testing.T) {
	in := make(chan int)
	go func() {
		defer close(in)
		for i := range 100 {
			in <- i
		}
	}()
	count := make(map[int]int)
	for v := range Run(in, 4, func(v int) int { return v }) {
		count[v]++
	}
	if len(count) != 100 {
		t.Fatalf("got %d distinct values, want 100", len(count))
	}
	for v, c := range count {
		if c != 1 {
			t.Fatalf("value %d was processed %d times, want 1 (fan-out is not a broadcast)", v, c)
		}
	}
}

func TestZeroWorkersIsTreatedAsOne(t *testing.T) {
	in := make(chan int, 1)
	in <- 5
	close(in)
	var got []int
	for v := range Run(in, 0, func(v int) int { return v + 1 }) {
		got = append(got, v)
	}
	if len(got) != 1 || got[0] != 6 {
		t.Fatalf("got %v, want [6]", got)
	}
}
