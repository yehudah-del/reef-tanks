// THE WRECK'S RELAX CAMERA (2026-12-27, owner: 'always follows the same path, and looks up and turns into a dizzying spin'). No fixed lap any more. It wanders over a net of clear places round, over and through
// the ship, a different way each time, and most of its time goes to fish: it swims up beside one, side on, stays a while, then goes on; on the way it watches the fish that pass.
// It cannot spin: the heading may turn 13 degrees a second at most (it speeds up and slows down softly) and the lens stays between 32 down and 10 up.
import * as THREE from 'three';
import { calmCam } from './calmcam.js';
import { HERO } from './wreckhero.js';
const V3 = THREE.Vector3, R = Math.random, cl = (v, a, b) => Math.max(a, Math.min(b, v)), wr = (a) => Math.atan2(Math.sin(a), Math.cos(a)), D = Math.PI / 180;
// [eye, a good thing to look at from there]
const SPOT = [[[-6, 4.2, 15], [0, 3.8, 0]], [[1.5, 3.4, 12], [0, 3.4, 0]], [[1.0, 2.9, 7.6], [0, 2.7, 0]], [[0.2, 2.7, 4.6], [-.5, 2.1, -1]], [[-.05, 2.4, 3.3], [-.6, 1.8, 0]], [[-.35, 2.4, 1.85], [-.8, 1.9, -1.2]], [[-.75, 2.55, .85], [-.9, 2.1, -1.4]], [[-.1, 2.6, .6], [-.3, 2.1, -1.6]], [[1.0, 2.55, .45], [.3, 2.2, -1.8]], [[1.6, 2.65, .55], [-.6, 2.3, -1.4]], [[1.1, 2.8, 1.45], [-1.6, 2.6, -.4]],
  [[5.2, 3.2, 7.2], [2.0, 2.8, 3.5]], [[-4.2, 3.4, 7.6], [-3.4, 3.0, 3.5]], [[-8.5, 4.0, 8.5], [-6, 4.0, 2]], [[8.5, 4.4, 8.6], [6, 4.4, 1]], [[12.5, 6.4, 9.5], [9, 5.2, 0]], [[17.5, 6.8, 1], [10, 5.6, 0]], [[13.5, 9.5, -7.5], [4, 7.2, 0]], [[5, 10.2, -4.2], [-1, 7.2, .4]], [[-3, 9.6, 4.2], [.5, 7.4, 0]], [[3.5, 9.8, 5.0], [0, 7.6, 0]], [[-10.5, 7.6, 7.5], [-6, 5.4, 0]], [[-16.5, 4.8, 5.5], [-8, 4.6, 0]], [[-13, 3.8, 12], [-4, 4, 0]]];
