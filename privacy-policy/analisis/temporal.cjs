// Estructura temporal: cuadros repetidos, ida y vuelta, periodos, diferencia consecutiva.
const fs=require('fs');const W=326,H=120,N=240,S=W*H*3;
const b=fs.readFileSync(__dirname+'/../out/small.raw');
const fr=i=>b.subarray(i*S,(i+1)*S);
const d=(a,c)=>{let s=0;const A=fr(a),B=fr(c);for(let k=0;k<S;k++){const x=A[k]-B[k];s+=x*x}return Math.sqrt(s/S)};
let cons=[];for(let i=0;i<N;i++)cons.push(d(i,(i+1)%N).toFixed(2));
console.log('consecutivas',cons.join(' '));
let pal=[];for(let t=10;t<120;t+=10)pal.push(t+':'+d(t,N-1-t).toFixed(1)+'/'+d(t,t+3).toFixed(1));
console.log('t vs N-1-t / vs t+3',pal.join(' '));
// mejor coincidencia para cada f con g>f+20
for(const f of [0,20,40,60,80,100,120,140]){let best=1e9,bg=-1;for(let g=0;g<N;g++){if(Math.abs(g-f)<15)continue;const x=d(f,g);if(x<best){best=x;bg=g}}console.log('f',f,'mejor',bg,best.toFixed(2))}
