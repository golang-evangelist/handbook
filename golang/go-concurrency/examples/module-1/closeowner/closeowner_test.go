package closeowner

import "testing"

func TestEveryValueArrivesThenTheChannelCloses(t *testing.T) {
	out := Collect(3, func(i int, send func(int)) {
		for j := range 4 {
			send(i*10 + j)
		}
	})
	seen := map[int]bool{}
	for v := range out {
		if seen[v] {
			t.Fatalf("value %d arrived twice", v)
		}
		seen[v] = true
	}
	if len(seen) != 12 {
		t.Fatalf("got %d distinct values, want 12", len(seen))
	}
}

func TestNoProducersClosesAtOnce(t *testing.T) {
	if _, ok := <-Collect(0, nil); ok {
		t.Fatal("channel with no producers delivered a value")
	}
}
