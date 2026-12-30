# GoPath Cursor Kit — lekcija 01.04 Working with Collections (v4)

Ovaj paket sadrži izvorne fajlove gotovog videa **GoPath - Basic Module 01, lekcija 01.04 Working with Collections (v4, 11 min 33 s)**. Iz njega možeš:

1. **ponovo da renderuješ isti video** (skoro identičan v4) bez ponovnog generisanja govora, i
2. **da praviš videe za nove lekcije** po istim pravilima (pravila su u `.cursor/rules/gopath-video-tutorial.mdc`, pa ih Cursor učitava sam).

Sve putanje su relativne u odnosu na folder paketa. Paket radi na Windows-u, macOS-u i Linux-u i ne koristi bash skripte.

---

## 1. Šta je u paketu

| Putanja | Šta je |
|---|---|
| `gopath.py` | Jedina ulazna skripta (doctor, keyframes, render, rebuild-audio, use-shipped, check, package). |
| `gopath_kit/` | Python moduli koje `gopath.py` koristi (putanje, browser, audio/titlovi, render, provere). |
| `renderer.html` | Scene i animacije lekcije 01.04 (HTML/CSS/JS). Crta svaki frejm za zadato vreme. Logo je ugrađen u fajl. |
| `script_spec.json` | Tekst naracije po scenama i rečenicama (cue), glas i brzina govora. **Ovde se menja naracija.** |
| `storyboard.json` | `script_spec.json` + izračunata vremena scena/rečenica + doslovni titlovi (`subtitles`). Ovo čita renderer. |
| `voiceover.m4a` | Gotova naracija v4 (AAC 112k, oko −14 LUFS). |
| `01.04-Working-with-Collections.srt` | Titlovi v4 (doslovno ono što narator govori). |
| `chapters.txt`, `ffmetadata.txt` | Poglavlja (za opis videa i ugrađena u MP4). |
| `audio_scenes/` | MP3 snimci po grupama rečenica (i po rečenici gde je tako snimano) + granice rečenica. Koriste se pri ponovnoj izradi zvuka bez interneta. |
| `word_timings/` | Vremena pojedinačnih reči iz govora, za tajming titlova. |
| `fonts/` | Fontovi koje renderer koristi: Inter, JetBrains Mono, Fira Code (SIL OFL) i DejaVu (Bitstream Vera licenca), sa tekstovima licenci. Renderer ih učitava lokalno, pa raspored ne zavisi od fontova instaliranih na računaru. |
| `brand/` | Logo `go_evangelist_logo.png` i referentni lockup. |
| `lessons/` | Izvorna lekcija `01.04-Working-with-Collections.md`. |
| `qc/` | Pomoćne provere rasporeda: `bbox.py` (preklapanja, izlazak iz okvira, sečenje teksta) i `gap.py` (razmak sadržaja i titla). |
| `.cursor/rules/gopath-video-tutorial.mdc` | Pravila za Cursor (uvek aktivna). |
| `docs/GoPath-Video-Tutorial-Blueprint.md` | Ista pravila kao običan Markdown fajl. |
| `requirements.txt`, `requirements-optional.txt` | Python paketi sa verzijama koje su korišćene. |

Namerno nisu uključeni: gotov MP4, frejmovi, WAV fajlovi, privremeni delovi rendera, jednokratne skripte za ispravke i logovi.

---

## 2. Preduslovi

- **Python 3.10 ili noviji** (testirano sa 3.13 na Linux-u).
- **FFmpeg** (sadrži i `ffprobe`) dostupan u PATH-u.
- **Internet** za instalaciju paketa i Chromium-a. Za ponovni render postojećeg videa internet posle toga nije potreban. Internet je potreban samo ako menjaš naraciju (novi govor).
- Oko 2 GB slobodnog prostora i najmanje 4 GB RAM-a (render pokreće do 8 paralelnih browsera).

---

## 3. Instalacija

Otvori folder paketa u Cursor-u i pokreni komande u terminalu (Terminal → New Terminal). Komande su iste u PowerShell-u, macOS Terminal-u i Linux terminalu, osim aktivacije okruženja.

### Windows (PowerShell)
```
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m playwright install chromium
winget install Gyan.FFmpeg
```
Ako PowerShell odbije aktivaciju, pokreni `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` ili koristi `py` direktno: `.venv\Scripts\python.exe gopath.py doctor`. Posle instalacije FFmpeg-a zatvori i ponovo otvori terminal.

### macOS
```
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m playwright install chromium
brew install ffmpeg
```

### Linux
```
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m playwright install chromium
sudo apt install ffmpeg
```
Ako Chromium ne može da se pokrene zbog sistemskih biblioteka: `python -m playwright install --with-deps chromium`.

