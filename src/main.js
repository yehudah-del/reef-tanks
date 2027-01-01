import * as THREE from 'three';
import { cleanBar } from './ui.js'; import { visits } from './visits.js'; import { poke } from './poke.js';
import { feed, yawn } from './mouth.js';   // one-fish page: Bite and Yawn buttons
import { softFocus } from './softfocus.js';
import { evenClock, steadyRate, sharpPace } from './relaxviews.js';   // motion that stays even when frames do not
import { U, bakeCaustics, makeDome, makeMotes, makeRays, makeFinish, underwater } from './water.js';
import { REEF, V2, RF } from './reefdesign.js';
import { FAR, buildFarReef } from './farreef.js';
import { initSound } from './sound.js';
import { SIX, noise2, contactShade, AUTHORED, BOOT, bommiePlacement, cavePt, fishFloor, netSolid, sandNet, World, floorY, sandY, bommieTop, clustersNear, rocksAt, APPROVED, APPROVED_FISH, ONLY_OK, tileAt, CS, OVERLAP, MASS, MASS_R, ROOM_IN, ROOM_SAND, ROOM_C, footAt, footMean, broadsideYaw, BASE, baseRock, footAll } from './world.js';
import { FishSystem, FISH_SCALE, HALFSKIN } from './fish.js';
import { blackBox, freePictures, tight } from './phone.js';
import { loadAnswers } from './answers.js';
import { UNSEEN, installUnseen } from './rockfield.js'; import { buildSolids, lensNear } from './solid.js';
import { astcSetup } from './astc.js';
import { ExploreCam } from './explorecam.js';

const canvas = document.getElementById('view');
// Capture mode (tools/shot.mjs): ?solo=<species id>&cam=<side|quarter|front|top>&t=<seconds>&pose=<rest|bend|beat>
const Q = new URLSearchParams(window.FISH_QUERY || location.search), CORAL = Q.get('coral'), SOLO = Q.get('solo') || (CORAL ? 'coral' : null);
// Tank page (tank.html or ?tank): only the fish made from photos, around one reef; tap a fish = startle it
const TANK = !SOLO && (window.TANK || Q.has('tank'));
const renderer = new THREE.WebGLRenderer({ canvas, antialias: Q.get('aa') !== '0', powerPreference: 'high-performance', alpha: !!SOLO, preserveDrawingBuffer: !!SOLO || !!Q.get('manual') });
import('./phone.js').then((m) => m.guardContext(canvas));   // phones: one reload if the GL context is lost (src/phone.js)
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.12;  if (!new URLSearchParams(location.search).has('dbg')) renderer.debug.checkShaderErrors = false;   // reading every shader's error log held the card up for 15-60 ms each (2026-12-31); ?dbg=1 = on
// CORAL GRADE (owner 2026-11-12: "make all the colors much more vivid ... dark crevices should be darker, pink should be
// pinker, red should be deeper", then "not for the fish. for the corrals, pink shuold still be pinker, darke should be
// darker, green should be brighter and greener"; TASTE 36). coralGrade() in src/water.js, on coral materials only (scan
// near tier, grown corals, fan, the far cards), before the water. OWNER-ALLOWED EXAGGERATION on top of the solved colours:
// do not "fix" it back to the video. Off on solo / tool pages (coral solves and card atlases stay raw; the card grades at
// draw time). Tune: ?grade=2.1,1.45,0.5 (saturation, contrast power, green boost), ?grade=0 = off, live: setGrade(1.8, 1.4, 0.5).
window.setGrade = (sat, con, green) => { const g = U.uCGrade.value; if (sat === 0) { g.w = 0; return; } g.set(sat ?? g.x, con ?? g.y, green ?? g.z, 1); };
{ const g = Q.get('grade'); if ((SOLO && !Q.has('orbit')) || g === '0') window.setGrade(0); else if (g) window.setGrade(...g.split(',').map(Number)); }
{ const g = Q.get('glow'); if ((SOLO && !Q.has('orbit')) || g === '0') U.uCGlow.value.set(0, 0, 0); else if (g) U.uCGlow.value.set(...g.split(',').map(Number)); }   // BEAUTY.md move 2
renderer.shadowMap.enabled = true; renderer.shadowMap.type = window.MASS ? THREE.VSMShadowMap : THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(TANK && MASS ? +(Q.get('fov') || 45) : 56, 1, 0.06, 500);   // BEAUTY.md round 3 fix 2: the room uses a longer lens (45 deg, was 56; 40 needed a distance beyond the room): heroes larger, depth compressed like the video's aquarium camera; zoom and explore stay free. ?fov=
scene.add(camera);

// BRIGHTER FISH (owner 2026-11-18: "a little too dark ... hard to make out the fish", then "just the fish needed brightening, now the corals
// look like cartoons"): only the fish are lifted (water.js underwater opt.fish); reef light unchanged. BLUE <-> BLACK (same day: "the background should
// adjust slowly from the blue to absolute pitch black and back again"): the water, its fog, the surface and the light shafts go to black
// and back once per NIGHT_P s (180 s = one turn of the drift camera); the reef keeps its light. ?night=<seconds>, ?night=0 off.
let NIGHT_HOLD = Q.has('nighthold') ? +Q.get('nighthold') : null; window.setNight = (v) => { NIGHT_HOLD = v; };   // tests: hold one stage
const DAY = [[0, 0, 0, 0, 0], [45, 0, 0, 0, 0], [75, 1, 0, 0, 0], [195, 1, 0, 0, 0], [225, 0, 1, 0, 0], [275, 0, 1, 0, 0], [310, 0, 0, 1, 1], [360, 0, 0, 1, 1], [385, 0, 0, 1, 0], [440, 0, 0, 1, 0], [475, 0, 0, 0, 0]];
const moodAt = (s) => { let i = 1; while (i < DAY.length - 1 && DAY[i][0] < s) i++; const a = DAY[i - 1], b = DAY[i], x = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))), e = x * x * (3 - 2 * x); return [1, 2, 3, 4].map((k) => a[k] + (b[k] - a[k]) * e); };
let MOOD_HOLD = null; window.setMood = (o) => { MOOD_HOLD = o ? [o.green || 0, o.gold || 0, o.night || 0, o.moon || 0] : null; };   // tests: hold one mood
const NIGHT_P = +(Q.get('night') ?? 475);   // 2026-11-24: blue -> green -> black -> blue, 80 s a change (was blue <-> black in 180 s)
const hemi = new THREE.HemisphereLight(0x9cc4ff, 0x1c3566, 1.05); scene.add(hemi);
const PHONE = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) || matchMedia('(pointer: coarse)').matches;
const sun = new THREE.DirectionalLight(0xfff4e0, 4.0);
// STATIC SOFT SHADOW (owner 2026-11-18: "i don't like the shadow ... looks like a cartoon ... i don't think it has to move at all. how do we get a
// static realistic shadow?"). Room on a PC: the sun stands still over the room centre and its shadow map is drawn ONCE after loading
// (and once more 4 s later for late loads), never again; VSM with a wide blur (radius 14 texels of 1.3 cm = soft edges ~20 cm, as
// sunlight through a moving surface gives at depth) instead of the crisp PCF edge. Corals keep their own self-shadow. No shadow pass per
// frame. Phones: no map (memory, PHONE FREEZE); they get the coarse baked sun field instead (world.js bakeDarkness g, water.js reefSun).
const STATIC_SUN = MASS && !PHONE;
sun.castShadow = MASS ? STATIC_SUN : true; if (MASS) renderer.shadowMap.autoUpdate = false;
sun.shadow.mapSize.set(2048, 2048);   // phones: no sun shadow from the start (see PHONE FREEZE below)
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 });
if (STATIC_SUN) { const h = ROOM_IN + 2; Object.assign(sun.shadow.camera, { left: -h, right: h, top: h, bottom: -h }); sun.target.position.set(ROOM_C[0], 0, ROOM_C[1]); sun.position.set(ROOM_C[0] + 6, 42, ROOM_C[1] + 4); sun.shadow.blurSamples = 16; }
if (STATIC_SUN && (window.REEF2 || Q.get('v2') === '1') && Q.get('shade2') !== '0') { sun.shadow.radius = +(Q.get('sunr') || 30); sun.shadow.blurSamples = 25; }   // 2026-12-27: the arch laid a hard-edged black band on the sand; water scatters the sun, so the edge is ~30 cm wide. Drawn at the start only: no cost a frame
sun.shadow.bias = STATIC_SUN ? -0.0002 : -0.0005; sun.shadow.normalBias = 0.05; if (!(STATIC_SUN && sun.shadow.blurSamples === 25)) sun.shadow.radius = STATIC_SUN ? 14 : 3; sun.shadow.intensity = 0.6;   // BEAUTY.md round 2 B: aquarium light, soft shadows (full-black shadow made a navy hole under the bommie); darks stay in crevices (reef darkness field)
const LQ = (k, d) => +(Q.get(k) ?? d); const LIGHT2 = STATIC_SUN && (window.REEF2 || Q.get('v2') === '1');   // 2026-12-27, owner on the computer: 'shadows and light are off ... should be much more accurate and not washed out': one slanting sun with true shadows, less even sky light. ?light=0 = before
if (Q.has('light') ? Q.get('light') !== '0' : LIGHT2) { sun.shadow.intensity = LQ('shi', LIGHT2 ? 0.68 : 0.88); sun.shadow.radius = STATIC_SUN ? LQ('sunr', LIGHT2 ? 16 : 8) : 3; hemi.intensity = LQ('hemi', LIGHT2 ? 1.25 : 0.8); sun.intensity = LQ('sun', LIGHT2 ? 4.7 : 4.4); if (STATIC_SUN) sun.position.set(ROOM_C[0] + 19, 38, ROOM_C[1] + 12); }
scene.add(sun, sun.target);

bakeCaustics(renderer);
const dome = makeDome(); scene.add(dome);
if (FAR) buildFarReef({ cx: ROOM_C[0], cz: ROOM_C[1], sandY, renderer }).then((m) => { if (m) scene.add(m); }).catch((e) => console.error('farreef', e));   // the outer reef on the horizon
const motes = makeMotes(); scene.add(motes);
const RAYS = makeRays(), FINISH = makeFinish(); scene.add(RAYS, FINISH);
const world = window.FISHVIEW ? { update() {} } : new World(scene, renderer);   // the one-fish page (fish.html) builds and downloads no reef
const fish = new FishSystem(scene, renderer);

let quality = 'high';
// ADAPTIVE SHARPNESS ON PHONES (owner 2026-11-18: "raise the sharpness and the framerate esp on phone without compromising visuals"). A
// fixed 1.25 drew an iPhone 13 at 487 x 1055 px for a 1170 x 2532 screen (soft), and the old slow-frame watch dropped it to 1.0 for good.
// Now the phone finds its own level: it starts at 1.5, steps up 0.25 (to 2.25 or the screen's own ratio) after each 3 s that held the
// display rate, and steps down 0.25 when a window runs slow - kept only if it paid (v44 rule in dynTick below).
// A level that ran slow becomes the ceiling, so it never climbs back into a stutter. Real-device rAF timing, not headless (PERF.md 7).
// ?pr=<n> fixes the ratio; ?dynpr=0 = the old fixed 1.25.
const BB = blackBox(PHONE && MASS);   // what happened before an unexpected end (src/phone.js)
const ASTC = MASS && Q.get('astc') !== '0' && (PHONE || (window.REEF2 && Q.get('pcpack') !== '0')) ? astcSetup(renderer, { seven: !PHONE || Q.get('astc') === 'bc7', whole: !PHONE }) : null; /* computers too since 2026-12-30: 1.25 GB of plain pictures overflowed the 2 GB card (0.5 s freezes, PERF.md); ?pcpack=0 = off */ window.ASTC = ASTC && ASTC.S; window.ASTCT = ASTC;   // pictures compressed on the phone's own chip (src/astc.js)
if (PHONE && MASS) renderer.capabilities.getMaxAnisotropy = () => 2;   // phones: fewer picture reads a pixel (rock, sand and fish asked for 8)
const DYN = MASS && PHONE && Q.get('dynpr') !== '0' ? (() => { const cap = Math.min(devicePixelRatio || 1, 1.5), f = +Q.get('pr');   /* cap 1.5 (2026-12-22, owner: 'it reloads when I tap'): the tap let the rule climb 1.5 -> 2, each step a new larger picture buffer on a phone at its memory limit; iOS took the graphics away = reload. Phones now only ever step DOWN from here */   // cap 2.25 -> 2 (2026-12-22: pixels are 2/3 of the phone's drawing time)
  // BLURRY (owner 2026-12-22 on v223: "looks blurry on phone and only 30 fps"): two of my own rules did it. The crash guard started the next 3 visits at sharpness 1, and it took any closed page for a
  // crash (the app does not say goodbye); and a slow phone was let down to 1.25 and that was SAVED. His phone's own numbers: 1.25 -> 2 costs 4.6 ms, so 1.5 is ~1 ms. Now never below 1.5, crash or not.
  let saved = 0; try { saved = +(localStorage.getItem('reefPR6') || 0); } catch (e) {}   // v48: the level this phone settled on last time
  const s0 = f > 0 ? f : Math.min(cap, 1.5);
  return { pr: s0, cap: f > 0 ? f : cap, min: f > 0 ? f : Math.min(cap, 1.5), t: 0, skip: 0.6, log: [], done: f > 0 || saved >= 1.5, changes: 0, slowN: 0 }; })() : null;   // floor 1.0 (0.8 = visibly pixelated, owner's screenshot)
// 60 FPS IN A FRAME (owner 2026-12-01: 'It's around 30 get 60'): Safari holds a page inside another site's frame (the claude.ai phone link) to
// 30 frames a second until the page itself is tapped (Playwright WebKit, plain counter page in a cross-origin iframe: 31 rAF/s before a tap,
// 63 after; same page alone 63). Nothing in this page can lift it without a tap, so awake.js asks for one when the tank is ready. After the
// first tap the learned display interval starts over (a 33 ms base learned under the cap would call 16.7 ms frames 'fast' forever).
for (const ev of ['touchend', 'pointerup', 'click']) addEventListener(ev, () => { if (DYN && !DYN.tapped) { DYN.tapped = true; DYN.base = 0; DYN.dts = []; DYN.t = 0; DYN.skip = 0.6; if (!Q.get('pr')) { DYN.done = false; DYN.back = null; DYN.changes = 0; } } }, { capture: true, passive: true });
const FRAMED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
let rung0 = 9;   /* 2026-12-29: 9 = never seen, starts at 1.5 at 60 and climbs only after a clean minute; reefRung1 held 30 fps learned while the tank was still loading */ try { rung0 = +(localStorage.getItem('reefRung2') ?? 9); } catch (e) {}
const SHARP = DYN && !Q.get('pr') && Q.get('sharp') !== '0' ? sharpPace(devicePixelRatio, rung0) : null; window.SHARP = SHARP; if (SHARP) DYN.pr = SHARP.pr;   // both tanks (src/relaxviews.js 4)
function dynTick(dt) {   // dt in s of the frame just drawn
  // v44 (owner's phone screenshot: 28 fps, everything pixelated): v42 treated any frame slower than 60 fps as "too many pixels" and stepped
  // down to 0.8 although that phone gained nothing from it (a 30 fps cap - Low Power Mode, an in-app viewer - or a cost that is not pixels).
  // Now: the display interval is LEARNED (fastest steady frames seen, 8.3 / 16.7 / 33.3 ms ...), "held" and "slow" are measured against
  // it, and a step down is KEPT only if it made frames >= 12 % faster; otherwise it goes straight back up and never tries lower again.
  // STUCK AT 30 (owner 2026-12-22: "Low framerate on phone"): in the claude.ai frame Safari gives 30 fps until a tap. That steady 33 ms was learned as "the display's
  // rate, held", so the sharpness climbed to the top and was SAVED; after the tap, frames that missed 60 were again a steady 33 ms = "held" for good. Now: held in a
  // frame and not tapped = nothing is tuned; the display rate is taken as at least 60 whenever it can be; and a step down goes to 1.5, then 1.0-1.25, in one go
  // (a phone that waits for the screen's next refresh shows no gain from one small step).
  if (SHARP && LODC && !SHARP.busy && !document.hidden && !Q.get('lodpx')) { const slow_ = SHARP.i === SHARP.L.length - 1 && dt > 0.042 && dt < 0.25; SHARP.tired = Math.max(0, (SHARP.tired || 0) + (slow_ ? dt : -dt / 3)); if (SHARP.tired > 5) LODC.px = 2.2; }   // still short of 30 on the last step: small far pieces a little lighter, the sharpness stays (2026-12-29)
  if (SHARP) { if (!document.hidden && SHARP.tick(dt, FRAMED && !DYN.tapped)) { DYN.pr = SHARP.pr; BB.note('sharpness ' + DYN.pr); resize(); renderer.render(scene, camera); } if (SHARP.settled >= 0 && SHARP.settled !== rung0) { rung0 = SHARP.settled; try { localStorage.setItem('reefRung2', String(rung0)); } catch (e) {} } return; }
  const D = DYN; if (!D || document.hidden) return; const CAPPED = (FRAMED && !D.tapped) || PACE.half;   // framed and untapped = Safari's 30 fps cap: judged against 33 ms, and only ever made lighter
  if (dt > 0.25) return;   // tab switches and loading hitches say nothing about the GPU
  if ((D.skip -= dt) > 0) return;   // the frames right after a change carry the buffer re-allocation
  (D.dts || (D.dts = [])).push(dt * 1000); if ((D.t += dt) < 3) return;
  const a = D.dts.slice().sort((x, y) => x - y), mean = a.reduce((s, x) => s + x, 0) / a.length, p10 = a[Math.floor(a.length * 0.1)], was = D.pr;
  D.base = CAPPED ? 33.4 : Math.min(D.base || 16.9, Math.max(6, p10)); const base = D.base, late = a.filter((x) => x > base * 1.5).length / a.length;
  const slow = CAPPED ? mean > 36 : mean > base * 1.3 || late > 0.25, held = mean < base * 1.08 && late < 0.05; 
  // OUT OF BREATH (2026-12-24, owner's iPhone at 17 fps, charging): sharpness could never go under 1.5, so a hot phone had no way to recover. Under ~26 fps for 6 s: one trial at 1.2, kept only if it pays
  // (the rule below); after 2 calm minutes the full sharpness comes back. Never saved as this phone's level.
  if (D.tired && !slow && (D.tired += 3) > 120) { D.tired = 0; D.back = null; D.pr = Math.min(D.cap, 1.5); D.skip = 0.6; D.dts = []; D.t = 0; BB.note('sharpness ' + D.pr); resize(); renderer.render(scene, camera); return; }
  D.gasp = mean > 38 ? (D.gasp || 0) + 1 : 0; if (D.gasp >= 2 && !D.back && !D.tired && D.pr >= 1.5 && !(D.tries > 2) && !Q.get('pr')) { D.back = { pr: D.pr, mean, dir: -1 }; D.pr = 1.2; D.tired = 1; D.tries = (D.tries || 0) + 1; D.gasp = 0; D.skip = 0.6; D.dts = []; D.t = 0; BB.note('sharpness 1.2'); resize(); renderer.render(scene, camera); return; }
  if (CAPPED && !slow) { D.back = null; D.dts = []; D.t = 0; return; }
  // SHAPES BEFORE SHARPNESS (2026-12-22): a phone that runs slow first draws small pieces with fewer triangles (src/phlod.js, error 1 -> 1.5 -> 2 screen pixels, no re-sized buffer), then lowers the sharpness
  // v48 (owner: "on mobile now the screen flickers often I guess when pixel count change"): every change re-sizes the drawing buffer. Now the
  // tuning SETTLES: after the first trial that does not pay, at the ceiling holding the display rate, or after 6 changes it stops, and the
  // phone keeps that level (localStorage 'reefPR2', next visit starts there settled). Settled, it only steps DOWN, and only after 3 slow
  // windows in a row (~9 s), e.g. a phone that heats up. And a change is drawn at once (no blank frame in between).
  // BLURRY FOR NOTHING (owner 2026-12-22: "30-40 and looks blurry"): the settled rule stepped down without asking if it paid, so a phone slowed by anything but pixels slid to the floor
  // and saved it. Every step down is now a trial (D.back): not 12 % faster = back up, and never below again.
  if (D.done && !D.back) {
    D.slowN = slow && D.pr - 0.25 >= D.min - 1e-6 ? D.slowN + 1 : 0;
    if (D.slowN >= 3) { D.back = { pr: D.pr, mean, dir: -1 }; D.pr -= 0.25; D.slowN = 0; }
  } else if (D.back) {   // the window after a trial step
    if (D.back.dir < 0 && mean > D.back.mean * 0.88) { D.pr = D.back.pr; D.min = Math.max(D.min, D.back.pr); D.tired = 0; }   // down did not pay: back up, never below again
    else if (D.back.dir > 0 && mean > D.back.mean * 1.08) { D.pr = D.back.pr; D.cap = D.back.pr; }   // up cost frames: back down, never above again
    if (D.pr === was && D.back.dir < 0 && D.back.pr - D.pr > 0.3) D.cap = D.back.pr - 0.25;   // a big step down that paid: the level between may still be tried
    else if (D.pr !== was || D.back.dir < 0) D.done = true;   // reverted, or a step down that paid: settled. A free step up may climb on
    D.back = null; D.calm = 0;
  } else if (slow && D.pr - 0.25 >= D.min - 1e-6) { D.back = { pr: D.pr, mean, dir: -1 }; D.pr = D.pr > 1.5 ? 1.5 : Math.max(D.min, D.pr - 0.5); }
  else if (held && D.pr + 0.25 <= D.cap + 1e-6) { D.back = { pr: D.pr, mean, dir: 1 }; D.pr += 0.25; }   // kept only if the frames stay as fast
  else if (!slow && (D.calm = (D.calm || 0) + 1) >= 2 && D.pr + 0.25 <= D.cap + 1e-6) { D.back = { pr: D.pr, mean, dir: 1 }; D.pr += 0.25; }   // steady but below the display rate (e.g. a 30 fps cap): more pixels may be free - try one step, keep it only if frames stay as fast
  D.log.push([+time.toFixed(1), +mean.toFixed(1), +base.toFixed(1), +late.toFixed(2), D.pr]); if (D.log.length > 40) D.log.shift();
  if (!D.done && !D.back && held && D.pr + 0.25 > D.cap + 1e-6) D.done = true;   // at the ceiling and holding: nothing left to try
  if (D.pr !== was && ++D.changes >= 6) D.done = true;
  D.dts = []; D.t = 0;
  if (D.pr !== was) { BB.note('sharpness ' + D.pr); D.skip = 0.6; resize(); renderer.render(scene, camera); }   // redraw at once: the re-sized buffer is never shown blank
  if (D.done && (!D.saved || D.pr !== was)) { D.saved = true; try { localStorage.setItem('reefPR6', String(Math.max(D.pr, D.min))); } catch (e) {} }
}
// (v268: a safety net that drew fewer pixels when the computer fell behind was tried and taken out: a canvas smaller than its window made frames slower, 21 -> 53 ms)
function resize() {
  const w = innerWidth, h = innerHeight, pr = DYN ? DYN.pr : Math.min(devicePixelRatio || 1, quality === 'high' ? (MASS && PHONE ? 1.25 : 1.5) : 1);   // phones: DYN (below); was a fixed 1.25 (a 3x iPhone at 1.5 drew 2.25x the pixels of 1)
  // ONE rebuild of the drawing surface, and none when nothing changed (three's setPixelRatio + setSize are two)
  if (canvas.width !== Math.floor(w * pr) || canvas.height !== Math.floor(h * pr)) { if (renderer.getPixelRatio() !== pr) renderer.setDrawingBufferSize(w, h, pr); else renderer.setSize(w, h, false); }
  camera.aspect = w / h; camera.updateProjectionMatrix();
  motes.material.uniforms.uPx.value = h * pr / 900;
}
// ROTATING (owner 2026-12-22: "still reloads at odd times, sometimes when flipping from horizontal to viertical"): iOS sends several in-between sizes in one turn and each rebuilt the
// surface twice (8 rebuilds, tools/heldmem.mjs), old ones still in use, on a page near its memory limit. Phones now wait until the size has held still for 0.3 s; until then only the shape of the view follows.
let turnT = 0; addEventListener('resize', () => { if (!PHONE) return resize(); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); clearTimeout(turnT); turnT = setTimeout(() => { BB.note('turned'); resize(); }, 300); }); resize();
// PHONE FREEZE (owner 2026-11-18: "Freezes iphone after 5 seconds"): after 5 s the slow-frame watch switched to 'low', and turning
// the sun's shadow off makes three.js rebuild EVERY shader program at once; on an iPhone that stalls the page or loses the WebGL
// context (= frozen). Now phones start without shadows before the first shader is built, and the automatic switch only lowers the
// pixel ratio ('light': no shadow toggle, no rebuild). The Detail button (old pages) still switches both.
function setQuality(q, light) {
  quality = q; if (!light) { sun.castShadow = MASS ? STATIC_SUN : q === 'high'; world.farDist = q === 'high' ? 22 : 7; world.sig = ''; } resize();
  document.getElementById('detail').textContent = 'Detail: ' + q;
}
document.getElementById('detail').onclick = () => { autoQ = false; setQuality(quality === 'high' ? 'low' : 'high'); };

// ---------- camera ----------
const cam = { mode: 'drift', yaw: 0, pitch: 0, lookYaw: 0, lookPitch: 0, vel: new THREE.Vector3(), speed: 2.2, way: null, side: 1, target: null, orbitYaw: 0.6, orbitPitch: 0.12, dist: 1.2, lastFish: new THREE.Vector3() };
const keys = new Set(), dir = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
const HINTS = {
  drift: 'Drifting over the reef. Drag to look around · click a fish to follow it · press 2 or W A S D to explore freely',
  free: 'Drag to look · W A S D swim where you look · Space / E up, Q / C down · Shift faster · right-drag circles a spot · wheel forward / back · double-click: swim to a spot',
  follow: 'Following. Drag to circle the fish · scroll to move closer · click another fish · press 1 to drift again',
  tank: 'Tap a fish to startle it · drag to look around · pinch or scroll to zoom',
};
if (TANK) {
  document.title = 'Reef Tank';
  document.getElementById('bar').innerHTML = '<b>Reef Tank</b><button data-mode="follow">Follow a fish</button><button data-mode="tank" class="on">Whole tank</button><button id="detail">Detail: high</button>';
  document.querySelector('#load h1').textContent = 'Reef Tank';
}
if (TANK && MASS && !SOLO && !CORAL) import('./awake.js');   // phones: keep the screen on, as in Water Worlds (src/awake.js)
if (TANK && MASS) {   // mass.html = THE REEF ROOM (ROOM.md, world.js ROOM_*): one bommie reef; circle it close, swim round it, follow a fish
  document.title = 'Reef Room';
  // owner 2026-11-17: "too many buttons on top and they don't do anything. give me a circling camera option, follow a fish option,
  // and auto jump shift from fish to fish option, along with explore ... include a view fps toggle"
  if (window.REEF2 && !Q.has('oldbar')) cleanBar(); else document.getElementById('bar').innerHTML = '<b>Reef Room</b><button data-mode="doc" class="on">Relax</button><label id="spdw" style="display:none;align-items:center;gap:5px;font-size:12px;opacity:.9" title="Relax camera speed">Speed <input id="spd" type="range" min="0.1" max="1.5" step="0.05" style="width:80px;accent-color:#bfe0ff"></label><button data-mode="follow">Follow a fish</button><button id="viewb" style="display:none">Side view</button><button data-mode="free">Explore</button><label id="rlw" style="display:flex;align-items:center;gap:5px;font-size:12px;opacity:.9" title="Brightness of the moving light on the reef (not the floor)">Reef light <input id="rl" type="range" min="0" max="3" step="0.05" style="width:80px;accent-color:#bfe0ff"></label><button id="fpsb">FPS</button><button id="detail" style="display:none">Detail: high</button>';
  { const bar = document.getElementById('bar'); if (!bar.classList.contains('clean')) { bar.style.flexWrap = 'wrap'; bar.style.right = '14px'; bar.style.rowGap = '6px'; } initSound(bar, () => U.uNight.value); }   // narrow phones: the buttons + speed dial wrap instead of running off the screen
  document.querySelector('#load h1').textContent = 'Reef Room';
  HINTS.tank = 'Drag to circle the reef · scroll or pinch to move closer · left alone it drifts round by itself · tap a fish to startle it';
  HINTS.doc = 'Relax: the camera drifts round the reef by itself, stopping to look at whatever is interesting · tap a fish to follow it · drag to take over';
  HINTS.follow = 'Following a fish · Side view / Fish view to switch · drag to swing round it · scroll or pinch to move closer · tap another fish';
  U.uFogK.value = Number(Q.get('fog') || 0.078);   // v249: 0.055 -> 0.078, the far rocks sit back in the blue (was: everything equally near = cut-outs)
    // room: the far side of the room (up to ~26 m away) goes into the blue; the reef (3-9 m) stays clear
}
const DRIFT = Q.get('drift') !== '0';
const CURT = Q.get('curtain') === '0' ? null : (Q.get('curtain') || '1.5,3').split(',').map(Number);   // BEAUTY.md round 8 move 3: ?curtain=<start x reef radius beyond the centre>,<fade m>; 0 off   // room drift camera (BEAUTY.md round 5)
const OPITCH = +(Q.get('opitch') ?? 0.03);   // BEAUTY round 19: the circle camera's mean height angle over the reef centre (rad), 0.08 -> 0.03: lower, less sand foreground; ?opitch=
if (MASS) cam.orbitPitch = OPITCH + 0.04;
const CAM_R = MASS ? +(Q.get('camr') || ROOM_SAND - 0.5) : 99;   // 2026-11-19 smaller room (owner: "it starts off beyond the tank's edge"): the camera stays inside the sand's edge (sand gone into the blue 5.5 -> 7 m)
const MZ = TANK && MASS ? [MASS_R * 0.5, ROOM_IN - 0.5] : [0.25, 12];   // orbit radius limits (room: from close to the coral to the edge of the room)
function setMode(m, keep) { cam.slid = false;
  if (doc && cam.mode !== m && (cam.mode === 'doc' || cam.mode === 'follow') && m !== 'follow' && m !== 'doc') doc.end();
  if (m === 'doc' && doc) { lensNear(camera, false); if (cam.target) { cam.target.followed = false; cam.target = null; } cam.tour = false; cam.mode = 'doc'; doc.begin('doc'); cam.zoom = 1;
    document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === 'doc')); document.getElementById('hint').textContent = HINTS.doc; document.getElementById('card').style.display = 'none'; viewBtn(false); spdShow(true); return; }
  spdShow(false);
  if (m === 'tank') idle = Math.max(idle, 2.5);   // tapping Circle starts the drift at once
  cam.tour = m === 'tour'; if (cam.tour) { m = 'follow'; cam.tourT = time; }
  if (m === 'follow' && !keep) { const nt = pickNextKind() || fish.all[(Math.random() * fish.all.length) | 0]; if (cam.target && cam.target !== nt) cam.target.followed = false; cam.target = nt; startFollow(); }   // the button: another kind each press
  if (m !== 'follow' && cam.target) { cam.target.followed = false; cam.target = null; }
  if (m === 'drift' && TANK) m = 'tank';
  if (m === 'drift') { cam.way = null; cam.lookYaw = cam.lookPitch = 0; }
  if (m === 'free' && cam.mode !== 'free') flyInit();
  lensNear(camera, m === 'free');
  cam.mode = m;
  const shown = cam.tour ? 'tour' : m;
  document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === shown));
  document.getElementById('hint').textContent = HINTS[shown];
  document.getElementById('card').style.display = m === 'follow' ? 'block' : 'none';
  viewBtn(m === 'follow' && !!doc);
}
function spdShow(on) { const w = document.getElementById('spdw'); if (w) w.style.display = on ? 'flex' : 'none'; }   // the documentary speed dial shows only in that mode
function viewBtn(on) { const b = document.getElementById('viewb'); if (!b) return; b.style.display = on ? '' : 'none'; if (doc) b.textContent = doc.view === 'fish' ? 'Fish view' : 'Side view'; }
// ---------- tank: taps ----------   (feeding taken out 2026-12-24, owner: "Get rid of the feeding food gimmick")
function tapPoint(e) {    // a point in the water under the finger, about as far as the tank centre
  tmp.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
  const d = cam.centre ? Math.max(1.5, camera.position.distanceTo(cam.centre) * 0.85 - (MASS ? MASS_R * 0.6 : 0)) : 3;
  const p = camera.position.clone().addScaledVector(tmp, d); p.y = Math.max(p.y, floorY(p.x, p.z) + 0.5); return p;
}
const pinch = new Map();
// PICKING A FISH (owner 2026-11-24: "follow a fish only works for the two tangs"): the Follow button and the click pick (fish.pick) scored
// nearness to the middle of the view PLUS a bonus for big fish, so the tangs and angels always won; a tap had to land within half a body length.
// Now: a tap / click takes the fish nearest the finger on screen (within its drawn size or 34 px, whichever is bigger); the Follow button takes
// the fish nearest the middle of the screen of a kind not followed lately, so pressing it again goes on to another kind.
const FOLLOWED = [];
function pickAt(cx, cy) {
  let best = null, bs = 0; const k = innerHeight / 2 / Math.tan(camera.fov * Math.PI / 360);
  for (const q of BIGS ? [...fish.all, ...BIGS.all] : fish.all) { if (!q.home || q.pos.y < -20) continue; tmp2.copy(q.pos).project(camera); if (tmp2.z > 1 || tmp2.z < -1) continue;
    const sx = (tmp2.x + 1) / 2 * innerWidth, sy = (1 - tmp2.y) / 2 * innerHeight, d = camera.position.distanceTo(q.pos), rad = Math.max(34, q.size * 0.6 * k / Math.max(0.2, d));
    const m = Math.hypot(sx - cx, sy - cy) / rad; if (m < 1 && (!best || m < bs)) { best = q; bs = m; } }
  return best;
}
// the name under the mouse (src/hovername.js): only a fish the eye can see, and the mouse must be on its body, not near it
if (TANK) import('./hovername.js').then(({ hoverName }) => { window.HOVER = hoverName(canvas, (cx, cy) => { if (!fish || !fish.all) return null; let best = null, bs = 1e9; const k = innerHeight / 2 / Math.tan(camera.fov * Math.PI / 360);
  for (const q of BIGS ? [...fish.all, ...BIGS.all] : fish.all) { if (!q.home || q.pos.y < -20) continue; tmp2.copy(q.pos).project(camera); if (tmp2.z > 1 || tmp2.z < -1) continue; const d = camera.position.distanceTo(q.pos), r = Math.max(14, q.size * 0.5 * k / Math.max(0.2, d)); if (Math.hypot((tmp2.x + 1) / 2 * innerWidth - cx, (1 - tmp2.y) / 2 * innerHeight - cy) < r && d < bs && !(doc && doc.sees && !doc.sees(camera.position, q.pos, 0.06))) { best = q; bs = d; } }
  return best && { key: best, name: best.sp.name, latin: best.sp.latin }; }); }).catch((e) => console.warn('hover', e));
