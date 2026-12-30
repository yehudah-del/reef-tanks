// RELAX CAMERA (owner 2026-11-24, replaces the Documentary shots: "the documentary camera ... it's terrible - jerking all around, sand views",
// then "maybe documentary is the wrong word and system. I'm just looking for a relaxing camera view that slowly explores the reef for you and
// is always focused on something interesting NOT SAND", and "NOT one smooth path, that's not interesting").
//
// Like a relaxed diver: drift to something interesting (an anemone with its clowns, the carpet, the cave mouth, a big coral, a group of fish),
// look at it for a while with a tiny drift, then wander on to the next thing nearby. No cuts, no fixed loop.
// Why the old camera jerked: ~10 systems re-decided side, aim, lift, collision push and subject every half second while moving and fought each
// other. Here EVERYTHING is decided before a move starts and then played back:
//  - the viewing spot is chosen from many candidates, each checked clear of rock / coral / anemones, with a clear sight line, and scored by
//    what the lens would see (frameMix: reef share, sand share); views with more than a thin strip of sand are thrown out;
//  - the route there is one curve checked clear end to end before it starts (around or over the reef if the straight line is blocked), and
//    the views along it are scored too;
//  - the camera moves along that curve on one eased timing (slow start, slow arrival): no springs fighting, nothing pushes the lens mid-move;
//  - the view turns on one eased look target, with a turn-rate and turn-acceleration cap, and never tilts down at sand.
// Follow-a-fish keeps the old DocCam code (mode 'follow').
import * as THREE from 'three';
import { DocCam, OKC as HULLS, hullR as hullAt } from './doccam.js'; import { rockDist, fieldReady } from './rockfield.js';
import { floorY, sandY, bommieTop, fishFloor, caveMouth, bommiePlacement } from './world.js';
import { VIEWS, START, RING, TUNNEL, SWIM_V, swimAt, swimEase } from './relaxviews.js';
import { AUTHORED } from './reefdesign.js';
import { FishDirector, PORTRAIT, HERO as STARS, clearMap } from './fishcam.js'; import { calmCam } from './calmcam.js';   // phones: close-ups of the fish

// LOW SUBJECTS (cave mouth, anything just over the sand): aim a little above them so they sit in the lower part of the picture with rock
// above, not in the middle of a sand foreground (tools/relaxcave.mjs: cave views straight at the mouth 27-47 % sand, all thrown out; aimed 0.4 m
// above it 0-8 %)
const RELAX_K = +(new URLSearchParams(location.search).get('relaxk') || 1.25);   // 2026-11-24 owner (second time): "relax camera is still a little too close": every stand-off x1.25 more (?relaxk=)
const lowUp = (p) => Math.max(0, Math.min(0.35, 0.55 - (p.y - sandY(p.x, p.z))));
const ss = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const OKC = () => (window.MASS_DBG ? window.MASS_DBG.ok : []);
const MIX = [0, 0, 0], UP = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Vector3(), _s = new THREE.Vector3(), _t = new THREE.Vector3();
const PEAK_V = 0.24;              // m/s top speed of a move at the default dial (eased: average ~2/3 of it)
const TURN = 12 * Math.PI / 180;  // max view turn rate at the default dial
const TURN_A = 0.5;               // max turn acceleration, rad/s^2
const SAND_MAX = +(new URLSearchParams(location.search).get('sandmax') || 0.08), REEF_MIN = 0.25,   /* 2026-12-01 wider room: sand p50 5.8 % at 0.08; 0.06 / 0.07 cut it to 4.8 / 5.3 % but fish look time fell to 32 / 38 % (fish hover over sand): kept 0.08 */ NEAR_MAX = +(new URLSearchParams(location.search).get('nearmax') || 0.08);   // NEAR_MAX: share of the frame that may be rock / coral closer than NEAR_WALL (doccam.js); ?nearmax=1 = old   // (the estimate reads sand ~0.04 low against the exact flat-colour pass, tools/docframe.mjs est)   // a view is thrown out with more sand / less reef than this (shares of the frame)
const HERO = new Set(['anemone', 'carpet', 'cave', 'elk']);

// CHOSEN VIEWS (2026-12-22; ?relax=old = the chooser below, still used on ?reef=random). Measured on the owner's recording: the old camera swung one way
// and back within 2 s, parked on the bare tower and on half a frame of empty water (it scored sand, not water or dull rock). Now: a list of good
// views in order round the reef; a long look with a hardly visible drift; then one slow glide along an arc round the reef, position and gaze on ONE clock.
const PICKED = AUTHORED && new URLSearchParams(location.search).get('relax') !== 'old';
const CLOSE = PICKED && PORTRAIT;
// THE COMPUTER'S TOUR ON THE PHONE (owner 2026-12-25: 'yes, switch the phone to the computer's tour'), Reef Room 2: the same stops, glides and swim, framed closer, shorter looks, and every few stops the fish camera
// (src/fishcam.js) borrows the lens for ONE close-up, then brings it back to a stop. ?tour=0 = the old phone camera (fish after fish).
const TOUR = CLOSE && RING && new URLSearchParams(location.search).get('tour') !== '0', FILM_EVERY = 0;   // was 3 (owner 2026-12-27: 'lots of fish now so its worthwhile to pay attention to fish'): a fish is filmed after every stop of the tour
const CALM = TOUR && new URLSearchParams(location.search).get('calmcam') !== '0';   // Relax = src/calmcam.js since 2026-12-28; ?calmcam=0 = the tour before it
const s5 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10));   // starts and stops with no speed and no push
// FISH IN EVERY LOOK (v264, owner on the computer: 'camera settling on a corral with no fish in sight'): the list was walked in order without ever asking whether a fish was there (tools/relaxfish.mjs: the
// toadstools empty 18 of 22 s, the sand xenias 60 of 68 s); only the phone's camera had that rule. Now every view is watched all the time (one every 0.1 s), the next stop is one that has fish and has
// had them for a while, and a look that empties ends. ?viewfish=0 = the old way.
const SW = [0, 0, 0];
const UPS = [0, 0.15, 0.3, 0.5, 0.75, 1.05, 1.4];
const FISHY = new URLSearchParams(location.search).get('viewfish') !== '0', EMPTY_S = 1.5;
const GLIDE_V = 0.2, GLIDE_W = 5 * Math.PI / 180, HOLD = [20, 28];   // peak m/s, peak turn rad/s of a glide, s of a look, all at the default dial

