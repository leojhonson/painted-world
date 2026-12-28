// THE MIST TERRACES. Roll the morning mist away and flooded rice terraces wake up below.
(function () {
  const { V, G, hex, fbm, noise, smooth, clamp, kit, mix } = PW, C = hex;
  const edge = kit.island(10.2, 8.2, 5.7, 0.085, 0, 0), DH = 0.36;
  const slope = (x, z) => { const v = (7.6 - z) / 15; return 0.15 + 4.5 * Math.pow(clamp(v, 0, 1.2), 1.12) + 0.95 * Math.sin(x * 0.36 + 0.6) * smooth(6.5, 0, z) + 0.012 * x * x * smooth(6, -5, z) + 0.42 * noise(x * 0.27, z * 0.27, 2) - 0.045 * x; };
  const HOUSE = [3.9, -1.2], KN = (x, z) => smooth(1.0, 0.55, Math.hypot((x - HOUSE[0]) / 1.75, (z - HOUSE[1]) / 1.3));
  const wild = (x, z) => smooth(4.55, 4.95, slope(x, z) + 0.3 * noise(x * 0.7, z * 0.7, 8)); // forest line
  const KH = Math.floor(slope(...HOUSE) / DH) * DH + DH * 0.6;
  const info = (x, z) => { const t = slope(x, z) / DH, l = Math.floor(t), f = t - l; return [l, f]; };
  const ground = (x, z) => { const s = slope(x, z), [l, f] = info(x, z); const st = (l + smooth(0.8, 1, f)) * DH + 0.075 * smooth(0, 0.03, f) * smooth(0.13, 0.08, f); let y = mix(st, s, wild(x, z)); return mix(y, KH, KN(x, z)); };
  const part = (x, z) => { const [l, f] = info(x, z); if (KN(x, z) > 0.02) return 3; if (wild(x, z) > 0.5) return 4; return f > 0.8 ? 2 : f < 0.12 ? 1 : 0; }; // 0 field 1 bund 2 bank 3 yard 4 wood
  const crop = (x, z) => { const [l] = info(x, z), k = noise(l * 7.13, Math.floor((x + 1.3 * Math.sin(l * 2.1)) / 4.2) * 3.7, 4); return k > 0.02 ? 1 : 0; };
  const along = (p) => { const e = 0.12, gx = slope(p[0] + e, p[2]) - slope(p[0] - e, p[2]), gz = slope(p[0], p[2] + e) - slope(p[0], p[2] - e); const l = Math.hypot(gx, gz) || 1; return [-gz / l, 0, gx / l]; };
  const GW = 60, GH = 48;
  PW.scene = {
    title: 'The Mist Terraces', alt: 'A painted hillside asleep under morning mist. Roll the mist away to find mirror-bright rice terraces.',
    loop: 20, radius: 13, center: [0, 2, 0], relief: 0.2, lift: 0.14,
    cam: { eye: [0, 23, 21.5], at: [0, 2.0, 0.1], fov: 42.5 }, sun: [-0.76, 0.6, 0.24],
    light: { sun: [1.09, 1.03, 0.92], shade: [0.58, 0.67, 0.88], add: [0.025, 0.045, 0.09], soft: 0.0024, skyR: 0.04, lit: [-0.08, 0.32, 0.84, 0.24] },
    start: [-3.4, 2.4, 1.6], plane: { o: [0, 2.2, 0], n: V.norm([0, 1, 0.18]) },
    build() {
      const b = new PW.Builder(31), f = new PW.Builder(32), w = new PW.Builder(33), r = b.rng, inside = (p) => edge(p[0], p[2]) > 0, in2 = (p) => edge(p[0], p[2]) > 0.05;
      const g1 = C('#93A860'), g2 = C('#6F9058'), g3 = C('#B7B472'), soil = C('#A98A6A'), soil2 = C('#8E7A62'), sky = C('#A9C3CC'), wood = C('#5C7A55');
      const col = (p) => { const [x, , z] = p, k = part(x, z), n = clamp(0.5 + fbm(x * 0.8, z * 0.8, 3) * 1.8); if (k === 0) return crop(x, z) ? V.mix(C('#7E9C78'), sky, 0.35) : sky; if (k === 1) return V.mix(g1, g3, n); if (k === 2) return V.mix(V.mix(g2, g1, n), V.mix(soil, soil2, n), 0.35 * smooth(0, 0.5, noise(x * 1.8, z * 1.8, 6)) + 0.1); if (k === 3) return V.mix(C('#D3BE98'), g3, smooth(0.35, 0.05, KN(x, z))); return V.mix(wood, g2, n); };
      const g = G.ground(-12, 12, -9.6, 9.6, 300, 280, ground), qf = (p) => [part(p[0], p[2]), info(p[0], p[2])[0], info(p[0], p[2])[1], crop(p[0], p[2]) + (edge(p[0], p[2]) < 0.13 ? 2 : 0)];
      b.under(g, { col: (p) => V.mul(col(p), 0.86), mat: 1, q: qf, keep: in2 });
      b.cover(g, { col, mat: 1, q: qf, keep: inside, density: 250, len: (p) => (part(p[0], p[2]) === 2 ? 0.3 : 0.44), wid: (p) => (part(p[0], p[2]) === 1 ? 0.075 : 0.1), dir: along, jitter: 0.1, v: 0.045 });
      b.cover(g, { col, mat: 1, q: qf, keep: (p) => Math.abs(edge(p[0], p[2]) - 0.04) < 0.055, density: 60, len: 0.9, wid: 0.2, dir: along, jitter: 0.1 });
      b.cover(g, { col: (p) => V.mix(col(p), g3, 0.3), mat: 6, q: [0.2, 0.5], keep: (p) => edge(p[0], p[2]) > 0.14 && part(p[0], p[2]) === 2, density: 210, len: 0.2, wid: 0.05, dir: () => [0.15, 1, 0.2], jitter: 0.35, brush: [5, 0], bias: 0.05 });
      // ---- rice: rows of shoots that come up once the light is on them
      for (let i = 0; i < 52000; i++) { const x = r.range(-10, 10), z = r.range(-7.8, 8); if (edge(x, z) < 0.12 || part(x, z) || !crop(x, z)) continue; const [l, fr] = info(x, z); if (fr < 0.17 || fr > 0.77 || Math.abs(((fr * 6.5) % 1) - 0.5) > 0.27) continue; f.stroke({ p: [x, l * DH, z], t: V.norm([r.gauss() * 0.35, 1, r.gauss() * 0.25]), n: V.norm([r.gauss() + 0.4, 0, r.gauss() * 0.5]), c: b.vary(r.pick([C('#8FB058'), C('#A9BE62'), C('#789F52'), C('#C2C876')]), 0.07, 0.02), len: r.range(0.15, 0.29), wid: 0.045, brush: 5, face: 2, curve: r.range(0.1, 0.4), mat: 9, q: [r(), l, 0, 0], bias: 0.03 }); }
      // ---- woods on the ridge: pines and round trees, a few standing clear of the mist
      const pine = (x, z, h) => { const y = ground(x, z) - 0.05; b.paint(G.tube([[x, y, z], [x + 0.03 * h, y + h * 0.5, z], [x, y + h, z]], (v) => 0.06 * h * (1.05 - v), 6), { col: () => C('#8B6F5F'), density: 160, len: 0.3, wid: 0.07, dir: () => [0, 1, 0] }); const T = 5; for (let k = 0; k < T; k++) { const u = k / (T - 1), R = h * mix(0.33, 0.09, u) * r.range(0.85, 1.12), c = [x + r.gauss() * 0.05, y + h * mix(0.36, 0.94, u), z]; const cone = G.out(G.sheet(9, 3, (a, v) => { const an = a * 6.283, q = R * Math.pow(v, 0.8) * (0.82 + 0.24 * noise(Math.cos(an) * 2 + k, Math.sin(an) * 2 + x)); return [c[0] + Math.cos(an) * q, c[1] + h * 0.17 * (1 - v) - 0.04 * v, c[2] + Math.sin(an) * q * 0.9]; }), [c[0], c[1] - 1, c[2]]); f.under(cone, { col: C('#39564B') }); f.cover(cone, { density: 95, len: 0.27, wid: 0.08, col: (p) => V.mix(C('#476B55'), C('#7E9A62'), clamp(0.4 + noise(p[0] * 2, p[1] * 2, p[2] * 2) + 0.2 * u)), dir: (p) => [p[0] - c[0], -0.35, p[2] - c[2]], jitter: 0.35, brush: [0, 5, 2], bias: 0.06, v: 0.08 }); } };
      const tree = (x, z, s, a, c) => { const y = ground(x, z); b.paint(G.tube([[x, y - 0.1, z], [x + 0.06, y + s * 0.7, z], [x, y + s * 1.2, z]], (v) => s * 0.09 * (1.2 - v), 6), { col: () => C('#9A7F6B'), density: 160, len: 0.25, wid: 0.06, dir: () => [0, 1, 0] }); kit.foliage(f, [[[x, y + s * 1.35, z], [s * 0.62, s * 0.52, s * 0.55]], [[x - s * 0.42, y + s * 1.05, z + 0.1], [s * 0.42, s * 0.34, s * 0.4]], [[x + s * 0.45, y + s * 1.1, z + 0.05], [s * 0.42, s * 0.36, s * 0.4]]], { deep: C('#40603F'), col: [a, c], len: 0.19, wid: 0.1, density: 130, brush: [4, 6, 0], bias: 0.07 }); };
      const RIDGE = []; for (let i = 0; i < 400 && RIDGE.length < 34; i++) { const x = r.range(-9.2, 9.2), z = r.range(-7.7, -2); if (edge(x, z) < 0.07 || wild(x, z) < 0.6 || RIDGE.some((q) => Math.hypot(q[0] - x, (q[1] - z) * 1.5) < 0.85)) continue; RIDGE.push([x, z]); }
      RIDGE.sort((a, c) => a[1] - c[1]).forEach(([x, z], i) => (noise(x * 0.4, z * 0.4, 12) > -0.05 ? pine(x, z, r.range(1.5, 2.5)) : tree(x, z, r.range(0.75, 1.15), C('#648450'), C(i % 4 ? '#93A65E' : '#B8AE6A'))));
      tree(5.55, -1.55, 1.15, C('#5F8250'), C('#97AA60')); tree(2.35, -1.75, 0.85, C('#6A8A50'), C('#A9B468')); pine(6.35, -2.3, 2.2); tree(-5.2, 1.9, 0.75, C('#648450'), C('#9CAC62'));
      // ---- farmhouse: plaster, timber and a deep thatch
      { const X = HOUSE[0], Z = HOUSE[1] - 0.05, Y = KH, yaw = -0.3, S = 1.2, cs = Math.cos(yaw), sn = Math.sin(yaw), al = (v) => [v[0] * cs + v[2] * sn, v[1], -v[0] * sn + v[2] * cs], put = (q) => G.place(q, [X, Y, Z], yaw, S), at = (v) => V.add(al(V.mul(v, S)), [X, Y, Z]);
        b.paint(put(G.map(G.box(1.75, 0.8, 1.0, 4), (p) => [p[0], p[1] + 0.38, p[2]])), { col: (p) => V.mix(C('#EBDCC0'), C('#CDB792'), smooth(0, 0.6, noise(p[0] * 3, p[1] * 4, 3))), density: 210, len: 0.24, wid: 0.085, dir: () => [0, 1, 0], brush: [0, 1] });
        for (const x of [-0.86, -0.3, 0.3, 0.86]) for (let i = 0; i < 6; i++) b.stroke({ p: at([x, 0.4 + r.gauss() * 0.03, 0.51]), n: al([0, 0, 1]), t: [0, 1, 0], c: b.vary(C('#7A5B49'), 0.08), len: 0.95, wid: 0.075, brush: 1, bias: 0.05 }); for (let i = 0; i < 16; i++) b.stroke({ p: at([(i % 2 ? 0.0 : 0.58) + r.gauss() * 0.05, 0.36 + (i % 2 ? -0.02 : 0.08), 0.51]), n: al([0, 0, 1]), t: [0, 1, 0], c: b.vary(C('#4E4A52'), 0.08), len: i % 2 ? 0.66 : 0.34, wid: 0.13, brush: 1, bias: 0.06 });
        const roof = (s) => { const q = G.sheet(14, 8, (u, v) => { const lx = (u - 0.5) * (1.5 + v * 0.95), sag = 0.05 * (1 - Math.pow(u * 2 - 1, 2)); return [lx, 1.62 - sag - v * 0.92 - 0.06 * v * v, s * (0.03 + v * 0.86)]; }); return G.out(q, [0, 0, 0]); };
        for (const s of [-1, 1]) b.paint(put(roof(s)), { col: (p) => V.mix(C('#C9AD78'), C('#A48A66'), clamp(0.5 + noise(p[0] * 5, p[1] * 3, p[2] * 5))), density: 330, len: 0.34, wid: 0.06, dir: () => al([0, -0.92, s * 0.86]), jitter: 0.12, underK: 0.7, bias: 0.04, v: 0.07 });
        for (const s of [-1, 1]) { const h = G.normals({ P: [s * 0.75, 1.6, 0.03, s * 0.75, 1.6, -0.03, s * 1.225, 0.64, -0.89, s * 1.225, 0.64, 0.89], I: [0, 1, 2, 0, 2, 3] }); b.paint(put(G.out(h, [0, 0.6, 0])), { col: (p) => V.mix(C('#BFA270'), C('#9A8062'), clamp(0.5 + noise(p[2] * 5, p[1] * 3))), density: 330, len: 0.32, wid: 0.06, dir: () => al([s * 0.47, -0.96, 0]), jitter: 0.12, underK: 0.7 }); }
        b.paint(put(G.tube([[-0.82, 1.62, 0], [0, 1.57, 0], [0.82, 1.62, 0]], 0.075, 7)), { col: () => C('#8F7558'), density: 420, len: 0.2, wid: 0.06, dir: () => al([1, 0, 0]) });
        for (let i = 0; i < 44; i++) { const u = i / 43, p = at([1.35 + u * 0.95, 0.72 - 0.1 * Math.sin(u * 3.14), 0.65]); b.stroke({ p, n: al([0, 0, 1]), t: al([1, 0, 0]), c: C('#8B7A6A'), len: 0.06, wid: 0.018, brush: 0 }); } for (const x of [1.35, 2.3]) b.paint(put(G.tube([[x, -0.05, 0.65], [x, 0.4, 0.65], [x, 0.8, 0.65]], 0.028, 5)), { col: () => C('#8B7058'), density: 500, len: 0.25, wid: 0.04, dir: () => [0, 1, 0] });
        [['#C2473D', 1.55, 0.2], ['#EFE6D3', 1.8, 0.24], ['#5F86A4', 2.05, 0.19]].forEach(([c, x, wd], k) => { for (let i = 0; i < 26; i++) f.stroke({ p: at([x + (r() - 0.5) * wd, 0.45 + r.gauss() * 0.02, 0.655]), n: al([0, 0.1, 1]), t: [0, 1, 0], c: f.vary(C(c), 0.06), len: 0.43, wid: 0.075, brush: 1, mat: 7, q: [r(), k], bias: 0.05 }); }); }
      // ---- egrets, a buffalo, and someone in a red shawl walking the bund
      const spot = (x, z) => { let bz = z, bd = 9; for (let q = -1.2; q < 1.2; q += 0.02) { const [, fr] = info(x, z + q); const d = Math.abs(fr - 0.4) + Math.abs(q) * 0.15; if (d < bd) { bd = d; bz = z + q; } } return [x, info(x, bz)[0] * DH, bz]; }, bund = (x, z) => { let bz = z, bd = 9; for (let q = -1.2; q < 1.2; q += 0.01) { const d = Math.abs(info(x, z + q)[1] - 0.06) + Math.abs(q) * 0.1; if (d < bd) { bd = d; bz = z + q; } } return [x, ground(x, bz), bz]; };
      const blob = (B, g, c, o = {}) => B.paint(g, { col: typeof c === 'function' ? c : () => c, density: 900, len: 0.13, wid: 0.045, dir: () => [1, 0, 0], jitter: 0.2, brush: [0, 1], bias: 0.05, v: 0.04, ...o });
      for (const [x, z, s, d] of [[-2.9, 2.2, 1, 1], [-2.0, 2.7, 0.9, -1], [-0.6, 0.6, 0.95, 1], [1.7, 3.3, 1, -1], [-4.6, 0.4, 0.85, 1]]) { const p = spot(x, z), W = C('#FBF6EA'), q = (v) => [p[0] + v[0] * d * s, p[1] + v[1] * s, p[2] + v[2] * s], o = { mat: 9, q: [0.4, 0, 1, 0] }; blob(f, G.place(G.ball(6, [0.19, 0.1, 0.1]), q([0, 0.42, 0]), 0, s, 0, d * 0.25), W, o); blob(f, G.tube([q([0.13, 0.47, 0]), q([0.24, 0.58, 0]), q([0.19, 0.7, 0]), q([0.25, 0.8, 0])], (v) => 0.042 - 0.018 * v, 6), W, { ...o, len: 0.1, dir: () => [0, 1, 0] }); f.stroke({ p: q([0.35, 0.79, 0]), n: [0, 0.4, 0.9], t: [d, -0.1, 0], c: C('#D8A24A'), len: 0.17, wid: 0.03, brush: 6, bias: 0.08, ...o }); for (const k of [-0.03, 0.05]) f.stroke({ p: q([k, 0.17, 0]), n: [0, 0, 1], t: [0, 1, 0], c: C('#4F4A4C'), len: 0.36, wid: 0.022, brush: 0, face: 1, bias: 0.04, ...o }); }
      { const p = spot(-0.9, 4.6), hide = (q) => V.mix(C('#7D7078'), C('#5D545F'), clamp(0.5 + noise(q[0] * 5, q[1] * 5))), P = (x, y, z) => [p[0] + x, p[1] + y, p[2] + z], o = { density: 620, len: 0.17, wid: 0.055 }; blob(b, G.place(G.ball(9, [0.5, 0.27, 0.24]), P(0, 0.42, 0)), hide, o); blob(b, G.place(G.ball(7, [0.24, 0.2, 0.19]), P(0.36, 0.5, 0.01)), hide, o); blob(b, G.place(G.ball(7, [0.2, 0.115, 0.12]), P(0.68, 0.45, 0.04), 0, 1, 0, -0.45), hide, o); for (const [x, z] of [[-0.34, 0.12], [-0.28, -0.12], [0.28, 0.13], [0.36, -0.1]]) blob(b, G.tube([P(x, -0.05, z), P(x, 0.18, z), P(x, 0.34, z)], 0.062, 6), hide, { ...o, dir: () => [0, 1, 0] }); for (const s of [-1, 1]) blob(b, G.tube([P(0.58, 0.56, 0.05 * s), P(0.54, 0.62, 0.17 * s), P(0.4, 0.68, 0.24 * s)], (v) => 0.032 - 0.02 * v, 5), C('#D9CBB4'), { len: 0.1 }); for (let i = 0; i < 8; i++) b.stroke({ p: P(-0.52, 0.32, 0.02), n: [-1, 0, 0.4], t: [0.1, 1, 0], c: C('#5D545F'), len: 0.34, wid: 0.03, brush: 0, bias: 0.05 }); }
      { const p = bund(1.0, 2.5), P = (x, y, z) => [p[0] + x, p[1] + y, p[2] + z]; blob(b, G.tube([P(0, 0, 0), P(0, 0.16, 0), P(0, 0.34, 0)], 0.085, 7), C('#5B6B82'), { dir: () => [0, 1, 0] }); blob(b, G.tube([P(0, 0.28, 0), P(0, 0.45, 0), P(0.01, 0.62, 0)], (v) => 0.15 - 0.065 * v, 8), C('#C2443B'), { dir: () => [0.2, 1, 0] }); blob(b, G.place(G.ball(6, [0.075, 0.085, 0.075]), P(0.02, 0.69, 0.02)), C('#B98B6A')); blob(b, G.out(G.sheet(12, 3, (u, v) => { const a = u * 6.283; return P(0.02 + Math.cos(a) * 0.215 * v, 0.87 - 0.14 * v, 0.02 + Math.sin(a) * 0.215 * v); }), P(0, 0, 0)), C('#E3CB96'), { dir: (q) => V.sub(q, P(0.02, 0.87, 0.02)) }); b.paint(G.tube([P(-0.42, 0.56, 0.05), P(0, 0.62, 0.05), P(0.42, 0.56, 0.05)], 0.016, 5), { col: () => C('#B79A70'), density: 700, len: 0.2, wid: 0.03, dir: () => [1, 0, 0] }); for (const s of [-1, 1]) { blob(b, G.place(G.ball(6, [0.105, 0.075, 0.1]), P(0.42 * s, 0.27, 0.05)), C('#C09A66')); b.stroke({ p: P(0.42 * s, 0.43, 0.05), n: [0, 0, 1], t: [0, 1, 0], c: C('#9C8465'), len: 0.27, wid: 0.016, brush: 0, face: 1 }); } }
      // ---- the mist: a slow white sea with its own hills
      const m = G.ground(-11.6, 11.6, -9.2, 9.3, 190, 150, () => 0), qm = (p) => [ground(p[0], p[2]), edge(p[0], p[2]), 0, 0], white = C('#F4F0EA'), curl = (p) => { const e = 0.2, n = (x, z) => noise(x * 0.55, z * 0.7, 21); return [n(p[0], p[2] + e) - n(p[0], p[2] - e) + 0.12, 0, -(n(p[0] + e, p[2]) - n(p[0] - e, p[2]))]; };
      w.under(m, { col: white, mat: 2, q: qm, keep: in2 }); w.cover(m, { col: () => white, mat: 2, q: qm, keep: inside, density: 260, len: 0.46, wid: 0.13, dir: curl, jitter: 0.25, brush: [0, 1, 3], v: 0.018, h: 0.008, bias: 0.05 }); w.cover(m, { col: () => white, mat: 2, q: qm, keep: (p) => Math.abs(edge(p[0], p[2]) - 0.035) < 0.05, density: 80, len: 0.85, wid: 0.24, dir: () => [1, 0, 0.05], jitter: 0.2, v: 0.018, h: 0.008 });
      return [{ b }, { b: f, castStrokes: true }, { b: w, castMesh: false, sky: false }];
    },
    glsl: `
uniform sampler2D uMist;uniform float uWake;
vec4 mist(vec2 p){return texture(uMist,(p+vec2(12.,9.6))/vec2(24.,19.2));}
float puff(vec2 p){vec2 i=floor(p),f=fract(p);float m=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);vec2 h=vec2(hash2(i+g),hash2(i+g+19.7));vec2 d=g+.15+.7*h-f;float r=.72+.35*h.x;float k=1.-dot(d,d)/(r*r);if(k>0.)m=max(m,sqrt(k)*(.65+.5*h.y));}return m;}
float mistY(vec2 p,float g,float e,out float D){vec4 m=mist(p);D=m.r;vec2 q=p-m.gb+vec2(sin(turn(1.)),cos(turn(1.)))*.22;
  float h=2.55-.135*p.y+.72*puff(q*vec2(.34,.44)+3.)+.30*puff(q*vec2(.8,1.0)+8.+vec2(cos(turn(1.)),0.)*.1)+.10*puff(q*2.1);h=mix(g+.42+.25*puff(q*.8),h,smoothstep(-.02,.34,e));return h+(D-1.)*1.7;}
// small upright things go under before the mist closes over them
float sunk(vec3 p){float D;float y=mistY(p.xz,p.y,.4,D);return 1.-smoothstep(-.25,.02,y-p.y)*smoothstep(.12,.34,D);}
void world(inout St s){
  if(is(s.mat,2.)){
    float D,D1,D2;vec2 p=s.p.xz;float y=mistY(p,s.q.x,s.q.y,D);float e=.13,y1=mistY(p+vec2(e,0),s.q.x,s.q.y,D1),y2=mistY(p+vec2(0,e),s.q.x,s.q.y,D2);
    s.n=normalize(vec3(y-y1,e*1.15,y-y2));s.t=normalize(s.t-s.n*dot(s.t,s.n));float d=y-s.q.x;
    s.vis=smoothstep(.0,.55,d)*smoothstep(.2,.55,D+(s.seed-.5)*.22);s.p.y=y-(s.under>.5?.05:0.);if(s.under>.5)s.vis=step(.42,D)*step(.32,d);s.q.z=d;s.q.w=D;
  }else if(is(s.mat,1.)){if(s.q.w>1.5){s.q.w-=2.;s.vis=1.-smoothstep(.55,.85,mist(s.p.xz).r);if(s.under>.5)s.vis=step(.5,s.vis);}}
  else if(is(s.mat,9.)&&s.q.z<.5){float g=mist(s.p.xz).a;float k=smoothstep(s.q.x*.45,s.q.x*.45+.5,g);s.len*=.12+.88*k;s.vis=smoothstep(.02,.2,g);float w=sin(turn(6.)+s.p.x*1.3+s.p.z*.8)*.11+.05*sin(turn(13.)+s.p.x*3.);s.t=normalize(s.t+vec3(w,0,0));s.vis*=sunk(s.p);}
  else if(is(s.mat,7.)){float w=sin(turn(7.)+s.p.x*2.+s.q.y);s.t=normalize(s.t+vec3(.05*w,0,.1*w));s.p.z+=.03*w;}
  else if(is(s.mat,6.)){if(s.q.x<.3)s.vis*=sunk(s.p);s.t=normalize(s.t+vec3(.05*sin(turn(5.)+s.p.x),0,0));}
}
//#FINISH
void finish(inout St s,float lit,float sky){
  if(is(s.mat,1.)&&s.q.x<.5){
    vec2 p=s.p.xz;float g=mist(p).a,n=vn(p*vec2(.45,1.3)+s.q.y*3.7+vec2(sin(turn(1.)),cos(turn(1.)))*.5),m=vn(p*vec2(1.6,5.)+vec2(cos(turn(2.)),sin(turn(2.)))*.5);
    vec3 mirror=mix(vec3(.55,.71,.80),vec3(.90,.92,.90),smoothstep(.25,.75,n));mirror=mix(mirror,vec3(.97,.90,.78),smoothstep(.55,.85,vn(p*.33+s.q.y*1.3))*.75);
    vec3 dull=vec3(.52,.61,.62);vec3 c=mix(dull,mirror,smoothstep(.15,.95,g));c=mix(c,vec3(.60,.70,.52),s.q.w*.42);c=mix(c,vec3(.42,.52,.46),smoothstep(.66,.79,s.q.z)*.6);c+=vec3(.07)*smoothstep(.7,.85,m);
    s.c=c*mix(vec3(.66,.74,.90),vec3(1.04,1.01,.95),lit)*(.96+.07*s.seed)*mix(vec3(.8,.84,.92),vec3(1),sky);
  }else if(is(s.mat,2.)){
    float d=dot(s.n,uSunDir),k=smoothstep(.12,.80,d)*mix(.35,1.,lit);vec3 c=mix(vec3(.63,.70,.85),vec3(.985,.965,.925),k);c=mix(c,vec3(.80,.82,.91),(1.-smoothstep(.1,.6,s.n.y))*.35);
    c=mix(c,vec3(.93,.91,.93),.3*vn(s.p.xz*.5));s.c=c*(.985+.025*s.seed);
  }
}`,
    audio: {
      layers: [
        { noise: 'brown', type: 'lowpass', f: 300, g: (s, t) => 0.13 * (1 - 0.35 * s.open) * (0.8 + 0.2 * Math.sin((t / 20) * 6.28318 * 3)) }, { noise: 'pink', type: 'bandpass', f: 620, q: 0.5, g: (s) => 0.13 * s.stir + 0.03 * s.back, fr: (s) => 480 + 500 * s.stir },
        { noise: 'pink', type: 'bandpass', f: 1500, q: 1.6, pan: -0.25, g: (s) => 0.06 * s.open }, { noise: 'white', type: 'bandpass', f: 3400, q: 2, pan: -0.25, g: (s) => 0.01 * s.open }],
      calls: [[0.9, 'dove', () => 0.45, 0.4], [5.6, 'frog', (s) => s.open * 0.7, -0.4], [6.8, 'wren', (s) => s.open * 0.8, 0.5], [8.0, 'cuckoo', (s) => s.open, -0.6], [8.9, 'bell', (s) => s.open, 0.05], [9.7, 'cuckoo', (s) => s.open * 0.9, -0.6], [10.6, 'frog', (s) => s.open * 0.8, 0.3], [11.3, 'robin', (s) => s.open * 0.7, 0.6], [12.4, 'bell', (s) => s.open * 0.7, 0.05], [17.6, 'dove', () => 0.4, 0.3]],
    },
    hand: PW.path([[0, [-5.6, 2.2, 2.6], 0], [1.1, [-5.5, 2.2, 2.5], 0], [1.7, [-5.0, 2.3, 2.1], 1], [2.9, [-2.4, 2.4, 0.8], 1], [4.2, [1.0, 2.5, 0.2], 1], [5.4, [4.4, 2.5, 0.2], 1], [6.3, [4.6, 2.3, 2.6], 1], [7.4, [1.2, 2.1, 3.6], 1], [8.6, [-2.0, 2.1, 3.5], 1], [9.6, [-3.6, 2.2, 3.3], 1], [11.4, [-3.9, 2.2, 3.2], 1], [12.1, [-3.9, 2.2, 3.2], 0], [20, [-3.9, 2.2, 3.2], 0]]),
    sim() {
      const n = GW * GH, D = new Float32Array(n).fill(1), U = new Float32Array(n), W = new Float32Array(n), vx = new Float32Array(n), vz = new Float32Array(n), age = new Float32Array(n), out = new Float32Array(n * 4), T = [new Float32Array(n), new Float32Array(n), new Float32Array(n)], keep = new Float32Array(n);
      const X = (i) => ((i + 0.5) / GW) * 24 - 12, Z = (j) => ((j + 0.5) / GH) * 19.2 - 9.6, cx = GW / 24, cz = GH / 19.2; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) keep[j * GW + i] = smooth(0.2, 0.05, edge(X(i), Z(j))) * smooth(2.5, 5.5, Z(j) + Math.abs(X(i)) * 0.25);
      let hp = null, hv = [0, 0], rel = 9, open = 0, stir = 0; const samp = (F, x, z) => { x = clamp(x, 0, GW - 1.001); z = clamp(z, 0, GH - 1.001); const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, k = j * GW + i; return (F[k] * (1 - u) + F[k + 1] * u) * (1 - v) + (F[k + GW] * (1 - u) + F[k + GW + 1] * u) * v; };
      return {
        step(dt, h) {
          const down = h.down ?? h.a > 0.5; if (hp) hv = [mix(hv[0], (h.p[0] - hp[0]) / dt, 0.2), mix(hv[1], (h.p[2] - hp[2]) / dt, 0.2)]; hp = h.p; if (!down) hv = [0, 0]; rel = down ? 0 : rel + dt; let sum = 0;
          const dec = Math.exp(-dt * 1.9), fill = smooth(0.3, 5, rel);
          for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i; vx[k] *= dec; vz[k] *= dec; if (down) { const dx = X(i) - h.p[0], dz = (Z(j) - h.p[2]) * 1.15, d2 = dx * dx + dz * dz, g = Math.exp(-d2 / 5.2) * h.a, d = Math.sqrt(d2) + 0.2; vx[k] += (hv[0] * 1.5 * g + (dx / d) * 5.5 * g) * dt * 2.1; vz[k] += (hv[1] * 1.5 * g + (dz / d) * 5.5 * g) * dt * 2.1; } }
          for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i, x = i - vx[k] * dt * cx, z = j - vz[k] * dt * cz; T[0][k] = samp(D, x, z); T[1][k] = samp(U, x, z) + vx[k] * dt; T[2][k] = samp(W, x, z) + vz[k] * dt; }
          for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
            const k = j * GW + i, i0 = i > 0 ? k - 1 : k, i1 = i < GW - 1 ? k + 1 : k, j0 = j > 0 ? k - GW : k, j1 = j < GH - 1 ? k + GW : k, dv = (vx[i1] - vx[i0]) * 0.5 * cx + (vz[j1] - vz[j0]) * 0.5 * cz; let d = T[0][k] * Math.exp(-clamp(dv, -0.35, 3) * dt * 1.25);
            if (down) { const dx = X(i) - h.p[0], dz = Z(j) - h.p[2]; d -= dt * 1.7 * Math.exp(-(dx * dx + dz * dz * 1.3) / 4.6) * h.a; } const wave = smooth(-2, 1.5, rel * 2.7 - 6.2 + Z(j) * 0.95 - X(i) * 0.3); d += (1 - d) * dt * (fill * 1.05 * wave + keep[k] * 2.2 + (d > 1 ? 0.35 : 0)); const lap = (T[0][i0] + T[0][i1] + T[0][j0] + T[0][j1]) / 4 - T[0][k]; d += lap * dt * 1.6;
            D[k] = clamp(d, 0, 1.45); const rl = Math.exp(-dt * (0.05 + 0.75 * fill)); U[k] = T[1][k] * rl; W[k] = T[2][k] * rl; const lit = smooth(0.55, 0.12, D[k]); age[k] = clamp(age[k] + (lit > 0.5 ? dt / 3.4 : -dt / 1.6)); out[k * 4] = D[k]; out[k * 4 + 1] = U[k]; out[k * 4 + 2] = W[k]; out[k * 4 + 3] = age[k]; sum += age[k];
          }
          open += (clamp((sum / n) * 3) - open) * 0.05; stir += (Math.min(1, Math.hypot(...hv) * 0.2) - stir) * 0.08;
        },
        state: () => ({ textures: { uMist: { w: GW, h: GH, data: out } }, uniforms: { uWake: open } }),
        sound: () => ({ open, stir, air: 0.5, back: rel < 7 && rel > 0.3 ? smooth(0.3, 2, rel) * smooth(7, 4, rel) : 0 }),
      };
    },
  };
})();
