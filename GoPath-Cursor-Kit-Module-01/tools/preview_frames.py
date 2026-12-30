"""Render early/late preview frames from plan timings, without waiting for speech."""
from __future__ import annotations

import json
import sys
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent


def fake(segment: str) -> dict:
    spec = json.loads((KIT / "plan" / segment / "script_spec.json").read_text(encoding="utf-8"))
    t = 0.3
    for sc in spec["scenes"]:
        sc["start"] = t
        for c in sc["cues"]:
            dur = 4.0 if not c.get("silent") else float(c.get("duration") or 4)
            c["start"] = t
            c["duration"] = dur
            c["end"] = t + dur
            t = c["end"] + 0.25
        sc["end"] = t
        t += 0.35
    spec["totalDuration"] = t
    spec["fps"] = 24
    spec["subtitles"] = [
        {"start": c["start"], "end": c["end"], "lines": [c.get("text") or ""], "text": c.get("text") or ""}
        for sc in spec["scenes"]
        for c in sc["cues"]
        if not c.get("silent")
    ]
    return spec


def main() -> None:
    from playwright.sync_api import sync_playwright

    segments = sys.argv[1:] or ["00-intro", "01-core"]
    plans = {p["segment"]: p for p in json.loads((KIT / "plan" / "scene_plan.json").read_text(encoding="utf-8"))}
    out = KIT / "build" / "keyframes" / "preview"
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--disable-gpu-sandbox", "--no-sandbox"])
        page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=4 / 3)
        loaded = None
        for segment in segments:
            html = ((KIT / "reference-01.04" / "renderer.html") if segment == "04-core" else (KIT / "renderer" / "renderer.html")).resolve().as_uri()
            if loaded != html:
                page.goto(html)
                page.evaluate("() => document.fonts.ready.then(() => true)")
                loaded = html
            sb = fake(segment)
            if segment == "04-core":
                page.evaluate("(sb) => window.loadStoryboard(sb)", sb)
            else:
                page.evaluate("([sb, plan]) => window.loadStoryboard(sb, plan)", [sb, plans[segment]])
            for sc in sb["scenes"]:
                shots = [("early", sc["start"] + 0.8), ("late", max(sc["start"] + 1.0, sc["end"] - 0.4))]
                for i, c in enumerate(sc["cues"]):
                    if c.get("silent"):
                        shots.append(("countdown", c["start"] + 2.0))
                        if i:
                            prev = sc["cues"][i - 1]
                            shots.append(("question", (prev["start"] + prev["end"]) / 2))
                for name, tm in shots:
                    page.evaluate("(t) => window.renderAt(t)", tm)
                    dest = out / f"{segment}_s{sc['index']:02d}_{name}.png"
                    page.screenshot(path=str(dest))
            print(segment, "scenes", len(sb["scenes"]), flush=True)
        browser.close()


if __name__ == "__main__":
    main()
