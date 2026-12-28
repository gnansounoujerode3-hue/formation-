import * as TH from 'three';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {T,cues,scenes,behind,icons} from './timeline.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,a,d)=>cl((t-a)/d),eo=x=>1-Math.pow(1-x,4),eio=x=>x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2,ex=x=>x>=1?1:1-2**(-10*x),lp=(a,b,x)=>a+(b-a)*x;
const back=x=>1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const ico=n=>`/node_modules/@phosphor-icons/core/assets/fill/${n}-fill.svg`;
const img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
const svg=async n=>{let s=await(await fetch(ico(n))).text();s=s.replace('<svg ','<svg width="512" height="512" fill="#fff" ').replace('fill="currentColor"','');return img('data:image/svg+xml;base64,'+btoa(s))};
const ui=document.getElementById('ui'),gl=document.getElementById('gl');
const R=new TH.WebGLRenderer({canvas:gl,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(1080,1920,false);R.toneMapping=TH.ACESFilmicToneMapping;R.shadowMap.enabled=true;
const env=new TH.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const S={};const bgMat=(a)=>new TH.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{A:{value:new TH.Color(a)},c:{value:new TH.Vector2(.5,.5)},g:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`varying vec2 v;uniform vec3 A;uniform vec2 c;uniform float g;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec2 d=(v-c)*vec2(1.,1.25);float r=exp(-dot(d,d)*4.6);vec3 B=pow(A,vec3(1./2.2))*.8;vec3 k=B*r*g+B*.05;gl_FragColor=vec4(k+(h(v*991.)-.5)/200.,1.);}`});
const mkBg=(sc,a)=>{const m=new TH.Mesh(new TH.PlaneGeometry(2,2),bgMat(a));m.frustumCulled=false;m.renderOrder=-10;sc.add(m);return m.material.uniforms};
const tex=c=>{const t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace;t.anisotropy=8;return t};
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function dust(sc,n,box,col=0xbb7fff,sz=.03){const g=new TH.BufferGeometry,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(rnd()-.5)*box[0];a[i*3+1]=(rnd()-.5)*box[1];a[i*3+2]=(rnd()-.5)*box[2]}g.setAttribute('position',new TH.BufferAttribute(a,3));
 const c=cvs(64,64),x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');x.fillStyle=q;x.fillRect(0,0,64,64);
 const m=new TH.Points(g,new TH.PointsMaterial({size:sz,map:tex(c),transparent:true,opacity:.55,depthWrite:false,color:col,blending:TH.AdditiveBlending}));sc.add(m);return m}

