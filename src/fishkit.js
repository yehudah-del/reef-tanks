// Fish kit: turns a species description (side profile, fins, a paint routine)
// into a painted skin and a 3D mesh.
//
// Fish space: x runs 0 (nose) -> 1 (tail base), the tail fin reaches ~1.3.
// y is up, in body lengths. The skin canvas shows the fish from its left side.
import * as THREE from 'three';
import { surface, addMouth } from './mouth.js';

export const CW = 1024, CH = 1024;
const FX0 = -0.05, FW = 1.4;
const S = CW / FW;                // pixels per body length
const FISH_ROWS = 768;            // rows used by the side view
const MID = FISH_ROWS / 2;        // canvas row of y = 0
const FH = FISH_ROWS / S;         // side view height in body lengths (1.05)

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h; }

// Smooth y(x) through control points (cubic Hermite, finite-difference tangents).
export function makeProfile(pts) {
  const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const m = ys.map((y, i) => i === 0 ? (ys[1] - ys[0]) / (xs[1] - xs[0])
    : i === n - 1 ? (ys[n - 1] - ys[n - 2]) / (xs[n - 1] - xs[n - 2])
      : (ys[i + 1] - ys[i - 1]) / (xs[i + 1] - xs[i - 1]));
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i]
      + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

function makeKit(ctx, spec, top, bot) {
  const rng = mulberry32(hashStr(spec.id));
  let hmax = 0, ymax = -1, ymin = 1;
  for (let i = 0; i <= 40; i++) { const x = i / 40; ymax = Math.max(ymax, top(x)); ymin = Math.min(ymin, bot(x)); }
  hmax = (ymax - ymin) / 2;
  const k = {
    ctx, top, bot, rng, ymax, ymin, hmax,
    bodyPath() {
      const n = 72; ctx.beginPath();
      for (let i = 0; i <= n; i++) { const x = Math.pow(i / n, 1.5); i ? ctx.lineTo(x, top(x)) : ctx.moveTo(x, top(x)); }
      for (let i = n; i >= 0; i--) { const x = Math.pow(i / n, 1.5); ctx.lineTo(x, bot(x)); }
      ctx.closePath();
    },
    // closed path through points; smooth rounds every corner
    path(pts, sharp) {
      ctx.beginPath(); const n = pts.length;
      if (sharp) { pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); return; }
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const m0 = mid(pts[n - 1], pts[0]); ctx.moveTo(m0[0], m0[1]);
      for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
      ctx.closePath();
    },
    grad(x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; },
    radial(x, y, r, stops) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; },
    // a fin: filled shape with rays fanning from `focus`
    fin(pts, fill, o = {}) {
      k.path(pts, o.sharp); ctx.fillStyle = fill; ctx.fill();
      const rays = (o.rays === undefined ? 16 : o.rays) * 2;
      if (rays) {
        ctx.save(); k.path(pts, o.sharp); ctx.clip();
        const f = o.focus || [0.5, 0];
        ctx.strokeStyle = o.rayColor || 'rgba(0,0,0,0.2)'; ctx.lineWidth = o.rayWidth || 0.0035;
        let per = 0; const seg = [];
        for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push(l); per += l; }
        for (let r = 0; r < rays; r++) {
          let d = (r + 0.5) / rays * per, i = 0; while (d > seg[i]) { d -= seg[i]; i++; }
          const a = pts[i], b = pts[(i + 1) % pts.length], t = d / seg[i];
          ctx.globalAlpha = r % 2 ? 1 : 0.5; if (r % 2 === 0) ctx.strokeStyle = 'rgba(255,255,255,0.35)'; else ctx.strokeStyle = o.rayColor || 'rgba(0,0,0,0.2)';
          ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); ctx.stroke(); ctx.globalAlpha = 1;
        }
        if (o.inner) { ctx.fillStyle = o.inner; ctx.fillRect(-0.2, -0.7, 1.8, 1.4); }
        ctx.restore();
      }
      if (o.edge) { k.path(pts, o.sharp); ctx.strokeStyle = o.edge; ctx.lineWidth = o.edgeWidth || 0.012; ctx.stroke(); }
    },
    body(fn) { ctx.save(); k.bodyPath(); ctx.clip(); fn(); ctx.restore(); },
    fill(style) { ctx.fillStyle = style; ctx.fillRect(-0.2, -0.7, 1.8, 1.4); },
    // vertical band across the body at x, optional bulge bows it toward the tail (+) or nose (-)
    vband(x, w, color, bulge = 0) {
      ctx.beginPath(); ctx.moveTo(x, 0.6); ctx.quadraticCurveTo(x + bulge * 2, 0, x, -0.6);
      ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.stroke(); ctx.lineCap = 'round';
    },
    // smooth open stroke through points
    curve(pts, w, color) {
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]);
      ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
    },
    shape(pts, fill, sharp) { k.path(pts, sharp); ctx.fillStyle = fill; ctx.fill(); },
    spot(x, y, rx, color, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry || rx, rot, 0, 6.2832); ctx.fillStyle = color; ctx.fill(); },
    eyes: [],
    eye(x, y, r, o = {}) {
      k.eyes.push([x, y, r]);
      k.spot(x, y, r * 1.18, o.ring || '#0a0a0a');
      k.spot(x, y, r, o.iris || '#d9b23a');
      ctx.fillStyle = k.radial(x, y, r, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.35)']]); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
      k.spot(x, y, r * 0.56, '#050505');
      k.spot(x - r * 0.24, y + r * 0.26, r * 0.17, 'rgba(255,255,255,0.95)');
      k.spot(x + r * 0.2, y - r * 0.25, r * 0.08, 'rgba(255,255,255,0.45)');
    },
    // overlapping scale arcs over the body
    scales(o = {}) {
      k.scaleSpec = { size: o.size || 0.021, x0: o.x0 === undefined ? 0.24 : o.x0, tint: o.tint || 0 };
      if (!o.vector) return;   // scales are shaded per pixel in organic()
      const s = o.size || 0.021, x0 = o.x0 === undefined ? 0.24 : o.x0, x1 = o.x1 || 1.0;
      k.body(() => {
        ctx.lineWidth = s * 0.16;
        let row = 0;
        for (let y = ymin; y < ymax; y += s * 0.8, row++) {
          for (let x = x0 + (row % 2) * s * 0.5; x < x1; x += s) {
            ctx.beginPath(); ctx.arc(x - s * 0.5, y, s * 0.55, -1.05, 1.05);
            ctx.strokeStyle = o.color || 'rgba(0,0,25,0.16)'; ctx.stroke();
            ctx.beginPath(); ctx.arc(x - s * 0.62, y, s * 0.55, -0.8, 0.8);
            ctx.strokeStyle = o.light || 'rgba(255,255,255,0.07)'; ctx.stroke();
          }
        }
      });
    },
    // form shading: darker back, soft sheen, lit belly, gill cover, mouth
    shade(o = {}) {
      k.body(() => {
        const t = o.top === undefined ? 0.3 : o.top, b = o.belly === undefined ? 0.14 : o.belly;
        k.fill(k.grad(0, ymax, 0, ymin, [[0, `rgba(0,0,30,${t})`], [0.3, 'rgba(0,0,30,0)'], [0.75, 'rgba(0,0,30,0)'], [1, `rgba(0,0,30,${b})`]]));
        ctx.globalCompositeOperation = 'screen';
        const sh = o.sheen === undefined ? 0.2 : o.sheen;
        ctx.save(); ctx.translate(0.48, ymax * 0.38); ctx.scale(1, hmax * 0.55);
        ctx.fillStyle = k.radial(0, 0, 0.42, [[0, `rgba(255,255,255,${sh})`], [1, 'rgba(255,255,255,0)']]);
        ctx.fillRect(-0.6, -1.5, 1.2, 3); ctx.restore();
        ctx.globalCompositeOperation = 'source-over';
        k.fill(k.grad(0.85, 0, 1.0, 0, [[0, 'rgba(0,0,20,0)'], [1, 'rgba(0,0,20,0.18)']]));
        const gx = o.gill === undefined ? 0.23 : o.gill;
        if (gx) {
          const gy0 = top(gx) * 0.55, gy1 = bot(gx) * 0.7;
          ctx.beginPath(); ctx.moveTo(gx - 0.02, gy0); ctx.quadraticCurveTo(gx + 0.05, (gy0 + gy1) / 2, gx - 0.03, gy1);
          ctx.strokeStyle = o.gillColor || 'rgba(0,0,20,0.28)'; ctx.lineWidth = 0.006; ctx.stroke();
        }
      });
      const my = (top(0.0) + bot(0.0)) / 2 + (o.mouthY || -0.012);
      ctx.beginPath(); ctx.moveTo(0.001, my); ctx.quadraticCurveTo(0.02, my - 0.004, 0.036, my - 0.012);
      ctx.strokeStyle = o.mouthColor || 'rgba(20,10,10,0.55)'; ctx.lineWidth = 0.005; ctx.stroke();
    },
    // many soft specks (skin texture)
    speckle(n, color, r0 = 0.003, r1 = 0.007) {
      k.body(() => { for (let i = 0; i < n; i++) k.spot(rng() * 1.0, ymin + rng() * (ymax - ymin), r0 + rng() * (r1 - r0), color); });
    },
  };
  return k;
}

function paintPectoral(ctx, spec, K = 1) {
  const p = spec.pectoral || {};
  ctx.save();
  ctx.setTransform(240 * K, 0, 0, -240 * K, 8 * K, 896 * K);
  const pts = [[0, -0.07], [0.45, -0.4], [1, -0.34], [1.0, 0.2], [0.5, 0.3], [0, 0.08]];
  ctx.beginPath();
  const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]); ctx.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
  ctx.closePath();
  const g = ctx.createLinearGradient(0, 0, 1, 0);
  g.addColorStop(0, p.base || p.color || 'rgba(255,255,255,0.85)');
  g.addColorStop(1, p.color || 'rgba(255,255,255,0.7)');
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  if (p.bands) { ctx.strokeStyle = p.bands; ctx.lineWidth = 0.06; for (let r = 0.2; r < 1.3; r += 0.17) { ctx.beginPath(); ctx.arc(-0.25, 0, r + 0.25, -1, 1); ctx.stroke(); } }
  ctx.strokeStyle = p.rayColor || 'rgba(0,0,0,0.22)'; ctx.lineWidth = 0.012;
  for (let i = 0; i < 13; i++) { const a = -0.62 + i * 0.085; ctx.beginPath(); ctx.moveTo(-0.25, 0); ctx.lineTo(-0.25 + Math.cos(a) * 1.6, Math.sin(a) * 1.6); ctx.stroke(); }
  ctx.restore(); ctx.restore();
}

// Paints the skin. Returns { color, alpha } canvases.
export function paintFish(spec) {
  if (spec.pixel) return paintPixelFish(spec);
  const color = document.createElement('canvas'); color.width = CW; color.height = CH;
  const ctx = color.getContext('2d');
  const top = makeProfile(spec.top), bot = makeProfile(spec.bot);
  ctx.save();
  ctx.setTransform(S, 0, 0, -S, -FX0 * S, MID);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const kit = makeKit(ctx, spec, top, bot);
  spec.paint(kit);
  ctx.restore();
  paintPectoral(ctx, spec);
  const bump = organic(ctx, top, bot, kit.scaleSpec || { size: 0.02, x0: 0.26 }, kit.eyes);

  const alpha = document.createElement('canvas'); alpha.width = CW; alpha.height = CH;
  const a = alpha.getContext('2d');
  a.drawImage(color, 0, 0);
  a.globalCompositeOperation = 'source-in'; a.fillStyle = '#fff'; a.fillRect(0, 0, CW, CH);
  a.globalCompositeOperation = 'destination-over'; a.fillStyle = '#000'; a.fillRect(0, 0, CW, CH);

  // bleed colour outward so mipmaps never pull in a dark fringe
  const copy = document.createElement('canvas'); copy.width = CW; copy.height = CH;
  copy.getContext('2d').drawImage(color, 0, 0);
  ctx.globalCompositeOperation = 'destination-over';
  for (const r of [1, 2, 4, 8, 16, 32]) for (let d = 0; d < 8; d++) ctx.drawImage(copy, Math.round(Math.cos(d * 0.7854) * r), Math.round(Math.sin(d * 0.7854) * r));
  ctx.fillStyle = spec.bleed || '#808080'; ctx.fillRect(0, 0, CW, CH);
  ctx.globalCompositeOperation = 'source-over';
  return { color, alpha, bump };
}

