// HOW CLOWNFISH LIVE IN THEIR ANEMONE (owner 2026-12-22: "Clownfish habits not lifelike"). Before: six equal fish, level, each drifting to a new
// random point every 2-5 s. From motion/clips/clown_wuppertal01/02_1080.webm (tools/clown_nest.py; notes in motion/clown.md "HABITS"):
//  - REST: the big fish lies over the rim for 20+ s, ~45 deg HEAD UP, tail hanging outside, body rocking +-8 deg at ~0.95 Hz with the tail sweeping,
//    its middle moving only 0.03 body lengths; pectorals keep opening.
//  - CROSS: slides over the top touching the tentacles at ~0.4 body lengths / s, turns round at the edge.
//  - LOOP: swims out 1-2 body lengths, round and back down head first, then settles again.
//  - TUCK: the smaller fish stays under the raised rim beside the column.
//  Sizes: one big female, a smaller male, then smaller ones, each ~4/5 of the next (Buston 2003, Amphiprion percula size queue).
const RANK = [1.32, 1.02, 0.8, 0.66, 0.56, 0.5], TAU = 6.283185, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function rankClowns(fishes, base) { fishes.forEach((f, i) => { f.rank = i; f.size = base * RANK[Math.min(i, RANK.length - 1)]; f.nl = null; }); }

// ROCK BESIDE AND ABOVE (2026-12-28, tools/fishstrip.mjs: a clown swam through a rock face): `floor` only knows the ground below, so routes and resting places now also keep off the rock's true 3D shape
// (E.rock = [distance, way out] from src/rockfield.js). Seat: nose, middle and tail clear. Route: every point pushed out to 0.4 of a length, then smoothed; one that still cuts the rock is thrown away.
function seatClear(rock, p, yaw, pitch, s) { if (!rock) return true; const c = Math.cos(pitch); for (const a of [-0.42, 0, 0.46]) if (rock[0](p[0] + Math.cos(yaw) * c * a * s, p[1] + Math.sin(pitch) * a * s, p[2] - Math.sin(yaw) * c * a * s) < s * (a ? 0.1 : 0.2)) return false; return true; }
function offRock(rock, P, s) { if (!rock) return true; const n = P.length, o = [0, 0, 0], need = (i) => 0.4 * s * Math.min(1, i / 7, (n - 1 - i) / 7);
  for (let k = 0; k < 4; k++) { for (let i = 1; i < n - 1; i++) { const p = P[i], w = need(i), d = rock[0](p[0], p[1], p[2]); if (d < w) { rock[1](p[0], p[1], p[2], o); for (let j = 0; j < 3; j++) p[j] += o[j] * (w - d); } }
    for (let q = 0; q < 2; q++) for (let i = 1; i < n - 1; i++) for (let j = 0; j < 3; j++) P[i][j] = (P[i - 1][j] + 2 * P[i][j] + P[i + 1][j]) / 4; }
  for (let i = 6; i < n - 6; i++) if (rock[0](P[i][0], P[i][1], P[i][2]) < s * 0.24) return false; return true; }

function spot(f, h, all, floor, R, deep, blocked, rock) {   // a resting place on the anemone: {p, yaw, pitch}
  for (let t = 0; t < 40; t++) { let p, yaw, pitch, tuck = false; const s = f.size;
    if (!deep && f.rank === 1 && R() < 0.65 && t < 20) {   // under the raised rim, facing along it
      const a = h.lift + (R() - 0.5) * 1.5, d = h.disc(1, a, false), side = R() < 0.5 ? 1 : -1; tuck = true;
      p = [h.x + d[0] + Math.cos(a) * s * 0.12, h.y0 + d[1] - s * 0.34, h.z + d[2] + Math.sin(a) * s * 0.12]; yaw = -(a + side * (1.9 + R() * 0.5)); pitch = 0.08 + R() * 0.3;
    } else { const a = R() * TAU, rho = deep ? 0.15 + R() * 0.4 : f.rank === 0 ? 0.72 + R() * 0.24 : f.rank === 1 ? 0.6 + R() * 0.35 : 0.2 + R() * 0.7, d = h.disc(rho, a), n = h.nor(rho, a), k = h.len * (deep ? 0.4 : 0.62) + s * (deep ? 0.05 : 0.13);
      p = [h.x + d[0] + n[0] * k, h.y0 + d[1] + n[1] * k, h.z + d[2] + n[2] * k];
      const rim = clamp((rho - 0.45) / 0.35, 0, 1); yaw = -(a + Math.PI) + (R() - 0.5) * (1.4 + 4.5 * (1 - rim)); pitch = 0.12 + R() * 0.2 + rim * (0.14 + R() * 0.12); }   // over the rim: head over the disc and up, tail outside
    const ok = all.every((o) => o === f || !o.nl || !o.nl.to || Math.hypot(o.nl.to.p[0] - p[0], o.nl.to.p[1] - p[1], o.nl.to.p[2] - p[2]) > 0.55 * (s + o.size)) && p[1] > floor(p[0], p[2], p[1]) + s * 0.2 && !(blocked && blocked(p[0], p[1], p[2], s)) && seatClear(rock, p, yaw, pitch, s);
    if (ok || t === 39) return { p, yaw: wrap(yaw), pitch, tuck }; } }

