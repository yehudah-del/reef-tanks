// MOVING MOUTH (2026-12-23, owner: 'think through how you can make awesome moving mouths', then "let's see the queen"). ?mouth=0 = the old smooth cap, ?mouthtest=g = held at g.
// The snout in front of body ring `ring` is taken off the loft and replaced by one skin that runs over the lips, turns in at the lip edge and goes back into a dark mouth, with real teeth.
// Surface point = (a, v): a = angle round the mouth axis (0 top, PI/2 the fish's right corner, PI bottom), v = 0 at the body ring .. 1 lip edge .. 2 throat.
// REST pose = the mouth as every real photo shows it: slightly parted, a V notch in side view (ref/candidates/queentrigger_inat i2 i4 i5 i6 i7). g: -1 shut, 0 rest, 1 wide.
// SOURCES, all for this very species (Turingan & Wainwright 1993, J Morphol 215:101; read as text from the authors' PDF; durations = jaw MUSCLE activity, not film of the jaw):
//  - upper jaw fused, NO protrusion: only the lower jaw swings here. Four long stout notched teeth in each half of each jaw (8 above, 8 below).
//  - suction snap ~151 ms, hard bite ~313 ms, chewing ~216 ms a cycle (opening muscles ~50 ms, then closers > 100 ms), up to 23 cycles; then often a blow of water (opener > 100 ms).
// ESTIMATES (nothing found): how far it opens, the size of the breathing movement, chews shown per bite (2-5), crumbs snapped up in open water (every 18-58 s), yawns (every 2-6 min, ~2 s).
import { FIT } from './mouths.json.js';
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), sst = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const MOUTHS = {
  queentrigger: {
    ring: 8, seg: 56, hinge: [0.052, -0.006], open: 0.36, shut: -0.56, lift: -0.07,           // rad: lower jaw down / up from rest, upper lip up when wide
    corner: [0.031, 0.011, 0.036], up: [0.0105, 0.0365], low: [0.0065, 0.0065],              // lip edge: corner (x, y, half width), upper and lower middle, read off the photo's outline
    e: [0.0225, 0.022], bulge: [0.031, 0.042, 0.016],                                          // where the loft hands over to the lips (middle, + at the corner); lip roll above, below, at the corner
    throat: [0.074, -0.002, 0.02, 0.009],
    teeth: null,
    atlas: [1600, 1540, 446, 284, 96, 1926, 120],                                              // skin px of 2048: x, y, width (a 0..PI, mirrored), rows v 0-1, rows v 1-2, tooth row y, its height
  },
};
// ALL THE OTHER FISH (owner 2026-12-23: 'The mouth is good let's skip the teeth. For this and all the others'): shape = src/mouths.json.js (measured by tools/mouth_fit.py), manner = here.
// open / lift = jaw down, upper lip up (rad). bite = seconds of one bite, chew = chews after it, every = seconds between snaps at passing crumbs, yawn = seconds between yawns, calm = [resting gape, breathing].
// All of these are ESTIMATES from how each kind feeds (grazers nip and nip again; plankton pickers snap once, often; the lionfish waits with a shut mouth, then gulps; it is the one that is often seen to yawn).
const graze = { bite: 0.26, chew: [1, 4], every: [16, 45], yawn: [150, 400], calm: [-0.82, 0.22] }, pick = { bite: 0.13, chew: [0, 1], every: [5, 18], yawn: [150, 420], calm: [-0.8, 0.26] }, tube = { bite: 0.14, chew: [1, 3], every: [10, 30], yawn: [240, 600], calm: [-0.85, 0.2] };
const HOW = {
  emperor: { open: 0.16, ...graze }, french: { open: 0.12, ...graze }, regal: { open: 0.2, ...graze }, queenangel: { open: 0.2, ...graze }, blueface: { open: 0.2, ...graze },
  bluetang: { open: 0.2, ...pick, bite: 0.18, every: [8, 26] }, powderblue: { open: 0.2, ...graze }, yellowtang: { open: 0.16, ...graze },
  longnose: { open: 0.08, ...tube }, copperband: { open: 0.08, ...tube }, clowntrigger: { open: 0.3, ...graze, bite: 0.313, chew: [2, 5] }, lionfish: { open: 0.5, lift: -0.2, bite: 0.16, chew: [0, 0], every: [70, 200], yawn: [80, 220], calm: [-0.92, 0.12] },
  clown: { open: 0.3, ...pick }, humbug: { open: 0.24, ...pick }, bluedamsel: { open: 0.24, ...pick }, gramma: { open: 0.3, ...pick, every: [8, 24] }, firefish: { open: 0.35, ...pick, every: [4, 14] }, goldief: { open: 0.3, wide: 0.72, ...pick, every: [4, 14] }, goldiem: { open: 0.35, ...pick, every: [4, 14] }, cleaner: { open: 0.16, ...tube, every: [6, 20] },
};
for (const id in FIT) MOUTHS[id] = { seg: 56, lift: -0.07, teeth: null, ...FIT[id], ...HOW[id] };
Object.assign(MOUTHS.queentrigger, { bite: 0.313, chew: [2, 5], every: [18, 58], yawn: [120, 360], calm: [-0.78, 0.24] });
const Q = typeof location !== 'undefined' ? new URLSearchParams((typeof window !== 'undefined' && window.FISH_QUERY || '') + '&' + location.search.slice(1)) : new URLSearchParams();
export const MOUTH = Q.get('mouth') !== '0', MTEST = Q.get('mouthtest') !== null && Q.get('mouthtest') !== '' ? +Q.get('mouthtest') : null;

