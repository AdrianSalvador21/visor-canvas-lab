// Cerebro anatómico procedural (módulo ES, sirve en navegador y en Node).
// Superficie implícita (SDF) = lóbulos como elipsoides unidos con smooth-min, cisura longitudinal,
// cisura de Silvio, cerebelo con folias y cavidad inferior entre el lóbulo temporal y el cerebelo.
// Coordenadas: x = frente(-) → atrás(+), y = arriba, z = izquierda/derecha (hemisferios en ±z). Largo ≈ 1.
// Se muestrea con partículas:
//   kind 1 = relleno tenue de la corteza, kind 2 = líneas de circunvoluciones (contornos del pliegue),
//   kind 3 = motas brillantes, kind 4 = estrías del cerebelo.

export function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function perlin3(seed) {
  const r = mulberry32(seed), p = new Uint8Array(512), base = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10), lerp = (a, b, t) => a + t * (b - a);
  const grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
  return (x, y, z) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    const u = fade(x), v = fade(y), w = fade(z);
    const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
    return lerp(lerp(lerp(grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z), u),
                     lerp(grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z), u), v),
                lerp(lerp(grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1), u),
                     lerp(grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1), u), v), w);
  };
}

// ---------- SDF ----------
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
// elipsoide (aprox. de Quilez), con rotación opcional en el plano x-y
function ell(x, y, z, cx, cy, cz, rx, ry, rz, ang = 0) {
  let px = x - cx, py = y - cy; const pz = z - cz;
  if (ang) { const c = Math.cos(ang), s = Math.sin(ang); [px, py] = [c * px + s * py, -s * px + c * py]; }
  const k0 = Math.hypot(px / rx, py / ry, pz / rz), k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
  return k0 * (k0 - 1) / (k1 || 1e-9);
}
const seg2 = (x, y, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay; const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); return Math.hypot(x - ax - vx * t, y - ay - vy * t); };


// ---------- Surcos mayores (Gray's Anatomy, lámina 726, vista lateral; dominio público) ----------
// Trazados en píxeles de la lámina (960×555, cerebro en x 40..940, y 15..525, frente a la izquierda)
// y convertidos a coordenadas del modelo. Las circunvoluciones se dibujan como líneas paralelas a ellos.
const GRAY = {
  silvio:         [[300, 395], [420, 365], [560, 335], [650, 315], [665, 290]],
  central:        [[530, 30], [510, 110], [480, 200], [470, 260], [462, 330]],
  precentral:     [[470, 45], [455, 140], [440, 230], [410, 300]],
  poscentral:     [[595, 40], [585, 120], [565, 200], [560, 280]],
  frontalSup:     [[150, 140], [260, 115], [380, 95], [470, 90]],
  frontalInf:     [[170, 300], [280, 285], [400, 245], [450, 225]],
  temporalSup:    [[340, 440], [470, 410], [600, 385], [720, 350], [760, 320]],
  temporalInf:    [[380, 500], [500, 488], [640, 470]],
  intraparietal:  [[630, 160], [700, 175], [760, 200], [790, 250]],
  parietoOcc:     [[820, 190], [840, 230], [820, 270]],
  occipitalLat:   [[800, 340], [860, 380], [880, 410]],
};
const toModel = ([ix, iy]) => [-0.53 + (ix - 40) / 900 * 1.06, 0.37 - (iy - 15) / 510 * 0.68];
export const SULCI = Object.fromEntries(Object.entries(GRAY).map(([k, pts]) => [k, pts.map(toModel)]));
const SEGS = Object.values(SULCI).flatMap((pts) => pts.slice(1).map((b, i) => [...pts[i], ...b]));
export const majorDist = (x, y) => { let m = 1e9; for (const s of SEGS) { const d = seg2(x, y, s[0], s[1], s[2], s[3]); if (d < m) m = d; } return m; };

