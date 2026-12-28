// Moteur commun aux montages : window.prep(f) loads assets, window.draw(f) paints time f (edit frames @30fps, may be fractional).
// Each video has its own script (video.js) that fills SEG, SH, CAPS, BRAND, END, FLASH, TAGS, ICO and then calls go().
const $=s=>document.querySelector(s),W=1080,H=1920
const BLUE='#8c74ff',RED='#ff3158',SCR='#a68fff'      // SCR: brighter blue for the thin script strokes
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,t)=>a+(b-a)*t
const P=(f,a,b)=>cl((f-a)/(b-a))
const oC=t=>1-Math.pow(1-t,3),oQ=t=>1-Math.pow(1-t,5),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
const spr=(t,d=6,w=11)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(w*t)      // t in seconds
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
// ---- source -> edit time
let SE=[],acc=0,TOTAL=0
function setSeg(L,tail){acc=0;SE=L.map(([a,b])=>{const r=[a,b,acc];acc+=b-a;return r});TOTAL=acc+tail}
const e=sec=>{const n=sec*30;for(const[a,b,o]of SE)if(n<=b)return o+Math.max(0,n-a);return acc}      // spoken second in the source -> edit frame
let SH=[],BRAND={},END={},FLASH=[],TAGS=[],ICO=[]
const shot=f=>SH.find(s=>f>=s.a&&f<s.b)||SH[SH.length-1]
// ---- image cache. A dry pass on a null context lists the files a frame needs, then they are loaded before the real drawing
const IC=new Map();const pad=(n,l)=>String(n).padStart(l,'0');let MISS=null
async function img(u){const r=await fetch(u);if(!r.ok)throw Error('404 '+u);const b=await createImageBitmap(await r.blob());IC.set(u,b)}
const G=u=>{const b=IC.get(u);if(MISS){MISS.add(u);return b||NUL}if(!b)throw Error('not loaded '+u);return b}
const NUL=new Proxy(function(){},{get:(t,k)=>k==Symbol.toPrimitive?()=>0:NUL,set:()=>true,apply:()=>NUL})
window.prep=async f=>{MISS=new Set();const R=X;X=NUL;try{scene(f,shot(f),1)}finally{X=R}const L=[...MISS];MISS=null
 for(const u of L){const b=IC.get(u);if(b){IC.delete(u);IC.set(u,b)}}await Promise.all(L.filter(u=>!IC.has(u)).map(img))
 while(IC.size>L.length+46){const k=IC.keys().next().value;IC.get(k).close();IC.delete(k)}}
