// LIGHT CARPET SHEET (Fable Part 1, 2026-11-16): the traced-rim loft of carpet() ('rim loft' branch, src/corals.js) as one
// thin sheet, no thickness, no shells. Plain math, no three.js, so the page (corals.js carpetLight) and the bake tool
// (tools/carpet_dump.mjs -> tools/carpet_bake.py) build the SAME vertices.
// Columns run from the stalk-top ring (radius RC, D below the rim plane) out flat, over the crest via-point, to the rim
// (motion/carpet-rim.json / src/coral_carpet_rim.js, traced on ref/target/carpet.png). Disc radius 1, y up.
// Returns { K, J, top: [(K+1) x J] of [x, y, z], uv: same shape [u, v] (the sheet's own map: material angle + radius,
// u,v = 0.5 + UVR x rest position), stalk: angle per column (must rise monotonically) }.
export const UVR = 0.48;   // uv radius of the rim; the fringe strip reaches 1.04 x this (stays inside 0..1)
// flat = FABLE'S FALLBACK (step 2, 2026-11-16): the traced rim turns back in angle across the slit (cavity edges, beak tip,
// hidden part: columns reach the rim at 81, 22, 68 deg in a row), so radial columns cross. flat replaces the notch's rim
// points by a straight run from the last plain point before it to the first after it (angle, radius and height blended,
// no crest via): the beak flap lies flat in the disc, no overhang, no cavity.
export function carpetSheet(RIM0, NOTCH0, { K = 10, J = 48, RC = 0.2, D = 0.08, flat = true } = {}) {
  const RIM = flat && NOTCH0 ? flatNotch(RIM0, NOTCH0) : RIM0, NR = RIM.length, NOTCH = flat ? null : NOTCH0;
  let s2 = 0; for (let i = 0; i < NR; i++) { const p = RIM[i], q = RIM[(i + 1) % NR]; s2 += p[0] * q[1] - q[0] * p[1]; }
  const ccw = s2 > 0, RP = ccw ? RIM : RIM.slice().reverse();
  const nt = NOTCH ? (ccw ? NOTCH : [NR - NOTCH[1], NR - NOTCH[0]]) : [NR, NR];
  const cr1 = (p0, p1, p2, p3, u) => 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
  const g3 = (A, f) => { const s = f * NR, i = Math.floor(s), u = s - i, g = (k) => A[((k % NR) + NR) % NR];
    return [0, 1, 2].map((c) => cr1(g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c], u)); };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  // crest via-point per rim point (left lobe); others: a point on a smooth flared curve from the stalk to the rim
  const VIA = RP.map((p) => {
    if (p[4] != null) return [p[4], p[5], p[6]];
    const t = Math.atan2(p[1], p[0]), P0 = [RC * Math.cos(t), -D, RC * Math.sin(t)], P2 = [p[0], p[2], p[1]];
    const P1 = add(P0, [Math.cos(t), 0, Math.sin(t)], len(sub(P2, P0)) * 0.3), u = 0.6;
    const q = add(add(mul(P0, (1 - u) * (1 - u)), P1, 2 * u * (1 - u)), P2, u * u); return [q[0], q[2], q[1]];
  });
  // stalk angle under each rim point: its plan angle, carried straight across the notch, unwrapped (keeps going round)
  const plan = RP.map((p) => Math.atan2(p[1], p[0])), sa = plan.slice();
  { const a0 = plan[nt[0] - 1], a1 = a0 + Math.atan2(Math.sin(plan[nt[1] % NR] - a0), Math.cos(plan[nt[1] % NR] - a0));
    for (let i = nt[0]; i < nt[1]; i++) sa[i] = a0 + (a1 - a0) * (i - nt[0] + 1) / (nt[1] - nt[0] + 1); }
  const unw = [sa[0]]; for (let i = 1; i < NR; i++) { let v = sa[i]; while (v < unw[i - 1] - 3.2) v += 6.283; while (v > unw[i - 1] + 3.2) v -= 6.283; unw.push(v); }
  const stalkAt = (f) => { const s = f * NR, i = Math.floor(s) % NR, u = s - Math.floor(s), a = unw[i], b = i + 1 < NR ? unw[i + 1] : unw[0] + 6.283 * Math.sign(unw[NR - 1] - unw[0]); return a + (b - a) * u; };
  const top = [], uv = [], stalk = [];
  for (let j = 0; j < J; j++) stalk.push(stalkAt(j / J));
  // column control points + chord lengths (the column's length along the surface)
  const COL = [];
  for (let j = 0; j < J; j++) {
    const f = j / J, [rx, rz, rh] = g3(RP, f), a = stalk[j];
    const P0 = [Math.cos(a) * RC, -D, Math.sin(a) * RC], P2 = [rx, rh, rz];
    const P1 = add(P0, [Math.cos(a), 0, Math.sin(a)], len(sub(P2, P0)) * 0.3);
    const C = g3(VIA, f), pts = [P0, P1, [C[0], C[2], C[1]], P2], cl = [0];
    for (let i = 1; i < 4; i++) cl.push(cl[i - 1] + len(sub(pts[i], pts[i - 1])) + 1e-6);
    COL.push({ pts, cl });
  }
  // SKIN BY SURFACE DISTANCE (2026-11-17): uv radius = UVR x (RC + distance along the column) / (RC + longest column), so a
  // column that climbs (the right lobe's sail) gets texels in proportion to its real length instead of one plan-radius
  // strip stretched up the slope. The rim is no longer a uv circle (shorter columns end inside UVR). tileScale = how much
  // the close-up tile must repeat to keep the old tentacle size on the median (flat) column.
  const Lmax = Math.max(...COL.map((c) => c.cl[3])), Lmed = COL.map((c) => c.cl[3]).sort((p, q) => p - q)[J >> 1];
  const tileScale = (1 - RC) * (RC + Lmax) / Lmed;
  for (let k = 0; k <= K; k++) {
    const u = k / K, row = [], urow = [];   // urow: uv radius fraction for now, made uv below
    for (let j = 0; j < J; j++) {
      const f = j / J, { pts, cl } = COL[j];
      const L = u * cl[3], rr0 = (RC + L) / (RC + Lmax); let i = 1; while (i < 3 && cl[i] < L) i++;
      const gp = (m) => pts[Math.max(0, Math.min(3, m))], w = (L - cl[i - 1]) / (cl[i] - cl[i - 1]);
      const p0 = i - 2 < 0 ? sub(mul(gp(0), 2), gp(1)) : gp(i - 2), p3 = i + 1 > 3 ? sub(mul(gp(3), 2), gp(2)) : gp(i + 1);
      row.push([0, 1, 2].map((c) => cr1(p0[c], gp(i - 1)[c], gp(i)[c], p3[c], w)));
      urow.push(rr0);
    }
    top.push(row); uv.push(urow);
  }
  // SKIN ANGLE BY SURFACE WIDTH (2026-11-17): each column gets uv angle in proportion to its real distance to the next column
  // (mean over the rows), not an equal 1/J: the flattened stretch (Fable's fallback) is half as wide on the surface as its
  // 12 columns' share, and an equal share squeezed the skin sideways into streaks (measured 0.45-0.6 x the median).
  const wcol = []; for (let j = 0; j < J; j++) { let w = 0; for (let k = 1; k <= K; k++) w += len(sub(top[k][(j + 1) % J], top[k][j])) / (RC + (k / K) * 0.8); wcol.push(w); }
  const wsum = wcol.reduce((a, b) => a + b, 0), uang = [0]; for (let j = 1; j < J; j++) uang.push(uang[j - 1] + wcol[j - 1] / wsum);
  for (let k = 0; k <= K; k++) for (let j = 0; j < J; j++) { const r = uv[k][j], t = uang[j] * 6.283185;
    uv[k][j] = [0.5 + UVR * Math.cos(t) * r, 0.5 + UVR * Math.sin(t) * r]; }
  // the flattened sector in column units f (0..1 round the animal; uv angle = uang at the column, see above): its texels are not the picture's
  let flatF = null;
  if (flat && NOTCH0) { const [n0, n1] = NOTCH0, r0 = ccw ? n0 - 1 : NR - 1 - n1, r1 = ccw ? n1 : NR - n0; flatF = [r0 / NR, r1 / NR]; }
  return { K, J, RC, D, top, uv, uang, stalk, flatF, tileScale, Lmax, Lmed };
}
function flatNotch(R, [n0, n1]) {   // n0..n1-1 = the notch's rim indices in trace order (CARPET_RIM_NOTCH, 15..25 here)
  const a = R[n0 - 1], b = R[n1 % R.length], ta = Math.atan2(a[1], a[0]), d = Math.atan2(Math.sin(Math.atan2(b[1], b[0]) - ta), Math.cos(Math.atan2(b[1], b[0]) - ta));
  const ra = Math.hypot(a[0], a[1]), rb = Math.hypot(b[0], b[1]), out = R.map((p) => p.slice());
  for (let i = n0; i < n1; i++) { const u = (i - n0 + 1) / (n1 - n0 + 1), t = ta + d * u, r = ra + (rb - ra) * u;
    out[i] = [r * Math.cos(t), r * Math.sin(t), a[2] + (b[2] - a[2]) * u, 0, null, null, null]; }
  return out;
}
// Flat arrays for one mesh. body = sheet (K x J quads) + mouth cap (J tris, slightly sunk) + stalk (NS quads down to the
// rock); edge = the fringe strip, EDGE x radius past the rim along the sheet's own outward direction (J quads), drawn by its
// own alpha-tested material. lift = the reef's seat offset (corals.js used +0.06). Faces wind so the top faces +y.
export const EDGE = 0.04;
export function carpetMesh(S, { lift = 0.06, NS = 12 } = {}) {
  const { K, J, top, uv, RC, D } = S, pos = [], tuv = [], idx = [], under = [];
  const V = (p, t, u = 0) => { pos.push(p[0], p[1] + lift, p[2]); tuv.push(t[0], t[1]); under.push(u); return pos.length / 3 - 1; };
  const G = top.map((row, k) => row.map((p, j) => V(p, uv[k][j])));
  const quad = (a, b, c, d) => idx.push(a, b, c, b, d, c);
  for (let k = 0; k < K; k++) for (let j = 0; j < J; j++) quad(G[k][j], G[k][(j + 1) % J], G[k + 1][j], G[k + 1][(j + 1) % J]);
  const ctr = V([0, -D - 0.02, 0], [0.5, 0.5]);
  for (let j = 0; j < J; j++) idx.push(ctr, G[0][(j + 1) % J], G[0][j]);
  const st = J / NS, ring = [], foot = [];
  for (let s = 0; s < NS; s++) { const p = top[0][s * st], a = Math.atan2(p[2], p[0]);
    ring.push(V(p, uv[0][s * st], 1)); foot.push(V([Math.cos(a) * RC * 0.8, -D - 0.3, Math.sin(a) * RC * 0.8], uv[0][s * st], 1)); }
  for (let s = 0; s < NS; s++) quad(foot[s], foot[(s + 1) % NS], ring[s], ring[(s + 1) % NS]);
  const body = { pos, uv: tuv, idx, under, tris: idx.length / 3 };
  const ep = [], eu = [], ei = [], er = [], EV = (p, t, r) => { ep.push(p[0], p[1] + lift, p[2]); eu.push(t[0], t[1]); er.push(r); return ep.length / 3 - 1; };   // er: 0 at the rim, 1 at the strip's outer edge (fringe fade; the rim is not a uv circle)
  const inn = [], out = [];
  for (let j = 0; j < J; j++) {
    const p = top[K][j], q = top[K - 1][j], o = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], l = Math.hypot(...o) || 1;
    inn.push(EV(p, uv[K][j], 0));
    out.push(EV([p[0] + o[0] / l * EDGE, p[1] + o[1] / l * EDGE, p[2] + o[2] / l * EDGE], [0.5 + (uv[K][j][0] - 0.5) * (1 + EDGE), 0.5 + (uv[K][j][1] - 0.5) * (1 + EDGE)], 1));
  }
  for (let j = 0; j < J; j++) { const a = inn[j], b = inn[(j + 1) % J], c = out[j], d = out[(j + 1) % J]; ei.push(a, b, c, b, d, c); }
  return { body, edge: { pos: ep, uv: eu, idx: ei, rf: er, tris: ei.length / 3 } };
}
