// lee la salida de calib y actualiza GAIN en composition.html (amortiguado)
const fs=require("fs");const txt=fs.readFileSync(0,"utf8");const f="composition.html";let s=fs.readFileSync(f,"utf8");
const m=s.match(/\/\/ @@GAIN@@\nconst GAIN = (\{.*\});\n\/\/ @@FIN GAIN@@/);const G=Function("return "+m[1])();
for(const line of txt.split("\n")){const r=line.match(/^(\w+)\s+orig\s+([\d.]+)\s+repl\s+([\d.]+)\s+ratio/);if(!r||r[1].startsWith("gap"))continue;
 const ratio=+r[3]/Math.max(0.01,+r[2]);if(!(ratio>0))continue;G[r[1]]=+((G[r[1]]||1)*Math.pow(1/ratio,0.85)).toFixed(3)}
s=s.replace(m[0],"// @@GAIN@@\nconst GAIN = "+JSON.stringify(G).replace(/"/g,"").replace(/,/g,", ")+";\n// @@FIN GAIN@@");fs.writeFileSync(f,s);console.log(G);
