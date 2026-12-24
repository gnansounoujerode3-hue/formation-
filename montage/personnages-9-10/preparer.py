# python preparer.py 9|10 : adapte le studio de la vidéo 4 pour ne rendre que les scènes « personnages » de la vidéo 9 ou 10.
import sys,re,shutil,os
v=sys.argv[1];R='/home/user/formation-/montage/';O='/home/user/tools/studio/';os.makedirs(O,exist_ok=True)
for f in('index.html','render.mjs','main.js'):shutil.copy(R+'video-4/studio/'+f,O+f)
t=open(R+('studio' if v=='9' else 'video-10/studio')+'/timeline.js').read();m=open(O+'main.js').read()
def S(s,a,b):
    assert a in s,a
    return s.replace(a,b)
if v=='9':
    t=S(t,"'cards'","'avatars'")
    t+="""
export const END=1213;export function src(t){let f=t*30+1e-6,o=0;for(const[a,b]of SEG){const n=b-a+1;if(f<o+n)return(a+f-o)/30;o+=n}return(END+f-o)/30}
export const brand={t:26.17,v:26.88,p:27.24,a:27.5},tile={t:38.62,out:39.36,v:38.68,p:38.93,a:39.1};
export const fast=[[19.19,19.7],[20.85,21.3],[21.9,22.35],[23.4,23.85]];
"""
    N="[6,4,3,'b2','b1']";K="[[19.19,0],[20.92,1],[21.97,2],[23.47,3]]";t0="19.19";off="{6:62,4:0,3:-62,b2:-83,b1:-83}";w0="999"
else:
    t=S(t,"[15.2,18.1,'cards']","[15.2,18.1,'avatars']");t=S(t,"[29.0667,30.2,'cards']","[29.0667,30.2,'wall']")
    t=S(t,"let f=t*30,","let f=t*30+1e-6,");t=re.sub(r"export const fast=.*","export const fast=[[15.2,15.7],[15.7,16.1],[16.6,17.1],[29.06,29.7]];",t)
    N="[6,4,3,5]";K="[[15.2,0],[15.74,1],[16.72,2]]";t0="15.2";off="{6:62,4:0,3:-25,5:6}";w0="29.0667"
t+="\nexport const finder=[99,99.1];\n"
m=S(m,"N=[6,4,2,3,5],",f"N={N},");m=re.sub(r"const K=\[\[16\.3,0\].*?\]\];",f"const K={K};",m)
m=S(m,"v2=s>25,t0=v2?27.7:16.3",f"t0={t0}");m=S(m,"i==3?27.7:16.3",t0)
m=re.sub(r"const k=Math\.floor\(\(s-\(s>25\?27\.7:16\.3\)\)\*30\);await Promise\.all\(N\.map\(.*?\)\)\)\}else",f"const k=Math.floor((s-{t0})*30),O={off};await Promise.all(N.map(n=>feed(n,k+O[n])))}}else",m)
m=S(m,"`/assets/clips/c${n}/","`/assets/clips/${typeof n=='number'?'c'+n:n}/");m=S(m,"Math.min(129,k)","Math.min(typeof n=='number'?129:99,k)")
if v=='10':
    a=m.index(" S.wall=");b=m.index("\n",a);w=m[a:b]
    w=S(w,"35.43+o*.055,.42","28.99+o*.045,.36");w=S(w,"36.05+(i%3)","29.5+(i%3)");w=S(w,"s-36.1)","s-29.42)");w=S(w,"s>36.1","s>29.42");w=w.replace("35.5","29.0667");m=m[:a]+w+m[b:]
    m=S(m,"Math.floor((s-35.5)*30)","Math.floor((s-29.0667)*30)")
# lisibilité : bas des cartes assombri sous les titres, titres légèrement descendus
m=S(m,"float s=exp(-pow((q.x*.8+q.y*.35-sw)*2.6,2.));c+=s*vec3(.6,.5,.8)*.2;","${refl?`c*=mix(vec3(.10,.06,.16),vec3(1.),smoothstep(.02,.40,(q.y+${(h/2).toFixed(2)})/${h.toFixed(2)}));`:''}float s=exp(-pow((q.x*.8+q.y*.35-sw)*2.6,2.));c+=s*vec3(.6,.5,.8)*.2;")
t=t.replace("y:1500,x:150","y:1530,x:150")
open(O+'timeline.js','w').write(t);open(O+'main.js','w').write(m)
