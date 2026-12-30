# Scene plan: GoPath - Basic - Module.01, Go Getting Started

Machine-readable twin: `plan/scene_plan.json`. Timing: `audio/<segment>/storyboard.json`. Order: `plan/order.json`. Authoring source: `src/*.txt`.

## Global rules for the implementer

**Canvas.** 1920x1080, 24 fps. Reuse the CSS, fonts, header, brand lockup, countdown widget, subtitle renderer and helpers (`cueStart`, `revealEl`, highlight helper) from `reference-01.04/renderer.html`. Content area is x 64–1856, y 162–908. Keep everything above y 908 so two-line subtitles stay clear.

**Palette.** Background #0B1220, surface #121D2D, secondary #1A2A40, text #EDF4FF, muted #A3B4CA, border #2B3D55. The segment accent colors the header pill, underline, phase tag, progress dots, `@go_evangelist` and the logo ring. Success, warning and error keep v4's green, amber and coral. `DEEP DIVE`, `TITLE`, `DECISION` and `TRAP` use the default phase-tag style.

**Minimum type sizes** (v4 values): slide title 38px; divider title 76px (64px if it would wrap past two lines); card titles 30px; body and callouts 25px; table cells 28px; recap bullets 24px; diagram values 28px; diagram secondary labels 22px; panel labels and chips 19–20px; terminal 22px; subtitles 33px #FFD700. Code is 30px by default and never below 26px; each scene states its size. Dimmed code opacity 0.82. If content does not fit, move the terminal or retire an older card; do not shrink below these sizes.

**Timing.** Each action fires at its cue's `start` plus the listed delay. Times after @ are relative to the scene start. Scenes crossfade over 0.45s. Every element starts hidden and appears only when an action reveals it. Reserve layout space up front so nothing jumps.

**Element references.** `[id]` names an element created earlier in the same scene. In `anim` actions, double-quoted strings are exact on-screen text. Icons are simple line-art SVG matching the named object.

**State changes.** For `BEFORE "x" => AFTER "y"` on a card, replace the card's title (or its only string) and keep any body unless stated.

**Terminal.** Lines accumulate. Clear the terminal when a code panel is swapped. Long errors wrap.

**Code.** Show exactly the listed code, numbered from 1. Do not add comments. Fragments omit `package`, imports and `func main`; the hidden harness used for verification is not part of this kit; the results are in `plan/VERIFICATION.md`.

**Predict.** Before the countdown ends, show only what earlier cues revealed. No color hints on the answer, no output, no explanatory comments. Hide the question card when the first post-countdown action fires. Keep the bottom-right 220x90px of the diagram free for the countdown.

**Arrows** never cross text.

**Subtitles** come only from `storyboard.json` `subtitles`, which equal the narration word for word.


---

# 00-intro — Go Getting Started

Accent `#38BDF8` · header `BASIC / MODULE.01` · lit progress dot: none (all six in outline; for 07-recap and 17-end fill all six) · starts 0:00:00 · length 2:40.9


## `00-intro.title` — Go Getting Started

- **Tag:** TITLE
- **Time:** 0:00:00 (42.2s)
- **Layout:** `title` — Centered column. C-top, C, C-below, C-low stack top to bottom.
- **Stage:** Centered title block. Eyebrow above, big title, subtitle, then a row of six accent-colored lesson chips.

**`00-intro.title.c0`** @0.5s (6.0s) — “Welcome to GoPath. This is Basic Module 01: Go Getting Started.”
- +0.0s Reveal diagram node [eyebrow] at C-top: "GOPATH · BASIC / MODULE.01". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [title] at C: "Go Getting Started". Fade in and rise 12px over 0.35s.

**`00-intro.title.c1`** @6.5s (5.8s) — “In the next hour, you will go from one line of Go to a real, working project.”
- +0.0s Reveal diagram node [sub] at C-below: "From your first line of Go to a working project". Fade in and rise 12px over 0.35s.

**`00-intro.title.c2`** @12.2s (6.1s) — “You only need basic programming experience in any language, and a recent Go installed.”
- +0.0s Show a small line under [sub]: "You need: basic programming in any language · Go 1.22 or newer".

**`00-intro.title.c3`** @18.4s (4.7s) — “Along the way, we will build pieces of one small online shop.”
- +0.0s Reveal diagram node [shop] at C-low: "One running example: a small online shop". Fade in and rise 12px over 0.35s.

**`00-intro.title.c4`** @23.0s (8.1s) — “Prices, discounts, orders, and accounts. The shop stays the same, so only the Go is new.”
- +0.0s Four small chips slide in one by one under [shop]: "Prices", "Discounts", "Orders", "Accounts".

**`00-intro.title.c5`** @31.2s (4.3s) — “Every amount in our shop is stored as a whole number of cents.”
- +0.0s Attach a price tag "2000 cents" to the "Prices" chip.

**`00-intro.title.c6`** @35.5s (5.1s) — “You will not memorize syntax. You will see what happens underneath it.”
- +0.0s Six lesson chips light up left to right in their own accent colors: "01.01", "01.02", "01.03", "01.04", "01.05", "01.06".


## `00-intro.learn` — How to learn from this lecture

- **Tag:** ROADMAP
- **Time:** 0:00:42 (36.2s)
- **Layout:** `grid2x2` — 2x2 grid, cells 1-4 in reading order; T is a lead line above.
- **Stage:** 2x2 grid of cards, each with a matching icon: question mark, keyboard, speech bubble, circular arrow.

**`00-intro.learn.c0`** @0.0s (4.8s) — “Watching is not the same as learning. Four habits will make this stick.”
- +0.0s Reveal diagram node [lead] at T: "Four habits for active learning". Fade in and rise 12px over 0.35s.

**`00-intro.learn.c1`** @4.8s (5.8s) — “First, predict. When a countdown appears, say your answer before it ends.”
- +0.0s Reveal card [h1] at cell1: "1. Predict" — "Answer before the countdown ends". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`00-intro.learn.c2`** @10.6s (5.8s) — “Second, type along. Pause the video and run the examples yourself.”
- +0.0s Reveal card [h2] at cell2: "2. Type along" — "Run the examples in your own terminal". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`00-intro.learn.c3`** @16.5s (6.2s) — “Third, say it out loud. If you can explain an idea simply, you own it.”
- +0.0s Reveal card [h3] at cell3: "3. Say it out loud" — "Explain each idea in plain words". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`00-intro.learn.c4`** @22.7s (6.5s) — “Fourth, come back. Revisit the recaps tomorrow, while the ideas are still fresh.”
- +0.0s Reveal card [h4] at cell4: "4. Come back" — "Review the recaps the next day". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`00-intro.learn.c5`** @29.2s (5.5s) — “You do not need to catch everything the first time. Steady practice beats speed.”
- +0.0s Reveal callout below the active area: "Understanding one idea well beats skimming ten.".


## `00-intro.pareto` — The 80/20 principle

- **Tag:** ROADMAP
- **Time:** 0:01:18 (36.7s)
- **Layout:** `timeline` — Full-width bar at T with T-right as its last 20%; row1..row3 stack below.
- **Stage:** Horizontal timeline bar across the top (80% accent, 20% muted). Below it, a legend of phase tags.

**`00-intro.pareto.c0`** @0.0s (5.7s) — “We will use the eighty-twenty principle. A few ideas do most of the work.”
- +0.0s Reveal diagram node [bar] at T: "75 minutes". Fade in and rise 12px over 0.35s.

**`00-intro.pareto.c1`** @5.7s (3.9s) — “The first hour covers those vital few ideas.”
- +0.0s Change [bar]: BEFORE "75 minutes" => AFTER "First 60 min: the vital few" (crossfade 0.3s with a brief accent pulse).
- +1.0s Fill the left 80% of the bar in the module accent color.

**`00-intro.pareto.c2`** @9.6s (5.3s) — “The last fifteen minutes cover the rest. You can safely leave that for later.”
- +0.0s Reveal diagram node [tail] at T-right: "Last 15 min: deep dive". Fade in and rise 12px over 0.35s.

**`00-intro.pareto.c3`** @14.9s (5.0s) — “Each lesson ends by listing exactly what was left for that final part.”
- +0.0s A small arrow links the core bar to [tail] with the label "Safe to postpone".

**`00-intro.pareto.c4`** @19.9s (2.7s) — “Watch the tag in the top left corner.”
- +0.0s Pulse the phase tag in the header twice.

**`00-intro.pareto.c5`** @22.6s (3.9s) — “When you see the vital few tag, remember that screen.”
- +0.0s Reveal card [t1] at row1: "80/20 - VITAL FEW" — "Remember this screen". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +1.0s Spotlight [t1] (accent border and glow); release any earlier spotlight.

**`00-intro.pareto.c6`** @26.5s (3.3s) — “The predict tag means it is your turn to think.”
- +0.0s Reveal amber warning card [t2] at row2: "PREDICT" — "Your turn to answer". Fade in and rise 12px over 0.35s.

**`00-intro.pareto.c7`** @29.9s (5.4s) — “Other tags tell you whether you are seeing a model, a mechanism, or a trap.”
- +0.0s Reveal card [t3] at row3: "MENTAL MODEL · HOW IT WORKS · TRAP" — "A picture, a mechanism, or a common bug". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


## `00-intro.roadmap` — The vital ideas of this module

- **Tag:** ROADMAP
- **Time:** 0:01:55 (45.8s)
- **Layout:** `grid2x3` — 3 columns x 2 rows, cells 1-6 in reading order; T lead line above.
- **Stage:** 2x3 grid, one card per lesson, each bordered in that lesson's accent color.

**`00-intro.roadmap.c0`** @0.0s (5.5s) — “Here is the road ahead. Six lessons, and the ideas that matter most.”
- +0.0s Reveal diagram node [lead] at T: "Six lessons, one path". Fade in and rise 12px over 0.35s.

**`00-intro.roadmap.c1`** @5.5s (6.2s) — “First, Go compiles your source into one binary, and checks types before it runs.”
- +0.0s Reveal card [r1] at cell1: "01.01 Introduction" — "One binary · types checked at compile time". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`00-intro.roadmap.c2`** @11.7s (6.0s) — “Second, a module gives your project a name, and imports use the full path.”
- +0.0s Reveal card [r2] at cell2: "01.02 Starting a Project" — "go.mod · full import paths". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`00-intro.roadmap.c3`** @17.7s (6.0s) — “Third, every type has a zero value, and Go always passes a copy.”
- +0.0s Reveal card [r3] at cell3: "01.03 Primitive Data Types" — "Zero values · everything passed by value". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`00-intro.roadmap.c4`** @23.7s (4.5s) — “Fourth, a slice is a small header over shared memory.”
- +0.0s Reveal card [r4] at cell4: "01.04 Collections" — "Slice headers share memory". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`00-intro.roadmap.c5`** @28.1s (5.5s) — “Fifth, errors come back as values, and changing data needs a pointer.”
- +0.0s Reveal card [r5] at cell5: "01.05 Functions and Methods" — "(value, error) · pointer receivers". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`00-intro.roadmap.c6`** @33.7s (5.0s) — “Sixth, handle failure early, and keep the happy path flat.”
- +0.0s Reveal card [r6] at cell6: "01.06 Program Flow" — "Guard clauses · one loop keyword: for". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`00-intro.roadmap.c7`** @38.7s (5.7s) — “The six dots in the top right show where you are. The lit one is the current lesson.”
- +0.0s Pulse the lesson progress dots in the top-right corner.


---

# 01-core — 01.01 Introduction

Accent `#39C6F4` · header `BASIC / MODULE.01 · 01 / 06` · lit progress dot: 1 · starts 0:02:41 · length 8:55.9


## `01-core.divider` — Introduction

- **Tag:** LESSON DIVIDER
- **Time:** 0:02:41 (11.2s)
- **Layout:** `divider` — v4 divider: centered stack; slide header hidden.
- **Stage:** Same divider design as v4, in this lesson's accent.

**`01-core.divider.c0`** @0.5s (3.6s) — “Lesson 01.01: Introduction.”
- +0.0s Reveal diagram node [eyebrow] at C-top: "BASIC / MODULE.01 · LESSON 01 / 06". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [badge] at C: "01.01". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [title] at C: "Introduction". Fade in and rise 12px over 0.35s.

**`01-core.divider.c1`** @4.1s (5.5s) — “Why Go exists, how a program starts, and what happens before it runs.”
- +0.0s Reveal diagram node [sub] at C-below: "Why Go exists and how a program comes to life". Fade in and rise 12px over 0.35s.
- +1.0s Pills appear in a row: "Compiled", "Static types", "Goroutines", "go run".


## `01-core.why` — The problem Go was built for

- **Tag:** WHY IT MATTERS
- **Time:** 0:02:52 (49.4s)
- **Layout:** `columns3` — Three equal columns col1-col3; T lead line above, B below. If a code panel exists, put it on the left (45%) and stack col1-col3 on the right.
- **Stage:** Three cards in a row, each with a vehicle icon. A fourth, wider card appears beneath them.
- **Analogy:** A reliable delivery van between a race car, a cargo ship and a bicycle.

**`01-core.why.c0`** @0.0s (4.3s) — “Imagine your team runs the servers behind an online shop.”
- +0.0s Reveal diagram node [lead] at T: "A team building servers for an online shop". Fade in and rise 12px over 0.35s.

**`01-core.why.c1`** @4.3s (6.1s) — “The code base is huge, builds are slow, and many customers arrive at once.”
- +0.0s Three warning chips appear under [lead]: "Huge code base", "Slow builds", "Many users at once".

**`01-core.why.c2`** @10.4s (6.8s) — “C and C++ are like a race car. Very fast, but hard to keep on the road.”
- +0.0s Reveal card [c1] at col1: "C / C++" — "Race car: fast, hard to maintain". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.why.c3`** @17.2s (7.2s) — “Java is a cargo ship. It carries a lot, with a large runtime and plenty of complexity.”
- +0.0s Reveal card [c2] at col2: "Java" — "Cargo ship: large runtime, more complexity". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.why.c4`** @24.4s (6.0s) — “Python is a bicycle. Quick to start, but production can cost you later.”
- +0.0s Reveal card [c3] at col3: "Python" — "Bicycle: quick prototypes, cost in production". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.why.c5`** @30.4s (7.1s) — “Go was built as a delivery van. Fast enough, simple enough, and good at many jobs at once.”
- +0.0s Reveal card [c4] at B: "Go: the delivery van" — "Fast enough · simple enough · concurrent enough · predictable builds". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +1.0s Spotlight [c4] (accent border and glow); release any earlier spotlight.

**`01-core.why.c6`** @37.5s (5.0s) — “None of these languages is the loser. Each one makes a different trade.”
- +0.0s Briefly outline c1, c2 and c3 together.

**`01-core.why.c7`** @42.4s (5.5s) — “It started at Google around 2007, and went public in 2009.”
- +0.0s Reveal callout below the active area: "Started at Google in 2007 by Griesemer, Pike and Thompson. Public since 2009.".


## `01-core.design` — Fewer decisions, on purpose

- **Tag:** MENTAL MODEL
- **Time:** 0:03:41 (41.8s)
- **Layout:** `columns3` — Three equal columns col1-col3; T lead line above, B below. If a code panel exists, put it on the left (45%) and stack col1-col3 on the right.
- **Stage:** A pegboard outline titled "THE GO WORKSHOP" holding five tool cards (3 on top, 2 below).
- **Analogy:** A well-organized workshop where every tool has one marked place.

**`01-core.design.c0`** @0.0s (6.5s) — “Go deliberately narrows your choices. Think of a workshop where each tool has one marked spot.”
- +0.0s Reveal diagram node [board] at T: "THE GO WORKSHOP: FEWER DECISIONS". Fade in and rise 12px over 0.35s.

**`01-core.design.c1`** @6.5s (4.9s) — “There is one standard way to format code. A tool does it for you.”
- +0.0s Reveal card [d1] at cell1: "One format" — "gofmt formats every file". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.design.c2`** @11.4s (4.9s) — “There is one main way to ship a program: a single binary file.”
- +0.0s Reveal card [d2] at cell2: "One binary" — "Copy one file and run it". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.design.c3`** @16.3s (4.1s) — “There is one built-in model for doing many things at once.”
- +0.0s Reveal card [d3] at cell3: "One concurrency model" — "Goroutines and channels". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.design.c4`** @20.4s (4.9s) — “The language is small. Much of the power lives in the standard library.”
- +0.0s Reveal card [d4] at cell4: "Small language" — "Rich standard library: HTTP, JSON, testing". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.design.c5`** @25.3s (6.0s) — “And Go prefers the explicit over the magical. Failures are visible in the code.”
- +0.0s Reveal card [d5] at cell5: "Explicit over magic" — "Errors returned as values". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.design.c6`** @31.3s (4.3s) — “The payoff is that code written by a stranger looks familiar.”
- +0.0s Reveal callout below the active area: "Goal: code that a whole team can read quickly.".

**`01-core.design.c7`** @35.6s (4.8s) — “Do not worry about the details yet. We will meet each of these again.”
- +0.0s Sweep a soft highlight across d1 to d5 in order.


## `01-core.compile` — From source to a running process

- **Tag:** 80/20 - VITAL FEW
- **Time:** 0:04:23 (51.1s)
- **Layout:** `flow` — T lead line; L, C, R or S1..S5 in one horizontal row; C1..C3 vertical stack in the middle; R1..R4 stack right of a left panel; B, B2 span the bottom.
- **Stage:** Horizontal flow of three large nodes across the middle, with a cookbook icon on the middle node. A detail strip sits below.
- **Analogy:** A printed, translated cookbook versus a live interpreter.

**`01-core.compile.c0`** @0.0s (5.9s) — “This is a vital few screen. Go is compiled, not interpreted line by line.”
- +0.0s Reveal diagram node [src] at L: "Source code" — "hello.go". Fade in and rise 12px over 0.35s.

**`01-core.compile.c1`** @5.9s (5.1s) — “An interpreter is like a translator reading a recipe aloud while you cook.”
- +0.0s Reveal card [interp] at B: "Interpreter" — "Translates while the program runs". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.compile.c2`** @11.0s (4.0s) — “Go is more like a cookbook translated and printed in advance.”
- +0.0s Fade out [interp] over 0.3s.
- +1.0s Reveal diagram node [bin] at C: "Binary file" — "Machine code + Go runtime". Fade in and rise 12px over 0.35s.

**`01-core.compile.c3`** @15.0s (4.4s) — “The compiler checks your source and turns it into machine code.”
- +0.0s Draw arrow from [src] to [bin] over 0.5s with label "compile + link" beside the line (never under it).

**`01-core.compile.c4`** @19.5s (4.7s) — “If a name is misspelled or a type is wrong, the build stops here.”
- +0.0s Flash a small shield icon on the "compile + link" arrow.

**`01-core.compile.c5`** @24.1s (5.0s) — “The linker packs in the library code you need, plus the Go runtime.”
- +0.0s Reveal diagram node [parts] at B: "Inside the binary: your code · standard library · Go runtime". Fade in and rise 12px over 0.35s.

**`01-core.compile.c6`** @29.1s (4.4s) — “The operating system then starts that file as a process.”
- +0.0s Reveal diagram node [proc] at R: "Running process" — "Started by the OS". Fade in and rise 12px over 0.35s.
- +1.0s Draw arrow from [bin] to [proc] over 0.5s with label "run" beside the line (never under it).

**`01-core.compile.c7`** @33.5s (5.4s) — “Inside it, the runtime manages memory and schedules concurrent work.”
- +0.0s Change [proc]: BEFORE "Running process" => AFTER "Running process: scheduling + memory" (crossfade 0.3s with a brief accent pulse).

**`01-core.compile.c8`** @38.9s (4.8s) — “The user runs real machine code, so programs start quickly.”
- +0.0s Show a stopwatch chip "fast startup" under [proc].

**`01-core.compile.c9`** @43.7s (5.9s) — “That is why deployment is often simple. Copy one file to the server and run it.”
- +0.0s Reveal callout below the active area: "Pure Go: no separate runtime to install on the server.".


## `01-core.hello` — Your first Go program

- **Tag:** HOW IT WORKS
- **Time:** 0:05:14 (46.6s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code panel left, terminal below it. Right side: a vertical stack of four explanation cards.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `hello.go` (complete file)

```go
package main

import "fmt"

func main() {
	fmt.Println("Shop is open")
}
```

**`01-core.hello.c0`** @0.0s (3.9s) — “Let us open our shop with the smallest useful Go program.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`01-core.hello.c1`** @3.9s (5.9s) — “Every Go file belongs to one package. The name main marks a program you can run.”
- +0.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [e1] at R1: "package main" — "Marks an executable program". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.hello.c2`** @9.8s (4.5s) — “A library uses a different package name, such as pricing.”
- +0.0s Add a muted second line to [e1]: "Libraries use other names, e.g. package pricing".

**`01-core.hello.c3`** @14.2s (5.9s) — “Next, we import the standard formatting package. It lets us print text.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [e2] at R2: "import "fmt"" — "Brings in the printing package". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.hello.c4`** @20.2s (5.6s) — “The main function is the entry point. It takes nothing and returns nothing.”
- +0.0s Highlight code panel A line(s) 5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [e3] at R3: "func main()" — "Entry point: no parameters, no results". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.hello.c5`** @25.8s (4.7s) — “The runtime sets itself up first, and only then calls main.”
- +0.0s Add a muted second line to [e3]: "runtime init → main()".

**`01-core.hello.c6`** @30.4s (4.1s) — “Inside, we call a print function from that package.”
- +0.0s Highlight code panel A line(s) 6 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [e4] at R4: "fmt.Println(...)" — "Writes the text and a newline". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.hello.c7`** @34.5s (4.3s) — “It writes our message to the terminal, followed by a new line.”
- +0.0s Type into the terminal box (OUTPUT): "Shop is open".

**`01-core.hello.c8`** @38.8s (6.3s) — “When main returns, the program ends with exit code zero, which means success.”
- +0.0s Highlight code panel A line(s) 7 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "exit status 0".


## `01-core.imports` — Imports must be explicit

- **Tag:** TRAP
- **Time:** 0:06:01 (28.6s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, two stacked result cards right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `missing.go` (complete file)

```go
package main

func main() {
	fmt.Println("Shop is open")
}
```

**Panel B** — title bar `unused.go` (complete file)

```go
package main

import (
	"fmt"
	"os"
)

func main() {
	fmt.Println("Shop is open")
}
```

**`01-core.imports.c0`** @0.0s (3.2s) — “Go never imports a package behind your back.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`01-core.imports.c1`** @3.2s (4.4s) — “Remove the import, keep the call, and the build stops.”
- +0.0s Highlight code panel A line(s) 4 (coral); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (ERROR, coral): "undefined: fmt".
- +2.0s Reveal coral error card [k1] at R1: "Missing import" — "The name fmt is unknown". Fade in and rise 12px over 0.35s.

**`01-core.imports.c2`** @7.6s (5.4s) — “The reverse is also an error. Import a package and never use it.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 5 (coral); other lines of that panel dim to opacity 0.82.

**`01-core.imports.c3`** @13.0s (4.2s) — “The compiler rejects that too. It is not a warning.”
- +0.0s Type into the terminal box (ERROR, coral): ""os" imported and not used".
- +1.0s Reveal coral error card [k2] at R2: "Unused import" — "A compile error, not a warning". Fade in and rise 12px over 0.35s.

**`01-core.imports.c4`** @17.2s (4.5s) — “The same strictness applies to unused local variables.”
- +0.0s Reveal callout below the active area: "Unused local variables are compile errors too.".

**`01-core.imports.c5`** @21.7s (5.5s) — “It feels picky at first, but it keeps every file's dependencies honest.”
- +0.0s Spotlight [k2] (accent border and glow); release any earlier spotlight.


## `01-core.predict-types` — Predict: adding two values

- **Tag:** PREDICT
- **Time:** 0:06:30 (42.8s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right panel starts with a neutral placeholder.
- **Analogy:** Airport security: problems are stopped at the gate, not in the air.
- **Code geometry:** left column 46%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`01-core.predict-types.c3`, ends @19.1s): The compile error, the type mismatch diagram, the airport security card and the fixed code. Before the reveal the right panel shows only a neutral "?" placeholder.

**Panel A** — title bar `add.go` (body of func main)

```go
var n int = 3
var s string = "items"
fmt.Println(n + s)
```

**Panel B** — title bar `add_fixed.go` (body of func main)

```go
var n int = 3
var s string = "items"
fmt.Println(fmt.Sprintf("%d %s", n, s))
```

**`01-core.predict-types.c0`** @0.0s (3.5s) — “Time to predict. Look at these three lines.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Reveal diagram node [ph] at R: "?". Fade in and rise 12px over 0.35s.

**`01-core.predict-types.c1`** @3.5s (5.4s) — “The first holds the number three. The second holds the text items.”
- +0.0s Highlight code panel A line(s) 1-2 (active); other lines of that panel dim to opacity 0.82.

**`01-core.predict-types.c2`** @8.9s (5.9s) — “The third adds them together. Does this compile, and if so, what prints?”
- +0.0s Highlight code panel A line(s) 3 (amber); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal amber question card: "Pause & Predict: Does this compile? If so, what prints?".

**`01-core.predict-types.c3`** @15.1s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`01-core.predict-types.c4`** @19.3s (4.6s) — “It does not compile. Go will not add an integer and a string.”
- +0.0s Fade out [ph] over 0.3s.
- +0.7s Highlight code panel A line(s) 3 (coral); other lines of that panel dim to opacity 0.82.
- +1.4s Type into the terminal box (ERROR, coral): "invalid operation: n + s (mismatched types int and string)".
- +2.1s Reveal diagram node [tn] at R1: "n: int". Fade in and rise 12px over 0.35s.
- +2.8s Reveal diagram node [ts] at R2: "s: string". Fade in and rise 12px over 0.35s.

**`01-core.predict-types.c5`** @23.9s (5.5s) — “Static typing works like airport security. The problem is caught at the gate.”
- +0.0s Reveal card [gate] at R3: "Airport security" — "Type errors stop at compile time". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.predict-types.c6`** @29.4s (6.2s) — “A mistake found now costs seconds. The same mistake in production costs far more.”
- +0.0s Add to [gate]: "Cheaper at build time than in production".

**`01-core.predict-types.c7`** @35.5s (5.9s) — “To join them, say exactly what you want. Here we format both into one string.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Type into the terminal box (OUTPUT): "3 items".


## `01-core.runbuild` — go run versus go build

- **Tag:** HOW IT WORKS
- **Time:** 0:07:12 (38.5s)
- **Layout:** `compare` — Two equal halves. L/R are the top cards; L2, L3 / R2.. stack beneath; B, B1.. span the bottom. Code panel A goes left, B right.
- **Stage:** Two columns. Left column "go run" with a microphone icon, right column "go build" with a vinyl record icon. Each has a terminal and a folder listing.
- **Analogy:** A rehearsal on stage versus a recorded album.

**`01-core.runbuild.c0`** @0.0s (3.3s) — “There are two everyday ways to use the compiler.”
- +0.0s Reveal card [run] at L: "go run" — "A rehearsal". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +1.0s Reveal card [bld] at R: "go build" — "A recorded album". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.runbuild.c1`** @3.3s (5.9s) — “The go run command is a rehearsal. It compiles your code and runs it right away.”
- +0.0s Spotlight [run] (accent border and glow); release any earlier spotlight.
- +1.0s Reveal diagram node [rcmd] at L2: "$ go run hello.go → Shop is open". Fade in and rise 12px over 0.35s.

**`01-core.runbuild.c2`** @9.2s (2.5s) — “Nothing new is left in your folder.”
- +0.0s Reveal diagram node [rdir] at L3: "Folder after: hello.go". Fade in and rise 12px over 0.35s.

**`01-core.runbuild.c3`** @11.8s (3.2s) — “That makes it perfect for quick experiments.”
- +0.0s Add a chip "quick experiments" to [run].

**`01-core.runbuild.c4`** @15.0s (6.1s) — “The go build command is the recorded album. It writes a binary file that stays.”
- +0.0s Spotlight [bld] (accent border and glow); release any earlier spotlight.
- +1.0s Reveal diagram node [bcmd] at R2: "$ go build -o hello hello.go". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [bdir] at R3: "Folder after: hello.go, hello". Fade in and rise 12px over 0.35s.

**`01-core.runbuild.c5`** @21.1s (5.2s) — “You can run that file again, without compiling and without Go installed.”
- +0.0s Reveal diagram node [brun] at R4: "$ ./hello → Shop is open". Fade in and rise 12px over 0.35s.

**`01-core.runbuild.c6`** @26.3s (5.2s) — “The other machine only needs the same operating system and architecture.”
- +0.0s Add a chip "same OS + architecture" to [bld].

**`01-core.runbuild.c7`** @31.6s (5.5s) — “Both use the same compiler. Rehearse while learning, and build when you ship.”
- +0.0s Reveal callout below the active area: "Same compiler. go run for quick checks, go build for a lasting file.".


## `01-core.gc` — Memory cleans itself up

- **Tag:** MENTAL MODEL
- **Time:** 0:07:51 (40.8s)
- **Layout:** `flow` — T lead line; L, C, R or S1..S5 in one horizontal row; C1..C3 vertical stack in the middle; R1..R4 stack right of a left panel; B, B2 span the bottom.
- **Stage:** Left: a "reader" node holding a reference. Center: three book nodes. Right: a garbage collector node with a broom icon.
- **Analogy:** A library where returned books go back on the shelf automatically.

**`01-core.gc.c0`** @0.0s (6.5s) — “In C, you free memory by hand. In Go, a garbage collector does that for you.”
- +0.0s Reveal diagram node [gc] at R: "Garbage collector" — "Part of the Go runtime". Fade in and rise 12px over 0.35s.

**`01-core.gc.c1`** @6.5s (5.2s) — “Picture a library. As long as someone holds a book, it stays out.”
- +0.0s Reveal diagram node [reader] at L: "Your program". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [b1] at C1: "Order data". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [b2] at C2: "Old receipt". Fade in and rise 12px over 0.35s.
- +3.0s Draw arrow from [reader] to [b1] over 0.5s with label "in use" beside the line (never under it).

**`01-core.gc.c2`** @11.8s (5.4s) — “When nobody refers to an object anymore, it becomes eligible for cleanup.”
- +0.0s Change [b2]: BEFORE "Old receipt" => AFTER "Old receipt (unreachable)" (crossfade 0.3s with a brief accent pulse).

**`01-core.gc.c3`** @17.2s (5.0s) — “Later, the collector reclaims that memory. You never call free.”
- +0.0s Draw arrow from [gc] to [b2] over 0.5s with label "reclaim" beside the line (never under it).
- +1.0s Fade out [b2] over 0.3s.

**`01-core.gc.c4`** @22.2s (5.4s) — “This removes a whole family of bugs, like freeing the same memory twice.”
- +0.0s Reveal green success card [safe] at B2: "No double frees, no forgotten frees". Fade in and rise 12px over 0.35s.

**`01-core.gc.c5`** @27.7s (5.2s) — “Most of this work overlaps with your program, which keeps pauses short.”
- +0.0s Reveal diagram node [conc] at B: "Runs mostly alongside your program". Fade in and rise 12px over 0.35s.

**`01-core.gc.c6`** @32.9s (6.5s) — “Memory still has a cost. For now, just write code and let the runtime clean up.”
- +0.0s Reveal callout below the active area: "Allocations still cost something. Measure later, only if needed.".


## `01-core.goroutines` — Goroutines: many tasks, few threads

- **Tag:** MENTAL MODEL
- **Time:** 0:08:32 (49.2s)
- **Layout:** `flow` — T lead line; L, C, R or S1..S5 in one horizontal row; C1..C3 vertical stack in the middle; R1..R4 stack right of a left panel; B, B2 span the bottom.
- **Stage:** Top row of eight small table icons (goroutines). Middle: a scheduler bar. Bottom row: three waiter icons (OS threads).
- **Analogy:** A restaurant with a few waiters serving many tables.

**`01-core.goroutines.c0`** @0.0s (6.4s) — “Go makes concurrent work cheap. Put the word go before a call, and it runs concurrently.”
- +0.0s Reveal diagram node [kw] at T: "go charge(order)". Fade in and rise 12px over 0.35s.

**`01-core.goroutines.c1`** @6.4s (3.6s) — “That lightweight unit of work is called a goroutine.”
- +0.0s Reveal diagram node [g] at C1: "Thousands of goroutines". Fade in and rise 12px over 0.35s.

**`01-core.goroutines.c2`** @10.0s (5.2s) — “Think of a restaurant. There are many tables, but only a few waiters.”
- +0.0s Reveal diagram node [th] at C3: "A few OS threads". Fade in and rise 12px over 0.35s.

**`01-core.goroutines.c3`** @15.2s (6.0s) — “The Go scheduler moves goroutines across a small pool of operating system threads.”
- +0.0s Reveal diagram node [sch] at C2: "Go scheduler". Fade in and rise 12px over 0.35s.
- +1.0s Draw arrow from [g] to [sch] over 0.5s.
- +2.0s Draw arrow from [sch] to [th] over 0.5s.

**`01-core.goroutines.c4`** @21.2s (4.9s) — “So one goroutine is not one thread. You can have thousands of them.”
- +0.0s Spotlight [g] (accent border and glow); release any earlier spotlight.

**`01-core.goroutines.c5`** @26.1s (4.8s) — “Each one starts with a very small stack, which grows only when needed.”
- +0.0s Add under [g]: "small stack that grows on demand".

**`01-core.goroutines.c6`** @31.0s (6.5s) — “Concurrency means juggling tasks. Parallelism means doing them at the same instant.”
- +0.0s Reveal card [cc] at B: "Concurrency vs parallelism" — "Juggling many tasks vs running at the same instant". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.goroutines.c7`** @37.4s (6.9s) — “One waiter switching between tables is concurrent. Several waiters serving together are parallel.”
- +0.0s Illustrate [cc]: left, one waiter icon hopping between tables; right, three waiters serving at once.

