const {W,H,N,light}=require('./lib.cjs');const {fit}=require('./fit.cjs');const fs=require('fs');
const T=require('./'+process.argv[2]);const frames=process.argv[3].split(',').map(Number);
const imgs=[];
for(const f of frames){const nodes=T.traj.map(tr=>({x:tr[f][0],y:tr[f][1]}));const L=light(f);const r=fit(nodes,T.edges,L,40);
 let e0=0,e1=0,pos=0;for(let p=0;p<N;p++){e0+=L[p]*L[p];e1+=r.R[p]*r.R[p];if(r.R[p]>0)pos+=r.R[p]}
 console.log('f',f,'rms',Math.sqrt(e0/N).toFixed(2),'->',Math.sqrt(e1/N).toFixed(2),'resid+ media',(pos/N).toFixed(2));
 const img=Buffer.alloc(N*3);for(let p=0;p<N;p++){img[p*3]=Math.max(0,Math.min(255,r.R[p]*4));img[p*3+1]=Math.max(0,Math.min(255,(L[p]-r.R[p])*4));img[p*3+2]=Math.max(0,Math.min(255,-r.R[p]*4))}
 fs.writeFileSync(__dirname+'/res-'+f+'.ppm',Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),img]));}
