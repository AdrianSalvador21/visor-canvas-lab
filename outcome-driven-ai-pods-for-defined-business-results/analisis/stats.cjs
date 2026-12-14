const fs=require("fs");const W=1302,H=478,F=W*H*3;const all=fs.readFileSync("out/all.rgb");const N=all.length/F;
const cx=650.5,cy=238.5;
for(const fi of [0,60,120,180,239]){const b=all.subarray(fi*F,(fi+1)*F);const L=[];let s=[0,0,0];
 for(let i=0;i<W*H;i++){const r=b[i*3],g=b[i*3+1],bb=b[i*3+2];s[0]+=r;s[1]+=g;s[2]+=bb;L.push((r*0.2126+g*0.7152+bb*0.0722))}
 const idx=[...L.keys()].sort((a,c)=>L[a]-L[c]);const P=p=>{const i=idx[Math.floor(p*(idx.length-1))];return [b[i*3],b[i*3+1],b[i*3+2]].join(",")+"("+L[i].toFixed(0)+")"};
 console.log("f"+fi,"mean",s.map(v=>(v/(W*H)).toFixed(1)).join(","),"p1",P(0.01),"p5",P(.05),"p20",P(.2),"p50",P(.5),"p90",P(.9),"p99",P(.99),"p999",P(.999),"max",P(1));}
// mean luma over time
let o="";for(let fi=0;fi<N;fi+=6){const b=all.subarray(fi*F,(fi+1)*F);let s=0;for(let i=0;i<W*H*3;i+=3)s+=b[i]*.2126+b[i+1]*.7152+b[i+2]*.0722;o+=(fi/30).toFixed(1)+":"+(s/(W*H)).toFixed(1)+" "}console.log(o);
