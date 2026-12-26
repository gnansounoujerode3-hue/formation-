import * as TH from 'three';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {T,src,END,cues,scenes,sealWin as SEAL,cinemaWin as CIN,hudWin as HUD,lineWin as LINE,dimWin as DIM,planesWin as PLN,lockup as LK,lockOut as LO} from './timeline.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,a,d)=>cl((t-a)/d),eo=x=>1-Math.pow(1-x,4),eio=x=>x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2,ex=x=>x>=1?1:1-2**(-10*x),lp=(a,b,x)=>a+(b-a)*x;
const back=x=>1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const ico=n=>`/node_modules/@phosphor-icons/core/assets/fill/${n}-fill.svg`;
const img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
const svg=async n=>{let s=await(await fetch(ico(n))).text();s=s.replace('<svg ','<svg width="512" height="512" fill="#fff" ').replace('fill="currentColor"','');const i=await img('data:image/svg+xml;base64,'+btoa(s));await i.decode();const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,512,512);x.getImageData(0,0,1,1);return c};
const ui=document.getElementById('ui'),gl=document.getElementById('gl');
const R=new TH.WebGLRenderer({canvas:gl,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(1080,1920,false);R.toneMapping=TH.ACESFilmicToneMapping;R.shadowMap.enabled=true;
const env=new TH.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const S={};const bgMat=(a)=>new TH.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{A:{value:new TH.Color(a)},c:{value:new TH.Vector2(.5,.5)},g:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`varying vec2 v;uniform vec3 A;uniform vec2 c;uniform float g;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec2 d=(v-c)*vec2(1.,1.25);float r=exp(-dot(d,d)*4.6);vec3 B=pow(A,vec3(1./2.2))*.8;vec3 k=B*r*g+B*.05;gl_FragColor=vec4(k+(h(v*991.)-.5)/200.,1.);}`});
const mkBg=(sc,a)=>{const m=new TH.Mesh(new TH.PlaneGeometry(2,2),bgMat(a));m.frustumCulled=false;m.renderOrder=-10;sc.add(m);return m.material.uniforms};
const tex=c=>{const t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace;t.anisotropy=8;return t};
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function dust(sc,n,box,col=0xa78bfa,sz=.03){const g=new TH.BufferGeometry,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(rnd()-.5)*box[0];a[i*3+1]=(rnd()-.5)*box[1];a[i*3+2]=(rnd()-.5)*box[2]}g.setAttribute('position',new TH.BufferAttribute(a,3));
 const c=cvs(64,64),x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');x.fillStyle=q;x.fillRect(0,0,64,64);
 const m=new TH.Points(g,new TH.PointsMaterial({size:sz,map:tex(c),transparent:true,opacity:.55,depthWrite:false,color:col,blending:TH.AdditiveBlending}));sc.add(m);return m}