export function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const h = (a, b) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v;
}
export const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Takes the clean vector painting and makes it organic: patterns wobble like real pigment,
// every scale gets its own shading, skin gets grain and mottling. Returns a bump canvas.
function organic(ctx, top, bot, sc, eyes) {
  const W = CW, H = CH;
  const src = ctx.getImageData(0, 0, W, H), s = src.data;
  const out = ctx.createImageData(W, H), o = out.data;
  const bumpC = document.createElement('canvas'); bumpC.width = W; bumpC.height = H;
  const bctx = bumpC.getContext('2d'), bimg = bctx.createImageData(W, H), bd = bimg.data;
  const colTop = new Float32Array(W), colBot = new Float32Array(W);
  for (let x = 0; x < W; x++) { const fx = x / S + FX0; colTop[x] = fx > 0 && fx < 1 ? top(fx) : -9; colBot[x] = fx > 0 && fx < 1 ? bot(fx) : 9; }
  const sz = sc.size * S * 0.62, rowH = sz * 0.78;
  const hash = (a, b) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const wx = (x, y) => (vnoise(x * 0.018, y * 0.018) - 0.5) * 7 + (vnoise(x * 0.07 + 31, y * 0.07) - 0.5) * 2.2;
  const wy = (x, y) => (vnoise(x * 0.018 + 77, y * 0.018 + 13) - 0.5) * 7 + (vnoise(x * 0.07, y * 0.07 + 57) - 0.5) * 2.2;
  for (let y = 0; y < H; y++) {
    const fy = (MID - y) / S, side = y < FISH_ROWS;
    for (let x = 0; x < W; x++) {
      const fx = x / S + FX0, j = (y * W + x) * 4;
      const inBody = side && fy < colTop[x] && fy > colBot[x];
      let i = j, k = 0, c = 0, e = 0, jit = 1, glint = 0;
      if (side) {
        let qx = x, qy = y;
        if (inBody && fx > sc.x0 - 0.04) {
          let nearEye = false;
          for (const ey of eyes) if (Math.abs(fx - ey[0]) < ey[2] * 2.4 && Math.abs(fy - ey[1]) < ey[2] * 2.4) nearEye = true;
          if (!nearEye) {
            // every scale takes its colour from one point, so markings break along scale edges as on a real fish
            const row = Math.floor(y / rowH), u = x / sz + (row & 1) * 0.5, cu = Math.floor(u);
            const fu = u - cu - 0.5, fv = y / rowH - row - 0.5, d = Math.hypot(fu + 0.14, fv * 0.9);
            e = sstep(0.34, 0.6, d); c = 1 - sstep(0.0, 0.34, d);
            k = sstep(sc.x0 - 0.04, sc.x0 + 0.08, fx);
            const h = hash(cu, row);
            qx = x + ((cu + 0.5 - (row & 1) * 0.5 + (h - 0.5) * 0.3) * sz - x) * k * 0.45; qy = y + ((row + 0.5) * rowH - y) * k * 0.45;
            jit = 1 + (h - 0.5) * 0.2 * k; glint = (h > 0.78 ? (h - 0.78) * 4.5 : 0) * c * k;
          }
        }
        const sx = Math.min(W - 1, Math.max(0, Math.round(qx + wx(qx, qy)))), sy = Math.min(FISH_ROWS - 1, Math.max(0, Math.round(qy + wy(qx, qy))));
        i = (sy * W + sx) * 4;
        if (k > 0 && s[i + 3] < 250) { const ax = Math.min(W - 1, Math.max(0, Math.round(x + wx(x, y)))), ay = Math.min(FISH_ROWS - 1, Math.max(0, Math.round(y + wy(x, y)))); i = (ay * W + ax) * 4; }
      }
      let m = 1 + (vnoise(x * 0.9, y * 0.9) - 0.5) * 0.12 + (vnoise(x * 0.045 + 40, y * 0.06) - 0.5) * 0.2 + (vnoise(x * 0.012, y * 0.02 + 90) - 0.5) * 0.16;
      let bh = 128 + (vnoise(x * 0.9, y * 0.9) - 0.5) * 30;
      if (inBody) { const ed = Math.min(colTop[x] - fy, fy - colBot[x]) / Math.max(0.02, (colTop[x] - colBot[x]) * 0.5); m *= 0.78 + 0.22 * Math.min(1, Math.pow(ed * 2.2, 0.6)); }
      else if (side && s[i + 3] > 0) {
        // fin membrane: fine streaks and thin, uneven tissue
        m *= 0.86 + 0.28 * vnoise(x * 0.5 + y * 0.35, y * 0.06 - x * 0.04) ; bh = 118 + 30 * vnoise(x * 0.5 + y * 0.35, y * 0.06);
      }
      if (k > 0) { m *= jit * (1 + k * (0.13 * c - 0.36 * e)); bh = 128 + k * (78 * c - 98 * e); }
      const g = glint * 34;
      o[j] = s[i] * m + g; o[j + 1] = s[i + 1] * m + g; o[j + 2] = s[i + 2] * m + g * 1.1; o[j + 3] = s[i + 3];
      bd[j] = bd[j + 1] = bd[j + 2] = bh; bd[j + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  bctx.putImageData(bimg, 0, 0);
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
  tmp.getContext('2d').drawImage(ctx.canvas, 0, 0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.filter = 'blur(0.5px)'; ctx.drawImage(tmp, 0, 0); ctx.filter = 'none'; ctx.restore();
  return bumpC;
}

// Builds the mesh: a lofted body, a centre sheet that carries the fins, two pectoral fins.
// The fish faces +x, centred near mid body. Attributes: aFin (fin ripple weight), aPec (signed pectoral reach).
// piecewise-linear y(x) through dense samples (traced profiles)
const lerpTable = (xs, ys) => (x) => {
  if (x <= xs[0]) return ys[0]; const n = xs.length; if (x >= xs[n - 1]) return ys[n - 1];
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= x) lo = m; else hi = m; }
  const t = (x - xs[lo]) / (xs[hi] - xs[lo]); return ys[lo] + (ys[hi] - ys[lo]) * t;
};

// spec.photoData (models/<id>.json from tools/trace.py) replaces the typed profiles, width, section, eye and pectoral
// lite = the FAR TIER (PERF.md 2026-11-18): same parts, same skin and outline (the outline is the texture's alpha), coarser grids:
// ~4.6 k triangles instead of ~20 k. fish.js draws it for fish smaller than ~1/9 of the screen height.
// The body is built in small steps (2026-12-27): a fish that joins a running tank is built a few ms a frame (src/latefish.js); buildFishGeometry runs them all at once, as before
export function buildFishGeometry(spec, lite = false) { const it = fishSteps(spec, lite); for (;;) { const r = it.next(); if (r.done) return r.value; } }
export function* fishSteps(spec, lite = false) {
  const P = spec.photoData;
  const top = P ? lerpTable(P.xs, P.top) : makeProfile(spec.top), bot = P ? lerpTable(P.xs, P.bot) : makeProfile(spec.bot);
  // SMOOTH FLANK (2026-12-22, owner: "see if you can get rid of the seams"): the head-on tables step (emperor / french / regal 78 -> 94 % between two rows,
  // the lower edge of the side fin in the photo): a crease ran along the flank and every stripe broke at it. Smoothed over +-0.25 of the half height.
  const secG0 = P && P.section ? (() => { const r = lerpTable(P.section.c, P.section.g), n = 80, c = [], g = []; for (let i = 0; i <= n; i++) { const q = -1 + 2 * i / n; let s = 0, k = 0; for (let d = -10; d <= 10; d++) { const e = q + d / 40; if (Math.abs(e) > 0.95) continue; const m = Math.exp(-d * d / 32); s += m * r(e); k += m; } c.push(q); g.push(k ? s / k : 0); } return lerpTable(c, g); })() : null;
  // ROUND TOP AND BOTTOM (2026-11-19, owner: the clownfish's "skeleton for sure needs work"): the head-on photo has the dorsal and
  // pelvic fin bases at its top and bottom rows, so the measured half width stayed ~0.55 up to 95 % of the height and then fell to 0:
  // a flat roof and floor with sharp edges (a box). Beyond |c| 0.8 the section now closes like an ellipse from the 0.8 value
  // (emperor, measured clean, moves 0.23 -> 0.21 at 0.95; clown 0.54 -> 0.34)
  const secG = P && P.boxy ? secG0 : secG0 ? (c) => { const a = Math.abs(c); if (a <= 0.8) return secG0(c); const g8 = secG0(Math.sign(c) * 0.8); return Math.min(secG0(c), g8 * Math.sqrt(Math.max(0, 1 - a * a) / 0.36)); } : null;     // half width across the section, c = -1 belly .. 1 back
  const widthR = P && P.width ? lerpTable(P.width.x, P.width.w) : null;   // spec.finEase (new fish 2026-12-27): the top photo's width table is flat where the side fins stand out, with a step at each end = a crease of light down the shoulder: rounded over +-0.09 BL
  const widthT = widthR && spec.finEase ? (() => { const X = [], Y = []; for (let i = 0; i <= 200; i++) { const x = i / 200, r = Math.min(0.09, x * 0.6, (1 - x) * 0.6); let q = 0, k = 0; for (let d = -8; d <= 8; d++) { const m = Math.exp(-d * d / 24); q += m * widthR(x + d / 8 * r); k += m; } X.push(x); Y.push(q / k); } return lerpTable(X, Y); })() : widthR;
  const pecRoot = [], pos = [], uv = [], fin = [], pec = [], pel = [], idx = [];
  // sideK (models/<id>.json, trace.py REEF_SIDEK; 2026-11-20 copperband): the side picture sits sideK x smaller on the skin so a fish
  // taller than +-0.525 BL fits; the uv and the centre sheet span grow by 1/sideK. 1 for every other fish (unchanged).
  const SKK = (P && P.sideK) || 1, FWk = FW / SKK, FHk = FH / SKK, Sk = S * SKK;
  const U = (x) => (x - FX0) / FWk, V = (y) => 1 - (MID - y * Sk) / CH;
  // aFin = (distance from the fin's hinge in body lengths, position along the hinge 0 front .. 1 rear, kind: 1 dorsal, -1 anal / pelvic, 2 tail)
  const push = (x, y, z, u, v, f, p, fa = 0, fk = 0) => { pos.push(0.5 - x, y, z); uv.push(u, v); fin.push(f, fa, fk); pec.push(p); pel.push(0, 0, 0, 0); return pos.length / 3 - 1; };

  let hmax = 0; for (let i = 0; i <= 40; i++) hmax = Math.max(hmax, (top(i / 40) - bot(i / 40)) / 2);
  // traced: measured width, thinning to almost nothing at the tail base so the body runs smoothly into the flat tail fin
  // ROUND MUZZLE (P.snout, 2026-12-22, owner: "the new fish look suspiciously flat nosed"): the width table is filtered over 5 % BL and then closed once more by
  // the sqrt, so the snout was half as wide as in the photo from above, a blade; tools/snout_fit.py reads the width of the first 0.13 BL straight off that photo
  const snT = P && P.snout ? lerpTable(P.snout.x, P.snout.w) : null;
  const width0 = widthT ? (x) => P.thickHalf * widthT(Math.min(1, Math.max(0, x))) * (1 - 0.97 * THREE.MathUtils.smoothstep(x, 0.86, 1.0)) * Math.sqrt(Math.min(1, Math.max(0, x) / 0.05)) : (x) => {   // ROUND SNOUT (2026-11-19, owner on the clownfish's 'skeleton' / boxy face): the width table comes from a median-filtered top photo (kernel 5 % BL) that smears the tip, so the nose kept a flat blade (clown 0.075 BL wide at zero height); over the last 0.05 BL the width now closes like a round tip (sqrt), as the side outline does
    const h = Math.max(0, (top(x) - bot(x)) / 2);
    const t = THREE.MathUtils.smoothstep(x, 0.5, 1.0);
    // a TRACED fish without a top photo (lionfish 2026-11-20, owner: 'a bulb in front of the tail' seen from behind): the body stayed round
    // up to the tail base; it now flattens into the tail stalk like every top-photo fish (same 0.86-1.0 taper as above)
    return spec.thick * Math.pow(h / hmax, 0.62) * (1 - 0.72 * t) * (P ? (1 - 0.97 * THREE.MathUtils.smoothstep(x, 0.86, 1.0)) : 1);
  };

  const width = snT ? (x) => { const t = THREE.MathUtils.smoothstep(x, 0.08, 0.14); return t >= 1 ? width0(x) : snT(Math.max(0, x)) * (1 - t) + width0(x) * t; } : width0;

  // body loft
  // Where a fin grows out of the body (traced hinges: the outline stands clear of the core profile) the flank fairs
  // into the fin: the section ends in a cusp lying in the fin's plane instead of a rounded edge with the fin stuck on.
  const outT = P && P.outTop ? lerpTable(P.xs, P.outTop) : null, outB = P && P.outBot ? lerpTable(P.xs, P.outBot) : null;
  const fair = (x, c) => {
    if (!outT) return 1;
    const fE = (q) => { q = Math.min(1, Math.max(0, q)); return THREE.MathUtils.smoothstep(c > 0 ? outT(q) - top(q) : bot(q) - outB(q), 0.015, 0.06); }, a = Math.abs(c);
    let f = 0; if (spec.finEase && a > 0.45) { for (let k = -4; k <= 4; k++) f += fE(x + k * spec.finEase / 4) / 9; } else f = fE(x);   // finEase: a fin that starts steeply made the flank jump from round to lens-shaped in one step: a hard edge of light down the shoulder (achilles 2026-12-27)
    if (f <= 0 || a <= 0.45) return 1;
    const t = (a - 0.45) / 0.55; return 1 - f * (1 - Math.pow(1 - t * t, 1.5));
  };
  const N = 46, M = P ? 28 : 16, J0 = P ? 0.5 : 0;   // far tier keeps the full body: a coarser loft changed its shading (A/B 2026-11-18); the sheet is the cost   // traced: no vertex on the ridge, so both flanks keep their own normals
  const HGL = P && P.hinges, dXL = HGL && HGL.dorsal ? HGL.dorsal.x[0] : 0, PVL = P && P.pelvic, aXL = Math.min(HGL && HGL.anal ? HGL.anal.x[0] : 0, PVL && PVL.x0 !== undefined ? PVL.x0 : 9);
  // skin inset only where the outline has NO fin (forehead, snout, chin: the cut-out's dark rim drew a seam there); over the fins the shell
  // samples the outline exactly, so its silhouette matches the fin sheet beside it (an inset everywhere drew a line along every fin base)
  // ALONG THE OUTLINE'S OWN NORMAL (2026-12-22): seen from the front quarter the top of the head is wide, and the picture's soft rim (~0.02 BL) was stretched over it
  // (a pale band with a line down the middle); on a steep forehead a purely downward inset ran into the eye below (copperband: a black blob between the eyes)
  const noFinW = (x, c) => { const x0 = c >= 0 ? dXL : aXL; return 1 - THREE.MathUtils.smoothstep(x, x0 - 0.06, x0 - 0.02); };
  const tex = (x, c) => {   // skin place (x, y) of the shell point at height share c
    const t = top(x), b = bot(x), yc = (t + b) / 2, h = (t - b) / 2, y = yc + h * c, w = noFinW(x, c); if (w <= 0) return [x, y];
    const P0 = c >= 0 ? top : bot, a = Math.max(0, x - 0.02), e = Math.min(1, x + 0.02), m = (P0(e) - P0(a)) / (e - a), l = Math.hypot(1, m), s = Math.min((P && P.rimIn) || 0.024, 0.2 * h) * w * c * c * c * c, q = c >= 0 ? 1 : -1;
    return [x + q * m / l * s, y - q / l * s];
  };
  const KC = J0 ? 1 / Math.cos(Math.PI / M) : 1;   // 2026-11-19 (owner: hole through the yellow tang's forehead): with no vertex ON the ridge the ridge chord sat ~0.6 % of the half height inside the outline and the fin sheet's dark edge showed along the forehead; the two ridge vertices now land exactly on the outline
  // FLAT CHEEK AT A HIGH EYE (spec.eyeFlat = [half width at the eye's middle, lean], body lengths, read off the top and head-on pictures; 2026-12-31, owner: 'picasso triggerfish eyes look bad'): one
  // section shape served the whole body, so a high eye sat where the head already rounds over (half width .100 -> .027 across the eye) and its picture was dragged over the forehead into a slit
  const EFe = P && spec.eyeFlat && spec.eyes ? { x: FX0 + spec.eyes.c[0] / 2048 * FWk, y: (MID - spec.eyes.c[1] / 2048 * CH) / Sk, r: spec.eyes.r / 2048 * FWk, z: spec.eyeFlat[0], lean: spec.eyeFlat[1] } : null;
  const eyeK = (x) => 1 - THREE.MathUtils.smoothstep(Math.abs(x - EFe.x), 1.15 * EFe.r, 3.4 * EFe.r), eyePaint = (i) => { const j = i % M; return EFe && Math.min(j, M - 1 - j) < 2 ? 1 - THREE.MathUtils.smoothstep(Math.abs(0.5 - pos[i * 3] - EFe.x), 2.2 * EFe.r, 3.4 * EFe.r) : 0; };   // eyePaint: that strip wears the picture from above
  const eyeZ = (x, y, z) => { if (!EFe) return z; const k = 1 - THREE.MathUtils.smoothstep(Math.abs(x - EFe.x), 1.15 * EFe.r, 3.4 * EFe.r); if (k <= 0) return z;
    const q = (y - EFe.y) / EFe.r, Q1 = 1.0, qt = Math.max(Q1 + 0.2, (top(x) - EFe.y) / EFe.r), a = Math.abs(z), t = q <= Q1 ? EFe.z - EFe.lean * q * EFe.r : (EFe.z - EFe.lean * Q1 * EFe.r) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, (q - Q1) / (qt - Q1)), 2)));
    return Math.sign(z) * (a + (Math.max(a, t) - a) * k * THREE.MathUtils.smoothstep(q, -2.6, -1.1)); };
  yield; for (let i = 0; i <= N; i++) { if (i % 6 === 5) yield;
    const x = Math.pow(i / N, 1.45), t = top(x), b = bot(x), yc = (t + b) / 2, h = (t - b) / 2, w = width(x);
    for (let j = 0; j < M; j++) {
      const th = (j + J0) / M * Math.PI * 2, s = Math.sin(th); let c = Math.cos(th); const row = Math.min(j, M - 1 - j), kE = EFe && row < 2 ? eyeK(x) : 0;
      if (kE && row === 1) c += (Math.max(c, 1 - 0.12 * EFe.r / h) - c) * kE;   // the forehead between two high eyes is a flat strip of its own: its edge row stands just under the outline
      const y = yc + h * c * KC, z = w * Math.sign(s) * (P && P.wrap && c < -0.9 ? secG(-0.85) * (c < -0.97 ? 0.04 : 0.55) : secG ? secG(c) : Math.pow(Math.abs(s), spec.section || 0.85)) * fair(x, c);   // section > 1: lens-shaped, thinning into the fins
      const tx = P ? tex(x, c) : [x, yc + h * c * 0.94];
      if (P && P.wrap && c < -0.7) { const wm = w * secG(-0.7), k = THREE.MathUtils.smoothstep(-c, 0.7, 0.85); tx[1] += k * Math.max(0, Math.min(wm - Math.abs(z), h)); }   // wrap (boxfish 2026-12-27): the flank's own picture runs on round the edge under the flat belly instead of one stretched pixel row
      push(x, y, kE ? z + (Math.sign(z) * EFe.z * (row ? 0.8 : 0.3) - z) * kE : eyeZ(x, y, z), U(tx[0]), V(tx[1]), 0, 0);   // photo: 2.5 % inside the outline (2026-11-19): the cut-out's edge pixels are dark and drew a seam along the forehead ridge
    }
  }
  // MOVING MOUTH (src/mouth.js): the loft stops at ring MO.ring; the lips, the mouth's inside and the teeth are one piece in front of it
  const MO = P && !lite && spec.mouth ? spec.mouth : null; let mouth = null;
  if (MO) {
    const loft = (x, a) => { const t = top(x), b = bot(x), yc = (t + b) / 2, h = (t - b) / 2, c = Math.cos(a), s = Math.sin(a); return [x, yc + h * c * KC, width(x) * Math.sign(s) * (secG ? secG(c) : Math.pow(Math.abs(s), spec.section || 0.85)) * fair(x, c)]; };
    const x0 = Math.pow(MO.ring / N, 1.45), surf = surface(MO, loft, x0);
    mouth = addMouth(MO, surf, (x, y, z, u, v) => push(x, y, z, u, v, 0, 0), idx, M); mouth.surf = surf; mouth.x0 = x0;
  }
  yield; for (let i = MO ? MO.ring : 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + (j + 1) % M, c = (i + 1) * M + j, d = (i + 1) * M + (j + 1) % M;
    idx.push(a, b, c, b, d, c);
  }

  // domed eyes (pixel-skin species): a shallow glossy cap over the painted eye
  const pe = P && spec.eyes, E0 = pe ? { ...P.eye, x: FX0 + pe.c[0] / 2048 * FWk, y: (MID - pe.c[1] / 2048 * CH) / Sk, r: pe.r / 2048 * FWk * 0.89 } : P ? P.eye : spec.pixel && spec.pixel.eye;   // moving eyes: the dome sits on the eye that moves (src/eyes.js PAINTED)
  // the photo's own eye first (2026-12-22: the emperor still carried the painted skin's eye, a second small one above the real one)
  let E = E0; if (P && E0) { let x = E0.x, y = E0.y; for (let i = 0; i < 4; i++) { const h = (top(x) - bot(x)) / 2, k = Math.max(-1, Math.min(1, (y - bot(x)) / h - 1)), u = tex(x, k); x += E0.x - u[0]; y += E0.y - u[1]; } E = { ...E0, x, y }; }   // where the picture's eye lands on the body
  if (E) {
    const t = top(E.x), b = bot(E.x), yc = (t + b) / 2, h = (t - b) / 2;
    const y0 = P ? E.y : yc + (E.y - yc) / 0.94, c0 = Math.max(-1, Math.min(1, (y0 - yc) / h)), z0 = eyeZ(E.x, y0, width(E.x) * (secG ? secG(c0) : Math.pow(Math.sqrt(1 - c0 * c0), spec.section || 0.85)));
    if (pe) pe.at = [0.5 - E.x, y0, z0, pe.r / 2048 * FWk];   // the eye's real place on the body (x, y, half width there, radius): water.js turns nothing outside it
    const rings = lite ? 3 : 5, segs = lite ? 8 : spec.eyes ? 32 : 16, r = E.r * (EFe ? 1.22 : 1.08);   // moving eyes are looked at close: a round rim (16 sides showed as corners)
    // 2026-12-22: a traced fish's eye dome follows the slope of the head (height above the skin at each point). It was built upright, so on a head that narrows
    // forward only its front edge came out of the skin: a second small eye ahead of the painted one (emperor, queen trigger)
    const skin = (x, y) => { if (EFe) { const q = Math.min(1, Math.max(0, x)), a = top(q), g = bot(q); return [EFe.z - EFe.lean * (y - EFe.y), ...tex(q, Math.max(-1, Math.min(1, (y - (a + g) / 2) / Math.max(1e-4, (a - g) / 2))))]; }   /* its own plane: past the forehead's outline the cap fell to the midline and joined the two eyes (picasso 2026-12-31) */ const q = Math.min(1, Math.max(0, x)), a = top(q), g = bot(q), m = (a + g) / 2, hh = Math.max(1e-4, (a - g) / 2), k = Math.max(-1, Math.min(1, (y - m) / hh)); return [eyeZ(q, y, width(q) * (secG ? secG(k) : Math.pow(Math.sqrt(1 - k * k), spec.section || 0.85)) * fair(q, k)), ...tex(q, k)]; };
    for (const side of [1, -1]) {
      const cs = P ? skin(E.x, y0) : null, c = push(E.x, y0, side * (z0 + r * 0.3), U(P ? cs[1] : E.x), V(P ? cs[2] : E.y), 0, 0), first = pos.length / 3;
      for (let i = 1; i <= rings; i++) {
        const a = i / rings * Math.PI / 2, rho = r * Math.sin(a), zz = z0 - r * 0.22 + r * 0.52 * Math.cos(a);
        for (let j = 0; j < segs; j++) {
          const ph = j / segs * Math.PI * 2, x = E.x + rho * Math.cos(ph), y = y0 + rho * Math.sin(ph);
          const sk = P ? skin(x, y) : null;
          push(x, y, side * (P ? sk[0] + r * (EFe ? 0.56 * Math.cos(a) - 0.26 : 0.34 * Math.cos(a) - 0.04) : zz), U(P ? sk[1] : x), V(P ? sk[2] : yc + (y - yc) * 0.94), 0, 0);
        }
      }
      const tri = (p, q, w) => side > 0 ? idx.push(p, w, q) : idx.push(p, q, w);
      for (let j = 0; j < segs; j++) tri(c, first + j, first + (j + 1) % segs);
      for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) {
        const p = first + i * segs + j, q = first + i * segs + (j + 1) % segs, p2 = p + segs, q2 = q + segs;
        tri(p, p2, q2); tri(p, q2, q);
      }
    }
  }

  // centre sheet (fins live here)
  const nx = P ? (lite ? 48 : 112) : (lite ? 20 : 34), ny = P ? (lite ? 28 : 64) : (lite ? 8 : 14), base = pos.length / 3;
  const tb = (top(1) + bot(1)) / 2, th = spec.fanTh || Math.max(0.02, (top(1) - bot(1)) / 2), STR = spec.streamer;   // fanTh (new ten fish 2026-12-27): how strongly the tail fan closes; by the stalk's own height a thin stalk folded the fan right through itself (sweetlips: a bow tie). streamer [up, down]: a long fin tip that reaches past the tail base belongs to its own fin, not to the tail
  yield; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x = FX0 + FWk * i / nx, y = -FHk / 2 + FHk * j / ny;
    let d = 0, fa = x, fk = 0;
    const sl = STR && STR[2] ? STR[2] * (x - 1) : 0;   /* third number: how steeply the gap between fin and tail opens (batfish) */ if (x > 1 && STR && (y > STR[0] + sl || y < STR[1] - sl)) { fa = 1; fk = y > STR[0] + sl ? 1 : -1; d = fk > 0 ? y - top(1) : bot(1) - y; }
    else if (x > 1) { d = x - 1; fa = (y - tb) / th; fk = 2; }
    else if (x > 0) { const dt = y - top(x), db = bot(x) - y; if (dt > 0) { d = dt; fk = 1; } else if (db > 0) { d = db; fk = -1; } }
    push(x, y, 0, U(x), V(y), d, 0, fa, fk);
  }
  // paired pelvic fins (P.pelvic from tools/trace.py --pelvic): not on the centre sheet but a left and a right fin
  // OUTLINED pelvics with uv 'side' whose photo shows them below the belly AHEAD of the anal fin (copperband): the photo's pair stays
  // printed on the centre sheet, so they showed three times, a flat middle blade and a thin spike between the 3D pair (owner
  // 2026-11-20: "weird thin fins under its nose"). Those sheet cells go; the 3D pair alone shows the fins.
  const PV = P && P.pelvic, aStart = P && P.hinges && P.hinges.anal ? P.hinges.anal.x[0] : 9;
  const pvX = PV && PV.front && PV.uv === 'side' ? [...PV.front, ...PV.rear].map((p) => p[0]) : null, pvX0 = pvX ? Math.min(...pvX) : 9;
  const inPelO = (x, y) => pvX && aStart > pvX0 + 0.005 && x >= pvX0 && x <= aStart + FWk / nx && y < bot(Math.min(1, Math.max(0, x)));   // + one sheet cell (2026-11-20, owner: copperband "yellow string on the bottom"): the test is on cell centres, so the cell straddling the anal start kept the near pelvic blade's last skin column (x 0.615-0.62) as a thin line under the belly; only the copperband uses this cut and its skin is empty below the belly from x 0.625
  const inPel = (x, y) => inPelO(x, y) || PV && !PV.front &&x >= PV.x0 && x <= (aStart > PV.x0 + 0.005 ? Math.min(PV.x1, aStart) : PV.x1) && y < bot(Math.min(1, Math.max(0, x)));   // (2026-11-19: stop where the anal fin starts when it starts after the pelvic base; the powder blue's pelvic zone 0.32-0.60 cut a hole in its anal fin from 0.34. Where the trace begins the anal hinge AT the pelvic base (clown, blue tang) the cut is as before)   // outlined fins (PV.front) leave the sheet whole
  yield; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = base + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    if (P && spec.mouth && j === 0) continue;   // the sheet's lowest row is empty and touches the mouth's strip in the skin: its colour bled through as a hairline behind the tail
    if (MO) { const x2 = FX0 + FWk * (i + 1) / nx, y1 = -FHk / 2 + FHk * j / ny, y2 = y1 + FHk / ny; if (x2 < mouth.x0 || (x2 < mouth.x0 + 0.03 && y1 > bot(Math.max(0, x2)) + 0.012 && y2 < top(Math.max(0, x2)) - 0.012) || (x2 < 1 && ((y1 > 0 && x2 < dXL - 0.006) || (y2 <= 0 && x2 < aXL - 0.021)))) continue; }   // sheet cells the shader throws away anyway (no fin there): they pay for the mouth's triangles
    if (PV) { const xa = FX0 + FWk * (i + 0.5) / nx, ya = -FHk / 2 + FHk * (j + 0.5) / ny; if (inPel(xa, ya)) continue; }
    idx.push(a, b, c, b, d, c);
  }
  if (PV && PV.front) {
    // OUTLINED PELVICS (owner 2026-11-18: "disjointed lines that are belly fins ... attach them the way they are supposed to be"):
    // each fin is a blade between two measured edges (side view, fish units, both from the base to the tip; y null = on the belly
    // line), read off a real photo of the species (motion/<id>.md). Hinged ON the body surface: every point sits on the flank where
    // it lies over the body, and stands off it by its distance from the base x sin(splay) where it hangs below. Skin: the side
    // picture at the fin's own place (uv 'side': the photo shows the fin there) or the flank just above the belly ('mirror': the
    // fin is not in the side picture).
    const zAt = (x, y) => {
      const xc = Math.min(1, Math.max(0, x)), t = top(xc), b = bot(xc); if (y < b || y > t) return 0;
      const yc = (t + b) / 2, h = Math.max(1e-4, (t - b) / 2), c = Math.max(-1, Math.min(1, (y - yc) / h));
      return width(xc) * (secG ? secG(c) : Math.pow(Math.sqrt(1 - c * c), spec.section || 0.85)) * fair(xc, c);
    };
    const edge = (E) => E.map(([x, y]) => [x, y === null ? bot(x) : PV.rel ? bot(x) + y : y]);   // PV.rel: y = offset from the belly line (a fin folded along the belly, measured on another photo)
    const A = edge(PV.front), B = edge(PV.rear);
    const along = (E, t) => {   // point at arc-length share t of a polyline
      const L = [0]; for (let i = 1; i < E.length; i++) L.push(L[i - 1] + Math.hypot(E[i][0] - E[i - 1][0], E[i][1] - E[i - 1][1]));
      const d = t * L[L.length - 1]; let i = 1; while (i < E.length - 1 && L[i] < d) i++;
      const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [E[i - 1][0] + (E[i][0] - E[i - 1][0]) * k, E[i - 1][1] + (E[i][1] - E[i - 1][1]) * k];
    };
    const sp = (PV.splay || 0) * Math.PI / 180, su = lite ? 8 : 20, sv = lite ? 3 : 6, mir = PV.uv === 'mirror';
    // FOLD (2026-11-20, owner: copperband belly fins "so stiff"; footage motion/clips/bfly_lineolatus4683.webm 6.0-7.4 s, 1080p: while a
    // butterflyfish cruises its pelvics lie folded flat back along the belly, nothing hangs below). aPel = (base x, base y, fold angle,
    // flank z): the shader turns each blade point about its base by fold x angle (the front edge then runs back along the belly at the
    // base's slope) and brings it in to the flank; swim.pelFold turns it on per species (fish.js), 0 = always open as measured on the photo.
    const a0 = along(A, 0), a1 = along(A, 1), slope = Math.atan2(bot(Math.min(1, a0[0] + 0.03)) - bot(Math.max(0, a0[0] - 0.03)), 0.06);
    const foldAng = slope - Math.atan2(a1[1] - a0[1], a1[0] - a0[0]);   // >0: tip turns up and back to the belly line
    for (const side of [1, -1]) {
      const b0 = pos.length / 3;
      for (let i = 0; i <= su; i++) {
        const pa = along(A, i / su), pb = along(B, i / su);
        for (let j = 0; j <= sv; j++) {
          const w = j / sv, x = pa[0] + (pb[0] - pa[0]) * w, y = pa[1] + (pb[1] - pa[1]) * w;
          const ba = along(A, 0), bb = along(B, 0), bx = ba[0] + (bb[0] - ba[0]) * w, by = ba[1] + (bb[1] - ba[1]) * w;
          const dd = Math.hypot(x - bx, y - by), z0 = zAt(bx, by + 1e-3);
          const zs = zAt(x, y), z = zs > 0 ? zs + 0.003 + dd * 0.015 : Math.max(z0, zAt(x, bot(Math.min(1, Math.max(0, x))) + 1e-3)) + 0.004 + Math.max(0, bot(Math.min(1, Math.max(0, x))) - y) * Math.tan(sp);   // over the body: on the flank; below the belly: the blade leans out from the keel by the splay (depth below the belly x tan)
          const vy = mir ? Math.min(top(Math.min(1, Math.max(0, x))), 2 * bot(Math.min(1, Math.max(0, x))) - y + 0.01) : y;
          const vi = push(x, y, side * z, U(x), V(vy), dd, 0, 0, -1);   // aFin.y 0 = front of the belly hinge: the pelvic swing (uPelvic) applies
          pel[vi * 4] = bx; pel[vi * 4 + 1] = by; pel[vi * 4 + 2] = foldAng; pel[vi * 4 + 3] = Math.max(z0, 0.002) + 0.004 + dd * 0.01;   // folded: just off the flank at the base
        }
      }
      for (let i = 0; i < su; i++) for (let j = 0; j < sv; j++) {
        const a = b0 + i * (sv + 1) + j, b = a + 1, c = a + sv + 1, d = c + 1;
        if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
      }
    }
  } else if (PV) {
    // each fin: the side picture's pelvic region (same skin, so the outline is the photo's), hinged on the belly line at
    // z = +-PV.z and turned out from vertical by PV.splay degrees (both measured on the head-on picture)
    const sp = PV.splay * Math.PI / 180, su = lite ? 10 : 24, sv = lite ? 10 : 24, depth = PV.depth || 0.3;   // PV.depth (opt-in, lionfish 2026-11-20): fins that hang deeper than 0.3 BL below the belly
    // ROOT ON THE SKIN (2026-11-20, owner: "slits in between their body and bottom fins"): since the section closes like an ellipse
    // (ROUND TOP AND BOTTOM above) the belly line is a keel with ~0 width, so a root at z = PV.z on the belly line hung in open water
    // beside it and the gap showed as a dark slit. The root now sits where the loft's half width equals PV.z (a little above the
    // keel), so the fin grows out of the flank at its measured offset; its skin rows are unchanged.
    const zSec = (x, c) => width(x) * (secG ? secG(c) : Math.pow(Math.sqrt(Math.max(0, 1 - c * c)), spec.section || 0.85)) * fair(x, c);
    const rootY = (x) => {
      const t = top(x), b = bot(x), yc = (t + b) / 2, h = (t - b) / 2;
      let lo = -1, hi = -0.3; if (zSec(x, hi) < PV.z) return { y: yc + h * hi * KC, z: zSec(x, hi) };
      for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (zSec(x, m) < PV.z) lo = m; else hi = m; }
      return { y: yc + h * hi * KC, z: zSec(x, hi) * 0.97 };   // a hair inside the skin: no light line along the root
    };
    for (const side of [1, -1]) {
      const b0 = pos.length / 3;
      for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) {
        // depth stops at the side picture's bottom edge (2026-11-20, owner: humbug "disattached fins dangling below its belly"):
        // past y = -FHk/2 the uv ran into the next part of the skin atlas (the top-view picture) and showed scraps of it in open water
        const x = PV.x0 + (PV.x1 - PV.x0) * i / su, yb = bot(x), dd = Math.max(0, Math.min(depth, yb + FHk / 2 - 0.004)) * j / sv, y = yb - dd, R = rootY(x);
        const k = Math.min(1, dd / 0.04), ky = (1 - k) * (1 - k);   // root on the skin, back on the measured track (belly line, PV.z) by 0.04 BL out: the fin keeps its photo depth
        push(x, yb - dd * Math.cos(sp) + (R.y - yb) * ky, side * (R.z + (PV.z - R.z) * k + dd * Math.sin(sp)), U(x), V(y), dd, 0, (x - PV.x0) / (PV.x1 - PV.x0) * 0.4, -1);
      }
      for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) {
        const a = b0 + j * (su + 1) + i, b = a + 1, c = a + su + 1, d = c + 1;
        if (side > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
      }
    }
  }

  // HORNS AND SPINES (P.cones, 2026-12-27 longhorn cowfish): solid tapering tubes on both sides, b base (sunk in the body) -> c bend -> t tip in body lengths (x from the snout), radius r[0] -> r[1];
  // skin = the horn itself, straightened out of the side picture into P.coneUV (px of the 2048 skin: x, y, w, h; base at the left)
  if (P && P.cones) for (const K of P.cones) for (const side of [1, -1]) {
    const nu = lite ? 5 : 12, nv = lite ? 6 : 12, b0 = pos.length / 3, [X, Y, Wc, Hc] = K.uv || P.coneUV, at = (t) => [0, 1, 2].map((i) => (1 - t) * (1 - t) * K.b[i] + 2 * t * (1 - t) * K.c[i] + t * t * K.t[i]);
    for (let i = 0; i <= nu; i++) {
      const t = i / nu, q = at(t), e = at(Math.min(1, t + 0.01)), f = at(Math.max(0, t - 0.01)), d = new THREE.Vector3(e[0] - f[0], e[1] - f[1], e[2] - f[2]).normalize(), n = new THREE.Vector3(0, 1, 0).addScaledVector(d, -d.y).normalize(), m = new THREE.Vector3().crossVectors(d, n);
      const r = (K.r[0] + (K.r[1] - K.r[0]) * Math.pow(t, 0.8)) * (t > 0.93 ? Math.sqrt(Math.max(0, 1 - ((t - 0.93) / 0.07) ** 2)) : 1);
      for (let j = 0; j <= nv; j++) { const a = j / nv * Math.PI * 2, w = 0.5 - 0.44 * Math.cos(a); push(q[0] + r * (n.x * Math.cos(a) + m.x * Math.sin(a)), q[1] + r * (n.y * Math.cos(a) + m.y * Math.sin(a)), side * (q[2] + r * (n.z * Math.cos(a) + m.z * Math.sin(a))), (X + 3 + t * (Wc - 6)) / 2048, 1 - (Y + w * Hc) / 2048, 0, 0); }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b0 + i * (nv + 1) + j, b = a + 1, c = a + nv + 1, d = c + 1; if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  }

  // pectoral fins
  const p = (P && P.pectoral) || spec.pectoral || {}, px = p.x === undefined ? 0.3 : p.x, py = p.y === undefined ? -0.04 : p.y, len = p.len || 0.15;
  const w0 = width(px) * 0.92; let fanBase = null;
  if (p.fan) {
    // WHOLE SPREAD FAN (lionfish 2026-11-20, opt-in: P.pectoral.fan). The fan's own picture (one flat-on fan, base at the middle of the
    // pectoral box's left edge; tools/fan_skin.py) is hinged on the flank at (px, py) and held OUT in its own plane, not folded on the
    // flank: F.down = the box axis' angle below horizontal seen head-on, F.sweep = how far the fan plane is turned back from facing
    // forward (deg). Both read off the real head-on and side photos (motion/<id>.md). aPec = distance from the base: the shader's
    // stroke (uPecOpen 0 path) breathes the fan in and out only by the measured pectoral amplitude (0 = held still).
    // A CONE, not a plane (first build: seen from above the flat fan was edge-on and vanished; the real top photo shows the fans spread
    // wide): each ray keeps its angle phi in the picture but turns back by its own sweep, from F.sweep[0] (lowest ray, hangs down) to
    // F.sweep[1] (highest ray, swept back along the flank). A single number = a flat fan.
    const F = p.fan, dn = F.down * Math.PI / 180, swA = [].concat(F.sweep), sw0 = swA[0] * Math.PI / 180, sw1 = (swA[1] === undefined ? swA[0] : swA[1]) * Math.PI / 180;
    const dir = (ph) => {   // unit direction of the ray at picture angle ph (0 = box axis, + = up in the picture)
      const t = Math.min(1, Math.max(0, (ph + Math.PI / 2) / Math.PI)), sw = sw0 + (sw1 - sw0) * t;
      const y = Math.cos(ph) * -Math.sin(dn) + Math.sin(ph) * Math.cos(dn), z = Math.cos(ph) * Math.cos(dn) + Math.sin(ph) * Math.sin(dn);
      return [z * Math.sin(sw), y, z * Math.cos(sw)];
    };
    const t0 = top(px), b0y = bot(px), yc0 = (t0 + b0y) / 2, h0 = Math.max(1e-4, (t0 - b0y) / 2), c0 = Math.max(-1, Math.min(1, (py - yc0) / h0));
    const zb = width(px) * (secG ? secG(c0) : Math.pow(Math.sqrt(1 - c0 * c0), spec.section || 0.85)) * fair(px, c0) * 0.97;   // root a hair inside the skin (no slit, TASTE 2026-11-20)
    const su = lite ? 10 : 22, sv = lite ? 10 : 22;
    fanBase = [px, py, zb, (F.reach || len)];   // for the shader's fan swing (water.js uFanBase)
    if (F.rect) for (const side of [1, -1]) for (const [X, y0, y1, U0, V0, U1, V1] of F.rect) {   // the fan's picture in two halves (tools/fan_skin2.py): three times the detail, same number of triangles
      const b0 = pos.length / 3, sh = sv >> 1;
      for (let j = 0; j <= sh; j++) for (let i = 0; i <= su; i++) {
        const d = i / su * X, y = y0 + (y1 - y0) * j / sh, r = Math.hypot(d, y), e = dir(Math.atan2(y, d));
        push(px + r * e[0], py + r * e[1], side * (zb + r * e[2]), U0 + (U1 - U0) * i / su, 1 - (V0 + (V1 - V0) * j / sh), 0, side * Math.max(1e-3, r));
      }
      for (let j = 0; j < sh; j++) for (let i = 0; i < su; i++) {   // rows run downwards here: the other winding
        const a = b0 + j * (su + 1) + i, b = a + 1, c = a + su + 1, d = c + 1;
        if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
      }
    }
    else for (const side of [1, -1]) {
      const b0 = pos.length / 3;
      for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) {
        const d = i / su, vv = j / sv - 0.5, r = Math.hypot(d, vv) * len, e = dir(Math.atan2(vv, d));
        push(px + r * e[0], py + r * e[1], side * (zb + r * e[2]), (8 + d * 240) / CW, 1 - (896 - vv * 240) / CH, 0, side * Math.max(1e-3, r));
      }
      for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) {
        const a = b0 + j * (su + 1) + i, b = a + 1, c = a + su + 1, d = c + 1;
        if (side > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
      }
    }
  } else if (p.photo) {
    // measured fin (tools/trace.py, top picture): its outline is the texture's alpha in a square box of side len,
    // base on the box's left edge. Built folded, lying back along the flank (as the clip shows it between strokes);
    // the shader opens it about the base by up to p.open degrees. No typed fan shape, droop or cup.
    const zAt = (x, y) => {
      const t = top(x), b = bot(x), yc = (t + b) / 2, h = Math.max(1e-4, (t - b) / 2), c = Math.max(-1, Math.min(1, (y - yc) / h));
      return width(x) * (secG ? secG(c) : Math.pow(Math.sqrt(1 - c * c), spec.section || 0.85)) * fair(x, c);
    };
    // FIN ROOT GROWS OUT OF THE FLANK (2026-12-22, owner: "get rid of the seams"): the fin's picture is cut straight across at its base, and lay on the flank as a
    // patch with a hard edge. Its first quarter now takes the flank's own picture and slope at that place and turns into the fin (carried by aFace, below).
    const rn = (x, y) => { const e = 0.012, a = zAt(x, y), nx_ = (zAt(x + e, y) - zAt(x - e, y)) / (2 * e), ny_ = -(zAt(x, y + e) - zAt(x, y - e)) / (2 * e), l = Math.hypot(nx_, ny_, 1); return a > 0 ? [nx_ / l, ny_ / l, 1 / l] : [0, 0, 1]; };
    for (const side of [1, -1]) {
      const b0 = pos.length / 3, su = lite ? 8 : 14, sv = lite ? 8 : 14;
      for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) {
        const d = i / su, vv = j / sv - 0.5, x = px + d * len, y = py + vv * len;
        const rd = Math.max(0, d - (p.root || 0)); pecRoot.push([pos.length / 3, U(x), V(y), 1 - THREE.MathUtils.smoothstep(rd, 0.01, 0.2), rn(x, y), side]);
        push(x, y, side * (Math.max(zAt(x, y), zAt(px, py) * 0.9) + 0.0015 + 0.0025 * Math.min(1, rd * 6) + 0.01 * d), (8 + d * 240) / CW, 1 - (896 - vv * 240) / CH, 0, side * (p.root ? Math.max(2.5e-4, (d - p.root) * len) : d * len));   // p.root (clown 2026-12-21): where the fin's real root lies in its box (0..1): it swings from there, not from the box's edge
      }
      for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) {
        const a = b0 + j * (su + 1) + i, b = a + 1, c = a + su + 1, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
  } else for (const side of [1, -1]) {
    const b0 = pos.length / 3, su = 8, sv = 4;
    for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) {
      const d = i / su, vv = j / sv - 0.5;
      const x = px + d * len * 0.9;
      const y = py - d * len * 0.25 + vv * len * 0.75 * (p.spread || 1) * (0.25 + 0.75 * d);
      const z = side * (w0 + d * len * (0.28 - 0.5 * vv * vv));      // cupped: the top and bottom rays curl back toward the body
      push(x, y, z, (8 + d * 240) / CW, 1 - (896 - vv * 240) / CH, 0, side * d * len);
    }
    for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) {
      const a = b0 + j * (su + 1) + i, b = a + 1, c = a + su + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }

  const g = new THREE.BufferGeometry(); if (fanBase) g.userData.fanBase = fanBase;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aFin', new THREE.Float32BufferAttribute(fin, 3));
  g.setAttribute('aPec', new THREE.Float32BufferAttribute(pec, 1));
  g.setAttribute('aPel', new THREE.Float32BufferAttribute(pel, 4));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the centre sheet is edge-on to the sun: tilt its normals upward so fins take light
  const nrm = g.attributes.normal;
  if (mouth) { const R0 = mouth.ring0, n2 = R0.length, r = MO.ring * M; for (let k = 0; k < n2; k += 2) { const a = R0[k], b = r + k / 2, v = [0, 1, 2].map((i) => nrm.array[a * 3 + i] + nrm.array[b * 3 + i]), l = Math.hypot(...v) || 1; nrm.setXYZ(a, v[0] / l, v[1] / l, v[2] / l); nrm.setXYZ(b, v[0] / l, v[1] / l, v[2] / l); }
    for (let k = 1; k < n2; k += 2) { const a = R0[k - 1], b = R0[(k + 1) % n2], v = [0, 1, 2].map((i) => nrm.array[a * 3 + i] + nrm.array[b * 3 + i]), l = Math.hypot(...v) || 1; nrm.setXYZ(R0[k], v[0] / l, v[1] / l, v[2] / l); }   // one shading across the join
    for (let i = 0; i < r; i++) nrm.setXYZ(i, 0, 0, 1); g.userData.mouth = mouth; }
  yield; for (let i = base; i < nrm.count; i++) { const z = nrm.getZ(i) || 1; const s = Math.sign(z); nrm.setXYZ(i, 0, 0.0, s); }
  g.userData.sheetStart = base;
  yield; for (const [i, , , w, n, side] of pecRoot) { const s = nrm.getZ(i) * side < 0 ? -1 : 1, x = n[0] * w, y = n[1] * w, z = side * (n[2] * w + 1 - w), l = Math.hypot(x, y, z); nrm.setXYZ(i, s * x / l, s * y / l, s * z / l); }
  // INTO THE STALK the shell narrows to nothing, so its surface turned edge-on and caught the rim light and sheen: a pale panel with a
  // hard edge at the tail base (seam hunt 2026-11-19). Its shading now eases into the flat sheet's over the last 0.15 BL.
  yield; { const pa = g.attributes.position;
    for (let i = 0; i < (N + 1) * M; i++) { const x = 0.5 - pa.getX(i), t = THREE.MathUtils.smoothstep(x, 0.85, 1.0); if (t <= 0) continue;
      const nz = nrm.getZ(i), sz = nz < 0 ? -1 : 1; let ax = nrm.getX(i) * (1 - t), ay = nrm.getY(i) * (1 - t), az = nz * (1 - t) + sz * t; const l = Math.hypot(ax, ay, az) || 1; nrm.setXYZ(i, ax / l, ay / l, az / l); } }
  // WHERE A FIN IS ATTACHED the shell's top / bottom edge eases its shading into the flat fin sheet's (seam hunt 2026-11-19: the
  // shell's sunlit edge met the unlit sheet in a line along the emperor's soft dorsal); fin-free edges (forehead, chin) keep theirs
  yield; { const pa = g.attributes.position;
    for (let i = 0; i <= N; i++) for (let j = 0; j < M; j++) {
      const k = i * M + j, x = 0.5 - pa.getX(k), c = Math.cos((j + J0) / M * Math.PI * 2), x0 = c >= 0 ? dXL : aXL;
      const t = THREE.MathUtils.smoothstep(Math.abs(c), 0.72, 0.98) * (P && P.bare ? (c < 0 ? THREE.MathUtils.smoothstep(x, P.bare.belly, P.bare.belly + (P.bare.ease || 0.04)) : P.bare.back.reduce((v, r) => v * (1 - THREE.MathUtils.smoothstep(x, r[0] - 0.03, r[0]) * (1 - THREE.MathUtils.smoothstep(x, r[1] - (r[2] || 0), r[1] - (r[2] || 0) + (P.bare.ease || 0.035)))), 1)) : THREE.MathUtils.smoothstep(x, x0 - 0.05 - (spec.finEase || 0), x0 + 0.05 + (spec.finEase || 0))); if (t <= 0) continue;   // bare stretches keep the body's own shading (clown 2026-12-21: sideways normals on the bare belly met in the middle = a flickering dotted line + a pale panel across the band)
      const nz = nrm.getZ(k), sz = nz < 0 ? -1 : 1, ax = nrm.getX(k) * (1 - t), ay = nrm.getY(k) * (1 - t), az = nz * (1 - t) + sz * t, l = Math.hypot(ax, ay, az) || 1;
      nrm.setXYZ(k, ax / l, ay / l, az / l); } }
  // face: triangles that look forward also sample the head-on picture (feathered by how far forward they face)
  yield; if (spec.softBox) { // box-shaped new fish (2026-12-27): the flat front panel met the cheeks in one hard crease = a pale strip down the face. Head normals are averaged with their near neighbours on the same side: it reads as rounded
    const pa = g.attributes.position, H = []; for (let i = 0; i < pa.count; i++) if (0.5 - pa.getX(i) < 0.24 && Math.abs(pa.getZ(i)) > 1e-4) H.push(i);
    const C = new Map(), cell = (i, d = 0) => Math.floor(pa.getX(i) / spec.softBox) + d; for (const i of H) { const c = cell(i); if (!C.has(c)) C.set(c, []); C.get(c).push(i); }
    for (let k = 0; k < 2; k++) { yield; const o = []; for (let q0 = 0; q0 < H.length; q0++) { if (q0 % 150 === 149) yield; const i = H[q0]; o.push((() => { let x = 0, y = 0, z = 0; const nx = nrm.getX(i), ny = nrm.getY(i), nz = nrm.getZ(i); for (const dc of [-1, 0, 1]) for (const j of C.get(cell(i, dc)) || []) { const d = Math.hypot(pa.getX(i) - pa.getX(j), pa.getY(i) - pa.getY(j), pa.getZ(i) - pa.getZ(j)); if (d > spec.softBox || pa.getZ(i) * pa.getZ(j) < 0 || nx * nrm.getX(j) + ny * nrm.getY(j) + nz * nrm.getZ(j) < 0.1) continue; const w = 1 - d / spec.softBox; x += w * nrm.getX(j); y += w * nrm.getY(j); z += w * nrm.getZ(j); } const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; })()); } H.forEach((i, q) => nrm.setXYZ(i, ...o[q])); }
  }
  if (P && (pecRoot.length || (P.face && !P.faceOff))) {
    const F = P.face, face = new Float32Array(nrm.count * 3), pa = g.attributes.position;
    const loftEnd = (N + 1) * M;
    // 2026-11-23 BUG FIX (owner: blue tang "smudged nose", eyes mirrored): the loft's normals point INWARD (its winding; DoubleSide
    // shading flips them back), so 'forward-facing' was never true and NO fish ever showed its head-on picture (aFace weights all 0,
    // measured). The outward sign is taken from the nose ring itself.
    let sgn = 0; for (let i = 0; i < loftEnd; i++) if (0.5 - pa.getX(i) < (mouth ? 0.15 : 0.08)) sgn += nrm.getX(i);
    sgn = sgn < 0 ? -1 : 1;
    for (const [i, u, v, w] of pecRoot) { face[i * 3] = u; face[i * 3 + 1] = v; face[i * 3 + 2] = w; }
    if (F && !P.faceOff) for (let i = 0; i < loftEnd; i++) {
      const z = pa.getZ(i), y = pa.getY(i), nxv = sgn * nrm.getX(i), x = 0.5 - pa.getX(i);
      const w = (spec.sideFirst ? THREE.MathUtils.smoothstep(nxv, 0.12, 0.3) * (1 - THREE.MathUtils.smoothstep(Math.abs(nrm.getZ(i)), spec.sideFirst[0], spec.sideFirst[1])) /* new fish 2026-12-27 (owner: 'a little plastic'): the side picture is 3x sharper than the head-on one, so it keeps every bit of face it sees at under ~2.5x stretch; a short hand-over, no double exposure */ : THREE.MathUtils.smoothstep(nxv, 0.12, 0.45)) * (1 - THREE.MathUtils.smoothstep(x, F.fade ? F.fade[0] : 0.2, F.fade ? F.fade[1] : 0.32));   /* face.fade (clown 2026-12-21): how far back the head-on picture reaches; its white band lay off the side photo's = a yellow patch + green streak on the forehead */   // 2026-11-23 (owner, blue tang head-on: 'smudged nose', eyes mirrored): the side photo's eye wrapped onto the front where the head-on picture was still faint (0.3..0.75): the head-on picture now wins from a 7 deg forward tilt
      face[i * 3] = F.u[0] + F.u[1] * z + F.u[2] * y + (F.u[3] || 0) * x; face[i * 3 + 1] = F.v[0] + F.v[1] * z + F.v[2] * y; face[i * 3 + 2] = EFe && P.back ? w * (1 - eyePaint(i)) : w;
    }
    g.setAttribute('aFace', new THREE.BufferAttribute(face, 3));
  }
  // THE BODY SHELL IS SOLID (owner 2026-11-19: "the yellow one has a hole in front through the forehead"): the loft took the side
  // photo's alpha, whose outline edge fades, so the ridge of the forehead, the snout tip and (seen from above) the back were cut
  // open. Only fins may be see-through; aBody = 1 on the loft tells the shader so.
  yield; { const body = new Float32Array(nrm.count), loftEnd = (N + 1) * M; body.fill(1, 0, loftEnd); body.fill(-1, g.userData.sheetStart, g.userData.sheetStart + (nx + 1) * (ny + 1));
    // aSd: SIGNED distance of a sheet point from the body outline (body lengths, negative inside). Inside, the sheet is hidden
    // (the shell is the body); a per-vertex 0 inside could not tell the forehead ridge, where sheet and shell met and z-fought
    // (a dotted dark line), from a fin base. Interpolated across a cell it is exact to a straight line.
    const sd = new Float32Array(nrm.count), noFin = new Float32Array(nrm.count);
    // where the outline carries NO fin (forehead, snout, chin): only there is the photo's soft rim cut (owner 2026-11-19: the cut along
    // every fin base opened thin gaps near the tail); fin hinges from the trace (models/<id>.json hinges, pelvic)
    const HG = P && P.hinges, dX0 = HG && HG.dorsal ? HG.dorsal.x[0] : 0, aX0 = Math.min(HG && HG.anal ? HG.anal.x[0] : 0, PV && PV.x0 !== undefined ? PV.x0 : 9);
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const x = FX0 + FWk * i / nx, y = -FHk / 2 + FHk * j / ny; let v = 1;
      if (x >= 0 && x <= 1) { const t = top(x), bb = bot(x); v = y > t ? y - t : y < bb ? bb - y : -Math.min(t - y, y - bb); }
      else if (x > 1) v = x - 1;
      if (x > 0.95) v = Math.max(v, 0.001);   // the shell is open at the tail base: the sheet fills the stalk there (else a thin line showed)
      sd[g.userData.sheetStart + j * (nx + 1) + i] = v;
      if (x < 1) noFin[g.userData.sheetStart + j * (nx + 1) + i] = x < 0 || (y > 0 && (P.bare ? P.bare.back.some((r) => x >= r[0] && x <= r[1]) : x < dX0 - 0.005)) || (y <= 0 && x < (P.bare ? P.bare.belly : aX0 - 0.02)) ? 1 : 0;   // P.bare.belly (clown 2026-12-21): the belly carries no centre fin up to here (the anal hinge starts early only to keep the paired pelvics out of the body): a strip of photo hung under the round belly and the middle band jumped there
    }
    // ONE vec3 (body, sd, noFin): WebGL has 16 vertex inputs and the fish with a back skin (aTop) plus aPel hit 17 -> shader failed,
    // those fish vanished (phone tank v65, owner 2026-11-20 "looks like you dropped all my earlier fish")
    const shellNoFin = (i) => { const j = i % M, up = j < M / 4 || j >= 3 * M / 4, ridge = up ? j === 0 || j === M - 1 : j === M / 2 - 1 || j === M / 2, x = 0.5 - g.attributes.position.getX(i), x0 = up ? dXL : aXL; return !ridge || x > 0.97 || (P.bare && (up ? P.bare.back.some((r) => x >= r[0] - 0.03 && x <= r[1] + 0.05) : x < P.bare.belly + 0.05)) ? 1 : 1 - THREE.MathUtils.smoothstep(x, x0, x0 + 0.03); };   // 0 only on the hairline strip between the two flanks along a fin base (water.js drops it there)
    const sheet = new Float32Array(nrm.count * 3); for (let i = 0; i < nrm.count; i++) { sheet[i * 3] = body[i]; sheet[i * 3 + 1] = sd[i]; sheet[i * 3 + 2] = i < loftEnd && P ? shellNoFin(i) : noFin[i]; }
    if (mouth) for (const [i, [w, ins]] of mouth.w) { sheet[i * 3] = 1; sheet[i * 3 + 1] = w; sheet[i * 3 + 2] = 1 + ins; }   // y = share of the jaw's swing, z = 2 inside the mouth, 3 teeth
    g.setAttribute('aSheet', new THREE.BufferAttribute(sheet, 3));   // -1 = the centre sheet: it draws only as fin, outside the body (inside it, it poked out along the forehead ridge as a dark seam)
  }
  // BACK SKIN (tools/top_skin.py, 2026-11-19; owner: from above the side photo's stripes smeared over the back): up-facing body
  // triangles sample the real top-view photo, u = x along the body, v = 0.5 + z / (2 zmax), feathered by how far up they face
  // and faded out over the tail stalk (the top photo's tail base is thin and its fin is not in the picture)
  if (P && P.back) {
    const T = P.back, top3 = new Float32Array(nrm.count * 3), pa = g.attributes.position, loftEnd = (N + 1) * M;
    for (let i = 0; i < loftEnd; i++) {
      const x = 0.5 - pa.getX(i), z = pa.getZ(i), ny = -nrm.getY(i), nz = Math.abs(nrm.getZ(i));   // the loft's stored normals point INWARD (x mirrored by 0.5 - x; DoubleSide lights it): up-facing = -y
      top3[i * 3] = Math.min(1, Math.max(0, x / (T.len || 1))); top3[i * 3 + 1] = 0.5 + z / (2 * T.zmax);
      top3[i * 3 + 2] = THREE.MathUtils.smoothstep(ny - nz, spec.sideFirst ? 0.3 : 0.0, spec.sideFirst ? 0.62 : 0.85) * (T.from ? THREE.MathUtils.smoothstep(x, T.from[0], T.from[1]) * (T.to ? 1 - THREE.MathUtils.smoothstep(x, T.to[0], T.to[1]) : 1) : 1)   /* back.from (clown 2026-12-21): start behind the head band, whose edge curves differently in the two pictures (a notch in the band seen from the side) */   /* wide soft hand-over, the top photo mostly along the spine: a narrow one drew a diagonal seam where the two photos' patterns differ (emperor, clown; 2026-11-19 seam hunt) */   /* each bit of skin takes the photo that saw it more face-on: the top photo only where the surface faces more up than sideways (owner 2026-11-19: 'a horizontal line across the side' = the old ny 0.12-0.45 band reached down the flank, which the side photo shows better) */ * (1 - THREE.MathUtils.smoothstep(x, 0.86, 0.98));
    }
    if (spec.sideFirst && P.eye) for (let i = 0; i < loftEnd; i++) top3[i * 3 + 2] *= EFe ? THREE.MathUtils.smoothstep(Math.hypot(0.5 - pa.getX(i) - EFe.x, pa.getY(i) - EFe.y, Math.abs(pa.getZ(i)) - EFe.z) / EFe.r, 1.15, 1.6) : THREE.MathUtils.smoothstep(Math.hypot(0.5 - pa.getX(i) - P.eye.x, pa.getY(i) - P.eye.y) / P.eye.r, 1.5, 2.6);   // the top view's own painted eye bulge showed as a coloured smear over the real eye (tuskfish)
    if (EFe) for (let i = 0; i < loftEnd; i++) top3[i * 3 + 2] = Math.max(top3[i * 3 + 2], eyePaint(i));
    // FLAT LID (2026-12-29, owner: 'fix the cowfish back it is smudged'): a boxy fish's top is ONE wide panel between its two ridge lines. A ridge point's shading normal is shared with the flank, so over the eyes and
    // behind the hump it read as 'sideways', and the whole panel fell back to the side picture's last row, dragged across the back. The panel is seen face-on from above and from nowhere else: always the top picture, down to the tail stalk
    if (P.boxy) for (let i = 0; i < loftEnd; i++) { const j = i % M; if (j !== 0 && j !== M - 1) continue; const x = 0.5 - pa.getX(i); top3[i * 3 + 2] = Math.max(top3[i * 3 + 2], THREE.MathUtils.smoothstep(x, 0.075, 0.1) * (1 - THREE.MathUtils.smoothstep(x, 0.95, 1.0))); }
    if (P.wrap) for (let i = 0; i < loftEnd; i++) top3[i * 3 + 2] *= 1 - THREE.MathUtils.smoothstep(-nrm.getX(i), 0.3, 0.6);   // a steep flat face (boxfish) belongs to the head-on picture: seen from above it is one pixel deep
    // FOREHEAD (T.brow, tools/brow_skin.py, 2026-12-23; owner: "odd blotch between their eyes"): the side photo sees the forehead edge-on and its last pixels were stretched
    // across it; the picture's own alpha says where the head-on photo covers, so here the upper half of the head simply lets it through. T.len = head-only picture (no back in it)
    if (T.brow) { const B = T.brow; for (let i = 0; i < loftEnd; i++) { const x = 0.5 - pa.getX(i), up = (i % M) < M / 4 || (i % M) >= 3 * M / 4 ? 1 : 0;
top3[i * 3 + 2] = T.len ? up * (x <= T.len ? 1 : 0) : x < B[3] ? up : top3[i * 3 + 2] * THREE.MathUtils.smoothstep(x, B[3] + 0.015, B[3] + 0.07); } }
    if (T.brow && mouth) { let n = 0; const S = spec.mouth.seg; for (const [i, [, ins]] of mouth.w) { const k = n++ % S;   // the muzzle in front of the loft is the mouth piece: the forehead runs on over its upper half (inside of the mouth: never)
      top3[i * 3] = Math.max(0, (0.5 - pa.getX(i)) / (T.len || 1)); top3[i * 3 + 1] = 0.5 + pa.getZ(i) / (2 * T.zmax);   // EVERY vertex gets its place in the picture, covered or not: left at 0, the picture's centre stripe was squeezed into the gap on one side (yellow line at the French's mouth corner)
      top3[i * 3 + 2] = !ins && Math.cos((k / 2 + 0.5) / M * Math.PI * 2) > 1e-6 ? 1 : 0; } }
    g.setAttribute('aTop', new THREE.BufferAttribute(top3, 3));
  }
  return g;
}

