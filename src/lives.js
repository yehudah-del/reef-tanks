// HOW EACH KIND OF FISH SPENDS ITS TIME (2026-12-23, owner: 'study, really well, both the behaviors and the muscle movements of all the real life fish and compare them to ours';
// studies + sources: motion/study-2026-12-23/). fish.js asks here first where a fish goes next; steering, contact and the swim strokes stay in fish.js. ?lives=0 = as before (A/B).
//  pick:  head into the rock and bite. tilt = angle between body and rock surface (rad), stop = s, gap = s between, bite = s per peck
//  hug:   share of its legs that follow the rock at off = [min, max] body lengths from it;  band = body lengths kept over the floor
//  hold:  chance to stop at the end of a leg, for [s, s], nearly still
//  pair:  [s together, s apart];  circle: they go round each other when they meet again
//  terr:  chases these off its own patch: near = m between them, cool = s between chases;  pose = pitch range held for the cleaner (rad), down = share head-down
import { rockDist, rockOut, fieldReady } from './rockfield.js';
import { caveGap, sandY, caveMouth } from './world.js';
import { W as CUR } from './newfish.js';   // the water's current
const R = Math.random, U = (a) => a[0] + R() * (a[1] - a[0]), wr = (a) => Math.atan2(Math.sin(a), Math.cos(a)), n3 = [0, 0, 0];
const TANGS = ['powderblue', 'yellowtang', 'bluetang'];
export const LIFE = typeof location !== 'undefined' && new URLSearchParams(location.search).get('lives') === '0' ? {} : {
  // regal: within ~1 BL of rock in 4 wild clips; picks 45-80 deg, ~2 s holds, several in 43 s (regal_5631 0-43 s, checked frame by frame 18-22 s)
  regal: { pick: { tilt: [0.85, 1.4], stop: [2, 4.5], gap: [6, 14], bite: 0.9 }, hug: 0.92, off: [0.45, 1.0], band: 0.45, hold: 0.35, holdS: [1, 3.5], pose: [0.35, 0.8], down: 0.5 },
  // emperor: up to 34 bites an event (cited); nearly still ~25 s in emperor_ericsfr
  emperor: { pick: { tilt: [0.7, 1.3], stop: [3, 9], gap: [14, 32], bite: 0.8 }, hug: 0.6, off: [0.6, 1.4], band: 0.6, hold: 0.35, holdS: [1.5, 6], pose: [0.35, 0.8], down: 0.5 },
  // french: ~3 bites a minute, half the time as a pair, circling when they meet (cited)
  french: { pick: { tilt: [0.7, 1.3], stop: [1.5, 3], gap: [24, 44], bite: 1.0 }, hug: 0.45, off: [0.7, 1.8], band: 0.7, hold: 0.3, holdS: [1.5, 5], pair: [55, 50], circle: true, pose: [0.35, 0.8], down: 0.5 },
  // queen, blueface: often in pairs (cited, weak); feeding = the family's
  queenangel: { pick: { tilt: [0.7, 1.3], stop: [2, 5], gap: [12, 28], bite: 0.9 }, hug: 0.6, off: [0.6, 1.4], band: 0.6, hold: 0.3, holdS: [1, 4], pair: [35, 60], pose: [0.35, 0.8], down: 0.5 },
  blueface: { pick: { tilt: [0.7, 1.3], stop: [2, 5], gap: [12, 28], bite: 0.9 }, hug: 0.65, off: [0.5, 1.2], band: 0.55, hold: 0.3, holdS: [1, 4], pair: [35, 60], pose: [0.35, 0.8], down: 0.5 },
  // tangs: numbers of swim.graze (species.js, sources there); until 2026-12-23 that rule left the mouth ~20 cm (median) off the rock. powder blue holds a feeding patch against other tangs (Robertson 1979, snippet)
  powderblue: { pick: { tilt: [0.7, 1.3], stop: [2.5, 8], gap: [2.8, 5], bite: 1.34, step: 0.59 }, hug: 0.4, off: [0.8, 1.8], band: 0.7, hold: 0.1, holdS: [0.8, 2], terr: { foes: TANGS, near: 0.85, home: 1.8, cool: [22, 60], t: [1.1, 2.6] }, pose: [0.5, 1.0], down: 0.6 },
  yellowtang: { pick: { tilt: [0.7, 1.3], stop: [2.5, 8], gap: [2.8, 4.5], bite: 1.48, step: 0.59 }, hold: 0.08, holdS: [0.8, 2], tight: 0.6, pose: [0.5, 1.0], down: 0.6 },
  bluetang: { pick: { tilt: [0.7, 1.3], stop: [2, 5], gap: [12, 26], bite: 1.48, step: 0.59 }, hold: 0.08, holdS: [0.8, 2], tight: 0.55, pose: [0.5, 1.0], down: 0.6 },
};
Object.assign(LIFE, Object.keys(LIFE).length ? {
  // butterflyfish: a pair about 1.7 body lengths apart, within ~1 BL of the coral, short nose-down bites (relatives: Chaetodon fasciatus 5597, semilarvatus 2191, lineolatus 4683)
  longnose: { pick: { tilt: [0.7, 1.35], stop: [1, 3], gap: [5, 12], bite: 0.7 }, hug: 0.75, off: [0.5, 1.4], band: 0.6, hold: 0.22, holdS: [0.6, 2.5], pair: [110, 14], close: 2.4, pose: [0.35, 0.8], down: 0.5 },
  copperband: { pick: { tilt: [0.7, 1.35], stop: [1, 3], gap: [5, 12], bite: 0.7 }, hug: 0.75, off: [0.5, 1.4], band: 0.6, hold: 0.22, holdS: [0.6, 2.5], pair: [110, 14], close: 2.4, pose: [0.35, 0.8], down: 0.5 },
  // triggerfish: 20-80 deg nose-down with the mouth on the bottom for 4-12 s, 0-2 BL off it (relatives: Balistapus undulatus 5376, picasso 6147); alone
  clowntrigger: { pick: { tilt: [0.6, 1.3], stop: [4, 10], gap: [10, 24], bite: 1.2 }, hug: 0.65, off: [0.4, 1.6], band: 0.55, hold: 0.2, holdS: [1, 4], pose: [0.35, 0.8], down: 0.5 },
  queentrigger: { pick: { tilt: [0.6, 1.3], stop: [4, 10], gap: [10, 24], bite: 1.2 }, hug: 0.6, off: [0.4, 1.6], band: 0.55, hold: 0.2, holdS: [1, 4], pose: [0.35, 0.8], down: 0.5 },
  // lionfish: hangs nose-down, fans spread, nearly still, 13 to > 30 s (lionfish_2742: water surface in the picture, so a true 60-90 deg; lion_1353 42-47 s); swims little. stalk = share of its stops
  // SMALL FISH (GAPS-small-fish.md: mostly abstracts and search snippets, no field footage of these three; numbers marked * are our estimates)
  // humbug: a group over ONE branching coral, all dive to it when a big fish comes at them; size ranks, bigger ones higher (cited). blue damsel: tied to a patch, darts out and back (cited)
  // site: kinds = its coral, up = body lengths over the top *, r = spread in body lengths *, dart = s between plankton darts *, chase = s between squabbles *
  humbug: { site: { kinds: ['staghorn', 'finger', 'acup', 'wbush'], up: [2.2, 4.2], r: 2.2, dart: [2, 7], chase: [35, 90] }, band: 0.6 },
  bluedamsel: { site: { kinds: ['finger', 'staghorn', 'acup', 'wbush', 'cupc'], up: [2, 4], r: 4, dart: [1.5, 5], chase: [25, 70] }, band: 0.6 },
  // gramma: lives at the cave, belly to the nearest rock, upside down under ledges (FishBase, cited)
  gramma: { hug: 0.9, off: [0.6, 1.3], band: 0.6, hold: 0.6, holdS: [2, 7], roll: true, cave: true },
  lionfish: { hug: 0.55, off: [0.5, 1.3], band: 0.6, stalk: 0.6, stalkS: [14, 36], stalkP: [1.0, 1.35], hangS: [9, 22], pose: [0.2, 0.5], down: 0.6 },
} : {});
// 2026-12-23, owner on v237: 'they spend time crashing into the reef'. Measured (tools/fishhealth.mjs): noses on the rock 2-13 % of the time (0 % before) and three times as many steep tilts: feeding read as
// crashing. Big fish swim in open water again: no head-first feeding, no legs tight along the rock, no lionfish hanging on its head. Tangs feed now and then, shallow, mouth just clear. ?crash=1 = v237.
if (typeof location === 'undefined' || new URLSearchParams(location.search).get('crash') !== '1') for (const id in LIFE) { const L = LIFE[id]; if (L.site || L.roll) continue; delete L.band; delete L.hug; delete L.stalk;
  if (L.terr || id === 'yellowtang' || id === 'bluetang') L.pick = { ...L.pick, tilt: [0.35, 0.6], stop: [2, 4], gap: [18, 40], clear: 0.05 }; else delete L.pick; }
