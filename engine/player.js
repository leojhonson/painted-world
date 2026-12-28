// Painted World engine, part 4: time, the hand, the playable page and the film clock.
(function (root) {
  const PW = root.PW, { clamp, smooth } = PW;
  // smooth path through keys [time, [x,y,z], alpha]; no sudden starts or stops
  PW.path = function (keys) {
    return (t) => {
      const n = keys.length; if (t <= keys[0][0]) return { p: keys[0][1], a: keys[0][2] }; if (t >= keys[n - 1][0]) return { p: keys[n - 1][1], a: keys[n - 1][2] };
      let i = 0; while (keys[i + 1][0] < t) i++; const A = keys[i], B = keys[i + 1], P = keys[Math.max(0, i - 1)], Q = keys[Math.min(n - 1, i + 2)], h = B[0] - A[0], u = (t - A[0]) / h, u2 = u * u, u3 = u2 * u;
      const p = A[1].map((a, k) => { const b = B[1][k], ma = i ? ((b - P[1][k]) / (B[0] - P[0])) * h : 0, mb = i + 2 < n ? ((Q[1][k] - a) / (Q[0] - A[0])) * h : 0; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * ma + (-2 * u3 + 3 * u2) * b + (u3 - u2) * mb; });
      return { p, a: A[2] + (B[2] - A[2]) * smooth(0, 1, u) };
    };
  };
  // soft follower with weight: critically damped spring
  PW.follow = (s, target, k, dt) => { const a = k * k * (target - s.x) - 2 * k * s.v; s.v += a * dt; s.x += s.v * dt; return s.x; };

  const STEP = 1 / 60;
  // Film: frame i of a loop. The world is run through one whole loop first, so its state at the seam already matches.
  PW.Film = class {
    constructor(canvas, scene, o) { this.sc = scene; this.p = new PW.Painter(canvas, scene, o); this.n = Math.round(scene.loop * 60); this.i = -this.n; this.sim = scene.sim(); this.log = []; }
    tick() { const t = ((this.i + this.n) % this.n) * STEP, h = this.sc.hand(t); this.sim.step(STEP, h, t); this.t = t; this.h = h; this.i++; }
    seek(frame) { while (this.i <= frame) this.tick(); }
    draw() { this.p.frame({ t: this.t, sim: this.sim, hand: this.h }); }
  };
  // the control curves for the sound of one settled loop
  PW.soundTrack = function (scene) { const s = scene.sim(), n = Math.round(scene.loop * 60), rows = []; for (let i = -n; i < n; i++) { const t = ((i + n) % n) * STEP; s.step(STEP, scene.hand(t), t); if (i >= 0) rows.push(s.sound()); } return rows; };

  PW.play = function (canvas, scene, o = {}) {
    const small = Math.min(innerWidth, innerHeight), dpr = Math.min(devicePixelRatio || 1, 2), size = () => Math.round(clamp(Math.min(innerWidth, innerHeight) * dpr, 360, 1080));
    let painter; const levels = [[1, 2], [0.8, 2], [1, 1], [0.7, 1], [0.45, 1]]; let lv = o.level ?? (matchMedia('(pointer:coarse)').matches ? 2 : 1);
    try { painter = new PW.Painter(canvas, scene, { density: levels[lv][0], ss: levels[lv][1], shadow: 2048 }); painter.resize(size(), size()); } catch (e) { document.body.dataset.error = 'This page needs a browser with WebGL2.'; console.error(e); return; }
    const sim = scene.sim(), hand = { p: scene.start, a: 0, down: false }, want = { p: scene.start.slice(), down: false }; let touched = false, t = 0, last = 0, acc = 0, began = 0, sound = null, slow = 0, warm = 0;
    const move = (e) => { const r = canvas.getBoundingClientRect(); want.p = painter.pick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, scene.plane); };
    canvas.addEventListener('pointerdown', (e) => { move(e); if (hand.a < 0.05) hand.p = want.p.slice(); want.down = true; touched = true; canvas.setPointerCapture(e.pointerId); if (!sound && PW.Sound) sound = new PW.Sound(scene); if (sound) sound.wake(); e.preventDefault(); });
    canvas.addEventListener('pointermove', (e) => { if (want.down) move(e); });
    for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, () => { want.down = false; });
    addEventListener('resize', () => painter.resize(size(), size()));
    PW.live = { get painter() { return painter; }, sim, hand, get level() { return lv; }, scene };
    const loop = (now) => {
      requestAnimationFrame(loop); if (!last) { last = began = now; } const dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt;
      while (acc >= STEP) {
        acc -= STEP; t = (t + STEP) % scene.loop; const k = 1 - Math.exp(-STEP * 14); hand.p = hand.p.map((x, i) => x + (want.p[i] - x) * k); hand.down = want.down; hand.a += ((want.down ? 1 : 0) - hand.a) * (1 - Math.exp(-STEP * 9));
        sim.step(STEP, hand, t); if (sound) sound.step(sim.sound(), t);
      }
      const paint = clamp((now - began) / 2600) * 1.05, hint = touched ? 0 : smooth(2.6, 3.6, (now - began) / 1000) * (0.55 + 0.25 * Math.sin(now / 520));
      painter.frame({ t, paint, sim, hand: touched ? hand : { p: scene.start, a: hint } });
      // stay smooth on modest machines: step quality down, never back up
      if (now - began > 4000 && ++warm > 5) { slow = slow * 0.95 + (dt > 0.03 ? 0.05 : 0); if (slow > 0.55 && lv < levels.length - 1) { lv++; painter.density = levels[lv][0]; painter.ss = levels[lv][1]; painter.resize(size(), size()); slow = 0; warm = -60; } }
    };
    requestAnimationFrame(loop);
  };
})(typeof window !== 'undefined' ? window : globalThis);