function pickNextKind() {
  const cur = cam.target ? cam.target.sp.id : null; let best = null, bs = -1e9;
  for (const q of fish.all) { if (!q.home || q.pos.y < -20 || q.sp.id === cur) continue; tmp2.copy(q.pos).project(camera); const on = tmp2.z < 1 && Math.abs(tmp2.x) < 0.95 && Math.abs(tmp2.y) < 0.95;
    const ri = FOLLOWED.indexOf(q.sp.id), sc = (on ? 4 - Math.hypot(tmp2.x, tmp2.y) * 2 : 0) - camera.position.distanceTo(q.pos) * 0.3 - (ri >= 0 ? 6 - ri * 0.5 : 0);
    if (sc > bs) { bs = sc; best = q; } }
  return best;
}
function startFollow() {
  const f = cam.target; if (!f) return; f.followed = true; { const i = FOLLOWED.indexOf(f.sp.id); if (i >= 0) FOLLOWED.splice(i, 1); FOLLOWED.unshift(f.sp.id); if (FOLLOWED.length > 8) FOLLOWED.pop(); } if (doc) { cam.zoom = 1; doc.begin('follow', f); }
  cam.dist = Math.max(0.5, f.size * 3.4); cam.lastFish.copy(f.pos);
  tmp.subVectors(camera.position, f.pos); cam.orbitYaw = Math.atan2(tmp.x, tmp.z); cam.orbitPitch = 0.1;
  const c = document.getElementById('card'); c.children[0].textContent = f.sp.name; c.children[1].textContent = f.sp.latin;
}
document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => { setMode(b.dataset.mode); b.blur(); }));
// ---------- "Corals" button: fly to the nearest photo coral of each kind in turn, with its name ----------
const CORALS = [['helmet', 'Bullmouth helmet', 'Cypraecassis rufa (scan: USNM 1127926)', 3, 20], ['cupc', 'Ruffled cup coral', 'Turbinaria reniformis type (scan: Leptoseris cucullata USNM 83788)', 2.6, 0.35], ['seastar', 'Orange sea star', 'Linckia laevigata (scan: USNM E15868)', 0.8, 0.6], ['elk', 'Elkhorn coral', 'Acropora palmata', 2.0, 0.2], ['bubble', 'Bubble coral', 'Plerogyra sinuosa', 4.2, 0.55], ['wbush', 'Cauliflower coral', 'Pocillopora damicornis', 2.2, 0.2], ['lbrain', 'Lobed brain coral', 'Lobophyllia (scan: Mussa cactus)', 2.2, 0.3], ['gbrain', 'Grooved brain coral', 'Diploria labyrinthiformis (Gemini views of a CC BY photo)', 2.2, 0.3], ['obrain', 'Open brain coral', 'Trachyphyllia geoffroyi (Gemini views of a CC BY photo)', 2.2, 0.3], ['acup', 'Acan brain coral', 'Micromussa lordhowensis (Gemini views of a CC BY photo)', 2.2, 0.3], ['favia', 'Green brain coral', 'Dipsastraea (Favia) favus', 2.2, 0.3], ['fan', 'Sea fan', 'Annella mollis (real photo)', 3.0, 0.15], ['staghorn', 'Staghorn coral', 'Acropora cervicornis', 3.0, 0.25], ['maze', 'Maze brain coral', 'Goniastrea favulus (scan: USNM 91274)', 1.6, 0.25], ['tablec', 'Table coral', 'Acropora hyacinthus (scan: Acropora diomedeae holotype)', 3.2, 0.4], ['fungia', 'Mushroom coral', 'Fungia fungites (scan: Fungia papillosa USNM 372)', 1.2, 0.45], ['finger', 'Finger coral', 'Porites compressa (scan: USNM 20929)', 3.0, 0.2], ['carpet', 'Green carpet anemone', 'Stichodactyla haddoni', 5.5, 0.75]];
let coralTurn = 0;
if (ONLY_OK) for (let i = CORALS.length - 1; i >= 0; i--) if (!APPROVED.includes(CORALS[i][0])) CORALS.splice(i, 1);   // test tank: approved corals only
// Corals button view. Owner 2026-11-12: "it says sea fan but not a sea fan in sight" -> the view looked from one fixed side
// (a flat fan seen edge-on vanishes), nothing checked for corals in front, and it searched only the copies drawn at the OLD
// camera spot. Now, for ANY kind, from the reef's full placement list (tiles round the camera): candidates nearest first; a
// FLAT kind is seen along its face normal (either face), others from 8 directions round it; the first view whose line to the
// colony's middle misses every other placed copy of everything (bounding sphere x scale x 0.7) wins; else the view with fewest.
const FLAT = new Set(['fan']);
function placedNear(p) {   // every placed copy within one tile: { key, e (matrix elements), r (blocking radius) }
  const out = [], cx = Math.floor(p.x / CS), cz = Math.floor(p.z / CS);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const t = tileAt(cx + i, cz + j);
    for (const key in t.inst) {
      const a = t.inst[key], im = world.meshes[key] || world.meshes[key + 'c'] || world.meshes[key.replace(/x$/, '')];
      let R = 0.6; if (im && im.geometry && im.geometry.attributes.position) { if (!im.geometry.boundingSphere) im.geometry.computeBoundingSphere(); R = im.geometry.boundingSphere.radius; }
      const rock = /^(rock|stone)/.test(key);   // rocks: centre = their position, full size (largest axis); corals: middle, 0.7 of the sphere
      for (let n = 0; n < a.n; n++) { const e = Array.from(a.m.subarray(n * 16, n * 16 + 16)); out.push({ key, e, rock, r: R * (rock ? Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])) : Math.hypot(e[0], e[1], e[2]) * 0.7) }); }
    }
  }
  return out;
}
function clearView(from, to, all, self) {
  const v = new THREE.Vector3(), d = new THREE.Vector3().subVectors(to, from), L = d.length(); d.divideScalar(L); let n = 0;
  for (const o of all) {
    if (o === self) continue;
    const e = o.e, k = o.rock ? 0 : 0.4; v.set(e[12] + e[4] * k, e[13] + e[5] * k, e[14] + e[6] * k).sub(from);   // middle of the copy (base + 0.4 x its up)
    const t = Math.max(0, Math.min(L, v.dot(d))); if (v.addScaledVector(d, -t).lengthSq() < o.r * o.r) n++;
  }
  return n;   // how many placed copies stand in the line of sight (0 = clear)
}
function showCoral() {
  const [type, name, latin, dist, el] = CORALS[coralTurn++ % CORALS.length];
  const p = camera.position, all = placedNear(p), re = new RegExp('^' + type + '[0-9]*x?$'), cands = [];
  for (const o of all) if (re.test(o.key)) {   // nearest first; colonies on top of their rock first (open view)
    const e = o.e, d = Math.hypot(e[12] - p.x, e[14] - p.z), up = e[5] / Math.hypot(e[4], e[5], e[6]);
    if (d > 0.5) cands.push({ score: d + (up > 0.8 ? 0 : 30), o });
  }
  if (!cands.length) return;
  cands.sort((a, b) => a.score - b.score);
  let pick = null; const P = new THREE.Vector3(), M = new THREE.Vector3();
  look: for (const { o } of cands.slice(0, 24)) {
    const b = o.e, s = Math.hypot(b[4], b[5], b[6]), ux = b[4] / s, uy = b[5] / s, uz = b[6] / s, hl = Math.hypot(ux, uz);
    M.set(b[12] + ux * s * 0.4, b[13] + uy * s * 0.4, b[14] + uz * s * 0.4); const d = dist * s, dirs = [];
    if (FLAT.has(type)) { const zx = b[8], zz = b[10], zl = Math.hypot(zx, zz) || 1; dirs.push([zx / zl, zz / zl], [-zx / zl, -zz / zl]); }
    else { const a0 = Math.atan2(hl > 0.05 ? uz / hl : 0.77, hl > 0.05 ? ux / hl : 0.64); for (let q = 0; q < 8; q++) dirs.push([Math.cos(a0 + q * Math.PI / 4), Math.sin(a0 + q * Math.PI / 4)]); }
    for (const [ox, oz] of dirs) {
      P.set(M.x + ox * d * Math.cos(el), M.y + d * Math.sin(el), M.z + oz * d * Math.cos(el));
      const view = { P: P.clone(), M: M.clone(), n: clearView(P, M, all, o) };
      if (!pick || view.n < pick.n) pick = view;   // no clear view anywhere: the one with fewest things in the way
      if (!view.n) break look;
    }
  }
  const mx = pick.M.x, my = pick.M.y, mz = pick.M.z;
  window.lastCoralView = { n: pick.n, P: pick.P.toArray().map((v) => +v.toFixed(2)), M: pick.M.toArray().map((v) => +v.toFixed(2)), cands: cands.length };
  setMode('free');
  p.copy(pick.P);
  const dx = mx - p.x, dy = my - p.y, dz = mz - p.z;
  cam.yaw = cam.viewYaw = Math.atan2(-dx, -dz); cam.pitch = Math.asin(dy / Math.hypot(dx, dy, dz)); cam.vel.set(0, 0, 0);
  const c = document.getElementById('card'); c.children[0].textContent = name; c.children[1].textContent = latin; c.style.display = 'block';
  document.getElementById('hint').textContent = 'Tap Corals again for the next coral · drag to look around · ' + (TANK ? 'Whole tank' : 'Drift') + ' to carry on';
}
if (!MASS) { const b = document.createElement('button'), bar = document.getElementById('bar'); b.id = 'corals'; b.textContent = 'Corals'; b.onclick = showCoral; bar.insertBefore(b, document.getElementById('detail'));
  bar.style.flexWrap = 'wrap'; bar.style.right = '14px'; }   // one more button: let the bar wrap on a phone

// EXPLORE = GAME FREE-FLY CAMERA (owner 2026-11-25: "still terrible ... research how a videogame camera acts and do it - i want to feel
// like a fish that can swim anywhere as well as observe from any angle"). Replaces the v94-v150 orbit-round-a-pivot (old code:
// src/main.js.bak-flycam). The convention of game spectator / noclip cameras and editor fly cameras (Unreal / Unity scene view):
//  - LOOK in place: drag (mouse or one finger) turns the head, drag right = turn right, drag up = look up, to straight up / down.
//  - SWIM where you look: W/S (stick up/down) along the view (look up + W = rise, like a fish), A/D sideways, Space/E/PageUp up,
//    Q/C/PageDown down, Shift x3. Speed eases in (~0.2 s) and glides out (~0.6 s) like water; nothing else moves the camera.
//  - OBSERVE: right/middle/Shift-drag (two fingers on a phone) circles the spot under the pointer; wheel = swim forward/back (while
//    circling: closer/farther); pinch = closer/farther; double-click / double-tap = glide up to that spot facing it.
//  - The only limits: 5 cm over the sand, under the surface, 10 m from the centre, and ROCK (since 2026-12-31, a 4 cm ball sliding along it, src/solid.js). Corals are swum through.
const ORB_FAR = 3.2;   // m: the farthest spot two fingers (or a right-drag) circle
const fly = { yaw: 0, pitch: 0, ty: 0, tp: 0, vel: new THREE.Vector3(), push: 0, orb: null, go: null }, FLY_R = MASS ? 10 : 60, FLY_P = 1.55, ray = new THREE.Raycaster(), RIGHT = new THREE.Vector3(), WANT = new THREE.Vector3();
function hitAt(cx, cy) {   // the rock or the sand under a screen point (null = open water)
  ray.setFromCamera({ x: (cx / innerWidth) * 2 - 1, y: -(cy / innerHeight) * 2 + 1 }, camera); let best = null;
  if (SOLID && SOLID.ray) { const d = SOLID.ray(ray.ray.origin, ray.ray.direction, 14); if (d < 14) best = ray.ray.at(d, new THREE.Vector3()); }   // any rock, not only the main one
  else if (world.bommie) { const h = ray.intersectObject(world.bommie, false)[0]; if (h) best = h.point.clone(); }
  const o = ray.ray.origin, d = ray.ray.direction, far = best ? o.distanceTo(best) : 30;
  for (let t = 0.2; t < far; t += 0.08) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < sandY(x, z)) { best = new THREE.Vector3(x, sandY(x, z), z); break; } }
  return best;
}
// SOLID ROCKS (owner 2026-12-31): the rocks stop the hand-steered camera, corals do not (src/solid.js). fly.ghost = off for now: a test tool put the camera somewhere, or it began inside a rock (it may swim out first)
let SOLID = null; const FROM = new THREE.Vector3(), flyFloor = (x, z) => sandY(x, z) + 0.05;
async function solidRocks() { if (SOLID || !MASS || Q.get('solid') === '0') return; SOLID = {}; for (let i = 0; i < 100 && !(window.LODC || Q.get('phlod') === '0'); i++) await new Promise((r) => setTimeout(r, 100)); if (window.LODC && LODC.vdone) await LODC.vdone; /* the corner order is final */ const L = []; scene.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && /^(bommie|tower|terrace|chunkA|chunkB|shelf)$/.test(o.name)) L.push(o); }); const K = await buildSolids(L); fly.ghost = fly.ghost || K.inside(camera.position); SOLID = window.SOLID = K; }
function flyInit() { fly.ghost = false; if (SOLID && SOLID.move) fly.ghost = SOLID.inside(camera.position); else solidRocks().catch((e) => console.warn('solid rocks', e)); const r = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ'); fly.yaw = fly.ty = r.y; fly.pitch = fly.tp = Math.max(-FLY_P, Math.min(FLY_P, r.x)); fly.vel.set(0, 0, 0); fly.push = 0; fly.orb = fly.go = null; }
function flyLook(dx, dy, k) { fly.ty -= dx * k; fly.tp = Math.max(-FLY_P, Math.min(FLY_P, fly.tp - dy * k)); fly.go = null; }   // also circles when fly.orb is set (position follows the view)
function flyOrbit(cx, cy) {   // circle the spot under the pointer from where the camera is, keeping its own view (no snap to face the spot)
  camera.getWorldDirection(dir); let h = hitAt(cx, cy) || camera.position.clone().addScaledVector(dir, 3); tmp.subVectors(h, camera.position); if (tmp.length() > ORB_FAR) h = camera.position.clone().addScaledVector(tmp.normalize(), ORB_FAR); tmp.subVectors(camera.position, h); const d = Math.max(0.3, tmp.length());
  fly.orb = { pt: h, d, dT: d, az: Math.atan2(tmp.x, tmp.z), el: Math.asin(Math.max(-1, Math.min(1, tmp.y / d))), y0: fly.yaw, p0: fly.pitch }; fly.ty = fly.yaw; fly.tp = fly.pitch; fly.go = null; }
function flyGoto(cx, cy) { const h = hitAt(cx, cy); if (!h) return; tmp.subVectors(camera.position, h); const d = Math.min(1.0, tmp.length()); tmp.normalize();
  const pos = h.clone().addScaledVector(tmp, d); pos.y = Math.max(pos.y, sandY(pos.x, pos.z) + 0.1); tmp.subVectors(h, pos).normalize();
  fly.go = { t: 0, T: Math.max(1.1, 1.875 * camera.position.distanceTo(pos) / 2.4), p0: camera.position.clone(), y0: fly.yaw, q0: fly.pitch, pos, yaw: Math.atan2(-tmp.x, -tmp.z), pitch: Math.asin(Math.max(-1, Math.min(1, tmp.y))) }; fly.orb = null; fly.vel.set(0, 0, 0); }
function pinchBy(k) {   // closer / farther to the circled spot; nearer than half a metre the spot itself moves on, so a pinch never stops dead (2026-12-24)
  const o = fly.orb; if (!o) return; const w = o.dT * Math.max(0.85, Math.min(1.18, k)); o.dT = Math.max(0.5, Math.min(7, w));
  if (w < 0.5) { tmp.subVectors(o.pt, camera.position); const l = tmp.length(); if (l > 1e-3) o.pt.addScaledVector(tmp, (0.5 - w + 0.004) / l); } }
let lastTap = { t: 0, x: 0, y: 0 };
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('dblclick', (e) => { if (cam.mode === 'free') flyGoto(e.clientX, e.clientY); });
let drag = null, moved = 0, tapAsked = false;
// FINGERS (rewritten 2026-12-24, owner on the phone: 'the camera gets stuck and goes wild'). Each finger keeps its own last place. One finger looks; the first two circle and pinch; a third does nothing;
// when one of two lifts, the other goes straight on looking. A finger whose lift the phone never told us about is dropped at the next touch. Check: tools/fingers.mjs
const drop = (id) => { if (!pinch.delete(id)) return; if (pinch.size === 1) { fly.orb = null; fly.ty = fly.yaw; fly.tp = fly.pitch; const [r] = [...pinch.values()]; drag = { x: r[0], y: r[1], pan: false }; moved = 99; } else if (!pinch.size) { drag = null; if (cam.mode === 'free') fly.orb = null; } else if (cam.mode === 'free') { const [a, b] = [...pinch.values()]; flyOrbit((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } };
const dropAll = () => { for (const id of [...pinch.keys()]) pinch.delete(id); drag = null; fly.orb = null; };
canvas.addEventListener('pointerdown', (e) => {
  { const n = document.getElementById('wwnote'); tapAsked = !!n && /^Tap the/.test(n.textContent); } if (e.isPrimary) pinch.clear();   // the first finger on the glass: any other we still hold is a ghost
  pinch.set(e.pointerId, [e.clientX, e.clientY]); if (pinch.size === 1) { drag = { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.button === 1 || e.shiftKey || e.ctrlKey }; moved = 0; } else moved = 99; try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  if (cam.mode === 'free') { fly.go = null; if (pinch.size === 2) { const [a, b] = [...pinch.values()]; flyOrbit((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } else if (pinch.size === 1) { if (drag.pan) flyOrbit(e.clientX, e.clientY); else fly.orb = null; } } });   // explore: right-drag / two fingers circle the spot under them; a plain drag looks round in place
canvas.addEventListener('pointercancel', (e) => drop(e.pointerId)); canvas.addEventListener('lostpointercapture', (e) => drop(e.pointerId));
for (const t of ['touchstart', 'touchend', 'touchcancel']) canvas.addEventListener(t, (e) => { const n = e.targetTouches.length; while (pinch.size > n) drop(pinch.keys().next().value); }, { passive: true });   // never more fingers held than are on the glass (pointerup runs first, so a tap is already handled)
addEventListener('blur', dropAll); document.addEventListener('visibilitychange', dropAll);
canvas.addEventListener('pointermove', (e) => {
  const was = pinch.get(e.pointerId); if (!was) return; let dx = e.clientX - was[0], dy = e.clientY - was[1]; if (Math.hypot(dx, dy) > 160) { pinch.set(e.pointerId, [e.clientX, e.clientY]); return; }   // the phone swapped two fingers: start again from here
  if (pinch.size >= 2) {       // two fingers: zoom
    const ids = [...pinch.keys()].slice(0, 2); if (!ids.includes(e.pointerId)) { pinch.set(e.pointerId, [e.clientX, e.clientY]); return; }
    const [a, b] = ids.map((i) => pinch.get(i)), d0 = Math.max(50, Math.hypot(a[0] - b[0], a[1] - b[1]));
    pinch.set(e.pointerId, [e.clientX, e.clientY]); const [c, d] = ids.map((i) => pinch.get(i)), d1 = Math.max(50, Math.hypot(c[0] - d[0], c[1] - d[1])); moved = 99;
    if (cam.mode === 'doc') { setMode('free'); cam.slid = true; flyOrbit((c[0] + d[0]) / 2, (c[1] + d[1]) / 2); }   // two fingers in Relax: hand over too
    if (cam.mode === 'free') { if (!fly.orb) flyOrbit((c[0] + d[0]) / 2, (c[1] + d[1]) / 2); pinchBy(d0 / d1); flyLook(dx / 2, dy / 2, 0.006); return; }   // two fingers: pinch = closer / farther to the spot, move together = circle it
    if (doc && cam.mode === 'follow') { cam.zoom = Math.max(0.4, Math.min(3, (cam.zoom || 1) * d0 / d1)); return; }
    cam.dist = cam.mode === 'tank' ? Math.max(MZ[0], Math.min(MZ[1], cam.dist * d0 / d1)) : Math.max(0.6, Math.min(12, cam.dist * d0 / d1)); cam.home = cam.dist;
    return;
  }
  pinch.set(e.pointerId, [e.clientX, e.clientY]); if (!drag) return; moved += Math.abs(dx) + Math.abs(dy);
  const k = 0.0032;
  if (cam.mode === 'doc' && moved > (e.pointerType === 'mouse' ? 14 : 45)) { setMode('free'); cam.slid = true; return; }   // a real drag in Documentary hands the camera over (it kept pulling back to its own shot)
  if (cam.mode === 'free') { flyLook(dx, dy, e.pointerType === 'mouse' ? 0.0045 : 0.006); return; }   // look round in place (or circle the spot on a right-drag)
  if (doc && (cam.mode === 'doc' || cam.mode === 'follow')) cam.dragYaw = (cam.dragYaw || 0) - dx * k * 1.4;
  else if (cam.mode === 'follow' || cam.mode === 'tank') { cam.orbitYaw -= dx * k * 1.4; cam.orbitPitch = Math.max(-1.2, Math.min(1.3, cam.orbitPitch + dy * k * 1.4)); }
  else if (cam.mode === 'drift') { cam.lookYaw -= dx * k; cam.lookPitch = Math.max(-1.2, Math.min(1.2, cam.lookPitch - dy * k)); }
  else { cam.yaw -= dx * k; cam.pitch = Math.max(-1.45, Math.min(1.45, cam.pitch - dy * k)); }
});
canvas.addEventListener('pointerup', (e) => {
  if (pinch.size > 1) { drop(e.pointerId); return; } pinch.delete(e.pointerId);
  if (drag && moved < 8 && e.button === 0 && (SNAILS || CLAMS)) { const s = poke(e, camera, { snails: SNAILS, clams: CLAMS, fish: pickAt(e.clientX, e.clientY), clear: doc && doc.sees ? (p, q, r) => doc.sees(p, q, r) : null }); if (s) { s.scare(); if (cam.mode !== 'free' || e.pointerType === 'mouse') { drag = null; return; } } }   // a tap on a clam or a snail frightens it, in every mode
  if (drag && moved < 8 && cam.mode === 'free' && e.pointerType !== 'mouse') {   // explore on touch: a double-tap moves the pivot there
    const now = performance.now(); if (now - lastTap.t < 330 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40) { flyGoto(e.clientX, e.clientY); lastTap.t = 0; } else lastTap = { t: now, x: e.clientX, y: e.clientY };
    drag = null; return;
  }
  if (drag && moved < 8 && TANK && cam.mode === 'free') { drag = null; return; }   // explore with a mouse: single clicks do nothing (double-click focuses)
  if (drag && moved < 8 && TANK) {   // tank: tap a fish to startle it (and see its name), a tap on the water does nothing
    const f = pickAt(e.clientX, e.clientY);   // the fish nearest the finger ON SCREEN (2026-11-24: the old ray test needed a hit within half a body length = a few pixels for a small fish on a phone)
    if (cam.mode === 'doc' && tapAsked) { drag = null; return; }   // the tap the page itself asked for ('Tap the screen once ...') only keeps the screen on; it used to land on the close-up fish and turn Relax into Follow unseen
    if (f && cam.mode === 'doc') { if (cam.target) cam.target.followed = false; cam.target = f; setMode('follow', true); startFollow(); drag = null; return; }   // Relax: tap a fish to follow it
    if (f && cam.mode !== 'follow') {
      if (f.sp.big) f.scare(); else fish.startle(f, camera.position); const c = document.getElementById('card'); c.children[0].textContent = f.sp.name; c.children[1].textContent = f.sp.latin;
      c.style.display = 'block'; clearTimeout(c._t); c._t = setTimeout(() => { if (cam.mode !== 'follow') c.style.display = 'none'; }, 2500);
    } else if (f) { if (cam.target) cam.target.followed = false; cam.target = f; startFollow(); }
  } else if (drag && moved < 6) {   // a click: follow the fish under the pointer
    tmp.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
    const f = pickAt(e.clientX, e.clientY);
    if (f) { if (cam.target) cam.target.followed = false; cam.target = f; startFollow(); setMode('follow', true); }
  }
  drag = null;
});
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (doc && (cam.mode === 'doc' || cam.mode === 'follow')) cam.zoom = Math.max(0.4, Math.min(3, (cam.zoom || 1) * (e.deltaY > 0 ? 1.1 : 0.91)));
  else if (cam.mode === 'follow' || cam.mode === 'tank') cam.dist = cam.mode === 'tank' ? Math.max(MZ[0], Math.min(MZ[1], cam.dist * (e.deltaY > 0 ? 1.08 : 0.93))) : Math.max(0.25, Math.min(12, cam.dist * (e.deltaY > 0 ? 1.12 : 0.89)));
  else if (cam.mode === 'free') { const st = Math.max(-120, Math.min(120, e.deltaY)); if (fly.orb) pinchBy(Math.pow(1.0018, st)); else fly.push = Math.max(-6, Math.min(6, fly.push - st * 0.012)); fly.go = null; }   // wheel: swim forward / back (circling: closer / farther); trackpads send small steps
  else cam.speed = Math.max(0.5, Math.min(12, cam.speed * (e.deltaY > 0 ? 0.88 : 1.14)));
  cam.home = cam.dist; idle = 0;   // drift glides round the distance he chose
}, { passive: false });
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); keys.add(k);
  if (cam.mode === 'free' && [' ', 'pageup', 'pagedown', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();   // Space pressed the focused Explore button / scrolled
  if (k === '1') setMode('drift'); else if (k === '2') setMode('free'); else if (k === '3' || k === 'f') setMode('follow'); else if (k === 'h') document.body.classList.toggle('quiet');
  else if ('wasdqe'.includes(k) && k.length === 1 && cam.mode !== 'free') setMode('free');
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());   // a key let go while the page lost focus stayed 'held' (camera kept swimming)
let idle = 0; const wake = () => { idle = 0; document.body.classList.remove('quiet'); };
addEventListener('pointermove', wake); addEventListener('pointerdown', wake, true);
// PHONE EXPLORE PAD (owner 2026-11-19: "on the phone there is no way to tour and navigate like on a computer that can wasd"):
// a thumb-stick bottom-left (push = swim forward / back / sideways, how far = how fast) and Up / Down buttons bottom-right,
// shown only in Explore on touch screens; dragging anywhere else still looks around.
const joy = { x: 0, y: 0 };
if (PHONE || matchMedia('(pointer: coarse)').matches) {
  const css = document.createElement('style'); css.textContent = 'html,body{touch-action:none;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#load{pointer-events:none}#joy{position:fixed;left:22px;bottom:48px;width:120px;height:120px;border-radius:50%;background:rgba(8,24,80,.32);border:1px solid rgba(160,200,255,.35);touch-action:none;display:none;z-index:3;backdrop-filter:blur(4px)}#joy i{position:absolute;left:35px;top:35px;width:50px;height:50px;border-radius:50%;background:rgba(235,244,255,.55);pointer-events:none}#ud{position:fixed;right:22px;bottom:48px;display:none;flex-direction:column;gap:12px;z-index:3}#ud button{width:58px;height:58px;padding:0;font-size:12px;touch-action:none}';
  document.head.appendChild(css); for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, (e) => e.preventDefault());   // iOS: two fingers never zoom the page itself
  const J = document.createElement('div'); J.id = 'joy'; J.innerHTML = '<i></i>'; document.body.appendChild(J); const knob = J.firstChild;
  const UD = document.createElement('div'); UD.id = 'ud'; UD.innerHTML = '<button data-k="e">Up</button><button data-k="q">Down</button>'; document.body.appendChild(UD);
  let jid = null;
  const jset = (e) => { const r = J.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    joy.x = x; joy.y = y; knob.style.transform = `translate(${x * 35}px,${y * 35}px)`; };
  const jend = (e) => { if (e && e.pointerId !== undefined && e.pointerId !== jid) return; jid = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  J.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (jid !== null && !e.isPrimary) return; jid = e.pointerId; try { J.setPointerCapture(jid); } catch (err) {} jset(e); });
  J.addEventListener('pointermove', (e) => { if (e.pointerId === jid) jset(e); });
  J.addEventListener('pointerup', jend); J.addEventListener('pointercancel', jend); J.addEventListener('lostpointercapture', jend); addEventListener('blur', () => jend()); document.addEventListener('visibilitychange', () => { jend(); keys.clear(); });
  for (const b of UD.children) { const k = b.dataset.k;
    b.addEventListener('pointerdown', (e) => { e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (err) {} keys.add(k); });
    const up = () => keys.delete(k); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); }
  setInterval(() => { if (SOLO) return; const on = cam.mode === 'free'; J.style.display = on ? 'block' : 'none'; UD.style.display = on ? 'flex' : 'none'; document.getElementById('card').style.bottom = on ? '186px' : ''; if (!on && jid === null) joy.x = joy.y = 0; }, 200);
  HINTS.free = 'Drag: look · stick: swim · two fingers: circle · double-tap: go';
}   // owner 2026-11-18 ("when I touch fps the rest of the buttons disappear"): on a phone a TAP fires no pointermove, so the faded bar never came back; any touch now wakes it

function collide(p, margin) {
  if (MASS) {   // the room: a soft boundary at ROOM_IN (no wall; the sand dips away into the blue past it)
    const dx = p.x - ROOM_C[0], dz = p.z - ROOM_C[1], d = Math.hypot(dx, dz);
    if (d > CAM_R) { p.x = ROOM_C[0] + dx / d * CAM_R; p.z = ROOM_C[1] + dz / d * CAM_R; }
  }
  if (MASS && window.MASS_DBG && !window.CLIP_CAM) for (const c of window.MASS_DBG.ok) {   // (CLIP_CAM: tools/reefclip.mjs picks a clear sight line itself) the room: the camera rises over a colony instead of passing through it (the start ring crosses the skirt)
    const r = Math.max(c[2], c[3]) + margin, top = c[6] + c[4] + margin;
    if (p.y < top && Math.abs(p.x - c[0]) < r && Math.abs(p.z - c[1]) < r && Math.hypot(p.x - c[0], p.z - c[1]) < r) p.y = top;
  }
  const fl = floorY(p.x, p.z) + margin; if (p.y < fl) p.y = fl; if (p.y > U.uSurf.value - 1.5) p.y = U.uSurf.value - 1.5;
  for (const rk of rocksAt(p.x, p.z)) {
    const ox = p.x - rk.x, oy = (p.y - rk.y) * (rk.r / rk.ry), oz = p.z - rk.z, l = Math.hypot(ox, oy, oz), rr = rk.r * 1.15 + margin;
    if (l < rr && l > 1e-4) { const k = (rr - l) / l; p.x += ox * k; p.y += oy * k * (rk.ry / rk.r); p.z += oz * k; }
  }
}
function clearTop(x, z, r) {   // highest thing under a disc of radius r round (x, z): sand, rock (floorY) and kept colonies' tops (MASS_DBG.ok, 0.3 m clearance)
  const ok = (window.MASS_DBG && window.MASS_DBG.ok) || []; let m = -Infinity;
  for (let k = 0; k < 9; k++) { const a = k * 0.7854, px = x + (k < 8 ? Math.cos(a) * r : 0), pz = z + (k < 8 ? Math.sin(a) * r : 0); m = Math.max(m, floorY(px, pz)); }
  for (const o of ok) if (Math.hypot(x - o[0], z - o[1]) < Math.max(o[2], o[3]) + 0.3 + r) m = Math.max(m, o[6] + o[4]);
  return m;
}
function hitsColony(q) {   // inside any kept colony's measured footprint (seat-pass discs, world.js MASS_DBG), with 0.35 m clearance
  const ok = window.MASS_DBG && window.MASS_DBG.ok; if (!ok) return false;
  for (const o of ok) if (q.y > o[6] - 0.3 && q.y < o[6] + o[4] + 0.35 && Math.hypot(q.x - o[0], q.z - o[1]) < Math.max(o[2], o[3]) + 0.35) return true;
  return false;
}
const wrap = (a) => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };

