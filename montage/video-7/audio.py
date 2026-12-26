import numpy as np,subprocess,scipy.signal as sg,scipy.io.wavfile as wf
SR=48000;D=1291/30;N=int(D*SR);SEG=[(36,238),(244,432),(472,672),(684,908),(928,1022),(1050,1144),(1152,1359)]
r=np.random.default_rng(5)
def T(s):
    f=s*30;o=0
    for a,b in SEG:
        if f<a:return o/30
        if f<=b+1:return(o+f-a)/30
        o+=b-a+1
    return(o+f-1362)/30
def lp(x,f,o=2):return sg.sosfilt(sg.butter(o,f,'lp',fs=SR,output='sos'),x,axis=0)
def hp(x,f,o=2):return sg.sosfilt(sg.butter(o,f,'hp',fs=SR,output='sos'),x,axis=0)
def bp(x,a,b):return sg.sosfilt(sg.butter(2,[a,b],'bp',fs=SR,output='sos'),x,axis=0)
tt=lambda d:np.arange(int(d*SR))/SR
def put(B,x,t,g=1,pan=0):
    i=int(t*SR)
    if x.ndim==1:x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.2
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n>0:B[i:i+n]+=x[:n]*g
def verb(x,d=1.8,dark=5000):
    n=int(d*3*SR/2);t=np.arange(n)/SR;ir=r.normal(0,1,(n,2))*np.exp(-t*6.9/d)[:,None];ir=lp(hp(ir,250),dark);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum(0))
    return np.stack([sg.fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1)
# ---- VOIX ----
subprocess.run(['bin/ffmpeg','-v','error','-y','-i','work/voix.wav','-af','highpass=f=75,pan=stereo|c0=c0|c1=c0','-ar','48000','-ac','2','-c:a','pcm_f32le','work/v0.wav'],check=True)
_,v=wf.read('work/v0.wav');V=np.zeros((N,2));o=0;fd=int(.012*SR)
for a,b in SEG:
    x=v[a*1600:(b+1)*1600].copy();w=np.linspace(0,1,fd)[:,None];x[:fd]*=w;x[-fd:]*=w[::-1];V[o:o+len(x)]+=x[:N-o];o+=(b-a+1)*1600
wf.write('work/v1.wav',SR,V.astype(np.float32))
subprocess.run(['bin/ffmpeg','-v','error','-y','-i','work/v1.wav','-af','equalizer=f=260:t=q:w=1:g=-2.5,equalizer=f=120:t=q:w=.9:g=2,equalizer=f=3600:t=q:w=1:g=2.2,treble=g=2.5:f=9500,deesser=i=0.35,acompressor=threshold=-24dB:ratio=3:attack=6:release=110:makeup=5dB,acompressor=threshold=-12dB:ratio=4:attack=2:release=60,volume=-2.5dB,alimiter=limit=0.7:level=0','-ar','48000','-c:a','pcm_f32le','work/v2.wav'],check=True)
_,V=wf.read('work/v2.wav');V=np.pad(V,((0,max(0,N-len(V))),(0,0)))[:N].astype(float);V*=.122/np.sqrt((V**2).mean())
# ---- MUSIQUE (composition originale, La mineur premium, 106 bpm) ----
BT=60/106;A0=T(23.05);M=np.zeros((N,2));DR=np.zeros((N,2));PL=np.zeros((N,2))
hz=lambda m:440*2**((m-69)/12)
def pad(ns,d,fc):
    t=tt(d);x=np.zeros((len(t),2))
    for n in ns:
        for k in range(5):
            f=hz(n)*2**(r.normal(0,5)/1200);w=sg.sawtooth(2*np.pi*(f*t+r.random()));q=r.random();x[:,0]+=w*q;x[:,1]+=w*(1-q)
    e=np.minimum(1,t/.35)*np.minimum(1,(d-t)/.45);return lp(x,fc,4)*e[:,None]/len(ns)/3
def bass(n,d):
    t=tt(d);f=hz(n);x=np.sin(2*np.pi*f*t)+.35*np.tanh(3*np.sin(2*np.pi*f*t))+.12*np.sin(4*np.pi*f*t);return x*np.minimum(1,t/.008)*np.exp(-t*2.2)*np.minimum(1,(d-t)/.03)
def pluck(n,b=1):
    t=tt(.9);f=hz(n);x=np.sin(2*np.pi*f*t+1.8*b*np.exp(-t*14)*np.sin(2*np.pi*2*f*t))+.3*np.sin(2*np.pi*f*2.003*t)*np.exp(-t*9);return x*np.exp(-t*6)*np.minimum(1,t/.002)
def kick():
    t=tt(.35);return np.sin(2*np.pi*(46*t+95/32*(1-np.exp(-t*32))))*np.exp(-t*11)+.12*hp(r.normal(0,1,len(t)),2500)*np.exp(-t*220)
def hat():t=tt(.07);return hp(r.normal(0,1,len(t)),8000)*np.exp(-t*75)
def clap():t=tt(.3);return bp(r.normal(0,1,len(t)),900,4200)*(np.exp(-t*26)+.5*np.exp(-np.abs(t-.012)*400))
CH={'Am9':[57,60,64,71],'Fmaj7':[53,57,60,64],'C':[52,55,60,64],'G':[50,55,59,62],'Em9':[52,59,62,66],'Dm9':[50,57,60,64]};RT={'Am9':33,'Fmaj7':29,'C':36,'G':31,'Em9':28,'Dm9':38}
def sect(t0,t1,seq,lvl,start=None):
    s=start if start is not None else t0;i=0
    while s<t1-.05:
        c=seq[i%len(seq)];d=min(4*BT,t1-s);put(M,pad(CH[c],d+.35,(520,900,1500)[lvl]),s,(.5,.55,.6)[lvl])
        for b in range(8):
            q=s+b*BT/2
            if q>=t1-.02:break
            if b in((0,3,6) if lvl else(0,4)):put(M,bass(RT[c],BT*(1.3 if lvl else 1.8)),q,.34)
            if lvl>=1 and b in((0,4) if lvl==1 else (0,3,4)):put(DR,kick(),q,.62)
            if lvl==2 and b in(2,6):put(DR,clap(),q,.10)
            if lvl>=1 and b%2:put(DR,hat(),q,.05,.25)
            for h in(0,1):
                k=b*2+h;nn=CH[c][(k*3)%4]+12+(12 if k%5==4 else 0)
                if lvl==0 and k%2:continue
                if q+h*BT/4<t1:put(PL,pluck(nn,.6+.4*lvl),q+h*BT/4,(.05,.06,.075)[lvl]*(1 if k%4==0 else .65),[-.5,.5,-.2,.35][k%4])
        s+=4*BT;i+=1
tS=T(37.24);tE=T(1362/30)
sect(0,T(6.52),['Am9','Fmaj7'],0);sect(T(6.52),T(10.32),['Em9','Am9'],1);sect(T(10.32),T(14.4),['Am9','G'],1);sect(T(14.4),T(19.46),['Fmaj7','C'],1);sect(T(19.46),T(20.5),['Em9'],0);sect(T(20.5),T(22.4),['Am9'],1);sect(T(22.4),T(26.04),['Am9','Fmaj7','C','G'],2);sect(T(26.04),T(28.26),['C','Fmaj7'],2);sect(T(28.26),T(30.3),['Dm9','Fmaj7'],2);sect(T(30.3),T(34.1),['G','Em9'],1);sect(T(34.1),tS,['Fmaj7','C'],2);sect(tS,T(38.63),['Am9'],0);sect(T(38.63),tE,['Am9','Fmaj7','C'],2)
put(M,pad([57,60,64,71,76],D-tE,1600),tE,.75);put(M,bass(33,1.9),tE,.5)
MU=M+PL+verb(PL,2.2)*.55+verb(M,2.0,3500)*.22;side=np.ones(N)
MU=hp(MU,32)+DR+verb(DR,.8)*.10
# ---- EFFETS ----
F=np.zeros((N,2));FV=np.zeros((N,2))
def whoosh(d=.55,a=300,b=5000,pk=.6):
    n=int(d*SR);x=r.normal(0,1,n);t=np.linspace(0,1,n);e=np.where(t<pk,(t/pk)**2.4,((1-t)/(1-pk))**1.6);out=np.zeros(n);K=14
    for k in range(K):
        c=a*(b/a)**(k/(K-1));w=np.exp(-((t*1.15-(k/(K-1)))*5)**2);out+=bp(x,c*.8,min(c*1.25,20000))*w
    x=out*e;x/=abs(x).max();p=np.linspace(-.7,.7,n);return np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)
