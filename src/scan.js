// A coral made from a REAL scan (CORALS-PLAN.md class A; tools/scan_bake.py): models/coral/<name>[_m|_f].glb (plain glb,
// no Draco) + <name>_col.png (the scan's own colour) + <name>_nao.png (normal x,y + occlusion). Colour comes from the
// solved table models/grown/<species>_lut.png (tools/coral_lut.py), exactly as for the grown corals.
// Near tier and picture card of the reef's scan corals (src/world.js SCAN); also the one-coral view (?coral=bush0).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { underwater, U, WATER_GLSL, darkUniforms } from './water.js';
import { LOOK } from './fish.js';

// Near tier of a thin-branched coral (CORALS-PLAN.md CORRECTION, class A2): models/coral/bush<n>.glb = the Smithsonian 20 k
// thumb as shipped (tools/scan_bake.py --thumb), carrying its OWN colour + occlusion maps (no normal map, no _col/_nao files).
// lobo<n> (lobed brain, MASSIVE path): the 150 k scan decimated directly to 4 k (scan_bake.py --thumb --direct), same format.
// lobo<n>L: the same specimen ALIVE (tools/living_flesh.py build + tools/living_mesh.mjs): fleshed solid, no uvs/maps, per-vertex
// bake (_BAKE: ao, sky, -, curv); its own json/lut (species = full name).
// lobo<n>P: the same fleshed mesh with a PHOTO SKIN ("photo" block in its json: a real photo tile as albedo, triplanar;
// tools/coral_skin.py made the tile), overall colour solved to the video; no rank table, no speckle. Not placed, no card.
// lobo<n>R: the same fleshed mesh with a PHOTO DETAIL ("detail" block: <name>_detail.png from tools/photo_detail.py, a scalar
// only); colour by rank from its own table models/grown/<name>_lut.png. Not placed, no card.
const NEAR_RE = /^(bush|lobo|favia|acro|gonia|hyac|fung|pori|leaf|pinkb|bommie|tridac|linck|conus|helmet|turb|scroll)[0-9]+[LPR]?$/;   // specimen prefixes reserved in RUNBOOK-CORALS.md
export const isScan = (type) => /scan[0-9]*(_[mf])?$/.test(type || '') || NEAR_RE.test(type || '');

export async function scanCoral(type, Q) {
  const { geo, mat } = await scanParts(type, Q);
  const im = new THREE.InstancedMesh(geo, mat, 16); im.count = 0; im.frustumCulled = false;
  return im;
}

// The same colony mirrored (x -> -x, winding turned round) so one specimen gives two individuals in the reef
// without a negative-scale instance (that would show the inside faces).
export function mirrored(geo) {
  const g = geo.clone().applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1)), ix = g.index;
  if (ix) { const a = ix.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } ix.needsUpdate = true; }
  g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}

