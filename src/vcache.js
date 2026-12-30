// CORNERS WORKED OUT ONCE, NOT TWICE (2026-12-23, owner: 'framerate on computer took a hit ... zero loss of quality'). The graphics chip remembers the last ~20 corners it worked out;
// a list whose neighbouring triangles sit far apart makes it work each corner out again. The same triangles in a better order (Tipsify: Sander, Nehab, Barczak 2007) = the same picture, less work.
export function missRate(ix, a, n, V, K = 20) { const t = new Int32Array(V).fill(-1e9); let m = 0; for (let i = a; i < a + n; i++) if (m - t[ix[i]] >= K) { t[ix[i]] = m; m++; } return m / (n / 3); }   // corners worked out per triangle: 0.5 = ideal, 3 = worst
export function tipsify(ix, a, n, V, K = 20) {   // reorders ix[a .. a + n) in place; winding kept
  const live = new Int32Array(V), off = new Int32Array(V + 1); for (let i = a; i < a + n; i++) live[ix[i]]++; for (let v = 0; v < V; v++) off[v + 1] = off[v] + live[v];
  const fill = off.slice(0, V), adj = new Int32Array(n), T = n / 3; for (let t = 0; t < T; t++) for (let k = 0; k < 3; k++) adj[fill[ix[a + t * 3 + k]]++] = t;
  const stamp = new Int32Array(V), done = new Uint8Array(T), dead = new Int32Array(n), out = new ix.constructor(n); let dn = 0, o = 0, s = K + 1, cur = 0, f = 0; while (f < V && !live[f]) f++;
  while (f >= 0 && f < V) { const c0 = dn; for (let j = off[f]; j < off[f + 1]; j++) { const t = adj[j]; if (done[t]) continue; done[t] = 1; for (let k = 0; k < 3; k++) { const v = ix[a + t * 3 + k]; out[o++] = v; dead[dn++] = v; live[v]--; if (s - stamp[v] > K) stamp[v] = s++; } }
    let best = -1, bp = -1; for (let j = c0; j < dn; j++) { const v = dead[j]; if (live[v] > 0) { const p = s - stamp[v] + 2 * live[v] <= K ? s - stamp[v] : 0; if (p > bp) { bp = p; best = v; } } }
    if (best < 0) { while (dn > 0) { const v = dead[--dn]; if (live[v] > 0) { best = v; break; } } if (best < 0) { while (cur < V && !live[cur]) cur++; best = cur < V ? cur : -1; } } f = best; }
  ix.set(out, a); }
// Everything solid that stands still, one piece at a time after the loading screen (a piece takes 1-10 ms). Not the fish: their see-through fins lie over each other, so there the order IS the picture.
export async function orderCorners({ THREE, scene, L, keep }) {
  const seen = new Set(), todo = []; scene.traverse((o) => { const g = o.geometry; if (!o.isMesh || !g || !g.index || seen.has(g) || g.attributes.aSwim || (g.groups && g.groups.length) || [].concat(o.material).some((m) => m.transparent)) return; seen.add(g); if (g.index.count >= 3000) todo.push([o, g]); });
  todo.sort((a, b) => b[1].index.count * (b[0].isInstancedMesh ? b[0].count : 1) - a[1].index.count * (a[0].isInstancedMesh ? a[0].count : 1)); const old = []; L.vstat = { n: 0, ms: 0, max: 0 };
  for (const [o, g] of todo) { await new Promise((r) => setTimeout(r, keep ? 0 : 60)); const t = performance.now(), I = g.index, V = g.attributes.position.count, lv = g.userData.lv, runs = lv ? (o._lv !== undefined ? [lv[o._lv]] : lv) : [[0, g.drawRange.count === Infinity ? I.count : g.drawRange.count]]; let hit = false; const was = keep && I.array.slice();
    for (const [a, n] of runs) { if (n < 900 || n % 3 || missRate(I.array, a, n, V) < 0.9) continue; tipsify(I.array, a, n, V); I.addUpdateRange(a, n); hit = true; }
    if (hit) { I.needsUpdate = true; L.vstat.n++; if (keep) old.push([I, was, I.array.slice()]); } const d = performance.now() - t; L.vstat.ms += d; L.vstat.max = Math.max(L.vstat.max, d); }
  if (keep) L.vcache = (on) => { for (const [I, a, b] of old) { const w = on ? b : a; if (I.array[0] !== w[0] || I.array[I.array.length >> 1] !== w[w.length >> 1] || I._on !== on) { I.array.set(w); I._on = on; I.clearUpdateRanges(); I.needsUpdate = true; } } }; return true;
}
