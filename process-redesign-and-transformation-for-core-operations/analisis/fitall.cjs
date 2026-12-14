// Ajusta amplitudes en todos los cuadros seguidos (cada 5) con trayectorias suavizadas
const {light}=require('./lib.cjs');const {fit}=require('./fit.cjs');const fs=require('fs');
const T=require('./'+process.argv[2]);
const fr=Object.keys(T.traj[0]).map(Number).sort((a,b)=>a-b);
const sm=T.traj.map(tr=>{const o={};fr.forEach((f,i)=>{const a=tr[fr[Math.max(0,i-1)]],b=tr[f],c=tr[fr[Math.min(fr.length-1,i+1)]];o[f]=[(a[0]+2*b[0]+c[0])/4,(a[1]+2*b[1]+c[1])/4]});return o});
const out={frames:fr,edges:T.edges,traj:sm,ea:[],na:[]};
for(const f of fr){const nodes=sm.map(t=>({x:t[f][0],y:t[f][1]}));const r=fit(nodes,T.edges,light(f),50);out.ea.push(r.ea.map(a=>a.map(v=>+v.toFixed(2))));out.na.push(r.na.map(a=>a.map(v=>+v.toFixed(2))));process.stderr.write(f+' ')}
fs.writeFileSync(__dirname+'/all.json',JSON.stringify(out));
