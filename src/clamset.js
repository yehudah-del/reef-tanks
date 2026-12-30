// THE CLAMS' TEST TANK (clam.html), as src/snailset.js for the snails. ?kind=gigas|squamosa|maxima = that one alone (asset viewer); without it all three. H = fright.
import * as THREE from 'three';
import { sandY as SY } from './tenfish.js?real';
import { stage } from './snailset.js';
import { loadClam, liveClams, groundShade } from './clam.js';
export const sandY = (x, z) => SY(x, z), HOME = {};
const SIZE = { gigas: 0.85, squamosa: 0.6, maxima: 0.42 };
export async function tenFish({ scene, renderer, Q }) {
  const one = Q.get('kind'), list = one ? [[one, 0, 0.6]] : [['gigas', -1.0, 0.4], ['squamosa', 0.2, 1.0], ['maxima', 1.1, 0.7]], live = [];
  for (const [kind, x, z] of list) { const size = +(Q.get('size') || SIZE[kind]), C = await loadClam(kind, { light: +(Q.get('light') || 0.8), own: 0.35 }), m = new THREE.Mesh(C.geo[0], C.mat), s = size / 2, b = C.geo[0].boundingBox; m.name = 'clam'; m.scale.setScalar(s); m.rotation.y = 0.3; m.position.set(x, sandY(x, z) - (b.min.y + 0.2 * (b.max.y - b.min.y)) * s, z); m.castShadow = true; const shade = groundShade(m, size, sandY); scene.add(m, shade); for (const p of C.pics) renderer.initTexture(p); live.push({ C, mesh: m, size, shade }); }
  const T = liveClams({ list: live }), groups = T.all.map((s) => { const g = { sp: { id: s.kind, name: s.name } }, f = { pos: s.pos.clone(), size: s.size * 0.8, yaw: s.mesh.rotation.y, g, sp: g.sp, s }; f.pos.y += s.size * 0.15; g.fish = [f]; s.yaw = s.mesh.rotation.y - Math.PI / 2; return g; });
  if (Q.has('pull')) for (const s of T.all) s.set = +Q.get('pull'); const all = groups.map((g) => g.fish[0]);
  window.clam = T.all[0]; window.CLAMS = T; addEventListener('keydown', (e) => { if (e.key === 'h') for (const s of T.all) s.scare(); });
  if (Q.has('orbit')) { { const q = T.all[0]; stage({ size: q.size * 0.62, pos: q.pos, yaw: q.yaw, scare: () => q.scare() }, [-0.45, 0.62]); } window.stage.home = 'clam'; } return { step: (dt, cam) => T.step(dt, cam), FS: { groups, all }, st: {} }; }
