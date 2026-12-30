"""Acceptance checks for a rendered lesson."""
from __future__ import annotations

import io
import json
import re
import subprocess
from pathlib import Path

from .common import BUILD, KIT, OUTPUT, QC_OUT, VIDEO_NAME, active_project, ffmpeg, ffprobe, launch_browser, load_json, open_renderer


def default_video() -> Path:
    return OUTPUT / VIDEO_NAME


def probe(path):
    out = subprocess.check_output([ffprobe(), "-v", "error", "-show_streams", "-show_format", "-show_chapters",
                                   "-of", "json", str(path)])
    return json.loads(out)


def check_media(video: Path):
    info = probe(video)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next(s for s in info["streams"] if s["codec_type"] == "audio")
    res = {
        "video_codec": v["codec_name"], "profile": v.get("profile"),
        "size": f"{v['width']}x{v['height']}", "pix_fmt": v["pix_fmt"],
        "color_range": v.get("color_range"), "color_space": v.get("color_space"),
        "color_primaries": v.get("color_primaries"), "color_transfer": v.get("color_transfer"),
        "fps": v["r_frame_rate"], "frames": int(v.get("nb_frames", 0)),
        "video_duration": float(v.get("duration", 0)),
        "audio_codec": a["codec_name"], "audio_sample_rate": a["sample_rate"], "audio_channels": a["channels"],
        "audio_bit_rate": int(a.get("bit_rate", 0)), "audio_duration": float(a.get("duration", 0)),
        "chapters": len(info.get("chapters", [])),
        "file_bytes": video.stat().st_size,
    }
    expect = {"video_codec": "h264", "size": "1920x1080", "pix_fmt": "yuv420p", "color_range": "tv",
              "color_space": "bt709", "color_primaries": "bt709", "color_transfer": "bt709", "audio_codec": "aac"}
    res["problems"] = [f"{k}={res[k]} (expected {e})" for k, e in expect.items() if res[k] != e]
    for k, val in res.items():
        if k != "problems":
            print(f"  {k}: {val}")
    print("  media problems:", res["problems"] or "none")
    return res


