#!/usr/bin/env python3
"""GoPath Cursor Kit - single entry point.

  python gopath.py doctor                      check Python packages, FFmpeg, browser and fonts
  python gopath.py keyframes                   PNG keyframes of every scene -> build/keyframes/
  python gopath.py render [--crf 26] [--workers N] [--out FILE]
                                               full video -> output/01.04-Working-with-Collections.mp4
  python gopath.py render --frames A B         preview only frames A..B (faster)
  python gopath.py rebuild-audio               rebuild narration, timeline, subtitles, chapters -> build/
  python gopath.py use-shipped                 ignore build/ and render the shipped v4 audio/storyboard again
  python gopath.py check [--video FILE] [--full] [--transcribe]
                                               media, loudness, verbatim subtitles (+ static, layout, burned subs, transcript)
  python gopath.py package                     zip the rendered video + SRT + chapters -> output/*.zip
"""
from __future__ import annotations

import argparse
import multiprocessing
import shutil
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from gopath_kit import common  # noqa: E402


def cmd_doctor(a):
    import platform
    print(f"Python {platform.python_version()} on {platform.system()} {platform.release()} ({platform.machine()})")
    print(f"Kit folder: {common.KIT}")
    ok = True
    for mod in ["playwright", "edge_tts", "numpy", "PIL"]:
        try:
            m = __import__(mod)
            print(f"  {mod}: OK {getattr(m, '__version__', '')}")
        except Exception as e:
            ok = False
            print(f"  {mod}: MISSING ({e})")
    try:
        import faster_whisper  # noqa
        print("  faster_whisper: OK (optional, for --transcribe)")
    except Exception:
        print("  faster_whisper: not installed (optional, only for check --transcribe)")
    for tool in ["ffmpeg", "ffprobe"]:
        try:
            print(f"  {tool}: {common.find_tool(tool)}")
        except SystemExit as e:
            ok = False
            print(f"  {e}")
    fonts = sorted(p.name for p in (common.KIT / "fonts").glob("*.ttf"))
    print(f"  bundled fonts: {len(fonts)} -> {', '.join(fonts)}")
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            b = common.launch_browser(p)
            pg = common.open_renderer(b, common.load_json(common.active_project()["storyboard"]))
            loaded = pg.evaluate("() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + '/' + f.style)")
            print(f"  browser: OK ({b.version}); loaded bundled font faces: {sorted(set(loaded))}")
            b.close()
    except SystemExit as e:
        ok = False
        print(f"  {e}")
    except Exception as e:
        ok = False
        print(f"  browser: FAILED {e}")
    print("Active project:", common.active_project()["source"])
    print("DOCTOR:", "OK" if ok else "PROBLEMS FOUND")
    return 0 if ok else 1


def cmd_keyframes(a):
    from gopath_kit.render import keyframes
    keyframes(a.out)
    return 0


def cmd_render(a):
    from gopath_kit.render import render
    start, end = (a.frames if a.frames else (0, None))
    out = a.out
    if a.frames and not out:
        out = common.OUTPUT / f"preview_{start}_{end}.mp4"
    render(crf=a.crf, workers=a.workers, out=out, start_frame=start, end_frame=end)
    return 0


def cmd_rebuild(a):
    from gopath_kit import audio
    audio.rebuild(spec_path=Path(a.spec) if a.spec else common.SCRIPT_SPEC, force_tts=a.force_tts)
    print("Next: python gopath.py keyframes   (review), then   python gopath.py render")
    print("The render now uses build/. To go back to the shipped v4 files: python gopath.py use-shipped")
    return 0


def cmd_use_shipped(a):
    if common.BUILD.exists():
        dst = common.KIT / "build_previous"
        if dst.exists():
            shutil.rmtree(dst)
        common.BUILD.rename(dst)
        print(f"Moved build/ to {dst.name}/. Renders now use the shipped v4 files.")
    else:
        print("No build/ folder; renders already use the shipped v4 files.")
    return 0