### Provera
```
python gopath.py doctor
```
Treba da ispiše verzije paketa, putanju do FFmpeg-a, učitane fontove, verziju browsera i na kraju `DOCTOR: OK`.

Ako Playwright ne može da preuzme Chromium, možeš koristiti instalirani Google Chrome ili Microsoft Edge (skripta ih sama pronalazi), ili zadati putanju: promenljiva okruženja `GOPATH_BROWSER`. FFmpeg možeš zadati sa `FFMPEG_BINARY` / `FFPROBE_BINARY`.

---

## 4. Komande

| Cilj | Komanda |
|---|---|
| Provera okruženja | `python gopath.py doctor` |
| Kontrolne slike svih scena (PNG, rani/srednji/kasni trenutak, dvoredni titl, odbrojavanje) | `python gopath.py keyframes` → `build/keyframes/` |
| Ceo video, podešavanja kao v4 | `python gopath.py render` → `output/01.04-Working-with-Collections.mp4` |
| Ceo video u višem kvalitetu | `python gopath.py render --crf 18` |
| Brzi pregled samo jednog dela (frejmovi od–do) | `python gopath.py render --frames 5000 5600` |
| Broj paralelnih browsera (podrazumevano najviše 8) | `python gopath.py render --workers 4` |
| Ponovna izrada zvuka, titlova i poglavlja (posle izmene naracije) | `python gopath.py rebuild-audio` → `build/` |
| Povratak na isporučeni v4 zvuk i storyboard | `python gopath.py use-shipped` |
| Provere: format, boje, glasnoća, doslovnost titlova, samo engleski | `python gopath.py check` |
| Sve provere (i statični delovi, raspored, urezani titlovi) | `python gopath.py check --full` |
| Poređenje transkripta gotovog zvuka sa titlovima (traži `pip install -r requirements-optional.txt`) | `python gopath.py check --transcribe` |
| ZIP sa videom, SRT i poglavljima | `python gopath.py package` |

**Ponovni render postojećeg videa ne zahteva generisanje govora.** `render` koristi isporučene `storyboard.json` i `voiceover.m4a`. Samo ako postoji `build/storyboard.json` (napravio ga je `rebuild-audio`), render koristi ponovo izrađeni zvuk iz `build/`.

Podešavanja finalnog videa (ista kao v4): 1920×1080, 24 fps, H.264 `libx264`, CRF 26, preset `slow`, limited-range `bt709`, `yuv420p`, zvuk AAC 112k, 48 kHz, normalizovan na oko −14 LUFS, poglavlja ugrađena u MP4. `--crf` menja samo kvalitet slike (manji broj = bolji kvalitet i veći fajl).

Na ovom Linux računaru (8 jezgara, 8 paralelnih browsera) ceo render je trajao oko 4 min 22 s (261,6 s).

---

## 5. Kako je video napravljen (ukratko)

1. `script_spec.json` sadrži naraciju podeljenu na rečenice (cue). Svaka rečenica je vezana za trenutak kada se nešto pojavljuje na ekranu.
2. Govor je sintetizovan po grupama rečenica, usporen na 90 % i spojen sa pauzama. Iz dužine govora računaju se početak i kraj svake rečenice.
3. `renderer.html` za svako vreme `t` prikazuje stanje scena. Animacije se vezuju za `cueStart(...)` / `cueEnd(...)`, tj. za vremena rečenica iz storyboard-a. Titl se prikazuje iz posebne liste `subtitles`, čiji su delovi tempirani prema vremenima reči.
4. Render slika frejm po frejm u browseru i kodira ih u MP4, zatim dodaje zvuk i poglavlja.

---

## 6. Nova lekcija ili izmena naracije

### Šta je automatski
- sinteza govora za izmenjene ili nove rečenice (edge-tts),
- spajanje zvuka, pauze, usporavanje, normalizacija glasnoće i AAC 112k,
- vremena scena i rečenica, poglavlja i `ffmetadata`,
- deljenje titlova na najviše 2 reda i njihovo tempiranje prema rečima (titl je uvek doslovno tekst rečenice),
- kontrolne slike, render i provere.

### Šta se piše ručno za svaku lekciju
- **`renderer.html` je napravljen samo za lekciju 01.04.** Scene, dijagrami i animacije su ručno napisani za ovu lekciju i vezani za indekse njenih rečenica. Za novu lekciju scene treba napisati (ili preraditi) u istom stilu, po pravilima iz `.cursor/rules/gopath-video-tutorial.mdc`. To radiš ti ili Cursor.
- **`script_spec.json`**: tekst naracije, naslovi scena i oznake faza. Broj i redosled rečenica moraju odgovarati onome što renderer očekuje u `cueStart(scena, indeks)`.
- Provera tačnosti (Go specifikacija), izbor 80/20 sadržaja i pregled kontrolnih slika su ljudski/autorski koraci.

