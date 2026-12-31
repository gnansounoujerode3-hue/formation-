#!/usr/bin/env python3
"""
VIDEO PRO AI — Moteur de rendu studio 100 % gratuit (FFmpeg + Pillow + NumPy).

Transforme une vidéo brute verticale (talking-head) + sa piste de sous-titres
intégrée en une vidéo de formation premium :
  1. Montage rythmique : silence d'amorce réduit, pauses mortes resserrées (VAD audio).
  2. Restauration image par segment : denoising léger, étalonnage chaud, netteté.
  3. Sous-titres animés style créateurs premium : chunks synchronisés (VAD),
     pop-in, mots-clés violets aux couleurs de la marque + titre d'introduction.
  4. Filigrane logo, carte de fin brandée, fondu enchaîné.
  5. Son studio : dé-bruitage, dé-esslage, EQ présence, compression, loudnorm 2 passes
     (-14 LUFS / -1.5 dBTP, standard plateformes de formation).
Sorties : master vertical 1080x1920, version 16:9 plateforme (fond flouté), SRT retimé, couverture.

Architecture : les segments édités sont rendus séparément (graphe simple et rapide),
puis assemblés. Évite les ralentissements du graphe concat complet sur CPU limité.

Usage :
  python render_pro.py "Vidéo sans titre (7).mp4" --stem video-pro-ai
Prérequis : ffmpeg (package pip imageio-ffmpeg), Pillow, NumPy.
            Polices Montserrat/Caveat dans _studio/assets/fonts (OFL, gratuites).
"""
import argparse, json, re, subprocess, sys, wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
STUDIO = Path(__file__).resolve().parent
FONTS = STUDIO / "assets" / "fonts"
WORK = STUDIO / "work"
OUT = STUDIO / "output"
VIOLET = (124, 58, 237)      # #7C3AED marque

def ffmpeg_exe():
    cand = STUDIO / "bin" / "ffmpeg"
    if cand.exists():
        return str(cand)
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()

FF = ffmpeg_exe()

def run(cmd):
    print("  $", " ".join(str(c)[:80] for c in cmd), flush=True)
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stderr[-3000:])
        raise SystemExit(f"ÉCHEC commande : {cmd[0]} ...")
    return r

def probe_duration(path):
    r = subprocess.run([FF, "-hide_banner", "-i", str(path)], capture_output=True, text=True)
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", r.stderr)
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))

def ass_time(t):
    t = max(0.0, t)
    h = int(t // 3600); m = int((t % 3600) // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

def srt_time(t):
    t = max(0.0, t)
    h = int(t // 3600); m = int((t % 3600) // 60); s = t % 60
    return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"

# ---------- VAD ----------
def load_mono_16k(src, dst):
    run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", str(src),
         "-vn", "-ac", "1", "-ar", "16000", str(dst)])
    w = wave.open(str(dst)); n = w.getnframes(); sr = w.getframerate()
    x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768.0
    return x, sr

def vad_frames(x, sr, thr_db=-36.0):
    hop = int(sr * 0.010); win = int(sr * 0.025)
    n = 1 + max(0, (len(x) - win) // hop)
    rms = np.array([np.sqrt(np.mean(x[i*hop:i*hop+win]**2) + 1e-12) for i in range(n)])
    sp = (20 * np.log10(rms + 1e-9)) > thr_db
    i = 0
    while i < len(sp):                      # fermeture des trous < 180 ms
        if not sp[i]:
            j = i
            while j < len(sp) and not sp[j]:
                j += 1
            if i > 0 and j < len(sp) and (j - i) <= 18:
                sp[i:j] = True
            i = j
        else:
            i += 1
    i = 0
    while i < len(sp):                      # ouverture des bruits < 90 ms
        if sp[i]:
            j = i
            while j < len(sp) and sp[j]:
                j += 1
            if (j - i) < 9:
                sp[i:j] = False
            i = j
        else:
            i += 1
    return sp

def truth_runs(sp):
    runs, i = [], 0
    while i < len(sp):
        if sp[i]:
            j = i
            while j < len(sp) and sp[j]:
                j += 1
            runs.append((i, j)); i = j
        else:
            i += 1
    return runs

def parse_srt_text(text):
    cues = []
    for block in re.split(r"\n\s*\n", text):
        m = re.search(r"(\d+):(\d+):([\d.,]+)\s*-->\s*(\d+):(\d+):([\d.,]+)\n(.+)", block, re.S)
        if not m:
            continue
        t0 = int(m.group(1))*3600 + int(m.group(2))*60 + float(m.group(3).replace(",", "."))
        t1 = int(m.group(4))*3600 + int(m.group(5))*60 + float(m.group(6).replace(",", "."))
        txt = " ".join(m.group(7).split())
        if txt:
            cues.append((t0, t1, txt))
    return cues

def extract_srt(src, dst):
    r = subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y",
                        "-i", str(src), "-map", "0:s:0", "-c:s", "srt", str(dst)],
                       capture_output=True, text=True)
    if r.returncode != 0 or not dst.exists():
        raise SystemExit("Aucune piste de sous-titres intégrée : impossible de synchroniser les captions.")
    return parse_srt_text(dst.read_text(encoding="utf-8", errors="ignore"))

