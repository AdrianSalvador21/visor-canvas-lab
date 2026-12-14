// Paso 6 (desde out/): reajuste de las estelas que llegan a la saturación del original (P ≈ 240), con error recortado.
// refinamiento con recorte: el original satura en P ≈ 240, el modelo también (la LUT es plana arriba)
import fs from 'fs';
const QW=649,QH=239,NK=100,DUR=167/30,Y0=50,RH=QH-Y0,CLIP=238;
const buf=fs.readFileSync('Q.bin');const Qf=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
const U=JSON.parse(fs.readFileSync('U.json'));const T=U.map(f=>f/30);
const O=new Float32Array(NK*QW*RH);for(let k=0;k<NK;k++)for(let y=0;y<RH;y++)for(let x=0;x<QW;x++)O[(k*RH+y)*QW+x]=Qf[k*QW*QH+(y+Y0)*QW+x];
const M=new Float32Array(NK*QW*RH);
let st=JSON.parse(fs.readFileSync(process.argv[2]));
const headY=(s,t)=>{const Tl=s.v*DUR;let h=140+s.v*(t-s.tc);h=((h%Tl)+Tl)%Tl;const Ymin=239+s.Lt+40-Tl;if(h<Ymin)h+=Tl;if(h>=Ymin+Tl)h-=Tl;return h;};
function foot(s,cb){const x0=Math.max(0,Math.floor(s.x-3.5*s.sig)),x1=Math.min(QW-1,Math.ceil(s.x+3.5*s.sig));
 const lat=[];for(let x=x0;x<=x1;x++)lat.push(Math.exp(-0.5*((x-s.x)/s.sig)**2));
 for(let k=0;k<NK;k++){const h=headY(s,T[k]);if(h<Y0-3*s.hf||h-s.Lt>QH)continue;
  const ya=Math.max(Y0,Math.floor(h-s.Lt)),yb=Math.min(QH-1,Math.ceil(h+3*s.hf));
  for(let y=ya;y<=yb;y++){const d=y-h;let lg;if(d>0)lg=Math.exp(-((d/s.hf)**2));else{const u=1+d/s.Lt;lg=u>0?u*Math.sqrt(u):0;}if(lg<0.002)continue;
   const row=(k*RH+(y-Y0))*QW;for(let x=x0;x<=x1;x++)cb(row+x,lg*lat[x-x0]);}}}
const add=(s,sgn)=>foot(s,(i,g)=>{M[i]+=sgn*s.A*g;});
for(const s of st)add(s,1);
const hot=st.filter(s=>{let mx=0;foot(s,(i)=>{if(O[i]>mx)mx=O[i];});return mx>CLIP-15;});
console.log('estelas cerca de la saturación',hot.length);
// ganancia con recorte (M ya sin la estela)
const gainC=(s)=>{let g0=0;foot(s,(i,g)=>{const o=O[i],m=M[i];const a=o-Math.min(CLIP,m),b=o-Math.min(CLIP,m+s.A*g);g0+=a*a-b*b;});return g0;};
const clipErr=()=>{let e=0,n=0;for(const s of hot)foot(s,(i)=>{const d=O[i]-Math.min(CLIP,M[i]);e+=d*d;n++;});return Math.sqrt(e/n);};
console.log('rmse local antes',clipErr().toFixed(2));
const steps={A:[0.15,0.05],x:[1,0.4],sig:[0.6,0.2],v:[4,1.5],tc:[0.01,0.004],Lt:[20,6],hf:[3,1]};
const lim={x:[-20,700],tc:[-100,100],sig:[1.5,20],v:[150,500],Lt:[15,700],hf:[5,40],A:[0,1e4]};
for(let p=0;p<3;p++){for(const s of hot){add(s,-1);let cur=gainC(s);
 for(const key of Object.keys(steps))for(const stp0 of steps[key]){let improved=true,guard=0;while(improved&&guard++<10){improved=false;for(const dir of [-1,1]){const old=s[key];const stp=key==='A'?old*stp0:stp0;s[key]=old+dir*stp;if(s[key]<lim[key][0]||s[key]>lim[key][1]){s[key]=old;continue;}const e=gainC(s);if(e>cur+1e-6){cur=e;improved=true;break;}else s[key]=old;}}}
 add(s,1);}console.log('pasada',p,'rmse local',clipErr().toFixed(2));}
fs.writeFileSync(process.argv[3],JSON.stringify(st.map(s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,+v.toFixed(k==='tc'?4:2)])))));
