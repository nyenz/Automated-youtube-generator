/* ---------- ADDED TO THE DA VINCI KIT: soft shapes (people, cloth, car bodies), an outline for round things, two colour sets ---------- */
const lookU = { value: 1 };                       // 0 timber, 1 gilded
const hullPx = { value: 1.6 };
// name: [timber colour, gilded colour, kind (0 matt, 1 shiny, 2 glass, 3 skin), gold edge, surface pattern]
// patterns: 1 cloth, 2 leather, 3 hair, 4 road, 5 brick, 6 boards, 7 roof tiles, 8 leaves, 9 plaster, 10 paving
const MATDEF = {
  hairlong: ['#5a3a22', '#46332c', 0, 0.35, 13], hairball: ['#5a3a22', '#46332c', 0, 0.2, 14], beard: ['#5a3a22', '#46332c', 0, 0, 14], top: ['#7d5231', '#2f4365', 0, 0.3, 1, 0, 0, 0, 1], skirt: ['#7d5231', '#8a3f36', 0, 0.3, 1, 0, 0, 0, 2], frame: ['#3a2616', '#26262c', 1, 0, 0],
  tooth: ['#e6d4b0', '#ece6d8', 0, 0, 0, 0, 0.35], tongue: ['#a8684c', '#b5605a', 0, 0, 0], maw: ['#3a2616', '#3c1a1a', 0, 0, 0],
  skin: ['#d9ae7d', '#ecc09a', 3, 0, 0], hair: ['#5a3a22', '#46332c', 0, 0.35, 3], jacket: ['#7d5231', '#2f4365', 0, 0.3, 1], shirt: ['#e0c090', '#f0e4ca', 0, 0, 1],
  pants: ['#9e6a3f', '#756d5e', 0, 0.25, 1, 0, 0, 0, 3], shoe: ['#4e3220', '#7a3b28', 0, 0.5, 2], sole: ['#c2a878', '#e6d6b4', 0, 0, 0], white: ['#ead2a8', '#f7f0e0', 0, 0, 0], iris: ['#6b4526', '#40707a', 0, 0, 0, 0, 0, 0.80], face: ['#d9ae7d', '#ecc09a', 3, 0, 11], eyelid: ['#cfa074', '#dba987', 3, 0, 0], eyewhite: ['#e6d4b0', '#ddd7ca', 0, 0, 0, 0, 0.80, 0.50], glint: ['#fff6e0', '#ffffff', 0, 0, 0, 0, 1], dark: ['#3a2616', '#1c1c24', 0, 0, 0],
  belt: ['#4e3220', '#4a2c20', 0, 0.3, 2], paint: ['#b5793f', '#b9402c', 1, 0, 0], glass: ['#5d4630', '#33506e', 2, 0, 0], tyre: ['#3f2b1c', '#2a2a30', 0, 0.2, 0], metal: ['#c49a4c', '#d9b45a', 1, 0.2, 0], lamp: ['#f0d9a4', '#fbeec8', 1, 0, 0], red: ['#8a3f22', '#94271c', 1, 0, 0], amber: ['#c98a3a', '#e79a35', 1, 0, 0],
  seat: ['#8a5a34', '#9c7a55', 0, 0, 2], road: ['#a07a50', '#8b8790', 0, 0, 4], paving: ['#c2a070', '#cbbfa6', 0, 0, 10], kerb: ['#b08c5c', '#d8cdb4', 0, 0.4, 0], brick: ['#a8683c', '#c07a5c', 0, 0, 5], plaster: ['#d8b888', '#ead9b8', 0, 0, 9], tiles: ['#7d5231', '#33496b', 0, 0.3, 7], wood: ['#9e6a3f', '#7c5236', 0, 0.4, 6], trim: ['#e0c090', '#f3ead4', 0, 0, 0], door: ['#6e4426', '#2f5a56', 0, 0.4, 6], bark: ['#6e4a2c', '#6a4b3a', 0, 0.3, 6], leaf: ['#a88a4c', '#5d7a58', 0, 0.55, 8], leaf2: ['#97793f', '#86965a', 0, 0.55, 8], iron: ['#4e3a28', '#26303c', 0, 0.8, 0], grass: ['#a88f58', '#8f9a68', 0, 0, 8], pane: ['#5d4630', '#3b5068', 0, 0, 0, 0.72], foliage: ['#a88a4c', '#64804f', 0, 0, 12], foliage2: ['#b0935a', '#8f9c56', 0, 0, 12], fallen: ['#a8713c', '#c98a3c', 0, 0, 12], ivy: ['#8a7440', '#456a4c', 0, 0, 12], sunny: ['#c9a04a', '#ecb932', 0, 0, 0], fluff: ['#e6d6b0', '#f4ead2', 0, 0, 0], petal: ['#b58a6a', '#d06a5a', 0, 0, 12], glow: ['#e8c987', '#f8d98c', 0, 0, 0, 0.95],
};
// ---- speed: random patterns are worked out ONCE into two small tiles; the surface only looks them up
function tile(size, fn) { const d = new Uint8Array(size * size); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) d[y * size + x] = Math.max(0, Math.min(255, Math.round(fn(x, y) * 255))); const t = new THREE.DataTexture(d, size, size, THREE.RedFormat, THREE.UnsignedByteType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
const lat = (() => { const q = rng(9), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = q(); return a; })();
const latAt = (x, y, per) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), g = (a, b) => lat[(((a % per) + per) % per) + (((b % per) + per) % per) * 256]; return lerp(lerp(g(xi, yi), g(xi + 1, yi), u), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), u), v); };
const noiseU = { uNz: { value: tile(256, (x, y) => lat[x + y * 256]) }, uFb: { value: tile(512, (x, y) => { let v = 0, a = 0.5, p = 16; for (let o = 0; o < 5; o++) { v += a * latAt(x / 512 * p + o * 37, y / 512 * p + o * 17, p); p *= 2; a *= 0.5; } return v; }) } };
const SUN = new THREE.Vector3(-0.5, 0.7, 0.5).normalize(), sunCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 120), SUNPX = 1536;
const mkSun = () => { const t = new THREE.WebGLRenderTarget(SUNPX, SUNPX); t.depthTexture = new THREE.DepthTexture(SUNPX, SUNPX, THREE.UnsignedIntType); t.depthTexture.compareFunction = THREE.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.LinearFilter; return t; };
const sunStill = mkSun(), sunRT = mkSun();        // one map for things that never move (made once), one that adds the movers
const sunMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false });
const sunU = { uSunV: { value: new THREE.Vector3(0, 1, 0) }, uSunM: { value: new THREE.Matrix4() }, uSunD: { value: sunRT.depthTexture }, uSunPx: { value: 0.01 }, uHaze: { value: 0 }, uCine: { value: 0 }, uSpark: { value: 0 }, uMouth: { value: 0 }, uLook: lookU, uFlat: { value: 0 }, uLampA: { value: new THREE.Vector4(0, 2, 0, 0) }, uLampB: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 2, 0, 0)) }, uLampT: { value: new THREE.Vector4(0, 0.76, 0, 0) }, uAmb: { value: 0.4 }, uAll: { value: 0 }, uLampR: { value: 2.15 }, ...noiseU };
// ---- bending bodies: each point follows up to four bones, so cloth and skin bend instead of breaking at the joints
let SKIN = null;
const skinUniforms = () => ({ uB: { value: Array.from({ length: 69 }, () => new THREE.Matrix4()) }, uR: { value: new Float32Array(69 * 12) },      /* 69 bones. The graphics card gets three rows for each, not four: a quarter less to send, and it fits on phones */
  uSw: { value: Array.from({ length: 7 }, () => new THREE.Vector4()) }, uFace: { value: new THREE.Vector4() }, uMan: { value: new THREE.Vector4(1, 0, 0, 0) }, uWear: { value: new THREE.Vector4() }, uTie: { value: new THREE.Vector4() }, uC2: { value: new THREE.Vector3(1, 1, 1) }, uC3: { value: new THREE.Vector3(1, 1, 1) }, uHairC: { value: new THREE.Vector3(0.2, 0.15, 0.12) } });
