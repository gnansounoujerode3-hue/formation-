import numpy as np, soundfile as sf, subprocess, sys
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,resample_poly
SR=48000; FPS=30; TOT=1190; N=int(TOT/FPS*SR); rs=np.random.RandomState(4)
SEG=[[37,127],[136,207],[211,268],[273,322],[331,404],[404,498],[505,584],[591,703],[705,787],[798,881],[888,1139],[1148,1213]]
S='ext/spi/etc/samples/'
def filt(x,k,f,o=2): return sosfilt(butter(o,np.array(f)/(SR/2) if np.ndim(f) else f/(SR/2),k,output='sos'),x,axis=0)
def load(n):
    x,sr=sf.read(S+n+'.flac',always_2d=True); x=resample_poly(x,SR,sr,axis=0) if sr!=SR else x
    return np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2]
def pitch(x,r):   # varispeed
    i=np.arange(0,len(x)-1,r); return np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
def norm(x,p=1.): return x/(np.abs(x).max()+1e-9)*p
def put(b,x,t,g=1.,pan=0.):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    m=min(len(x),len(b)-i)
    if m>0: b[i:i+m]+=x[:m]*g*np.array([min(1,1-pan),min(1,1+pan)])
fr=lambda f:f/FPS
# ================= VOICE =================
sr0=44100; v0,_=sf.read('work/voice44.wav'); v0=resample_poly(v0,160,147,axis=0); vo=np.zeros((N,2)); pos=0
for a,b in SEG:
    s=v0[int(a/FPS*SR):int(b/FPS*SR)].copy(); k=int(.010*SR); w=np.linspace(0,1,k)[:,None]; s[:k]*=w; s[-k:]*=w[::-1]; put(vo,s,pos/FPS); pos+=b-a
vo=np.repeat(vo.mean(1,keepdims=True),2,1)
sf.write('work/vo_cut.wav',vo,SR,subtype='FLOAT')
ch=("highpass=f=78:p=2,equalizer=f=140:t=q:w=1.0:g=-1.8,equalizer=f=230:t=q:w=1.1:g=-2.2,equalizer=f=420:t=q:w=1.4:g=-1.5,equalizer=f=3300:t=q:w=0.9:g=2.6,"
    "treble=g=0.6:f=7800:t=q:w=0.6,deesser=i=0.55:m=0.6:f=0.5,acompressor=threshold=-24dB:ratio=3.2:attack=6:release=110:makeup=5:knee=6,"
    "aexciter=amount=0.3:drive=3:blend=0:freq=7000:ceil=15000,acompressor=threshold=-12dB:ratio=5:attack=1:release=60:makeup=1")
subprocess.run(['./ffmpeg','-v','error','-y','-i','work/vo_cut.wav','-af',ch,'-ar','48000','-c:a','pcm_f32le','work/vo_fx.wav'],check=True)
vo,_=sf.read('work/vo_fx.wav'); vo=vo[:N]; vo=np.pad(vo,((0,N-len(vo)),(0,0)))
def ir(T,dc,lp=7000,pre=.012):
    n=int(T*SR); x=rs.randn(n,2)*np.exp(-np.arange(n)/SR*6.9/dc)[:,None]; x=filt(filt(x,'low',lp),'high',250); x=np.vstack([np.zeros((int(pre*SR),2)),x]); return x/np.sqrt((x**2).sum(0))
rev=lambda x,I:np.stack([fftconvolve(x[:,c],I[:,c])[:len(x)] for c in(0,1)],1)
vo=vo+rev(vo,ir(.35,.22,6000,.006))*.045           # tiny room so the isolated voice does not sound dry
# ================= MUSIC =================
mu=np.zeros((N,2)); wet=np.zeros((N,2)); dr=np.zeros((N,2)); sub=np.zeros((N,2))
mf=lambda m:440*2**((m-69)/12)
def env(n,a,d,s,r):
    t=np.arange(n)/SR; L=n/SR; e=np.minimum(1,t/a)*(s+(1-s)*np.exp(-t/d)); return e*np.clip((L-t)/r,0,1)
