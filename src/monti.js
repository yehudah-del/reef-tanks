// PLATING MONTIPORA on the rock WALLS, v2 (2026-12-02; v1 = src/monti.js.bak-v179, owner: 'orange play-do on top, black on bottom,
// white filling. very sparse placements ... lets do several colors this way'; builds/monti/ROUTE.md v2, ROCK-COVER try 19/20).
// What v1 got wrong and what this does instead (measured on Commons 'Leaf plate montipora.gk.jpg', v002):
//  - skin: v1 = Gemini's smooth orange drawing. Now a seamless TISSUE TILE cut from each colour form's own living photo
//    (tools/monti_skin.py -> models/coral/monti_t_<form>.png + _n_ relief), polyps at real size (tile metres from the measured spacing),
//    a second rotated lookup blended by low noise so the tile never shows as a grid.
//  - underside: v1 = lit only by a 0.036 fill (black-purple). Real underside = the same tissue, smooth, seen in shade at ~0.24-0.35 of the
//    lit top (v002: lum 40-59 vs 167-175, warm brown). Same tissue colour, no polyps, plus bounce light from the sand (uUnder).
//  - edge: v1 = Gemini's wide cream band on top + a cream strip. Real = tissue colour to the edge, a 2-3 mm pale growing margin.
//  - shape: v1 = one plate outline stamped 39 times. Each plate now its own wave (2-4 lobes, up to ~6 % of its width, v002's rims),
//    built on the CPU and merged per colour form (one mesh a form, exact normals and solid tests).
//  - placement: v1 = 11 clusters of 3-7 plates. Now denser clusters of 6-10 overlapping tiers 4-9 cm apart (v002 stacks), more clusters,
//    colour form random per cluster (owner: 'several colors'). Still only below 0.75 m: a shelf shows its face only to a viewer above it.
// ?noplate off, ?plates=<main,tower,terrace> clusters, ?plateforms=rust,pink,... allowed forms, ?plateunder= bounce, ?platemargin= mm.
import * as THREE from 'three';

const FORMS_ALL = ['rust', 'pink', 'green', 'lilac'];

// one plate in plate units (x along the wall, y up, z out of the wall; the attached point at the origin), its own rim wave
function plateGeo(J, lobes) {
  const keep = J.L.map((l, i) => (l > 0.05 && i % 2 === 0 ? i : -1)).filter((i) => i >= 0), A = keep.length, RN = 6;
  const [ax] = J.attach, Lmax = Math.max(...J.L), wv = J.wave;
  const waveAt = (x) => { const f = Math.min(1, Math.max(0, x + ax)) * (wv.length - 1), k = Math.min(wv.length - 2, Math.floor(f)), t = f - k; return wv[k] * (1 - t) + wv[k + 1] * t; };
  const pos = [], rimD = [], ao = [], idx = [];
  const ring = (i) => Math.pow(i / RN, 0.8);
  const pt = (a, l, r, bot) => { const d = l * r * 0.985, x = Math.sin(a) * d, z = Math.cos(a) * d, dn = d / Lmax;
    let y = 0.16 * dn * dn * Lmax + waveAt(x) * 2.4 * dn * dn;
    for (const L of lobes) y += L.a * dn * dn * Math.sin(L.k * a + L.p);   // this plate's own undulating rim
    { const c = Math.max(0, (dn - 0.72) / 0.28); y += lobes.curl * c * c * Lmax; }   // the lip curls up over the outer quarter (v002)
    if (bot) y -= 0.032 * (1 - dn) + 0.011;   // ~1 cm at the wall, ~3 mm at the rim for a 0.3 m plate
    return [x, y, z, (l - d) / 1, 0.62 + 0.38 * Math.min(1, dn / 0.45)]; };
  const add = (p) => { pos.push(p[0], p[1], p[2]); rimD.push(p[3]); ao.push(p[4]); return pos.length / 3 - 1; };
  const surf = [];
  for (const bot of [0, 1]) { const S = []; for (let i = 0; i <= RN; i++) { const row = []; for (const k of keep) row.push(add(pt(J.angs[k], J.L[k], ring(i), bot))); S.push(row); } surf.push(S); }
  const top = [], und = [];
  for (let i = 0; i < RN; i++) for (let j = 0; j < A - 1; j++) { let S = surf[0], a = S[i][j], b = S[i][j + 1], c = S[i + 1][j], d = S[i + 1][j + 1]; top.push(a, c, b, b, c, d);
    S = surf[1]; a = S[i][j]; b = S[i][j + 1]; c = S[i + 1][j]; d = S[i + 1][j + 1]; und.push(a, b, c, b, d, c); }
  for (let j = 0; j < A - 1; j++) { const a = surf[0][RN][j], b = surf[0][RN][j + 1], c = surf[1][RN][j], d = surf[1][RN][j + 1]; top.push(a, c, b, b, c, d); }   // the edge strip (rimD 0 = margin colour)
  const P = []; for (let i = 1; i <= RN; i++) for (let j = 0; j < A; j += 2) { const v = surf[0][i][j]; P.push([pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], i / RN]); }
  const back = []; for (let j = 0; j < A; j += 3) { const v = surf[1][1][j]; back.push([pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]]); }
  return { pos, rimD, ao, top, und, P, back };
}

