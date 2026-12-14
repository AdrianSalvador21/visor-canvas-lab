const {W,H,N,b}=require('./lib.cjs');const fs=require('fs');
// node drawseg.cjs frame segs.json out.ppm [nodes.json]
const f=+process.argv[2];const segs=JSON.parse(fs.readFileSync(process.argv[3]));
const img=Buffer.alloc(N*3);for(let p=0;p<N*3;p++){const c=p%3;let v=b[f*N*3+p];v=c==2?(v-30)*1.5+30:v*1.6;img[p]=Math.max(0,Math.min(255,v))}
const put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const p=(y*W+x)*3;img[p]=c[0];img[p+1]=c[1];img[p+2]=c[2]};
let k=0;for(const s of segs){const c=[[0,255,255],[0,255,0],[255,0,255],[80,160,255]][k++%4];const L=Math.hypot(s.x1-s.x0,s.y1-s.y0);for(let t=0;t<=L;t+=0.5)put(s.x0+(s.x1-s.x0)*t/L,s.y0+(s.y1-s.y0)*t/L,c)}
if(process.argv[5]){for(const n of JSON.parse(fs.readFileSync(process.argv[5]))){for(let a=0;a<40;a++)put(n[0]+5*Math.cos(a/40*6.28),n[1]+5*Math.sin(a/40*6.28),[255,255,255])}}
fs.writeFileSync(process.argv[4],Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),img]));