function curve(pts, dirs, s) {   // Hermite pieces through the points, tangents along dirs (null = through-line); sampled polyline with lengths
  const D = pts.map((p, i) => dirs[i] || (() => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...v) || 1; return v.map((x) => x / l); })()), P = [];
  for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], L = clamp(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.1, s * 0.9, 1.2);
    for (let k = i ? 1 : 0; k <= 20; k++) { const t = k / 20, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = -2 * t3 + 3 * t2, h3 = t3 - t2; P.push([0, 1, 2].map((j) => h0 * a[j] + h1 * L * D[i][j] + h2 * b[j] + h3 * L * D[i + 1][j])); } }
  return P; }
function lens(P) { const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); return c; }
function at(N, s, out) { const { P, c } = N; s = clamp(s, 0, c[c.length - 1]); let i = N.i || 1; while (i > 1 && c[i - 1] > s) i--; while (i < c.length - 1 && c[i] < s) i++; N.i = i; const t = (s - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]); for (let j = 0; j < 3; j++) out[j] = P[i - 1][j] + (P[i][j] - P[i - 1][j]) * t; return out; }

function plan(f, E, kind, to) {   // the way to the next resting place; false = blocked
  let free = false; const { h, floor, blocked, R } = E, s = f.size, cp = Math.cos(f.pitch), d0 = [Math.cos(f.yaw) * cp, Math.sin(f.pitch) * 0.7, -Math.sin(f.yaw) * cp], d1 = [Math.cos(to.yaw), 0.1, -Math.sin(to.yaw)], pts = [[f.pos.x - (f.ox || 0), f.pos.y - (f.oy || 0), f.pos.z - (f.oz || 0)]], top = h.y0 + h.H + h.len;
  if (kind === 'loop') { const reach = (f.rank === 0 ? 1 + R() * 1.4 : 0.8 + R() * 1.2) * s, a = Math.atan2(f.pos.z - h.z, f.pos.x - h.x) + (R() - 0.5) * 1.2, side = R() < 0.5 ? 1 : -1, y = top + s * (0.1 + R() * 1.1);
    for (const [da, k] of [[0.5, 0.8], [1.5, 1], [2.3, 0.7]]) pts.push([h.x + Math.cos(a + side * da) * (h.r + reach * k), y + s * (k - 0.8) * 1.5, h.z + Math.sin(a + side * da) * (h.r + reach * k)]); }
  else if (kind === 'cross') { const m = [(pts[0][0] + to.p[0]) / 2, 0, (pts[0][2] + to.p[2]) / 2], q = 0.45; pts.push([m[0] + (h.x - m[0]) * q, h.surf(m[0] + (h.x - m[0]) * q - h.x, m[2] + (h.z - m[2]) * q - h.z) + h.len * 0.75 + s * 0.12, m[2] + (h.z - m[2]) * q]); }
  if (to.tuck) { const ax = to.p[0] - h.x, az = to.p[2] - h.z, l = Math.hypot(ax, az) || 1; pts.push([to.p[0] + ax / l * s * 0.9 - d1[0] * s * 0.7, to.p[1] + s * 0.15, to.p[2] + az / l * s * 0.9 - d1[2] * s * 0.7]); }
  pts.push(to.p); const P = curve(pts, pts.map((_, i) => (i === 0 ? d0 : i === pts.length - 1 ? d1 : null)), s), n = P.length;
  for (let i = 1; i < n; i++) { const p = P[i], last = i > n - 10; let lo = floor(p[0], p[2], p[1]) + s * 0.3; if (!(to.tuck && i > n - 24)) lo = Math.max(lo, h.surf(p[0] - h.x, p[2] - h.z) + h.len * 0.5 + s * 0.05); if (!last && p[1] < lo) p[1] = lo; if (!last) { const bl = blocked(p[0], p[1], p[2], s); if (!bl) free = true; else if (free || i > n / 2) return false; } }   // a fish that sits against a coral may always leave
  for (let k = 0; k < 3; k++) for (let i = 1; i < n - 1; i++) P[i][1] = (P[i - 1][1] + 2 * P[i][1] + P[i + 1][1]) / 4;
  if (!offRock(E.rock, P, s) && kind !== 'hide' && kind !== 'food') return false;
  f.nl = { kind, to, P, c: lens(P), s: 0, i: 1, v: Math.min(f.speed || 0, s), t: 0 }; return true; }

