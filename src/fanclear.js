// SEA FANS NEVER CROSS (owner 2026-11-25, screenshot of two fans in an X: "these fans bend into each other you can't have that happen").
// Cause: the pair partner stood 6 % of the height behind, turned 18 deg, so the two sheets always crossed ~1/4 of the width from the
// trunk; and the rest rule (src/rest.js) can then lean each fan up to 35 deg on its own. This measures two placed fans as what they
// are: the photo sheet (fan() in corals.js, shape fanZ below) over its opaque cells (src/fan_thick.js), and gives the
// smallest gap through A's face from B's net, in metres, or -1 if B's net is on both sides of A (they cross).
// Margin for "too close": both fans sway (tip +-3.5 % of height through the face, own phase each) and carry shells
// (12 px / 1024 = 1.2 % of height each side), so they need FAN_GAP_K x (sA + sB) between them.
// Pure math (16-number column-major matrices like THREE.Matrix4.elements), so tools/fancross.mjs runs the same test.
import { FAN_H } from './fan_thick.js';

export const FAN_GAP_K = 0.05;
const A_ = 772 / 1024, X0 = -A_ / 2 + (0.5 - 0.459) * A_;   // FAN in corals.js
// THE FAN'S SHAPE through its face (one home: fan() in corals.js builds from it, this file measures with it). x = local x, yb = 0 (foot)
// .. 1 (top). Gentle bend (old prop numbers) + DEPTH (owner 2026-11-30: "i still see 0 thickness, you just made the 2 veins thicker"):
// the net undulates in broad waves, ~1.5 across the width, their crests drifting with height, amplitude FAN_DEPTH x height, growing
// from the single stem at the foot to full by 30 % up. Side-on the fan is then a lattice band 2 x FAN_DEPTH deep, not a line.
// NOT MEASURED (no free photo shows this fan side-on): the owner's eye sets it; ?fandepth=<k> to try (0 = the flat sheet).
export const FAN_DEPTH = (() => { const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('fandepth') : null; return q !== null && q !== '' ? +q : 0.04; })();
export function fanZ(x, yb) {
  const u = (x - X0) / A_, ramp = Math.min(1, Math.max(0, yb / 0.3)), a = FAN_DEPTH * ramp * ramp * (3 - 2 * ramp);
  return 0.22 * x * x + 0.05 * Math.sin(yb * 5) + a * Math.sin(6.2832 * (1.5 * u + 0.35 * yb) + 0.9 * Math.sin(4.1 * yb + 1.3));
}
const bend = fanZ;
const PTS = [];   // local points of the opaque cells (centre + 4 corners at 1/4 in), y = local (after the -0.03 shift)
for (let cy = 0; cy < FAN_H.gy; cy++) for (let cx = 0; cx < FAN_H.gx; cx++) if (FAN_H.cells[cy][cx] > 0)
  for (const [i, j] of [[0.5, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
    const x = X0 + (cx + i) / FAN_H.gx * A_, yb = 1 - (cy + j) / FAN_H.gy; PTS.push(x, yb - 0.03, bend(x, yb));
  }
const opaqueAt = (x, y) => { const cx = Math.floor((x - X0) / A_ * FAN_H.gx), cy = Math.floor((1 - (y + 0.03)) * FAN_H.gy); return cx >= 0 && cy >= 0 && cx < FAN_H.gx && cy < FAN_H.gy && FAN_H.cells[cy][cx] > 0; };
export const fanScale = (m) => Math.hypot(m[4], m[5], m[6]);

export function fanGap(mA, mB) {   // metres; -1 = crossing
  const sA = fanScale(mA), sB = fanScale(mB);
  if (Math.hypot(mA[12] - mB[12], mA[13] - mB[13], mA[14] - mB[14]) > (sA + sB) * 1.1) return Infinity;
  let pos = false, neg = false, min = Infinity;
  for (let k = 0; k < PTS.length; k += 3) {
    const lx = PTS[k], ly = PTS[k + 1], lz = PTS[k + 2];
    const wx = mB[0] * lx + mB[4] * ly + mB[8] * lz + mB[12] - mA[12], wy = mB[1] * lx + mB[5] * ly + mB[9] * lz + mB[13] - mA[13], wz = mB[2] * lx + mB[6] * ly + mB[10] * lz + mB[14] - mA[14];
    const q = 1 / (sA * sA), x = (mA[0] * wx + mA[1] * wy + mA[2] * wz) * q, y = (mA[4] * wx + mA[5] * wy + mA[6] * wz) * q, z = (mA[8] * wx + mA[9] * wy + mA[10] * wz) * q;
    if (!opaqueAt(x, y)) continue;
    const d = (z - bend(x, y + 0.03)) * sA; if (d > 0) pos = true; else neg = true; min = Math.min(min, Math.abs(d));
  }
  return pos && neg ? -1 : min;
}
export const fansClash = (mA, mB) => { const g = Math.min(fanGap(mA, mB), fanGap(mB, mA)); return g < FAN_GAP_K * (fanScale(mA) + fanScale(mB)) ? { gap: g } : null; };
