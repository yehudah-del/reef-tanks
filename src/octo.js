// THE DAY OCTOPUS (Octopus cyanea) for src/bigs.js: eight live arms, web, suckers, colour. Body and skin: tools/big_octo.py. Film: motion/bigthree/README.md (wild day octopus, Red Sea).
// SEEN ON FILM: swims mantle first, dark red-brown, arms swept back in one flat tapering bundle; on landing arms and web open like a parachute and it blanches white within a second; settles in ~2 s, turns mottled and bumpy; mantle hangs behind, eyes are the highest point;
// jets once a second, the mantle a third slimmer at each squeeze, arms one closed cape hanging 25 degrees under the body line; breathes every 1.75 s at rest; crawls with the eyes as the highest point, the mantle hanging behind like a sack and the web a tent down to the sand (octo_g, wild day octopus); crawls with the arms planted while the body glides over them, tips curling; lifts off mantle first. The slit of the eye stays level. ESTIMATES: speeds, how long it sits, crawls or swims, how often an arm steps, the passing dark cloud's pace.
// Each arm is a line of 20 points in the WORLD (so tips really trail, and a planted arm stays planted), handed to the shader as a small picture; the skin is hung on it there.
import * as THREE from 'three';
const V3 = THREE.Vector3, NA = 8, NN = 20, PIV = 0.13, XC = 0.0966, cl = (v, a, b) => Math.max(a, Math.min(b, v)), S = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, R = Math.random, D = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const PH = Array.from({ length: 8 }, (_, i) => (-157.5 + 45 * i) * D), tab = (A) => A.map((v) => v / 2496), at = (T, t) => { const k = cl(t, 0, 1) * (T.length - 1), i = Math.min(T.length - 2, Math.floor(k)); return T[i] + (T[i + 1] - T[i]) * (k - i); };
const BH = tab([212, 247, 266, 264, 244, 216, 190, 171, 162, 164, 178]), BW = tab([230, 270, 299, 303, 287, 262, 243, 228, 222, 222, 236]), CY = tab([-12, -39, -50, -57, -62, -66, -73, -75, -76, -76, -80]), HW = [0.0391, 0.029, 0.0255, 0.0224, 0.0187, 0.0154, 0.0122, 0.0092, 0.0065, 0.004, 0.0015];
// no two arms alike (owner: "are all the arms separate at the same length?"): upper pair shortest, lower ones longest, one bitten and growing back. ESTIMATES, by eye from the film and photos
const LA = [1.08, 1.17, 0.94, 0.86, 0.80, 1.01, 0.72, 1.13], OF = [0.10, -0.13, 0.08, 0.15, -0.12, -0.08, 0.06, -0.09];
export const OCTO = { name: 'Day octopus', latin: 'Octopus cyanea', len: 0.80, wide: 0.62, v: 0.30, need: 0.5, lo: 0.5, hi: 1.35, turn: 0.42, hero: 1, ball: 1.25, bump: 0.010, crisp: 0.30, spec: 0.25, roll: 0.9, fill: 0.30, col: [2.05, 1.92, 1.86] };
export const octoGL = { head: `uniform highp sampler2D uN; uniform float uCrown; uniform vec3 uRest; uniform vec4 uB, uC2; varying float vEr, vSt, vCover;
  vec3 turret(vec3 p) { return vec3(0.013, 0.024, 0.0) * uC2.x * exp(-pow(length(vec3(p.x - 0.176, p.y - 0.062, abs(p.z) - 0.046)) / 0.040, 4.0)); }   // at rest the eyes stand up as the highest point
  vec3 cN(int a, int j) { return texelFetch(uN, ivec2(clamp(j, 0, 19), a * 2), 0).xyz; }
  void arm(int a, float t, out vec3 C, out vec3 T, out vec3 D_, out vec3 S_) { float k = t * 19.0, i = min(floor(k), 18.0), f = k - i; int j = int(i); vec3 p1 = cN(a, j), p2 = cN(a, j + 1), p0 = j == 0 ? 2.0 * p1 - p2 : cN(a, j - 1), p3 = j == 18 ? 2.0 * p2 - p1 : cN(a, j + 2), m1 = (p2 - p0) * 0.5, m2 = (p3 - p1) * 0.5; float f2 = f * f, f3 = f2 * f;
    C = (2.0 * f3 - 3.0 * f2 + 1.0) * p1 + (f3 - 2.0 * f2 + f) * m1 + (3.0 * f2 - 2.0 * f3) * p2 + (f3 - f2) * m2; T = normalize((6.0 * f2 - 6.0 * f) * (p1 - p2) + (3.0 * f2 - 4.0 * f + 1.0) * m1 + (3.0 * f2 - 2.0 * f) * m2 + vec3(1e-6, 0.0, 0.0));
    vec3 d = mix(texelFetch(uN, ivec2(j, a * 2 + 1), 0).xyz, texelFetch(uN, ivec2(j + 1, a * 2 + 1), 0).xyz, f); D_ = normalize(d - T * dot(d, T)); S_ = cross(T, D_); }
  float fullness(int a, float t) {
    float u = t*19.0;
    int j = min(18,int(u));
    return mix(texelFetch(uN,ivec2(j,a*2),0).w,texelFetch(uN,ivec2(j+1,a*2),0).w,u-float(j));
  }
  vec3 oz(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x * c - p.y * s, p.y * c + p.x * s, p.z); }`,
  body: `int pt_ = int(aK.x * 8.0 + 0.5); vEr = 0.0; vSt = 0.0; vCover = 0.0; float gb = clamp(-uB.x / 1.5, 0.0, 1.0);
  if (pt_ <= 1) {
    // Roll the flat end cap inside the crown. Carry the skin bumps with it.
    float neck = uCrown * (1.0 - smoothstep(0.093, 0.148, P_.x));
    P_.yz *= 1.0 - 0.09 * neck;
    // The soft mantle spreads as it settles. Preserve the eye turrets.
    float apron = uCrown * smoothstep(0.16,0.27,P_.x);
    // Spread the mantle over the support instead of raising a
    // round sac on a narrow neck. Keep the cross section nearly
    // constant as it flattens at rest and fills out in open water.
    float settle=uCrown*gb*smoothstep(.222,.324,P_.x);
    P_.z *= (1.0 + .20*apron)*(1.+.19*settle);
    P_.y *= (1.0 + .095*apron)/(1.+.19*settle);
    P_.x += 0.018 * neck;
    P_.z += uCrown * uB.w * 0.075 * smoothstep(0.235,0.43,P_.x);
    if (pt_ == 1) { P_ += N_ * aK.y * 0.03 * uC2.x; vEr = aK.z; } vSt = smoothstep(0.026, 0.010, abs(P_.z + 0.006 * sin(P_.x * 70.0) + 0.004 * sin(P_.x * 173.0))) * smoothstep(0.0, 0.03, P_.y) * smoothstep(0.17, 0.21, P_.x); P_ += turret(P_); P_.y -= gb * 0.034 * exp(-pow((P_.x - 0.232) / 0.034, 2.0)) * smoothstep(0.0, 0.05, P_.y); float w = smoothstep(mix(0.205, 0.188, gb), mix(0.33, 0.285, gb), P_.x), m = smoothstep(0.215, 0.30, P_.x); vec3 c = vec3(mix(0.225, 0.208, gb), -0.012, 0.0); P_.yz *= 1.0 + (uB.y + 0.07 * gb) * m; P_.x -= gb * 0.15 * max(0.0, P_.x - 0.25); P_.x -= min(0.0, uB.y) * 0.55 * max(0.0, P_.x - 0.225); float a = uB.x * w + uC2.y * max(0.0, P_.x - 0.30) * 2.0; P_ = c + oz(P_ - c, a); N_ = oz(N_, a); }
  else if (pt_ == 2) { vec3 c = vec3(0.1763, 0.0701, 0.0), tu = turret(vec3(c.xy, 0.046)); P_ = c + tu + oz(P_ - c, uB.z); N_ = oz(N_, uB.z); }
  else if (pt_ == 3) { vec3 c = vec3(0.219, -0.040, 0.0); float a = uB.w * aK.y; P_ = c + oz(P_ - c, a); P_.z *= 1.0 + uC2.z * aK.y; N_ = oz(N_, a); }
  else { int a = int(aK.z * 8.0 + 0.5); vec3 C, T, Q, X; float t = aK.y;
    // Let the membrane meet the first free bend. The slender arms
    // beyond it must slide independently on tight turns.
    if (pt_ >= 5) {
      // Let the web open over the first free bend during braking.
      // Gather it again before the independent grips move apart.
      float fan = clamp((uW2-.065)/.11,0.,1.);
      t *= mix(1.0,.74+.15*fan,uCrown);
      vX = 0.1 - 0.6*t;
    }
    arm(a, t, C, T, Q, X); float rs = mix(uC2.w + 0.04 - 0.30 * smoothstep(1.22, 1.31, uC2.w), uC2.w, smoothstep(0.02, 0.24, t));
    // Give web and arms the same broad shoulder, down to the first bend.
    rs *= 1.0 + uCrown * (0.17 + 0.29*(1.0-smoothstep(0.04,0.29,t)));
    if (pt_ == 4) {
      float u = t*19.0;
      int j = min(18,int(u));
      vCover = mix(texelFetch(uN,ivec2(j,a*2+1),0).w,texelFetch(uN,ivec2(j+1,a*2+1),0).w,u-float(j));
      rs *= fullness(a,t);
      // Shade the sucker cups under the arm and the crease along
      // the inside of each shoulder. The top stays in open light.
      float underside=1.0-smoothstep(-.013,.002,P_.y);
      float crease=smoothstep(.45,.94,abs(N_.z))*(1.0-smoothstep(.18,.43,t));
      // Soft tissue across the arm bases shields the underside.
      // As the arm turns, the pale rims still read as individual cups.
      vCover=1.0-(1.0-vCover)*(1.0-uCrown*(.46*underside+.17*crease));
      vEr = smoothstep(-0.010, 0.002, P_.y) - 1.0; P_ = C + T * P_.x * rs + Q * P_.y * rs + X * P_.z * rs; N_ = normalize(T * N_.x + Q * N_.y + X * N_.z); }
    else { vec3 C2, T2, Q2, X2; arm(a == 7 ? 0 : a + 1, t, C2, T2, Q2, X2); // Let the web hang in the gap. Its free edge follows the arm
      // farther down where the two arms bunch against each other.
      float slack = uCrown*(1.0-smoothstep(0.05,0.23,length(C-C2)));
      float drape = 4.0*P_.x*(1.0-P_.x)*smoothstep(0.06,0.25,t);
      float reach = min(0.56,t+drape*(0.006*uCrown+0.028*slack));
      if (reach>t) {
        arm(a,reach,C,T,Q,X);
        arm(a == 7 ? 0 : a+1,reach,C2,T2,Q2,X2);
      }
      float u = P_.x, h = mix(0.039, 0.0235, smoothstep(0.0, 0.3, t)) * rs;
      // The two edges are embedded in their own changing arm widths.
      vec3 A = C + (Q*.40 - X*.74)*h*mix(1.,fullness(a,reach),uCrown);
      vec3 B = C2 + (Q2*.40 + X2*.74)*h*mix(1.,fullness(a == 7 ? 0 : a+1,reach),uCrown);
      vec3 W = B - A, n = normalize(mix(Q, Q2, u) + 1e-4); float l = length(W) + 1e-5, H = l * (uW2 - 0.14*slack) * smoothstep(0.0, 0.12, t) * (0.6 + 0.4 * P_.z); W /= l; n = normalize(n - W * dot(n, W)); P_ = A + W * l * u + n * (H * 4.0 * u * (1.0 - u) + (pt_ == 5 ? 0.0012 : -0.0012) - 0.010 * (1.0 - smoothstep(0.0, 0.075, t)) - (pt_ == 6 ? 0.014 * (1.0 - smoothstep(0.02, 0.16, t)) : 0.0)); n = normalize(n - W * (H * 4.0 * (1.0 - 2.0 * u) / l)); N_ = pt_ == 5 ? n : -n; if (pt_ == 6) vEr = -1.0; } }
  if(pt_<=3) {
    // The eyes, funnel and papillae must follow the same mantle.
    float rise=smoothstep(.206,.36,position.x);
    P_+=uRest*(.57+.43*rise);
    N_.x-=dot(N_,uRest)*.43*6.0*rise*(1.0-rise)/.154;
    N_=normalize(N_);
  }` };
