package pipeline

import "testing"

func TestGenerateSum(t *testing.T) {
	if got := Sum(Generate(0)); got != 0 {
		t.Fatalf("n=0 sum = %d, want 0", got)
	}
	if got := Sum(Generate(5)); got != 10 {
		t.Fatalf("n=5 sum = %d, want 10", got)
	}
}

func TestDoubleClosesOwnOutput(t *testing.T) {
	got := Sum(Double(Generate(4))) // 0+2+4+6
	if got != 12 {
		t.Fatalf("doubled sum = %d, want 12", got)
	}
}

func TestZeroIsData(t *testing.T) {
	ch := make(chan int)
	go func() {
		defer close(ch)
		ch <- 0
		ch <- 1
	}()
	var got []int
	for v := range ch {
		got = append(got, v)
	}
	if len(got) != 2 || got[0] != 0 || got[1] != 1 {
		t.Fatalf("got %v, want [0 1]", got)
	}
}

func TestCloseWakesEveryWaiter(t *testing.T) {
	done := make(chan struct{})
	arrived := make(chan struct{}, 3)
	for range 3 {
		go func() {
			<-done
			arrived <- struct{}{}
		}()
	}
	close(done)
	for range 3 {
		<-arrived
	}
}
