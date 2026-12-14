// Reconstruye la animación fuente M (151 cuadros, periódica) a partir del video:
// tau < 100 -> cuadro tau; tau >= 100 -> cuadro tau + 89. Guarda out/M.raw y una imagen de cortes temporales.
const fs = require('fs'); const W = 1282, H = 476, FS = W * H * 3;
const b = fs.readFileSync(__dirname + '/../out/full.raw');
const NM = 151, out = Buffer.alloc(NM * FS);
for (let t = 0; t < NM; t++) { const f = t < 100 ? t : t + 89; b.copy(out, t * FS, f * FS, (f + 1) * FS); }
fs.writeFileSync(__dirname + '/../out/M.raw', out);
const xs = [100, 300, 500, 700, 900, 1100, 1250], N = 2 * NM, gap = 6, OW = xs.length * (N + gap), img = Buffer.alloc(OW * H * 3, 255);
xs.forEach((x, k) => { for (let tt = 0; tt < N; tt++) { const t = tt % NM; for (let y = 0; y < H; y++) { let s = 0; for (let dx = -3; dx <= 3; dx++) s += out[t * FS + (y * W + x + dx) * 3 + 2]; s /= 7; const v = Math.max(0, Math.min(255, (s - 26) * 5)); const o = (y * OW + k * (N + gap) + tt) * 3; img[o] = v * 0.3; img[o + 1] = v * 0.6; img[o + 2] = v; } } });
fs.writeFileSync(__dirname + '/../out/mslice.raw', img); console.log(OW, H);