def load_srt_file(path):
    """Charge un fichier SRT externe (ex. transcription du passage manquant)."""
    return parse_srt_text(Path(path).read_text(encoding="utf-8", errors="ignore"))

# ---------- visuels Pillow ----------
def white_logo_variant(src):
    im = Image.open(src).convert("RGBA")
    a = np.array(im).astype(int)
    mn = a[:, :, :3].min(axis=2); mx = a[:, :, :3].max(axis=2)
    dark_neutral = (mn < 70) & ((mx - mn) < 45) & (a[:, :, 3] > 0)
    a[dark_neutral, 0] = a[dark_neutral, 1] = a[dark_neutral, 2] = 255
    return Image.fromarray(a.astype(np.uint8))

def make_endcard(path, out_png):
    W, H = 1080, 1920
    top = np.array([18, 0, 43], float); bot = np.array([43, 6, 94], float)
    grad = np.tile((top[None, None, :] * (1 - np.linspace(0, 1, H)[:, None, None])
                    + bot[None, None, :] * np.linspace(0, 1, H)[:, None, None]),
                   (1, W, 1)).astype(np.uint8)
    halo = Image.new("RGB", (W, H), (0, 0, 0)); hd = ImageDraw.Draw(halo)
    hd.ellipse([W//2 - 420, 480, W//2 + 420, 1320], fill=(60, 10, 130))
    halo = halo.filter(ImageFilter.GaussianBlur(160))
    img = Image.fromarray(grad)
    img = Image.blend(img, Image.blend(img, halo, 0.9), 0.55).convert("RGBA")
    logo = white_logo_variant(path); logo.thumbnail((560, 560))
    img.alpha_composite(logo, ((W - logo.size[0]) // 2, 600))
    d = ImageDraw.Draw(img)
    f1 = ImageFont.truetype(str(FONTS / "Montserrat-Black.ttf"), 64)
    f2 = ImageFont.truetype(str(FONTS / "Montserrat-SemiBold.ttf"), 40)
    d.text((W//2, 1240), "Vos vidéos brutes deviennent", font=f2, fill=(215, 205, 240, 255), anchor="mm")
    d.text((W//2, 1320), "un contenu premium.", font=f1, fill=(255, 255, 255, 255), anchor="mm")
    d.rounded_rectangle([W//2 - 70, 1420, W//2 + 70, 1434], radius=7, fill=VIOLET + (255,))
    d.text((W//2, 1510), "ENVOYEZ-NOUS VOS VIDÉOS BRUTES", font=f2, fill=(167, 139, 250, 255), anchor="mm")
    img.convert("RGB").save(out_png, quality=95)

def make_pad_wav(dst, dur=2.4, sr=48000):
    t = np.arange(int(dur * sr)) / sr
    chords = [(130.81, 164.81, 196.00, 293.66), (110.00, 130.81, 164.81, 246.94)]
    y = np.zeros_like(t); half = len(t) // 2
    for k, seg in enumerate([t[:half], t[half:]]):
        s = np.zeros_like(seg)
        for f in chords[k]:
            for det in (-3, 3):
                ff = f * 2 ** (det / 1200)
                s += np.sin(2*np.pi*ff*seg) + 0.35*np.sin(4*np.pi*ff*seg) + 0.12*np.sin(6*np.pi*ff*seg)
        F = np.fft.rfft(s); fr = np.fft.rfftfreq(len(s), 1/sr)
        F *= np.exp(-(fr/900.0)**2)
        s = np.fft.irfft(F, len(s))
        env = np.minimum(1, seg/0.5) * np.minimum(1, (dur/2 - seg)/0.4 + 0.3)
        y[k*half:(k+1)*half if k == 0 else len(t)] = s * np.clip(env, 0, 1)
    y *= 0.10 / (np.abs(y).max() + 1e-9)
    fi = int(0.35*sr); fo = int(0.8*sr)
    y[:fi] *= np.linspace(0, 1, fi); y[-fo:] *= np.linspace(1, 0, fo)
    stereo = np.stack([y, np.roll(y, 7)*0.92], axis=1)
    w = wave.open(str(dst), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((stereo * 32767).astype(np.int16).tobytes()); w.close()

def make_cover(src, out, at=18.6, l1="DES VIDÉOS BRUTES", l2="AU NIVEAU", l3="PREMIUM",
               sub="Vos vidéos brutes méritent une dimension premium."):
    W, H = 1080, 1920
    frame = WORK / "cover_base.jpg"
    run([FF, "-hide_banner", "-loglevel", "error", "-y", "-ss", str(at), "-i", str(src),
         "-frames:v", "1", "-vf",
         "hqdn3d=1.6:1.3:3:3,eq=contrast=1.05:brightness=0.01:saturation=1.12,unsharp=5:5:0.65:3:3:0",
         str(frame)])
    img = Image.open(frame).convert("RGBA").resize((W, H), Image.LANCZOS)
    grad = Image.new("L", (1, H))
    for yy in range(H):
        grad.putpixel((0, yy), int(215 * max(0.0, (yy - H*0.52) / (H*0.48)) ** 1.4))
    grad = grad.resize((W, H))
    black = Image.new("RGBA", (W, H), (8, 2, 20, 255))
    img = Image.composite(black, img, grad)
    d = ImageDraw.Draw(img)
    def font(name, size):
        return ImageFont.truetype(str(FONTS / name), size)
    d.rounded_rectangle([54, 120, 484, 206], radius=43, fill=VIOLET + (255,))
    d.text((269, 163), "VIDÉO PRO AI", font=font("Montserrat-ExtraBold.ttf", 44),
           fill=(255, 255, 255, 255), anchor="mm")
    def fit(text, name, size, max_w):
        f = font(name, size)
        while d.textlength(text, font=f) > max_w and size > 18:
            size -= 2; f = font(name, size)
        return f
    d.text((54, 1330), l1, font=fit(l1, "Montserrat-Black.ttf", 96, W - 108), fill=(255,255,255,255))
    d.text((54, 1445), l2, font=fit(l2, "Montserrat-Black.ttf", 96, W - 108), fill=(255,255,255,255))
    d.text((54, 1560), l3, font=fit(l3, "Montserrat-Black.ttf", 118, W - 108), fill=(167,139,250,255))
    d.text((56, 1725), sub,
           font=fit(sub, "Montserrat-SemiBold.ttf", 38, W - 112),
           fill=(226, 219, 245, 255))
    img.convert("RGB").save(out, quality=92)

# ---------- événements ASS (timeline globale éditée) ----------
ASS_HEADER = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Chunk,Montserrat ExtraBold,97,&H00FFFFFF,&H00FFFFFF,&HD9000000,&H64000000,-1,0,0,0,100,100,0,0,1,7,3,2,40,40,440,1
Style: Keyword,Montserrat ExtraBold,97,&H00ED3A7C,&H00ED3A7C,&HD9000000,&H64000000,-1,0,0,0,100,100,0,0,1,7,3,2,40,40,440,1
Style: Kicker,Montserrat Bold,42,&H00ED3A7C,&H00ED3A7C,&H99000000,&H64000000,-1,0,0,0,100,100,2,0,1,2,1,2,40,40,830,1
Style: TitleW,Montserrat Black,84,&H00FFFFFF,&H00FFFFFF,&HD9000000,&H64000000,-1,0,0,0,100,100,0,0,1,6,3,2,40,40,715,1
Style: TitleV,Montserrat Black,84,&H00ED3A7C,&H00ED3A7C,&HD9000000,&H64000000,-1,0,0,0,100,100,0,0,1,6,3,2,40,40,605,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

def build_events(words, map_time, title_w="Vos vidéos brutes", title_v="deviennent premium"):
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        txt = " ".join(x[0] for x in cur)
        if len(cur) >= 3 or len(txt) >= 16 or w[0][-1:] in ".?!":
            chunks.append(cur); cur = []
    if cur:
        chunks.append(cur)
    brand = ("premium", "vidéo pro", "brutes", "professionnel", "formations", "expertise")
    pop = r"{\fad(0,70)\fscx116\fscy116\t(0,130,\fscx100\fscy100)}"
    events = [
        (0.30, 1.80, "Kicker", r"{\fad(180,220)}VIDÉO PRO AI PRÉSENTE"),
        (0.38, 1.80, "TitleW", r"{\fad(160,220)\fscx110\fscy110\t(0,180,\fscx100\fscy100)}" + title_w),
        (0.46, 1.80, "TitleV", r"{\fad(160,220)\fscx110\fscy110\t(0,180,\fscx100\fscy100)}" + title_v),
    ]
    prev_end = 0.0
    for ch in chunks:
        t0 = max(map_time(ch[0][1]), prev_end - 0.02, 0.0)
        t1 = max(map_time(ch[-1][2]), t0 + 0.22)
        txt = " ".join(x[0] for x in ch); low = txt.lower()
        style = "Keyword" if (any(len(re.sub(r"[^\w]", "", x[0])) >= 8 for x in ch)
                              or any(b in low for b in brand)) else "Chunk"
        events.append((t0, t1, style, pop + txt))
        prev_end = t1
    return events, len(chunks)

def write_segment_ass(events, seg_new_start, seg_new_dur, path):
    lines = []
    for (t0, t1, style, txt) in events:
        txt = txt.replace(chr(92) * 2, chr(92))  # normalisation anti-doublon d'échappement
        lo = max(t0, seg_new_start); hi = min(t1, seg_new_start + seg_new_dur)
        if hi - lo < 0.05:
            continue
        layer = 2 if style in ("Kicker", "TitleW", "TitleV") else 0
        # Format ASS Dialogue : Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
        lines.append(f"Dialogue: {layer},{ass_time(lo-seg_new_start)},{ass_time(hi-seg_new_start)},"
                     f"{style},0,0,0,0,,{txt}")
    path.write_text(ASS_HEADER + "\n".join(lines) + "\n", encoding="utf-8")
    return len(lines)

# ---------- audio studio ----------
PRE_CHAIN = (
    "highpass=f=70,afftdn=nf=-22:tn=1,deesser=i=0.35:m=0.5:f=0.45,"
    "equalizer=f=250:width_type=o:width=1.2:g=-2,"
    "equalizer=f=4000:width_type=o:width=1.4:g=3,"
    "equalizer=f=10000:width_type=o:width=1.6:g=1.5,"
    "acompressor=threshold=-18dB:ratio=3:attack=15:release=180:makeup=1"
)

def edited_audio_graph(segments, tail):
    """tail: chaîne appliquée après concat des segments (sans le préfixe [ac])."""
    parts = [f"[0:a]asplit={len(segments)}" + "".join(f"[aa{i}]" for i in range(len(segments)))]
    for i, (a, b) in enumerate(segments):
        parts.append(f"[aa{i}]atrim=start={a}:end={b},asetpts=PTS-STARTPTS[a{i}]")
    concat = "".join(f"[a{i}]" for i in range(len(segments)))
    return ";".join(parts) + f";{concat}concat=n={len(segments)}:v=0:a=1[ac];[ac]{tail}"

def measure_loudnorm(src, segments):
    graph = edited_audio_graph(
        segments,
        PRE_CHAIN + ",loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[ao]")
    r = subprocess.run([FF, "-hide_banner", "-i", str(src), "-filter_complex", graph,
                        "-map", "[ao]", "-f", "null", "-"], capture_output=True, text=True)
    m = re.search(r"\{\s*\"input_i\".*?\}", r.stderr, re.S)
    if not m:
        print(r.stderr[-2500:]); raise SystemExit("loudnorm : mesure impossible.")
    return json.loads(m.group(0))

def loudnorm_filter(m):
    return ("loudnorm=I=-14:TP=-1.5:LRA=11:"
            f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
            f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,"
            "alimiter=limit=0.85:attack=5:release=50:level=false,aresample=48000")

def render_audio(src, segments, meas, new_dur, pad, card_dur, out_m4a):
    fade_st = max(0.0, new_dur - 0.5)
    tail = (f"{PRE_CHAIN},{loudnorm_filter(meas)},afade=t=out:st={fade_st:.2f}:d=0.5[a1];"
            f"[1:a]atrim=end={card_dur},asetpts=PTS-STARTPTS,"
            f"afade=t=in:st=0:d=0.4,afade=t=out:st={card_dur-0.7:.2f}:d=0.7[a2];"
            "[a1][a2]concat=n=2:v=0:a=1[aout]")
    graph = edited_audio_graph(segments, tail)
    run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-i", str(pad),
         "-filter_complex", graph, "-map", "[aout]",
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(out_m4a)])

# ---------- rendu principal ----------
ENHANCE = ("fps=30,format=yuv420p,hqdn3d=1.6:1.3:3:3,"
           "eq=contrast=1.05:brightness=0.01:saturation=1.12,"
           "unsharp=5:5:0.65:3:3:0")
ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-profile:v", "high",
       "-level", "5.0", "-pix_fmt", "yuv420p", "-r", "30", "-an"]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--stem", default="video-pro-ai")
    ap.add_argument("--make-16x9", action="store_true", default=True)
    ap.add_argument("--no-16x9", dest="make_16x9", action="store_false")
    ap.add_argument("--extra-srt", default=None,
                    help="SRT externe à fusionner (ex. transcription d'un passage sans sous-titres)")
    ap.add_argument("--title-w", default="Vos vidéos brutes")
    ap.add_argument("--title-v", default="deviennent premium")
    ap.add_argument("--cover-at", type=float, default=18.6)
    ap.add_argument("--cover-l1", default="DES VIDÉOS BRUTES")
    ap.add_argument("--cover-l2", default="AU NIVEAU")
    ap.add_argument("--cover-l3", default="PREMIUM")
    ap.add_argument("--cover-sub", default="Vos vidéos brutes méritent une dimension premium.")
    args = ap.parse_args()

    src = (ROOT / args.video) if not Path(args.video).is_absolute() else Path(args.video)
    WORK.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
    dur = probe_duration(src)
    print(f"Source : {src.name} — {dur:.2f}s", flush=True)

    # 1) VAD + montage rythmique
    x, sr = load_mono_16k(src, WORK / "voice16k.wav")
    sp = vad_frames(x, sr)
    runs = truth_runs(sp)
    speech_start = runs[0][0] / 100.0 if runs else 0.0
    keep_start = max(0.0, speech_start - 1.15)
    cuts = []
    for (a, b) in zip(runs, runs[1:]):
        s_end, s_next = a[1] / 100.0, b[0] / 100.0
        if s_end > speech_start + 1.0 and (s_next - s_end) > 0.80:
            cuts.append((s_end + 0.07, s_next - 0.27))
    segments = []; cur = keep_start
    for cs, ce in cuts:
        if cs > cur:
            segments.append((cur, cs))
        cur = max(cur, ce)
    segments.append((cur, dur))
    print("Segments conservés :", [(round(a, 2), round(b, 2)) for a, b in segments], flush=True)

    def map_time(t):
        removed = 0.0
        for cs, ce in cuts:
            if t >= ce:
                removed += (ce - cs)
            elif t > cs:
                return cs - keep_start - removed
        return max(0.0, t - keep_start - removed)
    new_dur = map_time(dur)
    seg_new = []
    acc = 0.0
    for (a, b) in segments:
        seg_new.append((acc, b - a)); acc += (b - a)
    print(f"Durée éditée : {new_dur:.2f}s", flush=True)

    # 2) Mots synchronisés VAD + événements ASS globaux
    cues = extract_srt(src, WORK / "source.srt")
    if args.extra_srt:
        extra = load_srt_file(args.extra_srt)
        print(f"Cues externes fusionnés : {len(extra)}", flush=True)
        cues = sorted(cues + extra, key=lambda c: c[0])
    words = []
    for (t0, t1, txt) in cues:
        lo = int(max(0, (t0 - 0.25) * 100)); hi = int(min(len(sp), (t1 + 0.25) * 100))
        act = [i for i in range(lo, hi) if sp[i]]
        a = (act[0] / 100.0) if act else t0
        b = (act[-1] / 100.0) if act else t1
        if b <= a:
            a, b = t0, max(t1, t0 + 0.1)
        ws = txt.split()
        weights = np.array([max(1, len(re.sub(r"[^\w«»]", "", w))) for w in ws], float)
        edges = a + np.concatenate([[0], np.cumsum(weights / weights.sum() * (b - a))])
        for i, w in enumerate(ws):
            words.append((w, float(edges[i]), float(edges[i+1])))
    events, n_chunks = build_events(words, map_time, args.title_w, args.title_v)
    print(f"Chunks de sous-titres animés : {n_chunks}", flush=True)

    # SRT propre retimé
    srt_out = OUT / f"{args.stem}_sous-titres.srt"
    with open(srt_out, "w", encoding="utf-8") as f:
        for i, (t0, t1, txt) in enumerate(cues, 1):
            f.write(f"{i}\n{srt_time(map_time(t0))} --> {srt_time(map_time(t1))}\n{txt}\n\n")

    # 3) Visuels
    logo = STUDIO / "assets" / "logo_transparent.png"
    watermark = STUDIO / "assets" / "logo_watermark.png"
    if not watermark.exists():
        w = Image.open(logo).convert("RGBA"); w.thumbnail((320, 320))
        sh = Image.new("RGBA", w.size, (0, 0, 0, 170)); sh.putalpha(w.split()[3].point(lambda v: int(v*0.45)))
        sh = sh.filter(ImageFilter.GaussianBlur(5))
        canvas = Image.new("RGBA", (w.size[0]+20, w.size[1]+20), (0, 0, 0, 0))
        canvas.alpha_composite(sh, (10, 12)); canvas.alpha_composite(w, (5, 5))
        canvas.save(watermark)
    endcard = WORK / "endcard.png"; make_endcard(logo, endcard)
    pad = WORK / "pad.wav"; make_pad_wav(pad, dur=2.4)
    CARD_DUR = 2.2

    # 4) Mesure loudnorm puis audio studio
    print("Mesure loudnorm (passe 1/2)…", flush=True)
    meas = measure_loudnorm(src, segments)
    print(f"  LUFS mesuré : {meas['input_i']}  TP : {meas['input_tp']}", flush=True)
    audio_m4a = WORK / "audio_master.m4a"
    print("Audio studio (passe 2/2)…", flush=True)
    render_audio(src, segments, meas, new_dur, pad, CARD_DUR, audio_m4a)

    # 5) Rendu vidéo segment par segment
    seg_files = []
    for i, ((a, b), (nstart, ndur)) in enumerate(zip(segments, seg_new)):
        seg_ass = WORK / f"captions_seg{i}.ass"
        n_ev = write_segment_ass(events, nstart, ndur, seg_ass)
        print(f"Segment {i+1}/{len(segments)} : {a:.2f}s→{b:.2f}s ({n_ev} événements)…", flush=True)
        vf = f"trim=start={a}:end={b},setpts=PTS-STARTPTS,{ENHANCE},ass={seg_ass}:fontsdir={FONTS}"
        if i == 0:
            vf += ",fade=t=in:st=0:d=0.4"
        if i == len(segments) - 1:
            vf += f",fade=t=out:st={max(0.0, ndur-0.5):.2f}:d=0.5"
        wm_fade = "fade=t=in:st=0:d=0.8:alpha=1," if i == 0 else ""
        # settb+setpts : timestamps constants des deux côtés ; shortest=1 : l'overlay
        # s'arrête à la fin du segment (sinon l'image en boucle infinie prolongerait
        # la sortie indéfiniment avec la dernière image répétée).
        graph = (f"[0:v]{vf},settb=AVTB,setpts=N/(30*TB)[v1];"
                 f"[1:v]{wm_fade}fps=30,settb=AVTB,setpts=N/(30*TB)[wm];"
                 "[v1][wm]overlay=W-w-34:30:format=auto:shortest=1,format=yuv420p[vout]")
        seg_out = WORK / f"seg{i}.mp4"; seg_files.append(seg_out)
        run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", str(src),
             "-loop", "1", "-i", str(watermark),
             "-filter_complex", graph, "-map", "[vout]"] + ENC + [str(seg_out)])

    # carte de fin en clip
    card_clip = WORK / "card.mp4"; seg_files.append(card_clip)
    run([FF, "-hide_banner", "-loglevel", "error", "-y", "-loop", "1", "-i", str(endcard),
         "-vf", (f"fps=30,settb=AVTB,setpts=N/(30*TB),trim=end_frame={int(CARD_DUR*30)},setpts=PTS-STARTPTS,"
                 f"fade=t=in:st=0:d=0.5,fade=t=out:st={CARD_DUR-0.6:.2f}:d=0.6,format=yuv420p")]
        + ENC + [str(card_clip)])

    # 6) Assemblage final (copie de flux, rapide)
    lst = WORK / "concat.txt"
    lst.write_text("".join(f"file '{p.resolve()}'\n" for p in seg_files), encoding="utf-8")
    master = OUT / f"{args.stem}_pro_vertical_1080x1920.mp4"
    print("Assemblage du master vertical…", flush=True)
    run([FF, "-hide_banner", "-loglevel", "error", "-y",
         "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(audio_m4a), "-i", str(srt_out),
         "-map", "0:v", "-map", "1:a", "-map", "2:s",
         "-c", "copy", "-c:s", "mov_text",
         "-metadata:s:s:0", "language=fre", "-metadata:s:s:0", "title=Français",
         "-metadata", "title=Vidéo Pro AI — formation premium",
         "-metadata:s:v:0", "language=fre", "-metadata:s:a:0", "language=fre",
         "-movflags", "+faststart", str(master)])
    print(f"Master : {master} ({master.stat().st_size/1e6:.1f} Mo)", flush=True)

    # 7) Version 16:9 plateforme (fond flouté bas-rés upscalé = rapide et propre)
    if args.make_16x9:
        v16 = OUT / f"{args.stem}_pro_16x9_1920x1080.mp4"
        g16 = ("[0:v]split[a][b];"
               "[a]scale=608:1080:flags=lanczos,scale=480:854:flags=bicubic,gblur=sigma=6,"
               "scale=1920:1080:flags=bicubic,eq=brightness=-0.10:saturation=1.05[bg];"
               "[b]scale=608:1080:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:0,format=yuv420p[v]")
        print("Rendu version 16:9 plateforme…", flush=True)
        run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", str(master),
             "-filter_complex", g16, "-map", "[v]", "-map", "0:a", "-map", "0:s?",
             "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
             "-c:a", "copy", "-c:s", "mov_text", "-metadata:s:s:0", "language=fre",
             "-movflags", "+faststart", str(v16)])
        print(f"16:9 : {v16} ({v16.stat().st_size/1e6:.1f} Mo)", flush=True)

    # 8) Couverture
    cover = OUT / f"{args.stem}_couverture_1080x1920.jpg"
    make_cover(src, cover, at=args.cover_at, l1=args.cover_l1, l2=args.cover_l2,
               l3=args.cover_l3, sub=args.cover_sub)
    print(f"Couverture : {cover}", flush=True)
    print("TERMINÉ — livrables dans _studio/output/", flush=True)

if __name__ == "__main__":
    main()
