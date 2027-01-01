// Water: the blue itself, light caustics, distance haze, the shimmering surface, drifting motes.
import * as THREE from 'three';
import { PHONE, PCF } from './phone.js';
// CORNER LIGHT (2026-12-22, the owner's own iPhone 11/XR speed test: reef hidden = 60 fps, all = 32-41 at 1000 x 420: the reef's PIXELS are the cost). Light patches, light wave, the reef
// field (cave dark, sun shadow) and the water's haze change slowly across a surface; the reef's triangles are a few pixels wide, so on phones they are worked out at the corners and blended.
// Not the sand (corners too far apart) and not the fish. ?vlit=0 = per pixel.
export const VLIT = { on: PHONE && /[?&]vlit=1/.test(location.search) };   // OFF again the same day: at a phone's own picture size (1200 x 504) the pieces' corners are as many as their pixels: 4.0 ms with, 3.1 without (P620, tools/mstest.mjs); it only pays on big sharp pictures
//   // an object: the phone's speed test compiles a few pieces both ways
// CHEAPER LIGHT ON PHONES (2026-12-22): (1) the mirror light from surroundings is computed for every pixel although the tank has no surroundings picture (result: 0): left out, same
// picture. (2) the gloss term's two square roots -> Hammon's fit of the same curve. ?fastlight=0 = three.js's own.
if (PHONE && !/[?&]fastlight=0/.test(location.search)) { const K = 'lights_physical_pars_fragment', C = THREE.ShaderChunk[K]; let s = C.replace(/#define RE_IndirectSpecular\s+RE_IndirectSpecular_Physical/, '');
  s = s.replace(/float V_GGX_SmithCorrelated\([^)]*\) \{[^}]*\}/, 'float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) { return 0.5 / max( mix( 2.0 * dotNL * dotNV, dotNL + dotNV, alpha ), EPSILON ); }'); s = s.replace('reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', `{ vec3 h_ = normalize( directLight.direction + geometryViewDir ); float nh_ = saturate( dot( geometryNormal, h_ ) ), lh_ = saturate( dot( directLight.direction, h_ ) ), a_ = material.roughness * material.roughness, a2_ = a_ * a_, d_ = nh_ * nh_ * ( a2_ - 1.0 ) + 1.00001;
    reflectedLight.directSpecular += irradiance * material.specularColor * ( RECIPROCAL_PI * a2_ / ( d_ * d_ * max( 0.1, lh_ * lh_ ) * ( a_ * 4.0 + 2.0 ) ) ); }`); window.FASTGLOSS = s.includes('a_ * 4.0 + 2.0');
  THREE.ShaderChunk[K] = s; window.FASTLIGHT = [s.indexOf('#define RE_IndirectSpecular') < 0, /0\.5 \/ max\( mix/.test(s)]; }

// COMPUTER (2026-12-23): three.js's mirror light from surroundings; the tank has no surroundings picture, so it is 0 x a lot of work at every pixel
if (PCF('ibl')) { const K = 'lights_physical_pars_fragment'; THREE.ShaderChunk[K] = THREE.ShaderChunk[K].replace(/#define RE_IndirectSpecular\s+RE_IndirectSpecular_Physical/, ''); }
const FISHFIX_S = typeof location === 'undefined' || new URLSearchParams(location.search).get('fishfix') !== '0';   // src/fish.js FISHFIX
const SPINE_N = typeof matchMedia !== 'undefined' && (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || matchMedia('(pointer: coarse)').matches) ? 4 : 8;   // steps along the fish's backbone per vertex; 4 on phones (2026-12-22; midpoint rule, ~0.002 body lengths apart)
// ONE LIGHT FOR THE WHOLE SCENE + ONE FILM FINISH (2026-12-28, owner: 'things look blown out, way too bright, or cartoonish ... it has to look aaa quality - the lights, shadows, colors'). WHY it looked like a cartoon:
// every surface had been solved to an even brightness on its own (colour by rank, a lamp that travels with the lens, a cap on highlights, shade tinted back to the paint), so no place was brighter or darker than another
// and a coral's top was as bright as its foot. sceneLight() lays one light over the finished colours: a slanting sun with a lit and a shaded side, wide soft pools of sun with dusk between them, less light near the ground.
// ?key=0 = off, ?key=strength,form,pool,low ; ?film=0 = the old finish, ?film=exposure,contrast,saturation,highlight fade
const LQ_ = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new Map(), LIT2 = typeof window !== 'undefined' && (window.REEF2 || window.WRECK || /[?&]v2=1/.test(LQ_.toString())), lq = (k, d) => (LQ_.get(k) || d).split(',').map(Number);
export const CALM = new URLSearchParams(typeof location === 'undefined' ? '' : location.search).get('calm') !== '0';   // no glare, see rollGLSL
export const LIGHT43 = LIT2 && LQ_.get('key') !== '0';
if (LIT2 && LQ_.get('film') !== '0') { const F = lq('film', window.WRECK ? '1.05,1.03,0.96,0.28' : '1.28,1.04,0.97,0.26').map((v) => v.toFixed(4)), K = 'tonemapping_pars_fragment';
  THREE.ShaderChunk[K] = THREE.ShaderChunk[K].replace('vec3 NeutralToneMapping( vec3 color ) {', `vec3 NeutralToneMapping( vec3 color ) {
${PHONE || Math.abs(F[1] - 1) < 0.04 ? `	{ float l_ = dot(color, vec3(0.2126, 0.7152, 0.0722)); color = max(mix(vec3(l_), color, ${F[2]} * (1.0 - ${F[3]} * clamp(max(color.r, max(color.g, color.b)) * 1.18 - 0.30, 0.0, 1.0))), 0.0) * ${F[0]}; }` : `	{ float l_ = max(dot(color, vec3(0.2126, 0.7152, 0.0722)), 1e-5), m_ = ${Math.abs(F[1] - 1) < 0.04 ? 'l_' : PHONE ? `l_ * (1.0 + ${((F[1] - 1) * 2.5).toFixed(4)} * (l_ - 0.12) / (l_ + 0.12))` : `0.12 * pow(l_ / 0.12, ${F[1]})`} * ${F[0]}; float b_ = max(color.r, max(color.g, color.b)), s_ = ${F[2]} * (1.0 - ${F[3]} * smoothstep(0.25, 1.1, b_)); color = max(mix(vec3(l_), color, s_), 0.0) * (m_ / l_); }`}   // film: a little contrast round the middle, and strong bright colours lose some strength the way film does`); }
// FISH KEEP THEIR OWN COLOUR in bright light (fish fix 2026-12-28: under the top light yellow went peach, orange salmon, the firefish burnt white). Two causes: the tone curve bleaches anything over ~0.8, and the film look above takes up to 30 % of the colour out of bright things. Here: the peak is eased under the bleaching point with its hue kept, and the film's own fade is undone. ?fishpure=0 = off
export const pure = (m) => { if (!m || m.userData.pure || LQ_.get('fishpure') === '0') return; m.userData.pure = 1; const F = LIT2 && LQ_.get('film') !== '0' ? lq('film', window.WRECK ? '1.05,1.03,0.96,0.28' : '1.28,1.04,0.97,0.26') : null, o = m.onBeforeCompile, k = m.customProgramCacheKey.bind(m), old = !FISHFIX_S, PV = lq('pure', '0.42,0.73,0.5,0.34').map((v) => v.toFixed(4));
  m.onBeforeCompile = (sh, r) => { o.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', `{ float q_ = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)); ${old ? 'if (q_ > 0.34) gl_FragColor.rgb *= (0.34 + 0.34 * (1.0 - exp(-(q_ - 0.34) / 0.34))) / q_;' : `gl_FragColor.rgb *= ${PV[2]} + (1.0 - ${PV[2]}) * smoothstep(0.02, ${PV[3]}, q_); if (q_ > ${PV[0]}) gl_FragColor.rgb *= (${PV[0]} + (${PV[1]} - ${PV[0]}) * (1.0 - exp(-(q_ - ${PV[0]}) / (${PV[1]} - ${PV[0]})))) / q_;` /* POP (owner 2026-12-28: 'remember there is a lighting effect to make the fish pop'): the easing alone cost a quarter of the back / belly contrast (tools/fishpop.py); so the peak sits higher and the shaded side goes deeper. ?pure=knee,peak,shade,upTo */}
    ${F && !old ? `q_ = min(q_, ${old ? '0.68' : PV[1]}) * 1.12; float l_ = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722)); gl_FragColor.rgb = max(mix(vec3(l_), gl_FragColor.rgb, 1.0 / (${F[2].toFixed(4)} * (1.0 - ${F[3].toFixed(4)} * clamp(q_ * 1.18 - 0.30, 0.0, 1.0)))), 0.0);` : ''} }\n#include <tonemapping_fragment>`); };
  m.customProgramCacheKey = () => k() + 'pure'; };
export const TOPB = typeof window !== 'undefined' && (window.REEF2 || window.DIVE || /[?&]v2=1/.test(location.search)) ? '0.4' : '0.0';   // how much of the back's rim light the belly's edge gets from the sand (2026-12-31)
export const U = { uKey: { value: new THREE.Vector4(...(LIGHT43 ? lq('key', window.WRECK ? '1,0.38,0.18,0.06' : '1,0.38,0.32,0.08') : [0, 0, 0, 0])) },   // sceneLight(): strength, form (lit / shaded side), pools, less light near the ground
  uFocus: { value: new THREE.Vector4() }, tFocus: { value: null },   /* soft background, src/softfocus.js: where the fade to it starts and ends (m), 1 / picture size */
  uTime: { value: 0 }, uPrismOn: { value: 1 },
  uCaustic: { value: null },
  uFogK: { value: 0.047 },
  uCurt: { value: new THREE.Vector3(1e4, 3, 0) },   // BLUE CURTAIN (BEAUTY.md round 8 move 3): x = distance where the haze starts (camera to the reef's far edge), y = fade length (m), z = on
  uSurf: { value: 16 },
  uNight: { value: 0 }, uMood: { value: new THREE.Vector2() },   // MOODS (2026-12-24, owner: 'maybe you can add some more. only if they are stunning'): x = golden hour (low warm sun over teal water), y = moonlight (night with deep blue water instead of black)
  uGreen: { value: 0 },   // GREEN WATER (owner 2026-11-24: "make that greenish background color part of the color cycle"): 0 = blue, 1 = his recording's light blue over teal green (main.js drives it)   // BLUE <-> BLACK CYCLE (owner 2026-11-18): 0 = the measured blue water, 1 = pitch black (main.js drives it)
  uCGrade: { value: new THREE.Vector4(...(LIGHT43 && !window.WRECK ? [1.7, 1.32, 0.25, 1] : [2.1, 1.45, 0.5, 1])) },   // coral grade (coralGrade below); main.js setGrade()
  // REEF DARKNESS (PRETTY.md move 2): how much open water each point of the room sees, baked at boot from the placed colonies,
  // the bommie and the sand (world.js bakeDarkness). x = strength (0 = off), y = curve power. Outside the box: fully open.
  uDark: { value: (() => { const t = new THREE.Data3DTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, 1); t.format = THREE.RGBAFormat; t.unpackAlignment = 1; t.needsUpdate = true; return t; })() },
  // CORAL GLOW (BEAUTY.md move 2): x = backscatter rim (light scattered back out of the tissue at the silhouette, bright edges
  // against the blue as in the video), y = soft wet sheen from the light above, z = card rim (far cards: their soft alpha edge).
  // ?glow=rim,sheen,card ; ?glow=0 off. Corals only; added after the grade, before the reef darkness and the water.
  uCGlow: { value: new THREE.Vector3(0.9, 0.35, 0.6) },
  uSchFill: { value: +(new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('schfill') ?? 0.35) },   // front light on the school (src/school.js)
  uDrama: { value: new THREE.Vector4(...(((q) => q === '0' ? [1, 1, 0, 0] : (q || ((typeof window !== 'undefined' && (window.REEF2 || window.DIVE || /[?&]v2=1/.test(location.search))) ? '0.6,1.1,0.6' /* 2026-12-31, owner: 'too strong, they all have dark underbellies. i want a nice effect' (was 0.12,1.25,0.95) */ : '0.3,1.12,0.55')).split(',').map(Number))(new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('drama'))).slice(0, 3), new URLSearchParams(typeof location !== 'undefined' ? location.search : '').has('dramadbg') ? 2 : 1) },   // FISH TOP LIGHT (owner 2026-11-22: the video's fish have 'dramatic lighting'): belly k, back k, back rim; ?drama=0 off
  uSoft: { value: new THREE.Vector3(...((new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('soft') || ((typeof window !== 'undefined' && (window.REEF2 || /[?&]v2=1/.test(location.search))) ? '0.32,0.74,0.62' : (typeof window !== 'undefined' && window.DIVE) ? '0.26,0.64,0.58' : '0.42,0.92,0.58')).split(',').map(Number))) },   // highlight roll-off start, ceiling; shade kept in a scan coral's hollows. ?soft=9,10,1 = as before
  uTone: { value: new THREE.Vector2(+(new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('tone') || (PHONE && LIGHT43 && !window.WRECK && LQ_.get('film') !== '0' ? 1.19 : (window.REEF2 ? 1.12 : 1.22))), +(new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('tonep') || 0.045)) },   // SCENE CONTRAST (BEAUTY round 23, 2026-11-22): framecheck on every view: blacks too grey (p5 0.09 vs video 0.05), whites too dim (p95 0.66 vs 0.80), reef contrast 0.20 vs 0.26. Log-luminance contrast x uTone.x round a mid grey (linear 0.16), on everything but fish and the open water, BEFORE the fog (the blue stays as it is). ?tone=1 = off
  uDarkMin: { value: new THREE.Vector3(-1e4, -1e4, -1e4) }, uDarkSize: { value: new THREE.Vector3(1, 1, 1) }, uSunK: { value: 0 },   // STATIC SUN SHADOW (world.js bakeDarkness, channel g): share of the sun a fully shaded point loses; 0 = off
  uDarkK: { value: new THREE.Vector2(0, 1) },
  uCaveT: { value: 0 },   // the cave's second opening (Reef Room 2): how deep in it lies, m; 0 = closed at the back
  uCave: { value: new THREE.Vector4(0, 0, 0, 0) }, uCaveN: { value: new THREE.Vector4(0, 1, 9, 1) },   // light in the cave (world.js bakeDarkness): mouth x, light height, z, strength; way out x, z, roof height, half width
  // LIGHT WAVE (owner 2026-11-24: "there is a cool wavy lighting that passes through the whole tank constantly in the original video i think it's
  // too intense but can we replicate a slightly version of that?" -> "Let's do 3/4 strength"): broad soft bands of sunlight drifting through the
  // tank, on everything in the light (sand, rock, corals, anemones, fish), none in the cave. x = strength, y = period s, z = band length m.
  // Video (ref/reference.mp4, pan taken out, blurred): per-spot swing 6.7 % (std/mean), change over 0.3 s 2.1-2.6 %; here 3/4 of that.
  // ?wave=strength,period,length ; ?wave=0 off.
  // LIGHT PATCHES (2026-11-24, owner: the net 'looks like a wiggly spider web. look at the video again. i want THAT'): measured on his
  // recording with the still scene taken out (time-mean subtracted, x6): soft blurry bright patches ~0.4-0.5 of a fish long (~15-20 cm here),
  // sparse, forming and fading within a fraction of a second as they slide; light only. x = tiles per metre (tile 0.77 m, patches ~8-15 cm), y = speed factor,
  // z = strength, w = threshold (higher = sparser). ?causnet=scale,speed,strength,threshold
  uCausReef: { value: 1.3 },   // v142 'Reef light' slider (owner 2026-11-24: 'i want it brighter just give me an adjuster for the coral the floor is fine'): light patches x this on rock + corals; sand floor and fish untouched. main.js slider, remembered per viewer
  uCausN: { value: new THREE.Vector4(...((q) => (q || '1.3,1,0.42,0.3')   /* v143 threshold 0.13 -> 0.3: as few patches as his recording (bright share 4.3 % vs 4.2 %, tools/lightpatch.mjs); v141 (owner 2026-11-24: 'growing on me ... make it just a little bit even brighter'): strength 0.35 -> 0.42 (x1.2) */.split(',').map(Number))(new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('causnet'))) },
  uWave: { value: new THREE.Vector3(...(((q) => q === '0' ? [0, 6, 3.5] : (q || '0,6,3.5').split(',').map(Number))   /* off by default: the video's light is the fine net (uCausN), not broad bands */(new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('wave')))) },
};
const POOL = (() => { const q = typeof location !== 'undefined' && new URLSearchParams(location.search).get('light'); if (!q || q === '0') return null; const v = q === '1' ? [11.0, 9.4, 2.2, 2.2, 0.42, 1.55] : q.split(/[,:]/).map(Number); return v.map((x) => x.toFixed(3)); })();   // centre x, z, half widths, share of light outside, inside
const CAUS_B = ((q) => (q || '0.7,0.35,0.6').split(',').map(Number))(typeof location !== 'undefined' ? new URLSearchParams(location.search).get('causboil') : null);   // light patches fading in place (v143): one fade cycle (s), how much its timing differs from spot to spot, patch edge softness (was 0.32 = hard-edged 'spotlights')
export const darkUniforms = (u) => { u.uCGlow = U.uCGlow; u.uDark = U.uDark; u.uDarkMin = U.uDarkMin; u.uDarkSize = U.uDarkSize; u.uDarkK = U.uDarkK; u.uCave = U.uCave; u.uCaveT = U.uCaveT; u.uCaveN = U.uCaveN; u.uSunK = U.uSunK; u.uNight = U.uNight; u.uGreen = U.uGreen; u.uMood = U.uMood; u.uKey = U.uKey; };

// HEX TILING (2026-12-03, owner: 'way too repetitive it looks like a grid' on the photo-tile skins of 2026-12-02): a tiled photo read on
// a fixed grid repeats the same picture every tile. hexTex reads it on a triangle grid instead: each grid vertex gets its own random
// offset + turn, the three nearest are blended by barycentric weight^HEXP, mip level from the true derivatives (textureGrad, no seams).
// No fixed rows or columns remain (Mikkelsen 2022, 'Practical Real-Time Hex-Tiling'). 3 reads instead of 1. ?hex=0 = the old grid read.
export const HEX_ON = !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('hex') === '0');
//
const HQ_ = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new Map();
export const HEX_GLSL = /* glsl */`
#define HEXK ${(+(HQ_.get('hexk') || 3.464)).toFixed(3)}
#define HEXP ${(+(HQ_.get('hexp') || 4)).toFixed(3)}
vec2 hxH_(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
vec4 hxS_(sampler2D t, vec2 uv, vec2 dx, vec2 dy, vec2 v) { vec2 h = hxH_(v); float a = h.x * 6.2831853 + h.y; mat2 R = mat2(cos(a), sin(a), -sin(a), cos(a));
  return textureGrad(t, R * uv + h * 7.31, R * dx, R * dy); }
vec4 hexTex(sampler2D t, vec2 uv) {
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  vec2 sk = mat2(1.0, 0.0, -0.57735027, 1.15470054) * (uv * HEXK);
  vec2 b = floor(sk); vec3 f = vec3(fract(sk), 0.0); f.z = 1.0 - f.x - f.y;
  float s = step(0.0, -f.z), s2 = 2.0 * s - 1.0;
  vec3 w = vec3(-f.z * s2, s - f.y * s2, s - f.x * s2);
  w = pow(max(w, 0.0), vec3(HEXP)); w /= max(dot(w, vec3(1.0)), 1e-6);
${PHONE && !/[?&]fasthex=0/.test(typeof location !== 'undefined' ? location.search : '') ? `  w = max(w - 0.06, 0.0); w /= w.x + w.y + w.z; vec4 o_ = vec4(0.0);   // phones: a tile weighing under 6 % is not read
  if (w.x > 0.0) o_ += hxS_(t, uv, dx, dy, b + vec2(s, s)) * w.x; if (w.y > 0.0) o_ += hxS_(t, uv, dx, dy, b + vec2(s, 1.0 - s)) * w.y; if (w.z > 0.0) o_ += hxS_(t, uv, dx, dy, b + vec2(1.0 - s, s)) * w.z; return o_;` : ''}
  return hxS_(t, uv, dx, dy, b + vec2(s, s)) * w.x + hxS_(t, uv, dx, dy, b + vec2(s, 1.0 - s)) * w.y + hxS_(t, uv, dx, dy, b + vec2(1.0 - s, s)) * w.z;
}`;
// THE WRECK's own water (owner 2026-12-27: 'make the lighting like the Gemini image'): colours read off ref/pics/wreck/side.png. Text only goes into the shaders on that page: Reef Room 2's stay letter for letter the same.
// THE ROUND OF MOODS, one table for both tanks (2027-01-01): [second, green, gold, night, moon]; between two rows everything eases
export const DAY = [[0, 0, 0, 0, 0], [45, 0, 0, 0, 0], [75, 1, 0, 0, 0], [195, 1, 0, 0, 0], [225, 0, 1, 0, 0], [275, 0, 1, 0, 0], [310, 0, 0, 1, 1], [360, 0, 0, 1, 1], [385, 0, 0, 1, 0], [440, 0, 0, 1, 0], [475, 0, 0, 0, 0]];
export const moodAt = (s) => { let i = 1; while (i < DAY.length - 1 && DAY[i][0] < s) i++; const a = DAY[i - 1], b = DAY[i], x = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))), e = x * x * (3 - 2 * x); return [1, 2, 3, 4].map((k) => a[k] + (b[k] - a[k]) * e); };
const WK = typeof window !== 'undefined' && !!window.WRECK, DV = WK && !!window.DIVE && !/[?&]veil=1/.test(location.search), HU = DV ? ((new URLSearchParams(location.search)).get('hull') || '0.75,0.62,0.09,0.55').split(',').map(Number) : null;   // HU: light in the hull = through the deck, through the side, base, share of haze taken off the dark.   // DV = The Reef Wreck: clear water, full colour (owner 2026-12-27: 'blurry, washed out lighting'); ?veil=1 = the Wreck's look
// sceneLight() only multiplies and changes softly over decimetres, so where shapes are fine enough it is worked out per corner, not per point: phones (inside vVA) and the Wreck's ship and corals (vSL, with the water's own absorption)
const SCENE_GLSL = `uniform vec4 uKey;
vec2 wave_(vec2 x) { x = abs(fract(x * 0.1591549 + 0.25) * 2.0 - 1.0); return 1.0 - 2.0 * x * x * (3.0 - 2.0 * x); }   // a sine near enough, at a fraction of its price
vec3 sceneLight(vec3 c, vec3 p, vec3 n, float fish, float t, float far) {
  if (uKey.x <= 0.0) return c;
  const vec3 S = ${WK ? 'vec3(0.2402, 0.8234, 0.5146)' : 'vec3(0.4303, 0.8605, 0.2718)'};   // where the sun stands: the same slant as the shadows
  float w = clamp(dot(n, S) * 0.5 + 0.5, 0.0, 1.0), up = n.y * 0.5 + 0.5; w = w * w * (3.0 - 2.0 * w);
  vec2 q = (p.xz - p.y * S.xz / S.y)${WK ? ' * 0.55' : ''};                                        // where this ray of sun came through the surface
  vec2 a2 = wave_(q * vec2(1.05, 1.21) + vec2(1.5, 1.3) * wave_(q.yx * vec2(0.62, 0.71) + t * vec2(0.050, -0.043)) + vec2(0.4, 2.1)); float a = a2.x + a2.y${WK ? '' : ' + 0.45 * wave_(vec2((q.x - q.y) * 2.3 + t * 0.07)).x'};
  float pool = smoothstep(-1.0, 1.5, a);                                   // wide soft pools, 2-3 m, that wander very slowly
  float k = mix(1.0, mix(0.42, 1.22, w), uKey.y * (1.0 - 0.45 * fish)) * mix(1.0, mix(0.45, 1.30, pool), uKey.z * (1.0 - 0.55 * fish)) * (1.0 - uKey.w * (1.0 - fish) * (1.0 - smoothstep(0.0, 1.5, p.y))) * mix(1.0, mix(${WK ? '0.92' : '0.82'}, 1.0, smoothstep(0.7, 2.6, far)), 1.0 - fish);   // what stands right under the lens sinks into shade, so the eye goes past it to the fish
  float lit = clamp(w * pool * 1.6, 0.0, 1.0);
  vec3 tint = mix(vec3(0.90, 0.99, 1.06), ${WK ? 'vec3(1.04, 1.0, 0.95)' : 'vec3(1.03, 1.0, 0.96)'}, lit);     // sun a little warm, shade a little cool
  return c * mix(vec3(1.0), k * tint, uKey.x * (1.0 - 0.65 * uNight));
}`;
export const WATER_GLSL = (PHONE && !/[?&]onedark=0/.test(location.search) ? '#define REEF_ONE_READ\n' : PCF('dark') ? '#define REEF_SAME_READ\n' : '') + /* glsl */`
// CORAL GRADE (owner 2026-11-12, TASTE 36): corals only, never fish. "pink should still be pinker, dark should be darker,
// green should be brighter and greener". Linear light, before the water. uCGrade: x saturation, y contrast power about
// mid grey (darks darker, lights lighter), z green boost, w on (0 on solo / tool pages, so solves and card atlases stay raw).
uniform vec4 uCGrade; uniform vec3 uCGlow;
// CORAL GLOW (BEAUTY.md move 2), mesh corals: N = world normal, V = toward the eye, ndv = |N.V|. ~12 ALU ops, no reads.
vec3 coralGlow(vec3 c, vec3 N, vec3 V, float ndv) {
  float L = dot(c, vec3(0.2126, 0.7152, 0.0722)), top = 0.55 + 0.45 * N.y;
  float ir_ = 1.0 - ndv, rim = ir_ * ir_ * ir_ * top;
  c += (c * 1.6 + vec3(0.05, 0.09, 0.16)) * uCGlow.x * rim;               // backscatter: the tissue's own colour, lifted at the edge
  vec3 H = normalize(V + normalize(V + vec3(0.0, 1.2, 0.0)));            // key light from above the viewer (the tank's top light)
  float g2_ = max(dot(N, H), 0.0); g2_ *= g2_; g2_ *= g2_; g2_ *= g2_; c += vec3(0.75, 0.88, 1.0) * uCGlow.y * (g2_ * g2_ * g2_) * (0.25 + L);   // soft wet sheen, never chrome
  return c;
}
vec3 coralGrade(vec3 c) {
  if (uCGrade.w < 0.5) return c;
  const vec3 Y_ = vec3(0.2126, 0.7152, 0.0722);
  float L = max(dot(c, Y_), 1e-5), Lc = 0.18 * pow(L / 0.18, uCGrade.y);
  c *= Lc / L;
  float g = clamp((c.g - max(c.r, c.b)) / max(c.g, 1e-4) * 3.0, 0.0, 1.0);   // green share
  float p = clamp((c.r - c.g) / max(c.r, 1e-4) * 2.0, 0.0, 1.0);              // pink / red share
  c = mix(vec3(Lc), c, uCGrade.x * (1.0 + 0.4 * g + 0.25 * p));
  c *= 1.0 + uCGrade.z * g;
  return max(c, 0.0);
}
// The water, MEASURED from the reference (PRETTY.md move 1; ref/frames/t3 + t16, open-water column x 520-760): sRGB
// (9,30,97) at the reef line -> (17,52,206) at the top of the frame (~20 deg up), a near-linear ramp; values here are linear
// and divided by the 1.12 exposure. Below the horizon it sinks to navy, so the far floor and far reef read dark behind the corals.
uniform float uNight; uniform float uGreen; uniform vec2 uMood;
// REAL NIGHT (v249, owner 2026-12-23: 'Let's make a real night'). Before, only the water went black and the reef stayed lit as by day. Now the light on everything sinks to faint blue moonlight from
// above, and living corals show their fluorescence: many real corals carry proteins that take up blue light and give back green, cyan, orange or red. Each spot glows in the family of its OWN daylight
// colour, with its own daylight pattern (polyps, ridges, tips), never in a hollow. ~25 sums, no picture reads; nothing by day. fl = 1 coral, 0 rock / sand / shell / fish. k = how much of its colour a thing keeps.
vec3 nightLight(vec3 c, float up, float fl, float k) {
  if (uMood.x > 0.001) c *= mix(vec3(1.0), ${LIGHT43 ? 'vec3(1.24, 0.96, 0.70)' : 'vec3(1.42, 0.98, 0.60)'} * (0.66 + 0.46 * clamp(up * 0.6 + 0.4, 0.0, 1.0)), uMood.x);   // golden hour: low warm sun, cooler and darker underneath
  if (uNight <= 0.001) return c;
  float n = uNight * uNight * (3.0 - 2.0 * uNight), L = dot(c, vec3(0.2126, 0.7152, 0.0722)), mx = max(c.r, max(c.g, c.b)) + 1e-4;
  vec3 moon = mix(vec3(L), c, k) * vec3(0.17, 0.235, 0.37) * (0.42 + 0.58 * clamp(up * 0.7 + 0.4, 0.0, 1.0)), e = c / mx;
  if (k > 0.6) moon = moon * (2.3 + 0.9 * uMood.y) + (vec3(L) * 0.6 + c * 0.4) * vec3(0.22, 0.32, 0.46) * smoothstep(0.1, 0.95, up);   // FISH AT NIGHT (owner 2026-12-24: 'too boring because fish not so visible'): brighter, their backs edged by the moon
  else moon *= 1.0 + 0.7 * uMood.y;
  if (fl > 0.0) {
    float g_ = smoothstep(0.02, 0.22, e.g - max(e.r, e.b)), b_ = smoothstep(0.0, 0.2, e.b - e.r) * (1.0 - g_), r_ = smoothstep(0.34, 0.62, e.r - e.g), p_ = r_ * smoothstep(-0.12, 0.2, e.b - e.g), t_ = max(0.0, 1.0 - g_ - b_ - r_);
    vec3 w = g_ * vec3(0.10, 1.0, 0.28) + b_ * vec3(0.05, 0.62, 1.0) + (r_ - p_) * vec3(1.0, 0.24, 0.05) + p_ * vec3(1.0, 0.16, 0.62) + t_ * vec3(0.16, 0.72, 0.42) * 0.42;
    float s = L / (L + 0.22); moon += w * fl * (1.15 * s * s + 0.10 * s) * (1.0 - 0.45 * uMood.y);
  }
  return mix(c, moon, n);
}
${SCENE_GLSL}
vec3 waterColor(vec3 d) {
${WK ? '  vec3 ship_;\n' : ''}${WK ? `  { vec3 h_ = vec3(0.0010, 0.076, 0.270), m_ = vec3(0.008, 0.170, 0.450), t_ = vec3(0.085, 0.330, 0.530), z_ = vec3(0.34, 0.66, 0.80); float y_ = d.y;
    ship_ = y_ < 0.0 ? mix(h_, vec3(0.012, 0.140, 0.260), smoothstep(0.0, -0.35, y_)) : y_ < 0.26 ? mix(h_, m_, smoothstep(0.0, 0.26, y_)) : y_ < 0.5 ? mix(m_, t_, smoothstep(0.26, 0.5, y_)) : mix(t_, z_, smoothstep(0.5, 0.95, y_)); }
