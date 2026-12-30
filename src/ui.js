// CLEAN CONTROLS (Reef Room 2, 2026-12-27, owner: 'Let's do clean controls'): one small glass pill: Relax, Explore, Follow, a sound icon, a settings icon. Everything else sits behind the settings icon.
// Same ids as the old bar, so main.js and sound.js drive it unchanged. Pressed again while following, Follow goes on to another kind (its label then says 'Next fish'). Off: ?oldbar=1.
const svg = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CSS = `
#bar.clean{top:max(14px,env(safe-area-inset-top));left:max(14px,env(safe-area-inset-left));gap:8px;align-items:center;flex-wrap:nowrap}
#bar.clean .pill{display:flex;align-items:center;padding:4px;border-radius:999px;background:rgba(6,16,48,.62);box-shadow:inset 0 0 0 1px rgba(190,215,255,.16),0 4px 18px rgba(0,6,30,.28);backdrop-filter:blur(14px)}
#bar.clean button{height:36px;min-width:36px;padding:0 15px;border:0;background:none;border-radius:999px;font-size:14px;font-weight:500;color:#e6efff;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;transition:background .18s,color .18s;-webkit-tap-highlight-color:transparent}
#bar.clean button.ic{padding:0;width:36px}
#bar.clean button.on{background:rgba(235,244,255,.94);color:#0a2050}
#bar.clean #snd.on,#bar.clean #setb.on{background:rgba(190,215,255,.2);color:#fff}
#bar.clean button:focus-visible,#bar.clean input:focus-visible{outline:2px solid #bfe0ff;outline-offset:2px}
@media (hover:hover){#bar.clean button:not(.on):hover{background:rgba(190,215,255,.14)}}
#bar.clean .sep{width:1px;height:20px;margin:0 4px;background:rgba(190,215,255,.22)}
#bar.clean [data-mode=follow] .n,#bar.clean [data-mode=follow].on .f{display:none}#bar.clean [data-mode=follow].on .n{display:inline}
#bar.clean #snd .w,#bar.clean #snd.on .x{display:none}#bar.clean #snd.on .w{display:inline}
#panel{position:absolute;top:calc(100% + 10px);left:0;width:min(272px,calc(100vw - 28px));box-sizing:border-box;padding:6px 16px;border-radius:18px;background:rgba(6,16,48,.8);box-shadow:inset 0 0 0 1px rgba(190,215,255,.16),0 8px 28px rgba(0,6,30,.35);backdrop-filter:blur(14px);font-size:14px}
#panel[hidden]{display:none}
#panel label{display:flex!important;align-items:center;justify-content:space-between;gap:14px;min-height:44px;font-size:14px!important;opacity:1!important}
#panel input[type=range]{width:128px;height:32px;margin:0;accent-color:#bfe0ff}
#bar.clean #fpsb{width:42px;min-width:42px;height:25px;padding:0;background:rgba(190,215,255,.24);position:relative}
#bar.clean #fpsb i{position:absolute;left:3px;top:3px;width:19px;height:19px;border-radius:50%;background:#e6efff;transition:transform .18s}
#bar.clean #fpsb.on{background:#7db8f5}#bar.clean #fpsb.on i{transform:translateX(17px);background:#fff}
body.quiet,body.quiet canvas#view{cursor:none}
@media (pointer:coarse){#bar.clean button{height:44px;min-width:44px}#bar.clean button.ic{width:44px}#bar.clean .pill{background:rgba(6,16,48,.78);padding:2px}#panel{background:rgba(6,16,48,.93)}#panel label{min-height:50px}}
@media (max-width:360px){#bar.clean button{padding:0 11px;font-size:13px}}
@media (prefers-reduced-motion:reduce){#bar.clean *{transition:none!important}}`;
export function cleanBar() {
  const st = document.createElement('style'), bar = document.getElementById('bar'); st.textContent = CSS; document.head.appendChild(st); bar.classList.add('clean');
  bar.innerHTML = `<div class="pill" role="toolbar" aria-label="Aquarium controls"><button data-mode="doc" class="on">Relax</button><button data-mode="free">Explore</button><button data-mode="follow"><span class="f">Follow</span><span class="n">Next fish</span></button><span class="sep"></span>
<button id="snd" class="ic" aria-label="Sound" title="Sound">${svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><g class="w"><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.2 6.3a8 8 0 0 1 0 11.4"/></g><g class="x"><path d="M16 9.5l5 5M21 9.5l-5 5"/></g>')}</button>
<button id="setb" class="ic" aria-label="Settings" title="Settings" aria-expanded="false" aria-controls="panel">${svg('<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.6"/><circle cx="8" cy="16" r="2.6"/>')}</button></div>
<div id="panel" role="group" aria-label="Settings" hidden><label id="spdw">Relax speed <input id="spd" type="range" min="0.1" max="1.5" step="0.05"></label><label id="rlw">Reef light <input id="rl" type="range" min="0" max="3" step="0.05"></label><label for="fpsb">Show frame rate <button id="fpsb" role="switch" aria-label="Show frame rate"><i></i></button></label></div><button id="detail" hidden style="display:none"></button>`;
  const b = document.getElementById('setb'), p = document.getElementById('panel'), show = (v) => { p.hidden = !v; b.classList.toggle('on', v); b.setAttribute('aria-expanded', String(v)); };
  b.onclick = () => { show(p.hidden); };
  addEventListener('pointerdown', (e) => { if (!p.hidden && !bar.contains(e.target)) { show(false); e.stopPropagation(); } }, true);   // a tap beside the panel only closes it: it does not reach the fish behind
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !p.hidden) { show(false); b.focus(); } else if (e.key === 'Tab') document.body.classList.remove('quiet'); });
  new MutationObserver(() => { if (document.body.classList.contains('quiet') && !p.hidden) show(false); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  const f = document.getElementById('fpsb'), say = () => f.setAttribute('aria-checked', String(f.classList.contains('on'))); new MutationObserver(say).observe(f, { attributes: true, attributeFilter: ['class'] }); say();
}
