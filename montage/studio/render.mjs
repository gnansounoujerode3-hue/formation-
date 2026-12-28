import {launch} from '../br.mjs';import http from 'http';import fs from 'fs';import path from 'path';
const root='/home/user/tools',mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.woff':'font/woff'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');await new Promise(r=>srv.on('listening',r));
const b=await launch(),p=await b.newPage();p.on('console',m=>/404|favicon/.test(m.text())||console.log('[page]',m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.message));
await p.setViewport({width:1080,height:1920});await p.goto(`http://127.0.0.1:${srv.address().port}/studio/index.html`);await p.waitForFunction('window.ready===true',{timeout:120000});
const out=root+'/work/ov';fs.mkdirSync(out,{recursive:true});
const a=process.argv.slice(2);let list=[];for(const s of a){if(s.includes('-')){const[x,y]=s.split('-').map(Number);for(let i=x;i<=y;i++)list.push(i)}else list.push(+s)}
const pr=process.env.SHARD?.split('/').map(Number);if(pr)list=list.filter(f=>f%pr[1]==pr[0]);
// flou de mouvement : sous-images sur les plans 3D rapides
const fast=f=>{const s=globalThis.src(f);return (s>=11.7&&s<12.6)||(s>=21.75&&s<22.3)||(s>=23.25&&s<23.8)||(s>=19.19&&s<19.7)||(s>=6.6&&s<7.0)||(s>=9.85&&s<10.6)||(s>=26.17&&s<26.8)||(s>=34.5&&s<34.84)||(s>=40.42&&s<40.95)};
globalThis.src=f=>{let o=0;for(const[a,b]of[[38,391],[404,877],[887,1138],[1151,1212]]){const n=b-a+1;if(f<o+n)return(a+f-o)/30;o+=n}return(1213+f-o)/30};
const t0=Date.now();let n=0;
for(const f of list){const id=String(f).padStart(4,'0');const sc=await p.evaluate(f=>sceneAt(f),f);
 if(sc){const k=fast(f)&&!process.env.PREVIEW?8:1;for(let i=0;i<k;i++){await p.evaluate((f)=>{draw(f,'full')},f+i*.6/k);await p.screenshot({path:`${out}/${id}_f${i}.jpg`,type:'jpeg',quality:96})}}
 else{await p.evaluate(f=>{draw(f,'txt')},f);await p.screenshot({path:`${out}/${id}_t.png`,omitBackground:true,optimizeForSpeed:true});const s=src(f);if(s>=18.53&&s<19.19){await p.evaluate(f=>{draw(f,'behind')},f);await p.screenshot({path:`${out}/${id}_b.png`,omitBackground:true})}}
 n++}
console.log(n,'frames',((Date.now()-t0)/n).toFixed(0),'ms/f');await b.close();srv.close();
