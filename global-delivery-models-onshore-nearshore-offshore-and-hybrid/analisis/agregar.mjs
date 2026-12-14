// Paso 5 (desde out/): busca en el residuo (original − modelo, M.bin) estelas que faltan y las agrega.
// Uso: node ../analisis/agregar.mjs entrada.json salida.json cuantas umbral
// detecta estelas que faltan en el residuo (O - M) y las agrega a la lista
import fs from 'fs';
const QW=649,QH=239,NK=100,DUR=167/30,Y0=50,RH=QH-Y0;
const buf=fs.readFileSync(process.env.DATA||'Q.bin');const Qf=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
const mb=fs.readFileSync(process.env.MB||'M.bin');const M=new Float32Array(mb.buffer,mb.byteOffset,mb.length/4);
const U=JSON.parse(fs.readFileSync('U.json'));const T=U.map(f=>f/30);
const st=JSON.parse(fs.readFileSync(process.argv[2]));const MAXN=+process.argv[4]||40;const TH=+process.argv[5]||12;
const R=new Float32Array(NK*QW*RH);for(let k=0;k<NK;k++)for(let y=0;y<RH;y++)for(let x=0;x<QW;x++){const i=(k*RH+y)*QW+x;R[i]=Math.max(0,Qf[k*QW*QH+(y+Y0)*QW+x]-M[i]);}
const cand=[];
for(let x=0;x<QW;x+=2){for(let v=200;v<=420;v+=6){const Tl=Math.round(v*DUR);const sum=new Float32Array(Tl),cnt=new Uint16Array(Tl);
 for(let k=0;k<NK;k++){const sh=v*T[k];for(let y=2;y<RH-2;y++){let s=Math.round(y+Y0-sh)%Tl;if(s<0)s+=Tl;sum[s]+=R[(k*RH+y)*QW+x];cnt[s]++;}}
 for(let s=0;s<Tl;s++){const m=cnt[s]?sum[s]/cnt[s]:0;if(m<TH)continue;let ok=true;for(let d=-15;d<=15&&ok;d++){if(!d)continue;const j=(s+d+Tl)%Tl;if(cnt[j]&&sum[j]/cnt[j]>m)ok=false;}if(!ok)continue;
  const ahead=(s+14)%Tl;const sharp=m-(cnt[ahead]?sum[ahead]/cnt[ahead]:0);let L=0;while(L<400){const j=(s-L+Tl)%Tl;if(!(cnt[j]&&sum[j]/cnt[j]>m*0.25))break;L++;}
  cand.push({x,v,m,sharp,L,tc:((((140-s)/v)%DUR)+DUR)%DUR});}}}
cand.sort((a,b)=>b.sharp-a.sharp);
const cd=(a,b)=>{let d=Math.abs(a-b)%DUR;return Math.min(d,DUR-d);};
const add=[];for(const c of cand){if(add.length>=MAXN)break;if(add.some(a=>Math.abs(a.x-c.x)<8&&cd(a.tc,c.tc)<0.15))continue;add.push(c);}
const out=st.concat(add.map(c=>({x:c.x,sig:3,v:c.v,tc:+c.tc.toFixed(4),A:c.m*0.8,Lt:Math.max(30,c.L/0.6),hf:15})));
fs.writeFileSync(process.argv[3],JSON.stringify(out));console.log('cands',cand.length,'added',add.length,'total',out.length,'top m',add.slice(0,5).map(a=>a.m.toFixed(0)).join(','));
