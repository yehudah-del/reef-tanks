// THE ELKHORN (2027-01-01): flat blades, each outline and skin from one picture, built like the fish (builds/elk6/ROUTE.md). Used by src/world.js (Reef Room 2) and src/wreck.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { underwater } from './water.js';
import { geoKey } from './phlod.js';
const SQ = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
export function elk6Material({ fill = 0.3, tint = [1, 1, 1] } = {}) {
  const tl = new THREE.TextureLoader(), mk = (u, srgb) => { const t = tl.load(u); t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const NS = +(SQ.get('elkn') || 1), FILL = +(SQ.get('elkfill') || fill), K = SQ.get('elkcol') ? SQ.get('elkcol').split(',').map(Number) : tint;
  const mat = underwater(new THREE.MeshStandardMaterial({ vertexColors: true, map: mk('models/coral/elk6.png', true), normalMap: mk('models/coral/elk6_n.png'), normalScale: new THREE.Vector2(NS, NS), roughness: 0.9, metalness: 0, color: new THREE.Color(K[0], K[1], K[2]) }), { caustic: 0.5, vib: true });
  const ob = mat.onBeforeCompile, key = mat.customProgramCacheKey, NL = String.fromCharCode(10);
  mat.onBeforeCompile = (sh, r) => { ob && ob(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>' + NL + '  totalEmissiveRadiance += diffuseColor.rgb * ' + FILL.toFixed(3) + ';'); };
  mat.customProgramCacheKey = () => (key ? key.call(mat) : '') + 'elk6' + FILL; return mat;
}
export const elk6Shape = () => new GLTFLoader().loadAsync('models/coral/elk6.glb').catch(() => new GLTFLoader().loadAsync('models/coral/elk6.wasm'));
export const WRECK_ELK = { at: [-4.3, 1.04, 5.0], s: 1.12, yaw: Math.PI + 5.74 };   // on the fallen cannon, sunny side. Moved = python -P builds/elk6/field.py (the fish map)
export async function wreckElk() { const g = await elk6Shape(); let m = null; g.scene.traverse((o) => { if (o.isMesh && !m) m = o; }); m.geometry.userData.geoKey = geoKey(m.geometry);   /* before the foot moves: phlod2.bin knows the shape by its original points, else it is drawn in full at every distance */ const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const r = Math.hypot(P.getX(i), P.getZ(i)); if (P.getY(i) < -0.12 && r < 0.5) { const q = Math.min(1, 0.19 / r); P.setXYZ(i, P.getX(i) * q, -0.16, P.getZ(i) * q); } } m.geometry.computeBoundingSphere();   // the long foot for rock is not needed: it grips the cannon
  const o = new THREE.Mesh(m.geometry, elk6Material({ fill: 0.1, tint: [0.66, 0.5, 0.33] })); o.name = 'elkhorn'; o.renderOrder = -5;   /* drawn first: what stands behind it is then skipped, 0.55 ms less close up on the computer, 0.7 on the phone profile (2027-01-01) */ o.position.set(...WRECK_ELK.at); o.rotation.y = WRECK_ELK.yaw; o.scale.setScalar(WRECK_ELK.s); o.castShadow = o.receiveShadow = true; o.updateMatrixWorld(); return o; }
