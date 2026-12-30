import { bossOf, LIFE } from './lives.js';
// THREE NEW WAYS OF LIFE (2026-12-22): sea goldie harems, a cleaner wrasse station, a firefish pair. Sources and what is NOT measured: motion/newfish.md
//  GOLDIES (Pseudanthias squamipinnis): one male guards up to ~10 females; they hang in the current off the reef face, each facing its own way but mostly
//   upstream, and dart 1-2 body lengths to pick plankton. The male patrols round his females. Alarm: the whole group drops to the coral, comes back in a trickle.
//  CLEANERS (Labroides dimidiatus): a pair keeps one station. A client stops there and holds still; the cleaner greets it with its see-saw dance, then
//   works along its flank nose to the skin (footage motion/clips/cleaner_1253.webm 107-112 s), sometimes both, one a side. Now and then the client jolts and leaves.
//  FIREFISH (Nemateleotris magnifica): a pair hangs within ~0.3 m of its hole, nose to the current, flicks the long dorsal spine; anything big close by = gone.
const TAU = 6.283185, cl = (v, a, b) => (v < a ? a : v > b ? b : v), wr = (a) => Math.atan2(Math.sin(a), Math.cos(a)), R = Math.random, gs = () => (R() + R() + R()) * 0.6667 - 1;
const lerpA = (X, V, x) => { const n = X.length; let i = 1; while (i < n - 1 && X[i] < x) i++; const t = cl((x - X[i - 1]) / Math.max(1e-6, X[i] - X[i - 1]), 0, 1); return V[i - 1] + (V[i] - V[i - 1]) * t; };

// the water: a slow current with a gentle swing (m/s), the same for every fish
export const W = { t: 0, x: 0, z: 0, u: 0.055, a: 0.6 };
export function water(dt) { W.t += dt; const a = W.a + 0.3 * Math.sin(W.t * 0.05), u = W.u * (1 + 0.3 * Math.sin(W.t * 0.61)); W.x = Math.cos(a) * u; W.z = Math.sin(a) * u; return W; }

// where the three live: chosen once from the real reef, before their first frame. S = the FishSystem, G = {floor, sand, ok, mouth, holes}
export function settle(S, G) {
  const c = S.tank, out = { harem: [], station: null, hole: null }, up = Math.atan2(-Math.sin(W.a), -Math.cos(W.a));
  const clear = (x, y, z, r) => G.floor(x, z, y) + r < y && !(G.ok || []).some((q) => Math.hypot(x - q[0], z - q[1]) < q[3] + r && y < q[6] + q[4] + r * 0.5);
  const face = (a, d) => { const e = S.foot(Math.PI / 2 - a) + d; return [c.x + Math.cos(a) * e, c.z + Math.sin(a) * e]; };
  // harems: off the face on the upstream side, mid-height to just over the crown
  for (let k = 0, tries = 0; k < 2 && tries < 200; tries++) { const a = up + gs() * 1.1 + (k ? 0.9 : -0.5), [x, z] = face(a, 0.55 + R() * 0.5), y = G.sand(x, z) + (0.6 + R() * 0.35) * (c.top - G.sand(x, z)) + 0.15; if (!clear(x, y, z, 0.35)) continue; if (out.harem[0] && Math.hypot(x - out.harem[0].x, z - out.harem[0].z) < 1.3) continue; const rr = []; for (let i = 0; i < 24; i++) { let q = 0.1; for (; q < 1.15; q += 0.07) if (!clear(x + Math.cos(i / 24 * TAU) * q, y, z + Math.sin(i / 24 * TAU) * q, 0.16) || !clear(x + Math.cos(i / 24 * TAU) * q, y - 0.3, z + Math.sin(i / 24 * TAU) * q, 0.05)) break; rr.push(Math.max(0.1, q - 0.12)); }
    if (rr.reduce((q, v) => q + v) / 24 < 0.6) continue; out.harem.push({ x, y, z, rr }); k++; }   /* rr = open water round the site, 24 directions: nobody's place lies in the rock */
  // cleaning station: beside a big coral head on the reef face, at mid height, with open water in front of it for the clients
  let best = null, bs = -1; for (let t = 0; t < 300; t++) { const q = G.ok[(R() * G.ok.length) | 0], a = Math.atan2(q[1] - c.z, q[0] - c.x) + gs() * 0.4, x = q[0] + Math.cos(a) * (q[3] + 0.16), z = q[1] + Math.sin(a) * (q[3] + 0.16), y = q[6] + q[4] * (0.55 + R() * 0.4), ox = x + Math.cos(a) * 0.45, oz = z + Math.sin(a) * 0.45; if (!clear(x, y, z, 0.1) || !clear(ox, y + 0.08, oz, 0.32)) continue;
    const far = Math.hypot(x - c.x, z - c.z) / S.foot(Math.PI / 2 - a), hd = Math.min(...out.harem.map((h) => Math.hypot(h.x - x, h.z - z))), s = cl(far, 0, 1.1) + cl(q[4], 0, 0.5) + cl(hd, 0, 1.5) * 0.4 - Math.abs(y - G.sand(x, z) - 0.8) * 0.3 + (G.mouth ? 0.9 * (Math.cos(a) * G.mouth.nx + Math.sin(a) * G.mouth.nz) : 0) - 0.25 * Math.hypot(x - c.x, z - c.z); /* on the reef's front, near its middle, where the traffic is */ if (s > bs) { bs = s; best = { x, y, z, a, cx: ox, cy: y + 0.08, cz: oz }; } }
  out.station = best; const Q = G.bolt; if (Q && !(G.old)) { const nx = Q.hover[0] - Q.lip[0], nz = Q.hover[1] - Q.lip[1], n = Math.hypot(nx, nz), g = G.gap(...Q.in), sd = G.sand(...Q.in); out.hole = { x: Q.lip[0], z: Q.lip[1], y: G.sand(...Q.lip), nx: nx / n, nz: nz / n, hx: Q.hover[0], hz: Q.hover[1], ix: Q.in[0], iz: Q.in[1], iy: Math.max(sd, g ? g[0] : sd), roof: g ? g[1] - Math.max(sd, g[0]) : 0 }; } else out.hole = boltHole(S, G); return out;
}

