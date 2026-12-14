// Capas HUD de la réplica de "Industries": qué hay dibujado en cada plano y cuándo se ve.
//
// El original es un vuelo hacia adelante (cámara a velocidad constante) entre planos de interfaz HUD paralelos a la
// pantalla, todos con el mismo punto de fuga VP = (660, 240). Un plano a profundidad z (en segundos de viaje) se ve con
// escala 4 / z; su profundidad es z = T − t (mód 8) + 8n. Hay tres familias de planos (A pasa la cámara en t = 3.6,
// C en 5.9 y B en 8.4) y cada una tiene grupos de elementos que solo se ven en cierto rango de profundidad (el original
// los arma y desarma): por eso cada capa tiene su propia ventana de z.
//
// Cada capa se dibuja en coordenadas de pantalla (px del cuadro de 1302×478) del instante de referencia en que se
// trazó sobre el original (cuadro menos mediana ×4, ver README), con la profundidad zRef de ese instante.
// La textura guarda tres "tintas" sumables: R = blanca/lavanda, G = ámbar, B = rosa. Una segunda textura, de baja
// resolución, guarda el fondo oscuro de los paneles (canal R).

export const VP = [660, 240];

// ventana: [lejos apagado, lejos pleno, cerca pleno, cerca apagado] en z; niebla: false = la ventana reemplaza la niebla
export const CAPAS = [
  { id: 'A', T: 3.6, zRef: 3.6, tpu: 1.5, pantalla: [-120, -40, 1302, 478], ventana: [99, 98, 0.75, 0.35], niebla: true, fondo: true, dibujar: capaA },
  { id: 'Ar', T: 3.87, zRef: 3.87, tpu: 1.2, pantalla: [495, 170, 760, 330], ventana: [99, 98, 2.5, 2.25], niebla: true, fondo: false, dibujar: rotulosA },
  { id: 'Ar2', T: 3.87, zRef: 3.87, tpu: 1.2, pantalla: [495, 170, 760, 330], ventana: [2.5, 2.25, 0.75, 0.45], niebla: true, fondo: false, dibujar: rotulosA2 },
  { id: 'Am', T: 3.6, zRef: 11.6, tpu: 0.7, pantalla: [380, 120, 500, 190], ventana: [16.5, 14.5, 9.4, 8.6], niebla: false, fondo: false, dibujar: lunasA },
  { id: 'Ab', T: 3.6, zRef: 8.1, tpu: 0.7, pantalla: [10, 60, 320, 230], ventana: [9.7, 9.0, 8.3, 7.3], niebla: false, fondo: false, dibujar: campanasA },
  { id: 'Ac', T: 3.6, zRef: 11.6, tpu: 0.7, pantalla: [290, 120, 440, 230], ventana: [99, 98, 7.2, 6.4], niebla: true, fondo: false, brillo: 1.3, dibujar: campanaA },
  { id: 'C', T: 5.9, zRef: 3.9, tpu: 1.5, pantalla: [40, -20, 780, 420], ventana: [99, 98, 2.7, 1.7], niebla: true, fondo: true, dibujar: capaC },
  { id: 'Cb', T: 5.9, zRef: 3.9, tpu: 0.8, pantalla: [480, 0, 630, 100], ventana: [4.9, 4.2, 3.6, 3.1], niebla: false, fondo: false, dibujar: campanasC },
  { id: 'Cc', T: 5.9, zRef: 6.9, tpu: 0.8, pantalla: [280, 120, 450, 225], ventana: [7.9, 7.4, 6.3, 5.9], niebla: false, fondo: false, dibujar: campanasC2 },
  { id: 'Cf', T: 5.9, zRef: 10.4, tpu: 0.7, pantalla: [230, 320, 490, 370], ventana: [15.5, 13.5, 9.6, 9.0], niebla: false, fondo: true, dibujar: barrasC },
  { id: 'Bf', T: 8.4, zRef: 8.4, tpu: 1.0, pantalla: [210, 50, 990, 478], ventana: [99, 98, 4.9, 3.9], niebla: true, fondo: true, brillo: 1.4, dibujar: lejosB },
  { id: 'Bn', T: 8.4, zRef: 2.4, tpu: 2.0, pantalla: [-60, -60, 1240, 520], ventana: [5.0, 3.9, 0.8, 0.25], niebla: true, fondo: true, dibujar: cercaB },
  { id: 'Bx', T: 8.4, zRef: 0.4, tpu: 4, pantalla: [-60, 150, 140, 330], ventana: [0.95, 0.7, 0.3, 0.12], niebla: false, fondo: false, brillo: 1.8, dibujar: manchaB },
  { id: 'Bm', T: 8.4, zRef: 8.4, tpu: 0.8, pantalla: [830, 50, 990, 140], ventana: [99, 98, 7.3, 6.8], niebla: true, fondo: true, brillo: 1.4, dibujar: lunasB },
];
// límites de cada capa en unidades de plano (unidad = px de pantalla a z = 4) y tamaño de sus texturas
for (const c of CAPAS) {
  c.brillo = c.brillo || 1;
  const k = c.zRef / 4, m = 24;
  c.b = [(c.pantalla[0] - VP[0]) * k - m, (c.pantalla[1] - VP[1]) * k - m, (c.pantalla[2] - VP[0]) * k + m, (c.pantalla[3] - VP[1]) * k + m];
  c.tw = Math.ceil((c.b[2] - c.b[0]) * c.tpu); c.th = Math.ceil((c.b[3] - c.b[1]) * c.tpu);
  c.tpuF = c.tpu / 4; c.fw = Math.ceil(c.tw / 4); c.fh = Math.ceil(c.th / 4);
}

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- herramientas de dibujo (en px de pantalla del instante de referencia de la capa) ----------
let C = null, F = null, R = Math.random;
const rnd = (a, b) => a + (b - a) * R();
const pick = (arr) => arr[Math.floor(R() * arr.length)];
const ink = (w = 0, a = 0, p = 0) => `rgb(${Math.min(255, w) | 0},${Math.min(255, a) | 0},${Math.min(255, p) | 0})`;
const W = (v) => ink(v, 0, 0);                 // blanca / lavanda
const A = (v) => ink(0, v, 0);                 // ámbar
const P = (v) => ink(0, 0, v);                 // rosa
const CREMA = (v) => ink(v * 0.7, v * 0.5, 0);      // crema de las ondas y pestañas (aporte medido ≈ +32, +27, +23)
const ROSA = (v) => ink(v * 0.6, v * 0.2, v * 0.5);  // rosa blanquecino de glifos y texto (≈ +36, +29, +28)

