// The cast: real reef species, each described by a side profile and a paint routine.
// beh: count, speed (m/s), depth [lo, hi] above the sea floor (m), range (m from home),
//      school (fish per group), style: cruise | hover | dart | anemone
import { MOUTHS, MOUTH } from './mouth.js';
import { vnoise, sstep, mixTo, rgb } from './fishkit.js';
import { PAINTED } from './eyes.js';

const SHAPES = {
  round: (t) => Math.pow(Math.sin(Math.PI * t), 0.6),
  rise: (t) => Math.pow(t, 0.9) * Math.pow(1 - t, 0.22) * 1.75,
  front: (t) => Math.pow(1 - t, 0.9) * Math.pow(t, 0.22) * 1.75,
  low: (t) => Math.pow(Math.sin(Math.PI * t), 0.3),
};
function edgeFin(k, prof, sign, x0, x1, h, shape = 'round', lean = 0.04) {
  const f = SHAPES[shape], pts = [[x0, prof(x0) - sign * 0.03]], n = 7;
  for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t; pts.push([x + lean * f(t), prof(x) + sign * h * f(t)]); }
  pts.push([x1, prof(x1) - sign * 0.02]);
  const xm = (x0 + x1) / 2; pts.push([xm, prof(xm) - sign * 0.06]);
  return pts;
}
const dorsal = (k, x0, x1, h, shape, lean) => edgeFin(k, k.top, 1, x0, x1, h, shape, lean);
const anal = (k, x0, x1, h, shape, lean) => edgeFin(k, k.bot, -1, x0, x1, h, shape, lean);
function caudal(k, type, len, sp) {
  const a = k.top(1), b = k.bot(1), L = 1 + len;
  if (type === 'fork') return [[0.95, a], [1.08, sp * 0.75], [L, sp], [L - 0.02, sp * 0.82], [1 + len * 0.5, 0], [L - 0.02, -sp * 0.82], [L, -sp], [1.08, -sp * 0.75], [0.95, b]];
  if (type === 'lunate') return [[0.95, a], [1.08, sp * 0.8], [L, sp * 1.05], [1 + len * 0.72, 0], [L, -sp * 1.05], [1.08, -sp * 0.8], [0.95, b]];
  if (type === 'trunc') return [[0.95, a], [1.08, sp * 0.9], [L, sp], [L + 0.015, 0], [L, -sp], [1.08, -sp * 0.9], [0.95, b]];
  return [[0.95, a], [1.07, sp], [1 + len * 0.75, sp * 0.9], [L, 0], [1 + len * 0.75, -sp * 0.9], [1.07, -sp], [0.95, b]];
}
const pelvic = (k, x, len) => { const y = k.bot(x); return [[x, y + 0.03], [x + 0.015, y - len * 0.7], [x + 0.09, y - len], [x + 0.12, y - len * 0.3], [x + 0.1, y + 0.03]]; };

const sq = (v) => v * v, clamp01 = (v) => Math.max(0, Math.min(1, v));

// ---- Emperor angelfish, painted per pixel (see paintPixelFish in fishkit.js) ----
// Matched against the owner's reference clip (ref/emperor-ref.jpg): one smooth deep disc (the scaled dorsal and anal
// fins are part of the body outline), diagonal stripes rising to the rear, pale snout, black eye mask, yellow band,
// black shoulder wedge with a violet front edge, black chest and belly, yellow back edge and plain yellow tail.
const EMP = {
  yellow: rgb('#e6da2a'), amber: rgb('#d2bc1c'), blueLo: rgb('#4a55a6'), blueHi: rgb('#8e9ad0'), blueMid: rgb('#b6bee6'), violet: rgb('#06071c'),
  line: rgb('#3b55c8'), electric: rgb('#58a8f0'), black: rgb('#07081c'), navy: rgb('#0c0f3c'), snout: rgb('#d3d9dc'), lips: rgb('#f3f4f2'),
  olive: rgb('#b9b244'), band: rgb('#e9da2a'), tail: rgb('#ffe028'), tailBase: rgb('#f4c800'), pelvic: rgb('#141a5c'), edge: rgb('#5a3ed8'),
};
// the stripes: near level low on the flank, sweeping up to the rear; low on the body they sink into near-black with thin blue lines
function empStripes(q, o, low) {
  const fx = q.fx, fy = q.fy;
  const n1 = vnoise(fx * 9 + 3, fy * 9) - 0.5, n2 = vnoise(fx * 34 + 11, fy * 34 + 5) - 0.5;
  const rise = 0.6 * (fx - 0.25) + 0.12 * sq(Math.max(0, fx - 0.3));
  const u = (fy - rise) / 0.037 + n1 * 0.8 + n2 * 0.12, id = Math.floor(u), f = u - id;
  const w = (0.36 + 0.1 * (vnoise(fx * 5 + id * 3.7, id * 1.3) - 0.5)) * (1 - 0.5 * low);
  const d = Math.abs(f - 0.5), line = 1 - sstep(w / 2 - 0.06, w / 2 + 0.06, d);
  o[0] = EMP.blueLo[0]; o[1] = EMP.blueLo[1]; o[2] = EMP.blueLo[2];
  mixTo(o, EMP.blueHi, clamp01(fy / 0.45 + 0.6));
  mixTo(o, EMP.blueMid, 0.35 * sstep(w / 2 + 0.04, 0.5, d));                 // each blue band is palest down its middle
  mixTo(o, EMP.violet, low);
  const k = 1 - 0.22 * Math.exp(-sq((d - w / 2) / 0.045)) * (1 - low);         // a dark seam where blue meets yellow
  o[0] *= k; o[1] *= k; o[2] *= k;
  const c = [EMP.yellow[0], EMP.yellow[1], EMP.yellow[2]];
  mixTo(c, EMP.amber, clamp01(0.1 + 0.5 * vnoise(fx * 7 + 50, fy * 16) - 0.5 * sstep(0.1, 0.0, d)));
  mixTo(c, EMP.olive, 0.45 * sstep(0.6, 0.25, fx));                            // the yellow is duller toward the head
  mixTo(c, EMP.line, low);
  mixTo(o, c, line * (1 - 0.8 * low));
}
const EMPEROR_PIXEL = {
  res: 2, scale: 0.0105, x0: 0.26, headScale: 0.3, softFin: 0.3,
  eye: { x: 0.128, y: 0.082, r: 0.02, iris: rgb('#3c2816'), iris2: rgb('#0c0805'), rim: rgb('#a88848') },
  pec: { rays: 16, base: [40, 42, 78], tip: [150, 158, 150], ray: [206, 196, 110] },
  fins(k) {
    return [
      { id: 'caudal', pts: caudal(k, 'round', 0.2, 0.125), focus: [0.8, 0], rays: 17 },
      { id: 'pelvic', pts: pelvic(k, 0.3, 0.11), focus: [0.3, -0.2], rays: 13 },
    ];
  },
  fin(id, q, o) {
    if (id === 'caudal') {
      o[0] = EMP.tailBase[0]; o[1] = EMP.tailBase[1]; o[2] = EMP.tailBase[2];
      mixTo(o, EMP.tail, sstep(0.98, 1.12, q.fx)); mixTo(o, [255, 240, 150], (1 - sstep(0.1, 0.5, q.edge)) * 0.4);
    } else {
      o[0] = EMP.navy[0]; o[1] = EMP.navy[1]; o[2] = EMP.navy[2];
      mixTo(o, EMP.line, (1 - sstep(0.1, 0.3, q.edge)) * 0.35);
    }
  },
  body(q, o) {
    const fx = q.fx, fy = q.fy, nz = (vnoise(fx * 70, fy * 70) - 0.5) * 0.007 + (vnoise(fx * 18 + 9, fy * 18) - 0.5) * 0.008;
    empStripes(q, o, sstep(-0.36 - 0.26 * sstep(0.8, 0.45, fx), -0.66 - 0.22 * sstep(0.8, 0.45, fx), q.vn + nz * 3));
    { const th = 0.82 - 0.3 * sstep(0.42, 0.22, fx) - 0.45 * sstep(0.68, 0.97, fx); mixTo(o, EMP.yellow, sstep(th - 0.06, th + 0.05, q.vn + nz * 4) * sstep(0.1, 0.2, fx)); }                    // yellow along the back
    mixTo(o, EMP.tailBase, sstep(0.94, 0.99, fx) * sstep(0.11, 0.06, Math.abs(fy)));                 // and on the tail stalk
    // head layout: eye mask (centre line xm, half width wm), shoulder wedge (front edge xb0, width bw, rounded top ytop)
    const xm = 0.13 + 0.25 * Math.max(0, 0.08 - fy) + 0.1 * Math.max(0, fy - 0.08);
    const wm = 0.036 - 0.13 * Math.max(0, 0.05 - fy) - 0.05 * Math.max(0, fy - 0.1);
    const xb0 = 0.243 - 0.12 * fy, bw = 0.115 * clamp01((0.22 - fy) / 0.3), ytop = 0.22;
    const head = 1 - sstep(xb0 - 0.008, xb0 + 0.008, fx + nz);
    if (head > 0) {
      const h = [EMP.snout[0], EMP.snout[1], EMP.snout[2]];
      mixTo(h, EMP.lips, sstep(0.07, 0.0, Math.hypot(fx, fy + 0.005)));
      mixTo(h, [120, 124, 136], 0.5 * (1 - sstep(0.004, 0.012, Math.hypot((fx - 0.004) * 0.6, fy + 0.004))));     // dusky lips
      mixTo(h, [168, 176, 188], sstep(-0.03, -0.13, fy) * 0.6);                                       // the chin sits in shade
      mixTo(h, EMP.olive, sstep(0.09, 0.16, fy + nz * 3) * 0.55);                                     // dusky forehead
      const b = [EMP.band[0], EMP.band[1], EMP.band[2]]; mixTo(b, EMP.olive, sstep(0.02, -0.14, fy) * 0.6);
      mixTo(h, b, sstep(xm - 0.005, xm + 0.02, fx));                                                  // yellow band behind the mask
      mixTo(o, h, head);
    }
    // black shoulder wedge: violet along its front, melting into the stripes behind
    const a1 = xb0 - fx, a2 = fx - (xb0 + bw + nz), a3 = fy - ytop;
    const inBar = (1 - sstep(-0.004, 0.004, Math.max(a1, a3) + nz * 0.6)) * (1 - sstep(-0.022, 0.008, a2));
    mixTo(o, EMP.black, inBar);
    mixTo(o, EMP.edge, inBar * Math.exp(-sq(a1 / 0.016)) * sstep(-0.17, -0.05, fy) * 0.95);
    mixTo(o, [150, 130, 255], inBar * Math.exp(-sq((a1 + 0.004) / 0.006)) * sstep(-0.17, -0.05, fy) * 0.45);
    // black chest, running back under the belly
    mixTo(o, EMP.black, sstep(-0.1, -0.19, fy) * (1 - sstep(0.4, 0.58, fx)) * sstep(xm, xm + 0.05, fx) * 0.95);
    // eye mask, a thin pale-blue line down each side
    const dm = Math.abs(fx - xm) - wm + nz * 0.5;
    mixTo(o, EMP.black, 1 - sstep(-0.003, 0.003, dm));
    mixTo(o, EMP.electric, 0.5 * Math.exp(-sq(dm / 0.0035)) * sstep(-0.2, -0.1, fy));
    // relief and small marks on the head: cheek-plate edge, gill-cover edge, nostril, shadow under the chin, faint freckles
    if (head > 0) {
      const xp = xm + wm + 0.018 + 0.5 * sq(fy + 0.03), gp = Math.exp(-sq((fx - xp) / 0.004)) * sstep(0.06, 0.0, fy) * head;
      const k1 = 1 - 0.2 * gp; o[0] *= k1; o[1] *= k1; o[2] *= k1; q.dh -= 40 * gp;
      const gg = Math.exp(-sq((fx - xb0 + 0.012) / 0.006)) * head; q.dh += 45 * gg; mixTo(o, [255, 255, 255], 0.1 * gg);
      const fr = sstep(0.62, 0.8, vnoise(fx * 150, fy * 150)) * sstep(xm - wm, 0.0, fx) * 0.12; mixTo(o, [120, 140, 180], fr);
      const k2 = 1 - 0.3 * sstep(0.35, 0.0, q.edge) * sstep(0.0, -0.06, fy); o[0] *= k2; o[1] *= k2; o[2] *= k2;
      const dn = Math.hypot(fx - 0.066, fy - 0.07);
      mixTo(o, [40, 40, 56], 0.75 * (1 - sstep(0.0025, 0.0045, dn))); q.dh -= 50 * (1 - sstep(0.002, 0.005, dn));
    }
    // mouth
    mixTo(o, [50, 40, 46], 0.7 * Math.exp(-sq((fy + 0.006 + fx * 0.25) / 0.003)) * (1 - sstep(0.018, 0.034, fx)));
  },
};

