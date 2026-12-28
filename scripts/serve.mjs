// Serves the built pages locally: node scripts/serve.mjs  ->  http://localhost:4173/tide
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { ROOT, scenes } from './build.mjs';
const port = +(process.env.PORT || 4173);
http.createServer((q, r) => { const n = q.url.split('?')[0].replace(/[^a-z0-9-]/gi, ''), f = path.join(ROOT, 'examples', n, 'index.html'); r.setHeader('content-type', 'text/html; charset=utf-8'); if (n && fs.existsSync(f)) return r.end(fs.readFileSync(f)); r.end(`<body style="background:#F1EADB;font:20px Georgia;padding:3em">${scenes().map((s) => `<p><a href="/${s}">${s}</a>`).join('')}`); }).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
