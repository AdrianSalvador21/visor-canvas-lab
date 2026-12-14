// Precalcula el cerebro a data/brain.bin para que la página cargue al instante.
//   node gen-brain.mjs          -> data/brain.bin      (modelo aprobado)
//   node gen-brain.mjs --lab    -> data/brain-lab.bin  (prueba: modelo anatómico completo)
// Formato: uint32 n, float32 escala, float32 cx,cy,cz (centro restado), luego n registros de 12 bytes:
//   int16 x,y,z (pos/escala*32767) · int8 nx,ny,nz · uint8 kind · uint8 brillo · uint8 semilla
import { writeFileSync } from 'node:fs';
import { buildBrain, setVariant, LAB_GYRI } from './brain.js';
const LAB = process.argv.includes('--lab');
if (LAB) setVariant('lab');
const t0 = Date.now();
const b = buildBrain(LAB ? { freq: LAB_GYRI.freq, warp: LAB_GYRI.warp } : {});
const n = b.kind.length, S = 0.6;
const buf = Buffer.alloc(20 + n * 12), dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
dv.setUint32(0, n, true); dv.setFloat32(4, S, true); b.center.forEach((v, k) => dv.setFloat32(8 + k * 4, v, true));
for (let i = 0; i < n; i++) {
  const o = 20 + i * 12;
  for (let k = 0; k < 3; k++) dv.setInt16(o + k * 2, Math.round((b.pos[i * 3 + k] / S) * 32767), true);
  for (let k = 0; k < 3; k++) dv.setInt8(o + 6 + k, Math.round(b.normal[i * 3 + k] * 127));
  dv.setUint8(o + 9, b.kind[i]); dv.setUint8(o + 10, Math.round(b.bright[i] * 255)); dv.setUint8(o + 11, Math.round(b.seed[i] * 255));
}
const OUT = LAB ? 'data/brain-lab.bin' : 'data/brain.bin';
writeFileSync(new URL('./' + OUT, import.meta.url), buf);
console.log(`${OUT}: ${n} partículas, ${(buf.length / 1e6).toFixed(2)} MB, tamaño ${b.size.map((v) => v.toFixed(3)).join('×')}, ${Date.now() - t0} ms`);
