// Renders stills or the film of a scene in headless Chrome.
//   node scripts/render.mjs <scene> --still 0,8 [--size 1080] [--out dir]
//   node scripts/render.mjs <scene> --film
//   node scripts/render.mjs <scene> --seam      exact loop test on raw frames
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { once } from 'node:events';
import puppeteer from 'puppeteer-core'; import { page as html, ROOT } from './build.mjs';
const [name, ...rest] = process.argv.slice(2), opt = {}; for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) opt[rest[i].slice(2)] = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : true;
if (!name || !(opt.still || opt.film || opt.seam)) { console.log('usage: render.mjs <scene> --still t1,t2 | --film | --seam [--size 1080] [--ss 2] [--out dir]'); process.exit(1); }
const size = +(opt.size || 1080), ss = +(opt.ss || 2), out = path.resolve(opt.out || path.join(ROOT, 'examples', name)); fs.mkdirSync(out, { recursive: true });
const chrome = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
let sink = null; const body = async (q) => { const c = []; for await (const x of q) c.push(x); return Buffer.concat(c); };
const srv = http.createServer(async (q, r) => { if (q.method === 'POST') { const b = await body(q); await sink(q.url, b); r.end('ok'); } else { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(q.url === '/' ? html(name, true) : ''); } }).listen(0, '127.0.0.1'); await once(srv, 'listening');
const br = await puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 3600000, args: ['--use-angle=' + (process.env.ANGLE || (process.platform === 'win32' ? 'd3d11' : 'default')), '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu'] });
try {
  const pg = await br.newPage(); let bad = null; pg.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) console.error('page:', m.text()); }); pg.on('pageerror', (e) => { bad = e; console.error('page error:', e.message); });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`); if (bad) throw bad;
  console.log(await pg.evaluate((size, ss) => { const c = document.getElementById('c'); c.width = c.height = size; const t = performance.now(); window.film = new PW.Film(c, PW.scene, { ss }); const g = film.p.gl, e = g.getExtension('WEBGL_debug_renderer_info'); return `${PW.scene.title}: ${film.p.count} strokes, built in ${((performance.now() - t) / 1000).toFixed(1)} s, ${e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''}`; }, size, ss));
  if (opt.seam) {
    const m = await pg.evaluate(() => { const g = film.p.gl, W = film.p.cv.width, n = film.n, at = (i) => { film.seek(i); film.draw(); const d = new Uint8Array(W * W * 4); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, W, W, g.RGBA, g.UNSIGNED_BYTE, d); return d; }, f = [0, 1, n - 2, n - 1].map(at), D = (a, b) => { let s = 0, big = 0; for (let i = 0; i < a.length; i += 4) { const e = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); s += e; if (e > 90) big++; } return [s / (W * W * 3), big]; }; return { first: D(f[0], f[1]), last: D(f[2], f[3]), seam: D(f[3], f[0]) }; });
    const near = [0, 1].map((k) => Math.max(m.first[k], m.last[k])), good = m.seam[0] < near[0] * 1.5 + 0.02 && m.seam[1] < near[1] * 1.8 + 60; console.log(`${good ? 'ok  ' : 'LOOK'} raw seam    change ${m.seam[0].toFixed(3)} against ${near[0].toFixed(3)}, strongly changed pixels ${m.seam[1]} against ${near[1]}`); process.exitCode = good ? 0 : 1;
  } else if (opt.still) {
    for (const t of String(opt.still).split(',').map(Number)) { const f = path.join(out, opt.name ? `${opt.name}.png` : `still-${t}.png`); sink = async (_, b) => fs.writeFileSync(f, b);
      await pg.evaluate(async (t) => { film.seek(Math.round(t * 60)); film.draw(); const b = await new Promise((r) => film.p.cv.toBlob(r, 'image/png')); await fetch('/still', { method: 'POST', body: b }); }, t); if (!opt.sheet) console.log(f); }
  } else {
    const n = await pg.evaluate(() => film.n), tmp = path.join(ROOT, '.work'), wav = path.join(tmp, `${name}.wav`), part = path.join(tmp, `${name}.part.mp4`), mp4 = path.join(out, `${name}.mp4`); let have = false; fs.mkdirSync(tmp, { recursive: true });
    sink = async (_, b) => fs.writeFileSync(wav, b); have = await pg.evaluate(async () => { if (!PW.renderSound) return false; await fetch('/sound', { method: 'POST', body: await PW.renderSound(PW.scene) }); return true; });
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${size}x${size}`, '-r', '60', '-i', '-', ...(have ? ['-i', wav, '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []), '-vf', 'vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', part], { stdio: ['pipe', 'inherit', 'inherit'] });
    sink = async (_, b) => { if (!ff.stdin.write(b)) await once(ff.stdin, 'drain'); }; const t0 = Date.now();
    for (let i = 0; i < n; i += 30) { await pg.evaluate(async (a, b) => { const g = film.p.gl, W = film.p.cv.width, d = new Uint8Array(W * W * 4); for (let i = a; i < b; i++) { film.seek(i); film.draw(); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, W, W, g.RGBA, g.UNSIGNED_BYTE, d); await fetch('/frame', { method: 'POST', body: d }); } }, i, Math.min(n, i + 30)); if (i % 240 === 0) console.log(`${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
    ff.stdin.end(); const [code] = await once(ff, 'close'); if (code) throw new Error('ffmpeg stopped with code ' + code); if (have) fs.unlinkSync(wav); fs.copyFileSync(part, mp4); fs.unlinkSync(part); console.log(mp4);
  }
} finally { await br.close(); srv.close(); srv.closeAllConnections?.(); }