const MORPH = { bush0: 'colony', bush1: 'colony', acro0: 'colony' };   /* 2026-11-22: per colony (the composer picks it; no staghorn thickets in the composed tank) */   // BEAUTY.md round 8: 4-row colour tables (row 0 = the old colour, 1-3 = real colour forms, ref/CREDITS.md); ?morph=0 off
const BAKE_TEX = new Map();
export async function scanParts(type, Q, fade = false) {   // fade: the cross-fade variant (dithered discard, src/world.js)
  const [, name, tier = '']= /^(.*?)(_[mf])?$/.exec(type), species = name.replace(/[0-9]+$/, ''), near = NEAR_RE.test(type);
  const RB = /^bush[01]$/.test(name) && !tier && !Q.has('oldbush') ? 'r' : '';   // v251: bush0r / bush1r = the same scan with its faceted branch ends rounded (tools/round_tips.py); skin = even pinhead polyps (tools/bush_polyps.py)
  const gl = await new GLTFLoader().loadAsync(`models/coral/${name}${tier}${RB}.glb`)   // the phone page (claude.ai artifact) serves no .glb: same bytes under .wasm (GLTFLoader reads the binary header, not the name)
    .catch(() => new GLTFLoader().loadAsync(`models/coral/${name}${tier}${RB}.wasm`));
  let geo, own; gl.scene.updateMatrixWorld(true); gl.scene.traverse((o) => { if (o.isMesh && !geo) { geo = o.geometry.clone().applyMatrix4(o.matrixWorld); own = o.material; } });
  const info = await fetch(`models/coral/${species}.json`)   /* bake report; "shade" = solved values */.then((r) => r.ok ? r.json() : {}).catch(() => ({}));
  const SQ_LUMPS = Q.get('lumps') !== '0';   // ?lumps=0 off (BEAUTY.md round 7)
  const sh = { ao: 0.6, front: 1, sat: 1, ...(info.shade || {}) }; for (const [k, v] of Q) if (k.startsWith('g_')) sh[k.slice(2)] = Number(v);
  const tl = new THREE.TextureLoader(), tex = async (f, cs) => { const t = await tl.loadAsync(f); t.flipY = false; t.colorSpace = cs; t.anisotropy = 4; t.needsUpdate = true; return t; };
  let ramp = null;
  const LIVE = !!((info.photo && info.photo.live) || (info.detail && info.detail.live)) && !(typeof location !== 'undefined' && new URLSearchParams(location.search).has('museum'));   // LIVING SKIN on the near scan (builds/pori/ROUTE.md); ?museum = the old museum skin
  if (!LIVE && sh.sat_museum !== undefined) sh.sat = sh.sat_museum;   // ?museum = exactly the old look
  if (RB && info.photo) info.photo = { ...info.photo, tile_mean: [0.3709, 0.3319, 0.2955], k: 1.1, tile_m: 0.12, fade: 0.09 };
  let photo = null;
  if (info.photo && (!info.photo.live || LIVE)) { const t = await tl.loadAsync(`models/coral/${RB ? 'bushv' : name}_photo.png`); if (typeof window !== 'undefined') (window.SKIN_TEX = window.SKIN_TEX || []).push(t);   /* tools/tilerepeat.mjs swaps skins for their mean */ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; photo = { ...info.photo, ...(info.photo['tile_m_' + name] ? { tile_m: info.photo['tile_m_' + name] } : {}), ...(info.photo['xk_' + name] ? { xk: info.photo['xk_' + name] } : {}), ...(sh.xk ? { xk: sh.xk } : {}), ...(!near ? { xk: 1 } : {}) /* xk only on the near tier: the mid / far tiers keep their own colour picture, which already darkens */, tex: t }; if (!info.photo.lum) ramp = t; }   // lum (white bush, 2026-12-02): the photo gives only brightness detail, colour stays the colony's colour-form row (MORPH)   // ramp unused then; tile_m_<name> = per-specimen polyp scale (pori0 / pori1)
  let detail = null;
  if (info.detail && (!info.detail.live || LIVE)) { const t = await tl.loadAsync(`models/coral/${name}_detail.png`); if (typeof window !== 'undefined') (window.SKIN_TEX = window.SKIN_TEX || []).push(t);   /* tools/tilerepeat.mjs swaps skins for their mean */ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; detail = { ...info.detail, ...(sh.k !== undefined ? { k: sh.k } : {}), tex: t }; if (Q.get('tilek')) detail.tile_m *= +Q.get('tilek'); }   // tilek: rock shrunk by ROCK_K keeps its texture at TRUE size (world.js)   // ?g_k=<k>
  let crust = null;   // ENCRUSTING LAYER (ROOM.md "Bommie crust"): crustose coralline algae on the bommie, a detail tile + a per-vertex mask
  if (info.crust && !sh.probe) { const t = await tl.loadAsync(`models/coral/${name}_crust.png`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; const r = await tl.loadAsync(`models/coral/${name}_crust_ramp.png`); r.colorSpace = THREE.SRGBColorSpace; r.minFilter = r.magFilter = THREE.LinearFilter; r.generateMipmaps = false; crust = { ...info.crust, tex: t, ramp: r }; if (Q.get('tilek')) crust.tile_m *= +Q.get('tilek');
    geo.setAttribute('aCrust', new THREE.BufferAttribute(new Float32Array(geo.getAttribute('position').count), 1)); }   // filled at boot (world.js crustMask)
  if (!sh.probe && (!photo || photo.lum)) { ramp = await tl.loadAsync(`models/grown/${near ? name : species}_lut.png`); ramp.colorSpace = THREE.SRGBColorSpace; ramp.minFilter = ramp.magFilter = THREE.LinearFilter; ramp.generateMipmaps = false; }
  let base;
  const vbake = near && !own.map && !!geo.getAttribute('_bake'); if (vbake) geo.setAttribute('aBake', geo.getAttribute('_bake'));
  if (vbake) base = new THREE.MeshLambertMaterial();   // vertex-baked living variant: no maps
  else if (near && !info.bake_maps) {   // the thumb's own maps; aoMap is read by the scan shader only (built-in intensity 0, so it is not applied twice)
    base = new THREE.MeshLambertMaterial({ map: LIVE ? null : own.map, aoMap: own.aoMap, aoMapIntensity: 0 });   // LIVING SKIN (builds/pori/ROUTE.md): no museum skin, the photo detail + rank colour only; ?museum = old
  } else {
    const ct = (f, cs) => BAKE_TEX.get(f) || BAKE_TEX.set(f, tex(f, cs)).get(f);   // one copy per file (scroll0 band + fade + wall colonies loaded it 3x: +10 MB on the phone)
    const [col, nao] = await Promise.all([LIVE ? null : ct(`models/coral/${name}_col.png`, THREE.SRGBColorSpace), ct(`models/coral/${name}_nao.png`, THREE.NoColorSpace)]);   // living skin: the museum colour map is not used, not downloaded
    base = new THREE.MeshLambertMaterial({ map: LIVE ? null : col, normalMap: nao });   // bake_maps (scroll0, 2026-12-03): a big scan cut down by tools/glb_predecimate.py + scan_bake's full flow carries <name>_col / _nao, not the thumb's own maps
  }
  // LIVING SKIN (RUNBOOK-CORALS.md): only when the species json carries a "skin" block (tools/living_skin.py build); a coral
  // without one gets exactly the old program
  let skin = null;
  if (info.skin && !sh.probe) {
    const k = info.skin; skin = { ...k, speck: { ...(k.speck || {}) } }; if (sh.speck !== undefined) skin.speck.amt = sh.speck;   // ?g_speck=<amt>: strength solve
    const sp = await tl.loadAsync(`models/coral/${name}_speck.png`); sp.wrapS = sp.wrapT = THREE.RepeatWrapping; sp.colorSpace = THREE.NoColorSpace; sp.anisotropy = 4; skin.speckTex = sp;
    if (k.groove) { const rv = await tl.loadAsync(`models/grown/${name}_lutv.png`); rv.colorSpace = THREE.SRGBColorSpace; rv.minFilter = rv.magFilter = THREE.LinearFilter; rv.generateMipmaps = false; skin.rampV = rv; }
  }
  const mat = underwater(base, { scan: { ...sh, rampTex: ramp, near: near && !info.bake_maps, fade, skin, vbake, live: LIVE, gprobe: !!sh.gprobe, photo, pprobe: !!sh.pprobe, ...(detail ? { detail } : {}), ...(crust ? { crust } : {}), ...(info.lumps && SQ_LUMPS ? { lumps: info.lumps } : {}), ...(MORPH[name] && !sh.probe && Q.get('morph') !== '0' ? { morph: MORPH[name] } : {}) }, caustic: 1.0 /* 2026-11-24 corals stronger (was 0.6) */, look: new THREE.Vector4(...LOOK) });
  mat.toneMapped = false;   // the table already holds screen colours
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  return { geo, mat };
}

// FAR TIER: the picture card (CORALS-NEXT.md "The picture card"). One quad per colony, instanced; atlas from
// tools/card_atlas.mjs (8 x 4 tiles of 256: 0-15 camera 10 deg above level, 16-31 at 50 deg; column = azimuth / 22.5 deg).
// The camera is taken into the colony's OWN frame (inverse instance matrix), so yaw, tilt, scale and the mirrored twin
// need no flags. Owner, 2026-11-11: "when i move around them they pop up and disappear and dance around". So:
//  - the quad turns smoothly to face the camera (no 22.5 deg jumps of the plane);
//  - the picture is a blend of the two nearest views round the colony and of the low/high rows by elevation
//    (no snap from one view to the next);
//  - the mip chain is built here so each tile keeps the share of opaque pixels it has at full size (an alpha-tested
//    twiggy picture otherwise thins out with distance and vanishes: plain mips average the twigs below the 0.5 cut).
// Colour = atlas x the water between D0 (the atlas render distance) and here, then the same distance haze as every reef
// material. The one allowed discard (alpha test 0.5, alpha to coverage).
const T = 256;
function cardTexture(name, ready) {   // a fresh texture once loaded (a GPU texture's size is fixed at its first upload)
  const img = (f) => new Promise((ok, no) => { let n = 0; const go = () => { const i = new Image(); i.onload = () => ok(i); i.onerror = (e) => { if (n < 4) { window.LOAD_RETRIES = (window.LOAD_RETRIES || 0) + 1; setTimeout(go, [700, 1500, 3000, 6000][n++]); } else no(e); }; if (window.PACK_PIC) window.PACK_PIC(f).then((u) => (i.src = u || f)); else i.src = f; }; go(); });   // retried (2026-11-24: weak LTE drops requests; src/phone.js)
  Promise.all([img(`models/coral/${name}_card.png`), img(`models/coral/${name}_card_a.png`), img(`models/coral/${name}_card_d.png`)]).then(([c, a, dp]) => {
    const W = c.width, H = c.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d', { willReadFrequently: true });
    x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, W, H).data; x.clearRect(0, 0, W, H); x.drawImage(a, 0, 0); const ad = x.getImageData(0, 0, W, H).data;
    for (let i = 0; i < W * H; i++) d[i * 4 + 3] = ad[i * 4];
    x.clearRect(0, 0, W, H); x.drawImage(dp, 0, 0); const dz = x.getImageData(0, 0, W, H).data; cv.width = cv.height = 0;   // depth picture, carried with the colour's alpha; scratch canvas released now (iOS canvas budget, src/phone.js)
    for (let i = 0; i < W * H; i++) dz[i * 4 + 3] = d[i * 4 + 3];
    const dmips = [{ data: dz, width: W, height: H }];
    { let sd = dz, w = W, h = H; while (w > 1 || h > 1) { const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1), o = new Uint8Array(w2 * h2 * 4);
      for (let y = 0; y < h2; y++) for (let q = 0; q < w2; q++) { let A = 0, r = 0, r0 = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const s_ = (Math.min(h - 1, y * 2 + j) * w + Math.min(w - 1, q * 2 + i)) * 4; A += sd[s_ + 3]; r += sd[s_] * sd[s_ + 3]; r0 += sd[s_]; } const e = (y * w2 + q) * 4; o[e] = o[e + 1] = o[e + 2] = A > 0 ? r / A : r0 / 4; o[e + 3] = A / 4; }
      dmips.push({ data: o, width: w2, height: h2 }); sd = o; w = w2; h = h2; } }
    const dtex = new THREE.DataTexture(dz, W, H); dtex.mipmaps = dmips; dtex.generateMipmaps = false; dtex.minFilter = THREE.LinearMipmapLinearFilter; dtex.magFilter = THREE.LinearFilter; dtex.needsUpdate = true;
    const nT = (W / T) * (H / T), cover = new Float32Array(nT), mips = [{ data: d, width: W, height: H }];
    const each = (w, t, f) => { for (let k = 0; k < nT; k++) { const x0 = (k % (W / T)) * t, y0 = Math.floor(k / (W / T)) * t; f(k, x0, y0); } };
    each(W, T, (k, x0, y0) => { let n = 0; for (let y = y0; y < y0 + T; y++) for (let q = x0; q < x0 + T; q++) n += d[(y * W + q) * 4 + 3] > 127; cover[k] = n / (T * T); });
    let src = d, w = W, h = H, t = T;
    while (w > 1 || h > 1) {
      const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1), o = new Uint8Array(w2 * h2 * 4);
      for (let y = 0; y < h2; y++) for (let q = 0; q < w2; q++) {   // 2x2 box, colour weighted by alpha (plain mean where all clear)
        let A = 0, r = 0, g = 0, b = 0, r0 = 0, g0 = 0, b0 = 0;
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const s_ = ((Math.min(h - 1, y * 2 + j)) * w + Math.min(w - 1, q * 2 + i)) * 4, al = src[s_ + 3]; A += al; r += src[s_] * al; g += src[s_ + 1] * al; b += src[s_ + 2] * al; r0 += src[s_]; g0 += src[s_ + 1]; b0 += src[s_ + 2]; }
        const e = (y * w2 + q) * 4; if (A > 0) { o[e] = r / A; o[e + 1] = g / A; o[e + 2] = b / A; } else { o[e] = r0 / 4; o[e + 1] = g0 / 4; o[e + 2] = b0 / 4; } o[e + 3] = A / 4;
      }
      src = o; w = w2; h = h2; t = t >> 1;
      const up = new Uint8Array(o);   // uploaded copy: alpha scaled per tile so the 0.5 cut keeps the full-size coverage
      if (t >= 2) each(w, t, (k, x0, y0) => {
        const hist = new Uint32Array(256); for (let y = y0; y < y0 + t; y++) for (let q = x0; q < x0 + t; q++) hist[o[(y * w + q) * 4 + 3]]++;
        let want = Math.round(cover[k] * t * t), v = 255; for (; v > 0 && want > 0; v--) want -= hist[v];   // alpha of the n-th most opaque pixel
        const sc = v > 0 ? Math.min(8, Math.max(0.5, 128 / v)) : 1;
        for (let y = y0; y < y0 + t; y++) for (let q = x0; q < x0 + t; q++) { const e = (y * w + q) * 4 + 3; up[e] = Math.min(255, o[e] * sc); }
      });
      mips.push({ data: up, width: w, height: h });
    }
    const tex = new THREE.DataTexture(d, W, H); tex.colorSpace = THREE.SRGBColorSpace; tex.mipmaps = mips; tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 4; tex.needsUpdate = true; ready(tex, dtex);
  }).catch((e) => console.error('card atlas', name, e));
}
export function cardMaterial(name) {
  const tex = new THREE.DataTexture(new Uint8Array(4), 1, 1);   // clear until the atlas is in
  const uCard = { value: new THREE.Vector4(0, 0.5, 0, 1) }, uD0 = { value: 2 }, uAGain = { value: Number(new URLSearchParams(location.search).get('again') || 1) };   // alpha gain: MEASURED so the card covers what the scan covers (tools/card_motion.mjs), stored in <name>_card.json
  fetch(`models/coral/${name}_card.json`).then((r) => r.json()).then((j) => { uCard.value.set(j.centre[0], j.centre[1], j.centre[2], j.half); uD0.value = j.D0; if (j.alphaGain && !new URLSearchParams(location.search).get('again')) uAGain.value = j.alphaGain; });
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide });
  mat.toneMapped = false;   // the atlas already holds screen colours
  const uDep = { value: new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1) }; uDep.value.needsUpdate = true;
  cardTexture(name, (t, dt) => { mat.map = t; uDep.value = dt; });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uCard = uCard; sh.uniforms.uDep = uDep; sh.uniforms.uD0 = uD0; sh.uniforms.uAGain = uAGain; sh.uniforms.uFogK = U.uFogK; sh.uniforms.uCGrade = U.uCGrade; darkUniforms(sh.uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uCard; varying vec3 vCardW; varying vec2 vCardUv; varying vec4 vCardT; varying vec3 vCardV; varying float vCardS;')
      .replace('#include <project_vertex>', `
        mat4 W_ = modelMatrix * instanceMatrix;
        vec3 cl_ = (inverse(W_) * vec4(cameraPosition, 1.0)).xyz - uCard.xyz, dir_ = normalize(cl_);   // camera in the colony's own frame
        vec3 rt_ = cross(vec3(0.0, 1.0, 0.0), dir_); rt_ = length(rt_) > 1e-3 ? normalize(rt_) : vec3(1.0, 0.0, 0.0); vec3 up_ = cross(dir_, rt_);
        vec4 wp_ = W_ * vec4(uCard.xyz + (rt_ * position.x + up_ * position.y) * uCard.w, 1.0); vCardW = wp_.xyz;
        vec4 mvPosition = viewMatrix * wp_; gl_Position = projectionMatrix * mvPosition;
        vCardV = mvPosition.xyz; vCardS = length(W_[0].xyz) * uCard.w;   // per-pixel depth in the fragment shader
        float az_ = atan(cl_.x, cl_.z) / 0.39269908, c0_ = floor(az_);
        vCardT = vec4(mod(c0_, 16.0), mod(c0_ + 1.0, 16.0), az_ - c0_, clamp((degrees(asin(clamp(dir_.y, -1.0, 1.0))) - 10.0) / 40.0, 0.0, 1.0));
        vCardUv = uv;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform mat4 projectionMatrix; uniform float uD0; uniform float uFogK; uniform float uAGain; uniform sampler2D uDep; float cardEdge_ = 0.0; varying vec3 vCardV; varying float vCardS; varying vec3 vCardW; varying vec2 vCardUv; varying vec4 vCardT;\n${WATER_GLSL}`)
      .replace('#include <map_pars_fragment>', `#include <map_pars_fragment>
        vec2 cardUv(float k, vec2 q) { return vec2((mod(k, 8.0) + q.x) / 8.0, (floor(k / 8.0) + 1.0 - q.y) / 4.0); }
        vec4 cardTile(float k, vec2 q) { return texture2D(map, cardUv(k, q)); }`)
      .replace('#include <map_fragment>', `
        { vec2 q_ = clamp(vCardUv, 0.002, 0.998);
          vec4 lo_ = mix(cardTile(vCardT.x, q_), cardTile(vCardT.y, q_), vCardT.z), hi_ = mix(cardTile(vCardT.x + 16.0, q_), cardTile(vCardT.y + 16.0, q_), vCardT.z);
          vec4 tx_ = mix(lo_, hi_, vCardT.w); cardEdge_ = 1.0 - smoothstep(0.35, 0.95, tx_.a); diffuseColor *= tx_; diffuseColor.a = min(1.0, diffuseColor.a * uAGain);
          // DEPTH PER PIXEL (owner 2026-11-12: far bushes were small puffs that "grow" near): the card's depth picture puts
          // each pixel at the depth of the real colony surface there, so rock hides exactly what it hides of the scan
          // (a flat card plane was hidden by the rock's near bulge wherever the colony drapes over it)
          vec4 w_ = vec4((1.0 - vCardT.z) * (1.0 - vCardT.w), vCardT.z * (1.0 - vCardT.w), (1.0 - vCardT.z) * vCardT.w, vCardT.z * vCardT.w);
          vec4 a_ = vec4(cardTile(vCardT.x, q_).a, cardTile(vCardT.y, q_).a, cardTile(vCardT.x + 16.0, q_).a, cardTile(vCardT.y + 16.0, q_).a) * w_ + 1e-4;
          float dep_ = dot(a_, vec4(texture2D(uDep, cardUv(vCardT.x, q_)).r, texture2D(uDep, cardUv(vCardT.y, q_)).r, texture2D(uDep, cardUv(vCardT.x + 16.0, q_)).r, texture2D(uDep, cardUv(vCardT.y + 16.0, q_)).r)) / dot(a_, vec4(1.0));
          vec4 cp_ = projectionMatrix * vec4(vCardV + normalize(vCardV) * (dep_ * 2.0 - 1.0) * vCardS, 1.0);
          gl_FragDepth = clamp(cp_.z / cp_.w * 0.5 + 0.5, 0.0, 1.0); }`)
      .replace('#include <color_fragment>', `{ if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) >= vColor.r) discard; }   // cross-fade: instance colour r = share of pixels the card draws (the scan draws the rest)`)
      .replace('#include <opaque_fragment>', `
        { vec3 toP_ = vCardW - cameraPosition; float d_ = length(toP_); vec3 vd_ = toP_ / max(d_, 1e-4);
          outgoingLight = coralGrade(outgoingLight);
          outgoingLight += (outgoingLight * 1.6 + vec3(0.05, 0.09, 0.16)) * uCGlow.z * cardEdge_;   // CORAL GLOW on cards: the atlas's soft alpha edge = the silhouette (BEAUTY.md move 2)
          outgoingLight *= reefDark(vCardW, vec3(0.0, 1.0, 0.0));
          outgoingLight = nightLight(outgoingLight, 0.3, 1.0, 0.3);
          outgoingLight *= exp(-max(d_ - uD0, 0.0) * vec3(0.03, 0.007, 0.0025));
          outgoingLight = mix(outgoingLight, waterColor(vd_), 1.0 - exp(-pow(d_ * uFogK, 2.0))); }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'scancard9';
  return mat;
}
