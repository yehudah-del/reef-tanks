// THE NEW CORALS IN THE WRECK'S HOLD (2027-01-01, builds/six/ROUTE.md): staghorn, table, honeycomb dome and pale bush on the seats of the old ones (src/six_seats.js, written by SIX=1 tools/garden_build.py).
// One draw per kind. Light copies of Reef Room 2's own corals (models/coral/<id>_w.glb: pack.mjs, 4th number). ?sixk=<light>
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { underwater } from './water.js';
import { SEATS } from './six_seats.js';
const Q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
const SCALE = { stag6: 0.66, tabl6: 0.72, dome6: 1.30, bush6: 1.30 }, SINK = { stag6: 0.21, tabl6: 0.02, dome6: 0.16, bush6: 0.06 };   // per old size; share of its height set into the ground
const LIGHT = { stag6: [0.92, 0.80, 0.62], tabl6: [0.85, 0.76, 0.62], dome6: [0.85, 0.85, 0.70], bush6: [0.72, 0.68, 0.66] };
const TURN = { stag6: { 3: 285, 4: 180 } };   // degrees: these two touched the next stone with a branch and looked as if they had a second foot (N:/claude-reef-tmp/wash/turn.mjs found the turns)
const TONES = { dome6: [[1, 1, 1], [0.62, 1.0, 1.25], [1.25, 0.72, 1.25], [1, 1, 1], [0.95, 0.75, 1.5]], bush6: [[1, 1, 1], [1.10, 0.92, 0.94]], stag6: [[0.46, 0.36, 2.6], [0.36, 0.42, 2.7]] };
export async function wreckSix({ scene }) {
  const K = +(Q.get('sixk') || 1), out = {}, up = new THREE.Vector3(0, 1, 0);
  await Promise.all([...new Set(SEATS.map((s) => s[0]))].map(async (id) => { const f = `models/coral/${id}_w`, g = await new GLTFLoader().loadAsync(f + '.glb').catch(() => new GLTFLoader().loadAsync(f + '.wasm')); let m = null; g.scene.traverse((o) => { if (o.isMesh && !m) m = o; });
    const L = SEATS.filter((s) => s[0] === id), M = m.material; M.map.colorSpace = THREE.SRGBColorSpace; M.map.anisotropy = 4;
    const mat = underwater(new THREE.MeshStandardMaterial({ map: M.map, normalMap: M.normalMap, vertexColors: true, roughness: 0.85, metalness: 0, color: new THREE.Color(...LIGHT[id].map((v) => v * K)) }), { fl: 0.1, caustic: 0.7, vib: true });
    const o = new THREE.InstancedMesh(m.geometry, mat, L.length), q = new THREE.Quaternion(), y = new THREE.Quaternion(), n = new THREE.Vector3(), p = new THREE.Vector3(), T = new THREE.Matrix4(); m.geometry.computeBoundingBox(); const H = m.geometry.boundingBox.max.y;
    L.forEach((s, i) => { const k = s[7] * SCALE[id]; n.set(s[4], s[5], s[6]).multiplyScalar(0.4).add(up).normalize(); q.setFromUnitVectors(up, n).multiply(y.setFromAxisAngle(up, i * 2.4 + 0.7 + ((TURN[id] || {})[i] || 0) * Math.PI / 180)); p.set(s[1], s[2], s[3]).addScaledVector(n, -SINK[id] * H * k); o.setMatrixAt(i, T.compose(p, q, new THREE.Vector3(k, k, k))); const t = (TONES[id] || [[1, 1, 1]]); o.setColorAt(i, new THREE.Color(...t[i % t.length])); });
    o.name = 'six:' + id; o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); scene.add(o); out[id] = o; }));
  return out;
}
