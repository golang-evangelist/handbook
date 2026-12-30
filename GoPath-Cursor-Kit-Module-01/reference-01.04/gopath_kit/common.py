"""Shared helpers: kit-relative paths, tool lookup, browser launch, font loading.

Every path is derived from the kit folder (the folder that contains gopath.py),
so the kit works from any location on Windows, macOS and Linux.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
BUILD = KIT / "build"
OUTPUT = KIT / "output"
QC_OUT = BUILD / "qc"

RENDERER = KIT / "renderer.html"
SCRIPT_SPEC = KIT / "script_spec.json"
STORYBOARD = KIT / "storyboard.json"
SHIPPED_AUDIO_DIR = KIT / "audio_scenes"
WORD_TIMINGS = KIT / "word_timings"
VOICEOVER = KIT / "voiceover.m4a"
SRT = KIT / "01.04-Working-with-Collections.srt"
CHAPTERS = KIT / "chapters.txt"
FFMETADATA = KIT / "ffmetadata.txt"
VIDEO_NAME = "01.04-Working-with-Collections.mp4"

# Final v4 encoding settings
FPS_DEFAULT = 24
CRF_DEFAULT = 26
PRESET = "slow"
AUDIO_BITRATE = "112k"
LOUDNORM = "loudnorm=I=-14:TP=-2.5:LRA=11"   # TP -2.5 leaves headroom so the encoded AAC stays <= -1.5 dBTP
TEMPO = 0.90                                  # narration is slowed to 90 % (atempo) for calm pacing


def find_tool(name: str) -> str:
    """Locate ffmpeg/ffprobe: env override, then PATH, then imageio-ffmpeg for ffmpeg."""
    env = os.environ.get(name.upper() + "_BINARY") or os.environ.get("FFMPEG_BINARY" if name == "ffmpeg" else "FFPROBE_BINARY")
    if env and Path(env).exists():
        return env
    found = shutil.which(name)
    if found:
        return found
    if name == "ffmpeg":
        try:
            import imageio_ffmpeg  # optional fallback
            return imageio_ffmpeg.get_ffmpeg_exe()
        except Exception:
            pass
    sys.exit(
        f"ERROR: '{name}' was not found. Install FFmpeg (it includes ffprobe) and make sure it is on PATH.\n"
        "  Windows: winget install Gyan.FFmpeg   |   macOS: brew install ffmpeg   |   Linux: sudo apt install ffmpeg"
    )


def ffmpeg() -> str:
    return find_tool("ffmpeg")


def ffprobe() -> str:
    return find_tool("ffprobe")


def run(cmd, **kw):
    """Run a command given as a list (no shell), raising on failure."""
    cmd = [str(c) for c in cmd]
    return subprocess.run(cmd, check=True, **kw)


def probe_duration(path) -> float:
    out = subprocess.check_output([
        ffprobe(), "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)
    ]).decode().strip()
    return float(out)


def load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save_json(path, data):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def file_url(path) -> str:
    return Path(path).resolve().as_uri()


def launch_browser(p):
    """Launch a headless Chromium-family browser.

    Order: GOPATH_BROWSER executable (optional) -> Playwright's own Chromium ->
    installed Google Chrome -> installed Microsoft Edge.
    """
    args = ["--disable-gpu-sandbox", "--no-sandbox"]
    errors = []
    custom = os.environ.get("GOPATH_BROWSER")
    attempts = []
    if custom:
        attempts.append({"executable_path": custom})
    attempts.append({})
    attempts.append({"channel": "chrome"})
    attempts.append({"channel": "msedge"})
    for kw in attempts:
        try:
            return p.chromium.launch(headless=True, args=args, **kw)
        except Exception as e:  # try next
            errors.append(f"{kw or 'playwright chromium'}: {str(e).splitlines()[0][:160]}")
    sys.exit(
        "ERROR: no Chromium-family browser could be launched.\n"
        "Run:  python -m playwright install chromium\n" + "\n".join(errors)
    )


def open_renderer(browser, storyboard, viewport=(1920, 1080)):
    """Open renderer.html, wait for the bundled fonts, and load the storyboard."""
    page = browser.new_page(viewport={"width": viewport[0], "height": viewport[1]})
    page.goto(file_url(RENDERER))
    page.evaluate("() => document.fonts.ready.then(() => true)")
    page.evaluate("(sb) => window.loadStoryboard(sb)", storyboard)
    return page


def active_project():
    """Return the storyboard/audio/metadata the render should use.

    If build/storyboard.json exists (created by 'rebuild-audio'), it is used together
    with the rebuilt audio in build/. Otherwise the shipped v4 files are used.
    """
    if (BUILD / "storyboard.json").exists():
        return {
            "source": "build (rebuilt audio/subtitles)",
            "storyboard": BUILD / "storyboard.json",
            "audio": BUILD / "voiceover.m4a",
            "metadata": BUILD / "ffmetadata.txt",
        }
    return {
        "source": "shipped v4 files",
        "storyboard": STORYBOARD,
        "audio": VOICEOVER,
        "metadata": FFMETADATA,
    }