const SKIN_GLSL = `attribute vec4 aBi, aBw; attribute vec4 aSw; uniform vec4 uSw[7]; vec3 swing(){ return uSw[int(aSw.x)].xyz*aSw.y; } uniform vec4 uR[207]; mat4 boneAt(vec4 i, vec4 w){ ivec4 k = ivec4(i)*3; vec4 a = uR[k.x]*w.x + uR[k.y]*w.y + uR[k.z]*w.z + uR[k.w]*w.w, b = uR[k.x+1]*w.x + uR[k.y+1]*w.y + uR[k.z+1]*w.z + uR[k.w+1]*w.w, c = uR[k.x+2]*w.x + uR[k.y+2]*w.y + uR[k.z+2]*w.z + uR[k.w+2]*w.w; return mat4(a.x, b.x, c.x, 0.0, a.y, b.y, c.y, 0.0, a.z, b.z, c.z, 0.0, a.w, b.w, c.w, 1.0); }
`, SKIN_VERT = SKIN_GLSL + `attribute vec3 aObj, aP0; varying float vFold; varying vec3 vN, vObj, vView, vP, vW, vWN;
  void main(){ mat4 B = modelMatrix*boneAt(aBi, aBw); vWN = normalize(mat3(B) * normal); vN = normalize(mat3(viewMatrix) * vWN); vObj = aObj; vP = aP0; vFold = uSw[int(aSw.z)].w*aSw.w; vec4 w = B * vec4(position, 1.0); w.xyz += swing(); vW = w.xyz; vec4 mv = viewMatrix * w; vView = mv.xyz; gl_Position = projectionMatrix * mv; }`;
const VERT2 = `attribute vec3 aObj; varying vec3 vN, vObj, vView, vP, vW, vWN;
  void main(){ vN = normalize(normalMatrix * normal); vWN = normalize(mat3(modelMatrix) * normal); vObj = aObj; vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vView = mv.xyz; gl_Position = projectionMatrix * mv; }`;
const SUN_GLSL = `uniform vec3 uSunV; uniform mat4 uSunM; uniform highp sampler2DShadow uSunD; uniform float uSunPx, uHaze, uCine, uSpark, uMouth, uAmb, uAll, uLampR; uniform vec4 uLampA, uLampB[4], uLampT;
  // LAMPLIGHT. How much of a lamp reaches a point: a shade lets light out downwards only, and it gets weaker with the way
  float lampFall(vec3 w, vec3 l, float all){ vec3 d = w - l; float r = length(d), c = -d.y/max(r, 0.001); return max(all, smoothstep(0.30, 0.66, c))/(1.0 + pow(r/uLampR, 3.0)); }
  // how much sun reaches a point. Four taps; the graphics chip softens each one by itself.
  float sunAt(vec3 w, vec3 n){
    vec4 q = uSunM * vec4(w + n*uSunPx*2.0, 1.0); if (q.w <= 0.0) return 1.0; vec3 p = q.xyz/q.w*0.5 + 0.5; p.z -= 0.0010;
    if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return 1.0;
    float a = 6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))), c = cos(a), s = sin(a); vec2 k = vec2(c, s)*1.5/${SUNPX}.0, m = vec2(-s, c)*0.7/${SUNPX}.0;
    return 0.25*(texture(uSunD, vec3(p.xy + k, p.z)) + texture(uSunD, vec3(p.xy - k, p.z)) + texture(uSunD, vec3(p.xy + m, p.z)) + texture(uSunD, vec3(p.xy - m, p.z)));
  }
  // engraver's strokes: wrap round the form, stay the same distance apart on the page, thicker where it is darker
  float strokes(float c, float tone, float px){
    float f = max(length(vec2(dFdx(c), dFdy(c))), 1e-6)*uDpr, L = log2(1.0/(f*px)), k = floor(L), fr = L - k, q = exp2(k), w = clamp(tone, 0.0, 1.0)*0.62;
    float t0 = abs(fract(c*q) - 0.5)*2.0, t1 = abs(fract(c*q*2.0) - 0.5)*2.0, a0 = f*q*1.6, a1 = a0*2.0, w1 = w*fr;
    return max(smoothstep(1.0 - w - a0, 1.0 - w + a0, t0)*smoothstep(0.02, 0.10, w), smoothstep(1.0 - w1 - a1, 1.0 - w1 + a1, t1)*smoothstep(0.04, 0.20, w1));
  }
  float rule(float c, float wide){ float f = max(length(vec2(dFdx(c), dFdy(c))), 1e-6); return (1.0 - smoothstep(wide, wide + f*1.5, abs(fract(c + 0.5) - 0.5)))*(1.0 - smoothstep(0.12, 0.45, f)); }`;
