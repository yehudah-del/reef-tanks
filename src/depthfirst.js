// WHAT IS HIDDEN IS NEVER PAINTED (2026-12-23, owner: 'framerate on computer took a hit ... zero loss of quality'). The bushy corals and the rocks stand in front of each other and of themselves: the
// computer painted every branch, then painted the nearer one over it (tools/pcswitch.mjs 'nothing hidden painted': 5 of 17 ms). Their bare shapes are drawn first, depth only (no colour, no light:
// almost free), pushed a hair back so the real drawing always wins; then each pixel is painted about once. Same picture.
// Only solid pieces that do not bend in the shader: scan corals and the rocks. Computer only (phones are held back by triangles, not pixels). ?depthof=<name pattern>
export function depthFirst({ THREE, scene, L, kinds, bend }) {
  const re = new RegExp(kinds || '^(scan:(wbush|staghorn|tablec|finger)|bommie$|tower$|terrace$)'), mat = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 }), out = [], src = [];
  scene.traverse((o) => { const m = [].concat(o.material)[0]; if (o.isMesh && re.test(o.name) && !m.transparent && !m.alphaTest && !/\dfx?$/.test(o.name)) src.push(o); });   // ...f, ...fx = the dissolving copies: they have holes
  // PIECES THAT BEND IN THE SHADER (v266, owner: '53 fps ... you CAN DO MUCH BETTER'): xenia, anemone fingers, toadstool flowers. Their own shader, cut off right after the holes are cut (no light worked out), so
  // the two drawings bend alike. ?bendof=<name pattern>
  const bare = (m) => { const d = m.clone(), key = m.customProgramCacheKey; d.onBeforeCompile = (sh, r) => { m.onBeforeCompile(sh, r); const k = '#include <roughnessmap_fragment>'; if (!sh.fragmentShader.includes(k)) console.warn('depth first: no place to stop in', m.name); sh.fragmentShader = sh.fragmentShader.replace(k, 'gl_FragColor = vec4(0.0); return;\n' + k); }; d.customProgramCacheKey = () => key.call(m) + 'bare'; d.colorWrite = false; d.polygonOffset = true; d.polygonOffsetFactor = 1; d.polygonOffsetUnits = 4; return d; };
  const bent = []; if (bend) scene.traverse((o) => { if (o.isMesh && bend.test(o.geometry.attributes.aSwim ? 'fishbody' : o.name) && ![].concat(o.material)[0].transparent) bent.push(o); });
  for (const o of bent) { const t = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, bare(o.material), 1) : new THREE.Mesh(o.geometry, bare(o.material)); if (o.isInstancedMesh) { t.instanceMatrix = o.instanceMatrix; Object.defineProperty(t, 'count', { get: () => o.count, set() {} }); } t.frustumCulled = o.frustumCulled; t.castShadow = false; t.receiveShadow = o.receiveShadow; t.renderOrder = -10; t.name = 'depthbent'; t.raycast = () => {}; t.layers = o.layers; t.onBeforeRender = (...z) => o.onBeforeRender(...z); t.onAfterRender = (...z) => o.onAfterRender(...z); o.add(t); out.push(t); }
  for (const o of src) { let t; const g = o.geometry;
    if (o.isInstancedMesh) { t = new THREE.InstancedMesh(g, mat, 1); t.instanceMatrix = o.instanceMatrix; Object.defineProperty(t, 'count', { get: () => o.count, set() {} }); } else t = new THREE.Mesh(g, mat);
    t.frustumCulled = o.frustumCulled; t.castShadow = t.receiveShadow = false; t.renderOrder = -10; t.name = 'depth'; t.raycast = () => {}; t.layers = o.layers;   // shares the layers, so what hides the piece hides this too
    t.onBeforeRender = (r, s, c, G, m, gr) => o.onBeforeRender(r, s, c, G, m, gr); t.onAfterRender = (r, s, c, G, m, gr) => o.onAfterRender(r, s, c, G, m, gr);   // the piece's own detail level
    o.add(t); out.push(t); }
  return out;
}
