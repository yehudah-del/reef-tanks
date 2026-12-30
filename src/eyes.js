// MOVING EYES (2026-12-23, owner: 'let's try an eye for the triggerfish'). species.js `eyes`; drawn in water.js (opt.eyes). ?eyes=0 = still eyes, ?eyetest=fwd,up (rad) = both held there.
// SOURCES (search summaries; the papers themselves were not readable):
//  - goldfish swimming freely: a flick of both eyes INTO the turn comes just before it, then the eyes turn back against the body at 0.95 of its rate, so the gaze stands still; resets by
//    further flicks (J Comp Physiol 1974, doi 10.1007/BF00696524).
//  - flick: ~32 ms at 250-550 deg/s (shiner perch, J Exp Biol 218:1122) = 8-17 deg a flick (worked out from those two).
//  - triggerfish are listed among the fish whose two eyes move independently (Fritsches & Marshall, J Exp Biol 205:1241).
// ESTIMATES (nothing found): how often a trigger glances with no turn (1.2-4.5 s), the range (sp.eyes.lim), the small up / down share, looking forward and down while it picks.
//  - both eyes move TOGETHER (one toward the nose, the other toward the tail) in goldfish (Easter 1971) and in the butterflyfish Chaetodon rainfordi (Fritsches & Marshall, J Exp Biol 205:1241,
//    abstract); so every fish here is paired except the two triggers (alone: true). For the tangs, angels, damsels, gobies, wrasse, goldies and lionfish pairing is an ESTIMATE from those two.
// THE PAINTED EYES (2026-12-23, owner: 'the eye is good so do the eyes for the rest of the fish'), px of the 2048 skin, read off 10x crops: c centre, r radius of the whole eye, lim = how far it
// may turn so the pupil stays inside the eye, dark = [pupil dx, dy (down), half width, half height, strength]: a pupil the photo's flash or haze turned grey is black again (emperor, french, regal, bluetang: only a dark disc shows, so the pupil's size there, 0.6 of the eye, is an ESTIMATE).
export const PAINTED = {
  emperor: { c: [276, 696], r: 51, lim: 0.2, dark: [0, 0, 30, 30, 0.8] }, french: { c: [295, 660], r: 49, lim: 0.2, dark: [0, 0, 29, 29, 0.8] }, regal: { c: [233, 695], r: 42, lim: 0.18, dark: [0, 0, 26, 26, 0.7] }, clown: { c: [230, 698], r: 33, lim: 0.19 },
  bluetang: { c: [306, 622], r: 34, lim: 0.17, dark: [0, 0, 20, 20, 0.85] }, powderblue: { c: [393, 449], r: 68, lim: 0.17 }, yellowtang: { c: [370, 463], r: 52, lim: 0.18, dark: [0, 0, 36, 36, 0.75] },
  longnose: { c: [493, 726], r: 50, lim: 0.18 }, copperband: { c: [306, 895], r: 28, lim: 0.1 }, clowntrigger: { c: [447, 554], r: 40, lim: 0.12, alone: true, dark: [2, 0, 34, 27, 0.92] },
  lionfish: { c: [294, 763], r: 56, lim: 0.26 }, humbug: { c: [280, 701], r: 78, lim: 0.2, dark: [-6, -2, 52, 38, 0.85] }, gramma: { c: [239, 672], r: 82, lim: 0.2 }, bluedamsel: { c: [192, 722], r: 52, lim: 0.17, dark: [-10, -3, 28, 28, 0.7] },
  firefish: { c: [126.5, 787], r: 28, lim: 0.18, dark: [1, 0, 19, 14, 0.85] }, cleaner: { c: [275, 764], r: 21, lim: 0.12 }, goldief: { c: [218, 698], r: 54, lim: 0.12 }, goldiem: { c: [112.5, 774.5], r: 25, lim: 0.14, dark: [0, 0, 18, 13, 0.6] },
  queentrigger: { c: [351, 569], r: 35.5, rest: 0.23, lim: 0.21, alone: true } /* its photo looks back, rest = turned this far forward */, queenangel: { c: [249, 687], r: 38, lim: 0.17 }, blueface: { c: [289, 701], r: 33, lim: 0.22 },
};
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams(), R = Math.random;
export const EYES = Q.get('eyes') !== '0', TEST = Q.get('eyetest') ? Q.get('eyetest').split(',').map(Number) : null;
const D = Math.PI / 180, FLICK = 400 * D, GAIN = 0.95, cl = (v, m) => Math.max(-m, Math.min(m, v)), wrap = (a) => a - 6.283185 * Math.round(a / 6.283185);
const step = () => (8 + R() * 9) * D;
// returns [right fwd, right up, left fwd, left up]; +z is the fish's right side
export function gaze(f, E, dt) {
  const o = f.eyeO || (f.eyeO = new Float32Array(4)), L = E.lim, rest = E.rest || 0;
  if (TEST) { o[0] = o[2] = TEST[0]; o[1] = o[3] = TEST[1] || 0; return o; }
  const S = f.eyeS || (f.eyeS = { yaw: f.yaw, turn: 0, e: [0, 1].map(() => ({ a: 0, u: 0, ta: 0, tu: 0, go: false, t: 1 + R() * 3 })) });
  const w = cl(wrap(f.yaw - S.yaw) / Math.max(dt, 1e-3), 3), pick = !!(f.gz && f.gz.on); S.yaw = f.yaw; S.w = (S.w || 0) + (w - (S.w || 0)) * Math.min(1, dt * 12);
  const dir = Math.abs(S.w) > 0.2 ? Math.sign(S.w) : Math.abs(S.w) < 0.08 ? 0 : S.turn, begins = dir && dir !== S.turn; S.turn = dir;     // a turn starts: both eyes flick into it
  for (let i = 0; i < (E.alone ? 2 : 1); i++) { const e = S.e[i], s = i ? -1 : 1;     // body turning left (+): the right eye must swing back, the left eye forward, to stay on its spot
    if (!e.go) {
      e.a += -s * GAIN * w * dt; e.t -= dt;
      const out = Math.abs(e.a) > L;
      if (begins || out) { e.ta = cl(dir ? s * dir * L * (0.55 + R() * 0.35) : 0, L); e.tu = e.u; e.go = true; }
      else if (e.t <= 0) { const c = pick && E.alone ? L * 0.5 : 0, d = (e.a > c + L * 0.3 ? -1 : e.a < c - L * 0.3 ? 1 : R() < 0.5 ? -1 : 1) * step(); e.ta = cl(e.a + d, L); e.tu = cl((pick ? -4 : 0) * D + (R() - 0.5) * 8 * D, 8 * D); e.go = true; }
    }
    if (e.go) { const da = e.ta - e.a, du = e.tu - e.u, n = Math.hypot(da, du), m = FLICK * dt; if (n <= m) { e.a = e.ta; e.u = e.tu; e.go = false; e.t = 1.2 + R() * 3.3; e.n = (e.n || 0) + 1; } else { e.a += da * m / n; e.u += du * m / n; } }
    o[i * 2] = rest + cl(e.a, L * 1.05); o[i * 2 + 1] = e.u; }
  if (!E.alone) { o[2] = rest * 2 - o[0]; o[3] = o[1]; }   // paired
  return o;
}
