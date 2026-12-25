// MOTEUR NEUTRE — montage professionnel sans identité de marque.
// Mécanique identique au moteur partagé (captions, fx, jauge, zéro, multi, scan, swap, wave, type, wall),
// mais palette charbon + or chaud, aucun logo, aucune mention « généré par IA », écran final sobre (sans bouton).
// Chaque vidéo remplit SEG, SH, CAPS, END, FLASH, ICO puis appelle go().
const $=s=>document.querySelector(s),W=1080,H=1920
// ---- palette neutre (charbon + or) ----
const GOLD='#e8b04b',GOLDSOFT='#f2cd86',RED='#e8552f',SCR='#f0c674'      // SCR: or clair pour les fins traits manuscrits
const CHAR='#0c0a08'                                                  // fond charbon
const RGB='232,176,75'                                                 // or, pour halos rgba
const RGBSOFT='242,205,134'
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,t)=>a+(b-a)*t
const P=(f,a,b)=>cl((f-a)/(b-a))
const oC=t=>1-Math.pow(1-t,3),oQ=t=>1-Math.pow(1-t,5),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
const spr=(t,d=6,w=11)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(w*t)
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
// ---- source -> edit time
let SE=[],acc=0,TOTAL=0
function setSeg(L,tail){acc=0;SE=L.map(([a,b])=>{const r=[a,b,acc];acc+=b-a;return r});TOTAL=acc+tail}
const e=sec=>{const n=sec*30;for(const[a,b,o]of SE)if(n<=b)return o+Math.max(0,n-a);return acc}
let SH=[],END={},FLASH=[],ICO=[],TRANS=[]
const shot=f=>SH.find(s=>f>=s.a&&f<s.b)||SH[SH.length-1]
// TRANS premium : {t,k,len} — burst (rafale de rayons), leak (fuite de lumière), punch/whip (CSS)
function haloF(cx,cy,r,c,a){const g=F.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(.5,`rgba(${c},${a*.4})`);g.addColorStop(1,`rgba(${c},0)`);F.fillStyle=g;F.fillRect(cx-r,cy-r,2*r,2*r)}
function drawTrans(f){
 for(const t of TRANS){const L=t.len||(t.k=='burst'?16:t.k=='leak'?14:10),d=f-t.t;if(d<0||d>=L)continue
  if(t.k=='burst'){const grow=oC(cl(d/5)),fade=1-oQ(cl((d-5)/(L-5))),a=(t.a??1)*fade
   F.save();F.globalCompositeOperation='screen';F.globalAlpha=a
   const R=lp(120,1750,grow);F.translate(540,860);F.rotate(d*.022+(t.ph||0))
   for(let i=0;i<14;i++){F.save();F.rotate(i/14*6.2832);const w=lp(6,54,grow)*(i%2?1:.55)
    const g=F.createLinearGradient(0,0,0,-R);g.addColorStop(0,`rgba(255,244,224,${.85*a})`);g.addColorStop(.35,`rgba(${RGB},${.5*a})`);g.addColorStop(1,`rgba(${RGB},0)`)
    F.fillStyle=g;F.beginPath();F.moveTo(-w*.15,0);F.lineTo(w*.15,0);F.lineTo(w,-R);F.lineTo(-w,-R);F.closePath();F.fill();F.restore()}
   F.restore();F.save();F.globalCompositeOperation='screen'
   const core=Math.exp(-Math.pow((d-3)/4.5,2))*(t.a??1);haloF(540,860,lp(180,760,grow),'255,246,230',core*.95)
   if(d<6)haloF(540,860,lp(300,1300,d/6),'255,255,255',.30*(1-d/6)*(t.a??1));F.restore()}
  else if(t.k=='leak'){const p=io(cl(d/L)),x=lp(-620,1700,p),a=(t.a??1)*Math.sin(cl(d/L)*Math.PI)
   F.save();F.globalCompositeOperation='screen';F.globalAlpha=a
   const g=F.createLinearGradient(x-460,0,x+460,0);g.addColorStop(0,`rgba(${RGB},0)`);g.addColorStop(.42,`rgba(${RGB},.42)`);g.addColorStop(.5,'rgba(255,246,230,.78)');g.addColorStop(.58,`rgba(${RGB},.42)`);g.addColorStop(1,`rgba(${RGB},0)`)
   F.save();F.translate(x,960);F.rotate(-.30);F.fillStyle=g;F.fillRect(-520,-1600,1040,3200);F.restore()
   const g2=F.createLinearGradient(x-900,0,x+900,0);g2.addColorStop(0,`rgba(${RGB},0)`);g2.addColorStop(.5,`rgba(${RGB},.16)`);g2.addColorStop(1,`rgba(${RGB},0)`);F.fillStyle=g2;F.fillRect(x-900,0,1800,H)
   F.restore()}}}
function transCSS(f){ // punch (zoom) + whip (flou latéral) sur #cv
 let sc=1,bl=0,dx=0
 for(const t of TRANS){const L=t.len||10,d=f-t.t;if(d<0||d>=L)continue
  if(t.k=='punch'){const k=Math.exp(-d/3.2);sc=Math.max(sc,1+(t.a??0.075)*k)}
  if(t.k=='whip'){const k=1-oC(cl(d/L));bl=Math.max(bl,10*k);dx=Math.max(dx,34*k)}}
 const el=$('#cv')
 el.style.transform=(sc!=1||dx)?`scale(${sc}) translateX(${dx}px)`:''
 el.style.filter=bl>0.3?`blur(${bl}px)`:''
}
// ---- image cache
const IC=new Map();const pad=(n,l)=>String(n).padStart(l,'0');let MISS=null
async function img(u){const r=await fetch(u);if(!r.ok)throw Error('404 '+u);const b=await createImageBitmap(await r.blob());IC.set(u,b)}
const G=u=>{const b=IC.get(u);if(MISS){MISS.add(u);return b||NUL}if(!b)throw Error('not loaded '+u);return b}
const NUL=new Proxy(function(){},{get:(t,k)=>k==Symbol.toPrimitive?()=>0:NUL,set:()=>true,apply:()=>NUL})
// ---- main canvas ----
let X=$('#cv').getContext('2d');X.imageSmoothingQuality='high'
window.prep=async f=>{MISS=new Set();const R=X;X=NUL;try{scene(f,shot(f),1)}finally{X=R}const L=[...MISS];MISS=null
 for(const u of L){const b=IC.get(u);if(b){IC.delete(u);IC.set(u,b)}}await Promise.all(L.filter(u=>!IC.has(u)).map(img))
 while(IC.size>L.length+46){const k=IC.keys().next().value;IC.get(k).close();IC.delete(k)}}
