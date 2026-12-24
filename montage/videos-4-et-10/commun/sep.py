import numpy as np, soundfile as sf, onnxruntime as o, subprocess
subprocess.run('./ffmpeg -v error -y -i raw.mp4 -vn -ar 44100 -ac 2 work/raw44.wav',shell=True)
x,sr=sf.read('work/raw44.wav',dtype='float32'); x=x.T
N=7680;H=1024;F=3072;T=256;comp=1.021
w=np.hanning(N+1)[:-1].astype('float32')
so=o.SessionOptions(); so.enable_cpu_mem_arena=False; so.enable_mem_pattern=False
s=o.InferenceSession('ext/mdx/models/mdxnet/UVR-MDX-NET-Voc_FT.onnx',so)
chunk=H*(T-1); trim=N//2; gen=chunk-2*trim
def stft(c):
    c=np.pad(c,((0,0),(N//2,N//2)),mode='reflect'); out=np.zeros((2,N//2+1,T),'complex64')
    for t in range(T): out[:,:,t]=np.fft.rfft(c[:,t*H:t*H+N]*w,axis=1)
    return out
def istft(S):
    L=chunk+N; y=np.zeros((2,L));d=np.zeros(L)
    for t in range(T):
        y[:,t*H:t*H+N]+=np.fft.irfft(S[:,:,t],n=N,axis=1)*w; d[t*H:t*H+N]+=w*w
    return (y/np.maximum(d,1e-8))[:,N//2:N//2+chunk]
def model(c):
    S=stft(c); a=np.stack([S[0].real,S[0].imag,S[1].real,S[1].imag])[:, :F]; a[:,:3]=0
    p=(s.run(None,{'input':a[None].astype('float32')})[0][0]-s.run(None,{'input':-a[None].astype('float32')})[0][0])/2
    R=np.zeros_like(S); R[0,:F]=p[0]+1j*p[1]; R[1,:F]=p[2]+1j*p[3]
    return istft(R)
n=x.shape[1]; hop=gen//2   # 50% overlap, hann cross-fade
pad=np.pad(x,((0,0),(trim+gen,trim+2*gen))); y=np.zeros_like(pad);d=np.zeros(pad.shape[1]); win=np.hanning(gen+2)[1:-1]
for p in range(0,n+gen,hop):
    c=pad[:,p:p+chunk]
    if c.shape[1]<chunk: c=np.pad(c,((0,0),(0,chunk-c.shape[1])))
    r=model(c)[:,trim:trim+gen]; q=p+trim
    e=min(gen,pad.shape[1]-q); y[:,q:q+e]+=r[:,:e]*win[:e]; d[q:q+e]+=win[:e]
v=(y/np.maximum(d,1e-6))[:,trim+gen:trim+gen+n]*comp
sf.write('work/voice44.wav',v.T,sr); sf.write('work/bed44.wav',(x-v).T,sr)
def db(a): 
    m=a.mean(0);f=np.array([np.sqrt((m[i:i+882]**2).mean()) for i in range(0,len(m)-882,882)]); return np.percentile(20*np.log10(f+1e-9),[1,5,10,25,50,75,95]).round(1)
print('raw',db(x));print('voice',db(v));print('bed',db(x-v))