function nextWay() {
  const p = camera.position, list = clustersNear(p.x + Math.sin(cam.yaw) * -14, p.z + Math.cos(cam.yaw) * -14, 34);
  let best = null, bs = -1e9;
  for (const c of list) {
    if (c === cam.way) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < 9) continue;
    const a = Math.abs(wrap(Math.atan2(-(c.x - p.x), -(c.z - p.z)) - cam.yaw));
    const s = -a * 2 - Math.abs(d - 18) * 0.08 + c.R * 0.5 + Math.random() * 1.5; if (s > bs) { bs = s; best = c; }
  }
  cam.way = best; cam.side = Math.random() < 0.5 ? 1 : -1;
}
function updateCamera(dt, t) {
  const p = camera.position;
  const fovN = (f) => (f ? tight(f, camera.aspect) : 0), fovT = doc && doc.dir ? (cam.mode === 'follow' ? Math.min(fovN(doc.dir.fov0), 33) : fovN(doc.dir.fov0)) : fovN(doc && doc.fov0);   // a tapped fish keeps a longish lens too
  if (fovT && cam.mode !== 'doc' && Math.abs(camera.fov - fovT) > 0.01) { camera.fov += (fovT - camera.fov) * Math.min(1, dt * 1.6); camera.updateProjectionMatrix(); }   // out of a close-up (longer lens): back to the normal lens, eased
  if (doc && (cam.mode === 'doc' || cam.mode === 'follow')) { doc.update(dt, idle, cam.dragYaw || 0, cam.zoom || 1); cam.dragYaw = 0; if (doc.f && cam.mode === 'follow') cam.target = doc.f; cam.yaw = cam.viewYaw = camera.rotation.reorder('YXZ').y; cam.pitch = camera.rotation.x; return; }
  if (cam.mode === 'drift') {
    if (!cam.way) nextWay();
    const w = cam.way; let ty = floorY(p.x, p.z) + 1.25, lookY = cam.yaw, lookP = 0.04;
    if (w) {
      // pass beside the reef, looking across it
      tmp.set(w.x - p.x, 0, w.z - p.z); const d = tmp.length(); tmp.normalize();
      const off = w.R + 2.4, px = w.x + -tmp.z * cam.side * off, pz = w.z + tmp.x * cam.side * off;
      const want = Math.atan2(-(px - p.x), -(pz - p.z));
      cam.yaw += wrap(want - cam.yaw) * Math.min(1, dt * 0.45);
      ty = Math.max(ty, w.y + Math.min(2.4, w.top - w.y) * 0.55 + 0.5);
      const near = 1 - THREE.MathUtils.smoothstep(d, w.R + 5, w.R + 14);
      lookY = cam.yaw + wrap(Math.atan2(-(w.x - p.x), -(w.z - p.z)) - cam.yaw) * near * 0.85;
      if (Math.hypot(px - p.x, pz - p.z) < 1.6) nextWay();
    } else cam.yaw += dt * 0.05;
    p.x += -Math.sin(cam.yaw) * 0.55 * dt; p.z += -Math.cos(cam.yaw) * 0.55 * dt;
    p.y += (ty + Math.sin(t * 0.13) * 0.25 - p.y) * Math.min(1, dt * 0.5);
    collide(p, 0.6);
    cam.pitch += (lookP - cam.pitch) * Math.min(1, dt);
    cam.viewYaw = (cam.viewYaw === undefined ? lookY : cam.viewYaw + wrap(lookY - cam.viewYaw) * Math.min(1, dt * 0.7));
    camera.rotation.set(cam.pitch + cam.lookPitch + Math.sin(t * 0.21) * 0.015, cam.viewYaw + cam.lookYaw, 0, 'YXZ');
  } else if (cam.mode === 'free') {   // GAME FREE-FLY (see EXPLORE above)
    const f = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    const s = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    const u = (keys.has('e') || keys.has(' ') || keys.has('pageup') ? 1 : 0) - (keys.has('q') || keys.has('c') || keys.has('pagedown') ? 1 : 0);
    const fw = f - joy.y, sw = s + joy.x; FROM.copy(p);
    if (fw || sw || u) { fly.orb = null; fly.go = null; }
    const e = 1 - Math.exp(-dt * 14);   // the head follows the drag in ~0.07 s (smooth, never laggy)
    fly.yaw += wrap(fly.ty - fly.yaw) * e; fly.pitch += (fly.tp - fly.pitch) * e;
    const cp = Math.cos(fly.pitch); dir.set(-Math.sin(fly.yaw) * cp, Math.sin(fly.pitch), -Math.cos(fly.yaw) * cp); RIGHT.set(Math.cos(fly.yaw), 0, -Math.sin(fly.yaw));
    const sp = 1.6 * (keys.has('shift') ? 3 : 1);
    WANT.copy(dir).multiplyScalar(fw).addScaledVector(RIGHT, sw); WANT.y += u; if (WANT.lengthSq() > 1) WANT.normalize(); WANT.multiplyScalar(sp).addScaledVector(dir, fly.push); fly.push *= Math.exp(-dt * 3.5);
    fly.vel.lerp(WANT, 1 - Math.exp(-dt * (WANT.lengthSq() > fly.vel.lengthSq() ? 6 : 3.5)));   // speeds up in ~0.2 s, glides to a stop in ~0.6 s
    if (fly.orb) { const o = fly.orb; if (o.dT === undefined) o.dT = o.d; o.d += (o.dT - o.d) * e; { const low = sandY(p.x, p.z) + 0.08 - o.pt.y, em = Math.max(-1.45, Math.asin(Math.max(-1, Math.min(1, low / o.d)))), w = o.el - (fly.pitch - o.p0), lim = Math.min(1.45, Math.max(em, w)); if (w !== lim) { fly.pitch = o.p0 + o.el - lim; if ((w < lim) === (fly.tp > fly.pitch)) fly.tp = fly.pitch; } } const az = o.az + (fly.yaw - o.y0), el = Math.max(-1.5, Math.min(1.5, o.el - (fly.pitch - o.p0))); p.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(o.d).add(o.pt); }   // turning the view swings the camera round the spot by the same angle
    else if (fly.go) { const G = fly.go, x = Math.min(1, (G.t += dt) / G.T), g = x * x * x * (x * (x * 6 - 15) + 10); p.lerpVectors(G.p0, G.pos, g); fly.yaw = fly.ty = G.y0 + wrap(G.yaw - G.y0) * g; fly.pitch = fly.tp = G.q0 + (G.pitch - G.q0) * g; if (x >= 1) fly.go = null; }   // 2026-12-24: was a launch at 2.2 x the distance a second (17 m/s across the tank)
    else p.addScaledVector(fly.vel, dt);
    const sd = sandY(p.x, p.z) + 0.05; if (p.y < sd) { p.y = sd; if (fly.vel.y < 0) fly.vel.y = 0; }
    const top = U.uSurf.value - 0.3; if (p.y > top) { p.y = top; if (fly.vel.y > 0) fly.vel.y = 0; }
    { const dx = p.x - ROOM_C[0], dz = p.z - ROOM_C[1], l = Math.hypot(dx, dz); if (l > FLY_R) { if (fly.orb) fly.ty = fly.yaw; p.x = ROOM_C[0] + dx / l * FLY_R; p.z = ROOM_C[1] + dz / l * FLY_R; } }
    if (SOLID && SOLID.move) { if (!fly.ghost) SOLID.move(FROM, p, flyFloor); else if (fly.ghost !== 'tool' && !SOLID.inside(p) && SOLID.dist(p, 0.05) > 0.04) fly.ghost = false; }
    camera.rotation.set(fly.pitch, fly.yaw, 0, 'YXZ');
    cam.yaw = cam.viewYaw = fly.yaw; cam.pitch = fly.pitch;
  } else if (cam.mode === 'tank') {      // circle the tank's reef; turns slowly by itself when left alone
    // ROOM DRIFT (BEAUTY.md round 5, owner: "make a good drifting camera, we lost that"): left alone for 8 s the camera eases into a
    // slow glide round the reef: one turn in ~3 min, swimming in and out (0.8-1.15 of the start distance, ~75 s) and rising and
    // sinking (eye level to a little above the crest, ~100 s), the gaze sliding along the reef. All slow sines, eased in over 6 s,
    // so it never jerks; any drag or scroll hands control straight back (it pauses where it is). ?drift=0 off (roomshot frames).
    const dOn = MASS && DRIFT ? THREE.MathUtils.smoothstep(idle, 2.5, 5) : 0;   // round 18 (owner: "Circle still doesn't move by itself"): starts 2.5 s after the last touch, full in 5 s (was 8-14 s: read as standing still)
    if (dOn > 0) {
      const s = (cam.dclock = (cam.dclock || 0) + dt * dOn), e = Math.min(1, dt * 0.25 * dOn);
      cam.orbitYaw += dt * 0.07 * dOn;   // one turn in ~90 s (was ~3 min)
      if (!(cam.home > 0)) cam.home = cam.dist;   // never NaN (round 16)
      cam.dist += (Math.max(MZ[0], Math.min(MZ[1], cam.home * (0.975 + 0.175 * Math.sin(s * 0.084)))) - cam.dist) * e;
      cam.orbitPitch += (OPITCH + 0.09 * Math.sin(s * 0.063 + 1.1) - cam.orbitPitch) * e;
      cam.dlook = (cam.dlook || 0) + ((0.9 * Math.sin(s * 0.047 + 0.4)) - (cam.dlook || 0)) * e;
    } else if (!MASS && idle > 6) cam.orbitYaw += dt * 0.05;
    const cp = Math.cos(cam.orbitPitch);
    tmp.set(Math.sin(cam.orbitYaw) * cp, Math.sin(cam.orbitPitch), Math.cos(cam.orbitYaw) * cp).multiplyScalar(MASS ? cam.dist + footAll(cam.orbitYaw) - (cam.footM || (cam.footM = footMean())) : cam.dist).add(cam.centre);   // round 12: the room camera keeps its distance from the REEF FACE (main bommie edge on this bearing), not from the centre: along the long wall it comes close
    if (MASS) for (let i = 0; i < 40 && hitsColony(tmp); i++) tmp.sub(cam.centre).multiplyScalar(1.03).add(cam.centre);   // round 11: never fly through a coral (the outer rocks' elkhorns stand on the orbit): ease outward until clear
    collide(tmp, 0.4); p.lerp(tmp, Math.min(1, dt * 3));
    if (MASS) { const k = footAll(cam.orbitYaw) * 0.6 * Math.min(1, (cam.dist - MZ[0]) / (MASS_R * 1.2) + 0.35), sl = cam.dlook || 0; tmp2.set(Math.sin(cam.orbitYaw) * k + Math.cos(cam.orbitYaw) * sl, 0, Math.cos(cam.orbitYaw) * k - Math.sin(cam.orbitYaw) * sl).add(cam.centre); camera.lookAt(tmp2); }   // look at the mound's near face (it spans ~2 screens), the whole mound when zoomed out
    else camera.lookAt(cam.centre);
    cam.yaw = cam.viewYaw = camera.rotation.reorder('YXZ').y; cam.pitch = camera.rotation.x;
  } else if (cam.target) {
    const f = cam.target;
    if (f.pos.distanceTo(cam.lastFish) > 6) { f.followed = false; cam.target = fish.pick(p, camera.getWorldDirection(dir)) || f; startFollow(); }
    cam.lastFish.copy(cam.target.pos);
    if (cam.tour && idle > 1.5) {   // round 17 (owner: "Fish tour camera should favor a side view"): while he is not dragging, the camera
      // eases round to the NEARER flank of the fish (its heading +-90 deg; orbit offset (sin, cos) = heading normal (sin y, cos y)),
      // at most ~1 rad/s so it glides, and settles a little above eye level; dragging takes over at once (idle resets)
      const y = cam.target.yaw, a1 = wrap(y - cam.orbitYaw), a2 = wrap(y + Math.PI - cam.orbitYaw), da = Math.abs(a1) < Math.abs(a2) ? a1 : a2;
      cam.orbitYaw += Math.max(-dt, Math.min(dt, da * Math.min(1, dt * 1.5) / Math.max(dt, 1e-3) * dt));
      cam.orbitPitch += (0.08 - cam.orbitPitch) * Math.min(1, dt * 0.8);
    }
    const cp = Math.cos(cam.orbitPitch);
    tmp.set(Math.sin(cam.orbitYaw) * cp, Math.sin(cam.orbitPitch), Math.cos(cam.orbitYaw) * cp).multiplyScalar(cam.dist).add(cam.target.pos);
    collide(tmp, 0.25); p.lerp(tmp, Math.min(1, dt * 4)); camera.lookAt(cam.target.pos);
    cam.yaw = cam.viewYaw = camera.rotation.reorder('YXZ').y; cam.pitch = camera.rotation.x;
  }
}

// ---------- start ----------
const loadEl = document.getElementById('load'), progEl = document.querySelector('#prog span'), whatEl = document.getElementById('what');
// LOAD DIAGNOSIS ON THE PHONE (owner 2026-11-22: "doesn't get past loading screen on phone", stuck at "Filling the sea"; no emulator
// reproduces it): any error during loading, and the seconds each step has taken, are written under the loading bar for him to read out.
const T0 = performance.now(), secs = () => ((performance.now() - T0) / 1000).toFixed(0) + ' s';
const loadErr = (m) => { if (!document.getElementById('load')) return; const d = document.createElement('div'); d.style.cssText = 'color:#ffb0b0;font-size:11px;max-width:86vw;margin:6px auto 0;word-break:break-word'; d.textContent = secs() + ': ' + String(m).slice(0, 200); loadEl.firstElementChild.appendChild(d); };
addEventListener('error', (e) => loadErr(e.message || (e.target && e.target.src) || 'error'), true);
addEventListener('unhandledrejection', (e) => loadErr('rejected: ' + ((e.reason && (e.reason.message || e.reason)) || '?')));
setInterval(() => { const l = document.getElementById('load'); if (l && whatEl && !/\(\d+ s\)$/.test(whatEl.textContent)) whatEl.dataset.base = whatEl.textContent; if (l && whatEl) whatEl.textContent = (whatEl.dataset.base || whatEl.textContent).replace(/ \(\d+ s\)$/, '') + ' (' + secs() + ')'; }, 1000);
let doc = null, sunBaked = 0, ready = false, autoQ = true, slow = 0, last = performance.now(), time = 0;
const MANUAL = Q.get('manual');   // tools/reefclip.mjs: no free-running loop, window.reef.tick(dt) draws one frame
let VISIT = null, SNAILS = null;   // nine living snails on the sand (src/snail.js, places src/snailhome.js; ?snails=0 = off)
let PTEST = null;   // src/phonetest.js, only for tools/mstest.mjs (?ptest=1); taken off the owner's page 2026-12-22 ("get rid of the tester")
// EMPTY GROUPS (2026-12-22, owner "20 -25 fps"; tools/emptydraws.mjs): 63 of the 130 meshes a frame had 0 copies in view, yet three.js still switches program and
// sends every uniform for each; on an iPhone each of those calls crosses to Safari's graphics process. A group with nothing to draw is now left out of the frame.
const SOFTBG = window.SOFTBG = MASS && !PHONE && !SOLO ? softFocus({ renderer, scene, camera, U, finish: FINISH, rays: RAYS, dome, Q }) : null;   // close-ups: soft background (computers)
let INST = null; function skipEmpty() { if (!MASS) return; if (!INST || (INST.t++ > 300)) { INST = []; INST.t = 0; scene.traverse((o) => { if (o.isInstancedMesh) INST.push(o); }); }
  for (const o of INST) { if (o.count > 0) { if (o._emp) { o.layers.mask = o._emp; o._emp = 0; } } else if (!o._emp && o.layers.mask) { o._emp = o.layers.mask; o.layers.mask = 0; } } }
let LODC = null;   // src/phlod.js: lighter shapes for small pieces (phones)
let realT = 0; let cpuMs = 0;   // script time a frame, shown in the FPS readout (2026-12-22): low fps with a small ms = the graphics chip or a browser cap, a big ms = the script
let LATE = null, SKINS = null, PACKER = null;   // src/fullskin.js
let realDt = 0; const EVEN = MASS && Q.get('even') !== '0' ? evenClock() : null, PACE = window.PACE = SHARP || steadyRate(MASS && PHONE && !SOLO && Q.get('steady') !== '0');
function frame(now) {
  if (!MANUAL) requestAnimationFrame(frame);
  if (PACE.skip(now - last)) return;   // steady 30: this refresh is left out
  realDt = Math.max(0, (now - last) / 1000); if (PACE !== SHARP) PACE.tick(realDt, FRAMED && !(DYN && DYN.tapped));   // the true frame time: dt below is capped at 50 ms for the fish, which made every meter read 20 fps at worst (2026-12-22)
  const dt = EVEN ? EVEN(realDt) : Math.max(0, Math.min(0.05, realDt));   /* the first frame's stamp is older than `last` (dt was -0.05 s) */ last = now; if (!ready) return;
  const c0 = performance.now(); step(dt); if (fpsOn) cpuMs += (performance.now() - c0 - cpuMs) * 0.1;
}
function step(dt) {
  time += dt; U.uTime.value = time;
  if (MASS) {   // COLOUR CYCLE (owner 2026-11-18 blue <-> black; 2026-11-24: "make that greenish background color part of the color cycle"):
    // THE ROUND since 2026-12-24 (owner: 'i like the "green" background, it's on for too short' + moods): blue 45 s, GREEN 120 s (was ~20 s pure), golden hour 50 s, moonlight 50 s, black night with glowing
    // corals 55 s, each change an eased 25-35 s. DAY: [second, green, gold, night, moon]; between two rows everything eases. Green is taken off under the full black, so day never comes back through green.
    const m = MOOD_HOLD || moodAt(NIGHT_P > 0 ? (time / NIGHT_P) % 1 * DAY[DAY.length - 1][0] : 0);
    U.uGreen.value = m[0]; U.uMood.value.set(m[1], m[3]); U.uNight.value = NIGHT_HOLD !== null ? NIGHT_HOLD : m[2]; if (doc) doc.night = U.uNight.value; }
  updateCamera(dt, time); camera.updateMatrixWorld();
  camera.getWorldDirection(dir);
  if (MASS) { fish.tall = innerHeight > innerWidth; fish.foot = footAt; fish.rockTop = bommieTop; fish.life = Q.get('fishlife') !== '0'; }   // BEFORE the first fish update (owner: "they all start off in one spot, off the reef": the first frame spawned every fish by the old camera-side rule)
  if (UNSEEN.aim) UNSEEN.aim(camera);
  if (!(PTEST && PTEST.noScript)) { world.update(camera, 1, dt); if (TANK) fish.tankYaw = Math.PI / 2 - cam.orbitYaw; fish.update(dt, camera.position, dir, camera); if (HOST) HOST.update(HOST.fish || (HOST.fish = fish.all.filter((f) => f.sp.id === 'clown')), dt); if (SCHOOL) SCHOOL.step(dt, camera.position); }
  if (CLAMS) CLAMS.step(dt, camera);
  if (SNAILS) SNAILS.step(dt, camera);
  if (BIGS && ready) BIGS.step(dt, camera);
  if (window.REEF2 && ready && fish && doc && (CLAMS || SNAILS)) (VISIT ||= visits({ fish: () => fish.all, camera, calm: () => window.CALMCAM && window.CALMCAM.S, net: sandNet, clear: (p) => Math.min(p.y - sandY(p.x, p.z), doc.clr ? doc.clr(p) : 1) })).step(dt);   // a fish pecks at a clam or a snail now and then (src/visits.js)
  dome.position.copy(camera.position);
  if (MASS) { fish.tall = innerHeight > innerWidth; fish.foot = footAt; fish.rockTop = bommieTop; fish.life = Q.get('fishlife') !== '0'; }
  if (MASS && cam.centre) fish.camD = Math.hypot(camera.position.x - cam.centre.x, camera.position.z - cam.centre.z);   // fish in the blue: how far out the front-glass band may come
  if (MASS && CURT && cam.centre) { U.uCurt.value.set(Math.hypot(camera.position.x - cam.centre.x, camera.position.z - cam.centre.z) + CURT[0] * fish.tank.R, CURT[1], 1); if (doc && doc.dir) { if (cam.mode !== 'doc') doc.dir.vw = (doc.dir.vw || 0) * Math.exp(-dt * 1.6); doc.dir.curtain(U.uCurt.value); } }   // blue curtain: starts at the reef's far edge as seen from here
  const sx = Math.round(camera.position.x / 0.3125) * 0.3125, sz = Math.round(camera.position.z / 0.3125) * 0.3125;
  if (!MASS) { sun.target.position.set(sx + dir.x * 8, 0, sz + dir.z * 8); sun.position.set(sun.target.position.x + 6, 42, sun.target.position.z + 4); }
  if (STATIC_SUN && (sunBaked === 0 || (sunBaked === 1 && time > 4))) { renderer.shadowMap.needsUpdate = true; sunBaked++; }   // the static shadow: drawn once now, once more at 4 s, then never
  else if (sunBaked === 2 && world.shadowOnly && !renderer.shadowMap.needsUpdate) { sunBaked = 3; world.shadowOnly.visible = false; if (sun.shadow.mapPass) sun.shadow.mapPass.dispose(); /* the blur's helper picture, 32 MB, never needed again (three.js makes it anew if it is) */ }   // the sun's shadow is finished: its unseen stand-ins are no longer sent to the chip every frame (2026-12-23)
  if (ZOA) ZOA.assign(camera);   // zoanthid tiers by patch distance (re-sorted only after 10 cm of camera travel)
  if (UNSEEN.step) UNSEEN.step(); skipEmpty(); if (SOFTBG) { SOFTBG.ease(cam.mode === 'doc' && doc && doc.focusAt ? doc.focusAt : 0, dt); SOFTBG.render(); } else renderer.render(scene, camera);
  if (ASTC && ASTC.S.on) { ASTC.tick(1); const A = ASTC.S; if (!A.told && A.done > 60 && !A.queue.length) { A.told = true; BB.note('pictures ' + A.done + (A.err ? ' ' + A.err : ''));
    if (!A.err && SHARP && !window.LATE_COUNTS && SHARP.free()) { DYN.pr = SHARP.pr; BB.note('sharpness ' + DYN.pr); resize(); renderer.render(scene, camera); }
    if ((PHONE || HALFSKIN) && !A.err && Q.get('fullskin') !== '0') import('./fullskin.js').then((m) => { SKINS = m.fullSkins({ fish, renderer, ASTC, camera, first: () => (cam.mode === 'follow' ? cam.target : cam.mode === 'doc' && doc && doc.f) || null, BB }); });
    if (!A.err && DYN && !SHARP && !Q.get('pr')) { DYN.cap = Math.min(devicePixelRatio || 1, 2); if (DYN.pr >= 1.5) DYN.done = false; } } }   // ~250 MB freed: the sharpness may climb again, only while 60 holds
  if (SKINS) SKINS.tick(); if (LATE) LATE.tick();
  if (SHARP && window.LATE_COUNTS && (SHARP.busy = Q.get('late') !== '0' && !(window.LATE && window.LATE.ready) && realT < 150) === false && ASTC && ASTC.S.on && !ASTC.S.err && !ASTC.S.queue.length && SHARP.free()) { DYN.pr = SHARP.pr; resize(); renderer.render(scene, camera); }   // nothing is judged or enlarged while the new fish still come in (2026-12-29)
  { const r = MANUAL ? dt : realDt; realT += r; if (PTEST) PTEST.tick(r); else dynTick(r); }
  if (autoQ && !DYN && time > 5) { slow += dt > 0.034 ? 1 : -0.5; if (slow < 0) slow = 0; if (slow > 90) { autoQ = false; setQuality('low', true); } }
  if (cam.slid && cam.mode === 'free' && PHONE && idle > 20 && !pinch.size && !joy.x && !joy.y && !keys.size) setMode('doc');   // Relax left by a slide of the finger, not by the Explore button: 20 s untouched and it goes on relaxing
  if ((idle += dt) > 9 && !drag) document.body.classList.add('quiet');
  if (cam.tour && cam.mode === 'follow' && time - cam.tourT > TOUR_S) nextTourFish();
  if (fpsOn && !PTEST && !fpsEl.dataset.hold) { fpsN++; if (realT - fpsT0 >= 0.5) { fpsEl.textContent = Math.round(fpsN / (realT - fpsT0)) + ' fps' + (SHARP && V2 ? ' · ' + DYN.pr + ' · ' + cpuMs.toFixed(0) + ' ms' : ''); fpsN = 0; fpsT0 = realT; } }
}
// FISH TOUR (owner 2026-11-17: "auto jump shift from fish to fish"): follow one fish for TOUR_S seconds, then glide to another,
// a different species when one is near, nearest first so the move stays short
const TOUR_S = Number(Q.get('tour') || 12);
function nextTourFish() {
  cam.tourT = time; const cur = cam.target, p = camera.position;
  const pool = fish.all.filter((f) => f !== cur && f.pos.y > -10 && f.pos.distanceTo(p) < 12);
  const other = pool.filter((f) => !cur || f.sp !== cur.sp), list = other.length ? other : pool; if (!list.length) return;
  list.sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p));
  const f = list[Math.min(list.length - 1, (Math.random() * Math.min(4, list.length)) | 0)];
  if (cur) cur.followed = false; cam.target = f; startFollow();
}
// FPS toggle (owner 2026-11-17): frames per second, top right, remembered on this device
const fpsEl = document.createElement('div'); fpsEl.style.cssText = 'position:fixed;top:14px;right:14px;font:600 12px system-ui;padding:4px 9px;border-radius:9px;background:rgba(4,16,60,.6);display:none;z-index:4;white-space:pre-wrap;max-width:70vw;text-align:right';
// FROSTED GLASS OFF ON PHONES (owner 2026-12-22: "Sharper but only 20 - 35"): each button, the card and the joystick blurred the live tank behind them; an iPhone redoes every one of those blurs for
// each new frame, outside our own drawing. Solid colour instead; faded controls are hidden for real. The PC keeps the frost.
if (PHONE && MASS) { const st = document.createElement('style'); st.textContent = '*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}button:not(.on){background:rgba(10,28,92,.72)}#card{background:rgba(4,16,60,.72)!important}.ui{transition:opacity .6s,visibility 0s}body.quiet .ui{visibility:hidden;transition:opacity .6s,visibility 0s .6s}'; document.head.appendChild(st); }
if (Q.get('ptest')) fpsEl.onclick = async () => { if (PTEST) return; const m = await import('./phonetest.js'); PTEST = m.startTest({ scene, camera, renderer, resize, DYN, LODC, ms: () => cpuMs, el: fpsEl, done: () => { PTEST = null; } }); };   // tap the number = the 12 s speed test
document.body.appendChild(fpsEl); let fpsOn = false, fpsN = 0, fpsT0 = 0;
function setFps(on) { fpsOn = on; fpsEl.style.display = on ? 'block' : 'none'; fpsN = 0; fpsT0 = realT; const b = document.getElementById('fpsb'); if (b) b.classList.toggle('on', on); try { localStorage.setItem('reefFps', on ? '1' : '0'); } catch (e) {} }
if (document.getElementById('fpsb')) { document.getElementById('fpsb').onclick = () => setFps(!fpsOn); let on = false; try { on = localStorage.getItem('reefFps') === '1'; } catch (e) {} setFps(on); }
// One fish of one species, alone on a transparent background, time frozen, orthographic camera.
// Fish frame: faces +x, nose x = +0.5, tail base x = -0.5, tail fin to about -0.8, y up. Instance scale 1 = fish units.

// ?orbit=1 (creature viewer, owner 2026-11-20): the solo fish / solo coral, explorable: perspective camera you turn and zoom
// (OrbitControls), the tank's own materials, rendered every frame; frame(t, dt) animates (fish swim in place). Capture tools never pass it.
async function orbitLoop(scene, box, frame) {
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2;
  const cam = new THREE.PerspectiveCamera(40, 1, r * 0.01, r * 60); cam.position.set(c.x + r * 1.4, c.y + r * 0.6, c.z + r * 2.2);
  const oc = new OrbitControls(cam, canvas); oc.target.copy(c); oc.enableDamping = true; oc.minDistance = r * 0.25; oc.maxDistance = r * 10;
  // TANK LOOK (2026-11-22, owner: "show me exactly how each creature appears in our real tank"): the viewer is the tank's own renderer
  // with the tank's settings: coral grade + glow ON (lines above), the room's haze 0.055, the tank's blue water dome behind instead of a
  // flat colour, same lights / tone map. Left out on purpose: the reef darkness field (a creature here is in open water), shadows, the
  // blue <-> black cycle (shown at its blue).
  renderer.setClearColor(0x0a2a6e, 1); U.uFogK.value = 0.055; U.uNight.value = 0; scene.add(dome);
  if (window.FISHVIEW) window.FISHVIEW.view = { cam, oc, r, THREE, size: fish.groups[0].fish[0].size };
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
    if (frame) frame(t, dt); if (window.FISHVIEW && window.FISHVIEW.step) window.FISHVIEW.step(dt); oc.update(); dome.position.copy(cam.position); renderer.render(scene, cam);
  });
  window.reefShot = { ready: true, orbit: true };
}

