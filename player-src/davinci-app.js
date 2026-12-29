const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);
const glCanvas = $('gl'), ov = $('ov'), octx = ov.getContext('2d');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true }); } catch (e) { $('err').style.display = 'grid'; throw e; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = THREE.MathUtils.lerp;
const TAU = Math.PI * 2;
/* ---------- GLSL ---------- */
const NOISE_GLSL = /* glsl */`
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*vnoise(p); p *= 2.03; a *= 0.5; } return v; }
`;
const QUAD_VS = `void main(){ gl_Position = vec4(position.xy, 0.9999, 1.0); }`;

// The leaf and the desk are painted once per resize into a texture; every other shader just reads it back.
const PAPER_GEN = NOISE_GLSL + /* glsl */`
uniform vec2 uRes; uniform float uDpr, uSeed, uFull; uniform vec4 uSheet; uniform sampler2D uMarks;
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
vec3 desk(vec2 p){
  float g = fbm(vec2(p.x*0.004, p.y*0.07) + 11.0);
  float w = fbm(vec2(p.x*0.0015, p.y*0.012) + 4.0);
  float rings = 0.5 + 0.5*sin(p.y*0.11 + w*26.0 + g*5.0);
  float pores = vnoise(vec2(p.x*0.05, p.y*1.3));
  vec3 c = mix(vec3(0.080, 0.049, 0.028), vec3(0.185, 0.115, 0.062), 0.55*g + 0.45*rings*g);
  return c * (0.88 + 0.16*pores);
}
void main(){
  vec2 P = gl_FragCoord.xy / uDpr;                    // css px from the bottom-left of the stage
  vec2 s0 = uSheet.xy / uDpr, sz = (uSheet.zw - uSheet.xy) / uDpr;
  vec2 p = P - s0, uv = p / sz;
  float md = min(sz.x, sz.y);
  vec2 pp = p / md + uSeed;                           // resolution-independent paper coordinates

  // deckled, slightly wandering edge of a hand-made sheet
  float wav = (fbm(P*0.010 + 3.7 + uSeed) - 0.5)*9.0 + (fbm(P*0.085 + uSeed) - 0.5)*3.2;
  float d = sdBox(p - 0.5*sz, 0.5*sz, 4.0) + wav*uFull;       // < 0 inside

  float n = fbm(pp*3.0), fine = fbm(pp*55.0);
  float fiber = vnoise(vec2(pp.x*380.0, pp.y*7.0));
  vec3 col = vec3(0.930, 0.872, 0.752) * (0.92 + 0.11*n) - 0.035*fine + 0.014*fiber;
  col += (dFdy(fine) - dFdx(fine)) * uDpr * 0.5;              // tooth, lit from the upper left
  // laid lines and chain lines left by the paper-maker's mould
  col *= 1.0 - 0.012*sin(p.y*2.4 + vnoise(p*0.015)*3.0);
  float ch = abs(fract(p.x/(sz.x/13.0) + 0.02*sin(p.y*0.011)) - 0.5);
  col *= 1.0 - 0.032*(1.0 - smoothstep(0.0, 0.018, ch));
  // age: broad stains with tide lines, foxing
  float st = fbm(pp*1.4 + 7.3);
  col = mix(col, col*vec3(0.86, 0.77, 0.62), smoothstep(0.56, 0.78, st)*0.55);
  col *= 1.0 - 0.06*(1.0 - smoothstep(0.0, 0.010, abs(st - 0.585)))*smoothstep(0.35, 0.6, fbm(pp*4.0 + 1.0));
  float fox = smoothstep(0.80, 0.86, fbm(pp*9.0 + 2.1));
  col = mix(col, col*vec3(0.80, 0.66, 0.50), fox*0.35);
  // an old water mark creeping in from one corner
  vec2 wc = (uv - vec2(0.90, 0.10)) * sz / md;
  float wd = length(wc) + 0.10*(fbm(pp*5.0 + 9.0) - 0.5);
  col *= mix(1.0, 0.962, 1.0 - smoothstep(0.235, 0.245, wd));
  col = mix(col, col*vec3(0.78, 0.68, 0.54), (1.0 - smoothstep(0.0, 0.007, abs(wd - 0.24)))*0.5);
  // spatter from the quill
  vec2 cell = floor(p/64.0), cf = fract(p/64.0);
  if (hash(cell + uSeed*17.0) > 0.945) {
    vec2 o = 0.2 + 0.6*vec2(hash(cell + 1.3), hash(cell + 2.7));
    float r = (0.6 + 1.9*hash(cell + 5.1)) / 64.0;
    col = mix(col, vec3(0.23, 0.15, 0.08), (1.0 - smoothstep(r*0.55, r, length(cf - o)))*0.7);
  }
  // two folds
  float cy = (uv.y - 0.475)*sz.y + 4.0*(vnoise(vec2(p.x*0.012, 1.0)) - 0.5);
  col *= 1.0 + 0.045*exp(-(cy - 1.3)*(cy - 1.3)/2.5) - 0.075*exp(-(cy + 1.0)*(cy + 1.0)/2.5) - 0.025*exp(-cy*cy/500.0);
  float cx = (uv.x - 0.335)*sz.x + 4.0*(vnoise(vec2(p.y*0.012, 5.0)) - 0.5);
  col *= 1.0 + 0.04*exp(-(cx + 1.3)*(cx + 1.3)/2.5) - 0.065*exp(-(cx - 1.0)*(cx - 1.0)/2.5) - 0.02*exp(-cx*cx/500.0);
  // writing showing through from the back of the leaf (red), faint marks on this side (green)
  vec4 mk = texture2D(uMarks, uv);
  col = mix(col, col*vec3(0.76, 0.66, 0.52), mk.r*0.62);
  col = mix(col, vec3(0.25, 0.16, 0.09), mk.g*0.8);
  // handled edges
  float ed = smoothstep(-56.0, 0.0, d);
  col = mix(col, col*vec3(0.72, 0.60, 0.44), ed*ed*0.85*uFull);
  col *= 1.0 - 0.24*smoothstep(-2.5, 0.0, d)*uFull;

  vec3 dk = desk(P);
  float sh = sdBox(p - 0.5*sz - vec2(7.0, -10.0), 0.5*sz, 4.0);
  dk *= 1.0 - 0.66*(1.0 - smoothstep(-8.0, 30.0, sh));
  dk *= 1.0 - 0.4*(1.0 - smoothstep(0.0, 5.0, d));
  gl_FragColor = vec4(mix(dk, col, 1.0 - smoothstep(-0.8, 0.8, d)), 1.0);
}`;

// Shared by every part: read the baked paper, ink↔timber mix across a bleeding split line, dither-dissolve for dimmed parts.
const SPLIT_GLSL = /* glsl */`
float splitCoord(){
  vec2 q = gl_FragCoord.xy / uDpr;
  return gl_FragCoord.x / uRes.x + (fbm(vec2(q.y*0.013, 2.5)) - 0.5)*0.030 + (vnoise(vec2(q.y*0.11, q.x*0.02)) - 0.5)*0.007;
}`;
const PART_GLSL = NOISE_GLSL + /* glsl */`
uniform vec2 uRes; uniform float uDpr; uniform sampler2D uPaper;
uniform float uHatch, uSolid, uSplitX, uDim, uGlow;
vec3 paper(vec2 fc){ return texture2D(uPaper, fc / uRes).rgb; }
` + SPLIT_GLSL + /* glsl */`
float solMaskAt(float xs){
  float grain = vnoise(gl_FragCoord.xy / uDpr * 0.7) - 0.5;      // ink creeps along the paper fibres
  return uSolid * smoothstep(-1.0, 1.0, (xs - uSplitX)/0.0045 + grain*1.7);
}
float wetEdge(float xs){ return uSolid * (1.0 - smoothstep(0.0, 0.009, abs(xs - uSplitX))); }
void dimDiscard(){ if (uDim > 0.004 && hash(floor(gl_FragCoord.xy) * 0.37 + 3.1) < uDim) discard; }
`;
const INK = 'vec3(0.23, 0.15, 0.08)';

const shared = {
  uRes: { value: new THREE.Vector2(1, 1) },
  uDpr: { value: 1 },
  uPaper: { value: null },
  uHatch: { value: 1 },
  uSolid: { value: 1 },
  uSplitX: { value: 0.5 },
};
const NOGLOW = { value: 0 };
const partUniforms = (dimU, glowU = NOGLOW) => ({ uRes: shared.uRes, uDpr: shared.uDpr, uPaper: shared.uPaper, uHatch: shared.uHatch, uSolid: shared.uSolid, uSplitX: shared.uSplitX, uDim: dimU, uGlow: glowU });

// Paper bake
const marksCanvas = document.createElement('canvas');
const marksTex = new THREE.CanvasTexture(marksCanvas);
marksTex.minFilter = marksTex.magFilter = THREE.LinearFilter; marksTex.generateMipmaps = false;
const paperGen = new THREE.ShaderMaterial({
  uniforms: { uRes: shared.uRes, uDpr: shared.uDpr, uSheet: { value: new THREE.Vector4() }, uMarks: { value: marksTex }, uSeed: { value: 0 }, uFull: { value: 1 } },
  vertexShader: QUAD_VS, fragmentShader: PAPER_GEN, depthTest: false, depthWrite: false,
});
const paperScene = new THREE.Scene();
paperScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), paperGen));
paperScene.children[0].frustumCulled = false;
let paperRT = null;

// Background: the baked leaf
const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: { uRes: shared.uRes, uPaper: shared.uPaper },
  vertexShader: QUAD_VS,
  fragmentShader: `uniform vec2 uRes; uniform sampler2D uPaper; void main(){ gl_FragColor = vec4(texture2D(uPaper, gl_FragCoord.xy / uRes).rgb, 1.0); }`,
  depthWrite: false, depthTest: false,
}));
bg.frustumCulled = false; bg.renderOrder = -10;
scene.add(bg);