// what each surface is made of. Only the ONE recipe a material needs is compiled into it.
/* cloth folds: ink wrinkles that open where a joint bends (vFold), and lie flat when it is straight */
const FOLDS = 'if (vFold > 0.02) { float fo = strokes(vP.y*0.55 + 0.012*sin(vP.x*46.0 + vP.z*38.0) + 0.05*vnoise(vP.xz*26.0), 0.34*clamp(vFold, 0.0, 1.0), 1.0/0.030*0.62); float fs = 0.5 + 0.5*sin(vP.y*210.0 + 3.0*vnoise(vP.xz*30.0)); lit -= 0.42*vFold*smoothstep(0.55, 0.95, fs); lit += 0.18*vFold*smoothstep(0.45, 0.05, fs); }';
/* lines the face muscles pull: x forehead, y between the brows, z beside nose and mouth and at the eyes, w years */
const FACE_LINES = `float bow(vec2 p, vec2 a, vec2 b, vec2 c, float w){ float d = 1.0; vec2 q0 = a; for (int i = 1; i <= 7; i++) { float t = float(i)/7.0; vec2 q = mix(mix(a, b, t), mix(b, c, t), t), e = q - q0; float u = clamp(dot(p - q0, e)/dot(e, e), 0.0, 1.0), tt = (float(i) - 1.0 + u)/7.0, k = w*(0.35 + 0.65*sin(3.1416*clamp(tt*0.94 + 0.03, 0.0, 1.0))); d = min(d, length(p - q0 - e*u)/k); q0 = q; } return 1.0 - smoothstep(0.55, 1.0, d); }
float faceLines(vec3 q){ if (q.z < 0.02) return 0.0; vec2 p = vec2(abs(q.x), q.y); float o = 0.0, age = uFace.w, up = clamp(uFace.x + 0.60*age, 0.0, 1.0), kn = clamp(uFace.y + 0.35*age, 0.0, 1.0), sm = clamp(uFace.z + 0.62*age, 0.0, 1.0);
  if (up > 0.03 && p.y > 0.028) for (int i = 0; i < 3; i++) { float y = 0.035 + 0.0088*float(i) + 0.0016*sin(q.x*90.0 + float(i)*2.0) - 7.0*p.x*p.x*0.6; o = max(o, up*(1.0 - smoothstep(0.0005, 0.0013, abs(p.y - y)))*(1.0 - smoothstep(0.022, 0.040, p.x))); }
  if (kn > 0.03) o = max(o, kn*bow(p, vec2(0.0052, 0.0070), vec2(0.0075, 0.0150), vec2(0.0062, 0.0245), 0.0016));
  if (sm > 0.03) { o = max(o, sm*bow(p, vec2(0.0185, -0.0380), vec2(0.0300, -0.0500), vec2(0.0335, -0.0740), 0.0017)); for (int i = 0; i < 3; i++) o = max(o, 0.8*sm*bow(p, vec2(0.0515, 0.0010 + 0.0020*float(i - 1)), vec2(0.0560, 0.0010 + 0.0052*float(i - 1)), vec2(0.0610, 0.0005 + 0.0100*float(i - 1)), 0.0011)); }
  if (age > 0.05) { o = max(o, 0.75*age*bow(p, vec2(0.0205, -0.0115), vec2(0.0320, -0.0200), vec2(0.0440, -0.0110), 0.0014)); o = max(o, 0.6*age*bow(p, vec2(0.0290, -0.0820), vec2(0.0315, -0.0900), vec2(0.0300, -0.0990), 0.0014)); o = max(o, 0.45*age*bow(p, vec2(0.0400, -0.0350), vec2(0.0480, -0.0500), vec2(0.0460, -0.0700), 0.0013)); }
  return 0.85*o; }
`;
const PATTERN = {
  13: 'pat = strokes(vP.x + 0.012*sin(vP.z*40.0 + vP.y*22.0), 0.30, 4.0); mott = vnoise(vec2(vP.x*260.0, vP.y*9.0)) - 0.5; C *= 1.0 + 0.30*smoothstep(0.35, 0.8, vnoise(vec2(vP.x*120.0, vP.z*9.0 + vP.y*5.0)));', 14: 'mott = 1.6*(vnoise(vP.xy*210.0 + vP.z*160.0) - 0.5); C *= 0.86 + 0.34*vnoise(vP.xy*90.0 + vP.z*70.0);',
  0: '', 1: 'pat = 0.35*strokes(vP.y + vP.x*0.9 + vP.z*0.9, 0.16, 3.2); mott = vnoise(vP.xy*60.0 + vP.z*40.0) - 0.5;', 2: 'mott = 1.4*(fbm(vP.xz*42.0 + vP.y*30.0) - 0.5);',
  3: 'pat = strokes(vP.x + 0.012*sin(vP.z*40.0 + vP.y*22.0), 0.30, 4.0); mott = vnoise(vec2(vP.x*260.0, vP.z*12.0)) - 0.5; float fd = smoothstep(1.768, 1.690, vP.y + 0.010*(vnoise(vP.yz*300.0) - 0.5)); C = mix(C, vec3(0.74, 0.55, 0.43), 0.62*fd*(0.55 + 0.6*vnoise(vP.yz*1400.0))); C *= 1.0 + 0.30*smoothstep(0.35, 0.8, vnoise(vec2(vP.x*120.0, vP.z*9.0 + vP.y*9.0)))*(1.0 - fd);', 4: 'mott = 0.8*(vnoise(vW.xz*26.0) - 0.5) + 0.5*(fbm(vW.xz*0.9) - 0.5); pat = 0.55*smoothstep(0.80, 0.86, vnoise(vW.xz*21.0))*nearK;',
  5: 'vec2 b = wall*vec2(4.4, 13.0); b.x += 0.5*mod(floor(b.y), 2.0); pat = max(rule(b.y, 0.035), rule(b.x, 0.018)); mott = 1.1*(vnoise(floor(b) + 3.0) - 0.5);', 6: 'mott = 1.2*(fbm(vec2(vObj.x*30.0 + vObj.y*30.0, vObj.z*2.2)) - 0.5); pat = 0.5*smoothstep(0.62, 0.70, fbm(vec2(vP.x*38.0 + vP.z*38.0, vP.y*2.6)));',
  7: 'vec2 b = vec2(vW.x*4.0, vW.y*6.0); b.x += 0.5*mod(floor(b.y), 2.0); float e = fract(b.x) - 0.5; b.y += 0.9*e*e; pat = max(rule(b.y, 0.05), rule(b.x, 0.03)); mott = 1.1*(vnoise(floor(b)) - 0.5);', 8: 'float m = vnoise(vW.xy*22.0 + vW.z*17.0); pat = 0.9*(1.0 - smoothstep(0.02, 0.07, abs(m - 0.52)))*smoothstep(0.42, 0.6, vnoise(vW.xy*9.0 + vW.z*7.0))*nearK; mott = 1.5*(m - 0.5)*nearK; lit -= 0.55*smoothstep(0.44, 0.60, vnoise(vW.xy*6.5 + vW.z*5.0))*nearK;',
  // the face is painted where it is, not covered with patches: lips, warm cheeks, nose and ears, a cooler shaved jaw, darker eye rims
  11: `{ vec2 f = vec2(abs(vP.x), vP.y - 1.685); float u = clamp(f.x/0.0262, 0.0, 1.0), dy = f.y + 0.0760 - 0.0010*u, hi = 0.0068*pow(1.0 - u, 0.62)*(1.0 - 0.20*smoothstep(0.24, 0.0, u)), lo = 0.0092*pow(1.0 - u*u, 0.8), lip = (dy > 0.0 ? 1.0 - smoothstep(hi - 0.0012, hi + 0.0004, dy) : 1.0 - smoothstep(lo - 0.0016, lo + 0.0004, -dy))*step(u, 0.999)*step(0.05, vP.z);
      float warmth = exp(-dot((f - vec2(0.043, -0.036))/vec2(0.020, 0.017), (f - vec2(0.043, -0.036))/vec2(0.020, 0.017)))*0.55 + exp(-dot((f - vec2(0.0, -0.036))/vec2(0.014, 0.010), (f - vec2(0.0, -0.036))/vec2(0.014, 0.010)))*0.50 + 0.45*smoothstep(0.070, 0.080, f.x)*smoothstep(0.05, 0.0, vP.z);
      float jaw = smoothstep(-0.050, -0.072, f.y)*smoothstep(-0.150, -0.112, f.y)*smoothstep(0.0, 0.03, vP.z)*(1.0 - lip)*(0.75 + 0.5*vnoise(vP.xy*900.0));
      vec3 C0 = C; C = mix(C, C0*vec3(0.94, 0.70, 0.73), 0.27*warmth*step(-0.03, vP.z)); C = mix(C, C0*vec3(0.757, 0.744, 0.811), min(1.0, 0.24*uMan.x)*jaw); C = mix(C, mix(C0*(dy > 0.0 ? vec3(0.757, 0.558, 0.596) : vec3(0.854, 0.664, 0.712)), vec3(0.72, 0.24, 0.25), uMan.y), 0.80*lip); { float dot_ = length(fwidth(vP)), ln = dot_ > 0.0036 ? 0.0 : faceLines(vP - vec3(0.0, 1.685, 0.0))*(1.0 - smoothstep(0.0010, 0.0036, dot_)); C = mix(C, C0*vec3(0.60, 0.44, 0.42), ln); } if (!gl_FrontFacing) { C = vec3(0.24, 0.10, 0.10); lit = 0.3; } }`,
  12: 'mott = 2.6*(vnoise(floor(vP.xy*13.0) + floor(vP.z*13.0)*7.0) - 0.5); lit = lit*0.80 + 0.10; pat = 0.0;',
  9: 'mott = 0.7*(fbm(wall*2.2) - 0.5); pat = 0.5*(1.0 - smoothstep(0.0, 0.006, abs(fbm(wall*1.7 + 4.0) - 0.60)));', 10: 'vec2 b = vW.xz*1.35; b.x += 0.5*mod(floor(b.y), 2.0); pat = max(rule(b.y, 0.012), rule(b.x, 0.012)); mott = 0.9*(vnoise(floor(b) + 9.0) - 0.5) + 0.4*(fbm(vW.xz*6.0) - 0.5);',
};
/* ---------- THE TAILOR: one cut of cloth, and everything else is painted where it belongs on the body: collar, lapels, tie, buttons, pockets, belt, straps, stripes. Painted cloth fits every body, fat or thin, and nothing can go through it ----------
   uWear: x = the cut, y = the pattern, z = belt, w = badge.   uC2 = shirt or second colour, uC3 = metal, trim, second colour of the pattern, uTie = colour of the tie and whether there is one */
