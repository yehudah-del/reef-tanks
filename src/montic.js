// WALL PLATE COLONIES (2026-12-02, owner 'Go' on the whole-colony route; builds/montic/ROUTE.md). v179's thin plates read as
// 'orange play-do ... very sparse' and v2's code plates as cut-out sheets: a real colony is ONE fused mass of wavy shelves. This is that
// mass, built by the build-piece skill from Gemini's level views of a real colony (v002): depth hull (models/coral/montic.glb, front
// = +z, flat back at z = -D/2 grows against the wall, base at y 0, width 1) painted from the same pictures (pale lips, dark gaps).
// Colour forms (owner: 'several colors'): the painted pattern's LIGHTNESS x each form's living tissue (tools/monti_skin.py tiles,
// colour solved on screen per form, models/coral/monti_forms.json), tissue tile triplanar at true polyp size, random form per colony.
// Placed on steep open wall below 0.75 m (a shelf shows its face to a viewer above it), back on the rock, front never in rock.
// ?plate = on (default off until accepted), ?montic=<main,tower,terrace> colonies, ?plateforms=, ?monticw=<min,max> width m.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HEX_GLSL, HEX_ON } from './water.js';

const FORMS_ALL = ['rust', 'pink', 'green', 'lilac'];

export function sampleRock(m, n, rnd) {   // area-even rock samples (as src/monti.js)
  m.updateMatrixWorld(true); const g = m.geometry, P = g.getAttribute('position'), I = g.index, nT = I ? I.count / 3 : P.count / 3, cum = new Float32Array(nT);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(); let tot = 0;
  const vi = (t, k) => (I ? I.getX(t * 3 + k) : t * 3 + k), get = (v, i) => v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld);
  for (let t = 0; t < nT; t++) { get(A, vi(t, 0)); get(B, vi(t, 1)); get(C, vi(t, 2)); tot += N.subVectors(B, A).cross(C.clone().sub(A)).length() / 2; cum[t] = tot; }
  const out = [];
  for (let k = 0; k < n; k++) { const u = rnd() * tot; let lo = 0, hi = nT - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (cum[md] < u) lo = md + 1; else hi = md; }
    get(A, vi(lo, 0)); get(B, vi(lo, 1)); get(C, vi(lo, 2)); let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const p = A.clone().multiplyScalar(1 - a - b).addScaledVector(B, a).addScaledVector(C, b), nn = N.subVectors(B, A).cross(C.clone().sub(A)).normalize().clone();
    out.push({ x: p.x, y: p.y, z: p.z, n: nn, rock: m.name }); }
  return out;
}

