// THROUGH THE CAVE IN ONE SWIM (2026-12-22, owner: 'figure out a way that fish can swim in and out nicely and naturally'; tools/rockstutter.mjs: no fish entered in a minute).
// Before: swim to a point, line up, crawl in on a rail, hover, turn on the spot, crawl out. Now one smooth curve drawn before the fish starts: from where it is and the way it is
// heading, in past one side of the mouth, round the widest open part of the cave as big as its body allows, and out past the other side, never stopping. The fish moves ALONG the
// curve at the pace its own strokes give it, slower inside and through the bend. Only fish that fit (caveGrid). A director sends one, now and then two or three of a kind in line.
import { rockDist } from './rockfield.js';
const R = Math.random, TAU = Math.PI * 2, wr = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }, cl = (v, a, b) => Math.max(a, Math.min(b, v));
const H = 0.02;   // m between points of a finished curve
function resample(P) { const out = [P[0].slice()]; let need = H; for (let i = 1; i < P.length; i++) { let a = P[i - 1]; const b = P[i]; let d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); while (d >= need) { const t = need / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; out.push(a); d -= need; need = H; } need -= d; } return out; }
function smooth(P, w, times) { for (let k = 0; k < times; k++) { const S = [[0, 0, 0]]; for (const p of P) { const q = S[S.length - 1]; S.push([q[0] + p[0], q[1] + p[1], q[2] + p[2]]); } P = P.map((p, i) => { const r = Math.min(w, i, P.length - 1 - i), a = S[i - r], b = S[i + r + 1], c = 2 * r + 1; return [(b[0] - a[0]) / c, (b[1] - a[1]) / c, (b[2] - a[2]) / c]; }); } return P; }
export function toursFor(S, f, M) {   // every loop this size of fish can swim: [in point, in dir .. arc .. out point], built once per size
  const G = S.caveGrid(f, M); if (G.tours) return G.tours; const T = G.tours = [], sz = f.size, tx = -M.nz, tz = M.nx, ok = (x, z) => { const c = G.cell(x, z); return c >= 0 && !Number.isNaN(G.Y[c]) && G.par[c] !== -2; };
  const line = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.03); for (let i = 0; i <= n; i++) if (!ok(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const C = []; for (const k of G.spots) { const p = G.at(k), rc = Math.min(G.D[k] - G.rad, 0.3); if (rc < Math.max(0.07, 0.4 * sz)) continue; const dep = -((p[0] - M.x) * M.nx + (p[2] - M.z) * M.nz); C.push({ x: p[0], z: p[2], rc, dep, s: dep + rc * 1.2 }); }
  C.sort((a, b) => b.s - a.s); const pick = []; for (const c of C) { if (pick.length >= 14) break; if (!pick.some((q) => Math.hypot(q.x - c.x, q.z - c.z) < 0.09)) pick.push(c); }
  const tan = (P, c, dir, leave) => { const d = Math.hypot(P[0] - c.x, P[1] - c.z); if (d <= c.rc) return null; const al = Math.acos(c.rc / d), ph = Math.atan2(P[1] - c.z, P[0] - c.x); for (const th of [ph + al, ph - al]) { const q = [c.x + Math.cos(th) * c.rc, c.z + Math.sin(th) * c.rc], tg = [-Math.sin(th) * dir, Math.cos(th) * dir], v = leave ? [P[0] - q[0], P[1] - q[1]] : [q[0] - P[0], q[1] - P[1]]; if (v[0] * tg[0] + v[1] * tg[1] > 0) return { th, q }; } return null; };
  for (const c of pick) for (const dir of [1, -1]) for (let i = -4; i <= 4; i++) { const A = [M.x + M.nx * 0.95 + tx * i * 0.16, M.z + M.nz * 0.95 + tz * i * 0.16], a = tan(A, c, dir, false); if (!a || !line(A, a.q)) continue;
    for (let j = -4; j <= 4; j++) { const B = [M.x + M.nx * 0.95 + tx * j * 0.16, M.z + M.nz * 0.95 + tz * j * 0.16], b = tan(B, c, dir, true); if (!b || !line(b.q, B)) continue; let sw = (b.th - a.th) * dir; while (sw < 0) sw += TAU; while (sw > TAU) sw -= TAU; if (sw < 1.9 || sw > 4.4) continue; T.push({ A, B, c, dir, a: a.th, sw, s: c.s }); } }
  const Q = S.newLife && S.newLife.hole; if (Q) { const hx = Q.hx !== undefined ? Q.hx : Q.x, hz = Q.hz !== undefined ? Q.hz : Q.z, keep = 0.42 + sz * 0.5, sd = (a, b) => { const ux = b[0] - a[0], uz = b[1] - a[1], t = cl(((hx - a[0]) * ux + (hz - a[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1); return Math.hypot(a[0] + ux * t - hx, a[1] + uz * t - hz); };
    for (const t of T) { const on = (th) => [t.c.x + Math.cos(th) * t.c.rc, t.c.z + Math.sin(th) * t.c.rc]; t.s -= 2.5 * Math.max(0, keep - Math.min(sd(t.A, on(t.a)), sd(on(t.a + t.dir * t.sw), t.B))); } }   // the firefish live beside the mouth: traffic keeps to the other side of it (they hid half the time)
  T.sort((a, b) => b.s - a.s); T.length = Math.min(T.length, 60); return T;
}
const yLim = (G, x, z, sz, S) => { const c = G.cell(x, z); if (c < 0 || Number.isNaN(G.FL[c])) return null; return [G.FL[c] + sz * 0.33 + 0.05, G.RF[c] === Infinity ? 99 : G.RF[c] - sz * 0.3 - 0.03, G.IN[c]]; };
function finish(S, f, G, xz, sz, hy) {   // heights along the way: over the floor, under the roof, eased; then the fish's own place and heading joined on
  const n = xz.length, Y = new Array(n); for (let i = 0; i < n; i++) { const L = yLim(G, xz[i][0], xz[i][1], sz, S); Y[i] = L ? (L[1] > 90 ? L[0] + 0.1 + hy * 0.16 : L[0] + Math.max(0, L[1] - L[0]) * (0.15 + hy * 0.6)) : null; }
  for (let i = 1; i < n; i++) if (Y[i] === null) Y[i] = Y[i - 1]; for (let i = n - 2; i >= 0; i--) if (Y[i] === null) Y[i] = Y[i + 1]; return smooth(xz.map((p, i) => [p[0], Y[i], p[1]]), 11, 3);
}
const hermite = (p, d, q, e, out) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) * 1.05; for (let i = 0; i < 40; i++) { const t = i / 40, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, g = t3 - t2; out.push([0, 1, 2].map((k) => a * p[k] + b * l * d[k] + c * q[k] + g * l * e[k])); } return out; };
export function startTour(S, f, M, corals, hullR, floor) {
  const G = S.caveGrid(f, M), T = toursFor(S, f, M); if (!T.length) return false; const sz = f.size;
  for (let tr = 0; tr < 10; tr++) { const t = T[(Math.pow(R(), 1.4) * T.length) | 0], hy = R(), xz = [], seg = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / H); for (let i = 0; i < n; i++) xz.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); }, on = (th) => [t.c.x + Math.cos(th) * t.c.rc, t.c.z + Math.sin(th) * t.c.rc];
    seg(t.A, on(t.a)); const n = Math.ceil(t.sw * t.c.rc / H); for (let i = 0; i < n; i++) xz.push(on(t.a + t.dir * t.sw * i / n)); seg(on(t.a + t.dir * t.sw), t.B); xz.push(t.B);
    const mid = finish(S, f, G, xz, sz, hy), a0 = mid[0], a1 = mid[8], l = Math.hypot(a1[0] - a0[0], a1[2] - a0[2]) || 1, d0 = [Math.cos(f.yaw) * Math.cos(f.pitch), Math.sin(f.pitch), -Math.sin(f.yaw) * Math.cos(f.pitch)], e0 = [(a1[0] - a0[0]) / l, 0, (a1[2] - a0[2]) / l];
    const lead = hermite([f.pos.x, f.pos.y, f.pos.z], d0, a0, e0, []); let good = true, L = 0;
    for (let i = 0; i < lead.length && good; i++) { const p = lead[i]; if (i) L += Math.hypot(p[0] - lead[i - 1][0], p[2] - lead[i - 1][2]); if (i > 3 && (S.newLife && S.newLife.hole && Math.hypot(p[0] - S.newLife.hole.hx, p[2] - S.newLife.hole.hz) < 0.3 + sz * 0.45 || rockDist(p[0], p[1], p[2]) < sz * 0.3 + 0.04 || p[1] < floor(p[0], p[2], p[1]) + sz * 0.3 + 0.03)) good = false;
      if (good && i > 3) for (const q of corals) if (p[1] < q[6] + q[4] + sz * 0.3 && p[1] > q[6] - 0.1 && Math.hypot(p[0] - q[0], p[2] - q[1]) < hullR(q, p[1]) + sz * 0.35) { good = false; break; } }
    if (!good) continue; const P = smooth(resample(lead.concat(mid)), Math.round((0.08 + sz * 0.12) / H), 2), y = (i) => Math.atan2(-(P[i + 1][2] - P[i][2]), P[i + 1][0] - P[i][0]); let bend = 0; for (let i = 6; i < P.length - 8; i += 3) bend = Math.max(bend, Math.abs(wr(y(i + 5) - y(i))) / (5 * H)); if (bend > 1 / Math.max(0.09, sz * 0.32)) continue;
    f.tour = { P, i: 0, s: 0, t: 0 }; return true; }
  return false;
}
export function exitTour(S, f, M) {   // loose under the roof: a smooth way out from here
  const G = S.caveGrid(f, M); let best = -1, bd = 1e9; for (const k of G.spots) { const w = G.at(k), d = Math.hypot(w[0] - f.pos.x, w[2] - f.pos.z); if (d < bd && G.par[k] !== -2) { bd = d; best = k; } } if (best < 0 || bd > 0.5) return false;
  const pts = S.cavePath(G, best).reverse(), e = pts[pts.length - 1]; pts.unshift([f.pos.x, f.pos.y, f.pos.z]); pts.push([e[0] + M.nx * 0.5, e[1] + 0.05, e[2] + M.nz * 0.5]); const P = resample(pts); if (P.length < 12) return false; f.tour = { P: smooth(P, 7, 3), i: 0, s: 0, t: 0, out: true }; return true;
}
export function tourStep(S, f, dt, md, b) {   // one frame along the curve; false = finished
  const T = f.tour, P = T.P, n = P.length, sz = f.size, at = (s) => { const u = cl(s / H, 0, n - 1.001), i = u | 0, t = u - i; return [0, 1, 2].map((k) => P[i][k] + (P[i + 1][k] - P[i][k]) * t); }, head = (s) => { const a = at(s - 0.03), c = at(s + 0.03); return [Math.atan2(-(c[2] - a[2]), c[0] - a[0]), Math.atan2(c[1] - a[1], Math.hypot(c[0] - a[0], c[2] - a[2]) || 1e-4)]; };
  const look = head(T.s + 0.06 + sz * 0.5)[0], now = head(T.s + sz * 0.12), k = Math.abs(wr(look - now[0])) / (0.06 + sz * 0.38), inside = S.inCaveAt(f); T.t += dt; if (inside) T.seen = true;
  let g = inside ? 0.62 : 0.85; const vm = (md.turnMax || 2) * 1.05 / Math.max(k, 0.3); if (g * b.speed > vm) g = Math.max(0.3, vm / b.speed);
  if (!T.out) for (const o of S.all) { if (o === f || !o.home) continue; const dx = o.pos.x - f.pos.x, dy = o.pos.y - f.pos.y, dz = o.pos.z - f.pos.z, r = 0.55 * (sz + o.size) + 0.08; if (Math.abs(dy) < r * 0.8 && Math.hypot(dx, dz) < r && dx * Math.cos(f.yaw) - dz * Math.sin(f.yaw) > 0.05) g = Math.min(g, 0.35); }   // somebody ahead: hang back a little
  if (md.lion) g *= 1.7;   // its glide runs at 0.6 of the asked pace
  if (f.scared > 0) { f.scared -= dt; g = 1.2; }
  f.gait += cl(g - f.gait, -0.5 * dt, 0.35 * dt); const y0 = f.yaw, tm = Math.max(1.2, (md.turnMax || 2) * 1.6); f.yaw = wr(f.yaw + cl(wr(now[0] - f.yaw) * Math.min(1, dt * 9), -tm * dt, tm * dt)); const yr = wr(f.yaw - y0) / Math.max(dt, 1e-4); f.yawRate += (yr - f.yawRate) * Math.min(1, dt * 8);
  const pm = Math.min(0.4, md.pitchMax || 0.4), pr = (md.pitchRate || 1) * dt; f.pitch += cl((cl(now[1] * 0.8, -pm, pm) - f.pitch) * Math.min(1, dt * 4), -pr, pr); f.ptS = f.pitch; f.lift = 0;
  const v = Math.max(S.stroke(f, md, b, dt, 0, 0, 0), 0.02); T.s += v * dt; const p = at(T.s);
  { const O = T.o || (T.o = [0, 0, 0]), q = 1 - 0.6 * dt; O[0] *= q; O[1] *= q; O[2] *= q; let ex = 0, ey = 0, ez = 0;   // other fish are solid here too: it steps aside from its line and drifts back onto it
    for (const o of S.all) { if (o === f || !o.home) continue; const dx = p[0] + O[0] - o.pos.x, dy = p[1] + O[1] - o.pos.y, dz = p[2] + O[2] - o.pos.z, m = 0.4 * (sz + o.size) + 0.03; if (Math.abs(dx) > m || Math.abs(dy) > m || Math.abs(dz) > m) continue; const l = Math.hypot(dx, dy, dz) || 1e-3; if (l < m) { const h = (m - l) * 0.6 / l; ex += dx * h; ey += dy * h * 0.6; ez += dz * h; } }
    const e = Math.hypot(ex, ey, ez), c = 0.5 * dt; if (e > c) { ex *= c / e; ey *= c / e; ez *= c / e; } if (e > 0) { const x = p[0] + O[0] + ex, y = p[1] + O[1] + ey, z = p[2] + O[2] + ez; if (rockDist(x, y, z) > Math.min(sz * 0.2 + 0.04, rockDist(p[0] + O[0], p[1] + O[1], p[2] + O[2])) && y > S.fl(x, z, y) + sz * 0.28) { O[0] += ex; O[1] += ey; O[2] += ez; } }
    p[0] += O[0]; p[1] += O[1]; p[2] += O[2]; }
  f.pos.set(p[0], p[1], p[2]); f.cv = null; f.caveLeg = true; f.timer = 2;
  if (T.s >= (n - 2) * H) { f.tour = null; f.caveLeg = false; f.tourCd = 45 + R() * 60; f.tgt.set(f.pos.x + Math.cos(f.yaw) * 1.6, f.pos.y + 0.15, f.pos.z - Math.sin(f.yaw) * 1.6); f.timer = 3; f.rtCd = 1; f.inCaveFree = 0; return false; }
  f.tgt.set(...at(T.s + 0.3)); return true;
}
const D = { next: 4, kind: null };
export function caveDirector(S, dt, M, start, residents) {   // somebody is usually on the way in, inside or coming out
  D.next -= dt; for (const f of S.all) if (f.tourCd > 0) f.tourCd -= dt; if (D.next > 0) return; D.next = 0.7; const on = S.all.filter((f) => f.tour && !f.tour.out); if (on.length >= 3) return;
  const c = []; for (const f of S.all) { if (!f.home || f.fresh || f.anem || f.tour || f.gz || f.vis || f.gl || f.scared > 0 || f.tourCd > 0 || f.caveLeg || f.sp.beh.style === 'cleaner' || f.sp.beh.style === 'dartfish') continue; if (D.kind && f.sp.id !== D.kind) continue;
    const dx = f.pos.x - M.x, dz = f.pos.z - M.z, d = Math.hypot(dx, dz), fr = dx * M.nx + dz * M.nz; if (d > 3.6 || fr < 0.5 || Math.abs(f.pos.y - M.y) > 1.5) continue; c.push([R() * (residents.has(f.sp.id) ? 2.2 : f.size < 0.3 ? 1.2 : 0.8), f]); }
  c.sort((a, b) => b[0] - a[0]); for (const [, f] of c.slice(0, 5)) if (start(f)) { const more = !D.kind && R() < 0.5; D.kind = more ? f.sp.id : null; D.next = more ? 1.2 + R() : 5 + R() * 7; return; } D.kind = null;
}