const DRESS = (part) => `{ float ax = abs(vP.x), y = vP.y, cut = uWear.x, pt = uWear.y, dot_ = length(fwidth(vP)), aa = max(dot_*0.7, 0.0006), thin = 1.0 - smoothstep(0.0022, 0.0060, dot_), front = step(0.0, vP.z), dl = 0.0; vec3 K = C; ${part === 1 ? '' : 'if (pt != 4.0 && pt != 2.0 && uWear.x > 0.0) pt = 0.0;'}
  if (pt > 0.5) { vec2 q = vec2(vP.x + vP.z*0.6, vP.y);
    if (pt < 1.5) C = mix(C, uC3, smoothstep(-0.10, 0.10, sin(q.y*105.0)));
    else if (pt < 2.5) C = mix(C, uC3, 0.55*smoothstep(0.93, 0.98, sin(q.x*300.0))*thin);
    else if (pt < 3.5) C = mix(C, uC3, 0.38*(step(0.0, sin(q.x*95.0)) + step(0.0, sin(q.y*95.0))));
    else if (pt < 4.5) { float n = vnoise(q*17.0 + 3.0) + 0.45*vnoise(q*39.0), m = vnoise(q*15.0 + 40.0) + 0.4*vnoise(q*33.0); C = mix(C, uC3, smoothstep(0.80, 0.83, n)); C = mix(C, K*0.50, smoothstep(0.86, 0.89, m)); }
    else { vec2 g = fract(q*24.0) - 0.5; C = mix(C, uC3, 1.0 - smoothstep(0.20, 0.25, length(g))); } }
  #define LN(d, w) (1.0 - smoothstep((w), (w) + aa, abs(d)))
  #define IN(a, b, v) (step((a), (v))*step((v), (b)))
` + (part === 1 ? `
  float torso = step(ax, 0.172), chest = front*torso;
  if (cut > 0.5) {
    if (cut < 1.5) { dl = max(dl, chest*LN(vP.x - 0.013, 0.0007)*step(y, 1.475)); vec2 b = vec2(vP.x, mod(y - 0.965, 0.075) - 0.0375); dl = max(dl, chest*step(y, 1.46)*(1.0 - smoothstep(0.0032, 0.0032 + aa, length(b)))*0.8);
      dl = max(dl, chest*step(0.0, vP.x)*max(IN(0.050, 0.120, ax)*max(LN(y - 1.345, 0.0009), LN(y - 1.262, 0.0007)), IN(1.262, 1.345, y)*max(LN(ax - 0.050, 0.0007), LN(ax - 0.120, 0.0007)))); }
    else if (cut < 2.5 || (cut > 7.5 && cut < 8.5)) { float low = cut < 2.5 ? 1.215 : 1.300, op = max(0.0, (y - low)*0.30), v = op - ax, lap = op + 0.012 + 0.040*smoothstep(low, 1.40, y)*(1.0 - 0.75*smoothstep(1.41, 1.50, y)); if (cut > 7.5) C = mix(uC2, C, torso);
      if (cut < 2.5) { C *= 1.0 - 0.12*chest*step(low, y)*step(op, ax)*step(ax, lap); dl = max(dl, chest*step(low, y)*LN(ax - lap, 0.0009)); dl = max(dl, chest*LN(y - 1.405 - (ax - 0.06)*0.5, 0.0009)*step(op + 0.012, ax)*step(ax, lap)); }
      dl = max(dl, chest*step(low, y)*LN(ax - op, 0.0010)); C = mix(C, uC2, chest*step(low, y)*step(0.0, v)); dl = max(dl, chest*step(y, low)*LN(vP.x - 0.004, 0.0009));
      float bd = min(length(vec2(vP.x + 0.010, y - low + 0.022)), length(vec2(vP.x + 0.010, y - low + 0.110))); dl = max(dl, chest*(1.0 - smoothstep(0.0055, 0.0055 + aa, bd)));
      if (cut < 2.5) { dl = max(dl, chest*IN(0.072, 0.142, ax)*LN(y - 1.060 + (ax - 0.1)*0.15, 0.0012)); dl = max(dl, chest*step(0.0, vP.x)*IN(0.066, 0.112, ax)*LN(y - 1.330 - (ax - 0.09)*0.2, 0.0010)); C = mix(C, uC2, chest*step(0.0, vP.x)*IN(0.074, 0.104, ax)*IN(1.331, 1.342 + 0.006*sin(ax*300.0), y)); }
      if (uTie.w > 1.5) { float t = step(abs(y - 1.462), 0.004 + 0.32*ax)*step(ax, 0.034); C = mix(C, uTie.rgb, chest*t); }
      else if (uTie.w > 0.5) { float tw = mix(0.0085, 0.021, smoothstep(1.455, 1.26, y)); C = mix(C, uTie.rgb, chest*step(0.0, v)*step(ax, tw)*step(low, y)*step(y, 1.468)); dl = max(dl, chest*step(low, y)*step(0.0, v + 0.004)*step(y, 1.468)*max(LN(ax - tw, 0.0008), LN(y - 1.448, 0.0008)*step(ax, tw))); }
      else dl = max(dl, chest*step(low, y)*step(0.0, v)*LN(vP.x, 0.0006)); }
    else if (cut < 3.5) { dl = max(dl, chest*LN(vP.x - 0.010, 0.0009)*step(y, 1.44)); C = mix(C, uC3, chest*IN(1.07, 1.43, y)*(1.0 - smoothstep(0.0062, 0.0062 + aa, length(vec2(vP.x, mod(y - 1.085, 0.078) - 0.039)))));
      float bx = IN(0.050, 0.124, ax), by = IN(1.262, 1.352, y); dl = max(dl, chest*max(bx*max(LN(y - 1.352, 0.0010), max(LN(y - 1.262, 0.0008), LN(y - 1.326 + 0.10*abs(ax - 0.087), 0.0010))), by*max(LN(ax - 0.050, 0.0008), LN(ax - 0.124, 0.0008)))); C = mix(C, uC3, chest*(1.0 - smoothstep(0.0042, 0.0042 + aa, length(vec2(ax - 0.087, y - 1.318)))));
      float lo = max(0.0, (y - 1.405)*0.55); C = mix(C, uC2, chest*step(1.405, y)*step(ax, lo)); dl = max(dl, chest*step(1.405, y)*LN(ax - lo, 0.0010)); if (uTie.w > 0.5) C = mix(C, uTie.rgb, chest*step(1.405, y)*step(ax, min(lo, 0.0095)));
      float sh = step(1.440, y)*IN(0.086, 0.176, ax); C *= 1.0 - 0.14*sh*step(abs(vP.z + 0.016), 0.020); dl = max(dl, sh*LN(abs(vP.z + 0.016) - 0.020, 0.0010)); C = mix(C, uC3, step(1.440, y)*(1.0 - smoothstep(0.0045, 0.0045 + aa, length(vec2(ax - 0.096, vP.z + 0.016))))); }
    else if (cut < 4.5) { dl = max(dl, torso*max(step(y, 0.965), step(1.452, y))*0.45*smoothstep(0.5, 0.9, sin(vP.x*700.0))*thin); dl = max(dl, 0.22*thin*smoothstep(0.75, 1.0, sin(vP.x*420.0 + vP.z*300.0)*sin(y*330.0))); dl = max(dl, torso*LN(y - 0.965, 0.0009)); }
    else if (cut < 5.5) { dl = max(dl, chest*max(IN(0.0, 0.070, ax)*LN(y - 1.105, 0.0010), IN(1.000, 1.105, y)*LN(ax - 0.070 - (1.105 - y)*0.32, 0.0010))); C = mix(C, uC2, chest*IN(1.32, 1.462, y)*LN(ax - 0.026, 0.0024)); }
    else if (cut < 7.5) { float w = 0.094 - 0.05*max(0.0, y - 1.25), bib = chest*step(ax, w)*step(y, 1.345), low_ = torso*step(y, 1.055)*(cut > 6.5 ? front : 1.0), st = torso*step(1.30, y)*step(abs(ax - 0.074), 0.0145); C = mix(uC2, K, max(max(bib, low_), st));
      dl = max(dl, chest*IN(1.055, 1.345, y)*LN(ax - w, 0.0010)); dl = max(dl, chest*step(ax, 0.092)*LN(y - 1.345, 0.0011)); dl = max(dl, torso*step(1.345, y)*LN(abs(ax - 0.074) - 0.0145, 0.0009)); dl = max(dl, chest*max(step(ax, 0.045)*max(LN(y - 1.300, 0.0009), LN(y - 1.215, 0.0008)), IN(1.215, 1.300, y)*LN(ax - 0.045, 0.0008))); C = mix(C, uC3, chest*(1.0 - smoothstep(0.0075, 0.0075 + aa, length(vec2(ax - 0.074, y - 1.332))))); }
    else if (cut < 9.5) { C = mix(uC2, K, torso); float band = max(step(abs(y - 1.075), 0.017), step(abs(ax - 0.088), 0.014)*step(1.075, y))*torso; C = mix(C, vec3(0.90, 0.90, 0.86), band); dl = max(dl, torso*max(LN(abs(y - 1.075) - 0.017, 0.0009), step(1.092, y)*LN(abs(ax - 0.088) - 0.014, 0.0009))); dl = max(dl, chest*LN(vP.x, 0.0010)); dl = max(dl, LN(ax - 0.172, 0.0014)*step(1.0, y)); }
    else if (cut < 10.5) { float op = max(0.0, (y - 1.390)*0.50); C = mix(C, uC2, chest*step(1.39, y)*step(ax, op)); dl = max(dl, chest*step(1.385, y)*LN(ax - op - 0.010, 0.0010)); dl = max(dl, chest*step(0.0, vP.x)*max(IN(0.050, 0.116, ax)*max(LN(y - 1.335, 0.0009), LN(y - 1.262, 0.0008)), IN(1.262, 1.335, y)*max(LN(ax - 0.050, 0.0008), LN(ax - 0.116, 0.0008)))); }
    else { dl = max(dl, chest*LN(vP.x, 0.0009)); dl = max(dl, chest*thin*(1.0 - smoothstep(0.0034, 0.0034 + aa, length(vec2(vP.x, mod(y, 0.036) - 0.018))))); }
    if (uWear.w > 0.5) { vec2 q = vec2(vP.x - 0.086, y - 1.385); float r = length(q), s = 0.0150*(0.82 + 0.18*cos(atan(q.x, q.y)*5.0)); C = mix(C, uC3, chest*(1.0 - smoothstep(s, s + aa, r))); dl = max(dl, chest*(1.0 - smoothstep(0.0008, 0.0008 + aa, abs(r - s)))); }
  }
  if (uWear.z > 0.5) { float bl = torso*step(abs(y - 1.018), 0.0175); C = mix(C, vec3(0.20, 0.13, 0.09), bl); C = mix(C, uC3, chest*step(ax, 0.021)*step(abs(y - 1.018), 0.0145)*step(0.0030, max(ax - 0.014, abs(y - 1.018) - 0.0075))); dl = max(dl, torso*LN(abs(y - 1.018) - 0.0175, 0.0010)); }
` : part === 2 ? 'if (cut > 0.5) dl = max(dl, front*LN(vP.x - 0.004, 0.0012));' : '') + `
  C = mix(C, C*0.26, dl*0.85*(1.0 - smoothstep(0.0040, 0.0075, dot_))); }`;
