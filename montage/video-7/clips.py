# prépare les vidéos des cartes : décors remplacés (d1..d3), cadre 3D (dim), aperçus bruts (br)
import cv2,numpy as np,os,sys
from comp import *
def wr(p,im,q=95):os.makedirs(os.path.dirname(p),exist_ok=True);cv2.imwrite(p,np.clip(im*255+.5,0,255).astype(np.uint8),[1,q])
def cover(im,w,h):
    k=max(w/im.shape[1],h/im.shape[0]);im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);y=(im.shape[0]-h)//2;x=(im.shape[1]-w)//2;return im[y:y+h,x:x+w]
BG={n:cover(cv2.imread(f'assets/bg{n}.jpg').astype(np.float32)/255,W,H) for n in(1,2,3)}
LUT={1:((.95,1.0,1.06),1.02),2:((.96,1.0,1.03),1.06),3:((.93,.99,1.05),1.04)}
def decor(i,n):
    b,al=lire(i);im=grade(b,al)
    a=cv2.GaussianBlur(np.clip(al*1.25-.12,0,1),(0,0),1.2)[...,None];t,g=LUT[n];bg=BG[n]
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
        for n,a in((1,520),(2,720),(3,388)):
            for k in range(75):wr(f'assets/clips/d{n}/{k:03d}.jpg',crop(decor(a+k,n)))
    if 'br' in w:
        for k in range(100):wr(f'assets/clips/br/{k:03d}.jpg',crop(brut(lire(484+k)[0])))
        for n,a in((4,150),(5,750),(6,1200)):
            for k in range(75):
                b,al=lire(a+k);im=grade(b,al)
                if n==5:l=(im*np.array([.114,.587,.299],np.float32)).sum(2,keepdims=True);im=np.clip(l*1.15-.02,0,1)*np.array([.93,.98,1.03],np.float32)
                wr(f'assets/clips/d{n}/{k:03d}.jpg',crop(im*VIG))
    if 'dim' in w:
        os.makedirs('assets/clips/dim',exist_ok=True)
        b,al=lire(1293);m=(cv2.dilate(al,np.ones((41,41),np.uint8))>.03).astype(np.uint8);g=grade(b,al*0)
        s=cv2.resize(g,(270,480));mm=cv2.resize(m,(270,480));p=cv2.inpaint((s*255).astype(np.uint8),mm,9,cv2.INPAINT_TELEA).astype(np.float32)/255;wr('assets/clips/dimbg.jpg',cv2.resize(cv2.GaussianBlur(p,(0,0),28),(1080,1920),interpolation=cv2.INTER_CUBIC)*1.25)
        for k in range(60):
            b,al=lire(1290+k);im=grade(b,al);im=im+(im-cv2.GaussianBlur(im,(0,0),1.6))*.4
            o=np.dstack([np.clip(im,0,1),net(np.clip(al*1.8-.72,0,1))]);cv2.imwrite(f'assets/clips/dim/{k:03d}.png',cv2.resize((o*255).astype(np.uint8),(810,1440),interpolation=cv2.INTER_AREA),[16,3])
    if 'fin' in w:
        os.makedirs('assets/clips/fin',exist_ok=True)
        for k in range(48):
            b,al=lire(1362+int(k*24/47));im=grade(b,al);im=im+(im-cv2.GaussianBlur(im,(0,0),1.6))*.4
            o=np.dstack([np.clip(im*1.06,0,1),net(np.clip(al*1.7-.62,0,1))]);cv2.imwrite(f'assets/clips/fin/{k:03d}.png',cv2.resize((o*255).astype(np.uint8),(810,1440),interpolation=cv2.INTER_AREA),[16,3])
