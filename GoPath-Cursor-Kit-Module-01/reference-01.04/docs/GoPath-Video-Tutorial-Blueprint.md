# GoPath Video Tutorial Production Blueprint (80/20 Visual Lecture Standard)

Use this blueprint whenever creating, scripting, storyboarding, or rendering a visual programming video tutorial from a folder of Markdown lessons (delivered either as a `.zip` archive of `*.md` files or as a GitHub folder link). It encodes the exact pedagogical, cognitive, visual, animation, and synchronization standards of the GoPath Basic Module 01 reference tutorial, plus Marko's official brand/palette system and targeted upgrades to surpass it.

## 1. 80/20 (Pareto) Content Filter & Duration Rules
- **Accepted inputs:** Either a `.zip` archive containing lesson `*.md` files or a GitHub folder link.
- **Explicit duration per request:** Marko explicitly defines the target duration (and any time split, e.g., `1h` 80/20 Pareto core + `15 min` remaining 80% material) for each module tutorial based on its lesson count and scope. Always follow the exact duration and split specified in his prompt.
- **Default full-module split (when a Pareto + remaining-material split is requested):**
  - **Main Pareto segment (e.g., first `1h`):** Covers the vital 20% of all lessons in the module (core mental models, underlying mechanisms, high-frequency bug traps, idiomatic patterns, worked traces, Pause & Predict beats, and per-lesson recaps).
  - **Closing Deep-Dive segment (e.g., final `15 min`):** Systematically covers the remaining 80% of the source Markdown material ("Safe to postpone" / edge cases, secondary APIs, advanced nuances, and subtleties omitted from the Pareto segment) so 100% of the module's lessons are thoroughly explained.
- **Single-lesson target length (when unspecified):** Full lesson depth is **~8–12 minutes per lesson** (~10–14 slides per lesson, ~1,000–1,500 spoken words). Do not compress a full lesson to ~4 minutes unless a short teaser was requested.
- **Target compression ratio (for the Pareto core):** ~4:1 text compression (keep ~22–29% of source Markdown words as spoken/subtitle narration; ~500 source words per video minute).
- **Meta-scaffolding budget (~11–12% of total duration):**
  - Title card (~50–55s): promise hook and module scope.
  - Intro (~3 min, 3 slides): (1) How to learn (4 active habits: Predict, Type along, Say it out loud, Come back), (2) The 80/20 principle + explicit visual badge legend (`80/20 - VITAL FEW` tag = "remember this screen"), (3) The "Vital Ten" (or Vital N) module roadmap.
  - Per-lesson Divider Screen: `BASIC / MODULE.01 · 04 / 06 · 01.04 Title` in the lesson's accent color before diving into slides.
  - Closing Module Recap + Remaining 80% Deep-Dive (when requested) + Self-Test & Next Steps.
- **What to keep in the Pareto core (the vital 20%):** Core mental models, underlying mechanisms, high-frequency bug traps, idiomatic patterns, and 1–2 concrete worked traces per lesson.
- **What to compress:** Merge prose rules, decision analysis, trade-offs, and idiomatic guidelines into compact decision tables and pre-merge checklists.
- **What to defer to the closing deep-dive segment:** Explicitly list omitted edge cases and secondary details under **"Safe to postpone"** on each lesson's recap slide, then cover them cleanly in the closing deep-dive segment of the full module video.