const qn0 = (k, d) => d;   // (punto de ajuste: valores fijos al precalcular)
// Cerebro como UN solo volumen continuo (sin lóbulos separados): ovoide orgánico con proporciones de cerebro.
// Los hemisferios sólo se insinúan con una cisura angosta arriba; abajo, un hueco central profundo.
const nWarp = perlin3(97), gN1 = perlin3(11), gN2 = perlin3(29);
// Campo de circunvoluciones (mismo ruido y semillas que las líneas de buildBrain): |f| grande = cresta del giro, |f| ≈ 0 = surco
export function gyriField(x, y, z, freq = 6.4, warp = 0.3) {
  const q = 2.0, wx = gN2(x * q + 3.1, y * q, z * q), wy = gN2(x * q, y * q + 7.7, z * q), wz = gN2(x * q, y * q, z * q + 1.9);
  return gN1(x * freq + wx * warp * freq, y * freq + wy * warp * freq, z * freq + wz * warp * freq);
}
const GYRI_A = 0.075;   // relieve de las circunvoluciones (≈ 3 % del largo del cerebro)
// contorno lateral medido (x del modelo → [y superior, y inferior]); suavizado 1-2-1
const LAT_HALF = 0.550;
const LAT_TOP = [[-0.55,0.0028],[-0.5225,0.0963],[-0.495,0.1403],[-0.4675,0.1766],[-0.44,0.2041],[-0.4125,0.2305],[-0.385,0.2525],[-0.3575,0.269],[-0.33,0.2767],[-0.3025,0.291],[-0.275,0.3064],[-0.2475,0.3174],[-0.22,0.3295],[-0.1925,0.3372],[-0.165,0.3449],[-0.1375,0.3537],[-0.11,0.3515],[-0.0825,0.3537],[-0.055,0.3548],[-0.0275,0.3592],[0,0.3592],[0.0275,0.3537],[0.055,0.3471],[0.0825,0.3493],[0.11,0.3493],[0.1375,0.3427],[0.165,0.3394],[0.1925,0.3306],[0.22,0.3206],[0.2475,0.3053],[0.275,0.2987],[0.3025,0.2866],[0.33,0.269],[0.3575,0.236],[0.385,0.2184],[0.4125,0.2041],[0.44,0.1744],[0.4675,0.1337],[0.495,0.0919],[0.5225,0.0435],[0.55,-0.0291]];
const LAT_BOT = [[-0.55,-0.0324],[-0.5225,-0.1138],[-0.495,-0.126],[-0.4675,-0.1535],[-0.44,-0.1754],[-0.4125,-0.1898],[-0.385,-0.2063],[-0.3575,-0.2162],[-0.33,-0.2217],[-0.3025,-0.2261],[-0.275,-0.3009],[-0.2475,-0.335],[-0.22,-0.3504],[-0.1925,-0.357],[-0.165,-0.3592],[-0.1375,-0.3592],[-0.11,-0.3592],[-0.0825,-0.357],[-0.055,-0.357],[-0.0275,-0.3449],[0,-0.3405],[0.0275,-0.3382],[0.055,-0.3261],[0.0825,-0.3251],[0.11,-0.3206],[0.1375,-0.313],[0.165,-0.3064],[0.1925,-0.3041],[0.22,-0.3009],[0.2475,-0.2964],[0.275,-0.2986],[0.3025,-0.3019],[0.33,-0.3085],[0.3575,-0.3041],[0.385,-0.3009],[0.4125,-0.2964],[0.44,-0.2887],[0.4675,-0.27],[0.495,-0.2426],[0.5225,-0.1942],[0.55,-0.0973]];
const smooth = (T) => T.map((q, i) => [q[0], i === 0 || i === T.length - 1 ? q[1] : (T[i - 1][1] + 2 * q[1] + T[i + 1][1]) / 4]);
const LT = smooth(LAT_TOP), LB = smooth(LAT_BOT);
const LAT_RYMAX = Math.max(...LT.map((q, i) => (q[1] - LB[i][1]) / 2));
function latProfile(x) {
  if (x <= LT[0][0] || x >= LT[LT.length - 1][0]) return null;
  const i = Math.min(LT.length - 2, Math.floor((x - LT[0][0]) / (LT[1][0] - LT[0][0]))), t = (x - LT[i][0]) / (LT[i + 1][0] - LT[i][0]);
  return [LT[i][1] + (LT[i + 1][1] - LT[i][1]) * t, LB[i][1] + (LB[i + 1][1] - LB[i][1]) * t];
}
export function cerebrum(x, y, zAbs, full = true) {
  const z = zAbs;
  // FORMA BASE desde el contorno lateral medido en la referencia (ref/ref-lateral.png, 41 muestras):
  // para cada x (frente → atrás) el alto exacto del cerebro; el corte (y, z) es un óvalo más ancho hacia la base.
  const p = latProfile(x);
  if (!p) return Math.max(Math.abs(x) - LAT_HALF, 0) + 0.05;
  const yc = (p[0] + p[1]) / 2, ry = Math.max(0.012, (p[0] - p[1]) / 2);
  const yn = (y - yc) / ry, u = (x + LAT_HALF) / (2 * LAT_HALF);
  // PLANTA (vista superior, Gray 725 / ref/brain-top.png): ovoide, angosto en el frontal, más ancho en parietal-occipital,
  // polos redondeados (antes el frente y la nuca eran planos y la planta casi un rectángulo). El ancho máximo no cambia.
  const rz = Math.max(0.012, HEMI.wmax * planW(u) * (1 + 0.12 * Math.min(1, Math.max(-1, -yn))));   // más ancho a la altura de los temporales
  let d = ell(0, y, z, 0, yc, 0, 1, ry, rz);   // distancia ~euclídea al óvalo del corte (el relieve no se exagera en los polos)
  d = Math.max(d, Math.abs(x) - LAT_HALF);
  // ondulación orgánica muy leve (nada de bultos)
  d += 0.012 * nWarp(x * 2.2 + 5, y * 2.2, z * 2.2);
  // relieve de los giros (crestas afuera, surcos adentro)
  const f = gyriField(x, y, z), gf = Math.sqrt(f * f + 0.0009);
  const t = Math.min(1, gf / 0.22), bump = t * t * (3 - 2 * t);
  d -= HEMI.gyri * (bump - 0.5);
  // cisura de Silvio: separa el lóbulo temporal del frontal/parietal en la cara lateral
  const sl = silvioDist(x, y), lat = Math.min(1, Math.max(0, (z - 0.12) / 0.18));
  d += HEMI.silvio * Math.exp(-(sl * sl) / (0.022 * 0.022)) * lat;
  // ---- Hemisferios reales: la envolvente cortada en la línea media con labio redondeado de radio exacto ----
  // (intersección redondeada: cada hemisferio en corte es una "D" con el borde medial curvo, como en un cerebro real)
  { const a = d + HEMI.lip, b = HEMI.gap - z + HEMI.lip;
    d = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - HEMI.lip; }
  // fondo de la cisura: cuerpo calloso (une los hemisferios en el centro, a media altura) + diencéfalo abajo
  if (full) d = smin(d, ell(x, y, z, -0.02, -0.02, 0, 0.26, 0.1, 0.075), 0.03);
  if (full) d = smin(d, ell(x, y, z, 0.06, -0.15, 0, 0.16, 0.12, 0.09), 0.04);
  // cavidad del cerebelo: receso abajo y atrás, bajo los occipitales (los costados quedan: la silueta lateral se mantiene)
  d = smax(d, -ell(x, y, z, HEMI.cx, HEMI.cy, 0, HEMI.crx, HEMI.cry, HEMI.crz), 0.05);
  return d;
}
export const HEMI = { wmax: 0.44, gyri: 0.05, silvio: 0.045, gap: 0.008, lip: 0.09,
  cx: 0.33, cy: -0.4, crx: 0.26, cry: 0.23, crz: 0.26 };
