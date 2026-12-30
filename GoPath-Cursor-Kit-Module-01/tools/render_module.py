"""Render module segments from storyboards. 04-core reuses the v4 01.04 renderer.

Layout stays on a 1920x1080 CSS canvas. Playwright captures with device_scale_factor
4/3, so every frame is native 2560x1440. Frames are never upscaled from 1080p.
"""
from __future__ import annotations

import argparse
import json
import struct
import subprocess
import sys
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(KIT))

FPS = 24
WIDTH, HEIGHT = 1920, 1080
SCALE = 4 / 3
OUT_W, OUT_H = 2560, 1440


def load(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))


def ffmpeg():
    import shutil
    found = shutil.which("ffmpeg")
    if not found:
        sys.exit("ffmpeg not found")
    return found


def plan_for(segment):
    plans = load(KIT / "plan" / "scene_plan.json")
    order = {s["segment"]: s for s in load(KIT / "plan" / "order.json")["segments"]}
    for p in plans:
        if p["segment"] == segment:
            info = order[segment]
            p = dict(p)
            p["title"] = info["title"]
            p["lessonContext"] = p.get("lessonContext") or info["title"]
            return p
    raise SystemExit("unknown segment " + segment)


def jpeg_size(data: bytes) -> tuple[int, int]:
    i = 2
    while i < len(data) - 8:
        if data[i] != 0xFF:
            break
        marker = data[i + 1]
        if marker in (0xC0, 0xC1, 0xC2):
            h, w = struct.unpack(">HH", data[i + 5:i + 9])
            return w, h
        if marker == 0xD8 or marker == 0xD9:
            i += 2
            continue
        length = struct.unpack(">H", data[i + 2:i + 4])[0]
        i += 2 + length
    raise RuntimeError("could not read JPEG size")


def png_size(path: Path) -> tuple[int, int]:
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise RuntimeError(f"{path} is not a PNG")
    w, h = struct.unpack(">II", data[16:24])
    return w, h


def open_page(browser, segment, storyboard):
    plan = plan_for(segment)
    page = browser.new_page(
        viewport={"width": WIDTH, "height": HEIGHT},
        device_scale_factor=SCALE,
    )
    if segment == "04-core":
        html = (KIT / "reference-01.04" / "renderer.html").resolve().as_uri()
        page.goto(html)
        page.evaluate("() => document.fonts.ready.then(() => true)")
        page.evaluate("(sb) => window.loadStoryboard(sb)", storyboard)
        return page
    html = (KIT / "renderer" / "renderer.html").resolve().as_uri()
    page.goto(html)
    page.evaluate("() => document.fonts.ready.then(() => true)")
    page.evaluate("([sb, plan]) => window.loadStoryboard(sb, plan)", [storyboard, plan])
    return page


def render_segment(segment, start=0, end=None):
    from playwright.sync_api import sync_playwright
    sb = load(KIT / "build" / "audio" / segment / "storyboard.json")
    total = int(sb["totalFrames"])
    end = total if end is None else min(end, total)
    out = KIT / "build" / "video" / f"{segment}.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        ffmpeg(), "-y", "-v", "error",
        "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(FPS), "-i", "-",
        "-vf", "scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
        "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-x264-params", "colorprim=bt709:transfer=bt709:colormatrix=bt709",
        "-c:v", "libx264", "-profile:v", "high", "-level:v", "5.1",
        "-crf", "18", "-preset", "slow", "-r", str(FPS),
        str(out),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--disable-gpu-sandbox", "--no-sandbox"])
        page = open_page(browser, segment, sb)
        for f in range(start, end):
            page.evaluate("(t) => window.renderAt(t)", f / FPS)
            shot = page.screenshot(type="jpeg", quality=92)
            if f == start or f % 240 == 0:
                w, h = jpeg_size(shot)
                if (w, h) != (OUT_W, OUT_H):
                    proc.kill()
                    raise SystemExit(f"{segment} frame {f} is {w}x{h}, expected {OUT_W}x{OUT_H}")
            proc.stdin.write(shot)
            if f % 240 == 0:
                print(f"  {segment} frame {f}/{end}", flush=True)
        browser.close()
    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise SystemExit(f"ffmpeg failed for {segment}")
    print(f"WROTE {out} frames {end - start}", flush=True)
    return out


def keyframes(segment):
    from playwright.sync_api import sync_playwright
    sb = load(KIT / "build" / "audio" / segment / "storyboard.json")
    out = KIT / "build" / "keyframes" / segment
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--disable-gpu-sandbox", "--no-sandbox"])
        page = open_page(browser, segment, sb)
        for sc in sb["scenes"]:
            a = sc["start"] + 0.6
            z = max(a + 0.2, sc["end"] - 0.5)
            shots = [("early", a), ("mid", (a + z) / 2), ("late", z)]
            for i, c in enumerate(sc["cues"]):
                if c.get("silent"):
                    shots.append(("countdown", c["start"] + min(2.0, (c["end"] - c["start"]) / 2)))
                    if i:
                        prev = sc["cues"][i - 1]
                        shots.append(("question", (prev["start"] + prev["end"]) / 2))
            for name, t in shots:
                page.evaluate("(t) => window.renderAt(t)", t)
                dest = out / f"s{sc['index']:02d}_{name}.png"
                page.screenshot(path=str(dest))
                w, h = png_size(dest)
                if (w, h) != (OUT_W, OUT_H):
                    raise SystemExit(f"{dest.name} is {w}x{h}, expected {OUT_W}x{OUT_H}")
                print(" ", dest.name, f"{w}x{h}", flush=True)
        browser.close()
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["render", "keyframes"])
    ap.add_argument("segment")
    ap.add_argument("--frames", nargs=2, type=int)
    a = ap.parse_args()
    if a.cmd == "keyframes":
        keyframes(a.segment)
    else:
        start, end = (a.frames or [0, None])
        render_segment(a.segment, start, end)


if __name__ == "__main__":
    main()
