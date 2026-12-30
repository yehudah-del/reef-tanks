// LOW SHELVES OF REEF ROCK (v253, owner: 'You just sank corals into the sand'). On a reef nothing hard grows out of loose sand: it stands on low, broken ledges of old rock with sand channels
// between. One height field under all the corals that stand off the main rock: neighbours share a ledge, its rim is broken, its top is knobbly. world.js bommieTop() reads it, so corals,
// fish, the camera and the shade under each coral all know it. Skin = the living-rock picture (src/rockskin.js). ?noshelf = off
export function makeShelf(spots, sand, noise2) {   // spots: [x, z, foot radius]
  const B = spots.map(([x, z, r], i) => ({ x, z, r: r * 1.12 + 0.10 + 0.07 * noise2(i * 3.7, 1.3) })), C = 0.5, G = new Map(), RM = 1.35;
  B.forEach((b) => { for (let i = Math.floor((b.x - RM) / C); i <= Math.floor((b.x + RM) / C); i++) for (let j = Math.floor((b.z - RM) / C); j <= Math.floor((b.z + RM) / C); j++) { const k = i * 4096 + j; (G.get(k) || G.set(k, []).get(k)).push(b); } });
  const over = (x, z) => {   // metres over the sand, -1 = no rock
    const L = G.get(Math.floor(x / C) * 4096 + Math.floor(z / C)); if (!L) return -1;
    const wob = 0.20 * (noise2(x * 2.3 + 9, z * 2.3) - 0.5) + 0.20 * (noise2(x * 6.1, z * 6.1 + 4) - 0.5) + 0.08 * (noise2(x * 15, z * 15 + 7) - 0.5); let s = 9;
    for (const b of L) { const d = Math.hypot(x - b.x, z - b.z) - b.r, h = Math.max(0, 0.26 - Math.abs(s - d)) / 0.26; s = Math.min(s, d) - h * h * 0.065; }
    s += wob; if (s > 0.05) return -1; const t = Math.min(1, (0.05 - s) / 0.17), H = 0.075 + 0.10 * noise2(x * 0.9 + 3, z * 0.9 + 8);
    const step = 0.030 * Math.min(1, Math.max(0, (noise2(x * 3.4 + 20, z * 3.4) - 0.52) * 9)), pit = Math.max(0, noise2(x * 9.5, z * 9.5 + 30) - 0.66) * 0.16;
    return -0.05 + (H + 0.05) * Math.sqrt(t * (2 - t)) + t * (step - pit + 0.055 * (noise2(x * 5.2 + 2, z * 5.2) - 0.5) + 0.034 * (noise2(x * 12.5, z * 12.5 + 5) - 0.5)); };
  return { top: (x, z) => { const h = over(x, z); return h > 0 ? sand(x, z) + h : -Infinity; }, over, B, sand };
}
export function shelfMesh(THREE, S, mat, phone) {
  const st = phone ? 0.06 : 0.042, id = new Map(), pos = [], nrm = [], cav = [], idx = [], hC = new Map(); let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const b of S.B) { x0 = Math.min(x0, b.x - 1.3); x1 = Math.max(x1, b.x + 1.3); z0 = Math.min(z0, b.z - 1.3); z1 = Math.max(z1, b.z + 1.3); }
  const nx = Math.ceil((x1 - x0) / st), nz = Math.ceil((z1 - z0) / st), h = (i, j) => { const k = i * 8192 + j; let v = hC.get(k); if (v === undefined) hC.set(k, v = Math.max(-0.05, S.over(x0 + i * st, z0 + j * st))); return v; };
  const V = (i, j) => { const k = i * 8192 + j; let v = id.get(k); if (v !== undefined) return v; id.set(k, v = pos.length / 3); const x = x0 + i * st, z = z0 + j * st, y = S.sand(x, z) + h(i, j), a = h(i + 1, j) - h(i - 1, j), b = h(i, j + 1) - h(i, j - 1), l = Math.hypot(a, 2 * st, b);
    pos.push(x, y, z); nrm.push(-a / l, 2 * st / l, -b / l); const m = (h(i + 2, j) + h(i - 2, j) + h(i, j + 2) + h(i, j - 2)) / 4 - h(i, j); cav.push(Math.max(-1, Math.min(1, m / 0.022)), 0); return v; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (Math.max(h(i, j), h(i + 1, j), h(i, j + 1), h(i + 1, j + 1)) <= -0.03) continue; const a = V(i, j), b = V(i + 1, j), c = V(i, j + 1), d = V(i + 1, j + 1); if (Math.abs(h(i, j) - h(i + 1, j + 1)) < Math.abs(h(i + 1, j) - h(i, j + 1))) idx.push(a, d, b, a, c, d); else idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('aPn', new THREE.Float32BufferAttribute(nrm.slice(), 3)); g.setAttribute('aCav', new THREE.Float32BufferAttribute(cav, 2)); { const a = []; for (let i = 0; i < cav.length; i += 2) a.push(0.9, 0.5 + 0.35 * cav[i]); g.setAttribute('aSh', new THREE.Float32BufferAttribute(a, 2)); }   /* aSh: version 2 rock skin (open sky, hollow) */ g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, mat); m.name = 'shelf'; m.castShadow = false; m.receiveShadow = true; m.renderOrder = 2; return m;
}