export const LIFE_LOG = { picks: 0, chases: 0, meets: 0 };   // counted for tools/fishbudget.mjs

// a point on the rock near (x, y, z): out = [px, py, pz, nx, ny, nz], or null
function onRock(x, y, z, r, S) {
  const a = R() * 6.2832, d = Math.sqrt(R()) * r; let px = x + Math.cos(a) * d, py = y + (R() * 1.3 - 0.85) * r * 0.7, pz = z + Math.sin(a) * d;
  for (let k = 0; k < 4; k++) { const q = rockDist(px, py, pz); if (q > 0.6) return null; rockOut(px, py, pz, n3); px -= n3[0] * q; py -= n3[1] * q; pz -= n3[2] * q; }
  if (Math.abs(rockDist(px, py, pz)) > 0.05 || py < sandY(px, pz) + 0.12 || n3[1] < -0.35 || (n3[1] > 0.5 && py > S.tank.top - 0.35 && R() < 0.8)) return null;
  const g = caveGap(px, pz); if (g && py < g[1] + 0.1) return null; return [px, py, pz, n3[0], n3[1], n3[2]];
}
const inCoral = (S, x, y, z, m) => { for (const q of S.okNow || []) if (y < q[6] + q[4] + m && Math.hypot(x - q[0], z - q[1]) < S.hullR(q, y) + m) return true; for (const q of S.okSoft || []) if (y > q[6] - m && y < q[6] + q[4] + m && Math.hypot(x - q[0], z - q[1]) < q[3] + m) return true; return false; };

