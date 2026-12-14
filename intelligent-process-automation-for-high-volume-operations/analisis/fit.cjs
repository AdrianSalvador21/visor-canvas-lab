// Ajuste del modelo (cámara + suma de ondas) contra cuadros reducidos del original.
// Uso: node analisis/fit.cjs [iteraciones] [semilla] [archivo-inicial.json]
const fs = require('fs');
const SW = 320, SH = 119, RW = 160, RH = 59, NF = 16;
const ref0 = new Float32Array(fs.readFileSync(__dirname + '/../out/ref16.f32').buffer.slice(0));
const ref = new Float32Array(NF * RW * RH);
for (let k = 0; k < NF; k++) for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { let m = 0; for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) m += ref0[k * SW * SH + (2 * y + dy) * SW + 2 * x + dx]; ref[k * RW * RH + y * RW + x] = m / 4; }
const STEP = +process.env.STEP || 2;
const NW = +process.env.NW || 6;
function blur(a) { // caja 3x3 dos veces
  const t = new Float32Array(a.length);
  for (let p = 0; p < 2; p++) {
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { let s = 0, c = 0; for (let d = -1; d <= 1; d++) { const xx = x + d; if (xx >= 0 && xx < RW) { s += a[y * RW + xx]; c++; } } t[y * RW + x] = s / c; }
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { let s = 0, c = 0; for (let d = -1; d <= 1; d++) { const yy = y + d; if (yy >= 0 && yy < RH) { s += t[yy * RW + x]; c++; } } a[y * RW + x] = s / c; }
  }
}
const refB = new Float32Array(ref.length);
for (let k = 0; k < NF; k++) { const a = ref.slice(k * RW * RH, (k + 1) * RW * RH); blur(a); refB.set(a, k * RW * RH); }
// parámetros: cam [Hc, Dc, Tz, fov, Dz, x0], ondas [A, kx, kz, phase, m]
const MODEL = require('./model.cjs');
const render = (P, t) => MODEL.render(P, t, RW, RH, +process.env.NX || 110, +process.env.NZ || 150);
function renderOld(P, t, NX = +process.env.NX || 110, NZ = +process.env.NZ || 150) {
  const img = new Float32Array(RW * RH);
  const [Hc, Dc, Tz, fov, Dz, X0, yaw] = P.cam;
  const C = [Math.sin(yaw) * -Dc, Hc, -Dc * Math.cos(yaw)];
  const T = [0, 0, Tz];
  let f = [T[0] - C[0], T[1] - C[1], T[2] - C[2]]; let l = Math.hypot(...f); f = f.map(v => v / l);
  let r = [f[2], 0, -f[0]]; l = Math.hypot(...r); r = r.map(v => v / l); // cross(up,f)
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  const F = (RH / 2) / Math.tan(fov / 2);
  const w = 2 * Math.PI * t / (151 / 30);
  for (let i = 0; i < NX; i++) {
    const x = X0 + (i / (NX - 1) - 0.5) * 4;
    for (let j = 0; j < NZ; j++) {
      const z = (j / (NZ - 1)) * Dz - 1.0;
      let h = 0;
      for (const wv of P.waves) h += wv[0] * Math.sin(wv[1] * x + wv[2] * z - wv[4] * w + wv[3]);
      const dx = x - C[0], dy = h - C[1], dz = z - C[2];
      const Z = dx * f[0] + dy * f[1] + dz * f[2]; if (Z < 0.05) continue;
      const sx = RW / 2 + (dx * r[0] + dy * r[1] + dz * r[2]) / Z * F;
      const sy = RH / 2 - (dx * u[0] + dy * u[1] + dz * u[2]) / Z * F;
      const ix = Math.floor(sx), iy = Math.floor(sy);
      if (ix < 0 || iy < 0 || ix >= RW - 1 || iy >= RH - 1) continue;
      const fx = sx - ix, fy = sy - iy;
      const o = iy * RW + ix;
      img[o] += (1 - fx) * (1 - fy); img[o + 1] += fx * (1 - fy); img[o + RW] += (1 - fx) * fy; img[o + RW + 1] += fx * fy;
    }
  }
  return img;
}
function loss(P) {
  let sxy = 0, sxx = 0, imgs = [];
  for (let k = 0; k < NF; k += STEP) {
    const a = render(P, Math.round(k * 151 / 16) / 30); blur(a);
    // compresión suave: los pliegues se saturan en el original
    for (let i = 0; i < a.length; i++) a[i] = Math.sqrt(a[i]);
    imgs.push(a);
    const o = k * RW * RH;
    for (let i = 0; i < a.length; i++) { sxy += a[i] * refB[o + i]; sxx += a[i] * a[i]; }
  }
  let sx = 0, sy = 0, M = 0; for (let q = 0; q < imgs.length; q++) { const a = imgs[q], o = q * STEP * RW * RH; for (let i = 0; i < a.length; i++) { sx += a[i]; sy += refB[o + i]; M++; } }
  const g = (sxy - sx * sy / M) / Math.max(1e-9, sxx - sx * sx / M); const c0 = (sy - g * sx) / M;
  let e = 0;
  for (let q = 0; q < imgs.length; q++) { const k = q * STEP, a = imgs[q], o = k * RW * RH; for (let i = 0; i < a.length; i++) { const d = a[i] * g + c0 - refB[o + i]; e += d * d; } }
  return { e: e / (imgs.length * RW * RH), g };
}
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ITER = +(process.argv[2] || 2000), SEED = +(process.argv[3] || 1);
const rnd = mulberry32(SEED);
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
let P;
if (process.argv[4]) P = JSON.parse(fs.readFileSync(process.argv[4], 'utf8'));
else {
  P = { cam: [2.3, 0.93, 1.0, 0.35, 2.75, 0, 0], waves: [] };
  for (let i = 0; i < NW; i++) P.waves.push([0.12 + 0.25 * rnd(), (rnd() - 0.5) * 6, (rnd() - 0.5) * 6, rnd() * 6.28, rnd() < 0.75 ? 1 : 0]);
}
const camStep = [0.05, 0.05, 0.05, 0.02, 0.1, 0.05, 0.02];
let best = loss(P), sc = 1; if (best.g <= 0) best.e = 1e9;
console.log('inicio', best.e.toFixed(3));
for (let it = 0; it < ITER; it++) {
  const Q = JSON.parse(JSON.stringify(P));
  const which = rnd();
  if (which < 0.25) { const k = Math.floor(rnd() * 7); Q.cam[k] += gauss() * camStep[k] * sc; }
  else {
    const wv = Q.waves[Math.floor(rnd() * Q.waves.length)];
    const k = Math.floor(rnd() * 4);
    const st = [0.03, 0.25, 0.25, 0.3][k];
    wv[k] += gauss() * st * sc;
    if (rnd() < 0.02) wv[4] = 1 - wv[4];
  }
  Q.cam[3] = Math.min(1.4, Math.max(0.15, Q.cam[3]));
  if (Q.cam[0] < 0.2) continue;
  const L = loss(Q);
  if (L.e < best.e && L.g > 0) { P = Q; best = L; sc = Math.min(2, sc * 1.1); } else sc = Math.max(0.1, sc * 0.995);
  if (it % 200 === 0) console.log(it, best.e.toFixed(3), 'g', best.g.toFixed(2), 'sc', sc.toFixed(2));
}
P.gain = best.g; P.loss = best.e;
fs.writeFileSync(__dirname + `/../out/fit-${SEED}.json`, JSON.stringify(P));
console.log('final', best.e.toFixed(4), JSON.stringify(P));
// varianza del ref para referencia
let m = 0; for (const v of refB) m += v; m /= refB.length; let vv = 0; for (const v of refB) vv += (v - m) ** 2; console.log('var ref', (vv / refB.length).toFixed(3));
