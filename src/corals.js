// Reef building blocks: rocks, hard and soft corals, anemones, sponges, sea fans, starfish.
// Every prototype is roughly one unit tall with its base at y = 0. Vertex colours carry the
// shading (pale tips, dark crevices); the hue comes from a per-instance colour.
import { CARPET_RIM, CARPET_RIM_NOTCH } from './coral_carpet_rim.js';
import { carpetSheet, carpetMesh } from './carpet_sheet.js';
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { ELK_TREE } from './coral_elkhorn.js';
import { FAN_H } from './fan_thick.js';
import { fanZ } from './fanclear.js';

const V = THREE.Vector3;
export function rngFrom(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function h3(x, y, z) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), l(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v),
    l(l(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), l(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v), w);
}
export function fbm3(x, y, z, oct = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * noise3(x * f, y * f, z * f); a *= 0.5; f *= 2.03; } return s / (1 - Math.pow(0.5, oct)); }
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

class B {
  constructor() { this.p = []; this.c = []; this.s = []; this.i = []; }
  v(x, y, z, r, g, b, s = 0) { this.p.push(x, y, z); this.c.push(r, g, b); this.s.push(s); return this.p.length / 3 - 1; }
  quad(a, b, c, d) { this.i.push(a, b, c, b, d, c); }
  geo(norm = true, sink = 0.04) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aSway', new THREE.Float32BufferAttribute(this.s, 1));
    g.setIndex(this.i); g.computeVertexNormals();
    return norm ? normalize(g, sink) : g;
  }
}
function normalize(g, sink = 0.04) {
  g.computeBoundingBox(); const bb = g.boundingBox, h = Math.max(bb.max.y - bb.min.y, 1e-3);
  g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); g.scale(1 / h, 1 / h, 1 / h); g.translate(0, -sink, 0);
  g.computeBoundingSphere(); return g;
}

function tube(b, pts, rad, radial, colFn, swayFn, tip = true, flat = null) {
  const n = pts.length, rings = [], up = new V(0, 1, 0), T = new V(), N = new V(), Bv = new V();
  for (let i = 0; i < n; i++) {
    T.subVectors(pts[Math.min(i + 1, n - 1)], pts[Math.max(i - 1, 0)]).normalize();
    N.crossVectors(T, up); if (N.lengthSq() < 0.01) N.set(1, 0, 0); N.normalize(); Bv.crossVectors(T, N);
    const t = i / (n - 1), c = colFn(t), s = swayFn ? swayFn(t, pts[i]) : 0, ring = [];
    for (let j = 0; j < radial; j++) {
      const a = j / radial * Math.PI * 2, ca = Math.cos(a) * (flat ? flat[0] : 1), sa = Math.sin(a) * (flat ? flat[1] : 1);
      ring.push(b.v(pts[i].x + (N.x * ca + Bv.x * sa) * rad[i], pts[i].y + (N.y * ca + Bv.y * sa) * rad[i], pts[i].z + (N.z * ca + Bv.z * sa) * rad[i], c[0], c[1], c[2], s));
    }
    rings.push(ring);
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < radial; j++) b.quad(rings[i][j], rings[i][(j + 1) % radial], rings[i + 1][j], rings[i + 1][(j + 1) % radial]);
  if (tip) {
    const c = colFn(1), e = pts[n - 1], k = rad[n - 1] * 0.8;
    const tv = b.v(e.x + T.x * k, e.y + T.y * k, e.z + T.z * k, c[0], c[1], c[2], swayFn ? swayFn(1, e) : 0);
    for (let j = 0; j < radial; j++) b.i.push(rings[n - 1][j], rings[n - 1][(j + 1) % radial], tv);
  }
}

function branching(seed, o) {
  const rng = rngFrom(seed), b = new B();
  const rec = (p, dir, len, rad, depth) => {
    const pts = [p.clone()], rr = [rad], d = dir.clone(); let q = p.clone();
    for (let s = 1; s <= 3; s++) {
      d.add(new V((rng() - 0.5) * o.wob, (rng() - 0.3) * o.wob * o.up, (rng() - 0.5) * o.wob)).normalize();
      q = q.clone().addScaledVector(d, len / 3); pts.push(q); rr.push(rad * (1 - 0.32 * s / 3) * (0.82 + rng() * 0.36));
    }
    const tipB = depth === 0;
    tube(b, pts, rr, o.radial, (t) => {
      const h = (o.depth - depth + t) / (o.depth + 1), c = 0.7 + 0.3 * h;
      return tipB && t > 0.6 ? [1, 1, 0.96] : [c, c, c * 0.97];
    }, null, true, o.flat);
    if (depth > 0) {
      const n = o.kids + (rng() < o.extra ? 1 : 0);
      for (let k = 0; k < n; k++) {
        const nd = d.clone().add(new V((rng() - 0.5) * o.spread, (rng() - 0.2) * o.spread * o.up, (rng() - 0.5) * o.spread)).normalize();
        rec(q, nd, len * o.decay, rad * 0.7, depth - 1);
      }
    }
  };
  for (let i = 0; i < o.trunks; i++) {
    const a = i / o.trunks * 6.283 + rng();
    rec(new V(Math.cos(a) * 0.05, -0.04, Math.sin(a) * 0.05), new V(Math.cos(a) * o.fan, 1, Math.sin(a) * o.fan).normalize(), o.len, o.rad, o.depth);
  }
  return b.geo();
}

