// TWELVE MORE FISH (2026-12-31, owner: 'make me another 12 fish'). Sizes, pace, habits with sources: motion/new12.md. Plates, steps, traps: builds/new12/ROUTE.md. src/tenspecies.js adds these to its list.
const L = [0.25, 1.1, 1.0, 0.6], base = { photo: true, finGlass: true, thick: 0.07, look: L, bleed: '#444444' };
const still = { k: 0, flare: 0, kick: 0, tailLag: 0, bob: 0, jitter: 0, pecAlt: 0 };
export const NEW12 = [
  { id: 'batfish', name: 'Longfin Batfish', latin: 'Platax teira', length: 0.26, ...base,      // hangs in small groups, tall stiff body, slow rowing side fins, a lazy tail
    swim: { ...still, spine: 0.31, mode: 'row', amp: 0.9, k: 1.2, env: 0.72, ripple: 0.25, pec: 1, pecF: 1.24, pecV: 0.6, pecFull: true, flap: 0, pause: 0.3, idleBeat: 0.55, turnTail: 0.5, fmul: 0.4, turnMax: 0.9, turnBend: 0.32, bendMax: 0.7, pitchRate: 0.6, pitchMax: 0.25, fins: [0.14, 0.14, 0.35], pelFold: 1 },
    beh: { count: 2, speed: 0.22, depth: [0.8, 2.4], range: 6, school: 2, style: 'cruise' } },
  { id: 'birdwrasse', name: 'Bird Wrasse', latin: 'Gomphosus varius', length: 0.165, ...base,  // flies on its side fins, never still (Walker & Westneat 1997: 1-6 lengths a second)
    swim: { ...still, spine: 0.31, mode: 'flap', amp: 1.0, env: 0.6, ripple: 0.2, pec: 1, pecF: 1.9, pecV: 2.2, pecFull: true, flap: -1, pause: 0, idleBeat: 0, turnTail: 0.6, fmul: 0.6, turnMax: 3.5, turnBend: 0.3, bendMax: 0.8, pitchRate: 1.8, pitchMax: 0.6, lift: 0.015, fins: [0.12, 0.12, 0.5] },
    beh: { count: 1, speed: 0.5, depth: [0.3, 2.0], range: 8, style: 'cruise' } },
  { id: 'sailfin', name: 'Sailfin Tang', latin: 'Zebrasoma desjardinii', length: 0.19, ...base,
    swim: { ...still, spine: 0.31, mode: 'row', amp: 1.1, env: 0.6, ripple: 0.15, pec: 1, pecF: 1.72, pecV: 1.3, pecFull: true, flap: 0.4, pause: 0, idleBeat: 0.1, turnTail: 0.9, fmul: 0.447, turnMax: 1.8, turnBend: 0.36, bendMax: 0.82, pitchRate: 1.1, pitchMax: 0.35, fins: [0.2, 0.2, 0.3] },
    beh: { count: 1, speed: 0.35, depth: [0.4, 2.0], range: 6, style: 'cruise' } },
  { id: 'naso', name: 'Orangespine Unicornfish', latin: 'Naso lituratus', length: 0.25, ...base,
    swim: { ...still, spine: 0.31, mode: 'row', amp: 1.0, env: 0.6, ripple: 0.15, pec: 1, pecF: 1.48, pecV: 1.2, pecFull: true, flap: 0.4, pause: 0.2, idleBeat: 0.35, turnTail: 0.9, fmul: 0.447, turnMax: 1.4, turnBend: 0.36, bendMax: 0.82, pitchRate: 0.9, pitchMax: 0.3, fins: [0.14, 0.14, 0.3] },
    beh: { count: 1, speed: 0.42, depth: [0.6, 2.4], range: 8, style: 'cruise' } },
  { id: 'undulate', name: 'Orange-lined Triggerfish', latin: 'Balistapus undulatus', length: 0.185, ...base,   // rigid body on two rippling fins (Korsmeyer 2002; its own clip 5376: side fins 1.38 a second)
    swim: { ...still, spine: 0.42, median: { start: 0.62, wave: 0.5, amp: 0.42, slip: 0.6 }, mode: 'row', env: 0.7, amp: 1.0, ripple: 0.4, opp: 0, pec: 1, pecF: 0.6, pecV: 0.8, pecFull: true, pecIdle: 0.2, pecDrive: 1, flap: 0, coast: 0, drag: 0.5, pause: 0, idleBeat: 0, turnTail: 0.4, fmul: 0.88, turnMax: 1.2, turnBend: 0, bendMax: 0, pitchRate: 0.9, pitchMax: 0.5, fins: [0.1, 0.1, 0.3] },
    beh: { count: 1, speed: 0.2, depth: [0.2, 1.4], range: 4, style: 'cruise' } },
  { id: 'squirrel', name: 'Crown Squirrelfish', latin: 'Sargocentron diadema', length: 0.115, ...base,   // by day under a ledge, hovering (FishBase)
    swim: { ...still, spine: 0.32, mode: 'row', amp: 0.8, k: 4.0, env: 0.35, ripple: 0.25, pec: 1, pecF: 0.8, pecV: 0.5, pecFull: false, pecAmp: 0.75, pecIdle: 0.4, pecDrive: 0.7, flap: 0, kick: 0.6, coast: 0.8, pause: 0.5, idleBeat: 0.2, turnTail: 0.8, fmul: 0.6, turnMax: 2.4, turnBend: 0.35, bendMax: 0.75, pitchRate: 1.2, pitchMax: 0.4, fins: [0.14, 0.14, 0.5] },
    beh: { count: 2, speed: 0.08, depth: [0.15, 0.8], range: 1.6, style: 'hover' } },
  { id: 'kasmira', name: 'Bluestripe Snapper', latin: 'Lutjanus kasmira', length: 0.18, ...base,         // by day a drifting group by the reef
    swim: { ...still, spine: 0.31, mode: 'row', amp: 0.75, k: 4.2, env: 0.35, ripple: 0.2, pec: 1, pecF: 0.69, pecV: 0.7, pecFull: false, pecAmp: 0.7, pecIdle: 0.4, pecDrive: 0.6, flare: 0.05, flap: 0, kick: 0.6, coast: 1.2, pause: 0.6, idleBeat: 0.35, turnTail: 0.8, fmul: 0.6, turnMax: 1.5, turnBend: 0.4, bendMax: 0.75, pitchRate: 0.8, pitchMax: 0.3, fins: [0.14, 0.14, 0.5] },
    beh: { count: 3, speed: 0.18, depth: [0.5, 1.8], range: 4, school: 3, style: 'cruise' } },
  { id: 'chromis', name: 'Blue-green Chromis', latin: 'Chromis viridis', length: 0.062, ...base,          // a cloud over a branching coral
    swim: { ...still, spine: 0.32, mode: 'row', amp: 0.7, k: 4.2, env: 0.35, ripple: 0.2, pec: 1, pecF: 1.32, pecV: 1.0, pecFull: true, flap: 0.3, pause: 0.2, idleBeat: 0.2, turnTail: 0.8, fmul: 0.5, turnMax: 3.5, turnBend: 0.25, bendMax: 0.75, pitchRate: 2, pitchMax: 0.6, fins: [0.14, 0.14, 0.35] },
    beh: { count: 5, speed: 0.09, depth: [0.4, 1.8], range: 1.5, school: 5, style: 'hover' } },
  { id: 'coris', name: 'Yellowtail Coris', latin: 'Coris gaimard', length: 0.2, ...base,
    swim: { ...still, spine: 0.31, mode: 'flap', amp: 1.0, env: 0.6, ripple: 0.2, pec: 1, pecF: 1.31, pecV: 1.3, pecFull: true, flap: -1, pause: 0.1, idleBeat: 0, turnTail: 0.7, fmul: 0.6, turnMax: 2.4, turnBend: 0.34, bendMax: 0.82, pitchRate: 1.4, pitchMax: 0.6, lift: 0.012, fins: [0.12, 0.12, 0.5] },
    beh: { count: 1, speed: 0.36, depth: [0.15, 1.2], range: 7, style: 'cruise' } },
  { id: 'trevally', name: 'Bluefin Trevally', latin: 'Caranx melampygus', length: 0.36, ...base,          // the only tail swimmer among the big ones: patrols the reef wall and turns back
    swim: { ...still, spine: 0.31, mode: 'row', amp: 0.85, k: 3.6, env: 0.22, ripple: 0, stride: 0.65, pec: 0.8, pecF: 0.3, pecV: 1.1, pecFull: false, pecAmp: 0.25, pecIdle: 0.18, pecDrive: 0.8, flap: 0, pause: 0, idleBeat: 0.7, turnTail: 0.6, fmul: 0.9, turnMax: 1.3, turnBend: 0.4, bendMax: 0.8, yawEase: 3.5, pitchRate: 0.8, pitchMax: 0.25, fins: [0.05, 0.05, 0.25] },
    beh: { count: 1, speed: 0.55, depth: [1.0, 2.6], range: 10, style: 'cruise' } },
  { id: 'puffer', name: 'Blackspotted Puffer', latin: 'Arothron nigropunctatus', length: 0.17, ...base,   // dorsal and anal fin scull together, side fins fan, the tail only steers
    swim: { ...still, spine: 0.45, median: { start: 0.74, wave: 0.6, amp: 0.55, slip: 0.7 }, mode: 'row', amp: 0.8, env: 0.7, ripple: 0.4, opp: 0, pec: 1.2, pecF: 1.6, pecV: 0.5, pecFull: true, pecIdle: 0.6, pecDrive: 1, flap: 0, coast: 0, drag: 0.5, pause: 0, idleBeat: 0, turnTail: 0.6, fmul: 0.5, turnMax: 1.2, turnBend: 0.1, bendMax: 0.25, pitchRate: 0.5, pitchMax: 0.25, fins: [0.1, 0.1, 0.2] },
    beh: { count: 1, speed: 0.12, depth: [0.2, 1.2], range: 3, style: 'hover' } },
  { id: 'napoleon', name: 'Napoleon Wrasse', latin: 'Cheilinus undulatus', length: 0.5, ...base,           // the giant: slow full strokes of the side fins, the tail trails
    swim: { ...still, spine: 0.31, mode: 'flap', amp: 0.9, env: 0.6, ripple: 0.25, pec: 1, pecF: 0.78, pecV: 0.5, pecFull: true, flap: -1, pause: 0.4, idleBeat: 0.12, turnTail: 0.7, fmul: 0.6, turnMax: 0.7, turnBend: 0.4, bendMax: 0.75, pitchRate: 0.4, pitchMax: 0.2, fins: [0.12, 0.12, 0.5] },
    beh: { count: 1, speed: 0.35, depth: [0.9, 2.2], range: 9, style: 'cruise' } },
];
// moving eyes: centre and radius on the 2048 skin (shots/n10_heads_*.jpg), how far they turn
export const EYES12 = {
  batfish: { c: [168, 710], r: 43, lim: 0.17 }, birdwrasse: { c: [463, 689], r: 37, lim: 0.2 }, chromis: { c: [259, 707], r: 65, lim: 0.17 }, coris: { c: [260, 692], r: 36, lim: 0.2 }, kasmira: { c: [307, 649], r: 70, lim: 0.17 }, napoleon: { c: [377, 591], r: 25.5, lim: 0.22, alone: true },
  naso: { c: [351, 580], r: 48, lim: 0.18 }, puffer: { c: [367, 623], r: 58, lim: 0.2, alone: true }, sailfin: { c: [323, 588], r: 54, lim: 0.18 }, squirrel: { c: [266, 683], r: 83, lim: 0.14 }, trevally: { c: [273, 636], r: 37, lim: 0.16 }, undulate: { c: [466, 512], r: 43, lim: 0.2, alone: true },
};
const graze = { bite: 0.26, chew: [1, 4], every: [16, 45], yawn: [150, 400], calm: [-0.82, 0.22] }, pick = { bite: 0.13, chew: [0, 1], every: [5, 18], yawn: [150, 420], calm: [-0.8, 0.26] }, hunt = { bite: 0.16, chew: [0, 0], every: [70, 200], yawn: [80, 220], calm: [-0.88, 0.14] };
export const HOW12 = { batfish: { open: 0.18, ...pick }, birdwrasse: { hinge: [0.038, -0.012], open: 0.12, ...pick }, sailfin: { open: 0.16, ...graze }, naso: { open: 0.18, ...graze }, undulate: { open: 0.18, ...graze, chew: [2, 5] }, squirrel: { open: 0.3, ...hunt, every: [40, 120] }, kasmira: { open: 0.3, ...hunt, every: [40, 120] },
  chromis: { open: 0.24, ...pick }, coris: { open: 0.24, ...pick }, trevally: { open: 0.35, ...hunt }, puffer: { open: 0.16, ...graze, chew: [2, 5] }, napoleon: { open: 0.24, ...hunt, every: [30, 90], yawn: [90, 240] } };
