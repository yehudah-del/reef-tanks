// PICTURES COMPRESSED ON THE PHONE'S OWN CHIP (2026-12-22, owner: "Just fix pixels and pictures for now"). 119 pictures = ~400 MB of plain RGBA on the iPhone. Every picture
// that is on the chip is turned there into ASTC 4x4 (the iPhone's native format, 1/4 of the memory and of the reading), mipmap by mipmap, by a small shader; the plain copy is
// deleted. Nothing extra is downloaded. Block: one line between two 8-bit colours, 8 steps (4 steps where the block has see-through pixels), direction by principal axis.
// three.js never notices: gl.bindTexture swaps the old handle for the new one. A self-test on the device decides whether it runs at all. ?astc=0 off.
const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D uT; uniform int uLod; uniform ivec2 uSize; uniform bool uSrgb; uniform ivec2 uOff; uniform bool uFlip; layout(location = 0) out uvec4 o;
vec3 enc(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-6)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
uvec4 B; void put(int at, int n, uint v) { int w = at >> 5, s = at & 31; B[w] |= v << s; if (s + n > 32) B[w + 1] |= v >> (32 - s); }
void main() {
  ivec2 b = (ivec2(gl_FragCoord.xy) - uOff) * 4; vec4 p[16]; vec4 m = vec4(0.0); float amin = 1.0;
  for (int i = 0; i < 16; i++) { ivec2 at_ = min(b + ivec2(i & 3, i >> 2), uSize - 1); if (uFlip) at_.y = uSize.y - 1 - at_.y; vec4 c = texelFetch(uT, at_, uLod); if (uSrgb) c.rgb = enc(c.rgb); c = floor(c * 255.0 + 0.5); p[i] = c; m += c; amin = min(amin, c.a); }
  m /= 16.0; bool al = amin < 254.5; if (!al) { m.a = 255.0; }
  vec4 x0 = vec4(0.0), x1 = x0, x2 = x0, x3 = x0; for (int i = 0; i < 16; i++) { vec4 d = p[i] - m; if (!al) d.a = 0.0; x0 += d * d.x; x1 += d * d.y; x2 += d * d.z; x3 += d * d.w; }
  vec4 ax = vec4(x0.x, x1.y, x2.z, x3.w); ax = (ax.x >= max(ax.y, max(ax.z, ax.w))) ? x0 : (ax.y >= max(ax.z, ax.w)) ? x1 : (ax.z >= ax.w) ? x2 : x3;
  for (int k = 0; k < 5; k++) { float s = max(max(abs(ax.x), abs(ax.y)), max(abs(ax.z), abs(ax.w))); if (s < 1e-6) { ax = vec4(1.0, 1.0, 1.0, 0.0); break; } ax /= s; ax = vec4(dot(x0, ax), dot(x1, ax), dot(x2, ax), dot(x3, ax)); }
  ax = dot(ax, ax) < 1e-9 ? vec4(0.577, 0.577, 0.577, 0.0) : normalize(ax);
  float lo = 1e9, hi = -1e9; for (int i = 0; i < 16; i++) { float t = dot(p[i] - m, ax); lo = min(lo, t); hi = max(hi, t); }
  float L = al ? 3.0 : 7.0; vec4 e0 = m + ax * lo, e1 = m + ax * hi;
  for (int pass = 0; pass < 2; pass++) {      // least squares: the two colours that fit the chosen steps best
    vec4 d = e1 - e0; float q = max(dot(d, d), 1e-6), aa = 0.0, ab = 0.0, bb = 0.0; vec4 ra = vec4(0.0), rb = ra;
    for (int i = 0; i < 16; i++) { float w = floor(clamp(dot(p[i] - e0, d) / q, 0.0, 1.0) * L + 0.5) / L, v = 1.0 - w; aa += v * v; ab += v * w; bb += w * w; ra += v * p[i]; rb += w * p[i]; }
    float det = aa * bb - ab * ab; if (det > 1e-3) { e0 = (ra * bb - rb * ab) / det; e1 = (rb * aa - ra * ab) / det; }
  }
  e0 = floor(clamp(e0, 0.0, 255.0) + 0.5); e1 = floor(clamp(e1, 0.0, 255.0) + 0.5); if (!al) { e0.a = e1.a = 255.0; }
  if (e0.r + e0.g + e0.b > e1.r + e1.g + e1.b) { vec4 t = e0; e0 = e1; e1 = t; }      // the format reads the colours the other way round otherwise
  B = uvec4(0u); put(0, 11, al ? 0x42u : 0x53u); put(13, 4, al ? 12u : 8u);
  put(17, 8, uint(e0.r)); put(25, 8, uint(e1.r)); put(33, 8, uint(e0.g)); put(41, 8, uint(e1.g)); put(49, 8, uint(e0.b)); put(57, 8, uint(e1.b)); if (al) { put(65, 8, uint(e0.a)); put(73, 8, uint(e1.a)); }
  vec4 d = e1 - e0; float q = max(dot(d, d), 1e-6); int n = al ? 2 : 3;
  for (int i = 0; i < 16; i++) { uint w = uint(floor(clamp(dot(p[i] - e0, d) / q, 0.0, 1.0) * L + 0.5)); for (int j = 0; j < n; j++) if (((w >> j) & 1u) == 1u) { int at = 127 - (i * n + j); B[at >> 5] |= 1u << (at & 31); } }
  o = B;
}`;
// THE SAME ON THE COMPUTER, in its own best format (2026-12-27, all 41 fish in one tank: skins alone were ~1.1 GB of plain pictures on a 2 GB card). BC7, mode 6: one line between two colours a block,
// 16 steps, a quarter of the memory; bits run the other way round from ASTC (lowest first), so only the writing differs.
const FS7 = FS.replace('al ? 3.0 : 7.0', '15.0').replace(/  e0 = floor\(clamp\(e0, 0\.0, 255\.0\) \+ 0\.5\);[\s\S]*?  o = B;\n}/, `  e0 = clamp(e0, 0.0, 255.0); e1 = clamp(e1, 0.0, 255.0); if (!al) { e0.a = e1.a = 255.0; }
  float p0 = 1.0, p1 = 1.0; if (al) { vec4 a = e0 - floor(e0 / 2.0 + 0.5) * 2.0, b = e0 - 1.0 - floor((e0 - 1.0) / 2.0 + 0.5) * 2.0; p0 = dot(a, a) < dot(b, b) ? 0.0 : 1.0; a = e1 - floor(e1 / 2.0 + 0.5) * 2.0; b = e1 - 1.0 - floor((e1 - 1.0) / 2.0 + 0.5) * 2.0; p1 = dot(a, a) < dot(b, b) ? 0.0 : 1.0; }
  vec4 c0 = clamp(floor((e0 - p0) / 2.0 + 0.5), 0.0, 127.0), c1 = clamp(floor((e1 - p1) / 2.0 + 0.5), 0.0, 127.0); e0 = c0 * 2.0 + p0; e1 = c1 * 2.0 + p1;
  vec4 d = e1 - e0; float q = max(dot(d, d), 1e-6); bool turn = floor(clamp(dot(p[0] - e0, d) / q, 0.0, 1.0) * 15.0 + 0.5) > 7.5; if (turn) { vec4 t = c0; c0 = c1; c1 = t; float r = p0; p0 = p1; p1 = r; }
  B = uvec4(0u); put(0, 7, 64u); for (int c = 0; c < 4; c++) { put(7 + c * 14, 7, uint(c0[c])); put(14 + c * 14, 7, uint(c1[c])); } put(63, 1, uint(p0)); put(64, 1, uint(p1));
  for (int i = 0; i < 16; i++) { float w = floor(clamp(dot(p[i] - e0, d) / q, 0.0, 1.0) * 15.0 + 0.5); if (turn) w = 15.0 - w; if (i == 0) put(65, 3, uint(w)); else put(64 + i * 4, 4, uint(w)); }
  o = B;
}`);
const VS = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0, 0.0, 1.0); }`;
export function astcSetup(renderer, { min = 256, pc = false, seven = pc, whole = false } = {}) {   // seven = this computer's format on the phone's route (?astc=bc7, tools/phonelife.mjs only)
    // pc = BC7, and only what asks for it (src/latefish.js), nothing by itself
  const gl = renderer.getContext(), ext = gl.getExtension(seven ? 'EXT_texture_compression_bptc' : 'WEBGL_compressed_texture_astc'), S = { on: false, why: '', done: 0, mbBefore: 0, mbAfter: 0, queue: [], err: null };
  if (!ext) { S.why = 'no ASTC here'; return { S, tick() {} }; }
  const LIN = seven ? ext.COMPRESSED_RGBA_BPTC_UNORM_EXT : ext.COMPRESSED_RGBA_ASTC_4x4_KHR, SRGB = seven ? ext.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : ext.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR, swap = new WeakMap(), bind = gl.bindTexture.bind(gl), store = gl.texStorage2D.bind(gl), kill = gl.deleteTexture.bind(gl), par = gl.texParameteri.bind(gl);
  let P = null, U = null, vao = null, fbo = null, rt = null, rw = 0, rh = 0, frame = 0;
  const make = () => { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error('astc shader ' + gl.getShaderInfoLog(x)); return x; };
    P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, seven ? FS7 : FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error('astc link ' + gl.getProgramInfoLog(P)); U = (n) => gl.getUniformLocation(P, n); const L = { T: U('uT'), lod: U('uLod'), size: U('uSize'), srgb: U('uSrgb'), off: U('uOff'), flip: U('uFlip') }; U = L; vao = gl.createVertexArray(); fbo = gl.createFramebuffer(); };
  const target = (w, h) => { if (rt && rw >= w && rh >= h) return; if (rt) kill(rt); rw = Math.max(w, 256); rh = Math.max(h, 256); rt = gl.createTexture(); bind(gl.TEXTURE_2D, rt); store(gl.TEXTURE_2D, 1, gl.RGBA32UI, rw, rh); par(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); par(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0); };
  function convert(tex, { w, h, levels, srgb }) { if ((w & (w - 1)) || (h & (h - 1))) { let n = 1; while (n < levels && (w >> n) % 4 === 0 && (h >> n) % 4 === 0) n++; levels = n; }   // 1280 pictures: only the levels made of whole 4 x 4 blocks (2026-12-29)
      // returns the new texture; GL state is left dirty (the caller resets)
    if (!P) make(); gl.bindVertexArray(vao); gl.useProgram(P); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); for (const c of [gl.BLEND, gl.DEPTH_TEST, gl.SCISSOR_TEST, gl.CULL_FACE, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE]) gl.disable(c); gl.colorMask(true, true, true, true); gl.activeTexture(gl.TEXTURE0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
    target((w + 3) >> 2, (h + 3) >> 2); bind(gl.TEXTURE_2D, tex); const old = [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].map((k) => [k, gl.getTexParameter(gl.TEXTURE_2D, k)]), an = gl.getExtension('EXT_texture_filter_anisotropic'), av = an ? gl.getTexParameter(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT) : 1;
    const out = gl.createTexture(), F = srgb ? SRGB : LIN; bind(gl.TEXTURE_2D, out); store(gl.TEXTURE_2D, levels, F, w, h); for (const [k, v] of old) par(gl.TEXTURE_2D, k, v); if (an && av > 1) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, av);
    gl.uniform1i(U.T, 0); gl.uniform1i(U.srgb, srgb ? 1 : 0); gl.uniform2i(U.off, 0, 0); gl.uniform1i(U.flip, 0);
    for (let l = 0; l < levels; l++) { const lw = Math.max(1, w >> l), lh = Math.max(1, h >> l), bw = (lw + 3) >> 2, bh = (lh + 3) >> 2, px = new Uint32Array(bw * bh * 4); bind(gl.TEXTURE_2D, tex); gl.viewport(0, 0, bw, bh); gl.uniform1i(U.lod, l); gl.uniform2i(U.size, lw, lh); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.readPixels(0, 0, bw, bh, gl.RGBA_INTEGER, gl.UNSIGNED_INT, px); bind(gl.TEXTURE_2D, out); gl.compressedTexSubImage2D(gl.TEXTURE_2D, l, 0, 0, lw, lh, F, new Uint8Array(px.buffer)); }
    return out; }
  const drain = () => { let n = 0; while (gl.getError() && n++ < 20); };
  function selfTest() {   // a coloured, partly see-through 32 x 32 picture there and back; the average error decides
    const N = 32, src = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) src.set([x * 8, y * 8, 255 - x * 4 - y * 3, x < 16 ? 255 : y * 8], (y * N + x) * 4);
    for (const srgb of [false, true]) { const t = gl.createTexture(); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.activeTexture(gl.TEXTURE0); bind(gl.TEXTURE_2D, t); store(gl.TEXTURE_2D, 1, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, N, N); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, src);
      par(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); par(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); drain(); const c = convert(t, { w: N, h: N, levels: 1, srgb }); const e0 = gl.getError(); if (e0) throw new Error('astc gl ' + e0);
      if (!S.show) { const v = `#version 300 es
precision highp float; uniform sampler2D uT; uniform bool uSrgb; out vec4 o; void main() { vec4 c = texelFetch(uT, ivec2(gl_FragCoord.xy), 0); if (uSrgb) c.rgb = mix(c.rgb * 12.92, 1.055 * pow(max(c.rgb, vec3(1e-6)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c.rgb)); o = c; }`; const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, v]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.linkProgram(p); S.show = p; }
      const r = gl.createTexture(), f = gl.createFramebuffer(); bind(gl.TEXTURE_2D, r); store(gl.TEXTURE_2D, 1, gl.RGBA8, N, N); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, r, 0); gl.useProgram(S.show); gl.uniform1i(gl.getUniformLocation(S.show, 'uSrgb'), srgb ? 1 : 0); bind(gl.TEXTURE_2D, c); gl.viewport(0, 0, N, N); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const g = new Uint8Array(N * N * 4); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, g); let e = 0; for (let i = 0; i < g.length; i++) e += Math.abs(g[i] - src[i]); e /= g.length; S.test = [...(S.test || []), +e.toFixed(2)]; kill(t); kill(c); kill(r); gl.deleteFramebuffer(f); if (!(e < 6)) throw new Error('astc self-test error ' + e.toFixed(1)); } }
  try { selfTest(); S.on = true; } catch (e) { S.why = String(e.message || e); } renderer.resetState(); if (!S.on) return { S, tick() {} };
  // 2027-01-01: a size that halves cleanly down to 32 or less (3072 x 2560, 2048 x 1792) keeps every copy that is ever seen: packed too. Plain, the new elkhorn and finger pictures alone took ~75 MB of a nearly full card, now ~19
  const halves = (w, h) => { let n = 0; while ((w >> (n + 1)) % 4 === 0 && (h >> (n + 1)) % 4 === 0) n++; return Math.min(w, h) >> n <= 32; };
  gl.texStorage2D = function (t, l, f, w, h) { if (!pc && !(whole && ((w & (w - 1)) || (h & (h - 1))) && !halves(w, h) && (S.odd = (S.odd || 0) + 1)) /* whole = computers: a picture of an odd size would lose its smallest copies (harsher, it shimmers), so it stays plain */ && t === gl.TEXTURE_2D && l > 1 && Math.max(w, h) >= min && (f === gl.RGBA8 || f === gl.SRGB8_ALPHA8)) { const x = gl.getParameter(gl.TEXTURE_BINDING_2D); if (x) S.queue.push({ x, w, h, levels: l, srgb: f === gl.SRGB8_ALPHA8, at: frame }); } return store(t, l, f, w, h); };
  const fb = gl.framebufferTexture2D.bind(gl); gl.framebufferTexture2D = function (a, b, c, x, l) { const i = S.queue.findIndex((q) => q.x === x); if (i >= 0) S.queue.splice(i, 1); return fb(a, b, c, x, l); };   // drawn into = not a picture
  let cur = false; const sub = gl.texSubImage2D.bind(gl), mip = gl.generateMipmap.bind(gl); S.late = 0;
  gl.bindTexture = function (t, x) { const n = x && swap.get(x); if (t === gl.TEXTURE_2D) cur = !!n; return bind(t, n || x); };
  gl.texSubImage2D = function (t, ...a) { if (cur && t === gl.TEXTURE_2D) { S.late++; return; } return sub(t, ...a); };   // a picture sent again after it was compressed: the first one stays
  gl.generateMipmap = function (t) { if (cur && t === gl.TEXTURE_2D) return; return mip(t); };
  gl.deleteTexture = function (x) { const n = x && swap.get(x); if (n) { kill(n); swap.delete(x); } const i = S.queue.findIndex((q) => q.x === x); if (i >= 0) S.queue.splice(i, 1); return kill(x); };
  // A BIGGER PICTURE FOR ONE ALREADY ON THE CHIP, IN STRIPS (2026-12-26, src/fullskin.js): the full 2048 skin never stands on the chip uncompressed. Each strip (256 rows with its own 7 mip levels) is packed by
  // one small draw, read back through a buffer a few frames later without waiting for the chip, and put into the new picture; when all strips are in, the old picture's handle points at the new one.
  const STRIP = 256, LV = 7, small = new WeakMap(), back = (x) => { const s = small.get(x), b = s && swap.get(x); if (!b) return; small.delete(x); swap.set(x, s); kill(b); cur = false; renderer.resetState(); };   // back to the small picture (2026-12-29)
  function grow(x, w, h, srgb, flip, keep) {   // keep = the small picture stays, for back() below
    if (w % 256 || h % STRIP) throw new Error('strip size ' + w + 'x' + h);
    const old = swap.get(x) || x, F = srgb ? SRGB : LIN, an = gl.getExtension('EXT_texture_filter_anisotropic'), n = h / STRIP, bw = w >> 2, wait = []; let out = null, st = null, done = 0, sent = 0;
    const clean = () => { cur = false; renderer.resetState(); }, rows = []; { let y = 0; for (let l = 0; l < LV; l++) { rows.push([y, (w >> l) >> 2, (STRIP >> l) >> 2]); y += (STRIP >> l) >> 2; } rows.H = y; } const bytes = bw * rows.H * 16;
    return { n, strip(k, bmp) {   // strip k of the file, counted from its top
        if (!P) make(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.activeTexture(gl.TEXTURE0);
        if (!out) { bind(gl.TEXTURE_2D, old); const P_ = [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].map((q) => [q, gl.getTexParameter(gl.TEXTURE_2D, q)]), av = an ? gl.getTexParameter(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT) : 1; out = gl.createTexture(); bind(gl.TEXTURE_2D, out); store(gl.TEXTURE_2D, LV, F, w, h); for (const [q, v] of P_) par(gl.TEXTURE_2D, q, v); if (an && av > 1) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, av);
          st = gl.createTexture(); bind(gl.TEXTURE_2D, st); store(gl.TEXTURE_2D, LV, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, w, STRIP); }
        bind(gl.TEXTURE_2D, st); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); sub(gl.TEXTURE_2D, 0, 0, 0, w, STRIP, gl.RGBA, gl.UNSIGNED_BYTE, bmp); mip(gl.TEXTURE_2D);
        gl.bindVertexArray(vao); gl.useProgram(P); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); for (const c of [gl.BLEND, gl.DEPTH_TEST, gl.SCISSOR_TEST, gl.CULL_FACE, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE]) gl.disable(c); gl.colorMask(true, true, true, true); target(bw, rows.H);
        bind(gl.TEXTURE_2D, st); gl.uniform1i(U.T, 0); gl.uniform1i(U.srgb, srgb ? 1 : 0); gl.uniform1i(U.flip, flip ? 1 : 0);
        for (let l = 0; l < LV; l++) { const [y, a, b] = rows[l]; gl.viewport(0, y, a, b); gl.uniform2i(U.off, 0, y); gl.uniform1i(U.lod, l); gl.uniform2i(U.size, w >> l, STRIP >> l); gl.drawArrays(gl.TRIANGLES, 0, 3); }
        const pb = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); gl.bufferData(gl.PIXEL_PACK_BUFFER, bytes, gl.STREAM_READ); { let o = 0; for (const [y, a, b] of rows) { gl.readPixels(0, y, a, b, gl.RGBA_INTEGER, gl.UNSIGNED_INT, o); o += a * b * 16; } } gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); wait.push({ pb, k, f: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) }); sent++; clean(); },
      poll() {   // true = the new picture is in place
        const q = wait[0]; if (q && gl.getSyncParameter(q.f, gl.SYNC_STATUS) === gl.SIGNALED) { wait.shift(); gl.deleteSync(q.f); /* 2026-12-27: straight from the chip's own buffer into the picture. Reading it back into the script (getBufferSubData) waited for everything queued on the chip: freezes of 30-130 ms (tools/hitchwho.mjs) */
          gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, q.pb); gl.activeTexture(gl.TEXTURE0); bind(gl.TEXTURE_2D, out); const yk = flip ? n - 1 - q.k : q.k; let o = 0;
          for (let l = 0; l < LV; l++) { const [, a, b] = rows[l]; gl.compressedTexSubImage2D(gl.TEXTURE_2D, l, 0, yk * (STRIP >> l), w >> l, STRIP >> l, F, a * b * 16, o); o += a * b * 16; } gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.deleteBuffer(q.pb); done++; clean(); }
        if (done < n) return false; const e = S.grown ? 0 : gl.getError(); S.grown = true; /* asked once: the question itself waits for the chip */ if (st) { kill(st); st = null; } if (e) { kill(out); throw new Error('strip gl ' + e); } swap.set(x, out); if (!keep || old === x) kill(old); else small.set(x, old); /* also the plain picture itself, the first time */ clean(); return true; },
      drop() { for (const q of wait) { gl.deleteSync(q.f); gl.deleteBuffer(q.pb); } if (st) kill(st); if (out) kill(out); clean(); }, get sent() { return sent; }, get waiting() { return wait.length; } }; }
  return { S, convert, grow, back, has: (x) => swap.has(x), tick(max = 1) { frame++; let n = 0; while (n < max && S.queue.length && frame - S.queue[0].at > 2) { const q = S.queue.shift(); n++;
      try { drain(); const c = convert(q.x, q), e = gl.getError(); if (e) { kill(c); S.bad = (S.bad || 0) + 1; S.why = 'gl ' + e + ' ' + q.w + 'x' + q.h; if (S.bad > 4) { S.err = S.why; S.queue.length = 0; gl.texStorage2D = store; break; } continue; }   /* one refused picture stays plain; it used to stop them all */ swap.set(q.x, c); kill(q.x); S.done++; const mb = q.w * q.h * 4 * 4 / 3 / 1e6; S.mbBefore += mb; S.mbAfter += mb / 4; } catch (e) { S.err = String(e); S.queue.length = 0; gl.texStorage2D = store; } }
    if (n) { cur = false; renderer.resetState(); } } };
}
