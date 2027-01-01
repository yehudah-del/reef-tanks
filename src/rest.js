// ONE REST RULE FOR CORALS (owner 2026-11-24: "last session you had to resize things so you just pushed things into the rocks. there are
// probably like 18000 overriding codes about this design. but this can't be! if you just push down things get buried and lose their shape").
// Why corals were buried: world.js seats every colony in two pushes down: add() sinks it 6-24 % of its size along the slope, then the ring
// sink (seated) lowers it until the LOWEST of 8 points under its base ring touches, up to 25 % of its height. On a slope or a bumpy top the
// uphill side goes under; a dome (brain, maze, favia) went up to fully inside the rock (tools/buried.mjs, seed 7: brains p50 33 %, maze
// p50 64 %, three colonies 100 % = invisible).
// Now, once the real shapes are loaded, every colony RESTS by its own surface points (not a ring or a centre point):
//   1. lifted just enough that at most 3 % of the body above its foot (lowest 8 % of its height) is under the ground;
//   2. it must still stand on something: its lowest point within 1 cm of the ground and at most 35 % of the foot floating more than
//      3 cm + 4 % of its height;
//   3. if the foot would float, it leans to the slope under its foot (fitted plane, at most 35 deg) and tries again;
//   4. if it still cannot rest there it tries spots nearby (up to 30 cm, not into another colony), leaning there too;
//   5. only if nothing nearby works it is left out (a buried or floating coral is worse than none).
// Wall colonies (ARRANGE rule 9, grown out of vertical faces) and elkhorns (own seat, world.js elkSeatFinal) are not touched.
// window.REST_DBG: before / after buried shares and what happened to each colony. ?rest=0 = old seating.
import * as THREE from 'three';
import { tileAt, fishFloor, rebakeDarkness, AUTHORED, sandY } from './world.js';
import { ANS, print, log } from './answers.js';
import { REEF } from './reefdesign.js';
import { fansClash, fanScale } from './fanclear.js';

const FOOT = 0.08, BURY_MAX = 0.04, TILT_MAX = 35 * Math.PI / 180;
// NO BASE OVER AN EDGE (owner 2026-12-04: "sometimes the base of corals go over the edge of the rock and looks very unnatural"): the foot test
// above saw only the lowest 8 % and let 35 % of it float, so a dome or cup half off a rim passed (tools/overhang.mjs: 6/7/11 colonies of seeds
// 7/3/11 had > 15 % of the base over air). Now the BASE = lowest 30 % of the height; a base point hangs when the ground under it lies more than
// max(4 cm, 12 % of the height) below the colony's lowest point; at most OVER_MAX of the base may hang (else lean / move inward / leave out).
const BASE_H = 0.3, OVER_MAX = new URLSearchParams(location.search).has('overmax') ? +new URLSearchParams(location.search).get('overmax') : 0.1;
const _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), _t = new THREE.Matrix4(), _v = new THREE.Vector3(), _u = new THREE.Vector3(), _n = new THREE.Vector3(), _q = new THREE.Quaternion(), _qi = new THREE.Quaternion();

