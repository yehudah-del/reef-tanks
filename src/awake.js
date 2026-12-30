// KEEP THE SCREEN ON (owner 2026-11-24: "Need the option on phone to keep the screen on just like we have in water worlds"): the same code as
// Water Worlds (water-worlds/shell.js, lines 61-146, its notes kept below), copied unchanged except the export. Phones only (coarse pointer):
// a screen wake lock asked on every tap until granted and again whenever iOS drops it, plus on iPhone / iPad a 1 px looping silent video
// (the NoSleep method iOS honours where the wake lock does not hold); a "tap once" note if there is no lock 4 s after load.
// Phones: keep the screen on while the app is open (owner, 2026-10-25: the dive is something to watch). Names are ww-prefixed: the hosted
// build shares one scope with both worlds.
// iOS (WebKit WakeLock::request, 2026-11-06, owner: "iPhone screen still goes off", Home Screen icon): a request is granted only with
// transient activation (a real tap) or once this page has been granted one; otherwise "Permission was denied". On a touch screen the events
// that give activation are touchend / pointerup / click (NOT pointerdown, which the old code used: every request on the iPhone was denied),
// and every page load starts over (opening from the icon goes straight into the last world with no tap). So: ask on those events, ask again
// at once when iOS lets the lock go (allowed without a tap once granted), and with no lock a few seconds after load, say "tap once".
// (Home Screen apps before iOS 18.4 could not hold a wake lock at all, WebKit bug 254545.)
// After the first tap of each load it says once whether the screen will stay on, with iOS's own reason when not (owner, 2026-11-06: "did not
// work" on the test site; nothing here can be seen from a PC, so the phone reports it). An open Home Screen app keeps running the old page
// until it is swiped away: no note at all after a tap = old code.
// Owner, 2026-11-06 (Safari, test link): the note said "Screen will stay on" and the screen still went dark. So every time iOS drops the lock
// the phone now says when (time since the page opened) and whether it got it back; refused = the tap hint again (one tap takes it back).
// No drop note before the screen goes dark = iOS let the screen sleep with the lock held.
let wwWakeLock = null, wwLockAsking = false, wwLockTold = false, wwDrop = null;
// IN A FRAME (the phone link, inside claude.ai): in 2026-11 the frame refused a wake lock ("permission denied"), so it was not asked there at all.
// 2026-12-22 (owner: "iPhone stay on trick doesn't work. Dont know if it ever did"): the frame's allow list now HAS screen-wake-lock (read off
// the live page), so it is asked on every tap here too, and asked again every 15 s while it is not held; the video below is the second belt.
const WW_FRAMED = (() => { try { return window.top !== window.self; } catch (e) { return true; } })();
const wwIOSVer = (navigator.userAgent.match(/OS (\d+)_(\d+)/) || []).slice(1).join('.');
const wwT0 = performance.now(), wwAt = () => { const s = Math.round((performance.now() - wwT0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const wwWhy = (err) => `${err?.name || ''} ${err?.message || err}${wwIOSVer ? ' (iOS ' + wwIOSVer + ')' : ''}`;
async function wwKeepScreenOn(fromTap = false) {
  if (document.visibilityState !== 'visible') return;
  if (!navigator.wakeLock) {
    if (fromTap && !wwLockTold && !wwStillOn()) { wwLockTold = true; wwNote(`Can't keep the screen on: this ${wwIOSVer ? 'iOS ' + wwIOSVer : 'browser'} has no screen lock (iOS 18.4 or newer needed)`, 6000); }
    return;
  }
  if ((wwWakeLock && !wwWakeLock.released) || wwLockAsking) return;
  wwLockAsking = true;
  const drop = wwDrop; wwDrop = null;
  try {
    const lock = wwWakeLock = await navigator.wakeLock.request('screen');
    wwTapHint(false);
    if (drop && !fromTap) console.info(`Screen lock dropped at ${drop.at}${drop.hidden ? ' (app was hidden)' : ''}, taken back`);   // (owner 2026-11-06: works; silent now)
    else if (fromTap && !wwLockTold) { wwLockTold = true; wwNote('Screen will stay on', 2500); }
    lock.addEventListener('release', () => {
      console.info('Wake lock released');
      if (lock !== wwWakeLock) return;
      wwDrop = { at: wwAt(), hidden: document.visibilityState !== 'visible' };
      setTimeout(wwKeepScreenOn, 300);   // (hidden: the return to the page asks, visibilitychange below)
    });
  } catch (err) {
    console.warn('Wake lock failed:', err);
    if (fromTap && !wwLockTold) setTimeout(() => { if (wwLockTold) return; wwLockTold = true; wwTapHint(false); if (wwStillOn()) wwNote('Screen will stay on', 2500); else wwNote(`Can't keep the screen on: ${wwWhy(err)}`, 9000); }, 1500);   // refused: say so only if the video is not holding it either
  }
  wwLockAsking = false;
}
let wwHint = null;
function wwTapHint(show) {
  if (!show) { if (wwHint && (wwHint.textContent === WW_TAP_HINT || wwHint.textContent === WW_TAP60)) { wwHint.remove(); wwHint = null; } return; }   // (only the hint: a result note stays its time)
  if (wwHint || (wwWakeLock && !wwWakeLock.released)) return;
  wwNote(WW_TAP_HINT, 8000);
}
const WW_TAP_HINT = 'Tap the screen once to keep it from going dark';
const WW_TAP60 = 'Tap the tank once: smooth 60 fps, screen stays on';   // (Endless Reef, 2026-12-01: in a frame Safari runs untapped pages at 30 fps)
let wwTapped = false;
// a short note low in the middle of the screen (one at a time)
function wwNote(text, ms) {
  if (wwHint) wwHint.remove();
  const el = wwHint = Object.assign(document.createElement('div'), { textContent: text, id: 'wwnote' });
  wwHint.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom, 0px) + 84px);transform:translateX(-50%);z-index:90;pointer-events:none;'
    + 'padding:8px 14px;border-radius:18px;background:rgba(0,10,20,0.6);color:#e8f4ff;font:500 14px/1.3 system-ui,-apple-system,sans-serif;'
    + 'max-width:calc(100vw - 32px);text-align:center;transition:opacity 0.6s;opacity:0';
  document.body.appendChild(el);
  setTimeout(() => { el.style.opacity = '1'; }, 50);   // (after the first style pass, so it fades in)
  setTimeout(() => { el.remove(); if (wwHint === el) wwHint = null; }, ms);
}
// iPhone / iPad: the Wake Lock alone did not hold (owner's iPhone, 2026-10-25: dark after ~1 min; it fails or does nothing in a Home Screen
// web app before iOS 18.4, and can fail silently). What iOS does honour is a playing video, so a 16 px, 4 s, silent black H.264 clip (1.5 KB,
// ffmpeg color=black, inlined) loops out of sight, the NoSleep.js method. iOS starts video reliably only from a tap: it starts on the first
// one and resumes on every return to the page (iOS pauses it when hidden).
const WW_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let wwStill = null, wwStillT = -1;
const wwStillOn = () => !!wwStill && !wwStill.paused && !wwStill.muted && wwStill.currentTime > 0;
function wwStillPlay(fromTap) {
  if (!(WW_IOS || WW_FRAMED) || document.visibilityState !== 'visible') return;
  if (!wwStill) {
    if (!fromTap) return;   // with sound on, iOS starts it only from a tap
    // WHY IT NEVER WORKED (2026-12-22, read in WebKit's HTMLMediaElement.cpp: shouldDisableSleep -> mediaType -> computeCanProduceAudio): a video
    // keeps the screen on only if it has a picture AND can make sound; MUTED (or volume 0) = "no sound", and loop = never. Ours was muted. So: a
    // 60 s black clip with a SILENT sound track, NOT muted, no loop, sent back before its end. audioSession 'ambient' = it mixes with whatever
    // music is playing instead of stopping it.
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* older iOS */ }
    wwStill = Object.assign(document.createElement('video'), { muted: false, volume: 1, loop: false, playsInline: true, src: 'data:video/mp4;base64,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AAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAABMAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAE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' });
    wwStill.addEventListener('timeupdate', () => { if (wwStill.currentTime > 55) wwStill.currentTime = 0.5; });
    wwStill.addEventListener('ended', () => { wwStill.currentTime = 0; wwStill.play().catch(() => {}); });
    wwStill.setAttribute('playsinline', ''); wwStill.disableRemotePlayback = true;
    wwStill.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0.01;pointer-events:none;z-index:1';
    document.body.appendChild(wwStill);
  }
  if (wwStill.paused) wwStill.play().catch((e) => console.info('still video', e && e.name));
}
if (matchMedia('(pointer: coarse)').matches) {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { wwKeepScreenOn(); wwStillPlay(); } });
  // (capture: a world's panel stopping an event must not keep it from here; cheap once both hold: they return at once)
  for (const ev of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(ev, () => { wwTapped = true; wwTapHint(false); wwStillPlay(true); wwKeepScreenOn(true); }, { capture: true, passive: true });
  wwKeepScreenOn();
  setInterval(() => { if (wwTapped) { wwKeepScreenOn(); wwStillPlay(); } }, 15000);   // iOS may drop either without a word: take it back
  window.AWAKE = () => ({ framed: WW_FRAMED, lock: !!wwWakeLock && !wwWakeLock.released, video: wwStillOn(), t: wwStill && wwStill.currentTime });
  if (WW_FRAMED) addEventListener('reef-ready', () => { if (!wwTapped) wwNote(WW_TAP60, 1e9); }, { once: true });   // framed (the phone link): when the tank shows, until the first tap (the 4 s note fell inside the 30-40 s phone load)
  else if (navigator.wakeLock) setTimeout(() => { if (!wwTapped) wwTapHint(true); }, 4000);
}