octoGL.head = octoGL.head.replace('uniform vec4 uB, uC2;', 'uniform vec4 uB, uC2; uniform float uW2;');
// colour: x blanched white, y dark red of swimming, z sandy mottle, w clock of the dark cloud that runs down it while it hunts
export const octoFR = ['uniform vec4 uCo; uniform float uCl, uSt; varying float vEr, vSt, vCover;', `{ float e = 1.0 - smoothstep(0.29, 0.34, vG); vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.30, 0.55, 0.15)); vec3 pale = vec3(0.72, 0.73, 0.70) * (0.52 + 2.3 * l) + (c - l) * 0.20, dark = vec3(l) * vec3(0.95, 0.42, 0.36) + c * vec3(0.42, 0.24, 0.22), sand = vec3(l * 1.55) * vec3(1.0, 0.80, 0.58) + c * 0.30 + vec3(0.035, 0.026, 0.016);
    float am = smoothstep(0.0, -0.26, vX) * uCo.z, dot_ = smoothstep(0.42, 0.62, l); c = mix(c, sand, (uCo.z - 0.85 * am) * e); c = mix(c, dark, min(0.9, uCo.y + 0.95 * am) * e * (1.0 - (0.8 - 0.6 * uCo.y) * dot_)); c = mix(c, vec3(0.72, 0.68, 0.60) * (0.30 + 2.6 * l), uSt * vSt * e * smoothstep(0.03, 0.16, l + 0.03 * sin(vX * 61.0))); c = mix(c, pale, uCo.x * e); float b = vX * 7.0 + uCo.w; c *= 1.0 - uCl * e * smoothstep(0.45, 0.95, sin(b)); c = mix(c, c * 1.35 + 0.03, 0.5 * smoothstep(0.35, 1.0, vEr)); { float g_ = dot(c, vec3(0.30, 0.55, 0.15)); c = mix(c, vec3(g_) * vec3(1.12, 0.98, 0.86), 0.42 * e); }   // skin browns: photographs of the animal are maroon to olive, never orange
 c *= 1.0 + 0.80 * min(vEr, 0.0) * smoothstep(0.26, 0.65, uCo.y); diffuseColor.rgb = c*(1.0-vCover); }`]   // the suckers lie in the bundle's own shade while it swims;
