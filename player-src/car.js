/* ==================== ASSET 2: A CAR (metres, facing +x) ==================== */
const through = (k) => { const c = new THREE.CubicInterpolant(new Float32Array(k.map((p) => p[0])), new Float32Array(k.map((p) => p[1])), 1); return (x) => c.evaluate(clamp(x, k[0][0], k[k.length - 1][0]))[0]; };
const WF = 1.36, WR = -1.30, RW = 0.335, X0 = -2.22, X1 = 2.26;
const topY = through([[X0, 0.90], [-2.0, 0.965], [-1.4, 0.985], [0, 0.955], [0.85, 0.935], [1.6, 0.865], [2.1, 0.775], [X1, 0.70]]);
const halfW = through([[X0, 0.80], [-1.9, 0.86], [-1.0, 0.895], [0.4, 0.895], [1.4, 0.885], [2.0, 0.85], [X1, 0.80]]);
const botY = (x) => { let b = 0.235 + 0.10 * ss(1.9, X1, x) + 0.12 * ss(-1.85, X0, x); [WF, WR].forEach((c) => { const d = Math.abs(x - c), R = 0.405; if (d < R) b = Math.max(b, 0.32 + Math.sqrt(R * R - d * d)); }); return b; };
const bend = (x, k) => x - (x > 1.3 ? 0.30 * ss(1.3, X1, x) : -0.20 * ss(-1.4, X0, x)) * Math.pow(Math.abs(k), 2.6);      // nose and tail curve round when seen from above
// one slice of the body: v 0 (sill) → 0.62 (shoulder) → 1 (middle of the bonnet)
function bodyAt(x, v, s) {
  const b = botY(x), t = topY(x), w = halfW(x), sh = t - 0.075; let y, k;
  if (v < 0.62) { const q = v / 0.62; y = lerp(b, sh, q); const m = (y - 0.24) / (sh - 0.24); k = 1 - 0.055 * (1 - m) ** 2 - 0.035 * ss(0.62, 1.0, m) - 0.012 * ss(0.60, 0.66, m); }
  else { const q = (v - 0.62) / 0.38, a = Math.min(1, q / 0.35) * Math.PI / 2; if (q < 0.35) { y = sh + 0.055 * Math.sin(a); k = 0.953 - 0.075 * (1 - Math.cos(a)); } else { const r = (q - 0.35) / 0.65; y = sh + 0.055 + 0.028 * (1 - (1 - r) ** 2); k = 0.878 * (1 - r); } }
  return [bend(x, k), y, s * w * k];
}
const sideAt = (x, y, s, out = 0.004) => { const b = botY(x), sh = topY(x) - 0.075, p = bodyAt(x, 0.62 * clamp((y - b) / (sh - b)), s); return [p[0], p[1], p[2] + s * out]; };
// cabin: h 0 (belt) → 1 (roof)
const cabF = (h) => 0.90 - 0.78 * h + 0.06 * h * h, cabR = (h) => -1.62 + 0.72 * h - 0.10 * h * h, cabW = (h) => 0.795 - 0.175 * Math.pow(h, 1.25), cabY = (h, x) => lerp(topY(clamp(x, -1.6, 0.9)) - 0.01, 1.405, h);
const NC = 7, round = (b) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(b), NC)), 1 / NC);
const cabSide = (a, h, s, o = 0) => { const x = lerp(cabR(h), cabF(h), a); return [x, cabY(h, x), s * (cabW(h) * round(2 * a - 1) + o)]; };
const cabEnd = (b, h, e, o = 0) => { const m = (cabF(h) + cabR(h)) / 2, H = (cabF(h) - cabR(h)) / 2, x = m + e * (H * round(b) + o); return [x - e * 0.05 * b * b, cabY(h, x) + o * 0.5, b * cabW(h)]; };
const cabRing = (u, h) => { const a = u * TAU, c = Math.cos(a), q = Math.sin(a), g = Math.pow(Math.pow(Math.abs(c), NC) + Math.pow(Math.abs(q), NC), -1 / NC), m = (cabF(h) + cabR(h)) / 2, H = (cabF(h) - cabR(h)) / 2, x = m + H * c * g; return [x - Math.sign(c) * 0.05 * (q * g) ** 2 * ss(0.7, 1, Math.abs(c * g)), cabY(h, x), q * g * cabW(h)]; };

