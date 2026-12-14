// Mide el fondo del original: mediana temporal de 40 cuadros (quita los elementos HUD que pasan),
// reducida a 1/6 (217×80) y suavizada (σ ≈ 4 celdas). Escribe fondo.js (RGB en base64).
//   node medir-fondo.mjs [ruta del video]
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const SRC = process.argv[2] || 'C:/Users/Adrian Salvador/Downloads/Videos Stratis/Banner Industries.mp4';
const W = 651, H = 239, F = W * H * 3;
const r = spawnSync('ffmpeg', ['-v', 'error', '-i', SRC, '-vf', `fps=5,scale=${W}:${H}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 30 });
const buf = r.stdout, N = Math.floor(buf.length / F);
const med = new Float32Array(W * H * 3), col = new Float32Array(N);
for (let k = 0; k < W * H * 3; k++) {
  for (let i = 0; i < N; i++) col[i] = buf[i * F + k];
  col.sort(); med[k] = col[N >> 1];
}
const GW = 217, GH = 80, g = new Float32Array(GW * GH * 3);
for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) for (let c = 0; c < 3; c++) {
  let s = 0, n = 0;
  for (let yy = Math.floor(y * H / GH); yy < Math.floor((y + 1) * H / GH); yy++)
    for (let xx = Math.floor(x * W / GW); xx < Math.floor((x + 1) * W / GW); xx++) { s += med[(yy * W + xx) * 3 + c]; n++; }
  g[(y * GW + x) * 3 + c] = s / n;
}
const blur = (a, sig) => {                                   // gaussiano separable, bordes replicados
  const R = Math.ceil(sig * 3), k = []; let ks = 0;
  for (let i = -R; i <= R; i++) { k.push(Math.exp(-i * i / (2 * sig * sig))); ks += k[k.length - 1]; }
  const t = new Float32Array(a.length), o = new Float32Array(a.length);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) for (let c = 0; c < 3; c++) {
    let s = 0; for (let i = -R; i <= R; i++) s += k[i + R] * a[(y * GW + Math.min(GW - 1, Math.max(0, x + i))) * 3 + c]; t[(y * GW + x) * 3 + c] = s / ks;
  }
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) for (let c = 0; c < 3; c++) {
    let s = 0; for (let i = -R; i <= R; i++) s += k[i + R] * t[(Math.min(GH - 1, Math.max(0, y + i)) * GW + x) * 3 + c]; o[(y * GW + x) * 3 + c] = s / ks;
  }
  return o;
};
const sm = blur(g, 4);
const out = Buffer.alloc(GW * GH * 3);
for (let i = 0; i < out.length; i++) out[i] = Math.round(Math.max(0, Math.min(255, sm[i])));
writeFileSync(new URL('./fondo.js', import.meta.url),
  `// Generado por medir-fondo.mjs: mediana temporal del original, ${GW}×${GH}, RGB (sin gestión de color).\n` +
  `export const FONDO = { w: ${GW}, h: ${GH}, rgb: '${out.toString('base64')}' };\n`);
console.log('cuadros', N, 'fondo.js listo');
