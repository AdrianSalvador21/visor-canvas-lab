// Paso 2 (desde out/): detección por "cinta". Para cada columna x y velocidad v se promedia Q a lo largo de s = y − v·t (mod v·DUR)
// solo en la fuente (y 52..237); una estela a esa velocidad deja un pico quieto. -> cands2.json
import fs from 'fs';
const QW=649,QH=239,NK=100,DUR=167/30;const buf=fs.readFileSync('Q.bin');const Q=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
const U=JSON.parse(fs.readFileSync('U.json'));const T=U.map(f=>f/30);
const Y0=52,Y1=237;
const out=[];
for(let x=0;x<QW;x+=1){
 let bestPerV=[];
 for(let v=180;v<=460;v+=4){const Tl=Math.round(v*DUR);const sum=new Float32Array(Tl),cnt=new Uint16Array(Tl);
  for(let k=0;k<NK;k++){const sh=v*T[k];const base=k*QW*QH;
   for(let y=Y0;y<Y1;y++){let s=Math.round(y-sh)%Tl;if(s<0)s+=Tl;sum[s]+=Q[base+y*QW+x];cnt[s]++;}}
  const M=new Float32Array(Tl);for(let s=0;s<Tl;s++)M[s]=cnt[s]?sum[s]/cnt[s]:0;
  bestPerV.push({v,Tl,M});
 }
 // local maxima across (v,s) using sharpness: value of M at head
 const cand=[];
 for(const {v,Tl,M} of bestPerV){for(let s=0;s<Tl;s++){const m=M[s];if(m<20)continue;let ok=true;for(let d=-15;d<=15;d++){if(d&&M[(s+d+Tl)%Tl]>m){ok=false;break;}}if(!ok)continue;
   // head sharpness: drop just ahead (s+12) relative
   const ahead=M[(s+14)%Tl];const sharp=m-ahead;
   let L=0;while(L<500&&M[(s-L+Tl)%Tl]>m*0.25)L++;
   const tc=(((140-s)/v)%DUR+DUR)%DUR;
   cand.push({x,v,s,m:+m.toFixed(1),sharp:+sharp.toFixed(1),L,tc:+tc.toFixed(3)});}}
 cand.sort((a,b)=>b.sharp-a.sharp);
 const keep=[];const cd=(a,b)=>{let d=Math.abs(a-b)%DUR;return Math.min(d,DUR-d);};
 for(const c of cand){if(keep.every(k=>cd(k.tc,c.tc)>0.25))keep.push(c);}
 out.push(...keep);
 if(x%100===0)console.error(x,out.length);
}
fs.writeFileSync('cands2.json',JSON.stringify(out));
