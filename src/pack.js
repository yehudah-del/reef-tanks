// Unpacks models/pack/reef2_a / _b (tools/pack_phone.mjs) on phones: asking for any file inside gives back the bytes its loader expects. An old browser without DecompressionStream, or a failed pack: the
// single files as before. ?pack=0 = off.
const N4 = (n) => (n + 3) & ~3;
function unplane(src, p, N, c, w, wide) { const D = new Int32Array(N), m = N / c; for (let k = 0; k < c; k++) { for (let b = 0; b < w; b++) { const s = 8 * b; for (let i = 0, q = k; i < m; i++, q += c) D[q] |= src[p++] << s; } } for (let i = 0; i < N; i++) { const u = D[i], v = (u >>> 1) ^ -(u & 1); D[i] = i >= c ? (v + D[i - c]) | 0 : v; } return D; }
function glb(e, B, p0, T) { const js = new TextEncoder().encode(JSON.stringify(e.j)), jl = N4(js.length), out = new ArrayBuffer(28 + jl + e.bin), dv = new DataView(out), u8 = new Uint8Array(out), o0 = 28 + jl; let p = p0;
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.byteLength, true); dv.setUint32(12, jl, true); dv.setUint32(16, 0x4e4f534a, true); u8.fill(32, 20, 20 + jl); u8.set(js, 20); dv.setUint32(20 + jl, e.bin, true); dv.setUint32(24 + jl, 0x004e4942, true);
  for (const s of e.S) { const o = o0 + s.o; if (s.k === 'img') { u8.set(T.b.subarray(T.p, T.p + s.n), o); T.p += s.n; } else if (s.k === 'raw') { u8.set(B.subarray(p, p + s.n), o); p += s.n; }
    else if (s.k === 'b') { const m = s.n / s.st; for (let k = 0; k < s.st; k++) { let a = 0; for (let i = 0, q = o + k; i < m; i++, q += s.st) u8[q] = a = (a + B[p++]) & 255; } }
    else if (s.k === 'ix') { const O = s.w === 2 ? new Uint16Array(out, o, s.N) : new Uint32Array(out, o, s.N); if (s.m === 0) { const D = unplane(B, p, s.N, 3, s.pw); O.set(D); } else { const D = unplane(B, p, s.N, 1, s.pw); let hi = 0; for (let i = 0; i < s.N; i++) { const v = hi - D[i]; O[i] = v; if (v >= hi) hi = v + 1; } } p += s.N * s.pw; }
    else { const F = new Float32Array(out, o, s.N), D = unplane(B, p, s.N, s.c, s.pw); p += s.N * s.pw; for (let i = 0; i < s.N; i++) F[i] = D[i] * s.st; if (s.u) for (let i = 0; i < s.N; i += s.c) { const l = Math.hypot(F[i], F[i + 1], F[i + 2]) || 1; F[i] /= l; F[i + 1] /= l; F[i + 2] /= l; }
      if (s.x) { const X = new DataView(B.buffer, B.byteOffset + p, 1164); for (let k = 0; k < 97; k++) { const i = Math.floor(k * (s.x - 1) / 96) * 3; for (let q = 0; q < 3; q++) F[i + q] = X.getFloat32(k * 12 + q * 4, true); } p += 1164; } } }
  return [out, p]; }
export async function unpack(buf) {   // -> Map(path -> () => ArrayBuffer): a file is put together when it is asked for, so the work is spread
  const dv = new DataView(buf), zl = dv.getUint32(4, true), st = new Blob([new Uint8Array(buf, 8, zl)]).stream().pipeThrough(new DecompressionStream('gzip')), B = new Uint8Array(await new Response(st).arrayBuffer()), hl = new DataView(B.buffer).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(B.subarray(4, 4 + hl))), M = new Map(), tail = new Uint8Array(buf, 8 + zl); let p = 4 + hl, t = 0;
  for (const e of H) { const p0 = p, t0 = t; if (e.t === 'pic') { t += e.n; M.set(e.f, () => tail.slice(t0, t0 + e.n).buffer); continue; } if (e.t === 'raw') { p += e.n; M.set(e.f, () => B.slice(p0, p0 + e.n).buffer); continue; }
    for (const s of e.S) { if (s.k === 'img') t += s.n; else if (s.k === 'raw' || s.k === 'b') p += s.n; else p += s.N * s.pw + (s.x ? 1164 : 0); } M.set(e.f, () => glb(e, B, p0, { b: tail, p: t0 })[0]); }
  return M; }
// The page's first lines (mass2.html) already ask for every pack at once; here they are opened one by one when something inside is wanted. A pack is let go when everything in it has been handed out,
// and all of them when the tank is ready.
export function installPack(list, base) {   // list = path -> pack; the page asks as always, the answer waits for its pack
  const f0 = window.fetch.bind(window), local = true, ext = local ? ['.bin', '.wasm'] : ['.wasm', '.bin'], E = window.EARLY_PACK || {}, P = {}, left = {};
  for (const k in list) left[list[k]] = (left[list[k]] || 0) + 1;
  const get = (g) => (P[g] ||= (async () => { let r = await (E[g] || Promise.reject()).catch(() => null); delete E[g]; if (!r) r = await f0(`${base}_${g}${ext[0]}`).then((r) => (r.ok ? r : f0(`${base}_${g}${ext[1]}`))).then((r) => { if (!r.ok) throw new Error('pack ' + r.status); return r.arrayBuffer(); }); return unpack(r); })().catch((e) => { console.warn('pack', g, e); return null; }));
  const take = async (k) => { const g = list[k]; if (!g) return null; const M = await get(g), m = M && M.get(k); if (!m) return null; const d = m(); if (g !== 'a') { if (d.byteLength > 1e5 && M.delete(k), --left[g] === 0 && ![...M.keys()].length) P[g] = Promise.resolve(null); } window.PACK_HITS = (window.PACK_HITS || 0) + 1; return d; };
  const key = (u) => String(u).replace(/^.*?(models\/)/, '$1').split('?')[0];
  window.fetch = async function (input, init) { const d = await take(key(typeof input === 'string' ? input : input && input.url || input)); return d ? new Response(d, { status: 200 }) : f0(input, init); }; window.fetch._retry = true;
  window.PACK_PIC = async (u) => { const k = key(u), d = await take(k); return d ? URL.createObjectURL(new Blob([d], { type: /webp$/.test(k) ? 'image/webp' : /png$/.test(k) ? 'image/png' : 'image/jpeg' })) : null; };
  addEventListener('reef-ready', () => { for (const g in P) P[g] = Promise.resolve(null); }, { once: true });
}
