# graded talking-head frames; wipes baked in by Google Vids are rebuilt from the nearest clean frame
import cv2,numpy as np,sys,os
from grade import grade
k,K=int(sys.argv[1]),int(sys.argv[2]); cv2.setNumThreads(1)
os.makedirs('work/face',exist_ok=True); os.makedirs('work/fg',exist_ok=True)
R=[(37,200),(404,579),(740,786),(836,942),(1017,1213)]
FG=[(136,200),(440,500),(1148,1213)]
need=[n for a,b in R for n in range(a,b)]
if len(sys.argv)>3: S=set(map(int,open(sys.argv[3]).read().split())); need=[n for n in need if n in S]
need=need[k::K]
c=cv2.VideoCapture('raw.mp4')
def rd(n): c.set(1,n); return c.read()[1],cv2.imread(f'work/alpha/{n:04d}.png',0)
CL={}
def clean(n):
    if n not in CL: CL[n]=rd(n)
    return CL[n]
def edge(f,ref,axis):   # first row/col of the incoming clip, measured from the far side
    d=np.abs(f.astype(int)-ref.astype(int)).mean(2).mean(axis); N=len(d); bad=d>7
    i=N
    while i>0 and bad[i-3:i].mean()>0.3: i-=2
    return i
def patch(n,f,a):
    H,W=f.shape[:2]; m=np.zeros((H,W),'float32')
    if 191<=n<200: rf=190; off={191:4,192:9,193:18,194:32,195:53}.get(n) or W-edge(f,clean(rf)[0],0); m[:,max(0,W-off-14):]=1; ax=0
    elif 571<=n<579: rf=570; off={571:4,572:13,573:29,574:54,575:91}.get(n) or H-edge(f,clean(rf)[0],1); m[max(0,H-off-14):]=1; ax=1
    elif 1017<=n<1022: rf=1023; off={1017:53,1018:32,1019:18,1020:9,1021:4}[n]; m[:,W-off-14:]=1; ax=0
    else: return f,a
    if n in(196,197,198,199,576,577,578): print('edge',n,off,flush=True)
    m=cv2.GaussianBlur(m,(0,0),5); m=np.maximum(m,(m>0.5)*1.0)[...,None]; rfim,ra=clean(rf)
    return (f*(1-m)+rfim*m).astype('uint8'),(a*(1-m[...,0])+ra*m[...,0]).astype('uint8')
last=-9
for n in need:
    f,a=rd(n) if n!=last+1 else (c.read()[1],cv2.imread(f'work/alpha/{n:04d}.png',0)); last=-9
    f,a=patch(n,f,a); g,al=grade(f,a)
    cv2.imwrite(f'work/face/{n:04d}.jpg',g,[1,97])
    if any(x<=n<y for x,y in FG): cv2.imwrite(f'work/fg/{n:04d}.png',np.dstack([g,al]),[cv2.IMWRITE_PNG_COMPRESSION,2])
print('done',k)