export const SPECIES = [
  {
    id: 'emperor', name: 'Emperor Angelfish', latin: 'Pomacanthus imperator', length: 0.36, thick: 0.08, section: 1.5,
    top: [[0, 0.03], [0.02, 0.078], [0.05, 0.137], [0.1, 0.217], [0.19, 0.292], [0.32, 0.355], [0.48, 0.388], [0.62, 0.386], [0.76, 0.355], [0.87, 0.3], [0.94, 0.215], [0.975, 0.115], [1, 0.06]],
    bot: [[0, -0.036], [0.022, -0.08], [0.06, -0.128], [0.13, -0.195], [0.21, -0.265], [0.34, -0.328], [0.5, -0.365], [0.64, -0.37], [0.77, -0.338], [0.87, -0.28], [0.94, -0.195], [0.975, -0.105], [1, -0.058]],
    pectoral: { x: 0.33, y: -0.05, len: 0.15 },
    swim: { spine: 0.29,   // backbone starts here (BL): eye 0.13 + 0.16: Pomacanthus zonipectus radiograph USNM 5922 (same genus; Smithsonian NMNH, CC0): skull end 0.31, eye 0.15. 2026-11-19
    mode: 'row', amp: 1.52, ripple: 0.9, pec: 1, fmul: 0.7, pecF: 1.17, idleBeat: 1, tailLag: 0, env: 0.6, fins: [0.12, 0.12, 0.7],
      flare: 0, flap: 0, pecFull: true,   // tail fin swing 50 deg, side fin folded flat .. fully open every stroke, no up-down flap: MEASURED, motion/emperor.md
      pause: 0, kick: 0, turnMax: 0.55, turnBend: 0.36, bendMax: 0.82, turnSlow: 0, pitchRate: 0.6, pitchMax: 0.6 },   // 2026-11-17 turns: turnMax = reference p90 0.54 (2.3 was one sharp clip turn); pitch 20 -> 45 deg in 0.7 s in the reference (tools/ref_tilt.py p90 0.75 rad/s), held at ~45 deg screen: max kept 0.6 (motion/emperor.md 'Turns')   // turns, bend, no bursts, steady rowing: MEASURED, motion/emperor.md   // rates and fin flex from motion/emperor.md (dorsal, anal, tail)
    finOpacity: { pec: [0.7, 0.42, 0.9, 0.18] },   // [fin fraction, opacity] inner and edge readings, MEASURED in motion/emperor.md; other fins not measurable -> solid
    bleed: '#27307f', pixel: EMPEROR_PIXEL, photo: true,   // photo: skin and shape traced from pictures (models/emperor.*); pixel stays as fallback code
    beh: { count: 5, speed: 0.32, depth: [0.5, 3.2], range: 7, style: 'cruise' },
    paint(k) {
      const c = k.ctx;
      const stripes = () => { for (let i = 0; i < 22; i++) { const y = -0.46 + i * 0.043; k.curve([[0.15, y - 0.02], [0.55, y + 0.045], [1.15, y + 0.12]], 0.017, '#ffd21f'); } };
      const fd = dorsal(k, 0.2, 0.99, 0.11, 'rise', 0.07);
      k.fin(fd, '#2233a0', { rays: 0 });
      c.save(); k.path(fd); c.clip(); stripes(); c.restore();
      k.path(fd); c.strokeStyle = '#e9f4ff'; c.lineWidth = 0.008; c.stroke();
      k.fin(anal(k, 0.42, 0.99, 0.11, 'rise', 0.06), '#141c66', { rays: 22, focus: [0.3, 0.1], rayColor: 'rgba(70,150,255,0.75)', rayWidth: 0.005, edge: '#49b6ff', edgeWidth: 0.008 });
      k.fin(pelvic(k, 0.3, 0.2), '#1a2478', { rays: 8, focus: [0.3, -0.2], rayColor: 'rgba(90,160,255,0.7)' });
      k.fin(caudal(k, 'round', 0.24, 0.15), '#ffb81c', { rays: 22, focus: [0.86, 0], rayColor: 'rgba(190,90,0,0.35)' });
      k.body(() => {
        k.fill('#2536a8'); stripes();
        // face
        c.save(); c.beginPath(); c.moveTo(-0.1, 0.6); c.lineTo(0.2, 0.6); c.quadraticCurveTo(0.3, 0, 0.2, -0.6); c.lineTo(-0.1, -0.6); c.closePath(); c.clip();
        k.fill(k.grad(0, 0.2, 0.25, -0.2, [[0, '#9fc3ea'], [0.5, '#e6eef2'], [1, '#c9d6de']]));
        c.restore();
        // black bar behind the gill, edged electric blue
        k.shape([[0.2, 0.09], [0.3, 0.07], [0.335, -0.1], [0.3, -0.3], [0.2, -0.3], [0.245, -0.1]], '#0b0f2e');
        k.curve([[0.2, 0.1], [0.248, -0.1], [0.2, -0.32]], 0.009, '#37a8ff');
        k.curve([[0.3, 0.075], [0.338, -0.1], [0.3, -0.31]], 0.008, '#37a8ff');
        // eye mask
        k.curve([[0.1, 0.22], [0.115, 0.08], [0.13, -0.02], [0.12, -0.14]], 0.058, '#0b0f2e');
        k.curve([[0.068, 0.2], [0.083, 0.08], [0.098, -0.02], [0.088, -0.14]], 0.008, '#37a8ff');
        k.curve([[0.135, 0.22], [0.15, 0.08], [0.163, -0.02], [0.153, -0.14]], 0.008, '#37a8ff');
        k.spot(0.02, 0.0, 0.03, 'rgba(255,255,255,0.9)', 0.035);
      });
      k.scales({ x0: 0.34, color: 'rgba(0,0,40,0.13)' });
      k.shade({ gill: 0 });
      k.eye(0.116, 0.072, 0.021, { iris: '#b5651d' });
    },
  },
  {
    id: 'french', photo: true, name: 'French Angelfish', latin: 'Pomacanthus paru', length: 0.33, thick: 0.07,
    top: [[0, 0.015], [0.04, 0.09], [0.12, 0.2], [0.26, 0.3], [0.45, 0.34], [0.65, 0.31], [0.82, 0.2], [0.93, 0.1], [1, 0.06]],
    bot: [[0, -0.015], [0.05, -0.075], [0.14, -0.17], [0.28, -0.27], [0.45, -0.32], [0.65, -0.29], [0.82, -0.19], [0.93, -0.09], [1, -0.055]],
    pectoral: { x: 0.29, y: -0.07, len: 0.15, color: 'rgba(25,25,30,0.9)', base: 'rgba(255,205,40,0.95)' },
    swim: { spine: 0.3,   // backbone starts here (BL): eye 0.14 + 0.16: Pomacanthus zonipectus radiograph USNM 5922 (same genus; Smithsonian NMNH, CC0): skull end 0.31, eye 0.15. 2026-11-19
    mode: 'row', amp: 0.8, k: 0, ripple: 0.7, pec: 1, fmul: 1.01, pecF: 0.66, weave: [0.28, 0.55], turnBend: 0.36, bendMax: 0.82, pitchRate: 0.57, pitchMax: 0.16, pecAlt: 0 /* 2026-11-23 owner "waves one then the other, is he supposed to?": alternating strokes are a JUVENILE damselfish gait (Pomacentrus pavo < 3 BL/s); adult labriform reef fish swim slowly with synchronous strokes (sicb.org/?p=32019) */, pecFull: true, flare: 0, flap: 0, idleBeat: 1, tailLag: 0, env: 0.6, fins: [0.12, 0.12, 0.7],
      pause: 0, kick: 0, turnMax: 1.0, turnSlow: 0 }, bleed: '#15161c',   // 2026-11-17 REDO (motion/french.md "6.0 REDO"): tail 1.76/s + beats throughout MEASURED on the reference; pectoral 1.36/s full range MEASURED same genus (P. maculosus clip); alternating CITED other families; k 0 = rigid body (labriform)   // from motion/french.md   // turn rate (lower bound) and no bursts MEASURED in the reference; bend and rowing pauses not measurable -> none (motion/french.md)
    beh: { count: 4, speed: 0.3, depth: [0.5, 3.0], range: 7, style: 'cruise' },
    paint(k) {
      const c = k.ctx, Y = '#ffd424';
      const bars = () => { k.vband(0.235, 0.03, Y, 0.035); k.vband(0.5, 0.03, Y, 0.06); k.vband(0.76, 0.027, Y, 0.06); k.vband(0.985, 0.022, Y, 0.02); };
      const fd = dorsal(k, 0.2, 0.99, 0.12, 'rise', 0.1), fa = anal(k, 0.42, 0.99, 0.12, 'rise', 0.1);
      for (const f of [fd, fa]) { k.fin(f, '#121318', { rays: 20, focus: [0.4, 0], rayColor: 'rgba(90,90,110,0.35)' }); c.save(); k.path(f); c.clip(); bars(); c.restore(); }
      k.curve([[0.93, 0.36], [1.05, 0.42], [1.16, 0.4]], 0.012, Y);
      k.fin(pelvic(k, 0.3, 0.2), '#121318', { rays: 8, focus: [0.3, -0.2] });
      k.fin(caudal(k, 'round', 0.22, 0.14), '#121318', { rays: 20, focus: [0.86, 0], rayColor: 'rgba(90,90,110,0.4)', edge: Y, edgeWidth: 0.014 });
      k.body(() => {
        k.fill('#15161c');
        k.fill(k.grad(0, 0, 0.3, 0, [[0, '#59606e'], [1, 'rgba(60,66,80,0)']]));
        bars();
        k.spot(0.02, -0.005, 0.034, '#f2f2ea', 0.03);
      });
      k.scales({ x0: 0.3, size: 0.026, color: 'rgba(255,214,60,0.5)', light: 'rgba(0,0,0,0)' });
      k.shade({ sheen: 0.14, gillColor: 'rgba(255,220,80,0.45)' });
      k.spot(0.118, 0.085, 0.031, Y);
      k.eye(0.118, 0.085, 0.02, { iris: '#e8c030' });
    },
  },
  {
    id: 'regal', photo: true, name: 'Regal Angelfish', latin: 'Pygoplites diacanthus', length: 0.24, thick: 0.07,
    top: [[0, 0.012], [0.04, 0.07], [0.13, 0.16], [0.28, 0.23], [0.48, 0.26], [0.68, 0.24], [0.84, 0.17], [0.94, 0.09], [1, 0.058]],
    bot: [[0, -0.012], [0.05, -0.06], [0.14, -0.14], [0.28, -0.21], [0.48, -0.245], [0.68, -0.225], [0.84, -0.16], [0.94, -0.085], [1, -0.055]],
    pectoral: { x: 0.3, y: -0.05, len: 0.14, color: 'rgba(255,200,60,0.75)' },
    finOpacity: { pec: [0.55, 0.15, 0.9, 0.15] },   // ONE reading at 0.55 of the fin, MEASURED from the side photo (stripes behind the fin pass 77-93%), motion/regal.md; other fins solid
    swim: { spine: 0.267,   // backbone starts here (BL): eye 0.107 + 0.16: Pomacanthidae, Pomacanthus zonipectus radiograph USNM 5922 (Smithsonian NMNH, CC0): skull end 0.31, eye 0.15; no Pygoplites X-ray. 2026-11-19
    pecV: 0.83,   // measured cruise speed the pectoral rate pecF belongs to (motion/regal.md: 0.83 BL/s median, reference 16.6-21.7 s (low confidence)); fish.js scales the rate with speed
    mode: 'row', amp: 0.6, k: 0, ripple: 0.5, pec: 1, pecF: 0.71, pecAlt: 0 /* 2026-11-23 owner "waves one then the other, is he supposed to?": alternating strokes are a JUVENILE damselfish gait (Pomacentrus pavo < 3 BL/s); adult labriform reef fish swim slowly with synchronous strokes (sicb.org/?p=32019) */, pecFull: true, flare: 0, flap: 0, kick: 0, pause: 0, turnMax: 0.75, turnBend: 0.36, bendMax: 0.82, pitchRate: 0.9, pitchMax: 0.21, fins: [0.15, 0.15, 0.3], fmul: 0.88, idleBeat: 1, tailLag: 0 }, bleed: '#e99a1c',   // 2026-11-17 REDO (motion/regal.md "6.0 REDO"): pectoral 1.5/s = Pomacanthidae MEASURED (emperor 1.6, P. maculosus 1.36), alternating CITED, k 0 rigid body, no surges/pauses in the reference (kick/pause 0, were mode defaults 0.5/1).   // fmul MEASURED on the REFERENCE (target): tail-area FFT 1.46-2.2 Hz at 16.8-20 s -> ~1.8/s / base 2.4/s (clips said 1.0-1.5); amp 1.8 -> render 27 deg, reference 26-38 deg (tail area dips to 0.79-0.9); idleBeat 1: tail never stops in the reference; turnMax MEASURED (reference 16.6-21.7 s, lower bound); fins: tail 0.3 read from clip regal_5631 33-34 s, dorsal/anal NOT SEEN = code default 0.15; everything else default/unset (motion/regal.md)
    beh: { count: 5, speed: 0.34, depth: [0.4, 2.6], range: 6, style: 'cruise' },
    paint(k) {
      const c = k.ctx;
      const bars = () => {
        for (let i = 0; i < 8; i++) {
          const x = 0.27 + i * 0.1;
          c.save(); c.transform(1, 0, -0.22, 1, 0, 0);
          k.vband(x, 0.05, '#101a4a', 0.02); k.vband(x, 0.034, '#eaf4ff', 0.02); k.vband(x, 0.014, '#8fc3ff', 0.02);
          c.restore();
        }
      };
      const fd = dorsal(k, 0.22, 0.99, 0.09, 'rise', 0.06);
      k.fin(fd, '#f0a01e', { rays: 0 }); c.save(); k.path(fd); c.clip(); bars();
      k.fill(k.grad(0.72, 0, 0.95, 0, [[0, 'rgba(18,26,90,0)'], [1, 'rgba(18,26,90,0.95)']]));
      for (let i = 0; i < 90; i++) k.spot(0.74 + k.rng() * 0.32, 0.1 + k.rng() * 0.3, 0.004, 'rgba(90,170,255,0.8)');
      c.restore();
      const fa = anal(k, 0.45, 0.99, 0.1, 'rise', 0.05);
      k.fin(fa, '#f5b21e', { rays: 0 }); c.save(); k.path(fa); c.clip();
      for (let i = 0; i < 9; i++) k.curve([[0.4, -0.2 - i * 0.022], [0.75, -0.24 - i * 0.022], [1.1, -0.12 - i * 0.022]], 0.007, '#3a7bff');
      c.restore();
      k.fin(pelvic(k, 0.31, 0.17), '#f5b21e', { rays: 8, focus: [0.3, -0.15], rayColor: 'rgba(160,80,0,0.4)' });
      k.fin(caudal(k, 'round', 0.23, 0.13), '#ffd21f', { rays: 20, focus: [0.86, 0], rayColor: 'rgba(190,110,0,0.4)' });
      k.body(() => {
        k.fill(k.grad(0, 0.25, 0, -0.25, [[0, '#f08a14'], [0.6, '#f7ab1c'], [1, '#ffd23a']]));
        bars();
        c.save(); c.beginPath(); c.rect(-0.1, -0.6, 0.31, 1.2); c.clip();
        k.fill(k.grad(0, 0.2, 0, -0.2, [[0, '#e88f17'], [1, '#ffd84a']])); c.restore();
        k.curve([[0.1, 0.19], [0.12, 0.08], [0.15, 0.0]], 0.03, '#17246e');
        k.curve([[0.1, 0.19], [0.12, 0.08], [0.15, 0.0]], 0.012, '#5aa6ff');
      });
      k.scales({ x0: 0.3, size: 0.018 }); k.shade({});
      k.eye(0.118, 0.075, 0.02, { iris: '#c9781a' });
    },
  },
  {
    id: 'clown', photo: true, name: 'Ocellaris Clownfish', latin: 'Amphiprion ocellaris', length: 0.1, thick: 0.1,
    top: [[0, 0.012], [0.03, 0.065], [0.1, 0.135], [0.25, 0.19], [0.45, 0.21], [0.65, 0.18], [0.85, 0.11], [1, 0.066]],
    bot: [[0, -0.012], [0.03, -0.055], [0.1, -0.125], [0.25, -0.18], [0.45, -0.2], [0.65, -0.17], [0.85, -0.1], [1, -0.062]],
    pectoral: { x: 0.31, y: -0.05, len: 0.2, color: 'rgba(250,120,20,0.95)', rayColor: 'rgba(0,0,0,0.3)' },
    swim: { mode: 'wag', amp: 1.2, k: 0, env: 0.5, ripple: 0.4, pec: 1.3, fmul: 0.4, pecF: 0.94, pecAlt: 0 /* 2026-11-23 owner "waves one then the other, is he supposed to?": alternating strokes are a JUVENILE damselfish gait (Pomacentrus pavo < 3 BL/s); adult labriform reef fish swim slowly with synchronous strokes (sicb.org/?p=32019) */, pecFull: true, pecOpen: 76, flare: 0, flap: 0, idleBeat: 1, kick: 0, pause: 0, tailLag: 0, bob: 0, jitter: 0, turnMax: 1.4, turnBend: 0.33, bendMax: 0.8, pitchRate: 1.4, pitchMax: 0.6, fins: [0.12, 0.12, 0.5] }, bleed: '#f26f12',   // motion/clown.md (Cattolica clip); amp/ripple/pec typed, tail does not beat at hover
    beh: { count: 14, speed: 0.16, depth: [0.2, 0.9], range: 0.9, style: 'anemone' },
    paint(k) {
      const c = k.ctx, O = '#f4690f', B = '#0d0d0f';
      const fo = { rays: 14, rayColor: 'rgba(120,30,0,0.35)', edge: B, edgeWidth: 0.02 };
      k.fin(dorsal(k, 0.24, 0.6, 0.09, 'front', 0.02), O, { ...fo, focus: [0.4, 0] });
      k.fin(dorsal(k, 0.56, 0.93, 0.13, 'round', 0.05), O, { ...fo, focus: [0.7, 0] });
      k.fin(anal(k, 0.6, 0.92, 0.13, 'round', 0.05), O, { ...fo, focus: [0.7, 0] });
      k.fin(pelvic(k, 0.33, 0.17), O, { ...fo, rays: 7, focus: [0.33, -0.1] });
      k.fin(caudal(k, 'round', 0.27, 0.16), O, { ...fo, rays: 18, focus: [0.85, 0] });
      k.body(() => {
        k.fill(k.grad(0, 0.22, 0, -0.22, [[0, '#e85a0a'], [0.55, '#f8771a'], [1, '#ff9a3a']]));
        const band = (x, w, bulge) => { k.vband(x, w + 0.034, B, bulge); k.vband(x, w, '#fbfbf6', bulge); };
        band(0.225, 0.062, 0.045); band(0.94, 0.05, -0.02);
        // middle band bulges toward the nose
        k.shape([[0.5, 0.3], [0.5, 0.1], [0.4, 0.0], [0.5, -0.09], [0.5, -0.3], [0.66, -0.3], [0.65, 0.3]], B);
        k.shape([[0.53, 0.3], [0.52, 0.09], [0.435, 0.0], [0.52, -0.08], [0.53, -0.3], [0.63, -0.3], [0.62, 0.3]], '#fbfbf6');
      });
      k.scales({ size: 0.02, color: 'rgba(90,20,0,0.13)' }); k.shade({ top: 0.2, gill: 0 });
      k.eye(0.105, 0.05, 0.03, { iris: '#c2571a' });
    },
  },
  {
    id: 'bluetang', photo: true, name: 'Regal Blue Tang', latin: 'Paracanthurus hepatus', length: 0.24, thick: 0.065,
    // LOOK (owner 2026-11-18: "very odd body shape" / "and blue eye?"): the shared LOOK (gamma 0.8 lift, sat 1.35, fill 0.55) turned its black band and
    // eye mid-blue: render/video median brightness 2.6x where emperor 1.39x and clown 1.22x. This look = 1.34x (tools/shot.mjs + ref/target/bluetang.png).
    look: [0.12, 1.0, 1.3, 0.6],   // 2026-12-28: 1.15, 1.7 pushed real blue (hue 220, 35 photos) to violet 234

    top: [[0, 0.012], [0.04, 0.08], [0.12, 0.17], [0.28, 0.24], [0.5, 0.262], [0.7, 0.22], [0.88, 0.115], [1, 0.048]],
    bot: [[0, -0.012], [0.04, -0.07], [0.12, -0.15], [0.28, -0.22], [0.5, -0.245], [0.7, -0.205], [0.88, -0.105], [1, -0.044]],
    pectoral: { x: 0.3, y: -0.03, len: 0.17, color: 'rgba(255,214,30,0.95)', base: 'rgba(20,40,170,0.95)' },
    // motion/bluetang.md (2026-11-18): EVERY key written from footage / a citation / 0. Tail 0.9/s = reference 17.2-19.7 s tail-area FFT (0.69 + 1.1 Hz, LOW conf.); pectoral 2.2/s = clip bluetang_nesnad 5.4-6.4 s; speed 0.75 BL/s, turn p90 1.5 rad/s, path elevation p90 19 deg = reference 17-19.7 s.
    swim: { spine: 0.24,   // backbone starts 0.24 BL behind the snout: Smithsonian NMNH radiograph RAD122820-001 (Paracanthurus hepatus, CC0), measured 2026-11-19 (motion/bluetang.md)
    pecV: 0.75,   // measured cruise speed the pectoral rate pecF belongs to (motion/bluetang.md: 0.75 BL/s median on screen, reference 17.0-19.7 s); fish.js scales the rate with speed
    mode: 'row', amp: 1.2, ripple: 0, pec: 1, k: 0, env: 0.55, opp: 0, flare: 0, flap: 0, pecDrive: 1, pecAmp: 1, pecIdle: 1, pecF: 2.08, pecAlt: 0, pecFull: true, pause: 0, kick: 0, coast: 0, drag: 0, idleBeat: 0, turnTail: 1, fmul: 0.44, bob: 0, jitter: 0, tailLag: 0, fins: [0.1, 0.1, 0.1], turnMax: 1.5, turnBend: 0, bendMax: 0, pitchRate: 1.5, pitchMax: 0.33, weave: [0, 0], lift: 0, strokePitch: 0, surge: 0, bank: 0, wander: 0, recoil: 0 }, bleed: '#1a3fd0',
    beh: { count: 9, speed: 0.64, depth: [0.6, 3.5], range: 9, school: 3, style: 'cruise' }   /* 2026-11-19 owner: "keep real" speeds: 0.5 -> 0.64 (two runs: 1.02 at 0.5, 1.73 at 0.735; run-to-run +-20 %): travel median ~1.5 BL/s, lower third of Acanthuridae field speeds 1.02-4.32 TL/s (Fulton et al. 2005 Proc R Soc B 272:827 Table 1); rounded pectorals = slower (speed rises with fin AR, same paper) */,
    paint(k) {
      const c = k.ctx, BL = '#1741e0', K = '#080a1c';
      const fo = { rays: 26, focus: [0.5, 0], rayColor: 'rgba(0,0,60,0.3)', edge: K, edgeWidth: 0.02 };
      k.fin(dorsal(k, 0.2, 0.97, 0.07, 'low', 0.02), BL, fo);
      k.fin(anal(k, 0.42, 0.97, 0.065, 'low', 0.02), BL, fo);
      k.fin(pelvic(k, 0.3, 0.12), BL, { rays: 6, focus: [0.3, -0.1], edge: K, edgeWidth: 0.012 });
      const fc = caudal(k, 'trunc', 0.25, 0.19);
      k.fin(fc, K, { rays: 0 });
      c.save(); k.path(fc); c.clip();
      k.shape([[0.9, 0.0], [1.08, 0.07], [1.3, 0.14], [1.3, -0.14], [1.08, -0.07]], '#ffd91f');
      for (let i = 0; i < 14; i++) k.curve([[0.9, 0], [1.3, -0.14 + i * 0.0215]], 0.003, 'rgba(170,110,0,0.35)');
      c.restore();
      k.body(() => {
        k.fill(k.grad(0, 0.26, 0, -0.25, [[0, '#1232c8'], [0.5, '#1d4bf0'], [1, '#2e63ff']]));
        // the black "palette"
        k.shape([[0.3, 0.25], [0.2, 0.12], [0.3, -0.03], [0.5, -0.075], [0.78, -0.03], [1.02, 0.01], [1.02, 0.09], [0.78, 0.25], [0.5, 0.3]], K);
        k.spot(0.47, 0.075, 0.125, '#1d4bf0', 0.05, 0.12);
        k.curve([[0.118, 0.09], [0.2, 0.14], [0.3, 0.16]], 0.03, K);
        k.shape([[0.92, 0.02], [1.02, 0.045], [1.02, -0.05], [0.94, -0.04]], '#ffd91f');
      });
      k.shade({ sheen: 0.24, gillColor: 'rgba(0,0,50,0.35)' });
      k.eye(0.118, 0.088, 0.022, { iris: '#1b1f3a' });
    },
  },
  {
    id: 'powderblue', photo: true, name: 'Powder Blue Tang', latin: 'Acanthurus leucosternon', length: 0.2, thick: 0.065,
    top: [[0, 0.012], [0.04, 0.085], [0.12, 0.18], [0.28, 0.255], [0.5, 0.27], [0.7, 0.225], [0.88, 0.115], [1, 0.045]],
    bot: [[0, -0.012], [0.04, -0.07], [0.12, -0.155], [0.28, -0.23], [0.5, -0.255], [0.7, -0.21], [0.88, -0.105], [1, -0.042]],
    pectoral: { x: 0.3, y: -0.03, len: 0.16, color: 'rgba(255,225,60,0.8)' },
    swim: { spine: 0.314,   // backbone starts here (BL): eye 0.214 + 0.10: Acanthurus coeruleus radiograph RAD122770-001 (Smithsonian NMNH, CC0): skull end 0.34, eye 0.24. 2026-11-19
    mode: 'row', amp: 1.2, k: 0, env: 0.5, ripple: 0, pec: 1, pecF: 1.19, pecAlt: 0 /* 2026-11-23 owner "waves one then the other, is he supposed to?": alternating strokes are a JUVENILE damselfish gait (Pomacentrus pavo < 3 BL/s); adult labriform reef fish swim slowly with synchronous strokes (sicb.org/?p=32019) */, pecFull: true, flare: 0, flap: 0, kick: 0, pause: 0, turnMax: 1.3, turnBend: 0.36, bendMax: 0.82, pitchRate: 0.9, pitchMax: 0.21, fins: [0.15, 0.15, 0.3], fmul: 0.447, idleBeat: 0, turnTail: 1, tailLag: 0, bob: 0, jitter: 0 }, bleed: '#3f9be8',   // motion/powderblue.md: NOT in the reference video; same-genus clips (A. sohal 5338, A. coeruleus) + family (yellow tang) numbers
    beh: { count: 6, speed: 0.58, depth: [0.6, 3.5], range: 9, style: 'cruise' }   /* 2026-11-19 owner: "keep real" speeds: x1.15: 1.3 -> 1.5 BL/s, Acanthuridae field speeds (Fulton et al. 2005 Table 1) */,
    paint(k) {
      const c = k.ctx;
      k.fin(dorsal(k, 0.2, 0.97, 0.075, 'low', 0.02), '#ffdb1c', { rays: 26, focus: [0.5, -0.1], rayColor: 'rgba(180,120,0,0.35)', edge: '#f4fbff', edgeWidth: 0.012 });
      k.fin(anal(k, 0.42, 0.97, 0.07, 'low', 0.02), '#f2f6fa', { rays: 22, focus: [0.5, 0.1], rayColor: 'rgba(60,90,140,0.3)', edge: '#11142a', edgeWidth: 0.008 });
      k.fin(pelvic(k, 0.3, 0.12), '#f2f6fa', { rays: 6, focus: [0.3, -0.1] });
      const fc = caudal(k, 'lunate', 0.24, 0.18);
      k.fin(fc, '#eef5fb', { rays: 18, focus: [0.86, 0], rayColor: 'rgba(60,90,140,0.3)', edge: '#11142a', edgeWidth: 0.02 });
      c.save(); k.path(fc); c.clip(); k.vband(1.2, 0.03, '#11142a', -0.02); c.restore();
      k.body(() => {
        k.fill(k.grad(0, 0.27, 0, -0.25, [[0, '#2f86e0'], [0.5, '#48a6f2'], [1, '#63b9ff']]));
        k.shape([[-0.05, 0.3], [0.2, 0.3], [0.27, 0.1], [0.22, -0.06], [0.1, -0.12], [-0.05, -0.1]], '#0d1024');
        k.shape([[-0.05, -0.04], [0.05, -0.085], [0.22, -0.085], [0.32, -0.16], [0.3, -0.3], [-0.05, -0.3]], '#f6fafc');
        k.shape([[0.9, 0.12], [1.03, 0.07], [1.03, -0.07], [0.9, -0.03]], '#ffdb1c');
        k.spot(0.02, -0.005, 0.02, '#f6fafc', 0.014);
      });
      k.shade({ sheen: 0.24, gill: 0 });
      k.eye(0.125, 0.1, 0.02, { iris: '#3a2a20', ring: '#000' });
    },
  },
  {
    id: 'yellowtang', photo: true, name: 'Yellow Tang', latin: 'Zebrasoma flavescens', length: 0.17, thick: 0.06,
    top: [[0, 0.008], [0.08, 0.035], [0.16, 0.12], [0.3, 0.24], [0.5, 0.28], [0.7, 0.23], [0.88, 0.11], [1, 0.045]],
    bot: [[0, -0.008], [0.08, -0.03], [0.16, -0.11], [0.3, -0.23], [0.5, -0.27], [0.7, -0.22], [0.88, -0.105], [1, -0.042]],
    pectoral: { x: 0.33, y: -0.03, len: 0.15, color: 'rgba(255,230,60,0.85)' },
    // motion/yellowtang.md (2026-11-18): rigid trunk (uShaka clip); tail NOISE TEST failed -> idleBeat 0, tail only in turns; turnMax = reference yellow tang p90; pectoral rate / fmul / pitch BORROWED from the Acanthurid clips + reference blue tang, flagged there
    swim: { spine: 0.296,   // backbone starts here (BL): eye 0.201 + 0.095: Acanthuridae skull end lies 0.09-0.10 BL behind the eye on the X-rays (Paracanthurus 0.24/0.15, Acanthurus coeruleus 0.34/0.24; Smithsonian NMNH, CC0); no Zebrasoma X-ray. 2026-11-19
    pecV: 0.5,   // measured cruise speed the pectoral rate pecF belongs to (motion/yellowtang.md: 0.5 BL/s, CG reference (low confidence)); fish.js scales the rate with speed
    graze: { tilt: [0.58, 1.24], stop: [1.4, 6.0], gap: [2.8, 4.5], bite: 1.48, step: 0.59 },   // GRAZING, motion/yellowtang.md "Research 2026-11-19": head-down 33-71 deg + stops 1.4-6.0 s + gaps 2.8-4.5 s measured on yellowtang_ushaka.webm 7.3-23.3 s (one tank fish: indicative); bite 60/40.57 s (Z. xanthurum, congener, doi 10.1002/ece3.11070 sec 3.3); 7.95 cm between bites / 13.5 cm TL = 0.59 BL (same)
    mode: 'row', amp: 1.1, k: 0, env: 0.5, ripple: 0, pec: 1, pecF: 1.1, pecAlt: 0 /* 2026-11-23 owner "waves one then the other, is he supposed to?": alternating strokes are a JUVENILE damselfish gait (Pomacentrus pavo < 3 BL/s); adult labriform reef fish swim slowly with synchronous strokes (sicb.org/?p=32019) */, pecFull: true, flare: 0, flap: 0, kick: 0, pause: 0, turnTail: 1, turnMax: 1.3, turnBend: 0, bendMax: 0, pitchRate: 1.5, pitchMax: 0.33, fmul: 0.447, idleBeat: 0, tailLag: 0, bob: 0, jitter: 0, fins: [0.1, 0.1, 0.3] }, bleed: '#ffd81c',
    beh: { count: 12, speed: 0.51, depth: [0.4, 3.0], range: 8, school: 4, style: 'cruise' }   /* 2026-11-19 owner: "keep real" speeds: 0.45 -> 0.51 (2.07 BL/s at 0.585) toward 1.8 BL/s between stops: Zebrasoma xanthurum mean velocity while grazing 24.6 cm/s / 13.5 cm TL (doi 10.1002/ece3.11070 sec 3.4) */,
    paint(k) {
      const Y = '#ffdc14', fo = { rays: 24, rayColor: 'rgba(190,130,0,0.4)', edge: '#f2b600', edgeWidth: 0.008 };
      k.fin(dorsal(k, 0.24, 0.97, 0.17, 'front', 0.06), Y, { ...fo, focus: [0.5, -0.2] });
      k.fin(anal(k, 0.4, 0.97, 0.15, 'front', 0.06), Y, { ...fo, focus: [0.5, 0.2] });
      k.fin(pelvic(k, 0.33, 0.13), Y, { rays: 6, focus: [0.33, -0.1], rayColor: 'rgba(190,130,0,0.4)' });
      k.fin(caudal(k, 'trunc', 0.22, 0.15), Y, { ...fo, rays: 18, focus: [0.86, 0] });
      k.body(() => {
        k.fill(k.grad(0, 0.28, 0, -0.27, [[0, '#f5c400'], [0.45, '#ffe01a'], [1, '#fff06a']]));
        k.curve([[0.3, 0.0], [0.6, 0.012], [0.9, 0.0]], 0.006, 'rgba(255,255,220,0.5)');
        k.curve([[0.9, 0.0], [0.99, -0.004]], 0.012, '#fffdf0');
      });
      k.scales({ size: 0.016, color: 'rgba(170,110,0,0.14)' }); k.shade({ top: 0.14, belly: 0.06, gillColor: 'rgba(170,110,0,0.4)' });
      k.eye(0.19, 0.085, 0.023, { iris: '#e0b020', ring: '#2a1c00' });
    },
  },
  {
    id: 'longnose', photo: true, name: 'Longnose Butterflyfish', latin: 'Forcipiger flavissimus', length: 0.17, thick: 0.06,
    top: [[0, 0.01], [0.12, 0.024], [0.2, 0.06], [0.28, 0.2], [0.42, 0.3], [0.6, 0.33], [0.8, 0.25], [0.93, 0.1], [1, 0.048]],
    bot: [[0, -0.01], [0.12, -0.02], [0.2, -0.05], [0.29, -0.17], [0.43, -0.27], [0.6, -0.3], [0.8, -0.22], [0.93, -0.09], [1, -0.045]],
    pectoral: { x: 0.38, y: -0.04, len: 0.14, color: 'rgba(255,235,120,0.6)' },
    finOpacity: { pec: [0.45, 0.55, 0.9, 0.66] },   // MEASURED from the side photo (blue/green channel solve of the clear fin over the yellow flank at 0.45 and 0.65 of its length; edge 0.9 = reading at 0.65 carried out), motion/longnose.md; other fins solid
    swim: { spine: 0.37,   // backbone starts here (BL): Forcipiger flavissimus radiograph (Smithsonian NMNH, CC0): first vertebra 0.37 BL; eye 0.28 = our trace. 2026-11-19
    mode: 'row', amp: 1.0, k: 0, env: 0.5, ripple: 0, pec: 1, pecF: 1.23, pecAlt: 0 /* 2026-11-23 owner "waves one then the other, is he supposed to?": alternating strokes are a JUVENILE damselfish gait (Pomacentrus pavo < 3 BL/s); adult labriform reef fish swim slowly with synchronous strokes (sicb.org/?p=32019) */, pecFull: true, flare: 0, flap: 0, kick: 0, pause: 0, turnTail: 0.4, turnMax: 1.3, turnBend: 0.36, bendMax: 0.82, pitchRate: 0.9, pitchMax: 0.21, fmul: 0.4, idleBeat: 0, tailLag: 0, bob: 0, jitter: 0, pelFold: 1 }, bleed: '#ffd81c',   // motion/longnose.md: NOT in the reference video; Chaetodon clips (rigid body, tail NOISE TEST failed -> idleBeat 0); pec/turn numbers borrowed, flagged there
    beh: { count: 8, speed: 0.36, depth: [0.3, 2.4], range: 6, school: 2, style: 'cruise' },
    paint(k) {
      const c = k.ctx, Y = '#ffd90f';
      const fd = dorsal(k, 0.3, 0.98, 0.1, 'front', 0.05);
      k.fin(fd, Y, { rays: 22, focus: [0.6, -0.3], rayColor: 'rgba(170,110,0,0.5)', edge: '#3aa0ff', edgeWidth: 0.006 });
      const fa = anal(k, 0.48, 0.98, 0.1, 'round', 0.05);
      k.fin(fa, Y, { rays: 18, focus: [0.6, 0.3], rayColor: 'rgba(170,110,0,0.45)', edge: '#3aa0ff', edgeWidth: 0.006 });
      k.spot(0.93, -0.19, 0.03, '#0c0c12');
      k.fin(pelvic(k, 0.37, 0.16), Y, { rays: 6, focus: [0.37, -0.1], rayColor: 'rgba(170,110,0,0.45)' });
      k.fin(caudal(k, 'trunc', 0.2, 0.11), 'rgba(205,215,225,0.85)', { rays: 16, focus: [0.86, 0], rayColor: 'rgba(60,70,90,0.35)' });
      k.body(() => {
        k.fill(k.grad(0, 0.33, 0, -0.3, [[0, '#f3bd00'], [0.5, '#ffdf14'], [1, '#ffee60']]));
        c.save(); c.beginPath(); c.moveTo(-0.1, 0.6); c.lineTo(0.3, 0.6); c.quadraticCurveTo(0.36, 0.1, 0.3, -0.6); c.lineTo(-0.1, -0.6); c.closePath(); c.clip();
        k.fill('#eef1f2');
        k.shape([[-0.1, 0.5], [0.4, 0.5], [0.4, 0.05], [0.25, 0.035], [0.1, 0.012], [-0.1, 0.004]], '#101016');
        c.restore();
      });
      k.scales({ x0: 0.32, size: 0.018, color: 'rgba(170,110,0,0.16)' }); k.shade({ top: 0.16, gill: 0.3, mouthY: 0 });
      k.eye(0.245, 0.068, 0.021, { iris: '#2a2a30', ring: '#000' });
    },
  },
  {
    id: 'copperband', photo: true, name: 'Copperband Butterflyfish', latin: 'Chelmon rostratus', length: 0.17, thick: 0.058, look: [0.25, 1.35, 1.0, 0.6],   /* 2026-12-28: the shared look (sat 1.35, gamma 0.8) turned orange salmon and the pale bars green */
    top: [[0, 0.01], [0.1, 0.03], [0.18, 0.08], [0.27, 0.23], [0.42, 0.32], [0.6, 0.34], [0.8, 0.25], [0.93, 0.1], [1, 0.048]],
    bot: [[0, -0.01], [0.1, -0.022], [0.18, -0.06], [0.28, -0.18], [0.43, -0.28], [0.6, -0.31], [0.8, -0.23], [0.93, -0.09], [1, -0.045]],
    pectoral: { x: 0.36, y: -0.04, len: 0.14, color: 'rgba(255,255,255,0.5)' },
    finOpacity: { pec: [0.5, 0.33, 0.9, 0.33] },   // MEASURED 2026-11-20 from the side photo (owner: fins "seem disattached", the solid pale blade): under the clear fin the flank's yellow-green scale rows keep 66 % of their colour (G-B 19.7 vs 29.8/29.7 just above/below) and 69 % of their row pattern -> opacity 0.33; one reading, carried to the edge
    swim: { spine: 0.285,   // eye 0.188 (our trace) + 0.097 (butterflyfish skull offset +0.09-0.10, Forcipiger X-ray: longnose.md); no Chelmon radiograph
    mode: 'row', amp: 1.0, k: 0, env: 0.5, ripple: 0, pec: 1, pecF: 1.23, pecAlt: 0 /* 2026-11-23 owner "waves one then the other, is he supposed to?": alternating strokes are a JUVENILE damselfish gait (Pomacentrus pavo < 3 BL/s); adult labriform reef fish swim slowly with synchronous strokes (sicb.org/?p=32019) */, pecFull: true, flare: 0, flap: 0, kick: 0, pause: 0, turnTail: 0.4, turnMax: 1.3, turnBend: 0.36, bendMax: 0.82, pitchRate: 0.9, pitchMax: 0.21, fmul: 0.4, idleBeat: 0, tailLag: 0, bob: 0, jitter: 0, pelFold: 1 }, bleed: '#e8e8e0',   // motion/copperband.md: NOT in the reference; borrowed from the family clips measured for the longnose (rigid body, tail NOISE TEST failed), flagged there
    beh: { count: 6, speed: 0.33, depth: [0.3, 2.2], range: 6, school: 2, style: 'cruise' },
    paint(k) {
      const c = k.ctx;
      const bars = () => { for (const [x, w] of [[0.215, 0.03], [0.36, 0.05], [0.58, 0.06], [0.81, 0.06]]) { k.vband(x, w + 0.014, '#3a2410', 0.012); k.vband(x, w, '#f08a1c', 0.012); } };
      const fd = dorsal(k, 0.28, 0.98, 0.11, 'rise', 0.03), fa = anal(k, 0.46, 0.98, 0.1, 'rise', 0.03);
      for (const f of [fd, fa]) { k.fin(f, '#f3f1e6', { rays: 0 }); c.save(); k.path(f); c.clip(); bars(); c.restore(); k.path(f); c.strokeStyle = '#3aa0ff'; c.lineWidth = 0.006; c.stroke(); }
      k.spot(0.76, 0.33, 0.035, '#0b0b12'); c.beginPath(); c.arc(0.76, 0.33, 0.04, 0, 6.283); c.strokeStyle = '#bfe0ff'; c.lineWidth = 0.006; c.stroke();
      k.fin(pelvic(k, 0.36, 0.17), '#f08a1c', { rays: 6, focus: [0.36, -0.1], rayColor: 'rgba(90,40,0,0.4)' });
      k.fin(caudal(k, 'trunc', 0.2, 0.11), 'rgba(220,226,232,0.85)', { rays: 16, focus: [0.86, 0], rayColor: 'rgba(60,70,90,0.35)' });
      k.body(() => {
        k.fill(k.grad(0, 0.34, 0, -0.31, [[0, '#dfe3e0'], [0.5, '#fbfaf2'], [1, '#ffffff']]));
        bars(); k.vband(0.985, 0.03, '#15151c', 0);
        k.curve([[0, 0.012], [0.16, 0.04]], 0.012, '#f08a1c');
      });
      k.scales({ x0: 0.3, size: 0.017, color: 'rgba(60,60,80,0.14)' }); k.shade({ top: 0.14, gill: 0, mouthY: 0 });
      k.eye(0.215, 0.085, 0.02, { iris: '#c9781a' });
    },
  },
  {
    id: 'clowntrigger', photo: true, name: 'Clown Triggerfish', latin: 'Balistoides conspicillum', length: 0.24, thick: 0.1,
    top: [[0, 0.02], [0.05, 0.09], [0.2, 0.2], [0.4, 0.26], [0.6, 0.24], [0.8, 0.15], [0.92, 0.07], [1, 0.05]],
    bot: [[0, -0.02], [0.05, -0.085], [0.2, -0.2], [0.4, -0.27], [0.6, -0.24], [0.8, -0.14], [0.92, -0.07], [1, -0.05]],
    pectoral: { x: 0.36, y: 0.0, len: 0.11, color: 'rgba(240,240,230,0.65)' },
    swim: { spine: 0.41,   // backbone starts here (BL): eye 0.249 + 0.16 (angelfish X-ray offset; no Balistoides radiograph). motion/clowntrigger.md
      // MEDIAN DRIVE (2026-11-23, owner "puppet on a string"): balistiform = soft dorsal + anal carry a rearward wave, in phase, and push
      // the fish up to ~1.5 L/s with the body straight and the tail held (Korsmeyer et al. 2002 J Exp Biol 205:1253, Rhinecanthus).
      // start 0.5 BL = soft fins in the side photo; wave 0.4 BL (~1 wave on the soft fin) and slip 0.7 (speed / wave speed, usual for
      // undulating fins) are ESTIMATES (no Balistoides number found; George & Westneat 2019 report none); cruise 0.93 BL/s -> 3.3 waves/s.
      median: { start: 0.5, wave: 0.4, amp: 0.42, slip: 0.7 },
      mode: 'row', k: 0, env: 0.7, amp: 1.0, ripple: 0.4, opp: 0, pec: 1, pecF: 0.9, pecAmp: 0.35, pecIdle: 0.2, flare: 0, flap: 0, kick: 0, pause: 0, tailLag: 0, idleBeat: 0, bob: 0, jitter: 0,   // 2026-11-20 owner: "wagging its tail vigorously and pumping its fins almost in sync": balistiform cruise = soft dorsal + anal undulate, tail recruited only above ~1.5 L/s (Korsmeyer et al. 2002; ours cruises ~0.9 BL/s) -> idleBeat 1 -> 0 (tail only in turns), amp 1.7 -> 1.0 (chord 12.8 deg), ripple 0 -> 0.4 (code default; Picasso trigger clips show dorsal/anal smearing = moving; rate NOT MEASURED), pecFull off -> balist pecAmp 0.35
     
      fmul: 0.88, turnTail: 0.4, turnMax: 1.0, turnBend: 0, bendMax: 0, pitchRate: 0.9, pitchMax: 0.33, fins: [0.1, 0.1, 0.3] }, bleed: '#101014',   // pecF 0.9 (2026-11-20, owner: "the triggerfish doesn't move its side fins"): pectorals not visible in the reference; triggerfish keep their pectorals beating while they swim with the dorsal and anal fins, so the rate is this code's balistiform family value (fish.js MODES.balist pecF 0.9), NOT MEASURED
    beh: { count: 3, speed: 0.29, depth: [1.3, 3.5], range: 5, style: 'cruise' },
    paint(k) {
      const c = k.ctx, fo = { rays: 26, rayColor: 'rgba(60,60,60,0.3)', edge: '#111', edgeWidth: 0.008 };
      k.fin(dorsal(k, 0.56, 0.95, 0.13, 'front', 0.05), 'rgba(238,232,205,0.92)', { ...fo, focus: [0.7, -0.2] });
      k.fin(anal(k, 0.56, 0.95, 0.13, 'front', 0.05), 'rgba(238,232,205,0.92)', { ...fo, focus: [0.7, 0.2] });
      k.shape([[0.33, 0.24], [0.4, 0.32], [0.47, 0.25]], '#18181c');
      const fc = caudal(k, 'round', 0.22, 0.14);
      k.fin(fc, '#101014', { rays: 0 });
      c.save(); k.path(fc); c.clip(); k.vband(1.12, 0.09, '#f3ead0', 0.015);
      for (let i = 0; i < 12; i++) k.curve([[0.9, 0], [1.3, -0.15 + i * 0.027]], 0.003, 'rgba(0,0,0,0.25)'); c.restore();
      k.body(() => {
        k.fill('#111116');
        // white ovals on the lower half
        const sp = [[0.3, -0.13, 0.05], [0.42, -0.19, 0.055], [0.55, -0.15, 0.058], [0.67, -0.17, 0.05], [0.44, -0.06, 0.05], [0.58, -0.03, 0.045], [0.7, -0.06, 0.045], [0.8, -0.1, 0.038], [0.33, -0.22, 0.03], [0.55, -0.235, 0.03], [0.76, -0.01, 0.03], [0.88, -0.04, 0.026], [0.27, -0.04, 0.03]];
        for (const [x, y, r] of sp) k.spot(x, y, r, '#f7f5ee', r * 0.82, 0.2);
        // yellow reticulated saddle
        c.save(); k.path([[0.38, 0.3], [0.42, 0.14], [0.56, 0.08], [0.72, 0.13], [0.78, 0.3]]); c.clip();
        k.fill('#e8c62a'); for (let i = 0; i < 110; i++) k.spot(0.38 + k.rng() * 0.4, 0.06 + k.rng() * 0.22, 0.008 + k.rng() * 0.006, '#15150f'); c.restore();
        // snout: white band, yellow lips
        k.curve([[0.12, 0.2], [0.15, 0.06], [0.13, -0.1]], 0.03, '#f4f0e2');
        k.spot(0.015, 0.0, 0.05, '#f2a51a', 0.06); k.spot(0.0, 0.0, 0.03, '#ffd63a', 0.036);
        k.curve([[0.07, 0.085], [0.075, 0], [0.065, -0.08]], 0.007, '#ffd63a');
        k.vband(0.96, 0.045, '#e8c62a', 0);
      });
      k.shade({ top: 0.1, sheen: 0.18, gill: 0.3, gillColor: 'rgba(120,120,120,0.3)' });
      k.eye(0.3, 0.135, 0.02, { iris: '#2a2622', ring: '#000' });
    },
  },
  {
    id: 'lionfish', photo: true, look: [0.5, 1.08, 0.86, 0.6] /* the picture is already high-key; 1.35 turned the tan fans olive */, finGlass: true /* clear fin film: tools/glass_fins.py */ /* 2026-11-20 rebuild: Gemini body without fans + separate fan part (motion/lionfish.md) */, name: 'Red Lionfish', latin: 'Pterois volitans', length: 0.3, thick: 0.13 /* half width, head-on photo v198: face 245 px vs body depth 350 px (no usable top view) */,
    top: [[0, 0.02], [0.05, 0.08], [0.15, 0.15], [0.3, 0.19], [0.5, 0.19], [0.7, 0.15], [0.88, 0.085], [1, 0.05]],
    bot: [[0, -0.02], [0.05, -0.07], [0.15, -0.14], [0.3, -0.18], [0.5, -0.17], [0.7, -0.13], [0.88, -0.075], [1, -0.045]],
    pectoral: { x: 0.3, y: -0.06, len: 0.5, spread: 1.25, color: 'rgba(244,232,214,0.92)', bands: 'rgba(140,40,20,0.9)', rayColor: 'rgba(120,40,20,0.75)' },
    swim: { mode: 'row', amp: 0.65, k: 0, env: 0.6, ripple: 0.25, pec: 0, pecF: 0.6, pecAlt: 0, pecFull: false, flare: 0, flap: 0, idleBeat: 1, fmul: 0.318, kick: 0, pause: 0, tailLag: 1.0, bob: 0, jitter: 0, lion: true /* fish.js lionStroke: fans fold / open, tail in bouts, hangs still (2026-12-22) */, yawGain: 0.9, yawEase: 1.8, turnMax: 1.0, turnBend: 0.6, bendMax: 0.6, pitchRate: 0.5, pitchMax: 0.24, pitchCalm: 1.5, pitchPush: 0 /* 2026-11-24 owner: 'tilts up and down and bobs for no reason': a hovering lionfish keeps its body level; rock / fish pushes lift it level (f.lift), they no longer tip its nose */, fins: [0.3, 0.4, 0.8], flow: [0.8, 0.6, 0.05, 0.17], fan: [0.1, 0, 0.17] }, bleed: '#a8442a',   // motion/lionfish.md 'FLOW': tail sculls 0.58 Hz (Gijon), fans stroke + sweep back in turns (1353), rays bend; sources per number there
    // finOpacity REMOVED 2026-11-24 (owner phone photo: 'ghost fish outlines with no body'): its blended pass drew only the soft rim pixels
    // (alpha < 0.9) and relied on the solid pass for the body; on his iPhone the far lionfish showed the rims alone. Opacity 1 was never
    // a measurement, so the lionfish now draws in ONE pass (alpha test + alpha-to-coverage) like 9 other species: rims and body together or not at all.
    // finOpacity: { pec: [0, 1, 1, 1] },   // NOT a measured see-through: opacity 1; switches on the blended pass so the feathered ray/spine rims (tools/fin_feather.py) draw soft
    beh: { count: 4, speed: 0.08, depth: [0.3, 1.6], range: 3, style: 'hover' },
    paint(k) {
      const c = k.ctx, R = '#96301c', W = '#f6ecdc';
      const stripes = () => { for (let i = 0; i < 26; i++) { const x = 0.02 + i * 0.042; k.vband(x, i % 2 ? 0.02 : 0.009, R, 0.012); } };
      // dorsal spines, each with its own little flag
      for (let i = 0; i < 12; i++) {
        const x = 0.2 + i * 0.045, y = k.top(x) - 0.02, h = 0.34 - Math.abs(i - 5) * 0.022, lean = 0.05 + i * 0.012;
        k.shape([[x - 0.006, y], [x + lean, y + h], [x + lean + 0.03, y + h * 0.55], [x + 0.022, y]], W, true);
        c.save(); k.path([[x - 0.006, y], [x + lean, y + h], [x + lean + 0.03, y + h * 0.55], [x + 0.022, y]], true); c.clip();
        for (let j = 0; j < 7; j++) k.curve([[x - 0.05, y + 0.05 + j * 0.05], [x + 0.2, y + 0.07 + j * 0.05]], 0.016, R);
        c.restore();
      }
      const soft = { rays: 14, rayColor: 'rgba(120,40,20,0.6)', rayWidth: 0.005 };
      const dots = (f) => { c.save(); k.path(f); c.clip(); for (let i = 0; i < 80; i++) k.spot(0.6 + k.rng() * 0.75, -0.4 + k.rng() * 0.8, 0.007, '#3a1810'); c.restore(); };
      const f2 = dorsal(k, 0.74, 0.96, 0.2, 'round', 0.08), f3 = anal(k, 0.68, 0.94, 0.2, 'round', 0.08), f4 = caudal(k, 'round', 0.3, 0.15);
      k.fin(f2, 'rgba(246,236,220,0.88)', { ...soft, focus: [0.8, 0] }); dots(f2);
      k.fin(f3, 'rgba(246,236,220,0.88)', { ...soft, focus: [0.75, 0] }); dots(f3);
      k.fin(f4, 'rgba(246,236,220,0.88)', { ...soft, rays: 16, focus: [0.86, 0] }); dots(f4);
      const pv = [[0.3, -0.15], [0.3, -0.46], [0.42, -0.5], [0.5, -0.3], [0.42, -0.14]];
      k.fin(pv, W, { rays: 8, focus: [0.36, -0.1], rayColor: 'rgba(120,40,20,0.7)', rayWidth: 0.006 });
      c.save(); k.path(pv); c.clip(); for (let j = 0; j < 7; j++) k.curve([[0.25, -0.2 - j * 0.05], [0.55, -0.2 - j * 0.05]], 0.016, R); c.restore();
      k.body(() => { k.fill(W); stripes(); k.curve([[0.04, 0.1], [0.12, 0.06], [0.2, -0.12]], 0.022, R); });
      // brow tentacles and chin barbels
      k.curve([[0.11, 0.13], [0.1, 0.2], [0.07, 0.25]], 0.012, R); k.curve([[0.03, -0.05], [0.02, -0.1]], 0.01, W); k.curve([[0.07, -0.08], [0.07, -0.13]], 0.01, W);
      k.shade({ top: 0.16, gill: 0.26 });
      k.eye(0.13, 0.085, 0.022, { iris: '#b03a24' });
    },
  },
  {
    id: 'humbug', photo: true, name: 'Humbug Damselfish', latin: 'Dascyllus aruanus', length: 0.075, thick: 0.1,
    top: [[0, 0.015], [0.03, 0.08], [0.1, 0.18], [0.25, 0.26], [0.45, 0.28], [0.65, 0.23], [0.85, 0.12], [1, 0.07]],
    bot: [[0, -0.015], [0.03, -0.07], [0.1, -0.16], [0.25, -0.23], [0.45, -0.25], [0.65, -0.2], [0.85, -0.11], [1, -0.065]],
    pectoral: { x: 0.32, y: -0.04, len: 0.2, color: 'rgba(255,255,255,0.45)' },
    swim: { mode: 'row', amp: 0.6, k: 0, env: 0.5, ripple: 0.4, pec: 1.4, fmul: 0.4, pecF: 0.81, pecAlt: 0 /* 2026-11-23 owner "waves one then the other, is he supposed to?": alternating strokes are a JUVENILE damselfish gait (Pomacentrus pavo < 3 BL/s); adult labriform reef fish swim slowly with synchronous strokes (sicb.org/?p=32019) */, pecFull: true, flare: 0, flap: 0, idleBeat: 0, kick: 0, pause: 0, tailLag: 0, bob: 0, jitter: 0, turnMax: 0.43, turnBend: 0.33, bendMax: 0.8, pitchRate: 0.5, pitchMax: 0.83, fins: [0.12, 0.12, 0.3] }, bleed: '#d8dce0',
    beh: { count: 18, speed: 0.07, depth: [0.3, 1.8], range: 3, school: 4, style: 'hover' },
    paint(k) {
      const c = k.ctx, K = '#0c0c10';
      const bars = () => { k.shape([[-0.1, 0.5], [0.2, 0.5], [0.17, 0.1], [0.06, -0.1], [-0.1, -0.12]], K); k.shape([[0.3, 0.6], [0.52, 0.6], [0.5, -0.6], [0.3, -0.6]], K); k.shape([[0.66, 0.6], [0.92, 0.6], [0.84, -0.6], [0.68, -0.6]], K); };
      const fd = dorsal(k, 0.24, 0.9, 0.13, 'front', 0.03);
      k.fin(fd, K, { rays: 16, focus: [0.5, 0], rayColor: 'rgba(120,120,140,0.3)' });
      const fa = anal(k, 0.55, 0.9, 0.14, 'round', 0.04);
      k.fin(fa, K, { rays: 10, focus: [0.6, 0], rayColor: 'rgba(120,120,140,0.3)' });
      k.fin(pelvic(k, 0.3, 0.22), K, { rays: 6, focus: [0.3, -0.1] });
      k.fin(caudal(k, 'fork', 0.26, 0.17), 'rgba(238,242,246,0.85)', { rays: 16, focus: [0.86, 0], rayColor: 'rgba(60,70,90,0.35)' });
      k.body(() => { k.fill(k.grad(0, 0.28, 0, -0.25, [[0, '#dfe5ea'], [1, '#ffffff']])); bars(); k.spot(0.035, 0.03, 0.03, '#f4f6f8'); });
      k.scales({ size: 0.024, color: 'rgba(80,80,100,0.16)' }); k.shade({ top: 0.12, gill: 0 });
      k.eye(0.12, 0.075, 0.03, { iris: '#2a2a30', ring: '#000' });
    },
  },
  {
    id: 'gramma', photo: true, name: 'Royal Gramma', latin: 'Gramma loreto', length: 0.08 /* 2026-11-23: was 0.088, over the species' maximum 8 cm TL (FishBase) */, thick: 0.1,
    top: [[0, 0.015], [0.04, 0.07], [0.12, 0.125], [0.3, 0.155], [0.55, 0.15], [0.8, 0.11], [1, 0.07]],
    bot: [[0, -0.015], [0.04, -0.06], [0.12, -0.115], [0.3, -0.145], [0.55, -0.14], [0.8, -0.1], [1, -0.065]],
    pectoral: { x: 0.3, y: -0.04, len: 0.17, color: 'rgba(230,120,255,0.6)' },
    swim: { mode: 'row', amp: 0.6, k: 0, env: 0.5, ripple: 0.4, pec: 1.4, fmul: 0.4, pecF: 0.88, pecAlt: 0 /* 2026-11-23 owner "waves one then the other, is he supposed to?": alternating strokes are a JUVENILE damselfish gait (Pomacentrus pavo < 3 BL/s); adult labriform reef fish swim slowly with synchronous strokes (sicb.org/?p=32019) */, pecFull: true, flare: 0, flap: 0, idleBeat: 0, kick: 0, pause: 0, tailLag: 0, bob: 0, jitter: 0, turnMax: 0.95, turnBend: 0.33, bendMax: 0.8, pitchRate: 0.5, pitchMax: 0.5, fins: [0.12, 0.12, 0.3] }, bleed: '#b030c8',
    beh: { count: 12, speed: 0.12, depth: [0.2, 1.4], range: 1.8, style: 'hover' },
    paint(k) {
      const c = k.ctx;
      const g = () => k.grad(0, 0, 1.25, 0, [[0, '#a318d8'], [0.36, '#d024b8'], [0.5, '#f08a30'], [0.6, '#ffd21a'], [1, '#ffe14a']]);
      const fo = { rays: 22, rayColor: 'rgba(60,0,60,0.25)' };
      k.fin(dorsal(k, 0.22, 0.95, 0.1, 'low', 0.03), g(), { ...fo, focus: [0.5, -0.2] }); k.spot(0.27, 0.2, 0.02, '#14081c');
      k.fin(anal(k, 0.5, 0.93, 0.09, 'round', 0.03), g(), { ...fo, rays: 12, focus: [0.6, 0.2] });
      k.fin(pelvic(k, 0.28, 0.24), '#b420d8', { rays: 5, focus: [0.28, -0.1] });
      k.fin(caudal(k, 'fork', 0.26, 0.14), '#ffdc30', { rays: 16, focus: [0.86, 0], rayColor: 'rgba(170,110,0,0.4)' });
      k.body(() => {
        k.fill(g());
        for (let i = 0; i < 70; i++) k.spot(0.4 + k.rng() * 0.2, -0.14 + k.rng() * 0.28, 0.008, k.rng() < 0.5 ? '#ffd21a' : '#c820c0');
        k.curve([[0.0, 0.0], [0.1, 0.045], [0.24, 0.1]], 0.012, '#18081c');
      });
      k.scales({ size: 0.02, color: 'rgba(60,0,40,0.14)' }); k.shade({ top: 0.14, sheen: 0.26, gill: 0.22 });
      k.eye(0.1, 0.045, 0.027, { iris: '#d8c8f0', ring: '#18081c' });
    },
  },
  {
    id: 'bluedamsel', photo: true, name: 'Blue Damselfish', latin: 'Chrysiptera cyanea', length: 0.083, thick: 0.1,
    top: [[0, 0.015], [0.04, 0.075], [0.12, 0.14], [0.3, 0.185], [0.55, 0.175], [0.8, 0.11], [1, 0.062]],
    bot: [[0, -0.015], [0.04, -0.065], [0.12, -0.125], [0.3, -0.17], [0.55, -0.16], [0.8, -0.1], [1, -0.058]],
    pectoral: { x: 0.3, y: -0.03, len: 0.18, color: 'rgba(120,190,255,0.45)' },
    swim: { mode: 'row', amp: 0.6, k: 0, env: 0.5, ripple: 0.4, pec: 1.4, fmul: 0.4, pecF: 0.86, pecAlt: 0 /* 2026-11-23 owner "waves one then the other, is he supposed to?": alternating strokes are a JUVENILE damselfish gait (Pomacentrus pavo < 3 BL/s); adult labriform reef fish swim slowly with synchronous strokes (sicb.org/?p=32019) */, pecFull: true, flare: 0, flap: 0, idleBeat: 0, kick: 0, pause: 0, tailLag: 0, bob: 0, jitter: 0, turnMax: 0.84, turnBend: 0.33, bendMax: 0.8, pitchRate: 0.5, pitchMax: 0.52, fins: [0.12, 0.12, 0.3] }, bleed: '#1438e0',
    beh: { count: 10, speed: 0.23, depth: [0.4, 2.6], range: 6, school: 4, style: 'cruise' },
    paint(k) {
      const B = '#1038f0', fo = { rays: 16, rayColor: 'rgba(0,0,80,0.3)', edge: '#070c40', edgeWidth: 0.01 };
      k.fin(dorsal(k, 0.24, 0.92, 0.09, 'low', 0.03), B, { ...fo, focus: [0.5, -0.2] });
      k.fin(anal(k, 0.55, 0.92, 0.1, 'round', 0.03), B, { ...fo, rays: 10, focus: [0.6, 0.2] });
      k.fin(pelvic(k, 0.3, 0.16), B, { rays: 5, focus: [0.3, -0.1] });
      k.fin(caudal(k, 'fork', 0.27, 0.16), '#1a48ff', { ...fo, focus: [0.86, 0] });
      k.body(() => {
        k.fill(k.grad(0, 0.19, 0, -0.17, [[0, '#0a22c8'], [0.5, '#1846ff'], [1, '#3a78ff']]));
        k.curve([[0.0, 0.01], [0.1, 0.055], [0.2, 0.09]], 0.012, '#050830');
        for (let i = 0; i < 60; i++) k.spot(0.2 + k.rng() * 0.75, -0.15 + k.rng() * 0.3, 0.005, 'rgba(120,200,255,0.5)');
      });
      k.scales({ size: 0.022, color: 'rgba(0,0,70,0.2)', light: 'rgba(140,200,255,0.16)' }); k.shade({ top: 0.16, sheen: 0.3, gill: 0.22 });
      k.eye(0.105, 0.055, 0.028, { iris: '#101830', ring: '#000' });
    },
  },
  {
    id: 'flame', name: 'Flame Angelfish', latin: 'Centropyge loricula', length: 0.1, thick: 0.09,
    top: [[0, 0.012], [0.04, 0.08], [0.12, 0.16], [0.28, 0.22], [0.5, 0.235], [0.7, 0.2], [0.88, 0.12], [1, 0.062]],
    bot: [[0, -0.012], [0.04, -0.07], [0.12, -0.15], [0.28, -0.21], [0.5, -0.225], [0.7, -0.19], [0.88, -0.11], [1, -0.058]],
    pectoral: { x: 0.3, y: -0.04, len: 0.17, color: 'rgba(255,150,40,0.7)' },
    swim: { mode: 'row', amp: 0.8, ripple: 0.5, pec: 1.3 }, bleed: '#e83a10',
    beh: { count: 8, speed: 0.26, depth: [0.2, 1.8], range: 3, style: 'dart' },
    paint(k) {
      const c = k.ctx, R = '#f03410';
      const tips = (f) => { c.save(); k.path(f); c.clip(); for (let i = 0; i < 5; i++) { k.vband(0.8 + i * 0.045, 0.02, '#0c0a1e', 0); k.vband(0.822 + i * 0.045, 0.012, '#4a50ff', 0); } c.restore(); };
      const fd = dorsal(k, 0.22, 0.98, 0.1, 'rise', 0.05), fa = anal(k, 0.48, 0.98, 0.1, 'rise', 0.05);
      k.fin(fd, R, { rays: 20, focus: [0.5, -0.2], rayColor: 'rgba(120,0,0,0.3)' }); tips(fd);
      k.fin(fa, R, { rays: 14, focus: [0.6, 0.2], rayColor: 'rgba(120,0,0,0.3)' }); tips(fa);
      k.fin(pelvic(k, 0.3, 0.17), '#f5601a', { rays: 5, focus: [0.3, -0.1] });
      k.fin(caudal(k, 'round', 0.24, 0.14), '#ff8a22', { rays: 16, focus: [0.86, 0], rayColor: 'rgba(160,40,0,0.35)' });
      k.body(() => {
        k.fill(k.radial(0.5, 0, 0.6, [[0, '#ff7a1a'], [0.45, '#f5421a'], [1, '#e02410']]));
        for (const [x, h] of [[0.36, 0.2], [0.48, 0.3], [0.59, 0.3], [0.69, 0.26], [0.78, 0.18]]) { c.beginPath(); c.ellipse(x, 0.02, 0.016, h * 0.55, 0, 0, 6.283); c.fillStyle = '#0c0a10'; c.fill(); }
        k.spot(0.3, 0.1, 0.03, '#0c0a10', 0.036);
      });
      k.scales({ size: 0.02, color: 'rgba(100,0,0,0.16)' }); k.shade({ top: 0.14, gill: 0.22 });
      k.eye(0.115, 0.07, 0.027, { iris: '#e87020' });
    },
  },
  // 2026-12-22, NEW: motion/newfish.md (sizes, sources, what is measured and what is not). Behaviour: src/newfish.js
  {
    id: 'firefish', photo: true, name: 'Firefish', latin: 'Nemateleotris magnifica', length: 0.075, thick: 0.09,
    top: [[0, 0.015], [0.04, 0.06], [0.12, 0.095], [0.3, 0.105], [0.6, 0.095], [0.85, 0.075], [1, 0.055]],
    bot: [[0, -0.015], [0.04, -0.055], [0.12, -0.085], [0.3, -0.095], [0.6, -0.085], [0.85, -0.068], [1, -0.05]],
    pectoral: { x: 0.25, y: -0.03, len: 0.15, color: 'rgba(255,255,255,0.4)' },
    swim: { mode: 'row', amp: 0.55, k: 4.5, env: 0.35, ripple: 0.35, pec: 1, pecF: 1.0, pecAmp: 0.5, pecIdle: 0.4, fmul: 0.8, flare: 0.1, flap: 0, idleBeat: 0.35, kick: 0, pause: 0, tailLag: 0, bob: 0, jitter: 0, turnMax: 3, turnBend: 0.25, bendMax: 0.7, pitchRate: 1.4, pitchMax: 0.6, spike: [0.452, 1.2, 0.238, 0.114], fins: [0.12, 0.12, 0.3] }, finOpacity: { pec: [0.4, 0.3, 0.9, 0.2] } /* read off the Gemini plate: contrast fin/body 0.14 at mid fin; membrane value raised a little so the rays stay visible */, bleed: '#f08a50',
    beh: { count: 2, speed: 0.1, depth: [0.15, 0.6], range: 1, style: 'dartfish' }, paint() {},
  },
  {
    id: 'cleaner', photo: true, name: 'Bluestreak Cleaner Wrasse', latin: 'Labroides dimidiatus', length: 0.085, thick: 0.08,
    top: [[0, 0.01], [0.1, 0.06], [0.3, 0.11], [0.6, 0.11], [0.85, 0.085], [1, 0.07]],
    bot: [[0, -0.01], [0.1, -0.055], [0.3, -0.125], [0.6, -0.14], [0.85, -0.1], [1, -0.075]],
    pectoral: { x: 0.345, y: -0.075, len: 0.15, color: 'rgba(230,240,255,0.35)' },
    swim: { mode: 'row', amp: 0.7, k: 4.2, env: 0.4, ripple: 0.25, pec: 1.3, pecF: 1.5, pecAmp: 1, pecIdle: 0.35, fmul: 0.7, flare: 0, flap: 0.3, idleBeat: 0.12, kick: 0.4, coast: 1, pause: 0.3, tailLag: 0, bob: 0, jitter: 0, turnMax: 5, turnBend: 0.2, bendMax: 0.9, pitchRate: 5, pitchMax: 0.9, fins: [0.12, 0.12, 0.3] }, finOpacity: { pec: [0.4, 0.3, 0.9, 0.22] } /* read off the Gemini plate: 0.18-0.21; membrane value raised a little so the rays stay visible */, bleed: '#2a9ae8',
    beh: { count: 2, speed: 0.12, depth: [0.2, 1.4], range: 1, style: 'cleaner' }, paint() {},
  },
  {
    id: 'goldief', photo: true, sideFirst: [0.36, 0.56], look: [0.5, 1.02, 0.97, 0.6], name: 'Sea Goldie (female)', latin: 'Pseudanthias squamipinnis', length: 0.068, thick: 0.1,
    top: [[0, 0.015], [0.04, 0.08], [0.12, 0.15], [0.3, 0.2], [0.55, 0.18], [0.8, 0.11], [1, 0.065]],
    bot: [[0, -0.015], [0.04, -0.07], [0.12, -0.14], [0.3, -0.18], [0.55, -0.17], [0.8, -0.1], [1, -0.065]],
    pectoral: { x: 0.33, y: -0.05, len: 0.2, color: 'rgba(255,220,90,0.4)' },
    swim: { mode: 'row', amp: 0.75, k: 4.4, env: 0.4, ripple: 0.3, pec: 1, pecF: 1.1, pecAmp: 0.8, pecIdle: 0.4, fmul: 1.1, flare: 0, flap: 0, idleBeat: 0.55, kick: 0.6, coast: 0.3, pause: 0.4, pecDrive: 0.6, drag: 1.2, tailLag: 0, bob: 0, jitter: 0, turnMax: 3.5, turnBend: 0.25, bendMax: 0.7, pitchRate: 2, pitchMax: 0.6, pitchCalm: 0.25, fins: [0.12, 0.12, 0.35] }, finOpacity: { pec: [0.4, 0.42, 0.9, 0.28] } /* read off the Gemini plate: 0.13-0.31; membrane value raised a little so the rays stay visible */, bleed: '#f08a20',
    beh: { count: 10, speed: 0.13, depth: [0.4, 2], range: 2, style: 'harem' }, paint() {},
  },
  {
    id: 'goldiem', photo: true, name: 'Sea Goldie (male)', latin: 'Pseudanthias squamipinnis', length: 0.105, thick: 0.1,
    top: [[0, 0.015], [0.04, 0.08], [0.12, 0.15], [0.3, 0.2], [0.55, 0.18], [0.8, 0.11], [1, 0.065]],
    bot: [[0, -0.015], [0.04, -0.07], [0.12, -0.14], [0.3, -0.18], [0.55, -0.17], [0.8, -0.1], [1, -0.065]],
    pectoral: { x: 0.33, y: -0.05, len: 0.2, color: 'rgba(230,90,170,0.4)' },
    swim: { mode: 'row', amp: 0.75, k: 4.4, env: 0.4, ripple: 0.3, pec: 1, pecF: 1.1, pecAmp: 0.8, pecIdle: 0.4, fmul: 1.1, flare: 0, flap: 0, idleBeat: 0.55, kick: 0.6, coast: 0.3, pause: 0.4, pecDrive: 0.6, drag: 1.2, tailLag: 0, bob: 0, jitter: 0, turnMax: 3, turnBend: 0.25, bendMax: 0.7, pitchRate: 2, pitchMax: 0.6, pitchCalm: 0.25, fins: [0.12, 0.12, 0.35] }, finOpacity: { pec: [0.4, 0.42, 0.9, 0.3] } /* read off the Gemini plate: 0.21-0.29; membrane value raised a little so the rays stay visible */, bleed: '#c83a5a',
    beh: { count: 2, speed: 0.17, depth: [0.4, 2], range: 2, style: 'harem' }, paint() {},
  },
  // ---- BIG FISH 2026-12-22 (owner: "need more bigger type fish like the triggerfish and anglefish ... research real movement"); sources, measured numbers and gaps: motion/<id>.md
  {
    id: 'queentrigger', photo: true, look: [0.5, 1.02, 0.97, 0.6] /* 2026-12-22 'this coloring good?': his photo is already vivid; the common 1.35 / 0.8 made him pale turquoise */, name: 'Queen Triggerfish', latin: 'Balistes vetula', length: 0.36, thick: 0.1,   // snout to tail base; with the tail filaments 0.54 m (FishBase max 0.60)
    top: [[0, 0.02], [0.05, 0.08], [0.2, 0.2], [0.4, 0.28], [0.6, 0.27], [0.8, 0.17], [0.92, 0.09], [1, 0.06]],
    bot: [[0, -0.02], [0.05, -0.08], [0.2, -0.2], [0.4, -0.28], [0.6, -0.26], [0.8, -0.16], [0.92, -0.09], [1, -0.06]],
    pectoral: { x: 0.3, y: -0.05, len: 0.15, color: 'rgba(80,120,160,0.6)' },
    // Movement MEASURED on a wild triggerfish of the same family (Balistapus undulatus, motion/clips/trigger_undulatus_9068.webm 13.6-17.45 s, 60 fps): side fins 1.38 strokes/s, edge-on <-> fully open;
    // soft dorsal wave runs back, 0.56 BL long, 0.72-0.85 waves/s at a hover; body rigid, tail held shut except in turns. wave / slip: 0.25 BL/s / (0.56 x 0.55) = 0.81 waves/s at the slowest pace.
    swim: { spine: 0.43, median: { start: 0.6, wave: 0.56, amp: 0.42, slip: 0.55 }, mode: 'row', k: 0, env: 0.7, amp: 1.0, ripple: 0.4, opp: 0, pec: 1, pecF: 0.83, pecAlt: 0, pecFull: true, pecAmp: 1, pecIdle: 0.2, pecDrive: 1, flare: 0, flap: 0, kick: 0, coast: 0, drag: 0.5, pause: 0, tailLag: 0, idleBeat: 0, bob: 0, jitter: 0,
      fmul: 0.88, turnTail: 0.4, turnMax: 0.9, turnSlow: 0, turnBend: 0, bendMax: 0, pitchRate: 0.7, pitchMax: 0.3, fins: [0.1, 0.1, 0.3] }, bleed: '#24506a',
    beh: { count: 2, speed: 0.27, depth: [0.8, 3.2], range: 6, style: 'cruise' }, paint() {},
  },
  {
    id: 'queenangel', photo: true, name: 'Queen Angelfish', latin: 'Holacanthus ciliaris', length: 0.33, thick: 0.08,   // with the tail 0.44 m (FishBase max 0.45)
    top: [[0, 0.02], [0.05, 0.08], [0.2, 0.2], [0.4, 0.28], [0.6, 0.27], [0.8, 0.17], [0.92, 0.09], [1, 0.06]],
    bot: [[0, -0.02], [0.05, -0.08], [0.2, -0.2], [0.4, -0.28], [0.6, -0.26], [0.8, -0.16], [0.92, -0.09], [1, -0.06]],
    pectoral: { x: 0.3, y: -0.05, len: 0.15, color: 'rgba(80,120,160,0.6)' },
    // No clip of this species exists on Commons: rates = angelfish family MEASURED (Pomacanthus maculosus side fins 1.36/s, emperor 1.6/s; tail 1.76/s and body bend: motion/french.md, motion/emperor.md)
    swim: { spine: 0.278, mode: 'row', amp: 0.8, k: 0, opp: 0, ripple: 0.7, pec: 1, pecDrive: 1, pecAmp: 1, pecIdle: 0.1, fmul: 1.05, pecF: 0.695, turnBend: 0.36, bendMax: 0.82, pitchRate: 0.57, pitchMax: 0.4, pecAlt: 0, pecFull: true, flare: 0, flap: 0, idleBeat: 1, turnTail: 0.4, tailLag: 0, env: 0.6, fins: [0.12, 0.12, 0.7],
      pause: 0, kick: 0, coast: 0, drag: 0.5, bob: 0, jitter: 0, turnMax: 0.9, turnSlow: 0 }, bleed: '#1f4f8a',
    beh: { count: 2, speed: 0.29, depth: [0.4, 2.8], range: 7, style: 'cruise' }, paint() {},
  },
  {
    id: 'blueface', photo: true, name: 'Blueface Angelfish', latin: 'Pomacanthus xanthometopon', length: 0.31, thick: 0.08,   // with the tail 0.375 m (FishBase max 0.38)
    top: [[0, 0.02], [0.05, 0.08], [0.2, 0.2], [0.4, 0.28], [0.6, 0.27], [0.8, 0.17], [0.92, 0.09], [1, 0.06]],
    bot: [[0, -0.02], [0.05, -0.08], [0.2, -0.2], [0.4, -0.28], [0.6, -0.26], [0.8, -0.16], [0.92, -0.09], [1, -0.06]],
    pectoral: { x: 0.3, y: -0.05, len: 0.15, color: 'rgba(80,120,160,0.6)' },
    // Same genus as the measured fish (Pomacanthus maculosus side fins 1.36/s full range; tail, bend and turns from the reference's french angelfish: motion/french.md)
    swim: { spine: 0.304, mode: 'row', amp: 0.8, k: 0, opp: 0, ripple: 0.7, pec: 1, pecDrive: 1, pecAmp: 1, pecIdle: 0.1, fmul: 1.02, pecF: 0.655, turnBend: 0.36, bendMax: 0.82, pitchRate: 0.57, pitchMax: 0.4, pecAlt: 0, pecFull: true, flare: 0, flap: 0, idleBeat: 1, turnTail: 0.4, tailLag: 0, env: 0.6, fins: [0.12, 0.12, 0.7],
      pause: 0, kick: 0, coast: 0, drag: 0.5, bob: 0, jitter: 0, turnMax: 1.0, turnSlow: 0 }, bleed: '#3d5a78',
    beh: { count: 2, speed: 0.28, depth: [0.5, 3.0], range: 7, style: 'cruise' }, paint() {},
  },
];
for (const sp of SPECIES) if (MOUTHS[sp.id] && MOUTH) sp.mouth = MOUTHS[sp.id];   // moving mouths (src/mouth.js)
for (const sp of SPECIES) if (PAINTED[sp.id]) sp.eyes = PAINTED[sp.id];   // moving eyes (src/eyes.js)
