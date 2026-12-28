import cv2,numpy as np,sys,os,subprocess,json
W,H=1080,1920
SEG=[(23,86),(99,192),(241,278),(285,318),(335,401),(432,628),(648,1111)]
def srcf(f):
    o=0
    for a,b in SEG:
        n=b-a+1
        if f<o+n:return a+f-o
        o+=n
    return None
SH=[(.76,1.12,1.18,.48,.36),(3.29,1.0,1.05,.5,.4),(8.03,1.15,1.19,.5,.36),(11.16,1.05,1.1,.5,.38),(12.43,1.2,1.24,.5,.36),(14.39,1.055,1.075,.9,.4),(15.86,1.16,1.2,.5,.38),(18.86,1.07,1.11,.92,.4),(24.39,1.12,1.16,.5,.36),(26.79,1.1,1.15,.5,.36),(29.36,1.12,1.16,.5,.36),(30.19,1.24,1.29,.5,.34),(31.0,1.05,1.08,.5,.36),(32.79,1.0,1.03,.5,.42),(34.29,1.08,1.12,.5,.42),(37.2,1,1,.5,.5)]
def ss(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);xx/=W;yy/=H
VIG=1-.5*ss(np.sqrt(((xx-.5)*1.05)**2+((yy-.42)*.92)**2),.32,.78)
CHEST=np.exp(-(((xx-.42)/.42)**2+((yy-.64)/.17)**2))
VIG=VIG[...,None];CHEST=CHEST[...,None]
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
def grade(b8,al):
    im=b8.astype(np.float32)/255
    lab=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),2.2),cv2.COLOR_BGR2LAB);A=lab[...,1]
    # peau en basse résolution -> ellipse du visage à protéger (yeux, dents, barbe)
    sk=((cv2.resize(A,(270,480))>7)&(cv2.resize(al,(270,480))>.6)&(cv2.resize(lab[...,0],(270,480))>14)).astype(np.uint8)
    sk[290:]=0;_,_,st,ce=cv2.connectedComponentsWithStats(sk);k=1+int(np.argmax(st[1:,4]));x0,y0,w0,h0=[v*4 for v in st[k][:4]]
    w0=min(w0,520);fx=x0+w0/2;fy=y0+w0*.62
    e=((xx*W-fx)/(w0*.52))**2+((yy*H-fy)/(w0*.74))**2;face=1-ss(e,.8,1.1)
    c=1-ss(A,1.5,6.5);c=cv2.dilate(c,np.ones((5,5),np.uint8))
    c*=ss(al,.04,.35)*(1-face)*ss(yy*H,fy,fy+w0*.2)
    c=np.maximum(c,ss(-A,.2,1.8)*ss(al,.3,.7)*ss(yy*H,y0+h0*.3,y0+h0*.5))
    c*=.45+.55*ss(lab[...,0],9,24)
    g=cv2.GaussianBlur(c,(0,0),1.1)[...,None]
    a=al[...,None]
    lum=(im*np.array([.114,.587,.299],np.float32)).sum(2,keepdims=True)
    # sweat : vert sauge -> anthracite bleuté, matière conservée
    cloth=np.power(lum,1.5)*np.array([.76,.66,.69],np.float32)*.80
    cloth=cloth*.88+im*np.array([.42,.36,.34],np.float32)*.12
    im=im*(1-g)+cloth*g
    # peau : chaleur et contraste ; fond : plus sombre, bleu dense
    fg=im*np.array([.965,1.0,1.03],np.float32);fg=curve(fg,.45);fl=(fg*np.array([.114,.587,.299],np.float32)).sum(2,keepdims=True);fg=fl+(fg-fl)*.88
    l=(im*np.array([.114,.587,.299],np.float32)).sum(2,keepdims=True)
    bg=l+(im-l)*1.12;bg=np.power(np.clip(bg,0,1),1.22)*np.array([1.02,.86,.88],np.float32)
    hh=cv2.cvtColor(np.clip(bg,0,1).astype(np.float32),cv2.COLOR_BGR2HSV);Hh=hh[...,0];wh=ss(Hh,192,212)*(1-ss(Hh,285,300));hh[...,0]=Hh*(1-wh)+(268+(Hh-240)*.08)*wh;bg=cv2.cvtColor(hh,cv2.COLOR_HSV2BGR)
    im=fg*a+bg*(1-a)
    return np.clip(im,0,1),g[...,0]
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
def hp(i):
    while not os.path.exists(f'work/matte/{i:04d}.raw'):i+=-1 if i in(193,194,195) or 619<i<640 else 1
    a=np.fromfile(f'work/matte/{i:04d}.raw',np.uint8).reshape(960,540);m=cv2.morphologyEx((a>16).astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
    t=int(np.argmax(m.any(1)));r=np.flatnonzero(m[t+HK]);return t,r[0],r[-1]
def head(i):# contour réel des cheveux : courbe de crâne ajustée (sommet + tempes), lissée sur 9 images
    t,l,r=np.mean([hp(k) for k in range(i-4,i+5)],0);a=np.fromfile(f'work/matte/{i:04d}.raw',np.uint8).reshape(960,540)
    y,x=np.mgrid[0:960,0:540].astype(np.float32);u=np.clip(abs(x-(l+r)/2)/((r-l)/2),0,1);e=t+HK*(1-(1-u**2.25)**(1/2.25))
    s=np.clip(y-e+.5,0,1)*(u<1);s=np.where(y>t+HK,a/255.,s).astype(np.float32)
    return np.clip(cv2.resize(cv2.GaussianBlur(s,(0,0),1.1),(W,H),interpolation=cv2.INTER_CUBIC),0,1)
BR=rng.random((40,40))
def mosaic(im,i,s):# visage pixelisé : « tu n'aimes pas apparaître »
    k=ss(s,4.72,4.98)
    if s<4.72 or s>6.44:return im
    v=np.array([hp(j) for j in range(i-2,i+3)],float).mean(0)*2;t,l,r=v;w=(r-l)*1.12;cx=(l+r)/2;b=int(round(w/36))*4;n=11;m=13
    x0=int(cx-n*b/2);y0=int(t-b*.4);x0=int(np.clip(x0,0,W-n*b));P=im[y0:y0+m*b,x0:x0+n*b];q=cv2.resize(P,(n,m),interpolation=cv2.INTER_AREA)
    q=np.clip(q*1.08,0,1);big=cv2.resize(q,(n*b,m*b),interpolation=cv2.INTER_NEAREST);gy,gx=np.mgrid[0:m,0:n]
    d=((gx-(n-1)/2)/(n/2))**2+((gy-(m-1)/2)/(m/2))**2;on=(d<.98)&(BR[:m,:n]<k*1.01);on=cv2.resize(on.astype(np.uint8),(n*b,m*b),interpolation=cv2.INTER_NEAREST)[...,None]
    im=im.copy();im[y0:y0+m*b,x0:x0+n*b]=P*(1-on)+big*on;return im
def swap(im,s):# « à ta place » : l'homme se recompose en personnage virtuel, bloc par bloc
    if not 19.76<=s<=21:return im
    n=int(round((s-19.76)*30));c=cv2.imread(f'assets/clips/sw/{n:03d}.jpg').astype(np.float32)/255;z=1+.05*(s-19.76);c=cv2.warpAffine(c,np.float32([[z,0,W/2*(1-z)],[0,z,H*.35*(1-z)]]),(W,H),flags=cv2.INTER_CUBIC)
    B=90;gy,gx=np.mgrid[0:22,0:12];th=.30*BR[:22,:12]+.20*np.hypot((gx-5.5)/6,(gy-8)/12);a=(s-19.78)-th
    st=cv2.resize(np.where(a<0,0,np.where(a<.085,1,2)).astype(np.uint8),(12*B,22*B),interpolation=cv2.INTER_NEAREST)[:H,:W,None]
    pc=np.array([[255,0,123],[224,0,90],[143,0,51],[255,255,255]],np.float32)/255;pc=cv2.resize(pc[(BR[:22,:12]*997).astype(int)%4],(12*B,22*B),interpolation=cv2.INTER_NEAREST)[:H,:W]
    return np.where(st==0,im,np.where(st==1,pc,c))
def frame(f):
    n=f'work/ov/{f:04d}'
    if os.path.exists(n+'_f0.jpg'):
        k=[cv2.imread(f'{n}_f{i}.jpg').astype(np.float32)/255 for i in range(8) if os.path.exists(f'{n}_f{i}.jpg')]
        im=np.mean(k,0)
        if im[3:60,3:60].min()>.97:return im # scènes du logo : blanc et couleurs intacts
        im=bloom(im,.55,.55);return grain(im,f,.016)
    i=srcf(f);s=i/30;b=rd(i);al=np.fromfile(f'work/matte/{min(i,619) if i<640 else i:04d}.raw',np.uint8).reshape(960,540)
    al=cv2.resize(al,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
    im,g=grade(b,al);im=mosaic(im,i,s)
    q=[k for k,x in enumerate(SH) if s>=x[0]][-1];t0,z0,z1,cx,cy=SH[q];d=SH[q+1][0]-t0;u=min(1,(s-t0)/d)
    z=z0+(z1-z0)*u
    if q in(1,2,4,6,8,11,13,14):z*=1+.07*np.exp(-(s-t0)*11)
    M=np.float32([[z,0,cx*W*(1-z)],[0,z,cy*H*(1-z)]])
    im=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT);al=cv2.warpAffine(al,M,(W,H),borderMode=cv2.BORDER_REPLICATE)
    if os.path.exists(n+'_b.png'):
        o=cv2.imread(n+'_b.png',-1);h=cv2.warpAffine(head(i),M,(W,H))[...,None];im=over(im*(.75+.25*h),o,1-h)
    im=im+(im-cv2.GaussianBlur(im,(0,0),1.8))*.45
    im=swap(im,s)
    im=np.clip(im,0,1)*VIG*(1-.2*CHEST);im=bloom(im,.62,.35)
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
