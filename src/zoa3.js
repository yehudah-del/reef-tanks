// ZOANTHID COLONIES v3 (2026-12-01, builds/zoa3/ROUTE.md). Owner: v2 mats "the individual cups look smooshed and the mats looked jagged";
// v1 (separate 3D polyps) "looked like a bunch of pimples not a solid mass". v1 had cups and no mass, v2 mass and no cups. Here each colony
// is ONE mesh: a smooth lobed outline on the rock, its inside split into polyp cells that tile with no gaps (power diagram of packed
// centres: neighbours share their walls, crowding makes the ovals and polygons), each cell a column whose rim stands round a hollow disc,
// the joints between polyps a dark groove, the outline's polyps lower and leaning out (a rounded edge, their columns showing). Skins: one
// real polyp from the dragon-eye or green-gold photo per cell (models/coral/zoa3_atlas.*, discs picked by eye, warped round).
// Built at load on the rock's own triangles, so every layout (seed) gets its own colonies; nothing heavy is downloaded.
import * as THREE from 'three';

const Q0 = new URLSearchParams(location.search);
// cup shape in disc radii above the rim base (v1 TOPZ, measured from the side / top sheets; motion/zoanthid_dims.json, zoa_prof.json)
const TOPZ = {
  open: (r) => r < 0.12 ? -0.07 + 0.25 * r : r < 0.72 ? -0.04 + 0.03 * (r - 0.12) / 0.6 : -0.01 + 0.07 * Math.sin(Math.PI * (r - 0.72) / 0.28 * 0.8) - (r > 0.95 ? 0.12 * (r - 0.95) / 0.05 : 0),
  cupped: (r) => r < 0.12 ? -0.2 : r < 0.72 ? -0.2 + 0.22 * ((r - 0.12) / 0.6) ** 1.6 : 0.02 + 0.08 * Math.sin(Math.PI * (r - 0.72) / 0.28 * 0.8) - (r > 0.95 ? 0.1 * (r - 0.95) / 0.05 : 0),
  closed: (r) => r < 0.3 ? -0.25 + 0.6 * r : 0.05 + 0.1 * Math.sin(Math.PI * (r - 0.3) / 0.7),
  bud: (r) => 0.22 * (1 - r * r) - (r < 0.15 ? 0.05 : 0),
};
const RIMK = +(Q0.get('z3rim') || 1);   // rim relief x (1 = the measured profile)
// rings: geometric fraction of the cell -> texture radius in the tile (tile: disc to 0.72, tentacle band 0.72-1) and shade (AO)
const RINGS_NEAR = [[1.0, 0.99, 0.7], [0.9, 0.93, 0.95], [0.76, 0.84, 1.0], [0.58, 0.7, 0.95]], RINGS_FAR = [[1.0, 0.98, 0.72], [0.7, 0.8, 1.0]];   // geometry fraction -> tile radius: the oral disc ends at ~0.6 of the polyp (photos: disc r / tentacle-tip r 0.62 green-gold, 0.65 dragon eye; the tile cut puts the disc edge at 0.72)   // the tentacle band (tile 0.72-1) on the visible rim; joints only a little darker: real tentacles splay over them (first try: the bright tips sat in a deep dark groove = 'a pile of beads')
const pick = (rnd, pct) => { const u = rnd(), K = [[0.05, pct['5']], [0.25, pct['25']], [0.5, pct['50']], [0.75, pct['75']], [0.95, pct['95']]]; if (u <= 0.05) return pct['5']; if (u >= 0.95) return pct['95'];
  for (let i = 1; i < K.length; i++) if (u <= K[i][0]) { const t = (u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1] + t * (K[i][1] - K[i - 1][1]); } return 1; };
let ATLAS_P = null; const MIX = { n: 0, gg: 0 };   // colour forms counted over the whole tank (all rocks)

