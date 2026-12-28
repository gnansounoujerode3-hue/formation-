# Client logo -> dark-background version (black lettering turned white, purple untouched) split into parts so it can assemble on screen
import cv2,numpy as np,json,os
im=cv2.imread('in/logo.png',-1); a=im[...,3]; os.makedirs('assets/logo',exist_ok=True)
rgb=im[...,:3].astype('float32'); sat=rgb.max(2)-rgb.min(2); dark=(rgb.max(2)<90)&(sat<45)
k,l,s,_=cv2.connectedComponentsWithStats((a>40).astype('uint8')); near=cv2.dilate((a>40).astype('uint8'),np.ones((5,5)))
P=[]; dist=[]
ids=[i for i in range(1,k) if s[i][4]>60]
for i in ids: dist.append(cv2.distanceTransform((l!=i).astype('uint8'),cv2.DIST_L2,3))
own=np.array(ids)[np.argmin(np.array(dist),0)]
for i in ids:
    x,y,w,h,A=s[i]; m=(own==i)&(near>0); text=np.median(rgb[l==i].max(1))<40
    o=im.copy(); o[...,3]=np.where(m,a,0)
    if text: o[...,:3]=255; o[...,3]=np.where(m,np.clip((a.astype('float32')-8)*1.15,0,255),0)
    else:
        w0=(rgb.min(1 if 0 else 2)>200); o[w0,:3]=255                         # clean whites inside the mark / PRO pill
    b=4; x0,y0,x1,y1=max(0,x-b),max(0,y-b),x+w+b,y+h+b; n=f'p{len(P)}'
    cv2.imwrite(f'assets/logo/{n}.png',o[y0:y1,x0:x1])
    kind='mark' if w>400 and y<300 else 'px' if y<500 else 'video' if y<700 else 'pro' if w>400 else 'ai'
    P.append(dict(n=n,x=int(x0),y=int(y0),w=int(x1-x0),h=int(y1-y0),k=kind))
json.dump(sorted(P,key=lambda p:(p['k'],p['x'])),open('assets/logo/parts.json','w')); print([(p['k'],p['x']) for p in P])
F=np.zeros((1254,1254,4),'uint8')
for p in P:
    q=cv2.imread(f"assets/logo/{p['n']}.png",-1); r=F[p['y']:p['y']+p['h'],p['x']:p['x']+p['w']]; r[q[...,3]>r[...,3]]=q[q[...,3]>r[...,3]]
cv2.imwrite('assets/logo/logo-fond-sombre.png',F)
A=F[...,3:]/255.; cv2.imwrite('work/qc/logo2.jpg',(F[...,:3]*A+np.array([60,14,24])*(1-A)).astype('uint8')[130:1040])
