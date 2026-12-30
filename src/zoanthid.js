// ZOANTHID MATS v2 (ROUTE v2, builds/zoanthid/ROUTE.md, 2026-11-25). Owner: "we need it looking like a solid mat ... pick out each polyp,
// make each one 3d ... cut the map at the joint between any polyp and others so you can paste them onto rocks ... align the edges with
// real rock shapes". v1 (scattered instanced polyps, src/zoanthid.js.bak-v1) showed rock between polyps: rejected.
// Each mat = one Gemini picture straight down (ref/pics/zoanthid/mats), made offline by tools/zoa_mat.py into: colour (the picture), a
// height field of every polyp's own shape over its own outline (cups, discs, knobs, tilts as drawn), a polyp LABEL map (tissue goes to
// the nearest polyp, so label edges are the joints), a relief normal map, and the joint list.
// In the tank each patch takes a window of a mat (turned / mirrored), lays it on the rock along the patch's normal (rays against the rock
// triangles near the spot, the surface's own normal blended in = drape), and CUTS WHOLE POLYPS ONLY where the rock fails it: no rock under
// it, the rock turns away (> ~70 deg from the patch), cave, outside the patch outline, or another piece there; then only the polyps still
// joined to the middle one stay. A skirt down to the rock along the cut edge shows the edge polyps' sides, never a paper edge.
// P620 (PERF.md): one mesh per patch, a 5 mm grid near and a 12 mm grid beyond 1.2 m (switched by distance); no shadows cast.
import * as THREE from 'three';

const MATS = (new URLSearchParams(location.search).get('zoamats') || 'C,E').split(',');
const CELL = [0.005, 0.012], NEAR_D = 1.2;

async function readPixels(url) {   // one-off read of an 8-bit PNG; the canvas is released at once (iOS canvas budget, TASTE 10)
  let img = null;   // own retries (PERF rule 10: phones on weak LTE drop requests; new Image() is not covered by src/phone.js). Never a WebP twin: heights / labels must stay exact
  for (let k = 0; k < 5 && !img; k++) img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = url + (k ? '?r=' + k : ''); });
  if (!img) throw new Error('zoanthid map failed: ' + url);
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; c.width = c.height = 0; return { w: img.width, h: img.height, d };
}