${DV ? '' : '  if (uMood.x <= 0.0 && uNight <= 0.0 && uGreen <= 0.4201) return ship_;   // the blue stage: the approved water, unchanged\n'}` : ''}  vec3 deep = vec3(0.0009, 0.0045, 0.040);
  // GREEN stage MEASURED from the owner's recording of the video (2026-11-24, median over 6 s, fish gone; same sRGB -> linear / 1.12 rule):
  // reef line (70,136,133) teal green, mid (93,157,193), top (113,172,243) light blue
  vec3 hor  = mix(vec3(0.0025, 0.0116, 0.106), vec3(0.0546, 0.2196, 0.2098), uGreen);
  vec3 a20  = mix(vec3(0.0050, 0.0306, 0.550), vec3(0.1470, 0.3680, 0.8000), uGreen);   // (our frame's top is ~20 deg up = this stop: the recording's top colour lands there)
  vec3 up   = mix(vec3(0.0110, 0.0560, 0.800), vec3(0.2000, 0.4500, 0.9000), uGreen);
  ${LIGHT43 ? 'hor = mix(vec3(0.0022, 0.0122, 0.092), ' + (CALM ? 'vec3(0.0060, 0.0780, 0.0820)' : 'vec3(0.044, 0.184, 0.182)') + ', uGreen); a20 = mix(vec3(0.0048, 0.0350, 0.450), ' + (CALM ? 'vec3(0.0120, 0.1300, 0.3300)' : 'vec3(0.118, 0.325, 0.650)') + ', uGreen); up = mix(vec3(0.0130, 0.0740, 0.660), ' + (CALM ? 'vec3(0.0280, 0.2050, 0.5600)' : 'vec3(0.180, 0.430, 0.810)') + ', uGreen);   // 2027-01-01 (owner: "we lost the different backgrounds"): most of the way back to the recording; the light on things is untouched\n' : ''}
  vec3 c = d.y < 0.25 ? mix(hor, a20, smoothstep(-0.02, 0.25, d.y)) : mix(a20, up, smoothstep(0.25, 0.95, d.y));
${WK ? '  float gs_ = ' + (DV ? 'uGreen' : 'clamp((uGreen - 0.42) / 0.58, 0.0, 1.0)') + '; c = mix(ship_, c, gs_); hor = mix(ship_, hor, gs_);   // The Reef Wreck: blue stage = the ship\'s own water, then Room 2\'s moods\n' : ''}  if (uMood.x > 0.001) { vec3 lo_ = vec3(0.006, 0.052, 0.088), mi_ = ${CALM ? 'vec3(0.170, 0.062, 0.070)' : 'vec3(0.250, 0.125, 0.105)'}, hi_ = ${CALM ? 'vec3(0.560, 0.190, 0.034)' : LIGHT43 ? 'vec3(0.880, 0.385, 0.100)' : 'vec3(1.150, 0.470, 0.090)'}, g_ = mix(mix(lo_, mi_, smoothstep(-0.12, 0.42, d.y)), hi_, smoothstep(0.05, 0.58, d.y)); hor = mix(hor, mix(lo_, mi_, 0.126), uMood.x); c = mix(c, g_, uMood.x); }   // sunset seen from below: deep teal, dusky rose, amber (never through khaki)
  vec3 moon_ = mix(vec3(0.0010, 0.0052, 0.0170), vec3(0.0085, 0.0420, 0.1050), smoothstep(0.0, 0.55, d.y)) * uMood.y * uNight;
  return moon_ + (d.y < 0.0 ? hor : c) * (1.0 - uNight);   // owner 2026-11-18 ("still something on the horizon. no reason for this"): below the horizon the water stays the horizon colour; the old sink to navy ('deep', kept above for reference) drew a dark band between the faded floor and the sky
}
// LIGHT IN THE CAVE (2026-12-22, owner: 'make the shading in the cave look better'): it was one flat black hole with a cut-out edge. Its light comes in through the mouth: walls and
// floor that face the mouth catch it, it thins out with depth, the back stays black. Rock, sand and fish all take it from here, so nothing glows or floats.
uniform vec4 uCave; uniform vec4 uCaveN; uniform float uCaveT;
float caveDepth(vec3 p) { return -dot(p.xz - uCave.xz, uCaveN.xy); }
float caveM(vec3 p) { if (uCave.w <= 0.0) return 0.0; float d = caveDepth(p), l = dot(p.xz - uCave.xz, vec2(-uCaveN.y, uCaveN.x)); return smoothstep(-0.26, 0.04, d) * (uCaveT > 0.0 ? 1.0 - smoothstep(uCaveT - 0.04, uCaveT + 0.26, d) : 1.0 - smoothstep(1.4, 1.7, d)) * (1.0 - smoothstep(uCaveN.w, uCaveN.w + 0.2, abs(l))); }
float caveFade(vec3 p) { float d = max(caveDepth(p) + 0.16, 0.0) / 0.25; float k = pow(1.0 + d * d, -1.5); if (uCaveT > 0.0) { d = max(uCaveT - caveDepth(p) + 0.16, 0.0) / 0.25; k = max(max(k, pow(1.0 + d * d, -1.5)), 0.16); } return k; }   // 2026-12-22 owner 'way too light inside the cave': the fall-off starts at the lip, not inside (was depth 0, /0.3)
vec3 caveB(vec3 p, vec3 n) { float d = max(uCaveT - caveDepth(p) + 0.16, 0.0) / 0.25, k = pow(1.0 + d * d, -1.5); vec2 o = uCave.xz - uCaveN.xy * uCaveT; vec3 t = vec3(o.x - uCaveN.x * 0.25, uCave.y, o.y - uCaveN.y * 0.25) - p; float a = clamp((dot(n, normalize(t)) + 0.3) / 1.3, 0.0, 1.0), b = max(0.0, dot(n, normalize(vec3(-uCaveN.x, -0.9, -uCaveN.y)))); return uCave.w * (k * (0.10 + 0.90 * a * a) * vec3(0.92, 0.98, 1.0) + 0.30 * k * b * vec3(1.0, 0.95, 0.85) + 0.035); }   // in through the back door
vec3 caveL(vec3 p, vec3 n) { vec3 t = vec3(uCave.x + uCaveN.x * 0.25, uCave.y, uCave.z + uCaveN.y * 0.25) - p; float k = caveFade(p), a = clamp((dot(n, normalize(t)) + 0.3) / 1.3, 0.0, 1.0), b = max(0.0, dot(n, normalize(vec3(uCaveN.x, -0.9, uCaveN.y)))); return uCave.w * (k * (0.10 + 0.90 * a * a) * vec3(1.0, 0.97, 0.92) + 0.30 * k * b * vec3(1.0, 0.95, 0.85) + 0.020) + (uCaveT > 0.0 ? caveB(p, n) : vec3(0.0)); }   // light in through the mouth (soft wrap), its bounce off the pale sand onto the roof, and a breath of light at the back so the colours never end in a flat black hole
uniform highp sampler3D uDark; uniform vec3 uDarkMin; uniform vec3 uDarkSize; uniform vec2 uDarkK; uniform float uSunK;
#ifdef REEF_ONE_READ
// PHONES (2026-12-22): the reef field (open water, sun) was read 5 times a pixel at five nearly equal points; one read, 0.25 m off the surface, serves all.
vec2 gDk_ = vec2(-1.0);
#ifdef REEF_VLIT_F
vec2 darkRG(vec3 p, vec3 n) { return vVL.yz; }
#else
vec2 darkRG(vec3 p, vec3 n) { if (gDk_.x < 0.0) { vec3 q = (p + n * 0.25 - uDarkMin) / uDarkSize; gDk_ = (any(lessThan(q, vec3(0.0))) || any(greaterThan(q, vec3(1.0)))) ? vec2(1.0) : texture(uDark, q).rg; } return gDk_; }
#endif
float reefSun(vec3 p, vec3 n) { return uSunK <= 0.0 ? 1.0 : mix(1.0 - uSunK, 1.0, darkRG(p, n).g); }
float reefOpenR(vec3 p, vec3 n) { return uDarkK.x <= 0.0 ? 1.0 : darkRG(p, n).r; }
float ${POOL ? 'reefDark0' : 'reefDark'}(vec3 p, vec3 n) { if (uDarkK.x <= 0.0) return 1.0; float r_ = darkRG(p, n).r; return mix(1.0 - uDarkK.x, 1.0, pow(r_, uDarkK.y)) * mix(0.3, 1.0, smoothstep(0.0, 0.06, r_)); }
#else
float reefSun(vec3 p, vec3 n) {
  if (uSunK <= 0.0) return 1.0;
  vec3 q = (p + n * 0.2 - uDarkMin) / uDarkSize;
  if (any(lessThan(q, vec3(0.0))) || any(greaterThan(q, vec3(1.0)))) return 1.0;
  return mix(1.0 - uSunK, 1.0, texture(uDark, q).g);
}
#ifdef REEF_SAME_READ
// COMPUTER (2026-12-23): the shade and the colour-in-shade steps read this field at the very same point: read once. No mips, so textureLod 0 = the same number.
float gOp_ = -1.0;
float openRaw(vec3 p, vec3 n) { if (gOp_ < 0.0) { vec3 q = (p + n * 0.3 - uDarkMin) / uDarkSize; gOp_ = (any(lessThan(q, vec3(0.0))) || any(greaterThan(q, vec3(1.0)))) ? 2.0 : textureLod(uDark, q, 0.0).r; } return gOp_; }
float reefOpenR(vec3 p, vec3 n) { return uDarkK.x <= 0.0 ? 1.0 : min(openRaw(p, n), 1.0); }
float ${POOL ? 'reefDark0' : 'reefDark'}(vec3 p, vec3 n) { if (uDarkK.x <= 0.0) return 1.0; float r_ = openRaw(p, n); return r_ > 1.5 ? 1.0 : mix(1.0 - uDarkK.x, 1.0, pow(r_, uDarkK.y)) * mix(0.3, 1.0, smoothstep(0.0, 0.06, r_)); }
#else
float reefOpenR(vec3 p, vec3 n) {   // the raw open-water share at p (1 = open, 0 = enclosed); 1 when the field is off
  if (uDarkK.x <= 0.0) return 1.0;
  vec3 q = (p + n * 0.3 - uDarkMin) / uDarkSize;
  if (any(lessThan(q, vec3(0.0))) || any(greaterThan(q, vec3(1.0)))) return 1.0;
  return texture(uDark, q).r;
}
float ${POOL ? 'reefDark0' : 'reefDark'}(vec3 p, vec3 n) {
  if (uDarkK.x <= 0.0) return 1.0;
  vec3 q = (p + n * 0.3 - uDarkMin) / uDarkSize;
  if (any(lessThan(q, vec3(0.0))) || any(greaterThan(q, vec3(1.0)))) return 1.0;
  float r_ = texture(uDark, q).r; return mix(1.0 - uDarkK.x, 1.0, pow(r_, uDarkK.y)) * mix(0.3, 1.0, smoothstep(0.0, 0.06, r_));   // r ~ 0 = enclosed (cave under the rock: world.js bakeDarkness) -> below the usual floor
}
#endif
#endif
${POOL ? `// LIGHT POOL (v252 option, ?light=1): the sun comes down in one place; the reef's crown and its front stand in it, the ground falls away into the blue
float reefDark(vec3 p, vec3 n) { vec2 d = (p.xz - vec2(${POOL[0]}, ${POOL[1]}) + vec2(0.0)) / vec2(${POOL[2]}, ${POOL[3]}); float k = exp(-dot(d, d)); return reefDark0(p, n) * mix(mix(${POOL[4]}, ${POOL[5]}, k), 1.0, uNight); }` : ''}
`;