/* ---------- 1. ORDINATEUR : tableau des abonnements ---------- */
async function laptop(){const sc=new TH.Scene;sc.environment=env;sc.environmentIntensity=.34;const u=mkBg(sc,0x440a86);u.c.value.set(.42,.62);
 const cam=new TH.PerspectiveCamera(34,1080/1920,.1,100);const metal=new TH.MeshPhysicalMaterial({color:0x281b36,metalness:.9,roughness:.36,clearcoat:.3});
 const g=new TH.Group;sc.add(g);const base=new TH.Mesh(new RoundedBoxGeometry(6.6,.17,4.3,6,.08),metal);base.position.set(0,-.09,2.1);g.add(base);
 const deck=new TH.Mesh(new TH.PlaneGeometry(5.9,2.0),new TH.MeshStandardMaterial({color:0x09050d,roughness:.7}));deck.rotation.x=-Math.PI/2;deck.position.set(0,.003,1.35);g.add(deck);
 const kg=new RoundedBoxGeometry(.335,.05,.31,3,.03),km=new TH.MeshStandardMaterial({color:0x17101f,roughness:.5,metalness:.2});const K=new TH.InstancedMesh(kg,km,75),M=new TH.Matrix4;for(let i=0;i<75;i++){M.setPosition(-2.72+(i%15)*.389,.022,.55+Math.floor(i/15)*.385);K.setMatrixAt(i,M)}g.add(K);
 const pad=new TH.Mesh(new RoundedBoxGeometry(2.2,.012,1.3,3,.006),new TH.MeshStandardMaterial({color:0x312342,metalness:.8,roughness:.3}));pad.position.set(0,.004,3.3);g.add(pad);
 const lid=new TH.Group;lid.position.set(0,.02,.02);lid.rotation.x=-.2;g.add(lid);const lb=new TH.Mesh(new RoundedBoxGeometry(6.6,4.35,.12,6,.055),metal);lb.position.set(0,2.17,-.03);lid.add(lb);
 const bz=new TH.Mesh(new TH.PlaneGeometry(6.48,4.23),new TH.MeshStandardMaterial({color:0x030204,roughness:.25}));bz.position.set(0,2.17,.034);lid.add(bz);
 const W=2048,H=1312,c=cvs(W,H),x=c.getContext('2d'),t=tex(c);const scr=new TH.Mesh(new TH.PlaneGeometry(6.28,4.02),new TH.MeshBasicMaterial({map:t,toneMapped:false}));scr.position.set(0,2.17,.038);lid.add(scr);
 const k=new TH.SpotLight(0xa454ff,90,30,.7,1);k.position.set(-5,7,5);sc.add(k);const r=new TH.PointLight(0x983dff,22,20);r.position.set(5,4,-2);sc.add(r);const glow=new TH.PointLight(0xb97cff,5,8);glow.position.set(0,2,1.6);sc.add(glow);
 const ds=dust(sc,140,[14,10,8],0xb06bff,.045);
 const items=[['video-camera','Générateur vidéo IA',25000,6.95],['image','Générateur d’images IA',15000,7.5],['microphone','Voix off IA',12000,8.2],['film-slate','Logiciel de montage',18000,9.27],['lightning','Crédits supplémentaires',30000,10.2]];
 const I={};for(const i of items)I[i[0]]=await svg(i[0]);const rr=(a,b,w,h,q)=>{x.beginPath();x.roundRect(a,b,w,h,q)};const fmt=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,' ');
 const draw=s=>{const q=x.createLinearGradient(0,0,W,H);q.addColorStop(0,'#160e20');q.addColorStop(1,'#0b070f');x.fillStyle=q;x.fillRect(0,0,W,H);
  x.textAlign='left';x.fillStyle='#fff';x.font='600 expanded 74px Archivo Variable';x.fillText('Mes ',96,150);const w=x.measureText('Mes ').width;x.font='800 expanded 74px Archivo Variable';x.fillText('abonnements',96+w,150);
  let tot=0,last=0;items.forEach(([ic,n,v,a],i)=>{const e=eo(p(s,a,.45));if(!e)return;tot+=v*e;last=a;const y=218+i*204+(1-e)*70;x.globalAlpha=e;const lg=x.createLinearGradient(90,y,1130,y);lg.addColorStop(0,'#3c2b50');lg.addColorStop(1,'#22172e');x.fillStyle=lg;rr(90,y,1040,178,34);x.fill();x.strokeStyle='#ffffff26';x.lineWidth=2;x.stroke();
   x.fillStyle='#9233ff';rr(122,y+30,118,118,30);x.fill();x.drawImage(I[ic],146,y+54,70,70);x.fillStyle='#fff';x.font='700 expanded 44px Archivo Variable';x.fillText(n,274,y+82);x.fillStyle='#c09fe6';x.font='600 expanded 36px Archivo Variable';x.fillText(fmt(v)+' FCFA / mois',274,y+134);x.fillStyle='#aa5fff';x.beginPath();x.arc(1080,y+44,11,0,7);x.fill();x.globalAlpha=1});
  const hot=cl(tot/100000);x.fillStyle='#1d1427';rr(1190,218,770,994,44);x.fill();x.strokeStyle=`rgba(${lp(120,150,hot)},${lp(60,40,hot)},255,${lp(.4,1,hot)})`;x.lineWidth=4;x.stroke();
  x.fillStyle='#d2b9ee';x.font='600 expanded 46px Archivo Variable';x.fillText('Total / mois (exemple)',1250,312);const bump=1+.05*Math.exp(-Math.max(0,s-last)*9);x.save();x.translate(1250,450);x.scale(bump,bump);x.fillStyle='#fff';x.font='800 expanded 124px Archivo Variable';x.fillText(fmt(tot),0,0);x.restore();x.font='700 expanded 50px Archivo Variable';x.fillText('FCFA',1250,528);
  const lv=[.25,.4,.52,.7,1];items.forEach(([,,,a],i)=>{const e=eo(p(s,a,.5)),h=530*lv[i]*e,X=1256+i*130;const g2=x.createLinearGradient(0,1150-h,0,1150);g2.addColorStop(0,i>3?'#ffffff':'#8a1fff');g2.addColorStop(1,i>3?'#c9a3ff':'#33008f');x.fillStyle=g2;if(h>4){rr(X,1150-h,100,h,20);x.fill()}});t.needsUpdate=true};
 S.laptop=s=>{draw(s);const a=ex(p(s,6.6,1.1)),b=eio(p(s,9.75,.95)),d=p(s,6.6,4.42);
  cam.position.set(lp(-6.2,-4.1,a)+b*4.7+d*.35,lp(4.4,3.0,a)-b*.25,lp(8.2,11.1,a)-d*.9-b*1.1);cam.lookAt(lp(-2.6,-1.62,a)+b*3.0,1.72+b*.12,0);cam.rotation.z+=lp(.05,0,a);
  glow.intensity=4+2*p(s,7.4,3);glow.color.setRGB(.6,.25,1);u.A.value.set(0x440a86).lerp(new TH.Color(0x5c0a3c),b*.75);u.g.value=1;ds.position.y=d*.5;ds.rotation.y=d*.1;R.render(sc,cam)}}

