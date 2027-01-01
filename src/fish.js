// Fish: one instanced mesh per species, each fish steering on its own around the reef.
import { slim } from './slim.js';
import * as THREE from 'three';
import { buildFishGeometry, fishSteps, fishTextures } from './fishkit.js';
import { geoKey } from './phlod.js';
import { SPECIES } from './species.js';
import { pure, underwater, U as UW } from './water.js';
import { floorY, sandY, clustersNear, rocksAt, fishFloor, caveGap, caveSpots, caveMouth, bommiePlacement, bommieTop, sandNet, BOM_TOP } from './world.js';
import { buildRockField, fieldReady, rockDist, rockOut } from './rockfield.js';
import { startTour, exitTour, tourStep, caveDirector } from './cavetour.js';
import { PHONE, shrinkTex } from './phone.js';
import { REEF } from './reefdesign.js';
import { clownHome, rankClowns } from './clownhome.js';
import { water, settle, goldie, callClient, client, cleaner, firefish } from './newfish.js';   // 2026-12-22: goldie harems, cleaning station, firefish
import { gape } from './mouth.js';   // moving mouths
import { gaze, EYES } from './eyes.js';   // moving eyes
import { LIFE, nextLeg, social, pickStep, siteHold, rollTo, clamStop } from './lives.js';   // 2026-12-23: feeding, resting, pairs, chases per species
const reefAt = (q) => { const B = bommiePlacement(), a = B.a + Math.atan2(q[0], q[1]), r = Math.hypot(q[0], q[1]); return [B.x + Math.sin(a) * r, B.z + Math.cos(a) * r]; };   // reef design x, z -> world x, z
const CLOWN_THRU = typeof location !== 'undefined' && new URLSearchParams(location.search).get('clownrock') === '0';   // A/B: routes that do not know the rock's sides
const CLOWN_OLD = typeof location !== 'undefined' && new URLSearchParams(location.search).get('clownold') === '1';   // ?clownold=1: the old random drifting (A/B)

const ROOM = typeof window !== 'undefined' && (!!window.MASS || new URLSearchParams(location.search).has('mass'));   // = world.js MASS (not imported: world.js imports this file)
// PRISM SCALES IN REEF ROOM 2 (owner 2026-12-29, after the three-fish trial: 'so do all the shimmering fish'): wrasses, parrotfish, angels, damsels, the shiny planktivores. Strength, layer nm, spread nm, light inside the scale.
// Left out because their real skin does not shimmer: cowfish + boxfish (armour), mandarin (slime, no scales), lionfish, grouper, hawkfish, triggers, tangs (naso, sailfin too), puffer (no scales), batfish, sweetlips, clownfish. ?prism=0 = off, ?prism=k = all x k.
const PRISM2 = { birdwrasse: [0.8, 470, 75, 0.55], coris: [0.55, 455, 80, 0.5], napoleon: [0.55, 460, 80, 0.5], chromis: [0.6, 475, 70, 0.5], trevally: [0.35, 470, 80, 0.4], kasmira: [0.2, 440, 75, 0.35], squirrel: [0.12, 430, 60, 0.3], parrot: [0.8, 440, 80, 0.6], moonwrasse: [0.85, 455, 80, 0.6], xmaswrasse: [0.85, 450, 80, 0.6], tusk: [0.6, 450, 75, 0.5], cleaner: [0.5, 470, 60, 0.5], bluedamsel: [1.3, 475, 70, 0.6], humbug: [0.4, 465, 70, 0.4], queenangel: [0.9, 440, 85, 0.6],
  emperor: [0.6, 455, 80, 0.5], french: [0.7, 445, 85, 0.5], regal: [0.6, 445, 80, 0.5], blueface: [0.8, 450, 85, 0.6], flame: [0.5, 435, 75, 0.5], bicolor: [0.28, 455, 80, 0.3], goldief: [0.38, 430, 75, 0.45], goldiem: [0.75, 430, 80, 0.6], gramma: [0.65, 440, 75, 0.6], banggai: [0.6, 460, 80, 0.5],
  /* the forty (2026-12-31); none on triggers, tangs, groupers, drum, puffer, filefish: their skin does not shimmer */ auriga: [0.3, 450, 75, 0.35], saddleback: [0.35, 450, 80, 0.4], pyramid: [0.3, 455, 75, 0.35], redfin: [0.3, 440, 75, 0.35], raccoon: [0.25, 440, 75, 0.3], ornate: [0.3, 450, 75, 0.35], coralbeauty: [0.8, 440, 85, 0.55], lemonpeel: [0.3, 450, 75, 0.35], majestic: [0.7, 445, 85, 0.5], koran: [0.6, 455, 85, 0.5], yellowbar: [0.75, 445, 85, 0.55], rockbeauty: [0.35, 445, 75, 0.35], sixbar: [0.8, 460, 80, 0.6], checker: [0.7, 465, 75, 0.55], sixline: [0.8, 440, 80, 0.6], bulletparrot: [0.85, 450, 80, 0.6], soldier: [0.25, 435, 70, 0.4], sergeant: [0.6, 470, 75, 0.5], threespot: [0.5, 455, 80, 0.45], pajama: [0.45, 455, 80, 0.4], porkfish: [0.35, 455, 75, 0.4], frenchgrunt: [0.35, 455, 75, 0.4], goatfish: [0.45, 455, 80, 0.45], bigeye: [0.5, 465, 80, 0.45], lookdown: [0.75, 470, 85, 0.5], goldtrevally: [0.4, 460, 80, 0.4] };
const PQ_ = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('prism') : null;
const prismOf = (sp) => { const p = sp.prism || (typeof window !== 'undefined' && window.REEF2 && PRISM2[sp.id]); if (!p || PQ_ === '0') return null; const k = !sp.prism && +PQ_ > 0 ? +PQ_ : 1; return new THREE.Vector4(p[0] * k, p[1], p[2], p[3]); };
export const FISH_SCALE = ROOM ? +(new URLSearchParams(location.search).get('fishscale') || 1.4) : 1.3, FAR = 44;   // round 13 (owner 2026-11-18: "the fish should be a bit bigger relative to the coral? Seems that way in the vid"): MEASURED on ref/frames/t16 vs ours: median fish / sea-fan height 0.33 vs 0.22, / white-bush width 0.37 vs 0.29, emperor / fan 0.56 vs 0.37 -> x1.3-1.5, mean 1.4. ?fishscale= (was 1.0 =   // Reef Room (ROOM.md step 4; owner: corals dominant, fish smaller if needed): fish at their REAL adult length (species.js), not x1.3
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YZX'), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sph = new THREE.Sphere();

const _n = [0, 0, 0], floorIn = (x, z, y) => { const v = fishFloor(x, z, y); return v > y + 0.1 ? sandNet(x, z) : v; };   // the floor under a fish; a wall it is touching is not a floor
const wrap = (a) => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
const R = Math.random;
const BREATHE = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('breathe') || 1);   // gill opening x this; ?breathe=0 = off
const FISH_LITE = typeof location !== 'undefined' && new URLSearchParams(location.search).get('fishlite') === '1';   // ?fishlite=1: the light mesh everywhere (solo A/B of the far tier)
const FISH_BUMP_PC = typeof location === 'undefined' || new URLSearchParams(location.search).get('fishbump') !== '2048';
const FISH_TEX_PHONE = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('fishtex') || (PHONE ? '1280,1024' /* 2026-12-29: the twenty newer fish have 1280 / 1024 phone pictures; the old limits re-drew all 40 on canvases, ~100 MB of the iPhone's small canvas budget, never let go */ : '2048,1024'))   /* PHONE LOAD (2026-11-24, owner: '1 1/2 minutes to load on phone'): phone colour skins 1024 (uploads were ~5 s of a 4x-slowed iPhone load; a fish on a phone screen is < ~400 px) */.split(',').map(Number);
// TANK FISH COUNT (owner 2026-11-18: "How about if we cut the number of fish Im thinking there are too many anyway", after the phone held 30 fps):
// 63 -> 32 in the Reef Room, every species kept, schools kept as small groups, clowns in 3 pairs. species.js counts stay for the old pages.
// ?fishk=<x> scales these (1 = this table).
const ROOM_FISH = typeof window !== 'undefined' && window.MASS ? { emperor: 3, french: 2, regal: 3, clown: 6, bluetang: 5, powderblue: 3, yellowtang: 6, longnose: 5 /* x 0.75 = 4 = two pairs */, copperband: 2, clowntrigger: 1, humbug: 7 /* x 0.75 = 5: a group over one coral */, gramma: 3, bluedamsel: 5, lionfish: 2, goldief: 13, goldiem: 3, cleaner: 3, firefish: 3, queentrigger: 2, queenangel: 2, blueface: 2 } : null;   // (x ROOM_FISH_K: 10 + 2 goldies, 2 cleaners, 2 firefish)   // 2026-11-20 owner: "put all the new fish we have into the regular tank" (the 5 built of the next 8; small counts, owner cut the room to 32 fish on 2026-11-18 as too many: now 44)
const ROOM_FISH_K = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('fishk') || 0.75);   // 2026-11-22: reef x0.65 -> 46 fish crowded it; 0.75 keeps the old fish-per-reef density (~35)
const bodyY = (g) => {   // the body shell's height range (aSheet.x > 0.5), for the top light: the whole box held the fin sheet and pushed the body into its top half
  const P = g.attributes.position, S = g.attributes.aSheet; let lo = 1e9, hi = -1e9;
  for (let i = 0; i < P.count; i++) if (!S || S.getX(i) > 0.5) { const y = P.getY(i); if (y < lo) lo = y; if (y > hi) hi = y; }
  return new THREE.Vector2(lo < hi ? lo : -0.3, lo < hi ? hi : 0.3);
};
const FACE_K = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('face') || 1.6);   // ?face=0: no reef-face legs (A/B). 1 -> 1.6 (owner 2026-11-22: "still a huge majority of fish that are over the corral and not in front/back")
// LOW_K (same day): share of forage legs that go to a colony low on the reef (flank / foot, base under the crown) instead of one on the crown
const BLUE_TRIP = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('bluetrip') || 0.4);   // x each fish's share of open-water legs
const DESC_MIN = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('descmin') || 0.3);   // rad, flattest a tank descent leg may be
const LOW_K = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('lowk') || 0.8);
const BLUE_H = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('blueh') || 0.4);   // height of the open-water band over the reef, x the old one (rock x0.65); ?blueh=
const LITE_AT = typeof location !== 'undefined' && +new URLSearchParams(location.search).get('liteat') || (PHONE ? 1 / 4 : 1 / 6);   // a fish shorter than this share of the screen height draws the light mesh; phones 1/4 (2026-12-22: fish = a third of the phone's drawing time)
const FAR_TIER = typeof location === 'undefined' || new URLSearchParams(location.search).get('fishfar') !== '0';   // ?fishfar=0 = every fish at full detail (A/B)
const bandOf = (f) => { const L = LIFE[f.sp.id]; return L && L.band ? L.band * f.size + 0.05 : 0; };   // rock-hugging fish: how close over the floor they may swim (the usual band = 0.55-0.65 m, ~3 body lengths for a regal)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// CAVE RESIDENTS (owner 2026-11-24: "you told me some fish naturally swim in caves. in that case lets have those fish hang out in an around the
// cave, and other fish only go into the cave occasionally"). Royal gramma: FishBase "found in caves and under ledges"; red lionfish: rests in caves
// and crevices by day, hunts in the open at dusk (FishBase / NOAA lionfish profile). Residents: a cave trip on CAVE_RES[0] of their legs, long
// stays inside, and between trips they hover in front of the mouth (only CAVE_RES[1] of legs go elsewhere, within CAVE_RES[2] m to either side
// of the mouth). Every other fish: the old size-based trip odds x CAVE_VISIT (0.25: now and then). ?cavefish=a,b ?caveres=trip,away,half ?cavevisit=
const CAVE_FISH = new Set((typeof location !== 'undefined' && new URLSearchParams(location.search).get('cavefish') || 'gramma,lionfish').split(','));
const CAVE_RES = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('caveres') || '0.55,0.12,0.9').split(',').map(Number);
const FISH_HEAD = typeof location === 'undefined' || new URLSearchParams(location.search).get('fishhead') !== '0';
const CAVE_RING = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('cavering') || '0.4,0.03').split(',').map(Number);   // caveY: clearance ring radius = a BL + b m
const CAVE_VISIT = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('cavevisit') || 0.25);

// How each kind of fish gets about. Any key can be overridden per species in species.js (swim: { mode, ... }).
//  k: body wave number (6.3 = one full wave on the body), env: body fraction where the bend starts, opp: dorsal/anal ripple in opposite phase
//  flare: pectoral rest angle, flap: share of the pectoral stroke that is up-and-down, pecDrive: cruise thrust from the pectorals (0..1)
//  pecAmp / pecIdle: stroke size rowing / resting, pecF: pectoral beats per tail-beat period, pause: length of the glide between rowing spells
//  kick: tail burst starts when speed falls below kick x wanted speed, coast: glide time after a burst (s), drag: speed lost per second gliding
//  idleBeat: tail beat kept up between bursts, turnTail: tail used in turns, fmul: beat frequency scale, bob: bobbing, jitter: heading fidget
const MODES = {
  row:    { k: 4.5, env: 0.55, opp: 0, flare: 0.06, flap: 0.45, pecDrive: 1, pecAmp: 1, pecIdle: 0.1, pecF: 0.7, pause: 1, kick: 0.5, coast: 0.8, drag: 0.5, idleBeat: 0.3, turnTail: 1, fmul: 1, bob: 0, jitter: 0 },
  flap:   { k: 4.2, env: 0.6, opp: 0, flare: 0.04, flap: 1, pecDrive: 1, pecAmp: 1.15, pecIdle: 0.08, pecF: 0.8, pause: 0.7, kick: 0.5, coast: 0.8, drag: 0.45, idleBeat: 0.25, turnTail: 0.8, fmul: 1, bob: 0, jitter: 0 },
  balist: { k: 4, env: 0.62, opp: 1, flare: 0.1, flap: 0.2, pecDrive: 1, pecAmp: 0.35, pecIdle: 0.2, pecF: 0.9, pause: 0, kick: 0.4, coast: 1.5, drag: 0.4, idleBeat: 0.15, turnTail: 0.5, fmul: 0.9, bob: 0, jitter: 0 },
  wag:    { k: 6.3, env: 0.22, opp: 0, flare: 0.14, flap: 0.3, pecDrive: 0.25, pecAmp: 0.9, pecIdle: 0.6, pecF: 1.1, pause: 0.3, kick: 0.92, coast: 0.12, drag: 0.7, idleBeat: 0.38, turnTail: 0.4, fmul: 1.15, bob: 1, jitter: 0.9 },
  hover:  { k: 5.5, env: 0.45, opp: 0, flare: 0.2, flap: 0.25, pecDrive: 0.8, pecAmp: 0.45, pecIdle: 0.35, pecF: 0.45, pause: 0.5, kick: 0.4, coast: 1.2, drag: 0.6, idleBeat: 0.2, turnTail: 0.6, fmul: 0.8, bob: 0.4, jitter: 0 },
};

// FISH FIX (2026-12-28, builds/fishfix/PLAN.md; owner: 'fix all the fish. i want excellence'). Numbers over the ones in species.js / tenspecies.js, read off real clips frame by frame:
//  ANGELFISH (french_macul_4762.webm 12.5-15.5 s, Pomacanthus maculosus): body behind the ribs never folds, only stalk + fan swing; the fan is never hidden (narrowest ~0.55 of its width = ~45-50 deg at the
//   tip), no two sweeps alike. Ours bent from 0.6 of the body and swung to 71 deg (emperor), 38-42 (others). Side-fin strokes there 0.50 / 0.73 / 0.97 s apart = 26 % spread; ours 2 %.
//  BUTTERFLYFISH (bfly_lineolatus4683.webm 5.5-8.5 s): body rigid, tail flicks ~2.6 a second all the time while cruising; ours was switched off (idleBeat 0 = 'one pose for 5 s').
//  TAIL SWIMMERS (goldies ...): one beat carries a fish ~0.65 of its length (Bainbridge 1958, the rule already used for the pace) -> stride; ours ran up to 9 beats a second and flipped 66 deg in one frame.
//  WRASSES, PARROTFISH: lift-based flapping, stroke plane ~20 deg off vertical (Walker & Westneat 1997): down with the fin opening, up with it closing, not a circle -> flap < 0.
//  ESTIMATES (no clip): sweetlips / grouper slow idle tail, travel tilt limit.   ?fishfix=0 = as before.
const FARSTEP = typeof location === 'undefined' || new URLSearchParams(location.search).get('farstep') !== '0';
export const FISHFIX = typeof location === 'undefined' || new URLSearchParams(location.search).get('fishfix') !== '0';
const ANGEL = { env: 0.78, amp: 0.9, k: 1.2 }, BFLY = { env: 0.78, amp: 0.95, k: 1.2, idleBeat: 0.9, tailF: 2.4 }, WAVE = { stride: 0.65, env: 0.3, turnBend: 0.4, bendMax: 0.95, yawEase: 3.5 };
const SWIM2 = { emperor: { ...ANGEL, amp: 1.1 }, french: ANGEL, regal: ANGEL, queenangel: ANGEL, blueface: ANGEL, flame: ANGEL, bicolor: ANGEL,
  copperband: BFLY, longnose: BFLY, masked: BFLY, banner: BFLY, moorish: { ...BFLY, idleBeat: 0.7 }, clown: { amp: 0.9, env: 0.4, k: 2.5 },
  goldief: WAVE, goldiem: WAVE, tusk: { flap: -1 }, parrot: { flap: -1 }, moonwrasse: { flap: -1 }, xmaswrasse: { flap: -1 }, cleaner: { flap: -0.6 }, boxfish: { pitchMax: 0.2 }, cowfish: { pitchMax: 0.2 },
  sweetlips: { idleBeat: 0.3 }, miniata: { idleBeat: 0.18 } };

// The look every fish gets (species may override with look: [...]): front fill light, saturation, gamma (below 1 lifts), fin translucency.
// Set against the reference video, not against the source photo: its fish are high-key and richly coloured.
export const LOOK = [0.55, 1.35, 0.8, 0.6];
// Fin flex when a species has no measured swim.fins yet: nearly stiff dorsal and anal, a moderately supple tail.
// This is the SAFE value, not a guess at the truth: a species only gets more after its motion sheet shows it in footage.
const FINS = [0.15, 0.15, 0.5];

