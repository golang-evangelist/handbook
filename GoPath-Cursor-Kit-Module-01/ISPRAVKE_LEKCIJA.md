# Ispravke lekcija — GoPath Basic Module 01 „Go Getting Started“

Pregled šest lekcija iz `lessons/`. Nijedna od ovih grešaka nije preneta u naraciju ni u plan scena. Cursor ne treba da ih vraća u video.

Svih 11 jasnih grešaka ponovo je provereno pokretanjem koda (Go 1.27.3) ili proverom ponašanja alata `go`/`gofmt`. Sve su potvrđene.

## A. Jasne greške (11)

1. **01.03-Working-with-Primitive-Data-Types.md** — `sum := 0.1 + 0.2` / `fmt.Printf("%.17f\n", sum)`: „Typical output is not exactly `0.30000000000000000`, but something like `0.30000000000000004`.“
   Provera: ispisuje `0.29999999999999999`, a `sum == 0.3` je `true`, jer se konstantni izrazi računaju tačno (nezaokruženo).
   **Ispravka:** koristiti promenljive: `a, b := 0.1, 0.2` pa `sum := a + b`; tada se dobija `0.30000000000000004`.

2. **01.04-Working-with-Collections.md** — „`append(s, 3)` … Answer: `[1 2]` — forgotten assignment“, i „you call `append(s, x)` without assigning the result back → “missing” elements“.
   Provera: `append(s, 3)` kao samostalna naredba ne prevodi se: `append(s, 3) (value of type []int) is not used`.
   **Ispravka:** prava zamka je funkcija koja radi `append` nad svojim slice parametrom i ne vraća slice pozivaocu.

3. **01.04-Working-with-Collections.md**, Example 4 — „Mutating `alias.Tags[0]` therefore also touches `p.Tags[0]`.“
   Provera: prethodni `append` je realocirao niz (kapacitet je bio 2), pa program ispisuje `peripherals mutated`.
   **Ispravka:** izmeniti element pre `append`, ili navesti da su nizovi posle realokacije razdvojeni.

4. **01.05-Creating-Functions-and-Methods.md**, Practical scenario — „production “loses” transactions because the map is changed on a copy of the header / value that is discarded.“
   Provera: upis u postojeću mapu kroz value receiver menja zajedničku mapu; primer ispisuje `100`.
   **Ispravka:** kao primer izgubljene izmene koristiti obično polje ili `append` nad slice poljem.

5. **01.02-Starting-a-Project.md** — „`go build ./...` … For multiple `main` that can produce multiple binaries in the current directory“.
   Provera: sa više paketa `go build ./...` i `go build ./cmd/...` ne ostavljaju nijedan binarni fajl (rezultati se odbacuju).
   **Ispravka:** svaku komandu praviti sa `-o`, npr. `go build -o bin/ ./cmd/...`.

6. **01.06-Controlling-Program-Flow.md**, Common mistakes 1 — `n, err := strconv.Atoi(s)` pa `fmt.Println(n)`.
   Provera: ne prevodi se: `declared and not used: err`.
   **Ispravka:** prikazati `n, _ :=` ili `err` koji se koristi.

7. **01.06-Controlling-Program-Flow.md**, Practical scenario — „Around the plugin call sits `defer recover`“.
   Provera: `defer recover()` ne zaustavlja panic; program i dalje pada sa `panic: x`.
   **Ispravka:** `defer func() { recover() }()`.

8. **01.01-Introduction.md** — „`func main(){fmt.Println("x")}` After `gofmt -w` you get (approximately):“ i prikaz funkcije u tri reda.
   Provera: `gofmt` ostavlja funkciju u jednom redu: `func main() { fmt.Println("x") }`.
   **Ispravka:** prikazati jednoredni rezultat, ili kao ulaz dati funkciju čije je telo već u više redova.

9. **01.03-Working-with-Primitive-Data-Types.md** — „“1.00 + 0.10” gives weird results … the client sees `1.099999999`“.
   Provera: `a, b := 1.00, 0.10`; `a + b` ispisuje `1.1`.
   **Ispravka:** koristiti `0.1 + 0.2`.