export function octoU() { const t = new THREE.DataTexture(new Float32Array(NN * NA * 2 * 4), NN, NA * 2, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return { uRest:{value:new V3()}, uCrown: {value:0}, uN: { value: t }, uB: { value: new THREE.Vector4() }, uC2: { value: new THREE.Vector4(0, 0, 0, 1) }, uW2: { value: -0.1 }, uCo: { value: new THREE.Vector4() }, uCl: { value: 0 }, uSt: { value: 0 } }; }
// ---- what it does. h = { ground, solid (metres to rock or coral), others }
const crawlRate=.72;
export function octoMove(f, dt, ps, h, cam) { const K = f.K, L = K.len, p = f.pos; if (!f.md) { f.md = 'swim'; f.mt = 5 + R() * 9; f.g = 0; f.pa = 0; f.ph = 0; f.cl = new Float32Array(4); f.bo = 0; } const G = (x, z) => h.ground(x, z), sitH = 0.171 * L; f.mt -= dt; f.own = f.md !== 'swim'; let pt = ps * 0.8 + 0.05, rl = -f.yr * 0.6, gw = 0, pw = 0, bend = 0, k = 0; f.pk = 1.2;
  const okAt = (x, z, m) => { for (let i = 0; i < 17; i++) { const q = i ? (i < 9 ? m : m * 0.5) : 0, a = i * 0.785, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, y = G(X, Z); if (Math.abs(y - G(x, z)) > 0.16 || h.solid(T.set(X, y + 0.14, Z)) < 0.11 || (i < 9 && (h.solid(T.set(X, y + 0.42, Z)) < 0.30 || h.solid(T.set(X, y + 0.06, Z)) < 0.10))) return false; } return !h.low().some((o) => Math.hypot(o.x - x, o.z - z) < m + 0.15 + (o.r || 0)); };   // open, fairly level sand all round
  if (f.capture && !f.capture.flightMode && f.fr > .9) {
    f.capture = null;
    f.md = 'lift';
    f.mt = 1.5;
  }
  if (f.capture) {
    if (!f.was) { f.was = true; f.st = f.w-3; f.look = .45; }
    f.capture.advance(f,f.capture.arms && !f.capture.flightMode ? dt*crawlRate : dt,h);
    if (!f.capture.flightMode) f.md = 'crawl';
    pt = f.pitch;
    rl = 0;
    k = f.g;
    bend = f.bo;
  }
  else if (f.md === 'swim') { // jet: a squeeze, then a glide
    f.jt = (f.jt || 0) + dt * (1.0 + 0.5 * f.fr); if (f.jt > 1) f.jt -= 1; const sq = f.jt < 0.35 ? Math.sin(f.jt / 0.35 * Math.PI) : 0; f.sq = sq; f.V += (K.v * (0.72 + 1.1 * sq) * (1 + 0.9 * f.fr) - f.V) * Math.min(1, dt * 2.2); f.sv = f.V; f.speed = f.V;
    if (f.mt < 0) { f.mt = 2; for (let i = 0; i < 24; i++) { const a = f.yaw + (R() - 0.5) * 2.4, r = 0.7 + R() * 2.2, x = p.x + Math.cos(a) * r, z = p.z - Math.sin(a) * r; if (h.ring(x, z) && okAt(x, z, 0.60) && Math.hypot(x - cam.x, z - cam.z) > 1.0 && h.line(p, T2.set(x, G(x, z) + 0.45, z), 0.36) && !h.others().some((o) => Math.hypot(o.x - x, o.z - z) < 1.2)) { f.md = 'land'; f.lx = x; f.lz = z; f.own = true; f.mt = 14; break; } } } }
  if (f.md === 'land') { const y0 = G(p.x, p.z) + sitH, dx = f.lx - p.x, dz = f.lz - p.z, d = Math.hypot(dx, dz), hi = p.y - y0; pw = S(0.85, 0.30, d); const vh = Math.min(K.v, d * 0.75 + 0.03), dn = d > 0.35 ? cl((hi - 0.42) * 0.8, -0.12, 0.25) : 0.10 + 0.20 * S(0, 0.5, hi) ; const ya = Math.atan2(-dz, dx); if (d > 0.3) { const q = cl(wrap(ya - f.yaw) * 1.4, -0.8, 0.8); f.yr += (q - f.yr) * Math.min(1, dt * 2.5); } else f.yr *= Math.exp(-dt * 3); const go = Math.max(0.15, Math.cos(wrap(ya - f.yaw))); if (d > 0.01) { p.x += dx / d * vh * go * dt; p.z += dz / d * vh * go * dt; } p.y -= dn * dt; f.V = f.sv = f.speed = vh * go; k = S(0.16, 0.0, hi) * S(0.5, 0.2, d); pt = mix(ps * 0.3, 44 * D, pw); bend = -62 * D * pw; f.pk = 2.6; f.sq = 0; if (hi < 0.012) { p.y = y0; f.md = 'sit'; f.mt = 7 + R() * 7; f.n = 2 + Math.floor(R() * 2); } else if (f.mt < 0) { f.md = 'swim'; f.mt = 10; } }
  else if (!f.capture && (f.md === 'sit' || f.md === 'crawl')) { if (f.wo > 0) f.wo -= dt; const wt = f.wo > 0 ? 4.2 - f.wo : 9; f.wh = S(0.5, 1.1, wt) * S(4.2, 3.0, wt); const wo_ = 0.045 * S(0, 0.45, wt) * S(1.0, 0.55, wt) - 0.055 * f.wh; const go = f.md === 'crawl', F = f.yaw + Math.PI, cr = 0.3 * Math.sin(f.w * 0.21), fx = Math.cos(F + cr), fz = -Math.sin(F + cr); const thrust = f.arm ? f.arm.a.reduce((v,a) => v + (a.force || 0), 0) : 0;
    let want = go ? .123 * (1 - Math.exp(-.82*thrust)) : 0;
    if (go) { const a = okAt(p.x + fx * 0.22, p.z + fz * 0.22, 0.31) && h.ring(p.x + fx * 0.6, p.z + fz * 0.6); if (!a) { want *= 0.1; f.tn = f.tn || (R() < 0.5 ? -1 : 1); } else f.tn = 0; } f.yr += ((go ? (f.tn ? f.tn * 0.35 : 0.16 * Math.sin(f.w * 0.31)) : 0.05 * Math.sin(f.w * 0.4)) - f.yr) * Math.min(1, dt * 1.2); f.cv = (f.cv || 0) + (want - (f.cv || 0)) * Math.min(1, dt * 1.5); p.x += fx * f.cv * dt; p.z += fz * f.cv * dt; f.V = f.sv = 0; f.speed = f.cv;
    // Follow the sand under the heavy end as well as under the eyes.
    const rear = G(p.x - fx*.205*L, p.z - fz*.205*L), base = G(p.x,p.z);
    const support = base + cl(rear-base,-.023*L,.038*L);
    p.y += (support + L*(.161 + .018*(f.cv || 0)/.14) + .24*wo_*L - p.y) * Math.min(1, dt*5);
    k = 1; pt = (31 + 3*(f.cv || 0)/.14)*D;
    bend = (-66 - 6*(f.cv || 0)/.14)*D; rl = .22*f.yr; f.pk = 1.8; f.sq = 0; if (f.mt < 0 || f.fr > 0.9) { if (f.fr > 0.9 || --f.n <= 0) { f.md = 'lift'; f.mt = 1.5; } else { f.md = go ? 'sit' : 'crawl'; if (go && R() < 0.6) f.wo = 4.2;   /* throws its web over a spot and feels under it: the day octopus' way of hunting (Forsythe & Hanlon 1997) */
 f.mt = 7 + R() * 8; } } }
  else if (!f.capture && f.md === 'lift') { const u = 1 - f.mt / 1.5; f.V += (0.34 - f.V) * Math.min(1, dt * 2.5); let fw = 1; for (const a of [0.35, 0.7]) fw = Math.min(fw, S(0.22, 0.45, h.solid(T.set(p.x + Math.cos(f.yaw) * a, p.y + 0.25, p.z - Math.sin(f.yaw) * a)))); f.fw = (f.fw === undefined || u < 0.05 ? fw : f.fw + (fw - f.fw) * Math.min(1, dt * 6)); p.x += Math.cos(f.yaw) * f.V * 0.75 * f.fw * dt; p.z -= Math.sin(f.yaw) * f.V * 0.75 * f.fw * dt; p.y += f.V * 0.95 * dt; /* straight up where the way back is not open */ f.vy = f.V * 0.6; f.sv = f.speed = f.V; pt = mix(50, 24, u) * D; bend = mix(-52, -26, u) * D; /* the mantle levels first, the arms still hang */ f.pk = 3.4; f.sq = Math.sin(Math.min(1, u * 1.6) * Math.PI); k = S(0.75, 0.05, u); pw = 0.25 * S(1, 0.2, u); f.yr *= Math.exp(-dt * 2); if (h.solid(T.set(p.x + Math.cos(f.yaw) * 0.4, p.y, p.z - Math.sin(f.yaw) * 0.4)) < Math.min(0.35, (p.y - G(p.x, p.z)) * 0.6)) f.V *= 0.9; if (f.mt < 0) { if (f.fw < 0.6 && p.y - G(p.x, p.z) < K.hi) f.mt = 0.15; else { f.md = 'swim'; f.mt = 13 + R() * 14; f.goal = null; f.jt = 0.5; } } }
  f.g += (k - f.g) * Math.min(1, dt * 5); f.pa += (pw - f.pa) * Math.min(1, dt * 3); f.bo += (bend - f.bo) * Math.min(1, dt * f.pk);
  const U = f.U, on = f.md === 'sit' || f.md === 'crawl', br = on ? 0.04 * Math.sin(f.w * 3.6) : f.md === 'land' ? -0.03 : f.capture?.arms ? -.035-.17*(f.sq||0) : -0.08 - 0.30 * (f.sq || 0); f.br_ = (f.br_ || 0) + ((f.sq || 0) - (f.br_ || 0)) * Math.min(1, dt * 5); f.br = (f.br || 0) + (br - (f.br || 0)) * Math.min(1, dt * 13); U.uB.value.set(f.bo, f.br, -f.pitch, 0.10 * Math.sin(f.w * 1.8) - 0.25 * f.g); f.up = (f.up || 0) + ((on ? 1 : f.pa * 0.4) - (f.up || 0)) * Math.min(1, dt * 1.3); U.uC2.value.set(f.up, -0.32 * f.g, 0.16 * Math.sin(f.w * 3.6 + 1), 1); U.uW2.value = mix(mix(-0.10 - 0.05 * (f.sq || 0), 0.22, f.pa), 0.11 + 0.16 * (on ? f.wh || 0 : 0), f.g);
  // colour: white on landing and when frightened; dark red under way; sandy and mottled once it has settled; while it crawls a dark cloud runs down its body
  // Resting camouflage stays with the skin throughout a crawl.
  if (f.capture?.arms) {
    const b=f.capture.flight, packed=b?.packed||0, fan=b?.fan||0;
    // Pigment clears gradually. Keep the texture through the pale phase.
    U.uCo.value.set(.08*fan,.25+.41*packed,.24-.17*packed,0);
    U.uW2.value=.065+.11*fan-.14*packed;
    U.uC2.value.y+=.055*Math.sin(2.8*f.w+.6)*f.g;
    // Soft mantle follows a turn after the eye line has moved.
    const turn=cl(wrap((f.lastLook??f.yaw)-f.yaw)/Math.max(.001,dt),-1,1);
    f.lastLook=f.yaw;
    f.sway=mix(f.sway||0,turn*.23+(f.balance||0)*.09,1-Math.exp(-dt*4));
    U.uB.value.w+=f.sway;
    U.uCl.value=U.uSt.value=0;
    f.was=true; f.lift=0;
    return [pt,rl];
  }
  if (on !== f.was) { f.was = on; f.st = f.w; f.look = R(); } const white = Math.max(f.fr > 0.2 ? 0.8 : 0, f.md === 'land' ? 0.85 * S(0.15, 0.6, f.pa) : 0, on && f.w - f.st < 1.6 ? 0.85 : 0, on ? 0.24 * (f.wh || 0) : 0), C = U.uCo.value, e = Math.min(1, dt * 2.2), e2 = Math.min(1, dt * 0.9); C.x += (white - C.x) * (white > C.x ? Math.min(1, dt * 5) : on ? e2 : Math.min(1, dt * 2.5)); C.y += ((on ? (f.look > 0.6 ? 0.66 : 0) : f.md === 'land' ? 0.3 : 0.82) - C.y) * Math.min(1, dt * 1.7); C.z += ((on ? (f.look > 0.6 ? 0.12 : f.look > 0.3 ? 0.95 : 0.62) : 0) - C.z) * e2; U.uSt.value += ((on && f.look > 0.6 ? 0.85 : 0) - U.uSt.value) * e2; C.w = f.w * 2.6; U.uCl.value += ((f.md === 'crawl' && Math.sin(f.w * 0.55 + f.look * 6) > -0.2 ? 0.42 : 0) - U.uCl.value) * e; f.lift = 0; return [pt, rl]; }
const t_ = (j) => j / (NN - 1), T = new V3(), T2 = new V3(), q = new THREE.Quaternion(), qi = new THREE.Quaternion(), A = new V3(), rd = new V3(), v0 = new V3(), dd = new V3(), xh = new V3(), zh = new V3(), bk = new V3();
// The Red Sea film (Baron, Octopus.ogv, 29–32 s) gives the side profile;
// Levy, Flash & Hochner 2015, movies S1/S2, show the contacts from below.
// Estimated centre lines at touch-down, one sample per three nodes. Each
// triple is forward, outboard, fraction of root height left above the sand.
// The outer arms double back beside the mantle. The inner pair push aft.
const paths = [
  [0,0,1, .094,.026,.87, .184,.054,.62, .258,.069,.29, .315,.078,.06, .37,.095,0, .428,.099,0, .49,.075,0],
  [0,0,1, .10,.056,.72, .192,.12,.32, .226,.184,.028, .152,.234,0, .064,.241,0, -.035,.23,0, -.125,.205,0],
  [0,0,1, .054,.067,.61, .082,.135,.22, .03,.183,0, -.056,.19,0, -.154,.18,0, -.255,.159,0, -.35,.148,0],
  [0,0,1, .014,.052,.46, -.043,.101,.055, -.108,.122,0, -.201,.115,0, -.289,.096,0, -.375,.08,0, -.454,.08,0]
];
function profile(curve, j, axis) {
  const k = j - j%3 + axis, t = (j%3)/3, b = curve[k], c = curve[k+3];
  const a = k < 3 ? 2*b-c : curve[k-3], d = k+6 < curve.length ? curve[k+6] : 2*c-b;
  return b + .5*t*(c-a + t*(2*a-5*b+4*c-d + t*(3*(b-c)+d-a)));
}

// A grip stores a whole strip of suckers in world coordinates, including
// the tip's curl. The head can turn independently while the strip holds.
function place(a, i, p, L, advance) {
  a.px = p.x + xh.x*advance;
  a.pz = p.z + xh.z*advance;
  a.fx = xh.x; a.fz = xh.z;
  a.fan = (R()-.5)*.23;
  a.curl = (R() < .55 ? -1 : 1) * (1.1 + R()*2.9);
  a.span = (.96 + .08*R()) * LA[i] * (i === 3 || i === 4 ? 1.18 : 1);
  a.stroke = ((i===3 || i===4 ? .098 : .158) + R()*.055)*L*a.span;
}
function grip(a, i, p, L, dt, go, role, state, speed) {
  if (!a.on) {
    a.on = true; a.u = 1;
    place(a, i, p, L, -(.016+R()*.089)*L);
    a.next = 2 + R()*10;
  }
  const dx = p.x-a.px, dz = p.z-a.pz;
  const load = Math.hypot(dx,dz)/a.stroke;
  a.next -= dt;
  const neighbor = state.a[i ^ 1], ready = neighbor.u > .64 && state.delay <= 0;
  if (a.u === 1 && ((state.free > 0 && ready) || load > 1.32) && (load > 1 || (!go && a.next < 0 && role < 2))) {
    a.old = { px:a.px, pz:a.pz, fx:a.fx, fz:a.fz, fan:a.fan, curl:a.curl, span:a.span };
    a.u = 0;
    a.d = (role < 2 ? 1.04 : .78) + R()*.47;
    a.next = 5 + R()*12;
    place(a, i, p, L, Math.min(.12*L, speed*a.d*.84));
    state.free--; state.delay = .19;
  }
  a.u = Math.min(1, a.u + dt/a.d);
  // An anchored rear arm builds thrust as its proximal part lengthens.
  a.force = role >= 2 && a.u === 1 ? S(.01,.24,load)*S(1.15,.62,load) : 0;
}
function strip(target, a, j, x, z, side, L) {
  const fan = a.fan*S(2,12,j), ca = Math.cos(fan), sa = Math.sin(fan);
  let along = x*ca - z*sa, out = z*ca + x*sa;
  // Turn the fine end around a continuous arc, rather than a hinge.
  if (j > 13) {
    const t = (j-13)/6, angle = a.curl*t;
    const len = .151*t, d = len*(Math.sin(angle)/angle-1), e = len*(1-Math.cos(angle))/angle;
    const sign = x > .21 ? 1 : -1;
    along += sign*d; out += e;
  }
  along *= L*a.span; out *= L*side*(.65+.35*a.span);
  target.set(a.px + a.fx*along + a.fz*out, 0, a.pz + a.fz*along - a.fx*out);
}
const axis=new V3(), spin=new V3(), prevBack=new V3();
const nowPoint = new V3(), lastPoint = new V3();

function softenBends(c,min,max,passes,gain) {
  for(let pass=0;pass<passes;pass++) for(let i=0;i<NA;i++) {
    // Alternate direction so the filter has no bias along the limb.
    for(let j=min;j<=max;j++) {
      const n=3*(i*NN+(pass%2 ? max+min-j:j));
      for(let d=n;d<n+3;d++) c[d]+=gain*(c[d-3]+c[d+3]-2*c[d]);
    }
  }
}

// A turn travels outward along the arm. Lay out the landing fan in
// moving water first. Only the last part of the descent is over a fixed
// patch of sand. Steering directly to distant world points telescopes
// the trailing arms through the crown as the animal passes over them.
const floorRotation=new THREE.Euler(0,0,0,'YZX');
const release=[.21,.11,.29,.04,.17,.34,.07,.24];
const opening=[.03,.27,.11,.42,.25,.35,.18,0];
// Free arms retain a material direction and angular velocity at every
// span. The muscle asks for a bend. Water resists the transverse part of
// the motion and the preceding span pulls on the next one. Reconstruct
// along the curve so a bend cannot shorten an arm to the chord between
// its endpoints. The last unsupported spans are the last to leave.
function tow(f,b,c,dt,h,rs) {
  const L=f.K.len, t=b.time;
  const state=b.fibre??=new Float32Array(c.length);
  const velocity=b.angular??=new Float32Array(c.length);
  const previous=b.lastCentre??=f.pos.clone();
  const speed=1/Math.max(.001,dt);
  const vx=(f.pos.x-previous.x)*speed, vy=(f.pos.y-previous.y)*speed, vz=(f.pos.z-previous.z)*speed;
  previous.copy(f.pos);
  const steps=Math.max(1,Math.ceil(dt*90)), d=dt/steps;
  for(let i=0;i<NA;i++) {
    const root=3*NN*i;
    let x=c[root],y=c[root+1],z=c[root+2];
    for(let j=1;j<NN;j++) {
      const n=root+3*j, u=j/19;
      const dx=c[n]-x, dy=c[n+1]-y, dz=c[n+2]-z;
      x=c[n]; y=c[n+1]; z=c[n+2];
      const length=Math.max(.00001,Math.hypot(dx,dy,dz));
      const afloat=S(.13+u*.53,.92+u*.49,t)*S(6.01-.13*u,4.76,t);
      const flow=afloat*S(2,15,j);
      const drag=flow*(.22+.33*u);
      const ax=dx/length-drag*vx,ay=dy/length-drag*vy,az=dz/length-drag*vz;
      let X=state[n],Y=state[n+1],Z=state[n+2];
      if(!afloat || X*X+Y*Y+Z*Z<.5) {
        X=dx/length;Y=dy/length;Z=dz/length;
        velocity[n]=velocity[n+1]=velocity[n+2]=0;
      } else {
        const rate=24-14*u, keep=Math.exp(-1.85*rate*d);
        for(let k=0;k<steps;k++) {
          const dot=ax*X+ay*Y+az*Z, pull=d*rate*rate;
          velocity[n]=velocity[n]*keep+pull*(ax-dot*X);
          velocity[n+1]=velocity[n+1]*keep+pull*(ay-dot*Y);
          velocity[n+2]=velocity[n+2]*keep+pull*(az-dot*Z);
          X+=d*velocity[n]; Y+=d*velocity[n+1]; Z+=d*velocity[n+2];
          const r=1/Math.sqrt(X*X+Y*Y+Z*Z);
          X*=r;Y*=r;Z*=r;
        }
      }
      state[n]=X;state[n+1]=Y;state[n+2]=Z;
      if(!afloat || j<3) continue;
      const natural=L*(.57+.22*(LA[i]-1))/19;
      const len=mix(length,cl(length,.88*natural,1.12*natural),afloat);
      const w=afloat*S(2,6,j);
      c[n]=mix(x,c[n-3]+X*len,w);
      c[n+2]=mix(z,c[n-1]+Z*len,w);
      const floor=h.ground(c[n],c[n+2])+at(HW,u)*rs*L*.96;
      c[n+1]=Math.max(floor,mix(y,c[n-2]+Y*len,w));
    }
  }
}

function stream(f,b,s,h,dt,rs) {
  const L=f.K.len, c=s.c, time=b.time;
  const seated=S(0,.45,time)*S(7.49,6.4,time);
  const altitude=Math.max(0,f.pos.y-b.end.y);
  const grips=b.grips??=new Uint8Array(NA*NN);

  const drift=b.arriving ? S(6.05,5.12,time) : 0;
  const dx=(f.pos.x-b.end.x)*drift, dz=(f.pos.z-b.end.z)*drift;
  for(let i=0;i<NA;i++) {
    const cp=Math.cos(PH[i]), sp=Math.sin(PH[i]);
    const bank=b.end.bank*sp;
    const reach=L*(.166+.08*(1-cp)*.5+.044*sp+.07*OF[i]+.035*bank);
    const ready=5.81+opening[i]-.17*bank;
    const phase=i*2.46+b.start.yaw;
    const delay=release[i]*.73;
    // Bend the slender end back along a circular arc. Keep its
    // contour length as it tucks under the thicker paired arms.
    const fold=(1.86+.67*Math.sin(phase)-.64*b.wave[16])*b.packed;
    const bendAt=12+(i%3);
    const reachPerRing=(.54+.21*(LA[i]-1))/19;
    let back=0, curl=0;
    for(let j=0;j<NN;j++) {
      const t=t_(j), n=(i*NN+j)*3, free=S(1,6,j);
      const lag=t*(.49+delay);
      const leave=S(.04+lag+.65*delay,1.14+lag+delay,time);
      const spread=S(ready-1.84-.24*(1-t),ready-.22*(1-t),time);
      const w=mix(seated,leave*(1-spread),free);
      // Baron, 49-53 s. The arms close into a low oval in cross
      // section. Each retains a little hook and lags behind a squeeze.
      const run=t*(.54+.21*(LA[i]-1));
      const trail=S(.14,1,t);
      const flare=S(1.92+delay,.32+lag*.48,time);
      const r=mix(.069,(.00355-.00052*b.packed)*armWidth[j]*rs+.012*t,S(.16,.51,t));
      const radius=r+run*(.55+.22*sp)*flare;
      const pulse=b.wave[j];
      const tip=S(.59,1,t);
      if(j>bendAt) {
        const angle=fold*(j-bendAt-.5)/(19-bendAt);
        back+=reachPerRing*(1-Math.cos(angle));
        curl+=reachPerRing*Math.sin(angle);
      }
      const drop=trail*(.063-.029*pulse);
      const side=trail*b.drag;
      A.set(XC+.027-PIV-run*(1-.27*flare*flare)+back,
        CY[0]+.003+cp*radius*(1-.31*b.packed)-drop-curl*(.62+.28*cp),
        sp*(radius*(1+.34*b.packed)+.024*tip*b.packed-.33*curl)+side+tip*.016*Math.sin(phase));
      const root=1-S(.6,5.4,j), r0=.024+.014*j;
      A.x=mix(A.x,.17-PIV-.031*j,root);
      A.y=mix(A.y,CY[0]+.003+cp*r0,root);
      A.z=mix(A.z,sp*r0,root);
      A.multiplyScalar(L).applyQuaternion(q).add(f.pos);
      // Carry the planned patch with the crown, then brake as the
      // tips approach the sand. A downward arc spends the slack as
      // a swept-back arm turns forward underneath the mantle.
      const gx=c[n]+dx, gz=c[n+2]+dz;
      const span=S(1,19,j), gap=altitude-reach*span;
      const lift=gap>0 ? gap*S(0,.052,gap) : 0;
      const bow=4*spread*(1-spread)*S(0,13,j);
      const turn=Math.hypot(gx-A.x,gz-A.z);
      const arc=bow*turn*(.32+.015*sp);
      const floorY=c[n+1];
      c[n]=mix(gx,A.x,w);
      c[n+2]=mix(gz,A.z,w);
      const floor=h.ground(c[n],c[n+2])+at(HW,t)*rs*L*.96;
      c[n+1]=Math.max(floor,mix(floorY,A.y,w)+spread*free*lift-arc);
      grips[i*NN+j]=spread===1 && j>=7 && gap<.035 ? 1:0;
    }
  }
  tow(f,b,c,dt,h,rs);
  // Keep a free arm under tension while changing direction. Limit
  // overall stretch along its curve, leaving the crown embedded and
  // the end free to move. Fade before the first contact.
  const tension=S(.67,1.18,time)*S(6.12,5.34,time);
  for(let i=0;i<NA;i++) {
    const start=i*NN*3;
    let length=0;
    for(let n=start+3;n<start+NN*3;n+=3)
      length+=Math.hypot(c[n]-c[n-3],c[n+1]-c[n-2],c[n+2]-c[n-1]);
    const rest=L*(.66+.19*(LA[i]-1));
    const scale=tension*(cl(length,rest*.94,rest*1.07)/Math.max(length,.01)-1);
    if(!scale) continue;
    for(let j=2;j<NN;j++) {
      const n=start+j*3;
      for(let d=0;d<3;d++) c[n+d]+=scale*S(1,6,j)*(c[n+d]-c[start+d]);
      c[n+1]=Math.max(c[n+1],h.ground(c[n],c[n+2])+at(HW,t_(j))*rs*L*.96);
    }
  }
  softenBends(c,1,6,3,.25*S(.1,.56,time)*S(7.4,6.4,time));

  if(time>.04 && time<7.56) {
    const loose=b.loose??={c,arms:Array.from({length:NA},()=>({state:'free'})),planted:(a,j)=>grips[a*NN+j],water:true};
    // In full glide the arm skin has no ground bulge. Keep the
    // conservative margin again wherever an arm can bear weight.
    loose.packed=b.packed;
    loose.blend=S(.05,.68,time)*S(6,5.15,time);
    contacts(loose,L*rs,dt,loose,h);
  }
}
// after the body has moved: place the mesh (the head is the point that is steered) and let the arms follow
export function octoArms(f, dt, h) { const L = f.K.len, p = f.pos, m = f.m, g = f.g, pa = f.pa; q.setFromEuler(m.rotation); m.position.copy(p).sub(A.set(PIV * L, 0, 0).applyQuaternion(q)); qi.copy(q).invert(); let s = f.arm; if (!s || p.distanceTo(f.lp) > 0.5) { if (s && s.mask) { f.sm.material.alphaMap = s.soft; s.mask.dispose(); } s = f.arm = { height: new Float32Array(NA*NN), offset: new Float32Array(NN), c: new Float32Array(NA * NN * 3), q: new Float32Array(NA * NN * 3), d: new Float32Array(NA * NN * 3), vx: 0, vy: 0, vz: 0, a: Array.from({ length: NA }, (_, i) => ({ u: 1, d: 1, on: false })), fresh: true }; f.lp = new V3().copy(p); } { const e = Math.min(1, dt * 4), i = 1 / Math.max(dt, 1e-3); s.vx += (cl((p.x - f.lp.x) * i, -1, 1) - s.vx) * e; s.vy += (cl((p.y - f.lp.y) * i, -1, 1) - s.vy) * e; s.vz += (cl((p.z - f.lp.z) * i, -1, 1) - s.vz) * e; } f.lp.copy(p);
  xh.set(-Math.cos(f.yaw), 0, Math.sin(f.yaw)); zh.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)); const L0 = mix(mix(0.52, 0.58, pa), 0.56, g), rs = Math.sqrt(0.6 / L0) * mix(mix(1.12, 1.08, pa), 1.42, g), op = 1 - (f.br_ || 0), sl = 0.55 + 0.45 * Math.sin(f.w * 1.1), side = cl((f.yr || 0) * 0.5, -0.25, 0.25) , D_ = f.U.uN.value.image.data; f.U.uC2.value.w = rs; s.delay = Math.max(0,(s.delay || 0)-dt); s.free = 3; for (const a of s.a) if (a.u < 1) s.free--;
  const crown = !!f.capture?.arms, flight=f.capture?.flight;
  // Plan contacts with resting widths. Otherwise expanding skin keeps
  // pushing the landing targets sideways after the suckers touch.
  const groundScale=flight?.arriving ? Math.sqrt(.6/.56)*1.42 : rs;
  // Once clear of the departure site there is no remaining patch
  // to solve. On approach the new patch only needs solving once it
  // exists, and the same cached positions must survive touchdown.
  const clear=flight && !flight.arriving && flight.time>2.21;
  const skipFloor=crown && (clear || flight?.patch);
  if(flight) q.setFromEuler(floorRotation.set(0,flight.yaw,flight.pitch));
  // Ease out the wider crown as the animal leaves the floor.
  f.U.uCrown.value = crown ? 1 : Math.max(0,f.U.uCrown.value-3*dt);
  if(!skipFloor) for (let i = 0; i < NA; i++) { const a = s.a[i], Ls = L0 * LA[i], ln = Ls * L / (NN - 1), cp = Math.cos(PH[i]), sp = Math.sin(PH[i]), dr_ = OF[i] + 0.06 * Math.sin(f.w * 0.37 + i * 1.9), o = i * NN * 3, c = s.c; v0.set(XC + 0.018 - PIV, CY[0] + 0.003 + cp * (BH[0] * 0.95 - 0.030), sp * (BW[0] * 0.92 - 0.031)).multiplyScalar(L).applyQuaternion(q).add(p); rd.set(0, cp, sp).applyQuaternion(q); bk.set(-1, 0, 0).applyQuaternion(q);
    if (f.capture) {
      if(flight) v0.sub(p).add(flight.ground);
      if (crown) {
        // The crown starts inside the head, tangent to its axis. Each
        // arm keeps its own sector until the web opens onto the floor.
        v0.addScaledVector(bk,-.009*L).addScaledVector(rd,.008*L);
      }
      // Blend only the proximal part into the model's web. Below that,
      // use the measured floor points, with estimated lift and clearance.
      for (let j=0; j<NN; j++) {
        const n = o+3*j, track = f.capture.sample(i,j);
        const blend = crown ? S(.7,6.5,j) : S(0,5,j);
        // Ventral arms wrap back below the siphon. The dorsal pair
        // sweep forward, opening a broad hood instead of a stalk.
        const run = crown ? L*j*(.012+.024*cp) : 0;
        const flare = crown ? L*j*.019 : 0;
        const x = mix(v0.x+run*bk.x+flare*rd.x,track.x,blend), z = mix(v0.z+run*bk.z+flare*rd.z,track.z,blend);
        const floor = h.ground(x,z) + at(HW,t_(j))*groundScale*L*(crown ? .96 : .86);
        c[n] = x;
        const height = v0.y + run*bk.y + flare*rd.y;
        c[n+1] = mix(crown ? Math.max(floor,height) : height,
          floor+track.lift,S(0,crown ? 5.8 : 7,j));
        c[n+2] = z;
      }
      continue;
    }
    const role = Math.min(Math.abs(i-3),Math.abs(i-4)), path = paths[role], sd = sp < 0 ? -1 : 1;
    if (g < .05) { a.on = false; a.force = 0; }
    else grip(a,i,p,L,dt,f.md === 'crawl',role,s,f.cv || 0);
    let px_ = 0, pr = 0;
    for (let j = 0; j < NN; j++) { const t = j / (NN - 1), n = o + j * 3, hw = at(HW, t) * rs; let x = 0, y = 0, z = 0;
      if (g < 0.999) { // swimming bundle and parachute, both in the body's own frame
        const an = PH[i] + dr_ * S(0.1, 0.7, t), cq = Math.cos(an), sq_ = Math.sin(an), rg = at(BH, 0) * 0.95 - 0.030, k0 = S(0, 0.3, t), rc = hw * 2.02 + op * sl * (0.008 * t + 0.030 * t * t * t) + 0.007 * t * t * (1 + Math.sin(f.w * 0.6 + i * 2.4)), ry = mix(rg, rc * 0.92, k0), rz = mix(at(BW, 0) * 0.92 - 0.031, rc * 1.12, k0), wv = t * t * 0.030, bx = XC + 0.018 - t * Ls * 0.97, by = at(CY, t * 0.5) + cq * ry - 0.17 * LA[i] * Math.pow(t, 1.35) * (0.8 + 0.2 * Math.sin(f.w * 0.7)) + wv * 0.5 * Math.sin(f.w * 2.1 - 4 * t + i * 1.9), bz = sq_ * rz + side * t * t * 0.5 + wv * 0.5 * Math.sin(f.w * 1.7 - 4 * t + i * 2.6); const al = (26 + 110 * OF[i] * S(0, 0.4, t) + 52 * S(0, 0.55, t) + (16 + 60 * Math.sin(f.w * 0.9 + i * 2.3)) * S(0.45, 1, t) + 9 * t * Math.sin(f.w * 1.8 + i * 1.3)) * D; if (j) { px_ += Math.cos(al) * Ls / 19; pr += Math.sin(al) * Ls / 19; } const qx = XC + 0.018 - px_, qr = 0.055 + pr; A.set(mix(bx, qx, pa) - PIV, mix(by, CY[0] + cq * qr, pa), mix(bz, sq_ * qr, pa)).multiplyScalar(L).applyQuaternion(q).add(p); x = A.x; y = A.y; z = A.z; }
      if (a.on) {
        const along = profile(path,j,0), out = profile(path,j,1);
        strip(nowPoint,a,j,along,out,sd,L);
        // Near arm in side view at 30.0, .25, .50, .75 and 31.0 s:
        // support, gather, low sweep, spread, support. Release runs outwards.
        const phase = cl((a.u - .28*t)/.72,0,1);
        const sweep = S(0,1,phase), gather = Math.sin(Math.PI*phase)**2;
        if (a.u < 1) {
          strip(lastPoint,a.old,j,along,out,sd,L);
          nowPoint.lerp(lastPoint,1-sweep);
        }
        const loose = 1-S(3,role === 0 ? 12 : 10,j), tuck = (.07 + .09*t)*gather;
        const restX = p.x + L*(xh.x*along*LA[i]+zh.x*sd*out);
        const restZ = p.z + L*(xh.z*along*LA[i]+zh.z*sd*out);
        const root = 1-S(0,7,j);
        const gx = mix(mix(nowPoint.x,restX,loose),p.x,tuck) + (v0.x-p.x)*root;
        const gz = mix(mix(nowPoint.z,restZ,loose),p.z,tuck) + (v0.z-p.z)*root;
        const floor = h.ground(gx,gz) + hw*L*.88;
        const gy = mix(floor,v0.y,cl(profile(path,j,2),0,1)) +
          L*gather*S(0,6,j)*(role===0 ? .068 : .028)*(1-.45*t);
        const w = S(.08,.99,g*(1.43-.43*t));
        x = mix(x,gx,w); y = mix(y,gy,w); z = mix(z,gz,w);
      }
      s.q[n] = x; s.q[n + 1] = y; s.q[n + 2] = z; }
    // it bends towards that shape, the tips later than the root, and the water drags them as it swims. Only the way each piece points is eased, so an arm keeps its length and can never fold
    // On the sand only the first five directions affect the result.
    // Refresh the rest as soon as the ground blend starts to fall.
    const drag = 0.9 * (1 - g); c[o] = v0.x; c[o + 1] = v0.y; c[o + 2] = v0.z; let ox = 0, oy = 0, oz = 0; for (let j = 1; j < (g > .9999 ? 6 : NN); j++) { const n = o + j * 3, t = j / (NN - 1); let x = s.q[n] - s.q[n - 3], y = s.q[n + 1] - s.q[n - 2], z = s.q[n + 2] - s.q[n - 1], l = 1 / (Math.hypot(x, y, z) + 1e-7); x = x * l - s.vx * drag * t; y = y * l - s.vy * drag * t; z = z * l - s.vz * drag * t; if (t > 0.70 && g < 0.98) { const u = (t - 0.70) / 0.30, hk = (1 - g) * (2.6 + 2.2 * Math.sin(i * 2.4 + 0.5 + f.w * 0.23)) * u * u * (i % 3 ? 1 : -1), dn = (rd.x * x + rd.y * y + rd.z * z) / (x * x + y * y + z * z); let ex = rd.x - x * dn, ey = rd.y - y * dn, ez = rd.z - z * dn; const m1 = Math.hypot(x, y, z), k1 = Math.sin(hk) * m1 / (Math.hypot(ex, ey, ez) + 1e-6), k2 = Math.cos(hk); x = x * k2 + ex * k1; y = y * k2 + ey * k1; z = z * k2 + ez * k1; } const e = s.fresh ? 1 : 1 - Math.exp(-dt * mix(mix(14, 3.2, Math.sqrt(t)), 7, g)), k = n; let X = s.d[k] + (x - s.d[k]) * e, Y = s.d[k + 1] + (y - s.d[k + 1]) * e, Z = s.d[k + 2] + (z - s.d[k + 2]) * e; l = 1 / (Math.hypot(X, Y, Z) + 1e-7); s.d[k] = X *= l; s.d[k + 1] = Y *= l; s.d[k + 2] = Z *= l;
      if (j < 5) { const w = 1 - S(0.5, 4.5, j), rr = X * rd.x + Y * rd.y + Z * rd.z, aa = X * bk.x + Y * bk.y + Z * bk.z, dr = (Math.max(rr, 0.06) - rr) * w, da = (Math.max(aa, 0.85 - 0.12 * j) - aa) * w; X += rd.x * dr + bk.x * da; Y += rd.y * dr + bk.y * da; Z += rd.z * dr + bk.z * da; }   // at the root an arm leaves the way the body points and may open outward, never inward: the skin stays closed
      if (j > 1) { X += ox * 0.35; Y += oy * 0.35; Z += oz * 0.35; l = 1 / (Math.hypot(X, Y, Z) + 1e-7); X *= l; Y *= l; Z *= l; } ox = X; oy = Y; oz = Z; c[n] = c[n - 3] + X * ln; c[n + 1] = c[n - 2] + Y * ln; c[n + 2] = c[n - 1] + Z * ln; const gy = h.ground(c[n], c[n + 2]) + at(HW, t) * rs * L * 0.8; if (c[n + 1] < gy) c[n + 1] = gy; }
    // Blend towards world positions along the whole contact strip. Keep
    // the original attachment and swimming drag at the root.
    if (g > 0.02) {
      for (let j = 2; j < NN; j++) {
        const n = o + j*3, w = S(0.02, .9999, g) * S(0, 6, j);
        for (let k = n; k < n+3; k++) c[k] = mix(c[k], s.q[k], w);
        c[n+1] = Math.max(c[n+1], h.ground(c[n], c[n+2]) + at(HW, t_(j))*rs*L*0.8);
      }
    }
  }
  if (crown) {
    if(flight?.patch) s.c.set(flight.patch);
    else if(!clear) {
      // Distribute the shoulder bend across the broad web. The strip
      // at rings 8-10 still belongs exclusively to the grip solver.
      softenBends(s.c,1,4,3,.27);
      contacts(s,L*groundScale,dt*(f.capture.crawlRate??crawlRate),f.capture,h);
      if(flight?.time>=4.62) flight.patch=s.c.slice();
    }
    if(flight) {
      q.setFromEuler(m.rotation);
      stream(f,flight,s,h,dt,rs);
    }
  }
  else if (g > .15) layerArms(s, L*rs, S(.15,.96,g), dt, f.capture);
  f.U.uRest.value.set(0,0,0);
  if(crown) {
    oralDisc(f,s,flight,L);
    trailBody(f,s,dt);
    supportMantle(f,s,h,dt);
    // Ease the neck into the displaced shoulders AFTER the contact
    // solve. Never move a ring that can bear on another free arm.
    softenBends(s.c,1,4,5,.28);
  }
  for (let i=0; i<NA; i++) {
    const o = i*NN*3, c = s.c;
    bk.set(-1,0,0).applyQuaternion(q);
    rd.set(0,Math.cos(PH[i]),Math.sin(PH[i])).applyQuaternion(q);
    // which way its back faces: carried along the arm without twisting, turning up where it lies on the sand
    dd.copy(rd);
    for(let j=0;j<NN;j++) {
      const n=o+j*3, a0=Math.max(0,j-1)*3+o, a1=Math.min(NN-1,j+1)*3+o;
      T.set(c[a1]-c[a0], c[a1+1]-c[a0+1], c[a1+2]-c[a0+2]).normalize();
      if(crown) {
        // Parallel transport keeps the back on the same side of a
        // vertical bend. Turning the suckers towards the sand takes
        // several rings, even when the arm starts out upside down.
        if(j) {
          const v=dd.dot(T)/Math.max(.04,1+axis.dot(T));
          dd.addScaledVector(axis,-v).addScaledVector(T,-v);
        }
        axis.copy(T);
        dd.addScaledVector(T,-dd.dot(T));
        if(dd.lengthSq()<1e-6) dd.copy(bk).addScaledVector(T,-T.dot(bk));
        dd.normalize();
        const up=spin.crossVectors(T,dd).y;
        const turn=cl(Math.atan2(up,dd.y),-.67,.67)*g*S(0,3,j);
        dd.applyAxisAngle(T,turn);
        if(!s.fresh) {
          // Resist a sudden change of roll when the ground normal
          // lies along the arm. Use the previous material direction.
          prevBack.fromArray(s.d,n);
          prevBack.addScaledVector(T,-prevBack.dot(T)).normalize();
          // Once the arm has spread on sand, the pads resist rolling.
          // Keep their own orientation when a bend in the web passes
          // through vertical. Otherwise a full twist can run down a
          // stationary arm. Ease this constraint off on a steep curl.
          const pad=g*S(2,6,j)*S(.94,.55,Math.abs(T.y));
          const change=Math.atan2(spin.crossVectors(prevBack,dd).dot(T),prevBack.dot(dd));
          let roll=cl(change,-dt*9,dt*9);
          if(pad>0) {
            const level=Math.atan2(spin.crossVectors(T,prevBack).y,prevBack.y);
            roll=mix(roll,cl(level,-dt*5,dt*5),.94*pad);
          }
          dd.applyAxisAngle(T,roll-change);
        }
        dd.toArray(s.d,n);
      } else {
        if(g>.02 && j) dd.y+=f.capture ? 1.4*g*S(0,3,j) : .5*g*S(.05,.3,t_(j));
        dd.addScaledVector(T,-dd.dot(T));
        if(dd.lengthSq()<1e-6) dd.set(0,1,0).addScaledVector(T,-T.y);
        dd.normalize();
      }
      A.set(c[n], c[n + 1], c[n + 2]).sub(p).applyQuaternion(qi).multiplyScalar(1 / L); const k = i * 2 * NN * 4 + j * 4; D_[k] = A.x + PIV; D_[k + 1] = A.y; D_[k + 2] = A.z;
      // Approximate constant volume: long spans narrow, gathered ones fill out.
      const length = Math.hypot(c[a1]-c[a0],c[a1+1]-c[a0+1],c[a1+2]-c[a0+2]);
      const ratio = (a1-a0)/3 * L0*LA[i]*L/(NN-1) / Math.max(.001,length);
      D_[k+3] = mix(1,cl(Math.sqrt(ratio),.85,1.16),g*S(crown?1:2,7,j));

      A.copy(dd).applyQuaternion(qi); const k2 = k + NN * 4; D_[k2] = A.x; D_[k2 + 1] = A.y; D_[k2 + 2] = A.z; D_[k2 + 3] = crown ? g*Math.max(s.contact.cover[i*NN+j],s.shade[i*NN+j]) : 0; } }
  s.fresh = false; s.h = h; f.U.uN.value.needsUpdate = true; }

