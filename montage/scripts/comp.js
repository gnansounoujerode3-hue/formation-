// Deterministic composition: window.prep(f) loads assets, window.draw(f) paints time f (edit frames @30fps, may be fractional)
const $=s=>document.querySelector(s),W=1080,H=1920
const BLUE='#7f66ff',RED='#ff3158',SCR='#a68fff'      // SCR: brighter blue for the thin script strokes
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,t)=>a+(b-a)*t
const P=(f,a,b)=>cl((f-a)/(b-a))
const oC=t=>1-Math.pow(1-t,3),oQ=t=>1-Math.pow(1-t,5),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
const spr=(t,d=6,w=11)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(w*t)      // t in seconds
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
// ---- source -> edit time
const SEG=[[37,127],[136,207],[211,268],[273,322],[331,404],[404,498],[505,584],[591,703],[705,787],[798,881],[888,1139],[1148,1213]]
let acc=0;const SE=SEG.map(([a,b])=>{const r=[a,b,acc];acc+=b-a;return r})
const TOTAL=1190
const e=sec=>{const n=sec*30;for(const[a,b,o]of SE)if(n<=b)return o+Math.max(0,n-a);return acc}
// ---- shots
const SH=[ // edit in, edit out, src offset, zoom a->b, focus x,y , fg layer
 {k:'face',a:0,b:90,s:37,z:[1.15,1.21],o:[.5,.33],snap:.16},
 {k:'face',a:90,b:152,s:136,z:[1.0,1.035],o:[.5,.33],fg:1,cards:'fan'},
 {k:'lap',a:152,b:267,m:'add'},
 {k:'shat',a:267,b:340},
 {k:'face',a:340,b:434,s:404,z:[1.0,1.05],o:[.5,.33],fg:1,cards:'strip',snap:.06},
 {k:'face',a:434,b:507,s:505,z:[1.13,1.18],o:[.52,.32]},
 {k:'b',n:'perso1',a:507,b:550},{k:'b',n:'perso2',a:550,b:582},
 {k:'b',n:'pub1',a:582,b:604},{k:'b',n:'pub2',a:604,b:626},
 {k:'b',n:'prod1',a:626,b:646},{k:'b',n:'prod2',a:646,b:665},
 {k:'face',a:665,b:706,s:745,z:[1.10,1.20],o:[.5,.32]},
 {k:'brand',a:706,b:749},
 {k:'face',a:749,b:790,s:840,z:[1.0,1.05],o:[.5,.34],snap:.10},
 {k:'face',a:790,b:833,s:888,z:[1.17,1.22],o:[.5,.32]},
 {k:'lap',a:833,b:879,m:'del'},
 {k:'wall',a:879,b:920},
 {k:'face',a:920,b:946,s:1018,z:[1.16,1.19],o:[.5,.33],snap:.10},
 {k:'face',a:946,b:1041,s:1044,z:[1.0,1.06],o:[.5,.33]},
 {k:'face',a:1041,b:1106,s:1148,z:[1.0,1.045],o:[.5,.30],fg:1,rays:1},
 {k:'end',a:1106,b:TOTAL}]
const BN={perso1:44,perso2:36,pub1:24,pub2:24,prod1:22,prod2:22}
const shot=f=>SH.find(s=>f>=s.a&&f<s.b)||SH[SH.length-1]
// ---- image cache
const IC=new Map();const pad=(n,l)=>String(n).padStart(l,'0')
async function img(u){if(IC.has(u))return IC.get(u);const r=await fetch(u);if(!r.ok)throw Error('404 '+u);const b=await createImageBitmap(await r.blob());IC.set(u,b);if(IC.size>70){const k=IC.keys().next().value;IC.get(k).close();IC.delete(k)}return b}
const G=u=>IC.get(u)
const srcN=(s,f)=>s.s+Math.floor(f-s.a+1e-6)
const card=(n,f)=>`k/${n}/${pad(Math.min(109,Math.floor(f-(f<200?90:f<500?340:879)+1e-6)),3)}.jpg`      // client clips play forward, in real time
function need(f){const s=shot(f),L=[];if(s.k=='face'){L.push(`face/${pad(srcN(s,f),4)}.jpg`);if(s.fg&&srcN(s,f)>=(s.s==404?440:0))L.push(`fg/${pad(srcN(s,f),4)}.png`)}
 if(s.k=='b')L.push(`b/${s.n}/${pad(Math.min(BN[s.n]-1,Math.floor(f-s.a+1e-6)),3)}.jpg`)
 if(s.cards||s.k=='wall')for(const n in BN)for(const d of [0,11])L.push(card(n,f+d));return L}