function rect(x, y, w, h, col) { C.fillStyle = col; C.fillRect(x, y, w, h); }
function rrect(x, y, w, h, r, col) {
  C.fillStyle = col; C.beginPath(); C.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); C.fill();
}
function poly(pts, col, lw) {
  C.strokeStyle = col; C.lineWidth = lw; C.beginPath();
  pts.forEach(([x, y], i) => (i ? C.lineTo(x, y) : C.moveTo(x, y))); C.stroke();
}
// fondo oscuro de panel (textura aparte, baja resolución)
function panel(x, y, w, h, v = 1) { F.fillStyle = `rgb(${Math.round(255 * v)},0,0)`; F.fillRect(x, y, w, h); }
function curva(pts, col, lw = 0.8) {           // spline Catmull-Rom por los puntos
  C.strokeStyle = col; C.lineWidth = lw; C.beginPath(); C.moveTo(...pts[0]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    C.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  C.stroke();
}
// cable de interfaz: sale vertical (o horizontal) y llega igual, con curva suave
function cable(x0, y0, x1, y1, col, lw = 0.8, vertical = true) {
  C.strokeStyle = col; C.lineWidth = lw; C.beginPath(); C.moveTo(x0, y0);
  if (vertical) { const dy = (y1 - y0) * 0.55; C.bezierCurveTo(x0, y0 + dy, x1, y1 - dy, x1, y1); }
  else { const dx = (x1 - x0) * 0.55; C.bezierCurveTo(x0 + dx, y0, x1 - dx, y1, x1, y1); }
  C.stroke();
}

// Fuente de píxeles 3×5 (texto diminuto de la interfaz: rótulos en cajas, columnas de texto, "DDS692")
const F35 = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', K: '101110100110101',
  L: '100100100100111', N: '110101101101101', O: '010101101101010', P: '110101110100100', R: '110101110101101',
  S: '011100010001110', T: '111010010010010', U: '101101101101111', X: '101101010101101', Z: '111001010100111',
  0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001',
  5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
  '-': '000000111000000', '.': '000000000000010', ':': '000010000010000', '=': '000111000111000',
};
const CHARS = Object.keys(F35).filter((k) => /[A-Z0-9]/.test(k));
function letra(ch, x, y, s, col) {
  const g = F35[ch]; if (!g) return;
  C.fillStyle = col;
  for (let i = 0; i < 15; i++) if (g[i] === '1') C.fillRect(x + (i % 3) * s, y + Math.floor(i / 3) * s, s * 0.92, s * 0.92);
}
// texto de cajas: letras como bloques gruesos (en el original se leen como trazos ámbar/rosa, no como letras)
function bloquesTexto(n, x, y, s, col) {
  C.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const xx = x + i * 4 * s, f = pick([[0, 5], [0, 2.2, 2.8, 5], [1, 5], [0, 3.5]]);
    for (let k = 0; k < f.length; k += 2) C.fillRect(xx, y + f[k] * s, 3.2 * s, (f[k + 1] - f[k]) * s);
  }
}
// texto de píxeles: s = tamaño de celda; paso = 4 celdas por letra
function ptexto(txt, x, y, s, col) { for (let i = 0; i < txt.length; i++) letra(txt[i], x + i * 4 * s, y, s, col); }
const azar = (n) => Array.from({ length: n }, () => (R() < 0.14 ? '-' : pick(CHARS))).join('');
// bloque de texto denso (filas de caracteres diminutos con huecos)
function textoDenso(x, y, w, h, s, cols, prob = 0.65, paso = 9) {
  for (let yy = y; yy < y + h; yy += paso) {
    let xx = x + rnd(0, 6);
    while (xx < x + w) {
      const n = Math.floor(rnd(2, 7));
      if (R() < prob) ptexto(azar(n), xx, yy, s, pick(cols));
      xx += (n * 4 + rnd(2, 5)) * s;
    }
  }
}

