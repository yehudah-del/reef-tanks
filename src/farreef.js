// THE OUTER REEF. Reef Room 2 only; ?farreef=0 = none.
// 2026-12-29, owner: 'the border reefs are terrible look lke clay, maybe make hi res cards' / 'you can photograph our reefs'. Before (farreef.js.bak-cards): the rocks simplified to a colour per corner.
// Now: full-detail photographs of our own reef from twelve sides (tools/farcards_shoot.mjs), cut out, on sheets that keep the depth of what was photographed (tools/farcards_build.py), so near corals
// slide over far ones as the camera moves. Each stands where the sun falls on it as it did in the photograph, on the dunes; moods = the same shot measured in each light (a 3x3 per mood).
import * as THREE from 'three';
import { U, WATER_GLSL } from './water.js';
import { PHONE } from './phone.js';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export const FAR = typeof window !== 'undefined' && (!!window.REEF2 || Q.get('v2') === '1') && Q.get('farreef') !== '0';
const PULL = +(Q.get('farpull') || 0.78);   // the far reefs' distance against the first layout (owner 2026-12-31: 'bring the far edges and reefs closer, there is too much empty sand'); 1 = the old 13-15 m, now 10.3-11.7 m
export const FAR_A = +(Q.get('fara') || 9), FAR_B = +(Q.get('farb') || 14.5);   // m from the room's middle: the sand begins to melt / is gone
// [card, bearing deg, m from the room's middle, size, width m, -1 = mirrored]; a photograph's own bearing = 270 - 30 x view. Open sand channels at about 60, 150, 215 and 320 deg
const L = [['C', 300, 15.0, 0.74, 9, -1], ['A', 262, 14.6, 0.80, 9], ['ledgeStag', 238, 13.4, 1.12, 1.6], ['B', 190, 14.4, 0.92, 7], ['ledge', 170, 13.2, 1.1, 2],
  ['C', 108, 14.8, 0.80, 10], ['pillar', 131, 14.0, 1.05, 1.6], ['stag', 82, 13.2, 1.1, 1.6], ['E', 18, 14.6, 0.84, 9], ['table', 343, 13.6, 1.12, 2.2], ['ledge2', 40, 13.4, 1.1, 2]]; for (const l of L) l[2] *= PULL;
