// FISH SHAPES IN LESS MEMORY (2026-12-31): a fish's corner took 100 bytes on the chip, 16 of them zeros. Same corners, same shader: directions and places on the skin in 16 bits (1/65535),
// flags in half floats, an all-zero list in 4 bytes. 100 -> 68 bytes or less; the twelve new fish would have put 75 MB on a phone. ?slim=0 = off. Every list stays a multiple of 4 bytes (iPhones convert others).
import * as THREE from 'three';
const ON = typeof location === 'undefined' || new URLSearchParams(location.search).get('slim') !== '0';
export const SLIM = { saved: 0 };
export function slim(geo, force) {   // force: tools compare both in one frozen frame
  if (!ON && !force) return geo; const A = geo.attributes, was = Object.values(A).reduce((s, a) => s + a.array.byteLength, 0);
  for (const k of ['uv', 'normal', 'aFace', 'aTop', 'aSheet', 'aPel']) {
    const a = A[k]; if (!a || a.isInstancedBufferAttribute || !(a.array instanceof Float32Array)) continue; const n = a.count, s = a.itemSize, S = s === 3 ? 4 : s, v = a.array; let lo = Infinity, hi = -Infinity; for (let i = 0; i < v.length; i++) { if (v[i] < lo) lo = v[i]; if (v[i] > hi) hi = v[i]; }
    let out; const fill = (w, f) => { for (let i = 0; i < n; i++) for (let c = 0; c < s; c++) w[i * S + c] = f(v[i * s + c]); return w; };
    if (lo === 0 && hi === 0) out = new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true);
    else if (k === 'aSheet') { if (Math.max(-lo, hi) > 100) continue; out = new THREE.Float16BufferAttribute(fill(new Uint16Array(n * S), THREE.DataUtils.toHalfFloat), S); }
    else if (k === 'normal') { if (lo < -1.001 || hi > 1.001) continue; out = new THREE.BufferAttribute(fill(new Int16Array(n * S), (q) => Math.round(Math.max(-1, Math.min(1, q)) * 32767)), S, true); }
    else if (lo >= 0 && hi <= 1) out = new THREE.BufferAttribute(fill(new Uint16Array(n * S), (q) => Math.round(q * 65535)), S, true);
    else continue;
    geo.setAttribute(k, out);
  }
  SLIM.saved += (was - Object.values(geo.attributes).reduce((s, a) => s + a.array.byteLength, 0)) / 1048576; return geo;
}
