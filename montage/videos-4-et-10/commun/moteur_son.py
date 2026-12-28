# Moteur son commun : voice chain, synthesised score locked to the cuts, SFX, ducking and mix. Per-video data lives in work/son_cfg.py
import numpy as np, soundfile as sf, subprocess, sys
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,resample_poly
from son_cfg import SEG,TOT,TR,CH,MOT,SECT,PAT,END,sfx
SR=48000; FPS=30; N=int(TOT/FPS*SR); rs=np.random.RandomState(4)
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
# same chain as video 9 so the three videos sound like one series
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
eT=lambda s:next(o+max(0,s*30-a) for a,bb,o in [(SEG[i][0],SEG[i][1],sum(y-x for x,y in SEG[:i])) for i in range(len(SEG))] if s*30<=bb)
CH=[([m+TR for m in c],r+TR) for c,r in CH]; MOT=[m+TR for m in MOT]
lowr=lambda r: r+12 if r<31 else r-12 if r>43 else r
def section(f0,f1,kind,bb,c0=0):          # kind: 'tense' | 'soft' | 'full' | 'break'; every section starts on a downbeat
    t0,t1=fr(f0),fr(f1); t=t0; i=0; full=kind=='full'
    while t<t1-.05:
        c,ro=CH[(i+c0)%len(CH)]; ro=lowr(ro); L=min(4*bb,t1-t); ok=lambda x:x<t1-.04
        if kind=='tense': put(mu,pad([m-12 for m in c[:4]],L+.4,520+900*(t-t0)/(t1-t0),.12),t)
        elif kind=='break': put(mu,pad([ro+12,ro+19]+c[:2],L+.5,950,.13),t)
        else: put(mu,pad(c if full else c[:4],L+.25,2100 if full else 1000,.105),t)
        for h in range(8):
            x=t+h*bb/2
            if not ok(x): continue
            if kind in('tense','break'): put(wet,keys(MOT[(i*8+h)%len(MOT)],1.6,.10+.05*(h%2) if kind=='tense' else .16),x,1,.35*np.sin(i*8+h))
            else: m=[c[k%len(c)]+12*(k//len(c)) for k in PAT['arp']][h]; put(wet,pluck(m+12,.42,5200 if full else 2400),x,.17 if full else .13,.55*(-1)**h)
        if kind=='tense':
            for h in range(4):
                x=t+h*bb; u=(x-t0)/(t1-t0)
                if ok(x): put(sub,b808(ro if h!=3 else ro+7 if ro<36 else ro-5,.42,.45+.3*u),x); put(dr,filt(kick2,'low',1500),x,.16+.26*u)
                for q in range(4):
                    if ok(x+q*bb/4) and u>.3: put(dr,filt(shk,'high',5000),x+q*bb/4,(.04+.11*u)*(1 if q%2==0 else .6),.3*(-1)**q)
        elif kind=='break':
            for h in(0,2):
                if ok(t+h*bb): put(sub,b808(ro,bb*1.2,.55),t+h*bb); put(dr,kick2,t+h*bb,.26)
        else:
            for h,g in PAT['bass']:
                if ok(t+h*bb): put(sub,b808(ro+(12 if h in PAT.get('oct',()) and ro<40 else 0),bb*(1.2 if h==0 else .75),.80*g),t+h*bb)
            for h in(PAT['kick'] if full else PAT['kick'][:2]):
                if ok(t+h*bb): put(dr,kick,t+h*bb,.62 if full else .5)
            for h,g in PAT['snare']:
                if ok(t+h*bb): put(dr,snr,t+h*bb,(.26 if full else .14)*g); put(dr,snap,t+h*bb,(.30 if full else .2)*g)
            for h in range(16):
                x=t+h*bb/4+(PAT['swing'] if h%2 else 0)
                if ok(x) and (full or h%2==0): put(dr,filt(hat if h%4!=2 or not PAT.get('open') else hat2,'high',6000),x,(.17 if h%4==0 else .13 if h%2==0 else .07)*(1 if full else .7),.25*(-1)**h)
                if full and ok(x) and PAT.get('shaker'): put(dr,filt(shk,'high',4500),x,.10 if h%4 in(0,3) else .055,-.35)
        t+=4*bb; i+=1
    if kind in('tense','break'):          # little fill that leads into the next section
        for i in range(8): put(dr,snap,t1-bb*2+i*bb/4,.05+.17*i/8)
for f0,f1,k,bb,c0 in SECT: section(f0,f1,k,bb,c0)
E0=fr(END); c=CH[0][0]; r0=lowr(CH[0][1]); put(mu,pad([r0+12,r0+19]+c,2.8,2600,.10)*np.linspace(1,.25,int(2.8*SR))[:,None],E0); put(sub,b808(r0,2.2,1.0),E0); put(dr,kick,E0,.8)
for i,m in enumerate([c[0]+12,c[1]+12,c[2]+12,c[0]+24,c[1]+24,c[2]+24]): put(wet,keys(m,2.4,.15),E0+i*.085,1,(-.5+i*.2)); put(wet,keys(m,1.6,.08),E0+1.34+i*.085,1,(.5-i*.2))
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
def Shim(f,g,base=84): put(fxw,shimmer(1,base+TR if TR>-4 else base+TR+12),fr(f),g)
def Hit(f,g=.4,low=0): put(fx,filt(imp,'low',3000) if low else imp,fr(f),g)
def Boom(f,g=.6): put(fx,boom,fr(f),g)
def Thud(f,g=.3): put(fx,filt(imp2,'low',2500),fr(f),g)
def Pop(f,p=1,g=.32,pan=0): put(fx,pitch(pop,p),fr(f),g,pan)
def Tick(f,p=1,g=.25,pan=0): put(fx,pitch(tick,p),fr(f),g,pan)
def Rise(f,T,g=.3): put(fx,riser(T),fr(f)-T,g)
def Tone(f,m,T=.7,g=.10): put(fxw,keys(m+TR,T,g),fr(f))
sfx(globals())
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
vo*=10**((-16.0-LU(vo))/20)
sb=sosfiltfilt(butter(2,[4800/(SR/2),11000/(SR/2)],'band',output='sos'),vo,axis=0); ev=np.sqrt(np.convolve((sb**2).mean(1),np.ones(480)/480,'same')); sb_g=1-10**(-np.clip((20*np.log10(ev+1e-6)+29)*.62,0,6)/20)      # split-band de-esser
vo-=sb*np.convolve(sb_g,np.ones(240)/240,'same')[:,None]; mus*=10**((-23.6-LU(mus))/20); fxs*=10**((-25.0-LU(fxs))/20)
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