function blob(detail, fn, sink = 0.04, squash = 1) {
  let g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute('uv'); g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-4);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), d = new V();
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i).normalize(); const r = fn(d);
    p.setXYZ(i, d.x * r.r, d.y * r.r * squash, d.z * r.r); col.set(r.c, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSway', new THREE.BufferAttribute(new Float32Array(p.count), 1));
  g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
function cells(seed, n) { const rng = rngFrom(seed), pts = []; for (let i = 0; i < n; i++) { const z = rng() * 2 - 1, a = rng() * 6.283, r = Math.sqrt(1 - z * z); pts.push(new V(r * Math.cos(a), z, r * Math.sin(a))); } return pts; }
function f1f2(d, pts) { let a = 9, b = 9; for (const p of pts) { const l = d.distanceToSquared(p); if (l < a) { b = a; a = l; } else if (l < b) b = l; } return [Math.sqrt(a), Math.sqrt(b)]; }

function rock(seed) {
  const pits = cells(seed, 110), o = seed * 7.13;
  return blob(11, (d) => {
    const n = fbm3(d.x * 1.3 + o, d.y * 1.3, d.z * 1.3), n2 = fbm3(d.x * 4.2, d.y * 4.2 + o, d.z * 4.2), n3 = fbm3(d.x * 11, d.y * 11, d.z * 11 + o, 2);
    const [a] = f1f2(d, pits), pit = 1 - ss(0.01, 0.13, a);
    const rid = 1 - Math.abs(fbm3(d.x * 2.6 + o, d.y * 2.6 + 5, d.z * 2.6) * 2 - 1);
    const r = 0.66 + 0.42 * n + 0.22 * n2 + 0.2 * rid * rid + 0.14 * n3 - 0.22 * pit;
    let k = (0.5 + 0.5 * n2) * (0.35 + 0.65 * ss(0, 0.15, a)) * (0.8 + 0.4 * n3) * (0.8 + 0.3 * rid);
    let c = [0.62 * k, 0.58 * k, 0.53 * k];
    const cor = ss(0.6, 0.7, fbm3(d.x * 3.4 + 9 + o, d.y * 3.4, d.z * 3.4)) * 0.8;
    c = [c[0] + (0.6 * k - c[0]) * cor, c[1] + (0.42 * k - c[1]) * cor, c[2] + (0.6 * k - c[2]) * cor];
    const alg = ss(0.55, 0.7, fbm3(d.x * 3 + 40, d.y * 3 + o, d.z * 3)) * ss(0.1, 0.7, d.y);
    c = [c[0] + (0.32 * k - c[0]) * alg, c[1] + (0.5 * k - c[1]) * alg, c[2] + (0.3 * k - c[2]) * alg];
    return { r, c };
  });
}
function bubble() {
  const pts = cells(11, 90);
  return normalize(blob(8, (d) => {
    const [a, b] = f1f2(d, pts), e = ss(0, 0.11, b - a), dome = Math.sqrt(Math.max(0, 1 - Math.pow(a / 0.3, 2)));
    const k = 0.5 + 0.5 * e * (0.6 + 0.4 * dome);
    return { r: 0.9 + 0.14 * dome * e, c: [k, k * 0.97, k] };
  }, 0, 0.82), 0.12);
}
function brain() {
  return normalize(blob(9, (d) => {
    const w = fbm3(d.x * 2.1 + 3, d.y * 2.1, d.z * 2.1) * 9 + d.y * 2, g = Math.sin(w * 3.6), ridge = ss(-0.4, 0.5, g);
    const k = 0.42 + 0.58 * ridge;
    return { r: 0.95 + 0.045 * ridge, c: [k, k, k * (0.85 + 0.15 * ridge)] };
  }, 0, 0.78), 0.15);
}
function disc(o) {   // stalk + cap (toadstool leather coral, table coral)
  const b = new B(), R = 40, K = 9;
  tube(b, [new V(0, -0.05, 0), new V(0.02, o.stalk * 0.5, 0), new V(0, o.stalk, 0)], [o.sr * 1.25, o.sr, o.sr * 1.5], 10, (t) => { const c = 0.45 + 0.3 * t; return [c, c, c]; }, null, false);
  for (const layer of [0, 1]) {
    const rings = [];
    for (let k = 0; k <= K; k++) {
      const rho = k / K, ring = [];
      for (let j = 0; j < R; j++) {
        const th = j / R * 6.283, ruf = Math.sin(th * o.lobes + 1) * 0.6 + Math.sin(th * (o.lobes * 2 + 1)) * 0.4;
        const rr = rho * (1 + o.edge * 0.25 * ruf * rho);
        const y = o.stalk + o.dome * (1 - rho * rho) + o.ruffle * rho * rho * ruf - layer * (0.05 + 0.03 * (1 - rho));
        const c = layer ? 0.4 : 0.62 + 0.38 * rho - 0.15 * Math.pow(1 - rho, 4);
        ring.push(b.v(Math.cos(th) * rr, y, Math.sin(th) * rr, c, c, c, o.sway * rho * rho));
      }
      rings.push(ring);
    }
    for (let k = 0; k < K; k++) for (let j = 0; j < R; j++) b.quad(rings[k][j], rings[k][(j + 1) % R], rings[k + 1][j], rings[k + 1][(j + 1) % R]);
  }
  const g = b.geo(false); g.scale(1, 1, 1); g.computeBoundingSphere(); return g;
}
function tubes() {
  const rng = rngFrom(5), b = new B();
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * 6.283 + rng(), h = 0.45 + rng() * 0.55, lean = 0.12 + rng() * 0.2, r0 = 0.07 + rng() * 0.04, bx = Math.cos(a) * 0.1, bz = Math.sin(a) * 0.1;
    const pts = [], rad = [];
    for (let s = 0; s <= 5; s++) { const t = s / 5; pts.push(new V(bx + Math.cos(a) * lean * t * t * h * 1.5, t * h, bz + Math.sin(a) * lean * t * t * h * 1.5)); rad.push(r0 * (0.7 + 0.5 * t)); }
    tube(b, pts, rad, 9, (t) => { const c = 0.5 + 0.5 * t; return [c, c, c]; }, null, false);
    // dark throat
    const e = pts[5], d = pts[5].clone().sub(pts[4]).normalize();
    tube(b, [e.clone(), e.clone().addScaledVector(d, -h * 0.5)], [rad[5] * 0.82, rad[5] * 0.5], 9, (t) => { const c = 0.5 - 0.42 * t; return [c, c, c]; }, null, true);
  }
  return b.geo();
}
function anemone() {
  const rng = rngFrom(21), b = new B();
  tube(b, [new V(0, -0.1, 0), new V(0, 0.12, 0), new V(0, 0.22, 0)], [0.42, 0.5, 0.56], 16, () => [0.55, 0.45, 0.4], null, true);
  for (let i = 0; i < 64; i++) {
    const rho = Math.sqrt(rng()) * 0.56, a = rng() * 6.283, bx = Math.cos(a) * rho, bz = Math.sin(a) * rho;
    const out = 0.25 + rho * 1.1, len = 0.42 + rng() * 0.3, pts = [], rad = [];
    for (let s = 0; s <= 4; s++) { const t = s / 4; pts.push(new V(bx + Math.cos(a) * out * len * t * t * 0.7, 0.2 + len * t * (1 - 0.15 * t * out), bz + Math.sin(a) * out * len * t * t * 0.7)); rad.push(s === 4 ? 0.04 : 0.033 - 0.008 * t); }
    tube(b, pts, rad, 4, (t) => t > 0.8 ? [1, 0.72, 0.9] : [0.55 + 0.35 * t, 0.55 + 0.35 * t, 0.5 + 0.3 * t], (t) => t * t * 1.6, true);
  }
  return b.geo(true, 0.02);
}
function cup() {
  const b = new B(), R = 44, K = 10;
  for (const layer of [0, 1]) {
    const rings = [];
    for (let k = 0; k <= K; k++) {
      const t = k / K, ring = [];
      for (let j = 0; j < R; j++) {
        const th = j / R * 6.283, ruf = 1 + 0.1 * t * Math.sin(th * 6 + 2) + 0.05 * t * Math.sin(th * 13);
        const rr = (0.12 + 0.88 * Math.pow(t, 0.75)) * ruf * (layer ? 0.94 : 1), y = 0.62 * Math.pow(t, 1.3) + (layer ? 0.03 : 0);
        const c = layer ? 0.35 + 0.55 * t : 0.5 + 0.5 * t;
        ring.push(b.v(Math.cos(th) * rr, y, Math.sin(th) * rr, c, c, c, 0));
      }
      rings.push(ring);
    }
    for (let k = 0; k < K; k++) for (let j = 0; j < R; j++) b.quad(rings[k][j], rings[k][(j + 1) % R], rings[k + 1][j], rings[k + 1][(j + 1) % R]);
  }
  const g = b.geo(false); g.translate(0, -0.03, 0); g.computeBoundingSphere(); return g;
}
function whips() {
  const rng = rngFrom(33), b = new B();
  for (let i = 0; i < 9; i++) {
    const a = rng() * 6.283, h = 0.5 + rng() * 0.5, lean = 0.1 + rng() * 0.25, bx = Math.cos(a) * 0.08 * rng(), bz = Math.sin(a) * 0.08 * rng(), pts = [], rad = [];
    for (let s = 0; s <= 7; s++) { const t = s / 7; pts.push(new V(bx + Math.cos(a) * lean * t * t + Math.sin(t * 5 + i) * 0.02, t * h, bz + Math.sin(a) * lean * t * t + Math.cos(t * 4 + i) * 0.02)); rad.push(0.022 - 0.01 * t); }
    tube(b, pts, rad, 5, (t) => { const c = 0.55 + 0.45 * t; return [c, c, c]; }, (t) => t * t * 2.2, true);
  }
  return b.geo();
}
function star() {
  const b = new B(), R = 70, K = 6, rings = [];
  for (let k = 0; k <= K; k++) {
    const rho = k / K, ring = [];
    for (let j = 0; j < R; j++) {
      const th = j / R * 6.283, lobe = Math.pow(Math.abs(Math.cos(th * 2.5)), 2.2), rr = rho * (0.2 + 0.8 * lobe);
      const y = 0.13 * Math.pow(1 - rho, 0.8) * (0.45 + 0.55 * lobe) + 0.01;
      const c = 0.7 + 0.3 * lobe * (1 - rho) + (((j * 7 + k * 3) % 5) === 0 ? 0.25 : 0);
      ring.push(b.v(Math.cos(th) * rr, y, Math.sin(th) * rr, c, c, c * 0.9, 0));
    }
    rings.push(ring);
  }
  for (let k = 0; k < K; k++) for (let j = 0; j < R; j++) b.quad(rings[k][j], rings[k][(j + 1) % R], rings[k + 1][j], rings[k + 1][(j + 1) % R]);
  const g = b.geo(false); g.computeBoundingSphere(); return g;
}
function polyp() {
  const b = new B(), R = 7, prof = [[0.0, 0.0, 0.25], [0.75, 0.3, 0.6], [1, 0.42, 1], [0.8, 0.5, 0.95], [0.3, 0.46, 0.5], [0, 0.4, 0.3]], rings = [];
  for (const [r, y, c] of prof) { const ring = []; for (let j = 0; j < R; j++) { const th = j / R * 6.283; ring.push(b.v(Math.cos(th) * r, y, Math.sin(th) * r, c, c, c, 0)); } rings.push(ring); }
  for (let k = 0; k < prof.length - 1; k++) for (let j = 0; j < R; j++) b.quad(rings[k][j], rings[k][(j + 1) % R], rings[k + 1][j], rings[k + 1][(j + 1) % R]);
  const g = b.geo(false); g.computeBoundingSphere(); return g;
}
// Sea fan = the real photo (Annella mollis, Commons "Annella mollis Maldives.JPG", tools/fan_cut.py -> models/coral/fan0.png)
// on one sheet shaped by fanZ() (src/fanclear.js): aspect 772/1024 and the holdfast at u 0.459 measured from the cut; 32 x 40 quads.
// Bend = the old prop's numbers (not measured: no photo shows the fan side-on). One sheet, not 2-3 cards: the photo is one plane
// and cards meeting at a seam break the mesh lines there.
const FAN = { aspect: 772 / 1024, base: 0.459 };
function fan() {
  // DEPTH (2026-11-30): the sheet follows fanZ (src/fanclear.js: bend + broad waves through the face), so it needs a finer grid: 32 x 40.
  const A = FAN.aspect, x0 = -A / 2 + (0.5 - FAN.base) * A, e = 1e-3;
  const nrm = (x, y) => { const dx = (fanZ(x + e, y) - fanZ(x - e, y)) / (2 * e), dy = (fanZ(x, y + e) - fanZ(x, y - e)) / (2 * e), l = Math.hypot(dx, dy, 1); return [-dx / l, -dy / l, 1 / l]; };
  let g = new THREE.PlaneGeometry(A, 1, 32, 40); g.translate((0.5 - FAN.base) * A, 0.5, 0);
  const p = g.attributes.position, sw = new Float32Array(p.count), col = new Float32Array(p.count * 3).fill(1), nA = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, fanZ(x, y)); sw[i] = y * y * 1.4; nA.set(nrm(x, y), i * 3); }
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));   // fanTexture() rows are top-first
  g.setAttribute('aSway', new THREE.BufferAttribute(sw, 1)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nA, 3));
  // THICKNESS (2026-11-25, owner: "give the sea fan some thickness"): thin copies of the sheet (shells) on both sides, each
  // offset along the sheet normal by FAN_SHELLS px (1024 px = fan height) and built only over the cells whose branches are
  // that thick (src/fan_thick.js); the shader (world.js fanMat) drops a shell's pixel where the branch's own half-thickness
  // (models/coral/fan0_h.png, measured from the photo by tools/fan_thick.py) is less than the shell's offset. So every branch
  // is round (trunk ~2-3 cm). aLayer = |offset| px (0 = the photo sheet itself). The fan's own depth is the waves above.
  if (FAN_SHELLS.length) {
    const { gx: GX, gy: GY, cells } = FAN_H;
    const P_ = [], N_ = [], U_ = [], S_ = [], L_ = [], I_ = [], n0 = p.count;
    const P0 = Array.from(p.array), N0 = Array.from(nA), U0 = Array.from(uv.array);
    for (const off of FAN_SHELLS) for (const sgn of [1, -1]) for (let cy = 0; cy < GY; cy++) for (let cx = 0; cx < GX; cx++) {
      if (cells[cy][cx] < off) continue;
      const b = n0 + P_.length / 3;
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const u = (cx + i) / GX, v = (cy + j) / GY, x = x0 + u * A, y = 1 - v, [nx, ny, nz] = nrm(x, y), o = sgn * off / FAN_H.px;
        P_.push(x + nx * o, y + ny * o, fanZ(x, y) + nz * o);
        N_.push(nx, ny, nz); U_.push(u, v); S_.push(y * y * 1.4); L_.push(off);
      }
      I_.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
    const ng = new THREE.BufferGeometry(), cnt = n0 + P_.length / 3;
    ng.setAttribute('position', new THREE.Float32BufferAttribute(P0.concat(P_), 3));
    ng.setAttribute('normal', new THREE.Float32BufferAttribute(N0.concat(N_), 3));
    ng.setAttribute('uv', new THREE.Float32BufferAttribute(U0.concat(U_), 2));
    ng.setAttribute('aSway', new THREE.Float32BufferAttribute(Array.from(sw).concat(S_), 1));
    ng.setAttribute('aLayer', new THREE.Float32BufferAttribute(new Array(n0).fill(0).concat(L_), 1));
    ng.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(cnt * 3).fill(1), 3));
    ng.setIndex(Array.from(g.index.array).concat(I_)); g.dispose(); g = ng;
  } else g.setAttribute('aLayer', new THREE.Float32BufferAttribute(new Float32Array(p.count), 1));
  g.translate(0, -0.03, 0); g.computeBoundingSphere(); return g;
}
const FAN_SHELLS = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('fanthick') === '0') ? [] : [1.5, 3, 4.5, 6, 8, 10, 12];   // px; ?fanthick=0 = the old paper sheet

