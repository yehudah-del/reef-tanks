// THE NAME OF THE FISH UNDER THE MOUSE (2026-12-31, owner: 'name of fish should display upon mouse hover'). Mouse only: a finger has no hover. Both tanks; each gives its own pick(x, y) -> { key, name, latin } or null.
// Looks ten times a second at most and only after the mouse moved or while a name shows (the fish swims on under a still mouse).
export function hoverName(canvas, pick) {
  const el = document.createElement('div'); el.id = 'fishname'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<b></b><i></i>';
  el.style.cssText = 'position:fixed;left:0;top:0;z-index:6;pointer-events:none;padding:5px 11px;border-radius:9px;background:rgba(4,16,40,.62);color:#fff;font:600 14px/1.25 system-ui,sans-serif;white-space:nowrap;opacity:0;transition:opacity .15s;text-shadow:0 1px 2px rgba(0,0,0,.5)';
  const [b, i] = el.children; i.style.cssText = 'display:block;font-weight:400;font-size:12px;opacity:.8'; document.body.append(el);
  let x = 0, y = 0, inside = false, down = false, cur = null, miss = 0, asked = false;
  const place = () => { const w = el.offsetWidth, h = el.offsetHeight; el.style.transform = `translate(${Math.round(Math.max(4, Math.min(innerWidth - w - 4, x + 16)))}px,${Math.round(y + 20 + h > innerHeight ? y - h - 12 : y + 20)}px)`; };
  const hide = () => { if (cur) { cur = null; el.style.opacity = 0; canvas.style.cursor = ''; } };
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; inside = true; asked = true; if (cur) place(); });
  canvas.addEventListener('pointerleave', () => { inside = false; hide(); });
  addEventListener('pointerdown', () => { down = true; hide(); }, true); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { down = false; }, true);
  setInterval(() => { if (!inside || down || document.hidden || !(asked || cur)) return; asked = false; const f = pick(x, y); if (!f) { if (cur && ++miss > 2) hide(); return; } miss = 0; if (cur !== f.key) { const was = cur; cur = f.key; b.textContent = f.name; i.textContent = f.latin || ''; i.style.display = f.latin ? 'block' : 'none'; if (!was) canvas.style.cursor = 'pointer'; } place(); el.style.opacity = 1; }, 100);
  return { el, get now() { return cur ? b.textContent : null; } };
}
