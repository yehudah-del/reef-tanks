// Opens a page as a visitor, on a computer and on a simulated phone. Fails on any error or missing file. Pictures go to shots/.
//   npm install && npx playwright install chromium        (once)
//   npm run check                                         all three pages, computer + phone, one after another
//   npm run check -- reef2.html phone                     one page, one screen
//   npm run check -- "assets.html" pc --card big-octo     one piece of the Asset Viewer, by its id in assets.json
//   npm run check -- all pc --live https://yehudah-del.github.io/reef-tanks     the live site
import { chromium, devices } from 'playwright'; import fs from 'node:fs'; import path from 'node:path'; import { serve, ROOT } from './serve.mjs';
const A = process.argv.slice(2), opt = (n) => { const i = A.indexOf('--' + n); return i < 0 ? null : A.splice(i, 2)[1]; };
const live = opt('live'), card = opt('card'), [page = 'all', prof = 'both'] = A;
const pages = page === 'all' ? ['reef2.html', 'wreck.html', 'assets.html'] : [page], profs = prof === 'both' ? ['pc', 'phone'] : [prof], out = path.join(ROOT, 'shots'); fs.mkdirSync(out, { recursive: true });
const sv = live ? null : await serve(0), base = live ? live.replace(/\/$/, '') : `http://localhost:${sv.address().port}`; let bad = 0;
const b = await chromium.launch({ args: [...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
try { for (const pg of pages) for (const pf of profs) {
  const ctx = await b.newContext(pf === 'phone' ? { ...devices['iPhone 13 landscape'] } : { viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), E = [], miss = new Set(), viewer = pg.startsWith('assets'), name = pg.replace(/\W+/g, '_') + '_' + pf;
  p.on('pageerror', (e) => E.push(e.message)); p.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) miss.add(r.url().replace(base, '')); });
  const t = Date.now(); await p.goto(base + '/' + pg); let ok = false;
  for (let i = 0; i < 80 && !ok; i++) { await p.waitForTimeout(1500); ok = await p.evaluate((v) => v ? document.querySelectorAll('.card').length > 50 : !!((window.wreck || window.reef) && (window.wreck || window.reef).isReady()), viewer).catch(() => false); }
  const s = ((Date.now() - t) / 1000).toFixed(1);
  if (viewer && ok) { const ids = await p.evaluate(() => fetch('assets.json').then((r) => r.json()).then((j) => j.items.map((i) => i.id)));
    for (const id of card ? [card] : ['fish-emperor', ids[90]]) { const nm = await p.evaluate((d) => fetch('assets.json').then((r) => r.json()).then((j) => (j.items.find((i) => i.id === d) || {}).name), id); if (!nm) { E.push('no piece ' + id); continue; }
      if (await p.locator('#back').isVisible()) await p.locator('#back').click(); await p.locator('.card').filter({ has: p.locator('b', { hasText: new RegExp('^' + nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }) }).first().click();
      await p.waitForFunction(() => { const w = document.querySelector('#wait'); return w.hidden || getComputedStyle(w).display === 'none'; }, null, { timeout: 60000 }).catch(() => E.push(id + ' never opened')); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(out, `${name}_${id}.png`) }); }
  } else { for (let i = 0; i < 40 && !(await p.evaluate(() => !window.LATE_COUNTS && !window.LATE || !!(window.LATE && window.LATE.ready))); i++) await p.waitForTimeout(1500);   /* fish that join after opening */ await p.waitForTimeout(2500); await p.screenshot({ path: path.join(out, name + '.png') }); }
  const good = ok && !E.length && !miss.size; bad += !good; console.log(good ? 'OK    ' : 'BROKEN', pg, pf, ok ? `opened in ${s} s` : 'never opened', E.length ? 'errors: ' + E.slice(0, 5).join(' | ') : '', miss.size ? 'missing: ' + [...miss].join(', ') : ''); await ctx.close();
} } finally { await b.close(); sv && sv.close(); }
process.exitCode = bad ? 1 : 0;
