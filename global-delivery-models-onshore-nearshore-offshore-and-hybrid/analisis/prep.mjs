// Prepara los datos del original (correr desde out/, con orig.mp4 copiado ahí):
//   ffmpeg -i orig.mp4 -f rawvideo -pix_fmt rgb24 rgb.raw
//   node ../analisis/prep.mjs   -> U.json (primer cuadro de cada grupo repetido) y Q.bin
// Q.bin: para cada uno de los 100 cuadros distintos, el cuadrante superior izquierdo (649×239) promediando los
// cuatro cuadrantes reflejados; el brillo es P = r + g + b − 52 (52 = suma del fondo 7 + 9 + 36).
import fs from 'fs';
const W=1298,H=478,N=167,b=fs.readFileSync('rgb.raw');const F=W*H*3;const QW=649,QH=239;
// cuadros distintos: los que cambian respecto del anterior
const U=[0];for(let f=1;f<N;f++){let s=0;for(let i=0;i<W*H*3;i+=21)s+=Math.abs(b[f*F+i]-b[(f-1)*F+i]);if(s/(W*H*3/21)>0.4)U.push(f);}
fs.writeFileSync('U.json',JSON.stringify(U));
const out=new Float32Array(U.length*QW*QH);
U.forEach((f,k)=>{const o=f*F;const P=(x,y)=>{const i=o+3*(y*W+x);return Math.max(0,b[i]+b[i+1]+b[i+2]-52);};
 for(let y=0;y<QH;y++)for(let x=0;x<QW;x++)out[k*QW*QH+y*QW+x]=(P(x,y)+P(W-1-x,y)+P(x,H-1-y)+P(W-1-x,H-1-y))/4;});
fs.writeFileSync('Q.bin',Buffer.from(out.buffer));console.log('cuadros distintos',U.length);
