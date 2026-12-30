import { blend, egg, limb, part, point } from './sculta.mjs';

// The lantern's middle is its flame, because that is the point its light comes
// from. The jar stands on y = 0. Neither has a flame: index.html adds that.

const turned = (points, segs) => `revolve([${points.map((p) => `(${p})`)}], segs=${segs})`;

/** A candle that has burnt for a while: a hollow top, and wax down one side. */
function candle(foot, top, r) {
  const runs = [[0.4, 0.6], [2.3, 0.35], [4.1, 0.75]].map(([angle, share]) => {
    const [x, z] = [Math.cos(angle) * r, Math.sin(angle) * r];
    return limb([x, top - 0.004, z], [x, top - (top - foot) * share, z], r * 0.13, r * 0.2);
  });
  const stick = turned([[0, foot], [r, foot], [r, top - 0.003], [r * 0.9, top + 0.002], [r * 0.7, top - 0.004], [0, top - 0.008]], 28);
  return part('wax', blend([stick, ...runs], 0.003, 0.0016), '#f3e3c3', 0.35)
    + part('wick', limb([0, top - 0.01, 0], [0.002, top + 0.012, 0], 0.0014), '#2a211c');
}

export function lantern() {
  let s = part('frame_foot', turned([[0, -0.118], [0.078, -0.118], [0.084, -0.112], [0.08, -0.102], [0.07, -0.096], [0, -0.096]], 36), '#4b4742');
  s += part('frame_roof', turned([[0, 0.092], [0.084, 0.092], [0.09, 0.098], [0.074, 0.112], [0.046, 0.136], [0.03, 0.146], [0.03, 0.162], [0.038, 0.167], [0.026, 0.178], [0, 0.183]], 36), '#4b4742');
  for (let i = 0; i < 6; i += 1) {
    const [x, z] = [Math.cos(i * Math.PI / 3) * 0.07, Math.sin(i * Math.PI / 3) * 0.07];
    s += part(`frame_bar_${i}`, limb([x, -0.1, z], [x, 0.096, z], 0.0032), '#4b4742', 0.5);
  }
  for (const y of [-0.052, 0.05]) s += part(`frame_hoop_${y > 0 ? 'high' : 'low'}`, `tube([${hoop(0.0725, y)}], r=0.0024, segs=6)`, '#4b4742');
  s += part('frame_ring', `tube([${Array.from({ length: 25 }, (_, i) => point([Math.cos(i * Math.PI / 12) * 0.02, 0.2 + Math.sin(i * Math.PI / 12) * 0.02, 0]))}], r=0.0028, segs=8)`, '#4b4742');
  return s + part('glass', turned([[0.06, -0.096], [0.063, -0.096], [0.063, 0.092], [0.06, 0.092]], 36), '#ffffff')
    + candle(-0.096, -0.028, 0.026);
}

const hoop = (r, y) => Array.from({ length: 37 }, (_, i) => point([Math.cos(i * Math.PI / 18) * r, y, Math.sin(i * Math.PI / 18) * r]));

export function jar() {
  const glass = turned([[0, 0.003], [0.036, 0.003], [0.046, 0.012], [0.047, 0.09], [0.04, 0.104], [0.04, 0.12], [0.044, 0.124], [0.044, 0.128],
    [0.036, 0.128], [0.036, 0.103], [0.043, 0.088], [0.042, 0.014], [0.034, 0.008], [0, 0.008]], 36);
  return part('glass', glass, '#ffffff')
    + part('string', `tube([${hoop(0.0415, 0.109)}], r=0.0026, segs=8)`, '#a88b5f')
    + part('string_knot', blend([egg([0.006, 0.005, 0.004], [0, 0.109, 0.044]), limb([0, 0.108, 0.046], [-0.011, 0.09, 0.05], 0.0018), limb([0, 0.108, 0.046], [0.01, 0.087, 0.05], 0.0018)], 0.002, 0.001), '#a88b5f', 0.3)
    + candle(0.009, 0.05, 0.03);
}