## 2. Cognitive Approach & Pacing (Knowledge Acquisition per Unit Time)
- **Reading / narration speed:** Target **120–132 WPM** in core lessons (~125 WPM average; slightly slower ~85–95 WPM in self-test/recap). Never exceed ~145 WPM.
- **Slide / chapter cadence:** Average **45–55 seconds per slide** (~1.2 slides/min), **1 core concept per slide**.
- **Strict progressive disclosure:** Start every slide clean; never dump a full slide at t=0. Reveal cards, bullets, table rows, and diagram nodes one by one. Never leave any screen visually static for more than ~15 seconds.
- **Active recall cadence (ZERO-SPOILER PREDICT RULE):** Insert a **"Pause and predict"** micro-experiment every **3–4 minutes** (15–20 per hour) using a circular 4–5s countdown timer in the bottom-right corner. **NEVER spoil the answer before the countdown ends:** hide capacity hints, explanatory code comments, and shared-memory diagrams until *after* the countdown finishes, then animate the diagram state change and terminal output simultaneously.
- **Spacing & forward-seeding:** Preview 2–3 recurring concepts early in Lesson 1; close every lesson (~8–12 min) with a 3-column Recap (`The vital few` / `Classic mistakes` / `Safe to postpone`); close the module with a full-module recall + 6-question self-test.
- **Single running domain thread:** Reuse one concrete, relatable domain across lessons (e.g., money in cents & discount calculations) to eliminate extraneous domain-switching load.

## 3. Mental Models, Technical Accuracy & Teaching Approach
- **Imaginative, vivid real-life analogies:** Pair every abstract mechanism with a creative, varied, and tangible everyday physical analogy *before* or *alongside* syntax (e.g., source→binary = translated cookbook; static typing = airport security; slice = window over a shared shelf; append reallocation = moving house; map = cloakroom; struct = form with named boxes; defer = sticky notes on a hotel door; guard clauses = nightclub bouncer; panic = fire alarm).
- **Strict Go specification accuracy:** Verify every claim against the Go language specification before rendering (e.g., `base[:3:3]` prevents `append` overwrite only, not `head[0] = ...`; standalone `append()` does not compile — the real trap is appending inside a function without returning the slice; always update `len`/`cap` labels on diagrams immediately after `append`; `slices.Clone` is a shallow copy; `append` grows ~2× for small slices and tapers toward ~1.25× for large ones; `[N]T` is comparable only if `T` is comparable; standard `map` is not safe for concurrent writes; note Go version requirements like Go 1.23+ for `maps.Keys`/`slices.Sorted`).
- **Pedagogical flow per lesson:** Problem / Why it matters → Physical mental model → Visual mechanism diagram → Minimal code + worked trace → High-frequency trap ("Pause and predict") → Decision rule / Recap.
- **Voice & tone:** Calm, direct, reassuring, zero fluff. Short declarative sentences (8–16 words). Explicitly tell learners what *not* to worry about yet.

