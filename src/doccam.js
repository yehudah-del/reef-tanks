// DOCUMENTARY CAMERA + SMOOTH FOLLOW (owner 2026-11-18: "the circle option shouldn't literally circle, it should be an auto camera that's
// documentary style, focusing on a fish, drifting out, then going to another fish ... Research how to do this well", and "when following
// a fish way too jerky. should be two views, fish view where you are the fish, and side view where the camera follows its journey from the
// side as much as possible, not getting jerked around by coral but of course camera lens not going straight through the coral").
//
// What the research says, and where it is used here:
// - Shots come in a sequence with a beginning, middle and end: a slow move toward the subject ("kick slowly towards your primary
//   subject to create a dolly effect"), then HOLD on it ("hold for a count of 10 once your subject is in the frame"), then a wider
//   shot of the place (reveal / cutaway). (divevolkdiving.com "Underwater cinematography: how to shoot like a nature documentary";
//   scubadiving.com underwater video tips.) -> PUSH 6 s, HOLD 10 s, PULL OUT 6 s to the reef, then glide on to the next fish.
// - Follow cameras feel steady when they ignore small moves of the subject (a DEAD ZONE), correct only when it leaves it, and correct
//   with heavy DAMPING; they look a little AHEAD of a moving subject (look-ahead). (Unity Cinemachine Framing Transposer / Composer
//   docs: dead zone, soft zone, damping, lookahead.) A camera modelled as a damped spring with no jerk reads as stable, not nervous
//   (Habr "automatic vertical reframing", damped oscillator + anti-jerk).
// - Composition: the subject off-centre with room in front of it (rule of thirds / lead room); 3/4 front-side view.
// Everything below moves through critically damped springs (smoothDamp, Game Programming Gems 4 ch. 1.10), never a lerp to a jumping
// goal. Coral is dealt with on the GOAL (pushed out of every colony hull and rock before the spring), so the camera glides round
// a coral instead of being thrown over it; a last soft check keeps the lens itself out of any hull.
import * as THREE from 'three';
// NEAR WALL (2026-12-01, owner: relax camera 'just bumping into stuff and getting stuck'; tools/relaxfilm.mjs seed 3: with the tower and terrace
// in its ring the relax camera parked with a rock face 0.5-1 m from the lens filling a third of the frame, which frameMix scored as 'lots of reef' = good).
export const NEAR_WALL = 1.1;

const MIX = [0, 0], _lk = new THREE.Vector3();
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _s = new THREE.Vector3(), _n = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function smoothDamp(cur, vel, target, st, dt, maxSpeed = Infinity) {   // vectors, in place; st = time to (mostly) arrive, s; maxSpeed m/s (Unity SmoothDamp)
  const w = 2 / Math.max(1e-3, st), x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  _a.subVectors(cur, target); const mc = maxSpeed * st, cl = _a.length(); if (cl > mc) _a.multiplyScalar(mc / cl);
  const tx = cur.x - _a.x, ty = cur.y - _a.y, tz = cur.z - _a.z; _b.copy(vel).addScaledVector(_a, w).multiplyScalar(dt);
  vel.addScaledVector(_b, -w).multiplyScalar(e); cur.set(tx, ty, tz).add(_a.add(_b).multiplyScalar(e));
}
const smooth01 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const OKC = () => (SOFT_H.length ? OKS() : window.MASS_DBG ? window.MASS_DBG.ok : []);
// the soft corals were in no list, so the lens drifted to 7 cm from a leather coral (2026-12-25, tools/relaxtrace.py): their real sizes join the camera's own list (Reef Room 2)
const SOFT_H = []; let okA = null, okN = -1, okL = null; const OKS = () => { const o = window.MASS_DBG ? window.MASS_DBG.ok : []; if (o !== okA || o.length !== okN) { okA = o; okN = o.length; okL = o.concat(SOFT_H); } return okL; };
export function softHulls(scene) { const B = new THREE.Box3(), s = new THREE.Vector3(), c = new THREE.Vector3(); SOFT_H.length = 0; okA = null; scene.updateMatrixWorld(true); scene.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || !/^(leatherbody|xentrunk)$/.test(o.name)) return; B.setFromObject(o); B.getSize(s); B.getCenter(c); const r = Math.max(s.x, s.z) / 2; SOFT_H.push([c.x, c.z, r * 0.8, r * 1.05, s.y + 0.04, 'soft', B.min.y]); }); return SOFT_H.length; }
// a colony's hull radius at height y: base radius (rl) low down blending into the crown radius (rh) between 25 and 45 % of its height
export const hullR = (o, y) => { const t = Math.min(1, Math.max(0, ((y - o[6]) / Math.max(o[4], 0.05) - 0.25) / 0.2)); return o[2] + (o[3] - o[2]) * t * t * (3 - 2 * t); };
// SLOWER (owner 2026-11-18: "the documentary camera is too fast"): shots 6/10/6 s -> 10/16/10 s, top speed 1.2 -> 0.45 m/s, springs ~2x softer (doc only; follow unchanged)
// SPEED DIAL (owner, same day: "still way too fast. need to relax, chill. maybe give me a speed dial, but default for sure much slower"):
// doc.speed scales the whole documentary shot (1 = the 10/16/10 s, 0.45 m/s shot above); default DOC_SPEED; main.js puts the dial in the bar.
const T_PUSH0 = 10, T_HOLD0 = 16, T_PULL0 = 10, DOC_VMAX = 0.45;
export const DOC_SPEED = 0.35;
const DOC_TURN = 18 * Math.PI / 180;   // max view turn rate at the default speed (fish at 0.3 m/s 1.5 m away = ~11 deg/s)

