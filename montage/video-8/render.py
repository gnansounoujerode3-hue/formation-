#!/usr/bin/env python3
"""Reconstructed Video 8 renderer (RGB internal pipeline, no lost mattes required)."""
import argparse
import json
import math
import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path('/home/user/tools/p8')
WORK = ROOT / 'work'
HERE = Path(__file__).resolve().parent
W, H, FPS = 1080, 1920, 30
TL = json.loads((WORK / 'timeline.json').read_text()) if (WORK / 'timeline.json').exists() else json.loads((HERE / 'timeline.json').read_text())
SEG = [tuple(x) for x in TL['segments']]
MAIN = int(TL['main_frames'])
TOTAL = int(TL['total_frames'])
FONT_DIR = WORK / 'fonts'
ASSET_DIR = WORK / 'assets'
CAPTIONS = json.loads((WORK / 'captions.json').read_text()) if (WORK / 'captions.json').exists() else json.loads((HERE / 'captions.json').read_text())


def font(size, weight='Black'):
    return ImageFont.truetype(str(FONT_DIR / f'Montserrat-{weight}.ttf'), int(size))


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def ease(x):
    return 1 - (1 - clamp(x)) ** 3


def source_frame(output_frame):
    if output_frame >= MAIN:
        return None
    offset = 0
    for a, b in SEG:
        n = b - a
        if output_frame < offset + n:
            return a + output_frame - offset
        offset += n
    return None


class SourceReader:
    """Sequential reader for the mostly monotonic output-to-source mapping."""
    def __init__(self, path):
        self.cap = cv2.VideoCapture(str(path))
        self.next_index = 0

    def read(self, index):
        if index < self.next_index:
            self.cap.set(cv2.CAP_PROP_POS_FRAMES, index)
            self.next_index = index
        while self.next_index < index:
            if not self.cap.grab():
                raise RuntimeError(f'Cannot seek to source frame {index}')
            self.next_index += 1
        ok, bgr = self.cap.read()
        if not ok:
            raise RuntimeError(f'Cannot read source frame {index}')
        self.next_index = index + 1
        return cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)

    def release(self):
        self.cap.release()


def grade(frame):
    f = frame.astype(np.float32) / 255.0
    f = np.clip((f - 0.5) * 1.065 + 0.5, 0, 1)
    f = np.clip(f * np.array([1.015, 1.0, 0.985], dtype=np.float32), 0, 1)
    return (f * 255).astype(np.uint8)


def camera(frame, output_frame):
    offset = 0
    seg_no = 0
    for a, b in SEG:
        if output_frame < offset + (b - a):
            break
        offset += b - a
        seg_no += 1
    seg_no = min(seg_no, len(SEG) - 1)
    local = (output_frame - offset) / max(1, SEG[seg_no][1] - SEG[seg_no][0])
    centers = [(0.50, 0.39), (0.50, 0.42), (0.50, 0.40),
               (0.50, 0.39), (0.50, 0.40), (0.50, 0.39)]
    cx, cy = centers[seg_no]
    z = 1.035 + 0.055 * smooth(local)
    if seg_no in (1, 4):
        z = 1.09 - 0.045 * smooth(local)
    h, w = frame.shape[:2]
    M = np.float32([[z, 0, cx * w * (1 - z)], [0, z, cy * h * (1 - z)]])
    return cv2.warpAffine(frame, M, (w, h), flags=cv2.INTER_CUBIC,
                          borderMode=cv2.BORDER_REFLECT)


def overlay(base, overlay_rgba, x=0, y=0, opacity=1.0):
    """Alpha composite an RGBA PIL/numpy overlay onto an RGB uint8 base."""
    if opacity <= 0:
        return base
    ov = np.asarray(overlay_rgba)
    if ov.shape[2] == 4:
        alpha = ov[..., 3:4].astype(np.float32) / 255.0 * opacity
        rgb = ov[..., :3].astype(np.float32)
    else:
        alpha = np.full(ov.shape[:2] + (1,), opacity, dtype=np.float32)
        rgb = ov.astype(np.float32)
    h, w = ov.shape[:2]
    x0, y0 = max(0, int(x)), max(0, int(y))
    x1, y1 = min(W, int(x) + w), min(H, int(y) + h)
    if x1 <= x0 or y1 <= y0:
        return base
    ox0, oy0 = x0 - int(x), y0 - int(y)
    ox1, oy1 = ox0 + (x1 - x0), oy0 + (y1 - y0)
    a = alpha[oy0:oy1, ox0:ox1]
    roi = base[y0:y1, x0:x1].astype(np.float32)
    base[y0:y1, x0:x1] = np.clip(roi * (1 - a) + rgb[oy0:oy1, ox0:ox1] * a, 0, 255).astype(np.uint8)
    return base