function samples(geo) {   // up to 260 surface points of the model (local space), its foot mask and its base mask
  if (geo._restPts) return geo._restPts; const P = geo.attributes.position, step = Math.max(1, Math.floor(P.count / 260)), pts = []; let y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < P.count; i += step) { const y = P.getY(i); pts.push(P.getX(i), y, P.getZ(i)); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  // a coral with thousands of twigs on one thin stalk (tabl6) had no sampled point in its foot and was left out as 'floating': its real foot corners are added
  { const yf = y0 + FOOT * (y1 - y0); let n = 0; for (let k = 1; k < pts.length; k += 3) if (pts[k] < yf) n++; if (n < 3) { const f = []; for (let i = 0; i < P.count; i++) if (P.getY(i) < yf) f.push(i); const st = Math.max(1, Math.floor(f.length / 16)); for (let j = 0; j < f.length; j += st) pts.push(P.getX(f[j]), P.getY(f[j]), P.getZ(f[j])); } }
  const foot = [], base = []; for (let k = 0; k < pts.length; k += 3) { foot.push(pts[k + 1] < y0 + FOOT * (y1 - y0)); base.push(pts[k + 1] < y0 + BASE_H * (y1 - y0)); }
  return (geo._restPts = { pts, foot, base, H: y1 - y0 });
}
function judge(S, M) {   // where the colony's points are against the ground, for matrix M: lift needed, then foot contact after that lift
  const e = M.elements, n = S.pts.length / 3, sy = Math.hypot(e[4], e[5], e[6]), H = S.H * sy, need = [], W = new Float32Array(n * 4); let buried0 = 0, body = 0;
  for (let k = 0; k < n; k++) { _v.set(S.pts[k * 3], S.pts[k * 3 + 1], S.pts[k * 3 + 2]).applyMatrix4(M); const g = fishFloor(_v.x, _v.z, _v.y);
    W[k * 4] = _v.x; W[k * 4 + 1] = _v.y; W[k * 4 + 2] = _v.z; W[k * 4 + 3] = g;
    if (!S.foot[k]) { body++; need.push(g + 0.005 - _v.y); if (g > _v.y + 0.01) buried0++; } }
  need.sort((a, b) => a - b); const lift = Math.max(0, need.length ? need[Math.min(need.length - 1, Math.floor(need.length * (1 - BURY_MAX)))] : 0);
  let fN = 0, fFloat = 0, minGap = Infinity;
  for (let k = 0; k < n; k++) { if (!S.foot[k]) continue; fN++; const gap = W[k * 4 + 1] + lift - W[k * 4 + 3]; minGap = Math.min(minGap, gap); if (gap > 0.03 + 0.04 * H) fFloat++; }
  let yl = Infinity, yh = -Infinity; for (let k = 0; k < n; k++) { yl = Math.min(yl, W[k * 4 + 1]); yh = Math.max(yh, W[k * 4 + 1]); }   // base in WORLD height (a leaned colony's own lowest 30 % is not what the eye sees as its base)
  const Hw = yh - yl, D = Math.max(0.04, 0.12 * Hw); let bN = 0, bOver = 0; for (let k = 0; k < n; k++) { if (W[k * 4 + 1] > yl + BASE_H * Hw) continue; bN++; if (yl + lift - fishFloor(W[k * 4], W[k * 4 + 2], W[k * 4 + 1] + lift + 0.02) > D) bOver++; }   // judged AFTER the lift
  const over = bN ? bOver / bN : 0;
  return { lift, H, W, n, over, buried0: body ? buried0 / body : 0, float: fN ? fFloat / fN : 0, minGap, ok: over <= OVER_MAX && (minGap < 0.01 + 1e-6 || fN === 0 ? (fN ? fFloat / fN : 0) <= 0.35 : false) };
}
function lean(S, M, J) {   // tilt toward the plane under the foot (least squares through the ground at the foot points), about the foot's centre
  let cx = 0, cz = 0, cy = 0, c = 0; for (let k = 0; k < J.n; k++) if (S.foot[k]) { cx += J.W[k * 4]; cz += J.W[k * 4 + 2]; cy += J.W[k * 4 + 1]; c++; }
  if (c < 6) return null; cx /= c; cz /= c; cy /= c;
  let sxx = 0, sxz = 0, szz = 0, sxg = 0, szg = 0, mg = 0; for (let k = 0; k < J.n; k++) if (S.foot[k]) mg += J.W[k * 4 + 3]; mg /= c;
  for (let k = 0; k < J.n; k++) if (S.foot[k]) { const x = J.W[k * 4] - cx, z = J.W[k * 4 + 2] - cz, g = J.W[k * 4 + 3] - mg; sxx += x * x; sxz += x * z; szz += z * z; sxg += x * g; szg += z * g; }
  const det = sxx * szz - sxz * sxz; if (Math.abs(det) < 1e-9) return null;
  const a = (sxg * szz - szg * sxz) / det, b = (szg * sxx - sxg * sxz) / det; _n.set(-a, 1, -b).normalize();
  const e = M.elements; _u.set(e[4], e[5], e[6]).normalize(); _q.setFromUnitVectors(_u, _n); const ang = 2 * Math.acos(Math.min(1, Math.abs(_q.w)));
  if (ang < 0.02) return null; if (ang > TILT_MAX) _q.copy(_qi.identity().slerp(_q, TILT_MAX / ang));
  _r.makeRotationFromQuaternion(_q); _t.makeTranslation(cx, cy, cz).multiply(_r).multiply(_m.makeTranslation(-cx, -cy, -cz));
  return _t.clone().multiply(M);
}
export function restCorals(world) {
  if (new URLSearchParams(location.search).get('rest') === '0') return null;
  const t = tileAt(0, 0), ok = (window.MASS_DBG && window.MASS_DBG.ok) || [], geoOf = {}, CofO = new Map(ok.map((o, i) => [o, t.kept && t.kept[i]]));   // MASS_DBG.ok[i] = tile.kept[i] (world.js): the colony objects the shade field is baked from
  for (const kind in world.scan || {}) for (const e of world.scan[kind]) if (e.near && e.near.geometry && e.near.geometry.attributes.position && e.near.geometry.attributes.position.count > 30) { geoOf[e.src] = e.near.geometry; geoOf[e.src + 'x'] = e.nearX.geometry; }
  // SAVED (src/answers.js): the same reef going in = the same places coming out
  const K0 = ANS.on ? Object.keys(t.inst).sort() : [], ok0 = ANS.on ? ok.slice() : null, FP = ANS.on ? print(K0.flatMap((k) => [t.inst[k].n, ...t.inst[k].m.slice(0, t.inst[k].n * 16)]).concat(ok.flatMap((o) => [o[0], o[1], o[2], o[3], o[4], o[6]]), Object.keys(geoOf).sort().flatMap((k) => [geoOf[k].attributes.position.count]))) : 0;
  if (ANS.d) { const R = ANS.d.rest; if (R.fp === FP) { let q = 0; for (const k of K0) { const n = t.inst[k].n * 16, m = t.inst[k].m; for (let i = 0; i < n; i++) m[i] = ANS.d.m[q + i]; q += n; }
      const kk = t.kept, o2 = [], c2 = []; for (const [i, a, b, y, x, cy, z] of R.ok) { const o = ok[i], C = kk && kk[i]; o[0] = a; o[1] = b; o[6] = y; o2.push(o); if (C) { C.x = x; C.y = cy; C.z = z; c2.push(C); } } ok.length = 0; ok.push(...o2); if (kk) { kk.length = 0; kk.push(...c2); }
      window.FAN_CLASH = R.fan; rebakeDarkness(); window.REST_DBG = R.dbg; return R.dbg; } log('rest: no match'); }
  const D = { lifted: 0, leaned: 0, dropped: 0, kept: 0, wall: 0, before: [], after: [], log: [] };
  for (const key in t.inst) {
    if (/^(elk|rock|stone|carpet|bommie|mush)/.test(key)) continue;
    const geo = geoOf[key] || (world.meshes[key] && world.meshes[key].geometry); if (!geo || !geo.attributes || !geo.attributes.position || geo.attributes.position.count < 30) continue;
    const S = samples(geo), a = t.inst[key];
    for (let i = 0; i < a.n; i++) {
      const M = new THREE.Matrix4().fromArray(a.m, i * 16), e = M.elements; if (Math.hypot(e[0], e[1], e[2]) < 1e-6) continue;
      const o = ok.find((q) => Math.abs(q[0] - e[12]) < 0.03 && Math.abs(q[1] - e[14]) < 0.03);
      if (o && o[8]) { D.wall++; continue; }
      let J = judge(S, M), M2 = M, how = 'lift'; D.before.push(J.buried0);
      if (!J.ok) { const L = lean(S, M, J); if (L) { const J2 = judge(S, L); if (J2.ok || J2.float + J2.over + J2.lift / Math.max(0.05, J2.H) < J.float + J.over + J.lift / Math.max(0.05, J.H)) { J = J2; M2 = L; how = 'lean'; } } }
      if (!J.ok) {   // nearby spots: 12 directions x 10 / 20 / 30 cm, same height over the ground, not into another kept colony
        const g0 = fishFloor(e[12], e[14], e[13] + 0.05), rl = o ? o[2] : 0.15; let found = null;
        for (const d of [0.1, 0.2, 0.3, 0.4]) { for (let j = 0; j < 12 && !found; j++) { const ang = j / 12 * 6.2832 + d * 3, nx = e[12] + Math.cos(ang) * d, nz = e[14] + Math.sin(ang) * d;
            if (ok.some((q) => q !== o && Math.hypot(q[0] - nx, q[1] - nz) < (q[2] + rl) * 0.8)) continue;
            const Ms = M.clone(); Ms.elements[12] = nx; Ms.elements[14] = nz; Ms.elements[13] += fishFloor(nx, nz, e[13] + 0.05) - g0;
            let Js = judge(S, Ms), Mm = Ms, hw = 'move'; if (!Js.ok) { const L = lean(S, Ms, Js); if (L) { const J2 = judge(S, L); if (J2.ok) { Js = J2; Mm = L; hw = 'move+lean'; } } }
            if (Js.ok) found = [Js, Mm, hw]; }
          if (found) break; }
        if (found) { [J, M2, how] = found; if (o) { o[0] = M2.elements[12]; o[1] = M2.elements[14]; } }
      }
      if (!J.ok) { for (let k = 0; k < 16; k++) a.m[i * 16 + k] = 0; a.m[i * 16 + 15] = 1; if (o) { const C = CofO.get(o); if (C && t.kept) { const ci = t.kept.indexOf(C); if (ci >= 0) t.kept.splice(ci, 1); } ok.splice(ok.indexOf(o), 1); } D.dropped++; if (J.over > OVER_MAX) D.overDrop = (D.overDrop || 0) + 1; D.log.push([key, 'drop', +J.float.toFixed(2), +(J.lift / Math.max(0.01, J.H)).toFixed(2), +J.over.toFixed(2)]); continue; }
      M2 = M2.clone(); M2.elements[13] += J.lift; M2.toArray(a.m, i * 16);
      if (AUTHORED) { const x = M2.elements[12], z = M2.elements[14], bk = REEF.bed[key.replace(/[^a-z].*$/, '')] || 0; if (bk && fishFloor(x, z, 50) < sandY(x, z) + 0.02) { a.m[i * 16 + 13] -= bk * J.H; D.bedded = (D.bedded || 0) + 1; } else if (J.H < 0.5) a.m[i * 16 + 13] -= ((REEF.bedRock || {})[key.replace(/[^a-z].*$/, '')] || 0) * J.H; }   // bedRock: a scan's flat cut base on a rock's peak goes into the rock (tower bush)
   // DESIGNED REEF: bedded in open sand (reefdesign.js bed); D.after below = before bedding
      if (o) { o[6] += M2.elements[13] - e[13]; const C = CofO.get(o); if (C) { C.x = o[0]; C.z = o[1]; C.y = o[6]; } }
      D.kept++; if (how.includes('lean')) D.leaned++; if (how.startsWith('move')) D.moved = (D.moved || 0) + 1; if (J.lift > 0.005) D.lifted++;
      { const Jf = judge(S, M2); D.after.push(Jf.buried0); (D.fin || (D.fin = [])).push([key, +M2.elements[12].toFixed(2), +M2.elements[14].toFixed(2), +Jf.over.toFixed(2), how]); } D.log.push([key, how, +(J.lift / Math.max(0.01, J.H)).toFixed(2)]);
    }
  }
  // SEA FANS NEVER CROSS (owner 2026-11-25): after every lean and move above, any two fans whose nets cross or come closer than sway +
  // shells allow (src/fanclear.js) lose the smaller one. window.FAN_CLASH lists what went (tools/fancross.mjs seeds).
  { const a = t.inst.fan, gone = []; if (a) { const live = []; for (let i = 0; i < a.n; i++) { const m = Array.from(a.m.slice(i * 16, i * 16 + 16)); if (Math.hypot(m[0], m[1], m[2]) > 1e-6) live.push([i, m]); }
      live.sort((x, y) => fanScale(y[1]) - fanScale(x[1]));   // biggest first: it stays
      const kept = []; for (const [i, m] of live) { const c = kept.map((k) => fansClash(k, m)).find(Boolean);
        if (!c) { kept.push(m); continue; }
        for (let k = 0; k < 16; k++) a.m[i * 16 + k] = 0; a.m[i * 16 + 15] = 1; gone.push([+m[12].toFixed(2), +m[14].toFixed(2), +(c.gap * 100).toFixed(1)]); D.dropped++;
        const o = ok.find((q) => Math.abs(q[0] - m[12]) < 0.03 && Math.abs(q[1] - m[14]) < 0.03); if (o) { const C = CofO.get(o); if (C && t.kept) { const ci = t.kept.indexOf(C); if (ci >= 0) t.kept.splice(ci, 1); } ok.splice(ok.indexOf(o), 1); } } }
    window.FAN_CLASH = gone; }
  const pc = (A, k) => { const s = A.slice().sort((x, y) => x - y); return s.length ? +s[Math.min(s.length - 1, Math.floor(s.length * k))].toFixed(3) : null; };
  D.summary = { before_p50: pc(D.before, 0.5), before_p90: pc(D.before, 0.9), before_max: pc(D.before, 1), after_p50: pc(D.after, 0.5), after_p90: pc(D.after, 0.9), after_max: pc(D.after, 1) };
  if (ANS.rec) { const M = []; for (const k of K0) for (let i = 0; i < t.inst[k].n * 16; i++) M.push(t.inst[k].m[i]); ANS.rec.rest = { fp: FP, mats: M, ok: ok.map((o, i) => { const C = t.kept && t.kept[i] || {}; return [ok0.indexOf(o), o[0], o[1], o[6], C.x, C.y, C.z]; }), fan: window.FAN_CLASH, dbg: D }; window.ANS_REC = ANS.rec; }
  rebakeDarkness();   // the shade field from the colonies' FINAL places
  window.REST_DBG = D; return D;
}