// head into the rock: finds a bite place near `at` and sets f.gz; false = none here
export function pickStart(f, S, G, at, r = 1.1) {
  if (!fieldReady()) return false; const s = f.size;
  for (let i = 0; i < 26; i++) {
    const q = onRock(at.x, at.y, at.z, 0.4 + r * i / 26, S); if (!q) continue; const [px, py, pz, nx, ny, nz] = q;
    let tx = px - f.pos.x, tz = pz - f.pos.z, ty = -1.3; { const h = Math.hypot(tx, tz) || 1; tx *= 0.7 / h; tz *= 0.7 / h; } const dn = tx * nx + ty * ny + tz * nz; tx -= nx * dn; ty -= ny * dn; tz -= nz * dn;   /* in from above: nose down along a wall, not level at it (regal_5631 18-22 s) */ const tl = Math.hypot(tx, ty, tz) || 1, A = U(G.tilt), ca = Math.cos(A) / tl, sa = Math.sin(A);
    const d = [tx * ca - nx * sa, ty * ca - ny * sa, tz * ca - nz * sa]; if (d[1] > (i < 20 ? -0.42 : 0.2) || d[1] < -0.985) continue;   // (never standing on its tail to feed: no footage of that)
    const cx = px - d[0] * s * 0.52, cy = py - d[1] * s * 0.52, cz = pz - d[2] * s * 0.52; if (rockDist(cx, cy, cz) < s * 0.2 || inCoral(S, cx, cy, cz, s * 0.45)) continue;
    f.gz = { wall: true, x: px, y: py, z: pz, c: [cx, cy, cz], d, yaw: Math.atan2(-d[2], d[0]), tilt: -Math.asin(d[1]), t: 0, wait: 0, dur: U(G.stop), on: false, G }; f.tgt.set(cx + nx * s * 0.25, cy + ny * s * 0.25, cz + nz * s * 0.25); f.timer = 12; f.gait = 0.6 + R() * 0.3; return true;
  }
  return false;
}
function stepOn(f, g, S) { const s = f.size, d = g.d, h = Math.hypot(d[0], d[2]) || 1; let hx = d[0] / h, hz = d[2] / h; for (const w of [0, 0.7, -0.7]) { const ux = hx * Math.cos(w) - hz * Math.sin(w), uz = hx * Math.sin(w) + hz * Math.cos(w); let x = g.x + ux * g.G.step * s, y = g.y + 0.04, z = g.z + uz * g.G.step * s, ok = true;
  for (let k = 0; k < 3; k++) { const q = rockDist(x, y, z); if (q > 0.35) ok = false; rockOut(x, y, z, n3); x -= n3[0] * q; y -= n3[1] * q; z -= n3[2] * q; } if (!ok || n3[1] < 0 || y < sandY(x, z) + 0.05) continue;
  const c = [x - d[0] * s * 0.52, y - d[1] * s * 0.52, z - d[2] * s * 0.52]; if (rockDist(...c) < s * 0.16 || inCoral(S, ...c, s * 0.4)) continue; g.x = x; g.y = y; g.z = z; g.c = c; g.wait = 0; return; } }
