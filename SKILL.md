---
name: painted-world
description: Build a "painted world", a small living place made of real 3D brushstrokes on bare paper that one hand gesture transforms, then returns by itself. Produces approved stills, a seamless 60 fps square film with natural sound, and a single-file playable web page, all drawn in code with WebGL2. Use when someone asks for a painterly, gouache or oil-look 3D scene, a brushstroke diorama, an interactive painting, a reveal-by-gesture animation, or a looping illustrated film without stock or AI-generated images.
---

# Painted World

You are making a small painting that is alive. A viewer sees a quiet place on cream paper. A fingertip makes one gesture, the place opens and shows something nobody expected, and when the hand lets go the place closes again for a natural reason.

This folder holds a working engine, four finished scenes and the checks. Your job is almost always to **write one new scene file**, look hard at what it renders, and improve it. Do not write a new renderer unless the engine truly cannot do what the scene needs.

## Before you start

- Needs Node 20+, Google Chrome and `ffmpeg` on the path. Run `npm install` once in this folder.
- Set `CHROME=/path/to/chrome` if Chrome is somewhere unusual.
- A working GPU makes a film take minutes. Without one, expect it to be far slower, so stay on stills for longer.

## Read what the step needs

| When | File |
|---|---|
| Choosing or sharpening the idea | [guides/idea.md](guides/idea.md) |
| Painting: strokes, light, colour, edge | [guides/painting.md](guides/painting.md) |
| Writing the scene file | [guides/scene-api.md](guides/scene-api.md) and [guides/scene-template.js](guides/scene-template.js) |
| Gesture, reveal, return, loop, sound | [guides/motion.md](guides/motion.md) |
| Judging the work, and fixing what is wrong | [guides/review.md](guides/review.md) |
| Working without this engine | [PROMPT.md](PROMPT.md), a self-contained brief |

The closest finished scene is your best teacher. Read it before you write:

| Scene | Gesture | Technique to learn from it |
|---|---|---|
| `scenes/tide.js` | pull | a level that rises and falls, wet ground, a boat that floats then grounds |
| `scenes/koi.js` | sweep | thousands of free bodies pushed by the hand, swimming animals |
| `scenes/mist.js` | roll | a moving density field with its own hills, growth that follows the light |
| `scenes/ivy.js` | draw aside | hanging strands with weight, a hinged door, a second space behind the first |

## The work, in order

### 1. Fix the idea in four lines

Write these down before any code. If the person gave only part of them, fill in the rest yourself and say what you chose.

- **Place**: where, which season, what time of day
- **Gesture**: one verb for one hand
- **Reveal**: what appears that the first view did not promise
- **Return**: the natural cause that closes it again

Test it: can you say it as one sentence with a surprise in the second half? "Pull the sea back and a road to the chapel appears" passes. "Move the mouse and flowers grow" does not.

### 2. Paint the two stills

Copy `guides/scene-template.js` to `scenes/<name>.js` and build the place. Then render the opening and the full reveal:

```
node scripts/render.mjs <name> --still 0,9
```

**Open both images and look at them.** Go through [guides/review.md](guides/review.md), change the weakest thing, and render again. Expect five to ten rounds. Most of the quality is won here, and nothing later can rescue a weak still.

If the person is there to answer, show them both stills and wait for a yes before going on. If they asked for finished films straight away, or nobody can answer, judge the stills yourself against the review list and continue.

### 3. Check the movement cheaply

```
node scripts/sheet.mjs <name>
```

This makes a contact sheet of the whole loop at small size. Look for anything that whips, pops, speckles, passes through something solid, or arrives all at once. Fix it here and not in the film.

### 4. Render and measure the film

```
node scripts/render.mjs <name> --seam
node scripts/render.mjs <name> --film
node scripts/check.mjs examples/<name>/<name>.mp4
```

`--seam` compares the raw frames on both sides of the join in a few seconds, so run it before the long render. The film is 1080 x 1080 at 60 fps with sound. The check measures format, sudden jumps, black frames and loudness. A line marked `LOOK` means open the film at that time and decide; do not just raise the limit.

### 5. Build and test the page

```
node scripts/build.mjs <name>
node scripts/test-pages.mjs <name>
```

This gives one offline HTML file. The test makes the real gesture with a pointer and confirms that the reveal opens, the world closes, nothing is loaded from the network and no sound starts before the first touch.

### 6. Hand over

Give the person the film, the page and both stills. Say in one sentence what the gesture reveals. Report check results as they are, including anything you left unsolved.

## Rules that hold in every scene

1. **Strokes are objects.** Each has a place on a 3D form, a direction, a size and one flat colour. Never paint a finished picture over with a filter.
2. **One colour per stroke,** decided at its centre. The engine does this. Do not add gradients in a stroke.
3. **Two colour families.** Lit things are warm and clean, shaded things are cool and coloured. Never black, never plain grey.
4. **The paper is empty.** No sky, no backdrop, no frame, no vignette. The island ends in brush ends.
5. **One hero, one gesture, one surprise.** When it feels crowded, remove something.
6. **Material answers, not interface.** Things open because they were pushed, pulled or drained, with their own weight. No fades standing in for physics.
7. **The loop is exact.** All idle motion uses `turn(k)` with whole numbers, and the simulation must come to rest before the loop ends.
8. **Everything is made in code.** No stock images, generated pictures or downloaded models.
9. **You have to look.** Never call a scene finished from its code. Open the images.

## If something breaks

- *Forms are smooth and strokes are missing:* a WebGL error stopped the stroke pass. The console output of `render.mjs` shows it.
- *A form is fully in shade:* its normals point inward. Wrap it in `G.out(form, centre)`.
- *Something small never shows:* it sits under a stroke layer. Raise its `bias`, about 0.02 to 0.12.
- *Film seam jumps:* the simulation is still moving at the end. Release the hand earlier or add damping.
- *Page is slow:* fewer strokes first. The page already lowers its own quality in steps when frames run late.
