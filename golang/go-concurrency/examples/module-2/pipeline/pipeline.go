// Package pipeline builds a pipeline whose stages stop when done is closed, so
// a consumer that leaves early does not leave the stages blocked on send.
package pipeline

// Gen sends nums and closes its output, or stops early when done is closed.
func Gen(done <-chan struct{}, nums ...int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for _, n := range nums {
			select {
			case out <- n:
			case <-done:
				return
			}
		}
	}()
	return out
}

// Square reads in, sends the squares, and closes its own output. It stops
// early when done is closed.
func Square(done <-chan struct{}, in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for n := range in {
			select {
			case out <- n * n:
			case <-done:
				return
			}
		}
	}()
	return out
}

// Sum receives until in is closed and empty.
func Sum(in <-chan int) int {
	var s int
	for v := range in {
		s += v
	}
	return s
}
