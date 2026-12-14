// blobs por DoG (1.2 - 3.5) en un cuadro, descartando estructuras alargadas (líneas gruesas) con el Hessiano
const {W,H,N,light,blur,samp}=require('./lib.cjs');const fs=require('fs');
const f=+process.argv[2]||0;const L=light(f);const S1=blur(L,1.2),S2=blur(L,3.5),SH=blur(L,2.0);
const D=new Float32Array(N);for(let p=0;p<N;p++)D[p]=S1[p]-S2[p];
const out=[];
for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const v=D[y*W+x];if(v<6)continue;let mx=true;
 for(let dy=-5;dy<=5&&mx;dy++)for(let dx=-5;dx<=5;dx++){const yy=y+dy,xx=x+dx;if(yy<0||xx<0||yy>=H||xx>=W||(!dx&&!dy))continue;if(D[yy*W+xx]>v){mx=false;break}}
 if(!mx)continue;
 const h=2,c=samp(SH,x,y);const xx=(samp(SH,x+h,y)-2*c+samp(SH,x-h,y)),yy=(samp(SH,x,y+h)-2*c+samp(SH,x,y-h)),xy=(samp(SH,x+h,y+h)-samp(SH,x-h,y+h)-samp(SH,x+h,y-h)+samp(SH,x-h,y-h))/4;
 const tr=xx+yy,dt=Math.sqrt((xx-yy)*(xx-yy)/4+xy*xy);const l1=tr/2-dt,l2=tr/2+dt;const iso=l1<0?Math.max(0,-l2)/(-l1):0;
 // centroide subpíxel
 let sx=0,sy=0,sw=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const yy2=y+dy,xx2=x+dx;if(yy2<0||xx2<0||yy2>=H||xx2>=W)continue;const w=Math.max(0,D[yy2*W+xx2]-v*0.5);sx+=w*xx2;sy+=w*yy2;sw+=w}
 out.push([+(sx/sw).toFixed(2),+(sy/sw).toFixed(2),+v.toFixed(1),+S1[y*W+x].toFixed(1),+iso.toFixed(2)])}
out.sort((a,b)=>b[2]-a[2]);
fs.writeFileSync(__dirname+'/blob-'+f+'.json',JSON.stringify(out));
console.log(out.filter(o=>o[2]>=15).map(o=>o[0].toFixed(0)+','+o[1].toFixed(0)+':'+o[2]+'/'+o[4]).join(' '));