**`01-core.goroutines.c8`** @44.3s (3.5s) — “Channels and safe sharing come later in the course.”
- +0.0s Reveal callout below the active area: "Channels, select and data races come in later modules.".


## `01-core.predict-go` — Predict: two print calls

- **Tag:** PREDICT
- **Time:** 0:09:21 (40.7s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: placeholder, then two horizontal timeline lanes.
- **Analogy:** The shop owner locks up when main ends, and every worker stops.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`01-core.predict-go.c3`, ends @15.9s): The output, both timeline lanes, the verdict and the locking-up card.

**Panel A** — title bar `greet.go` (body of func main)

```go
go fmt.Println("receipt sent")
fmt.Println("order placed")
```

**`01-core.predict-go.c0`** @0.0s (4.9s) — “Here is another prediction. The first print runs in a new goroutine.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal diagram node [ph] at R: "?". Fade in and rise 12px over 0.35s.

**`01-core.predict-go.c1`** @4.9s (3.7s) — “The second print runs in main, and then main ends.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.

**`01-core.predict-go.c2`** @8.6s (3.0s) — “Is the receipt message guaranteed to appear?”
- +0.0s Reveal amber question card: "Pause & Predict: Is "receipt sent" guaranteed to print?".

**`01-core.predict-go.c3`** @11.9s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`01-core.predict-go.c4`** @16.1s (4.1s) — “No. Starting a goroutine does not wait for it.”
- +0.0s Fade out [ph] over 0.3s.
- +1.0s Reveal diagram node [lane1] at R1: "main: start goroutine → order placed → return". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [lane2] at R2: "goroutine: waiting to run…". Fade in and rise 12px over 0.35s.

**`01-core.predict-go.c5`** @20.2s (3.6s) — “When main returns, the whole program exits.”
- +0.0s Change [lane1]: BEFORE "main: start goroutine → order placed → return" => AFTER "main: returned → program exits" (crossfade 0.3s with a brief accent pulse).
- +1.0s Change [lane2]: BEFORE "goroutine: waiting to run…" => AFTER "goroutine: stopped" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "order placed".

**`01-core.predict-go.c6`** @23.8s (5.1s) — “It is like the owner locking the shop. Everyone inside stops working.”
- +0.0s Reveal card [lock] at R3: "The owner locks up" — "Other goroutines do not keep the program alive". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.predict-go.c7`** @28.8s (5.9s) — “Sometimes the message may slip through. Without coordination, nothing is promised.”
- +0.0s Reveal callout below the active area: "Order and completion are not guaranteed without synchronization.".

**`01-core.predict-go.c8`** @34.8s (4.5s) — “Later you will learn proper tools for waiting until the work is done.”
- +0.0s Add under [lock]: "Later: sync.WaitGroup or channels".


## `01-core.seeds` — Three ideas you will meet again

- **Tag:** ROADMAP
- **Time:** 0:10:02 (33.4s)
- **Layout:** `columns3` — Three equal columns col1-col3; T lead line above, B below. If a code panel exists, put it on the left (45%) and stack col1-col3 on the right.
- **Stage:** Three tall columns, each with a short code sample and a destination lesson.
- **Code geometry:** left column 45%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `seeds.go` (body of func main)

```go
var stock int
fmt.Println(stock)

n, err := fmt.Println("paid")
if err != nil {
	return
}
fmt.Println(n)
```

**`01-core.seeds.c0`** @0.0s (4.4s) — “Before we finish, here are three ideas that keep coming back.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`01-core.seeds.c1`** @4.4s (6.5s) — “One: every variable starts with a zero value. An unset integer is zero.”
- +0.0s Highlight code panel A line(s) 1-2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "0".
- +2.0s Reveal card [s1] at col1: "Zero values" — "var stock int → 0 · Lesson 01.03". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.seeds.c2`** @10.9s (5.0s) — “Two: a capital first letter exports a name to other packages.”
- +0.0s Highlight code panel A line(s) 4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [s2] at col2: "Exported names" — "Println is public, println is not · Lesson 01.02". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.seeds.c3`** @15.9s (3.7s) — “That is why the print function starts with a capital P.”
- +0.0s Spotlight [s2] (accent border and glow); release any earlier spotlight.

**`01-core.seeds.c4`** @19.6s (5.5s) — “Three: Go reports ordinary failure as an error value that you check.”
- +0.0s Highlight code panel A line(s) 4-7 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [s3] at col3: "Errors as values" — "if err != nil { … } · Lesson 01.05". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.seeds.c5`** @25.1s (3.1s) — “If nothing went wrong, that error is nil.”
- +0.0s Highlight code panel A line(s) 8 (active); other lines of that panel dim to opacity 0.82.
- +0.9s Type into the terminal box (OUTPUT): "paid".
- +1.9s Type into the terminal box (OUTPUT): "5".

**`01-core.seeds.c6`** @28.2s (3.8s) — “Here the count is five: four letters plus the newline.”
- +0.0s Show "p a i d \n = 5 bytes" beside the output.


## `01-core.parts` — Building blocks, not family trees

- **Tag:** MENTAL MODEL
- **Time:** 0:10:35 (27.9s)
- **Layout:** `compare` — Two equal halves. L/R are the top cards; L2, L3 / R2.. stack beneath; B, B1.. span the bottom. Code panel A goes left, B right.
- **Stage:** Left: a crossed-out inheritance tree. Right: separate parts joined by a small contract.
- **Analogy:** A family tree versus a set of interchangeable parts.

**`01-core.parts.c0`** @0.0s (3.7s) — “If you come from Java, one thing will feel missing.”
- +0.0s Reveal card [old] at L: "Other languages" — "class Dog extends Animal". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.parts.c1`** @3.7s (4.1s) — “Go has no classes and no inheritance between types.”
- +0.0s Draw a diagonal strike over the inheritance tree in [old].

**`01-core.parts.c2`** @7.8s (5.2s) — “Instead, you describe data with structs and behavior with functions.”
- +0.0s Reveal card [new] at R: "Go" — "struct + functions + methods". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`01-core.parts.c3`** @13.0s (3.6s) — “Larger things are assembled from smaller parts.”
- +0.0s Two small blocks labeled "Wallet" and "Address" snap into a larger "Customer" block in [new].

**`01-core.parts.c4`** @16.6s (6.3s) — “Shared behavior is described by small interfaces, which types satisfy automatically.”
- +0.0s Reveal diagram node [iface] at B: "Small interfaces, satisfied implicitly". Fade in and rise 12px over 0.35s.

**`01-core.parts.c5`** @23.0s (3.5s) — “You will build your first example in lesson five.”
- +0.0s Reveal callout below the active area: "Details in 01.05. Interfaces come in a later module.".


## `01-core.recap` — Lesson recap

- **Tag:** RECAP
- **Time:** 0:11:03 (34.0s)
- **Layout:** `recap` — v4 three-column recap: col1 accent, col2 coral, col3 amber; callout is the bottom banner.
- **Stage:** Three columns as in v4.

**`01-core.recap.c0`** @0.0s (2.3s) — “Let us lock in the first lesson.”
- +0.0s Reveal card [v] at col1: "The Vital Few (80/20)". Fade in and rise 12px over 0.35s.
- +0.7s Reveal card [m] at col2: "Classic Mistakes". Fade in and rise 12px over 0.35s.
- +1.4s Reveal card [p] at col3: "Safe to Postpone". Fade in and rise 12px over 0.35s.

**`01-core.recap.c1`** @2.3s (5.2s) — “Go compiles to one binary, and checks types before the program runs.”
- +0.0s Add bullet to column [v]: "Compiled to a single binary".
- +1.0s Add bullet to column [v]: "Types checked at compile time".

**`01-core.recap.c2`** @7.6s (4.2s) — “A program starts in package main, in the main function.”
- +0.0s Add bullet to column [v]: "package main + func main()".
- +1.0s Add bullet to column [v]: "go run to try, go build to ship".

**`01-core.recap.c3`** @11.8s (5.2s) — “Avoid unused imports, and do not expect main to wait for goroutines.”
- +0.0s Add bullet to column [m]: "Unused or missing imports".
- +1.0s Add bullet to column [m]: "Expecting main to wait for goroutines".

**`01-core.recap.c4`** @17.0s (4.5s) — “Also, do not treat a goroutine as an operating system thread.”
- +0.0s Add bullet to column [m]: "Treating goroutines as OS threads".

**`01-core.recap.c5`** @21.6s (6.6s) — “Safe to postpone: history, formatting, cross-compiling, and where Go fits best.”
- +0.0s Add bullet to column [p]: "History and compatibility".
- +1.0s Add bullet to column [p]: "gofmt and cross-compiling".
- +2.0s Add bullet to column [p]: "Where Go fits, and trade-offs".

**`01-core.recap.c6`** @28.2s (4.3s) — “Next, we turn a single file into a real project.”
- +0.0s Reveal callout below the active area: "✓ 01.01 Complete · Next: 01.02 Starting a Project".


---

# 02-core — 01.02 Starting a Project

Accent `#4F8FF7` · header `BASIC / MODULE.01 · 02 / 06` · lit progress dot: 2 · starts 0:11:37 · length 7:55.1


## `02-core.divider` — Starting a Project

- **Tag:** LESSON DIVIDER
- **Time:** 0:11:37 (12.2s)
- **Layout:** `divider` — v4 divider: centered stack; slide header hidden.
- **Stage:** Same divider design as v4, in this lesson's accent.

**`02-core.divider.c0`** @0.5s (4.1s) — “Lesson 01.02: Starting a Project.”
- +0.0s Reveal diagram node [eyebrow] at C-top: "BASIC / MODULE.01 · LESSON 02 / 06". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [badge] at C: "01.02". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [title] at C: "Starting a Project". Fade in and rise 12px over 0.35s.

**`02-core.divider.c1`** @4.6s (6.0s) — “Modules, packages, import paths, and the tools you will use every day.”
- +0.0s Reveal diagram node [sub] at C-below: "Modules, packages, imports and the daily workflow". Fade in and rise 12px over 0.35s.
- +1.0s Pills appear in a row: "go.mod", "cmd/", "internal/", "go vet".


## `02-core.layers` — Module, package, file

- **Tag:** MENTAL MODEL
- **Time:** 0:11:49 (51.8s)
- **Layout:** `nested` — outer encloses inner-L and inner-R; an @id position places the chip inside that element.
- **Stage:** Nested boxes. Outer box = module. Inside, two side-by-side department boxes. Inside each, small file chips.
- **Analogy:** A company campus, its departments, and the pages of paper inside them.

**`02-core.layers.c0`** @0.0s (6.6s) — “One file is fine for practice. A real shop needs several parts and a stable name.”
- +0.0s Reveal diagram node [lead] at T: "From one file to a project". Fade in and rise 12px over 0.35s.

**`02-core.layers.c1`** @6.6s (6.8s) — “Soon you will want shared logic, outside libraries, and builds that behave the same everywhere.”
- +0.0s Three chips under [lead]: "Shared logic", "Dependencies", "Repeatable builds".

**`02-core.layers.c2`** @13.4s (4.5s) — “Picture a company campus. The whole campus is your module.”
- +0.0s Reveal diagram node [mod] at outer: "MODULE example.com/shop" — "Root marked by go.mod". Fade in and rise 12px over 0.35s.

**`02-core.layers.c3`** @17.9s (4.9s) — “A module is versioned as one unit, and it lists its dependencies.”
- +0.0s Spotlight [mod] (accent border and glow); release any earlier spotlight.

**`02-core.layers.c4`** @22.8s (6.5s) — “Inside the campus are departments. Each department is a package, living in one folder.”
- +0.0s Reveal diagram node [p1] at inner-L: "PACKAGE main" — "cmd/shop". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [p2] at inner-R: "PACKAGE pricing" — "internal/pricing". Fade in and rise 12px over 0.35s.

**`02-core.layers.c5`** @29.3s (5.3s) — “The package is what Go compiles together, and where visibility is decided.”
- +0.0s Spotlight [p2] (accent border and glow); release any earlier spotlight.

**`02-core.layers.c6`** @34.6s (6.2s) — “Inside a department are pages. Those are your files, just a way to split the code.”
- +0.0s Reveal diagram node [f1] at p1: "main.go". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [f2] at p2: "price.go". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [f3] at p2: "tax.go". Fade in and rise 12px over 0.35s.

**`02-core.layers.c7`** @40.8s (5.8s) — “Functions in one file can freely use things from another file in the same package.”
- +0.0s Draw arrow from [f2] to [f3] over 0.5s with label "no import needed" beside the line (never under it).

**`02-core.layers.c8`** @46.5s (3.9s) — “All files in one folder share the same package name.”
- +0.0s Reveal callout below the active area: "One folder, one package name (external _test packages are the exception).".


## `02-core.init` — Creating a module

