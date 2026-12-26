const DURATION = 4500;
const L4_START = 1740;
const L4_END = 2460;

const LESSONS = [
  { n: 0, start: 0, end: 180, accent: "#3ecbff", chip: "Module 01 — Go: Getting Started", index: "0 / 6" },
  { n: 1, start: 180, end: 690, accent: "#39C6F4", chip: "Lesson 01.01 — Introduction", index: "1 / 6" },
  { n: 2, start: 690, end: 1170, accent: "#4F8FF7", chip: "Lesson 01.02 — Starting a Project", index: "2 / 6" },
  { n: 3, start: 1170, end: 1740, accent: "#8585F4", chip: "Lesson 01.03 — Primitive Data Types", index: "3 / 6" },
  { n: 4, start: 1740, end: 2460, accent: "#32C7B0", chip: "Lesson 01.04 — Working with Collections", index: "4 / 6" },
  { n: 5, start: 2460, end: 3030, accent: "#AD91F5", chip: "Lesson 01.05 — Functions and Methods", index: "5 / 6" },
  { n: 6, start: 3030, end: 3600, accent: "#70B7E8", chip: "Lesson 01.06 — Controlling Program Flow", index: "6 / 6" },
  { n: 7, start: 3600, end: 4500, accent: "#3ecbff", chip: "Module 01 — The rest, then the close", index: "6 / 6" },
];

const SCENES = [
  { id: "intro-open", start: 0, end: 36, title: "How to watch", mode: "ROADMAP" },
  { id: "intro-rule", start: 36, end: 78, title: "The vital few first", mode: "ROADMAP" },
  { id: "intro-map", start: 78, end: 140, title: "Six lessons", mode: "ROADMAP" },
  { id: "intro-path", start: 140, end: 180, title: "The module question", mode: "ROADMAP" },

  { id: "l1-open", start: 180, end: 220, title: "The compiler guards the door", mode: "ROADMAP" },
  { id: "l1-blades", start: 220, end: 280, title: "Five design choices", mode: "ANALOGY" },
  { id: "l1-hello", start: 280, end: 370, title: "Hello World, line by line", mode: "HOW IT WORKS" },
  { id: "l1-life", start: 370, end: 450, title: "go run and go build", mode: "HOW IT WORKS" },
  { id: "l1-trap", start: 450, end: 530, title: "int plus string", mode: "TRAP" },
  { id: "l1-zero", start: 530, end: 620, title: "Zero values print", mode: "PRACTICE" },
  { id: "l1-recap", start: 620, end: 690, title: "Lesson 01.01 recap", mode: "RECAP" },

  { id: "l2-open", start: 690, end: 730, title: "Module, package, file", mode: "ROADMAP" },
  { id: "l2-tree", start: 730, end: 810, title: "Three questions", mode: "ANALOGY" },
  { id: "l2-init", start: 810, end: 880, title: "go mod init", mode: "HOW IT WORKS" },
  { id: "l2-import", start: 880, end: 950, title: "The import path", mode: "HOW IT WORKS" },
  { id: "l2-trap", start: 950, end: 1030, title: "Unused import", mode: "TRAP" },
  { id: "l2-internal", start: 1030, end: 1100, title: "internal stays inside", mode: "PRACTICE" },
  { id: "l2-recap", start: 1100, end: 1170, title: "Lesson 01.02 recap", mode: "RECAP" },

  { id: "l3-open", start: 1170, end: 1210, title: "Type and value", mode: "ROADMAP" },
  { id: "l3-zero", start: 1210, end: 1280, title: "Zero value, not garbage", mode: "HOW IT WORKS" },
  { id: "l3-copy", start: 1280, end: 1360, title: "Assignment copies", mode: "HOW IT WORKS" },
  { id: "l3-string", start: 1360, end: 1450, title: "A string is bytes", mode: "HOW IT WORKS" },
  { id: "l3-ptr", start: 1450, end: 1560, title: "A pointer is a copied address", mode: "HOW IT WORKS" },
  { id: "l3-trap", start: 1560, end: 1640, title: "if n does not compile", mode: "TRAP" },
  { id: "l3-recap", start: 1640, end: 1740, title: "Lesson 01.03 recap", mode: "RECAP" },

  { id: "l5-open", start: 2460, end: 2500, title: "A function returns values", mode: "ROADMAP" },
  { id: "l5-error", start: 2500, end: 2600, title: "Error is a value", mode: "HOW IT WORKS" },
  { id: "l5-defer", start: 2600, end: 2700, title: "defer runs on the way out", mode: "HOW IT WORKS" },
  { id: "l5-trap", start: 2700, end: 2800, title: "defer inside a loop", mode: "TRAP" },
  { id: "l5-recv", start: 2800, end: 2920, title: "Value and pointer receivers", mode: "PRACTICE" },
  { id: "l5-recap", start: 2920, end: 3030, title: "Lesson 01.05 recap", mode: "RECAP" },

  { id: "l6-open", start: 3030, end: 3070, title: "One loop, three shapes", mode: "ROADMAP" },
  { id: "l6-guard", start: 3070, end: 3160, title: "Leave early", mode: "HOW IT WORKS" },
  { id: "l6-for", start: 3160, end: 3250, title: "for is the only loop", mode: "HOW IT WORKS" },
  { id: "l6-range", start: 3250, end: 3350, title: "range copies the element", mode: "HOW IT WORKS" },
  { id: "l6-trap", start: 3350, end: 3460, title: "break leaves the switch", mode: "TRAP" },
  { id: "l6-recap", start: 3460, end: 3600, title: "Lesson 01.06 recap", mode: "RECAP" },
];

