// THE KOI POND. Sweep the fallen maple leaves aside and koi rise in the dark water.
(function () {
  const { V, G, hex, fbm, noise, smooth, clamp, kit, mix } = PW, C = hex;
  const edge = kit.island(10.1, 8.1, 8.3, 0.075, 0, 0);
  const pond = (x, z) => { const X = x - 0.35, Z = z - 0.75, a = Math.atan2(Z / 4.4, X / 6.5); return Math.hypot(X / 6.5, Z / 4.4) * (1 + 0.1 * Math.sin(a * 2 + 0.7) + 0.055 * Math.sin(a * 3 + 2)) - 1; }; // <0 inside
  const ground = (x, z) => { const d = pond(x, z); let y = 0.22 + 0.32 * smooth(0, 0.5, d) + 0.16 * fbm(x * 0.4, z * 0.4, 4, 3) + 0.75 * smooth(-3.6, -6.6, z) * smooth(9, 2, Math.abs(x + 2)); return mix(-0.75, y, smooth(-0.04, 0.035, d)); };
  const LEAVES = 5200, TW = 128, TH = Math.ceil(LEAVES / 128), WY = 0.02;
  const KOI = [ // path centre, radii, phase, direction, size, pattern
    { c: [0.2, 0.9], r: [3.3, 1.7], ph: 0.0, d: 1, s: 1.59, k: 0 }, { c: [0.9, 0.5], r: [2.5, 1.5], ph: 2.2, d: 1, s: 1.35, k: 1 }, { c: [-0.5, 1.1], r: [2.9, 1.2], ph: 4.1, d: 1, s: 1.42, k: 2 }, { c: [0.8, 1.2], r: [3.7, 2.0], ph: 5.2, d: 1, s: 1.16, k: 3 }, { c: [-0.2, 0.4], r: [1.8, 1.1], ph: 1.2, d: 1, s: 1.08, k: 0 }, { c: [1.2, 0.9], r: [3.1, 1.6], ph: 3.3, d: 1, s: 0.99, k: 4 }];
  const HX = (() => { const rnd = PW.rng(5), h = new Float32Array(LEAVES * 2); for (let i = 0; i < LEAVES; i++) { let x, z; do { x = rnd.range(-6.9, 7.6); z = rnd.range(-4.6, 5.8); } while (pond(x, z) > -0.03 || (Math.hypot((x - 5.7) / 0.9, (z + 0.6) / 0.7) < 1 && rnd() < 0.8) || (Math.hypot(x - 4.2, (z + 1.7) * 1.3) < 1 && rnd() < 0.6) || (noise(x * 0.9, z * 1.1, 6) < -0.42 && rnd() < 0.75)); h[i * 2] = x; h[i * 2 + 1] = z; } return h; })();
  PW.scene = {
    title: 'The Koi Pond', alt: 'A painted garden pond hidden under fallen maple leaves. Sweep the leaves aside to find the koi below.',
    loop: 18, radius: 12.5, relief: 0.2, lift: 0.12,
    cam: { eye: [0, 22.5, 20.5], at: [0, 0.75, -0.25], fov: 41 }, sun: [-0.74, 0.7, -0.02],
    light: { sun: [1.08, 1.02, 0.91], shade: [0.58, 0.64, 0.82], add: [0.02, 0.035, 0.07], soft: 0.0026, skyR: 0.045 },
    start: [-3.6, 0, 0.5], plane: { o: [0, 0, 0], n: [0, 1, 0] },
    build() {
      const b = new PW.Builder(21), f = new PW.Builder(22), w = new PW.Builder(23), r = b.rng, inside = (p) => edge(p[0], p[2]) > 0;
      // ---- moss and gravel
      const m1 = C('#8B9660'), m2 = C('#6C8159'), m3 = C('#B5AE76'), gr = C('#CFC4AE'), gr2 = C('#B9AFA2'), path = (x, z) => Math.abs(z - (5.9 + 0.5 * Math.sin(x * 0.5 + 1))) - 0.75 + 0.15 * noise(x * 1.2, z * 1.2);
      const gcol = (p) => { const [x, , z] = p, d = pond(x, z); if (d < -0.02) return V.mix(C('#3E5750'), C('#22383C'), smooth(-0.05, -0.5, d)); let c = V.mix(m2, m1, clamp(0.5 + fbm(x * 0.7, z * 0.7, 3) * 1.8)); c = V.mix(c, m3, smooth(0.15, 0.6, noise(x * 1.1, z * 1.4, 7)) * 0.7); return V.mix(c, V.mix(gr, gr2, clamp(0.5 + noise(x * 2, z * 3))), smooth(0.12, -0.12, path(x, z))); };
      const g = G.ground(-12, 12, -9.6, 9.6, 190, 160, ground), dir = (p) => [1, 0, 0.5 * noise(p[0] * 0.4, p[2] * 0.4)];
      b.under(g, { col: (p, n) => V.mul(gcol(p), 0.84), keep: (p) => edge(p[0], p[2]) > 0.05 }); const land = (p) => inside(p) && pond(p[0], p[2]) > -0.03;
      b.cover(g, { col: gcol, keep: land, density: 230, len: 0.4, wid: 0.115, dir, jitter: 0.35 }); b.cover(g, { col: gcol, keep: (p) => pond(p[0], p[2]) > 0 && Math.abs(edge(p[0], p[2]) - 0.04) < 0.055, density: 60, len: 0.95, wid: 0.23, dir, jitter: 0.12 });
      b.cover(g, { col: (p) => V.mix(gcol(p), m3, 0.35), keep: (p) => land(p) && path(p[0], p[2]) > 0.1 && noise(p[0] * 1.3, p[2] * 1.3, 5) > -0.1, density: 110, len: 0.17, wid: 0.05, dir: () => [0.3, 0.2, -1], jitter: 0.7, brush: [5, 0], bias: 0.05 });
      // ---- rocks
      const s1 = C('#A7A5A6'), s2 = C('#C6BBAA'), s3 = C('#8C9398'), moss = C('#76894C');
      const rock = (x, z, rx, ry, rz, yaw, lift = 0, tall = 0) => { const y = Math.max(-0.1, ground(x, z)) + lift - 0.08, a = r() * 20, gg = G.facet(G.place(G.rock(r, [rx, ry, rz], 9, 12), [x, y, z], yaw)); b.paint(gg, { density: 105, len: 0.3, wid: 0.105, jitter: 0.14, brush: [0, 1, 2], dir: (p, n) => (n[1] > 0.7 ? [1, 0, 0.2] : tall ? [0.1, 1, 0] : [n[2], 0.2, -n[0]]), underK: 0.7, col: (p, n) => { let c = V.mix(s1, s2, clamp(0.5 + noise(p[0] * 1.6 + a, p[1] * 3, p[2] * 1.6))); c = V.mix(c, s3, smooth(0.1, 0.6, noise(p[0] * 3, p[1] * 5 + a, p[2] * 3)) * 0.7); return V.mix(c, moss, smooth(0.55, 0.95, n[1]) * smooth(-0.15, 0.35, noise(p[0] * 1.8, p[2] * 1.8, a)) * 0.9); } }); };
      for (let i = 0; i < 58; i++) { const a = (i / 58) * 6.283 + r.gauss() * 0.03; let R = 1; for (let k = 0; k < 12; k++) R -= pond(0.35 + Math.cos(a) * 6.5 * R, 0.75 + Math.sin(a) * 4.4 * R) * 0.7; const s = r.range(0.24, 0.46) * (r() < 0.16 ? 1.6 : 1); rock(0.35 + Math.cos(a) * 6.5 * (R + 0.035), 0.75 + Math.sin(a) * 4.4 * (R + 0.045), s * 1.3, s * 0.85, s, -a + 1.57 + r.gauss() * 0.3, 0.02); }
      rock(5.7, -3.9, 1.2, 1.25, 0.9, 0.4, 0.2, 1); rock(6.9, -3.2, 0.85, 0.75, 0.75, 1.2, 0.05); rock(4.7, -4.4, 0.7, 1.7, 0.55, 0.1, 0.3, 1); rock(-7.7, 0.4, 0.75, 0.6, 0.7, 0.4); rock(-8.3, 1.3, 0.5, 0.4, 0.45, 1.4); rock(7.9, 1.9, 0.6, 0.45, 0.5, 0.4);
      for (const [x, z, s] of [[-4.2, 5.6, 0.62], [-2.7, 5.95, 0.56], [-1.2, 6.15, 0.64], [0.4, 6.2, 0.54], [1.9, 6.0, 0.62], [3.4, 5.6, 0.56]]) { const st = G.map(G.box(1, 0.16, 0.74, 7), (p) => { const l = Math.hypot(p[0], p[2] / 0.74) * 2, k = l > 0.86 ? 0.86 / l : 1, n = 1 + 0.12 * noise(p[0] * 3 + x, p[2] * 3); return [p[0] * k * n, p[1], p[2] * k * n]; }); b.paint(G.place(st, [x, ground(x, z) + 0.08, z], x, s * 1.75), { col: (p, n) => (n[1] > 0.6 ? V.mix(C('#B9B6B4'), C('#A19FA3'), clamp(0.5 + noise(p[0] * 3, p[2] * 5))) : C('#918B86')), density: 190, len: 0.3, wid: 0.1, dir: () => [1, 0, 0.12], underK: 0.75 }); }
      // ---- stone lantern
      const LX = -5.6, LZ = -3.6, LY = ground(LX, LZ) - 0.05, stone = (p) => V.mix(C('#CFC8BB'), V.mix(C('#A8A7A6'), moss, smooth(0.2, 0.6, noise(p[0] * 3, p[1] * 3, 4)) * 0.6), clamp(0.45 + noise(p[0] * 4, p[1] * 5, p[2] * 4))), LS = 1.5;
      const hexa = (prof) => G.sheet(6, prof.length - 1, (u, v) => { const q = prof[Math.round(v * (prof.length - 1))], a = -u * 6.28318 + 0.4; return [LX + Math.cos(a) * q[0] * LS, LY + q[1] * LS, LZ + Math.sin(a) * q[0] * LS]; });
      const lp = (prof, o = {}) => b.paint(G.facet(G.out(hexa(prof), (p) => [LX, p[1], LZ])), { col: stone, density: 210, len: 0.24, wid: 0.09, dir: () => [0, 1, 0], brush: [0, 1], underK: 0.7, ...o });
      lp([[0, 0.2], [0.5, 0.2], [0.55, 0.12], [0.6, 0]].reverse()); lp([[0.25, 0.15], [0.21, 0.6], [0.24, 1.05]]); lp([[0.24, 1.0], [0.52, 1.16], [0.54, 1.28], [0, 1.29]]); lp([[0.36, 1.27], [0.34, 1.86]]); lp([[0.33, 1.84], [0.72, 1.8], [0.71, 1.9], [0.42, 2.06], [0.15, 2.26], [0, 2.28]], { dir: (p) => [p[0] - LX, 0.5, p[2] - LZ] }); lp([[0.1, 2.2], [0.17, 2.36], [0.1, 2.5], [0, 2.62]]);
      for (let i = 0; i < 26; i++) { const k = i % 2; b.stroke({ p: [LX + (k ? 0.2 : -0.2) * LS + r.gauss() * 0.05, LY + (1.55 + r.gauss() * 0.03) * LS, LZ + 0.33 * LS], n: [k ? 0.4 : -0.3, 0, 0.9], t: [0, 1, 0], c: b.vary(C('#4A4A58'), 0.08), len: 0.5, wid: 0.15, brush: 1, bias: 0.12 }); }
      // ---- maple: trunk dissolves upward, foliage in broken masses
      const bark = (p) => V.mix(C('#BFA27F'), C('#E3C8A0'), clamp(0.5 + noise(p[0] * 5, p[1] * 1.6, p[2] * 5))), MX = -1.4, MZ = -6.0, my = ground(MX, MZ) - 0.15;
      const limb = (pts, r0, r1) => { const c = kit.curve(pts), P = [...Array(19)].map((_, i) => c(i / 18)); b.paint(G.tube(P, (v) => mix(r0, r1, v) * (1 + 0.5 * smooth(0.12, 0, v) * (r0 > 0.25 ? 1 : 0)), 9), { col: bark, density: 170, len: 0.42, wid: 0.09, dir: (p) => { let m = 0, bd = 9; P.forEach((q, i) => { const d = V.len(V.sub(q, p)); if (d < bd) { bd = d; m = i; } }); return V.sub(P[Math.min(18, m + 1)], P[Math.max(0, m - 1)]); }, underK: 0.7 }); };
      limb([[MX, my, MZ], [MX + 0.15, my + 0.9, MZ + 0.1], [MX - 0.25, my + 1.8, MZ + 0.2], [MX + 0.2, my + 2.6, MZ + 0.1]], 0.38, 0.22); limb([[MX + 0.15, my + 2.4, MZ + 0.1], [MX + 1.1, my + 3.0, MZ + 0.4], [MX + 2.4, my + 3.2, MZ + 0.7], [MX + 3.5, my + 3.1, MZ + 0.9]], 0.2, 0.05); limb([[MX, my + 2.0, MZ + 0.2], [MX - 1.0, my + 2.7, MZ + 0.5], [MX - 2.2, my + 2.9, MZ + 0.7], [MX - 3.2, my + 2.8, MZ + 0.8]], 0.18, 0.05); limb([[MX + 0.2, my + 2.5, MZ + 0.1], [MX + 0.3, my + 3.2, MZ - 0.1], [MX, my + 3.8, MZ]], 0.18, 0.08);
      const red = [C('#AE4E46'), C('#C46E50'), C('#934046'), C('#CF9A62'), C('#A54A47')], leafMass = (c, rad, n, warm) => { for (let i = 0; i < n; i++) { let d = V.norm([r.gauss(), r.gauss() * 0.8, r.gauss()]); const k = Math.pow(r(), 0.4), q = [c[0] + d[0] * rad[0] * k, c[1] + d[1] * rad[1] * k, c[2] + d[2] * rad[2] * k]; if (noise(q[0] * 1.5, q[1] * 1.8, q[2] * 1.5) < -0.24) continue; const nn = V.norm(V.add(V.mul(d, 0.7), [0, 0.7 + r.gauss() * 0.4, r.gauss() * 0.4])); let col = r() < warm ? r.pick([red[1], red[3], C('#D3AE72')]) : r.pick([red[0], red[2], red[4], red[1]]); f.stroke({ p: q, n: nn, t: V.norm([r.gauss(), -0.5, r.gauss()]), c: f.vary(V.mul(col, 0.8 + 0.25 * k), 0.08, 0.02), len: r.range(0.17, 0.32), wid: r.range(0.09, 0.15), brush: r.pick([6, 6, 4]), mat: 6, q: [0.5, r()], bias: 0.05 }); } };
      leafMass([MX + 0.2, my + 4.0, MZ + 0.1], [1.7, 0.75, 1.0], 3600, 0.3); leafMass([MX + 2.2, my + 3.45, MZ + 0.7], [1.8, 0.55, 0.9], 3300, 0.45); leafMass([MX + 3.8, my + 3.1, MZ + 1.0], [1.0, 0.36, 0.7], 1300, 0.6); leafMass([MX - 1.9, my + 3.15, MZ + 0.6], [1.6, 0.5, 0.9], 2900, 0.25); leafMass([MX - 3.4, my + 2.85, MZ + 0.9], [0.95, 0.36, 0.65], 1200, 0.35);
      // ---- ferns, sedge, azalea domes, bamboo spout
      const sedge = (x, z, n, s, h) => kit.grass(f, { p: [x, 0, z], n, spread: s, h, ground, wid: 0.055, mat: 6, keep: (a, c) => edge(a, c) > 0.02 && pond(a, c) > 0.02, col: [m1, C('#93A558'), m2, C('#B5B36A')] });
      sedge(-6.9, 2.6, 110, 0.5, 0.75); sedge(-5.4, 4.3, 80, 0.45, 0.6); sedge(6.6, 4.1, 130, 0.55, 0.8); sedge(8.2, 0.2, 100, 0.5, 0.75); sedge(3.4, -4.3, 90, 0.45, 0.7); sedge(-7.3, -2.2, 90, 0.5, 0.65); sedge(5.2, 5.3, 50, 0.35, 0.5); sedge(-0.2, 7.4, 60, 0.5, 0.45);
      for (const [x, z, s] of [[-7.6, -4.1, 0.95], [-8.3, -2.9, 0.65], [7.6, -1.7, 0.8], [2.4, -5.3, 0.75], [7.9, 3.4, 0.6], [-7.4, 4.3, 0.62]]) kit.foliage(b, [[[x, ground(x, z) + s * 0.35, z], [s, s * 0.62, s * 0.85]]], { deep: C('#3F5A41'), col: [C('#57764A'), C('#8AA057')], len: 0.17, wid: 0.085, density: 190, brush: [4, 6], bias: 0.06 });
      { const bam = (pts, rad) => b.paint(G.tube(pts, rad, 8), { col: (p) => V.mix(C('#A9AE68'), C('#D2C787'), clamp(0.5 + noise(p[0] * 4, p[1] * 4))), density: 420, len: 0.3, wid: 0.045, dir: () => V.sub(pts[pts.length - 1], pts[0]), jitter: 0.03 }); const y = ground(7.3, -0.9); bam([[7.55, y - 0.1, -1.0], [7.55, y + 0.55, -1.0], [7.55, y + 1.15, -1.0]], 0.1); bam([[7.85, y + 0.98, -1.05], [7.0, y + 0.84, -0.82], [6.2, y + 0.7, -0.6]], 0.075); }
      for (let i = 0; i < 90; i++) w.stroke({ p: [6.12 + r.gauss() * 0.035, 0.5, -0.58 + r.gauss() * 0.03], n: [0, 0, 1], t: [0, 1, 0], c: C('#CFE2E6'), len: r.range(0.14, 0.3), wid: 0.035, brush: 0, face: 1, mat: 7, q: [r(), 0.95 * 0.9 + 0.05, 0, 0], bias: 0.06 });
      // ---- water: a dark mirror
      const sea = G.ground(-7.2, 7.8, -4.9, 6, 130, 90, () => WY), inW = (p) => pond(p[0], p[2]) < 0.015, deep = C('#23424A');
      w.under(sea, { col: deep, mat: 2, q: (p) => [pond(p[0], p[2])], keep: inW }); w.cover(sea, { col: () => deep, mat: 2, keep: inW, density: 330, len: 0.46, wid: 0.09, dir: () => [1, 0, 0.05], jitter: 0.06, v: 0.03, h: 0.01, q: (p) => [pond(p[0], p[2])] });
      // ---- lily pads tucked by the far bank
      for (const [x, z, s] of [[3.9, -1.9, 0.42], [4.6, -1.45, 0.34], [3.2, -2.25, 0.3], [4.9, -0.9, 0.26], [-4.9, 2.4, 0.36], [-4.3, 2.95, 0.27]]) for (let i = 0; i < 26; i++) { const a = 0.5 + (i / 26) * 5.5, d = [Math.cos(a), 0, Math.sin(a)]; w.stroke({ p: [x + d[0] * s * 0.5, WY + 0.07, z + d[2] * s * 0.5], n: [0, 1, 0], t: d, c: b.vary(C(i % 3 ? '#6E8F55' : '#8CA863'), 0.05), len: s * 1.05, wid: s * 0.4, brush: 1, mat: 8, q: [x, z], bias: 0.05 }); }
      // ---- koi: every scale of colour rides on a swimming body
      const pat = [(u, a, s) => (noise(u * 3.1 + s, a * 1.2, 1) > -0.02 ? '#D8603A' : '#F6EDDD'), () => '#E39A45', (u, a, s) => (noise(u * 4 + s, a * 1.5, 2) > 0.22 ? '#3A3B46' : noise(u * 2.6 + s, a, 7) > 0 ? '#CF5136' : '#F4EBDC'), () => '#F5E7C4', (u, a, s) => (noise(u * 3 + s, a, 3) > 0.1 ? '#C9462F' : '#F7EFE2')];
      KOI.forEach((k, id) => {
        const wid = (u) => 0.215 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u * 0.93 + 0.055), 0.62)), 0.9) + 0.012, L = 1.55 * k.s; // u: 0 nose .. 1 tail
        const body = G.out(G.sheet(12, 22, (u, v) => { const a = u * 6.28318, R = wid(v) * k.s; return [(0.42 - v) * L, Math.sin(a) * R * 0.8, Math.cos(a) * R]; }), (p) => [p[0], 0, 0]), q = [id, 0, 0, 0];
        w.cover(body, { mat: 3, q, density: 480, len: 0.17, wid: 0.062, jitter: 0.1, dir: () => [-1, 0, 0], brush: [0, 1], v: 0.03, h: 0.01, bias: 0.105, keep: (p, n) => n[1] > -0.35, col: (p) => C(pat[k.k](0.42 - p[0] / L, (p[2] / k.s) * 5, id * 7)) });
        const fin = (p0, ds, len, wd, n) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, d = V.norm(V.mix(ds[0], ds[1], u)); w.stroke({ p: V.add(V.mul(p0, k.s), V.mul(d, len * k.s * 0.5)), n: [0, 1, 0.05], t: d, c: b.vary(C(k.k === 1 ? '#EDB46A' : '#F3DCC6'), 0.04), len: len * k.s * (1 - 0.3 * Math.abs(u - 0.5)), wid: wd * k.s, brush: 0, mat: 3, q: [id], bias: 0.075 }); } };
        for (const s of [-1, 1]) { fin([0.3, -0.02, 0.15 * s], [[-0.35, 0, s], [-1, 0, 0.55 * s]], 0.36, 0.075, 7); fin([-0.28, -0.03, 0.1 * s], [[-0.6, 0, s], [-1, 0, 0.4 * s]], 0.2, 0.05, 4); } fin([-0.8, 0.0, 0], [[-1, 0, 0.62], [-1, 0, -0.62]], 0.52, 0.08, 13); fin([0.1, 0.16, 0], [[-1, 0.1, 0.05], [-1, 0.1, -0.05]], 0.5, 0.05, 3);
        for (const s of [-1, 1]) w.stroke({ p: [0.545 * k.s * 1.0, 0.075 * k.s, 0.1 * s * k.s], n: [0.2, 0.9, 0.4 * s], t: [1, 0, 0], c: C('#2C2B33'), len: 0.06, wid: 0.05, brush: 4, mat: 3, q: [id], bias: 0.16 });
      });
      // ---- fallen leaves: three strokes each, one body
      const fall = [C('#A34A42'), C('#B8604A'), C('#C68A58'), C('#8A3F42'), C('#CFAE74'), C('#AE5346'), C('#94594A'), C('#A79A62'), C('#9B4745')], lr = PW.rng(77);
      for (let i = 0; i < LEAVES; i++) { const zone = noise(HX[i * 2] * 0.45 + 3, HX[i * 2 + 1] * 0.6), c = f.vary(lr() < 0.55 ? (zone > 0.12 ? fall[lr() < 0.5 ? 2 : 4] : zone < -0.15 ? fall[lr() < 0.5 ? 3 : 0] : fall[lr() < 0.5 ? 1 : 5]) : lr.pick(fall), 0.06, 0.02), s = lr.range(0.18, 0.3); for (let j = 0; j < 4; j++) { const a = [0, 0.85, -0.85, 3.14][j], l = [1, 0.85, 0.85, 0.42][j] * s; f.stroke({ p: [0, 0, 0], n: [0, 1, 0], t: [Math.cos(a), 0, Math.sin(a)], c: V.mul(c, j === 3 ? 0.8 : 1), len: l * 1.25, wid: j === 3 ? 0.025 : s * 0.52, brush: j === 3 ? 0 : 6, mat: 9, q: [i, l * (j === 3 ? 0.7 : 0.42), 0, 0], bias: 0.12 + 0.02 * lr(), seed: lr() }); } }
      for (let i = 0; i < 520; i++) { const x = r.range(-9.5, 9.5), z = r.range(-7.4, 7.6); if (edge(x, z) < 0.05 || pond(x, z) < 0.05 || (r() > 0.35 && Math.hypot(x - 0.2, z + 4.6) > 4.4)) continue; const o = r() * 6.28, s = r.range(0.14, 0.24), c = f.vary(r.pick(fall), 0.09); for (let j = 0; j < 3; j++) { const a = o + [0, 0.85, -0.85][j]; b.stroke({ p: [x + Math.cos(a) * s * 0.4, ground(x, z) + 0.05, z + Math.sin(a) * s * 0.4], n: [0, 1, 0.1], t: [Math.cos(a), 0, Math.sin(a)], c, len: s * 1.2, wid: s * 0.5, brush: 6, bias: 0.07 }); } }
      return [{ b }, { b: f, castStrokes: true }, { b: w, castMesh: false }];
    },
    glsl: `
uniform sampler2D uLeafA,uLeafB,uOpen;uniform vec4 uKoi[6];uniform vec4 uKoiB[6];
vec4 open(vec2 p){return texture(uOpen,(p+vec2(8.,6.))/vec2(16.,12.));}
void world(inout St s){
  if(is(s.mat,9.)){
    int i=int(s.q.x+.5);ivec2 c=ivec2(i%${TW},i/${TW});vec4 A=texelFetch(uLeafA,c,0),B=texelFetch(uLeafB,c,0);
    float ca=cos(A.w),sa=sin(A.w);vec3 t=vec3(s.t.x*ca-s.t.z*sa,0.,s.t.x*sa+s.t.z*ca);vec3 n=normalize(vec3(B.x,1.,B.y));t=normalize(t-n*dot(t,n));
    s.p=A.xyz+t*s.q.y;s.n=n;s.t=t;
  }else if(is(s.mat,3.)){
    int k=int(s.q.x+.5);vec4 a=uKoi[k],b=uKoiB[k];float x=s.p.x;float am=.055+.16*smoothstep(.3,-1.,x)*smoothstep(.5,-.9,x);
    float ph=x*3.4+b.x,off=sin(ph)*am+b.y*x*x*.32,sl=cos(ph)*3.4*am+b.y*x*.64;vec3 f=normalize(vec3(1.,0.,sl)),sd=vec3(-f.z,0.,f.x);
    vec3 p=vec3(x,s.p.y,0.)+vec3(0,0,off)+sd*s.p.z;vec3 t=f*s.t.x+sd*s.t.z+vec3(0,s.t.y,0),n=f*s.n.x+sd*s.n.z+vec3(0,s.n.y,0);
    float c=cos(a.w),d=sin(a.w);
    #define YAW(v) vec3(v.x*c-v.z*d,v.y,v.x*d+v.z*c)
    s.p=YAW(vec3(p.x,.05+p.y*.16,p.z))+vec3(a.x,0.,a.z);s.q.z=a.y-p.y*.6;s.t=YAW(t);s.n=YAW(n);s.q.w=1.;
  }else if(is(s.mat,6.)){float w=(sin(turn(4.)+s.p.x*.8+s.q.y*3.)+.5*sin(turn(9.)+s.p.z*2.+s.q.y*6.))*.055;s.t=normalize(s.t+vec3(w,0,w*.4));s.p.x+=w*.25*s.q.x;}
  else if(is(s.mat,7.)){float u=fract(s.q.x+uT/uLoop*30.);s.p.y=mix(s.q.y,.03,u*u);s.p.x-=.16*u;s.vis=smoothstep(0.,.1,u)*smoothstep(1.,.85,u);}
  else if(is(s.mat,8.)){s.p.xz+=.03*vec2(sin(turn(2.)+s.q.x),cos(turn(3.)+s.q.y));}
}
//#FINISH
void finish(inout St s,float lit,float sky){
  vec4 O=open(s.p.xz);
  if(is(s.mat,2.)){
    vec2 p=s.p.xz;float n=vn(p*vec2(.5,1.6)+vec2(sin(turn(1.)),cos(turn(1.)))*.7),m=vn(p*vec2(1.4,5.2)+vec2(cos(turn(2.)),sin(turn(2.)))*.6);
    vec3 c=mix(vec3(.10,.235,.27),vec3(.16,.33,.35),n);c=mix(c,vec3(.27,.40,.34),smoothstep(-.22,.0,s.q.x)*.6);
    c=mix(c,vec3(.50,.66,.72),smoothstep(.6,.85,m*.7+n*.35+O.g*.25)*.6);c=mix(c,vec3(.55,.28,.22),smoothstep(.62,.8,vn(p*vec2(1.2,3.)+30.+vec2(cos(turn(1.)),0)*.5))*smoothstep(-.5,-3.2,p.y)*.55);
    c+=vec3(.20,.24,.24)*smoothstep(.25,.9,O.g)*smoothstep(.4,.6,m);float r=length(p-vec2(5.96,-.57)),q=fract(uT/uLoop*24.);c+=vec3(.25,.29,.29)*smoothstep(.09,.0,abs(r-q*.9))*(1.-q)*step(r,1.);
    s.c=c*mix(vec3(.72,.76,.9),vec3(1.04,1.02,.98),lit)*(.93+.12*s.seed);
  }
  if(is(s.mat,3.)){float d=clamp((-.04-s.q.z)/.5,0.,1.);s.c=mix(s.c,vec3(.14,.30,.33),clamp(pow(d,1.25)*1.12+.05,0.,1.));s.vis*=smoothstep(1.,.9,d);}
}`,
    audio: {
      layers: [
        { noise: 'white', type: 'highpass', f: 3400, g: (s, t) => 0.1 * s.stir * (0.7 + 0.3 * Math.sin(t * 23) * Math.sin(t * 9.7)) + 0.018 * s.back }, { noise: 'pink', type: 'bandpass', f: 2100, q: 0.7, g: (s) => 0.1 * s.stir + 0.014 * s.back },
        { noise: 'pink', type: 'bandpass', f: 1150, q: 2.4, pan: 0.45, g: (s, t) => 0.06 * (0.8 + 0.2 * Math.sin((t / 18) * 6.28318 * 31)) }, { noise: 'white', type: 'bandpass', f: 3100, q: 3, pan: 0.45, g: () => 0.012 }, { noise: 'brown', type: 'lowpass', f: 320, g: () => 0.05 }],
      calls: [[0.5, 'robin', () => 0.8, -0.6], [6.2, 'plop', (s) => s.clear * 0.7, -0.2], [7.6, 'plop', (s) => s.clear, 0.2], [8.8, 'drip', (s) => s.clear, 0.0], [9.5, 'plop', (s) => s.clear * 0.8, -0.1], [10.4, 'drip', (s) => s.clear * 0.7, 0.3], [14.4, 'robin', () => 0.7, -0.4], [16.3, 'wren', () => 0.6, 0.5]],
    },
    hand: PW.path([[0, [-4.6, 0, 1.6], 0], [1.0, [-4.5, 0, 1.5], 0], [1.6, [-4.1, 0, 1.2], 1], [2.7, [-1.6, 0, -0.1], 1], [3.9, [1.9, 0, -0.3], 1], [4.9, [3.4, 0, 1.0], 1], [5.9, [1.2, 0, 2.3], 1], [7.0, [-1.8, 0, 1.6], 1], [8.0, [-0.6, 0, 0.7], 1], [9.0, [1.4, 0, 0.9], 1], [9.7, [2.2, 0, 1.1], 0], [18, [2.2, 0, 1.1], 0]]),
    sim() {
      const rnd = PW.rng(5), N = LEAVES, home = new Float32Array(N * 2), P = new Float32Array(N * 2), Vv = new Float32Array(N * 2), A = new Float32Array(TW * TH * 4), B = new Float32Array(TW * TH * 4), sp = new Float32Array(N), rr = new Float32Array(N), ly = new Float32Array(N), ph = new Float32Array(N);
      for (let i = 0; i < N; i++) { const x = HX[i * 2], z = HX[i * 2 + 1]; home[i * 2] = P[i * 2] = x; home[i * 2 + 1] = P[i * 2 + 1] = z; rr[i] = rnd() * 6.283; ly[i] = rnd(); ph[i] = rnd() * 6.283; }
      const GW = 32, GH = 24, O = new Float32Array(GW * GH * 4), cnt = new Float32Array(GW * GH), vis = new Float32Array(GW * GH); let time = 0, clear = 0, rel = 9, hv = [0, 0], hp = null, stir = 0;
      const koi = KOI.map(() => ({ y: { x: -0.62, v: 0 } }));
      return {
        step(dt, h, t) {
          time = t; const down = h.down ?? h.a > 0.5; if (hp) hv = [mix(hv[0], (h.p[0] - hp[0]) / dt, 0.3), mix(hv[1], (h.p[2] - hp[2]) / dt, 0.3)]; hp = h.p; if (!down) hv = [0, 0]; rel = down ? 0 : rel + dt; const back = smooth(0.4, 4.2, rel) * 2.6, sv = Math.hypot(...hv);
          cnt.fill(0); for (let i = 0; i < N; i++) { const gx = clamp(Math.floor(((P[i * 2] + 8) / 16) * GW), 0, GW - 1), gz = clamp(Math.floor(((P[i * 2 + 1] + 6) / 12) * GH), 0, GH - 1); cnt[gz * GW + gx]++; }
          for (let i = 0; i < N; i++) {
            const a = i * 2; let x = P[a], z = P[a + 1], vx = Vv[a], vz = Vv[a + 1]; const dx = x - h.p[0], dz = z - h.p[2], d = Math.hypot(dx, dz) + 1e-4;
            if (down && d < 2.25) { const k = Math.pow(1 - d / 2.25, 0.8) * h.a; vx += ((dx / d) * 30 * k + hv[0] * 3.2 * k) * dt; vz += ((dz / d) * 30 * k + hv[1] * 3.2 * k) * dt; }
            const g = clamp(Math.floor(((z + 6) / 12) * GH), 1, GH - 2) * GW + clamp(Math.floor(((x + 8) / 16) * GW), 1, GW - 2); const over = Math.max(0, cnt[g] - 26) * 0.05 * (1 - smooth(2.5, 4.5, rel)); vx += (cnt[g - 1] - cnt[g + 1]) * over * dt; vz += (cnt[g - GW] - cnt[g + GW]) * over * dt;
            if (back > 0) { const ex = home[a] - x, ez = home[a + 1] - z, e = Math.hypot(ex, ez); const lag = smooth(0, 1.6, rel - 0.4 - ly[i] * 1.6); vx += (ex * 1.5 * lag + Math.sin(z * 1.2 + rel) * 0.18 * Math.min(1, e)) * back * dt; vz += (ez * 1.5 * lag + Math.cos(x * 1.1 + rel * 1.3) * 0.14 * Math.min(1, e)) * back * dt; }
            const drag = Math.exp(-dt * (back > 0 ? 3.1 : 2.9)); vx *= drag; vz *= drag; x += vx * dt; z += vz * dt;
            const pd = pond(x, z); if (pd > -0.028) { const s = 1 - (pd + 0.028) * 0.8, ox = 0.35, oz = 0.75; x = ox + (x - ox) * s; z = oz + (z - oz) * s; vx *= 0.5; vz *= 0.5; }
            P[a] = x; P[a + 1] = z; Vv[a] = vx; Vv[a + 1] = vz; const sv2 = Math.hypot(vx, vz); sp[i] += (vx * (ly[i] - 0.5) * 3 - sp[i] * (back > 0 ? 1.7 : 0.5)) * dt; const q = (6.28318 * t) / 18;
            A[i * 4] = x + 0.03 * Math.sin(q * 2 + ph[i]); A[i * 4 + 1] = 0.06 + ly[i] * 0.075 + 0.012 * Math.sin(q * 5 + ph[i] + x) + Math.min(0.12, sv2 * 0.025) * ly[i]; A[i * 4 + 2] = z + 0.022 * Math.cos(q * 3 + ph[i]); A[i * 4 + 3] = rr[i] + sp[i] * 1.4 + 0.12 * Math.sin(q * 2 + ph[i] * 3);
            B[i * 4] = 0.22 * Math.cos(ph[i] * 5) + clamp(vx * 0.12, -0.6, 0.6); B[i * 4 + 1] = 0.22 * Math.sin(ph[i] * 7) + 0.1 + clamp(vz * 0.12, -0.6, 0.6);
          }
          let c = 0, m = 0; for (let k = 0; k < GW * GH; k++) { const x = ((k % GW) + 0.5) / GW * 16 - 8, z = (Math.floor(k / GW) + 0.5) / GH * 12 - 6; if (pond(x, z) < -0.25) { m++; c += cnt[k] < 3 ? 1 : 0; } const dd = down ? Math.exp(-((x - h.p[0]) ** 2 + (z - h.p[2]) ** 2) / 1.6) * Math.min(1, sv * 0.3) : 0; O[k * 4 + 1] += (dd - O[k * 4 + 1]) * (dd > O[k * 4 + 1] ? 0.2 : 0.03); }
          clear += (smooth(0.08, 0.5, c / m) - clear) * 0.04; stir += (Math.min(1, sv * 0.22) - stir) * 0.1;
          koi.forEach((k, i) => PW.follow(k.y, mix(-0.66, -0.05 - 0.022 * i, smooth(i * 0.07, 0.5 + i * 0.08, clear)), 1.6, dt));
        },
        state() {
          const a = new Float32Array(24), b = new Float32Array(24), q = (6.28318 * time) / 18;
          KOI.forEach((k, i) => { const at = (s) => { const u = k.ph + s * 2 + 0.25 * Math.sin(s * 3 + i); return [k.c[0] + Math.cos(u) * k.r[0] + 0.25 * Math.sin(u * 2 + i), k.c[1] + Math.sin(u) * k.r[1]]; }, p = at(q), n = at(q + 0.01), pp = at(q - 0.01), h0 = Math.atan2(p[1] - pp[1], p[0] - pp[0]), h1 = Math.atan2(n[1] - p[1], n[0] - p[0]); let dh = h1 - h0; dh = Math.atan2(Math.sin(dh), Math.cos(dh)) / 0.01; const l = Math.hypot(n[0] - p[0], n[1] - p[1]) / 0.01; a.set([p[0], koi[i].y.x + 0.02 * Math.sin(q * 4 + i), p[1], h1], i * 4); b.set([q * (17 + i) + i * 2, clamp(dh / l, -1.1, 1.1), 0, 0], i * 4); });
          return { textures: { uLeafA: { w: TW, h: TH, data: A, nearest: true }, uLeafB: { w: TW, h: TH, data: B, nearest: true }, uOpen: { w: GW, h: GH, data: O } }, uniforms: { uKoi: a, uKoiB: b } };
        },
        sound: () => ({ stir, clear, spout: 0.6, air: 0.4, back: rel > 0.4 && rel < 6 ? smooth(0.4, 1.5, rel) * smooth(6, 3, rel) : 0 }),
      };
    },
  };
})();
