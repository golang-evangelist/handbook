#!/usr/bin/env python3
"""GoPath Cursor Kit - module 01 "Go Getting Started": speech, timeline, joining and checks.

  python module.py doctor                         check Python packages and FFmpeg
  python module.py check-plan                     plan consistency (text == subtitle, wording)
  python module.py speech [segment ...] [--limit N] [--workers 2] [--batch 10]
                                                  synthesize narration + word timings into build/speech_cache
                                                  (resumable: cached cues are skipped; safe to re-run)
  python module.py timeline [segment ...]         build per-segment audio, storyboards, verbatim SRT,
                                                  and, once all 16 segments exist, the module audio,
                                                  module.srt, chapters and ffmetadata in build/
  python module.py segments [--dir build/video]   check the rendered segment videos (frame counts, size, fps)
  python module.py finish [--dir build/video] [--out FILE] [--crf 18]
                                                  join segment videos + voiceover + chapters -> output/
  python module.py check [--video FILE] [--transcribe]
                                                  format, colour, loudness, chapters, verbatim SRT

The module renderer (scenes, animations, frame capture) is not included: Cursor writes it.
See README.md, section "Renderer contract".
"""
import argparse
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from tools import pipeline as P  # noqa: E402


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    sp.add_parser("doctor")
    sp.add_parser("check-plan")
    s = sp.add_parser("speech")
    s.add_argument("segments", nargs="*")
    s.add_argument("--limit", type=int, default=None, help="synthesize at most N missing cues (for a short sample)")
    s.add_argument("--workers", type=int, default=2, help="parallel single-cue requests (keep low; the service throttles)")
    s.add_argument("--batch", type=int, default=10, help="cues per request in batch mode (1 = one request per cue)")
    t = sp.add_parser("timeline")
    t.add_argument("segments", nargs="*")
    g = sp.add_parser("segments")
    g.add_argument("--dir")
    f = sp.add_parser("finish")
    f.add_argument("--dir")
    f.add_argument("--out")
    f.add_argument("--crf", type=int, default=P.CRF_DEFAULT)
    c = sp.add_parser("check")
    c.add_argument("--video")
    c.add_argument("--transcribe", action="store_true")
    a = ap.parse_args()
    if a.cmd == "doctor":
        return 0 if P.doctor() else 1
    if a.cmd == "check-plan":
        return 0 if P.check_plan() else 1
    if a.cmd == "speech":
        return P.speech(a.segments, a.limit, a.workers, a.batch)
    if a.cmd == "timeline":
        return P.timeline(a.segments)
    if a.cmd == "segments":
        return 0 if P.check_segments(a.dir) else 1
    if a.cmd == "finish":
        P.finish(a.dir, a.out, a.crf)
        return 0
    if a.cmd == "check":
        return 0 if P.check(a.video, a.transcribe) else 1


if __name__ == "__main__":
    sys.exit(main())
