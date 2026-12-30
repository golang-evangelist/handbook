# Coverage: GoPath Basic Module.01

Every `##` and `###` section of the six source lessons. `#### What happens here` subsections follow their parent example. Examples are adapted to the running shop domain.

## 01.01-Introduction.md

| Section | Where | Scenes / reason |
|---|---|---|
| Lesson goals | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Prerequisite | Core | `00-intro.title` |
| Problem this lesson solves | Core | `01-core.why` |
| Mental model | Core | `01-core.design`, `01-core.compile` |
| Mechanism | Core + Deep dive | Umbrella heading; covered by the sections below. |
| History and compatibility | Core + Deep dive | `01-core.why`, `11-deep.compat` |
| Static typing | Core | `01-core.predict-types` |
| Compiling to a single binary file | Core + Deep dive | `01-core.compile`, `11-deep.toolchain` |
| Garbage collector (GC) | Core | `01-core.gc` |
| Goroutine | Core | `01-core.goroutines`, `01-core.predict-go` |
| gofmt | Core + Deep dive | `01-core.design`, `11-deep.compat` |
| Simplicity instead of class inheritance | Core | `01-core.parts` |
| Where Go is used — and where it is not the first choice | Deep dive | `11-deep.fit` |
| Short comparison of design decisions | Core + Deep dive | `01-core.why`, `11-deep.fit`. Condensed; the full five-language table is left in the written lesson. |
| Anatomy of Hello World — line by line | Core | `01-core.hello`, `01-core.seeds` |
| Life cycle: `go run` versus `go build` | Core | `01-core.runbuild` |
| The standard library as part of the design | Core + Deep dive | `01-core.design`, `11-deep.cli` |
| Culture of explicit errors (preview) | Core | `01-core.seeds` |
| Zero value (preview) | Core | `01-core.seeds` |
| Exported and unexported (preview) | Core | `01-core.seeds` |
| How to learn this course | Core | `00-intro.learn` |
| Rules and syntax | Core + Deep dive | `01-core.hello`, `01-core.imports`, `01-core.predict-go`, `11-deep.compat` |
| Examples | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Example 1 — Hello World with `go run` | Core | `01-core.hello`, `01-core.imports` |
| Example 2 — Multiple imports and short formatting | Deep dive | `11-deep.cli` |
| Example 3 — `go build` and a lasting binary | Core + Deep dive | `01-core.runbuild`, `11-deep.cli` |
| Example 4 — Concurrency in one sentence (goroutine) | Deep dive | `11-deep.interleave` |
| Decision analysis | Core + Deep dive | `01-core.why`, `01-core.design`, `11-deep.fit` |
| Trade-offs | Deep dive | `11-deep.fit` |
| Common mistakes | Core | `01-core.recap`, `01-core.imports`, `01-core.predict-go`, `01-core.parts` |
| Idiomatic Go | Core + Deep dive | `01-core.design`, `11-deep.cli`, `12-deep.naming` |
| Practical scenario | Core + Deep dive | `02-core.scenario`, `11-deep.cli`. Adapted to the shop's stock checker. |
| Exercises | Postponed | Hands-on homework for the written lesson; the closing scene `17-end.end` points viewers to it. |
| Check questions | Core | `01-core.recap`, `07-recap.test1`, `07-recap.test2`. Answers are taught in the lesson; one question per lesson is in the self-test. |
| Summary | Core | `01-core.recap` |
| Previous lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |
| Next lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |

## 01.02-Starting-a-Project.md