const CAR_PARTS = () => {
  const D = [], add = (id, pivot, explode, nib, build, more) => D.push({ id, sys: id, pivot, explode, nib, tilt: 0, build, ...more }), lineOn = (B, pts, n) => B.line(curve(pts, n));
  add('under', [0, 0.45, 0], [0, -0.30, 0], 0.8, (B) => { B.box([0.03, 0.47, 0], [4.05, 0.40, 1.16], M.dark); B.box([0.03, 0.52, 0], [1.80, 0.52, 1.66], M.dark); [[1.88, 0.26], [-1.86, 0.30]].forEach(([x, l]) => B.box([x, 0.55, 0], [l, 0.30, 1.30], M.dark)); [WF, WR].forEach((x) => B.cyl([x, RW, -0.72], [x, RW, 0.72], 0.035, 8, M.dark)); });
  add('body', [0, 0.6, 0], [0, 0.12, 0], 1, (B) => {
    const xs = []; for (let i = 0; i <= 96; i++) xs.push(lerp(X0, X1, i / 96));
    [1, -1].forEach((s) => {
      B.panel((u, v) => bodyAt(xs[Math.round(u * 96)], v, s), 96, 26, M.paint);
      [[X1, 1], [X0, -1]].forEach(([x, e]) => B.panel((u, v) => { const p = bodyAt(x, v, s), y = lerp(botY(x), p[1], 1); return [bend(x, (p[2] / halfW(x)) * u) + e * 0.012 * (1 - u ** 4), y, p[2] * u]; }, 12, 24, M.paint, false));
      const seam = (pts) => lineOn(B, pts.map(([x, y]) => sideAt(x, y, s)), 26);
      [WF, WR].forEach((c) => { const p = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * (0.03 + 0.94 * i / 30); p.push(sideAt(c + 0.425 * Math.cos(a), 0.32 + 0.425 * Math.sin(a), s, 0.006)); } B.line(p); });
      seam([[0.80, 0.90], [0.79, 0.6], [0.76, 0.27]]); seam([[-0.22, 0.90], [-0.22, 0.6], [-0.22, 0.27]]); seam([[-1.08, 0.91], [-1.02, 0.78], [-0.86, 0.60], [-0.83, 0.27]]); seam([[0.76, 0.30], [0, 0.295], [-0.83, 0.30]]);
      seam([[1.95, 0.705], [0.9, 0.765], [0, 0.785], [-1.2, 0.80], [-2.05, 0.795]]);
      [0.06, -0.80].forEach((x) => { const p = sideAt(x, 0.835, s, 0.012); B.box(p, [0.16, 0.022, 0.024], M.metal); });
      lineOn(B, [[0.92, 0.72], [1.5, 0.70], [2.02, 0.66]].map(([x, k]) => { const p = bodyAt(x, 0.80, s); return [p[0], p[1] + 0.012, p[2] * 0.93]; }));
      lineOn(B, [bodyAt(-1.62, 0.78, s), bodyAt(-2.05, 0.78, s)].map((p) => [p[0], p[1] + 0.008, p[2]]), 8);
    });
    // fine work: bright strip, sill line, repeater lamp, filler cap, bonnet and boot lines, louvres, wipers, aerial, lock buttons
    [1, -1].forEach((s) => { const w = (pts, r, m, n = 40) => B.tube(pts.map(([x, y]) => sideAt(x, y, s, 0.006)), r, m, n);
      w([[1.88, 0.55], [1.80, 0.552]], 0.010, M.amber, 6); w([[0.90, 0.40], [0.4, 0.402], [-0.4, 0.402], [-0.86, 0.40]], 0.010, M.metal); w([[1.90, 0.70], [0.9, 0.760], [0, 0.780], [-1.2, 0.795], [-2.0, 0.790]], 0.0055, M.metal, 60);
      lineOn(B, [[0.90, 0.345], [0, 0.345], [-0.84, 0.345]].map(([x, y]) => sideAt(x, y, s)), 14); lineOn(B, [[1.90, 0.655], [0.9, 0.715], [0, 0.735], [-1.2, 0.75], [-2.0, 0.745]].map(([x, y]) => sideAt(x, y, s)), 26);
      [0.13, -0.73].forEach((x) => B.disk(sideAt(x - 0.17, 0.835, s, 0.004), 'z', 0.010, 0.006, 12, M.metal));
      [[0.785, 0.60], [0.785, 0.42], [-0.235, 0.60], [-0.235, 0.42]].forEach(([x, y]) => lineOn(B, [[x, y], [x + 0.012, y - 0.02], [x, y - 0.04]].map(([a, b]) => sideAt(a, b, s)), 5));
      for (let i = 0; i < 5; i++) lineOn(B, [[1.02 - i * 0.022, 0.655], [1.00 - i * 0.022, 0.60]].map(([x, y]) => sideAt(x, y, s)), 3);
      B.tube([[0.905, 0.10], [0.80, 0.30], [0.72, 0.52]].map(([x, z]) => [x + 0.02, cabY(0.06, 0.88) + 0.018 + (0.905 - x) * 0.55, z - 0.32 + (s < 0 ? 0 : 0.36) - 0.12]), 0.0055, M.dark, 12); });
    { const c = []; for (let i = 0; i <= 24; i++) { const t = i / 24 * TAU; c.push(sideAt(-1.62 + 0.062 * Math.cos(t), 0.83 + 0.062 * Math.sin(t), 1, 0.005)); } B.line(c); }
    B.cyl([1.02, 0.93, 0.70], [0.93, 1.42, 0.735], 0.0032, 6, M.metal); [0.16, 0.24, 0.32].forEach((z) => [1, -1].forEach((s) => B.line([[1.06, topY(1.06) + 0.012 - z * z * 0.05, s * z], [1.18, topY(1.18) + 0.012 - z * z * 0.05, s * z]])));
    lineOn(B, [-0.70, -0.4, 0, 0.4, 0.70].map((z) => { const p = bodyAt(-1.60, 1, 1); return [p[0], p[1] + 0.006 - 0.03 * z * z, z]; }), 20); lineOn(B, [-0.72, -0.4, 0, 0.4, 0.72].map((z) => [bend(2.02, z / 0.85) + 0.02, topY(2.02) + 0.004 - 0.05 * z * z, z]), 24);
    lineOn(B, [-0.74, -0.4, 0, 0.4, 0.74].map((z) => { const p = bodyAt(0.93 - 0.08 * Math.abs(z), 1, 1); return [p[0], p[1] + 0.004 - 0.02 * z * z, z]; }), 20);
  });
  add('cabin', [-0.3, 1.1, 0], [0, 0.55, 0], 1, (B) => {
    const hole = (u, h) => { const p = cabRing(u, h), t = u * TAU, side = Math.abs(Math.sin(t)) > Math.abs(Math.cos(t)), a = (p[0] - cabR(h)) / (cabF(h) - cabR(h)), b = Math.abs(p[2] / cabW(h)), m = 0.010;
      return side ? h > 0.10 + m && h < 0.88 - m && ((a > 0.17 + 0.02 * h + m && a < 0.505 - m) || (a > 0.545 + m && a < 0.945 - m)) : Math.cos(t) > 0 ? h > 0.07 + m && h < 0.90 - m && b < 0.86 - m : h > 0.12 + m && h < 0.88 - m && b < 0.80 - m; };
    B.panel((u, v) => cabRing(u, v), 170, 40, M.paint, true, hole);
    // inside: seats, headrests, wheel, dashboard, seen through the glass
    [0.36, -0.36].forEach((z) => { const f = (x, y, q) => smin(block(x + (y - 0.95) * 0.28, y, q, [-0.16, 1.03, z], [0.055, 0.17, 0.21], 0.05), block(x + (y - 0.95) * 0.28, y, q, [-0.15, 1.265, z], [0.040, 0.055, 0.11], 0.035), 0.02); B.soft(f, [-0.42, 0.90, z - 0.25], [-0.04, 1.36, z + 0.25], 0.017, M.seat); });
    B.soft((x, y, z) => block(x + (y - 0.95) * 0.35, y, z, [-1.02, 1.0, 0], [0.07, 0.14, 0.56], 0.05), [-1.26, 0.88, -0.6], [-0.88, 1.17, 0.6], 0.021, M.seat);
    B.box([0.62, 0.965, 0], [0.24, 0.05, 1.20], M.dark); B.cyl([0.52, 0.95, -0.36], [0.40, 1.03, -0.36], 0.018, 8, M.dark); B.tube(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * TAU, c = 0.155 * Math.cos(t); return [0.39 + c * 0.45, 1.04 + c * 0.88, -0.36 + 0.155 * Math.sin(t)]; }), 0.012, M.dark, 40); B.box([0.20, 1.315, 0], [0.02, 0.05, 0.19], M.dark);
    B.panel((u, v) => { const p = cabRing(u, 1), k = 1 - v, c = (cabF(1) + cabR(1)) / 2; return [lerp(c, p[0], k), p[1] + 0.040 * (1 - k ** 3), p[2] * k]; }, 56, 7, M.paint, false);
    const pane = (fn, nu = 14) => { B.panel(fn, nu, 8, M.glass, false); const e = []; for (let i = 0; i <= nu; i++) e.push(fn(i / nu, 0)); for (let i = 1; i <= 8; i++) e.push(fn(1, i / 8)); for (let i = nu - 1; i >= 0; i--) e.push(fn(i / nu, 1)); for (let i = 7; i >= 0; i--) e.push(fn(0, i / 8)); B.line(e); B.tube(e, 0.0105, M.dark, 64); };
    [1, -1].forEach((s) => { pane((u, v) => cabSide(lerp(0.545, 0.945 - 0.0 * v, u), lerp(0.10, 0.88, v), s, 0.007)); pane((u, v) => cabSide(lerp(0.17 + 0.02 * v, 0.505, u), lerp(0.10, 0.88, v), s, 0.007)); });
    pane((u, v) => cabEnd(lerp(-0.86, 0.86, u), lerp(0.07, 0.90, v), 1, 0.010), 22); pane((u, v) => cabEnd(lerp(-0.80, 0.80, u), lerp(0.12, 0.88, v), -1, 0.010), 22);
    [1, -1].forEach((s) => { const f = (x, y, z) => egg(x, y, z, [0.66, 1.03, s * 0.93], [0.055, 0.062, 0.095]); B.soft(f, [0.58, 0.95, s * 0.93 - 0.11], [0.74, 1.11, s * 0.93 + 0.11], 0.014, M.paint); B.cyl([0.67, 0.985, s * 0.76], [0.66, 1.01, s * 0.87], 0.016, 8, M.dark); });
  });
  const nose = (z, y, o = 0) => [bend(X1, z / halfW(X1)) + 0.012 + o, y, z], tail = (z, y, o = 0) => [bend(X0, z / halfW(X0)) - 0.012 - o, y, z];
  add('front', [2.2, 0.55, 0], [0.55, 0, 0], 0.8, (B) => {
    [1, -1].forEach((s) => { const c = nose(s * 0.545, 0.590, 0.0); B.disk([c[0] - 0.01, c[1], c[2]], 'x', 0.092, 0.06, 32, M.metal); B.disk([c[0] + 0.024, c[1], c[2]], 'x', 0.074, 0.012, 32, M.lamp); B.circle([c[0] + 0.032, c[1], c[2]], 'x', 0.045, 24); B.circle([c[0] + 0.022, c[1], c[2]], 'x', 0.083, 36); for (let i = -5; i <= 5; i++) { const y = i * 0.0125, h = Math.sqrt(0.0052 - y * y); B.line([[c[0] + 0.0315, c[1] + h, c[2] + y], [c[0] + 0.0315, c[1] - h, c[2] + y]]); }
      B.tube([0.655, 0.70, 0.735].map((z) => nose(s * z, 0.585, 0.002)), 0.022, M.amber, 8); B.box(nose(s * 0.33, 0.425, 0.085), [0.03, 0.115, 0.035], M.metal); });
    B.box(nose(0, 0.425, 0.092), [0.012, 0.085, 0.34], M.white); { const c = nose(0, 0.425, 0.100), st = { L: [[0, 1], [0, 0], [1, 0]], I: [[0.5, 1], [0.5, 0]], V: [[0, 1], [0.5, 0], [1, 1]], N: [[0, 0], [0, 1], [1, 0], [1, 1]], K: [[0, 1], [0, 0], [0, 0.45], [1, 1], [0.35, 0.6], [1, 0]], 1: [[0.2, 0.8], [0.5, 1], [0.5, 0]], 4: [[0.8, 0], [0.8, 1], [0, 0.35], [1, 0.35]], 7: [[0, 1], [1, 1], [0.3, 0]] }; [...'LIVINK'.slice(0, 3), ' ', '1', '4', '7'].forEach((q, i) => { if (st[q]) B.line(st[q].map(([a, b]) => [c[0], c[1] - 0.026 + b * 0.052, c[2] + 0.135 - i * 0.042 - a * 0.026])); }); }   // LIV 147 B.disk(nose(0, 0.595, 0.032), 'x', 0.030, 0.014, 20, M.metal); for (let i = -9; i <= 9; i++) B.line([nose(i * 0.043, 0.528, 0.018), nose(i * 0.043, 0.652, 0.018)]);
    for (let i = 0; i < 3; i++) lineOn(B, [-0.35, 0, 0.35].map((z) => nose(z, 0.365 - i * 0.016, 0.006)), 12);
    B.panel((u, v) => nose(lerp(-0.41, 0.41, u), lerp(0.525, 0.655, v), 0.006), 16, 3, M.dark, false); for (let i = 0; i < 5; i++) B.tube([-0.41, -0.2, 0, 0.2, 0.41].map((z) => nose(z, 0.535 + i * 0.028, 0.014)), 0.006, M.metal, 16);
    B.tube([-0.80, -0.70, -0.4, 0, 0.4, 0.70, 0.80].map((z) => { const p = nose(z, 0.425, 0.045); return Math.abs(z) > 0.75 ? [p[0] - 0.12, p[1], Math.sign(z) * 0.815] : p; }), 0.040, M.metal, 40);
  });
  add('back', [-2.2, 0.6, 0], [-0.55, 0, 0], 0.8, (B) => {
    [1, -1].forEach((s) => B.panel((u, v) => tail(s * lerp(0.42, 0.70, u), lerp(0.655, 0.775, v), 0.010), 8, 3, M.red)); [1, -1].forEach((s) => { [0.475, 0.53, 0.60, 0.645].forEach((z) => B.line([tail(s * z, 0.658, 0.013), tail(s * z, 0.772, 0.013)])); B.panel((u, v) => tail(s * lerp(0.60, 0.645, u), lerp(0.66, 0.77, v), 0.012), 4, 3, M.amber, false); B.tube([0.42, 0.56, 0.70].map((z) => tail(s * z, 0.782, 0.010)), 0.005, M.metal, 10); B.box(tail(s * 0.33, 0.46, 0.085), [0.03, 0.115, 0.035], M.metal); }); B.box(tail(0, 0.685, 0.012), [0.010, 0.095, 0.38], M.white); B.cyl([-2.10, 0.30, 0.45], [-2.30, 0.29, 0.45], 0.026, 14, M.iron); B.disk(tail(0, 0.79, 0.012), 'x', 0.014, 0.012, 14, M.metal); lineOn(B, [[-0.62, 0.86], [-0.60, 0.815], [0, 0.812], [0.60, 0.815], [0.62, 0.86]].map(([z, y]) => tail(z, y, 0.006)), 26);
    B.tube([-0.80, -0.70, -0.4, 0, 0.4, 0.70, 0.80].map((z) => { const p = tail(z, 0.46, 0.045); return Math.abs(z) > 0.75 ? [p[0] + 0.10, p[1], Math.sign(z) * 0.815] : p; }), 0.040, M.metal, 40);
    B.line([[-0.5, 0.60], [0, 0.595], [0.5, 0.60]].map(([z, y]) => tail(z, y, 0.006)));
  });
  [['FL', WF, 1], ['FR', WF, -1], ['RL', WR, 1], ['RR', WR, -1]].forEach(([n, x, s]) => add('wheel' + n, [x, RW, s * 0.78], [0, 0, s * 0.45], 0.8, (B) => {
    const z = s * 0.78, pr = [[0.215, -0.095], [0.300, -0.098], [0.328, -0.078], [RW, -0.045], [RW, 0.045], [0.328, 0.078], [0.300, 0.098], [0.215, 0.095]].map((p) => new THREE.Vector2(p[0], p[1]));
    const t = B.mesh(new THREE.LatheGeometry(pr, 48).rotateX(Math.PI / 2), M.tyre, [x, RW, z]); t.userData.soft = true; t.userData.hull = true;
    B.ring([x, RW, z + s * 0.055], 'z', 0.222, 0.190, 0.075, M.metal, 40); B.disk([x, RW, z + s * 0.02], 'z', 0.20, 0.03, 32, M.dark);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; B.beam([x + 0.03 * Math.cos(a), RW + 0.03 * Math.sin(a), z + s * 0.062], [x + 0.195 * Math.cos(a), RW + 0.195 * Math.sin(a), z + s * 0.062], 0.026, 0.026, M.metal); }
    B.disk([x, RW, z + s * 0.075], 'z', 0.050, 0.03, 24, M.metal); [0.275, 0.262].forEach((r) => B.circle([x, RW, z + s * 0.0985], 'z', r, 44));
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; B.disk([x + 0.030 * Math.cos(a), RW + 0.030 * Math.sin(a), z + s * 0.092], 'z', 0.0075, 0.008, 6, M.iron); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, c = Math.cos(a), q = Math.sin(a); B.line([[x + 0.336 * c, RW + 0.336 * q, z + s * 0.045], [x + 0.329 * c, RW + 0.329 * q, z + s * 0.079]]); if (i % 3 === 0) B.line([[x + 0.268 * c, RW + 0.268 * q, z + s * 0.0985], [x + 0.283 * c, RW + 0.283 * q, z + s * 0.0985]]); [-0.03, 0, 0.03].forEach((o) => i % 2 && B.line([[x + 0.3365 * c, RW + 0.3365 * q, z + o - 0.01], [x + 0.3365 * Math.cos(a + 0.05), RW + 0.3365 * Math.sin(a + 0.05), z + o + 0.01]])); }
    B.disk([x, RW, z + s * 0.035], 'z', 0.135, 0.012, 32, M.iron); B.ring([x, RW, z + s * 0.092], 'z', 0.216, 0.204, 0.010, M.metal, 44);
  }, { wheel: x === WF ? 2 : 1 }));
  return D;
};
function carKin(mc, S) {
  const st = 0.22 * Math.sin(S.phase * 0.22) * S.run, bob = 0.006 * Math.sin(S.phase * 2.3) * S.run;
  mc.parts.forEach((p) => { if (p.wheel) p.kQuat.setFromEuler(new THREE.Euler(0, p.wheel === 2 ? st : 0, 0)).multiply(qT.setFromEuler(qE.set(0, 0, -S.phase * 1.6))); else if (p.id !== 'under') { p.kPos.y += bob; p.kQuat.setFromEuler(qE.set(0.010 * Math.sin(S.phase * 1.1) * S.run, 0, 0.004 * Math.sin(S.phase * 1.7) * S.run)); if (p.id !== 'body') p.kPos.copy(p.base).sub(mc.byId.body.base).applyQuaternion(p.kQuat).add(mc.byId.body.base).add(vT.set(0, bob, 0)); } });
}
/* ==================== END OF CAR ==================== */
