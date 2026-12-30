import {
  between, blend, box, cutout, egg, limb, lock, mix, only, part, scaled, shift, tube, without,
} from './sculta.mjs';

const C = {
  skin: '#fbd9c0', skinDark: '#f3c3a6', hair: '#b98f68', hairLight: '#c9a17a', blush: '#f7b3a2',
  top: '#fdf8ee', sleeve: '#f3ebdd', pink: '#f7bcab', pinkDark: '#eda794', trousers: '#f4b3a1',
  collar: '#f3c6c6', sock: '#ffffff', gold: '#d79a2b',
};
const SIDES = [['right', -1], ['left', 1]];

const SKULL = { size: [0.127, 0.124, 0.122], at: [0, 0.012, -0.004] };
/** The point on the front of the skull at (x, y), lifted off it a little. */
function onSkull(x, y, lift) {
  const [rx, ry, rz] = SKULL.size.map((r) => r + lift);
  const [, cy, cz] = SKULL.at;
  return [x, y, cz + rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - ((y - cy) / ry) ** 2))];
}
/** A lock lying on the forehead, from (x0, y0) to (x1, y1), curving on the way. */
function fringe([x0, y0], [x1, y1], r) {
  const path = [];
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    path.push(onSkull(x0 + (x1 - x0) * t ** 1.6, y0 + (y1 - y0) * t, 0.005));
  }
  return lock(path, r);
}

/** Origin: the centre of the skull. */
export function babyHead() {
  let s = `_head = ${blend([
    egg(SKULL.size, SKULL.at),
    egg([0.062, 0.052, 0.058], [-0.056, -0.056, 0.042]),
    egg([0.062, 0.052, 0.058], [0.056, -0.056, 0.042]),
    egg([0.04, 0.03, 0.035], [0, -0.088, 0.055]),
  ], 0.045, 0.006)}\n`;
  s += `_face = ${blend(['_head', egg([0.0125, 0.0095, 0.011], [0, -0.02, 0.119])], 0.012, 0.0035)}\n`;
  s += part('face', '_face', C.skin, 0.15);
  s += part('nose', only(scaled('_face', [1.004, 1.015, 1.004]), egg([0.011, 0.008, 0.05], [0, -0.021, 0.13])), C.skinDark, 0.6);

  for (const [side, d] of SIDES) {
    s += part(`ear_${side}`, without(
      egg([0.016, 0.031, 0.022], [d * 0.127, -0.012, -0.008], { tilt: -0.1 }),
      egg([0.008, 0.018, 0.011], [d * 0.142, -0.01, -0.002]), 0.006, 0.003), C.skinDark, 0.4);
    s += part(`blush_${side}`, only(scaled('_head', [1.012, 1.012, 1.012]), egg([0.023, 0.014, 0.06], [d * 0.078, -0.046, 0.1])), C.blush, 0.7);
    s += part(`brow_${side}`, only(
      scaled('_head', [1.02, 1.025, 1.02]),
      egg([0.018, 0.0042, 0.06], [d * 0.05, 0.05, 0.12], { roll: -d * 0.18 })), C.hair);
  }

  // Fine hair: a close cap, a fringe of separate locks swept to one side, wisps
  // in front of the ears and a tuft that will not lie flat.
  s += `_cap = ${scaled('_head', [1.04, 1.04, 1.04])}\n`
    + `  | smooth_intersect(${box([0.5, 0.4, 0.6], [0, 0.226, -0.045], -0.66)}, 0.008, voxel_size=0.006)\n`;
  const under = [[-0.055, -0.092], [-0.028, -0.056], [0.0, -0.018], [0.026, 0.018], [0.05, 0.052], [0.066, 0.083]]
    .map(([x0, x1], i) => fringe([x0, 0.112 - Math.abs(x0) * 0.25], [x1, [0.05, 0.063, 0.068, 0.071, 0.066, 0.052][i]], 0.0135));
  const sides = SIDES.map(([, d]) => lock([[d * 0.118, 0.06, 0.012], [d * 0.127, 0.035, 0.018], [d * 0.128, 0.008, 0.022]], 0.011));
  s += part('hair', blend(['_cap', ...under, ...sides], 0.004, 0.004), C.hair, 0.3);
  [[-0.04, -0.074, 0.06], [-0.012, -0.036, 0.074], [0.014, 0.001, 0.078], [0.04, 0.037, 0.075]].forEach(([x0, x1, y1], i) => {
    s += part(`streak_${i}`, fringe([x0, 0.115 - Math.abs(x0) * 0.25], [x1, y1], 0.0125), C.hairLight);
  });
  s += part('tuft_0', lock([[0, 0.128, -0.02], [0.004, 0.15, -0.02], [0.018, 0.168, -0.018], [0.042, 0.176, -0.015]], 0.012), C.hair);
  s += part('tuft_1', lock([[-0.006, 0.128, -0.02], [-0.011, 0.147, -0.02], [-0.022, 0.161, -0.019], [-0.038, 0.166, -0.018]], 0.01), C.hairLight);
  return s + part('tuft_2', lock([[0.002, 0.128, -0.03], [0.001, 0.15, -0.034], [0.004, 0.17, -0.034]], 0.009), C.hair);
}

