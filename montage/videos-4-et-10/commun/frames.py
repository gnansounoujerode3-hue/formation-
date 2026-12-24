# graded talking-head frames; ranges come from work/plans.json (the wipes baked into the sources are cut out of them)
import cv2,numpy as np,sys,os
from grade import grade
k,K=int(sys.argv[1]),int(sys.argv[2]); cv2.setNumThreads(1)
os.makedirs('work/face',exist_ok=True); os.makedirs('work/fg',exist_ok=True)
import json; J=json.load(open('work/plans.json')); R=J['R']; FG=J['FG']
need=[n for a,b in R for n in range(a,b)]
if len(sys.argv)>3: S=set(map(int,open(sys.argv[3]).read().split())); need=[n for n in need if n in S]
if len(sys.argv)<=3: need=[n for n in need if not os.path.exists(f"work/face/{n:04d}.jpg")]
need=need[k*len(need)//K:(k+1)*len(need)//K]
c=cv2.VideoCapture('raw.mp4')
def rd(n): c.set(1,n); return c.read()[1],cv2.imread(f'work/alpha/{n:04d}.png',0)
last=-9
for n in need:
    f,a=rd(n) if n!=last+1 else (c.read()[1],cv2.imread(f'work/alpha/{n:04d}.png',0)); last=n
    g,al=grade(f,a)
    cv2.imwrite(f'work/face/{n:04d}.jpg',g,[1,97])
    if any(x<=n<y for x,y in FG): cv2.imwrite(f'work/fg/{n:04d}.png',np.dstack([g,al]),[cv2.IMWRITE_PNG_COMPRESSION,2])
print('done',k)
