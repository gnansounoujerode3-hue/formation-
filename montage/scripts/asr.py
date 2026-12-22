from faster_whisper import WhisperModel
import json
m=WhisperModel('whisper',device='cpu',compute_type='int8')
s,i=m.transcribe('work/raw16.wav',language='fr',word_timestamps=True,beam_size=5,initial_prompt="Francs CFA, vidéos IA, Vidéo Pro AI, abonnements, formation.")
W=[]
for g in s:
    print(round(g.start,2),round(g.end,2),g.text)
    for w in g.words: W.append([w.word.strip(),round(w.start,2),round(w.end,2),round(w.probability,2)])
json.dump(W,open('work/words.json','w'),ensure_ascii=False)
print(' '.join(f"{w[0]}[{w[1]}-{w[2]}]" for w in W))