// while it feeds: held on its spot by the fins, a short dart in for each peck, now and then a rest between pecks. Returns false when done
export function pickStep(f, dt, S) {
  const g = f.gz, s = f.size, at = Math.hypot(f.pos.x - g.c[0], f.pos.y - g.c[1], f.pos.z - g.c[2]) < s * 0.24, ready = at && Math.abs(f.pitch + g.tilt) < 0.3 && Math.abs(wr(g.yaw - f.yaw)) < 0.35; g.wait += ready ? 0 : dt; if (g.wait > 5) return false;   /* cannot get at it (a coral in the way): never pecks at nothing */ if (ready || g.G.step && g.t && g.wait < 1.2) { if (!g.t) LIFE_LOG.picks++; g.t += dt; }
  if (g.G.step) { const k = Math.floor(g.t / g.G.bite); if (k !== (g.k || 0)) { g.k = k; stepOn(f, g, S); } }   // tangs work along the rock, a step a bite
  const ph = (g.t % g.G.bite) / g.G.bite, k = ph < 0.18 ? ph / 0.18 : ph < 0.42 ? 1 - (ph - 0.18) / 0.24 : 0, back = (g.G.clear || 0) + s * (0.10 - 0.11 * k * k * (3 - 2 * k)) + (ready ? 0 : s * 0.1);
  const e = [0, 1, 2].map((j) => (g.c[j] - g.d[j] * back - f.pos.getComponent(j)) * 6), l = Math.hypot(...e), m = Math.min(1, 0.9 * s / Math.max(l, 1e-4)), v = f.pv || (f.pv = [0, 0, 0]), q = Math.min(1, dt * 14);
  for (let j = 0; j < 3; j++) v[j] += (e[j] * m - v[j]) * q; f.pos.x += v[0] * dt; f.pos.y += v[1] * dt; f.pos.z += v[2] * dt; return g.t < g.dur;
}

const mateOf = (f, S) => { if (f.mate === undefined) { const g = S.all.filter((o) => o.sp === f.sp), i = g.indexOf(f); f.mate = g[i ^ 1] || null; f.first = !(i & 1); } return f.mate; };

// a bigger fish coming AT it, or all but touching it (the firefish's rule, newfish.js: one that only passes by is no danger)
export function bossOf(f, S) { for (const o of S.all) { if (o.size < f.size * 2.2 || !o.home || o.speed < 0.03) continue; const x = f.pos.x - o.pos.x, y = f.pos.y - o.pos.y, z = f.pos.z - o.pos.z, r = 0.2 + o.size * 0.6; if (Math.abs(x) > r || Math.abs(y) > r || Math.abs(z) > r) continue; const d = Math.hypot(x, y, z) || 1, ah = (x * Math.cos(o.yaw) - z * Math.sin(o.yaw)) / d; if (d < (ah > 0.75 ? r : 0.08 + o.size * 0.45)) return o; } return null; }

