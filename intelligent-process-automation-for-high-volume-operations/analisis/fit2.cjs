// Ajuste no paramétrico del campo de alturas sobre una malla de control (B-spline cúbica):
//   h(x, z, tau) = S(x, z) + Cc(x, z) cos(w tau) + Ds(x, z) sin(w tau),   w = 2 pi / T (T = 151/30 s)
// con la cámara fija (ver README). Descenso por coordenadas, de malla gruesa a fina, contra
// cuadros reducidos (320x119) de la animación fuente M, con desenfoque y raíz cuadrada en el modelo.
// Uso: node analisis/fit2.cjs <salida.json> [pasadas por etapa]
//   env: STAGES='[[GX,GZ,blur,paso],...]'  INIT=archivo.json (continuar)  CAM='{"Hc":..,"Dc":..,"Tz":..,"fov":..}'
const fs = require('fs');
const OUT = process.argv[2] || __dirname + '/../out/grid.json';
const PASSES = +(process.argv[3] || 4);
const RW = 320, RH = 119, NT = +process.env.NT || 20, SW = 1282, SH = 476, FS = SW * SH * 3;
const T_SRC = 151 / 30, W0 = 2 * Math.PI / T_SRC;
const CAM = JSON.parse(process.env.CAM || '{"Hc":2.3,"Dc":0.93,"Tz":1.0,"fov":0.35}');
const X_MIN = -2.0, X_MAX = 2.0, Z_MIN = -0.3, Z_MAX = +(process.env.ZMAX || 1.75);
const NX = +process.env.PNX || 150, NZ = +process.env.PNZ || 170;

// ---- referencia: azul − fondo, bloques de 4x4 ----
const M = fs.readFileSync(__dirname + '/../out/M.raw');
const taus = Array.from({ length: NT }, (_, k) => Math.round(k * 151 / NT));
const ref = taus.map((fr) => {
  const a = new Float32Array(RW * RH);
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
    let m = 0;
    for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) m += M[fr * FS + ((y * 4 + dy) * SW + x * 4 + dx) * 3 + 2];
    a[y * RW + x] = Math.max(0, m / 16 - 29);
  }
  return a;
});
function blurN(a, n) {
  const t = new Float32Array(a.length);
  for (let p = 0; p < n; p++) {
    for (let y = 0; y < RH; y++) { const o = y * RW; for (let x = 0; x < RW; x++) { const l = x > 0 ? a[o + x - 1] : a[o + x], r = x < RW - 1 ? a[o + x + 1] : a[o + x]; t[o + x] = (l + a[o + x] + r) / 3; } }
    for (let y = 0; y < RH; y++) { const o = y * RW; for (let x = 0; x < RW; x++) { const u = y > 0 ? t[o - RW + x] : t[o + x], d = y < RH - 1 ? t[o + RW + x] : t[o + x]; a[o + x] = (u + t[o + x] + d) / 3; } }
  }
}

// ---- cámara fija: la proyección de cada punto es lineal en h ----
const C = [0, CAM.Hc, -CAM.Dc];
let f = [0, -CAM.Hc, CAM.Tz + CAM.Dc]; { const l = Math.hypot(...f); f = f.map((v) => v / l); }
const r = [1, 0, 0];
const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
const F = (RH / 2) / Math.tan(CAM.fov / 2);
const NP = NX * NZ;
const PZ0 = new Float32Array(NP), PX0 = new Float32Array(NP), PY0 = new Float32Array(NP), PU = new Float32Array(NP), PV = new Float32Array(NP);
for (let i = 0, k = 0; i < NX; i++) for (let j = 0; j < NZ; j++, k++) {
  const x = X_MIN + (X_MAX - X_MIN) * i / (NX - 1), z = Z_MIN + (Z_MAX - Z_MIN) * j / (NZ - 1);
  const d = [x - C[0], -C[1], z - C[2]];
  PZ0[k] = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
  PX0[k] = d[0] * r[0] + d[1] * r[1] + d[2] * r[2];
  PY0[k] = d[0] * u[0] + d[1] * u[1] + d[2] * u[2];
  PU[k] = i / (NX - 1); PV[k] = j / (NZ - 1);
}
const PZ1 = f[1], PX1 = r[1], PY1 = u[1];

