// HOW THE NEW TWENTY LIVE IN REEF ROOM 2 (2026-12-27, owner: all 41 kinds at once). Habits: motion/new10.md, motion/new10b.md. Pairs, stops and quarrels run through src/lives.js, sites too;
// two kinds have a way of life of their own here: the mandarin on the rubble and the hawkfish on its corals. Their places come from the real surfaces (tools/tenplaces.mjs), so they always truly stand on something.
import { PLACES } from './tenplaces.js'; import { LIFE12 } from './twelve.js'; import { LIFE40 } from './forty.js';
const R = Math.random, U = (a) => a[0] + R() * (a[1] - a[0]), cl = (v, a, b) => Math.max(a, Math.min(b, v)), wr = (a) => Math.atan2(Math.sin(a), Math.cos(a)), sm = (u) => u * u * (3 - 2 * u);
const SURGEONS = ['clowntang', 'achilles', 'powderblue', 'bluetang'];
export const LIFE10 = {
  moorish: { pair: [110, 18], close: 2.4, hold: 0.2, holdS: [0.8, 2.5] },                 // two or three in line, in no hurry
  masked: { pair: [160, 12], close: 2.2, hold: 0.45, holdS: [3, 11] },                    // inseparable, hang together
  foxface: { pair: [120, 20], close: 2.4, hold: 0.35, holdS: [2, 6] },
  banner: { pair: [120, 16], close: 2.4, hold: 0.4, holdS: [2, 7] },
  bicolor: { pair: [60, 25], close: 2.6, hold: 0.45, holdS: [0.5, 2] },
  flame: { hold: 0.45, holdS: [0.5, 2] },
  tusk: { hold: 0.3, holdS: [1, 3.5] }, parrot: { hold: 0.15, holdS: [1.5, 3] },
  picasso: { hold: 0.35, holdS: [1, 4] }, cowfish: { hold: 0.55, holdS: [2, 7] }, boxfish: { hold: 0.55, holdS: [2, 7] },
  miniata: { hold: 0.75, holdS: [5, 16], cave: true },                                     // the ambusher hangs by the overhang, fins fanning
  moonwrasse: { hold: 0.03, holdS: [0.3, 0.8] }, xmaswrasse: { hold: 0.03, holdS: [0.3, 0.8] },   // never still
  clowntang: { hold: 0.04, holdS: [0.4, 1], terr: { foes: SURGEONS, near: 0.9, home: 2.2, cool: [25, 60], t: [1.1, 2.4] } },   // the bully of the surf
  achilles: { hold: 0.05, holdS: [0.4, 1.2], terr: { foes: SURGEONS, near: 0.7, home: 1.6, cool: [40, 90], t: [1, 2] } },
  sweetlips: { site: { kinds: ['tablec', 'elk', 'lbrain', 'staghorn'], up: [0.5, 0.95], r: 0.9, dart: [40, 120], chase: [1e8, 1e9] } },   // by day they hang over a table coral in a loose group
  banggai: { site: { at: 'bta', kinds: [], up: [0.9, 2.6], r: 2.2, dart: [6, 20], chase: [60, 160] } },      // over the anemone they shelter in
};
Object.assign(LIFE10, LIFE12, LIFE40);   // the twelve of 2026-12-30 (motion/new12.md)
export const PLACE = PLACES;
export const LOG10 = { hops: 0, darts: 0, pecks: 0 };
function still(f, dt, S, g, v) { f.lift = 0; f.gait = Math.max(0.03, v / f.sp.beh.speed); f.speed = Math.max(v, 0.005); S.stroke(f, g.md, f.sp.beh, dt, 0, 0, 0); f.speed = Math.max(v, 0.005); f.home = S.tank; f.tgt.copy(f.pos); }
function turn(f, dt, yaw, max) { const y0 = f.yaw; f.yawRate += (cl(wr(yaw - f.yaw) * 4, -max, max) - f.yawRate) * Math.min(1, dt * 7); f.yaw = wr(f.yaw + f.yawRate * dt); return Math.abs(wr(yaw - y0)); }
// a big fish coming close, or a tap on the glass
const alarm = (f, S) => { if (f.scared > 0) return true; for (const o of S.all) { if (o === f || !o.home || o.size < f.size * 2.2 || o.speed < 0.05) continue; const x = f.pos.x - o.pos.x, y = f.pos.y - o.pos.y, z = f.pos.z - o.pos.z, d = Math.hypot(x, y, z); if (d < 0.16 + o.size * 0.5 && (x * Math.cos(o.yaw) - z * Math.sin(o.yaw)) / (d || 1) > 0.6) return true; } return false; };

