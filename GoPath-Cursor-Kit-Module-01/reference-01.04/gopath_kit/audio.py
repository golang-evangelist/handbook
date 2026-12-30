"""Narration, timeline, subtitles and chapters.

Pipeline (same as the v4 production pipeline):
  1. Each spoken cue group is an MP3 made with edge-tts (voice/rate from script_spec.json).
     Unchanged groups reuse the shipped MP3s in audio_scenes/, so re-rendering never needs speech synthesis.
     Changed or new groups are synthesized per cue with edge-tts (needs internet).
  2. Groups are slowed to 90 % (atempo=0.90), padded to whole frames and joined with silences.
  3. The joined track is loudness-normalized (-14 LUFS) and encoded as 112k AAC -> voiceover.m4a.
  4. Cue start/end times (which drive the animations in renderer.html) are computed exactly as in v4.
  5. Verbatim subtitle chunks are timed from word boundaries of the actual speech.
Outputs go to build/, never over the shipped files.
"""
from __future__ import annotations

import asyncio
import hashlib
import os
import re
import shutil
import subprocess
from pathlib import Path

from .common import (BUILD, CHAPTERS, FFMETADATA, FPS_DEFAULT, KIT, LOUDNORM, AUDIO_BITRATE,
                     SCRIPT_SPEC, SHIPPED_AUDIO_DIR, SRT, STORYBOARD, TEMPO, WORD_TIMINGS,
                     ffmpeg, load_json, probe_duration, run, save_json)

AUDIO_BUILD = BUILD / "audio"
SYNTH_DIR = BUILD / "synth"


# ---------------------------------------------------------------- grouping
def build_groups(spec):
    groups = []
    for sc in spec["scenes"]:
        cur = []
        part = 0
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


def shipped_groups():
    return {g["gid"]: g for g in build_groups(load_json(SCRIPT_SPEC)) if not g["silent"]}


def text_key(cues) -> str:
    return hashlib.sha1("\n".join(c["text"].strip() for _, c in cues).encode("utf-8")).hexdigest()[:12]


# ---------------------------------------------------------------- edge-tts
async def _synth(text, voice, rate, boundary):
    import edge_tts
    backoffs = [1, 2, 3, 5, 8, 10, 12, 15, 20, 25]
    last = None
    for attempt, wait in enumerate(backoffs):
        try:
            comm = edge_tts.Communicate(text.strip(), voice, rate=rate, boundary=boundary)
            audio = b""
            bounds = []

            async def run_stream():
                nonlocal audio
                async for ch in comm.stream():
                    if ch["type"] == "audio":
                        audio += ch["data"]
                    elif ch["type"] == boundary:
                        bounds.append({"offset": ch["offset"] / 1e7, "duration": ch["duration"] / 1e7, "text": ch["text"]})

            await asyncio.wait_for(run_stream(), timeout=40.0)
            if len(audio) > 500 and (bounds or boundary != "WordBoundary"):
                return audio, bounds
            raise RuntimeError("empty audio")
        except Exception as e:
            last = e
            if attempt == len(backoffs) - 1:
                break
            print(f"    [tts retry {attempt + 1}] {type(e).__name__}, waiting {wait}s", flush=True)
            await asyncio.sleep(wait)
    raise RuntimeError(f"edge-tts failed for: {text[:60]!r} ({last})")


def synth_cached(text, voice, rate, boundary, stem: Path):
    """Synthesize one text, caching mp3 + boundaries next to stem. Returns (mp3_path, bounds)."""
    mp3 = stem.with_suffix(".mp3")
    bj = stem.with_suffix(".bounds.json")
    if mp3.exists() and mp3.stat().st_size > 500 and bj.exists():
        return mp3, load_json(bj)
    stem.parent.mkdir(parents=True, exist_ok=True)
    audio, bounds = asyncio.run(_synth(text, voice, rate, boundary))
    mp3.write_bytes(audio)
    save_json(bj, bounds)
    return mp3, bounds