const CATALOG = [
  { id: "rest-compat", start: 3600, end: 3648, title: "Go 1 keeps old programs", file: "compat.txt",
    lines: ["package main", "import \"fmt\"", "func main() {", "  fmt.Println(\"ok\")", "}"],
    fact: "A 2015 Hello World still builds on Go 1.22. Minor versions add features. They do not throw away yesterday's package main.",
    cue: "The Go 1 promise: old source keeps compiling." },
  { id: "rest-runtime", start: 3648, end: 3696, title: "Runtime, GC, goroutine", file: "runtime.txt",
    lines: ["source .go", "  -> compiler and linker", "binary + Go runtime", "  -> process starts", "runtime runs GC and goroutines"],
    fact: "You do not free memory by hand. A goroutine is a cheap concurrent function. Channels come later.",
    cue: "The binary carries a runtime. GC and goroutines live there." },
  { id: "rest-gofmt", start: 3696, end: 3744, title: "gofmt ends style debates", file: "fmt.txt",
    lines: ["gofmt -w .", "go fmt ./..."],
    fact: "One formatter. Tabs, braces, and blank lines stop being a meeting.",
    cue: "gofmt writes the one accepted layout." },
  { id: "rest-tools", start: 3744, end: 3792, title: "vet and tidy", file: "tools.txt",
    lines: ["go vet ./...", "go mod tidy"],
    fact: "vet reports suspicious constructs the compiler still accepts. tidy writes the go.mod and go.sum your imports actually need.",
    cue: "vet checks the code. tidy checks the module file." },
  { id: "rest-gopath", start: 3792, end: 3840, title: "Modules replaced GOPATH mode", file: "mod.txt",
    lines: ["module example.com/demo", "", "go 1.22"],
    fact: "The module root is the directory with go.mod. You no longer park every project under one GOPATH tree to build it.",
    cue: "go.mod marks the module. GOPATH mode is the old road." },
  { id: "rest-convert", start: 3840, end: 3888, title: "Conversions are explicit", file: "convert.go",
    lines: ["var n int = 3", "var f float64 = float64(n)", "fmt.Println(f)"],
    fact: "Go will not silently turn int into float64. Write the conversion when the domain needs it.",
    cue: "float64(n) is required. There is no implicit cast." },
  { id: "rest-float", start: 3888, end: 3936, title: "0.1 + 0.2 is not 0.3", file: "float.go",
    lines: ["sum := 0.1 + 0.2", "fmt.Printf(\"%.17f\\n\", sum)", "// 0.29999999999999999"],
    fact: "Binary floating point cannot store every decimal. Money belongs in integer cents, not float64.",
    cue: "This run prints 0.29999999999999999. That is binary float, not a Go bug." },
  { id: "rest-iota", start: 3936, end: 3984, title: "iota counts constants", file: "iota.go",
    lines: ["const (", "  A = iota", "  B", "  C", ")", "fmt.Println(A, B, C) // 0 1 2"],
    fact: "iota starts at 0 in a const block and rises by one on each line.",
    cue: "iota prints 0 1 2." },
  { id: "rest-nilslice", start: 3984, end: 4032, title: "nil slice and empty slice", file: "nil.go",
    lines: ["var n []int", "e := []int{}", "fmt.Println(n == nil, e == nil)", "// true false"],
    fact: "Both have length 0. Only the nil slice equals nil. append works on both.",
    cue: "nil slice is nil. Empty slice is not. Both have length 0." },
  { id: "rest-delete", start: 4032, end: 4080, title: "delete removes a map key", file: "delete.go",
    lines: ["ages := map[string]int{\"Ana\": 30}", "delete(ages, \"Ana\")", "fmt.Println(len(ages)) // 0"],
    fact: "delete on a missing key is safe. delete on a nil map is also safe and does nothing.",
    cue: "delete removes the key. Length drops to 0." },
  { id: "rest-variadic", start: 4080, end: 4128, title: "Variadic parameters", file: "sum.go",
    lines: ["func sum(nums ...int) int {", "  total := 0", "  for _, n := range nums { total += n }", "  return total", "}"],
    fact: "nums is a slice inside the function. Call sum(1, 2, 3) or sum(list...).",
    cue: "A variadic parameter is a slice inside the function." },
  { id: "rest-embed", start: 4128, end: 4176, title: "Embedding promotes methods", file: "embed.go",
    lines: ["type Engine struct{ PowerKW int }", "type Car struct{ Engine }", "car.PowerKW"],
    fact: "Go has no extends. An embedded field promotes its exported fields and methods.",
    cue: "Embedding is composition sugar. Methods are promoted." },
  { id: "rest-ifinit", start: 4176, end: 4224, title: "if init stays inside the if", file: "scope.go",
    lines: ["if n, err := strconv.Atoi(s); err != nil {", "  return 0, err", "}", "// n is not in scope here"],
    fact: "n and err live only in the if chain. Declare them before the if when the rest of the function needs them.",
    cue: "A name declared in if init cannot be used after the if." },
  { id: "rest-panic", start: 4224, end: 4272, title: "panic is not an ordinary error", file: "panic.go",
    lines: ["defer func() {", "  if r := recover(); r != nil {", "    fmt.Println(\"caught:\", r)", "  }", "}()", "panic(\"fatal\")"],
    fact: "recover works only inside a deferred function. Use error for a missing file. Use panic for a broken invariant.",
    cue: "recover belongs in defer. Ordinary failures return error." },
  { id: "rest-rangen", start: 4272, end: 4320, title: "for i := range 3", file: "range3.go",
    lines: ["for i := range 3 {", "  fmt.Println(i)", "}", "// 0 then 1 then 2"],
    fact: "Go 1.22 can range over an integer. It needs go 1.22 or newer in go.mod.",
    cue: "range 3 yields 0, 1, 2." },
];

CATALOG.forEach((item) => {
  SCENES.push({ id: item.id, start: item.start, end: item.end, title: item.title, mode: "HOW IT WORKS" });
});
SCENES.push({ id: "selftest", start: 4320, end: 4440, title: "Module self-test", mode: "PRACTICE" });
SCENES.push({ id: "close", start: 4440, end: 4500, title: "Next steps", mode: "RECAP" });

