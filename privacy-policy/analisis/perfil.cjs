// Perfil vertical: exceso de azul medio (x 0..700) por bandas de 24 px, original vs réplica (out/still-seq-<t>.png).
// También media y p99 del azul de todo el cuadro.
const fs=require('fs'),{execFileSync}=require('child_process');const W=1306,H=478,S=W*H*3;
const fd=fs.openSync(__dirname+'/../out/full.raw','r');
const rep=t=>execFileSync('ffmpeg',['-loglevel','error','-i',__dirname+'/../out/still-seq-'+t+'.png','-vf','scale=1306:478','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e8});
const prof=b=>{const o=[];for(let y0=0;y0<H;y0+=24){let s=0,n=0;for(let y=y0;y<Math.min(H,y0+24);y++)for(let x=0;x<700;x++){s+=b[(y*W+x)*3+2]-38;n++}o.push(Math.round(s/n))}return o};
const glob=b=>{const v=[];let m=[0,0,0];for(let i=0;i<W*H;i++){for(let c=0;c<3;c++)m[c]+=b[i*3+c];v.push(b[i*3+2])}v.sort((a,b)=>a-b);return 'media '+m.map(x=>(x/W/H).toFixed(1)).join(',')+' p99b '+v[Math.floor(.99*v.length)]};
for(let t=0;t<8;t++){const o=Buffer.alloc(S);fs.readSync(fd,o,0,S,t*30*S);const r=rep(t);
 console.log('t'+t+' orig '+prof(o).map(v=>String(v).padStart(3)).join('')+'  '+glob(o));
 console.log('   repl '+prof(r).map(v=>String(v).padStart(3)).join('')+'  '+glob(r));}
