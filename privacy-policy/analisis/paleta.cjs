// Paleta y brillo por cuadro del original a tamaño completo.
const fs=require('fs');const W=1306,H=478,S=W*H*3;
const fd=fs.openSync(__dirname+'/../out/full.raw','r');const buf=Buffer.alloc(S);
const frames=(process.argv[2]||'0,30,60,90,120,150,180,210,239').split(',').map(Number);
for(const f of frames){fs.readSync(fd,buf,0,S,f*S);
 const ch=[[],[],[]];let m=[0,0,0];const hist=new Map();
 for(let i=0;i<W*H;i++){for(let c=0;c<3;c++){ch[c].push(buf[i*3+c]);m[c]+=buf[i*3+c]}const k=buf[i*3]+','+buf[i*3+1]+','+buf[i*3+2];hist.set(k,(hist.get(k)||0)+1)}
 const pc=(a,p)=>{const s=Float64Array.from(a).sort();return s[Math.floor(p*(s.length-1))]};
 const top=[...hist].sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]+'('+(x[1]/W/H*100).toFixed(1)+'%)');
 console.log('f',f,'media',m.map(x=>(x/W/H).toFixed(1)).join(','),'p50',ch.map(a=>pc(a,.5)).join(','),'p90',ch.map(a=>pc(a,.9)).join(','),'p99',ch.map(a=>pc(a,.99)).join(','),'max',ch.map(a=>pc(a,1)).join(','),'top',top.join(' '));
}
