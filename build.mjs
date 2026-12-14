// Arma dist/: el sitio estático del visor, listo para publicar (Vercel u otro hosting estático).
//   npm run build            -> dist/
// Contenido de dist/:
//   index.html, banners.json   el visor y su manifiesto
//   assets/                    recursos del visor (logo de Stratis)
//   original/                  los videos originales (copiados de ./original/)
//   <proyecto>/                por cada banner con proyecto: composition.html y los archivos locales que carga
//                              (data/, *.js, los .mjs que importa el navegador), sin node_modules, out, frames,
//                              _old, ref, dist, scripts de render/serve/finalize, package*.json ni documentación
//   <proyecto>/node_modules/three/build/three.module.js
//                              copiado del node_modules/three raíz (npm install), porque cada composition.html
//                              lo pide con un import map a esa ruta
// Node puro, sin dependencias.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const DIST = join(ROOT, 'dist');
const THREE_DIR = join(ROOT, 'node_modules', 'three');

// carpetas que nunca van al sitio (en cualquier nivel del proyecto)
const SKIP_DIRS = new Set(['node_modules', 'out', 'frames', '_old', 'ref', 'dist', 'analisis']);
// archivos que nunca van al sitio
const SKIP_FILES = new Set(['package.json', 'package-lock.json', '.gitignore']);
const SKIP_EXT = new Set(['.md', '.zip']);

function fail(msg) { console.error(`build: ${msg}`); process.exit(1); }

if (!existsSync(join(THREE_DIR, 'build', 'three.module.js'))) fail('falta node_modules/three: corre npm install en marketing/.');
const threeVersion = JSON.parse(readFileSync(join(THREE_DIR, 'package.json'), 'utf8')).version;

// .mjs que el navegador sí importa: los que se citan con ruta relativa desde composition.html
// o desde otro archivo que se publica (por ejemplo modelo.mjs en embedded-specialists-…)
function browserModules(projectDir) {
  const keep = new Set();
  const queue = ['composition.html'];
  const seen = new Set();
  while (queue.length) {
    const rel = queue.shift();
    if (seen.has(rel)) continue;
    seen.add(rel);
    const file = join(projectDir, rel);
    if (!existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/['"](\.{1,2}\/[^'"\s]+\.(?:mjs|js))['"]/g)) {
      const target = relative(projectDir, resolve(dirname(file), m[1])).split(sep).join('/');
      if (target.startsWith('..')) continue;
      if (target.endsWith('.mjs')) keep.add(target);
      queue.push(target);
    }
  }
  return keep;
}

// addons de three (three/addons/…, examples/jsm/…) que importe una composición: se copian también
function threeAddons(projectDir) {
  const text = readFileSync(join(projectDir, 'composition.html'), 'utf8');
  const found = new Set();
  for (const m of text.matchAll(/['"](?:three\/addons\/|three\/examples\/jsm\/|[./]*node_modules\/three\/examples\/jsm\/)([^'"]+)['"]/g)) found.add(m[1]);
  return found;
}

function copyProject(name) {
  const src = join(ROOT, name);
  const dst = join(DIST, name);
  if (!existsSync(join(src, 'composition.html'))) fail(`${name}/composition.html no existe.`);
  const modules = browserModules(src);
  let files = 0;
  cpSync(src, dst, {
    recursive: true,
    filter: (p) => {
      const rel = relative(src, p).split(sep).join('/');
      if (rel === '') return true;
      const parts = rel.split('/');
      if (parts.some((d) => SKIP_DIRS.has(d))) return false;
      if (statSync(p).isDirectory()) return true;
      const base = parts[parts.length - 1];
      const ext = extname(base).toLowerCase();
      if (SKIP_FILES.has(base) || SKIP_EXT.has(ext)) return false;
      if (ext === '.mjs' && !modules.has(rel)) return false;   // render/serve/finalize/medir…: solo para Node
      if (base.startsWith('_')) return false;                   // pruebas internas (_verify.html, _ov.mjs…)
      files++;
      return true;
    },
  });
  // three, en la ruta que pide el import map
  const threeDst = join(dst, 'node_modules', 'three', 'build');
  mkdirSync(threeDst, { recursive: true });
  cpSync(join(THREE_DIR, 'build', 'three.module.js'), join(threeDst, 'three.module.js'));
  for (const addon of threeAddons(src)) {
    const from = join(THREE_DIR, 'examples', 'jsm', addon);
    if (!existsSync(from)) fail(`${name}: el addon ${addon} no está en node_modules/three/examples/jsm.`);
    cpSync(from, join(dst, 'node_modules', 'three', 'examples', 'jsm', addon));
  }
  return files;
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

cpSync(join(ROOT, 'index.html'), join(DIST, 'index.html'));
cpSync(join(ROOT, 'banners.json'), join(DIST, 'banners.json'));
cpSync(join(ROOT, 'assets'), join(DIST, 'assets'), { recursive: true });

const { banners } = JSON.parse(readFileSync(join(ROOT, 'banners.json'), 'utf8'));

// originales
const ORIGINAL = join(ROOT, 'original');
let videos = 0;
if (existsSync(ORIGINAL)) {
  cpSync(ORIGINAL, join(DIST, 'original'), { recursive: true });
  videos = readdirSync(ORIGINAL).filter((f) => f.toLowerCase().endsWith('.mp4')).length;
  for (const b of banners) if (b.original && !existsSync(join(ORIGINAL, b.original))) console.warn(`  aviso: falta original/${b.original} (${b.id})`);
} else {
  console.warn('  aviso: no existe original/: el modo Comparar no tendrá videos.');
}

// proyectos
const projects = [...new Set(banners.map((b) => b.project).filter(Boolean))];
for (const p of projects) {
  const n = copyProject(p);
  console.log(`  ${p}: ${n} archivo(s) + three ${threeVersion}`);
}

console.log(`dist/ listo: ${projects.length} proyectos, ${videos} originales.`);
