import cv2,numpy as np,onnxruntime as o,glob
s=o.InferenceSession('ext/dep/models/vits.onnx')
for f in sorted(glob.glob('assets/*.jpg')):
    im=cv2.imread(f); h,w=924,518
    x=cv2.cvtColor(cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB).astype('float32')/255
    x=((x-[0.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('float32')
    d=s.run(None,{'image':x})[0].squeeze(); lo,hi=np.percentile(d,[1,99]); d=np.clip((d-lo)/(hi-lo),0,1)
    g=cv2.resize(im,(1080,1920),interpolation=cv2.INTER_AREA); D=cv2.resize((d*255).astype('uint8'),(1080,1920),interpolation=cv2.INTER_CUBIC)
    D=cv2.dilate(D,np.ones((9,9))); D=cv2.GaussianBlur(D,(0,0),5)
    n=f.split('/')[-1][:-4]; cv2.imwrite(f'assets/{n}_depth.png',D); print(n,d.shape)