// SIZE (2026-11-21, owner: same size as the video): ref/frames/t16 conch 157 px vs emperor 132 px = 1.19 x our 0.50 m emperor -> 0.60 / 0.55 m.
// BUBBLE-TIP ANEMONE x2 (owner 2026-11-21: "looks like we pretty much got this"). models/coral/bta3.glb = TRACED from Gemini's five
// views (PICTURE-TO-3D.md): every bulb found in the (Real-ESRGAN x4) pictures is placed on a measured ellipsoid and carries the
// colours of its OWN picture bulb as vertex colours, i.e. the pictures' light is BAKED in (tools/bulb_find / bulb_place / bulb_build).
// So the tank's lights must not shade it again: vertex colour shown as emission (?btabake 1.4, ?btasat 0.45, ?btagamma 0.5, ?btatint ffe6ee: picked by the owner's 'gentle pink, gentle purple shadows', shots/bta-pink-tries.jpg) plus a little of the tank's
// light on top (?btadirect, default 0.2) so it sits in the scene. The reef keeps its light through the night cycle, so no dimming.
// No sway: tracked in the video it changes less than the rock beside it. Seats as before. ?nobta = off.
// hides every fish for a placement search; returns the function that shows them again
function R_hideFish() { const was = []; for (const gr of (fish && fish.groups) || []) for (const m of [gr.im, gr.imL]) if (m) { was.push([m, m.visible]); m.visible = false; } return () => { for (const [m, v] of was) m.visible = v; }; }
// THE DESIGNED REEF (src/reefdesign.js): main-rock frame -> world, and a short walk round the designed spot until the piece rests and cuts into nothing
const dW = (x, z) => { const T = bommiePlacement(); return [T.x + x * T.c + z * T.s, T.z - x * T.s + z * T.c]; };
function designSeat(x, z, tryAt) { for (let d = 0; d < 0.46; d += 0.05) for (let k = 0; k < (d ? 12 : 1); k++) { const a = k / 12 * 6.2832, w = dW(x + Math.cos(a) * d, z + Math.sin(a) * d); if (tryAt(w[0], w[1])) return +d.toFixed(2); } return -1; }
const DESIGN_LOG = (window.DESIGN_LOG = []);
let HOST = null;
async function placeAnemones(soloOnly) {   // soloOnly: return the tank's anemone (size 0.72 m) without seating it (creature viewer)
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  // v4 (owner 2026-11-22: "looks like a dome ... fewer gaps like the source ... less smudged lobes"): bta4 = SAM bulb masks on the
  // pictures' OUTLINE HULL (flat-topped cushion, lumpy edge) + a deeper second layer of bulbs in every gap + each bulb painted by a smooth
  // colour model fitted to its own clean mask (tools/bulb_sam / bulb_hull / bulb_place2 / bulb_build2). ?btav3 = the old model.
  const V3 = Q.has('btav3'), PLERO = !V3 && !Q.has('oldbta') && !Q.has('bta'), B6 = PLERO && SIX('bta6'), BN = Q.get('bta') || (V3 ? 'bta3' : B6 ? (PHONE ? 'bta6_ph' : 'bta6') : PLERO ? 'plero' : 'bta5');   // B6 (2027-01-01): the pink bubble-tip anemone, moving (src/bubtip.js, builds/six); ?six=0 = the bubble coral
  //   // PLERO (2026-12-21): the video's pink ball is a true BUBBLE CORAL (Plerogyra), src/plero.js + tools/bean_pile.py; ?oldbta = the round bulbs
    // ?bta=<model> A/B
  const L = new GLTFLoader(), g = await L.loadAsync('models/coral/' + BN + '.glb').catch(() => L.loadAsync('models/coral/' + BN + '.wasm'));
  let mesh = null; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
  const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  // PACK TIGHTER (owner 2026-11-22: "pack the grapes tighter ... yes"): each bulb (one connected piece of the mesh; the inner body =
  // the piece with the largest extent, left alone) is grown about its own centre, so neighbours press into each other like the
  // video's and the thin dark lines between them close. Holes where the picture finder missed a bulb only shrink. ?btagrow= (1 = off).
  const GROWB = +(Q.get('btagrow') || (V3 ? 1.18 : 1));   // bta4: SAM masks are whole bulbs and the gaps are filled by real bulbs: no growing
  if (GROWB !== 1) {
    const P = geo.attributes.position, n = P.count, par = new Int32Array(n).map((_, i) => i);
    const find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }, uni = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
    const I = geo.index; if (I) for (let t = 0; t < I.count; t += 3) { uni(I.getX(t), I.getX(t + 1)); uni(I.getX(t), I.getX(t + 2)); }
    const seen = new Map(); for (let i = 0; i < n; i++) { const k = P.getX(i).toFixed(5) + ',' + P.getY(i).toFixed(5) + ',' + P.getZ(i).toFixed(5); const j = seen.get(k); if (j === undefined) seen.set(k, i); else uni(i, j); }
    const comp = new Map(); for (let i = 0; i < n; i++) { const r = find(i); let q = comp.get(r); if (!q) comp.set(r, q = { s: [0, 0, 0], k: 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }); const p = [P.getX(i), P.getY(i), P.getZ(i)]; for (let a = 0; a < 3; a++) { q.s[a] += p[a]; q.lo[a] = Math.min(q.lo[a], p[a]); q.hi[a] = Math.max(q.hi[a], p[a]); } q.k++; }
    let body = null, be = 0; for (const [r, q] of comp) { const e = Math.max(q.hi[0] - q.lo[0], q.hi[1] - q.lo[1], q.hi[2] - q.lo[2]); if (e > be) { be = e; body = r; } }
    for (let i = 0; i < n; i++) { const r = find(i); if (r === body) continue; const q = comp.get(r), cx = q.s[0] / q.k, cy = q.s[1] / q.k, cz = q.s[2] / q.k;
      P.setXYZ(i, cx + (P.getX(i) - cx) * GROWB, cy + (P.getY(i) - cy) * GROWB, cz + (P.getZ(i) - cz) * GROWB); }
    P.needsUpdate = true; geo.userData.bulbs = comp.size - 1;
  }
  geo.computeBoundingBox(); geo.computeBoundingSphere(); const bb = geo.boundingBox;
  // LOOK v2 (owner 2026-11-21: "still looks washed out ... the holes look like something you forgot to paint ... make me go wow").
  // Cause: the inner body (fills the gaps) was lit by the same emission as the bulbs, and sat 0.45 / gamma 0.5 flattened everything.
  // Now: (1) DEPTH per vertex = how far out it sits vs the outermost surface in its direction -> recesses fall to near-black violet
  // (the video's gaps are dark); (2) colour kept (sat ~0.9), (3) the video's light gradient by direction from the ball's centre:
  // top facing the tank light near white-pink, sides / underside darker cooler violet (TASTE 2026-11-21: shading, not paint);
  // (4) wet clearcoat gloss on the bulbs only. ?btav1 = the old look.
  {
    const P = geo.attributes.position, n = P.count, c = new THREE.Vector3(), hx = (bb.max.x - bb.min.x) / 2, hy = (bb.max.y - bb.min.y) / 2, hz = (bb.max.z - bb.min.z) / 2;
    bb.getCenter(c); const r = new Float32Array(n), bin = new Int32Array(n), NB = 24, mx = new Float32Array(NB * NB), dep = new Float32Array(n), dir = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const x = (P.getX(i) - c.x) / hx, y = (P.getY(i) - c.y) / hy, z = (P.getZ(i) - c.z) / hz, l = Math.hypot(x, y, z) || 1;
      r[i] = l; dir[i * 3] = x / l; dir[i * 3 + 1] = y / l; dir[i * 3 + 2] = z / l;
      const u = Math.min(NB - 1, Math.floor((Math.atan2(z, x) / Math.PI + 1) / 2 * NB)), v = Math.min(NB - 1, Math.floor((y / l + 1) / 2 * NB)); bin[i] = v * NB + u; if (l > mx[bin[i]]) mx[bin[i]] = l; }
    const mx2 = mx.slice(); for (let v = 0; v < NB; v++) for (let u = 0; u < NB; u++) { let m = 0; for (let dv = -1; dv <= 1; dv++) for (let du = -1; du <= 1; du++) { const vv = v + dv; if (vv < 0 || vv >= NB) continue; m = Math.max(m, mx[vv * NB + (u + du + NB) % NB]); } mx2[v * NB + u] = m; }
    for (let i = 0; i < n; i++) dep[i] = r[i] / (mx2[bin[i]] || 1);
    geo.setAttribute('aDep', new THREE.BufferAttribute(dep, 1)); geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
  }
  const V1 = Q.has('btav1');
  // WHITER TOPS, SOFTER DARKS (owner 2026-11-22: "too many dark purple grapes ... some whiter gradients as per the source photo").
  // Measured on the close-ups vs the video crop: video highlights sat 0.15 (ours 0.22), darks sat 0.28 lilac (ours 0.35-0.39 wine-violet).
  // Bright parts and the up-facing top go toward a near-white pink; dark parts lose saturation and lift. ?btawhite ?btawtop ?btadsat ?btalift (0 = off). Result (shots/btaclosewC-s3/-s7): highlights sat 0.14-0.17, darks 0.29-0.33.
  const WHI = +(Q.get('btawhite') || 0.7), WLO = +(Q.get('btawlo') || 0.35), WHI0 = +(Q.get('btawhi') || 0.8), WTOP = +(Q.get('btawtop') || 0.5), WBR = +(Q.get('btawbr') || 1.12),
    DLO = +(Q.get('btadlo') || 0.04), DHI = +(Q.get('btadhi') || 0.25), DSAT = +(Q.get('btadsat') || 0.25), LIFT = +(Q.get('btalift') || 0.55);
  const bake = +(Q.get('btabake') || (V1 ? 1.4 : 1.7)), direct = +(Q.get('btadirect') || 0.2), sat = +(Q.get('btasat') || (V1 ? 0.45 : 0.6)), gam = +(Q.get('btagamma') || (V1 ? 0.5 : 0.8)), tint = new THREE.Color('#' + (Q.get('btatint') || (V1 ? 'ffe6ee' : 'ffe4ee')));
  const d0 = +(Q.get('btad0') || 0.62), d1 = +(Q.get('btad1') || 0.95), grad = +(Q.get('btagrad') || 1), SIDE = Q.get('btaside') || '0.98,0.84,0.9', RIM = Q.get('btarim') || '1.0,0.86,0.92', SHADEC = Q.get('btashc') || '0.55,0.39,0.47', LITC = Q.get('btalitc') || '0.86,0.74,0.81', RLO = +(Q.get('btarlo') || 0.1), RHI = +(Q.get('btarhi') || 1.2), RGAP = +(Q.get('btargap') || 0.85), RK = +(Q.get('btark') || 1),   /* PINK RAMP (2026-11-23, owner: 'there are still dark purple things ... get rid of the dark purple ... fill it in with the same pink'): every surface = a mix of two pinks from the source photo's brightness bands (ref/pics/bta_turn.png p10 0.39,0.29,0.40 / p90 0.81,0.73,0.81, moved toward pink per TASTE); nothing darker than the shade pink, no wine/violet recess */ DEEP = Q.get('btadeep') || '0.13,0.045,0.07', DKC = Q.get('btadkc') || '1.12,0.84,0.95' /* 2026-11-23 owner: 'my main problem with purple grape was the color': shade = rose, not lilac (was 0.98,0.9,1.12) / wine (deep was 0.1,0.05,0.08) */, PINK = +(Q.get('btapink') || 1), PINKC = Q.get('btapinkc') || '1.5,0.7,0.98',
    /* LIGHTING OPTIONS (2026-11-23, owner: 'use lighting to make the anemone look better, more 3d more dramatic and softer. ask me using photos before putting it in the tank'): OWNER PICKED C (2026-11-23: 'Animone c'): macro 1,0.45 + key 0.45,0.75 + trans 0.6 + clearcoat roughness 0.45 + softer gaps d0 0.62 / d1 0.95 are now the defaults; ?btamacro=0&btakey=0&btatrans=0&btaccr=0.18&btad0=0.73&btad1=0.87 = the old look.
       ?btakey=<strength>,<wrap>: a soft key light from above-front (wrap lighting: the shade side rolls off slowly) moves each point along the SAME two-pink ramp (never darker than the shade pink, TASTE: no dark purple);
       ?btatrans=<strength>: light through the bulb tips at the silhouette (living tissue glows at its edges); ?btaccr=<clearcoat roughness> softer, wider gloss */
    KEYQ = (Q.get('btakey') || '0.45,0.75').split(',').map(Number), KEYS = KEYQ[0], KEYW = KEYQ[1] ?? 0.5, TRANS = +(Q.get('btatrans') ?? 0.6), KEYD = (Q.get('btakeyd') || '-0.35,1,0.45').split(',').map(Number),
    MACQ = (Q.get('btamacro') || '1,0.45').split(',').map(Number), MACS = MACQ[0], MACW = MACQ[1] ?? 0.6;   /* ?btamacro=<strength>,<wrap>: the WHOLE ball lit from above as one round form (top bright, underside into the shade pink), by its direction from the centre */   // PINK: pull every bulb's hue toward pink, brightness kept (owner 2026-11-21: "looks like purple grapes, needs pinker")
  let mat = V1 ? underwater(new THREE.MeshStandardMaterial({ color: new THREE.Color(direct, direct, direct), vertexColors: true, roughness: 0.45, metalness: 0 }))
    : underwater(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(direct, direct, direct), vertexColors: true, roughness: 0.4, metalness: 0, clearcoat: +(Q.get('btacc') || 0.4), clearcoatRoughness: +(Q.get('btaccr') || 0.45) }));
  if (Q.has('btabasic')) mat = new THREE.MeshBasicMaterial({ vertexColors: true });   // test: the vertex colours alone
  else   { const ob0 = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { ob0(sh, r);
    const col = 'pow(mix(vec3(dot(vColor.rgb, vec3(0.2126, 0.7152, 0.0722))), vColor.rgb, ' + sat.toFixed(3) + '), vec3(' + gam.toFixed(3) + ')) * vec3(' + tint.r.toFixed(3) + ',' + tint.g.toFixed(3) + ',' + tint.b.toFixed(3) + ') * ' + bake.toFixed(3);
    if (V1) { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += ' + col + ';'); return; }
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute float aDep; attribute vec3 aDir; varying float vDep; varying vec3 vDir;\nvoid main() {\n  vDep = aDep; vDir = aDir;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vDep; varying vec3 vDir;\nvoid main() {\n  float bAO = smoothstep(' + d0.toFixed(3) + ', ' + d1.toFixed(3) + ', vDep); bAO = bAO * bAO * (3.0 - 2.0 * bAO);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n  reflectedLight.directDiffuse *= bAO; reflectedLight.indirectDiffuse *= bAO; reflectedLight.directSpecular *= bAO * bAO; reflectedLight.indirectSpecular *= bAO * bAO;\n#ifdef USE_CLEARCOAT\n  clearcoatSpecularDirect *= bAO * bAO; clearcoatSpecularIndirect *= bAO * bAO;\n#endif')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  { float up = smoothstep(-0.9, 0.75, normalize(vDir).y);\n    vec3 lightCol = mix(vec3(' + SIDE + '), vec3(1.1, 1.05, 1.07), up);\n    lightCol = mix(vec3(1.0), lightCol, ' + grad.toFixed(3) + ');\n    float rim = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);\n    lightCol *= mix(vec3(1.04, 1.02, 1.03), vec3(' + RIM + '), pow(rim, 1.6));\n    vec3 c = ' + col + ' * lightCol;\n    c = mix(c, vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))) * vec3(' + PINKC + '), ' + PINK.toFixed(3) + ');\n    { float lc = dot(c, vec3(0.2126, 0.7152, 0.0722)), upw = smoothstep(0.1, 0.95, normalize(vDir).y);\n      float wh = clamp(' + WHI.toFixed(3) + ' * smoothstep(' + WLO.toFixed(3) + ', ' + WHI0.toFixed(3) + ', lc) + ' + WTOP.toFixed(3) + ' * upw, 0.0, 0.85);\n      c = mix(c, vec3(lc) * vec3(1.04, 0.98, 1.01) * ' + WBR.toFixed(3) + ', wh);\n      float dk = 1.0 - smoothstep(' + DLO.toFixed(3) + ', ' + DHI.toFixed(3) + ', lc);\n      c = mix(c, vec3(lc) * vec3(' + DKC + '), ' + DSAT.toFixed(3) + ' * dk) * (1.0 + ' + LIFT.toFixed(3) + ' * dk); }\n    float lc2 = dot(c, vec3(0.2126, 0.7152, 0.0722)), tt = smoothstep(' + RLO.toFixed(3) + ', ' + RHI.toFixed(3) + ', lc2) * mix(' + RGAP.toFixed(3) + ', 1.0, bAO);\n' + (KEYS > 0 || TRANS > 0 || MACS > 0 ? '    { vec3 Lv = normalize((viewMatrix * vec4(' + (() => { const l = Math.hypot(...KEYD); return KEYD.map((v) => (v / l).toFixed(3)).join(','); })() + ', 0.0)).xyz); float nl = dot(normal, Lv); float kk = clamp((nl + ' + KEYW.toFixed(3) + ') / (1.0 + ' + KEYW.toFixed(3) + '), 0.0, 1.0); kk = kk * kk * (3.0 - 2.0 * kk);\n      tt = mix(tt, tt * (0.3 + 0.95 * kk), ' + KEYS.toFixed(3) + ');' + String.fromCharCode(10) + '      { vec3 Lo = vec3(' + (() => { const l = Math.hypot(...KEYD); return KEYD.map((v) => (v / l).toFixed(3)).join(','); })() + '); float mm = clamp((dot(normalize(vDir), Lo) + ' + MACW.toFixed(3) + ') / (1.0 + ' + MACW.toFixed(3) + '), 0.0, 1.0); mm = mm * mm * (3.0 - 2.0 * mm); tt = mix(tt, tt * (0.2 + 1.05 * mm), ' + MACS.toFixed(3) + '); }\n      float tr = pow(rim, 2.2) * (0.35 + 0.65 * clamp(0.5 - 0.5 * nl, 0.0, 1.0)); tt = clamp(tt + ' + TRANS.toFixed(3) + ' * tr * bAO, 0.0, 1.0); }\n' : '') + '    totalEmissiveRadiance += mix(pow(vec3(' + SHADEC + '), vec3(2.2)), pow(vec3(' + LITC + '), vec3(2.2)), tt) * ' + RK.toFixed(3) + '; }');
  }; mat.customProgramCacheKey = () => 'bta6' + MACS + '_' + MACW + '_' + KEYS + '_' + KEYW + '_' + TRANS + KEYD.join(',') + [WHI, WLO, WHI0, WTOP, WBR, DLO, DHI, DSAT, LIFT].join('_') + (V1 ? 'v1' : '') + SIDE + RIM + DEEP + DKC + SHADEC + LITC + RLO + RHI + RGAP + RK + PINK + PINKC + bake + '_' + sat + '_' + gam + tint.getHexString() + d0 + '_' + d1 + '_' + grad; }
  if (B6) mat = (await import('./bubtip.js')).bubtipMaterial(THREE, underwater, geo, mesh.material.map, Q);
  else if (PLERO) mat = (await import('./plero.js')).pleroMaterial(THREE, underwater, geo, await new THREE.TextureLoader().loadAsync('models/coral/plero_skin.png'), Q);
  const w0 = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z), [cx, cz] = ROOM_C, shad = Q.get('btashadow') === '1';
  // CLOSED BODY (2026-11-23, owner: "fix ... the hollow"): the bulbs were a shell with nothing inside (gaps and the underside showed the
  // water through). A body is added that follows the ball's own outline: a sphere whose radius in every direction = CORE x the outermost
  // bulb surface in that direction (the same 24x24 direction bins as the depth shade), lit by the tank and coloured as the deep shade
  // (dusky rose, TASTE: what shows only through gaps is in shadow). ?btacore=0 = off, ?btacore=<fraction>.
  const CORE = B6 ? 0 : +(Q.get('btacore') ?? (PLERO ? 0.64 : 0.8));   // B6 has its own column and disc
  let coreGeo = null;
  if (CORE > 0) {
    const c = new THREE.Vector3(); bb.getCenter(c); const hx = (bb.max.x - bb.min.x) / 2, hy = (bb.max.y - bb.min.y) / 2, hz = (bb.max.z - bb.min.z) / 2, P = geo.attributes.position, NB = 24, mx = new Float32Array(NB * NB);
    const binOf = (x, y, z, l) => Math.min(NB - 1, Math.floor((y / l + 1) / 2 * NB)) * NB + Math.min(NB - 1, Math.floor((Math.atan2(z, x) / Math.PI + 1) / 2 * NB));
    for (let i = 0; i < P.count; i++) { const x = (P.getX(i) - c.x) / hx, y = (P.getY(i) - c.y) / hy, z = (P.getZ(i) - c.z) / hz, l = Math.hypot(x, y, z) || 1, b = binOf(x, y, z, l); if (l > mx[b]) mx[b] = l; }
    const sm = new Float32Array(NB * NB); for (let v = 0; v < NB; v++) for (let u = 0; u < NB; u++) { let t = 0, k = 0; for (let dv = -2; dv <= 2; dv++) for (let du = -2; du <= 2; du++) { const vv = v + dv; if (vv < 0 || vv >= NB) continue; const q = mx[vv * NB + (u + du + NB) % NB]; if (q > 0) { t += q; k++; } } sm[v * NB + u] = k ? t / k : 0.8; }
    coreGeo = new THREE.SphereGeometry(1, 48, 32); const Q2 = coreGeo.attributes.position;
    for (let i = 0; i < Q2.count; i++) { const x = Q2.getX(i), y = Q2.getY(i), z = Q2.getZ(i), R = CORE * sm[binOf(x, y, z, 1)];
      Q2.setXYZ(i, c.x + x * R * hx, Math.max(bb.min.y + (PLERO ? 0.42 : 0.02) * hy, c.y + y * R * hy), c.z + z * R * hz); }
    coreGeo.computeVertexNormals();
  }
  const coreMat = coreGeo ? underwater(new THREE.MeshStandardMaterial({ color: PLERO ? new THREE.Color(0.035, 0.016, 0.024) : new THREE.Color(0.1, 0.1, 0.1), roughness: PLERO ? 1 : 0.7, metalness: 0, emissive: new THREE.Color().setRGB(...(PLERO ? '0.30,0.17,0.19' : SHADEC).split(',').map((v) => Math.pow(+v, 2.2) * RK * +(Q.get('btacorek') || (PLERO ? 0.9 : 1))))   /* the body = the same shade pink as the bulbs (owner: 'fill it in with the same pink') */ })) : null;
  const addCore = (m) => { if (coreGeo) { const k = new THREE.Mesh(coreGeo, coreMat); k.name = 'btacore'; k.receiveShadow = true; m.add(k); } return m; };
  if (soloOnly) { const m = addCore(new THREE.Mesh(geo, mat)), s = 0.72 / w0; m.scale.setScalar(s); m.position.y = -bb.min.y * s; return m; }   /* no self-shadow between bulbs (the video's gaps glow) */
  if (AUTHORED) { const hosts = [];   // fixed seats: no camera search (it was most of the 'Shells and anemones' wait)
    // v255: the seat is tested with the whole stony foot (what stands on the rock) + a thin even sample of the bubbles. Before, ~6 foot points decided it, so the coral could slide 40 cm down into the rock
    const seatGeo = !PLERO ? geo : (() => { const P = geo.attributes.position, A = geo.attributes.aBub, L = []; for (let i = 0; i < P.count; i++) if (A.getW(i) < 0.003 || i % 90 === 0) L.push(P.getX(i), P.getY(i), P.getZ(i)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); g.boundingBox = bb.clone(); return g; })();
    for (const [x, z, wid, yaw] of REEF.anemones) { const s = wid / w0, m = addCore(new THREE.Mesh(geo, mat)); m.scale.setScalar(s); m.castShadow = true; m.receiveShadow = shad; m.name = 'bta'; m.rotation.y = bommiePlacement().a + yaw * Math.PI / 180;
      const off = designSeat(x, z, (wx, wz) => { const y = floorY(wx, wz); for (const sk of PLERO ? [0.06, 0.1, 0.14, 0.18] : [0.04, 0.08, 0.12]) { m.position.set(wx, y - bb.min.y * s - sk * wid / 0.72, wz); m.updateMatrixWorld(); const u1 = unsupported(m, seatGeo, BTA_BAND, 0.05, PLERO ? 0.72 : 0.4), hit = solidHits(m, seatGeo, false); if (Q.has('seatdbg')) console.log('design: seat', x, sk, u1.toFixed(2), hit.toFixed(3)); if (u1 <= (PLERO ? 0.22 : 0.1) && (PLERO || unsupported(m, geo, BTA_BAND, 0.2) <= BTA_FLOAT)) { if (hit <= (PLERO ? 0.05 : 0.02)) return true; if (!PLERO) return false; } } return false; });
      DESIGN_LOG.push(['bta', off]); if (off < 0) { console.warn('design: anemone has no seat at', x, z); continue; }
      scene.add(m); addSolid(m); hosts.push({ x: m.position.x, y: m.position.y + bb.min.y * s, z: m.position.z, r: wid / 2, h: (bb.max.y - bb.min.y) * s }); }
    if (V2 && Q.get('debris') !== '0' && Q.get('farreef') !== '0') try { const K = (l, r) => l.map((o) => { const [x, z] = dW(o[0], o[1]); return [x, z, r]; });
      const d_ = await (await import('./debris.js')).buildDebris({ underwater, floorY, sandY, ok: (window.MASS_DBG && window.MASS_DBG.ok) || [], frame: bommiePlacement(), phone: PHONE, gardens: REEF.gardens, k: +(Q.get('debk') || 1), bare: Q.get('rubble') !== '1',
        keep: [...K(REEF.conchs, 0.34), ...REEF.shells.map((o) => [...dW(o[1], o[2]), o[3] * 0.5])] }); scene.add(d_.mesh); SMALL.geo = d_.shells; joinSmall(); window.DEBRIS_DBG = d_.info; } catch (e) { console.error('debris', e); }
    else try { const rb_ = (await import('./seabed.js')).buildRubble({ THREE, underwater, floorY, sandY, ok: (window.MASS_DBG && window.MASS_DBG.ok) || [], frame: bommiePlacement(), map: world.sandMat.map, phone: PHONE, Q, gardens: REEF.gardens }); if (rb_) scene.add(rb_); } catch (e) { console.error('rubble', e); }
    if (REEF.soft && REEF.soft.length) try { const L_ = REEF.soft.map((o) => { const [wx, wz] = dW(o.x, o.z); return { ...o, x: wx, z: wz }; }), S_ = (await import('./softcoral.js')).buildSoft({ THREE, underwater, ground: floorY, phone: PHONE, Q, list: L_ });   // toadstools and pulsing xenia (v250)
      for (const o of S_) { scene.add(o.group); o.group.updateMatrixWorld(true); SOLIDS.push({ m: o.group, x: o.x, y: o.y0 + o.h * 0.5, z: o.z, r: o.r * 0.8 }); } window.SOFT_DBG = S_; } catch (e) { console.error('soft', e); }
    if (REEF.host && !Q.has('nohost')) try {   // the clownfish's own anemone (src/hostanem.js); the bubble corals above are corals, not hosts
      const [hx, hz, hw] = REEF.host, [wx, wz] = dW(hx, hz);
      HOST = (await import('./hostanem.js')).buildHostAnemone({ THREE, underwater, rockTop: V2 ? ((y0) => (x, z) => Math.min(floorY(x, z), y0 + 0.10))(floorY(wx, wz)) : floorY, x: wx, z: wz, width: hw, phone: PHONE, Q });
      scene.add(HOST.group); SOLIDS.push({ m: HOST.group, x: wx, y: HOST.host.y, z: wz, r: hw * 0.5 }); hosts.length = 0; hosts.push(HOST.host); window.HOST_DBG = { tentacles: HOST.tentacles, tris: HOST.tris, at: HOST.host, push: HOST.PUSH };
    } catch (e) { console.warn('hostanem', e); }
    if (hosts.length && !Q.has('noclownhost')) fish.setHosts(hosts); return; }
  const mode0 = cam.mode, yaw0 = cam.orbitYaw, pitch0 = cam.orbitPitch, gl = renderer.getContext(), sph = new THREE.Sphere(); const BTA_FINE = Q.get('btafine') === '1'; const btaPr0 = renderer.getPixelRatio(); renderer.setPixelRatio(btaPr0 * +(Q.get('btares') || 0.25));   /* PHONE LOAD (2026-11-24, owner: '1 1/2 minutes to load on phone'): quarter resolution like the shell search (was half; scores are per million pixels) */ renderer.setSize(innerWidth, innerHeight, false);   // half resolution, as the shell search (scores are per million pixels)
  const hosts = [];
  const fishVis = R_hideFish();   // PHONE LOAD (2026-11-24): fish are not drawn in the search frames (fewer draws; they only blocked spots at random)
  const slope = (x, z) => { const e = 0.12, h = [bommieTop(x + e, z), bommieTop(x - e, z), bommieTop(x, z + e), bommieTop(x, z - e)]; return h.some((v) => v === -Infinity) ? 9 : Math.hypot(h[0] - h[1], h[2] - h[3]) / (2 * e); };
  for (const [cas, wid] of [[[0.8 + 0.4, 0.8 + 0.4 + Math.PI / 4, 0.8 + 0.4 - Math.PI / 4], BTA_W[0]], [[0.8 + 0.4 + Math.PI, 0.8 + 0.4 + Math.PI * 1.25, 0.8 + 0.4 + Math.PI * 0.75], BTA_W[1]]]   /* 2026-11-22: 0.55/0.48 -> 0.72/0.64 = the video's anemone / emperor ratio (~1.4 x a 0.5 m emperor) */) {   // widths m: real E. quadricolor balls reach ~50 cm; the video's fills ~10 % of its frame
    const s = wid / w0, m = addCore(new THREE.Mesh(geo, mat)); m.scale.setScalar(s); m.castShadow = true; m.receiveShadow = shad; m.name = 'bta';
    const W = renderer.domElement.width, H = renderer.domElement.height; let best = null; scene.add(m);
    for (const ca of cas) {
      cam.mode = 'tank'; for (let i = 0; i < 70; i++) { cam.orbitYaw = ca; cam.orbitPitch = 0.12; updateCamera(1 / 30, i / 30); } camera.updateMatrixWorld();
      m.visible = false; renderer.render(scene, camera); const FULLB = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, FULLB);   // PHONE LOAD (2026-11-24): the frame without the anemone drawn ONCE per camera angle (was twice per spot: ~2800 draws a load)
      const D = (window.BTA_DBG = window.BTA_DBG || {}), cnt = (k) => (D[k] = (D[k] || 0) + 1);
      let renders = 0;   // full draws spent at this camera angle (each = one render + read-back): the cheap CPU tests below run first, so a fine grid costs little
      for (const side of [1, -1]) for (let off = 0; off <= 1.21; off += 0.1) for (const dr of (BASE ? [-0.45, -0.3, -0.15, 0.1, 0.25, 0.4, 0.6, 0.8, 1.0, 1.3] : [0.1, 0.25, 0.4, 0.6, 0.8, 1.0, 1.3])) {   // DESKTOP LOAD (owner 2026-11-24: 'on computer takes too long to load'; tools/desktime.mjs: ~10 of 15-17 s in this stage): the PC now uses the phone's grid (each tried spot = one full render + read-back); ?btafine=1 = the old fine grid
        const a = ca + side * off, r = footAt(a) - dr, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; let y = bommieTop(x, z);
        if (BASE && dr < 0 && y === -Infinity) y = sandY(x, z);   /* round 28 (new base rock): its flanks are steep all round (no 0.6 slope anywhere low), so the anemone may also sit on the sand against the foot, as in the video */
        cnt('cand'); if (y === -Infinity || y - sandY(x, z) > (BASE ? 1.6 : 1.4) || (!(BASE && dr < 0) && slope(x, z) > (BASE ? 1.0 : 0.6))) continue; cnt('ledge');   // lower flank, a ledge it can sit on
        if (tileAt(Math.floor(x / CS), Math.floor(z / CS)).kept.some((o) => Math.hypot(o.x - x, o.z - z) < Math.max(o.rl, o.rh) * 0.75 + wid * 0.3)) continue;   // not inside a kept colony (nestling against an edge is fine)
        if (BASE) { const cp = cavePt(); if (cp && Math.hypot(x - cp[0], z - cp[1]) < 1.3) continue; }
        m.rotation.y = (side * off * 7.3 + dr * 3.1) % 6.283; let seated = false;
        for (const sk of [0.04, 0.08, 0.12]) { const sink = sk * wid / 0.72; m.position.set(x, y - bb.min.y * s - sink, z); m.updateMatrixWorld(); if (Q.get('btafloat') === '0' || (unsupported(m, geo, BTA_BAND, 0.04, 0.4) <= 0.1 && unsupported(m, geo, BTA_BAND, 0.2) <= BTA_FLOAT)) { seated = true; break; }   /* foot (inner 40 %) on rock within 4 cm; at most BTA_FLOAT of the base over a drop > 20 cm (a ball on a slope overhangs its downhill side a little, as real ones do) */ }   // SEATED, NOT FLOATING (owner 2026-11-24: 'sometimes they're on a base, and they're floating off half of the cave'; tools/btaseat.mjs: one hung 0.71 m over a drop, 58 % of its foot on nothing): only the centre was tested; now the lowest quarter must have rock / sand (the cave floor when under the roof) within 4 cm under it, the foot sunk up to 12 cm into uneven rock
        if (!seated) continue; cnt('seated');
        if (solidHits(m, geo, false) > 0.02) continue;   // SOLID PLACEMENT: not into a coral or a shell (it sits on the rock on purpose)
        cnt('solid'); if (renders >= BTA_RENDERS) continue;   // SEATED, NOT FLOATING (owner 2026-11-24: 'sometimes they're on a base, and they're floating off half of the cave'): the centre alone was tested; now every point of the lowest quarter must have rock or sand within 4 cm under it (the cave floor when under the roof)
        sph.copy(geo.boundingSphere).applyMatrix4(m.matrixWorld); const c = sph.center.clone().project(camera); if (c.z > 1 || Math.abs(c.x) > 1 || Math.abs(c.y) > 1) continue;
        const pxr = Math.max(4, sph.radius / camera.position.distanceTo(sph.center) / Math.tan(camera.fov * Math.PI / 360) * H / 2 * 1.3);
        const x0 = Math.max(0, Math.floor((c.x + 1) / 2 * W - pxr)), y0 = Math.max(0, Math.floor((c.y + 1) / 2 * H - pxr)), w = Math.min(W - x0, Math.ceil(2 * pxr)), h = Math.min(H - y0, Math.ceil(2 * pxr));
        if (w < 2 || h < 2) continue;
        const A = new Uint8Array(w * h * 4), B = new Uint8Array(w * h * 4); cnt('onscreen');
        m.visible = true; renderer.render(scene, camera); renders++; gl.readPixels(x0, y0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, A);
        for (let yy = 0; yy < h; yy++) B.set(FULLB.subarray(((y0 + yy) * W + x0) * 4, ((y0 + yy) * W + x0 + w) * 4), yy * w * 4);
        let n = 0; for (let q = 0; q < A.length; q += 4) if (Math.abs(A[q] - B[q]) + Math.abs(A[q + 1] - B[q + 1]) + Math.abs(A[q + 2] - B[q + 2]) > 30) n++;
        const cy = (c.y + 1) / 2, cxx = (c.x + 1) / 2, mid = cy >= 0.2 && cy <= 0.65 && cxx >= 0.12 && cxx <= 0.88;
        const sc = n * (mid ? 3 : 1) / (W * H) * 1e6;
        if (n > 0 && (!best || sc > best.sc)) best = { sc, n, pos: m.position.clone(), rot: m.rotation.y, ca };
      }
    }
    if (!best) { scene.remove(m); console.warn('bta: no visible seat on this half of the orbit'); continue; }
    m.position.copy(best.pos); m.rotation.y = best.rot; m.visible = true; m.userData.px = best.n; m.userData.view = best.ca; m.updateMatrixWorld(); addSolid(m);
    hosts.push({ x: m.position.x, y: m.position.y + bb.min.y * s, z: m.position.z, r: wid / 2, h: (bb.max.y - bb.min.y) * s });
  }
  renderer.setPixelRatio(btaPr0); renderer.setSize(innerWidth, innerHeight, false);
  fishVis();
  cam.mode = mode0; cam.orbitYaw = yaw0; cam.orbitPitch = pitch0;
  if (hosts.length && !Q.has('noclownhost')) fish.setHosts(hosts);   // clownfish live in them (fish.js setHosts)
}

