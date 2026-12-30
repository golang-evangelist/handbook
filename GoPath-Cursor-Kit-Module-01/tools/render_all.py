"""Render every module segment natively at 2560x1440."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(KIT / "tools"))
from render_module import render_segment  # noqa: E402


def ffprobe() -> str:
    import shutil
    found = shutil.which("ffprobe")
    if not found:
        raise SystemExit("ffprobe not found")
    return found


def segment_complete(segment: str, want_frames: int) -> bool:
    path = KIT / "build" / "video" / f"{segment}.mp4"
    if not path.exists() or path.stat().st_size < 1000:
        return False
    try:
        info = json.loads(subprocess.check_output([
            ffprobe(), "-v", "error", "-select_streams", "v:0", "-count_frames",
            "-show_entries", "stream=width,height,nb_read_frames,r_frame_rate",
            "-of", "json", str(path),
        ]))
        stream = info["streams"][0]
        frames = int(stream.get("nb_read_frames") or 0)
        return (
            int(stream["width"]) == 2560
            and int(stream["height"]) == 1440
            and frames == want_frames
            and stream.get("r_frame_rate") == "24/1"
        )
    except Exception:
        return False


def main() -> None:
    order = json.loads((KIT / "plan" / "order.json").read_text(encoding="utf-8"))
    only = sys.argv[1:]
    for item in order["segments"]:
        seg = item["segment"]
        if only and seg not in only:
            continue
        sb_path = KIT / "build" / "audio" / seg / "storyboard.json"
        if not sb_path.exists():
            raise SystemExit(f"storyboard missing for {seg}")
        want = int(json.loads(sb_path.read_text(encoding="utf-8"))["totalFrames"])
        if segment_complete(seg, want):
            print(f"SKIP {seg} already {want} frames at 2560x1440", flush=True)
            continue
        print(f"RENDER {seg}", flush=True)
        render_segment(seg)
    print("ALL SEGMENTS RENDERED", flush=True)


if __name__ == "__main__":
    main()
