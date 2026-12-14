const {W,H,light,samp}=require('./lib.cjs');const L=light(60);
const B=require('./blob-60.json').filter(b=>b[2]>35&&b[4]>0.5).slice(0,12);
for(const b of B){const prof=[];for(let r=0;r<=8;r+=0.5){const v=[];for(let k=0;k<32;k++){const a=k/32*6.283;v.push(samp(L,b[0]+r*Math.cos(a),b[1]+r*Math.sin(a)))}v.sort((p,q)=>p-q);prof.push(v[8].toFixed(0))}console.log(b[0].toFixed(0),b[1].toFixed(0),prof.join(' '))}
