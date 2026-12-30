# GoPath Cursor Kit — modul 01 „Go Getting Started“ (ceo modul)

Ovaj paket je **Kit za Cursor**: sadrži gotov tekst naracije i plan scena za ceo modul **GoPath - Basic - Module.01, Go Getting Started** (6 lekcija, oko 1 h 15 min: oko 60 min 80/20 deo + oko 15 min završni „deep dive“ sa preostalim gradivom). Iz njega Cursor pravi video. Cilj je da Cursor i autor plana rade po **istom tekstu naracije i istom planu scena**, kako bi se dve finalne verzije mogle pošteno uporediti.

**U paketu nema gotovog videa, snimljenog glasa ni renderera za modul.** Govor, renderer modula, scene, render i provere radi Cursor.

Sve putanje su relativne u odnosu na folder paketa. Komande su običan Python i rade u PowerShell-u, macOS Terminal-u i Linux terminalu; nema bash skripti i ne traže se nikakvi ključevi ni lozinke.

---

## 1. Šta je u paketu

| Putanja | Šta je |
|---|---|
| `README.md` | Ovo uputstvo. |
| `CURSOR_PROMPT.md` | Gotov prompt na engleskom koji se nalepi u Cursor za ceo posao. |
| `ISPRAVKE_LEKCIJA.md` | Greške i nepreciznosti u izvornim `.md` lekcijama, sa citatom i predlogom ispravke. Ne prenositi ih u video. |
| `.cursor/rules/gopath-video-tutorial.mdc` | Pravila produkcije (uvek aktivna, Cursor ih učitava sam). |
| `lessons/` | Svih 6 izvornih lekcija (`.md`). |
| `plan/SCENE_PLAN.md` | Plan scena i animacija, scena po scena, vezan za rečenice naracije (čitljiv za čoveka i Cursor). |
| `plan/scene_plan.json` | Isti plan u mašinski čitljivom obliku (rasporedi, kod, koraci animacije po rečenici). |
| `plan/<segment>/script_spec.json` | Tekst naracije po segmentima, scenama i rečenicama (cue). **Jedini izvor teksta za glas i titlove.** |
| `plan/order.json` | Redosled 16 segmenata, boje lekcija, glas, brzina i referentna izmerena trajanja. |
| `plan/TIMELINE.md` | Referentna vremena izmerena na ranije snimljenom govoru (ukupno 1:14:55). |
| `plan/COVERAGE.md` | Koji deo koje lekcije je pokriven u kom delu videa. |
| `plan/VERIFICATION.md` | Provera Go primera i tvrdnji, i spisak grešaka u lekcijama koje nisu prenete u video. |
| `module.py`, `tools/pipeline.py` | Prenosive Python komande: govor + vremena reči, vremenska osa, doslovni titlovi, poglavlja, spajanje segmenata, finalno kodiranje i provere. |
| `reference-01.04/` | **Vizuelni uzor kvaliteta**: testirani renderer i pipeline prototipa lekcije 01.04 (HTML/CSS/JS scene, fontovi sa licencama, logo, pomoćne provere rasporeda). Nije renderer modula. |
| `requirements.txt`, `requirements-optional.txt` | Python paketi. |

Segmenti (redosled u videu): `00-intro`, `01-core` … `06-core` (lekcije 01.01–01.06), `07-recap`, `10-deep` (uvod u deep dive), `11-deep` … `16-deep`, `17-end`.

Izmena u odnosu na prototip 01.04: u lekciji 01.04, scena 5, rečenica sada glasi **„Time for another active prediction.“** (ranije „first“), jer u modulu to nije prvo predviđanje. Primenjeno je svuda u planu.

---

## 2. Preduslovi

- **Python 3.10 ili noviji.**
- **FFmpeg** (sadrži i `ffprobe`) dostupan u PATH-u.
- **Internet** za instalaciju paketa i Chromium-a i za sintezu govora.
- Go (npr. 1.22+) samo ako želiš sam da proveriš primere; za render nije potreban.
- Nekoliko GB slobodnog prostora (međufajlovi zvuka i segmentni video snimci) i najmanje 4 GB RAM-a.

## 3. Instalacija