// ---- malla de control B-spline cúbica ----
function bsw(t) { const t2 = t * t, t3 = t2 * t; return [(1 - 3 * t + 3 * t2 - t3) / 6, (4 - 6 * t2 + 3 * t3) / 6, (1 + 3 * t + 3 * t2 - 3 * t3) / 6, t3 / 6]; }
function makeGrid(GX, GZ) { // GX x GZ celdas -> (GX+3) x (GZ+3) coeficientes
  const KX = GX + 3, KZ = GZ + 3, idx = new Int32Array(NP * 16), w = new Float32Array(NP * 16);
  for (let k = 0; k < NP; k++) {
    const sx = Math.min(GX - 1e-6, PU[k] * GX), sz = Math.min(GZ - 1e-6, PV[k] * GZ), ix = Math.floor(sx), iz = Math.floor(sz);
    const wx = bsw(sx - ix), wz = bsw(sz - iz);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { idx[k * 16 + a * 4 + b] = (ix + a) * KZ + iz + b; w[k * 16 + a * 4 + b] = wx[a] * wz[b]; }
  }
  return { GX, GZ, KX, KZ, idx, w, S: new Float32Array(KX * KZ), Cc: new Float32Array(KX * KZ), Ds: new Float32Array(KX * KZ) };
}
let BL = 3;
const refB = () => ref.map((a) => { const b = a.slice(); blurN(b, BL); return b; });
let REFB = refB();
const cosT = taus.map((fr) => Math.cos(W0 * fr / 30)), sinT = taus.map((fr) => Math.sin(W0 * fr / 30));
function renderAll(G) {
  const imgs = [], gv = new Float32Array(G.KX * G.KZ);
  for (let q = 0; q < NT; q++) {
    for (let k = 0; k < gv.length; k++) gv[k] = G.S[k] + G.Cc[k] * cosT[q] + G.Ds[k] * sinT[q];
    const img = new Float32Array(RW * RH);
    for (let k = 0; k < NP; k++) {
      let h = 0; const o16 = k * 16;
      for (let m = 0; m < 16; m++) h += G.w[o16 + m] * gv[G.idx[o16 + m]];
      const Z = PZ0[k] + PZ1 * h; if (Z < 0.05) continue;
      const sx = RW / 2 + (PX0[k] + PX1 * h) / Z * F, sy = RH / 2 - (PY0[k] + PY1 * h) / Z * F;
      const ix = Math.floor(sx), iy = Math.floor(sy);
      if (ix < 0 || iy < 0 || ix >= RW - 1 || iy >= RH - 1) continue;
      const fx = sx - ix, fy = sy - iy, o = iy * RW + ix;
      img[o] += (1 - fx) * (1 - fy); img[o + 1] += fx * (1 - fy); img[o + RW] += (1 - fx) * fy; img[o + RW + 1] += fx * fy;
    }
    blurN(img, BL);
    for (let i = 0; i < img.length; i++) img[i] = Math.sqrt(img[i]);
    imgs.push(img);
  }
  return imgs;
}
function loss(G) {
  const imgs = renderAll(G); let sx = 0, sy = 0, sxx = 0, sxy = 0, n = 0;
  for (let q = 0; q < NT; q++) { const a = imgs[q], b = REFB[q]; for (let i = 0; i < a.length; i++) { sx += a[i]; sy += b[i]; sxx += a[i] * a[i]; sxy += a[i] * b[i]; n++; } }
  const g = Math.max(1e-3, (sxy - sx * sy / n) / Math.max(1e-9, sxx - sx * sx / n)), c0 = (sy - g * sx) / n;
  let e = 0;
  for (let q = 0; q < NT; q++) { const a = imgs[q], b = REFB[q]; for (let i = 0; i < a.length; i++) { const d = a[i] * g + c0 - b[i]; e += d * d; } }
  return { e: e / n, g, c0 };
}
function upsample(G0, GX, GZ) { // evalúa la malla vieja en los nodos de la nueva
  const G = makeGrid(GX, GZ);
  const ev = (arr, U, V) => {
    const sx = Math.min(G0.GX - 1e-6, Math.max(0, U * G0.GX)), sz = Math.min(G0.GZ - 1e-6, Math.max(0, V * G0.GZ));
    const ix = Math.floor(sx), iz = Math.floor(sz), wx = bsw(sx - ix), wz = bsw(sz - iz);
    let h = 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) h += wx[a] * wz[b] * arr[(ix + a) * G0.KZ + iz + b];
    return h;
  };
  for (let a = 0; a < G.KX; a++) for (let b = 0; b < G.KZ; b++) {
    const U = (a - 1) / GX, V = (b - 1) / GZ, k = a * G.KZ + b;
    G.S[k] = ev(G0.S, U, V); G.Cc[k] = ev(G0.Cc, U, V); G.Ds[k] = ev(G0.Ds, U, V);
  }
  return G;
}
if (process.env.VIEW) { // visor: modelo (arriba) contra M (abajo) en NT tiempos
  const J = JSON.parse(fs.readFileSync(process.env.INIT, 'utf8')); const G = makeGrid(J.GX, J.GZ); G.S.set(J.S); G.Cc.set(J.Cc); G.Ds.set(J.Ds);
  BL = +process.env.VBL || 0; REFB = refB(); const L = loss(G); const imgs = renderAll(G); const OW = RW * NT, img = Buffer.alloc(OW * RH * 2 * 3);
  for (let q = 0; q < NT; q++) for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
    const a = Math.max(0, Math.min(255, (imgs[q][y * RW + x] * L.g + L.c0) * 5)), b = Math.min(255, REFB[q][y * RW + x] * 5);
    let o = (y * OW + q * RW + x) * 3; img[o] = a * 0.2; img[o + 1] = a * 0.5; img[o + 2] = a;
    o = ((y + RH) * OW + q * RW + x) * 3; img[o] = b * 0.2; img[o + 1] = b * 0.5; img[o + 2] = b; }
  fs.writeFileSync(process.env.VIEW + '.raw', img);
  require('child_process').spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', OW + 'x' + RH * 2, '-i', process.env.VIEW + '.raw', process.env.VIEW]);
  fs.unlinkSync(process.env.VIEW + '.raw'); console.log('loss', L.e.toFixed(3)); process.exit(0);
}
const stages = JSON.parse(process.env.STAGES || '[[4,3,4,0.15],[8,5,3,0.08],[14,8,2,0.05],[22,12,1,0.03]]');
let G = null;
if (process.env.INIT) {
  const J = JSON.parse(fs.readFileSync(process.env.INIT, 'utf8'));
  if (J.zr && Math.abs(J.zr[1] - Z_MAX) > 1e-9) { // otro rango en z: se reevalúa el campo viejo en los nodos nuevos (mismo z físico)
    const old = { GX: J.GX, GZ: J.GZ, KZ: J.GZ + 3 };
    G = makeGrid(J.GX, J.GZ);
    const ev = (arr, U, V) => { const sx = Math.min(old.GX - 1e-6, Math.max(0, U * old.GX)), sz = Math.min(old.GZ - 1e-6, Math.max(0, V * old.GZ)); const ix = Math.floor(sx), iz = Math.floor(sz), wx = bsw(sx - ix), wz = bsw(sz - iz); let h = 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) h += wx[a] * wz[b] * arr[(ix + a) * old.KZ + iz + b]; return h; };
    for (let a = 0; a < G.KX; a++) for (let b = 0; b < G.KZ; b++) { const U = (a - 1) / G.GX, z = Z_MIN + (Z_MAX - Z_MIN) * (b - 1) / G.GZ, V = (z - J.zr[0]) / (J.zr[1] - J.zr[0]), k = a * G.KZ + b; G.S[k] = ev(J.S, U, V); G.Cc[k] = ev(J.Cc, U, V); G.Ds[k] = ev(J.Ds, U, V); }
  } else { G = makeGrid(J.GX, J.GZ); G.S.set(J.S); G.Cc.set(J.Cc); G.Ds.set(J.Ds); }
}
const t0 = Date.now();
const SEED = +(process.env.SEED || 0);
let rs = SEED * 9301 + 49297;
const rnd = () => { rs = (rs * 233280 + 49297) % 2147483647; return rs / 2147483647; };
for (const [GX, GZ, bl, step] of stages) {
  BL = bl; REFB = refB();
  G = G ? (G.GX === GX && G.GZ === GZ ? G : upsample(G, GX, GZ)) : makeGrid(GX, GZ);
  if (SEED && GX === stages[0][0] && !process.env.INIT) for (let k = 0; k < G.S.length; k++) { G.S[k] = (rnd() - 0.5) * 0.4; G.Cc[k] = (rnd() - 0.5) * 0.3; G.Ds[k] = (rnd() - 0.5) * 0.3; }
  let best = loss(G);
  console.log(`etapa ${GX}x${GZ} blur ${bl}: inicio ${best.e.toFixed(3)} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  const n = G.S.length, stepA = [0, 1, 2].map(() => new Float32Array(n).fill(step));
  for (let pass = 0; pass < PASSES; pass++) {
    let acc = 0;
    for (let k = 0; k < n; k++) for (let c = 0; c < 3; c++) {
      const arr = [G.S, G.Cc, G.Ds][c], v = arr[k], st = stepA[c][k];
      let done = false;
      for (const sgn of [1, -1]) {
        arr[k] = v + sgn * st; const L = loss(G);
        if (L.e < best.e) { best = L; stepA[c][k] = st * 1.4; done = true; acc++; break; }
      }
      if (!done) { arr[k] = v; stepA[c][k] = st * 0.6; }
    }
    console.log(`  pasada ${pass}: ${best.e.toFixed(4)} g ${best.g.toFixed(2)} aceptados ${acc}/${3 * n} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    fs.writeFileSync(OUT, JSON.stringify({ cam: CAM, xr: [X_MIN, X_MAX], zr: [Z_MIN, Z_MAX], GX: G.GX, GZ: G.GZ, S: [...G.S], Cc: [...G.Cc], Ds: [...G.Ds], gain: best.g, c0: best.c0, loss: best.e }));
  }
}