// Bakes a tileable caustic pattern once; materials scroll two copies of it against each other.
export function bakeCaustics(renderer) {
  // LIGHT PATCHES (owner 2026-11-24: the thin-line net = 'a wiggly spider web'; the video's light = soft blurry patches that form and fade).
  // R = a soft tileable value-noise fbm (8 cells a tile + 16 + 32 for ragged edges), mean ~0.5. The shader slides TWO copies of it in
  // different directions and lights only where both are high (A + B - 1 > threshold): sparse soft patches that keep forming and dissolving,
  // 2 texture reads a pixel (the net took 5). The water surface (makeDome) reads the same R.
  const rt = new THREE.WebGLRenderTarget(WK ? 1024 : 256, WK ? 1024 : 256, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true });
  const mat = new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */`
      varying vec2 vUv;
      vec2 h2(vec2 p, float n) { p = mod(p, n); return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
      float vn(vec2 uv, float n) { vec2 x = uv * n, i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        float a = h2(i, n).x, b = h2(i + vec2(1.0, 0.0), n).x, c = h2(i + vec2(0.0, 1.0), n).x, d = h2(i + vec2(1.0, 1.0), n).x; return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
${WK ? `      // the bright web that ripples focus on a sandy floor: thin bent lines where two cells meet, soft inside (b = web, g = slow swell)
      float web(vec2 uv, float n) { vec2 w = vec2(vn(uv + 0.13, 12.0), vn(uv + 0.57, 12.0)) - 0.5; vec2 x = uv * n + w * 1.1, i = floor(x), f = fract(x); float a = 9.0, b = 9.0;
        for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) { vec2 g = vec2(float(j), float(k)), o = h2(i + g, n) * 0.86 + 0.07, r = g + o - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return exp(-(sqrt(b) - sqrt(a)) * 7.0); }