Otvori ceo folder paketa u Cursor-u (File → Open Folder) i pokreni komande u terminalu.

### Windows (PowerShell)
```
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m playwright install chromium
winget install Gyan.FFmpeg
```
Ako PowerShell odbije aktivaciju: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, ili koristi `.venv\Scripts\python.exe` umesto `python`. Posle instalacije FFmpeg-a zatvori i ponovo otvori terminal.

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
python module.py doctor
python module.py check-plan
```

---

## 4. Koraci

| Korak | Komanda | Rezultat |
|---|---|---|
| 1. Provera plana | `python module.py check-plan` | tekst rečenica = tekst titlova, nema stare formulacije |
| 2. Govor | `python module.py speech` | `build/speech_cache/*.mp3` + `*.words.json` (vremena reči) |
| 2a. Kratka proba | `python module.py speech --limit 3` | samo 3 rečenice |
| 2b. Jedan segment | `python module.py speech 01-core` | samo taj segment |
| 3. Vremenska osa | `python module.py timeline` | `build/audio/<segment>/storyboard.json`, `master.wav`, `subtitles.srt`; kada postoje svih 16 segmenata i `build/module_master.wav`, `build/voiceover.m4a`, `build/module.srt`, `build/chapters.txt`, `build/ffmetadata.txt`, `build/module_timeline.json` |
| 4. Renderer i scene | **piše Cursor** | `build/video/<segment>.mp4` (vidi ugovor ispod) |
| 5. Provera segmenata | `python module.py segments` | broj frejmova, veličina i fps svakog segmenta |
| 6. Spajanje i kodiranje | `python module.py finish` | `output/GoPath - Basic - Module.01.mp4` sa zvukom i poglavljima |
| 7. Provere | `python module.py check` | format, boje, glasnoća, broj frejmova, poglavlja, doslovnost titlova, samo engleski |
| 7a. Transkripcija | `python module.py check --transcribe` | poređenje transkripta gotovog zvuka sa titlovima (traži `pip install -r requirements-optional.txt`) |

**Nastavak posle prekida:** `speech` pamti svaku gotovu rečenicu u `build/speech_cache/` (ključ je otisak glasa, brzine i teksta). Ponovo pokreni istu komandu; već snimljene rečenice se preskaču. Ako servis odbija zahteve, komanda sama ponavlja sa sve dužim pauzama; ako ipak ostane nedovršenih rečenica, javi i izađi sa greškom, pa je pokreni kasnije. `timeline` se može pokrenuti za pojedine segmente.

Glas: `en-US-AndrewNeural`, brzina `−8%`, zatim usporeno na 90 % (`atempo=0.9`), 24 fps, iste pauze kao u prototipu.

Glasnoća: fiksno pojačanje izračunato iz izmerene glasnoće + limiter sa 4× oversampling-om, uz ponovno merenje dok rezultat ne bude −14 ± 0,5 LUFS i true peak ≤ −1,5 dBTP (sam `loudnorm` je na ovoj naraciji stajao oko −15,4 LUFS zbog vrhova).

Finalno kodiranje (`finish`): 1920×1080, 24 fps, H.264, CRF 18, preset slow, limited-range `bt709`, `yuv420p`, AAC 112k, 48 kHz, poglavlja ugrađena u MP4, `+faststart`. Ako su segmentni snimci već limited `bt709` `yuv420p`, slika se samo kopira bez ponovnog kodiranja.

Referentna trajanja u `plan/TIMELINE.md` (1:00:01 + 0:14:53 = 1:14:55) su izmerena na ranijem snimku govora. Novi snimak može malo da odstupa; cilj je 80/20 deo oko 58–61 min i deep dive oko 14–16 min.

---

## 5. Ugovor za renderer modula (piše ga Cursor)

Renderer modula **nije** u paketu. Cursor ga piše po `plan/SCENE_PLAN.md`, `plan/scene_plan.json` i pravilima, koristeći `reference-01.04/renderer.html` kao vizuelni uzor (CSS, fontovi, zaglavlje, logo, krugovi napretka, odbrojavanje, titlovi, pomoćne funkcije `cueStart`, `revealEl`).

**Ulaz po segmentu:** `build/audio/<segment>/storyboard.json` (scene, rečenice sa `start`/`end`, `subtitles` sa redovima i vremenima, `totalDuration`, `totalFrames`, `fps`), plus podaci segmenta iz `plan/scene_plan.json` i `plan/order.json` (boja, oznaka, broj lekcije).

**Stranica:** jedna HTML stranica (ili jedna po segmentu) koja radi deterministički, bez tajmera i CSS animacija koje zavise od sata:
- `window.loadStoryboard(sb, segmentPlan)` — učitava storyboard i plan segmenta;
- `window.renderAt(t)` — postavlja ceo kadar za vreme `t` u sekundama od početka segmenta (uključujući titl i prelaze).

**Pokretanje kadar po kadar** (Playwright, Chromium, viewport 1920×1080):
1. otvori stranicu, sačekaj `document.fonts.ready`;
2. `loadStoryboard(...)`;
3. za frejm `f = 0 … totalFrames-1`: `renderAt(f / 24)`, zatim snimi kadar (PNG ili JPEG kvaliteta ≥ 92) i prosledi ga FFmpeg-u.

**Izlaz:** `build/video/<segment>.mp4`, tačno `totalFrames` frejmova iz storyboard-a tog segmenta, 1920×1080, 24 fps, bez zvuka. Preporuka: odmah limited-range `bt709` `yuv420p`:
```
-vf "scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709
```
Kontrolne slike: `build/keyframes/<segment>/`. Segmenti se renderuju nezavisno, pa se posao može nastaviti po segmentima.

Lekcija 01.04 je u planu označena kao `reuse: v4`: njene scene postoje u `reference-01.04/renderer.html` i mogu se preuzeti i prilagoditi (nova rečenica u sceni 5, vremena iz novog storyboard-a).

---

## 6. Šta Cursor mora sam da uradi

- instalaciju i proveru okruženja;
- sintezu govora i vremensku osu pomoću `module.py`;
- **renderer modula i sve scene i animacije** za 16 segmenata po planu;
- kontrolne slike i pregled svake scene (raspored, veličina slova, preklapanja, prazni paneli, spojleri u „Predict“ scenama);
- render svih segmenata, spajanje, finalno kodiranje i provere;
- pošten izveštaj o svemu što nije ispunjeno.

Tekst naracije i plan scena se **ne menjaju**, osim ako se nađe stvarna greška; svaku takvu izmenu treba navesti u izveštaju.

---

## 7. Ograničenja

- Govor se pravi paketom **edge-tts**, nezvaničnim klijentom Microsoft-ovih online glasova. Ne traži ključ, ali traži internet. Servis može da **ograniči broj zahteva** (throttling) ili da se promeni, pa sinteza može trajati duže ili privremeno ne uspeti; tada ponovo pokreni `speech`.
- **Windows i macOS nisu testirani.** Testirano je samo na Linux-u. Druga verzija Chromium-a može malo drugačije iscrtati ivice slova.
- Provera statičnih delova, rasporeda i urezanih titlova za modul nije gotova komanda: Cursor treba da je napravi po uzoru na `reference-01.04/gopath_kit/checks.py` i `reference-01.04/qc/`.

---

## 8. Kako pošteno uporediti dve verzije

1. Obe verzije treba da koriste isti tekst naracije i isti plan scena iz ovog paketa. Uporedi transkript ili titlove: tekst mora biti isti.
2. Uporedi trajanje: ukupno, 80/20 deo i deep dive (referenca 1:14:55 = 1:00:01 + 0:14:53).
3. Uporedi iste trenutke: kontrolne slike istih scena (početak, sredina, kraj, „Predict“ pre i posle odbrojavanja).
4. Primeni iste kriterijume na obe verzije: 1920×1080, 24 fps, doslovni i sinhronizovani titlovi, samo engleski, „Predict“ bez spojlera, najduži statični deo do oko 13,5 s, −14 LUFS, `yuv420p` limited `bt709`, čista poglavlja, velike animirane SVG ilustracije za analogije, bez uglavnom praznih panela.
5. Gledaj na telefonu i na velikom ekranu: čitljivost, veličina ilustracija, usklađenost animacije sa rečima.