// a real undercut at the rock's foot (caveGap = open cells under the rock): open sand in front, room for two small fish inside, away from the cave's own mouth
export function boltHole(S, G, list) {
  const c = S.tank, m = G.mouth, st = 0.04, in_ = (x, z) => { const g = G.gap(x, z), s = G.sand(x, z); return g && g[0] < s + 0.05 && g[1] - s > 0.075 ? g[1] - s : 0; }, open = (x, z) => G.top(x, z) < G.sand(x, z) + 0.03 && !(G.ok || []).some((q) => Math.hypot(x - q[0], z - q[1]) < q[2] + 0.05 && q[6] < G.sand(x, z) + 0.4);
  let b = null, bs = -1; for (let x = c.x - 5; x < c.x + 5; x += st) for (let z = c.z - 5; z < c.z + 5; z += st) { const h = in_(x, z); if (!h || (m && Math.hypot(x - m.x, z - m.z) < 0.95)) continue;
    for (let k = 0; k < 16; k++) { const a = k * TAU / 16, nx = Math.cos(a), nz = Math.sin(a); if (!open(x + nx * 0.07, z + nz * 0.07)) continue; let o = 0, d = 0; for (let r = 0.12; r < 0.5; r += 0.06) if (open(x + nx * r, z + nz * r) && open(x + nx * r - nz * r * 0.5, z + nz * r + nx * r * 0.5) && open(x + nx * r + nz * r * 0.5, z + nz * r - nx * r * 0.5)) o++; else break; for (let r = 0.04; r < 0.3; r += 0.04) if (in_(x - nx * r, z - nz * r)) d = r; else break;
      if (o < 4 || d < 0.07) continue; const s = Math.min(d, 0.2) * 5 + o * 0.12 - Math.abs(h - 0.16) + (m ? 0.5 * (nx * m.nx + nz * m.nz) : 0); if (s > bs || list) { const b0 = b; bs = Math.max(bs, s); b = { x: x + nx * 0.03, z: z + nz * 0.03, y: G.sand(x, z), nx, nz, ix: x - nx * Math.min(d, 0.2), iz: z - nz * Math.min(d, 0.2), roof: h, deep: d }; if (list) { list.push({ ...b, s }); if (s < bs) b = b0; } } } }
  return b;
}