// GIANT CLAMS: three living, moving species (src/clam.js, builds/clam2/ROUTE.md) on the sand against the rock's foot, places in src/reefdesign.js. ?noclam = off.
const CLAM_BURY = +(Q.get('clambury') || 0.16);
async function placeWallPlates() {   // before the zoanthids: their colonies then keep off the plates (MUSH_PTS)
  const { placePlates } = await import('./monti.js'); const seed = (BOOT * 4241 + 7) >>> 0; let st = seed || 1; const rnd = () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296);
  const ok = (window.MASS_DBG && window.MASS_DBG.ok) || [];
  const avoid = (p, r) => (CARPET_BOX && CARPET_BOX.distanceToPoint(p) < r + 0.05)
    || ok.some((C) => p.y >= C[6] - 0.05 && p.y <= C[6] + C[4] && Math.hypot(p.x - C[0], p.z - C[1]) < _hullR(C, p.y) + r)
    || SOLIDS.some((q) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < q.r + r);
  rnd(); const form = 'mixed';   // v2 (2026-12-02, owner 'several colors'): colour form random per cluster inside monti.js (?plateforms=)
  if (window.PALETTE) window.PALETTE.plate = form;
  const colonies = Q.get('plate') !== 'code';   // 2026-12-02: whole painted colonies (src/montic.js, builds/montic/ROUTE.md); ?plate=code = the v2 code plates
  const R = colonies ? await (await import('./montic.js')).placeColonies({ scene, underwater, rnd, avoid, sandY, rockTop: (x, z) => bommieTop(x, z), cave: cavePt(), Q, phone: PHONE })
    : await placePlates({ scene, underwater, rnd, avoid, sandY, rockTop: (x, z) => bommieTop(x, z), cave: cavePt(), Q, phone: PHONE, form });
  for (const p of R.pts) MUSH_PTS.push([p[0], p[1], p[2], 0.03]);
  if (colonies && Q.get('encr') !== '0') {   // ON since v185 (2026-12-03: speckle fixed = smooth tank tier, no baked normal map, crust lit like its wall; green form left out); ?encr=0 off, ?encr=20,6,4 counts   // ENCRUSTING PADS (2026-12-03, ROCK-COVER try 25): a thin crust draped on the open wall, any height; keeps off the plate colonies
    const R2 = await (await import('./montic.js')).placeColonies({ scene, underwater, rnd, avoid, sandY, rockTop: (x, z) => bommieTop(x, z), cave: cavePt(), Q, phone: PHONE, piece: 'encr', prev: R.pts });
    for (const p of R2.pts) MUSH_PTS.push([p[0], p[1], p[2], 0.03]); }
}
async function placeScrollWall() {   // real-scan Turbinaria (scroll0) on the open walls; before the zoanthids, which then keep off them (MUSH_PTS)
  const seed = (BOOT * 5113 + 11) >>> 0; let st = seed || 1; const rnd = () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296);
  const ok = (window.MASS_DBG && window.MASS_DBG.ok) || [];
  const avoid = (p, r) => (CARPET_BOX && CARPET_BOX.distanceToPoint(p) < r + 0.05)
    || ok.some((C) => p.y >= C[6] - 0.05 && p.y <= C[6] + C[4] && Math.hypot(p.x - C[0], p.z - C[1]) < _hullR(C, p.y) + r)
    || SOLIDS.some((q) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < q.r + r)
    || MUSH_PTS.some((m) => Math.hypot(p.x - m[0], p.y - m[1], p.z - m[2]) < m[3] + r);   // keep the mushroom discs (owner: 'one of the nicest things')
  const R = await (await import('./scrollwall.js')).placeScrollWalls({ scene, rnd, avoid, sandY, rockTop: (x, z) => bommieTop(x, z), cave: cavePt(), Q, phone: PHONE });
  for (const p of R.pts) MUSH_PTS.push([p[0], p[1], p[2], p[3] * 0.8]);
}
async function placeCrust() {   // PHOTO CRUSTS (2026-12-03, builds/crust/ROUTE.md): encrusting Montipora moulded from one real photo, on the open walls
  const seed = (BOOT * 7019 + 13) >>> 0; let st = seed || 1; const rnd = () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296);
  const ok = (window.MASS_DBG && window.MASS_DBG.ok) || [];
  const avoid = (p, r) => (CARPET_BOX && CARPET_BOX.distanceToPoint(p) < r + 0.05)
    || ok.some((C) => p.y >= C[6] - 0.05 && p.y <= C[6] + C[4] && Math.hypot(p.x - C[0], p.z - C[1]) < _hullR(C, p.y) + r)
    || SOLIDS.some((q) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < q.r + r)
    || MUSH_PTS.some((m) => Math.hypot(p.x - m[0], p.y - m[1], p.z - m[2]) < m[3] + r);   // keep the mushroom discs and the scroll plates
  const R = await (await import('./montic.js')).placeColonies({ scene, underwater, rnd, avoid, sandY, rockTop: (x, z) => bommieTop(x, z), cave: cavePt(), Q, phone: PHONE, piece: 'crust' });
  for (const p of R.pts) MUSH_PTS.push([p[0], p[1], p[2], p[3] * 0.8]);
}
async function placeZoas() {
  const rock = scene.getObjectByName('bommie'); if (!rock) return; const { placeZoanthids } = await import('./zoanthid.js');
  const seed = (BOOT * 6151 + 29) >>> 0; let st = seed || 1; const rnd = () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296);
  const ok = (window.MASS_DBG && window.MASS_DBG.ok) || [];
  const avoid = (p, r) => MUSH_PTS.some((o) => Math.hypot(o[0] - p.x, o[1] - p.y, o[2] - p.z) < o[3] + r)   // not on a mushroom disc
    || (CARPET_BOX && CARPET_BOX.distanceToPoint(p) < r + 0.05)   // not into the carpet anemone
    || ok.some((C) => p.y >= C[6] - 0.05 && p.y <= C[6] + C[4] && Math.hypot(p.x - C[0], p.z - C[1]) < _hullR(C, p.y) + r)   // not inside a coral colony
    || SOLIDS.some((q) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < q.r + r);   // nor a shell, anemone or clam
  // ZOANTHID COLONIES v3 (2026-12-01, builds/zoa3/ROUTE.md, src/zoa3.js): one solid mesh per colony with carved cups (v2 mats 'smooshed and
  // jagged', v1 polyps 'pimples'); colonies per rock as below, sizes smaller on the terrace's bumpy sides. ?zoa3=0 = the v2 mats.
  if (Q.get('zoa3') !== '0') { const { placeZoaColonies } = await import('./zoa3.js');
    const ZC = (Q.get('z3n') || (PHONE ? '3,1,1' : '5,2,1')).split(',').map(Number), parts = [], b0 = new THREE.Box3().setFromObject(rock).getCenter(new THREE.Vector3());
    parts.push(await placeZoaColonies({ scene, rock, underwater, rnd, avoid, sandY, cave: cavePt(), Q, phone: PHONE, rockTop: (x, z) => bommieTop(x, z), ncol: ZC[0], rc: [0.18, 0.14] }));
    for (const [nm, nc, rc] of [['tower', ZC[1], [0.16, 0.12]], ['terrace', ZC[2], [0.09, 0.06]]]) { const r2 = scene.getObjectByName(nm); if (!r2 || !nc) continue;
      const c2 = new THREE.Box3().setFromObject(r2).getCenter(new THREE.Vector3()), fx = c2.x - b0.x, fz = c2.z - b0.z, fl = Math.hypot(fx, fz) || 1;
      parts.push(await placeZoaColonies({ scene, rock: r2, underwater, rnd, avoid, sandY, cave: cavePt(), Q, phone: PHONE, rockTop: (x, z) => bommieTop(x, z), extra: 1, ncol: nc, rc, front: [fx / fl, fz / fl] })); }
    ZOA = { assign: (cam) => parts.forEach((z) => z.assign(cam)), patches: parts.flatMap((z) => z.patches), colonies: parts.flatMap((z) => z.colonies) }; ZOA.assign(camera); return; }
  const main = await placeZoanthids({ scene, rock, underwater, rnd, avoid, sandY, cave: cavePt(), Q, phone: PHONE, rockTop: (x, z) => bommieTop(x, z) });
  // ISLE MATS (2026-12-01, owner: 'the new rocks are pretty bare'): the tower's trunk and the terrace's sides are walls no upright colony can
  // seat on (ROCK-COVER.md tries 2, 6, 13 = spots); the one cover that worked there is the mat (try 16), so the same mats grow on them.
  // Colonies per rock by wall area; the barest-spot bias faces OUT from the main rock (the side the room sees). ?zoaisle=0 off, ?zoaisle=t,r = colonies
  const ZI = (Q.get('zoaisle') || (PHONE ? '2,1' : '3,2')).split(',').map(Number), parts = [main];
  if (ZI[0] || ZI[1]) for (const [nm, nc] of [['tower', ZI[0]], ['terrace', ZI[1]]]) { const r2 = scene.getObjectByName(nm); if (!r2 || !nc) continue;
    const bb = new THREE.Box3().setFromObject(r2), c2 = bb.getCenter(new THREE.Vector3()), b0 = new THREE.Box3().setFromObject(rock).getCenter(new THREE.Vector3()), fx = c2.x - b0.x, fz = c2.z - b0.z, fl = Math.hypot(fx, fz) || 1;
    parts.push(await placeZoanthids({ scene, rock: r2, underwater, rnd, avoid, sandY, cave: cavePt(), Q, phone: PHONE, rockTop: (x, z) => bommieTop(x, z), extra: 1, ncol: nc, per: PHONE ? 6 : 8, front: [fx / fl, fz / fl], ...(nm === 'terrace' ? { pr: [0.06, 0.05], flat: +(Q.get('zoaflat') || 0.72) } : {}) })); }   // terrace: bumpy (rock_relief) sides refused 0.1-0.18 m windows as 'curved' (255-896 of ~1000 tries: 2-3 patches)
  ZOA = { assign: (cam) => parts.forEach((z) => z.assign(cam)), patches: parts.flatMap((z) => z.patches), colonies: parts.flatMap((z) => z.colonies) };
  ZOA.assign(camera);
}
let CLAMS = null;
async function placeClams(soloOnly) {   // since 2026-12-29 three living, moving clams (src/clam.js, builds/clam2/ROUTE.md); the still ones of 2025-11 are in main.js.bak-clam2
  const { loadClam, liveClams } = await import('./clam.js');
  const KINDS = AUTHORED ? Object.entries(REEF.clams).map(([k, c]) => [k, c[2]]) : [['gigas', 0.85], ['squamosa', 0.56], ['maxima', 0.4]];
  if (soloOnly) { const C = await loadClam('gigas'), m = new THREE.Mesh(C.geo[0], C.mat), s = 0.85 / 2; m.scale.setScalar(s); m.position.y = -C.geo[0].boundingBox.min.y * s; return m; }
  const CS = await Promise.all(KINDS.map(([k]) => loadClam(k))), live = [];
  const [cx, cz] = ROOM_C, cp = cavePt(), ok = (window.MASS_DBG && window.MASS_DBG.ok) || [], placed = [], D = (window.CLAM_DBG = { tried: 0, placed: [] });
  KINDS.forEach(([k, len], i) => { const geo = CS[i].geo[0], bb = geo.boundingBox, len0 = bb.max.x - bb.min.x, P = geo.attributes.position, low = bb.min.y + CLAM_BURY * (bb.max.y - bb.min.y);
    const s = len / len0, m = new THREE.Mesh(geo, CS[i].mat); m.scale.setScalar(s); m.castShadow = true; m.name = 'clam'; m.userData.kind = k; scene.add(m);
    const a0 = 0.8 + 0.5 + i * (Math.PI * 2 / 3); let best = null;   // three bearings round the rock (the conch / anemone searches start at 0.8)
    if (AUTHORED) { const [x0, z0, , yaw] = REEF.clams[k]; m.rotation.y = bommiePlacement().a + yaw * Math.PI / 180;
      DESIGN_LOG.push(['clam ' + k, designSeat(x0, z0, (x, z) => { if (bommieTop(x, z) > sandY(x, z) + 0.05) return false; m.position.set(x, sandY(x, z) - bb.min.y * s, z); m.updateMatrixWorld();
        let up = -Infinity; for (let j = 0; j < P.count; j += 3) { if (P.getY(j) > low) continue; _sv.fromBufferAttribute(P, j).applyMatrix4(m.matrixWorld); up = Math.max(up, _sv.y - sandY(_sv.x, _sv.z)); } if (up > -0.005) { m.position.y -= up + 0.005; m.updateMatrixWorld(); }
        if (solidHits(m, geo) > 0.02) return false; best = { pos: m.position.clone(), rot: m.rotation.y }; return true; })]); }
    else for (let off = 0; off <= 1.5 && !best; off += 0.1) for (const sd of [1, -1]) for (const dr of [-0.2, -0.12, -0.05, 0.02, 0.1, 0.2, 0.3]) {   // snug against the foot (1st try sat ~1 m out on open sand: TASTE 7.2); the rock test below keeps it out of the rock
      if (best) break; const a = a0 + sd * off, r = footAt(a) + dr + len * 0.35, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; D.tried++;
      if (bommieTop(x, z) > sandY(x, z) + 0.05) { D.rock0 = (D.rock0 || 0) + 1; continue; }   // on the sand at the foot, not on the rock
      if (cp && Math.hypot(x - cp[0], z - cp[1]) < 1.4) { D.cave = (D.cave || 0) + 1; continue; }   // never before the cave mouth
      if (placed.some((o) => Math.hypot(o.position.x - x, o.position.z - z) < 1.6)) continue;   // clams apart (TASTE 7.2: repeats apart)
      m.rotation.y = a + Math.PI / 2 + (sd * 0.25);   // long side (x) along the foot, so the long side faces out into the room
      m.position.set(x, sandY(x, z) - bb.min.y * s, z); m.updateMatrixWorld();
      { let up = -Infinity; for (let j = 0; j < P.count; j += 3) { if (P.getY(j) > low) continue; _sv.fromBufferAttribute(P, j).applyMatrix4(m.matrixWorld); up = Math.max(up, _sv.y - sandY(_sv.x, _sv.z)); } if (up > -0.005) { m.position.y -= up + 0.005; m.updateMatrixWorld(); } }   // the lowest band under the sand everywhere (slope included)
      { const h = solidHits(m, geo); if (h > 0.03) { D.solid = (D.solid || 0) + 1; D.hmin = Math.min(D.hmin ?? 1, h); continue; } }   // nothing of it in the rock, a coral or another piece
      best = { pos: m.position.clone(), rot: m.rotation.y };
    }
    if (!best) { scene.remove(m); DESIGN_LOG.push(['clam ' + k, -1]); console.warn('clam: no spot for', k); return; }
    m.position.copy(best.pos); m.rotation.y = best.rot; m.updateMatrixWorld(); addShell(m); placed.push(m); live.push({ C: CS[i], mesh: m, size: len }); D.placed.push({ k, len, x: +m.position.x.toFixed(2), z: +m.position.z.toFixed(2) });
  });
  CLAMS = window.CLAMS = liveClams({ list: live, watch: () => fish && fish.all ? fish.all.filter((f) => f.size > 0.22 && !f.visit) : [], night: () => U.uNight.value });
}

// ELEPHANT-EAR MUSHROOMS (RETHINK BUILD ORDER v3 #1, 2026-11-22; route R2 part picture): corallimorph discs in clusters on the base rock's
// STEEP and overhanging faces, the first life that grows on vertical rock here (Rhodactis / Amplexidiscus form dense aggregations on hard
// substrate incl. walls and shaded overhangs). Skin = a real face-on photo (ref/pics/mushroom, Commons, ref/CREDITS.md) cut to its disc;
// shape = a cupped disc with a ruffled rim built here. Picture light baked in: mostly emission + a little tank light (as the conch).
// Clusters: seed seats >= 0.9 m apart, 3-7 discs within 0.35 m, radius 0.06-0.15 m, along the wall normal; none near the cave or a colony.
// ?nomush = off, ?mush=<clusters>.
async function placeMushrooms() {
  const Bm = await fetch(`models/coral/${RF('baserock')}_seats.json`).then((r) => r.json()), T = bommiePlacement(); if (!T || !Bm.seats) return;
  // v3 (owner: "looks artificial" -> rebuilt): skin = the TOP panel of a Chrome-Gemini reference sheet (ref/pics/mushroom/gem_sheet.jpg,
  // even light, so the TANK lights it, not the photo); shape = a solid disc from the SIDE panel's traced profile (models/coral/mush_g.json:
  // upper surface + underside, raised rim) with a gentle 5-lobe ruffle; each disc its own small hue / brightness shift; discs touch, never overlap.
  const tl = new THREE.TextureLoader(), tex = await tl.loadAsync('models/coral/mush_g.png'), PF = await fetch('models/coral/mush_g.json').then((r) => r.json());
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; const texs = [tex];
  const prof = (arr, r) => { const f = Math.min(1, r / PF.r[PF.r.length - 1]) * (PF.r.length - 1), k = Math.min(PF.r.length - 2, Math.floor(f)), t = f - k; return arr[k] * (1 - t) + arr[k + 1] * t; };
  // LIVING DISCS (2026-12-22, owner: 'what are these awful shapes?'): one round coin stamped everywhere -> three real outlines, lobed, with a frilled rim that lifts and folds; same triangle count
  const GEOS = []; let MZ0 = 0; for (const [p1, p2, p3, F] of [[0.4, 1.3, 2.2, 1], [2.9, 4.1, 0.6, 1.35], [5.0, 2.4, 3.9, 0.8]]) {
  const R = 5, S = 24, pos = [], uv = [], idx = [];
  for (const side of [0, 1]) { const o = pos.length / 3;   // 0 = upper surface (the picture), 1 = underside (rim colour)
    for (let i = 0; i <= R; i++) for (let j = 0; j <= S; j++) { const r = i / R, a = j / S * 6.2832, w = F * r * r * r * (0.07 * Math.sin(2 * a + p1) + 0.07 * Math.sin(5 * a + p2) + 0.045 * Math.sin(9 * a + p3)), q = 1 - r * r * (0.04 + 0.05 * Math.sin(2 * a + p2) + 0.03 * Math.sin(3 * a + p3) + 0.02 * Math.sin(9 * a + p1));
      const z = side ? prof(PF.bot, r) * 0.8 + w : prof(PF.top, r) * 0.55 + w; pos.push(Math.cos(a) * r * q, Math.sin(a) * r * q, z);
      const ur = side ? 0.93 : r * 0.97; uv.push(0.5 + 0.5 * Math.cos(a) * ur, 0.5 + 0.5 * Math.sin(a) * ur); }
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = o + i * (S + 1) + j, b = a + S + 1; if (side) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); { const N = geo.attributes.normal, r1 = S + 1; for (const o of [0, pos.length / 6]) for (let i = 0; i <= R; i++) { const A = o + i * r1, B = A + S, x = N.getX(A) + N.getX(B), y = N.getY(A) + N.getY(B), z = N.getZ(A) + N.getZ(B), l = Math.hypot(x, y, z) || 1; N.setXYZ(A, x / l, y / l, z / l); N.setXYZ(B, x / l, y / l, z / l); } }
  for (let k = 2; k < pos.length; k += 3) MZ0 = Math.max(MZ0, -pos[k] * 0.6); GEOS.push(geo); }
  const seed = (BOOT * 7919 + 17) >>> 0; let st = seed || 1; const rnd = () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296);
  const W = (q) => { const X = T.X || 1, Z = T.Z || 1, lx = q[0], ly = q[1], lz = q[2]; const nx0 = q[3] / X, ny0 = q[4] / T.K, nz0 = q[5] / Z, nl = Math.hypot(nx0, ny0, nz0);
    return { x: T.x + (lx * X * T.c + lz * Z * T.s) * T.S, y: T.y + ly * T.K * T.S, z: T.z + (-lx * X * T.s + lz * Z * T.c) * T.S, n: new THREE.Vector3((nx0 * T.c + nz0 * T.s) / nl, ny0 / nl, (-nx0 * T.s + nz0 * T.c) / nl) }; };
  const cp = cavePt(), ok = (window.MASS_DBG && window.MASS_DBG.ok) || [];
  // DENSE SURFACE SAMPLES (owner: "you have the model? So do it."): the seat file is ~10-15 cm apart on the walls, so patches came out as
  // spots (ROCK-COVER try 13). Sample the rock MESH itself, area-even, ~25 000 points, normal from its triangle.
  const SAMP = [], sample = (rockM, count, rnd) => { const out = []; rockM.updateMatrixWorld(true); const g = rockM.geometry, P = g.getAttribute('position'), I = g.index, nT = I ? I.count / 3 : P.count / 3, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), cum = new Float32Array(nT); let tot = 0;
    const vi = (t, k) => I ? I.getX(t * 3 + k) : t * 3 + k, get = (v, i) => v.fromBufferAttribute(P, i).applyMatrix4(rockM.matrixWorld);
    for (let t = 0; t < nT; t++) { get(A, vi(t, 0)); get(B, vi(t, 1)); get(C, vi(t, 2)); tot += N.subVectors(B, A).cross(C.clone().sub(A)).length() / 2; cum[t] = tot; }
    for (let k = 0; k < count; k++) { const u = rnd() * tot; let lo = 0, hi = nT - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < u) lo = m + 1; else hi = m; }
      get(A, vi(lo, 0)); get(B, vi(lo, 1)); get(C, vi(lo, 2)); let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
      const p = A.clone().multiplyScalar(1 - a - b).addScaledVector(B, a).addScaledVector(C, b), n = N.subVectors(B, A).cross(C.clone().sub(A)).normalize().clone();
      out.push({ x: p.x, y: p.y, z: p.z, n }); } return out; };
  { const rockM = scene.getObjectByName('bommie'); if (rockM) for (const q of sample(rockM, 25000, rnd)) SAMP.push(q); }
  const isWall = (w) => w.n.y > -0.05 && w.n.y < 0.55 && w.y > sandY(w.x, w.z) + 0.15 && !(cp && Math.hypot(w.x - cp[0], w.z - cp[1]) < 1.4 && !(AUTHORED && w.n.y > 0.15 && w.y > sandY(w.x, w.z) + 0.72)) &&   /* the arch's OUTER brow may carry discs, its underside never */ !(bommieTop(w.x + w.n.x * 0.06, w.z + w.n.z * 0.06) > w.y + 0.1)   /* owner 2026-11-22 (phone): "mushrooms dangling from the cave edge": the mesh samples include the arch's underside and the tunnel; only spots with open water above (TASTE 74), no face-down, cave zone 1.4 m */ && !ok.some((C) => Math.hypot(C[0] - w.x, C[1] - w.z) < C[2] + 0.12 && w.y > C[6] - 0.1 && w.y < C[6] + C[4] + 0.1);
  const walls = (SAMP.length ? SAMP : Bm.seats.map(W)).filter(isWall);
  // THE TOWER WEARS DISCS TOO (2026-12-22, owner yes to 'cover the bare tower rock'): same patches, its own samples and its own dice, so the main rock's discs stay exactly where they were
  const towerM = AUTHORED && REEF.mushTower && scene.getObjectByName('tower'); let st2 = 90210; const TW = towerM ? sample(towerM, 22000, () => ((st2 = (st2 * 1664525 + 1013904223) >>> 0) / 4294967296)) : [], tWalls = TW.filter(isWall);
  // MUSHROOM REST (2026-11-24, owner: "if you just push down things get buried and lose their shape"; tools/buried.mjs: discs p50 22 %, up to
  // 69 % inside the rock's bumps): the rock surface points under each disc (the dense samples above, 4 cm grid) give the bumps' height along
  // the disc's normal; the disc is lifted onto the highest 5 % of them (at most 3 % of the rock under it pokes through); a disc that would
  // need more than 0.6 of its radius stands on a spike: another spot.
  const MG = new Map(), mk = (x, y, z) => ((Math.floor(x / 0.04) * 73856093) ^ (Math.floor(y / 0.04) * 19349663) ^ (Math.floor(z / 0.04) * 83492791));
  for (const q of SAMP.concat(TW)) { const k = mk(q.x, q.y, q.z); (MG.get(k) || MG.set(k, []).get(k)).push(q); }
  const mushLift = (w, n, r) => { const H = []; const R = Math.ceil((r * 1.05) / 0.04);
    for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (let c = -R; c <= R; c++) { const L = MG.get(mk(w.x + a * 0.04, w.y + b * 0.04, w.z + c * 0.04)); if (!L) continue;
      for (const q of L) { const dx = q.x - w.x, dy = q.y - w.y, dz = q.z - w.z, h = dx * n.x + dy * n.y + dz * n.z, lat = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - h * h)); if (lat < r * 1.02 && Math.abs(h) < r) H.push(h); } }
    if (H.length < 6) return -1; H.sort((u, v) => u - v); const lf = Math.max(0, H[Math.floor(H.length * 0.99)] - r * 0.05 + MZ0 * r); return lf > r * 0.7 ? -1 : lf; };   // MZ0: how far the disc's underside bulges below its base plane (its own geometry)
  const NC = +(Q.get('mush') || (Q.get('big') === '0' ? 14 : 8)), seeds = [];   /* BIG (2026-12-04): 14 -> 8 patches; dozens of identical discs over the face read as dots (ROCK-COVER 'The problem') */   // CARPETS (owner: "you said it will have huge impact"): corallimorphs grow as dense patches of dozens-hundreds of touching discs, not a few scattered ones
  if (AUTHORED) { for (const [x, z, h, form, rad] of REEF.mushrooms) { const [wx, wz] = dW(x, z), wy = T.y + h; let b = null, bd = 0.6; for (const w of walls) { const d = Math.hypot(w.x - wx, w.y - wy, w.z - wz); if (d < bd) { bd = d; b = w; } } if (b) seeds.push({ ...b, form, rad }); DESIGN_LOG.push(['mush', b ? +bd.toFixed(2) : -1]); }
    if (towerM) { const ty = new THREE.Box3().setFromObject(towerM).min.y; for (const [x, z, h, form, rad] of REEF.mushTower) { const [wx, wz] = dW(x, z); let b = null, bd = 0.6; for (const w of tWalls) { const d = Math.hypot(w.x - wx, w.y - ty - h, w.z - wz); if (d < bd) { bd = d; b = w; } } if (b) seeds.push({ ...b, form, rad, on: tWalls }); DESIGN_LOG.push(['mushT', b ? +bd.toFixed(2) : -1]); } } }
  else for (let k = 0; k < 400 && seeds.length < NC && walls.length; k++) { const w = walls[(rnd() * walls.length) | 0]; if (seeds.every((s) => Math.hypot(s.x - w.x, s.y - w.y, s.z - w.z) > 0.8)) seeds.push(w); }
  const mats = texs.map((map) => underwater(new THREE.MeshStandardMaterial({ map, alphaTest: 0.4, roughness: 0.75, metalness: 0, color: new THREE.Color().setScalar(+(Q.get('mushlit') || 1.5)), emissive: new THREE.Color().setScalar(+(Q.get('mushfill') || 0.45)), emissiveMap: map })));   // tank light first; a small fill so shaded walls don't go black
  // PATCH COLOURS (owner 2026-12-21 'sparse'): each patch is one clone in a real disc colour (red / violet / blue Discosoma); the fill light takes the colour too
  const MUSH_FORM = { red: [1.75, 0.62, 0.55], violet: [1.2, 0.68, 1.6], blue: [0.62, 0.92, 1.6] };
  for (const m of mats) { const ob = m.onBeforeCompile, ck = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; m.onBeforeCompile = (sh, r) => { ob(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance *= vColor;\n#endif'); }; m.customProgramCacheKey = () => ck + 'mushcol'; }
  const allP = [], cols = [], list = [[], [], []], _q = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1), _m = new THREE.Matrix4();
  for (const s of seeds) { const n = 22 + ((rnd() * 20) | 0), PR = s.rad || 0.3 + rnd() * 0.2, FC = MUSH_FORM[s.form] || [1, 1, 1], near = (s.on || walls).filter((w) => Math.hypot(w.x - s.x, w.y - s.y, w.z - s.z) < PR).sort((u, v) => Math.hypot(u.x - s.x, u.y - s.y, u.z - s.z) - Math.hypot(v.x - s.x, v.y - s.y, v.z - s.z));   // nearest first: the patch packs outward from its centre
    for (let i = 0; i < n && near.length; i++) { const w = near.shift(), d0 = Math.hypot(w.x - s.x, w.y - s.y, w.z - s.z) / PR, r = (0.06 + 0.06 * rnd()) * (1.15 - 0.5 * d0);   // larger in the patch's middle, smaller at its edge (it spreads outward)
      if (allP.some((o) => Math.hypot(o[0] - w.x, o[1] - w.y, o[2] - w.z) < (o[3] + r) * 0.8)) { i--; continue; }
      if (CARPET_BOX && CARPET_BOX.distanceToPoint(_sv.set(w.x, w.y, w.z)) < r + 0.06) { i--; continue; }   // not into the carpet anemone   // touch, never overlap (v1 stacked like coins)
      allP.push([w.x, w.y, w.z, r]);
      const nn = w.n.clone().add(new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.2)).normalize();   // lie on the wall (0.5 stood them off it)
      _q.setFromUnitVectors(_z, nn).multiply(new THREE.Quaternion().setFromAxisAngle(_z, rnd() * 6.283));
      cols.push(new THREE.Color(1 + (rnd() - 0.5) * 0.14, 1 + (rnd() - 0.5) * 0.08, 1 + (rnd() - 0.5) * 0.14).multiplyScalar(0.85 + rnd() * 0.3).multiply(new THREE.Color(...FC))); const lf = mushLift(w, nn, r); if (lf < 0) { allP.pop(); cols.pop(); i--; continue; }   // REST (2026-11-24): on the bumps under it, not sunk into them
      _m.compose(new THREE.Vector3(w.x + nn.x * (r * 0.05 + lf), w.y + nn.y * (r * 0.05 + lf), w.z + nn.z * (r * 0.05 + lf)),   /* lifted off the wall: sunk, a bulging wall cut discs into C shapes (mush2) */ _q, new THREE.Vector3(r, r, r)); list[allP.length % 3].push([_m.clone(), cols[cols.length - 1]]); } }
  list.forEach((L, t) => { if (!L.length) return; const im = new THREE.InstancedMesh(GEOS[t], mats[0], L.length); L.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); }); im.castShadow = false; im.receiveShadow = true; im.name = 'mushrooms'; scene.add(im); });
  window.MUSH_DBG = { walls: walls.length, clusters: seeds.length, discs: allP.length };
  MUSH_PTS = allP;   // zoanthid mats keep off the mushroom discs
}

// QUEEN CONCH x2 (owner 2026-11-20: "put this in twice, different angles, good viewing angles"). The video's big pink-lipped shell:
// Hunyuan3D-2mv shape from Gemini's front picture, painted from 5 Gemini views by tools/view_paint.py (CORALS-NEXT.md). Its own
// photo skin, not the scan colour tables, under the tank's water treatment. On the sand just off the bommie foot, lip turned to
// the orbit ring (aperture = model +Z), so the camera meets each one as it goes round. ?noconch = off.
const CONCH_FILL = 0.4, CONCH_EXPOSE = true, CONCH_P50 = 0.418, NESTLE = !Q.has('conchold');   // NESTLE: ?conchold = the old most-pixels spot search   // set by measurement (CORALS-NEXT 2026-11-21 conch colour)
// SOLID PLACEMENT (2026-11-23, owner: "a lot of things grow into each other, particularly shells ... things shouldn't cut into each other").
// tools/overlap.mjs measured: conchs 13-28 % inside the rock foot, an anemone sat ON a conch (67 % of the shell inside it), anemones up to
// 18 % inside white bushes / finger / table corals. Cause: each piece was tested by its CENTRE against the colonies' base circles only.
// Now a candidate is tested by ~250 points of its own surface against the rock (below its surface, outside the cave), every kept colony's
// hull (base radius low, crown radius high, up to its top) and every piece already placed (SOLIDS: conch, anemone, carpet spheres).
const SOLIDS = [], _sv = new THREE.Vector3(); let CARPET_BOX = null; let MUSH_PTS = [], ZOA = null;   // the carpet's box (mushroom discs keep off it: owner 2026-11-24 'a mushroom cutting into it')
const _hullR = (o, y) => { const t = Math.min(1, Math.max(0, ((y - o[6]) / Math.max(o[4], 0.05) - 0.25) / 0.2)); return o[2] + (o[3] - o[2]) * t * t * (3 - 2 * t); };
function solidHits(m, geo, rock = true) {   // share of m's surface points inside something solid (m.matrixWorld must be current)
  const P = geo.attributes.position, step = Math.max(1, Math.floor(P.count / 250)), ok = (window.MASS_DBG && window.MASS_DBG.ok) || []; let n = 0, bad = 0;
  for (let i = 0; i < P.count; i += step) { _sv.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); n++;
    if (rock && bommieTop(_sv.x, _sv.z) > _sv.y + 0.015) { bad++; continue; }
    { const C = ok.find((C) => _sv.y >= C[6] && _sv.y <= C[6] + C[4] && Math.hypot(_sv.x - C[0], _sv.z - C[1]) < _hullR(C, _sv.y) * 0.9); if (C) { bad++; if (window.BTA_DBG) window.BTA_DBG['hit_' + C[5]] = (window.BTA_DBG['hit_' + C[5]] || 0) + 1; continue; } }
    { const q = SOLIDS.find((q) => q.m !== m && (q.box ? (_sl.copy(_sv).applyMatrix4(q.inv), q.box.containsPoint(_sl)) : Math.hypot(_sv.x - q.x, _sv.y - q.y, _sv.z - q.z) < q.r)); if (q) { bad++; if (window.BTA_DBG) window.BTA_DBG['hit_' + q.m.name] = (window.BTA_DBG['hit_' + q.m.name] || 0) + 1; } } }
  return n ? bad / n : 0;
}
function unsupported(m, geo, band, gap, core = 1) {   // share of m's lowest points (local height < min + band x height; within core x its half-width of its axis) with no rock / sand within `gap` m below
  if (!geo.boundingBox) geo.computeBoundingBox(); const bb = geo.boundingBox, lim = bb.min.y + band * (bb.max.y - bb.min.y), P = geo.attributes.position, step = Math.max(1, Math.floor(P.count / 1500)), cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, cr = core * Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2; let n = 0, bad = 0;
  for (let i = 0; i < P.count; i += step) { if (P.getY(i) > lim || Math.hypot(P.getX(i) - cx, P.getZ(i) - cz) > cr) continue; _sv.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); n++; if (_sv.y - fishFloor(_sv.x, _sv.z, _sv.y + 0.01) > gap) bad++; }
  return n ? bad / n : 1;
}
const addSolid = (m) => { const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()); SOLIDS.push({ m, x: c.x, y: c.y, z: c.z, r: Math.min(sz.x, sz.y, sz.z) * 0.5 + Math.max(sz.x, sz.z) * 0.1 }) };
// SHELL BOXES (2026-12-01, owner: "the conch and clam overlap, fix that"; overlap.mjs seeds 3/7/11: a conch and a clam 0.2-0.45 inside each other):
// a placed shell was only a ball of ~0.14 m for a 0.6 m long shell, so the next piece's points were tested against its middle only. Shells
// (conch, clam) now also keep their own oriented box (local bounds + 3 cm), and solidHits tests every point against it. ?solidball = old.
const _sl = new THREE.Vector3();
const addShell = (m) => { addSolid(m); { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; (window.LOWS ||= []).push({ x: m.position.x, z: m.position.z, r: Math.max(b.max.x - b.min.x, b.max.z - b.min.z) * m.scale.x * 0.45 }); } if (Q.has('solidball')) return; m.updateMatrixWorld(); m.geometry.computeBoundingBox(); const S = SOLIDS[SOLIDS.length - 1], sc = m.scale.x || 1;
  S.box = m.geometry.boundingBox.clone().expandByScalar(0.03 / sc); S.inv = m.matrixWorld.clone().invert(); };
