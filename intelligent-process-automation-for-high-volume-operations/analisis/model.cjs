// Modelo compartido por el ajuste y el visor: rejilla de puntos sobre un campo de alturas
// h(x, z, tau) = sum A sin(kx x + kz z + phi - m w tau), w = 2 pi / T (T = 151/30 s, el loop fuente).
// Cámara en perspectiva: posición C = (-Dc sin(yaw), Hc, -Dc cos(yaw)), mira al punto (0, 0, Tz).
const T_SRC = 151 / 30;
function camera(P, RW, RH) {
  const [Hc, Dc, Tz, fov, Dz, X0, yaw] = P.cam;
  const C = [Math.sin(yaw) * -Dc, Hc, -Dc * Math.cos(yaw)];
  let f = [-C[0], -C[1], Tz - C[2]]; let l = Math.hypot(...f); f = f.map(v => v / l);
  let r = [f[2], 0, -f[0]]; l = Math.hypot(...r); r = r.map(v => v / l);
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  return { C, f, r, u, F: (RH / 2) / Math.tan(fov / 2), Dz, X0 };
}
function render(P, t, RW, RH, NX, NZ, img) {
  img = img || new Float32Array(RW * RH);
  const { C, f, r, u, F, Dz, X0 } = camera(P, RW, RH);
  const w = 2 * Math.PI * t / T_SRC;
  const XW = P.xw || 4;
  for (let i = 0; i < NX; i++) {
    const x = X0 + (i / (NX - 1) - 0.5) * XW;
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
      const fx = sx - ix, fy = sy - iy, o = iy * RW + ix;
      img[o] += (1 - fx) * (1 - fy); img[o + 1] += fx * (1 - fy); img[o + RW] += (1 - fx) * fy; img[o + RW + 1] += fx * fy;
    }
  }
  return img;
}
module.exports = { render, camera, T_SRC };
