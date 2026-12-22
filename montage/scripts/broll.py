import cv2,numpy as np,os
OUT=[('perso1',44,(-1,.15),(1.14,1.03),(.5,.36)),('perso2',36,(1,.1),(1.10,1.24),(.5,.30)),('pub1',24,(-1,-.4),(1.20,1.05),(.5,.48)),
     ('pub2',24,(1,.6),(1.04,1.20),(.5,.48)),('prod1',22,(1,-.2),(1.06,1.22),(.52,.56)),('prod2',22,(-1,.3),(1.22,1.06),(.5,.45))]
W,H=1080,1920; yy,xx=np.mgrid[0:H,0:W].astype('float32')
for name,n,(ax,ay),(z0,z1),(cx,cy) in OUT:
    im=cv2.imread(f'assets/{name}.jpg').astype('float32'); s=im.shape[1]/W; im=im*0.94
    D=cv2.imread(f'assets/{name}_depth.png',0).astype('float32')/255; os.makedirs(f'work/b/{name}',exist_ok=True)
    def view(p):
        e=p; snap=float(np.exp(-p*n/2.6))                      # snap-zoom settle on the cut
        z=float(z0+(z1-z0)*e+0.22*snap); t=float((e-0.5)*2)
        X=(xx-W*cx)/z+W*cx; Y=(yy-H*cy)/z+H*cy
        A=34; mx,my=X,Y
        for _ in range(3):
            d=cv2.remap(D,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)-0.45
            mx=X-ax*A*t*d; my=Y-ay*A*t*d
        return cv2.remap(im,(mx*s).astype('float32'),(my*s).astype('float32'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),d
    for i in range(n):
        S=6 if i<7 else 3; acc=0
        for k in range(S):
            v,d=view((i+0.5*k/S)/(n-1)); acc=acc+v
        o=acc/S
        # travelling specular light over the foreground object
        q=(i/(n-1))*1.9-0.45; band=np.exp(-(((xx/W)*0.8+(yy/H)*0.45-q)/0.085)**2)*np.clip(d+0.15,0,1)
        lum=o.mean(2)/255; o=o+(band*(0.10+lum)*62)[...,None]*np.array([1.15,1,.92],'float32')
        cv2.imwrite(f'work/b/{name}/{i:03d}.jpg',np.clip(o,0,255).astype('uint8'),[1,95])
    print(name,flush=True)
