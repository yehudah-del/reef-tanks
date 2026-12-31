// Phone helpers (BEAUTY.md round 15, owner 2026-11-18: the tank froze at loading / went black on an iPhone = GPU memory).
import * as THREE from 'three';
import { WEBP } from './webp_list.js';
import { PHONE_SIZED } from './phone_sized.js';
import { installPack } from './pack.js';
import { PACK_LIST } from './pack_list.js';
import { fishPacks } from './fishpack.js';
export const PHONE = typeof navigator !== 'undefined' && (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)));
// A PHONE LYING DOWN (2026-12-30, owner: 'Widescreen phone view is too wide - it's slow and shows too much sand'): the lens was set by the picture's height, so a 2.2 : 1 screen saw 75-90 degrees across.
// tight(f) = the lens (degrees, up and down) that shows no more ACROSS than f would on a WIDE : 1 screen. Computer and upright phone unchanged. ?wide=0 = as before, ?wide=1.6 = wider
const WIDE = typeof location === 'undefined' ? 0 : +(new URLSearchParams(location.search).get('wide') ?? 1.35);
export const lying = (asp) => PHONE && WIDE > 0 && asp > WIDE;
export const tight = (f, asp) => (lying(asp) ? Math.atan(Math.tan(f * Math.PI / 360) * WIDE / asp) * 360 / Math.PI : f);
// COMPUTER SPEED WITHOUT A CHANGE IN THE PICTURE (2026-12-23, owner: 'framerate on computer took a hit ... zero loss of quality'): each part by name; ?pcfast=0 = all off, ?pcfast=dark,order = only those (tools/pcsame.mjs compares the pictures)
export const PCF = (k) => { if (PHONE || typeof location === 'undefined') return false; const q = new URLSearchParams(location.search).get('pcfast'); return q === null || q.split(',').includes(k); };
// iOS MEMORY (2026-11-24, owner's iPhone: black rock, the page loading twice, then stuck: "shaderSource must be an instance of WebGLShader" =
// the GL context LOST). Phones used to shrink big pictures at runtime (decode at full size, then a canvas copy; iOS's canvas budget ran
// out = blank = black textures; v137's ImageBitmaps added a GPU-side copy = context lost). Now every picture phones shrink has a ready-made
// phone-size twin (<name>.ph.webp, tools/phone_sized.py, list src/phone_sized.js) that phones download instead, so nothing is shrunk here
// for them; shrinkTex stays only as a no-op guard. A lost context reloads the page ONCE (never a loop) with a note on the loading screen.
export function shrinkTex(t, max) {   // (phones load phone-size twins; this only acts if a picture without a twin is too big)
  const im = t.image; if (!im || !im.width || im.width <= max) return;
  const k = max / Math.max(im.width, im.height), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); t.image = c; t.needsUpdate = true;
  if (PHONE) console.warn('shrunk at runtime (no phone twin):', im.src || '');
}
export function guardContext(canvas) {
  if (!PHONE || typeof sessionStorage === 'undefined') return;
  canvas.addEventListener('webglcontextlost', () => { if (BOX) BOX.note('graphics lost'); let n = 0; try { n = +(sessionStorage.getItem('reefGlLost') || 0); sessionStorage.setItem('reefGlLost', String(n + 1)); } catch (e) {}
    const w = document.getElementById('what'); if (n < 1) { if (w) w.textContent = 'Graphics memory ran out: reloading once…'; setTimeout(() => location.reload(), 400); } else if (w) w.textContent = 'Graphics memory ran out on this phone. Close other tabs and apps, then reopen.'; });
}
// RETRY EVERY DOWNLOAD (2026-11-24, owner's iPhone on 2-bar LTE: loading stuck at "Growing coral…" under six "rejected: Load failed" =
// Safari's word for a dropped request; nothing retried, so one dropped file hung the load). Every fetch (json, models via three's
// FileLoader) and every picture (ImageLoader) is tried up to 5 times, waiting 0.7, 1.5, 3, 6 s; a 404 is not retried. ?noretry = off.
{ const ild = THREE.ImageLoader.prototype.load;   // a picture that came in a pack (src/pack.js, Reef Room 2 on phones)
  THREE.ImageLoader.prototype.load = function (url, ok, pr, er) { if (typeof window === 'undefined' || !window.PACK_PIC) return ild.call(this, url, ok, pr, er); window.PACK_PIC(url).then((u) => ild.call(this, u || url, (i) => { if (u) URL.revokeObjectURL(u); if (ok) ok(i); }, pr, er)); }; }