// LYING ON THE SAND (owner 2026-11-24, 'conch shell still has terrible on the bottom side ... the underside of the lip ... make sure that
// edge is always buried in the sand'): the shell's underside is not flat (tools/conch_rest.py: upright, 68 of 108 4-cm footprint cells
// hover more than 6 cm; no tilt gets below ~50), so the flared lip floated with sand and shadow showing under it. A real lip is thick and
// rests on the ground. Here the underside is draped onto the ground: a smoothed map of the lowest surface over each 3 cm cell, and every
// point within 8 cm above that surface comes down by the cell's hover (fading to none above), where the hover is under 12 cm (lip, body
// edge; the spire and knobs stay as they are). The lowest band is then buried in the sand (placeConchs, CONCH_BURY).
function drapeShell(geo, mPerUnit) {
  const P = geo.attributes.position, bb = geo.boundingBox, cell = 0.03 / mPerUnit, LMAX = 0.12 / mPerUnit, FADE = 0.08 / mPerUnit;
  const nx = Math.ceil((bb.max.x - bb.min.x) / cell) + 3, nz = Math.ceil((bb.max.z - bb.min.z) / cell) + 3, low = new Float32Array(nx * nz).fill(Infinity);
  const ci = (x) => (x - bb.min.x) / cell + 1, cj = (z) => (z - bb.min.z) / cell + 1;
  for (let i = 0; i < P.count; i++) { const k = Math.round(ci(P.getX(i))) * nz + Math.round(cj(P.getZ(i))); low[k] = Math.min(low[k], P.getY(i) - bb.min.y); }
  let L = low; for (let pass = 0; pass < 2; pass++) { const O = new Float32Array(nx * nz).fill(Infinity);   // 3x3 smoothing of the cells that hold shell
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (!isFinite(L[i * nz + j])) continue; let sm = 0, n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const v = L[(i + a) * nz + j + b]; if (i + a >= 0 && i + a < nx && j + b >= 0 && j + b < nz && isFinite(v)) { sm += v; n++; } } O[i * nz + j] = sm / n; }
    L = O; }
  const at = (x, z) => { const fx = ci(x), fz = cj(z), i0 = Math.floor(fx), j0 = Math.floor(fz), tx = fx - i0, tz = fz - j0; let sm = 0, w = 0;
    for (const [a, b, ww] of [[0, 0, (1 - tx) * (1 - tz)], [1, 0, tx * (1 - tz)], [0, 1, (1 - tx) * tz], [1, 1, tx * tz]]) { const v = L[(i0 + a) * nz + j0 + b]; if (isFinite(v)) { sm += v * ww; w += ww; } } return w ? sm / w : 0; };
  for (let i = 0; i < P.count; i++) { const h0 = at(P.getX(i), P.getZ(i)); if (!(h0 > 0)) continue; const d = P.getY(i) - bb.min.y - h0;
    const w = (1 - THREE.MathUtils.smoothstep(d, 0, FADE)) * (1 - THREE.MathUtils.smoothstep(h0, LMAX * 0.6, LMAX)); if (w > 0) P.setY(i, P.getY(i) - h0 * w); }
  P.needsUpdate = true;
}
const BTA_W = (Q.get('btaw') || '0.42,0.38').split(',').map(Number);   // 2026-11-24 ratios (tools/ratios.mjs): the anemone drew 1.75-1.97 emperor lengths across vs the video's 1.15 (ref/frames/t16 x 1045-1200 vs the emperor 135 px); was 0.72 / 0.64
const BTA_BAND = +(Q.get('btaband') || 0.25), BTA_FLOAT = +(Q.get('btafl') || 0.06), BTA_RENDERS = +(Q.get('btarenders') || 45);
const CONCH_BURY = +(Q.get('conchbury') || 0.05), CONCH_TILT = '-45,0';   // tools/conch_rest.py: upright 48 footprint cells hovered > 12 cm (the lip wing in the air), -45 deg 22, and those the drape brings down
function sandShade(wg, len, at) {   // the soft dark under a shell lying on the sand
      const P = wg.attributes.position, low = [], R = 0.2 * len + 0.02, n = 20, ext = len * 0.62 + R, pg = new THREE.PlaneGeometry(2 * ext, 2 * ext, n, n).rotateX(-Math.PI / 2), Q2 = pg.attributes.position, C = new Float32Array(Q2.count * 4), v = _sv;
      for (let i = 0; i < P.count; i += 2) { v.fromBufferAttribute(P, i); const h = v.y - sandY(v.x, v.z); if (h > -0.03 && h < R) low.push(v.x, Math.max(0, h), v.z); }
      for (let i = 0; i < Q2.count; i++) { const x = Q2.getX(i) + at.x, z = Q2.getZ(i) + at.z; let e = R * R; for (let j = 0; j < low.length; j += 3) { const a = low[j] - x, b = low[j + 1], c = low[j + 2] - z, q = a * a + b * b + c * c; if (q < e) e = q; } e = Math.sqrt(e) / R; Q2.setXYZ(i, x, sandY(x, z) + 0.007, z); C[i * 4 + 3] = 0.8 * (1 - e) * (1 - e); }
      { const I = pg.index.array, J = []; for (let i = 0; i < I.length; i += 3) if (C[I[i] * 4 + 3] + C[I[i + 1] * 4 + 3] + C[I[i + 2] * 4 + 3] > 0.01) J.push(I[i], I[i + 1], I[i + 2]); pg.setIndex(J); }   // only where there is shade
      pg.setAttribute('color', new THREE.BufferAttribute(C, 4)); return pg; }
const CONCH_SHADE = [];
async function placeConchs(soloOnly) {   // soloOnly: return the tank's conch (0.60 m, its material) unplaced (creature viewer)
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { PHONE: ph_ } = await import('./phone.js'), c2_ = V2 && Q.get('conch2') !== '0', cn_ = `models/coral/${c2_ ? 'conch2' : 'conch1'}${ph_ ? '_ph' : ''}`;   /* 2026-12-29: conch2 = one real shell, shape and skin from the same photo (builds/conch2/ROUTE.md) */   // phone twin 2026-12-21: the shell's 2048 paint was 21 MB of phone memory
  const L = new GLTFLoader(), g = await L.loadAsync(cn_ + '.glb').catch(() => L.loadAsync(cn_ + '.wasm'));
  let mesh = null; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
  const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  { const [tx, tz] = (Q.get('conchtilt') || (c2_ ? '0,0' : CONCH_TILT)).split(',').map((v) => +v * Math.PI / 180); geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tx, 0, tz, 'ZYX'))); }   // RESTING POSE (owner 2026-11-24: lip underside / hovering shell): tilted so the shell lies on the sand (tools/conch_rest.py), then the lowest band is buried below
  geo.computeBoundingBox(); if (!c2_ && Q.get('conchdrape') !== '0') drapeShell(geo, 0.6 / Math.max(geo.boundingBox.max.x - geo.boundingBox.min.x, geo.boundingBox.max.z - geo.boundingBox.min.z)); geo.computeBoundingBox(); geo.computeBoundingSphere(); const bb = geo.boundingBox;
  const map = mesh.material.map; map.anisotropy = 4;
  // LOOK (owner 2026-11-21: "looks a bit flat ... can it look more impressive?"): conch1_aor.png (tools/conch_bake.py + pack in
  // CORALS-NEXT.md) R = ambient occlusion baked on the shell (dark mouth, creases), G = roughness (glossy pink lip / aperture
  // 0.22, matte back 0.62). ?conchao= / ?conchk= test overrides.
  const aor = await new THREE.TextureLoader().loadAsync(`models/coral/conch${c2_ ? 2 : 1}_aor.png`); aor.flipY = false; aor.colorSpace = THREE.NoColorSpace;
  const FILL = +(Q.get('conchfill') || CONCH_FILL);
  const mkMat = () => underwater(new THREE.MeshStandardMaterial({ map, side: c2_ ? THREE.DoubleSide : THREE.FrontSide, roughness: 1, roughnessMap: aor, aoMap: aor, aoMapIntensity: +(Q.get('conchao') || 1), metalness: 0,
    emissiveMap: map, emissive: new THREE.Color(1, 1, 1).multiplyScalar(FILL) }), { fl: 0 });   // sand-bounce fill in the paint's own colour (one material per shell: own exposure)
  const len0 = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z), [cx, cz] = ROOM_C;
  if (soloOnly) { const m = new THREE.Mesh(geo, mkMat()), s = 0.60 / len0; m.scale.setScalar(s); m.position.y = -bb.min.y * s; return { m, FILL }; }
  // SPOTS, chosen at each boot by what the tank REALLY draws (owner 2026-11-20: "put this in twice, different angles ... make sure
  // they are good viewing angles"). The bommie is re-rolled every boot and no fixed spot was visible on all of 4 test layouts, and
  // stand-in cameras / CPU rays / render-target probes all disagreed with the screen (CORALS-NEXT.md). So: the real camera is put in
  // orbit ('tank') mode at the shell's camera angle and settled with the real updateCamera(); each candidate spot on the open sand
  // to the SIDE of the reef (straight ahead is the crowded reef foot) is drawn to the real canvas with the shell shown and hidden,
  // and the pixels that change in a window round it are counted. Most pixels, centred in the lower-middle of the frame, wins.
  // 2 shells x 36 spots x 2 draws behind the loading screen. [camera angle, extra turn (0 = lip square to it), shell length m]
  const mode0 = cam.mode, yaw0 = cam.orbitYaw, pitch0 = cam.orbitPitch, gl = renderer.getContext(), sph = new THREE.Sphere();
  geo.computeBoundingSphere();
  const fishVis = R_hideFish();
  const placed = [], pr0 = renderer.getPixelRatio(); renderer.setPixelRatio(pr0 * +(Q.get('conchres') || 0.25)); renderer.setSize(innerWidth, innerHeight, false);   // the search draws at quarter resolution (counts are per million pixels; DESKTOP LOAD 2026-11-24: half resolution took ~3.3 s of the PC's load)
  // each shell has its own half of the orbit (the camera circles, so any angle on it gets seen): 4 camera angles each
  for (const [cas, turn, len, dz] of AUTHORED ? REEF.conchs.map(([x, z, len, yaw]) => [[bommiePlacement().a + Math.atan2(x, z)], 0, len, [x, z, yaw]]) : [[[0.8, 0.8 + Math.PI / 4, 0.8 - Math.PI / 4, 0.8 + Math.PI / 2], 0.35, 0.60], [[0.8 + Math.PI, 0.8 + Math.PI * 1.25, 0.8 + Math.PI * 0.75, 0.8 + Math.PI * 1.5], -0.35, 0.55]]   /* lip to the camera, mirrored (was -0.9: showed its back) */) {
    const s = len / len0, m = new THREE.Mesh(geo, mkMat()); m.scale.setScalar(s); m.castShadow = true; m.receiveShadow = Q.get('conchrs') === '1'; m.name = 'conch';   /* 2026-11-21: self-shadow turned the mouth pure black (render p10 0.008 vs video 0.079) */
    const W = renderer.domElement.width, H = renderer.domElement.height; let best = null; scene.add(m);
    if (dz) { m.rotation.y = bommiePlacement().a + dz[2] * Math.PI / 180; const P = geo.attributes.position, lim = bb.min.y + CONCH_BURY * (bb.max.y - bb.min.y);
      DESIGN_LOG.push(['conch', designSeat(dz[0], dz[1], (x, z) => { const y = sandY(x, z); if (bommieTop(x, z) > y + 0.05) return false; m.position.set(x, y - bb.min.y * s - 0.015, z); m.updateMatrixWorld();
        let up = -Infinity; for (let i = 0; i < P.count; i += 3) { if (P.getY(i) > lim) continue; _sv.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); up = Math.max(up, _sv.y - sandY(_sv.x, _sv.z)); } if (up > -0.005) { m.position.y -= up + 0.005; m.updateMatrixWorld(); }
        m.position.y -= (c2_ ? +(Q.get('conchbed') || 0.2) : REEF.conchBed) * (bb.max.y - bb.min.y) * s; m.updateMatrixWorld();   // bedded in the sand
        { const g2 = geo.clone(), Q2 = g2.attributes.position, N2 = g2.attributes.normal, inv = m.matrixWorld.clone().invert(), n_ = new THREE.Vector3(); let k = 0;   // the gravel poked up through the shell's own floor (owner 2026-12-21 'unsightly specks'): inside points lie just over the sand
          for (let i = 0; i < Q2.count; i++) { n_.fromBufferAttribute(N2, i); if (n_.y < 0.05) continue; _sv.fromBufferAttribute(Q2, i).applyMatrix4(m.matrixWorld); const h = sandY(_sv.x, _sv.z) + 0.012; if (_sv.y < h && _sv.y > h - 0.09) { _sv.y = h; _sv.applyMatrix4(inv); Q2.setXYZ(i, _sv.x, _sv.y, _sv.z); k++; } }
          if (k) m.geometry = g2; }
        if (solidHits(m, geo) > 0.02) return false; best = { sc: 1, n: 1, pos: m.position.clone(), rot: m.rotation.y, ca: cas[0] }; return true; })]); }
    else for (const ca of cas) {
    cam.mode = 'tank'; for (let i = 0; i < 70; i++) { cam.orbitYaw = ca; cam.orbitPitch = 0.12; updateCamera(1 / 30, i / 30); } camera.updateMatrixWorld();
    // FASTER LOAD (owner 2026-11-22: "takes too long to fill the tank"; this search was 17 of the 20 s): the frame WITHOUT the shell is
    // drawn once per camera angle (it never changes), and the grid is 5 x 3 spots a side (was 10 x 5): 1600 -> ~250 draws
    m.visible = false; renderer.render(scene, camera); const FULL = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, FULL);
    for (const side of [1, -1]) for (let off = 0.2; off <= 1.41; off += 0.3) for (const dr of (NESTLE ? [0.08, 0.22, 0.38, 0.55] : [0.15, 0.5, 1.0, 1.4])) {   // round 28: + 1.4 m (the foot band is full of corals on the new rock)   // narrow phone frames: their only sand in view is near-ahead, right at the foot
      const a = ca + side * off, r = footAt(a) + dr, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, y = sandY(x, z);
      if (bommieTop(x, z) > y + 0.05) continue;   // open sand only
      if (NESTLE) { const cp = cavePt(); if (cp && Math.hypot(x - cp[0], z - cp[1]) < 1.3) continue; if (placed.some((o) => Math.hypot(o.position.x - x, o.position.z - z) < 2.5)) continue; }   // never on the open sand before the cave; the other shell on another side
      { const ok = window.MASS_DBG && window.MASS_DBG.ok; if (ok && ok.some((C) => Math.hypot(C[0] - x, C[1] - z) < C[2] + len * 0.35)) continue; }   /* round 28: len x0.6 + 0.1 blocked every spot once corals filled the new rock's foot */   // owner 2026-11-22 ("corals growing out of the shell"): never on a kept colony's footprint
      m.position.set(x, y - bb.min.y * s - 0.015, z); m.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z) + turn; m.updateMatrixWorld();
      { const P = geo.attributes.position, lim = bb.min.y + CONCH_BURY * (bb.max.y - bb.min.y); let up = -Infinity; for (let i = 0; i < P.count; i += 3) { if (P.getY(i) > lim) continue; _sv.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); up = Math.max(up, _sv.y - sandY(_sv.x, _sv.z)); } if (up > -0.005) { m.position.y -= up + 0.005; m.updateMatrixWorld(); } }   // LIP EDGE BURIED (owner 2026-11-24, again: 'conch shell still has terrible on the bottom side ... the underside of the lip ... make sure that edge is always buried in the sand'): every point of the shell's lowest 12 % sits under the sand at its own spot (slope included), so the lip's underside is never seen
      if (solidHits(m, geo) > 0.02) continue;   // SOLID PLACEMENT: no part of the shell in the rock, a coral or another piece
      sph.copy(geo.boundingSphere).applyMatrix4(m.matrixWorld); const c = sph.center.clone().project(camera); if (c.z > 1 || Math.abs(c.x) > 1 || Math.abs(c.y) > 1) continue;
      const pxr = Math.max(4, sph.radius / camera.position.distanceTo(sph.center) / Math.tan(camera.fov * Math.PI / 360) * H / 2 * 1.3);
      const x0 = Math.max(0, Math.floor((c.x + 1) / 2 * W - pxr)), y0 = Math.max(0, Math.floor((c.y + 1) / 2 * H - pxr)), w = Math.min(W - x0, Math.ceil(2 * pxr)), h = Math.min(H - y0, Math.ceil(2 * pxr));
      if (w < 2 || h < 2) continue;
      const A = new Uint8Array(w * h * 4), B = new Uint8Array(w * h * 4);
      m.visible = true; renderer.render(scene, camera); gl.readPixels(x0, y0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, A);
      for (let yy = 0; yy < h; yy++) B.set(FULL.subarray(((y0 + yy) * W + x0) * 4, ((y0 + yy) * W + x0 + w) * 4), yy * w * 4);
      let n = 0, lum = 0; for (let q = 0; q < A.length; q += 4) if (Math.abs(A[q] - B[q]) + Math.abs(A[q + 1] - B[q + 1]) + Math.abs(A[q + 2] - B[q + 2]) > 30) { n++; lum += (0.2126 * A[q] + 0.7152 * A[q + 1] + 0.0722 * A[q + 2]) / 255; }
      const lit = n ? Math.min(1, lum / n / 0.42) ** 2 : 0;   // 2026-11-21: a shell in the reef's shadow reads as a dark lump; the video's shell median is 0.42
      const cy = (c.y + 1) / 2, cxx = (c.x + 1) / 2, mid = cy >= 0.15 && cy <= 0.6 && cxx >= 0.12 && cxx <= 0.88;   // y from the bottom
      // NESTLED, NOT STREWN (2026-11-22, owner: "the seashells are strewn about, that can't be right"): the old score (most pixels, x3 near the
      // frame centre) pulled both shells into the middle of the open foreground sand. In the video the one conch lies against the reef's
      // foot beside the corals (ref/frames t3-t28, front left). Now visibility only has to pass (n), and the spot scores by how snugly it
      // sits: close to the rock foot (dr) and beside a kept colony on the sand (gap to its footprint under 0.5 m).
      let nest = 1; if (NESTLE) { const ok = window.MASS_DBG && window.MASS_DBG.ok || []; let gap = 9; for (const C of ok) { const g = Math.hypot(C[0] - x, C[1] - z) - C[2] - len * 0.35; if (g < gap) gap = g; } nest = (1 / (0.25 + dr)) * (gap < 0.5 ? 2 : 1) * (cy < 0.6 ? 1 : 0.3); }
      const sc = NESTLE ? (n / (W * H) * 1e6 > 900 ? nest : 0) : n * (CONCH_FILL ? 1 : lit) * (mid ? 3 : 1) / (W * H) * 1e6;   // with the fill on, no lit term: spots must not move when the paint changes   // per million pixels: same rule on phone and PC
      if (n > 0 && sc > 0 && (!best || sc > best.sc)) best = { sc, n, pos: m.position.clone(), rot: m.rotation.y, ca };
    }
    }
    if (!best) { scene.remove(m); console.warn('conch: no visible spot on this half of the orbit'); continue; }
    m.position.copy(best.pos); m.rotation.y = best.rot; m.visible = true; m.userData.px = best.n; m.userData.view = best.ca; placed.push(m); m.updateMatrixWorld(); addShell(m); if (c2_) CONCH_SHADE.push(sandShade(m.geometry.clone().applyMatrix4(m.matrixWorld), len, m.position));
    // EXPOSURE TO THE VIDEO (2026-11-21, owner "let's ace the color"): spots differ in light (two shells on seed 7: median 0.59 vs
    // 0.26 on screen), the video's shell reads 0.418 (ref/target/helmet.png, coral_match p50). Measured at the shell's own view, 2 steps.
    if (CONCH_EXPOSE && !Q.has('conchraw')) {
      cam.mode = 'tank'; for (let i = 0; i < 70; i++) { cam.orbitYaw = best.ca; cam.orbitPitch = 0.12; updateCamera(1 / 30, i / 30); } camera.updateMatrixWorld();
      const A = new Uint8Array(W * H * 4), B = new Uint8Array(W * H * 4); let g = 1;
      for (let it = 0; it < 4; it++) {
        m.visible = true; renderer.render(scene, camera); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, A);
        m.visible = false; renderer.render(scene, camera); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, B); m.visible = true;
        const hist = new Uint32Array(256), on = new Uint8Array(W * H); let n = 0;
        for (let q = 0, i = 0; q < A.length; q += 4, i++) on[i] = Math.abs(A[q] - B[q]) + Math.abs(A[q + 1] - B[q + 1]) + Math.abs(A[q + 2] - B[q + 2]) > 30 ? 1 : 0;
        const e = Math.max(2, Math.round(H / 240));   // inside only (rim pixels mix in the background), as tools/coral_match.py measures the video
        for (let y = e; y < H - e; y++) for (let x = e; x < W - e; x++) { const i = y * W + x; if (!on[i] || !on[i - e] || !on[i + e] || !on[i - e * W] || !on[i + e * W]) continue;
          const q = i * 4; hist[Math.min(255, Math.round(0.2126 * A[q] + 0.7152 * A[q + 1] + 0.0722 * A[q + 2]))]++; n++; }
        if (n < 50) break;
        let c = 0, med = 0; for (; med < 256; med++) { c += hist[med]; if (c >= n / 2) break; }
        g = THREE.MathUtils.clamp(g * Math.pow(CONCH_P50 / Math.max(med / 255, 0.02), 2.2), 0.2, 3); m.material.color.setScalar(g); m.material.emissive.setScalar(FILL * g);
        m.userData.med = med / 255;
      }
      m.userData.gain = g;
    }
  }
  renderer.setPixelRatio(pr0); renderer.setSize(innerWidth, innerHeight, false); fishVis();
  cam.mode = mode0; cam.orbitYaw = yaw0; cam.orbitPitch = pitch0;
}


// SEASHELLS (owner 2026-12-24: 'add a few more cool seashells'; v270, builds/shells270/ROUTE.md): nautilus, murex, tiger cowrie, auger. One glb, one picture, all of them ONE mesh = one draw.
// Placed last, so no coral ever moves for them. Each lies on the slope of the sand at its spot, part of it sunk in. ?noshells = off
const SHELL_LIE = { nautilus: [0, 0], murex: [80, -38], cowrie: [0, -90], auger: [0, 90] };   // turn about z, then x, that lays it down: murex across, its mouth toward the viewer; cowrie and auger on their mouths
const SMALL = {}, joinSmall = () => { if (!SMALL.geo || !SMALL.mat || SMALL.done) return; SMALL.done = 1; for (const g of SMALL.geo) { const m = new THREE.Mesh(g, SMALL.mat); m.name = 'smallshells'; scene.add(m); } };   // the little shells among the debris wear the big shells' picture
async function placeShells() {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'), { mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js'), { PHONE: ph_ } = await import('./phone.js');
  const L = new GLTFLoader(), nm = `models/coral/shells1${ph_ ? '_ph' : ''}`, g = await L.loadAsync(nm + '.glb').catch(() => L.loadAsync(nm + '.wasm')), G = {}; let map = null; g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => { if (o.isMesh) { map = o.material.map; const k = Object.keys(SHELL_LIE).find((n) => o.name.startsWith(n)); G[k] = o.geometry.clone().applyMatrix4(o.matrixWorld); } }); map.anisotropy = 4;
  const parts = [], shade = [], side = [], D = Math.PI / 180, nx = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  for (const [kind, x0, z0, len, yaw, lean, bury] of REEF.shells) {
    const geo = G[kind].clone().applyMatrix4(new THREE.Matrix4().makeRotationZ(SHELL_LIE[kind][0] * D)).applyMatrix4(new THREE.Matrix4().makeRotationX(SHELL_LIE[kind][1] * D)); if (lean) geo.applyMatrix4(new THREE.Matrix4().makeRotationX(lean * D)); geo.computeBoundingBox(); const bb = geo.boundingBox, h = bb.max.y - bb.min.y;
    geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); geo.computeBoundingBox(); geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo); m.name = 'shell'; m.scale.setScalar(len);
    const off = designSeat(x0, z0, (x, z) => { const y = sandY(x, z), e = len * 0.35; if (bommieTop(x, z) > y + 0.05) return false; nx.set(sandY(x - e, z) - sandY(x + e, z), 2 * e, sandY(x, z - e) - sandY(x, z + e)).normalize();
      m.quaternion.setFromUnitVectors(up, nx).multiply(new THREE.Quaternion().setFromAxisAngle(up, bommiePlacement().a + yaw * D)); m.position.set(x, y, z).addScaledVector(nx, -bury * h * len); m.updateMatrixWorld(); return solidHits(m, geo) <= 0.02; });
    DESIGN_LOG.push(['shell ' + kind, off]); (window.SHELLS_AT = window.SHELLS_AT || []).push([kind, off, +m.position.x.toFixed(2), +m.position.z.toFixed(2)]); if (off < 0) { console.warn('shell: no room', kind); continue; }
    addShell(m); const wg = geo.clone().applyMatrix4(m.matrixWorld); netSolid(wg.attributes.position.array); parts.push(wg); side.push((x0 > 0 ? 1 : 0) + (z0 > 0 ? 2 : 0));
    { // soft shade where it meets the sand: every sand point darkened by how near the shell's own underside is (worked out once)
      shade.push(sandShade(wg, len, m.position)); }
  }
  for (const g of CONCH_SHADE.splice(0)) { shade.push(g); side.push(side.length ? side[0] : 0); }   // the conchs' shade rides in the shells' own draw
  if (!parts.length) return; const k = +(Q.get('shellk') || 0.62);
  const mat = underwater(new THREE.MeshStandardMaterial({ map, roughness: 0.42, metalness: 0, emissiveMap: map, emissive: new THREE.Color(1, 1, 1).multiplyScalar(CONCH_FILL * k) }), { fl: 0 }); mat.color.setScalar(k); SMALL.mat = mat; joinSmall();
  const smat = underwater(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { fl: 0 });
  for (let q = 0; q < 4; q++) { const P = parts.filter((_, i) => side[i] === q); if (!P.length) continue;   // one mesh a quarter of the reef: the quarters behind the camera are skipped
    const g1 = mergeGeometries(P), g2 = mergeGeometries(shade.filter((_, i) => side[i] === q)); g1.computeBoundingSphere(); g2.computeBoundingSphere();
    const m = new THREE.Mesh(g1, mat), sm = new THREE.Mesh(g2, smat); m.name = 'shells'; m.castShadow = true; m.receiveShadow = false; sm.name = 'shellshade'; scene.add(m, sm); }
}