// ancho relativo de la planta, frente (u = 0) → atrás (u = 1)
const PLAN = [[0, 0.15], [0.03, 0.4], [0.07, 0.56], [0.12, 0.68], [0.2, 0.79], [0.3, 0.88], [0.45, 0.96], [0.6, 1], [0.72, 0.98], [0.82, 0.9], [0.9, 0.76], [0.95, 0.58], [1, 0.2]];
function planW(u) {
  if (u <= 0 || u >= 1) return PLAN[u <= 0 ? 0 : PLAN.length - 1][1];
  let i = 0; while (PLAN[i + 1][0] < u) i++;
  const t = (u - PLAN[i][0]) / (PLAN[i + 1][0] - PLAN[i][0]), s = t * t * (3 - 2 * t);
  return PLAN[i][1] + (PLAN[i + 1][1] - PLAN[i][1]) * s;
}
function silvioDist(x, y) { let m = 1e9; const P = SULCI.silvio; for (let i = 0; i < P.length - 1; i++) m = Math.min(m, seg2(x, y, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1])); return m; }
// ápice de la cavidad del cerebelo (raíz del árbol de líneas)
export const CAVITY_APEX = [HEMI.cx - 0.03, HEMI.cy + HEMI.cry - 0.03, 0];
// ---------- Variante "lab" (prueba): cerebro anatómico completo, realista desde todas las direcciones ----------
// Misma envolvente aprobada (perfil lateral medido + planta ovoide), y además:
//  · cisura de Silvio real: hendidura profunda hasta la ínsula; el polo temporal queda libre bajo el frontal
//  · surcos mayores de Gray (central, pre/poscentral, frontales, temporales, intraparietal, occipitales) + giros secundarios
//    angostos (surco fino entre giros redondeados, sin mesetas)
//  · cara inferior: lóbulos temporales separados de la línea media, diencéfalo y tronco encefálico cortado
//  · fosa del cerebelo con techo en tienda (tentorio): alta al centro, baja a los lados
const LAB = {
  syl: [[-0.36, -0.2], [-0.27, -0.165], ...SULCI.silvio.slice(1)],     // Silvio con su tallo anterior (separa el polo temporal)
  grooves: ['central', 'precentral', 'poscentral', 'frontalSup', 'frontalInf', 'temporalSup', 'temporalInf', 'intraparietal', 'parietoOcc', 'occipitalLat'],
  // surcos de la cara superior, en planta (x, z): frontal superior, continuación de la central, intraparietal
  top: [[[-0.47, 0.11], [-0.38, 0.135], [-0.3, 0.12], [-0.2, 0.145], [-0.1, 0.13]], [[0.1, 0.015], [0.085, 0.06], [0.1, 0.1], [0.06, 0.15], [0.04, 0.2], [0.0, 0.25], [0.01, 0.29], [-0.03, 0.33]], [[0.14, 0.13], [0.21, 0.155], [0.28, 0.14], [0.35, 0.16], [0.43, 0.13]]],
};
const polyDist = (x, y, P) => { let m = 1e9; for (let i = 0; i < P.length - 1; i++) m = Math.min(m, seg2(x, y, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1])); return m; };
const groove = (d, depth, w) => depth * Math.exp(-(d * d) / (w * w));
const sulN = perlin3(71);   // serpenteo de los surcos mayores (los trazos de Gray tienen pocos puntos)
export function cerebrumLab(x, y, zAbs, full = true) {
  const z = zAbs, p = latProfile(x);
  if (!p) return Math.max(Math.abs(x) - LAT_HALF, 0) + 0.05;
  const yc = (p[0] + p[1]) / 2, ry = Math.max(0.012, (p[0] - p[1]) / 2), yn = (y - yc) / ry, u = (x + LAT_HALF) / (2 * LAT_HALF);
  const rz = Math.max(0.012, HEMI.wmax * planW(u) * (1 + 0.12 * Math.min(1, Math.max(-1, -yn))));
  let d = ell(0, y, z, 0, yc, 0, 1, ry, rz);
  d = Math.max(d, Math.abs(x) - LAT_HALF);
  d += 0.01 * nWarp(x * 2.2 + 5, y * 2.2, z * 2.2);
  // cuánto mira cada punto hacia el costado / hacia arriba (para poner cada surco en su cara)
  const latW = Math.min(1, Math.max(0, (z / rz - 0.45) / 0.35)), topW = Math.min(1, Math.max(0, (yn - 0.35) / 0.35));
  // grosor disponible: cerca de los polos el tejido es delgado y los surcos no deben perforarlo
  const thick = Math.min(1, Math.min(ry, rz) / 0.12);
  // giros secundarios: surco angosto donde el campo cruza cero, giros redondeados entre surcos
  const f = gyriField(x, y, z, LAB_GYRI.freq, LAB_GYRI.warp);
  d += (groove(f, 0.022, LAB_GYRI.w) - 0.005) * thick;
  // surcos mayores (Gray, vista lateral) en la cara lateral; los de la cara superior en planta. Serpentean y su ancho varía.
  const wx = x + 0.014 * sulN(x * 9, y * 9, z * 9), wy = y + 0.014 * sulN(x * 9 + 17, y * 9, z * 9), wz = z + 0.014 * sulN(x * 9, y * 9 + 31, z * 9);
  const ww = 0.0105 * (1 + 0.3 * sulN(x * 4 + 3, y * 4, z * 4));
  for (const k of LAB.grooves) d += groove(polyDist(wx, wy, SULCI[k]), k === 'central' ? 0.028 : 0.021, ww) * latW * thick;
  for (const P of LAB.top) d += groove(polyDist(wx, wz, P), 0.021, ww) * topW * thick;
  // cisura de Silvio: hendidura profunda hasta la ínsula (más medial en el tallo anterior) con labios redondeados
  const zIns = 0.1 + 0.12 * Math.min(1, Math.max(0, (x + 0.3) / 0.2));
  const slot = Math.max(polyDist(x, y, LAB.syl) - 0.012, zIns - z);
  d = smax(d, -slot, 0.025);
  // cara inferior: espacio entre los lóbulos temporales (deja libres sus caras mediales)
  d = smax(d, -ell(x, y, z, 0.02, -0.36, 0, 0.3, 0.2, 0.12), 0.05);
  // fosa del cerebelo: techo en tienda (tentorio), alto en la línea media y bajo hacia los costados
  d = smax(d, -ell(x, y, z, 0.36, -0.4, 0, 0.24, 0.25, 0.33), 0.05);
  // hemisferio: corte medial con labio redondeado (cisura longitudinal)
  { const a = d + HEMI.lip, b = HEMI.gap - z + HEMI.lip;
    d = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - HEMI.lip; }
  if (full) {
    d = smin(d, ell(x, y, z, -0.02, -0.02, 0, 0.26, 0.1, 0.075), 0.03);             // cuerpo calloso
    d = smin(d, ell(x, y, z, 0.05, -0.13, 0, 0.15, 0.09, 0.085), 0.04);             // diencéfalo
    // tronco encefálico cortado: cilindro inclinado hacia atrás, cortado plano abajo
    const bt = Math.min(1, Math.max(0, (-0.12 - y) / 0.2)), bx = 0.06 + 0.06 * bt;
    const stem = Math.max(Math.hypot((x - bx) / 1.0, z / 1.15) - 0.055, Math.max(y + 0.1, -0.32 - y));
    d = smin(d, stem, 0.03);
  }
  return d;
}
export const LAB_GYRI = { freq: 9.5, warp: 0.32, w: 0.05 };   // giros secundarios de la variante lab (las líneas de partículas usan el mismo campo)
let VARIANT = 'base';
// elige el modelo: 'base' (aprobado) o 'lab' (prueba anatómica)
export function setVariant(v) { VARIANT = v; }
export const getVariant = () => VARIANT;
export const sdf = (x, y, z) => (VARIANT === 'lab' ? cerebrumLab : cerebrum)(x, y, Math.abs(z));
// un hemisferio solo (sin el puente central): para trazar su contorno real
export const hemiSdf = (x, y, z) => (VARIANT === 'lab' ? cerebrumLab : cerebrum)(x, y, Math.abs(z), false);

