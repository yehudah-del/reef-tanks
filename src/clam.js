// THE LIVING GIANT CLAMS (builds/clam2/ROUTE.md, 2026-12-29): Tridacna gigas (green), squamosa (gold spots), maxima (blue). Shape + skin: builds/clam2/*.py, from four pictures of each made from live photos.
// HOW THEY MOVE. MEASURED on a film of a living T. gigas (motion/clam/README.md): frightened, the whole mantle edge leaves the rim together in about half a second, a bare white rim about a quarter of a lobe wide shows, it stays in 4-5 s
// and creeps out again over about 3 s. READ (Neo & Todd 2014): big ones draw in the mantle only, small ones also shut their shell; at night the mantle stays partly in; they get used to being passed over.
// ESTIMATES: the slow breathing of the two openings, the soft creep of the lobes, one lobe drawing in by itself now and then, how long until they startle again.
import * as THREE from 'three';
import { underwater } from './water.js';
import { PHONE } from './phone.js';
const KINDS = { gigas: { name: 'Giant clam', shut: 0.025, gain: 1.5, glow: 0.45, draw: 0.75 }, squamosa: { name: 'Fluted giant clam', shut: 0.09, gain: 1.3, glow: 0.35, draw: 0.5 }, maxima: { name: 'Maxima clam', shut: 0.13, gain: 1.5, glow: 0.9, draw: 0.5 } };
export const OPEN = { gigas: [-0.25, 0.45, 0.01, 0.57], squamosa: [0.23, 0.13, -0.07, -0.63], maxima: [0.76, 0.20, -0.02, -0.43] };   // the round tube (x, y, z), the slit (x): printed by bake.py
const sfx = PHONE ? '.ph.webp' : '.webp', SC = 1.28;
export async function loadClam(kind, { light = 1, own = 0.5 } = {}) {   // light: skin brightness in this tank, own: how much of it does not need the sun
  const TL = new THREE.TextureLoader(), tex = async (f, srgb) => { const t = await TL.loadAsync(f); t.flipY = false; t.anisotropy = PHONE ? 2 : 6; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const [B, map, bump] = await Promise.all([fetch(`models/clam/${kind}.wasm`).then((r) => { if (!r.ok) throw new Error('clam ' + kind + ' ' + r.status); return r.arrayBuffer(); }), tex(`models/clam/${kind}${sfx}`, true), PHONE ? null : tex(`models/clam/${kind}_h.webp`)]);
  const h = new Uint32Array(B, 0, 8), S8 = new Uint8Array(B); let o = 32;   // builds/clam2/squeeze.py: differences in byte planes
  const take = (C, m, c) => { const a = new C(m), n = m / c, b = C.BYTES_PER_ELEMENT; for (let k = 0; k < c; k++) { let v = 0; for (let i = 0, q = k; i < n; i++, q += c) { const z = b === 2 ? S8[o + i] | (S8[o + n + i] << 8) : S8[o + i]; v += (z >>> 1) ^ -(z & 1); a[q] = v; } o += n * b; } return a; };
  const tri = (m) => { const a = new Uint16Array(m); let hi = 0; for (let i = 0; i < m; i++) { const v = hi - (S8[o + i] | (S8[o + m + i] << 8)); a[i] = v; if (v >= hi) hi = v + 1; } o += m * 2; return a; };
  const geo = [0, 1].map((q) => { const n = h[q * 2], g = new THREE.BufferGeometry(), p = take(Int16Array, n * 3, 3), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = p[i] / 32767 * SC; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(take(Uint16Array, n * 2, 2), 2, true));
    g.setAttribute('aW', new THREE.BufferAttribute(take(Uint8Array, n * 4, 4), 4, true)); g.setAttribute('aO', new THREE.BufferAttribute(take(Int8Array, n * 4, 4), 4, true)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(take(Int8Array, n * 4, 4), 4), 3, 0, true)); g.setIndex(new THREE.BufferAttribute(tri(h[q * 2 + 1]), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g; });
  const K = KINDS[kind], O = OPEN[kind], U = { uC: { value: new THREE.Vector4() }, uL: { value: new THREE.Vector4(0, 0, 0, 0) }, uB: { value: new THREE.Vector4() } }, f = (x) => x.toFixed(4);
  const mat = underwater(new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.6, roughness: 0.62, metalness: 0, color: new THREE.Color().setScalar(K.gain * light), emissiveMap: map, emissive: new THREE.Color().setScalar(own * K.gain * light) }), { fl: 0.1, caustic: 1 }), ob = mat.onBeforeCompile;
  // uC: drawn in 0..1, clock, shell shut (radians), swell. uL: the one lobe that twitches (place, how much). uB: how open the tube and the slit are, fold of the tube's lips, current
  mat.onBeforeCompile = (sh, r) => { ob(sh, r); Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('void main() {', `attribute vec4 aW, aO; uniform vec4 uC, uL, uB; varying float vRim, vIn, vSt, vIn2;\nvoid main() {`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
  { vec3 P = position, D = aO.xyz * 0.2; float lo = uL.w * exp(-dot(P.xz - uL.xy, P.xz - uL.xy) / (uL.z * uL.z)), in_ = clamp(max(uC.x, lo) + 0.25 * min(uC.x, lo), 0.0, 1.0), e = aW.y;
    // the lobes breathe and creep: long slow waves run along the free edge, no two lobes alike
    float w1 = sin(P.x * 5.1 + sign(P.z) * 1.7 + uC.y * 0.42), w2 = sin(P.x * 9.7 - sign(P.z) * 0.9 - uC.y * 0.71 + 1.3), w3 = sin(P.x * 3.3 + P.z * 4.0 + uC.y * 1.15);
    P += D * (in_ * ${K.draw.toFixed(2)} + (1.0 - in_) * e * 0.10 * (w1 * 0.6 + w2 * 0.4)); P += normal * aW.x * (1.0 - in_ * 0.7) * (0.0075 * e * (w2 * 0.6 + w3 * 0.5) + 0.005 * uC.w); P.z += e * (1.0 - in_) * 0.006 * uB.w * w3;
    // the round tube opens and closes, its lips fold together first when it is frightened; the slit widens and narrows
    vec2 c = P.xz - vec2(${f(O[0])}, ${f(O[2])}); P.xz -= c * aW.z * (uB.x * 0.5 + uB.z * vec2(0.35, 0.85)); P.y += aW.z * (0.02 * uB.x - 0.03 * uB.z); P.z -= (P.z - ${f(O[2])}) * aW.w * uB.y * 0.6;
    // the two shells swing on the hinge
    float a = uC.z * clamp(P.z * 6.0, -1.0, 1.0), ca = cos(a), sa = sin(a), y = P.y + 0.5; P.yz = vec2(y * ca + P.z * sa - 0.5, P.z * ca - y * sa);
    transformed = P; vRim = aW.x; vIn = in_; vSt = aO.w; vIn2 = in_; }`);
    sh.fragmentShader = ('varying float vRim, vIn, vSt, vIn2;\n' + sh.fragmentShader).replace('#include <map_fragment>', `#include <map_fragment>
  float st_ = step(0.5, vSt); st_ = max(st_, smoothstep(0.05, 0.3, vRim) * (1.0 - smoothstep(0.6, 0.9, vRim)) * smoothstep(0.12, 0.5, vIn) * (1.0 - step(0.001, vSt))); st_ = max(st_, clamp(-vSt, 0.0, 1.0) * smoothstep(0.02, 0.35, vIn2));   // the bare rim: porcelain white, faint growth lines, darker down under the flesh
  float lum_ = dot(texture2D(map, vMapUv).rgb, vec3(0.3, 0.5, 0.2)); vec3 nac_ = mix(vec3(0.56, 0.46, 0.35), vec3(0.56, 0.50, 0.42), vRim) * (0.80 + 0.40 * sqrt(lum_)) * (0.95 + 0.05 * sin(vRim * 26.0)) * mix(0.72, 1.0, smoothstep(0.0, 0.22, vRim)) * (1.0 - 0.62 * smoothstep(0.45, 1.0, vRim)); diffuseColor.rgb = mix(diffuseColor.rgb, nac_, st_); { diffuseColor.rgb *= 1.0 - 0.16 * vIn * vRim; }`)
      // the living skin gives its colours back brighter than the shell (crystal cells under it: Griffiths 1992)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  totalEmissiveRadiance = mix(totalEmissiveRadiance * mix(1.35, ${(1 + K.glow).toFixed(2)}, vRim), emissive * nac_ * 0.8, st_);`); };
  mat.customProgramCacheKey = () => 'clam2' + kind + (PHONE ? 'p' : '');
  return { kind, name: K.name, geo, mat, U, pics: [map, bump].filter(Boolean) };
}
// list: [{ C: loadClam(...), mesh, size }]. watch: () => fish that may pass over. night: () => 0..1
export function liveClams({ list, watch = null, night = null }) {
  const S = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, R = Math.random, cp = new THREE.Vector3(); let look = 1;
  const all = list.map(({ C, mesh, size, shade = null }, i) => { const K = KINDS[C.kind], t0 = R() * 100; return { kind: C.kind, name: K.name, C, mesh, size, shade, pos: mesh.position, t: t0, pull: 0, hold: 0, calm: 8 + R() * 20, lobe: 6 + R() * 20, lh: 0, lp: 0, slow: 0, set: null, near: true, sp: 0.8 + R() * 0.4, scare(s) { this.hold = Math.max(this.hold, s || 4 + R() * 1.6); this.calm = this.hold + 30 + R() * 50; } }; });
  const step = (c, dt) => { const U = c.C.U, K = KINDS[c.kind], nt = night ? night() : 0; c.t += dt; c.calm -= dt; c.hold = Math.max(0, c.hold - dt);
    const rest = 0.5 * S(0.5, 1, nt), want = c.set ?? (c.hold > 0 ? 1 : rest); c.pull += (want - c.pull) * (1 - Math.exp(-dt * (want > c.pull ? (c.hold > 0 || c.set !== null ? 7 : 0.15) : 0.85)));
    if ((c.lobe -= dt) < 0) { const P = c.C.geo[1].attributes, j = (R() * P.position.count) | 0; if (P.aW.getY(j) > 0.6) { U.uL.value.set(P.position.getX(j), P.position.getZ(j), 0.16 + R() * 0.14, U.uL.value.w); c.lh = 1.2 + R() * 2.5; c.lk = 0.35 + R() * 0.5; c.lobe = 9 + R() * 22; } }   // one lobe draws in by itself
    c.lh -= dt; const lw = c.lh > 0 ? c.lk : 0; c.lp += (lw - c.lp) * (1 - Math.exp(-dt * (lw > c.lp ? 4.5 : 0.7))); U.uL.value.w = c.lp;
    const br = Math.sin(c.t * 0.52 * c.sp) * 0.5 + Math.sin(c.t * 0.23 * c.sp + 1) * 0.5, fold = S(0.05, 0.6, c.pull);
    U.uC.value.set(c.pull, c.t * c.sp, K.shut * (S(0, 1, c.pull) + 0.06 * br), br); U.uB.value.set(0.35 * (0.5 - 0.5 * br), 0.4 + 0.4 * Math.sin(c.t * 0.31 + 2) * (1 - fold) + 0.5 * fold, fold, Math.sin(c.t * 0.9) * 0.6 + Math.sin(c.t * 0.37 + i_(c)) * 0.4); }, i_ = (c) => c.size * 9;
  const T = { all, on: true, show(v) { T.on = v; for (const c of all) { c.mesh.visible = v; if (c.shade) c.shade.visible = v; } }, step(dt, cam) { if (!T.on) return; dt = Math.min(dt, 0.1);
    if (watch && (look -= dt) < 0) { look = 0.25; for (const w of watch()) for (const c of all) { if (c.calm > 0) continue; const p = w.pos, dx = p.x - c.pos.x, dz = p.z - c.pos.z, r = c.size * 0.45 + (w.size || 0.2) * 0.3, y = p.y - c.pos.y; if (dx * dx + dz * dz < r * r && y > 0 && y < c.size * 0.6 + 0.35 + (w.size || 0.2) * 0.5) c.scare(); } }
    for (const c of all) { step(c, dt); if (cam) { cp.copy(c.pos).sub(cam.position); const z = cp.length() * Math.tan(cam.fov * Math.PI / 360) / 0.414 / c.size, n = z < (PHONE ? 3.2 : 5) * (c.near ? 1.1 : 1); if (n !== c.near) { c.near = n; c.mesh.geometry = c.C.geo[n ? 0 : 1]; } } } } };
  T.step(0.016); return T; }