function next(f, E, kind) {
  const { R, h, all, floor } = E; for (let k = 0; k < 14; k++) { const to = spot(f, h, all, floor, R, kind === 'hide', E.blocked, E.rock), kd = kind === 'loop' && k > 9 ? 'cross' : kind; if (plan(f, E, kd, to)) return; }
  const to = spot(f, h, all, floor, R, false, E.blocked, E.rock); f.nl = { kind: 'rest', to: { ...to, p: [f.pos.x - (f.ox || 0), f.pos.y - (f.oy || 0), f.pos.z - (f.oz || 0)] }, t: 0, dur: 4 }; }

const Q = [0, 0, 0], Q2 = [0, 0, 0];
// one frame. E = {h host, all clowns, near all fish, floor(x,z,y), blocked(x,y,z,size), R, food, stroke()}
export function clownHome(f, dt, E) {
  const { h, R } = E, s = f.size; let N = f.nl; f.wt = (f.wt || f.seed * 9) + dt;
  if (f.scared > 0) { f.scared -= dt; if (!N || N.kind !== 'hide') next(f, E, 'hide'); N = f.nl; }   // startled: straight down among the tentacles
  else if (E.food && E.food.length && !(N && N.kind === 'food' && N.t < 0.4)) { let fp = null, fd = 1.6; for (const q of E.food) { if (q.eaten) continue; const d = Math.hypot(q.pos.x - h.x, q.pos.y - h.y0 - h.H, q.pos.z - h.z); if (d < fd) { fd = d; fp = q; } }
    if (fp) { if (f.pos.distanceTo(fp.pos) < s * 0.6 + 0.06) fp.eaten = true; else plan(f, E, 'food', { p: [fp.pos.x, fp.pos.y, fp.pos.z], yaw: Math.atan2(-(fp.pos.z - f.pos.z), fp.pos.x - f.pos.x), pitch: 0 }); N = f.nl; } }
  if (!N) { const to = spot(f, h, E.all, E.floor, R, false, E.blocked, E.rock); f.pos.set(...to.p); f.yaw = to.yaw; f.pitch = to.pitch; N = f.nl = { kind: 'rest', to, t: 0, dur: 2 + R() * 14 }; f.ox = f.oy = f.oz = 0; }
  const yaw0 = f.yaw; N.t += dt; let v = 0;
  if (N.kind === 'rest') {   // REST: rocks in place, tail sweeping
    const w = TAU * 0.95 * Math.pow(0.17 / s, 0.35), k = Math.min(1, N.t / 1.2), am = k * (0.65 + 0.35 * Math.sin(f.wt * 0.7 + f.seed)); f.wP = (f.wP || f.seed) + dt * w; const sn = Math.sin(f.wP), sd = 0.035 * s * am * Math.sin(f.wP + 0.7);
    const yT = N.to.yaw + 0.17 * am * sn + 0.16 * k * Math.sin(f.wt * 0.31 + f.seed * 3); f.yaw = wrap(f.yaw + clamp(wrap(yT - f.yaw) * Math.min(1, dt * 9), -2.6 * dt, 2.6 * dt));
    f.pitch += clamp((N.to.pitch + 0.05 * Math.sin(f.wt * 0.53 + f.seed) - f.pitch) * dt * 2, -1.1 * dt, 1.1 * dt);
    Q[0] = N.to.p[0] + Math.sin(f.yaw) * sd; Q[1] = N.to.p[1] + 0.012 * s * k * Math.sin(f.wt * 1.1 + f.seed); Q[2] = N.to.p[2] + Math.cos(f.yaw) * sd;
    if (N.t > N.dur) next(f, E, R() < (f.rank === 0 ? 0.42 : 0.28) ? 'loop' : 'cross');
  } else {   // on the way
    const end = N.c[N.c.length - 1], left = end - N.s, pace = { cross: 0.42, loop: 1.05, food: 2.2, hide: 3.2 }[N.kind] * (0.9 + 0.2 * Math.sin(f.seed * 5 + N.c.length)); at(N, N.s + s * 0.35, Q); at(N, N.s - s * 0.12, Q2);
    let tx = Q[0] - Q2[0], ty = Q[1] - Q2[1], tz = Q[2] - Q2[2]; if (left < s * 0.35) { const k = left / (s * 0.35); tx = tx * k + Math.cos(N.to.yaw) * s * 0.4 * (1 - k); ty *= k; tz = tz * k - Math.sin(N.to.yaw) * s * 0.4 * (1 - k); }
    const hl = Math.hypot(tx, tz), dy = hl > 1e-5 ? wrap(Math.atan2(-tz, tx) - f.yaw) : 0, want = Math.min(pace, 0.1 + 1.3 * left / s) * s * clamp(1.25 - Math.abs(dy) * 1.1, 0.12, 1);
    N.v += clamp(want - N.v, -3 * s * dt, (N.kind === 'hide' ? 9 : 1.6) * s * dt); v = N.v; N.s += v * dt; f.yaw = wrap(f.yaw + clamp(dy * Math.min(1, dt * 7), -2.6 * dt, 2.6 * dt) * (N.kind === 'hide' ? 2 : 1));
    f.pitch += clamp((clamp(Math.atan2(ty, Math.max(hl, 1e-3)), -0.6, 0.5) - f.pitch) * Math.min(1, dt * 4), -1.6 * dt, 1.6 * dt); at(N, N.s, Q);
    if (N.s >= end - 0.004 || N.t > 30) { if (N.kind === 'food') next(f, E, 'cross'); else f.nl = { kind: 'rest', to: { ...N.to, p: [Q[0], Q[1], Q[2]] }, t: 0, dur: N.kind === 'hide' ? 4 + R() * 5 : f.rank < 2 ? 4 + R() * 9 : 3 + R() * 7 /* 2026-12-23: shorter rests, more passes through the tentacles (A. bicinctus, 4749: never still in 214 s) */ }; }
  }
  // never inside another fish: a soft offset from its own way, let go again over half a second
  let ox = f.ox || 0, oy = f.oy || 0, oz = f.oz || 0; const kf = Math.exp(-dt / 0.5); ox *= kf; oy *= kf; oz *= kf; let px = Q[0] + ox, py = Q[1] + oy, pz = Q[2] + oz;
  for (const o of E.near) { if (o === f || !o.home) continue; const m = 0.4 * (s + o.size), dx = px - o.pos.x, dy = py - o.pos.y, dz = pz - o.pos.z; if (Math.abs(dx) > m || Math.abs(dy) > m || Math.abs(dz) > m) continue; const l = Math.hypot(dx, dy, dz) || 1e-3; if (l < m) { const k = Math.min((m - l) / l * 0.5, 0.5 * dt / l); ox += dx * k; oy += dy * k; oz += dz * k; px += dx * k; py += dy * k; pz += dz * k; } }
  f.ox = ox; f.oy = oy; f.oz = oz; f.pos.set(px, py, pz); f.tgt.set(N.to.p[0], N.to.p[1], N.to.p[2]);
  f.yawRate = wrap(f.yaw - yaw0) / Math.max(dt, 1e-4); f.lift = 0; const ph = f.phase, bs = E.speed; f.gait = Math.max(0.05, v / bs); f.speed = Math.max(v, 0.02); E.stroke(f, dt); f.speed = Math.max(v, 0.02);
  if (N.kind === 'rest') { f.phase = ph + dt * TAU * 0.95 * Math.pow(0.17 / s, 0.35); f.pamp += (0.9 - f.pamp) * Math.min(1, dt * 6); f.spread += (1 - f.spread) * Math.min(1, dt * 3); } }
