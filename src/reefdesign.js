// THE DESIGNED REEF (owner 2026-12-21: 'Go, design it'): one fixed, hand-composed reef instead of a new random layout every boot.
// ARRANGE rule 28. Every line below is a decision, not a draw. Positions are metres in the MAIN ROCK'S OWN FRAME, seen from the cave side:
// x = right along the rock, z = toward the viewer (front). yaw = degrees in that frame (0 = the piece's front faces the viewer).
// world.js seats each piece on the real surface and src/rest.js settles it (nothing floats, cuts in or hangs over an edge).
// ?reef=random = the old composer (composeRoom, a new layout per seed).
const Q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
// VERSION 2 (owner 2026-12-25: 'artifact version 2 ... make something that impresses aaa guys'): new sculpted bommies (tools/bommie2_sculpt.py) and their own planting. mass2.html, or ?v2=1
export const V2 = typeof window !== 'undefined' && (!!window.REEF2 || Q.get('v2') === '1');
export const RF = (n) => V2 ? { baserock: 'bom2main', tower: 'bom2tower', terrace: 'bom2terr', chunkA: 'bom2low', chunkB: 'bom2back' }[n] || n : n;   // the rock's file
export const AUTHORED = Q.get('reef') !== 'random';
const SOFT = AUTHORED && !Q.has('nosoft');
export const REEF = {
  // SOFT CORALS (v250, src/softcoral.js): x, z in the main rock's frame, w = width m
  soft: SOFT ? [{ kind: 'leather', x: -2.55, z: 1.75, w: 0.70, form: 'gold', rot: -0.4 }, { kind: 'leather', x: -2.6, z: 2.72, w: 0.50, form: 'lime', rot: 0.5, mir: 1 }, { kind: 'leather', x: 2.8, z: 2.15, w: 0.62, form: 'rose', rot: 0.2 },
    { kind: 'xenia', x: 0.62, z: 0.52, w: 0.34, form: 'pink' }, { kind: 'xenia', x: 1.8, z: 0.0, w: 0.36, form: 'mint' }, { kind: 'xenia', x: 1.0, z: 0.0, w: 0.32, form: 'pink' }, { kind: 'xenia', x: -0.5, z: 2.05, w: 0.42, form: 'mint' }] : [],
  shelves: [[-2.02, 2.35, 0.13]],   // more low rock (src/reefshelf.js): under pieces that came to rest beside their own rock [x, z, radius]
  // the gardens' middles [x, z, spread m]: broken coral gathers round them (src/seabed.js)
  gardens: [[-3.4, 1.7, 1.25], [3.3, 1.5, 1.1], [-2.6, -3.1, 1.0], [1.2, -3.3, 1.0], [0.3, 1.5, 0.7]],
  boot: 7,   // the one layout number every remaining hashed detail (mirror, tint, dome height) reads
  // rocks round the main one: bearing (deg from the front, + = right), own turn (rad), size (m tall)
  // K = vertical stretch; sink = share of the rock's height under the sand. Every rock must STAND in the sand on all sides (tools/rockseat.mjs;
  // owner 2026-12-21: 'right now i see a floating coral tower': the tower's low shelf hung 20-50 cm over the sand on half its sides).
  rocks: { terrace: { phi: -31, yaw: 0.3, S: 0.75, K: 1.25, sink: 0.38 }, tower: { phi: 118, yaw: 2.6, S: 2.2, K: 1.2, sink: 0.21 }, chunkA: { phi: -130, yaw: 0.2, S: 0.8, K: 1.5, sink: 0.71 }, chunkB: { phi: 178, yaw: -0.3, S: 0.8, K: 1.3, sink: 0.65 } },
  channel: 0.65,
  // [kind, x, z, height m, yaw deg, specimen, note]; rock-relative pieces: { on: rock, at: [x, z] in that rock's own metres }
  corals: [
    // FRONT: the video's composition. White bush = crest hero over the green carpet; elkhorn = right-hand skyline; brick brain under the anemone
    ['elk', 1.45, -0.05, 0.85, 0, 0],
    ['wbush', -0.25, 0.2, 0.68, 0, 0],
    ['tablec', -1.5, 0.05, 0.62, 0, 0],
    ['lbrain', 2.2, 1.2, 0.52, 20, 0],
    ['fan', -2.15, 0.95, 1.3, 12, 0],
    ['finger', 2.85, 0.35, 0.72, 0, 0],
    ['obrain', 3.35, 1.25, 0.26, 0, 0],
    ['gbrain', -3.05, 0.18, 0.6, 0, 0],
    ['favia', 0.55, 0.05, 0.33, 0, 0],
    // LEFT END and BACK: cup, brown brain and domes at the foot, a second fan behind, pink-white bush on the back shoulder
    ['wbush', -2.59, -0.64, 0.58, 220, 0],
    ['maze', -1.6, -1.55, 0.48, 0, 0],
    ['cupc', 0.35, -0.75, 0.37, 180, 0],
    ['staghorn', 0.55, -1.75, 0.75, 180, 0],
    ['favia', 1.35, -1.25, 0.36, 0, 0],
    ['finger', 1.25, -2.7, 0.75, 0, 0],
    ['fan', 1.95, -1.05, 1.15, 150, 0],
    // FILLED IN (owner 2026-12-21: 'missing stuff', 'I meant sparse'): the video shows about twice as many pieces per frame. 6th value = colour form
    // (world.js SCAN lists: favia 0 russet 1 violet 2 rose 3 teal; maze 0 lime 1 pink 2 lilac 3 teal; cupc 0 own 1 lilac 2 rose; obrain 1 teal 2 violet; acup 1 violet 2 blue), 7th = staghorn colour row
    // crest, front side
    ['acup', -1.5, 0.66, 0.17, 0, 2],
    ['cupc', 0.14, 0.74, 0.27, 10, 2],
    ...(SOFT ? [] : [['maze', 0.62, 0.52, 0.2, 0, 1]]),   // v250: a soft coral stands here (REEF.soft)
    ['favia', 0.76, 0.76, 0.16, 30, 3],
    ...(SOFT ? [] : [['favia', 1.8, 0.0, 0.26, 30, 2]]),   // v250: a soft coral stands here (REEF.soft)
    // left foot: the video's heap of mauve and violet domes and plates beside the shell
    ['maze', -1.62, 0.95, 0.33, 20, 2],
    ['cupc', -2.42, 1.42, 0.2, 330, 1],
    ['favia', -3.35, 2.92, 0.24, 0, 2],
    ['acup', -1.7, 1.55, 0.13, 0, 1],
    // right foot
    ['favia', 3.5, 0.85, 0.24, 70, 3],
    // ends, back and back shoulder
    ['wbush', 2.35, -0.55, 0.46, 40, 1],
    ['maze', 2.0, -1.75, 0.34, 0, 1],
    ['favia', -1.95, -1.3, 0.24, 120, 1],
    ['maze', -1.2, -2.15, 0.3, 180, 3],
    ['favia', -0.72, -0.5, 0.26, 0, 3],
    ['obrain', 1.4, -2.0, 0.22, 0, 1],
    ['staghorn', -4.34, 0.11, 0.85, 200, 0, 2],
    // THREE GARDENS (v251): the big pieces stood in an even ring, so no wide view had a subject. Now they crowd into a left, a right and a back garden, tall behind low, sizes mixed, with bare sand between
    //  (front middle; back left at -4,-1.3; back at -1,-4). Map: every circle on tools/relaxviews + reefheight after a move.
    // BIG CORALS (owner 2026-12-21: "Let's make a lot more big corrals"): the pieces above grew where they had room, and a ring of large colonies
    // stands on the sand round the reef, tall ones behind low ones; the middle of the front stays open for the carpet and the cave
    ['tablec', -3.55, 1.15, 0.95, 0, 0],
    ['finger', -4.93, 0.94, 0.8, 40, 0],
    ['favia', -4.3, 2.05, 0.54, 60, 1],
    ['favia', -3.3, 2.15, 0.46, 0, 2],
    ['wbush', 4.0, 0.45, 0.75, 90, 0],
    ['tablec', 3.95, -0.6, 1.1, 90, 0],
    ['fan', 3.06, -0.34, 1.2, 90, 0],
    ['staghorn', 4.2, 1.5, 0.85, 0, 0, 2],
    ...(SOFT ? [] : [['gbrain', 2.5, 2.9, 0.65, 0, 0]]),   // v250: a soft coral stands here (REEF.soft)
    ['fan', 1.55, -3.7, 1.4, 180, 0],
    ['wbush', 0.35, -3.75, 0.8, 180, 0],
    ['maze', -2.0, -3.5, 0.6, 150, 2],
    ['finger', 2.3, -3.05, 0.9, 200, 0],
    ['staghorn', -3.4, -2.6, 0.9, 220, 0, 1],
    ...(SOFT ? [] : [['gbrain', -3.0, -3.6, 0.7, 180, 0]]),   // v250: a soft coral stands here (REEF.soft)
    ['staghorn', -2.75, -3.75, 0.8, 180, 0],
    ['seastar', 0.62, 1.2, 0.042, 25, 0],   // the video's sea star on the open sand in front (real scan linck0)
  ],
  isles: {
    terrace: [['cupc', -0.12, -0.1, 0.48, 0, 0], ['acup', -0.42, 0.2, 0.17, 0, 0], ['favia', 0.3, 0.12, 0.2, 0, 2], ['maze', 0.05, 0.38, 0.17, 0, 3]],
    tower: [],   // its crown and shelves: ledges.tower
    chunkA: [['staghorn', -0.4, 0, 0.8, 0, 0], ['obrain', 0.55, 0.05, 0.2, 0, 0], ['favia', 0.05, 0.3, 0.19, 0, 1], ['cupc', 0.1, -0.3, 0.24, 180, 1]],
    chunkB: [['gbrain', 0.15, 0, 0.52, 0, 0], ['acup', -0.4, 0.15, 0.14, 0, 2], ['maze', 0.62, 0.1, 0.18, 0, 1]],
  },
  // on another rock, but measured in the MAIN rock's frame: the tower's two ledges at 1.3 m (bare before 2026-12-21)
  ledges: { tower: [['wbush', 2.76, -1.68, 0.37, 130, 0], ['fan', 3.0, -2.24, 0.95, 60, 0], ['favia', 3.14, -1.38, 0.17, 0, 1]] },
  // corals standing on open SAND are bedded in it by this share of their height (round undersides balanced on a point = hovering; owner 2026-12-21 'floating')
  bedRock: { wbush: 0.31, favia: 0.2, maze: 0.16, acup: 0.12, obrain: 0.1 },
  bed: { finger: 0.18, favia: 0.22, maze: 0.12, wbush: 0.12, staghorn: 0.07, lbrain: 0.08, obrain: 0.1, acup: 0.12, gbrain: 0.05 }, conchBed: 0.13,
  anemones: [[1.0, 0.6, 0.5, 0], [-0.55, -0.8, 0.44, 0]],          // [x, z, width m, yaw]
  host: [-1.0, 0.42, 0.68],   // the clownfish's magnificent anemone (src/hostanem.js): [x, z, width m]
  conchs: [[-1.22, 1.33, 0.46, 15], [-0.35, -1.75, 0.52, 200]],          // [x, z, length m, yaw]: lip (model +z) toward the viewer
  // SEASHELLS (v270, Gemini pictures -> own shapes, builds/shells270): [kind, x, z, length m, yaw deg, lean deg, share of its height under the sand]
  shells: [['nautilus', 2.1, 2.2, 0.56, 34, -36, 0.32], ['murex', -3.72, 2.62, 0.56, -68, 0, 0.18], ['cowrie', 1.5, 1.6, 0.4, 60, 0, 0.14], ['cowrie', -3.3, -1.75, 0.42, 235, 0, 0.16],
    ['auger', -0.55, 2.15, 0.58, 70, 0, 0.24], ['nautilus', 3.6, -2.6, 0.52, 116, -36, 0.32], ['cowrie', -1.9, 2.6, 0.4, -10, 0, 0.14],
    // v272 (owner: 'the shells can be super sized, like the conch'): all in the conch's class, 0.33-0.58 m (were 0.15-0.36)
    // v271 (owner: 'no reason to limit just one placement each'): more of each, sizes and poses mixed, beside rock or coral, never in a row
    ['cowrie', -1.0, -2.6, 0.38, 170, 0, 0.18], ['cowrie', 4.36, 1.4, 0.44, 20, 0, 0.14], ['cowrie', -0.75, -1.3, 0.36, 200, 0, 0.16], ['murex', 0.1, -1.4, 0.46, 170, 0, 0.2], ['murex', 2.8, 2.74, 0.44, 30, 0, 0.22],
    ['auger', -4.0, 1.1, 0.5, -25, 0, 0.28], ['auger', 0.4, -4.7, 0.54, 205, 0, 0.26], ['nautilus', -3.0, 3.3, 0.46, -52, -36, 0.32]],
  bolt: { hover: [0.5, 1.42], lip: [0.36, 1.2], in: [0.1, 1.01] },   // the firefish pair [x, z]: they hang before the dark undercut right of the carpet and bolt round its edge into the 15 cm crevice behind it (tools/holeview.mjs, newfish_look.mjs)
  clams: { gigas: [3.62, 2.2, 0.62, 10], squamosa: [-2.95, -0.85, 0.52, 250], maxima: [1.02, 1.22, 0.42, 10] },
  // the tower's trunk (bare until 2026-12-22): big disc patches wrapped round it, no two neighbours one colour. [x, z in the main rock's frame, height over the tower's foot, form, radius]
  mushTower: [[3.22, -1.28, 1.45, 'red', 0.5], [2.70, -1.86, 1.2, 'violet', 0.5], [3.10, -2.36, 1.45, 'blue', 0.48], [3.70, -1.76, 1.35, 'violet', 0.45], [2.75, -1.51, 2.05, 'blue', 0.38], [2.85, -2.26, 0.7, 'red', 0.45], [3.25, -2.11, 0.62, 'violet', 0.45], [3.55, -1.91, 2.15, 'red', 0.4], [3.10, -2.21, 2.1, 'violet', 0.36], [3.40, -1.51, 0.95, 'blue', 0.34]],
  mushrooms: [[2.2, 0.2, 0.45], [-1.3, 0.95, 0.7], [0.4, -1.0, 0.7],
    [-0.35, 0.95, 1.15, 'red', 0.4], [-1.95, 0.6, 0.85, 'violet', 0.35], [1.95, 0.75, 0.6, 'red', 0.4], [1.15, 0.72, 0.85, 'blue', 0.4], [-0.05, 1.0, 1.05, 'violet', 0.35], [-2.2, -0.2, 0.6, 'red', 0.4], [-1.5, -0.9, 0.6, 'violet', 0.45], [1.6, -0.9, 0.7, 'red', 0.4]],   // [x, z, height over the rock's base] of each disc patch, [colour, patch radius]
};
// VERSION 2's planting: the Gemini-shaped bommies (tools/bommie2_forms.py) have real ledges, and every coral below stands on one or on open sand. Heights: node/py tools/bom2_map.py draws the ledge map.
// Main rock: crest 2.2 m (x -0.9..0), clownfish table 1.2 m (x -1.75..-0.7, z -0.2..1.1), saddle 1.6 m (x 0..0.4), bridge 1.4 m over the arch (x 0.5..0.9), right head 1.7 m (x 1.1..1.6), right table 0.8 m (x 1.9..2.6), left tail 0.3 m
if (V2) Object.assign(REEF, {
  soft: SOFT ? [{ kind: 'leather', x: -3.7, z: 2.35, w: 0.74, form: 'gold', rot: -0.4 }, { kind: 'leather', x: -2.1, z: 2.85, w: 0.50, form: 'lime', rot: 0.5, mir: 1 }, { kind: 'leather', x: 2.8, z: 2.15, w: 0.62, form: 'rose', rot: 0.2 },
    { kind: 'xenia', x: 0.2, z: 0.24, w: 0.34, form: 'pink' }, { kind: 'xenia', x: 0.68, z: -0.36, w: 0.36, form: 'mint' }, { kind: 'xenia', x: -0.3, z: -0.1, w: 0.32, form: 'pink' }, { kind: 'xenia', x: -0.5, z: 2.05, w: 0.42, form: 'mint' }] : [],
  shelves: [],
  gardens: [[-3.0, 1.1, 1.2], [3.3, 1.4, 1.1], [-2.6, -2.2, 1.0], [1.2, -3.0, 1.0], [0.5, 1.3, 0.7]],
  corals: [
    // the crest and the two heads
    ['wbush', -0.52, 0.28, 0.6, 0, 0], ['elk', 1.3, -0.12, 0.85, 0, 0], ['favia', 0.2, -0.34, 0.3, 0, 0], ['cupc', 0.6, 0.12, 0.25, 10, 0],
    // the clownfish's table (host anemone in the middle)
    ['favia', -1.6, 0.0, 0.26, 30, 1], ['acup', -0.86, 0.84, 0.15, 0, 2], ['cupc', -1.36, -0.2, 0.2, 330, 1],
    // right table, over the open sand
    ['favia', 2.28, -0.02, 0.36, 0, 3], ['maze', 2.02, -0.42, 0.2, 0, 1], ['favia', 2.4, -0.45, 0.18, 0, 2],
    // left tail: a fan and a white bush, a dome at its foot
    ['fan', -2.35, 0.6, 1.25, 12, 0], ['wbush', -2.4, -0.5, 0.55, 220, 0], ['maze', -2.15, 1.25, 0.33, 20, 2],
    ['maze', -1.42, -0.72, 0.24, 120, 0],
    // RIGHT GARDEN on the sand
    ['lbrain', 2.2, 1.2, 0.52, 20, 0], ['finger', 3.1, 0.55, 0.72, 0, 0], ['obrain', 3.45, 1.35, 0.26, 0, 0], ['favia', 3.6, 0.85, 0.24, 70, 3], ['wbush', 4.0, 0.5, 0.75, 90, 0], ['staghorn', 4.3, 1.55, 0.85, 0, 0, 2], ['tablec', 5.2, 0.35, 1.0, 90, 0],
    // LEFT GARDEN
    ['gbrain', -3.4, 0.35, 0.62, 0, 0], ['tablec', -4.65, 0.55, 0.95, 0, 0], ['finger', -5.2, 1.6, 0.8, 40, 0], ['staghorn', -4.05, -0.4, 0.8, 200, 0, 2],
    // BACK
    ['maze', -1.75, -1.75, 0.48, 0, 0], ['favia', -2.5, -1.55, 0.26, 120, 1], ['staghorn', 0.5, -2.05, 0.75, 180, 0], ['obrain', 1.4, -2.0, 0.22, 0, 1], ['maze', 2.05, -1.95, 0.34, 0, 1], ['finger', 1.3, -2.75, 0.75, 0, 0], ['finger', 2.35, -3.1, 0.9, 200, 0],
    ['fan', 1.55, -3.8, 1.4, 180, 0], ['wbush', 0.4, -3.8, 0.8, 180, 0], ['staghorn', -2.95, -4.0, 0.8, 180, 0],
    ['seastar', 0.62, 1.2, 0.042, 25, 0],
  ],
  isles: {
    terrace: [['cupc', -0.82, 0.38, 0.26, 0, 0], ['favia', -0.1, 0.6, 0.2, 0, 2], ['acup', 0.78, 0.05, 0.15, 0, 0], ['maze', -0.5, -0.55, 0.17, 0, 3]],
    tower: [['fan', 0.02, 0.0, 1.0, -35, 0], ['wbush', 0.52, -0.3, 0.36, 130, 0], ['cupc', -0.48, 0.22, 0.34, 0, 2], ['favia', 0.08, 0.45, 0.18, 0, 1], ['maze', -0.85, 0.55, 0.2, 0, 3], ['acup', -0.1, -0.4, 0.13, 0, 1]],
    chunkA: [['staghorn', 0.5, 0.0, 0.75, 0, 0], ['obrain', -0.42, 0.1, 0.24, 0, 0], ['favia', -0.42, -0.35, 0.18, 0, 1], ['cupc', 0.02, 0.12, 0.2, 180, 1]],
    chunkB: [['wbush', 0.1, 0.12, 0.5, 0, 0], ['favia', -0.62, 0.12, 0.24, 0, 1], ['maze', 0.05, -0.45, 0.24, 0, 1], ['acup', 0.76, 0.1, 0.14, 0, 2], ['cupc', -0.45, -0.38, 0.2, 180, 2]],
  },
  ledges: {},
  anemones: [[2.26, -0.78, 0.46, 0], [-0.55, -0.98, 0.36, 0]],
  host: [-1.42, 0.62, 0.66],
  conchs: [[-1.3, 1.6, 0.46, 15], [-0.35, -2.0, 0.5, 60]],
  shells: [['nautilus', 2.1, 2.2, 0.56, 34, -36, 0.32], ['murex', -2.7, 3.5, 0.56, -68, 0, 0.18], ['cowrie', 1.39, 1.78, 0.4, 60, 0, 0.14], ['cowrie', -2.95, -1.35, 0.42, 235, 0, 0.16], ['auger', -0.55, 2.55, 0.58, 70, 0, 0.24], ['nautilus', 3.45, -3.02, 0.52, 116, -36, 0.32], ['cowrie', -1.5, 2.45, 0.4, -10, 0, 0.14],
    ['cowrie', 0.13, -2.8, 0.38, 170, 0, 0.18], ['cowrie', 4.2, 2.5, 0.44, 20, 0, 0.14], ['cowrie', 0.85, -1.4, 0.36, 200, 0, 0.16], ['murex', 0.5, 3.0, 0.46, 170, 0, 0.2], ['murex', 2.8, 2.9, 0.44, 30, 0, 0.22], ['auger', -3.2, 1.25, 0.5, -25, 0, 0.28], ['auger', 0.35, -5.07, 0.54, 205, 0, 0.26], ['nautilus', -3.7, 3.9, 0.46, -52, -36, 0.32]],
  bolt: { hover: [0.62, 1.05], lip: [0.5, 0.8], in: [0.3, 0.35] },
  clams: { gigas: [-3.3, -0.75, 0.85, 70], squamosa: [3.62, 2.2, 0.56, 10], maxima: [1.5, 1.05, 0.4, 10] },
  mushTower: [[3.4, -0.9, 1.3, 'red', 0.42], [3.0, -1.5, 1.1, 'violet', 0.42], [3.4, -2.0, 1.4, 'blue', 0.42], [4.1, -1.4, 1.3, 'violet', 0.4], [3.1, -1.2, 2.0, 'blue', 0.34], [3.9, -1.7, 2.1, 'red', 0.34]],
  mushrooms: [[-0.5, 0.75, 1.7, 'red', 0.4], [-0.05, 0.55, 1.35, 'violet', 0.35], [0.85, 0.35, 1.15, 'blue', 0.4], [1.55, 0.3, 1.2, 'red', 0.35], [2.0, 0.35, 0.6, 'violet', 0.35], [-1.95, 0.2, 0.75, 'violet', 0.35], [0.0, -0.7, 1.2, 'red', 0.4], [1.5, -0.8, 1.1, 'blue', 0.4], [-0.95, -0.9, 1.2, 'violet', 0.4]],
});
