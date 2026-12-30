import { V2 } from './reefdesign.js';
// RELAX VIEWS (owner 2026-12-22: 'camera needs help to pan smoothly and focus on nice scenes to be relaxing'): hand-picked from stills of the fixed
// reef (tools/relaxviews.mjs). p = lens, l = what it looks at: [x right, y above the sand, z toward the viewer], metres in the reef design's frame
// (src/reefdesign.js). In order round the reef, so a glide to a neighbour turns ONE way. The right-hand side is left out on purpose: there the bare
// tower fills the frame. After any change to the reef: rerun the tool and look at every still.
// CLOSE-UPS (v250, owner's pick 6: slow passes close to the corals with a soft background): fov = a longer lens, focus = metres from the lens where the background starts to soften
// (src/softfocus.js, computers; phones keep the blue veil), slide = how far the lens drifts while it looks. A close-up is followed by a wide view wherever the reef allows.
// tall = what changes on an upright phone (v251: the clownfish views showed bare rock in the bottom third).
// 2026-12-24 (owner on the blur: 'purposeless and exagerated'): focus only where ONE subject fills the picture (xenia, clownfish, toadstool); whole garden scenes stay sharp. close = a tight view, left out at night.
// 2026-12-24 (v267, owner on the elkhorn close-up: 'this i think is silly'; rules in TASTE 8.3): a close-up = ONE whole, colourful hero, off centre, lens level with it or lower, open water behind it for the fish
// (a third of the picture or more), never a cropped bare branch or a wall of rock. Check with tools/closeups.mjs.
export const VIEWS = [
  { id: 'rgarden', p: [2.05, 0.62, 4.4], l: [2.95, 0.62, 2.0], fov: 36, slide: 0.24, tall: { l: [2.85, 0.75, 2.0], fov: 34 } },
  { id: 'elkhorn', p: [1.9, 2.0, 3.1], l: [1.0, 1.45, 0] },
  { id: 'xenwide', p: [0.6, 1.4, 2.6], l: [1.12, 1.33, 0.2], fov: 34, focus: 2.6, slide: 0.2, tall: { l: [1.15, 1.4, 0.2], fov: 32 } },   // the pink bubble coral
  { id: 'cave', p: [1.0, 1.15, 3.7], l: [0.6, 1.0, 0.4] },
  { id: 'carpetR', p: [0.95, 0.95, 3.65], l: [-0.15, 0.92, 1.1], fov: 36, slide: 0.2, tall: { l: [-0.15, 1.0, 1.1], fov: 34 } },
  { id: 'crest', p: [0.2, 2.05, 3.3], l: [0.1, 1.4, 0] },
  { id: 'wide', p: [-0.15, 1.4, 3.35], l: [0.05, 1.12, 0.2] },   // the opening shot (START). Was 4.9 m out; owner 2026-12-22: 'its too far away'
  { id: 'bush', p: [-0.6, 1.45, 2.75], l: [0.15, 1.58, 0.2], fov: 36, slide: 0.2, tall: { l: [-0.2, 1.6, 0.2], fov: 34 } },
  { id: 'carpet', p: [-0.6, 1.35, 3.7], l: [0.1, 1.0, 0.4] },
  { id: 'fan', p: [-1.2, 1.25, 3.3], l: [-1.75, 1.2, 0.9], fov: 38, slide: 0.2, tall: { l: [-1.9, 1.15, 0.9], fov: 34 } },   // from this side only: past the big toadstools the same fan costs 28+ ms a frame
  { id: 'clowns', p: [-1.5, 1.9, 2.9], l: [-0.85, 1.4, 0.3], tall: { l: [-0.85, 1.62, 0.3], fov: 32 } },
  { id: 'clownclose', p: [-1.75, 1.5, 2.15], l: [-0.72, 1.5, 0.35], fov: 32, focus: 2.1, slide: 0.16, tall: { l: [-0.85, 1.5, 0.35], fov: 28 } },
  { id: 'toad', p: [-2.05, 0.46, 4.35], l: [-2.75, 0.56, 2.5], fov: 34, focus: 2.2, slide: 0.2, tall: { l: [-2.55, 0.6, 2.5], fov: 38 } },
  { id: 'lgarden', p: [-2.75, 0.82, 4.62], l: [-3.1, 0.45, 1.7], fov: 42, slide: 0.24, tall: { l: [-2.95, 0.62, 1.8], fov: 34 } },   // the left garden (v251)
  { id: 'shoulder', p: [-3.6, 1.9, 2.4], l: [-0.9, 1.25, 0.1] },
  { id: 'garden', p: [-5.2, 1.7, -0.8], l: [-1.3, 1.0, -0.4] },
  { id: 'backleft', p: [-3.6, 1.9, -3.2], l: [-0.7, 1.1, -0.4] },
  { id: 'backcarpet', p: [-1.8, 1.7, -3.9], l: [-0.5, 1.1, -0.5] },
  { id: 'back', p: [-1.0, 1.9, -4.6], l: [-0.5, 1.05, -0.4] },
  { id: 'bgarden', p: [-0.1, 1.0, -6.4], l: [0.95, 0.85, -3.1], fov: 38, slide: 0.24, tall: { l: [1.0, 0.9, -3.1], fov: 36 } },   // the back garden (v251)
];
// VERSION 2: the same tour, re-aimed where the new rocks moved the subject
if (V2) { const N = { toad: { p: [-1.95, 0.75, 4.75], l: [-3.2, 0.92, 2.35], fov: 42, focus: 2.8, tall: { l: [-3.45, 0.95, 2.35], fov: 40 } }, lgarden: { p: [-2.0, 0.95, 4.9], l: [-2.75, 0.75, 1.7] },
  clownclose: { p: [-2.05, 1.45, 2.5], l: [-1.2, 1.28, 0.55], focus: 2.2, tall: { l: [-1.42, 1.25, 0.6], fov: 30 } }, clowns: { l: [-1.0, 1.3, 0.35], tall: { l: [-1.35, 1.4, 0.4], fov: 32 } }, bush: { p: [-0.9, 1.5, 3.0], l: [-0.2, 1.75, 0.2], tall: { l: [-0.5, 1.8, 0.2], fov: 34 } },
  backcarpet: { p: [-3.0, 2.05, -4.5], l: [-0.6, 1.1, -0.6] } }; for (const v of VIEWS) if (N[v.id]) Object.assign(v, N[v.id]); }
