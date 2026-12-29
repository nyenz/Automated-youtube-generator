S=''
app=open('davinci-app.js',encoding='utf8').read()
def cut(a,b): i=app.index(a); return app[i:app.index(b,i)]
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
setup=app[:app.index('/* ---------- GLSL')]
setup=sub(setup,"glCanvas = $('gl'), ov = $('ov'), octx = ov.getContext('2d')","glCanvas = $('gl')")
setup=sub(setup,"antialias: true, preserveDrawingBuffer: true","antialias: false, powerPreference: 'high-performance'")
setup=sub(setup,"window.devicePixelRatio || 1, 2","window.devicePixelRatio || 1, 1.5")
g=cut('/* ---------- GLSL','// Part surface: invisible paper')
# how the colour comes in: a line, a stain spreading from the hero, or one thing after another
g=sub(g,"uniform float uHatch, uSolid, uSplitX, uDim, uGlow;","uniform float uHatch, uSolid, uSplitX, uDim, uGlow, uMode, uAmt, uOrder; uniform vec2 uC;")
g=sub(g,"float solMaskAt(float xs){","""float maskS(float xs){
  if (uMode < 0.5) return (xs - uSplitX)/0.0045;
  vec2 q = gl_FragCoord.xy/uRes, asp = vec2(uRes.x/uRes.y, 1.0);
  if (uMode < 1.5) { float far = uAmt*2.05 - 0.10 - length((q - uC)*asp); if (abs(far) > 0.42) return far*200.0; }      // well inside or outside: no need for the ragged edge
  if (uMode < 1.5) return (uAmt*2.05 - 0.10 - length((q - uC)*asp) - (fbm(q*asp*4.5 + 3.0) - 0.5)*0.42*smoothstep(0.0, 0.25, uAmt) - (vnoise(q*asp*70.0) - 0.5)*0.014)/0.0045;
  float t = clamp((uAmt*1.24 - uOrder)/0.22, 0.0, 1.0);
  return (t*1.12 - 0.06 - clamp((fbm(q*asp*7.0 + uOrder*20.0) - 0.22)/0.56, 0.0, 1.0))/0.012;
}
float solMaskAt(float xs){""")
g=sub(g,"return uSolid * smoothstep(-1.0, 1.0, (xs - uSplitX)/0.0045 + grain*1.7);","return uSolid * smoothstep(-1.0, 1.0, maskS(xs) + grain*1.7);")
g=sub(g,"return uSolid * (1.0 - smoothstep(0.0, 0.009, abs(xs - uSplitX)));","return uSolid * (1.0 - smoothstep(0.0, 2.0, abs(maskS(xs))));")
g=sub(g,"  uSplitX: { value: 0.5 },\n};","  uSplitX: { value: 0.5 }, uMode: { value: 0 }, uAmt: { value: 0.5 }, uC: { value: new THREE.Vector2(0.5, 0.5) },\n};")
g=sub(g,"uSplitX: shared.uSplitX, uDim: dimU,","uSplitX: shared.uSplitX, uMode: shared.uMode, uAmt: shared.uAmt, uC: shared.uC, uOrder: { value: 0.5 }, uDim: dimU,")
g=sub(g,'const PART_GLSL = NOISE_GLSL +',open('fast.js').read()+'const PART_GLSL = FAST_NOISE +')
ink=cut('let M = null; // material set','// Soft shadow on the ground')+cut('/* ---------- Geometry helpers','/* ====================================================================================')
# PEN AT A DISTANCE: a pen line may never be wider in the world than uCap (metres). Under one pixel it stays one pixel wide and turns see-through instead, so lines melt together softly and never pile up into a black scribble
ink=sub(ink,"  m.uniforms.uInkDpr = shared.uDpr;","  m.uniforms.uInkDpr = shared.uDpr; m.uniforms.uCap = { value: 0.012 };")
ink=sub(ink,"m.vertexShader = m.vertexShader.replace('offset *= linewidth;',","m.vertexShader = m.vertexShader.replace('void main() {', 'uniform float uCap; varying float vThin; void main() {').replace('offset *= linewidth;', 'float ppm = 0.5*resolution.y*projectionMatrix[1][1]/max(0.01, clipStart.w), want = min(linewidth, uCap*ppm), penW = max(want, min(linewidth, 1.0)); vThin = want/penW; vThin *= smoothstep(0.0, 0.75, vThin); offset *= linewidth;').replace('offset *= linewidth;',")
ink=sub(ink,"    'offset *= linewidth * (0.70","    'offset *= penW * (0.70")
ink=sub(ink,"      uniform float uInkDpr;","      uniform float uInkDpr; varying float vThin;")
ink=sub(ink,"float ia = alpha * nib *","float ia = alpha * vThin * nib *")
b=cut('/* ---------- Build a machine','/* ---------- The machines')
b=sub(b,"    g.setAttribute('aObj', g.attributes.position.clone());\n","    const ap = g.attributes.position.clone(); if (m.userData.soft && !m.userData.flat) for (let i = 0; i < ap.count; i++) { const y = ap.getY(i); ap.setY(i, ap.getZ(i)); ap.setZ(i, y); }   // grain runs up a body, along a beam\n    g.setAttribute('aObj', ap);\n")
b=sub(b,"const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();","const g = m.geometry.clone(); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);")
b=sub(b,"const B = builder(d.pivot);","const B = kitFor(Object.assign(builder(d.pivot), { P: V3(d.pivot) }));")
b=sub(b,"const dimU = { value: 0 }, glowU = { value: 0 };","const dimU = { value: 0 }, glowU = { value: 0 }, orderU = { value: 0 };")
b=sub(b,"partMats(dimU, glowU)","partMats(dimU, glowU, orderU)")
b=sub(b,"lineMat, dimU, glowU,","lineMat, dimU, glowU, orderU,")
b=sub(b,"      m.updateMatrix();\n","      m.updateMatrix();\n      if (m.userData.soft) return;   // soft shapes get their outline another way\n")
b=sub(b,"    mergeByMaterial(B.meshes).forEach(","    const hulls = B.meshes.filter((m) => m.userData.hull).map((m) => { const g = m.geometry.clone(); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); g.applyMatrix4(m.matrix); return g; });\n    if (hulls.length) surf.add(new THREE.Mesh(mergeGeometries(hulls, false), SKIN ? SKIN.hull : hullMat));\n    mergeByMaterial(B.meshes).forEach(")
b=sub(b,"m.layers.enable(1); surf.add(m);","if (!m.material.transparent) m.layers.enable(spec.layer || 1); surf.add(m);")
b=sub(b,"function buildMachine(spec) {","""function buildMachine(spec) {
  const bones = spec.bones && Object.entries(spec.bones).map(([id, at], i) => ({ id, i, base: V3(at), kPos: new THREE.Vector3(), kQuat: new THREE.Quaternion() })), slot = bones && Object.fromEntries(bones.map((k) => [k.id, k.i]));
  SKIN = bones ? skinUniforms() : null; if (SKIN) SKIN.hull = mkHull(SKIN.uB, SKIN.uSw, SKIN.uR);
  const pull = (kind, x, y, z) => { const w = blendAt[kind](x, y, z), top = w.map(([id, v]) => [slot[id], v]).filter((e) => e[1] > 0.004).sort((a, c) => c[1] - a[1]).slice(0, 4), sum = top.reduce((a, e) => a + e[1], 0); while (top.length < 4) top.push([0, 0]); return { w, i: top.map((e) => e[0]), v: top.map((e) => e[1] / sum) }; };
  const bend = (g, kind) => { const p = g.attributes.position, n = g.attributes.normal, bi = new Float32Array(p.count * 4), bw = new Float32Array(p.count * 4), sw = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = pull(kind, x, y, p.getZ(i)), [X, Y, a] = settle(kind, x, y, k.w); p.setXY(i, X, Y); if (a) { const c = Math.cos(a), s = Math.sin(a), nx = n.getX(i), ny = n.getY(i); n.setXY(i, nx * c - ny * s, nx * s + ny * c); } bi.set(k.i, i * 4); bw.set(k.v, i * 4); sw.set(clothAt(kind, X, Y, p.getZ(i)), i * 4); }
    g.setAttribute('aBi', new THREE.BufferAttribute(bi, 4)); g.setAttribute('aBw', new THREE.BufferAttribute(bw, 4)); g.setAttribute('aSw', new THREE.BufferAttribute(sw, 4)); g.setAttribute('aP0', p.clone()); };""")
