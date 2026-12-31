import { pure } from './water.js';
// THE NEW TWENTY JOIN A RUNNING TANK (2026-12-27, owner: 'I want all fish at all time'). They load after the tank has opened, one kind at a time, built a few ms a frame, and first show up out of the camera's sight.
// Computers: skins (old and new) are compressed on the chip in strips (src/astc.js, BC7), a quarter of the memory. Phones: src/astc.js + src/fullskin.js as ever. ?late=0 = off
import * as THREE from 'three';
import { SPECIES } from './species.js';
import { TEN } from './tenspecies.js';
import { LIFE } from './lives.js';
import { LIFE10, OWN10, PLACE } from './tenhome.js';
import { photoTextures, HALFSKIN } from './fish.js';
import { PHONE } from './phone.js';
import { astcSetup } from './astc.js';
export function lateFish({ fish, scene, renderer, camera, counts, lod, skins, queue, join, packer }) {   // join = the page places its own fish (src/wreckfish.js)
  const S = window.LATE = { done: [], packed: 0, err: [], ready: false, worst: 0, at: '' }; let wake = []; const frame = () => new Promise((r) => wake.push(r)), O = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
  if (LIFE.regal) Object.assign(LIFE, LIFE10); if (LIFE.banggai) LIFE.banggai.site.q = PLACE.bta;
  const PC = PHONE ? null : packer || astcSetup(renderer, { pc: true }), pack = PC && PC.S.on; S.pack = PC ? pack || PC.S.why : 'phone';
  const pic = async (names, w) => { for (const n of names) { const r = await fetch(n).catch(() => null); if (!r || !r.ok) continue; const b = await r.blob(), a = await createImageBitmap(b, O); if (w && a.width > w) { const c = await createImageBitmap(b, { ...O, resizeWidth: w, resizeHeight: Math.round(w * a.height / a.width), resizeQuality: 'high' }); a.close(); return c; } return a; } throw new Error('no picture ' + names[0]); };
  const strips = async (tex, big, srgb) => { const x = renderer.properties.get(tex).__webglTexture; if (!x) { big.close(); throw new Error('not on the chip'); } const G = PC.grow(x, big.width, big.height, srgb, true); try { for (let k = 0; k < G.n; k++) { const s = await createImageBitmap(big, 0, k * 256, big.width, 256, O); await frame(); await frame(); G.strip(k, s); s.close(); await frame(); } do await frame(); while (!G.poll()); S.packed++; } catch (e) { G.drop(); throw e; } finally { big.close(); } };
  const blank = (srgb) => { const c = document.createElement('canvas'); c.width = c.height = 4; const t = new THREE.Texture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; renderer.initTexture(t); return t; };
  // THE SECOND COPY OF EVERY FISH BODY (2026-12-29, owner's iPhone: 'reloads after about 30 seconds'): 114 MB of shapes stayed in the script after they were on the chip, never read again. Phones let them go once drawn.
  const KEEP = typeof location !== 'undefined' && /keepshapes/.test(location.search), drop = (a) => { S.freedMB = (S.freedMB || 0) + a.array.byteLength / 1048576; a.array = new a.array.constructor(0); };
  const letGo = (geo) => { if (!geo || KEEP || geo.userData.let) return; geo.userData.let = 1; if (!geo.boundingSphere) geo.computeBoundingSphere(); if (!geo.boundingBox) geo.computeBoundingBox(); for (const a of Object.values(geo.attributes)) if (!a.isInstancedBufferAttribute && a.array && a.array.length > 3000) { if (a.onChip) drop(a); else a.onUpload(function () { drop(this); }); } };
  if (PHONE) for (const g of fish.groups) for (const m of [g.im, g.imL]) if (m) letGo(m.geometry);
  const N = (id, k) => [`models/${id}${k}.webp`, `models/${id}${k}.png`];
  const looks = async (sp) => { if (!pack) { const t = await photoTextures(sp, renderer); for (const m of [t.map, t.bumpMap, t.topMap]) if (m) { await frame(); renderer.initTexture(m); } return t; }
    const t = { map: blank(true), alphaMap: null, bumpMap: blank(false), topMap: sp.photoData.back ? blank(true) : null }; await strips(t.map, await pic(N(sp.id, ''), HALFSKIN ? 1024 : 0), true); await strips(t.bumpMap, await pic(N(sp.id, '_bump'), 1024), false); if (t.topMap) await strips(t.topMap, await pic(N(sp.id, '_top')), true); return t; };
  const V = new THREE.Vector3(), seen = (p) => { V.copy(p).project(camera); return V.z < 1 && Math.abs(V.x) < 1.15 && Math.abs(V.y) < 1.15 && camera.position.distanceTo(p) < 9; }, dir = new THREE.Vector3();
  const one = async (sp) => {
    S.at = sp.id + ' pictures'; sp.photoData = await (await fetch(`models/${sp.id}.json`)).json(); const tx = await looks(sp); S.at = sp.id + ' body'; const it = fish.groupSteps(sp, counts[sp.id] || sp.beh.count, tx); let r;
    do { await frame(); const t = performance.now(); do r = it.next(); while (!r.done && performance.now() - t < 2); S.worst = Math.max(S.worst, performance.now() - t); } while (!r.done);
    const g = r.value; g.own = !join && OWN10[sp.id] || null; if (join) join(g, seen); pure(g.im.material); if (g.im.material.transparent) g.im.material.forceSinglePass = true; S.at = sp.id + ' compile'; await renderer.compileAsync(g.im, camera, scene).catch(() => {}); S.at = sp.id + ' lod'; const L = lod(); if (L && L.add) L.add(g.im); if (PHONE) for (const m of [g.im, g.imL]) if (m) letGo(m.geometry); await frame();
    // where they first show up: somewhere the camera is not looking
    const q = sp.id === 'banggai' ? [PLACE.bta[0], PLACE.bta[6] + 0.3, PLACE.bta[1]] : g.own ? (sp.id === 'mandarin' ? PLACE.mandarin.p[0] : PLACE.hawk[0]) : null; if (join) await frame(); else if (q) { const p = new THREE.Vector3(...q); for (let i = 0; i < 900 && seen(p); i++) await frame(); }
    else for (const f of g.fish) { camera.getWorldDirection(dir); for (let i = 0; i < 25; i++) { f.P = null; fish.spawn(f, camera.position, dir, true); if (!seen(f.pos)) break; } }
    S.at = sp.id + ' shown'; scene.add(g.im); await frame(); await frame(); fish.groups.push(g); fish.all.push(...g.fish); S.done.push(sp.id);
        if (PHONE && skins()) { for (let i = 0; i < 600 && queue(); i++) await frame(); await frame(); skins().add(g); } };
  (async () => { for (let i = 0; i < 30; i++) await frame(); for (const sp of [...TEN].sort((x, y) => (x.id === 'banggai') - (y.id === 'banggai'))) { /* the cardinals last: they wait up to 15 s for their spot to be out of the picture, and held up everyone behind them */ if (!(sp.id in counts)) continue; try { await one(sp); if (PHONE) { const t = performance.now(); while (performance.now() - t < 500) await frame(); } } catch (e) { S.err.push(sp.id + ' ' + (e.message || e)); } }
    // the older fish: the same pictures, a quarter of the memory
    if (pack) for (const g of [...fish.groups]) { const m = g.im.material, id = g.sp.id; if (S.done.includes(id) || PC.has((renderer.properties.get(m.map) || {}).__webglTexture)) continue; /* packed while loading */ S.at = id + ' old pictures'; try { await strips(m.map, await pic(N(id, ''), HALFSKIN ? 1024 : 0), true); await strips(m.bumpMap, await pic(N(id, '_bump'), 1024), false); } catch (e) { S.err.push(id + ' ' + (e.message || e)); } } S.ready = true; })();
  return { tick() { const w = wake; wake = []; for (const r of w) r(); } };
}