export const FLAT12 = { undulate: [0.074, 0.3] }, STREAM12 = { batfish: [0.09, -0.08, 1.15] };      // src/fishkit.js: a flat cheek under a high eye; long fin tips
// the separate tank (tank12.html): how many, middle of its beat, how far it roams, height over the sand, stops
export const HOME12 = {
  batfish: { n: 3, c: [0.4, -0.4], r: 2.8, y: [1.2, 2.3], rest: 0.35, hold: [2, 7], go: [0.6, 1.1], with: [0.9, 0.7] }, birdwrasse: { n: 2, c: [0, 0.4], r: 3.0, y: [0.4, 1.9], rest: 0.03, hold: [0.3, 0.8], go: [0.7, 1.15] },
  sailfin: { n: 2, c: [-0.8, 0.2], r: 2.6, y: [0.6, 1.8], rest: 0.1, hold: [0.6, 1.8], go: [0.7, 1.15], with: [1.1, 0.7] }, naso: { n: 2, c: [0.4, 0], r: 3.2, y: [0.8, 2.1], rest: 0.12, hold: [0.8, 2.5], go: [0.7, 1.1] }, undulate: { n: 1, c: [1.3, 0.7], r: 2.0, y: [0.2, 1.0], rest: 0.35, hold: [1, 4], go: [0.7, 1.2] },
  squirrel: { n: 4, c: [-1.3, 1.0], r: 1.2, y: [0.15, 0.55], rest: 0.65, hold: [3, 11], go: [0.6, 1.3] }, kasmira: { n: 6, c: [-0.6, -0.5], r: 2.0, y: [0.5, 1.4], rest: 0.4, hold: [2, 8], go: [0.7, 1.1], with: [0.8, 0.5] }, chromis: { n: 9, c: [0.7, 1.2], r: 1.0, y: [0.5, 1.4], rest: 0.5, hold: [0.8, 3], go: [0.5, 1.5], short: 0.7 },
  coris: { n: 1, c: [0.2, 0.6], r: 2.8, y: [0.15, 1.0], rest: 0.1, hold: [0.6, 2], go: [0.7, 1.15] }, trevally: { n: 2, c: [0, -0.6], r: 3.8, y: [1.1, 2.3], rest: 0, hold: [0.5, 1], go: [0.8, 1.2] }, puffer: { n: 1, c: [1.2, 1.1], r: 1.6, y: [0.2, 0.9], rest: 0.5, hold: [2, 7], go: [0.6, 1.1] }, napoleon: { n: 1, c: [-0.2, -0.8], r: 3.4, y: [0.9, 1.9], rest: 0.15, hold: [1.5, 4], go: [0.7, 1.05] },
};
// Reef Room 2: how they spend their time (src/lives.js reads these)
export const LIFE12 = {
  batfish: { pair: [120, 16], close: 2.4, hold: 0.35, holdS: [2, 7] }, sailfin: { hold: 0.1, holdS: [0.6, 1.8] }, naso: { hold: 0.12, holdS: [0.8, 2.5] }, undulate: { hold: 0.35, holdS: [1, 4] }, puffer: { hold: 0.5, holdS: [2, 7] }, napoleon: { hold: 0.15, holdS: [1.5, 4] },
  birdwrasse: { hold: 0.03, holdS: [0.3, 0.8] }, coris: { hold: 0.1, holdS: [0.6, 2] }, squirrel: { hold: 0.7, holdS: [4, 14], cave: true }, kasmira: { pair: [140, 14], close: 2.0, hold: 0.4, holdS: [2, 8] }, chromis: { site: { kinds: ['staghorn', 'finger', 'acup', 'wbush'], up: [3, 6.5], r: 4, dart: [2, 7], chase: [60, 160] } },
};
