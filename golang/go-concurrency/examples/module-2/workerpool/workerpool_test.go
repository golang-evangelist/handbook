package workerpool

import (
	"slices"
	"sync/atomic"
	"testing"
	"testing/synctest"
	"time"
)

func TestRunKeepsJobOrder(t *testing.T) {
	got := Run(3, []int{1, 2, 3, 4, 5}, func(v int) int { return v * 2 })
	if want := []int{2, 4, 6, 8, 10}; !slices.Equal(got, want) {
		t.Fatalf("Run = %v, want %v", got, want)
	}
}

func TestRunWithNoJobs(t *testing.T) {
	if got := Run(3, nil, func(v int) int { return v }); len(got) != 0 {
		t.Fatalf("Run(nil) = %v, want empty", got)
	}
}

// Three workers and ten one-second jobs: at most three run at once, and the
// fake clock shows four rounds (3+3+3+1).
func TestRunIsBoundedByTheWorkerCount(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		var running, peak atomic.Int32
		start := time.Now()
		jobs := make([]int, 10)
		Run(3, jobs, func(int) int {
			cur := running.Add(1)
			for {
				old := peak.Load()
				if cur <= old || peak.CompareAndSwap(old, cur) {
					break
				}
			}
			time.Sleep(time.Second)
			running.Add(-1)
			return 0
		})
		if got := peak.Load(); got != 3 {
			t.Fatalf("peak concurrency = %d, want 3", got)
		}
		if got := time.Since(start); got != 4*time.Second {
			t.Fatalf("elapsed = %v, want 4s of fake time", got)
		}
	})
}