// ---------- photo corals: shape numbers MEASURED from free-licence photos (tools/coral_measure.py) ----------
// Elkhorn coral (Acropora palmata), TRACED from one photo the way the fish are: "CuernoDeAlce JanPaulZegarra", USFWS,
// public domain. tools/coral_measure.py skeletonises the cut-out and writes every branch line with its measured
// half-width (src/coral_elkhorn.js; summary numbers in motion/elkhorn-measure.json, sheet motion/elkhorn.md).
// The photo looks up at the colony, so the layout is its projection; depth is not in the photo.
const ELK = {
  thick: 0.41,   // UNKNOWN: branch thickness / width (flattened branches); old code default 0.7/1.7
  depth: 0.35,   // UNKNOWN: how far the tips spread front-to-back, in colony heights (chosen so the colony is not
                 // paper-flat from the side; no photo found that measures it for an upright colony)
};
function elkhorn() {
  const b = new B(), rng = rngFrom(17), Z = new V(0, 0, 1), T = new V(), N = new V(), Bn = new V(), R = 12;
  const done = [];   // points already built, to find where a branch leaves its parent (and its depth there)
  ELK_TREE.forEach((line, li) => {
    let pts = line.map(([x, y, w]) => ({ p: new V(x, y, 0), w }));
    if (li === 0) pts.unshift({ p: new V(pts[0].p.x, -0.04, 0), w: pts[0].w * 1.1 });   // trunk down to the base
    let z0 = 0;
    if (li > 0) { let bd = 1e9; for (const q of done) { const d = q.p.distanceToSquared(pts[0].p); if (d < bd) { bd = d; z0 = q.p.z; } } }
    const zt = z0 + (rng() - 0.5) * 2 * ELK.depth, L = pts.length - 1;
    pts.forEach((q, i) => { q.p.z = z0 + (zt - z0) * Math.pow(i / Math.max(L, 1), 1.5); });
    const w = pts.map((q, i) => (pts[Math.max(0, i - 1)].w + q.w + pts[Math.min(L, i + 1)].w) / 3);   // 3-point smoothing
    if (li > 0) {   // at the fork the trace's width is the joint's, not the branch's: start at the branch's own width
      let k = 0; while (k < L && pts[k].p.distanceTo(pts[0].p) < w[0]) k++;
      for (let i = 0; i < k; i++) w[i] = Math.min(w[i], w[k]);
    }
    const rings = [];
    pts.forEach((q, i) => {
      T.subVectors(pts[Math.min(L, i + 1)].p, pts[Math.max(0, i - 1)].p).normalize();
      N.copy(Z).addScaledVector(T, -T.dot(Z)).normalize(); Bn.crossVectors(T, N);   // N: thin direction (out of the photo plane)
      const ring = [];
      for (let j = 0; j < R; j++) {
        const a = j / R * 6.283, ca = Math.cos(a) * w[i] * ELK.thick, sa = Math.sin(a) * w[i];
        ring.push(b.v(q.p.x + N.x * ca + Bn.x * sa, q.p.y + N.y * ca + Bn.y * sa, q.p.z + N.z * ca + Bn.z * sa, 1, 1, 1, 0));
      }
      rings.push(ring); done.push(q);
    });
    for (let i = 0; i < L; i++) for (let j = 0; j < R; j++) b.quad(rings[i][j], rings[i][(j + 1) % R], rings[i + 1][j], rings[i + 1][(j + 1) % R]);
    const e = pts[L].p, tv = b.v(e.x + T.x * w[L] * 0.7, e.y + T.y * w[L] * 0.7, e.z + T.z * w[L] * 0.7, 1, 1, 1, 0);   // rounded-off tip
    for (let j = 0; j < R; j++) b.i.push(rings[L][j], rings[L][(j + 1) % R], tv);
  });
  return b.geo();
}