/* collar on the neck, painted on the skin; short hair and beards end softly */
const NECKTIE = ` { float hz = vP.z, hy = f.y, n_ = 0.55 + 0.75*vnoise(vP.yz*1100.0 + vP.x*400.0), side = smoothstep(0.046, 0.062, f.x), burn = side*smoothstep(-0.040, 0.020, hy)*smoothstep(0.006, 0.014, hz)*(1.0 - smoothstep(0.030, 0.040, hz - 0.12*max(hy, 0.0))), back = smoothstep(-0.014, -0.030, hz)*smoothstep(-0.085, -0.020, hy); C = mix(C, uHairC, clamp(max(burn*0.85, back*0.95)*n_, 0.0, 0.92)*uMan.z);
        float br = smoothstep(0.056, 0.066, f.x)*smoothstep(-0.075, -0.045, hy)*(1.0 - smoothstep(-0.010, 0.015, hy))*smoothstep(-0.012, 0.004, hz)*(1.0 - smoothstep(0.018, 0.034, hz)) + 0.6*(1.0 - smoothstep(0.008, 0.018, abs(hy + 0.050 + 0.35*max(0.0, f.x - 0.030))))*smoothstep(0.028, 0.038, f.x)*step(0.0, hz); C = mix(C, uHairC, clamp(br*n_*0.75, 0.0, 0.8)*uMan.w); }
      if (uWear.x > 0.5 && (uWear.x < 3.5 || uWear.x > 7.5 && uWear.x < 8.5 || uWear.x > 10.5)) { float ct = 1.532 - 0.030*smoothstep(-0.02, 0.05, vP.z), fr = step(0.0, vP.z), gap = uWear.x > 10.5 ? -1.0 : max(0.0, (vP.y - 1.478)*0.55)*fr, on = step(vP.y, ct)*step(gap, abs(vP.x)); vec3 cc = uWear.x > 10.5 ? mix(uC3, vec3(0.95), step(abs(vP.x), 0.018)*fr) : uC2; C = mix(C, cc, on); float ed = max(1.0 - smoothstep(0.0009, 0.0022, abs(vP.y - ct)), fr*step(1.478, vP.y)*(1.0 - smoothstep(0.0009, 0.0022, abs(abs(vP.x) - gap)))); C = mix(C, C*0.35, ed*0.7*step(vP.y, ct + 0.002)*step(gap - 0.001, abs(vP.x))); if (uTie.w > 0.5) C = mix(C, uTie.rgb, step(abs(vP.x), 0.0095)*step(vP.y, 1.490)*fr); }`;