def boom(d=1.8,f=42):
    t=tt(d);return np.tanh(1.6*np.sin(2*np.pi*(f*t+70/18*(1-np.exp(-t*18))))*np.exp(-t*2.8))+.25*lp(r.normal(0,1,len(t)),900)*np.exp(-t*14)
def glass(n=70,d=1.4):
    x=np.zeros((int(d*SR),2))
    for k in range(n):
        s=r.exponential(.17) if k>14 else r.random()*.02;q=tt(.05+r.random()*.35)
        f=r.uniform(2200,9500);g=(np.sin(2*np.pi*f*q)+.6*np.sin(2*np.pi*f*1.59*q)+.35*np.sin(2*np.pi*f*2.41*q))*np.exp(-q*r.uniform(14,55))*r.uniform(.2,1)*np.exp(-s*2.2);i=int(s*SR);m=min(len(q),len(x)-i)
        if m>0:p=r.random();x[i:i+m,0]+=g[:m]*p;x[i:i+m,1]+=g[:m]*(1-p)
    q=tt(d);x+=(hp(r.normal(0,1,len(q)),3200)*np.exp(-q*26)*1.5)[:,None];return x/abs(x).max()
def tick(f=1900,d=.09):t=tt(d);return(np.sin(2*np.pi*f*t)*np.exp(-t*70)+.5*np.sin(2*np.pi*f*.5*t)*np.exp(-t*45))*np.minimum(1,t/.001)
def pop():t=tt(.13);return np.sin(2*np.pi*(320*t+38*(1-np.exp(-t*30))/3))*np.exp(-t*30)
def ding(a=1318.5,b=1975.5):
    x=np.zeros(int(.9*SR));
    for i,f in enumerate((a,b)):t=tt(.8);y=(np.sin(2*np.pi*f*t)+.25*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*12))*np.exp(-t*7);k=int(i*.075*SR);x[k:k+len(y)]+=y[:len(x)-k]
    return x