function tissue(mat, F, Q, paintMean, gain, ck, PCON = 1) {
  const TX = HEX_ON ? 'hexTex' : 'texture2D';
  const prev = mat.onBeforeCompile, col = (a) => new THREE.Color(a[0] / 255, a[1] / 255, a[2] / 255).convertSRGBToLinear(), SC = (F && F.screen) || {};
  const tile = mat.userData.tile;
  mat.onBeforeCompile = (sh, r) => {
    prev(sh, r);
    Object.assign(sh.uniforms, { uMean: { value: F ? col(F.mean) : new THREE.Color() }, uSol: { value: new THREE.Vector4(SC.gain ?? 1, SC.sat ?? 1, F ? 1 / F.tile_m : 1, paintMean) },
      uTint: { value: new THREE.Vector3(...(SC.tint || [1, 1, 1])) }, uTile: { value: tile }, uFill: { value: F ? +(Q.get('platefill') || 0.06) : +(Q.get('crustfill') || 0.12) }, uUnder: { value: +(Q.get('plateunder') || 0.62) }, uBend: { value: mat.userData.bend || null }, uBendI: { value: mat.userData.bendI || new THREE.Vector4(1, 1, 1, 1) } });
    if (mat.userData.bend) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D uBend; uniform vec4 uBendI;')   // DRAPE (2026-12-03): uBendI = (1/W0, x0, 1/H, rows per instance); grid row = instance * GY + j
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        { vec2 g_ = vec2(clamp((position.x - uBendI.y) * uBendI.x, 0.0, 1.0), clamp(position.y * uBendI.z, 0.0, 1.0));
          float h_ = float(textureSize(uBend, 0).y), gy_ = uBendI.w;
          vec2 uv_ = vec2(g_.x, (float(gl_InstanceID) * gy_ + 0.5 + g_.y * (gy_ - 1.0)) / h_);
          uv_.x = (0.5 + g_.x * (float(textureSize(uBend, 0).x) - 1.0)) / float(textureSize(uBend, 0).x);
          transformed.z += texture(uBend, uv_).r; }
        #endif`);
    if (mat.userData.nflat) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      objectNormal = normalize(mix(objectNormal, vec3(0.0, 0.0, 1.0), ${(+mat.userData.nflat).toFixed(3)}));`);   // ENCR (2026-12-03): a thin crust is lit like the WALL it covers (face +z); the dome's rim normals made a bright top lip and a navy face
    if (!F) { sh.uniforms.uCSat = { value: mat.userData.csat ?? 0.55 }; sh.uniforms.uCTint = { value: new THREE.Vector3(...(mat.userData.ctint || [1, 1, 1])) };
      sh.uniforms.uCBias = { value: +(Q.get('crustbias') ?? 0.25) };   // SHIMMER (TASTE 2.4): the photo's polyp grain sparkled at phone size (one crust 27.6 vs scene 56.7, 0.4 -> 23 vs 63 but detail 0.18 -> 0.125); 0.25 = between
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFill; uniform float uCSat; uniform vec3 uCTint; uniform float uCBias;')
      .replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, uCBias);\n{ float l_ = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(vec3(l_), diffuseColor.rgb, uCSat) * uCTint; }')   // CRUST: the coral grade lifts chroma ~1.5x; this brings the screen back to the photo's (29)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uFill;'); return; }   // CRUST: photo skin as is
    let fs = sh.fragmentShader;
    for (const k of ['#include <common>', '#include <map_fragment>', '#include <emissivemap_fragment>']) if (!fs.includes(k)) { console.warn('montic: missing', k); return; }
    fs = fs.replace('#include <common>', '#include <common>\nuniform vec3 uMean; uniform vec4 uSol; uniform vec3 uTint; uniform sampler2D uTile; uniform float uFill; uniform float uUnder;' + (HEX_ON ? HEX_GLSL : ''))
      .replace('#include <map_fragment>', `{
        vec3 pc = texture2D(map, vMapUv).rgb;   // the colony's painted pattern (Gemini's views of v002): pale lips, dark gaps, mottle
        float pl = mix(1.0, dot(pc, vec3(0.2126, 0.7152, 0.0722)) / uSol.w, ${PCON.toFixed(3)});   // ENCR: the painted pattern at half strength (full read as crumpled foil, shots/tile/encr5_pair.jpg)
        vec3 wn = normalize(vWNrm), aw = pow(abs(wn), vec3(4.0)); aw /= (aw.x + aw.y + aw.z);
        vec3 tp = vWPos * uSol.z;   // tissue tile at its true size (metres / tile metres)
        vec3 tt = ${TX}(uTile, tp.zy).rgb * aw.x + ${TX}(uTile, tp.xz).rgb * aw.y + ${TX}(uTile, tp.xy).rgb * aw.z;   // hexTex: no grid (owner 2026-12-03)
        float far = smoothstep(0.25, 1.0, length(fwidth(tp.xz)) * 6.0);
        vec3 tc = mix(tt, uMean, 0.35 + 0.5 * far) * clamp(pl, 0.15, 2.2);
        float lu = dot(tc, vec3(0.2126, 0.7152, 0.0722)); tc = mix(vec3(lu), tc, uSol.y) * uTint * uSol.x * ${gain.toFixed(3)};   // colony gain (montic 0.57): screen L 81-86 vs the photos' 58-69 with the plate solve alone (2026-12-02)
        diffuseColor.rgb *= tc;
      }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (uFill + uUnder * smoothstep(0.1, -0.6, normalize(vWNrm).y));');   // shelf undersides: bounce from the sand (v002 shade side ~0.3 of the lit top)
    sh.fragmentShader = fs;
  };
  mat.customProgramCacheKey = () => ck + (mat.userData.bend ? 'b' : '') + (mat.userData.nflat || '');
}

