// Paso 8 (desde out/): mide la paleta P -> rgb (LUT) y escribe estelas + LUT + franja roja (rfit.json) en composition.html.
// Uso: node ../analisis/inyectar.mjs fit6.json
// inyecta los datos medidos (estelas ajustadas + LUT) en composition.html
import fs from 'fs';
const W=1298,H=478,N=167,b=fs.readFileSync('rgb.raw');const F=W*H*3;
const acc=[...Array(300)].map(()=>[0,0,0,0]);
for(let f=0;f<N;f+=3){const o=f*F;for(let i=0;i<W*H;i+=2){const r=b[o+3*i],g=b[o+3*i+1],bb=b[o+3*i+2];const P=Math.max(0,r+g+bb-52);const a=acc[Math.min(299,P)];a[0]+=r;a[1]+=g;a[2]+=bb;a[3]++;}}
const lut=[];for(let k=0;k<248;k+=4){let s=[0,0,0,0];for(let j=k;j<k+4;j++)for(let c=0;c<4;c++)s[c]+=acc[j][c];lut.push([0,1,2].map(c=>+(s[c]/s[3]).toFixed(1)));}
const st=JSON.parse(fs.readFileSync(process.argv[2]));
const rows=st.map(s=>'['+[s.x,s.sig,s.v,s.tc,s.A,s.Lt,s.hf].map((v,i)=>+v.toFixed(i===3?4:1)).join(',')+']');
let lines=[];for(let i=0;i<rows.length;i+=8)lines.push('  '+rows.slice(i,i+8).join(', ')+',');
const data=`const STREAKS = [\n${lines.join('\n')}\n];\nconst LUT = [${lut.map(c=>'['+c.join(',')+']').join(', ')}];`;
const red=fs.existsSync('rfit.json')?JSON.parse(fs.readFileSync('rfit.json')):[];
const rrow=s=>'['+[s.x,s.sig,s.v,s.tc,s.A,s.Lt,s.hf].map((v,i)=>+v.toFixed(i===3?4:1)).join(',')+']';
const dataAll=data+`\n// Franja rojiza (mismo formato; A = rojo que se suma y azul que se resta, en niveles de 0-255)\nconst RED = [\n  ${red.map(rrow).join(', ')}\n];`;
const path='../composition.html';let html=fs.readFileSync(path,'utf8');
html=html.replace(/\/\/ @@DATOS@@\n[\s\S]*?\/\/ @@FIN DATOS@@/,`// @@DATOS@@\n${dataAll}\n// @@FIN DATOS@@`);
fs.writeFileSync(path,html);console.log('estelas',st.length,'lut',lut.length);