// the group's coral: one per species, tall, open water over it, on the front if it can
function siteOf(S, id, T) { if (T.q) return T.q;   // a home given by place (src/tenhome.js)
  const M = S.sites || (S.sites = {}); if (M[id] && S.okNow.includes(M[id])) return M[id]; const m = caveMouth(), B = S.newLife && S.newLife.station; let b = null, bs = -9;
  for (const q of S.okNow) { const k = T.kinds.indexOf(q[5]); if (k < 0 || q[4] < 0.2 || Object.values(M).includes(q)) continue; const y = q[6] + q[4]; if (rockDist(q[0], y + 0.25, q[1]) < 0.3 || inCoral(S, q[0], y + 0.25, q[1], 0.05)) continue;
    const l = Math.hypot(q[0] - S.tank.x, q[1] - S.tank.z) || 1, front = m ? ((q[0] - S.tank.x) * m.nx + (q[1] - S.tank.z) * m.nz) / l : 0, s = Math.min(q[4], 0.8) + front * 0.6 - k * 0.12 - (B && Math.hypot(q[0] - B.x, q[1] - B.z) < 0.9 ? 0.5 : 0) - Math.max(0, l - 2.4) * 1.5 /* near the reef's middle, where the lens goes (2026-12-31, owner: 'some smaller fish are way out over the open sand'): the chromis lived 5.8 m out, the sweetlips 5.2, the humbugs 4.5 */; if (s > bs) { bs = s; b = q; } }
  return (M[id] = b);
}
// a group living over its own coral: each holds its place against the water, darts for food and comes back; at an alarm all go down beside the branches. false = no such coral
export function siteHold(f, dt, S) {
  const T = LIFE[f.sp.id].site, q = siteOf(S, f.sp.id, T); if (!q) { f.gl = null; return false; } const s = f.size, top = q[6] + q[4]; let N = f.gl;
  if (!N) { const g = S.all.filter((o) => o.sp === f.sp).sort((a, c) => a.size - c.size); N = f.gl = { site: true, m: 'hold', t: R() * 4, tO: 0, o: [0, 0, 0], p: [0, 0, 0], w: [0, 0, 0], cd: 3, rank: g.length > 1 ? g.indexOf(f) / (g.length - 1) : 0.5, big: g[g.length - 1] === f, q: U(T.chase) }; f.pos.set(q[0] + (R() - 0.5) * T.r * s, top + U(T.up) * s, q[1] + (R() - 0.5) * T.r * s); }
  if (f.flee || f.chase) return true; f.timer = 1; f.caveLeg = null; N.t -= dt; N.tO -= dt; N.cd -= dt; N.q -= dt; f.pos.x += CUR.x * dt * 0.6; f.pos.z += CUR.z * dt * 0.6;
  let al = f.scared > 0; N.bt = (N.bt || 0) - dt; if (N.cd <= 0 && N.m !== 'down' && N.bt <= 0) { N.bt = 0.1; const o = bossOf(f, S); if (o) { al = true; N.from = Math.atan2(o.pos.z - q[1], o.pos.x - q[0]); } }
  if (N.al !== undefined) { N.al -= dt; if (N.al <= 0) { N.al = undefined; al = true; } }
  if (al && N.m !== 'down') { N.m = 'down'; N.t = 2 + R() * 3; N.cd = N.t + 18 + R() * 25; LIFE_LOG.dives = (LIFE_LOG.dives || 0) + 1; const a = (N.from === undefined ? R() * 6.28 : N.from + Math.PI) + (R() - 0.5) * 2.2, y = top - q[4] * (0.15 + R() * 0.25), r = S.hullR(q, y) + s * 0.55; N.p = [q[0] + Math.cos(a) * r, y, q[1] + Math.sin(a) * r];
    for (const o of S.all) if (o !== f && o.sp === f.sp && o.gl && o.gl.m !== 'down' && o.gl.al === undefined) { o.gl.al = 0.06 + R() * 0.25; o.gl.from = N.from; } }
  if (N.tO <= 0) { N.tO = 12 + R() * 22; const a = R() * 6.2832, r = Math.sqrt(R()) * T.r * s; N.o = [Math.cos(a) * r, T.up[0] + (T.up[1] - T.up[0]) * Math.min(1, Math.max(0, N.rank + (R() - 0.5) * 0.4)), Math.sin(a) * r]; }
  let x, y, z, cap, k = 0.9;
  if (N.m === 'down') { x = N.p[0]; y = N.p[1]; z = N.p[2]; cap = 5.5 * s; k = 5; if (N.t <= 0) N.m = 'hold', N.t = 1.5 + R() * 2; }
  else if (N.m === 'dart') { x = N.p[0]; y = N.p[1]; z = N.p[2]; cap = 2.4 * s; k = 6; if (Math.hypot(x - f.pos.x, y - f.pos.y, z - f.pos.z) < 0.4 * s || N.t <= 0) { N.m = 'hold'; N.t = U(T.dart); } }
  else { x = q[0] + N.o[0]; y = top + N.o[1] * s; z = q[1] + N.o[2]; cap = 1.5 * s;
    if (N.t <= 0) { const a = f.yaw + (R() - 0.5) * 1.6, d = s * (0.8 + R()); N.m = 'dart'; N.t = 1.2; N.p = [f.pos.x + Math.cos(a) * d, Math.max(top + 1.6 * s, f.pos.y + (R() - 0.45) * d * 0.7), f.pos.z - Math.sin(a) * d]; LIFE_LOG.darts = (LIFE_LOG.darts || 0) + 1; }
    if (N.big && N.q <= 0) { N.q = U(T.chase); const m = S.all.find((o) => o !== f && o.sp === f.sp && o.gl && o.gl.m === 'hold' && o.pos.distanceTo(f.pos) < 6 * s); if (m) { f.chase = { o: m, t: 0.5 + R() * 0.5, show: 0.1 }; LIFE_LOG.chases++; } } }   // the biggest drives another off for a moment
  let wx = (x - f.pos.x) * k, wy = (y - f.pos.y) * k, wz = (z - f.pos.z) * k; if (N.m === 'hold') { wx -= CUR.x * 0.6; wz -= CUR.z * 0.6; }
  { const w = N.w, e = 1 - Math.exp(-dt / (N.m === 'hold' ? 0.6 : 0.12)); w[0] += (wx - w[0]) * e; w[1] += (wy - w[1]) * e; w[2] += (wz - w[2]) * e; wx = w[0]; wy = w[1]; wz = w[2]; }
  let v = Math.hypot(wx, wy, wz) || 1e-3; const c = Math.min(1, cap / v); v *= c;
  const face = Math.cos(wr(Math.atan2(-wz, wx) - f.yaw)), go = N.m === 'hold' ? Math.max(0.12, face) : Math.max(0.25, face); f.gait = Math.max(0.1, v * go / f.sp.beh.speed);   // turns on the spot first, then goes: no wide circles
  if (N.m === 'hold') { const m = 0.55 * s * dt, l = Math.hypot(x - f.pos.x, y - f.pos.y, z - f.pos.z), e = Math.min(m, l * dt * 0.8) / (l || 1); f.pos.x += (x - f.pos.x) * e; f.pos.y += (y - f.pos.y) * e; f.pos.z += (z - f.pos.z) * e; }   // sculls sideways and backwards with its fins, as a hovering damselfish can
  f.tgt.set(f.pos.x + wx * c / v, f.pos.y + Math.max(-0.7, Math.min(0.7, wy * c / v)), f.pos.z + wz * c / v); return true;
}
// belly to the nearest rock: rolls over under a ledge, leans at a wall, level in the open
export function rollTo(f, dt) {
  let a = 0; const d = fieldReady() ? rockDist(f.pos.x, f.pos.y, f.pos.z) : 9; if (d < f.size * 3) { rockOut(f.pos.x, f.pos.y, f.pos.z, n3); const z = n3[0] * Math.sin(f.yaw) + n3[2] * Math.cos(f.yaw), k = Math.min(1, (3 - d / f.size) / 1.2); if (Math.hypot(z, n3[1]) > 0.35) a = Math.atan2(z, n3[1]) * k; }
  const e = wr(a - (f.rl || 0)); f.rlV = (f.rlV || 0) + (Math.max(-1.8, Math.min(1.8, e * 2)) - (f.rlV || 0)) * Math.min(1, dt * 4); f.rl = wr((f.rl || 0) + f.rlV * dt); f.roll = f.rl;
}