const srcN=(s,f)=>s.s+Math.floor(f-s.a+1e-6)
const FI=(s,f)=>`face/${pad(srcN(s,f),4)}.jpg`,FF=(s,f)=>`fg/${pad(srcN(s,f),4)}.png`
const card=(n,t)=>`k/${n}/${pad(Math.max(0,Math.min(109,Math.floor(t+1e-6))),3)}.jpg`
const clip=(n,t,len)=>`b/${n}/${pad(Math.max(0,Math.min(len-1,Math.floor(t+1e-6))),3)}.jpg`
// ---- icons
const SVG={};async function icon(n){const t=await(await fetch('/node_modules/lucide-static/icons/'+n+'.svg')).text();SVG[n]=t.replace(/<!--.*?-->/s,'').replace(/class="[^"]*"/,'class="g"').replace(/width="24"/,'').replace(/height="24"/,'').replace(/stroke-width="2"/,'')}
const NAMES=['video','video-off','camera-off','mic','mic-off','user-round','scissors','coins','zap','wallet','play','image','clapperboard','lock','banknote','mouse-pointer-2','sparkles','eye-off','music','captions','wand-sparkles','cloud','palette','film','x','cpu','bot','layers','type','badge-check']
function mkIcon(par,n,x,y,r){const d=document.createElement('div');d.className='ic';d.style.cssText=`left:${x-r}px;top:${y-r}px;width:${2*r}px;height:${2*r}px`
 const c=2*Math.PI*(r-4);d.innerHTML=`<svg width="${2*r}" height="${2*r}" style="overflow:visible"><circle cx="${r}" cy="${r}" r="${r-4}" fill="none" stroke="rgba(135,120,255,.25)" stroke-width="5"/><circle class="pg" cx="${r}" cy="${r}" r="${r-4}" fill="none" stroke="#4a3fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c}" transform="rotate(-90 ${r} ${r})" style="filter:drop-shadow(0 0 9px #4a3fff)"/></svg>`+SVG[n]
 par.appendChild(d);d._c=c;d._pg=d.querySelector('.pg');return d}
function setIcon(d,f,a,b,prog=26){const t=(f-a)/30;if(f<a||f>=b){d.style.display='none';return}d.style.display='block';const s=spr(t,8,13),o=P(f,b-4,b);d.style.transform=`scale(${s*(1-.25*o)}) rotate(${(1-oQ(cl(t*2)))*-28}deg) translateY(${Math.sin(f/19+a)*5}px)`;d.style.opacity=Math.min(1,t*9)*(1-o);d._pg.style.strokeDashoffset=d._c*(1-io(P(f,a+2,a+2+prog)))}
// ---- captions ------------------------------------------------------------
// line: [class,size,color,marginTop,[[word,t],...],indent]
const CAPS=[]
function stack(a,b,x,y,lines,o={}){CAPS.push({a,b,x,y,lines,...o})}
function singles(end,y,L,o={}){L.forEach(([w,t],i)=>CAPS.push({a:t,b:i+1<L.length?L[i+1][1]:end,x:540,y,center:1,one:1,lines:[['m glint',o.size||104,0,0,[[w,t]]]],...o}))}
function buildCaps(){for(const c of CAPS){const d=document.createElement('div');d.className='stk sh';d.style.left=c.x+'px';d.style.top=c.y+'px';if(c.center)d.style.textAlign='center'
  c.ws=[];for(const[k,sz,col,mt,ws,ind]of c.lines){const l=document.createElement('span');l.className='ln';l.style.cssText=`font-size:${sz}px;line-height:${k[0]=='s'&&k.length==1?1.02:.98};margin-top:${mt}px;`+(ind?(c.center?`position:relative;left:${ind}px`:`margin-left:${ind}px`):'')
    for(const[t,at,k2,zs]of ws){const s=document.createElement('span');s.className='w '+(k2||k);s.textContent=t;s.style.fontSize=(zs||1)+'em';if(col)s.style.color=col;if(k=='s'){s.style.padding='0 .12em 0 .06em';s.style.margin='0 -.1em 0 -.06em';if(col!='#fff')s.style.textShadow=`0 0 ${sz*.22}px ${col}88`}l.appendChild(s);c.ws.push([s,at,k,sz])}
    d.appendChild(l)}
  $('#cap').appendChild(d);c.el=d;const M=c.center?900:1080-c.x-84   // keep every line inside the social-media safe margins
  for(const l of d.children){let w=0;for(const q of l.children)w+=q.offsetWidth;const ind=c.center?0:parseFloat(l.style.marginLeft)||0;if(w>M-ind)l.style.fontSize=parseFloat(l.style.fontSize)*(M-ind)/w+'px'}
  d.style.display='none'}}
function drawCaps(f){for(const c of CAPS){if(f<c.a-.01||f>=c.b){if(c.vis){c.el.style.display='none';c.vis=0}continue}c.vis=1;c.el.style.display='block'
  let sc=1+.022*P(f,c.a,c.b),dy=0
  c.el.style.transform=(c.center?'translateX(-50%) ':'')+`translateY(${dy}px) scale(${sc})`;c.el.style.transformOrigin=c.center?'50% 50%':'0 50%'
  for(const[s,at,k,sz]of c.ws){const t=f-at+1;const big=c.big&&k=='s';const p=oC(cl(t/(c.one?4.5:7)))
   s.style.opacity=t<=0?0:c.one?.25+.75*p:p
   s.style.transform=big?`scale(${1+1.6*(1-oQ(cl(t/7)))})`:c.one?`scale(${.93+.07*p})`:`translateY(${(1-p)*sz*.13}px)`
   s.style.filter=p<1&&t>0?`blur(${(1-p)*(c.one?4:7)}px)`:'none'
   if(k.includes('glint'))s.style.backgroundPosition=`${lp(100,0,P(f,at-1,at+17))}% 0`}}}
function bgGrad(x,cr,cx,cy,R){const g=x.createRadialGradient(cx,cy,0,cx,cy,R);cr.forEach((c,i)=>g.addColorStop(i/(cr.length-1),c));x.fillStyle=g;x.fillRect(0,0,W,H)}
// ---- main canvas
let X=$('#cv').getContext('2d');X.imageSmoothingQuality='high'
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function drawCard(u,cx,cy,w,rot,sq,al,glow=1){const h=w*16/9;X.save();X.globalAlpha=al;X.translate(cx,cy);X.transform(sq,rot*.35,0,1,0,0);X.rotate(rot)
 X.shadowColor=`rgba(86,58,255,${.8*glow})`;X.shadowBlur=70;X.fillStyle='#100a30';rr(X,-w/2,-h/2,w,h,w*.09);X.fill();X.shadowBlur=0;X.save();rr(X,-w/2,-h/2,w,h,w*.09);X.clip();X.drawImage(G(u),-w/2,-h/2,w,h)
 const g=X.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(.32,'rgba(255,255,255,0)');X.fillStyle=g;X.fillRect(-w/2,-h/2,w,h);X.restore()
 X.strokeStyle='rgba(175,165,255,.75)';X.lineWidth=2.5;rr(X,-w/2,-h/2,w,h,w*.09);X.stroke()
 const y=h/2-w*.13;X.fillStyle='rgba(255,255,255,.35)';rr(X,-w*.38,y,w*.76,6,3);X.fill();X.fillStyle='#fff';X.beginPath();X.arc(-w*.38+w*.76*.42,y+3,8,0,7);X.fill();rr(X,-w*.38,y,w*.76*.42,6,3);X.fill();X.restore()}
const veil=(a)=>{X.fillStyle=`rgba(6,2,24,${a})`;X.fillRect(0,0,W,H)}
function halo(cx,cy,r,c,a){const g=X.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);X.fillStyle=g;X.fillRect(cx-r,cy-r,2*r,2*r)}
function txt(t,x,y,font,col='#fff',al='center',ls=0){X.font=font;X.textAlign=al;X.textBaseline='middle';X.letterSpacing=ls+'px';X.fillStyle=col;X.fillText(t,x,y);X.letterSpacing='0px'}
// ---- 3D product mock-ups (turntable PNGs, one per degree, -60..20)
function prod(n,ang,cx,cy,w,rot=0,al=1,glow=.6){const a=cl(ang+60,0,79.999),i=Math.floor(a),t=a-i,u=k=>`../assets/prod/${n}/${k}.png`;if(al<=0)return
 X.save();X.globalAlpha=al;if(glow){X.globalCompositeOperation='screen';halo(cx,cy,w*.62,'110,70,255',glow*al);X.globalCompositeOperation='source-over'}
 X.translate(cx,cy);X.rotate(rot);X.shadowColor='rgba(4,0,24,.6)';X.shadowBlur=w*.05;X.shadowOffsetY=w*.03;X.drawImage(G(u(i)),-w/2,-w/2,w,w);X.shadowColor='transparent';X.globalAlpha=al*t;X.drawImage(G(u(i+1)),-w/2,-w/2,w,w);X.restore()}
// ---- what appears between the presenter and the wall behind him
const BG={
 fan(f,s,d,t0){veil(.62*d);halo(540,640,900,'84,52,255',.55*d);const C=[[-398,120,-.30,0],[398,120,.30,2],[-268,-70,-.17,4],[268,-70,.17,6],[0,-352,0,8]]
  C.forEach(([dx,dy,r,dl],i)=>{const q=spr((f-t0-dl)/30,6.5,9);if(f<t0+dl)return;drawCard(card(s.L[i],f-s.a+(i%2?11:0)),540+dx*q,lp(1150,(s.cy||600)+dy,q)+Math.sin(f/22+i)*8,i==4?272:300,r*q,1,cl((f-t0-dl)/4))})},
 strip(f,s,d,t0){veil(.66*d);halo(540,560,950,'84,52,255',.5*d);const N=s.L,mv=(s.dir||1)*((f-t0)*5.5+(1-oQ(cl((f-t0)/16)))*-900),it=[];for(let i=-1;i<6;i++){const x=(i-2)*330+mv-120*(s.dir||1),a=x/900;it.push([N[(i+6)%6],540+Math.sin(a)*820,a,i])}
  it.sort((a,b)=>Math.abs(a[2])-Math.abs(b[2]));it.forEach(([n,x,a,i])=>drawCard(card(n,f-s.a+(i%2?11:0)),x,(s.cy||480)+Math.abs(a)*60,330*(1+.28*Math.abs(a)),a*.10,Math.max(.45,Math.cos(a*.9)),d))},
 prods(f,s,d,t0){veil(.60*d);halo(540,600,900,'92,56,255',.60*d);const C=[['fichiers',-352,190,-.13,0,560,-34,-8],['template',352,190,.12,2,560,-2,-30],['ebook',-296,-150,-.12,4,560,-36,-12],['formation',306,-150,.09,6,560,-4,-26]]
  C.forEach(([n,dx,dy,r,dl,w,a0,a1],i)=>{const t=(f-t0-dl)/30;if(t<0)return;const q=spr(t,6.5,9);prod(n,lp(-60,lp(a0,a1,cl((f-t0)/60)),oC(cl(t*1.7))),540+dx*q,lp(1150,(s.cy||620)+dy,q)+Math.sin(f/20+i*1.4)*9,w*(.6+.4*q),r*q,cl(t*8),.35)})},
 rays(f,s,d){veil(.35*d);soft(X,540,s.cy||560,14,.5*d,f,s.a)},
 courbe(f,s,d,t0){veil(.60*d);halo(620,560,980,'84,52,255',.50*d);const p=io(cl((f-t0)/26)),B=9
  for(let i=0;i<B;i++){const h=(150+Math.pow(i/(B-1),1.7)*1010)*oQ(cl((f-t0-i*1.8)/15)),x=14+i*118,y=1500-h;const g=X.createLinearGradient(0,y,0,1500);g.addColorStop(0,`rgba(150,118,255,${.85*d})`);g.addColorStop(1,`rgba(60,26,190,${.05*d})`);X.fillStyle=g;rr(X,x,y,86,h,18);X.fill()}
  const N=70,pt=[];for(let i=0;i<=N*p;i++){const u=i/N;pt.push([-30+u*1010,1300-Math.pow(u,1.75)*1110-Math.sin(u*9)*22])}if(pt.length>2){X.save();X.lineCap=X.lineJoin='round';for(const[w,c]of[[34,'rgba(140,100,255,.35)'],[13,'#fff']]){X.shadowColor='#8c5cff';X.shadowBlur=40;X.strokeStyle=c;X.lineWidth=w;X.beginPath();pt.forEach((q,i)=>i?X.lineTo(...q):X.moveTo(...q));X.stroke()}
   const[a,b]=[pt[pt.length-3],pt[pt.length-1]],an=Math.atan2(b[1]-a[1],b[0]-a[0]);X.translate(...b);X.rotate(an);X.fillStyle='#fff';X.beginPath();X.moveTo(58,0);X.lineTo(-24,-44);X.lineTo(-8,0);X.lineTo(-24,44);X.closePath();X.fill();X.restore()}}}
