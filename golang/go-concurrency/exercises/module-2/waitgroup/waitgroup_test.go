package waitgroup

import (
	"slices"
	"testing"
)

func TestSquaresKeepsInputOrder(t *testing.T) {
	got := Squares([]int{1, 2, 3, 4})
	if want := []int{1, 4, 9, 16}; !slices.Equal(got, want) {
		t.Fatalf("Squares = %v, want %v", got, want)
	}
}

func TestSquaresEmpty(t *testing.T) {
	if got := Squares(nil); len(got) != 0 {
		t.Fatalf("Squares(nil) = %v, want empty", got)
	}
}

func TestGatherCollectsEveryResult(t *testing.T) {
	got := Gather(5, func(i int) int { return i * 10 })
	if want := []int{0, 10, 20, 30, 40}; !slices.Equal(got, want) {
		t.Fatalf("Gather = %v, want %v", got, want)
	}
}