def check_loudness(path: Path):
    p = subprocess.run([ffmpeg(), "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    txt = p.stderr
    summary = txt[txt.rfind("Summary:"):]
    i = re.search(r"I:\s+(-?[\d.]+) LUFS", summary)
    tp = re.search(r"Peak:\s+(-?[\d.inf]+) dBFS", summary)
    lufs = float(i.group(1)) if i else None
    peak = float(tp.group(1)) if tp and "inf" not in tp.group(1) else None
    ok = lufs is not None and abs(lufs + 14.0) <= 1.0 and (peak is None or peak <= -1.5)
    print(f"  integrated loudness: {lufs} LUFS (target -14 +/-1), true peak: {peak} dBTP (limit -1.5) -> {'OK' if ok else 'CHECK'}")
    return {"lufs": lufs, "true_peak": peak, "ok": ok}


def _norm_text(s: str) -> str:
    return " ".join(s.split())


def check_verbatim(srt: Path | None = None, storyboard: Path | None = None):
    """Subtitles must contain exactly the spoken words, in order."""
    proj = active_project()
    sb = load_json(storyboard or proj["storyboard"])
    spoken = [c["text"] for sc in sb["scenes"] for c in sc["cues"] if not c.get("silent")]
    subs = [s["text"] for s in sb.get("subtitles", [])]
    joined_spoken = _norm_text(" ".join(spoken))
    joined_subs = _norm_text(" ".join(subs))
    ok_sb = joined_spoken == joined_subs
    print(f"  storyboard subtitles verbatim to narration: {'OK' if ok_sb else 'MISMATCH'} "
          f"({len(spoken)} spoken cues, {len(subs)} subtitle chunks)")
    ok_srt = None
    if srt and Path(srt).exists():
        blocks = re.split(r"\n\s*\n", Path(srt).read_text(encoding="utf-8").strip())
        lines = []
        for b in blocks:
            ls = b.strip().splitlines()
            if len(ls) >= 3:
                lines.append(" ".join(ls[2:]))
        ok_srt = _norm_text(" ".join(lines)) == joined_spoken
        print(f"  {Path(srt).name} verbatim to narration: {'OK' if ok_srt else 'MISMATCH'} ({len(lines)} entries)")
    # English only: flag non-Latin letters in subtitles and on-screen text
    html = (KIT / "renderer.html").read_text(encoding="utf-8")
    html = re.sub(r"base64,[A-Za-z0-9+/=]+", "", html)
    visible = re.sub(r"<script.*?</script>|<style.*?</style>", "", html, flags=re.S)
    visible = re.sub(r"<[^>]+>", " ", visible)
    bad = sorted(set(ch for ch in visible + joined_subs if ch.isalpha() and ord(ch) > 0x24F))
    print(f"  non-English letters in on-screen text/subtitles: {bad or 'none'}")
    return {"storyboard_ok": ok_sb, "srt_ok": ok_srt, "non_english": bad}


def check_static(step=0.5):
    """Longest stretch without a visual change (subtitles and progress bar ignored)."""
    import numpy as np
    from PIL import Image
    from playwright.sync_api import sync_playwright
    sb = load_json(active_project()["storyboard"])
    frames = []
    with sync_playwright() as p:
        b = launch_browser(p)
        pg = open_renderer(b, sb, viewport=(480, 270))
        pg.evaluate("()=>{document.body.style.zoom='0.25'; const s=document.getElementById('subtitle-wrap'); if(s) s.style.visibility='hidden'; const pr=document.getElementById('progress-track'); if(pr) pr.style.visibility='hidden';}")
        t = 0.0
        while t < sb["totalDuration"]:
            pg.evaluate("(t)=>window.renderAt(t)", t)
            frames.append(pg.screenshot(clip={"x": 0, "y": 0, "width": 480, "height": 212}))
            t += step
        b.close()
    a = np.stack([np.asarray(Image.open(io.BytesIO(f)).convert("L")).astype(np.int16) for f in frames])
    runs = []; start = 0
    for i in range(1, len(a)):
        if (np.abs(a[i] - a[start]) > 12).sum() > 6:
            runs.append((start * step, i * step, (i - start) * step)); start = i
    runs.append((start * step, len(a) * step, (len(a) - start) * step))
    runs.sort(key=lambda r: -r[2])
    for s, e, d in runs[:8]:
        sc = [x["index"] for x in sb["scenes"] if x["start"] <= s < x["end"]]
        print(f"  {int(s // 60)}:{s % 60:04.1f} - {int(e // 60)}:{e % 60:04.1f}  {d:.1f}s scene {sc}")
    print(f"  longest static stretch: {runs[0][2]:.1f}s (goal <= 15s)")
    return runs[0][2]


def check_layout(step=0.5):
    """Overflow, clipping, text overlap and subtitle collisions (see qc/bbox.py)."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("bbox", KIT / "qc" / "bbox.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.main(step)


def check_burned(video: Path, stride=3):
    """Compare the subtitle band of the encoded video with the renderer output."""
    import numpy as np
    from PIL import Image
    from playwright.sync_api import sync_playwright
    sb = load_json(active_project()["storyboard"])
    fps = sb["fps"]
    subs = sb["subtitles"]
    worst = []
    with sync_playwright() as p:
        b = launch_browser(p)
        pg = open_renderer(b, sb)
        for i in range(0, len(subs), stride):
            s = subs[i]
            f = int(round(((s["start"] + s["end"]) / 2) * fps))
            pg.evaluate("(t)=>window.renderAt(t)", f / fps)
            ref = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert("L")).astype(np.int16)
            raw = subprocess.check_output([ffmpeg(), "-v", "error", "-i", str(video), "-vf", f"select=eq(n\\,{f})",
                                           "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"])
            vid = np.asarray(Image.open(io.BytesIO(raw)).convert("L")).astype(np.int16)
            band = (slice(930, 1070), slice(200, 1720))
            d = np.abs(ref[band] - vid[band])
            worst.append((float((d > 40).mean()), i, f, s["lines"]))
        cd = []
        for si, sc in enumerate(sb["scenes"]):
            for c in sc["cues"]:
                if c.get("silent"):
                    f = int(round((c["start"] + 2) * fps))
                    raw = subprocess.check_output([ffmpeg(), "-v", "error", "-i", str(video), "-vf",
                                                   f"select=eq(n\\,{f}),crop=1520:140:200:930", "-frames:v", "1",
                                                   "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
                    arr = np.frombuffer(raw, np.uint8).reshape(140, 1520, 3).astype(int)
                    yellow = ((arr[:, :, 0] > 180) & (arr[:, :, 1] > 150) & (arr[:, :, 2] < 120)).sum()
                    cd.append((si, f, int(yellow)))
        b.close()
    worst.sort(reverse=True)
    print(f"  checked {len(worst)} subtitle frames, max subtitle-band mismatch fraction {worst[0][0]:.5f}")
    for w in worst[:5]:
        print("   ", round(w[0], 5), w[1], w[2], w[3])
    print("  countdown frames (scene, frame, yellow subtitle pixels; should be 0):", cd)
    return worst[0][0]


def transcribe_compare(video: Path, model="small.en"):
    """Transcribe the final audio with faster-whisper and compare with the subtitle text."""
    import difflib
    import numpy as np
    from faster_whisper import WhisperModel
    raw = subprocess.check_output([ffmpeg(), "-v", "error", "-i", str(video), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"])
    audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
    m = WhisperModel(model, device="cpu", compute_type="int8")
    segs, _ = m.transcribe(audio, language="en", word_timestamps=True, beam_size=5, vad_filter=False,
                           condition_on_previous_text=False)
    words = []
    for s in segs:
        for w in s.words:
            words.append({"w": w.word.strip(), "s": w.start, "e": w.end})
    QC_OUT.mkdir(parents=True, exist_ok=True)
    (QC_OUT / "final_transcript.json").write_text(json.dumps(words, indent=1), encoding="utf-8")
    heard = re.findall(r"[a-z0-9]+", " ".join(w["w"] for w in words).lower())
    sb = load_json(active_project()["storyboard"])
    said = re.findall(r"[a-z0-9]+", " ".join(s["text"] for s in sb["subtitles"]).lower())
    sm = difflib.SequenceMatcher(None, said, heard, autojunk=False)
    print(f"  transcript words {len(heard)}, subtitle words {len(said)}, similarity {sm.ratio():.4f}")
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag != "equal":
            print(f"   {tag}: subtitles '{' '.join(said[i1:i2])}' | heard '{' '.join(heard[j1:j2])}'")
    return sm.ratio()
