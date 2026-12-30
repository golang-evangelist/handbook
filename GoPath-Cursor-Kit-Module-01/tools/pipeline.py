"""GoPath module pipeline helpers: narration, timeline, verbatim subtitles, chapters.

Ported from the tested 01.04 kit (reference-01.04/gopath_kit/audio.py) and generalised to the
16 segments of module 01. Every cue is synthesized on its own and cached by a hash of
voice + rate + text, so an interrupted run resumes where it stopped and identical sentences
are synthesized only once.

All paths are relative to the kit folder (the folder that contains module.py).
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
import wave
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
PLAN = KIT / "plan"
BUILD = KIT / "build"
CACHE = BUILD / "speech_cache"
AUDIO = BUILD / "audio"
VIDEO = BUILD / "video"
OUTPUT = KIT / "output"

FPS = 24
SR = 48000
SPF = SR // FPS
TEMPO = 0.90
LOUDNORM = "loudnorm=I=-14:TP=-2.5:LRA=11"   # TP -2.5 leaves headroom so the AAC stays <= -1.5 dBTP
AUDIO_BITRATE = "112k"
CRF_DEFAULT = 18
PRESET = "slow"
FINAL_NAME = "GoPath - Basic - Module.01.mp4"


# ------------------------------------------------------------------ basics
def find_tool(name: str) -> str:
    env = os.environ.get(name.upper() + "_BINARY") or os.environ.get("FFMPEG_BINARY" if name == "ffmpeg" else "FFPROBE_BINARY")
    if env and Path(env).exists():
        return env
    found = shutil.which(name)
    if found:
        return found
    if name == "ffmpeg":
        try:
            import imageio_ffmpeg
            return imageio_ffmpeg.get_ffmpeg_exe()
        except Exception:
            pass
    sys.exit(f"ERROR: '{name}' was not found. Install FFmpeg (it includes ffprobe) and put it on PATH.\n"
             "  Windows: winget install Gyan.FFmpeg   |   macOS: brew install ffmpeg   |   Linux: sudo apt install ffmpeg")


def ffmpeg() -> str:
    return find_tool("ffmpeg")


def ffprobe() -> str:
    return find_tool("ffprobe")


def run(cmd, **kw):
    return subprocess.run([str(c) for c in cmd], check=True, **kw)


def probe_duration(path) -> float:
    out = subprocess.check_output([ffprobe(), "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)])
    return float(out.decode().strip())


def load_json(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))


def save_json(p, data):
    p = Path(p)
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_name(p.name + ".tmp")
    tmp.write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp, p)


def order():
    return load_json(PLAN / "order.json")


def segments():
    return [s["segment"] for s in order()["segments"]]


def spec_of(seg):
    return load_json(PLAN / seg / "script_spec.json")


def pick(segs):
    allsegs = segments()
    if not segs:
        return allsegs
    bad = [s for s in segs if s not in allsegs]
    if bad:
        sys.exit(f"Unknown segment(s): {bad}. Known: {allsegs}")
    return [s for s in allsegs if s in segs]


def fr(t):
    return round(t * FPS)


def sec(f):
    return round(f / FPS, 6)


def cue_key(text, voice, rate):
    return hashlib.sha1(f"{voice}|{rate}|{text.strip()}".encode("utf-8")).hexdigest()[:16]


def spoken_cues(spec):
    for sc in spec["scenes"]:
        for c in sc["cues"]:
            if not c.get("silent"):
                yield sc, c


# ------------------------------------------------------------------ speech synthesis
async def _synth_once(text, voice, rate):
    import edge_tts
    comm = edge_tts.Communicate(text.strip(), voice, rate=rate, boundary="WordBoundary")
    audio = b""
    words = []
    async for ch in comm.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            words.append({"offset": ch["offset"] / 1e7, "duration": ch["duration"] / 1e7, "text": ch["text"]})
    if len(audio) < 500 or not words:
        raise RuntimeError("empty audio from edge-tts")
    return audio, words


class Throttle(Exception):
    pass


async def synth(text, voice, rate, tries=8):
    """One cue, with retries and growing waits. Throttling errors (429/403/503) wait longer."""
    last = None
    for attempt in range(tries):
        try:
            return await asyncio.wait_for(_synth_once(text, voice, rate), timeout=60)
        except Exception as e:  # network, service or timeout
            last = e
            msg = f"{type(e).__name__}: {e}"
            throttled = any(k in msg for k in ("429", "403", "503", "Too Many", "throttl"))
            wait = min(120, (15 if throttled else 3) * (2 ** attempt))
            if attempt < tries - 1:
                print(f"    [retry {attempt + 1}/{tries - 1}] {msg[:120]} -> waiting {wait}s", flush=True)
                await asyncio.sleep(wait)
    raise RuntimeError(f"edge-tts failed for {text[:60]!r}: {last}")


def cached(text, voice, rate) -> bool:
    k = cue_key(text, voice, rate)
    mp3, wj = CACHE / f"{k}.mp3", CACHE / f"{k}.words.json"
    return mp3.exists() and mp3.stat().st_size > 500 and wj.exists()


def store(text, voice, rate, audio, words):
    CACHE.mkdir(parents=True, exist_ok=True)
    k = cue_key(text, voice, rate)
    (CACHE / f"{k}.words.json.tmp").write_text(json.dumps(words), encoding="utf-8")
    os.replace(CACHE / f"{k}.words.json.tmp", CACHE / f"{k}.words.json")
    (CACHE / f"{k}.mp3.tmp").write_bytes(audio)
    os.replace(CACHE / f"{k}.mp3.tmp", CACHE / f"{k}.mp3")


def _norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def _pcm24(b):
    return subprocess.run([ffmpeg(), "-v", "error", "-i", "pipe:0", "-f", "s16le", "-ac", "1", "-ar", "24000", "-"],
                          input=b, capture_output=True, check=True).stdout


def _wav_to_mp3(data, sr=24000):
    import io
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(data)
    return subprocess.run([ffmpeg(), "-v", "error", "-i", "pipe:0", "-c:a", "libmp3lame", "-b:a", "96k", "-f", "mp3", "pipe:1"],
                          input=buf.getvalue(), capture_output=True, check=True).stdout


async def _batch(batch, voice, rate):
    """Several cues in one request (fewer requests = less throttling), split back into per-cue clips.
    Returns the list of cues that could not be split safely (they are then synthesized one by one)."""
    audio, ws = await synth("\n".join(batch), voice, rate)
    data = _pcm24(audio)
    groups, j = [], 0
    for t in batch:
        target = len(_norm(t))
        acc, g = 0, []
        while j < len(ws) and acc < target:
            g.append(ws[j])
            acc += len(_norm(ws[j]["text"]))
            j += 1
        if acc != target or not g:
            return list(batch)
        groups.append(g)
    sr = 24000
    for i, (t, g) in enumerate(zip(batch, groups)):
        s0 = g[0]["offset"]
        e0 = g[-1]["offset"] + g[-1]["duration"]
        st = max(0.0, s0 - 0.1)
        nxt = groups[i + 1][0]["offset"] if i + 1 < len(groups) else len(data) / 2 / sr
        en = min(nxt, e0 + 0.41)
        piece = data[int(st * sr) * 2:int(en * sr) * 2]
        piece = piece.ljust(int((e0 + 0.41 - st) * sr) * 2, b"\0")
        store(t, voice, rate, _wav_to_mp3(piece), [dict(w, offset=round(w["offset"] - st, 4)) for w in g])
    return []


async def synthesize(items, voice, rate, workers=2, batch_size=10, pause=0.4):
    """items: list of cue texts not yet cached. Batches first, then single cues. Returns failed texts."""
    failed = []
    left = list(items)
    if batch_size > 1 and len(items) > 3:
        batches = [items[i:i + batch_size] for i in range(0, len(items), batch_size)]
        left = []
        for n, b in enumerate(batches, 1):
            try:
                rest = await _batch(b, voice, rate)
            except Exception as e:
                print(f"  batch {n} failed: {e}", flush=True)
                rest = list(b)
            left.extend(rest)
            print(f"  batch {n}/{len(batches)}: {len(b) - len(rest)} cues stored", flush=True)
            await asyncio.sleep(pause)
    sem = asyncio.Semaphore(max(1, workers))
    done = [0]

    async def one(t):
        async with sem:
            try:
                a, w = await synth(t, voice, rate)
                store(t, voice, rate, a, w)
            except Exception as e:
                failed.append(t)
                print(f"  FAILED: {t[:70]!r}: {e}", flush=True)
            done[0] += 1
            if done[0] % 25 == 0:
                print(f"  single cues {done[0]}/{len(left)}", flush=True)
            await asyncio.sleep(pause)

    await asyncio.gather(*[one(t) for t in left])
    return failed


def speech(segs=None, limit=None, workers=2, batch_size=10):
    todo, seen = [], set()
    total = 0
    for seg in pick(segs):
        spec = spec_of(seg)
        v, r = spec["voice"], spec["rate"]
        for _, c in spoken_cues(spec):
            k = cue_key(c["text"], v, r)
            if k in seen:
                continue
            seen.add(k)
            total += 1
            if not cached(c["text"], v, r):
                todo.append(c["text"])
    if limit is not None:
        todo = todo[:limit]
    print(f"Spoken cues (unique): {total}; cached: {total - len([t for t in todo]) if limit is None else 'n/a'}; to synthesize now: {len(todo)}", flush=True)
    if not todo:
        print("SPEECH: nothing to do (all cached).")
        return 0
    spec = spec_of(segments()[0])
    failed = asyncio.run(synthesize(todo, spec["voice"], spec["rate"], workers, batch_size))
    missing = [t for t in todo if not cached(t, spec["voice"], spec["rate"])]
    if missing:
        print(f"SPEECH: {len(missing)} cue(s) still missing. Run the same command again later; finished cues are kept.")
        return 1
    print(f"SPEECH: OK, {len(todo)} cue(s) synthesized.")
    return 0


# ------------------------------------------------------------------ grouping and timeline
def build_groups(spec):
    groups = []
    for sc in spec["scenes"]:
        cur, part = [], 0
        for ci, cue in enumerate(sc["cues"]):
            if cue.get("silent"):
                if cur:
                    groups.append({"gid": f"s{sc['index']}_p{part}", "scene": sc["index"], "cues": cur, "silent": False})
                    part += 1
                    cur = []
                groups.append({"gid": f"s{sc['index']}_silent_{part}", "scene": sc["index"], "cues": [(ci, cue)], "silent": True})
                part += 1
            else:
                cur.append((ci, cue))
        if cur:
            groups.append({"gid": f"s{sc['index']}_p{part}", "scene": sc["index"], "cues": cur, "silent": False})
    return groups


def pcm(path, tempo=None):
    cmd = [ffmpeg(), "-v", "error", "-i", str(path)]
    if tempo:
        cmd += ["-af", f"atempo={tempo}"]
    cmd += ["-ar", str(SR), "-ac", "1", "-f", "s16le", "-"]
    return subprocess.check_output(cmd)


def write_wav(p, data, ch=1):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(p), "wb") as w:
        w.setnchannels(ch)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)


def resolve_group(g, voice, rate, tmpdir):
    parts, bounds, pieces, off = [], [], [], 0.0
    for _, c in g["cues"]:
        k = cue_key(c["text"], voice, rate)
        mp3 = CACHE / f"{k}.mp3"
        if not cached(c["text"], voice, rate):
            raise FileNotFoundError(f"speech missing for cue {c.get('id')}: {c['text'][:60]!r} (run: python module.py speech)")
        d = pcm(mp3)
        dur = len(d) / 2 / SR
        bounds.append({"offset": off, "duration": dur, "text": c["text"]})
        ws = []
        for w in load_json(CACHE / f"{k}.words.json"):
            toks = w["text"].split() or [w["text"]]
            tot = sum(len(t) for t in toks)
            o = w["offset"]
            for t in toks:
                dd = w["duration"] * len(t) / tot
                ws.append({"offset": o, "duration": dd, "text": t})
                o += dd
        pieces.append((off, ws))
        parts.append(d)
        off += dur
    tmp = Path(tmpdir) / "_g.wav"
    write_wav(tmp, b"".join(parts))
    data = pcm(tmp, TEMPO)
    tmp.unlink()
    return {"bounds": bounds, "pieces": pieces, "raw": off / TEMPO, "data": data}


def norm_words(s):
    return re.findall(r"[a-z0-9]+", s.lower())


def map_cues_to_bounds(cues, bounds, total_dur):
    b_idx, mapped = 0, []
    for ci, cue in enumerate(cues):
        target_words = len(norm_words(cue["text"]))
        start_b = b_idx
        acc_words = 0
        while b_idx < len(bounds):
            acc_words += len(norm_words(bounds[b_idx]["text"]))
            b_idx += 1
            rem_cues = len(cues) - 1 - ci
            if acc_words >= target_words - 1 or (len(bounds) - b_idx) <= rem_cues:
                break
        if ci == len(cues) - 1:
            b_idx = len(bounds)
        if start_b < b_idx:
            st = bounds[start_b]["offset"]
            en = bounds[b_idx - 1]["offset"] + bounds[b_idx - 1]["duration"]
        else:
            st = mapped[-1][1] if mapped else 0.0
            en = total_dur
        mapped.append((st, min(en, total_dur)))
    out = []
    for i, (st, en) in enumerate(mapped):
        if i == 0:
            st = 0.0
        else:
            st = max(out[-1][1], st - 0.08)
        if i == len(mapped) - 1:
            en = total_dur
        out.append((st, max(en, st + 0.25)))
    return out


def fmt_srt_time(s):
    ms = int(round(s * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s_, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s_:02d},{ms:03d}"


def fmt_hms(s):
    s = int(round(s))
    return f"{s // 3600}:{s % 3600 // 60:02d}:{s % 60:02d}"


# ------------------------------------------------------------------ subtitles (same algorithm as the 01.04 kit)
MAXLINE = 46
MAXCHUNK = 2 * MAXLINE


def split_clauses(text):
    return [p for p in re.split(r'(?<=[,.;:?!])\s+|(?<=\s—)\s+', text) if p]


def wrap2(text):
    if len(text) <= MAXLINE:
        return [text]
    words = text.split(' ')
    best = None
    for i in range(1, len(words)):
        l1 = ' '.join(words[:i])
        l2 = ' '.join(words[i:])
        if len(l1) <= MAXLINE and len(l2) <= MAXLINE:
            bonus = -8 if re.search(r'[,.;:?!—]$', l1) else 0
            score = abs(len(l1) - len(l2)) + bonus
            if best is None or score < best[0]:
                best = (score, l1, l2)
    return None if best is None else [best[1], best[2]]


def chunk_cue(text):
    clauses = split_clauses(text)
    chunks, cur = [], ""
    for cl in clauses:
        cand = cl if not cur else cur + " " + cl
        if len(cand) <= MAXCHUNK and wrap2(cand) is not None:
            cur = cand
        else:
            if cur:
                chunks.append(cur)
            cur = cl
    if cur:
        chunks.append(cur)
    out = []
    for ch in chunks:
        if wrap2(ch) is not None:
            out.append(ch)
            continue
        words, cur = ch.split(' '), ""
        for w in words:
            cand = w if not cur else cur + " " + w
            if wrap2(cand) is None and cur:
                out.append(cur)
                cur = w
            else:
                cur = cand
        if cur:
            out.append(cur)
    fixed = []
    for ch in out:
        if fixed and len(ch.split(" ")) <= 4:
            prev, moved = fixed[-1].split(" "), []
            while len(" ".join(moved + [ch]).split(" ")) < 5 and len(prev) > 4:
                moved.insert(0, prev.pop())
            cand_prev, cand_cur = " ".join(prev), " ".join(moved + [ch])
            if moved and wrap2(cand_prev) is not None and wrap2(cand_cur) is not None:
                fixed[-1], ch = cand_prev, cand_cur
        fixed.append(ch)
    return fixed


def normw(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def build_subtitles(sb, timeline, resolved):
    words = []
    for g in timeline:
        if g["silent"]:
            continue
        for off, ws in resolved[g["gid"]]["pieces"]:
            for w in ws:
                words.append({"text": w["text"], "start": g["start"] + (off + w["offset"]) / TEMPO,
                              "end": g["start"] + (off + w["offset"] + w["duration"]) / TEMPO})
    cues = [(sc["index"], ci, c) for sc in sb["scenes"] for ci, c in enumerate(sc["cues"])]
    all_sw = []
    for si, ci, c in cues:
        if c.get("silent"):
            continue
        for m in re.finditer(r"\S+", c["text"]):
            all_sw.append({"w": m.group(0), "scene": si, "cue": ci})
    bi, problems = 0, []
    for sw in all_sw:
        target = normw(sw["w"])
        if target == "":
            sw["start"] = None
            continue
        acc, start, end, used = "", None, None, []
        j = bi
        while j < len(words) and len(acc) < len(target):
            if start is None:
                start = words[j]["start"]
            end = words[j]["end"]
            acc += normw(words[j]["text"])
            used.append(words[j]["text"])
            j += 1
            if acc == target:
                break
        if acc != target:
            problems.append(("mismatch", sw["scene"], sw["cue"], sw["w"], used))
            found = next((k for k in range(bi, min(len(words), bi + 6)) if normw(words[k]["text"]) == target), None)
            if found is not None:
                sw["start"], sw["end"] = words[found]["start"], words[found]["end"]
                bi = found + 1
                continue
            sw["start"] = None
            continue
        sw["start"], sw["end"] = start, end
        bi = j
    subs = []
    for si, ci, c in cues:
        if c.get("silent"):
            continue
        sws = [w for w in all_sw if w["scene"] == si and w["cue"] == ci]
        chunks = chunk_cue(c["text"])
        if " ".join(chunks) != c["text"]:
            raise RuntimeError(f"subtitle chunking changed the text: {c['text']!r}")
        k = 0
        for ch in chunks:
            n = len(ch.split(" "))
            part = sws[k:k + n]
            k += n
            timed = [p for p in part if p.get("start") is not None] or [{"start": c["start"], "end": c["end"]}]
            subs.append({"scene": si, "cue": ci, "text": ch, "lines": wrap2(ch),
                         "word_start": timed[0]["start"], "word_end": timed[-1]["end"]})
    silent = [(c["start"], c["end"]) for _, _, c in cues if c.get("silent")]
    for i, s in enumerate(subs):
        st = s["word_start"] - 0.04
        if i > 0:
            st = max(st, subs[i - 1]["word_end"])
        s["start"] = round(min(st, s["word_start"]), 3)
    for i, s in enumerate(subs):
        en = s["word_end"] + 0.30
        if i + 1 < len(subs):
            nxt = subs[i + 1]["start"]
            en = nxt if nxt - s["word_end"] < 1.2 else min(en, nxt)
        for a, b in silent:
            if s["word_end"] <= a and en > a - 0.05:
                en = a - 0.05
        en = max(en, s["word_end"] + 0.02)
        if i + 1 < len(subs):
            en = min(en, subs[i + 1]["start"])
        s["end"] = round(en, 3)
    for sc in sb["scenes"]:
        for c in sc["cues"]:
            c["subtitle"] = "" if c.get("silent") else c["text"]
    sb["subtitles"] = [{"start": s["start"], "end": s["end"], "lines": s["lines"], "text": s["text"]} for s in subs]
    return subs, problems


def write_srt(path, subs, offset=0.0):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as fh:
        for i, s in enumerate(subs, 1):
            fh.write(f"{i}\n{fmt_srt_time(s['start'] + offset)} --> {fmt_srt_time(s['end'] + offset)}\n" + "\n".join(s["lines"]) + "\n\n")


# ------------------------------------------------------------------ per-segment timeline
def build_segment(seg):
    spec = spec_of(seg)
    v, r = spec["voice"], spec["rate"]
    out = AUDIO / seg
    out.mkdir(parents=True, exist_ok=True)
    groups = build_groups(spec)
    cur = fr(0.5)
    buf = bytearray(cur * SPF * 2)
    resolved, started, allw = {}, set(), []
    words = 0
    timeline = []

    def sil(f):
        nonlocal cur
        buf.extend(bytes(f * SPF * 2))
        cur += f

    for gi, g in enumerate(groups):
        sc = spec["scenes"][g["scene"]]
        if g["scene"] not in started:
            sc["start"] = sec(cur) if g["scene"] > 0 else 0.0
            started.add(g["scene"])
        if g["silent"]:
            c = g["cues"][0][1]
            f = fr(c["duration"])
            c.update(start=sec(cur), duration=sec(f), end=sec(cur + f))
            g["start"] = sec(cur)
            sil(f)
            sil(fr(0.2))
        else:
            cues = [c for _, c in g["cues"]]
            res = resolve_group(g, v, r, out)
            resolved[g["gid"]] = res
            f = fr(res["raw"])
            n = f * SPF * 2
            buf.extend(res["data"][:n].ljust(n, b"\0"))
            g["start"], g["dur"] = sec(cur), sec(f)
            scaled = [dict(offset=b["offset"] / TEMPO, duration=b["duration"] / TEMPO, text=b["text"]) for b in res["bounds"]]
            spans = map_cues_to_bounds(cues, scaled, sec(f))
            for c, (a, b) in zip(cues, spans):
                c["start"], c["end"] = sec(cur + fr(a)), sec(cur + fr(b))
                c["duration"] = round(c["end"] - c["start"], 4)
                words += len(c["text"].split())
            for off, ws in res["pieces"]:
                for w in ws:
                    allw.append({"scene": sc["id"], "w": w["text"],
                                 "start": round(g["start"] + (off + w["offset"]) / TEMPO, 3),
                                 "end": round(g["start"] + (off + w["offset"] + w["duration"]) / TEMPO, 3)})
            cur += f
            last = gi == len(groups) - 1
            if not last and groups[gi + 1]["silent"] and groups[gi + 1]["scene"] == g["scene"]:
                sil(fr(.25))
            elif last:
                sil(fr(1.5))
            elif groups[gi + 1]["scene"] != g["scene"]:
                sil(fr(1.6 if g["scene"] == 0 else 1.4))
            else:
                sil(fr(.35))
        if gi == len(groups) - 1 or groups[gi + 1]["scene"] != g["scene"]:
            sc["end"] = sec(cur)
        timeline.append(g)
    spec.update(totalDuration=sec(cur), totalFrames=cur, totalWords=words,
                wpm=round(words / (cur / FPS / 60), 1), hasVoiceover=True)
    subs, problems = build_subtitles(spec, timeline, resolved)
    write_wav(out / "master.wav", bytes(buf))
    save_json(out / "words.json", allw)
    write_srt(out / "subtitles.srt", spec["subtitles"])
    save_json(out / "storyboard.json", spec)
    flag = "" if not problems else f"  subtitle alignment problems: {len(problems)}"
    print(f"{seg:10} {cur / FPS:8.1f}s {cur / FPS / 60:6.2f}m {spec['wpm']:6} wpm  {len(subs)} subtitle chunks{flag}", flush=True)
    return spec, problems


def chapter_title(seginfo, sc):
    seg, lesson, title = seginfo["segment"], seginfo["lesson"], sc["title"]
    if seg.endswith("-core"):
        return f"{lesson} · {title}"
    if seg.endswith("-deep") and seg != "10-deep":
        return f"Deep dive {lesson} · {title}" if lesson != "01" else f"Deep dive · {title}"
    return title


def timeline(segs=None):
    todo = pick(segs)
    allprobs = 0
    for seg in todo:
        _, p = build_segment(seg)
        allprobs += len(p)
    missing = [s for s in segments() if not (AUDIO / s / "storyboard.json").exists()]
    if missing:
        print(f"TIMELINE: segments still missing: {missing}. Module files are written when all 16 exist.")
        return 0
    return assemble_module(allprobs)


def assemble_module(allprobs=0):
    od = order()
    infos = {s["segment"]: s for s in od["segments"]}
    buf = bytearray()
    subs_all, words_all, chapters = [], [], []
    measured, start_f = [], 0
    for seg in segments():
        sb = load_json(AUDIO / seg / "storyboard.json")
        with wave.open(str(AUDIO / seg / "master.wav"), "rb") as w:
            data = w.readframes(w.getnframes())
        frames = sb["totalFrames"]
        if len(data) != frames * SPF * 2:
            raise RuntimeError(f"{seg}: audio length {len(data) // (SPF * 2)} frames != storyboard {frames}")
        buf.extend(data)
        off = start_f / FPS
        for s in sb["subtitles"]:
            subs_all.append(dict(s, start=round(s["start"] + off, 3), end=round(s["end"] + off, 3)))
        for w in load_json(AUDIO / seg / "words.json"):
            words_all.append(dict(w, start=round(w["start"] + off, 3), end=round(w["end"] + off, 3)))
        for sc in sb["scenes"]:
            chapters.append({"start": round(off + sc["start"], 3), "end": round(off + sc["end"], 3),
                             "title": chapter_title(infos[seg], sc), "scene": sc["id"]})
        measured.append({"segment": seg, "part": infos[seg]["part"], "start": round(off, 6),
                         "duration": sb["totalDuration"], "frames": frames})
        start_f += frames
    write_wav(BUILD / "module_master.wav", bytes(buf))
    normalize_voiceover(BUILD / "module_master.wav", BUILD / "voiceover.m4a")
    write_srt(BUILD / "module.srt", subs_all)
    save_json(BUILD / "module_words.json", words_all)
    total = start_f / FPS
    core = sum(m["duration"] for m in measured if m["part"] == "core")
    deep = total - core
    lines = [f"{fmt_hms(c['start'])} {c['title']}" for c in chapters]
    (BUILD / "chapters.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    meta = [";FFMETADATA1", "title=GoPath - Basic - Module.01", "artist=@go_evangelist"]
    for c in chapters:
        meta += ["", "[CHAPTER]", "TIMEBASE=1/1000", f"START={int(round(c['start'] * 1000))}",
                 f"END={int(round(c['end'] * 1000))}", f"title={c['title']}"]
    (BUILD / "ffmetadata.txt").write_text("\n".join(meta) + "\n", encoding="utf-8")
    save_json(BUILD / "module_timeline.json", {"fps": FPS, "totalDuration": round(total, 6), "totalFrames": start_f,
                                               "coreDuration": round(core, 6), "deepDuration": round(deep, 6),
                                               "segments": measured, "chapters": chapters})
    print(f"MODULE: total {fmt_hms(total)} ({total:.1f}s, {start_f} frames), core {fmt_hms(core)}, deep dive {fmt_hms(deep)}, "
          f"{len(subs_all)} subtitle chunks, {len(chapters)} chapters")
    ref = od
    print(f"Reference (plan/TIMELINE.md): total {fmt_hms(ref['totalDuration'])}, core {fmt_hms(ref['coreDuration'])}, "
          f"deep dive {fmt_hms(ref['deepDuration'])}. Small differences are normal (speech service varies slightly).")
    if not (58 * 60 <= core <= 61 * 60 and 14 * 60 <= deep <= 16 * 60):
        print("WARNING: core should be about 58-61 min and the deep dive about 14-16 min.")
    return 1 if allprobs else 0


def measure_loudness(path):
    p = subprocess.run([ffmpeg(), "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    summary = p.stderr[p.stderr.rfind("Summary:"):]
    i = re.search(r"I:\s+(-?[\d.]+) LUFS", summary)
    tp = re.search(r"Peak:\s+(-?[\d.inf]+) dBFS", summary)
    lufs = float(i.group(1)) if i else None
    peak = float(tp.group(1)) if tp and "inf" not in tp.group(1) else None
    return lufs, peak


def normalize_voiceover(src, dst, target=-14.0, tol=0.5, peak_limit=-1.5):
    """Fixed gain (from the measured loudness) + 4x oversampled limiter, then AAC.
    loudnorm alone stopped near -15.4 LUFS on this narration because of peaks, so the gain is
    corrected iteratively until the encoded file is within target +/- tol and true peak <= peak_limit."""
    lufs, _ = measure_loudness(src)
    gain = target - lufs
    for attempt in range(5):
        af = f"volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.708:level=disabled,aresample=48000"
        run([ffmpeg(), "-y", "-v", "error", "-i", src, "-af", af, "-ar", "48000", "-ac", "1",
             "-c:a", "aac", "-b:a", AUDIO_BITRATE, dst])
        out_i, out_tp = measure_loudness(dst)
        print(f"  loudness pass {attempt + 1}: gain {gain:+.2f} dB -> {out_i} LUFS, true peak {out_tp} dBTP", flush=True)
        if out_i is not None and abs(out_i - target) <= tol and (out_tp is None or out_tp <= peak_limit):
            return out_i, out_tp
        if out_i is None:
            break
        gain += target - out_i
    print("  WARNING: loudness target not reached; check the final file.")
    return out_i, out_tp


# ------------------------------------------------------------------ joining rendered segments and final encode
COLOR_VF = "scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p"
COLOR_ARGS = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
              "-profile:v", "high", "-level:v", "5.1",
              "-x264-params", "colorprim=bt709:transfer=bt709:colormatrix=bt709"]


def probe_video(path):
    info = json.loads(subprocess.check_output([ffprobe(), "-v", "error", "-show_streams", "-show_format", "-show_chapters",
                                               "-of", "json", str(path)]))
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    return info, v


def segment_frames(path):
    out = subprocess.check_output([ffprobe(), "-v", "error", "-select_streams", "v:0", "-count_frames",
                                   "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", str(path)])
    return int(out.decode().strip())


def check_segments(video_dir=None):
    video_dir = Path(video_dir) if video_dir else VIDEO
    ok = True
    for seg in segments():
        sb_path = AUDIO / seg / "storyboard.json"
        p = video_dir / f"{seg}.mp4"
        if not sb_path.exists():
            print(f"  {seg}: storyboard missing (run timeline)")
            ok = False
            continue
        want = load_json(sb_path)["totalFrames"]
        if not p.exists():
            print(f"  {seg}: {p.name} missing (expected {want} frames)")
            ok = False
            continue
        _, v = probe_video(p)
        got = segment_frames(p)
        probs = []
        if got != want:
            probs.append(f"frames {got} != {want}")
        if (v["width"], v["height"]) != (2560, 1440):
            probs.append(f"size {v['width']}x{v['height']}")
        num, den = (int(x) for x in v["r_frame_rate"].split("/"))
        if abs(num / den - FPS) > 1e-6:
            probs.append(f"fps {v['r_frame_rate']}")
        print(f"  {seg}: {got} frames, {v['width']}x{v['height']}, {v['pix_fmt']} -> {'OK' if not probs else 'PROBLEM: ' + ', '.join(probs)}")
        ok = ok and not probs
    return ok


def _concat_line(p: Path) -> str:
    return "file '" + str(Path(p).resolve()).replace("\\", "/").replace("'", "'\\''") + "'\n"


def finish(video_dir=None, out=None, crf=CRF_DEFAULT, preset=PRESET):
    """Join build/video/<segment>.mp4 in plan order, add the normalized voiceover and chapters, encode the final MP4."""
    video_dir = Path(video_dir) if video_dir else VIDEO
    if not (BUILD / "module_timeline.json").exists():
        sys.exit("ERROR: build/module_timeline.json missing. Run: python module.py timeline")
    if not check_segments(video_dir):
        sys.exit("ERROR: segment videos are missing or do not match the storyboards (see above).")
    tl = load_json(BUILD / "module_timeline.json")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    out = Path(out) if out else OUTPUT / FINAL_NAME
    lst = BUILD / "segments.txt"
    lst.write_text("".join(_concat_line(video_dir / f"{s}.mp4") for s in segments()), encoding="utf-8")
    infos = [probe_video(video_dir / f"{s}.mp4")[1] for s in segments()]
    already = all(v["pix_fmt"] == "yuv420p" and v.get("color_range") == "tv" and v.get("color_space") == "bt709" for v in infos)
    cmd = [ffmpeg(), "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst,
           "-i", BUILD / "voiceover.m4a", "-i", BUILD / "ffmetadata.txt",
           "-map", "0:v:0", "-map", "1:a:0", "-map_metadata", "2", "-map_chapters", "2"]
    if already:
        print("Segment videos are already limited-range bt709 yuv420p: copying the video stream and writing bt709 colour tags.")
        cmd += ["-c:v", "copy", "-bsf:v", "h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1"] + COLOR_ARGS[:8]
    else:
        print(f"Re-encoding video to limited-range bt709 yuv420p (CRF {crf}, preset {preset}).")
        cmd += ["-vf", COLOR_VF] + COLOR_ARGS + ["-c:v", "libx264", "-crf", str(crf), "-preset", preset,
               "-profile:v", "high", "-level:v", "5.1"]
    cmd += ["-c:a", "copy", "-movflags", "+faststart", "-t", f"{tl['totalDuration']:.6f}", out]
    run(cmd)
    print(f"FINAL: {out} ({out.stat().st_size} bytes)")
    return out


# ------------------------------------------------------------------ checks
def parse_srt(path):
    blocks = re.split(r"\n\s*\n", Path(path).read_text(encoding="utf-8").strip())
    entries = []
    for b in blocks:
        ls = b.strip().splitlines()
        if len(ls) >= 3 and "-->" in ls[1]:
            entries.append(" ".join(x.strip() for x in ls[2:]))
    return entries


def check_plan():
    """Plan consistency: cue text == subtitle text, ids, order, no leftover wording."""
    ok = True
    n = 0
    for seg in segments():
        spec = spec_of(seg)
        for sc in spec["scenes"]:
            for c in sc["cues"]:
                n += 1
                if not c.get("silent") and c.get("subtitle", c["text"]) != c["text"]:
                    print(f"  subtitle differs from speech: {c.get('id')}")
                    ok = False
    sp = json.dumps(load_json(PLAN / "scene_plan.json"), ensure_ascii=False)
    for f in [PLAN / "SCENE_PLAN.md", PLAN / "scene_plan.json"] + [PLAN / s / "script_spec.json" for s in segments()]:
        if "first active prediction" in Path(f).read_text(encoding="utf-8"):
            print(f"  old wording 'first active prediction' in {f}")
            ok = False
    ids = set()
    for s in load_json(PLAN / "scene_plan.json"):
        for sc in s["scenes"]:
            for c in sc["cues"]:
                ids.add(c["id"])
    print(f"  plan: {len(segments())} segments, {n} cues in script specs, {len(ids)} cue ids in scene_plan.json")
    print("CHECK-PLAN:", "OK" if ok else "PROBLEMS")
    return ok


def check(video=None, transcribe=False):
    video = Path(video) if video else OUTPUT / FINAL_NAME
    if not video.exists():
        sys.exit(f"ERROR: {video} not found")
    info, v = probe_video(video)
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), {})
    res = {"video_codec": v["codec_name"], "size": f"{v['width']}x{v['height']}", "pix_fmt": v["pix_fmt"],
           "color_range": v.get("color_range"), "color_space": v.get("color_space"),
           "color_primaries": v.get("color_primaries"), "color_transfer": v.get("color_transfer"),
           "fps": v["r_frame_rate"], "frames": segment_frames(video), "profile": v.get("profile"),
           "level": v.get("level"), "audio_codec": a.get("codec_name"),
           "audio_sample_rate": a.get("sample_rate"), "chapters": len(info.get("chapters", [])),
           "duration": float(info["format"]["duration"]), "file_bytes": video.stat().st_size}
    expect = {"video_codec": "h264", "size": "2560x1440", "pix_fmt": "yuv420p", "color_range": "tv",
              "color_space": "bt709", "color_primaries": "bt709", "color_transfer": "bt709", "fps": "24/1", "audio_codec": "aac"}
    problems = [f"{k}={res[k]} (expected {e})" for k, e in expect.items() if res[k] != e]
    if v.get("profile") != "High":
        problems.append(f"profile={v.get('profile')} (expected High)")
    if int(v.get("level") or 0) != 51:
        problems.append(f"level={v.get('level')} (expected 51)")
    for k, val in res.items():
        print(f"  {k}: {val}")
    if (BUILD / "module_timeline.json").exists():
        tl = load_json(BUILD / "module_timeline.json")
        if res["frames"] != tl["totalFrames"]:
            problems.append(f"frames {res['frames']} != timeline {tl['totalFrames']}")
        if res["chapters"] != len(tl["chapters"]):
            problems.append(f"chapters {res['chapters']} != {len(tl['chapters'])}")
    bad_titles = [c["tags"].get("title", "") for c in info.get("chapters", [])
                  if re.search(r"\[|\]|LESSON DIVIDER|MENTAL MODEL|HOW IT WORKS|VITAL FEW", c["tags"].get("title", ""))]
    if bad_titles:
        problems.append(f"chapter titles with internal tags: {bad_titles[:5]}")
    p = subprocess.run([ffmpeg(), "-hide_banner", "-nostats", "-i", str(video), "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    summary = p.stderr[p.stderr.rfind("Summary:"):]
    i = re.search(r"I:\s+(-?[\d.]+) LUFS", summary)
    tp = re.search(r"Peak:\s+(-?[\d.inf]+) dBFS", summary)
    lufs = float(i.group(1)) if i else None
    peak = float(tp.group(1)) if tp and "inf" not in tp.group(1) else None
    print(f"  integrated loudness: {lufs} LUFS (target -14 +/-1), true peak: {peak} dBTP (limit -1.5)")
    if lufs is None or abs(lufs + 14.0) > 1.0:
        problems.append(f"loudness {lufs} LUFS")
    if peak is not None and peak > -1.5:
        problems.append(f"true peak {peak} dBTP")
    srt = BUILD / "module.srt"
    if srt.exists() and (BUILD / "module_timeline.json").exists():
        spoken = []
        for seg in segments():
            sb = load_json(AUDIO / seg / "storyboard.json")
            spoken += [c["text"] for sc in sb["scenes"] for c in sc["cues"] if not c.get("silent")]
        a_txt = " ".join(" ".join(spoken).split())
        b_txt = " ".join(" ".join(parse_srt(srt)).split())
        print(f"  module.srt verbatim to narration: {'OK' if a_txt == b_txt else 'MISMATCH'}")
        if a_txt != b_txt:
            problems.append("SRT is not verbatim")
        bad = sorted(set(ch for ch in b_txt if ch.isalpha() and ord(ch) > 0x24F))
        print(f"  non-English letters in subtitles: {bad or 'none'}")
        if bad:
            problems.append(f"non-English letters {bad}")
    if transcribe:
        transcribe_compare(video)
    print("CHECK:", "OK" if not problems else "PROBLEMS: " + "; ".join(problems))
    return not problems


def transcribe_compare(video, model="small.en"):
    """Optional: transcribe the final audio (faster-whisper) and compare with the SRT."""
    import difflib
    import numpy as np
    from faster_whisper import WhisperModel
    raw = subprocess.check_output([ffmpeg(), "-v", "error", "-i", str(video), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"])
    audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
    m = WhisperModel(model, device="cpu", compute_type="int8")
    segs, _ = m.transcribe(audio, language="en", word_timestamps=False, beam_size=5, vad_filter=False, condition_on_previous_text=False)
    heard = re.findall(r"[a-z0-9]+", " ".join(s.text for s in segs).lower())
    said = re.findall(r"[a-z0-9]+", " ".join(parse_srt(BUILD / "module.srt")).lower())
    sm = difflib.SequenceMatcher(None, said, heard, autojunk=False)
    print(f"  transcript words {len(heard)}, subtitle words {len(said)}, similarity {sm.ratio():.4f}")
    shown = 0
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag != "equal" and shown < 60:
            print(f"   {tag}: subtitles '{' '.join(said[i1:i2])}' | heard '{' '.join(heard[j1:j2])}'")
            shown += 1
    return sm.ratio()


def doctor():
    ok = True
    print("Python", sys.version.split()[0])
    for mod in ("edge_tts", "playwright", "numpy", "PIL"):
        try:
            __import__(mod)
            print(f"  {mod}: OK")
        except Exception:
            print(f"  {mod}: missing" + ("" if mod == "edge_tts" else " (needed by the renderer)"))
            ok = ok and mod != "edge_tts"
    for name in ("ffmpeg", "ffprobe"):
        try:
            print(f"  {name}: {find_tool(name)}")
        except SystemExit as e:
            print(e)
            ok = False
    print(f"  plan segments: {len(segments())}")
    n_cached = len(list(CACHE.glob('*.mp3'))) if CACHE.exists() else 0
    print(f"  cached speech clips: {n_cached}")
    print("DOCTOR:", "OK" if ok else "PROBLEMS")
    return ok
