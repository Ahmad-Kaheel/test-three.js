// Writes Sculta code from Three.js coordinates. Sculta is z-up and its front is
// -y, so (x, y, z) here is (x, -z, y) there; nothing else needs to know that.
const n = (v) => +v.toFixed(5);
const deg = (radians) => n(radians * 180 / Math.PI);

export const point = ([x, y, z]) => `(${n(x)},${n(-z)},${n(y)})`;
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const shift = (a, by) => a.map((v, i) => v + by[i]);

export const egg = ([x, y, z], at = [0, 0, 0], { tilt = 0, roll = 0 } = {}) =>
  `(ellipsoid(${n(x)},${n(z)},${n(y)}) | rot(${deg(tilt)},${deg(-roll)},0) | move${point(at)})`;

export const box = ([x, y, z], at, tilt = 0) =>
  `(box(${x},${z},${y}) | rot(${deg(tilt)},0,0) | move${point(at)})`;

/** A rounded stick from a to b, which may get thinner. */
export const limb = (a, b, r, r2 = r) =>
  `(sweep(circle2d(${r},segs=20), [${[a, mix(a, b, 0.5), b].map(point)}], scale_end=${n(r2 / r)})`
  + ` | add(sphere(${r},segs=20) | move${point(a)}) | add(sphere(${r2},segs=20) | move${point(b)}))`;

/** A flat-ended stick: cuffs, rings, bracelets. */
export const tube = (a, b, r) => `tube([${point(a)},${point(b)}], r=${r}, segs=28)`;

/** A lock of hair along a path, ending in a point. */
export const lock = (path, r) => `sweep(circle2d(${r},segs=14), [${path.map(point)}], scale_end=0.1)`;

/** Everything between two heights. */
export const between = (low, high) => `(box(2,2,${n(high - low)}) | move(0,0,${n((low + high) / 2)}))`;

/** A shape drawn on the front (x, y) and pushed through from z0 to z1. */
export const cutout = (points, z0, z1) =>
  `extrude2d([${points.map((p) => `(${p})`)}], ${-z1}, ${-z0}, plane="xz")`;

export const scaled = (name, [x, y, z]) => `${name} | scale(${x},${z},${y})`;
export const only = (shape, region) => `${shape} | intersect(${region})`;
export const without = (shape, tool, r, voxel) => `${shape}\n  | smooth_cut(${tool}, ${r}, voxel_size=${voxel})`;

/** Melts shapes into one, with a fillet of about r where they meet. */
export const blend = (shapes, r, voxel) =>
  shapes.reduce((all, shape) => `${all}\n  | smooth_add(${shape}, ${r}, voxel_size=${voxel})`);

/** One named, coloured part. `keep` is the share of its triangles to export. */
export const part = (name, shape, hex, keep = 1) => {
  const rgb = [1, 3, 5].map((i) => n(parseInt(hex.slice(i, i + 2), 16) / 255));
  return `${name} = ${shape}${keep < 1 ? `\n  | decimate(ratio=${keep})` : ''}`
    + ` | smooth(75) | mat("${name}", color=(${rgb}))\n`;
};
