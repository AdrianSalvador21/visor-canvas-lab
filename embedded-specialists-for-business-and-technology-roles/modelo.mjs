// Modelo compartido entre medir.mjs (node) y composition.html (se replica tal cual en GLSL).
// Todo en px del cuadro de referencia (1302×478, x a la derecha, y hacia abajo) y en "exceso de azul"
// sobre el fondo (azul 41): el color final sale de una tabla medida azul -> (r, g).

export const REF = { w: 1302, h: 478 };
export const BG_BLUE = 41;

// Muestras de tiempo: la ida del boomerang (0..4 s) cada 2 cuadros del original (15 por segundo).
export const NT = 61, TS = 15;

// Bokeh hexagonal (lados planos arriba y abajo, vértices a izquierda y derecha), borde suave de E px.
export const E = 2.5;
export function hexK(dx, dy, R, e = E) {
  const ax = Math.abs(dx), ay = Math.abs(dy);
  const h = Math.max(ay, ax * 0.8660254 + ay * 0.5);
  const a = R * 0.8660254;
  return 1 - smoothstep(a - e, a + e, h);
}
export function smoothstep(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

// Base fija hecha a mano: degradado de arriba, las dos bandas verticales curvas de los racks y el hueco oscuro
// del rack izquierdo. Es una cota inferior de la imagen; el resto lo ponen los bokeh medidos.
export function base(x, y) {
  let d = 12.5 * Math.exp(-y / 80) * (1 - 0.55 * smoothstep(1000, 1150, x));
  const cL = 312 - 0.0002 * (y - 240) ** 2, cR = 995 + 0.00055 * (y - 200) ** 2;
  d += 5 * Math.exp(-(((x - cL) / 14) ** 2));
  d += 15 * Math.exp(-(((x - cR) / 15) ** 2));
  d -= 4 * smoothstep(105, 135, x) * smoothstep(245, 215, x) * smoothstep(275, 300, y) * smoothstep(440, 410, y);
  return d;
}

// Barras de LED (filas de bokeh desenfocadas que se ven como franjas).
export const BARS = [
  { y: 158, x0: -20 },          // barra izquierda (x ≈ 0–420)
  { y: 304, x0: 860 },          // barra derecha (x ≈ 880–1300)
];
// La barra es una franja de bordes nítidos (medio alto BH) cuya intensidad a lo largo de x se midió cada BSTEP px.
export const NB = 93, BSTEP = 5, BH = 21;
export function barK(amp, x, y, bar) {               // amp(k) -> amplitud del punto k
  const f = (x - bar.x0) / BSTEP, k = Math.floor(f), t = f - k;
  const A = (q) => (q < 0 || q >= NB ? 0 : amp(q));
  return (A(k) * (1 - t) + A(k + 1) * t) * (1 - smoothstep(BH - E, BH + E, Math.abs(y - bar.y)));
}

// Bokeh nítidos que titilan en su lugar (la cámara está quieta). Cada uno son dos hexágonos superpuestos,
// corridos HOFF px a cada lado del centro. Posiciones medidas en los cuadros aclarados del original.
export const HOFF = 7;
export const HEXES = [
  { x: 1241, y: 77, R: 26 },    // arriba a la derecha (el más visible)
  { x: 99, y: 381, R: 26 },     // abajo a la izquierda
  { x: 93, y: 150, R: 22 },     // a la izquierda de la barra izquierda
  { x: 45, y: 232, R: 22 },     // columna izquierda
  { x: 40, y: 292, R: 22 },
  { x: 36, y: 338, R: 22 },
  { x: 1290, y: 122, R: 22 },   // columna derecha
  { x: 1288, y: 154, R: 22 },
  { x: 1295, y: 230, R: 22 },
  { x: 1225, y: 437, R: 22 },   // abajo a la derecha
];

// Capa suave: rejilla cuadrada de gaussianas (con signo) que reproduce el resplandor desenfocado y su titileo.
// Amplitud en bytes: a = (v - GOFF) / GSC.
export const GL = { d: 12, sigma: 7.5, ox: -12, oy: -12, nc: 112, nr: 43 };
export const GOFF = 60, GSC = 3;
export function gaussK(dx, dy) { const r2 = dx * dx + dy * dy; return r2 > 24 * 24 ? 0 : Math.exp(-r2 / (2 * GL.sigma * GL.sigma)); }
export const glCenter = (i, j) => [GL.ox + i * GL.d, GL.oy + j * GL.d];

// Color del aporte de barras y bokeh nítidos por unidad de azul (medido en el original: aporte sobre lo que los rodea).
export const COL_BAR = ['0.49', '0.79', '1.0'], COL_HEX = ['0.21', '0.71', '1.0'];

// Azar con semilla (para la textura de bokeh)
export function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
