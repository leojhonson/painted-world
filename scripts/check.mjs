// Measures a finished film: loop seam against ordinary frame steps, sudden jumps, black frames, format, loudness.
// node scripts/check.mjs <file.mp4>
import { spawnSync } from 'node:child_process';
const f = process.argv[2], S = 180, run = (c, a) => spawnSync(c, a, { maxBuffer: 1 << 30 });
if (!f) { console.log('usage: check.mjs <file.mp4>'); process.exit(1); }
const info = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]).stdout || '{}'); if (!info.streams) { console.log('LOOK file        not a finished film (missing, or still rendering)'); process.exit(1); }
const v = info.streams.find((s) => s.codec_type === 'video'), a = info.streams.find((s) => s.codec_type === 'audio');
const raw = run('ffmpeg', ['-v', 'error', '-i', f, '-vf', `scale=${S}:${S}:flags=area,format=gray`, '-f', 'rawvideo', '-']).stdout, n = raw.length / (S * S);
const step = (p, q) => { let s = 0; for (let i = 0; i < S * S; i++) s += Math.abs(raw[p * S * S + i] - raw[q * S * S + i]); return s / (S * S); };
const d = []; for (let i = 1; i < n; i++) d.push(step(i - 1, i)); const seam = step(n - 1, 0), sorted = [...d].sort((x, y) => x - y), med = sorted[n >> 1], ends = [...d.slice(0, 30), ...d.slice(-30)].reduce((x, y) => x + y) / 60;
// a compression keyframe redraws the whole picture very slightly, so it is not counted as motion
const keys = new Set(String(run('ffprobe', ['-v', 'error', '-select_streams', 'v', '-skip_frame', 'nokey', '-show_entries', 'frame=pts_time', '-of', 'csv=p=0', f]).stdout).split(/\s+/).filter(Boolean).map((x) => Math.round(parseFloat(x) * 60) - 1));
let jump = 0, at = 0; for (let i = 2; i < d.length - 2; i++) { if ([-2, -1, 0, 1, 2].some((k) => keys.has(i + k))) continue; const near = (d[i - 2] + d[i - 1] + d[i + 1] + d[i + 2]) / 4, k = d[i] / (near + 0.08); if (k > jump) { jump = k; at = i; } }
const log = String(run('ffmpeg', ['-i', f, '-vf', 'blackdetect=d=0.02', '-af', 'volumedetect', '-f', 'null', '-']).stderr), black = /black_start/.test(log), vol = /mean_volume: (.*) dB/.exec(log)?.[1], peak = /max_volume: (.*) dB/.exec(log)?.[1];
const ok = (b) => (b ? 'ok  ' : 'LOOK');
console.log(`${ok(v.width === 1080 && v.height === 1080 && v.r_frame_rate === '60/1' && v.pix_fmt === 'yuv420p')} format      ${v.width}x${v.height} ${v.r_frame_rate} ${v.pix_fmt} ${n} frames ${(+info.format.duration).toFixed(2)} s, ${(info.format.size / 1e6).toFixed(1)} MB`);
console.log(`${ok(seam < ends + 0.5)} loop seam   ${seam.toFixed(3)} against ${ends.toFixed(3)} for neighbouring frames (includes compression; render.mjs --seam is exact)`);
console.log(`${ok(jump < 2.2)} smoothness  largest single-frame jump ${jump.toFixed(2)}x its neighbours, at ${(at / 60).toFixed(2)} s (median step ${med.toFixed(3)})`);
console.log(`${ok(!black)} black       ${black ? 'black frames found' : 'none'}`); console.log(`${ok(!!a && +peak < -1)} sound       ${a ? `mean ${vol} dB, peak ${peak} dB` : 'no audio track'}`);
