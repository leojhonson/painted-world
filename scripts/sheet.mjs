// Contact sheet of a whole loop, small and quick. node scripts/sheet.mjs <scene> [count=12] [--from s --to s]
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from './build.mjs';
const [name, ...r] = process.argv.slice(2); if (!name) { console.log('usage: sheet.mjs <scene> [count] [--from s --to s]'); process.exit(1); }
const get = (k, d) => (r.includes(k) ? +r[r.indexOf(k) + 1] : d), n = r[0] && !r[0].startsWith('--') ? +r[0] : 12, loop = +(/loop:\s*([\d.]+)/.exec(fs.readFileSync(path.join(ROOT, 'scenes', `${name}.js`), 'utf8'))?.[1] ?? 18), a = get('--from', 0), b = get('--to', loop - 0.05);
const dir = path.join(ROOT, '.work', name), t = [...Array(n)].map((_, i) => (a + ((b - a) * i) / (n - 1)).toFixed(2)); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const run = (c, x) => { const p = spawnSync(c, x, { stdio: 'inherit' }); if (p.status) process.exit(p.status); };
run(process.execPath, [path.join(ROOT, 'scripts/render.mjs'), name, '--still', t.join(','), '--size', '480', '--out', dir, '--sheet']);
t.forEach((x, i) => fs.renameSync(path.join(dir, `still-${+x}.png`), path.join(dir, `f${String(i).padStart(2, '0')}.png`)));
const out = path.join(ROOT, '.work', `${name}-sheet.png`), cols = Math.min(4, n); run('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, 'f%02d.png'), '-vf', `tile=${cols}x${Math.ceil(n / cols)}`, '-frames:v', '1', out]); console.log(`${out}\ntimes: ${t.join(' ')}`);