# ---------------------------------------------------------------- sources
def resolve_group(g, voice, rate, allow_tts=True):
    """Return dict with mp3, sentence bounds, word-timing pieces and cue spans source for a spoken group."""
    gid = g["gid"]
    ship = shipped_groups().get(gid)
    same = ship is not None and [c["text"].strip() for _, c in ship["cues"]] == [c["text"].strip() for _, c in g["cues"]]
    if same:
        mp3 = SHIPPED_AUDIO_DIR / f"{gid}.mp3"
        bounds = load_json(SHIPPED_AUDIO_DIR / f"{gid}.bounds.json")
        percue = (SHIPPED_AUDIO_DIR / f"{gid}_c0.mp3").exists()
        pieces = []
        off = 0.0
        if percue:
            for ci in range(len(g["cues"])):
                pieces.append((off, load_json(WORD_TIMINGS / f"{gid}_c{ci}.words.json")))
                off += probe_duration(SHIPPED_AUDIO_DIR / f"{gid}_c{ci}.mp3")
        else:
            pieces.append((0.0, load_json(WORD_TIMINGS / f"{gid}.words.json")))
        return {"mp3": mp3, "bounds": bounds, "pieces": pieces, "origin": "shipped"}

    if not allow_tts:
        raise RuntimeError(f"group {gid} changed but speech synthesis is disabled")
    key = text_key(g["cues"])
    cue_mp3s, bounds, pieces = [], [], []
    off = 0.0
    for ci, (_, cue) in enumerate(g["cues"]):
        stem = SYNTH_DIR / f"{gid}_{key}_c{ci}"
        mp3, words = synth_cached(cue["text"], voice, rate, "WordBoundary", stem)
        d = probe_duration(mp3)
        bounds.append({"offset": off, "duration": d, "text": cue["text"].strip()})
        pieces.append((off, words))
        cue_mp3s.append(mp3)
        off += d
    group_mp3 = SYNTH_DIR / f"{gid}_{key}.mp3"
    if not group_mp3.exists():
        concat_mp3(cue_mp3s, group_mp3)
    return {"mp3": group_mp3, "bounds": bounds, "pieces": pieces, "origin": "synthesized"}


def concat_list_line(p: Path, base: Path) -> str:
    rel = os.path.relpath(p, base).replace(os.sep, "/")
    return "file '" + rel.replace("'", "'\\''") + "'\n"


def concat_mp3(parts, out: Path):
    lst = out.with_suffix(".list.txt")
    lst.write_text("".join(concat_list_line(p, lst.parent) for p in parts), encoding="utf-8")
    tmp = out.with_name(out.stem + ".tmp.mp3")
    run([ffmpeg(), "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst.name,
         "-c:a", "libmp3lame", "-b:a", "128k", "-ar", "48000", tmp.name], cwd=lst.parent)
    os.replace(tmp, group_mp3_target := out)


# ---------------------------------------------------------------- cue mapping (identical to v4 build_audio.py)
def norm_words(s):
    return re.findall(r"[a-z0-9]+", s.lower())


def map_cues_to_bounds(cues, bounds, total_dur):
    b_idx = 0
    mapped = []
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
            prev_en = out[-1][1]
            st = max(prev_en, st - 0.08)
        if i == len(mapped) - 1:
            en = total_dur
        out.append((st, max(en, st + 0.25)))
    return out


def fmt_srt_time(sec):
    ms = int(round(sec * 1000))
    h = ms // 3600000; ms %= 3600000
    m = ms // 60000; ms %= 60000
    s = ms // 1000; ms %= 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def fmt_ch_time(sec):
    s = int(round(sec))
    return f"{s // 60:02d}:{s % 60:02d}"