def blend(base, over, amount):
    amount = clamp(amount)
    if amount >= 0.999:
        return over
    return np.clip(base.astype(np.float32) * (1 - amount) + over.astype(np.float32) * amount, 0, 255).astype(np.uint8)


def rounded(d, box, radius, fill, outline=None, width=1):
    d.rounded_rectangle(tuple(int(v) for v in box), radius=int(radius), fill=fill,
                        outline=outline, width=int(width))


def text_size(d, text, f):
    box = d.textbbox((0, 0), text, font=f)
    return box[2] - box[0], box[3] - box[1]


def fit_font(d, text, max_width, start, weight='Black', minimum=28):
    for size in range(int(start), int(minimum) - 1, -2):
        f = font(size, weight)
        if text_size(d, text, f)[0] <= max_width:
            return f
    return font(minimum, weight)


def load_logo(dark, width):
    im = Image.open(ASSET_DIR / ('logo-dark.png' if dark else 'logo.png')).convert('RGBA')
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    height = max(1, round(im.height * width / im.width))
    return im.resize((int(width), height), Image.Resampling.LANCZOS)


LOGO_DARK_LARGE = load_logo(True, 570)
LOGO_DARK_END = load_logo(True, 620)
LOGO_DARK_SMALL = load_logo(True, 138)


def gradient_bg(top, bottom, glow=(540, 620), glow_color=(80, 20, 140)):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    t = (yy / (H - 1))[..., None]
    arr = np.array(top, dtype=np.float32) * (1 - t) + np.array(bottom, dtype=np.float32) * t
    dx = (xx - glow[0]) / 650
    dy = (yy - glow[1]) / 650
    g = np.exp(-(dx * dx + dy * dy) * 2.0)[..., None]
    arr += g * np.array(glow_color, dtype=np.float32) * 0.32
    return np.clip(arr, 0, 255).astype(np.uint8)


BRAND_BG = gradient_bg((35, 7, 65), (15, 3, 32), glow_color=(95, 25, 170))
END_BG = gradient_bg((28, 5, 54), (12, 2, 28), glow=(540, 610), glow_color=(105, 25, 180))


def caption_at(t):
    for cue in CAPTIONS:
        if cue['start'] <= t < cue['end']:
            return cue
    return None


def line_width(d, words, f):
    return sum(d.textlength(w['text'], font=f) for w in words) + 16 * max(0, len(words) - 1)


def layout_caption(d, cue):
    # Prefer editorial line breaks, wrapping only when a line is too wide.
    for size in range(54, 31, -2):
        f = font(size, 'Bold')
        lines = []
        for preferred in cue['lines']:
            current = []
            for word in preferred:
                trial = current + [word]
                if current and line_width(d, trial, f) > 900:
                    lines.append(current)
                    current = [word]
                else:
                    current = trial
            if current:
                lines.append(current)
        if len(lines) <= 3 and all(line_width(d, line, f) <= 900 for line in lines):
            return lines, f
    f = font(30, 'Bold')
    return [cue['lines'][0]], f