// Carpet anemone (Stichodactyla haddoni). Outline lobes from the top view "Stichodactyla haddoni, Chaloklum"
// (Chaloklum Diving, CC BY 3.0; motion/carpet-top-measure.json), height and fold height from the side view
// "Stichodactyla haddoni, Amphiprion polymnus" (same author; motion/carpet-side-measure.json). Sheet motion/carpet.md.
const CARPET = {
  // 2026-11-11 (shape rebuild): MEASURED from the VIDEO anemone (ref/target/carpet.png, green mask, the camera's 46 deg
  // tilt taken out by the mask's ellipse). It is a ROUND disc (outline 0.89..1.10 R) with ONE radial slit; the old
  // build fed the slit into outline waves and then bent the rim up and down by them, which made a saddle.
  // Outline waves k 3..12 with the slit filled in: [k, amplitude / R, phase].
  harm: [[3, 0.0626, -2.829], [4, 0.0299, 3.072], [5, 0.0221, -2.771], [6, 0.0167, -1.009], [7, 0.006, 1.604], [8, 0.0034, -1.919],
    [9, 0.0061, 1.366], [10, 0.004, 2.701], [11, 0.011, -0.086], [12, 0.0046, 2.408]],
  // POSTURE + PLEATS (STANDING RULE in HANDOFF; anatomy and causes: motion/carpet-anatomy.md). A carpet anemone is an
  // inflated thick sheet on a stalk; its extra rim length goes into a few deep RADIAL PLEATS (mesentery lines pulled
  // down), whose two walls touch (sharp crease). Near the rim a pleat can turn into a FLAP that stands up and leans
  // over its neighbour (the "beak"). Every pleat is real material: the panels between pleats are not stretched.
  // Ranges: CARPET_RANGES below.
  thick: 0.05,           // disc thickness / radius = the crease radius (a fold cannot be sharper than the tissue is thick)
  // second MEASURED animal, the strongly lobed one (top view v014, motion/carpet-top-measure.json, k 3..12 / R).
  // Each reef anemone is grown with wave sizes somewhere between the two real animals and its own random phases.
  lobedAmp: [0.0186, 0.1062, 0.0232, 0.0654, 0.0096, 0.0469, 0.0245, 0.018, 0.0188, 0.0066],
};
const RIM_RC = 0.2, RIM_D = 0.08;   // stalk-top ring radius and mouth depth below the rim plane (x radius): ESTIMATES, same as tools/carpet_rim.py
export const CARPET_KINDS = 0;   // OLD posed animals + tentacle shells (250 k a copy): no longer built (Fable Part 1, 2026-11-16); carpetLight() draws the carpet
// Tentacles (Fable's advice 2026-11-11): the disc is the base; FUR_SHELLS copies of its top and lip, pushed out along
// the normal, are cut by a tentacle map made from REAL tentacle packing (tools/tentacle_map.py on the v009 photo:
// 43 tentacles per tile row). TENT_ACROSS: tentacles across the disc, video measured ~50 (tools/grain.py); 60 = a little
// finer, as Fable advised. Shell height: 2.5% of the disc radius (Fable; tentacles are short).
const TENT_ACROSS = Number(new URLSearchParams(globalThis.location ? location.search : '').get('tents') || 110), TENT_PER_TILE = 42.4, FUR_SHELLS = 14;
export const CARPET_FUR_H = 0.025;   // x disc radius, applied in carpet() to object units
// Ranges each animal's posture is drawn from (see motion/carpet-anatomy.md for where they come from).
const CARPET_RANGES = {
  pleats: [1, 2, 2, 3, 3, 4],   // deep radial pleats per animal
  reachMain: [0.1, 0.3], reach: [0.3, 0.6],   // radius where a pleat starts (main pleat reaches nearly to the mouth)
  wMain: [0.4, 0.9], w: [0.1, 0.35],          // material taken by the pleat at the rim, x radius
  flapOdds: 0.5, flipAt: [0.45, 0.8],         // chance that a pleat turns into a standing flap, and where
  lean: [0.2, 1.0], hook: [0, 1.2],           // flap lean over the next lobe, and tip curl (rad)
  open: [0.02, 0.12],                         // gap between the two lobes at the rim, x radius
  fade: [0, 0.7],                             // how much a fold/flap lowers toward the rim (its material opens the gap)
  bowl: [-0.15, 0.15], bulge: [0, 0.06], wob: [0, 0.05],   // funnel up/down, lobes bulging, rim outline wobble
};
// One animal's posture. Pleat: th (angle), reach (radius where it starts), W (material width at the rim, x radius),
// flipAt (radius where the down-fold turns into an up-standing flap; > 1 = never), lean (rad, toward the next lobe),
// hook (curl of the flap tip, rad), open (gap between the lobes at the rim, x radius), side (+1/-1: lean direction).
function carpetPose(rng) {
  const rr = (r) => r[0] + rng() * (r[1] - r[0]), Rg = CARPET_RANGES;
  const n = Rg.pleats[(rng() * Rg.pleats.length) | 0], pleats = [], th0 = rng() * 6.283;
  for (let i = 0; i < n; i++) {
    const main = i === 0;
    pleats.push({ th: th0 + i * 6.283 / n + (rng() - 0.5) * 1.2 / n, reach: rr(main ? Rg.reachMain : Rg.reach), W: rr(main ? Rg.wMain : Rg.w),
      flipAt: rng() < Rg.flapOdds * (main ? 1 : 0.4) ? rr(Rg.flipAt) : 9, lean: rr(Rg.lean), hook: rr(Rg.hook),
      open: rr(Rg.open) * (main ? 1 : 0.5), fade: rr(Rg.fade), side: rng() < 0.5 ? 1 : -1 });
  }
  return { bowl: rr(Rg.bowl), bulge: rr(Rg.bulge), wob: rr(Rg.wob), wobPh: rng() * 6.283, pleats };
}
// ?cpose=<json> replaces animal 0's posture (hand-set capability test against the target, STANDING RULE step 4)
const CARPET_POSE0 = (() => { try { const q = globalThis.location && new URLSearchParams(location.search).get('cpose'); const p = q ? JSON.parse(q) : null;
  if (p && p.rim === 'target') { p.rim = CARPET_RIM; p.notch = CARPET_RIM_NOTCH; } return p; } catch (e) { return null; } })();
