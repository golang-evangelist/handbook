"""Keyframe screenshots and full video render (Playwright Chromium frames -> ffmpeg)."""
from __future__ import annotations

import math
import os
import time
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

from .common import (BUILD, CRF_DEFAULT, KIT, OUTPUT, PRESET, VIDEO_NAME, active_project, ffmpeg,
                     launch_browser, load_json, open_renderer, run)


def default_workers() -> int:
    return max(1, min(8, os.cpu_count() or 1))


def keyframes(out_dir: Path | None = None):
    from playwright.sync_api import sync_playwright
    proj = active_project()
    sb = load_json(proj["storyboard"])
    out_dir = Path(out_dir) if out_dir else BUILD / "keyframes"
    out_dir.mkdir(parents=True, exist_ok=True)
    subs = sb.get("subtitles", [])
    print(f"Keyframes from {proj['source']} -> {out_dir}")
    with sync_playwright() as p:
        browser = launch_browser(p)
        page = open_renderer(browser, sb)
        for si, sc in enumerate(sb["scenes"]):
            a = sc["start"] + 0.6
            z = sc["end"] - 0.8
            shots = [("early", a + (z - a) * 0.25), ("mid", a + (z - a) * 0.55), ("late", z)]
            two = [s for s in subs if len(s["lines"]) == 2 and sc["start"] <= s["start"] < sc["end"]]
            if two:
                s = two[len(two) // 2]
                shots.append(("sub2", (s["start"] + s["end"]) / 2))
            for ci, c in enumerate(sc["cues"]):
                if c.get("silent"):
                    shots.append(("countdown", c["start"] + 2.0))
                    if ci > 0:
                        shots.append(("question", (sc["cues"][ci - 1]["start"] + sc["cues"][ci - 1]["end"]) / 2))
            for nm, t in shots:
                page.evaluate("(t) => window.renderAt(t)", t)
                fn = out_dir / f"k{si:02d}_{nm}.png"
                page.screenshot(path=str(fn))
                print(f"  OK {fn.name} @ t={t:.2f}s")
        browser.close()
    return out_dir


def _render_chunk(args):
    worker_idx, start_f, end_f, sb, chunks_dir, fps, crf = args
    from playwright.sync_api import sync_playwright
    chunks_dir = Path(chunks_dir)
    chunk = chunks_dir / f"chunk_{worker_idx:02d}.mp4"
    cmd = [
        ffmpeg(), "-y", "-v", "error",
        "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(fps), "-i", "-",
        "-vf", "scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
        "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-x264-params", "colorprim=bt709:transfer=bt709:colormatrix=bt709",
        "-c:v", "libx264", "-crf", str(crf), "-preset", PRESET,
        "-r", str(fps),
        str(chunk),
    ]
    proc = subprocess_popen(cmd)
    t0 = time.time()
    try:
        with sync_playwright() as p:
            browser = launch_browser(p)
            page = open_renderer(browser, sb)
            for f_idx in range(start_f, end_f):
                page.evaluate("(t) => window.renderAt(t)", f_idx / fps)
                proc.stdin.write(page.screenshot(type="jpeg", quality=92))
            browser.close()
    finally:
        proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"Worker {worker_idx}: ffmpeg failed with rc={rc}")
    return worker_idx, str(chunk), end_f - start_f, time.time() - t0


def subprocess_popen(cmd):
    import subprocess
    return subprocess.Popen([str(c) for c in cmd], stdin=subprocess.PIPE)


def render(crf: int = CRF_DEFAULT, workers: int | None = None, out: Path | None = None,
           start_frame: int = 0, end_frame: int | None = None):
    proj = active_project()
    sb = load_json(proj["storyboard"])
    fps = sb["fps"]
    total = sb["totalFrames"]
    end_frame = total if end_frame is None else min(end_frame, total)
    workers = workers or default_workers()
    chunks_dir = BUILD / "chunks"
    chunks_dir.mkdir(parents=True, exist_ok=True)
    for old in chunks_dir.glob("chunk_*.mp4"):
        old.unlink()
    out = Path(out) if out else OUTPUT / VIDEO_NAME
    out.parent.mkdir(parents=True, exist_ok=True)
    n = end_frame - start_frame
    per = math.ceil(n / workers)
    ranges = []
    for w in range(workers):
        s = start_frame + w * per
        e = min(end_frame, s + per)
        if s < e:
            ranges.append((w, s, e))
    print(f"Source: {proj['source']}")
    print(f"Rendering frames {start_frame}..{end_frame} ({n}) @ {fps}fps with {len(ranges)} browser workers "
          f"(bt709 limited yuv420p, CRF {crf}, preset {PRESET})...", flush=True)
    t_all = time.time()
    results = []
    jobs = [(w, s, e, sb, str(chunks_dir), fps, crf) for w, s, e in ranges]
    if len(jobs) == 1:
        results.append(_render_chunk(jobs[0]))
    else:
        with ProcessPoolExecutor(max_workers=len(jobs)) as ex:
            futs = [ex.submit(_render_chunk, j) for j in jobs]
            for fut in as_completed(futs):
                res = fut.result()
                results.append(res)
                print(f"  Worker {res[0]} done: {res[2]} frames in {res[3]:.1f}s ({res[2] / max(res[3], 1e-9):.1f} fps)", flush=True)
    results.sort(key=lambda x: x[0])
    lst = chunks_dir / "chunks.txt"
    lst.write_text("".join(f"file '{Path(r[1]).name}'\n" for r in results), encoding="utf-8")
    partial = start_frame != 0 or end_frame != total
    cmd = [ffmpeg(), "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst.name]
    if partial:
        # preview of a frame range: cut the matching audio slice
        cmd += ["-ss", f"{start_frame / fps:.6f}", "-i", proj["audio"], "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "112k", "-shortest", str(out.resolve())]
    else:
        cmd += ["-i", proj["audio"], "-i", proj["metadata"],
                "-map", "0:v:0", "-map", "1:a:0", "-map_metadata", "2", "-map_chapters", "2",
                "-c:v", "copy", "-c:a", "copy", "-movflags", "+faststart", "-shortest", str(out.resolve())]
    run(cmd, cwd=chunks_dir)
    dt = time.time() - t_all
    print(f"RENDER COMPLETE in {dt:.1f}s -> {out} ({out.stat().st_size / (1024 * 1024):.2f} MB)", flush=True)
    return out