const INK='#150126',CR='#ffffff',AM='#8b5cf6';
const FT=(z,w=800)=>`${w} ${z}px "Archivo Variable"`,SF=z=>`italic 900 ${z}px "Archivo Variable"`;
const sol=(x,a,b,c,d)=>{const g=x.createLinearGradient(a,b,c,d);g.addColorStop(0,'#ddd0ff');g.addColorStop(.55,'#8b5cf6');g.addColorStop(1,'#5b21b6');return g};
const slab=(w,h,d,t,side,r=.09)=>{const g=new RoundedBoxGeometry(w,h,d,5,r),o=g.attributes.position,u=g.attributes.uv;for(let k=0;k<o.count;k++)u.setXY(k,o.getX(k)/w+.5,o.getY(k)/h+.5);const f=new TH.MeshBasicMaterial({map:t,toneMapped:false});return new TH.Mesh(g,[side,side,side,side,f,side])};
const halo=(w,h,o=.5)=>{const gc=cvs(256,256),gx=gc.getContext('2d'),gg=gx.createRadialGradient(128,128,10,128,128,128);gg.addColorStop(0,'rgba(167,139,250,.9)');gg.addColorStop(1,'rgba(109,40,217,0)');gx.fillStyle=gg;gx.fillRect(0,0,256,256);const m=new TH.Mesh(new TH.PlaneGeometry(w,h),new TH.MeshBasicMaterial({map:tex(gc),transparent:true,depthWrite:false,blending:TH.AdditiveBlending,opacity:o}));m.position.z=-.5;return m};
const tint=(i,c,z=512)=>{const q=cvs(z,z),y=q.getContext('2d',{willReadFrequently:true});y.drawImage(i,0,0,z,z);y.globalCompositeOperation='source-in';y.fillStyle=c;y.fillRect(0,0,z,z);return q};
const lights=(sc,a=80)=>{const L=new TH.PointLight(0xe9d5ff,a,40);L.position.set(-4,6,7);const M=new TH.PointLight(0x8b5cf6,a*.7,30);M.position.set(6,-3,4);sc.add(L,M)};
// vidéos dans les textures
const CL={};const clipTex=n=>{if(CL[n])return CL[n].t;const c=cvs(720,1200),t=tex(c);CL[n]={c,x:c.getContext('2d'),t,k:-1};return t};
async function feed(n,k,mx){k=Math.max(0,Math.min(mx,k));const o=CL[n];if(o.k==k)return;const i=await img(`/assets/clips/${n}/${String(k).padStart(3,'0')}.jpg`);o.x.drawImage(i,81,-230,648,1152);o.t.needsUpdate=true;o.k=k}
function vcard(n,w,h,r=.2,refl=true){const sh=new TH.Shape;sh.moveTo(-w/2+r,-h/2);sh.lineTo(w/2-r,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);sh.lineTo(w/2,h/2-r);sh.quadraticCurveTo(w/2,h/2,w/2-r,h/2);sh.lineTo(-w/2+r,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);sh.lineTo(-w/2,-h/2+r);sh.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
 const g=new TH.ShapeGeometry(sh,16),o=g.attributes.position,uo=[],as=(h/w)/(5/3);for(let i=0;i<o.count;i++){const u=o.getX(i)/w+.5,v=o.getY(i)/h+.5;uo.push(as<=1?[u,1-(1-v)*as]:[.5+(u-.5)/as,v])}g.setAttribute('uv',new TH.Float32BufferAttribute(uo.flat(),2));
 const mk=rf=>new TH.ShaderMaterial({transparent:true,side:TH.DoubleSide,uniforms:{t:{value:clipTex(n)},z:{value:1},sw:{value:-9},a:{value:1},dim:{value:1},rf:{value:rf}},vertexShader:'varying vec2 v,q;void main(){v=uv;q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v,q;uniform sampler2D t;uniform float z,sw,a,dim,rf;void main(){vec2 k=(v-vec2(.5,.7))/z+vec2(.5,.7);vec3 c=texture2D(t,k).rgb*dim;${refl?`c*=mix(vec3(.12,.07,.04),vec3(1.),smoothstep(.0,.38,(q.y+${(h/2).toFixed(2)})/${h.toFixed(2)}));`:''}float s=exp(-pow((q.x*.8+q.y*.35-sw)*2.6,2.));c+=s*vec3(.8,.6,.4)*.18;vec2 d=abs(q)-vec2(${(w/2-r).toFixed(3)},${(h/2-r).toFixed(3)});float e=length(max(d,0.))+min(max(d.x,d.y),0.)-${r.toFixed(3)};c+=smoothstep(-.03,-.012,e)*vec3(1.,.82,.5)*.8;float al=a;if(rf>.5){al*=.32*pow(clamp((-q.y+${(h/2).toFixed(2)})/${h.toFixed(1)}-.45,0.,1.),1.3)*2.;}gl_FragColor=vec4(c,al);\n#include <colorspace_fragment>\n}`});
 const G=new TH.Group,M=[new TH.Mesh(g,mk(0))];if(refl){const f=new TH.Mesh(g,mk(1));f.scale.y=-1;f.position.y=-h-.12;M.push(f)}G.add(halo(w*2.1,h*1.7,.42),...M);G._m=M;return G}

/* 1. PROFIL : « est-ce que tes vidéos reflètent ton niveau ? » */
async function profil(){const sc=new TH.Scene;sc.environment=env;sc.environmentIntensity=.5;const u=mkBg(sc,0x24054a);u.c.value.set(.5,.6);const cam=new TH.PerspectiveCamera(32,1080/1920,.1,100);lights(sc,70);const G=new TH.Group;sc.add(G);
 const metal=new TH.MeshPhysicalMaterial({color:0x1d0b36,metalness:.85,roughness:.3,clearcoat:.5});
 const W2=720,H2=980,c=cvs(W2,H2),x=c.getContext('2d'),t=tex(c);const card=slab(3.3,4.5,.14,t,metal,.07);G.add(card,halo(5.6,6.6,.45));
 clipTex('d4');const I={};for(const n of['heart','chat-circle','paper-plane-tilt','bookmark-simple','dots-three-outline'])I[n]=await svg(n);
 const draw=s=>{x.fillStyle='#170233';x.fillRect(0,0,W2,H2);
  const gr=x.createLinearGradient(0,0,90,90);gr.addColorStop(0,'#ddd0ff');gr.addColorStop(1,'#7b00ff');x.fillStyle=gr;x.beginPath();x.arc(76,66,46,0,7);x.fill();
  x.fillStyle='#170233';x.font=FT(54,850);x.textAlign='center';x.fillText('Toi',76,86);x.textAlign='left';
  x.fillStyle='#ffffff';x.fillRect(144,44,320,27);x.fillStyle='#9a8bc7';x.fillRect(144,84,205,18);
  x.drawImage(tint(I['dots-three-outline'],'#b79cff',90),652,42,50,50);
  x.save();x.beginPath();x.roundRect(28,132,664,600,18);x.clip();x.drawImage(CL.d4.c,0,150,720,650,28,132,664,600);
  if(s>4.9){x.fillStyle=`rgba(20,2,40,${.10+.14*eo(p(s,7.08,.5))})`;x.fillRect(28,132,664,600)}
  x.restore();x.strokeStyle='#7b00ff55';x.lineWidth=3;x.beginPath();x.roundRect(28,132,664,600,18);x.stroke();
  const iy=762;[['heart','#a78bfa'],['chat-circle','#ffffff'],['paper-plane-tilt','#ffffff']].forEach(([n,col],k)=>x.drawImage(tint(I[n],col,90),36+k*92,iy,58,58));
  x.drawImage(tint(I['bookmark-simple'],'#ffffff',90),626,iy,58,58);
  x.fillStyle='#ffffff';x.fillRect(36,848,470,24);x.fillStyle='#9a8bc7';x.fillRect(36,886,300,20);
  const qa=eo(p(s,6.9,.4));
  if(qa>0){x.globalAlpha=qa;x.fillStyle='#8b5cf6';x.beginPath();x.arc(618,250,62,0,7);x.fill();x.strokeStyle='#170233';x.lineWidth=5;x.stroke();x.fillStyle='#170233';x.font=SF(104);x.textAlign='center';x.fillText('?',618,292);x.textAlign='left';x.globalAlpha=1}
  t.needsUpdate=true};
 S.profil=s=>{draw(s);const q=s-1.2,e=back(p(s,1.2,.55));G.scale.setScalar(Math.max(.001,e));G.position.set(0,.55,0);const db=eo(p(s,4.96,.6))*.07;G.rotation.set(.06,(1-cl(e))*-1.2+Math.sin(s*.7)*.07,.035+db);cam.position.set(0,.15,14.6-q*.45);cam.lookAt(0,.1,0);R.render(sc,cam)}}

/* 2. LA TOUR : « le montage, les effets... encore plus de temps » */
async function tour(){const sc=new TH.Scene;sc.environment=env;sc.environmentIntensity=.45;const u=mkBg(sc,0x1c0438);u.c.value.set(.5,.62);const cam=new TH.PerspectiveCamera(34,1080/1920,.1,100);lights(sc,55);
 const side=new TH.MeshStandardMaterial({color:0x20063d,metalness:.35,roughness:.45});
 const btex=(word,sub)=>{const c=cvs(640,320),x=c.getContext('2d');x.fillStyle='#1a0530';x.fillRect(0,0,640,320);
  x.fillStyle='#5b21b6';for(let i=0;i<16;i++){x.fillRect(20+i*38,14,20,30);x.fillRect(20+i*38,276,20,30)}
  x.strokeStyle='#7b00ff';x.lineWidth=5;x.strokeRect(12,12,616,296);
  let fz=76;x.font=FT(fz,850);while(x.measureText(word).width>560&&fz>30){fz-=4;x.font=FT(fz,850)}
  x.fillStyle='#ffffff';x.textAlign='center';x.fillText(word,320,172);x.font=FT(36,600);x.fillStyle='#b79cff';x.fillText(sub,320,232);x.textAlign='left';return tex(c)};
 const fl=new TH.Mesh(new TH.PlaneGeometry(34,34),new TH.MeshStandardMaterial({color:0x180330,roughness:.9}));fl.rotation.x=-Math.PI/2;fl.position.y=-2.1;sc.add(fl);
 const ao=(()=>{const c=cvs(256,256),x=c.getContext('2d'),g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256);const m=new TH.Mesh(new TH.PlaneGeometry(3.6,1.7),new TH.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(1.38,-2.08,0);sc.add(m);const m2=m.clone();m2.position.x=-1.62;sc.add(m2)})();
 const left=slab(1.78,.9,1.25,btex('ENREGISTRER','face caméra'),side,.05);left.position.set(-1.62,-1.05,0);left.rotation.y=.28;sc.add(left);
 const mots=[['MONTAGE','le montage',10.64],['EFFETS','les effets',11.66],['ILLUSTRATIONS','les illustrations',12.36],['PRENNENT','te prennent',13.1],['ENCORE PLUS','encore plus',13.62],['DE TEMPS','de temps',14.0]];
 const boxes=mots.map(([w,sub],i)=>{const b=slab(1.82-i*.04,.9,1.25,btex(w,sub),side,.05);b.position.set(1.38,-1.05+i*.93,(i%2?.16:-.16));b.rotation.y=(i%2?-.14:.14);sc.add(b);return b});
 const ds=dust(sc,120,[14,12,8],0xa78bfa,.05);
 S.tour=s=>{const q=s-10.32;left.scale.setScalar(Math.max(.001,back(p(s,10.32,.45))));
  boxes.forEach((b,i)=>{const e=back(p(s,mots[i][2],.42));b.scale.setScalar(Math.max(.001,e));b.rotation.z=Math.sin(i*7.3)*.015*e+(i==5?eo(p(s,14.08,.55))*.22:0);b.position.x=1.38+(i==5?eo(p(s,14.08,.55))*.34:0)});
  sc.rotation.y=-.1+.12*ex(p(s,10.32,1.2));cam.position.set(0,.35,16.9-q*.55);cam.lookAt(0,.05,0);ds.position.y=q*.25;R.render(sc,cam)}}

/* 3. LE PORTAIL : « nous laisser nous occuper de toute la transformation » */
async function portail(){const sc=new TH.Scene;sc.environment=env;sc.environmentIntensity=.6;const u=mkBg(sc,0x24054a);u.c.value.set(.5,.6);const cam=new TH.PerspectiveCamera(32,1080/1920,.1,100);lights(sc,80);const G=new TH.Group;sc.add(G);
 const gold=new TH.MeshPhysicalMaterial({color:0x8b5cf6,emissive:0x2a0a5e,metalness:.5,roughness:.3,clearcoat:.6});
 const ring=new TH.Mesh(new TH.TorusGeometry(1.52,.095,20,90),gold);ring.position.set(0,.2,0);G.add(ring,halo(7.5,8,.55));
 const c=cvs(512,512),x=c.getContext('2d');
 const rg=x.createRadialGradient(256,256,10,256,256,256);rg.addColorStop(0,'rgba(76,29,149,.85)');rg.addColorStop(.45,'rgba(59,7,100,.6)');rg.addColorStop(.8,'rgba(35,5,70,.38)');rg.addColorStop(1,'rgba(25,2,45,0)');x.fillStyle=rg;x.fillRect(0,0,512,512);
 x.shadowColor='#a78bfa';x.shadowBlur=10;
 for(let a=0;a<3;a++){x.strokeStyle=a?'#8b5cf6':'#ddd0ff';x.lineWidth=6-a*1.4;x.globalAlpha=.55-a*.15;x.beginPath();for(let t=0;t<=Math.PI*5;t+=.06){const r=9+t*15.5+Math.sin(t*2.3+a*2.1)*6,px=256+Math.cos(t+a*2.1)*r,py=256+Math.sin(t+a*2.1)*r;if(t)x.lineTo(px,py);else x.moveTo(px,py)}x.stroke()}
 x.shadowBlur=0;x.globalAlpha=1;const disc=new TH.Mesh(new TH.CircleGeometry(1.44,56),new TH.MeshBasicMaterial({map:tex(c),transparent:true}));disc.position.set(0,.2,-.06);G.add(disc);
 const dark=new TH.MeshStandardMaterial({color:0x20063d,metalness:.4,roughness:.5});
 clipTex('br');clipTex('d1');
 const ent=slab(1.25,2.05,.1,CL.br.t,dark,.05);G.add(ent);
 const exi=slab(1.5,2.45,.1,CL.d1.t,gold,.05);G.add(exi);
 const ds=dust(sc,180,[11,13,7],0xa78bfa,.055);
 S.portail=s=>{const q=s-19.46,pIn=eo(p(s,19.5,.85));ent.visible=s<20.42;ent.position.set(lp(-1.75,0,pIn),.35-pIn*.15,1.1-pIn*1.5);ent.scale.setScalar(1-pIn*.82);ent.rotation.set(0,lp(-.55,0,pIn),-.06);
  const pOut=eo(p(s,20.5,.95));exi.visible=s>20.45;exi.position.set(lp(0,1.15,pOut),.2+pOut*.18,lp(-.3,3.1,pOut));exi.scale.setScalar(lp(.16,1.18,pOut));exi.rotation.set(0,lp(.45,.08,pOut),.05);
  const fh=s>20.38?Math.exp(-(s-20.38)*5.5):0;G.children.forEach(o=>{if(o.material&&o.material.blending===TH.AdditiveBlending){o.material.opacity=.42+fh*.3;o.scale.setScalar(1+fh*.22)}});
  ring.scale.setScalar(1+.02*Math.sin(s*2)+.07*Math.exp(-Math.max(0,s-21.72)*4)*(s>21.72));disc.rotation.z=-s*1.3;
  cam.position.set(0,.15,13.2-q*.5);cam.lookAt(0,.15,0);ds.position.y=q*.3;R.render(sc,cam)}}
window.prep=async f=>{const s=src(f/30)+.0005,sc=window.sceneAt(f),k=a=>Math.floor((s-a)*30);if(sc=='profil')await feed('d4',k(1.2),74);else if(sc=='portail'){await feed('br',k(19.46),99);await feed('d1',k(19.46),74)}else if(sc=='end'){const j=k(45.4),n=Math.min(47,Math.round(j*.62)),i=await img(`/assets/clips/fin/${String(n).padStart(3,'0')}.png`),x=en.querySelector('canvas').getContext('2d');x.clearRect(0,0,810,1440);x.drawImage(i,0,0)}};
for(const f of['800 50px "Archivo Variable"','900 50px "Archivo Variable"','italic 900 50px "Archivo Variable"'])await document.fonts.load(f,'éàç’');
await profil();await tour();await portail();S.end=()=>{};

/* ---------- TEXTE ---------- */
const EL=[];
for(const c of cues){const d=document.createElement('div');if(c.k=='c'){d.className='cap sh';d.style.top=c.y+'px';d._w=c.w.map(([w,t],i)=>({w,a:T(t),b:T(c.w[i+1]?c.w[i+1][1]:c.out)}))}
 else{d.className='lk sh';d.style.left=c.x+'px';d.innerHTML=c.lines.map(([k,...w])=>`<div class="ln ${k}">${w.map(q=>`<span>${q[0]}</span>`).join('')}</div>`).join('');d._s=[...d.querySelectorAll('span')];d._t=c.lines.flatMap(l=>l.slice(1).map(q=>T(q[1])))}
 d._c=c;d._a=T(c.k=='c'?c.w[0][1]:Math.min(...c.lines.flatMap(l=>l.slice(1).map(q=>q[1]))));d._b=T(c.out);ui.append(d);EL.push(d)}
for(const d of EL)if(d._s)for(const l of d.querySelectorAll('.ln')){const w=l.offsetWidth,mx=1010-d._c.x;if(w>mx)l.style.fontSize=parseFloat(getComputedStyle(l).fontSize)*mx/w+'px'}
const add=(c,h='')=>{const d=document.createElement('div');d.className=c;d.innerHTML=h;ui.append(d);return d};
const seal=add('seal',`<div class="seal-ring"><img src="/assets/lg_tri.png"></div><span>PREMIUM</span>`);
const cbt=add('cbar t','<i></i>'),cbb=add('cbar b','<i></i>');
const hud=add('hud','<i></i><i></i><i></i><i></i><b class="scan"></b><b class="hdot" style="left:-7px;top:-7px"></b><b class="hdot" style="right:-7px;top:-7px"></b><b class="hdot" style="left:-7px;bottom:-7px"></b><b class="hdot" style="right:-7px;bottom:-7px"></b><span class="hlab" style="left:-6px;top:-46px">TRACKING</span><span class="hlab" style="right:-6px;bottom:-46px">FX ●</span>');
hud.style.left='220px';hud.style.top='290px';
const LA=[['<circle cx="50" cy="50" r="38"/><path d="M42 33 L69 50 L42 67 Z"/>',165,655],['<rect x="16" y="34" width="68" height="46" rx="9"/><circle cx="50" cy="57" r="13"/><path d="M38 34 L44 24 L56 24 L62 34"/>',855,595],['<path d="M16 76 L38 52 L54 62 L84 28"/><path d="M68 26 L84 28 L82 45"/>',145,1035],['<path d="M50 10 C54 38 62 46 90 50 C62 54 54 62 50 90 C46 62 38 54 10 50 C38 46 46 38 50 10 Z"/><circle cx="78" cy="22" r="4"/>',860,1015],['<path d="M50 85 C19 62 15 39 30 27 C41 18 50 26 50 37 C50 26 59 18 70 27 C85 39 81 62 50 85 Z"/>',452,250]];
const las=LA.map(([p,l,t])=>{const d=add('la',`<svg viewBox="0 0 100 100" fill="none" stroke="#c4b5fd" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`);d.style.left=l+'px';d.style.top=t+'px';return d});
const pf=add('pframe');
const lks=LK.flatMap(([t,n],i)=>{if(i!=2)return[];const d=add('lkup',n+`<img src="${ico('fingerprint')}">`);d.style.top='1600px';d._t=T(t);return[d]});
let psd=42;const prnd=()=>{psd=(psd*16807)%2147483647;return psd/2147483647};
const planes=Array.from({length:14},()=>{const d=add('pln',`<img src="${ico('paper-plane-tilt')}">`);return{d,x0:60+prnd()*920,dur:1.7+prnd()*1.3,ph:prnd(),sz:.55+prnd()*.65,rot:-26+prnd()*36,dr:(prnd()-.5)*230}});
const drings=[0,1,2].map(i=>add('dring'));

const PC=['tri','q1','q2','q3','q4','v1','v2','v3','v4','v5','pro','a1','a2'];
const mkLogo=async par=>{const d=document.createElement('div');d.className='lg';d._p={};for(const n of PC){const i=await img('/assets/lg_'+n+'.png');d._p[n]=i;d.append(i)}par.append(d);return d};
const wh=document.createElement('div');wh.id='wh';ui.prepend(wh);const LG=await mkLogo(wh);
let rsd=99;const rrnd=()=>{rsd=(rsd*16807)%2147483647;return rsd/2147483647};
const px=[...Array(46)].map(()=>{const b=document.createElement('b');b.style.cssText='position:absolute';wh.prepend(b);return{b,a:rrnd()*6.283,r:420+rrnd()*900,s:18+rrnd()*44,d:rrnd()*.22,c:['#7b00ff','#5a00e0','#33008f','#8204fb'][Math.floor(rrnd()*4)]}});
function logoA(d,t,tm){const set=(n,e,x,y,s2=1,o=cl(e*3))=>{const i=d._p[n],k=1-e;i.style.opacity=o;i.style.transform=k<1e-4&&Math.abs(s2-1)<1e-4?'none':`translate(${x*k}px,${y*k}px) scale(${s2})`};
 const e0=ex(p(t,tm.i,.6));set('tri',e0,520,0);[['q1',-300,-420],['q2',-620,-40],['q3',-420,160],['q4',-260,520]].forEach(([n,x,y],i)=>set(n,ex(p(t,tm.i+.1+i*.06,.55)),x,y));
 ['v1','v2','v3','v4','v5'].forEach((n,i)=>set(n,ex(p(t,tm.v+i*.03,.4)),0,150));set('pro',ex(p(t,tm.p,.4)),-420,0);['a1','a2'].forEach((n,i)=>set(n,ex(p(t,tm.a+i*.05,.4)),320,0))}

const en=add('en',`<div class=r></div><canvas width=810 height=1440></canvas><h1><span>Envoie-nous</span></h1><h1><span>tes vidéos</span></h1><h2><span>brutes.</span></h2><div class=nl>une toute nouvelle dimension</div><div class=bt><span>On s’occupe du reste</span><img src="${ico('paper-plane-tilt')}"><u></u></div>`);
const volet=s=>1080*(.5*eio(p(s,23.35,.45))+.5*eio(p(s,24.6,.5)));
window.sceneAt=f=>{const s=src(f/30)+.0005;const q=scenes.find(x=>s>=x[0]-.001&&s<x[1]-.001);return q?q[2]:null};
window.draw=(f,mode)=>{const t=f/30,s=src(t),sc=window.sceneAt(Math.floor(f+.001)),E=mode=='full'&&sc=='end';gl.style.display=mode=='full'&&!E?'block':'none';if(mode=='full'){const q=scenes.find(x=>x[2]==sc);S[sc](q[0]+t-T(q[0]))}
 const show=mode!='behind',tx=mode=='txt',vis=(d,on,k='block')=>(d.style.display=on?k:'none',on);
 for(const d of EL){if(!vis(d,show&&!(s>=42.62&&s<45.36)&&t>=d._a-.001&&t<d._b-.001))continue;const c=d._c,fo=cl((d._b-t)/.07);
  if(d._w){const w=d._w.find(w=>t>=w.a-.001&&t<w.b-.001);if(!w){d.style.display='none';continue}d.textContent=w.w;const e=eo(p(t,w.a,.16));d.style.transform=`translateY(-50%) scale(${lp(.92,1,e)})`;d.style.opacity=lp(.35,1,e)}
  else{d.style.top=c.y+'px';d.style.transform=`translateY(-50%) scale(${1+.025*p(t,d._a,2)})`;d.style.opacity=fo;d._s.forEach((n,i)=>{const e=eo(p(t,d._t[i]-.03,.32)),sf=/^[sS]$/.test(n.parentNode.classList[1]);n.style.opacity=e;n.style.transform=`translateY(${(1-e)*(sf?46:26)}px) rotate(${sf?(1-e)*5:0}deg)`;n.style.filter=e<1?`blur(${((1-e)*8).toFixed(1)}px)`:'none'});let ii=0;for(const l of d.querySelectorAll('.ln')){const n=l.children.length;l.style.setProperty('--k',eo(p(t,d._t[ii+n-1]+.02,.34)));ii+=n}}}
 {const a=SEAL[0],b=SEAL[1];if(vis(seal,tx&&s>=a-.01&&s<b,'block')){const e=back(p(s,a,.34));seal.style.opacity=cl(e*1.6)*(s>b-.25?cl((b-s)/.25):1);seal.style.transform=`rotate(-9deg) scale(${lp(2.3,1,cl(e))})`}}
 {const a=CIN[0],b=CIN[1],e=eo(p(s,a,.45))*(1-eo(p(s,b-.3,.3))),h=Math.round(215*e);cbt.style.height=h+'px';cbb.style.height=h+'px';vis(cbt,tx&&s>=a-.01&&s<b);vis(cbb,tx&&s>=a-.01&&s<b);if(e>0){cbt.firstChild.style.backgroundPositionX=-(s*150%36)+'px';cbb.firstChild.style.backgroundPositionX=-(s*150%36)+'px'}}
 {const a=HUD[0],b=HUD[1];if(vis(hud,tx&&s>=a&&s<b,'block')){const e=eo(p(s,a,.35));hud.style.opacity=e*cl((b-s)/.2);hud.querySelector('.scan').style.top=((((s-a)*.8)%1)+1)%1*100+'%';hud.style.transform=`translateY(${(1-e)*36}px)`}}
 {las.forEach((d,i)=>{const e=eo(p(s,LINE[0]+i*.18,.45));if(vis(d,tx&&s>=LINE[0]&&s<30.3,'block')){d.querySelectorAll('path,rect,circle,polyline').forEach(el=>{el.setAttribute('pathLength','1');el.style.strokeDashoffset=1-e});d.style.opacity=cl(e*2)}})}
 {const a=31.18,b=LO;if(vis(pf,tx&&s>=a&&s<b,'block'))pf.style.opacity=eo(p(s,a,.5))}
 lks.forEach(d=>{if(vis(d,tx&&t>=d._t-.02&&t<T(LO),'block')){const e=eo(p(t,d._t-.02,.4));d.style.opacity=e;d.style.transform=`translateY(${(1-e)*34}px)`}});
 {const a=PLN[0],b=PLN[1];planes.forEach(P=>{if(!vis(P.d,tx&&s>=a&&s<b,'block'))return;const q=(((s-a)/P.dur+P.ph)%1+1)%1;P.d.style.transform=`translate(${P.x0+P.dr*q+Math.sin(q*7+P.ph*20)*36}px,${2080-q*2200}px) rotate(${P.rot+Math.sin(q*5+P.ph*9)*14}deg) scale(${P.sz*(0.45+q*1.15)})`;P.d.style.opacity=Math.sin(Math.PI*Math.min(1,q*1.06))*.95})}
 {const a=DIM[0];drings.forEach((d,i)=>{const q=p(s,a+i*.24,.85);if(vis(d,tx&&q>0&&q<1,'block')){d.style.transform=`translate(-50%,-50%) scale(${1+q*1.5})`;d.style.opacity=(1-q)*.5}})}
 {const Ba=42.62,Bb=45.36,on=tx&&s>=Ba&&s<Bb;wh.style.display=on?'block':'none';wh.style.opacity=on?eo(p(s,Ba,.1))*cl((Bb-s)/.12):1;if(on){const w=960;Object.assign(LG.style,{left:'60px',top:'430px',width:w+'px',height:w+'px'});logoA(LG,s,{i:Ba,v:42.9,p:43.32,a:43.7});
 for(const q of px){const e=ex(p(s,Ba-.05+q.d*.4,.6)),k=1-e,cx=540,cy=430+350;Object.assign(q.b.style,{width:q.s+'px',height:q.s+'px',borderRadius:q.s*.14+'px',background:q.c,left:cx+Math.cos(q.a)*q.r*k*1.1-q.s/2+'px',top:cy+Math.sin(q.a)*q.r*k*1.4-q.s/2+'px',opacity:e>.9?0:1,transform:`scale(${cl(k*1.6)})`})}}}
 if(vis(en,E)){const a=T(END/30),q=en.children,h=[...en.querySelectorAll('h1 span,h2 span')];q[0].style.transform=`scale(${lp(0,1,ex(p(t,a-.03,.75)))*(1+.03*p(t,a,2.6))})`;h.forEach((n,i)=>{const e=ex(p(t,a+.12+i*.11,.6));n.style.transform=`translateY(${(1-e)*115}%) rotate(${(1-e)*4}deg)`});const nl=q[5],mc=q[1],me=ex(p(t,a+.05,.8));mc.style.transform=`translateY(${(1-me)*500}px) scale(${1.16+.02*p(t,a,2.6)})`;const bt=q[6],e=back(p(t,a+.62,.42));bt.style.opacity=cl(e*2);bt.style.transform=`scale(${lp(.7,1,e)*(1+.012*Math.sin((t-a)*7))})`;bt.querySelector('img').style.transform=`translate(${6*Math.sin((t-a)*6)}px,${-6*Math.sin((t-a)*6)}px)`;bt.lastChild.style.left=lp(-160,980,p(t,a+1.2,.6))+'px';const ne=eo(p(t,a+.5,.6));nl.style.opacity=ne;nl.style.transform=`translateY(${(1-ne)*26}px)`}
 return sc};
window.ready=true;
