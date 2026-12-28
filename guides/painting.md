# Painting

## Build from big to small

1. **Island.** One clear outline, about 90% of the picture's width. Name where the eye rests.
2. **Big masses.** Three to five shapes that read as silhouettes. Check them at 100 pixels wide.
3. **Light.** One sun. Turn it until the shadows describe the ground and the hero is lit.
4. **Material strokes.** Direction and size for each surface.
5. **Small life.** Accents and things to find on a second look, each placed on purpose.

If step 2 does not work, details will not save it.

## Strokes

**Direction tells the form.** This does more than colour.

| Surface | Direction | Size (island is about 20 units wide) |
|---|---|---|
| calm ground, sand, lawn | across the view, slightly wandering | 0.4 to 0.6 long, 0.1 to 0.15 wide |
| slopes and terraces | along the contour | 0.3 to 0.45 long |
| walls, planks | the way the builder worked | the length of the brick or board |
| rock | across flat tops, along the layers on the sides | 0.3 to 0.4 long |
| water | level, nearly parallel | 0.45 to 0.5 long, 0.09 wide |
| foliage | loose, falling outward | 0.15 to 0.3, leaf or dab brush |
| animals | the way the fur or scales lie | 0.1 to 0.17 long |
| island rim | long and broad, so their ends make the edge | 0.8 to 1.0 long, 0.2 wide |

**Density.** Enough that neighbours overlap by about half. The underpainting closes any gap that is left, so keep it in the same colour, a little darker. If you can see it as a flat patch, add strokes there.

**Budget.** 150,000 to 250,000 strokes fill a rich scene. Past that, look for a better stroke before adding another one.

**Three sizes in every picture.** Broad strokes for quiet areas, middle ones for form, small ones only at the hero.

## Light and shade

`light` in the scene file holds the two families:

- `sun` multiplies lit colour. Stay near `[1.08, 1.03, 0.92]`: warm and clean, not orange.
- `shade` multiplies shaded colour. Stay near `[0.58, 0.64, 0.84]`: clearly blue-violet and still readable.
- `add` puts a little sky into the shade so dark things keep a colour. Stay near `[0.025, 0.04, 0.09]`.

If shade looks like dirt, raise `shade` before touching anything else. If shade turns purple, lower the blue of `add`. Light from the side, slightly in front, shows form best. Light from behind puts every face you see into shade.

## Colour

- Choose colours from the place: five or six masses, each with a light and a dark version.
- Drift the hue inside a mass with slow noise. The builder also varies every stroke a little (`v` for value, `h` for warmth).
- Mix sunlit greens toward yellow and hold them back. Do the same with orange and red: pick a colour duller than you think, because the light makes it stronger.
- Keep accents few. One red thing is a story, ten are noise.
- Do not tint the paper. If the picture is flat, the fault is in values, not in the paper.

## Edge

- Give the outline a shape of its own with `kit.island`. A perfect oval looks cut out.
- Stop the underpainting a little inside the outline (`keep` with a small margin) and let strokes run past it.
- Tall things that would reach the top of the frame should break into loose strokes first. It is easier to keep them well inside.

## Shapes that look made, not generated

- Rock: `G.rock` then `G.facet`, with layers in the colour. Group stones in families of different sizes.
- Built things: uneven spacing, small tilts, missing pieces, thickness you can see.
- Plants: one large mass with a few stragglers. Vary height, lean and age. No even sprinkling.
- Animals: get the silhouette and the posture right, then stop. Add dark for the eye only if it is visible at full size. Render a close crop: if it reads as an object, change the pose before adding detail.

## Seeing through to another space

A space behind an opening is seen at an angle, so work out which part of it the camera really sees and put the interest there. Give it its own light with `RELIGHT` (see `scenes/ivy.js`) if the front wall would shade all of it.
