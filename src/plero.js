// BUBBLE CORAL (Plerogyra), v255 (owner 2026-12-24: 'hyperrealistic, no procedural stuff', 'The look we are going for is translucent', 'Still dont look soft'). builds/plero254/ROUTE.md
// Sixteen REAL bubbles cut from one photo; each keeps its photographed skin AND its photographed light (the glow through the flesh is real), and stands in the tank the way up it stood in the
// photo (tools/bean_cut.py, tools/bean_pile.py). Here: only the shade the pile throws on itself (light traced through the flesh, vertex colour) and a satin sheen. One plain draw.
// Tried and dropped: a really see-through front layer (every edge behind it read as a hard shard; the real photo has none: its translucency is glow, not glass).
// ?plg=<brightness> ?pls=<shade strength 0-1>
export function pleroMaterial(THREE, underwater, geo, map, Q) {
  geo.setAttribute('aBub', geo.attributes.color); geo.deleteAttribute('color'); const f = (v) => (+v).toFixed(3), G = +(Q.get('plg') ?? 0.74), SH = +(Q.get('pls') ?? 1);
  map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 2; map.needsUpdate = true;
  const mat = underwater(new THREE.MeshStandardMaterial({ color: 0x0d0a0b, roughness: 0.55, metalness: 0 })), ob = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => { ob && ob(sh, r); sh.uniforms.tBub = { value: map };
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute vec4 aBub; varying vec4 vBub; varying vec3 vPlN; varying vec3 vPlW; varying vec2 vPlU;\nvoid main() {\n  vPlW = (modelMatrix * vec4(position, 1.0)).xyz; vBub = aBub; vPlU = uv; vPlN = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform sampler2D tBub; varying vec4 vBub; varying vec3 vPlN; varying vec3 vPlW; varying vec2 vPlU;\nvoid main() {')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { vec3 wn = normalize(vPlN), V = normalize(cameraPosition - vPlW), K = normalize(vec3(-0.35, 1.0, 0.45)); float nv = clamp(dot(wn, V), 0.0, 1.0), tone = floor(vBub.a * 8.0) / 7.0;
    float flat_ = fract(vBub.a * 8.0); vec3 c = texture2D(tBub, vPlU, 4.0 * (1.0 - smoothstep(0.25, 0.70, flat_))).rgb;   // on the side walls the photo is stretched: only its soft colour there, no rings
    float l = dot(vBub.rgb * vBub.rgb, vec3(0.3, 0.55, 0.15)), t = l / (l + 0.30) * 1.30;
    vec3 sh_ = mix(vec3(0.30, 0.120, 0.165), vec3(1.0), smoothstep(0.02, 1.0, t));      // in the pile's own shade the light has come through flesh: rosier, never black
    c *= mix(vec3(1.0), sh_, ${f(SH)}) * mix(vec3(1.03, 0.96, 0.95), vec3(0.98, 1.0, 1.04), tone) * (0.93 + 0.14 * tone);
    float thin = pow(1.0 - nv, 2.2), lit = smoothstep(0.03, 0.55, t), under = pow(clamp(0.5 - 0.5 * dot(wn, normalize(K + V * 0.2)), 0.0, 1.0), 1.3);
    c = mix(c, vec3(1.0, 0.70, 0.76) * (0.35 + 0.60 * t), 0.75 * thin * lit);                                                       // thin at the edge: it lights up, milky
    c += vec3(0.46, 0.165, 0.205) * under * lit * (1.0 - 0.4 * thin);                                                         // light that went in at the top comes out low on the far side, rosier for the trip
    c += vec3(0.075, 0.068, 0.070) * pow(clamp(dot(wn, normalize(K + V)), 0.0, 1.0), 7.0) * smoothstep(0.2, 0.8, t);
    if (vBub.a < 0.003) c = vec3(0.040, 0.030, 0.024);                                                                             // the stony foot
    totalEmissiveRadiance += c * ${f(G)}; }`); };
  mat.customProgramCacheKey = () => 'bean255m' + [G, SH].join('_'); return mat;
}
