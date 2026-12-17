package pipeline

import (
	"testing"
	"testing/synctest"
)

func TestSumOfSquares(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		done := make(chan struct{})
		defer close(done)
		if got := Sum(Square(done, Gen(done, 1, 2, 3, 4))); got != 30 {
			t.Fatalf("sum = %d, want 30", got)
		}
	})
}

// The consumer takes one value and leaves. When the function passed to
// synctest.Test returns while a stage is still blocked, the test fails with a
// deadlock, so this test passes only if closing done releases every stage.
func TestEarlyExitDoesNotLeakStages(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		done := make(chan struct{})
		squares := Square(done, Gen(done, 1, 2, 3, 4, 5))
		if got := <-squares; got != 1 {
			t.Fatalf("first value = %d, want 1", got)
		}
		close(done) // the consumer leaves early
	})
}
