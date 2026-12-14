const fs=require('fs');const W=1300,H=478,N=W*H;const b=fs.readFileSync('out/rgb.raw');const F=b.length/(N*3);
// fondo: percentil 30 temporal por píxel (submuestreado cada 2 px)
const bg=new Float32Array(N*3);
const vals=new Uint8Array(F);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x;for(let c=0;c<3;c++){for(let f=0;f<F;f++)vals[f]=b[(f*N+p)*3+c];vals.sort();bg[p*3+c]=vals[Math.floor(F*0.3)];}}
fs.writeFileSync('out/bg.f32',Buffer.from(bg.buffer));
// resumen por bloques 100x80
for(let by=0;by<H;by+=80){let row=[];for(let bx=0;bx<W;bx+=100){let s=[0,0,0],n=0;for(let y=by;y<Math.min(H,by+80);y++)for(let x=bx;x<bx+100;x++){const p=y*W+x;for(let c=0;c<3;c++)s[c]+=bg[p*3+c];n++}row.push(s.map(v=>(v/n).toFixed(0)).join(','))}console.log(row.join(' | '))}
