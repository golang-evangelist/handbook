# reference-01.04 — visual quality reference

This folder is the tested Cursor kit of the lesson 01.04 prototype. Use it as the **visual quality reference** for the module: renderer (renderer.html), pipeline code (gopath.py, gopath_kit/), fonts with licences, logo and brand lockup, layout checks (qc/).

It is not the module renderer. The module renderer is written by Cursor (see ../README.md, "Renderer contract").

Not included here: the prototype voiceover, per-scene audio and word timings. They are not needed for the module, whose speech is synthesized from plan/.

Text change: in scene 5 the sentence introducing the prediction now reads "Time for another active prediction." (it previously said "first" instead of "another") in script_spec.json, storyboard.json and the .srt, to match the module plan.

To try this reference on its own, run its commands from inside this folder (python gopath.py doctor). Rendering it needs the audio files that are not included.