// CAVE ROCK (owner 2026-11-22: "build me the cave"; route R4 in PICTURE-TO-3D.md): one live-rock boulder with a cave, our own solid
// = visual hull of 5 Gemini views (ref/pics/cave/, motion/cave_turn_prompt.txt) with the cave carved back from the mouth Gemini drew
// (tools/cave_build.py), painted from the same 5 pictures (tools/view_paint.py), tiers models/coral/cave.glb (14 k) / cave_mid.glb (3 k).
// Size from the video by ratio: the cave mouth is ~1.7 emperor lengths wide at 0 s (160 vs 95 px) = 0.85 m; mouth = 0.45 of the rock's
// width -> rock 1.9 m wide. Exposure solved like the conch: lit rock face in the video reads p50 0.44 (brow / left wall at 0 s), the
// whole rock incl. its shaded walls and cave ~0.40 (CAVE_P50). Not placed in the tank yet (owner: placement is the next job).
// Exposure (owner 2026-11-22 "skin very blurry": a median solve let the black cave drag the gain up and blew the lit rock to white): match the
// BRIGHT end instead, our p90 = the video cave face's p90 0.648 (box 540-880 x 380-640 at 0.5 s minus fish/coral; its p50 0.30).
// Light: the Gemini pictures already hold their light; full tank sun on top lit them twice (harsh white tops, owner "blurry" look) ->
// mostly emission (FILL) with a little tank light (LIT), as THE METHODS rule 0 says.
const CAVE_FILL = 0.8, CAVE_LIT = 0.3, CAVE_P50 = 0.648, CAVE_Q = 0.9, CAVE_W = 1.9;
// CARPET ANEMONE v2 (2026-11-23, owner: "use gemini and our methods (pick the best one!) to make the green carpet leaf thingy. the carpet
// look will obviously be a hi res texture and not polygons. make it look spectacular"). Route R2 PART PICTURE (PICTURE-TO-3D.md): one Chrome-
// Gemini picture of the video's carpet, face-on on plain grey (ref/pics/carpet/gem_face_v1.png) -> tools/carpet_face.py -> skin with its own
// outline as alpha (models/coral/carpet2.png, colour matched to the video crop), a normal map from the picture's own tentacle tips
// (carpet2_n.png) and a fine grain tile for close-ups (carpet2_det.png). Geometry = a thin sheet cut to that outline (~4 k tris): a shallow
// cup, a slow wave round the rim and the one deep fold either side of the notch, as in the video frame (ref/target/carpet.png). It sits on
// the base rock's FRONT FACE left of the cave, facing the opening view and tipped back ~25 deg, like the video's (t16: on the rock, centre-left).
// Size by the video's ratio: carpet ~2.2 emperor lengths wide (t16: ~260 px vs the emperor's ~120 px) -> CARPET_W m. ?carpet2=0 off,
// ?carpetw= width, ?carpetx= spot along the rock (0..1 of its length), ?carpetdet= grain strength.
let BIGS = null; /* three big visitors, src/bigs.js */ let SCHOOL = null;   // the 80 fusiliers (src/school.js)
async function placeSchool() { if (Q.get('school') === '0') return; const { buildSchool } = await import('./school.js'); const B = []; let t = -1; SCHOOL = await buildSchool({ THREE, underwater, Q, phone: PHONE, frame: bommiePlacement(), sandY, big: () => { if (++t % 30 === 0) { B.length = 0; for (const f of fish.all) if (f.home && f.size > 0.2) B.push(f); } return B; } }); if (SCHOOL) { scene.add(SCHOOL.mesh); window.SCHOOL = SCHOOL; } }
async function placeCarpet() {
  let back = false;   // the old round carpet (v4) lives on the reef's far face since 2026-12-21 (tools/carpet4_back.py)
  if (!Q.has('carpetv')) try {   // v5 = the reference's own shape (src/carpet5.js)
    const c5 = await (await import('./carpet5.js')).buildCarpet5({ THREE, underwater, phone: PHONE, Q }), T3 = bommiePlacement(); c5.body.position.set(T3.x, T3.y, T3.z); c5.body.rotation.y = T3.a; scene.add(c5.body); c5.body.updateMatrixWorld();
    addSolid(c5.body); CARPET_BOX = new THREE.Box3().setFromObject(c5.body); window.CARPET_DBG = { v: 5, tris: c5.tris, tentacles: c5.tentacles }; back = true; if (V2) return;   /* version 2: no old round carpet on the back (it was cut for the old rock) */
  } catch (e) { console.warn('carpet5', e); }
  const W0 = +(Q.get('carpetw') || 1.05), DETK = +(Q.get('carpetdet') ?? 0.55), tl = new THREE.TextureLoader();
  const [map, nmap, det] = await Promise.all(['models/coral/carpet2.png', 'models/coral/carpet2_n.png', 'models/coral/carpet2_det.png'].map((u) => tl.loadAsync(u)));
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; nmap.anisotropy = 8; det.wrapS = det.wrapT = THREE.RepeatWrapping; det.anisotropy = 4;
  // the outline: alpha of the picture at every grid vertex
  const img = map.image, cv = document.createElement('canvas'), IW = 256, IH = Math.round(256 * img.height / img.width); cv.width = IW; cv.height = IH;
  const cx2 = cv.getContext('2d', { willReadFrequently: true }); cx2.drawImage(img, 0, 0, IW, IH); const al = cx2.getImageData(0, 0, IW, IH).data;
  const alpha = (u, v) => al[(Math.min(IH - 1, Math.max(0, Math.floor((1 - v) * IH))) * IW + Math.min(IW - 1, Math.max(0, Math.floor(u * IW)))) * 4 + 3] / 255;
  const N = 72, geo = new THREE.PlaneGeometry(1, img.height / img.width, N, N), P = geo.attributes.position, UV = geo.attributes.uv;
  // shape (units of the width): mouth at the picture's slit (0.49, 0.51 from the top); notch fold = the two lobes either side of x 0.5 below it
  for (let i = 0; i < P.count; i++) {
    const u = UV.getX(i), v = 1 - UV.getY(i), dx = u - 0.49, dy = v - 0.5, r = Math.min(1.2, Math.hypot(dx, dy) / 0.46), th = Math.atan2(dy, dx);
    let z = 0.085 * r * r + 0.035 * r * r * r * Math.sin(5 * th + 1.1);                                                           // cup + rim wave
    const fold = Math.exp(-Math.pow((Math.abs(u - 0.5) - 0.06) / 0.07, 2)) * THREE.MathUtils.smoothstep(v, 0.52, 0.8);       // lobes beside the notch curl up
    z += 0.075 * fold;
    P.setZ(i, z);
  }
  // drop triangles outside the outline
  const I = geo.index, keep = [];
  for (let t = 0; t < I.count; t += 3) { const a = I.getX(t), b = I.getX(t + 1), c = I.getX(t + 2); if (Math.max(alpha(UV.getX(a), UV.getY(a)), alpha(UV.getX(b), UV.getY(b)), alpha(UV.getX(c), UV.getY(c))) > 0.05) keep.push(a, b, c); }
  geo.setIndex(keep); geo.computeVertexNormals(); geo.computeTangents && geo.attributes.normal && geo.index && geo.computeTangents();
  const mat = underwater(new THREE.MeshStandardMaterial({ map, normalMap: nmap, normalScale: new THREE.Vector2(1, 1), roughness: 0.8, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide,
    color: new THREE.Color(1.12, 1.0, 0.95).multiplyScalar(+(Q.get('carpetlit') || 0.8)), emissiveMap: map, emissive: new THREE.Color(1.2, 1.05, 1.0).multiplyScalar(+(Q.get('carpetfill') || 0.5)) }));   /* colour SOLVED on screen vs the video crop (tools/carpetcol.py): plain white light gave hue 122 vs the video's 110 and darks 11/46/12 vs 28/56/22 (s 0.76 vs 0.61): a warm tint and more self-light (which no shadow darkens: shade gets darker, never bluer) */
  mat.alphaToCoverage = true;
  if (DETK > 0) { const ob = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { ob && ob(sh, r); sh.uniforms.cDet = { value: det };
    sh.fragmentShader = 'uniform sampler2D cDet;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  float cd_ = mix(1.0, 2.0 * texture2D(cDet, vMapUv * 4.0).r, ' + DETK.toFixed(3) + '); diffuseColor.rgb *= cd_; { float l_ = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(vec3(l_), diffuseColor.rgb, mix(0.72, 1.0, smoothstep(0.02, 0.2, l_))); }')   /* gaps between tentacles: video darks sat 0.61, ours 0.79 */
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_EMISSIVEMAP\n  totalEmissiveRadiance *= mix(1.0, 2.0 * texture2D(cDet, vEmissiveMapUv * 4.0).r, ' + DETK.toFixed(3) + '); { float l_ = dot(totalEmissiveRadiance, vec3(0.2126, 0.7152, 0.0722)); totalEmissiveRadiance = mix(vec3(l_), totalEmissiveRadiance, mix(0.72, 1.0, smoothstep(0.01, 0.12, l_))); }\n#endif'); };
    mat.customProgramCacheKey = () => 'carpet2' + DETK; }
  // v3 (owner 2026-11-23: "it's a 3d crumpled object and not a flat sheet ... other angles? push into position in blender"): the crumpled
  // shape from Gemini's pixel-aligned depth map of the same picture, built and SEATED ON THE ROCK in Blender (tools/carpet_grid.py ->
  // tools/carpet_blend.py -> models/coral/carpet3.glb, in the base rock's frame: the tank adds only the rock's position and yaw). ?carpetv=2 = the old sheet.
  if (Q.get('carpetv') !== '2') {
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'), L = new GLTFLoader(), cf_ = 'models/coral/carpet4' + (back ? 'b' : ''), g = await L.loadAsync(cf_ + '.glb').catch(() => L.loadAsync(cf_ + '.wasm'));
    let cm = null; g.scene.traverse((o) => { if (o.isMesh && !cm) cm = o; }); for (const t of [map, nmap]) { t.flipY = false; t.needsUpdate = true; }   /* glTF UVs expect unflipped textures (the skin landed upside down: notch lobes at the top) */ const g3 = cm.geometry; g3.computeVertexNormals(); if (g3.index && g3.attributes.uv) g3.computeTangents();
    // PAINT FROM ALL SIDES: the face picture only sees the front. FRONTNESS per vertex = its triangles' picture area / real area (1 = faces the
    // picture's camera, 0 = edge-on, where the picture is stretched into streaks). Edge-on parts keep the picture's own colour there (a
    // blurred mip, no streaks) and get real fur from a seamless colour tile of the same animal (carpet3_tile.png) mapped from all three
    // axes (triplanar); the relief map fades out there too. Gemini's side / top pictures disagree with the shape in detail (tools/carpet_depthfit.py) so they are not projected.
    { const P3 = g3.attributes.position, U3 = g3.attributes.uv, I3 = g3.index, n3 = P3.count, fr = new Float32Array(n3), cnt = new Float32Array(n3), rat = [], A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
      for (let t = 0; t < I3.count; t += 3) { const i = I3.getX(t), j = I3.getX(t + 1), k = I3.getX(t + 2); A.fromBufferAttribute(P3, i); B.fromBufferAttribute(P3, j); C.fromBufferAttribute(P3, k);
        const wa = B.sub(A).cross(C.sub(A)).length() / 2, ua = Math.abs((U3.getX(j) - U3.getX(i)) * (U3.getY(k) - U3.getY(i)) - (U3.getX(k) - U3.getX(i)) * (U3.getY(j) - U3.getY(i))) / 2; rat.push(wa > 1e-12 ? ua / wa : 0); }
      const med = rat.slice().sort((x, y) => x - y)[Math.floor(rat.length * 0.6)] || 1;
      for (let t = 0, q = 0; t < I3.count; t += 3, q++) { const r = Math.min(1, rat[q] / med); for (const v of [I3.getX(t), I3.getX(t + 1), I3.getX(t + 2)]) { fr[v] += r; cnt[v]++; } }
      for (let i = 0; i < n3; i++) fr[i] = cnt[i] ? fr[i] / cnt[i] : 1; g3.setAttribute('aFr', new THREE.BufferAttribute(fr, 1)); }
    const tile = await new THREE.TextureLoader().loadAsync('models/coral/carpet3_tile.png'); tile.colorSpace = THREE.SRGBColorSpace; tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.anisotropy = 4;
    const TM = new THREE.Color(91 / 255, 132 / 255, 88 / 255).convertSRGBToLinear(), TS = +(Q.get('carpettile') || 0.3), LOBEC = (() => { const c = new THREE.Color('#' + (Q.get('carpetlobec') || 'd4ab9b')); return [c.r, c.g, c.b].map((v) => v.toFixed(3)).join(','); })(),   /* pink-beige of the flap (screen colour) */ UNDER = (() => { const c = new THREE.Color('#' + (Q.get('carpetunder') || 'eadcbc')).convertSRGBToLinear(); return [c.r, c.g, c.b].map((v) => v.toFixed(4)).join(','); })()   /* the flap's UNDERSIDE (back faces): the column's beige from Gemini's side picture (140/132/104) toward the video's red-brown under the flipped lobe (hue ~22) */, FR0 = Q.get('carpetfr') || '0.55,0.95', GRZ = Q.get('carpetgraze') || '0.6,0.9', STP = Q.get('carpetsteep') || '0.3,0.6', SIDE = Q.get('carpetside') || '0.42,0.75', DISCF = (() => { const P = g3.attributes.position, I = g3.index, F = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); for (let t = 0; t < I.count; t += 3) { A.fromBufferAttribute(P, I.getX(t)); B.fromBufferAttribute(P, I.getX(t + 1)).sub(A); C.fromBufferAttribute(P, I.getX(t + 2)).sub(A); F.add(B.cross(C)); } F.normalize(); return [F.x, F.y, F.z].map((v) => v.toFixed(4)).join(','); })();   /* SEEN FROM THE SIDE = THE MARGIN (owner 2026-11-24, again 'green underside', desktop side view): the disc (92 % of its area within 37 deg of its main facing DISCF, the area-weighted normal) stands 24 deg off a rock corner; from the side one looked at its green top. A real disc is thick and fleshy: well off its facing (1 - cos > 0.42, ~55 deg) its cream margin / column shows, so the whole disc there takes the underside colour, fully by ~75 deg. ?carpetside=lo,hi */   /* FOLDS THAT FACE SIDEWAYS (vFr low: edge-on to the picture's camera, i.e. away from the disc's front) take the underside colour too */
    const ob3 = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { ob3 && ob3(sh, r); sh.uniforms.cTile = { value: tile }; sh.uniforms.cTM = { value: new THREE.Vector3(TM.r, TM.g, TM.b) };
      const NL = String.fromCharCode(10);
      sh.vertexShader = 'attribute float aFr; varying float vFr; varying vec3 vOP; varying vec3 vON; varying vec3 vDF;' + NL + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + NL + '  vFr = aFr; vOP = position; vON = normal; vDF = normalize(normalMatrix * vec3(' + DISCF + '));');
      sh.fragmentShader = 'uniform sampler2D cTile; uniform vec3 cTM; varying float vFr; varying vec3 vOP; varying vec3 vON; varying vec3 vDF;' + NL + sh.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>' + NL + '  float fw_ = smoothstep(' + FR0 + ', vFr); vec3 tw_ = pow(abs(normalize(vON)), vec3(4.0)); tw_ /= (tw_.x + tw_.y + tw_.z); vec3 q_ = vOP / ' + TS.toFixed(3) + ';' + NL
          + '  vec3 tri_ = texture2D(cTile, q_.yz).rgb * tw_.x + texture2D(cTile, q_.xz + 0.31).rgb * tw_.y + texture2D(cTile, q_.xy + 0.67).rgb * tw_.z;' + NL
          + '  vec3 cSteep_ = texture2D(map, vMapUv, 5.0).rgb * tri_ / cTM;' + NL + '  diffuseColor.rgb = mix(diffuse * cSteep_, diffuseColor.rgb, fw_); diffuseColor.a = mix(1.0, diffuseColor.a, fw_);' + NL + '  vec3 cUnder_ = vec3(' + UNDER + ') * (0.75 + 0.5 * (texture2D(cDet, vMapUv * 4.0).r - 0.5)); if (!gl_FrontFacing) diffuseColor.rgb = cUnder_;' + NL
          + '  float lobe_ = 0.0; { vec2 pu_ = vMapUv; float sx_ = (0.26 - 0.47) * (pu_.y - 0.56) - (0.97 - 0.56) * (pu_.x - 0.47); lobe_ = (1.0 - smoothstep(-0.012, 0.012, sx_)) * (1.0 - smoothstep(0.49, 0.505, pu_.x)) * smoothstep(0.55, 0.58, pu_.y);   /* ascending edges only: smoothstep(a, b) with a > b is undefined in GLSL (returned 0 here) */ }' + NL
          + '  if (gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, cUnder_ * (0.95 + 0.7 * dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) / max(dot(diffuse, vec3(0.2126, 0.7152, 0.0722)), 0.05)), lobe_ * ' + (+(Q.get('carpetlobe') ?? 0)).toFixed(3) + ');')   // THE FLAP SHOWS ITS UNDERSIDE COLOUR (owner 2026-11-24: 'The underside. ... is green not cream'; he reads the turned lobe left of the notch as the underside, as in the video): pink-beige, keeping the picture's tentacle light and dark   /* steep parts: solid (the mesh already ends at the outline) */
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + NL + '  normal = normalize(mix(nonPerturbedNormal, normal, smoothstep(' + FR0 + ', vFr)));' + NL
          + '  float gz_ = (' + (Q.get('carpetside') ? '1.0' : '0.0') + ') * (gl_FrontFacing ? 1.0 : 0.0) * max(max(smoothstep(' + GRZ + ', 1.0 - abs(dot(normalize(nonPerturbedNormal), normalize(vViewPosition)))), 1.0 - smoothstep(' + STP + ', vFr)), smoothstep(' + SIDE + ', 1.0 - max(dot(normalize(vDF), normalize(vViewPosition)), 0.0))); diffuseColor.rgb = mix(diffuseColor.rgb, cUnder_ * (0.95 + 0.7 * dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) / max(dot(diffuse, vec3(0.2126, 0.7152, 0.0722)), 0.05)), gz_);')   // SIDE VIEW = THE FLESHY MARGIN (owner 2026-11-24 desktop screenshot, carpet seen from the side: 'still something wrong with the underside of the carpet ... it's green'): the sheet has no thickness, so seen edge-on it showed only its green top at a grazing angle; a real disc's margin and column show there. Front faces seen nearly edge-on take the underside colour (?carpetgraze=lo,hi on 1 - |n.v|)
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>' + NL + '  { float l_ = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 pb_ = vec3(' + LOBEC + ') * clamp(0.45 + l_ * 1.6, 0.45, 1.15); gl_FragColor.rgb = mix(gl_FragColor.rgb, pb_, max(lobe_ * ' + (+(Q.get('carpetlobe') ?? 0)).toFixed(3) + ', gz_)); }' + (Q.get('carpetdbg') ? NL + '  gl_FragColor.rgb = vec3(gz_, gl_FrontFacing ? 0.5 : 0.0, 0.0);' : ''))   // the flap's FINAL colour = pink-beige with its own light and shade (through the tank light and water grade it came out dark olive)
        .replace(sh.fragmentShader.includes('/*LIGHTS_BEGIN*/') ? '/*LIGHTS_BEGIN*/' : '#include <lights_fragment_begin>', '  totalEmissiveRadiance = mix(emissive * cSteep_, totalEmissiveRadiance, fw_); if (gl_FrontFacing) totalEmissiveRadiance = mix(totalEmissiveRadiance, diffuseColor.rgb * 0.85, lobe_); if (!gl_FrontFacing) totalEmissiveRadiance = cUnder_ * ' + (+(Q.get('carpetunderk') || 0.9)).toFixed(3) + '; totalEmissiveRadiance = mix(totalEmissiveRadiance, cUnder_ * ' + (+(Q.get('carpetunderk') || 0.9)).toFixed(3) + ', gz_);' + NL + (sh.fragmentShader.includes('/*LIGHTS_BEGIN*/') ? '/*LIGHTS_BEGIN*/' : '#include <lights_fragment_begin>')); if (!/cUnder_ \* [0-9.]+; totalEmissive/.test(sh.fragmentShader)) console.warn('carpet: underside hook missed'); };
    mat.customProgramCacheKey = () => 'carpet4' + DETK + TS + FR0 + GRZ + STP + SIDE + UNDER + (Q.get('carpetunderk') || '') + (Q.get('carpetlobe') || '') + LOBEC;   // underside glow ?carpetunderk (owner: 'I don't see beige pink': it faces away from the light, so most of its colour is its own glow)
    const T3 = bommiePlacement(), m3 = new THREE.Mesh(g3, mat); m3.name = back ? 'carpetback' : 'carpet2'; m3.castShadow = true; m3.receiveShadow = true;
    m3.position.set(T3.x, T3.y, T3.z); m3.rotation.y = T3.a; scene.add(m3); m3.updateMatrixWorld(); addSolid(m3); if (back) return; CARPET_BOX = new THREE.Box3().setFromObject(m3); window.CARPET_DBG = { v: 3, tris: g3.index ? g3.index.count / 3 : 0 }; return;
  }
  const m = new THREE.Mesh(geo, mat); m.name = 'carpet2'; m.castShadow = true; m.receiveShadow = true; m.scale.setScalar(W0);
  // SPOT: rays at the rock's front face, left of the cave; the flattest patch (5 rays agree) with no colony / anemone in front of it
  const T = bommiePlacement(), rock = world.bommie; if (!rock) return;
  const fx = T.s, fz = T.c, ax = T.c, az = -T.s, rc = new THREE.Raycaster(), ok = (window.MASS_DBG && window.MASS_DBG.ok) || [], btas = []; scene.traverse((o) => { if (o.name === 'bta') btas.push(o.getWorldPosition(new THREE.Vector3())); });
  const L = 1.389 * T.S * (T.X || 1), Hr = T.K * T.S, hitAt = (along, up) => { const o = new THREE.Vector3(T.x + ax * along + fx * 4, T.y + up, T.z + az * along + fz * 4); rc.set(o, new THREE.Vector3(-fx, 0, -fz)); const h = rc.intersectObject(rock, false)[0]; return h ? h : null; };
  let best = null; const xq = Q.has('carpetx') ? [+Q.get('carpetx')] : [0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5];
  for (const xf of xq) for (const yf of [0.22, 0.3, 0.38]) {
    const along = (xf * 2 - 1) * L, up = yf * Hr, c = hitAt(along, up); if (!c) continue;
    const hs = [[-0.35, 0], [0.35, 0], [0, -0.25], [0, 0.25]].map(([a, b]) => hitAt(along + a * W0, up + b * W0)), ds = hs.map((h) => (h ? h.distance : 99));
    const fn = new THREE.Vector3(); for (const h of [c, ...hs]) if (h && h.face) fn.add(h.face.normal.clone().transformDirection(rock.matrixWorld)); fn.y = 0; if (fn.lengthSq() < 1e-6) continue; fn.normalize();   // the face's own direction there (side view: a sheet set to the tank's front stood off the rock like a leaf on edge)
    const flat = Math.max(...ds.map((d) => Math.abs(d - c.distance))), facing = fn.x * fx + fn.z * fz; if (facing < 0.55) continue; const p = c.point;
    const crowd = ok.filter((q) => Math.hypot(q[0] - p.x, q[1] - p.z) < 0.55 * W0 + q[2]).length + btas.filter((b) => b.distanceTo(p) < 0.9 * W0).length * 3;
    const cost = flat + crowd * 0.4 + Math.abs(yf - 0.3) * 0.5 + (1 - facing) * 0.8;   /* low on the face, as the video's (its lower rim near the sand) */ if (!best || cost < best.cost) best = { cost, p: p.clone(), flat, crowd, xf, yf, fn: fn.clone(), facing: +facing.toFixed(2) };
  }
  if (!best) return;
  const tilt = +(Q.get('carpettilt') || 15) * Math.PI / 180, nrm = new THREE.Vector3(best.fn.x * Math.cos(tilt), Math.sin(tilt), best.fn.z * Math.cos(tilt)), xa = new THREE.Vector3(best.fn.z, 0, -best.fn.x), ya = new THREE.Vector3().crossVectors(nrm, xa).normalize();
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xa, ya, nrm));
  m.position.copy(best.p).addScaledVector(nrm, 0.04 * W0).add(new THREE.Vector3(0, 0.05 * W0, 0));
  // NOTHING POKES THROUGH (first render: a rock bulge came through the upper middle): rays from in front of every 6th sheet vertex back
  // along the facing; where rock lies in front of the sheet, the whole carpet moves out by the deepest such overlap + 1.5 cm
  { m.updateMatrixWorld(true); const Pw = geo.attributes.position, v = new THREE.Vector3(); let pen = 0;
    for (let i = 0; i < Pw.count; i += 6) { v.fromBufferAttribute(Pw, i).applyMatrix4(m.matrixWorld); rc.set(v.clone().addScaledVector(nrm, 1.5), nrm.clone().negate()); rc.far = 3; const h = rc.intersectObject(rock, false)[0]; if (h) pen = Math.max(pen, 1.5 - h.distance); }
    m.position.addScaledVector(nrm, Math.max(0, pen) + 0.015); best.pen = +pen.toFixed(3); }
  scene.add(m); window.CARPET_DBG = { ...best, pos: m.position.toArray() };
}
async function placeCave(soloOnly) {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const L = new GLTFLoader(), g = await L.loadAsync('models/coral/cave.glb').catch(() => L.loadAsync('models/coral/cave.wasm'));
  let mesh = null; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
  const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld); geo.computeBoundingBox(); geo.computeVertexNormals(); const bb = geo.boundingBox;
  const map = mesh.material.map; map.anisotropy = 8;   // 4096 paint (owner 2026-11-22: "skin very blurry": 2048 at 40 % atlas use held half the picture's detail); ~89 MB on the PC
  { const { PHONE, shrinkTex } = await import('./phone.js'); if (PHONE) shrinkTex(map, 2048); }   // phones: GPU memory
  const FILL = +(Q.get('cavefill') || CAVE_FILL);
  const LIT = +(Q.get('cavelit') || CAVE_LIT);
  const mat = underwater(new THREE.MeshStandardMaterial({ map, color: new THREE.Color(LIT, LIT, LIT), roughness: 0.92, metalness: 0, emissiveMap: map, emissive: new THREE.Color(1, 1, 1).multiplyScalar(FILL) }));
  const s = CAVE_W / (bb.max.x - bb.min.x), m = new THREE.Mesh(geo, mat); m.scale.setScalar(s); m.position.y = -bb.min.y * s; m.name = 'cave';
  return { m, FILL, LIT };
}

// LETTUCE CORAL v4 (Pectinia, owner 2026-11-26 on the viewer: "Top is good. Place."; builds/pect4/ROUTE.md): rule-built solid sandwich
// leaves (shape approved at the clay gate), painted from 9 Gemini views (view_paint) + AO + normal map from the 755 k mesh + the paint's own
// fine relief -> models/coral/pect4.glb (19.9 k tris, 0.263 x 0.155 x 0.257 m at scale 1, flat cut base). Size NOT measured on the video
// (its crop ref/pics/pect/ref.png has no fish beside it): 0.40-0.48 m across = 0.8-0.95 emperor lengths, inside the real range (Pectinia
// colonies reach > 0.5 m). Placed on the rock's flatter upward landings, never pushed in: it RESTS on the highest rock under its base disc
// (rest rule), at most 6 cm of open gap under the base, nothing of it inside a colony or a placed piece (solidHits). ?nopect off, ?pect=<n>.
const PECT_LIT = +(Q.get('pectlit') || 1.6), PECT_FILL = +(Q.get('pectfill') || 0.5);   // on screen vs the reference (shots/around-pect-lit.jpg): 1.0 / 0.3 walls near-black, 2.0 / 0.7 top neon
async function placePect(soloOnly) {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { PHONE } = await import('./phone.js'), nm = PHONE ? 'pect4_ph' : 'pect4';   // phones: the 1024-texture twin (TASTE 10.3: phones never shrink pictures at runtime)
  const L = new GLTFLoader(), g = await L.loadAsync(`models/coral/${nm}.glb`).catch(() => L.loadAsync(`models/coral/${nm}.wasm`));   // the artifact service serves .glb as .wasm
  let mesh = null; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
  const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld); geo.computeBoundingBox(); geo.computeBoundingSphere();
  const bb = geo.boundingBox, own = mesh.material, map = own.map, nrm = own.normalMap;
  map.anisotropy = 4; map.colorSpace = THREE.SRGBColorSpace;
  const mat = underwater(new THREE.MeshStandardMaterial({ map, normalMap: nrm || null, normalScale: new THREE.Vector2(1, 1), roughness: 0.85, metalness: 0,
    color: new THREE.Color().setScalar(PECT_LIT), emissiveMap: map, emissive: new THREE.Color().setScalar(PECT_FILL) }));   // the paint is delit (tank light first) + a small fill so shaded walls keep their colour
  const W0 = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
  if (soloOnly) { const m = new THREE.Mesh(geo, mat), s = 0.44 / W0; m.scale.setScalar(s); m.position.y = -bb.min.y * s; return m; }
  const N = +(Q.get('pect') || 2), seed = (BOOT * 4241 + 71) >>> 0; let st = seed || 1;
  const rnd = () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296);
  // the base disc: the mesh's own lowest points (bottom 4 % of its height) give the footprint the colony stands on
  const P = geo.attributes.position, foot = []; for (let i = 0; i < P.count; i++) if (P.getY(i) < bb.min.y + 0.04 * (bb.max.y - bb.min.y)) foot.push([P.getX(i), P.getZ(i)]);
  const cp = cavePt(), placed = [], D = (window.PECT_DBG = { tried: 0, placed: [] }), _p = new THREE.Vector3();
  for (let k = 0; k < 4000 && placed.length < N; k++) {
    const a = rnd() * 6.2832, r = 0.4 + rnd() * 2.4, x = ROOM_C[0] + Math.sin(a) * r, z = ROOM_C[1] + Math.cos(a) * r; D.tried++;
    const top = bommieTop(x, z); if (top === -Infinity || top < sandY(x, z) + 0.30) continue;   // on the rock, above the sand
    if (cp && Math.hypot(x - cp[0], z - cp[1]) < 1.3) { D.cave = (D.cave || 0) + 1; continue; }   // not over the cave mouth
    if (placed.some((o) => Math.hypot(o.position.x - x, o.position.z - z) < 1.4)) continue;   // repeats apart (TASTE 7.2)
    if (SOLIDS.some((q) => { const b = new THREE.Box3().setFromObject(q.m); return Math.hypot(q.x - x, q.z - z) < Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2 + 0.48 * 0.5 + 0.03; })) { D.near = (D.near || 0) + 1; continue; }   // clear of every placed piece by its REAL half-width (seed 3: an anemone sat 25 % inside it; its SOLIDS ball is only ~0.14 m)
    const s = (0.40 + rnd() * 0.08) / W0, yaw = rnd() * 6.2832, c = Math.cos(yaw), sn = Math.sin(yaw);
    // REST with LEAN (rest rule: lean or move, never push in): the rock under every base point, a plane fitted through it (tilt <= 25 deg),
    // the base set on that plane and lifted until no base point is under the rock; at most 6 cm of open gap left under any base point
    const pts = []; let miss = 0;
    for (let f = 0; f < foot.length; f += Math.max(1, (foot.length / 120) | 0)) { const lx = foot[f][0] * s, lz = foot[f][1] * s, wx = x + lx * c + lz * sn, wz = z - lx * sn + lz * c, h = bommieTop(wx, wz);
      if (h === -Infinity) { miss++; continue; } pts.push([wx - x, wz - z, h]); }
    if (miss || pts.length < 8) { D.edge = (D.edge || 0) + 1; continue; }
    let sx = 0, sz = 0, sh = 0, sxx = 0, szz = 0, sxz = 0, sxh = 0, szh = 0; const n = pts.length;
    for (const [u, v, h] of pts) { sx += u; sz += v; sh += h; sxx += u * u; szz += v * v; sxz += u * v; sxh += u * h; szh += v * h; }
    const mx = sx / n, mz = sz / n, mh = sh / n, cxx = sxx / n - mx * mx, czz = szz / n - mz * mz, cxz = sxz / n - mx * mz, cxh = sxh / n - mx * mh, czh = szh / n - mz * mh, det = cxx * czz - cxz * cxz;
    let gx = det > 1e-9 ? (cxh * czz - czh * cxz) / det : 0, gz = det > 1e-9 ? (czh * cxx - cxh * cxz) / det : 0; const gl = Math.hypot(gx, gz), GMAX = Math.tan(25 * Math.PI / 180);
    if (gl > GMAX) { gx *= GMAX / gl; gz *= GMAX / gl; }
    const pl = (u, v) => mh + gx * (u - mx) + gz * (v - mz); let lift = -Infinity; for (const [u, v, h] of pts) lift = Math.max(lift, h - pl(u, v));
    let gap = 0; for (const [u, v, h] of pts) gap = Math.max(gap, pl(u, v) + lift - h);
    if (gap > 0.06) { D.slope = (D.slope || 0) + 1; continue; }
    const up = new THREE.Vector3(-gx, 1, -gz).normalize(), qt = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
    const m = new THREE.Mesh(geo, mat); m.scale.setScalar(s); m.quaternion.copy(qt);
    { const b0 = new THREE.Vector3(0, bb.min.y * s, 0).applyQuaternion(qt); m.position.set(x - b0.x, pl(0, 0) + lift - b0.y, z - b0.z); } m.updateMatrixWorld();   // base centre on the plane
    { const h = solidHits(m, geo, false); if (h > 0.02) { D.solid = (D.solid || 0) + 1; continue; } }   // nothing in a colony or a placed piece (the rock itself is below the base)
    { let inRock = 0, k2 = 0; for (let i = 0; i < P.count; i += 40) { _p.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); if (_p.y < m.position.y + 0.03) continue; k2++; if (bommieTop(_p.x, _p.z) > _p.y + 0.02) inRock++; } if (k2 && inRock / k2 > 0.02) { D.rock = (D.rock || 0) + 1; continue; } }   // no leaf through a rock bump beside it
    m.name = 'pect'; m.castShadow = true; m.receiveShadow = true; scene.add(m); addSolid(m); placed.push(m);
    D.placed.push({ x: +x.toFixed(2), y: +m.position.y.toFixed(2), z: +z.toFixed(2), w: +(W0 * s).toFixed(2), gap: +gap.toFixed(3), tilt: +(Math.atan(Math.hypot(gx, gz)) * 57.3).toFixed(1) });
  }
  if (placed.length < N) console.warn('pect: placed', placed.length, 'of', N);
}

async function soloMode() {
  document.getElementById('load').remove(); document.querySelectorAll('.ui').forEach((e) => e.remove());
  await fish.build(null, SOLO);
  const g = fish.groups[0]; if (!g) throw new Error('unknown species ' + SOLO);
  const solo = new THREE.Scene(); solo.add(hemi, sun, sun.target, g.im);
  renderer.shadowMap.enabled = false; renderer.setClearColor(0x000000, 0);
  sun.position.set(6, 42, 4); sun.target.position.set(0, 0, 0);
  g.im.count = 1; g.im.setMatrixAt(0, new THREE.Matrix4()); g.im.instanceMatrix.needsUpdate = true;
  const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 20);
  const CX = -0.15, HW = 0.8, D = 5;   // frame centre along the fish, half width of the frame in fish units, camera distance
  const VIEWS = {
    side: [[CX, 0, D], [0, 1, 0]], front: [[D, 0, 0], [0, 1, 0]], top: [[CX, D, 0], [0, 0, -1]],
    quarter: [[CX + D * 0.6, D * 0.25, D * 0.76], [0, 1, 0]],
    back: [[-D, 0, 0], [0, 1, 0]], rearq: [[CX - D * 0.6, D * 0.2, D * 0.76], [0, 1, 0]],   // from behind (owner 2026-11-20 lionfish: "a bulb in front of the tail" seen from the back)
    low: [[CX + D * 0.62, -D * 0.5, D * 0.6], [0, 1, 0]], under: [[CX + D * 0.35, -D, 0], [1, 0, 0]],   // front-quarter from below: paired belly fins (owner 2026-11-20 copperband)
  };
  function render(view = 'side', pose = 'rest', t = 0) {
    // view: a name from VIEWS, or { pos: [x,y,z], up: [x,y,z], look: [x,y,z] } (tools/swim.mjs orbits with this)
    const v = typeof view === 'object' ? [view.pos, view.up || [0, 1, 0], view.look] : VIEWS[view]; if (!v) throw new Error('unknown cam ' + view);
    const w = canvas.clientWidth, h = canvas.clientHeight, hh = HW * h / w;
    renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    Object.assign(ocam, { left: -HW, right: HW, top: hh, bottom: -hh }); ocam.updateProjectionMatrix();
    ocam.position.set(...v[0]); ocam.up.set(...v[1]);
    if (v[2]) ocam.lookAt(...v[2]); else ocam.lookAt(view === 'front' ? 0 : CX, 0, 0);
    ocam.updateMatrixWorld();
    // pose sets the per-fish swim attributes directly (no simulation)
    // aSwim: tail phase, turn bend, tail beat strength, pectoral phase.  aSwim2: pectoral strength, fin spread, ripple seed
    const sw = g.swim.array, sw2 = g.swim2.array;
    sw.set([0, 0, 0, 0], 0); sw2.set([0, 1, 0, 0], 0);
    if (typeof pose === 'object') { sw.set(pose.sw, 0); sw2.set(pose.sw2, 0); }   // explicit swim state, frame by frame
    else if (pose === 'bend') sw[1] = 0.7;                                        // full turn bend (fish.js clamps at 0.7)
    else if (pose === 'beat') { sw[2] = 1; sw[0] = Math.PI / 2 + g.md.k; }   // tail base at full swing
    else if (pose !== 'rest') throw new Error('unknown pose ' + pose);
    g.swim.needsUpdate = true; g.swim2.needsUpdate = true;
    U.uTime.value = t; renderer.render(solo, ocam);
    return canvas.toDataURL('image/png');
  }
  if (Q.has('orbit')) {
    // TANK MOTION (2026-11-22, owner: "show me exactly how each creature appears in our real tank"): the fish swims on a treadmill
    // driven by the tank's OWN code: FishSystem.stroke (fish.js) sets tail, pectorals, dorsal/anal spread, belly fins, C-bend, fin
    // drag and roll from pace and turning, exactly as for every tank fish; the heading follows the tank's steering law (turnMax,
    // weave, jitter, wander) toward a new heading each leg, and each leg's pace is the tank's gait draw for the species' style.
    // Real size (species length x FISH_SCALE, as in the tank) so the water's haze and tint match the distance. No travel, no climbs.
    // (Was: tail beat fixed at 0.45 and pectorals at 0.6 for every fish, typed rates: not the tank.)
    const md = g.md, b = g.sp.beh, f = g.fish[0], S = g.sp.length * FISH_SCALE;
    Object.assign(f, { size: S, speed: b.speed * 0.5, yaw: 0, pitch: 0, yawRate: 0, gait: 1 });
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, c) => Math.min(c, Math.max(a, x));
    let head = 0, leg = 0;
    const newLeg = () => {   // fish.js spawn: the tank's per-style leg timer and gait
      if (b.style === 'hover') { leg = 2.5 + Math.random() * 4; f.gait = Math.random() < 0.5 ? 0.12 : 0.5 + Math.random() * 0.6; }
      else if (b.style === 'dart') { leg = 0.8 + Math.random() * 1.8; f.gait = Math.random() < 0.2 ? 0.1 : 0.5 + Math.random() * 1.2; }
      else { leg = 3.5 + Math.random() * 6; f.gait = Math.random() < 0.13 ? 0.08 : 0.65 + Math.random() * 0.6; if (f.gait < 0.1) leg = 1.2 + Math.random() * 2; }
      head = wrap(head + (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 1.4));
    };
    newLeg(); if (window.FISHVIEW) { window.FISHVIEW.bite = () => feed(f); window.FISHVIEW.yawn = () => yawn(f); }
    g.im.geometry.computeBoundingBox(); const bb = g.im.geometry.boundingBox.clone(); bb.min.multiplyScalar(S * 1.2); bb.max.multiplyScalar(S * 1.2);
    const M = new THREE.Matrix4(), E = new THREE.Euler(), QQ = new THREE.Quaternion(), P = new THREE.Vector3(), SC = new THREE.Vector3();
    return orbitLoop(solo, bb, (t, dt0) => {
      const FV = window.FISHVIEW || {}, dt = Math.min(dt0, 0.05) * (FV.pace ?? 1); U.uTime.value = FV.pace === undefined ? t : (f.vt = (f.vt || 0) + dt);   // one-fish page (fish.html, 2026-12-23): slow / pause, straight = keeps its heading so a close view stays on the eye or fin
      if (FV.straight) { leg = 1; head = 0; }
      leg -= dt; if (leg <= 0) newLeg();
      // fish.js update(): steering
      const dyaw = wrap(head - f.yaw), turn = md.turnMax || (b.style === 'dart' || b.style === 'anemone' ? 5 : b.style === 'hover' ? 1.2 : 2.2);
      f.bobP += dt * (2.2 + (f.seed % 1));
      const wv = md.wander || 0;
      const wn = wv * (0.6 * Math.sin(f.bobP * 0.37 + f.seed) + 0.4 * Math.sin(f.bobP * 0.83 + f.seed * 2.3));
      const wn2 = wv * (0.6 * Math.sin(f.bobP * 0.29 + f.seed * 1.7) + 0.4 * Math.sin(f.bobP * 0.71 + f.seed * 3.1));
      const wvA = md.weave ? md.weave[0] : 0, wvF = md.weave ? md.weave[1] : 0;
      if (wvA) f.weP = (f.weP === undefined ? f.seed * 6.2832 : f.weP) + dt * 6.2832 * wvF;
      const weave = wvA ? wvA * 6.2832 * wvF * Math.cos(f.weP) : 0;
      const want = clamp(dyaw * 3 + md.jitter * Math.sin(f.bobP * 1.7 + f.seed) * (FV.straight ? 0 : 1) + (FV.straight ? 0 : 0.55 * wn + weave), -turn, turn);
      f.yawRate += (want - f.yawRate) * Math.min(1, dt * 5); f.yaw = wrap(f.yaw + f.yawRate * dt);
      fish.stroke(f, md, b, dt, dyaw, wv, wn2);
      const sw = g.swim.array, sw2 = g.swim2.array;
      sw.set([f.phase, f.bend, f.beat, f.pphase], 0);
      sw2.set([f.pamp, f.spread, md.median ? f.mph : f.seed, md.flow && !md.pelFold ? (f.drag || 0) : (f.pelOpen || 0)], 0);
      if (g.eyeA) { fish.face(g, f, dt, g.eyeA[0].array, 0); g.eyeA[0].needsUpdate = true; }   // moving eyes, as in the tank
      g.swim.needsUpdate = true; g.swim2.needsUpdate = true;
      // fish.js update(): the drawn pose (bob / stroke pitch / stroke lift only where measured)
      const bob = md.bob * Math.sin(f.bobP);
      E.set(f.roll, f.yaw, f.pitch + bob * 0.1 + (md.strokePitch || 0) * f.pamp * Math.sin(f.pphase)); QQ.setFromEuler(E);
      P.set(0, (bob * 0.05 + (md.lift || 0) * f.pamp * Math.sin(f.pphase + 1.2)) * S, 0);
      g.im.setMatrixAt(0, M.compose(P, QQ, SC.setScalar(S))); g.im.instanceMatrix.needsUpdate = true;
    });
  }
  render(Q.get('cam') || 'side', Q.get('pose') || 'rest', Number(Q.get('t') || 0));
  window.reefShot = { ready: true, render, species: SOLO };
}

