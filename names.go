package main

import (
	"math/rand/v2"
	"slices"
	"strings"
	"unicode"
	"unicode/utf8"
)

type Field struct{ Title, Subtitle, Words string }

var fields = []Field{
	{"Design & media", "Creative Studio", "Forma Pixel Ink Frame Muse Prism Tone Mode Slate Line Hue Loom"},
	{"Technology", "Digital Systems", "Logic Code Pixel Nova Flux Pulse Array Orbit Axis Cloud Grid Vector"},
	{"Construction", "Engineering", "Span Vault Ridge Arch Stone Level Beam Apex Forge Terra Pier Summit"},
	{"Food & drink", "Kitchen", "Thyme Salt Olive Basil Spoon Zest Fig Cedar Honey Oak Hearth Pepper"},
	{"Café & bakery", "Coffee House", "Ember Roast Crumb Bean Bloom Clay Grain Toast Rise Maple Brew Sugar"},
	{"Retail & fashion", "Collection", "Silk Linen Fold Stitch Woven Mode Thread Silkwood Cove Edit Hide Muse"},
	{"Health & care", "Health", "Vita Haven Leaf Well Olive Spring Aura Bloom Sage Care Clear Halo"},
	{"Property", "Real Estate", "Vista Grove Key Oak Haven Rise Cedar Vale Summit Ridge Home Atlas"},
	{"Beauty", "Beauty", "Petal Veil Iris Aura Dew Pearl Bloom Opal Silk Aurae Rose Glow"},
	{"Sports & fitness", "Athletics", "Stride Form Pace Rise Rally Peak Lift Pulse Sprint Core Apex Motion"},
	{"Travel", "Travel", "Atlas Route Vista Bay Wander Cove Trail Sun Horizon Dune Mile Way"},
	{"Finance", "Partners", "Trust Ledger Summit Anchor Value Cedar Crest Bond Oak Fair Bridge Level"},
	{"Education", "Academy", "Bright Mind Sage Leaf Spark Seed Study Quest Path Scholar Rise Learn"},
	{"Automotive", "Motors", "Drive Road Shift Lane Torque Gear Aero Spark Wheel Volt Ridge Rally"},
	{"Environment", "Green Works", "Wild Moss Grove Dawn Tide Leaf Earth Field Sprout Fern Cedar Pine"},
	{"General business", "Company", "Core Orbit Arc Stone Axis Grove Echo West North Field Blue Bright"},
}
var tones = []string{"Modern", "Elegant", "Bold", "Playful", "Minimal"}
var companions = []string{
	"Nova Arc Atlas Shift Grid Flux Pulse Sphere Logic Vector Loop Rise Relay Prism Lab Space",
	"Vale Maison Gold Bloom Pearl Atelier Cove Grace Stone Rose Silk Ivory Laurel Opal Grand Aura",
	"Steel Force Forge Storm Peak Summit Riot Blaze Iron Stark Edge Bolt Strike Wolf North Rush",
	"Pop Mango Fox Bee Kite Dash Joy Peach Club Happy Dot Panda Mint Lemon Sunny Jam",
	"Form One Oak Plain Line Room Unit Blue Fold Kind Echo Mono Base Bare Point Dot"}
var tails = []string{"io ora ena ivo is a ia on eo ex ino ero", "elle ia ora ara ine ette eva ona enza aire ista ella", "or ix ax ex on ar en ox um ik io us", "ly io oo y ia pop za ko ola lu mi boo", "a o i um en on ia io is er al el"}

type Idea struct {
	Name, Why     string
	Mark, Palette int
}

func words(s string) []string {
	return strings.FieldsFunc(s, func(r rune) bool { return !unicode.IsLetter(r) && !unicode.IsNumber(r) && !unicode.IsMark(r) })
}
func title(s string) string {
	r, n := utf8.DecodeRuneInString(s)
	return string(unicode.ToUpper(r)) + s[n:]
}
func blend(a, b string) string {
	r := []rune(a)
	if len(r) > 3 && strings.ContainsRune("aeiouy", unicode.ToLower(r[len(r)-1])) && strings.ContainsRune("aeiou", rune(b[0])) {
		r = r[:len(r)-1]
	}
	return string(r) + b
}
func generate(brief string, industry, tone int) []Idea {
	if industry < 0 || industry >= len(fields) {
		industry = 0
	}
	if tone < 0 || tone >= len(tones) {
		tone = 0
	}
	r := []rune(brief)
	if len(r) > 60 {
		r = r[:60]
	}
	keys := words(string(r))
	roots := strings.Fields(fields[industry].Words)
	mods := strings.Fields(companions[tone])
	ends := strings.Fields(tails[tone])
	for i, k := range keys {
		rr := []rune(k)
		keys[i] = title(string(rr[:min(20, len(rr))]))
	}
	shuffle := func(s []string) { rand.Shuffle(len(s), func(i, j int) { s[i], s[j] = s[j], s[i] }) }
	shuffle(roots)
	shuffle(mods)
	shuffle(ends)
	marks := rand.Perm(12)
	colors := rand.Perm(8)
	out := []Idea{}
	seen := map[string]bool{}
	for i := 0; len(out) < 12 && i < 500; i++ {
		j := len(out)
		a := roots[i%len(roots)]
		b := mods[i%len(mods)]
		if len(keys) > 0 {
			a = keys[i%len(keys)]
			if i%2 == 1 {
				b = roots[(i+1)%len(roots)]
			}
		}
		if i >= 12 {
			b = mods[rand.IntN(len(mods))]
			if i%2 == 0 {
				b = roots[rand.IntN(len(roots))]
			}
		}
		if strings.EqualFold(a, b) {
			continue
		}
		suffix := ends[i%len(ends)]
		var name, why string
		switch (j + tone*2) % 6 {
		case 0, 4:
			name = blend(a, suffix)
			why = "A coined name built from “" + a + "” with the ending “" + suffix + "”."
		case 1:
			name = a + " " + b
			why = "Pairs “" + a + "” with “" + b + "” in a two-word name."
		case 2:
			name = a + " & " + b
			why = "An ampersand gives “" + a + "” and “" + b + "” equal weight."
		case 3:
			name = b + " " + a
			why = "Leads with “" + b + "” and makes “" + a + "” the anchor."
		default:
			name = a + b
			why = "Combines “" + a + "” and “" + b + "” into one word."
		}
		key := strings.ToLower(strings.Join(words(name), ""))
		if seen[key] || slices.Contains([]string{"axialume", "axialumestudio"}, key) {
			continue
		}
		seen[key] = true
		out = append(out, Idea{name, why, marks[j], colors[j%len(colors)]})
	}
	return out
}
