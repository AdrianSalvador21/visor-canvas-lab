// Desplazamiento (dx, dy) de bloques entre el cuadro f y f+2 (búsqueda exhaustiva ±8 px, canal azul).
const fs=require('fs');const W=1306,H=478,S=W*H*3;
const fd=fs.openSync(__dirname+'/../out/full.raw','r');
const get=f=>{const b=Buffer.alloc(S);fs.readSync(fd,b,0,S,f*S);const o=new Float32Array(W*H);for(let i=0;i<W*H;i++)o[i]=b[i*3+2];return o};
const blocks=[[100,120],[300,120],[100,200],[300,200],[500,200],[100,280],[300,280],[500,280],[100,360],[300,360],[500,360],[700,380],[300,440]];
const B=40;
for(const f of [0,30,60,90,120,150,180,210]){const a=get(f),c=get(f+2);
 const out=blocks.map(([x,y])=>{let var_=0;for(let j=0;j<B;j++)for(let i=0;i<B;i++){var_+=Math.abs(a[(y+j)*W+x+i]-38)}if(var_/B/B<8)return '   .   ';
  let best=1e18,bd=[0,0];for(let dy=-8;dy<=8;dy++)for(let dx=-6;dx<=6;dx++){let s=0;for(let j=0;j<B;j++)for(let i=0;i<B;i++){const d=a[(y+j)*W+x+i]-c[(y+j+dy)*W+x+i+dx];s+=d*d}if(s<best){best=s;bd=[dx,dy]}}
  return (bd[0]+','+bd[1]).padStart(7)});
 console.log('f'+String(f).padEnd(4)+out.join(''));}
console.log('bloques (x,y):',blocks.map(b=>b.join(',')).join(' '));
