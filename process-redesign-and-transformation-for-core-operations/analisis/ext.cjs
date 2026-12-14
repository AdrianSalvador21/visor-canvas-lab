// extiende los extremos de los segmentos mientras siga habiendo evidencia de línea
const {W,H,light,blur,samp}=require('./lib.cjs');const fs=require('fs');
const f=+process.argv[2]||0;const S=blur(light(f),1.3);
const segs=require('./seg-'+f+'.json');
const ev=(x,y,nx,ny)=>samp(S,x,y)-0.5*(samp(S,x+4*nx,y+4*ny)+samp(S,x-4*nx,y-4*ny));
for(const s of segs){const L=Math.hypot(s.x1-s.x0,s.y1-s.y0);const ux=(s.x1-s.x0)/L,uy=(s.y1-s.y0)/L;const nx=-uy,ny=ux;
 // amplitud media de evidencia en el segmento
 let m=0,c=0;for(let t=0;t<=L;t+=2){m+=ev(s.x0+ux*t,s.y0+uy*t,nx,ny);c++}m/=c;s.ev=+m.toFixed(2);
 const thr=Math.max(1.5,0.3*m);
 for(const sg of [-1,1]){let ex=sg<0?s.x0:s.x1,ey=sg<0?s.y0:s.y1;let last=0,gap=0;
  for(let t=1;t<400;t++){const x=ex+sg*ux*t,y=ey+sg*uy*t;if(x<0||y<0||x>W-1||y>H-1)break;
   // evidencia promedio en ventana de 5 px
   let e=0;for(let k=-2;k<=2;k++)e+=ev(x+sg*ux*k,y+sg*uy*k,nx,ny);e/=5;
   if(e>thr){last=t;gap=0}else if(++gap>10)break}
  if(sg<0){s.x0-=ux*last;s.y0-=uy*last}else{s.x1+=ux*last;s.y1+=uy*last}}
}
fs.writeFileSync(__dirname+'/seg-'+f+'.json',JSON.stringify(segs));