const srcN=(s,f)=>s.s+Math.floor(f-s.a+1e-6)
const FI=(s,f)=>`face/${pad(srcN(s,f),4)}.jpg`,FF=(s,f)=>`fg/${pad(srcN(s,f),4)}.png`
const card=(n,t)=>`k/${n}/${pad(Math.max(0,Math.min(109,Math.floor(t+1e-6))),3)}.jpg`
const clip=(n,t,len)=>`b/${n}/${pad(Math.max(0,Math.min(len-1,Math.floor(t+1e-6))),3)}.jpg`
// ---- icons
const SVG={};async function icon(n){const t=await(await fetch('/node_modules/lucide-static/icons/'+n+'.svg')).text();SVG[n]=t.replace(/<!--.*?-->/s,'').replace(/class="[^"]*"/,'class="g"').replace(/width="24"/,'').replace(/height="24"/,'').replace(/stroke-width="2"/,'')}
const NAMES=['video','video-off','camera-off','mic','mic-off','user-round','scissors','coins','zap','wallet','play','image','clapperboard','lock','banknote','mouse-pointer-2','sparkles','eye-off','music','captions','wand-sparkles','cloud','palette','film','x','cpu','bot','layers','type','badge-check','smartphone','send','sparkle','check']
function mkIcon(par,n,x,y,r){const d=document.createElement('div');d.className='ic';d.style.cssText=`left:${x-r}px;top:${y-r}px;width:${2*r}px;height:${2*r}px`
 const c=2*Math.PI*(r-4);d.innerHTML=`<svg width="${2*r}" height="${2*r}" style="overflow:visible"><circle cx="${r}" cy="${r}" r="${r-4}" fill="none" stroke="rgba(${RGB},.25)" stroke-width="5"/><circle class="pg" cx="${r}" cy="${r}" r="${r-4}" fill="none" stroke="${GOLD}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c}" transform="rotate(-90 ${r} ${r})" style="filter:drop-shadow(0 0 9px ${GOLD})"/></svg>`+SVG[n]
 par.appendChild(d);d._c=c;d._pg=d.querySelector('.pg');return d}
function setIcon(d,f,a,b,prog=26){const t=(f-a)/30;if(f<a||f>=b){d.style.display='none';return}d.style.display='block';const s=spr(t,8,13),o=P(f,b-4,b);d.style.transform=`scale(${s*(1-.25*o)}) rotate(${(1-oQ(cl(t*2)))*-28}deg) translateY(${Math.sin(f/19+a)*5}px)`;d.style.opacity=Math.min(1,t*9)*(1-o);d._pg.style.strokeDashoffset=d._c*(1-io(P(f,a+2,a+2+prog)))}
// ---- captions ------------------------------------------------------------
const CAPS=[]
function stack(a,b,x,y,lines,o={}){CAPS.push({a,b,x,y,lines,...o})}
function singles(end,y,L,o={}){L.forEach(([w,t],i)=>CAPS.push({a:t,b:i+1<L.length?L[i+1][1]:end,x:540,y,center:1,one:1,lines:[['m glint',o.size||104,0,0,[[w,t]]]],...o}))}
function buildCaps(){for(const c of CAPS){const d=document.createElement('div');d.className='stk sh';d.style.left=c.x+'px';d.style.top=c.y+'px';if(c.center)d.style.textAlign='center'
  c.ws=[];for(const[k,sz,col,mt,ws,ind]of c.lines){const l=document.createElement('span');l.className='ln';l.style.cssText=`font-size:${sz}px;line-height:${k[0]=='s'&&k.length==1?1.02:.98};margin-top:${mt}px;`+(ind?(c.center?`position:relative;left:${ind}px`:`margin-left:${ind}px`):'')
    for(const[t,at,k2,zs]of ws){const s=document.createElement('span');s.className='w '+(k2||k);s.textContent=t;s.style.fontSize=(zs||1)+'em';if(col)s.style.color=col;if(k=='s'){s.style.padding='0 .12em 0 .06em';s.style.margin='0 -.1em 0 -.06em';if(col!='#fff')s.style.textShadow=`0 0 ${sz*.22}px ${col}88`}l.appendChild(s);c.ws.push([s,at,k,sz])}
    d.appendChild(l)}
  $('#cap').appendChild(d);c.el=d;const M=c.center?900:1080-c.x-84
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
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function drawCard(u,cx,cy,w,rot,sq,al,glow=1){const h=w*16/9;X.save();X.globalAlpha=al;X.translate(cx,cy);X.transform(sq,rot*.35,0,1,0,0);X.rotate(rot)
 X.shadowColor=`rgba(${RGB},${.8*glow})`;X.shadowBlur=70;X.fillStyle='#141009';rr(X,-w/2,-h/2,w,h,w*.09);X.fill();X.shadowBlur=0;X.save();rr(X,-w/2,-h/2,w,h,w*.09);X.clip();X.drawImage(G(u),-w/2,-h/2,w,h)
 const g=X.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(.32,'rgba(255,255,255,0)');X.fillStyle=g;X.fillRect(-w/2,-h/2,w,h);X.restore()
 X.strokeStyle='rgba(${RGBSOFT},.75)';X.strokeStyle=`rgba(${RGBSOFT},.75)`;X.lineWidth=2.5;rr(X,-w/2,-h/2,w,h,w*.09);X.stroke()
 const y=h/2-w*.13;X.fillStyle='rgba(255,255,255,.35)';rr(X,-w*.38,y,w*.76,6,3);X.fill();X.fillStyle='#fff';X.beginPath();X.arc(-w*.38+w*.76*.42,y+3,8,0,7);X.fill();rr(X,-w*.38,y,w*.76*.42,6,3);X.fill();X.restore()}
const veil=(a)=>{X.fillStyle=`rgba(10,7,4,${a})`;X.fillRect(0,0,W,H)}
function halo(cx,cy,r,c,a){const g=X.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);X.fillStyle=g;X.fillRect(cx-r,cy-r,2*r,2*r)}
function txt(t,x,y,font,col='#fff',al='center',ls=0){X.font=font;X.textAlign=al;X.textBaseline='middle';X.letterSpacing=ls+'px';X.fillStyle=col;X.fillText(t,x,y);X.letterSpacing='0px'}
// ---- fonds derrière le présentateur (neutres : or chaud sur charbon)
const BG={
 fan(f,s,d,t0){veil(.62*d);halo(540,640,900,RGB,.50*d);const C=[[-398,120,-.30,0],[398,120,.30,2],[-268,-70,-.17,4],[268,-70,.17,6],[0,-352,0,8]]
  C.forEach(([dx,dy,r,dl],i)=>{const q=spr((f-t0-dl)/30,6.5,9);if(f<t0+dl)return;drawCard(card(s.L[i],f-s.a+(i%2?11:0)),540+dx*q,lp(1150,(s.cy||600)+dy,q)+Math.sin(f/22+i)*8,i==4?272:300,r*q,1,cl((f-t0-dl)/4))})},
 strip(f,s,d,t0){veil(.66*d);halo(540,560,950,RGB,.45*d);const N=s.L,mv=(s.dir||1)*((f-t0)*5.5+(1-oQ(cl((f-t0)/16)))*-900),it=[];for(let i=-1;i<6;i++){const x=(i-2)*330+mv-120*(s.dir||1),a=x/900;it.push([N[(i+6)%6],540+Math.sin(a)*820,a,i])}
  it.sort((a,b)=>Math.abs(a[2])-Math.abs(b[2]));it.forEach(([n,x,a,i])=>drawCard(card(n,f-s.a+(i%2?11:0)),x,(s.cy||480)+Math.abs(a)*60,330*(1+.28*Math.abs(a)),a*.10,Math.max(.45,Math.cos(a*.9)),d))},
 rays(f,s,d){veil(.32*d);soft(X,540,s.cy||560,14,.5*d,f,s.a)},
 courbe(f,s,d,t0){veil(.60*d);halo(620,560,980,RGB,.45*d);const p=io(cl((f-t0)/26)),B=9
  for(let i=0;i<B;i++){const h=(150+Math.pow(i/(B-1),1.7)*1010)*oQ(cl((f-t0-i*1.8)/15)),x=14+i*118,y=1500-h;const g=X.createLinearGradient(0,y,0,1500);g.addColorStop(0,`rgba(${RGBSOFT},${.85*d})`);g.addColorStop(1,`rgba(120,74,20,${.05*d})`);X.fillStyle=g;rr(X,x,y,86,h,18);X.fill()}
  const N=70,pt=[];for(let i=0;i<=N*p;i++){const u=i/N;pt.push([-30+u*1010,1300-Math.pow(u,1.75)*1110-Math.sin(u*9)*22])}if(pt.length>2){X.save();X.lineCap=X.lineJoin='round';for(const[w,c]of[[34,`rgba(${RGB},.35)`],[13,'#fff']]){X.shadowColor=GOLD;X.shadowBlur=40;X.strokeStyle=c;X.lineWidth=w;X.beginPath();pt.forEach((q,i)=>i?X.lineTo(...q):X.moveTo(...q));X.stroke()}
   const[a,b]=[pt[pt.length-3],pt[pt.length-1]],an=Math.atan2(b[1]-a[1],b[0]-a[0]);X.translate(...b);X.rotate(an);X.fillStyle='#fff';X.beginPath();X.moveTo(58,0);X.lineTo(-24,-44);X.lineTo(-8,0);X.lineTo(-24,44);X.closePath();X.fill();X.restore()}}}
const PC=document.createElement('canvas'),PX=PC.getContext('2d'),PM=document.createElement('canvas');PM.width=W;PM.height=H;const MX=PM.getContext('2d')
function pixel(s,f,z,ox,oy,k){if(k<=0)return;const b=G(FF(s,f));if(X===NUL)return;const n=Math.round(lp(260,17,oC(k)));PC.width=n;PC.height=Math.round(n*16/9);PX.imageSmoothingQuality='high';PX.drawImage(G(FI(s,f)),0,0,PC.width,PC.height)
 MX.setTransform(1,0,0,1,0,0);MX.globalCompositeOperation='source-over';MX.clearRect(0,0,W,H);MX.imageSmoothingEnabled=false;MX.drawImage(PC,0,0,W,H);MX.globalCompositeOperation='destination-in';MX.save();MX.translate(s.px||548,s.py||590);MX.scale(.80,1);const g=MX.createRadialGradient(0,0,300,0,0,345);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');MX.fillStyle=g;MX.fillRect(-1500,-1500,3000,3600);MX.restore();MX.imageSmoothingEnabled=true;MX.drawImage(b,0,0,W,H)
 X.save();X.globalAlpha=cl(k*3);X.setTransform(z,0,0,z,ox-ox*z,oy-oy*z);X.drawImage(PM,0,0);X.restore()}
function finder(f,s){const v=s.view,q=oC(cl((f-v[0])/9)),o=v[1]?1-P(f,v[1],v[1]+6):1,a=q*o;if(a<=0)return;const m=lp(20,86,q),L=120;X.save();X.globalAlpha=a;const g=X.createRadialGradient(540,900,500,540,900,1150);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,6,.72)');X.fillStyle=g;X.fillRect(0,0,W,H)
 X.strokeStyle='rgba(255,255,255,.13)';X.lineWidth=2;for(const u of[1/3,2/3]){X.beginPath();X.moveTo(m+(W-2*m)*u,200);X.lineTo(m+(W-2*m)*u,1720);X.moveTo(m,200+1520*u);X.lineTo(W-m,200+1520*u);X.stroke()}
 X.strokeStyle='#fff';X.lineWidth=8;X.lineCap='round';X.lineJoin='round';for(const[x,y,sx,sy]of[[m,200,1,1],[W-m,200,-1,1],[m,1720,1,-1],[W-m,1720,-1,-1]]){X.beginPath();X.moveTo(x,y+L*sy);X.lineTo(x,y);X.lineTo(x+L*sx,y);X.stroke()}
 const on=Math.floor((f-v[0])/11)%2==0;if(on){X.shadowColor=RED;X.shadowBlur=30;X.fillStyle=RED;X.beginPath();X.arc(m+58,262,17,0,7);X.fill();X.shadowBlur=0}txt('REC',m+92,264,'800 42px M','#fff','left',-1);const t=(f-v[0])/30;txt(`00:00:0${Math.floor(t)}:${pad(Math.floor(t*25)%25,2)}`,W-m-44,264,'600 36px I','#fff','right')
 if(s.foc){const k=spr((f-s.foc)/30,8,14);if(f>=s.foc){const w=lp(640,430,k),y=s.fy||610;X.strokeStyle=GOLDSOFT;X.lineWidth=5;for(const[sx,sy]of[[1,1],[-1,1],[1,-1],[-1,-1]]){X.beginPath();X.moveTo(540-sx*w/2,y-sy*(w*.62-46));X.lineTo(540-sx*w/2,y-sy*w*.62);X.lineTo(540-sx*(w/2-46),y-sy*w*.62);X.stroke()}}}X.restore()}
function drawFace(s,f){const p=(f-s.a)/(s.b-s.a);let z=lp(s.z[0],s.z[1],p)+(s.snap||0)*Math.exp(-(f-s.a)/3.2);let ox=W*s.o[0],oy=H*s.o[1];
 const dr=s.dr??1,dx=Math.sin(f/43+1.7)*5.5*dr+Math.sin(f/11.3)*1.4*dr,dy=Math.cos(f/57+.4)*4.5*dr+Math.cos(f/13.1)*1.2*dr;ox+=dx;oy+=dy
 const T=()=>X.setTransform(z,0,0,z,ox-ox*z,oy-oy*z),I=()=>X.setTransform(1,0,0,1,0,0)
 T();X.drawImage(G(FI(s,f)),0,0,W,H);I();if(s.bg){const t0=s.t0??s.a,d=oC(P(f,t0,t0+12));if(f>=t0){BG[s.bg](f,s,d,t0);T();X.drawImage(G(FF(s,f)),0,0,W,H);I()}}
 if(s.pix&&f>=s.pix)pixel(s,f,z,ox,oy,P(f,s.pix,s.pix+12));if(s.view)finder(f,s)
 if(s.iris){const k=io(P(f,s.iris,s.b-1));if(k>0){X.save();X.fillStyle='#050403';X.beginPath();X.rect(0,0,W,H);X.moveTo(540+lp(1300,0,k),s.o[1]*H);X.arc(540,s.o[1]*H,lp(1300,0,k),0,7,true);X.fill('evenodd');X.strokeStyle=`rgba(${RGBSOFT},${k})`;X.lineWidth=10;X.beginPath();X.arc(540,s.o[1]*H,lp(1300,0,k),0,7);X.stroke();X.restore()}}}
function drawB(s,f){X.drawImage(G(clip(s.n,f-s.a+(s.of||0),s.len)),0,0,W,H)}
// ---- jauge de coût (palette charbon -> rouge chaud au pic)
const GP=[['Acteurs',-372,-470],['Studio',-150,-560],['Caméra',150,-560],['Montage',372,-470]]
function drawJauge(s,f){const T0=s.hot,h=oC(P(f,T0-6,T0+8));bgGrad(X,[`rgb(${lp(58,104,h)|0},${lp(38,22,h)|0},${lp(14,10,h)|0})`,`rgb(${lp(22,42,h)|0},${lp(14,8,h)|0},${lp(6,4,h)|0})`,'#060402'],540,860,1200)
 const cx=540,cy=1000,R=350,A0=Math.PI*.86,A1=Math.PI*2.14;let v=.06;GP.forEach((g,i)=>{v+=.155*spr((f-(s.a+3+i*5.5))/30,9,12)});v+=.32*oQ(P(f,T0-3,T0+5));if(f>T0)v+=.012*Math.sin(f*2.6)*Math.exp(-(f-T0)/30);v=cl(v,.02,1.02)
 const k=f>T0?14*Math.exp(-(f-T0)/4):0;X.save();X.translate(Math.sin(f*3.1)*k,Math.cos(f*2.7)*k);const col=u=>`rgb(${lp(232,255,cl(u*1.35-.2))|0},${lp(176,70,u)|0},${lp(75,40,cl(u*1.3-.1))|0})`
 X.lineCap='butt';X.lineWidth=46;for(let i=0;i<64;i++){const u=i/64,a=lp(A0,A1,u);X.strokeStyle=u<v?col(u):'rgba(255,255,255,.09)';if(u<v){X.shadowColor=col(u);X.shadowBlur=26}X.beginPath();X.arc(cx,cy,R,a,a+(A1-A0)/64*.62);X.stroke();X.shadowBlur=0}
 const a=lp(A0,A1,v);X.save();X.translate(cx,cy);X.rotate(a);X.shadowColor=col(v);X.shadowBlur=40;X.fillStyle='#fff';X.beginPath();X.moveTo(R-52,0);X.lineTo(0,-17);X.lineTo(-46,0);X.lineTo(0,17);X.closePath();X.fill();X.restore();X.shadowBlur=0
 const g=X.createRadialGradient(cx-14,cy-18,4,cx,cy,62);g.addColorStop(0,'#6a4a1c');g.addColorStop(1,'#1c1206');X.fillStyle=g;X.beginPath();X.arc(cx,cy,56,0,7);X.fill();txt('Coût de production',cx,cy+182,'700 42px M','rgba(255,255,255,.86)','center',-1)
 GP.forEach(([n,dx,dy],i)=>{const t=(f-(s.a+3+i*5.5))/30;if(t<0)return;const q=spr(t,8,13),w=n.length*25+76;X.save();X.translate(cx+dx,cy+dy+Math.sin(f/15+i)*5);X.scale(q,q);X.shadowColor=`rgba(${lp(120,255,h)|0},${lp(80,60,h)|0},${lp(40,30,h)|0},.55)`;X.shadowBlur=34;X.fillStyle='rgba(30,20,8,.92)';rr(X,-w/2,-42,w,84,42);X.fill();X.shadowBlur=0;X.strokeStyle=`rgba(${lp(232,255,h)|0},${lp(180,120,h)|0},${lp(120,90,h)|0},.7)`;X.lineWidth=2.5;X.stroke();txt('+ '+n,0,2,'800 39px M','#fff','center',-1);X.restore()})
 X.restore();if(f>T0&&f<T0+12){const q=(f-T0)/12;X.strokeStyle=`rgba(255,120,90,${.7*(1-q)})`;X.lineWidth=lp(34,2,q);X.beginPath();X.arc(cx,cy,lp(300,1050,oC(q)),0,7);X.stroke()}}
// ---- price reels that settle on zero
function drawZero(s,f){space(X,f,s.a,800,.9);const T0=s.hit;if(f<T0){const t=f-s.a,q=oC(cl(t/8));for(let c=0;c<3;c++){const x=540+(c-1)*286,sp=(T0-f)*(.62+.1*c)+c*3.3;X.save();X.globalAlpha=q;X.shadowColor=`rgba(${RGB},.5)`;X.shadowBlur=60;const g=X.createLinearGradient(0,500,0,1010);g.addColorStop(0,'#140d05');g.addColorStop(.5,'#6a4a18');g.addColorStop(1,'#140d05');X.fillStyle=g;rr(X,x-132,500,264,510,44);X.fill();X.shadowBlur=0;X.save();X.clip();for(let k=-1;k<=1;k++){const n=Math.floor(sp)+k,y=755+(k-(sp-Math.floor(sp)))*430;txt(String(((n%10)+10)%10),x,y+10,'900 370px M',`rgba(255,255,255,${cl(1-Math.abs(y-755)/420)})`)}X.restore();X.strokeStyle=`rgba(${RGBSOFT},.6)`;X.lineWidth=3;rr(X,x-132,500,264,510,44);X.stroke();X.restore()}}
 else{const t=(f-T0)/30,q=spr(t,8,12);rings(X,f,T0,755);halo(540,755,700,RGB,.55+.4*Math.exp(-t*8));X.save();X.translate(540,765);X.scale(lp(1.9,1,q),lp(1.9,1,q));X.shadowColor=`rgba(${RGB},.95)`;X.shadowBlur=90;const g=X.createLinearGradient(0,-250,0,250);g.addColorStop(0,'#fff');g.addColorStop(.55,'#fbf1d8');g.addColorStop(1,GOLD);txt('0 F',0,0,'900 560px M',g,'center',-24);X.restore()}}
// ---- mur d'abonnements qui grossit puis est balayé
const MI=['video','mic','user-round','scissors','zap','music','captions','image','wand-sparkles','cloud','palette','film','cpu','bot','layers','type'],TC={}
async function mkTiles(){for(const n of MI){const c=document.createElement('canvas');c.width=c.height=240;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,240,240);g.addColorStop(0,'#5c4212');g.addColorStop(1,'#241806');x.fillStyle=g;x.beginPath();x.roundRect(6,6,228,228,50);x.fill();x.strokeStyle=`rgba(${RGBSOFT},.55)`;x.lineWidth=4;x.stroke();const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(SVG[n].replace('class="g"','width="112" height="112" stroke-width="2"').replace('currentColor','#fff'));await im.decode();x.drawImage(im,64,36,112,112);x.font='600 27px I';x.fillStyle='rgba(244,232,206,.85)';x.textAlign='center';x.fillText('Abonnement',120,192);TC[n]=c}}
const TL2=(()=>{const L=[],r=rng(11);for(let i=-3;i<=3;i++)for(let j=-5;j<=5;j++){const d=Math.hypot(i*1.05,j*.95)+r()*.9;L.push({i,j,d,n:MI[(i*7+j*3+99)%16],v:r()-.5,w:r()-.5})}L.sort((a,b)=>a.d-b.d);return L})()
function drawMulti(s,f){const T1=s.sweep,h=P(f,T1-3,T1+6);bgGrad(X,['#3a2708','#1a1004','#060402'],540,900,1250);const z=lp(1.75,.94,oC(P(f,s.a,T1)));X.save();X.translate(540,900);X.scale(z,z);const N=TL2.length
 TL2.forEach((q,i)=>{const t0=s.a+1+Math.pow(i/N,.62)*(T1-s.a-12),t=(f-t0)/30;if(t<0)return;const a=spr(t,9,14),D=(f-T1-q.d*1.1);let x=q.i*236,y=q.j*236,r=0,al=1,sc=a;const L=Math.hypot(x,y)+60;if(D>0){const m=D*(20+10*Math.abs(q.v));x+=x/L*m*1.7+q.w*40;y+=y/L*m*1.7+.5*D*D;r=q.v*D*.13;al=cl(1.15-D/15);sc*=1-.02*D}if(al<=0)return
  X.save();X.globalAlpha=al*cl(t*9);X.translate(x,y);X.rotate(r);X.scale(sc,sc);X.drawImage(TC[q.n],-109,-109,218,218);const k=cl((f-T1+4-q.d*.8)/4);if(k>0){X.strokeStyle=RED;X.lineWidth=13;X.lineCap='round';X.shadowColor=RED;X.shadowBlur=20;X.beginPath();X.moveTo(-72,-72);X.lineTo(-72+144*k,-72+144*k);X.stroke();if(k>.5){X.beginPath();X.moveTo(72,-72);X.lineTo(72-144*(k*2-1),-72+144*(k*2-1));X.stroke()}}X.restore()});X.restore()
 if(f>=T1){rings(X,f,T1,900);halo(540,900,900,RGB,.6*Math.exp(-(f-T1)/6))}const g=X.createRadialGradient(540,930,60,540,930,760),d=.92*P(f,s.a+2,s.a+12);g.addColorStop(0,`rgba(8,5,2,${.88*d})`);g.addColorStop(.5,`rgba(8,5,2,${.60*d})`);g.addColorStop(1,'rgba(8,5,2,0)');X.fillStyle=g;X.fillRect(0,0,W,H)}
