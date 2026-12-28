// THE TIDE ROAD. Pull the sea back and a cobbled road to the island chapel lies waiting.
(function () {
  const { V, G, hex, fbm, noise, smooth, clamp, kit, mix } = PW, C = (h) => hex(h);
  const edge = kit.island(10.3, 7.9, 4.2, 0.1, 0, 0.2);
  const road = kit.curve([[-3.6, 5.6], [-2.5, 4.2], [-0.4, 2.9], [0.7, 1.4], [0.6, -0.1], [1.7, -1.3], [3.2, -2.0]]), nearRoad = kit.near(road);
  const POOLS = [[-3.3, 0.9, 1.15, 0.7], [4.5, 1.3, 1.3, 0.75], [-1.3, -1.7, 0.95, 0.5], [2.9, 2.7, 0.8, 0.42], [-5.7, 1.7, 0.75, 0.4]];
  const poolD = (x, z) => { let m = 9; for (const [a, b, r, s] of POOLS) m = Math.min(m, Math.hypot((x - a) / r, (z - b) / s) + 0.16 * noise(x * 1.7, z * 1.7, 3)); return m; };
  const bed = (x, z) => { // sand without road or pools
    const s = z + 0.16 * x + 0.5 * noise(x * 0.22, z * 0.2, 8); let y = s > 3.4 ? (s - 3.4) * 0.26 : (s - 3.4) * 0.125 - 0.02; y -= 0.09 * smooth(-3.6, -6.5, s) * 4;
    y += 0.1 * fbm(x * 0.35 + 3, z * 0.5, 2, 3) + smooth(5.2, 7.5, s) * 0.35 * (1 + noise(x * 0.5, 1)); return y; };
  const ground = (x, z) => {
    let y = bed(x, z); const [d, u] = nearRoad(x, z), k = smooth(0.95, 0.5, d) * smooth(0.46, 0.68, u); y += 0.17 * k - 0.11 * smooth(0.95, 0.5, d) * smooth(0.22, 0.36, u) * smooth(0.7, 0.46, u);
    const p = poolD(x, z); y -= 0.17 * smooth(1.05, 0.6, p) * (1 - k); const q = Math.hypot((x - 4.3) / 2.5, (z + 3.5) / 1.8); y += 0.55 * smooth(1.25, 0.6, q);
    const wet = smooth(3.2, 2, z + 0.16 * x); return y + wet * 0.018 * Math.sin((z * 1.3 + x * 0.35 + noise(x * 0.4, z * 0.5) * 2.2) * 6) * (1 - k) * smooth(0.8, 1.3, p);
  };
  const N3 = (x, z) => { const e = 0.08; return V.norm([ground(x - e, z) - ground(x + e, z), 2 * e, ground(x, z - e) - ground(x, z + e)]); };
  const BOAT = [-4.7, 0, -1.1], W = 25, H = 19, GW = 50, GH = 38; // tide grid over x -12.5..12.5, z -9.5..9.5

  PW.scene = {
    title: 'The Tide Road', alt: 'A painted cove with a small white chapel on a rock. Pull the sea back to uncover the road to it.',
    loop: 18, radius: 12.5, relief: 0.2, lift: 0.14,
    cam: { eye: [0.4, 23.5, 20.5], at: [0, 0.1, -0.05], fov: 41 }, sun: [-0.8, 0.62, 0.2],
    light: { sun: [1.08, 1.03, 0.93], shade: [0.62, 0.68, 0.9], add: [0.03, 0.045, 0.1], soft: 0.0024, skyR: 0.045 },
    start: [1.2, 0, 3.4], plane: { o: [0, -0.3, 0], n: [0, 1, 0] },
    build() {
      const b = new PW.Builder(11), f = new PW.Builder(12), w = new PW.Builder(13), r = b.rng, inside = (p) => edge(p[0], p[2]) > 0, in2 = (p) => edge(p[0], p[2]) > 0.05;
      // ---- sand
      const dry = C('#E9D2A6'), warm = C('#E2BE8C'), pale = C('#F1E0BF'), low = C('#D3BC98'), silt = C('#BDB3A6');
      const sand = (p) => { const [x, , z] = p, s = z + 0.16 * x, k = fbm(x * 0.4, z * 0.7, 5, 3); let c = V.mix(V.mix(dry, warm, clamp(0.5 + k * 1.6)), pale, smooth(0.1, 0.5, noise(x * 0.8 + 4, z * 1.6)) * 0.6); c = V.mix(c, low, smooth(3.2, 1.6, s) * 0.8); c = V.mix(c, silt, clamp(smooth(0, -6, s) * 0.6 + smooth(0.1, 0.5, noise(x * 0.6, z * 1.1, 9)) * 0.4)); const P = poolD(x, z); return V.mix(c, C('#6E7A6A'), smooth(1.12, 0.85, P) * 0.75); };
      const g = G.ground(-12, 12, -9, 9.4, 200, 160, ground), flow = (p) => [1, 0, -0.16 + 0.35 * noise(p[0] * 0.35, p[2] * 0.35, 6)];
      b.paint(g, { col: sand, mat: 1, underKeep: in2, keep: inside, density: 190, len: 0.5, wid: 0.115, dir: flow, q: (p) => [p[1], 0, 0, 0], jitter: 0.12, v: 0.045 });
      b.cover(g, { col: sand, mat: 1, keep: (p) => edge(p[0], p[2]) > -0.012 && edge(p[0], p[2]) < 0.1, density: 60, len: 1.0, wid: 0.24, dir: flow, q: (p) => [p[1], 0, 0, 0], jitter: 0.1 });
      // ---- the road: worn setts, no two alike, with weed in the joints
      const stoneC = ['#D6CCBB', '#C9BFB1', '#E2D6C0', '#BDB4AE', '#D3C1A8', '#C4C1B6'].map(C), weed = C('#5E7440'), weed2 = C('#7E8B45');
      for (let u = 0.32, row = 0; u < 0.985; u += 0.0225, row++) {
        const p = road(u), q = road(u + 0.01), t = V.norm([q[0] - p[0], 0, q[1] - p[1]]), side = [-t[2], 0, t[0]], n = row % 2 ? 5 : 4;
        for (let i = 0; i < n; i++) {
          const o = ((i + 0.5) / n - 0.5) * 1.42 + r.gauss() * 0.02, x = p[0] + side[0] * o + t[0] * r.gauss() * 0.02, z = p[1] + side[2] * o + t[2] * r.gauss() * 0.02; if (r() < 0.02 || r() < 1.1 - row * 0.3 || (Math.abs(o) > 0.42 && r() < 0.2)) continue;
          const c = V.mix(r.pick(stoneC), weed, Math.abs(o) > 0.35 ? r() * 0.45 : r() * 0.08), s = G.place(G.box((n === 4 ? 0.315 : 0.25) + r.gauss() * 0.02, 0.12, 0.2, 1), [x, ground(x, z) + 0.03 + r.gauss() * 0.012, z], Math.atan2(side[2], side[0]) * -1 + r.gauss() * 0.1);
          b.paint(s, { col: (p, n) => V.mul(c, n[1] > 0.5 ? 1.06 : 0.7), underK: 0.62, mat: 5, density: 190, len: 0.2, wid: 0.095, dir: () => side, q: (p) => [p[1], 0, 0, 0], brush: [0, 1, 3], v: 0.05 });
        }
        for (const sd of [-1, 1]) if (r() < 0.42) { const x = p[0] + side[0] * 0.7 * sd + r.gauss() * 0.1, z = p[1] + side[2] * 0.7 * sd + r.gauss() * 0.06; for (let k = 0; k < 9; k++) b.stroke({ p: [x + r.gauss() * 0.13, ground(x, z) + 0.05, z + r.gauss() * 0.08], n: V.norm([r.gauss() * 0.4, 1, r.gauss() * 0.4]), t: V.norm([r.gauss(), 0.1, r.gauss()]), c: b.vary(r() < 0.6 ? weed : weed2, 0.12), len: r.range(0.12, 0.3), wid: 0.05, mat: 5, q: [ground(x, z)], brush: 0, bias: 0.06, curve: 0.3 }); }
      }
      // ---- rocks: layered, flat faced
      const slate = C('#A9A3AC'), ochre = C('#CDB497'), rust = C('#BE8C69');
      const rock = (x, z, rx, ry, rz, yaw, lift = 0, tone = 0) => {
        const y = Math.min(ground(x, z), bed(x, z) + 0.5) + lift, g = G.facet(G.place(G.rock(r, [rx, ry, rz], 10, 13), [x, y, z], yaw)), a = r() * 9;
        b.paint(g, { mat: 5, q: (p) => [p[1], 0, 0, 0], density: 85, len: 0.4, wid: 0.13, jitter: 0.12, v: 0.05, brush: [0, 1, 2], dir: (p, n) => (n[1] > 0.75 ? [1, 0, 0.2] : [n[2], 0.12, -n[0]]), underK: 0.72,
          col: (p, n) => { const bnd = noise(p[1] * 6 + noise(p[0], p[2]) * 1.2 + a, 2.2); let c = V.mix(slate, ochre, clamp(0.55 + tone + bnd * 0.8)); c = V.mix(c, rust, smooth(0.35, 0.7, noise(p[0] * 1.4, p[1] * 3, p[2] * 1.4 + a)) * 0.6); if (bnd < -0.42) c = V.mul(c, 0.72); c = V.mix(c, C('#7C8059'), smooth(0.22, -0.25, p[1]) * 0.7); return n[1] > 0.7 ? V.mix(c, C('#D2C4AC'), 0.45 * smooth(0, 0.4, p[1])) : c; } });
      };
      rock(4.3, -3.6, 2.35, 1.15, 1.35, 0.2, 0.15, 0.1); rock(3.0, -3.1, 1.2, 0.75, 0.8, -0.4, 0.05); rock(5.9, -3.3, 1.35, 0.85, 0.95, 0.5, 0.05); rock(5.2, -4.5, 1.5, 1.05, 0.9, 1.1, 0.2); rock(3.9, -2.45, 0.75, 0.5, 0.5, 0.9); rock(6.9, -2.6, 0.5, 0.36, 0.4, 0.2);
      rock(-8.0, -2.7, 1.25, 1.0, 0.9, 0.3, 0, -0.1); rock(-7.0, -3.5, 1.4, 1.35, 0.95, 1.2, 0.1); rock(-6.9, -2.2, 0.6, 0.42, 0.45, 2); rock(-8.7, -1.6, 0.55, 0.4, 0.5, 0.7);
      rock(7.6, 2.4, 0.85, 0.62, 0.65, 0.3); rock(8.5, 1.8, 0.7, 0.75, 0.6, 1.4); rock(6.8, 3.0, 0.42, 0.3, 0.35, 2.2);
      for (let i = 0; i < 20; i++) { const x = r.range(-9, 9), z = r.range(-5, 3.4); if (edge(x, z) < 0.12 || nearRoad(x, z)[0] < 1) continue; const s = r.range(0.08, 0.24); rock(x, z, s * 1.3, s, s, r() * 6); }
      // ---- turf and chapel on the rock
      const top = (x, z) => 1.18 + 0.2 * fbm(x * 0.8, z * 0.8, 1, 2) - 0.32 * (((x - 4.3) / 1.6) ** 2 + ((z + 3.7) / 1.0) ** 2), gl = C('#8FA05A'), gd = C('#6B8552'), inT = (p) => ((p[0] - 4.3) / 1.85) ** 2 + ((p[2] + 3.75) / 1.1) ** 2 < 1 + 0.25 * noise(p[0] * 2, p[2] * 2);
      const turf = G.ground(2.2, 6.4, -5, -2.4, 40, 26, top); b.paint(turf, { col: (p) => V.mix(gd, gl, clamp(0.5 + noise(p[0] * 1.5, p[2] * 2))), keep: inT, underKeep: inT, density: 170, len: 0.26, wid: 0.09, dir: () => [1, 0.2, 0.3], jitter: 0.5 });
      for (let i = 0; i < 26; i++) { const a = r() * 6.28, x = 4.3 + Math.cos(a) * 1.55, z = -3.75 + Math.sin(a) * 0.95; kit.grass(f, { p: [x, top(x, z), z], n: 16, spread: 0.25, h: 0.34, wid: 0.045, col: [gl, gd, C('#B3AE68')], mat: 6 }); }
      const wall = C('#F3ECDD'), roof = ['#7C7F92', '#8B8A9A', '#6F7488', '#9A9098'].map(C), cx = 4.35, cz = -3.85, cy = 1.12, yaw = -0.42, SC = 1.26;
      const put = (g, x, y, z) => G.place(G.map(g, (p) => [p[0] + x, p[1] + y, p[2] + z]), [cx, cy, cz], yaw, SC), al = (v) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
      const plain = (g, col, o = {}) => b.paint(g, { col: typeof col === 'function' ? col : () => col, density: 170, len: 0.26, wid: 0.085, brush: [0, 1], jitter: 0.06, v: 0.025, h: 0.012, dir: (p, n) => (Math.abs(n[1]) > 0.8 ? al([1, 0, 0]) : [0, 1, 0]), ...o });
      const lime = (p) => V.mix(V.mix(wall, C('#E2D3BB'), smooth(0.05, 0.6, noise(p[0] * 3, p[1] * 4, p[2] * 3)) * 0.7), C('#B9B08F'), smooth(1.4, 1.1, p[1]) * 0.6);
      plain(put(G.box(1.5, 0.95, 0.92, 4), 0, 0.42, 0), lime); // nave
      const gable = (x) => ({ P: [x, 0.88, 0.47, x, 0.88, -0.47, x, 1.42, 0], I: [0, 1, 2] }); for (const x of [0.75, -0.75]) { const g = gable(x); if (x < 0) g.I = [0, 2, 1]; plain(put(G.normals(g), 0, 0, 0), lime); }
      for (const s of [-1, 1]) { // roof, slate by slate
        const sh = G.sheet(8, 6, (u, v) => [(u - 0.5) * 1.72, 1.47 - v * 0.68 + 0.012 * noise(u * 5, v * 5), s * v * 0.585]); if (s < 0) for (let i = 0; i < sh.I.length; i += 3) [sh.I[i], sh.I[i + 1]] = [sh.I[i + 1], sh.I[i]]; G.normals(sh); if (sh.N[1] < 0) for (let i = 0; i < sh.N.length; i++) sh.N[i] *= -1;
        const pr = put(sh, 0, 0, 0); b.under(pr, { col: C('#5F6275') }); for (let v = 0; v < 9; v++) for (let u = 0; u < 15; u++) { const L = [((u + 0.5 + (v % 2) * 0.5) / 15.5 - 0.5) * 1.74, 1.475 - (v + 0.5) / 9 * 0.7, s * (v + 0.5) / 9 * 0.6], p = V.add(al(V.mul(L, SC)), [cx, cy, cz]), n = al(V.norm([0, 0.585, s * 0.68])); b.stroke({ p, n, t: al(V.norm([0, -0.7, s * 0.585])), c: b.vary(r.pick(roof), 0.07), len: 0.155, wid: 0.14, brush: 1, bias: 0.03 }); }
      }
      plain(put(G.box(0.34, 0.62, 0.34, 2), -0.62, 1.42, 0), lime); // bell gable
      plain(put(G.map(G.box(0.44, 0.24, 0.44, 3), (p) => { const k = p[1] > 0 ? 0.08 : 1; return [p[0] * k, p[1], p[2] * k]; }), -0.62, 1.84, 0), () => roof[0], { density: 260, len: 0.16 });
      const slab = (x, y, z, wd, h, c, n = [0, 0, 1], cnt = 14) => { for (let i = 0; i < cnt; i++) { const o = [n[2] ? (r() - 0.5) * wd * 0.6 : 0, (r() - 0.5) * h * 0.25, n[0] ? (r() - 0.5) * wd * 0.6 : 0]; b.stroke({ p: V.add(al(V.mul([x + o[0], y + o[1], z + o[2]], SC)), [cx, cy, cz]), n: al(n), t: [0, 1, 0], c: b.vary(c, 0.06), len: SC * h * r.range(0.72, 0.95), wid: SC * wd * 0.42, brush: 1, bias: 0.06, curve: 0 }); } };
      slab(0.36, 0.24, 0.475, 0.25, 0.52, C('#3E6C86'), [0, 0, 1], 18); slab(-0.12, 0.5, 0.475, 0.13, 0.27, C('#49536A')); slab(-0.42, 0.5, 0.475, 0.13, 0.27, C('#49536A')); slab(-0.62, 1.47, 0.185, 0.15, 0.27, C('#4A5166')); slab(0.77, 0.62, 0, 0.17, 0.3, C('#49536A'), [1, 0, 0]);
      for (let i = 0; i < 10; i++) { const u = i / 9, p = [mix(3.25, 4.72, u), 0, mix(-2.05, -3.22, u)]; p[1] = mix(0.12, 1.0, Math.pow(u, 0.8)); b.paint(G.place(G.box(0.46, 0.13, 0.24, 1), p, 0.3 + r.gauss() * 0.06), { col: () => C('#CFC2AB'), density: 260, len: 0.24, wid: 0.075, dir: () => [1, 0, -0.3], underK: 0.7, brush: [0, 1] }); }
      { // one wind-leaned pine
        const tr = [[5.75, 0.95, -3.95], [5.85, 1.5, -4.0], [6.1, 2.0, -4.02], [6.5, 2.45, -4.05]]; b.paint(G.tube(tr, (v) => 0.1 - 0.05 * v, 7), { col: () => C('#8A6A56'), density: 260, len: 0.22, wid: 0.06, dir: () => [0.3, 1, 0] });
        kit.foliage(f, [[[6.75, 2.62, -4.05], [0.75, 0.3, 0.5]], [[6.15, 2.45, -3.85], [0.5, 0.22, 0.4]], [[7.2, 2.5, -4.1], [0.45, 0.2, 0.35]]], { deep: C('#38513F'), col: [C('#4C6B4A'), C('#7C9459')], len: 0.2, wid: 0.06, density: 260, brush: [5, 6, 0], mat: 6, q: [0.7, 0.3, 0, 0] });
      }
      // ---- shore plants, pebbles, driftwood
      const tuft = (x, z, n, s, h) => kit.grass(f, { p: [x, 0, z], n, spread: s, h, wid: 0.065, ground, keep: (a, c) => edge(a, c) > 0.02, col: [C('#A9AC66'), C('#7F9458'), C('#C9BC7C'), C('#8AA05F'), C('#D3C48C')], mat: 6, lean: [0.35, 0] });
      tuft(-7.4, 4.4, 190, 1.0, 1.0); tuft(-6.2, 5.3, 230, 1.1, 1.05); tuft(-8.3, 3.4, 90, 0.6, 0.8); tuft(-4.7, 6.2, 130, 0.8, 0.85); tuft(1.9, 6.7, 150, 0.9, 0.8); tuft(3.4, 6.5, 200, 1.0, 0.95); tuft(5.2, 5.6, 90, 0.7, 0.7); tuft(-5.1, 4.4, 34, 0.35, 0.5); tuft(6.6, 4.9, 40, 0.5, 0.6); tuft(0.3, 7.1, 60, 0.5, 0.6);
      for (const [x, z, n] of [[-5.9, 4.25, 30], [-7.1, 3.35, 16], [4.4, 5.75, 26], [2.5, 6.05, 12]]) for (let i = 0; i < n; i++) { const a = x + r.gauss() * 0.4, c = z + r.gauss() * 0.24, y = ground(a, c); f.stroke({ p: [a, y, c], t: V.norm([r.gauss() * 0.2, 1, 0]), n: [1, 0, 0], c: C('#74895A'), len: 0.2, wid: 0.03, brush: 5, face: 2, mat: 6, q: [0.2, r()] }); for (let k = 0; k < 4; k++) b.stroke({ p: [a + r.gauss() * 0.035, y + 0.21 + r.gauss() * 0.03, c + 0.02], n: [0, 0.6, 0.8], t: [1, 0, 0], c: b.vary(r.pick([C('#D98CA6'), C('#E7A9BC'), C('#C9738F')]), 0.05), len: 0.095, wid: 0.075, brush: 4, bias: 0.1, mat: 6, q: [0.2, 0.5] }); }
      for (let i = 0; i < 230; i++) { const x = r.range(-9.5, 9.5), z = 3.6 - 0.16 * x + Math.abs(r.gauss()) * 1.7 * (r() < 0.5 ? 1 : 0.35); if (edge(x, z) < 0.05 || nearRoad(x, z)[0] < 0.8) continue; const s = r.range(0.03, 0.085); b.stroke({ p: [x, ground(x, z) + s * 0.5, z], n: [0.1, 0.9, 0.35], t: [1, 0, r.gauss() * 0.3], c: b.vary(r.pick(stoneC), 0.1), len: s * 2.6, wid: s * 1.9, brush: 3, mat: 5, q: [ground(x, z)], bias: 0.04 }); b.stroke({ p: [x + s * 1.1, ground(x, z) + 0.01, z + s * 0.5], c: C('#A08F86'), t: [1, 0, 0.35], len: s * 3, wid: s * 1.1, brush: 3, mat: 5, q: [ground(x, z)], bias: 0.02 }); }
      { const y = ground(6.0, 4.05) + 0.1; b.paint(G.tube([[4.7, y, 4.35], [5.3, y + 0.06, 4.2], [6.0, y + 0.03, 4.1], [6.9, y + 0.16, 3.75]], (v) => 0.12 - 0.06 * v, 8), { col: (p, n) => V.mix(C('#B7A48E'), C('#DCCDB4'), clamp(n[1])), density: 230, len: 0.4, wid: 0.05, dir: () => [1, 0, -0.25], jitter: 0.05 }); b.paint(G.tube([[5.7, y, 4.1], [5.85, y + 0.3, 3.95], [6.1, y + 0.45, 3.85]], (v) => 0.05 - 0.03 * v, 6), { col: () => C('#CDBCA2'), density: 260, len: 0.2, wid: 0.04, dir: () => [0.3, 1, 0] }); }
      // ---- sea stars and shells by the pools
      for (let i = 0; i < 17; i++) { const P = POOLS[i % POOLS.length], a = r() * 6.28, k = r.range(1.0, 1.35), x = P[0] + Math.cos(a) * P[2] * k, z = P[1] + Math.sin(a) * P[3] * k, y = ground(x, z) + 0.03, s = r.range(0.1, 0.19), c = r.pick([C('#D9764E'), C('#C9604F'), C('#E0986A')]), o = r() * 6; if (nearRoad(x, z)[0] < 0.75) continue; for (let j = 0; j < 5; j++) { const q = o + (j * 6.283) / 5, d = [Math.cos(q), 0.05, Math.sin(q)]; b.stroke({ p: [x + d[0] * s * 0.5, y, z + d[2] * s * 0.5], n: [0, 1, 0], t: d, c: b.vary(c, 0.05), len: s * 1.25, wid: s * 0.5, brush: 6, mat: 5, q: [y], bias: 0.07 }); } }
      for (let i = 0; i < 46; i++) { const x = r.range(-8, 8), z = r.range(-4, 2.4); if (nearRoad(x, z)[0] < 0.85 || poolD(x, z) < 1 || edge(x, z) < 0.1) continue; const y = ground(x, z) + 0.02; for (let k = 0; k < 5; k++) b.stroke({ p: [x + r.gauss() * 0.13, y, z + r.gauss() * 0.07], t: V.norm([r.gauss(), 0, r.gauss() * 0.6]), c: b.vary(r.pick([weed, weed2, C('#7A5B3C'), C('#8E6B42')]), 0.1), len: r.range(0.1, 0.34), wid: 0.045, mat: 5, q: [y], brush: 0, curve: 0.5, bias: 0.05 }); }
      // ---- the boat, built from its frames
      const sec = (u, v) => { const k = u * 2 - 1, half = 0.47 * Math.pow(1 - Math.pow(Math.abs(k), 2.6), 0.62) * (k < 0 ? 1 : 1), keel = 0.1 * k * k * k * k, rim = 0.6 + 0.2 * k * k, a = (v - 0.5) * 2; const s = Math.sign(a) * Math.pow(Math.abs(a), 0.55); return [k * 1.3, keel + (rim - keel) * Math.pow(Math.abs(a), 1.7), s * half]; };
      const hull = G.sheet(26, 18, (u, v) => sec(u, 1 - v)), inner = G.sheet(26, 18, (u, v) => { const p = sec(u, v); return [p[0] * 0.95, p[1] * 0.93 + 0.045, p[2] * 0.9]; }), bq = { mat: 3 }, teal = C('#3F7F86'), cream = C('#F0E6CF');
      G.out(hull, [0, 0.7, 0]); G.out(inner, [0, 3, 0]); for (let i = 0; i < inner.N.length; i++) inner.N[i] *= 1; b.paint(hull, { ...bq, density: 260, len: 0.42, wid: 0.065, jitter: 0.04, dir: () => [1, 0, 0], col: (p) => { const k = p[1] / (0.6 + 0.2 * (p[0] / 1.3) ** 2); return k > 0.8 ? cream : k > 0.72 ? C('#2F5C66') : k < 0.28 ? C('#9A5A48') : V.mix(teal, C('#5C9A9A'), 0.4 * noise(p[0] * 3, p[1] * 9)+0.2); }, underK: 0.75 });
      b.paint(inner, { ...bq, density: 230, len: 0.36, wid: 0.06, jitter: 0.05, dir: () => [1, 0, 0], col: (p) => V.mix(C('#B58B62'), C('#D6B083'), clamp(0.5 + noise(p[0] * 2, p[2] * 8))), underK: 0.6 });
      for (const x of [-0.55, 0.05, 0.66]) b.paint(G.place(G.box(0.2, 0.04, 0.84 - 0.3 * x * x, 1), [x, 0.47, 0]), { ...bq, density: 420, len: 0.4, wid: 0.06, dir: () => [0, 0, 1], jitter: 0.03, col: () => C('#E1C093'), underK: 0.65 });
      for (const s of [-1, 1]) b.paint(G.tube([...Array(15)].map((_, i) => { const p = sec(0.02 + i / 14 * 0.96, s > 0 ? 1 : 0); return [p[0], p[1] + 0.01, p[2]]; }), 0.032, 6), { ...bq, density: 420, len: 0.2, wid: 0.036, curve: 0.02, dir: () => [1, 0, 0], jitter: 0.03, col: () => C('#F4EAD3') });
      b.paint(G.place(G.ball(8, [0.15, 0.17, 0.15]), [-0.92, 0.62, 0.02]), { ...bq, density: 500, len: 0.15, wid: 0.06, col: (p) => (Math.abs(p[1] - 0.64) < 0.045 ? cream : C('#CF5744')), dir: () => [1, 0, 0] });
      for (const s of [-0.13, 0.16]) b.paint(G.tube([[-0.8, 0.54, s], [0.2, 0.54, s * 0.8], [1.05, 0.62, s * 0.4]], 0.022, 5), { ...bq, density: 500, len: 0.35, wid: 0.035, dir: () => [1, 0, 0], jitter: 0.02, col: () => C('#E9D3A8') });
      // ---- pools that stay behind, then the sea itself
      const pool = G.ground(-7, 7, -3, 4, 150, 90, (x, z) => Math.max(-1.5, bed(x, z) - 0.045)), inP = (p) => poolD(p[0], p[2]) < 0.98;
      w.under(pool, { col: C('#6F98A6'), mat: 4, q: (p) => [p[1], poolD(p[0], p[2])], keep: inP }); w.cover(pool, { col: () => C('#86AEBB'), mat: 4, keep: inP, density: 210, len: 0.42, wid: 0.075, dir: () => [1, 0, 0], jitter: 0.06, q: (p) => [p[1], poolD(p[0], p[2])], v: 0.03 });
      const sea = G.ground(-11.5, 11.5, -8.5, 5.6, 190, 130, () => 0), qs = (p) => [ground(p[0], p[2]), bed(p[0], p[2]), 0, 0], blue = C('#5C98A8');
      w.under(sea, { col: blue, mat: 2, q: qs, keep: in2 }); w.cover(sea, { col: () => blue, mat: 2, q: qs, keep: inside, density: 330, len: 0.5, wid: 0.095, dir: (p) => [1, 0, -0.12 + 0.2 * noise(p[0] * 0.4, p[2] * 0.6)], jitter: 0.07, v: 0.035, h: 0.012 });
      w.cover(sea, { col: () => blue, mat: 2, q: qs, keep: (p) => edge(p[0], p[2]) > -0.012 && edge(p[0], p[2]) < 0.09, density: 90, len: 1.0, wid: 0.2, dir: () => [1, 0, -0.1], jitter: 0.08 });
      return [{ b }, { b: f, castStrokes: true }, { b: w, castMesh: false }];
    },
    glsl: `
uniform sampler2D uTide;uniform vec4 uBoat,uBoatR;
vec4 tide(vec2 p){return texture(uTide,(p+vec2(12.5,9.5))/vec2(25.,19.));}
float swell(vec2 p){return .035*sin(p.y*1.5+p.x*.35+turn(4.))+.022*sin(p.x*1.9-p.y*1.1-turn(5.))+.012*sin(p.x*3.7+p.y*2.9+turn(9.));}
float seaY(vec2 p){return tide(p).r+swell(p)*.8;}
void world(inout St s){
  if(is(s.mat,2.)){
    float y=seaY(s.p.xz),d=y-s.q.x;s.vis=smoothstep(-.01,.05,d);s.p.y=max(y,s.q.x-.03);
    vec2 e=vec2(.25,0);s.n=normalize(vec3(swell(s.p.xz-e)-swell(s.p.xz+e),.5,swell(s.p.xz-e.yx)-swell(s.p.xz+e.yx)));s.q.z=d;if(s.under>.5)s.p.y-=.02;
  }else if(is(s.mat,3.)){
    vec3 p=s.p;p=rot(p,vec3(1,0,0),uBoatR.x);p=rot(p,vec3(0,0,1),uBoatR.y);p=rot(p,vec3(0,1,0),uBoatR.z);
    s.n=rot(rot(rot(s.n,vec3(1,0,0),uBoatR.x),vec3(0,0,1),uBoatR.y),vec3(0,1,0),uBoatR.z);s.t=rot(rot(rot(s.t,vec3(1,0,0),uBoatR.x),vec3(0,0,1),uBoatR.y),vec3(0,1,0),uBoatR.z);
    s.p=p+uBoat.xyz;
  }else if(is(s.mat,4.)){float y=tide(s.p.xz).r;s.vis=smoothstep(.02,-.06,y-s.q.x);s.vis*=smoothstep(1.,.9,s.q.y);}
  else if(is(s.mat,6.)){float w=(sin(turn(5.)+s.p.x*.9+s.q.y*2.)+.5*sin(turn(11.)+s.p.z*2.+s.q.y*6.))*.06;s.t=normalize(s.t+vec3(w,0,w*.4));if(s.q.w<.5&&s.len<.0)s.p.x+=w;}
}
//#FINISH
void finish(inout St s,float lit,float sky){
  vec4 T=tide(s.p.xz);
  if(is(s.mat,1.)||is(s.mat,5.)){
    float wet=smoothstep(.05,-.06,s.q.x-T.g);vec3 c=s.c*mix(vec3(1),is(s.mat,1.)?vec3(.84,.82,.85):vec3(.88,.89,.92),wet);
    if(is(s.mat,1.)){float sh=smoothstep(.42,.72,vn(vec2(s.p.x*.42,s.p.z*1.7)+3.)*.8+.2*vn(vec2(s.p.x*1.3,s.p.z*5.)));c=mix(c,mix(vec3(.60,.68,.82),vec3(.86,.89,.91),lit),wet*sh*.62);}
    s.c=c;
  }
  if(is(s.mat,2.)){
    float d=s.q.z;vec2 p=s.p.xz;float n=vn(p*vec2(.55,1.7)+vec2(sin(turn(1.)),cos(turn(1.)))*.7),m=vn(p*vec2(1.7,5.)+vec2(cos(turn(2.)),sin(turn(2.)))*.6);
    vec3 shoal=vec3(.63,.80,.76),mid=vec3(.33,.62,.67),deep=vec3(.17,.40,.53);
    vec3 c=mix(shoal,mid,smoothstep(.05,.42,d+(n-.5)*.16));c=mix(c,deep,smoothstep(.38,1.05,d+(n-.5)*.35));
    c=mix(c,vec3(.63,.79,.86),smoothstep(.55,.82,m+n*.25)*.42*smoothstep(.1,.5,d));c*=mix(vec3(.66,.72,.86),vec3(1.05,1.03,.98),lit);c*=.94+.1*s.seed;
    float line=sin((d*17.)-turn(6.)+n*4.+p.x*.4);float foam=smoothstep(.10,.02,d+(m-.5)*.07)+smoothstep(.82,1.,line)*smoothstep(.34,.12,d)*smoothstep(.35,.6,n)*.8;
    foam+=smoothstep(.25,.9,T.b)*smoothstep(.45,.62,m)*.8;
    s.c=mix(c,mix(vec3(.74,.82,.93),vec3(.985,.975,.95),lit),clamp(foam,0.,1.)*.92);
  }
  if(is(s.mat,4.)){float n=vn(s.p.xz*vec2(1.2,4.)+vec2(sin(turn(1.)),cos(turn(1.)))*.4),e=smoothstep(.95,.35,s.q.y);
    s.c=mix(vec3(.55,.66,.62),mix(vec3(.30,.50,.58),vec3(.72,.86,.92),smoothstep(.35,.65,n)),e)*mix(vec3(.62,.70,.86),vec3(1.04,1.02,.97),lit);}
}`,
    audio: {
      layers: [
        { noise: 'brown', type: 'lowpass', f: 520, g: (s, t) => (0.1 + 0.24 * s.sea) * (0.72 + 0.28 * Math.sin((t / 18) * 6.28318 * 4)), fr: (s) => 260 + 480 * s.sea },
        { noise: 'pink', type: 'bandpass', f: 1500, q: 0.4, g: (s, t) => 0.035 + 0.08 * s.sea * Math.pow(0.5 + 0.5 * Math.sin((t / 18) * 6.28318 * 4 - 1), 3) },
        { noise: 'white', type: 'highpass', f: 2600, g: (s) => 0.075 * s.rush, fr: (s) => 3600 - 1400 * s.rush }, { noise: 'pink', type: 'lowpass', f: 420, pan: 0.3, g: (s) => 0.07 * s.air }],
      calls: [[1.0, 'gull', () => 0.6, -0.5], [6.4, 'drip', (s) => s.open, 0.3], [7.3, 'drip', (s) => s.open * 0.7, -0.3], [8.1, 'gull', (s) => s.open * 0.5, 0.6], [8.6, 'drip', (s) => s.open, 0.1], [9.2, 'drip', (s) => s.open * 0.8, -0.4], [9.9, 'drip', (s) => s.open * 0.9, 0.4], [15.6, 'gull', () => 0.7, -0.2]],
    },
    hand: PW.path([[0, [1.4, -0.1, 3.6], 0], [1.3, [1.4, -0.1, 3.5], 0], [1.9, [1.3, -0.1, 3.3], 1], [3.2, [0.8, -0.3, 1.2], 1], [4.9, [-0.6, -0.4, -2.6], 1], [6.3, [-1.6, -0.4, -4.9], 1], [9.6, [-1.7, -0.4, -5.0], 1], [10.3, [-1.7, -0.4, -5.0], 0], [18, [-1.7, -0.4, -5.0], 0]]),
    sim() {
      const n = GW * GH, d = new Float32Array(n * 4), f = new Float32Array(n), vel = new Float32Array(n), pull = { x: 0, v: 0 }, boat = { y: 0, roll: { x: 0, v: 0 }, yy: { x: 0, v: 0 } }; let held = null, tm = 0, rush = 0, was = 0, mean = 0;
      const gb = ground(BOAT[0], BOAT[2]); for (let i = 0; i < n; i++) d[i * 4 + 1] = 0.05;
      return {
        step(dt, h, t) {
          tm = t; const down = h.down ?? h.a > 0.5; if (down && held === null) held = Math.max(h.p[2], 1.5) ; if (!down) held = null;
          const target = down ? clamp((held - h.p[2]) / 6.6) : 0; PW.follow(pull, target, down ? 4.5 : 0.95, dt); let sum = 0;
          for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
            const k = j * GW + i, x = ((i + 0.5) / GW) * W - W / 2, z = ((j + 0.5) / GH) * H - H / 2, r2 = ((x - h.p[0]) / 3.4) ** 2 + ((z - h.p[2]) / 2.6) ** 2, near = down ? Math.exp(-r2) : 0;
            const back = (x - h.p[0]) * 0.03, goal = pull.x * (1.16 + 0.05 * Math.sin(x * 0.4)) + near * 0.16 * Math.min(1, pull.x * 5 + 0.25) + (down ? -Math.abs(back) * pull.x * (1 - pull.x) * 2.2 : 0);
            vel[k] += ((goal - f[k]) * 26 - vel[k] * 10) * dt; f[k] += vel[k] * dt; const y = 0.02 - 1.0 * f[k]; d[k * 4] = y; d[k * 4 + 1] = Math.max(y + 0.05, d[k * 4 + 1] - dt * 0.012); d[k * 4 + 2] = clamp(Math.abs(vel[k]) * 0.9); d[k * 4 + 3] = near; sum += f[k];
          }
          sum /= n; rush += (Math.abs(sum - mean) / dt - rush) * 0.08; mean = sum; was = sum;
          const bi = Math.round(((BOAT[2] + H / 2) / H) * GH) * GW + Math.round(((BOAT[0] + W / 2) / W) * GW), lv = d[bi * 4], fl = lv - 0.1, aground = fl < gb + 0.02;
          PW.follow(boat.yy, Math.max(fl, gb + 0.02), 9, dt); PW.follow(boat.roll, aground ? -0.36 : 0, aground ? 3.2 : 5, dt);
        },
        state() {
          const w = (k, p = 0) => Math.sin((6.28318 * k * tm) / 18 + p), fr = clamp(1 + boat.roll.x / 0.12);
          return { textures: { uTide: { w: GW, h: GH, data: d } }, uniforms: { uBoat: [BOAT[0], boat.yy.x + 0.025 * w(4, 0.5) * fr, BOAT[2], 0], uBoatR: [boat.roll.x + 0.05 * w(5) * fr, 0.03 * w(4, 1) * fr, 0.5 + 0.05 * w(1) * fr, 0] } };
        },
        sound: () => ({ sea: clamp(1 - mean * 0.75), rush: clamp(rush * 3.2), air: 0.35 + mean * 0.4, open: clamp(mean) }),
      };
    },
  };
})();
