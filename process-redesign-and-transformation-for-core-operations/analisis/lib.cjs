const fs=require('fs');const W=1300,H=478,N=W*H;
const b=fs.readFileSync(__dirname+'/rgb.raw');const bg=new Float32Array(fs.readFileSync(__dirname+'/bg.f32').buffer.slice(0));
// luz de un cuadro: intensidad lineal L estimada desde dR (con saturación MR=75) y dG (MG=95, COL 0.6)
function light(f){const L=new Float32Array(N);for(let p=0;p<N;p++){const dr=Math.max(0,b[(f*N+p)*3]-bg[p*3]),dg=Math.max(0,b[(f*N+p)*3+1]-bg[p*3+1]);
 const lr=-75*Math.log(1-Math.min(0.95,dr/75)), lg=-95*Math.log(1-Math.min(0.95,dg/95))/0.6; L[p]=0.5*(lr+lg);}return L;}
function blur(A,s){const r=Math.ceil(3*s),k=[];let ks=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*s*s));k.push(v);ks+=v}
 const T=new Float32Array(N),O=new Float32Array(N);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=0;for(let i=-r;i<=r;i++){const xx=Math.min(W-1,Math.max(0,x+i));a+=A[y*W+xx]*k[i+r]}T[y*W+x]=a/ks}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=0;for(let i=-r;i<=r;i++){const yy=Math.min(H-1,Math.max(0,y+i));a+=T[yy*W+x]*k[i+r]}O[y*W+x]=a/ks}return O}
function samp(A,x,y){x=Math.min(W-1.001,Math.max(0,x));y=Math.min(H-1.001,Math.max(0,y));const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,p=y0*W+x0;
 return A[p]*(1-fx)*(1-fy)+A[p+1]*fx*(1-fy)+A[p+W]*(1-fx)*fy+A[p+W+1]*fx*fy}
module.exports={W,H,N,b,bg,light,blur,samp,F:b.length/(N*3)};