export function wander({ camera, clearWay, keepOut, stars, seek, spot, wood }) {
  const P = SPOT.map((s) => new V3(...s[0])), L = SPOT.map((s) => new V3(...s[1])), N = P.map((p, i) => P.map((q, j) => j).filter((j) => j !== i && p.distanceTo(P[j]) < 13 && clearWay(p, P[j], 0.3))), last = P.map((_, i) => -R() * 60);
  const S = { yaw: 0, pitch: 0, wy: 0, wp: 0, v: new V3(), at: 0, to: 0, t: 0, sub: null, m: 'go', left: 0, seen: [], glance: null, gT: 0, nets: N.map((n) => n.length), log: [] }, eye = camera.position, a = new V3(), b = new V3(), goal = new V3();
  const near = () => { let k = -1, d = 1e9; P.forEach((p, i) => { const q = p.distanceTo(eye); if (q < d && clearWay(eye, p, 0.12)) { d = q; k = i; } }); return k; };
  const inView = (o, lim) => { a.copy(o.f.pos).sub(eye); return Math.abs(wr(Math.atan2(-a.x, -a.z) - S.yaw)) < lim; };
  // a fish to spend time with: big, not seen lately, not behind the back, with a clear way to its side
  const pick = () => { const C = stars().filter((q) => !S.seen.includes(q.k) && q.f.size > 0.09 && q.f.pos.distanceTo(eye) < 6.5 && inView(q, 1.9)).map((q) => [q, q.f.pos.distanceTo(eye) * 0.35 - q.f.size * 3 + R() * 1.6]).sort((x, y) => x[1] - y[1]).slice(0, 5);
    for (const [q] of C) { const s = seek(q, eye); if (!s) continue; const p = spot(q.f, s.a, s.e, s.d); if (p.distanceTo(eye) < 5.5 && clearWay(eye, p, 0.2)) return { ...q, s }; } return null; };
  const go = () => { let i = near(); if (i < 0) i = S.to; const c = (N[i].length ? N[i] : P.map((_, k) => k)).map((j) => [j, last[j] + R() * 45 + (Math.abs(wr(Math.atan2(-(P[j].x - eye.x), -(P[j].z - eye.z)) - S.yaw)) > 2 ? 25 : 0)]).sort((x, y) => x[1] - y[1]); S.way = clearWay(eye, P[c[0][0]], 0.2) ? [c[0][0]] : [i, c[0][0]]; S.m = 'go'; S.sub = null; S.left = 40; S.to = c[0][0]; last[i] = last[S.to] = S.t; S.log.push(S.to); if (S.log.length > 60) S.log.shift(); };
  return { S, start() { camera.getWorldDirection(a); S.yaw = Math.atan2(-a.x, -a.z); S.pitch = Math.asin(cl(a.y, -1, 1)); S.wy = S.wp = 0; S.v.set(0, 0, 0); S.sub = null; go(); },
    place() { const i = [1, 2, 0, 12, 11][Math.floor(R() * 5)]; eye.copy(P[i]); camera.lookAt(L[i]); this.start(); },
    step(dt) { S.t += dt; S.left -= dt; let top = 0.62, look = null;
      if (S.m === 'fish') { const f = S.sub.f, d = f.pos.distanceTo(eye); if (S.left <= 0 || d > 7 || (S.chk = (S.chk || 0) - dt) < 0 && (S.chk = 0.7, !clearWay(eye, a.lerpVectors(eye, f.pos, 0.85), 0.05) && (S.lost = (S.lost || 0) + 1) > 2)) { S.lost = 0; if (R() < 0.35) { const q = pick(); if (q) { S.sub = q; S.left = 9 + R() * 5; S.seen.push(q.k); if (S.seen.length > 12) S.seen.shift(); } else go(); } else go(); } }
      if (S.m === 'go' && S.left < 36 && (S.look = (S.look || 0) - dt) < 0) { S.look = 1.2; const q = pick(); if (q) { S.sub = q; S.m = 'fish'; S.left = 10 + R() * 6; S.lost = 0; S.seen.push(q.k); if (S.seen.length > 12) S.seen.shift(); } }
      if (S.m === 'fish') { const f = S.sub.f, s = S.sub.s; goal.copy(spot(f, s.a, s.e, s.d)); if (wood(goal.x, goal.y, goal.z) < 0.25) goal.copy(eye); look = f.pos; top = 0.5; }
      else { goal.copy(P[S.way[0]]); if (goal.distanceTo(eye) < 0.6) { S.way.shift(); if (!S.way.length) go(); goal.copy(P[S.way[0]]); } else if (S.left <= 0) go();
        S.gT -= dt; if (S.gT <= 0 || S.glance && !inView(S.glance, 1.5)) { S.gT = 5 + R() * 3; S.glance = stars().filter((q) => q.f.size > 0.1 && q.f.pos.distanceTo(eye) < 6 && inView(q, 0.9)).sort((x, y) => x.f.pos.distanceTo(eye) - y.f.pos.distanceTo(eye))[0] || null; } look = S.glance ? S.glance.f.pos : L[S.to]; }
      // the way there: soft start, soft stop
      b.copy(goal).sub(eye); const l = b.length(); b.multiplyScalar(Math.min(top, l * 0.45) / (l || 1)); S.v.lerp(b, 1 - Math.exp(-dt / 0.9)); eye.addScaledVector(S.v, dt); keepOut(eye, 0.26);
      // the turn: never fast, never up into the light
      a.copy(look).sub(eye); const h = Math.hypot(a.x, a.z), tw = h > 0.35 ? cl(wr(Math.atan2(-a.x, -a.z) - S.yaw) * 0.9, -13 * D, 13 * D) : 0, tp = cl((cl(Math.atan2(a.y, Math.max(h, 0.35)), -32 * D, 10 * D) - S.pitch) * 0.9, -8 * D, 8 * D), e = 1 - Math.exp(-dt / 0.55); S.wy += (tw - S.wy) * e; S.wp += (tp - S.wp) * e; S.yaw = wr(S.yaw + S.wy * dt); S.pitch += S.wp * dt; camera.quaternion.setFromEuler(new THREE.Euler(S.pitch, S.yaw, 0, 'YXZ')); } };
}

// THE SHARED CALM CAMERA in the Wreck (2026-12-28, src/calmcam.js): the same slow diver as in Reef Room 2; the clear places above are its wide views. ?calmcam=0 = wander() above
export function calmWreck({ camera, clearWay, stars, wood, sandY }) {
  let A = [], t = -9; const list = () => { const n = performance.now() / 1000; if (n - t > 1.5 || !A.length) { A = stars().filter((o) => !(o.f.sp && o.f.sp.big)); t = n; } return A; };
  const C = calmCam({ camera, sand: sandY, heart: new V3(0, 3, 0), lift: 0.24, home: new V3(-0.2, 2.4, 0.6), roam: 4.5, lit: (p) => clearWay(p, b_.copy(p).addScaledVector(SUN_, 9), 0.02), stars: list, hero: (k) => HERO(k), clear: (p) => Math.min(wood(p.x, p.y, p.z), p.y - sandY(p.x, p.z) - 0.05, 17 - p.y), sees: (p, q, r) => clearWay(p, a_.lerpVectors(p, q, Math.max(0, 1 - r / (p.distanceTo(q) || 1))), 0.04), mark: (f, on) => { f.tame = on; },
    views: SPOT.map(([p, l], i) => ({ id: 's' + i, p: new V3(...p), l: new V3(...l), fov: 48 })) });
  return { S: C.S, step: (dt) => C.step(dt), start: () => C.start(), stop: () => C.stop(), place() { const i = [3, 3, 9, 8][Math.floor(R() * 4)]; C.start(new V3(...SPOT[i][0]), new V3(...SPOT[i][1]), camera.aspect < 1 ? 66 : 48); } }; }
const a_ = new V3(), b_ = new V3(), SUN_ = new V3(7, 24, 15).normalize();   // the sun of src/wreck.js