def saw(f,n,det=.004,v=5):
    t=np.arange(n)/SR; o=np.zeros((n,2))
    for i in range(v):
        ff=f*(1+det*(i-(v-1)/2)/((v-1)/2)); p0=rs.rand(); K=int(min(28,9000/ff)); x=sum(np.sin(2*np.pi*k*(ff*t+p0))/k for k in range(1,K+1)); pn=(i/(v-1)-.5)*1.3; o+=x[:,None]*np.array([.5-pn/2,.5+pn/2])
    return o/v
def pad(ms,T,cut,g):
    n=int(T*SR); o=sum(saw(mf(m),n) for m in ms); o=filt(o,'low',cut,2)*env(n,.35,1.5,.8,.5)[:,None]; return o*g
def keys(m,T,vel=1):
    n=int(T*SR); t=np.arange(n)/SR; f=mf(m); o=sum(a*np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*np.exp(-t*(1.1+.75*k)) for k,a in((1,1),(2,.55),(3,.26),(4,.14),(5,.07),(6,.04))); o*=np.minimum(1,t/.004)*np.clip((T-t)/.12,0,1)
    d=int(.007*SR); return np.stack([o,np.concatenate([np.zeros(d),o[:-d]])],1)*vel
def pluck(m,T,cut):
    n=int(T*SR); x=saw(mf(m),n,.006,3); a=filt(x,'low',cut); b=filt(x,'low',cut*.3); t=np.arange(n)/SR; w=np.exp(-t/.06)[:,None]; return (a*w+b*(1-w))*(np.exp(-t/.20)*np.minimum(1,t/.002)*np.clip((T-t)/.05,0,1))[:,None]
def b808(m,T,g=1):
    n=int(T*SR); t=np.arange(n)/SR; f=mf(m)*(1+1.6*np.exp(-t/.018)); x=np.tanh(1.9*np.sin(2*np.pi*np.cumsum(f)/SR))*np.exp(-t/(T*.75))*np.clip((T-t)/.06,0,1)*np.minimum(1,t/.002); return np.stack([x,x],1)*g
