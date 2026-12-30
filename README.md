# Malakanas

A small Three.js scene: a baby says "Malak", a man says "Anas", then they say
"Malakanas" together, cheek to cheek, in a meadow, while the camera circles them.

Open `index.html` in a browser. It needs the internet, because Three.js is
loaded from a CDN. The button at the bottom left switches between the sculpted
version and the one made of basic shapes. Everything in the meadow stands in the
same place in both, so the two can be compared.

## Changing it

| To change | Edit |
|---|---|
| where they stand and how they pose | `layout()` in `index.html` |
| the camera | `cameraPath()` in `index.html` |
| what is said, and when | `LINES` and `CUDDLE` in `index.html` |
| the basic characters | section 4a of `index.html` |
| the sculpted characters | `models/man.mjs` and `models/baby.mjs`, then build |
| how many trees, flowers and so on, how big and how far out | `KINDS` in `index.html` |
| where they all stand | `SEED` in `index.html`: another number, another meadow |
| the meadow's basic shapes | `buildBasicShapes()` in `index.html` |
| the meadow's sculpted shapes | `models/meadow.mjs`, then build |

The sculpted models are made with [Sculta](https://github.com/wrong-nebula/sculta)
(Node.js 18 or newer):

```bash
cd models
npm install
npm run build                    # every model, about 20 seconds
npm run build -- manHead tree    # or some: manHead, manBody, babyHead, babyBody,
                                 # grass, flower, pebble, mushroom, bush, tree
```

The build writes the models into `index.html`, so the page stays a single file.
Arms and legs are sculpted in the pose `layout()` gives them: build again after
changing a shoulder, elbow, hand, hip, knee or foot there.

## The meadow

Each kind of thing is one `InstancedMesh`. `scatter()` places every copy from
one seeded random function, so a reload gives the same meadow. It follows
`cameraPath()` all the way round and leaves out any spot from which something
could hide the two of them.
