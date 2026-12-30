// NEW ROCK SYSTEM for the test page (owner 2026-11-11: "there are still conflicts with the rocks ... dont replace them
// ... create new rock system, but quick and cheap"). Not the old rocks (corals.js rock() + rock shader + shadow twins):
// one low-poly lump (320 triangles), one InstancedMesh, one draw call, matte Lambert with the water haze and caustics,
// no per-pixel noise, casts no shadow (receives). Sits where the reef's rocks are (src/world.js genTile 'stone' copies),
// so every coral keeps its seat.
import * as THREE from 'three';
import { underwater } from './water.js';

export function stoneGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 2), a = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3();
  const r = (p) => 0.93 + 0.07 * Math.sin(p.x * 2.1 + 1.7) * Math.cos(p.z * 1.9 - 1) + 0.04 * Math.sin(p.y * 3.3 + 2.3);   // gentle lumps, no noise
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).normalize(); const k = r(v); n.setXYZ(i, v.x, v.y, v.z); a.setXYZ(i, v.x * k, v.y * k, v.z * k); }   // smooth (radial) normals
  g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
export function stoneMaterial() {
  return underwater(new THREE.MeshLambertMaterial({ color: 0x8a8178 }), { caustic: 1 });   // instance colour gives each stone its own shade
}
