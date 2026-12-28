# coller.py source.mp4 sortie.mp4 k0:k1:nouveau.mp4 ... : remplace les images [k0,k1[ (bornes = images clés) par un segment encodé ; tout le reste est copié tel quel.
import av,sys
from fractions import Fraction as Q
s,o,*P=sys.argv[1:];P=[(int(a),int(b),c) for a,b,c in(p.split(':') for p in P)];TB=Q(1,30)
def lire(f):
    c=av.open(f);v=c.streams.video[0];L=[p for p in c.demux(v) if p.size];m=min(p.pts for p in L);return c,v,[(round((p.pts-m)*v.time_base*30),p) for p in L]
c0,v0,A=lire(s);S=[];keep=[c0]
i=0
for a,b,f in P:
    S+= [x for x in A if i<=x[0]<a];c,v,N=lire(f);keep.append(c);assert len(N)==b-a,(len(N),a,b)
    assert v.codec_context.extradata==v0.codec_context.extradata,'paramètres du codec différents'
    S+=[(a+k,p) for k,p in N];i=b
S+=[x for x in A if x[0]>=i];n=len(A);assert sorted(k for k,_ in S)==list(range(n))
d=max(j-k for j,(k,_) in enumerate(S));out=av.open(o,'w',options={'movflags':'+faststart'});ov=out.add_stream_from_template(v0);ca=av.open(s);a0=ca.streams.audio[0];oa=out.add_stream_from_template(a0)
ap=[p for p in ca.demux(a0) if p.size];q=0
for j,(k,p) in enumerate(S):
    while q<len(ap) and ap[q].dts*a0.time_base<=Q(j,30):ap[q].stream=oa;out.mux(ap[q]);q+=1
    p.time_base=TB;p.pts=k;p.dts=j-d;p.duration=1;p.stream=ov;out.mux(p)
for p in ap[q:]:p.stream=oa;out.mux(p)
out.close();print(o,n,'images, délai',d)