export function buildBrain(opts = {}) {
  const o = { nLines: 170000, nFill: 45000, nSparks: 900, sulci: false, nStrands: 0, strandPts: 420, focal: [0.17, -0.02, 0], seed: 1307, groove: 0.011, edge: 0.008, lineK: 8, noiseW: 0.1, freq: 6.4, warp: 0.3, ...opts };
  const rng = mulberry32(o.seed), n1 = perlin3(11), n2 = perlin3(29), n3 = perlin3(53);
  const grad = (x, y, z) => { const e = 0.002; return [sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)]; };
  const project = (p) => {
    for (let i = 0; i < 10; i++) { const d = sdf(...p), g = grad(...p), gl = Math.hypot(...g) / 0.004 || 1; const st = Math.max(-0.01, Math.min(0.01, d / gl)); for (let k = 0; k < 3; k++) p[k] -= st * (g[k] / 0.004) / gl; if (Math.abs(d) < 2e-4) break; }
    const g = grad(...p), l = Math.hypot(...g) || 1; return g.map((v) => v / l);
  };
  // pliegues secundarios: ruido deformado (zonas lejos de los surcos mayores y caras medial/inferior)
  const fold = (x, y, z) => {
    const q = 2.0, w = o.warp;
    const wx = n2(x * q + 3.1, y * q, z * q), wy = n2(x * q, y * q + 7.7, z * q), wz = n2(x * q, y * q, z * q + 1.9);
    const f = o.freq; return n1(x * f + wx * w * f, y * f + wy * w * f, z * f + wz * w * f);
  };
  const P = [], N = [], K = [], B = [], SEED = [];
  const push = (p, n, k, b) => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); K.push(k); B.push(b); SEED.push(rng()); };
  const BOX = [[-0.56, 0.56], [-0.42, 0.42], [-0.42, 0.42]], BAND = 0.012;
  const sample = () => {
    for (;;) {
      const p = BOX.map(([a, b]) => a + (b - a) * rng());
      if (Math.abs(sdf(...p)) > BAND) continue;
      const n = project(p);
      if (Math.abs(sdf(...p)) > 0.002 || p.some((v, k) => v < BOX[k][0] || v > BOX[k][1])) continue;   // no convergió
      return { p, n };
    }
  };
  let lines = 0, fill = 0, guard = 0;
  while ((lines < o.nLines || fill < o.nFill) && guard++ < 8e6) {
    const { p, n } = sample();
    // paredes mediales dentro de la cisura: casi vacías (vistas de canto formaban rayas paralelas a la unión)
    if (Math.abs(p[2]) < 0.045 && Math.abs(n[2]) > 0.6 && rng() < 0.88) continue;
    // cara lateral o superior: manda la anatomía (surcos mayores); medial/inferior: pliegues secundarios
    const lateral = o.sulci && Math.abs(n[2]) > 0.45;                                   // solo la cara lateral (ahí se ven los surcos mayores)
    const md = lateral ? majorDist(p[0] + 0.018 * n3(p[0] * 7 + 4, p[1] * 7, p[2] * 7), p[1] + 0.018 * n3(p[0] * 7, p[1] * 7 + 9, p[2] * 7)) : 1;   // surcos ondulados, no rectos
    let isLine, depth = 0;
    // patrón orgánico de pliegues (curvas de nivel de |ruido|) en toda la corteza
    const fv = fold(...p), g = Math.abs(fv) * o.lineK, fr = Math.abs(g - Math.round(g));
    isLine = fr < o.noiseW;
    depth = 0.01 * Math.max(0, 1 - Math.abs(fv) / 0.08);
    // surcos mayores reales (Gray): canal hundido y oscuro con una línea brillante en cada borde
    if (md < o.groove) { depth = 0.028 * (1 - md / o.groove); isLine = false; if (rng() < 0.75) continue; }
    else if (md < o.groove + o.edge) { isLine = true; depth = 0.008; }
    if (isLine) {
      if (lines < o.nLines) { push(p.map((v, k) => v - n[k] * depth + n[k] * 0.004), n, 2, 0.75 + 0.25 * rng()); lines++; }
    } else if (fill < o.nFill && rng() < 0.3) { push(p.map((v, k) => v - n[k] * (depth + 0.006 * rng())), n, 1, 0.45 + 0.55 * rng()); fill++; }
  }
  // Hebras internas (kind 6): abanico de membranas que salen de la corteza y convergen en un punto
  // sobre la cavidad inferior (donde iría el cerebelo), como en la referencia.
  const F = o.focal;
  for (let st = 0, guardS = 0; st < o.nStrands && guardS < 20000; guardS++) {
    const { p: E } = sample(), dist = Math.hypot(E[0] - F[0], E[1] - F[1], E[2] - F[2]);
    if (dist < 0.16 || dist > 0.42 || E[1] > 0.22) continue;             // extremos alrededor de la cavidad, no en la cima
    const mid = E.map((v, k) => (v + F[k]) / 2), ctrl = mid.map((v) => v + (rng() - 0.5) * 0.12);
    const dir = E.map((v, k) => (v - F[k]) / dist);
    for (let j = 0; j < o.strandPts; j++) {
      const t = Math.pow(rng(), 0.8), u = 1 - t;                        // más densas cerca del punto focal
      const q = [0, 1, 2].map((k) => u * u * F[k] + 2 * u * t * ctrl[k] + t * t * E[k]);
      const spread = 0.003 + 0.022 * t;                                  // se abren en abanico hacia la corteza
      push(q.map((v) => v + (rng() - 0.5) * spread), dir, 6, (0.55 + 0.45 * rng()) * (1 - 0.45 * t));
    }
    st++;
  }
  for (let i = 0; i < o.nSparks; i++) { const { p, n } = sample(); const j = (rng() - 0.3) * 0.05; push(p.map((v, k) => v + n[k] * j), n, 3, 0.5 + 0.5 * rng()); }
  const cnt = K.length, mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < cnt; i++) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], P[i * 3 + k]); mx[k] = Math.max(mx[k], P[i * 3 + k]); }
  const c = mn.map((v, k) => (v + mx[k]) / 2);
  for (let i = 0; i < cnt; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] -= c[k];
  return { pos: new Float32Array(P), normal: new Float32Array(N), kind: new Float32Array(K), bright: new Float32Array(B), seed: new Float32Array(SEED),
    size: mx.map((v, k) => v - mn[k]), center: c, stats: { lines, fill, guard } };
}

