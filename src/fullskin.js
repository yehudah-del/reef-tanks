// FULL FISH SKINS ON PHONES (2026-12-26, owner: 'you are too permissive with allowing a non sharp picture'). Phones start on half-size skins (quick to load); where one fish fills the picture they were stretched, so
// the full 2048 picture is fetched, compressed on the chip in strips (src/astc.js grow) and put in place of the half one, one strip a frame, nothing waits for the chip. Per skin 1.4 -> 5.6 MB. ?fullskin=0 = off
// ONLY THE FISH YOU SEE LARGE (2026-12-29, owner's iPhone: 'reloads after about 30 seconds ... 15-20 always'): all 41 skins were swapped one after another, minutes of work on a phone and +200 MB. Now only a fish
// long enough on screen to show the difference gets its full skin; five are kept, the one unseen longest goes back to its small picture (which never left the chip).
import * as THREE from 'three';
import { PHONE } from './phone.js';
const KEEP = PHONE ? 5 : 8 /* computers since 2026-12-31: HALFSKIN in src/fish.js */, NEED = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('fullneed')) || 520;   // a half skin holds ~640-870 points along the body: it is asked for a little before that
export function fullSkins({ fish, renderer, ASTC, camera, first, BB }) {
  const S = window.FULLSKIN = { done: [], err: null, left: 0, gone: 0 }; if (!ASTC || !ASTC.S.on || !ASTC.grow || (BB && BB.safe)) return { tick() {}, add() {}, drop: () => true };
  const O = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, bad = new Set(), V = new THREE.Vector3(); let job = null, busy = false, rest = 60, n = 0, last = null; const kept = new Map();   // id -> { x, t }
  const tex = (id) => { const g = fish.groups.find((q) => q.sp.id === id); return g && g.im.material.map; };
  const long = (f) => { V.copy(f.pos).applyMatrix4(camera.matrixWorldInverse); if (V.z > -0.05) return 0; const d = -V.z, k = camera.projectionMatrix.elements; if (Math.abs(V.x * k[0]) > d * 1.1 || Math.abs(V.y * k[5]) > d * 1.1) return 0; return f.size / d * k[5] / 2 * renderer.domElement.height; };   // body length on screen, pixels
  const pick = () => { let best = null, b = NEED; const f0 = first && first(); for (const f of fish.all) { const id = f.sp.id, l = long(f) * (f === f0 ? 1.2 : 1); if (l > (S.top || 0)) S.top = l; if (l < NEED) continue; const k = kept.get(id); if (k) { k.t = performance.now(); continue; } if (!bad.has(id) && l > b) { b = l; best = id; } } const same = best === last; last = best; return same ? best : null; };   // twice in a row: not one that only darts past
  const next = async (id) => { busy = true; let whole = null; const map = tex(id);
    try { const x = map && renderer.properties.get(map).__webglTexture; if (!x || !ASTC.has(x)) throw new Error('not compressed'); const r = await fetch(`models/${id}.webp`); if (!r.ok) throw new Error('HTTP ' + r.status);
      if (kept.size >= KEEP) { const [old, k] = [...kept].sort((a, b) => a[1].t - b[1].t)[0]; ASTC.back(k.x); kept.delete(old); S.gone++; S.done = S.done.filter((q) => q !== old); }
      whole = await createImageBitmap(await r.blob(), O); const { width: w, height: h } = whole; if (Math.max(w, h) <= 1024) { bad.add(id); throw new Error('small'); }
      const big = whole, G = ASTC.grow(x, w, h, true, map.flipY, true), J = { id, x, G, k: 0, big, strip: null, cutting: false, cut() { if (J.cutting) return; J.cutting = true; createImageBitmap(big, 0, J.k * 256, w, 256, O).then((b) => { J.cutting = false; if (J.dead) b.close(); else J.strip = b; }, (e) => { J.bad = e; }); } }; job = J; whole = null; }
    catch (e) { S.err = id + ' ' + (e.message || e); bad.add(id); } if (whole) whole.close(); busy = false; };
  return { add() {}, drop(id) { if (job && job.id === id) return false; const k = kept.get(id); if (k) { ASTC.back(k.x); kept.delete(id); S.gone++; S.done = S.done.filter((q) => q !== id); } return true; }, tick() { if (document.hidden) return; if (rest > 0) { rest--; return; }
    if (!job) { if (!busy && ++n % 15 === 0) { const id = pick(); if (id) next(id); } return; } const J = job, { G } = J;   // one strip cut at a time: 16 + 2 MB for a moment, not 32
    try { if (J.bad) throw J.bad; if (J.k < G.n) { if (G.waiting >= 2) G.poll(); else if (!J.strip) J.cut(); else { G.strip(J.k, J.strip); J.strip.close(); J.strip = null; if (++J.k === G.n) J.big.close(); } } else if (G.poll()) { kept.set(J.id, { x: J.x, t: performance.now() }); S.done.push(J.id); job = null; rest = 30; } }
    catch (e) { S.err = J.id + ' ' + (e.message || e); bad.add(J.id); G.drop(); J.dead = true; J.big.close(); if (J.strip) J.strip.close(); job = null; } } };
}