function beam(x,y,w,h,vert,a){X.save();X.globalCompositeOperation='screen';X.globalAlpha=a;const c=vert?X.createLinearGradient(x-150,0,x+150,0):X.createLinearGradient(0,y-150,0,y+150);c.addColorStop(0,`rgba(${RGB},0)`);c.addColorStop(.42,`rgba(${RGB},.55)`);c.addColorStop(.5,'rgba(255,255,255,1)');c.addColorStop(.58,`rgba(${RGB},.55)`);c.addColorStop(1,`rgba(${RGB},0)`);X.fillStyle=c;vert?X.fillRect(x-150,0,300,H):X.fillRect(0,y-150,W,300);X.restore()}
function sparks(f,fn,n,seed){X.save();X.globalCompositeOperation='screen';for(let i=0;i<n;i++){const r=rng(seed+i*7+Math.floor((f+i*.37)/9)*131),life=((f+i*.37)%9)/9,[x,y,dx,dy]=fn(r(),r());const R=2+r()*5;X.fillStyle=`rgba(${220+r()*35|0},${190+r()*40|0},${140+r()*60|0},${(1-life)*.9})`;X.beginPath();X.arc(x+dx*life,y+dy*life,R,0,7);X.fill()}X.restore()}
// ---- scan / swap (révèlent une carte de la chaîne)
function drawScan(s,f){const i=f-s.a;X.drawImage(G(clip(s.n+'_w',i,s.len)),0,0,W,H);const p=io(P(f,s.t0,s.t1)),y=lp(-160,H+170,p);if(p>0){X.save();X.beginPath();X.rect(0,0,W,Math.max(0,y));X.clip();X.drawImage(G(clip(s.n,i,s.len)),0,0,W,H);X.restore();if(p<1){beam(0,y,0,0,0,1);sparks(f,(a,b)=>[a*W,y+(b-.5)*40,(b-.5)*120,-60-a*160],46,5)}}
 else{const y2=lp(0,H,((f-s.a)%16)/16);beam(0,y2,0,0,0,.35)}
 const o=1-P(f,s.t1+2,s.t1+8),q=oC(P(f,s.a+2,s.a+10));if(o>0){const v=Math.round(100*cl(lp(.04,1,P(f,s.a,s.t1))));X.save();X.globalAlpha=q*o;X.fillStyle='rgba(20,14,6,.78)';rr(X,290,196,500,112,34);X.fill();X.strokeStyle=`rgba(${RGBSOFT},.5)`;X.lineWidth=2.5;X.stroke();txt(s.label||'Traitement de la vidéo',322,236,'700 29px M','#fff','left',-.6);txt(v+' %',758,236,'800 31px M',GOLDSOFT,'right');X.fillStyle='rgba(255,255,255,.14)';rr(X,322,268,436,12,6);X.fill();X.fillStyle=GOLD;X.shadowColor=GOLD;X.shadowBlur=16;rr(X,322,268,Math.max(12,436*v/100),12,6);X.fill();X.restore()}}