/* ---------- 2. ICÔNE EN VERRE + FRAGMENTATION ---------- */
async function glass(name,kind){const sc=new TH.Scene;sc.environment=env;sc.environmentIntensity=.35;const u=mkBg(sc,0x500aa0);u.c.value.set(.5,.56);const cam=new TH.PerspectiveCamera(32,1080/1920,.1,100);cam.position.set(0,0,12);
 const N=1024,c=cvs(N,N),x=c.getContext('2d');{const g=x.createLinearGradient(80,0,900,1024);g.addColorStop(0,'#7b00ff');g.addColorStop(.5,'#33008f');g.addColorStop(1,'#5a00e0');x.fillStyle=g;x.fillRect(0,0,N,N)}
 const I=await svg(name);x.drawImage(I,212,212,600,600);const t=tex(c);const RR=1.62,rc=.44;
 const mat=new TH.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.75,roughness:.35,metalness:.1}),side=new TH.MeshStandardMaterial({color:0x5a00e0,emissive:0x3a0099,roughness:.4}),flat=new TH.MeshBasicMaterial({map:t,toneMapped:false});
 const G=new TH.Group;sc.add(G);const P=[],n=15,cs=2*RR/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const cx=-RR+(i+.5)*cs,cy=-RR+(j+.5)*cs;if(Math.hypot(Math.max(0,Math.abs(cx)-RR+rc),Math.max(0,Math.abs(cy)-RR+rc))>rc)continue;
  const g=new RoundedBoxGeometry(cs*.95,cs*.95,.09,3,.035);const po=g.attributes.position,uv=g.attributes.uv;for(let k=0;k<po.count;k++)uv.setXY(k,(po.getX(k)+cx)/RR/2+.5,(po.getY(k)+cy)/RR/2+.5);const m=new TH.Mesh(g,[side,side,side,side,mat,side]);G.add(m);const a=Math.atan2(cy,cx)+(rnd()-.5)*.5,v=2.2+rnd()*4.2;P.push({m,cx,cy,v:[Math.cos(a)*v,Math.sin(a)*v+1.4,(rnd()-.35)*6],w:[(rnd()-.5)*11,(rnd()-.5)*11,(rnd()-.5)*8],d:Math.hypot(cx,cy)/RR*.07})}
 const L=new TH.PointLight(0xcb9dff,60,30);L.position.set(-3,4,5);sc.add(L);const L2=new TH.PointLight(0xffffff,25,20);L2.position.set(3,-2,6);sc.add(L2);const ds=dust(sc,120,[9,14,6],0xbb7fff,.05);
 const pose=(q)=>{for(const f of P){const t=Math.max(0,q-f.d),dr=(1-Math.exp(-1.5*t))/1.5;f.m.position.set(f.cx+f.v[0]*dr,f.cy+f.v[1]*dr-2.6*t*t,f.v[2]*dr);f.m.rotation.set(f.w[0]*dr,f.w[1]*dr,f.w[2]*dr)}};
 const sh=new TH.Shape,q=RR,k=rc;sh.moveTo(-q+k,-q);sh.lineTo(q-k,-q);sh.absarc(q-k,-q+k,k,-Math.PI/2,0);sh.lineTo(q,q-k);sh.absarc(q-k,q-k,k,0,Math.PI/2);sh.lineTo(-q+k,q);sh.absarc(-q+k,q-k,k,Math.PI/2,Math.PI);sh.lineTo(-q,-q+k);sh.absarc(-q+k,-q+k,k,Math.PI,Math.PI*1.5);
 const fg=new TH.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false,curveSegments:24}),fp=fg.attributes.position,fu=fg.attributes.uv;for(let i=0;i<fp.count;i++)fu.setXY(i,fp.getX(i)/q/2+.5,fp.getY(i)/q/2+.5);const H=new TH.Group;const fm=new TH.Mesh(fg,[flat,side]);fm.position.z=-.06;H.add(fm);sc.add(H);return{sc,cam,u,G,H,pose:q=>{G.visible=q>.0001;H.visible=!G.visible;pose(q);H.position.copy(G.position);H.scale.copy(G.scale);H.rotation.copy(G.rotation)},L,L2,ds}}
