// Entregables finales a partir del master (out/process-redesign-and-transformation-for-core-operations.mp4, generado por render.mjs).
//   node finalize.mjs [--name process-redesign-and-transformation-for-core-operations]
//     -> <name>-web.mp4   H.264 ligero para web (autoplay muted loop)
//     -> <name>.webm      VP9 para web
//     -> <name>-poster.jpg  póster (t = 4 s)
//     -> <name>-x3-preview.mp4  tres loops seguidos, para revisar que el loop no salta
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const NAME = (() => { const i = process.argv.indexOf('--name'); return i > 0 ? process.argv[i + 1] : 'process-redesign-and-transformation-for-core-operations'; })();
const o = (p) => fileURLToPath(new URL(`./out/${p}`, import.meta.url));
const MASTER = o(`${NAME}.mp4`);
if (!existsSync(MASTER)) throw new Error(`No existe ${MASTER}; corre primero: node render.mjs`);
const ff = (args) => {
  const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg falló: ${args.join(' ')}`);
};

ff(['-i', MASTER, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', o(`${NAME}-web.mp4`)]);
ff(['-i', MASTER, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-row-mt', '1', '-an', o(`${NAME}.webm`)]);
ff(['-ss', '4', '-i', MASTER, '-frames:v', '1', '-q:v', '2', o(`${NAME}-poster.jpg`)]);
ff(['-stream_loop', '2', '-i', MASTER, '-c', 'copy', o(`${NAME}-x3-preview.mp4`)]);
console.log('entregables listos en out/');