` : ''}      void main(){ float v = 0.62 * vn(vUv, 8.0) + 0.27 * vn(vUv + 0.37, 16.0) + 0.11 * vn(vUv + 0.71, 32.0); gl_FragColor = vec4(v, v, ${WK ? 'web(vUv, 9.0)' : '0.0'}, 1.0); }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), sc = new THREE.Scene(), cam = new THREE.Camera();
  sc.add(quad); renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.setRenderTarget(null);
  mat.dispose(); U.uCaustic.value = rt.texture; return rt.texture;
}

// Patches a standard material so it lives underwater.
// opt: fish (swim animation), sway (soft things move with the surge; true = the old soft-coral numbers, or [x amp, z amp, rad/s]
// per material, e.g. the sea fan's measured ceiling), triplanar (texture scale), glow, caustic
const CAUS_GLSL = /* glsl */`
        float causBoil(vec2 p) {   // light patches that fade in place (v143, see the LIGHT PATCHES block)
          float ph = uTime / CAUS_B.x + CAUS_B.y * (sin(p.x * 4.1 + p.y * 1.3) + sin(p.y * 3.7 - p.x * 2.2)), fa = fract(ph), ca = ph - fa, cb = floor(ph + 0.5);
          float wa = sin(3.14159 * fa); wa *= wa; float wb = 1.0 - wa;
          vec2 oa = fract(sin(vec2(ca * 12.9898 + 1.7, ca * 78.233 + 4.1)) * 43758.5453) * 9.0, ob = fract(sin(vec2(cb * 39.346 + 2.9, cb * 11.135 + 7.3)) * 43758.5453) * 9.0;
          float A = texture2D(uCaustic, p * uCausN.x + oa).r - 0.5, B = texture2D(uCaustic, p * 0.83 * uCausN.x + ob).r - 0.5;
          return (wa * A + wb * B) * 1.4142 / sqrt(wa * wa + wb * wb);   // x sqrt 2: the old sum of two copies had that spread
        }`;
const FOCUS_ON = !!window.MASS && !PHONE && !/[?&]softbg=0/.test(location.search);
// PRISM SCALES (owner 2026-12-29: 'the scales have sort of a prism like translucent quality'). Real scales are clear plates over a stack of thin mirror crystals: which colour comes back depends on the
// layer's thickness and on the angle you look at (thin-film interference, index 1.4). Here: thickness = species value (nm) + a little per scale, read from the fish's OWN relief map (no invented pattern);
// angle = the real one, so the colour slides over the flank as the fish turns. uPrism = strength, thickness nm, spread between scales nm, light inside the scale. Only fish with opt.prism compile it.
const PRISM_GLSL = (opt) => `if (uPrismOn > 0.0 && vBody > 0.5) {
              float px_ = max(length(dFdx(vMapUv)), length(dFdy(vMapUv))) * 2048.0, near_ = 1.0 - smoothstep(3.0, 8.0, px_);   // scales smaller than a few screen pixels melt together: no sparkle far away
              float h_ = (texture2D(bumpMap, vMapUv, 2.4).r - 0.5) * near_, on_ = uPrismOn * ${opt.eyes ? '(1.0 - eIn_) * ' : ''}smoothstep(0.2, 0.9, vNoFin);
              vec3 Ns_ = normalize(mix(normalize(vWNrm) * sign(dot(vWNrm, Vw_) + 1e-5), Nw_, 0.55)); float cv_ = clamp(dot(Ns_, Vw_), 0.0, 1.0);
              float opd_ = 2.8 * (uPrism.y + uPrism.z * clamp(h_ * 8.0, -1.0, 1.0)) * sqrt(1.0 - (1.0 - cv_ * cv_) / 1.96);
              vec3 film_ = 0.5 - 0.5 * cos(6.2832 * opd_ / vec3(615.0, 535.0, 455.0)); film_ /= max(0.35, dot(film_, vec3(0.2126, 0.7152, 0.0722)));   // same brightness, other hue
              vec3 Hp_ = normalize(key_ + Vw_); float w_ = max(dot(Ns_, Hp_), 0.0), broad_ = w_ * w_ * w_ * w_, spark_ = pow(max(dot(Nw_, Hp_), 0.0), 38.0);
              vec3 raw_ = texture2D(map, vMapUv).rgb, soft_ = texture2D(map, vMapUv, 3.0).rgb;   // light that entered the clear plate comes out beside it: the colour under a scale is softer than the pattern on it
              float lum_ = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
              outgoingLight *= mix(vec3(1.0), clamp((soft_ + 0.06) / (raw_ + 0.06), 0.75, 1.9), uPrism.w * broad_ * near_ * on_);
              film_ = min(film_, vec3(2.6)); float plate_ = clamp(0.5 + h_ * 7.0, 0.0, 1.0), facet_ = pow(max(dot(Nw_, Hp_), 0.0), 14.0);   // plate = the raised middle of each scale, facet = the scale's own tilt catching the light
              outgoingLight = mix(outgoingLight, mix(outgoingLight, vec3(lum_), 0.25) * film_, min(0.7, uPrism.x * 0.34 * broad_) * on_);
              outgoingLight += film_ * uPrism.x * (0.045 + 0.50 * lum_) * (0.85 * facet_ * mix(1.0, plate_ * 1.6, near_) + 0.35 * spark_) * on_;
            }`;
// NO GLARE (2027-01-01, owner with a green-mood picture: 'looks too glaring. stop. remember what we want'). Measured beside ref/frames/t16.jpg: open water 154 of 255 against the video's 52, sea fan 190 / 94, mushrooms 152 / 105, emperor 201 / 87.
// The pale bright water was most of it, and made the corals in front look washed out. So: the green mood is deep teal to azure (its hue stays, its brightness halves); corals and fish get a soft ceiling that keeps their colour (rollGLSL: start,
// ceiling, in linear light). ?calm=0 = before
const rollGLSL = (a, b) => `{ float rl_ = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)); if (rl_ > ${a.toFixed(3)}) outgoingLight *= (${a.toFixed(3)} + ${(b - a).toFixed(3)} * (1.0 - exp(-(rl_ - ${a.toFixed(3)}) / ${(b - a).toFixed(3)}))) / rl_; }`;
// PALE CORALS KEEP THEIR COLOUR (2027-01-01, owner: 'the lighting on the corrals washed out the colors again, fix. but don't ruin the lighting or colors on anythikgn else!!'). Most painted corals never pass the coral grade, and the grade
// itself went from 2.1 to 1.7 with the softer light. Here the colour is pushed away from grey about its own brightness, the more the paler it is (an already vivid coral hardly moves), and a pale one sits a hair lower so its tips do not go
// chalk white. Only what is marked `vib` or graded as coral: never rock, sand, fish, shells, clams or the ship. Off at night. ?vib=0 = before
const VIB = +(new URLSearchParams(typeof location === 'undefined' ? '' : location.search).get('vib') ?? 0.7);
const vividGLSL = `
          { float vx_ = max(max(outgoingLight.r, outgoingLight.g), outgoingLight.b), vn_ = min(min(outgoingLight.r, outgoingLight.g), outgoingLight.b), vs_ = (vx_ - vn_) / max(vx_, 1e-4), vk_ = smoothstep(0.03, 0.16, vs_) * (1.0 - smoothstep(0.35, 0.90, vs_)) * (1.0 - uNight), vl_ = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
            outgoingLight = max(mix(vec3(vl_), outgoingLight, 1.0 + ${VIB.toFixed(3)} * vk_), 0.0) * (1.0 - ${(0.10 * Math.min(1, VIB)).toFixed(3)} * vk_); }`;
export function underwater(mat, opt = {}) {
  const TX = HEX_ON ? 'hexTex' : 'texture2D';
  const SW = (Array.isArray(opt.sway) ? opt.sway : [0.07, 0.05, 1.25]).map((v) => (+v).toFixed(4));   // old: x 0.07 sin(1.25 t), z 0.05 cos(0.95 t) (0.95 = 1.25 x 0.76)
  const coral = !!(opt.coral || opt.scan || opt.grown) && !(opt.scan && opt.scan.rock), VIV = VIB > 0 && !opt.fish && !opt.floor && !opt.rock && (opt.vib || (coral && !(opt.scan && opt.vib === false)));   // the bommie is live rock (PRETTY.md): no coral grade   // coral grade only on corals (never fish)
  mat.onBeforeCompile = (sh) => { const VL = VLIT.on && !opt.fish && !opt.floor, SL = LIGHT43 && !DV && !VL && (WK && !opt.fish && !opt.floor || PHONE), SA = SL && WK && !opt.fish && !opt.floor; if (FOCUS_ON) { sh.uniforms.uFocus = U.uFocus; sh.uniforms.tFocus = U.tFocus; }
    sh.uniforms.uCGrade = U.uCGrade; sh.uniforms.uTone = U.uTone; sh.uniforms.uKeyN = U.uNight; sh.uniforms.uSoft = U.uSoft; sh.uniforms.uDrama = U.uDrama; darkUniforms(sh.uniforms); sh.uniforms.uTime = U.uTime; sh.uniforms.uCaustic = U.uCaustic; sh.uniforms.uFogK = U.uFogK; sh.uniforms.uCurt = U.uCurt; sh.uniforms.uWave = U.uWave; sh.uniforms.uCausReef = U.uCausReef; sh.uniforms.uCausN = U.uCausN;
    sh.uniforms.uGlow = { value: opt.glow || 0 }; sh.uniforms.uRim = { value: opt.rim || 0 }; sh.uniforms.uSheen = { value: opt.sheen || new THREE.Vector3() }; if (opt.prism) { sh.uniforms.uPrism = { value: opt.prism }; sh.uniforms.uPrismOn = U.uPrismOn; } sh.uniforms.uCausAmt = { value: opt.caustic === undefined ? 1 : opt.caustic };
    sh.uniforms.uSwim = { value: opt.swim || new THREE.Vector4() }; sh.uniforms.uGait = { value: opt.gait || new THREE.Vector4() };
    sh.uniforms.uLook = { value: opt.look || new THREE.Vector4(0, 1, 1, 0) }; sh.uniforms.uFishY = { value: opt.fishY || new THREE.Vector2(-0.3, 0.3) }; sh.uniforms.uFin = { value: opt.fins || new THREE.Vector3(0.15, 0.15, 0.5) }; sh.uniforms.uPecOpen = { value: opt.pecOpen || 0 }; sh.uniforms.uPecAlt = { value: opt.pecAlt || 0 }; sh.uniforms.uPelvic = { value: opt.pelvic || new THREE.Vector4() }; sh.uniforms.uPelFold = { value: opt.pelFold || 0 };
    sh.uniforms.uMouth = { value: opt.mouth || new THREE.Vector4() };   // jaw hinge x, y (BL), swing down and up from rest (rad); src/mouth.js
    sh.uniforms.uBreath = { value: opt.breath || new THREE.Vector4() };   // gills: rad/s, opening (share of the half width), rear edge (BL from the snout), own phase per fish (0/1)
    sh.uniforms.uMed = { value: opt.med || new THREE.Vector4() };   // MEDIAN-FIN DRIVE (swim.median, balistiform): on, waves along the fin, amplitude rad, -
    if (opt.photo) sh.uniforms.uBump = { value: opt.bump };
    if (opt.grown) { const g = opt.grown; sh.uniforms.uRamp = { value: g.rampTex }; sh.uniforms.uCell = { value: g.cellTex };
      sh.uniforms.uG1 = { value: new THREE.Vector4((g.cells || 0) / 22, g.pit || 0, g.tip || 0, g.ao === undefined ? 0.7 : g.ao) };
      sh.uniforms.uG2 = { value: new THREE.Vector4(g.speck || 0, g.wax || 0, g.gain || 1, g.sky === undefined ? 0.55 : g.sky) }; sh.uniforms.uG3 = { value: new THREE.Vector4(g.chroma || 0, g.probe ? 1 : 0, g.grain === undefined ? 1 : g.grain, g.sat || 1) }; sh.uniforms.uG4 = { value: new THREE.Vector4(g.patch === undefined ? 1 : g.patch, (g.core || 0) / 22, g.coreAmt || 0, g.cool || 0) }; sh.uniforms.uG5 = { value: new THREE.Vector4(g.hollow === undefined ? 1 : g.hollow, g.front === undefined ? 1 : g.front, 0, 0) }; }
    if (opt.scan) { const s = opt.scan; sh.uniforms.uRamp = { value: s.rampTex }; sh.uniforms.uS1 = { value: new THREE.Vector4(s.probe ? 1 : 0, s.ao, s.front, s.sat) }; sh.uniforms.uSV = { value: s.val ?? 1 };
      if (s.skin) { const k = s.skin, sp = k.speck || {}, gv = k.groove;   // LIVING SKIN (tools/living_skin.py): measured speckle tile + groove colour
        sh.uniforms.uSpeck = { value: k.speckTex }; sh.uniforms.uSk1 = { value: new THREE.Vector4(sp.rep || 1 / (sp.tile_m || 1), (sp.amt || 0) * (sp.contrast || 0), sp.tile_mean || 0, s.gprobe ? 1 : 0) };
        sh.uniforms.uSkTint = { value: new THREE.Vector3(...(sp.tint || [1, 1, 1])) };
        sh.uniforms.uSk2 = { value: new THREE.Vector4(gv ? gv.ao_lo : -1, gv ? gv.ao_hi : -0.5, 0, 0) }; sh.uniforms.uRampV = { value: k.rampV || s.rampTex }; }
      if (s.photo) { const p = s.photo;   // PHOTO SKIN (src/scan.js "photo" block): a real photo tile as the albedo, overall colour solved
        sh.uniforms.uPhoto = { value: p.tex }; sh.uniforms.uPh1 = { value: new THREE.Vector4(1 / p.tile_m, p.gain, p.x50, p.k === undefined ? 1 : p.k) };
        sh.uniforms.uPh2 = { value: new THREE.Vector4(p.gamma, s.pprobe ? 1 : 0, p.fade || 0, p.xk || 1) };   // w = xk (lum mode): the lit-rank scale that replaces the museum picture's darkening
        sh.uniforms.uPhCol = { value: new THREE.Vector3(...p.col) }; sh.uniforms.uPhFloor = { value: p.xfloor || 0 };   /* xfloor (scroll0, 2026-12-03): lowest lit share a photo-skinned face gets (water light all round a plate); 0 = old */ if (p.forms) sh.uniforms.uPhForm = { value: p.forms.map((f) => new THREE.Vector3(...f.col)) }; sh.uniforms.uPhMean = { value: new THREE.Vector3(...p.tile_mean) }; }
      if (s.detail) { const q = s.detail;   // PHOTO DETAIL (lobo0R, src/scan.js "detail" block): the photo as a scalar detail only, colour by rank
        sh.uniforms.uDetail = { value: q.tex }; sh.uniforms.uDt1 = { value: new THREE.Vector4(1 / q.tile_m, q.dscale, q.k, q.blend_pow || 4) };
        sh.uniforms.uDt2 = { value: new THREE.Vector4(q.vscale, q.fade || 0, 0, 0) }; }
      if (s.crust) { const c = s.crust;   // ENCRUSTING LAYER (bommie): coralline crust tile + boot mask (aCrust), colour measured from the video
        sh.uniforms.uCrust = { value: c.tex }; sh.uniforms.uCr1 = { value: new THREE.Vector4(1 / c.tile_m, c.dscale, c.lum / c.ramp_mean, 0) }; sh.uniforms.uCrRamp = { value: c.ramp }; } }
    if (opt.fur) { sh.uniforms.uTent = { value: opt.fur.map }; for (const k of ['Gap', 'Mid', 'Tip', 'Under']) sh.uniforms['uFur' + k] = { value: opt.fur[k.toLowerCase()] }; }
    if (opt.detail) { sh.uniforms.uDetH = { value: opt.detail.height }; sh.uniforms.uDetAmt = { value: opt.detail.amt }; }
    sh.uniforms.uPecOp = { value: opt.pecOp || new THREE.Vector4() }; sh.uniforms.uSpike = { value: opt.spike || new THREE.Vector4() }; sh.uniforms.uRecoil = { value: opt.recoil || 0 }; sh.uniforms.uSpine = { value: opt.spine || 0.3 }; sh.uniforms.uTailLag = { value: opt.tailLag === undefined ? 1.5 : opt.tailLag }; sh.uniforms.uFlow = { value: opt.flow || new THREE.Vector4() }; sh.uniforms.uFan = { value: opt.fan || new THREE.Vector4() }; sh.uniforms.uFanBase = { value: opt.fanBase || new THREE.Vector4() }; sh.uniforms.uFinPass = { value: opt.finPass || 0 }; if (opt.topMap) sh.uniforms.uTopMap = { value: opt.topMap }; if (opt.topMap) sh.uniforms.uBrow = { value: opt.brow || 0 };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWPos; varying vec3 vWNrm; uniform float uTime;${SL ? ' varying vec3 vSL;\n' + (WK ? SCENE_GLSL.replace('* (1.0 - 0.65 * uNight)', '') : SCENE_GLSL.replace('uNight', 'uKeyN').replace('uniform vec4 uKey;', 'uniform vec4 uKey; uniform float uKeyN;')) + '\n' : ''}${VL ? ' varying vec4 vVL; varying vec3 vVA; varying vec3 vVW; varying vec4 vVB; uniform vec4 uCausN; uniform sampler2D uCaustic; uniform float uFogK; uniform vec3 uCurt; const vec3 CAUS_B = vec3(' + CAUS_B.map((v) => (+v).toFixed(4)).join(', ') + ');\n' + CAUS_GLSL + '\n' + WATER_GLSL : ''}
        ${opt.fish ? `
        // uSwim: tail angle scale, fin ripple, pectoral stroke, body wave number
        // uGait: where the bend starts (body fraction), dorsal/anal in opposite phase (0/1), pectoral rest flare, pectoral flap share
        // aSwim: tail phase, turn bend, tail beat strength, pectoral phase.  aSwim2: pectoral strength, fin spread, ripple seed
        // aFin: distance from the fin's hinge (body lengths), position along the hinge, kind (1 dorsal, -1 anal/pelvic, 2 tail)
        // uFin: how freely each fin flexes, 0 rigid .. 1 loose membrane (dorsal, anal/pelvic, tail). From footage, per species.
        uniform vec4 uSpike; const vec2 uLims = vec2(${FISHFIX_S ? '1.06, 0.9' : '9.0, 9.0'}); uniform vec4 uSwim; uniform vec4 uGait; uniform vec3 uFin; uniform float uPecOpen; uniform float uPecAlt; uniform vec4 uPelvic; uniform float uPelFold; uniform float uRecoil; uniform float uTailLag; uniform float uSpine; uniform vec4 uFlow; uniform vec4 uFan; uniform vec4 uFanBase; uniform vec4 uMed; uniform vec4 uBreath; uniform vec4 uMouth;
        attribute vec4 aSwim; attribute vec4 aSwim2; attribute vec3 aFin; attribute float aPec; attribute vec4 aPel; varying float vFinW; varying float vPecD;
        float sLim = 9.0;   // the bend stops growing here (set per vertex below): a tail fan is ONE plate past the stalk, and the back / belly fins' long tips stay in line with the body (french_macul_4762.webm); it used to grow on to 1.25 BL, so tips turned past 90 deg and hid behind the fish with a straight vertical edge (fish fix 2026-12-28)
        float fishTheta(float s) { s = min(s, sLim);      // heading of the spine at body fraction s (0 nose, 1 tail base), radians
          float g = 0.04 + 0.96 * pow(smoothstep(uGait.x, 1.25, s), 1.4), beat = aSwim.z * uSwim.x;
          return beat * g * sin(aSwim.x - uSwim.w * s) + aSwim.y * (max(s, uSpine) - uSpine)   // turn: the SKULL is rigid, the backbone bends from uSpine back (2026-11-19, X-ray; was a bend over the whole body incl. the head about 0.3)
            - uRecoil * beat * sin(aSwim.x - uSwim.w * 0.9);   // head yaws against the tail: swim.recoil only if MEASURED (none by default)
        }` : ''}
        ${opt.sway ? 'attribute float aSway;' : ''}
        ${opt.grown ? 'attribute vec4 aBake; varying vec4 vBake; varying vec3 vOPos; varying vec3 vONrm;' : ''}
        ${opt.fur ? 'attribute float aShell; attribute vec2 aTUv; varying float vShell; varying vec2 vTUv;' : ''}
        ${opt.face ? 'attribute vec3 aFace; varying vec3 vFace;' : ''}
        ${opt.topMap ? 'attribute vec3 aTop; varying vec3 vTop;' : ''}
        ${opt.eyes ? 'attribute vec4 aEye; varying vec4 vEyeA; uniform vec4 uEyeAt;' : ''}
        ${opt.fish ? 'attribute vec3 aSheet; varying float vFilm; varying float vBody; varying float vSd; varying float vNoFin; varying float vFy;' : ''}
        ${opt.scan && opt.scan.vbake ? 'attribute vec4 aBake; varying vec4 vSkB; varying vec3 vSkO; varying vec3 vSkN;' : ''}
        ${(opt.scan && opt.scan.live && !opt.scan.vbake) ? 'varying vec3 vSkO; varying vec3 vSkN;' : ''}
        ${opt.scan && opt.scan.crust ? 'attribute float aCrust; varying float vCrust;' : ''}
        ${opt.scan && opt.scan.morph ? 'varying float vMorph;' : ''}
        ${opt.scan && opt.scan.lumps ? `
        // COLONY LUMPS (BEAUTY.md round 7): every dome colony is the same scanned specimen, so all looked like one pebble. Each
        // colony now gets its own extra lumps: 3 sines in object space, directions and phases from its position, so the shape
        // differs per colony and never changes over time. Size and depth MEASURED on the real whole-colony scans (gonia0,
        // favia0: deviation from an ellipsoid at the 30 deg scale, std 0.069-0.076 of the radius): wave number K (30 deg lumps on
        // the specimen's ~0.75 radius) and amplitude A (+0.05 of the radius on top of the specimen's own 0.07).
        vec4 lumpF(vec3 p) {
          #ifdef USE_INSTANCING
            vec2 sd = instanceMatrix[3].xz;
          #else
            vec2 sd = vec2(0.0);
          #endif
          vec4 r = vec4(0.0);
          for (int i = 0; i < 3; i++) {
            float fi = float(i);
            float a1 = fract(sin(dot(sd, vec2(12.9898, 78.233)) + fi * 4.13) * 43758.5453) * 6.2832;
            float a2 = fract(sin(dot(sd, vec2(39.3468, 11.135)) + fi * 2.71) * 24634.6345) * 2.0 - 1.0;
            float ph = fract(sin(dot(sd, vec2(73.156, 52.235)) + fi * 1.37) * 18273.1923) * 6.2832;
            vec3 k = ${opt.scan.lumps.k.toFixed(3)} * vec3(cos(a1) * sqrt(1.0 - a2 * a2), a2, sin(a1) * sqrt(1.0 - a2 * a2));
            float w = dot(p, k) + ph; r.x += sin(w); r.yzw += cos(w) * k;
          }
          return r * ${opt.scan.lumps.amp.toFixed(4)};
        }` : ''}
`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        ${opt.scan && opt.scan.lumps ? 'vec4 lump_ = lumpF(position); objectNormal = normalize(objectNormal - (lump_.yzw - dot(lump_.yzw, objectNormal) * objectNormal));' : ''}
        ${opt.fish ? `
        // bend, don't shear: walk the spine from a still point behind the head, then turn each cross-section to face along it
        if (uFlow.x + uFlow.y + uFlow.z < 1e-4) sLim = mix(uLims.x, uLims.y, smoothstep(0.0, 0.05, aFin.x) * (1.0 - step(1.5, aFin.z)));
        float fs_ = 0.5 - position.x, fds = (fs_ - uSpine) / ${SPINE_N}.0; vec2 fc = vec2(uSpine, 0.0);
        for (int i = 0; i < ${SPINE_N}; i++) { float ft = fishTheta(uSpine + fds * (float(i) + 0.5)); fc += fds * vec2(cos(ft), sin(ft)); }
        float fth = fishTheta(fs_), fco = cos(fth), fsi = sin(fth);
        float fz = position.z, fy = position.y, fu = 0.0;
        ${opt.eyes ? `if (uMouth.z > 0.0 && aSheet.x > 0.5 && aSheet.y != 0.0) {   // MOVING MOUTH: how open (-1 .. 1) rides in aEye.w in steps of 4
          float mg = floor(aEye.w / 4.0 + 0.5) / 100.0, ma = aSheet.y > 0.0 ? aSheet.y * (mg > 0.0 ? uMouth.z : -uMouth.w) * mg : aSheet.y * max(mg, 0.0) * 0.08, mc = cos(ma), ms = sin(ma);
          vec2 md = vec2(fs_ - uMouth.x, fy - uMouth.y); fu += mc * md.x - ms * md.y - md.x; fy = uMouth.y + ms * md.x + mc * md.y;
          objectNormal.xy = vec2(mc * objectNormal.x + ms * objectNormal.y, mc * objectNormal.y - ms * objectNormal.x); }` : ''}
        if (uBreath.y > 0.0 && (aSheet.x > 0.5 || abs(aPec) > 0.0)) { float gb = 0.5 + 0.5 * sin(uTime * uBreath.x + aSwim2.z * uBreath.w); if (abs(aPec) > 0.0) fz += sign(aPec) * uBreath.y * gb * 0.07; else fz *= 1.0 + uBreath.y * gb * smoothstep(uBreath.z - 0.085, uBreath.z - 0.01, fs_) * (1.0 - smoothstep(uBreath.z, uBreath.z + 0.05, fs_)); }   // the gill cover swings out and back
        // fins are membranes hinged on the body: everything grows with the distance from the hinge (fe)
        float fe = aFin.x, fcaud = step(1.5, aFin.z), fsgn = aFin.z < 0.0 ? -1.0 : 1.0, fsoft = fe / (fe + 0.05);
        // a wave travels along the hinge, front to rear, never quite repeating
        // FLOW (opt-in swim.flow = [bend, tip delay, spine sway, -], lionfish 2026-11-20, owner: "it's supposed to be flowy but all the fins
        // and the sides of the spines are rigid"): the wave reaches a ray's tip later than its base (fD, rad per 0.1 BL out from the hinge)
        // and the soft fins wave in the tail's own rhythm (footage: motion/lionfish.md, Gijon 9-13 s: soft dorsal/anal change shape with it)
        float fD = uFlow.y * fe * 10.0, fOn = step(1e-4, uFlow.x + uFlow.y + uFlow.z);
        float frp = mix(uTime * (4.5 + 8.0 * uGait.y) + aSwim2.z - fs_ * 13.0, aSwim.x - uSwim.w * fs_ - 1.0, fOn) + uGait.y * step(aFin.z, -0.5) * 3.1416 - fD;
        float frq = frp * 1.63 + 2.0 + aSwim2.z;
        float famp = uSwim.y * (0.2 + 0.26 * aSwim2.y) * (1.0 - 0.45 * fcaud);
        // and the membrane trails the body: it lags the tail beat and leans out of a turn
        float fLoc = mix(1.0, 0.04 + 0.96 * pow(smoothstep(uGait.x, 1.25, fs_), 1.4), fOn);   // FLOW: a fin trails only as much as the body under it moves (the front barely sculls)
        float flag = (uTailLag * fLoc * aSwim.z * uSwim.x * sin(aSwim.x - uSwim.w * fs_ - 1.4 - fD) - 0.9 * mix(aSwim.y, aSwim2.w, fOn)) * fsoft;   // FLOW: leans out of a turn with the LAGGED turn (aSwim2.w, fish.js f.drag)   // uTailLag: 1.5 old typed default; 0 where the fin's TOTAL swing was measured
        famp *= mix(1.0, 0.15 + 0.85 * fLoc, fOn);   // FLOW: the ripple, too, only where the body under the fin moves (owner: 'the top waves a lot')
        float fflex = fcaud > 0.5 ? uFin.z : (aFin.z < 0.0 ? uFin.y : uFin.x);
        famp *= fflex; flag *= fflex;
        float fwv = famp * (sin(frp) + 0.5 * sin(frq)) + flag;
        // MEDIAN-FIN DRIVE (2026-11-23, owner: triggerfish "like a puppet on a string, its travel doesn't correspond to fins or muscles"):
        // balistiform swimmers are pushed by a wave running front-to-rear along the soft dorsal and anal fins, both in phase (Korsmeyer
        // et al. 2002, J Exp Biol 205:1253: fins only up to 1.5 L/s, same frequency). Phase aSwim2.z is advanced in fish.js from the
        // fish's own speed, so the wave's travel matches the body's travel. Amplitude tapers in at the fin's front and out at its rear.
        // uMed = (on, wavelength in body lengths, amplitude rad, where the soft fins start in BL from the snout). The wave is laid out in
        // BODY position (fs_), so dorsal and anal carry the same wave side by side (in phase) however long each hinge is.
        float fmed = uMed.x * (1.0 - fcaud) * step(0.5, abs(aFin.z)) * step(0.06, aFin.y);
        float fmEnv = smoothstep(uMed.w, uMed.w + 0.12, fs_) * (1.0 - 0.3 * smoothstep(0.85, 1.0, fs_));
        // DRIFT (uFlow.w, lionfish 2026-12-22, owner: "lionfish fins are very stiff"): everything above scales with the tail beat, so a hanging fish held its fins like
        // cardboard. A slow wave now always runs front to rear along the soft fins and out along each ray, its tip a third of a beat after its root.
        float fidl = uTime * 1.9 + aSwim2.z, fdr = uFlow.w * fOn;   /* x fOn: an unset Vector4 has w = 1 */ fwv += fdr * (sin(fidl - fs_ * 7.0 - fD * 2.2) + 0.45 * sin(fidl * 0.61 + fs_ * 4.0 - fD * 3.0)) * (0.35 + 0.65 * fsoft);
        fwv = mix(fwv, uMed.z * fmEnv * sin(aSwim2.z - 6.2832 * fs_ / max(uMed.y, 0.05)) + flag * 0.3, fmed);
        // FLOW: the sideways push grows faster than the distance from the hinge, so a ray BENDS along its length (linear = a stiff plate on a hinge)
        fz += fe * fwv * (1.0 + uFlow.x * min(fe, 0.6) / 0.5);
        // FLOW: the long dorsal spines sway with the body's sculling, each a little after the one in front of it
        fz += uFlow.z * aSwim.z * step(0.5, aFin.z) * step(aFin.z, 1.5) * fe * min(fe / 0.4, 1.5) * sin(aSwim.x - aFin.y * 5.0 - fD);   // uFlow.z = tip sway (rad) of a 0.4 BL spine
        fz += fdr * 0.8 * step(0.5, aFin.z) * step(aFin.z, 1.5) * fe * min(fe / 0.3, 1.4) * sin(fidl * 0.8 - aFin.y * 7.0 - fD * 1.4);
        fu += fdr * 0.5 * step(0.5, aFin.z) * step(aFin.z, 1.5) * fe * min(fe / 0.3, 1.4) * sin(fidl * 0.55 - aFin.y * 5.0 - fD);   // the spines also nod back and forth a little, one after another
        // pelvic fins (front part of the belly hinge, aFin.y < uPelvic.w): swing side to side about the hinge at the
        // pectoral rhythm x uPelvic.z, amplitude uPelvic.y (rad), from footage/CITED per species (motion/<id>.md); 0 = off
        float fpel = step(aFin.z, -0.5) * (1.0 - smoothstep(uPelvic.w - 0.04, uPelvic.w, aFin.y)) * step(1e-4, uPelvic.y);
        fz += fpel * fe * sin(uPelvic.y * sin(aSwim.w * uPelvic.z + aSwim2.z));
        // pelvic FOLD (fishkit.js aPel; footage: folded flat along the belly in cruise): aSwim2.w = open (fish.js f.pelOpen: hard turn,
        // braking, nearly still), folded otherwise; uPelFold 0 = always open
        if (uPelFold > 0.0 && abs(aPel.z) > 1e-4) {
          float pfo = uPelFold * (1.0 - aSwim2.w);
          vec2 pv = vec2(fs_ - aPel.x, fy - aPel.y); float pth = pfo * aPel.z, pc = cos(pth), ps = sin(pth);
          vec2 pr = vec2(pc * pv.x - ps * pv.y, ps * pv.x + pc * pv.y);
          fu += pr.x - pv.x; fy = aPel.y + pr.y; fz = sign(fz) * mix(abs(fz), aPel.w, pfo);
        }
        float fdzs = -13.0 * fe * famp * (cos(frp) + 0.8 * cos(frq)) + fcaud * fwv, fdzy = (1.0 - fcaud) * fsgn * fwv;
        objectNormal = normalize(objectNormal + objectNormal.z * step(1e-4, fe) * vec3(fdzs, -fdzy, 0.0));
        // dorsal and anal fold down at speed, the tail fan closes a little
        fy -= (fsgn * fe * (1.0 - fcaud) * (1.0 - aSwim2.y) * 0.3 + fcaud * aFin.y * fe * (1.0 - aSwim2.y) * 0.5) * fflex;
        // SPIKE (firefish, 2026-12-22): the first dorsal, up to uSpike.x along its hinge, turns back as one piece about its base (uSpike.zw = x, y) by uSpike.y rad when folded
        if (uSpike.y > 0.0 && aFin.z > 0.5 && aFin.z < 1.5) { float fsp = uSpike.y * (1.0 - aSwim2.y) * (1.0 - smoothstep(uSpike.x, uSpike.x + 0.05, aFin.y)); float fsx = fs_ - uSpike.z, fsy = fy - uSpike.w, fsc = cos(fsp), fss = sin(fsp), fsw = smoothstep(0.0, 0.012, fe); fu += fsw * (fsx * fsc + fsy * fss - fsx); fy = mix(fy, max(uSpike.w + fsy * fsc - max(fsx, 0.0) * fss, uSpike.w - 0.05 * min(1.0, fsp * 4.0)), fsw * step(1e-3, fsp)); }
        vFinW = max(clamp(fe * 14.0, 0.0, 1.0), step(1e-4, abs(aPec))${opt.face ? ' * (1.0 - aFace.z)' : ''}); vPecD = abs(aPec);
        // pectoral fins: swing out and forward, flap up and down
        float fpa = abs(aPec), fpph = aSwim.w + (aPec < 0.0 ? 3.1416 * uPecAlt : 0.0), fpw = sin(fpph + 0.6 * sin(fpph));   // uPecAlt: 1 = left and right half a beat apart (damselfish at slow speed)
        float fpo = uGait.z + aSwim2.x * uSwim.z * (0.5 + 0.5 * fpw) * 0.9;
        if (uPecOpen > 0.0) {      // measured fin: a true swing about its base, fully open = the angle in the top photo
          float fth = uPecOpen * clamp(fpo, 0.0, 1.0);
          fz += sign(aPec) * fpa * sin(fth); fu -= fpa * (1.0 - cos(fth));
        } else { fz += aPec * fpo; fu -= fpa * fpo * fpo * 0.4; } fy += fpa * aSwim2.x * uSwim.z * (uGait.w < 0.0 ? uGait.w * (0.75 * fpw - 0.27 * cos(fpph)) : uGait.w * 0.7 * cos(fpph));   // flap < 0 = lift-based stroke (wrasses, parrotfish): down as it opens, up as it closes, a narrow slanted loop; > 0 = the old circle
        // WHOLE FAN (fishkit pectoral.fan; uFan = stroke rad, fold-in-turn rad, tip ripple rad; uFanBase = root x, y, z, longest ray): the fan
        // swings about its root (+ = back toward the tail): slow strokes in the pectoral rhythm, swept back while the fish turns (lagged turn
        // aSwim2.w; footage 1353 41.9-43.7 s), tips bending more than the root (uFlow.x) and a ripple running out along the rays
        if (uFanBase.w > 0.0 && fpa > 1e-4 && uFan.w > 1.5) {   // LIONFISH FOLD (uFan.w = 2; an unset Vector4 has w = 1, which once folded every fish: swim.lion, fish.js lionStroke): each ray turns back from its open angle to flat along the flank
          float rn = clamp(fpa / uFanBase.w, 0.0, 1.0), fo = mix(aSwim2.x, aSwim.w, smoothstep(0.15, 1.0, rn)), fup = clamp(fo, 0.0, 1.0);
          vec2 fd0 = vec2(fs_ - uFanBase.x, abs(fz) - uFanBase.z); float fh = length(fd0), fan0 = atan(fd0.x, max(fd0.y, 1e-4));
          fan0 += (1.47 - fan0) * fo + uFan.z * rn * (0.35 + rn) * (1.0 - 0.6 * fup) * sin(uTime * 1.7 + aSwim2.z + fy * 9.0 - rn * 2.6 + step(aPec, 0.0) * 2.1) + uFan.x * (1.0 - fup) * sin(uTime * 1.05 + aSwim2.z - rn * 1.5 + step(aPec, 0.0) * 1.2);   // ray after ray, root first and tip last; uFan.x = slow sculling of the whole open fan
          vec2 fd1 = fh * vec2(sin(fan0), cos(fan0)); fu += fd1.x - fd0.x; fz = sign(aPec) * (uFanBase.z + fd1.y);
          float fdy = fy - uFanBase.y; fy = uFanBase.y + fdy * (1.0 - 0.3 * fup) + uFan.z * 0.7 * fpa * rn * sin(uTime * 1.3 + aSwim2.z * 1.7 + fan0 * 3.0 - rn * 2.2);
        } else if (uFanBase.w > 0.0 && fpa > 1e-4) {
          float rn = clamp(fpa / uFanBase.w, 0.0, 1.0);
          float fang = (uFan.x * aSwim2.x * sin(aSwim.w) + uFan.y * clamp(abs(aSwim2.w) / 0.5, 0.0, 1.0)) * (1.0 + uFlow.x * rn) + uFan.z * rn * rn * sin(aSwim.w - rn * 2.5 + position.y * 8.0);
          vec2 fd0 = vec2(fs_ - uFanBase.x, abs(fz) - uFanBase.z); float fca = cos(fang), fsa = sin(fang);
          vec2 fd1 = vec2(fd0.x * fca + fd0.y * fsa, -fd0.x * fsa + fd0.y * fca);
          fu += fd1.x - fd0.x; fz = sign(aPec) * (uFanBase.z + fd1.y);
        }
        vec3 fishPos = vec3(0.5 - fc.x - fu * fco + fz * fsi, fy, fc.y + fu * fsi + fz * fco);
        objectNormal = vec3(fco * objectNormal.x + fsi * objectNormal.z, objectNormal.y, fco * objectNormal.z - fsi * objectNormal.x);` : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${opt.fish ? 'transformed = fishPos; vFy = fishPos.y;' : ''}
        ${opt.fur ? `vShell = aShell; vTUv = aTUv; transformed += normalize(objectNormal) * max(aShell, 0.0) * ${opt.fur.h.toFixed(5)};` : ''}
        ${opt.face ? 'vFace = aFace;' : ''}
        ${opt.topMap ? 'vTop = aTop;' : ''}
        ${opt.eyes ? 'vEyeA.xy = position.z > 0.0 ? aEye.xy : vec2(aEye.z, aEye.w - 4.0 * floor(aEye.w / 4.0 + 0.5)); { vec3 ea_ = vec3(position.xy, abs(position.z)) - uEyeAt.xyz; vEyeA.z = ea_.x / uEyeAt.w; vEyeA.w = length(ea_.yz) / uEyeAt.w; }' : ''}
        ${opt.fish ? 'vFilm = step(aSheet.x, -1.5); vBody = aSheet.x + 2.0 * vFilm; vSd = aSheet.y; vNoFin = aSheet.z;' : ''}
        ${opt.grown ? 'vBake = aBake; vOPos = position; vONrm = normal;' : ''}
        ${opt.scan && opt.scan.vbake ? 'vSkB = aBake; vSkO = position; vSkN = normal;' : ''}
        ${(opt.scan && opt.scan.live && !opt.scan.vbake) ? 'vSkO = position; vSkN = normal;' : ''}   // LIVING SKIN on a near scan without a vertex bake (finger pori0, builds/pori/ROUTE.md)
        ${opt.scan && opt.scan.lumps ? 'transformed += normalize(normal) * lump_.x;' : ''}
        ${opt.scan && opt.scan.morph ? `
        // COLOUR FORMS (BEAUTY.md round 8 move 1): one species, several real colour forms side by side (Pocillopora pink / gold /
        // olive / cream; Acropora teal / green / cream). Row of the 4-row colour table from the colony's position; a staghorn
        // thicket is one clone (it spreads by broken branches), so its colour is chosen per ~1.6 m patch, not per colony.
        #ifdef USE_INSTANCING
          vec2 mp_ = instanceMatrix[3].xz;
        #else
          vec2 mp_ = vec2(0.0);
        #endif
        ${opt.scan.morph === 'patch' ? 'mp_ = floor(mp_ / 1.6);' : ''}
        vMorph = (floor(fract(sin(dot(mp_, vec2(27.17, 61.73))) * 43758.5453) * 8.0) + 0.5) / 8.0;   // 8 buckets (2026-12-04 palette): floor(vMorph * 4) still gives 4 equal rows; photo forms weight by eighths
        #ifdef USE_INSTANCING_COLOR
          if (instanceColor.g > 1.5) { ${opt.scan.photo && opt.scan.photo.forms ? '' : 'vMorph = (instanceColor.g - 2.0 + 0.5) / 4.0; '}vColor.g = vColor.r; }   // photo forms (white bush v175, owner 'each bush in any tank should have a random color'): the colony's own position hash, never the group's planned form   // the composer chose this colony's colour form (ARRANGE rule 17); g carried the code, not a tint
        #endif` : ''}
        ${opt.scan && opt.scan.crust ? 'vCrust = aCrust;' : ''}
        ${opt.sway ? `
        #ifdef USE_INSTANCING
          float sph = instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.7;
        #else
          float sph = 0.0;
        #endif
        transformed.x += aSway * ${SW[0]} * sin(uTime * ${SW[2]} + sph + position.y * 2.0);
        transformed.z += aSway * ${SW[1]} * cos(uTime * ${SW[2]} * 0.76 + sph * 1.3 + position.y * 1.6);` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wp_ = vec4(transformed, 1.0); vec3 wn_ = objectNormal;
        #ifdef USE_INSTANCING
          wp_ = instanceMatrix * wp_; wn_ = mat3(instanceMatrix) * wn_;
        #endif
        vWPos = (modelMatrix * wp_).xyz; vWNrm = normalize(mat3(modelMatrix) * wn_);${SL ? ' { float d_ = distance(vWPos, cameraPosition); vSL = sceneLight(vec3(1.0), vWPos, vWNrm, ' + (opt.fish ? '1.0' : '0.0') + ', uTime, d_)' + (SA ? ' * exp(-d_ * vec3(0.011, 0.0040, 0.0030))' : '') + '; }' : ''}${VL ? `
        { float wk_ = smoothstep(0.45, 0.8, abs(vWNrm.y)), ct_ = 0.0, cw_ = 0.0; if (wk_ > 0.0) ct_ = causBoil(vWPos.xz + vWPos.y * vec2(0.3, 0.2)); if (wk_ < 1.0) cw_ = causBoil(vec2(abs(vWNrm.x) > abs(vWNrm.z) ? vWPos.z : vWPos.x, vWPos.y) + 13.7);
          vVL.x = smoothstep(uCausN.w - CAUS_B.z * 0.25, uCausN.w + CAUS_B.z * 0.75, mix(cw_, ct_, wk_)); vVL.yz = darkRG(vWPos, vWNrm); float dist = length(vWPos - cameraPosition);
          float fk_ = dist * uFogK, f = 1.0 - exp(-fk_ * fk_); f = max(f, uNight * smoothstep(7.0, 18.0, dist)); vVL.w = max(f, uCurt.z * smoothstep(0.0, uCurt.y, dist - uCurt.x));
          vVA = exp(-dist * mix(mix(vec3(0.03, 0.007, 0.0025), vec3(0.03, 0.009, 0.011), uGreen), vec3(0.03), uNight)); vVA *= ${opt.own !== undefined ? `mix(1.0, reefDark(vWPos, vWNrm), ${(+opt.own).toFixed(3)})` : 'reefDark(vWPos, vWNrm)'};${LIGHT43 ? ' vVA *= sceneLight(vec3(1.0), vWPos, vWNrm, 0.0, uTime, dist);' : ''}
          vec3 vd = (vWPos - cameraPosition) / max(dist, 1e-4); vVW = waterColor(vd); float nv_ = dot(vWNrm, vd), ndv = min(abs(nv_), 1.0), ie_ = 1.0 - ndv; vec3 N_ = ${mat.side === THREE.DoubleSide ? 'nv_ > 0.0 ? -vWNrm : vWNrm' : 'vWNrm'}, V_ = -vd;
          vVB.x = ie_ * ie_ * sqrt(ie_); vVB.y = ie_ * ie_ * ie_ * smoothstep(-0.5, 0.5, reflect(vd, N_).y); vVB.z = ie_ * ie_ * ie_ * (0.55 + 0.45 * N_.y);
          vec3 H_ = normalize(V_ + normalize(V_ + vec3(0.0, 1.2, 0.0))); float g_ = max(dot(N_, H_), 0.0); g_ *= g_; g_ *= g_; g_ *= g_; vVB.w = g_ * g_ * g_; }` : ''}`);
    let fs = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        ${VL ? '\n#define REEF_VLIT\n#define REEF_VLIT_F\nvarying vec4 vVL; varying vec3 vVA; varying vec3 vVW; varying vec4 vVB;\n' : ''}${SL ? ' varying vec3 vSL;' : ''} varying vec3 vWPos; varying vec3 vWNrm; uniform float uTime; uniform vec3 uWave; uniform vec4 uCausN; uniform sampler2D uCaustic; uniform float uFogK; uniform vec2 uTone; uniform vec3 uSoft; uniform vec3 uCurt; uniform float uGlow; uniform float uCausAmt; uniform float uCausReef; const vec3 CAUS_B = vec3(${CAUS_B.map((v) => (+v).toFixed(4)).join(', ')});
        ${CAUS_GLSL} uniform float uRim; uniform vec3 uSheen;
        ${opt.prism ? 'uniform vec4 uPrism; uniform float uPrismOn;' : ''}
        ${opt.fish ? 'uniform vec4 uLook; uniform vec4 uDrama; uniform vec2 uFishY; varying float vFy; varying float vFinW; varying float vPecD; uniform vec4 uPecOp; uniform float uFinPass;' : ''}
        float gH = 0.0;
        ${opt.photo ? 'uniform sampler2D uBump;' : ''}
        ${opt.grown ? 'uniform sampler2D uRamp; uniform sampler2D uCell; uniform vec4 uG1; uniform vec4 uG2; uniform vec4 uG3; uniform vec4 uG4; uniform vec4 uG5; varying vec4 vBake; varying vec3 vOPos; varying vec3 vONrm; float gExp = 0.5; float gCell = 0.5;' : ''}
        ${opt.detail ? 'uniform sampler2D uDetH; uniform float uDetAmt;' : ''}
        ${opt.fur ? 'uniform sampler2D uTent; uniform vec3 uFurGap; uniform vec3 uFurMid; uniform vec3 uFurTip; uniform vec3 uFurUnder; varying float vShell; varying vec2 vTUv;' : ''}
        ${(opt.photo || opt.grade || opt.grown || opt.scan) && !opt.fish ? 'uniform vec4 uLook;' : ''}
        ${opt.scan ? 'uniform sampler2D uRamp; uniform vec4 uS1; uniform float uSV;' + HEX_GLSL : ''}
        ${opt.scan && opt.scan.morph ? 'varying float vMorph;' : ''}
        ${opt.scan && opt.scan.skin ? 'uniform sampler2D uSpeck; uniform sampler2D uRampV; uniform vec4 uSk1; uniform vec4 uSk2; uniform vec3 uSkTint;' : ''}
        ${opt.scan && opt.scan.vbake ? 'varying vec4 vSkB; varying vec3 vSkO; varying vec3 vSkN;' : ''}
        ${(opt.scan && opt.scan.live && !opt.scan.vbake) ? 'varying vec3 vSkO; varying vec3 vSkN;' : ''}
        ${opt.scan && opt.scan.photo ? 'uniform float uPhFloor; uniform sampler2D uPhoto; uniform vec4 uPh1; uniform vec4 uPh2; uniform vec3 uPhCol; uniform vec3 uPhMean;' + (opt.scan.photo.forms ? ' uniform vec3 uPhForm[4];' : '') : ''}
        ${opt.scan && opt.scan.detail ? 'uniform sampler2D uDetail; uniform vec4 uDt1; uniform vec4 uDt2;' : ''}
        ${opt.scan && opt.scan.crust ? 'uniform sampler2D uCrust; uniform sampler2D uCrRamp; uniform vec4 uCr1; varying float vCrust;' : ''}
        float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
        float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * n3(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
        ${WATER_GLSL}`)
      .replace('#include <opaque_fragment>', `
        {
          vec3 toP = vWPos - cameraPosition; float dist = length(toP); vec3 vd = toP / max(dist, 1e-4);
          float caus = 0.1;   // (the sheen below reads it)
          {   // LIGHT PATCHES (see bakeCaustics / U.uCausN): two copies of a soft noise sliding apart; light where both are high. Steep faces
            // get their own copy on the wall's plane (the top-down one would stretch into streaks); none where enclosed, none at night; fish half
            float upF = smoothstep(-0.35, 0.55, vWNrm.y);
            vec3 an_ = abs(normalize(vWNrm)); float wk_ = smoothstep(0.45, 0.8, an_.y);
            // FADE IN PLACE (v143, owner 2026-11-24: v142's swing 'look like spotlights coming together and going apart. Stop throwing things at me.
            // Look at the light i said I liked and do that!' = his recording, Screen Recording 2026-11-24 120254.mp4). Its light, frame by frame (mean
            // taken out, x5): many small soft faint patches that FADE UP AND AWAY WHERE THEY ARE, each on its own timing; nothing slides, swings or
            // converges (median travel 4.8 px/s; half changed in 0.25 s, new in 0.5 s). So: two copies of the noise, each at a still random place,
            // cross-fade (sin^2 / cos^2, weights sum to 1, contrast held by the norm); a copy jumps to a new place only at its zero weight (unseen); the
            // fade's timing differs from spot to spot (CAUS_B.y), so patches come and go independently instead of pulsing together. Same 2 reads.
            float ct_ = 0.0, cw_ = 0.0;
#ifdef REEF_VLIT
            caus = vVL.x;
#else
            if (wk_ > 0.0) ct_ = causBoil(vWPos.xz + vWPos.y * vec2(0.3, 0.2));
            if (wk_ < 1.0) cw_ = causBoil(vec2(an_.x > an_.z ? vWPos.z : vWPos.x, vWPos.y) + 13.7);   // walls: the same, on the wall's own plane (still, never climbing)
            caus = smoothstep(uCausN.w - CAUS_B.z * 0.25, uCausN.w + CAUS_B.z * 0.75, mix(cw_, ct_, wk_));   // soft edges (v143: the recording's patches fade out at their rims)
#endif
            float co_ = 1.0; 
#ifdef REEF_ONE_READ
 if (uDarkK.x > 0.0) co_ = smoothstep(0.12, 0.42, darkRG(vWPos, normalize(vWNrm)).r);
#elif defined(REEF_SAME_READ)
 if (uDarkK.x > 0.0 && caus > 0.0) { vec3 cq_ = (vWPos + normalize(vWNrm) * 0.15 - uDarkMin) / uDarkSize; if (all(greaterThanEqual(cq_, vec3(0.0))) && all(lessThanEqual(cq_, vec3(1.0)))) co_ = smoothstep(0.12, 0.42, textureLod(uDark, cq_, 0.0).r); }   // no patch here = nothing to shade
#else
 if (uDarkK.x > 0.0) { vec3 cq_ = (vWPos + normalize(vWNrm) * 0.15 - uDarkMin) / uDarkSize; if (all(greaterThanEqual(cq_, vec3(0.0))) && all(lessThanEqual(cq_, vec3(1.0)))) co_ = smoothstep(0.12, 0.42, texture(uDark, cq_).r); }
#endif

            // LIGHT ONLY (2026-11-24, owner: "omg it looks like a leopard"): patches only ADD light; never darken between them
${WK ? `            {   // IN THE HULL (2026-12-27, owner: 'it looks more like a cartoon. I need hyperreal'): sky light only reaches in through the broken deck and side, so it fades with every metre from them; the sunlit sand and mound throw a little warm light back up
              vec3 n_ = normalize(vWNrm); float in_ = (1.0 - smoothstep(2.5, 3.7, abs(vWPos.z))) * (1.0 - smoothstep(5.2, 6.8, vWPos.y)) * (1.0 - smoothstep(8.4, 9.6, abs(vWPos.x)));
              float o_ = max(abs(vWPos.x + 0.1) - 1.6, 0.0), sky_ = exp(-o_ * o_ * 0.09) * (0.24 + 0.52 * clamp(0.45 + 0.55 * dot(n_, normalize(vec3(0.0, 0.72, 0.69))), 0.0, 1.0));
              ${opt.fish ? `{ /* a fish in the hull is only sunlit where the sun's slant line gets out through the broken deck or side */ vec2 t_ = vWPos.xz + (6.0 - vWPos.y) * vec2(0.2917, 0.625); float ys_ = vWPos.y + (3.0 - vWPos.z) / 0.625; float d1_ = smoothstep(-3.1, -2.4, t_.x) * (1.0 - smoothstep(2.4, 3.1, t_.x)) * smoothstep(-2.4, -1.8, t_.y), d2_ = smoothstep(-3.5, -2.8, vWPos.x) * (1.0 - smoothstep(2.7, 3.3, vWPos.x)) * (1.0 - smoothstep(4.8, 5.6, ys_)); outgoingLight -= reflectedLight.directDiffuse * in_ * (1.0 - max(d1_, d2_)) * 0.94; outgoingLight -= reflectedLight.directSpecular * in_ * (1.0 - max(d1_, d2_)); }
              ` : ''}vec3 b_ = vec3(-0.9, 1.3, -1.2) - vWPos; float r_ = dot(b_, b_);
              ${DV ? `if (in_ > 0.002) { /* THE HULL'S OWN DAYLIGHT (owner 2026-12-27: 'lighting is still terrible. you have to figure this out'): the shade had ~7 % light, so all one saw there was blue haze over black. Big soft light falls in through the broken deck and the open side, on the grain itself, and fades with distance */
                vec3 g_ = inverseTransformDirection(normalize(normal), viewMatrix), u_ = vec3(clamp(vWPos.x, -2.0, 1.8), 7.4, clamp(vWPos.z, -1.4, 1.4)) - vWPos, s_ = vec3(clamp(vWPos.x, -2.7, 2.6), clamp(vWPos.y, 1.4, 4.4), 3.6) - vWPos; float du_ = dot(u_, u_), ds_ = dot(s_, s_);
                float lu_ = clamp(dot(g_, u_ * inversesqrt(du_ + 0.01)) * 0.68 + 0.32, 0.0, 1.0) / (1.0 + du_ * 0.040), ls_ = clamp(dot(g_, s_ * inversesqrt(ds_ + 0.01)) * 0.68 + 0.32, 0.0, 1.0) / (1.0 + ds_ * 0.070);
                outgoingLight += in_ * diffuseColor.rgb * (vec3(0.80, 0.95, 1.0) * lu_ * ${HU[0].toFixed(3)} + vec3(0.92, 0.98, 0.94) * ls_ * ${HU[1].toFixed(3)} + vec3(0.70, 0.86, 1.0) * ${HU[2].toFixed(3)}); }` : ''}
              ${DV ? 'if (in_ > 0.002) ' : ''}outgoingLight += reflectedLight.indirectDiffuse * (mix(1.0, ${LIGHT43 && !DV ? '0.24 + 1.1 * sky_' : '0.07 + sky_'}, in_) - 1.0) + in_ * diffuseColor.rgb * vec3(0.50, 0.51, 0.42) * (0.25 + 0.75 * clamp(dot(n_, b_ * inversesqrt(r_ + 0.01)) * 0.6 + 0.4, 0.0, 1.0)) / (1.0 + r_ * 0.75); }
            {   // THE WRECK: sun ripples that dance (owner 2026-12-27: 'the lighting in Gemini is also on the floor and looks dynamic'). Follows the sun's slant, only on what the sun reaches (its direct light), so the ship's shade stays calm
              vec2 c_ = vWPos.xz - vWPos.y * vec2(0.2917, 0.625), q_ = c_ * 0.20; float t_ = uTime; vec2 b_ = (vec2(texture2D(uCaustic, c_ * 0.031 + t_ * 0.011).r, texture2D(uCaustic, c_ * 0.031 + 0.5 - t_ * 0.009).r) - 0.5);
              q_ += b_ * 0.34; float w1_ = texture2D(uCaustic, q_ + t_ * vec2(0.021, 0.013)).b, w2_ = texture2D(uCaustic, mat2(0.80, 0.60, -0.60, 0.80) * q_ * 1.27 - t_ * vec2(0.017, 0.024)).b;
              float line_ = ${LIGHT43 && !DV ? 'smoothstep(0.02, 0.85, (w1_ * w1_ + w2_ * w2_) * 0.5 + w1_ * w2_) * 1.15' : 'min(w1_, w2_) * 1.5 + w1_ * w2_ * 1.7'}, big_ = smoothstep(-0.22, 0.24, b_.x + 0.55 * b_.y);
              outgoingLight += reflectedLight.directDiffuse * (mix(0.62, 1.10, big_) - 1.0 + line_ * mix(0.35, 1.0, big_) * ${opt.fish ? '0.30' : opt.floor ? (LIGHT43 && !DV ? '0.62' : '1.05') : '0.75'}) * uCausN.z * exp(-dist * ${LIGHT43 && !DV ? '0.075' : '0.022'}); }
            if (false) ` : '            '}outgoingLight *= 1.0 + uCausAmt * uCausN.z * caus * mix(1.0, 0.8, upF) * co_${opt.fish ? ' * 0.5' : opt.floor ? '' : ' * uCausReef'};   // (uCausReef: the Reef light slider, not on the sand floor or fish) ON IN EVERY STAGE (v140, owner 2026-11-24 with a black-stage screenshot: 'the light disappears sometimes i'm not sure when or why'; it faded out for the ~80 s black stage). Before that (owner: 'the lighting bands go off and on'): kept through the colour changes
          }
          if (uWave.x > 0.0) {   // LIGHT WAVE (see U.uWave): three slow travelling bands at odd angles, walls get them sliding down; none where enclosed
            float ww_ = 6.2832 / uWave.y, kk_ = 6.2832 / uWave.z; vec2 qw_ = vWPos.xz + vWPos.y * vec2(0.35, 0.2);
            float lw_ = 0.5 * sin(dot(qw_, vec2(0.83, 0.56)) * kk_ - uTime * ww_) + 0.3 * sin(dot(qw_, vec2(-0.42, 0.91)) * kk_ * 1.37 - uTime * ww_ * 0.83 + 1.7) + 0.2 * sin(dot(qw_, vec2(0.97, -0.24)) * kk_ * 0.71 - uTime * ww_ * 1.21 + 4.1);
            float lo_ = 1.0; 
#ifdef REEF_ONE_READ
 if (uDarkK.x > 0.0) lo_ = smoothstep(0.05, 0.35, darkRG(vWPos, normalize(vWNrm)).r);
#else
 if (uDarkK.x > 0.0) { vec3 lq_ = (vWPos + normalize(vWNrm) * 0.15 - uDarkMin) / uDarkSize; if (all(greaterThanEqual(lq_, vec3(0.0))) && all(lessThanEqual(lq_, vec3(1.0)))) lo_ = smoothstep(0.05, 0.35, texture(uDark, lq_).r); }
#endif

            outgoingLight *= 1.0 + uWave.x * lw_ * lo_ * mix(0.6, 1.0, smoothstep(-0.5, 0.6, normalize(vWNrm).y));
          }
          outgoingLight += diffuseColor.rgb * uGlow;
#ifdef REEF_VLIT
          float ndv_ = min(abs(dot(normal, geometryViewDir)), 1.0);
          outgoingLight += diffuseColor.rgb * uRim * vVB.x + ${opt.eyes ? '(1.0 - eIn_) * ' : ''}uSheen * (0.35 + 0.65 * diffuseColor.rgb) * vVB.y * (0.6 + caus);
#else
          float ndv_ = abs(dot(normalize(normal), normalize(vViewPosition)));
          float ie_ = max(1.0 - ndv_, 0.0); outgoingLight += diffuseColor.rgb * uRim * ie_ * ie_ * sqrt(ie_);
          // sheen = the water's light mirrored at a grazing angle, so it comes only from where the mirror points: up toward the
          // lit surface = bright, down toward the deep = none (2026-11-19: a fixed glaze on every grazing surface washed whole
          // flanks pale mint whenever a fish was seen from above; from the side only edges graze, so that view barely changes)
          float skyR_ = smoothstep(-0.5, 0.5, reflect(vd, inverseTransformDirection(normalize(normal), viewMatrix)).y);
          outgoingLight += ${opt.eyes ? '(1.0 - eIn_) * ' : ''}uSheen * (0.35 + 0.65 * diffuseColor.rgb) * (ie_ * ie_ * ie_) * (0.6 + caus) * skyR_;
#endif
          ${opt.fur ? `{   // velvet: tentacle tips catch light at grazing angles; thin tissue lets light through from behind
            vec3 nw_ = inverseTransformDirection(normalize(normal), viewMatrix);
            outgoingLight += uFurTip * pow(1.0 - ndv_, 2.0) * 0.3 * step(-0.5, vShell);
            outgoingLight += diffuseColor.rgb * max(0.0, -dot(nw_, vec3(0.1408, 0.9856, 0.0939))) * 0.35;
          }` : ''}
          ${opt.grown ? `{   // grown coral: its own baked light. Hollows are dark because little water is seen from them (ao);
            // light from above reaches only what the colony itself does not shade (sky); wax = light inside soft tissue
            outgoingLight *= mix(1.0 - uG1.w, 1.0, vBake.x);
            outgoingLight += diffuseColor.rgb * vBake.y * uG2.w;
            { float wr_ = 0.5 + 0.5 * inverseTransformDirection(normalize(normal), viewMatrix).y; outgoingLight += diffuseColor.rgb * uG2.y * 2.0 * wr_ * wr_ * (0.25 + 0.75 * vBake.y); }   // wax: inflated tissue passes light on, so the light from above wraps round each part with no hard shadow edge
            outgoingLight += diffuseColor.rgb * uLook.x * uG5.y * (0.4 + 0.6 * ndv_) * (0.35 + 0.65 * vBake.x);   // the front light of the tank
            // COLOUR BY RANK: how brightly this point is lit, looked up in the species' table (tools/coral_solve.mjs). The table
            // maps our lit brightness, darkest to brightest, onto the video coral's own pixels, darkest to brightest, so a
            // colony shows the video's colours in the video's proportions; shadows and caustics still move it along the ramp.
            float x_ = sqrt(clamp(dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)) / 4.0, 0.0, 1.0));
            vec3 pal_ = texture2D(uRamp, vec2(x_ * 0.984375 + 0.0078125, 0.5)).rgb;
            pal_ *= 1.0 + (uG3.x * (gCell - 0.5) + uG4.w * (vBake.y - 0.5)) * vec3(1.0, 0.0, -1.0);   // polyp-to-polyp colour difference, as measured in the video
            pal_ = max(mix(vec3(dot(pal_, vec3(0.2126, 0.7152, 0.0722))), pal_, uG3.w), 0.0);   // saturation: solved (averaging and the water in between wash it out)
            outgoingLight = uG3.y > 0.5 ? vec3(x_) : pal_;
            if (uG3.y > 0.5) dist = 0.0;
          }` : ''}
          ${opt.scan ? `{   // scanned coral (src/scan.js): light baked from the real skeleton (occlusion), then COLOUR BY RANK as for grown corals
            float ao_ = ${opt.scan.vbake ? 'vSkB.x' : opt.scan.near ? 'texture2D(aoMap, vAoMapUv).r' : 'texture2D(normalMap, vNormalMapUv).b'};
            outgoingLight *= mix(1.0 - uS1.y, 1.0, ao_);
            outgoingLight += diffuseColor.rgb * uLook.x * uS1.z * (0.4 + 0.6 * ndv_) * (0.35 + 0.65 * ao_);   // the front light of the tank
            float x_ = sqrt(clamp(dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)) / 4.0, 0.0, 1.0));
            ${opt.scan.detail && (opt.scan.vbake || opt.scan.live) ? `vec3 prb_ = vec3(x_); float u_ = x_;
            {   // PHOTO DETAIL (lobo0R, CORALS-NEXT 3b): the real photo gives only a scalar detail d (tools/photo_detail.py: luminance
              // / mean, one monotone curve so its distribution at the video's pixel size matches the video's fine detail), triplanar
              // (3 reads). v = lit brightness x (1 + k (d - 1)); colour = the video's colour at v's rank (table from tools/coral_lut.py
              // on a probe of v), then saturation. ?g_probe=1 draws (x_, rank coordinate, raw detail) for the offline solve.
              vec3 bw_ = pow(abs(normalize(vSkN)), vec3(uDt1.w)); bw_ /= (bw_.x + bw_.y + bw_.z); vec3 tp_ = vSkO * uDt1.x;
              float t_ = ${TX}(uDetail, tp_.zy).r * bw_.x + ${TX}(uDetail, tp_.xz).r * bw_.y + ${TX}(uDetail, tp_.xy).r * bw_.z;
              float kf_ = uDt1.z * (1.0 - smoothstep(uDt2.y, 2.0 * uDt2.y, length(fwidth(tp_))));   // polyps fade before they reach a few screen px (TASTE 2.4); uDt2.y 0 = never
              if (uDt2.y <= 0.0) kf_ = uDt1.z;
              u_ = clamp(x_ * max(0.0, 1.0 + kf_ * (t_ * uDt1.y - 1.0)) * uDt2.x, 0.0, 1.0); prb_ = vec3(x_, u_, t_);
            }` : ''}
            vec3 pal_ = texture2D(uRamp, vec2(${opt.scan.detail && (opt.scan.vbake || opt.scan.live) ? 'u_' : opt.scan.photo && opt.scan.photo.lum ? '(x_ * uPh2.w)' : 'x_'} * 0.984375 + 0.0078125, ${opt.scan.morph ? 'vMorph' : '0.5'})).rgb;   // COLOUR FORMS (BEAUTY.md round 8): row = this colony's real colour form
            pal_ = max(mix(vec3(dot(pal_, vec3(0.2126, 0.7152, 0.0722))), pal_, uS1.w), 0.0) * uSV;   // uSV: brightness solved to the video's palette (shade.val, ARRANGE rule 17)
            ${opt.scan.crust && opt.scan.vbake ? `if (vCrust > 0.02) {   // ENCRUSTING LAYER (bommie): crustose coralline algae where the boot mask says (walls, shade), its
              // border broken by the crust photo's own relief (a knob reaches over the line, a pit stays rock); colour = the rock's own
              // lit luminance here x the video's coralline / rock brightness ratio; hue and mottling = the PHOTO's own colours by rank
              // (owner: "those colors are so nice"): the tile value t looks up crust_ramp (3 tile reads + 1 ramp read, inside the mask only)
              vec3 cw_ = pow(abs(normalize(vSkN)), vec3(4.0)); cw_ /= (cw_.x + cw_.y + cw_.z); vec3 cp_ = vSkO * uCr1.x;
              float ct_ = texture2D(uCrust, cp_.zy).r * cw_.x + texture2D(uCrust, cp_.xz).r * cw_.y + texture2D(uCrust, cp_.xy).r * cw_.z, cd_ = ct_ * uCr1.y;
              cd_ = min(cd_, 2.2);   // the photo's bright knob tops (d up to 5.6) only as far as twice the mean: render 1 read as white speckle
              float cm_ = smoothstep(0.46, 0.54, vCrust + 0.035 * (cd_ - 1.0));   // render 1 (0.22) / 3 (0.07): the relief cut the patches into speckle
              // SPECKLE FIX (owner "fix speckle"): the photo's knob-to-crevice range is a close-up; squeezed toward the tile mean
              // (0.178), more so with distance (x0.55 at 2 m -> x0.25 from 8 m), so crevices stay dark magenta, never black, and
              // at room distance the crust reads as one sheet of colour
              ct_ = mix(0.178, min(ct_, 0.36), mix(0.55, 0.25, smoothstep(2.0, 8.0, dist)));   // knob tops capped at the ramp's pale pink (above 0.36 it turns white: render 4 showed white flecks)
              vec3 cc_ = min(vec3(1.0), dot(pal_, vec3(0.2126, 0.7152, 0.0722)) * uCr1.z * texture2D(uCrRamp, vec2(ct_ * 0.996 + 0.002, 0.5)).rgb);
              pal_ = mix(pal_, cc_, cm_);
            }` : ''}
            ${opt.scan.skin ? `{   // LIVING SKIN: grooves (deepest measured share of the surface by occlusion) take the video's green cluster at the
              // same rank; then the measured pale speckle (one tile read, zero-mean so mips keep the mean)
              float gw_ = 1.0 - smoothstep(uSk2.x, uSk2.y, ao_);
              vec3 pv_ = texture2D(uRampV, vec2(x_ * 0.984375 + 0.0078125, 0.5)).rgb; pv_ = max(mix(vec3(dot(pv_, vec3(0.2126, 0.7152, 0.0722))), pv_, uS1.w), 0.0);
              pal_ = mix(pal_, pv_, gw_);
              ${opt.scan.vbake ? `vec3 bw_ = pow(abs(normalize(vSkN)), vec3(4.0)); bw_ /= (bw_.x + bw_.y + bw_.z); vec3 tp_ = vSkO * uSk1.x;
              float sk_ = ${TX}(uSpeck, tp_.zy).r * bw_.x + ${TX}(uSpeck, tp_.xz).r * bw_.y + ${TX}(uSpeck, tp_.xy).r * bw_.z;`
              : 'float sk_ = texture2D(uSpeck, vMapUv * uSk1.x).r;'}
              pal_ *= max(vec3(0.0), 1.0 + uSk1.y * (sk_ - uSk1.z) * uSkTint);
              if (uSk1.w > 0.5) { outgoingLight = vec3(x_, x_, step(0.5, gw_)); dist = 0.0; }
            }` : ''}
            ${opt.scan.photo && (opt.scan.vbake || opt.scan.live) ? `{   // PHOTO SKIN (lobo0P, CORALS-NEXT 3b): albedo = a real photo tile, triplanar (3 reads, no noise maths),
              // replacing the rank table's colour; the baked light (x_) shades it. Overall colour only is solved to the video:
              // colour = col x gain x (x_ / x50)^gamma x (photo / its mean, detail scaled by k), then saturation (uS1.w)
              vec3 bw_ = pow(abs(normalize(vSkN)), vec3(4.0)); bw_ /= (bw_.x + bw_.y + bw_.z); vec3 tp_ = vSkO * uPh1.x;
              vec3 ph_ = ${TX}(uPhoto, tp_.zy).rgb * bw_.x + ${TX}(uPhoto, tp_.xz).rgb * bw_.y + ${TX}(uPhoto, tp_.xy).rgb * bw_.z;
              float pk_ = uPh2.z > 0.0 ? uPh1.w * (1.0 - smoothstep(uPh2.z, 2.0 * uPh2.z, length(fwidth(tp_)))) : uPh1.w;   // polyps fade before a few screen px (TASTE 2.4); fade 0 = never
              ${opt.scan.photo.lum ? `pal_ *= max(0.0, 1.0 + pk_ * (dot(ph_, vec3(0.2126, 0.7152, 0.0722)) / dot(uPhMean, vec3(0.2126, 0.7152, 0.0722)) - 1.0));   // LUM (white bush): the photo's brightness detail on the colony's own colour-form row (pal_ above), so pink / gold / olive / cream forms stay`
              : opt.scan.photo.forms ? `int e_ = int(clamp(floor(vMorph * 8.0), 0.0, 7.0)), fi_ = e_ < 3 ? 0 : e_ < 6 ? 3 : e_ == 6 ? 1 : 2;   /* PALETTE (2026-12-04, measured: video 43 % light / pink / lilac vs ours 24 %, tan + yellow 39 % vs 18 %): pink 3/8, orchid 3/8, gold 1/8, olive 1/8 - still random per colony */ vec3 fc_ = fi_ == 0 ? uPhForm[0] : fi_ == 1 ? uPhForm[1] : fi_ == 2 ? uPhForm[2] : uPhForm[3];   // COLOUR FORMS from real photos (bush.json photo.forms): this colony's colour x the photo's BRIGHTNESS detail (no pink tint on the others)
              vec3 c_ = fc_ * uPh1.y * pow(max(max(x_, uPhFloor) / uPh1.z, 1e-4), uPh2.x) * max(0.0, 1.0 + pk_ * (dot(ph_, vec3(0.2126, 0.7152, 0.0722)) / dot(uPhMean, vec3(0.2126, 0.7152, 0.0722)) - 1.0));
              pal_ = max(mix(vec3(dot(c_, vec3(0.2126, 0.7152, 0.0722))), c_, uS1.w), 0.0) * uSV;`
              : `vec3 c_ = uPhCol * uPh1.y * pow(max(max(x_, uPhFloor) / uPh1.z, 1e-4), uPh2.x) * max(vec3(0.0), 1.0 + pk_ * (ph_ / uPhMean - 1.0));
              pal_ = max(mix(vec3(dot(c_, vec3(0.2126, 0.7152, 0.0722))), c_, uS1.w), 0.0) * uSV;`}
              if (uPh2.y > 0.5) { pal_ = ph_; dist = 0.0; }   // ?g_pprobe=1: the photo albedo alone (for the colour solve)
            }` : ''}
            float hs_ = smoothstep(0.05, 0.62, ao_); pal_ = max(mix(vec3(dot(pal_, vec3(0.2126, 0.7152, 0.0722))), pal_, 1.0 + 0.45 * (1.0 - hs_)), 0.0) * mix(vec3(1.07, 0.97, 0.98), vec3(1.0), hs_);   // the hollows keep MORE of their own colour, never grey
            pal_ *= mix(uSoft.z, 1.0, hs_) * (0.90 + 0.10 * inverseTransformDirection(normalize(normal), viewMatrix).y);   // shade between the branches and under them, so a pale coral has form, not one white sheet
            outgoingLight = uS1.x > 0.5 ? ${opt.scan.detail && (opt.scan.vbake || opt.scan.live) ? 'prb_' : 'vec3(x_)'} : ${opt.scan.skin ? '(uSk1.w > 0.5 ? outgoingLight : pal_)' : 'pal_'};
            if (uS1.x > 0.5) dist = 0.0;
          }` : ''}
          ${opt.photo || opt.grade ? 'outgoingLight += diffuseColor.rgb * uLook.x * (0.4 + 0.6 * ndv_);   // same front fill as the fish' : ''}
          ${opt.fish ? `
          {
            // uLook: front fill, saturation, gamma, membrane translucency
            vec3 Nw_ = inverseTransformDirection(normalize(normal), viewMatrix), Vw_ = -vd;
            const vec3 SUN_ = vec3(0.1408, 0.9856, 0.0939);
            float gloss_ = 1.0 - roughnessFactor, body_ = 1.0 - vFinW;
            // the tank's front light: travels with the viewer, so a fish is never a silhouette of itself
            outgoingLight += diffuseColor.rgb * uLook.x * (0.4 + 0.6 * ndv_)${WK ? ' * 0.45' : ''};
            // wet skin mirrors the bright water above; every scale tilts the mirror a little, which is the sparkle
            vec3 R_ = reflect(vd, Nw_);
            float fres_ = 0.05 + 0.95 * pow(1.0 - ndv_, 4.0);
            vec3 sky_ = mix(vec3(0.02, 0.07, 0.22), vec3(0.62, 0.86, 1.0), smoothstep(0.0, 0.85, R_.y));
            outgoingLight += sky_ * fres_ * gloss_ * (0.5 + 0.5 * body_) * 1.1;
            vec3 key_ = normalize(Vw_ + vec3(0.0, 0.9, 0.0));
            float sp_ = pow(max(dot(Nw_, normalize(key_ + Vw_)), 0.0), mix(10.0, 140.0, gloss_ * gloss_));
            outgoingLight += ${opt.eyes ? '(1.0 - 0.92 * eIn_) * ' : ''}(0.3 + 0.7 * diffuseColor.rgb) * sp_ * gloss_ * (0.25 + 0.75 * body_) * 0.9 * min(1.0, (mix(10.0, 140.0, gloss_ * gloss_) + 2.0) / 60.0);   // energy: a broad (matte) lobe is dimmer, not as bright as a sharp one (owner 2026-11-18, blue tang "very odd body shape": the matte flank's lobe, exponent ~36, laid one wide grey band over the black stripe). Glossy skins (exponent >= 58) unchanged
            // membranes let the light through from behind
            outgoingLight += diffuseColor.rgb * vFinW * uLook.w * (0.25 + 1.1 * max(dot(-Nw_, SUN_), 0.0) + 0.35 * (1.0 - ndv_));
            // TOP LIGHT (owner 2026-11-22: "the fish have some sort of dramatic lighting ... give it to my fish too"; ref/frames t8 / t28:
            // the video's fish are lit from straight above: back bright with a light edge along it, flanks falling off, belly in deep shade.
            // Ours were lit evenly by the front fill). Everything on the fish scaled from uDrama.x (belly, facing down) to uDrama.y (back,
            // facing up), fins half as much; plus a rim of light on the up-facing edge of the body.
            float up_ = Nw_.y, hy_ = clamp((vFy - uFishY.x) / max(1e-3, uFishY.y - uFishY.x), 0.0, 1.0), tk_ = clamp(0.75 * smoothstep(0.12, 0.88, hy_) + 0.25 * smoothstep(-0.85, 0.75, up_), 0.0, 1.0);   // mostly by height in the body (a flat fish's flank faces sideways), a little by the surface's own tilt
            outgoingLight *= mix(mix(max(0.3, uDrama.x), uDrama.x, smoothstep(0.04, 0.25, dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)))) /* Reef Room 2: pale paint takes the deeper shade, dark paint keeps 0.3 so it never goes black (v1: both 0.3) */, uDrama.y, tk_ * tk_ * (3.0 - 2.0 * tk_));   // fins too: the video's anal and belly fins sit in the same shade
            outgoingLight += diffuseColor.rgb * uDrama.z * body_ * pow(1.0 - ndv_, 2.0) * (smoothstep(0.15, 0.85, up_) + ${TOPB} * smoothstep(0.1, 0.9, -up_) * vec3(1.0, 0.95, 0.82));   // the second part: light thrown back up by the pale sand, along the belly's edge
            ${opt.prism ? PRISM_GLSL(opt) : ''}
            if (uDrama.w > 1.5) outgoingLight = vec3(hy_, tk_, 0.0);   // ?dramadbg: height in the body (red), light share (green)
          }` : ''}
          ${coral && VL ? 'outgoingLight = coralGrade(outgoingLight); { float gw_ = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)); outgoingLight += ' + (opt.flat ? '' : '(outgoingLight * 1.6 + vec3(0.05, 0.09, 0.16)) * uCGlow.x * vVB.z + ') + 'vec3(0.75, 0.88, 1.0) * uCGlow.y * vVB.w * (0.25 + gw_); }' : coral ? 'outgoingLight = coralGrade(outgoingLight); outgoingLight = coralGlow(outgoingLight, inverseTransformDirection(normalize(normal), viewMatrix), -vd, ' + (opt.flat ? '1.0' : 'ndv_') + ');' : ''}   ${''/* flat sheets (fan): no edge glow (BEAUTY.md round 9: a sheet seen at an angle is ALL edge, so the whole fan glowed and the grade blew it to white) */}
          ${opt.fish ? '' : `{ /* SHADE KEEPS ITS OWN COLOUR (2026-11-23, owner on the cave mouth: "no blue? you blind?"): in shade only the blue sky light is left, so
            shaded sand and rock turned navy (cave floor sand with the field off: rgb 4,24,36), a blue band where the sand runs under the rock.
            Where the reef field says the spot is shaded / enclosed, the light keeps its brightness but takes the surface's own colour. */
            float ro_ = reefOpenR(vWPos, normalize(vWNrm)), hk_ = 1.0 - smoothstep(0.05, 0.45, ro_);${opt.room ? ' { float dl_ = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722)), il_ = dot(reflectedLight.indirectDiffuse, vec3(0.2126, 0.7152, 0.0722)); hk_ = max(hk_, 0.9 * (1.0 - smoothstep(0.25, 0.65, dl_ / max(dl_ + il_, 1e-5)))); }   /* sand: also in the sun shadow (coral / rock shadow on the sand went navy) */' : ''} vec3 dc_ = diffuseColor.rgb / max(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)), 1e-3);
            ${opt.scan && opt.scan.photo && opt.scan.photo.xfloor ? 'hk_ *= 0.25;   /* scroll0 (2026-12-03): living tissue keeps its hue in shade (the full rule turned the yellow plate faces toward the rock grey) */' : ''}
            outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)) * dc_, hk_); }`}
          ${opt.fish ? `{ /* FISH IN THE CAVE (owner 2026-11-24: "when fish go inside the cave they should be affected by lighting"): out in the open a fish takes
            only 35 % of the reef darkness and x1.25 (owner 2026-11-18: "just the fish needed brightening"); where the field says the fish is ENCLOSED
            (inside the cave, under the arch) it takes the full darkness and no lift, the same as the cave rock around it, fading over open share 0.04-0.3 */
            float fo_ = 1.0; if (uDarkK.x > 0.0) { vec3 fq_ = (vWPos - uDarkMin) / uDarkSize; if (all(greaterThanEqual(fq_, vec3(0.0))) && all(lessThanEqual(fq_, vec3(1.0)))) fo_ = smoothstep(0.04, 0.3, texture(uDark, fq_).r); }
            outgoingLight *= mix(mix(1.0, reefDark(vWPos, normalize(vWNrm)), mix(0.6, 0.35, fo_)) * mix(1.1, 1.25, fo_), 0.24 + 0.86 * caveFade(vWPos), caveM(vWPos) * (1.0 - smoothstep(uCaveN.z, uCaveN.z + 0.12, vWPos.y))); /* 2026-11-24 owner 'i don't see any of the small fish in the cave': enclosed = 60 % of the darkness + x1.1 (was the full darkness: black on black) */ }` : VL ? '' : opt.own !== undefined ? `outgoingLight *= mix(1.0, reefDark(vWPos, normalize(vWNrm)), ${(+opt.own).toFixed(3)});` : 'outgoingLight *= reefDark(vWPos, normalize(vWNrm));'}${(opt.room || opt.cave) && !VL ? ' { float cm_ = caveM(vWPos)' + (opt.cave ? ' * vCave' : '') + '; if (cm_ > 0.0) outgoingLight = mix(outgoingLight, diffuseColor.rgb * caveL(vWPos, inverseTransformDirection(normalize(normal), viewMatrix))' + (opt.room ? ' * 0.5 * caveFade(vWPos)' : '') + ', cm_); }' : ''}   // fish (owner 2026-11-18: "just the fish needed brightening"): x1.25 and only 35 % of the reef darkness, so they read against the coral