// where next? true = decided here
export function nextLeg(f, P, S) {
  const L = LIFE[f.sp.id]; if (!L || !fieldReady() || !P.hc && !S.homeColony(f, P)) return false; f.hold = false;
  if (L.cave && !P.atCave) { const m = caveMouth(); if (m) { P.atCave = true; P.hc = S.okNow.slice().sort((u, v) => Math.hypot(u[0] - m.x, u[1] - m.z) - Math.hypot(v[0] - m.x, v[1] - m.z))[0]; P.cands = null; } }
  const mate = L.pair && mateOf(f, S), tog = mate && mate.home && f.pr && f.pr.on, gap = tog ? f.pos.distanceTo(mate.pos) / f.size : 0;
  if (tog && gap > (L.close || 3.5)) {   // together, but apart: both head for each other (the first of the pair unhurried)
    f.tgt.copy(mate.pos).sub(f.pos).multiplyScalar(f.first ? 0.5 : 0.8).add(f.pos); f.gait = f.first ? 0.7 : 1.5; f.timer = 1.2; f.short = true; return true; }
  if (L.pick && !(f.gzWait > 0)) { const at = tog && !f.first ? mate.pos : f.leader && f.leader.gz && f.leader.home ? f.leader.pos : f.pos; if (pickStart(f, S, L.pick, at, tog ? 0.35 : 1.1)) return true; f.gzWait = 2; }
  if (tog && !f.first) { const m = mate, b = 1.7 * f.size, side = f.pr.side, c = Math.cos(m.yaw), s = Math.sin(m.yaw), far = f.pos.distanceTo(m.pos) / f.size; f.tgt.set(m.pos.x - c * b * 0.7 - s * b * side * 0.7, m.pos.y + f.pr.dy * f.size, m.pos.z + s * b * 0.7 - c * b * side * 0.7); f.gait = Math.min(1.6, Math.max(0.12, m.gait * 0.9) + Math.max(0, far - 1.8) * 0.25); f.timer = 1.1; f.short = true; return true; }
  if (L.hold && !f.held && R() < L.hold) { f.held = true; f.hold = true; f.lYaw = f.yaw; f.tgt.set(f.pos.x + Math.cos(f.yaw) * 1.5, f.pos.y, f.pos.z - Math.sin(f.yaw) * 1.5); f.gait = 0.05; f.timer = U(L.holdS); f.short = true; return true; }
  f.held = false;
  if (L.hug && R() < L.hug) {
    const h = P.hc, away = Math.hypot(f.pos.x - h[0], f.pos.z - h[1]) > 1.8;   // strayed: back toward its own patch
    for (let i = 0; i < 24; i++) { const q = away ? onRock(f.pos.x + (h[0] - f.pos.x) * 0.45, f.pos.y, f.pos.z + (h[1] - f.pos.z) * 0.45, 1.3, S) : onRock(f.pos.x, f.pos.y, f.pos.z, 1.5, S); if (!q) continue;
      const o = U(L.off) * f.size + 0.04, x = q[0] + q[3] * o, y = q[1] + Math.max(q[4], 0.1) * o, z = q[2] + q[5] * o, d = Math.hypot(x - f.pos.x, z - f.pos.z); if (d < 0.35 || rockDist(x, y, z) < f.size * 0.35 || inCoral(S, x, y, z, f.size * 0.6)) continue;
      f.tgt.set(x, y, z); f.gait = (0.5 + R() * 0.45) * P.pace; f.timer = 4; return true; }
  }
  return false;
}

