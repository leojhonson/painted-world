# Scene file reference

A scene is one plain script that sets `PW.scene`. It must contain everything itself: no imports, no files, no network. Start from [scene-template.js](scene-template.js), which shows every part in about 100 lines.

Axes: `x` right, `y` up, `z` toward the viewer. A scene is about 20 units wide.

## Fields

| Field | Meaning |
|---|---|
| `title`, `alt` | page title, and one sentence for screen readers. Write both in single quotes, with no apostrophe inside |
| `loop` | length in seconds, 14 to 20 |
| `radius`, `center` | the area covered by the shadow map |
| `cam` | `{ eye, at, fov }`, fixed |
| `sun` | direction **towards** the sun |
| `skyDir` | where open sky is, for soft shade in corners. Default is up. For a wall, point it away from the wall |
| `light` | `{ sun, shade, add, soft, skyR, lit }`, see [painting.md](painting.md) |
| `relief`, `lift` | paint thickness (about 0.2), and how much muted colours are lifted (about 0.12) |
| `plane`, `start` | the plane `{ o, n }` the hand moves on, and where the first hint appears |
| `build()` | returns the groups of strokes and forms |
| `glsl` | `world` and `finish` for the GPU |
| `hand` | the film's hand, made with `PW.path` |
| `sim()` | returns `{ step, state, sound }` |
| `audio` | `{ layers, calls }`, see [motion.md](motion.md) |

## build()

Create a `PW.Builder(seed)` for each group and return `[{ b, castMesh, castStrokes, sky }]`.

- `castMesh` (default true): the forms throw shadows. Turn it off for water, mist or anything see-through.
- `castStrokes` (default false): strokes throw shadows too. Turn it on for grass and leaves.
- `sky` (default true): counts as cover when corners are darkened.

**Builder**

| Call | Use |
|---|---|
| `b.paint(form, opts)` | the normal case: underpainting plus strokes |
| `b.under(form, { col, mat, q, keep })` | underpainting only |
| `b.cover(form, opts)` | strokes only, spread evenly by area |
| `b.stroke({ ... })` | one stroke placed by hand |
| `b.vary(colour, value, warmth)` | the same colour, slightly different |
| `b.rng` | seeded random: `rng()`, `.range(a, b)`, `.gauss()`, `.pick(list)` |

**Options for `paint` and `cover`:** `col(p, n)`, `dir(p, n)`, `density` or `n`, `len`, `wid`, `jitter`, `curve`, `brush` (one or a list), `bias`, `mat`, `q`, `keep(p, n)`, `v`, `h`. For `paint`, `underK` darkens the underpainting and `underKeep` trims it.

**One stroke:** `p` centre, `n` normal, `t` direction, `c` colour, `len`, `wid`, `brush`, `bias` (how far it sits in front), `face`:

- `0` lies in the surface
- `1` turns its width to the viewer, for stems and falling water
- `2` is a rooted blade: `p` is the foot, `t` points up, `n` is the way it leans, `curve` is how much

**Brushes:** 0 broad, 1 flat, 2 worn, 3 round, 4 dab, 5 blade, 6 leaf, 7 dry.

**Forms in `G`:** `ground(x0, x1, z0, z1, nx, nz, height)`, `sheet(nu, nv, fn)`, `box`, `ball`, `rock`, `tube(points, radius)`, then `place`, `map`, `facet`, `join`, `out` (points normals away from a centre).

**Habits in `kit`:** `island` (outline), `grass`, `foliage`, `curve`, `near`.

## glsl

Two functions with the line `//#FINISH` between them. The shadow pass uses only the part above that line.

```glsl
void world(inout St s) { }                       // move it, turn it, wear it away
//#FINISH
void finish(inout St s, float lit, float sky) { } // adjust the lit colour
```

`St` holds `p` position, `n` normal, `t` direction, `c` colour, `len`, `wid`, `vis` (0 gone, 1 full), `dry` (raises bristle gaps), `seed` (0 to 1, fixed for each stroke), `mat` and `q` (your own numbers from the builder), and `under` (1 for underpainting).

- `mat` tells materials apart: `if (is(s.mat, 2.))`. Keep 0 for things that never move.
- For blades, `s.n` is the lean in `world` and a light normal in `finish`.
- Helpers: `turn(k)`, `vn(p)` noise, `fbm(p)`, `hash`, `rot(v, axis, angle)`.
- `finish` receives `s.c` after lighting. To paint water or sky reflections, set `s.c` yourself and use `lit`.
- `#define RELIGHT` plus `float relight(St s, float lit)` lets a part of the scene have its own light.

## sim()

- `step(dt, hand, t)` runs 60 times a second. `hand.p` is the point on the plane, `hand.a` its strength from 0 to 1. On the page `hand.down` is set; in films use `hand.a > 0.5`. Write `const down = hand.down ?? hand.a > 0.5`.
- `state()` returns `{ textures: { uName: { w, h, data, nearest } }, uniforms: { uName: number | array } }`. Data is a `Float32Array` with four numbers per cell. Use `nearest: true` with `texelFetch` for lists of bodies, and leave it out for smooth fields.
- `sound()` returns numbers from 0 to 1. Include `open` (or `clear`), which `test-pages.mjs` reads as the amount of reveal.

Do heavy work once in `build`. Keep `step` under about 4 ms.
