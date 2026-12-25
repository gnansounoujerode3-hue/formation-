import numpy as np,subprocess,scipy.signal as sg,scipy.io.wavfile as wf
SR=48000;D=1230/30;N=int(D*SR);SEG=[(20,118),(146,226),(255,401),(410,454),(473,607),(615,668),(691,935),(944,1007),(1019,1116),(1129,1238),(1244,1312)]
r=np.random.default_rng(5)
def T(s):
    f=s*30;o=0
    for a,b in SEG:
        if f<a:return o/30
        if f<=b+1:return(o+f-a)/30
        o+=b-a+1
    return(o+f-1313)/30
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
# ---- MUSIQUE (composition originale, Ré mineur, 112 bpm) ----
BT=60/112;A0=T(23.03);M=np.zeros((N,2));DR=np.zeros((N,2));PL=np.zeros((N,2))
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
CH={'Dm9':[53,57,60,64],'Bb':[53,58,62,65],'F':[53,57,60,67],'C':[52,55,60,64],'Gm':[55,58,62,65],'A':[52,57,61,64]};RT={'Dm9':38,'Bb':34,'F':29,'C':36,'Gm':31,'A':33}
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
tS=T(37.45);tE=T(1313/30)
sect(0,T(4.7),['Dm9','Bb'],0);sect(T(4.7),T(8.5),['Gm','F'],1);sect(T(8.5),T(11.83),['Dm9','C'],1);sect(T(11.83),T(15.3),['Bb','A'],1);sect(T(15.7),T(20.4),['Gm','Bb','C'],1);sect(T(20.4),A0-.1,['A'],0);sect(A0,T(30),['Dm9','Bb','F','C'],2);sect(T(30),T(33.6),['Gm','Bb'],1);sect(T(33.9),tS,['F','C'],2);sect(tS,T(38.63),['A'],0);sect(T(38.63),tE,['Dm9','Bb','C'],2)
put(M,pad([53,57,62,64,69],D-tE,1600),tE,.75);put(M,bass(38,1.9),tE,.5)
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
W(2.14,.12,.4);P(tick(2100),2.2,.13,.3);P(tick(2100),2.34,.13,.3);W(2.98,.12,.4)
for k in range(4):P(pop(),3.2+k*.09,.13,0,[-.5,.5,-.4,.4][k])
P(pop(),4.95,.1);W(5.55,.1,.4);P(pop(),6.66,.12);W(8.5,.12,.4);P(pop(),10.18,.11)
W(11.83,.24,.6);P(boom(1.1,48),11.86,.3)
for k in range(8):P(tick(1250 if k%2 else 1600,.06),11.98+k*.18,.15,.3)
W(13.68,.24,.55)
for k in range(12):P(tick(800+90*k,.05),13.76+k*.075,.08,.1,[-.4,.4][k%2])
P(clunk(),14.36,.12,.3)
W(15.72,.12,.4);W(17.18,.24,.55);P(boom(1.0,52),17.2,.26)
for k in range(3):P(pop(),17.74+k*.13,.13,0,[-.5,.5,.3][k])
P(ding(),18.04,.09,.4);W(19.4,.2,.6);P(clunk(),19.72,.1,.3);W(20.45,.1,.4);P(pop(),21.8,.1)
put(F,riser(.5),A0-.5,.09);P(boom(1.3,48),23.05,.36);W(23.55,.24,.6);W(24.82,.22,.6);P(ding(),25.0,.07,.4)
W(25.7,.24,.55);P(boom(1.0,54),25.73,.22);W(26.28,.2,.45);P(tick(1500),26.3,.1,.3);W(26.78,.2,.45);P(tick(1700),26.8,.1,.3)
W(27.26,.2,.6,500,8000);put(F,glass(40,.9),T(27.3),.13)
for k,q in enumerate((28.5,28.85,29.2)):
    for j in range(6):P(tick(900+260*k+70*j,.05),q+.03+j*.05,.06,.1)
P(ding(1174.7,1760),29.62,.07,.4)
for q in(30.6,31.8,32.86):P(pop(),q,.13);P(tick(2000),q+.04,.07,.4)
W(33.95,.12,.4);W(35.3,.26,.6);P(boom(1.2,50),35.33,.32);W(35.95,.2,.6);P(boom(1.0,44),36.05,.3)
put(F,riser(.55),T(38.6)-.55,.09);W(38.64,.26,.6)
for k in range(6):P(pop(),38.62+k*.055,.12,0,[0,-.5,.5,0,-.4,.4][k])
W(40.24,.12,.4);W(41.45,.14,.4);P(pop(),41.52,.1);W(42.6,.1,.4)
put(F,riser(.5),tE-.52,.07);P(boom(2.0),43.77,.5,.2);W(43.85,.18,.6);P(pop(),44.42,.16);P(ding(),44.46,.09,.5)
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