def buzz():t=tt(.26);return lp(sg.sawtooth(2*np.pi*118*t)+sg.sawtooth(2*np.pi*124*t),1300)*np.minimum(1,t/.004)*np.exp(-t*9)
def riser(d):
    t=tt(d);u=t/d;ph=2*np.pi*np.cumsum(180*4**(u*1.0))/SR;x=(sg.sawtooth(ph)*.25+hp(r.normal(0,1,len(t)),1500)*.6)*u**2.6;return lp(x,7000)
def clunk():t=tt(.22);return np.sin(2*np.pi*150*t)*np.exp(-t*38)+.7*bp(r.normal(0,1,len(t)),1200,5200)*np.exp(-t*110)+.4*np.sin(2*np.pi*2340*t)*np.exp(-t*60)
def P(x,s,g,w=0,pan=0):put(F,x,T(s),g,pan);put(FV,x,T(s),g*w,pan)
def W(s,g=.2,d=.55,a=300,b=5000):put(F,whoosh(d,a,b),T(s)-d*.6,g)
put(F,boom(1.4,46),0,.3)
# profil : carte qui entre, badge « ? », sortie
W(1.2,.2,.5);P(tick(1800,.06),1.52,.09,.3);P(tick(1800,.06),1.66,.09,.3)
P(pop(),6.92,.13,0,.3);P(ding(1568,2093),6.95,.05,.5)
W(7.72,.12,.4);W(8.3,.08,.35)
# tour : les boites s'empilent au rythme des mots
W(10.32,.24,.55);P(clunk(),10.42,.16,.3)
for q,g in ((10.64,.17),(11.66,.19),(12.36,.21),(13.1,.23)):P(clunk(),q,g,.3)
P(clunk(),13.62,.26,.3);P(boom(1.1,48),13.64,.16)
P(clunk(),14.0,.3,.3);P(boom(1.2,44),14.02,.22);P(tick(900,.05),14.12,.07,.3)
# bascule vers le portail
W(17.24,.12,.4);P(pop(),18.52,.1);W(19.3,.14,.45)
# portail : aspiration, flash, sortie, pulse de l'anneau
W(19.46,.24,.7,250,6000);put(F,riser(.85),T(19.68),.1)
P(boom(1.0,55),20.42,.3);P(ding(1318.5,1975.5),20.45,.06,.4);W(20.5,.2,.5)
P(ding(1568,2093),21.74,.06,.5);P(tick(2400,.05),21.76,.06,.4)
# montee premium puis sceau d'or
put(F,glass(50,1.6),T(23.45),.1);put(F,riser(.5),T(25.26)-.5,.08)
P(boom(1.2,50),25.26,.34);P(clunk(),25.28,.1,.3);P(ding(2093,2637),25.3,.06,.5)
# cinema : barres coulissantes et perforations
W(26.04,.22,.5);P(clunk(),26.12,.11,.3)
for q in(26.35,26.95,27.55):P(tick(2400,.04),q,.05,.2)
# HUD : bips de suivi
W(28.26,.18,.6,500,8000);put(F,glass(30,.8),T(28.3),.08)
P(tick(2800,.05),28.38,.07,.3);P(tick(3200,.05),28.72,.06,.3);P(tick(2600,.05),29.16,.06,.3)
# illustrations qui se dessinent
W(29.44,.09,.3)
for k in range(5):P(tick(1050+140*k,.04),29.46+k*.18,.075,.2)
P(ding(1760,2217),30.24,.05,.4)
# portrait encadre : cadre, signature, empreinte
W(31.18,.1,.45);P(pop(),31.76,.07)
put(F,glass(22,.7),T(33.52),.06);P(ding(1760,2349),33.54,.06,.5)
# dimension : chatoiement de la separation des couches
W(36.3,.16,.5);put(F,riser(.8),T(36.85),.07);put(F,glass(35,1.0),T(36.9),.09);P(boom(1.1,44),36.92,.18)
# avions de papier
W(38.63,.22,.6)
for k in range(5):W(39.15+k*.62,.07,.35,700,2600)
W(42.6,.1,.4);P(ding(1318.5,1760),44.8,.05,.4)
# carte de fin
put(F,riser(.5),tE-.52,.07);P(boom(2.0),45.4,.5,.2);W(45.4,.15,.45);W(45.48,.18,.6);P(pop(),46.02,.16);P(ding(),46.06,.09,.5)
FX=F+verb(FV,1.9)
# ---- MIXAGE ----
env=lp(np.abs(V).max(1),7,1);duck=1/(1+np.clip(env/.05,0,3)*.42);duck=lp(duck,6,1)[:,None]
rms=lambda x:np.sqrt((x**2).mean());MU*=.105/rms(MU)
act=np.ones(N);i=int(tS*SR);pass;act=lp(act,60,1)[:,None]
mix=V+MU*duck*.74*act+FX*.6*(.5+.5*duck)
fo=np.ones(N);n=int(.55*SR);fo[-n:]=np.linspace(1,0,n)**1.5;mix*=fo[:,None]
wf.write('work/mix0.wav',SR,mix.astype(np.float32));wf.write('work/mus.wav',SR,(MU*duck*.74).astype(np.float32));print(20*np.log10([rms(V),rms(MU*duck*.74),rms(FX)]),abs(mix).max())
import re
L=lambda f:float(re.findall(r'I:\s+(-[\d.]+) LUFS',subprocess.run(['bin/ffmpeg','-hide_banner','-i',f,'-af','ebur128=framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr)[-1])
g=0
for _ in range(3):
    subprocess.run(['bin/ffmpeg','-v','error','-y','-i','work/mix0.wav','-af',f'acompressor=threshold=-14dB:ratio=1.6:attack=20:release=200,volume={g}dB,aresample=192000,alimiter=limit=0.8:level=0:attack=3:release=60,aresample=48000','-c:a','pcm_s24le','work/mix.wav'],check=True);l=L('work/mix.wav');g+=-14-l;print(l)
