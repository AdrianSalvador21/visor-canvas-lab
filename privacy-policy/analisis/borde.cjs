// Borde superior de la superficie (primera fila con azul > fondo+18, suavizado 9 px) por x y por tiempo,
// y fila del máximo brillo (cresta principal) en la mitad superior.
const fs=require('fs');const W=1306,H=478,S=W*H*3;
const fd=fs.openSync(__dirname+'/../out/full.raw','r');const buf=Buffer.alloc(S);
const xs=[60,200,350,500,650,800];
console.log('t   '+xs.map(x=>('x'+x).padStart(9)).join(''));
for(let f=0;f<240;f+=15){fs.readSync(fd,buf,0,S,f*S);
 const row=xs.map(x=>{const prof=[];for(let y=0;y<H;y++){let s=0;for(let xx=x-4;xx<=x+4;xx++)s+=buf[(y*W+xx)*3+2]-38;prof.push(s/9)}
  let top=-1;for(let y=0;y<H;y++)if(prof[y]>18){top=y;break}
  let pm=0,py=-1;for(let y=0;y<H;y++)if(prof[y]>pm){pm=prof[y];py=y}
  return (top+'/'+py).padStart(9)});
 console.log((f/30).toFixed(1).padEnd(4)+row.join(''));}
