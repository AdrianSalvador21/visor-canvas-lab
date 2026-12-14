// Arma el grafo (nodos + aristas) de un cuadro a partir de blobs y segmentos
const {W,H}=require('./lib.cjs');const fs=require('fs');
const f=+process.argv[2]||0;const BL=+process.argv[3]||18;
const blobs=require('./blob-'+f+'.json').filter(b=>b[2]>=BL&&b[4]>=0.4);
const segs=require('./seg-'+f+'.json');
const nodes=blobs.map(b=>({x:b[0],y:b[1],s:b[2],kind:'blob'}));
const atBorder=(x,y)=>x<5||y<5||x>W-6||y>H-6;
function borderHit(x,y,ux,uy){let t=1e9;if(ux>1e-6)t=Math.min(t,(W-1-x)/ux);if(ux<-1e-6)t=Math.min(t,-x/ux);if(uy>1e-6)t=Math.min(t,(H-1-y)/uy);if(uy<-1e-6)t=Math.min(t,-y/uy);return t}
// extremos
let E=[];
for(const s of segs){const L=Math.hypot(s.x1-s.x0,s.y1-s.y0);const ux=(s.x1-s.x0)/L,uy=(s.y1-s.y0)/L;
 const ends=[];
 for(const [ex,ey,sg] of [[s.x0,s.y0,-1],[s.x1,s.y1,1]]){const dx=ux*sg,dy=uy*sg;
  let best=null,bd=1e9;
  nodes.forEach((n,i)=>{const rx=n.x-ex,ry=n.y-ey;const al=rx*dx+ry*dy,pe=Math.abs(-rx*dy+ry*dx);if(al>-18&&al<45&&pe<3.5+0.03*Math.max(0,al)){const sc=pe*3+Math.abs(al)*0.2;if(sc<bd){bd=sc;best=i}}});
  if(best!==null)ends.push({node:best});
  else{const tb=borderHit(ex,ey,dx,dy);if(tb<30)ends.push({x:ex+dx*tb,y:ey+dy*tb,border:true});else ends.push({x:ex,y:ey,free:true})}}
 E.push({a:ends[0],b:ends[1],amp:s.amp,ux,uy});}
const pos=(e)=>e.node!==undefined?nodes[e.node]:e;
// fusionar colineales con extremos libres enfrentados
let merged=true;while(merged){merged=false;
 outer:for(let i=0;i<E.length;i++)for(let j=0;j<E.length;j++){if(i===j)continue;const A=E[i],B=E[j];
  if(!A.b.free&&!A.b.border&&A.b.node===undefined)continue;
  for(const [ka,kb] of [['b','a'],['b','b']]){if(!A[ka].free||!B[kb].free)continue;
   const pa=pos(A[ka]),pb=pos(B[kb]);const ox=ka==='b'?pos(A.a):pos(A.b);
   const L=Math.hypot(pa.x-ox.x,pa.y-ox.y);const ux=(pa.x-ox.x)/L,uy=(pa.y-ox.y)/L;
   const gap=(pb.x-pa.x)*ux+(pb.y-pa.y)*uy,pe=Math.abs(-(pb.x-pa.x)*uy+(pb.y-pa.y)*ux);
   const cos=Math.abs(ux*B.ux+uy*B.uy);
   if(gap>-10&&gap<90&&pe<3+gap*0.03&&cos>0.999){const other=kb==='a'?B.b:B.a;A[ka]=other;A.amp=(A.amp+B.amp)/2;E.splice(j,1);merged=true;break outer}}}}
// extremos libres -> nodos tenues (agrupa a 9 px)
for(const e of E)for(const k of ['a','b']){const p=e[k];if(!p.free)continue;let i=nodes.findIndex(n=>Math.hypot(n.x-p.x,n.y-p.y)<9);
 if(i<0){nodes.push({x:p.x,y:p.y,s:0,kind:'dangling'});i=nodes.length-1}e[k]={node:i}}
// bordes -> nodos virtuales
for(const e of E)for(const k of ['a','b']){const p=e[k];if(!p.border)continue;nodes.push({x:p.x,y:p.y,s:0,kind:'border'});e[k]={node:nodes.length-1}}
// partir en nodos interiores
let edges=E.map(e=>[e.a.node,e.b.node,e.amp]);let changed=true;
while(changed){changed=false;for(let k=0;k<edges.length;k++){const [a,b,amp]=edges[k];const A=nodes[a],B=nodes[b];const L=Math.hypot(B.x-A.x,B.y-A.y);
 for(let i=0;i<nodes.length;i++){if(i===a||i===b||nodes[i].kind==='border')continue;const n=nodes[i];const t=((n.x-A.x)*(B.x-A.x)+(n.y-A.y)*(B.y-A.y))/L;if(t<8||t>L-8)continue;
  const pe=Math.abs(-(n.x-A.x)*(B.y-A.y)+(n.y-A.y)*(B.x-A.x))/L;if(pe<2.5){edges.splice(k,1,[a,i,amp],[i,b,amp]);changed=true;break}}if(changed)break}}
const seen=new Set();edges=edges.filter(([a,b])=>{if(a===b)return false;const k=Math.min(a,b)+'-'+Math.max(a,b);if(seen.has(k))return false;seen.add(k);return true});
console.log('nodes',nodes.length,'blob',nodes.filter(n=>n.kind==='blob').length,'dangling',nodes.filter(n=>n.kind==='dangling').length,'border',nodes.filter(n=>n.kind==='border').length,'edges',edges.length);
fs.writeFileSync(__dirname+'/graph-'+f+'.json',JSON.stringify({nodes,edges}));
fs.writeFileSync(__dirname+'/gseg.json',JSON.stringify(edges.map(([a,b])=>({x0:nodes[a].x,y0:nodes[a].y,x1:nodes[b].x,y1:nodes[b].y}))));
fs.writeFileSync(__dirname+'/gnod.json',JSON.stringify(nodes.filter(n=>n.kind!=='border').map(n=>[n.x,n.y])));
