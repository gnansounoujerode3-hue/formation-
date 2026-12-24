// 3D product mock-ups -> transparent turntable PNGs, one per degree, in assets/prod/<name>/
import {launch} from './browser.mjs';import http from 'http';import fs from 'fs';import path from 'path'
const T={'.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}
const sv=http.createServer((q,r)=>fs.readFile(process.cwd()+q.url,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(q.url)]||''});r.end(d)})).listen(0);await new Promise(z=>sv.on('listening',z))
const b=await launch(),p=await b.newPage({viewport:{width:1000,height:1000}});p.on('pageerror',e=>console.log(e.message));await p.goto(`http://127.0.0.1:${sv.address().port}/work/produits.html`);await p.evaluate(()=>window.ready)
const only=process.argv[2]?.split(',').map(Number)
for(const n of['ebook','formation','template','fichiers']){fs.mkdirSync('assets/prod/'+n,{recursive:true});for(const a of only||Array.from({length:81},(_,i)=>i-60)){await p.evaluate(([n,a])=>set(n,a),[n,a]);await p.screenshot({path:`assets/prod/${n}/${a+60}.png`,omitBackground:true})}}
await b.close();process.exit(0)