## 4. Visual System, Official Brand Palette & Layout Geometry (1920×1080, 24–30 fps)
- **Base Theme Colors (GoPath Dark Theme — from Marko's ChatGPT spec `https://chatgpt.com/s/t_6b2fc5af2b9c8191b9a1d468db0754ae`):**
  - Background: `#0B1220` (subtle radial gradient around `#0B1220`, zero hard cuts — smooth opacity crossfades only)
  - Surface: `#121D2D` | Secondary surface: `#1A2A40`
  - Primary text: `#EDF4FF` | Muted text: `#A3B4CA` | Borders: `#2B3D55`
  - Module accent: `#38BDF8` | Code highlight: `#67E8F9`
- **Basic Module.01 Per-Lesson Accent Palette:**
  - `01.01`: Electric Cyan `#39C6F4` | `01.02`: Azure Blue `#4F8FF7` | `01.03`: Indigo Violet `#8585F4`
  - `01.04`: Turquoise `#32C7B0` | `01.05`: Lavender `#AD91F5` | `01.06`: Sky Blue `#70B7E8`
- **Persistent Header Bar:**
  - Top-left: Nested pill badge (`lesson number` + context, **color-coded per lesson**) + bold slide title + subtle accent underline + contextual Phase Tag (hollow colored pill: `ROADMAP`, `WHY IT MATTERS`, `HOW IT WORKS`, `80/20 - VITAL FEW`, `PREDICT`, `TRAP`, `RECAP`).
  - Top-right (strict lockup, all colored in the **current lesson's accent palette**):
    1. **Lesson progress indicator** immediately left of username + logo: N circles matching the module's lesson count (e.g., 6 circles for Module 01), with the current lesson's circle **lit up** (filled + glow) and the other circles in subtle outline/tint of the same lesson accent color.
    2. **Username:** Bold `@go_evangelist` in the current lesson's accent color.
    3. **Official Logo:** Circular masked `{GO}` torch logo (`brand/go_evangelist_logo.png`) with a circular border ring in the current lesson's accent color.
- **Phone-Ready Typography & Cards:** Clean geometric sans-serif (Inter/Roboto/SF Pro) for UI + monospace syntax-highlighted code blocks. Size card text and code generously so they remain easily legible on a phone screen (never tiny micro-labels), and keep dimmed/inactive code lines clearly readable (`opacity >= 0.45`, never near-invisible). Semi-transparent `#121D2D` cards with 8–12px border radius and subtle `1px solid #2B3D55` border. Never allow SVG arrows or lines to cross over text labels.
- **Strict Layout Grids:** Split layout (Code on left, Memory/Mechanism diagram on right), 2x2 / 2x3 / 2x5 balanced grids, or 3-column recaps. Always leave generous dark negative space.
- **Subtitles:** Centered at bottom (`y ≈ 940–1040`), high-contrast bold yellow (`#FFD700`) with dark outline/stroke directly over the dark canvas (no bulky opaque box), in English. Chunked by logical clause/sentence, never word-by-word karaoke.
- **Verbatim subtitles (mandatory):** Burned-in subtitles and the `.srt` contain exactly the words the narrator says, in the same order, never a summary or paraphrase. Keep one text source per cue for both voice and subtitle. Write code in code form (`cap(head)`) only when it is read aloud as those same words. Split long sentences into consecutive chunks of at most 2 lines, timed from word timestamps of the actual audio. Show no subtitle while nobody speaks. Before delivery, transcribe the final audio and compare it with the `.srt`.
- **English only:** Narration, subtitles, and all on-screen text are entirely in English.

## 5. Animation, Synchronization & Broadcast-Grade Encoding
- **Frame-exact sync (0 ms perceived lag):** Every visual reveal, code-line highlight, and diagram state change triggers at the exact frame the corresponding subtitle clause appears.
- **Deictic coupling:** Use explicit spatial cues in narration ("On the left…", "Watch slot 3…", "When you see this turquoise tag…") matched to immediate visual motion.
- **Clean MP4 Chapters:** Embed human-readable chapter titles only (e.g., `01. Four containers, four contracts`), never internal tags like `[LESSON DIVIDER]` or `[MENTAL MODEL]`.
- **Standardized Web/Broadcast FFmpeg Output:** Always convert Chromium full-range output to limited-range `bt709` `yuv420p` and normalize audio loudness to web standard `-14 LUFS`:
  ```bash
  -vf "scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 18 -preset medium -movflags +faststart \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 160k
  ```

## 6. Upgrades to Surpass the Reference Tutorial
Always apply these improvements over the reference video:
1. **Human-quality voiceover + synced subtitles:** Crisp neural English voiceover (`en-US-AndrewNeural`) normalized to `-14 LUFS` paired with frame-exact burned-in `#FFD700` subtitles and an external `.srt` track.
2. **Eliminate static stretches (>15s):** Never leave a dense table, rule list, or recap static for >15s. Reveal every table row, rule, and side-card *strictly one at a time* in sync with narration.
3. **Animate every mental-model metaphor (no static diagrams):** Animate actual motion and every intermediate state (arrows drawing, values mutating, `len`/`cap` brackets updating immediately after `append`).
4. **Icon-to-metaphor precision:** Ensure every icon literally matches the spoken metaphor.
5. **Cross-highlight code ↔ timeline/memory:** When a playhead sweeps across an execution timeline or memory diagram, dynamically move the highlight on the corresponding code lines on the left at the same time.
6. **Prevent simultaneous dual-reading overload:** Never pop 3 text-heavy analogy cards beside a full table at once; stagger them or temporarily dim inactive columns while spotlighting each item.
