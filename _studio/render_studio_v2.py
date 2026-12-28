#!/usr/bin/env python3
"""Studio v2 renderer — reference 7.mp4 editorial style for Vidéo Pro AI."""
import os, re, subprocess
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np
import imageio_ffmpeg

ROOT = Path("/home/user/formation-")
STUDIO = ROOT / "_studio"
WORK = STUDIO / "work"
OUT = STUDIO / "output"
FONTS = STUDIO / "assets" / "fonts"
FF = imageio_ffmpeg.get_ffmpeg_exe()

KEYWORDS = {
    "milliers", "amateurs", "expertise", "attention", "confiance",
    "production", "audiovisuelle", "cinématographiques", "illustrations",
    "captivantes", "spécialité", "premium", "professionnel", "vidéo",
    "pro", "brutes", "transformer", "formation", "formations", "résultats",
    "clients", "vendre", "qualité", "niveau", "contacte", "imagine",
}

def make_scrim(path: Path):
    w, h = 1080, 1920
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    # Gentle vignette-like bottom scrim starting around y=1020 (chest) to y=1920
    for y in range(h):
        if y < 980:
            alpha = 0
        else:
            t = (y - 980) / (h - 980)
            # Smooth ease-in curve up to ~130/255 (~51%) at very bottom
            alpha = int(135 * (t ** 1.35))
        arr[y, :, 0] = 10
        arr[y, :, 1] = 8
        arr[y, :, 2] = 20
        arr[y, :, 3] = alpha
    Image.fromarray(arr, "RGBA").save(path)

def ts_to_sec(s: str) -> float:
    h, m, rest = s.strip().split(":")
    sec, ms = rest.replace(".", ",").split(",")
    return int(h) * 3600 + int(m) * 60 + int(sec) + int(ms) / 1000.0

def sec_to_ass(t: float) -> str:
    t = max(0.0, t)
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = int(t % 60)
    cs = int(round((t - int(t)) * 100))
    if cs >= 100:
        cs -= 100
        s += 1
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"

def parse_srt(path: Path):
    txt = path.read_text(encoding="utf-8", errors="ignore").strip()
    blocks = re.split(r"\n\s*\n", txt)
    cues = []
    for b in blocks:
        lines = [l.strip() for l in b.splitlines() if l.strip()]
        if len(lines) < 3:
            continue
        m = re.match(r"(\d+:\d+:\d+[,.]\d+)\s*-->\s*(\d+:\d+:\d+[,.]\d+)", lines[1])
        if not m:
            continue
        start, end = ts_to_sec(m.group(1)), ts_to_sec(m.group(2))
        text = " ".join(lines[2:])
        cues.append((start, end, text))
    return cues

def clean_word(w: str) -> str:
    return re.sub(r"[^a-zàâäéèêëïîôöùûüç]", "", w.lower())

def build_ass_for_segment(cues, seg_start: float, seg_end: float, out_path: Path):
    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: EditorialSans,Montserrat ExtraBold,64,&H00FFFFFF,&H00FFFFFF,&H00120E24,&H88000000,-1,0,0,0,100,100,0,0,1,2.2,4,1,88,88,430,1
Style: EditorialScript,Caveat Bold,98,&H00FAB78B,&H00FAB78B,&H00180D36,&H99000000,-1,0,0,0,100,100,1,0,1,2.5,5,1,88,88,335,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    # Colors in ASS (&HAABBGGRR)
    # Crisp white: &H00FFFFFF
    # Vibrant brand violet-lavender (#A78BFA): &H00FA8BA7
    # Deep violet (#8B5CF6): &H00F65C8B
    events = []
    for cs, ce, text in cues:
        if ce <= seg_start or cs >= seg_end:
            continue
        ls = max(0.0, cs - seg_start)
        le = min(seg_end - seg_start, ce - seg_start)
        if le - ls < 0.15:
            continue
        words = text.split()
        if not words:
            continue
        # Find a hero keyword to elevate in Caveat Bold script (reference 7 style)
        kw_idx = -1
        for i in range(len(words) - 1, -1, -1):
            cw = clean_word(words[i])
            if cw in KEYWORDS or len(cw) >= 9:
                kw_idx = i
                break

        if kw_idx != -1 and len(words) >= 2:
            # Split into setup line (Sans) + hero word(s) (Script violet)
            before = " ".join(words[:kw_idx]).strip()
            hero = " ".join(words[kw_idx:]).strip()
            if before:
                txt_sans = r"{\fad(120,80)\pos(92,1350)\fscx96\fscy96\t(0,140,\fscx100\fscy100)}" + before
                events.append(f"Dialogue: 1,{sec_to_ass(ls)},{sec_to_ass(le)},EditorialSans,,0,0,0,,{txt_sans}")
            # Script accent slightly delayed (80ms) for editorial progressive reveal
            hs = min(ls + 0.08, le - 0.12)
            txt_scr = (r"{\fad(120,90)\pos(92,1465)\c&H00FA8BA7&\fscx88\fscy88\t(0,170,\fscx102\fscy102)\t(170,260,\fscx100\fscy100)}" + hero)
            events.append(f"Dialogue: 2,{sec_to_ass(hs)},{sec_to_ass(le)},EditorialScript,,0,0,0,,{txt_scr}")
        else:
            # Clean 1–2 line sans-serif editorial block
            txt_sans = r"{\fad(110,80)\pos(92,1400)\fscx96\fscy96\t(0,140,\fscx100\fscy100)}" + " ".join(words)
            events.append(f"Dialogue: 1,{sec_to_ass(ls)},{sec_to_ass(le)},EditorialSans,,0,0,0,,{txt_sans}")

    out_path.write_text(header + "\n".join(events) + "\n", encoding="utf-8")
    return len(events)