const PC=document.createElement('canvas'),PX=PC.getContext('2d'),PM=document.createElement('canvas');PM.width=W;PM.height=H;const MX=PM.getContext('2d')
function pixel(s,f,z,ox,oy,k){if(k<=0)return;const b=G(FF(s,f));if(X===NUL)return;const n=Math.round(lp(260,17,oC(k)));PC.width=n;PC.height=Math.round(n*16/9);PX.imageSmoothingQuality='high';PX.drawImage(G(FI(s,f)),0,0,PC.width,PC.height)
 MX.setTransform(1,0,0,1,0,0);MX.globalCompositeOperation='source-over';MX.clearRect(0,0,W,H);MX.imageSmoothingEnabled=false;MX.drawImage(PC,0,0,W,H);MX.globalCompositeOperation='destination-in';MX.save();MX.translate(s.px||548,s.py||590);MX.scale(.80,1);const g=MX.createRadialGradient(0,0,300,0,0,345);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');MX.fillStyle=g;MX.fillRect(-1500,-1500,3000,3600);MX.restore();MX.imageSmoothingEnabled=true;MX.drawImage(b,0,0,W,H)
 X.save();X.globalAlpha=cl(k*3);X.setTransform(z,0,0,z,ox-ox*z,oy-oy*z);X.drawImage(PM,0,0);X.restore()}
function finder(f,s){const v=s.view,q=oC(cl((f-v[0])/9)),o=v[1]?1-P(f,v[1],v[1]+6):1,a=q*o;if(a<=0)return;const m=lp(20,86,q),L=120;X.save();X.globalAlpha=a;const g=X.createRadialGradient(540,900,500,540,900,1150);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,8,.72)');X.fillStyle=g;X.fillRect(0,0,W,H)
 X.strokeStyle='rgba(255,255,255,.13)';X.lineWidth=2;for(const u of[1/3,2/3]){X.beginPath();X.moveTo(m+(W-2*m)*u,200);X.lineTo(m+(W-2*m)*u,1720);X.moveTo(m,200+1520*u);X.lineTo(W-m,200+1520*u);X.stroke()}
 X.strokeStyle='#fff';X.lineWidth=8;X.lineCap='round';X.lineJoin='round';for(const[x,y,sx,sy]of[[m,200,1,1],[W-m,200,-1,1],[m,1720,1,-1],[W-m,1720,-1,-1]]){X.beginPath();X.moveTo(x,y+L*sy);X.lineTo(x,y);X.lineTo(x+L*sx,y);X.stroke()}
 const on=Math.floor((f-v[0])/11)%2==0;if(on){X.shadowColor='#ff1f48';X.shadowBlur=30;X.fillStyle='#ff2b50';X.beginPath();X.arc(m+58,262,17,0,7);X.fill();X.shadowBlur=0}txt('REC',m+92,264,'800 42px M','#fff','left',-1);const t=(f-v[0])/30;txt(`00:00:0${Math.floor(t)}:${pad(Math.floor(t*25)%25,2)}`,W-m-44,264,'600 36px I','#fff','right')
 if(s.foc){const k=spr((f-s.foc)/30,8,14);if(f>=s.foc){const w=lp(640,430,k),y=s.fy||610;X.strokeStyle='#ffd24a';X.lineWidth=5;for(const[sx,sy]of[[1,1],[-1,1],[1,-1],[-1,-1]]){X.beginPath();X.moveTo(540-sx*w/2,y-sy*(w*.62-46));X.lineTo(540-sx*w/2,y-sy*w*.62);X.lineTo(540-sx*(w/2-46),y-sy*w*.62);X.stroke()}}}X.restore()}
function drawFace(s,f){const p=(f-s.a)/(s.b-s.a);let z=lp(s.z[0],s.z[1],p)+(s.snap||0)*Math.exp(-(f-s.a)/3.2);const ox=W*s.o[0],oy=H*s.o[1];const T=()=>X.setTransform(z,0,0,z,ox-ox*z,oy-oy*z),I=()=>X.setTransform(1,0,0,1,0,0)
 T();X.drawImage(G(FI(s,f)),0,0,W,H);I();if(s.bg){const t0=s.t0??s.a,d=oC(P(f,t0,t0+12));if(f>=t0){BG[s.bg](f,s,d,t0);T();X.drawImage(G(FF(s,f)),0,0,W,H);I()}}
 if(s.pix&&f>=s.pix)pixel(s,f,z,ox,oy,P(f,s.pix,s.pix+12));if(s.view)finder(f,s)
 if(s.iris){const k=io(P(f,s.iris,s.b-1));if(k>0){X.save();X.fillStyle='#03010c';X.beginPath();X.rect(0,0,W,H);X.moveTo(540+lp(1300,0,k),s.o[1]*H);X.arc(540,s.o[1]*H,lp(1300,0,k),0,7,true);X.fill('evenodd');X.strokeStyle=`rgba(160,130,255,${k})`;X.lineWidth=10;X.beginPath();X.arc(540,s.o[1]*H,lp(1300,0,k),0,7);X.stroke();X.restore()}}}