function makeSurface(d, dimU, glowU, orderU) {
  const [, , kind, gold, tex] = d, glass = kind === 2, f1 = (v) => (+v).toFixed(3), shiny = kind === 1 ? '1.0' : '0.0', skin = kind === 3 ? '1.0' : '0.0';
  return new THREE.ShaderMaterial({
    uniforms: { ...partUniforms(dimU, glowU), ...sunU, ...(SKIN ? { uB: SKIN.uB, uR: SKIN.uR, uSw: SKIN.uSw, uFace: SKIN.uFace, uMan: SKIN.uMan, uWear: SKIN.uWear, uTie: SKIN.uTie, uC2: SKIN.uC2, uC3: SKIN.uC3, uHairC: SKIN.uHairC } : {}), uOrder: orderU, uWood: { value: new THREE.Color(d[0]) }, uColor: { value: new THREE.Color(d[1]).convertLinearToSRGB() } },
    vertexShader: SKIN ? SKIN_VERT : VERT2,
    fragmentShader: PART_GLSL + SUN_GLSL + (SKIN ? 'uniform vec4 uFace, uMan, uWear, uTie; uniform vec3 uC2, uC3, uHairC; varying float vFold;\n' : 'const vec4 uFace = vec4(0.0), uMan = vec4(1.0, 0.0, 0.0, 0.0); const float vFold = 0.0;\n') + `
      ${SKIN && tex === 11 ? FACE_LINES : ''}
      uniform float uLook, uFlat; uniform vec3 uWood, uColor; varying vec3 vN, vObj, vView, vP, vW, vWN;
      void main(){
        float xs = uMode < 0.5 ? splitCoord() : 0.0, ms = maskS(xs), sol = uSolid*(abs(ms) > 2.0 ? step(0.0, ms) : smoothstep(-1.0, 1.0, ms + (vnoise(gl_FragCoord.xy/uDpr*0.7) - 0.5)*1.7)), wet = uSolid*(1.0 - smoothstep(0.0, 2.0, abs(ms)));
        vec3 V = normalize(-vView), N = normalize(vN); float face = dot(N, V) < 0.0 ? -1.0 : 1.0; N *= face; vec3 WN = normalize(vWN)*face, L = uSunV, pap = paper(gl_FragCoord.xy), ink = ${INK};
        float lampK = 0.0; if (uLampA.w > 0.5) { L = normalize((viewMatrix*vec4(uLampA.xyz - vW, 0.0)).xyz); lampK = lampFall(vW, uLampA.xyz, uAll); }
        float nl = dot(N, L), sun = nl > 0.0 ? sunAt(vW, WN)*(uLampA.w > 0.5 ? min(1.0, lampK*1.5) : 1.0) : 0.0, lit = nl > 0.0 ? nl*mix(1.0, sun, ${kind === 3 ? '0.72' : '1.0'}) : nl*0.5, nv = max(dot(N, V), 0.0), dk; vec3 C = uColor;
        float pat = 0.0, mott = 0.0, nearK = 1.0 - smoothstep(12.0, 20.0, -vView.z); ${tex === 5 || tex === 9 ? 'vec2 wall = abs(vWN.x) > abs(vWN.z) ? vec2(vW.z, vW.y) : vec2(vW.x, vW.y);' : ''}
        ${d[6] ? 'C = mix(C, vec3(0.20, 0.12, 0.10), ' + f1(d[6]) + '*smoothstep(0.0042, 0.0090, length(fwidth(vP))));      // seen from far, an eye is a dark mark, not a white dot' : ''}
        ${PATTERN[tex]}
        ${SKIN && tex === 1 ? FOLDS : ''}
        ${SKIN && d[8] ? DRESS(d[8]) : ''}
        ${SKIN && tex === 11 ? '{ vec2 f = vec2(abs(vP.x), vP.y - 1.685);' + NECKTIE + ' }' : ''}
        dk = 1.0 - dot(C, vec3(0.3, 0.6, 0.1));
        float far = uHaze*smoothstep(9.0, 46.0, -vView.z), jit = (vnoise(vP.xy*34.0 + vP.z*21.0) - 0.5)*min(0.012, 2.6*uDpr*length(fwidth(vP)));
        float shadeT = clamp(0.62 - mix(mix(lit, 0.36 + 0.42*nv + 0.26*nl, uFlat), lit, sol)*0.95 + dk*dk*0.42 + mott*0.10, 0.0, 1.0);
        float h1 = strokes(vP.y + 0.42*vP.x + 0.30*vP.z + jit, smoothstep(0.10, 0.85, shadeT)*0.80, 5.2), h2 = strokes(0.62*vP.y - 0.85*vP.x - 0.55*vP.z + jit, smoothstep(0.50, 0.95, shadeT)*0.62, 5.2);
        float h = max(h1, h2)*(0.72 + 0.28*vnoise(gl_FragCoord.xy/uDpr*0.13)); vec3 sketch = pap, solid = pap;
        ${glass ? 'float band = smoothstep(0.30, 0.36, sin((vP.x*1.3 + vP.y*1.9 + vP.z*1.5)*4.0));' : ''}
        if (sol < 0.999) {   // ink side: pen, two brown washes, a breath of colour, touches of white
          sketch = mix(pap, pap*mix(vec3(1.0), C/max(max(C.r, C.g), C.b), 0.5), 0.42);
          sketch *= mix(vec3(1.0), vec3(0.83, 0.76, 0.66), smoothstep(0.34, 0.46, shadeT)*0.75 + 0.30*smoothstep(0.4, 0.9, dk)); sketch *= mix(vec3(1.0), vec3(0.76, 0.69, 0.62), smoothstep(0.60, 0.70, shadeT)*0.75);
          sketch = mix(sketch, vec3(0.985, 0.955, 0.875), 0.55*smoothstep(0.80, 0.97, lit)*(1.0 - 0.6*dk));
          sketch = mix(sketch, ink, clamp(h*${kind === 3 ? '0.50' : '0.80'}*uHatch + pat*0.42, 0.0, 0.88)*(1.0 - 0.72*far));
          sketch = mix(sketch, ink, 0.30*pow(1.0 - nv, 3.0)*(1.0 - far));
          ${'sketch = mix(sketch, ink, 0.80*smoothstep(0.76, 0.90, dk)*(0.55 + 0.45*(1.0 - smoothstep(0.35, 0.8, lit))));'}
        }
        if (sol > 0.001) {   // colour side: flat tones, cool shadow, gold edge
          vec3 H = normalize(L + V); float spec = sun*pow(max(dot(N, H), 0.0), ${kind === 1 ? '60.0' : '14.0'})*${kind === 1 ? '0.80' : '0.05'}, sky = 0.5 + 0.5*WN.y, sunK = mix(smoothstep(0.05, 0.16, lit), smoothstep(-0.05, 0.34, lit), ${skin});
          vec3 base = C*(1.0 + mott*0.17), cool = base*${kind === 3 ? 'vec3(0.80, 0.64, 0.62)' : tex === 3 || tex === 13 || tex === 14 ? 'vec3(0.70, 0.66, 0.68)' : 'vec3(0.60, 0.56, 0.68)'}, warm = min(base*${kind === 1 ? 'vec3(1.05, 1.07, 1.04)' : 'vec3(1.13, 1.09, 1.02) + 0.03'}, vec3(1.0));
          vec3 gil = mix(mix(cool, base, sunK), warm, smoothstep(0.56, 0.68, lit));
          ${kind === 1 || glass ? `{ vec3 E = normalize(vW - cameraPosition), R = reflect(E, WN); float up = R.y + 0.05*(vnoise(vW.xz*2.4 + vW.y*2.0) - 0.5), fr = 0.10 + 0.65*pow(1.0 - nv, 3.0);
            vec3 sk = mix(mix(vec3(0.93, 0.88, 0.80), vec3(1.0, 0.86, 0.62), uCine), mix(vec3(0.66, 0.76, 0.82), vec3(0.80, 0.70, 0.70), uCine), smoothstep(0.10, 0.75, up)), gr = base*0.42 + vec3(0.06, 0.05, 0.07);
            float skyline = 0.10 + 0.05*step(0.0, sin(R.x*9.0 + 1.0)) + 0.05*vnoise(vec2(R.x*8.0, 2.0)); gil = mix(gil, mix(gr, sk, smoothstep(skyline - 0.02, skyline + 0.03, up)), fr*${glass ? '1.0' : '(up > 0.0 ? 0.85 : 0.50)'}); }` : ''}
          gil *= mix(vec3(1.0), vec3(0.84, 0.86, 0.96), smoothstep(0.02, -0.30, lit)*(1.0 - ${skin}));
          gil += (1.0 - smoothstep(0.0, 0.3, lit))*vec3(0.05, 0.045, 0.03)*smoothstep(0.55, 0.0, sky);
          ${kind === 3 ? 'float dks = smoothstep(0.50, 0.22, dot(C, vec3(0.3, 0.6, 0.1))); gil = mix(gil, gil*1.30 + vec3(0.050, 0.030, 0.020), dks); gil += dks*vec3(0.20, 0.14, 0.10)*sun*pow(max(dot(N, H), 0.0), 9.0); gil = mix(gil, mix(vec3(0.93, 0.62, 0.52), gil*1.25, dks), 0.20*smoothstep(0.35, 0.95, pow(1.0 - nv, 2.6) + 0.25));' : ''}
          ${kind === 1 ? 'gil += smoothstep(0.42, 0.50, spec)*0.32;' : ''}
          ${gold > 0 ? `gil = mix(gil, vec3(0.92, 0.76, 0.42), smoothstep(0.74, 0.84, 1.0 - nv)*smoothstep(0.05, 0.35, nl)*sun*${f1(gold)});` : ''}
          ${glass ? 'gil = mix(gil, vec3(0.70, 0.80, 0.83), band*0.55);' : ''}
          // low evening sun: honey light, blue shade, a burning edge towards the sun
          vec3 ev = gil*mix(${kind === 3 ? 'vec3(1.12, 1.03, 1.03)' : tex === 3 || tex === 13 || tex === 14 ? 'vec3(0.97, 0.93, 0.96)' : 'vec3(0.90, 0.87, 1.02)'}, ${kind === 3 ? 'vec3(0.97, 0.90, 0.81)' : 'vec3(1.05, 0.96, 0.84)'}, sunK) + vec3(1.0, 0.72, 0.38)*pow(1.0 - nv, 2.4)*smoothstep(-0.10, 0.45, nl)*sun*${kind === 3 ? '0.34' : '0.52'}*(1.0 - far);
          ${d[5] ? 'ev = mix(ev, vec3(1.0, 0.76, 0.40)*(0.86 + 0.30*vnoise(vP.xy*2.2)), ' + f1(d[5]) + ');' : ''}
          ${d[7] ? 'ev = mix(ev, C*1.08, ' + f1(d[7]) + '); gil = mix(gil, C, ' + f1(d[7]) + ');' : ''}      // the colour of an eye stays its own, also in shadow
          solid = mix(gil, ev, uCine)*mix(vec3(1.0), clamp(pap/vec3(0.925, 0.868, 0.752), 0.72, 1.08), 0.35);
          solid = mix(solid, ink, clamp(h*${kind === 3 ? '0.06' : '0.20'} + pat*0.24, 0.0, 0.5)); solid = mix(solid, mix(vec3(0.93, 0.80, 0.66), vec3(0.98, 0.78, 0.55), uCine), far*0.62);
        }
        if (uLampA.w > 0.5 && sol > 0.001) { // in lamplight: warm where the lamp reaches, a white tablecloth throws light back up on the faces, the rest of the room is dark and blue
          float k = lampK*(0.22 + 0.78*smoothstep(0.02, 0.40, nl*sun)), glow = smoothstep(0.235, 0.15, distance(vW, uLampA.xyz + vec3(0.0, 0.03, 0.0)))*(1.0 - uAll); vec3 tb = uLampT.xyz - vW; float td = length(tb);
          k += uLampT.w*0.74*exp(-max(td - 0.45, 0.0)*1.25)*(0.35 + 0.65*max(0.0, dot(WN, tb/max(td, 0.01))));
          for (int i = 0; i < 4; i++) if (uLampB[i].w > 0.0) { vec3 q = uLampB[i].xyz - vW; k += uLampB[i].w*lampFall(vW, uLampB[i].xyz, 0.0)*(0.25 + 0.75*max(0.0, dot(WN, normalize(q)))); glow = max(glow, 0.8*smoothstep(0.235, 0.15, distance(vW, uLampB[i].xyz + vec3(0.0, 0.03, 0.0)))); }
          solid *= mix(vec3(0.80, 0.82, 1.10)*uAmb, vec3(1.10, 1.00, 0.82), clamp(k, 0.0, 1.06)); solid = mix(solid, vec3(1.0, 0.93, 0.72), glow); }
        vec3 col = mix(mix(sketch, solid, sol), ink*1.15, 0.30*wet); col += uSpark*uSolid*vec3(0.40, 0.25, 0.08)*(1.0 - 0.85*dot(col, vec3(0.3, 0.6, 0.1)))*smoothstep(1.0, 3.0, ms)*(1.0 - smoothstep(3.0, 13.0, ms));   // fresh colour is still warm at its edge
        col = mix(pap, col, max(uCine, smoothstep(0.17, 0.40, dot(pap, vec3(0.3, 0.6, 0.1)))));
        gl_FragColor = vec4(col, ${glass ? 'mix(0.42 + 0.20*h, 0.50 + 0.34*band, sol) + 0.25*pow(1.0 - nv, 2.6)' : '1.0'});
      }`,
    polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, side: THREE.DoubleSide, toneMapped: false, transparent: glass,
  });
}
let FINE = 1;                                       // bigger = coarser skins, for things seen from further off
function partMats(dimU, glowU, orderU) {
  const cache = {}, o = {};
  Object.keys(MATDEF).forEach((k) => Object.defineProperty(o, k, { get() { return cache[k] || (cache[k] = Object.assign(makeSurface(MATDEF[k], dimU, glowU, orderU), { userData: { name: k } })); } }));
  return o;
}
// Pen outline round soft shapes: the same shape again, a little fatter, seen from behind, in ink. It swells and thins like a pen.
const mkHull = (uB, uSw, uR) => new THREE.ShaderMaterial({
  uniforms: { uRes: shared.uRes, uDpr: shared.uDpr, uPx: hullPx, ...(uB ? { uB, uR, uSw } : {}) },
  vertexShader: (uB ? SKIN_GLSL : '') + `uniform vec2 uRes; uniform float uDpr, uPx;
    void main(){ ${uB ? 'mat4 B = modelMatrix*boneAt(aBi, aBw); vec4 p = B*vec4(position, 1.0); p.xyz += swing(); p = projectionMatrix*viewMatrix*p; vec3 n = normalize(mat3(viewMatrix)*mat3(B)*normal);' : 'vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal);'}
      float w = max(min(uPx, 0.0045*0.5*uRes.y/uDpr*projectionMatrix[1][1]/max(0.01, p.w)), 0.45) * (0.75 + 0.5*(0.5 + 0.5*sin(dot(position, vec3(21.0, 17.0, 19.0)))));
      p.xy += normalize(n.xy + 1e-5) * w * uDpr * 2.0 / uRes * p.w; p.z += 0.00002 * p.w; gl_Position = p; }`,
  fragmentShader: `void main(){ gl_FragColor = vec4(${INK}, 1.0); }`, side: THREE.BackSide, toneMapped: false,
});
const hullMat = mkHull(null), sunSkinMat = new THREE.ShaderMaterial({ uniforms: { uR: { value: null }, uSw: { value: null } }, vertexShader: SKIN_GLSL + 'void main(){ vec4 p = modelMatrix*boneAt(aBi, aBw)*vec4(position, 1.0); p.xyz += swing(); gl_Position = projectionMatrix*viewMatrix*p; }', fragmentShader: 'void main(){ gl_FragColor = vec4(1.0); }', side: THREE.DoubleSide, colorWrite: false });