const CUES = [
  [0.3, 8, "Module 01. Go: Getting Started."],
  [8, 18, "Six lessons. One lecture."],
  [18, 28, "Predict first. Then look."],
  [28, 36, "The yellow line is the lecture voice."],
  [36.2, 50, "The first hour teaches the vital few."],
  [50, 64, "A small set of ideas carries most of the work."],
  [64, 78, "The last fifteen minutes collect the rest."],
  [78.2, 88, "Lesson 01.01. The compiler guards the door."],
  [88, 98, "Lesson 01.02. A module holds packages."],
  [98, 108, "Lesson 01.03. Every value has a type."],
  [108, 118, "Lesson 01.04. What is copied, and what is shared?"],
  [118, 128, "Lesson 01.05. An error is a returned value."],
  [128, 132, "Lesson 01.06. One for, three shapes."],
  [132, 140, "Six lessons. One path through the module."],
  [140.2, 158, "The module question: how does source become a process you can reason about?"],
  [158, 180, "We start with the compiler, then the project, then the values."],

  [180.2, 198, "Lesson 01.01. Introduction."],
  [198, 220, "Go is a compiled language. The compiler checks the program before it runs."],
  [220.2, 232, "One formatter."],
  [232, 244, "One binary."],
  [244, 256, "One concurrency model: the goroutine."],
  [256, 268, "A small language, and a large standard library."],
  [268, 280, "Explicit errors. No silent magic."],
  [280.2, 298, "package main marks an executable package."],
  [298, 316, "import \"fmt\" brings Println into this file."],
  [316, 336, "func main is where the process starts your code."],
  [336, 354, "Println writes Hello, World and a newline."],
  [354, 370, "Then main returns, and the process exits with status 0."],
  [370.2, 392, "go run builds a temporary binary, runs it, and deletes it."],
  [392, 414, "go build leaves the binary on disk."],
  [414, 432, "Predict: after go run hello.go, does hello.exe remain?"],
  [432, 437, "Pause and predict."],
  [437, 450, "No. Only go build leaves a lasting file."],
  [450.2, 468, "var n int = 3. var s string = \"path\"."],
  [468, 486, "Predict: does n + s compile?"],
  [486, 491, "Pause and predict."],
  [491, 512, "No. The compiler rejects int plus string."],
  [512, 530, "The error arrives at build time, before any process starts."],
  [530.2, 548, "var x int. var s string. var ok bool."],
  [548, 566, "Predict: what does Println show?"],
  [566, 571, "Pause and predict."],
  [571, 596, "It prints 0  false. The empty string sits between the two spaces."],
  [596, 620, "Zero value is part of the language. There is no leftover garbage."],
  [620.2, 644, "Vital few: the compiler checks types before the program runs."],
  [644, 666, "go run is for the learning loop. go build is for the artifact."],
  [666, 690, "Next: a real project needs a module."],

  [690.2, 710, "Lesson 01.02. Starting a project."],
  [710, 730, "A module, a package, and a file are three different boundaries."],
  [730.2, 754, "Where is the module root? The directory with go.mod."],
  [754, 780, "Where is the package? One directory. One package name."],
  [780, 810, "How do you import it? Module path plus the directory path."],
  [810.2, 836, "go mod init example.com/demo writes go.mod."],
  [836, 858, "The module line is the name other code will import."],
  [858, 880, "That name does not have to exist on the network while you work locally."],
  [880.2, 910, "internal/pricing is imported as example.com/shop/internal/pricing."],
  [910, 950, "The import path is a contract. A relative import is not allowed."],
  [950.2, 968, "import \"os\" with no use of os."],
  [968, 986, "Predict: does this file compile?"],
  [986, 991, "Pause and predict."],
  [991, 1012, "No. An unused import is a compile error."],
  [1012, 1030, "The same rule rejects an unused local variable."],
  [1030.2, 1060, "internal can be imported only by the parent tree of this module."],
  [1060, 1100, "An outside module cannot import that path. The compiler rejects it."],
  [1100.2, 1130, "Vital few: module root, package directory, import path."],
  [1130, 1170, "Next: every name in that package has a type and a value."],

  [1170.2, 1190, "Lesson 01.03. Primitive data types."],
  [1190, 1210, "A variable is a type plus a value."],
  [1210.2, 1240, "If you skip the initializer, Go writes the zero value."],
  [1240, 1280, "int starts at 0. string starts empty. bool starts false."],
  [1280.2, 1310, "b := a copies the value."],
  [1310, 1340, "Changing b leaves a alone."],
  [1340, 1360, "That copy is the default for ordinary values."],
  [1360.2, 1388, "A string is a read-only sequence of bytes. len(\"Gošća\") is 7."],
  [1388, 1416, "s[0] is the byte 71. This run prints 71."],
  [1416, 1450, "range walks runes. The index jumps over the second byte of š and ć."],
  [1450.2, 1480, "p := &n stores the address of n."],
  [1480, 1510, "Passing p still copies the address. It does not copy the whole value again."],
  [1510, 1534, "Predict: addOne(n) with n equal to 10. What is n after the call?"],
  [1534, 1539, "Pause and predict."],
  [1539, 1560, "n is still 10. The function changed only its copy."],
  [1560.2, 1580, "var n int = 1. if n { }"],
  [1580, 1598, "Predict: does this compile?"],
  [1598, 1603, "Pause and predict."],
  [1603, 1624, "No. An if condition must be a bool."],
  [1624, 1640, "Go will not treat 1 as true."],
  [1640.2, 1670, "Vital few: zero value, copy, bytes, and a copied address."],
  [1670, 1700, "A pointer lets a function change the original."],
  [1700, 1740, "Next: collections ask what is copied and what is shared."],

  [2460.2, 2480, "Lesson 01.05. Functions and methods."],
  [2480, 2500, "A function returns values. An error is one of those values."],
  [2500.2, 2530, "div returns a number and an error."],
  [2530, 2560, "If b is 0, the error is set and the number is the zero value."],
  [2560, 2600, "The caller checks err before using the number."],
  [2600.2, 2630, "defer registers a call for the end of the function."],
  [2630, 2660, "Arguments are evaluated immediately. x is 1 when defer is written."],
  [2660, 2700, "The print order is: now 2, then defer sees 1. Last deferred call runs first."],
  [2700.2, 2730, "defer f.Close inside a loop waits until the whole function returns."],
  [2730, 2750, "Predict: with many files, when do those handles close?"],
  [2750, 2755, "Pause and predict."],
  [2755, 2780, "They stay open until the outer function ends."],
  [2780, 2800, "Move the open and the defer into a smaller function."],
  [2800.2, 2840, "A value receiver gets a copy. Inc on a copy does not change the caller."],
  [2840, 2880, "A pointer receiver gets the address. Inc changes the original."],
  [2880, 2920, "If one method mutates, keep the method set on the pointer."],
  [2920.2, 2960, "Vital few: check the error, defer the cleanup, know which receiver you used."],
  [2960, 3030, "Next: the program chooses a path and repeats work."],

  [3030.2, 3050, "Lesson 01.06. Controlling program flow."],
  [3050, 3070, "if chooses. switch chooses. for repeats."],
  [3070.2, 3100, "A guard clause returns on the error path first."],
  [3100, 3130, "The happy path stays flat. It does not grow a pyramid of else."],
  [3130, 3160, "strconv.Atoi returns a number and an error. Check the error, then use the number."],
  [3160.2, 3190, "for i := 0; i < 3; i++ is the counter form."],
  [3190, 3220, "for i < 3 is the while form. for { } runs until break or return."],
  [3220, 3250, "Go has no separate while keyword."],
  [3250.2, 3280, "for _, v := range nums copies each element into v."],
  [3280, 3310, "Predict: v = 99. Does nums change?"],
  [3310, 3315, "Pause and predict."],
  [3315, 3334, "No. nums stays [10 20]."],
  [3334, 3350, "Write nums[i] when you mean to change the slice."],
  [3350.2, 3380, "break inside switch leaves the switch."],
  [3380, 3400, "Predict: does the loop stop on \"stop\"?"],
  [3400, 3405, "Pause and predict."],
  [3405, 3430, "No. The loop prints after switch: stop, then continues."],
  [3430, 3460, "return leaves the function. A label can break the outer loop later."],
  [3460.2, 3500, "Vital few: guard the error, remember range copies, and know what break leaves."],
  [3500, 3600, "The first hour ends here. The next fifteen minutes collect the rest."],
];

CATALOG.forEach((item) => {
  CUES.push([item.start + 0.2, item.end - 0.2, item.cue]);
});
CUES.push(
  [4320.2, 4332, "Self-test. Four questions."],
  [4332, 4337, "Pause and predict."],
  [4337, 4350, "n + s does not compile."],
  [4350, 4362, "addOne(n) with n equal to 10. What is n after the call?"],
  [4362, 4367, "Pause and predict."],
  [4367, 4380, "n is still 10."],
  [4380, 4392, "append(s, 3) without assignment. What does Println show?"],
  [4392, 4397, "Pause and predict."],
  [4397, 4410, "The slice stays [1 2]."],
  [4410, 4422, "break inside switch, inside for. Does the loop stop?"],
  [4422, 4427, "Pause and predict."],
  [4427, 4440, "No. break left the switch only."],
  [4440.2, 4464, "Keep the vital few: compiler, module, copy, shared shelf, error, and the one loop."],
  [4464, 4484, "Next is area 02. The same ideas return with more depth."],
  [4484, 4499.6, "Read the lesson, type the example, change one condition, and run it again."],
);

const PREDICTS = [
  { start: 432, end: 437 },
  { start: 486, end: 491 },
  { start: 566, end: 571 },
  { start: 986, end: 991 },
  { start: 1534, end: 1539 },
  { start: 1598, end: 1603 },
  { start: 2750, end: 2755 },
  { start: 3310, end: 3315 },
  { start: 3400, end: 3405 },
  { start: 4332, end: 4337 },
  { start: 4362, end: 4367 },
  { start: 4392, end: 4397 },
  { start: 4422, end: 4427 },
];
window.Lesson04.PREDICTS.forEach((p) => {
  PREDICTS.push({ start: p.start + L4_START, end: p.end + L4_START });
});

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const span = (t, a, b) => ease(clamp((t - a) / Math.max(0.001, b - a)));

function sceneAt(t) {
  return SCENES.find((s) => t >= s.start && t < s.end) || SCENES[SCENES.length - 1];
}
function cueAt(t) {
  const hit = CUES.find((c) => t >= c[0] && t < c[1]);
  return hit ? hit[2] : "";
}
function lessonAt(t) {
  return LESSONS.find((l) => t >= l.start && t < l.end) || LESSONS[LESSONS.length - 1];
}
function codeBlock(name, lines) {
  const body = lines.map((line, i) => `<span class="ln" data-ln="${i}">${line}</span>`).join("");
  return `<div class="code"><div class="bar"><i class="dot r"></i><i class="dot y"></i><i class="dot g"></i><span>${name}</span></div><pre>${body}</pre></div>`;
}
function shown(id, on) {
  const el = document.getElementById(id);
  if (el) el.hidden = !on;
}
function setBeat(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}
function highlight(blockId, line) {
  const block = document.getElementById(blockId);
  if (!block) return;
  block.querySelectorAll(".ln").forEach((ln) => ln.classList.toggle("on", Number(ln.dataset.ln) === line));
}
function waitLines(blockId, lastReady) {
  const block = document.getElementById(blockId);
  if (!block) return;
  block.querySelectorAll(".ln").forEach((ln) => {
    ln.hidden = Number(ln.dataset.ln) > lastReady;
  });
}
function onlyCard(rootId, index) {
  const root = document.getElementById(rootId);
  if (!root) return;
  const cards = [...root.children];
  cards.forEach((card, i) => { card.hidden = i !== index; });
  root.style.gridTemplateColumns = "1fr";
  root.dataset.lit = "1";
}
function showAll(rootId, cols) {
  const root = document.getElementById(rootId);
  if (!root) return;
  [...root.children].forEach((card) => { card.hidden = false; });
  root.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  root.dataset.lit = String(cols);
}
function modeClass(mode) {
  if (mode === "TRAP") return "mode trap";
  if (mode === "PRACTICE") return "mode practice";
  if (mode === "ANALOGY") return "mode analogy";
  if (mode === "RECAP") return "mode recap";
  if (mode === "COMPARE") return "mode compare";
  return "mode";
}
function showScene(id) {
  document.querySelectorAll(".scene").forEach((el) => {
    el.classList.toggle("on", el.dataset.scene === id);
  });
}

