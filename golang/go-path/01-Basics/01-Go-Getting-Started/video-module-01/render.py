import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
HTML = (ROOT / "lecture.html").resolve().as_uri()
FPS = 30


def render(out: Path, log: Path, start: float, end: float | None) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y",
        "-f", "image2pipe",
        "-framerate", str(FPS),
        "-i", "-",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-crf", "17",
        "-preset", "fast",
        "-movflags", "+faststart",
        str(out),
    ]
    started = time.perf_counter()
    with log.open("w", encoding="utf-8") as logf:
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=logf, stderr=subprocess.STDOUT)
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch()
                page = browser.new_page(viewport={"width": 1920, "height": 1080})
                page.goto(f"{HTML}?capture=1")
                page.wait_for_function("window.DURATION && document.fonts.status === 'loaded'")
                duration = float(page.evaluate("window.DURATION"))
                stop = duration if end is None else min(end, duration)
                first = int(round(start * FPS))
                last = int(round(stop * FPS))
                total = last - first
                for n, i in enumerate(range(first, last), start=1):
                    page.evaluate("t => window.render(t)", i / FPS)
                    frame = page.screenshot(type="jpeg", quality=86)
                    proc.stdin.write(frame)
                    if n == 1 or n % 300 == 0 or n == total:
                        elapsed = time.perf_counter() - started
                        print(f"{n}/{total} t={i / FPS:.2f} {elapsed:.1f}s", flush=True)
                browser.close()
        finally:
            if proc.stdin:
                proc.stdin.close()
            code = proc.wait()
        if code != 0:
            raise SystemExit(f"ffmpeg failed with {code}")
    print(f"wrote {out} in {time.perf_counter() - started:.1f}s", flush=True)


if __name__ == "__main__":
    out = Path(sys.argv[1])
    log = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "render.log"
    start = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
    end = float(sys.argv[4]) if len(sys.argv) > 4 else None
    render(out, log, start, end)
