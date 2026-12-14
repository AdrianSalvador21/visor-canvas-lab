const fs=require("fs");const W=1302,H=478,F=W*H*3;const all=fs.readFileSync("out/all.rgb");const N=all.length/F;
const cx=650.5,cy=238.5;const RM=700,SH=700;const bg=[8,10,35];
const out=new Float32Array(RM*SH*3);
const rots=[];for(let k=0;k<3;k++){const a=k*2*Math.PI/3;rots.push([Math.cos(a),Math.sin(a)])}
const map=[];for(let j=0;j<SH;j++){const s=j/(SH-1);for(let r=0;r<RM;r++){const px=r*(1-s)+r/2*s,py=-(r*Math.sqrt(3)/2)*s;const ids=[];
 for(const [c,sn] of rots)for(const m of [1,-1]){const x0=px,y0=py*m;const x=x0*c-y0*sn,y=x0*sn+y0*c;const X=Math.round(cx+x),Y=Math.round(cy+y);if(X<0||Y<0||X>=W||Y>=H)continue;ids.push((Y*W+X)*3)}map.push(ids)}}
for(let f=0;f<N;f+=3){const b=all.subarray(f*F,(f+1)*F);for(let k=0;k<map.length;k++){const ids=map[k];if(!ids.length)continue;for(let c=0;c<3;c++){let a=0;for(const i of ids)a+=b[i+c];a/=ids.length;if(a>out[k*3+c])out[k*3+c]=a}}}
const o=Buffer.alloc(RM*SH*3);for(let k=0;k<RM*SH;k++)for(let c=0;c<3;c++)o[k*3+c]=Math.max(0,Math.min(255,(out[k*3+c]-bg[c])*3));
fs.writeFileSync("out/uwmax.rgb",o);