function drawSwap(s,f){drawFace(s,f);const p=io(P(f,s.t0,s.t1)),x=lp(-170,W+170,p);if(p>0){X.save();X.beginPath();X.rect(0,0,Math.max(0,x),H);X.clip();X.drawImage(G(clip(s.n,f-s.a,s.len)),0,0,W,H);X.restore();if(p<1){beam(x,0,0,0,1,1);sparks(f,(a,b)=>[x+(b-.5)*40,a*H,-60-a*190,(b-.5)*130],56,9)}}}
function wave(cy,amp,col,f,h){for(let i=0;i<45;i++){const u=(i-22)/22,v=(.35+.65*Math.abs(Math.sin(i*1.7+f*.42)*Math.cos(i*.63-f*.31)))*Math.exp(-u*u*1.5)*amp+7;X.fillStyle=col;X.shadowColor=col;X.shadowBlur=22;rr(X,540+u*430-7,cy-v,14,2*v,7);X.fill()}X.shadowBlur=0}
function drawWave(s,f){const T=s.cut,h=oC(P(f,T-2,T+7));bgGrad(X,[`rgb(${lp(60,96,h)|0},${lp(40,18,h)|0},${lp(16,8,h)|0})`,`rgb(${lp(24,40,h)|0},${lp(16,8,h)|0},${lp(8,4,h)|0})`,'#060402'],540,820,1200);const am=250*oC(P(f,s.a,s.a+6))*(1-oQ(P(f,T,T+8)));wave(830,am,h>.4?RED:RGBSOFT,f,h);if(f>T&&f<T+12){const q=(f-T)/12;X.strokeStyle=`rgba(255,120,90,${.6*(1-q)})`;X.lineWidth=lp(28,2,q);X.beginPath();X.arc(540,830,lp(120,1000,oC(q)),0,7);X.stroke()}}
function drawType(s,f){bgGrad(X,['#3a2708','#1c1206','#060402'],540,820,1200);const q=spr((f-s.a)/30,7,9),n=f-s.a;let t='';for(const[w,a,b,c]of s.say){if(n>=a&&n<c)t=n<b?w.slice(0,Math.ceil(w.length*cl((n-a)/(b-a)*1.25))):w.slice(0,Math.max(0,Math.floor(w.length*(1-(n-(c-5))/5))));if(n>=a&&n>=b&&n<c-5)t=w}
 X.save();X.translate(540,760);X.scale(lp(.8,1,q)*lp(1,1.05,P(f,s.a,s.b)),lp(.8,1,q)*lp(1,1.05,P(f,s.a,s.b)));X.globalAlpha=cl(n/4);X.shadowColor=`rgba(${RGB},.5)`;X.shadowBlur=90;const g=X.createLinearGradient(-430,-280,430,280);g.addColorStop(0,'#2a1e0c');g.addColorStop(1,'#140d04');X.fillStyle=g;rr(X,-430,-270,860,540,48);X.fill();X.shadowBlur=0;X.strokeStyle=`rgba(${RGBSOFT},.5)`;X.lineWidth=3;X.stroke();for(let i=0;i<3;i++){X.fillStyle=[RED,GOLDSOFT,GOLD][i];X.beginPath();X.arc(-376+i*38,-216,11,0,7);X.fill()}txt(s.title||'Mon montage',0,-216,'600 34px I','rgba(244,232,206,.75)','center',-.5)
 X.fillStyle='rgba(255,255,255,.08)';X.fillRect(-430,-168,860,2);X.font='700 66px M';X.letterSpacing='-2px';const w=X.measureText(t).width||0;txt(t,-376,-70,'700 66px M','#fff','left',-2);if(Math.floor(n/7)%2==0||n%9<4){X.fillStyle=GOLDSOFT;X.shadowColor=GOLDSOFT;X.shadowBlur=18;X.fillRect(-368+(+w||0),-108,6,76);X.shadowBlur=0}
 for(let i=0;i<3;i++){X.fillStyle='rgba(255,255,255,.07)';rr(X,-376,30+i*66,[752,640,420][i],26,13);X.fill()}X.restore()}