const RETRY = typeof window !== 'undefined' && !new URLSearchParams(location.search).has('noretry'), WAITS = [700, 1500, 3000, 6000];
if (RETRY && window.fetch && !window.fetch._retry) {
  const f0 = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    for (let i = 0; ; i++) {
      try { const r = await f0(input, init); if ((r.status >= 500 || r.status === 429 || r.status === 408) && i < WAITS.length) throw new Error('HTTP ' + r.status); return r; }
      catch (e) { if (i >= WAITS.length || (init && init.signal && init.signal.aborted)) throw e; window.LOAD_RETRIES = (window.LOAD_RETRIES || 0) + 1; await new Promise((res) => setTimeout(res, WAITS[i])); }
    }
  };
  window.fetch._retry = true;
}
if (RETRY) {
  const il0 = THREE.ImageLoader.prototype.load;
  THREE.ImageLoader.prototype.load = function (url, onLoad, onProgress, onError) {
    let i = 0; const go = () => il0.call(this, url, onLoad, onProgress, (e) => { if (i < WAITS.length) { window.LOAD_RETRIES = (window.LOAD_RETRIES || 0) + 1; setTimeout(go, WAITS[i++]); } else if (onError) onError(e); });
    return go();
  };
}
// SMALLER DOWNLOAD (2026-11-24, owner: "load time on phone getting too long, more than a minute"): the published page pulled 92.5 MB,
// 70 MB of it lossless PNG / JPG pictures. Every picture in WEBP (tools/webp_phone.py) has a quality-90 .webp twin, alpha kept
// (70 -> 13 MB); away from the local dev server (and always on phones) every image request is swapped to its twin. ?webp=0 off.
const USE_WEBP = typeof location !== 'undefined' && new URLSearchParams(location.search).get('webp') !== '0' && true;
const PHONE_BASE = new Set([...PHONE_SIZED].map((f) => f.replace(/\.(png|jpe?g)$/i, '')));
if (PHONE && !window.FISHVIEW) {   // phone-size twins (src/phone_sized.js); the one-fish page (fish.html) has room for its one full skin
  const load1 = THREE.ImageLoader.prototype.load;
  THREE.ImageLoader.prototype.load = function (url, ...rest) {
    const b = String(url).replace(/^\.\//, '').split('?')[0].replace(/\.(png|jpe?g|webp)$/i, '');   // by base name: the WebP swap may already have run
    return load1.call(this, PHONE_BASE.has(b) ? b + '.ph.webp' : url, ...rest);
  };
}
if (USE_WEBP) {
  const load0 = THREE.ImageLoader.prototype.load;
  THREE.ImageLoader.prototype.load = function (url, ...rest) {
    const u = String(url).replace(/^\.\//, '').split('?')[0];
    return load0.call(this, WEBP.has(u) ? u.replace(/\.(png|jpe?g)$/i, '.webp') : url, ...rest);
  };
}

// PICTURES HELD FOR NOTHING (2026-12-22, owner: "still reloads at odd times"): after a picture is on the graphics chip three.js keeps the decoded original too: 134 pictures, 321 MB on
// the phone page (tools/heldmem.mjs), and iOS kills a page for its total. Once a picture is on the chip (and compressed there) the original is let go; its size stays. A lost context reloads the page
// anyway, so it is never needed again. FREED.reused counts anything that asks for a freed picture (must stay 0).
export const FREED = { n: 0, mb: 0, reused: 0 };
export function freePictures(renderer, scene, calm) {
  const gl = renderer.getContext(), seen = new Map(); for (const k of ['texSubImage2D', 'texImage2D']) { const f = gl[k].bind(gl); gl[k] = (...a) => { if (a[a.length - 1] && a[a.length - 1].freed) { FREED.reused++; return; } return f(...a); }; }
  const sweep = (now) => { if (!now && (document.hidden || !calm())) return; const bySrc = new Map(), look = (v, d) => { if (!v || d > 2) return; if (Array.isArray(v)) { for (const x of v) look(x, d + 1); return; } if (!v.isTexture || !v.source) return; const im = v.source.data; if (!im || im.freed || !(im instanceof HTMLImageElement || (typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap))) return; const p = renderer.properties.get(v); if (!bySrc.has(v.source)) bySrc.set(v.source, true); if (p.__version !== v.version) bySrc.set(v.source, false); };
    scene.traverse((o) => { for (const m of [].concat(o.material || [], o.customDepthMaterial || [])) { for (const k in m) look(m[k], 0); if (m.uniforms) for (const k in m.uniforms) look(m.uniforms[k].value, 0); const u = renderer.properties.get(m).uniforms; if (u) for (const k in u) look(u[k] && u[k].value, 0); } });
    for (const [s, up] of bySrc) { if (!up) { seen.delete(s); continue; } const c = (seen.get(s) || 0) + 1; seen.set(s, c); if (c < 2 && !now) continue; const im = s.data; s.data = { width: im.width, height: im.height, complete: true, freed: true }; seen.delete(s); FREED.n++; FREED.mb += im.width * im.height * 4 / 1e6; if (im.close) im.close(); else { im.onload = im.onerror = null; im.removeAttribute('src'); } } };
  setInterval(sweep, 1000); window.FREED = FREED; sweep(true);   // 2026-12-29 (owner: 'reloads after about 30 seconds'): at once when the tank opens, then every second; it used to wait for the packing queue and the new fish, 300 MB held through the first half minute
}

// BLACK BOX (2026-12-22, owner: "it reloads when I tap to keep the screen on"; nothing here can be seen from a PC). While the tank runs, the last events (tap,
// sharpness, graphics lost) and a heartbeat are kept on the phone. A run that ended without the page being closed or hidden = iOS killed it: the next start is SAFE (sharpness
// 1, lightest shapes) and the FPS box says how the last run ended. A run that lasts 3 minutes clears it.
let BOX = null;
export function blackBox(on) {
  const K = 'reefBox2', no = { safe: false, last: '', note() {} }; if (!on) return no; let p = null; try { p = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return no; }
  const died = p && !p.end && p.up > 0 && Date.now() - p.t < 3600e3, lost = p && /graphics lost/.test(p.ev || ''), bad = died || lost, shut = p && p.end && !p.hid && p.up > 0 && Date.now() - p.t < 8000,   /* closed while in view and back within seconds = the app around the page reloaded it, not iOS and not us */
    keep = p && p.safeLeft > 0;
  const B = { t: Date.now(), up: 0, ev: '', end: 0, safeLeft: bad ? 3 : keep ? p.safeLeft - 1 : 0, last: bad ? `last run ended after ${p.up} s: ${p.ev}` : shut ? `page was reopened after ${p.up} s: ${p.ev}` : (p && p.last) || '' }, t0 = Date.now();
  const save = () => { try { localStorage.setItem(K, JSON.stringify(B)); } catch (e) {} };
  BOX = { safe: bad || keep, last: B.last, note(s) { B.ev = (B.ev + ' > ' + s + '@' + Math.round((Date.now() - t0) / 1000)).slice(-160); save(); } }; let taps = 0;
  addEventListener('touchend', () => { if (taps++ < 3) BOX.note('tap'); }, { capture: true, passive: true });
  setInterval(() => { if (document.hidden || !/running/.test(B.ev)) return; B.t = Date.now(); B.up = Math.round((Date.now() - t0) / 1000); if (B.up > 180) B.safeLeft = 0; save(); }, 1000);
  addEventListener('pagehide', () => { B.end = 1; B.t = Date.now(); save(); }); addEventListener('pageshow', () => { B.end = 0; });
  document.addEventListener('visibilitychange', () => { B.end = B.hid = document.hidden ? 1 : 0; save(); });   // iOS often drops a hidden page: not a crash
  window.REEF_BOX = BOX; return BOX;
}
// REEF ROOM 2 ON PHONES (2026-12-25): shapes and tables in two packed files (src/pack.js), pictures too; the page asks for all of them in its first lines (mass2.html), so nothing is fetched one by one late in the load
const P2 = PHONE && typeof window !== 'undefined' && (window.REEF2 || new URLSearchParams(location.search).get('v2') === '1'), Q2 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
if (P2) { window.REEF2_PH = true; if (!window.WRECK && Q2.get('pack') !== '0' && typeof DecompressionStream !== 'undefined') installPack(PACK_LIST, 'models/pack/reef2'); }
fishPacks(PHONE);   // the late fish, one file each (after installPack, which it goes round)
