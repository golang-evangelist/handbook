# Verification

**Go version:** `go version go1.27.3 linux/amd64`. Checked by running every case with this toolchain; the harness sources and logs are not part of this kit. Re-run any claim yourself with `go run` if in doubt.

**Result:** 134 of 134 Go cases pass. Every on-screen terminal line was cross-checked against actual output (0 unmatched).

Notes:
- `go get example.com/payments@v1.2.3` and its `require` line are illustrative placeholders and were not run.
- Goroutine examples are nondeterministic; the check only requires the main goroutine's line.
- `linux amd64`, the 24-byte slice header and the struct sizes are for linux/amd64.
- `go 1.27.3` is what this toolchain writes. Most examples need Go 1.22+; `slices.Sorted`/`maps.Keys` in v4 need 1.23+.

## Errors and inaccuracies in the source lessons

None of these were copied into the video. Evidence cases are listed under `errata.*` below and in the command log.

### Clear errors

1. **01.03** — `sum := 0.1 + 0.2` / `fmt.Printf("%.17f\n", sum)`, "Typical output is not exactly `0.30000000000000000`, but something like `0.30000000000000004`." (also Example 1). Constant expressions are evaluated exactly, so this prints `0.29999999999999999` and `sum == 0.3` is true. **Fix:** add two variables, `a, b := 0.1, 0.2`.
2. **01.04** — `append(s, 3)` with "Answer: `[1 2]` — forgotten assignment". Also "you call `append(s, x)` without assigning the result back → “missing” elements". A bare `append` call does not compile. **Fix:** the real trap is appending to a parameter inside a function without returning the slice.
3. **01.04** Example 4 — "Mutating `alias.Tags[0]` therefore also touches `p.Tags[0]`." The preceding `append` reallocated (cap was 2), so the program prints `peripherals mutated`. **Fix:** mutate before appending, or state that the arrays are now separate.
4. **01.05** Practical scenario — "production “loses” transactions because the map is changed on a copy of the header / value that is discarded." Writing into an existing map through a value receiver does change the shared map. **Fix:** use a plain field or an `append` to a slice field.
5. **01.02** — "`go build ./...` … For multiple `main` that can produce multiple binaries in the current directory". With several packages `go build` discards the results. **Fix:** build each command with `-o`, or use `go build -o bin/ ./cmd/...`.
6. **01.06** Common mistakes 1 — `n, err := strconv.Atoi(s)` then `fmt.Println(n)`. An unused `err` is a compile error. **Fix:** show `n, _ :=` or an `err` that is used elsewhere.
7. **01.06** Practical scenario — "Around the plugin call sits `defer recover`". `defer recover()` does not stop a panic. **Fix:** `defer func() { recover() }()`.
8. **01.01** — "`func main(){fmt.Println("x")}` After `gofmt -w` you get (approximately)" a three-line function. gofmt keeps it on one line: `func main() { fmt.Println("x") }`.
9. **01.03** — "“1.00 + 0.10” gives weird results … the client sees `1.099999999`". In float64 this prints `1.1`. **Fix:** use 0.1 + 0.2.
10. **01.03** — "invalid UTF-8 that blows up in the JSON encoder". `encoding/json` replaces invalid bytes with U+FFFD and returns no error (`encoding/json/v2` does reject them).
11. **01.02 / 01.03** — "`go run ./cmd/...`". Fails when the pattern matches more than one package.

### Imprecise or misleading