window.prep=async f=>{for(const u of need(f)){const b=IC.get(u);if(b){IC.delete(u);IC.set(u,b)}}for(const u of need(f))await img(u)}
// ---- icons
const SVG={};async function icon(n){const t=await(await fetch('/node_modules/lucide-static/icons/'+n+'.svg')).text();SVG[n]=t.replace(/<!--.*?-->/s,'').replace(/class="[^"]*"/,'class="g"').replace(/width="24"/,'').replace(/height="24"/,'').replace(/stroke-width="2"/,'')}
const NAMES=['video','mic','user-round','scissors','coins','zap','wallet','play','image','clapperboard','lock','banknote','mouse-pointer-2','sparkles']
function mkIcon(par,n,x,y,r){const d=document.createElement('div');d.className='ic';d.style.cssText=`left:${x-r}px;top:${y-r}px;width:${2*r}px;height:${2*r}px`
 const c=2*Math.PI*(r-4);d.innerHTML=`<svg width="${2*r}" height="${2*r}" style="overflow:visible"><circle cx="${r}" cy="${r}" r="${r-4}" fill="none" stroke="rgba(135,120,255,.25)" stroke-width="5"/><circle class="pg" cx="${r}" cy="${r}" r="${r-4}" fill="none" stroke="#4a3fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c}" transform="rotate(-90 ${r} ${r})" style="filter:drop-shadow(0 0 9px #4a3fff)"/></svg>`+SVG[n]
 par.appendChild(d);d._c=c;d._pg=d.querySelector('.pg');return d}
function setIcon(d,f,a,b,prog=26){const t=(f-a)/30;if(f<a||f>=b){d.style.display='none';return}d.style.display='block';const s=spr(t,8,13),o=P(f,b-4,b);d.style.transform=`scale(${s*(1-.25*o)}) rotate(${(1-oQ(cl(t*2)))*-28}deg) translateY(${Math.sin(f/19+a)*5}px)`;d.style.opacity=Math.min(1,t*9)*(1-o);d._pg.style.strokeDashoffset=d._c*(1-io(P(f,a+2,a+2+prog)))}
// ---- captions ------------------------------------------------------------
// line: [class,size,color,marginTop,[[word,t],...],indent]
const CAPS=[]
function stack(a,b,x,y,lines,o={}){CAPS.push({a,b,x,y,lines,...o})}
function singles(end,y,L,o={}){L.forEach(([w,t],i)=>CAPS.push({a:t,b:i+1<L.length?L[i+1][1]:end,x:540,y,center:1,one:1,lines:[['m glint',o.size||104,0,0,[[w,t]]]],...o}))}
stack(e(1.37),e(1.95),540,1085,[['m',104,0,0,[['Tu ',e(1.37)],['penses',e(1.5)]]],['s',176,SCR,-22,[['vraiment',e(1.72)]],40]],{center:1})
stack(e(1.95),90,132,1040,[['sm',62,0,0,[["qu'il ",e(1.95)],['faut ',e(2.15)],['dépenser',e(2.32)]]],['m b',138,0,4,[['des ',e(2.68)],['milliers',e(2.86)]]],['s',178,RED,-32,[['de ',e(3.32)],['francs ',e(3.46)],['CFA',e(3.78),'m b',.56]],24]])
stack(e(4.63),152,132,1075,[['sm',66,0,0,[['pour ',e(4.63)],['créer',e(4.78)]]],['m b',124,0,6,[['des ',e(5.04)],['vidéos ',e(5.18)],['IA',e(5.56)]]],['s',158,SCR,-22,[['professionnelles',e(5.92)],[' ?',e(6.5)]],0]])
singles(267,1632,[['Entre',e(7.08)],['les',e(7.28)],['abonnements',e(7.44)],['aux outils IA',e(7.9)],['les logiciels',e(9.14)],['et les',e(9.85)],['crédits',e(10.24)]],{size:92})
stack(267.5,340,540,1180,[['sm',68,0,0,[['ton ',e(11.10)],['budget ',e(11.18)],['peut',e(11.5)]]],['m b',134,0,6,[['rapidement',e(11.76)]]],['s',250,RED,-66,[['exploser',e(12.26)]],10]],{center:1,shat:1})
singles(e(14.6),1110,[['Pourtant,',e(13.56)],['je vais',e(14.04)],['te montrer',e(14.24)]])
stack(e(14.6),434,132,1085,[['sm',64,0,0,[['comment ',e(14.6)],['obtenir',e(14.95)]]],['m b',132,0,4,[['ce ',e(15.52)],['genre',e(15.68)]]],['s',184,SCR,-32,[['de ',e(15.86)],['résultat',e(16.02)]],20]])
singles(e(18.54),1110,[['avec',e(16.89)],['des',e(17.06)],['outils',e(17.26)],['que tu',e(17.62)],['peux',e(17.9)],['utiliser',e(18.04)]])
stack(e(18.54),507,540,1060,[['s',210,'#735fff',0,[['gratuitement',e(18.54)]]]],{center:1,glow:1})
stack(511,582,96,1270,[['sm',64,0,0,[['Tu ',e(19.74)],['pourras ',e(19.82)],['créer',e(20.06)]]],['m b',116,0,8,[['des ',e(20.3)],['personnages',e(20.44)]]],['s',176,SCR,-28,[['ultra ',e(20.94)],['réalistes',e(21.28)]],20]],{lit:1})
stack(582.5,626,96,1330,[['m b',128,0,0,[['des ',e(22.02)],['publicités',e(22.1)]]],['s',162,SCR,-24,[['professionnelles',e(22.54)]],6]],{lit:1})
stack(626.5,665,96,1330,[['sm',64,0,0,[['et ',e(23.5)],['des',e(23.62)]]],['m b',122,0,8,[['présentations',e(23.76)]]],['s',176,SCR,-28,[['de ',e(24.36)],['produits',e(24.48)]],20]],{lit:1})
stack(666,706,132,1085,[['sm',66,0,0,[['qui',e(24.86)]]],['m b',132,0,4,[['captivent',e(25.06)]]],['s',186,SCR,-32,[["l'attention",e(25.58)]],16]])
stack(749.5,790,132,1080,[['sm',68,0,0,[['tu ',749.5],['apprends',e(28.04)]]],['m b',128,0,4,[['une ',e(28.34)],['méthode',e(28.42)]]],['s',196,SCR,-34,[['complète',e(28.74)]],30]])
stack(790.5,e(30.42),540,1080,[['m',92,0,0,[['Tu ',e(29.65)],['payes',e(29.72)]]],['s',190,SCR,-22,[['ta ',e(29.9)],['formation',e(30.0)]],10]],{center:1})
singles(833,1110,[["et tu n'as",e(30.42)],['plus besoin',e(30.78)]])
singles(879,1632,[["d'abonnements",834],['payants',e(31.58)],['supplémentaires',e(31.9)]],{size:92})
stack(879.5,911,540,810,[['sm',72,0,0,[['pour ',e(32.56)],['reproduire',e(32.7)]]],['m b',138,0,4,[['ces ',e(33.22)],['créations',e(33.32)]]]],{center:1,lit:1})
singles(920,900,[['Alors,',e(33.65)]],{size:120,lit:1})
stack(e(34.02),946,540,1075,[['s',216,RED,0,[['arrête',e(34.02)]]],['m b',116,0,-52,[['de ',e(34.34)],['croire',e(34.46)]]]],{center:1})
singles(1041,1110,[['que créer',e(34.86)],['des vidéos',e(35.18)],['professionnelles',e(35.6)],['est',e(36.38)],['réservé',e(36.5)],['à ceux',e(36.98)],['qui ont',e(37.24)],['les moyens',e(37.46)]])
stack(1042,1106,540,1112,[['s',150,'#fff',0,[['Rejoins',e(38.33)]],-90],['m b',146,BLUE,0,[['Vidéo ',e(38.68)],['Pro ',e(38.95)],['AI',e(39.14)]]],['sm',68,0,-8,[['et ',e(39.38)],['passe ',e(39.66)],['à',e(39.82)]]],['s',190,'#fff',-32,[["l'action",e(39.94)]],30]],{center:1})
let ICN=[]
function buildCaps(){for(const c of CAPS){const d=document.createElement('div');d.className='stk sh';d.style.left=c.x+'px';d.style.top=c.y+'px';if(c.center)d.style.textAlign='center'
  c.ws=[];for(const[k,sz,col,mt,ws,ind]of c.lines){const l=document.createElement('span');l.className='ln';l.style.cssText=`font-size:${sz}px;line-height:${k[0]=='s'&&k.length==1?1.02:.98};margin-top:${mt}px;`+(ind?(c.center?`position:relative;left:${ind}px`:`margin-left:${ind}px`):'')
    for(const[t,at,k2,zs]of ws){const s=document.createElement('span');s.className='w '+(k2||k);s.textContent=t;s.style.fontSize=(zs||1)+'em';if(col)s.style.color=col;if(k=='s'){s.style.padding='0 .12em 0 .06em';s.style.margin='0 -.1em 0 -.06em';if(col!='#fff')s.style.textShadow=`0 0 ${sz*.22}px ${col}88`}l.appendChild(s);c.ws.push([s,at,k,sz])}
    d.appendChild(l)}
  $('#cap').appendChild(d);c.el=d;const M=c.center?900:1080-c.x-84   // keep every line inside the social-media safe margins
  for(const l of d.children){let w=0;for(const q of l.children)w+=q.offsetWidth;const ind=c.center?0:parseFloat(l.style.marginLeft)||0;if(w>M-ind)l.style.fontSize=parseFloat(l.style.fontSize)*(M-ind)/w+'px'}
  d.style.display='none'}}
function drawCaps(f){for(const c of CAPS){if(f<c.a-.01||f>=c.b){if(c.vis){c.el.style.display='none';c.vis=0}continue}c.vis=1;c.el.style.display='block'
  let sc=1+.022*P(f,c.a,c.b),dy=0
  if(c.shat){dy=lp(0,-330,io(P(f,304,318)));const k=f-304;if(k>0)sc*=1+.05*Math.exp(-k/4)}
  c.el.style.transform=(c.center?'translateX(-50%) ':'')+`translateY(${dy}px) scale(${sc})`;c.el.style.transformOrigin=c.center?'50% 50%':'0 50%'
  for(const[s,at,k,sz]of c.ws){const t=f-at+1;const big=c.shat&&k=='s';const p=oC(cl(t/(c.one?4.5:7)))
   s.style.opacity=t<=0?0:c.one?.25+.75*p:p
   s.style.transform=big?`scale(${1+1.6*(1-oQ(cl(t/7)))})`:c.one?`scale(${.93+.07*p})`:`translateY(${(1-p)*sz*.13}px)`
   s.style.filter=p<1&&t>0?`blur(${(1-p)*(c.one?4:7)}px)`:'none'
   if(k.includes('glint'))s.style.backgroundPosition=`${lp(100,0,P(f,at-1,at+17))}% 0`}}}
// ---- laptop scene
const SUB=[['video','Générateur vidéo IA','Abonnement mensuel',19500],['mic','Voix off IA','Abonnement mensuel',13000],['user-round','Avatar IA','Abonnement mensuel',18000],['scissors','Logiciel de montage','Licence mensuelle',14500],['zap','Crédits supplémentaires','Recharge',12000]]
const fmt=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')
let LR=[],TV,TL
function buildLap(){let keys='';for(let r=0;r<5;r++)for(let k=0;k<14;k++)keys+=`<div class="key" style="left:${70+k*106}px;top:${40+r*98}px;width:94px;height:84px"></div>`
 $('#lap').innerHTML=`<div id="lapw"><div id="scr"><div id="ui"><div class="h">Mes <b>abonnements</b></div><div class="pill">Exemple</div><div class="tot"><div class="l">Total par mois</div><div class="v"><span></span><small>F CFA</small></div></div>${SUB.map((s,i)=>`<div class="rowc" style="top:${344+i*140}px"><div class="a">${SVG[s[0]].replace('class="g"','')}</div><div class="n">${s[1]}</div><div class="d">${s[2]}</div><div class="p">${fmt(s[3])} F</div><div class="x"></div></div>`).join('')}<div class="side"></div></div></div><div id="hinge"></div><div id="base2">${keys}</div></div><div class="dark" style="background:linear-gradient(90deg,transparent 72%,rgba(3,1,13,.75) 100%),linear-gradient(transparent 68%,rgba(3,1,13,.93) 92%)"></div>`
 LR=[...document.querySelectorAll('.rowc')];TV=$('.tot .v');TL=TV.firstChild
 LR.forEach(r=>{const n=r.querySelector('.n');n.innerHTML=[...n.textContent].map(c=>`<i style="font-style:normal">${c==' '?'&nbsp;':c}</i>`).join('');r._l=[...n.children]})}
const AT=[e(7.44)-3,e(7.9)-2,e(8.4),e(9.24)-3,e(10.24)-3]
function drawLap(f,s){const p=(f-s.a)/(s.b-s.a);let tot=0
 if(s.m=='add'){const z=lp(.86,1.0,1-Math.pow(1-p,1.6))+.10*(oQ(P(f,s.a,s.a+14))-1)
  $('#lapw').style.transform=`translate3d(${lp(130,62,p)}px,${lp(300,225,p)}px,0) scale(${z*1.2}) rotateY(${lp(-17,-8,p)}deg) rotateX(${lp(9,4,p)}deg)`;$('#lapw').style.transformOrigin='30% 30%'
  LR.forEach((r,i)=>{const t=f-AT[i],q=oC(cl(t/11));r.style.opacity=t<0?0:q;r.style.transform=`translateY(${(1-q)*46}px) translateZ(${(1-q)*-120}px)`;r.style.filter='none';r._l.forEach((c,j)=>c.style.opacity=cl((t-3-j*.45)/4));r.querySelector('.d').style.opacity=cl((t-9)/6);r.querySelector('.p').style.opacity=cl((t-6)/5);r.querySelector('.x').style.transform='scaleX(0)';tot+=SUB[i][3]*oC(cl((t-2)/13))})
  const h=cl((tot-30000)/47000);TV.style.color=`rgb(255,${lp(255,72,h)},${lp(255,100,h)})`;TV.style.textShadow=`0 0 ${40*h}px rgba(255,49,88,${.7*h})`
  const k=AT.map(a=>f-a).filter(x=>x>=2&&x<8).map(x=>x-2)[0];TV.style.transform=`scale(${1+(k!=null?.045*Math.sin(Math.PI*k/6):0)})`;TV.style.transformOrigin='0 50%'}
 else{$('#lapw').style.transform=`translate3d(${lp(56,72,p)}px,${lp(225,245,p)}px,0) scale(${lp(1.24,1.17,oC(p))}) rotateY(${lp(-6,-12,p)}deg) rotateX(4deg)`
  LR.forEach((r,i)=>{const t=f-(s.a+4+i*5),q=oQ(cl(t/8)),g=cl((t-5)/7);r._l.forEach(c=>c.style.opacity=1);r.querySelector('.d').style.opacity=1;r.querySelector('.p').style.opacity=1;r.style.opacity=1-.66*g;r.style.filter=`grayscale(${g})`;r.style.transform=`translateX(${-14*g}px)`;r.querySelector('.x').style.transform=`scaleX(${q})`;tot+=SUB[i][3]*(1-oC(cl((t-1)/7)))})
  const h=1-cl(tot/77000),z=f-(s.a+31);TV.style.color=h>.98?'#877fff':`rgb(255,${lp(72,255,h)},${lp(100,255,h)})`;TV.style.textShadow=h>.98?'0 0 46px rgba(101,74,255,.95)':'none';TV.style.transform=`scale(${1+(z>0?.13*Math.exp(-z/5)*Math.cos(z/3.2):0)})`;TV.style.transformOrigin='0 50%'}
 TL.textContent=fmt(tot)}
// ---- glass wallet + shatter
let TEX,SHD=[]
async function buildShatter(){const R=250,c=document.createElement('canvas');c.width=c.height=2*R+40;const x=c.getContext('2d');x.translate(R+20,R+20)
 let g=x.createRadialGradient(-90,-130,10,0,0,R);g.addColorStop(0,'#7860f0');g.addColorStop(.42,'#301c92');g.addColorStop(1,'#11083c');x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,7);x.fill()
 g=x.createLinearGradient(0,-R,0,R);g.addColorStop(0,'rgba(213,210,255,.35)');g.addColorStop(.45,'rgba(213,210,255,0)');x.fillStyle=g;x.beginPath();x.ellipse(0,-105,190,125,0,0,7);x.fill()
 x.lineWidth=7;x.strokeStyle='#533fff';x.beginPath();x.arc(0,0,R-4,0,7);x.stroke()
 const sv=SVG.wallet.replace('class="g"','width="280" height="280" stroke-width="2.1"').replace('currentColor','#fff');const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(sv);await im.decode();x.drawImage(im,-140,-140,280,280)
 TEX=c;const r=rng(7),RN=8,SN=26,pt=[];for(let i=0;i<=RN;i++){pt[i]=[];for(let j=0;j<SN;j++){const rr=i==0?0:i==RN?R+2:R*Math.pow(i/RN,1.05)+(r()-.5)*22,a=(j+(i%2)*.5+(i==RN?0:(r()-.5)*.55))/SN*6.2832;pt[i][j]=[Math.cos(a)*rr,Math.sin(a)*rr]}}
 for(let i=0;i<RN;i++)for(let j=0;j<SN;j++){const a=pt[i][j],b=pt[i][(j+1)%SN],c2=pt[i+1][(j+1)%SN],d=pt[i+1][j];for(const T of i?[[a,b,c2],[a,c2,d]]:[[a,c2,d]]){const cx=(T[0][0]+T[1][0]+T[2][0])/3,cy=(T[0][1]+T[1][1]+T[2][1])/3,L=Math.hypot(cx,cy)+1,sp=(5+17*r())*(1.25-L/R*.45)
   SHD.push({T,cx,cy,vx:cx/L*sp+(r()-.5)*5,vy:cy/L*sp+(r()-.5)*5-3,vz:(r()-.35)*.05,ax:r()*6.28,wx:(r()-.5)*.55,wy:(r()-.5)*.55,wz:(r()-.5)*.3,L})}}}