// MANDARIN: stands on its pelvic fans, looks about, pecks, then a small hop to the next place it can stand on
export function mandarin(f, dt, S, g) {
  const M = PLACES.mandarin; if (!M || !M.p.length) return; const s = f.size, h0 = 0.33 * s; let N = f.mn;
  if (!N) { const k = Math.floor(R() * M.p.length); N = f.mn = { at: k, last: -1, m: 'sit', t: 1 + R() * 3, up: 0 }; f.pos.set(M.p[k][0], M.p[k][1] + h0, M.p[k][2]); f.pitch = 0.02; }
  N.t -= dt; const P = M.p[N.at]; let v = 0, py = 0.02; f.spread = 1;
  if (N.m === 'sit') { f.pos.y += (P[1] + h0 - f.pos.y) * Math.min(1, dt * 8);
    if (N.t < 0) { const go = M.n[N.at].filter((j) => j !== N.last || M.n[N.at].length === 1); if (R() < 0.45 || !go.length) { N.m = 'peck'; N.t = N.d = 0.55 + R() * 0.5; LOG10.pecks++; } else { const ah = go.map((j) => [Math.cos(wr(Math.atan2(-(M.p[j][2] - P[2]), M.p[j][0] - P[0]) - f.yaw)) + R() * 1.4, j]).sort((a, b) => b[0] - a[0]); N.last = N.at; N.at = ah[0][1]; N.m = 'turn'; N.from = [f.pos.x, f.pos.y, f.pos.z]; N.t = 2.5; } } turn(f, dt, f.yaw, 1); }
  else if (N.m === 'peck') { py = -0.32 * Math.sin(Math.PI * cl(1 - N.t / N.d, 0, 1)); if (N.t < 0) { N.m = 'sit'; N.t = 0.5 + R() * 2.6; } turn(f, dt, f.yaw, 1); }
  else { const Q = M.p[N.at], F = N.from, dx = Q[0] - F[0], dz = Q[2] - F[2], D = Math.hypot(dx, dz) || 1e-3, yw = Math.atan2(-dz, dx), off = turn(f, dt, yw, 2.4);
    if (N.m === 'turn') { if (off < 0.35 || N.t < 0) { N.m = 'hop'; N.u = 0; N.d = D / (s * (1.3 + R() * 0.7)) + 0.25; N.r = s * (0.2 + R() * 0.6); LOG10.hops++; } }
    else { N.u = Math.min(1, N.u + dt / N.d); const e = sm(N.u); f.pos.set(F[0] + dx * e, F[1] + (Q[1] + h0 - F[1]) * e + N.r * Math.sin(Math.PI * N.u), F[2] + dz * e); v = D / N.d * 6 * N.u * (1 - N.u); py = 0.2 * Math.cos(Math.PI * N.u) * Math.sin(Math.PI * Math.min(1, N.u * 4) / 2); f.spread = 0.6; if (N.u >= 1) { N.m = 'sit'; N.t = 0.8 + R() * 3.2; } } }
  f.pitch += (py - f.pitch) * Math.min(1, dt * 6); f.roll *= Math.exp(-dt * 4); f.scared = Math.max(0, f.scared || 0); still(f, dt, S, g, v);
}

// HAWKFISH: perches on a coral head, propped on its side fins, eyes about; now and then a quick dart to another perch, or up and back
export function hawkfish(f, dt, S, g) {
  const H = PLACES.hawk; if (!H || !H.length) return; const s = f.size, h0 = 0.2 * s; let N = f.hk;
  if (!N) { const c = [...new Set(H.map((q) => q[4] + Math.round(q[0] / 1.3)))], mine = H.filter((q) => q[4] + Math.round(q[0] / 1.3) === c[f.i % c.length]); N = f.hk = { L: mine, at: 0, m: 'sit', t: 3 + R() * 6 }; const q = mine[0]; f.pos.set(q[0], q[1] + h0, q[2]); f.yaw = q[3]; }
  N.t -= dt; const P = N.L[N.at]; let v = 0, py = 0.10; f.spread = 1;
  if (N.m === 'sit') { N.cd = (N.cd || 0) - dt; if (N.cd < 0 && alarm(f, S)) { N.t = -1; N.cd = 8; } f.pos.y += (P[1] + h0 - f.pos.y) * Math.min(1, dt * 8);
    if (N.t < 0) { const o = S.all.find((q) => q !== f && q.hk && q.hk.L === N.L), far = N.L.map((q, i) => [Math.hypot(q[0] - P[0], q[2] - P[2]), i]).filter((q) => q[1] !== N.at && (!o || o.hk.at !== q[1])); const back = R() < 0.35 || !far.length; N.from = [f.pos.x, f.pos.y, f.pos.z]; if (!back) N.at = far[Math.floor(R() * far.length)][1]; const Q = N.L[N.at]; N.m = 'dart'; N.u = 0; N.r = s * (back ? 1.6 + R() * 1.6 : 0.8 + R() * 0.8); const D = Math.max(0.05, Math.hypot(Q[0] - N.from[0], Q[2] - N.from[2])); N.D = D; N.d = (D + N.r * 2) / (s * 7) + 0.12; N.yw = back ? f.yaw + (R() - 0.5) * 2 : Math.atan2(-(Q[2] - N.from[2]), Q[0] - N.from[0]); LOG10.darts++; }
    turn(f, dt, N.face === undefined ? P[3] : N.face, 1.6); }
  else { const Q = N.L[N.at], F = N.from; N.u = Math.min(1, N.u + dt / N.d); const e = sm(N.u); f.pos.set(F[0] + (Q[0] - F[0]) * e, F[1] + (Q[1] + h0 - F[1]) * e + N.r * Math.sin(Math.PI * N.u), F[2] + (Q[2] - F[2]) * e); v = (N.D + 2 * N.r) / N.d * 4 * N.u * (1 - N.u) * 1.2; turn(f, dt, N.u < 0.6 ? N.yw : Q[3], 9); py = 0.55 * Math.cos(Math.PI * N.u) * Math.min(1, N.u * 6) * Math.min(1, (1 - N.u) * 6); f.spread = 0.5; if (N.u >= 1) { N.m = 'sit'; N.t = 4 + R() * 14; N.face = Q[3] + (R() < 0.5 ? 0 : Math.PI) * 0; } }
  f.pitch += (py - f.pitch) * Math.min(1, dt * 9); f.roll *= Math.exp(-dt * 4); still(f, dt, S, g, v);
}
export const OWN10 = { mandarin, hawkfish };
