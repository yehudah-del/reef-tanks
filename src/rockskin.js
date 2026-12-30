// v253: the picture is now living reef rock (Gemini, ref/pics/inbox/rockg_0 + its height map rockg_1, tools/rockgem.py), 1 tile = 1.4 m. The rest as v249:
// THE ROCK'S SKIN (v249, owner 2026-12-23: 'you can do better with the rocks'). A scan of real coral stone (Poly Haven coral_fort_wall_02, CC0): its colour, its measured
// normals and its height, laid on in world space at true size (1 tile = 1 m). It replaces the painted pictures (shattered into thousands of filled scraps, 5 mm a pixel) and
// the live-rock photo that was dragged down every bump (projection chosen by normals smoothed 14 times). Each side is read only where it shows (> 4 %), so most pixels
// read ONE side: 2 pictures + 1 for the slow colour change, against 6 reads before, and no uv pictures on the graphics card. ?rockskin=0 = the old rock.
import * as THREE from 'three';
const Q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
export const ROCKSKIN = Q.get('rockskin') !== '0';
const NK = +(Q.get('rsn') || 0.5), M = +(Q.get('rsm') || 1.4);
let T = null;
const tex = () => { if (!T) { const l = new THREE.TextureLoader(); T = ['c', 'n'].map((k) => { const t = l.load(`models/coral/rockgem_${k}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (k === 'c') t.colorSpace = THREE.SRGBColorSpace; return t; }); } return T; };
export function rockSkin(mat, o) {   // o: gain, cave (has vCave)
  const [c, n] = tex(), ob = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => { ob && ob(sh, r); sh.uniforms.rkC = { value: c }; sh.uniforms.rkN = { value: n };
    sh.vertexShader = 'attribute vec3 aPn; attribute vec2 aCav; varying vec3 vDetP; varying vec3 vDetN; varying vec2 vCav;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vDetP = (modelMatrix * vec4(position, 1.0)).xyz; vDetN = normalize(mat3(modelMatrix) * aPn); vCav = aCav;`);
    sh.fragmentShader = 'uniform sampler2D rkC; uniform sampler2D rkN; varying vec3 vDetP; varying vec3 vDetN; varying vec2 vCav; vec3 rkB_; vec3 rkT_; \n' + sh.fragmentShader
      .replace('#include <map_fragment>', `
      { vec3 w_ = pow(abs(normalize(vDetN)), vec3(8.0)); w_ /= w_.x + w_.y + w_.z; w_ = max(w_ - 0.04, 0.0); w_ /= w_.x + w_.y + w_.z;
        vec3 q_ = vDetP / ${M.toFixed(3)}, dx_ = dFdx(q_), dy_ = dFdy(q_), a_ = vec3(0.0), t_ = vec3(0.0), s_; float h_ = 0.0;
        if (w_.x > 0.0) { a_ += textureGrad(rkC, q_.zy, dx_.zy, dy_.zy).rgb * w_.x; s_ = textureGrad(rkN, q_.zy, dx_.zy, dy_.zy).rgb; t_.zy += (s_.xy * 2.0 - 1.0) * w_.x; h_ += s_.z * w_.x; }
        if (w_.y > 0.0) { a_ += textureGrad(rkC, q_.xz + 0.37, dx_.xz, dy_.xz).rgb * w_.y; s_ = textureGrad(rkN, q_.xz + 0.37, dx_.xz, dy_.xz).rgb; t_.xz += (s_.xy * 2.0 - 1.0) * w_.y; h_ += s_.z * w_.y; }
        if (w_.z > 0.0) { a_ += textureGrad(rkC, q_.xy + 0.61, dx_.xy, dy_.xy).rgb * w_.z; s_ = textureGrad(rkN, q_.xy + 0.61, dx_.xy, dy_.xy).rgb; t_.xy += (s_.xy * 2.0 - 1.0) * w_.z; h_ += s_.z * w_.z; }
        rkT_ = t_;
        // v253 (owner on v252's computed crust: 'your paint job on the rock is awful'): everything that grows on the stone is IN the picture; nothing is painted by a formula. Only a slow light / warm drift, so the repeat is not read.
        vec2 m_ = vec2(q_.x + q_.y * 0.6, q_.z - q_.y * 0.8); float p2_ = textureLod(rkN, m_.yx * 0.19 + 0.4, 5.0).z - 0.45; vec3 k_ = a_ * (1.0 + 0.9 * p2_) * mix(vec3(1.0), vec3(1.05, 1.0, 0.93), clamp(p2_ * 4.0 + 0.5, 0.0, 1.0));
        k_ *= ${(o.gain || 1).toFixed(3)} * mix(1.0, 0.4, clamp(vCav.x, 0.0, 1.0)) * (1.0 + 0.22 * clamp(-vCav.x, 0.0, 1.0)) * (1.0 - 0.8 * vCav.y);
        diffuseColor.rgb *= k_; rkB_ = k_; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 nw_ = inverseTransformDirection(normal, viewMatrix); normal = normalize((viewMatrix * vec4(normalize(nw_ + (rkT_ - nw_ * dot(rkT_, nw_)) * ${NK.toFixed(3)}), 0.0)).xyz); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= rkB_ * (0.55 + 0.45 * clamp(inverseTransformDirection(normal, viewMatrix).y + 0.4, 0.0, 1.0));'); };
  const ck = mat.customProgramCacheKey; mat.customProgramCacheKey = () => ck.call(mat) + 'rockgem' + [NK, M, o.gain, o.cave].join(); return mat;
}

// VERSION 2 (2026-12-25): two pictures of the same reef rock, each with its height map (Gemini, tools/bom2_skin.py): WALLS = pitted old limestone with coralline plates, TOPS = weathered ledge with rubble in its bowls.
// Laid on in world metres on exactly the spots where tools/bommie2_sculpt.py cut the same height map into the rock: a pit in the picture is a pit in the stone. One side read for most pixels; undersides wear the wall.
const W2 = 1.1, T2 = 1.3, NK2 = +(Q.get('b2n') || 0.8); let B2 = null;
const tex2 = () => { if (!B2) { const l = new THREE.TextureLoader(); B2 = ['w_c', 'w_n', 't_c', 't_n'].map((k) => { const t = l.load(`models/coral/bom2${k}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (k[2] === 'c') t.colorSpace = THREE.SRGBColorSpace; return t; }); } return B2; };
export const rockTops = () => tex2()[2];   // the broken coral wears it too (src/debris.js)
export function rockSkin2(mat) {
  const [wc, wn, tc, tn] = tex2(), ob = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => { ob && ob(sh, r); Object.assign(sh.uniforms, { rwC: { value: wc }, rwN: { value: wn }, rtC: { value: tc }, rtN: { value: tn } });
    sh.vertexShader = 'attribute vec2 aSh; varying vec3 vDetP; varying vec3 vDetN; varying vec2 vSh;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vDetP = (modelMatrix * vec4(position, 1.0)).xyz; vDetN = mat3(modelMatrix) * normal; vSh = aSh;`);
    sh.fragmentShader = 'uniform sampler2D rwC, rwN, rtC, rtN; varying vec3 vDetP; varying vec3 vDetN; varying vec2 vSh; vec3 rkB_; vec3 rkT_; float rkO_;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `
      { vec3 n_ = normalize(vDetN), w_ = pow(abs(n_), vec3(8.0)); w_ /= w_.x + w_.y + w_.z; w_ = max(w_ - 0.04, 0.0); w_ /= w_.x + w_.y + w_.z;
        vec3 q_ = vDetP / ${W2.toFixed(3)}, dx_ = dFdx(q_), dy_ = dFdy(q_), a_ = vec3(0.0), t_ = vec3(0.0), s_; float h_ = 0.0;
        if (w_.x > 0.0) { a_ += textureGrad(rwC, q_.zy, dx_.zy, dy_.zy).rgb * w_.x; s_ = textureGrad(rwN, q_.zy, dx_.zy, dy_.zy).rgb; t_.zy += (s_.xy * 2.0 - 1.0) * w_.x; h_ += s_.z * w_.x; }
        if (w_.z > 0.0) { a_ += textureGrad(rwC, q_.xy + 0.61, dx_.xy, dy_.xy).rgb * w_.z; s_ = textureGrad(rwN, q_.xy + 0.61, dx_.xy, dy_.xy).rgb; t_.xy += (s_.xy * 2.0 - 1.0) * w_.z; h_ += s_.z * w_.z; }
        if (w_.y > 0.0) { if (n_.y > 0.0) { const float K_ = ${(W2 / T2).toFixed(5)}; a_ += textureGrad(rtC, q_.xz * K_ + 0.37, dx_.xz * K_, dy_.xz * K_).rgb * w_.y; s_ = textureGrad(rtN, q_.xz * K_ + 0.37, dx_.xz * K_, dy_.xz * K_).rgb; }
          else { a_ += textureGrad(rwC, q_.xz + 0.37, dx_.xz, dy_.xz).rgb * w_.y; s_ = textureGrad(rwN, q_.xz + 0.37, dx_.xz, dy_.xz).rgb; } t_.xz += (s_.xy * 2.0 - 1.0) * w_.y; h_ += s_.z * w_.y; }
        rkT_ = t_; float d_ = 1.0 - h_; rkO_ = (0.20 + 0.80 * vSh.x) * (1.0 - 0.35 * d_ * d_) * mix(1.08, 0.78, vSh.y);   // open sky x the picture's own pits x the rock's own hollows
        a_ = pow(a_, vec3(0.86)) * mix(0.80, 0.50, w_.y * step(0.0, n_.y)); diffuseColor.rgb *= a_; rkB_ = a_; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 nw_ = inverseTransformDirection(normal, viewMatrix); normal = normalize((viewMatrix * vec4(normalize(nw_ + (rkT_ - nw_ * dot(rkT_, nw_)) * ${NK2.toFixed(3)}), 0.0)).xyz); }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
      { float k_ = 0.30 + 0.70 * rkO_; reflectedLight.directDiffuse *= k_; reflectedLight.directSpecular *= k_; reflectedLight.indirectDiffuse *= rkO_; reflectedLight.indirectSpecular *= rkO_; }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= rkB_ * rkO_ * (0.55 + 0.45 * clamp(inverseTransformDirection(normal, viewMatrix).y + 0.4, 0.0, 1.0));'); };
  const ck = mat.customProgramCacheKey; mat.customProgramCacheKey = () => ck.call(mat) + 'bom2' + NK2; return mat;
}