// rock surface samples, area-even (as the mushroom carpets, ROCK-COVER try 14)
function sampleRock(m, n, rnd) {
  m.updateMatrixWorld(true); const g = m.geometry, P = g.getAttribute('position'), I = g.index, nT = I ? I.count / 3 : P.count / 3, cum = new Float32Array(nT);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(); let tot = 0;
  const vi = (t, k) => (I ? I.getX(t * 3 + k) : t * 3 + k), get = (v, i) => v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld);
  for (let t = 0; t < nT; t++) { get(A, vi(t, 0)); get(B, vi(t, 1)); get(C, vi(t, 2)); tot += N.subVectors(B, A).cross(C.clone().sub(A)).length() / 2; cum[t] = tot; }
  const out = [];
  for (let k = 0; k < n; k++) { const u = rnd() * tot; let lo = 0, hi = nT - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (cum[md] < u) lo = md + 1; else hi = md; }
    get(A, vi(lo, 0)); get(B, vi(lo, 1)); get(C, vi(lo, 2)); let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const p = A.clone().multiplyScalar(1 - a - b).addScaledVector(B, a).addScaledVector(C, b), nn = N.subVectors(B, A).cross(C.clone().sub(A)).normalize().clone();
    out.push({ x: p.x, y: p.y, z: p.z, n: nn, rock: m.name }); }
  return { pts: out, area: tot };
}

