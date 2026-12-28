# Motion, loop and sound

## The hand

One pale circle, small and soft. In the film it follows `hand`, a smooth path of keys `[time, [x, y, z], strength]`. On the page it follows the pointer. **Both drive the same simulation**, so if the film works, the page does too.

A good film of 18 to 20 seconds:

| Seconds | What happens |
|---|---|
| 0 to 1.5 | the calm opening, already breathing |
| 1.5 to 6 | the gesture, one unhurried movement |
| 4 to 8 | the reveal arrives in its stages |
| 7 to 11 | hold and enjoy it |
| 10 to 12 | the hand lets go |
| 11 to 16 | the world returns |
| 16 to end | everything settles, ready to begin again |

## Weight

Give each thing a spring or a drag, never a straight line in time. `PW.follow(state, target, stiffness, dt)` is a critically damped spring: it starts softly, arrives softly and does not bounce. Stiffness around 1 feels heavy, 5 feels light.

The return should be slower than the gesture and have a cause you can see: a front that travels, a level that rises, a breeze that reaches one side first. When every part comes back at the same moment it looks like a video in reverse.

**A held thing must not store energy.** If a strand or cloth is pulled further than it can reach, it will whip when released. Limit the pull to its real length, and on release ease the grip over one to three seconds before you drop it.

## Making the loop exact

- Idle motion in shaders uses `turn(k)`, which is `k` whole turns per loop. Use whole numbers only.
- The same goes for JavaScript: `Math.sin(2 * Math.PI * k * t / loop)` with whole `k`.
- The film clock runs the simulation through one entire loop before recording, so the first and last frames meet if everything has come to rest. Leave at least two quiet seconds at the end.
- No `Math.random()` in a simulation. Use `PW.rng(seed)`.

## No popping

- Strokes appear and leave through `s.vis`, which wears the paint away from its thin parts first.
- Make thresholds soft: `smoothstep(a, b, x)`, never `step`, except for the underpainting.
- Offset thresholds with `s.seed` so neighbours do not switch in the same frame.
- Small upright things poke through a rising surface. Fade them out just before it reaches them (`sunk` in `scenes/mist.js`).

## Sound

No music. `sim.sound()` returns a few numbers from 0 to 1, and `audio` turns them into sound:

- `layers`: filtered noise that runs all the time. Its loudness and pitch follow the signals. Low brown noise is sea or wind, narrow pink noise is running water, high white noise is leaves.
- `calls`: short voices at fixed times, `[time, voice, loudness, left-right]`. The loudness can depend on the reveal, so a bird sings only once the garden is open.

Available voices: `robin`, `wren`, `dove`, `cuckoo`, `gull`, `drip`, `plop`, `bell`, `frog`, `latch`.

Let the reveal change what you hear, not only how loud it is: the sea moves away and drips come close, or the mist lifts and a cuckoo is suddenly there. Leave silence between calls.

Browsers allow sound only after a touch, and the page respects that by staying silent until then.
