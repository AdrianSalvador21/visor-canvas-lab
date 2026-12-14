// Visor rápido: node analisis/view.cjs params.json out.png [tau en cuadros, separados por coma]
// Arriba el modelo, abajo el cuadro M(tau) del original (aclarado), en 641x238.
const fs = require('fs'); const { spawnSync } = require('child_process');
const { render } = require('./model.cjs');
const P = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const taus = (process.argv[4] || '0,38,75,113').split(',').map(Number);
const RW = 641, RH = 238, W = 1282, H = 476, FS = W * H * 3;
const M = fs.readFileSync(__dirname + '/../out/M.raw');
const out = Buffer.alloc(RW * taus.length * RH * 2 * 3);
const OW = RW * taus.length;
taus.forEach((tau, k) => {
  const img = render(P, tau / 30, RW, RH, +process.env.NX || 240, +process.env.NZ || 300);
  let mx = 0; for (const v of img) mx = Math.max(mx, v);
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
    const v = Math.min(255, Math.sqrt(img[y * RW + x] / 6) * 255);
    let o = (y * OW + k * RW + x) * 3; out[o] = v * 0.2; out[o + 1] = v * 0.5; out[o + 2] = v;
    let s = 0; for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) s += M[tau * FS + ((2 * y + dy) * W + 2 * x + dx) * 3 + 2];
    const q = Math.max(0, Math.min(255, (s / 4 - 28) * 6));
    o = ((y + RH) * OW + k * RW + x) * 3; out[o] = q * 0.2; out[o + 1] = q * 0.5; out[o + 2] = q;
  }
});
fs.writeFileSync(process.argv[3] + '.raw', out);
spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${OW}x${RH * 2}`, '-i', process.argv[3] + '.raw', process.argv[3]]);
fs.unlinkSync(process.argv[3] + '.raw');