function drawWall(s,f){const p=(f-s.a)/(s.b-s.a);bgGrad(X,['#33230a','#181004','#060402'],540,960,1200);const z=lp(1.75,.92,oQ(cl(p*1.15))),N=s.L;X.save();X.translate(540,960);X.rotate(s.rot||-.13);X.scale(z,z)
 for(let c=-2;c<=2;c++)for(let r=-2;r<=2;r++){const w=318,h=w*16/9,x=c*350,y=r*(h+30)+(c%2?h*.5:0)+(c%2?-1:1)*(f-s.a)*3.2;const u=card(N[((c*2+r*5+c*c)%6+6)%6],f-s.a+((c+r)&1?11:0));X.save();X.translate(x,y);rr(X,-w/2,-h/2,w,h,26);X.save();X.clip();X.drawImage(G(u),-w/2,-h/2,w,h);X.restore();X.strokeStyle=`rgba(${RGBSOFT},.45)`;X.lineWidth=2.5;X.stroke();X.restore()}X.restore()
 const g=X.createRadialGradient(540,930,80,540,930,820);const d=.9*P(f,s.a+1,s.a+9);g.addColorStop(0,`rgba(8,5,2,${.90*d})`);g.addColorStop(.45,`rgba(8,5,2,${.68*d})`);g.addColorStop(1,`rgba(6,4,2,${.34*d})`);X.fillStyle=g;X.fillRect(0,0,W,H)}
