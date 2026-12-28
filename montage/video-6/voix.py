import torch,numpy as np,soundfile as sf
from df.enhance import enhance,init_df
m,st,_=init_df('/tmp/p/m/DeepFilterNet3',log_level='ERROR')
x,r=sf.read('work/raw48.wav',dtype='float32');y=enhance(m,st,torch.from_numpy(x)[None],pad=True)[0].numpy()
sf.write('work/voix.wav',y,48000)
def db(z):return 20*np.log10(np.sqrt((z**2).mean())+1e-9)
for a,b in((1.65,1.95),(10.45,10.7),(23.05,23.3),(27.25,27.8),(33.0,33.4),(35.25,35.6),(4,6),(24,26)):print(a,round(db(x[int(a*r):int(b*r)])),round(db(y[int(a*r):int(b*r)])))
