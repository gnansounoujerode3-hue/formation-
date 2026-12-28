import sys,json
from faster_whisper import WhisperModel
m=WhisperModel('whisper',device='cpu',compute_type='int8')
for wav,out in zip(sys.argv[1::2],sys.argv[2::2]):
    s,_=m.transcribe(wav,language='fr',word_timestamps=True,beam_size=5,initial_prompt="Vidéo Pro AI, produits digitaux, ebooks, templates, formations, personnage virtuel ultra réaliste, publicités.")
    W=[[w.word.strip(),round(w.start,2),round(w.end,2),round(w.probability,2)] for g in s for w in g.words]
    json.dump(W,open(out,'w'),ensure_ascii=False); print(out,' '.join(f"{w[0]}[{w[1]}-{w[2]}]" for w in W),flush=True)