// ---- plans procéduraux neutres (aucun asset externe) ----
// TIMELINE : une timeline de montage qui se remplit (pistes, clips, tête de lecture)
function drawTimeline(s,f){const p=oC(P(f,s.a,s.b));bgGrad(X,['#3a2708','#1a1004','#060402'],540,900,1250)
 const x0=110,x1=970,y0=470,H0=700;X.save();X.globalAlpha=oC(P(f,s.a,s.a+8))
 X.save();X.translate(540,850);X.transform(1,-.042,.05,.986,0,0);X.translate(-540,-850)
 // panneau
 const g=X.createLinearGradient(0,y0,0,y0+H0);g.addColorStop(0,'#1c1206');g.addColorStop(1,'#0d0903');X.fillStyle=g;rr(X,x0,y0,x1-x0,H0,28);X.fill();X.strokeStyle=`rgba(${RGBSOFT},.4)`;X.lineWidth=3;X.stroke()
 // barre de titre
 for(let i=0;i<3;i++){X.fillStyle=[RED,GOLDSOFT,GOLD][i];X.beginPath();X.arc(x0+44+i*40,y0+44,11,0,7);X.fill()}
 txt(s.title||'Montage en cours',x0+180,y0+44,'600 34px I','rgba(244,232,206,.8)','left',-.5)
 // pistes : vidéo + audio ; les clips apparaissent progressivement
 const trk=[{y:y0+140,h:150,c:GOLD,lab:'VIDÉO'},{y:y0+330,h:110,c:RED,lab:'VOIX'},{y:y0+470,h:90,c:GOLDSOFT,lab:'MUSIQUE'}]
 trk.forEach((t,ti)=>{X.fillStyle='rgba(255,255,255,.05)';rr(X,x0+30,t.y,x1-x0-60,t.h,14);X.fill();txt(t.lab,x0+52,t.y-24,'700 26px M','rgba(244,232,206,.7)','left',1)
   const n=ti==0?5:ti==1?4:6;let cx=x0+40
   for(let i=0;i<n;i++){const w=(x1-x0-80)/n-10,app=P(f,s.a+4+i*4+ti*3,s.a+16+i*4+ti*3);if(app>0){X.save();X.globalAlpha=app;X.fillStyle=t.c;X.globalAlpha=app*.85;rr(X,cx,t.y+8,w,(t.h-16)*oC(app),12);X.fill();X.globalAlpha=app;X.fillStyle='rgba(255,255,255,.25)';rr(X,cx,t.y+8,w,10,5);X.fill();X.restore()}cx+=w+10}})
 // onde sonore dans la piste musique
 X.save();X.globalAlpha=oC(P(f,s.a+8,s.a+18))*.95;const my=y0+470+45
 for(let i=0;i<56;i++){const bx=x0+46+i*14.6,hh=5+Math.abs(Math.sin(i*1.65+f*.46)*Math.cos(i*.61-f*.32))*30;X.fillStyle=`rgba(${RGBSOFT},.8)`;rr(X,bx,my-hh/2,7,hh,3.5);X.fill()}
 X.restore()
 // tête de lecture
 const px=lp(x0+40,x1-40,io(cl((f-s.a)/(s.b-s.a))));X.strokeStyle='#fff';X.lineWidth=5;X.shadowColor=GOLD;X.shadowBlur=26;X.beginPath();X.moveTo(px,y0+120);X.lineTo(px,y0+H0-40);X.stroke();X.shadowBlur=0;X.fillStyle='#fff';X.beginPath();X.moveTo(px-16,y0+112);X.lineTo(px+16,y0+112);X.lineTo(px,y0+140);X.closePath();X.fill()
 X.restore();X.restore();if(s.cap){X.save();X.globalAlpha=oC(P(f,s.a+6,s.a+16));txt(s.cap,540,y0+H0+120,'800 74px M','#fff','center',-3);X.restore()}}
// RENDU : avant/après — cadre « brut » (terne, tremblant) -> cadre « travaillé » (net, étalonné)
function drawRender(s,f){const p=io(P(f,s.t0,s.t1));bgGrad(X,['#33230a','#160e04','#060402'],540,900,1250)
 const cw=760,ch=470,cx=540,cy=860,br=40
 X.save();X.translate(cx,cy);X.transform(1,-.035,.045,.99,0,0);X.translate(-cx,-cy)
 // cadre de base (avant : terne)
 const trem=(1-p)*3;X.save();X.translate(Math.sin(f*1.9)*trem,Math.cos(f*2.3)*trem)
 let g=X.createLinearGradient(cx-cw/2,cy-ch/2,cx+cw/2,cy+ch/2);g.addColorStop(0,'#3a3a3a');g.addColorStop(1,'#161616');X.fillStyle=g;rr(X,cx-cw/2,cy-ch/2,cw,ch,br);X.fill()
 X.save();rr(X,cx-cw/2,cy-ch/2,cw,ch,br);X.clip();const r2=rng(Math.floor(f)*7+3);for(let i=0;i<340;i++){const nx=cx-cw/2+r2()*cw,ny=cy-ch/2+r2()*ch;X.fillStyle=r2()>.5?'rgba(255,255,255,.10)':'rgba(0,0,0,.16)';X.fillRect(nx,ny,2.4,2.4)}X.restore();X.restore()
 // partie « après » révélée de gauche à droite, chaude et étalonnée
 X.save();X.beginPath();X.rect(cx-cw/2,cy-ch/2,cw*p,ch);X.clip()
 let g2=X.createLinearGradient(cx-cw/2,cy-ch/2,cx+cw/2,cy+ch/2);g2.addColorStop(0,'#c98a2e');g2.addColorStop(.5,'#7a4a14');g2.addColorStop(1,'#2a1a06');X.fillStyle=g2;rr(X,cx-cw/2,cy-ch/2,cw,ch,br);X.fill()
 // reflet + réseau de guides (cadrage pro)
 X.strokeStyle='rgba(255,255,255,.14)';X.lineWidth=2;for(const u of[1/3,2/3]){X.beginPath();X.moveTo(cx-cw/2+cw*u,cy-ch/2);X.lineTo(cx-cw/2+cw*u,cy+ch/2);X.moveTo(cx-cw/2,cy-ch/2+ch*u);X.lineTo(cx+cw/2,cy-ch/2+ch*u);X.stroke()}
 X.fillStyle='rgba(255,255,255,.10)';X.fillRect(cx-cw/2,cy-ch/2,cw,26)
 X.restore()
 // bordure + étiquettes
 X.strokeStyle=`rgba(${RGBSOFT},.7)`;X.lineWidth=4;rr(X,cx-cw/2,cy-ch/2,cw,ch,br);X.stroke()
 txt('AVANT',cx-cw/2+18,cy-ch/2-42,'800 40px M',`rgba(255,255,255,${.9*(1-p)})`,'left',-1)
 txt('APRÈS',cx+cw/2-18,cy-ch/2-42,'800 40px M',GOLDSOFT,'right',-1)
 // poignée de balayage
 const hx=cx-cw/2+cw*p;X.strokeStyle='#fff';X.lineWidth=5;X.shadowColor='#fff';X.shadowBlur=18;X.beginPath();X.moveTo(hx,cy-ch/2-16);X.lineTo(hx,cy+ch/2+16);X.stroke();X.shadowBlur=0
 X.fillStyle='#fff';X.beginPath();X.arc(hx,cy,26,0,7);X.fill();X.fillStyle='#1a1206';X.beginPath();X.moveTo(hx-8,cy-9);X.lineTo(hx-8,cy+9);X.lineTo(hx-16,cy);X.closePath();X.fill();X.beginPath();X.moveTo(hx+8,cy-9);X.lineTo(hx+8,cy+9);X.lineTo(hx+16,cy);X.closePath();X.fill()
 X.restore()
 if(s.cap){X.save();X.globalAlpha=oC(P(f,s.t1,s.t1+10));txt(s.cap,540,cy+ch/2+130,'800 76px M','#fff','center',-3);X.restore()}}
// EFFETS : balayage de lumière + particules (effets visuels)
function drawEffets(s,f){drawFace(s,f);const p=io(P(f,s.t0,s.t1)),x=lp(-200,W+200,p);if(p>0){X.save();X.globalCompositeOperation='screen'
 // traînée lumineuse diagonale
 for(let k=-2;k<=2;k++){const gx=x+k*90;const g=X.createLinearGradient(gx-160,0,gx+160,0);g.addColorStop(0,`rgba(${RGB},0)`);g.addColorStop(.5,`rgba(${RGBSOFT},.28)`);g.addColorStop(1,`rgba(${RGB},0)`);X.fillStyle=g;X.fillRect(gx-160,0,320,H)}
 X.restore();sparks(f,(a,b)=>[x+(b-.5)*120,a*H,-80-a*220,(b-.5)*160],64,7)}
 const o=1-P(f,s.t1,s.t1+10);if(o>0&&f>=s.t0){X.save();X.globalCompositeOperation='screen';X.globalAlpha=.5*o;halo(x,900,620,RGB,.8);X.restore()}}
