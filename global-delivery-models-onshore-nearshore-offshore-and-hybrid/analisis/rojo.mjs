// Paso 7 (desde out/, después de inyectar la LUT): exceso de rojo respecto de la paleta (franja de aberración cromática). -> ER.bin
// Luego: DATA=ER.bin MB=MR0.bin node ../analisis/agregar.mjs empty.json r1.json 40 3; DATA=ER.bin MB=MR.bin node ../analisis/ajustar.mjs r1.json 3 rfit.json
import fs from 'fs';
const W=1298,H=478,b=fs.readFileSync('rgb.raw');const F=W*H*3;const QW=649,QH=239;
const U=JSON.parse(fs.readFileSync('U.json'));
const html=fs.readFileSync('../composition.html','utf8');const LUT=JSON.parse(html.match(/const LUT = (\[.*\]);/)[1]);
const lr=P=>{const s=Math.max(0,Math.min(LUT.length-1,(P-1.5)/4));const i=Math.floor(s),f=s-i;const a=LUT[i],c=LUT[Math.min(LUT.length-1,i+1)];return a[0]*(1-f)+c[0]*f;};
const out=new Float32Array(U.length*QW*QH);
U.forEach((f,k)=>{const o=f*F;const E=(x,y)=>{const i=o+3*(y*W+x);const r=b[i],g=b[i+1],bb=b[i+2];return r-lr(Math.max(0,r+g+bb-52));};
 for(let y=0;y<QH;y++)for(let x=0;x<QW;x++)out[k*QW*QH+y*QW+x]=Math.max(0,(E(x,y)+E(W-1-x,y)+E(x,H-1-y)+E(W-1-x,H-1-y))/4-1);});
fs.writeFileSync('ER.bin',Buffer.from(out.buffer));
fs.writeFileSync('MR0.bin',Buffer.alloc(U.length*QW*(QH-50)*4));fs.writeFileSync('empty.json','[]');
let s=0;for(const v of out)s+=v;console.log('media ER',(s/out.length).toFixed(3));
