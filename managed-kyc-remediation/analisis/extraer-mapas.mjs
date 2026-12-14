// Extrae del video original los dos mapas medidos que usa composition.html (data/).
//   1) Cuadros: ffmpeg -i "<original>.mp4" -vf "select='lt(mod(n+2\,10)\,5)'" -fps_mode passthrough -f rawvideo -pix_fmt rgb24 out/sel.raw
//      (5 cuadros alrededor de cada cuadro clave n = 10k: 24 claves, una cada 1/3 s)
//   2) node analisis/extraer-mapas.mjs   -> data/luz.png, data/flujo.png y data/textura.png
//
// data/luz.png  : la luz de baja frecuencia (promedio por celda de ~8 px, media de los 5 cuadros), 163×60 por clave,
//                 24 claves en mosaico 6×4 (978×240). Es la "envolvente" de las cintas de luz.
// data/flujo.png: la orientación de las fibras (tensor de estructura por celda de ~24.6 px, suavizado), 53×20 por clave,
//                 en mosaico 6×4 (318×80). R,G = (cos 2θ, sin 2θ)·coherencia en 0..255 (128 = 0); B = coherencia.
// data/textura.png: cuánto se notan las fibras (contraste relativo del detalle fino), 53×20 por clave, mosaico 6×4, gris:
//                 A = desvío del detalle (G+B menos su promedio en 13×13 px) / luz media sobre el fondo; se guarda A·400.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const W = 1302, H = 478, FR = W * H * 3, NK = 24;
const fd = fs.openSync(here('../out/sel.raw'), 'r');
const idx = (n) => 5 * Math.floor((n + 2) / 10) + ((n + 2) % 10) - 2;   // posición del cuadro n en sel.raw
const frame = (n) => { const b = Buffer.alloc(FR); fs.readSync(fd, b, 0, FR, idx(((n % 240) + 240) % 240) * FR); return b; };

const LW = 163, LH = 60, FW = 53, FH = 20, TX = 6;
const luz = Buffer.alloc(LW * TX * LH * 4 * 3), flujo = Buffer.alloc(FW * TX * FH * 4 * 3), textura = Buffer.alloc(FW * TX * FH * 4);
const BGG = 11 + 37;                                       // G+B del fondo medido

for (let k = 0; k < NK; k++) {
  const frames = [-2, -1, 0, 1, 2].map((d) => frame(10 * k + d));
  // ---- luz: promedio por celda ----
  const acc = new Float64Array(LW * LH * 3), cnt = new Float64Array(LW * LH);
  for (const b of frames) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = Math.min(LH - 1, Math.floor(y * LH / H)) * LW + Math.min(LW - 1, Math.floor(x * LW / W)), i = 3 * (y * W + x);
    acc[3 * c] += b[i]; acc[3 * c + 1] += b[i + 1]; acc[3 * c + 2] += b[i + 2]; cnt[c]++;
  }
  const tx = (k % TX), ty = Math.floor(k / TX);
  for (let cy = 0; cy < LH; cy++) for (let cx = 0; cx < LW; cx++) {
    const c = cy * LW + cx, o = 3 * ((ty * LH + cy) * LW * TX + tx * LW + cx);
    for (let j = 0; j < 3; j++) luz[o + j] = Math.round(acc[3 * c + j] / cnt[c]);
  }
  // ---- flujo: tensor de estructura sobre G+B ----
  const jxx = new Float64Array(FW * FH), jyy = new Float64Array(FW * FH), jxy = new Float64Array(FW * FH);
  const hv = new Float64Array(FW * FH), hm = new Float64Array(FW * FH), hn = new Float64Array(FW * FH);
  for (const b of frames) {
    const g = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) g[i] = b[3 * i + 1] + b[3 * i + 2];
    // detalle fino: g menos su promedio en una ventana de 13×13 (imagen integral)
    const I = new Float64Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++) { let row = 0; for (let x = 0; x < W; x++) { row += g[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + row; } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const x0 = Math.max(0, x - 6), x1 = Math.min(W, x + 7), y0 = Math.max(0, y - 6), y1 = Math.min(H, y + 7);
      const m = (I[y1 * (W + 1) + x1] - I[y0 * (W + 1) + x1] - I[y1 * (W + 1) + x0] + I[y0 * (W + 1) + x0]) / ((x1 - x0) * (y1 - y0));
      const c = Math.min(FH - 1, Math.floor(y * FH / H)) * FW + Math.min(FW - 1, Math.floor(x * FW / W));
      hv[c] += (g[y * W + x] - m) ** 2; hm[c] += Math.max(0, m - BGG); hn[c]++;
    }
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const gx = g[y * W + x + 1] - g[y * W + x - 1], gy = g[(y + 1) * W + x] - g[(y - 1) * W + x];
      const c = Math.min(FH - 1, Math.floor(y * FH / H)) * FW + Math.min(FW - 1, Math.floor(x * FW / W));
      jxx[c] += gx * gx; jyy[c] += gy * gy; jxy[c] += gx * gy;
    }
  }
  // suavizado gaussiano de los tensores (σ = 1.2 celdas) para rellenar celdas sin fibras claras
  const sm = (a) => {
    const o = new Float64Array(a.length), R = 3, s2 = 2 * 1.2 * 1.2;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      let s = 0, ws = 0;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        const yy = y + dy, xx = x + dx; if (yy < 0 || yy >= FH || xx < 0 || xx >= FW) continue;
        const w = Math.exp(-(dx * dx + dy * dy) / s2); s += a[yy * FW + xx] * w; ws += w;
      }
      o[y * FW + x] = s / ws;
    }
    return o;
  };
  const sxx = sm(jxx), syy = sm(jyy), sxy = sm(jxy);
  const amp = sm(Float64Array.from(hv, (v, c) => Math.sqrt(v / hn[c]) / (hm[c] / hn[c] + 4)));
  for (let cy = 0; cy < FH; cy++) for (let cx = 0; cx < FW; cx++) {
    const c = cy * FW + cx, a = sxx[c] - syy[c], bb = 2 * sxy[c], tr = sxx[c] + syy[c] + 1e-9;
    const coh = Math.sqrt(a * a + bb * bb) / tr;
    // gradiente dominante en ángulo φ (2φ = atan2(bb, a)); la fibra va a 90°: 2θ = 2φ + π
    const c2 = -a / Math.sqrt(a * a + bb * bb + 1e-9), s2 = -bb / Math.sqrt(a * a + bb * bb + 1e-9);
    const o = 3 * ((ty * FH + cy) * FW * TX + tx * FW + cx);
    flujo[o] = Math.round(128 + 127 * c2 * Math.min(1, coh * 2)); flujo[o + 1] = Math.round(128 + 127 * s2 * Math.min(1, coh * 2)); flujo[o + 2] = Math.round(255 * coh);
    textura[(ty * FH + cy) * FW * TX + tx * FW + cx] = Math.min(255, Math.round(400 * amp[c]));
  }
  process.stdout.write(`clave ${k}\n`);
}
const png = (buf, w, h, out, fmt = 'rgb24') => {
  fs.writeFileSync(here('../out/tmp.raw'), buf);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', fmt, '-s', `${w}x${h}`, '-i', here('../out/tmp.raw'), '-frames:v', '1', out]);
  if (r.status !== 0) throw new Error(r.stderr.toString());
};
png(luz, LW * TX, LH * 4, here('../data/luz.png'));
png(flujo, FW * TX, FH * 4, here('../data/flujo.png'));
png(textura, FW * TX, FH * 4, here('../data/textura.png'), 'gray');
console.log('ok -> data/luz.png, data/flujo.png, data/textura.png');