| Section | Where | Scenes / reason |
|---|---|---|
| Lesson goals | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Prerequisite | Postponed | Not narrated: the lessons play in order, so the prerequisite is the preceding segment. |
| Problem this lesson solves | Core | `02-core.layers` |
| Mental model | Core | `02-core.layers`, `02-core.layout` |
| Mechanism | Core + Deep dive | Umbrella heading; covered by the sections below. |
| `go mod init` — what it exactly does | Core | `02-core.init` |
| Module path as a contract, not as a URL obligation | Core | `02-core.init` |
| Adding code — package pattern, not a “script” | Core | `02-core.layout` |
| Anatomy of an import path — with concrete values | Core | `02-core.predict-import` |
| `go build` — which `main`, which artifact | Core + Deep dive | `02-core.daily`, `12-deep.multi` |
| `gofmt` / `go fmt` | Core + Deep dive | `02-core.daily`, `12-deep.habits` |
| `go vet` | Core | `02-core.predict-vet` |
| `go.sum` and `go mod tidy` (what you should know from day one) | Core | `02-core.deps` |
| GOPATH versus modules | Deep dive | `12-deep.gopath` |
| The `internal/` rule — step by step | Core | `02-core.locks` |
| Minimal workspace example — compilation flow | Core | `02-core.trace` |
| Multiple `main` packages in one module | Core + Deep dive | `02-core.layout`, `12-deep.multi` |
| Package name versus directory name | Core + Deep dive | `02-core.trace`, `12-deep.naming` |
| What the compiler does with `go.mod` during an error | Deep dive | `12-deep.multi` |
| Security angle at project start | Deep dive | `12-deep.habits` |
| Daily cycle (habit mechanism) | Core | `02-core.daily` |
| Rules and syntax | Core | `02-core.layers`, `02-core.predict-import`, `02-core.locks` |
| Examples | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Example 1 — Init, main, run | Core | `02-core.init`, `02-core.layout` |
| Example 2 — Internal package and import | Core | `02-core.trace` |
| Example 3 — gofmt and go vet in a loop | Core | `02-core.predict-vet` |
| Example 4 — Small real layout with two commands | Deep dive | `12-deep.multi` |
| Example 5 — Deliberate import failure and reading the message | Deep dive | `12-deep.multi` |
| Decision analysis | Core | `02-core.layout`, `02-core.locks`, `02-core.daily` |
| Trade-offs | Deep dive | `12-deep.habits`, `12-deep.naming` |
| Common mistakes | Core + Deep dive | `02-core.recap`, `12-deep.naming`, `12-deep.multi` |
| Idiomatic Go | Core + Deep dive | `02-core.layout`, `02-core.daily`, `02-core.deps`, `12-deep.habits` |
| Practical scenario | Core + Deep dive | `02-core.scenario`, `12-deep.habits`. Adapted to the shop. |
| Exercises | Postponed | Hands-on homework for the written lesson; the closing scene `17-end.end` points viewers to it. |
| Check questions | Core | `02-core.recap`, `07-recap.test1`, `07-recap.test2`. Answers are taught in the lesson; one question per lesson is in the self-test. |
| Summary | Core | `02-core.recap` |
| Previous lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |
| Next lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |

## 01.03-Working-with-Primitive-Data-Types.md

| Section | Where | Scenes / reason |
|---|---|---|
| Lesson goals | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Prerequisite | Postponed | Not narrated: the lessons play in order, so the prerequisite is the preceding segment. |
| Problem this lesson solves | Core | `03-core.strings`, `03-core.numbers`, `03-core.predict-conv` |
| Mental model | Core | `03-core.zero`, `03-core.strings`, `03-core.pointers` |
| Mechanism | Core + Deep dive | Umbrella heading; covered by the sections below. |
| bool | Core | `03-core.bool` |
| Numeric types | Core + Deep dive | `03-core.numbers`, `13-deep.more-types` |
| Strict conversions — line by line | Core | `03-core.predict-conv` |
| float64 and “weird” addition | Core | `03-core.floats` |
| String — bytes, not “characters” | Core + Deep dive | `03-core.strings`, `03-core.predict-range`, `13-deep.more-types` |
| Zero value — table and meaning | Core | `03-core.zero` |
| var versus := | Core | `03-core.declare` |
| Constants and iota | Core + Deep dive | `03-core.consts`, `13-deep.untyped` |
| Typed vs untyped constants | Deep dive | `13-deep.untyped` |
| Pointer — address without arithmetic | Core + Deep dive | `03-core.pointers`, `13-deep.newptr` |
| Pass by value — copy of the argument | Core | `03-core.predict-copy` |
| Rules and syntax | Core | `03-core.predict-conv`, `03-core.declare`, `03-core.strings`, `03-core.pointers` |
| Examples | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Example 1 — Types, zero value, conversions | Core | `03-core.zero`, `03-core.predict-conv`, `03-core.floats` |
| Example 2 — byte, rune, string | Core + Deep dive | `03-core.strings`, `03-core.predict-range`, `13-deep.more-types` |
| Example 3 — Constants, iota, typed constants | Core + Deep dive | `03-core.consts`, `13-deep.untyped` |
| Example 4 — Pointer and pass by value | Core | `03-core.predict-copy`, `03-core.pointers` |
| Example 5 — Mini reference in code: when which type | Core | `03-core.scenario`, `03-core.pick` |
| Mini-table: quick choice | Core | `03-core.pick` |
| Decision analysis | Core + Deep dive | `03-core.pick`, `13-deep.newptr`, `13-deep.untyped` |
| Trade-offs | Core + Deep dive | `03-core.numbers`, `13-deep.newptr`, `13-deep.untyped` |
| Common mistakes | Core | `03-core.recap`, `03-core.predict-range` |
| Idiomatic Go | Core | `03-core.declare`, `03-core.bool`, `03-core.floats` |
| Practical scenario | Core | `03-core.scenario`, `03-core.floats`, `03-core.predict-range` |
| Exercises | Postponed | Hands-on homework for the written lesson; the closing scene `17-end.end` points viewers to it. |
| Check questions | Core | `03-core.recap`, `07-recap.test1`, `07-recap.test2`. Answers are taught in the lesson; one question per lesson is in the self-test. |
| Summary | Core | `03-core.recap` |
| Previous lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |
| Next lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |

## 01.04-Working-with-Collections.md

| Section | Where | Scenes / reason |
|---|---|---|
| Lesson goals | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Prerequisite | Postponed | Not narrated: the lessons play in order, so the prerequisite is the preceding segment. |
| Problem this lesson solves | Core | `04-core.scene1_roadmap` |
| Mental model | Core | `04-core.scene1_roadmap` |
| Mechanism | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Array — fixed length in the type | Core + Deep dive | `04-core.scene2_array`, `14-deep.extras` |
| Slice — header over an array | Core + Deep dive | `04-core.scene3_slice`, `14-deep.make` |
| append — always keep the result | Core + Deep dive | `04-core.scene4_append`, `14-deep.extras` |
| Sharing the backing array | Core | `04-core.scene5_predict_slice`, `04-core.scene6_safe_copies` |
| Map — hash table with a nil trap | Core | `04-core.scene8_map`, `04-core.scene9_map_rules` |
| Struct — field schema | Core | `04-core.scene10_struct`, `04-core.scene11_predict_struct` |
| Composite literal — quick overview | Core + Deep dive | `04-core.scene10_struct`, `14-deep.literals` |
| Rules and syntax | Core + Deep dive | `04-core.scene9_map_rules`, `14-deep.extras`, `14-deep.literals`, `06-core.range` |
| Examples | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Example 1 — Array vs slice, len/cap, append | Core | `04-core.scene2_array`, `04-core.scene4_append` |
| Example 2 — Shared memory and the append trap | Core | `04-core.scene5_predict_slice`, `04-core.scene6_safe_copies` |
| Example 3 — Map: nil, make, comma-ok, delete | Core | `04-core.scene8_map`, `04-core.scene9_map_rules` |
| Example 4 — Struct and a slice of structs | Core + Deep dive | `04-core.scene7_range_slice`, `04-core.scene11_predict_struct`, `14-deep.literals` |
| Example 5 — Array as a contract, set pattern, combination | Core | `04-core.scene12_decision` |
| Example 6 — make len versus cap (predict) | Deep dive | `14-deep.make` |
| Decision analysis | Core + Deep dive | `04-core.scene12_decision`, `14-deep.beyond` |
| Trade-offs | Core + Deep dive | `04-core.scene4_append`, `04-core.scene6_safe_copies`, `14-deep.beyond`, `05-core.choose` |
| Common mistakes | Core + Deep dive | `04-core.scene13_recap`, `14-deep.make`, `14-deep.extras` |
| Idiomatic Go | Core + Deep dive | `04-core.scene12_decision`, `14-deep.literals` |
| Practical scenario | Core + Deep dive | `04-core.scene8_map`, `04-core.scene9_map_rules`, `04-core.scene11_predict_struct`, `14-deep.literals`. The three bugs are taught through the core examples. |
| Exercises | Postponed | Hands-on homework for the written lesson; the closing scene `17-end.end` points viewers to it. |
| Check questions | Core | `04-core.scene13_recap`, `07-recap.test1`, `07-recap.test2`. Answers are taught in the lesson; one question per lesson is in the self-test. |
| Additional mechanism: copy, clone, full slice expression | Core + Deep dive | `04-core.scene6_safe_copies`, `14-deep.extras` |
| Additional mechanism: nil slice vs empty slice | Core | `04-core.scene3_slice` |
| Mini exercise in your head: map + struct together | Deep dive | `14-deep.mapstruct` |
| Additional mechanism: len, cap, and “empty but capacious” | Deep dive | `14-deep.make`, `14-deep.extras` |
| Quick choices before the next lesson | Core | `04-core.scene12_decision` |
| Summary | Core | `04-core.scene13_recap` |
| Previous lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |
| Next lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |

## 01.05-Creating-Functions-and-Methods.md

| Section | Where | Scenes / reason |
|---|---|---|
| Lesson goals | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Prerequisite | Postponed | Not narrated: the lessons play in order, so the prerequisite is the preceding segment. |
| Problem this lesson solves | Core | `05-core.func`, `05-core.predict-recv` |
| Mental model | Core | `05-core.func`, `05-core.errors`, `05-core.defer` |
| Mechanism | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Basic function | Core | `05-core.func` |
| Multiple return values and error | Core + Deep dive | `05-core.errors`, `05-core.check`, `15-deep.named` |
| Named result | Deep dive | `15-deep.named`, `15-deep.defertime` |
| Variadic parameters | Core | `05-core.variadic` |
| defer — deferred cleanup | Core + Deep dive | `05-core.defer`, `05-core.predict-defer`, `15-deep.deferloop` |
| Method and receiver | Core | `05-core.methods`, `05-core.predict-recv`, `05-core.choose` |
| Composition instead of inheritance | Core | `05-core.embed` |
| Rules and syntax | Core | `05-core.check`, `05-core.variadic`, `05-core.choose` |
| Examples | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Example 1 — Multiple returns and error | Core + Deep dive | `05-core.errors`, `05-core.check`, `15-deep.named` |
| Example 2 — Variadic, named result, defer | Core + Deep dive | `05-core.variadic`, `05-core.defer`, `15-deep.defertime` |
| Example 3 — Value vs pointer receiver | Core | `05-core.predict-recv` |
| Example 4 — Composition and embedding | Core | `05-core.embed` |
| Example 5 — defer in a loop (trap) and the fix | Deep dive | `15-deep.deferloop` |
| Example 6 — blank identifier and an error you must not swallow | Core + Deep dive | `05-core.check`, `15-deep.methodset` |
| Decision analysis | Core + Deep dive | `05-core.choose`, `15-deep.review` |
| Trade-offs | Deep dive | `15-deep.review`, `15-deep.deferloop` |
| Common mistakes | Core + Deep dive | `05-core.recap`, `05-core.check`, `05-core.variadic`, `15-deep.deferloop` |
| Idiomatic Go | Core | `05-core.check`, `05-core.methods`, `05-core.choose` |
| Practical scenario | Core + Deep dive | `05-core.together`, `15-deep.deferloop`. The Ledger scenario is replaced; see VERIFICATION.md. |
| Exercises | Postponed | Hands-on homework for the written lesson; the closing scene `17-end.end` points viewers to it. |
| Check questions | Core | `05-core.recap`, `07-recap.test1`, `07-recap.test2`. Answers are taught in the lesson; one question per lesson is in the self-test. |
| Additional mechanism: method set (introduction) | Deep dive | `15-deep.methodset` |
| Additional mechanism: function as value (preview) | Deep dive | `15-deep.methodset` |
| Checklist before merging a function | Core + Deep dive | `15-deep.review`, `05-core.together` |
| Summary | Core | `05-core.recap` |
| Previous lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |
| Next lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |

## 01.06-Controlling-Program-Flow.md

