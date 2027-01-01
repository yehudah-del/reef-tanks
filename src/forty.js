// FORTY MORE KINDS (2026-12-31, owner: 'make me 40 more fish'). Habits, sources and film measurements: motion/new40.md. Plates, steps, traps: builds/new40/ROUTE.md. src/tenspecies.js adds these to its list.
const L = [0.25, 1.1, 1.0, 0.6], base = { photo: true, finGlass: true, thick: 0.07, look: L, bleed: '#444444' };
const still = { k: 0, flare: 0, kick: 0, tailLag: 0, bob: 0, jitter: 0, pecAlt: 0 };
// one family, one way of swimming; every kind its own pace (pecF, pecV, speed, turn)
const bfly = (o) => ({ ...still, spine: 0.29, mode: 'row', amp: 1.0, env: 0.5, ripple: 0.1, pec: 1, pecF: 1.23, pecV: 0.9, pecFull: true, flap: 0, pause: 0, turnTail: 0.4, turnMax: 1.5, turnBend: 0.36, bendMax: 0.82, pitchRate: 1.0, pitchMax: 0.4, fmul: 0.4, idleBeat: 0, pelFold: 1, ...o });
const angel = (o) => ({ ...still, spine: 0.3, mode: 'row', amp: 1.0, env: 0.55, ripple: 0.2, pec: 1, pecF: 1.4, pecV: 0.9, pecFull: true, flap: 0.1, pause: 0.1, idleBeat: 0.25, turnTail: 0.6, fmul: 0.4, turnMax: 1.3, turnBend: 0.36, bendMax: 0.8, pitchRate: 0.9, pitchMax: 0.4, fins: [0.14, 0.14, 0.4], ...o });
const dwarf = (o) => ({ ...still, spine: 0.29, mode: 'row', amp: 1.0, env: 0.6, ripple: 0.7, pec: 1, pecF: 1.1, pecV: 1.2, pecFull: true, flap: 0, idleBeat: 0.5, fmul: 0.5, turnMax: 3, turnBend: 0.33, bendMax: 0.8, pitchRate: 1.4, pitchMax: 0.7, fins: [0.12, 0.12, 0.5], ...o });
const trigger = (o) => ({ ...still, spine: 0.42, median: { start: 0.58, wave: 0.5, amp: 0.42, slip: 0.6 }, mode: 'row', env: 0.7, amp: 1.0, ripple: 0.4, opp: 0, pec: 1, pecF: 0.6, pecV: 0.8, pecFull: true, pecIdle: 0.2, pecDrive: 1, flap: 0, coast: 0, drag: 0.5, pause: 0, idleBeat: 0, turnTail: 0.4, fmul: 0.88, turnMax: 1.2, turnBend: 0, bendMax: 0, pitchRate: 0.9, pitchMax: 0.5, fins: [0.1, 0.1, 0.3], ...o });
const tang = (o) => ({ ...still, spine: 0.31, mode: 'row', amp: 1.15, env: 0.55, ripple: 0.1, pec: 1, pecF: 1.6, pecV: 1.4, pecFull: true, flap: 0.4, pause: 0, turnMax: 2.0, turnBend: 0.36, bendMax: 0.82, pitchRate: 1.1, pitchMax: 0.35, fins: [0.15, 0.15, 0.3], fmul: 0.447, idleBeat: 0.05, turnTail: 0.95, ...o });
// wrasses and parrots fly on their side fins, body straight, tail closed behind; it swings only in turns and rushes (film of the checkerboard wrasse: motion/new40.md)
const wrasse = (o) => ({ ...still, spine: 0.31, mode: 'flap', amp: 1.0, env: 0.6, ripple: 0.2, pec: 1, pecF: 1.9, pecV: 2.0, pecFull: true, flap: -1, pause: 0, idleBeat: 0, turnTail: 0.65, fmul: 0.6, turnMax: 3, turnBend: 0.32, bendMax: 0.8, pitchRate: 1.7, pitchMax: 0.6, lift: 0.014, fins: [0.12, 0.12, 0.5], ...o });
// groupers: sit or hang propped on fanning side fins, then a few strong tail strokes and a glide
const grouper = (o) => ({ ...still, spine: 0.3, mode: 'row', amp: 0.7, k: 4.0, env: 0.35, ripple: 0.3, pec: 1.2, pecF: 0.8, pecV: 0.5, pecFull: false, pecAmp: 0.7, pecIdle: 0.4, pecDrive: 0.6, flare: 0.1, flap: 0, idleBeat: 0.05, kick: 0.5, coast: 1.5, pause: 0.8, tailLag: 0.3, fmul: 0.55, turnMax: 1.2, turnBend: 0.45, bendMax: 0.7, pitchRate: 0.5, pitchMax: 0.3, fins: [0.15, 0.15, 0.7], ...o });
// grunts, goatfish, breams, soldierfish: hover in the daytime, a burst of tail beats and a glide to move on
const grunt = (o) => ({ ...still, spine: 0.31, mode: 'row', amp: 0.75, k: 4.1, env: 0.35, ripple: 0.2, pec: 1, pecF: 0.75, pecV: 0.6, pecFull: false, pecAmp: 0.7, pecIdle: 0.4, pecDrive: 0.6, flare: 0.05, flap: 0, kick: 0.6, coast: 1.2, pause: 0.6, idleBeat: 0.3, turnTail: 0.8, fmul: 0.6, turnMax: 1.5, turnBend: 0.4, bendMax: 0.75, pitchRate: 0.8, pitchMax: 0.3, fins: [0.14, 0.14, 0.5], ...o });
// damsels: row with the side fins on the spot over their coral
const damsel = (o) => ({ ...still, spine: 0.32, mode: 'row', amp: 0.7, k: 4.2, env: 0.35, ripple: 0.25, pec: 1, pecF: 1.3, pecV: 1.0, pecFull: true, flap: 0.25, pause: 0.2, idleBeat: 0.2, turnTail: 0.8, fmul: 0.5, turnMax: 3, turnBend: 0.28, bendMax: 0.75, pitchRate: 1.8, pitchMax: 0.6, fins: [0.14, 0.14, 0.35], ...o });
// jacks: the tail does the work, the front half stays still
const jack = (o) => ({ ...still, spine: 0.31, mode: 'row', amp: 0.85, k: 3.6, env: 0.22, ripple: 0, stride: 0.65, pec: 0.8, pecF: 0.35, pecV: 1.1, pecFull: false, pecAmp: 0.25, pecIdle: 0.18, pecDrive: 0.8, flap: 0, pause: 0, idleBeat: 0.7, turnTail: 0.6, fmul: 0.9, turnMax: 1.5, turnBend: 0.38, bendMax: 0.8, yawEase: 3.5, pitchRate: 0.8, pitchMax: 0.25, fins: [0.05, 0.05, 0.25], ...o });
// puffer and filefish: back and belly fin scull, the tail only steers
const scull = (o) => ({ ...still, spine: 0.45, median: { start: 0.7, wave: 0.5, amp: 0.5, slip: 0.7 }, mode: 'row', amp: 0.8, env: 0.7, ripple: 0.4, opp: 0, pec: 1.2, pecF: 1.8, pecV: 0.45, pecFull: true, pecIdle: 0.6, pecDrive: 1, flap: 0, coast: 0, drag: 0.5, pause: 0, idleBeat: 0, turnTail: 0.6, fmul: 0.5, turnMax: 1.6, turnBend: 0.1, bendMax: 0.25, pitchRate: 0.7, pitchMax: 0.35, fins: [0.1, 0.1, 0.2], ...o });
const K = (id, name, latin, length, swim, beh) => ({ id, name, latin, length, ...base, swim, beh });
export const NEW40 = [
  // butterflyfish: stiff bodies rowed by clear side fins, in twos low over the corals, short nose-down picks (film of auriga: motion/new40.md)
  K('auriga', 'Threadfin Butterflyfish', 'Chaetodon auriga', 0.145, bfly({ pecF: 1.24, pitchMax: 0.6 }), { count: 2, speed: 0.2, depth: [0.25, 1.4], range: 6, school: 2, style: 'cruise' }),
  K('raccoon', 'Raccoon Butterflyfish', 'Chaetodon lunula', 0.14, bfly({ pecF: 1.17, pecV: 0.8, turnMax: 1.3 }), { count: 2, speed: 0.16, depth: [0.3, 1.6], range: 5, school: 2, style: 'cruise' }),
  K('saddleback', 'Saddled Butterflyfish', 'Chaetodon ephippium', 0.16, bfly({ pecF: 1.18, pecV: 0.95, turnMax: 1.3 }), { count: 2, speed: 0.21, depth: [0.4, 1.8], range: 7, school: 2, style: 'cruise' }),
  K('ornate', 'Ornate Butterflyfish', 'Chaetodon ornatissimus', 0.14, bfly({ pecF: 1.29, pecV: 1.0, turnMax: 1.7 }), { count: 2, speed: 0.2, depth: [0.3, 1.5], range: 5, school: 2, style: 'cruise' }),
  K('pyramid', 'Pyramid Butterflyfish', 'Hemitaurichthys polylepis', 0.12, bfly({ pecF: 1.38, pecV: 1.0, turnMax: 2.0, pitchRate: 1.4 }), { count: 4, speed: 0.17, depth: [1.3, 2.7], range: 3, school: 4, style: 'cruise' }),
  K('redfin', 'Redfin Butterflyfish', 'Chaetodon lunulatus', 0.105, bfly({ pecF: 1.27, pecV: 1.1, turnMax: 1.9 }), { count: 2, speed: 0.16, depth: [0.2, 1.1], range: 4, school: 2, style: 'cruise' }),
  // angelfish
  K('lemonpeel', 'Lemonpeel Angelfish', 'Centropyge flavissima', 0.095, dwarf({ pecF: 1.06, turnMax: 2.8 }), { count: 1, speed: 0.15, depth: [0.05, 0.8], range: 1.8, style: 'dart' }),
  K('majestic', 'Majestic Angelfish', 'Pomacanthus navarchus', 0.2, angel({ pecF: 1.33 }), { count: 1, speed: 0.2, depth: [0.2, 1.4], range: 5, style: 'cruise' }),
  K('koran', 'Semicircle Angelfish', 'Pomacanthus semicirculatus', 0.27, angel({ pecF: 1.5, pecV: 0.75, turnMax: 1.1 }), { count: 1, speed: 0.24, depth: [0.4, 1.9], range: 7, style: 'cruise' }),
  K('rockbeauty', 'Rock Beauty', 'Holacanthus tricolor', 0.17, angel({ pecF: 1.3, pecV: 1.0, turnMax: 1.7, pitchRate: 1.1 }), { count: 1, speed: 0.21, depth: [0.2, 1.3], range: 4, style: 'cruise' }),
  // triggers: the back and belly fins ripple, the body stays stiff
  K('titan', 'Titan Triggerfish', 'Balistoides viridescens', 0.37, trigger({ pecF: 0.66, turnMax: 0.9, pitchMax: 0.6, median: { start: 0.6, wave: 0.5, amp: 0.4, slip: 0.6 } }), { count: 1, speed: 0.26, depth: [0.4, 1.8], range: 7, style: 'cruise' }),
  K('redtooth', 'Redtoothed Triggerfish', 'Odonus niger', 0.19, trigger({ pecF: 0.5, pecV: 0.9, turnMax: 1.5, median: { start: 0.55, wave: 0.55, amp: 0.5, slip: 0.65 } }), { count: 2, speed: 0.22, depth: [1.2, 2.6], range: 6, style: 'cruise' }),
  K('pinktail', 'Pinktail Triggerfish', 'Melichthys vidua', 0.2, trigger({ pecF: 0.58, turnMax: 1.3, median: { start: 0.55, wave: 0.5, amp: 0.45, slip: 0.6 } }), { count: 1, speed: 0.21, depth: [0.5, 2.0], range: 6, style: 'cruise' }),
  // tangs
  K('convict', 'Convict Tang', 'Acanthurus triostegus', 0.14, tang({ pecF: 1.62, pecV: 1.5 }), { count: 3, speed: 0.3, depth: [0.3, 1.6], range: 7, school: 3, style: 'cruise' }),
  K('kole', 'Kole Tang', 'Ctenochaetus strigosus', 0.12, tang({ pecF: 1.42, pecV: 1.1, turnMax: 2.4 }), { count: 1, speed: 0.2, depth: [0.1, 1.0], range: 3.5, style: 'cruise' }),
  K('orangeband', 'Orangeband Surgeonfish', 'Acanthurus olivaceus', 0.22, tang({ pecF: 1.5, pecV: 1.3, turnMax: 1.6 }), { count: 1, speed: 0.34, depth: [0.15, 1.3], range: 7, style: 'cruise' }),
  K('purpletang', 'Purple Tang', 'Zebrasoma xanthurum', 0.16, tang({ pecF: 1.55, pecV: 1.2, turnMax: 2.1 }), { count: 1, speed: 0.27, depth: [0.2, 1.5], range: 5, style: 'cruise' }),
  K('unicorn', 'Bluespine Unicornfish', 'Naso unicornis', 0.38, tang({ amp: 1.0, env: 0.6, ripple: 0.15, pecF: 1.36, pecV: 1.1, pause: 0.2, idleBeat: 0.35, turnTail: 0.9, turnMax: 1.1, pitchRate: 0.8, pitchMax: 0.28, fins: [0.14, 0.14, 0.3] }), { count: 1, speed: 0.44, depth: [0.9, 2.5], range: 9, style: 'cruise' }),
  // more angels
  K('coralbeauty', 'Coral Beauty Angelfish', 'Centropyge bispinosa', 0.085, dwarf({ pecF: 1.14, turnMax: 3.1 }), { count: 1, speed: 0.14, depth: [0.05, 0.7], range: 1.6, style: 'dart' }),
  K('yellowbar', 'Yellowbar Angelfish', 'Pomacanthus maculosus', 0.3, angel({ pecF: 1.42, pecV: 0.75, turnMax: 1.0 }), { count: 1, speed: 0.25, depth: [0.5, 2.0], range: 7, style: 'cruise' }),
  // wrasses, parrot
  K('sixbar', 'Sixbar Wrasse', 'Thalassoma hardwicke', 0.155, wrasse({ pecF: 2.05, pecV: 2.1, turnMax: 3.4 }), { count: 2, speed: 0.47, depth: [0.3, 2.2], range: 8, style: 'cruise' }),
  K('checker', 'Checkerboard Wrasse', 'Halichoeres hortulanus', 0.19, wrasse({ pecF: 1.55, pecV: 1.5, turnMax: 2.6, pitchMax: 0.55 }), { count: 1, speed: 0.38, depth: [0.15, 1.1], range: 7, style: 'cruise' }),
  K('sixline', 'Sixline Wrasse', 'Pseudocheilinus hexataenia', 0.065, wrasse({ pecF: 1.7, pecV: 1.4, turnMax: 4, pitchRate: 2.2, pitchMax: 0.7, lift: 0.01 }), { count: 2, speed: 0.13, depth: [0.03, 0.6], range: 1.4, style: 'dart' }),
  K('bulletparrot', 'Bullethead Parrotfish', 'Chlorurus spilurus', 0.27, wrasse({ amp: 1.15, pecF: 1.15, pecV: 0.9, pause: 0.25, turnMax: 1.3, pitchRate: 0.9, pitchMax: 0.5, lift: 0.01 }), { count: 1, speed: 0.33, depth: [0.3, 1.8], range: 8, style: 'cruise' }),
  // groupers
  K('peacock', 'Peacock Grouper', 'Cephalopholis argus', 0.3, grouper({ pecF: 0.72, turnMax: 1.0 }), { count: 1, speed: 0.13, depth: [0.1, 0.8], range: 2.5, style: 'hover' }),
  K('lyretail', 'Yellow-edged Lyretail', 'Variola louti', 0.36, grouper({ amp: 0.75, pecF: 0.7, kick: 0.6, coast: 1.1, pause: 0.5, turnMax: 1.1 }), { count: 1, speed: 0.24, depth: [0.4, 1.8], range: 7, style: 'cruise' }),
  K('panther', 'Panther Grouper', 'Cromileptes altivelis', 0.3, grouper({ nose: -0.24, pecF: 0.66, pecAmp: 0.9, pecIdle: 0.8, turnMax: 0.9, pitchMax: 0.4 }), { count: 1, speed: 0.11, depth: [0.15, 1.1], range: 3, style: 'hover' }),
  // crowds and quiet ones
  K('soldier', 'Blotcheye Soldierfish', 'Myripristis berndti', 0.17, grunt({ k: 4.0, pecF: 0.85, pecV: 0.5, coast: 0.8, turnMax: 2.0, pitchRate: 1.1 }), { count: 3, speed: 0.08, depth: [0.2, 0.9], range: 1.6, style: 'hover' }),
  K('sergeant', 'Indo-Pacific Sergeant', 'Abudefduf vaigiensis', 0.12, damsel({ pecF: 1.18, pecV: 1.1 }), { count: 5, speed: 0.13, depth: [0.6, 2.2], range: 2.4, school: 5, style: 'hover' }),
  K('threespot', 'Threespot Dascyllus', 'Dascyllus trimaculatus', 0.085, damsel({ pecF: 1.42, pecV: 0.9, turnMax: 3.3 }), { count: 3, speed: 0.08, depth: [0.2, 1.1], range: 1.2, school: 3, style: 'hover' }),
  K('pajama', 'Pajama Cardinalfish', 'Sphaeramia nematoptera', 0.065, { ...still, spine: 0.35, mode: 'row', amp: 0.5, k: 3.5, env: 0.3, ripple: 0.35, pec: 1.2, pecF: 0.82, pecV: 0.25, pecFull: true, flap: 0, pause: 0, idleBeat: 0, bob: 0.25, fmul: 0.5, turnMax: 1.6, turnBend: 0.2, bendMax: 0.6, pitchRate: 0.5, pitchMax: 0.2, fins: [0.12, 0.12, 0.35] }, { count: 5, speed: 0.015, depth: [0.15, 0.7], range: 0.6, school: 5, style: 'hover' }),
  K('porkfish', 'Porkfish', 'Anisotremus virginicus', 0.22, grunt({ pecF: 0.78, turnMax: 1.4 }), { count: 2, speed: 0.17, depth: [0.3, 1.3], range: 4, school: 2, style: 'cruise' }),
  K('frenchgrunt', 'French Grunt', 'Haemulon flavolineatum', 0.17, grunt({ pecF: 0.84, pecAmp: 0.65, turnMax: 1.7 }), { count: 4, speed: 0.14, depth: [0.25, 1.0], range: 2.5, school: 4, style: 'hover' }),
  K('drum', 'Spotted Drum', 'Equetus punctatus', 0.18, grunt({ amp: 0.7, k: 4.6, env: 0.4, ripple: 0.35, pecF: 0.9, pecAmp: 0.6, kick: 0.3, coast: 0.6, pause: 0.3, turnMax: 2.0, turnBend: 0.46, pitchMax: 0.35 }), { count: 1, speed: 0.09, depth: [0.05, 0.5], range: 1.2, style: 'hover' }),
  K('goatfish', 'Yellowfin Goatfish', 'Mulloidichthys vanicolensis', 0.24, grunt({ amp: 0.8, k: 4.5, pecF: 0.72, turnMax: 1.6, pitchMax: 0.35 }), { count: 3, speed: 0.2, depth: [0.12, 0.9], range: 5, school: 3, style: 'cruise' }),
  K('bigeye', 'Humpnose Bigeye Bream', 'Monotaxis grandoculis', 0.3, grunt({ pecF: 0.62, pecV: 0.5, coast: 1.5, pause: 0.8, turnMax: 1.1, pitchMax: 0.25 }), { count: 1, speed: 0.16, depth: [0.7, 2.2], range: 4, style: 'hover' }),
  // open water
  K('lookdown', 'Lookdown', 'Selene vomer', 0.22, jack({ amp: 0.75, pecF: 0.5, turnMax: 1.7 }), { count: 3, speed: 0.34, depth: [1.0, 2.5], range: 8, school: 3, style: 'cruise' }),
  K('goldtrevally', 'Golden Trevally', 'Gnathanodon speciosus', 0.32, jack({ amp: 0.9, turnMax: 1.4 }), { count: 2, speed: 0.48, depth: [0.9, 2.5], range: 10, school: 2, style: 'cruise' }),
  // scullers
  K('valentini', 'Valentini Puffer', 'Canthigaster valentini', 0.075, scull({ median: { start: 0.72, wave: 0.3, amp: 0.55, slip: 0.72 }, pecF: 2.2, turnMax: 2.0 }), { count: 2, speed: 0.07, depth: [0.06, 0.7], range: 1.8, style: 'hover' }),
  K('filefish', 'Harlequin Filefish', 'Oxymonacanthus longirostris', 0.075, scull({ median: { start: 0.55, wave: 0.65, amp: 0.4, slip: 0.7 }, pecF: 2.0, turnMax: 2.2, pitchRate: 1.2, pitchMax: 0.9 }), { count: 2, speed: 0.06, depth: [0.15, 1.0], range: 1.6, school: 2, style: 'hover' }),
];
// moving eyes: centre and radius on the 2048 skin (shots/n10_heads_*.jpg), how far they turn
export const EYES40 = {
  saddleback: { c: [293, 704], r: 55, lim: 0.18 },
  pyramid: { c: [264, 702], r: 61, lim: 0.18 },
  redfin: { c: [267, 710], r: 61, lim: 0.18 },
  majestic: { c: [291, 656], r: 56, lim: 0.18 },
  koran: { c: [267, 645], r: 47, lim: 0.18 },
  rockbeauty: { c: [284, 653], r: 54, lim: 0.18 },
  coralbeauty: { c: [232, 671], r: 61, lim: 0.18 },
  convict: { c: [359, 546], r: 56, lim: 0.18 },
  kole: { c: [323, 537], r: 59, lim: 0.18 },
  purpletang: { c: [381, 534], r: 53, lim: 0.18 },
  yellowbar: { c: [259.5, 669], r: 33, lim: 0.2 },
  orangeband: { c: [277, 571], r: 43.5, lim: 0.2 },
  unicorn: { c: [320, 615], r: 33.5, lim: 0.2 },
  titan: { c: [479, 544], r: 46, lim: 0.2, alone: true },
  redtooth: { c: [392, 606], r: 44, lim: 0.2, alone: true },
  pinktail: { c: [404, 564], r: 48, lim: 0.2, alone: true },
  peacock: { c: [259, 641], r: 40, lim: 0.2 },
  lyretail: { c: [255, 642], r: 34, lim: 0.2 },
  panther: { c: [228, 721], r: 40, lim: 0.2 },
  soldier: { c: [255, 706], r: 83, lim: 0.14 },
  sergeant: { c: [237, 694], r: 65, lim: 0.18 },
  threespot: { c: [239, 670], r: 70, lim: 0.18 },
  porkfish: { c: [280, 610], r: 72, lim: 0.18 },
  drum: { c: [214, 704], r: 63, lim: 0.18 },
  lookdown: { c: [339, 550], r: 58, lim: 0.18 },
  filefish: { c: [516, 700], r: 57, lim: 0.2, alone: true },
  goatfish: { c: [312, 654], r: 67, lim: 0.18 },
  bigeye: { c: [331, 553], r: 90, lim: 0.14 },
  auriga: { c: [338, 698], r: 67, lim: 0.18 },
  raccoon: { c: [321, 673], r: 71, lim: 0.18 },
  ornate: { c: [276, 689], r: 55, lim: 0.18 },
  lemonpeel: { c: [265, 664], r: 61, lim: 0.18 },
  sixbar: { c: [265, 709], r: 43, lim: 0.2 },
  checker: { c: [273, 706], r: 44, lim: 0.2 },
  sixline: { c: [279, 716], r: 63, lim: 0.18 },
  pajama: { c: [267, 714], r: 88, lim: 0.14 },
  frenchgrunt: { c: [314, 663], r: 76, lim: 0.18 },
  goldtrevally: { c: [315, 660], r: 65, lim: 0.18 },
  valentini: { c: [453, 569], r: 59, lim: 0.2, alone: true },
  bulletparrot: { c: [313, 679], r: 38, lim: 0.2 },
};
const graze = { bite: 0.26, chew: [1, 4], every: [16, 45], yawn: [150, 400], calm: [-0.82, 0.22] }, pick = { bite: 0.13, chew: [0, 1], every: [5, 18], yawn: [150, 420], calm: [-0.8, 0.26] }, hunt = { bite: 0.16, chew: [0, 0], every: [70, 200], yawn: [80, 220], calm: [-0.88, 0.14] };
export const HOW40 = { auriga: { open: 0.12, ...pick }, raccoon: { open: 0.13, ...pick, every: [9, 26] }, saddleback: { open: 0.13, ...pick }, ornate: { open: 0.12, ...pick, every: [4, 13] }, pyramid: { open: 0.14, ...pick, every: [3, 10] }, redfin: { open: 0.12, ...pick, every: [4, 12] }, lemonpeel: { open: 0.15, ...pick }, majestic: { open: 0.18, ...graze }, koran: { open: 0.18, ...graze }, rockbeauty: { open: 0.16, ...graze },
  titan: { open: 0.2, ...graze, chew: [2, 5] }, redtooth: { open: 0.18, ...pick, chew: [1, 3] }, pinktail: { open: 0.17, ...graze, chew: [2, 4] }, convict: { open: 0.15, ...graze, every: [10, 28] }, kole: { open: 0.17, ...graze, every: [7, 20] },
  coralbeauty: { open: 0.15, ...graze }, yellowbar: { open: 0.17, ...graze }, orangeband: { open: 0.16, ...graze, every: [12, 34] }, purpletang: { open: 0.15, ...graze }, unicorn: { open: 0.17, ...graze, every: [20, 55] }, sixbar: { open: 0.24, ...pick }, checker: { open: 0.24, ...pick, every: [4, 14] }, sixline: { open: 0.2, ...pick, every: [3, 9] }, bulletparrot: { open: 0.2, ...graze, bite: 0.3 },
  peacock: { open: 0.4, ...hunt }, lyretail: { open: 0.4, ...hunt }, panther: { open: 0.36, ...hunt }, soldier: { open: 0.34, ...hunt, every: [40, 120] }, sergeant: { open: 0.24, ...pick, every: [4, 12] }, threespot: { open: 0.24, ...pick }, pajama: { open: 0.36, ...pick, every: [12, 45] }, porkfish: { open: 0.24, ...hunt, chew: [1, 3], every: [35, 110] }, frenchgrunt: { open: 0.34, ...hunt, every: [35, 110] },
  drum: { open: 0.2, ...pick, every: [14, 40] }, goatfish: { open: 0.2, ...pick, every: [9, 26] }, bigeye: { open: 0.26, ...hunt, chew: [2, 4], every: [45, 130] }, lookdown: { open: 0.24, ...hunt, every: [40, 120] }, goldtrevally: { open: 0.3, ...hunt }, valentini: { open: 0.17, ...graze, chew: [2, 5], every: [8, 24] }, filefish: { open: 0.14, ...pick, every: [3, 9] } };
