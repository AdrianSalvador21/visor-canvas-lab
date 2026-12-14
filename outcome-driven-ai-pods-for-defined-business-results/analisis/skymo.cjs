const fs=require("fs");const W=1302,H=478,F=W*H*3;const all=fs.readFileSync("out/all.rgb");const N=all.length/F;
const cx=650.5,cy=238.5;const rhos=process.argv[2].split(",").map(Number);const SW=300;const bg=[8,10,35];
const out=Buffer.alloc(SW*rhos.length*N*3);
const rots=[];for(let k=0;k<3;k++){const a=k*2*Math.PI/3;rots.push([Math.cos(a),Math.sin(a)])}
rhos.forEach((r0,ri)=>{const maps=[];for(let j=0;j<SW;j++){const s=j/(SW-1);const ids=[];for(let r=r0-3;r<=r0+3;r++){const px=r*(1-s)+r/2*s,py=-(r*Math.sqrt(3)/2)*s;
 for(const [c,sn] of rots)for(const m of [1,-1]){const x0=px,y0=py*m;const x=x0*c-y0*sn,y=x0*sn+y0*c;const X=Math.round(cx+x),Y=Math.round(cy+y);if(X<0||Y<0||X>=W||Y>=H)continue;ids.push((Y*W+X)*3)}}maps.push(ids)}
 for(let f=0;f<N;f++){const b=all.subarray(f*F,(f+1)*F);for(let j=0;j<SW;j++){const ids=maps[j];const o=((f)*SW*rhos.length+ri*SW+j)*3;if(!ids.length)continue;for(let c=0;c<3;c++){let a=0;for(const i of ids)a=Math.max(a,b[i+c]);out[o+c]=Math.max(0,Math.min(255,(a-bg[c])*3))}}}});
fs.writeFileSync("out/skymo.rgb",out);console.log(SW*rhos.length+"x"+N);