// Candle-light: one multiply pass over everything, which also draws the split line so it matches the shader edge exactly
const lightU = { uSplitVis: { value: 0 }, uFlick: { value: 0 }, uSplitHot: { value: 0 } };
const light = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: { uRes: shared.uRes, uDpr: shared.uDpr, uSplitX: shared.uSplitX, uSheet: paperGen.uniforms.uSheet, ...lightU },
  vertexShader: `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: NOISE_GLSL + `uniform vec2 uRes; uniform float uDpr, uSplitX, uSplitVis, uFlick, uSplitHot; uniform vec4 uSheet;` + SPLIT_GLSL + /* glsl */`
    void main(){
      vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
      float dn = distance(vec2(uv.x*asp, uv.y), vec2(0.42*asp, 0.60)) / (0.5*length(vec2(asp, 1.0)));
      float fall = smoothstep(0.30, 1.30, dn);
      vec3 c = mix(vec3(1.0), vec3(0.62, 0.52, 0.42), fall) * (1.0 - 0.035*uFlick*(0.4 + fall));
      // the divider is ink on the sheet: it stops where the paper stops
      float vis = uSplitVis * smoothstep(uSheet.y - 2.0*uDpr, uSheet.y + 5.0*uDpr, gl_FragCoord.y) * (1.0 - smoothstep(uSheet.w - 5.0*uDpr, uSheet.w + 2.0*uDpr, gl_FragCoord.y));
      if (vis > 0.001 && abs(uv.x - uSplitX) < 0.04) {
        float e = abs(splitCoord() - uSplitX) * uRes.x / uDpr;
        // the line swells and its wet edge spreads while a hand is on it
        c *= mix(vec3(1.0), vec3(0.50, 0.25, 0.16), (1.0 - smoothstep(0.4 + 0.5*uSplitHot, 1.5 + 1.2*uSplitHot, e)) * 0.85 * vis);
        c *= 1.0 - (0.10 + 0.07*uSplitHot)*vis*(1.0 - smoothstep(0.0, 10.0 + 8.0*uSplitHot, e));
      }
      gl_FragColor = vec4(c, 1.0);
    }`,
  transparent: true, depthTest: false, depthWrite: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor,
}));
light.frustumCulled = false; light.renderOrder = 100;
scene.add(light);
// The drawing lives on the sheet: whatever the machine would put beyond the paper's edge is covered again by the desk
const deskMask = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: { uRes: shared.uRes, uDpr: shared.uDpr, uPaper: shared.uPaper, uSheet: paperGen.uniforms.uSheet },
  vertexShader: QUAD_VS,
  fragmentShader: /* glsl */`uniform vec2 uRes; uniform float uDpr; uniform vec4 uSheet; uniform sampler2D uPaper;
    void main(){
      vec2 f = gl_FragCoord.xy; float m = 5.0*uDpr;
      if (f.x > uSheet.x - m && f.x < uSheet.z + m && f.y > uSheet.y - m && f.y < uSheet.w + m) discard;
      gl_FragColor = vec4(texture2D(uPaper, f / uRes).rgb, 1.0);
    }`,
  transparent: true, depthTest: false, depthWrite: false,
}));
deskMask.frustumCulled = false; deskMask.renderOrder = 99;
scene.add(deskMask);

const VERT = /* glsl */`
  attribute vec3 aObj;
  varying vec3 vN; varying vec3 vObj; varying vec3 vView; varying vec2 vUv;
  void main(){
    vN = normalize(normalMatrix * normal);
    vObj = aObj; vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }`;

// Part surface: invisible paper (but occluding) → pen hatching → tinted wood / brass
function makeSurface(hex, metal, dimU, glowU) {
  return new THREE.ShaderMaterial({
    uniforms: { ...partUniforms(dimU, glowU), uColor: { value: new THREE.Color(hex) }, uMetal: { value: metal } },
    vertexShader: VERT,
    fragmentShader: PART_GLSL + /* glsl */`
      uniform float uMetal;
      uniform vec3 uColor;
      varying vec3 vN; varying vec3 vObj; varying vec3 vView;
      void main(){
        dimDiscard();
        float xs = splitCoord(), sol = solMaskAt(xs);
        vec3 N = normalize(vN);
        vec3 V = normalize(-vView);
        vec3 L = normalize(vec3(-0.45, 0.75, 0.55));
        float diff = clamp(dot(N, L), 0.0, 1.0);
        float lam = 0.46 + 0.54*diff;
        vec3 pap = paper(gl_FragCoord.xy);
        vec3 ink = ${INK};

        vec2 fc = gl_FragCoord.xy / uDpr;
        float wob = vnoise(fc*0.04)*2.0;
        float s1 = abs(fract((fc.x + fc.y + wob)/5.5) - 0.5);
        float s2 = abs(fract((fc.x - fc.y + wob)/5.5) - 0.5);
        float l1 = 1.0 - smoothstep(0.10, 0.22, s1);
        float l2 = 1.0 - smoothstep(0.10, 0.22, s2);
        float h = l1*(1.0 - smoothstep(0.50, 0.66, lam)) + l2*(1.0 - smoothstep(0.30, 0.44, lam));
        h = clamp(h*(0.7 + 0.3*vnoise(fc*0.11)), 0.0, 1.0);
        vec3 sketch = mix(pap, ink, h*0.62*uHatch);

        float r = length(vObj.xy);
        float g = fbm(vec2(r*18.0 + vObj.z*0.6, vObj.z*1.4 + r*3.0));
        vec3 base = uColor * mix(0.78 + 0.36*g, 1.0, uMetal);
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), mix(14.0, 34.0, uMetal)) * mix(0.10, 1.0, uMetal);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 2.6);
        vec3 lit = base*lam*(1.0 - 0.26*fres) + spec*vec3(1.0, 0.9, 0.7)*0.75;   // darkened contour so round stock reads as round
        vec3 solid = lit * mix(vec3(1.0), clamp(pap/vec3(0.925, 0.868, 0.752), 0.72, 1.08), 0.4);
        solid = mix(solid, ink, h*0.16);
        vec3 col = mix(sketch, solid, sol);
        // under the pointer: a wash of red chalk on the drawing, a warm lift on the timber
        col = mix(col, mix(col*vec3(1.0, 0.84, 0.76), col*1.10 + vec3(0.05, 0.03, 0.0), sol), uGlow);
        col = mix(col, ink*1.15, 0.34*wetEdge(xs));
        gl_FragColor = vec4(col, 1.0);
      }`,
    polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2,
    toneMapped: false,
  });
}
// Wing cloth: a faint wash in ink mode, translucent raw linen with weave, back-light and a warm rim in timber mode.
// `solid` is the starched cloth of the screw: it winds round behind itself, so it hides what lies behind it like any other part.
function makeSail(dimU, glowU, solid) {
  return new THREE.ShaderMaterial({
    uniforms: partUniforms(dimU, glowU),
    vertexShader: VERT,
    fragmentShader: PART_GLSL + /* glsl */`
      varying vec3 vN; varying vec3 vObj; varying vec3 vView; varying vec2 vUv;
      void main(){
        ${solid ? 'dimDiscard();' : ''}
        float xs = splitCoord(), sol = solMaskAt(xs);
        vec3 N = normalize(vN);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(-vView);
        vec3 L = normalize(vec3(-0.45, 0.75, 0.55));
        float ndl = dot(N, L);
        float lam = 0.58 + 0.42*clamp(ndl, 0.0, 1.0);
        float trans = clamp(-ndl, 0.0, 1.0);
        vec3 pap = paper(gl_FragCoord.xy);
        vec3 ink = ${INK};
        vec2 fc = gl_FragCoord.xy / uDpr;
        float s1 = abs(fract((fc.x + fc.y*0.55 + vnoise(fc*0.04)*2.0)/7.5) - 0.5);
        float l1 = 1.0 - smoothstep(0.05, 0.15, s1);
        vec3 sk = mix(pap*vec3(0.955, 0.925, 0.87), ink, l1*0.20*uHatch);

        float weave = 0.5*vnoise(vec2(vObj.x*90.0, vObj.z*14.0)) + 0.5*vnoise(vec2(vObj.x*14.0, vObj.z*90.0));
        float cloth = fbm(vObj.xz*5.0 + 3.0);
        float ten = pow(abs(fract(vUv.x) - 0.5)*2.0, 3.0);
        vec3 linen = vec3(0.96, 0.88, 0.71)*(0.78 + 0.26*cloth)*(0.90 + 0.14*weave)*(1.0 - 0.20*ten)*(1.0 - 0.10*vUv.y);
        float rim = pow(1.0 - abs(dot(N, V)), 2.2);
        vec3 warm = vec3(1.0, 0.74, 0.45);
        vec3 so = linen*lam${solid ? '*vec3(0.93, 0.88, 0.78)' : ''} + warm*(0.30*rim + 0.26*trans);
        so *= mix(vec3(1.0), clamp(pap/vec3(0.925, 0.868, 0.752), 0.72, 1.08), 0.4);
        float a = mix(0.55, 0.93 + 0.07*rim, sol) * ${solid ? '1.0' : '(1.0 - 0.9*uDim)'};
        vec3 col = mix(sk, so, sol) * mix(vec3(1.0), vec3(1.0, 0.88, 0.80), uGlow);
        col = mix(col, ink*1.15, 0.30*wetEdge(xs));
        gl_FragColor = vec4(col, a);
      }`,
    transparent: true, depthWrite: !!solid, side: THREE.DoubleSide, toneMapped: false,
    ...(solid ? { polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 } : {}),
  });
}
const MATDEF = {
  wood: ['#cf9f66', 0], dark: ['#9e6a3f', 0], pale: ['#dcb47c', 0], walnut: ['#7d5231', 0], rope: ['#c2a878', 0],
  brass: ['#c49a4c', 1], iron: ['#6f665a', 0.5], linen: 'sail', cloth: 'starched',
};
function partMats(dimU, glowU) {
  const cache = {}, o = {};
  Object.keys(MATDEF).forEach((k) => Object.defineProperty(o, k, {
    get() { const d = MATDEF[k]; return cache[k] || (cache[k] = typeof d === 'string' ? makeSail(dimU, glowU, d === 'starched') : makeSurface(d[0], d[1], dimU, glowU)); },
  }));
  return o;
}
let M = null; // material set of the part currently being built

// Ink: fat lines whose "dash" length is hijacked into a draw-on reveal. The stock shader is patched so a stroke
// swells and thins along its length, has a soft nib edge, and breaks up where the paper tooth resists the pen.
function makeInk() {
  const m = new LineMaterial({
    color: 0x3b2614, linewidth: 1.9, dashed: true, dashScale: 1, dashSize: 0, gapSize: 1e5,
    transparent: true, opacity: 0.95, worldUnits: false,
  });
  m.uniforms.uInkDpr = shared.uDpr;
  m.vertexShader = m.vertexShader.replace('offset *= linewidth;',
    'offset *= linewidth * (0.70 + 0.60 * (0.5 + 0.5 * sin(dot(instanceStart + instanceEnd, vec3(3.1, 2.3, 2.9)))));');
  m.fragmentShader = m.fragmentShader
    .replace('void main() {', /* glsl */`
      uniform float uInkDpr;
      float inkHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float inkNoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(inkHash(i), inkHash(i+vec2(1.0,0.0)), u.x), mix(inkHash(i+vec2(0.0,1.0)), inkHash(i+vec2(1.0,1.0)), u.x), u.y); }
      void main() {`)
    .replace('gl_FragColor = vec4( diffuseColor.rgb, alpha );', /* glsl */`
      vec2 ifc = gl_FragCoord.xy / uInkDpr;
      float tooth = inkNoise(ifc * 0.9), press = inkNoise(ifc * 0.05 + 7.0);
      float nib = 1.0 - smoothstep(0.5, 1.0, abs(vUv.x));
      float ia = alpha * nib * (0.60 + 0.40*press + 0.36*tooth*(1.0 - 0.6*press));
      gl_FragColor = vec4( diffuseColor.rgb * (1.30 - 0.50*press), clamp(ia, 0.0, 1.0) );`);
  return m;
}

// Soft shadow on the ground: the machine's silhouette from straight above, blurred; hatched on the ink side
const shadowRT = new THREE.WebGLRenderTarget(256, 256, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const shadowCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 120);
shadowCam.up.set(0, 0, -1); shadowCam.layers.set(1);
const shadowMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
const groundU = { uShadow: { value: shadowRT.texture }, uStrength: { value: 1 }, uBlur: { value: 0.04 } };
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  uniforms: { ...partUniforms({ value: 0 }), ...groundU },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: PART_GLSL + /* glsl */`
    uniform sampler2D uShadow; uniform float uStrength, uBlur; varying vec2 vUv;
    void main(){
      float s = 0.0;
      for (int i = 0; i < 20; i++){
        float a = float(i)*2.399963, r = sqrt((float(i) + 0.5)/20.0)*uBlur;
        s += texture2D(uShadow, vUv + vec2(cos(a), sin(a))*r).r;
      }
      s /= 20.0;
      s *= smoothstep(0.0, 0.1, vUv.x)*smoothstep(0.0, 0.1, 1.0 - vUv.x)*smoothstep(0.0, 0.1, vUv.y)*smoothstep(0.0, 0.1, 1.0 - vUv.y);
      float sol = solMaskAt(splitCoord());
      vec2 fc = gl_FragCoord.xy / uDpr;
      float h1 = 1.0 - smoothstep(0.07, 0.20, abs(fract((fc.x*0.5 + fc.y + vnoise(fc*0.04)*2.0)/6.0) - 0.5));
      float aInk = h1 * smoothstep(0.10, 0.6, s) * 0.34 * uHatch;
      float aWash = smoothstep(0.0, 0.9, s) * 0.40;
      gl_FragColor = vec4(${INK}, mix(aInk, aWash, sol) * uStrength);
    }`,
  transparent: true, depthWrite: false, toneMapped: false,
}));
ground.renderOrder = -5; ground.frustumCulled = false;
scene.add(ground);
/* ---------- Geometry helpers (authored in world coordinates, stored relative to each part's pivot) ---------- */
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
function ringGeo(R, r, thick, segs = 56) {
  const s = new THREE.Shape(); s.absarc(0, 0, R, 0, Math.PI * 2, false);
  const h = new THREE.Path(); h.absarc(0, 0, r, 0, Math.PI * 2, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: segs });
  g.translate(0, 0, -thick / 2);
  return g; // axis z
}
function orientAxis(g, axis, fromAxis) {
  if (fromAxis === 'y') { if (axis === 'z') g.rotateX(Math.PI / 2); if (axis === 'x') g.rotateZ(Math.PI / 2); }
  if (fromAxis === 'z') { if (axis === 'y') g.rotateX(Math.PI / 2); if (axis === 'x') g.rotateY(Math.PI / 2); }
  return g;
}

function builder(pivot) {
  const P = V3(pivot);
  const meshes = [], polylines = [];
  const loc = (a) => V3(a).sub(P);
  const api = {
    mesh(geo, mat, at, lookAt) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(loc(at));
      if (lookAt) m.lookAt(loc(lookAt));
      meshes.push(m); return m;
    },
    beam(a, b, w, h, mat) {
      const len = V3(a).distanceTo(V3(b));
      const mid = V3(a).add(V3(b)).multiplyScalar(0.5);
      return api.mesh(new THREE.BoxGeometry(w, h, len), mat, mid.toArray(), b);
    },
    cyl(a, b, r, seg, mat) { return api.taper(a, b, r, r, seg, mat); },
    taper(a, b, r0, r1, seg, mat) { // r0 at a, r1 at b
      const len = V3(a).distanceTo(V3(b));
      const mid = V3(a).add(V3(b)).multiplyScalar(0.5);
      const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1); g.rotateX(Math.PI / 2);
      return api.mesh(g, mat, mid.toArray(), b);
    },
    box(c, size, mat) { return api.mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), mat, c); },
    disk(c, axis, r, h, seg, mat) { return api.mesh(orientAxis(new THREE.CylinderGeometry(r, r, h, seg, 1), axis, 'y'), mat, c); },
    ring(c, axis, R, r, t, mat, segs) { return api.mesh(orientAxis(ringGeo(R, r, t, segs), axis, 'z'), mat, c); },
    tube(points, radius, mat, segs = 28) {
      const curve = new THREE.CatmullRomCurve3(points.map(loc));
      const m = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius, 5, false), mat);
      meshes.push(m); return m;
    },
    // Stretched cloth between consecutive ribs ([base, tip] pairs): scalloped trailing edge, slight billow
    sail(ribs, mat, sag = 0.13, billow = 0.05) {
      const NU = 6, NV = 5, pos = [], uv = [], idx = [];
      const R = ribs.map((r) => [loc(r[0]), loc(r[1])]);
      for (let k = 0; k < R.length - 1; k++) {
        const [b0, t0] = R[k], [b1, t1] = R[k + 1], o = pos.length / 3;
        for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
          const u = i / NU, v = j / NV, bell = 4 * u * (1 - u);
          const p = b0.clone().lerp(b1, u).lerp(t0.clone().lerp(t1, u), v * (1 - sag * bell * v));
          p.y -= billow * bell * (0.3 + 0.7 * v);
          pos.push(p.x, p.y, p.z); uv.push(k + u, v);
        }
        for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
          const a = o + j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
          idx.push(a, c, b, b, c, d);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.renderOrder = 1; m.userData.keep = true; // stays its own mesh: translucent, drawn late
      meshes.push(m); return m;
    },
    // Rope lashing round any direction: a hemp band, three ink turns and a cross-over
    lash(c, dir, R, len = 0.07) {
      const d = V3(dir).normalize(), C = V3(c);
      api.cyl(C.clone().addScaledVector(d, -len / 2).toArray(), C.clone().addScaledVector(d, len / 2).toArray(), R, 16, M.rope);
      const u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) < 0.9 ? AY : AX).normalize(), v = new THREE.Vector3().crossVectors(d, u);
      const turn = (t0, t1, turns, ph) => {
        const pts = [];
        for (let i = 0; i <= 12; i++) {
          const k = i / 12, ang = ph + k * turns * TAU, t = lerp(t0, t1, k) * len / 2;
          pts.push(C.clone().addScaledVector(d, t).addScaledVector(u, Math.cos(ang) * (R + 0.004)).addScaledVector(v, Math.sin(ang) * (R + 0.004)).toArray());
        }
        api.line(pts);
      };
      turn(0, 0, 1, 0);
      [0.4, 0.4 + Math.PI].forEach((ph) => { turn(-0.85, 0.85, 0.5, ph); turn(0.85, -0.85, 0.5, ph); });
    },
    // Rivet studs round both faces of a collar
    rivets(c, axis, R, n, off, mat, r = 0.015) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + 0.3, u = Math.cos(a) * R, v = Math.sin(a) * R;
        [off, -off].forEach((o) => api.disk(axis === 'x' ? [c[0] + o, c[1] + u, c[2] + v] : axis === 'y' ? [c[0] + u, c[1] + o, c[2] + v] : [c[0] + u, c[1] + v, c[2] + o], axis, r, 0.02, 6, mat));
      }
    },
    line(points) { polylines.push(points.map(loc)); },
    circle(c, axis, r, n = 40) {
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r;
        if (axis === 'y') pts.push([c[0] + u, c[1], c[2] + v]);
        else if (axis === 'z') pts.push([c[0] + u, c[1] + v, c[2]]);
        else pts.push([c[0], c[1] + u, c[2] + v]);
      }
      api.line(pts);
    },
    meshes, polylines,
  };
  return api;
}

/* ====================================================================================
   MACHINE I — The Great Ornithopter
   x = forward, y = up, z = span. Wings: three hinged segments per side, driven with phase lag.
   ==================================================================================== */
const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
const HX = 0.15, HY = 1.6, HZ = 0.3, L1 = 1.0, L2 = 1.1;      // wing root hinge and segment lengths
const keelY = (x) => 0.7 + 0.45 * Math.pow(Math.abs(x) / 1.38, 2.4);
const hullW = (x) => Math.max(0.03, 0.44 * Math.pow(Math.max(0, 1 - (x / 1.4) ** 2), 0.7));
const gunY = (x) => 1.2 + 0.05 * (x / 1.38) ** 2;
const fingerDir = (s, deg) => { const b = (deg * Math.PI) / 180; return [-Math.cos(b), 0, s * Math.sin(b)]; };
const along = (o, d, t, dy = 0) => [o[0] + d[0] * t, o[1] + d[1] * t + dy, o[2] + d[2] * t];
const FINGERS = [[0, 1.15], [34, 1.12], [58, 1.1], [82, 1.05]]; // [angle from straight-back, length]

function orniDefs() {
  const D = [];
  D.push({ id: 'hull', sys: 'hull', pivot: [0, 0.95, 0], explode: [0, -1.0, 0], tilt: 0,
    anchor: [1.25, 0.2, 0],
    build(B) {
      const xs = [-1.38, -1.1, -0.6, 0, 0.6, 1.1, 1.38];
      B.tube(xs.map((x) => [x, keelY(x), 0]), 0.055, M.walnut, 36);
      [1, -1].forEach((s) => {
        B.tube(xs.map((x) => [x, gunY(x), s * hullW(x)]), 0.04, M.walnut, 36);
        B.tube(xs.map((x) => [x, keelY(x) + 0.16 + 0.1 * (x / 1.38) ** 2, s * hullW(x) * 0.82]), 0.022, M.walnut, 36);
        B.box([0.6, 1.05, s * 0.35], [0.1, 0.13, 0.05], M.dark);
      });
      [-1.0, -0.5, 0, 0.5, 1.0].forEach((x) => {
        const w = hullW(x), k = keelY(x);
        B.tube([[x, 1.2, -w], [x, k + 0.16, -w * 0.82], [x, k, 0], [x, k + 0.16, w * 0.82], [x, 1.2, w]], 0.034, M.walnut, 20);
        B.lash([x, k, 0], [1, 0, 0], 0.066, 0.08);                       // every rib is tied to the keel…
        [1, -1].forEach((s) => B.lash([x, gunY(x), s * w], [1, 0, 0], 0.054, 0.08));   // …and to both gunwales
      });
      [1.37, -1.37].forEach((x) => {                                        // stem and stern posts, bound where the strakes meet
        B.cyl([x, 1.06, 0], [x, 1.38, 0], 0.036, 8, M.walnut);
        B.lash([x, 1.2, 0], [0, 1, 0], 0.05, 0.09);
        B.disk([x, 1.39, 0], 'y', 0.044, 0.025, 16, M.brass);
      });
    } });
  D.push({ id: 'bed', sys: 'hull', pivot: [-0.3, 0.85, 0], explode: [0, -0.45, 0], tilt: 0,
    build(B) {
      B.box([-0.3, 0.85, 0], [1.2, 0.035, 0.3], M.pale);
      B.box([-0.75, 0.82, 0], [0.06, 0.05, 0.5], M.dark);
      B.box([0.15, 0.82, 0], [0.06, 0.05, 0.56], M.dark);
      [-0.75, 0.15].forEach((x) => [0.09, -0.09].forEach((z) => B.disk([x, 0.872, z], 'y', 0.016, 0.014, 6, M.iron)));
      B.box([0.24, 0.9, 0], [0.12, 0.07, 0.26], M.rope);                  // chest pad
    } });
  D.push({ id: 'mast', sys: 'mast', pivot: [HX, 1.65, 0], explode: [0, 0, 0], tilt: 0,
    build(B) {
      [1, -1].forEach((s) => {
        B.beam([HX, 1.2, s * 0.42], [HX, 2.12, s * 0.07], 0.07, 0.07, M.wood);
        B.beam([HX, 2.04, s * 0.06], [0.8, 1.22, s * 0.3], 0.045, 0.045, M.wood);
        B.beam([HX, 2.04, s * 0.06], [-0.5, 1.22, s * 0.38], 0.045, 0.045, M.wood);
        B.lash([HX, 1.27, s * 0.393], [0, 0.92, -s * 0.35], 0.056, 0.1);           // post to gunwale
        B.lash([0.76, 1.262, s * 0.288], [0.65, -0.82, s * 0.24], 0.036, 0.07);    // braces to gunwale
        B.lash([-0.46, 1.27, s * 0.361], [-0.65, -0.82, s * 0.32], 0.036, 0.07);
        B.cyl([HX - 0.075, HY, s * 0.268], [HX + 0.075, HY, s * 0.268], 0.017, 6, M.dark);   // treenail through post and crossbeam
        B.cyl([HX - 0.1, 2.1, s * 0.06], [HX + 0.1, 2.1, s * 0.06], 0.015, 6, M.dark);
      });
      B.beam([HX, HY, -0.38], [HX, HY, 0.38], 0.09, 0.09, M.dark);
      B.box([HX, 2.1, 0], [0.16, 0.14, 0.2], M.dark);
      B.box([HX, 2.02, 0], [0.175, 0.02, 0.215], M.iron);                 // iron strap under the pivot block
    } });
  D.push({ id: 'crank', sys: 'drive', pivot: [0.6, 1.05, 0], explode: [0.95, 0.15, 0],
    anchor: [0, 0, 0.32],
    build(B) {
      const c = [0.6, 1.05, 0];
      B.cyl([0.6, 1.05, -0.32], [0.6, 1.05, 0.32], 0.03, 8, M.iron);
      B.ring(c, 'z', 0.2, 0.15, 0.06, M.pale, 28);
      B.disk(c, 'z', 0.06, 0.1, 10, M.dark);
      B.rivets(c, 'z', 0.175, 8, 0.032, M.iron, 0.012);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.6;
        B.beam([0.6 + Math.cos(a) * 0.05, 1.05 + Math.sin(a) * 0.05, 0], [0.6 + Math.cos(a) * 0.16, 1.05 + Math.sin(a) * 0.16, 0], 0.04, 0.035, M.wood);
      }
      B.cyl([0.77, 1.05, 0.02], [0.77, 1.05, 0.11], 0.022, 8, M.brass);
      [1, -1].forEach((s) => {
        B.beam([0.6, 1.05, s * 0.27], [0.6, 1.05 + s * 0.16, s * 0.27], 0.045, 0.03, M.dark);
        B.cyl([0.6, 1.05 + s * 0.16, s * 0.27], [0.6, 1.05 + s * 0.16, s * 0.12], 0.024, 8, M.wood);
        B.disk([0.6, 1.05 + s * 0.16, s * 0.255], 'z', 0.03, 0.02, 16, M.brass);    // ferrules
        B.disk([0.6, 1.05 + s * 0.16, s * 0.125], 'z', 0.03, 0.02, 16, M.brass);
        B.disk([0.6, 1.05, s * 0.3], 'z', 0.045, 0.03, 16, M.brass);
      });
    } });
  D.push({ id: 'conrod', sys: 'drive', link: true, r: 0.02, mat: 'dark', pivot: [0.77, 1.05, 0.07], explode: [0.6, 0.55, 0] });
  D.push({ id: 'rocker', sys: 'rocker', pivot: [HX, 2.1, 0], explode: [0, 0.8, 0], tilt: 0,
    anchor: [-0.75, 0, 0],
    build(B) {
      B.beam([-0.6, 2.1, 0], [0.9, 2.1, 0], 0.07, 0.1, M.wood);
      B.disk([HX, 2.1, 0], 'z', 0.09, 0.26, 16, M.brass);
      B.rivets([HX, 2.1, 0], 'z', 0.062, 6, 0.132, M.iron);
      B.disk([0.6, 2.1, 0], 'z', 0.045, 0.14, 10, M.brass);
      B.disk([0.9, 2.1, 0], 'z', 0.05, 0.12, 10, M.iron);
      B.beam([-0.6, 2.1, -0.17], [-0.6, 2.1, 0.17], 0.05, 0.05, M.dark);
      [-0.47, -0.2, 0.42, 0.76].forEach((x) => B.box([x, 2.1, 0], [0.03, 0.112, 0.082], M.iron));   // iron straps
      B.lash([-0.6, 2.1, 0.1], [0, 0, 1], 0.04, 0.05); B.lash([-0.6, 2.1, -0.1], [0, 0, 1], 0.04, 0.05);
    } });
  [1, -1].forEach((s) => {
    const n = s > 0 ? 'R' : 'L';
    const H = [HX, HY, s * HZ], E = [HX, HY, s * (HZ + L1)], W = [HX, HY, s * (HZ + L1 + L2)];
    // a tapering rib batten, lashed to the spar it crosses
    const rib = (B, z, len, r0 = 0.032, sparR = 0.06) => {
      B.taper([HX + 0.1, HY, z], [HX - len, HY - 0.07, z], r0, 0.012, 5, M.wood);
      if (sparR) B.lash([HX, HY, z], [0, 0, 1], sparR, 0.075);
      B.lash([HX - 0.17, HY - 0.011, z], [1, 0.06, 0], r0 + 0.006, 0.05);
    };
    const sy = HY - 0.03;
    D.push({ id: 'stay' + n, sys: 'rocker', link: true, r: 0.017, mat: 'iron', pivot: [0.9, 2.1, 0], explode: [0.45, 0.55, s * 0.2] });
    D.push({ id: 'treadle' + n, sys: 'treadle', pivot: [-1.0, 0.92, s * 0.2], explode: [-0.95, -0.5, s * 0.3],
      ...(s > 0 ? { anchor: [0.38, 0.05, 0] } : {}),
      build(B) {
        B.box([-0.8, 0.92, s * 0.2], [0.42, 0.035, 0.13], M.wood);
        B.cyl([-1.0, 0.92, s * 0.11], [-1.0, 0.92, s * 0.29], 0.025, 8, M.iron);
        B.ring([-0.63, 1.01, s * 0.2], 'x', 0.085, 0.064, 0.02, M.iron, 20);
        B.box([-0.96, 0.92, s * 0.2], [0.07, 0.045, 0.14], M.iron);          // hinge strap
        B.box([-0.63, 0.925, s * 0.2], [0.05, 0.045, 0.14], M.iron);
        [-0.9, -0.78, -0.7].forEach((x) => B.box([x, 0.942, s * 0.2], [0.018, 0.012, 0.12], M.dark));   // tread cleats
      } });
    D.push({ id: 'cord' + n, sys: 'treadle', link: true, r: 0.011, mat: 'rope', pivot: [-0.6, 0.95, s * 0.2], explode: [-0.8, 0.1, s * 0.3] });
    // Inner arm — humerus
    D.push({ id: 'arm' + n, sys: 'spar', seg: n + '1', pivot: H, explode: [0, 0.3, s * 0.35], tilt: 0,
      ...(s > 0 ? { anchor: [0, 0.05, 0.5] } : {}),
      build(B) {
        B.cyl(H, E, 0.048, 8, M.dark);
        B.taper([HX - 0.3, HY, s * (HZ + 0.12)], E, 0.03, 0.02, 6, M.wood);
        B.disk(H, 'x', 0.075, 0.12, 16, M.brass);
        B.rivets(H, 'x', 0.05, 6, 0.064, M.iron);
        B.disk([HX, HY, s * (HZ + L1 - 0.1)], 'z', 0.058, 0.035, 16, M.brass);  // collar where the spar enters the elbow
        B.disk([HX, HY + 0.03, s * 0.9], 'x', 0.04, 0.1, 8, M.iron);
        rib(B, s * (HZ + 0.12), 1.05); rib(B, s * (HZ + 0.55), 1.15);
      } });
    // Mid wing — radius & ulna
    D.push({ id: 'fore' + n, sys: 'fore', seg: n + '2', pivot: E, explode: [0, 0.45, s * 0.8], tilt: 0,
      ...(s > 0 ? { anchor: [0, 0.05, 0.55] } : {}),
      build(B) {
        B.cyl(E, W, 0.032, 8, M.dark);
        B.cyl([HX - 0.09, HY, E[2]], [HX - 0.09, HY, W[2]], 0.025, 6, M.wood);
        B.disk(E, 'x', 0.065, 0.2, 16, M.brass);
        B.rivets(E, 'x', 0.044, 6, 0.104, M.iron);
        [0.3, 0.8].forEach((t) => {                                             // spacers tying radius to ulna
          const z = s * (HZ + L1 + t);
          B.box([HX - 0.045, HY, z], [0.15, 0.04, 0.04], M.dark);
          B.lash([HX, HY, z], [0, 0, 1], 0.042, 0.06); B.lash([HX - 0.09, HY, z], [0, 0, 1], 0.035, 0.06);
        });
        rib(B, E[2], 1.25, 0.034, 0); rib(B, s * (HZ + L1 + 0.55), 1.25, 0.032, 0.044);
      } });
    // Wingtip — carpals and fingers
    D.push({ id: 'hand' + n, sys: 'fingers', seg: n + '3', pivot: W, explode: [0, 0.6, s * 1.3], tilt: 0,
      ...(s > 0 ? { anchor: [-0.25, 0.05, 0.8] } : {}),
      build(B) {
        B.disk(W, 'x', 0.06, 0.2, 16, M.brass);
        B.rivets(W, 'x', 0.04, 6, 0.104, M.iron);
        FINGERS.forEach(([deg, len], i) => {
          const d = fingerDir(s, deg), r0 = i === 3 ? 0.036 : 0.03;
          B.taper(i === 0 ? [HX + 0.1, HY, W[2]] : W, along(W, d, len, -0.06), r0, 0.011, 5, i === 3 ? M.dark : M.wood);
          B.lash(along(W, d, 0.17, -0.01), [d[0], -0.05, d[2]], r0 + 0.004, 0.06);
          B.lash(along(W, d, len - 0.05, -0.057), [d[0], -0.05, d[2]], 0.017, 0.035);       // cloth tied off at the tip
        });
      } });
    // Linen panels, one per wing segment so they fold with the joints
    const sails = [
      [[[HX, sy, s * (HZ + 0.12)], 1.05], [[HX, sy, s * (HZ + 0.55)], 1.15], [[HX, sy, E[2]], 1.25]],
      [[[HX, sy, E[2]], 1.25], [[HX, sy, s * (HZ + L1 + 0.55)], 1.25], [[HX, sy, W[2]], 1.15]],
    ].map((rs) => rs.map(([b, len]) => [b, [HX - len, sy - 0.07, b[2]]]));
    const Ws = [W[0], sy, W[2]];
    sails.push(FINGERS.map(([deg, len]) => { const d = fingerDir(s, deg); return [along(Ws, d, 0.05), along(Ws, d, len, -0.06)]; }));
    const pv = [H, E, W], ex = [[-0.15, 1.25, s * 0.35], [-0.15, 1.4, s * 0.8], [-0.15, 1.55, s * 1.3]];
    sails.forEach((rs, i) => D.push({ id: 'sail' + n + (i + 1), sys: 'membrane', seg: n + (i + 1), pivot: pv[i], explode: ex[i], tilt: 0,
      ...(s < 0 && i === 1 ? { anchor: [-0.75, 0, -0.5] } : {}),
      build(B) { B.sail(rs, M.linen); } }));
  });
  const TP = [-1.34, 1.12, 0], TF = [-1.5, 1.2, 0];
  D.push({ id: 'tail', sys: 'tail', pivot: TP, explode: [-1.2, 0.3, 0], tilt: 0,
    anchor: [-0.9, 0.2, 0],
    build(B) {
      B.cyl(TP, TF, 0.04, 8, M.dark);
      B.lash([-1.42, 1.16, 0], [-0.16, 0.08, 0], 0.048, 0.07);
      B.disk(TF, 'z', 0.05, 0.12, 16, M.brass);
      B.rivets(TF, 'z', 0.033, 5, 0.062, M.iron, 0.011);
      const rs = [-46, -23, 0, 23, 46].map((deg) => {
        const b = (deg * Math.PI) / 180, d = [-Math.cos(b), 0.16, Math.sin(b)];
        B.taper(TF, along(TF, d, 1.0), 0.028, 0.01, 5, M.wood);
        B.lash(along(TF, d, 0.2), d, 0.03, 0.05);
        return [along(TF, d, 0.06, -0.025), along(TF, d, 1.0, -0.025)];
      });
      B.sail(rs, M.linen, 0.16, 0.03);
    } });
  return D;
}
const TAIL_TIPS = [-46, 46].map((deg) => { const b = (deg * Math.PI) / 180; return [-1.5 - Math.cos(b), 1.36, Math.sin(b)]; });

const qAx = (axis, a) => new THREE.Quaternion().setFromAxisAngle(axis, a);
const tA = new THREE.Vector3(), tB = new THREE.Vector3(), tQ = new THREE.Quaternion();
function partPt(p, rest, out) { return out.set(rest[0], rest[1], rest[2]).sub(p.base).applyQuaternion(p.kQuat).add(p.kPos); }
function setLink(p, A, B) {
  p.kPos.copy(A);
  tB.copy(B).sub(A); p.kLen = tB.length();
  p.kQuat.setFromUnitVectors(AZ, tB.normalize());
}
// Wave kinematics, as a pure function of the crank angle: shoulder sin(φ), elbow sin(φ−0.45), wrist sin(φ−0.9), plus cos(φ) feathering
const mkWing = () => ({ Q1: new THREE.Quaternion(), Q2: new THREE.Quaternion(), Q3: new THREE.Quaternion(), E: new THREE.Vector3(), W: new THREE.Vector3() });
const wingA = mkWing(), wingB = mkWing();
function wingPose(s, ph, o) {
  const a1 = 0.07 + 0.38 * Math.sin(ph), r2 = 0.26 * Math.sin(ph - 0.45) - 0.03, r3 = 0.32 * Math.sin(ph - 0.9) - 0.04;
  o.Q1.setFromAxisAngle(AX, -s * a1).multiply(tQ.setFromAxisAngle(AZ, 0.12 * Math.cos(ph)));
  o.Q2.copy(o.Q1).multiply(tQ.setFromAxisAngle(AX, -s * r2));
  o.Q3.copy(o.Q2).multiply(tQ.setFromAxisAngle(AX, -s * r3)).multiply(tQ.setFromAxisAngle(AZ, 0.14 * Math.cos(ph - 0.9)));
  o.E.set(0, 0, s * L1).applyQuaternion(o.Q1); o.E.x += HX; o.E.y += HY; o.E.z += s * HZ;
  o.W.set(0, 0, s * L2).applyQuaternion(o.Q2).add(o.E);
  return o;
}
const TIP_D = fingerDir(1, 82);
function wingTip(s, ph, out) { // where the leading finger ends, in machine space
  wingPose(s, ph, wingB);
  return out.set(TIP_D[0] * 1.05, -0.06, s * TIP_D[2] * 1.05).applyQuaternion(wingB.Q3).add(wingB.W);
}
function orniKin(mc, S) {
  const ph = S.phase, P = mc.byId;
  P.crank.kQuat.setFromAxisAngle(AZ, -ph);                       // pulley pin goes round…
  P.rocker.kQuat.setFromAxisAngle(AZ, 0.3 * Math.sin(ph));       // …rocker turns it into an up-and-down stroke
  P.treadleR.kQuat.setFromAxisAngle(AZ, -0.5 * Math.sin(ph)); P.treadleL.kQuat.copy(P.treadleR.kQuat);
  P.tail.kQuat.setFromAxisAngle(AZ, 0.13 * Math.sin(ph - 1.2));
  [1, -1].forEach((s) => {
    const n = s > 0 ? 'R' : 'L', w = wingPose(s, ph, wingA), H = P['arm' + n].base;
    [[w.Q1, H], [w.Q2, w.E], [w.Q3, w.W]].forEach(([q, o], i) => {
      [P[['arm', 'fore', 'hand'][i] + n], P['sail' + n + (i + 1)]].forEach((p) => { p.kQuat.copy(q); p.kPos.copy(o); });
    });
    setLink(P['stay' + n], partPt(P.rocker, [0.9, 2.1, 0], tA), partPt(P['arm' + n], [HX, HY + 0.03, s * 0.9], new THREE.Vector3()));
    setLink(P['cord' + n], partPt(P['treadle' + n], [-0.6, 0.94, s * 0.2], tA), partPt(P.rocker, [-0.6, 2.1, s * 0.15], new THREE.Vector3()));
  });
  setLink(P.conrod, partPt(P.crank, [0.77, 1.05, 0.07], tA), partPt(P.rocker, [0.6, 2.1, 0.07], new THREE.Vector3()));
  // The hull heaves against the wing beat
  mc.root.position.y = 0.06 * Math.sin(ph - 2.0) * S.run;
  mc.root.rotation.z = 0.02 * Math.sin(ph - 1.5) * S.run;
}
/* ====================================================================================
   MACHINE II — The Self-Propelled Cart
   ==================================================================================== */
function wheel(B, c, R, thick, spokes, cleats, mat) {
  B.ring(c, 'z', R, R - 0.1, thick, mat);
  B.disk(c, 'z', 0.13, thick * 2.3, 10, M.dark);
  B.disk(c, 'z', 0.075, thick * 2.3 + 0.03, 16, M.iron);
  B.rivets(c, 'z', 0.1, 6, thick * 1.15 + 0.008, M.iron);
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2 + 0.2;
    B.beam([c[0] + Math.cos(a) * 0.12, c[1] + Math.sin(a) * 0.12, c[2]],
           [c[0] + Math.cos(a) * (R - 0.09), c[1] + Math.sin(a) * (R - 0.09), c[2]], 0.055, 0.055, mat);
  }
  for (let i = 0; i < cleats; i++) {
    const a = (i / cleats) * Math.PI * 2;
    B.beam([c[0] + Math.cos(a) * (R - 0.02), c[1] + Math.sin(a) * (R - 0.02), c[2]],
           [c[0] + Math.cos(a) * (R + 0.055), c[1] + Math.sin(a) * (R + 0.055), c[2]], thick * 0.8, thick * 0.8, M.dark);
  }
}
function pinion(B, c) {
  B.disk([c[0], c[1], c[2] - 0.09], 'z', 0.29, 0.04, 28, M.pale);
  B.disk([c[0], c[1], c[2] + 0.09], 'z', 0.29, 0.04, 28, M.pale);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const x = c[0] + Math.cos(a) * 0.23, y = c[1] + Math.sin(a) * 0.23;
    B.cyl([x, y, c[2] - 0.09], [x, y, c[2] + 0.09], 0.022, 6, M.dark);
  }
}
function crown(B, c) {
  B.ring(c, 'y', 0.6, 0.5, 0.09, M.pale);
  B.disk(c, 'y', 0.11, 0.14, 12, M.dark);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    B.beam([c[0] + Math.cos(a) * 0.1, c[1], c[2] + Math.sin(a) * 0.1], [c[0] + Math.cos(a) * 0.51, c[1], c[2] + Math.sin(a) * 0.51], 0.06, 0.05, M.wood);
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const x = c[0] + Math.cos(a) * 0.55, z = c[2] + Math.sin(a) * 0.55;
    B.cyl([x, c[1] - 0.04, z], [x, c[1] - 0.29, z], 0.026, 6, M.dark);
  }
}
function drum(B, c) {
  B.disk(c, 'y', 0.34, 0.4, 40, M.brass);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    B.line([[c[0] + Math.cos(a) * 0.342, c[1] - 0.2, c[2] + Math.sin(a) * 0.342], [c[0] + Math.cos(a) * 0.342, c[1] + 0.2, c[2] + Math.sin(a) * 0.342]]);
  }
  B.circle([c[0], c[1] + 0.11, c[2]], 'y', 0.346, 44);
  B.circle([c[0], c[1] - 0.11, c[2]], 'y', 0.346, 44);
  const sp = [];
  for (let i = 0; i <= 160; i++) {
    const k = i / 160, a = k * Math.PI * 2 * 4.2, r = 0.05 + 0.25 * k;
    sp.push([c[0] + Math.cos(a) * r, c[1] + 0.203, c[2] + Math.sin(a) * r]);
  }
  B.line(sp);
}
function bow(B, side) {
  const y = 1.32, zA = side * 1.1, zM = side * 1.52;
  const pts = [[1.08, y, zA], [0.8, y, side * 1.38], [0.5, y, zM], [0.2, y, side * 1.38], [-0.08, y, zA]];
  B.tube(pts, 0.045, M.dark);
  B.box([1.08, y - 0.08, zA], [0.16, 0.16, 0.16], M.wood);
  B.box([-0.08, y - 0.08, zA], [0.16, 0.16, 0.16], M.wood);
  B.line([[1.06, y, side * 1.12], [0.5, y, side * 1.2], [-0.06, y, side * 1.12]]);
}
const FY = 1.1; // frame beam centre height
const cartDefs = () => [
  { id: 'frame', sys: 'frame', pivot: [0, FY, 0], explode: [0, -0.15, 0], tilt: 0,
    anchor: [1.0, 0, -1.15],
    build(B) {
      const t = 0.16, x0 = -1.6, x1 = 1.0, z = 1.15;
      B.beam([x0, FY, -z], [x1, FY, -z], t, t, M.wood);
      B.beam([x0, FY, z], [x1, FY, z], t, t, M.wood);
      B.beam([x0, FY, -z - 0.08], [x0, FY, z + 0.08], t, t, M.wood);
      B.beam([x1, FY, -z - 0.08], [x1, FY, z + 0.08], t, t, M.wood);
      B.beam([x1, FY, -z], [1.6, FY, -0.22], t, t, M.wood);
      B.beam([x1, FY, z], [1.6, FY, 0.22], t, t, M.wood);
      B.box([1.6, FY, 0], [0.34, 0.2, 0.56], M.dark);
      B.beam([-0.45, FY, -z], [-0.45, FY, z], t * 0.9, t * 0.9, M.wood);
      B.beam([0.5, FY, -z], [0.5, FY, z], t * 0.9, t * 0.9, M.wood);
      B.box([-1.2, 0.93, -z], [0.24, 0.28, 0.17], M.dark);
      B.box([-1.2, 0.93, z], [0.24, 0.28, 0.17], M.dark);
      // treenails at every joint, iron straps on the corners
      [[x0, -z], [x0, z], [x1, -z], [x1, z], [-0.45, -z], [-0.45, z], [0.5, -z], [0.5, z]].forEach(([x, zz]) => {
        B.disk([x - 0.04, FY + 0.085, zz], 'y', 0.02, 0.02, 6, M.dark); B.disk([x + 0.04, FY + 0.085, zz], 'y', 0.02, 0.02, 6, M.dark);
      });
      [[x0, -z], [x0, z], [x1, -z], [x1, z]].forEach(([x, zz]) => B.box([x, FY, zz], [0.2, 0.172, 0.03], M.iron));
      B.lash([1.3, FY, -0.685], [0.6, 0, 0.93], 0.118, 0.1); B.lash([1.3, FY, 0.685], [0.6, 0, -0.93], 0.118, 0.1);
    } },
  { id: 'wheelL', sys: 'wheels', pivot: [-1.2, 0.8, -1.38], explode: [0, -0.25, -1.55], spin: 'wheel',
    anchor: [0, 0.8, 0],
    build(B) { wheel(B, [-1.2, 0.8, -1.38], 0.8, 0.12, 8, 18, M.wood); } },
  { id: 'wheelR', sys: 'wheels', pivot: [-1.2, 0.8, 1.38], explode: [0, -0.25, 1.55], spin: 'wheel',
    build(B) { wheel(B, [-1.2, 0.8, 1.38], 0.8, 0.12, 8, 18, M.wood); } },
  { id: 'axle', sys: 'wheels', pivot: [-1.2, 0.8, 0], explode: [0, -1.15, 0], spin: 'wheel',
    anchor: [0, 0, -0.9],
    build(B) { B.cyl([-1.2, 0.8, -1.56], [-1.2, 0.8, 1.56], 0.06, 8, M.dark); } },
  { id: 'front', sys: 'steer', pivot: [1.6, 0.42, 0], explode: [1.35, -0.2, 0], spin: 'front', steer: true,
    build(B) { wheel(B, [1.6, 0.42, 0], 0.42, 0.09, 6, 12, M.wood); } },
  { id: 'fork', sys: 'steer', pivot: [1.6, 1.3, 0], explode: [0.95, 0.6, 0], steer: true,
    anchor: [0, 0.6, 0],
    build(B) {
      B.cyl([1.6, 0.98, 0], [1.6, 1.95, 0], 0.06, 8, M.dark);
      B.beam([1.6, 0.98, -0.2], [1.6, 0.98, 0.2], 0.1, 0.08, M.wood);
      B.beam([1.6, 0.98, -0.17], [1.6, 0.42, -0.17], 0.06, 0.06, M.wood);
      B.beam([1.6, 0.98, 0.17], [1.6, 0.42, 0.17], 0.06, 0.06, M.wood);
      B.cyl([1.6, 0.42, -0.22], [1.6, 0.42, 0.22], 0.03, 8, M.iron);
    } },
  { id: 'pinionL', sys: 'gears', pivot: [-1.2, 0.8, -0.62], explode: [0, -0.55, -0.2], spin: 'wheel',
    build(B) { pinion(B, [-1.2, 0.8, -0.62]); } },
  { id: 'pinionR', sys: 'gears', pivot: [-1.2, 0.8, 0.62], explode: [0, -0.55, 0.2], spin: 'wheel',
    anchor: [0, -0.28, 0],
    build(B) { pinion(B, [-1.2, 0.8, 0.62]); } },
  { id: 'gearL', sys: 'gears', pivot: [-0.45, 1.36, -0.62], explode: [0, 0.95, -0.28], spin: 'gear',
    anchor: [-0.6, 0, 0],
    build(B) { crown(B, [-0.45, 1.36, -0.62]); } },
  { id: 'gearR', sys: 'gears', pivot: [-0.45, 1.36, 0.62], explode: [0, 0.95, 0.28], spin: 'gear',
    build(B) { crown(B, [-0.45, 1.36, 0.62]); } },
  { id: 'drumL', sys: 'springs', pivot: [-0.45, 1.78, -0.62], explode: [0, 1.95, -0.5], spin: 'gear',
    build(B) { drum(B, [-0.45, 1.78, -0.62]); } },
  { id: 'drumR', sys: 'springs', pivot: [-0.45, 1.78, 0.62], explode: [0, 1.95, 0.5], spin: 'gear',
    anchor: [0, 0.2, 0.34],
    build(B) { drum(B, [-0.45, 1.78, 0.62]); } },
  { id: 'shaftL', sys: 'gears', pivot: [-0.45, 1.8, -0.62], explode: [0, 2.85, -0.1], spin: 'gear',
    build(B) { B.cyl([-0.45, 1.18, -0.62], [-0.45, 2.42, -0.62], 0.05, 8, M.dark); } },
  { id: 'shaftR', sys: 'gears', pivot: [-0.45, 1.8, 0.62], explode: [0, 2.85, 0.1], spin: 'gear',
    build(B) { B.cyl([-0.45, 1.18, 0.62], [-0.45, 2.42, 0.62], 0.05, 8, M.dark); } },
  { id: 'gantry', sys: 'gantry', pivot: [-0.45, 1.85, 0], explode: [0, 3.45, 0],
    build(B) {
      const t = 0.14;
      B.beam([-0.45, 2.48, -1.23], [-0.45, 2.48, 1.23], t, t, M.wood);
      B.beam([-0.45, 1.18, -1.15], [-0.45, 2.55, -1.15], t, t, M.wood);
      B.beam([-0.45, 1.18, 1.15], [-0.45, 2.55, 1.15], t, t, M.wood);
      B.beam([-0.95, 1.18, -1.15], [-0.45, 1.95, -1.15], 0.08, 0.08, M.wood);
      B.beam([-0.95, 1.18, 1.15], [-0.45, 1.95, 1.15], 0.08, 0.08, M.wood);
      B.beam([0.05, 1.18, -1.15], [-0.45, 1.95, -1.15], 0.08, 0.08, M.wood);
      B.beam([0.05, 1.18, 1.15], [-0.45, 1.95, 1.15], 0.08, 0.08, M.wood);
    } },
  { id: 'bowL', sys: 'bows', pivot: [0.5, 1.32, -1.3], explode: [0.25, 0.45, -1.45],
    anchor: [0, 0, -0.2],
    build(B) { bow(B, -1); } },
  { id: 'bowR', sys: 'bows', pivot: [0.5, 1.32, 1.3], explode: [0.25, 0.45, 1.45],
    build(B) { bow(B, 1); } },
  { id: 'post', sys: 'regulator', pivot: [0.5, 1.8, 0], explode: [0.45, 1.05, 0],
    build(B) {
      B.beam([0.5, 1.18, 0], [0.5, 2.55, 0], 0.12, 0.12, M.wood);
      B.box([0.5, 1.26, 0], [0.3, 0.12, 0.3], M.dark);
    } },
  { id: 'balance', sys: 'regulator', pivot: [0.5, 2.62, 0], explode: [0.5, 2.55, 0], swing: true,
    anchor: [0, 0, 0.95],
    build(B) {
      B.beam([0.5, 2.62, -0.95], [0.5, 2.62, 0.95], 0.08, 0.08, M.wood);
      B.disk([0.5, 2.62, -0.95], 'y', 0.14, 0.22, 10, M.brass);
      B.disk([0.5, 2.62, 0.95], 'y', 0.14, 0.22, 10, M.brass);
      B.disk([0.5, 2.62, 0], 'y', 0.09, 0.16, 10, M.iron);
    } },
  { id: 'cam', sys: 'steer', pivot: [1.6, 2.0, 0], explode: [1.05, 1.75, 0], spin: 'cam',
    anchor: [0.3, 0, 0],
    build(B) {
      B.disk([1.6, 2.0, 0], 'y', 0.33, 0.06, 36, M.pale);
      [0.2, 1.1, 1.5, 2.6, 3.9, 4.4].forEach((a) => {
        B.beam([1.6 + Math.cos(a) * 0.25, 2.03, Math.sin(a) * 0.25], [1.6 + Math.cos(a) * 0.25, 2.15, Math.sin(a) * 0.25], 0.05, 0.05, M.dark);
      });
      B.circle([1.6, 2.031, 0], 'y', 0.18, 36);
    } },
];
const CART_K = 1 / 3.2; // drive phase → the cart's original "seconds of running"
const eul = new THREE.Euler(0, 0, 0, 'YXZ');
// An escapement lets the train go one tooth at a time: each half-swing of the balance, everything lurches forward and settles.
function escapement(phase, amount) {
  const u = phase / Math.PI + 0.5, n = Math.floor(u), f = u - n;
  const step = 1 - Math.exp(-7.5 * f) * Math.cos(11 * f);          // quick release, a little overshoot, then rest
  return lerp(phase, (n + step - 0.5) * Math.PI, amount);
}
function cartKin(mc, S) {
  const ph = escapement(S.phase, S.tick === undefined ? 1 : S.tick) * CART_K, rr = S.run;
  mc.parts.forEach((p) => {
    eul.set(0, 0, 0);
    if (p.spin === 'wheel') eul.z = -ph * 2.3;
    if (p.spin === 'front') eul.z = -ph * 4.4;
    if (p.spin === 'gear') eul.y = ph * 1.05 * (p.id.endsWith('L') ? -1 : 1);   // the two crown gears mesh at the centre line, so they counter-rotate
    if (p.spin === 'cam') eul.y = ph * 0.35;
    if (p.steer) eul.y += 0.16 * Math.sin(ph * 0.35 * 3) * rr;
    if (p.swing) eul.y = 0.55 * Math.sin(S.phase) * rr;                          // the balance itself swings freely between ticks
    p.kQuat.setFromEuler(eul);
  });
}
/* ====================================================================================
   MACHINE III — The Aerial Screw
   The shaft stands on the y axis. The cloth is a helicoid wound on a cone: every point of its rim lies on a straight line
   from the mast-head, so a stay cord run down that line touches the wire at each turn.
   ==================================================================================== */
const SC_Y0 = 1.55, SC_Y1 = 3.1, SC_TOP = 3.55, SC_R = 1.75, SC_TH = 2 * TAU, SC_CANES = 24;   // two turns, a cane every 30°
const SC_STEP = SC_TH / SC_CANES, SC_PITCH = (SC_Y1 - SC_Y0) / 2;
const scY = (th) => SC_Y0 + (SC_Y1 - SC_Y0) * th / SC_TH;
const scR = (th) => SC_R * (SC_TOP - scY(th)) / (SC_TOP - SC_Y0);
const scP = (th, r, dy = 0) => [Math.cos(th) * r, scY(th) + dy, Math.sin(th) * r];
// Cloth between canes j0…j1: one panel per pair of canes, hanging a little slack between them
function helicoid(B, pivot, j0, j1) {
  const NU = 5, NV = 6, pos = [], uv = [], idx = [];
  for (let j = j0; j < j1; j++) {
    const o = pos.length / 3;
    for (let b = 0; b <= NV; b++) for (let a = 0; a <= NU; a++) {
      const u = a / NU, v = b / NV, th = (j + u) * SC_STEP, R = scR(th), r = lerp(0.05, R, v);
      const slack = 0.045 * 4 * u * (1 - u) * Math.sin(Math.PI * v) * (R / SC_R);
      pos.push(Math.cos(th) * r - pivot[0], scY(th) - slack - pivot[1], Math.sin(th) * r - pivot[2]); uv.push(j + u, v);
    }
    for (let b = 0; b < NV; b++) for (let a = 0; a < NU; a++) {
      const p = o + b * (NU + 1) + a, q = p + 1, c = p + NU + 1, d = c + 1;
      idx.push(p, q, c, q, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, M.cloth); m.renderOrder = 1; m.userData.keep = true;
  B.meshes.push(m);
}
function screwDefs() {
  const D = [], dirOf = (a) => [Math.cos(a), 0, Math.sin(a)];
  D.push({ id: 'deck', sys: 'platform', pivot: [0, 0.12, 0], explode: [0, -0.9, 0], tilt: 0,
    anchor: [-0.95, 0.09, 0.55],
    build(B) {
      B.ring([0, 0.15, 0], 'y', 1.2, 1.02, 0.14, M.wood);
      B.disk([0, 0.17, 0], 'y', 1.03, 0.05, 48, M.pale);
      for (let x = -0.9; x < 0.95; x += 0.2) { const z = Math.sqrt(1.02 * 1.02 - x * x); B.line([[x, 0.197, -z], [x, 0.197, z]]); }   // plank seams
      [0.5, 0.5 + Math.PI / 2].forEach((a) => {                                 // two sleepers crossed under the deck
        const d = dirOf(a);
        B.beam([-1.3 * d[0], 0.06, -1.3 * d[2]], [1.3 * d[0], 0.06, 1.3 * d[2]], 0.13, 0.11, M.dark);
        [1.11, -1.11].forEach((t) => { B.disk([t * d[0], 0.228, t * d[2]], 'y', 0.02, 0.02, 6, M.dark); });
      });
      B.disk([0, 0.2, 0], 'y', 0.15, 0.05, 16, M.dark);                         // the step the shaft turns in
      B.ring([0, 0.225, 0], 'y', 0.13, 0.062, 0.03, M.iron, 20);
      B.rivets([0, 0.225, 0], 'y', 0.098, 6, 0.012, M.iron, 0.011);
    } });
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2, d = dirOf(a), F = [1.08 * d[0], 0.22, 1.08 * d[2]], H = [0.14 * d[0], 1.42, 0.14 * d[2]];
    D.push({ id: 'strut' + i, sys: 'frame', pivot: [0.61 * d[0], 0.82, 0.61 * d[2]], explode: [0.85 * d[0], -0.3, 0.85 * d[2]], explodeTall: [0.5 * d[0], -0.35, 0.5 * d[2]],
      ...(i === 0 ? { anchor: [0, 0, 0] } : {}),
      build(B) {
        B.beam(F, H, 0.075, 0.075, M.wood);
        B.disk([F[0], 0.235, F[2]], 'y', 0.085, 0.03, 8, M.iron);                // iron shoe on the deck
        B.lash([0.27 * d[0], 1.252, 0.27 * d[2]], [-0.94 * d[0], 1.2, -0.94 * d[2]], 0.058, 0.09);
      } });
  }
  D.push({ id: 'collar', sys: 'frame', pivot: [0, 1.42, 0], explode: [0, -0.25, 0], tilt: 0,
    build(B) {
      B.ring([0, 1.42, 0], 'y', 0.17, 0.062, 0.11, M.dark, 20);
      B.ring([0, 1.42, 0], 'y', 0.186, 0.168, 0.05, M.iron, 20);
      B.rivets([0, 1.42, 0], 'y', 0.115, 4, 0.056, M.iron, 0.012);
    } });
  D.push({ id: 'shaft', sys: 'mast', pivot: [0, 1.9, 0], explode: [0, 0, 0], tilt: 0, rot: true, side: -1,
    anchor: [0, -0.95, 0], clear: 0.3,
    build(B) {
      B.cyl([0, 0.2, 0], [0, 3.62, 0], 0.055, 8, M.dark);
      B.disk([0, 0.27, 0], 'y', 0.072, 0.07, 12, M.iron);                       // iron shoe
      B.disk([0, 3.62, 0], 'y', 0.07, 0.045, 12, M.brass);
      B.taper([0, 3.64, 0], [0, 3.78, 0], 0.042, 0.012, 8, M.brass);
    } });
  D.push({ id: 'bars', sys: 'capstan', pivot: [0, 0.66, 0], explode: [0, -0.3, 0], tilt: 0, rot: true, side: 1,
    anchor: [0, 0, 0], clear: 0.72,
    build(B) {
      B.disk([0, 0.66, 0], 'y', 0.12, 0.2, 12, M.dark);
      [0.575, 0.745].forEach((y) => B.ring([0, y, 0], 'y', 0.128, 0.06, 0.03, M.iron, 20));
      [[0.3, 0.63], [0.3 + Math.PI / 2, 0.69]].forEach(([a, y]) => {           // two bars through the hub, one over the other
        const d = dirOf(a), at = (t) => [t * d[0], y, t * d[2]];
        B.beam(at(-0.66), at(0.66), 0.05, 0.05, M.wood);
        [1, -1].forEach((s) => { B.cyl(at(s * 0.5), at(s * 0.67), 0.034, 8, M.rope); B.disk([s * 0.16 * d[0], y + 0.03, s * 0.16 * d[2]], 'y', 0.014, 0.02, 6, M.iron); });
      });
    } });
  // The screw itself, in three layers: the canes, the wire along their tips, and the cloth laid over them.
  // Pulled apart on a wide sheet, each layer is set down on its own beside the shaft and goes on turning there;
  // on a tall sheet (explodeTall) the canes stay on the shaft and the cloth, the wire and the cords are lifted off above it, one over the other.
  const PY = (SC_Y0 + SC_Y1) / 2, out = (deg, r, y) => { const a = deg * Math.PI / 180; return [r * Math.cos(a), y, r * Math.sin(a)]; };
  D.push({ id: 'canes', sys: 'canes', pivot: [0, PY, 0], explode: out(125, 2.1, 0.45), explodeTall: [0, 0, 0], tilt: 0, rot: true, tallSide: 1,
    anchor: [0, -0.3, 0], clear: SC_R * 0.95,
    build(B) {
      for (let j = 0; j <= SC_CANES; j++) {
        const th = j * SC_STEP, R = scR(th), edge = j === 0 || j === SC_CANES;   // the two end canes are booms: they carry the free edges of the cloth
        B.taper(scP(th, 0.04), scP(th, R + 0.035), edge ? 0.032 : 0.024, edge ? 0.02 : 0.013, 5, edge ? M.dark : M.pale);
        B.lash(scP(th, R - 0.03), dirOf(th), edge ? 0.028 : 0.021, 0.05);
      }
      const bind = [];                                                          // the cord that binds their butts to the shaft
      for (let n = 0; n <= 150; n++) { const th = (n / 150) * SC_TH; bind.push([Math.cos(th * 5) * 0.06, scY(th) + 0.02, Math.sin(th * 5) * 0.06]); }
      B.line(bind);
    } });
  D.push({ id: 'rim', sys: 'rim', pivot: [0, PY, 0], explode: out(245, 2.1, 0.45), explodeTall: [0, 2.6, 0], tilt: 0, rot: true, tallSide: 1,
    anchor: [0, SC_Y1 + 0.16 - PY, 0], clear: SC_R * 0.5,
    build(B) {
      const pts = [];
      for (let n = 0; n <= 96; n++) { const th = (n / 96) * SC_TH; pts.push(scP(th, scR(th) + 0.012)); }
      for (let n = 1; n <= 10; n++) {                                           // at the top the wire turns in and is made fast to the shaft
        const u = n / 10, th = SC_TH + u * 0.8 * Math.PI, r = lerp(scR(SC_TH) + 0.012, 0.066, u);
        pts.push([Math.cos(th) * r, SC_Y1 + 0.16 * u, Math.sin(th) * r]);
      }
      B.tube(pts, 0.016, M.iron, 280);
    } });
  D.push({ id: 'sail', sys: 'sail', pivot: [0, PY, 0], explode: out(5, 2.1, 0.45), explodeTall: [0, 2.05, 0], tilt: 0, rot: true, tallSide: -1,
    anchor: [0, -0.3, 0], clear: SC_R * 0.95,
    build(B) { helicoid(B, [0, PY, 0], 0, SC_CANES); } });
  D.push({ id: 'stays', sys: 'stays', pivot: [0, SC_TOP, 0], explode: [0, 2.3, 0], explodeTall: [0, 3.15, 0], tilt: 0, rot: true, side: -1,
    anchor: [0, 0, 0], clear: 0.45,
    build(B) {
      B.ring([0, SC_TOP, 0], 'y', 0.09, 0.058, 0.03, M.iron, 20);
      for (let i = 0; i < 4; i++) {
        const th = (1 + 3 * i) * SC_STEP, d = dirOf(th), foot = scP(th, scR(th) + 0.03), up = scP(th + TAU, scR(th + TAU) + 0.03);
        const run = [foot[0] - 0.08 * d[0], foot[1] - SC_TOP, foot[2] - 0.08 * d[2]];
        B.cyl([0.08 * d[0], SC_TOP, 0.08 * d[2]], foot, 0.009, 5, M.rope);
        [foot, up].forEach((p) => B.lash(p, run, 0.02, 0.045));               // tied off where it crosses the wire, on a cane tip
      }
    } });
  return D;
}
// The screw turns once for each turn of the crank. Spun hard it lifts off its shadow — and the deck, with nothing to hold it, creeps round the other way.
const tQ2 = new THREE.Quaternion();
function screwKin(mc, S) {
  const yaw = S.yaw || 0;
  tQ.setFromAxisAngle(AY, -S.phase); tQ2.setFromAxisAngle(AY, yaw);
  mc.parts.forEach((p) => {
    p.off.fromArray((S.tall && p.explodeTall) || p.explode);
    if (p.rot) p.kQuat.copy(tQ);
    else { p.kQuat.copy(tQ2); p.kPos.applyQuaternion(tQ2); p.off.applyQuaternion(tQ2); }
  });
  mc.root.position.y = 0.34 * (S.lift || 0);
}

/* ---------- Build a machine: meshes + ink edges with reveal timing ---------- */
const STAGGER = 0.17;
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// One draw call per material per part. Each vertex remembers where it sat in its own beam (aObj) so the wood grain still runs along the timber.
function mergeByMaterial(meshes) {
  const groups = new Map(), out = [];
  meshes.forEach((m) => {
    if (m.userData.keep) { m.geometry.setAttribute('aObj', m.geometry.attributes.position.clone()); out.push(m); return; }
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    Object.keys(g.attributes).forEach((k) => { if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k); });
    g.setAttribute('aObj', g.attributes.position.clone());
    g.applyMatrix4(m.matrix);
    if (!groups.has(m.material)) groups.set(m.material, []);
    groups.get(m.material).push(g);
    m.geometry.dispose();
  });
  groups.forEach((gs, mat) => { out.push(new THREE.Mesh(mergeGeometries(gs, false), mat)); gs.forEach((g) => g.dispose()); });
  return out;
}
// A pen draws one line after another, and goes on from where the last one ended. The edges of a part come out of the
// geometry in no order at all, so put them in the order a hand would take: follow on from the point just reached, by
// the straightest way; when nothing joins there, lift and go to the nearest edge not yet drawn.
function chainStrokes(segs) {
  const n = segs.length;
  if (n < 3) return;
  const key = (v) => Math.round(v.x * 400) + ',' + Math.round(v.y * 400) + ',' + Math.round(v.z * 400);
  const keys = segs.map((s) => [key(s[0]), key(s[1])]), at = new Map();
  keys.forEach((k, i) => { for (let e = 0; e < 2; e++) { const l = at.get(k[e]); if (l) l.push(i); else at.set(k[e], [i]); } });
  const used = new Uint8Array(n), out = [], dir = new THREE.Vector3(), d2 = new THREE.Vector3();
  let cur = 0, flip = false;
  for (let done = 0; ; ) {
    used[cur] = 1; done++;
    const a = segs[cur][flip ? 1 : 0], b = segs[cur][flip ? 0 : 1], kb = keys[cur][flip ? 0 : 1];
    out.push([a, b]);
    if (done === n) break;
    dir.subVectors(b, a).normalize();
    let next = -1, best = -2;
    for (const j of at.get(kb)) {
      if (used[j]) continue;
      const f = keys[j][0] !== kb;   // joins by its far end: draw it the other way round
      const c = d2.subVectors(segs[j][f ? 0 : 1], segs[j][f ? 1 : 0]).normalize().dot(dir);
      if (c > best) { best = c; next = j; flip = f; }
    }
    if (next < 0) {
      best = Infinity;
      for (let j = 0; j < n; j++) {
        if (used[j]) continue;
        const d0 = segs[j][0].distanceToSquared(b), d1 = segs[j][1].distanceToSquared(b);
        if (d0 < best) { best = d0; next = j; flip = false; }
        if (d1 < best) { best = d1; next = j; flip = true; }
      }
    }
    cur = next;
  }
  for (let i = 0; i < n; i++) segs[i] = out[i];
}
// Many parts are being drawn at once and there is one pen. It stays with one part for a moment, then goes to the part
// begun most recently. Worked out once per machine as a list of [from, to, part] in drawing time, so it scrubs.
function penPlan(parts) {
  const plan = [], END = Math.max(...parts.map((p) => p.end)), DWELL = 1.0;
  let t = Math.min(...parts.map((p) => p.start));
  while (t < END - 0.02) {
    let best = null;
    parts.forEach((p) => { if (p.start <= t + 1e-6 && p.end > t + 0.3 && (!best || (p.pen.total > 1.2) * 10 + p.start > (best.pen.total > 1.2) * 10 + best.start)) best = p; });
    if (!best) { const later = parts.filter((p) => p.start > t).map((p) => p.start); if (!later.length) break; t = Math.min(...later); continue; }
    const t1 = Math.min(best.end, t + DWELL);
    plan.push({ t0: t, t1, p: best }); t = t1;
  }
  return plan;
}
function buildMachine(spec) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const rand = rng(spec.seed), parts = [];
  spec.defs.forEach((d, idx) => {
    const dimU = { value: 0 }, glowU = { value: 0 };
    M = partMats(dimU, glowU);
    const B = builder(d.pivot);
    if (d.link) B.cyl(d.pivot, [d.pivot[0], d.pivot[1], d.pivot[2] + 1], d.r, 6, M[d.mat]); // unit rod, posed between two moving points
    else d.build(B);

    // Collect edge segments in pivot-local space
    const segs = [];
    B.meshes.forEach((m) => {
      m.updateMatrix();
      const eg = new THREE.EdgesGeometry(m.geometry, 24);
      const a = eg.attributes.position;
      for (let i = 0; i < a.count; i += 2) {
        segs.push([new THREE.Vector3().fromBufferAttribute(a, i).applyMatrix4(m.matrix),
                   new THREE.Vector3().fromBufferAttribute(a, i + 1).applyMatrix4(m.matrix)]);
      }
      eg.dispose();
    });
    B.polylines.forEach((pl) => { for (let i = 0; i < pl.length - 1; i++) segs.push([pl[i].clone(), pl[i + 1].clone()]); });
    chainStrokes(segs);
    // Draftsman's overshoot on long straight strokes
    segs.forEach((s) => {
      const len = s[0].distanceTo(s[1]);
      if (len > 0.18) {
        const dir = s[1].clone().sub(s[0]).normalize().multiplyScalar(Math.min(0.045, len * 0.05));
        s[0].sub(dir); s[1].add(dir);
      }
    });
    const total = segs.reduce((acc, s) => acc + s[0].distanceTo(s[1]), 0);
    const start = idx * STAGGER;
    const dur = 1.0 + Math.min(1.25, total * 0.055);
    const pos = new Float32Array(segs.length * 6), dist = new Float32Array(segs.length * 2);
    let cum = 0;
    segs.forEach((s, i) => {
      pos.set([s[0].x, s[0].y, s[0].z, s[1].x, s[1].y, s[1].z], i * 6);
      const l = s[0].distanceTo(s[1]);
      dist[i * 2] = start + (cum / total) * dur;
      cum += l;
      dist[i * 2 + 1] = start + (cum / total) * dur;
    });
    const lg = new LineSegmentsGeometry();
    lg.setPositions(pos);
    const ib = new THREE.InstancedInterleavedBuffer(dist, 2, 1);
    lg.setAttribute('instanceDistanceStart', new THREE.InterleavedBufferAttribute(ib, 1, 0));
    lg.setAttribute('instanceDistanceEnd', new THREE.InterleavedBufferAttribute(ib, 1, 1));
    const lineMat = makeInk();
    const ln = new LineSegments2(lg, lineMat);
    ln.renderOrder = 2; ln.frustumCulled = false;

    const group = new THREE.Group(), surf = new THREE.Group();
    mergeByMaterial(B.meshes).forEach((m) => { m.layers.enable(1); surf.add(m); });
    group.add(surf); group.add(ln);
    group.position.fromArray(d.pivot);
    root.add(group);

    const tiltAxis = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
    const p = {
      ...d, group, surf, lineMat, dimU, glowU, start, end: start + dur, pen: { pos, dist, total },
      base: V3(d.pivot), off: V3(d.explode),
      delay: Math.min(0.4, (Math.abs(d.explode[1]) + Math.abs(d.explode[2]) * 0.6) * 0.09),
      tiltAxis, tiltAmt: d.tilt === 0 || d.link ? 0 : 0.12 + rand() * 0.16,
      anchorV: d.anchor ? V3(d.anchor) : new THREE.Vector3(),
      kPos: new THREE.Vector3(), kQuat: new THREE.Quaternion(), kLen: 1, ei: 0,
    };
    surf.children.forEach((m) => { m.userData.part = p; });
    parts.push(p);
  });
  const mc = { ...spec, root, parts, byId: Object.fromEntries(parts.map((p) => [p.id, p])), penPlan: penPlan(parts),
    MAXT: Math.max(...parts.map((p) => p.end)) + 0.01,
    fitA: { c: new THREE.Vector3(), r: 1, raw: 1 }, fitE: { c: new THREE.Vector3(), r: 1, raw: 1 } };
  root.visible = true;
  if (parts.some((p) => p.explodeTall)) { mc.fitT = { c: new THREE.Vector3(), r: 1, raw: 1 }; measure(mc, 1, mc.fitT, true); }   // a second way of pulling it apart, for a tall sheet
  measure(mc, 0, mc.fitA); measure(mc, 1, mc.fitE);
  root.visible = false;
  return mc;
}
const tq = new THREE.Quaternion();
function pose(mc, S) {
  mc.parts.forEach((p) => { p.kPos.copy(p.base); p.kQuat.identity(); p.kLen = 1; });
  mc.root.position.set(0, 0, 0); mc.root.rotation.set(0, 0, 0);
  mc.kin(mc, S);
  mc.parts.forEach((p) => {
    const ei = eio(clamp((S.e * 1.4 - p.delay) / 1.0));
    p.ei = ei;
    p.group.position.copy(p.kPos).addScaledVector(p.off, ei);
    p.group.quaternion.copy(tq.setFromAxisAngle(p.tiltAxis, p.tiltAmt * ei).multiply(p.kQuat));
    if (p.link) p.group.scale.set(1, 1, p.kLen);
  });
  mc.root.updateMatrixWorld(true);
}
function measure(mc, e, out, tall) {
  pose(mc, { phase: 0, run: 0, e, tall });
  const box = new THREE.Box3();
  mc.parts.forEach((p) => box.expandByObject(p.surf, true));
  const s = box.getBoundingSphere(new THREE.Sphere());
  out.c.copy(s.center); out.raw = s.radius; out.r = s.radius * mc.fitK[tall ? 2 : e > 0.5 ? 1 : 0]; out.hy = (box.max.y - box.min.y) / 2;
}
/* ---------- The machines: their parts, movement, size on the page and shadow ---------- */
const MACHINES = {
  orni: buildMachine({ id: 'orni', seed: 7, defs: orniDefs(), kin: orniKin, fitK: [0.76, 0.74], az0: 0.42, azTall: 1.0,
    paperSeed: 0, groundY: 0.05, groundDrop: 1.5, shadowBlur: 0.055, shadowK: 0.8 }),
  cart: buildMachine({ id: 'cart', seed: 11, defs: cartDefs(), kin: cartKin, fitK: [0.86, 0.98], az0: 0.75, spill: 1.0,
    paperSeed: 13.7, groundY: -0.06, groundDrop: 1.3, shadowBlur: 0.022, shadowK: 1.15 }),
  screw: buildMachine({ id: 'screw', seed: 23, defs: screwDefs(), kin: screwKin, fitK: [0.90, 0.78, 0.86], az0: 0.62, spill: 1.0, upright: true,
    paperSeed: 27.3, groundY: -0.01, groundDrop: 1.3, shadowBlur: 0.035, shadowK: 0.95 }),
};
const page = { w: 1, h: 1, sx: 0, st: 0, sb: 0, bh: 0, full: true, portrait: window.innerHeight > window.innerWidth * 1.15 };
/* ---------- Camera ---------- */
const camTgt = new THREE.Vector3(), LOOK = new THREE.Vector3(0.15, 1.8, 0);
const fitX = (m) => (page.portrait && m.fitT) || m.fitE;   // how big the machine is when pulled apart, on this shape of sheet
// Camera distance for a machine pulled apart by eG. An upright machine (the screw) must also stand between the head and the foot of the sheet,
// however squat the sheet is: the round fit alone would let its top and its deck run off a phone held sideways.
function distFor(m, eG, el, spill) {
  const fe = fitX(m), d = baseDist(lerp(m.fitA.r, fe.r, eG), spill);
  if (!m.upright) return d;
  const free = page.full ? (page.h - page.st - page.sb - page.bh) / page.h : 1, hy = lerp(m.fitA.hy, fe.hy, eG);
  return Math.max(d, 1.09 * (hy * Math.cos(el) + 1.2 * Math.abs(Math.sin(el))) / (Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * free));
}
function baseDist(R, spill = 1.3) {
  const vf = THREE.MathUtils.degToRad(camera.fov) / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
  return R / Math.sin(Math.min(vf, hf * (camera.aspect < 1 ? spill : 1))); // portrait: let the wingtips run off the page a little
}
function placeCamera(az, el, tgt, dist) {
  camera.position.set(tgt.x + dist * Math.cos(el) * Math.cos(az), tgt.y + dist * Math.sin(el), tgt.z + dist * Math.cos(el) * Math.sin(az));
  camera.lookAt(tgt);
  camera.updateMatrixWorld();
}
/* ---------- The leaf: marks drawn in 2D, then everything baked into one texture ---------- */
function paintMarks(W, H) {
  const k = Math.min(1.5, shared.uDpr.value), mw = Math.max(2, Math.round(W * k)), mh = Math.max(2, Math.round(H * k));
  if (marksCanvas.width !== mw || marksCanvas.height !== mh) marksTex.dispose();
  marksCanvas.width = mw; marksCanvas.height = mh;
  const c = marksCanvas.getContext('2d'), s = Math.min(W, H) / 100, OFF = 20000;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'lighter';
  // RED: a geometry doodle on the back of the leaf, seen through the paper. Drawn far off-canvas so only its blurred shadow lands here.
  c.save();
  c.shadowColor = 'rgba(255,0,0,0.85)'; c.shadowBlur = 0.34 * s * k; c.shadowOffsetX = OFF;
  c.fillStyle = '#f00'; c.strokeStyle = '#f00'; c.lineWidth = 0.16 * s;
  // a geometry doodle from the other side
  c.save(); c.translate(W * 0.13 - OFF / k, H * 0.40);
  c.beginPath(); c.arc(0, 0, 5.2 * s, 0, TAU); c.stroke();
  c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c.lineTo(Math.cos(a) * 5.2 * s, Math.sin(a) * 5.2 * s); } c.closePath(); c.stroke();
  c.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU * 2.5, r = (i / 60) * 4.6 * s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke();
  c.restore();
  c.restore();
  // GREEN: the drypoint margin rule
  c.strokeStyle = 'rgba(0,255,0,0.09)'; c.lineWidth = 1;
  [3.4 * s, W - 3.4 * s].forEach((x) => { c.beginPath(); c.moveTo(x, 2 * s); c.lineTo(x + 0.4 * s, H - 2 * s); c.stroke(); });
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over';
  marksTex.needsUpdate = true;
}
function bakePaper() {
  const w = glCanvas.width, h = glCanvas.height, dpr = shared.uDpr.value;
  if (!paperRT || paperRT.width !== w || paperRT.height !== h) {
    if (paperRT) paperRT.dispose();
    paperRT = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    shared.uPaper.value = paperRT.texture;
  }
  const u = paperGen.uniforms;
  if (page.full) { u.uSheet.value.set(page.sx * dpr, page.sb * dpr, (page.w - page.sx) * dpr, (page.h - page.st) * dpr); u.uFull.value = 1; }
  else { u.uSheet.value.set(-60 * dpr, -60 * dpr, (page.w + 60) * dpr, (page.h + 60) * dpr); u.uFull.value = 0; }
  u.uSeed.value = mc.paperSeed;
  paintMarks(page.w - 2 * page.sx, page.h - page.st - page.sb);
  renderer.setRenderTarget(paperRT); renderer.render(paperScene, camera); renderer.setRenderTarget(null);
}

const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), P0 = new THREE.Vector3();
const INKC = 'rgba(59,38,20,';
const toScreen = (v, w, h) => { v.project(camera); v.x = (v.x * 0.5 + 0.5) * w; v.y = (-v.y * 0.5 + 0.5) * h; return v; };

// Air made visible, the way he drew water: curling strokes shed from each wingtip at the fastest point of the downstroke.
// Everything is a pure function of the crank angle, so it scrubs and loops like the machine itself.
const PH_SHED = Math.PI + 0.75, SX = new Float32Array(64), SY = new Float32Array(64), SA = new Float32Array(64);
function strokeStrand(n, alpha, lw, fade) {
  octx.lineCap = 'round';
  for (let i = 1; i < n; i++) {
    const u = i / (n - 1);
    octx.strokeStyle = INKC + (alpha * (1 - 0.55 * u) * (fade ? fade[i] : 1)).toFixed(3) + ')';
    octx.lineWidth = lw * (1.45 - 0.95 * u);
    octx.beginPath(); octx.moveTo(SX[i - 1], SY[i - 1]); octx.lineTo(SX[i], SY[i]); octx.stroke();
  }
}
// The screw "makes its female in the air": the thread it leaves behind, drawn as the low edge of the cloth comes round.
// Each stroke stays where the edge passed and sinks away, so the thread seems to wind down out of the screw.
function paintThread(S, w, h, lw, k) {
  const N = 60, cx = camera.position.x, cz = camera.position.z, cl = Math.hypot(cx, cz) || 1;
  for (let i = 0; i < 3; i++) {
    const r0 = SC_R * (1.0 - 0.3 * i) + 0.03, span = TAU * (1.15 - 0.2 * i);
    for (let q = 0; q < N; q++) {
      const u = q / (N - 1), th = S.phase - 0.12 - u * span, r = r0 * (1 - 0.07 * u) + u * (0.05 * Math.sin(3 * th + i * 2.1) + 0.025 * Math.sin(7 * th + i));
      tmp.set(Math.cos(th) * r, SC_Y0 - 0.03 - (SC_PITCH / TAU) * u * span * (1 + 0.25 * u) + u * (0.04 * Math.sin(2 * th + i) + 0.02 * Math.sin(5 * th + 1.7 * i)), Math.sin(th) * r);
      SA[q] = 0.3 + 0.7 * ss(-0.35, 0.25, (tmp.x * cx + tmp.z * cz) / (cl * r));   // fainter where it passes behind the machine
      toScreen(mc.root.localToWorld(tmp), w, h);
      SX[q] = tmp.x; SY[q] = tmp.y;
    }
    strokeStrand(N, k * (0.62 - 0.14 * i), lw * (1.2 - 0.12 * i), SA);
  }
}
function paintAir(S, w, h, lw) {
  if (mc.id === 'cart' || S.reveal <= mc.MAXT) return;
  const k = (S.flow || 0) * (1 - clamp(S.e * 5)) * (1 - 0.85 * S.dim);
  if (k < 0.02) return;
  if (mc.id === 'screw') { paintThread(S, w, h, lw, k); return; }
  const beat = (S.phase - PH_SHED) / TAU, kb = Math.floor(beat), N = 56;
  for (let j = 0; j < 2; j++) {
    const age = beat - (kb - j);
    if (age > 1.75) continue;
    const grow = 0.35 + 0.65 * ss(0, 0.6, age), drawn = clamp(age / 0.2), fade = (1 - ss(0.75, 1.7, age)) * k;
    for (const s of [1, -1]) {
      wingTip(s, PH_SHED + (kb - j) * TAU, P0);
      for (let i = 0; i < 3; i++) {
        const turns = 1.2 + 0.4 * i, r0 = 0.2 + 0.11 * i, L = 1.8 + 0.45 * i, ph0 = i * 2.1 + s * 0.6;
        for (let q = 0; q < N; q++) {
          const u = (q / (N - 1)) * drawn, ang = ph0 + s * turns * TAU * Math.pow(u, 1.4), rad = r0 * grow * (0.22 + 0.95 * u);
          tmp.set(P0.x - 0.3 * age - L * u * grow, P0.y + Math.sin(ang) * rad - 0.2 * age + 0.1 * u, P0.z + s * (Math.cos(ang) * rad * 0.8 + 0.14 * u));
          toScreen(mc.root.localToWorld(tmp), w, h);
          SX[q] = tmp.x; SY[q] = tmp.y;
        }
        strokeStrand(N, fade * (0.8 - 0.16 * i), lw * 1.25);
      }
    }
    // two quieter streamlines off the tail
    TAIL_TIPS.forEach((tip, i) => {
      for (let q = 0; q < N; q++) {
        const u = (q / (N - 1)) * drawn;
        tmp.set(tip[0] - 0.3 * age - 1.3 * u * grow, tip[1] + 0.09 * Math.sin(u * 7 + i * 2 + (kb - j)) * grow - 0.12 * age, tip[2] + (i ? 1 : -1) * 0.1 * u);
        toScreen(mc.root.localToWorld(tmp), w, h);
        SX[q] = tmp.x; SY[q] = tmp.y;
      }
      strokeStrand(N, fade * 0.45, lw);
    });
  }
}
const flicker = (t) => (reduceMotion ? 0.5 : 0.5 + 0.5 * (0.45 * Math.sin(TAU * 0.6 * t) + 0.3 * Math.sin(TAU * 1.4 * t + 1.3) + 0.25 * Math.sin(TAU * 2.2 * t + 4.1)));
function renderShadow(S, eG) {
  const up = S.liftShadow ? S.lift || 0 : 0;   // the Short lifts the screw well clear: its shadow stays on the paper, smaller, fainter and softer
  const strength = mc.shadowK * S.hatch * (1 - 0.6 * eG) * (1 - 0.2 * clamp(up / 4));
  ground.visible = strength > 0.01 && S.reveal > 0;
  if (!ground.visible) return;
  const fe = fitX(mc), cx = lerp(mc.fitA.c.x, fe.c.x, eG), cz = lerp(mc.fitA.c.z, fe.c.z, eG), hs = lerp(mc.fitA.raw, fe.raw, eG) * 1.12, hc = hs * (1 + 0.06 * up);
  shadowCam.left = -hc; shadowCam.right = hc; shadowCam.top = hc; shadowCam.bottom = -hc;
  shadowCam.position.set(cx, 60, cz); shadowCam.lookAt(cx, 0, cz); shadowCam.updateProjectionMatrix();
  ground.position.set(cx, mc.groundY - mc.groundDrop * eG, cz); ground.scale.set(2 * hs, 1, 2 * hs);
  groundU.uStrength.value = strength; groundU.uBlur.value = mc.shadowBlur * (1 + 0.22 * up);
  scene.overrideMaterial = shadowMat;
  renderer.setRenderTarget(shadowRT); renderer.render(scene, shadowCam); renderer.setRenderTarget(null);
  scene.overrideMaterial = null;
}
/* ================= END OF THE COPIED DRAWING CODE. Below: state, camera, controls ================= */
const allParts = Object.values(MACHINES).flatMap((m) => m.parts), lineMats = allParts.map((p) => p.lineMat);
let mc = MACHINES.orni;
const STYLE_X = { ink: 1.06, half: 0.5, solid: -0.06 }, OMEGA_MAX = 11;
const st = { split: 0.5, splitGoal: 0.5, e: 0, eGoal: 0, phase: 0, omega: 0, speed: 3.2, playing: !reduceMotion, reveal: 0,
  az: 0.42, el: 0.34, zoom: 1, azV: 0, elV: 0, touch: -1e9, tgt: new THREE.Vector3(), dist: 0, camInit: false, lift: 0, yaw: 0 };

function drawPage(S) {
  shared.uHatch.value = S.hatch; shared.uSolid.value = S.solid; shared.uSplitX.value = S.splitX;
  lightU.uSplitVis.value = S.solid * ss(0.0, 0.03, S.splitX) * (1 - ss(0.97, 1.0, S.splitX));
  lightU.uFlick.value = flicker(S.time);
  mc.parts.forEach((p) => {
    p.lineMat.dashSize = Math.max(0.00001, S.reveal);
    p.lineMat.opacity = 0.97 - 0.1 * S.solid;
    p.surf.visible = S.reveal > p.start + (p.end - p.start) * 0.45;
  });
  S.tall = page.portrait;
  pose(mc, S);
  renderShadow(S, eio(clamp(S.e)));
  placeCamera(S.az, S.el, S.tgt, S.dist);
  renderer.render(scene, camera);
  octx.clearRect(0, 0, ov.width, ov.height);
  paintAir(S, ov.width, ov.height, Math.max(1.1, Math.min(ov.width, ov.height) / 620));
}
function step(dt, now) {
  const want = st.playing ? st.speed : 0;
  st.omega += (want - st.omega) * (1 - Math.exp(-dt / (st.omega > want ? 0.7 : 0.9)));
  if (!want && st.omega < 0.01) st.omega = 0;
  st.phase += st.omega * dt;
  st.e += (st.eGoal - st.e) * (1 - Math.exp(-dt * 8));
  st.lift += (ss(4.4, OMEGA_MAX, st.omega) * (1 - clamp(st.e * 4)) - st.lift) * (1 - Math.exp(-dt * 2.2));
  st.yaw += 0.3 * st.omega * st.lift * dt;
  const d = st.splitGoal - st.split;
  st.split += Math.sign(d) * Math.min(Math.abs(d), dt * (drag === 'split' ? 5 : 1.5));
  if (st.reveal < 1) st.reveal = Math.min(1, st.reveal + dt / (reduceMotion ? 0.01 : 4.5));
  const eG = eio(clamp(st.e));
  if (!drag) { st.az += st.azV * dt; st.el = clamp(st.el + st.elV * dt, -0.2, 1.3); const f = Math.exp(-dt * 3.2); st.azV *= f; st.elV *= f; }
  if (!reduceMotion && st.playing && !drag && now - st.touch > 6000) st.az += 0.085 * dt;
  const k = st.camInit ? 1 - Math.exp(-dt * 4) : 1; st.camInit = true;
  st.tgt.lerp(tmp2.copy(mc.fitA.c).lerp(fitX(mc).c, eG), k);
  st.dist += (distFor(mc, eG, st.el, lerp(mc.spill || 1.13, 1.0, eG)) * st.zoom - st.dist) * k;
  lightU.uSplitHot.value += ((drag === 'split' || overSplit ? 1 : 0) - lightU.uSplitHot.value) * (1 - Math.exp(-dt * 10));
  return { reveal: st.reveal < 1 ? st.reveal * mc.MAXT : 1e6, hatch: 1, solid: 1, splitX: st.split, e: st.e, phase: st.phase,
    run: clamp(st.omega / 1.5), flow: clamp((st.omega - 1.6) / 1.6), tick: clamp(1 - (st.omega - 4.5) / 3), time: now / 1000, dim: 0,
    lift: st.lift, yaw: st.yaw, az: st.az, el: st.el, tgt: st.tgt, dist: st.dist };
}
function resize() {
  const w = window.innerWidth, h = window.innerHeight, clean = document.body.classList.contains('clean');
  page.portrait = h > w * 1.15; page.sx = page.st = w < 700 ? 6 : 16; page.sb = clean ? page.sx : $('bar').offsetHeight; page.w = w; page.h = h;
  renderer.setSize(w, h, false);
  const dpr = renderer.getPixelRatio();
  shared.uRes.value.set(w * dpr, h * dpr); shared.uDpr.value = dpr;
  const lw = Math.max(1.5, Math.min(w, h) / 430);
  lineMats.forEach((m) => { m.resolution.set(w, h); m.linewidth = lw; });
  ov.width = Math.round(w * dpr); ov.height = Math.round(h * dpr);
  camera.aspect = w / h;
  camera.setViewOffset(w, h, 0, Math.round(h / 2 - (page.st + (h - page.st - page.sb) * 0.5)), w, h);
  camera.updateProjectionMatrix();
  bakePaper();
}
window.addEventListener('resize', resize);

/* ---------- Controls ---------- */
const mark = (id, v) => $(id).querySelectorAll('button').forEach((b) => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', String(b.dataset.v === v)); });
const fill = (el) => el.style.setProperty('--v', (el.value - el.min) / (el.max - el.min) * 100 + '%');
function setMachine(id) {
  mc = MACHINES[id]; Object.values(MACHINES).forEach((m) => { m.root.visible = m === mc; });
  Object.assign(st, { camInit: false, az: page.portrait && mc.azTall !== undefined ? mc.azTall : mc.az0, el: 0.34, zoom: 1, azV: 0, elV: 0, lift: 0, yaw: 0, reveal: 0 });
  mark('machine', id); resize();
}
function setLook(v) { st.splitGoal = STYLE_X[v]; mark('look', v); }
function setPlaying(v) { st.playing = v; $('play').textContent = v ? 'Pause' : 'Play'; }
$('machine').addEventListener('click', (e) => { const v = e.target.dataset.v; if (v) setMachine(v); });
$('look').addEventListener('click', (e) => { const v = e.target.dataset.v; if (v) setLook(v); });
$('play').addEventListener('click', () => setPlaying(!st.playing));
$('draw').addEventListener('click', () => { st.reveal = 0; });
$('speed').addEventListener('input', (e) => { st.speed = +e.target.value; fill(e.target); if (!st.playing && st.speed) setPlaying(true); });
$('apart').addEventListener('input', (e) => { st.eGoal = e.target.value / 100; fill(e.target); });
const toggleClean = () => { document.body.classList.toggle('clean'); resize(); };

let drag = null, overSplit = false, px = 0, py = 0, pinch = 0, moveT = 0;
const pts = new Map(), gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
const nearSplit = (e) => Math.abs(e.clientX - clamp(st.split, 0.012, 0.988) * page.w) < (e.pointerType === 'touch' ? 24 : 12) && e.clientY < page.h - page.sb;
const splitTo = (x) => { st.splitGoal = clamp(x / page.w, -0.06, 1.06); if (st.splitGoal < 0.02) st.splitGoal = -0.06; if (st.splitGoal > 0.98) st.splitGoal = 1.06; mark('look', st.splitGoal < 0 ? 'solid' : st.splitGoal > 1 ? 'ink' : Math.abs(st.splitGoal - 0.5) < 0.01 ? 'half' : ''); };
glCanvas.addEventListener('pointerdown', (e) => {
  glCanvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pts.size === 2) { drag = 'pinch'; pinch = gap(); return; }
  drag = nearSplit(e) ? 'split' : 'orbit'; px = e.clientX; py = e.clientY; st.azV = st.elV = 0; moveT = e.timeStamp;
  glCanvas.classList.toggle('drag', drag === 'orbit');
});
glCanvas.addEventListener('pointermove', (e) => {
  if (!pts.has(e.pointerId)) { overSplit = nearSplit(e); glCanvas.classList.toggle('split', overSplit); return; }
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); st.touch = performance.now();
  if (drag === 'pinch' && pts.size === 2) { const g = gap(); st.zoom = clamp(st.zoom * pinch / Math.max(1, g), 0.4, 1.8); pinch = g; }
  else if (drag === 'split') splitTo(e.clientX);
  else if (drag === 'orbit') {
    const da = (e.clientX - px) * 0.0065, de = (e.clientY - py) * 0.005, dt = Math.max(0.008, (e.timeStamp - moveT) / 1000);
    st.az += da; st.el = clamp(st.el + de, -0.2, 1.3); st.azV = clamp(da / dt, -3, 3); st.elV = clamp(de / dt, -2, 2); px = e.clientX; py = e.clientY; moveT = e.timeStamp;
  }
});
const up = (e) => { pts.delete(e.pointerId); if (e.timeStamp - moveT > 90) st.azV = st.elV = 0; drag = null; overSplit = false; st.touch = performance.now(); glCanvas.classList.remove('drag');
  if (pts.size === 1) { const p = [...pts.values()][0]; px = p.x; py = p.y; drag = 'orbit'; } };
glCanvas.addEventListener('pointerup', up); glCanvas.addEventListener('pointercancel', up);
glCanvas.addEventListener('dblclick', (e) => { if (nearSplit(e)) setLook('half'); });
glCanvas.addEventListener('wheel', (e) => { e.preventDefault(); st.zoom = clamp(st.zoom * Math.exp(clamp(e.deltaY, -120, 120) * 0.0012), 0.4, 1.8); st.touch = performance.now(); }, { passive: false });
window.addEventListener('keydown', (e) => { if (e.key === 'h' || e.key === 'H') toggleClean(); else if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); setPlaying(!st.playing); } });

let last = performance.now(), warned = false;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
  try { drawPage(step(dt, now)); } catch (e) { if (!warned) { warned = true; console.error(e); } }
}
fill($('speed')); fill($('apart')); setPlaying(st.playing); setLook('half'); setMachine('orni');
requestAnimationFrame((n) => { last = n; frame(n); });