export const FLAT40 = { titan: [0.074, 0.3], redtooth: [0.074, 0.3], pinktail: [0.074, 0.3] }, STREAM40 = { auriga: [0.2, -9], saddleback: [0.2, -9] };
// Reef Room 2: how they spend their time (src/lives.js reads these)
export const LIFE40 = {
  auriga: { pair: [130, 14], close: 2.2, hold: 0.25, holdS: [0.8, 3] }, raccoon: { pair: [90, 30], close: 2.6, hold: 0.45, holdS: [2, 8] }, saddleback: { pair: [150, 12], close: 2.3, hold: 0.25, holdS: [1, 3.5] }, ornate: { pair: [130, 16], close: 2.3, hold: 0.25, holdS: [0.8, 2.5] }, redfin: { pair: [160, 10], close: 2.0, hold: 0.25, holdS: [0.6, 2.2] },
  pyramid: { hold: 0.35, holdS: [0.8, 3] }, lemonpeel: { hold: 0.45, holdS: [0.5, 2] }, majestic: { hold: 0.35, holdS: [1.5, 5] }, koran: { hold: 0.25, holdS: [1.5, 5] }, rockbeauty: { hold: 0.3, holdS: [1, 3] },
  titan: { hold: 0.3, holdS: [2, 6] }, redtooth: { hold: 0.2, holdS: [0.8, 3] }, pinktail: { hold: 0.25, holdS: [1, 4] }, convict: { pair: [140, 12], close: 2.2, hold: 0.06, holdS: [0.5, 1.5] }, kole: { hold: 0.2, holdS: [0.8, 2.5] },
  orangeband: { hold: 0.08, holdS: [0.6, 1.8] }, purpletang: { hold: 0.1, holdS: [0.6, 2] }, unicorn: { hold: 0.08, holdS: [1, 3] }, coralbeauty: { hold: 0.45, holdS: [0.5, 2] }, yellowbar: { hold: 0.2, holdS: [1.5, 4.5] }, sixbar: { hold: 0.03, holdS: [0.3, 0.8] }, checker: { hold: 0.04, holdS: [0.4, 1] }, sixline: { hold: 0.35, holdS: [0.3, 1.2] }, bulletparrot: { hold: 0.12, holdS: [1, 3] },
  peacock: { hold: 0.85, holdS: [14, 50], cave: true }, lyretail: { hold: 0.35, holdS: [2, 7] }, panther: { hold: 0.7, holdS: [5, 16] }, soldier: { hold: 0.75, holdS: [5, 18], cave: true }, sergeant: { site: { kinds: ['staghorn', 'elk', 'lbrain', 'acup'], up: [3, 7], r: 5, dart: [2, 8], chase: [50, 140] } }, threespot: { site: { at: 'bta', kinds: ['staghorn', 'finger', 'acup', 'wbush'], up: [2, 4], r: 2.6, dart: [2, 7], chase: [40, 100] } },
  pajama: { site: { kinds: ['staghorn', 'finger', 'wbush', 'acup'], up: [1.2, 3], r: 2.2, dart: [8, 24], chase: [80, 200] } }, porkfish: { pair: [110, 20], close: 2.2, hold: 0.4, holdS: [2, 7] }, frenchgrunt: { site: { kinds: ['elk', 'tablec', 'lbrain', 'staghorn'], up: [0.7, 1.6], r: 1.8, dart: [30, 90], chase: [120, 300] } }, drum: { hold: 0.55, holdS: [1, 4], cave: true },
  goatfish: { pair: [140, 14], close: 2.0, hold: 0.3, holdS: [2, 7] }, bigeye: { hold: 0.65, holdS: [4, 14] }, lookdown: { pair: [150, 10], close: 1.8, hold: 0.05, holdS: [0.5, 1.5] }, goldtrevally: { pair: [140, 12], close: 2.0 }, valentini: { pair: [90, 30], close: 2.6, hold: 0.45, holdS: [1, 5] }, filefish: { pair: [170, 8], close: 2.0, hold: 0.45, holdS: [0.8, 3] },
};
