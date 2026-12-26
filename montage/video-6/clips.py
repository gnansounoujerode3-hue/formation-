# prépare les vidéos des cartes : décors remplacés (d1..d3), cadre 3D (dim), aperçus bruts (br)
import cv2,numpy as np,os,sys
from comp import *
def wr(p,im,q=95):os.makedirs(os.path.dirname(p),exist_ok=True);cv2.imwrite(p,np.clip(im*255+.5,0,255).astype(np.uint8),[1,q])
def cover(im,w,h):
    k=max(w/im.shape[1],h/im.shape[0]);im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);y=(im.shape[0]-h)//2;x=(im.shape[1]-w)//2;return im[y:y+h,x:x+w]
BG={n:cover(cv2.imread(f'assets/bg{n}.jpg').astype(np.float32)/255,W,H) for n in(1,2,3)}
LUT={1:((1.10,1.0,.93),.96),2:((.90,1.0,1.08),1.12),3:((.86,.98,1.10),1.02)}
def decor(i,n):
    b,al=lire(i);im=grade(b,al);hs=cv2.cvtColor(b,cv2.COLOR_BGR2HSV);gr=ss(hs[...,0],55,72)*(1-ss(hs[...,0],150,170))*ss(hs[...,1],.3,.5)
    fe=cv2.GaussianBlur(cv2.morphologyEx((gr>.3).astype(np.float32)*(yy>.55),cv2.MORPH_CLOSE,np.ones((31,31),np.uint8)),(0,0),5);a=np.maximum(np.clip(al*1.25-.12,0,1),fe);a=cv2.GaussianBlur(a,(0,0),1.2)[...,None];t,g=LUT[n];z=1.0+.0006*(i%200);bg=BG[n]
    fg=np.clip(im*np.array(t,np.float32)*g,0,1);wrap=cv2.GaussianBlur(bg,(0,0),25)*(cv2.GaussianBlur(1-a,(0,0),14)[...,None])*a
    return fg*a+bg*(1-a)+wrap*.55
def net(a):
    n,l,s,_=cv2.connectedComponentsWithStats((a>.05).astype(np.uint8));k=1+np.argmax(s[1:,4]);return a*(l==k)
def op(a):
    o=cv2.GaussianBlur(cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((17,17),np.uint8)),(0,0),1.2);r=(xx*W>690)*(yy*H>680)*(yy*H<1010);return np.where(r,o,a)
def crop(im,w=720,h=1200,y=0):return cv2.resize(im[y:y+1800],(w,h),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    w=sys.argv[1:]
    if 'd' in w:
        for n,a in((1,168),(2,300),(3,948)):
            for k in range(58):wr(f'assets/clips/d{n}/{k:03d}.jpg',crop(decor(a+k,n)))
    if 'br' in w:
        for k in range(100):wr(f'assets/clips/br/{k:03d}.jpg',crop(brut(lire(476+k if k<40 else 476+79-k if k<79 else 476)[0]) if False else brut(base(rd(476+k)))))
        for n,a in((4,150),(5,902),(6,1132)):
            for k in range(75):
                b,al=lire(a+k);im=grade(b,al)
                if n==5:l=(im*np.array([.114,.587,.299],np.float32)).sum(2,keepdims=True);im=np.clip(l*1.15-.02,0,1)*np.array([.93,.98,1.03],np.float32)
                wr(f'assets/clips/d{n}/{k:03d}.jpg',crop(im*VIG))
    if 'dim' in w:
        os.makedirs('assets/clips/dim',exist_ok=True)
        b,al=lire(1062);m=(cv2.dilate(al,np.ones((41,41),np.uint8))>.03).astype(np.uint8);g=grade(b,al*0)
        s=cv2.resize(g,(270,480));mm=cv2.resize(m,(270,480));p=cv2.inpaint((s*255).astype(np.uint8),mm,9,cv2.INPAINT_TELEA).astype(np.float32)/255;wr('assets/clips/dimbg.jpg',cv2.resize(cv2.GaussianBlur(p,(0,0),28),(1080,1920),interpolation=cv2.INTER_CUBIC)*1.25)
        for k in range(60):
            b,al=lire(1059+k);im=grade(b,al);hs=cv2.cvtColor(b,cv2.COLOR_BGR2HSV);im=im+(im-cv2.GaussianBlur(im,(0,0),1.6))*.4
            o=np.dstack([np.clip(im,0,1),net(np.clip(al*1.8-.72,0,1))]);cv2.imwrite(f'assets/clips/dim/{k:03d}.png',cv2.resize((o*255).astype(np.uint8),(810,1440),interpolation=cv2.INTER_AREA),[16,3])
    if 'fin' in w:
        os.makedirs('assets/clips/fin',exist_ok=True)
        for k in range(45):
            b,al=lire(1313+k);im=grade(b,al);im=im+(im-cv2.GaussianBlur(im,(0,0),1.6))*.4
            hs=cv2.cvtColor(b,cv2.COLOR_BGR2HSV);gr=cv2.GaussianBlur(ss(hs[...,0],50,68)*(1-ss(hs[...,0],150,170))*ss(hs[...,1],.25,.45)*(yy>.7),(0,0),2);px,py=xx*W,yy*H;ch=ss(px-np.maximum(0,840-py)*.85,706,722)*ss(py,735,765)*(1-ss(py,985,1010))*(1-ss(cv2.GaussianBlur(im.mean(2),(0,0),2),.13,.21));gr=np.maximum(gr,cv2.GaussianBlur(ch,(0,0),2))
            o=np.dstack([np.clip(im*1.08,0,1),net(op(np.clip(al*1.7-.62,0,1)*(1-gr)))]);cv2.imwrite(f'assets/clips/fin/{k:03d}.png',cv2.resize((o*255).astype(np.uint8),(810,1440),interpolation=cv2.INTER_AREA),[16,3])
