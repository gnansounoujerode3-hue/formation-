import cv2,numpy as np,glob,os,sys
k0,K0=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,1)
ch=[]
import json; R=json.load(open('work/plans.json'))['R']      # source ranges used on screen; run this before frames.py
for n in [n for x,y in R for n in range(x,y)][k0::K0]:
    q=f'work/alpha/{n:04d}.png'; a=cv2.imread(q,0); m=(a<200).astype('uint8')
    k,l,st,_=cv2.connectedComponentsWithStats(m); h=np.zeros_like(m)
    for i in range(1,k):
        x,y,w,hh,A=st[i]
        if x>0 and y>0 and x+w<1080 and y+hh<1920 and y>700: h[l==i]=1
    if h.sum()>250:
        h=cv2.dilate(h,np.ones((25,25))); b=np.maximum(a,cv2.GaussianBlur(h*255,(0,0),3)); cv2.imwrite(q,b); ch.append(n)
print(len(ch),ch[:3],ch[-3:]); open('work/redo.txt','w').write(' '.join(map(str,ch)))