const DANGER = 1.6;   // s a goldie stays down after an alarm, at least
// ---- SEA GOLDIES: sets the target and pace; the engine's own steering keeps them off rock, coral and each other
export function goldie(f, dt, S) {
  const L = S.newLife, H = L && L.harem[f.hm = f.hm === undefined ? f.i % Math.max(1, L.harem.length) : f.hm]; if (!H) return;
  const s = f.size, b = f.sp.beh.speed, male = f.sp.id === 'goldiem'; let N = f.gl;
  if (!N) { N = f.gl = { o: [0, 0, 0], tO: 0, m: 'hold', t: 1 + R() * 4, p: [0, 0, 0], a: R() * TAU }; f.pos.set(H.x + gs() * 0.7, H.y + gs() * 0.3, H.z + gs() * 0.7); }
  f.timer = 1; N.t -= dt; N.tO -= dt;
  f.pos.x += W.x * dt; f.pos.z += W.z * dt;   // the water carries it; it swims against it to hold its place
  N.bc = (N.bc || 0) - dt; if (N.bc <= 0 && N.m !== 'down') { N.bc = 0.2; if (!(H.bc > W.t) && bossOf(f, S)) { f.scared = 0.6; H.bc = W.t + 40 + R() * 50; } }   // a big fish coming at the shoal
  if (f.scared > 0 && N.m !== 'down') { N.m = 'down'; N.t = DANGER + R() * 3.5; const q = near(S, f); N.p = q; for (const o of S.all) if (o.gl && o !== f && !(o.scared > 0) && o.pos.distanceTo(f.pos) < 1.4) o.alarm = Math.min(o.alarm || 9, o.pos.distanceTo(f.pos) * 0.12 + R() * 0.1); }   // alarm runs through the group
  if (f.alarm !== undefined) { f.alarm -= dt; if (f.alarm <= 0) { f.alarm = undefined; f.scared = 0.6; } }
  if (N.tO <= 0) { N.tO = 16 + R() * 26; N.o = [gs() * 0.75, gs() * 0.38, gs() * 0.75]; }
  const lim = (a) => { const k = ((a / TAU * 24) % 24 + 24) % 24, i = k | 0; return Math.min(H.rr[i], H.rr[(i + 1) % 24], H.rr[(i + 23) % 24]); };
  { const r = Math.hypot(N.o[0], N.o[2]), m = lim(Math.atan2(N.o[2], N.o[0])); if (r > m) { N.o[0] *= m / r; N.o[2] *= m / r; } }
  let sx = H.x + N.o[0], sy = H.y + N.o[1], sz = H.z + N.o[2], wx, wy, wz, cap;
  if (N.m === 'down') { wx = (N.p[0] - f.pos.x) * 4; wy = (N.p[1] - f.pos.y) * 4; wz = (N.p[2] - f.pos.z) * 4; cap = 4 * s; if (N.t <= 0) { N.m = 'hold'; N.t = 2 + R() * 4; } }
  else if (N.m === 'pick') { N.p[0] += W.x * dt; N.p[2] += W.z * dt; wx = N.p[0] - f.pos.x; wy = N.p[1] - f.pos.y; wz = N.p[2] - f.pos.z; const d = Math.hypot(wx, wy, wz) || 1e-3; cap = 2.2 * s; wx *= cap / d; wy *= cap / d; wz *= cap / d; if (d < 0.55 * s || N.t <= 0) { N.m = 'hold'; N.t = R() < 0.35 ? 0.5 + R() * 0.8 : 3 + R() * (male ? 9 : 6); N.w = null; } }
  else {
    cap = (male ? 1.7 : 1.4) * s;
    if (male) { N.a += dt * 0.16 * (1 + 0.6 * Math.sin(W.t * 0.13 + f.seed)); { const m = Math.min(0.85, lim(N.a)); N.r = N.r === undefined ? m : N.r + (m - N.r) * Math.min(1, dt * 0.8); sx = H.x + Math.cos(N.a) * N.r; sz = H.z + Math.sin(N.a) * N.r; } sy = H.y + 0.18 * Math.sin(N.a * 1.7 + f.seed); }   // the male goes round his females
    if (N.g && N.gt > 0) { N.gt -= dt; sx = N.g.pos.x; sy = N.g.pos.y; sz = N.g.pos.z; cap = 2.4 * s; if (f.pos.distanceTo(N.g.pos) < 1.6 * s) { N.g.gl.tO = 0; N.gt = 0; } }   // drives a straggler back: she moves off
    const ex = sx - f.pos.x, ey = sy - f.pos.y, ez = sz - f.pos.z, e = Math.hypot(ex, ey, ez) || 1e-3, sl = male || N.gt > 0 ? 0 : 0.22, kx = (male ? 0.9 : 0.35) * Math.max(0, e - sl) / e; wx = -W.x + ex * kx; wy = ey * kx; wz = -W.z + ez * kx;   /* slack: inside 0.22 m of its place it only holds against the water, nose upstream */
    { const w = N.w || (N.w = [wx, wy, wz]), q = 1 - Math.exp(-dt / 0.8); w[0] += (wx - w[0]) * q; w[1] += (wy - w[1]) * q; w[2] += (wz - w[2]) * q; wx = w[0]; wy = w[1]; wz = w[2]; }
    if (N.t <= 0) { if (male && R() < 0.35) { const w = S.all.filter((o) => o.gl && o.hm === f.hm && o.sp.id === 'goldief'); N.g = w[(R() * w.length) | 0]; N.gt = N.g ? 2.5 : 0; N.t = 5 + R() * 6; } else { const a = f.yaw + gs() * 0.9, d = s * (0.9 + R() * 1.1); N.m = 'pick'; N.t = 1.5; N.p = [f.pos.x + Math.cos(a) * d, f.pos.y + (R() * 1.3 - 0.55) * d * 0.7, f.pos.z - Math.sin(a) * d]; } }
  }
  let v = Math.hypot(wx, wy, wz) || 1e-3; const k = Math.min(1, cap / v); v *= k; f.gait = Math.max(0.12, v / b); f.tgt.set(f.pos.x + wx * k / v, f.pos.y + cl(wy * k / v, -0.6, 0.6), f.pos.z + wz * k / v);
}
function near(S, f) { let b = null, bd = 9; for (const q of S.okList ? S.okList() : []) { const d = Math.hypot(q[0] - f.pos.x, q[1] - f.pos.z) + Math.abs(q[6] + q[4] * 0.8 - f.pos.y); if (d < bd) { bd = d; b = q; } } if (!b) return [f.pos.x, f.pos.y - 0.5, f.pos.z]; const dx = f.pos.x - b[0], dz = f.pos.z - b[1], l = Math.hypot(dx, dz) || 1, r = b[3] + f.size * 0.8; return [b[0] + dx / l * r, b[6] + b[4] * 0.75, b[1] + dz / l * r]; }

