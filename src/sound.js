// REEF SOUND (v249, owner 2026-12-23: 'Sound is cool if you can do a good job'). All made here from the physics, no files to download: (1) the deep, slow wash of water (brown noise through moving
// low filters, two unlinked sides); (2) the crackle a live reef really has: snapping shrimp, thousands of tiny clicks at 2-9 kHz, near and far, busier after dark; (3) now and then a small train of
// bubbles: each a pure tone whose pitch is set by its size (Minnaert: f = 3.26 / radius in metres) and climbs a little as it rises. Off until the Sound button is tapped (browsers insist);
// remembered. Loops are worked out once; then only the browser's own audio thread plays them: no cost to the picture. Quiet whenever the page is hidden.
let RATE = 44100;   // set to the device's own rate in buildReef (the echo refuses any other: silent on every 48 kHz device)
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function buf(ctx, sec, fn) { const n = Math.floor(sec * RATE), b = ctx.createBuffer(2, n, RATE); for (let c = 0; c < 2; c++) fn(b.getChannelData(c), c, n); return b; }
function norm(d, rms) { let s = 0; for (const v of d) s += v * v; const k = rms / Math.sqrt(s / d.length || 1); for (let i = 0; i < d.length; i++) d[i] *= k; }
function brown(d, c, n) {   // seamless: the last 2 s cross-fade into what came before the start
  const R = rng(11 + c * 97), f = 2 * RATE, x = new Float32Array(n + f); let v = 0; for (let i = 0; i < n + f; i++) { v = v * 0.996 + (R() * 2 - 1) * 0.06; x[i] = v; }
  for (let i = 0; i < n; i++) { const k = i < f ? i / f : 1; d[i] = x[i + f] * 0 + (i < f ? x[i] * Math.sqrt(k) + x[n + i] * Math.sqrt(1 - k) : x[i]); } norm(d, 0.16);
}
function crackle(ctx) {   // one stereo loop: each click = a 0.2-0.6 ms snap + its short ring, placed left / right and near / far
  const S = 19, n = S * RATE, b = ctx.createBuffer(2, n, RATE), L = b.getChannelData(0), Rr = b.getChannelData(1), R = rng(5);
  for (let k = 0; k < S * 46; k++) { const at = Math.floor(R() * n), near = Math.pow(R(), 5), g = 0.02 + 0.3 * near, f = 2200 + 5200 * R() * (0.5 + 0.5 * near), dec = 0.0005 + 0.0011 * R(), pan = R(), gl = Math.cos(pan * 1.57), gr = Math.sin(pan * 1.57), ph = R() * 6.28, m = Math.floor(dec * 9 * RATE), late = Math.floor((pan - 0.5) * 24);
    for (let i = 0; i < m; i++) { const t = i / RATE, a = g * Math.min(1, i / 5) * Math.exp(-t / dec) * (Math.sin(6.283 * f * t + ph) * 0.7 + (R() * 2 - 1) * 0.3); L[(at + i) % n] += a * gl; Rr[(at + i + late + n) % n] += a * gr; } }
  return b;
}
export function buildReef(ctx, out) {
  RATE = ctx.sampleRate; const now = ctx.currentTime, G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }, F = (type, f, q, to) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(to); return x; };
  const loop = (b, to, rate, off) => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate || 1; s.connect(to); s.start(now, off || 0); return s; };
  const lfo = (hz, amt, param) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz; g.gain.value = amt; o.connect(g); g.connect(param); o.start(now); };
  const room = ctx.createConvolver(); room.buffer = buf(ctx, 2.2, (d, c, n) => { const R = rng(31 + c); let v = 0; for (let i = 0; i < n; i++) { const t = i / RATE; v += ((R() * 2 - 1) - v) * (0.5 * Math.exp(-t * 1.6) + 0.06); d[i] = v * Math.exp(-t * 3.1); } norm(d, 0.02); }); room.connect(G(0.8, out));
  const water = buf(ctx, 17, brown);
  { const g = G(0.5, out), f = F('lowpass', 210, 0.4, g); loop(water, f); lfo(0.043, 90, f.frequency); lfo(0.071, 0.15, g.gain); }                    // the deep body of the water
  { const g = G(1.0, out), f = F('bandpass', 620, 0.5, g); loop(water, f, 1.31, 6.3); lfo(0.029, 230, f.frequency); lfo(0.11, 0.42, g.gain); }         // the wash that comes and goes above it
  const snap = G(1.5, out), sf = F('lowpass', 7500, 0.3, snap); sf.connect(G(0.5, room)); loop(crackle(ctx), sf); lfo(0.053, 0.3, snap.gain);
  const bubbles = (at, R) => { const n = 3 + Math.floor(R() * 9), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null, bus = G(0.07 + 0.07 * R(), out), wet = G(0.5, room); if (p) { p.pan.value = (R() - 0.5) * 1.3; p.connect(bus); p.connect(wet); } const to = p || bus; let t = at;
    for (let i = 0; i < n; i++) { const r = 0.0022 + 0.005 * R() * R(), f = 3.26 / r, d = 0.03 + r * 14, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * (1.15 + 0.35 * R()), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.4 + 0.5 * R(), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + d); o.connect(g); g.connect(to); o.start(t); o.stop(t + d + 0.02); if (i === n - 1) o.onended = () => { bus.disconnect(); wet.disconnect(); }; t += 0.035 + 0.13 * R() * R() + 0.02 * i; } };
  return { snap, bubbles };
}
export function initSound(bar, night) {   // night() = 0..1
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !bar) return;
  let b = document.getElementById('snd'); if (!b) { b = document.createElement('button'); b.id = 'snd'; b.textContent = 'Sound'; b.title = 'Water, shrimp and bubbles'; const fps = document.getElementById('fpsb'); bar.insertBefore(b, fps || null); }   // Reef Room 2's bar (src/ui.js) brings its own
  let ctx = null, master = null, reef = null, on = false, want = false, timer = 0, off = 0; try { want = localStorage.getItem('reefSound') === '1'; } catch (e) {}
  const tick = () => { if (!on || !ctx || ctx.state !== 'running') return; reef.snap.gain.setTargetAtTime(1.2 + 0.8 * night(), ctx.currentTime, 3); if (ctx.currentTime > reef.next) { reef.bubbles(ctx.currentTime + 0.1, Math.random); reef.next = ctx.currentTime + 7 + 16 * Math.random(); } };
  const set = (v) => { on = v; b.classList.toggle('on', v); b.setAttribute('aria-pressed', String(v)); clearTimeout(off); try { localStorage.setItem('reefSound', v ? '1' : '0'); } catch (e) {}
    if (v) { try { if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -12; master.connect(lim); lim.connect(ctx.destination); reef = buildReef(ctx, master); reef.next = ctx.currentTime + 4; }
      ctx.resume(); master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.9); if (!timer) timer = setInterval(tick, 1000); } catch (e) { console.error('sound', e); on = false; b.classList.remove('on'); try { ctx && ctx.close(); } catch (x) {} ctx = reef = master = null; } }
    else if (ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, 0.25); off = setTimeout(() => { if (!on) ctx.suspend(); }, 1500); clearInterval(timer); timer = 0; } };
  b.onclick = () => { want = false; set(!on); };
  const first = (e) => { if (b.contains(e.target)) { want = false; return; } if (want && !on) { want = false; set(true); } else if (on && ctx && ctx.state !== 'running') ctx.resume(); };   // on last time: comes back with the first tap; and after a phone call
  for (const ev of ['touchend', 'click']) addEventListener(ev, first, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!ctx || !on) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
  window.reefSound = { get state() { return { on, want, ctx: ctx && ctx.state }; } };
}