function carpet(seed = 0, pose = null) {
  const rng = rngFrom(1000 + seed * 7919), A = pose || carpetPose(rng);
  const b = new B(), K = 28, LIP = 7, NPAN = 40, NPL = 34, t = CARPET.thick;
  // radial brightness MEASURED in the video (green mask, luminance by distance from the rim), relative to the brightest band
  const prof = (rho) => { const q = 1 - rho, P = [[0, 0.92], [0.05, 0.92], [0.175, 1.0], [0.375, 0.87], [0.75, 0.68], [1, 0.68]];
    for (let i = 1; i < P.length; i++) if (q <= P[i][0]) { const f = (q - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f; } return 0.68; };
  const tuv = [], shell = [], uvk = TENT_ACROSS / TENT_PER_TILE / 2;
  const V3 = (x, y, z, c, u, v, sh) => { tuv.push(u * uvk, v * uvk); shell.push(sh); return b.v(x, y, z, c, c, c, 0); };
  const norm = (a) => ((a % 6.283) + 6.283) % 6.283;
  const PL = (A.pleats || []).map((p) => ({ ...p, th: norm(p.th) })).sort((p, q) => p.th - q.th);
  const np = PL.length;
  // the funnel the panels lie on: mouth low in the middle, bowl up (+) or draped down (-), each lobe bulging a little
  const rimR = (th) => 1 + A.wob * (Math.sin(3 * th + A.wobPh) + Math.sin(5 * th + 2 * A.wobPh)) * 0.5;
  const funnel = (rho, th, u) => { const r = rho * rimR(th); return new V(Math.cos(th) * r, A.bowl * rho * rho + A.bulge * Math.sin(Math.PI * u) * rho * rho, Math.sin(th) * r); };
  const fnorm = (rho, th) => { const e = 0.01, p = funnel(rho, th, 0), a = funnel(rho, th + e / Math.max(rho, 0.05), 0).sub(p),
    c = funnel(Math.min(1, rho + e), th, 0).sub(funnel(Math.max(0, rho - e), th, 0)); return a.cross(c).normalize(); };
  // one pleat's cross-section at radius rho, in the local frame (x = across, + toward the next lobe; h = along the normal)
  const STEPS = 16, DEEP = 0.16;   // DEEP: room under the disc (column height), x radius; ESTIMATE
  const pleatPts = (p, rho) => {
    const g = Math.max(0, (rho - p.reach) / (1 - p.reach)), w = p.W * Math.pow(g, 1.2);   // material in the fold here
    const r = Math.min(t, w / Math.PI), L0 = Math.max(0, (w - Math.PI * r) / 2);
    const k = (p.flipAt < 2 ? ss(0, 0.08, Math.abs(rho - p.flipAt)) : 1) * (1 - (p.fade || 0) * ss(0.55, 1, rho)) * (1 - 0.85 * ss(0.8, 1, rho)), L = L0 * k;   // at the free rim a fold cannot stay tucked: it opens out   // wall shrinks to 0 where it flips; 'fade' lowers it toward the rim (its material opens the gap)
    const half = p.open * ss(0.6, 1, rho) / 2;                                              // gap between the two lobes near the rim
    const up = rho > p.flipAt, dir = up ? 1 : -1;
    // centre line: down into the body (valley) or up out of it (flap), leaning toward the next lobe, flap tip hooking over
    const cl = [[0, 0, 0]];
    for (let i = 1; i <= STEPS; i++) {
      // a down-fold can only go as deep as the stalk is tall (DEEP): past that it tucks sideways under the next lobe
      const s = i / STEPS, c = cl[i - 1], ang = up ? p.lean + p.hook * s * s : p.lean * 0.3 * s + (Math.PI / 2 - p.lean * 0.3 * s) * ss(DEEP - 0.06, DEEP, -c[1]);
      cl.push([c[0] + p.side * Math.sin(ang) * L / STEPS, c[1] + dir * Math.cos(ang) * L / STEPS, ang]);
    }
    const at = (sv) => { const f = Math.min(STEPS, Math.max(0, sv / Math.max(L, 1e-9) * STEPS)), i0 = Math.min(STEPS - 1, Math.floor(f)), u = f - i0, a = cl[i0], c = cl[i0 + 1];
      return [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, a[2] + (c[2] - a[2]) * u]; };
    const sideA = (ang) => { const tx = p.side * Math.sin(ang), th = dir * Math.cos(ang); return [-dir * th, dir * tx]; };   // unit offset toward lobe A (x < 0 at the root)
    // OPEN V: the walls start 'half' apart at the surface and close to the crease (radius r) at the bottom; the lifted
    // lobe edge can lean OUT over the opening (overA/overB, x radius): the target's beak
    const R2 = r + half, wallOff = (sv, ov) => { const u = Math.min(1, sv / Math.max(L, 1e-9)); return r + half * Math.pow(1 - u, 1.5) - ov * Math.sin(Math.PI * Math.min(1, u / 0.4)) * (1 - u); };
    const ovA = (p.overA || 0) * ss(p.reach, p.reach + 0.3, rho), ovB = (p.overB || 0) * ss(p.reach, p.reach + 0.3, rho);
    const capLen = Math.PI * r, total = 2 * L + capLen, pts = [];
    for (let i = 0; i < NPL; i++) {   // walk the material: wall A, round the tip, wall B back
      const m = i / (NPL - 1) * total; let x, h;
      if (m <= L) { const c = at(m), o = sideA(c[2]), d = wallOff(m, ovA); x = c[0] + o[0] * d; h = c[1] + o[1] * d; }
      else if (m <= L + capLen) { const a = (m - L) / capLen * Math.PI, c = at(L), o = sideA(c[2]), tx = p.side * Math.sin(c[2]), th = dir * Math.cos(c[2]);
        x = c[0] + o[0] * r * Math.cos(a) + tx * r * Math.sin(a); h = c[1] + o[1] * r * Math.cos(a) + th * r * Math.sin(a); }
      else { const c = at(total - m), o = sideA(c[2]), d = wallOff(total - m, ovB); x = c[0] - o[0] * d; h = c[1] - o[1] * d; }
      pts.push([x, h, m]);
    }
    return { pts, w: total, half: R2 };
  };
  // LOBE EDGE LIFT: a lobe can rise toward its edge beside a pleat (the target's left lobe standing up into the 'beak').
  // edgeH: height of that edge at radius rho; edgeFall: how it falls off across the lobe (arc distance d from the edge)
  const edgeH = (prevP, p, rho, side) => { const v = side === 'A' ? (p.liftA || 0) : (p.liftB || 0); if (!v) return 0;
    return v * ss(p.reach, p.reach + 0.3, rho) * (1 - (p.fade || 0) * ss(0.6, 1, rho)); };
  const edgeFall = (p, d) => { const f = 1 - Math.min(1, d / Math.max(p.liftW || 0.3, 1e-3)); return f * f; };
  // the top surface ring by ring: [pleat, panel, pleat, panel ...], the same number of columns on every ring
  const TOP = [], MAT = [];
  if (A.rim) {
    // RIM LOFT (STANDING RULE 2b): the primitive is the rim curve. Each column runs from the stalk-top ring (radius RIM_RC,
    // RIM_D below the rim plane) out to its rim point, leaving the stalk flat (a flared trumpet) and ending at the rim.
    // rim given in trace order; columns must run with the angle (so the top's normal points up): reverse if needed
    const NR = A.rim.length, ccw = (() => { let s2 = 0; for (let i = 0; i < NR; i++) { const p = A.rim[i], q = A.rim[(i + 1) % NR]; s2 += p[0] * q[1] - q[0] * p[1]; } return s2 > 0; })();
    const RP = ccw ? A.rim : A.rim.slice().reverse(), ix = (i) => ccw ? i : NR - 1 - i;
    const nt = A.notch ? (ccw ? A.notch : [NR - A.notch[1], NR - A.notch[0]]) : [NR, NR], J = 192;
    // CURL: [trace index, angle (rad, + = rolls over the top), spread (points)]: the outer part of the radial line rolls
    const curlAt = (f) => { let c = 0; for (const [i, v, w] of (A.curl || [])) { let d = f * NR - ix(i); d -= NR * Math.round(d / NR); c += v * Math.exp(-((d / (w || 2)) ** 2)); } return c; };
    const CL = 0.18;   // the rolled part = outer 18% of each radial line
    const cr1 = (p0, p1, p2, p3, u) => 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
    const rimAt = (f) => { const s = f * NR, i = Math.floor(s), u = s - i, g = (k) => RP[((k % NR) + NR) % NR];
      return [0, 1, 2].map((c) => cr1(g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c], u)); };   // [x, z, h]
    // crest via-point of each rim point (left lobe); others get the middle of their own straight stalk-to-rim line
    const VIA = RP.map((p) => { if (p[4] != null) return [p[4], p[5], p[6]]; const t = Math.atan2(p[1], p[0]);   // no crest: a point ON the
      const P0 = new V(RIM_RC * Math.cos(t), -RIM_D, RIM_RC * Math.sin(t)), P2 = new V(p[0], p[2], p[1]);              // smooth flared curve (no kink)
      const P1 = P0.clone().add(new V(Math.cos(t), 0, Math.sin(t)).multiplyScalar(P2.distanceTo(P0) * 0.3)), u = 0.6;
      const q = P0.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(P1, 2 * u * (1 - u)).addScaledVector(P2, u * u); return [q.x, q.z, q.y]; });
    const viaAt = (f) => { const s = f * NR, i = Math.floor(s), u = s - i, g = (k) => VIA[((k % NR) + NR) % NR];
      return [0, 1, 2].map((c) => cr1(g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c], u)); };
    // stalk angle under each rim point: its plan angle, but carried straight across the notch (must keep going round)
    const plan = RP.map((p) => Math.atan2(p[1], p[0])), sa = plan.slice();
    { const a0 = plan[nt[0] - 1], a1 = a0 + Math.atan2(Math.sin(plan[nt[1] % NR] - a0), Math.cos(plan[nt[1] % NR] - a0));   // the short way, whichever way the trace runs
      for (let i = nt[0]; i < nt[1]; i++) sa[i] = a0 + (a1 - a0) * (i - nt[0] + 1) / (nt[1] - nt[0] + 1); }
    const unw = [sa[0]]; for (let i = 1; i < NR; i++) { let v = sa[i]; while (v < unw[i - 1] - 3.2) v += 6.283; while (v > unw[i - 1] + 3.2) v -= 6.283; unw.push(v); }
    const stalkAt = (f) => { const s = f * NR, i = Math.floor(s) % NR, u = s - Math.floor(s), a = unw[i], b = i + 1 < NR ? unw[i + 1] : unw[0] + 6.283 * Math.sign(unw[NR - 1] - unw[0]); return a + (b - a) * u; };
    for (let k = 0; k <= K; k++) {
      const u = k / K, row = [], mat = [];
      for (let j = 0; j < J; j++) {
        const f = j / J, [rx, rz, rh] = rimAt(f), a = stalkAt(f);
        const P0 = new V(Math.cos(a) * RIM_RC, -RIM_D, Math.sin(a) * RIM_RC), P2 = new V(rx, rh, rz);
        const P1 = P0.clone().add(new V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(P2.distanceTo(P0) * 0.3));   // leaves the stalk flat
        // the column: stalk -> (flat) -> over its crest via-point -> rim; a smooth curve through them by chord length
        const C = viaAt(f), pts = [P0, P1, new V(C[0], C[2], C[1]), P2], cl = [0];
        for (let i = 1; i < 4; i++) cl.push(cl[i - 1] + pts[i].distanceTo(pts[i - 1]) + 1e-6);
        const bez = (t2) => { const L = t2 * cl[3]; let i = 1; while (i < 3 && cl[i] < L) i++;
          const g = (k) => pts[Math.max(0, Math.min(3, k))], w = (L - cl[i - 1]) / (cl[i] - cl[i - 1]);
          const p0 = i - 2 < 0 ? g(0).clone().multiplyScalar(2).sub(g(1)) : g(i - 2), p3 = i + 1 > 3 ? g(3).clone().multiplyScalar(2).sub(g(2)) : g(i + 1);
          return new V(cr1(p0.x, g(i - 1).x, g(i).x, p3.x, w), cr1(p0.y, g(i - 1).y, g(i).y, p3.y, w), cr1(p0.z, g(i - 1).z, g(i).z, p3.z, w)); };
        let q = bez(u); const cv = curlAt(f);
        if (cv && u > 1 - CL) {      // roll the outer part as an arc about the rim's own direction
          const u0 = 1 - CL, B0 = bez(u0), tg = bez(u0 + 0.01).sub(B0).normalize(), ell = bez(1).distanceTo(B0);
          const [ax, az, ah] = rimAt(f + 0.002), [bx, bz, bh] = rimAt(f - 0.002), rt = new V(ax - bx, ah - bh, az - bz).normalize();
          const n = rt.clone().cross(tg).normalize(), sv = (u - u0) / CL * ell, kap = cv / ell;
          q = B0.clone().addScaledVector(tg, Math.sin(kap * sv) / kap).addScaledVector(n, (1 - Math.cos(kap * sv)) / kap);
        }
        row.push(q); const rr0 = RIM_RC + u * (1 - RIM_RC); mat.push([Math.cos(f * 6.283) * rr0, Math.sin(f * 6.283) * rr0]);
      }
      TOP.push(row); MAT.push(mat);
    }
  } else {
  for (let k = 0; k <= K; k++) {
    const rho = Math.max(1e-4, k / K), row = [], mat = [];
    if (!np) { for (let j = 0; j < 96; j++) { const th = j / 96 * 6.283; row.push(funnel(rho, th, 0.5)); mat.push([rho * Math.cos(th), rho * Math.sin(th)]); } }
    else {
      const cs = PL.map((p) => pleatPts(p, rho)); let ms = 0;
      for (let i = 0; i < np; i++) {
        const p = PL[i], c = cs[i], qth = i + 1 < np ? PL[i + 1].th : PL[0].th + 6.283, cq = cs[(i + 1) % np];
        const F = funnel(rho, p.th, 0), Nf = fnorm(rho, p.th), T = new V(-Math.sin(p.th), 0, Math.cos(p.th));
        const hA = edgeH(PL[(i - 1 + np) % np], p, rho, 'A'), hB = edgeH(p, p, rho, 'B');
        for (const [x, h, m] of c.pts) { const bl = hA + (hB - hA) * m / Math.max(c.w, 1e-9), d = m - c.w / 2; row.push(F.clone().addScaledVector(T, x).addScaledVector(Nf, h + bl)); mat.push([rho * Math.cos(p.th) - Math.sin(p.th) * d, rho * Math.sin(p.th) + Math.cos(p.th) * d]); }
        ms += c.w;
        const a0 = p.th + c.half / rho, a1 = Math.max(a0 + 0.01, qth - cq.half / rho);
        const q = PL[(i + 1) % np];
        for (let j = 1; j <= NPAN; j++) { const u = j / (NPAN + 1), th2 = a0 + (a1 - a0) * u, d0 = (th2 - a0) * rho, d1 = (a1 - th2) * rho;
          const h = edgeH(p, p, rho, 'B') * edgeFall(p, d0) + edgeH(q, q, rho, 'A') * edgeFall(q, d1);
          row.push(funnel(rho, th2, u).addScaledVector(fnorm(rho, th2), h)); mat.push([rho * Math.cos(th2), rho * Math.sin(th2)]); }
        ms += (a1 - a0) * rho;
      }
      mat.total = ms;
    }
    TOP.push(row); MAT.push(mat);
  }
  }
  const R_ = TOP[0].length, id = (j) => ((j % R_) + R_) % R_;
  const Nrm = (k, j) => { const kk = Math.max(1, Math.min(K, k)), a = TOP[kk][id(j + 1)].clone().sub(TOP[kk][id(j - 1)]),
    c = TOP[Math.min(K, kk + 1)][id(j)].clone().sub(TOP[Math.max(1, kk - 1)][id(j)]); const n = a.cross(c); return n.lengthSq() < 1e-14 ? new V(0, 1, 0) : n.normalize(); };
  const uvOf = (k, j) => MAT[k][j];   // lobes: their rest position; fold walls: distance from the fold line (no shear between rings)
  const grid = TOP.map((row, k) => row.map((p, j) => { const [u, v] = uvOf(k, j); return V3(p.x, p.y + 0.06, p.z, prof(k / K), u, v, 0); }));
  // rolled lip: half a circle of diameter t from the top rim, outward round the edge, to the underside
  const lip = [grid[K]];
  for (let q = 1; q <= LIP; q++) {
    const ph = q / LIP * Math.PI, row = [];
    for (let j = 0; j < R_; j++) {
      const p = TOP[K][j], n = Nrm(K, j), o = p.clone().sub(TOP[K - 1][j]); o.addScaledVector(n, -o.dot(n)); if (o.lengthSq() < 1e-10) o.set(p.x, 0, p.z); o.normalize();
      const q3 = p.clone().addScaledVector(n, -t * 0.5).addScaledVector(n, t * 0.5 * Math.cos(ph)).addScaledVector(o, t * 0.5 * Math.sin(ph));
      const [u, v] = uvOf(K, j), f = 1 + ph * t * 0.5;
      row.push(V3(q3.x, q3.y + 0.06, q3.z, prof(1), u * f, v * f, 0));
    }
    lip.push(row);
  }
  // underside: the top moved t along its normal (in a fold the two walls' undersides meet, since crease radius >= t),
  // curling in to the short tan column near the middle
  const under = [lip[LIP]];
  for (let k = K - 1; k >= 0; k--) {
    const rho = Math.max(1e-4, k / K), row = [], col = ss(0.0, 0.45, rho);
    for (let j = 0; j < R_; j++) {
      const p = TOP[k][j].clone().addScaledVector(Nrm(k, j), -t), th = Math.atan2(p.z, p.x), base = A.rim ? new V(Math.cos(th) * RIM_RC * 0.8, -RIM_D - 0.3, Math.sin(th) * RIM_RC * 0.8) : new V(Math.cos(th) * 0.22, -0.05, Math.sin(th) * 0.22);
      const q3 = base.lerp(p, col);
      row.push(V3(q3.x, q3.y + 0.06, q3.z, 1, p.x, p.z, -1));   // shell -1 = underside (tan)
    }
    under.push(row);
  }
  const strip = (A, Bb, flip) => { for (let j = 0; j < R_; j++) { const j1 = (j + 1) % R_; if (flip) b.quad(A[j1], A[j], Bb[j1], Bb[j]); else b.quad(A[j], A[j1], Bb[j], Bb[j1]); } };
  for (let k = 0; k < K; k++) strip(grid[k], grid[k + 1], false);
  for (let q = 0; q < LIP; q++) strip(lip[q], lip[q + 1], false);
  const furTris = b.i.length;                       // top + lip triangles come first: these grow tentacles
  const furVerts = (K + 1 + LIP) * R_;
  for (let k = 0; k < under.length - 1; k++) strip(under[k], under[k + 1], false);
  const g = b.geo(true, 0.03);
  g.setAttribute('aTUv', new THREE.Float32BufferAttribute(tuv, 2)); g.setAttribute('aShell', new THREE.Float32BufferAttribute(shell, 1));
  // the shells: top + lip copied FUR_SHELLS times, aShell = level 0..1 (the shader pushes them out along the normal)
  g.computeBoundingBox(); const radius = (g.boundingBox.max.x - g.boundingBox.min.x) / 2;
  const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, idx = g.index.array;
  const fp = [], fn = [], fc = [], fu = [], fs = [], fi = [];
  for (let s = 1; s <= FUR_SHELLS; s++) {
    const off = (s - 1) * furVerts;
    for (let v = 0; v < furVerts; v++) {
      fp.push(P.getX(v), P.getY(v), P.getZ(v)); fn.push(N.getX(v), N.getY(v), N.getZ(v)); fc.push(C.getX(v), C.getY(v), C.getZ(v));
      fu.push(tuv[v * 2], tuv[v * 2 + 1]); fs.push(s / FUR_SHELLS);
    }
    for (let i = 0; i < furTris; i++) fi.push(idx[i] + off);
  }
  const f = new THREE.BufferGeometry();
  f.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); f.setAttribute('normal', new THREE.Float32BufferAttribute(fn, 3));
  f.setAttribute('color', new THREE.Float32BufferAttribute(fc, 3)); f.setAttribute('aTUv', new THREE.Float32BufferAttribute(fu, 2));
  f.setAttribute('aShell', new THREE.Float32BufferAttribute(fs, 1)); f.setAttribute('aSway', new THREE.Float32BufferAttribute(new Float32Array(fs.length), 1));
  f.setIndex(fi); f.computeBoundingSphere(); f.boundingSphere.radius += CARPET_FUR_H * radius;
  f.userData.furH = CARPET_FUR_H * radius; g.userData.furH = CARPET_FUR_H * radius;
  return { base: g, fur: f };
}