const X2=$('#sh').getContext('2d')
function bgGrad(x,cr,cx,cy,R){const g=x.createRadialGradient(cx,cy,0,cx,cy,R);cr.forEach((c,i)=>g.addColorStop(i/(cr.length-1),c));x.fillStyle=g;x.fillRect(0,0,W,H)}
function drawShat(f){const x=X2,T0=304;x.setTransform(1,0,0,1,0,0);const h=oC(P(f,T0,T0+16));bgGrad(x,[`rgb(${lp(30,74,h)|0},${lp(13,2,h)|0},${lp(98,12,h)|0})`,`rgb(${lp(11,28,h)|0},${lp(4,0,h)|0},${lp(42,5,h)|0})`,'#000003'],540,820,1150)
 const t=(f-267)/30,cx=540,cy=760;
 if(f<T0){let s=spr(t,7,11)*lp(1,1.07,P(f,275,T0)),sk=Math.pow(P(f,284,T0),2)*13;const r=rng(Math.floor(f*2));x.save();x.translate(cx+(r()-.5)*sk,cy+(r()-.5)*sk+(1-oQ(cl(t*1.6)))*170);x.rotate((1-oQ(cl(t*1.6)))*-.5);x.scale(s,s);x.shadowColor=`rgba(${lp(60,255,P(f,288,T0))|0},70,${lp(255,90,P(f,288,T0))|0},.75)`;x.shadowBlur=90;x.drawImage(TEX,-270,-270);x.shadowBlur=0
  const ck=P(f,286,T0-1);if(ck>0){x.strokeStyle='rgba(235,235,255,.92)';x.lineJoin='round';for(const q of SHD){if(q.L/250>ck*1.08)continue;x.lineWidth=1.7;x.beginPath();x.moveTo(...q.T[0]);x.lineTo(...q.T[1]);x.lineTo(...q.T[2]);x.stroke()}}x.restore();return}
 const k=f-T0+.4,dr=(1-Math.exp(-k*.085))/.085
 if(k<11){const rr=lp(150,980,oC(k/11));x.strokeStyle=`rgba(255,120,140,${.5*(1-k/11)})`;x.lineWidth=lp(46,2,k/11);x.beginPath();x.arc(cx,cy,rr,0,7);x.stroke()
  const g=x.createRadialGradient(cx,cy,0,cx,cy,760);g.addColorStop(0,`rgba(255,225,225,${.95*Math.exp(-k/2.2)})`);g.addColorStop(1,'rgba(255,60,90,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}
 for(const q of SHD){const X=cx+q.cx+q.vx*dr*1.5,Y=cy+q.cy+q.vy*dr*1.5+.42*k*k,z=1+q.vz*dr;if(Y>H+80||z<.1)continue
  const a=q.wx*k,b=q.wy*k,c=q.wz*k,ca=Math.cos(a),cb=Math.cos(b),cc=Math.cos(c),sc=Math.sin(c)
  x.save();x.globalAlpha=cl(1.5-k/38);x.transform(cc*cb*z,sc*cb*z,-sc*ca*z,cc*ca*z,X,Y);x.translate(-q.cx,-q.cy);x.beginPath();x.moveTo(...q.T[0]);x.lineTo(...q.T[1]);x.lineTo(...q.T[2]);x.closePath();x.save();x.clip();x.drawImage(TEX,-270,-270);const sp=Math.pow(Math.abs(Math.sin(a+q.ax)*Math.cos(b)),5);x.fillStyle=`rgba(255,235,240,${.75*sp})`;x.fillRect(-270,-270,540,540);x.fillStyle=`rgba(2,0,10,${.45*(1-Math.abs(ca*cb))})`;x.fillRect(-270,-270,540,540);x.restore();x.strokeStyle='rgba(197,190,255,.55)';x.lineWidth=1.4;x.stroke();x.restore()}}
// ---- main canvas
const X=$('#cv').getContext('2d');X.imageSmoothingQuality='high'
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function drawCard(u,cx,cy,w,rot,sq,al,glow=1){const h=w*16/9;X.save();X.globalAlpha=al;X.translate(cx,cy);X.transform(sq,rot*.35,0,1,0,0);X.rotate(rot)
 X.shadowColor=`rgba(86,58,255,${.8*glow})`;X.shadowBlur=70;X.fillStyle='#100a30';rr(X,-w/2,-h/2,w,h,w*.09);X.fill();X.shadowBlur=0;X.save();rr(X,-w/2,-h/2,w,h,w*.09);X.clip();X.drawImage(G(u),-w/2,-h/2,w,h)
 const g=X.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(.32,'rgba(255,255,255,0)');X.fillStyle=g;X.fillRect(-w/2,-h/2,w,h);X.restore()
 X.strokeStyle='rgba(175,165,255,.75)';X.lineWidth=2.5;rr(X,-w/2,-h/2,w,h,w*.09);X.stroke()
 const y=h/2-w*.13;X.fillStyle='rgba(255,255,255,.35)';rr(X,-w*.38,y,w*.76,6,3);X.fill();X.fillStyle='#fff';X.beginPath();X.arc(-w*.38+w*.76*.42,y+3,8,0,7);X.fill();rr(X,-w*.38,y,w*.76*.42,6,3);X.fill();X.restore()}
function drawFace(s,f){const p=(f-s.a)/(s.b-s.a);let z=lp(s.z[0],s.z[1],p)+(s.snap||0)*Math.exp(-(f-s.a)/3.2);const ox=W*s.o[0],oy=H*s.o[1];const T=()=>X.setTransform(z,0,0,z,ox-ox*z,oy-oy*z);const n=pad(srcN(s,f),4)
 T();X.drawImage(G(`face/${n}.jpg`),0,0,W,H);X.setTransform(1,0,0,1,0,0)
 if(s.cards=='fan'){const t0=e(5.04)-3,d=oC(P(f,t0,t0+12));if(d>0){X.fillStyle=`rgba(6,2,24,${.62*d})`;X.fillRect(0,0,W,H)
   const g=X.createRadialGradient(540,640,60,540,640,900);g.addColorStop(0,`rgba(84,52,255,${.55*d})`);g.addColorStop(1,'rgba(23,10,90,0)');X.fillStyle=g;X.fillRect(0,0,W,H)
   const C=[['perso2',-398,120,-.30,0],['prod2',398,120,.30,2],['pub2',-268,-70,-.17,4],['perso1',268,-70,.17,6],['pub1',0,-352,0,8]];C.forEach(([n2,dx,dy,r,dl],i)=>{const q=spr((f-t0-dl)/30,6.5,9);if(f<t0+dl)return;const w=n2=='pub1'?272:300;drawCard(card(n2,f+(i%2?11:0)),540+dx*q,lp(1150,600+dy,q)+Math.sin(f/22+i)*8,w,r*q,1,cl((f-t0-dl)/4))})
   T();X.drawImage(G(`fg/${n}.png`),0,0,W,H);X.setTransform(1,0,0,1,0,0)}}
 if(s.cards=='strip'){const t0=e(15.52)-4,d=oC(P(f,t0,t0+10));if(d>0){X.fillStyle=`rgba(6,2,24,${.66*d})`;X.fillRect(0,0,W,H);const g=X.createRadialGradient(540,560,60,540,560,950);g.addColorStop(0,`rgba(84,52,255,${.5*d})`);g.addColorStop(1,'rgba(23,10,90,0)');X.fillStyle=g;X.fillRect(0,0,W,H)
   const N=['pub1','perso1','prod2','perso2','pub2','prod1'];const mv=(f-t0)*5.5+(1-oQ(cl((f-t0)/16)))*-900;const it=[];for(let i=-1;i<6;i++){const x=(i-2)*330+mv-120,a=x/900;it.push([N[(i+6)%6],540+Math.sin(a)*820,a,i])}it.sort((a,b)=>Math.abs(a[2])-Math.abs(b[2]));it.forEach(([n2,x,a,i])=>drawCard(card(n2,f+(i%2?11:0)),x,520+Math.abs(a)*60-40,330*(1+.28*Math.abs(a)),a*.10,Math.max(.45,Math.cos(a*.9)),d))
   T();X.drawImage(G(`fg/${n}.png`),0,0,W,H);X.setTransform(1,0,0,1,0,0)}}
 if(s.rays){const d=oC(P(f,s.a+10,s.a+26));X.fillStyle=`rgba(6,2,24,${.35*d})`;X.fillRect(0,0,W,H);soft(X,540,560,14,.5*d,f,s.a);X.save();X.restore();T();X.drawImage(G(`fg/${n}.png`),0,0,W,H);X.setTransform(1,0,0,1,0,0)}}
function drawWall(s,f){const p=(f-s.a)/(s.b-s.a);bgGrad(X,['#1b0b72','#0c0433','#02010a'],540,960,1200);const z=lp(1.75,.92,oQ(cl(p*1.15))),N=Object.keys(BN);X.save();X.translate(540,960);X.rotate(-.13);X.scale(z,z)
 const cells=[];for(let c=-2;c<=2;c++)for(let r=-2;r<=2;r++)cells.push([c,r]);for(const[c,r]of cells){const w=318,h=w*16/9,x=c*350,y=r*(h+30)+(c%2?h*.5:0)+(c%2?-1:1)*(f-s.a)*3.2;const u=card(N[((c*2+r*5+c*c)%6+6)%6],f+((c+r)&1?11:0));X.save();X.translate(x,y);rr(X,-w/2,-h/2,w,h,26);X.save();X.clip();X.drawImage(G(u),-w/2,-h/2,w,h);X.restore();X.strokeStyle='rgba(160,150,255,.45)';X.lineWidth=2.5;X.stroke();X.restore()}X.restore()
 const g=X.createRadialGradient(540,930,80,540,930,820);const d=.9*P(f,s.a+1,s.a+9);g.addColorStop(0,`rgba(5,1,24,${.82*d})`);g.addColorStop(.45,`rgba(5,1,24,${.5*d})`);g.addColorStop(1,`rgba(3,1,16,${.25*d})`);X.fillStyle=g;X.fillRect(0,0,W,H)}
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
function buildBrand(){const b=$('#brand');b.innerHTML=`<canvas width="1080" height="1920" style="position:absolute"></canvas><div class="tag" style="top:318px"><span class="s" style="display:inline-block;font-size:150px;color:#fff">Avec</span></div>`
 BR.x=b.querySelector('canvas').getContext('2d');BR.av=b.querySelector('.s')
 const q=$('#end');q.innerHTML=`<canvas width="1080" height="1920" style="position:absolute"></canvas><div class="tag tl" style="top:1003px"><span class="sm" style="font-size:47px;color:#ded6ff;font-weight:600">Des vidéos IA professionnelles,</span></div><div class="tag tl" style="top:1054px"><span class="s" style="font-size:98px;color:#c9b8ff">sans abonnement payant</span></div><div class="btn" style="left:160px;top:1250px;width:760px;height:150px;font-size:51px">Rejoins la formation<i style="position:absolute;top:-40px;bottom:-40px;width:110px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.65),transparent);transform:skewX(-22deg)"></i></div><div class="cur" style="position:absolute;left:0;top:0;width:110px;height:110px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.6))">${SVG['mouse-pointer-2'].replace('class="g"','width="110" height="110" fill="#fff"').replace('fill="none"','').replace('currentColor','#150a30')}</div>`
 EN={x:q.querySelector('canvas').getContext('2d'),tl:[...q.querySelectorAll('.tl')],bt:q.querySelector('.btn'),gl:q.querySelector('.btn i'),cu:q.querySelector('.cur')}}
function space(x,f,a,cy,k=1){bgGrad(x,['#4a1fc4','#1f0a63','#0a0326','#03010c'],540,cy,1250);soft(x,540,cy,18,.26*k,f,a)}
const LO=document.createElement('canvas');LO.width=135;LO.height=240;const L2=LO.getContext('2d')
function soft(x,cx,cy,n,al,f,a){L2.setTransform(1,0,0,1,0,0);L2.clearRect(0,0,135,240);L2.filter='blur(2.2px)';L2.translate(cx/8,cy/8);for(let i=0;i<n;i++){L2.save();L2.rotate(i/n*6.2832+(f-a)*.0035+Math.sin(i*3.3)*.16);const L=190,w=3+10*Math.abs(Math.sin(i*1.9+f/26));const g=L2.createLinearGradient(0,0,0,-L);g.addColorStop(0,`rgba(114,100,255,${al})`);g.addColorStop(1,'rgba(76,40,255,0)');L2.fillStyle=g;L2.beginPath();L2.moveTo(-1,0);L2.lineTo(1,0);L2.lineTo(w,-L);L2.lineTo(-w,-L);L2.fill();L2.restore()}L2.filter='none';x.save();x.globalCompositeOperation='screen';x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(LO,0,0,W,H);x.restore()}
function rings(x,f,a,cy){for(const d of[0,5,11]){const k=(f-a-d)/26;if(k<0||k>1)continue;x.strokeStyle=`rgba(137,130,255,${.65*(1-k)*(1-k)})`;x.lineWidth=lp(22,1.5,oC(k));x.beginPath();x.arc(540,cy,lp(150,1050,oC(k)),0,7);x.stroke()}}
function drawBrand(f,s){const x=BR.x,a=s.a,z=lp(.845,.90,P(f,a,s.b));space(x,f,a,740,oC(P(f,a,a+14)));rings(x,f,a+8,740);const g=x.createRadialGradient(540,740,0,540,740,620);g.addColorStop(0,`rgba(180,180,255,${.75*Math.exp(-Math.max(0,f-a-8)/7)*P(f,a+6,a+8)})`);g.addColorStop(1,'rgba(85,60,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H)
 drawLogo(x,f,540-627*z,408,z,{mark:a-1,video:e(26.84)-1,pro:e(27.24)-1,ai:e(27.44)-1,shine:[a+27]});BR.av.style.opacity=oC(P(f,e(26.68)-2,e(26.68)+5));BR.av.style.transform=`rotate(-6deg) translateY(${(1-oC(P(f,e(26.68)-2,e(26.68)+6)))*30}px)`}
function drawEnd(f,s){const x=EN.x,a=s.a,t=f-a;space(x,f,a,640,.9);rings(x,f,a+1,500);drawLogo(x,f,540-627*.70,228,.70,{mark:a-2,video:a+4,pro:a+9,ai:a+12,shine:[a+36,a+64]});const r=(el,d,y=46)=>{const q=oQ(cl((t-d)/13));el.style.opacity=q;el.style.transform=`translateY(${(1-q)*y}px)`;el.style.filter=q<1?`blur(${(1-q)*10}px)`:'none'}
 r(EN.tl[0],10);r(EN.tl[1],15);const q=spr((t-20)/30,7,10),ck=52,pr=t>ck-3&&t<ck+7?Math.sin(Math.PI*(t-ck+3)/10):0;EN.bt.style.opacity=cl((t-20)/5);EN.bt.style.transform=`scale(${(t<20?0:.75+.25*q)*(1-.07*pr)+.012*Math.sin(t/7)})`;EN.bt.style.filter=`brightness(${1+.35*Math.max(0,1-Math.abs(t-ck-3)/9)})`
 EN.gl.style.left=lp(-200,900,((t-28)%40)/26)+'px';const m=io(P(t,30,ck-3));EN.cu.style.opacity=P(t,29,34);EN.cu.style.transform=`translate(${lp(1030,822,m)}px,${lp(1720,1342,m)}px) scale(${1-.16*pr})`
 if(t>ck&&t<ck+18){const k=(t-ck)/18;x.strokeStyle=`rgba(162,160,255,${.8*(1-k)})`;x.lineWidth=5;x.beginPath();x.roundRect(160-90*oC(k),1250-90*oC(k),760+180*oC(k),150+180*oC(k),165);x.stroke()}}
// ---- fx: floating dust + flashes
const F=$('#fx').getContext('2d'),DU=(()=>{const r=rng(3);return[...Array(64)].map(()=>({x:r()*W,y:r()*H,z:.3+r()*r()*2.4,p:r()*6.28,v:.25+r()*.6}))})()
const DENS={face:.16,b:.75,lap:.5,shat:.35,brand:1,end:.9,wall:.7}
const FLASH=[[402,.0],[507,.55],[582,.35],[626,.35],[706,.95],[879,.5],[1041,.35],[1106,.8]]
function drawFx(f,s){F.clearRect(0,0,W,H);const red=s.k=='shat'?oC(P(f,304,318)):0,d=DENS[s.k];for(const q of DU){const y=((q.y-f*q.v*q.z*1.5)%(H+80)+H+80)%(H+80)-40,x=q.x+Math.sin(f/50+q.p)*26*q.z,R=2.2+5.5*q.z,al=d*(.16+.30*Math.abs(Math.sin(f/33+q.p)))/(1+q.z*.55);const g=F.createRadialGradient(x,y,0,x,y,R*1.6);const c=red>.5?'255,90,110':'150,182,255';g.addColorStop(0,`rgba(${c},${al})`);g.addColorStop(.45,`rgba(${c},${al*.55})`);g.addColorStop(1,`rgba(${c},0)`);F.fillStyle=g;F.beginPath();F.arc(x,y,R*1.6,0,7);F.fill()}
 for(const[t,a]of FLASH)if(a&&f>=t&&f<t+8){const v=a*Math.exp(-(f-t)/2.1);const g=F.createRadialGradient(540,760,0,540,760,1300);g.addColorStop(0,`rgba(207,205,255,${v})`);g.addColorStop(1,`rgba(92,70,255,${v*.8})`);F.fillStyle=g;F.fillRect(0,0,W,H)}
 if(s.k=='b'){const p=(f-s.a)/(s.b-s.a);const x=lp(-300,1300,p),g=F.createRadialGradient(x,120,0,x,120,900);g.addColorStop(0,'rgba(92,70,255,.24)');g.addColorStop(1,'rgba(92,70,255,0)');F.fillStyle=g;F.fillRect(0,0,W,H)}}
// ---- icons over the presenter
function buildIcons(){const p=$('#icons');ICN=[[mkIcon(p,'image',292,1385,112),e(17.26)-1,e(18.54)],[mkIcon(p,'mic',540,1385,112),e(17.26)+4,e(18.54)],[mkIcon(p,'clapperboard',788,1385,112),e(17.26)+9,e(18.54)],
  [mkIcon(p,'lock',395,1385,128),e(36.46)-1,1041],[mkIcon(p,'banknote',685,1385,128),e(37.46)-1,1041]]
 const t=document.createElement('div');t.className='tag';t.id='tg';t.style.textAlign='left';t.style.paddingLeft='92px';t.innerHTML=`<span class="gp">${SVG.sparkles.replace('class="g"','')}100 % généré par IA</span>`;p.appendChild(t)}
window.draw=f=>{const s=shot(f);const show=(id,v)=>{$(id).style.display=v?'block':'none'}
 show('#lap',s.k=='lap');show('#sh',s.k=='shat');show('#brand',s.k=='brand');show('#end',s.k=='end');show('#cv',['face','b','wall'].includes(s.k))
 X.setTransform(1,0,0,1,0,0)
 if(s.k=='face')drawFace(s,f);if(s.k=='b')X.drawImage(G(need(f)[0]),0,0,W,H);if(s.k=='wall')drawWall(s,f);if(s.k=='lap')drawLap(f,s);if(s.k=='shat')drawShat(f);if(s.k=='brand')drawBrand(f,s);if(s.k=='end')drawEnd(f,s)
 $('#scrim').style.background=s.k=='face'?'radial-gradient(760px 420px at 50% 62%,rgba(5,2,20,.50),rgba(5,2,20,.28) 45%,transparent 75%)':s.k=='b'?'linear-gradient(transparent 52%,rgba(3,1,16,.55) 72%,rgba(3,1,16,.82))':'none'
 for(const[d,a,b]of ICN)setIcon(d,f,a,b);const tg=$('#tg');const v=P(f,511,519)*(1-P(f,660,665));tg.style.opacity=v;tg.style.top=(f<582?1176:1236)+'px';tg.style.transform=`translateY(${(1-oC(P(f,511,521)))*30}px)`
 drawCaps(f);drawFx(f,s)}
window.ready=(async()=>{for(const n of NAMES)await icon(n);for(const u of['700 40px M','800 40px M','900 40px M','600 40px M','40px S','400 40px I','500 40px I','600 40px I','700 40px I'])await document.fonts.load(u,'éàê?');await document.fonts.ready;buildCaps();buildLap();await buildShatter();await loadLogo();buildBrand();buildIcons();return TOTAL})()