function card(title, body) {
  return `<div class="card mini"><h3>${title}</h3><p>${body}</p></div>`;
}

function build() {
  const catalogHtml = CATALOG.map((item) => `
    <section class="scene" data-scene="${item.id}">
      <div class="headrow"><h2 class="scene-h">${item.title}</h2><div class="beat">One leftover idea.</div></div>
      <div class="board split">
        <div class="panel fill roomy">${codeBlock(item.file, item.lines)}</div>
        <div class="panel fill roomy"><div class="call"><div><h3>${item.title}</h3><p>${item.fact}</p></div></div></div>
      </div>
    </section>`).join("");

  document.getElementById("world").innerHTML = `
    <section class="scene" data-scene="intro-open">
      <div class="headrow"><div><div class="hero-title">Go: Getting Started</div><div class="hero-sub">Basic · Module.01 · six lessons</div></div><div class="beat" id="intro-open-beat">Predict first.</div></div>
      <div class="board"><div class="panel fill roomy solo" id="intro-open-card"><h3>How to watch</h3><p>Read the code. Say the answer. Then let the next beat confirm it.</p></div></div>
    </section>
    <section class="scene" data-scene="intro-rule">
      <div class="headrow"><h2 class="scene-h">The vital few first</h2><div class="beat" id="intro-rule-beat">One rule.</div></div>
      <div class="board"><div class="grid2" id="intro-rule-cards">${card("First hour", "The vital few. Mechanism, trap, and prediction.")}${card("Last 15 minutes", "The rest of the catalog, kept short.")}</div></div>
    </section>
    <section class="scene" data-scene="intro-map">
      <div class="headrow"><h2 class="scene-h">Six lessons</h2><div class="beat" id="intro-map-beat">One lesson.</div></div>
      <div class="board"><div class="grid6" id="intro-lessons">
        ${card("01.01 Introduction", "The compiler guards the door.")}
        ${card("01.02 Starting a Project", "Module, package, file.")}
        ${card("01.03 Primitive Types", "Type, value, copy, address.")}
        ${card("01.04 Collections", "What is copied, and what is shared?")}
        ${card("01.05 Functions", "Error is a value. defer cleans up.")}
        ${card("01.06 Program Flow", "One for. range copies the element.")}
      </div></div>
    </section>
    <section class="scene" data-scene="intro-path">
      <div class="headrow"><h2 class="scene-h">The module question</h2><div class="beat">One question.</div></div>
      <div class="board"><div class="panel fill roomy solo"><h3>How does source become a process you can reason about?</h3><p>Compiler, module, values, collections, functions, then control flow.</p></div></div>
    </section>

    <section class="scene" data-scene="l1-open">
      <div class="headrow"><div><div class="hero-title">Introduction</div><div class="hero-sub">Lesson 01.01</div></div><div class="beat">One model.</div></div>
      <div class="board"><div class="panel fill roomy solo"><h3>The compiler guards the door</h3><p>Types are checked before the program runs. A bad program never becomes a process.</p></div></div>
    </section>
    <section class="scene" data-scene="l1-blades">
      <div class="headrow"><h2 class="scene-h">Five design choices</h2><div class="beat" id="l1-blade-beat">One choice.</div></div>
      <div class="board"><div class="grid3" id="l1-blades">
        ${card("gofmt", "One way to format code.")}
        ${card("One binary", "The toolchain writes a file the OS can start.")}
        ${card("Goroutine", "A cheap concurrent function. Channels come later.")}
        ${card("Small language", "The power sits in the standard library.")}
        ${card("Explicit errors", "Failure comes back as a value.")}
      </div></div>
    </section>
    <section class="scene" data-scene="l1-hello">
      <div class="headrow"><h2 class="scene-h">Hello World, line by line</h2><div class="beat" id="l1-hello-beat">One line.</div></div>
      <div class="board split">
        <div class="panel fill roomy" id="l1-hello-code">${codeBlock("hello.go", [
          `<span class="kw">package</span> main`,
          `<span class="kw">import</span> <span class="st">"fmt"</span>`,
          `<span class="kw">func</span> <span class="fn">main</span>() {`,
          `  fmt.<span class="fn">Println</span>(<span class="st">"Hello, World"</span>)`,
          `}`,
        ])}</div>
        <div class="panel fill roomy"><div class="term" id="l1-hello-out">waiting</div><div class="call" id="l1-hello-note"><div><h3>What this line does</h3><p></p></div></div></div>
      </div>
    </section>
    <section class="scene" data-scene="l1-life">
      <div class="headrow"><h2 class="scene-h">go run and go build</h2><div class="beat" id="l1-life-beat">One command.</div></div>
      <div class="board"><div class="panel fill roomy">
        <div class="gate" id="l1-life-gate"><div class="mbox"><span>source</span><em>hello.go</em></div><div class="arrowbig">→</div><div class="gatebox" id="l1-life-cmd">go run</div><div class="arrowbig">→</div><div class="mbox" id="l1-life-out"><span>disk</span><em>hello.go</em></div></div>
        <div class="call" id="l1-life-ask" hidden><div><h3>Predict</h3><p>After go run hello.go, does hello.exe remain in the folder?</p></div></div>
        <div class="call good" id="l1-life-ans" hidden><div><h3>No lasting binary</h3><p>go run deletes the temporary file. go build -o hello.exe leaves hello.exe.</p></div></div>
      </div></div>
    </section>
    <section class="scene" data-scene="l1-trap">
      <div class="headrow"><h2 class="scene-h">int plus string</h2><div class="beat" id="l1-trap-beat">Read the types.</div></div>
      <div class="board split">
        <div class="panel fill roomy" id="l1-trap-code">${codeBlock("mix.go", [
          `<span class="kw">var</span> n <span class="kw">int</span> = <span class="nm">3</span>`,
          `<span class="kw">var</span> s <span class="kw">string</span> = <span class="st">"path"</span>`,
          `fmt.<span class="fn">Println</span>(n + s)`,
        ])}</div>
        <div class="panel fill roomy">
          <div class="mem"><div class="mbox"><span>n</span><b>int</b><em>3</em></div><div class="mbox"><span>s</span><b>string</b><em>"path"</em></div></div>
          <div class="call" id="l1-trap-ask"><div><h3>Predict</h3><p>Does n + s compile?</p></div></div>
          <div class="call trap" id="l1-trap-ans" hidden><div><h3>Compiler rejects it</h3><p>invalid operation: n + s (mismatched types int and string)</p></div></div>
        </div>
      </div>
    </section>
    <section class="scene" data-scene="l1-zero">
      <div class="headrow"><h2 class="scene-h">Zero values print</h2><div class="beat" id="l1-zero-beat">No initializer.</div></div>
      <div class="board split">
        <div class="panel fill roomy" id="l1-zero-code">${codeBlock("zero.go", [
          `<span class="kw">var</span> x <span class="kw">int</span>`,
          `<span class="kw">var</span> s <span class="kw">string</span>`,
          `<span class="kw">var</span> ok <span class="kw">bool</span>`,
          `fmt.<span class="fn">Println</span>(x, s, ok)`,
        ])}</div>
        <div class="panel fill roomy">
          <div class="mem" id="l1-zero-mem"><div class="mbox"><span>x</span><b>int</b><em>0</em></div><div class="mbox"><span>s</span><b>string</b><em>""</em></div><div class="mbox"><span>ok</span><b>bool</b><em>false</em></div></div>
          <div class="call" id="l1-zero-ask"><div><h3>Predict</h3><p>What does Println show?</p></div></div>
          <div class="bigout" id="l1-zero-ans" hidden>0  false</div>
        </div>
      </div>
    </section>
    <section class="scene" data-scene="l1-recap">
      <div class="headrow"><h2 class="scene-h">Lesson 01.01 recap</h2><div class="beat" id="l1-recap-beat">One sentence.</div></div>
      <div class="board"><div class="grid2" id="l1-recap-cards">${card("Compiler first", "Types are checked before the program runs.")}${card("Two commands", "go run learns. go build leaves the artifact.")}</div></div>
    </section>

    <section class="scene" data-scene="l2-open">
      <div class="headrow"><div><div class="hero-title">Starting a Project</div><div class="hero-sub">Lesson 01.02</div></div><div class="beat">One model.</div></div>
      <div class="board"><div class="panel fill roomy solo"><h3>Module, package, file</h3><p>A module versions the code. A package compiles together. A file is only a piece of that package.</p></div></div>
    </section>
    <section class="scene" data-scene="l2-tree">
      <div class="headrow"><h2 class="scene-h">Three questions</h2><div class="beat" id="l2-tree-beat">One question.</div></div>
      <div class="board"><div class="panel fill roomy">
        <div class="tree" id="l2-tree-view"><div class="node">example.com/shop · go.mod</div><div class="kids"><div class="node">cmd/shop · package main</div><div class="node">internal/pricing · package pricing</div></div></div>
        <div class="call" id="l2-tree-note"><div><h3></h3><p></p></div></div>
      </div></div>
    </section>
    <section class="scene" data-scene="l2-init">
      <div class="headrow"><h2 class="scene-h">go mod init</h2><div class="beat">One file appears.</div></div>
      <div class="board split">
        <div class="panel fill roomy">${codeBlock("shell", ["go mod init example.com/demo"])}</div>
        <div class="panel fill roomy">${codeBlock("go.mod", ["module example.com/demo", "", "go 1.22"])}</div>
      </div>
    </section>
    <section class="scene" data-scene="l2-import">
      <div class="headrow"><h2 class="scene-h">The import path</h2><div class="beat">Module path plus directory.</div></div>
      <div class="board split">
        <div class="panel fill roomy">${codeBlock("main.go", [`<span class="kw">import</span> <span class="st">"example.com/shop/internal/pricing"</span>`])}</div>
        <div class="panel fill roomy"><div class="call"><div><h3>The path is the contract</h3><p>example.com/shop names the module. internal/pricing names the directory. Relative imports are not allowed.</p></div></div></div>
      </div>
    </section>
    <section class="scene" data-scene="l2-trap">
      <div class="headrow"><h2 class="scene-h">Unused import</h2><div class="beat" id="l2-trap-beat">Read the file.</div></div>
      <div class="board split">
        <div class="panel fill roomy">${codeBlock("unused.go", [`<span class="kw">package</span> main`, `<span class="kw">import</span> <span class="st">"os"</span>`, `<span class="kw">func</span> <span class="fn">main</span>() {}`])}</div>
        <div class="panel fill roomy">
          <div class="call" id="l2-trap-ask"><div><h3>Predict</h3><p>Does this file compile?</p></div></div>
          <div class="call trap" id="l2-trap-ans" hidden><div><h3>Compiler rejects it</h3><p>"os" imported and not used</p></div></div>
        </div>
      </div>
    </section>
    <section class="scene" data-scene="l2-internal">
      <div class="headrow"><h2 class="scene-h">internal stays inside</h2><div class="beat">One visibility rule.</div></div>
      <div class="board"><div class="panel fill roomy solo"><h3>Only the parent tree may import internal</h3><p>example.com/shop can import example.com/shop/internal/pricing. Another module cannot.</p></div></div>
    </section>
    <section class="scene" data-scene="l2-recap">
      <div class="headrow"><h2 class="scene-h">Lesson 01.02 recap</h2><div class="beat" id="l2-recap-beat">One sentence.</div></div>
      <div class="board"><div class="grid3" id="l2-recap-cards">${card("Module root", "The directory with go.mod.")}${card("Package", "One directory, one package name.")}${card("Import path", "Module path plus directory path.")}</div></div>
    </section>

    <section class="scene" data-scene="l3-open">
      <div class="headrow"><div><div class="hero-title">Primitive Data Types</div><div class="hero-sub">Lesson 01.03</div></div><div class="beat">One model.</div></div>
      <div class="board"><div class="panel fill roomy solo"><h3>Every variable is a type and a value</h3><p>The type fixes the operations and the zero value.</p></div></div>
    </section>
    <section class="scene" data-scene="l3-zero">
      <div class="headrow"><h2 class="scene-h">Zero value, not garbage</h2><div class="beat">One type at a time.</div></div>
      <div class="board"><div class="panel fill roomy"><div class="mem" id="l3-zero-mem"><div class="mbox"><span>n</span><b>int</b><em>0</em></div><div class="mbox"><span>s</span><b>string</b><em>""</em></div><div class="mbox"><span>ok</span><b>bool</b><em>false</em></div></div></div></div>
    </section>
    <section class="scene" data-scene="l3-copy">
      <div class="headrow"><h2 class="scene-h">Assignment copies</h2><div class="beat" id="l3-copy-beat">Two boxes.</div></div>
      <div class="board split">
        <div class="panel fill roomy">${codeBlock("copy.go", ["a := 7", "b := a", "b = 9"])}</div>
        <div class="panel fill roomy"><div class="mem"><div class="mbox" id="l3-copy-a"><span>a</span><b>int</b><em>7</em></div><div class="mbox" id="l3-copy-b"><span>b</span><b>int</b><em>7</em></div></div></div>
      </div>
    </section>
    <section class="scene" data-scene="l3-string">
      <div class="headrow"><h2 class="scene-h">A string is bytes</h2><div class="beat" id="l3-string-beat">Count the bytes.</div></div>
      <div class="board"><div class="panel fill roomy">
        <div class="bytes" id="l3-bytes"><i>G</i><i>o</i><i>C5</i><i>A1</i><i>C4</i><i>87</i><i>a</i></div>
        <div class="bigout" id="l3-string-out">"Gošća"</div>
        <div class="call" id="l3-string-note"><div><h3></h3><p></p></div></div>
      </div></div>
    </section>
    <section class="scene" data-scene="l3-ptr">
      <div class="headrow"><h2 class="scene-h">A pointer is a copied address</h2><div class="beat" id="l3-ptr-beat">One call.</div></div>
      <div class="board split">
        <div class="panel fill roomy" id="l3-ptr-code">${codeBlock("ptr.go", [
          `<span class="kw">func</span> <span class="fn">addOne</span>(v <span class="kw">int</span>) { v++ }`,
          `n := <span class="nm">10</span>`,
          `<span class="fn">addOne</span>(n)`,
          `fmt.<span class="fn">Println</span>(n)`,
        ])}</div>
        <div class="panel fill roomy">
          <div class="mem"><div class="mbox" id="l3-ptr-n"><span>n in main</span><b>int</b><em>10</em></div><div class="mbox" id="l3-ptr-v"><span>v in addOne</span><b>int</b><em>10</em></div></div>
          <div class="call" id="l3-ptr-ask"><div><h3>Predict</h3><p>After addOne(n), what is n?</p></div></div>
          <div class="call good" id="l3-ptr-ans" hidden><div><h3>n is still 10</h3><p>addOne changed only its copy. This run prints 10.</p></div></div>
        </div>
      </div>
    </section>
    <section class="scene" data-scene="l3-trap">
      <div class="headrow"><h2 class="scene-h">if n does not compile</h2><div class="beat" id="l3-trap-beat">The condition must be bool.</div></div>
      <div class="board split">
        <div class="panel fill roomy">${codeBlock("ifn.go", [`<span class="kw">var</span> n <span class="kw">int</span> = <span class="nm">1</span>`, `<span class="kw">if</span> n { }`])}</div>
        <div class="panel fill roomy">
          <div class="call" id="l3-trap-ask"><div><h3>Predict</h3><p>Does this compile?</p></div></div>
          <div class="call trap" id="l3-trap-ans" hidden><div><h3>Compiler rejects it</h3><p>non-boolean condition in if statement</p></div></div>
        </div>
      </div>
    </section>
    <section class="scene" data-scene="l3-recap">
      <div class="headrow"><h2 class="scene-h">Lesson 01.03 recap</h2><div class="beat" id="l3-recap-beat">One sentence.</div></div>
      <div class="board"><div class="grid2" id="l3-recap-cards">${card("Copy by default", "Assignment and arguments copy the value.")}${card("Pointer shares the change", "The address is copied. The write reaches the original.")}</div></div>
    </section>

    <section class="scene" data-scene="l5-open">
      <div class="headrow"><div><div class="hero-title">Functions and Methods</div><div class="hero-sub">Lesson 01.05</div></div><div class="beat">One model.</div></div>
      <div class="board"><div class="panel fill roomy solo"><h3>A function returns values</h3><p>Success and failure both come back to the caller. Nothing is thrown past the check.</p></div></div>
    </section>
    <section class="scene" data-scene="l5-error">
      <div class="headrow"><h2 class="scene-h">Error is a value</h2><div class="beat" id="l5-error-beat">One return path.</div></div>
      <div class="board split">
        <div class="panel fill roomy" id="l5-error-code">${codeBlock("div.go", [
          `<span class="kw">func</span> <span class="fn">div</span>(a, b <span class="kw">int</span>) (<span class="kw">int</span>, <span class="kw">error</span>) {`,
          `  <span class="kw">if</span> b == <span class="nm">0</span> { <span class="kw">return</span> <span class="nm">0</span>, fmt.<span class="fn">Errorf</span>(<span class="st">"division by zero"</span>) }`,
          `  <span class="kw">return</span> a / b, <span class="kw">nil</span>`,
          `}`,
        ])}</div>
        <div class="panel fill roomy"><div class="call" id="l5-error-note"><div><h3></h3><p></p></div></div></div>
      </div>
    </section>
    <section class="scene" data-scene="l5-defer">
      <div class="headrow"><h2 class="scene-h">defer runs on the way out</h2><div class="beat" id="l5-defer-beat">Arguments are captured now.</div></div>
      <div class="board split">
        <div class="panel fill roomy" id="l5-defer-code">${codeBlock("defer.go", [
          `x := <span class="nm">1</span>`,
          `<span class="kw">defer</span> fmt.<span class="fn">Println</span>(<span class="st">"defer sees"</span>, x)`,
          `x = <span class="nm">2</span>`,
          `fmt.<span class="fn">Println</span>(<span class="st">"now"</span>, x)`,
        ])}</div>
        <div class="panel fill roomy"><div class="term" id="l5-defer-out">waiting</div></div>
      </div>
    </section>
    <section class="scene" data-scene="l5-trap">
      <div class="headrow"><h2 class="scene-h">defer inside a loop</h2><div class="beat" id="l5-trap-beat">The close waits.</div></div>
      <div class="board split">
        <div class="panel fill roomy">${codeBlock("bad.go", [
          `<span class="kw">for</span> _, path := <span class="kw">range</span> paths {`,
          `  f, err := os.<span class="fn">Open</span>(path)`,
          `  <span class="kw">defer</span> f.<span class="fn">Close</span>()`,
          `}`,
        ])}</div>
        <div class="panel fill roomy">
          <div class="stack" id="l5-trap-stack"><div>file 1 still open</div><div>file 2 still open</div><div>file 3 still open</div></div>
          <div class="call" id="l5-trap-ask"><div><h3>Predict</h3><p>When do those files close?</p></div></div>
          <div class="call trap" id="l5-trap-ans" hidden><div><h3>At the end of the outer function</h3><p>defer is tied to the function, not to the loop turn. Open and close inside a helper.</p></div></div>
        </div>
      </div>
    </section>
    <section class="scene" data-scene="l5-recv">
      <div class="headrow"><h2 class="scene-h">Value and pointer receivers</h2><div class="beat" id="l5-recv-beat">One receiver.</div></div>
      <div class="board split">
        <div class="panel fill roomy" id="l5-recv-code">${codeBlock("counter.go", [
          `<span class="kw">func</span> (c Counter) <span class="fn">Value</span>() <span class="kw">int</span> { <span class="kw">return</span> c.n }`,
          `<span class="kw">func</span> (c *Counter) <span class="fn">Inc</span>() { c.n++ }`,
        ])}</div>
        <div class="panel fill roomy"><div class="mem"><div class="mbox" id="l5-recv-box"><span>Counter.n</span><b>int</b><em>0</em></div></div><div class="call" id="l5-recv-note"><div><h3></h3><p></p></div></div></div>
      </div>
    </section>
    <section class="scene" data-scene="l5-recap">
      <div class="headrow"><h2 class="scene-h">Lesson 01.05 recap</h2><div class="beat" id="l5-recap-beat">One sentence.</div></div>
      <div class="board"><div class="grid3" id="l5-recap-cards">${card("Check err", "Use the value only after the error is nil.")}${card("defer on the way out", "Cleanup runs when the function returns.")}${card("Pointer receiver", "A mutating method needs the address.")}</div></div>
    </section>

    <section class="scene" data-scene="l6-open">
      <div class="headrow"><div><div class="hero-title">Controlling Program Flow</div><div class="hero-sub">Lesson 01.06</div></div><div class="beat">One model.</div></div>
      <div class="board"><div class="panel fill roomy solo"><h3>One loop keyword</h3><p>if and switch choose a path. for repeats. range copies each element.</p></div></div>
    </section>
    <section class="scene" data-scene="l6-guard">
      <div class="headrow"><h2 class="scene-h">Leave early</h2><div class="beat">Error first. Happy path stays flat.</div></div>
      <div class="board split">
        <div class="panel fill roomy">${codeBlock("parse.go", [
          `n, err := strconv.<span class="fn">Atoi</span>(s)`,
          `<span class="kw">if</span> err != <span class="kw">nil</span> { <span class="kw">return</span> <span class="nm">0</span>, err }`,
          `<span class="kw">return</span> n, <span class="kw">nil</span>`,
        ])}</div>
        <div class="panel fill roomy"><div class="call good"><div><h3>Guard clause</h3><p>The error path returns immediately. The rest of the function is the normal path.</p></div></div></div>
      </div>
    </section>
    <section class="scene" data-scene="l6-for">
      <div class="headrow"><h2 class="scene-h">for is the only loop</h2><div class="beat" id="l6-for-beat">One form.</div></div>
      <div class="board"><div class="grid3" id="l6-for-cards">${card("Counter", "for i := 0; i < 3; i++")}${card("Condition", "for i < 3")}${card("Forever", "for { break }")}</div></div>
    </section>
    <section class="scene" data-scene="l6-range">
      <div class="headrow"><h2 class="scene-h">range copies the element</h2><div class="beat" id="l6-range-beat">v is a copy.</div></div>
      <div class="board split">
        <div class="panel fill roomy" id="l6-range-code">${codeBlock("range.go", [
          `nums := []<span class="kw">int</span>{<span class="nm">10</span>, <span class="nm">20</span>}`,
          `<span class="kw">for</span> _, v := <span class="kw">range</span> nums { v = <span class="nm">99</span> }`,
          `fmt.<span class="fn">Println</span>(nums)`,
        ])}</div>
        <div class="panel fill roomy">
          <div class="mem"><div class="mbox"><span>nums</span><b>[]int</b><em id="l6-range-nums">[10 20]</em></div><div class="mbox"><span>v</span><b>int</b><em id="l6-range-v">10</em></div></div>
          <div class="call" id="l6-range-ask"><div><h3>Predict</h3><p>After v = 99, what is nums?</p></div></div>
          <div class="call good" id="l6-range-ans" hidden><div><h3>nums stays [10 20]</h3><p>This run prints [10 20]. Change nums[i] when the slice itself must change.</p></div></div>
        </div>
      </div>
    </section>
    <section class="scene" data-scene="l6-trap">
      <div class="headrow"><h2 class="scene-h">break leaves the switch</h2><div class="beat" id="l6-trap-beat">Nearest switch or loop.</div></div>
      <div class="board split">
        <div class="panel fill roomy">${codeBlock("break.go", [
          `<span class="kw">for</span> _, c := <span class="kw">range</span> cmds {`,
          `  <span class="kw">switch</span> c {`,
          `  <span class="kw">case</span> <span class="st">"stop"</span>: <span class="kw">break</span>`,
          `  }`,
          `  fmt.<span class="fn">Println</span>(<span class="st">"after switch:"</span>, c)`,
          `}`,
        ])}</div>
        <div class="panel fill roomy">
          <div class="term" id="l6-trap-out">cmds: a, stop, b</div>
          <div class="call" id="l6-trap-ask"><div><h3>Predict</h3><p>Does the loop stop when c is "stop"?</p></div></div>
          <div class="call trap" id="l6-trap-ans" hidden><div><h3>The loop continues</h3><p>This run prints after switch: stop. break left the switch, not the for.</p></div></div>
        </div>
      </div>
    </section>
    <section class="scene" data-scene="l6-recap">
      <div class="headrow"><h2 class="scene-h">Lesson 01.06 recap</h2><div class="beat" id="l6-recap-beat">One sentence.</div></div>
      <div class="board"><div class="grid3" id="l6-recap-cards">${card("Guard first", "Return on the error path.")}${card("range copies", "v = 99 does not change the slice.")}${card("break is local", "Inside switch, break leaves the switch.")}</div></div>
    </section>

    ${catalogHtml}

    <section class="scene" data-scene="selftest">
      <div class="headrow"><h2 class="scene-h">Module self-test</h2><div class="beat" id="self-beat">Predict, then check.</div></div>
      <div class="board"><div class="panel fill roomy solo"><h3 id="self-q">Four questions from the vital few.</h3><p id="self-a">The answer stays hidden until the timer ends.</p></div></div>
    </section>
    <section class="scene" data-scene="close">
      <div class="headrow"><h2 class="scene-h">Next steps</h2><div class="beat">Area 02 is next.</div></div>
      <div class="board"><div class="panel fill roomy solo"><h3>Compiler, module, copy, shared shelf, error, one loop</h3><p>Type the example. Change one condition. Run it again.</p></div></div>
    </section>
  `;
  window.Lesson04.build();
}