/** Origin: the seat. */
export function babyBody({ arms, legs }) {
  let s = part('neck', limb([0, 0.19, 0], [0, 0.27, 0], 0.045), C.skinDark);
  s += `_torso = ${egg([0.11, 0.137, 0.096], [0, 0.115, 0])}\n`;
  s += part('top', only('_torso', between(0.128, 0.4)), C.top);
  s += part('jumper', only(scaled('_torso', [1.008, 1, 1.008]), between(0.02, 0.13)), C.pink);
  s += part('band', only(scaled('_torso', [1.09, 1, 1.12]), between(0.022, 0.05)), C.pinkDark);
  s += part('pocket', only(
    scaled('_torso', [1.04, 1, 1.05]),
    cutout([[-0.055, 0.057], [0.055, 0.057], [0.055, 0.077], [0.036, 0.113], [-0.036, 0.113], [-0.055, 0.077]], 0.02, 0.3)), C.pinkDark);
  for (const [side, d] of SIDES) {
    for (const [end, z, tilt] of [['front', 0.05, 0.6], ['back', -0.035, -0.5]]) {
      s += part(`collar_${side}_${end}`, egg([0.053, 0.012, 0.046], [d * 0.043, 0.217, z], { tilt, roll: -d * 0.3 }), C.collar);
    }
  }

  for (const [side, { shoulder, elbow, hand }] of Object.entries(arms)) {
    s += part(`sleeve_${side}`, blend([
      limb(shoulder, elbow, 0.047, 0.043),
      limb(elbow, mix(elbow, hand, 0.55), 0.043, 0.038),
    ], 0.025, 0.005), C.sleeve, 0.3);
    s += part(`cuff_${side}`, tube(mix(elbow, hand, 0.5), mix(elbow, hand, 0.72), 0.036), C.top);

    // A soft fist: four curled fingers across the front, the thumb over them.
    const reach = Math.hypot(...hand.map((v, i) => v - elbow[i]));
    const ahead = hand.map((v, i) => (v - elbow[i]) / reach);
    const width = Math.hypot(ahead[0], ahead[2]);
    const across = [ahead[2] / width, 0, -ahead[0] / width];
    const at = (forward, sideways, up) => hand.map((v, i) => v + ahead[i] * forward + across[i] * sideways + (i === 1 ? up : 0));
    const inward = side === 'left' ? -1 : 1;
    s += part(`hand_${side}`, blend([
      limb(mix(elbow, hand, 0.7), hand, 0.021, 0.021),
      egg([0.026, 0.024, 0.026], hand),
      ...[-0.0195, -0.0065, 0.0065, 0.0195].map((o) => limb(at(0.021, o, 0.006), at(0.02, o * 0.95, -0.014), 0.0085, 0.0078)),
      limb(at(0.006, inward * 0.022, 0.012), at(0.027, inward * 0.008, 0.004), 0.0088, 0.0075),
    ], 0.003, 0.0022), C.skin, 0.2);
  }
  const { elbow, hand } = arms.right;
  s += part('bracelet', tube(mix(elbow, hand, 0.74), mix(elbow, hand, 0.83), 0.034), C.gold);

  s += part('trousers', blend([
    egg([0.112, 0.07, 0.1], [0, 0, 0.005]),
    ...Object.values(legs).flatMap(({ hip, knee, foot }) => [limb(hip, knee, 0.056, 0.052), limb(knee, foot, 0.052, 0.043)]),
  ], 0.022, 0.006), C.trousers, 0.3);
  for (const [side, { knee, foot }] of Object.entries(legs)) {
    s += part(`ankle_${side}`, tube(mix(knee, foot, 0.88), mix(knee, foot, 1.1), 0.0475), C.pinkDark);
    s += part(`sock_${side}`, blend([
      limb(foot, shift(foot, [0, -0.045, 0]), 0.032, 0.034),
      egg([0.034, 0.03, 0.042], shift(foot, [0, -0.052, 0.035])),
    ], 0.025, 0.005), C.sock, 0.3);
  }
  return s;
}