// LIGHT CARPET (Fable Part 1, 2026-11-16): the traced-rim sheet (src/carpet_sheet.js, beak flattened), ~1 k triangles,
// skin = the video's own anemone baked onto its uv (tools/carpet_bake.py). carpetL = sheet + mouth + stalk (solid; the
// shader shows the tan underside on back faces), carpetE = the fringe strip past the rim (alpha from the tentacle tile).
// One tier at every distance: nothing to switch, nothing to pop. Disc radius 1, rim plane at y = 0.06.
function carpetLight() {
  const M = carpetMesh(carpetSheet(CARPET_RIM, CARPET_RIM_NOTCH));
  const mk = (m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(m.uv, 2)); if (m.rf) g.setAttribute('aRf', new THREE.Float32BufferAttribute(m.rf, 1)); g.setIndex(m.idx); g.computeVertexNormals(); g.computeBoundingSphere(); return g; };
  return { body: mk(M.body), edge: mk(M.edge) };
}
export function buildPrototypes() {
  const P = {};
  P.rockA = rock(1); P.rockB = rock(2); P.rockC = rock(3);
  P.stag = branching(7, { trunks: 3, depth: 3, kids: 2, extra: 0.45, len: 0.42, rad: 0.05, decay: 0.72, wob: 0.35, up: 1, spread: 1.25, fan: 0.45, radial: 5 });
  P.elk = elkhorn();     // photo coral (measured); old typed version: branching(9, {... flat: [1.7, 0.7] })
  for (let k = 0; k < CARPET_KINDS; k++) { const c = carpet(k, k === 0 ? CARPET_POSE0 : null); P['carpet' + k] = c.base; P['carpetFur' + k] = c.fur; }   // (old, CARPET_KINDS = 0)
  { const c = carpetLight(); P.carpetL = c.body; P.carpetE = c.edge; }
  P.bush = branching(13, { trunks: 7, depth: 2, kids: 3, extra: 0.3, len: 0.3, rad: 0.04, decay: 0.7, wob: 0.5, up: 0.6, spread: 1.5, fan: 0.9, radial: 4 });
  P.bubble = bubble(); P.brain = brain();
  P.leather = disc({ stalk: 0.35, sr: 0.16, dome: 0.1, ruffle: 0.13, lobes: 5, edge: 0.5, sway: 0.5 });
  P.table = disc({ stalk: 0.3, sr: 0.12, dome: -0.04, ruffle: 0.02, lobes: 3, edge: 0.4, sway: 0 });
  P.tubes = tubes(); P.anemone = anemone(); P.cup = cup(); P.whips = whips(); P.star = star(); P.polyp = polyp(); P.fan = fan();
  return P;
}

