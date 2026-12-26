import cv2,numpy as np,sys,os,subprocess,json
W,H=1080,1920
SEG=[(20,118),(146,226),(255,401),(410,454),(473,607),(615,668),(691,935),(944,1007),(1019,1116),(1129,1238),(1244,1312)]
def srcf(f):
    o=0
    for a,b in SEG:
        n=b-a+1
        if f<o+n:return a+f-o
        o+=n
    return None
# plans : [temps brut, zoom début, zoom fin, centre x, centre y]
SH=[(.6,1.1,1.16,.48,.3),(2.1,1.0,1.03,.5,.4),(4.8,1.1,1.14,.5,.32),(6.3,1.0,1.03,.5,.36),(8.45,1.12,1.16,.55,.32),(9.6,1.0,1.03,.5,.36),(15.7,1.14,1.18,.5,.3),(20.45,1.05,1.1,.5,.34),(23.0,1.0,1.04,.5,.4),(27.2,1.08,1.14,.5,.36),(28.36,1.0,1.03,.5,.36),(29.96,1.12,1.16,.5,.32),(31.4,1.0,1.04,.5,.36),(33.9,1.1,1.15,.5,.32),(37.6,1.1,1.14,.5,.32),(40.2,1.05,1.09,.5,.34),(41.4,1.0,1.03,.5,.38),(42.55,1.1,1.16,.5,.32),(43.8,1,1,.5,.5)]
PUNCH=(1,2,4,6,7,9,11,12,13,15,17)
def ss(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);xx/=W;yy/=H
VIG=1-.5*ss(np.sqrt(((xx-.5)*1.05)**2+((yy-.42)*.92)**2),.32,.78)
VIG=VIG[...,None]
rng=np.random.default_rng(3);GR=[cv2.GaussianBlur(rng.normal(0,1,(H+64,W+64)).astype(np.float32),(0,0),.7)[...,None] for _ in range(5)]
def grain(im,f,a):
    r=np.random.default_rng(f);y,x=r.integers(0,64,2);g=GR[f%5][y:y+H,x:x+W]
    l=im.mean(2,keepdims=True);return im+g*a*(.35+1.2*np.sqrt(np.clip(l,0,1))*(1-np.clip(l,0,1)*.7))
def bloom(im,th,k):
    s=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA);h=np.clip(s-th,0,1)
    b=cv2.GaussianBlur(h,(0,0),7)*.6+cv2.GaussianBlur(h,(0,0),26)*.7
    return im+cv2.resize(b,(W,H))*k
def curve(x,c):# courbe en S douce
    return np.clip(x+c*(x-.5)*x*(1-x)*4*.5-0.012,0,1)
def cubiques(x):return x*x*(3-2*x)
def base(b8):return b8.astype(np.float32)/255
def grade(im,al):# homme : peau riche, vêtement neutre dense ; décor : ambre profond, plus sombre
    a=al[...,None];lw=np.array([.114,.587,.299],np.float32)
    fg=np.power(np.clip(im*1.16,0,1),.93);fg=np.clip(fg+.34*(fg-.42)*fg*(1-fg)*4*.8,0,1)
    l=(fg*lw).sum(2,keepdims=True);sk=ss(fg[...,2:]-fg[...,:1],.05,.22)
    fg=l+(fg-l)*(.72+.48*sk);fg=fg*(np.array([.95,1.0,1.03],np.float32)*sk+np.array([1.02,1.0,.985],np.float32)*(1-sk))
    hs=cv2.cvtColor(np.clip(im,0,1),cv2.COLOR_BGR2HSV);gr=(ss(hs[...,0],55,72)*(1-ss(hs[...,0],150,170))*ss(hs[...,1],.3,.5))[...,None]
    bg=np.power(np.clip(im*1.02,0,1),1.28);l=(bg*lw).sum(2,keepdims=True);bg=l+(bg-l)*1.3;bg=bg*np.array([.72,.88,1.16],np.float32)
    fern=np.power(im,1.35);l=(fern*lw).sum(2,keepdims=True);fern=(l+(fern-l)*.62)*np.array([.8,.86,.95],np.float32)
    bg=bg*(1-gr)+fern*gr;m=np.clip(a,0,1)*(1-gr)
    return np.clip(fg*m+bg*(1-m),0,1)
def brut(im):# rendu « sorti du téléphone » : plat et terne
    l=im.mean(2,keepdims=True);return np.clip((l+(im-l)*.62)*.78+.10,0,1)*np.array([1.05,1.0,.94],np.float32)
def over(im,ov,m=1.):
    o=ov.astype(np.float32)/255;a=o[...,3:]*m;return im*(1-a)+o[...,:3]*a
raw={}
cap=None
def rd(i):
    global cap
    if cap is None or cap[1]>i:cap=[cv2.VideoCapture('work/raw.mp4'),0]
    while cap[1]<i:cap[0].grab();cap[1]+=1
    ok,f=cap[0].read();cap[1]+=1;assert ok;return f
