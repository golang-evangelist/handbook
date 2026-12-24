package pipeline

// Gen sends nums and closes its output, or stops early when done is closed.
func Gen(done <-chan struct{}, nums ...int) <-chan int {
	panic("TODO: implement Gen")
}

// Square reads in, sends the squares, and closes its own output. It stops early
// when done is closed.
func Square(done <-chan struct{}, in <-chan int) <-chan int {
	panic("TODO: implement Square")
}

// Sum receives until in is closed and empty.
func Sum(in <-chan int) int {
	panic("TODO: implement Sum")
}