// The basal bend belongs to the animal. Each arm leaves a different
// point of the oral disc before it reaches the independently moving
// floor chain. Route the ventral pair round the sides of the funnel.
// The rim has no control over the three rings of an actual grip.
function oralDisc(f,s,flight,L) {
  const c=s.c, yaw=f.yaw, p=f.pos;
  const open=flight?1-flight.air:1;
  for(let a=0;a<NA;a++) {
    const n=3*a*NN, dx=c[n+24]-p.x, dz=c[n+26]-p.z;
    const angle=yaw+PH[a], ux=-Math.cos(angle), uz=Math.sin(angle);
    // A braced sector can yield sideways, but the web cannot turn
    // inside out as the shoulder passes over a stationary distal arm.
    const along=cl((dx*ux+dz*uz)/L,.075,.28);
    const across=cl((dz*ux-dx*uz)/L,-.11,.11);
    for(let j=2;j<=4;j++) {
      const k=n+j*3, t=j/5;
      const w=open*S(1,3,j)*S(3,5,j);
      const reach=(.117+.19*along)*t, side=.38*across*t*t;
      c[k]=mix(c[k],p.x+L*(reach*ux-side*uz),w);
      c[k+2]=mix(c[k+2],p.z+L*(reach*uz+side*ux),w);
    }
  }
}