// a measured mouth (mouths.json.js) -> what surface() needs: the body in front of the ring follows the real outline, the lips roll forward just as far as in the picture
function fitted(P, loft, x0) {
  const at = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; };
  const body = (x, a) => { const p = loft(x, a), t = loft(x, 0)[1], b = loft(x, Math.PI)[1], k = 1 - sst(0.45 * x0, x0, x), q = (p[1] - b) / (t - b || 1), t2 = t + (at(P.prof[0], x) - t) * k, b2 = b + (at(P.prof[1], x) - b) * k; return [p[0], b2 + (t2 - b2) * q, p[2]]; };
  const cz = (P.wide || 0.95) * Math.abs(body(P.corner[0], Math.PI / 2)[2]), H = P.hinge, F = { ...P, front: null, corner: [P.corner[0], P.corner[1], cz], bulge: [0.02, 0.02, 0.45 * P.corner[0]], throat: [H[0] + 0.022, H[1] + 0.003, 0.5 * cz, Math.min(0.009, 0.12 * (loft(H[0], 0)[1] - loft(H[0], Math.PI)[1]))] };
  for (const j of [0, 1]) { let best = 9; for (let m = 0.002; m < 0.09; m += 0.002) { const B = [...F.bulge]; B[j] = m; const s = surface({ ...F, bulge: B }, body, x0); let x = 9; for (let v = 0.46; v < 1; v += 0.03) x = Math.min(x, s(j ? Math.PI : 0, v)[0]); const e = Math.abs(x - P.front[j]); if (e < best) { best = e; F.bulge[j] = m; } } }
  return [F, body, x0];
}
// loft(x, a) -> [x, y, z] on the old body; returns point(a, v) in fish units (x from the snout tip)
export function surface(P, loft, x0) {
  if (P.front) { const [F, body] = fitted(P, loft, x0), q = surface(F, body, x0); q.P = F; return q; }
  const [cx, cy, cz] = P.corner;
  const rim = (a) => { const s = Math.abs(Math.sin(a)), f = Math.pow(Math.max(0, 1 - Math.pow(s, 2.4)), 0.62), t = Math.cos(a) >= 0 ? P.up : P.low; return [cx + (t[0] - cx) * f, cy + (t[1] - cy) * f, cz * Math.sin(a)]; };
  const xe = (a) => { const s2 = Math.sin(a) ** 2; return P.e.length === 3 ? (Math.cos(a) >= 0 ? P.e[0] : P.e[1]) * (1 - s2) + P.e[2] * s2 : P.e[0] + P.e[1] * s2; };
  const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };
  return (a, v) => {
    const E = xe(a), s = Math.sin(a), c = Math.cos(a), V1 = 0.45;
    if (v <= V1) return loft(x0 + (E - x0) * (v / V1), a);
    if (v <= 1) {
      const t = (v - V1) / (1 - V1), A = loft(E, a), A1 = loft(E + 0.002, a), dA = norm(A.map((q, i) => q - A1[i])), B = rim(a), k = Math.abs(s) ** 3, m = (c >= 0 ? P.bulge[0] : P.bulge[1]) * (1 - k) + P.bulge[2] * k;
      const dB = norm([0.85, c * 0.35, -s * 0.75]), t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = -2 * t3 + 3 * t2, h3 = t3 - t2;
      return A.map((q, i) => h0 * q + h1 * m * dA[i] + h2 * B[i] + h3 * m * dB[i]);
    }
    const t = v - 1, B = rim(a), T = P.throat, D = [T[0], T[1] + T[3] * c, T[2] * s], pb = 0.005 * Math.sin(Math.PI * Math.min(1, t * 1.6));   // the lining opens a little behind the lips, then narrows to the throat
    return [B[0] + (D[0] - B[0]) * t, B[1] + (D[1] - B[1]) * t + pb * c, B[2] + (D[2] - B[2]) * t];
  };
}
// signed share of the jaw's swing at (a, v): + lower jaw (0..1), - upper lip
export function weight(a, v) {
  const c = Math.cos(a), lo = sst(0.22, -0.5, c) , up = sst(0.1, 0.7, c), r = v <= 1 ? sst(0.02, 0.62, v) : 1 - sst(1.55, 2, v);
  return lo * r - up * r * 0.999;
}
const uvA = (P, a, v) => { const [X, Y, W, H1, H2] = P.atlas, f = Math.acos(cl(Math.cos(a), -1, 1)) / Math.PI; return [(X + 1 + f * (W - 2)) / 2048, 1 - (v <= 1 ? Y + 1 + v * (H1 - 2) : Y + H1 + 1 + (v - 1) * (H2 - 2)) / 2048]; };

