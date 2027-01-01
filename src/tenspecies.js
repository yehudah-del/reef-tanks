// THE TEN NEW FISH (2026-12-27). Shape and skin = tools/new10.py (Gemini plates made from free-licence photos); swimming, sizes and habits = motion/new10.md (each number's source is there).
// They join SPECIES only on pages that load this file, so Reef Room 2 stays as it is until they are wanted there.
import { SPECIES } from './species.js';
import { MOUTH } from './mouth.js';
import { FIT10 } from './mouths10.json.js';
import { NEW12, EYES12, HOW12, FLAT12, STREAM12 } from './twelve.js';
import { NEW40, EYES40, HOW40, FLAT40, STREAM40 } from './forty.js';
// moving mouths: shape measured by tools/mouth_fit.py ten; how far and how often = ESTIMATES from how each one feeds (motion/new10.md), same scale as src/mouth.js HOW
const graze = { bite: 0.26, chew: [1, 4], every: [16, 45], yawn: [150, 400], calm: [-0.82, 0.22] }, pick = { bite: 0.13, chew: [0, 1], every: [5, 18], yawn: [150, 420], calm: [-0.8, 0.26] }, tube = { bite: 0.14, chew: [1, 3], every: [10, 30], yawn: [240, 600], calm: [-0.85, 0.2] };
const HOW10 = {
  moorish: { open: 0.1, ...tube }, flame: { open: 0.22, ...graze }, masked: { open: 0.18, ...tube }, clowntang: { open: 0.18, ...graze }, parrot: { open: 0.22, ...graze, bite: 0.3 }, mandarin: { open: 0.2, ...pick },
  tusk: { open: 0.26, ...graze, bite: 0.3, chew: [2, 5] }, moonwrasse: { open: 0.26, ...pick }, cowfish: { open: 0.2, ...pick, calm: [-0.6, 0.3] }, miniata: { open: 0.45, lift: -0.12, bite: 0.16, chew: [0, 0], every: [70, 200], yawn: [80, 220], calm: [-0.88, 0.14] },
  picasso: { open: 0.18, ...graze, chew: [2, 5] }, achilles: { open: 0.18, ...graze }, bicolor: { open: 0.22, ...graze }, foxface: { open: 0.16, ...graze }, banner: { open: 0.16, ...pick }, boxfish: { open: 0.2, ...pick, calm: [-0.6, 0.3] },
  sweetlips: { open: 0.24, bite: 0.12, chew: [1, 3], every: [40, 120], yawn: [90, 260], calm: [-0.7, 0.3] }, banggai: { open: 0.4, ...pick, every: [10, 40] }, hawkfish: { open: 0.24, ...pick, every: [12, 40] }, xmaswrasse: { open: 0.26, ...pick },
};
// moving eyes (src/eyes.js): centre, radius (px of the 2048 skin), how far they turn; read off shots/n10_heads_*.jpg (tools/new10_heads.py)
const EYES10 = {
  flame: { c: [246, 673], r: 61, lim: 0.18 }, masked: { c: [283, 689], r: 57, lim: 0.18 }, moorish: { c: [400, 663], r: 52, lim: 0.17 }, mandarin: { c: [195, 685], r: 37, lim: 0.2, alone: true }, tusk: { c: [294, 635], r: 52, lim: 0.2 }, miniata: { c: [286, 637], r: 53, lim: 0.15 },
  clowntang: { c: [304, 559], r: 41, lim: 0.2 }, moonwrasse: { c: [253.5, 716], r: 46, lim: 0.2 }, parrot: { c: [313, 622], r: 30, lim: 0.2 }, cowfish: { c: [331, 557], r: 70, lim: 0.18 },
  picasso: { c: [535, 522], r: 44, lim: 0.2, alone: true }, achilles: { c: [334, 520], r: 57, lim: 0.18 }, bicolor: { c: [257, 688], r: 62, lim: 0.18 }, foxface: { c: [338, 667], r: 57, lim: 0.18 }, boxfish: { c: [373, 530], r: 57, lim: 0.18 }, banner: { c: [217, 686], r: 48, lim: 0.18 },
  sweetlips: { c: [284, 625], r: 62, lim: 0.17 }, hawkfish: { c: [445, 750], r: 52, lim: 0.24, alone: true }, xmaswrasse: { c: [261, 674], r: 37, lim: 0.2 }, banggai: { c: [233, 736], r: 88, lim: 0.14 },
};
export const TEN = [
  { id: 'moorish', photo: true, finGlass: true, name: 'Moorish Idol', latin: 'Zanclus cornutus', length: 0.15, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.33, mode: 'row', amp: 1.0, k: 0, env: 0.5, ripple: 0.2, pec: 1, pecF: 1.23, pecV: 1.0, pecAlt: 0, pecFull: true, flare: 0, flap: 0, kick: 0, pause: 0, idleBeat: 0, turnTail: 0.4, tailLag: 0, bob: 0, jitter: 0, fmul: 0.4, turnMax: 1.3, turnBend: 0.36, bendMax: 0.82, pitchRate: 0.9, pitchMax: 0.25, pelFold: 1 },
    beh: { count: 3, speed: 0.21, depth: [0.3, 2.4], range: 7, school: 3, style: 'cruise' } },
  { id: 'flame', photo: true, finGlass: true, name: 'Flame Angelfish', latin: 'Centropyge loricula', length: 0.083, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.29, mode: 'row', amp: 1.0, k: 0, env: 0.6, ripple: 0.7, pec: 1, pecF: 1.0, pecV: 1.2, pecAlt: 0, pecFull: true, flare: 0, flap: 0, idleBeat: 0.5, tailLag: 0, bob: 0, jitter: 0, fmul: 0.5, turnMax: 3, turnBend: 0.33, bendMax: 0.8, pitchRate: 1.4, pitchMax: 0.7, fins: [0.12, 0.12, 0.5] },
    beh: { count: 3, speed: 0.14, depth: [0.1, 0.9], range: 1.6, style: 'dart' } },
  { id: 'mandarin', photo: true, finGlass: true, name: 'Mandarinfish', latin: 'Synchiropus splendidus', length: 0.047, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.33, mode: 'row', amp: 0.5, k: 3.5, env: 0.3, ripple: 0.3, pec: 1.2, pecF: 0.9, pecV: 0.5, pecAlt: 0, pecFull: true, flare: 0, flap: 0, idleBeat: 0, kick: 0, pause: 0, tailLag: 0, bob: 0, jitter: 0, fmul: 0.4, turnMax: 2.5, turnBend: 0.25, bendMax: 0.8, pitchRate: 0.8, pitchMax: 0.4, fins: [0.12, 0.12, 0.3] },
    beh: { count: 2, speed: 0.033, depth: [0.02, 0.15], range: 1.2, style: 'hover' } },
  { id: 'tusk', photo: true, finGlass: true, name: 'Harlequin Tuskfish', latin: 'Choerodon fasciatus', length: 0.185, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.33, mode: 'flap', amp: 1.1, k: 0, env: 0.6, ripple: 0.3, pec: 1, pecF: 1.25, pecV: 1.0, pecAlt: 0, pecFull: true, flare: 0, idleBeat: 0, kick: 0, pause: 0.3, tailLag: 0, bob: 0, jitter: 0, fmul: 0.6, turnTail: 0.6, turnMax: 1.6, turnBend: 0.3, bendMax: 0.8, pitchRate: 0.9, pitchMax: 0.4, fins: [0.12, 0.12, 0.5] },
    beh: { count: 1, speed: 0.26, depth: [0.15, 1.2], range: 6, style: 'cruise' } },
  { id: 'miniata', photo: true, finGlass: true, name: 'Coral Grouper', latin: 'Cephalopholis miniata', length: 0.25, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.3, mode: 'row', amp: 0.7, k: 4.0, env: 0.35, ripple: 0.3, pec: 1.2, pecF: 0.8, pecV: 0.5, pecAlt: 0, pecFull: false, pecAmp: 0.7, pecIdle: 0.4, pecDrive: 0.6, flare: 0.1, flap: 0, idleBeat: 0.05, kick: 0.5, coast: 1.5, pause: 0.8, tailLag: 0.3, bob: 0, jitter: 0, fmul: 0.55, turnMax: 1.2, turnBend: 0.45, bendMax: 0.7, pitchRate: 0.5, pitchMax: 0.3, fins: [0.15, 0.15, 0.7] },
    beh: { count: 2, speed: 0.14, depth: [0.15, 0.9], range: 2.5, style: 'hover' } },
  { id: 'parrot', photo: true, finGlass: true, name: 'Bicolour Parrotfish', latin: 'Cetoscarus bicolor', length: 0.37, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.31, mode: 'flap', amp: 1.2, k: 0, env: 0.6, ripple: 0.2, pec: 1, pecF: 1.0, pecV: 0.6, pecAlt: 0, pecFull: true, flare: 0, idleBeat: 0, kick: 0, pause: 0.3, tailLag: 0, bob: 0, jitter: 0, fmul: 0.8, turnTail: 0.6, turnMax: 1.0, turnBend: 0.3, bendMax: 0.8, pitchRate: 0.7, pitchMax: 0.5, fins: [0.12, 0.12, 0.5] },
    beh: { count: 1, speed: 0.31, depth: [0.3, 2.0], range: 8, style: 'cruise' } },
  { id: 'moonwrasse', photo: true, finGlass: true, name: 'Moon Wrasse', latin: 'Thalassoma lunare', length: 0.165, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.31, mode: 'flap', amp: 1.0, k: 0, env: 0.6, ripple: 0.2, pec: 1, pecF: 2.0, pecV: 2.0, pecAlt: 0, pecFull: true, flare: 0, idleBeat: 0, kick: 0, pause: 0, tailLag: 0, bob: 0, jitter: 0, fmul: 0.6, turnTail: 0.6, turnMax: 3.5, turnBend: 0.3, bendMax: 0.8, pitchRate: 1.8, pitchMax: 0.6, lift: 0.015, fins: [0.12, 0.12, 0.5] },
    beh: { count: 2, speed: 0.46, depth: [0.3, 2.4], range: 8, style: 'cruise' } },
  { id: 'cowfish', photo: true, finGlass: true, name: 'Longhorn Cowfish', latin: 'Lactoria cornuta', length: 0.19, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.45, median: { start: 0.62, wave: 0.2, amp: 0.45, slip: 0.75 }, mode: 'row', amp: 0.8, k: 0, env: 0.7, ripple: 0.4, opp: 0, pec: 1.2, pecF: 1.9, pecV: 0.35, pecAlt: 0, pecFull: true, pecIdle: 0.6, pecDrive: 1, flare: 0, flap: 0, idleBeat: 0, turnTail: 0.6, kick: 0, coast: 0, drag: 0.5, pause: 0, tailLag: 0, bob: 0, jitter: 0, fmul: 0.5, turnMax: 1.2, turnBend: 0, bendMax: 0, pitchRate: 0.5, pitchMax: 0.25, fins: [0.1, 0.1, 0.2] },
    beh: { count: 1, speed: 0.09, depth: [0.15, 1.0], range: 3, style: 'hover' } },
  { id: 'clowntang', photo: true, finGlass: true, name: 'Clown Tang', latin: 'Acanthurus lineatus', length: 0.18, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.31, mode: 'row', amp: 1.2, k: 0, env: 0.5, ripple: 0, pec: 1, pecF: 1.67, pecV: 1.8, pecAlt: 0, pecFull: true, flare: 0, flap: 0.4, kick: 0, pause: 0, turnMax: 2.2, turnBend: 0.36, bendMax: 0.82, pitchRate: 1.2, pitchMax: 0.3, fins: [0.15, 0.15, 0.3], fmul: 0.447, idleBeat: 0, turnTail: 1, tailLag: 0, bob: 0, jitter: 0 },
    beh: { count: 2, speed: 0.45, depth: [0.5, 2.6], range: 6, style: 'cruise' } },
  { id: 'masked', photo: true, finGlass: true, name: 'Masked Butterflyfish', latin: 'Chaetodon semilarvatus', length: 0.15, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.29, mode: 'row', amp: 1.0, k: 0, env: 0.5, ripple: 0, pec: 1, pecF: 1.23, pecV: 0.9, pecAlt: 0, pecFull: true, flare: 0, flap: 0, kick: 0, pause: 0, turnTail: 0.4, turnMax: 1.3, turnBend: 0.36, bendMax: 0.82, pitchRate: 0.9, pitchMax: 0.3, fmul: 0.4, idleBeat: 0, tailLag: 0, bob: 0, jitter: 0, pelFold: 1 },
    beh: { count: 2, speed: 0.19, depth: [0.3, 2.0], range: 6, school: 2, style: 'cruise' } },
  // the second ten (motion/new10b.md)
  { id: 'picasso', photo: true, finGlass: true, name: 'Picasso Triggerfish', latin: 'Rhinecanthus aculeatus', length: 0.15, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.42, median: { start: 0.55, wave: 0.5, amp: 0.42, slip: 0.6 }, mode: 'row', k: 0, env: 0.7, amp: 1.0, ripple: 0.4, opp: 0, pec: 1, pecF: 0.62, pecV: 0.8, pecAlt: 0, pecFull: true, pecIdle: 0.2, pecDrive: 1, flare: 0, flap: 0, kick: 0, coast: 0, drag: 0.5, pause: 0, tailLag: 0, idleBeat: 0, bob: 0, jitter: 0, fmul: 0.88, turnTail: 0.4, turnMax: 1.2, turnBend: 0, bendMax: 0, pitchRate: 0.9, pitchMax: 0.5, fins: [0.1, 0.1, 0.3] },
    beh: { count: 1, speed: 0.17, depth: [0.1, 1.0], range: 4, style: 'cruise' } },
  { id: 'achilles', photo: true, finGlass: true, name: 'Achilles Tang', latin: 'Acanthurus achilles', length: 0.16, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.31, mode: 'row', amp: 1.2, k: 0, env: 0.5, ripple: 0, pec: 1, pecF: 1.74, pecV: 1.8, pecAlt: 0, pecFull: true, flare: 0, flap: 0.4, kick: 0, pause: 0, turnMax: 2.2, turnBend: 0.36, bendMax: 0.82, pitchRate: 1.2, pitchMax: 0.3, fins: [0.15, 0.15, 0.3], fmul: 0.447, idleBeat: 0, turnTail: 1, tailLag: 0, bob: 0, jitter: 0 },
    beh: { count: 2, speed: 0.4, depth: [0.5, 2.0], range: 6, style: 'cruise' } },
  { id: 'bicolor', photo: true, finGlass: true, name: 'Bicolor Angelfish', latin: 'Centropyge bicolor', length: 0.09, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.29, mode: 'row', amp: 1.0, k: 0, env: 0.6, ripple: 0.7, pec: 1, pecF: 1.16, pecV: 1.2, pecAlt: 0, pecFull: true, flare: 0, flap: 0, idleBeat: 0.5, tailLag: 0, bob: 0, jitter: 0, fmul: 0.5, turnMax: 3, turnBend: 0.33, bendMax: 0.8, pitchRate: 1.4, pitchMax: 0.7, fins: [0.12, 0.12, 0.5] },
    beh: { count: 2, speed: 0.15, depth: [0.05, 0.7], range: 1.6, style: 'dart' } },
  { id: 'foxface', photo: true, finGlass: true, name: 'Foxface Rabbitfish', latin: 'Siganus vulpinus', length: 0.17, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.31, mode: 'row', amp: 1.0, k: 0, env: 0.5, ripple: 0.3, pec: 1, pecF: 1.16, pecV: 1.0, pecAlt: 0, pecFull: true, flare: 0, flap: 0.2, kick: 0, pause: 0.2, idleBeat: 0, turnTail: 0.7, tailLag: 0, bob: 0, jitter: 0, fmul: 0.5, turnMax: 1.6, turnBend: 0.36, bendMax: 0.82, pitchRate: 1.0, pitchMax: 0.6, fins: [0.14, 0.14, 0.4] },
    beh: { count: 2, speed: 0.24, depth: [0.3, 1.5], range: 5, school: 2, style: 'cruise' } },
  { id: 'banner', photo: true, finGlass: true, name: 'Longfin Bannerfish', latin: 'Heniochus acuminatus', length: 0.14, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.31, mode: 'row', amp: 1.0, k: 0, env: 0.5, ripple: 0.2, pec: 1, pecF: 1.27, pecV: 0.8, pecAlt: 0, pecFull: true, flare: 0, flap: 0, kick: 0, pause: 0, idleBeat: 0, turnTail: 0.4, tailLag: 0, bob: 0, jitter: 0, fmul: 0.4, turnMax: 1.3, turnBend: 0.36, bendMax: 0.82, pitchRate: 0.9, pitchMax: 0.3, pelFold: 1 },
    beh: { count: 4, speed: 0.15, depth: [0.8, 2.4], range: 5, school: 4, style: 'cruise' } },
  { id: 'boxfish', photo: true, finGlass: true, name: 'Spotted Boxfish', latin: 'Ostracion meleagris', length: 0.12, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.45, median: { start: 0.65, wave: 0.2, amp: 0.45, slip: 0.75 }, mode: 'row', amp: 0.8, k: 0, env: 0.7, ripple: 0.4, opp: 0, pec: 1.2, pecF: 1.71, pecV: 0.45, pecAlt: 0, pecFull: true, pecIdle: 0.6, pecDrive: 1, flare: 0, flap: 0, idleBeat: 0, turnTail: 0.6, kick: 0, coast: 0, drag: 0.5, pause: 0, tailLag: 0, bob: 0, jitter: 0, fmul: 0.5, turnMax: 1.2, turnBend: 0, bendMax: 0, pitchRate: 0.5, pitchMax: 0.25, fins: [0.1, 0.1, 0.2] },
    beh: { count: 1, speed: 0.076, depth: [0.1, 0.8], range: 2.5, style: 'hover' } },
  { id: 'sweetlips', photo: true, finGlass: true, name: 'Oriental Sweetlips', latin: 'Plectorhinchus vittatus', length: 0.33, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.3, mode: 'row', amp: 0.7, k: 4.0, env: 0.35, ripple: 0.3, pec: 1.2, pecF: 0.83, pecV: 0.4, pecAlt: 0, pecFull: false, pecAmp: 0.7, pecIdle: 0.4, pecDrive: 0.6, flare: 0.05, flap: 0, idleBeat: 0.1, kick: 0.5, coast: 1.5, pause: 0.8, tailLag: 0.3, bob: 0, jitter: 0, fmul: 0.6, turnMax: 0.9, turnBend: 0.45, bendMax: 0.7, pitchRate: 0.5, pitchMax: 0.25, fins: [0.15, 0.15, 0.7] },
    beh: { count: 3, speed: 0.18, depth: [0.2, 0.9], range: 2.5, school: 3, style: 'hover' } },
  { id: 'banggai', photo: true, finGlass: true, name: 'Banggai Cardinalfish', latin: 'Pterapogon kauderni', length: 0.055, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.35, mode: 'row', amp: 0.5, k: 3.5, env: 0.3, ripple: 0.4, pec: 1.2, pecF: 0.74, pecV: 0.25, pecAlt: 0, pecFull: true, flare: 0, flap: 0, idleBeat: 0, kick: 0, pause: 0, tailLag: 0, bob: 0.3, jitter: 0, fmul: 0.5, turnMax: 1.5, turnBend: 0.2, bendMax: 0.6, pitchRate: 0.5, pitchMax: 0.2, fins: [0.12, 0.12, 0.4] },
    beh: { count: 6, speed: 0.015, depth: [0.1, 0.6], range: 0.6, school: 6, style: 'hover' } },
  { id: 'hawkfish', photo: true, finGlass: true, name: 'Longnose Hawkfish', latin: 'Oxycirrhites typus', length: 0.078, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.33, mode: 'row', amp: 1.0, k: 4.5, env: 0.5, ripple: 0.3, pec: 1, pecF: 0.72, pecV: 0.8, pecAlt: 0, pecFull: false, pecAmp: 0.6, pecIdle: 0.02, pecDrive: 0.4, flare: 0.1, flap: 0, idleBeat: 0, kick: 0.9, coast: 0.2, drag: 0.8, pause: 0.5, tailLag: 0.2, bob: 0, jitter: 0, fmul: 0.6, turnMax: 5, turnBend: 0.4, bendMax: 0.8, pitchRate: 1.6, pitchMax: 0.6, fins: [0.12, 0.12, 0.4] },
    beh: { count: 2, speed: 0.085, depth: [0.02, 0.5], range: 1.2, style: 'dart' } },
  { id: 'xmaswrasse', photo: true, finGlass: true, name: 'Christmas Wrasse', latin: 'Thalassoma trilobatum', length: 0.17, thick: 0.07, look: [0.25, 1.1, 1.0, 0.6], bleed: '#444444',
    swim: { spine: 0.31, mode: 'flap', amp: 1.0, k: 0, env: 0.6, ripple: 0.2, pec: 1, pecF: 1.94, pecV: 2.0, pecAlt: 0, pecFull: true, flare: 0, idleBeat: 0, kick: 0, pause: 0, tailLag: 0, bob: 0, jitter: 0, fmul: 0.6, turnTail: 0.6, turnMax: 3.5, turnBend: 0.3, bendMax: 0.8, pitchRate: 1.8, pitchMax: 0.6, lift: 0.015, fins: [0.12, 0.12, 0.5] },
    beh: { count: 2, speed: 0.48, depth: [0.3, 2.0], range: 8, style: 'cruise' } },
];
TEN.push(...NEW12, ...NEW40); Object.assign(EYES10, EYES12, EYES40); Object.assign(HOW10, HOW12, HOW40);
for (const s of TEN) { s.top = [[0, 0.01], [0.5, 0.25], [1, 0.05]]; s.bot = [[0, -0.01], [0.5, -0.25], [1, -0.05]]; const i = SPECIES.findIndex((q) => q.id === s.id); if (i >= 0) SPECIES[i] = s; else SPECIES.push(s);
  s.sideFirst = /^(cowfish|boxfish)$/.test(s.id) ? null : [0.36, 0.56]; s.faceRelief = true; s.eyeFlat = { picasso: [0.074, 0.3], ...FLAT12, ...FLAT40 }[s.id] || null; s.softBox = /^(cowfish|boxfish)$/.test(s.id) ? 0.03 : 0; s.fanTh = 0.36; s.finEase = 0.13; s.streamer = { moorish: [0.05, -9], banner: [0.3, -9], banggai: [0.3, -0.42], ...STREAM12, ...STREAM40 }[s.id] || null;   // fishkit.js: a tail fan that never folds through itself, no shading step behind the head, long fin tips that belong to their own fin
  s.eyes = EYES10[s.id]; if (MOUTH && FIT10[s.id]) s.mouth = { seg: 56, lift: -0.07, teeth: null, ...FIT10[s.id], ...HOW10[s.id] }; }   // top / bot: the photo's own outline (models/<id>.json) replaces them
export const byId = Object.fromEntries(TEN.map((s) => [s.id, s]));
