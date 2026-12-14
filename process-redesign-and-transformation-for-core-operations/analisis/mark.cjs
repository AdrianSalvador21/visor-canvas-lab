const {W,H,N,b}=require('./lib.cjs');const fs=require('fs');
// uso: node mark.cjs frame pts.json out.ppm   (pts: [[x,y,color],...] color 0 rojo 1 verde 2 cian)
const f=+process.argv[2];const pts=JSON.parse(fs.readFileSync(process.argv[3]));
const img=Buffer.alloc(N*3);for(let p=0;p<N*3;p++){const c=p%3;let v=b[f*N*3+p];v=c==2?(v-30)*2.5+30:v*3;img[p]=Math.max(0,Math.min(255,v))}
const C=[[255,0,0],[0,255,0],[0,255,255],[255,255,255]];
for(const [x,y,k] of pts){const xi=Math.round(x),yi=Math.round(y);for(let d=-6;d<=6;d++){if(Math.abs(d)<3)continue;for(const [xx,yy] of [[xi+d,yi],[xi,yi+d]]){if(xx<0||yy<0||xx>=W||yy>=H)continue;const p=(yy*W+xx)*3;img[p]=C[k][0];img[p+1]=C[k][1];img[p+2]=C[k][2]}}}
fs.writeFileSync(process.argv[4],Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),img]));