// every frame, before steering: pairs, meetings, chases
export function social(f, dt, S) {
  const L = LIFE[f.sp.id], busy = f.vis || f.caveLeg || (f.P && f.P.glide) || f.scared > 0 || f.followed;
  if (f.flee) { const e = f.flee; e.t -= dt; if (e.t <= 0 || busy) { f.flee = null; f.timer = 0; } else { let ax = f.pos.x - e.by.pos.x, az = f.pos.z - e.by.pos.z; const l = Math.hypot(ax, az) || 1; f.tgt.set(f.pos.x + ax / l * 1.6, f.pos.y + e.dy, f.pos.z + az / l * 1.6); f.gait = 2.2; f.timer = 0.5; f.gz = null; } return; }
  if (f.chase) { const c = f.chase; c.t -= dt; const o = c.o, d = f.pos.distanceTo(o.pos); if (c.t <= 0 || busy || d > 3) { f.chase = null; f.timer = 0; f.gzWait = 0; } else { f.tgt.copy(o.pos); f.gait = c.show > 0 ? 0.3 : 2.3; c.show -= dt; if (c.show <= 0 && !o.flee && d < 1.4) o.flee = { by: f, t: c.t + 0.5, dy: R() * 0.5 - 0.15 }; f.timer = 0.5; } return; }
  if (!L || busy) return;
  if (L.terr && f.P && f.P.hc) { const T = L.terr; f.tCd = (f.tCd === undefined ? 6 + R() * 20 : f.tCd) - dt; if (f.tCd <= 0) { f.tCd = 0.5; const h = f.P.hc; if (Math.hypot(f.pos.x - h[0], f.pos.z - h[1]) < T.home) for (const o of S.all) { if (o === f || !o.home || !T.foes.includes(o.sp.id) || o.vis || o.flee || o.chase || o.caveLeg) continue; const d = f.pos.distanceTo(o.pos); if (d > T.near || Math.abs(o.pos.y - f.pos.y) > 0.6) continue; f.gz = null; f.chase = { o, t: U(T.t), show: 0.35 }; f.tCd = U(T.cool); LIFE_LOG.chases++; break; } } }   // (fins up ~1/3 s, then the rush)
  if (L.pair) { const m = mateOf(f, S); if (!m || !m.home) return; const p = f.pr || (f.pr = m.pr || { on: R() < 0.5, t: 10 + R() * 30, side: R() < 0.5 ? 1 : -1, dy: R() * 0.5 - 0.2, met: false });
    if (f.first) { p.t -= dt; if (p.t <= 0) { p.on = !p.on; p.t = L.pair[p.on ? 0 : 1] * (0.6 + R() * 0.8); p.met = false; p.side = R() < 0.5 ? 1 : -1; p.dy = R() * 0.5 - 0.2; }
      if (p.on && !p.met && f.pos.distanceTo(m.pos) < 2.6 * f.size) { p.met = true; LIFE_LOG.meets++; if (L.circle && !f.gz && !m.gz && !m.vis) p.c = { t: 7 + R() * 4, x: (f.pos.x + m.pos.x) / 2, y: (f.pos.y + m.pos.y) / 2, z: (f.pos.z + m.pos.z) / 2, a: Math.atan2(f.pos.z - m.pos.z, f.pos.x - m.pos.x), w: R() < 0.5 ? 1 : -1 }; }
      if (p.c) { p.c.t -= dt; p.c.a += p.c.w * dt * 0.75; if (p.c.t <= 0) p.c = null; } }
    if (p.on && !p.c && !(f.gz && f.gz.on) && !f.hold && !(m.vis || m.caveLeg)) { const q = f.pos.distanceTo(m.pos) / f.size, c = L.close || 3.5; if (q > c + (f.first ? 1.2 : 0.4)) { if (f.gz && !f.first) f.gz = null; if (!f.gz) { f.tgt.copy(m.pos).sub(f.pos).multiplyScalar(f.first ? 0.5 : 0.85).add(f.pos); f.gait = f.first ? 0.6 : 1.5; f.timer = Math.max(f.timer, 0.4); } } }   // together: neither lets the other get away
    if (p.c && !f.gz) { const a = p.c.a + (f.first ? 0 : Math.PI) + p.c.w * 0.5, r = 0.95 * f.size; f.tgt.set(p.c.x + Math.cos(a) * r, p.c.y, p.c.z + Math.sin(a) * r); f.gait = 0.8; f.timer = 0.6; } }
}
// A GIANT CLAM IS SOLID (owner 2027-01-01: 'a small fish swim straight through a clam'; tools/collide.mjs: 22 kinds cut through the little blue one). One rule for every fish of both tanks: the clam's own outline (length, width, height, turned as it lies),
// grown by half the fish, keeps out nose, middle and tail. The push grows with the depth and leans upward, so a fish slides round or over it and never jumps. A fish that has come to peck may touch with its mouth; its body stays out.
let CLL = null, CLS = [];
function clamsNow() { const C = window.CLAMS; if (!C || !C.on) return []; if (CLL !== C) { CLL = C; CLS = C.all.map((c) => { const b = c.C.geo[0].boundingBox, s = c.mesh.scale.x, t = c.mesh.rotation.y, cs = Math.cos(t), sn = Math.sin(t), mx = (b.min.x + b.max.x) / 2 * s, mz = (b.min.z + b.max.z) / 2 * s; return { x: c.pos.x + mx * cs + mz * sn, z: c.pos.z - mx * sn + mz * cs, y: c.pos.y + b.min.y * s, a: (b.max.x - b.min.x) / 2 * s, b: (b.max.z - b.min.z) / 2 * s, h: (b.max.y - b.min.y) * s, cs, sn, pos: c.pos }; }); } return CLS; }
const CN = [0, 0, 0];   // the way out found last
function clamIn(c, x, y, z, r, up) { const A = c.a + r, B = c.b + r, H = c.h + up, dx = x - c.x, dz = z - c.z, u = (dx * c.cs - dz * c.sn) / A, w = (dx * c.sn + dz * c.cs) / B, h = Math.max(0, y - c.y) / H; if (u > 1 || u < -1 || w > 1 || w < -1 || h > 1) return 0; const q = Math.sqrt(u * u * u * u + w * w * w * w), f = q + h * h; if (f >= 1) return 0;
  const k = q > 1e-5 ? 2 / q : 0, gu = k * u * u * u / A, gw = k * w * w * w / B, gy = 2 * h / H + 0.35 * (k * Math.hypot(u * u * u / A, w * w * w / B)) + 0.1, l = Math.hypot(gu, gw, gy); CN[0] = (gu * c.cs + gw * c.sn) / l; CN[1] = gy / l; CN[2] = (-gu * c.sn + gw * c.cs) / l; return Math.min((1 - f) / l, c.h); }