// CHECKLIST : « on s'occupe de tout » — panneau 3D, cases cochées en séquence
function drawCheck(s,f){bgGrad(X,['#3a2708','#1a1004','#060402'],540,900,1250)
 const items=s.items||['Montage','Étalonnage','Sous-titres','Effets \u0026 lumière','Musique'];
 const inQ=oC(P(f,s.a,s.a+7)),pw=780,ph=170+items.length*134
 X.save();X.globalAlpha=inQ;X.translate(540,940);X.scale(lp(.93,1,inQ),lp(.93,1,inQ));X.transform(1,-.032,.042,.988,0,0)
 X.shadowColor=`rgba(${RGB},.38)`;X.shadowBlur=76;const g=X.createLinearGradient(0,-ph/2,0,ph/2);g.addColorStop(0,'#1e1509');g.addColorStop(1,'#0d0904');X.fillStyle=g;rr(X,-pw/2,-ph/2,pw,ph,42);X.fill();X.shadowBlur=0
 X.strokeStyle=`rgba(${RGBSOFT},.55)`;X.lineWidth=3;rr(X,-pw/2,-ph/2,pw,ph,42);X.stroke()
 txt('ON S’OCCUPE DE TOUT',0,-ph/2+74,'800 45px M',GOLDSOFT,'center',4.5)
 X.fillStyle=`rgba(${RGBSOFT},.32)`;X.fillRect(-pw/2+64,-ph/2+116,pw-128,2)
 items.forEach((it,i)=>{const t0=s.a+7+i*7.5,t=(f-t0)/30;if(t<0)return;const q=spr(t,9,13),y=-ph/2+206+i*134
  X.save();X.globalAlpha*=cl(t*8);X.translate(54*q-54,y)
  X.strokeStyle=GOLD;X.lineWidth=4.5;X.fillStyle='rgba(232,176,75,.13)';X.beginPath();X.arc(0,0,35,0,7);X.fill();X.stroke()
  const ck=cl((f-(t0+9))/7)
  if(ck>0){const c1=cl(ck*2),c2=cl(ck*2-1);X.save();X.strokeStyle='#fff';X.lineWidth=7;X.lineCap='round';X.lineJoin='round';X.shadowColor=GOLD;X.shadowBlur=16;X.beginPath();X.moveTo(-16,1);X.lineTo(-16+12*c1,1+12*c1);if(c2>0){X.moveTo(-4,13);X.lineTo(-4+21*c2,13-26*c2)}X.stroke();X.restore()}
  txt(it,66,3,'700 47px I','#fff','left',-.5);X.restore()})
 X.restore()
 if(f>=s.a+16){const q=oC(P(f,s.a+16,s.a+26));X.save();X.globalAlpha=q;halo(540,940,760,RGB,.30*q);X.restore()}}
// ENVOI : fenêtre UI d'upload — fichier, progression, badge « Envoyé »
function drawUpload(s,f){bgGrad(X,['#33230a','#160e04','#060402'],540,900,1250)
 const t=f-s.a,inQ=oC(cl(t/8)),pr=io(P(f,s.a+3,s.a+19)),done=f>=s.a+19
 X.save();X.globalAlpha=inQ;X.translate(540,880);X.scale(lp(.94,1,inQ),lp(.94,1,inQ));X.transform(1,-.03,.04,.99,0,0)
 const w=800,h=490
 X.shadowColor=`rgba(${RGB},.42)`;X.shadowBlur=84;const g=X.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#1f1609');g.addColorStop(1,'#0d0903');X.fillStyle=g;rr(X,-w/2,-h/2,w,h,36);X.fill();X.shadowBlur=0
 X.strokeStyle=`rgba(${RGBSOFT},.5)`;X.lineWidth=3;rr(X,-w/2,-h/2,w,h,36);X.stroke()
 for(let i=0;i<3;i++){X.fillStyle=[RED,GOLDSOFT,GOLD][i];X.beginPath();X.arc(-w/2+46+i*44,-h/2+46,12,0,7);X.fill()}
 txt('Envoi de vos vidéos',-w/2+170,-h/2+46,'600 34px I','rgba(244,232,206,.8)','left',-.4)
 X.fillStyle='rgba(255,255,255,.07)';X.fillRect(-w/2,-h/2+92,w,2)
 // carte fichier
 const fw=w-120,fh=132;X.fillStyle='rgba(255,255,255,.05)';rr(X,-fw/2,-h/2+128,fw,fh,24);X.fill();X.strokeStyle=`rgba(${RGBSOFT},.35)`;X.lineWidth=2;rr(X,-fw/2,-h/2+128,fw,fh,24);X.stroke()
 X.fillStyle=`rgba(${RGB},.9)`;rr(X,-fw/2+22,-h/2+150,88,88,20);X.fill()
 X.fillStyle='#fff';X.beginPath();X.moveTo(-fw/2+56,-h/2+172);X.lineTo(-fw/2+56,-h/2+216);X.lineTo(-fw/2+92,-h/2+194);X.closePath();X.fill()
 txt('IMG_0457.MP4',-fw/2+136,-h/2+176,'800 40px M','#fff','left',-.5)
 txt('Vidéo brute • 84 Mo',-fw/2+136,-h/2+226,'500 31px I','rgba(244,232,206,.62)','left',-.3)
 // progression
 const bw=fw-44,by=-h/2+310;X.fillStyle='rgba(255,255,255,.10)';rr(X,-bw/2,by,bw,26,13);X.fill()
 if(pr>0){X.shadowColor=GOLD;X.shadowBlur=22;const gg=X.createLinearGradient(-bw/2,0,-bw/2+bw*pr,0);gg.addColorStop(0,'#c98a2e');gg.addColorStop(1,GOLDSOFT);X.fillStyle=gg;rr(X,-bw/2,by,Math.max(26,bw*pr),26,13);X.fill();X.shadowBlur=0}
 txt(Math.round(pr*100)+' %',bw/2,by+74,'800 36px M',done?GOLDSOFT:'rgba(244,232,206,.8)','right',-.5)
 if(done){const q=spr((f-(s.a+19))/30,8,12);X.save();X.translate(-bw/2+56,by+74);X.scale(q,q)
  X.fillStyle='rgba(232,176,75,.16)';X.strokeStyle=GOLD;X.lineWidth=4;X.beginPath();X.arc(0,0,34,0,7);X.fill();X.stroke()
  X.strokeStyle='#fff';X.lineWidth=7;X.lineCap='round';X.lineJoin='round';X.shadowColor=GOLD;X.shadowBlur=14;X.beginPath();X.moveTo(-15,1);X.lineTo(-4,13);X.lineTo(16,-13);X.stroke();X.restore()
  txt('Envoyé',-bw/2+112,by+74,'800 40px M','#fff','left',-.5)}
 X.restore()}
