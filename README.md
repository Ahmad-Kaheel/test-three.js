# Malakanas

A small Three.js scene: a baby says "Malak", a man says "Anas", then they say
"Malakanas" together, cheek to cheek, in a flooded meadow at night, by the light of lanterns and
candles, while the camera circles them.

Open `index.html` in a browser. It needs the internet, because Three.js is
loaded from a CDN. The button at the bottom left switches between the sculpted
version and the one made of basic shapes. Everything in the meadow stands in the
same place in both, and both are made of the same materials and stand in the same light, so
the two can be compared. The G key switches the colour grade off and on.

## Changing it

| To change | Edit |
|---|---|
| where they stand and how they pose | `layout()` in `index.html` |
| the camera | `cameraPath()` in `index.html` |
| what is said, and when | `LINES` and `CUDDLE` in `index.html` |
| what a surface is made of | `SURFACES` (basic) and `MADE_OF` (sculpted) in `index.html` |
| how a material looks, and its flaws | `SUBSTANCES` in `index.html` |
| the lamps: where they are, how strong, which one casts shadows | `LAMPS` in `index.html` |
| the moonlight, the night's colours and the low blue ambient | `MOON`, `NIGHT` and `buildLights()` in `index.html` |
| the water: how much it reflects, its ripples, how clear it is | `WATER` in `index.html` |
| the light shafts and the dust in them | `SHAFTS` in `index.html` |
| the colour grade: tints, contrast, vignette, grain | `GRADE` in `index.html` |
| how the flames flicker | `flicker()` in `index.html` |
| the bloom and the exposure | section 10 of `index.html` |
| the basic characters | section 5a of `index.html` |
| the sculpted characters | `models/man.mjs` and `models/baby.mjs`, then build |
| how many trees, flowers and so on, how big and how far out | `KINDS` in `index.html` |
| where they all stand | `SEED` in `index.html`: another number, another meadow |
| the meadow's basic shapes | `buildBasicShapes()` in `index.html` |
| the meadow's sculpted shapes | `models/meadow.mjs`, then build |
| the lanterns and jars | `basicLamps` in `index.html`, and `models/lamps.mjs`, then build |

The sculpted models are made with [Sculta](https://github.com/wrong-nebula/sculta)
(Node.js 18 or newer):

```bash
cd models
npm install
npm run build                    # every model, about 20 seconds
npm run build -- manHead tree    # or some: manHead, manBody, babyHead, babyBody,
                                 # grass, flower, pebble, mushroom, bush, tree,
                                 # lantern, jar
```

The build writes the models into `index.html`, so the page stays a single file.
Arms and legs are sculpted in the pose `layout()` gives them: build again after
changing a shoulder, elbow, hand, hip, knee or foot there.

## The meadow

Each kind of thing is one `InstancedMesh`. `scatter()` places every copy from
one seeded random function, so a reload gives the same meadow. It follows
`cameraPath()` all the way round and leaves out any spot from which something
could hide the two of them.

## The materials

There are no image files. Each substance (skin, hair, jersey, denim, leather,
gold, glass, bark and so on) paints its height, colour, roughness and metalness
on canvases when the page opens, and its normal map is worked out from the
height. Recipes are written in millimetres, and patterns are drawn larger than
life so that the camera can see them.

The shapes have no UVs: a shader lays each texture on from three sides, using
the position on the shape. That is why a new shape needs no unwrapping.

Metal and glass reflect a small night scene painted in `buildMirror()`, with a
light in it for every lamp and for the moon.

## The water

A centimetre of rainwater lies over the meadow, and the patch of earth they stand
on is just out of it. Three.js's `Reflector` draws the scene a second time from a
camera mirrored at the water's height, and the shader in `pourWater()` lays that
picture on the surface. It reflects strongly far away and hardly at all straight
down (Fresnel), and moving ripples bend it. What it does not reflect shows the
ground below, which is how the pools of moonlight and lamplight stay visible.

The second drawing is what the water costs. A smaller `detail` in `WATER` makes
it cheaper and softer.

## The light

Four lanterns hang above their heads and two candle jars stand by their feet, so
that no lamp can hide a face as the camera goes round. Each is a point light that
fades with the square of the distance and flickers in its own way. The lantern in
front casts shadows, from everything within `NEAR` metres. A lamp moved to the
height of a face will cover it from some angle.

The moonlight comes through six gaps in the leaves, painted in `paintOpening()`,
and lands behind them.

`ShaftPass` makes that light visible in the air. It reads the depth buffer and
walks along every view ray in 26 steps, and counts only the steps the moon
reaches, so the air elsewhere stays exactly as dark as it was. Slow noise breaks
the shafts up, and dust shows only inside them. The walk starts behind the two of
them: from the back, where the moonlight lies between them and the camera, there
are no shafts. `most` in `SHAFTS` is the most that any pixel on the screen can
gain, measured after the filmic curve.

Bloom starts at a brightness that only flames, and glints of
them, reach. The picture then goes through the ACES filmic curve.

## The colour grade

`buildGrade()` is the last pass, on the finished picture, and touches nothing in
the scene. It turns shadows towards teal and highlights towards warm gold, bends
the brightness into an S-curve, adds 15% saturation, and then darkens the corners,
adds film grain and splits red from blue a little near the edges. Each step
multiplies what is there, so it lifts no blacks and crushes none.

With the grade on, the limit of the light shafts is lowered by as much as the
saturation would raise it, so `most` in `SHAFTS` holds either way.
