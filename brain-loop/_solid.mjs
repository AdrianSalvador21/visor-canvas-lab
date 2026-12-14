// Vista sólida del modelo (raymarching del SDF) para revisar la anatomía sin partículas.
//   node _solid.mjs [salida.png]   -> hoja con vistas: frente, arriba, abajo, lateral, atrás, 3/4
import { writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { sdf, setVariant } from './brain.js';
if (process.argv.includes('--lab')) setVariant('lab');

const W = 260, H = 200, out = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'out/solid.png';
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const VIEWS = [
  ['frente', [-1, 0, 0], [0, 1, 0]], ['arriba', [0, 1, 0], [-1, 0, 0]], ['abajo', [0, -1, 0], [-1, 0, 0]],
  ['lateral', [0, 0, 1], [0, 1, 0]], ['atras', [1, 0, 0], [0, 1, 0]], ['abajo-atras', [0.55, -0.75, 0.35], [0, 1, 0]], ['3/4 frente', [-0.6, 0.35, 0.7], [0, 1, 0]], ['lateral-abajo', [0.1, -0.45, 0.9], [0, 1, 0]], ['abajo-frente', [-0.5, -0.8, 0.3], [0, 1, 0]],
];
const ROWS = Math.ceil(VIEWS.length / 3), img = Buffer.alloc(W * 3 * H * ROWS * 3);
VIEWS.forEach(([, dir, up], vi) => {
  const f = norm(dir).map((v) => -v), r = norm(cross(f, up)), u = cross(r, f), eye = norm(dir).map((v) => v * 2);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const sx = (px - W / 2) / H * 1.15, sy = -(py - H / 2) / H * 1.15;
    let p = eye.map((v, k) => v + r[k] * sx + u[k] * sy), t = 0, hit = false;
    for (let i = 0; i < 160 && t < 3; i++) { const d = sdf(...p); if (d < 0.0008) { hit = true; break; } const s = Math.max(d * 0.7, 0.0015); t += s; p = p.map((v, k) => v + f[k] * s); }
    let c = [12, 14, 30];
    if (hit) {
      const e = 0.002, n = norm([0, 1, 2].map((k) => { const a = [...p], b = [...p]; a[k] += e; b[k] -= e; return sdf(...a) - sdf(...b); }));
      const L = norm([-0.25, 0.35, 0.25].map((v, k) => v - f[k])), dif = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
      const ao = Math.min(1, Math.max(0, 0.5 + sdf(...p.map((v, k) => v + n[k] * 0.03)) / 0.06));
      const s = (0.18 + 0.82 * dif) * ao;
      c = [210 * s + 20, 190 * s + 20, 230 * s + 25];
    }
    const gx = (vi % 3) * W + px, gy = Math.floor(vi / 3) * H + py, o = (gy * W * 3 + gx) * 3;
    img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2];
  }
});
const ppm = Buffer.concat([Buffer.from(`P6 ${W * 3} ${H * ROWS} 255\n`), img]);
writeFileSync('out/_solid.ppm', ppm);
spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'out/_solid.ppm', '-vf', 'scale=iw*2:ih*2', out], { stdio: 'inherit' });
console.log('ok', out, VIEWS.map((v) => v[0]).join(' | '));