const DR={face:drawFace,b:drawB,jauge:drawJauge,zero:drawZero,multi:drawMulti,scan:drawScan,swap:drawSwap,wave:drawWave,type:drawType,wall:drawWall,timeline:drawTimeline,render:drawRender,effets:drawEffets,check:drawCheck,upload:drawUpload}
function scene(f,s){if(DR[s.k])DR[s.k](s,f)}
// ---- fond spatial chaud + rayons doux + anneaux
const LO=document.createElement('canvas');LO.width=135;LO.height=240;const L2=LO.getContext('2d')
function space(x,f,a,cy,k=1){bgGrad(x,['#5a3a10','#2a1a06','#100a03','#050301'],540,cy,1250);soft(x,540,cy,18,.26*k,f,a)}
function soft(x,cx,cy,n,al,f,a){L2.setTransform(1,0,0,1,0,0);L2.clearRect(0,0,135,240);L2.filter='blur(2.2px)';L2.translate(cx/8,cy/8);for(let i=0;i<n;i++){L2.save();L2.rotate(i/n*6.2832+(f-a)*.0035+Math.sin(i*3.3)*.16);const L=190,w=3+10*Math.abs(Math.sin(i*1.9+f/26));const g=L2.createLinearGradient(0,0,0,-L);g.addColorStop(0,`rgba(${RGB},${al})`);g.addColorStop(1,`rgba(${RGB},0)`);L2.fillStyle=g;L2.beginPath();L2.moveTo(-1,0);L2.lineTo(1,0);L2.lineTo(w,-L);L2.lineTo(-w,-L);L2.fill();L2.restore()}L2.filter='none';x.save();x.globalCompositeOperation='screen';x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(LO,0,0,W,H);x.restore()}
function rings(x,f,a,cy){for(const d of[0,5,11]){const k=(f-a-d)/26;if(k<0||k>1)continue;x.strokeStyle=`rgba(${RGBSOFT},${.65*(1-k)*(1-k)})`;x.lineWidth=lp(22,1.5,oC(k));x.beginPath();x.arc(540,cy,lp(150,1050,oC(k)),0,7);x.stroke()}}
// ---- écran final sobre (SANS logo, SANS bouton) : message qui apparaît puis fondu au charbon
let EN={}
function buildEnd(){const q=$('#end');q.innerHTML=`<canvas width="1080" height="1920" style="position:absolute\"></canvas>
 <div class="tag tl" style="top:900px"><span class="sm" style="font-size:64px;color:#f4ead4;font-weight:700">${END.l1||''}</span></div>
 <div class="tag tl" style="top:1010px"><span class="s" style="font-size:${END.fs||104}px;color:${GOLDSOFT}">${END.l2||''}</span></div>
 <div class="tag tl rule" style="top:1190px"><span style="display:inline-block;width:220px;height:5px;border-radius:3px;background:linear-gradient(90deg,transparent,${GOLD},transparent)"></span></div>
 <div class="ic" style="left:462px;top:606px;width:156px;height:156px;opacity:0">${SVG['send']||''}</div>`
 EN={x:q.querySelector('canvas').getContext('2d'),tl:[...q.querySelectorAll('.tl')],rule:q.querySelector('.rule span'),ic:q.querySelector('.ic')}}
function drawEnd(f,s){const x=EN.x,a=s.a,t=f-a;space(x,f,a,760,.85);rings(x,f,a+1,560)
 const r=(el,d,y=46)=>{const q=oQ(cl((t-d)/13));el.style.opacity=q;el.style.transform=`translateY(${(1-q)*y}px)`;el.style.filter=q<1?`blur(${(1-q)*10}px)`:'none'}
 r(EN.tl[0],10);r(EN.tl[1],16)
 const ru=oQ(cl((t-24)/16));EN.rule.style.opacity=ru;EN.rule.style.transform=`scaleX(${ru})`
 if(EN.ic){const q2=spr((t-3)/30,7,11);EN.ic.style.opacity=t<3?0:cl((t-3)/6);EN.ic.style.transform=`scale(${q2}) translateY(${Math.sin(f/23)*7}px)`}
 // fondu final doux vers le charbon sur les 20 dernières images
 const fo=P(f,s.b-22,s.b);if(fo>0){x.fillStyle=`rgba(5,3,1,${fo})`;x.fillRect(0,0,W,H);EN.tl[0].parentElement.style.opacity=1-fo;EN.tl[1].parentElement.style.opacity=1-fo;EN.rule.parentElement.style.opacity=1-fo}}
// ---- fx : poussière dorée + éclats
const F=$('#fx').getContext('2d'),DU=(()=>{const r=rng(3);return[...Array(64)].map(()=>({x:r()*W,y:r()*H,z:.3+r()*r()*2.4,p:r()*6.28,v:.25+r()*.6}))})()
const DENS={b:.75,end:.9,wall:.7,face:.16,scan:.5,swap:.3,jauge:.4,zero:.6,multi:.6,wave:.5,type:.5,timeline:.5,render:.5,effets:.25,check:.5,upload:.45}
function drawFx(f,s){F.clearRect(0,0,W,H);const red=s.k=='jauge'?oC(P(f,s.hot-4,s.hot+8)):s.k=='wave'?oC(P(f,s.cut,s.cut+8)):0,d=DENS[s.k]??.6;for(const q of DU){const y=((q.y-f*q.v*q.z*1.5)%(H+80)+H+80)%(H+80)-40,x=q.x+Math.sin(f/50+q.p)*26*q.z,R=2.2+5.5*q.z,al=d*(.16+.30*Math.abs(Math.sin(f/33+q.p)))/(1+q.z*.55);const g=F.createRadialGradient(x,y,0,x,y,R*1.6);const c=red>.5?'255,140,90':RGBSOFT;g.addColorStop(0,`rgba(${c},${al})`);g.addColorStop(.45,`rgba(${c},${al*.55})`);g.addColorStop(1,`rgba(${c},0)`);F.fillStyle=g;F.beginPath();F.arc(x,y,R*1.6,0,7);F.fill()}
 for(const[t,a]of FLASH)if(f>=t&&f<t+8){const v=a*Math.exp(-(f-t)/2.1);const g=F.createRadialGradient(540,760,0,540,760,1300);g.addColorStop(0,`rgba(255,240,215,${v})`);g.addColorStop(1,`rgba(${RGB},${v*.8})`);F.fillStyle=g;F.fillRect(0,0,W,H)}
 if(s.k=='b'){const p=(f-s.a)/(s.b-s.a);const x=lp(-300,1300,p),g=F.createRadialGradient(x,120,0,x,120,900);g.addColorStop(0,`rgba(${RGB},.22)`);g.addColorStop(1,`rgba(${RGB},0)`);F.fillStyle=g;F.fillRect(0,0,W,H)}}
let ICN=[]
function buildIcons(){const p=$('#icons');ICN=ICO.map(([n,x,y,r,a,b,red])=>{const d=mkIcon(p,n,x,y,r);if(red){d.style.background='radial-gradient(circle at 32% 22%,rgba(232,120,60,.50),rgba(120,40,14,.82) 45%,rgba(44,16,4,.94) 80%)';d.style.boxShadow='inset 0 2px 1px rgba(255,205,180,.40),inset 0 -20px 44px rgba(232,85,47,.30),0 16px 50px rgba(90,32,8,.65),0 0 60px rgba(232,85,47,.28)';d._pg.setAttribute('stroke',RED);d._pg.style.filter=`drop-shadow(0 0 9px ${RED})`}return[d,a,b]})}
const LAY=['face','b','wall','jauge','zero','multi','scan','swap','wave','type','timeline','render','effets','check','upload']
window.draw=f=>{const s=shot(f);const show=(id,v)=>{$(id).style.display=v?'block':'none'}
 show('#end',s.k=='end');show('#cv',LAY.includes(s.k));X.setTransform(1,0,0,1,0,0);X.globalAlpha=1
 if(s.k=='end')drawEnd(f,s);else scene(f,s)
 $('#scrim').style.background=s.k=='face'?`radial-gradient(760px 430px at 50% ${s.sy||62}%,rgba(8,5,2,.55),rgba(8,5,2,.30) 45%,transparent 76%),linear-gradient(transparent 46%,rgba(6,4,2,.34) 66%,rgba(6,4,2,.74) 86%,rgba(6,4,2,.86))`:['b','scan','swap'].includes(s.k)?'linear-gradient(transparent 52%,rgba(6,4,2,.55) 72%,rgba(6,4,2,.82))':'none'
 for(const[d,a,b]of ICN)setIcon(d,f,a,b)
 drawCaps(f);drawFx(f,s);drawTrans(f);transCSS(f)}
function go(){window.ready=(async()=>{for(const n of NAMES)await icon(n);for(const u of['700 40px M','800 40px M','900 40px M','600 40px M','40px S','400 40px I','500 40px I','600 40px I','700 40px I'])await document.fonts.load(u,'éàê?');await document.fonts.ready;buildCaps();await mkTiles();buildEnd();buildIcons();return TOTAL})()}
