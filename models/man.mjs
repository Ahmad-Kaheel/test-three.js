import {
  between, blend, box, cutout, egg, limb, mix, only, part, point, scaled, shift, tube, without,
} from './sculta.mjs';

const C = {
  skin: '#eab48c', skinDark: '#d99c74', nose: '#dda179', hair: '#3f2c25', brow: '#33241f', beard: '#4a342b',
  hoodie: '#c9c8ce', sleeve: '#bbbac1', trim: '#a5a4ad', hood: '#acabb3', seam: '#85848e', shirt: '#fbf8f1',
  jeans: '#33343d', turnup: '#25262d', shoe: '#f1ebdf', sole: '#d3c9b8', ring: '#8d929c',
};
const SIDES = [['right', -1], ['left', 1]];

/** Origin: the centre of the skull. */
export function manHead() {
  let s = `_head = ${blend([
    egg([0.12, 0.142, 0.13], [0, 0.024, -0.002]),
    egg([0.094, 0.078, 0.094], [0, -0.088, 0.022]),
  ], 0.06, 0.006)}\n`;
  s += `_face = ${blend(['_head', limb([0, 0.02, 0.12], [0, -0.024, 0.143], 0.0095, 0.0165)], 0.018, 0.005)}\n`;
  s += part('face', '_face', C.skin, 0.3);
  s += part('nose', only(scaled('_face', [1.006, 1.012, 1.006]), egg([0.021, 0.034, 0.05], [0, -0.016, 0.15])), C.nose, 0.6);

  for (const [side, d] of SIDES) {
    s += part(`ear_${side}`, without(
      egg([0.016, 0.035, 0.024], [d * 0.124, -0.004, -0.012], { tilt: -0.15 }),
      egg([0.008, 0.02, 0.012], [d * 0.139, -0.002, -0.006]), 0.006, 0.003), C.skinDark, 0.4);
    s += part(`brow_${side}`, only(
      scaled('_head', [1.04, 1.05, 1.04]),
      egg([0.028, 0.0085, 0.06], [d * 0.05, 0.055, 0.13], { roll: -d * 0.12 })), C.brow);
  }

  // The beard is a thicker skin over the jaw. The cheeks are scooped out of its
  // upper edge, and a gap is left round the mouth, so the lips sit on skin.
  s += `_beard = ${scaled('_head', [1.055, 1.05, 1.055])}\n`
    + `  | smooth_intersect(${box([0.5, 0.4, 0.6], [0, -0.212, 0], 0.22)}, 0.01, voxel_size=0.005)\n`;
  let beard = '_beard';
  for (const [, d] of SIDES) beard = without(beard, egg([0.046, 0.044, 0.07], [d * 0.063, -0.024, 0.115], { roll: d * 0.35 }), 0.012, 0.004);
  beard = without(beard, egg([0.034, 0.044, 0.06], [0, -0.038, 0.145]), 0.008, 0.004);
  beard = without(beard, egg([0.03, 0.0165, 0.05], [0, -0.092, 0.135]), 0.005, 0.0035);
  s += part('beard', beard, C.beard, 0.3);
  for (const [side, d] of SIDES) {
    s += part(`moustache_${side}`, only(
      scaled('_head', [1.085, 1.05, 1.085]),
      egg([0.031, 0.0125, 0.06], [d * 0.024, -0.0655, 0.125], { roll: -d * 0.36 })), C.beard);
  }

  s += `_cap = ${scaled('_head', [1.06, 1.055, 1.06])}\n`
    + `  | smooth_intersect(${box([0.5, 0.4, 0.6], [0, 0.222, -0.03], -0.66)}, 0.01, voxel_size=0.006)\n`;
  const curls = [];
  for (let i = -3; i <= 3; i += 1) {
    const a = i / 3;
    curls.push(limb([a * 0.088, 0.128 - a * a * 0.04, 0.098 - a * a * 0.035], [a * 0.088 + 0.03, 0.172 - a * a * 0.04, 0.045 - a * a * 0.02], 0.025, 0.021));
  }
  for (let i = -2.5; i <= 2.5; i += 1) {
    const a = i / 2.5;
    curls.push(limb([a * 0.085, 0.168 - a * a * 0.045, 0.02], [a * 0.085 + 0.025, 0.166 - a * a * 0.05, -0.055], 0.024, 0.02));
  }
  return s + part('hair', blend(['_cap', ...curls], 0.003, 0.005), C.hair, 0.3);
}

