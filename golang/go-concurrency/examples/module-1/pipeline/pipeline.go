// Package pipeline is the runnable check for module 1.
// Generate closes, Double closes only its own output, and Sum does not share an int.
package pipeline

// Generate sends 0..n-1 and closes. n == 0 closes without a send.
func Generate(n int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for i := range n {
			out <- i
		}
	}()
	return out
}

// Double reads in until it ends, sends v*2, and closes its own output.
func Double(in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for v := range in {
			out <- v * 2
		}
	}()
	return out
}

// Sum receives until the channel is closed and empty.
func Sum(in <-chan int) int {
	var s int
	for v := range in {
		s += v
	}
	return s
}