function drawB(s,f){X.drawImage(G(clip(s.n,f-s.a+(s.of||0),s.len)),0,0,W,H);for(const[n,t0,x,y,w,a0,a1,rot]of s.pr||[]){const t=(f-t0)/30;if(t<0)continue;const q=spr(t,7,10);prod(n,lp(-60,lp(a0,a1,cl(t/1.6)),oC(cl(t*1.8))),x+(1-q)*(Math.abs(x-540)<20?0:x>540?420:-420),y+(Math.abs(x-540)<20?(1-q)*520:0)+Math.sin(f/17+x)*9,w*(.7+.3*q),rot*q,cl(t*8),.42)}}
// ---- "produits" : the four digital products land one after the other, then line up
function drawProds(s,f){space(X,f,s.a,860,.9);const z=lp(1.0,1.05,P(f,s.a,s.b)),K=[[226,330],[854,330],[226,1190],[854,1190]],S=[[288,530],[792,530],[288,1060],[792,1060]],TG=s.grid;X.save();X.translate(540,740);X.scale(z,z);X.translate(-540,-740)
 const el=(x,y,w,a)=>{X.save();X.translate(x,y);X.scale(1,.2);halo(0,0,w,'130,96,255',a);X.restore()},g=io(cl((f-TG)/12))
 s.q.forEach(([n,t0],i)=>{const t=(f-t0)/30;if(t<0)return;const last=i==3,m=last?0:io(cl((f-s.q[i+1][1]+4)/12)),q=spr(t,6.5,8.5);let x=lp(540,K[i][0],m),y=lp(lp(1500,730,q),K[i][1],m),w=lp(1080,470,m);x=lp(x,S[i][0],g);y=lp(y,S[i][1],g)+Math.sin(f/21+i*1.7)*10;w=lp(w,610,g);const mm=Math.max(m,g)
  el(x,y+w*.40,w*.55,.5*cl(t*5));prod(n,lp(lp(-60,-26,oC(cl(t*1.5))),-24+Math.min(12,(f-t0)*.12),mm)+Math.min(10,Math.max(0,f-t0-14)*.22)*(1-mm),x,y,w,0,cl(t*8)*lp(1,lp(.72,1,g),m),.5)});X.restore()}
// ---- cost gauge
const GP=[['Acteurs',-372,-470],['Studio',-150,-560],['Caméra',150,-560],['Montage',372,-470]]
function drawJauge(s,f){const T0=s.hot,h=oC(P(f,T0-6,T0+8));bgGrad(X,[`rgb(${lp(40,92,h)|0},${lp(16,3,h)|0},${lp(118,20,h)|0})`,`rgb(${lp(14,34,h)|0},${lp(5,0,h)|0},${lp(52,8,h)|0})`,'#020007'],540,860,1200)
 const cx=540,cy=1000,R=350,A0=Math.PI*.86,A1=Math.PI*2.14;let v=.06;GP.forEach((g,i)=>{v+=.155*spr((f-(s.a+3+i*5.5))/30,9,12)});v+=.32*oQ(P(f,T0-3,T0+5));if(f>T0)v+=.012*Math.sin(f*2.6)*Math.exp(-(f-T0)/30);v=cl(v,.02,1.02)
 const k=f>T0?14*Math.exp(-(f-T0)/4):0;X.save();X.translate(Math.sin(f*3.1)*k,Math.cos(f*2.7)*k);const col=u=>`rgb(${lp(124,255,cl(u*1.35-.2))|0},${lp(92,38,u)|0},${lp(255,82,cl(u*1.3-.1))|0})`
 X.lineCap='butt';X.lineWidth=46;for(let i=0;i<64;i++){const u=i/64,a=lp(A0,A1,u);X.strokeStyle=u<v?col(u):'rgba(255,255,255,.09)';if(u<v){X.shadowColor=col(u);X.shadowBlur=26}X.beginPath();X.arc(cx,cy,R,a,a+(A1-A0)/64*.62);X.stroke();X.shadowBlur=0}
 const a=lp(A0,A1,v);X.save();X.translate(cx,cy);X.rotate(a);X.shadowColor=col(v);X.shadowBlur=40;X.fillStyle='#fff';X.beginPath();X.moveTo(R-52,0);X.lineTo(0,-17);X.lineTo(-46,0);X.lineTo(0,17);X.closePath();X.fill();X.restore();X.shadowBlur=0
 const g=X.createRadialGradient(cx-14,cy-18,4,cx,cy,62);g.addColorStop(0,'#5a4a9c');g.addColorStop(1,'#120a34');X.fillStyle=g;X.beginPath();X.arc(cx,cy,56,0,7);X.fill();txt('Coût de production',cx,cy+182,'700 42px M','rgba(255,255,255,.86)','center',-1)
 GP.forEach(([n,dx,dy],i)=>{const t=(f-(s.a+3+i*5.5))/30;if(t<0)return;const q=spr(t,8,13),w=n.length*25+76;X.save();X.translate(cx+dx,cy+dy+Math.sin(f/15+i)*5);X.scale(q,q);X.shadowColor=`rgba(${lp(90,255,h)|0},50,${lp(255,90,h)|0},.55)`;X.shadowBlur=34;X.fillStyle='rgba(20,10,58,.92)';rr(X,-w/2,-42,w,84,42);X.fill();X.shadowBlur=0;X.strokeStyle=`rgba(${lp(150,255,h)|0},${lp(130,110,h)|0},${lp(255,140,h)|0},.7)`;X.lineWidth=2.5;X.stroke();txt('+ '+n,0,2,'800 39px M','#fff','center',-1);X.restore()})
 X.restore();if(f>T0&&f<T0+12){const q=(f-T0)/12;X.strokeStyle=`rgba(255,90,120,${.7*(1-q)})`;X.lineWidth=lp(34,2,q);X.beginPath();X.arc(cx,cy,lp(300,1050,oC(q)),0,7);X.stroke()}}
// ---- price reels that settle on zero
function drawZero(s,f){space(X,f,s.a,800,.9);const T0=s.hit,F9='900 420px M';if(f<T0){const t=f-s.a,q=oC(cl(t/8));for(let c=0;c<3;c++){const x=540+(c-1)*286,sp=(T0-f)*(.62+.1*c)+c*3.3;X.save();X.globalAlpha=q;X.shadowColor='rgba(90,50,255,.5)';X.shadowBlur=60;const g=X.createLinearGradient(0,500,0,1010);g.addColorStop(0,'#0b0526');g.addColorStop(.5,'#2a157c');g.addColorStop(1,'#0b0526');X.fillStyle=g;rr(X,x-132,500,264,510,44);X.fill();X.shadowBlur=0;X.save();X.clip();for(let k=-1;k<=1;k++){const n=Math.floor(sp)+k,y=755+(k-(sp-Math.floor(sp)))*430;txt(String(((n%10)+10)%10),x,y+10,'900 370px M',`rgba(255,255,255,${cl(1-Math.abs(y-755)/420)})`)}X.restore();X.strokeStyle='rgba(165,145,255,.6)';X.lineWidth=3;rr(X,x-132,500,264,510,44);X.stroke();X.restore()}}
 else{const t=(f-T0)/30,q=spr(t,8,12);rings(X,f,T0,755);halo(540,755,700,'150,110,255',.55+.4*Math.exp(-t*8));X.save();X.translate(540,765);X.scale(lp(1.9,1,q),lp(1.9,1,q));X.shadowColor='rgba(110,60,255,.95)';X.shadowBlur=90;const g=X.createLinearGradient(0,-250,0,250);g.addColorStop(0,'#fff');g.addColorStop(.55,'#efe9ff');g.addColorStop(1,'#a88cff');txt('0 F',0,0,'900 560px M',g,'center',-24);X.restore()}}
