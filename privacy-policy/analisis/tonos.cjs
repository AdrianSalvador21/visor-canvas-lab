// Colores de los puntos: exceso sobre el fondo (7,8,38) por grupos de tono.
const fs=require('fs');const W=1306,H=478,S=W*H*3;const BG=[7,8,38];
const fd=fs.openSync(__dirname+'/../out/full.raw','r');const buf=Buffer.alloc(S);
const bins={};let n=0;
for(const f of [0,60,120,180]){fs.readSync(fd,buf,0,S,f*S);
 for(let i=0;i<W*H;i++){const r=buf[i*3]-BG[0],g=buf[i*3+1]-BG[1],b=buf[i*3+2]-BG[2];if(b<35)continue;n++;
  const k=(r/b).toFixed(1)+' '+(g/b).toFixed(1);(bins[k]=bins[k]||[0,0,0,0]);bins[k][0]++;bins[k][1]+=r;bins[k][2]+=g;bins[k][3]+=b;}}
Object.entries(bins).sort((a,b)=>b[1][0]-a[1][0]).slice(0,14).forEach(([k,v])=>console.log('r/b g/b',k,(v[0]/n*100).toFixed(1)+'%','exceso medio',(v[1]/v[0]).toFixed(0),(v[2]/v[0]).toFixed(0),(v[3]/v[0]).toFixed(0)));
// por altura: proporción magenta (r/b>0.45) entre los puntos brillantes
fs.readSync(fd,buf,0,S,60*S);
for(let y0=40;y0<478;y0+=40){let m=0,t=0,sb=0;for(let y=y0;y<y0+40&&y<H;y++)for(let x=0;x<1000;x++){const i=y*W+x;const r=buf[i*3]-BG[0],b=buf[i*3+2]-BG[2];if(b<25)continue;t++;sb+=b;if(r/b>0.45)m++}console.log('y',y0,'n',t,'magenta',(m/Math.max(1,t)*100).toFixed(0)+'%','b medio',(sb/Math.max(1,t)).toFixed(0))}
