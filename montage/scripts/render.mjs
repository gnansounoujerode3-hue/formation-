import {open,snap} from './shot.mjs'; import fs from 'fs'
const [k,K]=process.argv.slice(2,4).map(Number); const only=process.argv[4]?process.argv[4].split(',').flatMap(r=>{const[a,b]=r.split('-').map(Number);return Array.from({length:(b||a)-a+1},(_,i)=>a+i)}):null
// motion-blur windows: sub-frame sampling (180° shutter) wherever graphics move fast
const MB=[[90,91],[103,114],[152,159],[267,273],[303,322],[340,343],[401,413],[446,452],[665,667],[706,712],[714,718],[727,731],[733,737],[749,751],[833,836],[879,889],[920,923],[1041,1043],[1106,1112],[1126,1130],[1136,1158]]
const mb=f=>MB.some(([a,b])=>f>=a&&f<=b); const cuts=new Set([90,152,267,340,434,507,550,582,604,626,646,665,706,749,790,833,879,920,946,1041,1106])
fs.mkdirSync('work/out',{recursive:true}); let o=await open(); let L=only||Array.from({length:1190},(_,i)=>i); L=L.filter((f,i)=>only?i%K==k:Math.floor(f/35)%K==k)
const t=Date.now(); let n=0
for(const f of L){ const S=only?10:mb(f)?4:1
  for(let s=0;s<S;s++){const out=`work/out/${String(f).padStart(4,'0')}${S>1?'_'+s:''}.png`; if(!only&&fs.existsSync(out))continue
    for(let tr=0;;tr++)try{fs.writeFileSync(out,await snap(o,f+s*.5/S));break}catch(e){console.log('retry',f,e.message.split('\n')[0]);if(tr>2)throw e;try{await o.b.close()}catch{};o=await open()}}
  if(++n%25==0)console.log(k,n+'/'+L.length,((Date.now()-t)/n|0)+'ms/f') }
console.log('DONE',k); await Promise.race([o.b.close().catch(()=>{}),new Promise(r=>setTimeout(r,5000))]); process.exit(0)   // a crashed browser must not keep the process alive