outgoingLight = nightLight(outgoingLight, normalize(vWNrm).y, ${opt.fish || opt.floor || opt.rock || opt.fl === 0 ? '0.0' : (opt.fl || 1).toFixed(2)}, ${opt.fish ? '0.75' : '0.3'});
#ifdef REEF_VLIT
          outgoingLight *= vVA;
#else
          ${WK && opt.fish ? `{ /* fish take the light of the place they are in: full in the sun shaft, dusk in the hull's shade */ float i2_ = (1.0 - smoothstep(2.5, 3.7, abs(vWPos.z))) * (1.0 - smoothstep(5.2, 6.8, vWPos.y)) * (1.0 - smoothstep(8.4, 9.6, abs(vWPos.x))); vec2 t2_ = vWPos.xz + (6.0 - vWPos.y) * vec2(0.2917, 0.625); float y2_ = vWPos.y + (3.0 - vWPos.z) / 0.625, l2_ = max(smoothstep(-3.1, -2.4, t2_.x) * (1.0 - smoothstep(2.4, 3.1, t2_.x)) * smoothstep(-2.4, -1.8, t2_.y), smoothstep(-3.5, -2.8, vWPos.x) * (1.0 - smoothstep(2.7, 3.3, vWPos.x)) * (1.0 - smoothstep(4.8, 5.6, y2_))); float x2_ = max(abs(vWPos.x + 0.1) - 1.6, 0.0); outgoingLight *= mix(0.94, mix(0.30 + 0.32 * exp(-x2_ * x2_ * 0.12), 0.94, l2_), i2_);
            vec2 c2_ = (vWPos.xz - vWPos.y * vec2(0.2917, 0.625)) * 0.34; float r2_ = min(texture2D(uCaustic, c2_ + uTime * vec2(0.021, 0.013)).b, texture2D(uCaustic, c2_ * 1.27 - uTime * vec2(0.017, 0.024)).b); outgoingLight *= 1.0 + r2_ * 1.7 * mix(1.0, l2_, i2_) * smoothstep(-0.1, 0.7, inverseTransformDirection(normalize(normal), viewMatrix).y); }` : ''}
          ${WK ? `{ /* colour at 12 m down: the water has taken a share of the red, and strong colours sit closer to grey than a flash picture shows */ float g_ = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)); outgoingLight = max(mix(vec3(g_), outgoingLight, ${DV ? '1.0' : opt.fish ? (LIGHT43 ? '0.97' : '0.80') : LIGHT43 ? '0.90' : '0.68'}), 0.0) * ${DV ? 'vec3(1.0)' : (LIGHT43 ? 'vec3(1.0, 1.0, 0.97)' : 'vec3(0.90, 1.0, 1.03)')}; }` : ''}
          outgoingLight *= ${SA ? 'vSL' : `exp(-dist * ${WK && !DV ? (LIGHT43 ? 'vec3(0.011, 0.0040, 0.0030)' : 'vec3(0.017, 0.0045, 0.0030)') : 'mix(mix(vec3(0.03, 0.007, 0.0025), vec3(0.03, 0.009, 0.011), uGreen), vec3(0.03), uNight)'})`};   // (green stage: the water absorbs a little more blue, so far things go teal, not navy)   // NIGHT (owner 2026-11-18: "the black sky is still blue at the horizon"): the blue tint of the water's absorption made the far sand a navy band under the black; at night it dims grey instead
