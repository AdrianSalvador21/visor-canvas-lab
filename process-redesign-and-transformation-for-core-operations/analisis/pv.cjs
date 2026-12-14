const {spawnSync}=require('child_process');
const g=(f)=>spawnSync('ffmpeg',['-v','error','-i',f,'-vf','scale=325:120','-f','rawvideo','-pix_fmt','gray','-'],{maxBuffer:1e8}).stdout;
const d=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=(a[i]-b[i])**2;return Math.sqrt(s/a.length)};
for(const [f0,f1] of [[114,126]]){const fr=[];for(let f=f0;f<=f1;f++)fr.push(g(`out/still-p-${(f/30).toFixed(4).replace(/0+$/,'').replace(/\.$/,'')}.png`));const r=[];for(let i=1;i<fr.length;i++)r.push(d(fr[i],fr[i-1]).toFixed(2));console.log(f0,r.join(' '))}
