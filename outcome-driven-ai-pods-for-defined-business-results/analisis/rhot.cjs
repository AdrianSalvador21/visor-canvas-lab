const fs=require("fs");const W=1302,H=478,F=W*H*3;const all=fs.readFileSync("out/all.rgb");const N=all.length/F;
const cx=650.5,cy=238.5,S3=Math.sqrt(3);const RB=760;
const rho=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=Math.abs(x-cx),dy=Math.abs(y-cy);rho[y*W+x]=Math.max(2*dy/S3,dx+dy/S3)}
const out=Buffer.alloc(RB*N*3);const tab=[];
for(let f=0;f<N;f++){const b=all.subarray(f*F,(f+1)*F);const acc=new Float64Array(RB*3),cnt=new Float64Array(RB);
 for(let i=0;i<W*H;i++){const r=Math.floor(rho[i]);if(r>=RB)continue;acc[r*3]+=b[i*3];acc[r*3+1]+=b[i*3+1];acc[r*3+2]+=b[i*3+2];cnt[r]++}
 const row=[];for(let r=0;r<RB;r++){const o=(f*RB+r)*3;const m=[acc[r*3]/cnt[r],acc[r*3+1]/cnt[r],acc[r*3+2]/cnt[r]];row.push(m);
  out[o]=Math.min(255,Math.max(0,(m[0]-8)*4));out[o+1]=Math.min(255,Math.max(0,(m[1]-10)*4));out[o+2]=Math.min(255,Math.max(0,(m[2]-35)*3))}
 tab.push(row)}
fs.writeFileSync("out/rhot.rgb",out);fs.writeFileSync("out/rhot.json",JSON.stringify(tab.map(r=>r.map(m=>m.map(v=>+v.toFixed(1))))));
