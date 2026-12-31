#!/usr/bin/env python3
"""Transcription Vosk -> SRT horodaté (secours quand un passage n'a pas de sous-titres).

Usage :
    .venv/bin/python _studio/transcribe.py audio.wav fr > sortie.srt

Le WAV doit être mono 16 kHz (extrait avec :
    ffmpeg -i video.mp4 -vn -ac 1 -ar 16000 audio.wav).
Les mots sont regroupés en cues de 1 a 4 mots / <= 90 caracteres.
"""
import json
import sys
import wave
from pathlib import Path

MODELS = Path(__file__).resolve().parent / "models"
MODEL_NAMES = {"fr": "vosk-model-small-fr-0.22",
               "en": "vosk-model-small-en-us-0.15"}


def transcribe(wav_path, lang="fr"):
    from vosk import Model, KaldiRecognizer
    model_dir = MODELS / MODEL_NAMES.get(lang, MODEL_NAMES["fr"])
    if not model_dir.exists():
        raise SystemExit(f"Modèle introuvable : {model_dir}\n"
                         f"Téléchargez le modèle Vosk et décompressez-le dans {MODELS}")
    model = Model(str(model_dir))
    w = wave.open(str(wav_path))
    if w.getnchannels() != 1 or w.getframerate() != 16000:
        raise SystemExit("Le WAV doit être mono 16 kHz.")
    rec = KaldiRecognizer(model, w.getframerate())
    rec.SetWords(True)
    while True:
        data = w.readframes(4000)
        if not data:
            break
        rec.AcceptWaveform(data)
    words = json.loads(rec.FinalResult()).get("result", [])
    return [(x["start"], x["end"], x["word"]) for x in words]


def to_srt(words, max_words=4, max_chars=90):
    cues, cur = [], []

    def flush():
        if cur:
            cues.append((cur[0][0], cur[-1][1], " ".join(w for _, _, w in cur)))

    for w in words:
        cur.append(w)
        text = " ".join(x[2] for x in cur)
        if len(cur) >= max_words or len(text) >= max_chars or w[2][-1:] in ".?!":
            flush(); cur = []
    flush()

    def ts(t):
        h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
        return f"{h:02d}:{m:02d}:{s:06.3f}".replace(".", ",")

    return "\n\n".join(f"{i}\n{ts(a)} --> {ts(b)}\n{txt}"
                       for i, (a, b, txt) in enumerate(cues, 1))


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    wav = sys.argv[1]
    lang = sys.argv[2] if len(sys.argv) > 2 else "fr"
    print(to_srt(transcribe(wav, lang)))