HK=72
def ix(i):# évite le fondu noir et la transition déjà incrustés dans la brute
    if 691<=i<708:return 700+(i-691)//2
    if 881<=i<=900:return 881+int((i-881)*.38)
    return i
def lire(i):
    i=ix(i);b=base(rd(i));al=np.fromfile(f'work/matte/{i:04d}.raw',np.uint8).reshape(960,540);return b,cv2.resize(al,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
def eio(x):x=float(np.clip(x,0,1));return 8*x**4 if x<.5 else 1-(-2*x+2)**4/2
def volet(s):# avant / après : position du volet, partagée avec main.js
    return W*(.5*eio((s-23.3)/.5)+.5*eio((s-24.55)/.55))
def silhouette(im,al,s):# « effets visuels » : traînées ambrées et contour lumineux
    k=ss(s,27.24,27.4)*(1-ss(s,28.2,28.36))
    if k<=0:return im
    out=im*(1-.45*k*(1-al[...,None]));q=(s-27.24)
    for n,(d,c) in enumerate(((210,(.05,.36,1.)),(140,(.15,.55,1.)),(75,(.45,.8,1.)))):
        for sg in(-1,1):
            dx=sg*d*eio(q/.42);m=cv2.warpAffine(al,np.float32([[1,0,dx],[0,1,0]]),(W,H));e=np.clip(cv2.GaussianBlur(m,(0,0),2)-cv2.GaussianBlur(m,(0,0),9),0,1)*1.9+m*.10
            out=out+(e*(1-al)*k*(.35+.25*n))[...,None]*np.array(c,np.float32)
    ed=np.clip(cv2.dilate(al,np.ones((9,9),np.uint8))-al,0,1);gl=cv2.GaussianBlur(ed,(0,0),16)*2.2
    sw=.6+.4*np.sin(yy*9-s*13);out=out+((ed*1.2+gl)*k*sw)[...,None]*np.array([.22,.62,1.],np.float32)
    return out*al[...,None]*1.0+out*(1-al[...,None])
def frame(f):
    n=f'work/ov/{f:04d}'
    if os.path.exists(n+'_f0.jpg'):
        k=[cv2.imread(f'{n}_f{i}.jpg').astype(np.float32)/255 for i in range(8) if os.path.exists(f'{n}_f{i}.jpg')]
        im=np.mean(k,0)
        if im[3:60,3:60].min()>.86:return im
        im=bloom(im,.6,.4);return grain(im,f,.016)
    i=srcf(f);s=i/30;b,al=lire(i);im=grade(b,al)
    vx=None
    if 23.0<=s<25.2:vx=int(volet(s));r=brut(b);im=np.where(np.arange(W)[None,:,None]<vx,im,r)
    if 28.36<=s<29.95:
        g=[eio((s-t)/.42) for t in(28.5,28.85,29.2)];r=brut(b);im=r+(im-r)*(.2*g[0]+.3*g[1]+.5*g[2])
    q=[k for k,x in enumerate(SH) if s>=x[0]][-1];t0,z0,z1,cx,cy=SH[q];d=SH[q+1][0]-t0;u=min(1,(s-t0)/d)
    z=z0+(z1-z0)*u
    if q in PUNCH:z*=1+.07*np.exp(-(s-t0)*11)
    if vx is not None:z=1.0
    M=np.float32([[z,0,cx*W*(1-z)],[0,z,cy*H*(1-z)]])
    im=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT);al=cv2.warpAffine(al,M,(W,H),borderMode=cv2.BORDER_REPLICATE)
    im=silhouette(im,al,s)
    if os.path.exists(n+'_b.png'):
        o=cv2.imread(n+'_b.png',-1);h=np.clip(al*1.5-.2,0,1)[...,None];im=over(im,o,1-h)
    im=im+(im-cv2.GaussianBlur(im,(0,0),1.8))*.5
    v=VIG if vx is None else np.where(np.arange(W)[None,:,None]<vx,VIG,1.);dn=1-.30*ss(yy,.5,.72)[...,None]*(1-.5*ss(yy,.86,1.)[...,None])
    im=np.clip(im,0,1)*v*dn;im=bloom(im,.66,.3)
    if os.path.exists(n+'_t.png'):
        o=cv2.imread(n+'_t.png',-1)
        if o[...,3].any():im=over(im,o)
    return grain(im,f,.02)
if __name__=='__main__':
    m=sys.argv[1]
    if m=='test':
        os.makedirs('work/cf',exist_ok=True)
        for f in sys.argv[2:]:cv2.imwrite(f'work/cf/{int(f):04d}.jpg',np.clip(frame(int(f))*255+.5,0,255).astype(np.uint8),[1,95])
    else:
        a,b=int(sys.argv[2]),int(sys.argv[3])
        p=subprocess.Popen(['bin/ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264rgb','-preset','fast','-qp','8',sys.argv[4]],stdin=subprocess.PIPE)
        for f in range(a,b):
            r=np.random.default_rng(f+99)
            p.stdin.write(np.clip(frame(f)*255+r.random((H,W,1),np.float32),0,255).astype(np.uint8).tobytes())
        p.stdin.close();p.wait()