// Glifos de laberinto (los "≡", "⊐", "L" de las columnas de componentes): filas de barras de píxeles
const GLIFOS = {
  eq: ['#####', '.....', '#####', '.....', '#####'],
  eq2: ['#####', '.....', '#####'],
  laber: ['#####', '#....', '#.###', '#...#', '###.#'],
  ese: ['####.', '...#.', '#####', '.#...', '.####'],
  ele: ['#....', '#....', '####.', '.....', '#####'],
  te: ['..#..', '####.', '..#..', '..###'],
  ce: ['#####', '....#', '#####'],
  efe: ['#####', '#....', '###..', '#....', '#.###'],
  e2: ['#####', '#....', '#####', '....#', '#####'],
  ge: ['####.', '#....', '#.###', '#...#', '#####'],
};
function glifo(nombre, x, y, w, h, col) {
  const g = GLIFOS[nombre], cw = w / g[0].length, ch = h / g.length;
  C.fillStyle = col;
  g.forEach((row, j) => {
    let i = 0;
    while (i < row.length) {
      if (row[i] !== '#') { i++; continue; }
      let k = i; while (k < row.length && row[k] === '#') k++;
      C.fillRect(x + i * cw, y + j * ch, (k - i) * cw, ch * 0.62);
      i = k;
    }
  });
}
// patita: punto chico arriba (con tallo) y, separada, una pastilla redondeada debajo
function pata(x, y, { punto = A(230), pastilla = null, pw = 8, ph = 11, tallo = 0, colTallo = W(55) } = {}) {
  if (tallo) poly([[x, y - 1], [x, y - tallo]], colTallo, 0.7);
  rect(x - 2, y - 2, 4, 4, punto);
  if (pastilla) rrect(x - pw / 2, y + 4, pw, ph, 1.6, pastilla);
}
// columna oscura de componente con rayado horizontal gris debajo de una patita
function columna(x, y, w, h, { raya = W(32), paso = 2.6, desde = 0 } = {}) {
  raya = raya.replace(/rgb\((\d+)/, (m, v) => 'rgb(' + Math.round(v * 1.8));   // rayado más visible (medido)
  panel(x - w / 2, y, w, h, 0.15);
  for (let yy = y + desde; yy < y + h; yy += paso) rect(x - w / 2 + 2, yy, w - 4, 0.9, raya);
}
// pila de cápsulas (los "0" en vertical): anillos redondeados apilados
function capsulas(x, y, w, n, col, paso = null) {
  const h = paso || w * 0.62;
  C.strokeStyle = col; C.lineWidth = Math.max(1.2, w * 0.14);
  for (let i = 0; i < n; i++) {
    C.beginPath(); C.roundRect(x + 1, y + i * h + 1, w - 2, h - 2.4, (h - 2.4) / 2); C.stroke();
  }
}
// "luna": anillo grueso abierto (los indicadores ámbar), de a0 a a1 en grados (0 = derecha, 90 = abajo)
function luna(x, y, r, a0, a1, col) {
  C.strokeStyle = col; C.lineWidth = r * 0.52; C.lineCap = 'butt';
  C.beginPath(); C.arc(x, y, r * 0.74, a0 * Math.PI / 180, a1 * Math.PI / 180); C.stroke();
}
// grupo de barras tipo ecualizador: barra apagada entera y parte baja encendida de altura variable
function barras(x, y, w, h, n = 7, v = 200, fondo = true) {
  const bw = w / n;
  if (fondo) panel(x - 3, y - 3, w + 6, h + 6, 1);
  for (let i = 0; i < n; i++) {
    const bx = x + i * bw + 0.6, ww = bw - 1.8;
    rect(bx, y, ww, h, W(v * 0.28));
    const f = pick([0.22, 0.3, 0.45, 0.6, 1, 1, 0.8]);
    rect(bx, y + h * (1 - f), ww, h * f, W(v * rnd(0.75, 1)));
  }
}
// forma de onda: rayitas verticales finas de alto variable, centradas en un eje
function onda(x, y, w, h, col, paso = 4.2, grosor = 1.5) {
  const f1 = rnd(1.5, 3.5), f2 = rnd(5, 9), ph = rnd(0, 6);
  for (let xx = x; xx < x + w; xx += paso * rnd(0.7, 1.3)) {
    const u = (xx - x) / w;
    const env = 0.3 + 0.7 * Math.abs(Math.sin(u * Math.PI * f1 + ph)) * (0.6 + 0.4 * Math.sin(u * f2));
    const a = (h / 2) * Math.min(1, Math.abs(env) * rnd(0.3, 1.15));
    rect(xx, y + h / 2 - a, grosor, 2 * a, col);
  }
}
// pestañas: bloques apilados color crema con renglones (columna de lista)
function pestanas(x, y, w, h, n, paso, v = 120) {
  for (let i = 0; i < n; i++) {
    const yy = y + i * paso;
    panel(x - 2, yy - 2, w + 4, h + 4, 0.5);
    rect(x, yy, w * 0.72, h, CREMA(v * 0.55));
    for (let k = 0; k < 3; k++) rect(x + 2, yy + 2.5 + k * (h - 4) / 3, w * rnd(0.25, 0.6), 1.3, CREMA(v));
  }
}
// campana gaussiana rellena con borde más claro y base con marcas
function campana(x, y, w, h, relleno, borde, base = null) {
  C.beginPath(); C.moveTo(x, y + h);
  for (let i = 0; i <= 48; i++) { const u = i / 48, g = Math.exp(-Math.pow((u - 0.5) / 0.18, 2)); C.lineTo(x + u * w, y + h - g * h); }
  C.closePath();
  if (relleno) { C.fillStyle = relleno; C.fill(); }
  if (borde) { C.strokeStyle = borde; C.lineWidth = 1; C.stroke(); }
  if (base) { poly([[x - w * 0.15, y + h], [x + w * 1.15, y + h]], base, 0.8); for (let k = 0; k <= 10; k++) rect(x - w * 0.15 + k * w * 1.3 / 10 - 1, y + h + 1.5, 2, 2.5, base); }
}
// rótulo entre corchetes con letras serif espaciadas
function rotulo(x, y, w, h, txt, col, fs, colB = col) {
  const t = Math.max(4, h * 0.16);
  poly([[x + t, y], [x, y], [x, y + h], [x + t, y + h]], colB, 1.1);
  poly([[x + w - t, y], [x + w, y], [x + w, y + h], [x + w - t, y + h]], colB, 1.1);
  C.fillStyle = col; C.font = `bold ${fs}px "Times New Roman", Georgia, serif`; C.textBaseline = 'middle';
  const x0 = x + t + fs * 0.6, paso = (w - 2 * t - fs * 1.6) / (txt.length - 1);
  for (let i = 0; i < txt.length; i++) C.fillText(txt[i], x0 + i * paso, y + h / 2 + 0.5);
}
// caja de esquema: borde fino de rayas y puntos, texto de píxeles y un glifo grande ámbar a la derecha
function caja(x, y, w, h, { borde = A(150), texto = ROSA(200), filas = 2, glifoG = null, colG = A(240), lineas = null } = {}) {
  panel(x, y, w, h, 0.35);
  C.strokeStyle = borde; C.lineWidth = 1; C.setLineDash([6, 2, 2, 2]);
  C.strokeRect(x, y, w, h); C.setLineDash([]);
  const s = 1.15;
  for (let f = 0; f < filas; f++) {
    let xx = x + 10; const yy = y + h * 0.5 - 2.5 * s + (f - (filas - 1) / 2) * 7.5 * s;
    const n = lineas ? lineas[f] : Math.floor(rnd(2, 4));
    for (let k = 0; k < n; k++) { const m = Math.floor(rnd(2, 6)); bloquesTexto(m, xx, yy, s, texto); xx += (m * 4 + 4) * s; }
  }
  if (glifoG === 'pastilla') {
    rrect(x + w - 34, y + h / 2 - 7, 24, 5.5, 2.5, colG); rrect(x + w - 34, y + h / 2 + 1.5, 24, 5.5, 2.5, colG);
    rect(x + w - 34, y + h / 2 - 3, 4, 6, colG); rect(x + w - 14, y + h / 2 - 3, 4, 6, colG);
  } else if (glifoG) {
    const s2 = Math.min(3.4, (h - 10) / 5), gw = glifoG.length * 4 * s2 - s2;
    ptexto(glifoG, x + w - 10 - gw, y + h / 2 - 2.5 * s2, s2, colG);
  }
}

// ---------- Capa A (T = 3.6): trazada en t = 0 (z = 3.6) ----------
function capaA() {
  // bloque de texto denso arriba al centro (ámbar apagado y lavanda)
  textoDenso(250, 0, 325, 122, 1.0, [ink(20, 60, 5), ink(45, 45, 10), W(55), ink(25, 75, 15)], 0.7, 9.5);
  glifo('eq', 262, 103, 13, 9, W(140)); glifo('eq2', 318, 104, 14, 6, ROSA(170));
  // patitas de arriba a la izquierda, con tallos hasta el borde
  for (const x of [30, 73, 115, 160, 200]) pata(x, 42, { punto: A(120), pastilla: A(130), pw: 7, ph: 9, tallo: 42 });
  rrect(185, 80, 10, 8, 2, ROSA(160));
  // fila de patitas izquierda (y = 209): pastillas ámbar, columnas oscuras y glifos
  const xl = [107, 133, 155, 182, 208, 232, 253];
  for (const x of xl) cable(x, 207, x - rnd(25, 80), rnd(70, 140), R() < 0.5 ? W(60) : A(90), 0.75);
  for (const x of xl) columna(x, 226, 20, 74, { raya: W(26), desde: 20 });
  xl.forEach((x, i) => pata(x, 209, { punto: A(200), pastilla: i === 1 ? ink(90, 210, 30) : A(225), pw: 9, ph: i === 1 ? 24 : 13 }));
  glifo('eq', 172, 232, 23, 9, A(230)); glifo('eq', 230, 231, 16, 14, ROSA(210));
  glifo('eq2', 255, 240, 17, 5, W(150)); glifo('ele', 172, 271, 23, 16, A(220)); glifo('eq2', 230, 257, 20, 5, W(130));
  for (const x of [290, 312]) pata(x, 222, { punto: W(150), pastilla: W(110), pw: 7, ph: 9 });
  // fila derecha de arriba: glifos sobre columnas oscuras y patitas en y = 229
  const xt = [776, 819, 862, 905, 948, 991, 1034, 1077, 1120];
  for (const x of xt) columna(x, 152, 24, 74, { raya: W(22), desde: 4 });
  glifo('eq', 765, 163, 20, 10, A(220)); glifo('e2', 852, 162, 23, 16, ROSA(220)); glifo('ce', 1112, 167, 23, 13, ROSA(170));
  glifo('ce', 985, 180, 15, 8, A(200)); glifo('ce', 1025, 181, 20, 16, A(210)); glifo('te', 765, 205, 22, 13, A(210));
  glifo('eq', 980, 202, 23, 20, A(220)); glifo('efe', 1068, 202, 20, 15, ROSA(180)); glifo('ele', 940, 195, 20, 13, A(190));
  glifo('te', 807, 180, 23, 10, A(180));
  for (const x of xt) pata(x, 229, { punto: A(230) });
  // escalera de rayitas arriba a la derecha
  for (let k = 0; k < 9; k++) rect(868, 2 + k * 6, rnd(14, 23), 2.4, ink(120, 20, 70));
  for (let k = 0; k < 6; k++) rect(905, 4 + k * 6, rnd(10, 18), 2, ink(80, 30, 40));
  // renglones de texto punteado entre las dos filas
  textoDenso(752, 350, 350, 30, 0.9, [W(70), ink(50, 50, 10)], 0.75, 8);
  // cables entre la fila de arriba (y = 229) y la de abajo (y = 391)
  const xb = [776, 819, 846, 868, 889, 911, 938, 982, 1025, 1068, 1095, 1116, 1144, 1172, 1193, 1214];
  const pares = [[776, 868], [776, 889], [819, 911], [819, 938], [862, 868], [862, 1025], [905, 1068], [905, 982], [948, 1095],
    [948, 1116], [991, 1144], [1034, 1068], [1034, 1172], [1077, 1193], [1120, 1214], [1120, 1095], [991, 846], [776, 846]];
  pares.forEach(([a, b], i) => cable(a, 232, b, 388, i % 3 === 0 ? A(120) : W(70), 0.8));
  // fila derecha de abajo: patitas en y = 391, pastillas ámbar y columnas con glifos
  for (const x of [776, 819, 938, 982, 1025, 1068]) columna(x, 402, 23, 78, { raya: W(30), desde: 4 });
  const conPastilla = { 846: 1, 868: 1, 889: 1, 911: 1, 1095: 2, 1116: 1, 1172: 1, 1193: 1, 1214: 1 };
  for (const x of xb) pata(x, 391, { punto: A(230), pastilla: conPastilla[x] ? A(x > 1150 ? 150 : 225) : null, pw: 9, ph: conPastilla[x] === 2 ? 22 : 11 });
  glifo('laber', 768, 414, 18, 18, ROSA(230)); glifo('ese', 811, 435, 18, 17, ink(160, 120, 120));
  glifo('eq', 928, 410, 22, 18, ROSA(230)); glifo('eq2', 928, 450, 22, 8, A(220));
  glifo('ele', 972, 418, 20, 14, A(220)); glifo('eq2', 972, 450, 20, 5, ROSA(180)); glifo('te', 1017, 425, 18, 15, A(220));
  capsulas(1059, 397, 19, 2, ROSA(220), 10); capsulas(1059, 428, 19, 4, A(230), 10.5);
}

// ---------- Capas Ar y Ar2 (plano de los rótulos, pasa la cámara en t ≈ 3.9): trazadas en t = 0 (z = 3.87) ----------
// Son los mismos tres rótulos entre corchetes: hasta t ≈ 1.5 dicen "2JDO9E 2NK.I" y después "X7S6464ATZ.A".
function rotulosA() { rotulosTexto('2JDO9E 2NK.I'); }
function rotulosA2() { rotulosTexto('X7S6464ATZ.A'); }
function rotulosTexto(t) {
  rotulo(505, 261, 131, 21, t, ink(40, 200, 30), 6.5, A(180));
  rotulo(598, 303, 106, 19, t, ink(30, 170, 20), 5.5, A(160));
  rotulo(658, 180, 87, 13, t, ink(30, 120, 15), 4.4, A(120));
}

// ---------- Capa Am (A lejana, z = 11.6 en t = 0): racimo de cinco lunas ámbar chicas ----------
function lunasA() {
  luna(425, 147, 7, -110, 110, A(240)); luna(452, 145, 7, -70, 110, A(230)); luna(412, 162, 5.5, -90, 10, A(210));
  luna(440, 165, 7, -60, 115, A(230)); luna(465, 167, 7, -110, 100, A(240));
}

// ---------- Capa Ac (A lejana, z = 11.6 en t = 0): campana de contorno lavanda con base (se ve de t ≈ 6 a 4.5) ----------
function campanaA() {
  campana(318, 138, 94, 77, W(18), ink(110, 0, 50), W(70));
}

// ---------- Capa Ab (A lejana, z = 8.1 en t = 3.5): campanas rosas sobre una base con patitas ----------
function campanasA() {
  campana(150, 75, 155, 130, ink(0, 45, 190), ink(70, 30, 190));
  campana(75, 138, 58, 67, ink(0, 35, 145), ink(40, 20, 150));
  campana(140, 108, 60, 97, ink(70, 0, 60), ink(100, 0, 60));
  campana(118, 145, 45, 60, ink(50, 0, 40), ink(80, 0, 40));
  campana(262, 150, 40, 55, ink(50, 0, 50), ink(70, 0, 50));
  poly([[20, 205], [310, 205]], W(70), 0.8);
  for (let x = 160; x <= 300; x += 12) rect(x - 1, 212, 2, 3, W(90));
  for (const x of [38, 68, 98]) rrect(x - 4, 197, 8, 22, 2, ink(150, 0, 60));
}

// ---------- Capa C (T = 5.9): trazada en t = 2 (z = 3.9) ----------
function capaC() {
  // fila de patitas blancas (y = 212) con tallos que suben
  const xs = [125, 162, 187, 205, 231, 255, 274, 292];
  for (const x of xs) curva([[x, 210], [x, 190], [x - rnd(10, 40), rnd(120, 160)], [x - rnd(40, 110), rnd(40, 90)]], W(60), 0.7);
  columna(163, 220, 22, 70, { raya: W(18), desde: 66 }); columna(231, 228, 24, 56, { raya: W(18), desde: 60 });
  for (const x of xs) pata(x, 212, { punto: W(190) });
  capsulas(153, 221, 20, 2, ROSA(240), 11); capsulas(153, 245, 20, 4, W(200), 10.5);
  rrect(182, 218, 11, 22, 2, W(220)); rrect(200, 218, 11, 12, 2, W(180));
  for (const x of [255, 274, 292]) rrect(x - 5, 217, 11, 12, 2, ink(150, 0, 40));
  glifo('eq2', 222, 232, 20, 8, W(180)); glifo('ce', 222, 268, 20, 12, W(170)); glifo('te', 115, 245, 15, 10, W(120));
  // punto rosa con anillo oscuro
  panel(352, 252, 32, 32, 0.8);
  C.fillStyle = ink(70, 40, 255); C.beginPath(); C.arc(368, 268, 7.5, 0, 6.2832); C.fill();
  C.strokeStyle = W(40); C.lineWidth = 0.8; C.beginPath(); C.arc(368, 268, 15, 0, 6.2832); C.stroke();
}

// ---------- Capa Cb (C, z = 3.9 en t = 2): campanas rosas arriba al centro, se ven de t ≈ 1.2 a 2.7 ----------
function campanasC() {
  campana(498, 35, 52, 55, P(150), P(120));
  campana(545, 6, 70, 84, ink(40, 0, 190), ink(60, 0, 200));
}

// ---------- Capa Cc (C, z = 6.9 en t = 7): campanas rosas al centro-izquierda, se ven de t ≈ 6.5 a 8 ----------
function campanasC2() {
  campana(352, 133, 80, 82, ink(20, 40, 190), ink(60, 30, 200));
  campana(318, 165, 40, 50, ink(20, 0, 130), ink(40, 0, 130)); campana(296, 178, 30, 37, ink(20, 0, 110), null);
  campana(340, 150, 45, 65, ink(60, 0, 40), ink(80, 0, 50));
  poly([[285, 215], [445, 215]], W(60), 0.8);
}

// ---------- Capa Cf (C lejana, z = 10.4 en t = 3.5): cuatro grupos de barras chicas ----------
function barrasC() {
  for (const x of [245, 305, 365, 425]) barras(x, 331, 45, 28, 7, 210);
}

// ---------- Capa Bf (B lejana, z = 8.4 en t = 0): lunas grandes, barras, ondas y pestañas ----------
function lejosB() {
  // cuatro grupos de barras al centro y su texto gris
  for (const x of [657, 727, 793, 862]) barras(x, 213, 50, 34, 7, 215);
  for (const x of [657, 727, 793, 862]) ptexto(azar(5), x + 2, 256, 0.9, W(80));
  // panel de ondas abajo a la izquierda
  onda(225, 305, 65, 30, CREMA(130), 4.2); onda(225, 340, 130, 32, CREMA(170), 4.2);
  textoDenso(228, 398, 190, 24, 1.0, [W(80), W(55)], 0.8, 7.5); onda(225, 430, 190, 20, W(80), 4.5);
  onda(470, 302, 170, 26, W(110), 4.8); onda(470, 345, 170, 27, CREMA(170), 4); onda(470, 375, 170, 25, CREMA(140), 4.2);
  onda(470, 420, 170, 30, ink(150, 60, 80), 4.2); onda(470, 458, 170, 20, CREMA(130), 4.2);
  for (const [x, y, w, h] of [[222, 300, 425, 178]]) panel(x, y, w, h, 0.25);
  pestanas(393, 305, 32, 16, 8, 22.4, 150);
  ptexto('DDS692', 350, 336, 1.2, W(90));
}

// ---------- Capa Bm (B lejana, z = 8.4 en t = 0): cinco lunas ámbar arriba a la derecha, se apagan en t ≈ 1.4 ----------
function lunasB() {
  for (const [x, y, r] of [[883, 78, 12], [934, 78, 11], [910, 112, 11], [959, 112, 11]]) panel(x - r, y - r, 2 * r, 2 * r, 0.6);
  luna(883, 78, 12, -110, 110, A(240)); luna(934, 78, 11, -70, 110, A(220)); luna(860, 103, 8, -150, 40, A(200));
  luna(910, 112, 11, -60, 115, A(230)); luna(959, 112, 11, -110, 100, A(240));
}

// ---------- Capa Bn (B cerca, T = 8.4): trazada en t = 6 (z = 2.4) ----------
function cercaB() {
  // líneas largas de la grilla del plano
  for (const x of [255, 385, 518, 775, 1032]) poly([[x, -200], [x, 700]], W(55), 1.4);
  for (const y of [269, 400]) poly([[-300, y], [1600, y]], W(50), 1.2);
  // cables largos que cruzan de arriba abajo
  curva([[288, -60], [300, 40], [325, 125], [335, 240], [385, 430], [400, 560]], A(140), 1.1);
  curva([[340, -60], [365, 60], [380, 125], [420, 239], [470, 380], [520, 560]], W(90), 1);
  curva([[600, -40], [640, 80], [700, 200], [760, 330], [790, 440]], W(70), 0.9);
  // cajas en cuatro columnas
  const col1 = [[-79, 43, null], [7, 43, 'IOI'], [100, 35, null], [175, 35, null], [272, 30, null], [341, 45, '5H'], [424, 30, null], [516, 36, null]];
  const col2 = [[8, 42, 'pastilla'], [114, 41, '='], [220, 40, 'IOH'], [321, 40, null], [426, 40, null]];
  col1.forEach(([y, h, g], i) => caja(95, y, 147, h, { glifoG: g, texto: i % 2 ? A(220) : ROSA(210), filas: h > 38 ? 3 : 2 }));
  col2.forEach(([y, h, g], i) => caja(407, y, 145, h, { glifoG: g, texto: i % 2 ? ROSA(210) : A(220), filas: 2 }));
  caja(718, 95, 148, 40, { glifoG: '5H', texto: ROSA(220), filas: 1, lineas: [3] });
  caja(718, 341, 148, 43, { glifoG: null, texto: A(0), filas: 0 });
  caja(1031, 155, 145, 35, { glifoG: 'pastilla', texto: ROSA(200), filas: 2 });
  caja(1031, 289, 145, 30, { glifoG: 'pastilla', texto: ROSA(200), filas: 1 });
  // cables entre columnas de cajas (salen del borde derecho, llegan al izquierdo)
  const sal1 = [28, 117, 192, 287, 363, 439], ent2 = [29, 134, 240, 341, 446];
  for (let i = 0; i < 9; i++) cable(242, pick(sal1), 407, pick(ent2), i % 2 ? A(130) : W(75), 0.9, false);
  const sal2 = [29, 134, 240, 341, 446], ent3 = [115, 362];
  for (let i = 0; i < 6; i++) cable(552, pick(sal2), 718, pick(ent3), i % 2 ? A(130) : W(75), 0.9, false);
  for (let i = 0; i < 3; i++) cable(866, pick([115, 362]), 1031, pick([172, 304]), i % 2 ? A(120) : W(70), 0.9, false);
  // fila de componentes de arriba (patitas en y = 114 con glifos encima)
  const xu = [215, 245, 272, 302, 330, 357, 387];
  for (const x of xu) columna(x, 56, 22, 56, { raya: W(20), desde: 50 });
  for (const x of xu) pata(x, 114, { punto: A(220) });
  glifo('eq', 205, 68, 20, 12, A(220)); glifo('eq2', 236, 84, 18, 8, A(200)); glifo('ele', 262, 66, 18, 24, A(210));
  glifo('ce', 293, 92, 18, 14, ROSA(210)); glifo('eq', 320, 70, 20, 12, A(210)); glifo('eq2', 348, 72, 18, 26, A(200));
  glifo('eq', 378, 66, 18, 32, A(190)); rrect(305, 117, 10, 8, 2, ROSA(200));
  // fila de patitas (y = 219) con pastillas y columnas con glifos
  const xp = [102, 132, 150, 164, 178, 192, 210, 265, 295, 312, 328, 345, 362, 375, 390];
  for (const x of [210, 235, 262, 295, 400]) columna(x, 236, 20, 50, { raya: W(24), desde: 26 });
  for (const x of xp) pata(x, 219, { punto: A(220), pastilla: [150, 164, 178, 192, 312, 328].includes(x) ? A(225) : null, pw: 9, ph: 11 });
  glifo('laber', 203, 239, 17, 12, ROSA(220)); glifo('eq', 228, 241, 15, 9, A(220)); glifo('eq', 256, 241, 12, 11, ROSA(200));
  capsulas(288, 240, 15, 4, A(230), 8); glifo('ce', 395, 241, 12, 13, W(170));
  // patitas dentro de la caja de la columna 3 (y = 341)
  const xc = [733, 753, 778, 793, 807, 821, 840, 867, 896, 923, 941, 956, 973, 991, 1006, 1020];
  for (const x of [896, 923, 973, 1006]) columna(x, 352, 20, 44, { raya: W(24), desde: 4 });
  for (const x of xc) pata(x, 339, { punto: A(220), pastilla: [778, 793, 807, 821, 923, 941].includes(x) ? A(225) : null, pw: 9, ph: 10 });
  for (const x of [778, 896, 991]) curva([[x, 337], [x, 300], [x - 30, 260], [x - 80, 230]], W(60), 0.8);
  ptexto('IOI', 830, 351, 4.4, A(235)); glifo('laber', 726, 356, 15, 11, ROSA(220)); glifo('eq', 756, 369, 12, 10, A(220));
  capsulas(916, 346, 15, 5, A(230), 9); glifo('ele', 966, 351, 15, 38, A(210));
  // ondas centrales y columna de bloques crema
  panel(305, 290, 340, 170, 0.25);
  onda(310, 319, 330, 25, W(140), 4); onda(310, 362, 330, 18, W(85), 4.5); onda(310, 389, 330, 20, ink(130, 20, 60), 4);
  onda(310, 424, 190, 25, CREMA(150), 4); onda(500, 422, 140, 28, CREMA(200), 3.6);
  pestanas(443, 292, 25, 14, 9, 18.5, 170);
  // punto blanco a la izquierda
  C.fillStyle = W(200); C.beginPath(); C.arc(83, 444, 3, 0, 6.2832); C.fill();
}

// ---------- Capa Bx (B pasando la cámara, z = 0.4 en t = 0): el glifo crema enorme y borroso de la izquierda ----------
function manchaB() {
  ptexto('IOI', 2, 182, 9, CREMA(255)); ptexto('IOI', 2, 238, 9, CREMA(220));
}

export function dibujarCapa(capa, ctx, ctxFondo, seed) {
  C = ctx; F = ctxFondo; R = mulberry32(seed);
  for (const [c, tpu] of [[ctx, capa.tpu], [ctxFondo, capa.tpuF]]) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'butt';
    const k = tpu * capa.zRef / 4;
    c.setTransform(k, 0, 0, k, -tpu * (VP[0] * capa.zRef / 4 + capa.b[0]), -tpu * (VP[1] * capa.zRef / 4 + capa.b[1]));
  }
  capa.dibujar();
  for (const c of [ctx, ctxFondo]) c.setTransform(1, 0, 0, 1, 0, 0);
}