// ---------- Contornos de los lóbulos (sólo lectura del SDF: la forma no cambia) ----------
// Silueta de cada hemisferio vista de frente (plano y-z, mín. del SDF sobre x), perfil lateral (plano x-y, mín. sobre z)
// y cisuras de Silvio / central proyectadas a la cara lateral. Devuelve curvas en coordenadas del modelo.
export function lobeOutlines({ step = 0.008, ws = 0.012, nAng = 300, smoothW = 4 } = {}) {
  // grilla (u, v) con el mínimo del SDF sobre w y el w donde ocurre
  const grid = (u0, u1, v0, v1, w0, w1, f) => {
    const nu = Math.round((u1 - u0) / step) + 1, nv = Math.round((v1 - v0) / step) + 1, D = new Float32Array(nu * nv), W = new Float32Array(nu * nv);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      let m = 1e9, mw = 0; const u = u0 + i * step, v = v0 + j * step;
      for (let w = w0; w <= w1; w += ws) { const d = f(u, v, w); if (d < m) { m = d; mw = w; } }
      D[i * nv + j] = m; W[i * nv + j] = mw;
    }
    const at = (A, u, v) => {
      const fi = (u - u0) / step, fj = (v - v0) / step;
      if (fi < 0 || fj < 0 || fi > nu - 1 || fj > nv - 1) return A === D ? 1 : 0;
      const i = Math.min(nu - 2, Math.floor(fi)), j = Math.min(nv - 2, Math.floor(fj)), a = fi - i, b = fj - j;
      return (A[i * nv + j] * (1 - a) + A[(i + 1) * nv + j] * a) * (1 - b) + (A[i * nv + j + 1] * (1 - a) + A[(i + 1) * nv + j + 1] * a) * b;
    };
    return { d: (u, v) => at(D, u, v), w: (u, v) => at(W, u, v), D, nu, nv, u0, v0, w0, w1, f };
  };
  // contorno cerrado por rayos desde el centroide de la región interior
  const contour = (G) => {
    let cu = 0, cv = 0, n = 0;
    for (let i = 0; i < G.nu; i++) for (let j = 0; j < G.nv; j++) if (G.D[i * G.nv + j] < 0) { cu += G.u0 + i * step; cv += G.v0 + j * step; n++; }
    cu /= n; cv /= n;
    const pts = [];
    for (let k = 0; k < nAng; k++) {
      const a = (k / nAng) * Math.PI * 2, du = Math.cos(a), dv = Math.sin(a);
      let r = 0.01; while (r < 0.8 && G.d(cu + du * r, cv + dv * r) < 0) r += 0.002;
      let lo = r - 0.002, hi = r;                                       // afinado de la frontera
      for (let it = 0; it < 8; it++) { const m = (lo + hi) / 2; if (G.d(cu + du * m, cv + dv * m) < 0) lo = m; else hi = m; }
      pts.push([cu + du * lo, cv + dv * lo]);
    }
    // suavizado circular (las crestas de los giros no deben dentar la línea)
    const sm = pts.map((_, k) => { let su = 0, sv = 0; for (let q = -smoothW; q <= smoothW; q++) { const p = pts[(k + q + nAng) % nAng]; su += p[0]; sv += p[1]; } return [su / (2 * smoothW + 1), sv / (2 * smoothW + 1)]; });
    // profundidad: centro de la franja interior un poco adentro de la silueta (estable; el argmin saltaba adelante/atrás)
    const w = sm.map(([u, v]) => { const l = Math.hypot(u - cu, v - cv) || 1, iu = u - (u - cu) / l * 0.012, iv = v - (v - cv) / l * 0.012;
      let a = null, b = null; for (let x = G.w0; x <= G.w1; x += 0.004) if (G.f(iu, iv, x) < 0) { if (a === null) a = x; b = x; }
      return a === null ? G.w(u, v) : (a + b) / 2; });
    const W2 = 3 * smoothW;
    return sm.map(([u, v], k) => { let s = 0; for (let q = -W2; q <= W2; q++) s += w[(k + q + nAng) % nAng]; return [u, v, s / (2 * W2 + 1)]; });
  };
  const curves = [];
  // a) contorno exterior de cada hemisferio (silueta de frente del hemisferio solo, sin el puente). Se descarta su borde
  //    medial: la cisura se traza UNA vez con la costura (b), así no quedan dos rayas paralelas en la unión.
  const front = contour(grid(-0.42, 0.42, HEMI.gap, 0.47, -0.56, 0.56, (y, z, x) => hemiSdf(x, y, z)));   // (u, v, w) = (y, z, x)
  const OUT = 0.05, n0 = front.length;
  let s0 = front.findIndex((p, i) => p[1] < OUT && front[(i + 1) % n0][1] >= OUT);       // empieza donde sale de la línea media
  const arc = []; for (let k = 1; k <= n0; k++) { const p = front[(s0 + k) % n0]; if (p[1] < OUT) break; arc.push(p); }
  for (const side of [1, -1]) curves.push({ name: 'front', side, closed: false, pts: arc.map(([y, z, x]) => [x, y, side * z]) });
  // b) costura de la cisura longitudinal: perfil de la cara medial (en el plano medio), del frontal por arriba al occipital
  //    y por abajo hasta la cavidad del cerebelo; pasa por la raíz del árbol
  const seam = contour(grid(-0.56, 0.56, -0.42, 0.42, HEMI.gap, HEMI.gap + 0.024, (x, y, z) => hemiSdf(x, y, z)));   // (u, v, w) = (x, y, z)
  curves.push({ name: 'seam', side: 0, closed: true, pts: seam.map(([x, y]) => [x, y, 0]) });
  // cisuras mayores sobre la cara lateral: se marcha desde afuera en z hasta tocar la superficie
  const onLateral = (x, y) => { for (let z = 0.5; z > 0.02; z -= 0.003) if (sdf(x, y, z) < 0) return z; return null; };
  for (const name of ['silvio', 'central', 'parietoOcc']) {
    const src = SULCI[name], dense = [];
    for (let i = 0; i < src.length - 1; i++) for (let t = 0; t < 1; t += 0.05) dense.push([src[i][0] + (src[i + 1][0] - src[i][0]) * t, src[i][1] + (src[i + 1][1] - src[i][1]) * t]);
    dense.push(src.at(-1));
    const zs = dense.map(([x, y]) => onLateral(x, y));
    const zsm = zs.map((_, i) => { let s = 0, n = 0; for (let q = -3; q <= 3; q++) { const v = zs[i + q]; if (v != null) { s += v; n++; } } return n ? s / n : null; });
    for (const side of [1, -1]) curves.push({ name, side, closed: false, pts: dense.map(([x, y], i) => zsm[i] == null ? null : [x, y, side * (zsm[i] - 0.004)]).filter(Boolean) });
  }
  return curves;
}

// punto donde convergen las hebras internas (sobre el hueco, bien adentro), en coordenadas del modelo
export const FOCAL = [0.17, -0.02, 0];
