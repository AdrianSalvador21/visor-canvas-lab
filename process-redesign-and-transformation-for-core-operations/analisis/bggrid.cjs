// Rejilla del fondo (percentil 30 temporal por píxel) promediada en celdas, y error de reconstrucción bilineal
const fs=require('fs');const W=1300,H=478;const bg=new Float32Array(fs.readFileSync(__dirname+'/bg.f32').buffer.slice(0));
const GX=+process.argv[2]||14,GY=+process.argv[3]||6;
const cw=W/GX,ch=H/GY;const G=[];
for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const s=[0,0,0];let n=0;for(let y=Math.floor(j*ch);y<Math.floor((j+1)*ch);y++)for(let x=Math.floor(i*cw);x<Math.floor((i+1)*cw);x++){for(let c=0;c<3;c++)s[c]+=bg[(y*W+x)*3+c];n++}G.push(s.map(v=>Math.round(v/n*10)/10))}
let e=0,n=0;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const gx=Math.min(GX-1.001,Math.max(0,(x+0.5)/cw-0.5)),gy=Math.min(GY-1.001,Math.max(0,(y+0.5)/ch-0.5));const i0=Math.floor(gx),j0=Math.floor(gy),fx=gx-i0,fy=gy-j0;
 for(let c=0;c<3;c++){const v=G[(j0*GX+i0)][c]*(1-fx)*(1-fy)+G[j0*GX+i0+1][c]*fx*(1-fy)+G[(j0+1)*GX+i0][c]*(1-fx)*fy+G[(j0+1)*GX+i0+1][c]*fx*fy;e+=(v-bg[(y*W+x)*3+c])**2;n++}}
console.log('rms',Math.sqrt(e/n).toFixed(2));fs.writeFileSync(__dirname+'/bggrid.json',JSON.stringify({GX,GY,G:G.flat()}));