export const PALETTE = {
  rockA: ['#ffffff', '#e8e2d8', '#d8d0d8'], rockB: ['#ffffff', '#e2dcd0'], rockC: ['#f4f0ea', '#dcd6dc'],
  stag: ['#e0b860', '#ecd45c', '#9a96f0', '#f48cb8', '#96dc6c', '#e8a04c'],
  // ELKHORN TONES (owner 2026-11-18: "why are elks always brown i thought we had other colors" -> "Yes, vary tones"): A. palmata lives only
  // in golden-brown .. yellow-ochre .. orange-tan; MEASURED from 5 real colonies (iNaturalist, CC BY / BY-SA, ref/candidates/elkhorn_inat,
  // tools/elk_tones.py: median coral colour / the skin's, linear) + the skin itself. Picked THROUGH the coral grade (TASTE 56): i30, i33, i41
  // went neon red-orange and are left out. Linear multipliers on the photo skin (may exceed 1). Credits in ref/CREDITS.md.
  elk: [[1, 1, 1], [1.301, 1.102, 0.763], [1.022, 1.22, 1.017], [1.152, 1.202, 0.323], [1.398, 1.098, 0.091], [1.1, 1.207, 0.643]].map(([r, g, b]) => new THREE.Color().setRGB(r, g, b)),
  carpet: ['#ffffff'], carpetFur: ['#ffffff'],
  bush: ['#f6f2e4', '#f8dade', '#f4ecc0', '#dcecf8'],
  bubble: ['#f4b4e4', '#e8c8f8', '#f8c8d4', '#cfe8dc'],
  brain: ['#b84860', '#6cac50', '#c88c3c', '#8c5cac', '#c05a3a'],
  leather: ['#5cd468', '#8cd858', '#48c890', '#d8c470', '#e89cb4'],
  table: ['#c8a868', '#80a8dc', '#d88ca8', '#a8c878'],
  tubes: ['#a450dc', '#f2d230', '#ea6c2a', '#4c8cea', '#e84a8a'],
  anemone: ['#ecdcb4', '#80dc8c', '#d894ec', '#f0a070'],
  cup: ['#eaaaca', '#f2caa2', '#caaaf2', '#f2e2a2'],
  whips: ['#b464e4', '#ea5c5c', '#f2a232', '#f0e060'],
  star: ['#f27c1c', '#ea3c3c', '#3c6cea', '#f2c21c'],
  polyp: ['#b444f4', '#3c8cf4', '#40e4a4', '#f44494', '#f4d444', '#ff7c30', '#60f060'],
  fan: ['#ffffff'],   // the photo's own colour (models/coral/fan0.png, matched to the video); no invented tints
};

