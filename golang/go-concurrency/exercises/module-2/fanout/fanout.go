package fanout

// Run starts n workers that all receive from in. Each value goes to exactly one
// worker. Results arrive on the returned channel, which is closed after every
// worker has finished. n less than 1 is treated as 1.
func Run(in <-chan int, n int, f func(int) int) <-chan int {
	panic("TODO: implement Run")
}