function updateIntro(scene, local) {
  if (scene.id === "intro-rule") {
    const cards = document.querySelectorAll("#intro-rule-cards .card");
    cards[0].hidden = local >= 28;
    cards[1].hidden = local < 28;
    document.getElementById("intro-rule-cards").style.gridTemplateColumns = "1fr";
    setBeat("intro-rule-beat", local < 28 ? "First hour: the vital few." : "Last 15 minutes: the rest.");
  }
  if (scene.id === "intro-map") {
    const idx = local >= 54 ? -1 : Math.min(5, Math.floor(local / 9));
    if (idx < 0) {
      showAll("intro-lessons", 3);
      setBeat("intro-map-beat", "Six lessons. One path.");
    } else onlyCard("intro-lessons", idx);
  }
  if (scene.id === "l1-blades") {
    const idx = Math.min(4, Math.floor(local / 12));
    onlyCard("l1-blades", idx);
  }
}
function updateL1(scene, local) {
  if (scene.id === "l1-hello") {
    const line = local < 18 ? 0 : local < 36 ? 1 : local < 56 ? 3 : 4;
    waitLines("l1-hello-code", line);
    highlight("l1-hello-code", line);
    const notes = [
      "package main is required for an executable.",
      "Without import \"fmt\", Println does not exist in this file.",
      "main is where the runtime starts your code.",
      "Println writes Hello, World and a newline.",
      "main returns. The process exits with status 0.",
    ];
    const note = document.querySelector("#l1-hello-note p");
    if (note) note.textContent = notes[Math.min(4, Math.floor(local / 18))];
    document.getElementById("l1-hello-out").textContent = local >= 56 ? "Hello, World" : "no output yet";
  }
  if (scene.id === "l1-life") {
    const built = local >= 22;
    document.getElementById("l1-life-cmd").textContent = built ? "go build -o hello.exe" : "go run hello.go";
    document.getElementById("l1-life-out").querySelector("em").textContent = built ? "hello.exe" : "hello.go only";
    shown("l1-life-ask", local >= 44 && local < 67);
    shown("l1-life-ans", local >= 67);
    shown("l1-life-gate", local < 44 || local >= 67);
  }
  if (scene.id === "l1-trap") {
    shown("l1-trap-ask", local < 41);
    shown("l1-trap-ans", local >= 41);
  }
  if (scene.id === "l1-zero") {
    shown("l1-zero-mem", local < 18 || local >= 41);
    shown("l1-zero-ask", local >= 18 && local < 41);
    shown("l1-zero-ans", local >= 41);
  }
  if (scene.id === "l1-recap") onlyCard("l1-recap-cards", local < 24 ? 0 : 1);
}
function updateL2(scene, local) {
  if (scene.id === "l2-tree") {
    const note = document.querySelector("#l2-tree-note");
    const bits = [
      ["Module root", "The directory that contains go.mod."],
      ["Package", "One directory. Every file shares one package name."],
      ["Import path", "Module path plus the directory path."],
    ];
    const i = Math.min(2, Math.floor(local / 26));
    note.querySelector("h3").textContent = bits[i][0];
    note.querySelector("p").textContent = bits[i][1];
  }
  if (scene.id === "l2-trap") {
    shown("l2-trap-ask", local < 41);
    shown("l2-trap-ans", local >= 41);
  }
  if (scene.id === "l2-recap") onlyCard("l2-recap-cards", Math.min(2, Math.floor(local / 23)));
}
function updateL3(scene, local) {
  if (scene.id === "l3-zero") {
    const boxes = document.querySelectorAll("#l3-zero-mem .mbox");
    const i = Math.min(2, Math.floor(local / 23));
    boxes.forEach((box, n) => { box.hidden = n !== i; });
  }
  if (scene.id === "l3-copy") {
    const b = document.querySelector("#l3-copy-b em");
    b.textContent = local >= 50 ? "9" : "7";
    setBeat("l3-copy-beat", local < 30 ? "b := a copies 7." : local < 50 ? "Two boxes hold 7." : "b = 9 leaves a at 7.");
  }
  if (scene.id === "l3-string") {
    const note = document.querySelector("#l3-string-note");
    if (local < 28) {
      note.querySelector("h3").textContent = "Bytes, not characters";
      note.querySelector("p").textContent = "š and ć each occupy two UTF-8 bytes.";
      document.getElementById("l3-string-out").textContent = "len = 7 bytes";
    } else if (local < 56) {
      note.querySelector("h3").textContent = "s[0] is a byte";
      note.querySelector("p").textContent = "This run prints 71 for s[0].";
      document.getElementById("l3-string-out").textContent = "s[0] = 71";
    } else {
      note.querySelector("h3").textContent = "range yields runes";
      note.querySelector("p").textContent = "Indexes: 0, 1, 2, 4, 6. The index jumps over the second byte.";
      document.getElementById("l3-string-out").textContent = "5 runes";
    }
  }
  if (scene.id === "l3-ptr") {
    document.querySelector("#l3-ptr-v em").textContent = local >= 30 && local < 84 ? "11" : "10";
    shown("l3-ptr-v", local < 84);
    shown("l3-ptr-ask", local >= 60 && local < 89);
    shown("l3-ptr-ans", local >= 89);
    shown("l3-ptr-n", local < 60 || local >= 89);
  }
  if (scene.id === "l3-trap") {
    shown("l3-trap-ask", local < 43);
    shown("l3-trap-ans", local >= 43);
  }
  if (scene.id === "l3-recap") onlyCard("l3-recap-cards", local < 30 ? 0 : 1);
}
function updateL5(scene, local) {
  if (scene.id === "l5-error") {
    const note = document.querySelector("#l5-error-note");
    if (local < 30) {
      highlight("l5-error-code", 1);
      note.querySelector("h3").textContent = "Failure path";
      note.querySelector("p").textContent = "b == 0 returns 0 and an error value.";
    } else if (local < 60) {
      highlight("l5-error-code", 2);
      note.querySelector("h3").textContent = "Success path";
      note.querySelector("p").textContent = "The quotient comes back with a nil error.";
    } else {
      highlight("l5-error-code", 0);
      note.querySelector("h3").textContent = "Caller checks first";
      note.querySelector("p").textContent = "Use the number only after err is nil.";
    }
  }
  if (scene.id === "l5-defer") {
    const out = document.getElementById("l5-defer-out");
    if (local < 30) out.textContent = "defer captures x = 1";
    else if (local < 60) out.textContent = "now 2";
    else out.textContent = "now 2\ndefer sees 1";
  }
  if (scene.id === "l5-trap") {
    shown("l5-trap-stack", local < 30 || local >= 55);
    shown("l5-trap-ask", local >= 30 && local < 55);
    shown("l5-trap-ans", local >= 55);
  }
  if (scene.id === "l5-recv") {
    const note = document.querySelector("#l5-recv-note");
    const box = document.querySelector("#l5-recv-box em");
    if (local < 40) {
      highlight("l5-recv-code", 0);
      box.textContent = "0";
      note.querySelector("h3").textContent = "Value receiver";
      note.querySelector("p").textContent = "Value works on a copy. The caller stays unchanged.";
    } else {
      highlight("l5-recv-code", 1);
      box.textContent = local >= 70 ? "1" : "0";
      note.querySelector("h3").textContent = "Pointer receiver";
      note.querySelector("p").textContent = "Inc writes through the address. Counter.n becomes 1.";
    }
  }
  if (scene.id === "l5-recap") onlyCard("l5-recap-cards", Math.min(2, Math.floor(local / 36)));
}
function updateL6(scene, local) {
  if (scene.id === "l6-for") onlyCard("l6-for-cards", Math.min(2, Math.floor(local / 30)));
  if (scene.id === "l6-range") {
    document.getElementById("l6-range-v").textContent = local >= 30 && local < 65 ? "99" : "10";
    shown("l6-range-ask", local >= 30 && local < 65);
    shown("l6-range-ans", local >= 65);
  }
  if (scene.id === "l6-trap") {
    shown("l6-trap-ask", local >= 30 && local < 55);
    shown("l6-trap-ans", local >= 55);
    document.getElementById("l6-trap-out").textContent = local >= 55
      ? "after switch: a\nafter switch: stop\nafter switch: b\nloop done"
      : "cmds: a, stop, b";
  }
  if (scene.id === "l6-recap") onlyCard("l6-recap-cards", Math.min(2, Math.floor((local - 0) / 46)));
}
function updateSelf(local) {
  const q = document.getElementById("self-q");
  const a = document.getElementById("self-a");
  const items = [
    [0, "Does n + s compile?", "No. The compiler rejects int plus string."],
    [30, "addOne(n) with n equal to 10. What is n after the call?", "n is still 10."],
    [60, "append(s, 3) without assignment. What does Println show?", "The slice stays [1 2]."],
    [90, "break inside switch, inside for. Does the loop stop?", "No. break left the switch only."],
  ];
  let cur = items[0];
  items.forEach((item) => { if (local >= item[0]) cur = item; });
  const reveal = local >= cur[0] + 17;
  q.textContent = cur[1];
  a.textContent = reveal ? cur[2] : "The answer stays hidden until the timer ends.";
}

