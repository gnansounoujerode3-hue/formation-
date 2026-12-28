import cv2,numpy as np,onnxruntime as o,os,time
os.makedirs('work/alpha',exist_ok=True)
s=o.InferenceSession('ext/rvm/examples/hub/onnx/cv/rvm_mobilenetv3_fp32.onnx')
c=cv2.VideoCapture('raw.mp4'); r=[np.zeros((1,1,1,1),'float32')]*4; i=0;prev=None;t=time.time()
dr=np.array([0.3],'float32')
while 1:
    ok,f=c.read()
    if not ok:break
    sm=cv2.resize(f,(135,240)).astype(float)
    if prev is not None and np.abs(sm-prev).mean()>25: r=[np.zeros((1,1,1,1),'float32')]*4
    prev=sm
    x=cv2.cvtColor(f,cv2.COLOR_BGR2RGB).transpose(2,0,1)[None].astype('float32')/255
    fg,a,*r=s.run(None,{'src':x,'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':dr})
    cv2.imwrite(f'work/alpha/{i:04d}.png',(a[0,0]*255).round().astype('uint8')); i+=1
    if i%50==0: print(i,round((time.time()-t)/i,2),flush=True)
print('done')