export async function placeColonies({ scene, underwater, rnd, avoid, sandY, rockTop, cave, Q, phone, piece = 'montic', prev = [] }) {
  // ENCR (2026-12-03, builds/encr/ROUTE.md): the same placer + drape for the encrusting pad (a thin crust on the open wall, any height)
  // CRUST (2026-12-03, builds/crust/ROUTE.md, tools/photo_crust.py): an encrusting colony moulded from ONE real photo: its outline, its own
  // Depth Anything relief and its own pixels as the skin (no tile, no recolour); same placer + drape as the pads, turned at random on the wall.
  const CR = piece === 'crust', E = piece === 'encr' || CR, P = CR ? 'crust' : E ? 'encr' : 'montic';
  // CRUST COLOUR FORMS (owner 2026-12-03: 'U really have to fix the color': the Lizard photo's sea-green is its underwater cast): the photo's polyp
  // pattern recoloured to REAL living Montipora tissue (tools/photo_crust.py recolor: green v010, rust v002, lilac c1), a random form per crust;
  // sat / tint / gain per form solved on screen vs its own photo (tools/crust_measure.py).
  const CFORM = { green: { sat: 0.52, tint: [1.015, 1, 0.86], g: 1.7 }, rust: { sat: 0.6, tint: [1.03, 1, 0.88], g: 1.85 }, lilac: { sat: 0.66, tint: [1, 1, 0.84], g: 1.55 } };   // solved 2026-12-03 (light patches off): green L 61-66 C 36-40 hue -39,6 vs v010 73/39/-37,11; rust L50 48-53 p90 77-81 C 33-34 hue 20,31 vs v002 69 p90 79 C 35 hue 20,30; lilac 46-56/23/21,-7 vs c1 57/27/19,-7
  const FM = CR ? CFORM : await fetch(`models/coral/${E ? 'encr' : 'monti'}_forms.json`).then((r) => r.json());
  const forms = CR ? (Q.get('crustforms') || 'rust,lilac').split(',').filter((f) => CFORM[f]) : (Q.get(E ? 'encrforms' : 'plateforms') || (E ? 'tan,purple' : FORMS_ALL.join(','))).split(',').filter((f) => FM[f]);
  const L = new GLTFLoader(), nm = `models/coral/${P}${phone ? '_ph' : ''}`;   /* ENCR phone twin (2026-12-03): 256 px paint (used at half strength for shade only; phone textures stay <= v184) */
  const g = await L.loadAsync(nm + '.glb').catch(() => L.loadAsync(nm + '.wasm'));
  let src = null; g.scene.traverse((o) => { if (o.isMesh && !src) src = o; });
  const geo = src.geometry.clone(); if (E) { geo.rotateX(Math.PI / 2); geo.computeBoundingBox(); geo.translate(0, -geo.boundingBox.min.y, 0); }   // the pad's face (+y in its file) out of the wall (+z), its plan up the wall
  geo.computeBoundingBox(); const bb = geo.boundingBox, D = bb.max.z - bb.min.z, H = bb.max.y - bb.min.y, W0 = bb.max.x - bb.min.x;
  const paint = src.material.map; paint.colorSpace = THREE.SRGBColorSpace;
  let PM = +(src.userData.paintMean || (Q.get('monticpm') || 0.09));
  if (E && !CR) { const im = paint.image, cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, 128, 128); const d = cx.getImageData(0, 0, 128, 128).data; let a = 0, n = 0;
    const lin = (u) => { u /= 255; return u <= 0.04045 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4); }; for (let i = 0; i < d.length; i += 4) { if (d[i] + d[i + 1] + d[i + 2] < 15) continue; a += 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]); n++; } PM = a / Math.max(1, n); }   // the paint's own mean (linear), measured
  const TL = new THREE.TextureLoader(), MAT = {};
  if (CR) for (const f of forms) { const CF = CFORM[f], tx = await TL.loadAsync(`models/coral/crust_t_${f}${phone ? '_ph' : ''}.jpg`); tx.colorSpace = THREE.SRGBColorSpace; tx.flipY = false; tx.anisotropy = 4; (window.SKIN_TEX = window.SKIN_TEX || []).push(tx);
    const m = underwater(new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85, metalness: 0, color: new THREE.Color().setScalar(+(Q.get('crustg_' + f) || CF.g)) }), { coral: true });
    m.userData.csat = +(Q.get('crustsat_' + f) || CF.sat); m.userData.ctint = (Q.get('crusttint_' + f) || CF.tint.join(',')).split(',').map(Number);
    m.userData.nflat = +(Q.get('crustnf') || 0.45); tissue(m, null, Q, 1, 1, 'crust'); MAT[f] = m; }
  else for (const f of forms) { const tile = await TL.loadAsync(`models/coral/${E ? 'encr' : 'monti'}_t_${f}.png`); tile.colorSpace = THREE.SRGBColorSpace; tile.wrapS = tile.wrapT = THREE.RepeatWrapping; (window.SKIN_TEX = window.SKIN_TEX || []).push(tile); tile.anisotropy = 4;
    const m = underwater(new THREE.MeshStandardMaterial({ map: paint, roughness: 0.8, metalness: 0, color: new THREE.Color().setScalar(+(Q.get('platelit') || 0.85)) }), { coral: true });
    m.userData.tile = tile; if (E) m.userData.nflat = +(Q.get('encrnf') || 0.7); tissue(m, FM[f], Q, PM, +(Q.get(E ? 'encrg' : 'monticg') || (E ? 2.0 : 0.57)), P + '2', E ? +(Q.get('encrpc') || 0.5) : 1); if (E && src.material.normalMap && +(Q.get('encrns') || 0) > 0) { m.normalMap = src.material.normalMap; m.normalScale = new THREE.Vector2(1, 1).multiplyScalar(+Q.get('encrns')); }   /* ENCR: NO baked normal map by default (2026-12-03): baked from the terraced _hi onto the smoothed tank tier it drew the terraces back as navy speckle; polyp relief is sub-pixel at viewing range */ MAT[f] = m; }
  // surface points for the solid tests (local, width 1): every 7th vertex
  const pa = geo.getAttribute('position'), LP = []; for (let i = 0; i < pa.count; i += 7) LP.push([pa.getX(i), pa.getY(i), pa.getZ(i)]);
  const MAXY = E ? 9 : +(Q.get('platemaxy') || 0.75), [WLO, WHI] = (Q.get(CR ? 'crustw' : E ? 'encrw' : 'monticw') || (CR ? '0.35,0.8' : E ? '0.3,0.8' : '0.45,0.8')).split(',').map(Number);
  const NC = (Q.get(CR ? 'crustn' : E ? 'encr' : 'montic') || (CR ? (phone ? '10,3,2' : '16,5,3') : E ? (phone ? '14,5,3' : '20,6,4') : phone ? '8,3,2' : '14,5,3')).split(',').map(Number), names = ['bommie', 'tower', 'terrace'];
  const GX = 12, GY = CR ? 10 : 6, DMAX = 0.7, DCAP = +(Q.get('monticd') || 0.5), FUSE = +(Q.get(E ? 'encrfuse' : 'monticfuse') || (E ? 0.75 : 0.9)), NYMAX = E ? 0.55 : 0.4, OPEN = E ? [0.06, 0.12] : [0.1, 0.25, 0.4];
  const T0_ = performance.now(); const SAMP = []; for (const n of names) { const m = scene.getObjectByName(n); if (m) SAMP.push(...sampleRock(m, n === 'bommie' ? 30000 : 11000, rnd)); }
  const G = new Map(), key = (x, y, z) => ((Math.floor(x / 0.05) * 73856093) ^ (Math.floor(y / 0.05) * 19349663) ^ (Math.floor(z / 0.05) * 83492791));
  for (const q of SAMP) { const k = key(q.x, q.y, q.z); (G.get(k) || G.set(k, []).get(k)).push(q); }
  const nearRock = (x, y, z) => { let b = null, bd = 0.12; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (let e = -1; e <= 1; e++) { const Lq = G.get(key(x + a * 0.05, y + c * 0.05, z + e * 0.05)); if (!Lq) continue; for (const q of Lq) { const d = Math.hypot(q.x - x, q.y - y, q.z - z); if (d < bd) { bd = d; b = q; } } } return b ? { q: b, d: bd } : null; };
  const inRock = (x, y, z) => { const r = nearRock(x, y, z); return r && ((x - r.q.x) * r.q.n.x + (y - r.q.y) * r.q.n.y + (z - r.q.z) * r.q.n.z) < -0.01; };
  const walls = SAMP.filter((w) => { const hl = Math.hypot(w.n.x, w.n.z);
    if (w.n.y < -0.15 || w.n.y > NYMAX || hl < (E ? 0.5 : 0.65)) return false;
    if (w.y < sandY(w.x, w.z) + 0.08 || w.y > MAXY) return false;
    if (cave && Math.hypot(w.x - cave[0], w.z - cave[1]) < 1.3) return false;
    const ox = w.n.x / hl, oz = w.n.z / hl;
    for (const d of OPEN) if (rockTop(w.x + ox * d, w.z + oz * d) > w.y - 0.02) return false;   // open water in front
    return true; });
  const T1_ = performance.now(); const DBG = (window[CR ? 'CRUST_DBG' : E ? 'ENCR_DBG' : 'MONTIC_DBG'] = { walls: walls.length, tried: 0, why: {}, placed: [] }), why = (k) => (DBG.why[k] = (DBG.why[k] || 0) + 1);
  const up = new THREE.Vector3(0, 1, 0), placed = prev.map((p) => ({ c: new THREE.Vector3(p[0], p[1], p[2]), r: p[3] })), np0 = placed.length, OUT = {}; for (const f of forms) OUT[f] = [];
  const tryAt = (w, wid) => {
    DBG.tried++; const hl = Math.hypot(w.n.x, w.n.z), o = new THREE.Vector3(w.n.x / hl, 0, w.n.z / hl).applyAxisAngle(up, (rnd() - 0.5) * 0.5);
    const xA = new THREE.Vector3().crossVectors(up, o).normalize(), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, up, o));
    const s = wid / W0, sz = s * Math.min(1, DCAP / (D * s)), sink = E ? 0.005 : 0.02;   // DRAPE: depth capped (a 1.2 m colony would stand 0.8 m off the wall)
    let pos = new THREE.Vector3(w.x, w.y - H * s * (0.25 + 0.3 * rnd()), w.z).addScaledVector(o, (-bb.min.z) * sz - sink);   // flat back on the wall point, sunk 2 cm
    const SC3 = new THREE.Vector3(s, s * (0.9 + 0.2 * rnd()), sz);
    if (CR) { q.premultiply(new THREE.Quaternion().setFromAxisAngle(o, rnd() * Math.PI * 2));   // CRUST: any turn about the wall normal (a crust has no up), centred on the wall point
      pos = new THREE.Vector3(w.x, w.y, w.z).addScaledVector(o, (-bb.min.z) * sz - sink).sub(new THREE.Vector3(0, H * (0.35 + 0.3 * rnd()), 0).multiply(SC3).applyQuaternion(q)); }
    const M = new THREE.Matrix4().compose(pos, q, SC3), v = new THREE.Vector3();
    if (CR) {   // SPEED (2026-12-03: the crust search cost 12.9 s of boot): the cheap tests first, on the undraped sheet (avoid rejected 82 % of tries AFTER the rock march)
      const c0 = new THREE.Vector3(0, H / 2, 0).applyMatrix4(M); if (placed.some((P) => P.c.distanceTo(c0) < (P.r + wid * 0.5) * FUSE)) { why('colony'); return null; }
      for (let i = 0; i < LP.length; i += 3) { const p = LP[i]; v.set(p[0], p[1], bb.min.z).applyMatrix4(M); if (v.y < sandY(v.x, v.z) + 0.02) { why('sand'); return null; } if (avoid(v, 0.015)) { why('avoid'); return null; } } }
    // DRAPE (2026-12-03): the rock's depth behind a GX x GY grid over the colony's back; each column of the colony moves by it (rigid in z),
    // so a big flat-backed colony follows a curved wall instead of floating off it or cutting in (ROCK-COVER try 25)
    const grid = new Float32Array(GX * GY); let miss = 0; const base = new THREE.Vector3();
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { base.set(bb.min.x + (W0 * i) / (GX - 1), (H * j) / (GY - 1), bb.min.z).applyMatrix4(M);
      let ts = null; if (inRock(base.x + o.x * 0.5, base.y, base.z + o.z * 0.5)) { miss++; grid[j * GX + i] = NaN; continue; }
      for (let t = 0.5; t > -DMAX; t -= 0.015) if (inRock(base.x + o.x * t, base.y + o.y * t, base.z + o.z * t)) { ts = t + 0.0075; break; }
      if (ts === null) { miss++; grid[j * GX + i] = NaN; continue; } grid[j * GX + i] = (ts - sink + 0.02) / sz; }   // +0.02: base was already sunk 2 cm
    { let lm = 0; for (let j = 0; j < GY - 2; j++) for (let i = 1; i < GX - 1; i++) if (Number.isNaN(grid[j * GX + i])) lm++; if (lm > (GY - 2) * (GX - 2) * +(Q.get('monticlm') || 0.45) || miss > GX * GY * 0.6) { why('miss'); return null; } }   // the lower middle must find rock; top row / ends may hang past a wall's edge
    for (let it = 0; it < 6; it++) for (let k = 0; k < GX * GY; k++) if (Number.isNaN(grid[k])) { const i = k % GX, j = (k / GX) | 0; let a = 0, n = 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= GX || jj >= GY) continue; const g = grid[jj * GX + ii]; if (!Number.isNaN(g)) { a += g; n++; } } if (n) grid[k] = a / n; }
    if (grid.some(Number.isNaN)) { why('float'); return null; }
    { const g2 = grid.slice(); for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { let a = 0, n = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= GX || jj >= GY) continue; a += g2[jj * GX + ii]; n++; } grid[j * GX + i] = E ? g2.slice(Math.max(0, j - 1) * GX, Math.min(GY, j + 2) * GX).filter((_, k2) => Math.abs((k2 % GX) - i) <= 1).reduce((m, v) => Math.max(m, v), -9) : Math.min(grid[j * GX + i], a / n); } }   // smooth, never pulled out past the rock; ENCR: the crust lies OVER the bumps (max of the 3x3: rock poked holes through it)
    const bendAt = (x, y) => { const fx = Math.min(GX - 1, Math.max(0, (x - bb.min.x) / W0 * (GX - 1))), fy = Math.min(GY - 1, Math.max(0, y / H * (GY - 1))), i = Math.min(GX - 2, fx | 0), j = Math.min(GY - 2, fy | 0), u = fx - i, t = fy - j;
      return (grid[j * GX + i] * (1 - u) + grid[j * GX + i + 1] * u) * (1 - t) + (grid[(j + 1) * GX + i] * (1 - u) + grid[(j + 1) * GX + i + 1] * u) * t; };
    let back = 0, backN = 0, rk = 0, fr = 0;
    for (const p of LP) { v.set(p[0], p[1], p[2] + bendAt(p[0], p[1])).applyMatrix4(M); const zr = (p[2] - bb.min.z) / D;
      if (zr < 0.12) { backN++; const r = nearRock(v.x, v.y, v.z); if (r && r.d < 0.06) back++; continue; }
      if (zr > (E ? 0.6 : 0.3)) { fr++; if (inRock(v.x, v.y, v.z)) { if (!E) { why('rock'); return null; } rk++; } }   // ENCR: a crust a few cm thick may sink into the rock's own bumps (it grows over them); only a big share in rock is wrong
      if (v.y < sandY(v.x, v.z) + 0.02) { why('sand'); return null; }
      if (avoid(v, 0.015)) { why('avoid'); return null; } }
    if (E && rk > fr * 0.12) { why('rock'); return null; }
    if (back < backN * +(Q.get('monticback') || 0.75)) { why('float'); return null; }   // the back must sit on the wall (most of it within 6 cm)
    const c = new THREE.Vector3(0, H / 2, bendAt(0, H / 2)).applyMatrix4(M);
    if (placed.some((P) => P.c.distanceTo(c) < (P.r + wid * 0.5) * FUSE)) { why('colony'); return null; }   // FUSE < 1: neighbours grow into each other (one plate mass)
    return { M, c, r: wid * 0.5, grid };
  };
  for (let ri = 0; ri < names.length; ri++) {
    const pool = walls.filter((w) => w.rock === names[ri]); let got = 0;
    for (let k = 0; k < (E ? (CR ? 2500 : 1500) : 500) && got < NC[ri] && pool.length; k++) { const w = pool[(rnd() * pool.length) | 0], wid = WLO + (WHI - WLO) * rnd() * (names[ri] === 'terrace' ? 0.7 : 1);
      const r = tryAt(w, wid); if (!r) continue; const f = forms[(rnd() * forms.length) | 0]; placed.push(r); OUT[f].push(r); got++; DBG.placed.push([r.c.x, r.c.y, r.c.z, f, +wid.toFixed(2)]); } }
  const T2_ = performance.now(); const meshes = [];
  if (CR && Q.get('crustgrid') === null) for (const FMn of forms) { if (!OUT[FMn].length) continue;   // CRUST round 4 (2026-12-03): EVERY vertex draped onto the rock (the 12x10 grid blanketed over the bumps = a decal); one baked mesh
    const pa2 = geo.getAttribute('position'), uv2 = geo.getAttribute('uv'), ix2 = geo.index.array, nv = pa2.count, Ls = OUT[FMn];
    const CPROUD = +(Q.get('crustproud') || 0.006), CMAXP = +(Q.get('crustmaxp') || 2);
    const nb = Array.from({ length: nv }, () => []); for (let t = 0; t < ix2.length; t += 3) for (let a = 0; a < 3; a++) { const i = ix2[t + a], j = ix2[t + (a + 1) % 3]; nb[i].push(j); nb[j].push(i); }
    const POS = new Float32Array(nv * 3 * Ls.length), NRM = new Float32Array(nv * 3 * Ls.length), UV = new Float32Array(nv * 2 * Ls.length), IDX = new Uint32Array(ix2.length * Ls.length), v = new THREE.Vector3(), o = new THREE.Vector3();
    Ls.forEach((r, k) => { const M = r.M, e = M.elements, sz = new THREE.Vector3(e[8], e[9], e[10]).length(); o.set(e[8], e[9], e[10]).normalize();
      const bendAt = (x, y) => { const fx = Math.min(GX - 1, Math.max(0, (x - bb.min.x) / W0 * (GX - 1))), fy = Math.min(GY - 1, Math.max(0, y / H * (GY - 1))), i = Math.min(GX - 2, fx | 0), j = Math.min(GY - 2, fy | 0), u = fx - i, t = fy - j, g = r.grid;
        return (g[j * GX + i] * (1 - u) + g[j * GX + i + 1] * u) * (1 - t) + (g[(j + 1) * GX + i] * (1 - u) + g[(j + 1) * GX + i + 1] * u) * t; };
      // DEPTH MAP of the rock behind this crust (world metres along the wall normal), a regular ~1.2 cm grid over the crust's plan
      const sx = new THREE.Vector3(e[0], e[1], e[2]).length(), sy = new THREE.Vector3(e[4], e[5], e[6]).length(), DXm = 0.012;
      const NX = Math.max(8, Math.ceil(W0 * sx / DXm) + 3), NY = Math.max(8, Math.ceil(H * sy / DXm) + 3), x0 = bb.min.x - DXm / sx, y0 = -DXm / sy, dxl = (W0 + 2 * DXm / sx) / (NX - 1), dyl = (H + 2 * DXm / sy) / (NY - 1);
      let DG = new Float32Array(NX * NY);
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = x0 + i * dxl, y = y0 + j * dyl; v.set(x, y, bb.min.z).applyMatrix4(M); let hit = NaN;
        const g0 = bendAt(x, y) * sz, IR = (t) => inRock(v.x + o.x * t, v.y + o.y * t, v.z + o.z * t);
        for (let t = g0 + 0.12; t > g0 - 0.2; t -= 0.024) if (IR(t)) { let lo = t, hi = t + 0.024; for (let b3 = 0; b3 < 3; b3++) { const md = (lo + hi) / 2; if (IR(md)) lo = md; else hi = md; } hit = (lo + hi) / 2; break; }   // coarse 2.4 cm steps, then bisect to 3 mm (was 6 mm steps: 3 s)
        DG[j * NX + i] = Number.isNaN(hit) ? g0 - 0.02 : hit + CPROUD; }   // no rock found near the grid's depth: keep the grid's (a lip over a hollow)
      const nbr = (f) => { const D2 = DG.slice(); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { let acc = f === 'max' ? -9 : 0, n = 0; for (let b2 = -1; b2 <= 1; b2++) for (let a2 = -1; a2 <= 1; a2++) { const ii = i + a2, jj = j + b2; if (ii < 0 || jj < 0 || ii >= NX || jj >= NY) continue; const g = D2[jj * NX + ii]; if (f === 'max') acc = Math.max(acc, g); else { acc += g; n++; } } DG[j * NX + i] = f === 'max' ? acc : Math.max(acc / n, D2[j * NX + i] - 0.002); } };
      for (let it = 0; it < CMAXP; it++) nbr('max');   // lie OVER the bumps: the outermost rock near each point (the sampled surface sits mm deep)
      for (let it = 0; it < +(Q.get('crustmean') || 6); it++) nbr('mean');   // tissue bridges rock roughness under ~4 cm
      { const SL = +(Q.get('crustslope') || 0.7), dd = [[1, 0, DXm], [0, 1, DXm], [1, 1, DXm * 1.414], [-1, 1, DXm * 1.414]];   // BRIDGE: no rock slope steeper than SL (45 deg) under the sheet: the low side is lifted (a sheet spans a hollow, it cannot dive into it unstretched)
        for (let pass = 0; pass < 3; pass++) for (const dir of [1, -1]) for (let jj = 0; jj < NY; jj++) for (let ii = 0; ii < NX; ii++) { const i = dir > 0 ? ii : NX - 1 - ii, j = dir > 0 ? jj : NY - 1 - jj; let g = DG[j * NX + i];
          for (const [a2, b2, dl] of dd) { const i2 = i - dir * a2, j2 = j - dir * b2; if (i2 < 0 || j2 < 0 || i2 >= NX || j2 >= NY) continue; g = Math.max(g, DG[j2 * NX + i2] - SL * dl); } DG[j * NX + i] = g; } }
      const depth = (x, y) => { const fx = Math.min(NX - 1.001, Math.max(0, (x - x0) / dxl)), fy = Math.min(NY - 1.001, Math.max(0, (y - y0) / dyl)), i = fx | 0, j = fy | 0, u = fx - i, t = fy - j;
        return (DG[j * NX + i] * (1 - u) + DG[j * NX + i + 1] * u) * (1 - t) + (DG[(j + 1) * NX + i] * (1 - u) + DG[(j + 1) * NX + i + 1] * u) * t; };
      // NO STRETCH (owner 2026-12-03: 'the skin looks stretched when it conforms'): a crust is a sheet of FIXED size. Moving vertices only along
      // the wall normal stretched every triangle that climbs a bump or wraps a corner (the photo pulled into streaks). Here the sheet's points
      // slide in the wall plane until every edge has its flat length again (springs, rest = the undraped edge), so the skin keeps its texel size.
      const X = new Float32Array(nv), Y = new Float32Array(nv), Zt = new Float32Array(nv);
      for (let i = 0; i < nv; i++) { X[i] = pa2.getX(i) * sx; Y[i] = pa2.getY(i) * sy; Zt[i] = (pa2.getZ(i) - bb.min.z) * sz; }
      const EI = [], EJ = [], RL = []; for (let i = 0; i < nv; i++) for (const j of nb[i]) if (j > i) { EI.push(i); EJ.push(j); RL.push(Math.hypot(X[i] - X[j], Y[i] - Y[j], Zt[i] - Zt[j])); }
      const Zof = (i) => Zt[i] + depth(X[i] / sx, Y[i] / sy), str = () => { const r2 = EI.map((i, q) => RL[q] < 0.004 ? 1 : Math.hypot(X[i] - X[EJ[q]], Y[i] - Y[EJ[q]], Zof(i) - Zof(EJ[q])) / RL[q]).sort((a, b) => a - b); return [r2[(r2.length * 0.5) | 0], r2[(r2.length * 0.95) | 0], r2[(r2.length * 0.995) | 0]]; };
      const SDBG = Q.has('crustdbg') || window.CRUST_STRETCH, s0 = SDBG ? str() : null, cx0 = X.reduce((a, b) => a + b, 0) / nv, cy0 = Y.reduce((a, b) => a + b, 0) / nv;
      const ZC = new Float32Array(nv), NI = EI.length;
      const RLX = +(Q.get('crustk') || 0.45); for (let i = 0; i < nv; i++) ZC[i] = Zof(i);
      for (let it = 0; it < +(Q.get('crustrelax') || (phone ? 60 : 90)); it++) for (let q = 0; q < NI; q++) { const i = EI[q], j = EJ[q], dx = X[i] - X[j], dy = Y[i] - Y[j], dz = ZC[i] - ZC[j], pl = Math.sqrt(dx * dx + dy * dy) || 1e-6, r2 = RL[q] * RL[q];
        const want = Math.sqrt(Math.max(r2 * 0.09, r2 - dz * dz)), c = (pl - want) / pl * RLX;   // the plan length that gives the rest length at this rise (Gauss-Seidel: both ends at once, their depth re-read)
        X[i] -= dx * c; Y[i] -= dy * c; X[j] += dx * c; Y[j] += dy * c; ZC[i] = Zof(i); ZC[j] = Zof(j); }
      { const cx1 = X.reduce((a, b) => a + b, 0) / nv - cx0, cy1 = Y.reduce((a, b) => a + b, 0) / nv - cy0; for (let i = 0; i < nv; i++) { X[i] -= cx1; Y[i] -= cy1; } }   // keep it where it was placed
      if (SDBG) { const s1 = str(); (DBG.stretch = DBG.stretch || []).push([s0.map((x) => +x.toFixed(3)), s1.map((x) => +x.toFixed(3))]); }   // [before, after] edge length / flat length: p50, p95, max
      for (let i = 0; i < nv; i++) { v.set(X[i] / sx, Y[i] / sy, bb.min.z + (Zt[i] + depth(X[i] / sx, Y[i] / sy)) / sz).applyMatrix4(M); POS.set([v.x, v.y, v.z], (k * nv + i) * 3); UV.set([uv2.getX(i), uv2.getY(i)], (k * nv + i) * 2); NRM.set([o.x, o.y, o.z], (k * nv + i) * 3); }
      for (let t = 0; t < ix2.length; t++) IDX[k * ix2.length + t] = ix2[t] + k * nv; });
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(POS, 3)); bg.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); bg.setIndex(new THREE.BufferAttribute(IDX, 1));
    const wallN = NRM.slice(); bg.computeVertexNormals(); const NN = bg.getAttribute('normal').array, NF = +(Q.get('crustnf') || 0.45);
    for (let i = 0; i < NN.length; i += 3) { const x = NN[i] * (1 - NF) + wallN[i] * NF, y = NN[i + 1] * (1 - NF) + wallN[i + 1] * NF, z = NN[i + 2] * (1 - NF) + wallN[i + 2] * NF, l = Math.hypot(x, y, z) || 1; NN[i] = x / l; NN[i + 1] = y / l; NN[i + 2] = z / l; }   // lit like the wall it covers, its own relief kept
    MAT[FMn].userData.nflat = 0; const mm = new THREE.Mesh(bg, MAT[FMn]); mm.castShadow = true; mm.receiveShadow = true; mm.name = P; mm.userData.form = FMn; mm.count = Ls.length; mm.userData.M = Ls.map((r) => r.M); mm.userData.C = Ls.map((r) => [r.c.x, r.c.y, r.c.z, r.r * 2]);
    bg.computeBoundingSphere(); scene.add(mm); meshes.push(mm);
  } else if (!CR)
  for (const f of forms) { const Ls = OUT[f]; if (!Ls.length) continue;
    const hd = new Uint16Array(GX * GY * Ls.length); Ls.forEach((r, k) => r.grid.forEach((g, m) => (hd[k * GX * GY + m] = THREE.DataUtils.toHalfFloat(g))));
    const bt = new THREE.DataTexture(hd, GX, GY * Ls.length, THREE.RedFormat, THREE.HalfFloatType); bt.minFilter = bt.magFilter = THREE.LinearFilter; bt.needsUpdate = true;
    MAT[f].userData.bend = bt; MAT[f].userData.bendI = new THREE.Vector4(1 / W0, bb.min.x, 1 / H, GY);
    const im = new THREE.InstancedMesh(geo, MAT[f], Ls.length); Ls.forEach((r, i) => im.setMatrixAt(i, r.M));
    im.castShadow = true; im.receiveShadow = true; im.name = P; im.userData.form = f; im.computeBoundingSphere(); scene.add(im); meshes.push(im); }
  DBG.ms = { samples: Math.round(T1_ - T0_), place: Math.round(T2_ - T1_), drape: Math.round(performance.now() - T2_) };
  const pts = []; for (const q of placed.slice(np0)) pts.push([q.c.x, q.c.y, q.c.z, q.r]);
  return { meshes, pts };
}
