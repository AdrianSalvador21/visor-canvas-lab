// Paso 3 (desde out/): agrupa los picos vecinos (x ±10 px, mismo momento ±0.12 s) en estelas. -> streaks2.json
import fs from 'fs';
const DUR=167/30;const S=JSON.parse(fs.readFileSync('cands2.json'));
const cd=(a,b)=>{let d=Math.abs(a-b)%DUR;return Math.min(d,DUR-d);};
S.sort((p,q)=>q.sharp-p.sharp);
const used=new Set();const st=[];
for(let i=0;i<S.length;i++){if(used.has(i))continue;const c=S[i];if(c.sharp<10)break;
 const mem=[];for(let j=i;j<S.length;j++){if(used.has(j))continue;const d=S[j];if(Math.abs(d.x-c.x)<=10&&cd(d.tc,c.tc)<0.12){mem.push(d);used.add(j);}}
 const half=mem.filter(d=>d.m>=c.m*0.5);const xs=half.map(d=>d.x);
 let wx=0,ws=0,wv=0,wL=0;for(const d of half){wx+=d.x*d.m;ws+=d.m;wv+=d.v*d.m;wL+=d.L*d.m;}
 st.push({x:+(wx/ws).toFixed(1),w:Math.max(...xs)-Math.min(...xs)+1,v:Math.round(wv/ws),tc:c.tc,m:c.m,sh:c.sharp,L:Math.round(wL/ws),n:mem.length});
}
fs.writeFileSync('streaks2.json',JSON.stringify(st));
console.log(st.length);
const h=(k,f)=>{const o={};for(const s of st){const b=f(s[k]);o[b]=(o[b]||0)+1;}return Object.entries(o).sort((a,b)=>a[0]-b[0]).map(e=>e.join(':')).join(' ');};
console.log('v',h('v',x=>Math.round(x/20)*20));console.log('w',h('w',x=>Math.min(30,x)));console.log('m',h('m',x=>Math.round(x/20)*20));console.log('L',h('L',x=>Math.round(x/25)*25));console.log('tc',h('tc',x=>Math.floor(x*2)/2));console.log('x',h('x',x=>Math.floor(x/50)*50));
const big=st.filter(s=>s.m>60);console.log('big',big.length);
console.log(st.slice(0,15).map(s=>JSON.stringify(s)).join('\n'));