// the tissue shader on top of the tank's own (underwater) patch: anti-tiling second lookup, AO toward the wall, the pale margin, the
// underside's bounce light. Runs AFTER underwater()'s onBeforeCompile so the tank light, grade and fog stay as every coral's.
function tissue(mat, F, under, Q) {
  const prev = mat.onBeforeCompile, mm = +(Q.get('platemargin') || 2.5) / 1000;
  const col = (a) => new THREE.Color(a[0] / 255, a[1] / 255, a[2] / 255).convertSRGBToLinear();
  mat.onBeforeCompile = (sh, r) => {
    prev(sh, r);
    sh.uniforms.uMargin = { value: col(F.margin) }; sh.uniforms.uMean = { value: col(F.mean) }; sh.uniforms.uMM = { value: mm }; sh.uniforms.uUnder = { value: under }; const SC = F.screen || {}; sh.uniforms.uSol = { value: new THREE.Vector4(SC.gain ?? 1, SC.sat ?? 1, F.tile_m, 0) }; sh.uniforms.uTint = { value: new THREE.Vector3(...(SC.tint || [1, 1, 1])) };
    let vs = sh.vertexShader, fs = sh.fragmentShader;
    if (!vs.includes('#include <common>') || !vs.includes('#include <begin_vertex>') || !fs.includes('#include <map_fragment>')) { console.warn('plates: shader chunk missing'); return; }
    vs = vs.replace('#include <common>', '#include <common>\nattribute float aRimD; attribute float aAO; varying float vRimD; varying float vAO;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRimD = aRimD; vAO = aAO;');
    fs = fs.replace('#include <common>', '#include <common>\nvarying float vRimD; varying float vAO; uniform vec3 uMargin; uniform vec3 uMean; uniform float uMM; uniform float uUnder; uniform vec4 uSol; uniform vec3 uTint;\n' +
      'float mHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
      'float mNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mHash(i), mHash(i + vec2(1, 0)), f.x), mix(mHash(i + vec2(0, 1)), mHash(i + vec2(1, 1)), f.x), f.y); }')
      .replace('#include <map_fragment>', `{
        vec2 tu = vMapUv;
        vec4 t1 = texture2D(map, tu), t2 = texture2D(map, mat2(0.8, -0.6, 0.6, 0.8) * tu * 0.83 + vec2(0.37, 0.71));
        float b = smoothstep(0.3, 0.7, mNoise(tu * 0.45));
        vec3 tc = mix(t1.rgb, t2.rgb, b);
        float far = smoothstep(0.25, 1.0, length(fwidth(tu)) * 6.0);   // fine detail fades before it gets smaller than a few pixels (TASTE 2.4)
        tc = mix(tc, uMean, far * 0.85);
        ${under ? 'tc = mix(tc, uMean, 0.8);' : ''}   // underside: the same tissue, smooth (no polyps)
        vec2 mu = tu * uSol.z / 0.022;   // metres / 2.2 cm: blotches of ~1-3 cm
        tc *= 1.0 + 0.34 * (mNoise(mu) + 0.5 * mNoise(mu * 2.3 + 5.1) - 0.75);   // mid-scale mottle, rel std ~0.07 (v002: 0.068 with polyps and light removed)
        float lu = dot(tc, vec3(0.2126, 0.7152, 0.0722)); tc = mix(vec3(lu), tc, uSol.y) * uTint * uSol.x;   // colour solved ON SCREEN vs each form's photo (through the tank light + coral grade)
        float mg = 1.0 - smoothstep(uMM * 0.6, uMM, vRimD);   // the pale growing margin, a few mm
        tc = mix(tc, uMargin, mg * ${under ? '0.6' : '1.0'});
        diffuseColor.rgb *= tc * vAO;
      }`);
    if (!fs.includes('#include <emissivemap_fragment>')) console.warn('plates: no emissivemap_fragment');
    fs = fs.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uUnder;');   // tissue-coloured fill (shaded walls); underside + bounce from the sand (v002: shade side ~0.3 of the lit top); fogged by the tank like all light
    sh.vertexShader = vs; sh.fragmentShader = fs;
  };
  mat.customProgramCacheKey = () => 'plate2' + (under ? 'u' : 't');
}

