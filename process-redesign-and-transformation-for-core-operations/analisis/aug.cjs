// Aumenta un modelo seguido con las líneas que quedan en el residuo de un cuadro Fa, y sigue los nodos nuevos en todos los cuadros
const {W,H,N,light,blur,samp}=require('./lib.cjs');const {fit}=require('./fit.cjs');const {segdet}=require('./segfn.cjs');const fs=require('fs');
const [inF,Fa,outF]=[process.argv[2],+process.argv[3],process.argv[4]];const MINLEN=+process.argv[5]||40;
const T=require('./'+inF);const STEP=5,LAST=120;
const frames=Object.keys(T.traj[0]).map(Number).sort((a,b)=>a-b);
const posAt=(i,f)=>({x:T.traj[i][f][0],y:T.traj[i][f][1]});
const n0=T.traj.length;const nodesA=T.traj.map((_,i)=>posAt(i,Fa));
const L=light(Fa);const r=fit(nodesA,T.edges,L,40);const Rp=r.R.map(v=>Math.max(0,v));
const segs=segdet(Rp,20).filter(s=>Math.hypot(s.x1-s.x0,s.y1-s.y0)>=MINLEN&&s.ev>2);
console.log('segmentos en residuo',segs.length);
const inside=(x,y)=>x>=0&&y>=0&&x<=W-1&&y<=H-1;
function borderHit(x,y,ux,uy){let t=1e9;if(ux>1e-6)t=Math.min(t,(W-1-x)/ux);if(ux<-1e-6)t=Math.min(t,-x/ux);if(uy>1e-6)t=Math.min(t,(H-1-y)/uy);if(uy<-1e-6)t=Math.min(t,-y/uy);return t}
const newNodes=[];const newEdges=[];
const allPos=()=>nodesA.concat(newNodes.map(n=>n.p));
for(const s of segs){const Ls=Math.hypot(s.x1-s.x0,s.y1-s.y0);const ux=(s.x1-s.x0)/Ls,uy=(s.y1-s.y0)/Ls;const ends=[];
 for(const [ex,ey,sg] of [[s.x0,s.y0,-1],[s.x1,s.y1,1]]){const dx=ux*sg,dy=uy*sg;let best=-1,bd=1e9;
  allPos().forEach((n,i)=>{const rx=n.x-ex,ry=n.y-ey;const al=rx*dx+ry*dy,pe=Math.abs(-rx*dy+ry*dx);if(al>-18&&al<45&&pe<3.5+0.03*Math.max(0,al)){const sc=pe*3+Math.abs(al)*0.2;if(sc<bd){bd=sc;best=i}}});
  if(best>=0){ends.push(best);continue}
  const tb=borderHit(ex,ey,dx,dy);if(tb<30){newNodes.push({p:{x:ex+dx*(tb+80),y:ey+dy*(tb+80)},kind:'border'})}else newNodes.push({p:{x:ex,y:ey},kind:'dangling'});ends.push(n0+newNodes.length-1)}
 if(ends[0]!==ends[1])newEdges.push(ends)}
console.log('nodos nuevos',newNodes.length,'aristas nuevas',newEdges.length);
// seguir nodos nuevos con los viejos fijos
const edges=T.edges.concat(newEdges);const adj=[];edges.forEach(([a,b])=>{(adj[a]=adj[a]||[]).push(b);(adj[b]=adj[b]||[]).push(a)});
const TAU=1.0,LAMBDA=0.02;
function edgeScore(S,A,B){const dx=B.x-A.x,dy=B.y-A.y,Ll=Math.hypot(dx,dy);if(Ll<1)return 0;const ux=dx/Ll,uy=dy/Ll,nx=-uy,ny=ux;let s=0;
 for(let t=5;t<=Ll-5;t+=2){const x=A.x+ux*t,y=A.y+uy*t;if(!inside(x,y))continue;s+=samp(S,x,y)-0.5*(samp(S,x+3*nx,y+3*ny)+samp(S,x-3*nx,y-3*ny))-TAU}return s}
const traj=T.traj.concat(newNodes.map(()=>({})));
const cur=newNodes.map(n=>({...n.p,vx:0,vy:0}));
const getP=(i)=>i<n0?CURF[i]:cur[i-n0];let CURF=null;
newNodes.forEach((n,k)=>traj[n0+k][Fa]=[+n.p.x.toFixed(2),+n.p.y.toFixed(2)]);
for(const dir of [1,-1]){newNodes.forEach((n,k)=>{cur[k].x=n.p.x;cur[k].y=n.p.y;cur[k].vx=0;cur[k].vy=0});
 for(let f=Fa+dir*STEP;f>=0&&f<=LAST;f+=dir*STEP){const S=blur(light(f),1.3);CURF=T.traj.map((_,i)=>posAt(i,f));
  for(let pass=0;pass<2;pass++)cur.forEach((c,k)=>{const i=n0+k;if(pass===0){c.px=c.x;c.py=c.y;c.x+=c.vx;c.y+=c.vy}const pred={x:c.px+c.vx,y:c.py+c.vy};
   const sc=(x,y)=>{let s=0;for(const j of adj[i])s+=edgeScore(S,{x,y},getP(j));return s-LAMBDA*((x-pred.x)**2+(y-pred.y)**2)};
   let bx=c.x,by=c.y,best=sc(bx,by);for(const [R,st] of [[8,2],[2,0.5]]){const cx=bx,cy=by;for(let dy=-R;dy<=R;dy+=st)for(let dx=-R;dx<=R;dx+=st){const v=sc(cx+dx,cy+dy);if(v>best){best=v;bx=cx+dx;by=cy+dy}}}
   c.x=bx;c.y=by;if(pass===1){c.vx=0.5*c.vx+0.5*(c.x-c.px);c.vy=0.5*c.vy+0.5*(c.y-c.py)}});
  cur.forEach((c,k)=>traj[n0+k][f]=[+c.x.toFixed(2),+c.y.toFixed(2)]);process.stderr.write(f+' ')}}
fs.writeFileSync(__dirname+'/'+outF,JSON.stringify({nodes:T.nodes.concat(newNodes.map(n=>({kind:n.kind,dot:0}))),edges,traj}));
console.log('\ntotal nodos',traj.length,'aristas',edges.length);
