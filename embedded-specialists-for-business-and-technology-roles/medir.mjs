// Mide el original y genera medidas.js (amplitudes de cada elemento en el tiempo + tabla de color).
//   node medir.mjs [--video "<ruta al mp4 original>"]
// Lee la ida del boomerang (0..4 s), una muestra cada 2 cuadros (61 muestras), y para cada muestra:
//   1. exceso de azul sobre el fondo (41) menos la base fija hecha a mano (modelo.mjs);
//   2. amplitud a lo largo de cada una de las dos barras de LED, cada 5 px (fila de la barra menos lo que está justo arriba y abajo);
//   3. amplitud de cada bokeh nítido (núcleo doble menos el anillo de alrededor);
//   4. lo que queda (resplandor desenfocado), con la rejilla de gaussianas: mínimos cuadrados (SART) cada 3 px.
// También mide la tabla azul -> (r, g) de todos los píxeles, para colorear igual que el original.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { REF, BG_BLUE, NT, hexK, base, BARS, NB, BSTEP, BH, barK, HEXES, HOFF, GL, GOFF, GSC, gaussK, glCenter } from './modelo.mjs';

const argOf = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const VIDEO = argOf('--video', 'C:/Users/Adrian Salvador/Downloads/Videos Stratis/Banner Embedded Specialists For Business And Technology Roles.mp4');
const W = REF.w, H = REF.h, F = W * H * 3;

let raw;
if (existsSync(here('./out/fwd.rgb'))) raw = readFileSync(here('./out/fwd.rgb'));
else {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', VIDEO, '-vf', 'trim=end=4.05', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 400 * 1024 * 1024 });
  raw = r.stdout;
}
console.log('cuadros leídos:', Math.floor(raw.length / F));

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BASE = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) BASE[y * W + x] = base(x, y);

// puntos de ajuste cada 3 px y, para cada uno, las gaussianas que lo cubren con su peso
const NG = GL.nc * GL.nr;
const PTS = [], PW = [];
for (let y = 1; y < H; y += 3) for (let x = 1; x < W; x += 3) {
  const L = [], i0 = Math.round((x - GL.ox) / GL.d), j0 = Math.round((y - GL.oy) / GL.d);
  for (let j = j0 - 2; j <= j0 + 2; j++) for (let i = i0 - 2; i <= i0 + 2; i++) {
    if (i < 0 || j < 0 || i >= GL.nc || j >= GL.nr) continue;
    const [cx, cy] = glCenter(i, j), w = gaussK(x - cx, y - cy);
    if (w > 0) L.push(j * GL.nc + i, w);
  }
  PTS.push([x, y]); PW.push(L);
}

const glOut = new Uint8Array(NT * NG), barOut = new Uint8Array(NT * 2 * NB), hexOut = new Uint8Array(NT * HEXES.length);
const lutAcc = Array.from({ length: 256 }, () => [0, 0, 0]);
let errSum = 0, errN = 0;
const a = new Float32Array(NG);                            // se arranca cada muestra desde la anterior

