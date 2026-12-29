/* ==================== THE FILM: everything is a function of the time t, so any frame can be drawn again exactly ==================== */
const FILM = 12.6; let DUR = FILM; const tmp3 = new THREE.Vector3(), tmp4 = new THREE.Vector3();
const st = { t: 0, playing: !reduceMotion, cine: true, spark: true, scale: 1, level: 1 };
// Smooth track through keys [time, value(s)...]: passes every key with no corner in the speed
function track(keys) { const n = keys.length, m = keys[0].length - 1, tan = keys.map((k, i) => { const a = keys[Math.max(0, i - 1)], b = keys[Math.min(n - 1, i + 1)]; return k.slice(1).map((_, c) => (i === 0 || i === n - 1 ? 0 : (b[c + 1] - a[c + 1]) / (b[0] - a[0]))); });
  return (t) => { t = clamp(t, keys[0][0], keys[n - 1][0]); let i = 0; while (i < n - 2 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u, o = []; for (let c = 0; c < m; c++) o.push((2 * u3 - 3 * u2 + 1) * a[c + 1] + (u3 - 2 * u2 + u) * h * tan[i][c] + (3 * u2 - 2 * u3) * b[c + 1] + (u3 - u2) * h * tan[i + 1][c]); return m === 1 ? o[0] : o; }; }
const SOLE = [['footL', 1, HEEL], ['footL', 1, BALL], ['footR', -1, HEEL], ['footR', -1, BALL]];   // heel and toe of each shoe
const soleAt = (u, w, t) => { pose(MACHINES.person, { phase: 0, dist: u * STRIDE, run: w, e: 0, time: t }); return SOLE.map(([id, s, z]) => { const f = MACHINES.person.byId[id]; tmp3.set(0.092 * s, 0.0, z).sub(f.base).applyQuaternion(f.kQuat).add(f.kPos); return [tmp3.y, tmp3.z]; }); };
const GAIT = (u) => u * STRIDE;
const PACE = 0.72, X_START = -4.50, T_STOP = 6.7, T_REST = 8.2;     // step cycles per second; where he starts; when he begins to slow, when he stands still
const U_END = Math.round((PACE * T_STOP + PACE * (T_REST - T_STOP) * 0.5 - 0.30) * 2) / 2 + 0.30;                  // he may only stop where the standing foot is right under him
const steps = (t) => { if (t <= T_STOP) return PACE * t; const u0 = PACE * T_STOP, k = clamp((t - T_STOP) / (T_REST - T_STOP)), d = U_END - u0, v = PACE * (T_REST - T_STOP); return u0 + d * (3 * k * k - 2 * k * k * k) + v * (k * k * k - 2 * k * k + k); };
const manX = (t) => X_START + GAIT(steps(t)), walking = (t) => 1 - ss(U_END - 0.30, U_END, steps(t));
/* the shot: one take. [t, camera x y z, looks at x y z, lens angle]. Once he is in it, x is counted from HIM, so a new pace never breaks the framing */
const his = (t, cx, cy, cz, lx, ly, lz, f) => [t, manX(t) + cx, cy, cz, manX(t) + lx, ly, lz, f];
const SHOT = track([
  [0.0, -0.40, 0.33, 3.42, -1.20, 0.38, 0.80, 25],     // ink. low on the pavement: a dandelion close to the lens, then the wheel behind it
  [2.4, -0.80, 0.30, 3.90, -1.66, 0.37, 1.15, 25],     // drifts to meet his feet
  his(4.0, 1.70, 0.52, 3.60, 0.20, 0.54, 2.05, 27),    // ahead of him, rising
  his(5.6, 2.35, 1.22, 4.25, 0.18, 1.28, 2.05, 24),    // his hand, then his chest; colour is flooding in
  his(7.3, 1.95, 1.70, 3.85, 0.08, 1.63, 2.05, 17.5),  // his face
  his(9.0, 1.20, 1.92, 6.80, -0.25, 1.64, 1.40, 23),   // he has stopped; the camera lets him go
  [12.6, 1.95, 2.35, 12.4, 0.75, 2.02, -0.20, 28.5],   // past a branch, the whole street
]);
/* ---------- focus: one thing at a time. [from, to, what]. The focus puller arrives a touch too far and settles back ---------- */
const handPt = (n) => { const b = MACHINES.person.byId['hand' + n]; return MACHINES.person.root.localToWorld(tmp4.copy(b.kPos)).toArray(); }, headPt = () => MACHINES.person.root.localToWorld(tmp4.set(0, 0.10, 0.07).applyQuaternion(MACHINES.person.byId.head.kQuat).add(MACHINES.person.byId.head.kPos)).toArray();
const SEEN = { flower: () => [-0.775, 0.31, 2.635], wheel: () => [-1.3, 0.40, 0.88], shoe: () => { const f = MACHINES.person.byId.footR; return MACHINES.person.root.localToWorld(tmp4.copy(f.kPos)).toArray(); }, hand: () => handPt('R'), face: headPt, lamp: () => [3.05, 3.3, 1.66], door: () => [1.05, 1.3, -4.6] };
const PULL = [[0, 0, 'flower'], [0.95, 1.65, 'wheel'], [2.35, 2.95, 'shoe'], [4.35, 4.95, 'hand'], [5.35, 6.05, 'face'], [9.7, 10.7, 'lamp']];
const depthOf = (what) => { focV.fromArray(SEEN[what]()); camera.getWorldDirection(tmp3); return Math.max(0.6, focV.sub(eyeV).dot(tmp3)); };
function focusAt(t) { let i = 0; while (i < PULL.length - 1 && PULL[i + 1][0] <= t) i++; const [a, b, what] = PULL[i], d1 = depthOf(what); if (!i || t > b + 0.7) return d1; const d0 = depthOf(PULL[i - 1][2]), k = (t - a) / (b - a), q = k < 1 ? ss(0, 1, k) * 1.045 : 1 + 0.045 * (1 - ss(0, 0.7, t - b)); return 1 / lerp(1 / d0, 1 / d1, q); }   // steps evenly in the way a lens does: by 1/distance
const BLUR = track([[0, 1.25], [2.4, 1.15], [4.0, 1.05], [5.6, 1.10], [7.3, 1.35], [9.0, 0.95], [10.6, 0.55], [12.6, 0.22]]);
/* ---------- how he carries himself ---------- */
const LOOK = track([[0, 0, 0], [6.1, 0, 0], [7.0, -0.34, -0.02], [8.5, -0.30, -0.02], [9.7, -0.10, 0], [11.0, 0.62, -0.04], [14, 0.62, -0.04]]), EYES = track([[0, 0, 0], [5.95, 0, 0], [6.2, -0.30, 0.02], [7.1, -0.10, 0], [8.8, -0.06, 0], [9.5, 0.24, 0.02], [11.0, 0.08, 0], [14, 0.08, 0]]);   // the eyes go first, the head follows
const SMILE = track([[0, 0.10], [6.3, 0.10], [7.4, 0.85], [8.8, 0.75], [10.4, 0.40], [14, 0.40]]);
const HANG = {}; ['L', 'R'].forEach((n, i) => { const g = (t) => armSwing(TAU * steps(t) + i * Math.PI, walking(t)); HANG[n] = { sh: follow((t) => g(t).sh, FILM + 0.5, 9.5, 0.42), el: follow((t) => g(t).el, FILM + 0.5, 11, 0.45) }; });   // arms are weights on springs: they lag, and swing a little after he stops
const bearing = (t) => ({ phase: 0, dist: steps(t) * STRIDE, run: walking(t), e: 0, time: t, look: LOOK(t), eyes: EYES(t), smile: SMILE(t), brow: 0.35 * SMILE(t), arms: { L: { sh: HANG.L.sh(t), el: HANG.L.el(t) }, R: { sh: HANG.R.sh(t), el: HANG.R.el(t) } } });
const COLOUR = track([[0, 0], [2.5, 0], [3.2, 0.10], [4.0, 0.19], [5.7, 0.42], [7.4, 0.80], [9.3, 1.45], [12.6, 1.75]]);
/* ---------- finishing: focus blur, sun shafts, glow, colour grade ---------- */
const QV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', post = new THREE.Scene(), postCam = new THREE.Camera(), postQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); postQ.frustumCulled = false; post.add(postQ);
const mkT = (o) => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
const sceneRT = mkT({ depthBuffer: true, samples: 4 }); sceneRT.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
const halfRT = mkT({ generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), blurRT = mkT({ generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), shaftRT = mkT();
const P$ = { tScene: { value: sceneRT.texture }, tDepth: { value: sceneRT.depthTexture }, tHalf: { value: halfRT.texture }, tBlur: { value: blurRT.texture }, tShaft: { value: shaftRT.texture }, uPI: { value: new THREE.Matrix4() }, uVI: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uPx: { value: new THREE.Vector2() }, uFoc: { value: 3 }, uAp: { value: 1 }, uNear: { value: 0.1 }, uFarZ: { value: 200 }, uT: { value: 0 }, uBars: { value: 0 }, uAsp: { value: 1.7 }, uMist: { value: 1 }, uTaps: { value: 18 }, uSmooth: { value: 1 }, ...sunU, uDpr: shared.uDpr };
const COC = `uniform sampler2D tDepth; uniform float uFoc, uAp, uNear, uFarZ;
  float zAt(vec2 uv){ float d = texture2D(tDepth, uv).r; return uNear*uFarZ/(uFarZ - d*(uFarZ - uNear)); }
  float cocAt(float z){ float d = z - uFoc; return sign(d)*clamp(uAp*(abs(d) - 0.035*uFoc)/z*1.45, 0.0, 1.0); }   // minus = nearer than the focus
`;
const pass = (fs) => new THREE.ShaderMaterial({ uniforms: P$, vertexShader: QV, fragmentShader: 'varying vec2 vUv; ' + fs, depthTest: false, depthWrite: false, toneMapped: false });
const pHalf = pass(COC + `uniform sampler2D tScene; uniform vec2 uPx; void main(){ vec2 o = uPx*0.5; vec3 c = (texture2D(tScene, vUv + o).rgb + texture2D(tScene, vUv - o).rgb + texture2D(tScene, vUv + vec2(o.x, -o.y)).rgb + texture2D(tScene, vUv + vec2(-o.x, o.y)).rgb)*0.25; gl_FragColor = vec4(c, cocAt(zAt(vUv))*0.5 + 0.5); }`);
const pBlur = pass(`uniform sampler2D tHalf; uniform vec2 uPx; uniform float uTaps; void main(){ vec4 c = texture2D(tHalf, vUv); float s0 = c.a*2.0 - 1.0, m0 = abs(s0), w = 1.0, near = 0.0; vec3 s = c.rgb; vec2 asp = vec2(uPx.x/uPx.y*0.86, 1.0)*0.0215;
    if (m0 < 0.03 && abs(textureLod(tHalf, vUv, 4.5).a*2.0 - 1.0) < 0.03) { gl_FragColor = vec4(c.rgb, 0.0); return; }      // discs are a little taller than wide, like a cinema lens
    for (int i = 0; i < 30; i++){ if (float(i) >= uTaps) break; float r = sqrt((float(i) + 0.5)/uTaps), a = float(i)*2.399963; vec4 q = textureLod(tHalf, vUv + vec2(cos(a), sin(a))*asp*r, 1.3); float t = q.a*2.0 - 1.0, m = t < 0.0 ? -t : min(t, max(s0, 0.0) + 0.05), k = smoothstep(r - 0.14, r + 0.05, m);
      near += t < 0.0 ? k : 0.0; k *= 1.0 + 3.4*smoothstep(0.66, 1.0, dot(q.rgb, vec3(0.40, 0.45, 0.15)))*m; s += q.rgb*k; w += k; }                                                                         // bright spots open into soft discs
    gl_FragColor = vec4(s/w, max(max(s0, 0.0), clamp(near/uTaps*2.4, 0.0, 1.0))); }`);
const pShaft = pass('uniform float uDpr; ' + SUN_GLSL + `uniform sampler2D tDepth; uniform mat4 uPI, uVI; uniform vec3 uEye;
    void main(){ vec4 q = uPI*vec4(vUv*2.0 - 1.0, texture2D(tDepth, vUv).r*2.0 - 1.0, 1.0); vec3 w = (uVI*vec4(q.xyz/q.w, 1.0)).xyz, d = w - uEye; float L = min(length(d), 24.0); d = normalize(d);
      float j = fract(52.9829*fract(dot(floor(gl_FragCoord.xy), vec2(0.06711, 0.00584)))), s = 0.0, st = L/12.0;
      for (int i = 0; i < 12; i++){ vec3 p = uEye + d*(float(i) + j)*st; vec4 u = uSunM*vec4(p, 1.0); vec3 k = u.xyz*0.5 + 0.5; float on = (k.x < 0.0 || k.x > 1.0 || k.y < 0.0 || k.y > 1.0) ? 1.0 : texture(uSunD, vec3(k.xy, k.z - 0.001)); s += on*(0.30 + 0.9*exp(-max(p.y, 0.0)*0.55)); }
      gl_FragColor = vec4(vec3(clamp(s*st*0.034, 0.0, 1.0)), 1.0); }`);
const pFinal = pass(COC + `uniform sampler2D tScene, tBlur, tShaft; uniform vec2 uPx; uniform float uCine, uT, uBars, uAsp, uMist, uSmooth;
    float lum(vec3 c){ return dot(c, vec3(0.30, 0.59, 0.11)); }
    vec3 clean(vec2 u){   // cheap edge smoothing: look at four corners, find which way the edge runs, blend along it
      vec3 m = texture2D(tScene, u).rgb; if (uSmooth < 0.5) return m;
      float a = lum(texture2D(tScene, u + vec2(-uPx.x, uPx.y)).rgb), b = lum(texture2D(tScene, u + uPx).rgb), c = lum(texture2D(tScene, u - uPx).rgb), d = lum(texture2D(tScene, u + vec2(uPx.x, -uPx.y)).rgb), l = lum(m), lo = min(l, min(min(a, b), min(c, d))), hi = max(l, max(max(a, b), max(c, d)));
      if (hi - lo < 0.06) return m;
      vec2 e = vec2((c + d) - (a + b), (c + a) - (d + b)); e.x = -((a + b) - (c + d)); float k = 1.0/(min(abs(e.x), abs(e.y)) + max((a + b + c + d)*0.03, 0.008)); e = clamp(e*k, -6.0, 6.0)*uPx;
      vec3 p = 0.5*(texture2D(tScene, u - e/6.0).rgb + texture2D(tScene, u + e/6.0).rgb), q = p*0.5 + 0.25*(texture2D(tScene, u - e*0.5).rgb + texture2D(tScene, u + e*0.5).rgb); float t = lum(q); return t < lo || t > hi ? p : q; }
    float h12(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
    void main(){ vec3 c = clean(vUv);
      if (uCine > 0.5) {
        float k0 = abs(cocAt(zAt(vUv))); vec4 b = 0.25*(texture2D(tBlur, vUv + uPx*1.5) + texture2D(tBlur, vUv - uPx*1.5) + texture2D(tBlur, vUv + vec2(uPx.x, -uPx.y)*1.5) + texture2D(tBlur, vUv + vec2(-uPx.x, uPx.y)*1.5)); float k = k0; c = mix(c, b.rgb, smoothstep(0.03, 0.20, max(k, b.a)));
        vec2 e = uPx*3.0; float sh = 0.25*(texture2D(tShaft, vUv + e).r + texture2D(tShaft, vUv - e).r + texture2D(tShaft, vUv + vec2(e.x, -e.y)).r + texture2D(tShaft, vUv + vec2(-e.x, e.y)).r);
        vec2 g = uPx*14.0; vec3 gl = vec3(0.0); for (int i = 0; i < 4; i++){ vec2 o = vec2(i < 2 ? 1.0 : -1.0, (i == 0 || i == 2) ? 1.0 : -1.0); gl += textureLod(tBlur, vUv + o*g, 3.5).rgb*0.6 + textureLod(tBlur, vUv + o*g*2.6, 5.0).rgb*0.4; } gl *= 0.25;
        c += max(gl - 0.62, 0.0)*vec3(0.62, 0.46, 0.28)*(1.0 + 0.7*uMist); c = mix(c, 1.0 - (1.0 - c)*(1.0 - gl*gl*vec3(0.62, 0.52, 0.40)), 0.34*uMist);   // the second part is a soft-filter on the lens: bright places breathe a little
                                                                        // glow round bright things, a little orange, like film
        float side = mix(1.25, 0.55, vUv.x); c = 1.0 - (1.0 - c)*(1.0 - clamp(sh*side*0.36, 0.0, 0.7)*vec3(1.0, 0.79, 0.54));   // light hanging in the air, strongest towards the sun
        float l = dot(c, vec3(0.30, 0.59, 0.11)); c = mix(vec3(l), c, 1.06); c = mix(c, c*c*(3.0 - 2.0*c), 0.32);        // richer, a gentle S curve
        c += (1.0 - smoothstep(0.0, 0.42, l))*vec3(-0.012, 0.004, 0.026); c *= mix(vec3(1.0), vec3(1.035, 1.0, 0.955), smoothstep(0.45, 0.9, l));
        vec2 v = (vUv - 0.5)*vec2(min(uAsp, 2.39)/1.9, 1.0); c *= 1.0 - 0.62*smoothstep(0.16, 0.62, dot(v, v)*1.55);     // corners fall away
        c += (h12(floor(vUv/uPx*0.8) + floor(uT*24.0)*17.0) - 0.5)*0.030*(1.0 - 0.5*l);                                  // grain, changes 24 times a second
        if (abs(vUv.y - 0.5) > 0.5 - uBars) c = vec3(0.0);
      }
      gl_FragColor = vec4(c, 1.0); }`);
const run = (mat, rt) => { postQ.material = mat; renderer.setRenderTarget(rt); renderer.render(post, postCam); };
/* ---------- sparkle: dust that shows only where the sun really passes and colour has come, and small glints on metal and glass ---------- */
const spU = { ...sunU, uT: P$.uT, uFoc: P$.uFoc, uH: { value: 720 }, uFace: { value: new THREE.Vector3(9, 9, 1) } };
const sparkle = (() => { const q = rng(31), N = 760, G = [[2.30, 0.60, 0.63], [2.30, 0.60, -0.46], [-1.24, 0.43, 0.80], [1.42, 0.43, 0.80], [0.06, 0.845, 0.80], [-0.80, 0.845, 0.79], [2.33, 0.47, 0.30], [3.05, 3.36, 1.80], [3.05, 1.72, 1.72], [1.44, 1.27, -4.62], [2.98, 2.42, -4.66], [-2.32, 0.47, 0.30], [2.24, 0.66, 0.36], [-0.86, 0.79, 0.86], [0.52, 1.02, 0.72], [1.05, 1.02, -4.63], [4.95, 1.42, 1.80], [5.72, 0.60, -4.63], [0, 0, 0]], pos = [], kin = [];
  for (let i = 0; i < N; i++) { pos.push(...(i % 3 ? [-7 + 15 * q(), 0.08 + 3.3 * Math.pow(q(), 1.3), -1.5 + 9.5 * q()] : [-2.8 + 6.4 * q(), 0.10 + 2.0 * q(), 1.2 + 2.6 * q()])); kin.push(q(), q(), q(), 0); } G.forEach((g) => { pos.push(...g); kin.push(q(), q(), q(), 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(kin, 4));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { ...partUniforms({ value: 0 }), ...spU }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `attribute vec4 aK; uniform float uT, uFoc, uH; uniform vec3 uFace; uniform mat4 uSunM; uniform highp sampler2DShadow uSunD; varying float vA, vG, vS;
      void main(){ vec3 p = position; float w = 6.2832*aK.x;
        if (aK.w < 0.5) p += vec3(0.22*sin(uT*(0.25 + 0.3*aK.y) + w) + 0.05*uT, 0.10*sin(uT*(0.4 + 0.4*aK.z) + w*3.0), 0.16*sin(uT*0.33 + w*5.0));
        vec4 v = viewMatrix*vec4(p, 1.0); float z = -v.z; gl_Position = projectionMatrix*v; vG = aK.w;
        vec3 k = (uSunM*vec4(p, 1.0)).xyz*0.5 + 0.5; float on = (k.x < 0.0 || k.x > 1.0 || k.y < 0.0 || k.y > 1.0) ? 1.0 : texture(uSunD, vec3(k.xy, k.z - 0.001));
        float px = uH*projectionMatrix[1][1]*0.5/max(z, 0.1);
        if (vG < 0.5) { float blur = clamp(abs(z - uFoc)/z, 0.0, 1.0), s = px*(0.0045 + 0.005*aK.y), S = s + blur*uH*0.011; gl_PointSize = clamp(S, 1.6, uH*0.022); vS = blur;
          vA = on*(0.30 + 0.70*pow(0.5 + 0.5*sin(uT*(0.9 + 1.4*aK.z) + w), 3.0))*clamp(s*s/(S*S)*30.0, 0.24, 1.0)*smoothstep(0.8, 1.8, z)*smoothstep(15.0, 8.0, z); }
        if (vG < 0.5) vA *= smoothstep(uFace.z, uFace.z*1.7, length((gl_Position.xy/gl_Position.w - uFace.xy)*vec2(projectionMatrix[1][1]/projectionMatrix[0][0], 1.0)));   // no dust on a face
        else { gl_PointSize = clamp(px*0.34, uH*0.030, uH*0.085); vS = 0.0; vec3 e = normalize(cameraPosition - p); vA = 1.25*pow(0.5 + 0.5*sin(e.x*16.0 + e.y*11.0 + w + uT*0.8), 3.0); gl_Position.z -= 0.0035*gl_Position.w; }
        }`,
    fragmentShader: PART_GLSL + `varying float vA, vG, vS; void main(){ vec2 q = gl_PointCoord*2.0 - 1.0; float r = length(q), a;
        if (vG < 0.5) a = mix(exp(-r*r*5.0), smoothstep(1.0, 0.72, r)*(0.72 + 0.28*r), smoothstep(0.15, 0.5, vS))*step(r, 1.0);   // sharp speck, or a soft round disc when out of focus
        else a = (0.9*exp(-r*r*60.0) + 0.55*exp(-abs(q.x)*70.0)*pow(max(0.0, 1.0 - abs(q.y)), 3.0) + 0.55*exp(-abs(q.y)*70.0)*pow(max(0.0, 1.0 - abs(q.x)), 3.0) + 0.13*exp(-r*r*6.0));
        gl_FragColor = vec4(mix(vec3(1.0, 0.82, 0.50), vec3(1.0, 0.94, 0.80), vG)*a*vA*smoothstep(-1.0, 6.0, maskS(0.0)), 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = 95; m.layers.set(0); scene.add(m); return m; })();
/* ---------- the sun's shadow map: still things once, movers every frame ---------- */
let sunKey = '';
function drawSun(cine) {
  const key = cine ? 'cine' : 'plain', c = tmp4.set(0.6, 1.8, 0), r = 10.5, gl = renderer.getContext();
  SUN.set(...(cine ? [-0.80, 0.36, 0.34] : [-0.68, 0.61, 0.60])).normalize();
  if (key !== sunKey) { Object.assign(sunCam, { left: -r, right: r, top: r, bottom: -r, near: 0.1, far: r * 4 }); sunCam.position.copy(c).addScaledVector(SUN, r * 2); sunCam.lookAt(c); sunCam.updateProjectionMatrix(); sunCam.updateMatrixWorld(); sunU.uSunM.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse); sunU.uSunPx.value = 2 * r / SUNPX; }
  const skyOn = sky.visible; sky.visible = sparkle.visible = false; scene.overrideMaterial = sunMat;
  if (key !== sunKey) { sunCam.layers.set(1); MACHINES.street.byId.near.group.visible = false; renderer.setRenderTarget(sunStill); renderer.clear(); renderer.render(scene, sunCam); renderer.setRenderTarget(sunRT); MACHINES.street.byId.near.group.visible = true; sunKey = key; }
  renderer.setRenderTarget(sunRT);
  const fb = (t) => renderer.properties.get(t).__webglFramebuffer; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb(sunStill)); gl.blitFramebuffer(0, 0, SUNPX, SUNPX, 0, 0, SUNPX, SUNPX, gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb(sunRT));
  sunCam.layers.set(2); renderer.render(scene, sunCam); sunSkinMat.uniforms.uB.value = MACHINES.person.uB.value; scene.overrideMaterial = sunSkinMat; sunCam.layers.set(3); renderer.render(scene, sunCam); scene.overrideMaterial = null; sky.visible = skyOn;
}
/* ---------- do not send what cannot be seen: each piece of him is checked against the picture through the bone that carries it ---------- */
const frus = new THREE.Frustum(), frM = new THREE.Matrix4(), ballS = new THREE.Sphere(), CARRY = { trousers: 'hips', jacket: 'chest', tee: 'chest', head: 'head', hair: 'head', eyeL: 'eyeL', eyeR: 'eyeR', lidL: 'eyeL', lidR: 'eyeR', handL: 'handL', handR: 'handR', watch: 'handL', shoeL: 'footL', shoeR: 'footR' }, REACH = { trousers: 1.05, jacket: 0.85, tee: 0.3, head: 0.32, hair: 0.25, handL: 0.24, handR: 0.24, shoeL: 0.27, shoeR: 0.27 };
function cullMan(t) { const m = MACHINES.person, bl = blinkAt(t); frus.setFromProjectionMatrix(frM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); m.parts.forEach((p) => { ballS.center.copy(m.byId[CARRY[p.id]].kPos); m.root.localToWorld(ballS.center); ballS.radius = REACH[p.id] || 0.08; p.group.visible = frus.intersectsSphere(ballS) && !(p.id.startsWith('lid') && bl < 0.01); }); }
/* ---------- one frame ---------- */
const eyeV = new THREE.Vector3(), aimV = new THREE.Vector3(), focV = new THREE.Vector3();
/* ---------- the second view: only him. He walks past while the camera goes round, then the face, then he stops ---------- */
const MAN_CAM = track([[0, 1.45, 6.6, 1.05, 0.90, 19], [3.0, 0.75, 6.5, 1.05, 0.90, 19], [5.4, -0.75, 6.4, 1.05, 0.90, 19], [7.4, -2.5, 6.2, 1.15, 0.92, 19], [9.6, -4.4, 4.6, 1.35, 1.10, 19], [11.4, -5.35, 2.7, 1.66, 1.62, 15], [14, -5.95, 2.35, 1.68, 1.66, 13]]);   // angle, distance, height, aim, lens
function drawMan(t) {
  const m = MACHINES.person, others = ['street', 'car'].map((k) => MACHINES[k].root), k = clamp((t - 10.4) / 1.5), v = 0.72, uEnd = Math.round((v * 10.4 + v * 0.75 - 0.30) * 2) / 2 + 0.30, u0 = v * 10.4, u = t < 10.4 ? v * t : u0 + (uEnd - u0) * (3 * k * k - 2 * k * k * k) + v * 1.5 * (k * k * k - 2 * k * k + k), w = 1 - ss(uEnd - 0.30, uEnd, u);
  others.forEach((r) => { r.visible = false; }); sky.visible = sparkle.visible = false; bg.visible = true; MACHINES.slab.root.visible = true;
  pose(m, { phase: 0, dist: u * STRIDE, run: w, e: 0, time: t, look: [-0.30 * ss(11.2, 12.0, t), 0], eyes: [-0.18 * ss(10.9, 11.2, t) * (1 - 0.7 * ss(11.4, 12.2, t)), 0], smile: 0.1 + 0.8 * ss(12.1, 12.7, t), brow: 0.4 * ss(12.0, 12.6, t) });
  const z = u * STRIDE - 6; m.root.position.z = z; m.root.updateMatrixWorld(true); MACHINES.slab.root.rotation.y = Math.PI / 2; MACHINES.slab.root.updateMatrixWorld(true);
  const [a, d, h, ah, f] = MAN_CAM(t), narrow = Math.min(1.9, Math.max(1, 0.62 * page.h / page.w)); SUN.set(Math.sin(a - 0.85), 0.80, Math.cos(a - 0.85)).normalize();
  tmp4.set(0, 0.95, z); Object.assign(sunCam, { left: -1.9, right: 1.9, top: 1.9, bottom: -1.9, near: 0.1, far: 12 }); sunCam.position.copy(tmp4).addScaledVector(SUN, 6); sunCam.lookAt(tmp4); sunCam.updateProjectionMatrix(); sunCam.updateMatrixWorld(); sunU.uSunM.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse); sunU.uSunPx.value = 3.8 / SUNPX; sunKey = 'man';
  renderer.setRenderTarget(sunRT); renderer.clear(); sunSkinMat.uniforms.uB.value = m.uB.value; scene.overrideMaterial = sunSkinMat; sunCam.layers.set(3); renderer.render(scene, sunCam); scene.overrideMaterial = null;
  camera.fov = 2 * Math.atan(Math.tan(f * Math.PI / 360) * narrow) * 180 / Math.PI; camera.near = 0.1; camera.far = 60; camera.aspect = page.w / page.h; camera.updateProjectionMatrix(); camera.position.set(Math.sin(a) * d, h, z + Math.cos(a) * d); camera.lookAt(0, ah, z); camera.updateMatrixWorld();
  sunU.uSunV.value.copy(SUN).transformDirection(camera.matrixWorldInverse); shared.uMode.value = 1; shared.uAmt.value = 1.9 * ss(1.0, 3.6, t); shared.uC.value.set(0.5, 0.12); shared.uSolid.value = 1; shared.uHatch.value = 1; sunU.uCine.value = sunU.uHaze.value = sunU.uSpark.value = P$.uMist.value = 0;
  light.visible = deskMask.visible = true; lightU.uSplitVis.value = 0; lightU.uFlick.value = 0.5; cullMan(t); renderer.setRenderTarget(sceneRT); renderer.clear(); renderer.render(scene, camera); m.parts.forEach((p) => { p.group.visible = true; });
  P$.uAsp.value = page.w / page.h; P$.uBars.value = 0; P$.uT.value = t; run(pFinal, null); others.forEach((r) => { r.visible = true; }); sky.visible = true; bg.visible = false; MACHINES.slab.root.visible = false;
}
function drawAt(t) {
  if (st.man) return drawMan(t);
  const cine = st.cine, x = manX(t), M$ = MACHINES, walk = walking(t), glowOn = cine && st.spark;
  pose(M$.person, bearing(t));
  const pr = M$.person.root; pr.position.set(x, pr.position.y + 0.12, 2.05); pr.rotation.y = Math.PI / 2; pr.updateMatrixWorld(true);
  const w = page.w, h = page.h, asp = w / h; let fov;
  if (cine) { const s = SHOT(t); eyeV.set(s[0], s[1], s[2]); aimV.set(s[3], s[4], s[5]); fov = s[6];
    eyeV.x += 0.010 * Math.sin(t * 1.7) + 0.006 * Math.sin(t * 2.9 + 1); eyeV.y += 0.007 * Math.sin(t * 2.1 + 2);                    // a breath of hand-held, never a shake
  } else { eyeV.set(1.45, 2.62, 12.0); aimV.set(0.25, 1.78, 0); fov = 30; }
  const frameAsp = cine ? Math.min(asp, 2.39) : asp, want = 1.78; camera.fov = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * Math.min(1.75, Math.max(1, want / asp))) * 180 / Math.PI;
  camera.near = 0.2; camera.far = 160; camera.aspect = asp; camera.updateProjectionMatrix(); camera.position.copy(eyeV); camera.lookAt(aimV); camera.updateMatrixWorld();
  shared.uMode.value = 1; shared.uAmt.value = COLOUR(t); shared.uSolid.value = 1; shared.uHatch.value = 1; sunU.uCine.value = cine ? 1 : 0; sunU.uHaze.value = cine ? 1.25 : 1;
  tmp3.set(x + 0.1, lerp(0.2, 1.1, ss(3.2, 6.5, t)), 2.05).project(camera); shared.uC.value.set(tmp3.x * 0.5 + 0.5, tmp3.y * 0.5 + 0.5);
  drawSun(cine); sunU.uSunV.value.copy(SUN).transformDirection(camera.matrixWorldInverse);
  skyU.uPI.value.copy(camera.projectionMatrixInverse); skyU.uVI.value.copy(camera.matrixWorld); skyU.uShow.value = 1; skyU.uDrift.value = t * 0.0016;
  light.visible = deskMask.visible = !cine; lightU.uSplitVis.value = 0; lightU.uFlick.value = 0.5;
  if (cine) { P$.uFoc.value = focusAt(t); camera.fov *= 1 + 0.10 * (0.25 - 1 / Math.max(2.4, P$.uFoc.value)) * 0.5; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }      // a real lens breathes a little as its focus moves
  { tmp3.fromArray(headPt()).project(camera); spU.uFace.value.set(tmp3.x, tmp3.y, 0.19 / Math.tan(camera.fov * Math.PI / 360) / eyeV.distanceTo(focV.fromArray(headPt()))); }
  { const g = sparkle.geometry.attributes.position, h = handPt('L'); g.setXYZ(g.count - 1, h[0], h[1], h[2]); g.needsUpdate = true; }                                                     // the watch catches the sun wherever the hand is
  P$.uT.value = t; sparkle.visible = glowOn; spU.uH.value = sceneRT.height; P$.uMist.value = sunU.uSpark.value = glowOn ? 1 : 0;
  cullMan(t); renderer.setRenderTarget(sceneRT); renderer.clear(); renderer.render(scene, camera); MACHINES.person.parts.forEach((p) => { p.group.visible = true; });
  if (cine) {
    P$.uAp.value = BLUR(t); P$.uNear.value = camera.near; P$.uFarZ.value = camera.far; P$.uPI.value.copy(camera.projectionMatrixInverse); P$.uVI.value.copy(camera.matrixWorld); P$.uEye.value.copy(eyeV); 
    run(pHalf, halfRT); run(pBlur, blurRT); run(pShaft, shaftRT);
  }
  P$.uAsp.value = asp; P$.uBars.value = cine && asp > 1.5 ? Math.max(0, 0.5 - asp / 2.39 / 2) : 0; run(pFinal, null);
}
/* ---------- size, and sharpness that adjusts itself to the computer ---------- */
// [sharpness, smoothing samples]. 0 is the finest (for video files). Starts at 1 and moves by itself.
const LEVELS = [[1, 4], [1, 0], [0.85, 0], [0.72, 0], [0.6, 0], [0.5, 0]];
function setLevel(n) { st.level = clamp(n, 0, LEVELS.length - 1); st.scale = LEVELS[st.level][0]; sizeTargets(); }
function sizeTargets() { const sm = LEVELS[st.level][1]; if (sceneRT.samples !== sm) { sceneRT.samples = sm; sceneRT.dispose(); } P$.uSmooth.value = sm ? 0 : 1; P$.uTaps.value = sm ? 30 : 18; const w = Math.round(glCanvas.width * st.scale), h = Math.round(glCanvas.height * st.scale); sceneRT.setSize(w, h); halfRT.setSize(w >> 1, h >> 1); blurRT.setSize(w >> 1, h >> 1); shaftRT.setSize(w >> 2, h >> 2); shared.uRes.value.set(w, h); const d = w / page.w; shared.uDpr.value = d; P$.uPx.value.set(1 / w, 1 / h);
  const lw = Math.max(1.3, Math.min(page.w, page.h) / 480); lineMats.forEach((m) => m.resolution.set(page.w, page.h)); allParts.forEach((p) => { p.lineMat.linewidth = lw * (p.nib || 1); }); hullPx.value = lw * 0.95; }
function resize() {
  const w = page.w = window.innerWidth, h = page.h = window.innerHeight; renderer.setSize(w, h, false); const dpr = renderer.getPixelRatio();
  page.full = !st.cine; page.sx = page.st = page.sb = st.cine ? 0 : 14; page.portrait = false;
  shared.uRes.value.set(w * dpr, h * dpr); shared.uDpr.value = dpr; bakePaper(); sizeTargets();
}
const gov = { n: 0, sum: 0, fps: 0, calm: 0, best: 0 };
function govern(dt) {   // slower than the eye likes? draw a little softer. Room to spare? sharpen again, but never go back to a level that was already too slow.
  if (dt > 0.5) return; gov.n++; gov.sum += dt; if (gov.sum < 0.7 || gov.n < 3) return;
  gov.fps = gov.n / gov.sum; gov.n = gov.sum = 0; gov.calm++; $('speed').textContent = Math.round(gov.fps) + ' pictures/s, sharpness ' + Math.round(st.scale * 100) + '%';
  if (gov.fps < 42 && st.level < LEVELS.length - 1 && gov.calm > 1) { gov.best = Math.max(gov.best, st.level + 1); setLevel(st.level + (gov.fps < 24 ? 2 : 1)); gov.calm = 0; }
  else if (gov.fps > 56 && st.level > gov.best && gov.calm > 4) { setLevel(st.level - 1); gov.calm = 0; }
}
/* ---------- controls ---------- */
const mark = (id, v) => $(id).querySelectorAll('button').forEach((b) => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', String(b.dataset.v === v)); });
let dirty = true, last = performance.now(), warned = false;
const setPlaying = (v) => { st.playing = v; $('play').textContent = v ? 'Pause' : 'Play'; };
const showT = () => { const s = $('scrub'); s.value = Math.round(st.t / DUR * 1000); s.style.setProperty('--v', st.t / DUR * 100 + '%'); $('time').textContent = st.t.toFixed(1) + ' / ' + DUR.toFixed(1) + ' s'; };
function setLook(v) { st.cine = v === 'cine'; st.man = v === 'man'; DUR = st.man ? 14 : FILM; st.t = Math.min(st.t, DUR); $('spark').disabled = !st.cine; showT(); mark('look', v); resize(); dirty = true; }
$('look').addEventListener('click', (e) => { const v = e.target.dataset.v; if (v) { const other = (v === 'man') !== !!st.man; setLook(v); if (other) { st.t = 0; setPlaying(true); } } });
$('spark').addEventListener('click', () => { st.spark = !st.spark; $('spark').classList.toggle('on', st.spark); $('spark').setAttribute('aria-pressed', String(st.spark)); dirty = true; });
$('play').addEventListener('click', () => { if (!st.playing && st.t >= DUR) st.t = 0; setPlaying(!st.playing); });
$('again').addEventListener('click', () => { st.t = 0; setPlaying(true); });
$('scrub').addEventListener('input', (e) => { setPlaying(false); st.t = e.target.value / 1000 * DUR; dirty = true; });
const toggleBar = () => document.body.classList.toggle('clean'); $('hide').addEventListener('click', toggleBar);
glCanvas.addEventListener('click', () => { if (document.body.classList.contains('clean')) toggleBar(); });
window.addEventListener('keydown', (e) => { if (e.key === 'h' || e.key === 'H') toggleBar(); else if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('play').click(); } });
window.addEventListener('resize', () => { resize(); dirty = true; });
window.seek = (t) => { setPlaying(false); st.t = clamp(t, 0, DUR); showT(); drawAt(st.t); };      // for a recorder: draw exactly this moment
function frame(now) {
  requestAnimationFrame(frame); const dt = (now - last) / 1000; last = now;
  if (!st.playing && !dirty) return;                                                              // nothing changed: draw nothing
  if (st.playing) { st.t += Math.min(dt, 0.1); if (st.t >= DUR) { st.t = DUR; setPlaying(false); } govern(dt); }
  dirty = false; showT(); try { drawAt(st.t); } catch (e) { if (!warned) { warned = true; console.error(e); } }
}
const allParts = Object.values(MACHINES).flatMap((m) => m.parts), lineMats = allParts.map((p) => p.lineMat);
renderer.autoClear = false;
// things that never move are placed once; near things are painted before far things, so hidden surfaces are never coloured
[['person', 1], ['car', 3]].forEach(([k, o]) => MACHINES[k].parts.forEach((p) => p.surf.children.forEach((m) => { m.renderOrder = o; })));
MACHINES.street.parts.forEach((p) => p.surf.children.forEach((m) => { m.renderOrder = { things: 2, tree: 4, garden: 5, house: 6, road: 7, far: 8, near: 0 }[p.id]; }));
Object.values(MACHINES).forEach((m) => { m.root.visible = true; m.parts.forEach((p) => { p.lineMat.dashSize = 1e6; p.lineMat.opacity = 0.95; p.lineMat.color.convertLinearToSRGB(); p.surf.visible = true; p.group.traverse((q) => { q.matrixAutoUpdate = m.id === 'person'; }); }); });
pose(MACHINES.street, { phase: 0, run: 0, e: 0 }); pose(MACHINES.car, { phase: 0.6, run: 0, e: 0 }); MACHINES.car.root.position.z = -0.10;
['street', 'car'].forEach((k) => { MACHINES[k].root.traverse((q) => { q.updateMatrix(); }); MACHINES[k].root.updateMatrixWorld(true); });
bg.visible = false; MACHINES.slab.root.visible = false; pose(MACHINES.slab, { phase: 0, run: 0, e: 0 }); sunSkinMat.uniforms.uB.value = MACHINES.person.uB.value;
setPlaying(st.playing); setLook('cine'); showT();
requestAnimationFrame((n) => { last = n; frame(n); });
