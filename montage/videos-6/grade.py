# ÉTALonnage PREMIUM v2 — environnement conservé, identité chaude cinématique.
# Teal-orange : hautes lumières ambre, ombres légèrement froides ; contraste S en espace gamma,
# halation chaude, saturation maîtrisée, vignettage marqué. alpha=None → plein cadre.
import cv2,numpy as np
H,W=1920,1080
yy,xx=np.mgrid[0:H,0:W].astype('float32')
def lin(x): return np.power(np.clip(x,0,1),2.2)
def gam(x): return np.power(np.clip(x,0,1),1/2.2)
R2=(((xx-540)/760)**2+((yy-880)/1180)**2)
VIG=1-0.44*np.clip(R2-0.32,0,1)**1.15
BOT=1-0.24*np.clip((yy-1520)/400,0,1)
TOP=1-0.12*np.clip((300-yy)/300,0,1)
def grade(bgr,a=None):
    f=bgr.astype('float32')/255
    # ---- détail : micro + clarté (clarity)
    b1=cv2.GaussianBlur(f,(0,0),1.2); b2=cv2.GaussianBlur(f,(0,0),16)
    f=np.clip(f+0.48*(f-b1)+0.15*(f-b2),0,1)
    # ---- halation en linéaire (avant la courbe)
    L=lin(f)
    lum=(L*np.array([0.2126,0.7152,0.0722],'float32')).sum(2,keepdims=True)
    hi=np.clip(lum[...,0]-0.42,0,1)                           # seuil ≈ sRGB 0.68
    bloom=cv2.GaussianBlur(hi,(0,0),30)[...,None]
    L=np.clip(L+bloom*np.array([0.30,0.22,0.12],'float32'),0,1)
    # ---- gamma : exposition + contraste S (pivot mi-tons perçus)
    g=np.clip(gam(L)*1.03,0,1)
    # courbe en S : pente 1.26 autour de 0.42, épaule douce, toe qui garde le détail
    g2=0.42+(g-0.42)*1.26
    g2=np.where(g2>0.80,0.80+(g2-0.80)*0.55,g2)               # épaule
    g2=np.where(g2<0.06,0.06*np.power(np.clip(g2,0,1)/0.06,1.35),g2)
    g=np.clip(g2,0,1)
    # ---- teal & orange (masques sur la luminance perçue)
    lm=g.mean(2,keepdims=True)
    sh=np.clip(1-lm*2.2,0,1)
    hiM=np.clip((lm-0.50)/0.50,0,1)
    g=g+sh*np.array([-0.045,0.006,0.062],'float32')           # ombres froides
    g=g+hiM*np.array([0.070,0.026,-0.068],'float32')          # hautes ambre
    g=np.clip(g,0,1)
    # ---- saturation +20 % (identité colorée assumée)
    sat=g.mean(2,keepdims=True)
    g=np.clip(sat+(g-sat)*1.20,0,1)
    # ---- vignettage + pied de frame
    g=np.clip(g*(VIG*BOT*TOP)[...,None],0,1)
    # ---- micro-grain (stabilité du 8 bits)
    r=np.random.RandomState(7); g=np.clip(g+r.normal(0,0.0016,g.shape),0,1)
    out=(g*255).round().astype('uint8')
    if a is not None:                                          # compat v1 : composite sur charbon
        af=np.clip((a.astype('float32')/255-0.30)/0.66,0,1); af=af*af*(3-2*af)
        A=af[...,None]; bgc=np.array([14,10,7],'float32')*np.ones_like(out.astype('float32'))
        out=(out.astype('float32')*A+bgc*(1-A)).round().astype('uint8')
    return out
if __name__=='__main__':
    c=cv2.VideoCapture('raw.mp4'); o=[]
    for n in (60,300,600,900):
        c.set(1,n); _,f=c.read(); g=grade(f); o+=[cv2.resize(f,(405,720)),cv2.resize(g,(405,720))]
        print(n,"raw",round(f.mean(),1),"graded",round(g.mean(),1))
    cv2.imwrite('work/qc/gt2.jpg',cv2.hconcat(o),[1,92])
