import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
HTML = (ROOT / "lecture.html").resolve().as_uri()
FPS = 30
DURATION = 720
FRAMES = DURATION * FPS


def render(out: Path, log: Path) -> None:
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
                for i in range(FRAMES):
                    page.evaluate("t => window.render(t)", i / FPS)
                    frame = page.screenshot(type="jpeg", quality=86)
                    proc.stdin.write(frame)
                    if i % 300 == 0 or i == FRAMES - 1:
                        elapsed = time.perf_counter() - started
                        print(f"{i + 1}/{FRAMES} {elapsed:.1f}s", flush=True)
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
    render(out, log)