// ALL THE WAY ROUND, AND THROUGH (2026-12-25, owner: 'rethink the relax camera ... should include a swim through the tunnel ... there is much more to explore now'). The new rocks carry corals on every side, so the
// tour is a ring now (it used to turn back at the bare tower), and once in a while the lens swims under the arch: 'mouth' = the look in, TUNNEL = the way through (tools/tunnelmap.mjs + tunnelroute.py: at least 31 cm of
// free water round the lens all the way, measured on the real shapes), 'lagoon' = where it comes out. Front to back only: the other way shows the carpet's underside.
if (V2) { const at = (id, ...v) => VIEWS.splice(VIEWS.findIndex((q) => q.id === id) + 1, 0, ...v);
  VIEWS.unshift({ id: 'east', p: [4.3, 1.6, 1.9], l: [1.4, 1.05, 0.1], tall: { l: [1.6, 1.15, 0.1] } }, { id: 'pinkhill', p: [3.1, 0.95, 2.6], l: [1.7, 1.02, 0.3], fov: 40, slide: 0.2, tall: { l: [1.9, 1.05, 0.3], fov: 40 } });
  at('cave', { id: 'mouth', p: [0.9, 0.75, 1.95], l: [0.31, 0.56, -1.95], fov: 50, slide: 0.06, tall: { l: [0.31, 0.74, -1.95], fov: 52 } });
  at('shoulder', { id: 'over', p: [-2.6, 2.3, 1.6], l: [0.2, 1.2, -0.8], tall: { l: [0.2, 1.3, 0.0] } });
  at('bgarden', { id: 'archback', p: [0.3, 1.3, -4.4], l: [0.3, 0.86, -1.0] }, { id: 'lagoon', p: [0.429, 0.422, -0.802], l: [0.05, 0.72, -2.3], fov: 50, slide: 0.07, tall: { l: [0.1, 0.62, -2.3], fov: 56 } }, { id: 'fanback', p: [1.6, 1.0, -4.6], l: [0.7, 0.85, -1.2], slide: 0.2 }, { id: 'northeast', p: [3.4, 1.8, -3.1], l: [0.7, 1.0, -0.8] }); }
export const RING = V2;
export const TUNNEL = V2 ? [[0.9,0.75,1.95],[0.9,0.75,1.83],[0.9,0.75,1.71],[0.9,0.75,1.59],[0.9,0.75,1.47],[0.899,0.749,1.35],[0.897,0.747,1.23],[0.891,0.741,1.11],[0.876,0.726,0.992],[0.851,0.701,0.878],[0.814,0.664,0.77],[0.771,0.62,0.667],[0.728,0.574,0.564],[0.691,0.529,0.46],[0.661,0.488,0.351],[0.638,0.449,0.24],[0.619,0.415,0.127],[0.601,0.387,0.011],[0.583,0.368,-0.106],[0.562,0.358,-0.224],[0.539,0.356,-0.341],[0.515,0.361,-0.459],[0.489,0.373,-0.575],[0.462,0.393,-0.69],[0.429,0.422,-0.802]] : null;
// a point of the way (u 0..1): a cubic B-spline through evenly spaced marks, so place, speed and bend all change without a corner
export function swimAt(K, u, o) { const n = K.length - 1, t = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(t), f = t - i, g = 1 - f, w = [g * g * g / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (3 * g * g * g - 6 * g * g + 4) / 6, f * f * f / 6];
  for (let c = 0; c < 3; c++) { let s = 0; for (let k = 0; k < 4; k++) { const j = i - 1 + k, v = j < 0 ? 2 * K[0][c] - K[1][c] : j > n ? 2 * K[n][c] - K[n - 1][c] : K[j][c]; s += w[k] * v; } o[c] = s; } return o; }