// ---- CLIENTS of the cleaners: any bigger tank fish that is free
const CLIENTS = new Set(['emperor', 'french', 'regal', 'bluetang', 'powderblue', 'yellowtang', 'copperband', 'clowntrigger', 'longnose', 'lionfish', 'queentrigger', 'queenangel', 'blueface']);
const posture = (f) => { const L = LIFE[f.sp.id]; return L && L.pose ? (R() < L.down ? -1 : 1) * (L.pose[0] + R() * (L.pose[1] - L.pose[0])) : (R() < 0.5 ? 1 : -1) * (0.12 + R() * 0.2); };   // clients often stand on head or tail (Bansemer 2002, full text; motion/study-2026-12-23)
export function callClient(S, dt) {
  const L = S.newLife, B = L && L.station; if (!B) return; L.wait = (L.wait === undefined ? 5 : L.wait) - dt; if (L.client || L.wait > 0) return; L.wait = 2;
  let b = null, bd = 6; for (const f of S.all) { if (!CLIENTS.has(f.sp.id) || f.fresh || f.gz || f.scared > 0 || f.followed || f.caveLeg || f.inCaveFree || (f.P && f.P.glide) || (f.visCd || 0) > W.t) continue; const d = Math.hypot(f.pos.x - B.cx, f.pos.y - B.cy, f.pos.z - B.cz) - f.size * 2; if (d < bd) { bd = d; b = f; } }
  if (b) { L.client = b; b.vis = { on: false, t: 0, dur: 9 + R() * 16, pitch: posture(b), jolt: 0 }; }
}
export function client(f, dt, S) {   // sets the client's target; false once it has left
  const L = S.newLife, B = L.station, V = f.vis, b = f.sp.beh.speed; V.t += dt; f.timer = 1; f.caveLeg = null;
  const dx = B.cx - f.pos.x, dy = B.cy - f.pos.y, dz = B.cz - f.pos.z, d = Math.hypot(dx, dy, dz);
  if (!V.on) { f.tgt.set(B.cx, B.cy, B.cz); f.gait = cl(d / 0.8, 0.3, 1.1); if (d < 0.16 + f.size * 0.35) { V.on = true; V.t = 0; V.yaw = f.yaw; } else if (V.t > 40) V.end = true; }
  else { f.gait = 0.04; f.tgt.set(f.pos.x + Math.cos(V.yaw), f.pos.y + cl(dy, -0.05, 0.05), f.pos.z - Math.sin(V.yaw)); if (V.t > V.dur) { V.end = true; V.jolt = R() < 0.4 ? 1 : 0; } }
  if (V.end || f.scared > 0) { f.vis = null; f.visCd = W.t + 45 + R() * 45; L.client = null; L.wait = 3 + R() * 7; f.timer = 0; f.rtCd = 0; if (V.jolt) { f.burst = true; f.bt = 0.35; f.gait = 1.4; f.yawRate = (R() < 0.5 ? -1 : 1) * 1.5; } return false; }   // a jolt: the cleaner took a bite of mucus (Bshary & Grutter 2002)
  return true;
}

function pose(f, dt, yaw, pitch, ty, tp) { const y0 = f.yaw; f.yaw = wr(f.yaw + cl(wr(yaw - f.yaw) * Math.min(1, dt * 8), -ty * dt, ty * dt)); f.pitch += cl((pitch - f.pitch) * Math.min(1, dt * 7), -tp * dt, tp * dt); f.yawRate = wr(f.yaw - y0) / Math.max(dt, 1e-4); }
function fins(f, dt, v, S, g) { const b = f.sp.beh.speed; f.lift = 0; f.gait = Math.max(0.05, v / b); f.speed = Math.max(v, 0.01); S.stroke(f, g.md, f.sp.beh, dt, 0, 0, 0); f.speed = Math.max(v, 0.01); }
function clearOf(f, dt, S, skip) { for (const o of S.all) { if (o === f || o === skip || !o.home) continue; const m = 0.42 * (f.size + o.size), dx = f.pos.x - o.pos.x, dy = f.pos.y - o.pos.y, dz = f.pos.z - o.pos.z; if (Math.abs(dx) > m || Math.abs(dy) > m || Math.abs(dz) > m) continue; const l = Math.hypot(dx, dy, dz) || 1e-3; if (l < m) { const k = Math.min(m - l, 0.35 * dt) / l; f.pos.x += dx * k; f.pos.y += dy * k; f.pos.z += dz * k; } } }

