const {W,H,N,light,bg}=require('./lib.cjs');const {fit}=require('./fit.cjs');const fs=require('fs');
const f=+process.argv[2];const g=require('./graph-'+f+'.json');const L=light(f);
let e0=0;for(let p=0;p<N;p++)e0+=L[p]*L[p];
console.time('fit');const r=fit(g.nodes,g.edges,L);console.timeEnd('fit');
let e1=0;for(let p=0;p<N;p++)e1+=r.R[p]*r.R[p];console.log('rms L',Math.sqrt(e0/N).toFixed(2),'-> resid',Math.sqrt(e1/N).toFixed(2));
// imagen del residuo positivo aclarado
const img=Buffer.alloc(N*3);for(let p=0;p<N;p++){const v=Math.max(0,Math.min(255,r.R[p]*4));const m=Math.max(0,Math.min(255,(L[p]-r.R[p])*4));img[p*3]=v;img[p*3+1]=m;img[p*3+2]=Math.max(0,Math.min(255,-r.R[p]*4))}
fs.writeFileSync(__dirname+'/res.ppm',Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),img]));
fs.writeFileSync(__dirname+'/fit-'+f+'.json',JSON.stringify({ea:r.ea,na:r.na}));
const ea=r.ea.map(a=>a.map(v=>+v.toFixed(1)));console.log(ea.slice(0,20).join(' | '));