// ---------- textures ----------
function canvas(n) { const c = document.createElement('canvas'); c.width = c.height = n; return c; }
function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function sandTexture() {
  const n = 1024, c = canvas(n), x = c.getContext('2d'), rng = rngFrom(99);
  x.fillStyle = '#8f8a7c'; x.fillRect(0, 0, n, n);
  const pal = ['#f4f1e8', '#e9e4d6', '#d9d2c2', '#c9c3b6', '#b9b2a6', '#e2d5bb', '#cdbfa2', '#a8a296', '#f7f5ef', '#8d8778', '#d6c9b8', '#bfa98a'];
  for (let i = 0; i < 15000; i++) {
    const px = rng() * n, py = rng() * n, r = 2.5 + rng() * rng() * 9, ry = r * (0.6 + rng() * 0.4), a = rng() * 3.14, col = pal[(rng() * pal.length) | 0];
    for (const ox of [0, -n, n]) for (const oy of [0, -n, n]) {
      if (px + ox < -12 || px + ox > n + 12 || py + oy < -12 || py + oy > n + 12) continue;
      x.fillStyle = 'rgba(40,36,30,0.55)'; x.beginPath(); x.ellipse(px + ox + 1.6, py + oy + 2, r, ry, a, 0, 6.283); x.fill();
      x.fillStyle = col; x.beginPath(); x.ellipse(px + ox, py + oy, r, ry, a, 0, 6.283); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.28)'; x.beginPath(); x.ellipse(px + ox - r * 0.25, py + oy - ry * 0.3, r * 0.45, ry * 0.4, a, 0, 6.283); x.fill();
    }
  }
  return tex(c);
}
export function rockTexture() {
  const n = 512, c = canvas(n), x = c.getContext('2d'), img = x.createImageData(n, n), d = img.data;
  const pn = (u, v, f) => { // periodic value noise
    const X = u * f, Y = v * f, xi = Math.floor(X), yi = Math.floor(Y), xf = X - xi, yf = Y - yi, a = xf * xf * (3 - 2 * xf), b = yf * yf * (3 - 2 * yf);
    const h = (i, j) => h3(((i % f) + f) % f, ((j % f) + f) % f, f);
    return (h(xi, yi) * (1 - a) + h(xi + 1, yi) * a) * (1 - b) + (h(xi, yi + 1) * (1 - a) + h(xi + 1, yi + 1) * a) * b;
  };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = i / n, v = j / n;
    let k = 0.5 * pn(u, v, 4) + 0.25 * pn(u, v, 9) + 0.15 * pn(u, v, 22) + 0.1 * pn(u, v, 60);
    const pore = pn(u, v, 48) * pn(u, v, 31);
    k = 0.72 + 0.5 * k - (pn(u, v, 90) * pn(u, v, 57) < 0.035 ? 0.4 : 0) - (pore < 0.03 ? 0.2 : 0) + (pn(u, v, 120) > 0.88 ? 0.15 : 0);
    const o = (j * n + i) * 4; d[o] = 255 * Math.min(1, k); d[o + 1] = 250 * Math.min(1, k); d[o + 2] = 243 * Math.min(1, k); d[o + 3] = 255;
  }
  x.putImageData(img, 0, 0); return tex(c);
}
export function coralTexture() {
  const n = 256, c = canvas(n), x = c.getContext('2d'), rng = rngFrom(4);
  x.fillStyle = '#f2f2f2'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 2400; i++) {
    const px = rng() * n, py = rng() * n, r = 1.3 + rng() * 2.2;
    for (const ox of [0, -n, n]) for (const oy of [0, -n, n]) {
      x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.arc(px + ox, py + oy, r + 1.2, 0, 6.283); x.fill();
      x.fillStyle = 'rgba(60,50,50,0.55)'; x.beginPath(); x.arc(px + ox, py + oy, r, 0, 6.283); x.fill();
    }
  }
  return tex(c);
}
// The real photo cut-out (see fan() above) with COVERAGE-KEEPING MIPS (Fable Part F; same cure as the scan cards' cardTexture()):
// plain mips average the thin strands under the 0.5 alpha cut, so far fans thinned out and vanished. Each level is a 2x2 box
// (colour weighted by alpha), then its alpha is scaled so the share of pixels over the cut equals the full-size picture's.
export function fanTexture(onReady) {   // returns a clear 1x1 stand-in; onReady(texture) once loaded (a GPU texture's size is fixed at its first upload)
  const t0 = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); t0.needsUpdate = true;
  const ld = (f) => new Promise((ok, no) => { let n = 0; const go = () => { const i = new Image(); i.onload = () => ok(i); i.onerror = (e) => { if (n < 4) { window.LOAD_RETRIES = (window.LOAD_RETRIES || 0) + 1; setTimeout(go, [700, 1500, 3000, 6000][n++]); } else no(e); }; if (window.PACK_PIC) window.PACK_PIC(f).then((u) => (i.src = u || f)); else i.src = f; }; go(); });   // retried (2026-11-24: weak LTE drops requests; src/phone.js)
  Promise.all(window.REEF2_PH ? [ld('models/coral/fan0_col.webp'), ld('models/coral/fan0_a.webp')] : [ld('models/coral/fan0_col.png'), ld('models/coral/fan0_a.png')]).then(([img, ai]) => {   // opaque colour + alpha (tools/fan_finish.py)
    const W = img.width, H = img.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    const d = new Uint8Array(x.getImageData(0, 0, W, H).data.buffer.slice(0));
    x.clearRect(0, 0, W, H); x.drawImage(ai, 0, 0); const ad = x.getImageData(0, 0, W, H).data; cv.width = cv.height = 0;   /* scratch canvas released now (iOS canvas budget, src/phone.js) */
    for (let i = 0; i < W * H; i++) d[i * 4 + 3] = ad[i * 4];
    let n0 = 0; for (let i = 3; i < d.length; i += 4) n0 += d[i] > 127; const cover = n0 / (W * H);
    const mips = [{ data: d, width: W, height: H }]; let src = d, w = W, h = H;
    while (w > 1 || h > 1) {
      const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1), o = new Uint8Array(w2 * h2 * 4), hist = new Uint32Array(256);
      for (let y = 0; y < h2; y++) for (let q = 0; q < w2; q++) {
        let A = 0, r = 0, g = 0, b = 0, r0 = 0, g0 = 0, b0 = 0;
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const s_ = (Math.min(h - 1, y * 2 + j) * w + Math.min(w - 1, q * 2 + i)) * 4, al = src[s_ + 3]; A += al; r += src[s_] * al; g += src[s_ + 1] * al; b += src[s_ + 2] * al; r0 += src[s_]; g0 += src[s_ + 1]; b0 += src[s_ + 2]; }
        const e = (y * w2 + q) * 4; if (A > 0) { o[e] = r / A; o[e + 1] = g / A; o[e + 2] = b / A; } else { o[e] = r0 / 4; o[e + 1] = g0 / 4; o[e + 2] = b0 / 4; } o[e + 3] = A / 4; hist[o[e + 3]]++;
      }
      src = o; w = w2; h = h2;
      const up = new Uint8Array(o); let want = Math.round(cover * w * h), v = 255; for (; v > 0 && want > 0; v--) want -= hist[v];
      const sc = v > 0 ? Math.min(8, Math.max(0.5, 128 / v)) : 1; for (let e = 3; e < up.length; e += 4) up[e] = Math.min(255, o[e] * sc);
      mips.push({ data: up, width: w, height: h });
    }
    const t = new THREE.DataTexture(d, W, H); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8;
    t.mipmaps = mips; t.generateMipmaps = false; t.flipY = false;   // rows top-first: fan() flips v
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; if (onReady) onReady(t);
  });
  return t0;
}
