import torch,numpy as np,soundfile as sf
from df.enhance import enhance,init_df
m,st,_=init_df('/tmp/p/m/DeepFilterNet3',log_level='ERROR')
x,r=sf.read('work/raw48.wav',dtype='float32');y=enhance(m,st,torch.from_numpy(x.T.copy()),pad=True).numpy().T.copy()
sf.write('work/voix.wav',y,48000)
def db(z):return 20*np.log10(np.sqrt((z**2).mean())+1e-9)
for a,b in((0.2,1.0),(14.3,15.8),(22.3,22.9),(30.4,31.0),(34.2,35.1),(38.15,38.45),(2.5,4.5),(24,26)):print(a,round(db(x[int(a*r):int(b*r)])),round(db(y[int(a*r):int(b*r)])))