const FOOT = {"A":[-5.07,[31,20,18,19,22,25,11,11,9,9,7,7,7,11,14,13,9,9,23,24,22,21,22,33,28,21,18,14,21,22,14,12,17,21,27,32,16,14,18,22],[-3,-11,-13,-11,-10,-7,-48,-48,-48,-48,-48,-48,-48,-46,-42,-42,-42,-41,-10,-8,-8,-8,-5,18,16,12,9,4,13,23,6,8,24,27,15,19,8,8,12,18]],"B":[-3.38,[16,16,16,19,7,8,9,9,10,11,12,15,13,10,8,7,8,9,9,9,9,9,11,25,24],[-8,-7,-7,-7,-22,-24,-23,-25,-25,-26,-27,-25,-25,-25,-24,-11,-7,-5,-12,-14,-14,-22,-23,7,7]],"C":[-4.76,[24,15,14,17,16,17,5,29,16,16,17,18,22,13,11,10,13,18,23,28,27,14,13,13,22,32,22,13,7,7,9,12,12,21,22,23,30,32,32],[23,25,24,20,0,-6,-8,-5,-16,-17,-19,-19,-18,-22,-25,-26,-25,-24,-24,-24,-32,-37,-38,-39,-35,-34,-19,-30,-31,-32,-32,-31,-31,-26,-17,-8,9,23,1]],"ledge2":[-0.84,[4,5,6,8,7,7,10],[2,0,-6,-7,-8,-5,1]],"E":[-3.81,[25,15,15,15,16,22,25,20,20,17,19,21,39,24,22,16,14,23,12,8,8,12,19,30,23,30,28,28,23,22,17,20,18,16,26,26],[38,29,28,28,32,40,45,32,30,28,21,15,14,14,-2,-33,-33,-33,-36,-37,-39,-39,-33,-28,-26,-25,-16,-16,-18,-19,-19,-17,-14,-14,-10,-11]],"ledgeStag":[-0.53,[24,14,12,10,8,5,12],[0,-8,-7,-6,-3,-2,5]],"pillar":[-0.7,[11,8,8,9,14,23,18],[0,-1,-1,-1,2,5,13]],"ledge":[-1.03,[9,4,6,9,9,10,13,13],[8,-2,-2,-2,-5,-7,-6,-6]],"stag":[-0.63,[2,2,3,4,22,12],[0,0,1,-1,4,4]],"table":[-1.25,[45,21,15,15,12,5,4,5,5,6,14],[-2,-12,-17,-16,-18,-22,-21,-20,-18,-16,12]]};   // tools/farfoot.py: [first x m, foot height cm, depth cm] every 0.25 m
const RD = Math.PI / 180;
export const farHeads = (cx, cz) => L.flatMap(([n, b, r, s, w]) => { const W = w * s, m = Math.max(1, Math.round(W / 1.7)), sn = Math.sin(b * RD), cs = Math.cos(b * RD); return Array.from({ length: m }, (_, i) => { const o = ((i + 0.5) / m - 0.5) * W; return { x: cx + sn * r - cs * o, z: cz + cs * r + sn * o, r: 1.15 }; }); });
// the sand darkens softly round a head's foot, as it does under the near rocks
export function farShade(H, x, z) { let k = 1; for (const h of H) { const d = Math.hypot(x - h.x, z - h.z) / h.r; if (d < 1.7) k = Math.min(k, 0.42 + 0.58 * Math.max(0, (d - 0.7) / 1.0) ** 1.2); } return k; }
const get = (l) => l.reduce((p, u) => p.catch(() => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r; })), Promise.reject());
const WANT = FAR && typeof window !== 'undefined' && !!(window.MASS || Q.get('v2') === '1');
const file = WANT ? get(['models/farcards.bin', 'models/farcards.wasm']).then((r) => r.arrayBuffer()) : null, pic = WANT ? get([PHONE ? 'models/farcards.ph.webp' : 'models/farcards.webp']).then((r) => r.blob()).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })) : null;
if (file) { file.catch(() => {}); pic.catch(() => {}); }
// SAND BANKS (2026-12-29, owner: 'they look like they are floating'). The photographs were taken from a little above, so what stood further back has its foot higher in the picture: blue showed under it.
// The tank's own sand is drifted up to each reef's foot line (FOOT) and a little over it. farBank = how much higher the drawn floor is there (world.js buildFloor; nothing extra is drawn; a separate mesh cost 0.5 ms). ?bank=0 = none
const BW = [[-3.2, 0], [-2.2, 0.24], [-1.2, 0.62], [-0.55, 0.94], [-0.3, 1], [0.7, 1], [1.9, 0]]; let BK = null;
const bankList = (cx, cz, sandY) => L.map(([name, b, r, s, w0, mir = 1]) => { const F = FOOT[name], n = F[1].length, small = w0 < 3, sn = Math.sin(b * RD), cs = Math.cos(b * RD), at = (x, z) => [cx + sn * z - cs * x, cz + cs * z + sn * x]; let low = 1e9; if (small) for (let a = 0; a < 6.28; a += 0.5) low = Math.min(low, sandY(cx + sn * r + Math.sin(a) * 0.7, cz + cs * r + Math.cos(a) * 0.7));
  const E = Math.ceil(1.6 / 0.25 / s), K = []; for (let i = -E; i < n + E; i++) { const k = Math.max(0, Math.min(n - 1, i)), u = F[0] + (i + 0.5) * 0.25, z = F[2][k] / 100 * s + r, y0 = sandY(...at(u * s * mir, z)); K.push({ z, h: (small ? low : y0) + F[1][k] / 100 * s + (name === 'E' ? 0.42 * s * Math.max(0, 1 - ((u - 0.5) / 3.2) ** 2) : 0) /* its middle coral hung over a gap: a higher drift there */ - y0 }); }
  const top = K.map((q, i) => { let m = -1; for (let k = Math.max(0, i - 1); k <= Math.min(K.length - 1, i + 1); k++) m = Math.max(m, K[k].h); return m; }), soft = (l, i, w) => { let t = 0, u = 0; for (let k = Math.max(0, i - w); k <= Math.min(l.length - 1, i + w); k++) { const g = Math.exp(-(((k - i) / w) ** 2) * 2.5); t += l[k] * g; u += g; } return t / u; }, zs = K.map((q) => q.z);
  return { sn, cs, r, x0: F[0] - E * 0.25 + 0.125, s, mir, H: K.map((q, i) => { const e = Math.min(1, i / E, (K.length - 1 - i) / E); return Math.max(0, soft(top, i, 2) + 0.03) * e * e * (3 - 2 * e); }), Z: K.map((q, i) => soft(zs, i, 3)) }; });
export function farBank(x, z, cx, cz, sandY) { const dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz; if (Q.get('bank') === '0' || d2 < 42 || d2 > 400) return 0; BK ||= bankList(cx, cz, sandY); let m = 0;
  for (const b of BK) { const o = dx * b.sn + dz * b.cs; if (o < 6) continue; const u = ((dz * b.sn - dx * b.cs) * b.mir / b.s - b.x0) / 0.25, i = Math.floor(u); if (i < 0 || i >= b.H.length - 1) continue; const f = u - i, t = o - (b.Z[i] + (b.Z[i + 1] - b.Z[i]) * f), h = b.H[i] + (b.H[i + 1] - b.H[i]) * f; if (t <= BW[0][0] || t >= BW.at(-1)[0]) continue; let k = 1; while (BW[k][0] < t) k++; const [t0, w0] = BW[k - 1], [t1, w1] = BW[k]; m = Math.max(m, h * (w0 + (w1 - w0) * (t - t0) / (t1 - t0))); } return m; }
