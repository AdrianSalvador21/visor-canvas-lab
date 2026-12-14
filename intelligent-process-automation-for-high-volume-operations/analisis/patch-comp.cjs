// Reemplaza el bloque del modelo en composition.html por el campo de alturas ajustado (malla B-spline).
// Uso: node analisis/patch-comp.cjs out/fine/f-XX.json
const fs = require('fs');
const J = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const r4 = (a) => a.map((v) => +v.toFixed(4));
const model = { cam: J.cam, xr: J.xr, zr: J.zr, GX: J.GX, GZ: J.GZ, S: r4(J.S), Cc: r4(J.Cc), Ds: r4(J.Ds) };
const p = __dirname + '/../composition.html';
let s = fs.readFileSync(p, 'utf8');
const a = s.indexOf('// @@MODELO@@'), b = s.indexOf('// @@FIN@@');
s = s.slice(0, a) + '// @@MODELO@@\nconst MODEL = ' + JSON.stringify(model) + ';\n' + s.slice(b);
fs.writeFileSync(p, s); console.log('ok', J.GX, J.GZ, J.loss);