export class ExploreCam extends DocCam {
  pickedInit() {   // the views in world metres, with their polar place round the reef
    const tall_ = this.camera.aspect < 1; if (this.V && this.Vt === tall_) return this.V; this.Vt = tall_; const B = bommiePlacement(), y0 = sandY(B.x, B.z);
    const at = (q) => { const a = B.a + Math.atan2(q[0], q[2]), r = Math.hypot(q[0], q[2]); return new THREE.Vector3(B.x + Math.sin(a) * r, y0 + q[1], B.z + Math.cos(a) * r); };
    this.VB = B; return (this.V = VIEWS.map((v0) => (tall_ && v0.tall ? { ...v0, ...v0.tall } : v0)).map((v) => ({ id: v.id, fov: v.fov || 0, focus: v.focus || 0, slide: v.slide || 0.14, p: at(v.p), l: at(v.l), a: Math.atan2(v.p[0], v.p[2]), r: Math.hypot(v.p[0], v.p[2]) })));
  }
  calm() { if (this.cc) return this.cc; const V = this.pickedInit(), B = this.VB, y0 = sandY(B.x, B.z), cs = Math.cos(B.a), sn = Math.sin(B.a), me = this; clearMap(this); let swim = null;
    if (TUNNEL) { const K = TUNNEL.map((q) => [B.x + q[0] * cs + q[2] * sn, y0 + q[1], B.z - q[0] * sn + q[2] * cs]), P = [0, 0, 0]; let L = 0; for (let i = 1; i < K.length; i++) L += Math.hypot(K[i][0] - K[i - 1][0], K[i][1] - K[i - 1][1], K[i][2] - K[i - 1][2]); swim = { v: SWIM_V, len: L, end: V.find((v) => v.id === 'lagoon').l, at: (u, o) => { swimAt(K, swimEase(u), P); o.set(P[0], P[1], P[2]); } }; }
    // PIECES BEYOND THE MAP (2026-12-30: on its way to a snail the lens swam through the leather coral at the reef's edge: the map says 'all clear' outside itself): their measured hulls, as a real distance
    let outs = null, outN = -1; const outer = (p) => { const L = HULLS(); if (!outs || outN !== L.length) { outN = L.length; outs = L.filter((o) => { const r = Math.max(o[2], o[3]); return !me.clrIn(o[0], o[1]) || !me.clrIn(o[0] + r, o[1]) || !me.clrIn(o[0] - r, o[1]) || !me.clrIn(o[0], o[1] + r) || !me.clrIn(o[0], o[1] - r); }); }
      let m = !me.clrIn(p.x, p.z) && fieldReady() ? Math.min(1, rockDist(p.x, p.y, p.z)) : 1; for (const o of outs) { const dx = p.x - o[0], dz = p.z - o[1], R = Math.max(o[2], o[3]) + m; if (dx * dx + dz * dz > R * R) continue; const h = Math.hypot(dx, dz) - hullAt(o, p.y), v = Math.max(p.y - o[6] - o[4], o[6] - 0.3 - p.y), d = h > 0 && v > 0 ? Math.hypot(h, v) : Math.max(h, v); if (d < m) m = d; } return m; };
    const clear = (p) => { const g = p.y - sandY(p.x, p.z) + 0.05; if (!me.inRoom(p)) return Math.min(g, 0.1); return me.clr ? Math.min(g, me.clr(p), outer(p)) : me.okAt(p, 0.42) ? Math.min(g, 1) : 0.1; };
    me.clearAt = clear; return this.cc = window.CALMCAM = calmCam({ camera: this.camera, sand: sandY, lift: 0.05, night: () => me.night || 0, clear, swim, heart: new THREE.Vector3(B.x, y0 + 1.0, B.z), stars: () => me.stl && me.stl.n === me.fish.all.length ? me.stl.a : (me.stl = { n: me.fish.all.length, a: me.fish.all.filter((f) => f.home).map((f) => ({ f, k: f.sp.id })) }).a, hero: (k) => Math.min(1.5, STARS[k] || 0.3) / 1.5, sees: (p, q, r) => me.sees(p, q, r), mark: (f, on) => { f.followed = on; if (on && me.onSubject) me.onSubject(f); }, views: V.filter((v) => v.id !== 'lagoon').map((v) => ({ id: v.id, p: v.p, l: v.l, fov: me.viewFov(v), close: !!v.fov && v.id !== 'garden' })) }); }
  away(j, i = this.vi) { const n = this.V.length; let d = j - i; if (RING) d = ((d % n) + n + (n >> 1)) % n - (n >> 1); return d; }   // steps from view i to view j, the short way round
  arc(A, C, e, out, up = 0) { const a = this.VB.a + A.a + (RING ? Math.atan2(Math.sin(C.a - A.a), Math.cos(C.a - A.a)) : C.a - A.a) * e, r = A.r + (C.r - A.r) * e; return out.set(this.VB.x + Math.sin(a) * r, A.p.y + (C.p.y - A.p.y) * e + up * 16 * e * e * (1 - e) * (1 - e), this.VB.z + Math.cos(a) * r); }
  hold(i) { this.vi = i; const v = this.V[i]; (this.past ||= []).unshift(v.id); this.past.length = Math.min(9, this.past.length); this.stopN++; this.I = { id: v.id, kind: 'view', cls: v.id, p: v.l, r: 0.5 }; this.dbg.stops.push([v.id]); if (this.dbg.stops.length > 40) this.dbg.stops.shift();
    const dir = Math.random() < 0.5 ? 1 : -1; this.ph = { kind: 'look', t: 0, dur: v.id === 'mouth' ? 7 : (HOLD[0] + Math.random() * (HOLD[1] - HOLD[0])) * (TOUR ? 0.6 : 1), dx: Math.cos(this.VB.a + v.a) * v.slide * dir, dz: -Math.sin(this.VB.a + v.a) * v.slide * dir }; }
  lens(f) { const c = this.camera; if (Math.abs(c.fov - f) > 1e-3) { c.fov = f; c.updateProjectionMatrix(); } }
  viewFov(v) { return v.fov || this.fov0 * (TOUR && this.camera.aspect >= 1 ? 0.82 : 1); }   // a phone lying down: the wide stops come closer
  tourHold(j) { const v = this.V[j]; this.dir.drop(); this.hold(j); this.filmN = 0; _a.subVectors(v.l, v.p); const c = this.camera; c.getWorldDirection(_b); this.res = { t: 0, p: this.pos.clone().sub(v.p), y: Math.atan2(_b.x, _b.z) - Math.atan2(_a.x, _a.z), q: Math.asin(_b.y) - Math.atan2(_a.y, Math.hypot(_a.x, _a.z)), f: c.fov - this.viewFov(v) }; this.res.y = Math.atan2(Math.sin(this.res.y), Math.cos(this.res.y)); }   // the fish camera has brought the lens to stop j; the last centimetre is eased out
  hd(v) { return Math.atan2(v.l.x - v.p.x, v.l.z - v.p.z); }
  tourOn() { this.dir.drop(); this.filmN = FILM_EVERY - 1; this.ph = { kind: 'look', t: 0 }; this.glide(); }   // no good fish picture from here: the tour just goes on
  // how much fish a view shows right now: each fish in plain sight counts by its size in the picture (1 = one at 10 % of the width), at most 3
  fishAt(v, p = v.p, l = v.l) { const c = this.camera, tv = Math.tan(this.viewFov(v) * Math.PI / 360), th = tv * c.aspect; _a.subVectors(l, p).normalize(); const h = Math.hypot(_a.x, _a.z) || 1e-4, fx = _a.x, fy = _a.y, fz = _a.z, rx = -fz / h, rz = fx / h; let n = 0;
    for (const f of this.fish.all) { if (f.pos.y < -20) continue; const x = f.pos.x - p.x, y = f.pos.y - p.y, z = f.pos.z - p.z, d = x * fx + y * fy + z * fz; if (d < 0.3 || Math.abs(x * rx + z * rz) > d * th * 0.9) continue; const u = y * h - fy * (x * fx + z * fz) / h; if (Math.abs(u) > d * tv * 0.9) continue;
      const w = f.size * 0.8 / (2 * th * d); if (w < 0.055 || !this.sees(p, f.pos, f.size * 0.4)) continue; n += Math.min(1.5, w * 10); if (n >= 3) return 3; } return n; }
  watch(dt) { if (this.ph.kind === 'look') { if (this.wg !== this.vi) { this.wg = this.vi; this.wq = this.ways(this.vi); } if (this.wq && this.wq.next().done) this.wq = null; } if ((this.wt = (this.wt || 0) - dt) > 0) return; this.wt = 0.1; const V = this.V, j = this.wj = ((this.wj ?? -1) + 1) % V.length, v = V[j], q = this.fishAt(v); v.now = q; v.avg = v.avg === undefined ? q : v.avg + (q - v.avg) * 0.2; }   // each view every 2 s, remembered over ~10 s
  *ways(i) {   // which views can be reached from this one by clear water: worked out during the look, a few points a frame, and remembered (choosing at the end of the look cost one 19 ms frame)
    const V = this.V, A = V[i], W = (A.way ||= {}); for (let j = 0; j < V.length; j++) { if (j === i || Math.abs(this.away(j, i)) > 5 || W[j] !== undefined) continue; let hit = -1;
      for (const h of UPS) { let ok = true; for (let q = 2; q < 39 && ok; q++) { ok = this.okAt(this.arc(A, V[j], q / 40, _b, h), 0.2); if (q % 6 === 0) yield 0; } if (ok) { hit = h; break; } } W[j] = hit; } }
  nextView() {   // the best-stocked view nearby, not one of the last few, by a way that is clear
    const V = this.V, nt = (this.night || 0) > 0.5, o = []; for (let j = 0; j < V.length; j++) { const v = V[j]; if (j === this.vi || (nt && v.fov)) continue; const k = (this.past ||= []).indexOf(v.id), dj = Math.abs(this.away(j)); if (dj > 5) continue; if (v.id === 'lagoon') continue; const due = v.id === 'mouth' ? this.swimDue() : 0; if (v.id === 'mouth' && !due) continue;
      o.push([Math.min(1, v.now || 0) * 1.5 + Math.min(1.5, v.avg || 0) * 2.4 - (k >= 0 ? 4 - k * 0.3 : 0) - dj * (RING ? 0.4 : 0.55) + due + (Math.sign(this.away(j)) === this.vd ? (RING ? 0.9 : 0.4) : 0) + Math.random() * 0.6, j]); }
    o.sort((x, y) => y[0] - x[0]); const W = V[this.vi].way || {}; for (const [, j] of o) if (W[j] >= 0) { this.vd = Math.sign(this.away(j)); return j; } return -1; }
  // THROUGH THE ARCH: soon after the start, then about every ninth stop; not at night (then the lens keeps its distance)
  swimDue() { return TUNNEL && (this.night || 0) < 0.5 && this.stopN - (this.swam ?? -5) >= 8 ? 5 : 0; }
  swim() { const V = this.V, j = V.findIndex((v) => v.id === 'lagoon'), A = this.pose(), C = V[j], B = this.VB, c = Math.cos(B.a), s = Math.sin(B.a), y0 = sandY(B.x, B.z), K = TUNNEL.map((q) => [B.x + q[0] * c + q[2] * s, y0 + q[1], B.z - q[0] * s + q[2] * c]); let L = 0; for (let i = 1; i < K.length; i++) L += Math.hypot(K[i][0] - K[i - 1][0], K[i][1] - K[i - 1][1], K[i][2] - K[i - 1][2]);
    this.swam = this.stopN; this.swims = (this.swims || 0) + 1; this.ph = { kind: 'move', swim: K, t: 0, T: L / SWIM_V / 0.72, S: A, C, j, off: [this.pos.x - K[0][0], this.pos.y - K[0][1], this.pos.z - K[0][2]] }; }
  pose() { const v = this.V[this.vi]; if (!FISHY || this.ph.kind !== 'look') return v; const x = this.pos.x - this.VB.x, z = this.pos.z - this.VB.z; return { ...v, p: this.pos.clone(), a: v.a + Math.atan2(Math.sin(Math.atan2(x, z) - this.VB.a - v.a), Math.cos(Math.atan2(x, z) - this.VB.a - v.a)), r: Math.hypot(x, z) }; }   // where the lens really stands in its slide
  glide() {   // on round the reef, now and then passing one view by; turns back at the ends and sometimes in between, always after a full look
    if (TUNNEL && this.V[this.vi].id === 'mouth') return this.swim();
    if (TOUR && (this.filmN = (this.filmN || 0) + 1) > FILM_EVERY && this.dir) return this.dir.guest();
    let j = FISHY ? this.nextView() : -1; if (j < 0) { if (RING) { this.vd ||= 1; const n = this.V.length, W = this.V[this.vi].way || {}; for (const d of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) { const q = (this.vi + d * this.vd + 2 * n) % n; if (W[q] >= 0 && this.V[q].id !== 'lagoon' && this.V[q].id !== 'mouth') { j = q; break; } } }
    if (j < 0) {
    const n = this.V.length; if (!this.vd) this.vd = Math.random() < 0.5 ? 1 : -1; else if (Math.random() < 0.15) this.vd = -this.vd;
    if (this.vi + this.vd < 0 || this.vi + this.vd >= n) this.vd = -this.vd;
    j = this.vi + this.vd; const j2 = j + this.vd; if (j2 >= 0 && j2 < n && Math.random() < 0.35) j = j2; if ((this.night || 0) > 0.5) for (let q = j; q >= 0 && q < n; q += this.vd) if (!this.V[q].fov) { j = q; break; }   // at night the wide views only (owner 2026-12-24)
    } }
    const A = this.pose(), C = this.V[j]; let L = 0, W = 0, up = 0;
    for (const h of [0, 0.15, 0.3, 0.5, 0.75, 1.05, 1.4]) { let ok = true; for (let i = 2; i < 39 && ok; i++) ok = this.okAt(this.arc(A, C, i / 40, _b, h), 0.2); if (ok) { up = h; break; } }   // over whatever stands in the way (v250: close-ups start near corals)
    _a.copy(A.p); _s.subVectors(A.l, A.p).normalize();
    for (let i = 1; i <= 24; i++) { const e = i / 24; this.arc(A, C, e, _b, up); L += _a.distanceTo(_b); _a.copy(_b); _c.lerpVectors(A.l, C.l, e).sub(_b).normalize(); W = Math.max(W, _s.angleTo(_c) * 24); _s.copy(_c); }
    this.ph = { kind: 'move', t: 0, T: Math.max(9, 1.875 * L / GLIDE_V, 1.875 * W / GLIDE_W), A, C, j, up }; { let u = 0, d = 0, y0 = 0; for (let i = 0; i <= 40; i++) { const e = i / 40; this.arc(A, C, e, _b, up); _c.lerpVectors(A.l, C.l, e).sub(_b); const y = Math.atan2(_c.x, _c.z); if (i) { const q = Math.atan2(Math.sin(y - y0), Math.cos(y - y0)); if (q > 0) u += q; else d -= q; } y0 = y; } if (Math.min(u, d) > 0.006 || (RING && (W > 1.6 * (u + d) || u + d > 0.15 + Math.abs(Math.atan2(Math.sin(this.hd(C) - this.hd(A)), Math.cos(this.hd(C) - this.hd(A))))))) { const h = (v) => { _c.subVectors(v.l, v.p); return [Math.atan2(_c.x, _c.z), Math.atan2(_c.y, Math.hypot(_c.x, _c.z))]; }, a = h(A), c = h(C); this.ph.yl = [a[0], Math.atan2(Math.sin(c[0] - a[0]), Math.cos(c[0] - a[0])), a[1], c[1] - a[1]]; if (RING) this.ph.T = Math.max(9, 1.875 * L / GLIDE_V, 1.875 * Math.hypot(this.ph.yl[1], this.ph.yl[3]) / (GLIDE_W * 1.3)); } } if (RING) this.ph.T = Math.min(this.ph.T, 48);   // (its time from the turn it really makes: the old estimate took 131-146 s out of the arch)  the gaze would swing one way and back: turn it by heading instead, one way only
  }
  updatePicked(dt) {
    if (TOUR && this.Vt !== undefined && this.Vt !== (this.camera.aspect < 1)) { this.pickedInit(); this.wq = null; this.wg = -1; }   // the phone was turned
    const c = this.camera, k = Math.max(0.1, this.speed) / 0.35, ph = this.ph; this.fov0 ||= c.fov; if (!ph) return; if (FISHY) this.watch(dt); ph.t += dt * k; { const v = this.V[ph.kind === 'look' ? this.vi : ph.j], u = ph.kind === 'look' ? 1 : ph.t / ph.T; this.focusAt = ph.kind === 'look' || u > 0.6 ? v.focus : ph.A && u < 0.12 ? ph.A.focus : 0; }   // the background softens as the close-up is reached, and clears again before the camera has left it
    if (ph.kind === 'look') { const v = this.V[this.vi]; this.lens(this.viewFov(v)); if (FISHY) { if ((ph.ck = (ph.ck ?? 0.5) - dt) <= 0) { ph.ck = 0.5; ph.no = this.fishAt(v, this.pos, this.look) > 0.5 ? 0 : (ph.no || 0) + 0.5; } if (ph.no >= EMPTY_S && !this.wq && ph.t > 2 && this.stopN > 1) ph.off = true; ph.go = Math.max(0, (ph.go ?? 1) - (ph.off ? dt / 0.8 : 0)); ph.q = (ph.q || 0) + dt * k * ph.go; }   // empty: the slide eases to rest, then on
      const u = Math.min(1, (FISHY ? ph.q : ph.t) / ph.dur), w = s5(u < 0.5 ? u * 2 : 2 - u * 2);   // out and back, still at both ends
      this.pos.copy(v.p); this.pos.x += ph.dx * w; this.pos.z += ph.dz * w; this.look.copy(v.l); if (u >= 1 || ph.go === 0) this.glide(); }
    else if (ph.swim) { const u = Math.min(1, ph.t / ph.T), P = swimAt(ph.swim, swimEase(u), SW), b = 1 - s5(u * 4), g = s5((u - 0.25) / 0.75); this.pos.set(P[0] + ph.off[0] * b, P[1] + ph.off[1] * b, P[2] + ph.off[2] * b); this.look.lerpVectors(ph.S.l, ph.C.l, g); this.lens(this.viewFov(ph.S) + (this.viewFov(ph.C) - this.viewFov(ph.S)) * g); if (u >= 1) this.hold(ph.j); }
    else if (ph.A) { const e = s5(ph.t / ph.T); this.arc(ph.A, ph.C, e, this.pos, ph.up); if (ph.yl) { const y = ph.yl[0] + ph.yl[1] * e, q = ph.yl[2] + ph.yl[3] * e, cq = Math.cos(q); this.look.set(this.pos.x + Math.sin(y) * cq * 3, this.pos.y + Math.sin(q) * 3, this.pos.z + Math.cos(y) * cq * 3); } else this.look.lerpVectors(ph.A.l, ph.C.l, e); this.lens(this.viewFov(ph.A) + (this.viewFov(ph.C) - this.viewFov(ph.A)) * e); if (ph.t >= ph.T) this.hold(ph.j); }
    else {   // from wherever the viewer left the camera to the nearest view: heading and tilt eased (a look point could pass through the lens)
      const e = s5(ph.t / ph.T), v = this.V[ph.j]; if (ph.f0 === undefined) ph.f0 = c.fov; this.lens(ph.f0 + (this.viewFov(v) - ph.f0) * e); this.bez(ph.P0, ph.M, v.p, e, this.pos); const yaw = ph.y0 + ph.dy * e, pt = ph.t0 + ph.dt * e, cp = Math.cos(pt);
      this.look.set(this.pos.x + Math.sin(yaw) * cp * 3, this.pos.y + Math.sin(pt) * 3, this.pos.z + Math.cos(yaw) * cp * 3); if (ph.t >= ph.T) this.hold(ph.j); }
    if (this.res) { const r = this.res, w = 1 - s5((r.t += dt) / 2.5); if (w <= 0) this.res = null; else { _a.subVectors(this.look, this.pos); const h = Math.hypot(_a.x, _a.z), y = Math.atan2(_a.x, _a.z) + r.y * w, q = Math.atan2(_a.y, h) + r.q * w; this.pos.addScaledVector(r.p, w); this.look.set(this.pos.x + Math.sin(y) * Math.cos(q) * 3, this.pos.y + Math.sin(q) * 3, this.pos.z + Math.cos(y) * Math.cos(q) * 3); this.lens(c.fov + r.f * w); } }
    c.position.copy(this.pos); c.lookAt(this.look);
  }
  joinPicked() {
    this.pickedInit(); const o = []; for (let j = 0; j < this.V.length; j++) { const v = this.V[j], d = this.pos.distanceTo(v.p); o.push([d + (FISHY && d < 5 && this.fishAt(v) < 0.5 ? 2 : 0) + (FISHY && (this.night || 0) > 0.5 && v.fov ? 4 : 0), j]); } o.sort((u, v) => u[0] - v[0]);
    let j = o[0][1], rt = null; for (const [, q] of o.slice(0, 5)) { rt = this.route(this.pos, this.V[q].p); if (rt) { j = q; break; } }
    const v = this.V[j]; if (!rt) { const M = new THREE.Vector3().lerpVectors(this.pos, v.p, 0.5); M.y += 2.4; rt = { M, L: this.pos.distanceTo(v.p) + 2.4 }; }   // boxed in (inside the cave or a coral): up and over
    this.camera.getWorldDirection(_a); const y0 = Math.atan2(_a.x, _a.z), t0 = Math.asin(Math.max(-1, Math.min(1, _a.y))); _b.subVectors(v.l, v.p).normalize(); const y1 = Math.atan2(_b.x, _b.z), dy = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0));
    this.vd = 0; this.I = null; this.ph = { kind: 'move', t: 0, T: Math.max(7, 1.875 * rt.L / 0.3, 1.875 * Math.abs(dy) / (12 * Math.PI / 180)), P0: this.pos.clone(), M: rt.M, j, y0, dy, t0, dt: Math.asin(_b.y) - t0 }; }
  constructor(o) {
    super(o);
    this.ph = null; this.I = null; this.seen = []; this.kindAt = {}; this.stopN = 0; this.lastCls = 'mid';
    this.lookT = new THREE.Vector3(); this.look0 = new THREE.Vector3(); this.fishS = new THREE.Vector3(); this.fishSV = new THREE.Vector3();
    this.glance = null; this.glCd = 6; this.gen = null; this.plan = null; this.dbg = { stops: [], rejects: 0 };
  }
  // ---------- what is interesting ----------
  interests() {
    if (this._L) return this._L; const L = [];
    for (const h of this.fish.hosts || []) L.push({ id: 'anem' + L.length, kind: 'anemone', p: new THREE.Vector3(h.x, h.y + (h.h || 0.2) * 0.55, h.z), r: Math.max(0.18, h.r || 0.2) });
    const cb = this.carpetBox && this.carpetBox(); if (cb) { const c = cb.getCenter(new THREE.Vector3()), sz = cb.getSize(new THREE.Vector3()); L.push({ id: 'carpet', kind: 'carpet', p: c, r: Math.max(0.3, Math.max(sz.x, sz.z) * 0.5) }); }
    const M = caveMouth(); if (M && M.cells.length) { let fl = 0, rf = 0; for (const c of M.cells) { fl += c[2]; rf += c[3]; } fl /= M.cells.length; rf /= M.cells.length;
      L.push({ id: 'cave', kind: 'cave', p: new THREE.Vector3(M.x + M.nx * 0.1, fl + (rf - fl) * 0.45, M.z + M.nz * 0.1), r: 0.45, face: [M.nx, M.nz] }); }
    const ok = OKC().filter((o) => o[4] >= 0.16).sort((u, v) => v[4] * Math.max(v[2], v[3]) - u[4] * Math.max(u[2], u[3]));
    const cor = []; for (const o of ok) { if (cor.length >= 28) break; if (cor.some((q) => Math.hypot(q.p.x - o[0], q.p.z - o[1]) < 0.8)) continue;
      cor.push({ id: 'c' + cor.length, kind: String(o[5]), p: new THREE.Vector3(o[0], o[6] + o[4] * 0.6, o[1]), r: Math.max(0.15, Math.max(o[2], o[3])) }); }
    for (const I of L.concat(cor)) I.up = I.kind === 'cave' ? 0.4 : lowUp(I.p);
    return (this._L = L.concat(cor));
  }
  fishGroups() {   // a fish with company, near the reef, not a clown (its anemone is the interest)
    const out = [], A = this.fish.all;
    for (const f of A) { if (!f.home || f.anem || f.pos.y < -20 || !this.inRoom(f.pos) || f.pos.distanceTo(this.centre) > 6.5) continue;
      let n = 0; for (const g of A) if (g !== f && g.home && g.pos.distanceTo(f.pos) < 1.2) n++;
      if (n < 1 && f.size < 0.22) continue;
      if (f.gait > 0.55 || f.caveLeg || (f.tgt && f.tgt.distanceTo(f.pos) > 2)) continue;   // about to swim off: by the time the camera got there it was gone
      if (out.some((q) => q.lead.pos.distanceTo(f.pos) < 1.2)) continue;
      out.push({ id: 'fish:' + f.sp.id, kind: 'fish', lead: f, p: f.pos.clone(), r: 0.35 + 0.12 * Math.min(4, n), n, up: lowUp(f.pos) }); }
    return out.sort((u, v) => v.n - u.n).slice(0, 8);
  }
  // ---------- checks ----------
  okAt(p, m) {   // the lens may be at p with m metres to spare
    if (this.clr && this.clr(p) < m) return false;
    if (!this.inRoom(p)) return false;
    for (let k = 0; k < 5; k++) { const x = p.x + (k ? Math.cos(k * 1.5708) * m : 0), z = p.z + (k ? Math.sin(k * 1.5708) * m : 0); if (floorY(x, z) + m * 0.8 > p.y) return false; }
    if (this.inHull(p, m)) return false;
    for (const h of this.fish.hosts || []) if (Math.hypot(p.x - h.x, p.z - h.z) < (h.r || 0.2) + m && p.y < h.y + (h.h || 0.2) + m) return false;
    const cb = this.carpetBox && this.carpetBox(); if (cb && cb.distanceToPoint(p) < m) return false;
    _q.copy(p); this.collide(_q, m * 0.6); return _q.distanceToSquared(p) < 1e-4;
  }
  sees(p, q, r) {   // clear sight line from the lens to the subject (stops r short of it)
    const L = p.distanceTo(q), n = Math.max(4, Math.ceil(L / 0.12));
    for (let i = 1; i < n; i++) { const t = i / n; if (L * (1 - t) < r * 0.8) break; _s.lerpVectors(p, q, t);
      if (fishFloor(_s.x, _s.z, _s.y) > _s.y - 0.03 || this.inHull(_s, 0)) return false; }
    return true;
  }
  bez(P0, M, P3, t, out) { const u = 1 - t; return out.set(u * u * P0.x + 2 * u * t * M.x + t * t * P3.x, u * u * P0.y + 2 * u * t * M.y + t * t * P3.y, u * u * P0.z + 2 * u * t * M.z + t * t * P3.z); }
  route(P0, P3) {   // a curve from P0 to P3 checked clear end to end: straight, else bowed out away from the reef and / or up over it
    const mid = new THREE.Vector3().lerpVectors(P0, P3, 0.5), ox = mid.x - this.centre.x, oz = mid.z - this.centre.z, ol = Math.hypot(ox, oz) || 1, M = new THREE.Vector3();
    for (const [k, up] of [[0, 0], [0.5, 0.1], [1, 0.25], [0, 0.45], [1.7, 0.35], [0.6, 0.8], [2.6, 0.5], [0, 1.2]]) {
      M.set(mid.x + ox / ol * k, mid.y + up, mid.z + oz / ol * k); let ok = true;
      for (let i = 1; i <= 28 && ok; i++) { const t = i / 28; if (t * P0.distanceTo(P3) < 0.25) continue; if (!this.okAt(this.bez(P0, M, P3, t, _t), 0.35)) ok = false; }
      if (ok) { let L = 0; _a.copy(P0); for (let i = 1; i <= 16; i++) { this.bez(P0, M, P3, i / 16, _b); L += _a.distanceTo(_b); _a.copy(_b); } return { M, L }; }
    }
    return null;
  }
  aimOf(I, out) {   // where the lens looks for this interest (wide views look partly toward the reef's middle to show it whole)
    out.copy(I.kind === 'fish' && I.lead ? I.lead.pos : I.p); out.y += I.up || 0;
    if (I.cls === 'wide') out.lerp(_q.copy(this.centre).setY(Math.max(this.centre.y, out.y)), 0.4);
    return out;
  }
  // ---------- choosing the next stop (a generator: a few frame checks per frame, never a hitch) ----------
  *choose(from, fromLook) {
    const k0 = this.stopN % 4 === 3 ? 'wide' : this.lastCls === 'near' ? 'mid' : Math.random() < 0.5 ? 'near' : 'mid';
    const lastKind = this.I ? this.I.kind : null, wantFish = this.stopN % 3 !== 2;   // two stops in three are fish
    let cand = this.interests().concat(this.fishGroups()).filter((I) => !this.seen.includes(I.id));
    const here = this.I ? this.I.p : from;
    cand = cand.map((I) => { const d = I.p.distanceTo(here); let s = -Math.abs(d - 2.2) * 0.7 + Math.random() * 1.8;
      if (d < 0.9) s -= 4; if (I.kind === lastKind && I.kind !== 'fish') s -= 3; s += Math.min(3, (this.stopN - (this.kindAt[I.kind] ?? -6)) * 0.35);   // a kind not seen for a while (the cave, the carpet) draws the camera over to it if (HERO.has(I.kind)) s += 0.8; else if (I.kind !== 'fish') s -= 2;   // 2026-11-24 owner: "spends too much time on corals, fish are more interesting (weight it)"
      if (I.kind === 'fish') s += wantFish ? 5 : 3.5; if (I.kind === 'anemone') s += 1;   // anemones = clownfish
      return [s, I]; }).sort((u, v) => v[0] - u[0]).slice(0, 4).map((x) => x[1]);
    let best = null;
    for (const I0 of cand) {
      for (const cls of [k0, k0 === 'wide' ? 'mid' : k0 === 'near' ? 'mid' : 'near']) {
        const I = Object.assign({}, I0, { cls }), r = I.r;
        const D = (cls === 'near' ? [Math.max(1.75, r * 3.9)] : cls === 'mid' ? [Math.max(2.6, r * 5.2), Math.max(3.1, r * 6)] : [4.2, 4.8]).map((v) => v * RELAX_K);   // 2026-11-24 owner: "relax camera is too close, always": x1.5 (was 1.15 / 1.8-2.2 / 3.3-3.9 m)
        const H = cls === 'wide' ? [0.55, 0.9] : [-0.05, 0.25, 0.5];
        const aim = this.aimOf(I, new THREE.Vector3()), top = bommieTop(I.p.x, I.p.z) > sandY(I.p.x, I.p.z) + 0.2 && I.p.y > bommieTop(I.p.x, I.p.z) - 0.1;
        const fr = Math.hypot(I.p.x - this.centre.x, I.p.z - this.centre.z);
        const pre = [];
        for (let j = 0; j < 16; j++) { const a = j / 16 * 6.2832; if (I.face && Math.cos(a) * I.face[0] + Math.sin(a) * I.face[1] < 0.45) continue;
          for (const d of D) for (const h of (top && cls !== 'wide' ? H.concat([0.8]) : H)) {
            const p = new THREE.Vector3(I.p.x + Math.cos(a) * d, I.p.y + h, I.p.z + Math.sin(a) * d);
            if (!this.okAt(p, 0.45) || !this.sees(p, I.p, r)) continue;
            const out = Math.hypot(p.x - this.centre.x, p.z - this.centre.z) - fr;   // lens farther out than the subject = looking IN at the reef
            pre.push([out * 0.8 - p.distanceTo(from) * 0.15 - Math.abs(h - 0.25) * 0.5 + Math.random() * 0.4, p]); } }
        yield 0;
        pre.sort((u, v) => v[0] - u[0]);
        let got = 0;
        for (const [, p] of pre.slice(0, 7)) {
          const m = this.frameMix(p, aim, MIX); yield 0; if (!m) continue;
          if (m[1] > SAND_MAX || m[0] < REEF_MIN || m[2] > NEAR_MAX) { this.dbg.rejects++; if (m[2] > NEAR_MAX) this.dbg.nearRej = (this.dbg.nearRej || 0) + 1; continue; }
          const reef = m[0], sand = m[1], rt = this.route(from, p); if (!rt) continue;
          let tr = 0; for (const u of [0.15, 0.4, 0.65, 0.9]) { this.bez(from, rt.M, p, u, _a); _b.lerpVectors(fromLook, aim, ss(u / 0.75)); const m2 = this.frameMix(_a, _b, MIX); yield 0;
            if (m2) tr += 8 * Math.max(0, 0.3 - m2[0]) + 60 * Math.max(0, m2[1] - 0.04) + 30 * Math.max(0, m2[2] - 0.05); }   // a rock face passing right in front of the lens on the way
          const cost = 12 * Math.max(0, 0.45 - reef) + 40 * Math.max(0, sand - 0.03) + tr + Math.abs(rt.L - 2) * 0.3 + Math.max(0, rt.L - 3) * 0.8 + Math.random() * 0.5;   // short moves: looking, not travelling, most of the time
          if (!best || cost < best.cost) best = { I, p, aim, rt, cost, reef, sand };
          if (++got >= 3) break;
        }
        if (got) break;
      }
      if (best && best.cost < 1.5) break;
    }
    return best;
  }
  // ---------- taking over / start ----------
  begin(mode, f) {
    if (mode !== 'doc') {
      if (this.I && this.I.lead && this.I.lead !== f) this.I.lead.followed = false; this.fApp = null;
      if (this.cc) this.cc.stop(); if (this.dir) this.dir.drop(); super.begin(mode, f); if (mode === 'follow' && f) { this.noFilm = null; if (CLOSE && this.view !== 'fish') { (this.dir ||= new FishDirector(this)).follow(f); f.followed = true; } else this.planApproach(f); } return;
    }
    const c = this.camera; this.mode = 'doc'; if (this.f) this.f.followed = false; this.f = null;
    this.pos.copy(c.position); c.getWorldDirection(_a); this.look.copy(c.position).addScaledVector(_a, 3); this.lookV.set(0, 0, 0); this.lookT.copy(this.look);
    this.qPrev = c.quaternion.clone(); this.wTurn = 0; this.I = null;
    if (CALM) { this.fov0 ||= c.fov; if (this.dir) this.dir.drop(); this.calm().start(); return; }
    if (TOUR) { (this.dir ||= new FishDirector(this)).drop(); this.res = null; this.filmN = 0; }
    else if (CLOSE) { this.gen = null; this.plan = null; this.pickedInit(); (this.dir ||= new FishDirector(this)).take(); return; }
    if (PICKED) { this.gen = null; this.plan = null; this.joinPicked(); return; }
    this.ph = { kind: 'wait', t: 0 }; this.gen = this.choose(this.pos.clone(), this.look.clone()); this.plan = null;
  }
  settle() {   // behind the loading screen: choose at once and stand at the first stop, looking at it
    if (CLOSE && !TOUR) { this.begin('doc'); this.dir.open(START); return; }
    if (CALM) { this.begin('doc'); const v = this.V[START]; this.calm().start(v.p, v.l, this.viewFov(v)); this.update(1e-4); return; }
    if (PICKED) { this.begin('doc'); this.hold(START); this.updatePicked(0); this.vd = 0; return; }
    this.begin('doc'); let r; do r = this.gen.next(); while (!r.done); this.gen = null;
    if (!r.value) return; const P = r.value; this.plan0Aim = P.aim.clone(); this.arrive(P); this.pos.copy(P.p); this.look.copy(P.aim); this.lookT.copy(P.aim); this.lookV.set(0, 0, 0);
    this.camera.position.copy(this.pos); this.camera.lookAt(this.look); this.qPrev = this.camera.quaternion.clone(); this.wTurn = 0;
  }
  arrive(P) {   // a stop begins: set the subject, plan the little drift while looking
    if (this.I && this.I.lead) this.I.lead.followed = false;
    this.I = P.I; this.lastCls = P.I.cls; this.kindAt[P.I.kind] = this.stopN; this.stopN++; this.seen.push(P.I.id); if (this.seen.length > 6) this.seen.shift();
    if (P.I.lead) { P.I.lead.followed = true; this.fishS.copy(P.I.lead.pos); this.fishSV.set(0, 0, 0); if (this.onSubject) this.onSubject(P.I.lead); }
    const fishy = P.I.kind === 'fish', dur = fishy ? 14 + Math.random() * 8 : 9 + Math.random() * 4;   // fish get the long looks, corals short ones
    // the drift: a small slide round the subject at the same distance (and a touch closer), checked clear; none if nothing fits
    let end = P.p.clone();
    if (!fishy) { const base = Math.atan2(P.p.z - P.I.p.z, P.p.x - P.I.p.x), d = Math.hypot(P.p.x - P.I.p.x, P.p.z - P.I.p.z), sgn = Math.random() < 0.5 ? 1 : -1;
      for (const da of [0.2 * sgn, -0.2 * sgn, 0.1 * sgn, -0.1 * sgn]) { const e = new THREE.Vector3(P.I.p.x + Math.cos(base + da) * d * 0.93, P.p.y, P.I.p.z + Math.sin(base + da) * d * 0.93); let ok = true;
        for (let i = 1; i <= 8 && ok; i++) { _a.lerpVectors(P.p, e, i / 8); if (!this.okAt(_a, 0.4)) ok = false; } if (ok && this.sees(e, P.I.p, P.I.r)) { end = e; break; } } }
    this.ph = { kind: 'look', t: 0, dur, a: P.p.clone(), b: end };
    this.dbg.stops.push([P.I.kind, P.I.cls, +P.reef.toFixed(2), +P.sand.toFixed(2)]); if (this.dbg.stops.length > 40) this.dbg.stops.shift();
  }
  liveAim(out) { if (this.I && this.I.lead) { const I = this.I; out.copy(this.fishS); out.y += I.up || 0; if (I.cls === 'wide') out.lerp(_q.copy(this.centre).setY(Math.max(this.centre.y, out.y)), 0.4); return out; } return out.copy(this.plan0Aim || this.lookT); }
  // FOLLOW START (owner 2026-11-24: "fix the lurch"; tools/followjerk.mjs: lionfish 59 m/s^2, tools/followall.mjs gramma 31 in the first
  // seconds, calm after): the follow spring raced from wherever the camera was at its 3 m/s cap and the coral guard yanked it. Now, when the
  // camera starts far from the fish, it first glides in on a route checked clear beforehand (eased, ~0.8 m/s peak), carried along with the
  // fish as it swims, then hands over to the follow camera standing still next to it.
  planApproach(f) {
    const near = Math.max(0.75, f.size * 4.8), d = this.pos.distanceTo(f.pos); if (d < near * 1.6) return;
    const bx = this.pos.x - f.pos.x, bz = this.pos.z - f.pos.z, bl = Math.hypot(bx, bz) || 1, a0 = Math.atan2(bz / bl, bx / bl);
    for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4]) { const a = a0 + da, P3 = new THREE.Vector3(f.pos.x + Math.cos(a) * near * 1.1, f.pos.y + 0.12 * near, f.pos.z + Math.sin(a) * near * 1.1);
      if (!this.okAt(P3, 0.3)) continue; const rt = this.route(this.pos, P3); if (!rt) continue;
      this.fApp = { t: 0, T: Math.max(2.5, 1.5 * rt.L / 0.8), P0: this.pos.clone(), M: rt.M, P3, f0: f.pos.clone(), f }; return; }
  }
  // ---------- every frame ----------
  update(dt, idle, dragYaw, zoom) {
    if (CALM && this.mode === 'doc') { this.focusAt = 0; this.calm().step(dt, Math.max(0.1, this.speed) / 0.35); this.pos.copy(this.camera.position); this.camera.getWorldDirection(_a); this.look.copy(this.pos).addScaledVector(_a, 2); return; }
    if (CLOSE && this.mode === 'doc' && (!TOUR || this.dir.A)) return this.dir.update(dt);
    if (TOUR && this.mode === 'doc' && this.dir && this.dir.vw) this.dir.vw = this.dir.vw < 0.002 ? 0 : this.dir.vw * Math.exp(-dt / 0.8);   // the haze behind a followed fish clears
    if (CLOSE && this.mode === 'follow' && this.f) { const f = this.f, D = this.dir ||= new FishDirector(this), film = this.view !== 'fish' && this.noFilm !== f;   // a tapped fish: the film camera; "Fish view", or a fish no lens can see (deep in the cave) = the old follow camera
      if (film && D.only !== f) { D.follow(f); f.followed = true; this.fApp = null; }
      if (film && D.update(dt, dragYaw, zoom) !== false) return;
      if (D.A) { D.drop(); if (film) this.noFilm = f; f.followed = true; this.pos.copy(this.camera.position); this.vel.set(0, 0, 0); this.planApproach(f); } }
    if (this.mode !== 'doc' && this.fApp) {   // the follow camera's planned glide in
      const A = this.fApp, c = this.camera; A.t += dt; const u = Math.min(1, A.t / A.T), e = ss(u);
      if (!A.fs) { A.fs = A.f0.clone(); A.fv = new THREE.Vector3(); } if (A.f.pos.distanceTo(A.fs) > 1.5) A.T = Math.min(A.T, A.t + 0.01);   // the fish was put back elsewhere: hand over now
      smoothDamp(A.fs, A.fv, A.f.pos, 0.6, dt); this.bez(A.P0, A.M, A.P3, e, this.pos); this.pos.addScaledVector(_a.subVectors(A.fs, A.f0), e);   // carried along with the fish's SMOOTHED place
      smoothDamp(this.look, this.lookV, A.f.pos, 0.5, dt); c.position.copy(this.pos); c.lookAt(this.look);
      if (u >= 1) { this.fApp = null; this.softT = 3; this.goalS = this.pos.clone(); this.goalSV = A.fv.clone(); this.vel.copy(A.fv); /* hand over at the speed it is being carried with the fish */ this.sPos.copy(A.f.pos); this.sPosV.set(0, 0, 0); this.qPrev = c.quaternion.clone(); }
      return;
    }
    if (this.mode !== 'doc') return super.update(dt, idle, dragYaw, zoom);
    if (PICKED) return this.updatePicked(dt);
    const c = this.camera, k = Math.max(0.1, this.speed) / 0.35, ph = this.ph; if (!ph) return;
    if (this.I && this.I.lead) { const L = this.I.lead; if (L.pos.distanceTo(this.fishS) > 1.5) this.fishS.copy(L.pos); smoothDamp(this.fishS, this.fishSV, L.pos, 0.9, dt); }
    if (this.gen) { for (let i = 0; i < 2; i++) { const r = this.gen.next(); if (r.done) { this.gen = null; this.plan = r.value || false; break; } } }
    ph.t += dt * k;
    let aim = _c;
    if (ph.kind === 'wait') {   // just taken over: stand still, keep the view, until the first stop is chosen
      aim.copy(this.lookT);
      if (this.plan !== null && !this.gen) { if (this.plan) this.go(this.plan); else { this.gen = this.choose(this.pos.clone(), this.look.clone()); this.plan = null; } }
    } else if (ph.kind === 'move') {
      const u = Math.min(1, ph.t / ph.T), e = ss(u); this.bez(ph.P0, ph.M, ph.P3, e, this.pos);
      _b.copy(ph.P.aim); if (ph.P.I.lead) { const w = ss((u - 0.6) / 0.4) * (1 - ss((this.fishS.distanceTo(ph.P.I.p) - 0.8) / 0.6)); _b.lerp(this.fishS, w); }   // planned point (its view was checked); the live fish only near the end and only if it is still there
      aim.lerpVectors(ph.look0, _b, ss(u / 0.75));
      if (u >= 1) { this.plan0Aim = ph.P.aim.clone();
        if (ph.P.I.lead && ph.P.I.lead.pos.distanceTo(ph.P.I.p) > 3) {   // its fish has gone far: another fish right here if there is one, else the place
          let nf = null, nd = 2.2; for (const g of this.fish.all) { if (!g.home || g.anem) continue; const dd = g.pos.distanceTo(ph.P.I.p); if (dd < nd && this.sees(this.pos, g.pos, 0.2)) { nd = dd; nf = g; } }
          ph.P.I = nf ? Object.assign({}, ph.P.I, { lead: nf, id: 'fish:' + nf.sp.id, p: nf.pos.clone() }) : Object.assign({}, ph.P.I, { lead: null, kind: 'place' }); }
        this.arrive(ph.P); }   // the fish has gone: look at the place it was (its view was checked)
    } else {   // look: the small drift, eyes on the subject
      const u = Math.min(1, ph.t / ph.dur); this.pos.lerpVectors(ph.a, ph.b, ss(u));
      this.liveAim(aim);
      if (this.I && this.I.lead) {   // WITH THE FISH: the camera drifts gently after it (same offset, up to 2 m from where the look began, only through
        // clear water with a clear view), so a pottering fish stays in the picture instead of the stop ending
        if (!ph.fp) { ph.fp = this.pos.clone(); ph.fv = new THREE.Vector3(); ph.chk = 0; ph.want = this.pos.clone(); ph.f0 = this.fishS.clone(); }   // f0: the fish where the look BEGAN (offsets from the planned spot I.p made the goal jump up to 2 m at once: relaxprobe max accel 1.16 m/s^2 at look t = 0.03 s)
        if (ph.t > ph.dur - 3 * k) ph.want.copy(ph.fp);   // the last 3 s: the drift eases to rest, so the move on starts from still
        else if ((ph.chk -= dt) <= 0) { ph.chk = 0.5; _b.subVectors(this.fishS, ph.f0); if (_b.length() > 2) _b.setLength(2); _q.copy(ph.a).add(_b); _b.subVectors(_q, ph.want); if (_b.length() > 0.25) _q.copy(ph.want).addScaledVector(_b, 0.25 / _b.length());   // goal steps <= 0.25 m a check (peak accel ~0.16 m/s^2)
          if (this.okAt(_q, 0.45) && this.sees(_q, this.fishS, 0.3)) { const m = this.frameMix(_q, this.fishS, MIX); if (!m || (m[1] < 0.07 && m[0] > 0.25 && m[2] <= NEAR_MAX)) { ph.want.copy(_q); ph.blk = 0; } else ph.blk = (ph.blk || 0) + 0.5; } else ph.blk = (ph.blk || 0) + 0.5; }   // and a view without sand or a rock face in the lens
        smoothDamp(ph.fp, ph.fv, ph.want, 2.5, dt); this.pos.copy(ph.fp);
      }
      if (this.I && this.I.lead) {   // a fish that swims off ends the stop early
        _s.copy(this.I.lead.pos).project(c); const vis = _s.z < 1 && Math.abs(_s.x) < 0.95 && Math.abs(_s.y) < 0.95;
        ph.out = vis ? 0 : (ph.out || 0) + dt; if (ph.out > 2.5 || (ph.blk || 0) >= 2.5 || this.I.lead.pos.distanceTo(this.pos) > 6.5 || this.I.lead.pos.distanceTo(this.I.p) > 3.5) ph.t = Math.max(ph.t, ph.dur - 3 * k);   // ends early, but eases to rest first
      }
      if (!this.gen && this.plan === null && ph.t > ph.dur - 5) { this.gen = this.choose(ph.b.clone(), aim.clone()); }
      if (ph.t >= ph.dur && this.plan !== null && !this.gen) {
        if (this.plan) this.go(this.plan); else { this.seen = this.seen.slice(-2); this.plan = null; this.gen = this.choose(this.pos.clone(), aim.clone()); ph.t = ph.dur - 0.01; }
      }
    }
    // a fish passing close through the view: the eyes follow it for a few seconds, then come back
    this.glCd -= dt;
    if (!this.glance && this.glCd <= 0 && !(this.I && this.I.lead)) { this.glCd = 1; c.getWorldDirection(_a);
      for (const f of this.fish.all) { if (!f.home) continue; _b.subVectors(f.pos, this.pos); const d = _b.length(); if (d < 1.1 || d > 2.8) continue;
        if (_b.normalize().dot(_a) > 0.9) { this.glance = { f, t: 0, dur: 5 }; this.glCd = 16; break; } } }
    if (this.glance) { const G = this.glance; G.t += dt; const w = ss(G.t / 1.5) * (1 - ss((G.t - G.dur + 1.5) / 1.5));
      aim.lerp(G.f.pos, w * 0.85); if (G.t > G.dur || G.f.pos.distanceTo(this.pos) > 4) this.glance = null; }
    // eyes: eased look point, no tilting down at sand, turn rate and turn acceleration capped
    smoothDamp(this.look, this.lookV, aim, 1.1 / Math.sqrt(k), dt);
    _s.subVectors(this.look, this.pos); const h = Math.hypot(_s.x, _s.z) || 1e-3;
    const overReef = bommieTop(this.look.x, this.look.z) > sandY(this.look.x, this.look.z) + 0.2 && this.pos.y > bommieTop(this.look.x, this.look.z);
    this.pLo = (this.pLo ?? 0.12) + ((overReef ? 0.22 : 0.1) - (this.pLo ?? 0.12)) * Math.min(1, dt * 0.5);   // the floor of the tilt eases (a switch made the view kink)
    this.look.y = this.pos.y + Math.min(Math.max(_s.y, -h * this.pLo), h * 0.25);
    const q0 = this.qPrev; c.position.copy(this.pos); c.lookAt(this.look);
    if (q0) { const ang = q0.angleTo(c.quaternion), cap = TURN * Math.sqrt(k), aMax = TURN_A * Math.sqrt(k), w0 = this.wTurn || 0, wt = Math.min(cap, Math.sqrt(2 * aMax * ang));
      this.wTurn = Math.max(w0 - aMax * dt, Math.min(wt, w0 + aMax * dt)); c.quaternion.copy(q0.rotateTowards(c.quaternion, this.wTurn * dt)); }
    this.qPrev = (this.qPrev || new THREE.Quaternion()).copy(c.quaternion);
  }
  go(P) {   // start the move to a chosen stop (its route was checked from where the camera is now)
    if (P.rt && this.pos.distanceTo(this.ph.b || this.pos) > 0.05) { const rt = this.route(this.pos, P.p); if (rt) P.rt = rt; }
    this.plan = null;
    const T = Math.max(6, (1.5 * P.rt.L) / PEAK_V);
    this.ph = { kind: 'move', t: 0, T, P0: this.pos.clone(), M: P.rt.M.clone(), P3: P.p.clone(), P, look0: this.look.clone() };
    if (this.I && this.I.lead) { this.I.lead.followed = false; }
  }
  end() { if (this.cc) this.cc.stop(); if (this.dir) this.dir.drop(); if (this.I && this.I.lead) this.I.lead.followed = false; super.end(); }
}
function smoothDamp(cur, vel, target, st, dt) {
  const w = 2 / Math.max(1e-3, st), x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  _t.subVectors(cur, target); _a.copy(vel).addScaledVector(_t, w).multiplyScalar(dt);
  vel.addScaledVector(_a, -w).multiplyScalar(e); cur.copy(target).add(_t.add(_a).multiplyScalar(e));
}