// ---- CLEANER WRASSE: its own path; on a client it lives in the client's body coordinates (u along the body, th round it), so it can never enter it
export function cleaner(f, dt, S, g, floor) {
  const L = S.newLife, B = L && L.station; if (!B) return; const s = f.size; let N = f.cw;
  if (!N) { N = f.cw = { m: 'home', t: R() * 2, p: [B.x, B.y, B.z], v: [0, 0, 0], w: 0 }; f.pos.set(B.x + gs() * 0.1, B.y + f.i * 0.06, B.z + gs() * 0.1); }
  const q = L.client, V = q && q.vis; N.t -= dt; let sp;
  if (V && V.on && N.m !== 'work' && (f.i === 0 || N.join === undefined ? (N.join = f.i === 0 || R() < 0.6) : N.join)) { N.m = 'work'; N.t = 0; N.on = null; }
  if (!V && N.m === 'work') { N.m = 'home'; N.t = 0; N.join = undefined; }
  f.pal = N.m === 'work' ? q : null;
  if (N.m === 'work') {   // on the client
    const P = q.sp.photoData || {}, Q = q.size, cp = Math.cos(q.pitch), X = [Math.cos(q.yaw) * cp, Math.sin(q.pitch), -Math.sin(q.yaw) * cp], Z = [Math.sin(q.yaw), 0, Math.cos(q.yaw)], Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]]; if (Y[1] < 0) { Y[0] *= -1; Y[1] *= -1; Y[2] *= -1; }
    const half = (u) => { const t = P.top ? lerpA(P.xs, P.top, u) : 0.15, bo = P.bot ? lerpA(P.xs, P.bot, u) : -0.15; return [(t - bo) / 2, (t + bo) / 2, P.width ? (P.thickHalf || 0.08) * cl(lerpA(P.width.x, P.width.w || P.width.k || P.width.y || [1], u) || 1, 0.1, 1) : 0.08]; };
    if (!N.on) { const d = [f.pos.x - q.pos.x, f.pos.y - q.pos.y, f.pos.z - q.pos.z], a = d[0] * X[0] + d[1] * X[1] + d[2] * X[2], y = d[0] * Y[0] + d[1] * Y[1] + d[2] * Y[2], z = d[0] * Z[0] + d[1] * Z[1] + d[2] * Z[2]; const u = cl(0.5 - a / Q, 0.1, 0.95), h = half(u); N.on = { u, th: Math.atan2(y - h[1] * Q, z), r: Math.max(0, Math.hypot(y - h[1] * Q, z) - 0.12 * Q), dir: R() < 0.5 ? 1 : -1, tu: u, tt: 0, ph: R() * 6 }; N.t = 0; const oth = S.all.find((o) => o !== f && o.cw && o.cw.on); N.side = oth ? -oth.cw.side : z >= 0 ? 1 : -1; }
    const O = N.on; if (N.t <= 0) { N.t = 0.45 + R() * 1.25; const du = (0.12 + R() * 0.28)   /* 2026-12-28 owner's film: the pair hung on the tang like wings; now it keeps moving over the body */ * (R() < 0.72 ? O.dir : -O.dir); O.tu = R() < 0.25 ? 0.18 + R() * 0.12 /* the gill cover: worked on for much of tang_cleaned_mata_gijon 8-25 s */ : cl(O.u + du, 0.16, 0.9); if (O.tu <= 0.17 || O.tu >= 0.89) O.dir *= -1; else if (du * O.dir < 0) O.dir *= -1; if (R() < 0.1 && !S.all.some((o) => o !== f && o.cw && o.cw.on)) N.side *= -1; O.tt = (N.side > 0 ? 0 : Math.PI) + N.side * gs() * 0.75; O.dir = Math.sign(O.tu - O.u) || O.dir; }
    const mv = 1.9 * s / Q; O.u += cl((O.tu - O.u) * 3, -mv, mv) * dt; O.th += cl(wr(O.tt - O.th) * 3, -2.4, 2.4) * dt; O.r += cl(-O.r * 2.5, -1.8 * s, 0) * dt; O.ph += dt * (6 + 3 * Math.sin(W.t * 1.3 + f.seed));
    const h = half(O.u), ct = Math.cos(O.th), st = Math.sin(O.th), ry = h[0] * Q, rz = h[2] * Q, py = h[1] * Q + st * ry, pz = ct * rz; let ny = st / Math.max(ry, 1e-3), nz = ct / Math.max(rz, 1e-3); const nl = Math.hypot(ny, nz); ny /= nl; nz /= nl;
    const phi = 0.42 + 0.22 * Math.sin(W.t * 0.7 + f.seed), peck = 0.05 * s * Math.max(0, Math.sin(O.ph)), out = 0.5 * s * Math.sin(phi) + 0.05 * s + peck + O.r, al = -O.dir;   // nose on the skin, tail standing off; small pecks
    const T = [0, 1, 2].map((j) => q.pos.getComponent(j) + X[j] * ((0.5 - O.u) * Q - al * 0.5 * s * Math.cos(phi)) + Y[j] * (py + ny * out) + Z[j] * (pz + nz * out)), D = [0, 1, 2].map((j) => X[j] * al * Math.cos(phi) - (Y[j] * ny + Z[j] * nz) * Math.sin(phi));
    const d = [T[0] - f.pos.x, T[1] - f.pos.y, T[2] - f.pos.z], dl = Math.hypot(...d) || 1e-4, st2 = Math.min(dl, Math.min(3.2 * s, dl * 8) * dt); f.pos.x += d[0] / dl * st2; f.pos.y += d[1] / dl * st2; f.pos.z += d[2] / dl * st2; sp = st2 / Math.max(dt, 1e-4);
    const far = cl((O.r - 0.4 * s) / s, 0, 1), F = [0, 1, 2].map((j) => D[j] * (1 - far) + d[j] / dl * far); pose(f, dt, Math.atan2(-F[2], F[0]), cl(Math.atan2(F[1], Math.hypot(F[0], F[2])), -1.1, 1.1), 7, 5); clearOf(f, dt, S, q);
  } else {
    const near = V && !V.on && q.pos.distanceTo(f.pos) < 0.55 + q.size;   /* was 1.7 m: a client can take 40 s to come, and both hung at the meeting place like stones till it did */ if (!near) N.gd = 0.2 + f.i * 0.9 + R() * 0.8; else N.gd -= dt; const come = near && N.gd <= 0;   // a client is coming: each swims out to meet it, one after the other
    if (come) { N.w += (1 - N.w) * Math.min(1, dt * 3); N.t = Math.max(N.t, 0.3); { const o = W.t * (1.15 + 0.2 * f.i) + f.i * 2.4, r = 0.75 * s + 0.02 * f.i; N.p[0] = B.x + Math.cos(o) * r + (f.i ? 0.08 : 0); N.p[1] = B.y + f.i * 0.05 + 0.25 * s * Math.sin(o * 0.7); N.p[2] = B.z + Math.sin(o) * r; }   /* waits in small loops, never on the spot */ } else { N.w += -N.w * Math.min(1, dt * 3); // ALWAYS ON THE MOVE (owner 2026-12-22 'these guys are frozen in spot'): it swam to a spot and hung there dead still for up to 5 s. Now it patrols its coral: the next place is picked before it reaches this one
      // (never a stop), each leg at its own pace; the second fish trails the first for a while, then goes its own way. Pace and radius are by eye (no footage of a pair alone).
      const gone = Math.hypot(N.p[0] - f.pos.x, N.p[1] - f.pos.y, N.p[2] - f.pos.z) < 0.9 * s; if (N.t <= 0 || gone) { const mate = f.i ? S.all.find((o) => o !== f && o.cw) : null, tail = mate && R() < 0.4; N.t = 4; N.k = R() < 0.18 ? 2.6 : 0.8 + R() * 1.1; let best = null, bs = -9;
        const free = (x, y, z) => y > floor(x, z, y) + s * 0.5 && !(S.okList() || []).some((o) => Math.hypot(x - o[0], z - o[1]) < o[3] + s * 0.45 && y < o[6] + o[4] + s * 0.3 && y > o[6]);
        for (let k = 0; k < 14; k++) { const p = tail ? [mate.pos.x + gs() * 0.12, mate.pos.y + gs() * 0.06, mate.pos.z + gs() * 0.12] : [B.x + gs() * 0.5 + Math.cos(B.a) * 0.1, B.y + 0.03 + gs() * 0.2, B.z + gs() * 0.5 + Math.sin(B.a) * 0.1], ex = p[0] - f.pos.x, ez = p[2] - f.pos.z, l = Math.hypot(ex, p[1] - f.pos.y, ez); if (l < 1.6 * s || !free(...p) || !free((p[0] + f.pos.x) / 2, (p[1] + f.pos.y) / 2, (p[2] + f.pos.z) / 2)) continue;
          const q0 = (ex * Math.cos(f.yaw) - ez * Math.sin(f.yaw)) / l + 0.5 * R(); if (q0 > bs) { bs = q0; best = p; } }   // rather on ahead than straight back
        if (best) N.p = best; else { N.t = 0.4; N.p = [B.x + gs() * 0.15 + Math.cos(B.a) * 0.15, B.y + 0.05, B.z + gs() * 0.15 + Math.sin(B.a) * 0.15]; } } }
    const d = [N.p[0] - f.pos.x, N.p[1] - f.pos.y, N.p[2] - f.pos.z], dl = Math.hypot(...d), vm = come ? Math.min(1.5 * s, dl * 2.2) : (N.k || 1) * s; for (let j = 0; j < 3; j++) N.v[j] += (d[j] / (dl || 1) * vm - N.v[j]) * Math.min(1, dt * (come ? 4 : 2.6));
    f.pos.x += N.v[0] * dt; f.pos.y += N.v[1] * dt; f.pos.z += N.v[2] * dt; sp = Math.hypot(...N.v);
    const yw = come && N.w > 0.6 && sp < 0.35 * s ? Math.atan2(-(B.cz - f.pos.z), B.cx - f.pos.x) + (f.i ? 0.45 : -0.25) : sp > 0.25 * s ? Math.atan2(-N.v[2], N.v[0]) : f.yaw + 0.3 * dt * Math.sin(W.t * 0.4 + f.seed);
    // NO DANCE (owner 2026-12-22 'blue fish swimming very funny'): the see-saw (24 deg at 1.8 Hz, both fish on one clock) was an estimate; no clip of ours shows it
    // and no source gives a rate (motion/newfish.md). Each fish now swims to meet the client on its own delay, place and heading.
    pose(f, dt, yw, cl(Math.atan2(N.v[1], Math.hypot(N.v[0], N.v[2]) + 0.06), -0.35, 0.35), come ? 2.2 : 4, 1.5); clearOf(f, dt, S, null);
  }
  const fl = floor(f.pos.x, f.pos.z, f.pos.y) + s * 0.16; if (f.pos.y < fl) f.pos.y = fl; f.tgt.copy(f.pos); fins(f, dt, sp, S, g); f.home = S.tank;
}