#endif
          ${SL && !SA ? 'outgoingLight *= vSL;' : SL || VL || !LIGHT43 ? '' : `outgoingLight = sceneLight(outgoingLight, vWPos, normalize(vWNrm), ${opt.fish ? '1.0' : '0.0'}, uTime, dist);`}
          ${opt.scan && opt.scan.photo && opt.scan.photo.forms ? 'float wl_ = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)); if (wl_ > 0.34) outgoingLight *= (0.34 + 0.40 * (1.0 - exp((0.34 - wl_) / 0.40))) / wl_;' : ''}   // WHITE TIPS (2026-12-22, white bush): sunlit tips burned to one flat white (the old scan too), so they had no roundness; a soft shoulder after grade + glow keeps form and polyps
          ${opt.fish ? (CALM ? rollGLSL(0.18, 0.46) : '') : '{ float tl_ = max(dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)), 1e-4); outgoingLight *= pow(tl_ / uTone.y, uTone.x - 1.0); ' + (opt.floor ? '' : 'float th_ = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)); if (th_ > uSoft.x) outgoingLight *= (uSoft.x + (uSoft.y - uSoft.x) * (1.0 - exp(-(th_ - uSoft.x) / (uSoft.y - uSoft.x)))) / th_;') + ' }'}${VIV ? vividGLSL + (CALM ? rollGLSL(0.16, 0.48) : '') : ''}   /* SOFT HIGHLIGHTS (owner 2026-12-22 'many of the corals too glaringly bright'): the contrast step above drove pale corals to pure white; above uSoft.x the brightness rolls off toward uSoft.y and the colour stays. Not the sand, not the fish */
