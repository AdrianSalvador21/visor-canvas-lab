// Color medio (exceso sobre el fondo) por zonas, original vs réplica, en t = 0, 2, 4, 6.
const fs=require('fs'),{execFileSync}=require('child_process');const W=1306,H=478,S=W*H*3;
const fd=fs.openSync(__dirname+'/../out/full.raw','r');
const rep=t=>execFileSync('ffmpeg',['-loglevel','error','-i',__dirname+'/../out/still-seq-'+t+'.png','-vf','scale=1306:478','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e8});
const Z={arriba:[0,700,40,200],medio:[0,700,200,340],abajo:[0,800,340,478]};
const zc=(b,[x0,x1,y0,y1])=>{let s=[0,0,0],n=0,q=[];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*W+x)*3;s[0]+=b[i]-7;s[1]+=b[i+1]-8;s[2]+=b[i+2]-38;n++;q.push(b[i+2])}q.sort((a,b)=>a-b);return s.map(v=>(v/n).toFixed(1)).join(',')+' p95b '+q[Math.floor(.95*q.length)]};
for(const t of (process.argv[2]||'0,2,4,6').split(',').map(Number)){const o=Buffer.alloc(S);fs.readSync(fd,o,0,S,t*30*S);const r=rep(t);
 for(const [k,z] of Object.entries(Z))console.log('t'+t,k.padEnd(7),'orig',zc(o,z).padEnd(24),'repl',zc(r,z));}