def run(cmd):
    subprocess.run(cmd, check=True)

def main():
    src = ROOT / "Vidéo sans titre (11).mp4"
    srt = WORK / "source.srt"
    cues = parse_srt(srt)
    print(f"Loaded {len(cues)} SRT cues from {srt}")

    scrim = WORK / "scrim_1080x1920.png"
    make_scrim(scrim)
    watermark = STUDIO / "assets" / "logo_watermark_white.png"
    audio_m4a = WORK / "audio_master.m4a"
    card_clip = WORK / "card.mp4"

    # Same VAD-trimmed segments as v1 so audio_master.m4a stays in 100% sync
    segments = [(0.0, 6.84), (8.26, 15.33), (15.98, 46.26)]
    ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "17", "-profile:v", "high",
           "-level", "5.0", "-pix_fmt", "yuv420p", "-r", "30", "-an"]

    seg_files = []
    for i, (s, e) in enumerate(segments):
        ass_path = WORK / f"v2_seg{i}.ass"
        n_ev = build_ass_for_segment(cues, s, e, ass_path)
        print(f"V2 Segment {i+1}/3 : {s:.2f}s→{e:.2f}s ({n_ev} editorial events)")
        ass_esc = str(ass_path).replace(":", r"\:")
        fonts_esc = str(FONTS).replace(":", r"\:")
        seg_out = WORK / f"v2_seg{i}.mp4"
        seg_files.append(seg_out)

        # Cinematic studio grade + vignette + subtle bottom scrim + editorial ASS + crisp white watermark
        wm_fade = "fade=t=in:st=0.25:d=0.5:alpha=1," if i == 0 else ""
        graph = (
            f"[0:v]trim=start={s}:end={e},setpts=PTS-STARTPTS,fps=30,format=yuv420p,"
            f"hqdn3d=1.4:1.2:2.5:2.5,"
            f"eq=contrast=1.06:brightness=-0.01:saturation=1.10,"
            f"unsharp=5:5:0.45:5:5:0.0,"
            f"vignette=PI/5,"
            f"settb=AVTB,setpts=N/(30*TB)[vbase];"
            f"[1:v]fps=30,settb=AVTB,setpts=N/(30*TB)[scrim];"
            f"[vbase][scrim]overlay=0:0:format=auto:shortest=1,"
            f"subtitles='{ass_esc}':fontsdir='{fonts_esc}'[vsub];"
            f"[2:v]{wm_fade}fps=30,settb=AVTB,setpts=N/(30*TB)[wm];"
            f"[vsub][wm]overlay=W-w-44:42:format=auto:shortest=1,format=yuv420p[vout]"
        )
        run([FF, "-hide_banner", "-loglevel", "error", "-y",
             "-i", str(src),
             "-loop", "1", "-i", str(scrim),
             "-loop", "1", "-i", str(watermark),
             "-filter_complex", graph, "-map", "[vout]"] + ENC + [str(seg_out)])

    seg_files.append(card_clip)
    lst = WORK / "v2_concat.txt"
    lst.write_text("".join(f"file '{p.resolve()}'\n" for p in seg_files), encoding="utf-8")

    master = OUT / "video-11_studio_v2_1080x1920.mp4"
    print("Assembling Studio v2 master…")
    run([FF, "-hide_banner", "-loglevel", "error", "-y",
         "-f", "concat", "-safe", "0", "-i", str(lst),
         "-i", str(audio_m4a),
         "-map", "0:v", "-map", "1:a",
         "-c", "copy",
         "-metadata", "title=Vidéo Pro AI — Studio v2",
         "-metadata:s:v:0", "language=fre", "-metadata:s:a:0", "language=fre",
         "-movflags", "+faststart", str(master)])
    print(f"DONE: {master} ({master.stat().st_size/1e6:.1f} MB)")

if __name__ == "__main__":
    main()