// ---- FIREFISH: a pair over its bolt hole
export function firefish(f, dt, S, g, floor) {
  const H = S.newLife && S.newLife.hole; if (!H) return; const s = f.size; let N = f.ff;
  if (!N) { N = f.ff = { m: 'hang', t: 0, v: [0, 0, 0], o: [0, 0, 0], fl: 2 + R() * 4, e: 1, side: f.i % 2 ? 1 : -1 }; f.pos.set(H.x + H.nx * 0.12, H.y + 0.16 + f.i * 0.05, H.z + H.nz * 0.12); }
  const V = N.v; N.t -= dt; N.fl -= dt; let boss = null; if (N.m !== 'in' && N.m !== 'bolt') for (const o of S.all) { if (o.sp === f.sp || !o.home || o.size < s * 2.2) continue; const dq = o.pos.distanceTo(f.pos), ah = ((f.pos.x - o.pos.x) * Math.cos(o.yaw) - (f.pos.z - o.pos.z) * Math.sin(o.yaw)) / (dq || 1); if (o.speed > 0.03 && dq < (ah > 0.75 ? 0.2 + o.size * 0.6 : 0.08 + o.size * 0.45)) {   /* one that comes AT it, or all but touches it; a fish passing by is no danger (2026-12-22: hid half the time) */ boss = o; break; } }
  if ((boss || f.scared > 0) && N.m !== 'bolt' && N.m !== 'in') { N.m = 'bolt'; N.t = 1.2; f.scared = 0; const m = S.all.find((o) => o !== f && o.sp === f.sp); if (m && m.ff && m.ff.m === 'hang') m.ff.follow = 0.12 + R() * 0.2; }   // the mate follows a moment later
  if (N.follow > 0) { N.follow -= dt; if (N.follow <= 0 && N.m !== 'in') { N.m = 'bolt'; N.t = 1.2; } }
  let gx, gy, gz, vm, acc, sp;
  if (N.m === 'bolt') { const tx = H.x + H.nx * 0.02, tz = H.z + H.nz * 0.02, at = Math.hypot(tx - f.pos.x, tz - f.pos.z) < 0.05 || N.into; N.into = at; gx = at ? H.ix + N.side * H.nz * 0.045 : tx; gz = at ? H.iz - N.side * H.nx * 0.045 : tz; gy = (at && H.iy !== undefined ? H.iy : H.y) + s * 0.2; vm = 9 * s; acc = 30; if (Math.hypot(gx - f.pos.x, gy - f.pos.y, gz - f.pos.z) < 0.03 && at || N.t <= 0) { N.m = 'in'; N.t = 4 + R() * 6; N.into = false; } }
  else if (N.m === 'in') { gx = H.ix + N.side * H.nz * 0.045; gz = H.iz - N.side * H.nx * 0.045; gy = (H.iy !== undefined ? H.iy : H.y) + s * 0.2; vm = 0.4 * s; acc = 3; if (N.t <= 0) { N.m = 'out'; N.t = 3; } }
  else if (N.m === 'out') { gx = H.x + H.nx * 0.1; gz = H.z + H.nz * 0.1; gy = H.y + s * 0.35; vm = 0.9 * s; acc = 3; if (Math.hypot(gx - f.pos.x, gz - f.pos.z) < 0.03 || N.t <= 0) { N.m = 'hang'; N.t = 0; } }   // comes out slowly, low first
  else {   // FEEDING OVER THE HOLE (2026-12-22, owner: 'these little guys look stuck': they stayed inside a 3 cm bubble). Published: hangs facing the current within ~0.5 m of the
    // bottom and picks drifting plankton (Australian Museum, FishBase). So it works a patch in front of the hole: beats up to a bit of food, takes it with a quick dart, lets the
    // water carry it back a little, and moves on; the mate keeps near the first one, on its own clock. No footage of the species: patch size and timing are ESTIMATES.
    const lead = S.all.find((o) => o.sp === f.sp && o.ff && o.ff.m === 'hang'), mate = lead && lead !== f ? lead : null;
    if (N.t <= 0 || !N.p) { const bite = R() < 0.55; N.t = bite ? 0.7 + R() * 0.8 : 1.4 + R() * 2.4; N.snap = bite ? 0.5 : 0;
      for (let k = 0; k < 10; k++) { const hx = H.hx !== undefined ? H.hx : H.x + H.nx * 0.2, hz = H.hz !== undefined ? H.hz : H.z + H.nz * 0.2, a = R() * TAU, r = bite ? 0.1 + R() * 0.16 : 0.12 + R() * 0.3;
        let x, z; if (bite) { x = f.pos.x + Math.cos(a) * r; z = f.pos.z + Math.sin(a) * r; } else if (mate) { x = mate.pos.x + Math.cos(a) * (0.1 + R() * 0.12); z = mate.pos.z + Math.sin(a) * (0.1 + R() * 0.12); } else { x = hx + H.nx * 0.14 + Math.cos(a) * r; z = hz + H.nz * 0.14 + Math.sin(a) * r; }
        const y = H.y + 0.15 + R() * 0.32, q = floor(x, z, y); if (Math.hypot(x - hx, z - hz) > 0.52 || q > y - 0.09 || (x - H.x) * H.nx + (z - H.z) * H.nz < 0.12) continue; N.p = [x, y, z]; break; }
      if (!N.p) N.p = [f.pos.x, f.pos.y, f.pos.z]; }
    if (N.snap > 0) N.snap -= dt; gx = N.p[0]; gy = N.p[1]; gz = N.p[2]; vm = (N.snap > 0 ? 3.4 : 1.15) * s; acc = N.snap > 0 ? 14 : 2.6; if (!(N.snap > 0)) { gx += 0.03 * Math.sin(W.t * 0.9 + f.seed * 5); gy += 0.02 * Math.sin(W.t * 1.3 + f.seed * 3); } }
  const d = [gx - f.pos.x, gy - f.pos.y, gz - f.pos.z], dl = Math.hypot(...d) || 1e-4, w = Math.min(vm, dl * (vm > 5 * s ? 14 : 2.2)); for (let j = 0; j < 3; j++) V[j] += (d[j] / dl * w - V[j]) * Math.min(1, dt * acc);
  f.pos.x += V[0] * dt; f.pos.y += V[1] * dt; f.pos.z += V[2] * dt; sp = Math.hypot(...V); if (N.m !== 'bolt') clearOf(f, dt, S, null);   // (2026-12-22: also in the hole and coming out: the pair lay in each other)
  const up = Math.atan2(W.z, -W.x), hang = N.m === 'hang' && !(N.snap > 0), yw = N.m === 'in' ? Math.atan2(-H.nz, H.nx) : hang ? (sp > 0.55 * s ? up + wr(Math.atan2(-V[2], V[0]) - up) * 0.75 : up + 0.25 * Math.sin(W.t * 0.37 + f.seed)) : sp > 0.2 * s ? Math.atan2(-V[2], V[0]) : f.yaw;
  pose(f, dt, yw, hang ? 0.14 + 0.07 * Math.sin(W.t * 0.5 + f.seed * 2) : cl(Math.atan2(V[1], Math.hypot(V[0], V[2]) + 0.03), -1.0, 0.5), N.m === 'bolt' ? 22 : 2.5, N.m === 'bolt' ? 14 : 1.4);
  f.tgt.copy(f.pos); fins(f, dt, hang ? Math.max(sp, Math.hypot(W.x, W.z) * 0.6) : sp, S, g);
  // the signal: the tall first dorsal spine drops back and snaps up, once or twice; the mate often answers. In the hole and in a bolt it lies flat
  if (N.fl <= 0 && hang) { N.fk = R() < 0.5 ? 2 : 1; N.ft = 0; N.fl = 3 + R() * 7; const m = S.all.find((o) => o !== f && o.sp === f.sp); if (m && m.ff && R() < 0.5) m.ff.fl = Math.min(m.ff.fl, 0.5 + R() * 0.4); }
  let e = N.m === 'hang' ? 1 : 0; if (N.fk > 0) { N.ft += dt; const p = N.ft / 0.42; e = p < 1 ? 1 - 0.8 * Math.sin(Math.PI * p) : 1; if (p >= 1) { N.fk--; N.ft = 0; } } N.e += (e - N.e) * Math.min(1, dt * 18); f.spread = N.e; f.home = S.tank;
}