// adds the piece: push(x, y, z, u, v) -> index; returns {ring0: [indices of the body ring's points], w: Map(index -> [weight, inside 0..1])}
export function addMouth(P, surf, push, idx, M) {
  P = surf.P || P; const S = P.seg, V = [0, 0.11, 0.22, 0.33, 0.45, 0.55, 0.64, 0.73, 0.82, 0.91, 1, 1.12, 1.3, 1.6, 2], w = new Map(), rows = [], ang = (k) => (k / 2 + 0.5) / M * Math.PI * 2;
  for (const v of V) {
    const row = []; for (let k = 0; k < S; k++) {
      let a = ang(k), p = surf(a, v); if (v === 0 && k % 2) { const p0 = surf(ang(k - 1), 0), p1 = surf(ang(k + 1), 0); p = p0.map((q, i) => (q + p1[i]) / 2); }   // on the body's own edge, no gap
      const u = uvA(P, a, v), i = push(p[0], p[1], p[2], u[0], u[1]); w.set(i, [weight(a, v), v > 1 ? 1 : 0]); row.push(i); }
    rows.push(row);
  }
  for (let r = 0; r < rows.length - 1; r++) for (let k = 0; k < S; k++) { const a = rows[r][k], b = rows[r][(k + 1) % S], c = rows[r + 1][k], d = rows[r + 1][(k + 1) % S]; idx.push(a, c, b, b, c, d); }   // same winding as the loft (which runs the other way)
  const T = P.throat, uc = uvA(P, Math.PI / 2, 2), mid = push(T[0] + 0.002, T[1], 0, uc[0], uc[1]); w.set(mid, [0, 1]); const L = rows[rows.length - 1]; for (let k = 0; k < S; k++) idx.push(L[k], mid, L[(k + 1) % S]);
  // TEETH (owner on Gemini's picture: 'those are human teeth'): not from that picture. From the anatomy paper + photo i6: in each jaw eight long stout chisels, held close to one another, leaning
  // FORWARD out of the mouth, the middle pair largest, each narrowing a little to a slanted, notched edge. Each stands on a curved row just inside the lip edge.
  if (!P.teeth) return { ring0: rows[0], w };   // owner 2026-12-23: 'The mouth is good let's skip the teeth. For this and all the others'
  const G = P.teeth, [AX, , AW] = P.atlas, TY = P.atlas[5], TH = P.atlas[6], sum = G.size.reduce((a, b) => a + b, 0);
  for (const f of [true, false]) for (const sd of [1, -1]) { let at = 0; const s1 = f ? 1 : -1; for (let i = 0; i < G.size.length; i++) {
    const wd = G.size[i] / sum * G.span * (f ? 1 : 0.93), z = sd * (at + wd / 2); at += wd; const K = Math.pow(G.size[i] / G.size[0], 0.8), q = z / G.span, y0 = (f ? P.up : P.low)[1] + s1 * G.sink - (f ? 1 : -0.35) * 0.010 * q * q, x0 = (f ? P.up : P.low)[0] + G.back + (f ? 0 : 0.0025) + G.curve * q * q;
    const L = (f ? G.up : G.low) * K, wt = f ? -0.999 : 1, slope = 2 * G.curve * z / (G.span * G.span), th = G.thick * (0.6 + 0.4 * K) / 2;
    const ring = (t, w2, t2) => [[-1, 1], [-0.1 * sd, 1], [1, 1], [1, -1], [-0.1 * sd, -1], [-1, -1]].map(([sx, sf], c) => {
      const mid = c === 1 || c === 4, outer = sx * sd > 0, tl = t < 1 ? t : mid ? 0.92 : outer ? 0.88 : 1, zz = z + sx * w2, xx = x0 + slope * sx * w2 - sf * t2 - G.lean * L * tl, yy = y0 - s1 * L * tl;
      const n = push(xx, yy, zz, (AX + 6 + (i + 0.5 + sx * 0.45) / 4 * (AW - 12)) / 2048, 1 - (TY + 4 + tl * (TH - 8)) / 2048); w.set(n, [wt, 2]); return n; });
    const A = ring(0, wd * 0.47, th), B = ring(0.72, wd * 0.48, th * 0.9), C = ring(1, wd * 0.38, th * 0.3);
    for (const [p, r] of [[A, B], [B, C]]) for (let j = 0; j < 6; j++) { const a1 = p[j], b1 = p[(j + 1) % 6], c1 = r[j], d1 = r[(j + 1) % 6]; if (f) idx.push(a1, c1, b1, b1, c1, d1); else idx.push(a1, b1, c1, b1, d1, c1); }
    for (const [x, y, z2] of [[0, 1, 5], [1, 4, 5], [1, 2, 4], [2, 3, 4]]) { if (f) idx.push(C[x], C[z2], C[y]); else idx.push(C[x], C[y], C[z2]); }
  } }
  return { ring0: rows[0], w };
}

