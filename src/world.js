// The endless reef: a deterministic world generated in 20 m tiles around the viewer.
import { elk6Material, elk6Shape } from './elk6.js';
import { dressSand } from './seabed.js';
import { FAR, FAR_A, FAR_B, farHeads, farShade, farBank } from './farreef.js';
import { UNSEEN, coralUnseen } from './rockfield.js';
import { ROCKSKIN, rockSkin, rockSkin2 } from './rockskin.js';
import { makeShelf, shelfMesh } from './reefshelf.js';
import * as THREE from 'three';
import { EDGE, carpetSheet } from './carpet_sheet.js';
import { CARPET_RIM, CARPET_RIM_NOTCH } from './coral_carpet_rim.js';
import { FAN_DEPTH } from './fanclear.js';
import { AUTHORED as AUTH0, REEF, V2, RF } from './reefdesign.js';
import { buildPrototypes, PALETTE, rngFrom, CARPET_KINDS, sandTexture, rockTexture, coralTexture, fanTexture } from './corals.js';
import { CALM, underwater, U } from './water.js';
import { LOOK } from './fish.js';
import { scanParts, mirrored, cardMaterial } from './scan.js';
import { PHONE, PCF, shrinkTex } from './phone.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ANS, print, log } from './answers.js';
import { stoneGeometry, stoneMaterial } from './stones.js';

export const CS = 20;          // tile size (m)
const RAD = 2;                 // tiles kept around the viewer
const VIEW = 42;               // nothing is drawn beyond this (lost in the blue)
const NEAR = 6, MID = 18, SHADOW = 12;   // grown corals: full detail inside NEAR m, mid tier to MID, far tier beyond; shadows from light stand-ins inside SHADOW (PERF.md)
const SEG = 40;

function h2(x, y) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
export function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (h2(xi, yi) * (1 - u) + h2(xi + 1, yi) * u) * (1 - v) + (h2(xi, yi + 1) * (1 - u) + h2(xi + 1, yi + 1) * u) * v;
}
function fbm2(x, y) { return (noise2(x, y) * 0.5 + noise2(x * 2.03 + 7, y * 2.03) * 0.25 + noise2(x * 4.1, y * 4.1 + 3) * 0.125 + noise2(x * 8.3, y * 8.3) * 0.0625) / 0.9375; }
export function baseY(x, z) { return (fbm2(x * 0.03, z * 0.03) - 0.5) * 3.4 + (fbm2(x * 0.13 + 50, z * 0.13) - 0.5) * 0.5 + (noise2(x * 0.9, z * 0.9) - 0.5) * 0.05; }

// TOP / SIDE: the OLD per-spot dice. NOT read by the generator since 2026-11-17 (placement = zoneWeights below, ARRANGE.md); kept for reference.
const TOP = [['wbush', 3], ['elk', 1.3], ['staghorn', 2.4], ['bubble', 1.5], ['lbrain', 1.5], ['leather', 1.6], ['tablec', 1.2], ['favia', 1.3], ['anemone', 0.9], ['carpet', 1.0], ['tubes', 1], ['polyp', 2]];   // finger left the TOP 'tubes' slot 2026-11-17: its card pops seen from below on stone tops
const SIDE = [['fan', 2.6], ['finger', 1.4], ['whips', 1.4], ['polyp', 3.2], ['staghorn', 1], ['favia', 1], ['lbrain', 0.7], ['wbush', 0.8]];
// 2026-11-24 (owner: 'things look way out of proportion'; tools/ratios.mjs in emperor lengths vs ref/frames/t16.jpg): white bush 2.5 -> video 1.6, staghorn 2.6 -> 1.9, cup coral 1.9 -> 1.4, so wbush x0.63, staghorn / cupc x0.72 (was wbush [0.7, 1.3], staghorn [0.5, 1.2], cupc [0.25, 0.6]); rock, carpet, conch, fan, brains already match
const SIZE = { helmet: [0.085, 0.125], cupc: [0.18, 0.43], seastar: [0.025, 0.045], finger: [0.3, 0.8], fungia: [0.04, 0.10], wbush: [0.44, 0.82], staghorn: [0.36, 0.86], tablec: [0.5, 1.2], maze: [0.25, 0.56], lbrain: [0.6, 1.1], favia: [0.26, 0.58], stag: [0.6, 1.3], elk: [1.0, 1.9], bush: [0.5, 1.0], bubble: [0.4, 0.85], brain: [0.4, 0.95], leather: [0.38, 0.75], table: [0.5, 1.0], cup: [0.3, 0.6], anemone: [0.4, 0.62], carpet: [0.26, 0.40], tubes: [0.4, 0.8], whips: [0.6, 1.2], fan: [1.0, 1.8], polyp: [0.03, 0.06], star: [0.1, 0.17] };
const CAP = { rockA: 420, rockB: 420, rockC: 420, stone: 1200, polyp: 7000 };
const NO_SHADOW = new Set(['polyp', 'star', 'whips', 'anemone', 'bush', 'tubes', 'cup', ...Array.from({ length: CARPET_KINDS }, (_, k) => 'carpetFur' + k)]);
const SAME = Object.fromEntries(Array.from({ length: CARPET_KINDS }, (_, k) => ['carpetFur' + k, 'carpet' + k]));   // meshes that draw the instances of another type (tentacle shells on the disc)
// ONE SEAT PER COLONY, EVERY KIND (owner 2026-11-12: "we have elks growing straight out of brains"; Fable's Part 0, TASTE 35).
// FOOT = measured footprint per unit size (node tools/footprint.mjs: from the geometry the page draws): h = height, rl = widest
// in the lowest 35 % of h, rh = widest above. A colony = two discs (base, crown) at its seat. genTile keeps every random draw
// as before, then accepts colonies in creation order only if no disc cuts a disc of an accepted colony (height spans overlap
// AND horizontal distance < r1 + r2). CLUMP = may overlap its own kind (white bush clumps, approved; old bush; fan pairs). COVER = tiny
// or not-yet-rebuilt things: tested against accepted colonies, claim nothing. Rocks / stones are seats, not colonies.
const FOOT = { acup: [1, 0.803, 0.738], obrain: [1, 1.036, 0.709], gbrain: [1, 0.83, 0.83] /* dipl widened x1.32 2026-12-21: real colonies are low domes, ours stood like a thimble (models/bak-dipl-2026-12-21) */, helmet: [1, 0.535, 0.515], cupc: [1, 1.224, 1.319], seastar: [1, 3.76, 3.687], finger: (typeof location !== 'undefined' && new URLSearchParams(location.search).has('oldfinger')) ? [1, 0.655, 0.743] : [1, 0.685, 0.67]   /* pori1 measured 2026-12-02 tools/footprint.mjs */, fungia: [1, 1.489, 1.421], wbush: [1, 0.918, 0.97], staghorn: [1, 0.657, 0.816], tablec: [1, 0.343, 0.83], maze: [1.015, 0.85, 0.848], carpetL: [0.617, 1.089, 1.012], lbrain: [1.021, 0.969, 0.945], favia: [1.014, 0.921, 0.912],
  elk0: [1.001, 0.985, 0.946], elk1: [1.006, 0.605, 0.766], elk2: [1.002, 0.616, 0.928], elk3: [0.993, 0.921, 1.082], elk4: [0.992, 0.982, 1.105], elk5: [0.995, 0.591, 0.538],
  fan: [0.97, 0.417, 0.416], bush: [0.96, 0.458, 0.836], bubble: [0.996, 0.562, 0.571], brain: [0.85, 0.641, 0.646], leather: [0.478, 0.2, 1.123],
  table: [0.323, 0.15, 1.095], anemone: [0.98, 0.623, 1.036], cup: [0.62, 0.594, 1.139], tubes: [0.96, 0.362, 0.536], whips: [0.96, 0.163, 0.365],
  star: [0.14, 1, 0.667], polyp: [0.5, 0.0, 1], stag: [0.999, 1.015, 0.985] };
const ROOM_CAP = { lbrain: +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('braincap')) || 400,   /* 2026-11-22: 22 -> 90 so brains come from every patch round the reef; the BRAIN_GAP rule keeps them apart */ staghorn: 400, fan: (typeof location !== 'undefined' && new URLSearchParams(location.search).get('base') === 'old') ? 16 : 8,   /* round 28 (new rock): 20 fans seated first took the crest and cut every white bush / elkhorn / cup */ elk: 10, tablec: 14, cupc: 30,   /* BEAUTY.md round 5 (owner: "overload of the tables ... bigger more majestic elks"): elk + fan now seat first (HERO_FIRST), so they are capped; over-cap elk / table spots re-pick another kind */   /* r4 counts (tools/roomcount.mjs): staghorn 211 kept = the pale wall; capping it let fans take over (108) */ favia: 400, maze: 400, finger: 400, fungia: 10 };   /* 2026-11-22: favia 22 / maze 18 / finger 40 -> 60 / 60 / 80: SAME_GAP now keeps each kind apart, so the caps no longer need to (they were turning spots refused by SAME_GAP into bare rock) */   // BEAUTY.md round 3: candidates per room (the seat pass may drop some)
const CLUMP = new Set(['wbush', 'bush', 'fan', 'staghorn']), COVER = new Set(['polyp', 'star', 'seastar', 'cone', 'helmet']);
const UNDER = ['seastar', 'clam', 'cone', 'helmet'], UNDER_W = { seastar: 1, clam: 0.7, cone: 1.3, helmet: 0.8 };   // helmet (BEAUTY.md round 2 E): bullmouth helmet scan, the video's pink-lipped shell (no conch scan exists)   // understory kinds (PRETTY.md move 4) and their shares   // carpet (light, 2026-11-16) is a real colony now: it claims its seat
const kindOf = (k) => k.replace(/[0-9]+x?$/, '');
const footOf = (k) => FOOT[k.replace(/x$/, '')] || FOOT[kindOf(k)];
export const OUTCROP_LOG = [];   // ?outcrop=1: each hand-set colony, kept / shrunk / dropped by the one-seat rule
if (typeof window !== "undefined") window.OUTCROP_LOG = OUTCROP_LOG;
export const OVERLAP = { dropped: 0, kept: 0, shrunk: 0 };   // counted over every tile built (pagecheck prints it)
function pick(list, rng) { let t = 0; for (const e of list) t += e[1]; let r = rng() * t; for (const e of list) { r -= e[1]; if (r <= 0) return e[0]; } return list[0][0]; }
// REEF ARRANGEMENT (owner 2026-11-16: "arrange the corals in a way that is realistic and convincing, not just randomly
// dumped"; TASTE 37; rules and sources in ARRANGE.md). Replaces the independent TOP / SIDE dice per spot (TOP / SIDE above are
// no longer read by the generator). Per spot: its zone (height on the outcrop, facing up or sideways, seaward or lee of the one
// current of the area) gives the species weights (rule 1, Goreau 1959); a species repeats on neighbouring spots with patch
// odds (rule 2, Tunnicliffe 1981; domes stay single); the highest up-facing spot of each outcrop holds ONE large anchor
// colony and the rest are skewed small (rule 3, Bak & Meesters 1998); fans stand broadside to the current and elkhorn turns
// its measured long axis along it (rule 5, Wainwright & Dillon 1969, Shinn 1963). The one-seat pass keeps the gaps (rule 4).
const PATCH = new Set(['staghorn', 'wbush', 'finger', 'fan', 'polyp', 'tubes', 'whips']), PATCH_ODDS = 0.75, PATCH_R = 1.3;
const ELK_AXIS = [39.2, 4.3, 69.4, 53.9, 18.1, 41.8];   // deg from +z, PCA of the upper 70 % of models/grown/elk<k>.bin (ARRANGE.md rule 5)
const availKind = (k) => !ONLY_OK || APPROVED.includes(k);
// one current per area (4 x 4 tiles): unit vector [x, z]
function currentAt(x, z) { const a = h2(Math.floor(x / (CS * 4)) + 17, Math.floor(z / (CS * 4)) - 5) * 6.2832; return [Math.cos(a), Math.sin(a)]; }
function zoneWeights(top, hgt, sea, r, mini) {
  const w = {}, s = (k, v) => { if (v > 0 && availKind(k)) w[k] = (w[k] || 0) + v; };
  if (top) {
    if (mini) { s('favia', 1.6); s('maze', 1.2); s('lbrain', 0.8); s('carpet', 0.8); s('bubble', 1); s('finger', 0.6); }
    else if (hgt > 0.72) { s('elk', r >= 1.1 ? 2.5 : 0); s('cupc', 1.2); s('tablec', 1.5); s('wbush', 1.5); s('leather', 0.8); }   // crest
    else if (hgt > 0.42) {   // upper shoulder
      if (sea > 0.2) { s('elk', r >= 1.1 ? 1.5 : 0); s('cupc', 1.2); s('tablec', 2); s('wbush', 2); s('leather', 0.6); }   // seaward: elkhorn (round 5: A. palmata zone = crest AND upper seaward slope, Goreau 1959 Ecology 40), tables (kept level), Pocillopora
      else if (sea < -0.2) { s('staghorn', 3.5); s('wbush', 0.6); s('bubble', 0.6); }   // lee: staghorn thicket
      else { s('wbush', 2); s('staghorn', 1.2); s('tablec', 0.8); s('cupc', 0.6); }
    } else {   // foot: massive domes (sediment tolerant), soft things
      s('lbrain', 1.6); s('favia', 1.6); s('maze', 0.8); s('carpet', 1.0); s('bubble', 1); s('anemone', 0.7); s('finger', 0.6);
      if (sea < 0) s('staghorn', 1.2);
    }
    s('polyp', 1.2);
  } else {   // flanks
    if (sea > 0.3) { s('fan', 3); s('finger', 1); s('whips', 1); }   // seaward edges: fans
    else if (sea < -0.3) { s('finger', 2.2); s('staghorn', 0.8); s('tubes', 1.2); }
    else { s('finger', 1.8); s('fan', 1); s('favia', 0.6); s('tubes', 1); s('whips', 0.8); }
    s('polyp', 2.5);
  }
  return w;
}
function pickW(w, rng) { let t = 0; for (const k in w) t += w[k]; if (t <= 0) return null; let r = rng() * t; for (const k in w) { r -= w[k]; if (r <= 0) return k; } return null; }

// SCAN corals (src/scan.js, CORALS-NEXT.md): real Smithsonian specimens. Reef kind -> its specimens. Each specimen is
// drawn as the scan itself (near tier: only the SCAN_NEAR nearest of the kind that stand over a third of the screen high)
// or as its picture card (everything else). wbush = white bush, Pocillopora damicornis USNM 81450 (models/coral/bush0).
// The grown staghorn (models/grown/stag*) is kept on disk, no longer placed: the white bush took its place.
// lbrain = lobed brain (video: the red dome, right; ref/target/lobo.png), Mussa cactus USNM 44 (models/coral/lobo0, the
// 20 k thumb: direct decimation of the 150 k showed shards); since 2026-11-12 drawn as lobo0L (below). Replaces the old 'brain'
// prop in TOP / SIDE (CORALS-NEXT 3b).
// SIZE measured: video width lobed brain / white bush 172 / 211 px (t 19 s) x width/height bush0 1.79 / lobo0 1.72 -> x0.85.
// Switch (owner 2026-11-11: "they pop up", "it grows right before my eyes", then "dots"): over SCAN_TUNE.switch of the screen
// high a colony becomes the scan, under switch x back the card again (hysteresis: no flicker at the edge). The change is a
// short DISSOLVE in time (SCAN_FADE seconds; Fable 2026-11-12: 0.15 s, area already matches so a long one only shows dots; scan and card each draw their share of pixels by one screen dither), then
// it is fully one or the other: never a jump in one frame, never a colony left half-dissolved (that was the dots).
// Nearest first, at most SCAN_NEAR scans (24 x 20 k).
// Test switches (tools/reefpop.mjs, cardtruth.mjs): ?scanall = every colony the scan (the truth); ?scanold = one-frame
// swap at 1/6 with 10 scans (the version the owner saw pop).
const SQ = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const NO_CARD = typeof THREE !== 'undefined' ? new THREE.MeshBasicMaterial({ visible: false }) : null;   // round 15: the room never draws picture cards (middle meshes at every distance, TASTE 48), so their 2048 x 1024 atlases (12 = ~130 MB GPU + their mips in JS memory) are no longer loaded there
const ON_ROCK = SQ.get('onrock') === '1';   // OFF (b12: the bommie top was already full at real colony sizes: kept colonies fell ~110 -> ~60, the rock looked barer)   // BEAUTY.md round 9: room sand spots go onto the bommie's top instead (?onrock=0 = old foot band)
const FAN_PAIR = SQ.get('fanpair') !== '0';
const WALL_DOMES = +(SQ.get('walldomes') ?? 0);   // BEAUTY round 19: size factor of encrusting domes on the bommie walls; 0 = none (round 3-18 state)
const WALL_CUPS = +(SQ.get('wallcups') || 0);   // OFF by default (b12: the plating cups seen face-on read as pink rings / donuts on the wall)   // BEAUTY.md round 9: plating shelves on the bommie walls per room
const ELK_ROOM = +(SQ.get('elk') || 1.35);   // BEAUTY.md round 5 (owner: "bigger more majestic elks"): real Acropora palmata colonies reach ~2 m high and 3-4 m across (NOAA Fisheries species profile); SIZE.elk x1.35 in the room (x1.6 = one 4.7 m colony covering the crest). ?elk=
// THE TUNING KNOBS (owner 2026-11-12: the card -> 3D switch still shows a little; "have this as a variable which we
// will play with down the road when we are drawing everything"). SCAN_TUNE.switch = how tall on screen (share of the
// screen height) a colony must stand to become the 3D scan. SMALLER = the switch happens FARTHER away (less visible,
// more 3D copies drawn: about 20 k triangles each, up to SCAN_TUNE.max of them). back = it returns to the card under
// switch x back (hysteresis). fade = dissolve seconds. Try without editing: ?scanswitch=0.08&scanmax=40, or live in
// the browser console: SCAN_TUNE.switch = 0.08 (max can only go down live; raise it with ?scanmax). Run
// `node tools/reefpop.mjs` after settling on new values.
const OUTCROP = SQ.has('outcrop');
// CORAL MASS (mass.html / ?mass, owner 2026-11-17: "one large central very dense cluster of coral. Not an endless tank just one
// mass. But explorable because the cluster is large, let's say two computer screens"): tile 0,0 holds ONE outcrop of radius
// MASS_R (12 m across) on a raised mound, built by cluster() with many more stones and coral spots; every other tile is bare sand.
// Same zone / patch / anchor / one-seat rules as the reef (ARRANGE.md), so it is arranged, not dumped.
export const MASS = typeof window !== 'undefined' && (!!window.MASS || SQ.has('mass')), MASS_R = 4.6; const MOUND_K = 0.06;   // hand-set proof outcrop in tile 0,0 (genTile handOutcrop, ARRANGE.md)
// THE REEF ROOM (ROOM.md, owner 2026-11-17: "no more endless tank. more like a self enclosed room ... about 3 computer screens
// wide ... one central very dense reef of all our corals, randomly generated each boot"). mass.html is the room: ONE bommie in the
// middle (models/coral/bommie1R: a whole Porites lobata scan at bommie size, ROOM.md step 2) carrying the reef (ARRANGE.md zones
// on its own surface, seats from tools/bommie_seats.mjs), sand round it, the floor dipping away past ROOM_IN into the blue (no
// walls; owner OK'd the haze). The camera stays inside ROOM_IN (main.js). New layout every boot (BOOT; ?seed=<n> repeats one).
export const AUTHORED = MASS && AUTH0 && SQ.get('base') !== 'old';   // THE DESIGNED REEF (src/reefdesign.js); ?reef=random = the composer
export const ROOM_R = 15, ROOM_IN = +(SQ.get('roomin') || (MASS ? (SQ.get('rocklay') === 'line' ? 6.2 : (window.REEF2 || SQ.get('v2') === '1') ? 9.8 : 8.5) : 8.5)),   /* 2026-12-01 TRIANGLE LAYOUT (owner picked 'Yes, wider room'): rocks reach 4.05 m from the centre (tools/rockring.mjs seeds 7/3/11), the camera edge (ROOM_IN - 2) 4.2 -> 6.5 m = ~2.45 m of water round every rock */   /* 2026-11-22 (owner: "with the new sizes now there is way too much bare sand, cut it out and bring the camera closer"): 8.5 -> 6.2 with the rock x0.65 (sand melts into the blue at 4.7 m, the skirt reaches ~4.6 m) */ ROOM_C = [CS / 2, CS / 2], REEF_R = MASS && !SQ.get('roomin') ? 6.5 * +(SQ.get('reefk') || 0.7) : 8;   // SMALLER ROOM (owner 2026-11-19: "Smaller room", less sand): camera edge 11 -> 9 m (coral reaches ~6.5-7.5 m, p98 over seeds 3/7/11), sand gone into the blue by ROOM_SAND
export const ROOM_SAND = ROOM_IN - 1.5;   /* render 2: the visible sand was the strip in FRONT of the camera (old fade kept sand within 5 m of the eye): render 3: coral p50 sits 3.2 m out, so fade 5.5 -> 7 m, coral skirt REEF_R 8 -> 6.5 (nothing in the haze), under the camera too */   // sand fully melted into the blue here (was ROOM_IN + 0.5 = 11.5 m), fade starts 1.5 m inside it = at the coral's edge; the floor dips from here   // REEF_R: the coral skirt on the sand round the bommie (owner: corals the largest part of every view; the camera is never more than ~3 m from it)
// TRIANGLE LAYOUT switches (rule 23; see triPlace below)
const TRI = SQ.get('rocklay') !== 'line', TRI_CHAN = +(SQ.get('chan') || (AUTHORED ? REEF.channel : 0.8)), TRI_PHI = AUTHORED ? Object.fromEntries(Object.entries(REEF.rocks).map(([k, r]) => [k, r.phi])) : { terrace: +(SQ.get('terrphi') ?? -35), tower: +(SQ.get('towerphi') ?? -155) };
export const BOOT = AUTHORED ? REEF.boot : MASS ? (SQ.has('seed') ? Number(SQ.get('seed')) >>> 0 : (Math.random() * 4294967296) >>> 0) : 0;
// BASE ROCK (owner 2026-11-22: "Rebuild base first"): ONE live-rock formation with its cave, built by R4 (PICTURE-TO-3D.md; tools/base_all.sh,
// pictures ref/pics/base/), replaces the Porites scan bommie and its two extra Porites outcrops (a grey live-rock cave next to an olive
// Porites dome read as two kinds of rock). Painted from Gemini's pictures (no scan shader, no crust / encrust layers: the paint holds the
// coralline). Size: mouth = 0.18 of the length; mouth 0.86 m (video: ~1.7 emperor lengths) -> 4.8 m long, 2.1 m deep, 1.5 m tall (~3 fish,
// ROCK SCALE note below). Cave faces the camera's opening view. ?base=old = the Porites bommie room as before.
export const BASE = MASS && SQ.get('base') !== 'old', BOM_NAME = BASE ? RF('baserock') : 'bommie1R';
const CAVE_CLEAR = +(SQ.get('caveclear') || 0.9), BRAIN_FOOT = +(SQ.get('brainfoot') || 0.5);   // round 28 (m)
// ARRANGE rule 16, COMPOSED LAYOUT (2026-11-22, owner on a screenshot: "figure out better placement logic for corals this looks like a
// blind mouse picked it out in a hurricane. research design, best practices"). Before: ~2000 candidates rolled per spot, then ~10 rejection
// rules (caps, same-kind gaps, brain spread, cave, overlap) threw out ~97 %; the ~70 left were whatever survived, so the layout had no
// intent (equal-weight colonies dotted over sand, two pink pieces side by side, bare rock face). Now the layout is DESIGNED first, then seated.
// Principles (reef aquascaping borrows them from painting / sculpture: Reef Builders "rule of thirds"; Reefs.com "aesthetics of aquascaping":
// focal point, negative space, composition; game set dressing: hero / support / scatter, Spore's "random but well spaced, varied scale"):
//  a. ONE FOCAL POINT on a third, not the centre: the primary hero sits on the third of the rock opposite the cave (the cave is the second
//     focal point), so the two balance asymmetrically. A secondary hero, a different form, at the other end.
//  b. GROUPS, NOT DOTS: corals stand in groups (vignettes) of an odd number: hero + 2 / 4 / 6 supports, the supports smaller and stepping
//     DOWN the slope from the hero (tall behind, low in front: layering). Groups are spaced (?ggap=, 1.45 m) so bare rock / sand lanes read
//     between them as rest areas (negative space).
//  c. CONTRAST INSIDE A GROUP: supports differ from their hero in form (branch / plate / dome / soft / fan) and colour, and from each
//     other; a kind may repeat ACROSS groups at another size (rhythm), rarely inside one.
//  d. SIZE HIERARCHY: primary > secondary > other heroes > supports; size set by role, not dice.
//  e. ZONES STAY (rules 1-5): crest heroes are tall branching / plates; foot groups are domes, fingers, staghorn; fans at the rock's ends.
//  f. SAND: nothing alone on open sand. Foot groups hug the rock's foot at its ends and back and one each side of the cave mouth
//     (framing it); the sand in front of the cave stays open.
// Each support slot has 3 alternate seats; the seat pass keeps the first that fits (SLOT_DONE). ?arr=old = the old dice + rejection.
const COMPOSE = MASS && BASE && SQ.get('arr') !== 'old';
const DRIFT = SQ.get('arr') !== 'mix';
const FRONT = SQ.get('front') !== '0';   // FRONT ROWS (2026-12-02, owner 'Fix ... publish'): big heads round the main rock's foot, bare main rock 50 -> 46 % (ROCK-COVER try 22); ?front=0 = the 5 low foot drifts
// ARRANGE rule 25, SIGNATURE PALETTE (2026-12-02, owner: 'the tank is looking pretty random again ... study again design best practices'):
// rule 20's caps (a kind leads <= 2 drifts, never the kind of its 3 nearest neighbours, a 60-30-10 score over ~13 kinds) made every tank
// one of everything: 12 kinds in 22 mostly single drifts on seed 7. Contest aquascapes major on a FEW species, several colonies of each
// placed round the tank as fields (Reef Builders on IAPLC 2023; Senske 2023: repetition builds the theme). Now each boot picks ONE hero
// kind (tall silhouette), ONE field kind, ONE brain kind and the two colour jewels (acan, open brain); drifts repeat only these. ?pal=off = rule 20.
const PALM = DRIFT && SQ.get('pal') !== 'off';
// DESIGN PASS (2026-12-04, owner: "give a real good look regarding design colors, sizes, placement ... a lot is to be desired"). Measured on seeds
// 7/3/11 (tools/sizecheck.mjs, ratios.mjs, kindpal.mjs) vs ref/frames t3/t16: median coral height 0.11-0.15 of the main rock (video ~0.5), 64-72 %
// of colonies under 0.2 (video: none; its smallest piece ~0.6 emperor lengths tall); 13 acan cups + 9 open brains of 11-14 cm on seed 7 = dots;
// staghorn tan ~70 % of all coral pixels (sat 0.51 vs the video's 0.10-0.37). FEWER, BIGGER, LESS TAN: jewels capped (acan 1 drift, open brain 2)
// and a size up, rim / ledge drift tries halved and rim leads at the top of their range, lobed brain to the video's ~1.2 emperor lengths,
// staghorn no longer a FIELD kind (a tan field covered every rim). ?design=0 = before.
const DESIGN = PALM && SQ.get('design') !== '0';
// BIG PIECES (2026-12-04, owner 'we did the bare rock 17 times. What gives.' -> measured: the video's main rock is 55-60 % bare (tools/vidrock.py), ours
// 46 %: cover was never the gap. The gap is SIZE: video pieces median ~0.5 of the rock height (~6 big ones), ours 0.16 (32 pieces, 19 under 0.2).
// Fewer drifts, the kinds at the video's fish-anchored heights, jewels as single accents. ?big=0 = before.
const BIG = DESIGN && SQ.get('big') !== '0';
const ISLE = SQ.get('isle') !== 'old';   // ROCKS step 3 (2026-12-01, owner: 'the new rocks are pretty bare'): tower + terrace get 5 drifts each with members on their own flat seats; ?isle=old = v165 (3 + 3 leads, terrace leads only)   // ARRANGE rule 20 (2026-12-01): drifts of one kind; ?arr=mix = rule 16's mixed groups
const BAND_DBG = []; if (typeof window !== 'undefined') window.BAND_DBG = BAND_DBG;
let FORCE_YAW = null, CUR_SLOT = -1, CUR_ALT = 0, FORCE_S = 0, FORCE_V = -1, FORCE_M = -1; const COMP_LOG = [];
const FORM = { acup: 'dome', obrain: 'dome', gbrain: 'dome', wbush: 'branch', elk: 'branch', staghorn: 'branch', tablec: 'plate', cupc: 'plate', lbrain: 'dome', maze: 'dome', favia: 'dome', finger: 'soft', fan: 'fan' };
// ARRANGE rule 17, COLOUR (2026-11-22, owner: "have you considered colors?"). The video's palette is the 60-30-10 rule of painters and
// interior designers: ~60 % warm neutrals (cream bush, tan fan, rose / brick brains), ~30 % cool (lilac plates, mauve, a little teal), ONE
// strong accent (the sea-green carpet) near the focal point. Each colony gets a LOOK = specimen v, colour-form row m (the 4-row colour tables
// of BEAUTY round 8, chosen here instead of hashed in the shader), hue and role; the composer keeps the role shares and puts the accent
// in the primary group. Rows: bush 0 own (bush0 white, bush1 pink), 1 lilac, 2 pale gold, 3 olive-tan; staghorn 0 cream, 1 teal, 2 green.
// ON-SCREEN TRUTH (tools/kindpal.mjs after the palette solve, 2026-11-22): the table's 'lilac' cup is rose-taupe, the maze is a brick-brown
// dome, the pink bubbly dome is the lobed brain (lbrain = painted lobo2), favia is pale cream. Video t16 (tools/piececol.py): warm earth
// (fan, brick brain, elkhorn, hue 16-52) ~60 %, LIGHT pieces (white bush, mauve dome, pale clam, rose plates) ~30 %, one green accent.
const LOOKS = { wbush: [[0, 0, 'white', 'light'], [1, 0, 'pink', 'light'], [0, 1, 'lilac', 'light'], [1, 2, 'gold', 'warm'], [0, 3, 'tan', 'warm']],
  staghorn: [[-1, 0, 'cream', 'light'], [-1, 1, 'teal', 'accent'], [-1, 2, 'green', 'accent']], maze: [[-1, -1, 'brick', 'warm']], cupc: [[-1, -1, 'rose', 'light']],
  tablec: [[-1, -1, 'tan', 'warm']], finger: [[-1, -1, 'olive', 'warm']], favia: [[-1, -1, 'cream', 'light']], lbrain: [[-1, -1, 'mauve', 'light']], gbrain: [[-1, -1, 'gold', 'warm']], obrain: [[-1, -1, 'mint', 'light']], acup: [[-1, -1, 'orange', 'warm']],
  fan: [[-1, -1, 'rust', 'warm']], elk: [[-1, -1, 'ochre', 'warm']] };
const ROLE_T = DESIGN ? { warm: 0.35, light: 0.55, accent: 0.1 } : { warm: 0.6, light: 0.3, accent: 0.1 };   // PALETTE (2026-12-04, tools/palshare.py --ref on t16 + t3, coral pixels): light / pink / lilac 43 %, tan / orange / yellow 24 %, green 16 %, dark 15 % = light ~0.6 of the coloured share; rule 17's 60 % warm was set from colour tables, not measured
const hueOf = (k, v) => (LOOKS[k] || [[0, 0, k]])[0][2];
// THE DESIGNED REEF: turns src/reefdesign.js into the composer's own output format (one spot per piece, one slot, no alternates)
function authored(gy) {
  const M = bomPlace(), out = []; let slot = 0;
  const put = (kind, wx, wz, s, yaw, v, RK) => {
    const h = (x, z) => Math.max(bommieTop(x, z), gy(x, z)), e = 0.1, gx = (h(wx + e, wz) - h(wx - e, wz)) / (2 * e), gz = (h(wx, wz + e) - h(wx, wz - e)) / (2 * e);
    const k = Math.min(1, 0.9 / Math.max(1e-6, Math.hypot(gx, gz))), nx = -gx * k, nz = -gz * k, nl = Math.hypot(nx, 1, nz), hl = Math.hypot(nx, nz) || 1;   // lean with the ground, at most ~42 deg (never treated as a wall)
    const t = bommieTop(wx, wz), bom = t > gy(wx, wz) + 0.05;
    out.push({ rk: null, dx: nx / nl, dy: 1 / nl, dz: nz / nl, px: wx, py: bom ? t : gy(wx, wz), pz: wz, out: [nx / hl, nz / hl], bom, RK: bom ? RK : undefined, ftype: kind, fv: v, fs: s, fyaw: M.a + yaw * Math.PI / 180, fm: -1, slot: slot++, alt: 0 }); };
  for (const [k, x, z, s, yaw, v, m] of REEF.corals) { put(k, M.x + x * M.c + z * M.s, M.z - x * M.s + z * M.c, s, yaw, v); if (m >= 0) out[out.length - 1].fm = m; }
  for (const R of rockList().slice(1)) for (const [k, x, z, s, yaw, v] of REEF.isles[R.name] || []) put(k, R.T.x + x * R.T.c + z * R.T.s, R.T.z - x * R.T.s + z * R.T.c, s, yaw, v, R);
  for (const R of rockList().slice(1)) for (const [k, x, z, s, yaw, v] of (REEF.ledges || {})[R.name] || []) put(k, M.x + x * M.c + z * M.s, M.z - x * M.s + z * M.c, s, yaw, v, R);   // same, given in the main rock's frame
  return out;
}
function composeRoom(spots, rng) {
  const T = bomPlace(), [[x0, , z0], [x1, y1, z1]] = BOM.bbox, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
  const A = bomW(T, x0, 0, zm), B = bomW(T, x1, 0, zm), KB = bomW(T, xm, 0, z0), F = bomW(T, xm, 0, z1);
  const ex = B[0] - A[0], ez = B[2] - A[2], Lm = Math.hypot(ex, ez), fx = F[0] - KB[0], fz = F[2] - KB[2], Dm = Math.hypot(fx, fz);
  const H = y1 * T.K * T.S, cp = cavePt(), GAP = +(SQ.get('ggap') || 1.2);
  const avail = (k) => availKind(k) && (!!SCAN[k] || k === 'fan' || k === 'elk');
  const P = [];
  for (const s of spots) {
    if (s.bom && s.dy < 0.42) continue;   // walls keep no composed colony (an upright colony on a wall = the old "spots"); 0.42-0.55 = rim seats for small supports only
    if (cp && caveBlock(s.px, s.pz, 0.3)) continue;
    const ddx = s.px - T.x, ddz = s.pz - T.z, rim = footAt(Math.atan2(ddx, ddz)) - Math.hypot(ddx, ddz);
    P.push({ rim: s.RK && s.RK.name !== BOM_NAME ? 0.35 : rim, s, u: ((s.px - A[0]) * ex + (s.pz - A[2]) * ez) / (Lm * Lm), v: ((s.px - KB[0]) * fx + (s.pz - KB[2]) * fz) / (Dm * Dm), h: s.bom ? (s.py - T.y) / H : 0, top: !!s.bom, used: 0 });
  }
  for (const p of P) p.steep = p.top && p.s.dy < 0.55;
  const TOPP = P.filter((p) => p.top && !p.steep), FOOTP = P.filter((p) => !p.top); if (typeof window !== 'undefined') window.COMP_SEATS = { all: spots.filter((q) => q.bom).map((q) => [+q.dy.toFixed(2)]).length, top: TOPP.map((p) => [+p.u.toFixed(2), +p.v.toFixed(2), +p.h.toFixed(2), +p.s.dy.toFixed(2)]), foot: FOOTP.length };
  const TOPM = TOPP.filter((p) => !p.s.RK || p.s.RK.name === BOM_NAME);   // TOWER (2026-12-01): heroes stand on the main rock (an elkhorn on the 2.2 m tower crown broke the lens rule: seed 6 had none)
  const uvd = (p, u, v) => Math.hypot((p.u - u) * Lm, (p.v - v) * Dm);
  const best = (pool, f) => { let b = null, bv = -Infinity; for (const p of pool) { if (p.used) continue; const v = f(p); if (v > bv) { bv = v; b = p; } } return b; };
  const claim = (p, r) => { for (const q of P) if (Math.hypot(q.s.px - p.s.px, q.s.pz - p.s.pz) < r) q.used = 1; };
  const sizeAt = (k, t) => { const z = SIZE[k]; return (z[0] + Math.max(0, Math.min(1, t)) * (z[1] - z[0])) * (k === 'elk' ? (ELK2 ? +(SQ.get('elks') || 0.85) : 0.62) : 1); };   // ELK2: video t16 elkhorn ~2.5 emperor lengths wide (~1.2 m); at 0.62 ours were ~0.6 m   // elkhorn: the room's x1.35 made a 2.5 m colony that filled the top and failed the lens rule
  const radOf = (k, s) => { const f = footOf(k === 'elk' ? 'elk0' : k) || [1, 0.8, 0.8]; return Math.max(f[1], f[2]) * s; };
  const roleN = { warm: 0, light: 0, accent: 0 }; let lookN = 0;
  const roleW = (r) => r === 'accent' ? (roleN.accent >= Math.max(1, Math.round(ROLE_T.accent * (lookN + 1))) ? 0 : 2) : Math.max(0.12, Math.min(3, 1 + 6 * (ROLE_T[r] - roleN[r] / (lookN + 1))));
  const pickLook = (k, avoid, want, noAcc) => { const w = {}; (LOOKS[k] || [[-1, -1, k, 'warm']]).forEach((L, i) => { let x = want ? (L[3] === want ? 1 : 0) : roleW(L[3]); if (noAcc && L[3] === 'accent') x = 0; if (avoid.includes(L[2])) x *= 0.05; if (want === undefined && pickLook.hero && L[3] === pickLook.hero) x *= 0.45; if (x > 0) w[i] = x; }); const i = pickW(w, rng); return i == null ? null : LOOKS[k] ? LOOKS[k][+i] : [-1, -1, k, 'warm']; };
  const kindRole = (k) => Math.max(...(LOOKS[k] || [[0, 0, k, 'warm']]).map((L) => roleW(L[3])));
  const used = {}, groups = [], caveOK = (q, r) => !cp || !caveBlock(q.s.px, q.s.pz, r + 0.05);
  const pickK = (opts, avoid) => { const w = {}; for (const [k, b] of opts) { if (!avail(k)) continue; let x = b / (1 + 0.6 * (used[k] || 0)) * kindRole(k); for (const a of avoid) { if (a.k === k) x *= a.hard ? 0 : 0.08; else if (FORM[a.k] === FORM[k]) x *= 0.4; } if (x > 0) w[k] = x; } return pickW(w, rng); };
    const mkGroup = (p, role, k, t, nSup) => { if (!p || !k) return null; const L = pickLook(k, groups.slice(-2).map((g) => g.hue), undefined, true) || pickLook(k, []); const s = sizeAt(k, t), r = radOf(k, s); roleN[L[3]]++; lookN++;
    const g = { p, role, k, v: L[0], m: L[1], s, r, nSup, hue: L[2], crole: L[3], sup: [] }; groups.push(g); g.alts = [p, ...P.filter((q) => !q.used && q !== p && q.top === p.top && Math.hypot(q.s.px - p.s.px, q.s.pz - p.s.pz) < 0.5).sort((a, b) => b.s.dy - a.s.dy).slice(0, 2)]; claim(p, Math.min(0.7 * r, 0.9)); used[k] = (used[k] || 0) + 1; return g; };
  const q_elk = (p) => (ELK2 ? (p.s.dy > 0.55 && (used.elk || 0) < 2 ? 1.2 : 0) : (p.s.dy > 0.8 && !(used.elk) ? 0.35 : 0));   // ELK2: the new base rock has few seats facing straight up (none passed 0.8 on 4 layouts: no elkhorn at all)
  const near = (p) => groups.reduce((b, g) => Math.min(b, Math.hypot(g.p.s.px - p.s.px, g.p.s.pz - p.s.pz)), Infinity);
  const nearest2 = (p) => groups.slice().sort((a, b) => Math.hypot(a.p.s.px - p.s.px, a.p.s.pz - p.s.pz) - Math.hypot(b.p.s.px - p.s.px, b.p.s.pz - p.s.pz)).slice(0, 2);
  // a. primary on the third away from the cave (cave at u 0.655), high on the rock; secondary at the far end, toward the back
  const RIMS = (q) => -Math.abs(q.rim - 0.35) * 1.6;   // group sites on the RIM of the top (0.35 m in from the edge): seen in silhouette from every side, spilling over the face
  const HERO_K = [['wbush', 3], ['tablec', 1.2], ['elk', 0], ['staghorn', 0.8], ['cupc', 0.7]];
  const pu = 0.2 + rng() * 0.14, pv = rng() < 0.6 ? 0.85 : 0.15, su = 0.82 + rng() * 0.1, sv = 0.2 + rng() * 0.35;
  const CW = DESIGN && SQ.get('carpet2') !== '0' ? [T.x + -0.24 * T.c + 1.22 * T.s, T.z - -0.24 * T.s + 1.22 * T.c] : null;   // GREEN BY THE HERO (2026-12-04 palette; video t3/t16: the green carpet sits just below-left of the white bush hero): carpet centre, rock frame (-0.24, 1.22), as carpetClear
  const prim = best(TOPM, (p) => p.h * H * 0.8 + RIMS(p) - (CW ? 1.4 * Math.abs(Math.hypot(p.s.px - CW[0], p.s.pz - CW[1]) - 0.9) : uvd(p, pu, pv)) + (p.s.dy > 0.85 ? 0.25 : 0) - (caveOK(p, 0.9) ? 0 : 9));
  let PAL = null;
  if (PALM) { const pw = (o, no) => { const w = {}; for (const [k, b] of o) if (avail(k) && !no.includes(k)) w[k] = b; return pickW(w, rng); };
    // COLOUR BLOCKS: staghorn (tan), table (tan), finger (olive-brown), maze (brick), favia (cream) are the drab kinds; seed 7's first
    // palette was staghorn + finger + favia = a brown tank. At most ONE drab kind among hero / field / brain; the others carry colour
    // (white bush in its random pink / gold / olive / orchid forms, the olive-yellow cup, the mauve lobed or golden grooved brain).
    const DRAB = new Set(['staghorn', 'tablec', 'finger', 'maze', 'favia']);
    const hero = pw([['wbush', 3], ['tablec', DESIGN ? 0.45 : 1.2], ['staghorn', DESIGN ? 0 : 1]], []) || 'wbush', d1 = DRAB.has(hero);
    const field = pw([['cupc', DESIGN ? 0.6 : 1.2], ['wbush', DESIGN ? 1.8 : 1.2], ['staghorn', DESIGN ? 0 : 1], ['finger', 0.6]].filter(([k]) => !(d1 && DRAB.has(k))), [hero]), d2 = d1 || DRAB.has(field);
    const dome = pw([['gbrain', 1], ['lbrain', 1], ['maze', 0.6], ['favia', 0.6]].filter(([k]) => !(d2 && DRAB.has(k))), []);
    PAL = { hero, field, dome, w: {} }; PAL.w[hero] = 0.9; if (field) PAL.w[field] = 1.5; if (dome) PAL.w[dome] = 0.7; if (avail('acup')) PAL.w.acup = 0.55; if (avail('obrain')) PAL.w.obrain = 0.5; if (DESIGN && avail('staghorn') && !PAL.w.staghorn) PAL.w.staghorn = 0.3;   /* PALETTE 2026-12-04: tan staghorn = a minor drift kind (video tan ~14 % of coral pixels: its elkhorn), never the hero or the field */   // jewels are 10-20 cm: a few bright patches, not the bulk
    if (typeof window !== 'undefined') window.PALETTE = PAL; }
  let pk = PAL ? PAL.hero : pickK(HERO_K, []); if (pk === 'elk' && !(prim && prim.s.dy > 0.8)) pk = 'wbush';
  mkGroup(prim, 'primary', pk, PAL ? 0.9 : 0.72, 11);   // PAL: the focal piece is the biggest thing on the rock (seed 7 had a 0.36 m cup as its 'hero')   // 0.95 dwarfed everything (col3 sheet: the table filled a third of the frame)
  // THE ELKHORN HERO (owner 2026-11-24: "I just opened a tank and no elk horn in sight!"; tools/elkcount.mjs: 1 layout in 12 had none and the
  // one it had stood at the far end toward the back): its own seat on the FRONT crest (v ~0.85 = the side the opening view sees), on the rim,
  // facing up enough, away from the cave and the primary group, every boot.
  const ELK_V = +(SQ.get('elkv') || 0.15);   // 0.15 = the side the opening view sees (0.85 put it behind the rock's centre: tools/elkcount.mjs)
  if (ELK2 && avail('elk')) { const pe = best(TOPM, (q) => (q.s.dy > 0.45 ? 0 : -9) + RIMS(q) + q.h * H * 0.3 - uvd(q, 0.5, ELK_V) * 1.2 - (near(q) < GAP ? 9 : 0) - (caveOK(q, 1.6) ? 0 : 9));   // caveOK 1.6: the final cave rule counts the colony's own ~0.6 m reach
    if (pe && pe.s.dy > 0.45) mkGroup(pe, 'secondary', 'elk', 0.7, 6); }
  const sec = best(TOPM, (p) => p.h * H * 0.4 + RIMS(p) - uvd(p, su, sv) - (near(p) < GAP ? 9 : 0) - (caveOK(p, 0.9) ? 0 : 9));
  mkGroup(sec, 'secondary', PAL ? PAL.hero : pickK(HERO_K, groups.map((g) => ({ k: g.k }))), PAL ? 0.55 : 0.7, 9);   // PAL: the far end echoes the hero kind, smaller (repetition ties the room together)   // ELK2: the video's elkhorn is a hero on the crest (t16, upper right)
  if (DRIFT) { composeDrifts({ PAL, P, TOPP, FOOTP, groups, used, roleN, rng, RIMS, caveOK, claim, sizeAt, radOf, avail, kindRole, pickLook, mkGroup, A, B, T, H, bump: (L) => { roleN[L[3]]++; lookN++; } }); }
  else {
  // other rock-top groups: farthest-point over the top, each at least GAP from every group; hero contrasts with its two nearest groups
  for (let i = 0; i < 6; i++) {
    const p = best(TOPP, (q) => Math.min(near(q), 2.4) + RIMS(q) + q.h * 0.4 + rng() * 0.3 - (caveOK(q, 0.6) ? 0 : 9)); if (!p || near(p) < GAP) break;
    mkGroup(p, 'top', pickK([['elk', q_elk(p)], ['cupc', 1.2], ['tablec', 1], ['staghorn', 1], ['wbush', 1], ['fan', p.h < 0.6 ? 0.8 : 0.3], ['lbrain', 0.5]], nearest2(p).map((g) => ({ k: g.k }))), 0.55, 7 + (rng() < 0.5 ? 2 : 0));
  }
  // LEDGES (layering): mid-height shelves of the face get their own small groups, so coral steps down the rockwork at several heights
  // instead of a crown on top and bare rock below (owner's screenshot: nothing between the crest and the sand)
  for (let i = 0; i < 6; i++) {
    const p = best(TOPP, (q) => (q.h > 0.18 && q.h < 0.66 ? 0 : -9) + Math.min(near(q), 2.2) - (caveOK(q, 0.5) ? 0 : 9)); if (!p || p.h >= 0.66 || near(p) < GAP * 0.7) break;
    mkGroup(p, 'ledge', pickK([['cupc', 1.2], ['staghorn', 1], ['wbush', 0.8], ['finger', 0.8], ['maze', 0.6], ['fan', 0.4]], nearest2(p).map((g) => ({ k: g.k }))), 0.4, 4);
  }
  // THE FOCAL ACCENT (RETHINK v3 #2): the video's sea-green carpet anemone, the one big colour piece in front of the rock, centre-left
  // against its foot. One per tank, on the cave's side of the rock, left of the mouth, ~0.9 m across (video: ~1.3 emperor lengths).
  if (availKind('carpet') && SQ.get('carpet') === '1') {   /* OFF by default (carp3: a flat neon slab at the frame edge); ?carpet=1 until it is rebuilt from Chrome-Gemini pictures */ const tu = 0.22, tv = 1.08, cands = FOOTP.filter((q) => !q.used && caveOK(q, 0.55)).sort((a, b) => uvd(a, tu, tv) - uvd(b, tu, tv));
    if (cands.length && uvd(cands[0], tu, tv) < 1.2) { const p = cands[0]; groups.push({ p, role: 'band', k: 'carpet', v: -1, m: -1, s: 0, r: 0.5, nSup: 0, hue: 'green', crole: 'accent', sup: [], alts: cands.slice(0, 3), fbig: +(SQ.get('carpetk') || 1.3) }); roleN.accent++; lookN++; claim(p, 0.55); } }
  // f. THE FOOT BAND (2026-11-22, after the side by side with ref/frames/t16): the video lines the rock's base all along with low, wide pieces
  // (carpet, clam, conch, brain domes) so the grey base barely shows; the sand starts beyond that line. Here: a continuous band hugging the
  // foot all round (cave mouth excepted), one piece every ~0.55-0.8 m, sizes in a rhythm (large, small, medium, small), light and dark
  // alternating, sea fans at the rock's two ends (seaward edges, rule 5). Each piece has alternate seats like a support.
  { const BAND = [['maze', 1], ['lbrain', 0.9], ['gbrain', 0.9], ['obrain', 0.8], ['acup', 0.8], ['favia', 0.7], ['cupc', 0.9], ['finger', 0.9]]   /* domes, plates, low clumps (bush / staghorn / table are >= 0.5 m wide at their smallest: the band strode past the foot) */, RHY = [0.9, 0.45, 0.7, 0.5];   /* the video's front pieces are 0.5-0.8 m (carpet, clam, brains); 0.22-0.55 lined nothing */
    let last = null, n = 0;
    const ends = [Math.atan2(A[2] - T.z, A[0] - T.x), Math.atan2(B[2] - T.z, B[0] - T.x)];
    for (let a = rng() * 0.3, step; a < 6.2832; a += step) {
      const e = footAt(Math.PI / 2 - a), isEnd = ends.some((b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 0.18 * 4.8 / Math.max(1, e));
      let k = isEnd && avail('fan') && !groups.some((g) => g.k === 'fan' && Math.hypot(g.p.s.px - (T.x + Math.cos(a) * e), g.p.s.pz - (T.z + Math.sin(a) * e)) < 2) ? 'fan' : null;
      if (!k) { const w = {}; for (const [kk, b] of BAND) { if (!avail(kk) || kk === last) continue; if (kk === 'lbrain' && (used.lbrain || 0) >= 3) continue; w[kk] = b * kindRole(kk) / (1 + 0.25 * (used[kk] || 0)); } k = pickW(w, rng);
      }
      if (n >= 1 && k !== 'fan' && !used.obrain && avail('obrain') && last !== 'obrain') k = 'obrain';
      else if (n >= 3 && k !== 'fan' && !used.acup && avail('acup') && last !== 'acup') k = 'acup';   // acan: in every layout too (owner: brains with 'color and variety')   // open brain (2026-12-01, owner: brains with 'color and variety'): free-living on the sand at the rock foot = a band piece in every layout; as a draw it lost every time
      const t = k === 'fan' ? 0.35 : RHY[n % RHY.length] * (0.85 + 0.3 * rng()) * (k === 'wbush' || k === 'tablec' ? 0.3 : 1), sz = sizeAt(k, t), r = radOf(k, sz);   // low pieces: bush / table only small in the band
      step = Math.max(0.08, (r * 1.6 + 0.04) / Math.max(1, e));
      const tx = T.x + Math.cos(a) * (e + r * 0.55), tz = T.z + Math.sin(a) * (e + r * 0.55);
      const alts = FOOTP.filter((q) => q.used !== 1 && caveOK(q, r) && Math.hypot(q.s.px - tx, q.s.pz - tz) < 0.6).sort((u, w) => Math.hypot(u.s.px - tx, u.s.pz - tz) - Math.hypot(w.s.px - tx, w.s.pz - tz)).slice(0, 3);
      BAND_DBG.push([+a.toFixed(2), +e.toFixed(2), k, +r.toFixed(2), alts.length, FOOTP.filter((q) => Math.hypot(q.s.px - tx, q.s.pz - tz) < 0.6).length, FOOTP.filter((q) => q.used === 1 && Math.hypot(q.s.px - tx, q.s.pz - tz) < 0.6).length]);
      if (!alts.length) continue;
      const prevHue = groups.length ? groups[groups.length - 1].hue : null, L = pickLook(k, prevHue ? [prevHue] : [], undefined, true) || pickLook(k, []);
      roleN[L[3]]++; lookN++; used[k] = (used[k] || 0) + 1; last = k; n++;
      groups.push({ p: alts[0], role: 'band', k, v: L[0], m: L[1], s: sz, r, nSup: 0, hue: L[2], crole: L[3], sup: [], alts });
      claim(alts[0], r * 0.8);
    } }
  // supports: kinds contrast with the hero and with each other; each one smaller, stepping down / outward from the hero
  const SUP_TOP = [['maze', 1], ['gbrain', 0.6], ['acup', 0.7], ['favia', 0.7], ['finger', 1], ['staghorn', 0.8], ['cupc', 0.6], ['wbush', 0.5], ['lbrain', 0.35], ['tablec', 0.35]];
  const SUP_FOOT = [['maze', 1], ['gbrain', 0.6], ['obrain', 0.7], ['acup', 0.7], ['finger', 1], ['staghorn', 0.8], ['lbrain', 0.3]];
  const LADDER = [0.62, 0.5, 0.42, 0.36, 0.32, 0.28, 0.25, 0.22, 0.2, 0.18, 0.18, 0.16], ROLE_K = { primary: 1, secondary: 0.9, top: 0.8, ledge: 0.65, foot: 0.75, band: 0.7 }, OFF = [0.75, -0.75, 1.7, -1.7, 0, 2.6, -2.6, 0.35, -0.35, 1.2, -1.2, 2.2];
  for (const g of groups) {
    const a0 = Math.atan2(g.p.s.pz - T.z, g.p.s.px - T.x) + (g.role === 'foot' ? Math.PI / 2 : 0);   // rock groups step outward (downslope); foot groups spread along the foot
    const avoid = [{ k: g.k, hard: 1 }];
    for (let j = 0; j < g.nSup; j++) {
      const wantAcc = g.role === 'primary' && j === 0 && roleW('accent') > 0, hues = [g.hue, ...g.sup.map((q) => q.hue)];
      const opts = (g.p.top ? SUP_TOP : SUP_FOOT).concat(wantAcc ? [['tablec', 0.6], ['staghorn', 1]] : []).map(([k, b]) => [k, (LOOKS[k] || []).every((L) => hues.includes(L[2])) || (k === 'lbrain' && (used.lbrain || 0) >= 3) || (wantAcc && !(LOOKS[k] || []).some((L) => L[3] === 'accent')) || (g.crole === 'accent' && (LOOKS[k] || []).every((L) => L[3] === 'accent')) ? 0 : b]);
      const k = pickK(opts, avoid); if (!k) continue;
      pickLook.hero = g.crole; const L = pickLook(k, hues, wantAcc ? 'accent' : undefined) || pickLook(k, hues); pickLook.hero = null; if (!L || (g.crole === 'accent' && L[3] === 'accent')) continue; roleN[L[3]]++; lookN++; const v = L[0];
      let s = sizeAt(k, LADDER[j] * ROLE_K[g.role]); const cap = 0.75 * g.r; if (radOf(k, s) > cap) s *= cap / radOf(k, s);
      if ((k === 'obrain' && s < 0.12) || (k === 'acup' && s < 0.09)) { roleN[L[3]]--; lookN--; continue; }   // open brain is 2x as wide as tall: the radius cap crushed it to 5-8 cm (2026-12-01); never under 12 cm tall
      const r = radOf(k, s), alts = [];
      for (const da of [0, 0.42, -0.42, 0.85, -0.85]) {
        const a = a0 + OFF[j % OFF.length] + da + (rng() - 0.5) * 0.3, d = g.r + r * 0.85 + 0.04 + (da ? 0.1 : 0) + (j >= 7 ? r * 1.6 : 0), tx = g.p.s.px + Math.cos(a) * d, tz = g.p.s.pz + Math.sin(a) * d;
        let b = null, bd = 0.75; for (const q of P) { if (q.used === 1 || alts.includes(q)) continue; const dd = Math.hypot(q.s.px - tx, q.s.pz - tz); if (dd < bd && (!g.p.top || (q.top && q.h <= g.p.h + 0.08)) && (!q.steep || r < 0.45) && caveOK(q, r)) { bd = dd; b = q; } }   // never above its hero (layering)
        if (b && !alts.includes(b)) alts.push(b);
      }
      if (!alts.length) continue;
      for (const q of P) if (!q.used && Math.hypot(q.s.px - alts[0].s.px, q.s.pz - alts[0].s.pz) < r * 0.6) q.used = 2;   // supports reserve lightly (the seat pass decides overlap)
      g.sup.push({ k, v, m: L[1], s, hue: L[2], crole: L[3], alts, j }); avoid.push({ k, hard: 1 }); used[k] = (used[k] || 0) + 1;
    }
  }
  }   // end of the mixed-group composer (?arr=mix)
  // order: heroes by rank, then supports ring by ring (every group's 1st, then every 2nd ...), so no group starves another
  const out = []; let slot = 0;
  const emit = (p, k, v, s, alt, sl, m, fb) => out.push(Object.assign({}, p.s, { ftype: k, fv: v, fs: s, slot: sl, alt, fm: m ?? -1, fbig: fb }));
  for (const g of [...groups].sort((a, b) => (b.k === 'carpet') - (a.k === 'carpet') || (b.k === 'elk') - (a.k === 'elk'))) {   /* the elkhorn hero next: nothing placed before it can cut it out */ g.slot = slot++; g.alts.forEach((p, i) => emit(p, g.k, g.v, g.s, i, g.slot, g.m, g.fbig)); }
  for (let j = 0; j < 12; j++) for (const g of groups) { const q = g.sup.find((x) => x.j === j); if (!q) continue; const sl = slot++; q.alts.forEach((p, i) => emit(p, q.k, q.v, q.s, i, sl, q.m)); }
  COMP_LOG.length = 0; for (const g of groups) COMP_LOG.push([g.role, g.k, g.hue + '/' + g.crole, +g.s.toFixed(2), +g.p.u.toFixed(2), +g.p.v.toFixed(2), +g.p.h.toFixed(2), g.sup.map((q) => q.k + '/' + q.hue + '/' + q.crole[0] + '/' + q.s.toFixed(2)).join(' ')]);
  return out;
}
// ARRANGE rule 20, DRIFTS (2026-12-01, owner: "we've made some better corals but they seem placed randomly"; plan approved "Yes, start placement").
// Rule 16's groups mixed 7-8 kinds round every hero ("a support never repeats its hero's kind"): a fruit salad, and ~1/3 of the planned
// slots were cut at the seat pass because the composer never checked that its pieces fit. Here every site is a DRIFT of ONE kind: the lead
// colony plus 1-4 smaller ones of the same kind and colour, graded in size, each touching the last along the rim (real reefs: same-species
// patches, Tunnicliffe 1981; painters' massing). Contrast lives BETWEEN neighbouring drifts (kind, form, colour). The composer keeps its own
// footprint list (PL) so what it plans fits; the seat pass only settles them on the rock. Heroes get one low companion drift at their foot.
// Each kind leads at most two drifts. The rock's foot gets a few drifts with sand between them (negative space), not a closed ring.
function composeDrifts(c) {
  const { PAL, P, TOPP, FOOTP, groups, used, rng, RIMS, caveOK, sizeAt, radOf, avail, kindRole, mkGroup, A, B, T, H, bump } = c;
  // footprints as the seat pass tests them (cuts(): a base disc rl over the lowest 35 % of the height, a crown disc rh above), so small
  // colonies may sit under a table's or bush's crown, and nothing planned is cut later
  const disc = (q, k, s) => { const f = footOf(k === 'elk' ? 'elk0' : k) || [1, 0.8, 0.8]; return { x: q.s.px, z: q.s.pz, y: q.s.py, h: s * f[0] * (k === 'elk' || k === 'fan' ? 1.4 : 1), rl: f[1] * s, rh: f[2] * s, k }; };
  const clash = (a, b) => { const d = Math.hypot(a.x - b.x, a.z - b.z) - 0.05, ov = (p0, p1, q0, q1) => p0 < q1 && q0 < p1, a1 = a.y + 0.35 * a.h, b1 = b.y + 0.35 * b.h;
    return (ov(a.y, a1, b.y, b1) && d < a.rl + b.rl) || (ov(a.y, a1, b1, b.y + b.h) && d < a.rl + b.rh) || (ov(a1, a.y + a.h, b.y, b1) && d < a.rh + b.rl) || (ov(a1, a.y + a.h, b1, b.y + b.h) && d < a.rh + b.rh); };
  const PL = groups.map((g) => disc(g.p, g.k, g.s));
  const fits = (q, k, s) => { const D = disc(q, k, s); return caveOK(q, Math.max(D.rl, D.rh)) && !carpetClear(D) && !PL.some((o) => clash(D, o)); };
  const fitsAt = (q, r) => caveOK(q, r) && PL.every((o) => Math.hypot(o.x - q.s.px, o.z - q.s.pz) >= o.rl + r + 0.05);
  const nearPL = (q) => PL.reduce((b, o) => Math.min(b, Math.hypot(o.x - q.s.px, o.z - q.s.pz) - o.rl), Infinity);
  const nearK = (q, n) => PL.slice().sort((a, b) => Math.hypot(a.x - q.s.px, a.z - q.s.pz) - Math.hypot(b.x - q.s.px, b.z - q.s.pz)).slice(0, n).map((o) => o.k);
  const lead = {}; for (const g of groups) lead[g.k] = (lead[g.k] || 0) + 1; const DBG = []; if (typeof window !== 'undefined') window.DRIFT_DBG = DBG;
  const CAP = { acup: 2, cupc: 3, finger: 2, maze: 3, favia: 3 };
  const roleOfK = (k) => k === 'wbush' ? 'light' : ((LOOKS[k] || [[0, 0, k, 'warm']])[0][3] === 'accent' ? 'warm' : (LOOKS[k] || [[0, 0, k, 'warm']])[0][3]);   // wbush: its photo forms are 3/4 pink / orchid (water.js)
  if (PAL) for (const k in PAL.w) CAP[k] = k === PAL.hero || k === PAL.dome ? 4 : 8;   // rule 25: palette kinds repeat round the room
  if (DESIGN) { CAP.acup = 1; CAP.obrain = BIG ? 1 : 2; }   // DESIGN PASS: the jewels are accents, not a field of dots
  const PTWK = [['wbush', 1], ['cupc', 1], ['staghorn', 1], ['finger', 1], ['favia', 1], ['acup', 1], ['obrain', 1], ['gbrain', 1], ['lbrain', 1], ['maze', 1]], PTRK = [['cupc', 1], ['obrain', 1], ['favia', 1], ['wbush', 1], ['acup', 1], ['gbrain', 1], ['lbrain', 1], ['maze', 1], ['finger', 1]];   // rule 25 islands: any palette kind but tables (tower: a toadstool) and staghorn (terrace: too tall for a low island)   // small patch kinds may lead 3 drifts, big ones 2
  const DL = BIG ? [0.85, 0.72, 0.62] : PAL ? [0.8, 0.68, 0.58, 0.5, 0.45] : [0.66, 0.5, 0.4, 0.34, 0.3];   // rule 25: a field = colonies of one kind near one size, still graded   // members clearly smaller, one step each (equal balls in a row read as craft, TASTE 3.4)
  const MIN_S = DESIGN ? { obrain: 0.17, acup: 0.15 } : { obrain: 0.13, acup: 0.1 };
  const NMEM_OLD = { wbush: [1, 2], tablec: [0, 1], staghorn: [1, 3], cupc: [2, 3], lbrain: [0, 0], gbrain: [0, 0], acup: [2, 3], obrain: [1, 2], maze: [0, 1], favia: [1, 1], finger: [2, 3], fan: [0, 0], elk: [0, 0] };   // massive domes stand single (rule 2); patch kinds drift
  const NMEM = PAL ? Object.assign({}, NMEM_OLD, { wbush: [1, 3], staghorn: [2, 4], cupc: [2, 4], finger: [2, 4], acup: BIG ? [0, 1] : DESIGN ? [1, 2] : [2, 3], obrain: BIG ? [0, 0] : DESIGN ? [0, 1] : [1, 2], favia: [1, 2], maze: [0, 1], gbrain: [0, 1], lbrain: [0, 1], tablec: [0, 1] }, BIG ? { wbush: [0, 1], staghorn: [1, 2], cupc: [1, 2], finger: [1, 2], favia: [0, 1] } : {}) : NMEM_OLD;   // rule 25: fields, not single dots
  const minS = (k) => Math.max(SIZE[k][0] * 0.7, MIN_S[k] || 0);
  const best = (pool, f) => { let b = null, bv = -Infinity; for (const q of pool) { if (q.used === 1 || q.bad) continue; const v = f(q); if (v > bv) { bv = v; b = q; } } return b; };
  const grow = (g, n) => {   // members of the lead's own kind: smaller, touching the drift, never above the lead, keeping to its rim line
    if (g.k === 'elk' || g.k === 'fan' || g.k === 'carpet') return;
    const mem = [{ x: g.p.s.px, z: g.p.s.pz, r: g.r }];
    for (let j = 0; j < n; j++) {
      const s = Math.max(g.s * DL[j % DL.length] * (0.9 + 0.2 * rng()), minS(g.k)), r = radOf(g.k, s), cand = [];
      for (const q of P) {
        if (g.isle && !(q.s.RK && q.s.RK.name === g.isle && q.s.dy > 0.85)) continue;   // ISLAND DRIFTS (2026-12-01): members stay on their own rock's flat seats (members hung off the terrace's edge: restcheck dropped 3 fingers)
        if (q.used === 1 || q.top !== g.p.top || (g.p.top && (q.h > g.p.h + 0.06 || q.h < g.p.h - (FORM[g.k] === 'branch' || FORM[g.k] === 'plate' ? 0.12 : 0.22))) || (q.steep && r >= 0.4)) continue;   // a drift keeps to its shelf (a table member slid down to the rock's foot read as a table on the sand)
        let dmin = Infinity; for (const m of mem) dmin = Math.min(dmin, Math.hypot(q.s.px - m.x, q.s.pz - m.z) - m.r - r);
        if (dmin < 0.03 || dmin > 0.28 || !fits(q, g.k, s)) continue;
        cand.push([-dmin * 2.5 - Math.abs(q.rim - g.p.rim) * 0.9 + rng() * 0.12, q]);
      }
      if (!cand.length) break;
      cand.sort((a, b) => b[0] - a[0]); const alts = cand.slice(0, 3).map((x) => x[1]), q0 = alts[0];
      mem.push({ x: q0.s.px, z: q0.s.pz, r }); PL.push(disc(q0, g.k, s));
      for (const q of P) if (!q.used && Math.hypot(q.s.px - q0.s.px, q.s.pz - q0.s.pz) < r * 0.6) q.used = 2;
      g.sup.push({ k: g.k, v: g.v, m: g.m, s, hue: g.hue, crole: g.crole, alts, j }); used[g.k] = (used[g.k] || 0) + 1; bump([0, 0, g.hue, g.crole]);
    }
  };
  const markBad = (p) => { for (const q of P) if (Math.hypot(q.s.px - p.s.px, q.s.pz - p.s.pz) < 0.35) q.bad = 1; };
  const nOf = (k) => { const z = NMEM[k] || [1, 2]; return z[0] + Math.floor(rng() * (z[1] - z[0] + 1)); };
  const pick = (opts, q, must) => {   // drift kind: never a kind leading 2 drifts already, never the same kind as its 3 nearest neighbours, form contrast
    if (PAL) {   // rule 25: only palette kinds allowed in this zone; contrast with the NEAREST drift only (blocks alternate, kinds repeat)
      const zone = new Set(opts.map((o) => o[0])), n1 = nearK(q, 1), wf = (nb) => { const w = {}; for (const k in PAL.w) { if (!avail(k) || !zone.has(k) || (lead[k] || 0) >= (CAP[k] || 2) || (nb && n1.includes(k))) continue; w[k] = PAL.w[k] / (1 + 0.35 * (lead[k] || 0)) * (DESIGN && n1.length && roleOfK(k) !== roleOfK(n1[0]) ? 1.8 : 1); } return pickW(w, rng); };   // COLOUR BLOCKING (2026-12-04): light next to warm
      return wf(true) || wf(false); }
    const nk = nearK(q, 3), w = {};
    for (const [k, b] of opts) { if (!avail(k) || (lead[k] || 0) >= (CAP[k] || 2) || nk.includes(k)) continue; let x = b * kindRole(k) / (1 + 0.8 * (lead[k] || 0)); for (const o of nk) if (FORM[o] === FORM[k]) x *= 0.45; if (must && must.includes(k) && !lead[k]) x *= 6; if (x > 0) w[k] = x; }
    return pickW(w, rng);
  };
  const drift = (p, role, k, t, n, isle, s0) => {
    let s = s0 || sizeAt(k, t); if (BIG && isle === 'terrace') s = Math.min(s, +(SQ.get('terrmax') || 0.3));   /* BIG: the low terrace keeps low pieces (a 0.6 m brain on it read as a ball on a pedestal) */ const sF = BIG && !s0 && k !== 'acup' && k !== 'obrain' ? Math.max(minS(k), s * 0.75) : minS(k); while (s >= sF && !fits(p, k, s)) s *= 0.85; if (s < sF) {   /* BIG: a big kind that only fits shrunk goes elsewhere (shrinking made the fillers) */ DBG.push(role + ':nofit:' + k); return null; }
    const g = mkGroup(p, role, k, 0, 0); DBG.push(role + ':' + k); if (!g) return null; g.s = s; g.r = radOf(k, s); g.isle = isle; PL.push(disc(p, k, s)); lead[k] = (lead[k] || 0) + 1; grow(g, n); return g; };
  // sea fans at the rock's two ends first (seaward edges, rule 5), before the rim drifts take the ends
  // TOWER (2026-12-01): its crown and each shelf get a drift of their own first (farthest apart over its up-facing seats), so the skyline's
  // high point carries coral like the main rock; the end fan stands only at the far end (by the tower it blocked every shelf seat)
  // ISLAND PICKER (2026-12-01, triangle layout): the terrace is its own island; the global lead caps were already spent on the main rock (cup,
  // open brain), so it always fell back to one brown finger. On the island: never a kind twice, never a kind of its 3 nearest neighbours.
  const islandPick = (opts, q, isle) => { const nk = nearK(q, 3), w = {}; for (const [k, b] of opts) { if (!avail(k) || (BIG && k === 'acup') || isle.includes(k) || (PAL ? nk[0] === k : nk.includes(k)) || (PAL && !(k in PAL.w))) continue; w[k] = PAL ? PAL.w[k] : b; } const k = pickW(w, rng); if (k) isle.push(k);   /* island weights only: kindRole (the palette's warm share) scored finger 9x over open brain */ return k; };
  for (const RX of rockList().slice(1)) { const onIsle = []; const tw = TOPP.filter((q) => q.s.RK && q.s.RK.name === RX.name && q.s.dy > 0.88)   /* TERRACE (2026-12-01): per extra rock, its own drifts (tower 3, terrace 2) */   /* flattest seats only: 0.7 let colonies land on bumps they could not rest on */, TWK = TRI ? [['wbush', 1], ['cupc', 1.2], ['staghorn', 0.9], ['finger', 0.9], ['favia', 0.7]] : [['wbush', 1], ['cupc', 1.2], ['staghorn', 0.9], ['finger', 0.9], ['favia', 0.7], ['tablec', 0.5]],   /* TRIANGLE: no table on the tower (a 1.8 m table capped the 2.2 m pillar like a toadstool and cut 10 planned colonies: compdbg seed 7) */ TRK = TRI ? [['cupc', 1.2], ['obrain', 1.1], ['favia', 1], ['wbush', 0.6]] : [['cupc', 1.2], ['favia', 1], ['finger', 0.9], ['wbush', 0.7], ['staghorn', 0.6]];   // TRIANGLE (2026-12-01): the island read as a bare lump with one brown finger (shots/terrtri-sheet.jpg): three low COLOURFUL leads (cup, open brain, green brain)   // terrace: low colonies only (a table coral lead hid the whole island: shots/around-terr1)   // no acans: small cups could not rest on its bumpy shelves (restcheck seed 7: 4 dropped)
    for (let i = 0; i < (RX.chunk ? 1 : ISLE ? (RX.name === 'tower' ? 5 : 5) : RX.name === 'tower' ? 3 : TRI ? 3 : 2) && tw.length; i++) { const p = best(tw, (q) => { const nn = nearPL(q); if (nn < (RX.name === 'terrace' ? 0.3 : 0.15)) return -Infinity; return RX.name === 'terrace' && TRI ? Math.min(nn, 0.5) + q.h * 3 + rng() * 0.1 : Math.min(nn, 1) + q.h * 0.5 + rng() * 0.1; });   /* TRIANGLE: the island's corals crown its TOP (spacing scored first put them low on its outer flank, 0.22-0.42 m up a 0.65 m rock) */ if (!p) break; const k = RX.name === 'terrace' && TRI ? islandPick(PAL ? PTRK : TRK, p, onIsle) : pick((RX.name === 'terrace' ? TRK : PAL ? PTWK : TWK).filter(([kk]) => !(BIG && kk === 'acup')), p);   /* BIG: no 16 cm acans on the islands (fillers) */ if (!k) { markBad(p); continue; } if (!drift(p, 'tower', k, RX.name === 'terrace' ? (i === 0 ? 0.35 : i === 1 ? 0.3 : 0.25) : i === 0 ? 0.55 : 0.4, ISLE ? Math.min(2, nOf(k)) : RX.name === 'terrace' ? 0 : Math.min(1, nOf(k)), ISLE ? RX.name : undefined)) markBad(p); } }   // a shelf holds a lead + one; the terrace's small top only leads 0.3 m apart (a lead + member cut each other: overlap seed 7 0.67) (members hung off the edge: restcheck dropped 3 fingers)
  for (const q of P) if (q.s.RK && q.s.RK.name === 'terrace') q.used = 1;   // TERRACE: its small top holds only its own leads (a later pass put a cup coral 18 cm from its finger lead, through its base: shots/around-pair3)
  for (const E of TOWER_ROCK() ? [A] : [A, B]) { if (!avail('fan')) break; const b = best(FOOTP, (q) => { const d = Math.hypot(q.s.px - E[0], q.s.pz - E[2]); return d < 1.2 && q.rim > -0.5 && fitsAt(q, 0.25) ? -d : -Infinity; }); if (b && Math.hypot(b.s.px - E[0], b.s.pz - E[2]) < 1.2) drift(b, 'band', 'fan', 0.15, 0); }   // 0.35 stood over the lens line at the ends (fan:lens drops)
  // 1. the heroes' own drifts (a hero of a patch kind gets smaller same-kind colonies), then ONE low companion drift at each hero's foot
  const heroes = groups.filter((g) => g.role !== 'tower' && g.role !== 'band');   // the tower's own patches and the end fans are not heroes (they were grown twice)
  for (const g of heroes) grow(g, g.k === 'wbush' || g.k === 'staghorn' || g.k === 'cupc' ? (PAL ? 3 : 2) : g.k === 'tablec' ? 1 : 0);
  const COMP = [['acup', BIG ? 0.3 : 1.2], ['maze', 1], ['favia', 0.9], ['finger', 0.8], ['cupc', 0.9], ['gbrain', 0.6]].concat(PAL ? [['obrain', 1], ['lbrain', 0.5]] : []);
  for (const g of heroes) {
    const want = g.r + 0.25, p = best(TOPP, (q) => { if (q.h > g.p.h - 0.04) return -Infinity; const d = Math.hypot(q.s.px - g.p.s.px, q.s.pz - g.p.s.pz); if (d > want + 0.6 || !fitsAt(q, 0.12)) return -Infinity; return -Math.abs(d - want) + rng() * 0.1; });
    if (!p) continue; const k = pick(COMP, p, ['acup']); if (k) drift(p, 'comp', k, 0.45, nOf(k));
  }
  // 2. rim drifts over the rock top: farthest-point from everything planned, on the rim, each with room for a patch
  const TOPK = (PAL ? [['obrain', 1]] : []).concat([['wbush', 1], ['tablec', 0.8], ['staghorn', 1], ['cupc', 1.1], ['lbrain', 0.6], ['gbrain', 0.8], ['acup', 0.9], ['maze', 0.8], ['favia', 0.7], ['finger', 0.8], ['fan', 0.5]]);
  for (let i = 0; i < (BIG ? +(SQ.get('bigtop') || 6) : DESIGN ? 12 : PAL ? 22 : 12); i++) {
    const p = best(TOPP, (q) => { if (q.h < 0.45) return -Infinity; const nn = nearPL(q); if (nn < (PAL ? 0.08 : 0.18) || !caveOK(q, 0.4) || !fits(q, 'maze', 0.2)) return -Infinity; return Math.min(nn, 1.6) + RIMS(q) + q.h * 0.4 + rng() * 0.25; });
    if (!p) break; const k = pick(TOPK.map(([kk, b]) => [kk, kk === 'fan' && p.h > 0.6 ? 0.15 : b]), p, ['acup', 'gbrain']); if (!k) { DBG.push('top:nokind'); markBad(p); continue; } if (!drift(p, 'top', k, DESIGN ? 0.82 + 0.18 * rng() : PAL ? 0.62 + 0.15 * rng() : 0.5 + 0.1 * rng(), nOf(k))) markBad(p);
  }
  // 3. ledge drifts (mid-height shelves): coral steps down the rock in patches
  const LEDK = (PAL ? [['obrain', 1], ['lbrain', 0.5], ['wbush', 0.6]] : []).concat([['cupc', 1.2], ['acup', 1.1], ['maze', 0.9], ['favia', 0.9], ['finger', 0.8], ['staghorn', 0.6], ['gbrain', 0.5]]);
  for (let i = 0; i < (BIG ? +(SQ.get('bigledge') || 4) : DESIGN ? 8 : PAL ? 16 : 8); i++) {
    const p = best(TOPP, (q) => { if (q.h < 0.12 || q.h >= 0.6) return -Infinity; const nn = nearPL(q); if (nn < (PAL ? 0.08 : 0.16) || !caveOK(q, 0.3) || !fits(q, 'maze', 0.18)) return -Infinity; return Math.min(nn, 1.4) + rng() * 0.2; });
    if (!p) break; const k = pick(LEDK, p, ['acup']); if (!k) { DBG.push('ledge:nokind'); markBad(p); continue; } if (!drift(p, 'ledge', k, 0.35, nOf(k))) markBad(p);
  }
  // 4. the foot: sea fans at the rock's two ends, then 4-5 low drifts hugging the foot with sand lanes between (not a closed ring)
  const FOOTK = [['obrain', 1.2], ['lbrain', 0.9], ['maze', 1], ['favia', 0.8], ['acup', 0.9], ['finger', 0.8], ['gbrain', 0.6]];
  // 4b. FRONT ROW (2026-12-02, owner: "fewer, bigger coral heads in front of the main rock face, in rows ... the main thing"): the video hides the
  // rock's lower face behind big heads standing on the sand against its foot (0.5-0.8 m wide; tools/rockbare.mjs: ours 51 % of the main
  // rock showed bare, video ~1/3). Walk once round the foot: RUNS of one kind (2-3 colonies graded big -> small, rule 25 drifts), the next
  // run another kind; two sand lanes kept open (negative space), the cave mouth and the carpet kept clear by fits().
  if (FRONT) {
    const kindsOf = (want, fill) => { const out = []; for (const k of want.concat(fill)) if (k && avail(k) && !out.includes(k) && fill.includes(k)) out.push(k); return out.slice(0, 3); };
    const BACK = kindsOf(PAL ? [PAL.hero, PAL.field] : [], ['wbush', 'staghorn', 'cupc', 'lbrain']), FRONTK = kindsOf(PAL ? [PAL.dome, 'obrain'] : [], ['maze', 'favia', 'gbrain', 'obrain', 'lbrain', 'acup']);
    const lane0 = rng() * 6.2832, lanes = [lane0, lane0 + 2.5 + rng() * 0.7], LANE = +(SQ.get('frontlane') || 0.6);
    const FR_DBG = []; if (typeof window !== 'undefined') window.FRONT_DBG = FR_DBG;
    // one row = a walk round the foot at a set distance out; runs of 2-3 of one kind graded big -> small, then the next kind
    const row = (name, kinds, FRH, WMAX, out, a0) => {
      if (!kinds.length) return; let a = a0, ki = 0, run = 0, runN = 1 + (rng() < 0.6 ? 1 : 0), guard = 0;
      while (a < lane0 + 6.2832 - 0.1 && guard++ < 500) {
        const e = footAt(a), inLane = lanes.some((b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) * e < LANE / 2);
        if (inLane) { a += 0.1 / e; run = 0; continue; }
        const k = kinds[ki % kinds.length], f = footOf(k) || [1, 0.8, 0.8], rl = Math.max(f[1], f[2]);
        let sz = Math.max(Math.min(FRH * H / f[0], WMAX / (2 * rl)) * (run ? 0.62 : 1) * (0.85 + 0.3 * rng()), minS(k)), r = radOf(k, sz), placed = null;
        for (let tr = 0; tr < 3 && !placed && sz >= minS(k); tr++, sz *= 0.85, r = radOf(k, sz)) {
          const d = e + out(r), tx = T.x + Math.sin(a) * d, tz = T.z + Math.cos(a) * d;
          const R0 = r; let bq = null, bd = 0.22; for (const q of FOOTP) { if (q.used === 1 || q.bad) continue; const dd = Math.hypot(q.s.px - tx, q.s.pz - tz); if (dd < bd && fits(q, k, sz) && PL.every((o) => Math.hypot(o.x - q.s.px, o.z - q.s.pz) >= Math.max(o.rl, o.rh) + R0 + 0.06 || o.y > q.s.py + sz * 1.2 + 0.1)) { bd = dd; bq = q; } }   // rows: whole-width cylinders + 6 cm (the two-disc test let bushes plan into each other; the seat pass then cut 5-7 per seed)
          placed = bq;
        }
        if (!placed) { const d = e + out(r), tx = T.x + Math.sin(a) * d, tz = T.z + Math.cos(a) * d, nb = FOOTP.filter((q) => Math.hypot(q.s.px - tx, q.s.pz - tz) < 0.22), fr = nb.filter((q) => q.used !== 1 && !q.bad), D0 = fr.length ? disc(fr[0], k, sz) : null;
          FR_DBG.push([name, 'skip', +a.toFixed(2), k, nb.length, fr.length, fr.filter((q) => caveOK(q, r)).length, D0 ? +carpetClear(D0) : -1, D0 ? PL.filter((o) => clash(D0, o)).map((o) => o.k).join('+') : '']); a += 0.12 / e; continue; }
        const g = drift(placed, 'band', k, 0, 0, undefined, sz); FR_DBG.push([name, g ? 'ok' : 'nofit', +a.toFixed(2), k, +sz.toFixed(2), +(2 * r).toFixed(2)]);
        if (g) for (const q of P) if (!q.used && Math.hypot(q.s.px - placed.s.px, q.s.pz - placed.s.pz) < r * 0.9) q.used = 1;
        a += (2 * r * 0.9 + 0.02) / (e + out(r));
        if (++run >= runN) { run = 0; runN = 1 + (rng() < 0.6 ? 1 : 0); ki++; }   // runs of 1-2 (3 equal staghorns in a line read as craft)
      }
    };
    const FRB = +(SQ.get('fronth') || 0.65), FRF = +(SQ.get('frontf') || 0.3);   /* video t16: the heads in front of the rock stand ~0.3-0.5 of its height (carpet 0.65), low domes in front of them */
    row('back', BACK, FRB, +(SQ.get('frontw') || 1.1), (r) => r * 0.4, lane0 + 0.3);
    row('front', FRONTK, FRF, 0.7, (r) => r * 0.45, lane0 + 0.45);   // the low domes fill the gaps between the tall heads, against the foot too
  }
  if (!FRONT) for (let i = 0; i < 5; i++) {
    const p = best(FOOTP, (q) => { if (q.rim < (PAL ? -0.3 : -0.45)) return -Infinity; const nn = nearPL(q); if (nn < 0.25 || !caveOK(q, 0.35) || !fits(q, 'obrain', 0.15)) return -Infinity; return Math.min(nn, 2.2) - Math.abs(q.rim + (PAL ? 0.12 : 0.3)) * 2 + rng() * 0.2; });
    if (!p) break; const k = pick(FOOTK, p, ['obrain', 'acup']); if (!k) { DBG.push('foot:nokind'); markBad(p); continue; } if (!drift(p, 'band', k, k === 'gbrain' ? 0.15 : 0.4, nOf(k))) markBad(p);
  }
}
const BOM = MASS ? await fetch(`models/coral/${BOM_NAME}_seats.json`).then((r) => r.json()) : null;
// ROCK SCALE (owner 2026-11-22: "Are they just tiny relative to the rock?"): measured, the video's rock is ~3 fish tall and its anemone
// ~0.65 of the rock's height; ours was ~6 fish tall (2.1 m) and 0.26. Fish and corals were already sized to the video (BEAUTY round 13),
// the rock never was. ROCK_K scales every outcrop (main + extras), the coral skirt and the lane together; corals and fish keep their size.
export const ROCK_K = MASS ? +(SQ.get('rockk') || 0.65) : 1, LENS_GAP = 2.5, LENS = SQ.get('lens') !== '0', LENS_H = +(SQ.get('lensh') || 0.9);   /* lens rule ON for tall colonies only (2026-11-22 round 23: at 0.45 m it also dropped 574 white bushes) */   // lens rule OFF by default (pass 5: it also dropped 574 white bushes, barer rock; needs a taller threshold before use). 0.5 = right ratio but a small reef in lots of sand (pass 3); 0.65 frames like the video (pass 4)
SIZE.acup = DESIGN ? [0.16, 0.22] : [0.12, 0.2];   // ACAN (Micromussa lordhowensis, models/coral/acan, 2026-12-01): SIZE = height; 1.64 x height wide = 0.2-0.33 m (real colonies 0.15-0.35 m)
SIZE.obrain = DESIGN ? [0.18, 0.25] : [0.15, 0.22];   // OPEN BRAIN (Trachyphyllia geoffroyi, models/coral/trach, 2026-12-01): SIZE = height; 2.07 x height wide = 0.31-0.46 m (small free-living colonies)
SIZE.gbrain = BIG ? [0.5, 0.7] : [0.36, 0.55];   // GROOVED BRAIN (Diploria labyrinthiformis, models/coral/dipl, builds/dipl/ROUTE.md, 2026-11-30, owner: brains with 'color and variety'): SIZE = height; 1.26 x height wide = 0.45-0.7 m (video's dome brains ~0.65 m)
if (MASS && !SQ.has('bigbrain')) SIZE.lbrain = BASE ? (DESIGN ? [0.42, 0.58] : [0.3, 0.45]) : [0.5, 0.8];   /* round 28 (new rock): kept brains were 1.0-1.3 m wide (rl 0.5-0.65) vs the video's ~0.65 m; [0.3, 0.45] = ~0.6-0.75 m */   /* round 24: x0.6-0.8 sand slots left 12-18 cm brains; the video's is ~0.65 m wide (lobo2 width 1.6 x height) */   // video's red lobed dome ~1.9 fish wide (~0.65 m); 0.6-1.1 m tall ones became the biggest thing in frame once the rock shrank
if (BIG) Object.assign(SIZE, { lbrain: [0.55, 0.75], wbush: [0.6, 0.95], staghorn: [0.55, 0.95], cupc: [0.35, 0.6], maze: [0.4, 0.6], favia: [0.4, 0.6], finger: [0.45, 0.8] });   /* BIG (2026-12-04): video t16/t3 heights in emperor lengths (132 px = our 0.5 m): brain 1.24 (0.62 m), green leather 1.65, bubble 1.18, white bush 1.14, clam 0.79 */
const BOM_S = BASE ? +(SQ.get('bases') || 1.75) : +(SQ.get('bom') || 3.9) * ROCK_K, BOM_K = BASE ? 0.85 : 0.52,   /* BEAUTY.md round 9 (owner: "the big gray rock is boring ... shrunk and have more coral"): 4.8 -> 3.9 m per unit (6.7 x 5.5 x 2.0 m), the corals keep their real size, so the rock shows less. ?bom= */ BOM_SINK = BASE ? 0.015 : 0.16;   // BEAUTY.md round 2 A: a RIDGE, not a lump: 4.8 m per unit across (8.3 x 6.8 m) and squashed to 0.52 in height (2.5 m), still the one whole scan (TASTE 38); was 3.6 / 1 (6.2 x 5.1 x 3.6 m). The geometry itself is squashed (texture stays round)   // height 3.6 m -> 6.2 x 5.1 m (a large P. lobata head); sunk 16 % (was 7 %: the squashed ridge showed a navy gap under its lip, r2a renders)
const STRETCH = MASS ? (SQ.get('stretch') || (BASE ? '1,1' : '1.3,0.7')).split(',').map(Number) : [1, 1];   // BEAUTY.md round 12 (owner: "stretch the rock and have it more narrow so fish are naturally closer to it"): the main bommie x1.3 along its long (local x) axis, x0.7 across: 8.7 x 3.9 x 2.1 m, a reef wall the camera can come close to. ?stretch=1,1 off
let BOMT = null;   // world placement of the bommie: { x, y, z, c, s, S } (yaw as cos / sin)
function bomPlace() {
  if (BOMT || !BOM) return BOMT; if (V2) { const t = BOM.T; return (BOMT = { ...t, c: Math.cos(t.a), s: Math.sin(t.a), K: 1, X: 1, Z: 1 }); }
  const a = h2(BOOT & 0xffff, BOOT >>> 16) * 6.2832, [x, z] = ROOM_C;
  const y = baseY(x, z) + MASS_R * MOUND_K - BOM_SINK * BOM_S * BOM_K;
  return (BOMT = { x, y, z, c: Math.cos(a), s: Math.sin(a), S: BOM_S, K: BOM_K, a, X: STRETCH[0], Z: STRETCH[1] });
}
// local (object units) -> world, three.js rotation about y by a: wx = lx c + lz s, wz = -lx s + lz c
const bomW = (T, lx, ly, lz) => { const X = T.X || 1, Z = T.Z || 1; return [T.x + (lx * X * T.c + lz * Z * T.s) * T.S, T.y + ly * T.K * T.S, T.z + (-lx * X * T.s + lz * Z * T.c) * T.S]; };
// the low rock shelves under the corals off the main rock (src/reefshelf.js); worked out once from the designed reef's own list
let SHELF; const TRUNK = { tablec: 0.34, staghorn: 0.42, fan: 0.34 };
// past the reef: the old floor fell away into the blue; Reef Room 2 (src/farreef.js) has long low dunes there
function outerSand(x, z, d) { if (!FAR) return -(Math.min(1, (d - ROOM_SAND) / (ROOM_R + 4 - ROOM_SAND)) ** 2 * 6); const t = Math.min(1, (d - ROOM_SAND) / 5), k = t * t * (3 - 2 * t); return k * (1.25 * noise2(x * 0.21 + 3.7, z * 0.15 + 9.1) + 0.28 * noise2(x * 0.55 + 1.9, z * 0.42 + 4.4) - 0.40); }
let FARH;
function sandTint(x, z) { const v = 0.84 + 0.3 * noise2(x * 0.55 + 7, z * 0.55), w = 0.10 * (noise2(x * 0.38 + 31, z * 0.38 + 5) - 0.5), u = FAR ? v * farShade(FARH ||= farHeads(ROOM_C[0], ROOM_C[1]), x, z) : v; return [u * (1 + w), u, u * (1 - 1.6 * w)]; }
function sandLite(x, z) {   // sandY without asking for the layout (it is still being composed): base + the room's mound + rolls + bank
  let y = baseY(x, z); const d = Math.hypot(x - ROOM_C[0], z - ROOM_C[1]); if (d > ROOM_SAND) y += outerSand(x, z, d);
  y += MASS_R * MOUND_K * Math.exp(-d * d / (MASS_R * MASS_R * 2.25));
  if (SAND_ROLL > 0) { const k = Math.max(0, Math.min(1, (ROOM_SAND + 1.5 - d) / 2.5)); if (k > 0) y += SAND_ROLL * k * (0.68 * noise2(x * 0.62 + 11.3, z * 0.8 + 3.1) + 0.32 * noise2(x * 1.35 + 5.7, z * 1.6 + 9.4)); }
  return BASE && SAND_BANK > 0 ? sandBank(x, z, y) : y;
}
export function shelf() {
  if (SHELF !== undefined) return SHELF; SHELF = null; if (!(MASS && DESIGN && AUTHORED && ROCKSKIN) || SQ.has('noshelf')) return null;
  const M = bomPlace(), L = []; const add = (x, z, r) => { const wx = M.x + x * M.c + z * M.s, wz = M.z - x * M.s + z * M.c; if (rockTop(wx, wz) < sandLite(wx, wz) + 0.05) L.push([wx, wz, r]); };
  for (const [k, x, z, s] of REEF.corals) add(x, z, s * (FOOT[k] || [1, 0.8])[1] * (TRUNK[k] || 0.92)); for (const o of REEF.soft || []) add(o.x, o.z, o.w * 0.3); for (const e of REEF.shelves || []) add(...e);
  return (SHELF = makeShelf(L, sandLite, noise2));
}
export function bommieTop(x, z) { const S = shelf(); return S ? Math.max(rockTop(x, z), S.top(x, z)) : rockTop(x, z); }   // rock or shelf
export function rockTop(x, z) {   // highest rock surface over (x, z) (any outcrop), or -Infinity
  const T = bomPlace(); if (!T) return -Infinity;
  if (EXTRA.length) { rockList(); let h = -Infinity; for (const r of ROCKS) { const v = topOf(r.T, r.B, x, z); if (v > h) h = v; } return h; }
  const wx = (x - T.x) / T.S, wz = (z - T.z) / T.S, lx = (wx * T.c - wz * T.s) / (T.X || 1), lz = (wx * T.s + wz * T.c) / (T.Z || 1), [x0, z0, x1, z1] = BOM.box, G = BOM.grid;
  const i = Math.floor((lx - x0) / (x1 - x0) * G), j = Math.floor((lz - z0) / (z1 - z0) * G);
  if (i < 0 || j < 0 || i >= G || j >= G) return -Infinity;
  const v = BOM.top[j * G + i]; return v < 0 ? -Infinity : T.y + v * T.K * T.S;
}
export function bommiePlacement() { return bomPlace(); }
export const BOM_TOP = () => rockList().reduce((h, r) => Math.max(h, r.T.y + r.B.bbox[1][1] * r.T.K * r.T.S), -1e9);   // highest rock point (all rocks)
let CAVE_W = null;   // world x, z of a point 0.3 m in front of the base rock's cave mouth (mouth centre at 0.655 of the length, front = local +z)
// CAVE GAPS (2026-11-23, owner: "fish should know they can swim in and out of the cave - size appropriate obviously!"): the fish knew the
// rock only from above (bommieTop), so the cave read as solid. tools/cave_map.py casts vertical rays through the base rock mesh and keeps,
// per 3 cm local cell, the tallest open gap [floor, roof] (cave ~0.7 m wide, 0.35-0.8 m tall, ~1 m deep). caveGap(x, z) -> world [floor, roof] or null;
// fishFloor(x, z, y): the floor a fish at height y meets there (the cave floor when it is under the roof, else the rock top).
const CAVE = MASS && BASE ? await fetch(`models/coral/${BOM_NAME}_cave.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null) : null;
const CAVE_G = CAVE ? new Map(Object.entries(CAVE.gaps).map(([k, v]) => { const [i, j] = k.split(',').map(Number); return [i * 4096 + j, v]; })) : null;
// LIP (2026-12-22, tools/cavemap.mjs): the rock's top-down height map is coarser than the cave map and spills a few cm past the cave's edge, so every other cell along the mouth
// read as solid rock: invisible pillars, and only 10 cm fish got in. Such a cell (tall cave on one side, open sand on the other, within 2 cells) now takes its cave neighbour's gap.
let CAVE_LIP = false;
function lipFill(T) {
  CAVE_LIP = true; const add = [], W = (i, j) => bomW(T, CAVE.x0 + (i + 0.5) * CAVE.cl, 0, CAVE.z0 + (j + 0.5) * CAVE.cl), open = (i, j) => { const w = W(i, j); return rockTop(w[0], w[2]) < sandY(w[0], w[2]) + 0.05; };
  const seen = new Set(); for (const [k, g] of CAVE_G) { if (g[1] - g[0] < 0.25) continue; const i = Math.floor(k / 4096), j = k - i * 4096;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let r = 1; r <= 2; r++) { const u = i + a * r, v = j + b * r, m = u * 4096 + v; if (CAVE_G.has(m)) break; if (open(u, v)) break; if (!open(i + a * (r + 1), j + b * (r + 1)) && !open(i + a * (r + 2), j + b * (r + 2))) continue; if (!seen.has(m)) { seen.add(m); add.push([m, g]); } } }
  for (const [m, g] of add) CAVE_G.set(m, g);
}
export function caveGap(x, z) {
  if (!CAVE_G) return null; const T = bomPlace(); if (!T) return null; if (!CAVE_LIP) lipFill(T);
  const wx = (x - T.x) / T.S, wz = (z - T.z) / T.S, lx = (wx * T.c - wz * T.s) / (T.X || 1), lz = (wx * T.s + wz * T.c) / (T.Z || 1);
  const g = CAVE_G.get(Math.floor((lx - CAVE.x0) / CAVE.cl) * 4096 + Math.floor((lz - CAVE.z0) / CAVE.cl)); return g ? [T.y + g[0] * T.K * T.S, T.y + g[1] * T.K * T.S] : null;
}
// the sand's height for the FISH, from a 5 cm net filled on first use (2026-12-22: the noise was worked out ~80 times a frame, a tenth of the script); off by 0.04 mm on average, 7 mm at worst (tools/sandnet.mjs)
const SY_N = 640, SY_C = 0.05, SY_ = new Float32Array(SY_N * SY_N).fill(NaN);
function syAt(i, j) { const k = j * SY_N + i, v = SY_[k]; return v === v ? v : (SY_[k] = sandY((i - SY_N / 2) * SY_C, (j - SY_N / 2) * SY_C)); }
export const SANDNET = { on: false };   // switched on when the reef is complete (src/main.js): clusters still move the sand while it loads
export function sandNet(x, z) { if (!SANDNET.on) return sandY(x, z); const u = x / SY_C + SY_N / 2, v = z / SY_C + SY_N / 2, i = Math.floor(u), j = Math.floor(v); if (!(i >= 0 && j >= 0 && i < SY_N - 1 && j < SY_N - 1)) return sandY(x, z); const a = u - i, b = v - j; return (syAt(i, j) * (1 - a) + syAt(i + 1, j) * a) * (1 - b) + (syAt(i, j + 1) * (1 - a) + syAt(i + 1, j + 1) * a) * b; }
// a big seashell is an obstacle: its top is stamped into the FISH's sand net (nothing else reads it), with a skirt of slope 2 so a low fish rises over it in good time (v272)
export function netSolid(P) {   // P = its points in the world, x y z x y z ...
  const M = new Map(), at = (v) => Math.round(v / SY_C + SY_N / 2), S = 5; for (let k = 0; k < P.length; k += 3) { const c = at(P[k + 2]) * SY_N + at(P[k]); if (!(M.get(c) >= P[k + 1])) M.set(c, P[k + 1]); }
  for (const [c, y] of M) { const i = c % SY_N, j = (c - i) / SY_N; if (i < S || j < S || i >= SY_N - S || j >= SY_N - S) continue;
    for (let a = -S; a <= S; a++) for (let b = -S; b <= S; b++) { const h = y - 2 * SY_C * Math.max(0, Math.hypot(a, b) - 1); if (h > syAt(i + a, j + b)) SY_[(j + b) * SY_N + i + a] = h; } }
}
export function fishFloor(x, z, y) { const g = caveGap(x, z); return g && y < g[1] ? Math.max(sandNet(x, z), g[0]) : MASS ? Math.max(sandNet(x, z), bommieTop(x, z)) : floorY(x, z); }
let CAVE_SP = null;   // the cave's open cells in world space near the mouth: [x, z, floor, roof]
export function caveSpots() {
  if (CAVE_SP || !CAVE) return CAVE_SP; const T = bomPlace(), cp = cavePt(); CAVE_SP = [];
  for (const [k, g] of Object.entries(CAVE.gaps)) { const [i, j] = k.split(',').map(Number), lx = CAVE.x0 + (i + 0.5) * CAVE.cl, lz = CAVE.z0 + (j + 0.5) * CAVE.cl, w = bomW(T, lx, 0, lz);
    if (cp && Math.hypot(w[0] - cp[0], w[2] - cp[1]) < 1.6) CAVE_SP.push([w[0], w[2], Math.max(sandNet(w[0], w[2]), T.y + g[0] * T.K * T.S), T.y + g[1] * T.K * T.S]); }
  return CAVE_SP;
}
// the cave's real MOUTH (cavePt is a point in front used to keep corals clear, ~0.8 m off to one side of the opening): the tall open cells
// that touch open sand. Returns their centre, the outward normal (fitted across the mouth line, pointing away from the rock) and the cells.
let CAVE_M = null;
export function caveMouth() {
  if (CAVE_M || !caveSpots()) return CAVE_M; const T = bomPlace(), open = (x, z) => !caveGap(x, z) && floorY(x, z) < sandY(x, z) + 0.05;
  const B = CAVE_SP.filter((s) => s[3] - s[2] > 0.3 && [0, 1, 2, 3, 4, 5, 6, 7].some((k) => open(s[0] + Math.cos(k * 0.785) * 0.08, s[1] + Math.sin(k * 0.785) * 0.08)));
  if (B.length < 3) return null; let mx = 0, mz = 0; for (const s of B) { mx += s[0]; mz += s[1]; } mx /= B.length; mz /= B.length;
  let xx = 0, xz = 0, zz = 0; for (const s of B) { const a = s[0] - mx, b = s[1] - mz; xx += a * a; xz += a * b; zz += b * b; }
  const th = 0.5 * Math.atan2(2 * xz, xx - zz); let nx = -Math.sin(th), nz = Math.cos(th); if (nx * (mx - T.x) + nz * (mz - T.z) < 0) { nx = -nx; nz = -nz; }
  return (CAVE_M = { x: mx, z: mz, nx, nz, cells: B });
}
// CARPET CLEAR (2026-11-23, owner: "things shouldn't cut into each other"; tools/overlap.mjs: a finger / cup coral grew through the carpet on 2
// of 3 layouts): the carpet anemone (main.js placeCarpet, models/coral/carpet4.glb, built in the rock's frame) covers x -0.75..0.27,
// y 0.12..1.06, z 1.05..1.39 m of the rock's frame; no colony whose body reaches that height may stand within its reach.
export function carpetClear(C, k = 1) {
  if (!MASS || !BASE || SQ.get('carpet2') === '0') return false; const T = bomPlace(); if (!T) return false;
  const px = -0.24, pz = 1.22, wx = T.x + px * T.c + pz * T.s, wz = T.z - px * T.s + pz * T.c, y0 = T.y + 0.12, y1 = T.y + 1.06;
  if (C.y + C.h < y0 || C.y > y1) return false;
  return Math.hypot(C.x - wx, C.z - wz) < 0.62 + C.rl * k;
}
// CAVE LANE (2026-12-02, front row): the mouth stays clear as a LANE straight out of it (fish swim in), not a 0.9 m circle round a point 0.5 m
// out: the circle emptied the whole front face for ~1.2 m either side of the mouth (tools/rockbare.mjs, FRONT_DBG skips). ?cavelane=0 = circle.
const CAVE_LANE = SQ.get('cavelane') === '1' || FRONT, CAVE_MW = +(SQ.get('cavemw') || 0.5); let CAVE_N = null;
export function caveBlock(x, z, r) { const cp = cavePt(); if (!cp) return false; if (!CAVE_LANE) return Math.hypot(x - cp[0], z - cp[1]) < CAVE_CLEAR + r;
  if (!CAVE_N) { const T = bomPlace(), [[x0, , z0], [x1, , z1]] = BOM.bbox, xm = x0 + 0.655 * (x1 - x0), a = bomW(T, xm, 0, z1), b = bomW(T, xm, 0, z1 + 1 / T.S), l = Math.hypot(b[0] - a[0], b[2] - a[2]); CAVE_N = [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; }
  const vx = x - cp[0], vz = z - cp[1], al = vx * CAVE_N[0] + vz * CAVE_N[1], lat = Math.abs(vx * CAVE_N[1] - vz * CAVE_N[0]);
  return (al > -0.75 && lat < CAVE_MW + r) || Math.hypot(vx, vz) < 0.35 + r; }
export function cavePt() { if (CAVE_W || !BASE) return CAVE_W; const T = bomPlace(), [[x0, , z0], [x1, , z1]] = BOM.bbox, w = bomW(T, x0 + 0.655 * (x1 - x0), 0, z1 + 0.5 / T.S); return (CAVE_W = [w[0], w[2]]); }
const rockQ = () => { const q = new URLSearchParams(location.search); if (ROCK_K !== 1 && !q.has('tilek')) q.set('tilek', String(1 / ROCK_K)); return q; };   // rock texture stays at true size when ROCK_K shrinks the rock (nodules ~4 cm, TASTE 33)
// MAIN ROCK ROCK_EDGE BY BEARING (round 12): distance from the main bommie's centre to its edge toward (sin yaw, cos yaw) = the camera's
// orbit convention; 180 bins, cached. The camera keeps a set distance from this face; fish swim at it.
let ROCK_EDGE = null;
export function footAt(yaw) {
  const T = bomPlace(); if (!T) return MASS_R;
  if (!ROCK_EDGE) { ROCK_EDGE = new Float32Array(180); for (let k = 0; k < 180; k++) { const a = (k + 0.5) / 180 * 6.2832, sx = Math.sin(a), sz = Math.cos(a); let r = 0.5;
    for (let d = 0.3; d < 9; d += 0.05) { if (topOf(T, BOM, T.x + sx * d, T.z + sz * d) === -Infinity) break; r = d; } ROCK_EDGE[k] = r; } }
  const k = Math.floor((((yaw % 6.2832) + 6.2832) % 6.2832) / 6.2832 * 180) % 180; return ROCK_EDGE[k];
}
// CAMERA EDGE (2026-12-01, tower rock): the orbit camera keeps its distance from the edge of ALL rocks on its bearing (riding the main rock's
// edge it passed through the tower and filled the frame with it). Coral placement keeps footAt (the main rock's own foot).
let ALL_EDGE = null;
export function footAll(yaw) {
  if (rockList().length < 2) return footAt(yaw); const T = bomPlace();   // tower or terrace
  if (!ALL_EDGE) { ALL_EDGE = new Float32Array(180); for (let k = 0; k < 180; k++) { const a = (k + 0.5) / 180 * 6.2832, sx = Math.sin(a), sz = Math.cos(a); let r = footAt(a);
    for (let d = r; d < 9; d += 0.05) if (rockTop(T.x + sx * d, T.z + sz * d) > -Infinity) r = d; ALL_EDGE[k] = r; } }
  const k = Math.floor((((yaw % 6.2832) + 6.2832) % 6.2832) / 6.2832 * 180) % 180; return ALL_EDGE[k];
}
export const footMean = () => { footAt(0); let t = 0; for (const v of ROCK_EDGE || [MASS_R]) t += v; return ROCK_EDGE ? t / ROCK_EDGE.length : MASS_R; };
export function broadsideYaw() { if (BASE) return bomPlace().a;   /* the cave faces local +z = world (sin a, cos a) = the camera's yaw convention */ footAt(0); let b = 0; for (let k = 1; k < 180; k++) if (ROCK_EDGE[k] < ROCK_EDGE[b]) b = k; return (b + 0.5) / 180 * 6.2832; }
// SEVERAL ROCKS (BEAUTY.md round 11, owner 2026-11-18: "maybe several rocks in different positions?"). Two more WHOLE outcrops from
// different real Porites scans (bommie2R = P. mayeri, bommie3R = P. brighami; same build as bommie1R), each on its own, a gravel lane
// from the main bommie (TASTE 38: never stacked, never assembled, no repeats). More rock surface = more seats = more coral per view,
// and the reef reads as a group of heads like the video's tank, not one lump. Bearings / yaw new each boot. ?rocks=1 = main only.
// TOWER ROCK (2026-12-01, owner-approved plan after the v160 drifts: "a tall tower rock ... on a third, set back"; builds/tower/ROUTE.md): a tall
// live-rock pillar with two shelves beyond the main rock's right end (as seen from the opening view) and toward the back, a fish lane between:
// the skyline's high point on the right third, like the reference's right-hand tower. ~2.2 m tall = 1.5 x the main rock (it stands ~2 m further back). ?tower=0 = off.
const TOWER_ROCK = () => TOWER && rockList().some((r) => r.name === 'tower');
// TERRACE ROCK (2026-12-01, owner-approved rocks plan step 3; builds/terrace/ROUTE.md): a LOW wide live-rock island with an overhang lip over a
// dark undercut, front-LEFT of the main rock (from the opening view) with a sand channel between: the low third of the skyline (main ~1.5 m,
// tower 2.2 m behind on the right). 0.65 m tall, 1.3 x 1.05 m; its lip faces the front like the cave. ?terrace=0 off; ?terraces= ?terrx= ?terrgap= ?terryaw=.
const TERRACE = MASS && BASE && SQ.get('terrace') !== '0', TERRACE_S = +(SQ.get('terraces') || 0.65);
const TOWER = MASS && BASE && SQ.get('tower') !== '0', TOWER_S = +(SQ.get('towers') || 2.2)   /* glb height 1 = 2.2 m: behind the rock, 1.9 m hid below its crest from the opening view */;
const EXTRA = MASS && SQ.get('rocks') !== '1' && (!BASE || SQ.get('rocks') === '3') ? await Promise.all([['bommie2R', 2.4 * ROCK_K], ['bommie3R', 2.0 * ROCK_K]].map(([name, S]) => fetch(`models/coral/${name}_seats.json`).then((r) => r.json()).then((B) => ({ name, S, B })))) : [...(TOWER ? [await fetch(`models/coral/${RF('tower')}_seats.json`).then((r) => r.json()).then((B) => ({ name: 'tower', S: TOWER_S, B, K: 1 }))] : []),
   ...(TERRACE ? [await fetch(`models/coral/${RF('terrace')}_seats.json`).then((r) => r.json()).then((B) => ({ name: 'terrace', S: TERRACE_S, B, K: 1 }))] : []),
   ...(AUTHORED ? await Promise.all(['chunkA', 'chunkB'].map((n) => fetch(`models/coral/${RF(n)}_seats.json`).then((r) => r.json()).then((B) => ({ name: n, S: REEF.rocks[n].S, B, K: 1 })))) : [])];   // designed reef: two low islands behind the main rock
// ROCK CHUNKS (2026-12-02, builds/chunk/ROUTE.md; owner: 'be creative and make rocks', 'keep the cave'): the main rock's face is a ~1 m wall
// with no shelves (ROCK-COVER try 22: corals seat only on up-facing rock, 46 % stayed bare). Live-rock chunks (two shapes from Gemini level
// views of a real live rock: chunkA = flat shelf slab, chunkB = two steps) are leaned INTO the face round the rock, their back ~2/3 buried in
// it, their flat tops level at 0.38 / 0.62 / 0.84 of the face's local height: shelves at several heights for the composer. ?chunks=0 off, ?chunks=<n>.
const CHUNK = MASS && BASE && !!SQ.get('chunks') && SQ.get('chunks') !== '0';   // OFF by default (v1 2026-12-02: shelves covered, but 0-2 corals each and their fronts / undersides added bare rock: main+chunks 44.5 -> 53.8 % bare); ?chunks=6 to see
const CHUNK_B = CHUNK ? await Promise.all(['chunkA', 'chunkB'].map((n) => fetch(`models/coral/${n}_seats.json`).then((r) => r.json()))) : [];
const ROCK_LANE = +(SQ.get('lane') || 0.9 * Math.sqrt(ROCK_K));   // gravel lane between outcrops (m)
function topOf(T, B, x, z) {   // highest surface of one outcrop over (x, z), or -Infinity
  const wx = (x - T.x) / T.S, wz = (z - T.z) / T.S, lx = (wx * T.c - wz * T.s) / (T.X || 1), lz = (wx * T.s + wz * T.c) / (T.Z || 1), [x0, z0, x1, z1] = B.box, G = B.grid;
  const i = Math.floor((lx - x0) / (x1 - x0) * G), j = Math.floor((lz - z0) / (z1 - z0) * G);
  if (i < 0 || j < 0 || i >= G || j >= G) return -Infinity;
  const v = B.top[j * G + i]; return v < 0 ? -Infinity : T.y + v * T.K * T.S;
}
let ROCKS = null;   // [{ T, B, name }], main first
// TRIANGLE LAYOUT (ARRANGE rule 23, 2026-12-01, owner: "im skeptical that your rock placements are in line with best practices", plan approved
// "Yes, wider room"). Measured before (tools/rockring.mjs, shots/top-s7.jpg): tower at -2.0 m, main at 0, terrace at +2.8 m = ONE LINE through the
// centre; the tower half inside the main rock's back (it was put there to suit the camera's 4.2 m limit, not the design). Now each extra rock
// stands at its own BEARING round the main rock (angle in the main rock's frame from its front = the cave side, toward its right = local +x;
// fixed per rock, so every boot keeps the same composition), slid outward until a real SAND CHANNEL (TRI_CHAN m, tested on the rocks' own
// footprints, not circles) clears every rock already placed. Terrace front-left, tower back-left: 120 deg apart round the main rock, so the
// three make an uneven triangle (never a line), low in front / tall behind from the opening view, tall rock on the left third, cave free on the right.
// ?rocklay=line = the old line; ?terrphi= ?towerphi= (deg) ?chan= (m).
const TRI_YAW = AUTHORED ? Object.fromEntries(Object.entries(REEF.rocks).map(([k, r]) => [k, r.yaw])) : { terrace: 0, tower: 1.2 };   // terrace: its lip (model +z) faces straight out along its bearing; tower: shelves turned as before (v161)
function footPts(B) {   // the outline cells of a rock's height grid (local units), ~300 of them
  if (B._fp) return B._fp; const G = B.grid, [x0, z0, x1, z1] = B.box, on = (i, j) => i >= 0 && j >= 0 && i < G && j < G && B.top[j * G + i] >= 0.02, out = [];
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) if (on(i, j) && (!on(i + 1, j) || !on(i - 1, j) || !on(i, j + 1) || !on(i, j - 1))) out.push([x0 + (i + 0.5) / G * (x1 - x0), z0 + (j + 0.5) / G * (z1 - z0)]);
  const k = Math.max(1, Math.floor(out.length / 300)); return (B._fp = out.filter((_, i) => i % k === 0));
}
// LAYOUT FACTS for tools/layoutcheck.mjs: per pair of rocks the narrowest sand channel (footprint outline to outline, m), and the angle at the
// main rock between the two extra rocks (180 = a line).
export function rockLayout() {
  const R = rockList().filter((r) => !r.chunk), W = R.map((r) => footPts(r.B).map(([px, pz]) => { const T = r.T, X = T.X || 1, Z = T.Z || 1; return [T.x + (px * X * T.c + pz * Z * T.s) * T.S, T.z + (-px * X * T.s + pz * Z * T.c) * T.S]; })), gaps = [];
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { let m = 1e9; for (const a of W[i]) for (const b of W[j]) m = Math.min(m, Math.hypot(a[0] - b[0], a[1] - b[1])); gaps.push([R[i].name, R[j].name, +m.toFixed(2)]); }
  let ang = null; if (R.length >= 3) { const M = R[0].T, u = [R[1].T.x - M.x, R[1].T.z - M.z], v = [R[2].T.x - M.x, R[2].T.z - M.z]; ang = +(Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 57.3).toFixed(0); }
  return { gaps, angleAtMain: ang, at: R.map((r) => [r.name, +r.T.x.toFixed(2), +r.T.z.toFixed(2)]) };
}
function triPlace(M, e, placed) {
  if (V2) { const t = e.B.T; return { T: { ...t, c: Math.cos(t.a), s: Math.sin(t.a), K: 1 }, B: e.B, name: e.name }; }   // sculpted where it stands: its skin is cut for that very spot
  const phi = TRI_PHI[e.name] * Math.PI / 180, lx = Math.sin(phi), lz = Math.cos(phi), dx = lx * M.c + lz * M.s, dz = -lx * M.s + lz * M.c;   // bomW's rotation
  const a = M.a + phi + (TRI_YAW[e.name] || 0), c = Math.cos(a), sn = Math.sin(a), fp = footPts(e.B), K = (AUTHORED && REEF.rocks[e.name].K) || e.K || BOM_K, S0 = (AUTHORED && REEF.rocks[e.name].S) || e.S;
  const clear = (T) => { for (const [px, pz] of fp) { const wx = T.x + (px * c + pz * sn) * T.S, wz = T.z + (-px * sn + pz * c) * T.S;
    for (const R of placed) for (let k = 0; k < 9; k++) { const qx = wx + (k < 8 ? Math.cos(k * 0.7854) * TRI_CHAN : 0), qz = wz + (k < 8 ? Math.sin(k * 0.7854) * TRI_CHAN : 0); if (topOf(R.T, R.B, qx, qz) > -Infinity) return false; } } return true; };
  let T = null;
  for (let d = 0.5; d < 8; d += 0.05) { const x = M.x + dx * d, z = M.z + dz * d; T = { x, y: 0, z, c, s: sn, S: S0, K, a }; if (clear(T)) break; }
  T.y = baseY(T.x, T.z) + MASS_R * MOUND_K - (AUTHORED ? REEF.rocks[e.name].sink * K : e.name === 'terrace' ? 0.06 : 0.04) * S0;
  return { T, B: e.B, name: e.name };
}
function chunkPlace(M) {
  const N = +(SQ.get('chunks') || (PHONE ? 4 : 6)), HS = [0.38, 0.62, 0.84], dirOut = [], placed = [];
  let a0 = h2(BOOT & 0xfff, 33.1) * 6.2832;
  for (let i = 0, tries = 0; placed.length < N && tries < N * 8; tries++, i++) {
    const a = a0 + tries * 6.2832 / (N * 2.2) + h2(tries, BOOT & 0xff) * 0.2, sx = Math.sin(a), sz = Math.cos(a), k = placed.length % 2, B = CHUNK_B[k];
    const g0 = baseY(M.x + sx * footAt(a), M.z + sz * footAt(a)) + MASS_R * MOUND_K;   // the sand at the foot on this bearing
    let hmax = -Infinity; for (let r = 0; r < footAt(a); r += 0.05) hmax = Math.max(hmax, topOf(M, BOM, M.x + sx * r, M.z + sz * r));
    if (hmax - g0 < 0.45) continue;   // the rock's low ends: no face to lean on
    const yS = g0 + HS[placed.length % 3] * (hmax - g0);
    let rf = -1; for (let r = 0; r < 8; r += 0.02) { const t = topOf(M, BOM, M.x + sx * r, M.z + sz * r); if (t === -Infinity) break; if (t >= yS) rf = r; }
    if (rf < 0) continue;
    const Wm = +(SQ.get('chunkw') || 0.8) + 0.4 * h2(tries, 7.3 + (BOOT & 0xff)), S = Wm / (B.bbox[1][0] - B.bbox[0][0]), dep = (B.bbox[1][2] - B.bbox[0][2]) * S;
    const d = rf + dep * +(SQ.get('chunkout') || 0.05), x = M.x + sx * d, z = M.z + sz * d, cp = cavePt();   // about half its depth stands out of the face (0.18 in: only slivers showed)
    if ((cp && Math.hypot(x - cp[0], z - cp[1]) < 1.4 + Wm * 0.5) || caveBlock(x, z, Wm * 0.5 + 0.1) || carpetClear({ x, z, y: yS - S, h: S, rl: Wm * 0.5 }) || placed.some((p) => Math.hypot(p.T.x - x, p.T.z - z) < (p.W + Wm) * 0.5 + 0.15)) continue;
    if (ROCKS.slice(1).some((R) => topOf(R.T, R.B, x, z) > -Infinity || topOf(R.T, R.B, x + sx * dep * 0.5, z + sz * dep * 0.5) > -Infinity)) continue;   // never into the tower / terrace
    const T = { x, y: yS - S, z, c: Math.cos(a), s: Math.sin(a), S, K: 1, a };   // model +z (its front lip) faces out along the bearing
    placed.push({ T, B, name: (k ? 'chunkB' : 'chunkA') + '#' + placed.length, W: Wm, chunk: 1 });
  }
  for (const p of placed) ROCKS.push(p);
  if (typeof window !== 'undefined') window.CHUNK_DBG = placed.map((p) => [p.name, +p.T.x.toFixed(2), +p.T.z.toFixed(2), +(p.T.y + p.T.S).toFixed(2), +p.W.toFixed(2)]);
}
export function rockList() {
  if (ROCKS || !BOM) return ROCKS || [];
  const M = bomPlace(); ROCKS = [{ T: M, B: BOM, name: BOM_NAME }];
  let ang = h2(BOOT & 0xfff, 91.7) * 6.2832;
  if (TRI && EXTRA.length && EXTRA.every((e) => TRI_PHI[e.name] !== undefined)) {   // TRIANGLE LAYOUT (rule 23): tower first (largest), then the terrace
    for (const e of EXTRA.slice().sort((u, v) => (u.name === 'tower' ? -1 : v.name === 'tower' ? 1 : 0))) ROCKS.push(triPlace(M, e, ROCKS));
    if (CHUNK) chunkPlace(M);
    return ROCKS;
  }
  for (const e of EXTRA) {
    if (e.name === 'terrace') {   // designed: in front of the main rock's LEFT third (local -x; the cave mouth is at +0.31 x), a sand channel between
      const [[bx0, , ], [, , bz1]] = BOM.bbox, hd = (e.B.bbox[1][2] - e.B.bbox[0][2]) / 2 * e.S;   // its own half depth (m)
      const lx = bx0 * +(SQ.get('terrx') || 0.62), lz = bz1 + (+(SQ.get('terrgap') || 0.6) + hd) / (M.S * (M.Z || 1));
      const w = bomW(M, lx, 0, lz), y = baseY(w[0], w[2]) + MASS_R * MOUND_K - 0.06 * e.S, a = M.a + +(SQ.get('terryaw') || 0.25);   // lip (model +z) to the front, turned a little toward the left corner
      ROCKS.push({ T: { x: w[0], y, z: w[2], c: Math.cos(a), s: Math.sin(a), S: e.S, K: e.K || BOM_K, a }, B: e.B, name: e.name }); continue;
    }
    if (e.name === 'tower') {   // designed, not a random bearing: past the right end (local +x, the cave's end), toward the back (local -z), a lane between
      const [[bx0, , bz0], [bx1, , bz1]] = BOM.bbox, tb = e.B.bbox, tr = Math.max(tb[1][0] - tb[0][0], tb[1][2] - tb[0][2]) / 2 * e.S;
      // BEHIND the main rock on its right third (from the opening view), half its footprint into the rock's back: the room's camera never goes
      // past CAM_R (~4.2 m) from the centre, so a tower past the rock's end stood 0.9 m from the lens and filled the frame (first try)
      const lx = bx1 * +(SQ.get('towerx') || 0.55), lz = bz0 - tr * +(SQ.get('towerback') || 0.35) / (M.S * (M.Z || 1));
      const w = bomW(M, lx, 0, lz), y = baseY(w[0], w[2]) + MASS_R * MOUND_K - 0.04 * e.S,   /* the main rock's ground formula (sandY builds tiles, which call rockList) */ a = M.a + Math.PI + +(SQ.get('toweryaw') || 1.2);   // its shelves (model -z) turned toward the sides, where the orbit sees them
      ROCKS.push({ T: { x: w[0], y, z: w[2], c: Math.cos(a), s: Math.sin(a), S: e.S, K: e.K || BOM_K, a }, B: e.B, name: e.name }); continue;
    }
    const rad = Math.max(Math.abs(e.B.bbox[0][0]), Math.abs(e.B.bbox[1][0]), Math.abs(e.B.bbox[0][2]), Math.abs(e.B.bbox[1][2])) * e.S;
    let foot = 1; for (let d = 1; d < 8; d += 0.05) if (topOf(M, BOM, M.x + Math.cos(ang) * d, M.z + Math.sin(ang) * d) === -Infinity) { foot = d; break; }   // main bommie's edge on this bearing
    const d = foot + ROCK_LANE + rad * 0.85, x = M.x + Math.cos(ang) * d, z = M.z + Math.sin(ang) * d, a = h2(x * 3.1, z * 7.7) * 6.2832;
    const y = baseY(x, z) + MASS_R * MOUND_K - BOM_SINK * e.S * BOM_K;
    ROCKS.push({ T: { x, y, z, c: Math.cos(a), s: Math.sin(a), S: e.S, K: BOM_K, a }, B: e.B, name: e.name });
    ang += 2.2 + h2(BOOT & 0xff, 17.3) * 1.6;   // the next one well round the other side
  }
  if (CHUNK) chunkPlace(M);
  return ROCKS;
}
const SQN = (k, d) => { const v = parseFloat(SQ.get(k)); return Number.isFinite(v) && v > 0 ? v : d; };
const SCAN_TUNE = { switch: SQN('scanswitch', 1 / 8), back: 0.8, max: Math.round(SQN('scanmax', 24)), fade: 0.15, pool: SQN('scanpool', MASS ? (PHONE ? 110000 : 200000) : 300000),
  mid: SQ.has('midswitch') ? SQN('midswitch', 1 / 40) : MASS ? 0 : 1 / 40, midPool: SQN('midpool', MASS ? 1400000 : 0), solidPool: SQN('solidpool', MASS ? 300000 : 0) };
// ROOM = NO CARDS (owner 2026-11-17 video: "corals spin around like a merry go round when i move side to side ... terrible popups
// when zooming in and out"). Cause: ~95 % of the room's colonies were picture cards that turn to face the camera and blend between
// 16 photographed views, and a card -> 3D swap whenever a colony grew past 1/8 of the screen. In the room every scan colony is now a
// real mesh at every distance: near scan (20 k) for the largest on screen, else its middle mesh (branching kinds 7 k via
// tools/scan_mid.py <name> 7000 -- the 3 k ones fell apart, ROOM.md "Middle tier"; boulder kinds 1.2 k). mid switch 0 = never a card.
// Cards stay only as the fallback if the mid pool runs out (budget, PERF.md) and on the old pages.
// midPool 0 (2026-11-17, measured in shots/mid-ab-0.jpg): the BRANCHING scans decimated 20 k -> 3 k fall apart into shards
// and flakes and look worse than their cards; they keep scan + card (?midpool=450000 shows the test). Only MID_KINDS load one.
// solidPool: the boulder corals' 1.2 k middle meshes have their own pool (measured: one shared pool went entirely to the tall
// branching kinds, leaving every favia / maze / lobed brain a card; the bommie shows a solid coral wants to be a mesh).
// MIDDLE TIER (Reef Room 2026-11-17, owner: "Go" on a middle mesh between the scan and the card): every scan coral has
// models/coral/<name>_mid.glb (branching scans 3 k triangles, tools/scan_mid.py; solid ones 1.2 k + the near bake,
// tools/mid_bake.py), same material as the near tier. Order by size on screen: near (pool), mid (midPool), card.
// Near <-> mid swaps at once; mid <-> card dissolves. Measured before: in the room ~670 of ~685 scan colonies were cards.
// pool (Fable 2026-11-12, 0c): ONE near-tier budget in triangles shared by every scan kind; colonies tallest on screen first.
if (typeof window !== 'undefined') window.SCAN_TUNE = SCAN_TUNE;
const MID_KINDS = new Set(['favia', 'maze', 'lbrain', 'gbrain', 'obrain', 'acup']);
// PAINTED BRAIN (owner approved 2026-11-20: "corral is great" = the four-view painted lobed brain, CORALS-NEXT "Picture-to-3D test"; it
// was never put in the tank until 2026-11-22). Its colour IS its picture (models/coral/lobo2.glb, tools/brain_slim.py from
// models/raw/lobo_vp/lobo_painted.glb), so it skips the scan colour table: own map under the tank water, like the conch, plus a soft fill
// in its own colour. The instance colour the scan tiers write (draw share) is ignored. ?oldbrain = the Mussa scan (lobo0R).
const WB_K = +(SQ.get('wbk') || 0.55); const SAME_GAP = MASS ? +(SQ.get('samegap') ?? 0) : 0, SEAT_GAP = MASS ? +(SQ.get('seatgap') ?? 1) : 0, SAME_K = { wbush: 1, staghorn: 0.8, finger: 0.9, maze: 1.1, favia: 1.1, cupc: 1.3, tablec: 1.6 };   // m between two colonies of one kind (room); ?samegap=0 off
const BRAIN_GAP = +(SQ.get('braingap') || (BASE ? 2.5 : 1.5))   /* round 28: 2.5 on the new rock (6 brains at its foot filled the side views) */, PAINTED = new Set(['stag6', 'fing6', 'bush6', 'tabl6', 'dome6', 'fvwild', 'lobo3', 'lobo2', 'dipl', 'trach', 'acan', 'cupf', 'fvit', 'fvgr']), BRAIN_FILL = +(SQ.get('brainfill') || 0.3), BRAIN_K = +(SQ.get('braink') || 1);
const sixKF = (k, a) => (SQ.get('kf_' + k) ? SQ.get('kf_' + k).split(',').map(Number) : a);
const PAINT_KF = { stag6: sixKF('stag6', [1.18, 0.38, 0.85]), fing6: sixKF('fing6', [1.0, 0.34, 0.85]), bush6: sixKF('bush6', [0.95, 0.34, 0.85]), tabl6: sixKF('tabl6', [1.0, 0.34, 0.85]), dome6: sixKF('dome6', [0.9, 0.34, 0.8]), fvwild: [+(SQ.get('fwk') || 1.25), +(SQ.get('fwf') || 0.34), 0.8], lobo3: [+(SQ.get('lbk') || 1.35), +(SQ.get('lbf') || 0.34), +(SQ.get('lbr') || 0.72)], dipl: [+(SQ.get('gbk') || 1.0), +(SQ.get('gbf') || 0.34), 0.94], lobo2: [+(SQ.get('lbk') || 1.5), +(SQ.get('lbf') || 0.5), +(SQ.get('lbr') || 0.8)], cupf: [+(SQ.get('cfk') || 1.1), +(SQ.get('cff') || 0.4), 0.85], fvit: [+(SQ.get('fvk') || 2.0), +(SQ.get('fvf') || 0.45), 0.8], fvgr: [+(SQ.get('fgk') || 0.95), +(SQ.get('fgf') || 0.4), 0.85], acan: [+(SQ.get('ack') || 1.15), +(SQ.get('acf') || 0.4), +(SQ.get('acr') || 0.8)], trach: [+(SQ.get('obk') || 1.15), +(SQ.get('obf') || 0.4), +(SQ.get('obr') || 0.8)] };   // [colour gain, self-lit fill, roughness] per painted piece; ?obk= / ?obf= / ?obr= to measure
const PH_TWIN = new Set(['stag6', 'fing6', 'bush6', 'tabl6', 'dome6', 'fvwild', 'lobo3', 'dipl', 'trach', 'acan', 'lobo2', 'cupf', 'fvit', 'fvgr']);   // PHONE CRASH (owner 2026-12-01 'Phone crashes "couldn't load"' after v156/v157): phone textures 357 -> 467 MB
// (memcheck --phone), past round 15's 387 MB freeze; phones load the 1024-picture twin (tools/glb_ph.py; TASTE 10.3: never shrink at runtime)
// COLOUR FORMS (2026-12-21, owner: 'missing stuff ... not so vibrant'): 'fvit~violet' = the same model and pictures (no extra memory) in another
// real colour form. Warm flesh takes [wall] at its own brightness, the pale parts (eyes, rims) take [pale]; linear light.
const FORM_C = { blush: [[1.25, 0.84, 0.92], [1.12, 0.86, 0.94]], orchid: [[1.08, 0.84, 1.2], [1.02, 0.88, 1.1]], violet: [[1.12, 0.74, 1.5], [0.8, 1.15, 0.85]], pink: [[1.5, 0.82, 1.15], [1, 1, 1]], teal: [[0.72, 1.18, 0.78], [0.95, 1.05, 0.9]], lilac: [[1.2, 0.86, 1.32], [1.08, 0.94, 1.12]], rose: [[1.62, 0.74, 0.92], [1.05, 0.95, 1]], blue: [[0.72, 0.95, 1.6], [0.95, 1, 1.1]] };
// GROWN, NOT PLACED (v252). Every painted dome: (1) lumps of its own (the same model stood four times in a row), worked out per colony in the vertex shader; (2) a dead, algae-stained rim
// where it meets the sand, broken along the pattern; (3) slow colour drift across the colony. The lobed brain (lobo2) also gets a new skin: its picture is shattered into flat scraps and it had no relief.
const RIM = { fvit: 0.05, fvgr: 0.05, dipl: 0.05, lobo2: 0.24, trach: 0.05, acan: 0.05 }   /* v253: the computed dead band read as paint; only the last centimetre is dark now */, LUMP = { fvit: 0.055, fvgr: 0.05, dipl: 0.03, lobo2: 0.0, trach: 0.0, acan: 0.0 };
let FLESH = null; const fleshTex = () => { if (!FLESH) { FLESH = new THREE.TextureLoader().load('models/coral/bushv_photo.png'); FLESH.wrapS = FLESH.wrapT = THREE.RepeatWrapping; FLESH.anisotropy = 4; } return FLESH; };
function livingDome(mat, geo, nm, form, FL) {
  if (RIM[nm] === undefined) return; geo.computeBoundingBox(); const b = geo.boundingBox, H = b.max.y - b.min.y, ob = mat.onBeforeCompile, f = (x) => x.toFixed(4);
  mat.onBeforeCompile = (sh, r) => { ob(sh, r); if (FL) sh.uniforms.uFlesh = { value: fleshTex() };
    sh.vertexShader = `varying vec2 vRim; varying float vSeed;${FL ? ' attribute float aVal; varying float vVal;' : ''}\n` + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 sd_ = vec3(0.0);
        #ifdef USE_INSTANCING
        sd_ = instanceMatrix[3].xyz * 7.31;
        #endif
        vSeed = fract(sd_.x * 0.37 + sd_.z * 0.53); vRim = vec2((position.y - ${f(b.min.y)}) / ${f(H)}, 0.0);
        #ifdef USE_INSTANCING
        vRim.x -= ${f(nm === 'lobo2' ? 0.08 : 0.12)} * (1.0 - smoothstep(-0.02, 0.06, instanceMatrix[3].y));   /* on the sand its foot lies under the drift (src/sandbank.js) */
        #endif
        ${FL ? ' vVal = aVal;' : ''}
        ${LUMP[nm] ? `vec3 lp_ = position / ${f(H)} * 2.6 + sd_; float lm_ = sin(lp_.x + 1.3 * sin(lp_.z)) * sin(lp_.y * 1.2 + 0.7 * lp_.z) + 0.55 * sin(lp_.z * 1.9 + lp_.x * 1.1) * sin(lp_.y * 2.1 - lp_.x); transformed += normal * lm_ * ${f(LUMP[nm] * H)};` : ''} }`);
    sh.fragmentShader = `varying vec2 vRim; varying float vSeed;${FL ? ' varying float vVal; uniform sampler2D uFlesh;' : ''} float rd_; vec3 rt_;${FL ? ' vec3 fl_; float fh_;' : ''}\n` + sh.fragmentShader.replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
  { vec3 w = vWPos; float n = sin(w.x * 31.0 + 2.1 * sin(w.z * 23.0)) * sin(w.z * 29.0 + 1.7 * sin(w.x * 19.0)), lu = dot(diffuseColor.rgb, vec3(0.3333)), sl = sin(w.x * 6.1 + vSeed * 20.0 + 1.5 * sin(w.z * 5.0)) * sin(w.z * 5.3 + w.y * 7.0);
    ${FL ? `vec3 fw = pow(abs(normalize(vWNrm)), vec3(4.0)); fw /= fw.x + fw.y + fw.z; vec3 q = w / 0.10; vec3 s = texture2D(uFlesh, q.zy).rgb * fw.x + texture2D(uFlesh, q.xz + 0.3).rgb * fw.y + texture2D(uFlesh, q.xy + 0.6).rgb * fw.z; fh_ = s.g / 0.33;
    float m2 = sin(w.x * 14.0 + 2.0 * sin(w.z * 9.0 + w.y * 6.0)) * sin(w.y * 15.0 + 1.7 * sin(w.x * 11.0)), v = vVal + 0.16 * n + 0.14 * sl;   // green valley floor > dark wine wall > red flesh > pale rose crest, each edge ragged
    vec3 fc = mix(mix(vec3(0.16, 0.012, 0.022), vec3(0.24, 0.026, 0.026), 0.5 + 0.5 * m2), vec3(0.34, 0.115, 0.095), smoothstep(0.45, 1.0, vVal + 0.40 * m2) * 0.45);
    fl_ = mix(vec3(0.040, 0.20, 0.085), mix(vec3(0.070, 0.014, 0.012), fc, smoothstep(-0.15, 0.45, v)), smoothstep(-0.42, -0.12, v)) * mix(0.30, 1.6, smoothstep(0.40, 1.45, fh_)); diffuseColor.rgb = fl_;` : 'diffuseColor.rgb *= 1.0 + 0.16 * sl;'}
    rd_ = 1.0 - smoothstep(-0.03, 0.05, vRim.x - ${f(RIM[nm])} + 0.045 * n + 0.05 * sl - 0.10 * (lu - 0.2)); rt_ = mix(vec3(0.30, 0.27, 0.19), vec3(0.17, 0.19, 0.10), 0.5 + 0.5 * sl) * (0.55 + 0.9 * lu + 0.12 * n); diffuseColor.rgb = mix(diffuseColor.rgb, rt_, rd_ * 0.9); }`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n  ${FL ? 'totalEmissiveRadiance = fl_ * 0.22;' : ''} totalEmissiveRadiance = mix(totalEmissiveRadiance, rt_ * 0.12, rd_ * 0.9);`);
    sh.fragmentShader = sh.fragmentShader.replace(/(outgoingLight = nightLight\(outgoingLight, normalize\(vWNrm\)\.y, )([0-9.]+)/, '$1$2 * (1.0 - 0.95 * rd_)');   // dead skeleton does not glow at night
    if (FL) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1), fa = 1.0 - smoothstep(0.8, 2.6, length(vViewPosition)); vec3 g = sign(dt) * (dFdx(fh_) * r1 + dFdy(fh_) * r2) * 0.0036 * fa; normal = normalize(abs(dt) * normal - g); }'); };
}
const PAINT_LOAD = {};
async function paintedParts(full) {
  const [nm, form] = full.split('~');
  const fn = PHONE && PH_TWIN.has(nm) && !SQ.has('phfull') ? nm + '_ph' : nm;
  const L = new GLTFLoader(), g = await (PAINT_LOAD[fn] ||= L.loadAsync(`models/coral/${fn}.glb`).catch(() => L.loadAsync(`models/coral/${fn}.wasm`)));   // one load, shared by all its colour forms
  let geo, own; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh && !geo) { geo = o.geometry.clone().applyMatrix4(o.matrixWorld); own = o.material; } });
  const V252 = !SQ.has('olddomes'), FL = V252 && nm === 'lobo2'; if (FL) { const P = geo.attributes.position, N = geo.attributes.normal, n = P.count, v = new Float32Array(n), a = [0, 1, 2].map((c) => { const q = new Float32Array(n); for (let i = 0; i < n; i++) q[i] = P.getComponent(i, c); return smoothAttr(geo, q, 14); });
    for (let i = 0; i < n; i++) v[i] = (P.getX(i) - a[0][i]) * N.getX(i) + (P.getY(i) - a[1][i]) * N.getY(i) + (P.getZ(i) - a[2][i]) * N.getZ(i); const s = [...v].map(Math.abs).sort((x, y) => x - y)[Math.floor(n * 0.9)] || 1; for (let i = 0; i < n; i++) v[i] = Math.max(-1, Math.min(1, v[i] / s)); geo.setAttribute('aVal', new THREE.BufferAttribute(v, 1)); }   // hill (+) or valley (-) at every point
  const map = own.map; map.anisotropy = 4; map.colorSpace = THREE.SRGBColorSpace;
  const nmap = own.normalMap || null;   // 2026-11-30 grooved brain (dipl): groove relief baked from its picture-relief mesh (tools/rock_nrm_bake.py); lobo2 has none
  const [PK, PF, PR] = PAINT_KF[nm] || [BRAIN_K, BRAIN_FILL, 0.62];   // per-piece light: the open brain's cream crests read dark teal under the shared values (owner 2026-12-01 'it looks ugly')
  const mat = underwater(new THREE.MeshStandardMaterial({ map, normalMap: nmap, color: new THREE.Color(PK, PK, PK), roughness: PR, metalness: 0, emissiveMap: map, emissive: new THREE.Color(PF, PF, PF) }), SQ.has('braingrade') ? { coral: true } : { vib: true });   // NO coral grade: its colour is already the video's (with it the green went neon, 2026-11-22 kc-lbrain-cmp); ?braingrade = with
  const SHADE = !!geo.attributes.color; if (SHADE) { geo.setAttribute('aSh', geo.attributes.color); geo.deleteAttribute('color'); }   // traced shade of the new corals (builds/six/pack.mjs)
  const ob = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { ob(sh, r); if (SHADE) { sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute vec4 aSh; varying float vSh;\nvoid main() {\n  vSh = aSh.r;'); sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vSh;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= vec3(vSh, pow(vSh, 1.08), pow(vSh, 1.2));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vec3(vSh, pow(vSh, 1.08), pow(vSh, 1.2));'); }
    sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', ''); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '');
    // LIVING BRAIN (v251: 'the striped brown domes look like plastic'): matte, tan ridges over green grooves (the usual living Diploria), broad mottling and a fine polyp grain that is gone before it is a pixel wide
    if (nm === 'dipl' && !SQ.has('olddome')) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  float dg_, dm_; vec3 dc_; { vec3 w = vWPos; float l = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); dg_ = 1.0 - smoothstep(0.03, 0.22, l); dm_ = 0.5 + 0.5 * sin(w.x * 9.0 + 2.0 * sin(w.z * 7.0 + 1.3 * sin(w.y * 11.0))) * sin(w.z * 8.0 + 1.7 * sin(w.x * 6.0 - w.y * 5.0));
    float gr = sin(w.x * 520.0 + 3.0 * sin(w.y * 210.0)) * sin(w.z * 490.0 + 3.0 * sin(w.x * 190.0)) * sin(w.y * 505.0), fd = 1.0 - smoothstep(0.5, 1.3, length(cameraPosition - w));
    dc_ = mix(vec3(1.0, 0.96, 1.05), vec3(0.74, 0.95, 0.86), dm_) * (1.0 + 0.22 * gr * fd); diffuseColor.rgb = mix(diffuseColor.rgb * dc_, vec3(0.05, 0.20, 0.10) * (0.55 + 0.9 * dm_), dg_ * 0.72); }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance = mix(totalEmissiveRadiance * dc_, vec3(0.018, 0.085, 0.042) * (0.6 + 0.8 * dm_), dg_ * 0.8);');
    if (form) { const [W, E] = FORM_C[form], v3 = (c) => `vec3(${c.map((x) => x.toFixed(3)).join(',')})`;
      const fn_ = (v) => `{ float lw = dot(${v}, vec3(0.2126, 0.7152, 0.0722)), w = smoothstep(0.18, 0.55, 1.0 - min(${v}.b, ${v}.g) / max(max(${v}.r, ${v}.g), 1e-4)); vec3 tw = ${v3(W)}; ${v} = mix(${v} * ${v3(E)}, tw * (lw / dot(tw, vec3(0.2126, 0.7152, 0.0722))), w); }`;
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + fn_('diffuseColor.rgb')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + fn_('totalEmissiveRadiance')); } };
  if (V252) livingDome(mat, geo, nm, form, FL);
  mat.customProgramCacheKey = () => 'painted' + full + PF + PK + PR + (V252 ? 'v252' : '');
  geo.computeBoundingSphere(); geo.computeBoundingBox(); return { geo, mat };
}
const NO_MID = new Set(['helmet', 'seastar']);   // understory scans: no middle mesh built (not placed in the room any more)   // boulder corals with a 1.2 k middle mesh (tools/scan_mid.py + mid_bake.py)
async function loadMid(full) { const nm = full.split('~')[0];   // the middle-tier geometry (glb, or .wasm on the phone page); _bake -> aBake as scan.js does
  const gl = await new GLTFLoader().loadAsync(`models/coral/${nm}_mid.glb`).catch(() => new GLTFLoader().loadAsync(`models/coral/${nm}_mid.wasm`));
  let geo; gl.scene.updateMatrixWorld(true); gl.scene.traverse((o) => { if (o.isMesh && !geo) geo = o.geometry.clone().applyMatrix4(o.matrixWorld); });
  if (geo.getAttribute('_bake')) geo.setAttribute('aBake', geo.getAttribute('_bake'));
  geo.computeBoundingSphere(); geo.computeBoundingBox(); return geo;
}
// lbrain now = lobo0R (2026-11-12, owner approved the recolour: "i like the improvement. we'll use this and move on"): the
// fleshed specimen (mesh = lobo0L, 6 k triangles) with photo detail + video colour (CORALS-NEXT 3b); lobo0L / lobo0P / lobo0
// files kept on disk.
// SCAN_R = footprint radius per unit size (largest horizontal distance of a vertex from the colony axis: bush0 0.938,
// lobo0L = lobo0R 0.969; scratch measure of the glb files) for the one-seat rule in placeScan. Keyed by kind.
const SCAN = { ...(SQ.has('nogbrain') ? {} : { gbrain: ['dipl'] }), ...(SQ.has('noobrain') ? {} : { obrain: ['trach', ...(AUTHORED ? ['trach~teal', 'trach~violet'] : [])] }), ...(SQ.has('noacup') ? {} : { acup: ['acan', ...(AUTHORED ? ['acan~violet', 'acan~blue'] : [])] }),   /* ACAN (Micromussa lordhowensis, models/coral/acan, builds/acan/ROUTE.md, 2026-12-01; ?noacup = off) */   /* OPEN BRAIN (Trachyphyllia, models/coral/trach, builds/trach/ROUTE.md, 2026-12-01; ?noobrain = off): depth-hull shape, picture paint + rim fill, baked ridge relief; on-screen detail 0.21 (accepted brains 0.16-0.19): depth-hull shape + picture paint */   /* grooved brain (2026-11-30; ?nogbrain = off). buried.mjs 24 % = its foot in the sand slope; body above the foot 1-4 % inside rock (true ray test), like the other domes */ helmet: ['helmet0'], cupc: !SQ.has('oldcup') ? ['cupf', ...(AUTHORED ? ['cupf~lilac', 'cupf~rose'] : [])] /* CUP CORAL (Montipora foliosa, tools/cup_build.py, builds/cupf/ROUTE.md, 2026-12-21; ?oldcup = turb0 / scroll0) */ : SQ.has('noscroll') ? ['turb0'] : ['turb0', 'scroll0'],   /* SCROLL PLATE (2026-12-03, owner: wall plates 'soggy cardboard'): scroll0 = Sketchfab Turbinaria skeleton scan (TheRLab, CC BY 4.0), living Turbinaria skin; models/coral/scroll.json; ?noscroll = off */ wbush: ['bush0', 'bush1'], lbrain: [MASS && !SQ.has('oldbrain') ? 'lobo3' : 'lobo0R'], favia: [SQ.has('oldfavia') ? 'favia1R' : 'fvwild', ...(AUTHORED ? ['fvwild~violet', 'fvwild~rose', 'fvwild~teal'] : [])] /* MOON CORAL (Dipsastraea, tools/cells_build.py, builds/fvit/ROUTE.md, 2026-12-21; ?oldfavia = the scan) */, staghorn: ['acro0'], tablec: ['hyac0'], maze: [SQ.has('oldmaze') ? 'gonia0R' : 'fvgr', ...(AUTHORED ? ['fvgr~pink', 'fvgr~lilac', 'fvgr~teal'] : [])] /* HONEYCOMB CORAL (Favites, tools/cells_build.py --pits, builds/fvgr/ROUTE.md, 2026-12-21; ?oldmaze = the scan) */, fungia: ['fung0'], finger: [SQ.has('oldfinger') ? 'pori0' : 'pori1'],   /* FINGER v2 (owner 2026-12-02 'is it so knobby in real life or is the skeleton really off?' -> 'Cocosensis'): pori1 = Smithsonian 26584ae6, Porites cocosensis holotype USNM 44339 (= P. cylindrica), CC0, whole dome of thinner fingers; ?oldfinger = pori0 */ seastar: ['linck0'] }, SCAN_R = { acup: 0.81, obrain: 1.04, gbrain: 0.83, helmet: 0.54, cupc: 1.32, seastar: 3.76, finger: SQ.has('oldfinger') ? 0.74 : 0.685, fungia: 1.49, wbush: 0.97, staghorn: 0.82, tablec: 0.83, maze: 0.85, lbrain: 0.97, favia: 0.91 }, SCAN_SOLID = new Set(['acup', 'obrain', 'gbrain', 'helmet', 'lbrain', 'favia', 'maze', 'fungia', 'finger']), SCAN_NEAR = SQ.has('scanall') ? 2000 : SQ.has('scanold') ? 10 : SCAN_TUNE.max;
// SIX NEW CORALS (2027-01-01, builds/six/ROUTE.md): round branches, outline + skin from one picture each. ?six=0 = all old, ?six=stag6,bush6 = only these
// The owner kept staghorn, finger, table, domes (2027-01-01: 'Keep finger table domes staghorn elkhorn. Yiu didnt do the others well'): the anemone bta6 and the bush bush6 stay out, seen only when named (?six=bta6,bush6)
const SIX_OUT = new Set(['bta6', 'bush6']);
export const SIX = (k) => MASS && SQ.get('six') !== '0' && (SQ.get('six') ? SQ.get('six').split(',').includes(k) : !SIX_OUT.has(k));
if (SIX('stag6')) { SCAN.staghorn = ['stag6']; FOOT.staghorn = [1, 0.77, 0.73]; SCAN_R.staghorn = 0.83; }
if (SIX('fing6')) { SCAN.finger = ['fing6']; FOOT.finger = [1, 0.70, 0.68]; SCAN_R.finger = 0.80; }
if (SIX('bush6')) { SCAN.wbush = ['bush6', 'bush6~blush']; FOOT.wbush = [1, 0.88, 0.79]; SCAN_R.wbush = 0.90; }
if (SIX('tabl6')) { SCAN.tablec = ['tabl6']; FOOT.tablec = [0.70, 0.24, 0.80]; SCAN_R.tablec = 0.83; }
if (!SQ.has('oldfavia')) { FOOT.favia = [1, 0.813, 0.843]; SCAN_R.favia = 0.85; }
if (!SQ.has('oldmaze')) { FOOT.maze = [1, 0.85, 0.765]; SCAN_R.maze = 0.85; }
if (SIX('dome6')) { SCAN.maze = ['dome6', 'dome6~pink', 'dome6~lilac', 'dome6~teal']; FOOT.maze = [1, 0.74, 0.71]; SCAN_R.maze = 0.79; }
if (!SQ.has('oldcup')) { FOOT.cupc = [1, 0.94, 0.69]; SCAN_R.cupc = 0.97; }
if (MASS && !SQ.has('oldbrain')) { FOOT.lbrain = [1.0, 0.99, 0.87]; SCAN_R.lbrain = 1.0; }   // lobo3 (v253), before:   // lobo2 measured in Blender (h 1, rl 0.827, rh 0.803, r0 0.796)
// ONE MESH FOR EVERY CORAL, ALWAYS (owner 2026-12-22: "I really don't like that the corrals jump around and noticibaly change shape when the camera pans"): the near scans had a triangle
// pool shared by whatever is in view, so each pan re-ranked them and swapped 20-40 k scans with 5 k copies. The fixed reef holds 55 scan corals (tools/colonies.mjs): all of them are the scan,
// at one fixed level of detail (src/phlod.js). ?tiers=1 = the old swapping.
const ONE_MESH = SQ.has('scanall') || (MASS && !SQ.has('tiers'));
const scanIn = () => ONE_MESH ? 0 : SQ.has('scanold') ? 1 / 6 : SCAN_TUNE.switch, scanOut = () => ONE_MESH ? 0 : SQ.has('scanold') ? 1 / 6 : SCAN_TUNE.switch * SCAN_TUNE.back, scanFade = () => ONE_MESH || SQ.has('scanold') ? 0 : SCAN_TUNE.fade, scanMax = () => Math.min(SCAN_NEAR, ONE_MESH || SQ.has('scanold') ? SCAN_NEAR : SCAN_TUNE.max), scanPool = () => ONE_MESH || SQ.has('scanold') ? Infinity : SCAN_TUNE.pool;
// favia = small green brain/dome (video t 28 s, ref/target/favia.png), Goniastrea pectinata (Astraea favistella) USNM 73 (models/coral/favia0,
// the 150 k scan decimated directly to 4 k: MASSIVE path). Takes the slots of the old 'cup' prop (same stream draws). NOT in APPROVED.
// (old) SIZE measured: video width 42 px (mask 168 px / 4) / white bush 212 px (t 28 s) x w/h bush0 1.79 / favia0 1.72 -> x0.206.
// 2026-11-12 owner: "much larger ... research so that it looks realistic". Now favia1R = a full-size Favia dome: the favia0
// shape fleshed smooth (a 10 cm specimen's 7 mm cells would blow up to 5 cm), the cells from a real Dipsastraea favus photo at
// the real pitch (models/coral/favia1R.json). SIZE = height; width = 1.72 x height = 0.45-1.0 m (D. favus colonies to ~1 m,
// SeaLifeBase; Commons photo v006 ~22 corallites across = ~35-45 cm).
// APPROVED ONLY (owner 2026-11-11: "rebuild the testing phase so that the ONLY thing ever there are approved fishes and
// corals"; his test page is the reef itself, http://localhost:<port>/). On every page only rocks and APPROVED corals
// grow and only APPROVED_FISH swim. Same random stream, so the layout is the reef's own minus everything not yet
// approved. Add a kind here the moment he approves it. ?all=1 shows everything (old props and unapproved fish).
// lbrain (lobo0R, fleshed + photo detail + video colour): APPROVED by the owner 2026-11-12.
// favia (favia1R, full size): placed in the test tank on the owner's word 2026-11-12 ("when you think you've got it place in the test tank").
// fan (real Annella mollis photo on a bent sheet): placed straight in the test tank 2026-11-12. Owner, same day: "always place
// directly in the test reef tank so I can see it, don't open the all tank" -> every new build goes in here at once (TASTE 34).
// staghorn (acro0, USNM 1171477, Acropora cervicornis; takes the old 'bush' prop slots): new build 2026-11-12, TASTE 34.
// tablec (hyac0, Smithsonian 3d911744, Acropora diomedeae holotype USNM 68307, a table colony; takes the old 'table' TOP slot): new build 2026-11-16, TASTE 34.
// maze (gonia0R, Smithsonian 7e4dcb32, Goniastrea favulus USNM 91274, fleshed; takes the old sand 'brain'; SIZE x0.8 sand slot = 0.20-0.45 m tall): new build 2026-11-16, TASTE 34.
// fungia (fung0, Smithsonian f109bba4, Fungia papillosa = F. fungites holotype USNM 372, a whole free disc; takes the old sand 'cup' draw;
// SIZE x0.8 sand slot = 3-8 cm tall, 9-24 cm across; F. fungites to ~30 cm, Wikipedia 'Fungia'): new build 2026-11-17, TASTE 34.
// finger (pori0, Smithsonian bb695999, Porites compressa angustisepta holotype USNM 20929, Molokai, whole clump; takes the old 'tubes'
// TOP 1 / SIDE 1.4; SIZE 0.3-0.8 m tall, P. compressa colonies to 123 cm across, coraltraits.org 1279): built 2026-11-17; SIDE slot only
// since the owner's "let's see" (same day): in TOP reefpop --yaw 30 fails with it (1.063-1.195 / step 0.041-0.133 vs 1.050 / 0.031 without; card over-covers from the low swim camera).
export const APPROVED = ['helmet', 'cupc', 'wbush', 'elk', 'lbrain', 'gbrain', 'obrain', 'acup', 'favia', 'fan', 'staghorn', 'tablec', 'maze', 'fungia', 'finger', 'carpet', 'carpetL', 'seastar'];   // carpet (light sheet): back IN 2026-11-17 after the owner's "another pass" (renders 4-6, coral_match all PASS; CORALS-NEXT job 6). carpetL = its drawn name
// Fish set override (2026-11-20, duplicate tank for the next 8 fish): window.REEF_FISH = [...] in the page, or ?fish=a,b in the URL.
const FISH_Q = typeof window !== 'undefined' ? new URLSearchParams(location.search).get('fish') : null;
export const APPROVED_FISH = FISH_Q ? FISH_Q.split(',') : (typeof window !== 'undefined' && window.REEF_FISH) ? window.REEF_FISH : ['emperor', 'french', 'regal', 'clown', 'bluetang', 'powderblue', 'yellowtang', 'longnose', 'copperband', 'clowntrigger', 'humbug', 'gramma', 'bluedamsel', 'lionfish', 'goldief', 'goldiem', 'cleaner', 'firefish', 'queentrigger', 'queenangel', 'blueface'];   // 2026-12-22 goldies, cleaner wrasse, firefish (src/newfish.js, motion/newfish.md)   // 2026-11-20 lionfish rebuilt (Gemini body + fan part, motion/lionfish.md) and added with the others; owner merged the reviewed next-8 fish (lionfish, flame, firefish not built yet)   // regal APPROVED by the owner 2026-11-17
export const ONLY_OK = typeof window !== 'undefined' && !new URLSearchParams(location.search).has('all');
const SMALL = new Set(['polyp', 'cup', 'bush', 'tubes', 'anemone', 'star', 'whips', ...Array.from({ length: CARPET_KINDS }, (_, k) => 'carpetFur' + k)]);
const tiles = new Map();
// GROWN corals (tools/grow.mjs): each species has several colonies, each grown from its own seed as a real solid and
// baked with its own light (models/grown/<type><k>.bin + manifest.json). A reef spot picks its colony by position.
const GROWN = await fetch('models/grown/manifest.json').then((r) => r.ok ? r.json() : {}).catch(() => ({}));
// ELKHORN v2 (2026-11-24, owner: "do the elk coral -- think! ... make it amazing. Use the right techniques the first time"): three colonies
// built from Chrome-Gemini pictures of the video's elkhorn (tools/elk_build.py: outline -> skeleton + widths -> branches leaning into depth ->
// smooth solid; tools/elk_export.py: 14 k tris each, closed), models/coral/elk2_<k>.glb. Skin: the picture's own colour per vertex + a
// sharp seamless pore tile (elk2_tile.png) laid round the shape from all sides at true size (no uv, no stretch), its brightness as relief.
// They take the old grown elk's slots (placement, current alignment and spacing rules unchanged). ?elk2=0 = the old grown elkhorns.
export const ELK2 = MASS && SQ.get('elk2') !== '0';
const ELK_FOOT = +(SQ.get('elkfoot') ?? 0.45), ELK_FORK = +(SQ.get('elkfork') || 0.26), ELK_MAX = +(SQ.get('elkmax') || (AUTHORED ? 0.72 : 0.55));   /* 2026-11-24 ratios: elkhorn 2.4 emperor lengths vs the video's branching colony 1.9 (was 0.7) */   // elkFoot / elk seat (below)
// ELKHORN v6 (2027-01-01, owner: elkhorn = the ugliest coral): flat blades, each outline + skin from one picture, built like the fish (builds/elk6/ROUTE.md). ?elk6=0 = the old one
export const ELK6 = ELK2 && SQ.get('elk6') !== '0';
const ELK2_PTS = ELK2 ? await fetch(ELK6 ? 'models/coral/elk6_pts.json' : 'models/coral/elk2_pts.json').then((r) => (r.ok ? r.json() : null)).then((j) => (ELK6 && j ? { 0: j[0], 1: j[0], 2: j[0] } : j)).catch(() => null) : null;   // 400 surface points per colony: seating by the colony's own shape
if (ELK2 && GROWN.elk) { GROWN.elk.variants = 3; ELK_AXIS.splice(0, 3, 90, 90, 90);
  Object.assign(FOOT, { elk0: [1, 0.62, 0.45], elk1: [1, 0.86, 0.63], elk2: [1, 0.73, 0.69] }); if (ELK6) for (const k of [0, 1, 2]) FOOT['elk' + k] = [0.95, 0.7, 0.6]; }   // half width / half depth over height (tools/elk_export.py sizes)
function decodeGrown(buf) {
  const dv = new DataView(buf), nv = dv.getUint32(4, true), ni = dv.getUint32(8, true), al = (n) => (n + 3) & ~3, lo = [0, 1, 2].map((c) => dv.getFloat32(12 + c * 4, true)), sz = [0, 1, 2].map((c) => dv.getFloat32(24 + c * 4, true));
  const o1 = 36, o2 = o1 + al(nv * 6), o3 = o2 + al(nv * 3), o4 = o3 + nv * 4, P = new Uint16Array(buf, o1, nv * 3), pos = new Float32Array(nv * 3);
  for (let i = 0; i < nv * 3; i++) pos[i] = lo[i % 3] + P[i] / 65535 * sz[i % 3];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, o2, nv * 3), 3, true));
  g.setAttribute('aBake', new THREE.BufferAttribute(new Uint8Array(buf, o3, nv * 4), 4, true));
  g.setIndex(new THREE.BufferAttribute(nv < 65536 ? new Uint16Array(buf, o4, ni) : new Uint32Array(buf, o4, ni), 1));
  g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
// LOOSE PIECES (owner 2026-11-12: "fragments floating in midair" on the elkhorn): a grown colony is one solid, so any
// part not joined to it floats. Keep the pieces that hold at least 3 % of the triangles of the largest; drop the rest.
function dropLoose(g) {
  const ix = g.index.array, nv = g.attributes.position.count, par = new Int32Array(nv).map((_, i) => i);
  const f = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  for (let i = 0; i < ix.length; i += 3) { const a = f(ix[i]), b = f(ix[i + 1]), c = f(ix[i + 2]); par[b] = a; par[f(c)] = a; }
  const cnt = new Map(); for (let i = 0; i < ix.length; i += 3) { const r = f(ix[i]); cnt.set(r, (cnt.get(r) || 0) + 1); }
  const big = Math.max(...cnt.values()), keep = []; let dropped = 0;
  for (let i = 0; i < ix.length; i += 3) { if (cnt.get(f(ix[i])) >= big * 0.03) keep.push(ix[i], ix[i + 1], ix[i + 2]); else dropped++; }
  if (dropped) { g.setIndex(new THREE.BufferAttribute(nv < 65536 ? new Uint16Array(keep) : new Uint32Array(keep), 1)); g.computeBoundingSphere(); }
  return g;
}
// polyp pattern shared by all grown corals: close-packed cells, seamless. R = height (rim up, mouth pit), G = each cell's own random value, B = distance from the cell border
function cellTexture(n = 512, per = 22) {
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), img = x.createImageData(n, n), d = img.data, rng = rngFrom(31), pts = [];
  for (let j = 0; j < per; j++) for (let i = 0; i < per; i++) pts.push([(i + rng() * 1.3 - 0.15) / per, (j + rng() * 1.3 - 0.15) / per, rng()]);   // loose jitter: no rows
  const PX = Float64Array.from(pts, (q) => q[0]), PY = Float64Array.from(pts, (q) => q[1]);   // same sums, squared distances (2026-12-25: was 0.8 s of a slow phone's load)
  for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
    const u = px / n, v = py / n, ci = Math.floor(u * per), cj = Math.floor(v * per); let f1 = 9, f2 = 9, id = 0;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
      const q = ((cj + b + per) % per) * per + (ci + a + per) % per; let dx = Math.abs(PX[q] - u), dy = Math.abs(PY[q] - v); if (dx > 0.5) dx = 1 - dx; if (dy > 0.5) dy = 1 - dy;
      const dd = dx * dx + dy * dy; if (dd < f1) { f2 = f1; f1 = dd; id = q; } else if (dd < f2) f2 = dd;
    }
    f1 = Math.min(9, Math.sqrt(f1) * per); f2 = Math.min(9, Math.sqrt(f2) * per); id = pts[id][2];
    const edge = Math.min(1, (f2 - f1) * 1.3), h = Math.pow(edge, 0.6) * (1 - 0.55 * Math.exp(-f1 * f1 * 14)), o = (py * n + px) * 4;
    d[o] = 255 * h; d[o + 1] = 255 * id; d[o + 2] = 255 * Math.exp(-f1 * f1 * 4.5); d[o + 3] = 255;   // B = the polyp's pale tip: a soft dot at the cell centre
  }
  x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.generateMipmaps = true; return t;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _n = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _c = new THREE.Color();

function genTile(cx, cz) {
  const rng = rngFrom(((h2(cx, cz) * 4294967296) ^ BOOT) | 0), acc = {}, clusters = [], rocks = [], seats = [], cands = [];   // seats: scan colonies placed (placeScan); cands: every colony, seated in pass 2
  const add = (type, x, y, z, quat, sx, sy, sz, hex, tintJit = 0.12, noDraw = false) => {
    if (ONLY_OK && type.startsWith('rock')) type = 'stone';   // test page: the new rock system (src/stones.js) instead of the old rocks
    else if (ONLY_OK && !APPROVED.includes(type.replace(/[0-9]+x?$/, ''))) { if (!noDraw) rng(); return; }   // not approved: not in the test tank (the draw keeps the stream)
    if (GROWN[type]) type += (h2(x * 13.7, z * 7.3) * GROWN[type].variants) | 0;
    // the light carpet (one animal, Fable Part 1); its fringe strip carpetE draws the same copies. Carpets kept RARE (Fable:
    // weight 0.4 of the old 1.0) by position hash, not by the TOP weight, so the approved layout does not move
    if (type === 'carpet') { if (h2(x * 7.7, z * 3.1) > 0.4) { if (!noDraw) rng(); return; } type = 'carpetL'; }
    _m.compose(_p.set(x, y, z), quat, _s.set(sx, sy, sz));
    _c.set(hex); const j = noDraw ? 1 : 1 - tintJit + rng() * tintJit * 2;
    const f = !type.startsWith('rock') && type !== 'stone' && footOf(type);
    if (f) { cands.push({ slot: CUR_SLOT, alt: CUR_ALT, type, kind: kindOf(type), m: _m.elements.slice(), c: [_c.r * j, FORCE_M >= 0 ? 2 + FORCE_M : _c.g * j, _c.b * j], x, y, z, h: f[0] * Math.abs(sy), rl: f[1] * Math.abs(sx), rh: f[2] * Math.abs(sx) }); return; }   // a colony: seated in pass 2
    const a = acc[type] || (acc[type] = { m: [], c: [] });
    for (let i = 0; i < 16; i++) a.m.push(_m.elements[i]); a.c.push(_c.r * j, _c.g * j, _c.b * j);
  };
  const rq = () => _q.set(rng() - 0.5, rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize();
  const col = (type) => PALETTE[type][(rng() * PALETTE[type].length) | 0];
  const place = (type, x, y, z, nx, ny, nz, big = 1, hex) => {
    const sz = SIZE[type], s = (sz[0] + rng() * (sz[1] - sz[0])) * big;
    _n.set(nx, ny, nz).normalize(); _q.setFromUnitVectors(_up, _n); _q2.setFromAxisAngle(_up, rng() * 6.283); _q.multiply(_q2);
    add(type, x, y, z, _q, s, s, s, hex || col(type));
    return s;
  };

  // a scanned colony: same rock seat and the same four draws from the reef's random stream as place() (size, yaw,
  // colour, tint), so the rest of the reef is unchanged; specimen, mirror and tilt come from the position.
  // Leans toward the rock's normal by at most 12 deg; sunk 6 % of its height so the cut base is hidden.
  // On the test page's stones (owner 2026-11-11: bushes "disappear up close", cut by the rock) the colony sits ON the
  // stone's real surface (its stored turn and size; the stone lump is 0.93-1.0 of its radius), leans with the surface by
  // up to 20 deg, and is not put on sides steeper than 35 deg (an upright colony there is half inside the rock).
  const placeScan = (type, x, y, z, nx, ny, nz, big, rk, dir) => {
    const sz = SIZE[type], s = FORCE_S || (sz[0] + rng() * (sz[1] - sz[0])) * big, yaw0 = rng() * 6.283, yaw = FORCE_YAW ?? yaw0; col('stag');
    let maxTilt = tiltCap;
    if (rk && rk.q) {   // every page (was the approved page only: on ?all=1 the old seat, 20 % inside the stone, swallowed the 20 cm favia whole)
      const qi = rk.q.clone().invert(), u = dir.clone().applyQuaternion(qi); u.set(u.x / rk.sc[0], u.y / rk.sc[1], u.z / rk.sc[2]);
      const t = 0.94 / u.length(); x = rk.x + dir.x * t; y = rk.y + dir.y * t; z = rk.z + dir.z * t;   // the surface point
      const nl = new THREE.Vector3(u.x / rk.sc[0], u.y / rk.sc[1], u.z / rk.sc[2]).applyQuaternion(rk.q).normalize();
      if (nl.y < 0.819) { rng(); return; }   // steeper than 35 deg: no colony here (the draw keeps the stream)
      nx = nl.x; ny = nl.y; nz = nl.z; maxTilt = 0.349;
    }
    // ONE SEAT, ONE COLONY (owner run 2026-11-12: white-bush twigs grew through lobed brains): a scan colony of another kind
    // already standing within the two colonies' footprint radii (horizontal, SCAN_R x size) takes the seat; this one is
    // not placed. Two solid domes (SCAN_SOLID) cannot share space either (two brains on one seat showed as one dome split
    // in two, and their cards fought pixel by pixel); bushes among bushes stay as approved (a clump of twigs).
    // Decided from positions only; the skipped tint draw is still drawn, so the random stream is unchanged.
    const r0 = SCAN_R[type] * s;
    if (!MASS && seats.some((o) => (o.type !== type || SCAN_SOLID.has(type)) && Math.hypot(o.x - x, o.z - z) < o.r + r0)) { rng(); return; }   // mass: pass 2 alone decides (it shrinks before it drops; this check only drops)
    if (!ONLY_OK || APPROVED.includes(type)) seats.push({ type, x, z, r: r0 });   // a kind not drawn on this page holds no seat
    const list = SCAN[type], v = FORCE_V >= 0 ? FORCE_V % list.length : (h2(x * 13.7, z * 7.3) * list.length) | 0, mir = h2(x * 5.1, z * 11.9) < 0.5;
    _n.set(nx, ny, nz).normalize(); const tilt = Math.min(Math.acos(Math.min(1, _n.y)), maxTilt); _p.set(_n.z, 0, -_n.x);
    if (_p.lengthSq() > 1e-8) _q.setFromAxisAngle(_p.normalize(), tilt); else _q.identity();
    _q.multiply(_q2.setFromAxisAngle(_up, yaw)); _n.set(0, 1, 0).applyQuaternion(_q);
    const fk = SCAN_SOLID.has(type) && MASS ? 0.75 + 0.5 * h2(x * 3.7, z * 9.1) : 1, ok_ = SCAN_SOLID.has(type) && MASS ? 0.9 + 0.2 * h2(x * 8.3, z * 2.9) : 1;   // BEAUTY.md round 6: every dome was the same pebble; each colony now its own height share (x0.75-1.25 of the specimen, inside the measured real range: favia 0.26-0.58 m high on 0.45-1.0 m wide) and a slightly oval base (+-10 %, Commons v006 ~1.15). Hash, not rng: the random stream is unchanged
    add(type + v + (mir ? 'x' : ''), x - _n.x * s * sinkK, y - _n.y * s * sinkK, z - _n.z * s * sinkK, _q, s * ok_, s * flatK * fk, s / ok_, '#ffffff', 0);
  };
  let tiltCap = 0.2094, sinkK = 0.06, flatK = 1;   // flatK: height share of a wall colony (ARRANGE rule 9: flatter on vertical faces)   // room: colonies on the bommie's sloping flanks lean with it up to 35 deg and sit deeper (set per spot)
  const cluster = (x, z, R, mini, mass = false) => {
    // mass: the ground is the visible sand = floorY's mound for this cluster (MOUND_K x R high: 2.1 m at R 6), not baseY. The
    // mound itself carries the colonies (spots on its surface, below); the stones are low flat terraces, nearly hidden
    // (first build: tall stones with bare steep sides were the subject, coral sparse: scan colonies refuse slopes over 35 deg)
    const gy = mass ? (px, pz) => baseY(px, pz) + R * MOUND_K * Math.exp(-((px - x) ** 2 + (pz - z) ** 2) / (R * R * 2.25)) : baseY;
    const cl = { x, z, R, y: baseY(x, z), top: 0, rocks: [], anemones: [], mini, mass };
    const T = mass ? bomPlace() : null;   // room: the bommie is the framework (no stones: TASTE 38)
    if (T) cl.top = T.y + BOM.bbox[1][1] * T.K * T.S;
    const nr = mini ? 1 + (rng() < 0.4 ? 1 : 0) : mass ? 0 : 4 + Math.floor(R * 2.3);
    for (let i = 0; i < nr; i++) {
      let px = x, pz = z, r = R * (0.4 + rng() * 0.12), lift = 0.2, stack = false;
      if (mass) r = 1.3;
      if (i > 0) {
        const a = rng() * 6.283, d = Math.sqrt(rng()) * R * (mass ? 0.85 : 0.95); px = x + Math.cos(a) * d; pz = z + Math.sin(a) * d;
        r = mass ? 0.5 + rng() * 0.6 : 0.35 + rng() * R * 0.32; lift = 0.15 + rng() * 0.25;
        if (!mass && d < R * 0.4 && rng() < 0.5) { r = Math.min(r, 0.75); stack = true; }
      }
      if (mini) r = 0.3 + rng() * 0.45;
      const sy = (0.7 + rng() * 0.4) * (mass ? 0.45 : 1), ry = r * sy, c0 = cl.rocks[0];   // mass: flat terraces
      const py = stack ? c0.y + c0.ry * 0.75 + ry * 0.25 : gy(px, pz) + ry * (lift * 1.6 - 0.45);   // sunk 0.45 of its height deeper (ARRANGE rule 6: the rock is old framework, nearly hidden; its bare flanks were the subject)
      const rk = { x: px, y: py, z: pz, r, ry };
      cl.rocks.push(rk); rocks.push(rk); cl.top = Math.max(cl.top, py + ry);
      const rt = 'rock' + 'ABC'[(rng() * 3) | 0], rqq0 = rq().clone(), rqq = mass ? new THREE.Quaternion().setFromAxisAngle(_up, rqq0.y * 6.283) : rqq0,   // mass: flat terraces lie flat (turned about y only)
         rsx = r * (0.9 + rng() * 0.25), rsz = r * (0.9 + rng() * 0.25);   // same draws, same order as before
      rk.q = rqq; rk.sc = [rsx, ry, rsz];   // kept so a coral can be seated on the stone's real surface (placeScan)
      add(rt, px, py, pz, rqq, rsx, ry, rsz, col('rockA'), 0.08);
    }
    // REEF ARRANGEMENT (rules above zoneWeights): collect the spots, crest first, then zone + patch + anchor per spot
    const spots = [], cu = currentAt(x, z), span = Math.max(0.3, cl.top - cl.y);
    for (const rk of cl.rocks) {
      const m = mass ? Math.min(44, 14 + Math.floor(rk.r * rk.r * 22)) : Math.min(30, 8 + Math.floor(rk.r * rk.r * 10));   // mass: very dense (the seat pass still keeps the gaps)   // denser than the dice (ARRANGE: upper surfaces near edge to edge); the seat pass keeps gaps
      for (let j = 0; j < m; j++) {
        const el = Math.pow(rng(), 0.5) * 1.42 + 0.1, az = rng() * 6.283;   // biased to the upper surfaces: scan colonies refuse slopes over 35 deg (placeScan), so side spots were mostly lost
        const dx = Math.cos(el) * Math.cos(az), dy = Math.sin(el), dz = Math.cos(el) * Math.sin(az);
        const px = rk.x + dx * rk.r * 0.8, py = rk.y + dy * rk.ry * 0.8, pz = rk.z + dz * rk.r * 0.8;
        let buried = false;
        for (const o of cl.rocks) if (o !== rk && Math.hypot(px - o.x, (py - o.y) * (o.r / o.ry), pz - o.z) < o.r * 0.8) { buried = true; break; }
        if (buried || py < gy(px, pz) + 0.02) continue;
        spots.push({ rk, dx, dy, dz, px, py, pz });
      }
    }
    if (T) for (const RK of rockList()) for (const q of RK.B.seats) { const T = RK.T;   // every outcrop's own surface (seats spread evenly by area; facing down = none)
      if (q[4] < 0.05) { rng(); continue; }
      const [px, py, pz] = bomW(T, q[0], q[1], q[2]), ql = Math.hypot(q[3] / (T.X || 1), q[4] / T.K, q[5] / (T.Z || 1)), q3 = q[3] / (T.X || 1) / ql, q4 = q[4] / T.K / ql, q5 = q[5] / (T.Z || 1) / ql, nx = q3 * T.c + q5 * T.s, nz = -q3 * T.s + q5 * T.c, hl = Math.hypot(nx, nz) || 1;   // normals under the squash
      if (py < gy(px, pz) + 0.08) { rng(); continue; }   // in the sand
      spots.push({ rk: null, dx: nx, dy: q4, dz: nz, px, py, pz, out: [nx / hl, nz / hl], bom: true, RK });
    }
    const RR = T ? REEF_R : R;   // room: the reef spreads over the sand to REEF_R
    // ROOM SKIRT IN CLUMPS (PRETTY.md move 3; ARRANGE.md rule 7): the video's reef is groups of colonies touching, with sand
    // lanes between groups, never single colonies spread evenly (uniform spots + the seat pass = the "polka dots"). ~60 clumps,
    // denser toward the bommie's foot; each has one hero (the largest colony of the clump, seated first) and packed spots round it.
    const CL = [], FOOT_N = 96, footR = new Float32Array(FOOT_N);
    if (T) for (let k = 0; k < FOOT_N; k++) { const a = (k + 0.5) / FOOT_N * 6.2832; let r = 6; for (let d = 1; d < 6; d += 0.05) if (rockTop(x + Math.cos(a) * d, z + Math.sin(a) * d) < gy(x + Math.cos(a) * d, z + Math.sin(a) * d) + 0.05) { r = d; break; } footR[k] = r; }   // the bommie's foot radius by bearing
    if (T && false) for (let c = 0; c < 34; c++) {   // BEAUTY.md move 3: 34 clumps (was 60): fewer, bigger groups, open gravel lanes between
      const a = rng() * 6.283, d = 2.6 + (RR * 0.95 - 2.6) * Math.pow(rng(), 1.4); CL.push([x + Math.cos(a) * d, z + Math.sin(a) * d, 0.55 + rng() * 0.85]); }
    if (mass) for (let j = 0; j < (T ? 1400 : 1100); j++) {   // the sand round it (room) / the mound's own surface: colonies straight on it (rk null), facing up
      let a = rng() * 6.283, d = Math.sqrt(rng()) * RR * 0.97, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, hero = false;
      if (T) {   // FOOT BAND (owner 2026-11-17: "random clumps of coral on the sand"): the skirt is the reef's own foot, a band touching
        // the bommie whose width wanders round it (0.4-1.6 m, boot noise), not islands out on the open sand. Sand beyond is clean.
        const k = ((a / 6.2832) * FOOT_N | 0) % FOOT_N, w = 0.3 + 0.7 * noise2(a * 1.6 + (BOOT & 255), 3.7);   // round 9: 0.4-1.6 -> 0.3-1.0 m (with the smaller bommie the wide sparse band read as islands on the sand, b10)
        d = footR[k] - 0.25 + Math.sqrt(rng()) * (w + 0.25); px = x + Math.cos(a) * d; pz = z + Math.sin(a) * d; hero = rng() < 0.14;
        if (ON_ROCK) {   // BEAUTY.md round 9 (owner: "why are there corals just sitting on the floor, seems like a waste"): the sand
          // spots move onto the bommie: a point inside its foot radius, on its top surface, up-facing; so the rock carries the coral
          d = footR[k] * Math.sqrt(rng()) * 0.95; px = x + Math.cos(a) * d; pz = z + Math.sin(a) * d;
          const ty = bommieTop(px, pz), sy = gy(px, pz); if (ty < sy + 0.12) continue;
          const e = 0.08, tx = (bommieTop(px + e, pz) - bommieTop(px - e, pz)) / (2 * e), tz = (bommieTop(px, pz + e) - bommieTop(px, pz - e)) / (2 * e), nl = Math.hypot(tx, 1, tz);
          if (1 / nl < 0.6) continue;   // too steep for an upright colony (the walls have their own seats)
          const hl = Math.hypot(tx, tz) || 1;
          spots.push({ rk: null, dx: -tx / nl, dy: 1 / nl, dz: -tz / nl, px, py: ty, pz, out: [-tx / hl, -tz / hl], bom: true });
          continue;
        }
      }   // BEAUTY.md move 3 (render 2; render 1 at 40 % still dotted): 65 % less small fill (the even small domes / tufts were the polka dots)
      const py = gy(px, pz);
      let inside = false; for (const o of cl.rocks) if (Math.hypot(px - o.x, (py - o.y) * (o.r / o.ry), pz - o.z) < o.r * 0.95) { inside = true; break; }
      if (T && bommieTop(px, pz) > py - 0.1) inside = true;   // under the bommie
      if (inside) continue;
      const e = 0.05, gx = (gy(px + e, pz) - gy(px - e, pz)) / (2 * e), gz = (gy(px, pz + e) - gy(px, pz - e)) / (2 * e), nl = Math.hypot(gx, 1, gz);
      spots.push({ rk: null, dx: -gx / nl, dy: 1 / nl, dz: -gz / nl, px, py, pz, out: [Math.cos(a), Math.sin(a)], hero });
    }
    const rank = (o) => (o.bom ? 2 : o.hero ? 1 : 0);
    spots.sort((u, v) => (rank(v) - rank(u)) || (v.py - u.py));   // bommie (crest first), then the clump heroes, then the rest   // crest first: the anchor and upper colonies claim their seats first (pass 2 keeps creation order)
    const done = [], cnt = {}; let anchored = mini, elkN = 0;
    const orders = AUTHORED && T ? authored(gy) : COMPOSE && T ? composeRoom(spots, rng) : null;   // ARRANGE rule 16: a composed layout (group sites, heroes, supports) instead of a dice roll per spot
    for (const o of orders || spots) { const { rk, dx, dy, dz, px, py, pz, out, bom, hero, RK } = o; CUR_SLOT = o.slot ?? -1; CUR_ALT = o.alt ?? 0; FORCE_S = o.fs || 0; FORCE_V = o.fv ?? -1; FORCE_M = o.fm ?? -1; FORCE_YAW = o.fyaw ?? null;
      const rr = rk ? rk.r : 1.2, hl = Math.hypot(dx, dz) || 1, sea = out ? out[0] * cu[0] + out[1] * cu[1] : (dx * cu[0] + dz * cu[1]) / hl, md = mass ? Math.hypot(px - x, pz - z) / RR : 0;
      // room: on the bommie, zone by height on it (crest / shoulder / foot) and by facing (up / flank); the sand round it is the
      // foot, its outer rim a flank (fans). mass without bommie (old): by distance from the middle
      const hgt = bom ? (py - (RK ? RK.T : T).y) / ((RK ? RK.B : BOM).bbox[1][1] * (RK ? RK.T : T).K * (RK ? RK.T : T).S) : T ? 0.1 : mass ? 1 - md : (py - cl.y) / span, top = dy > 0.6 && !(mass && !bom && md > 0.86);
      const wall = bom && dy < 0.5;   // steeper than 60 deg on the bommie (down to ~87 deg; overhangs facing down hold nothing)
      tiltCap = wall ? 1.52 : bom ? 0.61 : 0.2094; sinkK = wall ? 0.14 : bom ? 0.06 + 0.18 * (1 - dy) : 0.06;
      // ARRANGE rule 9, THE BOMMIE'S WALLS (2026-11-17): massive and encrusting corals settle on vertical faces and grow OUT
      // of the wall, square to it, spread flat over it (growth-form plasticity: Todd 2008, Biol. Rev. 83). So a wall seat
      // holds a dome kind (favia, maze, small lobed brain) turned along the wall's own normal, most small, a few large, height
      // x0.42 (crusts, not buttons: render 1 at x0.62 read as dots); seaward walls also fans (rule 5). Before: only fans (35 %, seaward) = bare rock sides (ROOM.md fault 2).
      if (wall && !o.ftype) {
        const w = {}, s = (k, v) => { if (availKind(k)) w[k] = v; };
        if (sea > 0.3) s('fan', 0.9);
        if (WALL_DOMES > 0) { s('favia', 0.8); s('maze', 0.7); s('lbrain', 0.6); }   // BEAUTY round 19 (owner: "do 1-3", fix 3 = cover the bare flanks): encrusting domes back on the walls, LARGER (x WALL_DOMES) so they pack into sheets, not round 3's spots
        s('cupc', 0.9);   // BEAUTY.md round 9: plating corals on the walls (Leptoseris / Turbinaria grow as shelves out of vertical reef faces), lavender, square to the wall like the old wall domes; the bare grey walls were the dullest part of every frame   // BEAUTY.md round 3 fix 1: walls hold no domes any more (they read as spots on the rock; the crust covers the walls), only seaward fans
        let near = null, nd = PATCH_R; for (const o of done) { const d = Math.hypot(o.x - px, o.y - py, o.z - pz); if (d < nd) { nd = d; near = o; } }
        if (near && !PATCH.has(near.type) && w[near.type]) w[near.type] *= 0.25;   // rule 8: neighbours differ
        const wt = pickW(w, rng); if (!wt) continue;
        if (T && wt === 'cupc' && (cnt.cupw = (cnt.cupw || 0) + 1) > WALL_CUPS) continue;   // round 9: wall shelves capped on their own (they must not crowd the crest heroes)
        if (wt !== 'fan') {
          const n0 = cands.length, nl = Math.hypot(dx, dy, dz);
          const u = rng(); flatK = 0.42; placeScan(wt, px, py, pz, dx, dy, dz, (wt === 'lbrain' ? 0.6 : 0.9) * (0.8 + 1.4 * u * u * u) * (wt === 'cupc' || wt === 'fan' ? 1 : Math.max(1, WALL_DOMES)), null, null); flatK = 1;   // wide and flat (encrusting sheets hugging the wall), few large (rule 3); the seat pass packs them edge to edge
          if (cands.length > n0) {   // the seat pass thinks in upright discs: a colony lying on its side becomes one disc round its middle
            const C = cands[n0], ux = dx / nl, uy = dy / nl, uz = dz / nl, h = C.h, r = Math.max(C.rl, C.rh) * 0.85;
            C.x += ux * h * 0.5; C.z += uz * h * 0.5; C.y += uy * h * 0.5 - r; C.h = 2 * r; C.rl = C.rh = Math.max(h * 0.5, r); C.wall = true;
          }
          done.push({ type: wt, x: px, y: py, z: pz }); continue;
        }
      }
      let type = o.ftype || (wall ? 'fan' : null), anchor = false, wPick = null;
      if (!o.ftype && !anchored && top) {   // rule 3: one anchor per outcrop, the largest colony, on the highest up-facing spot
        type = rr >= 1.1 && availKind('elk') ? 'elk' : availKind('tablec') ? 'tablec' : availKind('lbrain') ? 'lbrain' : null;
        anchored = true; anchor = !!type;
      }
      if (!type) {
        const w = zoneWeights(top, hgt, sea, rr, mini); if (!rk) delete w.polyp; if (T) { delete w.carpet; delete w.carpetL; }   // room: no carpet sheets (owner 2026-11-17: "green leaf corals on the ground with sand inside" = the green carpet rings)
        if (T && !bom) {   // ROOM FOOT BAND (2026-11-17, owner "random clumps of coral on the sand"): a MIXED fringe against the bommie, not a ring of
          // one dome kind (fix2 render: 32 maroon lobed brains walled the foot). Domes still lead (sediment tolerant), branching kinds between.
          for (const k in w) delete w[k]; const sw = (k, v) => { if (availKind(k)) w[k] = v; };
          sw('lbrain', 0.6); sw('favia', 1.2); sw('maze', 1); sw('finger', 1.4); sw('staghorn', sea < 0 ? 1.4 : 0.6); sw('wbush', 0.5); sw('tablec', 0.4); sw('cupc', 0.3);
        }
        if (T && bom && top) { const sw = (k, v) => { if (availKind(k)) w[k] = (w[k] || 0) + v; }; sw('maze', 0.5); sw('favia', 0.5); sw('finger', 0.6); sw('lbrain', 0.3); sw('staghorn', 0.4); }   // variety (2026-11-22): every rock-top zone can also take the domes and fingers, so a spot refused by SAME_GAP has somewhere to go
        if (T) { if (w.wbush) w.wbush *= WB_K; if (w.staghorn) w.staghorn *= 0.55; if (w.cupc) w.cupc *= 1.8; if (w.tablec) w.tablec *= 0.5; }   // round 5: tables 1.3 -> 0.5 (33 kept read as an overload)
        wPick = w;   // (r4a at 0.35 + lbrain x1.3 overcorrected: brown brains dotted the sand)   // BEAUTY.md round 4: pale bush (white staghorn + Pocillopora) filled the frame (r3c: reef sat 0.15 vs video 0.19); colour heroes carry it instead, as in the video's ~15 varied pieces
        if (T && hero && !bom) for (const k of ['maze', 'favia', 'lbrain', 'fungia', 'finger', 'carpet', 'carpetL']) if (w[k]) w[k] *= 0.25;   // BEAUTY.md move 3 / ARRANGE rule 11: the clump's hero is a tall silhouette (video t16: fan, bush, table, elkhorn stand above the low domes); domes stay small fill   // mound spots: polyp mats need a rock, so the spot goes to the zone's other species
        let near = null, nd = PATCH_R;   // rule 2: patches of one species
        for (const o of done) { const d = Math.hypot(o.x - px, o.y - py, o.z - pz); if (d < nd) { nd = d; near = o; } }
        if (T && near && !PATCH.has(near.type) && w[near.type]) w[near.type] *= 0.25;   // rule 8 (room): next to a single dome, another kind (neighbours contrast, as in the video)
        type = near && PATCH.has(near.type) && w[near.type] > 0 && rng() < (T && bom && near.type === 'wbush' ? 0.3 : PATCH_ODDS) ? near.type : pickW(w, rng);   // ARRANGE rule 12 (BEAUTY.md round 2): on the ridge top bushes clump less (0.3), so the skyline mixes kinds as in the video t16 (fan, bush, table, elkhorn side by side); r2b was one wall of bush
      }
      // SAME KIND APART (owner 2026-11-22: "Too many repeats of corals and too close together, when duplicating should be farther apart
      // and rotated. Not enough coral variety"): in the room a kind may not repeat within SAME_GAP m of itself (was patches of one kind,
      // ARRANGE rule 2: the pink / white bush walls). The spot goes to another kind of its zone instead, so the rock stays covered and mixed.
      if (T && type && wPick && SAME_GAP > 0 && type !== 'elk' && type !== 'fan') {
        const w2 = { ...wPick }; let tries = 0;
        while (type && tries++ < 8 && ((ROOM_CAP[type] !== undefined && (cnt[type] || 0) >= ROOM_CAP[type]) || done.some((o) => o.type === type && Math.hypot(o.x - px, o.z - pz) < SAME_GAP * (SAME_K[type] || 1)))) { delete w2[type]; type = pickW(w2, rng); }
        if (tries >= 8) type = null;
      }
      if (!type) continue;
      if (T && !o.ftype && (type === 'elk' || type === 'fan')) {   // round 5: crest spots come in height order, so all 10 elk spots fell within 1 m (the first blocked the rest) and 21 fans stood in one grove: spread them
        const gap = type === 'elk' ? 2.6 : 1.6, most = type === 'elk' ? 0 : 4; let n = 0;
        for (const o of done) if (o.type === type && Math.hypot(o.x - px, o.z - pz) < gap) n++;
        if (n > most) { if (!wPick) continue; const w2 = { ...wPick }; delete w2[type]; delete w2.elk; type = pickW(w2, rng); if (!type) continue; }
      }
      if (T && wPick && !o.ftype && (type === 'elk' || type === 'tablec') && (cnt[type] || 0) >= ROOM_CAP[type]) { const w2 = { ...wPick }; delete w2.elk; delete w2.tablec; type = pickW(w2, rng); if (!type) continue; }   // round 5: tall heroes over their cap give the spot to another kind (not sand: the crest would go bare)
      if (T && !o.ftype && ROOM_CAP[type] !== undefined && (cnt[type] = (cnt[type] || 0) + 1) > ROOM_CAP[type]) continue;   // capped domes: the spot stays sand (a re-pick turned them into elkhorn / carpet and the seat pass then dropped ~75 %, r4b)   // BEAUTY.md round 3 fix 1: few of each dome kind per room (video ~15 things a frame; dozens of mint / speckled domes = clutter)
      if (type === 'elk' && rr < 1.1) type = 'wbush';
      if (T && !o.ftype && type === 'elk' && dy < (BASE ? (ELK2 ? 0.45 : 0.75) : 0.85)) { if (!wPick) continue; const w2 = { ...wPick }; delete w2.elk; type = pickW(w2, rng); if (!type) continue; }   // room: elkhorn only on near-level rock (base fully on the surface)
      if (!rk && type === 'polyp') continue;   // polyp mats need a rock
      done.push({ type, x: px, y: py, z: pz });
      if (type === 'polyp') {
        const hex = col('polyp'), n = 8 + ((rng() * 16) | 0);
        for (let q = 0; q < n; q++) {
          const ex = dx + (rng() - 0.5) * 0.32, ey = dy + (rng() - 0.5) * 0.32, ez = dz + (rng() - 0.5) * 0.32, l = Math.hypot(ex, ey, ez);
          place('polyp', rk.x + ex / l * rk.r * 0.86, rk.y + ey / l * rk.ry * 0.86, rk.z + ez / l * rk.r * 0.86, ex, ey, ez, 1, hex);
        }
        continue;
      }
      const big = o.fbig ? o.fbig : Math.min(1.25, 0.6 + rr * 0.35) * (anchor ? (mass ? 0.85 : 1.3) : 0.75 + 0.5 * rng() * rng()) * (mass && !anchor ? 1.25 : 1) * (T && !bom ? (hero && !SCAN_SOLID.has(type) ? 1.9 : 0.55 + 0.7 * rng() * rng()) : 1);   // room skirt: the clump's hero large, the rest small (rule 3 inside each clump)   // mass: colonies larger so they meet edge to edge (the seat pass shrinks or drops what does not fit); the anchor without its bonus (a 2.5 m elkhorn's measured footprint emptied the middle 2.4 m: 3 of 214 colonies kept)   // rule 3: few large, many small
      if (type === 'fan') {   // rule 5: broadside to the area's current, all within +-8 deg; 60 % stand as a pair
        const sz = SIZE.fan, s = FORCE_S || (sz[0] + rng() * (sz[1] - sz[0])) * big;
        const yaw = FORCE_YAW ?? Math.atan2(cu[0], cu[1]) + (h2(px * 9.1, pz * 4.7) - 0.5) * (T ? 1.1 : 0.28);   // room: +-32 deg (was +-8: every fan faced the same way, owner 2026-11-22 "duplicating should be ... rotated")
        const lean = T ? 0.1 : 0.45;   // room: sea fans stand upright (gorgonians grow vertical, broadside to the current); the wall-normal lean tipped crest fans face-up to the top light and the grade blew them white (owner: "white fans")
        _n.set(dx * lean, 1, dz * lean).normalize(); _q.setFromUnitVectors(_up, _n); _q.multiply(_q2.setFromAxisAngle(_up, yaw));
        const nC0 = cands.length, hex = col('fan'); add('fan', px, py, pz, _q, s, s, s, hex); const mainC = cands.length > nC0 ? cands[cands.length - 1] : null;
        if (FAN_PAIR && !AUTHORED && h2(px * 3.3, pz * 8.9) < 0.6) {   // the partner: 0.8 size, mirrored, its own parallel plane: turned 7 deg, 10 % of the height to one side and 22 % behind (on the same footing: 30 % sideways often could not seat); no new draw
          // 2026-11-25 (owner: "these fans bend into each other"): it was turned 18 deg only 6 % behind, so the sheets ALWAYS crossed (tools/fancross.mjs pair:
          // 8 of 8 yaws). Now the smallest gap is 17.2 cm on a 1.3 m fan (needs 11.7: sway + shells, src/fanclear.js); the guard in src/rest.js checks the final spots.
          const sd = h2(px * 5.1, pz * 2.7) < 0.5 ? 1 : -1, q2 = _q.clone().multiply(_q2.setFromAxisAngle(_up, Math.PI + sd * 0.12)), bz = new THREE.Vector3(sd * 0.1 * s, 0, -(0.2 + 2 * FAN_DEPTH) * s).applyQuaternion(_q);   /* 2026-11-30: + 2 x the fan's depth (fanZ waves): depth 0.04 -> 0.28, gap 16.3 cm (fancross pair) */   // turned round (pi +- 7 deg) = the mirror image WITHOUT a negative scale: the -0.8 x mirror flipped its faces and drew it white (BEAUTY.md round 9, shots/fan-white-ab2.jpg)
          const nC1 = cands.length; add('fan', px + bz.x, py + bz.y, pz + bz.z, q2, 0.8 * s, 0.8 * s, 0.8 * s, hex, 0, true);
          if (mainC && cands.length > nC1) cands[cands.length - 1].pairMain = { C: mainC, home: [mainC.x, mainC.y, mainC.z] };   // seat pass: if the main is not kept, the partner stands on its spot (the old 6 % offset made it the main's fallback; 11 -> 4 fans over 10 seeds without this)
        }
        continue;
      }
      if (type === 'elk') {   // rule 5: the variant's measured long axis along the current (+-10 deg); upright
        const sz = SIZE.elk, s = FORCE_S || (sz[0] + rng() * (sz[1] - sz[0])) * big * (T ? ELK_ROOM : 1), v = GROWN.elk ? (T ? (elkN++ + BOOT) % GROWN.elk.variants : (h2(px * 13.7, pz * 7.3) * GROWN.elk.variants) | 0) : 0;   // room: every elkhorn its own grown variant (owner 2026-11-17: "why are the elks always identical"; the position hash gave neighbours the same one)
        const yaw = FORCE_YAW ?? Math.atan2(cu[0], cu[1]) - (ELK_AXIS[v] || 0) * Math.PI / 180 + (h2(px * 2.3, pz * 6.1) - 0.5) * (T ? 1.0 : 0.35);
        _n.set(dx * 0.12, 1, dz * 0.12).normalize(); _q.setFromUnitVectors(_up, _n); _q.multiply(_q2.setFromAxisAngle(_up, yaw));
        if (T && ELK2_PTS && ELK2_PTS[v]) {   // SEAT BY ITS OWN SHAPE (owner 2026-11-24: "elkhorn base started inside the rock so just tiny branches on top"): the wide low
          // branches went into the crest's slope. Try turns about the upright, keep the one with the least of the colony under the rock surface; then
          // lift it by what is still buried (at most 8 % of its height = the sink, so the foot still touches the rock).
          const pts = ELK2_PTS[v], V = new THREE.Vector3(), Qt = new THREE.Quaternion(), Qy = new THREE.Quaternion(); let best = null;
          // v2 (same day, owner: "three separate branches coming out of the rock"): the 90th-percentile lift capped at the 8 % sink left the fork
          // and the low arms in the rock. Now EVERY point above the fork (ELK_FORK of its height) must clear the rock by 1.5 % of its height: the
          // turn needing the least lift wins, the lift is not capped by the sink, and the foot (elkFoot, ELK_FOOT long) keeps the trunk in the rock.
          for (const dy0 of [0, 0.35, -0.35, 0.7, -0.7, 1.0, -1.0]) {   // at most ~57 deg off its current-aligned turn (larger turns showed its narrow side / the core to the camera)
            Qt.setFromUnitVectors(_up, _n).multiply(Qy.setFromAxisAngle(_up, yaw + dy0)); let need = 0, nb = 0;
            for (const p of pts) { if (p[1] < ELK_FORK) continue; V.set(p[0], p[1], p[2]).multiplyScalar(s).applyQuaternion(Qt); const x = px + V.x, z = pz + V.z, y = py - s * 0.08 + V.y, t = bommieTop(x, z) + s * 0.015; if (t > y) { need = Math.max(need, t - y); nb++; } }
            if (!best || need < best.lift) best = { fr: nb / pts.length, q: Qt.clone(), lift: need }; if (need <= 0) break;
          }
          _q.copy(best.q); const lift = Math.min(best.lift, s * Math.max(0, 0.08 + ELK_FOOT - 0.04)); OVERLAP.elkSeat = (OVERLAP.elkSeat || []).concat([[+best.fr.toFixed(3), +(lift / s).toFixed(3)]]);
          col('elk'); add('elk' + v, px, py - s * 0.08 + lift, pz, _q, s, s, s, PALETTE.elk[(elkN + (BOOT >>> 7)) % PALETTE.elk.length]); continue;
        }
        if (T) { col('elk'); add('elk' + v, px, py - s * 0.08, pz, _q, s, s, s, PALETTE.elk[(elkN + (BOOT >>> 7)) % PALETTE.elk.length]); continue; }   /* tones ASSIGNED in turn like the variants (TASTE 53: heroes differ); col() still draws, the random stream is unchanged */   // room: base sunk 8 % into the rock (owner: "the bases of the elks float in midair": a wide base on a curved crest left the downhill side in the air)
        add('elk', px, py, pz, _q, s, s, s, col('elk')); continue;
      }
      if (type === 'whips') { place(type, px, py, pz, dx * 0.45, 1, dz * 0.45, big); continue; }
      if (type === 'carpet' && !rk) { place(type, px, py, pz, dx, dy, dz, big); continue; }
      if (type === 'carpet') {   // low flat disc: sits ON the rock surface, not sunk 20% into it like the tall corals
        place(type, rk.x + dx * rk.r * 0.98, rk.y + dy * rk.ry * 0.98, rk.z + dz * rk.r * 0.98, dx * 0.5, dy + 0.75, dz * 0.5, big); continue;
      }
      if (SCAN[type]) { placeScan(type, px, py, pz, dx * 0.5, dy + 0.75, dz * 0.5, big, rk, new THREE.Vector3(dx, dy, dz)); continue; }
      const s = place(type, px, py, pz, dx * 0.5, dy + 0.75, dz * 0.5, big);
      if (type === 'anemone') cl.anemones.push({ x: px, y: py + s * 0.75, z: pz });
    }
    CUR_SLOT = -1; CUR_ALT = 0; FORCE_S = 0; FORCE_V = -1; FORCE_M = -1; FORCE_YAW = null;
    if (!mini) {
      const lee = Math.atan2(-cu[1], -cu[0]);   // rule 6: rubble mostly downstream (lee), domes close at the foot, bare sand beyond
      for (let i = 0; i < (T ? 0 : mass ? 40 : 9); i++) {  // rubble, starfish, things on the sand (room: none -- owner 2026-11-17 "random clumps of coral on the sand")
        const t = rng(), a = t < 0.45 && rng() < 0.7 ? lee + (rng() - 0.5) * 2.4 : rng() * 6.283, d = t >= 0.62 && t < 0.8 ? RR * 0.92 + rng() * 0.8 : RR * 0.95 + rng() * 2.4, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, py = gy(px, pz);
        if (t < 0.45 && T) { rng(); rng(); rng(); continue; }   // room: no generated rubble stones (TASTE 38)
        if (t < 0.45) { const r = 0.1 + rng() * 0.22; add('rock' + 'ABC'[(rng() * 3) | 0], px, py + r * 0.3, pz, rq().clone(), r, r * 0.7, r, col('rockB'), 0.08); }
        else if (t < 0.62) place('star', px, py + 0.01, pz, 0, 1, 0);
        else if (t < 0.8) { const ty = rng() < 0.5 ? 'maze' : 'bubble'; if (SCAN[ty]) placeScan(ty, px, py, pz, 0, 1, 0, 0.8); else place(ty, px, py, pz, 0, 1, 0, 0.8); }   // maze (gonia0R) took the old sand 'brain' 2026-11-16
        else { const ty = rng() < 0.5 ? 'whips' : 'cup'; if (ty === 'cup' && SCAN.fungia) placeScan('fungia', px, py, pz, 0, 1, 0, 0.8); else place(ty, px, py, pz, 0, 1, 0, 0.8); }   // fungia (fung0) took the sand 'cup' 2026-11-17
      }
      // UNDERSTORY (PRETTY.md move 4, room only): real Smithsonian scans of the small life the video shows on its gravel (sea
      // star, giant clam, cone shell; UNDER below). Drawn after everything else, so the reef's stream is unchanged; each one only
      // lands in a gap (COVER kinds are tested against the kept colonies; the clam claims a seat). Clams by the bommie foot
      // (T. squamosa sits on sand and rubble at the reef base), stars and shells anywhere on the sand to the skirt's edge.
      if (T && SQ.has('under')) for (let i = 0; i < 14; i++) {   // room: OFF unless ?under (owner 2026-11-17: "starfish that add nothing"). few: the video shows ONE sea star on its gravel (32 read as an invasion)
        const ty = pickW(Object.fromEntries(UNDER.filter((k) => SCAN[k] && availKind(k)).map((k) => [k, UNDER_W[k]])), rng);
        const a = rng() * 6.283, d = ty === 'clam' ? 3.0 + rng() * 2.0 : 2.8 + Math.sqrt(rng()) * (RR - 2.8), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, py = gy(px, pz);
        if (!ty || bommieTop(px, pz) > py - 0.1) { rng(); rng(); continue; }
        placeScan(ty, px, py, pz, 0, 1, 0, 1);
      }
    }
    clusters.push(cl);
  };

  if (MASS) { if (cx === 0 && cz === 0) cluster(CS / 2, CS / 2, MASS_R, false, true); }
  else if (OUTCROP && cx === 0 && cz === 0) handOutcrop();
  else {
    const n = rng() < 0.1 ? 0 : 1 + (rng() < 0.55 ? 1 : 0) + (rng() < 0.2 ? 1 : 0);
    for (let k = 0; k < n; k++) cluster(cx * CS + 3.5 + rng() * (CS - 7), cz * CS + 3.5 + rng() * (CS - 7), 1.4 + rng() * 2.0, false);
    const minis = 2 + ((rng() * 3) | 0);
    for (let k = 0; k < minis; k++) cluster(cx * CS + 1 + rng() * (CS - 2), cz * CS + 1 + rng() * (CS - 2), 0.6, true);
  }

  // HAND-SET PROOF OUTCROP (?outcrop=1, tile 0,0 only; owner 2026-11-16: "arrange the corals in a way that is realistic and
  // convincing, not just randomly dumped"). Every colony is set by hand from the arrangement rules (ARRANGE.md), to prove the
  // engine can show them before any randomising. Current (surge) runs along x; the camera opens on the +x (seaward) side.
  function handOutcrop() {
    const D = Math.PI / 180, R = 3.6, C = { x: 10, z: 10 };
    const cl = { x: C.x, z: C.z, R, y: baseY(C.x, C.z), top: 0, rocks: [], anemones: [], mini: false };
    const sand = (x, z) => { const d2 = (x - C.x) ** 2 + (z - C.z) ** 2, s = R * 1.5; return baseY(x, z) + R * 0.22 * Math.exp(-d2 / (s * s)); };   // floorY's bump for this cluster
    const stone = (dx, dz, sx, sy, sz, rotY, h) => {
      const x = C.x + dx, z = C.z + dz, q = new THREE.Quaternion().setFromAxisAngle(_up, rotY * D);
      const rk = { x, y: sand(x, z) + h, z, r: Math.max(sx, sz), ry: sy, q, sc: [sx, sy, sz] };
      cl.rocks.push(rk); rocks.push(rk); cl.top = Math.max(cl.top, rk.y + sy);
      add('rockA', x, rk.y, z, q, sx, sy, sz, col('rockA'), 0.08); return rk;
    };
    const seat = (rk, az, el) => {   // point on the stone's real surface in direction (az from +x toward +z, el up), and its normal
      const a = az * D, e = el * D, dir = new THREE.Vector3(Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a));
      const u = dir.clone().applyQuaternion(rk.q.clone().invert()); u.set(u.x / rk.sc[0], u.y / rk.sc[1], u.z / rk.sc[2]);
      const t = 0.94 / u.length(), n = new THREE.Vector3(u.x / rk.sc[0], u.y / rk.sc[1], u.z / rk.sc[2]).applyQuaternion(rk.q).normalize();
      return { x: rk.x + dir.x * t, y: rk.y + dir.y * t, z: rk.z + dir.z * t, n };
    };
    const onSand = (dx, dz) => { const x = C.x + dx, z = C.z + dz; return { x, y: sand(x, z), z, n: new THREE.Vector3(0, 1, 0) }; };
    // one colony: leans with the surface by at most maxTilt, turned by yaw, sunk 6 % of its height (the cut base hidden)
    const colony = (kind, spec, p, s, yaw, maxTilt) => {
      _n.copy(p.n); const tilt = Math.min(Math.acos(Math.min(1, _n.y)), maxTilt * D); _p.set(_n.z, 0, -_n.x);
      if (_p.lengthSq() > 1e-8) _q.setFromAxisAngle(_p.normalize(), tilt); else _q.identity();
      _q.multiply(_q2.setFromAxisAngle(_up, yaw * D)); _n.set(0, 1, 0).applyQuaternion(_q);
      const scan = !!SCAN[kind], type = scan ? kind + spec + (h2(p.x * 5.1, p.z * 11.9) < 0.5 ? 'x' : '') : kind + spec;
      add(type, p.x - _n.x * s * 0.06, p.y - _n.y * s * 0.06, p.z - _n.z * s * 0.06, _q, s, s, s, scan ? '#ffffff' : col(kind), scan ? 0 : 0.12);
      cands[cands.length - 1].tag = kind + '@' + s;   // OUTCROP_LOG: what pass 2 did with it
    };
    // The rock is only the old framework: small, and nearly hidden under the living colonies (round 1 showed big bare boulders
    // with corals sprinkled on: the rock must never be the subject). One core, a crown on it, and a ring of six terrace stones
    // at 1.7 m, each holding ONE colony about as wide as itself, so neighbours sit edge to edge with a small gap.
    const P = (az, d) => [Math.cos(az * D) * d, Math.sin(az * D) * d];
    const core = stone(0, 0, 1.5, 0.9, 1.35, 20, 0.35);
    const crown = stone(0.15, 0.1, 0.7, 0.4, 0.6, -30, core.y + core.ry * 0.85 - sand(C.x + 0.15, C.z + 0.1));   // sits on the core's top
    const ring = (az, d, r, top, rot) => { const [dx, dz] = P(az, d), sy = r * 0.5; return stone(dx, dz, r * 1.3, sy, r * 1.1, rot, top - sy); };   // wide and flat: the ring merges into one mound (round 2: separate balls read as flowerpots)   // top = stone top above sand
    const small = (az, d, r) => { const [dx, dz] = P(az, d); return stone(dx, dz, r, r * 0.7, r, az * 1.7, 0); };
    // CREST: one anchor elkhorn, the largest colony, long branch axis turned along the surge (elk1's axis is 4.3 deg off +z,
    // measured from models/grown/elk1.bin; A. palmata branches line up with wave direction, Shinn 1963). Upright (6 deg).
    colony('elk', 1, seat(crown, 0, 90), 1.6, 90 - 4.3, 6);
    // UPPER RING (terraces, 0.8-1.1 m up). Seaward (+x): a table, plate kept level (tables grow flat toward the light).
    colony('tablec', 0, seat(ring(0, 1.9, 0.75, 1.0, 40), 0, 90), 0.9, 30, 0);
    // exposed upper spots either side of it: white bush (Pocillopora), single colonies, two ages
    colony('wbush', 0, seat(ring(60, 1.9, 0.7, 0.95, 80), 60, 90), 0.75, 40, 15);
    colony('wbush', 1, seat(ring(300, 1.7, 0.6, 0.85, 10), 300, 90), 0.6, 160, 15);
    // LEE (calm, -x): a staghorn thicket, one clone spreading by broken branches (Tunnicliffe 1981): interlocking (CLUMP),
    // the biggest pieces on the rock, younger pieces spilling down onto the sand downstream
    colony('staghorn', 0, seat(ring(120, 1.9, 0.7, 0.9, 130), 120, 90), 0.9, 70, 10);
    colony('staghorn', 0, seat(ring(180, 1.7, 0.75, 1.1, 200), 180, 90), 1.0, 0, 10);
    colony('staghorn', 0, seat(ring(240, 1.7, 0.7, 0.8, 260), 240, 90), 0.85, 140, 10);
    for (const [az, d, s, yw] of [[165, 3.0, 0.7, 200], [200, 3.2, 0.55, 310], [140, 3.3, 0.45, 25], [215, 3.9, 0.35, 100]]) { const [dx, dz] = P(az, d); colony('staghorn', 0, onSand(dx, dz), s, yw, 0); }
    // FOOT OF THE OUTCROP: massive domes (sediment-tolerant), single and spaced, on the sand at the base
    { const [dx, dz] = P(255, 2.75); colony('lbrain', 0, onSand(dx, dz), 0.9, 120, 0); }
    { const [dx, dz] = P(120, 2.8); colony('favia', 0, onSand(dx, dz), 0.5, 210, 0); }
    { const [dx, dz] = P(295, 2.75); colony('favia', 0, onSand(dx, dz), 0.42, 30, 0); }
    { const [dx, dz] = P(55, 2.9); colony('maze', 0, onSand(dx, dz), 0.34, 0, 0); }
    // SEAWARD EDGES: sea fans on their own low stones, every one broadside to the current (face along x, Wainwright & Dillon
    // 1969), within +-8 deg of each other
    colony('fan', '', seat(small(20, 2.9, 0.28), 20, 80), 1.25, 90, 10);
    colony('fan', '', seat(small(335, 2.9, 0.25), 335, 80), 1.0, 97, 10);
    colony('fan', '', seat(small(92, 2.85, 0.22), 92, 80), 0.8, 84, 10);
    // RUBBLE at the foot, more on the lee (broken branches carried downstream); bare sand beyond (the grazing halo, Randall 1965)
    for (let i = 0; i < 14; i++) {
      const a = (i < 9 ? 120 + rng() * 120 : rng() * 360) * D, d = 3.6 + rng() * 1.0, x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d, r = 0.06 + rng() * 0.1;
      add('rockB', x, sand(x, z) + r * 0.3, z, rq().clone(), r, r * 0.7, r, col('rockB'), 0.08);
    }
    clusters.push(cl);
  }

  // pass 2: one seat per colony (FOOT above). Discs: base [y, y + 0.35 h], crown [y + 0.35 h, y + h].
  const ok = [];
  const cuts = (A, B) => {
    const d = Math.hypot(A.x - B.x, A.z - B.z), a0 = A.y, a1 = A.y + 0.35 * A.h, a2 = A.y + A.h, b0 = B.y, b1 = B.y + 0.35 * B.h, b2 = B.y + B.h;
    const ov = (p0, p1, q0, q1) => p0 < q1 && q0 < p1;
    return (ov(a0, a1, b0, b1) && d < A.rl + B.rl) || (ov(a0, a1, b1, b2) && d < A.rl + B.rh) || (ov(a1, a2, b0, b1) && d < A.rh + B.rl) || (ov(a1, a2, b1, b2) && d < A.rh + B.rh);
  };
  // A colony that would cut another first tries a smaller size (x0.75, x0.55, same seat: a young colony in the gap, as on a
  // real reef; owner wants "a lot of corals"), only then it is left out. No random draw: the stream is unchanged.
  // SEATED ON THE SURFACE (owner 2026-11-18: "we still have elk bases floating in middle of nowhere"; TASTE 53). The centre seat alone left
  // contact rings hanging over the bommie's edge (tools/_seat.mjs, seed 7: 63 of 94 colonies with part of the base > 5 cm in the air, elk
  // and fans up to 1.2 m). Contact patch per kind = widest vertex in the lowest 6 % of the mesh, as a share of rl (tools/footprint.mjs r0 /
  // rl, 2026-11-18). The surface (rock or sand) under 8 points of that ring: the colony sinks until its lowest point touches (+2 cm), at
  // most 25 % of its height (it grows out of the rock); deeper than that = this size does not fit (tries smaller, as for overlaps).
  const R0K = { acup0: 0.6, obrain0: 0.6, gbrain0: 0.99, elk0: 0.857, elk1: 0.843, elk2: 1, elk3: 0.899, elk4: 0.919, elk5: 0.614, fan: 0.983, wbush0: 0.825, wbush1: 0.947, staghorn0: 0.904, tablec0: 0.758, finger0: 0.739, favia0: 0.909, lbrain0: 0.835, maze0: 0.964, cupc0: 0.708, fungia0: 0.987, helmet0: 0.918 };
  if (MASS && !tiles.has(cx + ',' + cz)) tiles.set(cx + ',' + cz, { clusters });   // sandY below reads this tile's (finished) clusters; tileAt stores the full tile when genTile returns
  const seated = (C) => {
    if (!MASS) { C.sink = 0; return true; }
    if (ELK2 && ELK2_PTS && C.kind === 'elk') { C.sink = 0; return rockOver(C)[0] <= 0; }   // elkhorn: its own seat (elkSeatFinal below), never the ring sink (it undid the lift)
    const r = C.rl * (R0K[C.type] ?? R0K[C.kind + '0'] ?? 0.85); let lo = Infinity;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, px = C.x + Math.cos(a) * r, pz = C.z + Math.sin(a) * r; lo = Math.min(lo, Math.max(sandY(px, pz), bommieTop(px, pz))); }
    C.sink = Math.max(0, C.y - lo - 0.02); return C.sink <= 0.25 * C.h && rockOver(C)[0] <= 0;
  };
  const surf = (x, z) => Math.max(sandY(x, z), bommieTop(x, z));
  // NO ROCK OVER A BASE (owner 2026-11-18, screenshot: an elkhorn standing on the sand under the bommie's overhang, trunk under the rock,
  // branches through it; "obv needs a fix"). The seat test only looked DOWN at the surface under the ring. tools/rockover.mjs, seed 7:
  // 77 of 108 kept colonies had rock rising over their base disc (0.5 rl) by more than 35 % of their height; the check is rock over the colony's CENTRE (base-disc versions dropped 108 -> 58-69 colonies: they also caught colonies on the rock's own bumpy top) = pressed into a cliff or
  // under an overhang. Now: a colony whose own centre is not on the rock and has rock over its base first slides OUT, away from the
  // rock (12 cm steps, up to ~1 m), re-seated on the surface there; a seat with rock over the base no longer passes. Applies on the rock too
  // (the screenshot's elk had its centre on a low lip of rock with a 50 deg wall inside its base).
  function rockOver(C) {   // > 0: rock stands over the colony's own centre by more than 35 % of its height (an overhang over the trunk)
    if (!MASS || C.wall) return [0, 0];
    const over = bommieTop(C.x, C.z) - C.y - 0.35 * C.h; if (!(over > 0)) return [0, 0];
    const r = Math.max(0.15, C.rl * 0.5); let m = -Infinity, ma = 0;   // which way the rock is: slide the other way
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, v = bommieTop(C.x + Math.cos(a) * r, C.z + Math.sin(a) * r); if (v > m) { m = v; ma = a; } }
    return [over, ma];
  }
  const unRock = (C) => {
    for (let st = 0; st < 9; st++) {
      const [over, a] = rockOver(C); if (over <= 0) return;
      const d0 = Math.max(-0.25 * C.h, Math.min(0, C.y - sandY(C.x, C.z))), nx = C.x - Math.cos(a) * 0.12, nz = C.z - Math.sin(a) * 0.12, ny = surf(nx, nz) + d0;
      C.m[12] += nx - C.x; C.m[14] += nz - C.z; C.m[13] += ny - C.y; C.x = nx; C.z = nz; C.y = ny;
    }
  };
  // a colony hanging over an edge slides UPHILL onto the rock (away from the lowest point of its ring), 15 cm at a time, up to 60 cm,
  // and is re-seated there (same depth below the surface as at its first seat) before it is tried smaller or left out
  const slide = (C, step) => {
    if (!MASS || step === 0) return;
    const r = C.rl * (R0K[C.type] ?? R0K[C.kind + '0'] ?? 0.85); let lo = Infinity, la = 0;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, v = surf(C.x + Math.cos(a) * r, C.z + Math.sin(a) * r); if (v < lo) { lo = v; la = a; } }
    const d0 = C.y - surf(C.x, C.z), nx = C.x - Math.cos(la) * 0.15, nz = C.z - Math.sin(la) * 0.15, ny = surf(nx, nz) + d0;
    C.m[12] += nx - C.x; C.m[14] += nz - C.z; C.m[13] += ny - C.y; C.x = nx; C.z = nz; C.y = ny;
  };
  // ELKHORN FINAL SEAT (owner 2026-11-24: "three separate branches coming out of the rock ... get it right already"). WHY EVERY EARLIER FIX
  // FAILED: this pass sank every colony until the lowest point of its contact ring touched the surface (C.sink above), which undid any lift the
  // elkhorn's own seat gave it, and slides / smaller sizes moved it off the spot that seat was worked out for. Now, at its FINAL place, turn and
  // size: trunk foot 8 % into the surface, then lifted until every surface point above the fork (ELK_FORK) clears rock and sand by 1.5 % of its
  // height. The foot (elkFoot, ELK_FOOT of its height) keeps the trunk in the rock under any lift up to its length.
  const _eq = new THREE.Quaternion(), _em = new THREE.Matrix4(), _ev = new THREE.Vector3();
  function elkSeatFinal(C) {
    const v = +(C.type.match(/[0-9]+/) || [0])[0], pts = ELK2_PTS[v]; if (!pts) return;
    _em.fromArray(C.m); let sc = Math.hypot(C.m[0], C.m[1], C.m[2]); _eq.setFromRotationMatrix(_em.extractRotation(_em));
    // NOT DOMINANT (owner, same message: "when you do the elk will probably be way too big and dominant so figure that out too"): the ring sink
    // used to fail big elkhorns, which then shrank x0.62; seated by their own shape they kept full size (scale 1.39 = 2 m across). Capped at
    // ELK_MAX (0.7: ~1 m across, 0.7 m tall, about a third of the rock's height), after the overlap tests, so smaller only frees space.
    if (sc > ELK_MAX) { const r = ELK_MAX / sc; for (let i = 0; i < 11; i++) if (i % 4 !== 3) C.m[i] *= r; C.h *= r; C.rl *= r; C.rh *= r; sc = ELK_MAX; }
    const y0 = surf(C.x, C.z) - sc * 0.08; let need = 0;
    for (const p of pts) { if (p[1] < ELK_FORK) continue; _ev.set(p[0], p[1], p[2]).multiplyScalar(sc).applyQuaternion(_eq); const t = surf(C.x + _ev.x, C.z + _ev.z) + sc * 0.015, y = y0 + _ev.y; if (t > y) need = Math.max(need, t - y); }
    const lift = Math.min(need, sc * Math.max(0, 0.08 + ELK_FOOT - 0.04)); C.y = y0 + lift; C.m[13] = C.y;
    OVERLAP.elkFinal = (OVERLAP.elkFinal || []).concat([[v, +sc.toFixed(2), +(lift / sc).toFixed(3), +(need / sc).toFixed(3)]]);
  }
  const DROPS = [];   // why a candidate was left out (roomcount): 'cut' = overlaps a kept colony at every size, 'seat' = its base ring hangs off an edge at every size
  const HERO_FIRST = new Set(['cupc', 'elk', 'fan']);   // round 5: fan 2 of 94 and elk 1 of 140 kept (bushes / tables made earlier took every seat), so nothing rose into the blue   // BEAUTY.md round 4: rare showpieces claim their seat first (the cup lost 8 of 8 seats to bushes and tables made before it)
  // BEAUTY round 19 (owner: "what happened to the corals we built already?" -> "Yes"): tables (hyac0) 14 of 14 and lobed brains (lobo0R)
  // 22 of 22 were dropped as 'cut' (bushes seated earlier filled their space). Their first HERO_N candidates now claim seats right after
  // the heroes; the rest keep the normal order (round 5: "overload of the tables", so only a few go first). ?heron=tables,brains
  const HERO_N = MASS ? (SQ.get('heron') || '5,6').split(',').map(Number) : [0, 0];
  // ROUND 28 (new base rock): the video's crown is white bush + elkhorn (fans to the sides); here fans seated first took every crest seat
  // (0 of 290 white bushes kept). The highest WB_FIRST white-bush candidates on the rock now seat right after the elkhorns, before fans.
  const WB_FIRST = MASS && BASE ? +(SQ.get('wbfirst') || 8) : 0, wbEarly = WB_FIRST ? cands.filter((c) => c.kind === 'wbush' && !c.wall && c.y > sandY(c.x, c.z) + 0.15).sort((a, b) => b.y - a.y).slice(0, WB_FIRST) : [], wbS = new Set(wbEarly);
  const early = MASS ? [...cands.filter((c) => c.kind === 'tablec' && !c.wall).slice(0, HERO_N[0]), ...cands.filter((c) => c.kind === 'lbrain' && !c.wall).slice(0, HERO_N[1])] : [], earlyS = new Set([...early, ...wbEarly]);
  const SLOT_DONE = new Map();   // ARRANGE rule 16: a composed slot keeps the first of its alternates that seats
  for (const C of (COMPOSE && cands.some((c) => c.slot >= 0)) ? cands : cands.filter((c) => c.kind === 'elk' && !c.wall).concat(wbEarly, ['fan', 'cupc'].flatMap((k) => cands.filter((c) => c.kind === k && !c.wall)), early, cands.filter((c) => (!HERO_FIRST.has(c.kind) || c.wall) && !earlyS.has(c)))) {   // heroes in rank order: cup (small), elk, fan (composed room: the composer's own order)
    const CMP = COMPOSE && C.slot >= 0;
    if (CMP && SLOT_DONE.has(C.slot) && SLOT_DONE.get(C.slot) !== C.alt) continue;   // another alternate of this slot already stands
    if (C.pairMain && !ok.includes(C.pairMain.C)) { const [hx, hy, hz] = C.pairMain.home; C.m[12] += hx - C.x; C.m[13] += hy - C.y; C.m[14] += hz - C.z; C.x = hx; C.y = hy; C.z = hz; C.pairMain = null; }   // fan partner without its main: on the main's spot (fanclear 2026-11-25)
    const blocked = () => ok.some((O) => !(CLUMP.has(C.kind) && C.kind === O.kind && !(MASS && (C.kind === 'wbush' || C.kind === 'staghorn'))) && cuts(C, O));   // room: bushes never grow into each other (owner 2026-11-17: "pink and white bushes merged into each other"; bush0 white and bush1 pink are one kind, so CLUMP let them interpenetrate)
    let k = 1;
    // wall colonies (ARRANGE rule 9) fall back to recruit size: the gaps fill instead of showing rock between even discs
    if (MASS) unRock(C);
    // LENS RULE (2026-11-22, rock x0.65): the orbit camera rides ~3.3 m outside the main rock's edge; a tall colony on an outer rock or the
    // skirt stood right in front of it (an elkhorn trunk filling a third of the frame). Tall colonies go where the lens is far: height must
    // stay under half the gap to the camera ring on that bearing. ?lens=1 = on (default off, see ROCK_K).
    // BRAINS SPREAD (2026-11-22, owner twice: "what happened to the new brain coral I approved"): all six seated in ONE clump on one side,
    // so the orbit's views never showed one. The video's brain is a lone hero; here no two within BRAIN_GAP m, so every side gets one.
    if (MASS && !CMP && C.kind === 'lbrain' && ok.some((O) => O.kind === 'lbrain' && Math.hypot(O.x - C.x, O.z - C.z) < BRAIN_GAP)) { DROPS.push([C.kind, 'spread', +C.y.toFixed(2), 0, +C.h.toFixed(2)]); OVERLAP.dropped++; continue; }
    // ROUND 28: (a) THE CAVE MOUTH STAYS CLEAR (a table coral stood right in front of it): nothing within CAVE_CLEAR m of a point just in
    // front of the mouth (mouth centre = 0.655 of the rock's length from its left end, front face; ref/pics/base/cut/mouth.png box).
    // (b) BIG BRAINS HUG THE ROCK: a sand brain more than BRAIN_FOOT m out from the rock's foot stood by the camera ring and filled a third
    // of the side views; the video's brain sits against the reef.
    const CAVE_PT = MASS && BASE ? cavePt() : null;
    if (C.kind !== 'seastar' /* 4 cm flat: blocks neither the carpet nor the cave */ && carpetClear(C)) { DROPS.push([C.kind, 'carpet', +C.y.toFixed(2), 0, +C.h.toFixed(2)]); OVERLAP.dropped++; continue; }
    if (CAVE_PT && C.kind !== 'seastar' && caveBlock(C.x, C.z, C.rl))   /* any height: a table picked on a ledge slid down to the sand in front of the mouth after a height test; the point is 0.5 m out, so the rock top behind the brow stays open */ { DROPS.push([C.kind, 'cave', +C.y.toFixed(2), 0, +C.h.toFixed(2)]); OVERLAP.dropped++; continue; }
    if (MASS && BASE && !CMP && C.kind === 'lbrain' && C.y < sandY(C.x, C.z) + 0.1) { const T = bomPlace(), bx = C.x - T.x, bz = C.z - T.z; if (Math.hypot(bx, bz) - footAt(Math.atan2(bx, bz)) > BRAIN_FOOT) { DROPS.push([C.kind, 'foot', +C.y.toFixed(2), 0, +C.h.toFixed(2)]); OVERLAP.dropped++; continue; } }
    // SAME KIND APART, at the seat (owner 2026-11-22: "Too many repeats of corals and too close together, when duplicating should be farther
    // apart"): a colony of the same specimen (pink bush next to pink bush) must stand SEAT_GAP x (both radii) + 15 cm from a kept one; the
    // space goes to the next candidate of another kind. (Spacing the spots instead, ?samegap=, left far fewer colonies: most spots are cut anyway.)
    if (MASS && SEAT_GAP > 0 && !CMP && !C.wall && C.kind !== 'fan') { const ty = C.type.replace(/x$/, ''); if (ok.some((O) => O.type.replace(/x$/, '') === ty && Math.hypot(O.x - C.x, O.z - C.z) < (C.rl + O.rl) * SEAT_GAP + 0.15)) { DROPS.push([C.kind, 'same', +C.y.toFixed(2), 0, +C.h.toFixed(2)]); OVERLAP.dropped++; continue; } }
    if (MASS && LENS && !AUTHORED) { const T = bomPlace(), bx = C.x - T.x, bz = C.z - T.z, gap = footAt(Math.atan2(bx, bz)) + LENS_GAP - Math.hypot(bx, bz);
      if (C.h > LENS_H && C.h > gap * 0.5) { DROPS.push([C.kind, 'lens', +C.y.toFixed(2), 0, +C.h.toFixed(2)]); OVERLAP.dropped++; continue; } }
    const home = MASS ? [C.x, C.y, C.z, C.m[12], C.m[13], C.m[14]] : null; let fit = false;
    for (const f of C.wall ? [1, 0.75, 0.55, 0.38, 0.26] : MASS ? [1, 0.8, 0.62, 0.48, 0.38] : [1, 0.75, 0.55]) {
      const r = f / k; C.h *= r; C.rl *= r; C.rh *= r; k = f;
      if (home) { [C.x, C.y, C.z, C.m[12], C.m[13], C.m[14]] = home; }
      for (let st = 0; st <= (MASS ? 4 : 0); st++) { slide(C, st); if (!blocked() && seated(C)) { fit = true; break; } }
      if (!fit && earlyS.has(C) && !(CMP && DRIFT)) for (let tries = 0; tries < 8 && !fit; tries++) {   // round 19: a table / brain generated inside a kept colony's footprint (the elkhorns' base discs are 0.8-1.6 m) moves to just outside it, same depth below the surface, and is re-seated (TASTE 63)
        const O = ok.find((Q) => cuts(C, Q)); if (!O) break;
        let ux = C.x - O.x, uz = C.z - O.z, ul = Math.hypot(ux, uz); if (ul < 0.05) { const a = (C.m[0] * 7.1 + tries) % 6.2832; ux = Math.cos(a); uz = Math.sin(a); ul = 1; }
        if (tries > 1) { const a = Math.atan2(uz, ux) + (tries % 2 ? 1 : -1) * 0.8 * (tries >> 1); ux = Math.cos(a); uz = Math.sin(a); ul = 1; }   // then round the colony, alternating sides
        const R = (C.y < O.y + 0.35 * O.h ? O.rl : O.rh) + C.rl + 0.05, d0 = C.y - surf(C.x, C.z), nx = O.x + ux / ul * R, nz = O.z + uz / ul * R, ny = surf(nx, nz) + d0;
        { const T = bomPlace(), bx = nx - T.x, bz = nz - T.z; if (!(bommieTop(nx, nz) > sandY(nx, nz)) && Math.hypot(bx, bz) > footAt(Math.atan2(bx, bz)) + 1.6) continue; }   // stays on the rock or in the foot band (TASTE 49: nothing out on open sand; b41 first try left brains alone on the sand)
        C.m[12] += nx - C.x; C.m[14] += nz - C.z; C.m[13] += ny - C.y; C.x = nx; C.z = nz; C.y = ny;
        if (!blocked() && seated(C)) fit = true;
      }
      if (fit) break;
    }   // room: more young sizes, so gaps fill with small colonies instead of overlap (2026-11-17)
    if (blocked() || !seated(C)) { if (MASS) DROPS.push([C.kind, blocked() ? 'cut' + ((O) => O ? ':' + O.kind + (O === C ? '' : '@' + Math.hypot(O.x - C.x, O.z - C.z).toFixed(2)) : '')(ok.find((O) => cuts(C, O))) : 'seat', +C.y.toFixed(2), +(C.sink || 0).toFixed(2), +C.h.toFixed(2)]); OVERLAP.dropped++; if (C.tag) OUTCROP_LOG.push(C.tag + ' DROPPED'); continue; }
    if (C.tag) OUTCROP_LOG.push(C.tag + (k < 1 ? ' shrunk x' + k : ' ok'));
    if (k < 1) { for (let i = 0; i < 11; i++) if (i % 4 !== 3) C.m[i] *= k; OVERLAP.shrunk++; }
    if (C.sink > 0) { C.y -= C.sink; C.m[13] -= C.sink; }
    if (ELK2 && ELK2_PTS && C.kind === 'elk') elkSeatFinal(C);
    if (carpetClear(C, k)) { DROPS.push([C.kind, 'carpet', +C.y.toFixed(2), 0, +C.h.toFixed(2)]); OVERLAP.dropped++; continue; }
    { const CP = MASS && BASE ? cavePt() : null; if (CP && C.kind !== 'seastar' && caveBlock(C.x, C.z, C.rl * k)) { DROPS.push([C.kind, 'cave', +C.y.toFixed(2), 0, +C.h.toFixed(2)]); OVERLAP.dropped++; continue; } }   // round 28: again at the FINAL spot (the seat pass slides colonies round each other: the table moved 0.8 m into the clear zone)
    OVERLAP.kept++; if (!COVER.has(C.kind)) ok.push(C); if (CMP) SLOT_DONE.set(C.slot, C.alt);
    const a = acc[C.type] || (acc[C.type] = { m: [], c: [] }); for (let i = 0; i < 16; i++) a.m.push(C.m[i]); a.c.push(...C.c);
  }
  if (MASS && cx === 0 && cz === 0 && typeof window !== 'undefined') window.MASS_DBG = { comp: COMP_LOG, cave: BASE ? cavePt() : null, rockT: bomPlace(), drops: DROPS, ok: ok.map((C) => [C.x, C.z, C.rl, C.rh, C.h, C.kind, C.y, bommieTop(C.x, C.z), !!C.wall]), cands: cands.map((C) => [C.x, C.z, C.kind]) };   // tools/masscheck.mjs: coverage by ring
  if (MASS && cx === 0 && cz === 0 && typeof window !== 'undefined' && new URLSearchParams(location.search).get('rest') === '0') setTimeout(() => bakeDarkness(ok), 0);   // PHONE LOAD (2026-11-24, owner: '1 1/2 minutes to load on phone'): baked ONCE, by src/rest.js after it re-seats the corals (this first bake was thrown away: ~0.9 s PC, several s phone); only here when the rest step is off   // after tileAt has stored this tile (sandY reads it)
  const inst = {};
  for (const t in acc) inst[t] = { m: new Float32Array(acc[t].m), c: new Float32Array(acc[t].c), n: acc[t].c.length / 3 };
  return { cx, cz, clusters, rocks, kept: ok, inst, box: new THREE.Box3(new THREE.Vector3(cx * CS - 2, -6, cz * CS - 2), new THREE.Vector3(cx * CS + CS + 2, 9, cz * CS + CS + 2)) };
}
// REEF DARKNESS (PRETTY.md move 2, owner 2026-11-17 "radically improve ... prettiness rival the video"). The video's beauty is
// mostly its value structure: bright crowns against near-black crevices and dark rock (framecheck: dark share 0.10, ours 0.015).
// At boot, after the seat pass, every 0.25 m cell of the room gets the share of open water it sees: 13 rays over the upper
// hemisphere, 2.7 m long, through an occupancy grid of the sand, the bommie and each kept colony (its two measured FOOT discs;
// branching kinds let light through). Every material multiplies its light by it (water.js reefDark). Grown from the layout of
// this boot, never painted. ?dark=<strength>,<power> (0 = off).
const POROUS = { wbush: 0.45, staghorn: 0.5, elk: 0.55, fan: 0.25, whips: 0.2, finger: 0.6, tubes: 0.5, bush: 0.45, stag: 0.5, anemone: 0.6 };
// (2026-11-24: baked again after src/rest.js re-seats the corals; the first bake had their OLD places, so a lifted or moved colony sat in shade
// baked from where it used to be; phones shade from this field alone)
let DARK_LAST = null;
// ONE SHADE FROM THE REAL SHAPE (2026-12-27, owner on Reef Room 2: 'something very wrong with the shading and lighting'). Three faults stacked up: the field filled the MAIN rock from the sand to its top (water under
// its ledges = rock) and then forced all of that to near black; the rock's own traced shade was multiplied by it again (a flat black-green stain round the arch); and the arch floor took its light from a box 0.92 m deep
// (pitch black sand, then a hard edge to bright sand). Version 2 now: main rock traced like the others, no forced black, cells inside rock take their open neighbours' light, no box. ?shade2=0 = old.
const SHADE2 = V2 && SQ.get('shade2') !== '0', SHADE_V = SHADE2 ? 2 : 0;
// FIELD SELF-TEST (2026-11-24, owner's iPhone: rock and corals near black while every PC / Chromium / desktop WebKit test was fine = the GPU
// read the shade field as 0). After the bake the GPU reads the field at the most open and the most enclosed cells; if it does not give
// back what was written (open read < 0.5 or no difference), the field is switched off (no shade rather than a black reef).
export function checkDarkField(renderer) {
  const L = DARK_LAST; if (!L || !U.uDark.value) return null;
  let hi = 0, lo = 0; for (let k = 0; k < L.out.length; k += 4) { if (L.out[k] > L.out[hi]) hi = k; if (L.out[k] < L.out[lo]) lo = k; }
  const at = (k) => { const c = k / 4, i = c % L.NX, j = Math.floor(c / L.NX) % L.NY, kk = Math.floor(c / (L.NX * L.NY)); return new THREE.Vector3((i + 0.5) / L.NX, (j + 0.5) / L.NY, (kk + 0.5) / L.NZ); };
  const rt = new THREE.WebGLRenderTarget(2, 1), mat = new THREE.ShaderMaterial({ uniforms: { uDark: U.uDark, uA: { value: at(hi) }, uB: { value: at(lo) } },
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'precision highp sampler3D; uniform sampler3D uDark; uniform vec3 uA; uniform vec3 uB; void main(){ vec3 q = gl_FragCoord.x < 1.0 ? uA : uB; gl_FragColor = vec4(texture(uDark, q).rg, 0.0, 1.0); }' });
  const sc = new THREE.Scene(), cam = new THREE.Camera(); sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  const px = new Uint8Array(8), prev = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, 2, 1, px); renderer.setRenderTarget(prev);
  rt.dispose(); mat.dispose();
  const want = [L.out[hi], L.out[lo]], got = [px[0], px[4]], ok = got[0] > 128 && Math.abs(got[0] - want[0]) < 40 && Math.abs(got[1] - want[1]) < 40;
  if (!ok) { U.uDarkK.value.x = 0; U.uSunK.value = 0; }
  return (window.DARK_CHECK = { ok, want, got });
}
const OCC_MESH = new Map(), _occRc = new THREE.Raycaster(), _occO = new THREE.Vector3(), _occD = new THREE.Vector3(0, -1, 0);
// CONTACT SHADE (v249, owner 2026-12-23: 'removing the sticker look is good'): the shade field above has 0.25 m cells, so a coral met the rock without any shade at its foot and read as
// stuck on. Here every rock point within a hand's width of a piece's foot gets its own shade, worked out once after loading and kept in the rock's points: no cost a frame, phones too.
const ROCK_M = [], CT_K = +(SQ.get('contact') ?? 1);
export function contactShade(extra = []) {   // extra: [x, y foot, z, radius]
  const t = tileAt(0, 0), L = (t && t.kept || []).filter((C) => C.kind !== 'seastar').map((C) => [C.x, C.y, C.z, C.rl]).concat(extra), v = new THREE.Vector3(); let hit = 0; if (!ROCKSKIN || !CT_K) return 0;
  for (const m of ROCK_M) { const A = m.geometry.attributes.aCav, P = m.geometry.attributes.position; if (!A || m.geometry.userData.ct) continue; m.updateMatrixWorld();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); let o = 1;
      for (const [x, y, z, r] of L) { const w = 0.07 + 0.3 * r, dx = v.x - x, dz = v.z - z, dy = v.y - y; if (Math.abs(dx) > r + w || Math.abs(dz) > r + w || dy > 0.12 + w || dy < -0.2 - w) continue;
        const d = Math.max(0, Math.hypot(dx, dz) - r * 0.85), e = Math.hypot(d, Math.max(0, dy - 0.08, -0.15 - dy)) / w; if (e < 1) o *= 1 - (1 - e) * (1 - e) * 0.9; }
      if (o < 1) hit++; A.setY(i, (1 - o) * CT_K); }
    A.needsUpdate = true; }
  return hit;
}
export function rebakeDarkness() { const t = tileAt(0, 0); if (t && t.kept) bakeDarkness(t.kept); }
function bakeDarkness(ok) {
  const FP = ANS.on ? print([PHONE ? 1 : 0, SHADE_V, ...ok.flatMap((C) => [C.x, C.y, C.z, C.h, C.rl, C.rh, POROUS[C.kind] ?? 1])]) : 0, SAVED = ANS.d && ANS.d.darkFp === FP ? ANS.d.dark : null; if (ANS.d && !SAVED) log('dark: no match');   // src/answers.js
  const t0 = performance.now(), T = bomPlace(), NX = 72, NY = 28, NZ = 72, half = REEF_R + 1.5;
  const x0 = ROOM_C[0] - half, z0 = ROOM_C[1] - half, dx = 2 * half / NX, dz = 2 * half / NZ;
  const y0 = (T ? T.y : baseY(ROOM_C[0], ROOM_C[1])) - 0.8, y1 = (T ? T.y + BOM.bbox[1][1] * T.K * T.S : y0 + 4) + 2.2, dy = (y1 - y0) / NY;
  const D = new Float32Array(NX * NY * NZ), id = (i, j, k) => i + j * NX + k * NX * NY;
  let out; if (!SAVED) {
  const OCC_R0 = EXTRA.length && SQ.get('darkall') !== '1' ? rockList()[0] : null, OCC_X = OCC_R0 ? rockList().slice(SHADE2 && OCC_MESH.has(OCC_R0.name || BOM_NAME) ? 0 : 1).map((r) => ({ ...r, mesh: OCC_MESH.get(r.name || BOM_NAME) })) : [];
  for (const r of OCC_X) if (r.mesh) r.mesh.updateMatrixWorld(true);
  for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) {
    const x = x0 + (i + 0.5) * dx, z = z0 + (k + 0.5) * dz;
    if (OCC_R0) {   // REAL SOLID FOR THE OTHER ROCKS (2026-12-01, tower 'ugly shadow'): the main rock fills up to its top as before; a rock with a
      // loaded mesh (the tower) fills only between its surfaces on a vertical ray (enter = face up, leave = face down), so the open water under
      // its crown and shelves is not counted as rock (it was: its whole trunk side read as a crevice). ?darkall=1 = old.
      const top = SHADE2 && OCC_X.length === rockList().length ? sandY(x, z) : Math.max(sandY(x, z), topOf(OCC_R0.T, OCC_R0.B, x, z)); for (let j = 0; j < NY && y0 + (j + 0.5) * dy < top; j++) D[id(i, j, k)] = 1;
      for (const r of OCC_X) { const t1 = topOf(r.T, r.B, x, z); if (t1 === -Infinity) continue;
        if (!r.mesh) { for (let j = 0; j < NY && y0 + (j + 0.5) * dy < t1; j++) D[id(i, j, k)] = 1; continue; }
        _occRc.set(_occO.set(x, t1 + 0.5, z), _occD); _occRc.far = t1 + 0.5 - y0; const S0 = r.mesh.material.side; r.mesh.material.side = THREE.DoubleSide;
        const H = _occRc.intersectObject(r.mesh, false); r.mesh.material.side = S0; let yin = null;
        for (const h of H) { const up = h.face.normal.clone().transformDirection(r.mesh.matrixWorld).y > 0;
          if (up && yin === null) yin = h.point.y; else if (!up && yin !== null) { const ya = h.point.y; for (let j = Math.max(0, Math.floor((ya - y0) / dy)); j < NY && y0 + (j + 0.5) * dy < yin; j++) if (y0 + (j + 0.5) * dy >= ya) D[id(i, j, k)] = 1; yin = null; } }
        if (yin !== null) for (let j = 0; j < NY && y0 + (j + 0.5) * dy < yin; j++) D[id(i, j, k)] = 1; }
      continue; }
    const top = Math.max(sandY(x, z), bommieTop(x, z));
    for (let j = 0; j < NY && y0 + (j + 0.5) * dy < top; j++) D[id(i, j, k)] = 1;
  }
  for (const C of ok) {
    const p = POROUS[C.kind] ?? 1, r = Math.max(C.rl, C.rh), y2 = C.y + 0.35 * C.h;
    const i0 = Math.max(0, Math.floor((C.x - r - x0) / dx)), i1 = Math.min(NX - 1, Math.floor((C.x + r - x0) / dx));
    const k0 = Math.max(0, Math.floor((C.z - r - z0) / dz)), k1 = Math.min(NZ - 1, Math.floor((C.z + r - z0) / dz));
    const j0 = Math.max(0, Math.floor((C.y - y0) / dy)), j1 = Math.min(NY - 1, Math.floor((C.y + C.h - y0) / dy));
    for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) {
      const d = Math.hypot(x0 + (i + 0.5) * dx - C.x, z0 + (k + 0.5) * dz - C.z);
      for (let j = j0; j <= j1; j++) { const y = y0 + (j + 0.5) * dy, rr = y < y2 ? C.rl : C.rh; if (d < rr) { const n = id(i, j, k); if (D[n] < p) D[n] = p; } }
    }
  }
  out = new Uint8Array(NX * NY * NZ * 4);
  const dirs = [[0, 1, 0, 2]];   // [x, y, z, weight]: straight up counts double (light from above, as in the tank)
  for (const [el, n] of [[55, 6], [25, 6]]) for (let a = 0; a < n; a++) { const e = el * Math.PI / 180, b = (a + (el === 25 ? 0.5 : 0)) * 2 * Math.PI / n; dirs.push([Math.cos(e) * Math.cos(b), Math.sin(e), Math.cos(e) * Math.sin(b), 1]); }
  const W = dirs.reduce((s, d) => s + d[3], 0), STEP = 0.3, N = 9;
  for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const px = x0 + (i + 0.5) * dx, py = y0 + (j + 0.5) * dy, pz = z0 + (k + 0.5) * dz; let o = 0;
    for (const [ux, uy, uz, w] of dirs) {
      let tr = 1;
      for (let s = 1; s <= N && tr > 0.02; s++) {
        const a = Math.floor((px + ux * s * STEP - x0) / dx), b = Math.floor((py + uy * s * STEP - y0) / dy), c = Math.floor((pz + uz * s * STEP - z0) / dz);
        if (a < 0 || b < 0 || c < 0 || a >= NX || b >= NY || c >= NZ) break;
        tr *= 1 - 0.85 * D[id(a, b, c)];
      }
      o += tr * w;
    }
    out[4 * id(i, j, k)] = Math.round(o / W * 255);
  }
  // ENCLOSED = BLACK (2026-11-23, owner: cave floor "still light and floating"): the cave's floor is sand; its cells got the usual open-water
  // share (~0.1) and the shader's floor (1 - 0.75) kept that sand at a quarter of open sand: bright white sand at 25 % glowed grey-blue under
  // the near-black cave walls and read as water under the rock. Cells with the rock's roof over them (bommieTop more than 0.25 m above, below
  // that roof) are set to 0 here; water.js reefDark takes r ~ 0 below its usual floor (enclosed spaces only).
  // ONLY UNDER THE MAIN ROCK (2026-12-01, owner screenshot of the v161 tower: 'ugly shadow'): the rule read "any rock over the cell" as a roof,
  // so the tower's whole inside and the air under its shelves went to 0, and the shader's sample (0.3 m out along the normal, ~0.17 m cells)
  // blended those zeros into its walls as black jagged blocks. The tower has no cave: columns whose top is another rock are skipped. ?darkall=1 = old.
  const R0 = EXTRA.length && SQ.get('darkall') !== '1' ? rockList()[0] : null;
  if (SHADE2) for (let pass = 0; pass < 3; pass++) { const S = out.slice(); for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const c = id(i, j, k); if (D[c] < 1 || out[4 * c + 3]) continue;   // a wall's own cells: the light of the water beside them, so no black blocks bleed through the surface
    let s = 0, n = 0; for (const o of [1, -1, NX, -NX, NX * NY, -NX * NY]) if (D[c + o] < 1 || S[4 * (c + o) + 3]) { s += S[4 * (c + o)]; n++; } if (n) { out[4 * c] = s / n; out[4 * c + 3] = 255; } } }
  if (T && !SHADE2) for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) {
    const x = x0 + (i + 0.5) * dx, z = z0 + (k + 0.5) * dz, sd = sandY(x, z), rt = bommieTop(x, z); if (!(rt > sd + 0.25)) continue;
    if (R0 && topOf(R0.T, R0.B, x, z) < rt - 0.001) continue;
    for (let j = 0; j < NY; j++) { const y = y0 + (j + 0.5) * dy; if (y > sd - (V2 ? 0.6 : 0.1) && y < rt - 0.25) out[4 * id(i, j, k)] = V2 ? Math.max(26, Math.min(44, out[4 * id(i, j, k)])) : 0; }   /* version 2's arch is open front and back: deep shade, not a black hole */
  }
  // STATIC SUN SHADOW (owner 2026-11-18: "i don't like the shadow ... looks like a cartoon. i don't think it has to move at all. how do
  // we get a static realistic shadow?"). The live shadow map (sharp, re-drawn every frame) is OFF; instead every cell gets the share of
  // the sun it sees through the same occupancy grid: 7 rays toward the sun (main.js sun offset (6, 42, 4)), spread 7 deg round it
  // (sunlight through a moving water surface reaches the reef as a broad, soft-edged beam, not a point), traced up to the top of the
  // box. Baked once per boot from this boot's layout; channel g of the same texture; water.js reefSun dims ONLY the sun's direct
  // light by it (uSunK = the old shadow.intensity 0.6), the sky light keeps channel r.
  const sl = Math.hypot(6, 42, 4), S0 = [6 / sl, 42 / sl, 4 / sl], ex = [S0[1], -S0[0], 0], el = Math.hypot(ex[0], ex[1]); ex[0] /= el; ex[1] /= el;
  const ey = [S0[1] * ex[2] - S0[2] * ex[1], S0[2] * ex[0] - S0[0] * ex[2], S0[0] * ex[1] - S0[1] * ex[0]], sp = Math.tan(7 * Math.PI / 180);
  const sun = [S0]; for (let a = 0; a < 6; a++) { const c = Math.cos(a * Math.PI / 3) * sp, s = Math.sin(a * Math.PI / 3) * sp, v = [S0[0] + ex[0] * c + ey[0] * s, S0[1] + ex[1] * c + ey[1] * s, S0[2] + ex[2] * c + ey[2] * s], L = Math.hypot(...v); sun.push(v.map((x) => x / L)); }
  const SS = 0.2, SN = Math.ceil((y1 - y0) / SS / S0[1]) + 2;
  for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const px = x0 + (i + 0.5) * dx, py = y0 + (j + 0.5) * dy, pz = z0 + (k + 0.5) * dz; let o = 0;
    for (const [ux, uy, uz] of sun) {
      let tr = 1;
      for (let s = 1; s <= SN && tr > 0.02; s++) {
        const a = Math.floor((px + ux * s * SS - x0) / dx), b = Math.floor((py + uy * s * SS - y0) / dy), c = Math.floor((pz + uz * s * SS - z0) / dz);
        if (a < 0 || b < 0 || c < 0 || a >= NX || b >= NY || c >= NZ) break;
        tr *= 1 - 0.8 * D[id(a, b, c)];
      }
      o += tr;
    }
    out[4 * id(i, j, k) + 1] = Math.round(o / sun.length * 255);
  }
  } else { const n = NX * NY * NZ; out = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { out[4 * i] = SAVED[i]; out[4 * i + 1] = SAVED[n + i]; } }
  if (ANS.rec) ANS.rec.dark = { fp: FP, out, n: NX * NY * NZ };
  const tex = new THREE.Data3DTexture(out, NX, NY, NZ); tex.format = THREE.RGBAFormat;   /* RGBA, not RG (2026-11-24, owner's iPhone: rock and corals near black = this field read as 0 on the Apple GPU; RGBA8 is the one 3D format every GPU filters) */ tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  { const M = caveMouth(); if (M && !SHADE2 && SQ.get('cavel') !== '0') { let rf = 0, n = 0; for (const c of M.cells) { rf += c[3]; n++; } U.uCave.value.set(M.x, sandY(M.x, M.z) + 0.38, M.z, +(SQ.get('cavel') || 2.0)); U.uCaveN.value.set(M.nx, M.nz, rf / n, 1.0); if (V2) U.uCaveT.value = +(SQ.get('cavet') || 0.92); } }   // ?cavel=<strength>, 0 = the old black hole
  U.uDark.value = tex; U.uDarkMin.value.set(x0, y0, z0); U.uDarkSize.value.set(2 * half, y1 - y0, 2 * half);
  const q = SQ.get('dark'), [ks, kp] = q ? q.split(',').map(Number) : [0.75, 1.6]; U.uDarkK.value.set(ks, kp ?? 1.6); U.uSunK.value = +(SQ.get('sunshadow') ?? (PHONE ? 0.6 : 0));   // PC: the static shadow MAP does the sun (main.js STATIC_SUN); phones: this coarse field   // 0.75: framecheck dark share 0.10-0.15 vs the video's 0.10 (0.9 gave 0.16-0.18)
  window.DARK_DBG = { ms: Math.round(performance.now() - t0), cells: NX * NY * NZ };
  DARK_LAST = { out, NX, NY, NZ };
}
export function tileAt(cx, cz) {
  const k = cx + ',' + cz; let t = tiles.get(k);
  if (!t) { t = genTile(cx, cz); tiles.set(k, t); if (tiles.size > 400) { const first = tiles.keys().next().value; tiles.delete(first); } }
  return t;
}
// floorY = what things stand on (camera, fish, food): the sand, and in the room the bommie's top as well. sandY = the sand alone
// (the floor mesh), which in the room dips away past ROOM_IN into the blue.
export function floorY(x, z) { return MASS ? Math.max(sandY(x, z), bommieTop(x, z)) : sandY(x, z); }
const NEAR_C = new Map();   // 2026-12-25: same sum, same order; nine tile look-ups by a text key per call were 1-2 s of a phone's load
function nearClusters(cx, cz) { const k = cx * 65536 + cz; let L = NEAR_C.get(k); if (!L) { L = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const c of tileAt(cx + i, cz + j).clusters) if (!c.mini) L.push(c); if (NEAR_C.size > 400) NEAR_C.clear(); NEAR_C.set(k, L); } return L; }
export function sandY(x, z) {
  let y = baseY(x, z); const cx = Math.floor(x / CS), cz = Math.floor(z / CS);
  if (MASS) { const d = Math.hypot(x - ROOM_C[0], z - ROOM_C[1]); if (d > ROOM_SAND) y += outerSand(x, z, d); }
  {
    for (const c of nearClusters(cx, cz)) {
      const dx = x - c.x, dz = z - c.z, d2 = dx * dx + dz * dz, s = c.R * 1.5;
      if (d2 < s * s * 9) y += c.R * (c.mass ? MOUND_K : 0.22) * Math.exp(-d2 / (s * s));
    }
  }
  if (MASS && SAND_ROLL > 0) {   // soft mounds like the video's gravel (2026-12-21): they only ADD sand, so nothing resting on the old level floats
    const d = Math.hypot(x - ROOM_C[0], z - ROOM_C[1]), k = Math.max(0, Math.min(1, (ROOM_SAND + 1.5 - d) / 2.5)); if (k > 0) y += SAND_ROLL * k * (0.68 * noise2(x * 0.62 + 11.3, z * 0.8 + 3.1) + 0.32 * noise2(x * 1.35 + 5.7, z * 1.6 + 9.4)); }
  if (MASS && BASE && SAND_BANK > 0) y = sandBank(x, z, y);
  return y;
}
// SAND BANK (owner 2026-11-22: "the rock cave needs to be buried in the sand not floating above it"): the base rock's underside is flat
// but the sand under it sloped 0.33 m (seed 7), so its low side stood up to 0.20 m clear of the sand (534 rim vertices: half > 5 cm).
// The sand within the rock's footprint is set to the rock's base + SAND_BANK, fading back to the open sand ~1 m outside it
// (superellipse in the rock's own frame), so the sand banks up against the rock all round. Everything that sits on sandY follows. ?bank=0 off
const SAND_BANK = +(SQ.get('bank') ?? 0.12);
const SAND_ROLL = +(SQ.get('roll') ?? 0.16);   // m, 0 = flat
function sandBank(x, z, y) {
  const T = bomPlace(); if (!T) return y;
  const wx = (x - T.x) / T.S, wz = (z - T.z) / T.S, lx = (wx * T.c - wz * T.s) / (T.X || 1), lz = (wx * T.s + wz * T.c) / (T.Z || 1);
  const ax = BOM.box[2] * 1.02, az = BOM.box[3] * 1.02, q = Math.pow(Math.pow(Math.abs(lx / ax), 4) + Math.pow(Math.abs(lz / az), 4), 0.25);
  const out = (q - 1) * Math.min(ax, az) * T.S;   // ~ metres outside the footprint
  if (out > 1.1) return y;
  const w = out <= 0 ? 1 : 1 - (t => t * t * (3 - 2 * t))(out / 1.1), lv = T.y + SAND_BANK;
  return y + (lv - y) * w;
}
export function clustersNear(x, z, rad) {
  const out = [], c0 = Math.floor((x - rad) / CS), c1 = Math.floor((x + rad) / CS), d0 = Math.floor((z - rad) / CS), d1 = Math.floor((z + rad) / CS);
  for (let i = c0; i <= c1; i++) for (let j = d0; j <= d1; j++) for (const c of tileAt(i, j).clusters) if (!c.mini && Math.hypot(c.x - x, c.z - z) < rad) out.push(c);
  return out;
}
export function rocksAt(x, z) { return tileAt(Math.floor(x / CS), Math.floor(z / CS)).rocks; }

// BOMMIE CRUST MASK (ROOM.md "Bommie crust"; ARRANGE rule 10): where crustose coralline algae cover the bommie, per vertex, new
// each boot. CCA are the main cover of reef framework where corals are scarce: steep, shaded and cryptic faces (Adey 1998, J.
// Phycol. 34; Littler & Littler 2013, Smithsonian Contrib. Mar. Sci.); on the lit tops corals and turf win. So: weight by
// steepness, broken into patches by boot-seeded value noise (two scales, ~1.5 m and ~0.5 m); the shader sharpens the border.
const CRUST_SHARE = +(new URLSearchParams(location.search).get('crust') ?? 0.45);   // BEAUTY round 19 (fix 3, bare flanks): 0.3 -> 0.45 (b40c2); wall domes x1.6 tried first = pale pebbles on the rock (b40c1), off   // BEAUTY.md round 9: 0.15 -> 0.3 (the rock carries more of the real coralline crust's mauve / pink: the video's rock is covered in colour)
function crustMask(geo) {
  const A = geo.getAttribute('aCrust'); if (!A) return;
  const P = geo.getAttribute('position'), N = geo.getAttribute('normal'), seed = (BOOT * 2654435761) >>> 0;
  const hs = (i, j, k) => { let h = (i * 374761393 + j * 668265263 + k * 2147483647 + seed) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sm = (t) => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
  const vn = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = sm(x - i), v = sm(y - j), w = sm(z - k);
    const c = (a, b, d) => hs(i + a, j + b, k + d);
    return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w); };
  const f1 = 1 / 0.42, f2 = 1 / 0.14;   // object units: the bommie is 1 high = 3.6 m, so 1.5 m and 0.5 m (was 0.9 / 0.3 m: speckle)
  for (let v = 0; v < A.count; v++) {
    const x = P.getX(v), y = P.getY(v), z = P.getZ(v), ny = N.getY(v);
    const steep = Math.min(1, Math.max(0, (0.8 - ny) / 0.7));   // 0 on the flat top (ny > 0.8), 1 from 45 deg past vertical down
    const n = 0.65 * vn(x * f1 + 3.1, y * f1, z * f1) + 0.35 * vn(x * f2, y * f2 + 7.7, z * f2);
    A.setX(v, 0.42 * steep + 1.1 * (n - 0.5));
  }
  // BEAUTY.md move 1 (2026-11-17): the crust covered most of the bommie and the rock read pink camo. Now a fixed SHARE of the
  // surface (CRUST_SHARE, every boot): the threshold is the boot's own quantile, so the patches land on the steepest / noisiest
  // spots and the dark live rock stays the frame the corals pop against (video: grey rock with mauve patches). ?crust=0.15
  const raw = Array.from(A.array), so = raw.slice().sort((a, b) => b - a), th = so[Math.min(so.length - 1, Math.floor(so.length * CRUST_SHARE))];
  for (let v = 0; v < A.count; v++) A.setX(v, Math.min(1, Math.max(0, 0.5 + (raw[v] - th) * 1.6)));
  A.needsUpdate = true;
}

// ENCRUSTING CORAL SHEET (ROCK-COVER.md, owner 2026-11-19 "Yes, build it"; ARRANGE rule 14). Eight rounds of discrete colonies
// could not cover the rock (no room for bases; small ones read as spots). Real reef rock is covered by corals that GROW AS A SHEET
// over it, so this is a skin cut from the rock's OWN surface: boot-noise patches (~1.1 m and ~0.35 m), favouring flanks and
// shoulders (where colonies can't seat) and never the face-down underside; each triangle split in 4, lifted up to 3 cm along
// the normal (thickest inside, thin at the edge), its border lobed in the shader. Surface = a real close-up at TRUE size:
// Porites astreoides (mustard hill coral, CC BY 2.0, ref/pics/encrust/c5.jpg), corallites measured 12 px = 1.4 mm (Veron),
// quilted seamless (models/coral/encrust_detail.png, 0.239 m a tile). Colour = the photos' own colours by rank (tools/crust_ramp.py),
// three morphs, one per ~2.2 m cell: mustard (c5), orange Montipora (c1, CC BY 2.0), aquarium pink Montipora (c4, CC BY-SA 4.0),
// each row levelled to linear mean luminance 0.30. Pale growing margin (both photos). ?enc=<share> (0 = off).
const ENC_SHARE = +(SQ.get('enc') ?? 0)   /* OFF 2026-11-19 (owner, phone screenshot: "the yellow looks bad it looks like a splotch of paint"); ?enc=0.35 = the try-9 sheet */, ENC_K = 1 / 0.239, ENC_AA = SQ.get('encaa') !== '0';   // ENC_AA (owner 2026-11-19: "the yellow has a weird grainy shimmer on the phone"): detail fades out below a few pixels; ?encaa=0 = the v52 look
let ENC_TEX = null;
function encTex() {
  if (!ENC_TEX) { const tl = new THREE.TextureLoader(), d = tl.load('models/coral/encrust_detail.png'), r = tl.load('models/coral/encrust_ramp.png');
    d.wrapS = d.wrapT = THREE.RepeatWrapping; d.colorSpace = THREE.NoColorSpace; d.anisotropy = 4;
    r.colorSpace = THREE.SRGBColorSpace; r.magFilter = THREE.LinearFilter; r.minFilter = THREE.LinearFilter; r.generateMipmaps = false; ENC_TEX = { d, r }; }
  return ENC_TEX;
}
function vnoise(seed) {
  seed = seed >>> 0; const hs = (i, j, k) => { let h = (i * 374761393 + j * 668265263 + k * 2147483647 + seed) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sm = (t) => t * t * (3 - 2 * t), L = (a, b, t) => a + (b - a) * t;
  return (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = sm(x - i), v = sm(y - j), w = sm(z - k), c = (a, b, d) => hs(i + a, j + b, k + d);
    return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w); };
}
function encrustSheet(rock, geo, S, salt) {
  if (!(ENC_SHARE > 0)) return;
  const P = geo.getAttribute('position'), N = geo.getAttribute('normal'), idx = geo.index ? geo.index.array : null, nT = (idx ? idx.length : P.count) / 3;
  const vn = vnoise((BOOT * 2246822519) ^ salt), mk = vnoise((BOOT * 3266489917) ^ (salt * 7919));
  const fP = S / 1.1, fQ = S / 0.35, fM = S / 2.2;   // object units -> metres (x S)
  const raw = (x, y, z, ny) => ny < -0.35 ? -9 : 0.25 * Math.min(1, Math.max(0, (0.95 - ny) / 0.6)) + 0.7 * vn(x * fP, y * fP, z * fP) + 0.3 * vn(x * fQ + 5.3, y * fQ, z * fQ);
  const vals = new Float32Array(P.count); for (let v = 0; v < P.count; v++) vals[v] = raw(P.getX(v), P.getY(v), P.getZ(v), N.getY(v));
  const ok = Array.from(vals).filter((v) => v > -5).sort((a, b) => b - a), th = ok.length ? ok[Math.floor(ok.length * Math.min(0.95, ENC_SHARE))] : 9;
  const mOf = (x, y, z, ny) => 0.5 + (raw(x, y, z, ny) - th) * 3.0;   // 0.5 = the sheet's edge
  const pos = [], nrm = [], enc = [], mor = [], A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), nA = new THREE.Vector3(), nB = new THREE.Vector3(), nC = new THREE.Vector3();
  const lift = 0.03 / S, Q = [[0, 0], [0.5, 0], [1, 0], [0, 0.5], [0.5, 0.5], [0, 1]], TRI = [[0, 1, 3], [1, 2, 4], [1, 4, 3], [3, 4, 5]], q = new THREE.Vector3(), qn = new THREE.Vector3();
  for (let t = 0; t < nT; t++) {
    const a = idx ? idx[t * 3] : t * 3, b = idx ? idx[t * 3 + 1] : t * 3 + 1, c = idx ? idx[t * 3 + 2] : t * 3 + 2;
    if (Math.max(vals[a], vals[b], vals[c]) - th < -0.12) continue;
    A.fromBufferAttribute(P, a); B.fromBufferAttribute(P, b); C.fromBufferAttribute(P, c); nA.fromBufferAttribute(N, a); nB.fromBufferAttribute(N, b); nC.fromBufferAttribute(N, c);
    const cx = (A.x + B.x + C.x) / 3, cy = (A.y + B.y + C.y) / 3, cz = (A.z + B.z + C.z) / 3, mv = mk(cx * fM, cy * fM, cz * fM), morph = 0;   // mustard only: the aquarium-lit pink (c4) rendered periwinkle blue (render 1), the backlit orange (c1) bright red paint (render 2); rows 1-2 kept for a better source
    const pts = Q.map(([u, w]) => { q.set(0, 0, 0).addScaledVector(A, 1 - u - w).addScaledVector(B, u).addScaledVector(C, w); qn.set(0, 0, 0).addScaledVector(nA, 1 - u - w).addScaledVector(nB, u).addScaledVector(nC, w).normalize();
      const e = mOf(q.x, q.y, q.z, qn.y), h = Math.min(1, Math.max(0, (e - 0.45) / 0.3)); return [q.x + qn.x * lift * h, q.y + qn.y * lift * h, q.z + qn.z * lift * h, qn.x, qn.y, qn.z, e]; });
    for (const tr of TRI) { if (Math.max(pts[tr[0]][6], pts[tr[1]][6], pts[tr[2]][6]) < 0.38) continue; for (const k of tr) { const p = pts[k]; pos.push(p[0], p[1], p[2]); nrm.push(p[3], p[4], p[5]); enc.push(p[6]); mor.push(morph); } }
  }
  if (!pos.length) return;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('aEnc', new THREE.Float32BufferAttribute(enc, 1)); g.setAttribute('aMorph', new THREE.Float32BufferAttribute(mor, 1));
  const tx = encTex(), mat = underwater(new THREE.MeshLambertMaterial({ color: 0xffffff }), { coral: true }), prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => { prev(sh, r); sh.uniforms.uEncD = { value: tx.d }; sh.uniforms.uEncR = { value: tx.r };
    sh.vertexShader = 'attribute float aEnc; attribute float aMorph; varying float vEnc; varying float vMorph;\n' + sh.vertexShader.replace('void main() {', 'void main() {\n  vEnc = aEnc; vMorph = aMorph;');
    sh.fragmentShader = 'varying float vEnc; varying float vMorph; uniform sampler2D uEncD; uniform sampler2D uEncR; float encT; float encF;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { float e_ = vEnc + (n3(vWPos * 9.0) - 0.5) * 0.18;   // lobed edge
        if (e_ < 0.5) discard;
        vec3 bw = pow(abs(vWNrm), vec3(4.0)); bw /= (bw.x + bw.y + bw.z); vec3 tp = vWPos * ${ENC_K.toFixed(3)};
        float t_ = texture2D(uEncD, tp.zy).r * bw.x + texture2D(uEncD, tp.xz).r * bw.y + texture2D(uEncD, tp.xy).r * bw.z;
        encF = ${ENC_AA ? '1.0 - smoothstep(0.0012, 0.004, length(fwidth(vWPos)))' : '1.0'};   // pixel footprint (m): the photo's lumps are ~10 mm, so at > ~3 mm a pixel they are sub-pixel and only sparkle
        t_ = mix(0.60, t_, ${ENC_AA ? '0.35 + 0.65 * encF' : '1.0'}); encT = t_;   // and the colour lookup eases toward the tile mean 0.60 (as the bommie crust does)
        vec3 c_ = texture2D(uEncR, vec2(clamp(t_, 0.01, 0.99), (vMorph + 0.5) / 3.0)).rgb;
        diffuseColor.rgb = c_ * (1.0 + 0.45 * (1.0 - smoothstep(0.5, 0.56, e_))); }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx_ = dFdx(-vViewPosition), sy_ = dFdy(-vViewPosition), r1_ = cross(sy_, normal), r2_ = cross(normal, sx_); float det_ = dot(sx_, r1_);   // render 2: relief from the tile itself (bump, as three.js perturbNormalArb): corallites / lumps catch the light
        vec2 dh_ = vec2(dFdx(encT), dFdy(encT)) * 0.004 * encF;   /* tile 0..1 = ~4 mm of relief: lumps 8-12 mm wide in c5, rounded (height ~ half their radius) */ normal = normalize(abs(det_) * normal - sign(det_) * (dh_.x * r1_ + dh_.y * r2_)); }`); };
  const ck = mat.customProgramCacheKey; mat.customProgramCacheKey = () => ck() + 'enc';
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = 'encrust'; rock.add(m); window.ENC_TRIS = (window.ENC_TRIS || 0) + pos.length / 9;
}

// The painted base rock (see BASE): light like the cave rock (main.js placeCave): the Gemini pictures hold their own light, so mostly
// emission (FILL) with a little tank light (LIT); BASE_G = exposure so the lit rock's p90 on screen matches the video's rock face p90 0.648.
const BASE_FILL = +(SQ.get('basefill') || (typeof window !== 'undefined' && window.REEF2 && !PHONE ? 0.35 : 0.5)), BASE_LIT = +(SQ.get('baselit') || 0.75),   /* 2026-11-23 (owner: 'why does ours seem so smudged'): was fill 0.8 / lit 0.3 = mostly self-lit, so the new picture relief and normal map barely shaded; more tank light, less glow */ BASE_GAM = ROCKSKIN ? 1 : +(SQ.get('basegam') || 0.7), BASE_G = +(SQ.get('baseg') || 1.1)   /* p90 of the lit rock face 0.63-0.72 vs the video's 0.648 (shots/room-base3; 3.0 matched the median but blew the rock chalk-white) */;
// SMOOTH NORMALS ACROSS PAINT SEAMS (2026-12-22, owner on the cave: 'terrible ... shading'): the rock's skin is cut into thousands of small islands and every cut splits its
// points, so computeVertexNormals gave each scrap its own hard edge = cracked glass facets, worst inside the cave. Points at one spot now share one normal.
function weldIds(geo) { const P = geo.attributes.position, m = new Map(), id = new Int32Array(P.count); for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 2e4) + ',' + Math.round(P.getY(i) * 2e4) + ',' + Math.round(P.getZ(i) * 2e4); let j = m.get(k); if (j === undefined) m.set(k, j = m.size); id[i] = j; } return [id, m.size]; }
function smoothNormals(geo) { geo.computeVertexNormals(); const N = geo.attributes.normal, P = geo.attributes.position, I = geo.index.array, [id, n] = weldIds(geo), S = new Float32Array(n * 3);
  for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]], ux = P.getX(b) - P.getX(a), uy = P.getY(b) - P.getY(a), uz = P.getZ(b) - P.getZ(a), vx = P.getX(c) - P.getX(a), vy = P.getY(c) - P.getY(a), vz = P.getZ(c) - P.getZ(a), x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [a, b, c]) { const k = id[i] * 3; S[k] += x; S[k + 1] += y; S[k + 2] += z; } }
  for (let i = 0; i < P.count; i++) { const k = id[i] * 3, l = Math.hypot(S[k], S[k + 1], S[k + 2]) || 1; N.setXYZ(i, S[k] / l, S[k + 1] / l, S[k + 2] / l); } N.needsUpdate = true; }
function smoothAttr(geo, a, times) { const I = geo.index.array, [id, n] = weldIds(geo); let v = new Float32Array(n), c = new Float32Array(n); for (let i = 0; i < a.length; i++) { v[id[i]] += a[i]; c[id[i]]++; } for (let i = 0; i < n; i++) v[i] /= c[i] || 1;
  for (let k = 0; k < times; k++) { const s = Float32Array.from(v), w = new Float32Array(n).fill(1); for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const p = id[I[t + e]], q = id[I[t + (e + 1) % 3]]; s[p] += v[q]; w[p]++; s[q] += v[p]; w[q]++; } for (let i = 0; i < n; i++) v[i] = s[i] / w[i]; }
  for (let i = 0; i < a.length; i++) a[i] = v[id[i]]; return a; }
// THE SMALL ROCKS ARE NOT LOGS (2026-12-22, owner: 'this doesn't look right either'): two smooth sausages on the sand. Knobs and hollows of 8-25 cm along their own normals.
function roughen(geo) { smoothNormals(geo); const P = geo.attributes.position, N = geo.attributes.normal, h = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, e = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = e * e * (3 - 2 * e), L = (a, b, t) => a + (b - a) * t; return L(L(L(h(i, j, k), h(i + 1, j, k), u), L(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), L(L(h(i, j, k + 1), h(i + 1, j, k + 1), u), L(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; };
  const A = +(SQ.get('chrough') || 0.085); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = A * (0.9 * vn(x * 3.1 + 5, y * 3.1, z * 3.1) + 0.55 * (1 - 2 * Math.abs(vn(x * 6.3, y * 6.3 + 9, z * 6.3))) - 0.3 + 0.2 * vn(x * 13, y * 13, z * 13 + 3)); P.setXYZ(i, x + N.getX(i) * d, y + N.getY(i) * d, z + N.getZ(i) * d); } }
let LIVE_TEX = null; const liveTex = () => { if (!LIVE_TEX) { LIVE_TEX = new THREE.TextureLoader().load('models/coral/rock_live.jpg'); LIVE_TEX.wrapS = LIVE_TEX.wrapT = THREE.RepeatWrapping; LIVE_TEX.anisotropy = 8; LIVE_TEX.colorSpace = THREE.SRGBColorSpace; } return LIVE_TEX; };   // one picture for every rock
const ROCK_GM = new Map();   // ROCK CHUNKS: 'chunkA#3' = a copy of chunkA (one load, shared geometry + paint: no extra texture memory)
export async function baseRock(NAME = BOM_NAME, TP = null, MNAME = 'bommie') {
  const base = NAME.split('#')[0]; if (base === NAME) return baseRock0(NAME, TP, MNAME);
  if (!ROCK_GM.has(base)) ROCK_GM.set(base, baseRock0(base, null, base, true)); const { geo, mat } = await ROCK_GM.get(base), T = TP;
  const m = new THREE.Mesh(geo, mat); m.position.set(T.x, T.y, T.z); m.rotation.y = T.a; m.scale.set(T.S * (T.X || 1), T.S * T.K, T.S * (T.Z || 1));
  m.castShadow = m.receiveShadow = true; m.name = MNAME; OCC_MESH.set(NAME, m); ROCK_M.push(m); return m;
}
// TERRACE GAIN (2026-12-04, tools/rocklook.mjs): the terrace drew L 66 / chroma 13 on screen (pale pink-white) vs the main rock 17-25 and the
// video's rock 23 / 4; its paint is only a little lighter (L 30 vs 25): it stands in open light with no shade field. ?terrg= (1 = before).
const XRG_K = { terrace: +(SQ.get('terrg') || 0.3), tower: +(SQ.get('towg') || 0.5), chunkA: +(SQ.get('chg') || 0.7), chunkB: +(SQ.get('chg') || 0.7) };   // tower 2026-12-21: L 75 on screen vs the video's rock 17-32
const XRG = (n) => SQ.get('big') !== '0' ? XRG_K[n.split('#')[0]] || 1 : 1;
// V2 BOMMIES: sculpted in the tank's own metres with the skin's height map cut into them, shade worked out from the solid (vertex colour: r = open sky, g = hollow)
function bom2(geo, TP, MNAME, NAME) {
  const n = geo.attributes.position.count, C = geo.attributes.color; geo.deleteAttribute('color'); const sh = new Float32Array(n * 2); for (let i = 0; i < n; i++) { sh[i * 2] = C.getX(i); sh[i * 2 + 1] = C.getY(i); } geo.setAttribute('aSh', new THREE.BufferAttribute(sh, 2));
  const NO = geo.attributes.normal, nf = new Float32Array(n * 3); for (let i = 0; i < n; i++) { nf[i * 3] = NO.getX(i); nf[i * 3 + 1] = NO.getY(i); nf[i * 3 + 2] = NO.getZ(i); } geo.setAttribute('normal', new THREE.BufferAttribute(nf, 3));
  const G = +(SQ.get('b2g') || 1), mat = rockSkin2(underwater(new THREE.MeshStandardMaterial({ color: new THREE.Color().setScalar(BASE_LIT * G), roughness: 0.9, metalness: 0, emissive: new THREE.Color().setScalar(BASE_FILL * G) }), { fl: 0, own: +(SQ.get('rkdark') ?? 0.35) }));   // own: this rock carries its own traced sky shade (aSh); the coarse field may add only this share of itself
  const T = TP || bomPlace(), m = new THREE.Mesh(geo, mat); m.position.set(T.x, T.y, T.z); m.rotation.y = T.a; m.scale.setScalar(T.S); m.castShadow = m.receiveShadow = true; m.name = MNAME; OCC_MESH.set(NAME, m); /* the main rock too: its real solid goes into the shade field */ ROCK_M.push(m); return m;
}
async function baseRock0(NAME = BOM_NAME, TP = null, MNAME = 'bommie', GM = false) {   // 2026-12-01: also the tower rock (rockList extras), its own placement and mesh name
  const L = new GLTFLoader(), nm = `models/coral/${RF(NAME)}${ROCKSKIN && BASE ? '_g' : PHONE && NAME !== BOM_NAME ? '_ph' : ''}`   /* phones too (owner 2026-11-22 on the phone: "a mess of cracked triangle shards"): the _mid tier was decimated AFTER painting = torn along its UV seams (10 k holes); the 45 k rock fits the phone budget */, g = await L.loadAsync(nm + '.glb').catch(() => L.loadAsync(nm + '.wasm'));   // phone artifact serves .glb as .wasm
  let mesh = null; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
  if (V2) return bom2(mesh.geometry, TP, MNAME, NAME);
  const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld); if (/^chunk/.test(NAME)) roughen(geo); smoothNormals(geo);
  { const N = geo.attributes.normal, n = N.count, out = new Float32Array(n * 3); for (let c = 0; c < 3; c++) { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = N.getComponent(i, c); smoothAttr(geo, a, ROCKSKIN ? 1 : 14); for (let i = 0; i < n; i++) out[i * 3 + c] = a[i]; } geo.setAttribute('aPn', new THREE.BufferAttribute(out, 3));
    if (ROCKSKIN) { const P = geo.attributes.position, cv = new Float32Array(n); for (let c = 0; c < 3; c++) { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = P.getComponent(i, c); smoothAttr(geo, a, 10); for (let i = 0; i < n; i++) cv[i] += (a[i] - P.getComponent(i, c)) * N.getComponent(i, c); } let s = 0; for (const v of cv) s += v * v; s = 1.6 * Math.sqrt(s / n) || 1; for (let i = 0; i < n; i++) cv[i] /= s; smoothAttr(geo, cv, 1); const c2 = new Float32Array(n * 2); for (let i = 0; i < n; i++) c2[i * 2] = cv[i]; geo.setAttribute('aCav', new THREE.BufferAttribute(c2, 2)); } }   // aCav: + in a hollow, - on a crest (rockskin.js shades by it)     // which way the live-rock picture is laid on: the broad shape's direction, not every bump's (that swirled it into 'hair' and hid the cave's form)
  // CAVE FLOOR (2026-11-23, owner: "i thought you fixed the cave floor why is it still light and floating?"). Measured (seed 7, rays up from
  // the sand): the base sits 0.12 m in the sand everywhere except the cave mouth, where the floor shelf overhangs with its underside 0.4-0.56 m
  // over the sand (the picture-relief pass pushed the low front edge outward): water shows under it. And nothing darkened a surface that has
  // rock over it, so that shelf was lit like the open face. Two rules, on the rock's own geometry, every boot:
  //  (1) [off by default, ?lipfix=1] FLOATING: a low, down-facing surface with nothing of the rock below it (lowest point of its 3 cm column) is pulled down to the base,
  //      so every ledge near the bottom is solid rock into the sand. ?lipfix=0 off.
  //  (2) COVER: each point's 'roof' = the highest down-facing rock surface straight above it (same 3 cm column, softened over ~20 cm);
  //      the deeper under rock it is, the darker (lit + self-lit light alike). Cave floor, walls and overhang undersides fall into shade,
  //      the open face is untouched. ?cavecov=<strength 0-1> (0 off).
  const LIPFIX = SQ.get('lipfix') === '1' /* OFF: the 'overhangs' it found were the cave ROOF seen up through the cave's sand floor; pulling them down made spikes */, COVK = +(SQ.get('cavecov') ?? 0.85);
  { const P = geo.attributes.position, N = geo.attributes.normal, n = P.count; geo.computeBoundingBox(); const b = geo.boundingBox, y0 = b.min.y, H = b.max.y - b.min.y, CL = 0.03;
    const GX = Math.ceil((b.max.x - b.min.x) / CL) + 1, GZ = Math.ceil((b.max.z - b.min.z) / CL) + 1, cell = (x, z) => Math.floor((x - b.min.x) / CL) * GZ + Math.floor((z - b.min.z) / CL);
    const key = (i) => P.getX(i).toFixed(4) + ',' + P.getY(i).toFixed(4) + ',' + P.getZ(i).toFixed(4), nk = new Map();   // UV-seam copies share one decision (no cracks)
    for (let i = 0; i < n; i++) { const k = key(i); const q = nk.get(k); if (q) q[0] += N.getY(i); else nk.set(k, [N.getY(i)]); }
    const ny = new Float32Array(n); for (let i = 0; i < n; i++) ny[i] = nk.get(key(i))[0];
    const cmin = new Float32Array(GX * GZ).fill(1e9), cdown = new Float32Array(GX * GZ).fill(-1e9);
    for (let i = 0; i < n; i++) { const c = cell(P.getX(i), P.getZ(i)), y = P.getY(i); if (y < cmin[c]) cmin[c] = y; if (ny[i] < -0.3 && y > cdown[c]) cdown[c] = y; }
    if (LIPFIX) { let moved = 0; for (let i = 0; i < n; i++) { const y = P.getY(i), c = cell(P.getX(i), P.getZ(i));
        if (ny[i] < -0.3 && y - y0 > 0.02 * H && y - y0 < 0.6 * H && y <= cmin[c] + 0.004) { P.setY(i, y0); moved++; } }
      P.needsUpdate = true; geo.userData.lipMoved = moved; geo.computeVertexNormals(); }
    if (COVK > 0) { const cov = new Float32Array(n), cv = new Float32Array(GX * GZ), ck = new Float32Array(GX * GZ);
      for (let i = 0; i < n; i++) { const c = cell(P.getX(i), P.getZ(i)), d = cdown[c] - P.getY(i); const t = Math.min(1, Math.max(0, (d - 0.02) / 0.25)); cov[i] = t * t * (3 - 2 * t); cv[c] += cov[i]; ck[c]++; }
      const R = 3, sm = new Float32Array(GX * GZ); for (let x = 0; x < GX; x++) for (let z = 0; z < GZ; z++) { let t = 0, k = 0; for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) { const xx = x + dx, zz = z + dz; if (xx < 0 || zz < 0 || xx >= GX || zz >= GZ) continue; const c = xx * GZ + zz; if (ck[c]) { t += cv[c] / ck[c]; k++; } } sm[x * GZ + z] = k ? t / k : 0; }
      for (let i = 0; i < n; i++) cov[i] = Math.max(cov[i] * 0.6, sm[cell(P.getX(i), P.getZ(i))] * (cov[i] > 0.05 ? 1 : 0.5));
      smoothAttr(geo, cov, 3); geo.setAttribute('aCov', new THREE.BufferAttribute(cov, 1)); } }
  const CAVEL = MNAME === 'bommie' && !GM && CAVE;   // aCave: this point of the rock faces into the cave (between its floor and roof), for the light through the mouth
  if (CAVEL) { const P = geo.attributes.position, a = new Float32Array(P.count); for (let v = 0; v < P.count; v++) { const i = Math.floor((P.getX(v) - CAVE.x0) / CAVE.cl), j = Math.floor((P.getZ(v) - CAVE.z0) / CAVE.cl), y = P.getY(v); let h = 0; for (let e = -2; e <= 2 && h < 1; e++) for (let f = -2; f <= 2; f++) { const g = CAVE.gaps[(i + e) + ',' + (j + f)]; if (g && g[1] - g[0] > 0.05 && y > g[0] - 0.03 && y < g[1] + 0.03) { h = 1; break; } } a[v] = h; } smoothAttr(geo, a, 4); geo.setAttribute('aCave', new THREE.BufferAttribute(a, 1)); }
  const map = ROCKSKIN ? null : mesh.material.map; if (map) { map.anisotropy = 8; if (PHONE) shrinkTex(map, 2048); }
  const RSG = +(SQ.get('rsg') || 0.68);
  const mat = ROCKSKIN ? rockSkin(underwater(new THREE.MeshStandardMaterial({ color: new THREE.Color().setScalar(BASE_LIT * RSG), roughness: 0.94, metalness: 0, emissive: new THREE.Color().setScalar(BASE_FILL * RSG) }), CAVEL ? { cave: true, fl: 0 } : { fl: 0 }), { cave: !!CAVEL }) : underwater(new THREE.MeshStandardMaterial({ map, normalMap: SQ.get("nonrm") ? null : (mesh.material.normalMap || null) /* ?nonrm=1 test; 2026-11-23: full-detail relief (tools/rock_nrm_bake.py) */, color: new THREE.Color().setScalar(BASE_LIT * BASE_G * XRG(MNAME)), roughness: 0.92, metalness: 0, emissiveMap: map, emissive: new THREE.Color().setScalar(BASE_FILL * BASE_G * XRG(MNAME)) }), CAVEL ? { cave: true } : {});
  // ROUND 28: the frame read twice as dark as the video (framecheck 'dark' 0.23-0.29 vs 0.10, L p5 0.01 vs 0.05): the paint's pits and the
  // baked occlusion go near black. Lift the rock's darks by a gamma on its paint (light end kept: x^g with g < 1 leaves 1 at 1). ?basegam=1 off
  // ROCK GRADE (2026-11-22, ARRANGE rule 17; tools/piececol.py, video t16 rock vs ours): the video's rock is warm brown (hue 30-45, rgb ~87/75/64)
  // and soft (sat p90 ~0.55); ours was cold green-grey (hue 100-132) swinging from black pits to white highlights (sat p90 0.94-1.0), so it outshone
  // the coral. The paint is pulled toward a mid value (contrast RG_C round RG_MID) and its hue set to the video rock's own colour, keeping RG_K of
  // the paint's own colour variation (the pink coralline patches). ?rockgrade=off, or ?rockgrade=contrast,keep.
  const RGQ = SQ.get('rockgrade'), RG = ROCKSKIN || RGQ === 'off' ? null : (RGQ || '0.7,0.9,0.09')   /* contrast 0.8 -> 0.55 (2026-11-23): the picture's pits read as leopard blotches */.split(',').map(Number), RG_MID = RG ? RG[2] ?? 0.11 : 0.35;   /* mid 0.35 read 0.55 on screen vs the video's 0.24-0.35; screen ~ linear^(1/2.2): 0.35 x (0.32/0.55)^2.2 = 0.11 */
  const rgGLSL = (v) => RG ? `{ vec3 c_ = ${v}; float l_ = dot(c_, vec3(0.2126, 0.7152, 0.0722)); float m_ = ${RG_MID.toFixed(3)} + (l_ - ${RG_MID.toFixed(3)}) * ${RG[0].toFixed(3)}; ${v} = max(m_ * vec3(1.134, 0.978, 0.834) + (c_ - vec3(l_)) * ${RG[1].toFixed(3)}, vec3(0.0)); }` : '';
  // DETAIL PORES (2026-11-23, owner: "why can't that detailed texture be painted on?"): the paint comes from a 1024 px picture of a 4.8 m rock
  // (~5 mm a pixel), so at tank distance each picture pixel covers 2-3 screen pixels and every pore blurs into a soft blotch. A sharp pore
  // texture made by Gemini from that picture (models/coral/rock_detail.png: brightness only, broad shading removed, 0.5 = no change) is
  // repeated every DET_M metres in world space (triplanar) and multiplies the paint. ?rockdet=0 off, ?rockdet=<strength>.
  const DET_K = +(SQ.get("rockdet") ?? 1.0), DET_M = +(SQ.get("rockdetm") ?? 0.7), LIVEC = +(SQ.get("live") ?? ({ bommie: 0.5, terrace: 0.5, tower: 0.6 }[MNAME] ?? 0.55));   // LIVE ROCK (2026-12-22): rock_live.png = a seamless tile of a real encrusted live rock (tools/live_tile.py) for grain AND colour, same 3 reads as the grey pore tile it replaces; full colour in the cave, LIVEC of it outside
  const ONCE = (PHONE || PCF('once')) && SQ.get('rockonce') !== '0';   // phones (2026-12-22): the fill light uses the same picture and the same pores as the colour: read once, not twice (4 reads + a pow saved a pixel)
  const DN = String.fromCharCode(10), detTex = DET_K > 0 && !ROCKSKIN ? liveTex() : null;
  const detGLSL = (v) => detTex ? `{ vec3 bw_ = pow(abs(vDetN), vec3(6.0)); bw_ /= (bw_.x + bw_.y + bw_.z); vec3 q_ = vDetP / ${DET_M.toFixed(3)};
      vec3 d_ = (texture2D(rockDet, q_.yz).rgb * bw_.x + texture2D(rockDet, q_.xz + 0.37).rgb * bw_.y + texture2D(rockDet, q_.xy + 0.61).rgb * bw_.z) / 0.2126; float dl_ = dot(d_, vec3(0.2126, 0.7152, 0.0722)); d_ = max(vec3(1.0 + (dl_ - 1.0) * 0.6) + (d_ - vec3(dl_)) * ${CAVEL ? `mix(${LIVEC.toFixed(3)}, 0.8, vCave)` : LIVEC.toFixed(3)}, vec3(0.0));
      ${v} *= mix(vec3(1.0), d_, ${DET_K.toFixed(3)});${ONCE ? ' rdk_ = mix(vec3(1.0), d_, ' + DET_K.toFixed(3) + ');' : ''} }` : '';
  if (BASE_GAM !== 1 || RG || detTex || COVK > 0) { const ob = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { ob && ob(sh, r);
    if (CAVEL) { sh.vertexShader = 'attribute float aCave; varying float vCave;' + DN + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + DN + '  vCave = aCave;'); sh.fragmentShader = 'varying float vCave;' + DN + sh.fragmentShader; }
    if (COVK > 0) { sh.vertexShader = 'attribute float aCov; varying float vCov;' + DN + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + DN + '  vCov = aCov;');
      sh.fragmentShader = 'varying float vCov;' + DN + sh.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>' + DN + '  { float cv_ = 1.0 - ' + COVK.toFixed(3) + ' * vCov; reflectedLight.directDiffuse *= cv_; reflectedLight.indirectDiffuse *= cv_; reflectedLight.directSpecular *= cv_; reflectedLight.indirectSpecular *= cv_; }').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>' + DN + '  totalEmissiveRadiance *= 1.0 - ' + COVK.toFixed(3) + ' * vCov;'); }
    if (detTex) { sh.uniforms.rockDet = { value: detTex };
      sh.vertexShader = 'attribute vec3 aPn; varying vec3 vDetP; varying vec3 vDetN;' + DN + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + DN + '  vDetP = (modelMatrix * vec4(position, 1.0)).xyz; vDetN = normalize(mat3(modelMatrix) * aPn);');
      sh.fragmentShader = 'uniform sampler2D rockDet; varying vec3 vDetP; varying vec3 vDetN;' + DN + sh.fragmentShader; }
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>' + DN + (ONCE ? '  vec3 rdk_ = vec3(1.0);' : '') + '  diffuseColor.rgb = pow(max(diffuseColor.rgb, vec3(0.0)), vec3(' + BASE_GAM.toFixed(3) + ')); ' + rgGLSL('diffuseColor.rgb') + ' ' + detGLSL('diffuseColor.rgb'))
      .replace('#include <emissivemap_fragment>', '#ifdef USE_EMISSIVEMAP' + DN + '  { vec3 e_ = pow(max(' + (ONCE ? 'sampledDiffuseColor.rgb' : 'texture2D(emissiveMap, vEmissiveMapUv).rgb') + ', vec3(0.0)), vec3(' + BASE_GAM.toFixed(3) + ')); ' + rgGLSL('e_') + ' ' + (ONCE ? 'e_ *= rdk_;' : detGLSL('e_')) + ' totalEmissiveRadiance *= e_; }' + DN + '#endif'); };
    mat.customProgramCacheKey = () => 'baserock' + BASE_GAM + (RG ? RG.join(',') : '') + 'live' + LIVEC + 'det' + DET_K + 'cov' + COVK + (CAVEL ? 'cave' : ''); }
  if (GM) return { geo, mat };
  const T = TP || bomPlace(), m = new THREE.Mesh(geo, mat); m.position.set(T.x, T.y, T.z); m.rotation.y = T.a; m.scale.set(T.S * (T.X || 1), T.S * T.K, T.S * (T.Z || 1));
  m.castShadow = m.receiveShadow = true; m.name = MNAME; if (NAME !== BOM_NAME) OCC_MESH.set(NAME, m); ROCK_M.push(m); return m;   // the shade field reads the tower's real solid (bakeDarkness)
}

// ELKHORN FOOT (owner 2026-11-24: "three separate branches coming out of the rock ... you've tried fixing this too many times"): each model
// (tools/elk_export.py) has ONE short trunk (y < ~0.24 of its height, 1-3 % of the surface) and then branches spreading 1.0-1.4 x its height
// sideways LOW down. On the crest's curve those low branches went into the rock while the seat sank the trunk and fork below the surface:
// three arms coming out of the rock separately. Now the seat lifts the colony until every branch above the fork clears the rock (below),
// and this foot = the model's own trunk continued straight down ELK_FOOT (model units) into the rock, so a lifted colony still grows from it.
// Same material and cup scale (uv by surface length / ELK_TILE, as the colony's), the trunk base's own vertex colour, flaring 25 %.
function elkFoot(geo) {
  const P = geo.attributes.position, C = geo.attributes.color, N = P.count; let lo = 1e9; for (let i = 0; i < N; i++) lo = Math.min(lo, P.getY(i));
  let cx = 0, cz = 0, n = 0; const col = [0, 0, 0, 0]; let nc = 0;
  for (let i = 0; i < N; i++) { const y = P.getY(i); if (y < lo + 0.03) { cx += P.getX(i); cz += P.getZ(i); n++; } if (C && y < lo + 0.06) { for (let c = 0; c < 4; c++) col[c] += C.getComponent(i, c); nc++; } }
  cx /= n; cz /= n; const rs = []; for (let i = 0; i < N; i++) if (P.getY(i) < lo + 0.03) rs.push(Math.hypot(P.getX(i) - cx, P.getZ(i) - cz)); rs.sort((a, b) => a - b);
  const r = Math.max(0.015, rs[Math.floor(rs.length * 0.8)] || 0.03), SEG = 12, ROWS = 6, top = lo + 0.035, bot = lo - ELK_FOOT;
  const pos = [], nrm = [], uv = [], cl = [], idx = [], cc = col.map((v) => (nc ? v / nc : 0)); cc[3] = 0;   // alpha = tip glow: none
  for (let j = 0; j <= ROWS; j++) { const t = j / ROWS, y = top + (bot - top) * t, rr = r * (1 + 0.25 * t);
    for (let i = 0; i <= SEG; i++) { const a = i / SEG * Math.PI * 2; pos.push(cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr); nrm.push(Math.cos(a), 0, Math.sin(a));
      uv.push(a * rr / ELK_TILE, (y - lo) / ELK_TILE); cl.push(...cc); } }
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < SEG; i++) { const a = j * (SEG + 1) + i, b = a + SEG + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const out = new THREE.BufferGeometry(), base = N;
  const cat = (A, B, T, size, norm) => { const arr = new T(A.array.length + B.length); arr.set(A.array); arr.set(T === Uint16Array ? B.map((v) => Math.round(v * (norm ? 65535 : 1))) : B, A.array.length); return new THREE.BufferAttribute(arr, size, norm); };
  out.setAttribute('position', cat(P, pos, Float32Array, 3)); out.setAttribute('normal', cat(geo.attributes.normal, nrm, Float32Array, 3)); out.setAttribute('uv', cat(geo.attributes.uv, uv, Float32Array, 2));
  if (C) out.setAttribute('color', C.array instanceof Uint16Array ? cat(C, cl, Uint16Array, 4, true) : cat(C, cl, Float32Array, C.itemSize));
  const I = geo.index.array, ia = new Uint32Array(I.length + idx.length); ia.set(I); for (let i = 0; i < idx.length; i++) ia[I.length + i] = idx[i] + base; out.setIndex(new THREE.BufferAttribute(ia, 1));
  return out;
}
function elkMaterial() {
  // v3 (owner 2026-11-24 on the phone: "looks like plastic and gray splotches and when I get closer some texture shimmers on"): the screen-space
  // bump on a pore picture flickered and faded in, and painted pores on smooth tubes read as plastic. Now: knobbly lumpy geometry
  // (tools/elk_build.py), forks shaded by baked AO (vertex colour), and the corallite CUPS as a real tangent-space normal map + cavity map
  // (tools/elk_cups.py, seamless 1024 tiles) on an even uv (tools/elk_export.py): mipmapped, so steady at every distance. Matte.
  const tl = new THREE.TextureLoader(), mk = (u) => { const t = tl.load(u, (t) => { if (PHONE) shrinkTex(t, 512); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const cav = mk('models/coral/elk3_c.png'), nrm = mk('models/coral/elk3_n.png');
  const NS = +(SQ.get('elkn') || 2.0), FILL = +(SQ.get('elkfill') || 0.35), K = (SQ.get('elkcol') || '1.15,1.05,1.25').split(',').map(Number), TIP = (SQ.get('elktip') || '0.55,1.0').split(',').map(Number);
  const mat = underwater(new THREE.MeshStandardMaterial({ vertexColors: true, map: cav, normalMap: nrm, normalScale: new THREE.Vector2(NS, NS), roughness: 0.93, metalness: 0, color: new THREE.Color(K[0], K[1], K[2]) }), { caustic: 0.5 });
  const ob = mat.onBeforeCompile, NL = String.fromCharCode(10);
  mat.onBeforeCompile = (sh, r) => { ob && ob(sh, r);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>' + NL
        + '#ifdef USE_COLOR_ALPHA' + NL + '  { float tp_ = smoothstep(' + TIP[0].toFixed(3) + ', 1.0, vColor.a) * ' + TIP[1].toFixed(3) + '; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(2.0, 2.05, 2.6), tp_); diffuseColor.a = 1.0; }' + NL + '#endif')   // CREAM TIPS
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>' + NL + '  totalEmissiveRadiance += diffuseColor.rgb * ' + FILL.toFixed(3) + ';'); };
  mat.customProgramCacheKey = () => 'elk3' + NS + FILL + K.join(',') + TIP.join(',');
  return mat;
}
// uv per mesh unit of each colony (tools/elk_export.py) -> the cup tile repeats every ELK_TILE mesh units (16 cups across: ~5 mm cups on a 1 m colony)
const ELK_UV = ELK2 ? await fetch('models/coral/elk2_uv.json').then((r) => (r.ok ? r.json() : null)).catch(() => null) : null, ELK_TILE = +(SQ.get('elkcup') || 0.2);
export class World {
  constructor(scene, renderer) {
    this.farDist = 22; this.scene = scene; this.floors = new Map(); this.meshes = {}; this.sig = ''; this.frame = 0;
    if (MASS && BASE) this.bommieLoad = baseRock().then((m) => { scene.add(m); this.bommie = m; })
      .then(() => Promise.all(rockList().slice(1).map((r) => baseRock(r.name, r.T, r.name).then((m) => { scene.add(m); (this.rocks || (this.rocks = [])).push(m); }))));   // tower rock (2026-12-01)
    else if (MASS) this.bommieLoad = scanParts('bommie1R', rockQ()).then(({ geo, mat }) => {   // the room's bommie: ONE mesh, 12 k tris
      const T = bomPlace(); geo.scale(1, T.K, 1); const m = new THREE.Mesh(geo, mat); m.position.set(T.x, T.y, T.z); m.rotation.y = T.a; m.scale.set(T.S * T.X, T.S, T.S * T.Z);
      m.castShadow = m.receiveShadow = true; m.name = 'bommie'; scene.add(m); this.bommie = m; crustMask(geo); encrustSheet(m, geo, T.S, 1);
    }).then(() => Promise.all(rockList().slice(1).map((r) => scanParts(r.name, rockQ()).then(({ geo, mat }) => {   // round 11: the other outcrops
      const T = r.T; geo.scale(1, T.K, 1); const m = new THREE.Mesh(geo, mat); m.position.set(T.x, T.y, T.z); m.rotation.y = T.a; m.scale.setScalar(T.S);
      m.castShadow = m.receiveShadow = true; m.name = r.name; scene.add(m); crustMask(geo); encrustSheet(m, geo, T.S, r.name.charCodeAt(r.name.length - 2) * 13);
    }))));
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    // SAND = REAL GRAVEL (PRETTY.md move 4; TASTE 38: the scene is real, never generated): the grain pattern of a CC0 gravel
    // photo (ref/pics/sand/gravel_cc0.jpg) quilted seamless at ~1 cm grains (2048 px per 2.6 m floor tile), coloured by rank from
    // the video's own gravel (ref/target/gravel.png -> models/grown/gravel_ramp.png; tools/sand_tile.py). Was sandTexture()
    // (painted ellipses: flat cartoon discs up close). ?oldsand=1 shows the old one.
    const tlS = new THREE.TextureLoader(), sandT = (f, srgb) => { const t = tlS.load(f, (tt) => { if (PHONE) shrinkTex(tt, 1024); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    const old = SQ.has('oldsand'), sand = old ? sandTexture() : sandT('models/sand_pebble.jpg', true), sandB = old ? sand : sandT('models/sand_pebble_n.jpg', false);   // 2026-12-21: real pebble scan (tools/sand_pebble.py), every stone its own colour; the old tile coloured by brightness rank read as cracked skin
    if (old) sand.anisotropy = aniso;
    // BEAUTY round 19: measured lit sand vs ref/frames/t16 gravel (low-sat px, bottom strip): ours median sRGB 167,173,163 (L p50 168,
    // spread 41) vs the video's 114,113,102 (L 110, spread 57): too bright, a little cool, too even. Tint (linear) + stronger grain relief.
    // ?sand=r,g,b,bump ; ?sand=1,1,1,1.6 = before
    const SANDK = (SQ.get('sand') || '0.72,0.745,0.80,0.9').split(',').map(Number);
    this.sandMat = underwater(new THREE.MeshStandardMaterial({ map: sand, color: new THREE.Color(SANDK[0], SANDK[1], SANDK[2]), vertexColors: true, ...(old ? { bumpMap: sandB, bumpScale: 2.5 } : { normalMap: sandB, normalScale: new THREE.Vector2(SANDK[3], SANDK[3]) }), roughness: 0.95, metalness: 0 }), { floor: true /* the Reef light slider leaves the floor alone */, ...(SHADE2 ? { own: +(SQ.get('sanddark') ?? (PHONE ? 1 : 0.4)) } : {}) /* Reef Room 2: the sun shadow already lies on the sand; the field adds only this share, or shade went black */, caustic: 0.85 /* 2026-11-24 owner: "lighting on the floor a bit too strong, on the corals a bit too weak" (was 1.25) */, ...(MASS ? { room: [ROOM_C[0], ROOM_C[1], ROOM_SAND - (SQ.has('oldbed') ? 1.5 : 2.9), ROOM_SAND + (SQ.has('oldbed') ? 0 : 0.15)].map((v, i) => FAR && i > 1 ? [FAR_A, FAR_B][i - 2] : v).concat(FAR ? [1] : []) } : {}) });
    if (MASS && !old) dressSand(this.sandMat, SQ, THREE);   // v250: drifts of fine sand, ripples, warmer (src/seabed.js)
    const rockMat = underwater(new THREE.MeshStandardMaterial({ map: rockTexture(), vertexColors: true, roughness: 0.92 }), { rock: true, relief: 0.03, caustic: 1 });
    const coralMat = underwater(new THREE.MeshStandardMaterial({ map: coralTexture(), vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), { coral: true, triplanar: 5.5, relief: 0.014, sway: true, glow: 0.14, rim: 0.5, caustic: 1.1 });
    const ft = fanTexture((t) => { for (const m of [fanMat, fanDepth]) { m.map = t; m.needsUpdate = true; } });
    // sea fan: real photo on a bent sheet. SWAY (owner 2026-11-24: "make the fans sway slightly like the video"). Re-measured on
    // ref/reference.mp4 (3 ways: self-tracked patches, lace outline vs blue, Farneback flow top-minus-base): the fan's top moves
    // <= 2.6 px rms (p2p95 ~10-15 px) on a ~240 px fan, no more than the rigid white bush does, weak rhythm 0.24 Hz. So the sway is
    // that CEILING, not more: tip (aSway 1.4 in fan()) +-1.5 % of height sideways, +-2 % through the face, 1.5 rad/s (0.24 Hz, ~4 s).
    // Undo: drop `sway` here. 2026-11-12 had it off (fan vs rock 1.6-2.1 px a step under 4.8 px noise).
    // v140 (owner 2026-11-24, after seeing v139: "make them sway a little bigger"): x1.75 = +-2.6 % sideways, +-3.5 % through the face (above the video's ceiling, his call).
    const fanMat = underwater(new THREE.MeshStandardMaterial({ color: new THREE.Color().setScalar(CALM ? (PHONE ? 0.7 : 0.45) : 1), map: ft, vertexColors: true, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.8 }), { glow: 0.30, caustic: 0.6, coral: true, flat: true, sway: [0.019, 0.025, 1.5] });
    // Fable Part F: a net lets light through, so no dark back face: diffuse with abs(N.L) instead of max(N.L, 0) (fan only)
    { const prev = fanMat.onBeforeCompile, key = fanMat.customProgramCacheKey, A = 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );';
      fanMat.onBeforeCompile = (sh, r) => { if (prev) prev.call(fanMat, sh, r); const ch = THREE.ShaderChunk.lights_physical_pars_fragment;
        if (!ch.includes(A)) console.warn('fan: light chunk changed, both-face light not applied');
        sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', ch.replace(A, 'float dotNL = abs( dot( geometryNormal, directLight.direction ) );')); };
      fanMat.customProgramCacheKey = () => (key ? key.call(fanMat) : '') + 'fan2face'; }
    const fanDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: ft, alphaTest: 0.5 });
    // THICKNESS shells (fan() in corals.js): a shell pixel shows only where the branch's half-thickness (fan0_h.png = h px x 20,
    // tools/fan_thick.py) reaches the shell's offset aLayer. Same cut in the shadow pass. Far away the map's mips average down,
    // so the shells fade before they are under a pixel; the photo sheet itself (aLayer 0) is never cut.
    const fanH = new THREE.TextureLoader().load('models/coral/fan0_h.png'); fanH.flipY = false; fanH.colorSpace = THREE.NoColorSpace;   // rows top-first like fanTexture()
    for (const m of [fanMat, fanDepth]) {
      const prev = m.onBeforeCompile, key = m.customProgramCacheKey;
      m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); sh.uniforms.uFanH = { value: fanH };
        const vs0 = sh.vertexShader, fs0 = sh.fragmentShader;
        sh.vertexShader = 'attribute float aLayer;\nvarying float vLayer;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvLayer = aLayer;');
        sh.fragmentShader = 'uniform sampler2D uFanH;\nvarying float vLayer;\n' + sh.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, (s) => s + '\n#ifdef USE_MAP\nif (vLayer > 0.0 && texture2D(uFanH, vMapUv).r * 12.75 < vLayer) discard;\n#endif\n');
        if (sh.vertexShader.length - vs0.length < 60 || sh.fragmentShader.length - fs0.length < 100) console.warn('fan: thickness hook missed'); };
      m.customProgramCacheKey = () => (key ? key.call(m) : '') + 'fanthick';
    }
    // photo corals: skin = seamless patch cut from a close-up photo (tools/coral_skin.py), mapped from three sides
    const tl = new THREE.TextureLoader();
    const photoMat = (id, perMetre) => {
      const map = tl.load(`models/coral_${id}.png`), bump = tl.load(`models/coral_${id}_bump.png`);
      map.colorSpace = THREE.SRGBColorSpace; for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; }
      return underwater(new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), { photo: perMetre, bump, relief: 0.004, glow: 0.14, rim: 0.5, caustic: 0.8, look: new THREE.Vector4(...LOOK) });
    };
    // carpet: patches per metre MEASURED so the tentacle grain matches the video (tools/grain.py: ~50 tentacles across
    // the disc in the video; skin = sharpest area of the full-size v009 original, 38 per patch; disc 0.85 m wide at the
    // middle reef size; motion/carpet.md)
    const PHOTO = {};   // (photoMat kept for later photo-skinned corals; the carpet now uses tentacle shells, below)
    // planar photo corals (tools/coral_slab.py): the photo's own outline, inflated, with the photo as the skin
    // tiling corallite layer: OFF for the elkhorn (its tube pattern read as cobbles; the v059 photo's own spongy grain is
    // now the detail, coral_slab.py --detail). Kept in the shader for later corals; ?detail=<amt> to try it.
    const DETAIL_AMT = Number(new URLSearchParams(location.search).get('detail') || 0);
    // tip colour = the video coral's brightest 10% / its mean colour, scaled to brightness 1.5 (coral_compare.py p90 line)
    const TIP = { elkhorn: [1.295, 1.541, 1.696] };
    const slabMat = (id) => {
      const map = tl.load(`models/coral_${id}_photo.png`), bump = tl.load(`models/coral_${id}_photobump.png`);
      map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = aniso;
      const deth = tl.load(`models/coral_${id}_detail_bump.png`);
      for (const t of [deth]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; }
      // detail density: 1.1 patches/m. The video's dominant grain (tools/grain.py, ~30 knobs base to top) gave 0.54, but at
      // 0.54 the close-up's corallite tubes read as big scales; 1.1 matches the video's crust by eye and still passes the
      // texture and grain checks (render grain 6-8.6 px vs video 7.8-8.6 px at video scale was measured at 0.54; recheck)
      return underwater(new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.2, vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }),
        { grade: true, glow: 0.14, rim: 0.5, caustic: 1.1, look: new THREE.Vector4(...LOOK), detail: { height: deth, scale: Number(new URLSearchParams(location.search).get('dscale') || 0.95), amt: DETAIL_AMT, tip: TIP[id] },
          relief: Number(new URLSearchParams(location.search).get('relief') || 0.0025) });
      // grain MEASURED in the video crop without a search cap (tools/grain.py --pmax 60: ~19 px at 4x = 1/52 of the colony
      // height = 2.7 cm on a 1.4 m colony), 39 per detail patch -> 0.95 patches/m. Relief cut to ~20% of the old 0.012
      // (Fable): the "harsh knobs" were the hard relief shading, not the grain size.
    };
    const SLAB = {};
    const P = buildPrototypes();
    if (ONLY_OK) { for (const k of ['rockA', 'rockB', 'rockC']) delete P[k]; P.stone = stoneGeometry(); }   // test page: old rocks gone, new stones
    // grown corals: one material per species; the colours are the video coral's own (ramp), placed by the baked exposure
    const cellTex = cellTexture(), dummy = new THREE.BufferGeometry(); dummy.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); dummy.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(9), 3)); dummy.setAttribute('aBake', new THREE.BufferAttribute(new Uint8Array(12), 4, true));
    const grownLoads = [], GQ = new URLSearchParams(location.search), shadowOnly = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, visible: !PHONE }); this.shadowOnly = PCF('twins') ? shadowOnly : null;   /* phones have no shadows: they drew ~50 k unseen triangles a frame (2026-12-22, tools/phonetris.mjs) */   // far-tier stand-in that only casts the colony's shadow
    for (const type in GROWN) {
      const sh = { ...GROWN[type].shade }; for (const [k, v] of GQ) if (k.startsWith('g_')) sh[k.slice(2)] = Number(v);   // solver / trial overrides
      // the species' colour table (models/grown/<type>_lut.png); probe = plain brightness out, for the solver to measure
      const probe = !!sh.probe, ramp = tl.load(probe ? 'models/grown/probe_lut.png' : `models/grown/${type}_lut.png`); ramp.colorSpace = probe ? THREE.NoColorSpace : THREE.SRGBColorSpace; ramp.minFilter = ramp.magFilter = THREE.LinearFilter; ramp.generateMipmaps = false;
      const mat = underwater(new THREE.MeshStandardMaterial({ vertexColors: false, roughness: 0.92 - 0.6 * (sh.gloss || 0), metalness: 0 }),
        { grown: { ...sh, rampTex: ramp, cellTex }, relief: sh.bump ? 0.0035 * sh.bump : 0, caustic: 1.0, look: new THREE.Vector4(...LOOK) });
      mat.toneMapped = false;   // the table already holds screen colours
      delete P[type];
      if (type === 'elk' && ELK2) {
        const em = ELK6 ? elk6Material() : elkMaterial(); em.userData.grown = true; const one6 = ELK6 ? elk6Shape() : null;
        for (let k = 0; k < GROWN[type].variants; k++) {
          for (const suf of ['', '_m', '_f']) { P[type + k + suf] = dummy; PHOTO[type + k + suf] = em; }
          P[type + k + '_s'] = dummy; PHOTO[type + k + '_s'] = shadowOnly;
          grownLoads.push((one6 || new GLTFLoader().loadAsync(`models/coral/elk5_${k}.glb`).catch(() => new GLTFLoader().loadAsync(`models/coral/elk5_${k}.wasm`)))   /* elk5 = elk2 with cut ends rounded (tools/round_tips.py) and thin spikes taken off (tools/cut_spikes.py), v251 */.then((g) => {
            let gm = null; g.scene.traverse((o) => { if (o.isMesh && !gm) gm = o; }); const geo = gm.geometry; geo.computeBoundingSphere();
            if (ELK6) { for (const suf of ['', '_m', '_f', '_s']) if (this.meshes[type + k + suf]) { this.meshes[type + k + suf].geometry = geo; this.meshes[type + k + suf].name = type + k + suf; } return; }   /* named since 2027-01-01: without a name src/phlod.js gave it its roughest shape and the base turned into smeared stripes */   // its own foot is part of the model
            if (geo.attributes.uv && ELK_UV && ELK_UV[k]) { const U = geo.attributes.uv, f = 1 / (ELK_UV[k] * ELK_TILE); for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * f, U.getY(i) * f); U.needsUpdate = true; }   // same cup size on every colony
            const geoF = ELK_FOOT > 0 ? elkFoot(geo) : geo; geoF.computeBoundingSphere();
            for (const suf of ['', '_m', '_f', '_s']) if (this.meshes[type + k + suf]) this.meshes[type + k + suf].geometry = geoF;
          }));
        }
        continue;
      }
      for (let k = 0; k < GROWN[type].variants; k++) {
        P[type + k] = dummy; PHOTO[type + k] = mat;
        for (const suf of ['_m', '_f']) { P[type + k + suf] = dummy; PHOTO[type + k + suf] = mat; grownLoads.push(fetch(`models/grown/${type}${k}${suf}.bin`).then((r) => r.ok ? r : fetch(`models/grown/${type}${k}${suf}.wasm`)).then((r) => r.arrayBuffer()).then((b) => { const g = type === 'elk' ? dropLoose(decodeGrown(b)) : decodeGrown(b); this.meshes[type + k + suf].geometry = g; if (suf === '_f') this.meshes[type + k + '_s'].geometry = g; })); }
        P[type + k + '_s'] = dummy; PHOTO[type + k + '_s'] = shadowOnly;
        grownLoads.push(fetch(`models/grown/${type}${k}.bin`).then((r) => r.ok ? r : fetch(`models/grown/${type}${k}.wasm`)).then((r) => r.arrayBuffer())   /* phone pages serve the same bytes under .wasm (they do not serve .bin) */.then((b) => { this.meshes[type + k].geometry = type === 'elk' ? dropLoose(decodeGrown(b)) : decodeGrown(b); }));
      }
    }
    // LIGHT CARPET (Fable Part 1, 2026-11-16; old tentacle-shell material removed with the old prop). Skin = the video's
    // own anemone baked on the sheet's uv (tools/carpet_bake.py); close-up pile = a quilted tile of the real tentacle photo
    // v009 (models/carpetL_tent: luminance only, t = d / dmax, mean d = 1), one read on the same uv: colour x (1 + k (d - 1)).
    // Back faces = the tan underside MEASURED in the video (117,104,92). Fringe strip (carpetE): alpha from the same tile,
    // tentacles thin out across the 4 % strip; alpha test + alpha to coverage (the only discard, PERF rule 2).
    // Colour: render 1 as is, then ONE per-channel affine fit to the video (CS_GAIN / CS_OFF below, 0 renders to choose).
    const q = new URLSearchParams(location.search), num = (k, d) => (q.get(k) != null ? Number(q.get(k)) : d);
    const CS = { k: num('ck', 0.3), dmax: 1.3318, gain: [0.5207, 0.4725, 0.5315], off: [0.125, 0.912, 0] };   // off = luminance stretch (s - off.x) / off.y on the skin's sRGB luminance only (hue kept, floor 0.25 x so nothing clips to black). Render 4 (0, 1): p10 x1.62 p50 x1.27; render 5 (0.197, 0.862, the floor fit render = 0.197 + 0.862 x video): p10 x0.76 p50 x0.87; both lines cross 1.0 at 0.63-0.64 of the way (log) -> 0.635   // k 0.3: offline prediction, video-scale fine contrast x1.12 (skin alone x1.09); dmax of the shaped tile; gain: brightness-only colour fit (linear: video green-mask mean / (skin mean x render/texture 2.33/2.49/2.29 from render 2)); no offset (render 3's affine offset clipped dark skin to black)
    const TILE_S = carpetSheet(CARPET_RIM, CARPET_RIM_NOTCH).tileScale;   // skin laid by surface distance: the tile repeats this much to keep the tentacle size (carpet_sheet.js)
    const skin = tl.load('models/coral/carpetL_skin.png'); skin.colorSpace = THREE.SRGBColorSpace; skin.anisotropy = aniso;
    const tent = tl.load('models/coral/carpetL_tent.png'); tent.wrapS = tent.wrapT = THREE.RepeatWrapping; tent.anisotropy = aniso;
    const sheetMat = (edge) => {
      const m = underwater(new THREE.MeshStandardMaterial({ map: skin, roughness: 0.85, side: THREE.DoubleSide, vertexColors: false,
        ...(edge ? { alphaTest: 0.5, alphaToCoverage: true, transparent: false } : {}) }), { grade: true, glow: 0.14, caustic: 1.1, coral: true, look: new THREE.Vector4(LOOK[0], 1.15, LOOK[2], LOOK[3]) });
      const prev = m.onBeforeCompile, key = m.customProgramCacheKey;
      m.onBeforeCompile = (sh, r) => {
        if (prev) prev.call(m, sh, r);
        sh.uniforms.uTent = { value: tent }; sh.uniforms.uCS = { value: new THREE.Vector4(CS.k, CS.dmax, 0, 0) };
        sh.uniforms.uCGain = { value: new THREE.Vector3(...CS.gain) }; sh.uniforms.uCOff = { value: new THREE.Vector3(...CS.off) };
        sh.uniforms.uUnder = { value: new THREE.Color().setRGB(117 / 255, 104 / 255, 92 / 255, THREE.SRGBColorSpace) };
        if (edge) sh.vertexShader = 'attribute float aRf; varying float vRf;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vRf = aRf;');
        sh.fragmentShader = (edge ? 'varying float vRf;\n' : '') +'uniform sampler2D uTent; uniform vec4 uCS; uniform vec3 uCGain; uniform vec3 uCOff; uniform vec3 uUnder;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          {
            float d_ = texture2D(uTent, vMapUv * ${TILE_S.toFixed(4)}).r * uCS.y;
            { float L_ = max(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)), 1e-4), s_ = pow(L_, 1.0 / 2.2);
              float t_ = max((s_ - uCOff.x) / uCOff.y, 0.25 * s_); diffuseColor.rgb *= pow(t_ / s_, 2.2); }
            diffuseColor.rgb = diffuseColor.rgb * uCGain * (1.0 + uCS.x * (d_ - 1.0));
            if (!gl_FrontFacing) diffuseColor.rgb = uUnder * (1.0 + 0.5 * uCS.x * (d_ - 1.0));
            ${edge ? `float rf_ = clamp(vRf, 0.0, 1.0);
            diffuseColor.a = clamp((d_ - 0.6 - 1.2 * rf_) * 3.0 + 0.5, 0.0, 1.0);` : ''}
          }`);
      };
      m.customProgramCacheKey = () => (key ? key.call(m) : '') + (edge ? 'carpetE' : 'carpetL');
      return m;
    };
    PHOTO.carpetL = sheetMat(false); PHOTO.carpetE = sheetMat(true);
    if (q.get('cgrey')) {   // shape check (STANDING RULE 2b): plain grey surface
      const grey = new THREE.MeshStandardMaterial({ color: 0xb0b0b0, roughness: 0.8, side: THREE.DoubleSide });
      PHOTO.carpetL = grey; PHOTO.carpetE = new THREE.MeshBasicMaterial({ visible: false });
    }
    for (const type in P) {
      const gt = /^(.*[0-9])(_[mfs])$/.exec(type), grown = !!(PHOTO[type] && (PHOTO[type].userData.grown || PHOTO[type] === shadowOnly));
      const cap = CAP[type] || (grown ? (!gt ? 14 : gt[2] === '_m' ? 70 : gt[2] === '_f' ? 300 : 90) : 900), mat = PHOTO[type] || (type === 'stone' ? (this.stoneMat || (this.stoneMat = stoneMaterial())) : type.startsWith('rock') ? rockMat : type === 'fan' ? fanMat : coralMat);
      const im = new THREE.InstancedMesh(P[type], mat, cap);
      im.setColorAt(0, _c.set('#fff')); im.count = 0; im.frustumCulled = false;
      im.castShadow = grown ? mat === shadowOnly : !NO_SHADOW.has(type) && type !== 'stone'; im.receiveShadow = mat !== shadowOnly;
      if (type === 'fan') im.customDepthMaterial = fanDepth;
      scene.add(im); this.meshes[type] = im;
    }
    this.frustum = new THREE.Frustum(); this.pm = new THREE.Matrix4();
    // per-copy drawing (PERF.md): src type -> the meshes that draw its copies, each for a band of distance
    this.lod = {}; this.lodMesh = new Set(); this.lp = new THREE.Vector3(1e9, 0, 0); this.ld = new THREE.Vector3(); this.sph = new THREE.Sphere();
    const addLod = (src, mesh, min, max, cull = true) => { (this.lod[src] || (this.lod[src] = [])).push({ im: this.meshes[mesh], min, max, cull, n: 0 }); this.lodMesh.add(mesh); };
    for (const type in GROWN) for (let k = 0; k < GROWN[type].variants; k++) { const t = type + k; if (ONLY_OK) { addLod(t, t, 0, 1e9); addLod(t, t + '_s', 0, 1e9, false); continue; } addLod(t, t, 0, NEAR); addLod(t, t + '_m', NEAR, MID); addLod(t, t + '_f', MID, 1e9); for (const e of this.lod[t]) e.rel = true; addLod(t, t + '_s', 0, MASS && !PHONE ? 1e9 : SHADOW, false); }   // test tank: one reef, few colonies, full detail always (no tier switch to pop)   // rel: tiers go by how big the colony LOOKS (NEAR and MID are for a 1.4 m colony)
    for (let k = 0; k < CARPET_KINDS; k++) { addLod('carpet' + k, 'carpet' + k, 0, 14); addLod('carpet' + k, 'carpetFur' + k, 0, 8); }
    addLod('carpetL', 'carpetL', 0, VIEW); addLod('carpetL', 'carpetE', 0, VIEW);   // light carpet: ONE tier at every distance (no switch, no pop)   // old carpet: heavy (54 k + 200 k tentacle shells a copy) until rebuilt as a grown sheet
    // every other kind of thing: a copy is drawn only when it is in view (small things only nearby), and it casts its
    // shadow through a shadow-only twin that holds just the copies near the camera
    for (const type of Object.keys(this.meshes)) {
      if (this.lodMesh.has(type)) continue; const im = this.meshes[type];
      (this.lod[type] || (this.lod[type] = [])).push({ im, min: 0, max: VIEW, small: SMALL.has(type), cull: true, n: 0 }); this.lodMesh.add(type);
      if (!im.castShadow) continue;
      const sm = new THREE.InstancedMesh(im.geometry, shadowOnly, Math.min(im.instanceMatrix.count, 140)); sm.setColorAt(0, _c.set('#fff')); sm.count = 0; sm.frustumCulled = false; sm.castShadow = true; sm.receiveShadow = false;
      im.castShadow = false; scene.add(sm); this.meshes[type + '_s'] = sm; addLod(type, type + '_s', 0, MASS && !PHONE ? 1e9 : SHADOW, false);
    }
    // scan corals: per specimen a near mesh, its mirrored twin and one picture-card mesh (drawn after the solid reef: it
    // is the one material with a discard). No shadows from either tier (cards cast none, so the near tier does not either,
    // or the shadow would pop at the switch).
    this.scan = {};
    for (const kind in SCAN) this.scan[kind] = SCAN[kind].map((nm, v) => {
      const mk = (key, geo, mat, cap) => { const im = new THREE.InstancedMesh(geo, mat, cap); im.name = 'scan:' + key; im.setColorAt(0, _c.set('#fff')); im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; scene.add(im); this.meshes[key] = im; this.lodMesh.add(key); return im; };
      const MIDN = (MID_KINDS.has(kind) ? SCAN_TUNE.solidPool : SCAN_TUNE.midPool) && !NO_MID.has(kind) ? 800 : 1, e = { src: kind + v, near: mk(kind + v, dummy, shadowOnly, SCAN_NEAR), nearX: mk(kind + v + 'x', dummy, shadowOnly, SCAN_NEAR), mid: mk(kind + v + 'm', dummy, shadowOnly, MIDN), midX: mk(kind + v + 'mx', dummy, shadowOnly, MIDN), fade: mk(kind + v + 'f', dummy, shadowOnly, Math.max(SCAN_NEAR, MIDN)), fadeX: mk(kind + v + 'xf', dummy, shadowOnly, Math.max(SCAN_NEAR, MIDN)), card: mk(kind + v + 'c', new THREE.PlaneGeometry(2, 2), MASS ? NO_CARD : cardMaterial(nm.split('~')[0]), 800), h: 1 };
      e.card.renderOrder = 1; e.card.receiveShadow = false;
      grownLoads.push((PAINTED.has(nm.split('~')[0]) ? paintedParts(nm).then((r) => [r, r]) : Promise.all([scanParts(nm, new URLSearchParams()), scanParts(nm, new URLSearchParams(), true)])).then(([{ geo, mat }, f]) => { const gx = mirrored(geo); e.near.geometry = e.fade.geometry = geo; e.nearX.geometry = e.fadeX.geometry = gx; e.near.material = e.nearX.material = mat; e.fade.material = e.fadeX.material = f.mat; { const bb = geo.boundingBox, hh = bb.max.y - bb.min.y, ww = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z); e.h = ww > 4 * hh ? ww : hh; }   // flat things (sea star, w/h 7) rank by width: by height a 3 cm star stayed a card underfoot (a card of a flat thing stands up close). Every coral is under w/h 4, unchanged e.tris = geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3;
        if (ONE_MESH || !(MID_KINDS.has(kind) ? SCAN_TUNE.solidPool : SCAN_TUNE.midPool) || NO_MID.has(kind)) return;   // the fade meshes carry the MIDDLE geometry in the room (mid <-> card dissolve)
        return loadMid(nm).catch(() => null).then((m) => { if (!m) return; const mx = mirrored(m); e.mid.geometry = e.fade.geometry = m; e.midX.geometry = e.fadeX.geometry = mx; e.mid.material = e.midX.material = mat; e.midTris = m.index ? m.index.count / 3 : m.attributes.position.count / 3; }); }));
      return e;
    });
    this.photoReady = Promise.all([...grownLoads, ...Object.entries(SLAB).map(([type, id]) => fetch(`models/coral_${id}_geo.json`).then((r) => r.json()).then((d) => {
      const g = new THREE.BufferGeometry(), n = d.pos.length / 3;
      g.setAttribute('position', new THREE.Float32BufferAttribute(d.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(d.col || new Float32Array(n * 3).fill(1), 3));   // baked shading g.setAttribute('aSway', new THREE.Float32BufferAttribute(new Float32Array(n), 1));
      g.setIndex(d.idx); g.computeVertexNormals(); g.translate(0, -0.04, 0); g.computeBoundingSphere(); g.computeBoundingBox();
      const im = this.meshes[type]; im.geometry.dispose(); im.geometry = g;
    }))]).catch((e) => console.error('photo coral', e));
  }
  // scan corals (see SCAN_IN / SCAN_OUT): the scan, a cross-fade of scan and card, or the card. Instance colour r = the
  // share of pixels that mesh draws (fade meshes and cards dither against each other). A mirrored copy is stored with
  // its own matrix (mirrored geometry); its card gets that matrix with x turned round.
  fillScan(specs, vis, p, camera, dt = 1 / 60) {
    const tanH = Math.tan(camera.fov * Math.PI / 360), cand = [], T = specs.t || (specs.t = new Map()), seen = new Set();
    for (const sp of specs) for (const [src, mir] of [[sp.src, 0], [sp.src + 'x', 1]]) for (const t of vis) {
      const a = t.inst[src]; if (!a) continue;
      for (let i = 0; i < a.n; i++) {
        const o = i * 16, x = a.m[o + 12], y = a.m[o + 13], z = a.m[o + 14], s = Math.hypot(a.m[o], a.m[o + 1], a.m[o + 2]), d = Math.hypot(x - p.x, y - p.y, z - p.z);
        if (d > VIEW) continue;
        this.sph.center.set(x, y + s * 0.5, z); this.sph.radius = s * 1.4 + d * 0.12; if (!this.frustum.intersectsSphere(this.sph)) continue;
        const key = t.cx + ',' + t.cz + ',' + src + ',' + i;
        if (UNSEEN.on && sp.near && coralUnseen(this.unsee || (this.unsee = new Map()), key, (mir ? sp.nearX : sp.near).geometry, a.m, o)) continue;   // behind the rock or outside the picture (src/rockfield.js, phones)
        cand.push({ d, s, sp, mir, a, i, key, f: s * (sp.h || 1) / (2 * d * tanH) });
      }
    }
    cand.sort((u, w) => w.f - u.f);   // tallest on screen first (shared pool)
    const all = []; for (const sp of specs) all.push(sp.near, sp.nearX, sp.mid, sp.midX, sp.fade, sp.fadeX, sp.card);
    for (const im of all) im.count = 0;
    let tri = 0; for (const sp of specs) sp.used = 0;
    const put = (im, c, share, flip) => {
      if (im.count >= im.instanceMatrix.count) return false;
      const m = im.instanceMatrix.array, k = im.count * 16, A = c.a.m, o = c.i * 16, C = im.instanceColor.array, q = im.count * 3; let ch = false;
      for (let j = 0; j < 16; j++) { const v = flip && j < 3 ? -A[o + j] : A[o + j]; if (m[k + j] !== v) { m[k + j] = v; ch = true; } }
      const mg = c.a.c[c.i * 3 + 1]; const g_ = mg > 1.5 ? mg : share, sh_ = Math.fround(share), g2 = Math.fround(g_); if (C[q] !== sh_ || C[q + 1] !== g2 || C[q + 2] !== sh_) { C[q] = sh_; C[q + 1] = g2; C[q + 2] = sh_; ch = true; } if (ch) im.dirty_ = true; im.count++; return true;   // g > 1.5 = a composed colour form (2 + row), read by the scan shader
    };
    const SCAN_IN = scanIn(), SCAN_OUT = scanOut(), SCAN_FADE = scanFade(), SCAN_MAX = scanMax(), POOL = scanPool();   // read every frame: SCAN_TUNE can be changed live
    const MIDP = ONE_MESH || SQ.has('scanold') ? 0 : SCAN_TUNE.midPool + SCAN_TUNE.solidPool, MID_IN = SCAN_TUNE.mid, MID_OUT = MID_IN * SCAN_TUNE.back, used = [0, 0];
    if (MIDP) {   // three levels: T = 2 near; 0..1 = share of the middle mesh against the card (dissolve)
      for (const c of cand) {
        const f = c.f, prev = T.has(c.key) ? T.get(c.key) : null, st = SCAN_FADE > 0 ? Math.min(1, dt / SCAN_FADE) : 1; seen.add(c.key);
        if (c.sp.midTris && c.sp.used < SCAN_MAX && tri + (c.sp.tris || 20000) <= POOL && f > (prev === 2 ? SCAN_OUT : SCAN_IN)) {
          T.set(c.key, 2); c.sp.used++; tri += c.sp.tris || 20000; put(c.mir ? c.sp.nearX : c.sp.near, c, 1, false); continue;
        }
        if (!c.sp.midTris) {   // no middle mesh: the two-level scan <-> card dissolve
          const was = prev === null ? (f > SCAN_IN ? 1 : 0) : Math.min(1, prev), want = c.sp.used < SCAN_MAX && tri + (c.sp.tris || 20000) <= POOL && f > (was > 0 ? SCAN_OUT : SCAN_IN) ? 1 : 0;
          const t = want > was ? Math.min(1, was + st) : want < was ? Math.max(0, was - st) : was; T.set(c.key, t);
          if (t > 0) { c.sp.used++; tri += c.sp.tris || 20000; }
          if (t >= 1 && put(c.mir ? c.sp.nearX : c.sp.near, c, 1, false)) continue;
          if (t > 0 && put(c.mir ? c.sp.fadeX : c.sp.fade, c, t, false)) { put(c.sp.card, c, 1 - t, c.mir); continue; }
          put(c.sp.card, c, 1, c.mir); continue;
        }
        const mt = c.sp.midTris, pk = mt <= 1500 ? 1 : 0, on = used[pk] + mt <= (pk ? SCAN_TUNE.solidPool : MIDP) && f > (prev !== null && prev > 0 ? MID_OUT : MID_IN) ? 1 : 0;
        const was = prev === null ? on : Math.min(1, prev), t = on > was ? Math.min(1, was + st) : on < was ? Math.max(0, was - st) : was;
        T.set(c.key, t); if (t > 0) used[pk] += mt;
        if (t >= 1 && put(c.mir ? c.sp.midX : c.sp.mid, c, 1, false)) continue;
        if (t > 0 && put(c.mir ? c.sp.fadeX : c.sp.fade, c, t, false)) { put(c.sp.card, c, 1 - t, c.mir); continue; }
        put(c.sp.card, c, 1, c.mir);
      }
    } else for (const c of cand) {
      const f = c.f, was = T.has(c.key) ? T.get(c.key) : (f > SCAN_IN ? 1 : 0);   // first seen: no dissolve, just its state
      const want = c.sp.used < SCAN_MAX && tri + (c.sp.tris || 20000) <= POOL && f > (was > 0 ? SCAN_OUT : SCAN_IN) ? 1 : 0;
      const st = SCAN_FADE > 0 ? Math.min(1, dt / SCAN_FADE) : 1, t = want > was ? Math.min(1, was + st) : want < was ? Math.max(0, was - st) : was;
      T.set(c.key, t); seen.add(c.key);
      if (t > 0) { c.sp.used++; tri += c.sp.tris || 20000; }
      if (t >= 1 && put(c.mir ? c.sp.nearX : c.sp.near, c, 1, false)) continue;
      if (t > 0 && put(c.mir ? c.sp.fadeX : c.sp.fade, c, t, false)) { put(c.sp.card, c, 1 - t, c.mir); continue; }
      put(c.sp.card, c, 1, c.mir);
    }
    for (const k of T.keys()) if (!seen.has(k)) T.delete(k);
    for (const im of all) { im.visible = im.count > 0;
      // UPLOAD ONLY WHAT CHANGED (owner 2026-12-22: "Low framerate on phone"; tools/uploads.mjs): every coral mesh re-sent its whole 800-slot matrix + colour
      // buffer every frame (158 uploads, 1.7 MB a frame) although corals never move; half the script time, and iPhones stall on it. put() now marks a mesh
      // only when a value really differs, and only the slots ever used (hi_) are sent.
      if (!im.dirty_) continue; im.dirty_ = false; im.hi_ = Math.max(im.hi_ || 0, im.count);
      for (const [a, n] of [[im.instanceMatrix, 16], [im.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, im.hi_ * n); a.needsUpdate = true; } }
  }
  buildFloor(t) {
    const SEG = MASS && SAND_ROLL > 0 && Math.hypot((t.cx + 0.5) * CS - ROOM_C[0], (t.cz + 0.5) * CS - ROOM_C[1]) < CS * 0.71 + ROOM_SAND + 1.5 ? 80 : 40;   // 25 cm mesh where the mounds are
    const g = new THREE.BufferGeometry(), n = SEG + 1, pos = new Float32Array(n * n * 3), nrm = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), col = new Float32Array(n * n * 3), idx = [];
    const st = CS / SEG, x0 = t.cx * CS, z0 = t.cz * CS, floorAt = FAR ? (x, z) => sandY(x, z) + farBank(x, z, ROOM_C[0], ROOM_C[1], sandY) : sandY;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = x0 + i * st, z = z0 + j * st, y = floorAt(x, z), k = j * n + i;
      const dx = floorAt(x + 0.3, z) - y, dz = floorAt(x, z + 0.3) - y, l = Math.hypot(dx, 0.3, dz);
      pos.set([x, y, z], k * 3); nrm.set([-dx / l, 0.3 / l, -dz / l], k * 3); uv.set([x / 2, z / 2], k * 2);   // the scan's true size: 2 m
      col.set(sandTint(x, z), k * 3);   // soft light/dark and warm/cool drifts, so the tile never reads as a repeat
    }
    // NO SLITS (2026-12-31, owner: 'some seams appeared near the edges of the sand'): a fine tile (80 steps) beside a coarse one (40) had points between the coarse one's points, higher or lower than its straight edge: thin blue slits.
    // Every second point along the border of a fine tile now lies on the straight line between its neighbours, so all borders are the same line
    // 2027-01-01 (owner: 'seam is still visible in distant sand'): a point ON a line still rounds to a pixel beside it, so blue dashes stayed. Now each odd border point sits exactly on its even neighbour: both tiles use the very same points, nothing can open
    if (SEG === 80) for (let q = 1; q < SEG; q += 2) for (const [k, d] of [[q, 1], [SEG * n + q, 1], [q * n, n], [q * n + SEG, n]]) { const e = k - d; for (const [A, w] of [[pos, 3], [nrm, 3], [uv, 2], [col, 3]]) for (let c = 0; c < w; c++) A[k * w + c] = A[e * w + c]; }
    for (let j = 0; j < SEG; j++) for (let i = 0; i < SEG; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, this.sandMat); m.receiveShadow = true; if (FAR) m.renderOrder = 3;   /* after the reef: sand hidden behind rock and coral is not painted. main.js sets this once at the start; tiles built later missed it (2026-12-29) */ this.scene.add(m); return m;
  }
  // the REAL surface of the scan corals round a point as a set of cells (2026-12-22, src/clownhome.js): the hull circle of the white bush covered the whole
  // clownfish anemone and refused every route
  voxNear(x, z, rad, cell) {
    const S = new Set(), cx = Math.floor(x / CS), cz = Math.floor(z / CS), done = new Set();
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const t = tileAt(cx + i, cz + j); if (!t || done.has(t)) continue; done.add(t);
      for (const sp of Object.values(this.scan).flat()) for (const [src, im] of [[sp.src, sp.near], [sp.src + 'x', sp.nearX]]) { const a = t.inst[src], P = im.geometry.attributes.position; if (!a || !P) continue;
        for (let k = 0; k < a.n; k++) { const m = a.m.subarray(k * 16, k * 16 + 16); if (Math.hypot(m[12] - x, m[14] - z) > rad + 1) continue;
          for (let v = 0; v < P.count; v++) { const X = P.getX(v), Y = P.getY(v), Z = P.getZ(v), wx = m[0] * X + m[4] * Y + m[8] * Z + m[12], wz = m[2] * X + m[6] * Y + m[10] * Z + m[14]; if (Math.abs(wx - x) > rad || Math.abs(wz - z) > rad) continue;
            S.add(Math.floor(wx / cell) + ',' + Math.floor((m[1] * X + m[5] * Y + m[9] * Z + m[13]) / cell) + ',' + Math.floor(wz / cell)); } } } }
    return S;
  }
  addShelf() { const S = shelf(), R = ROCK_M.find((m) => m.name === 'terrace') || ROCK_M[1]; if (!S || !R) return null; const m = shelfMesh(THREE, S, R.material, PHONE); ROCK_M.push(m); this.scene.add(m); console.log('shelf', S.B.length, 'corals', m.geometry.index.count / 3, 'tris'); return m; }
  scaleOf(src) { let k = 0; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const t = tileAt(i, j), a = t && t.inst[src]; if (a) for (let q = 0; q < a.n * 16; q += 16) k = Math.max(k, Math.hypot(a.m[q], a.m[q + 1], a.m[q + 2])); } return k; }   // the biggest copy of a kind in the whole reef (src/phlod.js)
  // budget = how many floor tiles may be built this frame
  update(camera, budget = 1, dt = 1 / 60) {
    const cx = Math.floor(camera.position.x / CS), cz = Math.floor(camera.position.z / CS);
    let pending = 0;
    for (let r = 0; r <= RAD; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
      if (FAR) { const bx = (cx + i) * CS, bz = (cz + j) * CS; if (Math.hypot(Math.max(bx - ROOM_C[0], 0, ROOM_C[0] - bx - CS), Math.max(bz - ROOM_C[1], 0, ROOM_C[1] - bz - CS)) > FAR_B + 0.3) continue; }   // wholly melted into the water: the water paints it
      const k = (cx + i) + ',' + (cz + j);
      if (!this.floors.has(k)) { if (budget > 0) { this.floors.set(k, this.buildFloor(tileAt(cx + i, cz + j))); budget--; } else pending++; }
    }
    for (const [k, m] of this.floors) {
      const [a, b] = k.split(',').map(Number);
      if (Math.abs(a - cx) > RAD + 1 || Math.abs(b - cz) > RAD + 1) { this.scene.remove(m); m.geometry.dispose(); this.floors.delete(k); }
    }
    if (this.frame++ % 4 === 0) this.fill(camera, cx, cz);
    if (this.vis) { camera.updateMatrixWorld(); this.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); this.frustum.setFromProjectionMatrix(this.pm); this.fillScan(this.scanAll || (this.scanAll = Object.values(this.scan).flat()), this.vis, camera.position, camera, dt); }   // one shared near pool   // every frame: the dissolve runs in time
    return pending;
  }
  fill(camera, cx, cz) {
    this.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); this.frustum.setFromProjectionMatrix(this.pm);
    const vis = [], far = new Set(); let sig = '';
    for (let i = -RAD - 1; i <= RAD + 1; i++) for (let j = -RAD - 1; j <= RAD + 1; j++) {
      const t = tileAt(cx + i, cz + j);
      if (t.box.distanceToPoint(camera.position) > VIEW || !this.frustum.intersectsBox(t.box)) continue;
      vis.push(t); const fr = t.box.distanceToPoint(camera.position) > this.farDist; if (fr) far.add(t); sig += t.cx + ',' + t.cz + (fr ? 'f;' : ';');
    }
    const changed = sig !== this.sig, p = camera.position; this.sig = sig; camera.getWorldDirection(_n);
    if (changed || this.lp.distanceToSquared(p) > 0.25 || this.ld.dot(_n) < 0.996) {   // moved 0.5 m or turned ~5 deg: re-pick tiers
      this.lp.copy(p); this.ld.copy(_n);
      for (const src in this.lod) {
        const L = this.lod[src]; for (const e of L) e.n = 0;
        for (const t of vis) {
          const a = t.inst[src]; if (!a) continue;
          for (let i = 0; i < a.n; i++) {
            const o = i * 16, x = a.m[o + 12], y = a.m[o + 13], z = a.m[o + 14], s = Math.hypot(a.m[o], a.m[o + 1], a.m[o + 2]), d = Math.hypot(x - p.x, y - p.y, z - p.z);
            let seen = -1;
            for (const e of L) {
              const dd = e.rel ? d * 1.4 / s : d; if (dd < e.min || dd >= (e.small ? this.farDist : e.max) || d > VIEW || e.n >= e.im.instanceMatrix.count) continue;
              if (e.cull) { if (seen < 0) { this.sph.center.set(x, y + s * 0.5, z); this.sph.radius = s * 1.4 + d * 0.12; seen = this.frustum.intersectsSphere(this.sph) ? 1 : 0; } if (!seen) continue; }
              e.im.instanceMatrix.array.set(a.m.subarray(o, o + 16), e.n * 16); e.im.instanceColor.array.set(a.c.subarray(i * 3, i * 3 + 3), e.n * 3); e.n++;
            }
          }
        }
        for (const e of L) { e.im.count = e.n; e.im.instanceMatrix.needsUpdate = true; e.im.instanceColor.needsUpdate = true; }
      }
    }
    this.vis = vis;
    if (!changed) return;
    for (const type in this.meshes) {
      if (this.lodMesh.has(type)) continue;
      const im = this.meshes[type], cap = im.instanceMatrix.count; let n = 0;
      for (const t of vis) {
        const a = t.inst[SAME[type] || type]; if (!a || (far.has(t) && SMALL.has(type))) continue;
        const k = Math.min(a.n, cap - n); if (k <= 0) break;
        im.instanceMatrix.array.set(k === a.n ? a.m : a.m.subarray(0, k * 16), n * 16);
        im.instanceColor.array.set(k === a.n ? a.c : a.c.subarray(0, k * 3), n * 3); n += k;
      }
      im.count = n; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
    }
  }
}