# ---------------------------------------------------------------- main rebuild
def rebuild(spec_path=SCRIPT_SPEC, allow_tts=True, force_tts=False):
    spec = load_json(spec_path)
    fps = spec.get("fps", FPS_DEFAULT)
    voice, rate = spec["voice"], spec["rate"]

    def snap(t):
        return round(round(t * fps) / fps, 6)

    AUDIO_BUILD.mkdir(parents=True, exist_ok=True)
    groups = build_groups(spec)
    resolved = {}
    n_syn = 0
    for g in groups:
        if g["silent"]:
            continue
        if force_tts:
            # ignore shipped audio: synthesize every group (used only for testing the speech service)
            gg = dict(g)
            saved = dict(shipped_groups())
            r = _resolve_forced(gg, voice, rate)
        else:
            r = resolve_group(g, voice, rate, allow_tts)
        resolved[g["gid"]] = r
        n_syn += r["origin"] == "synthesized"
        print(f"  {g['gid']}: {r['origin']}", flush=True)
    print(f"Groups: {len(resolved)} spoken, {n_syn} synthesized with edge-tts", flush=True)

    cur_t = snap(0.5)
    segments = [("silence", cur_t)]
    total_words = 0
    scene_started = set()
    timeline = []
    for gi, g in enumerate(groups):
        sc = spec["scenes"][g["scene"]]
        if g["scene"] not in scene_started:
            sc["start"] = cur_t if g["scene"] > 0 else 0.0
            scene_started.add(g["scene"])
        if g["silent"]:
            cue = g["cues"][0][1]
            dur = snap(cue["duration"])
            cue["start"] = cur_t
            cue["duration"] = dur
            cue["end"] = snap(cur_t + dur)
            g["start"] = cur_t
            segments.append(("silence", dur))
            cur_t = snap(cur_t + dur)
            gap = snap(0.20)
            segments.append(("silence", gap))
            cur_t = snap(cur_t + gap)
        else:
            r = resolved[g["gid"]]
            cues = [c for _, c in g["cues"]]
            raw_dur = probe_duration(r["mp3"]) / TEMPO
            dur = snap(raw_dur)
            wav = AUDIO_BUILD / f"{g['gid']}.wav"
            run([ffmpeg(), "-y", "-v", "error", "-i", r["mp3"], "-ar", "48000", "-ac", "2",
                 "-af", f"atempo={TEMPO},apad=whole_dur={dur:.6f}", "-t", f"{dur:.6f}", wav])
            segments.append(("wav", wav))
            g["start"] = cur_t
            g["dur"] = dur
            scaled = [{"offset": b["offset"] / TEMPO, "duration": b["duration"] / TEMPO, "text": b["text"]} for b in r["bounds"]]
            spans = map_cues_to_bounds(cues, scaled, dur)
            for cue, (rst, ren) in zip(cues, spans):
                cue["start"] = snap(cur_t + rst)
                cue["end"] = snap(cur_t + ren)
                cue["duration"] = round(cue["end"] - cue["start"], 4)
                total_words += len(cue["text"].split())
            cur_t = snap(cur_t + dur)
            last = gi == len(groups) - 1
            nxt_silent = (not last and groups[gi + 1]["silent"] and groups[gi + 1]["scene"] == g["scene"])
            nxt_new = last or groups[gi + 1]["scene"] != g["scene"]
            if nxt_silent:
                gap = snap(0.25)
            elif last:
                gap = snap(1.50)
            elif nxt_new:
                gap = snap(1.60 if g["scene"] == 0 else 1.40)
            else:
                gap = snap(0.35)
            segments.append(("silence", gap))
            cur_t = snap(cur_t + gap)
        if gi == len(groups) - 1 or groups[gi + 1]["scene"] != g["scene"]:
            sc["end"] = cur_t
        timeline.append(g)

    spec["totalDuration"] = cur_t
    spec["totalFrames"] = int(round(cur_t * fps))
    spec["totalWords"] = total_words
    spec["wpm"] = round(total_words / (cur_t / 60.0), 1)
    spec["hasVoiceover"] = True

    # join: silences + group wavs
    parts = []
    sil_idx = 0
    for kind, val in segments:
        if kind == "wav":
            parts.append(val)
        else:
            sil = AUDIO_BUILD / f"sil_{sil_idx:03d}.wav"
            sil_idx += 1
            run([ffmpeg(), "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{val:.6f}", sil])
            parts.append(sil)
    lst = AUDIO_BUILD / "concat.txt"
    lst.write_text("".join(concat_list_line(p, AUDIO_BUILD) for p in parts), encoding="utf-8")
    master = AUDIO_BUILD / "master.wav"
    run([ffmpeg(), "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst.name, "-c:a", "pcm_s24le", master.name], cwd=AUDIO_BUILD)
    out_m4a = BUILD / "voiceover.m4a"
    run([ffmpeg(), "-y", "-v", "error", "-i", master, "-af", LOUDNORM, "-ar", "48000", "-ac", "2",
         "-c:a", "aac", "-b:a", AUDIO_BITRATE, out_m4a])
    spec["audioDuration"] = round(probe_duration(out_m4a), 4)

    # chapters + metadata
    module = spec.get("moduleLabel", "")
    title_line = f"GoPath Basic Module 01 — Lesson {spec['lesson']}: {spec['lessonContext']}"
    ch = [title_line, "=" * len(title_line)]
    meta = [";FFMETADATA1", f"title=GoPath Basic Module 01 — {spec['lesson']} {spec['lessonContext']}", "artist=@go_evangelist"]
    for sc in spec["scenes"]:
        ch.append(f"{fmt_ch_time(sc['start'])}  {sc['index']:02d}. {sc['title']}")
        meta += ["", "[CHAPTER]", "TIMEBASE=1/1000", f"START={int(round(sc['start'] * 1000))}",
                 f"END={int(round(sc['end'] * 1000))}", f"title={sc['index']:02d}. {sc['title']}"]
    (BUILD / "chapters.txt").write_text("\n".join(ch) + "\n", encoding="utf-8")
    (BUILD / "ffmetadata.txt").write_text("\n".join(meta) + "\n", encoding="utf-8")

    subs = build_subtitles(spec, timeline, resolved)
    save_json(BUILD / "storyboard.json", spec)
    srt_name = f"{spec['lesson']}-{spec['lessonContext'].replace(' ', '-')}.srt"
    with open(BUILD / srt_name, "w", encoding="utf-8") as f:
        for i, s in enumerate(subs, 1):
            f.write(f"{i}\n{fmt_srt_time(s['start'])} --> {fmt_srt_time(s['end'])}\n" + "\n".join(s["lines"]) + "\n\n")
    save_json(BUILD / "subtitles.json", subs)
    print(f"\nBUILD OK: {spec['totalDuration']:.2f}s, {spec['totalFrames']} frames @ {fps}fps, "
          f"audio {spec['audioDuration']:.2f}s, {len(subs)} subtitle chunks, {spec['wpm']} WPM")
    print(f"  -> {BUILD}")
    return spec


def _resolve_forced(g, voice, rate):
    gid = g["gid"]
    key = text_key(g["cues"])
    cue_mp3s, bounds, pieces = [], [], []
    off = 0.0
    for ci, (_, cue) in enumerate(g["cues"]):
        stem = SYNTH_DIR / f"forced_{gid}_{key}_c{ci}"
        mp3, words = synth_cached(cue["text"], voice, rate, "WordBoundary", stem)
        d = probe_duration(mp3)
        bounds.append({"offset": off, "duration": d, "text": cue["text"].strip()})
        pieces.append((off, words))
        cue_mp3s.append(mp3)
        off += d
    group_mp3 = SYNTH_DIR / f"forced_{gid}_{key}.mp3"
    if not group_mp3.exists():
        concat_mp3(cue_mp3s, group_mp3)
    return {"mp3": group_mp3, "bounds": bounds, "pieces": pieces, "origin": "synthesized"}


# ---------------------------------------------------------------- subtitles (identical to v4 qc/build_subs.py)
MAXLINE = 46
MAXCHUNK = 2 * MAXLINE


def split_clauses(text):
    parts = re.split(r'(?<=[,.;:?!])\s+|(?<=\s—)\s+', text)
    return [p for p in parts if p]


def wrap2(text):
    if len(text) <= MAXLINE:
        return [text]
    words = text.split(' ')
    best = None
    for i in range(1, len(words)):
        l1 = ' '.join(words[:i]); l2 = ' '.join(words[i:])
        if len(l1) <= MAXLINE and len(l2) <= MAXLINE:
            bonus = -8 if re.search(r'[,.;:?!—]$', l1) else 0
            score = abs(len(l1) - len(l2)) + bonus
            if best is None or score < best[0]:
                best = (score, l1, l2)
    if best is None:
        return None
    return [best[1], best[2]]


def chunk_cue(text):
    clauses = split_clauses(text)
    chunks = []; cur = ""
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
            out.append(ch); continue
        words = ch.split(' '); cur = ""
        for w in words:
            cand = w if not cur else cur + " " + w
            if wrap2(cand) is None and cur:
                out.append(cur); cur = w
            else:
                cur = cand
        if cur:
            out.append(cur)
    fixed = []
    for ch in out:
        if fixed and len(ch.split(" ")) <= 4:
            prev = fixed[-1].split(" ")
            moved = []
            while len(" ".join(moved + [ch]).split(" ")) < 5 and len(prev) > 4:
                moved.insert(0, prev.pop())
            cand_prev = " ".join(prev); cand_cur = " ".join(moved + [ch])
            if moved and wrap2(cand_prev) is not None and wrap2(cand_cur) is not None:
                fixed[-1] = cand_prev; ch = cand_cur
        fixed.append(ch)
    return fixed


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def build_subtitles(sb, timeline, resolved):
    words = []
    for g in timeline:
        if g["silent"]:
            continue
        r = resolved[g["gid"]]
        for off, ws in r["pieces"]:
            for w in ws:
                words.append({"text": w["text"], "start": g["start"] + (off + w["offset"]) / TEMPO,
                              "end": g["start"] + (off + w["offset"] + w["duration"]) / TEMPO})
    cues = []
    for sc in sb["scenes"]:
        for ci, c in enumerate(sc["cues"]):
            cues.append((sc["index"], ci, c))
    all_sw = []
    for si, ci, c in cues:
        if c.get("silent"):
            continue
        for m in re.finditer(r"\S+", c["text"]):
            all_sw.append({"w": m.group(0), "scene": si, "cue": ci, "pos": m.start()})

    bi = 0; problems = []
    for sw in all_sw:
        target = norm(sw["w"])
        if target == "":
            sw["start"] = None; continue
        acc = ""; start = None; end = None; used = []
        j = bi
        while j < len(words) and len(acc) < len(target):
            bw = norm(words[j]["text"])
            if start is None:
                start = words[j]["start"]
            end = words[j]["end"]
            acc += bw; used.append(words[j]["text"]); j += 1
            if acc == target:
                break
        if acc != target:
            if bi < len(words) and norm(words[bi]["text"]).startswith(target):
                sw["start"] = words[bi]["start"]; sw["end"] = words[bi]["end"]
                problems.append(("partial", sw["w"], words[bi]["text"]))
                continue
            problems.append(("mismatch", sw["scene"], sw["cue"], sw["w"], used, bi))
            found = None
            for k in range(bi, min(len(words), bi + 6)):
                if norm(words[k]["text"]) == target:
                    found = k; break
            if found is not None:
                sw["start"] = words[found]["start"]; sw["end"] = words[found]["end"]; bi = found + 1; continue
            sw["start"] = None
            continue
        sw["start"] = start; sw["end"] = end
        bi = j
    print(f"subtitle alignment: script words {len(all_sw)}, boundary words {len(words)}, consumed {bi}, problems {len(problems)}")
    for p in problems[:40]:
        print("  ", p)

    subs = []
    for si, ci, c in cues:
        if c.get("silent"):
            continue
        sws = [w for w in all_sw if w["scene"] == si and w["cue"] == ci]
        chunks = chunk_cue(c["text"])
        assert " ".join(chunks) == c["text"], (c["text"], chunks)
        k = 0
        for ch in chunks:
            n = len(ch.split(" "))
            part = sws[k:k + n]
            assert " ".join(p["w"] for p in part) == ch
            k += n
            timed = [p for p in part if p.get("start") is not None]
            if not timed:
                # alignment failed for every word of this chunk: fall back to the cue window
                timed = [{"start": c["start"], "end": c["end"]}]
            subs.append({"scene": si, "cue": ci, "text": ch, "lines": wrap2(ch),
                         "word_start": timed[0]["start"], "word_end": timed[-1]["end"],
                         "cue_start": c["start"], "cue_end": c["end"]})
        assert k == len(sws)

    silent = [(c["start"], c["end"]) for _, _, c in cues if c.get("silent")]
    for i, s in enumerate(subs):
        st = s["word_start"] - 0.04
        if i > 0:
            st = max(st, subs[i - 1]["word_end"])
        st = min(st, s["word_start"])
        s["start"] = round(st, 3)
    for i, s in enumerate(subs):
        en = s["word_end"] + 0.30
        if i + 1 < len(subs):
            nxt = subs[i + 1]["start"]
            if nxt - s["word_end"] < 1.2:
                en = nxt
            else:
                en = min(en, nxt)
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
    return subs
