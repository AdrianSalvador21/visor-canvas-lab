// Separación horizontal entre columnas de puntos (autocorrelación) por fila y cuadro.
const fs=require('fs');const W=1306,H=478,S=W*H*3;
const fd=fs.openSync(__dirname+'/../out/full.raw','r');const buf=Buffer.alloc(S);
for(const f of [0,60,120,180]){fs.readSync(fd,buf,0,S,f*S);
 let out=[];
 for(let y=60;y<470;y+=20){for(const [x0,x1] of [[20,320],[320,620],[620,920]]){
  const row=[];for(let yy=y-3;yy<=y+3;yy++)for(let x=x0;x<x1;x++){} 
  const v=[];for(let x=x0;x<x1;x++){let s=0;for(let yy=y-2;yy<=y+2;yy++)s+=buf[(yy*W+x)*3+2];v.push(s)}
  const m=v.reduce((a,b)=>a+b)/v.length;const e=v.map(a=>a-m);const e0=e.reduce((a,b)=>a+b*b,0);
  if(e0/v.length<20){out.push('  -  ');continue}
  let best=0,bl=0;for(let l=5;l<25;l++){let s=0;for(let i=0;i+l<e.length;i++)s+=e[i]*e[i+l];s/=e0;if(s>best){best=s;bl=l}}
  out.push((bl+'/'+best.toFixed(2)).padStart(7));}
  out.push('|y'+y+'\n');}
 console.log('f',f,'\n'+out.join(' '));}