kick=norm(load('bd_haus'))*.9+0; kick2=norm(load('bd_klub')); snr=norm(load('sn_dolf')); snap=norm(load('perc_snap')); hat=norm(load('hat_tap')); hat2=norm(load('hat_cats')); shk=norm(load('tbd_perc_hat')); ride=norm(load('drum_cymbal_soft'))
CH=[([60,63,67,70,74],36),([56,60,63,67,72],32),([58,63,67,70,75],39),([58,62,65,70,74],34)]    # Cm9  AbM7  Eb  Bb
BOOM=fr(304); BR=fr(706); b=.67; bar=4*b
# A: hook + tension  (0 -> boom)
nb=int(BOOM/b)+1
for i in range(nb+1):
    t=BOOM-i*b
    if t<-.3: continue
    if t<BOOM-.05: put(sub,b808(36 if (i//4)%2==0 else 32,.42,.55+.25*(t/BOOM)),t); put(dr,filt(kick2,'low',1500),t,.20+.22*t/BOOM)
    if t>fr(150):
        for k in range(4): put(dr,filt(shk,'high',5000),t-b+k*b/4,(.05+.10*(t-5)/5)*(1 if k%2==0 else .6),.3*(-1)**k)
for i,t in enumerate(np.arange(BOOM-4*bar,BOOM-.1,bar)): 
    c=CH[[0,1,0,3][i]]; put(mu,pad([m-12 for m in c[0][:4]],bar+.4,520+220*i,.115),t); 
MOT=[72,75,79,74,72,70,67,70]
for i in range(int(BOOM/b*2)):
    t=BOOM-(i+1)*b/2
    if t>.05: put(wet,keys(MOT[(-i-1)%8],1.6,.10+.05*(i%2)),t,1,.35*np.sin(i))
# B + C: "Pourtant" -> showcase -> brand -> "arrête"
STOP=fr(920)
def beat(t0,t1,full,anchor,bb,c0=0):
    nbar=int(np.ceil((anchor-t0)/(4*bb))); t=anchor-nbar*4*bb; i=0
    while t<t1-.05:
        c,ro=CH[(i+c0)%4]; L=min(4*bb,t1-t)
        def ok(x): return x>=t0-.06 and x<t1-.04
        put(mu,pad(c if full(t) else [m for m in c[:4]],L+.25,2100 if full(t) else 900,.105 if full(t) else .10)*(1 if t>=t0-.06 else 0),t)
        for h in range(8):                       # pluck arpeggio
            x=t+h*bb/2
            if ok(x): m=[c[0],c[2],c[4],c[1]+12,c[3],c[2]+12,c[4],c[3]][h]; put(wet,pluck(m+12,.42,5200 if full(x) else 2400),x,.17 if full(x) else .13,.55*(-1)**h)
        for h in(0,3):
            x=t+h*bb
            if ok(x) and not full(x): put(wet,keys(c[4]+(0 if h==0 else -2),2.2,.16),x)
        for h,g in((0,1),(1.5,.7),(2.5,.85),(3.5,.55)):
            x=t+h*bb
            if ok(x): put(sub,b808(ro if ro>=34 else ro+12 if ro<31 else ro,bb*(1.3 if h==0 else .8),.80*g),x)
        for h in((0,2.5) if not full(t+bb) else (0,1.5,2.5)):
            x=t+h*bb
            if ok(x): put(dr,kick,x,.62)
        for h in(1,3):
            x=t+h*bb
            if ok(x): put(dr,snr,x,.26 if full(x) else .15); put(dr,snap,x,.30 if full(x) else .22)
        for h in range(16):
            x=t+h*bb/4+(.012 if h%2 else 0)
            if ok(x) and (full(x) or h%2==0): put(dr,filt(hat,'high',6000),x,(.17 if h%4==0 else .11 if h%2==0 else .07)*(1 if full(x) else .7),.25*(-1)**h)
        if ok(t+3.5*bb) and full(t): put(dr,filt(hat2,'high',5000),t+3.5*bb,.09,.2)
        t+=4*bb; i+=1
beat(fr(340),fr(706)-.001,lambda t:t>fr(500),BR,b,1)
beat(BR,STOP,lambda t:True,BR,b,0)
# D: breakdown under "arrête de croire", rebuild to CTA, final hit
END=fr(1106); bd=(END-STOP)/9
put(mu,pad([48,55,60,63],4*bd+.6,700,.13),STOP); put(mu,pad([44,51,56,63],2*bd+.4,1100,.13),STOP+4*bd)
for i in range(12):
    x=STOP+bd*.5*i
    if i>0: put(wet,keys([67,72,75,74,72,70,68,72,75,79,77,75][i],1.8,.17),x,1,.3*np.sin(i*2))
for i in range(2,6):
    put(sub,b808(36 if i<4 else 32,.5,.55),STOP+i*bd); put(dr,kick2,STOP+i*bd,.32)
for i in range(16): put(dr,filt(shk,'high',5000),STOP+4*bd+i*bd/8,.05+.12*i/16,.3*(-1)**i)
for i in range(8): put(dr,snap,STOP+5*bd+i*bd/8,.06+.18*i/8)
beat(STOP+6*bd,END-.02,lambda t:True,STOP+6*bd,bd,3)
c=CH[0][0]; put(mu,pad([48,55]+c,2.9,2600,.10)*np.linspace(1,.25,int(2.9*SR))[:,None],END); put(sub,b808(36,2.2,1.0),END); put(dr,kick,END,.8)
for i,m in enumerate([72,75,79,84,87,91]): put(wet,keys(m,2.4,.15),END+i*.085,1,(-.5+i*.2)); put(wet,keys(m,1.6,.08),END+1.34+i*.085,1,(.5-i*.2))
# ================= SFX =================
fx=np.zeros((N,2)); fxw=np.zeros((N,2))
def whoosh(T,f0,f1,peak=.6,g=1.):
    n=int(T*SR); x=rs.randn(n,2); t=np.linspace(0,1,n); o=np.zeros((n,2)); B=np.geomspace(f0,f1,10); 
    for i,fc in enumerate(B): o+=filt(x,'band',[fc*.75,min(fc*1.35,20000)],1)*np.exp(-((t-i/9)/.16)**2)[:,None]
    e=np.where(t<peak,(t/peak)**2.2,((1-t)/(1-peak))**1.6); p=np.linspace(-.5,.5,n); return norm(o*e[:,None]*np.stack([.5-p*.8,.5+p*.8],1))*g
def riser(T,g=1): 
    n=int(T*SR); t=np.linspace(0,1,n); x=whoosh(T,300,9000,.985); f=np.cumsum(mf(48)*2**(2*t**1.6))/SR; tn=sum(np.sin(2*np.pi*f*k)/k for k in(1,2,3,4))[:,None]*(t**2.4)[:,None]; tr=(.65+.35*np.sin(2*np.pi*np.cumsum(5+16*t)/SR))[:,None]; return (x*.7+tn*.16*tr)*g
def glass(T=1.7):
    n=int(T*SR); o=np.zeros((n,2)); nz=rs.randn(n,2)*np.exp(-np.arange(n)/SR/.05)[:,None]; o+=filt(nz,'high',3200)*.8
    for i in range(150):
        t0=abs(rs.randn())*.22 if i<90 else rs.rand()*1.0; f=rs.uniform(2300,11000); m=int(rs.uniform(.03,.22)*SR); t=np.arange(m)/SR; x=np.sin(2*np.pi*f*t+rs.rand()*6)*np.exp(-t/(m/SR/5))+.4*np.sin(2*np.pi*f*1.51*t)*np.exp(-t/(m/SR/7)); put(o,np.stack([x,x],1),t0,.22*rs.uniform(.2,1)*np.exp(-t0*1.6),rs.uniform(-.8,.8))
    return norm(o)
def shimmer(g=1.,base=84):
    o=np.zeros((int(1.8*SR),2)); 
    for i,m in enumerate([0,3,7,12,15,19]): put(o,keys(base+m,1.3,.5),i*.028,1,(-.6+i*.24))
    return norm(o)*g
boom=norm(load('misc_cineboom')[:int(3.2*SR)]*np.linspace(1,0,int(3.2*SR))[:,None]); imp=norm(load('perc_impact1')); imp2=norm(load('perc_impact2')); sw=norm(load('perc_swoosh')); sw2=norm(load('ambi_swoosh')); swa=norm(load('perc_swash')); till=norm(load('perc_till')); pop=norm(load('elec_pop')); blip=norm(load('tbd_perc_blip')); tick=norm(load('elec_tick')); tap=norm(load('tbd_perc_tap_1')); bdrop=norm(load('bass_drop_c')); bmb=norm(load('bd_boom'))
def W(f,T,a,z,g,peak=.6): put(fx,whoosh(T,a,z,peak),fr(f)-T*peak,g)
put(fx,boom,0,.34); put(fx,bmb,.0,.45)
for f,g in((43,.30),(62,.34),(121,.25)): put(fx,filt(imp2,'low',2500),fr(f),g)
W(104,.7,250,5200,.34); 
for i in range(5): put(fx,pitch(pop,1+.09*i),fr(103+i*2),.16,(-.5,.5,-.3,.3,0)[i])
W(152,.55,400,7000,.36); put(fx,filt(imp,'low',3000),fr(152),.22)
eT=lambda s:next(o+max(0,s*30-a) for a,bb,o in [(SEG[i][0],SEG[i][1],sum(y-x for x,y in SEG[:i])) for i in range(len(SEG))] if s*30<=bb)
AT=[eT(7.44)-3,eT(7.9)-2,eT(8.4),eT(9.24)-3,eT(10.24)-3]
for i,f in enumerate(AT):
    put(fx,pitch(swa,1.05+.05*i),fr(f-1),.20); put(fx,pitch(tap,1+.06*i),fr(f+3),.34)
    for k in range(5): put(fx,pitch(tick,1+.1*k),fr(f+3+k*1.6),.22,.3*(-1)**k)
put(fxw,till,fr(AT[4]+4),.17)
W(267,.5,300,5000,.30); put(fx,pitch(pop,.7),fr(268),.28); put(fx,riser(fr(304)-fr(262)),fr(262),.34)
for i,f in enumerate([285,289,292,294.5,296.5,298,299.4,300.6,301.8,302.8]): put(fx,pitch(filt(imp2,'high',1800),1.5+.07*i),fr(f),.10+.028*i,rs.uniform(-.5,.5)); put(fx,pitch(tick,.9),fr(f),.35)
put(fx,boom,BOOM,.95); put(fxw,glass(),BOOM,.42); put(fx,imp,BOOM,.6); put(fx,pitch(bdrop,1.0),BOOM+.02,.42)
put(fx,whoosh(.8,8000,900,.92),fr(340)-.74,.20)
W(400,.75,250,4800,.36); put(fx,filt(bmb,'low',400),fr(434),.4); W(434,.35,600,6000,.22)
for i,f in enumerate((446,451,456)): put(fx,pitch(pop,1+.16*i),fr(f),.32,(-.4,0,.4)[i]); put(fxw,keys(84+[0,3,7][i],.7,.10),fr(f))
put(fxw,shimmer(),fr(eT(18.54)),.17)
W(507,.55,350,9000,.42); put(fx,imp,fr(507),.34); put(fx,bmb,fr(507),.5)
for f in(550,582,604,626,646): W(f,.34,500,9000,.30,.72); put(fx,filt(imp2,'low',5000),fr(f),.26 if f in(550,604,646) else .36)
W(665,.4,3500,500,.22)
put(fx,riser(1.15),BR-1.15,.30); put(fx,boom,BR,.62); put(fx,imp,BR,.42); put(fxw,shimmer(1,84),BR+.02,.20); put(fxw,shimmer(1,79),fr(eT(27.44)),.14); put(fx,filt(imp2,'low',3000),fr(eT(27.44)),.3)
W(749,.4,500,5000,.22); W(790,.35,600,6000,.22); put(fx,filt(imp2,'low',2500),fr(790),.25)
W(833,.5,400,7000,.32)
for i in range(5): put(fx,pitch(swa,1.25+.10*i),fr(837+i*5-1),.34,.3*(-1)**i); put(fx,pitch(tap,1.4-.08*i),fr(837+i*5+2),.25)
put(fxw,shimmer(1,79),fr(864),.18)
W(879,.8,250,7000,.40,.45); put(fx,filt(bmb,'low',500),fr(879),.5)
put(fx,riser(.55),STOP-.55,.16); put(fx,boom,STOP,.52); put(fx,imp,STOP,.50)
W(946,.35,600,6000,.20)
put(fx,pitch(pop,.8),fr(eT(36.46)),.34,-.2); put(fxw,keys(72,.8,.10),fr(eT(36.46))); put(fx,pitch(pop,1.0),fr(eT(37.46)),.34,.2); put(fxw,till,fr(eT(37.46)),.07)
W(1041,.5,350,8000,.36); put(fx,imp,fr(1041),.40); put(fx,filt(imp2,'low',3000),fr(eT(38.68)),.30); put(fx,filt(imp2,'low',3000),fr(eT(39.94)),.25)
put(fx,riser(1.0),END-1.0,.28); put(fx,boom,END,.75); put(fx,imp,END,.40); put(fxw,shimmer(),END+.05,.20)
W(1109,.4,700,7000,.16); put(fx,pitch(pop,.75),fr(1126),.34)
put(fx,tick,fr(1158),1.0); put(fx,pitch(tap,1.7),fr(1158),.45); put(fx,tick,fr(1161),.5); put(fxw,shimmer(1,91),fr(1159),.12)
# ================= MIX =================
hall=ir(2.4,1.9,6500,.02)
sc=np.ones(N); 
# pump the pads/bass gently from the kicks
e=np.abs(filt(dr.mean(1),'low',140)); k=np.exp(-1/(SR*.10)); y=0; ee=np.zeros(N//48)
for i in range(N//48): y=max(e[i*48:(i+1)*48].max(),y*np.exp(-.001/.10)); ee[i]=y
pump=1-.42*np.clip(np.interp(np.arange(N)/48,np.arange(len(ee)),ee)/.5,0,1)
mus=(filt(mu,'high',140)+rev(mu,hall)*.22+wet*.9+rev(wet,hall)*.55)*pump[:,None]+sub*.36*pump[:,None]+dr+rev(filt(dr,'high',900),ir(.7,.45))*.10
fxs=fx+fxw+rev(fxw,hall)*.45+rev(filt(fx,'high',300),hall)*.10
lv=lambda x:np.convolve(x.mean(1)**2,np.ones(2400)/2400,'same')**.5
# voice-keyed ducking: music 2-4k dip + broadband
vlev=lv(vo); act=np.clip((20*np.log10(vlev+1e-6)+42)/16,0,1); a1=np.exp(-1/(1000*.03)); a2=np.exp(-1/(1000*.28)); g=np.zeros(N//48); y=0; A=act[::48][:len(g)]
for i,x in enumerate(A): y=(a1 if x>y else a2)*y+(1-(a1 if x>y else a2))*x; g[i]=y
duck=np.interp(np.arange(N)/48,np.arange(len(g)),g)[:,None]
mid=filt(mus,'band',[900,4500],1); mus=mus-mid*.42*duck; mus*=10**(-6.0*duck/20); fxs*=10**(-2.2*duck/20)
import pyloudnorm as pl
M=pl.Meter(SR); LU=lambda x:M.integrated_loudness(x)
vo*=10**((-16.0-LU(vo))/20); mus*=10**((-23.6-LU(mus))/20); fxs*=10**((-25.0-LU(fxs))/20)
# intelligibility guard: wherever the voice speaks, keep the 250-4500 Hz bed at least GAP dB under it
GAP=11.; bp=lambda x:sosfiltfilt(butter(2,[250/(SR/2),4500/(SR/2)],'band',output='sos'),x,axis=0)
sm=lambda x,T:np.convolve((x**2).mean(1),np.ones(int(T*SR))/int(T*SR),'same')**.5
vb=sm(bp(vo),.16); mb=bp(mus); xb=bp(fxs); bed=np.sqrt(sm(mb,.06)**2+sm(xb,.06)**2)
vdb=20*np.log10(vb+1e-6); need=np.clip(20*np.log10(bed+1e-6)-(vdb-GAP),0,14)*np.clip((vdb+46)/10,0,1)
nd=need[::48].copy(); nd=np.array([nd[max(0,i-5):i+45].max() for i in range(len(nd))])       # 45 ms look-ahead
y=0; g2=np.zeros(len(nd))
for i,x in enumerate(nd): c=np.exp(-1/18) if x>y else np.exp(-1/170); y=c*y+(1-c)*x; g2[i]=y
g2=(1-10**(-np.interp(np.arange(N)/48,np.arange(len(g2)),g2)/20))[:,None]
mus-=mb*g2; fxs-=xb*g2
print('guard mean/max dB',nd.mean().round(1),nd.max().round(1))
mix=vo+mus+fxs; mix=mix-mix.mean(0); fade=np.ones(N); q=int(.5*SR); fade[-q:]=np.linspace(1,0,q)**1.5; mix*=fade[:,None]
for n,x in(('mix_pre',mix),('stem_voice',vo),('stem_music',mus*fade[:,None]),('stem_sfx',fxs*fade[:,None])): sf.write(f'work/{n}.wav',x,SR,subtype='FLOAT')
print('vo',LU(vo),'mus',LU(mus),'fx',LU(fxs),'mix',LU(mix),'peak',np.abs(mix).max())