// Propulsion already moves the head through the chain of planted
// suckers. Only the residual drag on the mantle is needed here.
// Smooth the measured velocity and let the heavier end trail it.
function trailBody(f,s,dt) {
  const lag=s.carry??=new V3(), g=f.g;
  const amount=-.17*g/Math.max(1,Math.hypot(s.vx,s.vz)*9);
  const k=1-Math.exp(-dt*6);
  lag.x+=k*(amount*s.vx-lag.x);
  lag.z+=k*(amount*s.vz-lag.z);
  for(let i=0;i<NA;i++) for(let j=0;j<5;j++) {
    const n=(i*NN+j)*3, w=.57*f.K.len*(1-S(1,5,j));
    s.c[n]+=w*lag.x;
    s.c[n+2]+=w*lag.z;
  }
}

// Cross sections of the soft mantle, measured from the body mesh.
// Reproduce its bend here so the arms can support the actual belly
// as the head turns. The ground is also a support on sloping sand.
const belly=[.27,.004,.082, .31,-.001,.093, .35,-.003,.094,
  .39,-.006,.085, .43,-.008,.072, .47,-.012,.048];
function supportMantle(f,s,h,dt) {
  const L=f.K.len, c=s.c, U=f.U, bend=U.uB.value, skin=U.uC2.value;
  const gb=cl(-bend.x/1.5,0,1), pivot=.225-.017*gb;
  const shade=s.shade??=new Float32Array(bodies);
  shade.fill(0);
  let rise=0;
  for(let i=0;i<belly.length;i+=3) {
    const x=belly[i], size=1+(bend.y+.07*gb)*S(.215,.30,x);
    const angle=bend.x*S(.205-.017*gb,.33-.045*gb,x)+skin.y*Math.max(0,x-.30)*2;
    const dx=x-pivot-gb*.15*(x-.25)-Math.min(0,bend.y)*.55*(x-.225);
    const squash=1+.19*gb*S(.222,.324,x);
    const dy=belly[i+1]*1.095*size/squash+.012, co=Math.cos(angle),sn=Math.sin(angle);
    A.set(pivot-PIV+co*dx-sn*dy,-.012+sn*dx+co*dy,bend.w*.075*S(.235,.43,x));
    A.multiplyScalar(L).applyQuaternion(q).add(f.pos);
    A.addScaledVector(s.carry,L*(.57+.43*S(.206,.36,x)));
    const radius=belly[i+2]*1.095*size*L/squash;
    let above=h.ground(A.x,A.z)+radius-A.y;
    for(let j=5;j<bodies;j++) {
      const ring=j%NN;
      if(ring<5) continue;
      const n=j*3, x=c[n]-A.x,z=c[n+2]-A.z;
      const gap=radius+armWidth[ring]*.001*skin.w*L*1.10;
      const side=x*Math.sin(f.yaw)+z*Math.cos(f.yaw);
      const r2=(x*x+z*z+side*side*(1/(squash*squash)-1))/(gap*gap);
      if(r2>=1.4) continue;
      // Round off the edge of the support to avoid a jump when
      // the next arm rolls under the flank.
      shade[j]=Math.max(shade[j],.55*S(1.4,.32,r2)*S(-.1,.05,(A.y-c[n+1])/L));
      const load=(c[n+1]-A.y+gap*Math.sqrt(Math.max(0,1-.72*r2)))*S(1.4,.68,r2);
      above=Math.max(above,load);
    }
    rise=Math.max(rise,above/(.57+.43*S(.206,.36,x)));
  }
  const target=Math.min(.204*L,rise)*S(.06,.78,f.g);
  // Distribute a short contact over time. The yielding underside
  // responds first. The mass above it has to accelerate and settle.
  const was=s.rise??target;
  s.restLoad=mix(s.restLoad??target,target,1-Math.exp(-dt/.061));
  const relaxed=mix(was,s.restLoad,1-Math.exp(-dt/(target>was?.092:.21)));
  s.rise=Math.max(relaxed,target-.023*L);
  U.uRest.value.set(s.carry.x,s.rise/L,s.carry.z).applyQuaternion(qi);
  for(let a=0;a<NA;a++) for(let j=0;j<5;j++)
    c[(a*NN+j)*3+1]+=.57*s.rise*(1-S(1,5,j));
}