// how far open the mouth is now, -1 .. 1.  t = the shader's clock (breathing keeps step with the gill covers), rate = the gills' rad/s, ph = the fish's gill phase
const R = Math.random;
export function gape(f, dt, t, rate, ph) {
  if (MTEST !== null) return MTEST; if (typeof window !== 'undefined' && window.MOUTHTEST !== undefined) return window.MOUTHTEST;   // held open for a check (tools/mouthlook.mjs)
  const P = f.mouthP || MOUTHS.queentrigger, rr = (q) => q[0] + R() * (q[1] - q[0]), S = f.mouthS || (f.mouthS = { acts: [], y: R() * P.yawn[1], s: 2 + R() * P.every[1], bite: -1, g: 0 });
  const gill = 0.5 + 0.5 * Math.sin(t * rate + ph); let g = P.calm[0] + P.calm[1] * (1 - gill);        // calm = nearly shut; the mouth opens as the gill covers close (two-pump breathing)
  const pick = f.gz && f.gz.on ? Math.floor(f.gz.t / f.gz.G.bite) : -1;
  if (pick >= 0 && pick !== S.bite) { S.bite = pick; feed(f); } if (pick < 0) S.bite = -1;
  S.s -= dt; if (S.s <= 0 && !S.acts.length) { feed(f); S.s = rr(P.every); }   // snaps up a drifting crumb as it swims (how often = estimate); no steering, so nothing can hit the reef
  S.y -= dt; if (S.y <= 0 && !S.acts.length) { yawn(f); S.y = rr(P.yawn); }
  const A = S.acts[0]; if (A) { A.t += dt; const u = A.t / A.d; if (u >= 1) S.acts.shift(); else g = act(A, u, g); }
  S.g += (g - S.g) * Math.min(1, dt * 45); return cl(S.g, -1, 1);
}
const act = (A, u, rest) => {
  if (A.k === 'yawn') { const o = sst(0, 0.42, u) * (1 - sst(0.62, 1, u)); return rest + (1 - rest) * o; }
  if (A.k === 'blow') { const o = sst(0, 0.3, u) * (1 - sst(0.75, 1, u)); return rest + (-0.15 - rest) * o; }
  const op = A.k === 'chew' ? 0.3 : 0.38, peak = A.k === 'chew' ? 0.15 : 0.8;                  // bite: opens, then the long hard close; chew: ~50 ms opening of ~216 ms
  return u < op ? rest + (peak - rest) * sst(0, op, u) : u < 0.72 ? peak + (-1 - peak) * sst(op, 0.72, u) : -1 + (rest + 1) * sst(0.86, 1, u);
};
export function feed(f) { const S = f.mouthS; if (!S) return; const P = f.mouthP || MOUTHS.queentrigger; S.acts = [{ k: 'bite', d: P.bite, t: 0 }]; const n = P.chew[0] + Math.floor(R() * (P.chew[1] - P.chew[0] + 1)); for (let i = 0; i < n; i++) S.acts.push({ k: 'chew', d: 0.216 * (P.bite / 0.313) ** 0.5 * (0.9 + R() * 0.2), t: 0 }); if (n > 1 && R() < 0.35) S.acts.push({ k: 'blow', d: 0.3, t: 0 }); }   // a blow in about 35 % of feeding sequences (J Exp Biol 180:209)
export function yawn(f) { const S = f.mouthS; if (S) S.acts = [{ k: 'yawn', d: 1.9 + R() * 0.6, t: 0 }]; }