const blue=new TH.Color(0x3a0099),red=new TH.Color(0x5f00d0);
async function build(){await laptop();
 {const o=await glass('wallet');S.shatter=s=>{const a=back(p(s,11.02,.36)),q=s-11.72,k=eio(p(s,11.7,.6));o.G.scale.setScalar(Math.max(.001,a)*(1+.05*p(s,11.02,.7)));const sh=q<0&&q>-.24?Math.sin(s*130)*.045*(1+q/.24):0;o.G.position.set(sh,.95,0);o.G.rotation.y=(1-ex(p(s,11.02,.6)))*-1.3;o.G.scale.multiplyScalar(.78);o.pose(Math.max(0,q));o.u.A.value.copy(blue).lerp(red,k);o.u.g.value=1+1.6*Math.exp(-Math.max(0,q)*7)*(q>0);o.L.color.set(0xcb9dff).lerp(new TH.Color(0xa250ff),k);o.ds.material.color.set(0xbb7fff).lerp(new TH.Color(0xa250ff),k);o.ds.position.y=(s-11)*.4;o.cam.position.z=12-(s-11.02)*.35;R.render(o.sc,o.cam)}}
 {const o=await glass('lock-key','lock');S.lock=s=>{const q=s-33.6;o.G.position.set(0,1.0,0);const h=Math.exp(-Math.max(0,s-34.06)*9)*(s>34.06);o.G.scale.setScalar((.5+.3*back(p(s,33.6,.3)))*(1+.1*h));o.G.rotation.y=(1-ex(p(s,33.6,.5)))*1.4;o.pose(Math.max(0,(s-34.5)*.9));o.u.A.value.copy(red);o.u.c.value.set(.5,.62);o.u.g.value=.9+.9*h;o.L.color.set(0xa250ff);o.ds.material.color.set(0xa250ff);o.ds.position.y=q*.4;o.cam.position.z=12-q*.4;R.render(o.sc,o.cam)}}
 await cards();S.brand=S.end=()=>{}}

