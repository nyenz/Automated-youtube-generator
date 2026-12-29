/* ---------- finishing: focus blur, sun shafts, glow, colour grade ---------- */
const QV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', post = new THREE.Scene(), postCam = new THREE.Camera(), postQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); postQ.frustumCulled = false; post.add(postQ);
const mkT = (o) => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
const sceneRT = mkT({ depthBuffer: true, samples: 4 }); sceneRT.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
const halfRT = mkT({ generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), blurRT = mkT({ generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), shaftRT = mkT();
const P$ = { tScene: { value: sceneRT.texture }, tDepth: { value: sceneRT.depthTexture }, tHalf: { value: halfRT.texture }, tBlur: { value: blurRT.texture }, tShaft: { value: shaftRT.texture }, uPI: { value: new THREE.Matrix4() }, uVI: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uPx: { value: new THREE.Vector2() }, uFoc: { value: 3 }, uAp: { value: 1 }, uNear: { value: 0.1 }, uFarZ: { value: 200 }, uT: { value: 0 }, uBars: { value: 0 }, uAsp: { value: 1.7 }, uMist: { value: 1 }, uTaps: { value: 18 }, uSmooth: { value: 1 }, uFade: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uLift: { value: new THREE.Vector3(0, 0, 0) }, uCon: { value: 1 }, uSat: { value: 1 }, uVig: { value: 1 }, uAir: { value: 1 }, uDimK: { value: 0 }, uMain: { value: new THREE.Vector4(0, 1, 0, 1) }, uRimD: { value: new THREE.Vector3(0, 1, 1) }, uSh: { value: new THREE.Vector3() }, uHi: { value: new THREE.Vector3(1, 1, 1) }, ...sunU, uDpr: shared.uDpr };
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
      for (int i = 0; i < 12; i++){ vec3 p = uEye + d*(float(i) + j)*st; vec4 u = uSunM*vec4(p, 1.0); vec3 k = u.xyz/u.w*0.5 + 0.5; float on = (u.w <= 0.0 || k.x < 0.0 || k.x > 1.0 || k.y < 0.0 || k.y > 1.0) ? 1.0 : texture(uSunD, vec3(k.xy, k.z - 0.001)); if (uLampA.w > 0.5) { on *= 1.5*lampFall(p, uLampA.xyz, uAll*0.5); for (int n = 0; n < 4; n++) on += uLampB[n].w > 0.0 ? 1.1*uLampB[n].w*lampFall(p, uLampB[n].xyz, 0.0) : 0.0; } s += on*(0.30 + 0.9*exp(-max(p.y, 0.0)*0.55)); }
      gl_FragColor = vec4(vec3(clamp(s*st*0.034, 0.0, 1.0)), 1.0); }`);
const pFinal = pass(COC + `uniform sampler2D tScene, tBlur, tShaft; uniform vec2 uPx; uniform float uCine, uT, uBars, uAsp, uMist, uSmooth, uFade, uCon, uSat, uVig, uAir, uDimK; uniform vec3 uTint, uLift, uSh, uHi, uRimD; uniform vec4 uMain; uniform mat4 uPI, uVI;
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
        float side = mix(1.25, 0.55, vUv.x); c = 1.0 - (1.0 - c)*(1.0 - clamp(sh*side*0.36*uAir*mix(0.30, 1.0, uMist), 0.0, 0.7)*vec3(1.0, 0.79, 0.54));   // light hanging in the air, strongest towards the sun
        float l = dot(c, vec3(0.30, 0.59, 0.11)); c = mix(vec3(l), c, 1.06); c = mix(c, c*c*(3.0 - 2.0*c), 0.32);        // richer, a gentle S curve
        c += (1.0 - smoothstep(0.0, 0.42, l))*vec3(-0.012, 0.004, 0.026); c *= mix(vec3(1.0), vec3(1.035, 1.0, 0.955), smoothstep(0.45, 0.9, l));
        if (uDimK > 0.001) { /* THE LIGHT OF THE MAIN THING: a pool in the real room, not a ring on the picture. What is near the main thing keeps its light and is a little warmer, the rest becomes quieter and cooler */
          float dz = texture2D(tDepth, vUv).r; vec4 q = uPI*vec4(vUv*2.0 - 1.0, dz*2.0 - 1.0, 1.0); vec3 w = (uVI*vec4(q.xyz/q.w, 1.0)).xyz, d3 = w - uMain.xyz; d3.y *= 0.62; float r = length(d3)/uMain.w, k = smoothstep(0.62, 2.7, r), lm = lum(c); float dm = uDimK*k*(1.0 - 0.75*smoothstep(0.80, 0.97, lm)); c = c*(1.0 - dm); c = mix(c, vec3(lum(c))*vec3(0.80, 0.92, 1.18), dm*0.42); c *= mix(vec3(1.045, 1.015, 0.965), vec3(1.0), k); /* a soft light on the main thing: it is never lost in the dark */ c = mix(c, pow(max(c, vec3(0.0)), vec3(0.68)), (1.0 - k)*0.80*(1.0 - smoothstep(0.35, 0.75, lm)));
          /* a thin bright edge on the side of the light lifts people and things from what is behind them */
          float z0 = zAt(vUv), nearM = 1.0 - smoothstep(1.3, 3.2, r); if (nearM > 0.01) { vec2 dir = normalize(uRimD.xy)*uPx*(uPx.y > 0.0 ? 0.0052/uPx.y : 3.0); float e1 = zAt(vUv + dir*0.62) - z0, e2 = zAt(vUv + dir*1.15) - z0, eA = smoothstep(0.10, 0.34, e1/max(z0, 0.5)*3.0), eB = smoothstep(0.10, 0.34, e2/max(z0, 0.5)*3.0), in_ = 1.0 - smoothstep(0.05, 0.16, abs(zAt(vUv - dir*0.5) - z0)); float rim = (0.62*eA + 0.38*eB)*in_*nearM*uRimD.z; c += rim*vec3(1.0, 0.80, 0.52)*(0.16 + 0.26*lum(c))*smoothstep(0.0, 0.25, uDimK + 0.05); } }
        if (uCon != 1.0 || uSat != 1.0) { c = mix(vec3(lum(c)), c, uSat); c = uCon > 1.0 ? mix(c, clamp(c, 0.0, 1.0)*clamp(c, 0.0, 1.0)*(3.0 - 2.0*clamp(c, 0.0, 1.0))*0.94, (uCon - 1.0)*2.0) : (c - 0.42)*uCon + 0.42; }                 // the mood: contrast and colour
        c += uSh*(1.0 - smoothstep(0.0, 0.55, lum(c))); c *= mix(vec3(1.0), uHi, smoothstep(0.30, 0.85, lum(c)));
        vec2 v = (vUv - 0.5)*vec2(min(uAsp, 2.39)/1.9, 1.0); c *= 1.0 - min(0.92, 0.62*uVig)*smoothstep(0.16, 0.62, dot(v, v)*1.55);     // corners fall away
        c += (h12(floor(vUv/uPx*0.8) + floor(uT*24.0)*17.0) - 0.5)*0.030*(1.0 - 0.5*l);                                  // grain, changes 24 times a second
        c = c*mix(uTint, vec3(1.0), 0.75*smoothstep(0.80, 0.98, l)) + uLift*(1.0 - c);      // lamps stay bright at night
        c = mix(c, vec3(0.045, 0.035, 0.030), uFade);
        if (abs(vUv.y - 0.5) > 0.5 - uBars) c = vec3(0.0);
      }
      gl_FragColor = vec4(c, 1.0); }`);
const run = (mat, rt) => { postQ.material = mat; renderer.setRenderTarget(rt); renderer.render(post, postCam); };
/* ---------- sparkle: dust that shows only where the sun really passes and colour has come, and small glints on metal and glass ---------- */
const spU = { ...sunU, uT: P$.uT, uFoc: P$.uFoc, uH: { value: 720 }, uFace: { value: new THREE.Vector3(9, 9, 1) }, uGl: { value: 1 }, uBox: { value: new THREE.Vector4(0, 0, 0, 0) } };
const sparkle = (() => { const q = rng(31), N = 760, G = [[2.30, 0.60, 0.63], [2.30, 0.60, -0.46], [-1.24, 0.43, 0.80], [1.42, 0.43, 0.80], [0.06, 0.845, 0.80], [-0.80, 0.845, 0.79], [2.33, 0.47, 0.30], [3.05, 3.36, 1.80], [3.05, 1.72, 1.72], [1.44, 1.27, -4.62], [2.98, 2.42, -4.66], [-2.32, 0.47, 0.30], [2.24, 0.66, 0.36], [-0.86, 0.79, 0.86], [0.52, 1.02, 0.72], [1.05, 1.02, -4.63], [4.95, 1.42, 1.80], [5.72, 0.60, -4.63], [0, 0, 0]], pos = [], kin = [];
  for (let i = 0; i < N; i++) { pos.push(...(i % 3 ? [-7 + 15 * q(), 0.08 + 3.3 * Math.pow(q(), 1.3), -1.5 + 9.5 * q()] : [-2.8 + 6.4 * q(), 0.10 + 2.0 * q(), 1.2 + 2.6 * q()])); kin.push(q(), q(), q(), 0); } { const e = rng(77); for (let i = 0; i < 760; i++) { pos.push(-7 + 15 * e(), 0.08 + 3.3 * e(), -1.5 + 9.5 * e()); kin.push(2 + e(), e(), e(), 0); } } G.forEach((g) => { pos.push(...g); kin.push(q(), q(), q(), 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(kin, 4));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { ...partUniforms({ value: 0 }), ...spU }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `attribute vec4 aK; uniform float uT, uFoc, uH, uGl; uniform vec4 uBox; uniform vec3 uFace; uniform mat4 uSunM; uniform highp sampler2DShadow uSunD; uniform vec4 uLampA; uniform float uAll; varying float vA, vG, vS;
      void main(){ vec3 p = position; float w = 6.2832*aK.x;
        if (aK.w < 0.5) p += vec3(0.16*sin(uT*(0.10 + 0.10*aK.y) + w) + 0.018*uT, 0.10*sin(uT*(0.12 + 0.10*aK.z) + w*3.0) - 0.006*uT, 0.14*sin(uT*0.13 + w*5.0));
        /* the same dust in every shot: the specks fill a box round what the camera sees, and stand still in the world */ if (aK.w < 0.5 && uBox.w > 0.0) { p *= vec3(1.0, 2.0, 1.0)*uBox.w/6.0; p = uBox.xyz + (fract((p - uBox.xyz)/uBox.w + 0.5) - 0.5)*uBox.w; }
        vec4 v = viewMatrix*vec4(p, 1.0); float z = -v.z; gl_Position = projectionMatrix*v; vG = aK.w;
        vec4 u = uSunM*vec4(p, 1.0); vec3 k = u.xyz/u.w*0.5 + 0.5; float on = (u.w <= 0.0 || k.x < 0.0 || k.x > 1.0 || k.y < 0.0 || k.y > 1.0) ? 1.0 : texture(uSunD, vec3(k.xy, k.z - 0.001)); if (uLampA.w > 0.5) { vec3 d = p - uLampA.xyz; float r = length(d); on *= max(uAll, smoothstep(0.30, 0.66, -d.y/max(r, 0.001)))/(1.0 + pow(r/2.15, 3.0)); }
        if (aK.x > 1.5 && uBox.w <= 0.0) on = 0.0;
        float px = uH*projectionMatrix[1][1]*0.5/max(z, 0.1);
        if (vG < 0.5) { float blur = clamp(abs(z - uFoc)/z, 0.0, 1.0), s = px*(0.0016 + 0.0020*aK.y*aK.y), S = s + blur*uH*0.0065; gl_PointSize = clamp(S, 1.25, uH*0.012); vS = blur;
          /* dust, not fireflies: it never blinks. It is hardly there, drifts slowly, and one sees it only because the light touches it */ vA = on*(0.27 + 0.38*aK.z*aK.z)*(0.85 + 0.15*sin(uT*0.35 + w))*clamp(s*s/(S*S)*14.0, 0.22, 1.0)*smoothstep(0.8, 1.8, z)*smoothstep(15.0, 8.0, z);
          /* a glint: one speck in fifteen is flat like a flake. Once in 7 to 13 seconds it turns and catches the light for a third of a second. Then it is dust again */ if (fract(aK.x*57.31) < 0.067) { float per = 7.0 + 6.0*fract(aK.y*31.7), ph = abs(fract(uT/per + fract(aK.z*17.3)) - 0.5)*per, g = exp(-ph*ph*42.0)*on*(1.0 - 0.8*blur)*smoothstep(1.2, 2.2, z)*smoothstep(12.0, 7.0, z); vA += 0.85*g; gl_PointSize *= 1.0 + 0.9*g; } }
        if (vG < 0.5) vA *= smoothstep(uFace.z, uFace.z*1.7, length((gl_Position.xy/gl_Position.w - uFace.xy)*vec2(projectionMatrix[1][1]/projectionMatrix[0][0], 1.0)));   // no dust on a face
        else { gl_PointSize = clamp(px*0.34, uH*0.030, uH*0.085); vS = 0.0; vec3 e = normalize(cameraPosition - p); vA = 1.25*pow(0.5 + 0.5*sin(e.x*16.0 + e.y*11.0 + w + uT*0.8), 3.0)*uGl; gl_Position.z -= 0.0035*gl_Position.w; }
        }`,
    fragmentShader: PART_GLSL + `varying float vA, vG, vS; void main(){ vec2 q = gl_PointCoord*2.0 - 1.0; float r = length(q), a;
        if (vG < 0.5) a = mix(exp(-r*r*5.0), smoothstep(1.0, 0.72, r)*(0.72 + 0.28*r), smoothstep(0.15, 0.5, vS))*step(r, 1.0);   // sharp speck, or a soft round disc when out of focus
        else a = (0.9*exp(-r*r*60.0) + 0.55*exp(-abs(q.x)*70.0)*pow(max(0.0, 1.0 - abs(q.y)), 3.0) + 0.55*exp(-abs(q.y)*70.0)*pow(max(0.0, 1.0 - abs(q.x)), 3.0) + 0.13*exp(-r*r*6.0));
        gl_FragColor = vec4(mix(vec3(1.0, 0.82, 0.50), vec3(1.0, 0.94, 0.80), vG)*a*vA*smoothstep(-1.0, 6.0, maskS(0.0)), 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = 95; m.layers.set(0); scene.add(m); return m; })();