/* ---------- Soft shapes: say "a ball here, a limb there, melt them together" and get a skin over them ---------- */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const ball = (x, y, z, c, r) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r;
const egg = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = Math.hypot(a, b, d), k1 = Math.hypot(a / r[0], b / r[1], d / r[2]); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
const limb = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t); };
const block = (x, y, z, c, h, r) => { const a = Math.abs(x - c[0]) - h[0] + r, b = Math.abs(y - c[1]) - h[1] + r, d = Math.abs(z - c[2]) - h[2] + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r; };
function skinOver(f, lo, hi, res) {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / res) + 1), [nx, ny, nz] = n, v = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[at(i, j, k)] = f(lo[0] + i * res, lo[1] + j * res, lo[2] + k * res);
  const id = new Int32Array(v.length).fill(-1), pos = [], nor = [], idx = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, x = 0, y = 0, z = 0;
    const e = (i0, j0, k0, i1, j1, k1) => { const a = v[at(i + i0, j + j0, k + k0)], b = v[at(i + i1, j + j1, k + k1)]; if ((a < 0) !== (b < 0)) { const t = a / (a - b); x += i0 + (i1 - i0) * t; y += j0 + (j1 - j0) * t; z += k0 + (k1 - k0) * t; c++; } };
    e(0,0,0,1,0,0); e(0,1,0,1,1,0); e(0,0,1,1,0,1); e(0,1,1,1,1,1); e(0,0,0,0,1,0); e(1,0,0,1,1,0); e(0,0,1,0,1,1); e(1,0,1,1,1,1); e(0,0,0,0,0,1); e(1,0,0,1,0,1); e(0,1,0,0,1,1); e(1,1,0,1,1,1);
    if (!c) continue;
    const X = lo[0] + (i + x / c) * res, Y = lo[1] + (j + y / c) * res, Z = lo[2] + (k + z / c) * res, h = res * 0.5;
    const g = [f(X + h, Y, Z) - f(X - h, Y, Z), f(X, Y + h, Z) - f(X, Y - h, Z), f(X, Y, Z + h) - f(X, Y, Z - h)], l = Math.hypot(...g) || 1;
    id[at(i, j, k)] = pos.length / 3; pos.push(X, Y, Z); nor.push(g[0] / l, g[1] / l, g[2] / l);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = v[at(i, j, k)] < 0;
    if (s !== v[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== v[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== v[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx);
  return g;
}
// Where a pen coming from `from` in direction `dir` touches the shape
function touch(f, from, dir) { let p = from.slice(); for (let i = 0; i < 60; i++) { const d = f(p[0], p[1], p[2]); if (d < 0.0006) return p; if (d > 1.5) return null; p = p.map((c, a) => c + dir[a] * d * 0.8); } return f(p[0], p[1], p[2]) < 0.004 ? p : null; }   // no answer is better than a wrong one: a miss used to leave long stray lines
// Smooth line through a few points
const curve = (pts, n = 18) => new THREE.CatmullRomCurve3(pts.map(V3)).getPoints(n).map((p) => p.toArray());
function kitFor(B) {
  B.soft = (f, lo, hi, res, mat, outline = true) => { const g = skinOver(f, lo, hi, res * FINE); g.translate(-B.P.x, -B.P.y, -B.P.z); const m = new THREE.Mesh(g, mat); m.userData.soft = true; m.userData.hull = outline; B.meshes.push(m); return m; };
  // draw on a shape: points as seen from the front ('z'), back ('-z'), a side ('x', '-x') or the top ('y')
  B.pen = (f, side, pts, n) => { const s = side[0] === '-' ? -1 : 1, ax = side.slice(-1), out = [];
    curve(pts.map((p) => (ax === 'z' ? [p[0], p[1], s * 1.2] : ax === 'x' ? [s * 1.2, p[1], p[0]] : [p[0], 2.6, p[1]])), n).forEach((p) => { const q = touch(f, p, ax === 'z' ? [0, 0, -s] : ax === 'x' ? [-s, 0, 0] : [0, -1, 0]); if (q) out.push(q); });
    for (let i = 0, run = []; i <= out.length; i++) { const p = out[i], q = run[run.length - 1]; if (p && (!q || Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.10)) run.push(p); else { if (run.length > 1) B.line(run); run = p ? [p] : []; } } };
  // sewing: the same pen line, broken into stitches
  B.stitch = (f, side, pts, n = 40) => { const s = side[0] === '-' ? -1 : 1, ax = side.slice(-1), out = curve(pts.map((p) => (ax === 'z' ? [p[0], p[1], s * 1.2] : ax === 'x' ? [s * 1.2, p[1], p[0]] : [p[0], 2.6, p[1]])), n * 3).map((p) => touch(f, p, ax === 'z' ? [0, 0, -s] : ax === 'x' ? [-s, 0, 0] : [0, -1, 0]));
    for (let i = 0; i + 2 < out.length; i += 3) if (out[i] && out[i + 2]) B.line([out[i], out[i + 2]]); };
  // a curved panel from a formula: fn(u, v) → point, u and v from 0 to 1
  B.panel = (fn, nu, nv, mat, outline = true, skip) => { const pos = [], uv = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv); pos.push(p[0] - B.P.x, p[1] - B.P.y, p[2] - B.P.z); uv.push(i / nu, j / nv); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (skip && skip((i + 0.5) / nu, (j + 0.5) / nv)) continue; const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1; idx.push(a, b, c, b, c + 1, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    let out = 0; const n = g.attributes.normal; for (let i = 0; i < pos.length; i += 3) { const x = pos[i] + B.P.x; out += n.array[i] * (x - clamp(x, -1.4, 1.4)) + n.array[i + 1] * (pos[i + 1] + B.P.y - 0.7) * 0.6 + n.array[i + 2] * (pos[i + 2] + B.P.z); }
    if (out < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); g.computeVertexNormals(); }   // make it face outwards
    const m = new THREE.Mesh(g, mat); m.userData.soft = true; m.userData.flat = true; m.userData.hull = outline; B.meshes.push(m); return m; };
  return B;
}
// Leaves, petals, grass: thousands of small cards in one go. Each item: [point, facing, size, turn]. Two triangles each, folded along the middle.
function cards(B, list, mat, shape = [0.52, 0.10]) { const pos = [], nor = [], idx = []; const U = new THREE.Vector3(), V = new THREE.Vector3(), N = new THREE.Vector3(), F = new THREE.Vector3();
  list.forEach(([p, n, s, a]) => { N.fromArray(n).normalize(); U.set(Math.cos(a), Math.sin(a), 0.35 * Math.sin(a * 3)); U.addScaledVector(N, -U.dot(N)).normalize(); V.crossVectors(N, U); const o = pos.length / 3;
    [[-1, 0, 0], [0.05, shape[0], shape[1]], [1, 0, 0], [0.05, -shape[0], shape[1]]].forEach(([u, v, h]) => { pos.push(p[0] - B.P.x + s * (U.x * u + V.x * v + N.x * h), p[1] - B.P.y + s * (U.y * u + V.y * v + N.y * h), p[2] - B.P.z + s * (U.z * u + V.z * v + N.z * h)); F.copy(N).addScaledVector(V, v * 0.5).normalize(); nor.push(F.x, F.y, F.z); }); idx.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); const m = new THREE.Mesh(g, mat); m.userData.soft = true; m.userData.flat = true; B.meshes.push(m); return m; }
// Parts hang from each other: turn the hip and the knee and foot go with it
function chain(mc, id, parent, q) { const p = mc.byId[id], a = parent && mc.byId[parent]; if (a) { p.kPos.copy(p.base).sub(a.base).applyQuaternion(a.kQuat).add(a.kPos); p.kQuat.copy(a.kQuat).multiply(q); } else p.kQuat.copy(q); }
