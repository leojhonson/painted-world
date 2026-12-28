// Opens every built page, makes the gesture with a real pointer, lets go, and checks reveal, return, silence and offline use.
// node scripts/test-pages.mjs [scene] [--shots dir]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import puppeteer from 'puppeteer-core'; import { ROOT, scenes } from './build.mjs';
const only = process.argv[2] && !process.argv[2].startsWith('--') ? [process.argv[2]] : scenes(), shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const chrome = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
const br = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] }); let failed = 0;
for (const s of only) {
  const p = await br.newPage(); await p.setViewport({ width: 900, height: 900 }); const err = [], net = []; p.on('pageerror', (e) => err.push(e.message)); p.on('console', (m) => m.type() === 'error' && err.push(m.text())); p.on('request', (r) => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) net.push(r.url()); });
  await p.evaluateOnNewDocument(() => { window.__ctx = 0; const A = window.AudioContext; window.AudioContext = class extends A { constructor(...a) { super(...a); window.__ctx++; } }; });
  await p.goto(pathToFileURL(path.join(ROOT, 'examples', s, 'index.html')).href); await p.waitForFunction(() => window.PW && PW.live, { timeout: 60000 }); await new Promise((r) => setTimeout(r, 3500));
  const quiet = await p.evaluate(() => window.__ctx === 0), sig = () => p.evaluate(() => { const v = PW.live.sim.sound(); return v.open ?? v.clear; }), before = await sig();
  // follow the film's own hand path, sampled into screen positions
  const path2 = await p.evaluate(() => { const o = []; for (let t = 0; t < PW.scene.loop; t += 0.1) { const h = PW.scene.hand(t); if (h.a > 0.5) { const q = PW.live.painter.project(h.p), r = document.getElementById('c').getBoundingClientRect(); o.push([r.left + q[0] * r.width, r.top + (1 - q[1]) * r.height]); } } return o; });
  await p.mouse.move(...path2[0]); await p.mouse.down(); for (const q of path2) { await p.mouse.move(...q); await new Promise((r) => setTimeout(r, 85)); } const held = await sig(); if (shots) await p.screenshot({ path: path.join(shots, `${s}-page.png`) });
  const sound = await p.evaluate(() => window.__ctx === 1), fps = await p.evaluate(() => new Promise((r) => { let n = 0; const a = performance.now(), f = () => (++n < 60 ? requestAnimationFrame(f) : r(59000 / (performance.now() - a))); requestAnimationFrame(f); })), lv = await p.evaluate(() => PW.live.level);
  await p.mouse.up(); await new Promise((r) => setTimeout(r, 9000)); const after = await sig(), pass = !err.length && !net.length && quiet && sound && held > before + 0.4 && after < before + 0.12; if (!pass) failed++;
  console.log(`${pass ? 'ok  ' : 'FAIL'} ${s}: reveal ${before.toFixed(2)} -> ${held.toFixed(2)} -> ${after.toFixed(2)}, silent before touch ${quiet}, sound after ${sound}, network ${net.length}, errors ${err.length ? err[0] : 0}, ${fps.toFixed(0)} fps at quality step ${lv}`); await p.close();
}
await br.close(); process.exit(failed ? 1 : 0);