b=sub(b,"    lg.setPositions(pos);\n","""    if (SKIN) { const n = segs.length, at = [0, 1].map(() => [new Float32Array(n * 4), new Float32Array(n * 4), new Float32Array(n * 4)]); for (let i = 0; i < n; i++) for (let e = 0; e < 2; e++) { const o = i * 6 + e * 3, k = pull(d.kind, pos[o], pos[o + 1], pos[o + 2]), [X, Y] = settle(d.kind, pos[o], pos[o + 1], k.w); pos[o] = X; pos[o + 1] = Y; at[e][0].set(k.i, i * 4); at[e][1].set(k.v, i * 4); at[e][2].set(clothAt(d.kind, X, Y, pos[o + 2]), i * 4); }
      ['s', 'e'].forEach((q, e) => { lg.setAttribute(q + 'Bi', new THREE.InstancedBufferAttribute(at[e][0], 4)); lg.setAttribute(q + 'Bw', new THREE.InstancedBufferAttribute(at[e][1], 4)); lg.setAttribute(q + 'Sw', new THREE.InstancedBufferAttribute(at[e][2], 4)); }); }
    lg.setPositions(pos);
""")
b=sub(b,"    const lineMat = makeInk();\n","""    const lineMat = makeInk();
    if (SKIN) { lineMat.uniforms.uR = SKIN.uR; lineMat.uniforms.uSw = SKIN.uSw; lineMat.vertexShader = lineMat.vertexShader.replace('void main() {', 'attribute vec4 sBi, sBw, eBi, eBw, sSw, eSw; uniform vec4 uSw[7]; vec4 swung(vec4 p, vec4 s){ p.xyz += uSw[int(s.x)].xyz*s.y; return p; } uniform vec4 uR[207]; mat4 boneAt(vec4 i, vec4 w){ ivec4 k = ivec4(i)*3; vec4 a = uR[k.x]*w.x + uR[k.y]*w.y + uR[k.z]*w.z + uR[k.w]*w.w, b = uR[k.x+1]*w.x + uR[k.y+1]*w.y + uR[k.z+1]*w.z + uR[k.w+1]*w.w, c = uR[k.x+2]*w.x + uR[k.y+2]*w.y + uR[k.z+2]*w.z + uR[k.w+2]*w.w; return mat4(a.x, b.x, c.x, 0.0, a.y, b.y, c.y, 0.0, a.z, b.z, c.z, 0.0, a.w, b.w, c.w, 1.0); } void main() {').replace('modelViewMatrix * vec4( instanceStart, 1.0 )', 'modelViewMatrix * swung(boneAt(sBi, sBw) * vec4( instanceStart, 1.0 ), sSw)').replace('modelViewMatrix * vec4( instanceEnd, 1.0 )', 'modelViewMatrix * swung(boneAt(eBi, eBw) * vec4( instanceEnd, 1.0 ), eSw)'); }
""")
b=sub(b,"    group.add(surf); group.add(ln);\n","    if (SKIN) surf.children.forEach((m) => { bend(m.geometry, d.kind); m.frustumCulled = false; });\n    group.add(surf); group.add(ln);\n")
b=sub(b,"  const mc = { ...spec, root, parts, byId: Object.fromEntries(parts.map((p) => [p.id, p])),","  const mc = { ...spec, root, parts, bones, uB: SKIN && SKIN.uB, uR: SKIN && SKIN.uR, uSw: SKIN && SKIN.uSw, uFace: SKIN && SKIN.uFace, uMan: SKIN && SKIN.uMan, hull: SKIN && SKIN.hull, byId: Object.fromEntries((bones || parts).map((p) => [p.id, p])),")
b=sub(b,"  mc.root.position.set(0, 0, 0); mc.root.rotation.set(0, 0, 0);\n  mc.kin(mc, S);\n","""  if (mc.bones) mc.bones.forEach((k) => { k.kPos.copy(k.base); k.kQuat.identity(); });
  mc.root.position.set(0, 0, 0); mc.root.rotation.set(0, 0, 0);
  mc.kin(mc, S);
  if (mc.bones) mc.bones.forEach((k, i) => { mc.uB.value[i].compose(k.kPos, k.kQuat, ONE_).multiply(shiftM.makeTranslation(-k.base.x, -k.base.y, -k.base.z)); }); if (mc.bones) rowsOf(mc);
""")
b=sub(b,"const tq = new THREE.Quaternion();","const tq = new THREE.Quaternion(), ONE_ = new THREE.Vector3(1, 1, 1), shiftM = new THREE.Matrix4(); const rowsOf = (mc) => { const o = mc.uR.value, B = mc.uB.value; for (let i = 0; i < mc.bones.length; i++) { const e = B[i].elements, k = i * 12; for (let r = 0; r < 3; r++) { o[k + r * 4] = e[r]; o[k + r * 4 + 1] = e[4 + r]; o[k + r * 4 + 2] = e[8 + r]; o[k + r * 4 + 3] = e[12 + r]; } } };")
mach="""FINE = 1.15;
FINE = 1.25;
const MACHINES = { slab: buildMachine({ id: 'slab', seed: 3, defs: [{ id: 'slab', sys: 'slab', pivot: [0, 0, 0], explode: [0, 0, 0], nib: 0.6, tilt: 0, build(B) { B.box([0, -0.05, 0], [44, 0.10, 9.0], M.paving); } }], kin() {}, fitK: [1, 1] }) };
for (const [id, build] of Object.entries(PROPS)) MACHINES[id] = buildMachine({ id, seed: 5, layer: 2, defs: [{ id, sys: id, pivot: [0, 0, 0], explode: [0, 0, 0], nib: 0.7, tilt: 0, build }], kin() {}, fitK: [1, 1] });
const mc = { paperSeed: 4.1 }, page = { w: 1, h: 1, sx: 0, st: 0, sb: 0, bh: 0, full: true, portrait: false };"""
_f=open('film.js').read(); fin='const eyeV = new THREE.Vector3(), aimV = new THREE.Vector3(), focV = new THREE.Vector3(), tmp3 = new THREE.Vector3(), tmp4 = new THREE.Vector3();\n'+_f[_f.index('/* ---------- finishing'):_f.index('/* ---------- sparkle')]
leaf=cut('/* ---------- The leaf','const tmp = new')
R=lambda f:open(f,encoding='utf8').read()
js='\n'.join([setup,g,R('kit.js'),ink,b,R('person.js'),R('props.js'),mach,leaf,R('moves.js'),R('life.js'),R('bodies.js'),R('figure.js'),fin,R('engine.js').replace('@@PANEL@@',R('panel.js')+R('photo.js'))])
head=R('head_human.html').replace('@@LICENSE@@',open('THREE-LICENSE').read().strip()).replace('@@GUIDE@@',R('human_guide.md').replace('</script','<\\/script'))
head=head.replace('<script>/* three.js r170',R('tools.html')+'<script>/* three.js r170',1)
out=head.replace('@@LIB@@',R('lib.min.js').replace('</script','<\\/script'))+js+'\n</script>\n</body>\n</html>\n'
open('human-engine.html','w',encoding='utf8').write(out); open('app_h.js','w').write(js)
