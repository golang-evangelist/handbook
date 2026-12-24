package workerpool

// Run applies work to every job with n workers and returns the results in job
// order. n less than 1 is treated as 1. Use one jobs channel, a WaitGroup for
// the workers, and one closer goroutine that closes the results channel.
func Run(n int, jobs []int, work func(int) int) []int {
	panic("TODO: implement Run")
}
