import { blend, egg, limb, part, point, shift } from './sculta.mjs';

// Each object stands on y = 0 at its natural size, in metres. They are copied
// by the hundred, so triangles are counted here: `keep` is low on purpose.
// index.html draws them unlit, so form has to come from separate flat tones.

const ball = (r, at, [sx, sy, sz] = [1, 1, 1], tilt = 0, turn = 0, segs = 10, rings = 6) =>
  `(sphere(${r},segs=${segs},rings=${rings}) | scale(${sx},${sz},${sy}) | rot(${tilt},0,${turn}) | move${point(at)})`;

/**
 * A leafy mass in three flat tones. `lumps` are [size, centre] pairs; a paler
 * lump shows through the top of each one and a darker one underneath, which
 * keeps the edges between the tones round.
 */
function foliage(lumps, r, voxel, [middle, light, dark], keep) {
  const showing = (up, width) => lumps.map(([[x, y, z], at]) =>
    egg([x * width, y * 0.8, z * width], shift(at, [0, y * up, 0])));
  return part('leaves', blend(lumps.map(([size, at]) => egg(size, at)), r, voxel), middle, keep)
    + part('leaves_light', blend(showing(0.32, 0.8), r * 0.4, voxel), light, keep)
    + part('leaves_dark', blend(showing(-0.34, 0.88), r * 0.4, voxel), dark, keep);
}

export function grass() {
  const blades = [[0, 0.17, 0.02], [1.1, 0.14, 0.06], [2.2, 0.15, 0.055], [3.3, 0.12, 0.07], [4.3, 0.155, 0.05], [5.3, 0.13, 0.065]];
  const blade = ([angle, height, reach]) => {
    const out = (d, y) => [Math.cos(angle) * d, y, Math.sin(angle) * d];
    const path = [out(0.006, 0), out(0.01 + reach * 0.2, height * 0.45), out(0.012 + reach * 0.55, height * 0.8), out(0.014 + reach, height)];
    return `sweep(circle2d(0.0075,segs=4), [${path.map(point)}], scale_end=0.08)`;
  };
  return blades.map((b, i) => part(`blade_${i}`, blade(b), i % 2 ? '#b7c783' : '#a3b56f')).join('');
}

export function flower() {
  const top = [0.008, 0.19, 0];
  let s = part('stem', `sweep(circle2d(0.0045,segs=5), [${[[0, 0, 0], [-0.005, 0.09, 0], top].map(point)}])`, '#93a764');
  s += part('leaf', ball(0.03, [0.024, 0.06, 0], [1, 0.16, 0.42], 0, 0, 8, 5), '#a3b56f');
  for (let i = 0; i < 6; i += 1) {
    // Cupped: each petal rises towards its tip, and overlaps the next.
    const petal = `(sphere(0.026,segs=7,rings=4) | scale(1,0.72,0.22) | rot(0,-28,0) | move(0.026,0,0.006) | rot(0,0,${i * 60}) | move${point(top)})`;
    s += part(`petal_${i}`, petal, i % 2 ? '#f3b3a4' : '#eea192');
  }
  return s + part('heart', ball(0.0125, shift(top, [0, 0.008, 0]), [1, 0.7, 1], 0, 0, 8, 5), '#f2cb72');
}

export function pebble() {
  const stone = `sphere(0.05,segs=12,rings=7) | scale(1.15,0.85,0.55) | deform("noise", amount=0.011, scale=16, octaves=2, seed=4) | align_z0(-0.008)`;
  return `_stone = ${stone}\n` + part('stone', '_stone', '#cfc3ad', 0.7)
    + part('stone_light', '_stone | scale(1.012,1.012,1.012) | cut(_stone | move(0.006,-0.008,-0.014))', '#e0d6c2', 0.4);
}

export function mushroom() {
  const profile = (points, segs) => `revolve([${points.map((p) => `(${p})`)}], segs=${segs})`;
  let s = part('stalk', profile([[0, 0], [0.024, 0], [0.026, 0.018], [0.017, 0.045], [0.016, 0.078], [0, 0.078]], 12), '#f4ead6');
  s += part('gills', profile([[0, 0.07], [0.05, 0.064], [0.05, 0.07], [0, 0.08]], 16), '#e3d3b8');
  s += part('cap', profile([[0, 0.071], [0.052, 0.066], [0.0575, 0.074], [0.052, 0.094], [0.034, 0.113], [0.014, 0.121], [0, 0.122]], 18), '#d98873');
  [[0.2, 0.031, 0.108, 0.0095], [2.1, 0.034, 0.105, 0.0085], [3.6, 0.026, 0.112, 0.0075], [5.0, 0.044, 0.095, 0.008], [1.2, 0.048, 0.089, 0.0065], [3.0, 0.049, 0.088, 0.007]]
    .forEach(([a, d, y, r], i) => { s += part(`spot_${i}`, ball(r, [Math.cos(a) * d, y, Math.sin(a) * d], [1, 0.6, 1], 0, 0, 7, 4), '#fbf1e0'); });
  return s;
}

export function bush() {
  const lumps = [
    [[0.36, 0.27, 0.3], [0, 0.24, 0]], [[0.23, 0.21, 0.22], [-0.27, 0.2, 0.05]], [[0.24, 0.23, 0.22], [0.28, 0.21, -0.03]],
    [[0.21, 0.19, 0.2], [0.09, 0.42, 0.06]], [[0.19, 0.17, 0.18], [-0.14, 0.39, -0.05]], [[0.2, 0.18, 0.18], [0.06, 0.2, 0.22]],
    [[0.2, 0.18, 0.18], [-0.08, 0.2, -0.22]],
  ];
  let s = foliage(lumps, 0.035, 0.022, ['#a9ba84', '#bdcb98', '#95a772'], 0.07);
  [[-0.3, 0.3, 0.2], [0.12, 0.5, 0.2], [0.33, 0.32, 0.15], [0.02, 0.32, 0.37], [-0.2, 0.44, -0.2], [0.24, 0.38, -0.2], [-0.06, 0.32, -0.38]]
    .forEach((at, i) => { s += part(`berry_${i}`, ball(0.021, at, [1, 1, 1], 0, 0, 7, 5), '#e79a89'); });
  return s;
}

export function tree() {
  let s = part('trunk', blend([
    limb([0, 0, 0], [0.04, 0.75, 0.02], 0.13, 0.09),
    limb([0.04, 0.75, 0.02], [-0.02, 1.7, 0], 0.09, 0.06),
    limb([0.03, 0.95, 0.02], [0.5, 1.6, 0.08], 0.055, 0.035),
    limb([0.01, 1.05, 0], [-0.45, 1.65, -0.1], 0.05, 0.03),
    egg([0.2, 0.06, 0.17], [0, 0.02, 0.02]),
  ], 0.06, 0.03), '#c2a588', 0.18);
  const lumps = [
    [[0.72, 0.58, 0.68], [0, 2.1, 0]], [[0.5, 0.42, 0.48], [0.62, 1.85, 0.1]], [[0.5, 0.42, 0.48], [-0.6, 1.9, -0.08]],
    [[0.5, 0.42, 0.48], [0.25, 2.6, 0.05]], [[0.42, 0.36, 0.42], [-0.32, 2.5, 0.12]], [[0.45, 0.38, 0.4], [0.1, 1.85, 0.55]],
    [[0.45, 0.38, 0.4], [-0.1, 1.9, -0.55]],
  ];
  return s + foliage(lumps, 0.08, 0.055, ['#c0cc9e', '#d0d9b1', '#adbb8b'], 0.075);
}