export async function placePlates({ scene, underwater, rnd, avoid, sandY, rockTop, cave, Q, phone }) {
  const J = await fetch('models/coral/monti.json').then((r) => r.json()), FM = await fetch('models/coral/monti_forms.json').then((r) => r.json());
  const forms = (Q.get('plateforms') || FORMS_ALL.join(',')).split(',').filter((f) => FM[f]);
  const TL = new THREE.TextureLoader(), tex = async (f, srgb) => { const t = await TL.loadAsync(f); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  const LIT = +(Q.get('platelit') || 0.85), FILL = +(Q.get('platefill') || 0.06), UNDER = +(Q.get('plateunder') || 0.62);
  const MAT = {};
  for (const f of forms) { const map = await tex(`models/coral/monti_t_${f}.png`, true), nrm = await tex(`models/coral/monti_n_${f}.png`, false);
    const mk = (under) => { const m = underwater(new THREE.MeshStandardMaterial({ map, normalMap: under ? null : nrm, normalScale: new THREE.Vector2(1, 1), roughness: 0.8, metalness: 0,
      color: new THREE.Color().setScalar(LIT), emissive: new THREE.Color(0, 0, 0), side: THREE.FrontSide }), { coral: true });
      tissue(m, FM[f], under ? FILL + UNDER : FILL, Q); return m; };
    MAT[f] = [mk(false), mk(true)]; }

  const MAXY = +(Q.get('platemaxy') || 0.75);
  const [TLO, THI] = (Q.get('platetilt') || '0.12,0.35').split(',').map(Number);
  const NC = (Q.get('plates') || (phone ? '6,2,2' : '11,4,3')).split(',').map(Number), names = ['bommie', 'tower', 'terrace'];
  const SAMP = [], DBG = (window.PLATE_DBG = { walls: 0, clusters: 0, plates: 0, tried: 0, why: {}, forms: {}, pos: [] }), why = (k) => (DBG.why[k] = (DBG.why[k] || 0) + 1);
  for (const nm of names) { const m = scene.getObjectByName(nm); if (!m) continue; SAMP.push(...sampleRock(m, nm === 'bommie' ? 30000 : 11000, rnd).pts); }
  const G = new Map(), key = (x, y, z) => ((Math.floor(x / 0.05) * 73856093) ^ (Math.floor(y / 0.05) * 19349663) ^ (Math.floor(z / 0.05) * 83492791));
  for (const q of SAMP) { const k = key(q.x, q.y, q.z); (G.get(k) || G.set(k, []).get(k)).push(q); }
  const nearRock = (x, y, z) => { let b = null, bd = 0.1; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (let e = -1; e <= 1; e++) { const L = G.get(key(x + a * 0.05, y + c * 0.05, z + e * 0.05)); if (!L) continue; for (const q of L) { const d = Math.hypot(q.x - x, q.y - y, q.z - z); if (d < bd) { bd = d; b = q; } } } return b ? { q: b, d: bd } : null; };
  const inRock = (x, y, z) => { const r = nearRock(x, y, z); return r && ((x - r.q.x) * r.q.n.x + (y - r.q.y) * r.q.n.y + (z - r.q.z) * r.q.n.z) < -0.008; };
  const walls = SAMP.filter((w) => { const hl = Math.hypot(w.n.x, w.n.z);
    if (w.n.y < -0.1 || w.n.y > 0.45 || hl < 0.6) return false;   // steep faces only (tops belong to the colonies)
    if (w.y < sandY(w.x, w.z) + 0.1 || w.y > MAXY) return false;   // below eye height only (a shelf shows its face only to a viewer above it)
    if (cave && Math.hypot(w.x - cave[0], w.z - cave[1]) < 1.3) return false;
    const ox = w.n.x / hl, oz = w.n.z / hl;
    for (const d of [0.06, 0.15, 0.25, 0.35]) if (rockTop(w.x + ox * d, w.z + oz * d) > w.y - 0.03) return false;   // open water in front, under no overhang
    return true; });
  DBG.walls = walls.length;
  const placed = [], PTS = [], OUT = {}; for (const f of forms) OUT[f] = [];
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const tryPlate = (w, wid, tilt, yaw) => {
    DBG.tried++; const hl = Math.hypot(w.n.x, w.n.z), o = new THREE.Vector3(w.n.x / hl, 0, w.n.z / hl);
    const lobes = []; const nL = 1 + ((rnd() * 2) | 0); for (let i = 0; i < nL; i++) lobes.push({ k: 2 + ((rnd() * 3) | 0), a: (0.03 + 0.04 * rnd()) * (rnd() < 0.5 ? -1 : 1), p: rnd() * 6.28 }); lobes.curl = 0.06 + 0.08 * rnd();
    const P0 = plateGeo(J, lobes);
    const zA = o.clone().applyAxisAngle(up, yaw), xA = new THREE.Vector3().crossVectors(up, zA).normalize(), basis = new THREE.Matrix4().makeBasis(xA, up, zA);
    _q.setFromRotationMatrix(basis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -tilt));
    const sx = wid * (0.85 + 0.3 * rnd()), sz = wid * (0.85 + 0.3 * rnd()), sc = new THREE.Vector3(sx, wid, sz);
    _m.compose(new THREE.Vector3(w.x - o.x * 0.012, w.y, w.z - o.z * 0.012), _q, sc);
    const world = (p) => _v.set(p[0], p[1], p[2]).applyMatrix4(_m).clone();
    for (const b of P0.back) { const p = world(b), r = nearRock(p.x, p.y, p.z); if (!r || r.d > 0.05) { why('float'); return null; } }
    const pts = P0.P.map(world);
    for (let i = 0; i < pts.length; i++) { const p = pts[i], far = P0.P[i][2] > 0.12;
      if (far && inRock(p.x, p.y, p.z)) { why('rock'); return null; }
      if (P0.P[i][2] > 0.25 && rockTop(p.x, p.z) > p.y + 0.01 && rockTop(p.x, p.z) < p.y + 0.5) { why('under'); return null; }
      if (p.y < sandY(p.x, p.z) + 0.03) { why('sand'); return null; }
      if (avoid(p, 0.02)) { why('avoid'); return null; }
      for (const q of PTS) if (Math.abs(q[0] - p.x) < 0.04 && Math.abs(q[2] - p.z) < 0.04 && Math.abs(q[1] - p.y) < 0.022) { why('plate'); return null; } }
    return { m: _m.clone(), pts, P0, wid: Math.sqrt(sx * sz) };
  };
  for (let ri = 0; ri < names.length; ri++) {
    const pool = walls.filter((w) => w.rock === names[ri]); if (!pool.length || !NC[ri]) continue; const seeds = [];
    for (let k = 0; k < 900 && seeds.length < NC[ri]; k++) { const w = pool[(rnd() * pool.length) | 0]; if (seeds.every((s) => Math.hypot(s.x - w.x, s.y - w.y, s.z - w.z) > 0.6) && placed.every((s) => Math.hypot(s.x - w.x, s.z - w.z) > 0.45)) seeds.push(w); }
    for (const s of seeds) {
      const form = forms[(rnd() * forms.length) | 0];
      const n = 7 + ((rnd() * 6) | 0), W0 = (names[ri] === 'terrace' ? 0.24 : 0.34) * (0.85 + 0.3 * rnd()); let got = 0;
      // TIERS (v002: shelves stacked close, overlapping in plan, each a little smaller and turned)
      const mine = [];
      const cand = () => pool.filter((w) => mine.some((c) => { const dy = w.y - c.y, dh = Math.hypot(w.x - c.x, w.z - c.z); return Math.abs(dy) > 0.035 && Math.abs(dy) < 0.075 && dh < 0.12; }) && !mine.some((c) => Math.abs(w.y - c.y) < 0.03 && Math.hypot(w.x - c.x, w.z - c.z) < 0.12));
      for (let tries = 0; tries < 70 && got < n; tries++) {
        const C = got ? cand() : pool.filter((w) => Math.hypot(w.x - s.x, w.y - s.y, w.z - s.z) < 0.22); if (!C.length) break;
        const w = C[(rnd() * C.length) | 0];
        const wid = Math.max(0.1, W0 * Math.pow(0.9, got) * (0.85 + 0.3 * rnd()));
        const r = tryPlate(w, wid, TLO + (THI - TLO) * rnd(), (rnd() - 0.5) * 0.5); if (!r) continue;
        got++; mine.push(w); placed.push(w); OUT[form].push(r); DBG.pos.push([w.x, w.y, w.z, form]); for (const p of r.pts) PTS.push([p.x, p.y, p.z]);
      }
      if (got) { DBG.clusters++; DBG.forms[form] = (DBG.forms[form] || 0) + 1; } DBG.plates += got;
    }
  }
  // one merged mesh a colour form: positions to world, uv = metres along the plate / the form's tile size, rim distance in metres
  const meshes = [];
  for (const f of forms) { const L = OUT[f]; if (!L.length) continue; const rep = 1 / FM[f].tile_m;
    const pos = [], uv = [], rim = [], ao = [], top = [], und = []; let base = 0;
    for (const r of L) { const P0 = r.P0, nv = P0.pos.length / 3;
      for (let i = 0; i < nv; i++) { _v.set(P0.pos[i * 3], P0.pos[i * 3 + 1], P0.pos[i * 3 + 2]).applyMatrix4(r.m); pos.push(_v.x, _v.y, _v.z);
        uv.push(P0.pos[i * 3] * r.wid * rep + r.m.elements[12] * 3.1, P0.pos[i * 3 + 2] * r.wid * rep + r.m.elements[14] * 3.1); rim.push(P0.rimD[i] * r.wid); ao.push(P0.ao[i]); }
      for (const k of P0.top) top.push(k + base); for (const k of P0.und) und.push(k + base); base += nv; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('aRimD', new THREE.Float32BufferAttribute(rim, 1)); g.setAttribute('aAO', new THREE.Float32BufferAttribute(ao, 1));
    g.setIndex([...top, ...und]); g.addGroup(0, top.length, 0); g.addGroup(top.length, und.length, 1); g.computeVertexNormals();
    g.computeBoundingBox(); g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, MAT[f]); mesh.castShadow = Q.get('platecast') !== '0'; mesh.receiveShadow = Q.get('platerecv') !== '0'; mesh.name = 'plates'; mesh.userData.form = f; scene.add(mesh); meshes.push(mesh); }
  return { meshes, pts: PTS };
}