// the soft dark where shell meets sand (a tank whose sun shadow falls out of sight behind the clam): how much of the sky the clam's own points hide from each spot of sand round it. One small draped sheet, darkens only
export function groundShade(m, size, ground, dark = 0.75) { const P = m.geometry.attributes.position, nx = 40, nz = 28, W = size * 1.9, H = size * 1.35, g = new THREE.PlaneGeometry(1, 1, nx, nz), q = g.attributes.position, col = new Float32Array(q.count * 3), v = new THREE.Vector3(), pts = []; m.updateMatrixWorld();
  for (let i = 0; i < P.count; i += 9) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); const h = v.y - ground(v.x, v.z); if (h > 0.002) pts.push(v.x, h, v.z); } const cx = m.position.x, cz = m.position.z, ca = Math.cos(m.rotation.y), sa = Math.sin(m.rotation.y); let top = 0; const S = new Float32Array(q.count);
  for (let i = 0; i < q.count; i++) { const a = q.getX(i) * W, b = q.getY(i) * H, x = cx + a * ca + b * sa, z = cz - a * sa + b * ca; q.setXYZ(i, x, ground(x, z) + 0.004, z); let s = 0; for (let k = 0; k < pts.length; k += 3) { const dx = pts[k] - x, dz = pts[k + 2] - z, h = pts[k + 1], d2 = dx * dx + dz * dz + h * h; s += h * h / (d2 * d2 + 1e-6); } S[i] = s; top = Math.max(top, s); }
  for (let i = 0; i < q.count; i++) { const ex = Math.min(1, 4 * (0.5 - Math.abs((i % (nx + 1)) / nx - 0.5))) * Math.min(1, 4 * (0.5 - Math.abs(((i / (nx + 1)) | 0) / nz - 0.5))), k = 1 - dark * Math.min(1, 1.6 * S[i] / top) * ex; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeBoundingSphere(); const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, forceSinglePass: true })); o.name = 'clamshade'; o.renderOrder = 1; return o; }
