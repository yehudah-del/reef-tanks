// THE MORAY of the hold: a giant moray (Gymnothorax javanicus) that lives in the fallen cannon. Shape and skin: tools/moray_build.py (Gemini side view, Blender).
// HABITS: by day morays rest in a hole with only the head and neck out and pump water over the gills by opening and closing the mouth without a break; the head sways a little; a big animal close by makes it draw back.
// Sizes and timing here are estimates (a breath about every 3.5 s, sway about 7 cm).
import * as THREE from 'three';
import { underwater } from './water.js';
import { PHONE } from './phone.js';
const S = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export async function moray({ scene, at, dir }) {
  const B = await (await fetch('models/wreck/moray.wasm')).arrayBuffer(), [n, ni] = new Uint32Array(B, 0, 2), g = new THREE.BufferGeometry(); let o = 8; const A = (T, c, N, m) => { const a = new THREE.BufferAttribute(new T(B, o, n * c), c, N); o += n * c * m; return a; };
  g.setAttribute('position', A(Float32Array, 3, false, 4)); g.setAttribute('uv', A(Float32Array, 2, false, 4)); g.setAttribute('aB', A(Float32Array, 1, false, 4)); g.setAttribute('aJ', A(Float32Array, 1, false, 4)); g.setAttribute('normal', A(Int8Array, 4, true, 1)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(B, o, ni), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(-0.25, 0, 0), 0.7);
  const map = new THREE.TextureLoader().load('models/wreck/moray' + (PHONE ? '.ph.webp' : '.webp')); map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = PHONE ? 2 : 8;
  const uM = { value: new THREE.Vector4() }, uN = { value: 0 }, mat = underwater(new THREE.MeshStandardMaterial({ map, roughness: 0.5, metalness: 0 }), { fl: 0.12, caustic: 1 }), ob = mat.onBeforeCompile;
  // uM = sideways bend, upward bend, jaw angle, where the muzzle is (x); uN = roll of the head
  mat.onBeforeCompile = (sh, r) => { ob(sh, r); sh.uniforms.uM = uM; sh.vertexShader = sh.vertexShader.replace('void main() {', `uniform vec4 uM; attribute float aB, aJ;
void main() { float ja_ = uM.z * aJ, jc_ = cos(ja_), js_ = sin(ja_); vec3 P_ = position, N_ = normal; { vec2 h = vec2(-0.045, -0.004), d = P_.xy - h; P_.xy = h + vec2(d.x * jc_ + d.y * js_, d.y * jc_ - d.x * js_); N_.xy = vec2(N_.x * jc_ + N_.y * js_, N_.y * jc_ - N_.x * js_); }
 float q_ = max(P_.x - uM.w, 0.0), az_ = uM.x * q_, ay_ = uM.y * q_ * (1.0 - 0.9 * q_); vec3 c_ = vec3(P_.x, 0.0, 0.0); c_.z = 0.5 * uM.x * q_ * q_; c_.y = uM.y * q_ * q_ * (0.5 - 0.3 * q_); vec3 T_ = normalize(vec3(1.0, ay_, az_)), Z_ = normalize(vec3(-az_, 0.0, 1.0)), Y_ = cross(Z_, T_);`)
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n  objectNormal = T_ * N_.x + Y_ * N_.y + Z_ * N_.z;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed = c_ + Y_ * P_.y + Z_ * P_.z;'); };
  mat.customProgramCacheKey = () => 'wreckmoray'; const m = new THREE.Mesh(g, mat); m.name = 'moray'; m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  const D = new THREE.Vector3(...dir).normalize(), P0 = new THREE.Vector3(...at); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(D, new THREE.Vector3().crossVectors(new THREE.Vector3().crossVectors(D, new THREE.Vector3(0, 1, 0)), D).normalize(), new THREE.Vector3().crossVectors(D, new THREE.Vector3(0, 1, 0)).normalize()));
  let t = 3, out = 0.36, shy = 0; const me = { m, pos: new THREE.Vector3(), size: 0.5, name: 'moray', set: undefined };
  me.step = (dt, cam, big) => { t += dt; let near = cam.distanceTo(me.pos) < 0.75 ? 1 : 0; for (const b of big) if (b.pos.distanceTo(me.pos) < 1.1 + b.size * 0.4) near = 1; shy += (near - shy) * Math.min(1, dt * (near ? 2.5 : 0.35)); const want = (0.33 + 0.07 * Math.sin(t * 0.11)) * (1 - 0.72 * shy); out += (want - out) * Math.min(1, dt * 2.5);
    const br = t % 3.5 / 3.5, gape = 0.02 + 0.20 * S(0, 0.38, br) * S(0.95, 0.5, br); m.position.copy(P0).addScaledVector(D, out - 0.115); uM.value.set(1.5 * Math.sin(t * 0.23) + 0.6 * Math.sin(t * 0.61 + 1), 1.1 + 0.5 * Math.sin(t * 0.17 + 2), me.set ?? gape, 0.115 - out + 0.02);
    me.pos.copy(P0).addScaledVector(D, out); me.pos.y += 0.06; }; return me; }