function updateTimer(t) {
  const timer = document.getElementById("timer");
  const hit = PREDICTS.find((p) => t >= p.start && t < p.end);
  if (!hit) {
    timer.classList.remove("on");
    return;
  }
  timer.classList.add("on");
  const left = hit.end - t;
  timer.querySelector("b").textContent = String(left <= 0.2 ? 0 : Math.min(5, Math.ceil(left)));
}

function applyChrome(t, scene) {
  const lesson = lessonAt(t);
  const stage = document.getElementById("stage");
  stage.style.setProperty("--accent", lesson.accent);
  stage.style.setProperty("--cell-line", lesson.accent);
  document.querySelectorAll("#dots i").forEach((dot, i) => {
    dot.classList.toggle("on", lesson.n === i + 1 || (lesson.n === 7 && i === 5));
  });
  const chip = scene && t >= L4_START && t < L4_END
    ? document.getElementById("chip").textContent
    : (scene ? `${lesson.chip} — ${scene.title}` : lesson.chip);
  if (!(t >= L4_START && t < L4_END)) document.getElementById("chip").textContent = chip;
  document.getElementById("lesson-index").textContent = lesson.index;
  if (scene && !(t >= L4_START && t < L4_END)) {
    const mode = document.getElementById("mode");
    mode.textContent = scene.mode;
    mode.className = modeClass(scene.mode);
  }
  document.getElementById("bar").style.width = `${(t / DURATION) * 100}%`;
}