// photo skins (tools/trace.py): the picture itself, alpha in the PNG, bump red = relief, green = roughness
// HALF SKINS ON COMPUTERS TOO (2026-12-31, owner: 'lots of stuttering now on the computer'): with 53 kinds the page took 1.1 GB of the 2 GB card, other programs ~0.9: full = freezes. A 2048 skin only shows on a fish longer than ~520 points on
// screen; below that the chip reads the 1024 copy anyway. src/fullskin.js brings the full one for the few that are seen that large. ?halfskin=0 = every skin full
const HQ = new URLSearchParams(typeof location !== 'undefined' ? location.search : ''); export const HALFSKIN = !PHONE && typeof window !== 'undefined' && !!(window.REEF2 || window.WRECK) && !['halfskin', 'pcpack', 'astc'].some((k) => HQ.get(k) === '0');
// WHO IS NEAR WHOM (2026-12-31): every fish asked every other one three times a frame (84 x 84 x 3 = the largest part of the script, ~1 ms). Now every fourth frame a list of those that could touch it soon (their reach + 0.35 m, more
// than two fish close in four frames); the rules themselves still work with the exact distances every frame
export function nearLists(S, ALL) { const n = ALL.length; if (S.nbN === n && (S.nbT = (S.nbT + 1) % 4)) return; S.nbN = n; S.nbT = 0; if (!S.nbA || S.nbA.length < n * 4) S.nbA = new Float64Array(n * 4 + 64); const A = S.nbA; for (let i = 0; i < n; i++) { const f = ALL[i], p = f.pos; A[i * 4] = p.x; A[i * 4 + 1] = p.y; A[i * 4 + 2] = p.z; A[i * 4 + 3] = f.size * 0.75; (f.nb ||= []).length = 0; }
  for (let i = 0; i < n; i++) { const x = A[i * 4], y = A[i * 4 + 1], z = A[i * 4 + 2], r = A[i * 4 + 3] + 0.41; for (let j = i + 1; j < n; j++) { const k = j * 4, R = r + A[k + 3], dx = x - A[k]; if (dx > R || dx < -R) continue; const dz = z - A[k + 2]; if (dz > R || dz < -R) continue; const dy = y - A[k + 1]; if (dy > R || dy < -R) continue; ALL[i].nb.push(ALL[j]); ALL[j].nb.push(ALL[i]); } } }
export async function photoTextures(sp, renderer) {
  const L = new THREE.TextureLoader();
  const [map, bumpMap] = await Promise.all([L.loadAsync(`models/${sp.id}.png`), L.loadAsync(`models/${sp.id}_bump.png`)]);
  { const [km, kb] = FISH_TEX_PHONE; if (PHONE && km < 2048) shrinkTex(map, km); if (HALFSKIN) shrinkTex(map, 1024); if (kb < 2048 && (PHONE || FISH_BUMP_PC)) shrinkTex(bumpMap, kb); }   // relief maps 1024 on the PC too (owner 2026-11-24: 'on computer ... slight stutters or pauses': textures 847 MB vs PERF.md's 600 MB budget on the 2 GB P620; 14 fish relief maps 2048 -> 1024 = -230 MB; colour skins stay 2048). ?fishbump=2048 = old   // ?fishtex=map,bump (phones). 2026-11-18 (owner: "Fish are very blurry", after the adaptive sharpness): colour skins back to 2048 on phones (the side picture spans ~1740 texels, ~870 at 1024: soft once a fish fills the width at ratio 2-2.25); relief stays 1024. Phone textures 135 -> 263 MB (memcheck --phone; the round 15 freeze was 387 MB + a 326 MB heap)   // round 15 (iPhone froze at loading / went black): 2048 skins x2 per species = ~170 MB of GPU memory; phones get 1024 (a quarter)
  map.colorSpace = THREE.SRGBColorSpace;
  for (const t of [map, bumpMap]) { t.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
  let topMap = null;   // back skin (tools/top_skin.py): only species whose json has "back"
  if (sp.photoData && sp.photoData.back) topMap = await L.loadAsync(`models/${sp.id}_top.png`).catch(() => { console.warn('no top view', sp.id); return null; });   // 2026-12-28: goldief_top was never uploaded and this one picture held the whole tank on the loading screen; without it the fish wears its side skin
  if (topMap) { topMap.colorSpace = THREE.SRGBColorSpace;
    topMap.anisotropy = map.anisotropy; topMap.generateMipmaps = true; topMap.minFilter = THREE.LinearMipmapLinearFilter; }
  return { map, alphaMap: null, bumpMap, topMap };
}

const OK = () => (typeof window !== 'undefined' && window.MASS_DBG ? window.MASS_DBG.ok : null);
// SOFT CORALS ARE SOLID FOR FISH TOO (2026-12-28, tools/fishcoral.mjs: tangs fed right through the bubble corals and the clownfish host, a banner fish swam through a leather coral; 0 hits on hard corals): their real boxes
// join the list a fish steers round, stops at and does not feed on. Clownfish: not at the host. Only Reef Room 2 calls softFish().
const SOFTF = []; let sfO = null, sfN = -1, sfL = null, sfC = null; const OKF = (nest) => { const o = OK(); if (!o || !SOFTF.length) return o; if (o !== sfO || o.length !== sfN) { sfO = o; sfN = o.length; sfL = o.concat(SOFTF); sfC = o.concat(SOFTF.filter((q) => q[5] !== 'host')); } return nest ? sfC : sfL; };
export function softFish(scene) { const B = new THREE.Box3(), s = new THREE.Vector3(), c = new THREE.Vector3(); SOFTF.length = 0; sfO = null; scene.updateMatrixWorld(true);
  scene.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || !/^(leatherbody|xentrunk|bta|hostbody|clam)$/.test(o.name)) return; B.setFromObject(o); B.getSize(s); B.getCenter(c); const r = (s.x + s.z) / 4; if (r > 0.05 && r < 1.2) SOFTF.push([c.x, c.z, r * 0.85, r, s.y, o.name === 'hostbody' ? 'host' : 'soft', B.min.y]); }); return SOFTF; }
const hullR = (o, y) => { const t = Math.min(1, Math.max(0, ((y - o[6]) / Math.max(o[4], 0.05) - 0.25) / 0.2)); return o[2] + (o[3] - o[2]) * t * t * (3 - 2 * t); };   // as doccam.js: radius blends base -> crown with height (no step)   // kept colonies of the room (world.js)
// A FISH IS DRAWN WHOLE OR NOT AT ALL (v269, owner's iPhone, third time: 'Ghost fish. Fix.'). The see-through fins used to be a second draw of the whole fish; on his phone that draw showed up
// without its body. Giving it its own buffers (v257) did not cure it. Now body and fins are ONE draw: the fin triangles stand in the list twice, first for their solid pixels, then (the copy, marked in
// aSheet.x: -3 = centre sheet, -2 = side fin) for their see-through ones. No part can be missing or in another place, and a phone runs the points of each fish once instead of twice.
function addFilm(g) {
  g.userData.geoKey = geoKey(g);   // phlod.bin knows the shape by its original points
  const S = g.attributes.aSheet, n = S.count, map = new Int32Array(n).fill(-1), src = []; for (let i = 0; i < n; i++) if (S.getX(i) < 0.5) { map[i] = n + src.length; src.push(i); }
  for (const k in g.attributes) { const a = g.attributes[k], z = a.itemSize, A = new a.array.constructor((n + src.length) * z); A.set(a.array); src.forEach((s, j) => { for (let c = 0; c < z; c++) A[(n + j) * z + c] = a.array[s * z + c]; }); g.setAttribute(k, new THREE.BufferAttribute(A, z, a.normalized)); }
  const T = g.attributes.aSheet; for (let j = 0; j < src.length; j++) T.setX(n + j, T.getX(n + j) - 2);
  const film = g.userData.film = (L) => { const o = []; for (let i = 0; i < L.length; i += 3) if (map[L[i]] >= 0 && map[L[i + 1]] >= 0 && map[L[i + 2]] >= 0) o.push(map[L[i]], map[L[i + 1]], map[L[i + 2]]); return o; };
  const I = Array.from(g.index.array); g.userData.n0 = I.length; g.setIndex(I.concat(film(I)));
}
export class FishSystem {
  constructor(scene, renderer) { this.scene = scene; this.renderer = renderer; this.groups = []; this.all = []; this.tankYaw = 0; this.blue = 0; }

