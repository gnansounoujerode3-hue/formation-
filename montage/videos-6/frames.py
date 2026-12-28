# graded talking-head frames v2 — environnement conservé (pas de matte requis).
# ranges from work/plans.json ; alpha (work/alpha) optionnel : s'il manque, étalonnage plein cadre.
import cv2,numpy as np,sys,os
from grade import grade
k,K=int(sys.argv[1]),int(sys.argv[2]); cv2.setNumThreads(1)
os.makedirs('work/face',exist_ok=True)
import json; J=json.load(open('work/plans.json')); R=J['R']
need=[n for a,b in R for n in range(a,b)]
if len(sys.argv)>3: S=set(map(int,open(sys.argv[3]).read().split())); need=[n for n in need if n in S]
if len(sys.argv)<=3: need=[n for n in need if not os.path.exists(f"work/face/{n:04d}.jpg")]
need=need[k*len(need)//K:(k+1)*len(need)//K]
c=cv2.VideoCapture('raw.mp4')
def rd(n):
    c.set(1,n); ok,f=c.read()
    p=f'work/alpha/{n:04d}.png'; a=cv2.imread(p,0) if os.path.exists(p) else None
    return f,a
last=-9
for n in need:
    f,a=rd(n) if n!=last+1 else (c.read()[1], (lambda p: cv2.imread(p,0) if os.path.exists(p) else None)(f'work/alpha/{n:04d}.png')); last=n
    if f is None: print('skip',n); continue
    g=grade(f,a)
    cv2.imwrite(f'work/face/{n:04d}.jpg',g,[1,95])
print('done',k)
