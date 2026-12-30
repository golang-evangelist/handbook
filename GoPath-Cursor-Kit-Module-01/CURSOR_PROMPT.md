# Cursor prompt — GoPath Basic Module 01 "Go Getting Started"

Copy everything inside the block into Cursor, with this kit folder opened as the workspace.

```
You are producing a visual programming video tutorial: "GoPath - Basic - Module.01, Go Getting Started" (6 lessons, about 1 h 15 min: about 60 min 80/20 core + about 15 min closing deep dive on the remaining material).

This folder is the GoPath Cursor Kit for module 01. Read README.md first, then plan/SCENE_PLAN.md, plan/TIMELINE.md, plan/COVERAGE.md, plan/VERIFICATION.md and ISPRAVKE_LEKCIJA.md. Follow .cursor/rules/gopath-video-tutorial.mdc in full.

Fixed inputs (do not rewrite them):
- The narration text is in plan/<segment>/script_spec.json. The scene and animation plan is in plan/SCENE_PLAN.md and plan/scene_plan.json. Use exactly this narration and this scene plan, so this video can be compared fairly with another version made from the same plan. If you find a real error, fix only that and list the change in your final report.
- Do not copy errors from the lesson .md files. The narration already avoids them; check claims against plan/VERIFICATION.md and ISPRAVKE_LEKCIJA.md.
- Lesson 01.04 scene 5 says "Time for another active prediction." Keep it that way.
- reference-01.04/ is the visual quality reference (tested renderer of the 01.04 prototype, fonts, licences, logo). Match or exceed its visual quality. It is not the module renderer.

The module renderer is YOUR job. It is not included. Write it.

Work in stages. After each stage, save progress so the work can resume after an interruption, and report briefly before continuing.

Stage 1 - Setup
- Create a virtual environment, install requirements.txt, install Playwright Chromium, make sure ffmpeg/ffprobe work.
- Run: python module.py doctor   and   python module.py check-plan

Stage 2 - Speech and timeline
- Run: python module.py speech   (resumable; re-run it if the service throttles or fails)
- Run: python module.py timeline
- Check the printed durations against plan/TIMELINE.md (reference total 1:14:55 = core 1:00:01 + deep dive 0:14:53). Small differences are normal.

Stage 3 - Renderer engine
- Build the module renderer according to the "Renderer contract" in README.md: a deterministic page with window.loadStoryboard(sb, segmentPlan) and window.renderAt(t), driven frame by frame at 24 fps in headless Chromium, writing build/video/<segment>.mp4 with exactly the storyboard's totalFrames.
- Reuse the CSS, local fonts (reference-01.04/fonts), header, brand lockup (@go_evangelist + logo top right, 6 progress circles), countdown widget, subtitle renderer and helpers from reference-01.04/renderer.html.
- Subtitles are drawn only from storyboard "subtitles".

Stage 4 - Scenes, lesson by lesson
- Implement the segments in order: 00-intro, 01-core, 02-core, 03-core, 04-core, 05-core, 06-core, 07-recap, 10-deep, 11-deep ... 16-deep, 17-end.
- For each segment, render keyframes (early, middle and late moment of every scene, a two-line subtitle, and every Predict countdown and the question just before it) into build/keyframes/<segment>/ and LOOK at them. Fix overlaps, overflow, clipped text, text that is too small for a phone, arrows crossing labels, empty panels and spoilers before moving on.

Stage 5 - Full render
- Render all 16 segments, run python module.py segments, then python module.py finish.

Stage 6 - Checks
- Run: python module.py check   and, if possible, python module.py check --transcribe
- Also measure the longest visually static stretch, inspect layout and burned-in subtitles (adapt reference-01.04/gopath_kit/checks.py and reference-01.04/qc/), and review every Predict scene for spoilers.

Stage 7 - Delivery
- Deliver output/GoPath - Basic - Module.01.mp4 together with build/module.srt and build/chapters.txt. Do not upload, send or publish anything without my approval.

Acceptance criteria:
1. 1920x1080, 24 fps, H.264, duration about 1:14:55 (core about 58-61 min, deep dive about 14-16 min).
2. Burned-in subtitles and the .srt match the narrator word for word and are synchronized with the speech; no subtitle while nobody speaks; yellow #FFD700.
3. English only: narration, subtitles and all on-screen text.
4. Zero-spoiler Predict: before the countdown ends nothing reveals the answer (no capacity hints, no output, no explanatory comments, no answer colours, no revealing diagram state).
5. No visually static stretch longer than about 13.5 s (subtitles and progress bar do not count as change).
6. Every spoken real-life analogy gets a large SVG illustration (about 250 px or taller) that is animated in sync with the words. Mechanism scenes show values moving between the code and the diagram. Panels are not left mostly empty; a text card plus a small icon is not a substitute for the illustration.
7. Official palette: background #0B1220, lesson accents from the rules, @go_evangelist and logo top right, progress circles in the current lesson colour.
8. Phone-legible text sizes as stated in plan/SCENE_PLAN.md; dimmed code still readable.
9. Loudness -14 LUFS (within +/-0.5), true peak <= -1.5 dBTP.
10. yuv420p, limited range, bt709 (colour_range=tv, bt709 primaries, transfer and matrix).
11. Clean MP4 chapters with human-readable titles only (no internal tags such as [LESSON DIVIDER]).
12. Work is resumable: speech cache, per-segment storyboards and per-segment videos.
13. Final report: duration, results of every check, and an honest list of anything not met or not checked. Do not claim a check passed unless you ran it.
```
