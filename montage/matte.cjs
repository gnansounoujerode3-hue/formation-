const tf=require('@tensorflow/tfjs');const w=require('@tensorflow/tfjs-backend-wasm');const fs=require('fs');const {execFileSync}=require('child_process');
(async()=>{w.setWasmPaths(__dirname+'/../node_modules/@tensorflow/tfjs-backend-wasm/dist/');await tf.setBackend('wasm');
const d=__dirname+'/package/dist/model/';const mj=JSON.parse(fs.readFileSync(d+'model.json'));const b=fs.readFileSync(d+'group1-shard1of1.bin');
const m=await tf.loadGraphModel(tf.io.fromMemory({modelTopology:mj.modelTopology,weightSpecs:mj.weightsManifest[0].weights,weightData:b.buffer.slice(b.byteOffset,b.byteOffset+b.length),userDefinedMetadata:mj.userDefinedMetadata,signature:mj.signature}));
const W=540,H=960;const out=__dirname+'/../work/matte';fs.mkdirSync(out,{recursive:true});
for(const s of process.argv.slice(2)){const[a,z]=s.split('-').map(Number);
const raw=execFileSync(__dirname+'/../bin/ffmpeg',['-v','error','-i',__dirname+'/../work/raw.mp4','-vf',`select='between(n,${a},${z})',scale=${W}:${H}`,'-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e9});
let r=[0,0,0,0].map(()=>tf.tensor(0));const n=raw.length/(W*H*3);
const f=k=>tf.tidy(()=>tf.tensor(new Uint8Array(raw.subarray(k*W*H*3,(k+1)*W*H*3)),[1,H,W,3],'int32').toFloat().div(255));
for(let k=-4;k<n;k++){const src=f(Math.max(k,0));const ds=tf.tensor(0.4);
const o=await m.executeAsync({src,r1i:r[0],r2i:r[1],r3i:r[2],r4i:r[3],downsample_ratio:ds},['fgr','pha','r1o','r2o','r3o','r4o']);
if(k>=0){const p=await o[1].data();const u=Buffer.alloc(W*H);for(let i=0;i<u.length;i++)u[i]=p[i]*255;fs.writeFileSync(`${out}/${String(a+k).padStart(4,'0')}.raw`,u)}
r.forEach(t=>t.dispose());o[0].dispose();o[1].dispose();src.dispose();ds.dispose();r=o.slice(2)}
r.forEach(t=>t.dispose());console.log('done',s,n)}})()
