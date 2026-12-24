import cv2,numpy as np
H,W=1920,1080
yy,xx=np.mgrid[0:H,0:W].astype('float32')
def lin(x): return np.power(x,2.2)
def gam(x): return np.power(np.clip(x,0,1),1/2.2)
VIG=1-0.55*np.clip((((xx-540)/760)**2+((yy-820)/1150)**2)-0.25,0,1)
BOT=1-0.42*np.clip((yy-1330)/590,0,1)          # floor falls into darkness
def grade(bgr,a):
    f=bgr.astype('float32')/255; a=a.astype('float32')/255
    # clean the matte: keep it solid inside, trim fringe
    a=np.clip((a-0.30)/0.66,0,1); a=a*a*(3-2*a)
    # detail: small + mid radius unsharp
    b1=cv2.GaussianBlur(f,(0,0),1.3); b2=cv2.GaussianBlur(f,(0,0),14)
    f=np.clip(f+0.55*(f-b1)+0.12*(f-b2),0,1)
    hsv=cv2.cvtColor(f,cv2.COLOR_BGR2HSV); h,s,v=cv2.split(hsv)
    A=a[...,None]
    L=lin(f)
    # --- hoodie key (green/olive hue on the subject) -> deep midnight charcoal
    c=cv2.GaussianBlur(f,(0,0),3.0); C=cv2.split(c); tot=C[0]+C[1]+C[2]+0.02
    warm=(C[2]-C[1])/tot                      # skin is strongly red>green, the hoodie never is
    t=np.clip((warm-0.035)/0.05,0,1); key=1-t*t*(3-2*t)      # not multiplied by the matte: that left a pale un-keyed line along the hoodie contour
    key=cv2.GaussianBlur(cv2.morphologyEx(key,cv2.MORPH_CLOSE,np.ones((9,9))),(0,0),2.0)
    # face/hair zone keeps its own tone: fade the key where pixels are nearly black already
    lum=(L@np.array([.0722,.7152,.2126],'float32'))[...,None]
    hood=(np.power(lum,1.12)*np.array([0.43,0.47,0.40],'float32'))*0.72+L*0.05
    subj=L*np.array([0.97,0.99,1.04],'float32')*1.02
    k=key[...,None]; subj=subj*(1-k)+hood*k
    # --- background: darker, violet pulled to electric blue
    bg=L.copy(); B,G,R=cv2.split(bg)
    viol=np.clip(R-G,0,1); R=R-viol*0.62*np.clip(B*6,0,1); 
    bg=cv2.merge([B*1.18,G*0.94,R])*0.72
    bl=bg.max(2,keepdims=True); neon=np.clip((bg.min(2,keepdims=True)-0.16)/0.25,0,1)*np.clip(1-xx/150,0,1)[...,None]; neon=cv2.GaussianBlur(np.clip(cv2.dilate(neon,np.ones((41,41)))*1.4,0,1),(0,0),9)[...,None]
    bg=bg/(1+1.1*np.clip(bl-0.22,0,1)); bg=bg*(1-neon)+neon*np.array([0.30,0.045,0.012],'float32')
    o=subj*A+bg*(1-A)
    # --- synthetic blue rim light on the left contour
    sh=cv2.warpAffine(a,np.float32([[1,0,20],[0,1,6]]),(W,H)); rim=np.clip(a-sh,0,1)
    rim=cv2.GaussianBlur(rim,(0,0),6)*cv2.erode(a,np.ones((7,7)))**2*np.clip(1-(yy-1150)/350,0,1)
    o+=(rim*cv2.erode(key,np.ones((9,9)))*np.clip((yy-880)/160,0,1))[...,None]*np.array([0.42,0.12,0.03],'float32')*0.42
    o*= (VIG*BOT)[...,None]
    g=gam(o)
    g=g*0.80+0.20*(3*g*g-2*g*g*g)          # soft S curve
    g=np.clip(g-0.006,0,1)
    # subtle halation from highlights
    hi=np.clip(g-0.62,0,1); g=g+cv2.GaussianBlur(hi,(0,0),22)*np.array([.35,.25,.35],'float32')
    m=(g@np.array([.0722,.7152,.2126],'float32'))[...,None]; g=m+(g-m)*(1-0.12*(A*(1-k)))   # calmer skin saturation
    return (np.clip(g,0,1)*255).round().astype('uint8'),(a*255).round().astype('uint8')
if __name__=='__main__':
    c=cv2.VideoCapture('raw.mp4'); o=[]
    for n in (60,170,300):
        c.set(1,n); _,f=c.read(); a=cv2.imread(f'work/alpha/{n:04d}.png',0); g,_=grade(f,a)
        o+=[f,g]
    cv2.imwrite('work/gt.jpg',cv2.resize(cv2.hconcat(o),(2160,640),interpolation=cv2.INTER_AREA),[1,93])