for (let s = 0; s < NT; s++) {
  const fr = raw.subarray(s * 2 * F, s * 2 * F + F);
  const d = new Float32Array(W * H);
  for (let p = 0; p < W * H; p++) {
    const r = fr[p * 3], g = fr[p * 3 + 1], b = fr[p * 3 + 2];
    d[p] = b - BG_BLUE - BASE[p];
    const L = lutAcc[b]; L[0] += r; L[1] += g; L[2]++;
  }
  const mean = (x0, x1, y0, y1) => {
    let t = 0, n = 0;
    for (let y = clamp(Math.round(y0), 0, H - 1); y <= clamp(Math.round(y1), 0, H - 1); y++)
      for (let x = clamp(Math.round(x0), 0, W - 1); x <= clamp(Math.round(x1), 0, W - 1); x++) { t += d[y * W + x]; n++; }
    return t / n;
  };
  // 3. bokeh nítidos
  HEXES.forEach((hx, hi) => {
    const { x: mx, y: my, R } = hx, k = R / 26;
    const core = mean(mx - 6 * k, mx + 6 * k, my - 12 * k, my + 12 * k);
    const ring = (mean(mx - 50 * k, mx - 40 * k, my - 10 * k, my + 10 * k) + mean(mx + 40 * k, mx + 50 * k, my - 10 * k, my + 10 * k)
      + mean(mx - 20 * k, mx + 20 * k, my - 36 * k, my - 30 * k) + mean(mx - 20 * k, mx + 20 * k, my + 30 * k, my + 36 * k)) / 4;
    const v = clamp(Math.round(Math.max(0, (core - ring) / 2) * 2), 0, 255);
    hexOut[s * HEXES.length + hi] = v;
    for (let y = Math.max(0, my - 30); y < Math.min(H, my + 30); y++)
      for (let x = Math.max(0, mx - 45); x < Math.min(W, mx + 45); x++)
        d[y * W + x] -= (v / 2) * (hexK(x - mx + HOFF, y - my, R) + hexK(x - mx - HOFF, y - my, R));
  });
  // 2. barras
  BARS.forEach((bar, bi) => {
    for (let k = 0; k < NB; k++) {
      const xk = clamp(bar.x0 + k * BSTEP, 5, W - 6);
      const m = mean(xk - 3, xk + 3, bar.y - 12, bar.y + 12) - 0.5 * (mean(xk - 3, xk + 3, bar.y - 26, bar.y - 22) + mean(xk - 3, xk + 3, bar.y + 22, bar.y + 26));
      barOut[(s * 2 + bi) * NB + k] = clamp(Math.round(Math.max(0, m) * 2), 0, 255);
    }
    for (let y = Math.max(0, bar.y - 30); y < Math.min(H, bar.y + 30); y++)
      for (let x = 0; x < W; x++) {
        d[y * W + x] -= barK((k) => barOut[(s * 2 + bi) * NB + k] / 2, x, y, bar);
      }
  });
  // 4. resplandor: gaussianas con signo, mínimos cuadrados
  const tgt = PTS.map(([x, y]) => d[y * W + x]);
  for (let it = 0; it < (s === 0 ? 60 : 25); it++) {
    const num = new Float32Array(NG), den = new Float32Array(NG);
    for (let q = 0; q < PTS.length; q++) {
      const L = PW[q]; let M = 0, S = 0;
      for (let z = 0; z < L.length; z += 2) { M += a[L[z]] * L[z + 1]; S += L[z + 1]; }
      const rr = (tgt[q] - M) / S;
      for (let z = 0; z < L.length; z += 2) { num[L[z]] += L[z + 1] * rr; den[L[z]] += L[z + 1]; }
    }
    for (let i = 0; i < NG; i++) if (den[i] > 0) a[i] = clamp(a[i] + 1.0 * num[i] / den[i], -GOFF / GSC, (255 - GOFF) / GSC);
  }
  for (let i = 0; i < NG; i++) glOut[s * NG + i] = clamp(Math.round(a[i] * GSC) + GOFF, 0, 255);
  for (let q = 0; q < PTS.length; q++) {
    const L = PW[q]; let M = 0; for (let z = 0; z < L.length; z += 2) M += ((glOut[s * NG + L[z]] - GOFF) / GSC) * L[z + 1];
    errSum += Math.abs(M - tgt[q]); errN++;
  }
}
console.log('error medio del resplandor (azul, puntos cada 3 px):', (errSum / errN).toFixed(2));

// tabla azul -> (r, g): media por valor de azul, suavizada (±4, ponderada por cantidad de píxeles) y monótona;
// por debajo del fondo se usa el color del fondo y por encima de lo medido se extrapola en línea recta.
const lut = new Uint8Array(256 * 4);
const sm = [];
for (let b = 0; b < 256; b++) {
  let r = 0, g = 0, n = 0;
  for (let k = -4; k <= 4; k++) { const L = lutAcc[b + k]; if (!L || L[2] < 20) continue; r += L[0]; g += L[1]; n += L[2]; }
  sm.push(n > 200 ? [r / n, g / n] : null);
}
const known = sm.map((v, b) => (v ? b : -1)).filter((b) => b >= BG_BLUE);
const hi = known[known.length - 1], lo = BG_BLUE;
for (let b = 0; b < 256; b++) {
  let r, g;
  if (b <= lo) [r, g] = sm[lo];
  else if (b <= hi && sm[b]) [r, g] = sm[b];
  else { const p0 = sm[hi - 10], p1 = sm[hi]; const k = (b - hi) / 10; r = p1[0] + (p1[0] - p0[0]) * k; g = p1[1] + (p1[1] - p0[1]) * k; }
  lut.set([clamp(r, 0, 255), clamp(g, 0, 255), b, 255], b * 4);
}
for (let b = 1; b < 256; b++) for (let c = 0; c < 2; c++) lut[b * 4 + c] = Math.max(lut[b * 4 + c], lut[(b - 1) * 4 + c]);
for (let b = 0; b < 256; b++) for (let c = 0; c < 2; c++) lut[b * 4 + c] = Math.round(lut[b * 4 + c]);
console.log('tabla de color (azul: r,g):', [41, 50, 60, 80, 100, 120, 135].map((b) => `${b}:${lut[b * 4]},${lut[b * 4 + 1]}`).join('  '));
console.log('bokeh nítidos, amplitud (azul) en t = 0, 1, 2, 3, 4 s:');
HEXES.forEach((h, hi) => console.log(`  (${h.x}, ${h.y}):`, [0, 15, 30, 45, 60].map((s) => hexOut[s * HEXES.length + hi] / 2).join(' ')));

const b64 = (u8) => Buffer.from(u8).toString('base64');
writeFileSync(here('./medidas.js'), `// Generado por medir.mjs a partir del video original. No editar a mano.
// gl: [${NT}][${GL.nr}][${GL.nc}] bytes, a = (v - ${GOFF}) / ${GSC} · bars: [${NT}][2][${NB}] y hex: [${NT}][${HEXES.length}] bytes, a = v / 2 · lut: 256 × RGBA
export const MEDIDAS = {
  gl: '${b64(glOut)}',
  bars: '${b64(barOut)}',
  hex: '${b64(hexOut)}',
  lut: '${b64(lut)}',
};
`);
console.log('medidas.js escrito');