- **Tag:** HOW IT WORKS
- **Time:** 0:12:41 (49.6s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Command and resulting go.mod on the left. Right: explanation cards.
- **Analogy:** Registering a business name before opening the doors.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `go.mod` (plain text)

```text
module example.com/shop

go 1.27.3
```

**`02-core.init.c0`** @0.0s (5.6s) — “To start, open an empty folder and run go mod init with a module path.”
- +0.0s Type into the terminal box (OUTPUT): "$ go mod init example.com/shop".

**`02-core.init.c1`** @5.6s (5.6s) — “It is like registering a business name. The folder becomes the root of your module.”
- +0.0s Reveal card [reg] at R1: "Register the business" — "This folder is now the module root". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +1.0s Reveal code panel A in full (fade 0.35s).

**`02-core.init.c2`** @11.2s (6.7s) — “The first line records the module path. Every import inside the project starts with it.”
- +0.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [path] at R2: "module path" — "Prefix for all imports in this module". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`02-core.init.c3`** @17.8s (4.5s) — “The second line records the Go version this module expects.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [ver] at R3: "go 1.27.3" — "Minimum Go version and language level". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`02-core.init.c4`** @22.3s (5.8s) — “Your own version number may differ. A newer Go can still build an older module.”
- +0.0s Add to [ver]: "Newer toolchains can build older modules".

**`02-core.init.c5`** @28.1s (4.3s) — “The path does not need to exist online while you work locally.”
- +0.0s Reveal green success card [local] at R4: "Works offline" — "No website needed for local work". Fade in and rise 12px over 0.35s.

**`02-core.init.c6`** @32.4s (4.7s) — “If you plan to publish, use the real address of your repository.”
- +0.0s Change [local]: BEFORE "Works offline" => AFTER "Publishing later? Use the real repo path" (crossfade 0.3s with a brief accent pulse).

**`02-core.init.c7`** @37.1s (5.2s) — “Choose carefully, because renaming it later means editing every import.”
- +0.0s Spotlight [path] (accent border and glow); release any earlier spotlight.

**`02-core.init.c8`** @42.2s (6.0s) — “And that is all it does. No source files, no folders, no downloads.”
- +0.0s Reveal callout below the active area: "go mod init only creates go.mod.".


## `02-core.layout` — A layout that scales

- **Tag:** HOW IT WORKS
- **Time:** 0:13:30 (50.2s)
- **Layout:** `flow` — T lead line; L, C, R or S1..S5 in one horizontal row; C1..C3 vertical stack in the middle; R1..R4 stack right of a left panel; B, B2 span the bottom.
- **Stage:** A storefront diagram. Two counter nodes on top (cmd/shop, cmd/admin), one stockroom node below (internal/pricing). A folder tree sits on the left.
- **Analogy:** Shop counters at the front and a staff-only stockroom at the back.
- **Code geometry:** left column 45%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `tree` (plain text)

```text
shop/
├── go.mod
├── cmd/
│   ├── shop/main.go
│   └── admin/main.go
└── internal/
    └── pricing/price.go
```

**`02-core.layout.c0`** @0.0s (2.7s) — “Here is a common layout for our shop.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`02-core.layout.c1`** @2.7s (6.1s) — “The cmd folder holds the front counters. Each subfolder is one program.”
- +0.0s Highlight code panel A line(s) 3-5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [c1] at R1: "cmd/shop" — "package main". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [c2] at R2: "cmd/admin" — "package main". Fade in and rise 12px over 0.35s.

**`02-core.layout.c2`** @8.8s (4.8s) — “This folder name is only a convention. Go does not require it.”
- +0.0s Reveal diagram node [conv] at R3: "cmd/ = convention". Fade in and rise 12px over 0.35s.

**`02-core.layout.c3`** @13.6s (4.8s) — “The internal folder is the stockroom, where the shared logic lives.”
- +0.0s Highlight code panel A line(s) 6-7 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [st] at R4: "internal/pricing" — "package pricing". Fade in and rise 12px over 0.35s.
- +1.9s Draw arrow from [c1] to [st] over 0.5s with label "imports" beside the line (never under it).
- +2.9s Draw arrow from [c2] to [st] over 0.5s with label "imports" beside the line (never under it).

**`02-core.layout.c4`** @18.5s (5.0s) — “Both programs reuse the same pricing code instead of copying it.”
- +0.0s Spotlight [st] (accent border and glow); release any earlier spotlight.

**`02-core.layout.c5`** @23.4s (6.6s) — “Keep the main packages small. They read input and hand the real work to other packages.”
- +0.0s Add a chip "thin main" under [c1] and [c2].

**`02-core.layout.c6`** @30.0s (5.0s) — “Unlike cmd, the internal folder is enforced by the Go tool.”
- +0.0s Change [conv]: BEFORE "cmd/ = convention" => AFTER "cmd/ = convention · internal/ = enforced" (crossfade 0.3s with a brief accent pulse).

**`02-core.layout.c7`** @35.0s (3.8s) — “To run one program, point go run at its folder.”
- +0.0s Type into the terminal box (OUTPUT): "$ go run ./cmd/shop".

**`02-core.layout.c8`** @38.8s (4.6s) — “That builds the whole package, even when it spans several files.”
- +0.0s Reveal callout below the active area: "Prefer go run ./cmd/shop over go run main.go.".

**`02-core.layout.c9`** @43.3s (5.5s) — “Go finds the module by searching upward from your current folder for go.mod.”
- +0.0s An arrow climbs the tree in panel A from cmd/shop up to go.mod.


## `02-core.predict-import` — Predict: importing a package

- **Tag:** PREDICT
- **Time:** 0:14:21 (43.7s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Left: module path and folder. Two option cards. After reveal, the valid path splits into two colored segments.
- **Analogy:** A full postal address: city first, then street.
- **Code geometry:** left column 49%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`02-core.predict-import.c3`, ends @14.8s): Which option is valid, the error message, and the breakdown of the import path.

**Panel A** — title bar `options.go` (plain text)

```text
// go.mod: module example.com/shop
// folder: internal/pricing

import "./internal/pricing"
import "example.com/shop/internal/pricing"
```

**`02-core.predict-import.c0`** @0.0s (3.5s) — “Our module is example dot com slash shop.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.

**`02-core.predict-import.c1`** @3.5s (3.5s) — “The pricing package lives in the internal folder.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.

**`02-core.predict-import.c2`** @7.0s (3.5s) — “Which of these two imports works inside a module?”
- +0.0s Highlight code panel A line(s) 4-5 (amber); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal amber question card: "Pause & Predict: Which import works in a module?".

**`02-core.predict-import.c3`** @10.8s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`02-core.predict-import.c4`** @15.0s (5.2s) — “Only the second one. Relative imports are not allowed in module mode.”
- +0.0s Highlight code panel A line(s) 4 (coral); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (ERROR, coral): "relative import paths are not supported in module mode".

**`02-core.predict-import.c5`** @20.1s (3.9s) — “An import path is a full postal address.”
- +0.0s Highlight code panel A line(s) 5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [addr] at R1: "example.com/shop/internal/pricing". Fade in and rise 12px over 0.35s.

**`02-core.predict-import.c6`** @24.0s (4.7s) — “First comes the city, which is the module path from go.mod.”
- +0.0s Reveal diagram node [city] at R2: "City: example.com/shop". Fade in and rise 12px over 0.35s.

**`02-core.predict-import.c7`** @28.7s (4.2s) — “Then comes the street, the folder path from the module root.”
- +0.0s Reveal diagram node [street] at R3: "Street: internal/pricing". Fade in and rise 12px over 0.35s.

**`02-core.predict-import.c8`** @32.9s (6.0s) — “The address is the same from any folder in the module, and on any operating system.”
- +0.0s Show "same path on Linux, macOS and Windows" under [street].

**`02-core.predict-import.c9`** @39.0s (3.3s) — “The file name is never part of the import.”
- +0.0s Reveal callout below the active area: "Import path = module path + folder path. No file name.".


## `02-core.trace` — Calling code in another package

- **Tag:** 80/20 - VITAL FEW
- **Time:** 0:15:04 (60.8s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Left: the pricing package, later swapped for main. Right: a trace table of values.
- **Code geometry:** left column 48%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `internal/pricing/price.go` (complete file)

```go
package pricing

func Discount(cents, percent int) int {
	return cents * (100 - percent) / 100
}
```

**Panel B** — title bar `cmd/shop/main.go` (complete file)

```go
package main

import (
	"fmt"

	"example.com/shop/internal/pricing"
)

func main() {
	fmt.Println(pricing.Discount(2000, 15))
}
```

**`02-core.trace.c0`** @0.0s (4.2s) — “Here is the heart of this lesson: one package calling another.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`02-core.trace.c1`** @4.2s (5.6s) — “Our pricing package offers a discount function. Prices are whole cents.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [sig] at R1: "Discount(cents, percent)". Fade in and rise 12px over 0.35s.

**`02-core.trace.c2`** @9.8s (4.5s) — “The capital D exports it, so other packages can call it.”
- +0.0s Glow the capital "D" of Discount on line 3 and show the tag "exported" next to it.

**`02-core.trace.c3`** @14.3s (4.1s) — “Files inside the pricing package could call it either way.”
- +0.0s Add a hint beside line 3: "same package: any name works".

**`02-core.trace.c4`** @18.4s (4.8s) — “Now switch to main. We import the package by its full path.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 6 (active); other lines of that panel dim to opacity 0.82.

**`02-core.trace.c5`** @23.2s (5.6s) — “Standard library imports go on top, and our own come after a blank line.”
- +0.0s Highlight code panel B line(s) 4-6 (active); other lines of that panel dim to opacity 0.82.

**`02-core.trace.c6`** @28.8s (5.8s) — “We call the function through the package name, with 2000 cents and 15 percent.”
- +0.0s Highlight code panel B line(s) 10 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [sig]: BEFORE "Discount(cents, percent)" => AFTER "cents = 2000, percent = 15" (crossfade 0.3s with a brief accent pulse).

**`02-core.trace.c7`** @34.6s (5.7s) — “The name before the dot comes from the package clause, which normally matches the folder.”
- +0.0s Underline "pricing." on line 10.

**`02-core.trace.c8`** @40.3s (4.7s) — “Follow the math. The customer pays 85 percent.”
- +0.0s Reveal diagram node [m1] at R2: "100 - 15 = 85". Fade in and rise 12px over 0.35s.

**`02-core.trace.c9`** @45.0s (4.7s) — “That is 2000 times 85, divided by 100.”
- +0.0s Reveal diagram node [m2] at R3: "2000 × 85 = 170000". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [m3] at R4: "170000 / 100 = 1700". Fade in and rise 12px over 0.35s.

**`02-core.trace.c10`** @49.7s (3.7s) — “The result is 1700 cents.”
- +0.0s Type into the terminal box (OUTPUT): "1700".

**`02-core.trace.c11`** @53.4s (5.9s) — “Notice that main knows nothing about the formula. That detail stays in pricing.”
- +0.0s Reveal callout below the active area: "Callers depend on the exported function, not its internals.".


## `02-core.locks` — Two locks on your code

- **Tag:** 80/20 - VITAL FEW
- **Time:** 0:16:05 (36.0s)
- **Layout:** `compare` — Two equal halves. L/R are the top cards; L2, L3 / R2.. stack beneath; B, B1.. span the bottom. Code panel A goes left, B right.
- **Stage:** Two columns. Left: a desk drawer icon. Right: a campus gate icon.
- **Analogy:** A locked desk drawer inside one office, and a badge gate around the whole campus.

**`02-core.locks.c0`** @0.0s (2.4s) — “Go gives you two different locks.”
- +0.0s Reveal card [l1] at L: "Locked drawer: lowercase" — "Protects one name inside a package". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +1.0s Reveal card [l2] at R: "Campus gate: internal/" — "Protects whole packages from outsiders". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`02-core.locks.c1`** @2.4s (5.5s) — “A lowercase name is a locked drawer. Only its own package can open it.”
- +0.0s Spotlight [l1] (accent border and glow); release any earlier spotlight.
- +1.0s Reveal diagram node [n1] at L2: "pricing.round(1999)". Fade in and rise 12px over 0.35s.

**`02-core.locks.c2`** @7.9s (3.2s) — “Even your own main package cannot call it.”
- +0.0s Reveal coral error card [n1e] at L3: "Compile error" — "undefined: pricing.round". Fade in and rise 12px over 0.35s.

**`02-core.locks.c3`** @11.1s (3.1s) — “The internal folder is the campus gate.”
- +0.0s Spotlight [l2] (accent border and glow); release any earlier spotlight.
- +1.0s Reveal diagram node [n2] at R2: "example.com/other → ✗". Fade in and rise 12px over 0.35s.

**`02-core.locks.c4`** @14.2s (4.9s) — “Code outside the tree around that folder cannot import what is inside.”
- +0.0s Reveal coral error card [n2e] at R3: "Build error" — "use of internal package … not allowed". Fade in and rise 12px over 0.35s.

**`02-core.locks.c5`** @19.1s (5.5s) — “Strictly, the rule covers the tree rooted at the parent of the internal folder.”
- +0.0s Add to [l2]: "Allowed only inside the parent tree of internal/".

**`02-core.locks.c6`** @24.5s (5.3s) — “Inside that tree, an exported name in an internal package works normally.”
- +0.0s Reveal green success card [n3] at R4: "example.com/shop/cmd/shop → ✓". Fade in and rise 12px over 0.35s.

**`02-core.locks.c7`** @29.8s (4.7s) — “So use lowercase to hide a name, and internal to hide a package.”
- +0.0s Reveal callout below the active area: "Lowercase hides a name. internal/ hides a package.".


## `02-core.predict-vet` — Predict: building with a format bug

- **Tag:** PREDICT
- **Time:** 0:16:41 (36.7s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, two question slots right.
- **Code geometry:** left column 45%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`02-core.predict-vet.c2`, ends @12.9s): Both outcomes, the runtime output and the vet message.

**Panel A** — title bar `price.go` (body of func main)

```go
fmt.Printf("price=%d code=%s\n", 2250)
```

**`02-core.predict-vet.c0`** @0.0s (5.3s) — “Look at this print call. It has two placeholders but only one value.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.

**`02-core.predict-vet.c1`** @5.3s (3.4s) — “What will go build do? And what will go vet do?”
- +0.0s Reveal diagram node [b] at R1: "go build: ?". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [v] at R2: "go vet: ?". Fade in and rise 12px over 0.35s.
- +2.0s Reveal amber question card: "Pause & Predict: What do go build and go vet each report?".

**`02-core.predict-vet.c2`** @8.9s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`02-core.predict-vet.c3`** @13.1s (5.1s) — “The build succeeds. The compiler does not check format strings.”
- +0.0s Change [b]: BEFORE "go build: ?" => AFTER "go build: succeeds" (crossfade 0.3s with a brief accent pulse).

**`02-core.predict-vet.c4`** @18.2s (4.2s) — “At runtime, the output contains an ugly missing marker.”
- +0.0s Type into the terminal box (OUTPUT): "price=2250 code=%!s(MISSING)".

**`02-core.predict-vet.c5`** @22.5s (3.8s) — “But go vet catches the mistake before you run anything.”
- +0.0s Change [v]: BEFORE "go vet: ?" => AFTER "go vet: reports the mismatch" (crossfade 0.3s with a brief accent pulse).
- +1.0s Type into the terminal box (ERROR, coral): "fmt.Printf format %s reads arg #2, but call has 1 arg".

**`02-core.predict-vet.c6`** @26.2s (3.5s) — “A passing build does not mean the code is right.”
- +0.0s Reveal coral callout below the active area: "Formatting will not fix this either. Add the missing value.".

**`02-core.predict-vet.c7`** @29.8s (5.5s) — “Vet is helpful, but it does not find everything, so you still need tests.”
- +0.0s Spotlight [v] (accent border and glow); release any earlier spotlight.


## `02-core.daily` — The daily loop

- **Tag:** HOW IT WORKS
- **Time:** 0:17:18 (37.4s)
- **Layout:** `flow` — T lead line; L, C, R or S1..S5 in one horizontal row; C1..C3 vertical stack in the middle; R1..R4 stack right of a left panel; B, B2 span the bottom.
- **Stage:** Four stations in a horizontal loop with arrows between them and a return arrow underneath.
- **Analogy:** A newspaper desk: typesetter, fact-checker, test reader, printing press.

**`02-core.daily.c0`** @0.0s (3.8s) — “Make this loop a habit after every meaningful change.”
- +0.0s Reveal diagram node [lead] at T: "THE DAILY LOOP". Fade in and rise 12px over 0.35s.

**`02-core.daily.c1`** @3.8s (6.1s) — “First, format. Like a typesetter, the formatter cleans up layout only.”
- +0.0s Reveal card [f] at S1: "gofmt -w ." — "Typesetter: fixes layout". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`02-core.daily.c2`** @9.8s (5.5s) — “Second, vet. Like a fact-checker, it looks for suspicious code.”
- +0.0s Reveal card [v] at S2: "go vet ./..." — "Fact-checker: finds likely bugs". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +1.0s Draw arrow from [f] to [v] over 0.5s.

**`02-core.daily.c3`** @15.3s (5.2s) — “Third, test. Your tests confirm the behavior you expect.”
- +0.0s Reveal card [t] at S3: "go test ./..." — "Test reader: checks behavior". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +1.0s Draw arrow from [v] to [t] over 0.5s.

**`02-core.daily.c4`** @20.6s (3.4s) — “Finally, build the binary you want to keep.”
- +0.0s Reveal card [b] at S4: "go build -o bin/shop ./cmd/shop" — "Press: produces the binary". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +1.0s Draw arrow from [t] to [b] over 0.5s.

**`02-core.daily.c5`** @24.0s (4.0s) — “The bin folder is just a tidy place to keep the output.”
- +0.0s Add a chip "bin/ is only a convention" to [b].

**`02-core.daily.c6`** @28.0s (3.1s) — “Each step catches a different kind of problem.”
- +0.0s Draw a return arrow under the stations from [b] back to [f], labeled "next change".

**`02-core.daily.c7`** @31.1s (4.9s) — “The three dots in these commands mean this folder and everything below it.”
- +0.0s Reveal callout below the active area: "./... means every package here and below.".


## `02-core.deps` — Dependencies and go.sum

- **Tag:** HOW IT WORKS
- **Time:** 0:17:55 (38.7s)
- **Layout:** `columns3` — Three equal columns col1-col3; T lead line above, B below. If a code panel exists, put it on the left (45%) and stack col1-col3 on the right.
- **Stage:** Three columns with icons: shopping list, sealed parcel, broom.
- **Analogy:** A tamper-evident seal on a delivered parcel.

**`02-core.deps.c0`** @0.0s (3.8s) — “When you add an outside library, Go records it for you.”
- +0.0s Reveal diagram node [cmd] at T: "$ go get example.com/payments@v1.2.3". Fade in and rise 12px over 0.35s.

**`02-core.deps.c1`** @3.8s (4.2s) — “The required module and its version go into go.mod.”
- +0.0s Reveal card [d1] at col1: "go.mod" — "require example.com/payments v1.2.3". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`02-core.deps.c2`** @8.0s (5.2s) — “Let the Go commands edit this file rather than changing versions by hand.”
- +0.0s Add to [d1]: "Maintained by go get and go mod tidy".

**`02-core.deps.c3`** @13.2s (4.6s) — “Checksums go into go.sum, like a tamper seal on a parcel.”
- +0.0s Reveal card [d2] at col2: "go.sum" — "Checksums that detect changed content". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`02-core.deps.c4`** @17.8s (5.0s) — “If the same version ever arrives with different content, Go refuses it.”
- +0.0s Spotlight [d2] (accent border and glow); release any earlier spotlight.

**`02-core.deps.c5`** @22.8s (5.4s) — “Then go mod tidy adds what is missing and removes what you no longer use.”
- +0.0s Reveal card [d3] at col3: "go mod tidy" — "Adds missing and drops unused requirements". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`02-core.deps.c6`** @28.2s (3.9s) — “Run it whenever you add or remove an outside import.”
- +0.0s Spotlight [d3] (accent border and glow); release any earlier spotlight.

**`02-core.deps.c7`** @32.1s (5.1s) — “Commit both files. Leave your local binaries out of version control.”
- +0.0s Reveal callout below the active area: "Commit go.mod and go.sum. Ignore bin/.".


## `02-core.scenario` — Why this pays off

- **Tag:** WHY IT MATTERS
- **Time:** 0:18:34 (25.9s)
- **Layout:** `flow` — T lead line; L, C, R or S1..S5 in one horizontal row; C1..C3 vertical stack in the middle; R1..R4 stack right of a left panel; B, B2 span the bottom.
- **Stage:** Left-to-right flow from source to a server.

**`02-core.scenario.c0`** @0.0s (4.4s) — “Picture the team behind our shop shipping a nightly stock checker.”
- +0.0s Reveal diagram node [src] at S1: "cmd/stockcheck". Fade in and rise 12px over 0.35s.

**`02-core.scenario.c1`** @4.4s (5.0s) — “Their build server vets, tests, and compiles it into one file.”
- +0.0s Reveal diagram node [ci] at S2: "CI: vet → test → build". Fade in and rise 12px over 0.35s.
- +1.0s Draw arrow from [src] to [ci] over 0.5s.

**`02-core.scenario.c2`** @9.4s (4.6s) — “The production machine downloads that single file and runs it.”
- +0.0s Reveal diagram node [prod] at S3: "Server runs ./stockcheck". Fade in and rise 12px over 0.35s.
- +1.0s Draw arrow from [ci] to [prod] over 0.5s.

**`02-core.scenario.c3`** @14.0s (5.0s) — “No language runtime to install there, and no packages to fetch.”
- +0.0s Reveal green success card [why] at B: "Same binary that was tested is the one that runs". Fade in and rise 12px over 0.35s.

**`02-core.scenario.c4`** @19.0s (5.5s) — “Meanwhile, the internal folder keeps other teams from depending on private code.”
- +0.0s Reveal diagram node [priv] at B2: "internal/ keeps private code free to change". Fade in and rise 12px over 0.35s.


## `02-core.recap` — Lesson recap

- **Tag:** RECAP
- **Time:** 0:19:00 (32.3s)
- **Layout:** `recap` — v4 three-column recap: col1 accent, col2 coral, col3 amber; callout is the bottom banner.
- **Stage:** Three columns as in v4.

**`02-core.recap.c0`** @0.0s (2.1s) — “Time to recap.”
- +0.0s Reveal card [v] at col1: "The Vital Few (80/20)". Fade in and rise 12px over 0.35s.
- +0.6s Reveal card [m] at col2: "Classic Mistakes". Fade in and rise 12px over 0.35s.
- +1.2s Reveal card [p] at col3: "Safe to Postpone". Fade in and rise 12px over 0.35s.

**`02-core.recap.c1`** @2.1s (5.5s) — “A module holds packages. A package is one folder of files.”
- +0.0s Add bullet to column [v]: "Module → package → file".
- +1.0s Add bullet to column [v]: "go mod init creates go.mod".

**`02-core.recap.c2`** @7.6s (3.6s) — “Import with the module path plus the folder path.”
- +0.0s Add bullet to column [v]: "Full import paths".
- +1.0s Add bullet to column [v]: "Lowercase and internal/ hide code".

**`02-core.recap.c3`** @11.2s (4.7s) — “Avoid relative imports, and do not rely on the build alone.”
- +0.0s Add bullet to column [m]: "Relative imports like ./internal".
- +1.0s Add bullet to column [m]: "Skipping go vet".

**`02-core.recap.c4`** @15.9s (4.8s) — “And remember that internal does not hide anything from your own code.”
- +0.0s Add bullet to column [m]: "Expecting internal/ to hide from your own code".

**`02-core.recap.c5`** @20.6s (7.0s) — “Safe to postpone: the old workspace mode, several commands, and project trade-offs.”
- +0.0s Add bullet to column [p]: "GOPATH history".
- +1.0s Add bullet to column [p]: "Several commands in one module".
- +2.0s Add bullet to column [p]: "Layout trade-offs and safety".

**`02-core.recap.c6`** @27.6s (3.2s) — “Next up: the basic data types.”
- +0.0s Reveal callout below the active area: "✓ 01.02 Complete · Next: 01.03 Working with Primitive Data Types".


---

# 03-core — 01.03 Working with Primitive Data Types

Accent `#8585F4` · header `BASIC / MODULE.01 · 03 / 06` · lit progress dot: 3 · starts 0:19:32 · length 9:16.7


## `03-core.divider` — Working with Primitive Data Types

- **Tag:** LESSON DIVIDER
- **Time:** 0:19:32 (13.4s)
- **Layout:** `divider` — v4 divider: centered stack; slide header hidden.
- **Stage:** Same divider design as v4, in this lesson's accent.

**`03-core.divider.c0`** @0.5s (5.1s) — “Lesson 01.03: Working with Primitive Data Types.”
- +0.0s Reveal diagram node [eyebrow] at C-top: "BASIC / MODULE.01 · LESSON 03 / 06". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [badge] at C: "01.03". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [title] at C: "Working with Primitive Data Types". Fade in and rise 12px over 0.35s.

**`03-core.divider.c1`** @5.6s (6.2s) — “Numbers, text, constants, and pointers, and why Go always copies.”
- +0.0s Reveal diagram node [sub] at C-below: "Numbers, text, constants, pointers and copies". Fade in and rise 12px over 0.35s.
- +1.0s Pills appear in a row: "int64", "string", "const", "*T".


## `03-core.zero` — Every variable has a type and a value

- **Tag:** 80/20 - VITAL FEW
- **Time:** 0:19:45 (45.7s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: four scoreboard tiles that flip to their values.
- **Analogy:** A fresh scoreboard that always starts at zero.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `zero.go` (body of func main)

```go
var paid bool
var count int
var label string
var p *int
fmt.Printf("%v %d %q %v\n",
	paid, count, label, p)
```

**`03-core.zero.c0`** @0.0s (4.8s) — “Every variable in Go has two things: a type and a value.”
- +0.0s Reveal diagram node [def] at R0: "variable = type + value". Fade in and rise 12px over 0.35s.

**`03-core.zero.c1`** @4.8s (6.7s) — “The type is fixed when you compile. It decides size, allowed operations, and the default.”
- +0.0s Spotlight [def] (accent border and glow); release any earlier spotlight.

**`03-core.zero.c2`** @11.4s (5.1s) — “Once a variable is an integer, it stays an integer for its whole life.”
- +0.0s Add a lock icon to "type" in [def].

**`03-core.zero.c3`** @16.5s (4.1s) — “If you give no value, Go fills in the zero value.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`03-core.zero.c4`** @20.6s (5.7s) — “Think of a fresh scoreboard. It never shows random leftovers from the last game.”
- +0.0s Four blank scoreboard tiles fade in on the right.

**`03-core.zero.c5`** @26.2s (4.6s) — “A boolean starts as false. A number starts as zero.”
- +0.0s Highlight code panel A line(s) 1-2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [z1] at R1: "bool → false". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [z2] at R2: "int → 0". Fade in and rise 12px over 0.35s.

**`03-core.zero.c6`** @30.9s (3.9s) — “A string starts empty, and a pointer starts as nil.”
- +0.0s Highlight code panel A line(s) 3-4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [z3] at R3: "string → """. Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [z4] at R4: "*int → nil". Fade in and rise 12px over 0.35s.

**`03-core.zero.c7`** @34.8s (5.0s) — “You can print all four right away. The result is always the same.”
- +0.0s Highlight code panel A line(s) 5-6 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "false 0 "" <nil>".

**`03-core.zero.c8`** @39.8s (4.5s) — “Design your own types so that their zero value is already useful.”
- +0.0s Reveal callout below the active area: "Make the zero value useful.".


## `03-core.bool` — Booleans are not numbers

- **Tag:** HOW IT WORKS
- **Time:** 0:20:31 (28.1s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: a light switch illustration and two rule cards.
- **Analogy:** A light switch with exactly two positions.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `bool.go` (body of func main)

```go
inStock := true
if inStock {
	fmt.Println("available")
}
```

**Panel B** — title bar `bool_bad.go` (body of func main)

```go
qty := 1
if qty {
	fmt.Println("available")
}
```

**`03-core.bool.c0`** @0.0s (4.6s) — “A boolean is a light switch. It is either on or off.”
- +0.0s Reveal diagram node [sw] at R1: "true / false". Fade in and rise 12px over 0.35s.
- +1.0s Reveal code panel A in full (fade 0.35s).

**`03-core.bool.c1`** @4.6s (5.1s) — “Use it directly as a condition. There is no need to compare it with true.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "available".
- +2.0s Reveal green success card [good] at R2: "Idiomatic" — "if inStock { … }". Fade in and rise 12px over 0.35s.

**`03-core.bool.c2`** @9.7s (5.4s) — “Combine conditions with the usual and, or, and not operators.”
- +0.0s Add to [good]: "&& and · || or · ! not".

**`03-core.bool.c3`** @15.1s (2.8s) — “Go will not treat a number as a boolean.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 2 (coral); other lines of that panel dim to opacity 0.82.

**`03-core.bool.c4`** @17.8s (3.9s) — “One does not mean true here, so this fails to compile.”
- +0.0s Type into the terminal box (ERROR, coral): "non-boolean condition in if statement".

**`03-core.bool.c5`** @21.7s (5.0s) — “Write the comparison you mean, such as quantity greater than zero.”
- +0.0s Reveal card [fix] at R3: "Fix" — "if qty > 0 { … }". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


## `03-core.declare` — Two ways to declare

- **Tag:** HOW IT WORKS
- **Time:** 0:20:59 (38.9s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, rule cards right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `decl.go` (body of func main)

```go
var total int
count := 3
count, err := strconv.Atoi("5")
fmt.Println(total, count, err)
```

**Panel B** — title bar `decl_bad.go` (body of func main)

```go
count := 3
count := 4
fmt.Println(count)
```

**`03-core.declare.c0`** @0.0s (4.2s) — “Inside a function, you have two ways to create a variable.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`03-core.declare.c1`** @4.2s (4.6s) — “Use var when you want the zero value, or want to spell out the type.”
- +0.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [a] at R1: "var total int" — "Zero value or explicit type". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`03-core.declare.c2`** @8.8s (4.7s) — “Use the short form when the value on the right makes the type obvious.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [b] at R2: "count := 3" — "Everyday choice inside functions". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`03-core.declare.c3`** @13.4s (4.5s) — “Go infers the type from the value. Here count becomes an int.”
- +0.0s Add to [b]: "inferred type: int".

**`03-core.declare.c4`** @17.9s (4.3s) — “The short form needs at least one new variable on the left.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.

**`03-core.declare.c5`** @22.2s (3.8s) — “Here the error is new, so count is simply updated.”
- +0.0s Type into the terminal box (OUTPUT): "0 5 <nil>".

**`03-core.declare.c6`** @25.9s (6.0s) — “If nothing is new, the compiler stops you. Use a plain equals sign instead.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 2 (coral); other lines of that panel dim to opacity 0.82.
- +2.0s Type into the terminal box (ERROR, coral): "no new variables on left side of :=".

**`03-core.declare.c7`** @31.9s (5.6s) — “Outside functions, at package level, only var and const are allowed.”
- +0.0s Reveal card [c] at R3: "Package level" — "var or const only". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


## `03-core.numbers` — Choosing a number type

- **Tag:** HOW IT WORKS
- **Time:** 0:21:38 (42.1s)
- **Layout:** `table` — Full-width table in v4 .dec-table style.
- **Stage:** Table with three columns. A small jug icon grows with each row.
- **Analogy:** Measuring jugs of fixed sizes.

**`03-core.numbers.c0`** @0.0s (5.2s) — “Go has integers in several fixed sizes, like a set of measuring jugs.”
- +0.0s Reveal table header: "Type" / "Range" / "Use for".

**`03-core.numbers.c1`** @5.2s (3.5s) — “An eight bit integer holds only a small range.”
- +0.0s Reveal table row [n1] with cells "int8" / "-128 to 127" / "Tiny values"; spotlight it and release the previous row's spotlight.

**`03-core.numbers.c2`** @8.7s (4.2s) — “The number in the name is how many bits the value uses.”
- +0.0s Highlight the "8" in int8.

**`03-core.numbers.c3`** @12.9s (3.9s) — “Thirty-two bits reach about two billion in each direction.”
- +0.0s Reveal table row [n2] with cells "int32" / "about ±2.1 billion" / "Compact counters"; spotlight it and release the previous row's spotlight.

**`03-core.numbers.c4`** @16.8s (5.7s) — “Sixty-four bits are the safe home for money in cents and for database IDs.”
- +0.0s Reveal table row [n3] with cells "int64" / "about ±9.2 × 10^18" / "Money, IDs, timestamps"; spotlight it and release the previous row's spotlight.

**`03-core.numbers.c5`** @22.5s (4.4s) — “Unsigned versions drop the negatives and double the upper limit.”
- +0.0s Reveal table row [n4] with cells "uint8" / "0 to 255" / "Raw bytes"; spotlight it and release the previous row's spotlight.

**`03-core.numbers.c6`** @26.9s (3.5s) — “For everyday counting, prefer signed integers.”
- +0.0s Dim row n4 slightly.

**`03-core.numbers.c7`** @30.4s (5.2s) — “Plain int is 32 or 64 bits, depending on the platform.”
- +0.0s Reveal table row [n5] with cells "int" / "32 or 64 bits" / "Local counters and indexes"; spotlight it and release the previous row's spotlight.

**`03-core.numbers.c8`** @35.6s (5.1s) — “So use int locally, and a fixed size wherever data leaves your program.”
- +0.0s Reveal callout below the active area: "Local counting: int. Files, databases, protocols: fixed width.".


## `03-core.predict-conv` — Predict: mixing two integers

- **Tag:** PREDICT
- **Time:** 0:22:20 (41.0s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, placeholder right.
- **Analogy:** Two currencies that need an explicit exchange.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`03-core.predict-conv.c2`, ends @11.8s): The compile error, the verdict, the currency card and the fixed code.

**Panel A** — title bar `mix.go` (body of func main)

```go
var qty int = 5
var price int64 = 300
fmt.Println(qty * price)
```

**Panel B** — title bar `mix_fixed.go` (body of func main)

```go
var qty int = 5
var price int64 = 300
fmt.Println(int64(qty) * price)
```

**`03-core.predict-conv.c0`** @0.0s (4.6s) — “Quantity is an int. Price is a sixty-four bit integer.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1-2 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal diagram node [ph] at R: "?". Fade in and rise 12px over 0.35s.

**`03-core.predict-conv.c1`** @4.6s (2.9s) — “We multiply them. What happens?”
- +0.0s Highlight code panel A line(s) 3 (amber); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal amber question card: "Pause & Predict: What does this print, if anything?".

**`03-core.predict-conv.c2`** @7.8s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`03-core.predict-conv.c3`** @12.0s (6.3s) — “It does not compile. These are two distinct types, even on a 64 bit machine.”
- +0.0s Fade out [ph] over 0.3s.
- +1.0s Highlight code panel A line(s) 3 (coral); other lines of that panel dim to opacity 0.82.
- +2.0s Type into the terminal box (ERROR, coral): "invalid operation: qty * price (mismatched types int and int64)".

**`03-core.predict-conv.c4`** @18.3s (3.8s) — “Go never converts between numeric types silently.”
- +0.0s Reveal diagram node [rule] at R1: "int ≠ int64". Fade in and rise 12px over 0.35s.

**`03-core.predict-conv.c5`** @22.0s (4.6s) — “Treat them like two currencies. You must exchange one first.”
- +0.0s Reveal card [cur] at R2: "Exchange first" — "T(value) converts explicitly". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`03-core.predict-conv.c6`** @26.7s (3.7s) — “This keeps every conversion visible to the reader.”
- +0.0s Spotlight [cur] (accent border and glow); release any earlier spotlight.

**`03-core.predict-conv.c7`** @30.3s (3.8s) — “Convert the quantity, and the multiplication works.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Type into the terminal box (OUTPUT): "1500".

**`03-core.predict-conv.c8`** @34.1s (5.5s) — “Be careful going the other way. A large value may not fit a smaller type.”
- +0.0s Reveal amber warning card [nar] at R3: "Narrowing" — "int64 → int8 can lose data". Fade in and rise 12px over 0.35s.


## `03-core.floats` — Why money lives in cents

- **Tag:** TRAP
- **Time:** 0:23:01 (36.7s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: a coin illustration and a comparison of two values.
- **Analogy:** Trying to pay one third of a dollar with coins.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `money.go` (body of func main)

```go
a, b := 0.1, 0.2
fmt.Println(a + b)
fmt.Println(a + b == 0.3)

x, y := int64(10), int64(20)
fmt.Println(x+y == 30)
```

**`03-core.floats.c0`** @0.0s (5.0s) — “Floating point numbers look natural for prices. They are a trap.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.

**`03-core.floats.c1`** @5.0s (3.1s) — “Add ten cents and twenty cents as floats.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "0.30000000000000004".

**`03-core.floats.c2`** @8.0s (5.2s) — “The answer is very close to 0.3, but not equal to it.”
- +0.0s Highlight code panel A line(s) 3 (coral); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "false".
- +2.0s Reveal diagram node [cmp] at R1: "0.30000000000000004 ≠ 0.3". Fade in and rise 12px over 0.35s.

**`03-core.floats.c3`** @13.2s (6.5s) — “Computers store floats in binary. Many decimal fractions cannot be stored exactly.”
- +0.0s Reveal card [why] at R2: "Like paying 1/3 of a dollar" — "Coins cannot make that amount exactly". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`03-core.floats.c4`** @19.7s (6.2s) — “It is like paying a third of a dollar in coins. You get close, never exact.”
- +0.0s Spotlight [why] (accent border and glow); release any earlier spotlight.

**`03-core.floats.c5`** @25.8s (4.8s) — “Store money as whole cents in an integer, and the math is exact.”
- +0.0s Highlight code panel A line(s) 5-6 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "true".
- +2.0s Reveal green success card [fix] at R3: "10 + 20 == 30" — "Exact integer cents". Fade in and rise 12px over 0.35s.

**`03-core.floats.c6`** @30.7s (4.6s) — “Floats are still great for measurements, graphics, and science.”
- +0.0s Add under [fix]: "float64 is fine for measurements and graphics".


## `03-core.strings` — Strings are bytes

- **Tag:** 80/20 - VITAL FEW
- **Time:** 0:23:38 (50.2s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: a row of five wagons showing bytes, with four character labels above them.
- **Analogy:** A train of cargo wagons, where some passengers need two wagons.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `text.go` (body of func main)

```go
s := "café"
fmt.Println(len(s))
fmt.Println(len([]rune(s)))
fmt.Println(s[0])
```

**`03-core.strings.c0`** @0.0s (7.9s) — “In Go, a string is a read-only sequence of bytes. Text is usually encoded as UTF-8.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.

**`03-core.strings.c1`** @7.9s (4.6s) — “Picture a train of wagons. Each wagon carries one byte.”
- +0.0s Reveal diagram node [w] at R1: "[ c ][ a ][ f ][ é · · ]". Fade in and rise 12px over 0.35s.
- +1.0s Draw five wagons with byte values 99, 97, 102, 195, 169 and indexes 0 to 4. The label "é" spans wagons 3 and 4.

**`03-core.strings.c2`** @12.5s (4.9s) — “Plain English letters take one wagon. The accented letter takes two.”
- +0.0s Highlight wagons 3 and 4 in amber.

**`03-core.strings.c3`** @17.4s (4.6s) — “So the length of this string is five, because length counts bytes.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "5".
- +2.0s Reveal diagram node [l1] at R2: "len(s) = 5 bytes". Fade in and rise 12px over 0.35s.

**`03-core.strings.c4`** @22.0s (5.0s) — “A rune is one Unicode code point. Counting runes gives four.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "4".
- +2.0s Reveal diagram node [l2] at R3: "len([]rune(s)) = 4 runes". Fade in and rise 12px over 0.35s.

**`03-core.strings.c5`** @26.9s (7.4s) — “One character on screen can occasionally combine several code points, but runes cover most needs.”
- +0.0s Add a muted hint to [l2]: "a rune is a code point".

**`03-core.strings.c6`** @34.3s (4.8s) — “Indexing a string gives you a single byte, which prints as a number.”
- +0.0s Highlight code panel A line(s) 4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "99".
- +2.0s Reveal diagram node [l3] at R4: "s[0] = 99 (byte 'c')". Fade in and rise 12px over 0.35s.

**`03-core.strings.c7`** @39.1s (4.5s) — “And you cannot change a byte in place. Strings are immutable.”
- +0.0s Reveal coral callout below the active area: "s[0] = 'C' does not compile: strings are immutable.".

**`03-core.strings.c8`** @43.7s (5.1s) — “Joining two strings gives you a new string and leaves the originals alone.”
- +0.0s Show "a + b → new string" near the alert.


## `03-core.predict-range` — Predict: ranging over text

- **Tag:** PREDICT
- **Time:** 0:24:28 (43.2s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. After reveal, six wagons and a moving cursor.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`03-core.predict-range.c3`, ends @17.8s): All printed indexes, the wagon diagram and the explanation.

**Panel A** — title bar `walk.go` (body of func main)

```go
for i, r := range "né€!" {
	fmt.Printf("%d:%c ", i, r)
}
```

**`03-core.predict-range.c0`** @0.0s (4.0s) — “A range loop over a string gives an index and a rune.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Reveal diagram node [ph] at R: "?". Fade in and rise 12px over 0.35s.

**`03-core.predict-range.c1`** @4.0s (6.9s) — “This text has four characters. The second takes two bytes, and the euro sign takes three.”
- +0.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.

**`03-core.predict-range.c2`** @10.9s (2.7s) — “Which four indexes will be printed?”
- +0.0s Highlight code panel A line(s) 2 (amber); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal amber question card: "Pause & Predict: Which four values of i are printed?".

**`03-core.predict-range.c3`** @13.8s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`03-core.predict-range.c4`** @18.0s (4.0s) — “Zero, one, three, and six.”
- +0.0s Fade out [ph] over 0.3s.
- +1.0s Type into the terminal box (OUTPUT): "0:n 1:é 3:€ 6:!".
- +2.0s Draw seven wagons, indexes 0 to 6, grouped as n (0), é (1-2), € (3-5), ! (6).

**`03-core.predict-range.c5`** @22.1s (3.8s) — “The index is the byte position where each rune starts.”
- +0.0s A cursor hops across the wagons, stopping at 0, 1, 3 and 6.

**`03-core.predict-range.c6`** @25.9s (4.6s) — “An ordinary index loop would visit every single byte instead.”
- +0.0s Ghost cursor steps through all seven wagons one by one, labeled "for i < len(s): every byte".

**`03-core.predict-range.c7`** @30.5s (2.9s) — “That is why it jumps over the extra bytes.”
- +0.0s Reveal diagram node [j] at R2: "i = byte offset, r = rune". Fade in and rise 12px over 0.35s.

**`03-core.predict-range.c8`** @33.4s (4.5s) — “If you slice text by byte count, you can cut a character in half.”
- +0.0s Reveal amber warning card [cut] at R3: "Careful with s[:n]" — "It can split a multi-byte character". Fade in and rise 12px over 0.35s.

**`03-core.predict-range.c9`** @38.0s (3.8s) — “To cut by characters, convert to runes first.”
- +0.0s Reveal callout below the active area: "string([]rune(s)[:n]) cuts on rune boundaries.".


## `03-core.consts` — Constants and iota

- **Tag:** HOW IT WORKS
- **Time:** 0:25:11 (44.8s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: a ticket dispenser that issues numbered tickets.
- **Analogy:** A ticket machine at a deli counter.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `status.go` (package-level declarations)

```go
type Status int

const (
	Pending Status = iota
	Paid
	Shipped
)
```

**`03-core.consts.c0`** @0.0s (5.4s) — “Constants are fixed at compile time. They suit values that never change.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`03-core.consts.c1`** @5.4s (3.4s) — “Here we define our own type for order status.”
- +0.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [ty] at R1: "type Status int". Fade in and rise 12px over 0.35s.

**`03-core.consts.c2`** @8.8s (6.6s) — “Status is based on int, but it is a separate type. Mixing the two needs a conversion.”
- +0.0s Add to [ty]: "Status ≠ int".

**`03-core.consts.c3`** @15.4s (4.4s) — “Inside a constant block, iota works like a ticket machine.”
- +0.0s Highlight code panel A line(s) 4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [disp] at R2: "iota dispenser". Fade in and rise 12px over 0.35s.

**`03-core.consts.c4`** @19.8s (5.2s) — “The first line gets zero. Each following line gets the next number.”
- +0.0s Highlight code panel A line(s) 4-6 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [t1] at R3: "Pending = 0". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [t2] at R4: "Paid = 1". Fade in and rise 12px over 0.35s.
- +3.0s Reveal diagram node [t3] at R5: "Shipped = 2". Fade in and rise 12px over 0.35s.

**`03-core.consts.c5`** @25.0s (4.5s) — “The later lines repeat the same pattern and the same type.”
- +0.0s Type into the terminal box (OUTPUT): "0 1 2".

**`03-core.consts.c6`** @29.5s (3.3s) — “A new constant block starts again from zero.”
- +0.0s Reveal diagram node [reset] at R6: "New const block → iota = 0". Fade in and rise 12px over 0.35s.

**`03-core.consts.c7`** @32.8s (5.6s) — “Because the zero value is Pending, a fresh order starts in a sensible state.”
- +0.0s Reveal callout below the active area: "Choose the first constant so that 0 is a useful default.".

**`03-core.consts.c8`** @38.4s (5.0s) — “Named constants also replace mystery numbers scattered through the code.”
- +0.0s Show "if s == Paid" replacing a struck-through "if s == 1".


## `03-core.pointers` — Pointers: an address, not a copy

- **Tag:** MENTAL MODEL
- **Time:** 0:25:56 (39.4s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: a house-shaped box for the variable and a paper slip for the pointer.
- **Analogy:** A house and a slip of paper with its address.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `ptr.go` (body of func main)

```go
balance := 100
p := &balance
fmt.Println(*p)
*p = 250
fmt.Println(balance)
```

**`03-core.pointers.c0`** @0.0s (3.4s) — “A pointer holds the address of another value.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal diagram node [house] at R1: "balance = 100". Fade in and rise 12px over 0.35s.

**`03-core.pointers.c1`** @3.4s (6.3s) — “The ampersand takes that address. Think of writing a house address on a slip of paper.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [slip] at R2: "p *int → address of balance". Fade in and rise 12px over 0.35s.
- +2.0s Draw arrow from [slip] to [house] over 0.5s with label "points to" beside the line (never under it).

**`03-core.pointers.c2`** @9.7s (4.2s) — “The star follows the address and reads what is inside.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "100".

**`03-core.pointers.c3`** @13.9s (6.2s) — “In a type, the star means pointer. In an expression, it means follow the pointer.”
- +0.0s Reveal diagram node [legend] at R3: "*int = pointer type · *p = the value". Fade in and rise 12px over 0.35s.

**`03-core.pointers.c4`** @20.1s (4.5s) — “Assign through the pointer, and the original variable changes.”
- +0.0s Highlight code panel A line(s) 4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [house]: BEFORE "balance = 100" => AFTER "balance = 250" (crossfade 0.3s with a brief accent pulse).

**`03-core.pointers.c5`** @24.5s (3.3s) — “Now balance itself is 250.”
- +0.0s Highlight code panel A line(s) 5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "250".

**`03-core.pointers.c6`** @27.8s (5.7s) — “Go has no pointer arithmetic. You cannot step a pointer to the next address.”
- +0.0s Reveal callout below the active area: "No p++ or p+1 in safe Go.".

**`03-core.pointers.c7`** @33.5s (4.4s) — “And following a nil pointer crashes the program at runtime.”
- +0.0s Reveal coral callout below the active area: "var q *int; *q = 1 → panic: nil pointer dereference".


## `03-core.predict-copy` — Predict: two function calls

- **Tag:** PREDICT
- **Time:** 0:26:35 (49.1s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. After reveal, caller box and callee box.
- **Analogy:** Handing someone a photocopy versus handing them your address.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`03-core.predict-copy.c2`, ends @14.1s): Both outputs, the memory boxes and the verdict.

**Panel A** — title bar `pass.go` (declarations, then statements in func main; draw a thin divider after line 6)

```go
func addFee(v int) {
	v += 50
}
func addFeePtr(p *int) {
	*p += 50
}
total := 100
addFee(total)
fmt.Println(total)
addFeePtr(&total)
fmt.Println(total)
```

**`03-core.predict-copy.c0`** @0.0s (5.8s) — “Two functions each add a fee of 50. One takes a value, the other a pointer.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1-6 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal diagram node [ph] at R: "?". Fade in and rise 12px over 0.35s.

**`03-core.predict-copy.c1`** @5.8s (4.0s) — “Total starts at 100. What do the two prints show?”
- +0.0s Highlight code panel A line(s) 7-11 (amber); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal amber question card: "Pause & Predict: What are the two printed values?".

**`03-core.predict-copy.c2`** @10.1s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`03-core.predict-copy.c3`** @14.3s (3.4s) — “First 100, then 150.”
- +0.0s Fade out [ph] over 0.3s.
- +1.0s Type into the terminal box (OUTPUT): "100".
- +2.0s Type into the terminal box (OUTPUT): "150".

**`03-core.predict-copy.c4`** @17.7s (6.2s) — “Go always passes a copy. The first function gets a photocopy of the number.”
- +0.0s Highlight code panel A line(s) 8 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [caller] at R1: "total = 100". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [callee] at R2: "v = 100 (copy)". Fade in and rise 12px over 0.35s.

**`03-core.predict-copy.c5`** @23.8s (4.9s) — “It changes only its own copy, which disappears when it returns.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [callee]: BEFORE "v = 100 (copy)" => AFTER "v = 150 (copy)" (crossfade 0.3s with a brief accent pulse).

**`03-core.predict-copy.c6`** @28.7s (5.5s) — “The second function also gets a copy, but this time a copy of the address.”
- +0.0s Highlight code panel A line(s) 10 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [callee]: BEFORE "v = 150 (copy)" => AFTER "p = &total (copied address)" (crossfade 0.3s with a brief accent pulse).
- +2.0s Draw arrow from [callee] to [caller] over 0.5s.

**`03-core.predict-copy.c7`** @34.2s (3.1s) — “Following that address changes the original.”
- +0.0s Highlight code panel A line(s) 5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [caller]: BEFORE "total = 100" => AFTER "total = 150" (crossfade 0.3s with a brief accent pulse).

**`03-core.predict-copy.c8`** @37.2s (5.8s) — “Use values by default. Reach for a pointer when a change must be shared.”
- +0.0s Reveal callout below the active area: "Default to values. Use pointers to share mutation.".

**`03-core.predict-copy.c9`** @43.0s (4.7s) — “Copying small values is cheap, and it keeps surprises away.”
- +0.0s Spotlight [caller] (accent border and glow); release any earlier spotlight.


## `03-core.pick` — Which type for which job

- **Tag:** DECISION
- **Time:** 0:27:24 (23.7s)
- **Layout:** `table` — Full-width table in v4 .dec-table style.
- **Stage:** Three-column decision table.

**`03-core.pick.c0`** @0.0s (3.1s) — “Here is a quick guide for everyday choices.”
- +0.0s Reveal table header: "Need" / "Type" / "Why".

**`03-core.pick.c1`** @3.1s (3.4s) — “For a yes or no question, use a boolean.”
- +0.0s Reveal table row [a] with cells "Is it paid?" / "bool" / "Clear true or false"; spotlight it and release the previous row's spotlight.

**`03-core.pick.c2`** @6.5s (3.1s) — “For counters and positions, use int.”
- +0.0s Reveal table row [b] with cells "Loop counter" / "int" / "Simple and idiomatic"; spotlight it and release the previous row's spotlight.

**`03-core.pick.c3`** @9.6s (4.9s) — “For money and identifiers, use a fixed 64 bit integer.”
- +0.0s Reveal table row [c] with cells "Price, order ID" / "int64" / "Same range everywhere"; spotlight it and release the previous row's spotlight.

**`03-core.pick.c4`** @14.5s (4.6s) — “For a fixed set of states, define a named type with constants.”
- +0.0s Reveal table row [d] with cells "Order status" / "type Status int" / "Named, checked values"; spotlight it and release the previous row's spotlight.

**`03-core.pick.c5`** @19.1s (3.2s) — “And for sharing a change, use a pointer.”
- +0.0s Reveal table row [e] with cells "Shared update" / "*T" / "Reaches the original"; spotlight it and release the previous row's spotlight.


## `03-core.scenario` — One invoice, every choice

- **Tag:** HOW IT WORKS
- **Time:** 0:27:48 (27.6s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, an invoice card filling in on the right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `invoice.go` (declarations, then statements in func main; draw a thin divider after line 5)

```go
type Cents int64
type State int

const Draft State = 0
const Sent State = 1
total := Cents(1999)
var state State
var paid bool
fmt.Println(total, state, paid)
state = Sent
fmt.Println(state == Sent)
```

**`03-core.scenario.c0`** @0.0s (4.0s) — “Let us see these choices working together on one invoice.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Reveal diagram node [inv] at R1: "INVOICE". Fade in and rise 12px over 0.35s.

**`03-core.scenario.c1`** @4.0s (5.0s) — “The amount uses its own type, built on a 64 bit integer.”
- +0.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Highlight code panel A line(s) 6 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal diagram node [amt] at R2: "total: 1999 cents". Fade in and rise 12px over 0.35s.

**`03-core.scenario.c2`** @9.0s (5.0s) — “The state is a named type too, and its zero value means draft.”
- +0.0s Highlight code panel A line(s) 4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Highlight code panel A line(s) 7 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal diagram node [st] at R3: "state: Draft (0)". Fade in and rise 12px over 0.35s.

**`03-core.scenario.c3`** @14.0s (3.7s) — “The paid flag starts false without any setup.”
- +0.0s Highlight code panel A line(s) 8-9 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [pd] at R4: "paid: false". Fade in and rise 12px over 0.35s.
- +2.0s Type into the terminal box (OUTPUT): "1999 0 false".

**`03-core.scenario.c4`** @17.7s (3.9s) — “Moving the invoice forward reads almost like English.”
- +0.0s Highlight code panel A line(s) 10-11 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [st]: BEFORE "state: Draft (0)" => AFTER "state: Sent (1)" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "true".

**`03-core.scenario.c5`** @21.6s (4.6s) — “Good defaults and clear types do a lot of the documentation for you.”
- +0.0s Reveal callout below the active area: "Sensible zero values + named types = self-explaining code.".


## `03-core.recap` — Lesson recap

- **Tag:** RECAP
- **Time:** 0:28:16 (32.9s)
- **Layout:** `recap` — v4 three-column recap: col1 accent, col2 coral, col3 amber; callout is the bottom banner.
- **Stage:** Three columns as in v4.

**`03-core.recap.c0`** @0.0s (2.8s) — “Let us review the basics of types.”
- +0.0s Reveal card [v] at col1: "The Vital Few (80/20)". Fade in and rise 12px over 0.35s.
- +0.8s Reveal card [m] at col2: "Classic Mistakes". Fade in and rise 12px over 0.35s.
- +1.7s Reveal card [p] at col3: "Safe to Postpone". Fade in and rise 12px over 0.35s.

**`03-core.recap.c1`** @2.8s (5.2s) — “Every type has a zero value, and conversions are always explicit.”
- +0.0s Add bullet to column [v]: "Zero values everywhere".
- +1.0s Add bullet to column [v]: "Explicit conversions: int64(x)".

**`03-core.recap.c2`** @8.0s (5.2s) — “Strings are bytes, money is integer cents, and arguments are copies.”
- +0.0s Add bullet to column [v]: "len(s) counts bytes".
- +1.0s Add bullet to column [v]: "Money in int64 cents".
- +2.0s Add bullet to column [v]: "Pass by value, always".

**`03-core.recap.c3`** @13.2s (4.0s) — “Avoid floats for money and counting characters with length.”
- +0.0s Add bullet to column [m]: "float64 for money".
- +1.0s Add bullet to column [m]: "len(s) as a character count".

**`03-core.recap.c4`** @17.2s (3.1s) — “And never follow a pointer that might be nil.”
- +0.0s Add bullet to column [m]: "Dereferencing a nil pointer".

**`03-core.recap.c5`** @20.3s (7.5s) — “Safe to postpone: untyped constants, bit shifts, raw strings, and rarer number types.”
- +0.0s Add bullet to column [p]: "Typed vs untyped constants".
- +1.0s Add bullet to column [p]: "iota bit shifts, raw strings".
- +2.0s Add bullet to column [p]: "new(T) and rarer types".

**`03-core.recap.c6`** @27.8s (3.6s) — “Next, we group values into collections.”
- +0.0s Reveal callout below the active area: "✓ 01.03 Complete · Next: 01.04 Working with Collections".


---

# 04-core — 01.04 Working with Collections

Accent `#32C7B0` · header `BASIC / MODULE.01 · 04 / 06` · lit progress dot: 4 · starts 0:28:49 · length 11:32.9


## `04-core.scene0_divider` — Working with Collections

- **Tag:** LESSON DIVIDER
- **Time:** 0:28:49 (12.8s)
- **Reuse unchanged:** v4 scene index 0 (`scene0_divider`, element `#scene-0`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

On-screen text (extracted): BASIC / MODULE.01 · LESSON 04 / 06 · 01.04 · Working with Collections · Arrays, slices, maps, structs — and how Go shares memory. · [N]TArray · []TSlice · map[K]VMap · struct{}Struct

- `04-core.scene0_divider.c0` @0.5s: Lesson 01.04: Working with Collections.
- `04-core.scene0_divider.c1` @4.9s: Arrays, slices, maps, structs — and how Go shares memory under the hood.

## `04-core.scene1_roadmap` — Four containers, four contracts

- **Tag:** ROADMAP
- **Time:** 0:29:01 (35.3s)
- **Reuse unchanged:** v4 scene index 1 (`scene1_roadmap`, element `#scene-1`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

On-screen text (extracted): Array · [3]int · The Egg Carton · Fixed length baked into its type. Assignment copies every single element in full. · Value semanticsFixed size · Slice · []int · Window Over a Shared Shelf · Tiny 3-field header (ptr, len, cap) viewing a backing array. Your daily Go workhorse. · 80/20 DefaultShares backing array · Map · map[K]V · The Cloakroom · Key-to-value lookup by hash. Fast O(1) access, zero-value is nil, random iteration order. · Reference handleMust make() before write · Struct · struct { ... } · Form With Named Boxes · Fixed set of named, typed fields for one cohesive record. Checked at compile time. · Value copy (shallow!)Type-safe fields · Core Mental Model: Know what copies values vs. what shares memory — and subtle Go bugs vanish.

- `04-core.scene1_roadmap.c0` @0.0s: Almost every Go program gathers data into one of four built-in containers.
- `04-core.scene1_roadmap.c1` @5.5s: An array is an egg carton: fixed length baked into its type, copied in full.
- `04-core.scene1_roadmap.c2` @11.3s: A slice is a movable window over a shared shelf. It is your daily workhorse.
- `04-core.scene1_roadmap.c3` @17.1s: A map is a cloakroom: hand over a key, get back a value in constant time.
- `04-core.scene1_roadmap.c4` @22.8s: And a struct is a printed form with named, typed boxes for a single record.
- `04-core.scene1_roadmap.c5` @28.3s: Know which ones copy data and which ones share memory, and subtle bugs vanish.

## `04-core.scene2_array` — Array: the egg carton

- **Tag:** MENTAL MODEL
- **Time:** 0:29:37 (44.6s)
- **Reuse unchanged:** v4 scene index 2 (`scene2_array`, element `#scene-2`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

```go
fixed := [3]int{10, 20, 30}
copied := fixed // full value copy!
copied[0] = 99
fmt.Println(fixed[0], copied[0])
// Output: 10  99
```

On-screen text (extracted): array_copy.go · Length is part of the type: [3]int and [4]int are completely different, incompatible types. · Because arrays can't grow and copy every element on assignment, you'll use slices 95% of the time. · MEMORY MODEL — EGG CARTON VALUE COPY · fixed · [3]int · [0] · 10 · [1] · 20 · [2] · 30 · COPIES ENTIRE CARTON · copied · [3]int (independent) · [0] · 10 · [1] · 20 · [2] · 30 · fixed[0] STAYS 10 ✓ · [3]int ≠ [4]int (compile-time type mismatch)

- `04-core.scene2_array.c0` @0.0s: Start with an array. Picture a three-slot egg carton sitting directly in memory.
- `04-core.scene2_array.c1` @5.8s: On the left, fixed holds three integers: 10, 20, and 30.
- `04-core.scene2_array.c2` @11.8s: When you assign copied equals fixed, Go copies the entire carton, element by element.
- `04-core.scene2_array.c3` @18.3s: Now change copied slot zero to 99.
- `04-core.scene2_array.c4` @21.6s: Watch the right: copied updates to 99, while fixed slot zero stays untouched at 10.
- `04-core.scene2_array.c5` @28.3s: One crucial rule: length is part of the type. A three-int array and a four-int array are completely different types.
- `04-core.scene2_array.c6` @36.7s: Because arrays cannot grow and always copy everything, you rarely use them directly in Go.

## `04-core.scene3_slice` — Slice: a header over a shelf

- **Tag:** 80/20 - VITAL FEW
- **Time:** 0:30:21 (63.6s)
- **Reuse unchanged:** v4 scene index 3 (`scene3_slice`, element `#scene-3`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

```go
s := make([]int, 3, 6)
s[0], s[1], s[2] = 10, 20, 30
// len(s) == 3, cap(s) == 6
t := s[1:3]
// len(t) == 2, cap(t) == 5
```

On-screen text (extracted): slice_header.go · NIL SLICE vs. EMPTY SLICE · var a []int // nil → encoding/json: null · b := []int{} // non-nil → encoding/json: [] · Both have len 0 and accept append (json/v2 defaults differ). · 80/20 MENTAL MODEL — SLICE HEADER OVER A SHARED SHELF · slice header s (24 bytes) · ptr · 0xA00 · len · 3 · cap · 6 · subslice t := s[1:3] · ptr · 0xA08 · len · 2 · cap · 5 · BACKING ARRAY (6-SLOT SHELF) · [0] · 10 · [1] · 20 · [2] · 30 · [3] · spare · [4] · spare · [5] · spare · len(s) = 3 (readable elements) · cap(s) = 6 (total shelf slots before reallocating) · t points to slot [1] — SAME SHELF!

- `04-core.scene3_slice.c0` @0.0s: When you see the 80/20 tag, lock this screen into memory.
- `04-core.scene3_slice.c1` @4.2s: A slice is not the elements themselves. It is a tiny three-field header.
- `04-core.scene3_slice.c2` @9.8s: Look at the header on the right: a pointer to a backing array, a length, and a capacity.
- `04-core.scene3_slice.c3` @16.2s: Here, make allocates a six-slot shelf, with three active slots filled: 10, 20, and 30.
- `04-core.scene3_slice.c4` @24.2s: The turquoise bracket shows length: three elements you can read right now.
- `04-core.scene3_slice.c5` @29.2s: The dashed amber bracket shows capacity: six total slots before Go must allocate a bigger shelf.
- `04-core.scene3_slice.c6` @36.8s: Now slice it: t equals s from index one to three.
- `04-core.scene3_slice.c7` @41.0s: Notice what happens: t gets its own header, pointing into slot one of the exact same shelf.
- `04-core.scene3_slice.c8` @47.6s: Finally, a nil slice has no backing shelf, while an empty literal is non-nil — both have length zero, work with append, and marshal to null versus empty brackets in standard encoding/json.

## `04-core.scene4_append` — append: moving house

- **Tag:** HOW IT WORKS
- **Time:** 0:31:25 (54.9s)
- **Reuse unchanged:** v4 scene index 4 (`scene4_append`, element `#scene-4`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

```go
s := []int{10, 20, 30, 40}
// len == 4, cap == 4 (FULL!)
s = append(s, 50)
// len == 5, cap == 8 (moved!)
```

On-screen text (extracted): append_grow.go · Golden Rule: Always assign the return value back: · s = append(s, x) · Because append may return a brand-new header pointing to a new array! · MEMORY MODEL — APPEND MOVES HOUSE WHEN FULL · Old Backing Array (len=4, cap=4) · FULL! · 10 · 20 · 30 · 40 · 1. Grow (~2× small, ~1.25× large) 2. Copy 3. Append 50 · New Backing Array (cap = 8) · 10 · 20 · 30 · 40 · 50 · NEW HEADER RETURNED BY append() · ptr: 0xB40 | len: 5 | cap: 8

- `04-core.scene4_append.c0` @0.0s: What happens when you append to a slice whose shelf is already full?
- `04-core.scene4_append.c1` @4.2s: Here, s has length four and capacity four. Every slot on the shelf is taken.
- `04-core.scene4_append.c2` @10.4s: Now we call s equals append s, 50.
- `04-core.scene4_append.c3` @13.7s: Go cannot stretch the old array in place. Instead, it moves house.
- `04-core.scene4_append.c4` @19.3s: First, it allocates a bigger backing array — roughly double for small slices, tapering toward 1.25x as slices grow large. Here, four slots grow to eight.
- `04-core.scene4_append.c5` @32.1s: Next, it copies 10, 20, 30, and 40 across, and drops 50 into slot four.
- `04-core.scene4_append.c6` @40.0s: Finally, append returns an updated header pointing to the new shelf, with length five and capacity eight.
- `04-core.scene4_append.c7` @47.4s: That is why you must always assign the result back: s equals append s, x.

## `04-core.scene5_predict_slice` — Predict: append to a subslice

- **Tag:** PREDICT
- **Time:** 0:32:20 (49.1s)
- **Reuse unchanged:** v4 scene index 5 (`scene5_predict_slice`, element `#scene-5`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

```go
base := []int{10, 20, 30, 40, 50}
head := base[:3]
head = append(head, 999)
fmt.Println(base[3]) // 40 or 999?
```

On-screen text (extracted): append_subslice.go · Pause & Predict: What is cap(head), and does base[3] print 40 or 999? · TERMINAL OUTPUT · $ go run . → 999 · head had cap 5 (it had 2 spare slots): append grew head len to 4 and overwrote base[3]. · TRACE THE CODE — WHAT HAPPENS IN MEMORY? · base · ptr: 0xC00 | len: 5 | cap: 5 · head := base[:3] · ptr: 0xC00 | len: 3 | cap: ? · BACKING ARRAY (5 SLOTS) · [0] · 10 · [1] · 20 · [2] · 30 · [3] base[3] · 40 · [4] · 50 · head len = 3 · head cap = 5 (slots [3] & [4] were spare!) · OVERWROTE 40 → 999 IN PLACE! · 4 · PREDICT!

- `04-core.scene5_predict_slice.c0` @0.0s: Time for another active prediction. Trace this carefully.
- `04-core.scene5_predict_slice.c1` @4.5s: We start with base: five integers, 10 through 50, on one backing shelf.
- `04-core.scene5_predict_slice.c2` @10.5s: Line two takes a subslice: head equals base up to index three.
- `04-core.scene5_predict_slice.c3` @15.3s: Pause and check two things: what is head's capacity, and when line three appends 999 to head, what does base slot three print?
- `04-core.scene5_predict_slice.c4` @25.2s: *(silent countdown 4s)*
- `04-core.scene5_predict_slice.c5` @29.4s: head had capacity five — two spare slots! So append did not move house.
- `04-core.scene5_predict_slice.c6` @35.3s: Watch the right: head's length grows to four, and append writes 999 right over base's 40 in place.
- `04-core.scene5_predict_slice.c7` @43.7s: That is why base slot three prints 999.

## `04-core.scene6_safe_copies` — Safe copies & full slice expression

- **Tag:** HOW IT WORKS
- **Time:** 0:33:09 (57.5s)
- **Reuse unchanged:** v4 scene index 6 (`scene6_safe_copies`, element `#scene-6`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

On-screen text (extracted): 1Full Slice Expression (append-only guard) · head := base[:3:3] // append moves house · head[0] = 777 // base[0] is now 777 too! · Protects ONLY against append overwriting base[3]! Slots [0..2] are still shared with base — direct writes still mutate the original. · 2Explicit make + copy · dst := make([]int, len(src)) · copy(dst, src) · For full element isolation: allocates a brand-new backing shelf and copies elements across. Classic Go idiom with completely separate backing arrays. · 3Modern Go: slices.Clone · cloned := slices.Clone(src) // Go 1.21+ · One crisp line, preserves nil vs empty, fresh backing array. Shallow copy: for []*T or [][]int, inner pointers/slices are still shared!

- `04-core.scene6_safe_copies.c0` @0.0s: So how do you stop a subslice from silently corrupting your original data?
- `04-core.scene6_safe_copies.c1` @5.0s: Go gives you three tools — and one critical distinction.
- `04-core.scene6_safe_copies.c2` @8.9s: First, the full slice expression: base colon three colon three caps capacity at three, forcing append to move house.
- `04-core.scene6_safe_copies.c3` @18.2s: Careful: it protects only against append! Writing head slot zero equals 777 still changes base slot zero because slots zero to two are still shared.
- `04-core.scene6_safe_copies.c4` @30.6s: For full element isolation, allocate a fresh slice with make and copy the elements explicitly with built-in copy.
- `04-core.scene6_safe_copies.c5` @38.6s: Or in modern Go, call slices.Clone — one crisp line that allocates a brand-new backing array.
- `04-core.scene6_safe_copies.c6` @45.8s: Just remember: slices.Clone is a shallow copy. For slices of pointers or nested slices, inner targets are still shared.

## `04-core.scene7_range_slice` — Range over a slice: copy vs index

- **Tag:** 80/20 - VITAL FEW
- **Time:** 0:34:06 (51.9s)
- **Reuse unchanged:** v4 scene index 7 (`scene7_range_slice`, element `#scene-7`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

```go
// Loop 1: value 'it' is a COPY
for _, it := range items {
it.Price *= 2 // a COPY!
}
// Loop 2: index mutates ORIGINAL
for i := range items {
items[i].Price *= 2 // ORIGINAL!
}
```

On-screen text (extracted): range_copy_vs_index.go · 80/20 Rule: for _, v := range copies each element into v. Use items[i] when mutating in place! · MEMORY MODEL — RANGE VALUE COPY vs. INDEX MUTATION · items backing shelf (ORIGINAL structs) · items[0] · Name: "Mug" · Price: 500 · items[1] · Name: "Hat" · Price: 800 · COPIES struct into 'it' · it (detached temp copy) · Name: "Mug" · Price: 500 → 1000 · SHELF UNCHANGED! · items[0].Price is still 500 · ✓ items[i].Price *= 2 → MUTATES ORIGINAL IN PLACE! · items[0].Price: 500 → 1000 · items[1].Price: 800 → 1600

- `04-core.scene7_range_slice.c0` @0.0s: One more slice trap that trips up almost every Go newcomer: ranging over a slice to update elements.
- `04-core.scene7_range_slice.c1` @7.6s: Look at the first loop on the left: for underscore, it equals range items, it.Price times-equals two.
- `04-core.scene7_range_slice.c2` @15.3s: Each iteration copies the element into a detached temporary variable called it.
- `04-core.scene7_range_slice.c3` @20.6s: Watch the right: you are doubling the price on that temporary copy — the real slot on the shelf never changes!
- `04-core.scene7_range_slice.c4` @28.1s: Now look at the second loop: for i equals range items, items of i dot Price times-equals two.
- `04-core.scene7_range_slice.c5` @35.5s: Indexing directly into items reaches straight into the backing shelf and mutates the original element in place.
- `04-core.scene7_range_slice.c6` @43.4s: Same core rule as always: range values are copies; index into the slice when you want to mutate.

## `04-core.scene8_map` — Map: the cloakroom

- **Tag:** MENTAL MODEL
- **Time:** 0:34:58 (40.2s)
- **Reuse unchanged:** v4 scene index 8 (`scene8_map`, element `#scene-8`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

```go
var m map[string]int // nil
x := m["go"] // safe → 0
m["go"] = 1 // RUNTIME PANIC!
m = make(map[string]int)
m["go"] = 1 // stored safely ✓
```

On-screen text (extracted): map_cloakroom.go · panic: assignment to entry in nil map. · Reading a nil map returns the zero value; writing crashes immediately. · MENTAL MODEL — THE CLOAKROOM RACK · var m map[string]int (nil) · No cloakroom rack exists yet in memory! · Read m["go"] → 0 (SAFE) · Write m["go"]=1 → PANIC! · make(map[string]int) — Cloakroom Rack Ready! · key: "go" · val: 1 · open hook · open hook

- `04-core.scene8_map.c0` @0.0s: Next up: maps. Think of a map as a cloakroom where every key is a ticket to a hook.
- `04-core.scene8_map.c1` @6.7s: Look at line one: var m map of string to int. Its zero value is nil.
- `04-core.scene8_map.c2` @12.4s: Reading from a nil map is actually safe: Go simply hands back the zero value, zero.
- `04-core.scene8_map.c3` @19.5s: But try to write m of go equals one into a nil map — instant runtime panic.
- `04-core.scene8_map.c4` @24.9s: There is no cloakroom rack yet to hang that coat on.
- `04-core.scene8_map.c5` @28.3s: Always initialize a map first with make or a map literal.
- `04-core.scene8_map.c6` @32.6s: Once the rack exists, writing m of go equals one hangs the ticket cleanly and safely.

## `04-core.scene9_map_rules` — Map rules: comma-ok, keys & order

- **Tag:** HOW IT WORKS
- **Time:** 0:35:39 (68.8s)
- **Reuse unchanged:** v4 scene index 9 (`scene9_map_rules`, element `#scene-9`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

On-screen text (extracted): 1Comma-ok & delete · Missing key returns zero value (0) — identical to a stored 0! · v, ok := m["go"] · // ok == true → exists · // ok == false → missing · delete(m, k) removes an entry — safe no-op even if k is absent. · 2Key Comparability · Every map key must support == comparison. · ✓ VALID KEYS · string, int, bool, comparable struct, · [N]T only if T is comparable · ✗ COMPILE ERROR · []T (slice), map[K]V, func · 3Random Order · for k, v := range m · Randomized — even between two loops in the same run! · // Deterministic (Go 1.23+): · keys := slices.Sorted( · maps.Keys(m), · ) · for _, k := range keys { ... } · 4 · Not Safe for Concurrent Writes: · Concurrent writes to a standard map crash with a fatal runtime error. · Use sync.Mutex or sync.Map

- `04-core.scene9_map_rules.c0` @0.0s: Four vital map rules will save you hours of debugging.
- `04-core.scene9_map_rules.c1` @3.8s: First: a missing key returns the value type's zero value, so missing looks identical to a stored zero.
- `04-core.scene9_map_rules.c2` @12.0s: Use comma-ok: v, ok equals m of go. Now ok is false when missing, true when present.
- `04-core.scene9_map_rules.c3` @19.8s: To remove an entry, call delete m, key — completely safe even when the key is missing.
- `04-core.scene9_map_rules.c4` @26.6s: Second: map keys must be comparable with double equals. Arrays work only if their element type T is comparable; slices, maps, and functions fail to compile.
- `04-core.scene9_map_rules.c5` @38.6s: Third: map iteration order is intentionally randomized — even between two range loops in the exact same run.
- `04-core.scene9_map_rules.c6` @47.1s: Need deterministic order? In Go 1.23 and later, call slices.Sorted over maps.Keys of m.
- `04-core.scene9_map_rules.c7` @55.8s: Fourth: a standard Go map is not safe for concurrent writes — concurrent writes crash with a fatal runtime error; use a mutex or sync.Map later.

## `04-core.scene10_struct` — Struct: a form with named boxes

- **Tag:** MENTAL MODEL
- **Time:** 0:36:47 (46.3s)
- **Reuse unchanged:** v4 scene index 10 (`scene10_struct`, element `#scene-10`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

```go
type Account struct {
ID           int
Owner        string
BalanceCents int
Active       bool
}
acc := Account{
ID: 1, Owner: "Marko",
BalanceCents: 2500,
}
```

On-screen text (extracted): account_struct.go · Best Practice: Always use named fields — readable and safe if fields are reordered later. · MENTAL MODEL — PRINTED FORM WITH NAMED BOXES · Account · COMPILER-CHECKED RECORD · ID (int) · 1 · Owner (string) · "Marko" · BalanceCents (int) · 2500 · Active (bool) — omitted → automatic zero value · false

- `04-core.scene10_struct.c0` @0.0s: Our fourth container is the struct: a printed form with fixed, named, typed boxes.
- `04-core.scene10_struct.c1` @6.9s: Here is our Account record, still storing money safely in integer cents.
- `04-core.scene10_struct.c2` @11.6s: Unlike a map, the compiler checks every field name and type before your code ever runs.
- `04-core.scene10_struct.c3` @17.8s: On line seven, we build an Account with a composite literal using named fields.
- `04-core.scene10_struct.c4` @23.3s: Watch the form on the right fill in: ID one, Owner Marko, BalanceCents 2500.
- `04-core.scene10_struct.c5` @30.4s: Notice what we left out: Active. Go automatically fills any omitted field with its zero value, false.
- `04-core.scene10_struct.c6` @38.2s: Always prefer named fields in struct literals so reordering fields later never breaks callers.

## `04-core.scene11_predict_struct` — Predict: copying a struct

- **Tag:** PREDICT
- **Time:** 0:37:34 (56.1s)
- **Reuse unchanged:** v4 scene index 11 (`scene11_predict_struct`, element `#scene-11`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

```go
type Order struct { Items []string }
a := Order{Items: []string{"book"}}
b := a
b.Items[0] = "pen"
fmt.Println(a.Items[0])
```

On-screen text (extracted): copy_struct.go · Pause & Predict: Does a.Items[0] print "book" or "pen"? · TERMINAL OUTPUT · $ go run . → pen · Fix: b.Items = slices.Clone(a.Items) · TRACE IN YOUR HEAD — WHAT HAPPENS IN MEMORY? · ? · Structs are values — b := a copies every field. · When b.Items[0] becomes "pen", · what does a.Items[0] hold? · a (Order) · Items (slice header) · ptr: 0xD10 | len: 1 | cap: 1 · b := a (Order) · Items (copied header!) · ptr: 0xD10 | len: 1 | cap: 1 · ONE SHARED BACKING ARRAY (0xD10) · [0] · "book" → "pen" · SHALLOW COPY: MUTATES BOTH a AND b! · 4 · PREDICT!

- `04-core.scene11_predict_struct.c0` @0.0s: Second active prediction. Structs are values, so assignment copies every field.
- `04-core.scene11_predict_struct.c1` @6.5s: Look at Order on the left: its Items field is a slice of strings.
- `04-core.scene11_predict_struct.c2` @11.4s: We create order a holding book, then assign b equals a.
- `04-core.scene11_predict_struct.c3` @15.9s: Next, line four sets b.Items slot zero to pen. What does fmt.Println of a.Items slot zero print? Pause and predict.
- `04-core.scene11_predict_struct.c4` @26.9s: *(silent countdown 4s)*
- `04-core.scene11_predict_struct.c5` @31.1s: It prints pen! Copying a struct copies its slice header, so both a and b still point to the exact same backing array.
- `04-core.scene11_predict_struct.c6` @40.5s: Watch the right: changing b.Items slot zero overwrites book with pen for both structs — a shallow copy.
- `04-core.scene11_predict_struct.c7` @48.5s: When you need full independence, explicitly clone the inner slice with slices.Clone.

## `04-core.scene12_decision` — Sets & choosing the right container

- **Tag:** DECISION
- **Time:** 0:38:30 (50.7s)
- **Reuse unchanged:** v4 scene index 12 (`scene12_decision`, element `#scene-12`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

On-screen text (extracted): BONUS IDIOM — GO SETS (0-BYTE VALUES) · Create, insert with struct{}{}, and check membership with comma-ok: · seen := map[string]struct{}{} · seen["go"] = struct{}{} // insert · _, ok := seen["go"] // true · When You Need... · Reach For · Why It Fits · Fixed size known at compile time · [N]T Array · Exact layout, value copy, e.g. SHA-256 [32]byte · Dynamic ordered list DEFAULT · []T Slice · Grows with append, lightweight header, idiomatic Go · Fast key lookup or Set · map[K]V Map · O(1) cloakroom lookup; map[K]struct{} for sets · Fixed group of named fields · struct{...} Struct · Compiler-checked schema for one domain record

- `04-core.scene12_decision.c0` @0.0s: One bonus idiom before we choose: Go has no built-in Set type.
- `04-core.scene12_decision.c1` @5.3s: Use a map to an empty struct: seen equals map of string to struct empty braces — zero-byte values.
- `04-core.scene12_decision.c2` @12.8s: Insert a member with seen of go equals struct empty braces empty braces, and test membership with underscore, ok equals seen of go.
- `04-core.scene12_decision.c3` @22.6s: Now, four rules for picking the right container in real code.
- `04-core.scene12_decision.c4` @26.8s: Fixed size known at compile time, like a 32-byte hash? Reach for an Array.
- `04-core.scene12_decision.c5` @32.8s: Dynamic ordered list of items? Slice is your default choice ninety-nine percent of the time.
- `04-core.scene12_decision.c6` @39.5s: Fast lookup by key or membership in a set? Use a Map. Fixed group of named fields for one entity? Always define a Struct.

## `04-core.scene13_recap` — Lesson recap

- **Tag:** RECAP
- **Time:** 0:39:20 (61.1s)
- **Reuse unchanged:** v4 scene index 13 (`scene13_recap`, element `#scene-13`) from `reference-01.04/renderer.html`. Layout, code, text and animation are defined there.

On-screen text (extracted): The Vital Few (80/20) · Arrays copy every element; length is part of the type. · Slices are 3-field headers over a shared shelf; for _, v := range yields a copy. · Always assign s = append(s, x); initialize maps with make(); read with comma-ok. · Model records with structs using named fields. · Classic Mistakes · Writing to a nil map → immediate runtime panic. · Appending to a slice parameter inside a function without returning the updated slice. · Appending to an uncapped subslice and corrupting the parent. · Mutating a range copy, assuming map order, or forgetting shallow struct copies. · Safe to Postpone · Custom sorting with slices.SortFunc & comparators. · Struct memory alignment & field padding optimization. · Concurrent maps (sync.Map / mutexes) & struct embedding. · ✓ 01.04 Complete · Next Lesson: 01.05 Creating Functions & Methods

- `04-core.scene13_recap.c0` @0.0s: Let's lock in Lesson 01.04 with our three-column recap.
- `04-core.scene13_recap.c1` @4.6s: The vital few: arrays copy everything; slices are three-field headers over a shared shelf, and range values are copies.
- `04-core.scene13_recap.c2` @14.2s: Always assign append back, initialize maps before writing, check presence with comma-ok, and model records with structs.
- `04-core.scene13_recap.c3` @23.4s: Classic mistakes to dodge: writing to a nil map, appending to a slice parameter inside a function without returning it, and uncapped subslices overwriting base.
- `04-core.scene13_recap.c4` @35.5s: Also watch mutating a range loop copy, assuming map order, or forgetting shallow struct copies.
- `04-core.scene13_recap.c5` @43.1s: Safe to postpone for now: custom sorting, struct memory padding, concurrent sync.Map, and struct embedding.
- `04-core.scene13_recap.c6` @52.0s: Collections mastered. Next up: Lesson 01.05, Creating Functions and Methods.

---

# 05-core — 01.05 Creating Functions and Methods

Accent `#AD91F5` · header `BASIC / MODULE.01 · 05 / 06` · lit progress dot: 5 · starts 0:40:22 · length 8:39.9


## `05-core.divider` — Creating Functions and Methods

- **Tag:** LESSON DIVIDER
- **Time:** 0:40:22 (12.7s)
- **Layout:** `divider` — v4 divider: centered stack; slide header hidden.
- **Stage:** Same divider design as v4, in this lesson's accent.

**`05-core.divider.c0`** @0.5s (5.0s) — “Lesson 01.05: Creating Functions and Methods.”
- +0.0s Reveal diagram node [eyebrow] at C-top: "BASIC / MODULE.01 · LESSON 05 / 06". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [badge] at C: "01.05". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [title] at C: "Creating Functions and Methods". Fade in and rise 12px over 0.35s.

**`05-core.divider.c1`** @5.5s (5.7s) — “Functions, errors, cleanup, and behavior attached to your own types.”
- +0.0s Reveal diagram node [sub] at C-below: "Functions, errors, cleanup and methods". Fade in and rise 12px over 0.35s.
- +1.0s Pills appear in a row: "(T, error)", "defer", "func (a *Account)", "embedding".


## `05-core.func` — Anatomy of a function

- **Tag:** HOW IT WORKS
- **Time:** 0:40:34 (43.2s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: a vending machine with input slots on top and an output tray below.
- **Analogy:** A vending machine with labeled slots in and a tray out.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `subtotal.go` (declarations, then statements in func main; draw a thin divider after line 3)

```go
func subtotal(price, qty int) int {
	return price * qty
}
fmt.Println(subtotal(450, 3))
```

**`05-core.func.c0`** @0.0s (4.3s) — “A function is a named piece of work with a clear contract.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Reveal diagram node [mach] at R2: "subtotal". Fade in and rise 12px over 0.35s.

**`05-core.func.c1`** @4.3s (5.6s) — “Without functions, the same pricing logic would be copied all over the shop.”
- +0.0s Show three faded duplicate snippets merging into the code panel.

**`05-core.func.c2`** @10.0s (5.8s) — “Think of a vending machine. Inputs go in the top, and a result drops out below.”
- +0.0s Reveal diagram node [in] at R1: "price, qty: int". Fade in and rise 12px over 0.35s.
- +1.0s Draw arrow from [in] to [mach] over 0.5s.

**`05-core.func.c3`** @15.8s (4.4s) — “Parameters come after the name, with the type written after each one.”
- +0.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.

**`05-core.func.c4`** @20.2s (4.5s) — “Neighbors of the same type can share it. Here both are integers.”
- +0.0s Underline "price, qty int" and show the hint "= price int, qty int".

**`05-core.func.c5`** @24.7s (3.3s) — “The result type comes after the parentheses.”
- +0.0s Reveal diagram node [res] at R3: "int". Fade in and rise 12px over 0.35s.
- +1.0s Draw arrow from [mach] to [res] over 0.5s.

**`05-core.func.c6`** @28.0s (4.5s) — “Call it with 450 cents and a quantity of three.”
- +0.0s Highlight code panel A line(s) 4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [in]: BEFORE "price, qty: int" => AFTER "price = 450, qty = 3" (crossfade 0.3s with a brief accent pulse).

**`05-core.func.c7`** @32.4s (4.4s) — “The body multiplies them and returns 1350.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [res]: BEFORE "int" => AFTER "1350" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "1350".

**`05-core.func.c8`** @36.8s (4.9s) — “As with any name, a capital first letter would export this function.”
- +0.0s Reveal callout below the active area: "subtotal stays in its package; Subtotal would be exported.".


## `05-core.errors` — Errors are return values

- **Tag:** 80/20 - VITAL FEW
- **Time:** 0:41:17 (51.2s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: a fork with a green success branch and a coral failure branch.
- **Analogy:** A courier who hands you either the parcel or a note explaining why not.
- **Code geometry:** left column 47%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `charge.go` (package-level declarations)

```go
func charge(bal, amt int) (int, error) {
	if amt > bal {
		return 0, errors.New("no funds")
	}
	return bal - amt, nil
}
```

**`05-core.errors.c0`** @0.0s (6.3s) — “This is the most important pattern in Go. A function can return several results.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.

**`05-core.errors.c1`** @6.3s (3.5s) — “By convention, the last result is an error.”
- +0.0s Reveal diagram node [sig] at R1: "(value, error)". Fade in and rise 12px over 0.35s.

**`05-core.errors.c2`** @9.8s (6.2s) — “The error type is a built-in interface. Anything that can describe a failure can be one.”
- +0.0s Add under [sig]: "error is a built-in interface".

**`05-core.errors.c3`** @16.0s (5.8s) — “Picture a courier. You get either your parcel, or a note saying what went wrong.”
- +0.0s Reveal green success card [good] at R2: "Success" — "(value, nil)". Fade in and rise 12px over 0.35s.
- +1.0s Reveal coral error card [fail] at R3: "Failure" — "(zero value, error)". Fade in and rise 12px over 0.35s.

**`05-core.errors.c4`** @21.8s (5.4s) — “If the amount is larger than the balance, we return zero and a new error.”
- +0.0s Highlight code panel A line(s) 2-3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Spotlight [fail] (accent border and glow); release any earlier spotlight.
- +2.0s Type into the terminal box (OUTPUT): "0 no funds".

**`05-core.errors.c5`** @27.2s (4.7s) — “On failure, the first result is normally the zero value.”
- +0.0s Emphasize "zero value" in [fail].

**`05-core.errors.c6`** @31.9s (3.9s) — “Otherwise we return the remaining balance and nil.”
- +0.0s Highlight code panel A line(s) 5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Spotlight [good] (accent border and glow); release any earlier spotlight.
- +2.0s Type into the terminal box (OUTPUT): "700 <nil>".

**`05-core.errors.c7`** @35.8s (3.0s) — “A nil error means that everything worked.”
- +0.0s Reveal diagram node [nilok] at R4: "err == nil → success". Fade in and rise 12px over 0.35s.

**`05-core.errors.c8`** @38.7s (5.7s) — “There are no hidden exceptions. The chance of failure is written in the signature.”
- +0.0s Reveal callout below the active area: "Expected failures travel back as error values.".

**`05-core.errors.c9`** @44.4s (5.3s) — “It adds lines to your code, but every failure path is in plain sight.”
- +0.0s Spotlight [sig] (accent border and glow); release any earlier spotlight.


## `05-core.check` — Check the error first

- **Tag:** TRAP
- **Time:** 0:42:09 (39.1s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, a two-step checklist right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `parse.go` (body of func main)

```go
cents, err := strconv.Atoi("12x")
if err != nil {
	fmt.Println("bad price:", err)
	return
}
fmt.Println("price:", cents)
```

**Panel B** — title bar `swallow.go` (body of func main)

```go
cents, _ := strconv.Atoi("12x")
fmt.Println("price:", cents)
```

**`05-core.check.c0`** @0.0s (4.9s) — “The caller has one duty: check the error before using the value.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal card [c1] at R1: "1. Check err" — "Right after the call". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`05-core.check.c1`** @4.9s (4.5s) — “Here the text is not a valid number, so parsing fails.”
- +0.0s Highlight code panel A line(s) 2-4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "bad price: strconv.Atoi: parsing "12x": invalid syntax".

**`05-core.check.c2`** @9.4s (5.6s) — “We handle it and leave. The value is only trusted below that check.”
- +0.0s Highlight code panel A line(s) 6 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [c2] at R2: "2. Then use cents" — "Only on the success path". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`05-core.check.c3`** @15.0s (4.8s) — “Put the check directly under the call, so no reader has to hunt for it.”
- +0.0s Spotlight [c1] (accent border and glow); release any earlier spotlight.

**`05-core.check.c4`** @19.8s (5.0s) — “You can throw an error away with an underscore. The compiler allows it.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 1 (coral); other lines of that panel dim to opacity 0.82.

**`05-core.check.c5`** @24.8s (4.2s) — “But now a broken input silently becomes a price of zero.”
- +0.0s Highlight code panel B line(s) 2 (coral); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "price: 0".
- +2.0s Reveal coral error card [c3] at R3: "Silent bug" — "A failed parse looks like a free item". Fade in and rise 12px over 0.35s.

**`05-core.check.c6`** @29.0s (4.1s) — “In real code, handle the error or pass it back up.”
- +0.0s Reveal callout below the active area: "Return errors from libraries. Log them at the edge, such as main.".

**`05-core.check.c7`** @33.2s (4.5s) — “Avoid logging an error and then carrying on as if nothing happened.”
- +0.0s Spotlight [c3] (accent border and glow); release any earlier spotlight.


## `05-core.variadic` — Any number of arguments

- **Tag:** HOW IT WORKS
- **Time:** 0:42:48 (45.2s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: a basket that collects the arguments into a slice.
- **Analogy:** A shopping basket at the checkout.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `sum.go` (declarations, then statements in func main; draw a thin divider after line 7)

```go
func sum(prices ...int) int {
	total := 0
	for _, p := range prices {
		total += p
	}
	return total
}
cart := []int{400, 600}
fmt.Println(sum(100, 250))
fmt.Println(sum(cart...))
fmt.Println(sum())
```

**`05-core.variadic.c0`** @0.0s (4.1s) — “Sometimes a function should accept any number of values.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`05-core.variadic.c1`** @4.1s (4.5s) — “Three dots before the type make the last parameter variadic.”
- +0.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [basket] at R1: "prices []int". Fade in and rise 12px over 0.35s.

**`05-core.variadic.c2`** @8.6s (5.4s) — “A function can have only one variadic parameter, and it must come last.”
- +0.0s Add under [basket]: "only one, always last".

**`05-core.variadic.c3`** @14.0s (6.6s) — “Inside the function, those values arrive together in one slice, like items in a basket.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.

**`05-core.variadic.c4`** @20.7s (3.7s) — “Pass two prices, and the basket holds two.”
- +0.0s Highlight code panel A line(s) 9 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [basket]: BEFORE "prices []int" => AFTER "prices = [100 250]" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "350".

**`05-core.variadic.c5`** @24.3s (4.8s) — “Already have a slice? Add three dots after it to pass it in.”
- +0.0s Highlight code panel A line(s) 10 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [basket]: BEFORE "prices = [100 250]" => AFTER "prices = [400 600]" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "1000".

**`05-core.variadic.c6`** @29.2s (4.5s) — “Without those dots, passing the slice is a compile error.”
- +0.0s Reveal coral callout below the active area: "sum(cart) does not compile.".

**`05-core.variadic.c7`** @33.7s (4.5s) — “Passing nothing is fine. The slice is simply empty.”
- +0.0s Highlight code panel A line(s) 11 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [basket]: BEFORE "prices = [400 600]" => AFTER "prices = [] (len 0)" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "0".

**`05-core.variadic.c8`** @38.2s (5.6s) — “You have used this already. The print function accepts any number of values.”
- +0.0s Underline "fmt.Println" on line 11.


## `05-core.defer` — defer: cleanup on the way out

- **Tag:** 80/20 - VITAL FEW
- **Time:** 0:43:33 (41.2s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: a vertical stack of plates.
- **Analogy:** A stack of plates: the last one placed is the first one taken.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `steps.go` (declarations, then statements in func main; draw a thin divider after line 5)

```go
func checkout() {
	defer fmt.Println("unlock cart")
	defer fmt.Println("close file")
	fmt.Println("save order")
}
checkout()
```

**`05-core.defer.c0`** @0.0s (4.8s) — “The defer keyword schedules a call for the moment the function exits.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`05-core.defer.c1`** @4.8s (4.0s) — “It runs however the function leaves, through any return.”
- +0.0s Reveal diagram node [rule] at R0: "Runs when the function exits". Fade in and rise 12px over 0.35s.

**`05-core.defer.c2`** @8.8s (5.1s) — “That keeps setup and cleanup side by side, where you can see both.”
- +0.0s Add under [rule]: "cleanup sits next to setup".

**`05-core.defer.c3`** @14.0s (4.9s) — “The first deferred call goes on the bottom of a stack, like a plate.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [p1] at stack-bottom: "unlock cart". Fade in and rise 12px over 0.35s.

**`05-core.defer.c4`** @18.8s (2.5s) — “The second one goes on top.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [p2] at stack-top: "close file". Fade in and rise 12px over 0.35s.

**`05-core.defer.c5`** @21.4s (2.5s) — “The normal body runs first.”
- +0.0s Highlight code panel A line(s) 4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "save order".

**`05-core.defer.c6`** @23.9s (5.6s) — “On exit, the top plate comes off first. Last in, first out.”
- +0.0s Change [p2]: BEFORE "close file" => AFTER "close file ✓" (crossfade 0.3s with a brief accent pulse).
- +1.0s Type into the terminal box (OUTPUT): "close file".
- +2.0s Change [p1]: BEFORE "unlock cart" => AFTER "unlock cart ✓" (crossfade 0.3s with a brief accent pulse).
- +3.0s Type into the terminal box (OUTPUT): "unlock cart".

**`05-core.defer.c7`** @29.5s (5.0s) — “The classic use is closing a file right after you open it successfully.”
- +0.0s Reveal card [use] at R4: "The classic pattern" — "defer f.Close() right after a successful open". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`05-core.defer.c8`** @34.5s (5.3s) — “Place it after the error check, so you only close a file that really opened.”
- +0.0s Expand [use] with: "f, err := os.Open(p) → if err != nil { return err } → defer f.Close()".


## `05-core.predict-defer` — Predict: a deferred print

- **Tag:** PREDICT
- **Time:** 0:44:14 (39.5s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. After reveal, a snapshot box and the variable box.
- **Code geometry:** left column 46%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`05-core.predict-defer.c2`, ends @12.0s): Both output lines, the saved-argument snapshot and the closure fix.

**Panel A** — title bar `later.go` (declarations, then statements in func main; draw a thin divider after line 6)

```go
func show() {
	price := 100
	defer fmt.Println("deferred:", price)
	price = 200
	fmt.Println("now:", price)
}
show()
```

**Panel B** — title bar `later_fix.go` (declarations, then statements in func main; draw a thin divider after line 5)

```go
func show() {
	price := 100
	defer func() { fmt.Println(price) }()
	price = 200
}
show()
```

**`05-core.predict-defer.c0`** @0.0s (4.2s) — “We defer a print of the price, then change the price.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 2-4 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal diagram node [ph] at R: "?". Fade in and rise 12px over 0.35s.

**`05-core.predict-defer.c1`** @4.2s (3.5s) — “What does this function print, and in what order?”
- +0.0s Reveal amber question card: "Pause & Predict: What is printed, and in what order?".

**`05-core.predict-defer.c2`** @8.0s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`05-core.predict-defer.c3`** @12.2s (4.2s) — “Now 200 comes first. Then deferred 100.”
- +0.0s Fade out [ph] over 0.3s.
- +1.0s Type into the terminal box (OUTPUT): "now: 200".
- +2.0s Type into the terminal box (OUTPUT): "deferred: 100".

**`05-core.predict-defer.c4`** @16.5s (4.8s) — “The call waits, but its arguments are evaluated immediately.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [snap] at R1: "Saved argument: 100". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [cur] at R2: "price = 100". Fade in and rise 12px over 0.35s.

**`05-core.predict-defer.c5`** @21.2s (4.2s) — “Think of it as taking a snapshot of the arguments right now.”
- +0.0s Camera-flash effect on [snap].

**`05-core.predict-defer.c6`** @25.4s (4.3s) — “Changing the variable later does not touch that saved value.”
- +0.0s Highlight code panel A line(s) 4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [cur]: BEFORE "price = 100" => AFTER "price = 200" (crossfade 0.3s with a brief accent pulse).

**`05-core.predict-defer.c7`** @29.7s (4.5s) — “To see the final value, wrap the print in a function literal.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 3 (active); other lines of that panel dim to opacity 0.82.

**`05-core.predict-defer.c8`** @34.2s (3.8s) — “That literal reads the variable when it finally runs.”
- +0.0s Type into the terminal box (OUTPUT): "200".


## `05-core.methods` — Methods and receivers

- **Tag:** MENTAL MODEL
- **Time:** 0:44:53 (38.9s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: an Account box with a method attached by a clip.
- **Analogy:** A name tag clipped onto a function, saying which type it works for.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `acct.go` (declarations, then statements in func main; draw a thin divider after line 7)

```go
type Account struct {
	Balance int
}

func (a Account) Dollars() int {
	return a.Balance / 100
}
acc := Account{Balance: 2500}
fmt.Println(acc.Dollars())
```

**`05-core.methods.c0`** @0.0s (3.2s) — “A method is a function attached to a type.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +0.9s Highlight code panel A line(s) 1-3 (active); other lines of that panel dim to opacity 0.82.
- +1.9s Reveal diagram node [acc] at R1: "Account { Balance: 2500 }". Fade in and rise 12px over 0.35s.

**`05-core.methods.c1`** @3.2s (5.4s) — “The attachment is the receiver, written in parentheses before the method name.”
- +0.0s Highlight code panel A line(s) 5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [m] at R2: "(a Account) Dollars()". Fade in and rise 12px over 0.35s.
- +2.0s Draw arrow from [m] to [acc] over 0.5s with label "attached to" beside the line (never under it).

**`05-core.methods.c2`** @8.5s (4.5s) — “It works like a name tag that says which type this function serves.”
- +0.0s Spotlight [m] (accent border and glow); release any earlier spotlight.

**`05-core.methods.c3`** @13.0s (4.0s) — “Inside the method, you reach the data through that receiver.”
- +0.0s Highlight code panel A line(s) 6 (active); other lines of that panel dim to opacity 0.82.

**`05-core.methods.c4`** @17.0s (5.7s) — “Methods can be attached to any type you define in your package, not only structs.”
- +0.0s Add a chip "works on type Cents int64 too" near [m].

**`05-core.methods.c5`** @22.7s (3.5s) — “Callers use a dot, just like reading a field.”
- +0.0s Highlight code panel A line(s) 9 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "25".

**`05-core.methods.c6`** @26.1s (6.0s) — “Keep receiver names short, one or two letters. Go does not use this or self.”
- +0.0s Reveal callout below the active area: "Use a, c or s. Not this or self.".

**`05-core.methods.c7`** @32.2s (5.3s) — “This is a value receiver, so the method works on a copy of the account.”
- +0.0s Reveal card [copy] at R3: "Value receiver (a Account)" — "The method gets a copy". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


## `05-core.predict-recv` — Predict: crediting an account

- **Tag:** PREDICT
- **Time:** 0:45:32 (43.6s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. After reveal, original and copy boxes.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`05-core.predict-recv.c2`, ends @11.6s): The output, the copied account box, the verdict and the pointer fix.

**Panel A** — title bar `credit.go` (declarations, then statements in func main; draw a thin divider after line 5)

```go
type Account struct{ Balance int }

func (a Account) Credit(c int) {
	a.Balance += c
}
acc := Account{Balance: 1000}
acc.Credit(500)
fmt.Println(acc.Balance)
```

**Panel B** — title bar `credit_fix.go` (declarations, then statements in func main; draw a thin divider after line 5)

```go
type Account struct{ Balance int }

func (a *Account) Credit(c int) {
	a.Balance += c
}
acc := Account{Balance: 1000}
acc.Credit(500)
fmt.Println(acc.Balance)
```

**`05-core.predict-recv.c0`** @0.0s (5.4s) — “An account starts with 1000. We credit 500 through this method.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 3-7 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal diagram node [ph] at R: "?". Fade in and rise 12px over 0.35s.

**`05-core.predict-recv.c1`** @5.4s (2.0s) — “What balance is printed?”
- +0.0s Highlight code panel A line(s) 8 (amber); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal amber question card: "Pause & Predict: What balance is printed?".

**`05-core.predict-recv.c2`** @7.6s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`05-core.predict-recv.c3`** @11.8s (2.1s) — “Still 1000.”
- +0.0s Fade out [ph] over 0.3s.
- +0.6s Type into the terminal box (OUTPUT): "1000".
- +1.2s Reveal diagram node [orig] at R1: "acc.Balance = 1000". Fade in and rise 12px over 0.35s.

**`05-core.predict-recv.c4`** @13.9s (5.2s) — “The value receiver copied the account, and only the copy was credited.”
- +0.0s Highlight code panel A line(s) 3-4 (coral); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [cp] at R2: "a.Balance = 1000 (copy)". Fade in and rise 12px over 0.35s.
- +2.0s Change [cp]: BEFORE "a.Balance = 1000 (copy)" => AFTER "a.Balance = 1500 (copy, discarded)" (crossfade 0.3s with a brief accent pulse).

**`05-core.predict-recv.c5`** @19.1s (5.3s) — “The fix is one character: a star, making it a pointer receiver.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Change [cp]: BEFORE "a.Balance = 1500 (copy, discarded)" => AFTER "a *Account → &acc" (crossfade 0.3s with a brief accent pulse).
- +3.0s Draw arrow from [cp] to [orig] over 0.5s.

**`05-core.predict-recv.c6`** @24.5s (3.2s) — “Now the method changes the original account.”
- +0.0s Highlight code panel B line(s) 7 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [orig]: BEFORE "acc.Balance = 1000" => AFTER "acc.Balance = 1500" (crossfade 0.3s with a brief accent pulse).
- +1.9s Type into the terminal box (OUTPUT): "1500".

**`05-core.predict-recv.c7`** @27.7s (5.8s) — “Go follows the pointer automatically, so you write the field access the same way.”
- +0.0s Highlight code panel B line(s) 4 (active); other lines of that panel dim to opacity 0.82.

**`05-core.predict-recv.c8`** @33.4s (4.4s) — “You still call it the same way. Go takes the address for you.”
- +0.0s Reveal callout below the active area: "acc.Credit(500) is shorthand for (&acc).Credit(500).".

**`05-core.predict-recv.c9`** @37.8s (4.4s) — “Whenever a change seems to vanish, check the receiver first.”
- +0.0s Spotlight [orig] (accent border and glow); release any earlier spotlight.


## `05-core.choose` — Choosing a receiver

- **Tag:** DECISION
- **Time:** 0:46:16 (33.2s)
- **Layout:** `table` — Full-width table in v4 .dec-table style.
- **Stage:** Two-column decision table.

**`05-core.choose.c0`** @0.0s (2.3s) — “So which receiver should you pick?”
- +0.0s Reveal table header: "Situation" / "Receiver".

**`05-core.choose.c1`** @2.3s (3.7s) — “If the method changes the value, use a pointer.”
- +0.0s Reveal table row [r1] with cells "The method mutates state" / "*T pointer"; spotlight it and release the previous row's spotlight.

**`05-core.choose.c2`** @6.0s (4.9s) — “If the struct is large, a pointer avoids copying it on every call.”
- +0.0s Reveal table row [r2] with cells "Large struct" / "*T pointer"; spotlight it and release the previous row's spotlight.

**`05-core.choose.c3`** @10.9s (5.1s) — “If one method needs a pointer, most Go code puts them all on pointers.”
- +0.0s Reveal table row [r3] with cells "Other methods already use *T" / "*T for consistency"; spotlight it and release the previous row's spotlight.

**`05-core.choose.c4`** @16.0s (6.0s) — “For small values that never change, a value receiver is simple and safe.”
- +0.0s Reveal table row [r4] with cells "Small, read-only value" / "T value"; spotlight it and release the previous row's spotlight.

**`05-core.choose.c5`** @22.0s (4.1s) — “The standard time type is a well-known example of that style.”
- +0.0s Add "e.g. time.Time" to row r4.

**`05-core.choose.c6`** @26.2s (5.6s) — “One caution: a copied struct still shares any slice or map inside it.”
- +0.0s Reveal coral callout below the active area: "A value receiver still shares inner slices and maps.".


## `05-core.predict-ptr` — Predict: a method on a pointer

- **Tag:** PREDICT
- **Time:** 0:46:49 (27.8s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. After reveal, pointer, original and copy boxes.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`05-core.predict-ptr.c2`, ends @12.3s): The output, the copied box and the explanation.

**Panel A** — title bar `ptrcall.go` (declarations, then statements in func main; draw a thin divider after line 5)

```go
type Account struct{ Balance int }

func (a Account) Bonus() {
	a.Balance += 50
}
p := &Account{Balance: 100}
p.Bonus()
fmt.Println(p.Balance)
```

**`05-core.predict-ptr.c0`** @0.0s (3.6s) — “This time the caller holds a pointer to the account.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 6 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal diagram node [ph] at R: "?". Fade in and rise 12px over 0.35s.

**`05-core.predict-ptr.c1`** @3.6s (4.5s) — “The method still has a value receiver. What is printed?”
- +0.0s Highlight code panel A line(s) 3-8 (amber); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal amber question card: "Pause & Predict: What balance is printed?".

**`05-core.predict-ptr.c2`** @8.3s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`05-core.predict-ptr.c3`** @12.5s (5.3s) — “One hundred. The receiver's declaration decides, not the caller.”
- +0.0s Fade out [ph] over 0.3s.
- +1.0s Type into the terminal box (OUTPUT): "100".
- +2.0s Reveal diagram node [o] at R1: "p → Balance = 100". Fade in and rise 12px over 0.35s.

**`05-core.predict-ptr.c4`** @17.8s (4.4s) — “Go follows the pointer and then copies the account for the method.”
- +0.0s Highlight code panel A line(s) 7 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [c] at R2: "a.Balance = 150 (copy)". Fade in and rise 12px over 0.35s.

**`05-core.predict-ptr.c5`** @22.2s (4.2s) — “So holding a pointer does not rescue a value receiver.”
- +0.0s Reveal callout below the active area: "The method signature decides whether data is copied.".


## `05-core.embed` — Composition instead of inheritance

- **Tag:** MENTAL MODEL
- **Time:** 0:47:17 (39.0s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: an outer brick containing an inner brick.
- **Analogy:** Snap-together toy bricks.
- **Code geometry:** left column 53%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `embed.go` (declarations, then statements in func main; draw a thin divider after line 8)

```go
type Wallet struct{ Cents int }

func (w Wallet) Funds() int { return w.Cents }

type Customer struct {
	Wallet
	Name string
}
c := Customer{Wallet: Wallet{900}}
fmt.Println(c.Funds())
```

**`05-core.embed.c0`** @0.0s (6.1s) — “Go has no classes and no inheritance. You build types like snap-together bricks.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1-3 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal diagram node [w] at R2: "Wallet · Funds()". Fade in and rise 12px over 0.35s.

**`05-core.embed.c1`** @6.1s (5.4s) — “Here a customer contains a wallet. The field has a type but no separate name.”
- +0.0s Highlight code panel A line(s) 5-8 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [c] at R1: "Customer "has a" Wallet". Fade in and rise 12px over 0.35s.

**`05-core.embed.c2`** @11.5s (2.1s) — “That is called embedding.”
- +0.0s Slide [w] inside the [c] box.

**`05-core.embed.c3`** @13.6s (5.3s) — “The wallet's fields and methods are promoted, so you can call them on the customer.”
- +0.0s Highlight code panel A line(s) 10 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "900".
- +2.0s Reveal diagram node [pr] at R3: "c.Funds() == c.Wallet.Funds()". Fade in and rise 12px over 0.35s.

**`05-core.embed.c4`** @18.9s (3.6s) — “You can still reach the inner value by its type name.”
- +0.0s Spotlight [pr] (accent border and glow); release any earlier spotlight.

**`05-core.embed.c5`** @22.5s (4.8s) — “But a customer is not a wallet. You cannot assign one to the other.”
- +0.0s Reveal coral error card [no] at R4: "Not a subtype" — "var w Wallet = c does not compile". Fade in and rise 12px over 0.35s.

**`05-core.embed.c6`** @27.3s (5.0s) — “Embedding is a convenient shortcut for composition, nothing more.”
- +0.0s Reveal callout below the active area: "Prefer "has a" over "is a". Interfaces come later.".

**`05-core.embed.c7`** @32.3s (5.2s) — “If the relationship is unclear, use an ordinary named field instead.”
- +0.0s Show the alternative chip "named field: Purse Wallet".


## `05-core.together` — Putting it together

- **Tag:** HOW IT WORKS
- **Time:** 0:47:56 (29.1s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, account state and result right.
- **Code geometry:** left column 55%; code 30px, line-height 1.3; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `withdraw.go` (declarations, then statements in func main; draw a thin divider after line 9)

```go
type Account struct{ Balance int }

func (a *Account) Withdraw(c int) (int, error) {
	if c > a.Balance {
		return 0, errors.New("no funds")
	}
	a.Balance -= c
	return a.Balance, nil
}
acc := &Account{Balance: 1000}
left, err := acc.Withdraw(300)
fmt.Println(left, err)
```

**`05-core.together.c0`** @0.0s (3.6s) — “Now combine the three big ideas in one method.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Reveal diagram node [acc] at R1: "acc.Balance = 1000". Fade in and rise 12px over 0.35s.

**`05-core.together.c1`** @3.6s (4.2s) — “The pointer receiver lets the withdrawal change the real account.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.

**`05-core.together.c2`** @7.8s (4.6s) — “The two results report either the new balance or a failure.”
- +0.0s Reveal diagram node [res] at R2: "(int, error)". Fade in and rise 12px over 0.35s.

**`05-core.together.c3`** @12.4s (3.8s) — “A guard at the top rejects amounts that are too large.”
- +0.0s Highlight code panel A line(s) 4-6 (active); other lines of that panel dim to opacity 0.82.

**`05-core.together.c4`** @16.2s (3.0s) — “We withdraw 300 from 1000.”
- +0.0s Highlight code panel A line(s) 11 (active); other lines of that panel dim to opacity 0.82.
- +0.9s Highlight code panel A line(s) 7 (active); other lines of that panel dim to opacity 0.82.
- +1.8s Change [acc]: BEFORE "acc.Balance = 1000" => AFTER "acc.Balance = 700" (crossfade 0.3s with a brief accent pulse).

**`05-core.together.c5`** @19.2s (3.6s) — “The caller receives 700 and no error.”
- +0.0s Highlight code panel A line(s) 12 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [res]: BEFORE "(int, error)" => AFTER "(700, nil)" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "700 <nil>".

**`05-core.together.c6`** @22.8s (4.9s) — “In real code, the caller would check that error before going on.”
- +0.0s Reveal callout below the active area: "Mutation → pointer. Failure → error. Resource → defer.".


## `05-core.recap` — Lesson recap

- **Tag:** RECAP
- **Time:** 0:48:25 (36.3s)
- **Layout:** `recap` — v4 three-column recap: col1 accent, col2 coral, col3 amber; callout is the bottom banner.
- **Stage:** Three columns as in v4.

**`05-core.recap.c0`** @0.0s (2.3s) — “Let us gather the essentials.”
- +0.0s Reveal card [v] at col1: "The Vital Few (80/20)". Fade in and rise 12px over 0.35s.
- +0.7s Reveal card [m] at col2: "Classic Mistakes". Fade in and rise 12px over 0.35s.
- +1.4s Reveal card [p] at col3: "Safe to Postpone". Fade in and rise 12px over 0.35s.

**`05-core.recap.c1`** @2.3s (4.2s) — “Return errors as the last result, and check them first.”
- +0.0s Add bullet to column [v]: "(value, error), check err first".

**`05-core.recap.c2`** @6.5s (3.7s) — “Defer cleanup right after acquiring a resource.”
- +0.0s Add bullet to column [v]: "defer runs last in, first out".

**`05-core.recap.c3`** @10.2s (5.0s) — “Use a pointer receiver to mutate, and compose instead of inheriting.”
- +0.0s Add bullet to column [v]: "*T receiver for mutation".
- +1.0s Add bullet to column [v]: "Composition over inheritance".

**`05-core.recap.c4`** @15.3s (4.5s) — “Avoid swallowed errors and mutation on a value receiver.”
- +0.0s Add bullet to column [m]: "Ignoring err with _".
- +1.0s Add bullet to column [m]: "Mutating a value receiver".

**`05-core.recap.c5`** @19.8s (4.0s) — “And remember that deferred arguments are captured early.”
- +0.0s Add bullet to column [m]: "Expecting defer to see later values".

**`05-core.recap.c6`** @23.9s (7.6s) — “Safe to postpone: named results, defer in loops, method sets, and functions as values.”
- +0.0s Add bullet to column [p]: "Named results, error wrapping".
- +1.0s Add bullet to column [p]: "defer inside loops".
- +2.0s Add bullet to column [p]: "Method sets, function values".

**`05-core.recap.c7`** @31.5s (3.4s) — “Next, we control the flow of a program.”
- +0.0s Reveal callout below the active area: "✓ 01.05 Complete · Next: 01.06 Controlling Program Flow".


---

# 06-core — 01.06 Controlling Program Flow

Accent `#70B7E8` · header `BASIC / MODULE.01 · 06 / 06` · lit progress dot: 6 · starts 0:49:01 · length 8:30.2


## `06-core.divider` — Controlling Program Flow

- **Tag:** LESSON DIVIDER
- **Time:** 0:49:01 (12.7s)
- **Layout:** `divider` — v4 divider: centered stack; slide header hidden.
- **Stage:** Same divider design as v4, in this lesson's accent.

**`06-core.divider.c0`** @0.5s (4.7s) — “Lesson 01.06: Controlling Program Flow.”
- +0.0s Reveal diagram node [eyebrow] at C-top: "BASIC / MODULE.01 · LESSON 06 / 06". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [badge] at C: "01.06". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [title] at C: "Controlling Program Flow". Fade in and rise 12px over 0.35s.

**`06-core.divider.c1`** @5.2s (5.9s) — “Branches, switches, loops, and what to do when things go badly wrong.”
- +0.0s Reveal diagram node [sub] at C-below: "Branches, switches, loops and panics". Fade in and rise 12px over 0.35s.
- +1.0s Pills appear in a row: "if", "switch", "for", "recover".


## `06-core.guard` — Guard clauses keep the path flat

- **Tag:** 80/20 - VITAL FEW
- **Time:** 0:49:14 (55.1s)
- **Layout:** `compare` — Two equal halves. L/R are the top cards; L2, L3 / R2.. stack beneath; B, B1.. span the bottom. Code panel A goes left, B right.
- **Stage:** Left: nested code. Right: flat code, then a straight road with two exit ramps.
- **Analogy:** Checkpoints along a straight road, each with an exit ramp.
- **Code geometry:** one panel per half; code 30px, line-height 1.45; tabs render as 2 spaces.

**Panel A** — title bar `nested.go` (package-level declarations)

```go
func pay(ok, valid bool) error {
	if ok {
		if valid {
			return charge()
		}
		return errInvalid
	}
	return errNotOK
}
```

**Panel B** — title bar `flat.go` (package-level declarations)

```go
func pay(ok, valid bool) error {
	if !ok {
		return errNotOK
	}
	if !valid {
		return errInvalid
	}
	return charge()
}
```

**`06-core.guard.c0`** @0.0s (5.1s) — “In Go, an if needs no parentheses, but the braces are required.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`06-core.guard.c1`** @5.1s (6.0s) — “On the left, each check nests deeper. The real work ends up buried inside.”
- +0.0s Highlight code panel A line(s) 4 (amber); other lines of that panel dim to opacity 0.82.

**`06-core.guard.c2`** @11.1s (5.0s) — “To learn what happens on failure, you have to search far below the condition.”
- +0.0s Highlight code panel A line(s) 8 (coral); other lines of that panel dim to opacity 0.82.

**`06-core.guard.c3`** @16.1s (3.8s) — “On the right is the same logic, written the Go way.”
- +0.0s Reveal code panel B in full (fade 0.35s).

**`06-core.guard.c4`** @19.9s (4.2s) — “Each problem is checked at the top and returned immediately.”
- +0.0s Highlight code panel B line(s) 2-7 (active); other lines of that panel dim to opacity 0.82.

**`06-core.guard.c5`** @24.2s (4.4s) — “The reader handles one concern at a time and can then forget it.”
- +0.0s Highlight code panel B line(s) 2-4 (active); other lines of that panel dim to opacity 0.82.

**`06-core.guard.c6`** @28.6s (3.4s) — “These early exits are called guard clauses.”
- +0.0s Spotlight [B] (accent border and glow); release any earlier spotlight.

**`06-core.guard.c7`** @32.0s (5.2s) — “Think of checkpoints on a straight road. Bad traffic takes an exit ramp.”
- +0.0s Below panel B, draw a straight horizontal road with two checkpoints and two downward exit ramps labeled "errNotOK" and "errInvalid".

**`06-core.guard.c8`** @37.2s (5.4s) — “Good traffic continues straight along the left edge. That is the happy path.”
- +0.0s Highlight code panel B line(s) 8 (active); other lines of that panel dim to opacity 0.82.
- +1.0s A green dot travels the full road to the end label "charge()".

**`06-core.guard.c9`** @42.5s (5.9s) — “The behavior is identical. The flat version is just much easier to review.”
- +0.0s Reveal callout below the active area: "Same behavior, less nesting.".

**`06-core.guard.c10`** @48.4s (5.3s) — “More return points are a small price for code you can scan from top to bottom.”
- +0.0s Highlight the left margin of panel B.


## `06-core.predict-init` — Predict: a variable inside if

- **Tag:** PREDICT
- **Time:** 0:50:09 (41.7s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. After reveal, a dashed scope box.
- **Code geometry:** left column 53%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`06-core.predict-init.c3`, ends @16.9s): The compile error, the scope boundary and the fixed code.

**Panel A** — title bar `scope.go` (body of func main)

```go
if n, err := strconv.Atoi("250"); err != nil {
	fmt.Println("bad input")
} else {
	fmt.Println("parsed", n)
}
fmt.Println(n)
```

**Panel B** — title bar `scope_fix.go` (body of func main)

```go
n, err := strconv.Atoi("250")
if err != nil {
	fmt.Println("bad input")
	return
}
fmt.Println(n)
```

**`06-core.predict-init.c0`** @0.0s (3.7s) — “An if statement can start with a short setup statement.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal diagram node [ph] at R: "?". Fade in and rise 12px over 0.35s.

**`06-core.predict-init.c1`** @3.7s (4.3s) — “The setup runs once, before the condition is tested.”
- +0.0s Label the two halves of line 1: "1. setup" and "2. condition".

**`06-core.predict-init.c2`** @8.0s (4.7s) — “After the whole if block, we print n again. What happens?”
- +0.0s Highlight code panel A line(s) 6 (amber); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal amber question card: "Pause & Predict: What happens when we build and run this?".

**`06-core.predict-init.c3`** @12.9s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`06-core.predict-init.c4`** @17.1s (5.0s) — “It does not compile. Outside the if, n does not exist.”
- +0.0s Fade out [ph] over 0.3s.
- +1.0s Highlight code panel A line(s) 6 (coral); other lines of that panel dim to opacity 0.82.
- +2.0s Type into the terminal box (ERROR, coral): "undefined: n".

**`06-core.predict-init.c5`** @22.1s (5.5s) — “Variables from the setup live only inside that if and its else branches.”
- +0.0s Reveal diagram node [scope] at R1: "Scope of n, err: if … else { … }". Fade in and rise 12px over 0.35s.

**`06-core.predict-init.c6`** @27.5s (4.4s) — “Keeping scope narrow means fewer names floating around the function.”
- +0.0s Spotlight [scope] (accent border and glow); release any earlier spotlight.

**`06-core.predict-init.c7`** @32.0s (4.5s) — “Use this form when you need the value only inside the branches.”
- +0.0s Reveal card [use] at R2: "if init" — "Best for short-lived values". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`06-core.predict-init.c8`** @36.5s (3.8s) — “If you need it afterwards, declare it before the if.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Type into the terminal box (OUTPUT): "250".


## `06-core.switch` — switch without surprises

- **Tag:** HOW IT WORKS
- **Time:** 0:50:51 (43.3s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: three station gates.
- **Analogy:** A train station where each ticket opens exactly one gate.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `ship.go` (body of func main)

```go
zone := "EU"
switch zone {
case "US", "CA":
	fmt.Println("500")
case "EU", "UK":
	fmt.Println("900")
default:
	fmt.Println("1500")
}
```

**`06-core.switch.c0`** @0.0s (5.5s) — “A switch picks one branch from several. Each case is like a station gate.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Reveal diagram node [g1] at R1: "US, CA → 500". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [g2] at R2: "EU, UK → 900". Fade in and rise 12px over 0.35s.
- +3.0s Reveal diagram node [g3] at R3: "default → 1500". Fade in and rise 12px over 0.35s.

**`06-core.switch.c1`** @5.5s (4.8s) — “One case can list several values, separated by commas.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.

**`06-core.switch.c2`** @10.2s (5.3s) — “Switch works with strings and other comparable values, not only integers.”
- +0.0s Underline the string "EU" on line 1.

**`06-core.switch.c3`** @15.6s (2.8s) — “Go checks the cases from top to bottom.”
- +0.0s Highlight code panel A line(s) 1-2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [g1]: BEFORE "US, CA → 500" => AFTER "US, CA → no match" (crossfade 0.3s with a brief accent pulse).

**`06-core.switch.c4`** @18.4s (4.3s) — “The second case matches, so only that body runs.”
- +0.0s Highlight code panel A line(s) 5-6 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [g2]: BEFORE "EU, UK → 900" => AFTER "EU, UK → 900 ✓" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "900".

**`06-core.switch.c5`** @22.7s (6.2s) — “Unlike C, execution does not fall into the next case. No break is needed.”
- +0.0s Change [g3]: BEFORE "default → 1500" => AFTER "default → skipped" (crossfade 0.3s with a brief accent pulse).

**`06-core.switch.c6`** @28.9s (4.4s) — “That removes a classic source of bugs from forgotten breaks.”
- +0.0s Draw a barrier line between [g2] and [g3].

**`06-core.switch.c7`** @33.3s (4.1s) — “The default branch catches anything you did not list.”
- +0.0s Reveal callout below the active area: "Add default when new values may appear later.".

**`06-core.switch.c8`** @37.4s (4.5s) — “The compiler does not force you to cover every possible value.”
- +0.0s Highlight code panel A line(s) 7-8 (active); other lines of that panel dim to opacity 0.82.


## `06-core.switch2` — switch as a cleaner if chain

- **Tag:** HOW IT WORKS
- **Time:** 0:51:34 (34.0s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, a ladder of conditions right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `tier.go` (body of func main)

```go
spent := 12000
switch {
case spent >= 10000:
	fmt.Println("gold")
case spent >= 5000:
	fmt.Println("silver")
default:
	fmt.Println("basic")
}
```

**`06-core.switch2.c0`** @0.0s (5.3s) — “Leave out the value after switch, and each case becomes its own condition.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.

**`06-core.switch2.c1`** @5.3s (3.8s) — “This replaces a long chain of else if branches.”
- +0.0s Reveal diagram node [l1] at R1: "spent >= 10000 ?". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [l2] at R2: "spent >= 5000 ?". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [l3] at R3: "otherwise". Fade in and rise 12px over 0.35s.

**`06-core.switch2.c2`** @9.1s (4.7s) — “It reads like a checklist, with every condition at the same depth.”
- +0.0s Highlight code panel A line(s) 3-8 (active); other lines of that panel dim to opacity 0.82.

**`06-core.switch2.c3`** @13.8s (3.7s) — “The first true case wins, and the rest are ignored.”
- +0.0s Highlight code panel A line(s) 3-4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [l1]: BEFORE "spent >= 10000 ?" => AFTER "12000 >= 10000 → true" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "gold".

**`06-core.switch2.c4`** @17.5s (4.9s) — “The silver condition is also true here, but it is never reached.”
- +0.0s Change [l2]: BEFORE "spent >= 5000 ?" => AFTER "never checked" (crossfade 0.3s with a brief accent pulse).

**`06-core.switch2.c5`** @22.4s (4.6s) — “So order matters. Put the strictest condition first.”
- +0.0s Reveal callout below the active area: "Order cases from most specific to least specific.".

**`06-core.switch2.c6`** @27.0s (5.6s) — “If the silver case came first, every gold customer would be labeled silver.”
- +0.0s Briefly show a ghost of [l2] above [l1] with a coral "wrong order" tag, then remove it.


## `06-core.loops` — One loop keyword: for

- **Tag:** HOW IT WORKS
- **Time:** 0:52:08 (45.8s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, four stacked cards right.
- **Analogy:** One adjustable wrench that replaces a drawer of tools.
- **Code geometry:** left column 44%; code 30px, line-height 1.3; tabs render as 2 spaces. Terminal at the bottom of the right column.

**Panel A** — title bar `loops.go` (body of func main)

```go
for i := 0; i < 3; i++ {
	fmt.Print(i, " ")
}
stock := 2
for stock > 0 {
	stock--
}
tries := 0
for {
	tries++
	if tries == 2 {
		break
	}
}
for i := range 3 {
	fmt.Print(i, " ")
}
```

**`06-core.loops.c0`** @0.0s (5.8s) — “Go has no while keyword. Every loop is a for, like one adjustable wrench.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`06-core.loops.c1`** @5.8s (4.6s) — “The classic form has a start, a condition, and a step.”
- +0.0s Highlight code panel A line(s) 1-3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [f1] at R1: "Counter" — "for i := 0; i < 3; i++". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +2.0s Type into the terminal box (OUTPUT): "0 1 2".

**`06-core.loops.c2`** @10.5s (6.5s) — “The start runs once. The condition is checked before each round, and the step after it.”
- +0.0s Annotate line 1 in sequence: "init", "check", "step".

**`06-core.loops.c3`** @16.9s (3.5s) — “Keep only the condition, and you have a while loop.”
- +0.0s Highlight code panel A line(s) 5-7 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [f2] at R2: "While-style" — "for stock > 0". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`06-core.loops.c4`** @20.4s (4.2s) — “Something inside must eventually make that condition false.”
- +0.0s Highlight code panel A line(s) 6 (active); other lines of that panel dim to opacity 0.82.

**`06-core.loops.c5`** @24.6s (4.8s) — “Leave out everything, and the loop runs until you break or return.”
- +0.0s Highlight code panel A line(s) 9-14 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [f3] at R3: "Forever" — "for { … break }". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`06-core.loops.c6`** @29.4s (3.0s) — “Always give an endless loop a clear way out.”
- +0.0s Highlight code panel A line(s) 12 (amber); other lines of that panel dim to opacity 0.82.

**`06-core.loops.c7`** @32.4s (5.7s) — “Since Go 1.22, you can also range over an integer to count from zero.”
- +0.0s Highlight code panel A line(s) 15-17 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [f4] at R4: "Go 1.22+" — "for i := range 3 → 0 1 2". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +2.0s Type into the terminal box (OUTPUT): "0 1 2".

**`06-core.loops.c8`** @38.1s (6.2s) — “Your go.mod file must declare version 1.22 or newer for this to work.”
- +0.0s Add "requires go 1.22 in go.mod" to [f4].


## `06-core.range` — Walking collections with range

- **Tag:** HOW IT WORKS
- **Time:** 0:52:54 (40.3s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: three cells and a running total.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `cart.go` (body of func main)

```go
cart := []int{300, 0, 450}
total := 0
for _, p := range cart {
	if p == 0 {
		continue
	}
	total += p
}
fmt.Println(total)
```

**`06-core.range.c0`** @0.0s (3.0s) — “To walk a collection, use range.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +0.6s Highlight code panel A line(s) 1-3 (active); other lines of that panel dim to opacity 0.82.
- +1.2s Reveal diagram node [cells] at R1: "[300] [0] [450]". Fade in and rise 12px over 0.35s.
- +1.8s Reveal diagram node [tot] at R2: "total = 0". Fade in and rise 12px over 0.35s.

**`06-core.range.c1`** @3.0s (4.6s) — “On a slice, range gives the index and a copy of the element.”
- +0.0s Reveal diagram node [sig] at R3: "for i, v := range s". Fade in and rise 12px over 0.35s.

**`06-core.range.c2`** @7.6s (2.9s) — “We skip the index with an underscore.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.

**`06-core.range.c3`** @10.5s (5.0s) — “If you write only one variable, you get the index, not the value.”
- +0.0s Add under [sig]: "for i := range s → index only".

**`06-core.range.c4`** @15.5s (3.2s) — “The first price is added to the total.”
- +0.0s Highlight code panel A line(s) 7 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [tot]: BEFORE "total = 0" => AFTER "total = 300" (crossfade 0.3s with a brief accent pulse).

**`06-core.range.c5`** @18.7s (4.2s) — “For the zero, continue skips straight to the next round.”
- +0.0s Highlight code panel A line(s) 4-5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Mark the middle cell "skipped" and jump the cursor to the third cell.

**`06-core.range.c6`** @22.9s (4.8s) — “Like a guard clause, continue keeps the rest of the loop body flat.”
- +0.0s Spotlight [cells] (accent border and glow); release any earlier spotlight.

**`06-core.range.c7`** @27.7s (4.2s) — “The last price brings the total to 750.”
- +0.0s Highlight code panel A line(s) 7-9 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [tot]: BEFORE "total = 300" => AFTER "total = 750" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "750".

**`06-core.range.c8`** @31.9s (7.0s) — “The same keyword walks maps and strings. A nil slice or map just gives zero rounds.”
- +0.0s Reveal callout below the active area: "map → key, value · string → byte index, rune · nil → 0 rounds".


## `06-core.predict-break` — Predict: break inside a switch

- **Tag:** PREDICT
- **Time:** 0:53:34 (34.2s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. After reveal, an inner switch box inside an outer loop box.
- **Analogy:** Stepping out of a room while still inside the building.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.
- **Hidden until countdown ends** (`06-core.predict-break.c2`, ends @10.9s): All output, the nested boxes and the fix.

**Panel A** — title bar `stop.go` (body of func main)

```go
for _, cmd := range cmds {
	switch cmd {
	case "stop":
		break
	}
	fmt.Println("handled", cmd)
}
```

**Panel B** — title bar `stop_fix.go` (body of func main)

```go
loop:
for _, cmd := range cmds {
	switch cmd {
	case "stop":
		break loop
	}
	fmt.Println("handled", cmd)
}
```

**`06-core.predict-break.c0`** @0.0s (4.8s) — “This loop handles commands. When it sees stop, it breaks.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Reveal diagram node [cmds] at R0: "cmds = ["buy", "stop", "buy"]". Fade in and rise 12px over 0.35s.
- +1.9s Highlight code panel A line(s) 1-4 (active); other lines of that panel dim to opacity 0.82.
- +2.9s Reveal diagram node [ph] at R: "?". Fade in and rise 12px over 0.35s.

**`06-core.predict-break.c1`** @4.8s (1.8s) — “Which lines are printed?”
- +0.0s Highlight code panel A line(s) 6 (amber); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal amber question card: "Pause & Predict: Which lines does this loop print?".

**`06-core.predict-break.c2`** @6.9s (4.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 4s. No subtitle. Nothing else changes.

**`06-core.predict-break.c3`** @11.1s (3.7s) — “All three commands are printed, including stop.”
- +0.0s Fade out [ph] over 0.3s.
- +0.7s Type into the terminal box (OUTPUT): "handled buy".
- +1.5s Type into the terminal box (OUTPUT): "handled stop".
- +2.2s Type into the terminal box (OUTPUT): "handled buy".

**`06-core.predict-break.c4`** @14.8s (3.6s) — “A break leaves only the innermost loop or switch.”
- +0.0s Highlight code panel A line(s) 4 (coral); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [outer] at R1: "for loop". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [inner] at R2: "switch { break }". Fade in and rise 12px over 0.35s.

**`06-core.predict-break.c5`** @18.4s (3.8s) — “You stepped out of the room, but you are still in the building.”
- +0.0s Draw arrow from [inner] to [outer] over 0.5s with label "still in the loop" beside the line (never under it).

**`06-core.predict-break.c6`** @22.2s (5.3s) — “To leave the loop, return from the function, or put a label on the loop.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 1-5 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Type into the terminal box (OUTPUT): "handled buy".

**`06-core.predict-break.c7`** @27.5s (5.2s) — “Often the simplest fix is to check for stop with a plain if before the switch.”
- +0.0s Reveal callout below the active area: "Or: if cmd == "stop" { break } before the switch.".


## `06-core.trace` — Worked trace: a discount at checkout

- **Tag:** HOW IT WORKS
- **Time:** 0:54:09 (43.5s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: a vertical trace of checkpoints.
- **Code geometry:** left column 55%; code 30px, line-height 1.3; tabs render as 2 spaces. Terminal at the bottom of the right column.

**Panel A** — title bar `discount.go` (package-level declarations)

```go
func discount(c int, code string) (int, error) {
	if c < 0 {
		return 0, errors.New("bad price")
	}
	pct := 0
	switch code {
	case "SAVE10":
		pct = 10
	case "SAVE25":
		pct = 25
	default:
		return 0, errors.New("unknown code")
	}
	return c * (100 - pct) / 100, nil
}
```

**`06-core.trace.c0`** @0.0s (3.4s) — “Let us combine these tools in one checkout function.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Reveal diagram node [in] at R1: "discount(4599, "SAVE25")". Fade in and rise 12px over 0.35s.

**`06-core.trace.c1`** @3.4s (4.7s) — “The guard checks for a negative price. Ours passes.”
- +0.0s Highlight code panel A line(s) 2-4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal green success card [g] at R2: "c < 0? No, continue". Fade in and rise 12px over 0.35s.

**`06-core.trace.c2`** @8.1s (4.1s) — “Had it been negative, the function would have stopped right there.”
- +0.0s Flash a short exit arrow off [g].

**`06-core.trace.c3`** @12.2s (4.2s) — “The switch looks up the code and selects 25 percent.”
- +0.0s Highlight code panel A line(s) 9-10 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [s] at R3: "pct = 25". Fade in and rise 12px over 0.35s.

**`06-core.trace.c4`** @16.4s (6.5s) — “Now the math. Multiply the price by 75, then divide by 100.”
- +0.0s Highlight code panel A line(s) 14 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [m] at R4: "4599 × 75 / 100". Fade in and rise 12px over 0.35s.

**`06-core.trace.c5`** @22.9s (4.9s) — “Integer division drops the fraction, leaving the whole number on screen.”
- +0.0s Change [m]: BEFORE "4599 × 75 / 100" => AFTER "3449.25 → 3449" (crossfade 0.3s with a brief accent pulse).
- +1.0s Type into the terminal box (OUTPUT): "3449 <nil>".

**`06-core.trace.c6`** @27.8s (4.9s) — “With an unknown code, the default branch returns an error instead.”
- +0.0s Highlight code panel A line(s) 11-12 (coral); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "0 unknown code".

**`06-core.trace.c7`** @32.7s (4.0s) — “The caller then checks the error before trusting the price.”
- +0.0s Show "if err != nil { … }" near the output.

**`06-core.trace.c8`** @36.7s (5.3s) — “Check, choose, compute. Many Go handlers follow this shape.”
- +0.0s Reveal callout below the active area: "Guard → choose → compute → return.".


## `06-core.panic` — panic is the fire alarm

- **Tag:** MENTAL MODEL
- **Time:** 0:54:52 (49.2s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: a call stack that unwinds.
- **Analogy:** A fire alarm, with recover as the sprinkler control that contains it.
- **Code geometry:** left column 49%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `safe.go` (declarations, then statements in func main; draw a thin divider after line 8)

```go
func safeRun(job func()) {
	defer func() {
		if r := recover(); r != nil {
			fmt.Println("recovered:", r)
		}
	}()
	job()
}
safeRun(func() { panic("broken plugin") })
fmt.Println("shop still open")
```

**`06-core.panic.c0`** @0.0s (7.3s) — “A panic is a fire alarm. It is for bugs and impossible states, not for bad user input.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Reveal diagram node [alarm] at R1: "panic = fire alarm". Fade in and rise 12px over 0.35s.

**`06-core.panic.c1`** @7.3s (4.8s) — “Reading past the end of a slice is one example of a runtime panic.”
- +0.0s Add to [alarm]: "e.g. index out of range".

**`06-core.panic.c2`** @12.1s (4.6s) — “When a panic starts, normal work stops and deferred calls run.”
- +0.0s Highlight code panel A line(s) 9 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [stack] at R2: "main → safeRun → job". Fade in and rise 12px over 0.35s.
- +2.0s Change [stack]: BEFORE "main → safeRun → job" => AFTER "job panics → unwinding" (crossfade 0.3s with a brief accent pulse).

**`06-core.panic.c3`** @16.7s (4.3s) — “Inside a deferred function, recover can stop the panic.”
- +0.0s Highlight code panel A line(s) 2-3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "recovered: broken plugin".

**`06-core.panic.c4`** @21.0s (3.7s) — “It must be called directly by that deferred function.”
- +0.0s Spotlight [stack] (accent border and glow); release any earlier spotlight.

**`06-core.panic.c5`** @24.7s (3.6s) — “Calling recover in normal flow does nothing useful.”
- +0.0s Show a struck-through "recover()" outside any defer.

**`06-core.panic.c6`** @28.3s (4.6s) — “After recovery, the wrapper returns and the caller carries on.”
- +0.0s Highlight code panel A line(s) 10 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [stack]: BEFORE "job panics → unwinding" => AFTER "safeRun returns → main continues" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "shop still open".

**`06-core.panic.c7`** @33.0s (3.9s) — “Execution does not resume at the line that panicked.”
- +0.0s Highlight code panel A line(s) 7 (amber); other lines of that panel dim to opacity 0.82.

**`06-core.panic.c8`** @36.8s (6.8s) — “Servers use this to isolate one failing request. Without recover, the program crashes.”
- +0.0s Reveal coral callout below the active area: "No recover → stack trace and the program exits.".

**`06-core.panic.c9`** @43.7s (4.2s) — “For anything you expect to go wrong, return an error.”
- +0.0s Reveal callout below the active area: "Expected failure → error. Bug or impossible state → panic.".


## `06-core.batch` — Skipping bad input in a batch

- **Tag:** HOW IT WORKS
- **Time:** 0:55:41 (27.4s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left. Right: input cells, an output list and a counter.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `batch.go` (body of func main)

```go
var good []int
bad := 0
for _, s := range raw {
	n, err := strconv.Atoi(s)
	if err != nil {
		bad++
		continue
	}
	good = append(good, n)
}
fmt.Println(good, bad)
```

**`06-core.batch.c0`** @0.0s (5.6s) — “Here is a pattern you will write often: import a list and skip the broken rows.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +0.8s Highlight code panel A line(s) 1-3 (active); other lines of that panel dim to opacity 0.82.
- +1.7s Reveal diagram node [in] at R1: ""100"  "x"  "250"". Fade in and rise 12px over 0.35s.
- +2.5s Reveal diagram node [g] at R2: "good = []". Fade in and rise 12px over 0.35s.
- +3.4s Reveal diagram node [b] at R3: "bad = 0". Fade in and rise 12px over 0.35s.

**`06-core.batch.c1`** @5.6s (3.8s) — “The first value parses cleanly and is appended.”
- +0.0s Highlight code panel A line(s) 9 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [g]: BEFORE "good = []" => AFTER "good = [100]" (crossfade 0.3s with a brief accent pulse).

**`06-core.batch.c2`** @9.5s (4.4s) — “The second fails. We count it and move on.”
- +0.0s Highlight code panel A line(s) 5-7 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [b]: BEFORE "bad = 0" => AFTER "bad = 1" (crossfade 0.3s with a brief accent pulse).

**`06-core.batch.c3`** @13.9s (3.3s) — “One bad row does not stop the whole import.”
- +0.0s Spotlight [b] (accent border and glow); release any earlier spotlight.

**`06-core.batch.c4`** @17.2s (4.0s) — “The third value is fine, so it joins the list.”
- +0.0s Highlight code panel A line(s) 9 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [g]: BEFORE "good = [100]" => AFTER "good = [100 250]" (crossfade 0.3s with a brief accent pulse).

**`06-core.batch.c5`** @21.2s (4.8s) — “At the end we have the valid prices and an honest count of failures.”
- +0.0s Highlight code panel A line(s) 11 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "[100 250] 1".


## `06-core.search` — Leaving a search early

- **Tag:** HOW IT WORKS
- **Time:** 0:56:09 (28.2s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cells and a result box right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `find.go` (body of func main)

```go
ids := []int{7, 12, 31, 40}
pos := -1
for i, id := range ids {
	if id == 31 {
		pos = i
		break
	}
}
fmt.Println(pos)
```

**`06-core.search.c0`** @0.0s (4.2s) — “One more everyday loop: find the first match and stop.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +0.8s Highlight code panel A line(s) 1-2 (active); other lines of that panel dim to opacity 0.82.
- +1.7s Reveal diagram node [cells] at R1: "[7] [12] [31] [40]". Fade in and rise 12px over 0.35s.
- +2.5s Reveal diagram node [pos] at R2: "pos = -1". Fade in and rise 12px over 0.35s.

**`06-core.search.c1`** @4.2s (3.8s) — “We start with minus one, meaning not found yet.”
- +0.0s Spotlight [pos] (accent border and glow); release any earlier spotlight.

**`06-core.search.c2`** @8.0s (4.7s) — “The first two IDs do not match, so the loop moves on.”
- +0.0s Highlight code panel A line(s) 3-4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Cursor visits cells 0 and 1, each marked "no".

**`06-core.search.c3`** @12.7s (4.5s) — “The third matches. We record its index and break out.”
- +0.0s Highlight code panel A line(s) 5-6 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [pos]: BEFORE "pos = -1" => AFTER "pos = 2" (crossfade 0.3s with a brief accent pulse).

**`06-core.search.c4`** @17.2s (3.1s) — “The last ID is never examined.”
- +0.0s Dim cell 3 with the label "not visited".
- +0.9s Highlight code panel A line(s) 9 (active); other lines of that panel dim to opacity 0.82.
- +1.9s Type into the terminal box (OUTPUT): "2".

**`06-core.search.c5`** @20.4s (6.5s) — “For simple lookups like this, the standard slices package has ready-made helpers too.”
- +0.0s Reveal callout below the active area: "slices.Index(ids, 31) does the same search.".


## `06-core.decide` — Choosing the right construct

- **Tag:** DECISION
- **Time:** 0:56:37 (25.4s)
- **Layout:** `table` — Full-width table in v4 .dec-table style.
- **Stage:** Two-column decision table.

**`06-core.decide.c0`** @0.0s (3.5s) — “When you sit down to write, use this quick guide.”
- +0.0s Reveal table header: "Situation" / "Reach for".

**`06-core.decide.c1`** @3.5s (4.0s) — “An error or invalid input calls for a guard clause.”
- +0.0s Reveal table row [a] with cells "Error or invalid input" / "Guard clause with early return"; spotlight it and release the previous row's spotlight.

**`06-core.decide.c2`** @7.5s (4.4s) — “A temporary value needed in one branch fits an if with setup.”
- +0.0s Reveal table row [b] with cells "Value needed in one branch only" / "if v := f(); v > 0"; spotlight it and release the previous row's spotlight.

**`06-core.decide.c3`** @12.0s (4.4s) — “Three or more alternatives usually read better as a switch.”
- +0.0s Reveal table row [c] with cells "Three or more branches" / "switch"; spotlight it and release the previous row's spotlight.

**`06-core.decide.c4`** @16.4s (3.4s) — “Walking a collection is a job for range.”
- +0.0s Reveal table row [d] with cells "Walk a collection" / "for … range"; spotlight it and release the previous row's spotlight.

**`06-core.decide.c5`** @19.8s (4.2s) — “And a bug that should be impossible may justify a panic.”
- +0.0s Reveal table row [e] with cells "Impossible internal state" / "panic, used sparingly"; spotlight it and release the previous row's spotlight.


## `06-core.recap` — Lesson recap

- **Tag:** RECAP
- **Time:** 0:57:02 (29.3s)
- **Layout:** `recap` — v4 three-column recap: col1 accent, col2 coral, col3 amber; callout is the bottom banner.
- **Stage:** Three columns as in v4.

**`06-core.recap.c0`** @0.0s (2.2s) — “One last lesson recap.”
- +0.0s Reveal card [v] at col1: "The Vital Few (80/20)". Fade in and rise 12px over 0.35s.
- +0.7s Reveal card [m] at col2: "Classic Mistakes". Fade in and rise 12px over 0.35s.
- +1.3s Reveal card [p] at col3: "Safe to Postpone". Fade in and rise 12px over 0.35s.

**`06-core.recap.c1`** @2.2s (4.3s) — “Return early on failure, and keep the happy path flat.”
- +0.0s Add bullet to column [v]: "Guard clauses, flat happy path".

**`06-core.recap.c2`** @6.5s (4.7s) — “Switch cases do not fall through, and every loop is a for.”
- +0.0s Add bullet to column [v]: "switch: first match only".
- +1.0s Add bullet to column [v]: "for covers every loop".

**`06-core.recap.c3`** @11.1s (2.9s) — “Use errors for expected problems.”
- +0.0s Add bullet to column [v]: "error over panic".

**`06-core.recap.c4`** @14.0s (5.0s) — “Watch for a break that only leaves a switch, and for unchecked errors.”
- +0.0s Add bullet to column [m]: "break in a switch inside for".
- +1.0s Add bullet to column [m]: "Using a value before checking err".
- +2.0s Add bullet to column [m]: "panic for invalid input".

**`06-core.recap.c5`** @19.1s (6.2s) — “Safe to postpone: fallthrough, panic details, and small state machines.”
- +0.0s Add bullet to column [p]: "fallthrough and do-while".
- +1.0s Add bullet to column [p]: "More on panic and recover".
- +2.0s Add bullet to column [p]: "A loop-driven state machine".

**`06-core.recap.c6`** @25.3s (2.5s) — “That completes the six lessons.”
- +0.0s Reveal callout below the active area: "✓ 01.06 Complete · Next: module recap".


---

# 07-recap — Module Recap

Accent `#38BDF8` · header `BASIC / MODULE.01` · lit progress dot: none (all six in outline; for 07-recap and 17-end fill all six) · starts 0:57:32 · length 2:29.7


## `07-recap.recall` — The whole module on one page

- **Tag:** RECAP
- **Time:** 0:57:32 (38.3s)
- **Layout:** `grid2x3` — 3 columns x 2 rows, cells 1-6 in reading order; T lead line above.
- **Stage:** 2x3 grid in lesson accent colors.

**`07-recap.recall.c0`** @0.5s (4.0s) — “Step back and look at everything our little shop now uses.”
- +0.0s Reveal diagram node [lead] at T: "Six lessons, one shop". Fade in and rise 12px over 0.35s.

**`07-recap.recall.c1`** @4.5s (4.8s) — “Its code compiles into a single binary, checked before it runs.”
- +0.0s Reveal card [a] at cell1: "01.01" — "Compiled, statically typed". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.recall.c2`** @9.2s (4.8s) — “It lives in a module, with pricing tucked into an internal package.”
- +0.0s Reveal card [b] at cell2: "01.02" — "Modules and full import paths". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.recall.c3`** @14.1s (4.3s) — “Its money is whole cents, and every argument is a copy.”
- +0.0s Reveal card [c] at cell3: "01.03" — "Zero values, copies, int64 cents". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.recall.c4`** @18.4s (4.1s) — “Its carts are slices, and its records are structs.”
- +0.0s Reveal card [d] at cell4: "01.04" — "Know what is copied and what is shared". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.recall.c5`** @22.5s (5.0s) — “Its failures come back as errors, and its updates go through pointers.”
- +0.0s Reveal card [e] at cell5: "01.05" — "(T, error) and pointer receivers". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.recall.c6`** @27.4s (3.1s) — “And its checkout rejects bad input early.”
- +0.0s Reveal card [f] at cell6: "01.06" — "Guard clauses and for loops". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.recall.c7`** @30.5s (6.2s) — “If you remember one question, make it this: is this value copied, or shared?”
- +0.0s Reveal callout below the active area: "Ask every time: copied or shared?".


## `07-recap.test1` — Self-test: questions 1 to 3

- **Tag:** PREDICT
- **Time:** 0:58:10 (48.0s)
- **Layout:** `quiz` — Three full-width rows; question on the left 60%, answer (rowN-R) on the right 40%.
- **Stage:** Three stacked rows. Each row shows a question, then its answer on the right.
- **Hidden until countdown ends** (`07-recap.test1.c2`, ends @13.8s): Each answer stays hidden until its own countdown ends.

**`07-recap.test1.c0`** @0.0s (4.0s) — “Now test yourself. Answer each question out loud.”
- +0.0s Reveal diagram node [lead] at T: "Self-test · part 1". Fade in and rise 12px over 0.35s.

**`07-recap.test1.c1`** @4.0s (4.5s) — “One. What happens to other goroutines when main returns?”
- +0.0s Reveal card [q1] at row1: "1" — "What happens to goroutines when main returns?". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.test1.c2`** @8.8s (5.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 5s. No subtitle. Nothing else changes.

**`07-recap.test1.c3`** @14.0s (3.1s) — “The program exits without waiting for them.”
- +0.0s Reveal green success card [a1] at row1-R: "The program exits immediately". Fade in and rise 12px over 0.35s.

**`07-recap.test1.c4`** @17.1s (4.8s) — “Two. How do you build the import path of a package in your module?”
- +0.0s Reveal card [q2] at row2: "2" — "How is an import path built?". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.test1.c5`** @22.1s (5.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 5s. No subtitle. Nothing else changes.

**`07-recap.test1.c6`** @27.3s (3.9s) — “The module path, followed by the folder path.”
- +0.0s Reveal green success card [a2] at row2-R: "module path + folder path". Fade in and rise 12px over 0.35s.

**`07-recap.test1.c7`** @31.2s (5.5s) — “Three. Why can the length of a string be larger than its number of characters?”
- +0.0s Reveal card [q3] at row3: "3" — "Why can len(s) exceed the character count?". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.test1.c8`** @37.0s (5.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 5s. No subtitle. Nothing else changes.

**`07-recap.test1.c9`** @42.2s (4.4s) — “Because length counts bytes, and one character can take several.”
- +0.0s Reveal green success card [a3] at row3-R: "len counts bytes". Fade in and rise 12px over 0.35s.


## `07-recap.test2` — Self-test: questions 4 to 6

- **Tag:** PREDICT
- **Time:** 0:58:58 (42.6s)
- **Layout:** `quiz` — Three full-width rows; question on the left 60%, answer (rowN-R) on the right 40%.
- **Stage:** Three stacked rows. Each row shows a question, then its answer on the right.
- **Hidden until countdown ends** (`07-recap.test2.c1`, ends @9.8s): Each answer stays hidden until its own countdown ends.

**`07-recap.test2.c0`** @0.0s (4.5s) — “Four. What is copied when you assign one slice to another?”
- +0.0s Reveal card [q4] at row1: "4" — "What does assigning a slice copy?". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.test2.c1`** @4.8s (5.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 5s. No subtitle. Nothing else changes.

**`07-recap.test2.c2`** @10.0s (4.7s) — “Only the header. Both slices share the same backing array.”
- +0.0s Reveal green success card [a4] at row1-R: "The header; the array is shared". Fade in and rise 12px over 0.35s.

**`07-recap.test2.c3`** @14.7s (5.7s) — “Five. A method must change its struct. Which receiver do you use?”
- +0.0s Reveal card [q5] at row2: "5" — "Which receiver for a mutating method?". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.test2.c4`** @20.7s (5.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 5s. No subtitle. Nothing else changes.

**`07-recap.test2.c5`** @25.9s (2.1s) — “A pointer receiver.”
- +0.0s Reveal green success card [a5] at row2-R: "A pointer receiver, *T". Fade in and rise 12px over 0.35s.

**`07-recap.test2.c6`** @28.0s (4.7s) — “Six. Does a break inside a switch stop the surrounding loop?”
- +0.0s Reveal card [q6] at row3: "6" — "Does break in a switch stop the loop?". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.test2.c7`** @32.9s (5.0s) — *(silence)*
- +0.0s Show the circular countdown in the bottom-right of the diagram panel, labelled PREDICT!, counting down 5s. No subtitle. Nothing else changes.

**`07-recap.test2.c8`** @38.1s (3.1s) — “No. It only leaves the switch.”
- +0.0s Reveal green success card [a6] at row3-R: "No, only the switch". Fade in and rise 12px over 0.35s.


## `07-recap.next` — Where to go from here

- **Tag:** RECAP
- **Time:** 0:59:41 (20.7s)
- **Layout:** `compare` — Two equal halves. L/R are the top cards; L2, L3 / R2.. stack beneath; B, B1.. span the bottom. Code panel A goes left, B right.
- **Stage:** Two cards side by side.

**`07-recap.next.c0`** @0.0s (2.6s) — “That is the core of Go Getting Started.”
- +0.0s Reveal diagram node [lead] at T: "Core complete". Fade in and rise 12px over 0.35s.

**`07-recap.next.c1`** @2.6s (4.7s) — “If you feel full, stop here and write a small program of your own.”
- +0.0s Reveal card [s] at L: "Practice now" — "Build a tiny shop CLI with what you learned". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`07-recap.next.c2`** @7.3s (6.2s) — “Start small: a module, one pricing function, and a command that calls it.”
- +0.0s Add three steps to [s]: "go mod init → Discount() → ./shop".

**`07-recap.next.c3`** @13.5s (5.7s) — “Or stay for the deep dive, where we cover the remaining details, lesson by lesson.”
- +0.0s Reveal card [d] at R: "Keep watching" — "15-minute deep dive into the rest". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +1.0s Spotlight [d] (accent border and glow); release any earlier spotlight.


---

# 10-deep — Deep Dive

Accent `#38BDF8` · header `BASIC / MODULE.01` · lit progress dot: none (all six in outline; for 07-recap and 17-end fill all six) · starts 1:00:01 · length 0:13.9


## `10-deep.divider` — Deep dive: the remaining material

- **Tag:** LESSON DIVIDER
- **Time:** 1:00:01 (13.9s)
- **Layout:** `divider` — v4 divider: centered stack; slide header hidden.
- **Stage:** Divider in the module accent.

**`10-deep.divider.c0`** @0.5s (2.1s) — “Welcome to the deep dive.”
- +0.0s Reveal diagram node [eyebrow] at C-top: "BASIC / MODULE.01 · DEEP DIVE". Fade in and rise 12px over 0.35s.
- +1.0s Reveal diagram node [title] at C: "The Remaining Material". Fade in and rise 12px over 0.35s.

**`10-deep.divider.c1`** @2.6s (4.5s) — “We will revisit all six lessons and fill in what we postponed.”
- +0.0s Reveal diagram node [sub] at C-below: "Edge cases, extra tools and trade-offs, lesson by lesson". Fade in and rise 12px over 0.35s.

**`10-deep.divider.c2`** @7.2s (5.2s) — “Treat this part as a reference. Jump to any lesson using the chapters.”
- +0.0s Six lesson chips appear in their accent colors.


---

# 11-deep — Deep dive 01.01 Introduction

Accent `#39C6F4` · header `BASIC / MODULE.01 · 01 / 06` · lit progress dot: 1 · starts 1:00:15 · length 2:57.9


## `11-deep.compat` — Compatibility and formatting

- **Tag:** DEEP DIVE
- **Time:** 1:00:15 (46.8s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, two cards right.
- **Analogy:** A wall socket that keeps the same shape for decades.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces.

**Panel A** — title bar `messy.go` (complete file)

```go
package main
import "fmt"
func main() {
total:=2+3
  fmt.Println( total )
}
```

**Panel B** — title bar `messy.go` (complete file)

```go
package main

import "fmt"

func main() {
	total := 2 + 3
	fmt.Println(total)
}
```

**`11-deep.compat.c0`** @0.5s (7.6s) — “Go comes with a compatibility promise. Code written for Go 1 should keep working on later Go 1 releases.”
- +0.0s Reveal card [c] at R1: "Go 1 compatibility promise" — "Like a wall socket: old plugs still fit". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`11-deep.compat.c1`** @8.1s (6.8s) — “Like a standard wall socket, the shape stays put, apart from rare documented exceptions.”
- +0.0s Spotlight [c] (accent border and glow); release any earlier spotlight.

**`11-deep.compat.c2`** @14.9s (4.3s) — “So examples written years ago usually still compile today.”
- +0.0s Add "2015 code → builds today" to [c].

**`11-deep.compat.c3`** @19.2s (4.7s) — “Formatting is standardized too. Here is some untidy code.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`11-deep.compat.c4`** @23.9s (5.7s) — “One command rewrites it in the single official style, with tabs for indentation.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Reveal card [f] at R2: "gofmt -w messy.go" — "One canonical style, tabs for indentation". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`11-deep.compat.c5`** @29.5s (5.7s) — “Teams stop arguing about spacing, and editors can format on every save.”
- +0.0s Spotlight [f] (accent border and glow); release any earlier spotlight.

**`11-deep.compat.c6`** @35.2s (5.0s) — “You also skip semicolons, because Go inserts them at line ends.”
- +0.0s Reveal card [s] at R3: "Automatic semicolons" — "So the opening brace stays on the same line". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`11-deep.compat.c7`** @40.2s (5.1s) — “That is why an opening brace must stay on the same line as the function or if.”
- +0.0s Highlight code panel B line(s) 5 (active); other lines of that panel dim to opacity 0.82.


## `11-deep.toolchain` — Inside the toolchain

- **Tag:** DEEP DIVE
- **Time:** 1:01:02 (39.7s)
- **Layout:** `flow` — T lead line; L, C, R or S1..S5 in one horizontal row; C1..C3 vertical stack in the middle; R1..R4 stack right of a left panel; B, B2 span the bottom.
- **Stage:** Five stations in a row, then a command strip.

**`11-deep.toolchain.c0`** @0.0s (2.8s) — “The build has five rough stages.”
- +0.0s Reveal diagram node [s1] at S1: "Parse". Fade in and rise 12px over 0.35s.

**`11-deep.toolchain.c1`** @2.8s (6.3s) — “The parser turns text into a tree. The type checker verifies names and types.”
- +0.0s Reveal diagram node [s2] at S2: "Type check". Fade in and rise 12px over 0.35s.
- +1.0s Draw arrow from [s1] to [s2] over 0.5s.

**`11-deep.toolchain.c2`** @9.1s (5.6s) — “The compiler produces machine code, and the linker joins everything together.”
- +0.0s Reveal diagram node [s3] at S3: "Compile". Fade in and rise 12px over 0.35s.
- +1.0s Draw arrow from [s2] to [s3] over 0.5s.
- +2.0s Reveal diagram node [s4] at S4: "Link". Fade in and rise 12px over 0.35s.
- +3.0s Draw arrow from [s3] to [s4] over 0.5s.

**`11-deep.toolchain.c3`** @14.7s (5.3s) — “Unchanged packages come from a build cache, which keeps rebuilds fast.”
- +0.0s Add a "build cache" chip under [s3].

**`11-deep.toolchain.c4`** @20.0s (7.2s) — “Finally the file is written. Even a tiny program is a couple of megabytes, mostly runtime.”
- +0.0s Reveal diagram node [s5] at S5: "Emit". Fade in and rise 12px over 0.35s.
- +1.0s Draw arrow from [s4] to [s5] over 0.5s.

**`11-deep.toolchain.c5`** @27.2s (5.9s) — “To build for another system, set the target operating system and architecture.”
- +0.0s Reveal diagram node [x] at B: "GOOS=windows GOARCH=amd64 go build -o hello.exe hello.go". Fade in and rise 12px over 0.35s.

**`11-deep.toolchain.c6`** @33.1s (5.2s) — “This works smoothly for pure Go. Calling C code makes it harder.”
- +0.0s Reveal callout below the active area: "Cross-compiling is easiest without cgo.".


## `11-deep.cli` — Arguments and runtime info

- **Tag:** DEEP DIVE
- **Time:** 1:01:42 (33.2s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 48%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `cli.go` (body of func main)

```go
name := "guest"
if len(os.Args) > 1 {
	name = os.Args[1]
}
fmt.Printf("Hello, %s\n", name)
fmt.Println(runtime.GOOS, runtime.GOARCH)
```

**`11-deep.cli.c0`** @0.0s (6.0s) — “A command line tool reads its arguments from a slice provided by the os package.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal card [a] at R1: "os.Args" — "[0] is the program, [1:] are the arguments". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`11-deep.cli.c1`** @6.0s (5.6s) — “Slot zero is the program itself, so check the length before reading slot one.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.

**`11-deep.cli.c2`** @11.6s (5.0s) — “The runtime package tells you which platform the binary was built for.”
- +0.0s Highlight code panel A line(s) 6 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "$ ./cli Ana".
- +2.0s Type into the terminal box (OUTPUT): "Hello, Ana".
- +3.0s Type into the terminal box (OUTPUT): "linux amd64".

**`11-deep.cli.c3`** @16.6s (5.7s) — “Since main cannot return an error, tools report failure with an exit code.”
- +0.0s Reveal card [e] at R2: "os.Exit(1)" — "Nonzero exit code signals failure". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`11-deep.cli.c4`** @22.2s (4.1s) — “Be aware that exiting this way skips any deferred calls.”
- +0.0s Add "skips deferred calls" to [e].

**`11-deep.cli.c5`** @26.4s (5.4s) — “Keep main thin, and never paste untrusted input into a shell command.”
- +0.0s Reveal amber warning card [s] at R3: "Stay safe" — "Validate input, avoid shell strings, never log secrets". Fade in and rise 12px over 0.35s.


## `11-deep.interleave` — Watching goroutines interleave

- **Tag:** DEEP DIVE
- **Time:** 1:02:15 (21.9s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, two interleaved lanes right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `inter.go` (declarations, then statements in func main; draw a thin divider after line 6)

```go
func work(who string) {
	for i := 1; i <= 2; i++ {
		fmt.Println(who, i)
		time.Sleep(50 * time.Millisecond)
	}
}
go work("email")
work("stock")
time.Sleep(200 * time.Millisecond)
```

**`11-deep.interleave.c0`** @0.0s (4.5s) — “Here two jobs run side by side, each printing twice.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1-6 (active); other lines of that panel dim to opacity 0.82.

**`11-deep.interleave.c1`** @4.5s (4.5s) — “The email job starts in the background while main handles stock.”
- +0.0s Highlight code panel A line(s) 7-8 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [l1] at R1: "email: 1 … 2". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [l2] at R2: "stock: 1 … 2". Fade in and rise 12px over 0.35s.

**`11-deep.interleave.c2`** @9.0s (5.3s) — “The lines mix together, and the exact order can change between runs.”
- +0.0s Type into the terminal box (OUTPUT): "stock 1".
- +0.8s Type into the terminal box (OUTPUT): "email 1".
- +1.6s Type into the terminal box (OUTPUT): "email 2".
- +2.4s Type into the terminal box (OUTPUT): "stock 2".
- +3.2s Label the terminal "one possible order".

**`11-deep.interleave.c3`** @14.3s (6.2s) — “The final sleep only buys time. It is a demo trick, not a real solution.”
- +0.0s Highlight code panel A line(s) 9 (amber); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal amber warning card [w] at R3: "Sleep is not synchronization" — "Use sync.WaitGroup in real code". Fade in and rise 12px over 0.35s.


## `11-deep.fit` — Where Go fits

- **Tag:** DEEP DIVE
- **Time:** 1:02:37 (36.3s)
- **Layout:** `compare` — Two equal halves. L/R are the top cards; L2, L3 / R2.. stack beneath; B, B1.. span the bottom. Code panel A goes left, B right.
- **Stage:** Two columns and a trade-off strip.

**`11-deep.fit.c0`** @0.0s (5.8s) — “Go shines in cloud infrastructure, network services, and command line tools.”
- +0.0s Reveal green success card [y] at L: "Strong fit" — "Cloud services · APIs · CLI tools · proxies". Fade in and rise 12px over 0.35s.

**`11-deep.fit.c1`** @5.8s (7.1s) — “It is less often the first choice for mobile apps, rich desktop interfaces, or data science.”
- +0.0s Reveal amber warning card [n] at R: "Usually look elsewhere" — "Mobile UI · rich desktop GUI · data science". Fade in and rise 12px over 0.35s.

**`11-deep.fit.c2`** @12.9s (5.7s) — “Hard real-time work that cannot tolerate collection pauses is another weak spot.”
- +0.0s Add "hard real-time" to [n].

**`11-deep.fit.c3`** @18.6s (5.3s) — “Every design has a price. Simplicity means more explicit code.”
- +0.0s Reveal card [t1] at B1: "Simplicity" — "Fewer abstractions, more explicit code". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`11-deep.fit.c4`** @23.9s (6.4s) — “Garbage collection costs some predictability, and goroutines can still race on shared data.”
- +0.0s Reveal card [t2] at B2: "GC and goroutines" — "Some overhead; go test -race finds races". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`11-deep.fit.c5`** @30.3s (4.5s) — “And compatibility means a few old rough edges stay around.”
- +0.0s Reveal card [t3] at B3: "Compatibility" — "Stable, but old quirks remain". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


---

# 12-deep — Deep dive 01.02 Starting a Project

Accent `#4F8FF7` · header `BASIC / MODULE.01 · 02 / 06` · lit progress dot: 2 · starts 1:03:13 · length 2:14.6


## `12-deep.gopath` — Before modules

- **Tag:** DEEP DIVE
- **Time:** 1:03:13 (35.8s)
- **Layout:** `table` — Full-width table in v4 .dec-table style.
- **Stage:** Comparison table.

**`12-deep.gopath.c0`** @0.5s (5.0s) — “Older tutorials may tell you to put all code in one global workspace.”
- +0.0s Reveal table header: "Topic" / "Old GOPATH mode" / "Modules".

**`12-deep.gopath.c1`** @5.5s (5.0s) — “Back then, every project had to live under a single source folder.”
- +0.0s Reveal table row [a] with cells "Location" / "$GOPATH/src/…" / "Any folder with go.mod"; spotlight it and release the previous row's spotlight.

**`12-deep.gopath.c2`** @10.5s (4.1s) — “Dependency versions were often just whatever was on disk.”
- +0.0s Reveal table row [b] with cells "Versions" / "Whatever is on disk" / "Pinned in go.mod and go.sum"; spotlight it and release the previous row's spotlight.

**`12-deep.gopath.c3`** @14.5s (6.8s) — “Modules arrived in Go 1.11 and became the default in Go 1.16.”
- +0.0s Reveal table row [c] with cells "Status" / "Legacy" / "Default since Go 1.16"; spotlight it and release the previous row's spotlight.

**`12-deep.gopath.c4`** @21.3s (4.0s) — “If a guide insists on that old layout, check its date.”
- +0.0s Spotlight [c] (accent border and glow); release any earlier spotlight.

**`12-deep.gopath.c5`** @25.3s (5.0s) — “That old folder still stores downloaded modules and installed tools.”
- +0.0s Reveal callout below the active area: "Downloaded modules are cached in GOMODCACHE.".

**`12-deep.gopath.c6`** @30.3s (3.9s) — “Tools you install with go install land in its bin folder.”
- +0.0s Show "$GOPATH/bin" beside the note.


## `12-deep.multi` — Several commands, one module

- **Tag:** DEEP DIVE
- **Time:** 1:03:49 (36.5s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, commands right.
- **Code geometry:** left column 46%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `cmd/admin/main.go` (body of func main)

```go
if len(os.Args) != 2 {
	fmt.Fprintln(os.Stderr, "need cents")
	os.Exit(2)
}
c, err := strconv.Atoi(os.Args[1])
if err != nil {
	os.Exit(2)
}
fmt.Println(pricing.Discount(c, 20))
```

**`12-deep.multi.c0`** @0.0s (4.8s) — “A second command in the same module reuses the pricing package.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 9 (active); other lines of that panel dim to opacity 0.82.

**`12-deep.multi.c1`** @4.8s (5.1s) — “It validates its input and exits with code two on bad usage.”
- +0.0s Highlight code panel A line(s) 1-4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "$ go run ./cmd/admin 5000".
- +2.0s Type into the terminal box (OUTPUT): "4000".

**`12-deep.multi.c2`** @9.9s (4.9s) — “Usage messages go to standard error, keeping normal output clean.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.

**`12-deep.multi.c3`** @14.8s (4.2s) — “Build each command explicitly, with its own output path.”
- +0.0s Reveal card [b] at R1: "One build per command" — "go build -o bin/admin ./cmd/admin". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`12-deep.multi.c4`** @19.0s (5.4s) — “Building several packages at once only checks them. No binaries are kept.”
- +0.0s Reveal amber warning card [c] at R2: "go build ./..." — "Checks all packages, writes no binaries". Fade in and rise 12px over 0.35s.

**`12-deep.multi.c5`** @24.4s (4.9s) — “If an import cannot be found, look for a typo in the path first.”
- +0.0s Reveal coral error card [d] at R3: "Typo in a path" — "no required module provides package …". Fade in and rise 12px over 0.35s.

**`12-deep.multi.c6`** @29.3s (5.7s) — “For an outside package, the fix is usually to fetch the module that provides it.”
- +0.0s Add "go get <module>" to [d].


## `12-deep.habits` — Project habits and trade-offs

- **Tag:** DEEP DIVE
- **Time:** 1:04:25 (38.0s)
- **Layout:** `grid2x2` — 2x2 grid, cells 1-4 in reading order; T is a lead line above.
- **Stage:** 2x2 grid.

**`12-deep.habits.c0`** @0.0s (3.3s) — “A few habits keep a growing project healthy.”
- +0.0s Reveal diagram node [lead] at T: "Habits for real projects". Fade in and rise 12px over 0.35s.

**`12-deep.habits.c1`** @3.3s (5.7s) — “Keep one module per repository until parts truly need separate versions.”
- +0.0s Reveal card [a] at cell1: "One module" — "Split only for independent versioning". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`12-deep.habits.c2`** @9.0s (4.8s) — “Name packages with short lowercase words, matching the folder.”
- +0.0s Reveal card [b] at cell2: "Short names" — "pricing, not pricing_utils". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`12-deep.habits.c3`** @13.8s (6.2s) — “Group standard library imports above your own. The goimports tool can do that for you.”
- +0.0s Reveal card [c] at cell3: "Import groups" — "Standard library first, then a blank line". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`12-deep.habits.c4`** @20.0s (5.3s) — “Never commit secrets, and validate any path that comes from a user.”
- +0.0s Reveal card [d] at cell4: "Security" — "No secrets in Git; validate file paths". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`12-deep.habits.c5`** @25.3s (6.2s) — “If another module needs your internal code, move the stable part into a public package.”
- +0.0s Reveal callout below the active area: "Major versions v2 and up add /v2 to the module path.".

**`12-deep.habits.c6`** @31.5s (5.2s) — “From version two onward, a module's path includes that major version.”
- +0.0s Show "example.com/shop/v2" beside the note.


## `12-deep.naming` — Folder names and package names

- **Tag:** DEEP DIVE
- **Time:** 1:05:03 (24.3s)
- **Layout:** `compare` — Two equal halves. L/R are the top cards; L2, L3 / R2.. stack beneath; B, B1.. span the bottom. Code panel A goes left, B right.
- **Stage:** Two columns.

**`12-deep.naming.c0`** @0.0s (4.8s) — “A package name should match its folder, though Go does not demand it.”
- +0.0s Reveal card [a] at L: "Folder = package" — "internal/pricing → package pricing". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`12-deep.naming.c1`** @4.8s (4.8s) — “Command folders are the exception, since they are always package main.”
- +0.0s Reveal card [b] at R: "The exception" — "cmd/shop → package main". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`12-deep.naming.c2`** @9.5s (3.5s) — “What Go does demand is one package per folder.”
- +0.0s Reveal coral error card [c] at B1: "Two package names in one folder" — "found packages pricing and other". Fade in and rise 12px over 0.35s.

**`12-deep.naming.c3`** @13.1s (5.0s) — “Running a single file from a multi-file package ignores its siblings.”
- +0.0s Reveal amber warning card [d] at B2: "go run main.go" — "Other files in the package are left out". Fade in and rise 12px over 0.35s.

**`12-deep.naming.c4`** @18.1s (4.7s) — “For frequent use, build once instead of calling go run every time.”
- +0.0s Reveal callout below the active area: "go run is convenient; a built binary starts faster.".


---

# 13-deep — Deep dive 01.03 Working with Primitive Data Types

Accent `#8585F4` · header `BASIC / MODULE.01 · 03 / 06` · lit progress dot: 3 · starts 1:05:28 · length 2:26.5


## `13-deep.more-types` — More types and literals

- **Tag:** DEEP DIVE
- **Time:** 1:05:28 (33.4s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `more.go` (body of func main)

```go
var b byte = 'A'
var r rune = '€'
fmt.Printf("%T %T\n", b, r)
fmt.Println(`shop\new`)
fmt.Println(1_000_000)
```

**`13-deep.more-types.c0`** @0.5s (4.2s) — “Byte and rune are just other names for existing integer types.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +0.8s Highlight code panel A line(s) 1-3 (active); other lines of that panel dim to opacity 0.82.
- +1.7s Type into the terminal box (OUTPUT): "uint8 int32".
- +2.5s Reveal card [a] at R1: "Aliases" — "byte = uint8 · rune = int32". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`13-deep.more-types.c1`** @4.7s (5.5s) — “Choose the name that signals intent: byte for raw data, rune for text.”
- +0.0s Spotlight [a] (accent border and glow); release any earlier spotlight.

**`13-deep.more-types.c2`** @10.2s (5.6s) — “A raw string, written in backquotes, keeps backslashes exactly as typed.”
- +0.0s Highlight code panel A line(s) 4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "shop\new".
- +2.0s Reveal card [b] at R2: "Raw strings" — "Handy for patterns and Windows paths". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`13-deep.more-types.c3`** @15.9s (5.2s) — “Ordinary double-quoted strings interpret escapes such as tab and newline.”
- +0.0s Add ""\t" = tab, "\n" = newline" to [b].

**`13-deep.more-types.c4`** @21.1s (3.5s) — “Underscores make long numbers easier to read.”
- +0.0s Highlight code panel A line(s) 5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "1000000".

**`13-deep.more-types.c5`** @24.6s (7.2s) — “Go also has complex numbers, and an integer type sized for addresses. You will rarely need them.”
- +0.0s Reveal card [c] at R3: "Rare types" — "complex64, complex128, uintptr". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


## `13-deep.untyped` — Typed and untyped constants

- **Tag:** DEEP DIVE
- **Time:** 1:06:01 (42.0s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `consts.go` (body of func main)

```go
const limit = 50
const fee int32 = 50
var a int64 = limit
var b float64 = limit
var c int64 = int64(fee)
fmt.Println(a, b, c)
```

**Panel B** — title bar `sizes.go` (package-level declarations)

```go
const (
	_  = iota
	KB = 1 << (10 * iota)
	MB
)
```

**`13-deep.untyped.c0`** @0.0s (3.4s) — “A constant without a declared type is flexible.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.

**`13-deep.untyped.c1`** @3.4s (6.5s) — “Untyped constants can even hold values too large for any integer type, until you use them.”
- +0.0s Show "const big = 1 << 100" near [u].

**`13-deep.untyped.c2`** @9.9s (3.5s) — “It adapts to whichever type the context needs.”
- +0.0s Highlight code panel A line(s) 3-4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal green success card [u] at R1: "Untyped" — "Adapts to int64 or float64". Fade in and rise 12px over 0.35s.

**`13-deep.untyped.c3`** @13.4s (5.0s) — “A typed constant is strict and needs a conversion like any variable.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Highlight code panel A line(s) 5 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal card [t] at R2: "Typed" — "Needs int64(fee)". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.
- +3.0s Type into the terminal box (OUTPUT): "50 50 50".

**`13-deep.untyped.c4`** @18.4s (4.2s) — “Combined with bit shifts, iota can generate sizes.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 2-4 (active); other lines of that panel dim to opacity 0.82.

**`13-deep.untyped.c5`** @22.6s (5.6s) — “The underscore skips zero, and each line multiplies by 1024.”
- +0.0s Type into the terminal box (OUTPUT): "1024 1048576".

**`13-deep.untyped.c6`** @28.2s (7.0s) — “Remember that iota is not a true enum. The compiler will not check that you handled every value.”
- +0.0s Reveal callout below the active area: "For JSON or APIs, string constants are often clearer than iota numbers.".

**`13-deep.untyped.c7`** @35.3s (5.3s) — “Also avoid inserting new constants in the middle if the numbers are stored somewhere.”
- +0.0s Reveal amber warning card [w] at R3: "Stored numbers" — "Inserting a line shifts later values". Fade in and rise 12px over 0.35s.


## `13-deep.newptr` — new and choosing types

- **Tag:** DEEP DIVE
- **Time:** 1:06:43 (32.0s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, a compact choice list right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `new.go` (declarations, then statements in func main; draw a thin divider after line 1)

```go
type Cents int64
p := new(int)
*p = 5
var price Cents = 1999
fmt.Println(*p, price)
```

**`13-deep.newptr.c0`** @0.0s (5.0s) — “The built-in new allocates a zero value and returns a pointer to it.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 2-3 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal card [n] at R1: "new(int) → *int" — "Starts at 0". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`13-deep.newptr.c1`** @5.0s (5.5s) — “Taking the address of a local variable does the same job and is more common.”
- +0.0s Add "or: x := 0; p := &x" to [n].

**`13-deep.newptr.c2`** @10.5s (4.5s) — “A named type such as Cents stops you from mixing units by accident.”
- +0.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +0.9s Highlight code panel A line(s) 4 (active); other lines of that panel dim to opacity 0.82.
- +1.8s Type into the terminal box (OUTPUT): "5 1999".
- +2.7s Reveal card [c] at R2: "type Cents int64" — "More conversions, fewer mix-ups". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`13-deep.newptr.c3`** @15.0s (4.4s) — “Adding plain integers to it then requires a deliberate conversion.”
- +0.0s Spotlight [c] (accent border and glow); release any earlier spotlight.

**`13-deep.newptr.c4`** @19.4s (5.1s) — “Use a byte slice for input and output, and runes when cutting text.”
- +0.0s Reveal card [s] at R3: "Text" — "string · []byte for I/O · []rune for cutting". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`13-deep.newptr.c5`** @24.5s (6.1s) — “Joining many strings in a loop creates garbage. A string builder is the better tool.”
- +0.0s Reveal card [j] at R4: "Building text" — "strings.Builder". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


## `13-deep.limits` — Overflow and conversions in practice

- **Tag:** DEEP DIVE
- **Time:** 1:07:15 (18.7s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `limits.go` (body of func main)

```go
var stock uint8 = 255
stock++
fmt.Println(stock)
price := 19.99
fmt.Println(int(price))
fmt.Println(7/2, 7.0/2)
```

**`13-deep.limits.c0`** @0.0s (4.6s) — “Go checks conversions, but it does not stop overflow at runtime.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1-2 (active); other lines of that panel dim to opacity 0.82.

**`13-deep.limits.c1`** @4.6s (4.6s) — “Add one to the largest byte value, and it wraps around to zero.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "0".
- +2.0s Reveal amber warning card [o] at R1: "Overflow wraps" — "255 + 1 → 0 for uint8". Fade in and rise 12px over 0.35s.

**`13-deep.limits.c2`** @9.2s (4.8s) — “Converting a float to an integer cuts off the fraction instead of rounding.”
- +0.0s Highlight code panel A line(s) 4-5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "19".
- +2.0s Reveal card [t] at R2: "int(19.99) = 19" — "Truncates toward zero". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`13-deep.limits.c3`** @14.0s (3.2s) — “And dividing two integers gives an integer.”
- +0.0s Highlight code panel A line(s) 6 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "3 3.5".
- +1.9s Reveal card [d] at R3: "7 / 2 = 3" — "Convert first to keep the fraction". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


## `13-deep.convert` — Between numbers and text

- **Tag:** DEEP DIVE
- **Time:** 1:07:34 (20.4s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `conv.go` (body of func main)

```go
fmt.Println(strconv.Itoa(65))
fmt.Println(string(rune(65)))
n, err := strconv.Atoi("250")
fmt.Println(n+1, err)
```

**`13-deep.convert.c0`** @0.0s (4.0s) — “Turning a number into text is not a plain conversion.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`13-deep.convert.c1`** @4.0s (3.9s) — “Use the conversion package to get the digits as text.”
- +0.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "65".
- +2.0s Reveal green success card [a] at R1: "strconv.Itoa(65) → "65"". Fade in and rise 12px over 0.35s.

**`13-deep.convert.c2`** @7.8s (5.4s) — “Converting an integer straight to a string treats it as a code point instead.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "A".
- +2.0s Reveal amber warning card [b] at R2: "string(rune(65)) → "A"". Fade in and rise 12px over 0.35s.

**`13-deep.convert.c3`** @13.2s (5.7s) — “Going from text to a number can fail, so that function also returns an error.”
- +0.0s Highlight code panel A line(s) 3-4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "251 <nil>".


---

# 14-deep — Deep dive 01.04 Working with Collections

Accent `#32C7B0` · header `BASIC / MODULE.01 · 04 / 06` · lit progress dot: 4 · starts 1:07:54 · length 2:28.3


## `14-deep.make` — make: length or capacity

- **Tag:** TRAP
- **Time:** 1:07:54 (28.1s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, two rows of cells right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `make.go` (body of func main)

```go
a := make([]int, 3)
b := make([]int, 0, 3)
a = append(a, 9)
b = append(b, 9)
fmt.Println(a, b)
```

**`14-deep.make.c0`** @0.5s (3.6s) — “Two forms of make look alike and behave differently.”
- +0.0s Reveal code panel A in full (fade 0.35s).

**`14-deep.make.c1`** @4.1s (4.1s) — “With only a length, you get three zeros immediately.”
- +0.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [a] at R1: "a: [0][0][0] len 3". Fade in and rise 12px over 0.35s.

**`14-deep.make.c2`** @8.2s (5.4s) — “With length zero and a capacity, you get an empty slice with room reserved.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [b] at R2: "b: ( )( )( ) len 0, cap 3". Fade in and rise 12px over 0.35s.

**`14-deep.make.c3`** @13.6s (4.0s) — “Appending to the first puts the value after those zeros.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [a]: BEFORE "a: [0][0][0] len 3" => AFTER "a: [0][0][0][9] len 4" (crossfade 0.3s with a brief accent pulse).

**`14-deep.make.c4`** @17.6s (2.8s) — “Appending to the second puts it first.”
- +0.0s Highlight code panel A line(s) 4-5 (active); other lines of that panel dim to opacity 0.82.
- +0.8s Change [b]: BEFORE "b: ( )( )( ) len 0, cap 3" => AFTER "b: [9]( )( ) len 1, cap 3" (crossfade 0.3s with a brief accent pulse).
- +1.7s Type into the terminal box (OUTPUT): "[0 0 0 9] [9]".

**`14-deep.make.c5`** @20.5s (6.1s) — “Reserve capacity when you know the size. Otherwise a plain nil slice is fine.”
- +0.0s Reveal callout below the active area: "Known size → make([]T, 0, n). Unknown → var s []T.".


## `14-deep.extras` — More slice tools

- **Tag:** DEEP DIVE
- **Time:** 1:08:22 (36.3s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 52%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `extras.go` (body of func main)

```go
days := [...]string{"Mon", "Tue"}
view := days[:]
all := append([]string{"Sun"}, view...)
fmt.Println(all, slices.Equal(view, all[1:]))
buf := all[:0]
fmt.Println(len(buf), cap(buf) >= 3)
```

**`14-deep.extras.c0`** @0.0s (4.7s) — “Three dots in an array literal let the compiler count the elements.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.

**`14-deep.extras.c1`** @4.7s (3.3s) — “Slicing an array gives you a view onto it.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [v] at R1: "days[:]" — "A slice view of the array". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`14-deep.extras.c2`** @8.0s (4.2s) — “Three dots in append add every element of another slice.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.

**`14-deep.extras.c3`** @12.2s (7.2s) — “Slices cannot be compared with equals signs, except to nil. Use the slices package.”
- +0.0s Highlight code panel A line(s) 4 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "[Sun Mon Tue] true".
- +2.0s Reveal card [e] at R2: "slices.Equal" — "Go 1.21+". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`14-deep.extras.c4`** @19.5s (5.0s) — “The built-in copy fills only the existing length of its destination.”
- +0.0s Reveal card [c] at R4: "copy(dst, src)" — "Copies min(len(dst), len(src)) elements". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`14-deep.extras.c5`** @24.4s (6.1s) — “Reslicing to zero keeps the memory for reuse. The old values are still there.”
- +0.0s Highlight code panel A line(s) 5-6 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "0 true".
- +2.0s Reveal card [r] at R3: "s = s[:0]" — "Reuses the backing array". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`14-deep.extras.c6`** @30.5s (4.4s) — “To wipe them, clear the elements before you shrink the slice.”
- +0.0s Add "clear(s) before s = s[:0]" to [r].


## `14-deep.mapstruct` — Structs stored in a map

- **Tag:** TRAP
- **Time:** 1:08:59 (17.3s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, map entry and copy right.
- **Code geometry:** left column 46%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `stock.go` (declarations, then statements in func main; draw a thin divider after line 1)

```go
type Item struct{ Qty int }
stock := map[string]Item{"A": {Qty: 2}}
it := stock["A"]
it.Qty = 5
fmt.Println(stock["A"].Qty)
stock["A"] = it
fmt.Println(stock["A"].Qty)
```

**`14-deep.mapstruct.c0`** @0.0s (3.4s) — “Reading a struct out of a map gives you a copy.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +0.7s Highlight code panel A line(s) 2-3 (active); other lines of that panel dim to opacity 0.82.
- +1.4s Reveal diagram node [m] at R1: "stock["A"].Qty = 2". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [c] at R2: "it.Qty = 2". Fade in and rise 12px over 0.35s.

**`14-deep.mapstruct.c1`** @3.4s (3.4s) — “Changing that copy leaves the map untouched.”
- +0.0s Highlight code panel A line(s) 4-5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [c]: BEFORE "it.Qty = 2" => AFTER "it.Qty = 5" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "2".

**`14-deep.mapstruct.c2`** @6.8s (5.0s) — “Assigning to the field directly inside the index does not even compile.”
- +0.0s Reveal coral callout below the active area: "stock["A"].Qty = 5 is a compile error.".

**`14-deep.mapstruct.c3`** @11.8s (4.0s) — “Write the whole struct back, or store pointers instead.”
- +0.0s Highlight code panel A line(s) 6-7 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [m]: BEFORE "stock["A"].Qty = 2" => AFTER "stock["A"].Qty = 5" (crossfade 0.3s with a brief accent pulse).
- +2.0s Type into the terminal box (OUTPUT): "5".


## `14-deep.literals` — Literals and exported fields

- **Tag:** DEEP DIVE
- **Time:** 1:09:16 (30.6s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `lit.go` (declarations, then statements in func main; draw a thin divider after line 4)

```go
type Order struct {
	ID    int
	note  string
}
o := Order{ID: 7, note: "gift"}
fmt.Printf("%+v\n", o)
```

**`14-deep.literals.c0`** @0.0s (4.5s) — “Struct fields follow the same export rule as everything else.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 2-3 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal card [e] at R1: "ID vs note" — "Only ID is visible to other packages". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`14-deep.literals.c1`** @4.5s (6.3s) — “That matters for encoding. The standard JSON encoder skips unexported fields.”
- +0.0s Reveal amber warning card [j] at R2: "encoding/json" — "Ignores unexported fields". Fade in and rise 12px over 0.35s.

**`14-deep.literals.c2`** @10.8s (6.0s) — “A positional literal must list every field in order, so adding a field breaks it.”
- +0.0s Reveal card [p] at R3: "Order{7, "gift"}" — "Brittle: every field, exact order". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`14-deep.literals.c3`** @16.8s (5.0s) — “For debugging, this format verb prints field names with their values.”
- +0.0s Highlight code panel A line(s) 6 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "{ID:7 note:gift}".

**`14-deep.literals.c4`** @21.9s (7.3s) — “Finally, if a function keeps or modifies a slice it was given, say so in its documentation.”
- +0.0s Reveal callout below the active area: "Document whether a function retains or mutates a slice.".


## `14-deep.beyond` — Sorting, layout and shared maps

- **Tag:** DEEP DIVE
- **Time:** 1:09:46 (35.9s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 51%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `beyond.go` (declarations, then statements in func main; draw a thin divider after line 2)

```go
type Item struct{ Price int }
type Rec struct{A bool; N int64; B bool}
items := []Item{{900}, {200}}
slices.SortFunc(items, func(x, y Item) int {
	return cmp.Compare(x.Price, y.Price)
})
fmt.Println(items)
fmt.Println(unsafe.Sizeof(Rec{}))
```

**`14-deep.beyond.c0`** @0.0s (4.6s) — “To sort structs your own way, give the sort function a comparison.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 4-6 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Type into the terminal box (OUTPUT): "[{200} {900}]".

**`14-deep.beyond.c1`** @4.6s (5.9s) — “The comparison returns a negative number, zero, or a positive number.”
- +0.0s Show "<0 before · 0 equal · >0 after" near line 5.

**`14-deep.beyond.c2`** @10.5s (5.3s) — “Field order can change a struct's size, because the compiler adds padding.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [p] at R1: "Padding" — "bool, int64, bool = 24 bytes; int64 first = 16". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`14-deep.beyond.c3`** @15.8s (4.0s) — “This only matters when you hold a great many structs.”
- +0.0s Spotlight [p] (accent border and glow); release any earlier spotlight.

**`14-deep.beyond.c4`** @19.9s (4.8s) — “For maps shared across goroutines, guard access with a mutex.”
- +0.0s Reveal card [m] at R2: "sync.Mutex" — "The usual guard for a shared map". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`14-deep.beyond.c5`** @24.7s (4.8s) — “A concurrent map type also exists, tuned for narrower cases.”
- +0.0s Reveal card [s] at R3: "sync.Map" — "For specific access patterns". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`14-deep.beyond.c6`** @29.5s (4.9s) — “And when you need both order and lookup, keep a slice alongside a map.”
- +0.0s Reveal callout below the active area: "Need order and fast lookup? Pair a slice with a map.".


---

# 15-deep — Deep dive 01.05 Creating Functions and Methods

Accent `#AD91F5` · header `BASIC / MODULE.01 · 05 / 06` · lit progress dot: 5 · starts 1:10:22 · length 2:18.1


## `15-deep.named` — Named results and wrapped errors

- **Tag:** DEEP DIVE
- **Time:** 1:10:22 (30.9s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 53%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `named.go` (package-level declarations)

```go
func split(c int) (dollars, rest int) {
	return c / 100, c % 100
}

var ErrEmpty = errors.New("empty cart")

func load() error {
	return fmt.Errorf("load cart: %w", ErrEmpty)
}
```

**`15-deep.named.c0`** @0.5s (5.0s) — “Results can have names. That helps when two results share a type.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1-3 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Type into the terminal box (OUTPUT): "12 50".

**`15-deep.named.c1`** @5.5s (5.8s) — “Names also allow a bare return, but explicit returns are easier to read.”
- +0.0s Reveal card [n] at R1: "Named results" — "Useful for docs, or when defer sets a result". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`15-deep.named.c2`** @11.3s (5.1s) — “Their best use is when a deferred function needs to change what is returned.”
- +0.0s Spotlight [n] (accent border and glow); release any earlier spotlight.

**`15-deep.named.c3`** @16.4s (4.1s) — “When passing an error up, add context by wrapping it.”
- +0.0s Highlight code panel A line(s) 7-9 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal card [w] at R2: "%w wraps" — "Keeps the original error inside". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`15-deep.named.c4`** @20.5s (5.0s) — “Keep the added context short, and describe the operation that failed.”
- +0.0s Spotlight [w] (accent border and glow); release any earlier spotlight.

**`15-deep.named.c5`** @25.5s (3.9s) — “The caller can still recognize the original cause.”
- +0.0s Highlight code panel A line(s) 5 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "load cart: empty cart true".
- +2.0s Reveal card [i] at R3: "errors.Is" — "Finds the wrapped cause". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


## `15-deep.deferloop` — defer inside a loop

- **Tag:** TRAP
- **Time:** 1:10:53 (21.7s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, a pile of open files right.
- **Code geometry:** left column 47%; code 30px, line-height 1.45; tabs render as 2 spaces.

**Panel A** — title bar `loop.go` (package-level declarations)

```go
func importAll(paths []string) error {
	for _, p := range paths {
		f, err := os.Open(p)
		if err != nil {
			return err
		}
		defer f.Close()
	}
	return nil
}
```

**Panel B** — title bar `loop_fix.go` (package-level declarations)

```go
func importAll(paths []string) error {
	for _, p := range paths {
		if err := importOne(p); err != nil {
			return err
		}
	}
	return nil
}
```

**`15-deep.deferloop.c0`** @0.0s (4.8s) — “A deferred call waits for the function to end, not the loop iteration.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 7 (coral); other lines of that panel dim to opacity 0.82.

**`15-deep.deferloop.c1`** @4.8s (4.3s) — “Open a thousand files this way, and all thousand stay open.”
- +0.0s Reveal diagram node [pile] at R1: "Open files: 1". Fade in and rise 12px over 0.35s.
- +1.0s Change [pile]: BEFORE "Open files: 1" => AFTER "Open files: 1000" (crossfade 0.3s with a brief accent pulse).

**`15-deep.deferloop.c2`** @9.2s (3.3s) — “Move the body into its own small function.”
- +0.0s Crossfade code panel A out and code panel B in at the same place (0.4s).
- +1.0s Highlight code panel B line(s) 3 (active); other lines of that panel dim to opacity 0.82.

**`15-deep.deferloop.c3`** @12.5s (3.8s) — “Now each file closes before the next one opens.”
- +0.0s Change [pile]: BEFORE "Open files: 1000" => AFTER "Open files: at most 1" (crossfade 0.3s with a brief accent pulse).
- +1.0s Reveal green success card [fix] at R2: "importOne(p)" — "Opens, defers Close, returns". Fade in and rise 12px over 0.35s.

**`15-deep.deferloop.c4`** @16.3s (4.0s) — “For files you write to, also check the error from closing.”
- +0.0s Reveal amber warning card [c] at R3: "Writing files" — "Check the error returned by Close". Fade in and rise 12px over 0.35s.


## `15-deep.methodset` — Method sets and function values

- **Tag:** DEEP DIVE
- **Time:** 1:11:15 (41.3s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 47%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `fn.go` (declarations, then statements in func main; draw a thin divider after line 3)

```go
func apply(c int, f func(int) int) int {
	return f(c)
}
half := func(c int) int { return c / 2 }
fmt.Println(apply(800, half))
```

**`15-deep.methodset.c0`** @0.0s (6.3s) — “Each type has a method set, which later decides whether it satisfies an interface.”
- +0.0s Reveal card [t] at R1: "Method set of T" — "Only value-receiver methods". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`15-deep.methodset.c1`** @6.3s (6.6s) — “The pointer type includes both kinds. The value type includes only value methods.”
- +0.0s Reveal card [p] at R2: "Method set of *T" — "Value and pointer methods". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`15-deep.methodset.c2`** @12.9s (4.2s) — “This is the practical reason to keep receivers consistent.”
- +0.0s Spotlight [p] (accent border and glow); release any earlier spotlight.

**`15-deep.methodset.c3`** @17.1s (5.9s) — “Calling a pointer method on a temporary value fails, because it has no address.”
- +0.0s Reveal coral callout below the active area: "Account{}.Credit(5) does not compile for a pointer method.".

**`15-deep.methodset.c4`** @23.0s (5.3s) — “Functions are values too. You can store one and pass it along.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1-5 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Type into the terminal box (OUTPUT): "400".

**`15-deep.methodset.c5`** @28.3s (5.2s) — “A function literal that uses variables from outside is called a closure.”
- +0.0s Reveal card [c] at R3: "Closure" — "A literal that captures outer variables". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`15-deep.methodset.c6`** @33.6s (6.3s) — “Helpers that panic on error belong in startup code or tests, never in request handling.”
- +0.0s Reveal callout below the active area: "must-style helpers: startup and tests only.".


## `15-deep.defertime` — Letting defer set a result

- **Tag:** DEEP DIVE
- **Time:** 1:11:56 (20.1s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `count.go` (package-level declarations)

```go
func work() (n int) {
	defer func() { n *= 10 }()
	return 4
}
```

**`15-deep.defertime.c0`** @0.0s (3.5s) — “Here is why named results and defer go together.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 1 (active); other lines of that panel dim to opacity 0.82.

**`15-deep.defertime.c1`** @3.5s (4.4s) — “The return statement first stores four in the named result.”
- +0.0s Highlight code panel A line(s) 3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Reveal diagram node [n] at R1: "n = 4". Fade in and rise 12px over 0.35s.

**`15-deep.defertime.c2`** @7.9s (3.5s) — “Then the deferred function runs and multiplies it.”
- +0.0s Highlight code panel A line(s) 2 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Change [n]: BEFORE "n = 4" => AFTER "n = 40" (crossfade 0.3s with a brief accent pulse).

**`15-deep.defertime.c3`** @11.3s (7.4s) — “The caller receives 40. This is handy for adding context to every returned error in one place.”
- +0.0s Type into the terminal box (OUTPUT): "40".
- +1.0s Reveal card [u] at R2: "Common use" — "Wrap err once, in a deferred function". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


## `15-deep.review` — Review checklist for functions

- **Tag:** DEEP DIVE
- **Time:** 1:12:16 (24.0s)
- **Layout:** `grid2x2` — 2x2 grid, cells 1-4 in reading order; T is a lead line above.
- **Stage:** 2x2 checklist.

**`15-deep.review.c0`** @0.0s (4.2s) — “Before merging a function, run through four quick questions.”
- +0.0s Reveal diagram node [lead] at T: "Before you merge". Fade in and rise 12px over 0.35s.

**`15-deep.review.c1`** @4.2s (4.7s) — “Does every failure return an error, and every success return nil?”
- +0.0s Reveal card [a] at cell1: "Errors" — "Failure → error · success → nil". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`15-deep.review.c2`** @8.9s (3.9s) — “Is a pointer method safe if someone calls it on a nil pointer?”
- +0.0s Reveal card [b] at cell2: "Receivers" — "A pointer receiver can be nil". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`15-deep.review.c3`** @12.8s (5.4s) — “Does embedding really simplify things, or does it expose methods you wanted hidden?”
- +0.0s Reveal card [c] at cell3: "Embedding" — "Every promoted method becomes API". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`15-deep.review.c4`** @18.2s (4.3s) — “And would a plain slice parameter be clearer than a variadic one?”
- +0.0s Reveal card [d] at cell4: "Parameters" — "Variadic for convenience, []T otherwise". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


---

# 16-deep — Deep dive 01.06 Controlling Program Flow

Accent `#70B7E8` · header `BASIC / MODULE.01 · 06 / 06` · lit progress dot: 6 · starts 1:12:40 · length 1:59.3


## `16-deep.more-flow` — Less common flow tools

- **Tag:** DEEP DIVE
- **Time:** 1:12:40 (28.0s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 44%; code 30px, line-height 1.3; tabs render as 2 spaces. Terminal at the bottom of the right column.

**Panel A** — title bar `flow.go` (body of func main)

```go
n := 0
for {
	n++
	if n >= 3 {
		break
	}
}
switch n {
case 3:
	fmt.Print("three ")
	fallthrough
case 4:
	fmt.Println("or more")
}
```

**`16-deep.more-flow.c0`** @0.5s (4.8s) — “For a loop that must run at least once, check the condition at the bottom.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 2-7 (active); other lines of that panel dim to opacity 0.82.
- +2.0s Reveal card [d] at R1: "do-while style" — "for { …; if done { break } }". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`16-deep.more-flow.c1`** @5.3s (4.7s) — “The fallthrough keyword runs the next case body without checking it.”
- +0.0s Highlight code panel A line(s) 11 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "three or more".
- +2.0s Reveal card [f] at R2: "fallthrough" — "Rare; must be last in its case". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`16-deep.more-flow.c2`** @10.0s (3.3s) — “It has to be the final statement of its case.”
- +0.0s Underline "fallthrough" on line 11.

**`16-deep.more-flow.c3`** @13.4s (6.0s) — “It is rarely needed. Listing several values in one case is usually clearer.”
- +0.0s Spotlight [f] (accent border and glow); release any earlier spotlight.

**`16-deep.more-flow.c4`** @19.4s (7.0s) — “The compiler will not warn you about endless loops or ignored errors. Reviews and tests must.”
- +0.0s Reveal amber warning card [c] at R3: "Not caught by the compiler" — "Endless loops, ignored errors, wrong break level". Fade in and rise 12px over 0.35s.


## `16-deep.machine` — A tiny state machine

- **Tag:** DEEP DIVE
- **Time:** 1:13:08 (30.1s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, three state nodes right.
- **Code geometry:** left column 44%; code 30px, line-height 1.45; tabs render as 2 spaces. Terminal directly under the code.

**Panel A** — title bar `fsm.go` (body of func main)

```go
state := "new"
for state != "shipped" {
	switch state {
	case "new":
		state = "paid"
	case "paid":
		state = "shipped"
	}
	fmt.Println(state)
}
```

**`16-deep.machine.c0`** @0.0s (3.4s) — “A loop around a switch makes a simple state machine.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +0.7s Reveal diagram node [a] at R1: "new". Fade in and rise 12px over 0.35s.
- +1.4s Reveal diagram node [b] at R2: "paid". Fade in and rise 12px over 0.35s.
- +2.0s Reveal diagram node [c] at R3: "shipped". Fade in and rise 12px over 0.35s.

**`16-deep.machine.c1`** @3.4s (4.8s) — “The loop drives progress, and the switch decides the next state.”
- +0.0s Highlight code panel A line(s) 2-3 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Draw arrow from [a] to [b] over 0.5s.
- +2.0s Type into the terminal box (OUTPUT): "paid".

**`16-deep.machine.c2`** @8.1s (3.7s) — “Once the order ships, the loop condition ends it.”
- +0.0s Highlight code panel A line(s) 6-7 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Draw arrow from [b] to [c] over 0.5s.
- +2.0s Type into the terminal box (OUTPUT): "shipped".

**`16-deep.machine.c3`** @11.8s (5.3s) — “When the states multiply, a map of handler functions often scales better.”
- +0.0s Show "many states → map[string]func()" near the states.

**`16-deep.machine.c4`** @17.2s (6.0s) — “Two last details on panics. Panicking with nil still panics in modern Go.”
- +0.0s Reveal card [p] at R4: "panic(nil)" — "Still a panic since Go 1.21". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`16-deep.machine.c5`** @23.2s (5.5s) — “And recovering too eagerly can hide real bugs, so log what you catch.”
- +0.0s Reveal callout below the active area: "If you recover, record the failure.".


## `16-deep.habits` — Habits from other languages

- **Tag:** DEEP DIVE
- **Time:** 1:13:39 (23.7s)
- **Layout:** `table` — Full-width table in v4 .dec-table style.
- **Stage:** Two-column mapping table.

**`16-deep.habits.c0`** @0.0s (4.0s) — “If you come from another language, here is a quick translation.”
- +0.0s Reveal table header: "Elsewhere" / "In Go".

**`16-deep.habits.c1`** @4.0s (3.4s) — “A while loop becomes a for with just a condition.”
- +0.0s Reveal table row [a] with cells "while (cond)" / "for cond { }"; spotlight it and release the previous row's spotlight.

**`16-deep.habits.c2`** @7.4s (2.6s) — “A for-each loop becomes range.”
- +0.0s Reveal table row [b] with cells "foreach" / "for _, v := range s"; spotlight it and release the previous row's spotlight.

**`16-deep.habits.c3`** @10.0s (4.0s) — “There is no ternary operator. Use a plain if.”
- +0.0s Reveal table row [c] with cells "c ? a : b" / "if c { x = a } else { x = b }"; spotlight it and release the previous row's spotlight.

**`16-deep.habits.c4`** @14.0s (3.5s) — “Try and catch become an error result and a guard.”
- +0.0s Reveal table row [d] with cells "try / catch" / "v, err := f(); if err != nil { return err }"; spotlight it and release the previous row's spotlight.

**`16-deep.habits.c5`** @17.6s (4.7s) — “Keep each case body short by moving longer work into functions.”
- +0.0s Reveal callout below the active area: "Long case bodies belong in their own functions.".


## `16-deep.scope2` — Loop variables and shadowing

- **Tag:** DEEP DIVE
- **Time:** 1:14:02 (20.3s)
- **Layout:** `split` — Code panel(s) left with the terminal directly below; diagram right. R0..R6 stack top to bottom; R is centered; stack-top sits above stack-bottom. Callouts go at the bottom of the right column.
- **Stage:** Code left, cards right.
- **Code geometry:** left column 51%; code 30px, line-height 1.3; tabs render as 2 spaces. Terminal at the bottom of the right column.

**Panel A** — title bar `shadow.go` (body of func main)

```go
total := 100
if true {
	total := 200
	_ = total
}
fmt.Println(total)
var fns []func()
for i := range 3 {
	fns = append(fns, func() { fmt.Print(i) })
}
for _, f := range fns {
	f()
}
```

**`16-deep.scope2.c0`** @0.0s (6.1s) — “Watch out for shadowing. A short declaration inside a block creates a new variable.”
- +0.0s Reveal code panel A in full (fade 0.35s).
- +1.0s Highlight code panel A line(s) 3 (coral); other lines of that panel dim to opacity 0.82.

**`16-deep.scope2.c1`** @6.1s (2.6s) — “The outer total never changes.”
- +0.0s Highlight code panel A line(s) 6 (active); other lines of that panel dim to opacity 0.82.
- +0.8s Type into the terminal box (OUTPUT): "100".
- +1.6s Reveal amber warning card [s] at R1: "Shadowing" — ":= inside a block hides the outer name". Fade in and rise 12px over 0.35s.

**`16-deep.scope2.c2`** @8.7s (5.7s) — “Since Go 1.22, each loop iteration also gets its own variable.”
- +0.0s Highlight code panel A line(s) 8-10 (active); other lines of that panel dim to opacity 0.82.

**`16-deep.scope2.c3`** @14.4s (4.5s) — “So closures created in the loop each remember their own value.”
- +0.0s Highlight code panel A line(s) 11-13 (active); other lines of that panel dim to opacity 0.82.
- +1.0s Type into the terminal box (OUTPUT): "012".
- +2.0s Reveal green success card [l] at R2: "Per-iteration variables" — "Go 1.22+ in go.mod". Fade in and rise 12px over 0.35s.


## `16-deep.review` — Four questions for any review

- **Tag:** DEEP DIVE
- **Time:** 1:14:23 (17.2s)
- **Layout:** `grid2x2` — 2x2 grid, cells 1-4 in reading order; T is a lead line above.
- **Stage:** 2x2 grid.

**`16-deep.review.c0`** @0.0s (3.6s) — “When reviewing control flow, ask four questions.”
- +0.0s Reveal diagram node [lead] at T: "Reviewing control flow". Fade in and rise 12px over 0.35s.

**`16-deep.review.c1`** @3.6s (2.8s) — “Is any error being dropped along the way?”
- +0.0s Reveal card [a] at cell1: "1. Errors" — "Is any error lost?". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`16-deep.review.c2`** @6.4s (3.5s) — “Would a switch be clearer than this chain of conditions?”
- +0.0s Reveal card [b] at cell2: "2. Branches" — "Would a switch read better?". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`16-deep.review.c3`** @9.9s (2.7s) — “Is it obvious how every loop ends?”
- +0.0s Reveal card [c] at cell3: "3. Loops" — "Is the exit obvious?". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.

**`16-deep.review.c4`** @12.5s (3.2s) — “And is a panic standing where an error belongs?”
- +0.0s Reveal card [d] at cell4: "4. Panics" — "Should this be an error?". Fade in and rise 12px over 0.35s. First string is the bold title, the rest is body text.


---

# 17-end — Next Steps

Accent `#38BDF8` · header `BASIC / MODULE.01` · lit progress dot: none (all six in outline; for 07-recap and 17-end fill all six) · starts 1:14:40 · length 0:14.9


## `17-end.end` — Next steps

- **Tag:** RECAP
- **Time:** 1:14:40 (14.9s)
- **Layout:** `title` — Centered column. C-top, C, C-below, C-low stack top to bottom.
- **Stage:** Centered closing card.

**`17-end.end.c0`** @0.5s (3.5s) — “You have now covered the whole Getting Started module.”
- +0.0s Reveal diagram node [t] at C: "Module 01 complete". Fade in and rise 12px over 0.35s.

**`17-end.end.c1`** @4.0s (4.6s) — “Pick a few exercises from the written lessons and build them yourself.”
- +0.0s Reveal diagram node [s] at C-below: "Practice with the exercises in the written lessons". Fade in and rise 12px over 0.35s.

**`17-end.end.c2`** @8.5s (4.8s) — “Next comes Go Fundamentals, starting with your development environment.”
- +0.0s Reveal diagram node [n] at C-low: "Up next: 02 Go Fundamentals". Fade in and rise 12px over 0.35s.