// slow start, even swim, slow arrival: the speed rises over the first quarter and falls over the last
export function swimEase(u, a = 0.28) { const I = (x) => x * x * x * (1 - x / 2), v = 1 / (1 - a); return u <= 0 ? 0 : u >= 1 ? 1 : u < a ? v * a * I(u / a) : u > 1 - a ? 1 - v * a * I((1 - u) / a) : v * (u - a / 2); }
export const SWIM_V = 0.17;   // m/s through the arch at the default dial
export const START = VIEWS.findIndex((v) => v.id === 'wide');

// ---- even motion (kept in this file because the phone page is full: 512 of 512 files) ----
// EVEN MOTION AT ANY FRAME RATE (2026-12-24, owner: 'i want smoothness that might not be dependent on fps').
// 1. evenClock: the tank used to move by exactly the time the last frame took. Frames of 17, 33, 17, 50 ms then moved everything by uneven steps, one frame too late, and past 50 ms the whole tank
//    fell into slow motion. Now a step is the usual frame time of the last ~0.3 s, and what it is off by is paid back a little a frame, so clock time is kept and nothing jumps. A lone long
//    stall is forgotten instead of caught up: the picture stands and swims on from the same place.
// 2. steadyRate (phones): a phone that cannot hold 60 swings between 60 and 30 from frame to frame, which reads as judder; an even 30 reads smoother and runs cooler (a hot iPhone slows itself).
//    So when over a third of the frames miss for 4 s, every second refresh is used; it tries the full rate again after 45 s, then 90, 180 ...
// ?even=0 / ?steady=0 = off.
export function evenClock() {
  let s = 1 / 60, debt = 0, n = 0;
  return (raw) => {
    if (!(raw > 0)) return 0; if (n++ < 2) { s = Math.min(raw, 1 / 15); return s; }
    const r = Math.min(raw, 1 / 12, Math.max(s * 2.6, 0.036)); s += (r - s) * (1 - Math.exp(-r / 0.3)); debt += r - s;
    const pay = Math.max(-0.12 * s, Math.min(0.12 * s, debt * 0.12)); debt -= pay; if (Math.abs(debt) > 0.12) debt = Math.sign(debt) * 0.12;
    return Math.min(1 / 14, s + pay);
  };
}
// 3. sharpRule (Reef Room 2 on phones, 2026-12-25, owner: 'Lots of 20fps in relax phone horizontal'): the older rule climbed to sharpness 2 in an easy close-up and could not come back down when a wide view followed
//    (a phone waits for the next refresh, so one small step down never showed a gain; tools/pacesim.mjs). Now: 1.5 is home; frames slower than 40 ms for 2 s = one step down at once (1.25, then 1.0), back up only after
//    a calm minute (then two, four ...); if fewer pixels do not help it stays at 1.25; above 1.5 only after a whole minute at a clean 60, and never again once that failed.
export function sharpRule(home, dpr) {
  const S = { pr: home, t: 0, n: 0, bad: 0, late: 0, skip: 1, calm: 0, clean: 0, wait: 60, from: 0, top: Math.min(dpr || 1, 2), off: 0 };
  const go = (v) => { S.pr = v; S.skip = 0.6; S.t = S.n = S.bad = S.late = S.calm = S.clean = 0; return true; };
  S.tick = (dt, half) => {   // once a drawn frame, true time in s; true = the sharpness changed
    if (dt > 0.25 || !(dt > 0)) return false; if ((S.skip -= dt) > 0) return false; if (S.off > 0) S.off -= dt;
    S.t += dt; S.n++; if (dt > 0.040) S.bad++; if (dt > 0.021) S.late++; if (S.t < 2) return false;
    const bad = S.bad / S.n, late = S.late / S.n, T = S.t; S.t = S.n = S.bad = S.late = 0; S.clean = !half && late < 0.03 ? S.clean + T : 0; S.calm = bad < 0.03 ? S.calm + T : 0;
    if (S.pr > home) { if (late > 0.12 || half) { S.top = home; return go(home); } }
    else if (bad > 0.15 && S.off <= 0) {
      if (S.pr > 1.01) { if (S.pr >= home) S.from = bad; else S.wait = Math.min(480, S.wait * 2); return go(S.pr > 1.26 ? 1.25 : 1); }
      if (bad > S.from * 0.8) { S.off = 180; return go(Math.min(home, 1.25)); }   // fewer pixels did not help: not blurred for nothing
    } else if (S.pr < home) { if (S.calm >= S.wait) { S.wait = Math.min(480, S.wait * 2); return go(Math.min(home, S.pr + 0.25)); } }
    else if (S.pr + 0.25 <= S.top + 1e-6 && S.clean >= 60) return go(S.pr + 0.25);
    if (S.pr > home && S.pr + 0.25 <= S.top + 1e-6 && S.clean >= 60) return go(S.pr + 0.25);
    return false; };
  return S;
}
// end sharpRule
// 4. sharpPace (phones, both tanks, 2026-12-26, owner: 'too permissive with allowing a non sharp picture' + 'framerate and smoothness on phone still not so great'): sharpness and frame rate are ONE choice.
//    From best to last: full sharpness at 60, 1.75 at 60, 1.5 at 60, full sharpness at an even 30, 1.5 at an even 30. Never under 1.5. One rung down when a fifth of the frames of 3 s come late; one up after a
//    clean minute, then two, four ... The rung this phone settled on is where the next visit starts. Over 1.5 only once the pictures are compressed (free()): before that the phone's memory is short.
export function sharpPace(dpr, from = 0) {
  const top = Math.min(dpr || 1, 2), L = [[top, 0], [1.75, 0], [1.5, 0], [top, 1], [1.5, 1]].filter(([p, h], i) => i === 0 || i === 3 || p < top), H = L.findIndex((r) => r[1]);
  const S = { busy: false, i: from === 9 ? H - 1 : Math.max(0, Math.min(H, from)), open: false, half: false, pr: 1, t: 0, n: 0, late: 0, skipT: 1, good: 0, wait: 60, held: -1, L, H, settled: -1 };
  const put = () => { const [p, h] = L[S.i], v = S.open ? p : Math.min(p, 1.5), c = v !== S.pr; S.pr = v; S.half = !!h; S.t = S.n = S.late = S.good = 0; if (c) S.skipT = 0.6; return c; }; put();
  S.free = () => { if (S.open) return false; S.open = true; return put(); };
  S.skip = (ms) => S.half && S.held < 0 && ms < 25;   // even 30: every second refresh is left out
  S.tick = (dt, capped) => {   // once a drawn frame, true time in s; capped = the browser itself holds the page to 30. true = the sharpness changed
    if (dt > 0.25 || !(dt > 0)) return false;
    if (S.busy && !capped) { S.t = S.n = S.late = 0; return false; }
    if (capped && S.held < 0) { S.held = S.i; if (S.i < H) S.i = H; return put(); } if (!capped && S.held >= 0) { S.i = S.held; S.held = -1; return put(); }
    if ((S.skipT -= dt) > 0) return false; const h = L[S.i][1]; S.t += dt; S.n++; if (dt > (h ? 0.042 : 0.0215)) S.late++; if (S.t < 3) return false;
    const late = S.late / S.n, T = S.t; S.t = S.n = S.late = 0; S.good = late < 0.06 ? S.good + T : Math.max(0, S.good - T);
    if (late > 0.2 && S.i < L.length - 1) { S.i++; if (S.up) { S.wait = Math.min(960, S.wait * 2); S.up = false; } return put(); }
    if (S.good > 20) { S.up = false; if (!capped) S.settled = Math.min(S.i, H); }
    if (S.good >= S.wait && S.i > 0 && !(capped && S.i === H)) { S.i = S.i === H ? Math.min(1, H - 1) : S.i - 1; S.up = true; return put(); }
    return false; };
  return S;
}
// end sharpPace
export function steadyRate(on) {
  const S = { half: false, t: 0, n: 0, late: 0, sum: 0, wait: 45, hold: 0, flips: 0 };
  // skip(ms since the last drawn frame): true = leave this refresh out
  S.skip = (ms) => S.half && ms < 25;
  S.tick = (raw, capped) => {   // once a drawn frame, true frame time in s; capped = the browser itself holds the page to 30
    if (!on || raw > 0.25 || capped) { if (capped) S.t = S.n = S.late = S.sum = 0; return; }
    if (S.half) { if ((S.hold += raw) > S.wait) { S.half = false; S.hold = S.t = S.n = S.late = S.sum = 0; S.wait = Math.min(720, S.wait * 2); } return; }
    S.t += raw; S.n++; S.sum += raw; if (raw > 0.025) S.late++; if (S.t < 4) return;
    if (S.late / S.n > 0.33) { S.half = true; S.flips++; } S.t = S.n = S.late = S.sum = 0;
  };
  return S;
}
