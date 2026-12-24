package pipeline

// Generate sends 0..n-1 and closes. n == 0 closes without a send.
func Generate(n int) <-chan int {
	panic("TODO: implement Generate")
}

// Double reads in until it ends, sends v*2, and closes its own output.
func Double(in <-chan int) <-chan int {
	panic("TODO: implement Double")
}

// Sum receives until the channel is closed and empty.
func Sum(in <-chan int) int {
	panic("TODO: implement Sum")
}