export async function buildFarReef({ cx, cz, sandY, renderer }) {
  if (!FAR || !file) return null; const [buf, img] = await Promise.all([file, pic]), hl = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), o = 4 + hl, by = {}; for (const c of head.cards) by[c.name] = c;
  const map = new THREE.Texture(img); map.flipY = false; map.premultiplyAlpha = false; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter; map.anisotropy = 4; map.needsUpdate = true; map.onUpdate = () => { if (img.close) img.close(); map.onUpdate = null; };
  const g0 = renderer.getContext(), smooth = g0.getParameter(g0.SAMPLES) > 1;
  const W0 = WATER_GLSL.indexOf('vec3 waterColor(vec3 d) {'), W1 = WATER_GLSL.indexOf('// LIGHT IN THE CAVE'), water = WATER_GLSL.slice(W0, W1), hz = (Q.get('farhaze') || '0.034,1.6,1').split(',').map(Number); if (W0 < 0 || W1 < W0) throw new Error('farreef: waterColor not found');
  const T = head.tint, I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], uTint = { value: new THREE.Matrix3() };
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, alphaToCoverage: smooth, defines: smooth ? { SMOOTH: 1 } : {}, uniforms: { map: { value: map }, uTint, uNight: U.uNight, uGreen: U.uGreen, uMood: U.uMood, uHz: { value: new THREE.Vector3(...hz) }, uMelt: { value: new THREE.Vector4(cx, cz, FAR_A, FAR_B) } },
    vertexShader: `varying vec2 vUv; varying vec4 vW; varying vec3 vA; uniform float uNight; uniform float uGreen; uniform vec2 uMood; uniform vec3 uHz; uniform vec4 uMelt;
${water}
void main() { vUv = uv; vec3 d = position - cameraPosition; float D = length(d); d /= D; vA = uHz.z * exp(-max(D - 12.0, 0.0) * mix(vec3(0.040, 0.010, 0.004), vec3(0.040, 0.008, 0.012), uGreen));
  float f = 1.0 - exp(-pow(D * uHz.x, uHz.y)); f = max(f, uNight * smoothstep(9.0, 24.0, D) * (1.0 - 0.45 * uMood.y)); f = max(f, smoothstep(uMelt.z, uMelt.w, length(position.xz - uMelt.xy)));   /* melts exactly as the sand it stands on */ vW = vec4(waterColor(d), f); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    // the photograph is what the screen showed, so the water is brought to screen values too and the two are mixed there
    fragmentShader: `uniform sampler2D map; uniform mat3 uTint; varying vec2 vUv; varying vec4 vW; varying vec3 vA;
void main() { vec4 t = texture2D(map, vUv);
#ifdef SMOOTH
  float a = clamp((t.a - 0.5) / max(fwidth(t.a), 0.0001) + 0.5, 0.0, 1.0); if (a < 0.02) discard;
#else
  float a = 1.0; if (t.a < 0.5) discard;
#endif
  vec3 c = sqrt(clamp(uTint * (t.rgb * t.rgb) * vA, 0.0, 1.0)); gl_FragColor = vec4(vW.rgb, 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
  gl_FragColor = vec4(mix(c, gl_FragColor.rgb, vW.a), a); }` });
  const tint = () => { const g = U.uGreen.value, d = U.uMood.value.x, n = U.uNight.value, m = U.uMood.value.y, k = Math.max(0, 1 - g - d - n), e = I3.map((v, i) => v * k + T.green[i] * g + T.gold[i] * d + (T.night[i] * (1 - m) + T.moon[i] * m) * n); uTint.value.set(...e); mat.uniformsNeedUpdate = true; };
  const all = new THREE.Group(); all.name = 'farreef';
  for (const [name, b, r, s, , mir = 1] of L) { const c = by[name], p = new Int16Array(buf, o + c.p, c.n * 4), k = c.k / 32767 * s, sn = Math.sin(b * RD), cs = Math.cos(b * RD), P = new Float32Array(c.n * 3), small = c.k * s < 3.4; let low = 1e9; if (small) for (let a = 0; a < 6.28; a += 0.5) low = Math.min(low, sandY(cx + sn * r + Math.sin(a) * 0.7, cz + cs * r + Math.cos(a) * 0.7));   // a single head stands upright, sunk where the dune is high; a long reef follows the dune
   
    // the sheet's right = the viewer's right when looking out along the bearing (-cos, +sin); its depth runs outward
    for (let i = 0; i < c.n; i++) { const x = p[i * 4] * k * mir, z = p[i * 4 + 2] * k + r, X = cx + sn * z - cs * x, Z = cz + cs * z + sn * x; P[i * 3] = X; P[i * 3 + 1] = p[i * 4 + 1] * k - c.base * s - 0.07 * s + (small ? low : sandY(X, Z)); P[i * 3 + 2] = Z; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(buf, o + c.u, c.n * 2), 2, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o + c.ix, c.i), 1)); g.computeBoundingSphere(); g.computeBoundingBox();
    const M = new THREE.Mesh(g, mat); M.name = 'farreef'; M.renderOrder = 4; M.castShadow = M.receiveShadow = false; M.matrixAutoUpdate = false; M.onBeforeRender = tint; all.add(M); }
  return all;
}