10. **01.03-Working-with-Primitive-Data-Types.md** — „invalid UTF-8 that blows up in the JSON encoder“.
    Provera: `encoding/json` zamenjuje neispravne bajtove znakom U+FFFD i ne vraća grešku. (`encoding/json/v2` ih odbija: `jsontext: invalid UTF-8`.)
    **Ispravka:** napisati da standardni `encoding/json` tiho zamenjuje neispravne bajtove, pa se greška ne vidi.

11. **01.02-Starting-a-Project.md** i **01.03-Working-with-Primitive-Data-Types.md** — „`go run ./cmd/...`“.
    Provera: kada obrazac pogađa više paketa: `pattern ./cmd/... matches multiple packages`, izlaz 1.
    **Ispravka:** navesti konkretan paket, npr. `go run ./cmd/shop`.

## B. Neprecizne ili dvosmislene tvrdnje (15)

12. **01.04** — „`cap` may be 4“, „cap often 5“, „`cap=5` (typically)“, „base may become“. Kapacitet je tačno `cap(a) - low`, a prepisivanje je sigurno. **Ispravka:** ukloniti „may/often/typically“.
13. **01.04** — posle `s = s[:0]`, „an explicit wipe (`clear` in newer Go…)“. `clear` briše samo `len(s)` elemenata, pa mora da se pozove pre skraćivanja. **Ispravka:** `clear(s)` pre `s = s[:0]`.
14. **01.02** — „The `cmd/` and `internal/` conventions are not compiler magic“. `internal/` sprovodi `go` alat. **Ispravka:** „`cmd/` is a convention; `internal/` is enforced by the go command“.
15. **01.02** — „import is allowed only from the parent tree of that `internal` directory within the same module“. Pravilo se zasniva na stablu import putanja, ne strogo na modulu. **Ispravka:** formulisati preko roditelja direktorijuma koji sadrži `internal`.
16. **01.02** — „`gofmt` aligns indentation and import layout (standard library, then blank line, then the rest…)“. `gofmt` samo sortira unutar postojećih grupa; grupe pravi `goimports`. **Ispravka:** pripisati grupisanje alatu `goimports`.
17. **01.02** — „`go build` often *passes*“. Za neusklađene argumente `fmt.Printf` `go build` uvek prolazi; grešku prijavljuje `go vet`. **Ispravka:** „`go build` passes“.
18. **01.06** — „Fix in this lesson: use `return` from the function, or `continue` with a condition“. `continue` ne može da izađe iz petlje. **Ispravka:** `return`, ili `break` sa labelom.
19. **01.06** — „`recover` can catch `panic` only in a `defer` function“. `recover` mora da pozove direktno deferred funkcija. **Ispravka:** „only when called directly by a deferred function“.
20. **01.01** — „that is why a new line after `{` is not decoration, but part of the grammar“. Ograničenje je da `{` ne sme da pređe u novi red. **Ispravka:** „a newline before `{` changes how semicolons are inserted“.
21. **01.01** — „The parent (`go run`) deletes the temporary artifact after completion.“ Od Go 1.24 izvršni fajl koji napravi `go run` može ostati u build kešu. **Ispravka:** „nothing is left in your project folder“.
22. **01.01** — „mandatory formatting“ i „soft real-time without GC pauses“. Formatiranje je konvencija, a uobičajena briga je hard real-time. **Ispravka:** „conventional formatting“, „hard real-time“.
23. **01.03** — „immutable text (`string` / `[]byte`). `[]byte` je promenljiv, a Go string može sadržati bilo koje bajtove, ne samo UTF-8. **Ispravka:** „text (`string`, or `[]byte` for mutable bytes)“.
24. **01.05** — „use a function literal with a pointer or a named result“. Dovoljno je closure, što pokazuje i primer u samoj lekciji. **Ispravka:** „use a closure (optionally with a pointer or named result)“.
25. **01.05** — „when you want the method to guarantee it does not change the original“. Nije garantovano kada struct sadrži slice, mapu ili pokazivač. **Ispravka:** dodati to ograničenje.
26. **01.05** — „mutate data thinking they work on a copy (value receiver + field change)“. Obrnuto: sa value receiver-om izmena se gubi. **Ispravka:** „expect a mutation to persist (value receiver + field change)“.
