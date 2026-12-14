// desenrolla la cuña fundamental D3 a coordenadas (rho, s) para inspección
const fs=require("fs");const W=1302,H=478,F=W*H*3;
const all=fs.readFileSync("out/all.rgb");
const cx=650.5,cy=238.5;const RMAX=+process.argv[3]||760,SH=+process.argv[4]||160;
const frames=process.argv[2].split(",").map(Number);
const OW=RMAX,OH=SH*frames.length;const out=Buffer.alloc(OW*OH*3);
const rots=[];for(let k=0;k<3;k++){const a=k*2*Math.PI/3;rots.push([Math.cos(a),Math.sin(a)])}
frames.forEach((fi,row)=>{const b=all.subarray(fi*F,(fi+1)*F);
for(let j=0;j<SH;j++){const s=j/(SH-1);for(let r=0;r<OW;r++){
 // punto en la arista superior-derecha del hex de radio r: V0=(r,0), V60=(r/2, -r*sqrt3/2) (y hacia arriba = negativo)
 const px=r*(1-s)+r/2*s, py=-(r*Math.sqrt(3)/2)*s;
 let acc=[0,0,0],n=0;
 for(const [c,sn] of rots)for(const m of [1,-1]){const x0=px,y0=py*m;const x=x0*c-y0*sn,y=x0*sn+y0*c;const X=Math.round(cx+x),Y=Math.round(cy+y);if(X<0||Y<0||X>=W||Y>=H)continue;const i=(Y*W+X)*3;acc[0]+=b[i];acc[1]+=b[i+1];acc[2]+=b[i+2];n++}
 const o=((row*SH+j)*OW+r)*3;if(n){{const bg=[8,10,35];for(let k=0;k<3;k++)out[o+k]=Math.max(0,Math.min(255,(acc[k]/n-bg[k])*4))}}else{out[o]=60;out[o+1]=0;out[o+2]=60}
}}});
fs.writeFileSync("out/unwrap.rgb",out);console.log(OW+"x"+OH);