#ifdef REEF_VLIT
          float f = vVL.w;
#else
          float fk_ = dist * uFogK, f = 1.0 - exp(-fk_ * fk_);${WK ? ' f = 1.0 - (1.0 - f) * exp(-max(dist - 0.6, 0.0) * ' + (DV ? '0.012' : LIGHT43 ? '0.011' : '0.030') + ');   /* the veil: every metre of water adds a little of its own light, so near and far part */' : ''}
          f = max(f, uNight * smoothstep(7.0, 18.0, dist));   // ...and the far floor melts into the black (the reef, 3-9 m, keeps its light)
          ${opt.room && opt.room[4] ? '' : 'f = max(f, uCurt.z * smoothstep(0.0, uCurt.y, dist - uCurt.x));'}   // blue curtain: whatever lies beyond the reef's far edge melts into the blue (the video's reef stands against blue, not a sand plain)
#endif
          ${opt.room ? `f = max(f, smoothstep(${opt.room[2].toFixed(2)}, ${opt.room[3].toFixed(2)}, length(vWPos.xz - vec2(${opt.room[0].toFixed(2)}, ${opt.room[1].toFixed(2)}))) * smoothstep(0.3, 1.2, dist));   /* 2026-11-19 smaller room: was 1.5-5 m (kept the foreground strip of sand); now only a trace right under the lens */   // Reef Room: the sand melts into the blue toward the room's edge (no horizon line). Owner 2026-11-18 ("still something on the horizon"): the floor drops away past r ~12 m; its rim was only ~half faded = a hard sand line, so the fade now ends at ROOM_IN + 0.5 (world.js) and is full from 5 m away` : ''}
          ${opt.melt ? `f = max(f, smoothstep(${opt.melt[2].toFixed(2)}, ${opt.melt[3].toFixed(2)}, length(vWPos.xz - vec2(${opt.melt[0].toFixed(2)}, ${opt.melt[1].toFixed(2)}))));   // the Wreck's sand ends in the blue (2026-12-29, owner: 'the sand extends too far')` : ''}
          ${(opt.room || opt.cave) && !VL ? 'f *= 1.0 - 0.9 * caveM(vWPos)' + (opt.cave ? ' * vCave' : '') + ';' : ''}   // no lit water haze over the dark of the cave: in the green stage it filled the hole with teal light (2026-12-22, 'way too light inside the cave')
          ${DV ? `f *= 1.0 - ${HU[3].toFixed(3)} * (1.0 - smoothstep(2.6, 3.8, abs(vWPos.z))) * (1.0 - smoothstep(5.6, 7.2, vWPos.y)) * (1.0 - smoothstep(8.4, 9.6, abs(vWPos.x))) * (1.0 - uNight);   // no sunlit haze over the dark of the hull (as in Room 2's cave)` : ''}
          outgoingLight = mix(outgoingLight, ${VL ? 'vVW' : 'waterColor(vd)'}, f);
        }
        #include <opaque_fragment>`);
    if (opt.fish) {      // the body shell is solid (fishkit aBody): only fins take the photo's alpha
      fs = fs.replace('#include <common>', '#include <common>\nvarying float vFilm; varying float vBody; varying float vSd; varying float vNoFin;')
        .replace('#include <map_fragment>', '#include <map_fragment>\n        diffuseColor.a = max(diffuseColor.a, step(0.5, vBody));\n        if (vBody < -0.5 && vNoFin > 0.99) discard;');   // the sheet is not drawn where the outline carries no fin (forehead, snout, chin): there it is only the photo's dark rim (dots along the ridge); elsewhere as before (cutting it along fin bases opened hairline gaps) (the cut-out photo has a soft dark rim just outside the fish, which showed as dots along the forehead once the shell met the outline)
      // THE FAR SIDE OF A CLOSED BODY IS NEVER SEEN (2026-12-26): fish are drawn two-sided for their fins, so every fish was painted twice over, 0.9-1.7 ms of a phone picture. Not along fin bases (that strip lies either way round). The bodies are wound inside out: their OUTSIDE is the back face. ?fishback=1 = as before
      if (!/[?&]fishback=1/.test(location.search)) fs = fs.replace('void main() {', 'void main() {\n  if (vBody > 0.98 && vNoFin > 0.98 && gl_FrontFacing) discard;');
      // FIN BASE HAIRLINE (2026-12-22, seams): the strip that closes the two flanks along a fin has opposite normals on its two sides and lay either way round to the lens, so
      // it lit up at random: a bright dashed line along the back fin. There the normal is simply the one that faces the viewer, as on the flank and the fin beside it.
      fs = fs.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (vBody > 0.5 && vNoFin < 0.9 && dot(vNormal, vNormal) < 0.97) { normal = normalize(vNormal + vec3(0.0, 0.0, 1e-5)); if (dot(normal, vViewPosition) < 0.0) normal = -normal; }`);
    }
    if (opt.topMap) {    // photo fish: up-facing parts take the real top-view photo (tools/top_skin.py), before the face (the face wins at the snout)
      fs = fs.replace('#include <common>', '#include <common>\nvarying vec3 vTop; uniform sampler2D uTopMap; uniform float uBrow;')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, max(roughnessFactor, 0.66), brow_);')   // the gloss map was stretched over the forehead like the colours were: a hard white line between the eyes (2026-12-23)
        .replace('#include <map_fragment>', `#include <map_fragment>
        float brow_ = 0.0;
        #ifdef USE_MAP
          { vec2 tgx_ = dFdx(vTop.xy), tgy_ = dFdy(vTop.xy); if (vTop.z > 0.002) { vec4 tt_ = textureGrad(uTopMap, vTop.xy, tgx_, tgy_); ${opt.eyes ? 'tt_.a *= 1.0 - eIn_; ' : ''}brow_ = vTop.z * tt_.a * step(vTop.x, uBrow); float tz_ = ${opt.lid ? 'smoothstep(0.38, 0.62, vTop.z)' : 'vTop.z'}; diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * tt_.rgb, tz_ * tt_.a);
            diffuseColor.a = mix(diffuseColor.a, 1.0, vTop.z * tt_.a); } }   // the back is SOLID: the body's top took the side photo's soft outline alpha, so from above it was cut away (seen through to the inside)
        #endif`);
    }
    if (opt.faceRelief) {   // the twenty new fish (2026-12-27): where the head-on picture shows, the scales' relief is read there too; the side picture's was dragged across the face as combed lines
      fs = fs.replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('dHdxy_fwd()', 'dHf_')).replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        vec2 dHf_ = dHdxy_fwd(); { vec2 bx_ = dFdx(vFace.xy), by_ = dFdy(vFace.xy); if (vFace.z > 0.002) { float b0_ = texture2D(bumpMap, vFace.xy).x; dHf_ = mix(dHf_, bumpScale * vec2(texture2D(bumpMap, vFace.xy + bx_).x - b0_, texture2D(bumpMap, vFace.xy + by_).x - b0_), vFace.z); } }${opt.topMap ? ' dHf_ *= 1.0 - 0.6 * vTop.z;' : ''}`);
    }
    if (opt.face) {      // photo fish: forward-facing parts take the head-on picture, stored in the same skin
      fs = fs.replace('#include <common>', '#include <common>\nvarying vec3 vFace;')
        .replace('#include <map_fragment>', `#include <map_fragment>
        #ifdef USE_MAP
          vec2 fgx_ = dFdx(vFace.xy), fgy_ = dFdy(vFace.xy); if (vFace.z > 0.002) { vec4 fFace = textureGrad(map, vFace.xy, fgx_, fgy_);   // (lionfish 2026-11-20) where the head-on picture is see-through (gap between eye tentacles, off the head) the side skin stays: was a black band on the forehead
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * fFace.rgb, vFace.z * smoothstep(0.3, 0.8, fFace.a)${opt.eyes ? ' * (1.0 - eIn_)' : ''}); }   // phone273: read only where the head-on picture, the back or the eye counts; the same colours as before
        #endif`);
    }
    if (opt.eyes) {      // MOVING EYES (src/eyes.js): inside the painted eye the picture is read as the front of a ball turned by vEyeA (forward, up; rad); the socket's edge and the wet highlight stay put
      const E = opt.eyes, d = E.dark || [0, 0, 1, 1, 0]; sh.uniforms.uEye = { value: new THREE.Vector4(E.c[0] / 2048, 1 - E.c[1] / 2048, E.r / 2048, d[4]) }; sh.uniforms.uEyeAt = { value: new THREE.Vector4(...(E.at || [0, 0, 0, 1e3])) }; sh.uniforms.uPup = { value: new THREE.Vector4(d[0] / 2048, -d[1] / 2048, d[2] / 2048, d[3] / 2048) };   // uniforms, so all fish share one program
      fs = fs.replace('#include <common>', '#include <common>\nvarying vec4 vEyeA; uniform vec4 uEye; uniform vec4 uPup;')
        .replace('#include <map_fragment>', `#include <map_fragment>
        float eIn_ = 0.0;
        #ifdef USE_MAP
          { float eR_ = uEye.z, eB_ = eR_ * 1.3; vec2 eC_ = uEye.xy, ed_ = vMapUv - eC_; float el_ = length(ed_);
            vec2 egx_ = dFdx(vMapUv), egy_ = dFdy(vMapUv); if (el_ < eR_ * 1.02 && vBody > -0.5) {
            vec2 ep_ = ed_ * min(1.0, eR_ / max(el_, 1e-6)) / eB_; vec3 e3_ = vec3(ep_, sqrt(max(0.0, 1.0 - dot(ep_, ep_))));
            float ec_ = cos(vEyeA.x), es_ = sin(vEyeA.x), fc_ = cos(vEyeA.y), fs2_ = sin(vEyeA.y);   // the skin's nose is at small x: forward = -x
            e3_.yz = vec2(fc_ * e3_.y - fs2_ * e3_.z, fs2_ * e3_.y + fc_ * e3_.z); e3_.xz = vec2(ec_ * e3_.x + es_ * e3_.z, ec_ * e3_.z - es_ * e3_.x);
            vec2 eq_ = e3_.xy * eB_; eq_ *= min(1.0, eR_ * 0.95 / max(length(eq_), 1e-6));   // turned past the painted edge: its last dark rim, never the skin beside the eye
            vec4 et_ = textureGrad(map, eC_ + eq_, egx_, egy_); et_.rgb *= 1.0 - uEye.w * (1.0 - smoothstep(0.8, 1.08, length((eq_ - uPup.xy) / uPup.zw)));
            if (vBody > -0.5) { eIn_ = (1.0 - smoothstep(eR_ * 0.93, eR_ * 1.02, el_)) * (1.0 - smoothstep(1.15, 1.4, length(vEyeA.zw)));   /* second part = distance on the BODY: near the ridge the forehead reads the same strip of the picture as the top of the eye, and it turned with it (owner 2026-12-23, lionfish) */ diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * et_.rgb, eIn_); } } }
        #endif`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (eIn_ > 0.0) { float es3_ = max(reflectedLight.directSpecular.r, max(reflectedLight.directSpecular.g, reflectedLight.directSpecular.b)); reflectedLight.directSpecular *= mix(1.0, smoothstep(0.5, 1.4, es3_), eIn_); reflectedLight.indirectSpecular *= 1.0 - 0.8 * eIn_; }   // a small wet glint, no grey film over the pupil`);
    }
    if (opt.fish) {      // see-through fins, MEASURED from footage (tools/fin_opacity.py; species finOpacity). uPecOp = (distance from the
      // fin base where the inner reading was taken, its opacity, distance of the edge reading, its opacity), in fish units.
      // uFinPass 4 / 5 (lionfish): one draw (addFilm in src/fish.js); vFilm 0 = the solid pixels (from 0.9 / 0.92), 1 = the copy of the fins that blends the rest
      fs = fs.replace('#include <alphatest_fragment>', `
        if (vPecD > 1e-4 && uPecOp.y > 0.0) diffuseColor.a *= mix(uPecOp.y, uPecOp.w, clamp((vPecD - uPecOp.x) / max(uPecOp.z - uPecOp.x, 1e-4), 0.0, 1.0));
        if (uFinPass > 3.5) { float cut_ = uFinPass > 4.5 ? 0.92 : 0.9; if (vFilm > 0.5 ? (diffuseColor.a >= cut_ || diffuseColor.a < 0.02) : diffuseColor.a < cut_) discard; if (vFilm < 0.5) diffuseColor.a = 1.0; }
        #include <alphatest_fragment>`);
    }
    if (opt.grown) {
      fs = fs.replace('#include <map_fragment>', `
        {
          vec3 bw = pow(abs(normalize(vONrm)), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
          float core_ = step(vBake.z, 0.03) * step(0.0001, uG4.y);   // the mass under the parts (age 0): it shows the parts end-on, at the pitch of the parts
          vec3 tp = vOPos * mix(uG1.x, uG4.y, core_);
          vec4 c_ = vec4(0.5);
          if (uG1.x > 0.0) {   // polyps at two sizes, the second read turned and shifted, so no tile grid shows: spongy, not cobbled
            vec3 tq = vec3(tp.x * 0.799 - tp.z * 0.602, tp.y, tp.x * 0.602 + tp.z * 0.799) * 1.93 + vec3(0.31, 0.57, 0.13);
            vec4 a_ = texture2D(uCell, tp.zy) * bw.x + texture2D(uCell, tp.xz) * bw.y + texture2D(uCell, tp.xy) * bw.z;
            vec4 b_ = texture2D(uCell, tq.zy) * bw.x + texture2D(uCell, tq.xz) * bw.y + texture2D(uCell, tq.xy) * bw.z;
            c_ = mix(a_, b_, 0.45);
          }
          float patch_ = fbm(vOPos * 6.0), fine_ = n3(vOPos * 75.0), fuzz_ = n3(vOPos * 170.0);
          // exposure: where this point sits between the darkest hollow and the palest tip of the colony
          gExp = clamp(0.06 + 0.56 * mix(1.0, vBake.x * vBake.x, uG5.x) + uG4.x * 0.5 * (vBake.w - 0.5) + uG1.z * 0.3 * vBake.z * vBake.z
                 + uG4.x * 0.3 * (patch_ - 0.5) + 0.06 * (fine_ - 0.5) + 0.05 * (fuzz_ - 0.5)
                 + mix(uG3.z * (uG1.y * (c_.b - 0.28) + uG2.x * 0.3 * (c_.g - 0.5) * c_.b), uG4.z * (c_.b - 0.5 + 0.3 * (c_.g - 0.5)), core_), 0.0, 1.0);   // grain = pale polyp tips (pit > 0) or dark mouths (pit < 0), each polyp a little different
          diffuseColor.rgb = vec3(0.12 + 0.6 * gExp); gCell = uG1.x > 0.0 ? c_.g : vBake.z;   // no polyp cells: each part carries its own random value   // neutral reflectance: the colour is given after lighting, from the video's own ramp
          gH = mix(c_.r, c_.b, 0.6);
        }`);
    }
    if (opt.scan && opt.scan.fade) {   // scan coral cross-fading with its picture card (src/world.js fillScan): instance colour r = share
      // of pixels drawn; the card draws exactly the other pixels (same screen-space dither), so the swap has no single-frame jump
      fs = fs.replace('#include <color_fragment>', `{ if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) < 1.0 - vColor.r) discard; }`);
    }
    if (opt.scan) {   // scanned coral: the scan's own colour as plain brightness (hue comes from the table); its baked normal map,
      // stored as x,y only (z rebuilt); uvs are glTF's (v flipped against Blender's bake), so y is turned round
      fs = fs.replace('#include <map_fragment>', opt.scan.vbake || opt.scan.live ? `
        { diffuseColor.rgb = vec3(0.5); }   // vertex-baked solid: no colour map; flat albedo (colour comes from the rank table)` : `
        { float a_ = dot(texture2D(map, vMapUv).rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = vec3(a_); }`);
      if (!opt.scan.near) fs = fs.replace('#include <normal_fragment_maps>', `
        { vec3 mapN = vec3(texture2D(normalMap, vNormalMapUv).xy * 2.0 - 1.0, 0.0); mapN.y = -mapN.y;
          mapN.z = sqrt(max(0.0, 1.0 - dot(mapN.xy, mapN.xy))); mapN.xy *= normalScale; normal = normalize(tbn * mapN); }`);
    }
    if (opt.fish || opt.photo || opt.grade) {      // display grade: richer and brighter than the raw photo, same for every species (and photo coral)
      fs = fs.replace('#include <color_fragment>', `#include <color_fragment>
        { float l_ = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
          diffuseColor.rgb = pow(max(mix(vec3(l_), diffuseColor.rgb, uLook.y), 0.0), vec3(uLook.z)); }`);
    }
    if (opt.triplanar) {
      fs = fs.replace('#include <map_fragment>', `
        #ifdef USE_MAP
          vec3 bw = pow(abs(vWNrm), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
          vec3 tp = vWPos * ${opt.triplanar.toFixed(3)};
          vec4 tri_ = texture2D(map, tp.zy) * bw.x + texture2D(map, tp.xz) * bw.y + texture2D(map, tp.xy) * bw.z;
          float cv_ = n3(vWPos * 7.0), cf_ = n3(vWPos * 55.0);
          gH = tri_.r + cf_ * 0.5;
          diffuseColor.rgb *= tri_.rgb * (0.66 + 0.5 * cv_) * (0.86 + 0.28 * cf_);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * diffuseColor.rgb * 1.5, 0.12 * (1.0 - cv_));
        #endif`);
    }
    if (opt.photo) {   // photo skin: the patch itself, mapped from three sides; relief from the patch's own detail
      fs = fs.replace('#include <map_fragment>', `
        #ifdef USE_MAP
          vec3 bw = pow(abs(vWNrm), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
          vec3 tp = vWPos * ${opt.photo.toFixed(3)};
          // a second read, turned 37 deg, 0.77x and shifted, mixed in by slow noise so the patch never visibly repeats
          vec3 tq = vec3(tp.x * 0.799 - tp.z * 0.602, tp.y, tp.x * 0.602 + tp.z * 0.799) * 0.77 + vec3(0.31, 0.57, 0.13);
          tq = vec3(tq.x, tq.y * 0.799 + tq.z * 0.602, -tq.y * 0.602 + tq.z * 0.799);
          float bm_ = smoothstep(0.25, 0.75, n3(vWPos * ${(opt.photo / 2.2).toFixed(3)}));
          vec4 tri_ = mix(texture2D(map, tp.zy) * bw.x + texture2D(map, tp.xz) * bw.y + texture2D(map, tp.xy) * bw.z,
                          texture2D(map, tq.zy) * bw.x + texture2D(map, tq.xz) * bw.y + texture2D(map, tq.xy) * bw.z, bm_);
          gH = mix(texture2D(uBump, tp.zy).r * bw.x + texture2D(uBump, tp.xz).r * bw.y + texture2D(uBump, tp.xy).r * bw.z,
                   texture2D(uBump, tq.zy).r * bw.x + texture2D(uBump, tq.xz).r * bw.y + texture2D(uBump, tq.xy).r * bw.z, bm_);
          diffuseColor.rgb *= tri_.rgb;
        #endif`);
    }
    if (opt.fur) {   // tentacle shells (corals.js carpet): cut by the tentacle map, coloured by height; base = gaps; underside tan
      fs = fs.replace('#include <map_fragment>', `
        {
          vec4 tm_ = texture2D(uTent, vTUv); float th_ = tm_.r * tm_.b;
          if (vShell > 0.0 && th_ < vShell) discard;
          vec3 c_ = vShell < -0.5 ? uFurUnder
                  : vShell > 0.0 ? mix(uFurMid, uFurTip, vShell * vShell)
                  : mix(mix(uFurGap, uFurMid, 0.3), uFurMid, smoothstep(0.0, 0.25, th_));   // gaps softened: the video reads as dense fuzz
          diffuseColor.rgb *= c_ * (vShell < -0.5 ? 1.0 : 0.7 + 0.6 * tm_.g);   // each tentacle keeps its own brightness from the photo
          gH = th_;
        }`);
    }
    if (opt.detail) {   // detail layer: seamless relief from a close-up photo (0.5 = flat), mapped from three sides on top
      // of the uv skin; pits darken, tips lighten, and the same height bends the normal (opt.relief)
      fs = fs.replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec3 dbw = pow(abs(vWNrm), vec3(4.0)); dbw /= (dbw.x + dbw.y + dbw.z);
          vec3 dp = vWPos * ${opt.detail.scale.toFixed(4)};
          float h_ = texture2D(uDetH, dp.zy).r * dbw.x + texture2D(uDetH, dp.xz).r * dbw.y + texture2D(uDetH, dp.xy).r * dbw.z;
          // (Fable) only a weak cavity term: pits slightly darker, nothing lightened, so the surface reads spongy, not knobbly
          diffuseColor.rgb *= max(0.0, 1.0 + uDetAmt * (h_ - 0.45) * 1.2);   // gentle grain in the colour; relief kept low
          float tip_ = 0.0;
          diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * ${(opt.detail.tip || [1.5, 1.5, 1.5]).map((v) => v.toFixed(3)).join(', ').replace(/^/, 'vec3(')}), vec3(1.0)), tip_);   // tips: MEASURED highlight / mean colour of the video coral
          gH = h_;
        }`);
    }
    if (opt.rock) {
      fs = fs.replace('#include <map_fragment>', `
        {
          vec3 rp = vWPos * 2.2;
          float rn = fbm(rp), rn2 = fbm(rp * 3.9 + 11.0), pore = fbm(rp * 7.0 + 3.0), pore2 = fbm(rp * 17.0 + 5.0);
          gH = rn * 0.5 + rn2 * 0.35 - (1.0 - smoothstep(0.3, 0.42, pore)) * 0.3 + pore2 * 0.12;
          vec3 rc = mix(vec3(0.24, 0.21, 0.19), vec3(0.64, 0.59, 0.52), smoothstep(0.3, 0.72, rn2));
          rc = mix(rc, vec3(0.52, 0.31, 0.48) * (0.6 + 0.8 * rn2), smoothstep(0.55, 0.63, fbm(vWPos * 0.8 + 3.0)) * 0.5);
          rc = mix(rc, vec3(0.25, 0.38, 0.19) * (0.6 + 0.8 * rn2), smoothstep(0.56, 0.66, fbm(vWPos * 1.2 + 20.0)) * smoothstep(0.0, 0.7, vWNrm.y) * 0.8);
          rc = mix(rc, vec3(0.78, 0.36, 0.1), smoothstep(0.7, 0.74, fbm(vWPos * 1.9 + 40.0)) * 0.8);
          rc = mix(rc, vec3(0.82, 0.78, 0.68), smoothstep(0.72, 0.76, fbm(vWPos * 2.3 + 70.0)) * 0.6);
          rc *= mix(0.5, 1.0, smoothstep(0.3, 0.42, pore)) * (0.7 + 0.6 * pore2);
          diffuseColor.rgb *= rc * 2.0;
        }`);
    }
    if (opt.relief) {
      fs = fs.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 sp_ = -vViewPosition; vec3 dpx = dFdx(sp_), dpy = dFdy(sp_); float hx = dFdx(gH), hy = dFdy(gH);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1) * faceDirection;
          normal = normalize(abs(det) * normal - ${opt.relief.toFixed(4)} * sign(det) * (hx * r1 + hy * r2));
        }`);
    }
    fs = fs.replace('#include <lights_fragment_begin>', '/*LIGHTS_BEGIN*/\n' + THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= reefSun(vWPos, normalize(vWNrm));'));   // static baked sun shadow (no shadow map). /*LIGHTS_BEGIN*/ = where the chunk starts: later patches (the carpet's cream underside, main.js placeCarpet) hook there (2026-11-24: hooking '#include <lights_fragment_begin>' silently missed once this expanded it = carpet underside green again)
    if (FOCUS_ON) fs = fs.replace('void main() {', 'uniform vec4 uFocus; uniform sampler2D tFocus;\nvoid main() {').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  if (uFocus.y > 0.0) gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(tFocus, gl_FragCoord.xy * uFocus.zw).rgb, smoothstep(uFocus.x, uFocus.y, 1.0 / gl_FragCoord.w));');   // soft background (src/softfocus.js)
    sh.fragmentShader = fs;
  };
  if (opt.grown) mat.userData.grown = true;
  mat.customProgramCacheKey = () => 'uw' + (VIV ? 'V' : '') + (opt.eyes ? 'E' : '') + (coral ? 'C' : '') + (opt.faceRelief ? 'R' : '') + (opt.prism ? 'P' : '') + (opt.lid ? 'L' : '') + JSON.stringify([opt.melt || 0, !!opt.fish, !!opt.face, !!opt.topMap, opt.sway || false, !!opt.floor, opt.triplanar || 0, !!opt.rock, opt.fl === undefined ? 1 : opt.fl, opt.relief || 0, opt.photo || 0, !!opt.grade, opt.detail ? opt.detail.scale : 0, opt.fur ? opt.fur.h : 0, opt.grown ? 1 : 0, opt.scan ? (opt.scan.near ? 2 : 1) + (opt.scan.fade ? 10 : 0) : 0, !!opt.flat].concat(opt.scan && (opt.scan.skin || opt.scan.vbake) ? [!!opt.scan.skin, !!opt.scan.vbake] : []).concat(opt.scan && opt.scan.photo ? ['photo' + (opt.scan.photo.lum ? 'L' : '') + (opt.scan.photo.forms ? 'F' : '') + (opt.scan.photo.xfloor ? 'K' : '')] : []).concat(opt.scan && opt.scan.live ? ['live'] : []).concat(opt.scan && opt.scan.detail ? ['detail'] : []).concat(opt.scan && opt.scan.crust ? ['crust'] : []).concat(opt.scan && opt.scan.morph ? ['morph' + opt.scan.morph] : []).concat(opt.scan && opt.scan.lumps ? ['lumps' + opt.scan.lumps.k + ',' + opt.scan.lumps.amp] : []).concat(opt.room ? ['room' + opt.room.join(',')] : []));
  return mat;
}