def cmd_check(a):
    from gopath_kit import checks
    video = Path(a.video) if a.video else checks.default_video()
    proj = common.active_project()
    print("Active project:", proj["source"])
    if video.exists():
        print("[media]"); checks.check_media(video)
        print("[loudness]"); checks.check_loudness(video)
    else:
        print(f"[media] {video} not found - rendering it first? Skipping media/loudness checks.")
        print("[loudness of narration track]"); checks.check_loudness(proj["audio"])
    print("[subtitles]")
    srt = common.SRT if proj["storyboard"] == common.STORYBOARD else next(iter(sorted(common.BUILD.glob("*.srt"))), None)
    checks.check_verbatim(srt)
    if a.full or a.static:
        print("[static stretches]"); checks.check_static()
    if a.full or a.layout:
        print("[layout]"); checks.check_layout()
        print("[subtitle gap]"); 
        import subprocess
        subprocess.run([sys.executable, str(common.KIT / "qc" / "gap.py")], check=False)
    if (a.full or a.burned) and video.exists():
        print("[burned-in subtitles]"); checks.check_burned(video)
    if a.transcribe and video.exists():
        print("[transcript vs subtitles]"); checks.transcribe_compare(video)
    return 0


def cmd_package(a):
    proj = common.active_project()
    video = Path(a.video) if a.video else checks_default()
    srt = common.SRT if proj["storyboard"] == common.STORYBOARD else next(iter(sorted(common.BUILD.glob("*.srt"))))
    chapters = common.CHAPTERS if proj["storyboard"] == common.STORYBOARD else common.BUILD / "chapters.txt"
    out = common.OUTPUT / (video.stem + ".zip")
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for f in [video, srt, chapters]:
            z.write(f, arcname=Path(f).name)
    with zipfile.ZipFile(out) as z:
        assert z.testzip() is None
    print(f"{out} ({out.stat().st_size} bytes)")
    return 0


def checks_default():
    return common.OUTPUT / common.VIDEO_NAME


def main():
    ap = argparse.ArgumentParser(description="GoPath Cursor Kit entry point", formatter_class=argparse.RawDescriptionHelpFormatter, epilog=__doc__)
    sp = ap.add_subparsers(dest="cmd", required=True)
    sp.add_parser("doctor")
    k = sp.add_parser("keyframes"); k.add_argument("--out")
    r = sp.add_parser("render")
    r.add_argument("--crf", type=int, default=common.CRF_DEFAULT, help="x264 CRF (default 26 = v4; lower = higher quality/larger, e.g. 18)")
    r.add_argument("--workers", type=int, default=None, help="parallel browser workers (default min(8, CPU cores))")
    r.add_argument("--out", default=None)
    r.add_argument("--frames", type=int, nargs=2, metavar=("START", "END"), help="render only this frame range (preview)")
    b = sp.add_parser("rebuild-audio")
    b.add_argument("--spec", help="alternative script_spec.json")
    b.add_argument("--force-tts", action="store_true", help="re-synthesize every group with edge-tts (testing)")
    sp.add_parser("use-shipped")
    c = sp.add_parser("check")
    c.add_argument("--video")
    c.add_argument("--full", action="store_true")
    c.add_argument("--static", action="store_true")
    c.add_argument("--layout", action="store_true")
    c.add_argument("--burned", action="store_true")
    c.add_argument("--transcribe", action="store_true")
    p = sp.add_parser("package"); p.add_argument("--video")
    a = ap.parse_args()
    return {"doctor": cmd_doctor, "keyframes": cmd_keyframes, "render": cmd_render, "rebuild-audio": cmd_rebuild,
            "use-shipped": cmd_use_shipped, "check": cmd_check, "package": cmd_package}[a.cmd](a)


if __name__ == "__main__":
    multiprocessing.freeze_support()
    sys.exit(main())
