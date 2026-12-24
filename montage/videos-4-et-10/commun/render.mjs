import {open,snap} from './shot.mjs'; import fs from 'fs'
const [k,K]=process.argv.slice(2,4).map(Number); const only=process.argv[4]?process.argv[4].split(',').flatMap(r=>{const[a,b]=r.split('-').map(Number);return Array.from({length:(b||a)-a+1},(_,i)=>a+i)}):null
// work/rendu.json: {total, mb:[[from,to,sub-frames],...]} — sub-frame sampling (180° shutter) wherever graphics move fast
const J=JSON.parse(fs.readFileSync('work/rendu.json')); const mb=f=>(J.mb.find(([a,b])=>f>=a&&f<=b)||[0,0,1])[2]
fs.mkdirSync('work/out',{recursive:true}); let o=await open(); let L=only||Array.from({length:J.total},(_,i)=>i); L=L.filter((f,i)=>only?i%K==k:Math.floor(f/35)%K==k)
const t=Date.now(); let n=0
for(const f of L){ const S=only?10:mb(f)
  for(let s=0;s<S;s++){const out=`work/out/${String(f).padStart(4,'0')}${S>1?'_'+s:''}.png`; if(!only&&fs.existsSync(out))continue
    for(let tr=0;;tr++)try{fs.writeFileSync(out,await snap(o,f+s*.5/S));break}catch(e){console.log('retry',f,e.message.split('\n')[0]);if(tr>2)throw e;try{await o.b.close()}catch{};o=await open()}}
  if(++n%25==0)console.log(k,n+'/'+L.length,((Date.now()-t)/n|0)+'ms/f') }
console.log('DONE',k); await Promise.race([o.b.close().catch(()=>{}),new Promise(r=>setTimeout(r,5000))]); process.exit(0)   // a crashed browser must not keep the process alive
