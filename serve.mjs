// Visor de todos los banners: un solo servidor para marketing/.
//   npm run preview          -> http://localhost:4180/
// Sirve:
//   /                         index.html (el visor con el selector)
//   /<proyecto>/...           cada proyecto (composition.html, node_modules/three, data/…)
//   /original/<archivo.mp4>   los videos originales, con soporte de rangos para poder adelantar/loopear.
//                             Se leen de ./original/ (versionada en el repo) si existe; si no, de la carpeta
//                             STRATIS_VIDEOS (por defecto ~/Downloads/Videos Stratis).
// Variables: PORT (4180), STRATIS_VIDEOS (carpeta de los videos originales cuando no existe ./original/).
import { createServer } from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));   // sin separador final
// los originales: primero ./original/ (la copia del repo); si no está, STRATIS_VIDEOS o ~/Downloads/Videos Stratis
const LOCAL_VIDEOS = join(ROOT, 'original');
const VIDEOS = existsSync(LOCAL_VIDEOS) ? LOCAL_VIDEOS : resolve(process.env.STRATIS_VIDEOS || join(homedir(), 'Downloads', 'Videos Stratis'));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm',
};

// ruta segura dentro de una carpeta base (sin escaparse con ..)
function inside(base, rel) {
  const p = resolve(base, normalize(rel).replace(/^([/\\])+/, ''));
  return p === base || p.startsWith(base + sep) ? p : null;
}

async function sendFile(req, res, file) {
  const info = await stat(file);
  if (info.isDirectory()) return sendFile(req, res, join(file, 'index.html'));
  const type = TYPES[extname(file).toLowerCase()] || 'application/octet-stream';
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (range) {
    const start = range[1] ? Number(range[1]) : 0, end = range[2] ? Number(range[2]) : info.size - 1;
    res.writeHead(206, { 'Content-Type': type, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${info.size}`, 'Accept-Ranges': 'bytes' });
    createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': info.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
  createReadStream(file).pipe(res);
}

export function startServer(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const file = path.startsWith('/original/') ? inside(VIDEOS, path.slice('/original/'.length)) : inside(ROOT, path === '/' ? 'index.html' : path);
      if (!file) { res.writeHead(403).end(); return; }
      await sendFile(req, res, file);
    } catch {
      if (!res.headersSent) res.writeHead(404).end('not found');
    }
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const server = await startServer(Number(process.env.PORT || 4180));
  const { banners } = JSON.parse(await readFile(join(ROOT, 'banners.json'), 'utf8'));
  console.log(`Visor: http://localhost:${server.address().port}/`);
  console.log(`  ${banners.filter((b) => b.project).length} de ${banners.length} banners con proyecto · originales desde: ${VIDEOS}`);
}