// ---- a wall of subscriptions that keeps growing, then gets swept away
const MI=['video','mic','user-round','scissors','zap','music','captions','image','wand-sparkles','cloud','palette','film','cpu','bot','layers','type'],TC={}
async function mkTiles(){for(const n of MI){const c=document.createElement('canvas');c.width=c.height=240;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,240,240);g.addColorStop(0,'#39279a');g.addColorStop(1,'#150b45');x.fillStyle=g;x.beginPath();x.roundRect(6,6,228,228,50);x.fill();x.strokeStyle='rgba(170,150,255,.55)';x.lineWidth=4;x.stroke();const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(SVG[n].replace('class="g"','width="112" height="112" stroke-width="2"').replace('currentColor','#fff'));await im.decode();x.drawImage(im,64,36,112,112);x.font='600 27px I';x.fillStyle='rgba(214,204,255,.85)';x.textAlign='center';x.fillText('Abonnement',120,192);TC[n]=c}}
const TL2=(()=>{const L=[],r=rng(11);for(let i=-3;i<=3;i++)for(let j=-5;j<=5;j++){const d=Math.hypot(i*1.05,j*.95)+r()*.9;L.push({i,j,d,n:MI[(i*7+j*3+99)%16],v:r()-.5,w:r()-.5})}L.sort((a,b)=>a.d-b.d);return L})()
function drawMulti(s,f){const T1=s.sweep,h=P(f,T1-3,T1+6);bgGrad(X,['#210e74','#0d0438','#02010a'],540,900,1250);const z=lp(1.75,.94,oC(P(f,s.a,T1)));X.save();X.translate(540,900);X.scale(z,z);const N=TL2.length
 TL2.forEach((q,i)=>{const t0=s.a+1+Math.pow(i/N,.62)*(T1-s.a-12),t=(f-t0)/30;if(t<0)return;const a=spr(t,9,14),D=(f-T1-q.d*1.1);let x=q.i*236,y=q.j*236,r=0,al=1,sc=a;const L=Math.hypot(x,y)+60;if(D>0){const m=D*(20+10*Math.abs(q.v));x+=x/L*m*1.7+q.w*40;y+=y/L*m*1.7+.5*D*D;r=q.v*D*.13;al=cl(1.15-D/15);sc*=1-.02*D}if(al<=0)return
  X.save();X.globalAlpha=al*cl(t*9);X.translate(x,y);X.rotate(r);X.scale(sc,sc);X.drawImage(TC[q.n],-109,-109,218,218);const k=cl((f-T1+4-q.d*.8)/4);if(k>0){X.strokeStyle='#ff3158';X.lineWidth=13;X.lineCap='round';X.shadowColor='#ff3158';X.shadowBlur=20;X.beginPath();X.moveTo(-72,-72);X.lineTo(-72+144*k,-72+144*k);X.stroke();if(k>.5){X.beginPath();X.moveTo(72,-72);X.lineTo(72-144*(k*2-1),-72+144*(k*2-1));X.stroke()}}X.restore()});X.restore()
 if(f>=T1){rings(X,f,T1,900);halo(540,900,900,'150,110,255',.6*Math.exp(-(f-T1)/6))}const g=X.createRadialGradient(540,930,60,540,930,760),d=.92*P(f,s.a+2,s.a+12);g.addColorStop(0,`rgba(6,1,26,${.88*d})`);g.addColorStop(.5,`rgba(6,1,26,${.60*d})`);g.addColorStop(1,'rgba(6,1,26,0)');X.fillStyle=g;X.fillRect(0,0,W,H)}
// ---- the presenter/avatar being generated or swapped
function beam(x,y,w,h,vert,a){X.save();X.globalCompositeOperation='screen';X.globalAlpha=a;const c=vert?X.createLinearGradient(x-150,0,x+150,0):X.createLinearGradient(0,y-150,0,y+150);c.addColorStop(0,'rgba(120,80,255,0)');c.addColorStop(.42,'rgba(130,90,255,.55)');c.addColorStop(.5,'rgba(255,255,255,1)');c.addColorStop(.58,'rgba(130,90,255,.55)');c.addColorStop(1,'rgba(120,80,255,0)');X.fillStyle=c;vert?X.fillRect(x-150,0,300,H):X.fillRect(0,y-150,W,300);X.restore()}
function sparks(f,fn,n,seed){X.save();X.globalCompositeOperation='screen';for(let i=0;i<n;i++){const r=rng(seed+i*7+Math.floor((f+i*.37)/9)*131),life=((f+i*.37)%9)/9,[x,y,dx,dy]=fn(r(),r());const R=2+r()*5;X.fillStyle=`rgba(${190+r()*60|0},${170+r()*60|0},255,${(1-life)*.9})`;X.beginPath();X.arc(x+dx*life,y+dy*life,R,0,7);X.fill()}X.restore()}
function drawScan(s,f){const i=f-s.a;X.drawImage(G(clip(s.n+'_w',i,s.len)),0,0,W,H);const p=io(P(f,s.t0,s.t1)),y=lp(-160,H+170,p);if(p>0){X.save();X.beginPath();X.rect(0,0,W,Math.max(0,y));X.clip();X.drawImage(G(clip(s.n,i,s.len)),0,0,W,H);X.restore();if(p<1){beam(0,y,0,0,0,1);sparks(f,(a,b)=>[a*W,y+(b-.5)*40,(b-.5)*120,-60-a*160],46,5)}}
 else{const y2=lp(0,H,((f-s.a)%16)/16);beam(0,y2,0,0,0,.35)}
 const o=1-P(f,s.t1+2,s.t1+8),q=oC(P(f,s.a+2,s.a+10));if(o>0){const v=Math.round(100*cl(lp(.04,1,P(f,s.a,s.t1))));X.save();X.globalAlpha=q*o;X.fillStyle='rgba(14,7,46,.78)';rr(X,290,196,500,112,34);X.fill();X.strokeStyle='rgba(165,145,255,.5)';X.lineWidth=2.5;X.stroke();txt('Création du personnage',322,236,'700 29px M','#fff','left',-.6);txt(v+' %',758,236,'800 31px M','#b9a6ff','right');X.fillStyle='rgba(255,255,255,.14)';rr(X,322,268,436,12,6);X.fill();X.fillStyle='#8c74ff';X.shadowColor='#8c74ff';X.shadowBlur=16;rr(X,322,268,Math.max(12,436*v/100),12,6);X.fill();X.restore()}}
