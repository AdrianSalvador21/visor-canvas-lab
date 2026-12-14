// Empaqueta la escena aprobada (composition.html) para el paquete de un solo canvas.
//   node export-scene.mjs   -> dist/brain-scene/brain-scene.data.js
// Carga la composición en Chrome headless, recorre la escena de Three.js ya construida y serializa
// exactamente lo que se ve: geometrías (cuantizadas), shaders, uniforms, jerarquía y transformaciones,
// más los parámetros de los circuitos. Así el paquete no regenera nada: usa los mismos datos.
import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.setViewport({ width: 1920, height: 704 });
  await page.goto(`http://127.0.0.1:${server.address().port}/composition.html`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__export, { timeout: 60000 });

  const out = await page.evaluate(() => {
    const X = window.__export, U = X.U, bufs = [];
    // cuantización: enteros pequeños -> u8 exacto; resto -> u16 lineal entre min y max
    const enc = (arr) => {
      let mn = Infinity, mx = -Infinity, ints = true;
      for (let i = 0; i < arr.length; i++) { const v = arr[i]; if (v < mn) mn = v; if (v > mx) mx = v; if (ints && v !== Math.round(v)) ints = false; }
      if (!arr.length) { mn = 0; mx = 0; }
      if (ints && mn >= 0 && mx <= 255) { const u = new Uint8Array(arr.length); u.set(arr); bufs.push(u); return { t: 'u8', n: arr.length, b: bufs.length - 1 }; }
      const u = new Uint16Array(arr.length), r = mx - mn || 1;
      for (let i = 0; i < arr.length; i++) u[i] = Math.round(((arr[i] - mn) / r) * 65535);
      bufs.push(u); return { t: 'u16', n: arr.length, b: bufs.length - 1, mn, mx };
    };
    const vec = (v) => (v.isVector4 ? { v4: [v.x, v.y, v.z, v.w] } : v.isVector3 ? { v3: [v.x, v.y, v.z] } : v.isVector2 ? { v2: [v.x, v.y] } : null);
    const mats = new Map(), geos = new Map(), matList = [], geoList = [];
    const serMat = (m) => {
      if (mats.has(m)) return mats.get(m);
      const uniforms = {};
      for (const [k, u] of Object.entries(m.uniforms)) {
        const v = u.value;
        if (U[k] === u) uniforms[k] = { shared: k };
        else if (v && v.isTexture) uniforms[k] = { texture: 'particles' };
        else if (typeof v === 'number') uniforms[k] = { n: v };
        else if (Array.isArray(v)) uniforms[k] = { arr: v };
        else if (v && vec(v)) uniforms[k] = vec(v);
        else uniforms[k] = { unknown: String(v) };
      }
      matList.push({ vs: m.vertexShader, fs: m.fragmentShader, uniforms, blending: m.blending, depthTest: m.depthTest, depthWrite: m.depthWrite, transparent: m.transparent, colorWrite: m.colorWrite });
      mats.set(m, matList.length - 1); return matList.length - 1;
    };
    const serGeo = (g) => {
      if (geos.has(g)) return geos.get(g);
      const attrs = {};
      for (const [k, a] of Object.entries(g.attributes)) attrs[k] = { size: a.itemSize, ...enc(a.array) };
      geoList.push({ attrs, index: g.index ? enc(g.index.array) : null });
      geos.set(g, geoList.length - 1); return geoList.length - 1;
    };
    const serNode = (o) => {
      const n = { type: o.isPoints ? 'Points' : o.isLineSegments ? 'LineSegments' : o.isMesh ? 'Mesh' : 'Group',
        pos: o.position.toArray(), quat: o.quaternion.toArray(), scale: o.scale.toArray(), renderOrder: o.renderOrder, visible: o.visible,
        tag: o === X.spin ? 'spin' : o === X.orb ? 'orb' : undefined, children: o.children.map(serNode) };
      if (o.geometry) n.geo = serGeo(o.geometry);
      if (o.material) n.mat = serMat(o.material);
      return n;
    };
    const scene = serNode(X.scene), comp = serNode(X.comp);
    // empaqueta los buffers en uno solo (base64)
    let total = 0; const offs = bufs.map((b) => { const o = total; total += b.byteLength; total += (4 - (total % 4)) % 4; return o; });
    const all = new Uint8Array(total); bufs.forEach((b, i) => all.set(new Uint8Array(b.buffer, b.byteOffset, b.byteLength), offs[i]));
    let bin = ''; for (let i = 0; i < all.length; i += 0x8000) bin += String.fromCharCode.apply(null, all.subarray(i, i + 0x8000));
    const kinds = bufs.map((b) => (b instanceof Uint8Array ? 'u8' : 'u16'));
    return {
      manifest: {
        version: 1, scene, comp, mats: matList, geos: geoList, offs, kinds,
        camera: { fov: X.camera.fov, near: X.camera.near, far: X.camera.far, pos: X.camera.position.toArray() },
        constants: { LK: X.LK, LEN: X.LEN, DUR: X.DUR, ROT: X.ROT, REF: X.REF, COL: X.COL },
        circuits: X.circuits,
      },
      blob: btoa(bin),
    };
  });

  await mkdir(here('./dist/brain-scene/'), { recursive: true });
  const js = `// Generado por export-scene.mjs a partir de composition.html — no editar a mano.\n` +
    `// Escena exacta (geometrías cuantizadas, shaders, uniforms, jerarquía) del cerebro de partículas.\n` +
    `export const SCENE = ${JSON.stringify(out.manifest)};\n` +
    `export const BLOB = "${out.blob}";\n`;
  await writeFile(here('./dist/brain-scene/brain-scene.data.js'), js);
  console.log(`dist/brain-scene/brain-scene.data.js: ${(js.length / 1e6).toFixed(2)} MB, ${out.manifest.mats.length} materiales, ${out.manifest.geos.length} geometrías`);
} finally {
  await browser.close().catch(() => {});
  server.close();
}
