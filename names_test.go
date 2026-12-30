package main

import (
	"strings"
	"testing"
)

func TestNames(t *testing.T) {
	for i := range fields {
		for j := range tones {
			for _, s := range []string{"", "Rise", "mint", "کورد", "شمس", "A & B", "<test>", strings.Repeat("b", 90)} {
				a := generate(s, i, j)
				if len(a) != 12 {
					t.Fatal(i, j, s, len(a))
				}
				seen := map[string]bool{}
				for _, v := range a {
					if v.Name == "" || seen[v.Name] || v.Mark < 0 || v.Mark > 11 || v.Palette > 7 {
						t.Fatal(v)
					}
					seen[v.Name] = true
				}
			}
		}
	}
}