12. **01.04** — "`cap` may be 4", "cap often 5", "`cap=5` (typically)", "base may become". By the spec, capacity is exactly `cap(a) - low` and the overwrite is guaranteed.
13. **01.04** — after `s = s[:0]`, "an explicit wipe (`clear` in newer Go…)". `clear` only touches `len(s)` elements, so it must run before reslicing.
14. **01.02** — "The `cmd/` and `internal/` conventions are not compiler magic". `internal/` is enforced by the go command.
15. **01.02** — "import is allowed only from the parent tree of that `internal` directory within the same module". The rule is based on the import path tree, not strictly the module.
16. **01.02** — "`gofmt` aligns indentation and import layout (standard library, then blank line, then the rest…)". gofmt only sorts within existing groups; `goimports` creates the groups.
17. **01.02** — "`go build` often *passes*". For `fmt.Printf` mismatches it always passes.
18. **01.06** — "Fix in this lesson: use `return` from the function, or `continue` with a condition". `continue` cannot leave the loop.
19. **01.06** — "`recover` can catch `panic` only in a `defer` function". It must be called directly by the deferred function (the lesson's own check question says this).
20. **01.01** — "that is why a new line after `{` is not decoration, but part of the grammar". The constraint is that `{` cannot start on the next line.
21. **01.01** — "`go run` deletes the temporary artifact". Since Go 1.24 executables built by `go run` may be kept in the build cache. The video only says nothing is left in your folder.
22. **01.01** — "mandatory formatting" and "soft real-time without GC pauses". Formatting is conventional; hard real-time is the usual concern.
23. **01.03** — "`immutable text` (`string` / `[]byte`)". `[]byte` is mutable. Also a Go string may hold arbitrary bytes, not only UTF-8.
24. **01.05** — "use a function literal with a pointer or a named result". A closure alone is enough, as the lesson's own example shows.
25. **01.05** — "when you want the method to guarantee it does not change the original". Not guaranteed when the struct holds slices, maps or pointers.
26. **01.05** — "mutate data thinking they work on a copy (value receiver + field change)". Reversed: with a value receiver the mutation is lost.


## Cases

| Scene | Panel | Kind | Result | OK |
|---|---|---|---|---|
| 01-core.hello | A | output | `Shop is open` | ✓ |
| 01-core.imports | A | compile error | `undefined: fmt` | ✓ |
| 01-core.imports | B | compile error | `"os" imported and not used` | ✓ |
| 01-core.predict-types | A | compile error | `invalid operation: n + s (mismatched types int and string)` | ✓ |
| 01-core.predict-types | B | output | `3 items` | ✓ |
| 01-core.predict-go | A | output (nondeterministic) | `order placed` | ✓ |
| 01-core.seeds | A | output | `0 ⏎ paid ⏎ 5` | ✓ |
| 02-core.trace | A | compiles | `ok` | ✓ |
| 02-core.trace | B | output | `1700` | ✓ |
| 02-core.locks | A | compile error | `undefined: pricing.round` | ✓ |
| 02-core.predict-vet | A | output | `price=2250 code=%!s(MISSING) ⏎ vet: fmt.Printf format %s reads arg #2, but call has 1 arg` | ✓ |
| 03-core.zero | A | output | `false 0 "" <nil>` | ✓ |
| 03-core.bool | A | output | `available` | ✓ |
| 03-core.bool | B | compile error | `non-boolean condition in if statement` | ✓ |
| 03-core.declare | A | output | `0 5 <nil>` | ✓ |
| 03-core.declare | B | compile error | `no new variables on left side of :=` | ✓ |
| 03-core.predict-conv | A | compile error | `invalid operation: qty * price (mismatched types int and int64)` | ✓ |
| 03-core.predict-conv | B | output | `1500` | ✓ |
| 03-core.floats | A | output | `0.30000000000000004 ⏎ false ⏎ true` | ✓ |
| 03-core.strings | A | output | `5 ⏎ 4 ⏎ 99` | ✓ |
| 03-core.predict-range | A | output | `0:n 1:é 3:€ 6:!` | ✓ |
| 03-core.consts | A | output | `0 1 2` | ✓ |
| 03-core.pointers | A | output | `100 ⏎ 250` | ✓ |
| 03-core.predict-copy | A | output | `100 ⏎ 150` | ✓ |
| 03-core.scenario | A | output | `1999 0 false ⏎ true` | ✓ |
| 05-core.func | A | output | `1350` | ✓ |
| 05-core.errors | A | output | `700 <nil> ⏎ 0 no funds` | ✓ |
| 05-core.check | A | output | `bad price: strconv.Atoi: parsing "12x": invalid syntax` | ✓ |
| 05-core.check | B | output | `price: 0` | ✓ |
| 05-core.variadic | A | output | `350 ⏎ 1000 ⏎ 0` | ✓ |
| 05-core.defer | A | output | `save order ⏎ close file ⏎ unlock cart` | ✓ |
| 05-core.predict-defer | A | output | `now: 200 ⏎ deferred: 100` | ✓ |
| 05-core.predict-defer | B | output | `200` | ✓ |
| 05-core.methods | A | output | `25` | ✓ |
| 05-core.predict-recv | A | output | `1000` | ✓ |
| 05-core.predict-recv | B | output | `1500` | ✓ |
| 05-core.predict-ptr | A | output | `100` | ✓ |
| 05-core.embed | A | output | `900` | ✓ |
| 05-core.together | A | output | `700 <nil>` | ✓ |
| 06-core.guard | A | output | `<nil> not ok invalid` | ✓ |
| 06-core.guard | B | output | `<nil> not ok invalid` | ✓ |
| 06-core.predict-init | A | compile error | `undefined: n` | ✓ |
| 06-core.predict-init | B | output | `250` | ✓ |
| 06-core.switch | A | output | `900` | ✓ |
| 06-core.switch2 | A | output | `gold` | ✓ |
| 06-core.loops | A | output | `0 1 2 0 1 2` | ✓ |
| 06-core.range | A | output | `750` | ✓ |
| 06-core.predict-break | A | output | `handled buy ⏎ handled stop ⏎ handled buy` | ✓ |
| 06-core.predict-break | B | output | `handled buy` | ✓ |
| 06-core.trace | A | output | `3449 <nil> ⏎ 0 unknown code` | ✓ |
| 06-core.panic | A | output | `recovered: broken plugin ⏎ shop still open` | ✓ |
| 06-core.batch | A | output | `[100 250] 1` | ✓ |
| 06-core.search | A | output | `2` | ✓ |
| 11-deep.compat | A | output | `5` | ✓ |
| 11-deep.compat | B | output | `5` | ✓ |
| 11-deep.cli | A | output | `Hello, Ana ⏎ linux amd64` | ✓ |
| 11-deep.interleave | A | output (nondeterministic) | `stock 1 ⏎ email 1 ⏎ email 2 ⏎ stock 2` | ✓ |
| 12-deep.multi | A | output | `4000` | ✓ |
| 13-deep.more-types | A | output | `uint8 int32 ⏎ shop\new ⏎ 1000000` | ✓ |
| 13-deep.untyped | A | output | `50 50 50` | ✓ |
| 13-deep.untyped | B | output | `1024 1048576` | ✓ |
| 13-deep.newptr | A | output | `5 1999` | ✓ |
| 13-deep.limits | A | output | `0 ⏎ 19 ⏎ 3 3.5` | ✓ |
| 13-deep.convert | A | output | `65 ⏎ A ⏎ 251 <nil>` | ✓ |
| 14-deep.make | A | output | `[0 0 0 9] [9]` | ✓ |
| 14-deep.extras | A | output | `[Sun Mon Tue] true ⏎ 0 true` | ✓ |
| 14-deep.mapstruct | A | output | `2 ⏎ 5` | ✓ |
| 14-deep.literals | A | output | `{ID:7 note:gift}` | ✓ |
| 14-deep.beyond | A | output | `[{200} {900}] ⏎ 24` | ✓ |
| 15-deep.named | A | output | `12 50 ⏎ load cart: empty cart true` | ✓ |
| 15-deep.deferloop | A | compiles | `ok` | ✓ |
| 15-deep.deferloop | B | compiles | `ok` | ✓ |
| 15-deep.methodset | A | output | `400` | ✓ |
| 15-deep.defertime | A | output | `40` | ✓ |
| 16-deep.more-flow | A | output | `three or more` | ✓ |
| 16-deep.machine | A | output | `paid ⏎ shipped` | ✓ |
| 16-deep.scope2 | A | output | `100 ⏎ 012` | ✓ |
| v4.2 | x0 | output | `10 99` | ✓ |
| v4.2 | x1 | compile error | `cannot use a (variable of type [3]int) as [4]int value in variable declaration` | ✓ |
| v4.3 | x2 | output | `3 6 2 5 null [] [] 24` | ✓ |
| v4.4 | x3 | output | `4 4 ⏎ 5 8` | ✓ |
| v4.5 | x4 | output | `5 ⏎ 999 4` | ✓ |
| v4.6 | x5 | output | `[777 20 30 40 50]` | ✓ |
| v4.7 | x6 | output | `[{500} {800}] ⏎ [{1000} {1600}]` | ✓ |
| v4.8 | x7 | runtime panic | `panic: assignment to entry in nil map` | ✓ |
| v4.8 | x8 | output | `map[go:1]` | ✓ |
| v4.9 | x9 | output | `0 false [a b]` | ✓ |
| v4.9 | x10 | compile error | `invalid map key type [2][]int` | ✓ |
| v4.10 | x11 | output | `{ID:1 Owner:Marko BalanceCents:2500 Active:false}` | ✓ |
| v4.11 | x12 | output | `pen` | ✓ |
| v4.12 | x13 | output | `true 0` | ✓ |
| v4.13 | x14 | output | `[1]` | ✓ |
| 01-core.imports | x15 | compile error | `declared and not used: x` | ✓ |
| 01-core.seeds | x16 | compile error | `undefined: fmt.println (but have Println)` | ✓ |
| 03-core.bool | x17 | output | `true` | ✓ |
| 03-core.predict-conv | x18 | output | `44` | ✓ |
| 03-core.strings | x19 | compile error | `cannot assign to s[0] (neither addressable nor a map index expression)` | ✓ |
| 03-core.strings | x20 | output | `[99 97 102 195 169]` | ✓ |
| 03-core.predict-range | x21 | output | `né€` | ✓ |
| 03-core.consts | x22 | compile error | `cannot use Paid (constant 1 of int type Status) as int value in variable declaration` | ✓ |
| 03-core.pointers | x23 | compile error | `invalid operation: p++ (non-numeric type *int)` | ✓ |
| 03-core.pointers | x24 | runtime panic | `panic: runtime error: invalid memory address or nil pointer dereference` | ✓ |
| 03-core.declare | x25 | compile error | `syntax error: non-declaration statement outside function body` | ✓ |
| 05-core.variadic | x26 | compile error | `cannot use cart (variable of type []int) as int value in argument to sum` | ✓ |
| 05-core.defer | x27 | compiles | `ok` | ✓ |
| 05-core.methods | x28 | compiles | `ok` | ✓ |
| 05-core.embed | x29 | compile error | `cannot use c (variable of struct type Customer) as Wallet value in variable declaration` | ✓ |
| 06-core.predict-break | x30 | output | `buy` | ✓ |
| 06-core.panic | x31 | runtime panic | `panic: runtime error: index out of range [1] with length 0` | ✓ |
| 06-core.panic | x32 | output | `<nil>` | ✓ |
| 11-deep.compat | x33 | compile error | `syntax error: unexpected semicolon or newline before {` | ✓ |
| 11-deep.cli | x34 | runtime panic | `` | ✓ |
| 13-deep.untyped | x35 | output | `2` | ✓ |
| 14-deep.extras | x36 | output | `[0 0] 0` | ✓ |
| 14-deep.extras | x37 | compile error | `invalid operation: a == b (slice can only be compared to nil)` | ✓ |
| 14-deep.mapstruct | x38 | compile error | `cannot assign to struct field stock["A"].Qty in map` | ✓ |
| 14-deep.beyond | x39 | output | `16` | ✓ |
| 14-deep.literals | x40 | output | `{"ID":7}` | ✓ |
| 15-deep.methodset | x41 | compile error | `cannot call pointer method Credit on Account` | ✓ |
| 16-deep.machine | x42 | runtime panic | `panic: runtime error: panic called with nil argument` | ✓ |
| 16-deep.more-flow | x43 | compile error | `fallthrough statement out of place` | ✓ |
| 16-deep.habits | x44 | output | `1` | ✓ |
| 06-core.search | x45 | output | `2` | ✓ |
| errata.float | e0 | output | `0.29999999999999999 ⏎ true` | ✓ |
| errata.float2 | e1 | output | `1.1` | ✓ |
| errata.json | e2 | output | `"a�b" <nil>` | ✓ |
| errata.append | e3 | compile error | `append(s, 3) (value of type []int) is not used` | ✓ |
| errata.cap | e4 | output | `4 5` | ✓ |
| errata.tags | e5 | output | `peripherals mutated` | ✓ |
| errata.clear | e6 | output | `[1 2 3]` | ✓ |
| errata.ledger | e7 | output | `100` | ✓ |
| errata.unused | e8 | compile error | `declared and not used: err` | ✓ |
| errata.deferrecover | e9 | runtime panic | `panic: x` | ✓ |
| errata.sprintf | e10 | output | `3path` | ✓ |

## Shell and module commands

```text
$ go run hello.go
Shop is open
[exit 0]
$ ls
hello.go
[exit 0]
$ go build -o hello hello.go
[exit 0]
$ ls
hello
hello.go
[exit 0]
$ ./hello
Shop is open
[exit 0]
$ GOOS=windows GOARCH=amd64 go build -o hello.exe hello.go
[exit 0]
$ GOOS=darwin GOARCH=arm64 go build -o hello-mac hello.go
[exit 0]
$ gofmt messy.go
package main

import "fmt"

func main() {
	total := 2 + 3
	fmt.Println(total)
}
[exit 0]
$ go mod init example.com/shop
go: creating new go.mod: module example.com/shop
[exit 0]
$ cat go.mod
module example.com/shop

go 1.27.3
[exit 0]
$ ls
go.mod
[exit 0]
$ go run ./cmd/shop
1700
[exit 0]
$ go run ./cmd/admin 5000
1700
[exit 0]
$ gofmt -w .
[exit 0]
$ go vet ./...
[exit 0]
$ go test ./...
?   	example.com/shop/cmd/admin	[no test files]
?   	example.com/shop/cmd/shop	[no test files]
?   	example.com/shop/internal/pricing	[no test files]
[exit 0]
$ go build -o bin/shop ./cmd/shop
[exit 0]
$ go build -o bin/admin ./cmd/admin
[exit 0]
$ go mod tidy
[exit 0]
$ ls bin
admin
shop
[exit 0]
$ go build ./... && ls
bin
cmd
go.mod
internal
[exit 0]
$ go build ./cmd/shop
cmd/shop/main.go:6:2: "./internal/pricing" is relative, but relative import paths are not supported in module mode
cmd/shop/main.go:6:2: local import "./internal/pricing" in non-local package
[exit 1]
$ go build ./cmd/shop
cmd/shop/main.go:6:2: no required module provides package example.com/shop/internal/pricng; to add it:
	go get example.com/shop/internal/pricng
[exit 1]
$ go build ./cmd/shop
# example.com/shop/cmd/shop
cmd/shop/main.go:9:35: undefined: pricing.round
[exit 1]
$ go build ./...
cmd/admin/main.go:6:2: found packages pricing (price.go) and other (x.go) in $WORK/shop/internal/pricing
[exit 1]
$ GOFLAGS=-mod=mod go build .
package example.com/other
	main.go:6:2: use of internal package example.com/shop/internal/pricing not allowed
[exit 1]
```
## Speech spot check

Eighteen cues containing technical terms were transcribed with Whisper. Terms that sounded doubtful ("80/20", "fmt", "A Go string", "4599", "3449") were rephrased afterwards. A full transcription check is still due in stage 2.
