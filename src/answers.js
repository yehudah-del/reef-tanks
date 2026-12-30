// SAVED ANSWERS (2026-12-25, owner: 'load time on phone is 70 seconds'): the reef is one fixed design, so where every coral comes to rest (src/rest.js, ~6 s on a slow phone) and how dark every
// place is (world.js bakeDarkness, ~5 s) come out the same every time. They are worked out once here (tools/answers.mjs, phone and computer apart: other shapes) and only looked up in the tank.
// Each answer carries a fingerprint of what went in: moved a rock, a coral, changed a shape = no match = worked out as before (window.ANS_LOG says so: rerun the tool). ?answers=0 = off.
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export const ANS = { on: typeof window !== 'undefined' && (window.REEF2 || Q.get('v2') === '1') && Q.get('answers') !== '0', rec: Q.has('record') ? {} : null, d: null };
export const log = (...a) => { if (typeof window !== 'undefined') (window.ANS_LOG = window.ANS_LOG || []).push(a.join(' ')); };
export function print(nums, k = 500) { let h = 2166136261; for (const v of nums) h = Math.imul(h ^ (Number.isFinite(v) ? Math.round(v * k) : 77), 16777619); return h >>> 0; }
export async function loadAnswers(phone) { if (!ANS.on || ANS.rec || ANS.d) return; const f = `models/pack/reef2_ans_${phone ? 'ph' : 'pc'}`;
  try { let r = await fetch(f + '.bin').catch(() => null); if (!r || !r.ok) r = await fetch(f + '.wasm'); if (!r.ok) throw new Error(r.status); const b = await r.arrayBuffer(), hl = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))), o = (4 + hl + 3) & ~3; ANS.d = { ...h, m: new Float32Array(b, o, h.mats), dark: new Uint8Array(b, o + h.mats * 4) }; } catch (e) { log('no answers', e.message || e); } }
