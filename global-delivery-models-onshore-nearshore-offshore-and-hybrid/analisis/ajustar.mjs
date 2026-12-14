// Paso 4 (desde out/): ajuste por mínimos cuadrados contra los 100 cuadros distintos (búsqueda por coordenadas de x, sigma,
// v, tc, L, hf; el brillo A sale cerrado). Uso: node ../analisis/ajustar.mjs entrada.json pasadas salida.json (escribe M.bin)
// DATA=ER.bin MB=MR.bin para ajustar la franja rojiza.
import fs from 'fs';
const QW=649,QH=239,NK=100,DUR=167/30,Y0=50,RH=QH-Y0;
const buf=fs.readFileSync(process.env.DATA||'Q.bin');const Qf=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
const U=JSON.parse(fs.readFileSync('U.json'));const T=U.map(f=>f/30);
const O=new Float32Array(NK*QW*RH);for(let k=0;k<NK;k++)for(let y=0;y<RH;y++)for(let x=0;x<QW;x++)O[(k*RH+y)*QW+x]=Qf[k*QW*QH+(y+Y0)*QW+x];
const M=new Float32Array(NK*QW*RH);
const IN=process.argv[2]||'streaks2.json';
let st=JSON.parse(fs.readFileSync(IN));
if(st[0].A===undefined)st=st.filter(s=>s.m>15).map(s=>({x:s.x,sig:Math.max(2,s.w/2.355),v:s.v,tc:s.tc,A:s.m*0.8,Lt:Math.max(30,s.L/0.6),hf:15}));
// head y at time t
const headY=(s,t)=>{const Tl=s.v*DUR;let h=140+s.v*(t-s.tc);h=((h%Tl)+Tl)%Tl;const Ymin=239+s.Lt+40-Tl;if(h<Ymin)h+=Tl;if(h>=Ymin+Tl)h-=Tl;return h;};
// iterate footprint: cb(index, g)
function foot(s,cb){const x0=Math.max(0,Math.floor(s.x-3.5*s.sig)),x1=Math.min(QW-1,Math.ceil(s.x+3.5*s.sig));
 const lat=[];for(let x=x0;x<=x1;x++)lat.push(Math.exp(-0.5*((x-s.x)/s.sig)**2));
 for(let k=0;k<NK;k++){const h=headY(s,T[k]);if(h<Y0-3*s.hf||h-s.Lt>QH)continue;
  const ya=Math.max(Y0,Math.floor(h-s.Lt)),yb=Math.min(QH-1,Math.ceil(h+3*s.hf));
  for(let y=ya;y<=yb;y++){const d=y-h;let lg;if(d>0)lg=Math.exp(-((d/s.hf)**2));else{const u=1+d/s.Lt;lg=u>0?u*Math.sqrt(u):0;}if(lg<0.002)continue;
   const row=(k*RH+(y-Y0))*QW;for(let x=x0;x<=x1;x++)cb(row+x,lg*lat[x-x0]);}}}
const add=(s,sgn)=>foot(s,(i,g)=>{M[i]+=sgn*s.A*g;});
// evaluate: best A and resulting error delta for streak s given residual R=O-M (with s removed)
function evalS(s){let rg=0,gg=0,rr=0;foot(s,(i,g)=>{const r=O[i]-M[i];rg+=r*g;gg+=g*g;});if(gg===0)return {A:0,gain:0};const A=Math.max(0,rg/gg);return {A,gain:A*rg*2-A*A*gg};} // error reduction
for(const s of st)add(s,1);
const totErr=()=>{let e=0;for(let i=0;i<O.length;i+=3){const d=O[i]-M[i];e+=d*d;}return Math.sqrt(e/(O.length/3));};
console.log('rmse0',totErr().toFixed(2),'n',st.length);
const steps={x:[1.5,0.5],sig:[0.6,0.25],v:[12,4,1.5],tc:[0.03,0.01,0.004],Lt:[25,8],hf:[4,1.5]};
const lim={sig:[1.5,14],v:[150,500],Lt:[15,700],hf:[5,40]};
const passes=+process.argv[3]||3;
for(let p=0;p<passes;p++){
 for(const s of st){add(s,-1);let cur=evalS(s);
  for(const key of Object.keys(steps))for(const stp of steps[key]){let improved=true;let guard=0;while(improved&&guard++<8){improved=false;for(const dir of [-1,1]){const old=s[key];s[key]=old+dir*stp;if(lim[key]&&(s[key]<lim[key][0]||s[key]>lim[key][1])){s[key]=old;continue;}const e=evalS(s);if(e.gain>cur.gain+1e-6){cur=e;improved=true;break;}else s[key]=old;}}}
  s.A=cur.A;s.tc=((s.tc%DUR)+DUR)%DUR;add(s,1);}
 st=st.filter(s=>{if(s.A<4){add(s,-1);return false;}return true;});
 console.log('pass',p,'rmse',totErr().toFixed(2),'n',st.length);
}
fs.writeFileSync(process.argv[4]||'fit.json',JSON.stringify(st.map(s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,+v.toFixed(k==='tc'?4:2)])))));
fs.writeFileSync(process.env.MB||'M.bin',Buffer.from(M.buffer));
