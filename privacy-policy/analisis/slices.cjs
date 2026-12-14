// Tiras temporales: columna x fija (cada cuadro = 2 px de ancho) -> out/slice-x<X>.ppm ; fila y fija -> out/row-y<Y>.ppm
const fs=require('fs');const W=1306,H=478,N=240,S=W*H*3;
const fd=fs.openSync(__dirname+'/../out/full.raw','r');const buf=Buffer.alloc(S);
const xs=[100,300,500,700],ys=[120,250,380];
const cols=xs.map(()=>Buffer.alloc(N*2*H*3)),rows=ys.map(()=>Buffer.alloc(W*N*3));
for(let f=0;f<N;f++){fs.readSync(fd,buf,0,S,f*S);
 xs.forEach((x,k)=>{for(let y=0;y<H;y++)for(let d=0;d<2;d++)for(let c=0;c<3;c++)cols[k][(y*N*2+f*2+d)*3+c]=Math.min(255,buf[(y*W+x)*3+c]*2)});
 ys.forEach((y,k)=>{buf.copy(rows[k],f*W*3,y*W*3,(y+1)*W*3)});}
const ppm=(n,w,h,b)=>fs.writeFileSync(__dirname+'/../out/'+n,Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`),b]));
xs.forEach((x,k)=>ppm('slice-x'+x+'.ppm',N*2,H,cols[k]));
ys.forEach((y,k)=>{for(let i=0;i<rows[k].length;i++)rows[k][i]=Math.min(255,rows[k][i]*2);ppm('row-y'+y+'.ppm',W,N,rows[k])});
