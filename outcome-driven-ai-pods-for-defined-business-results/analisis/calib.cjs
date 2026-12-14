// compara series de bandas (réplica vs original). Uso: node out/calib.cjs  (requiere out/still-cal-<t>.png)
const fs=require("fs");const {execSync}=require("child_process");
const W=1302,H=478,F=W*H*3,S3=Math.sqrt(3),cx=650.5,cy=238.5;
const bands={c0:[0,20,"O"],o56:[48,60,"O"],b88:[80,96,"B"],b108:[96,120,"B"],o108:[96,120,"O"],b196:[186,206,"B"],b222:[214,228,"B"],o246:[240,252,"O"],b246:[240,252,"B"],o300:[298,336,"O"],b350:[345,355,"B"],b396:[392,402,"B"],b456:[452,460,"B"],o510:[480,540,"O"],b576:[564,586,"B"],o640:[600,670,"O"],b694:[688,700,"B"],b752:[744,760,"B"],gapB:[130,165,"B"],gapO:[360,470,"O"],gapB2:[360,450,"B"]};
const rho=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=Math.abs(x-cx),dy=Math.abs(y-cy);rho[y*W+x]=Math.max(2*dy/S3,dx+dy/S3)}
function series(b){const o={};for(const [k,[a,c,ch]] of Object.entries(bands)){let s=0,n=0;for(let i=0;i<W*H;i++){const r=rho[i];if(r<a||r>=c)continue;const R=b[i*3],B=b[i*3+2];s+=ch=="O"?Math.max(0,R-8):Math.max(0,B-35-0.3*Math.max(0,R-8));n++}o[k]=s/n}return o}
const all=fs.readFileSync("out/all.rgb");const times=[];for(let k=0;k<40;k+=Number(process.argv[2]||1))times.push(k);
const tot={};const keys=Object.keys(bands);keys.forEach(k=>tot[k]=[[],[]]);
let lum=[[],[]];
for(const k of times){const f=6*k+2;const ob=all.subarray(f*F,(f+1)*F);const t=(f/30).toFixed(4).replace(/0+$/,"").replace(/\.$/,"");
 const file="out/still-cal-"+(+(f/30).toFixed(4))+".png";const mb=execSync(`ffmpeg -loglevel error -i "${file}" -f rawvideo -pix_fmt rgb24 -`,{maxBuffer:1e8});
 const so=series(ob),sm=series(mb);keys.forEach(kk=>{tot[kk][0].push(so[kk]);tot[kk][1].push(sm[kk])});
 const L=b=>{let s=0;for(let i=0;i<W*H*3;i+=3)s+=b[i]*.2126+b[i+1]*.7152+b[i+2]*.0722;return s/(W*H)};lum[0].push(L(ob));lum[1].push(L(mb));}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const corr=(a,b)=>{const ma=mean(a),mb=mean(b);let s=0,sa=0,sb=0;for(let i=0;i<a.length;i++){s+=(a[i]-ma)*(b[i]-mb);sa+=(a[i]-ma)**2;sb+=(b[i]-mb)**2}return s/Math.sqrt(sa*sb+1e-9)};
for(const k of keys){const [o,m]=tot[k];console.log(k.padEnd(6),"orig",mean(o).toFixed(1).padStart(5),"repl",mean(m).toFixed(1).padStart(5),"ratio",(mean(m)/Math.max(.01,mean(o))).toFixed(2),"corr",corr(o,m).toFixed(2))}
console.log("luma orig",lum[0].map(v=>v.toFixed(1)).join(" "));console.log("luma repl",lum[1].map(v=>v.toFixed(1)).join(" "));