const atIt = (f, c) => f.visit && Math.abs(f.visit.x - c.pos.x) < 0.05 && Math.abs(f.visit.z - c.pos.z) < 0.05;
export function clamStop(f, dt) { const p = f.pos, z = f.size; for (const c of clamsNow()) { const R = c.a + z * 0.6 + 0.1; if (Math.abs(p.x - c.x) > R || Math.abs(p.z - c.z) > R || p.y > c.y + c.h + z * 0.6) continue; const on = atIt(f, c), hx = Math.cos(f.yaw) * z, hz = -Math.sin(f.yaw) * z, hy = Math.sin(f.pitch || 0) * z; let d = 0, nx = 0, ny = 0, nz = 0;
    for (const a of on ? CP1 : CP) { const e = clamIn(c, p.x + hx * a, p.y + hy * a, p.z + hz * a, on ? 0 : z * (a ? 0.05 : 0.1) + 0.03, on ? 0 : z * (a ? 0.08 : 0.2) + 0.03); if (e > d) { d = e; nx = CN[0]; ny = CN[1]; nz = CN[2]; } }
    if (d > 0) { const m = Math.min(d, dt * (0.15 + 20 * d)); p.x += nx * m; p.y += ny * m; p.z += nz * m; } } }
const CP = [0.45, 0, -0.42], CP1 = [0, -0.42];
// it also sees the clam coming and turns aside: how to lean, for a fish heading hx, hz (null = open way)
export function clamAhead(f, hx, hz) { for (const c of clamsNow()) { const R = c.a + f.size + 0.5; if (Math.abs(f.pos.x - c.x) > R || Math.abs(f.pos.z - c.z) > R || f.pos.y > c.y + c.h + f.size * 0.3 + 0.15 || atIt(f, c)) continue; const q = f.size * 0.6 + 0.2; if (clamIn(c, f.pos.x + hx * q, f.pos.y, f.pos.z + hz * q, f.size * 0.15 + 0.1, f.size * 0.2 + 0.08) > 0) return CN; } return null; }
