// Joins the engine and one scene into a single offline HTML file.
// node scripts/build.mjs <scene|all>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
export const scenes = () => fs.readdirSync(path.join(ROOT, 'scenes')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
export function page(name, film = false) {
  const js = ['geometry', 'builder', 'kit', 'renderer', 'player', 'sound'].filter((f) => fs.existsSync(path.join(ROOT, `engine/${f}.js`))).map((f) => read(`engine/${f}.js`)).concat(read(`scenes/${name}.js`)).join('\n').replace(/<\/script/g, '<\\/script');
  const title = /title:\s*'([^']+)'/.exec(js)?.[1] ?? name, alt = /alt:\s*'([^']+)'/.exec(js)?.[1] ?? '';
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>html,body{margin:0;height:100%;background:#F1EADB;overflow:hidden}body{display:grid;place-items:center}canvas{width:min(100vw,100vh);height:min(100vw,100vh);display:block;touch-action:none;cursor:pointer}body[data-error]::after{content:attr(data-error);position:fixed;font:18px/1.4 Georgia,serif;color:#5b5246}</style></head>
<body><canvas id="c" width="720" height="720" role="img" aria-label="${alt}"></canvas><script>
${js}
${film ? '' : "PW.play(document.getElementById('c'), PW.scene);"}
</script></body></html>`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv[2] || 'all'; for (const s of a === 'all' ? scenes() : [a]) { const f = path.join(ROOT, 'examples', s, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, page(s)); console.log(f, (fs.statSync(f).size / 1024).toFixed(0) + ' KB'); }
}
