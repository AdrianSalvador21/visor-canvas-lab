const {spawnSync}=require('child_process');
const raw=(f)=>spawnSync('ffmpeg',['-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e8}).stdout;
const a=raw('out/still-n-2.png'),b=raw('ref/ref-2.png');const W=1300;
const s=(img,x,y,c)=>{const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0;const g=(xx,yy)=>img[(yy*W+xx)*3+c];return g(x0,y0)*(1-fx)*(1-fy)+g(x0+1,y0)*fx*(1-fy)+g(x0,y0+1)*(1-fx)*fy+g(x0+1,y0+1)*fx*fy};
for(const [x,y] of [[90,192],[1254,395],[749,203],[1030,121]]){for(const [n,img] of [['orig',b],['repl',a]]){const pr=[];for(let r=0;r<=7;r+=1){const v=[];for(let k=0;k<32;k++){const q=k/32*6.283;v.push(s(img,x+r*Math.cos(q),y+r*Math.sin(q),+process.argv[2]))}v.sort((p,q)=>p-q);pr.push(v[16].toFixed(0))}console.log(x,y,n,'C'+process.argv[2],pr.join(' '))}}