| Section | Where | Scenes / reason |
|---|---|---|
| Lesson goals | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Prerequisite | Postponed | Not narrated: the lessons play in order, so the prerequisite is the preceding segment. |
| Problem this lesson solves | Core | `06-core.guard`, `06-core.loops` |
| Mental model | Core | `06-core.guard`, `06-core.panic` |
| Mechanism | Core + Deep dive | Umbrella heading; covered by the sections below. |
| `if` with init — narrower scope | Core | `06-core.predict-init` |
| Guard clauses — shallow happy path | Core | `06-core.guard` |
| `switch` with a value | Core + Deep dive | `06-core.switch`, `16-deep.more-flow` |
| `switch` without an expression — a substitute for an `else if` chain | Core | `06-core.switch2` |
| Three forms of `for` | Core | `06-core.loops` |
| `range` | Core | `06-core.range` |
| `break` / `continue` | Core | `06-core.range`, `06-core.predict-break` |
| `panic` / `recover` (introduction) | Core | `06-core.panic` |
| Concrete trace: from raw string to discount | Core | `06-core.trace` |
| What the compiler rejects in control flow | Core + Deep dive | `06-core.switch`, `06-core.predict-init`, `16-deep.more-flow` |
| Mapping from other languages | Deep dive | `16-deep.habits`, `16-deep.more-flow` |
| Mini checklist before merge | Core | `06-core.recap` |
| Rules and syntax | Core + Deep dive | `06-core.guard`, `06-core.range`, `16-deep.machine` |
| Examples | Core + Deep dive | Umbrella heading; covered by the sections below. |
| Example 1 — if init and guard clauses | Core | `06-core.trace`, `06-core.predict-init` |
| Example 2 — switch with and without an expression | Core | `06-core.switch`, `06-core.switch2` |
| Example 3 — for forms, range, Go 1.22 integer range | Core | `06-core.loops`, `06-core.range` |
| Example 4 — panic/recover only as isolation | Core | `06-core.panic` |
| Example 5 — break in switch inside for (trap) | Core | `06-core.predict-break` |
| Decision analysis | Core | `06-core.decide` |
| Trade-offs | Core + Deep dive | `06-core.guard`, `06-core.loops`, `16-deep.more-flow`, `16-deep.machine` |
| Common mistakes | Core | `06-core.recap`, `06-core.panic` |
| Idiomatic Go | Core + Deep dive | `06-core.guard`, `06-core.batch`, `16-deep.habits` |
| Practical scenario | Core + Deep dive | `06-core.batch`, `06-core.panic`, `16-deep.machine`. Worker scenario represented by the batch and isolation examples. |
| Exercises | Postponed | Hands-on homework for the written lesson; the closing scene `17-end.end` points viewers to it. |
| Check questions | Core | `06-core.recap`, `07-recap.test1`, `07-recap.test2`. Answers are taught in the lesson; one question per lesson is in the self-test. |
| Additional example: parsing a list with continue | Core | `06-core.batch` |
| Additional example: switch + for for a small state machine | Deep dive | `16-deep.machine` |
| Control flow checklist | Core | `06-core.recap` |
| Final mental model of the lesson | Core | `06-core.guard`, `06-core.recap` |
| Summary | Core | `06-core.recap` |
| Previous lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |
| Next lesson | Postponed | Navigation link only; the video order and recap transitions replace it. |

## Totals

- Core + Deep dive: 70
- Core: 101
- Deep dive: 21
- Postponed: 23

## Sub-points condensed or left to the written lessons

- 01.01: the full Go/C/Java/Python/Rust comparison table; `os.Getpid` and `runtime.Version`; GC roots and escape details; generics history (Go 1.18); "comments explain why".
- 01.02: `go.work` workspaces; `go fmt ./...` as an alias; the exact error when running outside a module.
- 01.03: the complete int16/uint16/uint32/uint64 range table; `unsafe` for pointer arithmetic.
- 01.04: `append([]int(nil), s...)` copy idiom (covered by `copy` and `slices.Clone`); memory overhead of maps.
- 01.05: the temporary-file `Remove`/`Close` ordering example (LIFO is shown with prints); the ~20-line style limit for naked returns; variadic allocation cost.
- 01.06: the separate HTTP-method classification example.

## Material added beyond the .md files

- From the approved v4 prototype: range copy vs index, json/v2 note, concurrent map writes, `slices.Sorted`/`maps.Keys`.
- Promised by the v4 recap's "Safe to Postpone" column: `slices.SortFunc`, struct padding, `sync.Mutex`/`sync.Map` (`14-deep.beyond`).
- Small supporting points, each verified: small growable goroutine stacks, `os.Exit` skipping defers, integer overflow and truncation (`13-deep.limits`), shifting stored iota values, unexported fields and JSON, shadowing and per-iteration loop variables (`16-deep.scope2`), no ternary operator, number/text conversion (`13-deep.convert`), `slices.Index`.
