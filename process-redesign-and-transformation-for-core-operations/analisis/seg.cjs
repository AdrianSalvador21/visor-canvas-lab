// Detector de segmentos rectos: crestas (Hessiano) + Hough orientado + extracción iterativa
const {W,H,N,light,blur,samp}=require('./lib.cjs');const fs=require('fs');
const f=+process.argv[2]||0;const L=light(f);const S=blur(L,1.3);
const R=new Float32Array(N),TH=new Float32Array(N);let nr=0;const ridx=[];
for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const p=y*W+x;
 const xx=S[p-1]-2*S[p]+S[p+1],yy=S[p-W]-2*S[p]+S[p+W],xy=(S[p+W+1]-S[p+W-1]-S[p-W+1]+S[p-W-1])/4;
 const tr=xx+yy,dt=Math.sqrt((xx-yy)*(xx-yy)/4+xy*xy);const l1=tr/2-dt; // más negativo
 if(-l1<0.6)continue;
 // normal = autovector de l1
 let nx=xy,ny=l1-xx;if(Math.abs(nx)+Math.abs(ny)<1e-6){nx=1;ny=0}const nn=Math.hypot(nx,ny);nx/=nn;ny/=nn;
 const a=samp(S,x+nx,y+ny),c=samp(S,x-nx,y-ny);if(S[p]<a||S[p]<c)continue; // no-máximo en la normal
 R[p]=-l1;TH[p]=Math.atan2(nx,-ny); // dirección de la línea (perp. a la normal)
 ridx.push(p);}
console.error('ridge px',ridx.length);
// Hough: theta = ángulo de la normal [0,180) en pasos de 0.25°, rho en px
const NT=720,DR=Math.ceil(Math.hypot(W,H)),NRH=2*DR+1;const acc=new Float32Array(NT*NRH);
const ct=[],st=[];for(let i=0;i<NT;i++){const a=i/NT*Math.PI;ct.push(Math.cos(a));st.push(Math.sin(a))}
function vote(p,s){const x=p%W,y=(p/W)|0;let na=TH[p]+Math.PI/2;na=((na%Math.PI)+Math.PI)%Math.PI;const ic=Math.round(na/Math.PI*NT);
 for(let d=-12;d<=12;d++){const i=((ic+d)%NT+NT)%NT;const rho=x*ct[i]+y*st[i];const r=Math.round(rho)+DR;acc[i*NRH+r]+=s*R[p]}}
for(const p of ridx)vote(p,1);
const used=new Uint8Array(N);const segs=[];
for(let it=0;it<600;it++){let best=0,bi=-1;for(let k=0;k<acc.length;k++)if(acc[k]>best){best=acc[k];bi=k}
 if(best<25)break;const i=Math.floor(bi/NRH),rho=bi%NRH-DR;const cx=ct[i],sx=st[i];
 // pixeles de cresta cerca de la recta y con orientación compatible
 const pts=[];const dx=-sx,dy=cx; // dirección
 for(const p of ridx){if(used[p])continue;const x=p%W,y=(p/W)|0;const d=x*cx+y*sx-rho;if(Math.abs(d)>1.6)continue;
  const ang=Math.abs(Math.sin(TH[p]-Math.atan2(dy,dx)));if(ang>0.12)continue;pts.push([x*dx+y*dy,p])}
 pts.sort((a,b)=>a[0]-b[0]);
 // corridas con huecos <= 14 px
 let runs=[],cur=[];for(const q of pts){if(cur.length&&q[0]-cur[cur.length-1][0]>14){runs.push(cur);cur=[]}cur.push(q)}if(cur.length)runs.push(cur);
 let took=false;
 for(const r of runs){const len=r[r.length-1][0]-r[0][0];if(len<28||r.length<len*0.5)continue;
  // ajuste por mínimos cuadrados
  let sw=0,mx=0,my=0;for(const [,p] of r){const w=R[p];sw+=w;mx+=w*(p%W);my+=w*((p/W)|0)}mx/=sw;my/=sw;
  let cxx=0,cyy=0,cxy=0;for(const [,p] of r){const w=R[p],x=p%W-mx,y=((p/W)|0)-my;cxx+=w*x*x;cyy+=w*y*y;cxy+=w*x*y}
  const ang=0.5*Math.atan2(2*cxy,cxx-cyy);const ux=Math.cos(ang),uy=Math.sin(ang);
  let t0=1e9,t1=-1e9;for(const [,p] of r){const t=(p%W-mx)*ux+(((p/W)|0)-my)*uy;t0=Math.min(t0,t);t1=Math.max(t1,t)}
  const amp=r.reduce((a,[,p])=>a+S[p],0)/r.length;
  segs.push({x0:mx+ux*t0,y0:my+uy*t0,x1:mx+ux*t1,y1:my+uy*t1,amp,n:r.length});
  for(const [,p] of r){used[p]=1;vote(p,-1)}took=true}
 if(!took){acc[bi]=0}
}
console.log('segs',segs.length);
fs.writeFileSync(__dirname+'/seg-'+f+'.json',JSON.stringify(segs.map(s=>({...s,x0:+s.x0.toFixed(1),y0:+s.y0.toFixed(1),x1:+s.x1.toFixed(1),y1:+s.y1.toFixed(1),amp:+s.amp.toFixed(1)}))));