// One coral prototype alone (tools/coralshot.mjs): ?coral=<type> (carpet = the video animal, carpet3 = grown variant 3). Height 1, base at y = 0, lit like the solo fish.
async function coralMode() {
  document.getElementById('load').remove(); document.querySelectorAll('.ui').forEach((e) => e.remove());
  if (CORAL === 'baserock') {   // creature viewer: the tank's own base rock with its cave (same mesh, paint, relief normals, pore detail, grade, light), centred
    const solo = new THREE.Scene(); solo.add(hemi, sun, sun.target); renderer.shadowMap.enabled = false; sun.position.set(6, 42, 4); sun.target.position.set(0, 0, 0);
    const m = await baseRock(); m.position.set(0, 0, 0); m.rotation.y = 0; m.updateMatrixWorld(true);
    const c0 = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()); m.position.sub(c0); solo.add(m);
    return orbitLoop(solo, new THREE.Box3().setFromObject(m), (t) => { U.uTime.value = t; });
  }
  if (CORAL === 'bta' || CORAL === 'conch' || CORAL === 'cave') {   // creature viewer (?orbit=1): the tank's own anemone / queen conch / cave rock, its own material and size
    const solo = new THREE.Scene(); solo.add(hemi, sun, sun.target); renderer.shadowMap.enabled = false; sun.position.set(6, 42, 4); sun.target.position.set(0, 0, 0);
    let m;
    if (CORAL === 'bta') m = await placeAnemones(true);
    else {   // conch / cave: the tank sets the exposure so its median on screen matches the video (CONCH_P50 / CAVE_P50); the same solve here, from the viewer's opening view
      const r = CORAL === 'cave' ? await placeCave(true) : await placeConchs(true), P50 = CORAL === 'cave' ? CAVE_P50 : CONCH_P50, QQ = CORAL === 'cave' ? CAVE_Q : 0.5; m = r.m; solo.add(m);
      const b0 = new THREE.Box3().setFromObject(m), c = b0.getCenter(new THREE.Vector3()), rr = b0.getSize(new THREE.Vector3()).length() / 2;
      const pc = new THREE.PerspectiveCamera(40, canvas.clientWidth / canvas.clientHeight, rr * 0.01, rr * 60); pc.position.set(c.x + rr * 1.4, c.y + rr * 0.6, c.z + rr * 2.2); pc.lookAt(c); pc.updateMatrixWorld();
      solo.add(dome); dome.position.copy(pc.position); U.uFogK.value = 0.055;
      renderer.setPixelRatio(1); renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      const gl = renderer.getContext(), W = renderer.domElement.width, H = renderer.domElement.height, A = new Uint8Array(W * H * 4), B = new Uint8Array(W * H * 4); let g = 1;
      for (let it = 0; it < 4 && (CONCH_EXPOSE || CORAL === 'cave'); it++) {
        m.visible = true; renderer.render(solo, pc); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, A);
        m.visible = false; renderer.render(solo, pc); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, B); m.visible = true;
        const hist = new Uint32Array(256); let n = 0;
        for (let q = 0; q < A.length; q += 4) if (Math.abs(A[q] - B[q]) + Math.abs(A[q + 1] - B[q + 1]) + Math.abs(A[q + 2] - B[q + 2]) > 30) { hist[Math.min(255, Math.round(0.2126 * A[q] + 0.7152 * A[q + 1] + 0.0722 * A[q + 2]))]++; n++; }
        if (n < 50) break; let k = 0, med = 0; for (; med < 256; med++) { k += hist[med]; if (k >= n * QQ) break; }   // med = the solved percentile (0.5 conch, 0.9 cave)
        g = THREE.MathUtils.clamp(g * Math.pow(P50 / Math.max(med / 255, 0.02), 2.2), 0.2, 3); m.material.color.setScalar(g * (r.LIT || 1)); m.material.emissive.setScalar(r.FILL * g); m.userData.med = med / 255; m.userData.gain = g;
      }
      solo.remove(dome);
    }
    solo.add(m); const bb = new THREE.Box3().setFromObject(m);
    return orbitLoop(solo, bb, (t) => { U.uTime.value = t; });
  }
  await world.photoReady; const scan = await import('./scan.js');   // a coral from a real scan (CORALS-PLAN.md step 0), not in the reef
  const im = scan.isScan(CORAL) ? await scan.scanCoral(CORAL, Q) : world.meshes[CORAL] || world.meshes[CORAL + '0']; if (!im) throw new Error('unknown coral ' + CORAL); await new Promise((r) => setTimeout(r, 500));   // slab geometry, textures
  const solo = new THREE.Scene(); solo.add(hemi, sun, sun.target, im);
  const fur = CORAL === 'carpetL' ? world.meshes.carpetE : world.meshes[CORAL.replace(/^carpet/, 'carpetFur') + (world.meshes[CORAL] ? '' : '0')];   // tentacle shells drawn with the disc
  if (fur) { solo.add(fur); fur.count = 1; fur.setMatrixAt(0, new THREE.Matrix4().makeScale(Number(Q.get('scale') || 1), Number(Q.get('scale') || 1), Number(Q.get('scale') || 1))); fur.setColorAt(0, new THREE.Color('#fff')); fur.instanceMatrix.needsUpdate = true; fur.instanceColor.needsUpdate = true; }
  renderer.shadowMap.enabled = false; renderer.setClearColor(0x000000, 0);
  sun.position.set(6, 42, 4); sun.target.position.set(0, 0, 0);
  const S = Number(Q.get('scale') || 1);   // real size in metres, so the skin's repeat is judged at its true density
  im.count = 1; im.setMatrixAt(0, new THREE.Matrix4().makeScale(S, S, S)); im.setColorAt(0, new THREE.Color('#fff')); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
  im.geometry.computeBoundingBox(); const bb = im.geometry.boundingBox.clone(); bb.min.multiplyScalar(S); bb.max.multiplyScalar(S);
  const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 40), D = Number(Q.get('dist') || 3);   // metres: water fog depends on it; 3 m = a usual reef view
  function render(view = 'side', yaw = 0, t = 0) {
    const w = canvas.clientWidth, h = canvas.clientHeight, HW = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z, (bb.max.y - bb.min.y) * w / h) * 0.55, hh = HW * h / w;
    renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    Object.assign(ocam, { left: -HW, right: HW, top: hh, bottom: -hh }); ocam.updateProjectionMatrix();
    const cy = (bb.min.y + bb.max.y) / 2, a = yaw * Math.PI / 180;
    if (view === 'top') { ocam.position.set(0, D, 0); ocam.up.set(Math.sin(a), 0, -Math.cos(a)); ocam.lookAt(0, 0, 0); }
    // view 'high': looking down ~55 deg, as the video sees the anemone disc; 'el44' = 44 deg down
    else { const el = view === 'quarter' ? 0.45 : view === 'high' ? 0.95 : view.startsWith('el') ? Number(view.slice(2)) * Math.PI / 180 : 0; ocam.position.set(Math.sin(a) * D * Math.cos(el), cy + D * Math.sin(el), Math.cos(a) * D * Math.cos(el)); ocam.up.set(0, 1, 0); ocam.lookAt(0, cy, 0); }
    ocam.updateMatrixWorld(); U.uTime.value = t; renderer.render(solo, ocam);
    return canvas.toDataURL('image/png');
  }
  // one picture-card tile (tools/card_atlas.mjs): camera at azimuth az / elevation el (deg) round the bounding-sphere
  // centre, orthographic, framed on the sphere with a 4 px margin in 256, no distance haze (the card adds it in the reef)
  // depth picture for the card (per-pixel depth, src/scan.js): distance along the view, 0 = D0 - half, 1 = D0 + half
  const depthMat = new THREE.ShaderMaterial({ uniforms: { uNear: { value: 0 }, uRange: { value: 1 } },
    vertexShader: `varying float vD; void main(){ vec4 p = vec4(position, 1.0);
#ifdef USE_INSTANCING
  p = instanceMatrix * p;
#endif
  vec4 mv = modelViewMatrix * p; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'uniform float uNear; uniform float uRange; varying float vD; void main(){ float d = clamp((vD - uNear) / uRange, 0.0, 1.0); gl_FragColor = vec4(d, d, d, 1.0); }' });
  function card(az, el, depth = false) {
    im.geometry.computeBoundingSphere(); const sp = im.geometry.boundingSphere, C = sp.center.clone().multiplyScalar(S), half = sp.radius * S * 128 / 124, D0 = sp.radius * S + 0.3;
    const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    Object.assign(ocam, { left: -half, right: half, top: half * h / w, bottom: -half * h / w }); ocam.updateProjectionMatrix();
    const a = az * Math.PI / 180, e = el * Math.PI / 180;
    ocam.position.set(C.x + Math.sin(a) * Math.cos(e) * D0, C.y + Math.sin(e) * D0, C.z + Math.cos(a) * Math.cos(e) * D0); ocam.up.set(0, 1, 0); ocam.lookAt(C); ocam.updateMatrixWorld();
    const fk = U.uFogK.value; U.uFogK.value = 0; U.uTime.value = 0;
    if (depth) { depthMat.uniforms.uNear.value = D0 - half; depthMat.uniforms.uRange.value = 2 * half; solo.overrideMaterial = depthMat; }
    renderer.render(solo, ocam); solo.overrideMaterial = null; U.uFogK.value = fk;
    return { half: half / S, centre: [C.x / S, C.y / S, C.z / S], D0 };
  }
  // card check (tools/card_check.mjs): the colony as scan and as its picture card (world mesh <kind><v>c, same matrix),
  // perspective reef camera at distance d, azimuth az, elevation el (deg); returns both images
  const pcam = new THREE.PerspectiveCamera(camera.fov, 1, 0.06, 500);
  async function pair(cardKey, az, el, d) {
    const cm = world.meshes[cardKey]; if (!cm) throw new Error('no card mesh ' + cardKey); solo.add(cm);
    cm.count = 1; cm.setMatrixAt(0, new THREE.Matrix4().makeScale(S, S, S)); cm.setColorAt(0, new THREE.Color('#fff')); cm.instanceMatrix.needsUpdate = true; cm.instanceColor.needsUpdate = true;
    await new Promise((r) => setTimeout(r, 300));
    const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setPixelRatio(1); renderer.setSize(w, h, false); pcam.aspect = w / h; pcam.updateProjectionMatrix();
    const a = az * Math.PI / 180, e = el * Math.PI / 180, cy = 0.5 * S; pcam.position.set(Math.sin(a) * Math.cos(e) * d, cy + Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d); pcam.lookAt(0, cy, 0); pcam.updateMatrixWorld();
    const out = []; U.uTime.value = 0;
    for (const [m1, m2] of [[im, cm], [cm, im]]) { m1.visible = true; m2.visible = false; renderer.render(solo, pcam); out.push(canvas.toDataURL('image/png')); }
    im.visible = true; solo.remove(cm); return out;
  }
  // one image of the scan ('mesh') or its card ('card') from the reef camera (tools/card_motion.mjs)
  async function one(cardKey, which, az, el, d) {
    const cm = world.meshes[cardKey]; if (cm.parent !== solo) { solo.add(cm); cm.count = 1; cm.setMatrixAt(0, new THREE.Matrix4().makeScale(S, S, S)); cm.setColorAt(0, new THREE.Color('#fff')); cm.instanceMatrix.needsUpdate = true; cm.instanceColor.needsUpdate = true; await new Promise((r) => setTimeout(r, 300)); }
    const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setPixelRatio(1); renderer.setSize(w, h, false); pcam.aspect = w / h; pcam.updateProjectionMatrix();
    const a = az * Math.PI / 180, e = el * Math.PI / 180, cy = 0.5 * S; pcam.position.set(Math.sin(a) * Math.cos(e) * d, cy + Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d); pcam.lookAt(0, cy, 0); pcam.updateMatrixWorld();
    im.visible = which === 'mesh'; cm.visible = which === 'card'; U.uTime.value = 0; renderer.render(solo, pcam);
    const g = renderer.getContext(), px = new Uint8Array(w * h * 4); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, px); im.visible = true; return px;
  }
  if (Q.has('orbit')) return orbitLoop(solo, bb, (t) => { U.uTime.value = t; });
  render(); window.reefShot = { ready: true, render, card, pair, one, species: CORAL };
}

if (CORAL) coralMode().catch((e) => { window.reefShot = { error: String(e && e.stack || e) }; });
else if (SOLO) soloMode().catch((e) => { window.reefShot = { error: String(e && e.stack || e) }; });
else (async () => {
  // open beside a reef
  const c0 = clustersNear(0, 0, 60).sort((a, b) => b.R - a.R)[0];
  if (c0) { camera.position.set(c0.x + c0.R + 4.5, c0.y + 1.6, c0.z + 2); cam.yaw = cam.viewYaw = Math.atan2(-(c0.x - camera.position.x), -(c0.z - camera.position.z)); }
  camera.rotation.set(0, cam.yaw, 0, 'YXZ'); camera.updateMatrixWorld();
  if (TANK && c0) {
    fish.tank = c0; if (MASS) fish.blue = Number(Q.get('blue') || 0.5);   /* BEAUTY.md round 8 move 2: share of fish targets in the open blue; ?blue=0 off */ fish.tankYaw = Math.PI / 2 - Math.atan2(camera.position.x - c0.x, camera.position.z - c0.z); cam.centre = new THREE.Vector3(c0.x, c0.y + Math.min(2.4, c0.top - c0.y) * 0.5 + (MASS ? +(Q.get('ceny') ?? 0.3) : 0.6)   /* 2026-11-22 pass 2: eye 0.3 m lower with the rock x0.65 (0.6 looked down onto bare rock top and sand; framecheck 11 -> 9) */, c0.z);
    cam.dist = MASS ? (cam.footM = footMean()) + (innerWidth < innerHeight ? 3.4 : 3.0) * +(Q.get('dist') || 0.78)   /* 2026-11-22 (owner: "bring the camera closer to mirror the look we had before"): 1.1 -> 0.78, the gap shrinks with the rock (x0.65 + a little) */   /* 2026-11-19 smaller room: 4.2 / 5.9 -> 3.0 / 3.4 m from the reef face (the old gap put the eye out in the haze) */ :   /* BEAUTY round 19 (owner: "do 1-3"): x0.84 (5 -> 4.2 wide, 7 -> 5.9 phones): reef fills the width, fish read bigger (b40c1/c2) */   /* round 12: start = mean edge + a gap from the reef face (5 m wide screens, 7 m phones; 3.6 m = the wall filled the frame, crest cut off, b20), facing the long side */   /* round 11: 1.0 -> 1.1 with the outer rocks (1.25 = reef small in frame, sand 0.28-0.31; b18) */   /* round 9: 1.2 -> 1.0 with the bommie shrunk x0.81 */   /* BEAUTY.md round 5 fix 1: nearer (was (R + 5 | 2.6) x 1.25: reef ~45 % of the width, sand 0.3 vs the video's 0.22). ?dist= */   /* BEAUTY.md round 3: x1.25 for the longer lens (r3a at 40 deg and the old distance = walls of bush, no gravel or blue) */ (c0.R + 2.6) * (innerWidth < innerHeight ? 1.35 : 0.9); cam.orbitYaw = Math.atan2(camera.position.x - c0.x, camera.position.z - c0.z); cam.orbitPitch = MASS ? Number(Q.get("pitch") || 0.1) : 0.28; if (MASS) { cam.orbitYaw = broadsideYaw(); fish.tankYaw = Math.PI / 2 - cam.orbitYaw; } cam.dist = Math.min(cam.dist, MZ[1]); cam.home = cam.dist; if (MASS) { const cp = Math.cos(cam.orbitPitch); tmp.set(Math.sin(cam.orbitYaw) * cp, Math.sin(cam.orbitPitch), Math.cos(cam.orbitYaw) * cp).multiplyScalar(cam.dist + footAt(cam.orbitYaw) - cam.footM).add(cam.centre); collide(tmp, 0.4); camera.position.copy(tmp); camera.lookAt(cam.centre); camera.updateMatrixWorld(); }   // open AT the circle's start point (inside the room), not at the old reef-radius + 4.5 m spot the documentary then pushed in from   // (smaller room: start inside the edge) fish spawn on the side the camera starts on. (round 16: this comment had swallowed 'cam.home = cam.dist' -> drift NaN -> frozen / black, owner's iPhone)   // room: start at eye level, looking across the reef against the blue (PRETTY.md move 1; free to drag)
    document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => { setMode(b.dataset.mode); b.blur(); }));
    document.getElementById('detail').onclick = () => { autoQ = false; setQuality(quality === 'high' ? 'low' : 'high'); };
  }
  const ANSW = loadAnswers(PHONE).catch(() => {});
  if (window.LATE_COUNTS && Q.get('fish')) await import('./tenspecies.js');   // tools ask for all 41 at once with ?fish=
  await fish.build((f, name) => { progEl.style.width = (f * 90) + '%'; whatEl.textContent = name; }, ONLY_OK ? (sp) => APPROVED_FISH.includes(sp.id) : TANK ? (sp) => sp.photo : undefined);   // approved fish only (world.js APPROVED_FISH)
  if (PHONE) for (const g of fish.groups) for (const m of [g.im, g.imL]) if (m) for (const a of Object.values(m.geometry.attributes)) if (!a.isInstancedBufferAttribute) a.onUpload(function () { this.onChip = true; });   // src/latefish.js lets the second copy go
  whatEl.textContent = 'Filling the sea…';
  const LT = Q.has('ltime') ? (k) => console.log('ltime', k, Math.round(performance.now()) + ' ms') : () => {};
  LT('fish');
  if (world.bommieLoad) await world.bommieLoad.catch((e) => { loadErr('rock: ' + (e && (e.message || e))); console.error('rock', e); });   // shown on the loading screen; the tank goes on without the rock rather than hanging
  LT('bommie'); whatEl.textContent = 'Growing coral…';
  await new Promise((r) => setTimeout(r, 0));
  world.update(camera, 99);
  if (MASS) { await world.photoReady; const { restCorals } = await import('./rest.js'); await ANSW; restCorals(world); }   // ONE REST RULE (owner 2026-11-24): every coral rests by its real shape, nothing pushed into the rock (src/rest.js)
  LT('world'); whatEl.textContent = 'Shells and anemones…';
  if (renderer.compileAsync && !Q.has('nocompile')) await renderer.compileAsync(scene, camera).catch(() => {});   // all shaders at once (parallel where the GPU allows), behind the loading screen
  LT('compile');
  // EVERY TEXTURE UP FRONT (owner 2026-11-24: 'on computer ... slight stutters or pauses'): a picture goes to the GPU the first time something
  // using it is DRAWN, so each fish species' skins (2 x 16-22 MB) went up the moment that fish first swam into view, mid-show (PERF.md rule 5:
  // a big upload freezes frames). Now all of them go up here, behind the loading screen (tools/loadprof.mjs: ~3.5 s of uploads that the
  // shell search used to trigger anyway). ?noinittex = off
  const PICS = new Set(), upload = () => { const seen = new Set(); scene.traverse((o) => { for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { if (!m) continue;
      for (const v of Object.values(m)) if (v && v.isTexture && !seen.has(v)) seen.add(v);
      if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u && u.value && u.value.isTexture && !seen.has(u.value)) seen.add(u.value); } });
    for (const t of seen) { if (!PICS.has(t) && t.image && (t.image.width || t.image.data)) try { renderer.initTexture(t); PICS.add(t); if (ASTC && ASTC.S.on && Q.get('earlypack') !== '0') ASTC.tick(PHONE ? 1 : 3); } catch (e) {} } LT('textures ' + seen.size); }; if (!Q.has('noinittex') && renderer.initTexture) upload();
  if (MASS && BASE && Q.get('carpet2') !== '0') { const sc_ = placeSchool().catch((e) => console.error('school', e)); await placeCarpet().catch((e) => console.warn('carpet2', e)); await sc_; }
  LT('carpet2');   // first: its spot is fixed on the rock, the mushrooms, shells and anemones then keep off it (SOLID PLACEMENT)
  if (MASS && !Q.has('nomush')) await placeMushrooms()   /* OFF (owner 2026-11-22: "looks artificial ... Turn off"): one flat photo stamped hundreds of times, its baked light spun at random, coin overlaps; ?mush=<n> to test */.catch((e) => console.warn('mush', e));
  if (MASS && !Q.has('noconch')) await placeConchs().catch((e) => console.warn('conch', e));
  LT('conch');
  if (MASS && !Q.has('nobta')) await placeAnemones().catch((e) => console.warn('bta', e));
  LT('bta');
  if (MASS && !Q.has('noclam')) await placeClams().catch((e) => console.warn('clam', e));
  LT('clam');
  if (MASS && AUTHORED && REEF.shells && !Q.has('noshells')) await placeShells().catch((e) => console.warn('shells', e));
  LT('shells');
  if (MASS && Q.has('pect')) await placePect().catch((e) => console.warn('pect', e));   // LETTUCE CORAL v4: OUT of the tank (owner 2026-11-26, v153: 'Take it out of our reef tank it looks weird'); ?pect = test it
  LT('pect');
  if (MASS && Q.has('plateon') && !Q.has('noplate')) await placeWallPlates().catch((e) => console.warn('plates', e));   // OFF since 2026-12-03 (owner: 'soggy cardboard', bad shapes/colours/textures; plates + encrusting pads); ?plateon brings back. WALL PLATE COLONIES (2026-12-02, src/montic.js, builds/montic/ROUTE.md; v179 thin plates rejected); ?noplate off, ?plate=code = v2 code plates
  if (MASS && !AUTHORED && !Q.has('noscrollwall')) await placeScrollWall().catch((e) => console.warn('scrollwall', e));
  if (MASS && !AUTHORED && !Q.has('nocrust')) await placeCrust().catch((e) => console.warn('crust', e));   // PHOTO CRUSTS (2026-12-03, builds/crust/ROUTE.md); ?nocrust off, ?crustn=16,5,3 counts   // SCROLL PLATES ON THE WALLS (2026-12-03, src/scrollwall.js; owner 'Do both'); ?noscrollwall off
  LT('plates');
  if (MASS && !AUTHORED && !Q.has('nozoa')) await placeZoas().catch((e) => console.warn('zoa', e));   // BACK ON 2026-12-03 with the zoa4 skin (natural wild Palythoa, builds/zoa4/ROUTE.md) after 'cartoonish'; fewer colonies. ZOANTHID MATS (2026-11-25, src/zoanthid.js, builds/zoanthid/ROUTE.md); ?nozoa off, ?zoa=<patches>
  LT('zoa');
  if (MASS && !doc && cam.centre) { if (V2) (await import('./doccam.js')).softHulls(scene); if (V2 && Q.get('softfish') !== '0') (await import('./fish.js')).softFish(scene); doc = new ExploreCam({ camera, fish, centre: cam.centre, collide, roomR: ROOM_IN, roomC: ROOM_C, ground: { sand: sandY, rock: bommieTop }, carpetBox: () => CARPET_BOX });   // RELAX camera (owner 2026-11-24): src/explorecam.js; follow mode = the old DocCam inside it
    doc.onSubject = (f) => { const c = document.getElementById('card'); c.children[0].textContent = f.sp.name; c.children[1].textContent = f.sp.latin; if (cam.mode === 'doc') { c.style.display = 'block'; clearTimeout(c._t); c._t = setTimeout(() => { if (cam.mode === 'doc') c.style.display = 'none'; }, 7000); } };
    const sd = document.getElementById('spd'); if (sd) { let v = doc.speed; try { const k = parseFloat(localStorage.getItem('reefDocSpeed')); if (k > 0) v = k; } catch (e) {} doc.speed = v; sd.value = v;   // speed dial: remembered per viewer only
      sd.oninput = () => { doc.speed = +sd.value; try { localStorage.setItem('reefDocSpeed', String(doc.speed)); } catch (e) {} }; sd.addEventListener('pointerdown', (e) => e.stopPropagation()); }
    { const rl = document.getElementById('rl'); if (rl) { let v = U.uCausReef.value; try { const k = parseFloat(localStorage.getItem('reefLight')); if (k >= 0) v = k; } catch (e) {} U.uCausReef.value = v; rl.value = v;   // Reef light slider (v142): remembered per viewer
      rl.oninput = () => { U.uCausReef.value = +rl.value; try { localStorage.setItem('reefLight', rl.value); } catch (e) {} }; rl.addEventListener('pointerdown', (e) => e.stopPropagation()); } }
    const vb = document.getElementById('viewb'); if (vb) vb.onclick = () => { doc.view = doc.view === 'fish' ? 'side' : 'fish'; viewBtn(true); }; }
  setMode(MASS && doc && (!navigator.webdriver || Q.get('start') === 'doc') && Q.get('start') !== 'tank' ? 'doc' : TANK ? 'tank' : 'drift');   // room: opens in the documentary camera (tools / ?start=tank: the old orbit start view) progEl.style.width = '100%';
  // START SETTLED (owner 2026-11-22: "when the app starts the camera is in open space and jerks wildly"): the camera used to open 4.5 m out
  // in the blue and glide in while the first frames stalled on shader builds and the first shadow. Now, behind the loading screen: every
  // shader is built (shells and anemones too), the camera is run to its first shot (doc: settled at the start of the hold on its fish;
  // orbit: at its ring) and one frame is drawn with the shadow, so the first frame shown is already in place and the next ones are calm.
  if (!Q.has('noinittex') && renderer.initTexture && !PHONE) upload();   // the clams, shells and anemones came after the first round: their pictures went up when first seen = a freeze (2026-12-27)
  if (window.LATE_COUNTS && !PHONE && Q.get('late') !== '0' && !Q.get('fish')) PACKER = ASTC && ASTC.S.on ? ASTC : (await import('./astc.js')).astcSetup(renderer, { pc: true });   // the picture packer built here, not in the first second of the film (0.5 s freeze)
  if (MASS && !Q.has('nosettle')) {
    if (renderer.compileAsync) await renderer.compileAsync(scene, camera).catch(() => {});
    fish.tall = innerHeight > innerWidth; fish.foot = footAt; fish.rockTop = bommieTop; fish.life = Q.get('fishlife') !== '0'; fish.camD = Math.hypot(camera.position.x - cam.centre.x, camera.position.z - cam.centre.z);
    camera.getWorldDirection(dir); for (let i = 0; i < 45; i++) fish.update(1 / 30, camera.position, dir, camera);   // the fish first: before this they all sat at 0,0,0 and the first shot aimed there, out of the room (owner: "starts in open space")
    if (doc && cam.mode === 'doc') doc.settle();   // RELAX camera: the first stop chosen and taken up behind the loading screen
    else if (cam.mode === 'tank') { for (let i = 0; i < 150; i++) updateCamera(1 / 30, i / 30); }
    camera.updateMatrixWorld(); world.update(camera, 1, 0);
    if (STATIC_SUN) { renderer.shadowMap.needsUpdate = true; sunBaked = 1; }
    renderer.render(scene, camera); LT('settle');
  }
  if (MASS) { try { const { checkDarkField } = await import('./world.js'); const dc = checkDarkField(renderer); if (dc && !dc.ok) console.warn('shade field read wrong on this GPU, off', JSON.stringify(dc)); } catch (e) { console.warn('dark check', e); } }   // FIELD SELF-TEST (world.js)
  try { sessionStorage.removeItem('reefGlLost'); } catch (e) {}   // a full load clears the one-reload guard (src/phone.js guardContext)
  if (HOST && HOST.host.disc) fish.nestVox = { cell: 0.03, set: world.voxNear(HOST.host.x, HOST.host.z, 1.0, 0.03) };   // where the clownfish may swim: the corals' real surfaces
  if (MASS && Q.get('phlod') !== '0') import('./phlod.js').then((m) => m.installLod({ THREE, scene, renderer, camera, px: +Q.get('lodpx') || (PHONE ? 1.5 : 1), E: +Q.get('lode') || 0.02, scaleOf: (n) => world.scaleOf(n), fix: PHONE && Q.get('phfix') !== '0' })).then(async (L) => { let vd; L.vdone = new Promise((r) => { vd = r; }); LODC = window.LODC = L; /* settled = the corner order is final: whoever keeps corner numbers waits for it (src/solid.js) */ const { PCF } = await import('./phone.js'); if (PCF('depth')) L.depth = (await import('./depthfirst.js')).depthFirst({ THREE, scene, L, kinds: Q.get('depthof'), bend: Q.get('bendof') === '0' ? null : new RegExp(Q.get('bendof') || '^(xenia|hosttent|bta|leatherpolyps)$') }); if (PCF('vcache')) (await import('./vcache.js')).orderCorners({ THREE, scene, L, keep: Q.has('pctest') }).then(vd, vd); else vd(); if ((PHONE || PCF('unseen')) && Q.get('unseen') !== '0') { if (MANUAL) renderer.render(scene, camera); else await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); installUnseen({ THREE, scene, camera, lod: L }).then(async () => { if (PCF('depth')) (await import('./depthfirst.js')).depthFirst({ THREE, scene, L, kinds: '^part:(bommie|tower|terrace)$' }); }); }   /* v266: on computers too; the rock's pieces get their own depth-first copies (the whole rock's is hidden with it) */   /* one frame with the lighter shapes first; never a draw outside the frame loop */ }).catch((e) => console.warn('lighter shapes', e));   // after the loading screen: never adds to the wait
  if (MASS) import('./world.js').then((m) => { m.SANDNET.on = true; });
  if (window.LATE_COUNTS && Q.get('late') !== '0' && !Q.get('fish')) (async () => { for (let i = 0; i < 400 && !(LODC && (!ASTC || !ASTC.S.on || ASTC.S.err || SKINS || !PHONE || Q.get('fullskin') === '0')); i++) await new Promise((r) => setTimeout(r, 100)); LATE = (await import('./latefish.js')).lateFish({ fish, scene, renderer, camera, counts: window.LATE_COUNTS, lod: () => LODC, skins: () => SKINS, packer: PACKER, queue: () => ASTC && ASTC.S.queue.length }); })().catch((e) => console.warn('late fish', e));   // the new twenty, once the tank runs
  // the hawksbill, the eagle ray, and the cuttlefish (src/bigs.js), last of all; ?bigs=0 = without them, ?bignow = seen at once
  if (window.REEF2 && Q.get('bigs') !== '0') (async () => { const t0 = performance.now(); for (let i = 0; i < 1200 && !(ready && doc && (SNAILS || Q.get('snails') === '0' || performance.now() - t0 > 60000)); i++) await new Promise((r) => setTimeout(r, 100)); doc.calm(); for (let i = 0; i < 300 && !doc.clr; i++) await new Promise((r) => setTimeout(r, 100)); const B = doc.VB; BIGS = window.BIGS = await (await import('./bigs.js')).bigs({ scene, camera, renderer, packer: PACKER, ground: sandY, clear: (p) => doc.clearAt(p), centre: { x: B.x, z: B.z }, rad: [1.2, 4.6], lift: 1.9, fish: () => fish.all, seenNow: Q.has('bignow'), kinds: Q.get('bigs') ? Q.get('bigs').split(',') : undefined }); })().catch((e) => console.warn('bigs', e));
  if (window.REEF2 && Q.get('snails') !== '0') (async () => { for (let i = 0; i < 900 && !(ready && (!PHONE || Q.get('late') === '0' || !window.LATE_COUNTS || (window.LATE && window.LATE.ready))); i++) await new Promise((r) => setTimeout(r, 100)); const [{ snails }, { ROOM }] = await Promise.all([import('./snail.js'), import('./snailhome.js')]); SNAILS = window.SNAILS = await snails({ scene, ground: sandY, list: ROOM, camera, renderer, packer: PACKER, shy: !Q.has('snailnow'), watch: () => { const L = fish.all.filter((f) => f.size > 0.3 && !f.visit); return BIGS ? L.concat(BIGS.all) : L; } }); })().catch((e) => console.warn('snails', e));   // after the fish, so opening is not slower
  const { PCF } = await import('./phone.js');
  // COMPUTER (2026-12-23): the rocks, then the sand, drawn after everything that stands on them: what a coral or fish hides is never worked out
  if (MASS && PCF('order')) scene.traverse((o) => { if (!o.isMesh || o.renderOrder) return; if (/^(bommie|tower|terrace)$/.test(o.name)) o.renderOrder = 2; else if (o.material === world.sandMat) o.renderOrder = 3; });
  if (MASS && Q.get('onepass') !== '0') scene.traverse((o) => { for (const m of [].concat(o.material || [])) if (m.transparent && m.side === THREE.DoubleSide) m.forceSinglePass = true; });   // see-through fins were drawn twice (backs, then fronts), changing shader each time: 16 draws a frame for sheets. Since v250 on computers too (200-280 k triangles a frame) one layer thick
  if (ASTC && ASTC.S.on && Q.get('earlypack') !== '0') for (let i = 0; i < 600 && ASTC.S.queue.length; i++) { ASTC.tick(1); if (i % 6 === 5) await new Promise((r) => setTimeout(r, 0)); }   // every picture packed before the tank opens, never 330 MB of plain ones at once (2026-12-29)
  if (PHONE && MASS && Q.get('freepics') !== '0') freePictures(renderer, scene, () => true);
  if (MASS) world.addShelf();   // low rock shelves under the corals off the main rock (v253; replaces v252's sand drifts)
  if (MASS) { const ex = [], bx = new THREE.Box3(); scene.traverse((o) => { if (o.isMesh && /^(bta|conch|clam|hostfoot)$/.test(o.name)) { bx.setFromObject(o); ex.push([(bx.min.x + bx.max.x) / 2, bx.min.y + 0.05, (bx.min.z + bx.max.z) / 2, 0.36 * Math.min(bx.max.x - bx.min.x, bx.max.z - bx.min.z)]); } }); window.CONTACT_N = contactShade(ex); }   // soft shade where each piece meets the rock (world.js)
  BB.note('running'); ready = true; last = performance.now(); loadEl.style.opacity = 0; setTimeout(() => loadEl.remove(), 1100); dispatchEvent(new Event('reef-ready'));   // awake.js: the 'tap once' note waits for this (60 fps in a frame, 2026-12-01)
})();
requestAnimationFrame(frame);
window.UNSEEN = UNSEEN; window.reef = { get _doc() { return doc; }, orb: fly, fly, orbitAt: (c, a, d, el) => { cam.mode !== 'free' && setMode('free'); fly.ghost = 'tool'; fly.orb = { pt: new THREE.Vector3(...c), d, az: a, el, y0: a, p0: -el }; fly.yaw = fly.ty = a; fly.pitch = fly.tp = -el; fly.go = null; fly.vel.set(0, 0, 0); fly.push = 0; }, tileAt, dyn: DYN, THREE, overlap: OVERLAP, camera, cam, fish, world, renderer, scene, setMode, setQuality, sun, tick: step, isReady: () => ready,
  follow(id) { const f = fish.all.find((q) => q.sp.id === id && q.home) || fish.all.find((q) => q.sp.id === id); if (!f) return false; if (cam.target) cam.target.followed = false; cam.target = f; startFollow(); setMode('follow', true); return true; } };
