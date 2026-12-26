import numpy as np,subprocess,scipy.signal as sg,scipy.io.wavfile as wf
SR=48000;D=1089/30;N=int(D*SR);SEG=[(15,48),(61,819),(831,998),(1005,1056)]
r=np.random.default_rng(5)
def T(s):
    f=s*30;o=0
    for a,b in SEG:
        if f<a:return o/30
        if f<=b+1:return(o+f-a)/30
        o+=b-a+1
    return(o+f-1057)/30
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
# ---- MUSIQUE (composition originale, La mineur, 104 bpm) ----
BT=60/104;A0=T(15.2);M=np.zeros((N,2));DR=np.zeros((N,2));PL=np.zeros((N,2))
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
CH={'Am':[57,60,64,71],'F':[53,57,60,67],'C':[55,60,64,67],'G':[55,59,62,69],'Dm':[53,57,62,64],'E':[52,56,59,64]};RT={'Am':33,'F':29,'C':36,'G':31,'Dm':38,'E':28}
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
tS=T(26.58);tB=T(21.8);tE=T(1057/30)
sect(0,T(6.7667),['Am','F'],0);sect(T(6.7667),T(12.9),['Am','F','Dm','E'],1);sect(T(12.98),T(13.7333),['E'],0);sect(T(13.7333),A0,['Am'],1);sect(A0,tB,['F','G','Am'],2);sect(tB,T(25.9),['C','G'],2);sect(T(25.9),tS-.12,['E'],0);sect(T(27.9333),T(30.2),['Am','F'],1);sect(T(30.2),tE,['Am','F','G'],2)
put(M,pad([57,60,64,69,72],D-tE,1600),tE,.75);put(M,bass(33,1.9),tE,.5)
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
put(F,boom(1.4,46),0,.32);P(pop(),.9,.12);P(boom(1.0,50),1.12,.22);W(2.03,.13,.4)
P(pop(),2.86,.14);W(4.4,.16,.5);P(boom(1.2,48),4.45,.34);P(ding(),4.5,.07,.4);W(5.6,.12,.4)
W(6.78,.28,.7)
for i,q in enumerate((7.4,8.3,8.97,9.64)):
    P(clunk(),q,.16,.3,[-.3,.3,-.3,.3][i]);P(pop(),q,.14)
for q in(8.3,8.97,9.64):W(q,.17,.4)
W(10.25,.24,.6);P(boom(1.0,55),10.2,.24)
W(10.75,.2,.55)
for k,q in enumerate((10.85,11.3,11.7,12.1,12.5)):P(tick(1500+90*k),q,.17,.3);P(pop(),q,.12)
for k in range(10):P(tick(2600+k*70,.04),12.52+k*.035,.05)
W(12.35,.18,.6,250,3500);P(boom(1.3,40),12.98,.45);P(buzz(),12.98,.08,.1)
W(13.75,.15,.45);P(pop(),14.24,.12);W(14.74,.12,.4)
W(15.22,.28,.7);P(boom(1.0,55),15.25,.24);P(pop(),15.76,.1);W(16.8,.3,.6);P(boom(1.0,55),16.8,.2);W(18.1,.14,.4)
for k in range(4):P(pop(),18.82+k*.09,.2,0,[-.4,.4,-.4,.4][k])
W(19.62,.13,.4);P(boom(1.3,46),19.66,.3);P(ding(),20.12,.07,.35);W(20.36,.08,.35);W(20.92,.1,.35)
g=glass(60,1.0)[::-1];put(F,g*np.linspace(0,1,len(g))[:,None]**1.5,T(21.8)-.38,.22);P(boom(),21.86,.42,.2);P(pop(),21.88,.22);W(22.24,.15,.3);P(pop(),22.24,.24);P(pop(),22.42,.26);P(ding(987.8,1480),22.46,.11,.5)
W(23.17,.13,.4);P(pop(),24.2,.24);P(ding(),24.5,.12,.35);W(24.9,.12,.35);P(pop(),25.3,.22);P(buzz(),25.56,.12,.1)
W(25.92,.2,.45);put(F,riser(.65),tS-.65,.11);P(boom(),26.58,.6,.2);P(glass(),26.58,.36,.35);P(boom(1.2,38),26.95,.22)
W(27.95,.13,.4);P(pop(),28.62,.1);W(29.08,.28,.6);P(boom(1.0,55),29.1,.22);W(30.2,.14,.4);W(31.55,.2,.3,900,8000)
W(32.0,.15,.4);P(pop(),32.34,.22);P(pop(),32.7,.14);P(pop(),32.86,.14);W(33.5,.1,.35);P(pop(),34.64,.14);put(F,riser(.9),tE-.95,.09)
P(boom(2.0),35.26,.55,.2);g=glass(60,.9)[::-1];put(F,g,tE-.35,.13);P(ding(),35.78,.12,.5);P(tick(1700),36.28,.12,.3)
FX=F+verb(FV,1.9)
# ---- MIXAGE ----
env=lp(np.abs(V).max(1),7,1);duck=1/(1+np.clip(env/.05,0,3)*.42);duck=lp(duck,6,1)[:,None]
rms=lambda x:np.sqrt((x**2).mean());MU*=.105/rms(MU)
act=np.ones(N);i=int(tS*SR);act[i-int(.12*SR):i]=0;act=lp(act,60,1)[:,None]
mix=V+MU*duck*.74*act+FX*.6*(.5+.5*duck)
fo=np.ones(N);n=int(.55*SR);fo[-n:]=np.linspace(1,0,n)**1.5;mix*=fo[:,None]
wf.write('work/mix0.wav',SR,mix.astype(np.float32));wf.write('work/mus.wav',SR,(MU*duck*.74).astype(np.float32));print(20*np.log10([rms(V),rms(MU*duck*.74),rms(FX)]),abs(mix).max())
import re
L=lambda f:float(re.findall(r'I:\s+(-[\d.]+) LUFS',subprocess.run(['bin/ffmpeg','-hide_banner','-i',f,'-af','ebur128=framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr)[-1])
g=0
for _ in range(3):
    subprocess.run(['bin/ffmpeg','-v','error','-y','-i','work/mix0.wav','-af',f'acompressor=threshold=-14dB:ratio=1.6:attack=20:release=200,volume={g}dB,aresample=192000,alimiter=limit=0.8:level=0:attack=3:release=60,aresample=48000','-c:a','pcm_s24le','work/mix.wav'],check=True);l=L('work/mix.wav');g+=-14-l;print(l)