/* ---------- 3. GALERIE 3D ---------- */
async function cards(){const sc=new TH.Scene;const u=mkBg(sc,0x4e0b9a);u.c.value.set(.5,.6);const cam=new TH.PerspectiveCamera(36,1080/1920,.1,100);const L=[];const ld=new TH.TextureLoader;
 const def=[['perso1',0,.55,0,1],['perso2',2.15,.25,-2.4,.95],['pub1',8,.55,0,1],['pub2',5.9,.25,-2.4,.95],['prod1',16,.55,0,1],['prod2',18.15,.25,-2.4,.95]];
 const w=3.0,h=5.0,r=.24,sh=new TH.Shape;sh.moveTo(-w/2+r,-h/2);sh.lineTo(w/2-r,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);sh.lineTo(w/2,h/2-r);sh.quadraticCurveTo(w/2,h/2,w/2-r,h/2);sh.lineTo(-w/2+r,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);sh.lineTo(-w/2,-h/2+r);sh.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
 for(const[n,x,y,z,k]of def){const t=await ld.loadAsync('/assets/v_'+n+'.jpg');t.colorSpace=TH.SRGBColorSpace;t.anisotropy=16;
  const g=new TH.ShapeGeometry(sh,16),po=g.attributes.position;const uv=g.attributes.uv;const uo=[];for(let i=0;i<po.count;i++)uo.push([po.getX(i)/w+.5,(po.getY(i)/h+.5)*(h/w)/(16/9)+(1-(h/w)/(16/9))/2]);
  const mk=(refl)=>new TH.ShaderMaterial({transparent:true,side:TH.DoubleSide,uniforms:{t:{value:t},z:{value:1},sw:{value:-1},a:{value:1},dim:{value:1},rf:{value:refl?1:0}},vertexShader:'varying vec2 v,q;void main(){v=uv;q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v,q;uniform sampler2D t;uniform float z,sw,a,dim,rf;void main(){vec2 k=(v-.5)/z+.5;vec3 c=texture2D(t,k).rgb*dim;float s=exp(-pow((q.x*.8+q.y*.35-sw)*2.6,2.));c+=s*vec3(.6,.5,.8)*.16;vec2 d=abs(q)-vec2(${(w/2-r).toFixed(3)},${(h/2-r).toFixed(3)});float e=length(max(d,0.))+min(max(d.x,d.y),0.)-${r};c+=smoothstep(-.035,-.012,e)*vec3(.72,.5,1.)*.9;float al=a;if(rf>.5){al*=.32*pow(clamp((-q.y+${(h/2).toFixed(2)})/${h.toFixed(1)}-.45,0.,1.),1.3)*2.;}gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
}`});
  g.setAttribute('uv',new TH.Float32BufferAttribute(uo.flat(),2));const G=new TH.Group,m=new TH.Mesh(g,mk(0)),f=new TH.Mesh(g,mk(1));f.scale.y=-1;f.position.y=-h-.12;const gc=cvs(256,256),gx=gc.getContext('2d'),gg=gx.createRadialGradient(128,128,20,128,128,128);gg.addColorStop(0,'rgba(156,70,255,.85)');gg.addColorStop(1,'rgba(140,40,255,0)');gx.fillStyle=gg;gx.fillRect(0,0,256,256);const hl=new TH.Mesh(new TH.PlaneGeometry(7,9.4),new TH.MeshBasicMaterial({map:tex(gc),transparent:true,depthWrite:false,blending:TH.AdditiveBlending,opacity:.55}));hl.position.z=-.15;G.add(hl,f,m);G.position.set(x,y,z);G.scale.setScalar(k);sc.add(G);L.push({G,m,f,hl,x,y,z,z0:z})}
 const ds=dust(sc,420,[40,12,9],0xba7dff,.055);ds.position.x=12;const at=[19.19,21.95,23.45];
 S.cards=s=>{const a=eio(p(s,21.8,.42)),b=eio(p(s,23.3,.42));const X=8*a+8*b,i=s<22.01?0:s<23.51?1:2;
  L.forEach((o,j)=>{const g=j>>1,t0=at[g]+(j%2)*.16-(g?.1:0),e=ex(p(s,t0,.85));const dir=(j%2?1:-1)*(g==1?-1:1);
   o.G.position.set(o.x+(1-e)*dir*1.4,o.y+(1-e)*(g?0:-2.2)+Math.sin(s*1.3+j)*.05,o.z+(1-e)*-3);o.G.rotation.y=dir*-(j%2?.42:.13)+(1-e)*dir*1.1+Math.sin(s*.9+j)*.03;o.G.rotation.z=Math.sin(s*.7+j*2)*.008;
   const q=s-at[g];for(const m of[o.m,o.f]){const v=m.material.uniforms;v.z.value=1.16-.05*q+(j%2)*.02;v.sw.value=-3+6.5*p(s,at[g]+.45,.95);v.a.value=cl(e*1.5);v.dim.value=j%2?.72:1;}o.hl.material.opacity=.5*e});
  const q=s-at[i];cam.position.set(X+.2-q*.1,.55,11-q*.32);cam.lookAt(X+.13,.0,0);cam.rotation.z+=(i==1?-1:1)*.012;const cs=[new TH.Color(0x4e0b9a),new TH.Color(0x530aa6),new TH.Color(0x5616a0)];u.A.value.copy(cs[0]).lerp(cs[1],a).lerp(cs[2],b);R.render(sc,cam)}}

for(const f of["900 expanded 50px 'Archivo Variable'","700 50px 'Archivo Variable'","italic 900 expanded 50px 'Archivo Variable'"])await document.fonts.load(f);await build();
const wEl=w=>`<span>${w}</span>`;const EL=[];
for(const c of cues){const d=document.createElement('div');if(c.k=='c'){d.className='cap sh';d.style.top=c.y+'px';d.style.fontSize=(c.z||68)+'px';d._w=c.w.map(([w,t],i)=>({w,a:T(t),b:T(c.w[i+1]?c.w[i+1][1]:c.out)}))}
 else{d.className='lk sh'+(c.red?' red':'')+(c.k=='C'?' ctr':'');if(c.k=='C'){d.style.left='0';d.style.width='1080px'}else d.style.left=c.x+'px';d.innerHTML=c.lines.map(([k,...w])=>`<div class="ln ${k}">${w.map(q=>wEl(q[0])).join('')}</div>`).join('');d._s=[...d.querySelectorAll('span')];d._t=c.lines.flatMap(l=>l.slice(1).map(q=>T(q[1])));
  if(c.strike){const b=document.createElement('b');b.style.cssText='position:absolute;height:15px;border-radius:9px;background:#7b00ff;transform-origin:0 50%;z-index:5;transform:rotate(-4deg)';d.append(b);d._k=b}}
 d._c=c;d._a=T(c.k=='c'?c.w[0][1]:Math.min(...c.lines.flatMap(l=>l.slice(1).map(q=>q[1]))));d._b=T(c.out);ui.append(d);EL.push(d)}
for(const d of EL)if(d._s)for(const l of d.querySelectorAll('.ln')){const g=parseFloat(getComputedStyle(l).columnGap)||0,k=[...l.children],cs=getComputedStyle(l),w=k.reduce((a,e)=>a+e.offsetWidth,0)+g*(k.length-1)+parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),mx=d._c.k=='C'?920:Math.min(900,985-d._c.x);if(w>mx){const z=mx/w;l.style.fontSize=parseFloat(getComputedStyle(l).fontSize)*z+'px';l.style.columnGap=g*z+'px'}}
const IC=icons.map(i=>{const d=document.createElement('div');d.className='ic'+(i.ok?'':' no');d.style.left=i.x+'px';d.style.top='1395px';d.innerHTML=`<img src="${ico(i.ic)}"><div class=bd>${i.ok?`<img src="${ico('check-fat')}">`:'<svg width=40 height=40 viewBox="0 0 40 40"><path d="M7 7L33 33M33 7L7 33" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>'}</div>`;ui.append(d);return Object.assign(d,{_i:i})});
const BH=behind.map(b=>{const d=document.createElement('div');d.className='bh';d.style.top=b.y-120+'px';d.textContent=b.text;ui.append(d);return Object.assign(d,{_i:b})});
const btn=document.createElement('div');btn.className='btn';btn.style.top='1270px';btn.innerHTML=`<span>Rejoins la formation</span><img src="${ico('arrow-right')}"><u></u>`;ui.append(btn);
const PC=['tri','q1','q2','q3','q4','v1','v2','v3','v4','v5','pro','a1','a2'];
const mkLogo=async(par)=>{const d=document.createElement('div');d.className='lg';d._p={};for(const n of PC){const i=await img('/assets/lg_'+n+'.png');d._p[n]=i;d.append(i)}par.append(d);return d};
const wh=document.createElement('div');wh.id='wh';ui.prepend(wh);const LG=await mkLogo(wh);const px=[...Array(46)].map(()=>{const b=document.createElement('b');b.style.cssText='position:absolute';wh.prepend(b);return{b,a:rnd()*6.283,r:420+rnd()*900,s:18+rnd()*44,d:rnd()*.22,c:['#7b00ff','#5a00e0','#33008f','#8204fb'][Math.floor(rnd()*4)]}});
const tile=document.createElement('div');tile.className='tile';ui.append(tile);const TL=await mkLogo(tile);
// anime les pièces du logo ; à la fin toutes les transformations valent l'identité
function logo(d,t,tm){const set=(n,e,x,y,s=1,o=cl(e*3))=>{const i=d._p[n],k=1-e;i.style.opacity=o;i.style.transform=k<1e-4&&Math.abs(s-1)<1e-4?'none':`translate(${x*k}px,${y*k}px) scale(${s})`};
 const e0=ex(p(t,tm.i,.6));set('tri',e0,520,0);[['q1',-300,-420],['q2',-620,-40],['q3',-420,160],['q4',-260,520]].forEach(([n,x,y],i)=>set(n,ex(p(t,tm.i+.1+i*.06,.55)),x,y));
 ['v1','v2','v3','v4','v5'].forEach((n,i)=>set(n,ex(p(t,tm.v+i*.03,.4)),0,150));set('pro',ex(p(t,tm.p,.4)),-420,0);['a1','a2'].forEach((n,i)=>set(n,ex(p(t,tm.a+i*.05,.4)),320,0))}
const src=t=>{let f=t*30,o=0;for(const[a,b]of[[38,391],[404,877],[887,1138],[1151,1212]]){const n=b-a+1;if(f<o+n)return(a+f-o)/30;o+=n}return(1213+f-o)/30};
// mode: 'full' (plan 3D + texte) | 'txt' (transparent) | 'behind'
window.sceneAt=f=>{const s=src(f/30)+.0005;const q=scenes.find(x=>s>=x[0]-.001&&s<x[1]-.001);return q?q[2]:null};
window.draw=(f,mode)=>{const t=f/30,s=src(t),sc=window.sceneAt(Math.floor(f+.001));gl.style.display=mode=='full'?'block':'none';if(mode=='full')S[sc](s);
 const show=mode!='behind';for(const d of EL){const on=show&&t>=d._a-.001&&t<d._b-.001;d.style.display=on?'block':'none';if(!on)continue;const c=d._c;const fo=cl((d._b-t)/.07);
  if(d._w){const w=d._w.find(w=>t>=w.a-.001&&t<w.b-.001);if(!w){d.style.display='none';continue}d.textContent=w.w;const e=eo(p(t,w.a,.16));d.style.transform=`translateY(-50%) scale(${lp(.9,1,e)})`;d.style.opacity=lp(.35,1,e)}
  else{const z=1+.025*p(t,d._a,2);d.style.top=c.y+'px';d.style.transform=`translateY(-50%) scale(${z})`;d.style.opacity=fo;d._s.forEach((n,i)=>{const e=eo(p(t,d._t[i]-.03,.3));n.style.opacity=e;n.style.transform=`translateY(${(1-e)*26}px)`;n.style.filter=e<1?`blur(${((1-e)*9).toFixed(1)}px)`:'none'});
   let ii=0;for(const l of d.querySelectorAll('.ln')){l.style.setProperty('--k',eo(p(t,d._t[ii]-.05,.26)));ii+=l.children.length}
   if(d._k){const l=d._s.slice(-2),a=l[0].offsetLeft,b=l[1].offsetLeft+l[1].offsetWidth,y=l[1].parentNode.offsetTop+l[1].offsetTop+l[1].offsetHeight*.63;Object.assign(d._k.style,{left:a-20+'px',top:y+'px',width:b-a+50+'px',transform:`rotate(-4deg) scaleX(${eo(p(t,T(c.strike[0]),.22))})`})}}}
 for(const d of IC){const i=d._i,a=T(i.a),b=T(i.b),on=show&&mode=='txt'&&t>=a&&t<b;d.style.display=on?'flex':'none';if(on){const e=back(p(t,a,.32));let x=i.x;if(i.ok)x=lp(540,i.x,eio(p(t,T(30.85),.35)));else x=700;if(i.ok)x=lp(540,380,eio(p(t,T(30.85),.35)));d.style.left=x+'px';d.style.transform=`scale(${Math.max(0,e)})`;d.style.opacity=cl((b-t)/.08);const k=back(p(t,T(i.mark),.28));d.lastChild.style.transform=`scale(${Math.max(0,p(t,T(i.mark),.28)?k:0)})`}}
 for(const d of BH){const i=d._i,a=T(i.t),b=T(i.out),on=mode=='behind'&&t>=a&&t<b;d.style.display=on?'block':'none';if(on){const e=eo(p(t,a,.4));d.style.opacity=e;d.style.transform=`translateY(${(1-e)*140}px) scale(${1+.03*p(t,a,.8)})`}}
 const W=mode=='full'&&(sc=='brand'||sc=='end');if(W)gl.style.display='none';wh.style.display=W?'block':'none';const en=W&&sc=='end',te=T(40.42);btn.style.display=en?'flex':'none';
 if(W){const t0=en?te:T(26.17),z=1+.03*p(t,t0+.5,1.6);const w=960;Object.assign(LG.style,{left:'60px',top:(en?300:470)+'px',width:w+'px',height:w+'px',transform:`scale(${z})`});logo(LG,t,en?{i:te-.05,v:te+.2,p:te+.36,a:te+.46}:{i:t0-.02,v:T(26.88)-.04,p:T(27.24)-.04,a:T(27.5)-.04});
  for(const q of px){const e=ex(p(t,t0-.05+q.d*.4,.6)),k=1-e,cx=540,cy=(en?300:470)+350;Object.assign(q.b.style,{width:q.s+'px',height:q.s+'px',borderRadius:q.s*.14+'px',background:q.c,left:cx+Math.cos(q.a)*q.r*k*1.1-q.s/2+'px',top:cy+Math.sin(q.a)*q.r*k*1.4-q.s/2+'px',opacity:e>.9?0:1,transform:`scale(${cl(k*1.6)})`})}
  if(en){const e=back(p(t,te+.6,.4));btn.style.opacity=cl(e*2);btn.style.transform=`skewX(-8deg) scale(${lp(.7,1,e)*(1+.012*Math.sin((t-te)*7))})`;btn.lastChild.style.left=lp(-150,950,p(t,te+1.05,.6))+'px'}}
 {const a=T(38.62),b=T(39.36),on=show&&mode=='txt'&&t>=a&&t<b;tile.style.display=on?'block':'none';if(on){const e=back(p(t,a,.3)),w=470;Object.assign(tile.style,{left:'150px',top:'1245px',width:w+'px',height:w*.82+'px',opacity:cl(e*3)*cl((b-t)/.07),transform:`scale(${lp(.6,1,e)})`});Object.assign(TL.style,{left:'0px',top:-w*.055+'px',width:w+'px',height:w+'px'});logo(TL,t,{i:a-1,v:T(38.68)-.06,p:T(38.93)-.06,a:T(39.1)-.06})}}
 return sc};
window.ready=true;