export function fishTextures(spec, renderer) {
  const { color, alpha, bump } = paintFish(spec);
  const map = new THREE.CanvasTexture(color); map.colorSpace = THREE.SRGBColorSpace;
  const alphaMap = new THREE.CanvasTexture(alpha);
  const bumpMap = new THREE.CanvasTexture(bump);
  for (const t of [map, alphaMap, bumpMap]) { t.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
  return { map, alphaMap, bumpMap };
}

// ---------------------------------------------------------------------------------------------
// Per-pixel skins. A species with `pixel: { res, scale, x0, eye, fins(k), body(q, o), fin(id, q, o) }`
// is not drawn with canvas strokes: every pixel asks the species for its colour, and this painter adds
// what makes it read as a fish: overlapping scales (each taking its colour from one point), fin rays,
// skin grain, a wet eye, and a second canvas holding height (red) and roughness (green).
//   q: { fx, fy (body lengths), vn (-1 belly .. 1 back), edge (0 at the outline, 1 well inside) }
//   o: [r, g, b] to fill in, 0..255
export const mixTo = (o, c, t) => { o[0] += (c[0] - o[0]) * t; o[1] += (c[1] - o[1]) * t; o[2] += (c[2] - o[2]) * t; };
export const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];

function paintPixelFish(spec) {
  const P = spec.pixel, K = P.res || 2, W = CW * K, H = CH * K, SK = S * K, rows = FISH_ROWS * K, midK = MID * K;
  const top = makeProfile(spec.top), bot = makeProfile(spec.bot);
  const mk = (blur) => {
    const c = document.createElement('canvas'); c.width = W; c.height = rows; const x = c.getContext('2d', { willReadFrequently: true });
    if (blur) x.filter = `blur(${blur.toFixed(1)}px)`;
    x.setTransform(SK, 0, 0, -SK, -FX0 * SK, midK); x.lineJoin = 'round'; x.fillStyle = '#fff'; return x;
  };
  const cover = (draw, blur) => {
    const x = mk(blur); draw(makeKit(x, spec, top, bot)); x.fill();
    const d = x.getImageData(0, 0, W, rows).data, o = new Uint8Array(W * rows);
    for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 3];
    return o;
  };
  const fins = P.fins(makeKit(mk(0), spec, top, bot));
  const bodyC = cover((k) => k.bodyPath()), bodyB0 = cover((k) => k.bodyPath(), 0.03 * SK);
  const finB = P.softFin ? cover((k) => k.bodyPath(), 0.06 * SK) : null;     // softFin: the body outline includes the scaled dorsal/anal fins; its rim (behind x = softFin) is painted as fin
  // fins that carry scales (angelfish) read as part of the body, so the body's outline shading runs around both
  const bodyB = fins.some((f) => f.scaled) ? cover((k) => { for (const f of fins) if (f.scaled) { k.path(f.pts, f.sharp); k.ctx.fill(); } k.bodyPath(); }, 0.03 * SK) : bodyB0;
  for (const f of fins) { f.c = cover((k) => k.path(f.pts, f.sharp)); f.e = cover((k) => k.path(f.pts, f.sharp), (f.band || 0.02) * SK); }

  const color = document.createElement('canvas'); color.width = W; color.height = H;
  const ctx = color.getContext('2d');
  const img = ctx.createImageData(W, H), o = img.data;
  const bump = document.createElement('canvas'); bump.width = W; bump.height = H;
  const bctx = bump.getContext('2d'), bimg = bctx.createImageData(W, H), bd = bimg.data;
  for (let i = 0; i < bd.length; i += 4) { bd[i] = 128; bd[i + 1] = 128; bd[i + 3] = 255; }

  const colTop = new Float32Array(W), colBot = new Float32Array(W);
  for (let x = 0; x < W; x++) { const fx = Math.min(1, Math.max(0, x / SK + FX0)); colTop[x] = top(fx); colBot[x] = bot(fx); }
  const hash = (a, b) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const PULL = P.pull === undefined ? 0.32 : P.pull, sz = (P.scale || 0.013) * SK, rowH = sz * 0.8, RAD = sz * 0.64, x0 = P.x0 === undefined ? 0.26 : P.x0, E = P.eye;
  const q = { fx: 0, fy: 0, vn: 0, edge: 0, dh: 0 }, cb_ = [0, 0, 0], cf_ = [0, 0, 0];
  // scales overlap like shingles: of all the discs covering a pixel, the one nearest the head is on top
  const L = { d: 0, e: 0, c: 0, x: 0, y: 0, h: 0 };
  const lattice = (x, y) => {
    const row = Math.floor(y / rowH); let bx = 1e9, by = 0, bd2 = 0, bh = 0, nx = 0, ny = 0, nd = 1e9;
    for (let dr = -1; dr <= 1; dr++) {
      const r = row + dr, off = (r & 1) * 0.5, c0 = Math.floor(x / sz - off);
      for (let dc = -1; dc <= 1; dc++) {
        const cx = (c0 + dc + 0.5 + off) * sz, cy = (r + 0.5) * rowH, d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (d2 < nd) { nd = d2; nx = cx; ny = cy; }
        if (d2 < RAD * RAD && cx < bx) { bx = cx; by = cy; bd2 = d2; bh = hash(c0 + dc, r); }
      }
    }
    if (bx > 1e8) { bx = nx; by = ny; bd2 = nd; }
    L.d = Math.min(1, Math.sqrt(bd2) / RAD); L.e = sstep(0.8, 1.0, L.d); L.c = sstep(0.25, 0.75, L.d) * (1 - L.e);
    L.x = bx + RAD * 0.45; L.y = by; L.h = bh;
  };

  for (let y = 0; y < rows; y++) {
    const fy = (midK - y) / SK;
    for (let x = 0; x < W; x++) {
      const idx = y * W + x, cb = bodyC[idx];
      let fi = null, cf = 0;
      if (cb < 255) for (const f of fins) if (f.c[idx] > cf) { cf = f.c[idx]; fi = f; }
      if (!cb && !cf) continue;
      const fx = x / SK + FX0, j = idx * 4;
      let hgt = 128, rough = 128, fa = 0;
      const grain = (vnoise(x * 0.55, y * 0.55) - 0.5);

      if (fi) {           // ---- fin: rays fanning from a point inside the body, thin membrane between them
        q.edge = Math.max(0, (fi.e[idx] - 127.5) / 127.5); q.vn = 0;
        const ks = (fi.scaled || 0) * sstep(0.45, 0.97, q.edge);     // scales on the fin, fading out toward its margin
        let sm = 1; q.fx = fx; q.fy = fy;
        if (ks > 0) {
          lattice(x, y); q.fx = (x + (L.x - x) * PULL * ks) / SK + FX0; q.fy = (midK - (y + (L.y - y) * PULL * ks)) / SK;
          sm = (1 + (L.h - 0.5) * 0.16 * ks) * (1 + ks * (0.1 * L.c - 0.34 * L.e));
        }
        P.fin(fi.id, q, cf_);
        const dx = fx - fi.focus[0], dy = fy - fi.focus[1], dist = Math.hypot(dx, dy);
        let u = Math.atan2(dy, dx) * fi.rays;
        if (q.edge < 0.8 + (vnoise(u * 0.7, 3) - 0.5) * 0.25) u *= 2;        // rays branch toward the margin
        const fr = u - Math.floor(u), ridge = 1 - sstep(0.07, 0.3, Math.abs(fr - 0.5));
        const seg = ridge * ((dist * 150) % 1 < 0.16 ? 1 : 0);
        const streak = vnoise(u * 2.3, dist * 45);
        const ao = bodyB0[idx] / 255, rk = 1 - ks * 0.85;
        const m = sm * (1 + rk * (-0.17 + 0.21 * ridge - 0.08 * seg)) * (1 + rk * (-0.08 + 0.16 * streak)) * (1 - 0.45 * ao * ao * (1 - (fi.scaled || 0))) * (1 + grain * 0.08);
        cf_[0] *= m; cf_[1] *= m; cf_[2] *= m;
        hgt = (96 + 80 * ridge - 24 * seg) * rk + (128 + 60 * L.d * L.d - 120 * L.e) * (1 - rk); rough = 150 - 45 * ridge * rk - 30 * ks;
        fa = q.edge < 0.035 * (1 - ridge) ? 0 : cf;                             // the margin dips between rays
      }

      if (cb) {           // ---- body
        const ct = colTop[x], cbt = colBot[x], half = Math.max(0.01, (ct - cbt) / 2);
        let k = (P.headScale || 0) * sstep(0.04, 0.1, fx) + (1 - (P.headScale || 0)) * sstep(x0 - 0.03, x0 + 0.07, fx), qx = x, qy = y, e = 0, c = 0, jit = 1, glint = 0, d = 0;
        let de = 9; if (E) { de = Math.hypot(fx - E.x, fy - E.y) / E.r; k *= sstep(1.5, 2.3, de); }
        let kf = 0; if (finB) { kf = sstep(0.62, 0.15, (finB[idx] - 127.5) / 127.5) * sstep(P.softFin, P.softFin + 0.2, fx) * (1 - sstep(0.93, 0.99, fx) * sstep(0.1, 0.05, Math.abs(fy))); k *= 1 - 0.75 * kf; }
        if (k > 0) {
          lattice(x, y); d = L.d; e = L.e; c = L.c;
          qx = x + (L.x - x) * PULL * k; qy = y + (L.y - y) * PULL * k;
          jit = 1 + (L.h - 0.5) * 0.16 * k; glint = (L.h > 0.8 ? (L.h - 0.8) * 5 : 0) * c * k;
        }
        q.fx = qx / SK + FX0; q.fy = (midK - qy) / SK; q.vn = Math.max(-1, Math.min(1, (q.fy - (ct + cbt) / 2) / half));
        q.edge = Math.max(0, (bodyB[idx] - 127.5) / 127.5);
        q.dh = 0; P.body(q, cb_);
        let m = 1 + grain * 0.1 + (vnoise(x * 0.05 + 40, y * 0.07) - 0.5) * 0.12 + (vnoise(x * 0.012, y * 0.02 + 90) - 0.5) * 0.1;
        m *= jit * (1 + k * (0.1 * c - 0.34 * e));
        m *= 1 - 0.12 * sstep(0.35, 1, q.vn);                         // darker along the back
        m *= 0.8 + 0.2 * sstep(0, 0.6, q.edge);                       // the body turns away at its outline
        hgt = 128 + k * (60 * d * d - 120 * e) + grain * 14 * (1 - k) + q.dh; rough = 112 + k * (38 * e - 26 * c);
        if (kf > 0) {        // fin rim: soft rays instead of scales
          let u = Math.atan2(fy, fx - 0.45) * 64; if (kf > 0.6) u *= 2;
          const fr = u - Math.floor(u), ridge = 1 - sstep(0.07, 0.3, Math.abs(fr - 0.5));
          m *= 1 + kf * (0.14 * ridge - 0.08); hgt += kf * (46 * ridge - 18); rough += kf * 26;
        }
        const g = glint * 30;
        cb_[0] = cb_[0] * m + g; cb_[1] = cb_[1] * m + g; cb_[2] = cb_[2] * m + g * 1.15;
        if (de < 1.45) {    // ---- eye: dark socket ring, fibrous iris, pupil with a thin bright rim, catchlights
          const ea = Math.atan2(fy - E.y, fx - E.x);
          const sock = sstep(1.45, 1.05, de); cb_[0] *= 1 - 0.55 * sock; cb_[1] *= 1 - 0.55 * sock; cb_[2] *= 1 - 0.5 * sock;
          if (de < 1.06) {
            const inE = 1 - sstep(0.98, 1.06, de), fib = vnoise(ea * 9, de * 5) * 0.6 + vnoise(ea * 23 + 7, de * 9) * 0.4;
            const ir = [0, 0, 0]; ir[0] = E.iris[0]; ir[1] = E.iris[1]; ir[2] = E.iris[2];
            mixTo(ir, E.iris2 || [20, 14, 10], 0.25 + 0.6 * fib);
            const limb = 1 - 0.75 * sstep(0.72, 1.0, de); ir[0] *= limb; ir[1] *= limb; ir[2] *= limb;
            mixTo(ir, E.rim || [236, 196, 96], (1 - sstep(0.0, 0.07, Math.abs(de - 0.55))) * 0.85);
            mixTo(ir, [3, 4, 6], 1 - sstep(0.47, 0.53, de));
            const h1 = Math.hypot(fx - E.x + E.r * 0.27, fy - E.y - E.r * 0.3) / E.r, h2 = Math.hypot(fx - E.x - E.r * 0.3, fy - E.y + E.r * 0.33) / E.r;
            mixTo(ir, [255, 255, 255], (1 - sstep(0.09, 0.2, h1)) * 0.95); mixTo(ir, [190, 215, 255], (1 - sstep(0.05, 0.3, h2)) * 0.28);
            mixTo(cb_, ir, inE); hgt = 128; rough += (10 - rough) * inE;
          }
        }
      }

      const t = cb / 255;
      if (fi && cb) { mixTo(cf_, cb_, t); o[j] = cf_[0]; o[j + 1] = cf_[1]; o[j + 2] = cf_[2]; }
      else if (cb) { o[j] = cb_[0]; o[j + 1] = cb_[1]; o[j + 2] = cb_[2]; }
      else { o[j] = cf_[0]; o[j + 1] = cf_[1]; o[j + 2] = cf_[2]; }
      o[j + 3] = Math.max(cb, fa);
      bd[j] = hgt; bd[j + 1] = rough;
    }
  }
  if (P.pec) {          // pectoral fin: a fan of rays from a point ahead of the base; ray tips stand a little proud of the membrane
    const PS = 240 * K, ox = 8 * K, oy = 896 * K, pc = P.pec, c = [0, 0, 0];
    for (let y = Math.floor(oy - PS * 0.5); y < oy + PS * 0.5; y++) for (let x = ox; x < ox + PS * 1.03; x++) {
      const px = (x - ox) / PS, py = (oy - y) / PS, ax = px + 0.8, a = Math.atan2(py, ax), r = Math.hypot(ax, py);
      const u = (a + 0.3) / 0.6 * pc.rays, fr = u - Math.floor(u), ridge = 1 - sstep(0.1, 0.36, Math.abs(fr - 0.5));
      const R = 1.78 - 2.2 * (a - 0.05) * (a - 0.05) + 0.03 * ridge;
      const ain = Math.min(sstep(0.3, 0.285, Math.abs(a)), sstep(R, R - 0.012, r));
      if (ain <= 0.02) continue;
      const t = Math.max(0, (r - 0.8) / (R - 0.8)), j = (y * W + x) * 4;
      c[0] = pc.base[0]; c[1] = pc.base[1]; c[2] = pc.base[2];
      mixTo(c, pc.tip, sstep(0.05, 0.75, t)); mixTo(c, pc.ray, ridge * (0.25 + 0.4 * t));
      const m = (1 + (vnoise(u * 2.1, r * 40) - 0.5) * 0.2) * (1 - 0.1 * ridge * ((r * 60) % 1 < 0.15 ? 1 : 0));
      o[j] = c[0] * m; o[j + 1] = c[1] * m; o[j + 2] = c[2] * m; o[j + 3] = 255 * ain;
      bd[j] = 100 + 70 * ridge; bd[j + 1] = 150 - 30 * ridge;
    }
  }
  ctx.putImageData(img, 0, 0);
  bctx.putImageData(bimg, 0, 0);
  if (!P.pec) paintPectoral(ctx, spec, K);

  const alpha = document.createElement('canvas'); alpha.width = W; alpha.height = H;
  const a = alpha.getContext('2d');
  a.drawImage(color, 0, 0);
  a.globalCompositeOperation = 'source-in'; a.fillStyle = '#fff'; a.fillRect(0, 0, W, H);
  a.globalCompositeOperation = 'destination-over'; a.fillStyle = '#000'; a.fillRect(0, 0, W, H);
  const copy = document.createElement('canvas'); copy.width = W; copy.height = H;
  copy.getContext('2d').drawImage(color, 0, 0);
  ctx.globalCompositeOperation = 'destination-over';
  for (const r of [1, 2, 4, 8, 16, 32]) for (let d = 0; d < 8; d++) ctx.drawImage(copy, Math.round(Math.cos(d * 0.7854) * r * K), Math.round(Math.sin(d * 0.7854) * r * K));
  ctx.fillStyle = spec.bleed || '#808080'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';
  return { color, alpha, bump, pixel: true };
}