function drawSwap(s,f){drawFace(s,f);const p=io(P(f,s.t0,s.t1)),x=lp(-170,W+170,p);if(p>0){X.save();X.beginPath();X.rect(0,0,Math.max(0,x),H);X.clip();X.drawImage(G(clip(s.n,f-s.a,s.len)),0,0,W,H);X.restore();if(p<1){beam(x,0,0,0,1,1);sparks(f,(a,b)=>[x+(b-.5)*40,a*H,-60-a*190,(b-.5)*130],56,9)}}}
// ---- voice wave that dies, and the presentation that never gets written
function wave(cy,amp,col,f,h){for(let i=0;i<45;i++){const u=(i-22)/22,v=(.35+.65*Math.abs(Math.sin(i*1.7+f*.42)*Math.cos(i*.63-f*.31)))*Math.exp(-u*u*1.5)*amp+7;X.fillStyle=col;X.shadowColor=col;X.shadowBlur=22;rr(X,540+u*430-7,cy-v,14,2*v,7);X.fill()}X.shadowBlur=0}
function drawWave(s,f){const T=s.cut,h=oC(P(f,T-2,T+7));bgGrad(X,[`rgb(${lp(48,84,h)|0},${lp(20,3,h)|0},${lp(140,20,h)|0})`,`rgb(${lp(16,32,h)|0},${lp(6,0,h)|0},${lp(60,8,h)|0})`,'#020007'],540,820,1200);const am=250*oC(P(f,s.a,s.a+6))*(1-oQ(P(f,T,T+8)));wave(830,am,h>.4?'#ff3158':'#a68fff',f,h);if(f>T&&f<T+12){const q=(f-T)/12;X.strokeStyle=`rgba(255,90,120,${.6*(1-q)})`;X.lineWidth=lp(28,2,q);X.beginPath();X.arc(540,830,lp(120,1000,oC(q)),0,7);X.stroke()}}
function drawType(s,f){bgGrad(X,['#260f86','#0f0540','#02010a'],540,820,1200);const q=spr((f-s.a)/30,7,9),n=f-s.a;let t='';for(const[w,a,b,c]of s.say){if(n>=a&&n<c)t=n<b?w.slice(0,Math.ceil(w.length*cl((n-a)/(b-a)*1.25))):w.slice(0,Math.max(0,Math.floor(w.length*(1-(n-(c-5))/5))));if(n>=a&&n>=b&&n<c-5)t=w}
 X.save();X.translate(540,760);X.scale(lp(.8,1,q)*lp(1,1.05,P(f,s.a,s.b)),lp(.8,1,q)*lp(1,1.05,P(f,s.a,s.b)));X.globalAlpha=cl(n/4);X.shadowColor='rgba(86,50,255,.6)';X.shadowBlur=90;const g=X.createLinearGradient(-430,-280,430,280);g.addColorStop(0,'#271a5e');g.addColorStop(1,'#0e0829');X.fillStyle=g;rr(X,-430,-270,860,540,48);X.fill();X.shadowBlur=0;X.strokeStyle='rgba(165,145,255,.5)';X.lineWidth=3;X.stroke();for(let i=0;i<3;i++){X.fillStyle=['#ff3158','#ffc14a','#8c74ff'][i];X.beginPath();X.arc(-376+i*38,-216,11,0,7);X.fill()}txt('Ma présentation',0,-216,'600 34px I','rgba(224,216,255,.75)','center',-.5)
 X.fillStyle='rgba(255,255,255,.08)';X.fillRect(-430,-168,860,2);X.font='700 66px M';X.letterSpacing='-2px';const w=X.measureText(t).width||0;txt(t,-376,-70,'700 66px M','#fff','left',-2);if(Math.floor(n/7)%2==0||n%9<4){X.fillStyle='#a68fff';X.shadowColor='#a68fff';X.shadowBlur=18;X.fillRect(-368+(+w||0),-108,6,76);X.shadowBlur=0}
 for(let i=0;i<3;i++){X.fillStyle='rgba(255,255,255,.07)';rr(X,-376,30+i*66,[752,640,420][i],26,13);X.fill()}X.restore()}
function drawWall(s,f){const p=(f-s.a)/(s.b-s.a);bgGrad(X,['#1b0b72','#0c0433','#02010a'],540,960,1200);const z=lp(1.75,.92,oQ(cl(p*1.15))),N=s.L;X.save();X.translate(540,960);X.rotate(s.rot||-.13);X.scale(z,z)
 for(let c=-2;c<=2;c++)for(let r=-2;r<=2;r++){const w=318,h=w*16/9,x=c*350,y=r*(h+30)+(c%2?h*.5:0)+(c%2?-1:1)*(f-s.a)*3.2;const u=card(N[((c*2+r*5+c*c)%6+6)%6],f-s.a+((c+r)&1?11:0));X.save();X.translate(x,y);rr(X,-w/2,-h/2,w,h,26);X.save();X.clip();X.drawImage(G(u),-w/2,-h/2,w,h);X.restore();X.strokeStyle='rgba(160,150,255,.45)';X.lineWidth=2.5;X.stroke();X.restore()}X.restore()
 const g=X.createRadialGradient(540,930,80,540,930,820);const d=.9*P(f,s.a+1,s.a+9);g.addColorStop(0,`rgba(5,1,24,${.90*d})`);g.addColorStop(.45,`rgba(5,1,24,${.68*d})`);g.addColorStop(1,`rgba(3,1,16,${.34*d})`);X.fillStyle=g;X.fillRect(0,0,W,H)}
