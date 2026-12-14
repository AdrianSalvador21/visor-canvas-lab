// Dibuja polilíneas extraídas sobre la referencia (verificación visual).
//   node overlay.mjs ref-a.png segments.json out.png 38 x,y,w,h zoom
import puppeteer from 'puppeteer-core';
import { readFileSync, writeFileSync } from 'node:fs';
const [src, json, out, top, rect = '0,0,1917,701', zoom = '2'] = process.argv.slice(2);
const data = JSON.parse(readFileSync(json.startsWith('data/') ? json : 'ref/'+json, 'utf8'));
const polys = data.map((s) => (s.pts ? s.pts : [s.a, s.b]));
const cols = ['#ff3030', '#30ff60', '#ffd030', '#30d0ff', '#ff40ff', '#ffffff'];
const img = 'data:image/png;base64,' + readFileSync('ref/'+src).toString('base64');
const [rx, ry, rw, rh] = rect.split(',').map(Number), z = Number(zoom);
const html = `<body style="margin:0;background:#000"><div style="position:relative;width:${rw * z}px;height:${rh * z}px;overflow:hidden">
<div style="position:absolute;left:${-rx * z}px;top:${-ry * z}px;width:${1917 * z}px;height:${701 * z}px;transform-origin:0 0">
<img src="${img}" style="position:absolute;left:0;top:${-top * z}px;width:${1917 * z}px;image-rendering:pixelated;filter:brightness(1.8)">
<svg width="${1917 * z}" height="${701 * z}" viewBox="0 0 1917 701" style="position:absolute;left:0;top:0">${polys.map((p, i) => `<polyline points="${p.map((q) => q.join(',')).join(' ')}" fill="none" stroke="${cols[i % cols.length]}" stroke-width="0.6" opacity="0.85"/>`).join('')}</svg></div></div></body>`;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage(); await p.setViewport({ width: rw * z, height: rh * z });
await p.setContent(html); await p.screenshot({ path: 'ref/'+out }); await b.close(); console.log('ok', out);
