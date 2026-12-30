// SOFT BACKGROUND FOR THE CLOSE-UPS (v250, owner's pick 6). ?softbg=0 = off
// A usual depth blur reads the whole finished picture several times a pixel, which this graphics chip cannot spare. Here everything BEYOND the subject is drawn first into a corner a third
// of the size (a ninth of the pixels), softened with one round lens-shaped blur, and laid behind; then only the near things are drawn at full size over it. Each reef material fades into the
// soft picture between the two depths (a few lines at the end of water.js underwater), so there is no edge where one takes over, and nothing near bleeds into the blur.
// Drawn to the screen's own buffer and copied out, NOT into a render target: three.js would build every shader a second time for a target (a freeze of seconds).
import * as THREE from 'three';
const K = 3, FAR0 = 13;   // FAR0: beyond the room = focus off
export function softFocus({ renderer, scene, camera, U, finish, rays, dome, Q }) {
  if (Q.get('softbg') === '0') return null;
  let tex = null, rt = null, w = 0, h = 0, inv = 1 / FAR0; const far = camera.clone(false), sz = new THREE.Vector2(), P0 = new THREE.Vector2();
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  // one disc of 30 taps on a golden-angle spiral; bright spots count a little more, as they do in a lens
  const blur = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, r: { value: new THREE.Vector2() } }, vertexShader: VS,
    fragmentShader: 'varying vec2 vUv; uniform sampler2D t; uniform vec2 r; void main(){ vec3 s = vec3(0.0); float W = 0.0; for (int i = 0; i < 30; i++) { float a = float(i) * 2.39996, q = sqrt((float(i) + 0.5) / 30.0); vec3 c = texture2D(t, vUv + vec2(cos(a), sin(a)) * q * r).rgb; float k = 0.35 + dot(c, vec3(0.33)); s += c * k; W += k; } gl_FragColor = vec4(s / W, 1.0); }' });
  const back = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null } }, vertexShader: VS, fragmentShader: 'varying vec2 vUv; uniform sampler2D t; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.0); }' });
  const g = new THREE.PlaneGeometry(2, 2), bs = new THREE.Scene(), bq = new THREE.Mesh(g, blur), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), bg = new THREE.Mesh(g, back); bq.frustumCulled = bg.frustumCulled = false; bs.add(bq); bg.renderOrder = -1e4; bg.visible = false; scene.add(bg);
  const S = { on: false, F: FAR0, pairs: 0 };
  const size = () => { renderer.getDrawingBufferSize(sz); const a = Math.max(2, Math.floor(sz.x / K)), b = Math.max(2, Math.floor(sz.y / K)); if (a === w && b === h) return; w = a; h = b; if (tex) tex.dispose(); if (rt) rt.dispose();
    tex = new THREE.FramebufferTexture(w, h); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); blur.uniforms.t.value = tex; back.uniforms.t.value = rt.texture; U.tFocus.value = rt.texture; };
  // want: metres from the lens where things begin to soften (0 / undefined = everything sharp). Eased in 1/metres: like turning a lens's ring, the farthest things go first
  S.ease = (want, dt) => { const g1 = 1 / Math.min(FAR0, want || FAR0); inv += (g1 - inv) * (1 - Math.exp(-dt / 1.3)); S.F = 1 / inv; S.on = S.F < FAR0 * 0.93; };
  S.snap = (want) => { inv = 1 / Math.min(FAR0, want || FAR0); S.F = 1 / inv; S.on = S.F < FAR0 * 0.93; };
  S.render = () => {
    if (!S.on) return renderer.render(scene, camera); size(); const F1 = S.F, F2 = F1 * 1.45, pr = renderer.getPixelRatio(), W = sz.x / pr, H = sz.y / pr; S.pairs++;
    far.position.copy(camera.position); far.quaternion.copy(camera.quaternion); far.projectionMatrix.copy(camera.projectionMatrix); far.fov = camera.fov; far.aspect = camera.aspect; far.near = F1 * 0.985; far.far = camera.far; far.updateProjectionMatrix();
    const f0 = finish.visible, r0 = rays.visible, d0 = dome.visible, n0 = camera.far; finish.visible = false;
    renderer.setScissorTest(true); renderer.setViewport(0, 0, w / pr, h / pr); renderer.setScissor(0, 0, w / pr, h / pr); const L = Q.get('softlod') === '0' ? null : window.LODC; if (L) L.far = 0.03; renderer.render(scene, far); if (L) L.far = 0; renderer.copyFramebufferToTexture(P0, tex);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.setScissor(0, 0, W, H);
    const rr = h * 0.007 *   /* 2026-12-24, owner: 'obviously purposeless and exagerated' (was 0.021): a hint of a lens, not a smear; and only in the true close-ups (src/relaxviews.js) */ Math.min(1, Math.max(0, (FAR0 / F1 - 1) / 1.6)); blur.uniforms.r.value.set(rr / w, rr / h); renderer.setRenderTarget(rt); renderer.render(bs, oc); renderer.setRenderTarget(null);
    finish.visible = f0; rays.visible = false; dome.visible = false; bg.visible = true; camera.far = F2 * 1.004; camera.updateProjectionMatrix(); U.uFocus.value.set(F1, F2, 1 / sz.x, 1 / sz.y);
    renderer.render(scene, camera);
    camera.far = n0; camera.updateProjectionMatrix(); U.uFocus.value.set(0, 0, 0, 0); bg.visible = false; rays.visible = r0; dome.visible = d0; };
  return S;
}
