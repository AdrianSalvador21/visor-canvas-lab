// Render determinista de composition.html (por defecto 1920×704, ≈2.72:1 como la referencia 1302×478).
//   node render.mjs                       -> out/product-design-methodology.mp4 (8 s, 30 fps, 240 cuadros)
//   node render.mjs --fps 60              -> out/product-design-methodology-60fps.mp4
//   node render.mjs --stills 0,2,4       -> out/stills.png (hoja de contacto) + out/still-<t>.png
//   node render.mjs --loopcheck           -> compara t=0 con el último cuadro y con t=DUR (PSNR)
//   node render.mjs --refsheet            -> ref/ref-sheet.png desde ../original/ (hoja del original)
//   --query "dim=0.5"                    -> parámetros de la composición
import puppeteer from 'puppeteer-core';
import { spawn, spawnSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';

const argOf = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const FPS = Number(argOf('--fps', 30));
const STILLS = argOf('--stills', null)?.split(',').map(Number);
const LOOPCHECK = process.argv.includes('--loopcheck');
const EXTRA = argOf('--query', '');            // parámetros extra para ajustar (p. ej. yaw=0.9&tilt=0.3)
const SUFFIX = FPS === 30 ? '' : `-${FPS}fps`;
const [W, H] = argOf('--size', '1920x704').split('x').map(Number);   // ≈2.79:1, la proporción de la referencia (1302×478)
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
await mkdir(here('./out/'), { recursive: true });
// Video original (versionado en marketing/original/). --refsheet regenera ref/ref-sheet.png (1 cuadro por segundo, 3×3) y sale.
const ORIGINAL = here('../original/Banner Product Design Methodology.mp4');
if (process.argv.includes('--refsheet')) {
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', ORIGINAL, '-vf', 'fps=1,scale=650:-1,tile=3x3', '-frames:v', '1', here('./ref/ref-sheet.png')], { stdio: 'inherit' });
  process.exit(r.status ?? 1);
}

const server = await startServer(0);
// SwiftShader: WebGL por software, mismo resultado en cualquier máquina (sin depender de la GPU).
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: true,
  args: ['--hide-scrollbars', '--force-color-profile=srgb', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('page error:', e.message));
  page.on('console', (m) => m.type() === 'error' && console.error('console:', m.text()));
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${server.address().port}/${argOf('--page', 'composition.html')}?${EXTRA}`, { waitUntil: 'networkidle0', timeout: 120000 });
  await page.waitForFunction(() => typeof window.seek === 'function', { timeout: 60000 });
  await page.evaluate(() => window.ready);
  const dur = await page.evaluate(() => window.DUR);
  console.log('escena:', await page.evaluate(() => JSON.stringify(window.stats)));
  const shot = async (t) => { await page.evaluate((x) => window.seek(x), t); return page.screenshot({ type: 'png' }); };

  if (STILLS) {
    const cols = 3, rows = Math.ceil(STILLS.length / cols);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', '1', '-i', '-',
      '-vf', `scale=960:352,tile=${cols}x${rows}:padding=4:color=white`, '-frames:v', '1', here(`./out/stills${SUFFIX}${argOf('--tag', '')}.png`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (const t of STILLS) {
      const buf = await shot(t);
      await writeFile(here(`./out/still${SUFFIX}${argOf('--tag', '')}-${t}.png`), buf);
      ff.stdin.write(buf);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
    console.log('stills ok -> out/stills' + SUFFIX + '.png');
  } else if (LOOPCHECK) {
    const last = (Math.round(dur * FPS) - 1) / FPS;
    const files = { first: 'loop-first.png', last: 'loop-last.png', wrap: 'loop-wrap.png' };
    await writeFile(here('./out/' + files.first), await shot(0));
    await writeFile(here('./out/' + files.last), await shot(last));
    await writeFile(here('./out/' + files.wrap), await shot(dur));
    const psnr = (a, b) => {
      const r = spawnSync('ffmpeg', ['-hide_banner', '-i', here('./out/' + a), '-i', here('./out/' + b), '-lavfi', 'psnr', '-f', 'null', '-'], { encoding: 'utf8' });
      return (r.stderr.match(/average:(\S+)/) || [])[1];
    };
    console.log(`PSNR t=0 vs t=${dur.toFixed(3)} (debe ser inf, idénticos): ${psnr(files.first, files.wrap)}`);
    console.log(`PSNR t=0 vs t=${last.toFixed(3)} (último cuadro, separación 1/${FPS} s): ${psnr(files.first, files.last)} dB`);
    // Referencia: diferencia entre dos cuadros consecutivos cualquiera a mitad del loop.
    await writeFile(here('./out/loop-mid-a.png'), await shot(dur / 2));
    await writeFile(here('./out/loop-mid-b.png'), await shot(dur / 2 + 1 / FPS));
    console.log(`PSNR t=${(dur / 2).toFixed(3)} vs t=${(dur / 2 + 1 / FPS).toFixed(3)} (cuadros consecutivos, referencia): ${psnr('loop-mid-a.png', 'loop-mid-b.png')} dB`);
  } else {
    const out = here(`./out/product-design-methodology${SUFFIX}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out],
      { stdio: ['pipe', 'inherit', 'inherit'] });
    const total = Math.round(dur * FPS);                                   // 0 .. total-1: el cuadro total == cuadro 0
    const t0 = Date.now();
    for (let f = 0; f < total; f++) {
      const buf = await shot(f / FPS);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (f % 30 === 0) process.stdout.write(`cuadro ${f}/${total}  (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
    console.log('video ok:', out);
  }
} finally {
  await browser.close().catch(() => {});
  server.close();
}
