// THE BIG VISITORS' TEST TANK (big.html): stands in for src/tenfish.js there (import map). ?kind=turtle|ray|cuttle|octo = that one alone; &orbit=1 = the asset viewer's stage (src/snailset.js); Frighten or a tap = fright
import * as THREE from 'three';
import { sandY as SY } from './tenfish.js?real';
import { bigs } from './bigs.js'; import { stage } from './snailset.js?stage';
export const sandY = (x, z) => SY(x, z), HOME = {};
export async function tenFish({ scene, renderer, camera, Q }) { const one = Q.get('kind'), cam = camera || new THREE.PerspectiveCamera(), far = new THREE.Vector3(0, 90, 0);
  const T = await bigs({ scene, camera: cam, renderer, ground: sandY, clear: () => 9, centre: { x: 0, z: 0 }, rad: [0, 3.5], kinds: one ? [one] : undefined, seenNow: true, lift: 1.3 });
  const groups = T.all.map((f) => { const g = { sp: f.sp, fish: [f] }; f.g = g; return g; }), all = T.all, step = (dt, c) => T.step(dt, Q.has('orbit') ? far : c); window.BIGS = T;
  if (one === 'octo' && Q.has('orbit') && Q.get('capture') !== '0') {
    all[0].capture = Q.get('capture') === 'film'
      ? (await import('./octoReplay.js')).replay()
      : Q.has('oneArm') ? (await import('./octoPush.js')).crawl({single:true})
      : (await import('./octoFlight.js')).traveller(Q.has('swim'));
  }
  if (Q.has('orbit')) { const f = all[0], N = one === 'ray' ? 0.86 : f.size * 0.8, p = new THREE.Vector3(); stage({ size: N, get pos() { p.copy(f.pos); p.y -= N * 0.3; return p; }, get yaw() { return f.yaw; }, scare: () => f.scare() }, [0.75, 0.3]); }
  return { step, FS: { groups, all }, st: {} }; }