  async build(onProgress, only) {   // only: build just this species id (capture tool), or a filter function (tank page)
    // PHONE LOAD (2026-11-24, owner: "load time on phone getting too long, more than a minute"; tools/phonetime.mjs: fish 23 s of 54 s):
    // every species' json + skins were fetched one after another inside the loop. Now all downloads start at once; the loop only waits
    // for the one it builds next.
    const want = (sp) => !only || (typeof only === 'function' ? only(sp) : sp.id === only), pre = {};
    for (const sp of SPECIES) if (want(sp) && sp.photo) pre[sp.id] = (sp.photoData ? Promise.resolve(sp.photoData) : fetch(`models/${sp.id}.json`).then((r) => r.json())).then((d) => { sp.photoData = d; return photoTextures(sp, this.renderer); });
    for (let si = 0; si < SPECIES.length; si++) {
      if (only && (typeof only === 'function' ? !only(SPECIES[si]) : SPECIES[si].id !== only)) continue;
      const sp = SPECIES[si], n = window.ROOM_COUNTS && window.ROOM_COUNTS[sp.id] ? window.ROOM_COUNTS[sp.id] /* Reef Room 2 with all 41 kinds: exact numbers (mass2.html) */ : ROOM_FISH && ROOM_FISH[sp.id] !== undefined ? Math.max(1, Math.round(ROOM_FISH[sp.id] * ROOM_FISH_K)) : sp.beh.count;
      const tx = sp.photo ? await pre[sp.id] : fishTextures(sp, this.renderer), it = this.groupSteps(sp, n, tx); let r; do r = it.next(); while (!r.done); const g = r.value;
      if (FISHFIX) pure(g.im.material);
      this.scene.add(g.im); this.all.push(...g.fish);
      this.groups.push(g);
      if (onProgress) onProgress((si + 1) / SPECIES.length, sp.name);
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  // one kind: shape, skin and its fish, in small steps, not yet in the tank
  *groupSteps(sp, n, tx) {
    const geo = yield* fishSteps(sp, FISH_LITE);
      const sw = FISHFIX && SWIM2[sp.id] ? (sp.swim = { ...sp.swim, ...SWIM2[sp.id] }) : sp.swim || {}, md = { ...MODES[sw.mode || 'row'], ...sw };
      // see-through fins, measured from footage (motion/<id>.md -> species finOpacity): fins draw in a second, blended pass
      const fo = sp.finOpacity, pl = sp.photoData && sp.photoData.pectoral ? sp.photoData.pectoral.len : (sp.pectoral && sp.pectoral.len) || 0.15;
      const pecOp = sp.photoData && sp.photoData.pectoral && sp.photoData.pectoral.clear ? (sp.finGlass ? null : new THREE.Vector4(0, 1, 1, 1)) /* 2026-12-23: the skin itself holds each pixel's opacity, firm rays and clear skin (tools/fin_rays.py) */ : fo && fo.pec ? new THREE.Vector4(fo.pec[0] * pl, fo.pec[1], fo.pec[2] * pl, fo.pec[3]) : null;
      const mkMat = (pass) => underwater(new THREE.MeshStandardMaterial({
        map: tx.map, alphaMap: tx.alphaMap, bumpMap: tx.bumpMap, bumpScale: sp.photo ? 3.5 : 2.6, side: THREE.DoubleSide, metalness: 0.0,
        alphaTest: pass ? 0 : 0.5, ...(pass ? { transparent: true, forceSinglePass: true } : {}),   // pass 4 / 5 = body and see-through fins in one draw (addFilm); depth is written, so the far fish are drawn first (update)
        ...(sp.pixel || sp.photo ? { roughnessMap: tx.bumpMap, roughness: 1 } : { roughness: 0.3 }),   // pixel and photo skins carry roughness in the green channel
      }), {
        mouth: sp.mouth && EYES ? new THREE.Vector4(sp.mouth.hinge[0], sp.mouth.hinge[1], sp.mouth.open, sp.mouth.shut) : null, eyes: EYES ? sp.eyes : null, pecOp, finPass: pass, recoil: sw.recoil || 0, spine: sw.spine || 0.3, tailLag: sw.tailLag, breath: BREATHE ? new THREE.Vector4(6.2832 * 1.2 * Math.pow(Math.max(0.06, sp.length || 0.15) / 0.08, -0.4), 0.075 * BREATHE, (sw.spine || 0.3) * 0.94, sw.median ? 0 : 1) : null,   // GILLS (2026-12-23): 1.2 beats/s at 8 cm = a reef cardinalfish at rest (Ostlund-Nilsson & Nilsson 2004, read in a snippet), slower with size; opening = ESTIMATE; no rate could be measured (motion/study-2026-12-23/breathing.md). ?breathe=0 = off
          // swim.spine: where the backbone starts behind the skull (BL), from an X-ray. tailLag: 2026-11-20 taken OUT of this comment (owner: 'switch to measured values'; backup-2026-11-20-fins/)
        fishY: bodyY(geo), faceRelief: !!sp.faceRelief && !!geo.attributes.aFace, fish: true, lid: !!(sp.photoData && sp.photoData.boxy), prism: prismOf(sp), face: !!geo.attributes.aFace && !/dbgnoface/.test(location.search), topMap: tx.topMap || null, brow: sp.photoData && sp.photoData.back && sp.photoData.back.brow ? sp.photoData.back.brow[3] / (sp.photoData.back.len || 1) : 0, glow: sp.pixel || sp.photo ? 0.14 : 0.24, rim: 0.25, sheen: new THREE.Vector3(0.22, 0.42, 0.5), caustic: 0.6,
        look: new THREE.Vector4(...((typeof location !== 'undefined' && new URLSearchParams(location.search).get('look_' + sp.id) || '').split(',').filter(Boolean).map(Number).concat(sp.look || LOOK).slice(0, 4))),   // ?look_<id>=fill,sat,gamma,fin (A/B)
        spike: sw.spike ? new THREE.Vector4(...sw.spike) : null,   // firefish: the first dorsal spine leans back as aSwim2.y (spread) falls
        fins: new THREE.Vector3(...(sw.fins || FINS)),   // 2026-11-20 taken OUT of the comment above: each species' measured fin flex now reaches the shader (backup-2026-11-20-fins/)
        swim: new THREE.Vector4(Math.min(1.6, sw.amp === undefined ? 0.7 : sw.amp), sw.ripple === undefined ? 0.4 : sw.ripple, sw.pec === undefined ? 1 : sw.pec, md.k),
        gait: new THREE.Vector4(md.env, md.opp, md.flare, md.flap),
        med: sw.median ? new THREE.Vector4(1, sw.median.wave, sw.median.amp, sw.median.start) : null,   // balistiform median-fin drive
        pecAlt: sw.pecAlt || 0, pelFold: sw.pelFold ? 1 : 0, pelvic: sw.pelvic ? new THREE.Vector4(0, sw.pelvic.swing * Math.PI / 180, sw.pelvic.rate, sw.pelvic.end) : null,   // motion/<id>.md
        // FLOW (opt-in swim.flow, lionfish 2026-11-20): its own fin flex (sw.fins) and tail lag reach the shader (for every other species these two
        // options sit inside a comment above and the shader runs its defaults: kept as is, flagged to the owner), plus the flow and fan uniforms
        ...(sw.flow ? { fins: new THREE.Vector3(...(sw.fins || FINS)), tailLag: sw.tailLag || 0, flow: new THREE.Vector4(...sw.flow.slice(0, 3), sw.flow[3] || 0),
          fan: new THREE.Vector4(...(sw.fan || [0, 0, 0]), sw.lion ? 2 : 0), fanBase: geo.userData.fanBase ? new THREE.Vector4(...geo.userData.fanBase) : null } : {}),
        pecOpen: sw.pecOpen ? sw.pecOpen * Math.PI / 180 : sp.photoData && sp.photoData.pectoral && sp.photoData.pectoral.open ? sp.photoData.pectoral.open * Math.PI / 180 : 0,   // swim.pecOpen (deg, measured in a clip) beats the photo's   // measured in the top photo
      });
      const film = pecOp ? 4 : sp.finGlass ? 5 : 0, mat = mkMat(film); if (film) addFilm(geo); slim(geo);
      mat.alphaToCoverage = !pecOp && !sp.finGlass;   // 2026-11-20 (owner: lionfish 'the dark line shows to me too'): with the blended see-through pass the solid pass's coverage dither (alpha just under 0.9) and the blended pass both drew the soft edge pixels -> a dotted dark outline along every thin ray; that pass alone now draws soft edges (emperor A/B: no visible change)
      const im = new THREE.InstancedMesh(geo, mat, n);
      // CLEAR FINS (species finGlass, lionfish 2026-12-22): solid from 0.92 (body, thick rays), everything softer is blended film (tools/glass_fins.py). Until v230 the split sat at 0.5 and the half-clear
      // pixels above it were drawn by coverage dither: owner, "transparency turns into dots".
      // FAR TIER (PERF.md 2026-11-18: 8 species = 1.54 M fish triangles, budget 1.5 M for the whole frame): a light mesh of the
      // same fish (fishkit lite), same materials; a child of im so everything that hides or shows im takes it along
      yield; const geoL = yield* fishSteps(sp, true); yield; if (film) addFilm(geoL); slim(geoL); const imL = new THREE.InstancedMesh(geoL, mat, n);
      imL.frustumCulled = false; imL.castShadow = false; imL.count = 0; imL.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const swimL = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), swim2L = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
      swimL.setUsage(THREE.DynamicDrawUsage); swim2L.setUsage(THREE.DynamicDrawUsage); geoL.setAttribute('aSwim', swimL); geoL.setAttribute('aSwim2', swim2L);
      im.add(imL);
      im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;   // PERF.md: fish shadows drew every fish twice (0.67 M triangles a frame); the reference tank shows none
      im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, ...(tx.alphaMap ? { alphaMap: tx.alphaMap } : { map: tx.map }), alphaTest: 0.5 });
      const swim = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); swim.setUsage(THREE.DynamicDrawUsage);
      const swim2 = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); swim2.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('aSwim', swim); geo.setAttribute('aSwim2', swim2); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      // PERF (2026-11-17): the fish state lives in these master arrays; update() copies only the fish in view into the
      // drawn instances (same order, so the picture is the same) and sets the instance count
      const eyeA = sp.eyes && EYES ? [geo, geoL].map((q) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); q.setAttribute('aEye', a); return a; }) : null;
      const g = { sp, im, eyeA, breath: BREATHE ? { x: 6.2832 * 1.2 * Math.pow(Math.max(0.06, sp.length || 0.15) / 0.08, -0.4), w: sw.median ? 0 : 1 } : { x: 0, w: 0 }, swim, swim2, imL, swimL, swim2L, md, fish: [], mxM: new Float32Array(n * 16), swM: new Float32Array(n * 4), sw2M: new Float32Array(n * 4) };
      for (let i = 0; i < n; i++) {
        const school = sp.beh.school ? Math.floor(i / sp.beh.school) : -1;
        const f = {
          burst: false, bt: 0, coast: R(), beat: 0, rowing: true, rowT: R() * 2, pphase: R() * 6.28, pamp: 0, spread: 1, bend: 0, roll: 0, bobP: R() * 6.28, seed: R() * 6.28,
          sp, g, i, pos: new THREE.Vector3(), tgt: new THREE.Vector3(), yaw: R() * 6.28, pitch: 0, yawRate: 0, speed: 0, gait: 1, timer: 0, phase: R() * 6.28,
          size: sp.length * FISH_SCALE * (0.9 + R() * 0.2),   /* 2026-11-23 (owner: "suspicious about the sizes of the fish relative to each other"): each fish was its species length x 0.78-1.18, so one emperor could be 0.41 m and the other 0.56 m, as small as a big blue tang (0.39): species blurred into each other. Adults in one tank: +-10 % */ home: null, leader: null, off: new THREE.Vector3((R() - 0.5), (R() - 0.5) * 0.6, (R() - 0.5)), anem: null, fresh: true,
        };
        if (school >= 0 && i % sp.beh.school !== 0) f.leader = g.fish[school * sp.beh.school];
        g.fish.push(f);
      }
    return g;
  }

  // eyes and mouth of one fish into its slot of aEye: right eye (forward, up), left eye, + 4 x the mouth's opening in hundredths (src/water.js takes it apart)
  face(g, f, dt, A, k) {
    A.set(gaze(f, g.sp.eyes, dt), k); const B = g.sp.mouth && g.breath;
    if (B) A[k + 3] += 4 * Math.round(100 * gape((f.mouthP = g.sp.mouth, f), dt, UW.uTime.value, B.x, B.w * (g.sp.swim.median ? 0 : f.seed)));
  }

  // CLOWNFISH LIVE IN THEIR ANEMONE (owner 2026-11-21: "set the clownfish to hang out around them"). Anemonefish are tied to one
  // host: they stay within about a metre of it and spend most of their time in and just over its tentacles, nestling into them
  // (Amphiprion home range ~1 m round the host; Fautin & Allen 1997, Field guide to anemonefishes). main.js placeAnemones() hands
  // over the anemones in the room as hosts {x, y (base), z, r (radius), h (height)}; the clowns are shared out over them.
  setHosts(hosts) {
    this.hosts = hosts; let i = 0; this.nestEnv = null; if (hosts[0] && hosts[0].disc && !CLOWN_OLD) for (const g of this.groups) if (g.sp.beh.style === 'anemone') rankClowns(g.fish, g.sp.length * FISH_SCALE);
    for (const pass of [0, 1]) for (const g of this.groups) if (g.sp.beh.style === 'anemone') for (const f of g.fish) {   // leaders first; a pair shares one host
      if (!!f.leader !== !!pass) continue;
      f.host = f.leader && f.leader.host ? f.leader.host : hosts[i++ % hosts.length]; f.anem = f.host; if (!f.fresh) { this.nearHost(f, f.pos); f.timer = 0; }
    }
  }
  makeNestEnv(h, g) {
    const ok = OK() || [], md = g.md, b = g.sp.beh; return { h, all: g.fish, near: this.all, get rock() { return fieldReady() && !CLOWN_THRU ? [rockDist, rockOut] : null; }, floor: fishFloor, R, food: this.food, speed: b.speed, stroke: (f, dt) => this.stroke(f, md, b, dt, 0, 0, 0),
      blocked: (x, y, z, s) => { const V = this.nestVox; if (V) { const c = V.cell, r = Math.max(1, Math.round((s * 0.3) / c)), i = Math.floor(x / c), j = Math.floor(y / c), k = Math.floor(z / c); for (let a = -r; a <= r; a++) for (let b2 = -r; b2 <= r; b2++) for (let d = -r; d <= r; d++) if (V.set.has((i + a) + ',' + (j + b2) + ',' + (k + d))) return true; return false; }
        for (const q of ok) { if (Math.hypot(x - q[0], z - q[1]) < hullR(q, y) + s * 0.45 && y > q[6] && y < q[6] + q[4] + s * 0.35) return true; } return false; } };
  }
  nearHost(f, out) {   // a point in or just over the host's bulbs: mostly over its top half, out to ~0.35 m past its edge
    const h = f.anem, a = R() * 6.2832, up = R(), rr = h.nest ? h.r * (0.3 + R() * 0.85) : h.r * (0.55 + R() * 0.45) + R() * R() * 0.35;
    if (h.nest && R() < h.nest) { const q = h.r * 0.75 * Math.sqrt(R()); return out.set(h.x + Math.cos(a) * q, h.y + h.h * (0.55 + 0.35 * up), h.z + Math.sin(a) * q); }   // host anemone (src/hostanem.js): down among the tentacles, which part for it
    const y = h.nest ? h.y + h.h * (0.95 + 0.3 * up) + R() * R() * 0.12 : h.y + h.h * (0.45 + 0.55 * up) + R() * 0.3;
    return out.set(h.x + Math.cos(a) * rr, y, h.z + Math.sin(a) * rr);
  }
  spawn(f, cam, dir, anywhere) {
    const b = f.sp.beh;
    if (this.tank && this.foot && this.life) {   // room: each fish starts on its own home patch (see tankTarget)
      const c = this.tank, P = f.P || (f.P = this.persona(f)), hc = this.homeColony(f, P);
      f.home = c; f.anem = null;
      if (this.hosts && this.hosts.length && f.sp.beh.style === 'anemone') {   // clownfish: back to its own host anemone (setHosts)
        f.anem = f.host || (f.host = this.hosts[(this.hostN = (this.hostN || 0) + 1) % this.hosts.length]); this.nearHost(f, f.pos);
        f.timer = 0; f.speed = b.speed * 0.5; f.fresh = false; return;
      }
      if (hc) this.besideColony(hc, f, f.pos);   // each fish starts the day at its own home coral, wherever on the reef that is
      else { const a = P.a + (R() - 0.5) * P.range, d = this.foot(Math.PI / 2 - a) * (0.95 + R() * 0.2) + 0.3; f.pos.set(c.x + Math.cos(a) * d, 0, c.z + Math.sin(a) * d); f.pos.y = Math.max(floorY(f.pos.x, f.pos.z) + 0.4, c.top * (0.5 + R() * 0.5)); }
      f.timer = 0; f.speed = b.speed * 0.5; f.fresh = false; return;
    }
    if (this.tank) {      // tank page: every fish lives around the one reef in view
      const c = this.tank, a = this.tankYaw + (R() - 0.5) * 2.2, d = c.R * 0.85 + R() * 1.8;
      f.home = c; f.anem = null; f.pos.set(c.x + Math.cos(a) * d, 0, c.z + Math.sin(a) * d);
      f.pos.y = floorY(f.pos.x, f.pos.z) + b.depth[0] + R() * (b.depth[1] - b.depth[0]);
      f.timer = 0; f.speed = b.speed * 0.5; f.fresh = false; return;
    }
    if (f.leader && f.leader.home) {
      f.home = f.leader.home; f.pos.copy(f.leader.pos).addScaledVector(f.off, 1.2); f.anem = null;
    } else {
      // choose a reef ahead of the viewer, far enough to arrive unseen
      let best = null, bs = -1e9;
      const list = clustersNear(cam.x + dir.x * 14, cam.z + dir.z * 14, 44);
      for (const c of list) {
        const d = Math.hypot(c.x - cam.x, c.z - cam.z);
        if (!anywhere && d < 24) continue; if (d > 42) continue;
        if (b.style === 'anemone' && !c.anemones.length) continue;
        const sc = R() * 3 + ((c.x - cam.x) * dir.x + (c.z - cam.z) * dir.z) / (d + 1) * (anywhere ? 0.5 : 2) - (anywhere ? d * 0.05 : 0);
        if (sc > bs) { bs = sc; best = c; }
      }
      if (!best) { f.home = null; f.timer = 1; f.pos.set(cam.x + dir.x * 60, -50, cam.z + dir.z * 60); return; }
      f.home = best; f.anem = b.style === 'anemone' ? best.anemones[(R() * best.anemones.length) | 0] : null;
      const a = R() * 6.28, d = best.R * 0.7 + R() * Math.min(b.range, 4);
      f.pos.set(best.x + Math.cos(a) * d, 0, best.z + Math.sin(a) * d);
      f.pos.y = Math.max(floorY(f.pos.x, f.pos.z) + b.depth[0] + R() * (b.depth[1] - b.depth[0]), best.top * (R() < 0.4 ? 1 : 0) + 0.3);
      if (f.anem) f.pos.set(f.anem.x + (R() - 0.5) * 0.5, f.anem.y + 0.15 + R() * 0.3, f.anem.z + (R() - 0.5) * 0.5);
      else if (this.tank && this.foot && R() < 0.4 * FACE_K) { const a2 = R() * 6.2832, e = this.foot(Math.PI / 2 - a2), dd = e + 0.5 + R() * 0.5, x = best.x + Math.cos(a2) * dd, z = best.z + Math.sin(a2) * dd, sd = floorY(x, z); f.pos.set(x, sd + 0.35 + R() * Math.max(0.3, best.top - sd - 0.5), z); }   // 40 % start in front of the reef face (the start sets the mix for minutes: fish climb and sink slowly)
    }
    f.timer = 0; f.speed = b.speed * 0.5; f.fresh = false;
  }

  retarget(f) {
    const b = f.sp.beh, h = f.home; if (!h) return;
    if (f.leader && !(this.tank && this.life && LIFE[f.sp.id] && LIFE[f.sp.id].pair) && !(f.sp.swim && f.sp.swim.graze && f.leader.gz && this.tank && this.life)) { f.tgt.copy(f.leader.tgt).addScaledVector(f.off, (0.5 + f.sp.length * FISH_SCALE * 9) * (LIFE[f.sp.id] && LIFE[f.sp.id].tight || 1)); if (this.tank) f.tgt.y = f.leader.tgt.y + (f.tgt.y - f.leader.tgt.y) * 0.4;   /* 2026-11-22: a school spread +-1 m up and down round its leader, so followers rode over the reef; flatter, schools swim in a layer */ f.timer = 0.6 + R() * 1.2; f.gait = f.leader.gait * (0.85 + R() * 0.4); return; }
    if (f.anem && f.anem.r) { this.nearHost(f, f.tgt); f.timer = f.anem.nest ? 2.3 + R() * 2.8 : 0.8 + R() * 1.6; f.gait = R() < 0.3 ? 0.15 : 0.5 + R() * 0.9; return; }
    if (f.anem) { f.tgt.set(f.anem.x + (R() - 0.5) * 1.1, f.anem.y + 0.05 + R() * 0.55, f.anem.z + (R() - 0.5) * 1.1); f.timer = 0.8 + R() * 1.6; f.gait = R() < 0.3 ? 0.15 : 0.5 + R() * 0.9; return; }
    if (this.tank && this.foot && this.life) { if (f.leader && f.leader.gz && !f.gzLast) f.gzLast = { x: f.leader.gz.x, z: f.leader.gz.z, yaw: f.leader.gz.yaw };   // a school grazes together: a follower starts on the leader's patch
      f.short = false; this.tankTarget(f); if (f.short) return;   // a long leg gets the time to finish it (a 3-8 s timer turned fish back after ~1-2 m: they never left the bommie)
      const L = Math.hypot(f.tgt.x - f.pos.x, f.tgt.y - f.pos.y, f.tgt.z - f.pos.z); f.timer = Math.max(f.timer, Math.min(25, L / Math.max(0.05, b.speed * f.gait * 0.85) * 1.05)); return; }
    if (!this.tank && b.style === 'cruise' && R() < 0.14) {       // wander off to a neighbouring reef
      const near = clustersNear(h.x, h.z, 30); if (near.length > 1) f.home = near[(R() * near.length) | 0];
    }
    // tank page: stay on the viewer's side of the reef (tankYaw follows the camera as it circles)
    const c = f.home, a = this.tank ? this.tankYaw + (R() - 0.5) * 2.2 : R() * 6.28, d = this.tank ? (this.foot ? this.foot(Math.PI / 2 - a) * (0.85 + R() * 0.3) + R() * 0.6 : c.R * 0.85 + R() * 1.8) : c.R * 0.55 + R() * b.range;   // round 12: at the reef's real edge on this bearing (the mean radius put fish 2-4 m out in front of the narrow wall: depth gap 2.7 m, tools/fishblue.mjs)
    f.tgt.set(c.x + Math.cos(a) * d, 0, c.z + Math.sin(a) * d);
    const fl = floorY(f.tgt.x, f.tgt.z);
    f.tgt.y = fl + b.depth[0] + R() * (b.depth[1] - b.depth[0]);
    if (d < c.R && R() < 0.6) f.tgt.y = Math.max(f.tgt.y, c.top + 0.2 + R() * 0.8);   // pass over the reef top
    if (this.tank && this.blue > 0 && R() < (this.tall ? Math.min(0.85, this.blue * 1.4) : this.blue)) {   // tall frames show more reef, so more of the fish go out into the blue to reach the same share on screen   // FISH IN THE BLUE (BEAUTY.md round 8 move 2): in the reference tank half the fish hang
      // in open water above the reef line, seen against plain blue (counted on ref/frames/t16: 7 of 14 above the reef top); ours
      // all stayed within 1.8 m of the reef face and vanished against it. This share of targets: over and in front of the crest
      // round 12 (owner: "the fish swim so far away from the coral ... close to the camera which is far in front of the rock"): the
      // open-water band is OVER the coral now, not out by the camera: inside the reef's edge on the viewer's side, from ~0.7 m over
      // the rock (above the colonies) up into the blue above the reef line (phones: higher, their blue is the upper half)
      const a2 = this.tankYaw + (R() - 0.5) * 1.4, e2 = this.foot ? this.foot(Math.PI / 2 - a2) : c.R, d2 = e2 * (0.35 + R() * 0.8);
      const x2 = c.x + Math.cos(a2) * d2, z2 = c.z + Math.sin(a2) * d2, y2 = Math.max(floorY(x2, z2) + 0.5, c.top + 0.1) + R() * (this.tall ? 2.0 : 1.3) * BLUE_H;   // from just over the reef line (wide 0.3 below it: only 32 % of fish on blue at rest, fishblue FB_ROT=0)
      f.tgt.set(x2, y2, z2);
    }
    if (b.style === 'hover') { f.timer = 2.5 + R() * 4; f.gait = R() < 0.5 ? 0.12 : 0.5 + R() * 0.6; }
    else if (b.style === 'dart') { f.timer = 0.8 + R() * 1.8; f.gait = R() < 0.2 ? 0.1 : 0.5 + R() * 1.2; }
    else { f.timer = 3.5 + R() * 6; f.gait = R() < 0.13 ? 0.08 : 0.65 + R() * 0.6; if (f.gait < 0.1) f.timer = 1.2 + R() * 2; }
  }

  // ROOM FISH LIVE ON THE REEF (BEAUTY.md round 18; owner 2026-11-18: "All the fish hang out in one pocket that is in front of the
  // coral, it doesn't look like they live in the coral. All the fish seem to follow the same algorithm, they don't look like
  // separate living things"). Before: every fish took its targets from the camera's side (tankYaw) by one rule. Now, as reef fish
  // are site-attached (home ranges on the reef, foraging over the coral surface: angelfish pick at sponges and algae), each fish has
  // its own PERSONA: a home bearing anywhere round the reef, how wide it roams, its pace, how often it stops to pick at a coral and
  // how long, and how often it rises into the open water. Targets are real kept colonies on its own patch (world.js MASS_DBG.ok),
  // just off their outer side. The body motion (gait, fins) is untouched: still the measured one.
  persona(f) {
    const id = f.sp.id, shy = id === 'clown' || id === 'regal';   // clownfish never leave their patch; the regal keeps close to cover
    return { a: R() * 6.2832, range: shy ? 0.25 + R() * 0.3 : 0.35 + R() * 0.9, pace: 0.75 + R() * 0.5, calm: 0.6 + R() * 1.0,
      pick: shy ? 0.5 + R() * 0.4 : 0.15 + R() * 0.6, blue: id === 'clown' ? 0 : (shy ? R() * 0.1 : R() * 0.16) * BLUE_TRIP, stops: 0, cands: null,   /* BLUE_TRIP 0.4 (owner 2026-11-22: "a huge majority of fish over the coral, not in front/back"): every blue trip rose 0.1-1.1 m over the rock top and took many legs to come back down */   /* 0.4 -> 0.28: 67 % of fish against blue vs the video's ~50 % (fishblue, 2026-11-22) */
      face: id === 'clown' ? 0 : shy ? 0.35 + R() * 0.2 : 0.5 + R() * 0.3,   // REEF FACE legs (below)
      // roam: share of legs over to a coral elsewhere on the reef (owner: "fish all over"); the shy ones stay home. Home colony: homeColony()
      roam: shy ? 0 : 0.1 + R() * 0.2, hc: null };
  }
  // FISH LIVE IN THE REEF (owner 2026-11-18: "the fish should surround the reefs, swim through the different corals... They live there! now
  // they all start off in one spot, off the reef"). Home = a real kept colony anywhere on the reef (bommie or skirt), picked at random, so
  // the fish are spread like the corals; its patch = the colonies within ~2 m of it. Forage stops lie just outside a colony's hull on ANY
  // side (they used to be on its outer side only, so fish skirted the reef and never went between corals). Roamers hop to a coral
  // elsewhere and sometimes make it their new home. Open-water legs rise over the home patch.
  homeColony(f, P) {
    const ok = OK(); if (!ok || !ok.length) return null;
    if (!P.hc || !ok.includes(P.hc)) { const low = this.tank && R() < LOW_K ? ok.filter((q) => q[6] < this.tank.top - 0.45) : [], pool = low.length ? low : ok; P.hc = pool[(R() * pool.length) | 0]; P.cands = null; }   // homes mostly low on the reef too (2026-11-22): fish start in front of / behind it, not on the crown
    if (!P.cands) {
      const h = P.hc; P.cands = ok.filter((o) => Math.hypot(o[0] - h[0], o[1] - h[1]) < 2.0);
      if (P.cands.length < 4) P.cands = ok.slice().sort((u, v) => Math.hypot(u[0] - h[0], u[1] - h[1]) - Math.hypot(v[0] - h[0], v[1] - h[1])).slice(0, 5);
    }
    return P.hc;
  }
  // CAVE TRIPS (2026-11-23, owner: "fish should know they can swim in and out of the cave - size appropriate obviously!"). A trip = to a
  // point in front of the mouth, in to a spot that fits the fish (gap height >= 0.62 body lengths + 0.12 m, and open water all round it
  // to 0.55 BL so it can turn), a few slow stops there, then out the mouth again. Small fish go deep, big angelfish only into the tall
  // front of the mouth, the largest not at all if nothing fits. Royal grammas live under ledges and in caves (FishBase: "found in caves and
  // under ledges"): they go most often; other small fish more often than big ones. Anemone hosts stay with their anemone.
  caveFits(f, s) { return this.caveY(f, s) !== null; }
  // the height a fish swims at over cell s: lowest of floor + 0.5 BL + 0.1 m and up in 3 cm steps while the roof allows (2026-11-24: at the
  // fixed lowest height small fish met the SILL at the mouth (rock rim a few cm over the sand just outside the door) and no royal gramma,
  // THE cave fish, could ever go in on any layout (tools/cavedoor.mjs: gramma 0 door cells on 5 of 5); bigger fish swam higher and passed)
  caveY(f, s) {
    const need = f.size * 0.85 + 0.15; if (s[3] - s[2] < need) return null; const r = f.size * CAVE_RING[0] + CAVE_RING[1];   // body height ~0.6 BL + clearance over the floor and under the roof; ring = room round the body (was 0.55 BL + 4 cm: wider than a small fish needs, so the gramma never fitted the narrow mouth)
    for (let y = s[2] + f.size * 0.35 + 0.04; y <= Math.min(s[3], 50) - f.size * 0.25 + 1e-6; y += 0.03) {
      let ok = true;
      for (let k = 0; k < 8 && ok; k++) { const a = k * 0.7854, x = s[0] + Math.cos(a) * r, z = s[1] + Math.sin(a) * r, g = caveGap(x, z);
        if (g ? g[1] - Math.max(g[0], sandY(x, z)) < f.size * 0.5 + 0.06 || y > g[1] - f.size * 0.25 : floorY(x, z) > y - f.size * 0.25) ok = false; }
      if (ok) return y;
      if (s[3] > 1e8 && y > s[2] + f.size * 0.5 + 0.6) return null;   // open water (no roof): give up 0.5 m up
    }
    return null;
  }
  caveLine(f, a, b, open) {   // every 5 cm from cell a to cell b fits the fish (gap tall enough, room to the sides)
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05)), c = [0, 0, 0, 0];
    for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, g = caveGap(x, z);
      if (!g && (!open || floorY(x, z) > sandY(x, z) + 0.05)) return false;   // open water allowed only on the way out to the front (open = true)
      c[0] = x; c[1] = z; c[2] = g ? Math.max(g[0], sandY(x, z)) : (open ? b[2] : sandY(x, z)); c[3] = g ? g[1] : 1e9; if (!this.caveFits(f, c)) return false; }
    return true;
  }
  // CAVE ROUTES (2026-11-24, owner: cave residents). The old trip drew straight lines in from "door" cells and out along the mouth's normal; the
  // door cells include spots along the cave's sides where the rock meets the sand bank, and those lines clipped the pillars and the sill, so who
  // got in was luck (tools/cavedoor.mjs: the royal gramma on 0-1 of 5 layouts, a big angelfish sometimes, never monotonic in size). Now a
  // 6 cm grid round the mouth marks where THIS size of fish fits (caveY: under the roof with room round the body, or open water clear of rock),
  // a breadth-first search runs from a point in front of the mouth's centre, and a trip follows the found route (simplified to straight
  // checked runs) to a reachable spot inside, holds there, and comes back out the same way. One grid per 5 cm size class, built once.
  caveGrid(f, M) {
    const key = Math.round(f.size * 20), C = this._caveG || (this._caveG = new Map()); if (C.has(key)) return C.get(key);
    const st = 0.05, R0 = 1.9, n = Math.ceil(R0 * 2 / st), x0 = M.x - R0, z0 = M.z - R0;
    if (!this._caveB || this._caveB.M !== M) {   // size-free map, once: per cell its floor, roof (Infinity = open water over sand), or rock (NaN)
      const FL = new Float32Array(n * n), RF = new Float32Array(n * n), IN = new Uint8Array(n * n);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = i * n + j, x = x0 + (i + 0.5) * st, z = z0 + (j + 0.5) * st, g = caveGap(x, z), sd = sandY(x, z);
        if (g && g[1] > Math.max(g[0], sd) + 0.05) { FL[k] = Math.max(g[0], sd); RF[k] = g[1]; IN[k] = 1; } else if (!g && floorY(x, z) < sd + 0.05) { FL[k] = sd; RF[k] = Infinity; } else { FL[k] = NaN; RF[k] = NaN; } }
      { const F0 = FL.slice(), R0_ = RF.slice(), I0 = IN.slice(), ps = (k) => !Number.isNaN(F0[k]) && R0_[k] - F0[k] > 0.3;   // single blocked cells with room on both sides = the height map's noise along the lip, not rock (2026-12-22; routes proven against the mesh by tools/cavemap.mjs)
        for (let i = 1; i < n - 1; i++) for (let j = 1; j < n - 1; j++) { const k = i * n + j; if (ps(k)) continue; for (const o of [1, n, n + 1, n - 1]) if (ps(k - o) && ps(k + o) && (I0[k - o] || I0[k + o])) { FL[k] = Math.max(F0[k - o], F0[k + o]); RF[k] = Math.min(R0_[k - o], R0_[k + o]); IN[k] = 1; break; } } }
      this._caveB = { M, FL, RF, IN };
    }
    const { FL, RF, IN } = this._caveB, sz = key / 20, need = sz * 0.63 + 0.1, rad = sz * 0.2 + 0.05,   /* 2026-12-22: half a body's width + room (was 0.4 BL: for a fish turning on the spot; it now swims a curve) */ Y = new Float32Array(n * n).fill(NaN);
    // distance (m) from each cell to the nearest cell this fish cannot be in (rock, or a gap lower than its body + clearance): two-pass chamfer
    const D = new Float32Array(n * n); for (let k = 0; k < n * n; k++) D[k] = Number.isNaN(FL[k]) || RF[k] - FL[k] < need ? 0 : 1e9;
    const d1 = st, d2 = st * Math.SQRT2;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = i * n + j; if (!D[k]) continue; let v = D[k]; if (i) v = Math.min(v, D[k - n] + d1); if (j) v = Math.min(v, D[k - 1] + d1); if (i && j) v = Math.min(v, D[k - n - 1] + d2); if (i && j < n - 1) v = Math.min(v, D[k - n + 1] + d2); D[k] = v; }
    for (let i = n - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) { const k = i * n + j; if (!D[k]) continue; let v = D[k]; if (i < n - 1) v = Math.min(v, D[k + n] + d1); if (j < n - 1) v = Math.min(v, D[k + 1] + d1); if (i < n - 1 && j < n - 1) v = Math.min(v, D[k + n + 1] + d2); if (i < n - 1 && j) v = Math.min(v, D[k + n - 1] + d2); D[k] = v; }
    for (let k = 0; k < n * n; k++) if (D[k] >= rad) Y[k] = IN[k] ? Math.min(FL[k] + sz * 0.35 + 0.05, RF[k] - sz * 0.3 - 0.03) : FL[k] + sz * 0.3 + 0.1;
    const O = [M.x + M.nx * 0.9, M.z + M.nz * 0.9], cell = (x, z) => { const i = Math.floor((x - x0) / st), j = Math.floor((z - z0) / st); return i >= 0 && j >= 0 && i < n && j < n ? i * n + j : -1; };
    let o = cell(O[0], O[1]); if (o < 0 || Number.isNaN(Y[o]) || IN[o]) { let bd = 1e9; o = -1; for (let k = 0; k < n * n; k++) if (!Number.isNaN(Y[k]) && !IN[k]) { const d = Math.hypot(x0 + ((k / n | 0) + 0.5) * st - O[0], z0 + (k % n + 0.5) * st - O[1]); if (d < bd) { bd = d; o = k; } } if (bd > 0.5) o = -1; }
    const par = new Int32Array(n * n).fill(-2), dist = new Float32Array(n * n), q = []; if (o >= 0) { par[o] = -1; q.push(o); }
    for (let h = 0; h < q.length; h++) { const k = q[h], i = k / n | 0, j = k % n; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n || b >= n) continue; const m = a * n + b; if (par[m] !== -2 || Number.isNaN(Y[m])) continue; par[m] = k; dist[m] = dist[k] + st; q.push(m); } }
    const spots = []; for (const k of q) if (IN[k] && Math.hypot(x0 + ((k / n | 0) + 0.5) * st - M.x, z0 + (k % n + 0.5) * st - M.z) < 1.5 && dist[k] > 0.35) spots.push(k);
    const G = { n, st, x0, z0, Y, IN, D, FL, RF, rad, par, dist, o, spots, cell, at: (k) => [x0 + ((k / n | 0) + 0.5) * st, Y[k], z0 + (k % n + 0.5) * st] }; C.set(key, G); return G;
  }
  cavePath(G, k) {   // from the outside point to cell k, as few straight runs as the grid allows
    const chain = []; for (let c = k; c >= 0; c = G.par[c]) chain.push(c); chain.reverse();
    const clear = (a, b) => { const A = G.at(a), B = G.at(b), m = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[2] - A[2]) / 0.03)); for (let t = 1; t < m; t++) { const c = G.cell(A[0] + (B[0] - A[0]) * t / m, A[2] + (B[2] - A[2]) * t / m); if (c < 0 || Number.isNaN(G.Y[c])) return false; } return true; };
    const out = [chain[0]]; let i = 0; while (i < chain.length - 1) { let j = chain.length - 1; while (j > i + 1 && !clear(chain[i], chain[j])) j--; out.push(chain[j]); i = j; }
    return out.map((c) => G.at(c));
  }
  // CAVE GLIDE (2026-11-24, owner: "fish to cave pattern is ridiculous they dart at the cave and then wait a turn not natural at all"). Why it
  // looked like that: the trip was a chain of separate legs, each started at an ordinary leg's pace (gait 0.6-1.0 from a near-stop = a tail
  // burst: the dart), each had to ARRIVE at its waypoint, and the hold inside was a row of 1-3.5 s 'stops' with a jump of target each time (the
  // wait). Now a trip is ONE continuous glide: an approach to a point in front of the mouth while slowing down, then along the checked route
  // (a carrot a little ahead of the fish on the path, the rail keeping it on the path) at a slow pace that eases to nearly nothing at the spot,
  // a hover there drifting on a tiny slow circle, then the same route out, picking up pace again only once outside. Pace changes are rate-
  // limited (no bursts). The route itself is the checked grid route (caveGrid / cavePath, size-appropriate).
  fl(x, z, y) { return fishFloor(x, z, y); }
  inCaveAt(f) { const g = caveGap(f.pos.x, f.pos.z); return !!g && f.pos.y < g[1]; }
  caveTrip(f, P, out) {   // out: only the way out (also for a school follower, whose leader's target + offset dragged it under the roof)
    const M = this.tank && !f.anem && (out || !f.leader) ? caveMouth() : null; if (!M) return false;
    const res = CAVE_FISH.has(f.sp.id);
    const G = this.caveGrid(f, M);
    const here = G.cell(f.pos.x, f.pos.z), cg0 = caveGap(f.pos.x, f.pos.z), inCave = here >= 0 && cg0 && f.pos.y < cg0[1];   // (2026-11-24: was also G.IN[here]: a fish on a cell the grid calls rock got no way out = wedged 200 s)
    if (out && !inCave) return false;
    if (inCave && fieldReady() && exitTour(this, f, M)) return true;
    if (inCave && fieldReady()) {   // under a ledge or the lip, not on a route: turn for open water, no rail (it popped a tang 0.4 m, 2026-12-22)
      const near = Math.hypot(f.pos.x - M.x, f.pos.z - M.z) < 1.2, B = bommiePlacement(); let ax = near ? M.nx : f.pos.x - B.x, az = near ? M.nz : f.pos.z - B.z; const l = Math.hypot(ax, az) || 1;
      f.tgt.set((near ? M.x : f.pos.x) + ax / l * 0.9, f.pos.y + 0.03, (near ? M.z : f.pos.z) + az / l * 0.9); f.timer = 3; f.rtCd = 1; return true; }
    if (inCave) {   // inside with no glide running (a startle, a cut leg): glide out by the nearest reachable cell's route
      let best = -1, bd = 1e9; for (const k of G.spots.concat(G.o >= 0 ? [G.o] : [])) { const w = G.at(k), d = Math.hypot(w[0] - f.pos.x, w[2] - f.pos.z); if (d < bd && G.par[k] !== -2) { bd = d; best = k; } }
      if (best < 0 || !G.IN[here]) {   // no route from here: straight out through the middle of the mouth (the rail keeps it on the line)
        const y = f.pos.y, pts = [[f.pos.x, y, f.pos.z], [M.x, y, M.z], [M.x + M.nx * 0.9, y + 0.05, M.z + M.nz * 0.9]]; P.glide = this.glideOf(pts, 'out', 0, M); return true; }
      const pts = this.cavePath(G, best).reverse(); pts.unshift([f.pos.x, f.pos.y, f.pos.z]);
      const e = pts[pts.length - 1]; pts.push([e[0] + M.nx * 0.9, e[1], e[2] + M.nz * 0.9]);
      P.glide = this.glideOf(pts, 'out', 0, M); return true;
    }
    if (fieldReady()) return false;   // 2026-12-22: trips in are sent by caveDirector (src/cavetour.js)
    const pc = res ? CAVE_RES[0] : (f.size < 0.18 ? 0.22 : f.size > 0.3 ? 0.07 : 0.12) * CAVE_VISIT;   // residents most legs; everyone else now and then
    if (R() >= pc * (+(new URLSearchParams(location.search).get('cavek')) || 1)) return false;
    const ox = f.pos.x - M.x, oz = f.pos.z - M.z; if (Math.hypot(ox, oz) > 6 || ox * M.nx + oz * M.nz < -0.3) return false;   // only a fish already out in front of the mouth (one from behind swam over the rock and timed out)
    if (!G.spots.length) return false;
    const deep = G.spots.slice().sort((u, v) => G.dist[v] - G.dist[u]), k = deep[(R() * Math.max(1, Math.ceil(deep.length * 0.5))) | 0];   // among the deeper half
    const inn = this.cavePath(G, k), o = inn[0], A = [o[0] + M.nx * 0.7, o[1] + 0.05, o[2] + M.nz * 0.7];   // A: lined up in front of the mouth, so it comes in straight
    P.glide = this.glideOf([A].concat(inn), 'approach', res ? 4 + R() * 6 : 2 + R() * 3, M);   /* hold at the spot (was 10-25 s residents / 3-7 s): long holds read as stuck */ P.glide.A = A;   // the path starts AT A (it started at the mouth and the rail yanked the fish 0.7 m sideways)
    return true;
  }
  glideOf(pts, phase, hold, M) {
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
    return { pts, cum, L: cum[cum.length - 1], s: 0, phase, hold, t: 0, M };
  }
  glideAt(g, s, out) {   // point at arc length s on the glide's path
    s = Math.max(0, Math.min(g.L, s)); let i = 1; while (i < g.cum.length - 1 && g.cum[i] < s) i++;
    const a = g.pts[i - 1], b = g.pts[i], t = (s - g.cum[i - 1]) / Math.max(1e-6, g.cum[i] - g.cum[i - 1]);
    return out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
  }
  glideStep(f, dt) {   // every frame while a cave glide runs: sets the target, the rail and the pace; ends the trip when it is out again
    const P = f.P, g = P.glide, pace = P.pace || 1, sz = f.size, gv = this._gv || (this._gv = new THREE.Vector3()); let gt;
    f.caveLeg = g.phase !== 'approach'; f.timer = 99; P.caveN = 0;   // approach = ordinary swimming (floor band, rises over bumps); cave rules from the route on
    if (g.phase === 'approach') {   // to the point in front of the mouth, slowing as it gets there; turns into the route without stopping
      f.rail = null; f.tgt.set(g.A[0], g.A[1], g.A[2]); const d = f.pos.distanceTo(f.tgt);
      gt = (0.3 + 0.4 * THREE.MathUtils.smoothstep(d, 0.5, 2.5)) * pace;
      if (d < 0.2 + sz * 0.8) { g.phase = 'in'; g.s = 0; g.t = 0; f.rail = null; }
      else if ((g.t += dt) > 120) { P.glide = null; f.caveLeg = false; f.timer = 0; return; }   // could not get there: give up quietly
    } else if (g.phase === 'in' || g.phase === 'out') {
      // progress = the fish's own place along the path (searched near the last one), the target a little ahead of it
      let best = g.s, bd = 1e9; for (let ds = -0.1; ds <= 0.3; ds += 0.02) { const s2 = g.s + ds; if (s2 < 0 || s2 > g.L) continue; const d = this.glideAt(g, s2, gv).distanceToSquared(f.pos); if (d < bd) { bd = d; best = s2; } }
      g.s = Math.max(g.s, best); const left = g.L - g.s, ahead = 0.12 + sz * 0.6;
      this.glideAt(g, g.s, gv); f.rail = [gv.x, gv.z]; this.glideAt(g, g.s + ahead, f.tgt);
      if (g.phase === 'in') gt = (0.28 + 0.32 * THREE.MathUtils.smoothstep(left, 0.05, 0.8)) * pace;   // 2026-11-24 owner 'fish getting stuck in the back of the cave': the crawl was 1.5-4 cm/s (gait 0.1) = looked stuck; floor 0.1 -> 0.28   // eases to a crawl at the spot
      else { const outside = !caveGap(f.pos.x, f.pos.z); gt = (0.35 + (outside ? 0.3 * THREE.MathUtils.smoothstep(g.s, 0, g.L) : 0.2 * THREE.MathUtils.smoothstep(g.s, 0, 0.6))) * pace; }   // leaves at a swim, not a crawl (was 0.15)
      if ((g.t += dt) > 60) { P.glide = null; f.caveLeg = false; f.rail = null; f.timer = 0; return; }   // stuck: let go
      if (left < 0.06 + sz * 0.15 || (g.phase === 'out' && left < 0.25 + sz)) {
        if (g.phase === 'in') { g.phase = 'hover'; g.t = 0; g.c = this.glideAt(g, g.L, new THREE.Vector3()); g.a = R() * 6.2832; }
        else { P.glide = null; f.caveLeg = false; f.rail = null; f.timer = 0; return; }   // out again: back to its ordinary life
      }
    } else {   // hover at the spot: a tiny slow circle, nose turning with it, no stops and starts
      g.t += dt; g.a += dt * 0.35; const r = 0.02 + sz * 0.12;
      f.tgt.set(g.c.x + Math.cos(g.a) * r, g.c.y, g.c.z + Math.sin(g.a) * r); f.rail = [g.c.x, g.c.z]; gt = 0.12 * pace;
      if (g.t > g.hold) { const pts = g.pts.slice().reverse(), e = pts[pts.length - 1]; pts.push([e[0] + g.M.nx * 0.9, e[1] + 0.05, e[2] + g.M.nz * 0.9]); P.glide = this.glideOf(pts, 'out', 0, g.M); }
    }
    const dg = gt - f.gait, lim = 0.2 * dt; f.gait += Math.max(-lim, Math.min(lim, dg));   // pace changes gently: no tail bursts
  }
  besideColony(o, f, out) {   // a point just outside colony o's hull, on a random side, somewhere up its height
    const hy = 0.25 + R() * 0.8, y = o[6] + o[4] * hy, off = hullR(o, y) + 0.06 + f.size * 0.5 + R() * 0.25, a = R() * 6.2832;
    return out.set(o[0] + Math.cos(a) * off, Math.max(y + 0.05, floorY(o[0], o[1]) + 0.25), o[1] + Math.sin(a) * off);
  }
  tankTarget(f) {
    const c = f.home, P = f.P || (f.P = this.persona(f));
    if (P.stops > 0) {   // a stop at the coral: hold station with a little drift, slowly
      P.stops--; const ck = 1; f.tgt.set(f.pos.x + (R() - 0.5) * 0.25 * ck, f.pos.y + (R() - 0.5) * 0.12 * ck, f.pos.z + (R() - 0.5) * 0.25 * ck);
      f.timer = (1 + R() * 2.5) * P.calm; f.gait = 0.1 + R() * 0.15; return;
    }
    f.caveLeg = false; f.rail = null;
    if (this.caveTrip(f, P)) return;
    if (this.tank && this.life && !f.anem) { this.okNow = OK(); this.okSoft = SOFTF; this.hullR = hullR; if (nextLeg(f, P, this)) return; }
    if (CAVE_FISH.has(f.sp.id) && this.tank && !f.anem && R() > CAVE_RES[1]) { const M = caveMouth(); if (M) {   // CAVE RESIDENT between trips: hangs about the mouth
      const roof = M.cells.reduce((a, c) => a + c[3], 0) / M.cells.length, w = (R() - 0.5) * 2 * CAVE_RES[2], out = 0.25 + f.size + R() * 0.9, x = M.x + M.nx * out - M.nz * w, z = M.z + M.nz * out + M.nx * w;
      const lo = Math.max(sandY(x, z), floorY(x, z)) + f.size * 0.3 + 0.12; f.tgt.set(x, Math.max(lo, Math.min(roof + 0.25, lo + R() * Math.max(0.1, roof + 0.25 - lo))), z);
      f.timer = (4 + R() * 4) * P.calm; f.gait = (0.18 + R() * 0.17) * P.pace; return; } }   // (2026-11-24: slower, longer: it drifts about the mouth, no hop-and-wait)
    const gzS = f.sp.swim && f.sp.swim.graze;
    if (gzS && this.rockTop && !(f.gzWait > 0)) { if (this.grazeStart(f, gzS, P)) return; f.gzWait = 1; }   // grazers: next stop once the measured gap is over (none nearby: look again in 1 s)
    const hc = this.homeColony(f, P), ok = OK();
    if (!hc) { const a = R() * 6.2832, d = (this.foot ? this.foot(Math.PI / 2 - a) : c.R) + 0.3; f.tgt.set(c.x + Math.cos(a) * d, c.top * (0.4 + R() * 0.6), c.z + Math.sin(a) * d); f.timer = 3 + R() * 5; f.gait = (0.45 + R() * 0.6) * P.pace; return; }
    if (R() < P.roam) {   // over to a coral elsewhere on the reef; now and then it moves house
      const o = ok[(R() * ok.length) | 0]; this.besideColony(o, f, f.tgt);
      if (R() < 0.35) { P.hc = o; P.cands = null; }
      f.gait = (0.7 + R() * 0.5) * P.pace; f.timer = 5; return;
    }
    // REEF FACE (2026-11-22, owner: "all the fish are still swimming on top of the tank"): in the video about half the fish swim IN FRONT
    // of the reef wall, from just over the sand up to mid-height (ref/frames t3-t28); ours foraged only beside colonies, which sit on the rock
    // top, so no fish ever went below it. A share of legs now runs along the rock face on its home side, 0.2-0.9 m out, from 0.2 m over the
    // sand to the wall's height there; sometimes it stops to pick at the wall (angelfish and butterflyfish feed on sponges and turf on walls).
    // A face visit is a TRIP of several legs along the wall (each leg's climb / descent is capped to a shallow slope, so one leg from the
    // rock top dropped ~0.2 m and the fish never got low): it sinks over the first legs, then cruises along the face at its height.
    if (this.foot && (P.faceN > 0 || R() < P.face * FACE_K)) {
      if (!(P.faceN > 0)) { P.faceN = 5 + ((R() * 6) | 0); P.faceA = Math.atan2(f.pos.z - c.z, f.pos.x - c.x) + (R() - 0.5) * 0.4;   /* from the wall nearest the fish: at ~0.15 m/s a trip that began 3-4 m away never arrived */ P.faceDir = R() < 0.5 ? -1 : 1; P.faceH = 0.1 + R() * 0.6; P.faceOut = 0.45 + R() * 0.5; }
      P.faceN--; P.faceA += P.faceDir * (0.45 + R() * 0.3);
      const a = P.faceA, e = this.foot(Math.PI / 2 - a), d = e + P.faceOut + f.size * 0.5;
      const x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d, sand = floorY(x, z), wall = floorY(c.x + Math.cos(a) * (e - 0.35), c.z + Math.sin(a) * (e - 0.35));
      f.tgt.set(x, sand + 0.2 + f.size * 0.3 + P.faceH * Math.max(0.3, wall - sand - 0.2), z);
      if (P.faceN === 0 && R() < P.pick * 0.6) P.stops = 1 + ((R() * 2) | 0);
      f.timer = 3 + R() * 4; f.gait = (0.45 + R() * 0.6) * P.pace; return;
    }
    if (R() < P.blue) {   // up into the open water over its home patch, then back down
      const x = hc[0] + (R() - 0.5) * 2.4, z = hc[1] + (R() - 0.5) * 2.4;
      f.tgt.set(x, Math.max(floorY(x, z) + 0.5, c.top + 0.1) + R() * (this.tall ? 3.2 : 2.6) * BLUE_H, z);   /* owner 2026-11-22 (new base rock: "why are fish so much higher than the whole display?"): the band started over the home colony's TOP (hc[6] + hc[4] + 0.2): with ~1 m sea fans on the crest every trip began above the fans. Now from the rock top: trips run between the fans (video: ~half the fish at reef level) */   // BLUE_H (owner 2026-11-22: "fish seem too high for the new sizes"): the open-water band scales with the rock (x0.65)
      f.gait = (0.6 + R() * 0.5) * P.pace; f.timer = 4 + R() * 5; return;
    }
    // forage among the corals of its patch: mostly the next coral along, now and then across the patch
    // mostly colonies LOW on the reef (flank, foot, sand skirt), so fish feed in front of / behind the reef, not over its crown (owner 2026-11-22)
    const lowAll = this.tank && R() < LOW_K ? ok.filter((q) => q[6] < c.top - 0.45) : null, lowNear = lowAll && lowAll.filter((q) => Math.hypot(q[0] - f.pos.x, q[1] - f.pos.z) < 2.5);
    const nb = P.cands.filter((q) => Math.hypot(q[0] - f.pos.x, q[1] - f.pos.z) < 1.6), pool = lowNear && lowNear.length ? lowNear : lowAll && lowAll.length ? lowAll : nb.length >= 2 && R() < 0.85 ? nb : P.cands;
    this.besideColony(pool[(R() * pool.length) | 0], f, f.tgt);
    if (!gzS && R() < P.pick) P.stops = 1 + ((R() * 3) | 0);
    f.timer = 3 + R() * 5; f.gait = (0.45 + R() * 0.6) * P.pace;
  }
  // GRAZING (owner 2026-11-19: "fish that make me say wow ... how they move"; motion/yellowtang.md "Research 2026-11-19"): a grazer
  // (species swim.graze) swims to BARE ROCK near it (never live coral: turf algae grow on dead rock), tips head-down by the measured
  // tilt, takes bites at the cited rate, each bite moving its mouth the measured step along the rock, for a measured stop length.
  //   graze: { tilt: [min, max] rad, stop: [min, max] s, gap: [min, max] s between stops, bite: s per bite, step: body lengths between bites }
  grazeStart(f, G, P) {
    const ok = OKF(f.anem) || [];
    // where: next to the last stop first (a tang works its way along one patch of turf), else ever wider rings up to 2.5 m
    // (2026-11-19, owner: "am I supposed to see grazing, I don't really": rock within 0.9 m was found 13 times in 200, so tangs
    // grazed 4 % of the time against ~55 % in the clip, yellowtang_ushaka.webm 7.3-23.3 s)
    const L = f.gzLast;
    for (let i = 0; i < 32; i++) {
      const near = L && i < 8, a = near ? L.yaw + (R() - 0.5) * 1.6 : R() * 6.2832, d = near ? 0.25 + R() * 0.5 : 0.2 + (i / 32) * 2.3 * (0.5 + R() * 0.5);
      const ox = near ? L.x : f.pos.x, oz = near ? L.z : f.pos.z, x = ox + Math.cos(a) * d, z = oz - Math.sin(a) * d, y = this.rockTop(x, z);
      if (!isFinite(y) || y < sandY(x, z) + 0.1 || Math.abs(y - f.pos.y) > 1.6) continue;   // rock standing above the sand
      if (this.tank && i < 28 && y > this.tank.top - 0.35) continue;   // graze the flanks, not the crown (owner 2026-11-22: fish over the reef, not in front/back); last tries take any rock
      if (ok.some((q) => Math.hypot(x - q[0], z - q[1]) < hullR(q, y) + f.size * 0.8 && y < q[6] + q[4] + 0.1)) continue;   // not on or by a colony
      const yaw = Math.atan2(-(z - f.pos.z), x - f.pos.x);
      f.gz = { x, y, z, yaw, fx: Math.cos(yaw), fz: -Math.sin(yaw), tilt: G.tilt[0] + R() * (G.tilt[1] - G.tilt[0]), dur: G.stop[0] + R() * (G.stop[1] - G.stop[0]), t: 0, on: false, G };
      this.grazeCentre(f, f.tgt); f.timer = 12; f.gait = (0.5 + R() * 0.4) * P.pace; return true;
    }
    return false;
  }
  grazeCentre(f, out) {   // where the fish's centre sits when its mouth touches the rock at the current bite
    const g = f.gz, k = g.on ? Math.floor(g.t / g.G.bite) + 1 : 0, s = g.G.step * f.size * k, h = f.size * 0.5;
    const x = g.x + g.fx * s, z = g.z + g.fz * s, y = this.rockTop(x, z);
    if (!isFinite(y)) return false;
    out.set(x - g.fx * h * Math.cos(g.tilt), y + h * Math.sin(g.tilt) + 0.02, z - g.fz * h * Math.cos(g.tilt)); return true;
  }

  // ONE SWIM STROKE STEP (2026-11-22, owner: the creature viewer must show each fish exactly as in the tank): everything that sets the
  // fins and tail from the fish's pace and turning. update() calls it for every tank fish; mass.html?solo=<id>&orbit=1 calls it for
  // the viewer's fish on a treadmill, so the viewer cannot drift from the tank. dyaw = heading error (rad), wv / wn2 = swim.wander terms.
  stroke(f, md, b, dt, dyaw, wv, wn2) {
    const turnMag = Math.abs(f.yawRate);
    const st = b.speed * f.gait * (1 - (md.turnSlow || 0) * Math.min(1, Math.abs(dyaw) / 1.8)) * (1 + 0.3 * wv * Math.sin(f.bobP * 0.47 + f.seed * 4.1));   // slow down into a turn; pace drifts only with swim.wander
    const freq = 2 * md.fmul * Math.sqrt(0.45 / f.size);                          // tail beats per second: small fish beat faster
    // pectoral rowing comes in spells with short glides between them
    f.rowT -= dt; if (f.rowT <= 0) { f.rowing = !f.rowing || md.pause <= 0; f.rowT = f.rowing ? 1.2 + R() * 2.4 : (0.3 + R() * 0.6) * md.pause; }
    // the tail works in bursts of 2 to 4 beats when the fish needs to pick up speed, then the body straightens and it coasts
    if (f.burst) { f.bt -= dt; if (f.bt <= 0 || f.speed > st * 1.15) { f.burst = false; f.coast = md.coast * (0.5 + R()); } }
    else { f.coast -= dt; if (f.coast <= 0 && f.speed < st * md.kick && st > b.speed * 0.2) { f.burst = true; f.bt = (2 + R() * 2) / freq; } }
    const drive = md.pecDrive * (f.rowing ? 1 : 0.1);
    if (f.burst) f.speed += (st * 1.3 - f.speed) * Math.min(1, dt * 4);
    else if (f.speed > st) f.speed += (st - f.speed) * Math.min(1, dt * 0.9);
    else f.speed += ((st - f.speed) * 1.8 * drive - f.speed * md.drag * (1 - drive)) * dt;
    let beatT = Math.min(1, (f.burst ? 1 : md.idleBeat) + Math.min(0.5, turnMag * 0.2) * md.turnTail);
    const vb1 = f.speed / Math.max(0.01, f.size); if (f.tT === undefined) { f.tT = f.tA = f.tTo = f.tAo = f.pT = f.pA = 1; f.pW = 0; }
    if (FISHFIX) {   // no two beats alike: at every tail beat a new tempo and strength, eased in; a tail swimmer's strength follows its pace; in a turn the bend leads and the beat gives way
      if (md.stride) beatT = clamp(0.3 + 0.45 * vb1, 0.3, 1);
      beatT *= f.tA * (1 - 0.5 * Math.min(1, Math.abs(f.bend) / (md.bendMax || 1)));
      f.tT += (f.tTo - f.tT) * Math.min(1, dt * 3); f.tA += (f.tAo - f.tA) * Math.min(1, dt * 3); }
    f.beat += (beatT - f.beat) * Math.min(1, dt * (FISHFIX ? 4 : beatT > f.beat ? 10 : 4));
    // TAIL PACE FOLLOWS SPEED (2026-11-23, owner: "travel doesn't correspond to fins or muscles"): tail-beat rate rises linearly with
    // swimming speed (Bainbridge 1958; stride ~0.6-0.7 BL per beat), so a fish on a slow leg beats slower and a fast leg faster. Each
    // species' rate stays anchored at its measured cruise (b.speed); floor 0.3 of it so a hanging fish still breathes its tail slowly.
    const tailK = clamp(0.3 + 0.7 * f.speed / Math.max(0.01, b.speed), 0.3, 1.6);
    const own = f.tempo || 1;   // each fish's own rhythm (src/tenfish.js; owner 2026-12-27: 'identical movements')
    const ph0 = Math.floor(f.phase / 6.2832);
    if (FISHFIX && md.stride) f.phase += dt * 6.2832 * clamp(vb1 / md.stride, 0.7, 4.5) * f.tT;
    else f.phase += dt * 6.2832 * freq * (f.burst ? 1.25 : 0.85) * tailK * own * (FISHFIX ? (md.tailF || 1) * f.tT : 1);
    if (FISHFIX && Math.floor(f.phase / 6.2832) !== ph0) { f.tTo = 0.75 + 0.5 * R(); f.tAo = 0.55 + 0.45 * Math.sqrt(R()); }
    // pecFull: every stroke uses the full measured range (folded flat .. fully open), not a typed speed formula
    // 2026-11-23 (owner: pectorals "very odd ... like wings"): pecFull opened every stroke to the full measured angle at ANY pace. Below
    // ~1 BL/s stroke size rises with speed (Drucker & Jensen 1996, the rule used for the rate below: rate and size share the rise, ~sqrt
    // each), so a slow fish strokes partway; the full measured opening is reached from ~1 BL/s (and in bursts). 2026-12-23: smallest stroke 0.4 -> 0.65 (owner: 'many fish lost their fins': slow fish held them all but shut).
    const vbl0 = f.speed / Math.max(0.01, f.size);
    const pampT = md.pecFull ? (f.burst ? 1 : clamp(Math.sqrt(Math.max(vbl0, 0)), 0.65, 1)) / 0.9 :f.burst ? 0.05 : f.rowing ? md.pecAmp * (0.35 + 0.65 * Math.min(1.3, st / b.speed)) : md.pecIdle;
    f.pamp += (pampT * (FISHFIX && !md.lion ? f.pA : 1) - f.pamp) * Math.min(1, dt * 6);
    // FIN PACE FOLLOWS SPEED (owner 2026-11-19; motion/research-bend-and-fin-pace.md): in pectoral (labriform) swimmers the beat
    // rate rises with speed; above ~1 BL/s the stroke size plateaus (Drucker & Jensen 1996, surfperch) so the distance per beat is
    // constant and the rate rises in step with speed; below it rate and stroke size share the rise (rate ~ sqrt of speed). No
    // species slope exists, so each species is anchored on its OWN measured pair: rate md.pecF x base at swim.pecV (its measured
    // cruise speed, BL/s). Floor = the rate at 0.25 BL/s (slowest leg in the tank; hovering rate NOT MEASURED).
    const pg = (v) => (v >= 1 ? v : Math.sqrt(v)), vbl = f.speed / Math.max(0.01, f.size);
    const pecK = md.pecV ? pg(Math.max(0.25, vbl)) / pg(md.pecV) : 1;
    const pr = freq * md.pecF * pecK * own;
    if (!FISHFIX || md.lion) f.pphase += dt * 6.2832 * pr;
    else if (f.pW > 0) f.pW -= dt;   // fin folded on the flank, gliding
    else {   // ROW AND GLIDE: each stroke is quicker, then the fin rests folded for a moment of its own length: same mean rate as before, gaps ~26 % spread as in the clip; less rest at speed
      const rest = 0.3 / Math.max(1, vb1), HOLD = 5.24, c0 = Math.floor((f.pphase - HOLD) / 6.2832); f.pphase += dt * 6.2832 * pr / (1 - rest) * f.pT;   // 5.24 rad = the fin's folded point in the shader's stroke curve
      if (Math.floor((f.pphase - HOLD) / 6.2832) !== c0) { f.pphase = (c0 + 1) * 6.2832 + HOLD + 0.01; f.pW = Math.min(3, -Math.log(1 - R() * 0.999)) * rest / Math.max(0.2, pr); f.pT = 0.88 + 0.24 * R(); f.pA = 0.7 + 0.3 * Math.sqrt(R()); } }
    // MEDIAN-FIN DRIVE (swim.median, balistiform; 2026-11-23): the fin wave runs back at speed / slip, so its rate is
    // speed / (slip x wavelength). Travel and fin wave are locked: a faster fish waves faster, a fish standing still sculls slowly
    // (floor 0.25 BL/s, like the pectoral floor). Kept in f.mph and sent to the shader in place of the ripple seed.
    if (md.median) { const mvbl = Math.max(0.25, f.speed / Math.max(0.01, f.size)); f.mph = (f.mph || 0) + dt * 6.2832 * mvbl / (md.median.slip * md.median.wave) * (FISHFIX ? 0.85 + 0.15 * Math.sin(f.bobP * 0.31 + f.seed * 5) + 0.15 : 1); }
    // dorsal and anal fins fold at speed, spread when braking, turning or hanging still
    const sprT = f.speed > st * 1.3 || turnMag > 1 ? 1 : clamp(1.45 - f.speed / b.speed * 0.9 + 0.25 * wn2, 0.25, 1);
    f.spread += ((f.vis && f.vis.on || f.chase ? 1 : sprT) - f.spread) * Math.min(1, dt * 3);
    // belly fins (swim.pelFold): folded flat along the belly while swimming along (footage: motion/clips/bfly_lineolatus4683.webm
    // 6.0-7.4 s, cruising butterflyfish, nothing below the belly), open only when nearly still (< 0.3 BL/s; photos of hovering
    // copperbands show them spread; threshold NOT MEASURED). Not in turns: no footage shows it (tank longnose turns > 1 rad/s 42 % of
    // the time, tools/pelfold_live.mjs). Own signal: the dorsal/anal spread also opens below target speed and in turns.
    if (md.pelFold) { const po = f.speed / Math.max(0.01, f.size) < 0.3 ? 1 : 0; f.pelOpen = (f.pelOpen || 0) + (po - (f.pelOpen || 0)) * Math.min(1, dt * 3); }
    // C-bend into the turn: nose-to-tail heading difference = swim.turnBend x turn rate, at most swim.bendMax (rad); MEASURED or none
    f.bend += (clamp(-f.yawRate * (md.turnBend || 0), -(md.bendMax || 0), md.bendMax || 0) - f.bend) * Math.min(1, dt * 8);
    // FLOW: rays and fans answer a turn ~0.4 s late (footage 1353: turn starts frame ~102, fans swept back by ~126 at 59.94 fps)
    if (md.flow) f.drag = (f.drag || 0) + (f.bend - (f.drag || 0)) * Math.min(1, dt / 0.4);
    f.roll += (clamp(-f.yawRate * 0.2 * (md.bank || 0) * Math.min(1, f.speed / (b.speed * 0.6)), -0.42, 0.42) - f.roll) * Math.min(1, dt * 4);   // bank into turns: swim.bank (0..1) only once measured; none by default
    if (md.lion) this.lionStroke(f, md, b, dt, st);
    return f.speed * (1 + (md.surge || 0) * f.pamp * md.pecDrive * Math.sin(f.pphase + 2.2));
  }

  // LIONFISH (swim.lion, 2026-12-22, owner: "I don't like its behavior, movement, how the fins act, how the tail waves"). It held its fans wide open
  // and beat its tail like a metronome at any pace. Footage (motion/lionfish.md v2): gliding = fans folded back flat on the flanks; braking, turning and
  // hanging still = fans open (open ~1 s, fold ~0.6 s, tips trail the roots); tail = a few slow sweeps, fading into a glide; hovering = tail almost still.
  // Sends: pamp = fold at the fan's root (0 open, 1 flat back, < 0 braking), pphase = the same at the tips, later.
  lionStroke(f, md, b, dt, st) {
    const turn = Math.abs(f.yawRate), go = st > b.speed * 0.3;
    f.lT = (f.lT || 0) - dt;
    if (f.lT <= 0) { f.lBeat = go && !f.lBeat; f.lT = f.lBeat ? 3.5 + R() * 2.5 : 2.5 + R() * 3; }   // tail bout, then glide
    if (!go) f.lBeat = false;
    const want = f.lBeat || f.scared > 0 ? st * 1.15 : st * 0.6;
    f.speed += (want - f.speed) * Math.min(1, dt * (want > f.speed ? 1.1 : go ? 0.35 : 0.9));
    const amp = f.lBeat ? 0.85 : go ? 0.2 : 0.08 + Math.min(0.3, turn * 0.5);
    f.lAmp = (f.lAmp || 0) + (amp - (f.lAmp || 0)) * Math.min(1, dt / 0.8); f.beat = f.lAmp;
    f.phase = f.lPh = (f.lPh === undefined ? f.phase : f.lPh) + dt * 6.2832 * (0.3 + 0.28 * clamp(f.lAmp / 0.85, 0, 1));   // 0.58 Hz in a bout (Gijon), slower as it fades
    const k = clamp((f.speed / b.speed - 0.3) / 0.45, 0, 1), open = clamp((turn - 0.22) / 0.35, 0, 1);
    const sk = f.stalk && f.lHang ? 1 : 0, fo = sk ? -0.12 : (0.08 + 0.84 * k * k * (3 - 2 * k)) * (1 - open) - 0.12 * open;
    if (f.fo === undefined) { f.fo = fo; f.foV = 0; f.foT = fo; }
    const om = fo > f.fo ? 5.5 : 3.6; f.foV += (om * om * (fo - f.fo) - 2 * om * f.foV) * dt; f.fo += f.foV * dt;
    f.foT += (f.fo - f.foT) * Math.min(1, dt / 0.3);
    f.pamp = f.fo; f.pphase = f.foT;
  }

  update(dt, cam, camDir, camera) { if (!(dt > 1e-4)) dt = 1e-4;   /* a zero or negative step turned the goldies' places into NaN, then all 53 fish (2026-12-22, tools/nanhunt.mjs) */
    dt = Math.min(dt, 0.072);   // was 0.05: under 20 fps the fish fell into slow motion (src/relaxviews.js gives at most 1/14 s)
    if (camera) { camera.updateMatrixWorld(); _fr.setFromProjectionMatrix(_pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); }
    const ALL = this.tank ? this.groups.flatMap((g) => g.fish) : null;   // FISH ARE SOLID TO EACH OTHER (owner 2026-11-24: 'The fish swim right through each other. That can't happen'; tools/fishprobe.mjs: 53 body crossings a second, there was no fish-fish rule at all)
    if (this.tank && this.foot) { water(dt); if (!this.newLife && OK() && this.all.some((f) => f.sp.beh.style === 'harem' || f.sp.beh.style === 'cleaner' || f.sp.beh.style === 'dartfish')) { this.okList = OK; this.newLife = settle(this, { floor: fishFloor, sand: sandY, ok: OK(), gap: caveGap, top: floorY, mouth: caveMouth(), bolt: { hover: reefAt(REEF.bolt.hover), lip: reefAt(REEF.bolt.lip), in: reefAt(REEF.bolt.in) } }); } if (this.newLife && this.newLife.station) callClient(this, dt); }
    if (this.tank && this.foot && OK()) {
      if (!fieldReady()) { const B = bommiePlacement(); buildRockField({ x: B.x, z: B.z, y0: B.y - 0.2, y1: BOM_TOP() + 0.7, top: bommieTop, gap: caveGap }); }
      const M = caveMouth(); if (M) { if (M.y === undefined) M.y = M.cells.reduce((a, c) => a + c[2], 0) / M.cells.length + 0.3; caveDirector(this, dt, M, (f) => startTour(this, f, M, OK(), hullR, fishFloor), CAVE_FISH); } }
    if (ALL) nearLists(this, ALL);
    // OUT OF THE PICTURE = EVERY THIRD FRAME (2027-01-01, owner: 'framerate was always a smooth 60 and now it dips'): 145 fish steered 60 times a second, most of them where nobody looks. One that was outside the picture (by more than
    // 0.4 m and its own length) moves every third frame by the three steps added up; before it can come into view it is back at every frame. Each takes its turn by its number, so the work is even. ?farstep=0 = off
    const DT = dt, THIN = FARSTEP && !!camera; this.turn3_ = ((this.turn3_ || 0) + 1) % 3;
    let gi_ = 0; for (const g of this.groups) { g.gi_ = gi_++;
      const sw = g.swM, sw2 = g.sw2M, mx = g.mxM, b = g.sp.beh, md = g.md, own = g.own || this.newLife && (b.style === 'cleaner' && this.newLife.station ? cleaner : b.style === 'dartfish' && this.newLife.hole ? firefish : null);
      for (const f of g.fish) {
        let dt = DT; if (f.owed) { dt += f.owed; f.owed = 0; }
        if (THIN && f.unseen_ && !f.fresh && !f.followed && !f.rail && dt < 0.045 && (f.i + g.gi_) % 3 !== this.turn3_) { f.owed = dt; continue; }
        const dc = Math.hypot(f.pos.x - cam.x, f.pos.z - cam.z);
        if (f.fresh) this.spawn(f, cam, camDir, true);
        else if (dc > FAR || !f.home) { f.timer -= dt; if (dc > FAR || f.timer <= 0) this.spawn(f, cam, camDir, false); }
        if (f.home && f.anem && f.anem.disc && !CLOWN_OLD) clownHome(f, dt, this.nestEnv || (this.nestEnv = this.makeNestEnv(f.anem, g)));   // clownfish at home have their own way of life (src/clownhome.js)
        else if (f.home && f.tour) tourStep(this, f, dt, md, b);
        else if (f.home && own) { if (f.scared > 0) f.scared -= dt; own(f, dt, this, g, fishFloor); }   // cleaners and firefish: src/newfish.js
        else if (f.home) {
          f.timer -= dt;
          // tank page: food in the water draws fish in (until it is eaten); a startled fish ignores it for a moment
          if (f.scared > 0) f.scared -= dt;
          else if (this.food && this.food.length) {
            let fp = null, fd = 9;
            for (const q of this.food) { if (q.eaten) continue; const d = f.pos.distanceTo(q.pos); if (d < fd) { fd = d; fp = q; } }
            if (fp) { f.tgt.copy(fp.pos); f.gait = Math.max(f.gait, 1.1); f.timer = 1; if (fd < f.size * 0.6 + 0.3) fp.eaten = true; }
          }
          if (f.vis) client(f, dt, this); else if (b.style === 'harem' && this.newLife) goldie(f, dt, this); else if (this.tank && this.life && this.foot && OK() && fieldReady() && LIFE[f.sp.id] && LIFE[f.sp.id].site) { this.okNow = OK(); this.okSoft = SOFTF; this.hullR = hullR; siteHold(f, dt, this); }   // at the cleaning station / in the goldie shoal: target and pace from src/newfish.js, steering below as ever
          if (f.gzWait > 0) { f.gzWait -= dt; if (f.gzWait <= 0 && !f.gz && !f.scared) f.timer = 0; }   // the measured gap is over: look for the next bite now (legs ran up to 25 s, so tangs grazed 4-8 % of the time)
          const gz = f.gz;
          if (this.tank && this.life && !f.anem) social(f, dt, this);
          if (gz && gz.wall && f.gz) {   // picking at the rock (lives.js): approach, then held on the spot
            if (!gz.on && f.pos.distanceTo(f.tgt) < 0.12 + f.size * 0.6) gz.on = true;
            if (gz.on) { f.gait = 0.05; f.timer = 1; if (!pickStep(f, dt, this)) { f.gz = null; f.pv = null; f.timer = 0; f.gzWait = gz.G.gap[0] + R() * (gz.G.gap[1] - gz.G.gap[0]); } }
            else if (f.timer <= 0) { f.gz = null; f.gzWait = 2; }
          } else if (gz && f.gz) {   // grazing: approach, then bite along the rock (see grazeStart)
            if (!gz.on && f.pos.distanceTo(f.tgt) < 0.15 + f.size * 0.6) gz.on = true;   // (approaches stalled 0.3-0.5 m short against the floor push)
            if (gz.on) { gz.t += dt; const ph = (gz.t % gz.G.bite) / gz.G.bite;
              if (gz.t > gz.dur || !this.grazeCentre(f, f.tgt)) { f.gzLast = { x: f.pos.x, z: f.pos.z, yaw: gz.yaw }; f.gz = null; f.timer = 0; f.gzWait = gz.G.gap[0] + R() * (gz.G.gap[1] - gz.G.gap[0]); }
              else { f.timer = 1; f.gait = ph < 0.35 ? gz.G.step * f.size / (0.35 * gz.G.bite) / b.speed : 0.03; } }   // each bite: a short move to the next spot, then still
            else if (f.timer <= 0) { f.gz = null; }
          }
          if (f.P && f.P.glide) this.glideStep(f, dt);   // CAVE GLIDE: target, rail and pace set along the route every frame
          let dx = f.tgt.x - f.pos.x, dy = f.tgt.y - f.pos.y, dz = f.tgt.z - f.pos.z, dl = Math.hypot(dx, dy, dz);
          // RE-TARGET COOL-DOWN (owner 2026-11-20: "some get stuck in a jerky swim session"; tools/fishjerk.mjs: longnose 8.8 and blue tang
          // 4.8 new targets a second): the lens / coral / rock checks drop a target that lies in their zone, and a fresh random one often lay
          // there too, so a fish could re-aim every frame and flail. At most one new target a second; meanwhile it holds its course.
          f.rtCd = (f.rtCd || 0) - dt;
          // LOOSE IN THE CAVE (2026-11-24, owner: 'swimming right into the left wall of the cave'; tools/cavestuck.mjs: the fish in the rock were
          // almost all free swimmers under the roof, not on a planned route, wedged 25-30 s): half a second loose under the roof = new target now,
          // which (caveTrip) plans its route out.
          if (this.tank && !f.anem && !(f.P && f.P.glide)) { const cq = caveGap(f.pos.x, f.pos.z); if (cq && f.pos.y < cq[1]) { f.inCaveFree = (f.inCaveFree || 0) + dt; if (f.inCaveFree > 0.5) { f.inCaveFree = 0; const P = f.P || (f.P = this.persona(f)); if (!this.caveTrip(f, P, true)) { f.timer = 0; f.rtCd = 0; } } } else f.inCaveFree = 0; }
          if (!f.vis && !f.gl && !f.gz && !(f.P && f.P.glide) && (f.timer <= 0 || dl < (f.caveLeg && f.P && f.P.caveN >= 1 && f.P.caveN <= 3 ? 0.06 + f.size * 0.25 : f.caveLeg ? 0.12 + f.size * 0.4 : f.anem && f.anem.nest ? -1 : 0.25 + f.size)) && f.rtCd <= 0) {   /* cave legs must really arrive (at 0.25 m + 1 BL a fish 'reached' the door half a metre outside it) */
            // LIONFISH HANGS STILL between moves (footage aug29: 14 s in one spot): on arrival it holds its place and heading 6-15 s, then one unhurried leg
            const hang = md.lion && !f.caveLeg && !f.lHang && !(f.scared > 0) && f.nRt; f.lHang = hang;
            if (hang) { f.lYaw = f.yaw; f.tgt.set(f.pos.x + Math.cos(f.yaw) * 1.5, f.pos.y, f.pos.z - Math.sin(f.yaw) * 1.5); f.gait = 0.04; f.timer = 6 + R() * 9; f.nRt++; f.rtCd = 1;
              const L = LIFE[f.sp.id]; if (L && L.stalk) { f.stalk = R() < L.stalk && !f.gl ? -(L.stalkP[0] + R() * (L.stalkP[1] - L.stalkP[0])) : 0; const q = f.stalk ? L.stalkS : L.hangS; f.timer = q[0] + R() * (q[1] - q[0]); } }   // hunting: nose down, fans wide, still
            else {
            f.hold = false; f.stalk = 0; this.retarget(f); f.lHang = !!f.hold; f.nRt = (f.nRt || 0) + 1; f.rtCd = 1; if (md.lion && !f.caveLeg) {
              // a spot inside a coral or the rock was dropped again a second later, each time for another random one: the fish wavered. It now picks a clear spot at once
              const bad = () => { const t = f.tgt, c = f.size * 0.6 + 0.25; if (fishFloor(t.x, t.z, t.y) > t.y - f.size * 0.5 - 0.08 || Math.hypot(t.x - cam.x, t.y - cam.y, t.z - cam.z) < 1.2 + f.size * 3) return true;
                for (const q of this.tank && OKF(f.anem) || []) if (Math.hypot(t.x - q[0], t.z - q[1]) < hullR(q, t.y) + c && t.y < q[6] + q[4] + 0.15) return true; return false; };
              for (let k = 0; k < 8 && bad() && !f.caveLeg; k++) this.retarget(f);
              f.gait = 0.9 + R() * 0.5; f.timer = 14 + R() * 8; }
            // LEGS NO STEEPER THAN THE FISH SWIMS (owner 2026-11-18, "Yes" to fixing the tilt): tank fish sat at pitchMax 30-60 % of the
            // time because 36-72 % of their targets lay steeper than it (probe: coral spots up the bommie wall 3-5 m away, 1-1.5 m up).
            // In the reference a fish is past its p10/p90 tilt ~20 % of the time. A leg's climb is capped at the species' pitchMax slope;
            // a taller climb takes several legs, as a real fish works its way up the reef. (Anemone hosts keep their own short hops.)
            // Each steep leg gets its own climb angle, drawn between level and pitchMax: a fixed cap at pitchMax pinned fish at the
            // limit (the pitch eases toward its target, so it never catches up: French 46 %), a fixed 0.7 x cap pinned them at that
            // value instead (regal pitch p50 0.14 = p90 0.15). The reference tilts spread (regal p10-p90 -8..+16 deg about 4).
            // TARGETS ABOVE THE FLOOR BAND (2026-11-20, FIXES line 6): a target inside the keep-off-the-floor band below made the fish
            // aim down while the band pushed it up, and a small-pitchMax fish (French 0.16, powder blue, longnose) see-sawed at its limit
            // 41-47 % of the time. The target now sits at least at the band's top (same envelope: highest floor within 0.35 m).
            // A WALL BESIDE IS NOT A FLOOR UNDER (2026-11-22, owner: "a huge majority of fish over the coral"): the ring took the highest floor
            // within 0.35 m, so a target in front of the base rock's cliff (1.4 m) was lifted over the crown: 3 % of picked targets lay above the
            // rock top, 35 % after this step. Ring points count up to 0.3 m over the target's own floor; the wall itself is the avoidance's job.
            if (this.tank && !f.anem && !f.gz && !f.caveLeg && !f.hold) { const m0 = floorY(f.tgt.x, f.tgt.z); let m = m0; for (let k = 0; k < 6; k++) { const a = k * 1.0472; m = Math.max(m, Math.min(m0 + 0.3, floorY(f.tgt.x + Math.cos(a) * 0.35, f.tgt.z + Math.sin(a) * 0.35))); }
              f.tgt.y = Math.max(f.tgt.y, bandOf(f) ? m0 + bandOf(f) : m + Math.max(0.12, b.depth[0] * 0.6) + 0.3); }
            if (this.tank && !f.anem && !f.caveLeg) { const h = Math.hypot(f.tgt.x - f.pos.x, f.tgt.z - f.pos.z), dn = f.P && f.tgt.y < f.pos.y - 0.15, lim = h * Math.tan(dn ? Math.max(DESC_MIN, (0.55 + 0.45 * R()) * (md.pitchMax || 0.6)) : R() * R() * (md.pitchMax || 0.6));   /* descents at least DESC_MIN rad: at the species pitch (French 0.16) a fish on the crown came down ~0.1 m a leg and 57 % of the fish stayed over the rock top (a fish sinks without tilting that far) */   /* 2026-11-22 (owner: "a huge majority of fish over the coral"): EVERY descent (not only face trips) at a real pitch: with R x R a fish on the crown came down ~0.1 m a leg, so 60 % stayed above the rock top though their targets were 0.8 m under it; climbs keep R x R */   /* face trips descend at a real pitch (R x R kept every other leg; with it a fish over the rock never got down the wall) */   // R x R (2026-11-20, owner: 'weird bobbing'): a uniform draw made half the legs steep, so tangs see-sawed at +-pitchMax for 3 s each (time at the limit ~50-70 % vs the reference's ~20 % past p10/p90); legs now lean level
              f.tgt.y = f.pos.y + clamp(f.tgt.y - f.pos.y, -lim, lim); }
            }
            dx = f.tgt.x - f.pos.x; dy = f.tgt.y - f.pos.y; dz = f.tgt.z - f.pos.z; dl = Math.hypot(dx, dy, dz);
          }
          dl = Math.max(dl, 1e-3); dx /= dl; dy /= dl; dz /= dl;
          // keep off the sand
          // SMOOTH FLOOR (owner 2026-11-20: "many of them have a weird bobbing"): the push below followed the scanned bommie's small bumps
          // under the fish, so crossing rough rock made it dip and rise. It now follows the highest floor within 0.35 m (refreshed 5x/s);
          // the exact surface still holds the hard stop after the move.
          f.flT = (f.flT || 0) - dt;
          // (2026-11-22: a ring point counts only up to 0.3 m over the floor right under the fish: in front of the base rock's 1.4 m wall the
          // ring read the crown as floor and pushed fish up over the reef, +0.13 of the vertical push near crown height; rock ahead handles walls)
          if (f.flT <= 0 || f.flS === undefined) { const fy = f.pos.y, m0 = floorIn(f.pos.x, f.pos.z, fy); let m = m0; for (let k = 0; k < 6; k++) { const a = k * 1.0472; m = Math.max(m, Math.min(m0 + 0.3, floorIn(f.pos.x + Math.cos(a) * 0.35, f.pos.z + Math.sin(a) * 0.35, fy))); } f.flS = f.flS === undefined ? m : f.flS + (m - f.flS) * 0.5; f.flT = 0.2; }
          let fl = f.flS + (bandOf(f) ? bandOf(f) - 0.3 : Math.max(0.12, b.depth[0] * 0.6));
          const cg = this.tank ? caveGap(f.pos.x, f.pos.z) : null, inCave = cg && f.pos.y < cg[1];   // in the cave: the floor band may not reach past mid-height, and the roof pushes down
          if (inCave) fl = Math.min(fl, Math.max(cg[0], sandY(f.pos.x, f.pos.z)) + Math.max(0.04, f.size * 0.3) - 0.3);
          else if (f.caveLeg) fl = Math.min(fl, fishFloor(f.pos.x, f.pos.z, f.pos.y) + f.size * 0.3 + 0.06 - 0.3);   // on a cave trip the fish comes down to the mouth's height (the usual band kept it ~0.4 m up, over the roof)
          // A CLOWNFISH AT HOME (owner 2026-12-21: "I don't see the clownfish living in the anemone"; tools/clownhome.mjs: 0 % of the time among the tentacles): the
          // keep-off-the-floor band (0.42 m over the rock) and the look-ahead held them half a metre above their own host. At the host only the body's own clearance counts.
          const nest = f.anem && f.anem.nest ? f.anem : null; if (nest) fl = fishFloor(f.pos.x, f.pos.z, f.pos.y) + f.size * 0.35 - 0.3;
          if (nest && dl < 0.08 + f.size * 0.3) { dx = Math.cos(f.yaw); dz = -Math.sin(f.yaw); dy *= 0.3; f.gait = Math.min(f.gait, 0.12); }   // arrived: it lingers there until its timer runs out (it used to pick a new spot every second and never got in)
          const dy0 = dy;
          if (f.pos.y < fl + 0.3 && !(f.visit && f.pos.distanceTo(f.tgt) < 1.2) && !(f.gz && f.pos.distanceTo(f.tgt) < 0.6)) dy += (fl + 0.3 - f.pos.y) * 4;
          const dy1 = dy;   // (a grazer closing on its rock may come down to it)
          if (nest) dy += clamp((f.tgt.y - f.pos.y) * 3, -1, 1);   // settles down into it level, as a clownfish does
          if (f.pos.y > 11) dy -= 1;
          if (f.caveLeg) { dy += (f.tgt.y - f.pos.y) * 3; const st = f.P && f.P.caveN; if (st >= 1 && st <= 3) f.gait = Math.min(f.gait, Math.max(0.22, dl * 0.5)); }   // CAVE LEGS: settle to the opening's height level (as the floor band does), and ease in slowly (a fish nosing into a hole slows right down)
          if (inCave && f.pos.y > cg[1] - f.size * 0.45 - 0.05) dy -= (f.pos.y - (cg[1] - f.size * 0.45 - 0.05)) * 8;
          // ROCK AHEAD (owner 2026-11-20: "fish swimming straight into the rock and disappearing"): the floor push above acts only once
          // the fish is already below the bommie surface at its own spot, so a fish heading at a wall went in before it could rise.
          // Probe the floor ahead on the current heading; where it stands above the fish, climb and turn away from the uphill side.
          if (fieldReady() && !(f.gz && f.gz.on) && !f.rail) {   // WALLS (2026-12-22): from the nose and up to ~1 m ahead the fish feels how near the rock is and which way is out, and turns ALONG it, keeping to one side until it is past
            const hx = Math.cos(f.yaw), hz = -Math.sin(f.yaw), c = (nest ? 0.02 : 0.1) + f.size * 0.3; let W = 0; f.wallT = (f.wallT || 0) - dt;
            for (const d of nest || f.lHang ? [0] : [0, 0.2, 0.45, 0.8]) { const r = f.size * 0.45 + d, x = f.pos.x + hx * r, z = f.pos.z + hz * r, q = rockDist(x, f.pos.y, z); if (q >= c) continue; const w = Math.min(1.4, (c - q) / c) * (1 - d * 0.75); if (w > W) { W = w; rockOut(x, f.pos.y, z, _n); } }
            if (W > 0) { const l = Math.hypot(_n[0], _n[2]); if (l > 0.35) { const nx = _n[0] / l, nz = _n[2] / l, side = nx * dz - nz * dx; if (!f.wallS || f.wallT <= 0) f.wallS = Math.abs(side) > 0.05 ? Math.sign(side) : (nx * hz - nz * hx >= 0 ? 1 : -1); f.wallT = 1.5;
                const into = Math.min(0, dx * nx + dz * nz), m = Math.min(1, W * 1.6); dx -= nx * into * m; dz -= nz * into * m; dx += (-nz * f.wallS * 1.3 + nx * 0.9) * W * 2; dz += (nx * f.wallS * 1.3 + nz * 0.9) * W * 2; }
              if (!f.caveLeg && !inCave) dy += Math.max(0, _n[1]) * W * 1.5; if (rockDist(f.tgt.x, f.tgt.y, f.tgt.z) < f.size * 0.25 + 0.05 && !f.gz) f.timer = 0; }
          } else if (!(f.gz && f.gz.on) && !f.rail && !f.lHang) {   // (a lionfish hanging still is going nowhere: this turned it away from its own resting spot, head swinging +-1 rad/s, tools/lionlog.mjs)
            const hx = Math.cos(f.yaw), hz = -Math.sin(f.yaw), clr = nest ? f.size * 0.25 : f.size * 0.5 + 0.08;
            const door = f.caveLeg && f.P && f.P.caveN >= 1 && f.P.caveN <= 3;   // threading the cave mouth: look only just past the nose (the far probes hit the cave's side walls and pushed the fish off the door)
            for (const d of door || nest ? [0.05] : [0.25, 0.6, 1.1]) {
              const px = f.pos.x + hx * (d + f.size * (door ? 0.5 : 1)), pz = f.pos.z + hz * (d + f.size * (door ? 0.5 : 1)), fy = f.pos.y, up = fishFloor(px, pz, fy) + clr - fy;
              if (up <= 0) continue;
              const k = Math.min(door ? 1.2 : 4, up / Math.max(d, 0.25) * 2.5), e = 0.15, gx = fishFloor(px + e, pz, fy) - fishFloor(px - e, pz, fy), gz = fishFloor(px, pz + e, fy) - fishFloor(px, pz - e, fy), gl = Math.hypot(gx, gz) || 1;
              dx -= gx / gl * k; dz -= gz / gl * k; dy += inCave || f.caveLeg ? 0 : k * 0.8;   /* in the cave or on a cave trip a wall turns the fish, never lifts it over the roof */   /* in the cave a wall ahead turns the fish, never lifts it into the roof */
              if (fishFloor(f.tgt.x, f.tgt.z, f.tgt.y) > f.tgt.y - clr) f.timer = 0;   // its target lies in the rock: pick another
              break;
            }
          }
          const dy2 = dy;
          // tank: keep off the lens (round 13, x1.4 fish: one swam into the camera and filled the frame, b22): within ~1 m + 3 body
          // lengths of the camera a fish turns away, like the rock slide below; its target is dropped if it lies there
          if (this.tank && (!f.followed || window.REEF2)) { const ox = f.pos.x - cam.x, oy = f.pos.y - cam.y, oz = f.pos.z - cam.z, l = Math.hypot(ox, oy, oz), rr = f.followed ? (PHONE ? 0.3 : 0.5) + f.size : 1.0 + f.size * 3;   // (the fish the camera is filming does not flee it: the camera keeps its own distance, doccam.js)
            if (l < rr && l > 1e-3) { const k = (rr - l) / rr * 6; dx += ox / l * k; dy += oy / l * k * 0.5; dz += oz / l * k; if (Math.hypot(f.tgt.x - cam.x, f.tgt.y - cam.y, f.tgt.z - cam.z) < rr) f.timer = 0; } }
          const dy3 = dy;
          // slide around rocks
          for (const rk of rocksAt(f.pos.x, f.pos.z)) {
            const ox = f.pos.x - rk.x, oy = (f.pos.y - rk.y) * (rk.r / rk.ry), oz = f.pos.z - rk.z, l = Math.hypot(ox, oy, oz), rr = rk.r * 1.12 + 0.12 + f.size * 0.6;
            if (l < rr && l > 1e-3) { const k = (rr - l) / rr * 6; dx += ox / l * k; dy += oy / l * k + k * 0.3; dz += oz / l * k; }
          }
          const dy4 = dy;
          // CORALS ARE SOLID (owner 2026-11-18: "Fish swim straight through corrals there is obviously a collision issue"): every kept colony
          // is a hull from its measured seat footprint (world.js MASS_DBG.ok: radius rl below 35 % of its height, rh above, up to its top);
          // near one a fish is pushed out sideways (and over it when near the top), as it slides round rocks above. Hard stop below.
          if (this.tank && OK()) for (const q of OKF(nest)) { if (f.visit && Math.hypot(f.visit.x - q[0], f.visit.z - q[1]) < 0.35) continue; 
            const ox = f.pos.x - q[0], oz = f.pos.z - q[1]; if (Math.abs(ox) > 3 || Math.abs(oz) > 3) continue;
            const top = q[6] + q[4], yr = (f.pos.y - q[6]) / Math.max(q[4], 0.05); if (yr < -0.2 || f.pos.y > top + f.size * 0.6 + 0.1) continue;
            const l = Math.hypot(ox, oz), rr = hullR(q, f.pos.y) + (nest ? f.size * 0.4 : f.size * 0.6 + 0.12);
            if (l < rr) { const k = (rr - l) / rr * 6, up = yr > 0.7 ? 1 : 0; if (l > 1e-3) { dx += ox / l * k * (1 - up * 0.5); dz += oz / l * k * (1 - up * 0.5); } dy += k * up; if (Math.hypot(f.tgt.x - q[0], f.tgt.z - q[1]) < rr - (nest ? 0.2 : 0.1) && f.tgt.y < top) f.timer = 0; }   // lift ONLY over the top (2026-11-20, FIXES line 6, tools/pitchwhy.mjs: a constant 0.2 k lift while sliding round a colony was 60-70 % of the vertical push holding fish nose-up at pitchMax with their target below)
          }
          const dy5 = dy;
          // KEEP CLEAR OF OTHER FISH: within ~1.5 body lengths of another fish, steer away from it (mostly sideways, a little up/down), stronger the closer it is
          if (ALL) for (const o of f.nb) { if (!o.home || o.pal === f) continue; const ox = f.pos.x - o.pos.x, oy = f.pos.y - o.pos.y, oz = f.pos.z - o.pos.z, rr = 0.75 * (f.size + o.size) + 0.06; if (Math.abs(ox) > rr || Math.abs(oz) > rr || Math.abs(oy) > rr) continue;
            const l = Math.hypot(ox, oy, oz); if (l >= rr) continue; const k = (rr - l) / rr * 5 * (o.size >= f.size * 0.7 ? 1 : 0.4); if (l > 1e-4) { dx += ox / l * k; dz += oz / l * k; dy += oy / l * k * 0.3; } else dx += k; }
          // give the viewer room
          const vx = f.pos.x - cam.x, vy = f.pos.y - cam.y, vz = f.pos.z - cam.z, vl = Math.hypot(vx, vy, vz);
          if (vl < 0.9 && !f.followed) { const k = (0.9 - vl) * 5; dx += vx / vl * k; dy += vy / vl * k; dz += vz / vl * k; }
          const hl = Math.hypot(dx, dz) || 1e-3;
          f.dbgDy = [dy0, dy1 - dy0, dy2 - dy1, dy3 - dy2, dy4 - dy3, dy5 - dy4, dy - dy5, hl];   // pitch-limit probe (tools/pitchwhy.mjs): target, floor band, rock ahead, lens, rocks, corals, viewer, horizontal
          // turn rate limit: swim.turnMax (rad/s) MEASURED in footage (tools/ref_track.py, clip frames); old typed values otherwise
          if (f.lHang) { const a = Math.atan2(-dz, dx), q = clamp((hl - 0.8) / 1.5, 0, 1) * 0.6; f.lYaw += wrap(a - f.lYaw) * q * Math.min(1, dt * 0.8); dx = Math.cos(f.lYaw) * hl; dz = -Math.sin(f.lYaw) * hl;
            if (f.timer === 0 && f.lHT > 0.1 && hl < 4) f.timer = f.lHT; f.lHT = f.timer; } else f.lHT = 0;   // hanging: it keeps its heading; only a real shove (a neighbour, a coral) turns it, slowly
          const dyaw = wrap(Math.atan2(-dz, dx) - f.yaw), turn = md.turnMax || (b.style === 'dart' || b.style === 'anemone' ? 5 : b.style === 'hover' ? 1.2 : 2.2);
          const arc = FISHFIX && this.tank && !nest && !(f.gz && f.gz.on) && !(f.vis && f.vis.on) ? Math.min(turn, Math.max(0.35, f.speed / Math.max(0.01, f.size) / 0.4)) : turn;   // a fish swims round a turn: radius at least 0.4 of its length (it spun on the spot at up to 3 rad/s)
          f.bobP += dt * (2.2 + (f.seed % 1));
          // slow wandering of heading, pitch and pace: swim.wander (0..1) only once MEASURED in footage; none by default
          // (owner, 2026-11-10: "no guessing"; the old amounts were typed in)
          const wv = md.wander || 0;
          const wn = wv * (0.6 * Math.sin(f.bobP * 0.37 + f.seed) + 0.4 * Math.sin(f.bobP * 0.83 + f.seed * 2.3));
          const wn2 = wv * (0.6 * Math.sin(f.bobP * 0.29 + f.seed * 1.7) + 0.4 * Math.sin(f.bobP * 0.71 + f.seed * 3.1));
          // swim.weave [amplitude rad, Hz]: the heading swings side to side about the course (French reference 0.6-4.1 s:
          // outline side-on <-> near head-on, +-0.5 rad at ~0.55 Hz, tools/ref_rear.py yaw series); MEASURED or none
          const wvA = md.weave ? md.weave[0] : 0, wvF = md.weave ? md.weave[1] : 0;
          if (wvA) f.weP = (f.weP === undefined ? f.seed * 6.2832 : f.weP) + dt * 6.2832 * wvF;
          const weave = wvA ? wvA * 6.2832 * wvF * Math.cos(f.weP) : 0;
          const gzOn = f.gz && f.gz.on, dyawG = gzOn ? wrap(f.gz.yaw - f.yaw) : dyaw;   // biting: face along the grazing line
          const want = clamp(dyawG * (md.yawGain || 3) + md.jitter * Math.sin(f.bobP * 1.7 + f.seed) + 0.55 * wn + weave, -arc, arc);
          f.yawRate += (want - f.yawRate) * Math.min(1, dt * (md.yawEase || (FISHFIX && !nest ? 3.5 : 5))); f.yaw = wrap(f.yaw + f.yawRate * dt);
          const lvl = FISHFIX && this.tank && !gzOn && !(f.vis && f.vis.on) && !f.stalk && !(f.scared > 0), pm = f.pmT = lvl ? Math.min(md.pitchMax || 0.6, f.size < 0.16 ? 0.35 : 0.26) : md.pitchMax || 0.6;   // swim.pitchMax (rad): steepest nose-up/down MEASURED in footage; old typed 0.6 otherwise
          // LEVEL ON ARRIVAL (owner 2026-11-20: "a weird bobbing"): near its target the aim was the angle to a point almost straight above or
          // below, and the pitch swung +-0.1..0.3 rad about once a second while the fish hovered (blue tang series). The climb angle now fades
          // to level over the last ~0.6 m of a leg.
          const arrive = THREE.MathUtils.smoothstep(dl, 0.15 + f.size, 0.75 + f.size);
          // LEVEL CLIMB (2026-11-20, owner: "fix nose tilt"; FIXES line 6, tools/pitchwhy.mjs: floor band + rock ahead + coral pushes were 95 % of
          // the vertical aim holding fish nose-up at pitchMax, lionfish pitch p50 0.35 rad): the body tilts toward its own PATH (dy0) plus a
          // quarter of the avoidance push; the rest lifts / lowers the fish with the body level (f.lift, applied with the move below)
          const dyA = dy - dy0, dyP = dy0 + (md.pitchPush ?? 0.25) * dyA;
          f.lift = (f.lift || 0) + (clamp(0.75 * dyA / Math.max(hl, 0.3) + (lvl ? 0.8 * (clamp(dy0 / Math.max(hl, 0.3), -0.6, 0.6) * arrive - Math.tan(f.pitch)) : 0), -0.8, 0.8) - (f.lift || 0)) * Math.min(1, dt / 0.6);   /* TRAVEL LEVEL (fish fix): the body tips only part of the slope of its way, the rest it rises or sinks level */   // eased (~0.6 s): an instant lift followed every push on/off and bobbed
          const pt = gzOn ? -f.gz.tilt : f.vis && f.vis.on ? f.vis.pitch : f.stalk && f.lHang ? f.stalk : f.lHang && FISHFIX && md.lion ? 0.09 + 0.13 * Math.sin((f.hc = (f.hc === undefined ? f.i * 9 : f.hc) + dt) * 0.37) /* a hanging lionfish is not rigid: footage lion_aug29 0-12 s (tools/lion_hang.py): tilt creeps ~2 deg/s, 17 deg over 10 s, drift 0.037 body lengths/s */ : clamp((lvl ? 0.55 : 1) * Math.atan2(dyP, Math.max(hl, Math.sqrt(Math.max(0, 1 - dy0 * dy0)), 0.3)) * arrive * clamp(f.speed / Math.max(0.01, 0.5 * b.speed), 0, 1) + 0.16 * wn2, -pm, pm) + (md.nose || 0);   /* md.nose: a kind that always swims nose-down (panther grouper) */   // 2026-11-24 (lionfish held 20-23 deg nose-down while hovering on a coral, tools/lionlog.mjs): sideways pushes that cancel left hl ~0 and the angle pinned at pitchMax; now never steeper than its own path, and a fish that has nearly stopped levels out   // biting: the measured head-down tilt
          // swim.pitchRate (rad/s): the fastest nose-up/down change MEASURED in footage (tools/patch_pitch.py); old typed response otherwise
          f.ptS = f.ptS === undefined || gzOn ? pt : f.ptS + (pt - f.ptS) * Math.min(1, dt / (md.pitchCalm || 0.6));   // NO NODDING (owner 2026-11-24: lionfish 'tilts up and down and bobs for no reason', tools/fishprobe.mjs ~2 nose reversals a second): the avoidance pushes flicker on and off frame to frame; the nose follows their slow average (~0.6 s, swim.pitchCalm per species)
          const dp = (f.ptS - f.pitch) * Math.min(1, dt * 2.5);
          f.pitch += md.pitchRate ? clamp(dp, -md.pitchRate * dt, md.pitchRate * dt) : dp;
          if (f.lHang && FISHFIX && md.lion && f.hc !== undefined) { const v = 0.037 * f.size * dt; f.pos.x += Math.cos(f.yaw) * v * Math.cos(f.hc * 0.61); f.pos.z -= Math.sin(f.yaw) * v * Math.cos(f.hc * 0.61); f.pos.y += v * Math.cos(f.hc * 0.73 + 1); }
          // tail, pectorals, dorsal/anal spread, belly fins, C-bend, fin drag, roll and speed: FishSystem.stroke (shared with the creature viewer)
          const v = this.stroke(f, md, b, dt, dyaw, wv, wn2);
          if (this.tank && this.life && LIFE[f.sp.id] && LIFE[f.sp.id].roll) rollTo(f, dt);
          const cp = Math.cos(f.pitch);   // per-stroke surge (swim.surge, only if MEASURED) is inside v
          const px0 = f.pos.x, pz0 = f.pos.z;
          const wv0 = gzOn && f.gz.wall ? 0 : v; f.pos.x += Math.cos(f.yaw) * cp * wv0 * dt; f.pos.y += Math.sin(f.pitch) * wv0 * dt + (gzOn ? 0 : f.lift || 0) * Math.max(v, 0.03) * dt; f.pos.z -= Math.sin(f.yaw) * cp * wv0 * dt;   // + LEVEL CLIMB lift
          if (ALL && !f.rail) for (const o of f.nb) { if (!o.home || o.pal === f) continue; const ox = f.pos.x - o.pos.x, oy = f.pos.y - o.pos.y, oz = f.pos.z - o.pos.z, md2 = 0.4 * (f.size + o.size); if (Math.abs(ox) > md2 || Math.abs(oz) > md2 || Math.abs(oy) > md2) continue;
            const l = Math.hypot(ox, oy, oz); if (l >= md2) continue; const push = (md2 - l) * 0.5 / Math.max(l, 1e-4); if (l > 1e-4) { f.pos.x += ox * push; f.pos.y += oy * push * 0.5; f.pos.z += oz * push; } else f.pos.x += md2 * 0.5; }   // hard stop: never inside another fish (each of the two moves out half the overlap; the rock and cave stops below still win)
          // WHOLE BODIES (fish fix 2026-12-28): the stop above is a ball round each middle, so a small fish still went through a big one's tail or head. Nose, front, back and tail of both: closer than 0.13 of the two lengths, they slide apart, faster the closer (never a jump).
          if (FISHFIX && ALL && !f.rail) for (const o of f.nb) { if (!o.home || o.pal === f) continue; const S2 = f.size + o.size, ex = f.pos.x - o.pos.x, ey = f.pos.y - o.pos.y, ez = f.pos.z - o.pos.z, r0 = 0.6 * S2; if (Math.abs(ex) > r0 || Math.abs(ez) > r0 || Math.abs(ey) > r0) continue;
            const fx = Math.cos(f.yaw) * f.size, fz = -Math.sin(f.yaw) * f.size, fy = Math.sin(f.pitch) * f.size, gx = Math.cos(o.yaw) * o.size, gz2 = -Math.sin(o.yaw) * o.size, gy = Math.sin(o.pitch) * o.size, m0 = 0.13 * S2; let bd = m0, bx = 0, bz = 0;
            for (let a = -0.42; a < 0.5; a += 0.28) for (let c = -0.42; c < 0.5; c += 0.28) { if (Math.abs(ey + fy * a - gy * c) > 0.22 * S2) continue; const hx = ex + fx * a - gx * c, hz = ez + fz * a - gz2 * c, h = Math.hypot(hx, hz); if (h < bd) { bd = h; bx = hx; bz = hz; } }
            if (bd < m0) { const q = (m0 - bd) / m0, sp = q * Math.max(1.6 * v, 0.5 * f.size) * 2 * dt * clamp(2 * o.size / S2, 0.3, 1.4), l = bd > 1e-3 ? bd : 1; f.pos.x += (bd > 1e-3 ? bx / l : Math.sin(f.yaw)) * sp; f.pos.z += (bd > 1e-3 ? bz / l : Math.cos(f.yaw)) * sp; } }
          const qx = f.pos.x, qy = f.pos.y, qz = f.pos.z, soft = fieldReady() && !f.rail;   // (after the fish-to-fish stop: that one stays hard, bodies never cross)
          if (f.rail) {   // RAIL (cave legs inside the rock): pulled back onto the checked line from where the leg began to its target, so a turning
            // fish never noses into the cave wall; floor and roof still hold. (Free steering snagged on the lip and froze fish for 20 s.)
            const ax = f.rail[0], az = f.rail[1], bx = f.tgt.x - ax, bz = f.tgt.z - az, bl = bx * bx + bz * bz || 1, t = clamp(((f.pos.x - ax) * bx + (f.pos.z - az) * bz) / bl, 0, 1);
            { let cx = (ax + bx * t - f.pos.x) * Math.min(1, dt * 3), cz = (az + bz * t - f.pos.z) * Math.min(1, dt * 3); const cl = Math.hypot(cx, cz), cm = 0.06 * dt; if (cl > cm) { cx *= cm / cl; cz *= cm / cl; } f.pos.x += cx; f.pos.z += cz; }   // pull back onto the path at most 0.15 m/s (2026-11-24: an uncapped pull yanked fish at up to 3 m/s)
            const g3 = caveGap(f.pos.x, f.pos.z); if (g3) f.pos.y = clamp(f.pos.y, Math.max(g3[0], sandY(f.pos.x, f.pos.z)) + f.size * 0.3, g3[1] - f.size * 0.3);
          } else if (soft) {   // CONTACT (2026-12-22): head, middle and tail are kept a body's half width off the rock along the way OUT of it; all pushes are eased below, so a touch is a slide
            const cy = Math.cos(f.yaw), sy = Math.sin(f.yaw), on = f.gz && f.gz.on; let px = 0, py = 0, pz = 0, pm2 = 0; for (const a of [0.45, 0, -0.45]) { const x = f.pos.x + cy * f.size * a, z = f.pos.z - sy * f.size * a, q = (on ? (a ? 0.01 : -9) : f.size * (a ? 0.06 : 0.13) + 0.03) - rockDist(x, f.pos.y, z); if (q > pm2) { pm2 = q; rockOut(x, f.pos.y, z, _n); px = _n[0] * q; py = _n[1] * q; pz = _n[2] * q; } }
            if (pm2 > 0) { f.pos.x += px; f.pos.y += py; f.pos.z += pz; const vx = qx - px0, vz = qz - pz0, l = Math.hypot(px, py, pz), into = (vx * px + vz * pz) / l; if (into < 0) { f.pos.x -= px / l * into * 0.9; f.pos.z -= pz / l * into * 0.9; } }
            const fs = (f.visit && Math.hypot(f.visit.x - f.pos.x, f.visit.z - f.pos.z) < 0.5 + f.size ? sandY(f.pos.x, f.pos.z) : sandNet(f.pos.x, f.pos.z)) + f.size * 0.3;   /* visit: it is pecking at a clam or a snail (src/visits.js), which stands in the net */ if (f.pos.y < fs) f.pos.y = fs;
          } else if (this.rockTop && !(f.gz && f.gz.on)) {   // hard stop: never inside the rock (a wall: stay put sideways and rise; a slope: sit on it)
            const fr = fishFloor(f.pos.x, f.pos.z, f.pos.y) + f.size * 0.3;
            const cvB = f.caveLeg || inCave;   // at the cave a wall is a wall: step back, never pop up onto the rock top (an emperor turning in the mouth landed on the crown)
            if (f.pos.y < fr && cvB && fr - f.pos.y > f.size * 0.5) { f.pos.x = px0; f.pos.z = pz0; }
            else if (f.pos.y < fr) { if (fr - f.pos.y > f.size && fishFloor(px0, pz0, f.pos.y) + f.size * 0.3 <= f.pos.y + 0.02) { f.pos.x = px0; f.pos.z = pz0; f.pos.y += Math.min(fr - f.pos.y, v * dt); } else f.pos.y = fr; }
          }
          if (this.rockTop && FISH_HEAD && !soft && !f.rail && !f.caveLeg && !inCave) {   // HEAD AND TAIL OUT OF THE ROCK (owner 2026-11-24, screenshot: 'poor guy is stuck in
            // the mushrooms'). Only the point under the middle was held out of the rock, and not at all while grazing: tools/fishrock.mjs (3 layouts x 45 s,
            // head / middle / tail vs the rock mesh) found yellow tangs grazing 10-30 cm deep in it (up to 73 cm). Now a head or tail in the rock slides
            // the fish along its own body out of it (head in: back off; tail in: ease forward), turning included; a grazer may touch, 2 cm, no more.
            const cy = Math.cos(f.yaw), sy = Math.sin(f.yaw), mg = f.gz && f.gz.on ? -0.02 : 0.03;
            for (const a of [0.45, -0.45]) { const hx = f.pos.x + cy * f.size * a, hz = f.pos.z - sy * f.size * a, pn = fishFloor(hx, hz, f.pos.y) + mg - f.pos.y;
              if (pn > 0) { const st = Math.min(f.gl ? 3 * f.size * dt : f.size * 0.45, Math.max(0.6 * dt, pn * 0.5)) * Math.sign(a);   /* goldies: slid back over time, never a 0.45-length pop in one frame (tools/newfish_probe.mjs) */ f.pos.x -= cy * st; f.pos.z += sy * st; } }
          }
          if (this.tank) { const g2 = caveGap(f.pos.x, f.pos.z); if (g2 && f.pos.y < g2[1] && f.pos.y > g2[1] - f.size * 0.3) f.pos.y = g2[1] - f.size * 0.3; }   // hard stop: never through the cave roof
          const hx0 = f.pos.x, hy0 = f.pos.y, hz0 = f.pos.z;
          if (this.tank && OK()) for (const q of OKF(nest)) { if (f.visit && Math.hypot(f.visit.x - q[0], f.visit.z - q[1]) < 0.35) continue;   // hard stop: never inside a colony's hull (out by the shorter way: sideways, or over the top near it)
            const ox = f.pos.x - q[0], oz = f.pos.z - q[1]; if (Math.abs(ox) > 3 || Math.abs(oz) > 3) continue;
            const top = q[6] + q[4], yr = (f.pos.y - q[6]) / Math.max(q[4], 0.05); if (yr < 0 || f.pos.y > top + f.size * 0.3) continue;
            const l = Math.hypot(ox, oz), rr = hullR(q, f.pos.y) + f.size * 0.3; if (l >= rr) continue;
            if (top + f.size * 0.3 - f.pos.y < rr - l) f.pos.y = top + f.size * 0.3; else if (l > 1e-3) { f.pos.x = q[0] + ox / l * rr; f.pos.z = q[1] + oz / l * rr; } else f.pos.x = q[0] + rr;
          }
          if (soft) {   // every push out of rock, coral or another fish becomes a speed that builds and fades (no single-frame pops)
            const V = f.cv || (f.cv = [0, 0, 0]); let ex = (f.pos.x - qx) * 7, ey = (f.pos.y - qy) * 7, ez = (f.pos.z - qz) * 7; const e = Math.hypot(ex, ey, ez), m = 0.45; if (e > m) { ex *= m / e; ey *= m / e; ez *= m / e; } const r = Math.min(1, dt * 16); V[0] += (ex - V[0]) * r; V[1] += (ey - V[1]) * r; V[2] += (ez - V[2]) * r; f.pos.set(qx + V[0] * dt, qy + V[1] * dt, qz + V[2] * dt);
          } else if (f.gl) { const ex = f.pos.x - hx0, ey = f.pos.y - hy0, ez = f.pos.z - hz0, e = Math.hypot(ex, ey, ez), m = 4 * f.size * dt; if (e > m) f.pos.set(hx0 + ex * m / e, hy0 + ey * m / e, hz0 + ez * m / e); }   // goldies: eased out of a coral's hull over a few frames, not in one
        }
        if (this.tank) clamStop(f, dt);   // the last word: no body inside a giant clam (src/lives.js)
        if (f.home) { const o = f.i * 4;
          sw[o] = f.phase; sw[o + 1] = f.bend; sw[o + 2] = f.beat; sw[o + 3] = f.pphase;
          sw2[o] = f.pamp; sw2[o + 1] = f.spread; sw2[o + 2] = md.median ? f.mph : f.seed; sw2[o + 3] = md.flow && !md.pelFold ? (f.drag || 0) : (f.pelOpen || 0);
        }
        const bob = md.bob * Math.sin(f.bobP);
        // Per-stroke body motion, only where MEASURED (tools/ref_bob.py, narrow band at the stroke rate, above noise):
        // swim.lift (body lengths) and swim.strokePitch (radians). None measured so far: the emperor and French show none
        // above noise in the reference video (owner, 2026-11-10: the nose-up on every stroke was a guess). No tail-beat roll.
        _e.set(f.roll, f.yaw, f.pitch + bob * 0.1 + (md.strokePitch || 0) * f.pamp * Math.sin(f.pphase)); _q.setFromEuler(_e);
        _p.copy(f.pos); _p.y += (bob * 0.05 + (md.lift || 0) * f.pamp * Math.sin(f.pphase + 1.2)) * f.size;
        _m.compose(_p, _q, _s.setScalar(f.size)); _m.toArray(mx, f.i * 16);
      }
      // PERF (2026-11-17): draw only the fish whose bounding sphere (1.2 body lengths: tail, opened fins, sheet box) is in view
      // FAR TIER: a fish shorter than 1/9 of the screen height draws the light mesh (back to full above 1/7: no flicker at the edge)
      const A = g.im.instanceMatrix.array, B = g.swim.array, C = g.swim2.array; let k = 0;
      const AL = g.imL.instanceMatrix.array, BL = g.swimL.array, CL = g.swim2L.array; let kl = 0;
      const sk = camera && camera.isPerspectiveCamera ? 0.5 / Math.tan(camera.fov * Math.PI / 360) : 0;
      // the far ones first, within a kind and between kinds: a clear fin writes depth, so whatever is behind it has to be there already
      const seen = g.seen || (g.seen = g.fish.slice()); if (camera) { const c = camera.position; let n1 = 1e9, n2 = 1e9; for (const f of seen) { const o = f.i * 16; f.eyeD = Math.hypot(mx[o + 12] - c.x, mx[o + 13] - c.y, mx[o + 14] - c.z); if (f.lite) n2 = Math.min(n2, f.eyeD); else n1 = Math.min(n1, f.eyeD); } seen.sort((a, b) => b.eyeD - a.eyeD); if (g.im.material.transparent) { g.im.renderOrder = 0.5 / (1 + n1) - 0.6; g.imL.renderOrder = 0.5 / (1 + n2) - 0.6; } }
      for (const f of seen) {
        const i = f.i; _sph.center.set(mx[i * 16 + 12], mx[i * 16 + 13], mx[i * 16 + 14]); _sph.radius = f.size * 1.2 + 0.05;
        if (camera && !_fr.intersectsSphere(_sph)) { _sph.radius += f.size + 0.4; f.unseen_ = !_fr.intersectsSphere(_sph); continue; } f.unseen_ = false;
        // (v256 also left out fish behind the rock on phones; taken out in v257 with the lionfish fault: it saved next to nothing)
        if (sk && FAR_TIER) { const sf = f.size * sk / Math.max(0.05, _sph.center.distanceTo(camera.position)); f.lite = f.lite ? sf < LITE_AT * 9 / 7 : sf < LITE_AT; } else f.lite = false;
        if (g.eyeA) this.face(g, f, dt, g.eyeA[f.lite ? 1 : 0].array, (f.lite ? kl : k) * 4);
        if (f.lite) { AL.set(mx.subarray(i * 16, i * 16 + 16), kl * 16); BL.set(sw.subarray(i * 4, i * 4 + 4), kl * 4); CL.set(sw2.subarray(i * 4, i * 4 + 4), kl * 4); kl++; continue; }
        A.set(mx.subarray(i * 16, i * 16 + 16), k * 16); B.set(sw.subarray(i * 4, i * 4 + 4), k * 4); C.set(sw2.subarray(i * 4, i * 4 + 4), k * 4); k++;
      }
      g.im.count = k; g.imL.count = kl; if (g.warm_ === undefined) g.warm_ = 0; if (g.warm_ < 240) g.warm_++; else if (FARSTEP) { g.im.layers.mask = k ? 1 : 0; g.imL.visible = kl > 0; }   // (layers for the full one: the light one hangs under it) nobody of this kind in view = not handed to the card at all (an empty one still cost its whole set-up); the first seconds as before, so its picture and shader are ready early
      if (k) { g.im.instanceMatrix.needsUpdate = true; g.swim.needsUpdate = true; g.swim2.needsUpdate = true; }   // nothing in view = nothing sent (2026-12-22, phone framerate)
      if (g.eyeA) for (const a of g.eyeA) a.needsUpdate = true;
      if (kl) { g.imL.instanceMatrix.needsUpdate = true; g.swimL.needsUpdate = true; g.swim2L.needsUpdate = true; }
    }
  }

  // the fish closest to the centre of view
  startle(f, from) {     // tank page: a tap makes the fish dart away from where it came from
    f.gz = null; _p.subVectors(f.pos, from); _p.y = 0; _p.normalize(); _p.y = 0.25;
    f.tgt.copy(f.pos).addScaledVector(_p, 3.5); f.gait = 1.8; f.burst = true; f.bt = 0.5; f.timer = 2.2; f.scared = 2.2;
  }

  pick(cam, dir) {
    let best = null, bs = 0.9;
    for (const f of this.all) {
      _p.subVectors(f.pos, cam); const d = _p.length(); if (d > 14 || d < 0.2) continue;
      const c = _p.dot(dir) / d + f.size * 0.25 - d * 0.004; if (c > bs) { bs = c; best = f; }
    }
    return best;
  }
}
