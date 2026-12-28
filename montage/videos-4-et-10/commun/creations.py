# The client's own AI videos -> full-screen shots (work/b/<name>) and looping card clips (work/k/<name>)
# burnt-in captions sit in the lower fifth of the sources: every crop stops above them. 360p sources go through Real-ESRGAN.
import cv2,numpy as np,os,sys,time
W,H=1080,1920
# work/clips.json: {"full":[[name,file,height,top,x-centre,start,len,z0,z1,wire],...],"cards":[[file,height,start,bounce],...]}
import json
CL=json.load(open('work/clips.json'))
NC=110; only=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='-' else None; test=len(sys.argv)==3
net=None
def sr(im):
    global net
    import ncnn
    if net is None:
        net=ncnn.Net(); net.opt.num_threads=2; p='ext/sr/android/ncnn-app/app/src/main/assets/realesr_general_x4v3.ncnn'; net.load_param(p+'.param'); net.load_model(p+'.bin')
    x=cv2.cvtColor(im,cv2.COLOR_BGR2RGB).transpose(2,0,1).astype('float32')/255
    e=net.create_extractor(); e.input('in0',ncnn.Mat(np.ascontiguousarray(x)).clone()); o=np.array(e.extract('out0')[1])
    o=cv2.cvtColor(np.clip(o.transpose(1,2,0),0,1),cv2.COLOR_RGB2BGR)*255
    l=cv2.resize(im,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC).astype('float32'); return np.clip(.82*o+.18*l,0,255).astype('uint8')
yy,xx=np.mgrid[0:H,0:W].astype('float32')
SH=(1-.30*np.clip((yy/H-.60)/.4,0,1))*(1-.28*np.clip(((xx/W-.5)/.62)**2+((yy/H-.42)/.75)**2-.45,0,1)); SH=SH[...,None]
def look(g,full=True):
    g=g.astype('float32')/255; g=np.clip(g,0,1); g=g*.72+.28*(3*g*g-2*g**3)             # contrast
    m=g.mean(2,keepdims=True); g=g+(1-m)**3*np.array([.020,.004,-.004],'float32')       # cool shadows: sits with the studio shots
    g=m+(g-m)*1.05
    if full: g=g*SH
    return (np.clip(g,0,1)*255).round().astype('uint8')
def sharp(g,a=.45,s=1.4): b=cv2.GaussianBlur(g,(0,0),s); return cv2.addWeighted(g,1+a,b,-a,0)
def box(im,h,top,cx):
    S=im.shape[0]; ch=h*S; cw=ch*9/16; x0=np.clip(cx*im.shape[1]-cw/2,0,im.shape[1]-cw); return x0,top*S,cw,ch
def warp(im,b,z,ow,oh,cy=.36):
    x0,y0,cw,ch=b; s=ow/cw*z; tx=ow*.5-(x0+cw*.5)*s; ty=oh*cy-(y0+ch*cy)*s
    return cv2.warpAffine(im,np.float32([[s,0,tx],[0,s,ty]]),(ow,oh),flags=cv2.INTER_LANCZOS4 if s>=1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
def opener(src,h):
    c=cv2.VideoCapture(f'in/{src}.mp4'); low=c.get(4)<1000; st=[-9]
    def rd(k):
        if k!=st[0]: c.set(1,k)
        f=c.read()[1]; st[0]=k+1
        return sr(f[:int(f.shape[0]*min(1,h+.01))]) if low else f
    return rd
def fbox(im,h,top,cx):   # box in source fractions even when the frame was cropped before upscaling
    S=im.shape[1]*16/9; ch=h*S; cw=ch*9/16; return np.clip(cx*im.shape[1]-cw/2,0,im.shape[1]-cw),top*S,cw,ch
_g=np.zeros((H,W),'float32')
def wire(o):   # "being generated" look: glowing contours + luminance dots on midnight violet
    y=cv2.GaussianBlur(cv2.cvtColor(o,cv2.COLOR_BGR2GRAY),(0,0),2.2).astype('float32')/255
    d=cv2.GaussianBlur(y,(0,0),1.6)-cv2.GaussianBlur(y,(0,0),4.2); e=np.clip(np.abs(d)*30-.34,0,1)
    s=18; sm=cv2.resize(y,(W//s,H//s),interpolation=cv2.INTER_AREA); lum=cv2.resize(sm,(W,H),interpolation=cv2.INTER_NEAREST); fy=(yy%s)-s/2+.5; fx=(xx%s)-s/2+.5
    dot=np.clip((lum**.8*6.6)-np.hypot(fx,fy)+.5,0,1)*np.clip(lum*1.7,0,1)
    g=np.array([.27,.055,.10],'float32')*(.35+.9*y[...,None])
    g=g+dot[...,None]*np.array([1.0,.36,.50],'float32')*.62; el=cv2.GaussianBlur(e,(0,0),7)
    g=g+e[...,None]*np.array([1.,.80,.86],'float32')*.85+el[...,None]*np.array([1.,.32,.52],'float32')*.75
    return (np.clip(g*SH,0,1)*255).round().astype('uint8')
for name,src,h,top,cx,a,n,z0,z1,wr in CL['full']:
    if only and name not in only: continue
    rd=opener(src,h+top); t=time.time(); os.makedirs(f'work/b/{name}',exist_ok=True)
    if wr: os.makedirs(f'work/b/{name}_w',exist_ok=True)
    for i in ([n//2] if test else range(n)):
        im=rd(a+i); b=fbox(im,h,top,cx); K=6 if i<7 and not wr else 1; acc=0
        for k in range(K):
            p=i+.5*k/K; z=z0+(z1-z0)*p/(n-1)+(0 if wr else .20*np.exp(-p/2.6)); acc=acc+warp(im,b,z,W,H).astype('float32')
        o=np.clip(acc/K,0,255).astype('uint8'); cv2.imwrite(f'work/b/{name}/{i:03d}.jpg',look(sharp(o)),[1,96])
        if wr: cv2.imwrite(f'work/b/{name}_w/{i:03d}.jpg',wire(o),[1,95])
    print(name,round(time.time()-t,1),flush=True)
for src,hk,ca,bn in CL['cards']:
    if only and src not in only: continue
    rd=opener(src,hk); t=time.time(); os.makedirs(f'work/k/{src}',exist_ok=True)
    for i in ([40] if test else range(NC)):
        im=rd(ca+(i if not bn or i<bn else 2*bn-2-i)); o=warp(im,fbox(im,hk,0,.5),1.0,1080,1920); o=cv2.resize(o,(540,960),interpolation=cv2.INTER_AREA); cv2.imwrite(f'work/k/{src}/{i:03d}.jpg',look(sharp(o,.35,1.),False),[1,95])
    print('card',src,round(time.time()-t,1),flush=True)