let MATS_P = null;   // ISLE MATS (2026-12-01): the tower + terrace share the main rock's mat pictures (no second GPU copy: phone memcheck 375 of 387 MB)
export async function placeZoanthids(ctx) {
  const { scene, rock, underwater, rnd, avoid, sandY, cave, Q, phone } = ctx, D = { patches: 0, polyps: 0, tris: 0, tried: 0, why: {} };
  if (ctx.extra) (window.ZOA_DBG_X || (window.ZOA_DBG_X = {}))[rock.name] = D; else window.ZOA_DBG = D;
  const prof = await fetch('models/coral/zoa_prof.json').then((r) => r.json()), R0 = prof.disc_r_m;
  const TL = new THREE.TextureLoader(), tx = async (f, srgb) => { const t = await TL.loadAsync('models/coral/' + f); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; return t; };
  const FILL = +(Q.get('zoafill') || 0.3), GAIN = +(Q.get('zoagain') || 1.0), HS = +(Q.get('zoahs') || 0.35), DOME = +(Q.get('zoadome') || 0.3);   // per-patch dome: 0.9 made a colony of merged patches bumpy (one dome each)   // HS: full height relief (1) fought the picture's own drawn shading = melted look (2026-11-25)
  const mats = await (MATS_P || (MATS_P = Promise.all(MATS.map(async (id) => {
    const [J, col, nrm, hg, lb] = await Promise.all([fetch(`models/coral/zoa_${id}.json`).then((r) => r.json()), tx(`zoa_${id}_col.jpg`, true), tx(`zoa_${id}_nrm.png`, false),
      readPixels(`models/coral/zoa_${id}_hgt.png`), readPixels(`models/coral/zoa_${id}_lab.png`)]);
    const N = J.W * J.H, hgt = new Float32Array(N), lab = new Uint16Array(N);
    for (let i = 0; i < N; i++) { hgt[i] = hg.d[i * 4] / 255 * J.h_max_r; lab[i] = lb.d[i * 4] | (lb.d[i * 4 + 1] << 8); }
    const adj = new Map(); for (const [u, v] of J.joints) { (adj.get(u) || adj.set(u, []).get(u)).push(v); (adj.get(v) || adj.set(v, []).get(v)).push(u); }
    const mpp = (2 * R0) / J.d_px;   // metres a pixel: d_px = one nominal polyp diameter = 2 R0 (zoa_prof.json, real size x tank scale)
    const mat = underwater(new THREE.MeshStandardMaterial({ map: col, normalMap: nrm, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.6, metalness: 0,
      color: new THREE.Color().setScalar(GAIN), emissiveMap: col, emissive: new THREE.Color().setScalar(FILL), vertexColors: true }));
    // STEEP FACES = column skin (tools/zoa_mat.py wall_col: the cups' smooth lips), not the top-down picture stretched down a wall (R4 trap: 'foil')
    const wallC = new THREE.Color().setRGB(...J.wall_col, THREE.SRGBColorSpace), ub = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => { ub(sh, r); sh.uniforms.uWallCol = { value: wallC };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aWall; varying float vWall;').replace('#include <uv_vertex>', '#include <uv_vertex>\n  vWall = aWall;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uWallCol; varying float vWall;')
        .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb = mix(diffuseColor.rgb, uWallCol, vWall);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance = mix(totalEmissiveRadiance, emissive * uWallCol, vWall);'); };
    mat.customProgramCacheKey = () => 'zoa2';
    return { id, J, hgt, lab, adj, mpp, mat, cen: new Map(J.polyps.map((p) => [p.id, p])) };
  }))));
  // ROCK TRIANGLES (world space) + their normals and centres, for the spot search and the rays
  rock.updateMatrixWorld(true); const g = rock.geometry, P = g.getAttribute('position'), I = g.index, nT = I ? I.count / 3 : P.count / 3, vi = (t, k) => I ? I.getX(t * 3 + k) : t * 3 + k;
  const TV = new Float32Array(nT * 9), TN = new Float32Array(nT * 3), TC = new Float32Array(nT * 3), TA = new Float32Array(nT), cum = new Float64Array(nT); let tot = 0;
  { const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    for (let t = 0; t < nT; t++) { a.fromBufferAttribute(P, vi(t, 0)).applyMatrix4(rock.matrixWorld); b.fromBufferAttribute(P, vi(t, 1)).applyMatrix4(rock.matrixWorld); c.fromBufferAttribute(P, vi(t, 2)).applyMatrix4(rock.matrixWorld);
      TV.set([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z], t * 9); n.subVectors(b, a).cross(c.clone().sub(a)); const ar = n.length() / 2; n.normalize();
      TN.set([n.x, n.y, n.z], t * 3); TC.set([(a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3], t * 3); TA[t] = ar; tot += ar; cum[t] = tot; } }
  const FRONT = ctx.front ? ctx.front : (() => { let x = 0, z = 0; for (let t = 0; t < nT; t++) { x += TC[t * 3] * TA[t]; z += TC[t * 3 + 2] * TA[t]; } x /= tot; z /= tot;   // rock centre -> cave mouth, flat
    if (!cave) return [0, 0]; const dx = cave[0] - x, dz = cave[1] - z, l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; })();
  const pickTri = () => { const u = rnd() * tot; let lo = 0, hi = nT - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < u) lo = m + 1; else hi = m; } return lo; };
  // spots: on the rock, off the sand, not in the cave mouth (0.6 m; 1.4 m, the mushrooms' rule, kept the whole cave face bare) and with open
  // water above (no arch / overhang over it: the mushrooms' 2026-11-24 'dangling from the cave edge' guard)
  const CAVE_R = +(Q.get('zoacave') || 0.6), openAbove = (x, y, z, nx, nz) => !(ctx.rockTop && ctx.rockTop(x + nx * 0.06, z + nz * 0.06) > y + 0.1);   // tested 6 cm out from the surface, as the mushrooms
  const okSpot = (x, y, z, nx, ny, nz) => ny > -0.05 && y > sandY(x, z) + 0.12 && !(cave && Math.hypot(x - cave[0], z - cave[1]) < CAVE_R) && openAbove(x, y, z, nx, nz);
  // ray (origin o, dir d) against a list of triangles: nearest hit -> [t, triangle]
  const ray = (ox, oy, oz, dx, dy, dz, list) => { let best = Infinity, bt = -1;
    for (const t of list) { const k = t * 9, ax = TV[k], ay = TV[k + 1], az = TV[k + 2], e1x = TV[k + 3] - ax, e1y = TV[k + 4] - ay, e1z = TV[k + 5] - az, e2x = TV[k + 6] - ax, e2y = TV[k + 7] - ay, e2z = TV[k + 8] - az;
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue; const inv = 1 / det;
      const sx = ox - ax, sy = oy - ay, sz = oz - az, u = (sx * px + sy * py + sz * pz) * inv; if (u < 0 || u > 1) continue;
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue;
      const tt = (e2x * qx + e2y * qy + e2z * qz) * inv; if (tt > 0 && tt < best) { best = tt; bt = t; } }
    return bt < 0 ? null : [best, bt]; };
  // COLONIES (2026-11-25: one patch = one mat window, 15-30 cm, too small for the bare face): each colony grows from a first patch by more
  // patches set edge to edge round it; where two meet, polyps that would overlap are cut at their joints = a crevice between polyps,
  // as where two real colonies meet. Colonies apart from each other (TASTE 7.2 repeats apart).
  const NCOL = ctx.ncol ?? +(Q.get('zoa') || (phone ? 4 : 6)), PER = ctx.per ?? +(Q.get('zoaper') || (phone ? 6 : 8)), patches = [], placed = [], ZP = [];
  let col = null, colN = 0, cols = 0, growTry = 0;
  for (let k = 0; k < 6000 && (cols < NCOL || (col && colN < PER)); k++) {
    let t0 = pickTri();
    if (col && colN < PER && growTry < 800) { growTry++;   // grow: a spot one patch-width from one of this colony's patches, not over the others
      const base = col[(rnd() * col.length) | 0]; let found = false;
      for (let tt = 0; tt < 300 && !found; tt++) { const t = pickTri(), d = Math.hypot(TC[t * 3] - base.x, TC[t * 3 + 1] - base.y, TC[t * 3 + 2] - base.z);
        if (d > (base.r + 0.14) * 0.5 && d < (base.r + 0.14) * 0.7 && col.every((p) => Math.hypot(TC[t * 3] - p.x, TC[t * 3 + 1] - p.y, TC[t * 3 + 2] - p.z) > (p.r + 0.1) * 0.45)) { t0 = t; found = true; } }   // overlapping: the new patch's polyps that would cover placed ones are cut at their joints, the rest fill the gaps (0.7-0.95 left rock channels between patches)
      if (!found) continue; }
    else { if (cols >= NCOL) break; col = null; colN = 0; growTry = 0;
      // a new colony starts where the rock is BAREST (the point of this piece: ROCK-COVER.md): of ~80 candidate spots, the one with the
      // most clear room round it (no coral, mushroom, shell or colony within the largest radius)
      let best = -1, bestR = -1, _q = new THREE.Vector3();
      for (let tt = 0; tt < 80; tt++) { const t = pickTri(), x = TC[t * 3], y = TC[t * 3 + 1], z = TC[t * 3 + 2];
        if (!okSpot(x, y, z, TN[t * 3], TN[t * 3 + 1], TN[t * 3 + 2]) || TN[t * 3 + 1] > 0.8) continue;
        if (placed.some((p) => Math.hypot(p.x - x, p.y - y, p.z - z) < 0.8)) continue; _q.set(x, y, z); let cr = 0;
        for (const rr of [0.1, 0.2, 0.3, 0.45, 0.6]) { if (avoid(_q, rr) || placed.some((p) => Math.hypot(p.x - x, p.y - y, p.z - z) < rr + p.r)) break; cr = rr; }
        const sc = cr + 0.25 * Math.max(0, TN[t * 3] * FRONT[0] + TN[t * 3 + 2] * FRONT[1]);   // ties (most walls are wholly bare) go to the FRONT face: the one with the cave mouth, where the views start
        if (sc > bestR) { bestR = sc; best = t; } }
      if (best < 0) continue; t0 = best; }
    const sx = TC[t0 * 3], sy = TC[t0 * 3 + 1], sz = TC[t0 * 3 + 2]; D.tried++;
    if (!okSpot(sx, sy, sz, TN[t0 * 3], TN[t0 * 3 + 1], TN[t0 * 3 + 2])) { D.why.spot = (D.why.spot || 0) + 1; continue; }
    if (!col && placed.some((p) => Math.hypot(p.x - sx, p.y - sy, p.z - sz) < 0.8)) continue;   // a new colony: apart from the others
    if (!col && cols < Math.ceil(NCOL * 0.67) && TN[t0 * 3 + 1] > 0.6) continue;   // most colonies start on a WALL (the bare faces, ROCK-COVER.md); tops are already crowded with corals
    if (avoid(new THREE.Vector3(sx, sy, sz), 0.05)) { D.why.avoid0 = (D.why.avoid0 || 0) + 1; continue; }
    const M = col ? col.M : mats[(rnd() * mats.length) | 0], matW = M.J.W * M.mpp, PR = Math.min(matW * 0.45, ctx.pr ? ctx.pr[0] + rnd() * ctx.pr[1] : 0.1 + rnd() * 0.08);   // ctx.pr: smaller windows on a bumpy rock (terrace) follow it without breaking up
    // the rock under this patch: triangles within reach; patch normal = their area-weighted normal (small bumps do not tilt the mat)
    const near = [], n = new THREE.Vector3();
    for (let t = 0; t < nT; t++) { const dx = TC[t * 3] - sx, dy = TC[t * 3 + 1] - sy, dz = TC[t * 3 + 2] - sz, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < (PR + 0.08) ** 2) { near.push(t); if (d2 < (PR * 0.7) ** 2) { n.x += TN[t * 3] * TA[t]; n.y += TN[t * 3 + 1] * TA[t]; n.z += TN[t * 3 + 2] * TA[t]; } } }
    if (n.lengthSq() < 1e-12) continue;
    { let aw = 0; for (const t of near) { const dx = TC[t * 3] - sx, dy = TC[t * 3 + 1] - sy, dz = TC[t * 3 + 2] - sz; if (dx * dx + dy * dy + dz * dz < (PR * 0.7) ** 2) aw += TA[t]; }
      if (n.length() / aw < (ctx.flat || 0.78)) {   // measured on the front face: 0.75-0.91 (its real relief), sharp ridges below
        D.why.curved = (D.why.curved || 0) + 1; continue; } }   // fairly flat rock only: on ridges / sharp bends one flat window breaks into fragments ('brown pieces')
    n.normalize(); if (n.y < -0.05 || n.y > 0.8) {   // walls AND slopes (the front face above the cave leans back: patch normal 0.41-0.77 up); not flat tops
      D.why.normal = (D.why.normal || 0) + 1; continue; }   // walls only: the bare faces; tops are crowded with corals and their ridges chop mats up
    const t1 = new THREE.Vector3(0, 1, 0).cross(n); if (t1.lengthSq() < 1e-6) t1.set(1, 0, 0); t1.normalize(); const t2 = n.clone().cross(t1);
    const rot = rnd() * Math.PI * 2, mir = rnd() < 0.5 ? -1 : 1, cr = Math.cos(rot), sr = Math.sin(rot);
    const wcx = (PR + rnd() * (matW - 2 * PR)) / M.mpp, wcy = (PR + rnd() * (matW - 2 * PR)) / M.mpp;   // window centre in the mat (pixels)
    const toPx = (u0, v0) => [wcx + (mir * (u0 * cr - v0 * sr)) / M.mpp, wcy + (u0 * sr + v0 * cr) / M.mpp];
    // GRID over the patch disc: every vertex -> mat pixel (label, height) and a ray onto the rock
    const build = (cell) => {
      const G = Math.ceil(PR / cell), S = 2 * G + 1, NV = S * S, dep = new Float32Array(NV), lif = new Float32Array(NV), org = new Float32Array(NV * 3), pos = new Float32Array(NV * 3), uv = new Float32Array(NV * 2), labV = new Int32Array(NV).fill(-1), noRock = new Int32Array(NV).fill(-1), hitV = new Float32Array(NV * 3);
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const v = j * S + i, u0 = (i - G) * cell, v0 = (j - G) * cell; if (Math.hypot(u0, v0) > PR + 2 * cell) continue;
        const [mx, my] = toPx(u0, v0), px = Math.round(mx), py = Math.round(my); if (px < 0 || py < 0 || px >= M.J.W || py >= M.J.H) continue;
        const l = M.lab[py * M.J.W + px], ox = sx + t1.x * u0 + t2.x * v0 + n.x * 0.25, oy = sy + t1.y * u0 + t2.y * v0 + n.y * 0.25, oz = sz + t1.z * u0 + t2.z * v0 + n.z * 0.25, h = ray(ox, oy, oz, -n.x, -n.y, -n.z, near);
        const tn = h ? h[1] * 3 : 0; if (!h || h[0] > 0.5 || TN[tn] * n.x + TN[tn + 1] * n.y + TN[tn + 2] * n.z < 0.35) { noRock[v] = l; continue; }   // no rock, or it turns away (> ~70 deg)
        const e = Math.hypot(u0, v0) / PR;
        dep[v] = h[0]; lif[v] = (HS * M.hgt[py * M.J.W + px] + DOME * (1 - Math.min(1, e) ** 2) + 0.25) * R0;   // the polyp's own relief (gentle: the picture already carries its shading) + the colony's dome (mat edge view)
        org[v * 3] = ox; org[v * 3 + 1] = oy; org[v * 3 + 2] = oz; uv.set([mx / M.J.W, my / M.J.H], v * 2); labV[v] = l; }
      // the mat follows the rock's BROAD shape (depth smoothed over ~3 cm), never below the real rock, lifted straight along the patch normal.
      // (first try pushed each point out along the rock's local normal: on bumpy rock those swing every few cm = a warped, swirled picture)
      const K = Math.max(1, Math.round(0.03 / cell)), sm = new Float32Array(NV).fill(NaN);
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const v = j * S + i; if (labV[v] < 0) continue; let a = 0, w = 0;
        for (let b = -K; b <= K; b++) for (let c = -K; c <= K; c++) { const ii = i + c, jj = j + b; if (ii < 0 || jj < 0 || ii >= S || jj >= S) continue; const u = jj * S + ii; if (labV[u] < 0) continue; a += dep[u]; w++; }
        sm[v] = Math.min(a / w, dep[v]); }
      for (let v = 0; v < NV; v++) { if (labV[v] < 0) continue; const d = sm[v] - lif[v], o = v * 3;
        pos.set([org[o] - n.x * d, org[o + 1] - n.y * d, org[o + 2] - n.z * d], o); const db = dep[v] + 0.004; hitV.set([org[o] - n.x * db, org[o + 1] - n.y * db, org[o + 2] - n.z * db], o); }
      return { G, S, NV, pos, uv, labV, noRock, hitV, cell };
    };
    const F = build(CELL[0]);
    // POLYPS of this window: drop whole polyps only (= cuts along joints): any part with no rock under it, mostly outside the patch outline,
    // the cave, or another piece there
    const stat = new Map(), st = (l) => stat.get(l) || stat.set(l, { n: 0, bad: 0, out: 0, x: 0, y: 0, z: 0 }).get(l);
    for (let v = 0; v < F.NV; v++) { const i = v % F.S, j = (v / F.S) | 0, rr = Math.hypot((i - F.G) * F.cell, (j - F.G) * F.cell);
      if (F.noRock[v] >= 0 && rr <= PR) st(F.noRock[v]).bad++;
      const l = F.labV[v]; if (l < 0) continue; const s = st(l); s.n++; if (rr > PR) s.out++; else { s.x += F.pos[v * 3]; s.y += F.pos[v * 3 + 1]; s.z += F.pos[v * 3 + 2]; } }
    const keep = new Set(), _p = new THREE.Vector3();
    for (const [l, s] of stat) { if (l <= 0 || s.n < 3) continue; const pin = s.n - s.out; if (s.bad > 0 || pin < s.n * 0.6) continue;
      if ((M.cen.get(l) || {}).kind === 'rock') continue;   // a bit of rock in the Gemini picture (tools/zoa_mat.py 'rock'): never part of a mat
      _p.set(s.x / pin, s.y / pin, s.z / pin); const pr = M.cen.get(l), rr = pr ? pr.r * M.mpp : R0;
      if (avoid(_p, rr * 0.8)) { D.why.avoid = (D.why.avoid || 0) + 1; continue; }
      if (ZP.some((q) => Math.hypot(q[0] - _p.x, q[1] - _p.y, q[2] - _p.z) < (q[3] + rr) * 0.6)) continue;   // 0.8 left dark seams (rock + skirts) between a colony's patches   // a neighbour patch's polyp is already there: cut here (a joint)
      if ((cave && Math.hypot(_p.x - cave[0], _p.z - cave[1]) < CAVE_R) || !openAbove(_p.x, _p.y - 0.03, _p.z, n.x, n.z)) continue; keep.add(l); }
    // only polyps still joined (through joints) to the middle polyp
    const mid = F.labV[F.G * F.S + F.G]; if (!keep.has(mid)) { D.why.mid = (D.why.mid || 0) + 1; continue; }
    const conn = new Set([mid]), q = [mid]; while (q.length) { const u = q.pop(); for (const w of (M.adj.get(u) || [])) if (keep.has(w) && !conn.has(w)) { conn.add(w); q.push(w); } }
    // COMPACT ONLY (2026-11-25: on a narrow ridge a patch cut down to a chain of polyps = 'brown twigs'): prune polyps with < 2 kept
    // neighbours (strings and dangling ends), keep the part still joined to the middle, and drop the patch if that fills < ~1/3 of its disc
    for (let it = 0; it < 3; it++) for (const u of [...conn]) { if (u === mid) continue; const nb = (M.adj.get(u) || []).filter((w) => (M.cen.get(w) || {}).kind !== 'rock'), k = nb.filter((w) => conn.has(w)).length;
      if (k < 2 || k < nb.length * 0.5) conn.delete(u); }   // a polyp stays only if at least half its own neighbours stayed: compact outlines, no fingers (2026-11-25 cave-face view)
    { const c2 = new Set([mid]), q2 = [mid]; while (q2.length) { const u = q2.pop(); for (const w of (M.adj.get(u) || [])) if (conn.has(w) && !c2.has(w)) { c2.add(w); q2.push(w); } } conn.clear(); for (const u of c2) conn.add(u); }
    if (conn.size < Math.max(8, 0.3 * (PR / R0) ** 2 * 0.75)) { D.why.small = (D.why.small || 0) + 1; continue; }
    // MESH for a grid (fine or coarse): triangles of kept polyps; skirt quads down to the rock along every cut edge
    const mesh = (B) => { const idx = [], ok = (v) => B.labV[v] >= 0 && conn.has(B.labV[v]), sk = [];
      for (let j = 0; j < B.S - 1; j++) for (let i = 0; i < B.S - 1; i++) { const a = j * B.S + i, b = a + 1, c = a + B.S, d = c + 1;
        if (ok(a) && ok(b) && ok(c)) idx.push(a, b, c); if (ok(b) && ok(c) && ok(d)) idx.push(b, d, c); }   // counter-clockwise seen from outside (t1 x t2 = n); first build had them facing the rock
      const ec = new Map(), key = (x, y) => (x < y ? x * 1e7 + y : y * 1e7 + x);
      for (let k = 0; k < idx.length; k += 3) for (const [x, y] of [[idx[k], idx[k + 1]], [idx[k + 1], idx[k + 2]], [idx[k + 2], idx[k]]]) { const kk = key(x, y); ec.set(kk, (ec.get(kk) || 0) + 1); }
      const pos = Array.from(B.pos), uvA = Array.from(B.uv), shade = new Array(B.NV).fill(1);
      for (let k = 0; k < idx.length; k += 3) for (const [x, y] of [[idx[k], idx[k + 1]], [idx[k + 1], idx[k + 2]], [idx[k + 2], idx[k]]]) { if (ec.get(key(x, y)) !== 1) continue;
        const bx = pos.length / 3; pos.push(B.hitV[x * 3], B.hitV[x * 3 + 1], B.hitV[x * 3 + 2], B.hitV[y * 3], B.hitV[y * 3 + 1], B.hitV[y * 3 + 2]); uvA.push(B.uv[x * 2], B.uv[x * 2 + 1], B.uv[y * 2], B.uv[y * 2 + 1]); shade.push(0.45, 0.45);
        sk.push(x, bx, y, y, bx, bx + 1); }   // the edge polyp's side: its rim colour running down, darker toward the rock (AO)
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvA, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(shade.flatMap((s) => [s, s, s]), 3)); geo.setIndex(idx.concat(sk)); geo.computeVertexNormals();
      const NN = geo.getAttribute('normal'), wall = new Float32Array(NN.count);   // how much of a wall each vertex is (0 = faces out like the mat, 1 = side-on)
      for (let i = 0; i < NN.count; i++) { const c = NN.getX(i) * n.x + NN.getY(i) * n.y + NN.getZ(i) * n.z; wall[i] = i >= B.NV ? 1 : THREE.MathUtils.smoothstep(0.75 - c, 0, 0.45); }
      geo.setAttribute('aWall', new THREE.Float32BufferAttribute(wall, 1));
      const used = new THREE.Box3(), _u = new THREE.Vector3(), PA = geo.getAttribute('position'), IX = geo.index.array;   // bounds from the USED vertices only: the grid's unused points sit at 0,0,0 (a 6 m sphere spoiled frustum culling)
      for (let k = 0; k < IX.length; k++) used.expandByPoint(_u.fromBufferAttribute(PA, IX[k]));
      geo.boundingBox = used; geo.boundingSphere = used.getBoundingSphere(new THREE.Sphere()); return geo; };
    const gF = mesh(F), gC = mesh(build(CELL[1]));
    const mF = { geometry: gF }, mC = { geometry: gC };   // merged per colony below
    const c = new THREE.Vector3(sx, sy, sz); patches.push({ c, r: PR, mF, mC, mat: M.mat }); placed.push({ x: sx, y: sy, z: sz, r: PR });
    for (const l of conn) { const st2 = stat.get(l), pin = st2.n - st2.out, pr = M.cen.get(l); ZP.push([st2.x / pin, st2.y / pin, st2.z / pin, pr ? pr.r * M.mpp : R0]); }
    if (!col) { col = []; col.M = M; cols++; } col.push({ x: sx, y: sy, z: sz, r: PR }); colN++; D.colonies = cols; patches[patches.length - 1].col = cols;
    D.patches++; D.polyps += conn.size; D.tris += gF.index.count / 3; D.trisC = (D.trisC || 0) + gC.index.count / 3;
  }
  D.centres = patches.map((p) => [+p.c.x.toFixed(3), +p.c.y.toFixed(3), +p.c.z.toFixed(3), +p.r.toFixed(3)]);
  // ONE MESH PER COLONY AND DETAIL LEVEL (draw calls: PERF.md < ~150): the colony's patches share one mat picture, so they merge
  const { mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js'), colonies = [];
  for (let ci = 1; ci <= cols; ci++) { const P2 = patches.filter((p) => p.col === ci); if (!P2.length) continue;
    const box = new THREE.Box3(); for (const p of P2) box.expandByPoint(p.c); const c = box.getCenter(new THREE.Vector3()), r = Math.max(...P2.map((p) => p.c.distanceTo(c) + p.r));
    const mk = (k) => { const gm = mergeGeometries(P2.map((p) => p[k].geometry)), bb = new THREE.Box3(); for (const p of P2) bb.union(p[k].geometry.boundingBox); gm.boundingBox = bb; gm.boundingSphere = bb.getBoundingSphere(new THREE.Sphere());
      const m = new THREE.Mesh(gm, P2[0].mat); m.castShadow = false; m.receiveShadow = true; m.name = 'zoanthids'; scene.add(m); return m; };
    const o = { c, r, mF: mk('mF'), mC: mk('mC') }; o.mC.visible = false; colonies.push(o); }
  let last = null; const assign = (cam) => { if (last && last.distanceTo(cam.position) < 0.1) return; last = (last || new THREE.Vector3()).copy(cam.position);
    for (const p of colonies) { const nearP = p.c.distanceTo(cam.position) - p.r < NEAR_D; p.mF.visible = nearP; p.mC.visible = !nearP; } };
  return { assign, patches, colonies };
}