export class DocCam {
  // o: { camera, fish, centre (THREE.Vector3, the reef), collide(p, margin), roomR, roomC }
  constructor(o) {
    Object.assign(this, o);
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.look = new THREE.Vector3(); this.lookV = new THREE.Vector3();
    this.goalLook = new THREE.Vector3(); this.sPos = new THREE.Vector3(); this.sPosV = new THREE.Vector3(); this.head = new THREE.Vector3(1, 0, 0); this.headV = new THREE.Vector3();
    this.f = null; this.t = 0; this.side = 1; this.lift = 0; this.liftV = 0; this.recent = []; this.userYaw = 0; this.blockT = 0; this.mode = 'doc'; this.view = 'side'; this.speed = DOC_SPEED; this.outT = 0;
  }
  // take over from wherever the camera is now (no jump)
  begin(mode, f) {
    const c = this.camera; this.mode = mode; this.pos.copy(c.position); this.vel.set(0, 0, 0); this.qPrev = c.quaternion.clone();
    c.getWorldDirection(_a); this.look.copy(c.position).addScaledVector(_a, 4); this.goalLook.copy(this.look); this.lookV.set(0, 0, 0);
    this.setSubject(f || (mode === 'doc' ? this.pickNext() : null)); this.t = 0;
  }
  setSubject(f) {
    if (this.f) this.f.followed = false;
    this.f = f; if (!f) return; f.followed = true; this.sPos.copy(f.pos); this.sPosV.set(0, 0, 0); this.heading(f, this.head); this.headV.set(0, 0, 0);
    _a.subVectors(this.pos, f.pos); _n.set(-this.head.z, 0, this.head.x); this.side = _a.dot(_n) >= 0 ? 1 : -1; this.sideS = this.side; this.goalS = null;   // start on the side the camera is on
    this.recent.push(f); if (this.recent.length > 4) this.recent.shift(); this.t = 0; this.blockT = 0;
    if (this.onSubject) this.onSubject(f);
  }
  overReef() {   // the subject is over the rock/reef (not sand): looking down shows reef top, not sand. Cached 0.5 s
    if ((this._orT = (this._orT || 0) - 1 / 60) > 0) return this._or; this._orT = 0.5; const g = this.ground, p = this.sPos;
    if (!g) return (this._or = false); let n = 0; for (const [ox, oz] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) if (g.rock(p.x + ox, p.z + oz) > g.sand(p.x + ox, p.z + oz) + 0.15) n++;
    return (this._or = n >= 4);
  }
  heading(f, out) { const cp = Math.cos(f.pitch); return out.set(Math.cos(f.yaw) * cp, Math.sin(f.pitch), -Math.sin(f.yaw) * cp); }
  inRoom(p) { return Math.hypot(p.x - this.roomC[0], p.z - this.roomC[1]) < this.roomR - 1.2; }
  // next subject: a fish in the room with a clear side view, not one of the last few, preferably another species, not far from here
  // FILM FISH, NOT EMPTY SPACE (owner 2026-11-18: "avoid looking at empty space - the ceiling, bare sand - make every reasonable attempt
  // to video fish"): prefer a fish already on screen (the change of subject is a small reframe, not a pan across empty water), one at
  // reef height in front of coral (not up under the ceiling, not out over bare sand), and one with company in the frame.
  pickNext() {
    const last = this.f, cp = this.camera.position; let best = null, bs = -1e9;
    this.camera.getWorldDirection(_n);
    for (const f of this.fish.all) {
      if (!this.inRoom(f.pos) || f.pos.y < -20 || this.recent.includes(f)) continue;
      const dd = cp.distanceTo(f.pos); let s = -dd * 0.6 - Math.max(0, dd - 3) * 0.8 + Math.random() * 1.5;   // round 20: a near fish = a short push-in (long push-ins were most of the poor frames)
      if (last && f.sp === last.sp) s -= 3;
      if (f.pos.distanceTo(this.centre) > 9) s -= 2;   // fish out in the blue make poor subjects
      _s.subVectors(f.pos, cp).normalize(); const inView = _s.dot(_n);   // cos of the angle off the current view
      if (inView > 0.85) s += 3; else if (inView > 0.5) s += 1.5;
      const hy = f.pos.y - this.centre.y; if (hy > 3.2) s -= 2.5 * (hy - 3.2);   // up toward the ceiling: open water behind it
      if (Math.hypot(f.pos.x - this.centre.x, f.pos.z - this.centre.z) > 8.5) s -= 1.5;   // out past the coral skirt, over bare sand
      let mates = 0; for (const g of this.fish.all) if (g !== f && g.pos.distanceTo(f.pos) < 1.5) mates++;
      s += Math.min(3, mates) * 0.5;
      if (f.tgt) { const L = f.tgt.distanceTo(f.pos); if (L > 2.5) s -= Math.min(3, (L - 2.5) * 0.8); }   // about to swim off on a long leg: a poor subject for a slow camera
      if (f.gait !== undefined && f.gait < 0.3) s += 1;   // pottering / picking at a coral: stays in the shot
      {   // the shot it would give: camera 2.2 m out on the far side from the reef, level with the fish, looking at it (reef behind, sand under)
        const rd = this.reefDir(f.pos), ox = rd ? -rd[0] : f.pos.x - this.centre.x, oz = rd ? -rd[1] : f.pos.z - this.centre.z, ol = Math.hypot(ox, oz) || 1;   // round 20: opposite the NEAREST reef
        _c.set(f.pos.x + ox / ol * 2.2, f.pos.y + 0.05, f.pos.z + oz / ol * 2.2); const m = this.frameMix(_c, f.pos, MIX);
        if (m) s -= this.frameCost(m) * 2.5;
        const m2 = this.frameMix(cp, f.pos, MIX); if (m2) s -= this.frameCost(m2) * 2.0;   // and the push-in starts from HERE: what the lens sees on the way in (most poor frames were push frames)
      }
      if (s > bs) { bs = s; best = f; }
    }
    return best || this.fish.all[(Math.random() * this.fish.all.length) | 0] || null;
  }
  // REEF IN THE FRAME (owner 2026-11-18: "always or almost always has the reef as a large part maybe 30 to 40 [%] of the frame and empty sand
  // minimal even if there is a fish there"). tools/docframe.mjs before: reef < 30 % in 51 % of frames, sand > 15 % in 70 % (median 26 %).
  // A coarse height map of the room (0.2 m cells: rock / coral crown tops at 0.6 of the hull radius, sand) built once; frameMix casts 10 x 6 rays through a view
  // and returns the share that hits reef and sand (sand past the room's fade counts as water). ~3 k map reads a view.
  buildHF() {
    const g = this.ground; if (!g || !OKC().length) return null;
    const C = this.roomC, R = this.roomR + 3, cs = 0.2, n = Math.ceil(2 * R / cs), x0 = C[0] - R, z0 = C[1] - R, reef = new Float32Array(n * n), sand = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * cs, z = z0 + (j + 0.5) * cs, sy = g.sand(x, z), rk = g.rock(x, z); sand[j * n + i] = sy; reef[j * n + i] = rk > sy + 0.03 ? rk : -1e9; }
    for (const o of OKC()) {   // a colony = a column to its crown top, 0.8 of its widest hull radius (branching crowns let some water through)
      const top = o[6] + o[4], r = Math.max(o[2], o[3]) * 0.6, i0 = Math.max(0, Math.floor((o[0] - r - x0) / cs)), i1 = Math.min(n - 1, Math.ceil((o[0] + r - x0) / cs)), j0 = Math.max(0, Math.floor((o[1] - r - z0) / cs)), j1 = Math.min(n - 1, Math.ceil((o[1] + r - z0) / cs));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (Math.hypot(x0 + (i + 0.5) * cs - o[0], z0 + (j + 0.5) * cs - o[1]) < r) reef[j * n + i] = Math.max(reef[j * n + i], top);
    }
    return (this.hf = { n, cs, x0, z0, reef, sand, fadeR: this.roomR - 2.25 });   /* 2026-11-19 smaller room: half melted at ~6.25 m (fade 5.5 -> 7 m) */   // sand half melted into the blue by ~9.25 m (world.js room fade 7 -> 11.5 m)
  }
  frameMix(pos, look, out) {
    const h = this.hf || this.buildHF(); if (!h) return null;
    const c = this.camera, tv = Math.tan(c.fov * Math.PI / 360), th = tv * c.aspect;
    const fx = look.x - pos.x, fy = look.y - pos.y, fz = look.z - pos.z, fl = Math.hypot(fx, fy, fz) || 1, Fx = fx / fl, Fy = fy / fl, Fz = fz / fl;
    let rx = -Fz, rz = Fx; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;   // right = fwd x up
    const ux = -rz * Fy, uy = rz * Fx - rx * Fz, uz = rx * Fy;   // up = right x fwd
    let nr = 0, ns = 0, nn = 0;   // nn: rays that hit reef within NEAR_WALL m of the lens (a rock face in the lens's face: frameMix out[2])
    for (let gy = 0; gy < 6; gy++) for (let gx = 0; gx < 10; gx++) {
      const u = ((gx + 0.5) / 10 * 2 - 1) * th, v = ((gy + 0.5) / 6 * 2 - 1) * tv;
      let dx = Fx + rx * u + ux * v, dy = Fy + uy * v, dz = Fz + rz * u + uz * v; const dl = Math.hypot(dx, dy, dz); dx /= dl; dy /= dl; dz /= dl;
      for (let t = 0.25; t < 16; t += 0.2 + t * 0.03) {
        const x = pos.x + dx * t, y = pos.y + dy * t, z = pos.z + dz * t, i = Math.floor((x - h.x0) / h.cs), j = Math.floor((z - h.z0) / h.cs);
        if (i < 0 || j < 0 || i >= h.n || j >= h.n || y > 8) break;
        const k = j * h.n + i; if (y < h.reef[k]) { nr++; if (t < NEAR_WALL) nn++; break; }
        if (y < h.sand[k]) { if (Math.hypot(x - this.roomC[0], z - this.roomC[1]) < h.fadeR) ns++; break; }
      }
    }
    out[0] = nr / 60; out[1] = ns / 60; out[2] = nn / 60; return out;
  }
  reefDir(p) {   // horizontal direction from p to the nearest reef (rock / coral column reaching above the sand) within 5 m, from the height map; cached 0.5 s
    const h = this.hf || this.buildHF(); if (!h) return null;
    if (this._rdP && this._rdP.distanceToSquared(p) < 0.04) return this._rd;
    let best = null, bd = 1e9;
    for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832, cx = Math.cos(a), cz = Math.sin(a);
      for (let t = 0.2; t < Math.min(bd, 5); t += 0.2) { const x = p.x + cx * t, z = p.z + cz * t, i = Math.floor((x - h.x0) / h.cs), j = Math.floor((z - h.z0) / h.cs); if (i < 0 || j < 0 || i >= h.n || j >= h.n) break;
        const q = j * h.n + i; if (h.reef[q] > h.sand[q] + 0.1) { if (t < bd) { bd = t; best = [cx, cz]; } break; } } }
    (this._rdP || (this._rdP = new THREE.Vector3())).copy(p); this._rd = best; this._rdD = best ? bd : 99; return best;
  }
  frameCost(m) { return m ? 14 * Math.max(0, 0.38 - m[0]) + 24 * Math.max(0, m[1] - 0.1) : 0; }   // (0.46 / 0.10 to offset the estimate's ~0.1 reef bias measured worse: 0.26 median)
  // a colony / rock between two points?
  blocked(p, q) {
    for (let i = 1; i < 6; i++) { _s.lerpVectors(p, q, i / 6); if (this.inHull(_s, 0.05)) return true; }
    return false;
  }
  inHull(p, m) {
    for (const o of OKC()) { const top = o[6] + o[4]; if (p.y < o[6] - 0.1 || p.y > top + m) continue; const r = hullR(o, p.y) + m; if (Math.abs(p.x - o[0]) < r && Math.abs(p.z - o[1]) < r && Math.hypot(p.x - o[0], p.z - o[1]) < r) return true; }
    return false;
  }
  // push a GOAL point out of every colony hull (sideways, or over the top when that is shorter), then floor / rocks / room edge
  clear(p, m) {
    for (let pass = 0; pass < 2; pass++) for (const o of OKC()) {
      const top = o[6] + o[4] + m; if (p.y < o[6] - 0.1 || p.y > top) continue;
      const dx = p.x - o[0], dz = p.z - o[1], l = Math.hypot(dx, dz), r = hullR(o, p.y) + m; if (l >= r) continue;
      if (top - p.y < r - l) p.y = top; else if (l > 1e-3) { p.x = o[0] + dx / l * r; p.z = o[1] + dz / l * r; } else p.x = o[0] + r;
    }
    this.collide(p, m);
  }
  update(dt, idle, dragYaw, zoom) {
    const f = this.f, c = this.camera; this.t += dt;
    const sp = this.mode === 'doc' ? Math.max(0.05, this.speed) : 1, T_PUSH = T_PUSH0 / sp, T_HOLD = T_HOLD0 / sp, T_PULL = T_PULL0 / sp;   // the dial: slower = longer shots, softer springs, lower top speed
    // subject LOST (left the room, or put back elsewhere by the fish system = a jump of metres): stop tracking it. Documentary: go straight
    // to the calm pull-out from where it was last seen; follow: glide on to it again from here
    if (f && !this.lost && (f.pos.distanceTo(this.sPos) > 1.5 || (this.mode === 'doc' && this.t < T_PUSH + T_HOLD && (!this.inRoom(f.pos) || f.pos.distanceTo(this.pos) > 9)))) {
      if (this.mode === 'doc') { this.lost = true; if (this.t < T_PUSH + T_HOLD) this.t = T_PUSH + T_HOLD; } else { this.sPos.copy(f.pos); this.sPosV.set(0, 0, 0); this._snap = (this._snap || 0) + 1; }
    }
    // subject OFF SCREEN for 3 s (doc): take a fish that is on screen now instead of filming the empty water where it was
    if (this.mode === 'doc' && f) { _s.copy(f.pos).project(c); this.outT = (_s.z < 1 && Math.abs(_s.x) < 0.9 && Math.abs(_s.y) < 0.9) ? 0 : this.outT + dt;
      if (this.outT > 3) { this.outT = 0; this.lost = false; const keep = this.t; this.setSubject(this.pickNext()); this.t = Math.min(keep, T_PUSH * 0.6); } }
    if (this.mode === 'doc' && f && (this.mixT = (this.mixT || 0) - dt) <= 0) {   // what the lens sees NOW: 4 s of a poor frame (reef < 22 % or sand > 30 %; 22 % measured worse) -> next fish (2.5 s made it restart the push-in over and over)
      this.mixT = 0.5; c.getWorldDirection(_a); _a.add(c.position); const m = this.frameMix(c.position, _a, MIX);
      this.poorT = m && (m[0] < 0.22 || m[1] > 0.3) ? (this.poorT || 0) + 0.5 : 0;
      if (this.poorT >= 4) { this.poorT = 0; this.lost = false; const keep = this.t; this.setSubject(this.pickNext()); this.t = Math.min(keep, T_PUSH * 0.6); }
    }
    if (this.mode === 'doc' && (!f || this.t > T_PUSH + T_HOLD + T_PULL)) { this.lost = false; this.setSubject(this.pickNext()); }   // shot over: next fish
    if (!this.f) return;
    const F = this.f;
    // the subject, smoothed: position (kills the swim wobble) and heading (turns read as a slow swing of the view, not a whip)
    if (!this.lost) { smoothDamp(this.sPos, this.sPosV, F.pos, this.view === 'fish' && this.mode === 'follow' ? 0.12 : this.mode === 'doc' ? 0.8 / sp : 0.35, dt);
      this.heading(F, _b); smoothDamp(this.head, this.headV, _b, this.view === 'fish' && this.mode === 'follow' ? 0.45 : this.mode === 'doc' ? 3 / sp : 1.4, dt); this.head.normalize(); }
    // the user's drag swings the view round the subject; it eases back after 4 s alone
    this.userYaw += dragYaw; if (idle > 4) this.userYaw *= Math.max(0, 1 - dt * 0.4);
    const sz = Math.max(0.12, F.size), goal = _c;
    if (this.mode === 'follow' && this.view === 'fish') {   // FISH VIEW: you are the fish; the lens just ahead of its nose, looking where it swims
      goal.copy(this.sPos).addScaledVector(this.head, sz * 0.38).addScaledVector(UP, sz * 0.08);   // at the eye (the fish itself keeps off the coral)
      this.pos.copy(goal); this.vel.set(0, 0, 0);
      _a.copy(this.head); _a.applyAxisAngle(UP, this.userYaw); this.goalLook.copy(this.pos).addScaledVector(_a, 3);
      smoothDamp(this.look, this.lookV, this.goalLook, 0.25, dt);
      c.position.copy(this.pos); c.lookAt(this.look); return;
    }
    // SIDE / DOCUMENTARY: distance from the subject over the shot (doc) or fixed (follow)
    let d, st = 1.4, revealK = 0;
    const near = (this.mode === 'doc' ? Math.max(2.3, sz * 13.5) : Math.max(0.75, sz * 4.8)) * (zoom || 1);   // 2026-11-23 owner again: 'too up close to everything, pulled back a bit more': doc hold, push start and pull-out all x1.35   // 2026-11-23 owner: 'starts way too close': hold 1.2 m / 7.8 sz -> 1.7 m / 10 sz   // doc hold (owner 2026-11-18: "it favors too close up ... stay a bit further back. but don't overdo it ... use our original video"): the reference's fish are 77-80 px of 1340 (~6 %), its largest 142 px (~11 %); our hold had the subject at 13 % of the width (tools/docframe.mjs subj) -> x1.6 = ~8 %
    if (this.mode === 'doc') {
      const far = Math.max(4.3, sz * 20, near * 1.4), wide = Math.max(6.5, near * 1.3);   // push starts and pull-out ends wider than the (now farther) hold
      if (this.t < T_PUSH) { d = far + (near - far) * smooth01(this.t / T_PUSH); st = 4 / sp; }   // slow push in (the glide from the last shot is in here too)
      else if (this.t < T_PUSH + T_HOLD) { d = near; st = 2.8 / sp; }                                            // hold
      else { const k = smooth01((this.t - T_PUSH - T_HOLD) / T_PULL); d = near + (wide - near) * k; revealK = k; st = 4 / sp; }   // drift out, reveal the reef
    } else d = near;
    // which side: the one the camera is on (a turning fish does not throw the camera across); flip only when this side stays blocked
    _n.set(-this.head.z, 0, this.head.x); if (_n.lengthSq() < 1e-4) _n.set(1, 0, 0); _n.normalize();
    _a.subVectors(this.pos, this.sPos); const sd = _a.dot(_n);
    if (sd * this.side < -0.3 * d) this.side = -this.side;
    // the side EASES round (2026-11-24, tools/followall.mjs: a flip moved the goal 3-7 m in one frame = 11-24 m/s^2 jolts): the camera swings round the fish
    this.sideS = this.sideS === undefined ? this.side : this.sideS + (this.side - this.sideS) * Math.min(1, dt * (this.mode === 'doc' ? 0.4 : 0.8));
    // 3/4 front: 70 deg off the heading toward the chosen side, a little above; then the user's swing
    const hz = _b.set(this.head.x, 0, this.head.z).normalize();
    // STAY LEVEL: if the side spot is inside rock or coral, swing round the fish at the same height (25, 50, 75 deg either way) to the
    // nearest clear spot with a view, before rising over it; re-chosen 4 x a second, eased in (the camera never hops)
    const at = (ang, out, hk = 1) => { out.copy(_n).multiplyScalar(this.sideS * Math.cos(0.35)).addScaledVector(hz, Math.sin(0.35)).normalize().applyAxisAngle(UP, this.userYaw + ang); out.multiplyScalar(d).add(this.sPos); out.y += (0.12 * d + revealK * 0.9) * hk; return out; };   // hk: camera height over the fish (1 = a little above, 0 = level, < 0 = a little below: less sand under the fish)
    if ((this.pickT = (this.pickT || 0) - dt) <= 0) {
      this.pickT = this.mode === 'doc' ? 0.5 : 0.25; let best = 0, bc = 1e9, bh = this.hkGoal ?? 1;
      _lk.copy(this.sPos).addScaledVector(this.head, sz * 1.1); if (revealK > 0) _lk.lerp(_b.copy(this.centre).setY(Math.max(this.centre.y, this.sPos.y - 0.4)), revealK * 0.35);
      for (const ang of this.mode === 'doc' ? [0, 0.44, -0.44, 0.87, -0.87, 1.31, -1.31, 1.75, -1.75, 2.2, -2.2] : [0, 0.44, -0.44, 0.87, -0.87, 1.31, -1.31]) for (const hk of this.mode === 'doc' ? [0.6, 0.2, -0.3] : [1]) {
        at(ang, _s, hk); const y0 = _s.y, x0 = _s.x, z0 = _s.z; this.clear(_s, this.mode === 'doc' ? 0.6 : 0.35); const moved = Math.hypot(_s.x - x0, _s.z - z0) + (_s.y - y0) * 2.5;
        const frame = this.mode === 'doc' ? this.frameCost(this.frameMix(_s, _lk, MIX)) + Math.abs(hk - (this.hkGoal ?? 1)) * 0.3 : 0;
        const rd = this.reefDir(this.sPos), bx = rd ? rd[0] : this.centre.x - this.sPos.x, bz = rd ? rd[1] : this.centre.z - this.sPos.z, vx = this.sPos.x - _s.x, vz = this.sPos.z - _s.z, bl = Math.hypot(bx, bz), vl = Math.hypot(vx, vz);
        const behind = bl > 1e-3 && vl > 1e-3 ? (1 - (bx * vx + bz * vz) / (bl * vl)) * 0.5 : 0;   // 0 = the reef stands behind the fish in this shot, 1 = the camera looks from the reef out at open sand/water. Round 20: toward the NEAREST reef (height map), not the reef's centre point (bad frames: camera between reef and fish, looking out)
        const cost = moved + Math.abs(ang - (this.angGoal || 0)) * 0.25 + (this.blocked(_s, this.sPos) ? 2 : 0) + Math.abs(ang) * 0.15 + behind * (this.mode === 'doc' ? 4 : 0.9) + frame;
        if (cost < bc - 0.05) { bc = cost; best = ang; bh = hk; }
      }
      this.angGoal = best; this.hkGoal = bh;
    }
    this.angV = (this.angV || 0) + (((this.angGoal || 0) - (this.ang || 0)) * (this.mode === 'doc' ? 0.6 * sp : 1.2) - (this.angV || 0)) * Math.min(1, dt * 2); this.ang = (this.ang || 0) + this.angV * dt;
    this.hkV = (this.hkV || 0) + (((this.hkGoal ?? 1) - (this.hk ?? 1)) * (this.mode === 'doc' ? 0.6 * sp : 1.2) - (this.hkV || 0)) * Math.min(1, dt * 2); this.hk = (this.hk ?? 1) + this.hkV * dt;
    at(this.ang || 0, goal, this.mode === 'doc' ? this.hk : 1);
    if (this.mode === 'doc') goal.y = Math.min(Math.max(goal.y, this.sPos.y - 0.2 * d), this.sPos.y + (0.08 + 0.12 * revealK) * d);   // 2026-11-23 'points at empty sand': at most ~5 deg above the fish (was 0.15 + 0.25)   // near the fish's height: never looking up at the ceiling (> ~11 deg), nor down at it against bare sand (> ~8 deg; the pull-out may rise a little to show the reef)   // near the fish's height: never looking up at the ceiling (> ~11 deg) or steeply down onto bare sand (> ~24 deg)
    goal.y += this.lift;
    this.clear(goal, this.mode === 'doc' ? 0.6 : 0.35);   // 2026-11-23 'bumps into coral all the time': the hulls are rough columns, so the doc camera keeps 0.6 m off them
    // sight line: if a coral stands between lens and fish, rise (smoothly) rather than jump; after 1.5 s blocked try the other side
    const blk = this.blocked(goal, this.sPos);
    this.blockT = blk ? this.blockT + dt : 0;
    const liftGoal = blk ? Math.min(1.2, this.lift + 0.6) : 0; this.liftV += ((liftGoal - this.lift) * 2.5 - this.liftV) * Math.min(1, dt * 3); this.lift = Math.max(0, this.lift + this.liftV * dt);
    if (this.blockT > 1.5) { this.side = -this.side; this.blockT = 0; }
    // ROUTE: look ~1 s ahead along the way to the goal; a coral on it raises the path (smoothly, before reaching it) to pass over it
    let over = 0; const ahead = Math.min(1, (this.vel.length() + 0.3) * 1.0 / Math.max(0.01, this.pos.distanceTo(goal)));
    for (let i = 0; i <= 6; i++) { _s.lerpVectors(this.pos, goal, ahead * i / 6); for (const o of OKC()) { const top = o[6] + o[4]; if (_s.y > top + 0.35 || _s.y < o[6] - 0.1) continue; const r = hullR(o, _s.y) + 0.5; if (Math.hypot(_s.x - o[0], _s.z - o[1]) < r) over = Math.max(over, top + 0.7 - _s.y); } }
    this.overV = (this.overV || 0) + ((Math.min(2, over) - (this.over || 0)) * 3 - (this.overV || 0)) * Math.min(1, dt * 4); this.over = Math.max(0, (this.over || 0) + this.overV * dt);
    goal.y += this.over;
    const away = this.mode === 'doc' && !this.lost ? THREE.MathUtils.smoothstep(this.pos.distanceTo(this.sPos) / Math.max(0.3, d), 1.4, 2.4) : 0;   // the fish is getting away: let the camera keep up (still eased), or it films empty water
    // LENS IN A HULL: the way out goes into the GOAL (and the spring is quicker for it), never a direct move of the lens (2026-11-24: moving the
    // position or velocity directly fought the spring = 35-70 m/s^2 jolts)
    let stK = 1; this._g = 0; if (this.mode !== 'doc' && this.inHull(this.pos, 0.02)) { this._g = 1; _a.copy(this.pos); this.clear(_a, 0.15); goal.lerp(_a, 0.7); }
    (this._goal || (this._goal = new THREE.Vector3())).copy(goal);
    const soft = (this.softT = Math.max(0, (this.softT || 0) - dt)) / 3;   // just handed over from the planned glide in (explorecam.js): ease in over ~3 s, never a spring snap
    if (this.mode !== 'doc') {   // GOAL FILTER (2026-11-24, tools/followall.mjs): the coral rules move the goal in steps (round a colony <-> over it: 1-3 m in
      // one frame); the lens follows a smoothed goal that moves at most 1.2 m/s, so no step ever reaches it as a jolt
      if (!this.goalS || this.goalS.distanceTo(goal) > 6) { this.goalS = goal.clone(); this.goalSV = new THREE.Vector3(); }
      const g0 = this.goalS.clone(); smoothDamp(this.goalS, this.goalSV, goal, 0.45, dt, 1.2); goal.copy(this.goalS); this._gsj = g0.distanceTo(this.goalS); this._soft = soft;
    }
    smoothDamp(this.pos, this.vel, goal, st * stK * (1 - 0.5 * away) * (1 + 2.5 * soft), dt, this.mode === 'doc' ? DOC_VMAX * sp + away * 0.5 : 3 - 2.3 * soft);
    if (this.mode === 'doc' && this.inHull(this.pos, 0.3)) { _a.copy(this.pos); this.clear(_a, 0.45); this.pos.lerp(_a, Math.min(1, dt * 3)); }   // (follow: handled on the goal above)   // last guard: only if the lens is truly inside a hull (brushing one is handled by the smooth rise above)
    // look: the subject with lead room ahead of it, through a dead zone (small moves ignored), then damped
    _a.copy(this.sPos).addScaledVector(this.head, sz * 1.1);
    if (revealK > 0) _a.lerp(_b.copy(this.centre).setY(Math.max(this.centre.y, this.sPos.y - 0.4)), revealK * 0.35);   // the pull-out shows the reef but keeps the fish in the shot
    const dz = Math.max(0.03, this.pos.distanceTo(_a) * Math.tan(4 * Math.PI / 180));
    if (this.mode === 'doc') {   // AIM FOR REEF (the lens turns faster than it travels at the calm speed): the aim may swing up to ~22 deg aside / 7 deg up or
      // down off the fish (it stays inside the frame) toward whichever aim shows the most reef and least sand from where the lens IS now; eased
      if ((this.aimT = (this.aimT ?? 0.25) - dt) <= 0) { this.aimT = 0.5;   /* starts 0.25 s after the view pick: the two scorings never share a frame (~2 ms each on the PC) */ let by = this.aimY || 0, bp = this.aimP || 0, bc = 1e9;
        _s.subVectors(_a, this.pos); const L = _s.length() || 1, yaw0 = Math.atan2(_s.x, _s.z), pit0 = Math.asin(Math.max(-1, Math.min(1, _s.y / L)));
        for (const oy of [0, 0.2, -0.2, 0.38, -0.38]) for (const op of [0, 0.12, -0.12, -0.24]) {
          const yy = yaw0 + oy, pp = pit0 + op; _n.set(Math.sin(yy) * Math.cos(pp), Math.sin(pp), Math.cos(yy) * Math.cos(pp)).multiplyScalar(L).add(this.pos);
          const cst = this.frameCost(this.frameMix(this.pos, _n, MIX)) + (Math.abs(oy) + Math.abs(op)) * 0.6 + (Math.abs(oy - (this.aimY || 0)) + Math.abs(op - (this.aimP || 0))) * 0.8;
          if (cst < bc - 0.02) { bc = cst; by = oy; bp = op; } }
        this.aimYg = by; this.aimPg = bp; }
      const ek = Math.min(1, dt * 0.5 * Math.max(0.35, sp) / 0.35); this.aimY = (this.aimY || 0) + ((this.aimYg || 0) - (this.aimY || 0)) * ek; this.aimP = (this.aimP || 0) + ((this.aimPg || 0) - (this.aimP || 0)) * ek;
      _s.subVectors(_a, this.pos); const L = _s.length() || 1, yy = Math.atan2(_s.x, _s.z) + this.aimY, pp = Math.asin(Math.max(-1, Math.min(1, _s.y / L))) + this.aimP;
      _a.set(Math.sin(yy) * Math.cos(pp), Math.sin(pp), Math.cos(yy) * Math.cos(pp)).multiplyScalar(L).add(this.pos);
    }
    _b.subVectors(_a, this.goalLook); const bl = _b.length(); if (bl > dz) this.goalLook.addScaledVector(_b, (bl - dz) / bl);
    let lst = this.mode === 'doc' ? 1.8 / sp : 0.9;
    if (this.mode === 'doc' && !this.lost) { c.getWorldDirection(_n); _s.subVectors(this.sPos, c.position).normalize(); const off = Math.acos(Math.min(1, _n.dot(_s)));   // the fish nearing the frame edge: the view turns sooner (calm in the middle, firm at the edge)
      lst = lst + (0.5 - lst) * THREE.MathUtils.smoothstep(off, 0.17, 0.4); }
    smoothDamp(this.look, this.lookV, this.goalLook, lst, dt);
    if (this.mode === 'doc') {   // never stare at the ceiling or down onto the sand: the view's pitch stays between -20 and +12 deg
      _s.subVectors(this.look, this.pos); const h = Math.hypot(_s.x, _s.z) || 1e-3; this.look.y = this.pos.y + Math.min(Math.max(_s.y, -h * 0.21), h * 0.21);   // 2026-11-23 'points at empty sand': down at most ~12 deg (was 24). Looking down over the reef was tried (overReef): lens grazed the rock top + table coral, reverted   // 2026-11-23 'points at empty sand': down at most ~12 deg (was 24)   // -24..+12 deg (-18 measured worse: reef p50 0.33 vs 0.43, sand the same): looking down is allowed again because the framing cost now penalises sand (round 20: a fish on the reef top is filmed from a little above, reef below and behind it)
    }
    const q0 = this.qPrev; c.position.copy(this.pos); c.lookAt(this.look);
    if (this.mode === 'doc' && q0) {   // calm: the view never turns faster than DOC_TURN, and the turn rate itself eases in / out (round 21: the bare cap
      // started a turn at full rate in one frame = turn accel 10 rad/s2 in camtest; now <= aMax, braking in time: w <= sqrt(2 a angle))
      const k = Math.max(0.35, sp) / 0.35, cap = DOC_TURN * k, aMax = 0.8 * k, ang = q0.angleTo(c.quaternion);
      const w0 = this.wTurn || 0, wt = Math.min(cap, Math.sqrt(2 * aMax * ang)); this.wTurn = Math.max(w0 - aMax * dt, Math.min(wt, w0 + aMax * dt));   // speeds up AND slows down at <= aMax
      c.quaternion.copy(q0.rotateTowards(c.quaternion, this.wTurn * dt));   // 2026-11-22: this line had slipped into the comment above, so the cap did nothing (startjerk: 15 deg in one frame, owner: "jerks wildly")
    }   // calm: the view never turns faster than DOC_TURN (rad/s at the default speed), even when the subject changes
    this.qPrev = (this.qPrev || new THREE.Quaternion()).copy(c.quaternion);
  }
  end() { if (this.f) this.f.followed = false; this.f = null; }
}