const DR={face:drawFace,b:drawB,prods:drawProds,jauge:drawJauge,zero:drawZero,multi:drawMulti,scan:drawScan,swap:drawSwap,wave:drawWave,type:drawType,wall:drawWall}
function scene(f,s){if(DR[s.k])DR[s.k](s,f)}
// ---- brand reveal & end card
let BR={},EN={},LG=[]
const LC=document.createElement('canvas');LC.width=LC.height=1254;const L3=LC.getContext('2d')
async function loadLogo(){const P=await(await fetch('/assets/logo/parts.json')).json();LG=await Promise.all(P.map(async p=>({...p,im:await createImageBitmap(await(await fetch(`/assets/logo/${p.n}.png`)).blob())})))}
// the client's logo assembles: play mark, pixels, then VIDEO / PRO / AI on their own cue; tm = cue frames
function drawLogo(x,f,ox,oy,sc,tm){L3.setTransform(1,0,0,1,0,0);L3.clearRect(0,0,1254,1254);let v=0,q=0
 for(const p of LG){const cx=p.x+p.w/2,cy=p.y+p.h/2;let a=1,dx=0,dy=0,z=1,bl=0,zx=1
  if(p.k=='mark'){const t=f-tm.mark;if(t<=0)continue;const s=spr(t/30,8,11);a=cl(t/4);z=lp(1.55,1,s);bl=(1-oC(cl(t/8)))*16}
  if(p.k=='px'){const t=f-tm.mark-5-2.2*q++;if(t<=0)continue;const s=oQ(cl(t/13));a=cl(t/5);dx=-(1-s)*420;dy=Math.sin(q*2.3)*(1-s)*170;z=lp(2.1,1,s);bl=(1-s)*9;dx+=Math.sin(f/13+q*1.7)*2.2*cl((t-13)/12)}
  if(p.k=='video'){const t=f-tm.video-1.1*v++;if(t<=0)continue;const s=oQ(cl(t/10));a=cl(t/4);dy=(1-s)*86;z=lp(1.18,1,s);bl=(1-s)*11}
  if(p.k=='pro'){const t=f-tm.pro;if(t<=0)continue;const s=spr(t/30,9,14);a=cl(t/3);zx=lp(.3,1,s);z=lp(.86,1,s)}
  if(p.k=='ai'){const t=f-tm.ai-(p.x>900?1.5:0);if(t<=0)continue;const s=oQ(cl(t/9));a=cl(t/3);dx=(1-s)*120;z=lp(1.5,1,s);bl=(1-s)*12}
  L3.save();L3.globalAlpha=a;L3.filter=bl>.25?`blur(${bl}px)`:'none';L3.translate(cx+dx,cy+dy);L3.scale(z*zx,z);L3.drawImage(p.im,-p.w/2,-p.h/2);L3.restore()}
 for(const t0 of tm.shine){const k=(f-t0)/20;if(k<=0||k>=1)continue;L3.save();L3.globalCompositeOperation='source-atop';L3.transform(1,0,-.35,1,0,0);const X0=lp(-200,1750,k),g=L3.createLinearGradient(X0-130,0,X0+130,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(235,222,255,.62)');g.addColorStop(1,'rgba(255,255,255,0)');L3.fillStyle=g;L3.fillRect(X0-130,0,260,1254);L3.restore()}
 const gl=cl((f-tm.mark)/10)*(.92+.08*Math.sin(f/11)),gx=ox+640*sc,gy=oy+388*sc;x.save();x.globalCompositeOperation='screen';for(const[r,c]of[[620*sc,`rgba(122,62,255,${.78*gl})`],[330*sc,`rgba(190,150,255,${.62*gl})`]]){const g=x.createRadialGradient(gx,gy,0,gx,gy,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(90,40,255,0)');x.fillStyle=g;x.fillRect(gx-r,gy-r,2*r,2*r)}x.restore()
 x.save();x.imageSmoothingQuality='high';x.shadowColor='rgba(6,0,30,.55)';x.shadowBlur=34;x.shadowOffsetY=12;x.drawImage(LC,ox,oy,1254*sc,1254*sc);x.restore()}
function buildBrand(){const b=$('#brand');b.innerHTML=`<canvas width="1080" height="1920" style="position:absolute"></canvas><div class="tag" style="top:318px"><span class="s" style="display:inline-block;font-size:150px;color:#fff;padding:0 .15em">${BRAND.pre}</span></div>`
 BR.x=b.querySelector('canvas').getContext('2d');BR.av=b.querySelector('.s')
 const q=$('#end');q.innerHTML=`<canvas width="1080" height="1920" style="position:absolute"></canvas><div class="tag tl" style="top:1003px"><span class="sm" style="font-size:47px;color:#ded6ff;font-weight:600">${END.l1}</span></div><div class="tag tl" style="top:1054px"><span class="s" style="font-size:${END.fs||98}px;color:#c9b8ff">${END.l2}</span></div><div class="btn" style="left:160px;top:1250px;width:760px;height:150px;font-size:51px">Rejoins la formation<i style="position:absolute;top:-40px;bottom:-40px;width:110px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.65),transparent);transform:skewX(-22deg)"></i></div><div class="cur" style="position:absolute;left:0;top:0;width:110px;height:110px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.6))">${SVG['mouse-pointer-2'].replace('class="g"','width="110" height="110" fill="#fff"').replace('fill="none"','').replace('currentColor','#150a30')}</div>`
 EN={x:q.querySelector('canvas').getContext('2d'),tl:[...q.querySelectorAll('.tl')],bt:q.querySelector('.btn'),gl:q.querySelector('.btn i'),cu:q.querySelector('.cur')}}
function space(x,f,a,cy,k=1){bgGrad(x,['#4a1fc4','#1f0a63','#0a0326','#03010c'],540,cy,1250);soft(x,540,cy,18,.26*k,f,a)}
const LO=document.createElement('canvas');LO.width=135;LO.height=240;const L2=LO.getContext('2d')
function soft(x,cx,cy,n,al,f,a){L2.setTransform(1,0,0,1,0,0);L2.clearRect(0,0,135,240);L2.filter='blur(2.2px)';L2.translate(cx/8,cy/8);for(let i=0;i<n;i++){L2.save();L2.rotate(i/n*6.2832+(f-a)*.0035+Math.sin(i*3.3)*.16);const L=190,w=3+10*Math.abs(Math.sin(i*1.9+f/26));const g=L2.createLinearGradient(0,0,0,-L);g.addColorStop(0,`rgba(114,100,255,${al})`);g.addColorStop(1,'rgba(76,40,255,0)');L2.fillStyle=g;L2.beginPath();L2.moveTo(-1,0);L2.lineTo(1,0);L2.lineTo(w,-L);L2.lineTo(-w,-L);L2.fill();L2.restore()}L2.filter='none';x.save();x.globalCompositeOperation='screen';x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(LO,0,0,W,H);x.restore()}
function rings(x,f,a,cy){for(const d of[0,5,11]){const k=(f-a-d)/26;if(k<0||k>1)continue;x.strokeStyle=`rgba(137,130,255,${.65*(1-k)*(1-k)})`;x.lineWidth=lp(22,1.5,oC(k));x.beginPath();x.arc(540,cy,lp(150,1050,oC(k)),0,7);x.stroke()}}
function drawBrand(f,s){const x=BR.x,a=s.a,z=lp(.845,.90,P(f,a,s.b));space(x,f,a,740,oC(P(f,a,a+14)));rings(x,f,a+8,740);const g=x.createRadialGradient(540,740,0,540,740,620);g.addColorStop(0,`rgba(180,180,255,${.75*Math.exp(-Math.max(0,f-a-8)/7)*P(f,a+6,a+8)})`);g.addColorStop(1,'rgba(85,60,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H)
 drawLogo(x,f,540-627*z,408,z,{mark:a-1,video:BRAND.video-1,pro:BRAND.pro-1,ai:BRAND.ai-1,shine:[a+27]});BR.av.style.opacity=oC(P(f,BRAND.word-2,BRAND.word+5));BR.av.style.transform=`rotate(-6deg) translateY(${(1-oC(P(f,BRAND.word-2,BRAND.word+6)))*30}px)`}
function drawEnd(f,s){const x=EN.x,a=s.a,t=f-a;space(x,f,a,640,.9);rings(x,f,a+1,500);drawLogo(x,f,540-627*.70,228,.70,{mark:a-2,video:a+4,pro:a+9,ai:a+12,shine:[a+36,a+64]});const r=(el,d,y=46)=>{const q=oQ(cl((t-d)/13));el.style.opacity=q;el.style.transform=`translateY(${(1-q)*y}px)`;el.style.filter=q<1?`blur(${(1-q)*10}px)`:'none'}
 r(EN.tl[0],10);r(EN.tl[1],15);const q=spr((t-20)/30,7,10),ck=52,pr=t>ck-3&&t<ck+7?Math.sin(Math.PI*(t-ck+3)/10):0;EN.bt.style.opacity=cl((t-20)/5);EN.bt.style.transform=`scale(${(t<20?0:.75+.25*q)*(1-.07*pr)+.012*Math.sin(t/7)})`;EN.bt.style.filter=`brightness(${1+.35*Math.max(0,1-Math.abs(t-ck-3)/9)})`
 EN.gl.style.left=lp(-200,900,((t-28)%40)/26)+'px';const m=io(P(t,30,ck-3));EN.cu.style.opacity=P(t,29,34);EN.cu.style.transform=`translate(${lp(1030,822,m)}px,${lp(1720,1342,m)}px) scale(${1-.16*pr})`
 if(t>ck&&t<ck+18){const k=(t-ck)/18;x.strokeStyle=`rgba(162,160,255,${.8*(1-k)})`;x.lineWidth=5;x.beginPath();x.roundRect(160-90*oC(k),1250-90*oC(k),760+180*oC(k),150+180*oC(k),165);x.stroke()}}
// ---- fx: floating dust + flashes
const F=$('#fx').getContext('2d'),DU=(()=>{const r=rng(3);return[...Array(64)].map(()=>({x:r()*W,y:r()*H,z:.3+r()*r()*2.4,p:r()*6.28,v:.25+r()*.6}))})()
const DENS={b:.75,brand:1,end:.9,wall:.7,face:.16,scan:.5,swap:.3}
function drawFx(f,s){F.clearRect(0,0,W,H);const red=s.k=='jauge'?oC(P(f,s.hot-4,s.hot+8)):s.k=='wave'?oC(P(f,s.cut,s.cut+8)):0,d=DENS[s.k]??.6;for(const q of DU){const y=((q.y-f*q.v*q.z*1.5)%(H+80)+H+80)%(H+80)-40,x=q.x+Math.sin(f/50+q.p)*26*q.z,R=2.2+5.5*q.z,al=d*(.16+.30*Math.abs(Math.sin(f/33+q.p)))/(1+q.z*.55);const g=F.createRadialGradient(x,y,0,x,y,R*1.6);const c=red>.5?'255,90,110':'150,182,255';g.addColorStop(0,`rgba(${c},${al})`);g.addColorStop(.45,`rgba(${c},${al*.55})`);g.addColorStop(1,`rgba(${c},0)`);F.fillStyle=g;F.beginPath();F.arc(x,y,R*1.6,0,7);F.fill()}
 for(const[t,a]of FLASH)if(f>=t&&f<t+8){const v=a*Math.exp(-(f-t)/2.1);const g=F.createRadialGradient(540,760,0,540,760,1300);g.addColorStop(0,`rgba(207,205,255,${v})`);g.addColorStop(1,`rgba(92,70,255,${v*.8})`);F.fillStyle=g;F.fillRect(0,0,W,H)}
 if(s.k=='b'){const p=(f-s.a)/(s.b-s.a);const x=lp(-300,1300,p),g=F.createRadialGradient(x,120,0,x,120,900);g.addColorStop(0,'rgba(92,70,255,.24)');g.addColorStop(1,'rgba(92,70,255,0)');F.fillStyle=g;F.fillRect(0,0,W,H)}}
let ICN=[]
function buildIcons(){const p=$('#icons');ICN=ICO.map(([n,x,y,r,a,b,red])=>{const d=mkIcon(p,n,x,y,r);if(red){d.style.background='radial-gradient(circle at 32% 22%,rgba(255,98,128,.50),rgba(120,14,44,.82) 45%,rgba(44,3,18,.94) 80%)';d.style.boxShadow='inset 0 2px 1px rgba(255,190,205,.40),inset 0 -20px 44px rgba(255,47,90,.30),0 16px 50px rgba(90,8,32,.65),0 0 60px rgba(255,48,90,.28)';d._pg.setAttribute('stroke','#ff3f66');d._pg.style.filter='drop-shadow(0 0 9px #ff3f66)'}return[d,a,b]})
 const t=document.createElement('div');t.className='tag';t.id='tg';t.style.textAlign='left';t.style.paddingLeft='92px';t.innerHTML=`<span class="gp">${SVG.sparkles.replace('class="g"','')}100 % généré par IA</span>`;p.appendChild(t)}
const LAY=['face','b','wall','prods','jauge','zero','multi','scan','swap','wave','type']
window.draw=f=>{const s=shot(f);const show=(id,v)=>{$(id).style.display=v?'block':'none'}
 show('#brand',s.k=='brand');show('#end',s.k=='end');show('#cv',LAY.includes(s.k));X.setTransform(1,0,0,1,0,0);X.globalAlpha=1
 if(s.k=='brand')drawBrand(f,s);else if(s.k=='end')drawEnd(f,s);else scene(f,s)
 $('#scrim').style.background=s.k=='face'?`radial-gradient(760px 420px at 50% ${s.sy||62}%,rgba(5,2,20,.50),rgba(5,2,20,.28) 45%,transparent 75%)`:['b','scan','swap'].includes(s.k)?'linear-gradient(transparent 52%,rgba(3,1,16,.55) 72%,rgba(3,1,16,.82))':'none'
 for(const[d,a,b]of ICN)setIcon(d,f,a,b);const tg=$('#tg');let v=0,y=30;for(const[a,b]of TAGS)if(f>=a&&f<b){v=P(f,a,a+8)*(1-P(f,b-5,b));y=(1-oC(P(f,a,a+10)))*30}tg.style.opacity=v;tg.style.top='150px';tg.style.transform=`translateY(${y}px)`
 drawCaps(f);drawFx(f,s)}
function go(){window.ready=(async()=>{for(const n of NAMES)await icon(n);for(const u of['700 40px M','800 40px M','900 40px M','600 40px M','40px S','400 40px I','500 40px I','600 40px I','700 40px I'])await document.fonts.load(u,'éàê?');await document.fonts.ready;buildCaps();await mkTiles();await loadLogo();buildBrand();buildIcons();return TOTAL})()}