// The surrounding blue, with the bright rippling surface overhead.
export function makeDome() {
  const mat = new THREE.ShaderMaterial({
    // PERF (2026-11-17): drawn LAST of the solid things, pinned to the far plane with the depth test on, so it is shaded
    // only on the pixels where nothing else stands (it used to be drawn first under the whole screen and painted over).
    // Same picture: everything nearer than the far plane still covers it.
    side: THREE.BackSide, depthWrite: false, depthTest: true,
    uniforms: { uTime: U.uTime, uCaustic: U.uCaustic, uSurf: U.uSurf, uNight: U.uNight, uGreen: U.uGreen, uMood: U.uMood },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }',
    fragmentShader: /* glsl */`
      varying vec3 vDir; uniform float uTime; uniform sampler2D uCaustic; uniform float uSurf;
      ${WATER_GLSL}
      void main(){
        vec3 d = normalize(vDir); vec3 c = vec3(0.0);   // owner 2026-11-18 ("still a band"): waterColor already carries (1 - uNight); the dome used to multiply it AGAIN, so mid-fade the sky went black ~(1-n)^2 while the fogged far sand faded (1-n) = a navy strip. Only the surface glints get the factor here now
        ${WK ? `if (d.y > 0.06) {   // the surface from below: ripples pulled long by the low angle, and shafts of light that hang down from it
          vec2 q = (cameraPosition.xz + d.xz / d.y * max(1.0, uSurf - cameraPosition.y));
          float a1 = texture2D(uCaustic, q * 0.021 + uTime * vec2(0.010, 0.006)).r, a2 = texture2D(uCaustic, q * 0.047 - uTime * vec2(0.008, 0.012)).r, a3 = texture2D(uCaustic, q * 0.11 + uTime * vec2(0.013, -0.009)).r;
          float r1 = 1.0 - abs(2.0 * a1 - 1.0), r2 = 1.0 - abs(2.0 * a2 - 1.0), r3 = 1.0 - abs(2.0 * a3 - 1.0), a4 = texture2D(uCaustic, q * vec2(0.19, 0.31) - uTime * vec2(0.017, 0.011)).r, rip = r2 * 0.34 + r3 * 0.38 + (1.0 - abs(2.0 * a4 - 1.0)) * 0.28, w = smoothstep(0.22, 0.50, d.y) * (0.55 + 0.75 * a1);
          c += vec3(0.42, 0.58, 0.60) * (pow(clamp(rip, 0.0, 1.0), 9.0) * 2.6 - 0.10) * w;
          c += vec3(0.7, 0.8, 0.8) * pow(max(dot(d, normalize(vec3(0.24, 1.0, 0.05))), 0.0), 9.0) * 0.8;
        }
        { vec3 s_ = d - 0.42 * vec3(0.24, 1.0, 0.05); float az = atan(s_.x, s_.z) * 0.159155, b1 = texture2D(uCaustic, vec2(az * 3.0, 0.13 + uTime * 0.0050)).r, b2 = texture2D(uCaustic, vec2(az * 7.0, 0.61 - uTime * 0.0071)).r;
          float ray = smoothstep(0.42, 0.86, b1 * 0.55 + b2 * 0.45); c += vec3(0.16, 0.42, 0.52) * ray * smoothstep(-0.02, 0.36, d.y) * 0.62; }
        if (false) {
` : `        if (d.y > 0.03) {
`.trimStart()}          vec2 p = (cameraPosition.xz + d.xz / d.y * max(1.0, uSurf - cameraPosition.y)) * 0.045;
          float s = min(texture2D(uCaustic, p + uTime * vec2(0.012, 0.008)).r, texture2D(uCaustic, p * 1.4 - uTime * vec2(0.009, 0.013)).r);
          float w = smoothstep(0.3, 0.95, d.y);
          c += vec3(0.2, 0.45, 0.85) * s * 1.6 * w;
          c += vec3(0.35, 0.55, 0.8) * pow(max(dot(d, normalize(vec3(0.18, 1.0, 0.12))), 0.0), 26.0);
        }
        gl_FragColor = vec4(waterColor(d) + c * (1.0 - uNight), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), mat); m.renderOrder = 1e6; m.frustumCulled = false; return m;
}

// Tiny drifting motes that give the water depth.
export function makeMotes(count = 1400, size = 26) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(count * 3), s = new Float32Array(count);
  for (let i = 0; i < count; i++) { p[i * 3] = Math.random() * size; p[i * 3 + 1] = Math.random() * size; p[i * 3 + 2] = Math.random() * size; s[i] = Math.random(); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(s, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: U.uTime, uSize: { value: size }, uPx: { value: 1 }, uNight: U.uNight },
    vertexShader: /* glsl */`
      attribute float aSeed; uniform float uTime; uniform float uSize; uniform float uPx; uniform float uNight; varying float vA;
      void main(){
        vec3 p = position + vec3(sin(uTime * 0.2 + aSeed * 40.0) * 0.4 + uTime * 0.05, uTime * (0.015 + aSeed * 0.02), cos(uTime * 0.17 + aSeed * 30.0) * 0.4);
        p = mod(p - cameraPosition + uSize * 0.5, uSize) - uSize * 0.5 + cameraPosition;
        vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * (1.5 + aSeed * 3.0) * 4.0 / max(d, 0.3);
        vA = (1.0 - smoothstep(uSize * 0.25, uSize * 0.5, d)) * smoothstep(0.25, 1.2, d) * (0.25 + 0.5 * aSeed);
        float tw_ = sin(uTime * (0.5 + aSeed) + aSeed * 90.0); vA *= mix(1.0, 1.5 * pow(max(tw_, 0.0), 6.0) * step(0.6, aSeed), uNight);   // at night: living sparks (plankton that light up), a few at a time
      }`,
    fragmentShader: 'varying float vA; uniform float uNight; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(mix(vec3(0.75, 0.88, 1.0), vec3(0.15, 0.75, 1.0), uNight), (1.0 - smoothstep(0.1, 0.5, r)) * vA); }',
  });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; return pts;
}

// Shafts of sunlight slanting down through the water.
export function makeRays(count = 26, area = 44) {
  const pos = [], cen = [], cor = [], idx = [];
  const FINE = PHONE && !/[?&]oldwater=1/.test(location.search);   // phones (2026-12-22): the shafts overlap several times over the screen and worked out four sines a pixel; now worked out at the points of a 28 x 6 net, same picture
  for (let i = 0; i < count; i++) {
    const cx = Math.random() * area, cz = Math.random() * area, seed = Math.random(), wdt = 1.2 + Math.random() * 2.6;
    if (FINE) { const b0 = pos.length / 3; for (let r = 0; r <= 6; r++) for (let c = 0; c <= 28; c++) { pos.push(0, 0, 0); cen.push(cx, cz, seed, wdt); cor.push(c / 28, r / 6); if (r < 6 && c < 28) { const q = b0 + r * 29 + c; idx.push(q, q + 1, q + 29, q + 1, q + 30, q + 29); } } continue; }
    for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { pos.push(0, 0, 0); cen.push(cx, cz, seed, wdt); cor.push(u, v); }
    const b = i * 4; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aCen', new THREE.Float32BufferAttribute(cen, 4)); g.setAttribute('aCor', new THREE.Float32BufferAttribute(cor, 2)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uTime: U.uTime, uArea: { value: area }, uNight: U.uNight, uMood: U.uMood },
    vertexShader: /* glsl */`
      attribute vec4 aCen; attribute vec2 aCor; uniform float uTime; uniform float uArea; varying vec2 vC; varying float vS; varying float vD; ${FINE ? 'varying float vA; uniform float uNight;' : ''}
      void main(){
        vec2 c = aCen.xy + vec2(uTime * 0.12, uTime * 0.07);
        c = mod(c - cameraPosition.xz + uArea * 0.5, uArea) - uArea * 0.5 + cameraPosition.xz;
        vec3 base = vec3(c.x, -3.0, c.y);
        vec3 toC = normalize(vec3(cameraPosition.x - c.x, 0.0, cameraPosition.z - c.y));
        vec3 right = vec3(toC.z, 0.0, -toC.x);
        vec3 p = base + right * (aCor.x - 0.5) * aCen.w + vec3(0.22, 1.0, 0.14) * aCor.y * 20.0;
        vC = aCor; vS = aCen.z; vD = distance(p.xz, cameraPosition.xz);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        // PERF (2026-11-17): a shaft whose four corners all lie inside 2 m or beyond 21 m adds exactly nothing (the fade
        // below is 0 there, and vD between corners stays inside the corners' range), so drop it before any pixel runs
        vec2 h_ = right.xz * 0.5 * aCen.w, t_ = vec2(4.4, 2.8), q_ = c - cameraPosition.xz;
        float d0 = length(q_ - h_), d1 = length(q_ + h_), d2 = length(q_ - h_ + t_), d3 = length(q_ + h_ + t_);
        if (max(max(d0, d1), max(d2, d3)) <= 2.0 || min(min(d0, d1), min(d2, d3)) >= 21.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        ${FINE ? `float s = sin(vC.x * 3.14159); s *= s;
        float streak = 0.55 + 0.45 * sin(vC.x * 23.0 + vS * 40.0 + uTime * 0.6) * sin(vC.x * 9.0 - uTime * 0.35 + vS * 9.0);
        float a = s * streak * smoothstep(0.0, 0.25, vC.y) * (0.35 + 0.65 * vC.y) * (0.5 + 0.5 * sin(uTime * 0.5 + vS * 30.0));
        a *= smoothstep(2.0, 7.0, vD) * (1.0 - smoothstep(14.0, 21.0, vD)); vA = a * 0.2;` : ''}
      }`,
    fragmentShader: FINE ? 'varying float vA; uniform float uNight; uniform vec2 uMood; void main(){ gl_FragColor = vec4(mix(vec3(0.42, 0.68, 1.0) * (1.0 - uNight) + vec3(0.30, 0.42, 0.58) * uNight * uMood.y, vec3(1.9, 1.05, 0.42), uMood.x) * max(vA, 0.0), 1.0); }' : /* glsl */`
      uniform float uTime; uniform float uNight; uniform vec2 uMood; varying vec2 vC; varying float vS; varying float vD;
      void main(){
        float s = sin(vC.x * 3.14159); s *= s;
        float streak = 0.55 + 0.45 * sin(vC.x * 23.0 + vS * 40.0 + uTime * 0.6) * sin(vC.x * 9.0 - uTime * 0.35 + vS * 9.0);
        float a = s * streak * smoothstep(0.0, 0.25, vC.y) * (0.35 + 0.65 * vC.y) * (0.5 + 0.5 * sin(uTime * 0.5 + vS * 30.0));
        a *= smoothstep(2.0, 7.0, vD) * (1.0 - smoothstep(14.0, 21.0, vD));
        gl_FragColor = vec4(mix(vec3(0.42, 0.68, 1.0) * (1.0 - uNight) + vec3(0.30, 0.42, 0.58) * uNight * uMood.y, vec3(1.9, 1.05, 0.42), uMood.x) * a * 0.2, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 5; return mesh;
}

// Lens finish: soft vignette and a little grain, multiplied over the picture.
export function makeFinish() {
  // PHONES (2026-12-22; his list: no water layers = 6.9 ms less): the old finish blended the WHOLE screen for a corner shade and an invisible grain. Now a ring that only covers where the shade is.
  if (PHONE && !/[?&]oldwater=1/.test(location.search)) { const R = 8, A = 40, p = [], v = [], ix = []; for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) { const a = j / A * Math.PI * 2, r = 0.36 + 0.44 * i / R, t = Math.min(1, Math.max(0, (r - 0.35) / 0.6)); p.push(Math.cos(a) * r * 2, Math.sin(a) * r / 0.85 * 2, 0); v.push(1 - t * t * (3 - 2 * t) * 0.42); }
    for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j; ix.push(a, a + 1, a + A + 1, a + 1, a + A + 2, a + A + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aV', new THREE.Float32BufferAttribute(v, 1)); g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, vertexShader: 'attribute float aV; varying float vV; void main(){ vV = aV; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying float vV; void main(){ gl_FragColor = vec4(vec3(vV), 1.0); }' })); m.frustumCulled = false; m.renderOrder = 999; return m; }
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor,
    uniforms: { uTime: U.uTime },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */`
      varying vec2 vUv; uniform float uTime;
      void main(){
        vec2 q = vUv - 0.5; float v = 1.0 - smoothstep(0.35, 0.95, length(q * vec2(1.0, 0.85))) * 0.42;
        float g = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 91.0, vec2(12.9898, 78.233))) * 43758.5453);
        gl_FragColor = vec4(vec3(v * (0.965 + 0.035 * g)), 1.0);
      }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); m.frustumCulled = false; m.renderOrder = 999; return m;
}