// Widths measured across the arm mesh at each centreline sample, before
// the shader's taper and volume adjustment. The first five rings share skin.
const armWidth=[39,33,29,28.5,26.6,23.9,22.3,20.2,18.7,17.1,14.7,13,11.5,9.8,8.6,7,5.4,4.4,3.1,2.2];
const bodies=NA*NN;
// A hairpin can drive the sucker rows back through the same arm.
// Resist compression across each bend and keep more distant parts
// of a curl outside each other. Split the correction around a grip.
function resistFolds(data,c,scale,blend,clearance=0) {
  const {free,radius,floor}=data;
  for(let a=0;a<NA;a++) {
    const end=(a+1)*NN;

    // Curvature stiffness increases with thickness. Relax a kink
    // before checking clearance again, never after the last pass.
    if(!clearance) for(let i=end-NN+6;i<end-1;i++) {
      if(!free[i]) continue;
      const n=3*i;
      const ax=c[n]-c[n-3], ay=c[n+1]-c[n-2], az=c[n+2]-c[n-1];
      const bx=c[n+3]-c[n], by=c[n+4]-c[n+1], bz=c[n+5]-c[n+2];
      const len2=(ax*ax+ay*ay+az*az)*(bx*bx+by*by+bz*bz);
      const dot=ax*bx+ay*by+az*bz;
      const tight=S(.96,.38,dot/Math.sqrt(len2+1e-14));
      const w=blend*free[i]*tight*(.1872-.0936*S(10,18,i%NN));
      c[n]+=w*(bx-ax);
      c[n+1]=Math.max(floor[i],c[n+1]+w*(by-ay));
      c[n+2]+=w*(bz-az);
    }
    for(let i=end-NN+6;i<end-2;i++) {
      const n=3*i;
      for(let k=i+(clearance?3:2);k<end;k++) {
        const m=3*k;
        const gap=clearance ? clearance*(radius[i]+radius[k]) : k===i+2 ? Math.min(.043*scale,.76*(radius[i]+radius[k])+.009*scale) :
          (radius[i]+radius[k])*(k===i+3?.90:1.01);
        const x=c[m]-c[n],y=c[m+1]-c[n+1],z=c[m+2]-c[n+2];
        const d2=x*x+y*y+z*z;
        if(d2>=gap*gap) continue;
        const d=Math.sqrt(d2+1e-12);
        const push=blend*.74*Math.min(.009*scale,gap-d)/(d*Math.max(.1,free[i]+free[k]));
        const u=push*free[i],v=push*free[k];
        c[n]-=x*u;c[n+2]-=z*u;
        c[m]+=x*v;c[m+2]+=z*v;
        if(u) c[n+1]=Math.max(floor[i],c[n+1]-y*u);
        if(v) c[m+1]=Math.max(floor[k],c[m+1]+y*v);
      }
    }
  }
}
function contacts(s,scale,dt,motion,h) {
  // Keep the last deflection in world coordinates so the over/under
  // relationship survives a change in direction. Grips have zero mobility.
  const c=s.c;
  const data=s.contact??= {
    target:new Float32Array(c.length), shift:new Float32Array(c.length),
    cover:new Float32Array(bodies), reserve:new Float32Array(bodies), radius:new Float32Array(bodies), free:new Float32Array(bodies),
    floor:new Float32Array(bodies), pairs:new Uint16Array(bodies*bodies)
  };
  const {target,shift,radius,free,floor,pairs}=data;
  target.set(c);
  const carry=Math.exp(-(motion.water?14:3)*dt);
  for(let a=0;a<NA;a++) for(let j=5;j<NN;j++) {
    const i=a*NN+j,n=i*3;
    const arm=motion.arms[a], landing=arm.state==='shorten'||arm.state==='settle';
    const pad=j>=8 && j<=10;
    const approach=landing && pad ? 1-S(.12,.94,arm.time/arm.duration) : 1;
    const weight=arm.state==='settle' && pad ? 0 : approach;
    const mobility=motion.planted(a,j)?0:(.008+.992*weight)*S(4,6,j);
    free[i]=mobility;
    // Clear the landing strip sideways before the pad comes down.
    // A tip caught below it cannot escape by passing up through it.
    data.reserve[i]=pad && landing ? (arm.state==='settle'?1:S(0,.44,arm.time/arm.duration)) : 0;
    // Release clearance over the entire approach. Multiplying by
    // mobility every frame dropped the deflection in a few ticks.
    const w=carry*(mobility && landing && pad ? Math.exp(-dt*20*(1-weight)) : mobility);
    for(let d=n;d<n+3;d++) c[d]+=shift[d]*w;
    radius[i]=scale*(.001*armWidth[j]*(1.41-.18*(motion.packed||0))+.0015);
    floor[i]=h.ground(c[n],c[n+2])+scale*at(HW,t_(j))*.96;
  }
  // Broad phase: expanded boxes of tapered spans, not just joint centres.
  let count=0;
  for(let a=0;a<NA-1;a++) for(let i=a*NN+5;i<(a+1)*NN-1;i++){
    const n=i*3, r=radius[i]+scale*.046;
    const x0=Math.min(c[n],c[n+3])-r,x1=Math.max(c[n],c[n+3])+r;
    const z0=Math.min(c[n+2],c[n+5])-r,z1=Math.max(c[n+2],c[n+5])+r;
    for(let b=a+1;b<NA;b++) for(let k=b*NN+5;k<(b+1)*NN-1;k++){
      const m=k*3;
      if((c[m]<x0&&c[m+3]<x0)||(c[m]>x1&&c[m+3]>x1)||
         (c[m+2]<z0&&c[m+5]<z0)||(c[m+2]>z1&&c[m+5]>z1)) continue;
      pairs[count++]=i; pairs[count++]=k;
    }
  }
  // Let the previous crossing relax along the arm before taking
  // another step. Keep a fair curve even when the base changes side.
  for(let pass=0;pass<15;pass++) {
    if(pass===9 && !motion.water) smoothContacts(data,c,motion,dt);
    if(pass===10) limitRecoil(data,c,dt,1);
    // Spread the displacement along the muscle to avoid sharp corners.
    for(let a=0;a<NA;a++) for(let j=5;j<NN;j++){
      const i=a*NN+j,n=i*3;
      if(!free[i]) continue;
      if(data.ready && free[i]===1 && pass<9) {
        const dx=c[n]-target[n]-shift[n],dy=c[n+1]-target[n+1]-shift[n+1],dz=c[n+2]-target[n+2]-shift[n+2];
        const limit=(pass<6 ? .58 : .80)*dt;
        const dist2=dx*dx+dy*dy+dz*dz;
        if(dist2>limit*limit) {
          const pull=1-limit/Math.sqrt(dist2);
          c[n]-=pull*dx;c[n+1]-=pull*dy;c[n+2]-=pull*dz;
        }
      }
      const w=Math.min(1,dt/.024)*(pass<2 ? .26 : pass<6 ? .12 : pass<9 ? .04 : 0)*free[i];
      for(let d=n;d<n+3;d++) {
        const next=j===NN-1?d:d+3;
        c[d]+=w*((c[d-3]-target[d-3])+(c[next]-target[next])-2*(c[d]-target[d]));
      }
      c[n+1]=Math.max(floor[i],c[n+1]);
    }
    if((!motion.water || motion.blend>0) && (pass===1 || pass===5 || pass===8))
      resistFolds(data,c,scale,motion.blend??1);
    if(!motion.water && (pass===11 || pass===13)) resistFolds(data,c,scale,1,.96);
    for(let p=0;p<count;p+=2){
      const i=pairs[p],k=pairs[p+1], n=3*i,m=3*k;
      const dx=c[n]-c[m],dy=c[n+1]-c[m+1],dz=c[n+2]-c[m+2];
      const ax=c[n+3]-c[n],ay=c[n+4]-c[n+1],az=c[n+5]-c[n+2];
      const bx=c[m+3]-c[m],by=c[m+4]-c[m+1],bz=c[m+5]-c[m+2];
      const aa=ax*ax+ay*ay+az*az+1e-10,bb=bx*bx+by*by+bz*bz+1e-10;
      const ab=ax*bx+ay*by+az*bz,ad=ax*dx+ay*dy+az*dz,bd=bx*dx+by*dy+bz*dz;
      // Closest points of the two finite segments. Parallel spans
      // use the clamped projection, including their endpoints.
      const det=aa*bb-ab*ab;
      let u=det>1e-14?cl((ab*bd-bb*ad)/det,0,1):0;
      const v=cl((bd+ab*u)/bb,0,1);
      u=cl((ab*v-ad)/aa,0,1);
      const x=dx+ax*u-bx*v,y=dy+ay*u-by*v,z=dz+az*u-bz*v;
      const reserve=Math.max(mix(data.reserve[i],data.reserve[i+1],u),mix(data.reserve[k],data.reserve[k+1],v));
      const d2=x*x+y*y*(1-reserve)+z*z;
      const gap=mix(radius[i],radius[i+1],u)+mix(radius[k],radius[k+1],v);
      if(d2>=gap*gap) continue;
      const d=Math.sqrt(d2);
      let a0=free[i]*(1-u),a1=free[i+1]*u,b0=free[k]*(1-v),b1=free[k+1]*v;
      // A settling pad normally reserves its strip of sand. If the
      // strip is already occupied, yield to the grip that got there
      // first. The new pad can still arch and move before it sticks.
      if(reserve && a0+a1+b0+b1<.25) {
        if(!a0 && !a1) {
          if(b0) b0=1-v;
          if(b1) b1=v;
        } else if(!b0 && !b1) {
          if(a0) a0=1-u;
          if(a1) a1=u;
        }
      }
      const inv=a0*(1-u)+a1*u+b0*(1-v)+b1*v;
      if(inv<1e-5) continue;
      const travel=pass<10 ? .005*scale : Math.max(dt,.024)*.23;
      const move=Math.min((gap-d)/inv,travel/Math.max(.1,inv));
      // Close to the sand, use a little more lift than sideways
      // thrust. This lets a free arm ride across a loaded one.
      // A slim tip can lie below the centre of a thick planted arm.
      // Pushing it down into the floor cannot separate them.
      const lockedA=a0+a1<.25, lockedB=b0+b1<.25;
      const sign=lockedB&&!lockedA?1:lockedA&&!lockedB?-1:y>=0?1:-1;
      const normalY=(1-reserve)*sign*(sign*y<0 ? .20*gap:Math.abs(y)+.48*(gap-d));
      const factor=move/Math.sqrt(x*x+normalY*normalY+z*z+1e-12);
      const X=x*factor,Y=normalY*factor,Z=z*factor;
      c[n]+=X*a0;c[n+1]+=Y*a0;c[n+2]+=Z*a0;
      c[n+3]+=X*a1;c[n+4]+=Y*a1;c[n+5]+=Z*a1;
      c[m]-=X*b0;c[m+1]-=Y*b0;c[m+2]-=Z*b0;
      c[m+3]-=X*b1;c[m+4]-=Y*b1;c[m+5]-=Z*b1;
    }
  }
  for(let i=0;i<bodies;i++) if(free[i]) c[3*i+1]=Math.max(c[3*i+1],floor[i]);
  if(motion.water) {
    // Transfer just the deflection. Limiting absolute velocity here
    // would pin moving arms in space during a jet.
    for(let n=15;n<c.length;n++) shift[n]=c[n]-target[n];
    return;
  }
  limitRecoil(data,c,dt,1.30);
  // Store the muscle path separately. Passive lift must settle once
  // the support moves away, without steering the next grip.
  data.previous.set(c);
  supportArms(data,c,count,dt);
  // An arch can press the inside of a curl back against itself.
  resistFolds(data,c,scale,.80,.82);
  // Two loose ends can meet again after the arch relaxes, especially
  // on a short frame step. Share the residual compression only beyond
  // the grips. Preserve the order above and below at a crossing.
  for(let a=0;a<NA-1;a++) for(let i=a*NN+11;i<(a+1)*NN;i++) {
    for(let k=(a+1)*NN+11;k<bodies;k++) {
      if(k%NN<11) continue;
      const n=3*i, m=3*k, gap=.92*(radius[i]+radius[k]);
      const x=c[n]-c[m], y=c[n+1]-c[m+1], z=c[n+2]-c[m+2];
      const d2=x*x+y*y+z*z;
      if(d2>=gap*gap) continue;
      const dist=Math.sqrt(d2+1e-12), w=.45*(gap-dist)/dist;
      c[n]+=x*w; c[n+2]+=z*w;
      c[m]-=x*w; c[m+2]-=z*w;
      if(y>0) c[n+1]+=2*y*w;
      else c[m+1]-=2*y*w;
    }
  }
  // Darken the lower surface only. A crossing can look fused even
  // with physical clearance if the two skins receive identical light.
  const {cover}=data;
  cover.fill(0);
  for(let p=0;p<count;p+=2) {
    const a=pairs[p], b=pairs[p+1];
    for(let i=a;i<=a+1;i++) for(let k=b;k<=b+1;k++) {
      const n=3*i,m=3*k, gap=radius[i]+radius[k];
      const dx=c[n]-c[m],dy=c[n+1]-c[m+1],dz=c[n+2]-c[m+2];
      const close=1-S(.85,3.4,(dx*dx+dz*dz+dy*dy*.42)/(gap*gap));
      const lower=dy<0?i:k;
      cover[lower]=Math.max(cover[lower],.48*close*S(0,.7,Math.abs(dy)/gap));
    }
  }
  data.ready=true;
}
// Treat the top of a passing arm as a moving floor. Sample the space
// between rings too. Transfer the load along the upper arm so it arches
// over the lower one instead of forming a point at the crossing.
function supportArms(data,c,count,dt) {
  const {radius,free,pairs,reserve}=data;
  const lift=data.lift??=new Float32Array(bodies);
  const need=data.need??=new Float32Array(bodies);
  const room=data.room??=new Float32Array(bodies);
  room.fill(1);
  need.fill(0);
  for(let p=0;p<count;p+=2) {
    const a=pairs[p], b=pairs[p+1];
    for(let side=0;side<2;side++) {
      const base=side?a:b, k=side?b:a, m=3*k;
      const dx=c[m+3]-c[m], dz=c[m+5]-c[m+2];
      const length2=dx*dx+dz*dz+1e-10;
      for(let i=base;i<=base+1;i++) {
        if(!free[i] || reserve[i]) continue;
        const n=i*3, x=c[n]-c[m], z=c[n+2]-c[m+2];
        const t=cl((x*dx+z*dz)/length2,0,1);
        const below=mix(c[m+1],c[m+4],t);
        const height=c[n+1]-below;

        const gap=radius[i]+mix(radius[k],radius[k+1],t);
        const d2=((x-t*dx)**2+(z-t*dz)**2)/(gap*gap);
        if(d2>1.9) continue;
        if(height<=0) {
          // Leave headroom beneath a descending or planted patch.
          // Ease out the arch before the other arm reaches the floor.
          if(data.reserve[k] || data.reserve[k+1] || !free[k] || !free[k+1]) {
            const space=S(.9,1.9,d2);
            room[i]=Math.min(room[i],space);
            if(i%NN>5) room[i-1]=Math.min(room[i-1],space);
            if(i%NN<NN-1) room[i+1]=Math.min(room[i+1],space);
          }
          continue;
        }
        const top=gap*1.13*Math.sqrt(1-d2/1.9);
        const rise=(top-height)*S(0,.32,height/gap);
        if(rise<=0) continue;
        const j=i%NN;
        for(let h=Math.max(-3,5-j);h<=Math.min(3,NN-1-j);h++) {
          const w=1-S(0,3.6,Math.abs(h));
          need[i+h]=Math.max(need[i+h],rise*w);
        }
      }
    }
  }
  for(let i=0;i<bodies;i++) {
    const load=need[i]*free[i]*(1-reserve[i])*room[i];
    const tau=load>lift[i] ? .033 : .022+.083*room[i];
    const change=(load-lift[i])*(1-Math.exp(-dt/tau));
    lift[i]=free[i] ? lift[i]+cl(change,-dt*.52,dt*.46) : 0;
    c[3*i+1]+=lift[i];
  }
}
function limitRecoil(data,c,dt,factor) {
  const {free}=data;
  // Limit recoil, then let the last passes keep the skin clear.
  if(data.ready) for(let i=0;i<bodies;i++) {
    if(!free[i]) continue;
    const j=i%NN, n=3*i, prev=data.previous;
    const dx=c[n]-prev[n],dy=c[n+1]-prev[n+1],dz=c[n+2]-prev[n+2];
    const limit=dt*factor*(1.39-.89*S(10,18,j)+.3*(1-free[i]));
    const dist2=dx*dx+dy*dy+dz*dz;
    if(dist2>limit*limit) {
      const w=limit/Math.sqrt(dist2);
      c[n]=prev[n]+w*dx;
      c[n+1]=prev[n+1]+w*dy;
      c[n+2]=prev[n+2]+w*dz;
    }
  }
}
function smoothContacts(data,c,motion,dt) {
  const {target,shift,free,floor}=data;
  const previous=data.previous??=c.slice();
  for(let i=0;i<bodies;i++) {
    const n=i*3;
    if(free[i]) c[n+1]=Math.max(c[n+1],floor[i]);
    // The solver can switch sides in one frame. Dampen the visible
    // result separately so the next solve still gets the full offset.
    const j=i%NN, arm=motion.arms[Math.floor(i/NN)];
    const landing=arm.state==='shorten' || arm.state==='settle';
    const lock=landing && j>=8 && j<=10;
    const lag=lock ? (arm.state==='settle'?0:1-S(.45,1,arm.time/arm.duration)) : 1;
    const tau=(.033+.032*S(10,19,j))*S(4,6,j)*lag;
    const follow=free[i] && tau>0 ? 1-Math.exp(-dt/tau) : 1;
    for(let d=n;d<n+3;d++) {
      shift[d]=c[d]-target[d];
      c[d]=mix(previous[d],c[d],follow);
    }
  }
}
function layerArms(s, scale, weight, dt, motion) {
  const c = s.c;
  for (let side=1; side>=-1; side-=2) {
    for (let rank=1; rank<4; rank++) {
      const i = side===1 ? rank : 7-rank, base = i*NN*3;
      const under = base-side*NN*3;
      for (let j=5;j<NN;j++) {
        const n = base+3*j, r = at(HW,t_(j))*scale;
        let lift = 0;
        for (let k=5;k<NN;k++) {
          const m = under+3*k, dx = c[n]-c[m], dz = c[n+2]-c[m+2];
          const d = .96*(r + at(HW,t_(k))*scale) + .004*scale;
          const overlap = 1-(dx*dx+dz*dz)/(d*d);
          if (overlap > 0) lift = Math.max(lift, (c[m+1]-c[n+1]+d)*S(0,.88,overlap));
        }
        const idx = i*NN+j;
        const delta = Math.min(lift,1.7*r)*S(4,8,j)-s.height[idx];
        s.height[idx] += cl(delta*(1-Math.exp(-dt*18)), -.26*dt, .31*dt);
        s.offset[j] = s.height[idx];
      }
      for (let j=5;j<NN;j++) {
        const clearance = motion?.clearance?.(i,j) ?? 1;
        c[base+3*j+1] += weight*clearance*(.5*s.offset[j]+.25*(s.offset[j-1]+s.offset[Math.min(j+1,NN-1)]));
      }
    }
  }
}

