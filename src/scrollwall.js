// SCROLL PLATES ON THE WALLS (2026-12-03, owner 'Do both' after v187): the real-scan Turbinaria (scroll0, builds/scroll/ROUTE.md)
// grows out of open rock walls the way Turbinaria does on a reef face: a short stalk in the rock, the scroll plates held out and
// tilted up toward the light. Same near mesh + living-skin material as the rock-foot colonies (src/scan.js scanParts), one
// InstancedMesh; few colonies (6 k triangles each), no LOD. Checked per colony: stalk foot on the wall, plates never inside rock or
// sand, clear of other pieces (avoid) and of each other. ?noscrollwall = off, ?scrollwall=<main,tower,terrace> counts,
// ?scrollw=<min,max> colony width m, ?scrolltilt=<min,max> deg above horizontal.
import * as THREE from 'three';
import { sampleRock } from './montic.js';
import { scanParts } from './scan.js';

export async function placeScrollWalls({ scene, rnd, avoid, sandY, rockTop, cave, Q, phone, prev = [] }) {
  const { geo, mat } = await scanParts('scroll0', new URLSearchParams());
  const bb = geo.boundingBox, H = bb.max.y, W0 = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
  const pa = geo.getAttribute('position'), LP = []; for (let i = 0; i < pa.count; i += 9) LP.push(new THREE.Vector3(pa.getX(i), pa.getY(i), pa.getZ(i)));
  const NC = (Q.get('scrollwall') || (phone ? '4,2,1' : '8,3,2')).split(',').map(Number), names = ['bommie', 'tower', 'terrace'];
  const [WLO, WHI] = (Q.get('scrollw') || '0.32,0.62').split(',').map(Number), [TLO, THI] = (Q.get('scrolltilt') || '60,80').split(',').map((v) => (+v * Math.PI) / 180);
  const SAMP = []; for (const n of names) { const m = scene.getObjectByName(n); if (m) SAMP.push(...sampleRock(m, n === 'bommie' ? 30000 : 11000, rnd)); }
  const G = new Map(), key = (x, y, z) => ((Math.floor(x / 0.05) * 73856093) ^ (Math.floor(y / 0.05) * 19349663) ^ (Math.floor(z / 0.05) * 83492791));
  for (const q of SAMP) { const k = key(q.x, q.y, q.z); (G.get(k) || G.set(k, []).get(k)).push(q); }
  const nearRock = (x, y, z) => { let b = null, bd = 0.12; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (let e = -1; e <= 1; e++) { const Lq = G.get(key(x + a * 0.05, y + c * 0.05, z + e * 0.05)); if (!Lq) continue; for (const q of Lq) { const d = Math.hypot(q.x - x, q.y - y, q.z - z); if (d < bd) { bd = d; b = q; } } } return b ? { q: b, d: bd } : null; };
  const inRock = (x, y, z) => { const r = nearRock(x, y, z); return r && ((x - r.q.x) * r.q.n.x + (y - r.q.y) * r.q.n.y + (z - r.q.z) * r.q.n.z) < -0.01; };
  const walls = SAMP.filter((w) => { const hl = Math.hypot(w.n.x, w.n.z);
    if (w.n.y < -0.2 || w.n.y > 0.45 || hl < 0.6) return false;
    if (w.y < sandY(w.x, w.z) + 0.15) return false;
    if (cave && Math.hypot(w.x - cave[0], w.z - cave[1]) < 1.3) return false;
    const ox = w.n.x / hl, oz = w.n.z / hl;
    for (const d of [0.15, 0.3, 0.5]) if (rockTop(w.x + ox * d, w.z + oz * d) > w.y - 0.02) return false;   // open water in front
    return true; });
  const DBG = (window.SCROLLWALL_DBG = { walls: walls.length, tried: 0, why: {}, placed: [] }), why = (k) => (DBG.why[k] = (DBG.why[k] || 0) + 1);
  const placed = prev.map((p) => ({ c: new THREE.Vector3(p[0], p[1], p[2]), r: p[3] })), np0 = placed.length, OUT = [];
  const Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  const tryAt = (w, wid) => {
    DBG.tried++; const hl = Math.hypot(w.n.x, w.n.z), o = new THREE.Vector3(w.n.x / hl, 0, w.n.z / hl).applyAxisAngle(Y, (rnd() - 0.5) * 0.6);
    const t = TLO + (THI - TLO) * rnd(), ax = o.clone().multiplyScalar(Math.cos(t)).addScaledVector(Y, Math.sin(t)).normalize();   // stalk axis: out of the wall, tilted up
    const q = new THREE.Quaternion().setFromUnitVectors(Y, ax).multiply(new THREE.Quaternion().setFromAxisAngle(Y, rnd() * Math.PI * 2));   // turned about its own stalk
    const s = wid / W0, pos = new THREE.Vector3(w.x, w.y, w.z).addScaledVector(ax, -0.03);   // stalk foot 3 cm into the wall
    const M = new THREE.Matrix4().compose(pos, q, new THREE.Vector3(s, s, s));
    let rk = 0, n = 0;
    for (const p of LP) { v.copy(p).applyMatrix4(M); if (p.y < H * 0.12) continue; n++;
      if (inRock(v.x, v.y, v.z)) rk++;
      if (v.y < sandY(v.x, v.z) + 0.03) { why('sand'); return null; }
      if (avoid(v, 0.01)) { why('avoid'); return null; } }
    if (rk > n * 0.03) { why('rock'); return null; }   // the plates stand in open water (a few edge points may graze a bump)
    { const f = new THREE.Vector3(0, H * 0.04, 0).applyMatrix4(M); if (!nearRock(f.x, f.y, f.z)) { why('float'); return null; } }   // the stalk foot is on the wall
    const c = new THREE.Vector3(0, H * 0.6, 0).applyMatrix4(M);
    if (placed.some((P) => P.c.distanceTo(c) < P.r + wid * 0.5)) { why('colony'); return null; }
    return { M, c, r: wid * 0.5 };
  };
  for (let ri = 0; ri < names.length; ri++) {
    const pool = walls.filter((w) => w.rock === names[ri]); let got = 0;
    for (let k = 0; k < 600 && got < NC[ri] && pool.length; k++) { const w = pool[(rnd() * pool.length) | 0], wid = WLO + (WHI - WLO) * rnd() * (names[ri] === 'bommie' ? 1 : 0.75);
      const r = tryAt(w, wid); if (!r) continue; placed.push(r); OUT.push(r); got++; DBG.placed.push([+r.c.x.toFixed(2), +r.c.y.toFixed(2), +r.c.z.toFixed(2), names[ri], +wid.toFixed(2)]); } }
  if (!OUT.length) return { mesh: null, pts: [] };
  const im = new THREE.InstancedMesh(geo, mat, OUT.length); OUT.forEach((r, i) => { im.setMatrixAt(i, r.M); im.setColorAt(i, new THREE.Color(1, 1, 1)); });
  im.name = 'scrollwall'; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
  return { mesh: im, pts: placed.slice(np0).map((p) => [p.c.x, p.c.y, p.c.z, p.r]) };
}