function render(t) {
  t = clamp(t, 0, DURATION - 0.001);
  if (t >= L4_START && t < L4_END) {
    window.Lesson04.render(t - L4_START);
    applyChrome(t, null);
    document.getElementById("bar").style.width = `${(t / DURATION) * 100}%`;
    return;
  }
  document.getElementById("fx").innerHTML = "";
  document.querySelectorAll("#links path").forEach((path) => path.remove());
  const scene = sceneAt(t);
  const local = t - scene.start;
  showScene(scene.id);
  applyChrome(t, scene);
  document.getElementById("subs").textContent = cueAt(t);
  updateTimer(t);
  updateIntro(scene, local);
  updateL1(scene, local);
  updateL2(scene, local);
  updateL3(scene, local);
  updateL5(scene, local);
  updateL6(scene, local);
  if (scene.id === "selftest") updateSelf(local);
}

function boot() {
  build();
  window.DURATION = DURATION;
  window.render = render;
  window.PROBES = () => ([
    { name: "intro-open", t: 12 },
    { name: "intro-rule", t: 44 },
    { name: "intro-map", t: 92 },
    { name: "intro-map-all", t: 136 },
    { name: "l1-hello", t: 340 },
    { name: "l1-life-predict", t: 434 },
    { name: "l1-trap-predict", t: 488 },
    { name: "l1-trap-answer", t: 500 },
    { name: "l1-zero-answer", t: 590 },
    { name: "l2-tree", t: 760 },
    { name: "l2-trap-predict", t: 988 },
    { name: "l2-trap-answer", t: 1000 },
    { name: "l3-string", t: 1400 },
    { name: "l3-ptr-predict", t: 1536 },
    { name: "l3-ptr-answer", t: 1550 },
    { name: "l4-slice", t: 1740 + 140 },
    { name: "l4-trap-predict", t: 1740 + 354 },
    { name: "l5-defer", t: 2670 },
    { name: "l5-trap-predict", t: 2752 },
    { name: "l6-range-predict", t: 3312 },
    { name: "l6-trap-answer", t: 3420 },
    { name: "rest-float", t: 3900 },
    { name: "self-predict", t: 4334 },
    { name: "self-answer", t: 4342 },
    { name: "close", t: 4470 },
  ]);
  render(0);
  if (!new URLSearchParams(location.search).has("capture")) {
    const t0 = performance.now();
    const tick = (now) => {
      render(((now - t0) / 1000) % DURATION);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

document.fonts.ready.then(boot);
