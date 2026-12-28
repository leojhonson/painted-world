# Painted World

**A skill for AI coding agents.** It teaches an agent to make small living places out of 3D brushstrokes, open them with one hand gesture, and deliver a seamless film and a playable page. Everything is drawn in code with WebGL2.

<table>
<tr><td><img src="examples/tide/reveal.jpg" alt="A cobbled road crosses the sand to a small chapel"></td><td><img src="examples/koi/reveal.jpg" alt="Koi swim in dark water between red maple leaves"></td></tr>
<tr><td align="center"><b>The Tide Road</b><br>pull the sea back<br><a href="examples/tide/tide.mp4">film</a> · <a href="https://leojhonson.github.io/painted-world/examples/tide/">play it</a></td><td align="center"><b>The Koi Pond</b><br>sweep the leaves aside<br><a href="examples/koi/koi.mp4">film</a> · <a href="https://leojhonson.github.io/painted-world/examples/koi/">play it</a></td></tr>
<tr><td><img src="examples/mist/reveal.jpg" alt="Flooded rice terraces shine inside a ring of mist"></td><td><img src="examples/ivy/reveal.jpg" alt="A blue door stands open on a sunlit garden"></td></tr>
<tr><td align="center"><b>The Mist Terraces</b><br>roll the mist away<br><a href="examples/mist/mist.mp4">film</a> · <a href="https://leojhonson.github.io/painted-world/examples/mist/">play it</a></td><td align="center"><b>The Ivy Door</b><br>draw the ivy aside<br><a href="examples/ivy/ivy.mp4">film</a> · <a href="https://leojhonson.github.io/painted-world/examples/ivy/">play it</a></td></tr>
</table>

**Play all four in your browser: [leojhonson.github.io/painted-world](https://leojhonson.github.io/painted-world/)**

## Install

**Claude Code.** Clone the repository into your skills folder:

```
git clone https://github.com/leojhonson/painted-world.git ~/.claude/skills/painted-world
cd ~/.claude/skills/painted-world && npm install
```

**Other agents.** Clone it anywhere, run `npm install`, and tell the agent to read `SKILL.md` first.

**No tools at all.** Give any capable model the text in [PROMPT.md](PROMPT.md).

You need Node 20 or newer, Google Chrome and `ffmpeg`. A GPU is strongly recommended.

## Use

Ask in ordinary words:

> Make a painted world: a frozen harbour at first light. I rub the ice, and there is a sunken bell below.

The agent writes the idea in four lines, paints two stills, checks the movement, renders the film, builds the page and tests both.

By hand:

```
node scripts/render.mjs tide --still 0,9     two stills
node scripts/sheet.mjs tide                  the whole loop on one sheet
node scripts/render.mjs tide --seam          exact loop test
node scripts/render.mjs tide --film          the film, with sound
node scripts/check.mjs examples/tide/tide.mp4
node scripts/build.mjs all                   the playable pages
node scripts/test-pages.mjs                  makes the gesture and checks each page
node scripts/serve.mjs                       pages at http://localhost:4173
```

## How it works

```
scene file ──> forms and strokes (once)
hand ──> simulation, 60 steps a second
              │
              ▼
   shadow map ─> one colour per stroke ─> underpainting ─> strokes ─> paper
```

- **A stroke is an object.** It has a place on a 3D form, a direction, a size and one flat colour. It stays where it was painted when the form moves.
- **Light is decided once per stroke,** on the GPU, at its centre. Lit colours are warm, shaded colours are cool.
- **Strokes are cut out, not blended.** Drawing order does not matter, so there is no flicker.
- **The film and the page run the same simulation.** Only the hand is different.
- **Sound is made from noise and a few soft tones,** and follows the simulation.

## What is inside

| | |
|---|---|
| `SKILL.md` | where the agent starts: the steps, the rules, common faults |
| `guides/` | idea, painting, motion and sound, review, scene reference, a small scene to copy |
| `PROMPT.md` | the whole method as one brief, without the engine |
| `engine/` | geometry, stroke builder, renderer, player and sound |
| `scenes/` | the four finished scenes |
| `scripts/` | render, contact sheet, film check, page build, page test |
| `examples/` | films, pages and stills |

## Licence

MIT. See [LICENSE](LICENSE).
