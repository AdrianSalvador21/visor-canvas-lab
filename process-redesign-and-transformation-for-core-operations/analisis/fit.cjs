// Ajuste NNLS de amplitudes (aristas con rampa A→B en 2 anchos, puntos de nodo en 2 anchos) contra la luz L de un cuadro
const {W,H,N,light}=require('./lib.cjs');
const LS=[0.9,2.2],DS=[2.5,4.5];
function basisEdge(A,B,sig,end){const pad=Math.ceil(3*sig+1);const x0=Math.max(0,Math.floor(Math.min(A.x,B.x)-pad)),x1=Math.min(W-1,Math.ceil(Math.max(A.x,B.x)+pad)),y0=Math.max(0,Math.floor(Math.min(A.y,B.y)-pad)),y1=Math.min(H-1,Math.ceil(Math.max(A.y,B.y)+pad));
 const dx=B.x-A.x,dy=B.y-A.y,L2=dx*dx+dy*dy||1;const idx=[],val=[];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){let t=((x-A.x)*dx+(y-A.y)*dy)/L2;t=Math.max(0,Math.min(1,t));const ex=A.x+dx*t-x,ey=A.y+dy*t-y;const d2=ex*ex+ey*ey;if(d2>9*sig*sig+1)continue;
  const v=Math.exp(-d2/(2*sig*sig))*(end?t:1-t);if(v<0.01)continue;idx.push(y*W+x);val.push(v)}return {idx,val}}
function basisDot(P,sig){const pad=Math.ceil(3*sig);const idx=[],val=[];for(let y=Math.max(0,Math.floor(P.y-pad));y<=Math.min(H-1,Math.ceil(P.y+pad));y++)for(let x=Math.max(0,Math.floor(P.x-pad));x<=Math.min(W-1,Math.ceil(P.x+pad));x++){const d2=(x-P.x)**2+(y-P.y)**2;const v=Math.exp(-d2/(2*sig*sig));if(v<0.01)continue;idx.push(y*W+x);val.push(v)}return {idx,val}}
// nodes: [{x,y}], edges: [[a,b]], L: Float32Array. Devuelve {ea: [[a0s,a1s,a0b,a1b]...], na: [[s,b]...], R residuo}
function fit(nodes,edges,L,iters=60,init){const B=[];
 edges.forEach(([a,b],k)=>{for(let s=0;s<LS.length;s++)for(let e=0;e<2;e++)B.push({...basisEdge(nodes[a],nodes[b],LS[s],e),kind:'e',k,s,e})});
 nodes.forEach((n,k)=>{if(n.x<-5||n.y<-5||n.x>W+4||n.y>H+4)return;for(let s=0;s<DS.length;s++)B.push({...basisDot(n,DS[s]),kind:'n',k,s})});
 const R=Float32Array.from(L);const amp=new Float32Array(B.length);
 for(const b of B){let s=0;for(const v of b.val)s+=v*v;b.nn=s||1}
 for(let it=0;it<iters;it++){for(let j=0;j<B.length;j++){const b=B[j];if(!b.idx.length)continue;let g=0;for(let i=0;i<b.idx.length;i++)g+=R[b.idx[i]]*b.val[i];
  let na=Math.max(0,amp[j]+g/b.nn);const d=na-amp[j];if(d===0)continue;amp[j]=na;for(let i=0;i<b.idx.length;i++)R[b.idx[i]]-=d*b.val[i]}}
 const ea=edges.map(()=>[0,0,0,0]),na=nodes.map(()=>[0,0]);
 B.forEach((b,j)=>{if(b.kind==='e')ea[b.k][b.s*2+b.e]=amp[j];else na[b.k][b.s]=amp[j]});
 return {ea,na,R}}
module.exports={fit,basisEdge,basisDot,LS,DS};
