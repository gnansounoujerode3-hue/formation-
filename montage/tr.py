from faster_whisper import WhisperModel
import json
m=WhisperModel('whisper',device='cpu',compute_type='int8')
for f,l in (('raw','fr'),('ref','en')):
    s,_=m.transcribe(f'work/{f}.wav',language=l,word_timestamps=True,beam_size=5,initial_prompt='Vidéo Pro AI, FCFA, vidéos IA.' if l=='fr' else None)
    w=[(round(x.start,2),round(x.end,2),x.word.strip()) for g in s for x in g.words]
    json.dump(w,open(f'work/{f}_words.json','w'),ensure_ascii=False)
    print(f,' '.join(f'{a}:{c}' for a,b,c in w))