/** Origin: the ground between the feet. */
export function manBody({ arms, legs }) {
  let s = part('neck', limb([0, 1.38, 0], [0, 1.54, 0.02], 0.062, 0.056), C.skinDark);

  // Hoodie. It bulges a little over its band, as a real one does.
  s += `_torso = ${blend([
    egg([0.175, 0.24, 0.128], [0, 1.2, 0]),
    egg([0.194, 0.17, 0.142], [0, 1.03, 0]),
    limb(shift(arms.left.shoulder, [-0.02, 0, 0.02]), shift(arms.right.shoulder, [0.02, 0, 0]), 0.066),
  ], 0.08, 0.01)}\n`;
  s += part('hoodie', only('_torso', between(0.905, 1.6)), C.hoodie, 0.25);
  const oval = (rx, rz, low, high) => `(extrude2d(ellipse2d(${rx}, ${rz}, segs=56), ${low}, ${high}) | bevel(all, 0.009, segs=3))`;
  s += part('band', oval(0.183, 0.131, 0.862, 0.938), C.trim);
  s += part('pocket', only(
    scaled('_torso', [1.05, 1, 1.05]),
    cutout([[-0.112, 0.955], [0.112, 0.955], [0.112, 0.99], [0.072, 1.1], [-0.072, 1.1], [-0.112, 0.99]], 0.02, 0.3)), C.sleeve, 0.5);
  s += part('zip', only(
    scaled('_torso', [1, 1, 1.075]),
    cutout([[-0.0045, 0.935], [0.0045, 0.935], [0.0045, 1.37], [-0.0045, 1.37]], 0.02, 0.3)), C.seam, 0.6);

  const collar = [[0, 1.375, 0.118], [0.075, 1.405, 0.085], [0.112, 1.435, 0], [0.075, 1.455, -0.08], [0, 1.46, -0.1],
    [-0.075, 1.455, -0.08], [-0.112, 1.435, 0], [-0.075, 1.405, 0.085], [0, 1.375, 0.118]];
  s += part('hood', blend([
    `sweep(circle2d(0.031,segs=18), nurbs([${collar.map(point)}], segs=48), cap="round")`,
    egg([0.125, 0.105, 0.06], [0, 1.36, -0.13], { tilt: 0.12 }),
  ], 0.04, 0.008), C.hood, 0.35);
  s += part('shirt', egg([0.062, 0.05, 0.075], [0, 1.405, 0.045]), C.shirt);
  for (const [side, d] of SIDES) {
    const drop = [[d * 0.042, 1.385, 0.135], [d * 0.046, 1.34, 0.152], [d * 0.045, 1.29, 0.152], [d * 0.047, 1.25, 0.146]];
    s += part(`string_${side}`, `sweep(circle2d(0.0048,segs=10), bezier([${drop.map(point)}],segs=14), cap="round")`, C.seam);
  }

  for (const [side, { shoulder, elbow, hand }] of Object.entries(arms)) {
    const wrist = mix(elbow, hand, 0.8);
    s += part(`sleeve_${side}`, blend([
      limb(shoulder, elbow, 0.068, 0.057),
      limb(elbow, wrist, 0.057, 0.049),
      egg([0.05, 0.022, 0.05], mix(elbow, wrist, 0.8)),
    ], 0.03, 0.007), C.sleeve, 0.3);
    s += part(`cuff_${side}`, tube(mix(elbow, hand, 0.76), mix(elbow, hand, 0.92), 0.052), C.trim);
  }

  // The right hand hangs, turned a little to the front; the left one holds the
  // baby's leg. Each finger starts `o` along the knuckles.
  const right = arms.right.hand;
  const left = arms.left.hand;
  const knuckle = (o) => [o * 0.6, 0, o * 0.8];
  const hanging = [];
  const holding = [];
  [[-0.028, 0.072], [-0.0095, 0.086], [0.0095, 0.09], [0.028, 0.08]].forEach(([o, length]) => {
    hanging.push(limb(shift(shift(right, knuckle(o)), [0, -0.03, 0]), shift(shift(right, knuckle(o * 1.05)), [0.006, -length, 0.004]), 0.0105, 0.0088));
    holding.push(limb(shift(left, [0.012, o * 0.95, 0.022]), shift(left, [0.066, o * 0.95 - 0.004, 0.03]), 0.0108, 0.009));
  });
  s += part('hand_right', blend([
    limb(mix(arms.right.elbow, right, 0.86), shift(right, [0, -0.005, 0]), 0.03, 0.028),
    ...[-0.018, 0, 0.018].map((o) => egg([0.021, 0.036, 0.021], shift(shift(right, knuckle(o)), [0, -0.018, 0]))),
    ...hanging,
    limb(shift(right, [0.016, -0.004, 0.022]), shift(right, [0.036, -0.05, 0.032]), 0.0125, 0.0098),
  ], 0.0035, 0.0025), C.skin, 0.2);
  s += part('hand_left', blend([
    limb(mix(arms.left.elbow, left, 0.86), left, 0.029, 0.028),
    egg([0.03, 0.036, 0.026], shift(left, [0.004, 0, 0.008])),
    ...holding,
    limb(shift(left, [0, 0.022, 0.004]), shift(left, [0.03, 0.05, 0.012]), 0.013, 0.01),
  ], 0.0035, 0.0025), C.skin, 0.2);
  const ringed = shift(shift(right, knuckle(-0.0098)), [0.003, -0.056, 0.002]);
  s += part('ring', tube(shift(ringed, [0, 0.004, 0]), shift(ringed, [0, -0.004, 0]), 0.0122), C.ring);

  s += part('jeans', blend([
    egg([0.165, 0.09, 0.115], [0, 0.85, 0]),
    ...Object.values(legs).flatMap(({ hip, foot }) => {
      const knee = shift(mix(hip, foot, 0.52), [0, 0, 0.012]);
      return [limb(hip, knee, 0.088, 0.072), limb(knee, foot, 0.072, 0.066)];
    }),
  ], 0.04, 0.01), C.jeans, 0.3);
  for (const [side, { foot: [x] }] of Object.entries(legs)) {
    s += part(`turnup_${side}`, tube([x, 0.075, 0], [x, 0.115, 0], 0.073), C.turnup);
    s += part(`shoe_${side}`, only(`(${blend([
      egg([0.052, 0.055, 0.062], [x, 0.055, -0.02]),
      egg([0.058, 0.044, 0.075], [x, 0.048, 0.09]),
    ], 0.05, 0.006)})`, between(0.018, 0.2)), C.shoe, 0.3);
    s += part(`sole_${side}`, `extrude2d(ellipse2d(0.064, 0.137, at=(${x},-0.042), segs=40), 0, 0.026)`, C.sole);
    for (const j of [0, 1, 2]) {
      s += part(`lace_${side}_${j}`, limb([x - 0.022, 0.093 - j * 0.005, 0.045 + j * 0.024], [x + 0.022, 0.093 - j * 0.005, 0.045 + j * 0.024], 0.0045), C.sole);
    }
  }
  return s;
}
