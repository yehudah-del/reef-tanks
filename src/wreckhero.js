// how good a fish is to watch, 0..1 (Relax in the Wreck)
const H = { greyreef: 1, moray: 0.5, lionfish: 1, queenangel: 0.95, regal: 0.9, queentrigger: 0.85, blueface: 0.85, copperband: 0.85, emperor: 0.85, clowntrigger: 0.85, french: 0.8, miniata: 1, tusk: 0.95, sweetlips: 1, moorish: 0.95, banner: 0.9, masked: 0.9, foxface: 0.85, flame: 0.85, picasso: 0.9, parrot: 0.85, cowfish: 0.85, boxfish: 0.85, clowntang: 0.7, achilles: 0.6, powderblue: 0.5, bluetang: 0.45, longnose: 0.7, yellowtang: 0.3 };
export const HERO = (k) => H[k] ?? 0.3;
