// THE SCHOOL (v250, owner's pick 2: 'a real school: ~80 small fish turning together'). Young yellowback fusiliers, Caesio teres: skin + outline from one real photo
// (tools/school_fish.py). One draw call, 80 x 312 triangles. Every fish decides for itself; no path is played back:
//  - keeps 0.5-2 body lengths from its neighbours (typical school spacing, McGill bioengineering hyperbook 2024) and turns mostly with what lies to its SIDE (Katz et al. 2011, PNAS 108:18720);
//  - about 1 in 7 knows where the school is going (informed minority, Couzin et al. 2005, Nature 433:513); the rest follow their neighbours, so a turn runs through the school as a wave;
//  - cruise 0.25-1.5 body lengths/s is routine for schooling fish (Zhang & Lauder 2024); we use 1.3, 2.6 when frightened (ESTIMATE);
//  - body wave = carangiform envelope a(x) = 0.02 - 0.083x + 0.163x2 (Videler & Hess 1984, J Exp Biol 109:209), one wave on the body; tail beat from Strouhal 0.3: f = 0.3 U / 0.2.
//  NOT measured: exact spacing and speed of THIS species. ?school=0 off, ?school=<n> count.
export async function buildSchool({ THREE, underwater, Q, phone, frame, sandY, big }) {
  const n = Q.has('school') ? +Q.get('school') : 80; if (!n) return null;
  const js = (u) => fetch(u).then((r) => (r.ok ? r.json() : Promise.reject(new Error(u))));
  const [J, H, map] = await Promise.all([js('models/school.json'), js(window.REEF2 || /[?&]v2=1/.test(location.search) ? 'models/reef_h2.json' : 'models/reef_h.json'), new THREE.TextureLoader().loadAsync('models/school.jpg')]);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const TOPL = (window.REEF2 || /[?&]v2=1/.test(location.search)) && Q.get('schooltop') !== '0' && Q.get('drama') !== '0', { U, TOPB } = await import('./water.js');
  const L = 0.135, geo = new THREE.InstancedBufferGeometry(); { const f = J.f.slice(); for (let i = 0; i < f.length; i += 3) { const k = f[i + 1]; f[i + 1] = f[i + 2]; f[i + 2] = k; } geo.setIndex(f); }   /* v251: the shader mirrors the fish (nose toward +heading), which turned every triangle round, so the light came from BELOW: black backs, white bellies */ for (const [k, a, w] of [['position', J.v, 3], ['normal', J.n, 3], ['uv', J.uv, 2], ['aPart', J.part, 1]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(a, w));
  geo.instanceCount = n; const A = new Float32Array(n * 4), D = new Float32Array(n * 4), S = new Float32Array(n * 4), mk = (a) => { const b = new THREE.InstancedBufferAttribute(a, 4); b.setUsage(THREE.DynamicDrawUsage); return b; };
  const iA = mk(A), iD = mk(D), iS = mk(S); geo.setAttribute('iA', iA); geo.setAttribute('iD', iD); geo.setAttribute('iS', iS); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
  // v251: no two alike: own shade, own share of yellow on the back (it runs further forward in some). Far off the skin's small picture melts to grey-blue, and blue water eats yellow first, so with
  //  distance the back's yellow and the flank's blue are held up by a little light of their own (the way a fusilier school flashes in clear water)
  const LOOK_ = `  { float h1 = fract(vB * 13.7), h2 = fract(vB * 29.3), d_ = length(cameraPosition - vWPos), far_ = smoothstep(1.2, 4.5, d_); vec3 c = diffuseColor.rgb; float yl = smoothstep(0.02, 0.16, min(c.r, c.g) - c.b);
    c *= mix(0.82, 1.12, vB); c = mix(c, c * vec3(1.10, 1.0, 0.55), yl * 0.7 * h1); c = mix(c, c * vec3(0.7, 0.95, 1.1), (1.0 - yl) * 0.6 * h2); vec3 g_ = vec3(dot(c, vec3(0.3333))); c = max(g_ + (c - g_) * (1.0 + 0.35 * far_), 0.0); ${Q.get('prism') === '0' || !window.REEF2 ? '' : 'c *= 1.0 + 0.30 * (1.0 - 0.6 * yl) * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + 1.6 * abs(dot(normalize(vWNrm), normalize(cameraPosition - vWPos))) + 0.6 * h2));   /* prism scales, see PRISM2 in fish.js */ '}diffuseColor.rgb = c; sc_ = c * mix(0.10, 0.42, far_) * (vPt > 1.5 ? 0.4 : 1.0); }\n`;
  const mat = underwater(new THREE.MeshStandardMaterial({ map, roughness: 0.42, metalness: 0, side: THREE.DoubleSide }), { fl: 0.35 }), ob = mat.onBeforeCompile;
  // iA = place + size, iD = heading (unit) + roll, iS = beat phase, beat size, bend, brightness
  mat.onBeforeCompile = (sh, r) => { ob(sh, r); sh.vertexShader = sh.vertexShader.replace('void main() {', `attribute vec4 iA; attribute vec4 iD; attribute vec4 iS; attribute float aPart; varying float vB; varying float vPt; varying float vUp;
void main() {
  float sx = clamp(position.x, 0.0, 1.15), am = (0.02 - 0.083 * sx + 0.163 * sx * sx) * iS.y, ph = 6.2832 * sx - iS.x, bx = max(sx - 0.3, 0.0);
  float zz = am * sin(ph) + iS.z * bx * bx, sl = am * 6.2832 * cos(ph) + (0.326 * sx - 0.083) * iS.y * sin(ph) + 2.0 * iS.z * bx;
  vec3 q_ = vec3(-(position.x - 0.45) - position.z * sl * -1.0, position.y * (0.90 + 0.20 * fract(iS.w * 7.31)), position.z + zz), m_ = normalize(vec3(-normal.x + normal.z * sl, normal.y, normal.z));
  vec3 f_ = normalize(iD.xyz), r_ = normalize(cross(f_, vec3(0.0, 1.0, 0.0))), u_ = cross(r_, f_); { vec3 r0 = r_; r_ = r0 * cos(iD.w) + u_ * sin(iD.w); u_ = u_ * cos(iD.w) - r0 * sin(iD.w); }
  vB = iS.w; vPt = aPart; vUp = position.y;`)
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n  objectNormal = f_ * m_.x + u_ * m_.y + r_ * m_.z;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed = iA.xyz + (f_ * q_.x + u_ * q_.y + r_ * q_.z) * iA.w;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vB; varying float vPt; varying float vUp; vec3 sc_;\nvoid main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += sc_;').replace('#include <color_fragment>', '#include <color_fragment>\n' + LOOK_ + '  if (vPt > 1.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.35, 0.42, 0.45), 0.6);'); };
  // TOP LIGHT (Reef Room 2, 2026-12-25, owner: 'give the school fish the same top light'): the big fish's own recipe (water.js, uDrama): belly in shade, back bright, a line of light along the back.
  if (TOPL) { const oc = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { oc(sh, r); sh.uniforms.uDrama = U.uDrama; sh.uniforms.uFill = U.uSchFill; const a = 'vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;'; if (!sh.fragmentShader.includes(a)) console.warn('school top light: shader changed');
    sh.fragmentShader = sh.fragmentShader.replace('varying float vUp;', 'varying float vUp; uniform vec4 uDrama; uniform float uFill;').replace(a, a + `
    { vec3 nw_ = inverseTransformDirection(normalize(normal), viewMatrix); float up_ = nw_.y, hy_ = clamp((vUp + 0.147) / 0.316, 0.0, 1.0), tk_ = clamp(0.75 * smoothstep(0.12, 0.88, hy_) + 0.25 * smoothstep(-0.85, 0.75, up_), 0.0, 1.0), nd_ = abs(dot(normalize(vViewPosition), normalize(normal)));
      outgoingLight *= mix(mix(max(0.3, uDrama.x), uDrama.x, smoothstep(0.04, 0.25, dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)))), uDrama.y, tk_ * tk_ * (3.0 - 2.0 * tk_)); outgoingLight += diffuseColor.rgb * uFill * (0.4 + 0.6 * nd_) * mix(vec3(1.0, 0.96, 0.86), vec3(0.55), tk_);   /* the big fish have a light from the front (uLook), the school had none: its lower half got no light at all (owner 2026-12-31: dark underbellies) */ outgoingLight += diffuseColor.rgb * uDrama.z * pow(1.0 - nd_, 2.0) * (smoothstep(0.15, 0.85, up_) + ${TOPB} * smoothstep(0.1, 0.9, -up_) * vec3(1.0, 0.95, 0.82)); }`); }; }
  mat.customProgramCacheKey = () => (TOPL ? 'school4t' : 'school2'); const mesh = new THREE.Mesh(geo, mat); mesh.name = 'school'; mesh.castShadow = false; mesh.receiveShadow = false; mesh.frustumCulled = true;
  // the reef in its own frame: x right, z toward the opening view
  const sa = Math.sin(frame.a), ca = Math.cos(frame.a), y0 = sandY(frame.x, frame.z), G = H.n, HF = H.half;
  const top = (x, z) => { const dx = x - frame.x, dz = z - frame.z, u = dx * ca - dz * sa, v = dx * sa + dz * ca, i = Math.floor((u / HF + 1) * G / 2), j = Math.floor((1 - (v / HF + 1) / 2) * G); return i < 0 || j < 0 || i >= G || j >= G ? 0 : H.w[j * G + i] / 100; };
  // each cell takes the highest of its 5 x 5 neighbours (0.28 m round): a berth, so nobody brushes a branch
  { const w = new Float32Array(G * G); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { let m = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const k = (j + b) * G + i + a; if (i + a >= 0 && i + a < G && j + b >= 0 && j + b < G && H.h[k] > m) m = H.h[k]; } w[j * G + i] = m; } H.w = w; }
  const R = Math.random, F = [], W = (u, v) => [frame.x + u * ca + v * sa, frame.z - u * sa + v * ca], goal = { x: 0, y: 0, z: 0, t: 0, ang: 0.35, dir: 1, r: 3 }, st = { turns: 0, minTop: 9, pol: 1, scare: 0, nn: 0 };
  // where to next: round the reef, now close over the shoulder, now out in the open; about every fourth leg the way back (that is the great turn)
  const next = () => { if (st.turns && R() < 0.27) goal.dir *= -1; st.turns++; goal.ang += goal.dir * (0.55 + R() * 0.45); goal.r = 1.9 + R() * 2.1; const p = W(Math.sin(goal.ang) * goal.r * 1.15, Math.cos(goal.ang) * goal.r); goal.x = p[0]; goal.z = p[1]; goal.y = y0 + Math.max(top(p[0], p[1]) + 0.45, 1.25 + R() * 0.9); goal.t = 9 + R() * 6; };
  next(); goal.t = 6; { const p = W(-0.9, 2.2); for (let i = 0; i < n; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * 0.75; F.push({ x: p[0] + Math.cos(a) * r * 1.5, y: y0 + 1.75 + (R() - 0.5) * 0.6, z: p[1] + Math.sin(a) * r, vx: ca, vy: 0, vz: -sa, s: L * (0.68 + 0.62 * Math.pow(R(), 1.4)), u: 1.3, ph: R() * 6.28, bend: 0, roll: 0, k: R() < 0.14 ? 1 : 0.06, br: R(), w: R() * 6.28, amp: 1, tp: 0 }); } }
  let fr = 0; const C = new THREE.Vector3();
  function step(dt, cam) {
    dt = Math.min(dt, 0.072); fr++; goal.t -= dt; let mx = 0, my = 0, mz = 0; for (const f of F) { mx += f.x; my += f.y; mz += f.z; } mx /= n; my /= n; mz /= n; if (goal.t < 0 || Math.hypot(goal.x - mx, goal.z - mz) < 0.7) next();
    const B = big(); st.scare = Math.max(0, st.scare - dt); let px = 0, py = 0, pz = 0, nnS = 0;
    for (let i = 0; i < n; i++) { const f = F[i], s = f.s; let ax = 0, ay = 0, az = 0, cx = 0, cy = 0, cz = 0, rx = 0, ry = 0, rz = 0, wn = 0, nn = 9;
      for (let j = 0; j < n; j++) { if (j === i) continue; const g = F[j], dx = g.x - f.x, dy = g.y - f.y, dz = g.z - f.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 0.36) continue; const d = Math.sqrt(d2) + 1e-5, q = d / s; if (q < nn) nn = q;
        const al = (dx * f.vx + dy * f.vy + dz * f.vz) / d; if (al < -0.85) continue;   // blind behind
        const side = 1.25 - Math.abs(al), w = side / (0.6 + q); ax += g.vx * w; ay += g.vy * w; az += g.vz * w; wn += w; if (q > 2.0) { cx += dx / d * w; cy += dy / d * w; cz += dz / d * w; } if (q < 1.45) { const k = (1.45 - q) / 1.45; rx -= dx / d * k; ry -= dy / d * k * 1.2; rz -= dz / d * k; } }
      nnS += nn; let gx = goal.x - f.x, gy = goal.y - f.y, gz = goal.z - f.z; const gd = Math.hypot(gx, gy, gz) + 1e-5; let bx = mx - f.x, by = my - f.y, bz = mz - f.z; const bd = Math.hypot(bx, by, bz) + 1e-5, far = Math.min(1.5, Math.max(0, bd - 0.75)) / bd;
      f.w += dt * (0.7 + (i % 7) * 0.08); wn = wn || 1; const k = f.k;
      let tx = ax / wn * 1.6 + cx / wn * 0.55 + rx * 1.5 + gx / gd * k * 1.4 + bx * far * 0.7 + Math.sin(f.w) * 0.16, ty = ay / wn * 1.0 + cy / wn * 0.4 + ry * 1.3 + gy / gd * (k * 0.8 + 0.12) + by * 0.55 + by * far * 0.8, tz = az / wn * 1.6 + cz / wn * 0.55 + rz * 1.5 + gz / gd * k * 1.4 + bz * far * 0.7 + Math.cos(f.w * 1.1) * 0.16;
      // the reef: look half a metre ahead (a quarter of the fish each frame)
      if ((i + fr) % 4 === 0) f.tp = Math.max(top(f.x, f.z), top(f.x + f.vx * 0.3, f.z + f.vz * 0.3), top(f.x + f.vx * 0.6, f.z + f.vz * 0.6));
      const over = f.y - y0 - f.tp - 0.16; if (over < 0.25) ty += (0.25 - over) * 9; const here = f.y - y0; if (here < 0.35) ty += (0.35 - here) * 5; if (here > 2.75) ty -= (here - 2.75) * 3;
      // the lens and any big fish: make room, sooner than they arrive (predator-shy)
      const ex = f.x - cam.x, ey = f.y - cam.y, ez = f.z - cam.z, ed = Math.hypot(ex, ey, ez); if (ed < 0.75) { const q = (0.75 - ed) / 0.75 * 6 / (ed + 0.02); tx += ex * q; ty += ey * q; tz += ez * q; }
      let hot = 0; for (const o of B) { const qx = f.x - o.pos.x, qy = f.y - o.pos.y, qz = f.z - o.pos.z, r = 0.34 + o.size * 1.05, d2 = qx * qx + qy * qy + qz * qz; if (d2 < r * r) { const d = Math.sqrt(d2) + 0.01, q = (r - d) / r * 3.5 / d; tx += qx * q; ty += qy * q * 0.8; tz += qz * q; hot = Math.max(hot, (r - d) / r); } }
      if (hot > 0.45) st.scare = 0.8;
      const tl = Math.hypot(tx, ty, tz) + 1e-5; tx /= tl; ty = Math.max(-0.42, Math.min(0.42, ty / tl)); tz /= tl;
      // turn: at most ~2.6 rad/s, 5 when frightened (ESTIMATE; small fish C-turns are far faster), always round, never on the spot
      const a0 = Math.atan2(f.vx, f.vz); let da = Math.atan2(tx, tz) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); const mr = 2.6 + 2.4 * Math.max(hot, st.scare), tr = Math.max(-mr, Math.min(mr, da * 3.2)); f.yr = (f.yr || 0) + (tr - (f.yr || 0)) * Math.min(1, dt * 8); const a1 = a0 + f.yr * dt, p0 = Math.asin(Math.max(-1, Math.min(1, f.vy))), p1 = p0 + Math.max(-1.2, Math.min(1.2, (Math.asin(ty) - p0) * 2.5)) * dt, c = Math.cos(p1);
      f.vx = Math.sin(a1) * c; f.vz = Math.cos(a1) * c; f.vy = Math.sin(p1);
      // speed: those behind hurry, those in front ease off; the tail follows the speed (Strouhal 0.3)
      const back = (bx * f.vx + by * f.vy + bz * f.vz), want = 1.3 + Math.max(-0.45, Math.min(0.7, back * 0.6)) + 1.4 * Math.max(hot, st.scare) + Math.abs(f.yr) * 0.12; f.u += (want - f.u) * Math.min(1, dt * 2.2); const v = f.u * s; f.x += f.vx * v * dt; f.y += f.vy * v * dt; f.z += f.vz * v * dt;
      const lo = y0 + top(f.x, f.z) + 0.06; if (f.y < lo) f.y += Math.min(lo - f.y, dt * 0.6); const ov = f.y - lo + 0.06; if (ov < st.minTop) st.minTop = ov;
      f.gt = (f.gt ?? f.br * 1.5) - dt; if (f.gt < 0) { f.gl = f.gl ? 0 : 1; f.gt = f.gl ? 0.2 + Math.random() * 0.5 : 0.7 + Math.random() * 1.6; f.tm = 0.86 + Math.random() * 0.28; } const gl = f.gl && hot < 0.1 && st.scare <= 0; /* burst and glide, each fish in its own time (2026-12-28: all beat alike) */ f.ph += dt * 6.2832 * (0.45 + 1.5 * f.u) * (f.tm || 1) * (gl ? 0.45 : 1); f.amp += ((0.45 + 0.42 * f.u + Math.abs(f.yr) * 0.12) * (gl ? 0.25 : 1.08) - f.amp) * Math.min(1, dt * (gl ? 5 : 6)); f.bend += (-f.yr * 0.085 - f.bend) * Math.min(1, dt * 7); f.roll += (-f.yr * 0.17 + Math.sin(f.w * 0.7) * 0.05 - f.roll) * Math.min(1, dt * 4);
      px += f.vx; py += f.vy; pz += f.vz; const q = i * 4; A[q] = f.x; A[q + 1] = f.y; A[q + 2] = f.z; A[q + 3] = s; D[q] = f.vx; D[q + 1] = f.vy; D[q + 2] = f.vz; D[q + 3] = f.roll; S[q] = f.ph % 6.2832; S[q + 1] = Math.min(1.25, f.amp); S[q + 2] = f.bend; S[q + 3] = f.br; }
    st.pol = Math.hypot(px, py, pz) / n; st.nn = nnS / n; iA.needsUpdate = iD.needsUpdate = iS.needsUpdate = true; C.set(mx, my, mz); geo.boundingSphere.center.copy(C); let rr = 0; for (const f of F) rr = Math.max(rr, Math.hypot(f.x - mx, f.y - my, f.z - mz)); geo.boundingSphere.radius = rr + 0.2; }
  return { mesh, step, fish: F, st, goal, centre: C, top, y0 };
}
