import soundfile as sf,numpy as np,json,sys
from scipy.signal import butter,sosfiltfilt
A=sys.argv[1]
v,sr=sf.read(A+'/voix.flac');m,_=sf.read(A+'/musique.flac');x,_=sf.read(A+'/bruitages.flac');mx,_=sf.read(A+'/mix-final.flac')
bp=lambda s:sosfiltfilt(butter(3,[300/24000,4000/24000],'band',output='sos'),s.mean(1))
db=lambda s:10*np.log10((s**2).mean()+1e-12)
V,M,X=bp(v),bp(m),bp(x)
from faster_whisper import WhisperModel
import subprocess;subprocess.run(['./ffmpeg','-v','error','-y','-i',A+'/mix-final.flac','-ac','1','-ar','16000','work/q.wav'])
s,_=WhisperModel('whisper',device='cpu',compute_type='int8').transcribe('work/q.wav',language='fr',word_timestamps=True,initial_prompt="Francs CFA, vidéos IA, Vidéo Pro AI, abonnements, formation.")
for g in s:
    for w in g.words:
        a,b=int(w.start*sr),max(int(w.end*sr),int(w.start*sr)+2400); r=db(V[a:b]); n=10*np.log10(10**(db(M[a:b])/10)+10**(db(X[a:b])/10))
        if r-n<8 or w.probability<.6: print(f"{w.word.strip():16s} f{w.start*30:.0f} voix-fond={r-n:.1f}dB music={db(M[a:b]):.0f} fx={db(X[a:b]):.0f} p={w.probability:.2f}")
t=np.arange(0,len(v)//sr,1)
print('music dB/s',[int(db(M[i*sr:(i+1)*sr])) for i in t]);print('fx dB/s',[int(db(X[i*sr:(i+1)*sr])) for i in t]);print('voice dB/s',[int(db(V[i*sr:(i+1)*sr])) for i in t])
h=lambda s,lo,hi:db(sosfiltfilt(butter(3,[lo/24000,hi/24000],'band',output='sos'),s.mean(1)))
print('sibilance 5-9k rel 300-3k',round(h(v,5000,9000)-h(v,300,3000),1),'low 80-200',round(h(v,80,200)-h(v,300,3000),1))
r,rs=sf.read('work/ref48.wav');print('ref sib',round(h(r,5000,9000)-h(r,300,3000),1),'low',round(h(r,80,200)-h(r,300,3000),1))
d=np.abs(np.diff(v.mean(1)));k=np.where(d>12*np.sqrt((np.convolve(d**2,np.ones(960)/960,'same'))))[0];print('clicks',sorted({round(i/sr*30) for i in k}))
print('peak',np.abs(mx).max(),'DC',mx.mean(0))
