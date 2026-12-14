// Construye las tablas compactas para composition.html a partir de out/all.json
const fs=require('fs');const A=require('./all.json');
const fr=A.frames;const nF=fr.length;const nE=A.edges.length,nN=A.traj.length;
const PK=[];for(let f=0;f<=120;f+=10)PK.push(f);const AK=[];for(let f=0;f<=120;f+=20)AK.push(f);
const smoothAt=(series,f,sig)=>{let s=0,w=0;fr.forEach((g,i)=>{const k=Math.exp(-((g-f)**2)/(2*sig*sig));s+=k*series[i];w+=k});return s/w};
const SIG=8; // cuadros
const edges=[];
for(let e=0;e<nE;e++){const sA=A.ea.map(x=>x[e][0]),sB=A.ea.map(x=>x[e][1]),bA=A.ea.map(x=>x[e][2]),bB=A.ea.map(x=>x[e][3]);
 const sum=a=>a.reduce((p,q)=>p+q,0);const rS=sum(sB)/(sum(sA)+sum(sB)+1e-9),rB=sum(bB)/(sum(bA)+sum(bB)+1e-9);
 const S=sA.map((v,i)=>v+sB[i]),B=bA.map((v,i)=>v+bB[i]);
 const ks=AK.map(f=>smoothAt(S,f,SIG)),kb=AK.map(f=>smoothAt(B,f,SIG));
 const energy=Math.max(...ks.map((v,i)=>v+2.4*kb[i]));
 if(energy<2.5)continue;edges.push({a:A.edges[e][0],b:A.edges[e][1],rS,rB,ks,kb})}
// nodos usados o con punto
const nodeAmp=[];for(let n=0;n<nN;n++){const s=A.na.map(x=>x[n][0]),b=A.na.map(x=>x[n][1]);nodeAmp.push({ks:AK.map(f=>smoothAt(s,f,SIG)),kb:AK.map(f=>smoothAt(b,f,SIG))})}
const used=new Set();edges.forEach(e=>{used.add(e.a);used.add(e.b)});
for(let n=0;n<nN;n++)if(Math.max(...nodeAmp[n].ks.map((v,i)=>v+3*nodeAmp[n].kb[i]))>4)used.add(n);
const ids=[...used].sort((a,b)=>a-b);const map=new Map(ids.map((n,i)=>[n,i]));
const r1=v=>Math.round(v*10)/10;
const NODES=ids.map(n=>PK.map(f=>[r1(A.traj[n][f][0]),r1(A.traj[n][f][1])]).flat());
const NAMP=ids.map(n=>[...nodeAmp[n].ks.map(v=>Math.round(Math.max(0,v))),...nodeAmp[n].kb.map(v=>Math.round(Math.max(0,v)*2)/2)]);
const EDGES=edges.map(e=>[map.get(e.a),map.get(e.b),Math.round(e.rS*100)/100,Math.round(e.rB*100)/100,...e.ks.map(v=>Math.round(Math.max(0,v)*2)/2),...e.kb.map(v=>Math.round(Math.max(0,v)*2)/2)]);
const js=`// @@DATOS@@ (generado por analisis/build.cjs; no editar a mano)
// NODES: por nodo, posición (x, y en px del cuadro de 1300×478) en los cuadros 0, 10, …, 120 del original (13 claves, cada 1/3 s).
// NAMP: por nodo, amplitud del punto nítido (σ 2.5 px) y del halo (σ 4.5 px) en los cuadros 0, 20, …, 120 (7 + 7).
// EDGES: [a, b, rampa nítida, rampa borrosa, 7 amplitudes nítidas (σ 0.9 px), 7 amplitudes borrosas (σ 2.2 px)].
window.PLEXUS = {};
window.PLEXUS.NODES = ${JSON.stringify(NODES)};
window.PLEXUS.NAMP = ${JSON.stringify(NAMP)};
window.PLEXUS.EDGES = ${JSON.stringify(EDGES)};
// @@FIN DATOS@@`;
fs.writeFileSync(__dirname+'/../data.js',js);
console.log('nodos',ids.length,'aristas',edges.length,'bytes',js.length);