def draw_caption(frame, output_frame):
    t = output_frame / FPS
    cue = caption_at(t)
    if not cue:
        return frame
    layer = Image.new('RGBA', (W, 390), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    lines, f = layout_caption(d, cue)
    line_h = f.size + 20
    panel_h = 42 + len(lines) * line_h + 22
    rounded(d, (44, 12, 1036, panel_h), 32, (15, 8, 28, 226), (145, 75, 255, 170), 2)
    y = 32
    for line in lines:
        widths = [d.textlength(w['text'], font=f) for w in line]
        total = sum(widths) + 16 * (len(line) - 1)
        x = (W - total) / 2
        for word, width in zip(line, widths):
            active = t >= word['start'] - 0.025
            current = active and t < word['end'] + 0.08
            color = (190, 133, 255, 255) if current else ((255, 255, 255, 255) if active else (190, 185, 205, 255))
            d.text((int(x), y), word['text'], font=f, fill=color,
                   stroke_width=2, stroke_fill=(20, 5, 35, 255))
            x += width + 16
        y += line_h
    alpha = min(clamp((t - cue['start']) / 0.10), clamp((cue['end'] - t) / 0.10))
    return overlay(frame, np.array(layer), 0, 1370, alpha)


def scene_alpha(f, a, b, fade=6):
    return clamp(min((f - a) / fade, (b - f) / fade, 1.0))


def draw_badge(frame, f):
    if 357 <= f < 410 or 870 <= f < 917:
        return frame
    layer = Image.new('RGBA', (190, 190), (0, 0, 0, 0))
    rounded(ImageDraw.Draw(layer), (5, 5, 185, 185), 38, (25, 7, 48, 190), (145, 75, 255, 130), 2)
    layer.alpha_composite(LOGO_DARK_SMALL, ((190 - LOGO_DARK_SMALL.width) // 2, (190 - LOGO_DARK_SMALL.height) // 2))
    return overlay(frame, np.array(layer), 846, 54, 0.92)


def draw_laptop(frame, f):
    a, b = 42, 155
    if not a <= f < b:
        return frame
    q = (f - a) / (b - a)
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    rounded(d, (74, 250, 1006, 1110), 42, (20, 8, 38, 230), (157, 92, 255, 190), 3)
    d.text((122, 302), 'LE MONTAGE', font=font(54), fill=(255, 255, 255, 255))
    d.text((122, 372), 'PREND DU TEMPS', font=font(54), fill=(190, 133, 255, 255))
    items = [('ENREGISTREMENT', '02:14'), ('MONTAGE', '04:36'), ('EFFETS', '03:18')]
    for i, (name, value) in enumerate(items):
        y = 510 + i * 174
        rounded(d, (122, y, 958, y + 132), 24, (50, 25, 76, 235))
        d.text((156, y + 26), name, font=font(30, 'Bold'), fill=(255, 255, 255, 255))
        d.text((790, y + 26), value, font=font(36), fill=(190, 133, 255, 255))
        rounded(d, (156, y + 88, 900, y + 102), 7, (105, 65, 145, 180))
        rounded(d, (156, y + 88, 156 + int(744 * (0.35 + 0.65 * q)), y + 102), 7, (157, 82, 255, 255))
    return overlay(frame, np.array(layer), opacity=scene_alpha(f, a, b, 8))


def draw_shatter(frame, f):
    a, b = 267, 341
    if not a <= f < b:
        return frame
    q = (f - a) / (b - a)
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i, (txt, y) in enumerate([('MONTAGE', 310), ('EFFETS', 610), ('ILLUSTRATIONS', 910)]):
        dx = math.sin(q * 8 + i) * 70 * q
        dy = (i - 1) * 90 * q
        fnt = fit_font(d, txt, 850, 70)
        tw, th = text_size(d, txt, fnt)
        rounded(d, (80 + dx, y + dy, 1000 + dx, y + th + 70 + dy), 28,
                (30, 10, 52, 232), (174, 104, 255, 180), 2)
        d.text((110 + dx, y + 24 + dy), txt, font=fnt, fill=(255, 255, 255, 255))
    return overlay(frame, np.array(layer), opacity=scene_alpha(f, a, b))


def brand_scene(frame, f, a, b, label):
    if not a <= f < b:
        return frame
    im = Image.fromarray(BRAND_BG.copy()).convert('RGBA')
    decor = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(decor)
    for i in range(12):
        x = int((i * 173 + f * 5) % (W + 300)) - 150
        y = 120 + (i % 4) * 390
        d.ellipse((x, y, x + 180, y + 180), fill=(108, 35, 190, 35))
    im = Image.alpha_composite(im, decor)
    im.alpha_composite(LOGO_DARK_LARGE, ((W - LOGO_DARK_LARGE.width) // 2, 300))
    d = ImageDraw.Draw(im)
    fnt = fit_font(d, label, 900, 76)
    tw, _ = text_size(d, label, fnt)
    d.text(((W - tw) / 2, 960), label, font=fnt, fill=(255, 255, 255, 255))
    tag = 'VOS VIDÉOS. NOTRE SAVOIR-FAIRE.'
    tf = font(30, 'Bold')
    tw, _ = text_size(d, tag, tf)
    d.text(((W - tw) / 2, 1100), tag, font=tf, fill=(197, 151, 255, 255))
    return blend(frame, np.array(im.convert('RGB')), scene_alpha(f, a, b, 7))


def draw_cards(frame, f, a, b, mode='send'):
    if not a <= f < b:
        return frame
    q = (f - a) / max(1, b - a)
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    if mode == 'send':
        d.text((90, 260), 'VOTRE VIDÉO', font=font(60), fill=(255, 255, 255, 255))
        d.text((90, 350), 'EN MAIN, NOTRE SAVOIR-FAIRE', font=font(30, 'Bold'), fill=(190, 133, 255, 255))
        cards = [('01', 'ENVOYEZ', (87, 42, 130, 240)),
                 ('02', 'TRANSFORMATION', (111, 40, 190, 245)),
                 ('03', 'VIDÉO PRO', (145, 70, 255, 245))]
        for i, (title, subtitle, col) in enumerate(cards):
            x = 90 + i * 320 + int(30 * math.sin(q * 5 + i))
            y = 600 + i * 190
            rounded(d, (x, y, x + 280, y + 150), 28, col, (210, 170, 255, 180), 2)
            d.text((x + 24, y + 22), title, font=font(42), fill=(255, 255, 255, 255))
            d.text((x + 24, y + 88), subtitle, font=fit_font(d, subtitle, 230, 23), fill=(255, 255, 255, 255))
    else:
        d.text((90, 260), 'LE RÉSULTAT', font=font(60), fill=(255, 255, 255, 255))
        d.text((90, 350), 'AVANT / APRÈS', font=font(34, 'Bold'), fill=(190, 133, 255, 255))
        for x, title, subtitle, col in [(80, 'AVANT', 'VIDÉO BRUTE', (60, 30, 80, 240)),
                                        (560, 'APRÈS', 'RENDU PROFESSIONNEL', (123, 40, 210, 245))]:
            y = 570 + int(25 * math.sin(q * 5 + x))
            rounded(d, (x, y, x + 440, y + 500), 34, col, (210, 170, 255, 190), 3)
            d.text((x + 35, y + 50), title, font=font(60), fill=(255, 255, 255, 255))
            d.text((x + 35, y + 150), subtitle, font=fit_font(d, subtitle, 370, 30), fill=(255, 255, 255, 255))
            d.text((x + 35, y + 340), 'VIDÉO PRO AI', font=font(28, 'Bold'), fill=(220, 190, 255, 255))
        d.text((475, 790), '→', font=font(70), fill=(255, 255, 255, 255))
    return overlay(frame, np.array(layer), opacity=scene_alpha(f, a, b, 7))


def end_card(f):
    im = Image.fromarray(END_BG.copy()).convert('RGBA')
    decor = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(decor)
    for r in range(700, 80, -35):
        alpha = int(2 + 12 * (1 - r / 700))
        d.ellipse((540 - r, 610 - r, 540 + r, 610 + r), outline=(145, 70, 255, alpha), width=3)
    im = Image.alpha_composite(im, decor)
    im.alpha_composite(LOGO_DARK_END, ((W - LOGO_DARK_END.width) // 2, 230))
    d = ImageDraw.Draw(im)
    tag = 'VOS VIDÉOS. NOTRE SAVOIR-FAIRE.'
    tf = font(30, 'Bold')
    tw, _ = text_size(d, tag, tf)
    d.text(((W - tw) / 2, 930), tag, font=tf, fill=(197, 151, 255, 255))
    appear = ease((f - MAIN - 12) / 18)
    if appear > 0:
        button = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        bd = ImageDraw.Draw(button)
        bw = int(850 * appear)
        x = (W - bw) // 2
        rounded(bd, (x, 1320, x + bw, 1460), 34, (123, 0, 255, 255), (190, 133, 255, 255), 3)
        if appear > 0.75:
            label = 'REJOINS LA FORMATION  →'
            bf = fit_font(bd, label, max(20, bw - 60), 40)
            tw, _ = text_size(bd, label, bf)
            bd.text(((W - tw) / 2, 1360), label, font=bf, fill=(255, 255, 255, 255))
        im = Image.alpha_composite(im, button)
        d = ImageDraw.Draw(im)
    footer = 'DES VIDÉOS PROFESSIONNELLES, SANS PERDRE DU TEMPS.'
    ff = font(24, 'Bold')
    tw, _ = text_size(d, footer, ff)
    d.text(((W - tw) / 2, 1630), footer, font=ff, fill=(210, 180, 255, 255))
    return np.array(im.convert('RGB'))


def render_frame(reader, output_frame):
    f = output_frame
    if f >= MAIN:
        end = end_card(f)
        if f < MAIN + 8:
            base = camera(grade(reader.read(source_frame(MAIN - 1))), MAIN - 1)
            return blend(base, end, smooth((f - MAIN) / 8))
        return end
    src = source_frame(f)
    frame = camera(grade(reader.read(src)), f)
    frame = draw_laptop(frame, f)
    frame = draw_shatter(frame, f)
    frame = brand_scene(frame, f, 357, 410, 'DÉCOUVRE LA DIFFÉRENCE')
    frame = draw_cards(frame, f, 488, 562, 'send')
    frame = brand_scene(frame, f, 870, 917, 'JE TE RECOMMANDE')
    frame = draw_cards(frame, f, 1058, 1177, 'result')
    frame = draw_badge(frame, f)
    frame = draw_caption(frame, f)
    # A restrained violet flash hides hard editorial cuts.
    for cut in (169, 355, 563, 760, 971):
        if cut <= f < cut + 3:
            flash = np.full_like(frame, (225, 205, 255))
            frame = blend(frame, flash, 0.16 * (1 - (f - cut) / 3))
    return frame


def contact_sheet(reader, frames, path):
    thumbs = []
    for f in frames:
        im = render_frame(reader, f)
        im = cv2.resize(im, (270, 480), interpolation=cv2.INTER_AREA)
        cv2.putText(im, f'{f}  {f / FPS:.1f}s', (8, 28), cv2.FONT_HERSHEY_SIMPLEX, .55, (0, 255, 255), 2, cv2.LINE_AA)
        thumbs.append(im)
    rows = []
    for i in range(0, len(thumbs), 4):
        row = thumbs[i:i + 4]
        while len(row) < 4:
            row.append(np.zeros_like(thumbs[0]))
        rows.append(np.concatenate(row, axis=1))
    sheet = np.concatenate(rows, axis=0)
    cv2.imwrite(str(path), cv2.cvtColor(sheet, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 93])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('mode', choices=['sheet', 'video'])
    ap.add_argument('--frames', default='0,100,300,380,520,890,1100,1210,1230,1295')
    ap.add_argument('--start', type=int, default=0)
    ap.add_argument('--end', type=int, default=TOTAL)
    ap.add_argument('--output', default=str(WORK / 'silent.mp4'))
    args = ap.parse_args()
    reader = SourceReader(ROOT / 'raw.mp4')
    try:
        if args.mode == 'sheet':
            frames = [int(x) for x in args.frames.split(',') if x.strip()]
            contact_sheet(reader, frames, Path(args.output))
            print('SHEET', args.output)
            return
        end = min(args.end, TOTAL)
        cmd = ['/home/user/tools/ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
               '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'fast',
               '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', args.output]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        try:
            for f in range(args.start, end):
                proc.stdin.write(render_frame(reader, f).tobytes())
                if f % 30 == 0:
                    print(f'FRAME {f}/{end}', flush=True)
        finally:
            if proc.stdin:
                proc.stdin.close()
            code = proc.wait()
        if code:
            raise SystemExit(code)
        print('VIDEO', args.output)
    finally:
        reader.release()


if __name__ == '__main__':
    main()
