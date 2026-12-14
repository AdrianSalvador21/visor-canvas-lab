// Tiempo de render de un cuadro a 1920×704 en Chrome headless (SwiftShader). Uso: node analisis/timing.mjs
import puppeteer from 'puppeteer-core';
import { startServer } from '../serve.mjs';
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
  args: ['--hide-scrollbars', '--force-color-profile=srgb', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 704, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${server.address().port}/composition.html?${process.argv[2] || ''}`, { waitUntil: 'networkidle0' });
await page.waitForFunction(() => typeof window.seek === 'function');
for (const t of [1, 3, 5]) {
  const ms = await page.evaluate((t) => { const c = document.getElementById('gl'); const gl = c.getContext('webgl2'); const px = new Uint8Array(4);
    const t0 = performance.now(); window.seek(t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t0; }, t);
  const t1 = Date.now(); await page.screenshot({ type: 'png' }); const sh = Date.now() - t1;
  console.log(`t=${t}: render ${ms.toFixed(0)} ms, screenshot ${sh} ms`);
}
await browser.close(); server.close();
