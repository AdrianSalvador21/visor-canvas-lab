// compara estadísticas de la réplica (out/still-n-<t>.png) contra el original (ref/ref-<t>.png)
const {spawnSync}=require('child_process');
const raw=(f)=>spawnSync('ffmpeg',['-v','error','-i',f,'-vf','scale=1300:478','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e8}).stdout;
const tag=process.argv[2]||'-n';
for(const t of (process.argv[3]||'0,2,4,6').split(',')){const a=raw(`out/still${tag}-${t}.png`),b=raw(require('fs').existsSync(`ref/ref-${t}.png`)?`ref/ref-${t}.png`:`out/ref-${t}.png`);const N=a.length/3;
 const st=(x)=>{const m=[0,0,0];const G=[],R=[];for(let p=0;p<N;p++){for(let c=0;c<3;c++)m[c]+=x[p*3+c];G.push(x[p*3+1]);R.push(x[p*3])}G.sort((p,q)=>p-q);R.sort((p,q)=>p-q);
  return m.map(v=>(v/N).toFixed(1)).join('/')+' G p50/99/99.9 '+[.5,.99,.999].map(q=>G[Math.floor(q*N)]).join('/')+' R p99/99.9 '+[.99,.999].map(q=>R[Math.floor(q*N)]).join('/')};
 // por tercios en x: media R,G
 const thirds=(x)=>[0,1,2].map(k=>{let s=[0,0,0],n=0;for(let y=0;y<478;y++)for(let xx=k*433;xx<(k+1)*433;xx++){const p=(y*1300+xx)*3;s[0]+=x[p];s[1]+=x[p+1];s[2]+=x[p+2];n++}return s.map(v=>(v/n).toFixed(1)).join(',')}).join(' | ');
 let se=0;for(let i=0;i<a.length;i++)se+=(a[i]-b[i])**2;const psnr=10*Math.log10(255*255/(se/a.length));
 console.log('t',t,'\n  orig',st(b),'\n  repl',st(a),'\n  orig tercios',thirds(b),'\n  repl tercios',thirds(a),'\n  PSNR',psnr.toFixed(2))}