export async function placeZoaColonies(ctx) {
  const { scene, rock, underwater, rnd, avoid, sandY, cave, phone } = ctx, Q = ctx.Q || Q0;
  const D = { colonies: 0, polyps: 0, tris: 0, trisFar: 0, tried: 0, holes: [], why: {} }, why = (k) => { D.why[k] = (D.why[k] || 0) + 1; };
  if (ctx.extra) (window.ZOA3_DBG_X || (window.ZOA3_DBG_X = {}))[rock.name] = D; else window.ZOA3_DBG = D;
  const prof = await fetch('models/coral/zoa_prof.json').then((r) => r.json()), stats = await fetch('models/coral/zoa_stats.json').then((r) => r.json());
  const R0 = prof.disc_r_m * +(Q.get('z3size') || 1), PCT = stats.stats.all.rel_pct, TS = stats.target_states;
  const A = await (ATLAS_P || (ATLAS_P = (async () => {
    const AN = Q.get('z3atlas') || 'zoa4_atlas', J = await fetch(`models/coral/${AN}.json`).then((r) => r.json()), TL = new THREE.TextureLoader();   // ?z3atlas=zoa_atlas: the v1 brown skins (test)
    const tx = async (f, srgb) => { const t = await TL.loadAsync('models/coral/' + f); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; return t; };
    const G0 = AN === 'zoa4_atlas' ? [1.9, 0.6] : [1, 0.3];   // zoa4 light solved on screen vs the caribaeorum photo (2026-12-03: L50 57 vs 58, detail 0.183; builds/zoa4/ROUTE.md)
    const [map, nrm] = await Promise.all([tx(/^zoa[34]_atlas$/.test(AN) ? AN + '.jpg' : AN + '.png', true), tx(AN + (AN === 'zoa4_atlas' && ctx.phone ? '_nrm_ph.png' : '_nrm.png'), false)]);   // phone: 512 relief (memcheck --phone 358 -> 354 MB)
    const mat = underwater(new THREE.MeshStandardMaterial({ map, normalMap: nrm, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.82, metalness: 0, vertexColors: true,
      color: new THREE.Color().setScalar(+(Q.get('z3gain') || G0[0])), emissiveMap: map, emissive: new THREE.Color().setScalar(+(Q.get('z3fill') || G0[1])) }));
    mat.customProgramCacheKey = () => 'zoa3';
    return { J, mat, AW: J.aw || J.cols * J.tile, AH: J.ah || J.rows * J.tile };   // atlas padded to 1024 (aw / ah)
  })()));
  const byMorph = {}; A.J.polyps.forEach((p, k) => (byMorph[p.morph || 'x'] || (byMorph[p.morph || 'x'] = [])).push(k));
  // COLOUR FORMS (owner 2026-12-01: 'the green gold ones are fine just use them in moderation'): dragon eye leads; green-gold (a darker
  // form) takes at most GG_SHARE of the tank's colonies (counted over all rocks), at least one in a tank of 5+. ?z3gg=<share>, ?z3morph=de|gg forces one
  const GG_SHARE = +(Q.get('z3gg') ?? (A.J.tile && /zoa4/.test(Q.get('z3atlas') || 'zoa4_atlas') ? 0 : 0.25)), pickMorph = () => { const n = MIX.n, g = MIX.gg; let m = 'de';   // zoa4: caribaeorum only (the tuberculosa form lit its dark mouths orange on screen, L50 49 vs 67 after 2 rounds; 2026-12-03)
    if (byMorph.gg && GG_SHARE > 0 && (g + 1) <= GG_SHARE * (n + 1) + 1e-9 && (rnd() < 0.55 || (n >= 4 && !g))) m = 'gg';
    if (!byMorph[m]) m = Object.keys(byMorph)[0]; return m; };

  // ROCK TRIANGLES in world space (as v2)
  rock.updateMatrixWorld(true); const g = rock.geometry, P = g.getAttribute('position'), I = g.index, nT = I ? I.count / 3 : P.count / 3, vi = (t, k) => I ? I.getX(t * 3 + k) : t * 3 + k;
  const TV = new Float32Array(nT * 9), TN = new Float32Array(nT * 3), TC = new Float32Array(nT * 3), TA = new Float32Array(nT), cum = new Float64Array(nT); let tot = 0;
  { const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    for (let t = 0; t < nT; t++) { a.fromBufferAttribute(P, vi(t, 0)).applyMatrix4(rock.matrixWorld); b.fromBufferAttribute(P, vi(t, 1)).applyMatrix4(rock.matrixWorld); c.fromBufferAttribute(P, vi(t, 2)).applyMatrix4(rock.matrixWorld);
      TV.set([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z], t * 9); n.subVectors(b, a).cross(c.clone().sub(a)); const ar = n.length() / 2; n.normalize();
      TN.set([n.x, n.y, n.z], t * 3); TC.set([(a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3], t * 3); TA[t] = ar; tot += ar; cum[t] = tot; } }
  const FRONT = ctx.front || (() => { let x = 0, z = 0; for (let t = 0; t < nT; t++) { x += TC[t * 3] * TA[t]; z += TC[t * 3 + 2] * TA[t]; } x /= tot; z /= tot;
    if (!cave) return [0, 0]; const dx = cave[0] - x, dz = cave[1] - z, l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; })();
  const pickTri = () => { const u = rnd() * tot; let lo = 0, hi = nT - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < u) lo = m + 1; else hi = m; } return lo; };
  const CAVE_R = +(Q.get('zoacave') || 0.6), openAbove = (x, y, z, nx, nz) => !(ctx.rockTop && ctx.rockTop(x + nx * 0.06, z + nz * 0.06) > y + 0.1);
  const okSpot = (x, y, z, nx, ny, nz) => ny > -0.05 && y > sandY(x, z) + 0.1 && !(cave && Math.hypot(x - cave[0], z - cave[1]) < CAVE_R) && openAbove(x, y, z, nx, nz);
  const _v = new THREE.Vector3();

  const NCOL = ctx.ncol ?? +(Q.get('zoa') || (phone ? 4 : 6)), RC = ctx.rc || [0.16, 0.1], FLAT = ctx.flat || 0.7, GCELL = phone ? 0.014 : 0.01;
  const placed = [], colonies = [];
  for (let k = 0; k < 40 && D.colonies < NCOL; k++) {
    // SEED: the barest wall / slope spot of ~80 (v2 rule), facing the room first on ties
    let best = -1, bestS = -1;
    for (let tt = 0; tt < 80; tt++) { const t = pickTri(), x = TC[t * 3], y = TC[t * 3 + 1], z = TC[t * 3 + 2];
      if (!okSpot(x, y, z, TN[t * 3], TN[t * 3 + 1], TN[t * 3 + 2]) || TN[t * 3 + 1] > 0.8) continue;
      if (placed.some((p) => Math.hypot(p.x - x, p.y - y, p.z - z) < p.r + 0.3)) continue; _v.set(x, y, z); let cr = 0;
      for (const rr of [0.1, 0.2, 0.3, 0.45]) { if (avoid(_v, rr)) break; cr = rr; }
      const sc = cr + 0.25 * Math.max(0, TN[t * 3] * FRONT[0] + TN[t * 3 + 2] * FRONT[1]); if (sc > bestS) { bestS = sc; best = t; } }
    D.tried++; if (best < 0) { why('seed'); continue; }
    const col = buildColony(best); if (!col) continue;
    MIX.n++; if (col.morph === 'gg') MIX.gg++; colonies.push(col); placed.push({ x: col.c.x, y: col.c.y, z: col.c.z, r: col.r }); D.colonies++;
  }

  function buildColony(t0) {
    const sx = TC[t0 * 3], sy = TC[t0 * 3 + 1], sz = TC[t0 * 3 + 2], Rc = RC[0] + rnd() * RC[1], E = Rc * 1.15;
    // plane: area-weighted normal of the rock under the colony (small bumps do not tilt it)
    const near = [], n = new THREE.Vector3(); let aw = 0;
    for (let t = 0; t < nT; t++) { const dx = TC[t * 3] - sx, dy = TC[t * 3 + 1] - sy, dz = TC[t * 3 + 2] - sz, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < (E + 0.1) ** 2) { near.push(t); if (d2 < (Rc * 0.7) ** 2) { n.x += TN[t * 3] * TA[t]; n.y += TN[t * 3 + 1] * TA[t]; n.z += TN[t * 3 + 2] * TA[t]; aw += TA[t]; } } }
    if (!aw || n.length() / aw < FLAT) { why('curved'); return null; }
    n.normalize(); if (n.y < -0.05 || n.y > 0.82) { why('normal'); return null; }
    const t1 = new THREE.Vector3(0, 1, 0).cross(n); if (t1.lengthSq() < 1e-6) t1.set(1, 0, 0); t1.normalize(); const t2 = n.clone().cross(t1);
    const OFF = 0.35, ox0 = sx + n.x * OFF, oy0 = sy + n.y * OFF, oz0 = sz + n.z * OFF;
    // triangle buckets in plane coordinates (4 cm) for the rays
    const BK = 0.04, NB = Math.ceil(2 * (E + 0.1) / BK), buck = new Map();
    for (const t of near) { let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let j = 0; j < 3; j++) { const dx = TV[t * 9 + j * 3] - sx, dy = TV[t * 9 + j * 3 + 1] - sy, dz = TV[t * 9 + j * 3 + 2] - sz, u = dx * t1.x + dy * t1.y + dz * t1.z, v = dx * t2.x + dy * t2.y + dz * t2.z; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
      for (let a = Math.max(0, Math.floor((u0 + E + 0.1) / BK)); a <= Math.min(NB - 1, Math.floor((u1 + E + 0.1) / BK)); a++) for (let b = Math.max(0, Math.floor((v0 + E + 0.1) / BK)); b <= Math.min(NB - 1, Math.floor((v1 + E + 0.1) / BK)); b++) { const kk = a * NB + b; (buck.get(kk) || buck.set(kk, []).get(kk)).push(t); } }
    const ray = (u, v) => { const L = buck.get(Math.floor((u + E + 0.1) / BK) * NB + Math.floor((v + E + 0.1) / BK)); if (!L) return null;
      const ox = ox0 + t1.x * u + t2.x * v, oy = oy0 + t1.y * u + t2.y * v, oz = oz0 + t1.z * u + t2.z * v, dx = -n.x, dy = -n.y, dz = -n.z; let bestT = Infinity, bt = -1;
      for (const t of L) { const k = t * 9, ax = TV[k], ay = TV[k + 1], az = TV[k + 2], e1x = TV[k + 3] - ax, e1y = TV[k + 4] - ay, e1z = TV[k + 5] - az, e2x = TV[k + 6] - ax, e2y = TV[k + 7] - ay, e2z = TV[k + 8] - az;
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue; const inv = 1 / det;
        const qx0 = ox - ax, qy0 = oy - ay, qz0 = oz - az, uu = (qx0 * px + qy0 * py + qz0 * pz) * inv; if (uu < 0 || uu > 1) continue;
        const qx = qy0 * e1z - qz0 * e1y, qy = qz0 * e1x - qx0 * e1z, qz = qx0 * e1y - qy0 * e1x, vv = (dx * qx + dy * qy + dz * qz) * inv; if (vv < 0 || uu + vv > 1) continue;
        const tt = (e2x * qx + e2y * qy + e2z * qz) * inv; if (tt > 0 && tt < bestT) { bestT = tt; bt = t; } }
      return bt < 0 ? null : [bestT, bt]; };
    // DEPTH GRID over the plane: the rock's distance below the plane origin; invalid where no rock, the rock turns away, sand, cave, overhang, other pieces
    const GN = Math.ceil(2 * E / GCELL) + 1, gi = (i, j) => j * GN + i, gu = (i) => -E + i * GCELL, dep = new Float32Array(GN * GN).fill(NaN);
    let lob = []; for (let h = 0; h < 3; h++) lob.push([[2, 3, 5][h], rnd() * 6.283, [0.14, 0.08, 0.05][h]]);
    const lobR = (u, v) => { const a = Math.atan2(v, u); return Rc * (0.8 + lob.reduce((s, [f, p, k]) => s + k * Math.sin(f * a + p), 0)); };
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const u = gu(i), v = gu(j); if (Math.hypot(u, v) > lobR(u, v) + 2 * GCELL) continue;
      const h = ray(u, v); if (!h || h[0] > OFF + 0.25) continue; const tn = h[1] * 3; if (TN[tn] * n.x + TN[tn + 1] * n.y + TN[tn + 2] * n.z < 0.35) continue;
      const d = h[0], x = ox0 + t1.x * u + t2.x * v - n.x * d, y = oy0 + t1.y * u + t2.y * v - n.y * d, z = oz0 + t1.z * u + t2.z * v - n.z * d;
      if (!okSpot(x, y, z, TN[tn], TN[tn + 1], TN[tn + 2])) continue; _v.set(x, y, z); if (avoid(_v, 0.03)) continue; dep[gi(i, j)] = d; }
    // smooth the depth over ~3 cm (the colony follows the rock's broad shape), never below the real rock
    const K = Math.max(1, Math.round(0.03 / GCELL)), sm = new Float32Array(GN * GN).fill(NaN), FILLED = new Uint8Array(GN * GN);
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const d0 = dep[gi(i, j)]; if (Number.isNaN(d0)) continue; let a = 0, w = 0;
      for (let b = -K; b <= K; b++) for (let c = -K; c <= K; c++) { const ii = i + c, jj = j + b; if (ii < 0 || jj < 0 || ii >= GN || jj >= GN) continue; const q = dep[gi(ii, jj)]; if (Number.isNaN(q)) continue; a += q; w++; }
      sm[gi(i, j)] = Math.min(a / w, d0); }
    for (let pass = 0; pass < 8; pass++) { const nx = sm.slice(); let left = 0;   // fill holes in the depth from their valid neighbours (a missing sample put a polyp on the plane, off the rock: a spike)
      for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const q = gi(i, j); if (!Number.isNaN(sm[q])) continue; let a = 0, w = 0;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= GN || jj >= GN) continue; const v = sm[gi(ii, jj)]; if (!Number.isNaN(v)) { a += v; w++; } }
        if (w) nx[q] = a / w; else left++; } FILLED.set(nx.map((v, q) => Number.isNaN(sm[q]) && !Number.isNaN(v) ? 1 : 0)); sm.set(nx); if (!left) break; }
    // MASK: inside the lobed outline, valid, joined to the centre; then the distance to its edge (chamfer)
    const M = new Uint8Array(GN * GN); for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const u = gu(i), v = gu(j); if (!Number.isNaN(dep[gi(i, j)]) && Math.hypot(u, v) <= lobR(u, v)) M[gi(i, j)] = 1; }
    const c0 = gi(GN >> 1, GN >> 1); if (!M[c0]) { why('centre'); return null; }
    { const keep = new Uint8Array(GN * GN), st = [c0]; keep[c0] = 1; while (st.length) { const q = st.pop(), i = q % GN, j = (q / GN) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= GN || jj >= GN) continue; const w = gi(ii, jj); if (M[w] && !keep[w]) { keep[w] = 1; st.push(w); } } } M.set(keep); }
    const chamfer = (MM) => {
      const DE = new Float32Array(GN * GN); for (let q = 0; q < GN * GN; q++) DE[q] = MM[q] ? 1e9 : 0;
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const q = gi(i, j); if (!DE[q]) continue; let m = DE[q]; if (i > 0) m = Math.min(m, DE[q - 1] + 1); if (j > 0) m = Math.min(m, DE[q - GN] + 1); if (i > 0 && j > 0) m = Math.min(m, DE[q - GN - 1] + 1.414); if (i < GN - 1 && j > 0) m = Math.min(m, DE[q - GN + 1] + 1.414); if (i === 0 || j === 0) m = Math.min(m, 1); DE[q] = m; }
    for (let j = GN - 1; j >= 0; j--) for (let i = GN - 1; i >= 0; i--) { const q = gi(i, j); if (!DE[q]) continue; let m = DE[q]; if (i < GN - 1) m = Math.min(m, DE[q + 1] + 1); if (j < GN - 1) m = Math.min(m, DE[q + GN] + 1); if (i < GN - 1 && j < GN - 1) m = Math.min(m, DE[q + GN + 1] + 1.414); if (i > 0 && j < GN - 1) m = Math.min(m, DE[q + GN - 1] + 1.414); if (i === GN - 1 || j === GN - 1) m = Math.min(m, 1); DE[q] = m; }
      return DE; };
    const DE = chamfer(M);
    // the DOME's edge distance ignores holes inside the colony (owner 2026-12-04 'streches': polyps stepped down round an interior hole in rings,
    // a crater of striped column sides): fill every non-mask region the grid border does not reach, then measure
    const MF = M.slice(); { const out = new Uint8Array(GN * GN), st = []; for (let k = 0; k < GN; k++) for (const q of [gi(k, 0), gi(k, GN - 1), gi(0, k), gi(GN - 1, k)]) if (!M[q] && !out[q]) { out[q] = 1; st.push(q); }
      while (st.length) { const q = st.pop(), i = q % GN, j = (q / GN) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= GN || jj >= GN) continue; const w = gi(ii, jj); if (!M[w] && !out[w]) { out[w] = 1; st.push(w); } } }
      for (let q = 0; q < GN * GN; q++) if (!out[q]) MF[q] = 1; }
    const DEF = chamfer(MF); { let k = 0; for (let q = 0; q < GN * GN; q++) k += MF[q] - M[q]; (D.ihole || (D.ihole = [])).push(k); }   // interior hole cells per colony
    let area = 0; for (let q = 0; q < GN * GN; q++) area += M[q]; area *= GCELL * GCELL; if (area < 0.3 * Math.PI * Rc * Rc) { why('small'); return null; }
    const samp = (arr, u, v) => { const fi = (u + E) / GCELL, fj = (v + E) / GCELL, i = Math.max(0, Math.min(GN - 2, Math.floor(fi))), j = Math.max(0, Math.min(GN - 2, Math.floor(fj))), a = fi - i, b = fj - j;
      let s = 0, w = 0; for (const [ii, jj, ww] of [[i, j, (1 - a) * (1 - b)], [i + 1, j, a * (1 - b)], [i, j + 1, (1 - a) * b], [i + 1, j + 1, a * b]]) { const x = arr[gi(ii, jj)]; if (!Number.isNaN(x) && ww > 0) { s += x * ww; w += ww; } } return w ? s / w : NaN; };
    const edgeD = (u, v) => { const fi = Math.round((u + E) / GCELL), fj = Math.round((v + E) / GCELL); if (fi < 0 || fj < 0 || fi >= GN || fj >= GN) return 0; return DE[gi(fi, fj)] * GCELL; };
    const edgeF = (u, v) => { const fi = Math.round((u + E) / GCELL), fj = Math.round((v + E) / GCELL); if (fi < 0 || fj < 0 || fi >= GN || fj >= GN) return 0; return DEF[gi(fi, fj)] * GCELL; };   // to the outer outline only (the dome)
    const world = (u, v, h, out) => { let d = samp(sm, u, v); if (Number.isNaN(d)) d = samp(dep, u, v); if (Number.isNaN(d)) d = OFF; const s = OFF - d + h;
      out[0] = sx + t1.x * u + t2.x * v + n.x * s; out[1] = sy + t1.y * u + t2.y * v + n.y * s; out[2] = sz + t1.z * u + t2.z * v + n.z * s; };
    // TRUE-SIZE POLYPS (owner 2026-12-04 'whats with these streches'): v190 laid every polyp out on the colony's ONE flat plane and pushed each
    // vertex along n onto the rock, so where the rock tilts away from that plane by slope g a polyp was drawn out sqrt(1 + g^2) along the slope
    // (measured up to 2.6x; 4-66 polyps a colony over 1.3x). Now each polyp has its own frame (e1, e2, N) tangent to the smoothed rock at its
    // centre: packing and power cells use real 3D distances in that frame, ring points are dropped onto the rock and the heights go along N.
    const rockAt = (u, v) => { const o = [0, 0, 0]; world(u, v, 0, o); return o; };
    const frameAt = (p) => { const e = GCELL * 1.5, a = rockAt(p.u + e, p.v), b = rockAt(p.u - e, p.v), c = rockAt(p.u, p.v + e), d = rockAt(p.u, p.v - e);
      const U = new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]).normalize(), V = new THREE.Vector3(c[0] - d[0], c[1] - d[1], c[2] - d[2]), N = U.clone().cross(V).normalize(), W = N.clone().cross(U);
      p.e1 = [U.x, U.y, U.z]; p.e2 = [W.x, W.y, W.z]; p.N = [N.x, N.y, N.z]; };
    const loc = (p, X) => { const dx = X[0] - p.P[0], dy = X[1] - p.P[1], dz = X[2] - p.P[2]; return [dx * p.e1[0] + dy * p.e1[1] + dz * p.e1[2], dx * p.e2[0] + dy * p.e2[1] + dz * p.e2[2]]; };
    // a point of polyp p at local (x, y), height h (a number, or f(u, v) of the colony plane): the point of p's plane DROPPED ONTO THE ROCK ALONG
    // p's OWN NORMAL N (secant steps on the rock's height over the colony plane), then lifted by h along N. Projecting along the local normal keeps
    // lengths (true size); v190 dropped along the colony normal n (x sqrt(1 + g^2) on slopes). Rigid tops were tried: neighbours' tilted discs cut
    // through each other in hollows and showed striped walls (seen 2026-12-04).
    const _y = [0, 0, 0], _z = [0, 0, 0], LV = { n: 0, bad: 0 };
    const lvert = (p, x, y, h, out) => { const bx = p.P[0] + p.e1[0] * x + p.e2[0] * y, by = p.P[1] + p.e1[1] * x + p.e2[1] * y, bz = p.P[2] + p.e1[2] * x + p.e2[2] * y, Nn = Math.max(0.25, p.N[0] * n.x + p.N[1] * n.y + p.N[2] * n.z);
      let t = 0, u = 0, v = 0;
      const off = (tt) => { _y[0] = bx + p.N[0] * tt; _y[1] = by + p.N[1] * tt; _y[2] = bz + p.N[2] * tt; u = (_y[0] - sx) * t1.x + (_y[1] - sy) * t1.y + (_y[2] - sz) * t1.z; v = (_y[0] - sx) * t2.x + (_y[1] - sy) * t2.y + (_y[2] - sz) * t2.z; world(u, v, 0, _z); return (_y[0] - _z[0]) * n.x + (_y[1] - _z[1]) * n.y + (_y[2] - _z[2]) * n.z; };
      let ta = 0, fa = off(0), tb = Math.max(-0.03, Math.min(0.03, -fa / Nn)), fb = off(tb);   // secant on f(t) = height of the point over the rock, along n
      for (let it = 0; it < 10 && Math.abs(fb) > 1e-4; it++) { const df = fb - fa; let tn = Math.abs(df) > 1e-9 ? tb - fb * (tb - ta) / df : tb - fb / Nn; tn = Math.max(tb - 0.03, Math.min(tb + 0.03, tn)); ta = tb; fa = fb; tb = tn; fb = off(tb); }
      t = tb; if (Math.abs(fb) > 1e-3) LV.bad++; LV.n++;
      { const tm = 0.6 * p.r; if (Math.abs(t) > tm) { t = Math.sign(t) * tm; off(t); } }   // over a sharp rock edge the drop lands far off (x4.5 stretch): stay within 0.6 r of the polyp's plane
      const hh = typeof h === 'function' ? h(u, v) : h; const X0 = _y[0], X1 = _y[1], X2 = _y[2], Ns = normAt(u, v);
      out[0] = X0 + Ns[0] * hh; out[1] = X1 + Ns[1] * hh; out[2] = X2 + Ns[2] * hh; };
    // the LIFT goes along the rock's own smooth normal at that spot (not the polyp's N): a shared joint is lifted the same way from both sides,
    // and tops over a convex bend stay closed (lifting along each polyp's N fanned the columns apart: striped tube sides, seen 2026-12-04)
    // smooth normal field: the depth blurred again over ~5 cm (box 2.5 cm, twice), its gradient on the grid; normal = n + t1 du + t2 dv
    const GU = new Float32Array(GN * GN).fill(NaN), GV = new Float32Array(GN * GN).fill(NaN), KG = new Float32Array(GN * GN).fill(NaN), _ns = [0, 0, 0];
    { const K2 = Math.max(1, Math.round(0.025 / GCELL)); let b = sm; for (let pass = 0; pass < 2; pass++) { const o = new Float32Array(GN * GN).fill(NaN);
        for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { if (Number.isNaN(b[gi(i, j)])) continue; let a = 0, w = 0; for (let jj = Math.max(0, j - K2); jj <= Math.min(GN - 1, j + K2); jj++) for (let ii = Math.max(0, i - K2); ii <= Math.min(GN - 1, i + K2); ii++) { const x = b[gi(ii, jj)]; if (!Number.isNaN(x)) { a += x; w++; } } o[gi(i, j)] = a / w; } b = o; }
      for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const q = gi(i, j); if (Number.isNaN(b[q])) continue; const L = b[gi(Math.max(0, i - 1), j)], Rr = b[gi(Math.min(GN - 1, i + 1), j)], Dd = b[gi(i, Math.max(0, j - 1))], U = b[gi(i, Math.min(GN - 1, j + 1))];
        GU[q] = Number.isNaN(L) || Number.isNaN(Rr) ? 0 : (Rr - L) / (2 * GCELL); GV[q] = Number.isNaN(Dd) || Number.isNaN(U) ? 0 : (U - Dd) / (2 * GCELL); }
      // CURVATURE of the blurred rock (largest principal |k|): over a bend a lift h widens (convex) or narrows (concave) the tops by 1 +- h k
      for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const q = gi(i, j); if (Number.isNaN(GU[q])) continue; const g = (A, ii, jj) => { const x = A[gi(Math.min(GN - 1, Math.max(0, ii)), Math.min(GN - 1, Math.max(0, jj)))]; return Number.isNaN(x) ? A[q] : x; };
        const uu = (g(GU, i + 1, j) - g(GU, i - 1, j)) / (2 * GCELL), vv = (g(GV, i, j + 1) - g(GV, i, j - 1)) / (2 * GCELL), uv = ((g(GU, i, j + 1) - g(GU, i, j - 1)) + (g(GV, i + 1, j) - g(GV, i - 1, j))) / (4 * GCELL);
        const tr = (uu + vv) / 2, dsc = Math.sqrt(((uu - vv) / 2) ** 2 + uv * uv), g2 = GU[q] ** 2 + GV[q] ** 2; KG[q] = Math.max(Math.abs(tr + dsc), Math.abs(tr - dsc)) / Math.pow(1 + g2, 1.5); } }
    function normAt(u, v) { let du = samp(GU, u, v), dv = samp(GV, u, v); if (Number.isNaN(du)) du = 0; if (Number.isNaN(dv)) dv = 0;   // d is depth BELOW the plane: surface = t1 u + t2 v - n d
      const x = n.x + t1.x * du + t2.x * dv, y = n.y + t1.y * du + t2.y * dv, z = n.z + t1.z * du + t2.z * dv, l = Math.hypot(x, y, z) || 1; _ns[0] = x / l; _ns[1] = y / l; _ns[2] = z / l; return _ns; }
    // POLYPS: big ones first by dart throwing (sizes from the measured spread), then buds into what is left; centres just touching
    // (centre gap / mean diameter 0.98 measured), so the power cells below close every gap
    // DENSITY (owner 2026-12-01: 'Needs very dense for both mats'): neighbours' centres PACK x (r1 + r2) apart. Photos (builds/zoa3/discs_by_eye.json,
    // nearest picked neighbour / disc radius, an upper bound): green-gold 2.42, dragon eye 2.71; the disc ends at ~0.6 of r, so 2.4 disc radii
    // = 0.72 x (r1 + r2). v167-v169 used 0.92 (3.1 disc radii: ~25 % too loose). The power cells squash the crowded polyps to their room.
    const PACK = +(Q.get('z3pack') || 0.66);   /* 0.66 = 2.4 disc radii (green-gold photo); 0.72 gave 2.6 */
    const pts = [], H = new Map(), HC = 0.05, hk = (u, v) => Math.floor(u / HC) * 1e5 + Math.floor(v / HC);
    const nearPts = (u, v, rad) => { const out = []; for (let a = Math.floor((u - rad) / HC); a <= Math.floor((u + rad) / HC); a++) for (let b = Math.floor((v - rad) / HC); b <= Math.floor((v + rad) / HC); b++) { const L = H.get(a * 1e5 + b); if (L) out.push(...L); } return out; };
    const tryAdd = (u, v, r, minE) => { if (edgeD(u, v) < minE) return false; const P0 = rockAt(u, v); for (const q of nearPts(u, v, r + 0.05)) if (Math.hypot(q.P[0] - P0[0], q.P[1] - P0[1], q.P[2] - P0[2]) < (r + q.r) * PACK) return false;
      const p = { u, v, r, P: P0 }; pts.push(p); const kk = hk(u, v); (H.get(kk) || H.set(kk, []).get(kk)).push(p); return true; };
    const cells = []; for (let q = 0; q < GN * GN; q++) if (M[q]) cells.push(q);
    const rndCell = () => { const q = cells[(rnd() * cells.length) | 0]; return [gu(q % GN) + (rnd() - 0.5) * GCELL, gu((q / GN) | 0) + (rnd() - 0.5) * GCELL]; };
    tryAdd(0, 0, R0 * PCT['75'], 0);
    for (let tr = 0, miss = 0; tr < 6000 && miss < 900; tr++) { const [u, v] = rndCell(), ed = edgeD(u, v), r = R0 * pick(rnd, PCT) * (0.62 + 0.38 * Math.min(1, ed / (3 * R0))); if (tryAdd(u, v, r, r * 0.55)) miss = 0; else miss++; }   // the growing edge: young, smaller polyps
    for (let tr = 0, miss = 0; tr < 3000 && miss < 600; tr++) { const [u, v] = rndCell(), r = R0 * (0.45 + 0.15 * rnd()); if (tryAdd(u, v, r, r * 0.5)) { pts[pts.length - 1].bud = 1; miss = 0; } else miss++; }
    if (pts.length < 12) { why('fewpolyps'); return null; }
    { const nn = pts.filter((p) => !p.bud).map((p) => { let b = Infinity, bq = null; for (const q of nearPts(p.u, p.v, 0.08)) { if (q === p) continue; const d = Math.hypot(q.P[0] - p.P[0], q.P[1] - p.P[1], q.P[2] - p.P[2]); if (d < b) { b = d; bq = q; } } return bq ? b / ((p.r + bq.r) / 2 * 0.6) : null; }).filter((x) => x).sort((a, b) => a - b);
      (D.nn || (D.nn = [])).push(+nn[Math.floor(nn.length / 2)].toFixed(2)); D.dens = (D.dens || []).concat(+(pts.length / area).toFixed(0)); }
    // POWER CELLS: a circle cap (1.45 r inside, 1.04 r at the outline) clipped by the weighted bisector of every neighbour
    const clip = (poly, nx, ny, c) => { const out = []; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], da = a[0] * nx + a[1] * ny - c, db = b[0] * nx + b[1] * ny - c;
      if (da <= 0) out.push(a); if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] && b[2]) ? 1 : 0]); } } return out; };   // [2] = 1: on the free cap (no neighbour there)
    const CAPK = +(Q.get('z3cap') || 1.9);   // inside cells reach this far (x r) into any gap the packing left; neighbours cut them back
    for (const p of pts) frameAt(p);
    for (const p of pts) { const ed = edgeD(p.u, p.v); p.edge = ed < p.r * 1.7; const cap = p.edge ? p.r * 1.04 : p.r * CAPK; let poly = [];   // local (x, y) in p's frame
      for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832; poly.push([Math.cos(a) * cap, Math.sin(a) * cap, 1]); }
      for (const q of nearPts(p.u, p.v, p.r * CAPK + 0.05)) { if (q === p) continue; const [dx, dy] = loc(p, q.P), d = Math.hypot(dx, dy); if (d < 1e-6 || d > (p.r + q.r) * CAPK) continue;
        const nx = dx / d, ny = dy / d, off = (d * d + p.r * p.r - q.r * q.r) / (2 * d); poly = clip(poly, nx, ny, off); if (poly.length < 3) break; }
      p.poly = poly; }
    // REFIT each polyp's plane through the rock under its whole outline (Newell normal + centroid): the centre's tangent left a hollow's rim
    // above a polyp's top, which then sank inside its own joint ring (striped pits, seen on the terrace)
    for (const p of pts) { if (p.poly.length < 3) continue; const R = p.poly.map((q) => { const o = [0, 0, 0]; lvert(p, q[0], q[1], 0.001, o); return o; }); let cx = 0, cy = 0, cz = 0, nx = 0, ny = 0, nz = 0;
      for (let k = 0; k < R.length; k++) { const a = R[k], b = R[(k + 1) % R.length]; cx += a[0]; cy += a[1]; cz += a[2]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }
      const nl = Math.hypot(nx, ny, nz); if (!(nl > 0)) continue; nx /= nl; ny /= nl; nz /= nl; if (nx * p.N[0] + ny * p.N[1] + nz * p.N[2] < 0) { nx = -nx; ny = -ny; nz = -nz; } cx /= R.length; cy /= R.length; cz /= R.length;
      if (nx * p.N[0] + ny * p.N[1] + nz * p.N[2] < 0.7) continue;   // a wild fit (outline over a sharp edge): keep the tangent
      const t = (cx - p.P[0]) * nx + (cy - p.P[1]) * ny + (cz - p.P[2]) * nz; p.P = [p.P[0] + nx * t, p.P[1] + ny * t, p.P[2] + nz * t];
      const N = new THREE.Vector3(nx, ny, nz), U = new THREE.Vector3(...p.e1); U.addScaledVector(N, -U.dot(N)).normalize(); const W = N.clone().cross(U); p.N = [nx, ny, nz]; p.e1 = [U.x, U.y, U.z]; p.e2 = [W.x, W.y, W.z]; }
    // grow each polygon edge into segments of ~a fixed length (shared edges are cut the same way from both sides -> matching joints)
    const SEG = phone ? 0.012 : 0.008;
    for (const p of pts) { const out = []; for (let k = 0; k < p.poly.length; k++) { const a = p.poly[k], b = p.poly[(k + 1) % p.poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / SEG));
        for (let s = 0; s < m; s++) out.push([a[0] + (b[0] - a[0]) * s / m, a[1] + (b[1] - a[1]) * s / m, (a[2] && b[2]) ? 1 : (s === 0 ? a[2] : 0)]); } p.ring = out; }
    // hole share: mask cells under no polyp cell (rock that would show between polyps)
    { const inPoly = (poly, x, y) => { let c = false; for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) { const [xa, ya] = poly[a], [xb, yb] = poly[b]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) c = !c; } return c; };
      let n0 = 0, h0 = 0; for (const q of cells) { if (DE[q] * GCELL < R0 * 3) continue; /* the interior only: the growing edge may show rock between its young polyps (real colonies do) */ const u = gu(q % GN), v = gu((q / GN) | 0); n0++; const X = rockAt(u, v); if (!nearPts(u, v, R0 * 2.8).some((p) => { const [x, y] = loc(p, X); return inPoly(p.poly, x, y); })) h0++; } D.holes.push(n0 ? +(h0 / n0).toFixed(3) : 0); }
    // heights: the colony's own dome (lower toward the outline = a rounded edge), column = measured height, groove = a global field
    const Z3BEND = +(Q.get('z3bend') || 0.15), HCOL = R0 * +(Q.get('z3col') || 2.0), dome = (u, v) => { const t = Math.min(1, edgeF(u, v) / (3.5 * R0)); return 0.22 + 0.82 * t * t * (3 - 2 * t); }, hsAt = (u, v) => { const k = samp(KG, u, v); return Number.isNaN(k) ? 1 : Math.min(1, Z3BEND / Math.max(1e-6, HCOL * dome(u, v) * k)); },
      grooveH = (u, v) => HCOL * dome(u, v) * hsAt(u, v) * +(Q.get('z3groove') || 0.88);   // columns lower over a sharp bend (owner 2026-12-04 'streches': tops drawn out 1.5-1.8x over a rolled edge); Palythoa tissue thins there
    const morph = ctx.morph || Q.get('z3morph') || pickMorph(), tilesM = byMorph[morph];
    const stateOf = (p) => { if (p.bud) return 'bud'; const u = rnd() * (1 - TS.bud); return u < TS.cupped ? 'cupped' : u < TS.cupped + TS.open ? 'open' : 'closed'; };
    const RIMT = tilesM[(rnd() * tilesM.length) | 0];   // ONE RIM per colony (owner 2026-12-01: 'in real life much more uniform because borders are all the same color just the middles are different'): a colony is one clone, so its tentacles and the ring round the disc come from one polyp; only the disc centres vary
    for (const p of pts) { p.st = stateOf(p); p.disc = tilesM[(rnd() * tilesM.length) | 0]; p.tile = Q.get('z3rims') === 'mixed' ? p.disc : RIMT;   /* ?z3rims=mixed = v167 (each polyp its own rim) */ p.rot = rnd() * 6.283; p.mir = rnd() < 0.5 ? -1 : 1; p.hc = HCOL * dome(p.u, p.v) * hsAt(p.u, p.v) * (0.92 + 0.16 * rnd()) * (p.bud ? 0.8 : 1); }
    // outward direction at each polyp (down the edge distance) for the lean of the outline's polyps
    for (const p of pts) { const e0 = edgeD(p.u, p.v), gx = edgeD(p.u + GCELL * 2, p.v) - edgeD(p.u - GCELL * 2, p.v), gy = edgeD(p.u, p.v + GCELL * 2) - edgeD(p.u, p.v - GCELL * 2), gl = Math.hypot(gx, gy) || 1;
      const ox = -gx / gl, oy = -gy / gl, O = [t1.x * ox + t2.x * oy, t1.y * ox + t2.y * oy, t1.z * ox + t2.z * oy], lx = O[0] * p.e1[0] + O[1] * p.e1[1] + O[2] * p.e1[2], ly = O[0] * p.e2[0] + O[1] * p.e2[1] + O[2] * p.e2[2], ll = Math.hypot(lx, ly) || 1; p.out = [lx / ll, ly / ll]; p.lean = p.edge ? 0.35 * Math.max(0, 1 - e0 / (p.r * 1.7)) : 0; }
    if (Q.get('z3dbg')) { const a = [0, 0, 0], b = [0, 0, 0], st = [], fl = [], bd = [], tl = [];   /* ?z3dbg (tools/z3stretch.mjs) */ for (const p of pts) { let m = 1, f0 = 0, bandM = 0; lvert(p, 0, 0, p.hc, a); for (const q of p.poly) { lvert(p, q[0], q[1], p.hc, b); const pl = Math.hypot(q[0], q[1]); if (pl > 1e-4) m = Math.max(m, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / pl);
        { const c = [0, 0, 0], e = [0, 0, 0]; lvert(p, q[0], q[1], grooveH, c); lvert(p, q[0] * 0.9, q[1] * 0.9, p.hc, e); const dx = e[0] - c[0], dy = e[1] - c[1], dz = e[2] - c[2], dn = dx * p.N[0] + dy * p.N[1] + dz * p.N[2]; bandM = Math.max(bandM, Math.hypot(dx - dn * p.N[0], dy - dn * p.N[1], dz - dn * p.N[2]) / p.r); }
        lvert(p, q[0], q[1], 0.001, b); const g = ((p.P[0] + p.e1[0] * q[0] + p.e2[0] * q[1] - b[0]) * p.N[0] + (p.P[1] + p.e1[1] * q[0] + p.e2[1] * q[1] - b[1]) * p.N[1] + (p.P[2] + p.e1[2] * q[0] + p.e2[2] * q[1] - b[2]) * p.N[2]) / p.r; if (Math.abs(g) > Math.abs(f0)) f0 = g; } { const c = [0, 0, 0]; lvert(p, 0, 0, p.hc, c); let lo = 0; for (const q of p.poly) { lvert(p, q[0] * 1.04, q[1] * 1.04, 0.002, b); lo = Math.min(lo, (b[0] - c[0]) * p.N[0] + (b[1] - c[1]) * p.N[1] + (b[2] - c[2]) * p.N[2]); } tl.push(-lo / p.r); }
        st.push(m); fl.push(f0); bd.push(bandM); }
      st.sort((x, y) => x - y); fl.sort((x, y) => x - y); (D.stretch || (D.stretch = [])).push([+st[st.length >> 1].toFixed(2), +st[Math.floor(st.length * 0.95)].toFixed(2), +st[st.length - 1].toFixed(2), st.filter((x) => x > 1.3).length, st.length]);
      tl.sort((x, y) => x - y); (D.tall || (D.tall = [])).push([+tl[tl.length >> 1].toFixed(2), +tl[Math.floor(tl.length * 0.95)].toFixed(2), +tl[tl.length - 1].toFixed(2), tl.filter((x) => x > 3).length]); (D.lvbad || (D.lvbad = [])).push(+(LV.bad / Math.max(1, LV.n)).toFixed(3)); bd.sort((x, y) => x - y); (D.band || (D.band = [])).push([+bd[bd.length >> 1].toFixed(2), +bd[Math.floor(bd.length * 0.95)].toFixed(2), +bd[bd.length - 1].toFixed(2)]); (D.gap || (D.gap = [])).push([+fl[0].toFixed(2), +fl[Math.floor(fl.length * 0.05)].toFixed(2), +fl[Math.floor(fl.length * 0.95)].toFixed(2), +fl[fl.length - 1].toFixed(2)]); }   // stretch: radial 3D / local length (median p95 max n>1.3 n); gap: rock off the polyp's plane / r (min p5 p95 max)
    const T = A.J.tile, AW = A.AW, AH = A.AH;
    const build = (near) => {
      const RG = near ? RINGS_NEAR : RINGS_FAR, pos = [], uv = [], col = [], idx = [], w = [0, 0, 0];
      for (const p of pts) {
        const ring = near ? p.ring : p.poly, K = ring.length; if (K < 3) continue;
        const wt = A.J.walls && A.J.walls[morph], wu = wt == null ? 0 : ((wt % A.J.cols) + 0.5) * T / AW, wv = wt == null ? 0 : (Math.floor(wt / A.J.cols) + 0.5) * T / AH, tc = A.J.polyps[p.tile], ti = p.tile % A.J.cols, tj = Math.floor(p.tile / A.J.cols), cu = (ti + 0.5) * T / AW, cv = (tj + 0.5) * T / AH, hu = 0.5 * T / AW * 0.985, hv = 0.5 * T / AH * 0.985;
        let rm = 0; for (const q of ring) rm += Math.hypot(q[0], q[1]); rm /= K;
        const base = pos.length / 3, tz = TOPZ[p.st] || TOPZ.open;
        const du = ((p.disc % A.J.cols) + 0.5) * T / AW, dv = (Math.floor(p.disc / A.J.cols) + 0.5) * T / AH; let onDisc = false;
        const vert = (x, y, h, f, sh) => { lvert(p, x, y, h, w); pos.push(w[0], w[1], w[2]); const a = Math.atan2(y, x) * p.mir + p.rot, ou = onDisc ? du : cu, ov = onDisc ? dv : cv; uv.push(ou + Math.cos(a) * f * hu, ov + Math.sin(a) * f * hv); col.push(sh, sh, sh); };
        // ring 0 = the joint polygon (groove), free cap vertices go down to the rock (the colony's side)
        for (const q of ring) { const free = q[2] === 1; vert(free ? q[0] * 1.04 : q[0], free ? q[1] * 1.04 : q[1], free ? 0.002 : grooveH, RG[0][1], free ? 0.45 : RG[0][2]); if (free && wt != null) { uv[uv.length - 2] = wu; uv[uv.length - 1] = wv; } }   // the colony's side: plain column colour (the tile's tentacle tips stretched down read as stripes)
        for (let r = 1; r < RG.length; r++) { const [fg, ft, sh] = RG[r], zr = p.hc + tz(ft) * p.r * RIMK, lu = p.out[0] * p.lean * zr, lv = p.out[1] * p.lean * zr;
          for (const q of ring) { const dx = q[0], dy = q[1], L = Math.hypot(dx, dy) || 1, rr = L * 0.55 + rm * 0.45; vert(dx / L * rr * fg + lu, dy / L * rr * fg + lv, zr, ft, sh); } }
        onDisc = true; const dI = pos.length / 3; { const [fg, ft, sh] = RG[RG.length - 1], fd = Math.min(ft, 0.7), zr = p.hc + tz(ft) * p.r * RIMK, lu = p.out[0] * p.lean * zr, lv = p.out[1] * p.lean * zr;   // the disc: the same ring again, skinned from this polyp's own disc (the seam sits where the photo's colour changes, the disc edge)
          for (const q of ring) { const dx = q[0], dy = q[1], L = Math.hypot(dx, dy) || 1, rr = L * 0.55 + rm * 0.45; vert(dx / L * rr * fg + lu, dy / L * rr * fg + lv, zr, fd, sh); } }
        const zc = p.hc + tz(0) * p.r * RIMK; vert(p.out[0] * p.lean * zc, p.out[1] * p.lean * zc, zc, 0, 0.7); onDisc = false;
        // THE COLONY'S SIDE (band 0 where a joint vertex is free): its own vertices, all on the plain wall tile. v188-v190 shared the band's top
        // vertices (this polyp's rim tile) with feet on the wall tile, so one triangle's UVs swept across the WHOLE ATLAS (0.70 -> 0.01): every
        // polyp picture squeezed into a thin band = the long striped streaks on colony edges (owner 2026-12-04 'whats with these streches')
        const dupW = (i) => { pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); uv.push(wu, wv); col.push(col[i * 3], col[i * 3 + 1], col[i * 3 + 2]); return pos.length / 3 - 1; };
        for (let r = 0; r < RG.length - 1; r++) for (let k = 0; k < K; k++) { let a = base + r * K + k, b = base + r * K + (k + 1) % K, c = a + K, d = b + K;
          if (r === 0 && wt != null && (ring[k][2] === 1 || ring[(k + 1) % K][2] === 1)) { a = dupW(a); b = dupW(b); c = dupW(c); d = dupW(d); } idx.push(a, b, c, b, d, c); }
        const cI = dI + K; for (let k = 0; k < K; k++) idx.push(dI + k, dI + (k + 1) % K, cI);
        // the tissue under the polyp (dark; closes any pin-hole at the joints)
        const ub = pos.length / 3; for (const q of ring) vert(q[0], q[1], 0.003, 1.0, 0.22); vert(0, 0, 0.003, 1.0, 0.22); for (let k = 0; k < K; k++) idx.push(ub + k, ub + (k + 1) % K, ub + K);
      }
      // winding: built counter-clockwise in each polyp's (e1, e2) = facing its N
      if (Q.get('z3dbg')) { let bad = 0; const tu = T / AW, tv = T / AH; for (let i = 0; i < idx.length; i += 3) { const A_ = idx[i], B_ = idx[i + 1], C_ = idx[i + 2]; const su = Math.max(uv[A_ * 2], uv[B_ * 2], uv[C_ * 2]) - Math.min(uv[A_ * 2], uv[B_ * 2], uv[C_ * 2]), sv = Math.max(uv[A_ * 2 + 1], uv[B_ * 2 + 1], uv[C_ * 2 + 1]) - Math.min(uv[A_ * 2 + 1], uv[B_ * 2 + 1], uv[C_ * 2 + 1]); if (su > tu || sv > tv) bad++; } (D.uvsweep || (D.uvsweep = [])).push(bad); }   // triangles whose UVs leave one atlas tile (must be 0)
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere(); return geo; };
    // PHONES (PERF.md rule 8: draw calls and memory must not grow): the light build only, merged per rock below into one draw
    if (phone) { const gF = build(false); D.polyps += pts.length; D.trisFar += gF.index.count / 3; (D.centres || (D.centres = [])).push([+sx.toFixed(3), +sy.toFixed(3), +sz.toFixed(3), +Rc.toFixed(3), morph, pts.length, +n.x.toFixed(2), +n.y.toFixed(2), +n.z.toFixed(2)]); return { c: new THREE.Vector3(sx, sy, sz), r: Rc, gF, morph }; }
    const gN = build(true), gF = build(false), mN = new THREE.Mesh(gN, A.mat), mF = new THREE.Mesh(gF, A.mat);
    for (const m of [mN, mF]) { m.castShadow = false; m.receiveShadow = true; m.name = 'zoa3'; scene.add(m); } mF.visible = false;
    D.polyps += pts.length; D.tris += gN.index.count / 3; D.trisFar += gF.index.count / 3;
    const c = new THREE.Vector3(sx, sy, sz); (D.centres || (D.centres = [])).push([+sx.toFixed(3), +sy.toFixed(3), +sz.toFixed(3), +Rc.toFixed(3), morph, pts.length, +n.x.toFixed(2), +n.y.toFixed(2), +n.z.toFixed(2)]);
    return { c, r: Rc, mN, mF, n: n.clone(), morph };
  }
  if (phone) { if (colonies.length) { const { mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js'), gm = mergeGeometries(colonies.map((o) => o.gF)); gm.computeBoundingBox(); gm.computeBoundingSphere();
      const m = new THREE.Mesh(gm, A.mat); m.castShadow = false; m.receiveShadow = true; m.name = 'zoa3'; scene.add(m); for (const o of colonies) o.gF.dispose(); }
    return { assign: () => {}, colonies, patches: colonies }; }
  const NEAR_D = +(Q.get('z3near') || 1.4); let last = null;
  const assign = (cam) => { if (last && last.distanceTo(cam.position) < 0.1) return; last = (last || new THREE.Vector3()).copy(cam.position);
    for (const o of colonies) { const nearP = o.c.distanceTo(cam.position) - o.r < NEAR_D; o.mN.visible = nearP; o.mF.visible = !nearP; } };
  return { assign, colonies, patches: colonies };
}
