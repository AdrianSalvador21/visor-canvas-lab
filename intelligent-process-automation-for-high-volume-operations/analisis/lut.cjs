// Curva de brillo por igualación de histograma: densidad de la réplica (?raw) contra el azul del original.
// Uso: node analisis/lut.cjs   (antes: node render.mjs --stills 0,1,2,3 --size 1282x476 --tag -raw --query raw)
// Escribe la LUT en composition.html (bloque @@LUT@@).
const fs = require('fs'); const { spawnSync } = require('child_process');
const W = 1282, H = 476, FS = W * H * 3, here = __dirname + '/../';
const full = fs.readFileSync(here + 'out/full.raw');
const mine = [], orig = [];
for (const t of [0, 1, 2, 3]) {
  const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-i', here + `out/still-raw-${t}.png`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1e8 }).stdout;
  for (let i = 0; i < W * H; i++) { mine.push(r[i * 3] + Math.random() - 0.5); orig.push(full[t * 30 * FS + i * 3 + 2] - 28); }
}
mine.sort((a, b) => a - b); orig.sort((a, b) => a - b);
const n = mine.length;
const lut = [];
for (let k = 0; k <= 32; k++) {
  const v = k * 0.25 / 8 * 255;               // valor raw de u = k/4
  let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (mine[m] < v) lo = m + 1; else hi = m; }
  const q = Math.min(n - 1, lo);
  lut.push(Math.max(0, orig[q]));
}
// monótona y extrapolada por arriba con la última pendiente
for (let k = 1; k <= 32; k++) lut[k] = Math.max(lut[k], lut[k - 1]);
const out = lut.map((v) => +v.toFixed(1));
console.log(JSON.stringify(out));
const p = here + 'composition.html'; let s = fs.readFileSync(p, 'utf8');
const a = s.indexOf('// @@LUT@@'), b = s.indexOf('// @@FINLUT@@');
s = s.slice(0, a) + '// @@LUT@@\nconst LUT = ' + JSON.stringify(out) + ';\n' + s.slice(b);
fs.writeFileSync(p, s);
