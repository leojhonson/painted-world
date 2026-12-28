# The brief

A self-contained brief for any capable coding agent, for when the engine in this repository is not available. Fill in the four lines, then give the agent everything below the rule.

- **Place:** …
- **Gesture:** …
- **Reveal:** …
- **Return:** …

*Example. Place: a walled garden, early summer, late morning. Gesture: draw the hanging ivy aside. Reveal: a blue door that swings open on a sunlit path, with a cat asleep on the step. Return: the ivy slides back under its own weight and the door closes behind it.*

---

Make a **painted world**: a small living place, built from 3D brushstrokes on empty paper. One hand gesture opens it and shows something the first view kept to itself. When the hand lets go, the world closes again for a reason that belongs to the place.

Work in WebGL2 with your own code. Use no engine, stock pictures, generated images or downloaded models. **Look at your renders after every change and judge what is on the screen, not what the code intends.**

## 1. How the picture is built

Follow this order in each frame:

1. **Simulate.** Fixed steps of 1/60 s. The hand pushes a physical state: a water level, a density field, loose bodies or hanging strands.
2. **Shadow map** from one sun, including thin things such as leaves.
3. **Decide.** For every stroke, once: move its anchor with its surface, sample sun and open sky at that one point, and pick one flat colour. A transform feedback pass does this for 200,000 strokes with little effort.
4. **Underpainting.** Draw the plain 3D forms in the same colours, a little darker.
5. **Strokes.** Draw one instanced ribbon per stroke with depth testing. Cut the shape out with a bristle texture instead of blending it, so order never matters and nothing flickers. Give each stroke a fixed random offset toward the eye, so overlaps stay the same from frame to frame.
6. **Lay it on paper.** Store paint height in a second target, light its ridges very gently, average from double resolution, and put the result on the paper colour.

Strokes come and go by wearing away along their bristles. They do not fade as ghosts, and they never slide over the surface.

## 2. How it should look

**Strokes.** Place 150,000 to 250,000. They run along the form: level on water, along the contour on a slope, down a post, across the top of a stone. Use broad ones for quiet areas, fine ones only where the eye should stop.

**Light.** One sun, from the side and slightly in front. Multiply lit colour by about (1.08, 1.03, 0.92) and shaded colour by about (0.58, 0.64, 0.84), then add a trace of sky blue to the shade. Everything belongs to one of these two families. Nothing is black, nothing is plain grey. Skip the orange sunset, bloom, lens effects and drifting specks.

**Colour.** Five or six masses taken from the place. Shift the hue slowly inside each. Choose greens, reds and oranges duller than feels right, since the sun strengthens them. Allow a handful of bright accents and give each one a reason.

**Paper.** `#F1EADB` with a barely visible grain. No sky, backdrop, frame or vignette. The painting is one island, about nine tenths of the width, and its rim is made of brush ends.

**Composition.** A fixed, raised camera. One hero in the light, a foreground, a middle and a back, one large quiet area, and a few small things to discover. It must read at 100 pixels wide.

**Shapes.** Stones have flat faces and layers. Walls lean and miss pieces. Plants grow in one mass with stragglers. Animals are calm and correctly built, never cute.

## 3. How it moves

- A small pale circle marks the fingertip. It makes one movement, without hurry.
- The material answers with its own weight, and the reveal comes in three steps: the bare fact, the thing itself, the life in it.
- Hold the open world for three seconds or more.
- The return starts somewhere and travels. It is slower than the gesture and settles with a little follow-through.
- A pulled thing never stretches beyond its length, and its grip loosens gradually, so nothing whips.
- Something always breathes, in whole cycles per loop.

## 4. How it sounds

No music. Two to five quiet layers of filtered noise follow the simulation, with a few short natural voices at chosen moments. The reveal changes what is heard, not just how loud it is. Leave silences.

## 5. What to deliver, in this order

1. **Two stills**, the opening and the full reveal. Show them and wait for approval, unless finished work was asked for directly.
2. **A film:** 1080 x 1080, 60 frames a second, 14 to 20 seconds, with sound and no visible join. To close the loop, run the whole simulation through one loop before recording the next.
3. **A page:** one offline HTML file with the same scene. It paints itself in at once, follows mouse and finger, stays silent until the first touch, and lowers its own quality when frames run late.

## 6. Before you say it is finished

Measure:

- the difference between the last and first frame is no larger than between ordinary neighbours
- no single frame jumps to twice the change of its neighbours without a reason
- no black frames, and sound below clipping
- the page makes no network request and starts no sound by itself

Then look, at full size, at thumbnail size and in close crops:

- Can a stranger say what it is and what changes?
- Did the opening keep the secret?
- Would every crop pass as a detail of a painting?
- Is there somewhere to rest the eye?

Name the weakest thing, fix it, and look again. Five to ten rounds on the stills is normal. Stop when you would be glad to sign it.