### Postupak za izmenu naracije u 01.04
1. Izmeni tekst u `script_spec.json` (polje `text` rečenice). Ne menjaj broj rečenica ako ne menjaš i renderer.
2. `python gopath.py rebuild-audio` — izmenjene grupe se ponovo sintetišu, ostale koriste isporučene MP3. Rezultat je u `build/`.
3. `python gopath.py keyframes` — pregledaj slike u `build/keyframes/`.
4. `python gopath.py render`, zatim `python gopath.py check --full`.
5. Za povratak na v4: `python gopath.py use-shipped`.

Napomena: ako se promeni dužina govora, menjaju se i vremena rečenica, pa proveri da animacije i dalje prate govor.

### O sintezi govora
Govor se pravi paketom **edge-tts**. On koristi Microsoft-ove online glasove (ovde `en-US-AndrewNeural`, brzina `-8%`), **ne traži ključ**, ali **traži internet**. To je **nezvanični klijent** Microsoft servisa, pa servis može da se promeni ili prestane da radi. Isporučeni zvuk v4 je u paketu, tako da ponovni render ne zavisi od njega.

---

## 7. Prompt za Cursor (kopiraj i nalepi)

```
Ovo je GoPath Cursor Kit za video tutorijale. Pravila produkcije su u .cursor/rules/gopath-video-tutorial.mdc (i docs/GoPath-Video-Tutorial-Blueprint.md) — poštuj ih u potpunosti.

Zadatak: [napravi video za novu lekciju iz fajla <putanja do .md ili .zip> / izmeni naraciju lekcije 01.04 / ponovo renderuj v4].
Ciljno trajanje: [upiši trajanje i eventualnu podelu 80/20 koju zadajem].

Pravila rada:
1. Prvo pročitaj README.md i pokreni: python gopath.py doctor
2. Za ponovni render v4: python gopath.py keyframes, python gopath.py render, python gopath.py check --full. Ne generiši govor ponovo.
3. Za novu lekciju: prouči sve .md lekcije detaljno; napiši script_spec.json (naracija na engleskom, kratke rečenice) i nove scene u renderer.html u istom vizuelnom stilu kao 01.04 (paleta lekcije, @go_evangelist + logo gore desno, krugovi napretka, žuti titlovi). renderer.html je specifičan za 01.04, pa scene moraju biti autorski napisane za novu lekciju. Zadrži lokalne fontove iz fonts/.
4. Zatim: python gopath.py rebuild-audio, python gopath.py keyframes (pregledaj slike iz svih scena), python gopath.py render, python gopath.py check --full --transcribe.
5. Titlovi moraju biti doslovno jednaki onome što narator govori, vremenski usklađeni. Sav tekst u videu (titlovi i ekran) mora biti na engleskom.
6. "Pause and predict" ne sme otkriti odgovor pre kraja odbrojavanja. Nijedan ekran ne sme biti statičan duže od ~15 s. Proveri tvrdnje o Go-u prema specifikaciji.
7. Na kraju mi reci trajanje, rezultate provera i sve što nije ispunjeno. Ne šalji i ne objavljuj ništa bez mog odobrenja.
```

---

## 8. Šta je testirano

- **Linux (testirano):** raspakivanje u novi folder, čisto virtuelno okruženje, instalacija `requirements.txt`, `playwright install chromium`, `doctor`, `keyframes`, ceo `render`, `check --full`, `rebuild-audio` bez izmene naracije (rezultat je identičan isporučenom v4 zvuku, titlovima i storyboard-u) i mala proba sinteze govora.
- **Windows i macOS: nisu testirani.** Skripte koriste samo prenosive Python funkcije (pathlib, subprocess sa listama argumenata), ali na tim sistemima nisu pokretane. Razlike u verziji Chromium-a ili u iscrtavanju fontova mogu dati sitne razlike u slici.
- Poređenje sa v4: render iz čistog okruženja ima isto trajanje (692,917 s), isti broj frejmova (16 630), iste osobine slike i zvuka i ista poglavlja kao v4; zvučna traka je bit-identična. Kada se koristi isti Chrome 157 kojim je v4 renderovan, svih 60 kontrolnih slika je piksel-identično originalnom rendereru. Sa podrazumevanim Playwright Chromium-om 159 raspored i sadržaj su isti, ali su ivice slova malo drugačije iscrtane (SSIM 0,977 na celom videu); golim okom se razlika praktično ne vidi.
