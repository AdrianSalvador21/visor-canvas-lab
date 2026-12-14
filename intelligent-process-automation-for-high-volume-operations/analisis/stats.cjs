// Brillo medio y percentiles (luma) de un PNG o de un cuadro del original.
// node analisis/stats.cjs archivo.png   |   node analisis/stats.cjs --ref <cuadro>
const fs = require('fs'); const { spawnSync } = require('child_process');
let buf, W = 1282, H = 476;
if (process.argv[2] === '--ref') { const f = +process.argv[3]; buf = fs.readFileSync(__dirname + '/../out/full.raw').subarray(f * W * H * 3, (f + 1) * W * H * 3); }
else { const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-i', process.argv[2], '-vf', `scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1e8 }); buf = r.stdout; }
const n = W * H; const L = new Float32Array(n); const m = [0, 0, 0];
for (let i = 0; i < n; i++) { const r = buf[i * 3], g = buf[i * 3 + 1], b = buf[i * 3 + 2]; m[0] += r; m[1] += g; m[2] += b; L[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b; }
const Bs = new Float32Array(n); for (let i = 0; i < n; i++) Bs[i] = buf[i * 3 + 2];
L.sort(); Bs.sort(); const p = (a, q) => a[Math.floor(q * (n - 1))].toFixed(1);
const pp=[.5,.7,.8,.9,.95,.98,.99,.995].map(q=>p(Bs,q)).join(' ');console.log('azul p50..p99.5:',pp);console.log('media rgb', m.map(v => (v / n).toFixed(1)).join(','), '| luma p5', p(L, .05), 'p50', p(L, .5), 'p99', p(L, .99), 'max', p(L, 1), '| azul p50', p(Bs, .5), 'p99', p(Bs, .99), 'p999', p(Bs, .999), 'max', p(Bs, 1));
