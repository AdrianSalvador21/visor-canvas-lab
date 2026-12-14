// Sigue el grafo del cuadro F0 hacia adelante y atrás en pasos de STEP cuadros, refinando cada nodo por evidencia
const {W,H,N,light,blur,samp}=require('./lib.cjs');const fs=require('fs');
const F0=+process.argv[2]||60,STEP=5,LAST=120;
const g=require('./graph-'+F0+'.json');const fitr=require('./fit-'+F0+'.json');
let nodes=g.nodes.map((n,i)=>({x:n.x,y:n.y,kind:n.kind,dot:fitr.na[i][0]+0.3*fitr.na[i][1]}));
let edges=g.edges.map(e=>[e[0],e[1]]);
// nodos de borde: llevarlos 80 px afuera y fusionar los que convergen
const deg=nodes.map(()=>[]);edges.forEach(([a,b],k)=>{deg[a].push(k);deg[b].push(k)});
const other=(k,n)=>edges[k][0]===n?edges[k][1]:edges[k][0];
const bnodes=nodes.map((n,i)=>i).filter(i=>nodes[i].kind==='border');
for(const i of bnodes){const k=deg[i][0];const o=nodes[other(k,i)];const dx=nodes[i].x-o.x,dy=nodes[i].y-o.y,l=Math.hypot(dx,dy);nodes[i].ux=dx/l;nodes[i].uy=dy/l;nodes[i].ox=o.x;nodes[i].oy=o.y;nodes[i].x+=dx/l*80;nodes[i].y+=dy/l*80}
const inside=(x,y)=>x>=0&&y>=0&&x<=W-1&&y<=H-1;
let merges=0;
for(let ii=0;ii<bnodes.length;ii++)for(let jj=ii+1;jj<bnodes.length;jj++){const a=nodes[bnodes[ii]],b=nodes[bnodes[jj]];if(a.dead||b.dead)continue;
 // intersección de las dos rectas (o + t u)
 const den=a.ux*b.uy-a.uy*b.ux;if(Math.abs(den)<0.05)continue;const t=((b.ox-a.ox)*b.uy-(b.oy-a.oy)*b.ux)/den,s=((b.ox-a.ox)*a.uy-(b.oy-a.oy)*a.ux)/den;
 if(t<0||s<0)continue;const x=a.ox+a.ux*t,y=a.oy+a.uy*t;if(inside(x,y))continue;
 const out=Math.max(-x,x-(W-1),-y,y-(H-1));if(out>220)continue;if(Math.hypot(x-a.x,y-a.y)>260||Math.hypot(x-b.x,y-b.y)>260)continue;
 // fusionar b en a
 a.x=x;a.y=y;b.dead=true;const bi=bnodes[jj],ai=bnodes[ii];edges=edges.map(([p,q])=>[p===bi?ai:p,q===bi?ai:q]);merges++}
console.log('fusiones de borde',merges);
// renumerar
const keep=nodes.map((n,i)=>!n.dead);const map=[];let c=0;nodes.forEach((n,i)=>{if(keep[i])map[i]=c++});
nodes=nodes.filter((n,i)=>keep[i]);edges=edges.map(([a,b])=>[map[a],map[b]]).filter(([a,b])=>a!==b);
const D2=new Map();
function prep(f){const L=light(f);const S=blur(L,1.3);const S2=blur(L,3.5);const Db=new Float32Array(N);for(let p=0;p<N;p++)Db[p]=S[p]-S2[p];return {S,Db}}
const TAU=1.0,LAMBDA=0.02;
function edgeScore(S,A,B){const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy);if(L<1)return 0;const ux=dx/L,uy=dy/L,nx=-uy,ny=ux;let s=0;
 for(let t=5;t<=L-5;t+=2){const x=A.x+ux*t,y=A.y+uy*t;if(!inside(x,y))continue;s+=samp(S,x,y)-0.5*(samp(S,x+3*nx,y+3*ny)+samp(S,x-3*nx,y-3*ny))-TAU}return s}
const adj=nodes.map(()=>[]);edges.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a)});
function nodeScore(fr,i,x,y,pred){const P={x,y};let s=0;for(const j of adj[i])s+=edgeScore(fr.S,P,nodes[j]);
 if(nodes[i].dot>3&&inside(x,y))s+=6*samp(fr.Db,x,y);s-=LAMBDA*((x-pred.x)**2+(y-pred.y)**2);return s}
function refine(fr,pred){for(let pass=0;pass<2;pass++)for(let i=0;i<nodes.length;i++){const p=pred[i];let bx=nodes[i].x,by=nodes[i].y,best=nodeScore(fr,i,bx,by,p);
 for(const [R,st] of [[8,2],[2,0.5]]){const cx=bx,cy=by;for(let dy=-R;dy<=R;dy+=st)for(let dx=-R;dx<=R;dx+=st){const v=nodeScore(fr,i,cx+dx,cy+dy,p);if(v>best){best=v;bx=cx+dx;by=cy+dy}}}
 nodes[i].x=bx;nodes[i].y=by}}
const traj=nodes.map(()=>({}));const save=(f)=>nodes.forEach((n,i)=>traj[i][f]=[+n.x.toFixed(2),+n.y.toFixed(2)]);
save(F0);const start=nodes.map(n=>({x:n.x,y:n.y}));
for(const dir of [1,-1]){nodes.forEach((n,i)=>{n.x=start[i].x;n.y=start[i].y;n.vx=0;n.vy=0});
 for(let f=F0+dir*STEP;f>=0&&f<=LAST;f+=dir*STEP){const fr=prep(f);const pred=nodes.map(n=>({x:n.x+n.vx,y:n.y+n.vy}));
  nodes.forEach((n,i)=>{n.px=n.x;n.py=n.y;n.x=pred[i].x;n.y=pred[i].y});refine(fr,pred);
  nodes.forEach(n=>{n.vx=0.5*n.vx+0.5*(n.x-n.px);n.vy=0.5*n.vy+0.5*(n.y-n.py)});save(f);process.stderr.write(f+' ')}}
fs.writeFileSync(__dirname+'/track-'+F0+'.json',JSON.stringify({nodes:nodes.map(n=>({kind:n.kind,dot:n.dot})),edges,traj}));
console.log('\nnodos',nodes.length,'aristas',edges.length);