// The generic swimming shadow updates on steering ticks, which stop while
// crawling. Reuse its 8x8 patch and draw the actual contact area into it.
// A small CPU mask avoids adding geometry, lights or a screen-space pass.
export function octoShadow(f, ground) {
  const s = f.arm, mat = f.sm.material, g = S(.1,.92,f.g);
  if (!g) {
    if (s.mask) mat.alphaMap = s.soft;
    return false;
  }
  const N = 128;
  if (!s.mask) {
    s.soft = mat.alphaMap;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = N;
    s.ctx = canvas.getContext('2d');
    s.mask = new THREE.CanvasTexture(canvas);
    s.mask.generateMipmaps = false; s.mask.minFilter = THREE.LinearFilter;
  }
  const ctx = s.ctx, p = f.pos, L = f.K.len, width = (f.capture?.arms ? 1.94 : 1.42)*L;
  const P = f.sm.geometry.attributes.position;
  for (let j=0,i=0; j<=8; j++) for (let k=0;k<=8;k++) {
    const x = p.x+(k/8-.5)*width, z = p.z+(j/8-.5)*width;
    P.setXYZ(i++,x,ground(x,z)+.003,z);
  }
  P.needsUpdate = true;
  mat.alphaMap = s.mask;
  mat.opacity = .42 + .46*g;
  // The source disc has opaque black corners. Compositing normally
  // lets each tip erase nearby shadows. Keep the stronger contact.
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1; ctx.fillStyle = 'black'; ctx.fillRect(0,0,N,N);
  if (f.capture?.arms) ctx.globalCompositeOperation = 'lighten';
  const stamp = (x,z,r,alpha) => {
    const d = N*r/width;
    ctx.globalAlpha = alpha;
    ctx.drawImage(s.soft.image, N*(.5+(x-p.x)/width)-d, N*(.5+(z-p.z)/width)-d, 2*d,2*d);
  };
  stamp(p.x,p.z,L*.49,1-.42*g);
  stamp(p.x-.17*L*xh.x,p.z-.17*L*xh.z,.255*L,.96*g);
  for (let i=0;i<NA;i++) for (let j=4;j<NN;j++) {
    const n = (i*NN+j)*3, x = s.c[n], z = s.c[n+2], r = at(HW,t_(j))*L*1.46;
    const air = Math.max(0,s.c[n+1]-ground(x,z)-r);
    const shade=f.capture?.arms ? .74 : .78;
    stamp(x,z,2*r+.012*L+air*.65,g*shade/(1+air*50));
  }
  s.mask.needsUpdate = true;
  return true;
}
