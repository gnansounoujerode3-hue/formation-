# The client's own AI videos -> full-screen shots (work/b/<name>) and looping card clips (work/k/<name>)
# burnt-in captions sit in the lower fifth of the sources: every crop stops above them. 360p sources go through Real-ESRGAN.
import cv2,numpy as np,os,sys,time
W,H=1080,1920
# name, file, caption-free height (0-1), top, x-centre, full-screen (start,len,z0,z1), cards start
L=[('perso1','c3',.755,.0,.50,(62,44,1.00,1.07),150,.755),('perso2','c5',.725,.0,.50,(864,36,1.08,1.00),245,.725),
   ('pub1','c1',.825,.0,.50,(104,24,1.00,1.10),620,.775),('pub2','c6',.750,.0,.50,(396,24,1.10,1.00),454,.750),
   ('prod1','c4',.765,.0,.50,(326,22,1.00,1.09),870,.765),('prod2','c2',1.0,.0,.50,(252,22,1.10,1.02),486,.760)]   # last: card height
NC=110; only=sys.argv[1].split(',') if len(sys.argv)>1 else None; test=len(sys.argv)==3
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
for name,src,h,top,cx,(a,n,z0,z1),ca,hk in L:
    if only and name not in only: continue
    c=cv2.VideoCapture(f'in/{src}.mp4'); low=c.get(4)<1000; t=time.time()
    def rd(k): c.set(1,k); f=c.read()[1]; return sr(f[:int(f.shape[0]*min(1,h+.01))]) if low else f
    for d in('b','k'): os.makedirs(f'work/{d}/{name}',exist_ok=True)
    def fbox(im,h=h):   # box in source fractions even when the frame was cropped before upscaling
        S=im.shape[1]*16/9; ch=h*S; cw=ch*9/16; return np.clip(cx*im.shape[1]-cw/2,0,im.shape[1]-cw),top*S,cw,ch
    for i in ([n//2] if test else range(0 if len(sys.argv)<=3 else n,n)):
        im=rd(a+i); b=fbox(im); K=6 if i<7 else 1; acc=0
        for k in range(K):
            p=i+.5*k/K; z=z0+(z1-z0)*p/(n-1)+.20*np.exp(-p/2.6); acc=acc+warp(im,b,z,W,H).astype('float32')
        o=np.clip(acc/K,0,255).astype('uint8'); cv2.imwrite(f'work/b/{name}/{i:03d}.jpg',look(sharp(o)),[1,96])
    for i in ([40] if test else range(NC)):
        im=rd(ca+(i if src!='c6' or i<97 else 192-i)); o=warp(im,fbox(im,hk),1.0,1080,1920); o=cv2.resize(o,(540,960),interpolation=cv2.INTER_AREA); cv2.imwrite(f'work/k/{name}/{i:03d}.jpg',look(sharp(o,.35,1.),False),[1,95])
    print(name,round(time.time()-t,1),flush=True)
