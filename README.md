# Malakanas

A small Three.js scene: a baby says "Malak", a man says "Anas", then they say
"Malakanas" together, cheek to cheek, while the camera circles them.

Open `index.html` in a browser. It needs the internet, because Three.js is
loaded from a CDN. The button at the bottom left switches between the sculpted
version and the one made of basic shapes.

## Changing it

| To change | Edit |
|---|---|
| where they stand and how they pose | `layout()` in `index.html` |
| the camera | `cameraPath()` in `index.html` |
| what is said, and when | `LINES` and `CUDDLE` in `index.html` |
| the basic characters | section 4a of `index.html` |
| the sculpted characters | `models/man.mjs` and `models/baby.mjs`, then build |

The sculpted characters are made with [Sculta](https://github.com/wrong-nebula/sculta)
(Node.js 18 or newer):

```bash
cd models
npm install
npm run build              # all four models, about 20 seconds
npm run build -- manHead   # or one: manHead, manBody, babyHead, babyBody
```

The build writes the models into `index.html`, so the page stays a single file.
Arms and legs are sculpted in the pose `layout()` gives them: build again after
changing a shoulder, elbow, hand, hip, knee or foot there.
