/* ==================== ASSET 1: A PERSON (metres, 1.80 tall, facing +z) ==================== */
// The head is written round the point between the eyes: x across, y up from eye level, z forward. Sizes are average adult measurements.
const EYE_Y = 1.685, EYE_R = 0.0142, EYE_IN = [0.0322, 0, 0.0655], EYE_AT = [0.0322, 0, 0.0750];
const headForm = (x, y, z) => {
  const ax = Math.sqrt(x * x + 0.000012);
  let d = egg(ax, y, z, [0, 0.030, -0.012], [0.0755, 0.085, 0.092]);                                       // skull
  d = smin(d, egg(ax, y, z, [0, 0.036, 0.024], [0.060, 0.050, 0.0655]), 0.045);                             // forehead
  d = smin(d, egg(ax, y, z, [0, -0.045, 0.024], [0.0590, 0.066, 0.0600]), 0.050);                           // the soft mass of the face
  d = smin(d, limb(ax, y, z, [0.0455, -0.062, 0.006], [0.016, -0.101, 0.056], 0.0150, 0.0145), 0.040);      // jaw, rounded
  d = smin(d, egg(ax, y, z, [0, -0.1015, 0.0650], [0.0215, 0.0155, 0.0165]), 0.026);                        // chin
  d = smin(d, egg(ax, y, z, [0.043, -0.026, 0.050], [0.0225, 0.020, 0.0200]), 0.040);                       // cheek
  d = smin(d, limb(ax, y, z, [0.006, 0.0150, 0.0835], [0.043, 0.0160, 0.0640], 0.0070, 0.0075), 0.026);     // brow
  d = smax(d, -egg(ax, y, z, [0.0320, -0.001, 0.0975], [0.0235, 0.0135, 0.0185]), 0.018);                   // eye hollow, shallow
  d = smin(d, egg(ax, y, z, [0, -0.0690, 0.0740], [0.0270, 0.0210, 0.0150]), 0.022);                        // round the teeth
  return d;
};
const noseForm = (ax, y, z) => { let d = limb(ax, y, z, [0, 0.006, 0.0845], [0, -0.030, 0.1045], 0.0054, 0.0078);
  d = smin(d, egg(ax, y, z, [0, -0.0355, 0.1070], [0.0096, 0.0088, 0.0098]), 0.008); return smin(d, egg(ax, y, z, [0.0122, -0.0405, 0.0935], [0.0056, 0.0062, 0.0088]), 0.0090); };
const lidOpen = (ax, y) => { const u = clamp((ax - 0.0172) / 0.0305), mid = -0.0010 + 0.0016 * u, up = 0.0084 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.80))), 0.72), lo = 0.0056 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 1.15))), 0.85); return (y > mid ? (y - mid) - up : (mid - y) - lo) + 0.0016 + 0.5 * Math.max(0, Math.abs(ax - 0.0324) - 0.0135); };   // under 0 = inside the almond
const lips = (ax, y, z) => [smin(limb(ax, y, z, [0.0040, -0.0702, 0.0896], [0.0262, -0.0753, 0.0764], 0.0046, 0.0014), limb(ax, y, z, [0, -0.0722, 0.0904], [0.013, -0.0732, 0.0871], 0.0038, 0.0034), 0.004), limb(ax, y, z, [0, -0.0820, 0.0880], [0.0250, -0.0766, 0.0769], 0.0056, 0.0014)];
function faceOnly(x, y, z) {
  const ax = Math.sqrt(x * x + 0.000004); let d = headForm(x, y, z);
  if (z > 0.03 && y < 0.05 && y > -0.12) {
    d = smin(d, noseForm(ax, y, z), 0.0125);
    d = smax(d, -egg(ax, y, z, [0.0068, -0.0485, 0.0985], [0.0030, 0.0040, 0.0056]), 0.003);                 // nostril
    const [upper, lower] = lips(ax, y, z);
    d = Math.min(smin(d, upper, 0.0070), smin(d, lower, 0.0070));                                              // two lips that touch, with a real crease between
    d = smax(smin(d, ball(ax, y, z, EYE_IN, EYE_R + 0.0017), 0.0045), -Math.max(lidOpen(ax, y) * 0.8, 0.066 - z), 0.0014);   // eyelids lie on the eyeball, opened by an almond
  }
  if (ax > 0.055) { const ey = y + 0.012, ez = z + 0.012 + ey * 0.22;                                        // ear, leaning back a little
    let e = egg(ax, ey, ez, [0.0790, 0, 0], [0.0085, 0.0310, 0.0180]); e = smax(e, -egg(ax, ey, ez, [0.0885, 0.004, 0.003], [0.0075, 0.0200, 0.0105]), 0.004); e = smin(e, egg(ax, ey, ez, [0.0785, -0.0255, 0.0045], [0.0050, 0.0080, 0.0075]), 0.004);
    d = smin(d, e, 0.007); }
  return d;
}
// ---- NECK, cut from measured slices of an average man of 1.80 m: [height from eye level, half width, back, front]
const NECK = [[-0.225, 0.0700, -0.1010, 0.0260], [-0.185, 0.0640, -0.0930, 0.0265], [-0.165, 0.0612, -0.0880, 0.0320], [-0.145, 0.0600, -0.0830, 0.0380], [-0.125, 0.0620, -0.0790, 0.0430], [-0.105, 0.0585, -0.0770, 0.0400], [-0.085, 0.0580, -0.0760, 0.0350], [-0.065, 0.0590, -0.0765, 0.0300], [-0.045, 0.0610, -0.0800, 0.0250], [-0.020, 0.0630, -0.0850, 0.0200]];
const slice = (Y) => { let i = 0; while (i < NECK.length - 2 && NECK[i + 1][0] < Y) i++; const a = NECK[i], b = NECK[i + 1], t = clamp((Y - a[0]) / (b[0] - a[0])); return [1, 2, 3].map((k) => lerp(a[k], b[k], t)); };
const column = (ax, y, z) => { const [w, b, f] = slice(y), c = (b + f) / 2, h = (f - b) / 2; return (Math.pow(Math.pow(ax / w, 2.25) + Math.pow(Math.abs(z - c) / h, 2.25), 1 / 2.25) - 1) * Math.min(w, h) * 0.86; };
let NECK_LOW = 0;      /* 1: an open shirt or a T-shirt. The same neck, but its skin goes on down under the cloth */
function neckForm(ax, y, z) {
  let d = smax(column(ax, y, z), y + 0.022, 0.020);
  d = smin(d, limb(ax, y, z, [0.034, -0.158, -0.056], [0.160, -0.224, -0.040], 0.0120, 0.0250), 0.026);                    // the muscle that runs from neck to shoulder
  d = smin(d, limb(ax, y, z, [0.0570, -0.050, -0.026], [0.0130, -0.210, 0.0240], 0.0062, 0.0058), 0.016);                 // the cord from behind the ear to the breastbone, only a hint
  d = smin(d, egg(ax, y, z, [0, -0.1300, 0.0415], [0.0085, 0.0110, 0.0080]), 0.014);                                      // Adam's apple
  d = smin(d, limb(ax, y, z, [0.0140, -0.222, 0.0220], [0.1300, -0.204, -0.0060], 0.0065, 0.0060), 0.020); d = smax(d, ax - 0.083 - 0.050 * NECK_LOW - 0.6 * Math.max(0, y + 0.105), 0.008); if (NECK_LOW && y < -0.13) d = smin(d, bustForm(ax, y + EYE_Y, z) + 0.0100, 0.016);      /* collarbones, upper chest and the slope of the shoulder: real skin, 1 cm under every open shirt */
  return smax(d, (NECK_LOW ? -0.252 : -0.146 - 0.115 * ss(-0.030, 0.012, z)) - y, 0.006); }      /* behind and beside, the skin ends just inside the collar: what is not there cannot poke through */
         // collar bone
const fwd = (z) => 0.0095 * ss(-0.010, 0.050, z);                                                                         // the face sits this much further forward than the first model: read off the same slices
const faceShape = (x, y, z) => smin(faceOnly(x, y, z - fwd(z)), neckForm(Math.sqrt(x * x + 0.000012), y, z), 0.016);
const hairLine = (() => { const k = [[-0.11, -0.088], [-0.075, -0.082], [-0.045, -0.052], [-0.018, -0.030], [0.006, -0.028], [0.020, -0.020], [0.030, 0.026], [0.050, 0.052], [0.072, 0.066], [0.10, 0.068]]; return (z) => { let i = 0; while (i < k.length - 2 && k[i + 1][0] < z) i++; const t = clamp((z - k[i][0]) / (k[i + 1][0] - k[i][0])); return lerp(k[i][1], k[i + 1][1], t * t * (3 - 2 * t)); }; })();
function hairForm(x, y, z) { z -= fwd(z);
  const ax = Math.abs(x), top = ss(0.040, 0.090, y), a = Math.atan2(x + 0.055, z + 0.060);
  const comb = top * (0.0013 * Math.sin(a * 41 + y * 35) + 0.0010 * Math.sin(a * 67 - z * 40 + x * 30)) + 0.0004 * Math.sin(x * 600 + z * 500) * Math.sin(y * 420);   // locks combed over on top, cropped at the sides
  let d = egg(ax, y, z, [0, 0.030, -0.013], [0.0780, 0.0880, 0.0950]);
  d = smin(d, egg(x, y, z, [0.002, 0.070, -0.006], [0.0670, 0.0540, 0.0820]), 0.034);
  d = smin(d, limb(x, y, z, [-0.034, 0.087, 0.046], [0.038, 0.098, 0.036], 0.0190, 0.0215), 0.040) + comb;     // lifted off the forehead
  const line = hairLine(z) + 0.011 * Math.exp(-(((ax - 0.046) / 0.013) ** 2)) * ss(0.030, 0.055, z);          // higher at the temples
  const fr = ss(0.040, 0.060, z);                                                                            // the front edge is made of locks, not a ruler line
  d = smax(d, (line - y) * 0.8 + 0.0010 * Math.sin(x * 380 + z * 260) + fr * (0.0030 * Math.sin(x * 150 + 0.6) + 0.0022 * Math.sin(x * 262 + 2.0) - 0.002), lerp(0.010, 0.004, fr));
  return smax(d, -egg(ax, y + 0.012, z + 0.010, [0.086, 0, 0], [0.022, 0.040, 0.026]), 0.006);
}
const browForm = (x, y, z) => { const ax = Math.abs(x), u = clamp((ax - 0.0125) / 0.0385), cy = 0.0185 + 0.0070 * Math.sin(Math.min(1, u * 1.35) * 1.75) - 0.0050 * u * u, h = lerp(0.0034, 0.0011, u); return Math.max(faceShape(x, y, z) - 0.0007, Math.hypot(Math.max(0, Math.abs(ax - 0.0318) - 0.0185), y - cy) - h); };
/* ---------- the body. Bones are listed where they sit when he stands with his arms hanging ---------- */
const HIP_J = [0.092, 0.930, -0.004], KNEE_Y = 0.505, ANK_Y = 0.090, SHO = [0.180, 1.432, -0.014], ELB = 0.300, WRI = 0.560, OUT_A = 0.66, OUT_L = 0.17;   // OUT: how far arms and legs are held out while the cloth is cut, so sleeves and legs never melt into the body
const BONES = (() => { const b = { hips: [0, 0.965, -0.004], spine: [0, 1.085, -0.012], chest: [0, 1.235, -0.016], neck: [0, 1.490, -0.040], head: [0, 1.592, -0.018], jaw: [0, EYE_Y - 0.040, 0.004] };
  [['L', 1], ['R', -1]].forEach(([n, s]) => Object.assign(b, { ['clav' + n]: [s * 0.030, 1.445, -0.012], ['arm' + n]: [s * SHO[0], SHO[1], SHO[2]], ['fore' + n]: [s * SHO[0], SHO[1] - ELB, SHO[2]], ['hand' + n]: [s * SHO[0], SHO[1] - WRI, SHO[2]], ['fing' + n]: [s * (SHO[0] + 0.003), SHO[1] - WRI - 0.097, SHO[2] + 0.0145], ['tips' + n]: [s * (SHO[0] + 0.001), SHO[1] - WRI - 0.135, SHO[2] + 0.0148], ['ind' + n]: [s * (SHO[0] + 0.003), SHO[1] - WRI - 0.094, SHO[2] + 0.034], ['indt' + n]: [s * (SHO[0] - 0.003), SHO[1] - WRI - 0.126, SHO[2] + 0.034], ['tipe' + n]: [s * (SHO[0] - 0.007), SHO[1] - WRI - 0.158, SHO[2] + 0.0150], ['inde' + n]: [s * (SHO[0] - 0.006), SHO[1] - WRI - 0.149, SHO[2] + 0.035], ['ring' + n]: [s * (SHO[0] + 0.003), SHO[1] - WRI - 0.095, SHO[2] - 0.0050], ['rint' + n]: [s * (SHO[0] + 0.001), SHO[1] - WRI - 0.130, SHO[2] - 0.0052], ['rine' + n]: [s * (SHO[0] - 0.005), SHO[1] - WRI - 0.152, SHO[2] - 0.0054], ['pink' + n]: [s * (SHO[0] + 0.003), SHO[1] - WRI - 0.088, SHO[2] - 0.0235], ['pint' + n]: [s * (SHO[0] + 0.001), SHO[1] - WRI - 0.116, SHO[2] - 0.0242], ['pine' + n]: [s * (SHO[0] - 0.004), SHO[1] - WRI - 0.133, SHO[2] - 0.0246], ['thut' + n]: [s * (SHO[0] - 0.0135), SHO[1] - WRI - 0.086, SHO[2] + 0.0545], ['thum' + n]: [s * (SHO[0] - 0.007), SHO[1] - WRI - 0.046, SHO[2] + 0.030],
    ['leg' + n]: [s * HIP_J[0], HIP_J[1], HIP_J[2]], ['shin' + n]: [s * HIP_J[0], KNEE_Y, 0.004], ['foot' + n]: [s * HIP_J[0], ANK_Y, -0.010], ['toe' + n]: [s * HIP_J[0], 0.018, 0.118],
    ['eye' + n]: [s * EYE_AT[0], EYE_Y, EYE_AT[2]], ['lid' + n]: [s * EYE_AT[0], EYE_Y, EYE_AT[2]], ['brow' + n]: [s * 0.030, EYE_Y + 0.018, 0.084], ['lipc' + n]: [s * 0.026, EYE_Y - 0.075, 0.085], ['browo' + n]: [s * 0.044, EYE_Y + 0.020, 0.074], ['cheek' + n]: [s * 0.036, EYE_Y - 0.032, 0.080], ['lipu' + n]: [s * 0.010, EYE_Y - 0.069, 0.095], ['lipd' + n]: [s * 0.010, EYE_Y - 0.084, 0.093] })); b.mane = [0, EYE_Y - 0.080, -0.050]; return b; })();
const about = (x, y, cx, cy, a) => { const c = Math.cos(a), n = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * n, cy + dx * n + dy * c]; };
const hang = (ax, y) => about(ax, y, SHO[0], SHO[1], -OUT_A), stand = (ax, y) => about(ax, y, HIP_J[0], HIP_J[1], -OUT_L);      // from held out to hanging, on his left side
const bump = (v, at, w) => Math.exp(-(((v - at) / w) ** 2));
/* the shapes, written with arms hanging and legs straight, then measured in the held-out pose */
const sleeve = (x, y, z) => { const a = SHO[1] - y; let d = smin(limb(x, y, z, [0.180, 1.436, -0.014], [0.181, 1.135, -0.016], 0.0635, 0.0500), limb(x, y, z, [0.181, 1.140, -0.016], [0.180, 0.895, -0.012], 0.0510, 0.0385), 0.018);
  d += 0.0030 * Math.sin(y * 88 + z * 46) * bump(y, 1.165, 0.055) * ss(-0.05, 0.03, z) + 0.0022 * Math.sin(y * 74 - z * 60 + x * 40) * bump(y, 1.30, 0.06) + 0.0026 * Math.sin(y * 120 + z * 30) * bump(y, 0.935, 0.030);
  d -= 0.0030 * (ss(0.914, 0.908, y) - ss(0.880, 0.874, y)); return smax(d, 0.880 - y, 0.006); };
function jacketForm(x, y, z) {
  const s = x < 0 ? -1 : 1, ax = Math.sqrt(x * x + 0.00002);
  let d = smin(egg(ax, y, z, [0, 1.330, -0.022], [0.171, 0.200, 0.1140]), limb(ax, y, z, [0.056, 1.510, -0.048], [0.156, 1.442, -0.022], 0.0500, 0.0580), 0.050);     // ribs, shoulders sloping from the neck
  d = smin(d, egg(ax, y, z, [0.070, 1.350, 0.026], [0.082, 0.070, 0.0600]), 0.060);                                            // chest
  d = smin(d, smax(egg(ax, y, z, [0, 1.030, -0.024], [0.1720, 0.400, 0.1200]), 0.925 - y, 0.012), 0.060);
  d += 0.0036 * Math.sin(y * 62 + ax * 30 - z * 14) * bump(y, 1.085, 0.060) + 0.0022 * Math.sin(y * 48 - ax * 52) * bump(y, 1.19, 0.05) - 0.0040 * bump(y, 0.985, 0.006) + 0.0016 * Math.sin(Math.atan2(z, x) * 26) * bump(y, 0.955, 0.028);
  if (ax > 0.09) { const [hx, hy] = hang(ax, y); d = smin(d, sleeve(hx, hy, z), 0.042); }
  if (y > 1.45) { const Y = y - EYE_Y, c = column(ax, Math.max(Y, -0.142), z); d = smin(d, smax(c - 0.0118, Y + 0.150, 0.006), 0.022); d = smax(d, -(c - 0.0058 + 0.06 * ss(-0.150, -0.176, Y)), 0.002); }      /* the cloth rises to the foot of the collar and ends inside its thickness: no gap, and nothing lies on top of the other */
  return smax(d, -Math.max(ax - Math.max(0, (y - 1.415) * 0.40), 0.012 - z), 0.006);                                             // open at the neck
}
const collarForm = (x, y, z) => { const ax = Math.sqrt(x * x + 0.00002), Y = y - EYE_Y, top = -0.121 - 0.20 * Math.max(-0.045, z + 0.03), out = 0.0125 - 0.26 * Math.max(0, -0.158 - Y);      // a stand-up collar: the neck's own shape, 1 cm further out
  const d = smax(Math.abs(column(ax, Math.max(Y, -0.142), z) - out * 0.86) - 0.0050, Math.max(Y - top, -0.200 - Y), 0.004); return smax(d, -Math.max(ax - Math.max(0, (y - 1.415) * 0.40), 0.012 - z), 0.004); };
const teeForm = (x, y, z) => smax(smin(egg(x, y, z, [0, 1.36, -0.014], [0.095, 0.120, 0.0960]), limb(Math.abs(x), y, z, [0, 1.38, -0.026], [0, 1.50, -0.034], 0.074, 0.072), 0.03), y - 1.492 + 0.25 * Math.max(0, z), 0.006);
const legForm = (x, y, z) => { let d = smin(limb(x, y, z, [0.092, 0.925, -0.012], [0.092, 0.520, -0.002], 0.0850, 0.0570), limb(x, y, z, [0.092, 0.520, -0.002], [0.092, 0.075, -0.016], 0.0570, 0.0500), 0.020);
  d -= 0.0080 * bump(y, 0.385, 0.085) * ss(0.02, -0.04, z);
  d += 0.0034 * Math.sin(y * 82 - z * 44) * bump(y, 0.485, 0.050) + 0.0040 * Math.sin(y * 96 + z * 34 + x * 20) * bump(y, 0.140, 0.045) + 0.0026 * Math.sin(y * 66 - x * 70) * bump(y, 0.835, 0.05) + 0.0016 * Math.sin(y * 40 + z * 60) * bump(y, 0.66, 0.10);
  d -= 0.0016 * ss(0.012, 0.004, Math.abs(z - 0.066 - 0.012 * ss(0.5, 0.9, y)) ) * 0; return smax(d, 0.062 - y, 0.005); };
function pantsForm(x, y, z) { const ax = Math.sqrt(x * x + 0.00002); let d = smax(egg(ax, y, z, [0, 0.955, -0.018], [0.1540, 0.130, 0.0980]), y - 1.035, 0.008);
  d = smin(d, egg(ax, y, z, [0.070, 0.905, -0.050], [0.078, 0.080, 0.0650]), 0.040); const [hx, hy] = stand(ax, y); return smin(d, legForm(hx, hy, z), 0.032); }
const beltForm = (x, y, z) => Math.max(Math.abs(pantsForm(x, y, z) - 0.002) - 0.005, Math.abs(y - 0.992) - 0.017);
// a shoe, 0.29 long: outline from above, then height along its length
const lastW = (z) => { const k = clamp((z + 0.088) / 0.290); return (0.0315 + 0.0165 * ss(0.30, 0.70, k)) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * k - 1), 4.2)), 0.42); }, lastX = (z) => 0.092 + 0.006 * ss(-0.02, 0.10, z) - 0.007 * ss(0.12, 0.20, z);
const lastH = (z) => 0.108 - 0.052 * ss(-0.005, 0.105, z) - 0.010 * ss(0.10, 0.17, z);
const shoeForm = (x, y, z) => { const w = Math.max(0.004, lastW(z)), h = lastH(z) * Math.pow(Math.max(0.02, 1 - Math.pow(clamp((z - 0.120) / 0.082), 2.4)), 0.5) * Math.pow(Math.max(0.02, 1 - Math.pow(clamp((-0.050 - z) / 0.040), 2.6)), 0.5), q = Math.hypot((x - lastX(z)) / w, Math.max(0, y - 0.024) / Math.max(0.01, h - 0.018)); return smax(Math.max((q - 1) * Math.min(w, h) * 0.62, z - 0.203, -0.089 - z), 0.024 - y, 0.003); };
const soleForm = (x, y, z) => { const spring = 0.010 * ss(0.13, 0.20, z), w = lastW(z / 1.02) + 0.0042; return smax((Math.abs(x - lastX(z)) - w) * 0.6, Math.abs(y - 0.0145 - spring) - 0.0140 + 0.004 * ss(0.030, 0.045, z) * ss(0.075, 0.060, z) * (y < 0.012 ? 1 : 0), 0.004); };
/* the hand: a palm, a thumb and four separate fingers. Never one lump: fingers that touch melt together and tear when the hand closes.
   Hanging, palm towards the leg, thumb forward. Each finger: [place across the hand, length, where the knuckle is, thickness] */
const FBONES = [['ind', 'indt', 'inde', 0.094, 0.1265, 0.1485], ['fing', 'tips', 'tipe', 0.097, 0.135, 0.158], ['ring', 'rint', 'rine', 0.095, 0.130, 0.152], ['pink', 'pint', 'pine', 0.088, 0.116, 0.133]];
const FINGERS = [[0.0310, 0.071, -0.094, 0.0087], [0.0108, 0.080, -0.098, 0.0089], [-0.0090, 0.074, -0.096, 0.0084], [-0.0275, 0.058, -0.089, 0.0074]], inHand = (x, y, z) => [x - 0.180, y - (SHO[1] - WRI), z + 0.014];
function palmForm(x, y, z) { const [X, Y, Z] = inHand(x, y, z); let d = limb(X, Y, Z, [0, 0.040, 0], [0, -0.022, 0.002], 0.0245, 0.0235); d = smin(d, egg(X, Y, Z, [0.001, -0.058, 0.0035], [0.0140, 0.047, 0.0400]), 0.018);
  FINGERS.forEach(([o, , y0, r]) => { d = smin(d, ball(X, Y, Z, [0.0035, y0 + 0.004, 0.004 + o * 0.97], r + 0.0006), 0.008); });                                      // knuckles
  return smin(d, limb(X, Y, Z, [-0.004, -0.022, 0.022], [-0.008, -0.050, 0.035], 0.0135, 0.0120), 0.016); }                                                            // ball of the thumb
const fingerForm = (i) => (x, y, z) => { const [X, Y, Z] = inHand(x, y, z), [o, l, y0, r] = FINGERS[i], a = 0.004 + o, sp = o * 0.05, p = [[0.003, y0 + 0.012, a], [0.0035, y0 - 0.002, a], [0.0020, y0 - l * 0.46, a + sp * 0.5], [-0.0010, y0 - l * 0.76, a + sp * 0.8], [-0.0045, y0 - l * 0.965, a + sp]];
  return smin(smin(smin(limb(X, Y, Z, p[0], p[1], r * 0.9, r), limb(X, Y, Z, p[1], p[2], r, r * 0.93), 0.002), limb(X, Y, Z, p[2], p[3], r * 0.95, r * 0.86), 0.003), limb(X, Y, Z, p[3], p[4], r * 0.87, r * 0.74), 0.003); };
const thumbForm = (x, y, z) => { const [X, Y, Z] = inHand(x, y, z); return smin(smin(limb(X, Y, Z, [-0.005, -0.034, 0.028], [-0.010, -0.060, 0.043], 0.0125, 0.0108), limb(X, Y, Z, [-0.010, -0.060, 0.043], [-0.0135, -0.086, 0.0545], 0.0105, 0.0096), 0.004), limb(X, Y, Z, [-0.0135, -0.086, 0.0545], [-0.0165, -0.108, 0.0600], 0.0098, 0.0076), 0.003); };
const handAll = (x, y, z) => { let d = Math.min(palmForm(x, y, z), thumbForm(x, y, z)); for (let i = 0; i < 4; i++) d = Math.min(d, fingerForm(i)(x, y, z)); return d; };

/* ---------- which bones pull each point of cloth or skin, and how much ---------- */
const MOUTH_W = 0.0262, mouthLine = (ax) => -0.0762 + 0.0010 * Math.min(1, ax / MOUTH_W);
/* cut the skin along the line between the lips. Paint on stretched skin gives jagged teeth; a real cut opens cleanly, with real teeth behind it */
function slit(mesh) { const g = mesh.geometry, P = Array.from(g.attributes.position.array), N = Array.from(g.attributes.normal.array), I = g.index.array, out = [], cut = new Map(), side = (i) => P[i * 3 + 1] - EYE_Y - mouthLine(Math.abs(P[i * 3])) >= 0;
  const cross = (a, b) => { if (side(a) === side(b)) return null; const lo = Math.min(a, b), hi = Math.max(a, b), key = lo * 1e6 + hi; if (cut.has(key)) return cut.get(key); let u = 0, v = 1; const at = (t, k) => lerp(P[lo * 3 + k], P[hi * 3 + k], t), s0 = side(lo); for (let i = 0; i < 24; i++) { const m = (u + v) / 2; if ((at(m, 1) - EYE_Y - mouthLine(Math.abs(at(m, 0))) >= 0) === s0) u = m; else v = m; }
    let r = null; if (Math.abs(at(u, 0)) < MOUTH_W + 0.0015 && at(u, 2) > 0.05) { r = []; for (const o of [2e-5, -2e-5]) { r.push(P.length / 3); P.push(at(u, 0), EYE_Y + mouthLine(Math.abs(at(u, 0))) + o, at(u, 2)); N.push(...[0, 1, 2].map((k) => lerp(N[lo * 3 + k], N[hi * 3 + k], u))); } } cut.set(key, r); return r; };      /* [upper copy, lower copy] */
  for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]], c = [0, 1, 2].map((k) => cross(t[k], t[(k + 1) % 3])), n = c.filter(Boolean).length; if (!n) { out.push(...t); continue; }
    if (n === 1) { const k = c.findIndex(Boolean), a = t[k], b = t[(k + 1) % 3], d = t[(k + 2) % 3]; out.push(a, c[k][side(a) ? 0 : 1], d, c[k][side(b) ? 0 : 1], b, d); continue; }
    const k = c.findIndex((e) => !e), a = t[(k + 2) % 3], b = t[k], d = t[(k + 1) % 3], ca = c[(k + 2) % 3], cd = c[(k + 1) % 3], A = side(a) ? 0 : 1, B = 1 - A; out.push(a, ca[A], cd[A], b, d, cd[B], b, cd[B], ca[B]); }      /* a stands alone on its side; b and d are on the other */
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(out); return mesh; }
const blendAt = {
  jacket(x, y, z) { const s = x < 0 ? 'R' : 'L', ax = Math.abs(x), dx = Math.sin(OUT_A), dy = -Math.cos(OUT_A), a = (ax - SHO[0]) * dx + (y - SHO[1]) * dy, side = Math.abs((ax - SHO[0]) * -dy + (y - SHO[1]) * dx);
    const arm = ss(-0.060, 0.085, a) * (1 - ss(0.080, 0.130, side)) * lerp(1, ss(0.150, 0.262, ax), ss(1.440, 1.350, y)), fore = ss(-0.052, 0.052, a - ELB), rest = 1 - arm, cl = ss(0.078, 0.160, ax) * ss(1.34, 1.45, y) * 0.75, up = ss(1.15, 1.31, y), low = 1 - ss(0.985, 1.150, y), nk = ss(1.53, 1.60, y) * (1 - ss(0.085, 0.12, ax)) * 0.45;
    return [['arm' + s, arm * (1 - fore)], ['fore' + s, arm * fore], ['clav' + s, rest * cl], ['neck', rest * nk], ['chest', rest * (1 - cl - nk) * up], ['spine', rest * (1 - cl - nk) * (1 - up) * (1 - low)], ['hips', rest * (1 - cl - nk) * (1 - up) * low]]; },
  /* a shirt or jacket: below the waist it lies on the trousers, so there it must move exactly as they do */
  shirt(x, y, z) { const J = blendAt.jacket(x, y, z), h = J[6], t = ss(1.030, 0.955, y) * h[1]; if (t < 1e-4) return J; J[6] = [h[0], h[1] - t]; return [...J, ...blendAt.pants(x, y, z).map(([id, w]) => [id, w * t])]; },
  pants(x, y, z) { const ax = Math.abs(x), dx = Math.sin(OUT_L), dy = -Math.cos(OUT_L), a = (ax - HIP_J[0]) * dx + (y - HIP_J[1]) * dy, t = ss(-0.055, 0.095, a), l = ss(-0.035, 0.035, x), sh = ss(-0.062, 0.062, a - (HIP_J[1] - KNEE_Y)), ft = 0.35 * ss(0.79, 0.86, a);
    return [['hips', 1 - t], ['legL', t * l * (1 - sh)], ['legR', t * (1 - l) * (1 - sh)], ['shinL', t * l * sh * (1 - ft)], ['shinR', t * (1 - l) * sh * (1 - ft)], ['footL', t * l * ft], ['footR', t * (1 - l) * ft]]; },
  head(x, y, z) { const s = x < 0 ? 'R' : 'L', ax = Math.abs(x), Y = y - EYE_Y, jl = -0.050 - 0.030 * ss(-0.05, 0.02, z) - 0.075 * ss(0.036, 0.058, z), up = ss(jl - 0.055 * (1 - 0.72 * ss(0.036, 0.058, z)), jl + 0.022, Y), ch = 1 - ss(-0.172, -0.096, Y),      /* jl: the line of the jaw. Above it everything is hard skull and moves with the head; chin and throat are told apart by how far forward they are */
      front = ss(0.045, 0.065, z);
    /* the jaw. Above the mouth line nothing moves, below it everything does, and at the corners both sides move by the same half, so the cut closes there */
    const dm = Y - mouthLine(ax), open = Math.sqrt(Math.max(0, 1 - (ax / MOUTH_W) ** 2)), jw = up * ss(-0.140, -0.108, Y + 0.45 * Math.max(0, 0.03 - z)) * ss(-0.004, 0.035, z) * (dm < 0 ? lerp(1, lerp(0.45, 1, open), bump(dm, 0, 0.012)) : 0.45 * (1 - open) * bump(dm, 0, 0.014));
    /* face muscles: small bones, each pulls the skin near it */
    const side = 0.5 + 0.5 * Math.tanh(ax * 260), mu = dm >= 0 ? 1 : 0, lc = front * Math.min(1, 1.05 * bump(ax, 0.0262, 0.0115) * bump(dm, 0, 0.0125)), lu = mu * front * 0.95 * bump(ax, 0.007, 0.0135) * bump(dm, 0.004, 0.0090) * (1 - lc), ld = (1 - mu) * front * 0.95 * bump(ax, 0.007, 0.0135) * bump(dm, -0.006, 0.0095) * (1 - lc);
    const bi = front * bump(ax, 0.0165, 0.0135) * bump(Y, 0.0200, 0.0135) * side, bo = front * bump(ax, 0.0430, 0.0150) * bump(Y, 0.0210, 0.0125), ck = ss(0.035, 0.060, z) * bump(ax, 0.0390, 0.0190) * bump(Y, -0.0330, 0.0180) * 0.95, sum = Math.max(1, lc + lu + ld + bi + bo + ck), m = (lc + lu + ld + bi + bo + ck) / sum;
    return [['jaw', jw * (1 - m)], ['lipc' + s, up * lc / sum], ['lipu' + s, up * lu / sum], ['lipd' + s, up * ld / sum], ['brow' + s, up * bi / sum], ['browo' + s, up * bo / sum], ['cheek' + s, up * ck / sum], ['head', up * (1 - jw / Math.max(up, 1e-6)) * (1 - m)], ['neck', (1 - up) * (1 - ch)], ['chest', (1 - up) * ch]]; },
  hand(x, y, z) { const s = x < 0 ? 'R' : 'L', h = SHO[1] - WRI - y, Z = z - SHO[2], up = 1 - ss(-0.022, 0.010, h), X = Math.abs(x) - SHO[0];      // h: how far below the wrist
    const [a, b, c, k0, k1, k2] = FBONES[Z > 0.0250 ? 0 : Z > 0.0049 ? 1 : Z > -0.0143 ? 2 : 3], f = ss(k0 - 0.009, k0 + 0.009, h), t = ss(k1 - 0.0075, k1 + 0.0075, h), e = ss(k2 - 0.0065, k2 + 0.0065, h);      /* every finger has its own three bones, and bends where its own joints are */
    return [[a + s, f * (1 - t)], [b + s, f * t * (1 - e)], [c + s, f * t * e], ['hand' + s, (1 - f) * (1 - up)], ['fore' + s, (1 - f) * up]]; },
  thumb(x, y, z) { const s = x < 0 ? 'R' : 'L', h = SHO[1] - WRI - y, t = ss(0.032, 0.056, h), e = ss(0.079, 0.093, h); return [['thum' + s, t * (1 - e)], ['thut' + s, t * e], ['hand' + s, 1 - t]]; },
  shoe(x, y, z) { const s = x < 0 ? 'R' : 'L', t = ss(0.090, 0.140, z); return [['foot' + s, 1 - t], ['toe' + s, t]]; },
  chest: () => [['chest', 1]], hips: () => [['hips', 1]],
};
// cloth is cut with arms and legs held out; bring it back to hanging, so that this is the pose every bone starts from
function settle(kind, x, y, w) { const s = x < 0 ? -1 : 1, ax = Math.abs(x); let a = 0, c = null;
  if (kind === 'jacket' || kind === 'shirt') { a = -OUT_A * (w[0][1] + w[1][1]); c = SHO; } else if (kind === 'pants') { a = -OUT_L * (1 - w[0][1]) * Math.abs(2 * ss(-0.035, 0.035, x) - 1); c = HIP_J; }
  if (!a) return [x, y, 0]; const [hx, hy] = about(ax, y, c[0], c[1], a); return [hx * s, hy, a * s]; }

/* CLOTH. Each point of cloth knows: which swinging thing it belongs to and how much; which joint folds it and how much.
   things: 0 hem of the top, 1 and 2 sleeves, 3 and 4 trouser legs, 5 long hair, 6 skirt */
function clothAt(kind, x, y, z) { const l = x >= 0, ax = Math.abs(x);
  if (kind === 'jacket' || kind === 'shirt') { const arm = ss(0.132, 0.150, ax) * ss(1.46, 1.36, y); return ax > 0.128 && y < 1.40 ? [l ? 1 : 2, 0.55 * arm * ss(1.38, 1.22, y) * (1 - 0.75 * bump(y, 0.895, 0.03)), l ? 1 : 2, bump(y, SHO[1] - ELB, 0.070)] : [0, ss(1.17, 0.945, y), 0, 0.85 * bump(y, 1.06, 0.075)]; }
  if (kind === 'pants') return [l ? 3 : 4, ss(0.50, 0.10, y) * (0.55 + 0.45 * ss(0.03, -0.04, z)), l ? 3 : 4, Math.max(bump(y, KNEE_Y, 0.075), 0.7 * bump(y, 0.885, 0.045) * ss(0, 0.05, z))];
  if (kind === 'hairlong') { const d = ss(EYE_Y - 0.03, EYE_Y - 0.20, y); return [5, d * d, 5, 0]; } if (kind === 'skirt') return [6, ss(0.98, 0.52, y) ** 1.3, 6, 0.5 * ss(0.95, 0.6, y)]; return [0, 0, 0, 0]; }
const PERSON_PARTS = () => {
  const D = [], add = (id, kind, nib, build) => D.push({ id, sys: id, kind, pivot: [0, 0, 0], explode: [0, 0, 0], nib, tilt: 0, build }), up = (f) => (x, y, z) => f(x, y - EYE_Y, z), sides = (fn) => [1, -1].forEach((s) => fn(s, s > 0 ? 'x' : '-x'));
  const J = jacketForm, P = pantsForm, out = (x, y) => about(x, y, SHO[0], SHO[1], OUT_A), outL = (x, y) => about(x, y, HIP_J[0], HIP_J[1], OUT_L);
  // a pen line on a sleeve or trouser leg, given as if it hung straight: [across, height]
  const onArm = (B, s, v, pts, n, st) => B[st ? 'stitch' : 'pen'](J, v, pts.map(([x, y]) => { const [a, b] = out(x, y); return [s * a, b]; }), n), onLeg = (B, s, v, pts, n, st) => B[st ? 'stitch' : 'pen'](P, v, pts.map(([x, y]) => { const [a, b] = outL(x, y); return [s * a, b]; }), n);
  add('trousers', 'pants', 0.8, (B) => {
    B.soft(P, [-0.36, 0.03, -0.17], [0.36, 1.045, 0.16], 0.0118, M.pants);
    B.pen(P, 'z', [[0, 0.965], [0.004, 0.86]]); B.stitch(P, 'z', [[0.018, 0.965], [0.021, 0.90], [0.005, 0.862]], 12);
    sides((s) => { B.pen(P, 'z', [[s * 0.078, 0.968], [s * 0.104, 0.935], [s * 0.148, 0.912]]); B.stitch(P, 'z', [[s * 0.074, 0.962], [s * 0.100, 0.929], [s * 0.145, 0.905]], 12);
      B.pen(P, '-z', [[s * 0.036, 0.930], [s * 0.118, 0.930], [s * 0.115, 0.850], [s * 0.077, 0.832], [s * 0.040, 0.850], [s * 0.036, 0.930]], 40); B.stitch(P, '-z', [[s * 0.041, 0.922], [s * 0.113, 0.922]], 12);
      onLeg(B, s, 'z', [[0.088, 0.80], [0.090, 0.62], [0.092, 0.55]], 16); onLeg(B, s, 'z', [[0.092, 0.44], [0.092, 0.30], [0.092, 0.20]], 16);                          // the pressed crease
      onLeg(B, s, 'z', [[0.055, 0.535], [0.090, 0.520], [0.122, 0.532]], 10); onLeg(B, s, 'z', [[0.060, 0.478], [0.092, 0.468], [0.120, 0.482]], 10); onLeg(B, s, 'z', [[0.055, 0.168], [0.085, 0.150], [0.120, 0.160]], 10); onLeg(B, s, 'z', [[0.062, 0.128], [0.095, 0.112], [0.128, 0.124]], 10);
      onLeg(B, s, 'z', [[0.150, 0.86], [0.110, 0.835], [0.070, 0.842]], 10); onLeg(B, s, '-z', [[0.045, 0.80], [0.090, 0.788], [0.135, 0.80]], 10); onLeg(B, s, '-z', [[0.055, 0.530], [0.092, 0.512], [0.128, 0.526]], 10); onLeg(B, s, '-z', [[0.060, 0.490], [0.092, 0.478], [0.124, 0.488]], 10);
      onLeg(B, s, 'z', [[0.045, 0.074], [0.092, 0.073], [0.140, 0.074]], 14, true); });
    B.pen(P, '-z', [[0, 0.965], [0, 0.85]]); });
  add('jacket', 'shirt', 0.85, (B) => {
    B.soft(J, [-0.62, 0.90, -0.17], [0.62, 1.575, 0.17], 0.0106, M.jacket); B.soft(collarForm, [-0.140, 1.440, -0.155], [0.140, 1.58, 0.11], 0.0042, M.jacket);
    B.pen(J, 'z', [[0.002, 1.43], [0, 1.2], [0, 0.945]], 34); B.pen(J, 'z', [[0.007, 1.41], [0.006, 1.2], [0.006, 0.99]], 30); for (let i = 0; i < 44; i++) { const y = 1.412 - i * 0.0098; B.pen(J, 'z', [[-0.001, y], [0.0075, y - 0.002]], 2); }
    B.box([0.004, 1.392, touch(J, [0.004, 1.392, 1], [0, 0, -1])[2] + 0.004], [0.008, 0.026, 0.004], M.metal);
    sides((s, v) => {
      B.stitch(J, 'z', [[s * 0.016, 1.41], [s * 0.016, 1.2], [s * 0.016, 0.99]], 44);
      B.pen(J, 'z', [[s * 0.050, 1.335], [s * 0.112, 1.342], [s * 0.110, 1.305], [s * 0.082, 1.292], [s * 0.052, 1.300], [s * 0.050, 1.335]], 30); B.stitch(J, 'z', [[s * 0.055, 1.329], [s * 0.108, 1.336]], 9); B.disk(touch(J, [s * 0.082, 1.303, 1], [0, 0, -1]), 'z', 0.0052, 0.006, 14, M.metal);
      B.pen(J, 'z', [[s * 0.054, 1.30], [s * 0.055, 1.235], [s * 0.108, 1.238], [s * 0.111, 1.305]], 24);                                           // chest pocket
      B.pen(J, 'z', [[s * 0.128, 1.135], [s * 0.093, 1.055]]); B.pen(J, 'z', [[s * 0.135, 1.130], [s * 0.100, 1.050]]); B.stitch(J, 'z', [[s * 0.122, 1.135], [s * 0.087, 1.055]], 11);
      B.pen(J, 'z', [[s * 0.030, 1.410], [s * 0.09, 1.390], [s * 0.145, 1.376]]); B.stitch(J, 'z', [[s * 0.030, 1.404], [s * 0.09, 1.384], [s * 0.145, 1.370]], 18);
      B.pen(J, 'z', [[s * 0.143, 1.470], [s * 0.140, 1.40], [s * 0.139, 1.33]]); B.stitch(J, 'z', [[s * 0.137, 1.462], [s * 0.134, 1.40], [s * 0.133, 1.33]], 16); B.pen(J, '-z', [[s * 0.143, 1.470], [s * 0.140, 1.40], [s * 0.139, 1.33]]);
      [[0.13, 1.13, 0.05, 1.10], [0.12, 1.075, 0.03, 1.085], [0.115, 1.03, 0.04, 1.045], [0.125, 1.275, 0.085, 1.21]].forEach(([a, b, c, d]) => B.pen(J, 'z', [[s * a, b], [s * (a + c) / 2, (b + d) / 2 + 0.010], [s * c, d]], 10));
      B.pen(J, '-z', [[s * 0.15, 1.360], [s * 0.07, 1.347], [0, 1.344]]); B.stitch(J, '-z', [[s * 0.15, 1.354], [s * 0.07, 1.341], [0, 1.338]], 20); [[0.12, 1.21, 0.03, 1.13], [0.10, 1.05, 0.01, 1.07], [0.11, 1.12, 0.03, 1.09]].forEach(([a, b, c, d]) => B.pen(J, '-z', [[s * a, b], [s * (a + c) / 2, (b + d) / 2 + 0.008], [s * c, d]], 10));
      onArm(B, s, 'z', [[0.140, 1.190], [0.180, 1.176], [0.222, 1.188]], 10); onArm(B, s, 'z', [[0.145, 1.150], [0.185, 1.134], [0.225, 1.145]], 10); onArm(B, s, 'z', [[0.148, 1.112], [0.182, 1.102], [0.216, 1.112]], 10); onArm(B, s, 'z', [[0.236, 1.33], [0.200, 1.30], [0.165, 1.315]], 10);
      onArm(B, s, 'z', [[0.140, 0.912], [0.180, 0.910], [0.222, 0.912]], 14); onArm(B, s, 'z', [[0.141, 0.906], [0.180, 0.904], [0.221, 0.906]], 12, true); onArm(B, s, '-z', [[0.140, 0.912], [0.180, 0.910], [0.222, 0.912]], 14); onArm(B, s, '-z', [[0.180, 1.40], [0.181, 1.14], [0.180, 0.915]], 30); onArm(B, s, '-z', [[0.145, 1.15], [0.182, 1.165], [0.220, 1.15]], 10); });
    B.pen(J, '-z', [[0, 1.338], [0, 1.0]], 20); ['z', '-z'].forEach((v) => { B.pen(J, v, [[-0.150, 0.988], [0, 0.984], [0.150, 0.988]], 28); for (let i = -15; i <= 15; i++) B.pen(J, v, [[i * 0.0096, 0.980], [i * 0.0096, 0.945]], 3); });
  });
  add('tee', 'chest', 0.6, (B) => { B.soft(teeForm, [-0.14, 1.2, -0.14], [0.14, 1.53, 0.12], 0.010, M.shirt, false); B.pen(teeForm, 'z', [[-0.052, 1.482], [0, 1.468], [0.052, 1.482]], 14); });
  const F = up(faceShape), H = up(hairForm);
  add('head', 'head', 0.55, (B) => {
    slit(B.soft(F, [-0.140, NECK_LOW ? 1.425 : 1.455, NECK_LOW ? -0.150 : -0.125], [0.130, 1.815, 0.140], 0.0036, M.face)); B.soft(up(browForm), [-0.058, EYE_Y + 0.006, 0.055], [0.058, EYE_Y + 0.036, 0.108], 0.0019, M.hair, false);
    sides((s, v) => { const lid = [], low = []; for (let i = 0; i <= 14; i++) { const u = i / 14, ax = 0.0172 + 0.0305 * lerp(0.03, 0.97, u); let a = 0, b = 0.02; for (let k = 0; k < 22; k++) { const m = (a + b) / 2; if (lidOpen(ax, m) < 0) a = m; else b = m; } lid.push([s * ax, EYE_Y + a]); a = -0.02; b = 0; for (let k = 0; k < 22; k++) { const m = (a + b) / 2; if (lidOpen(ax, m) < 0) b = m; else a = m; } low.push([s * ax, EYE_Y + b]); }
      [0.0006].forEach((o) => B.pen(F, 'z', lid.map((p) => [p[0], p[1] + o]), 24)); B.pen(F, 'z', lid.slice(1, 14).map((p) => [p[0] * 1.01, p[1] + 0.0044]), 20); B.pen(F, 'z', low.slice(5, 14).map((p) => [p[0], p[1] - 0.0009]), 14);
      B.pen(F, 'z', [[s * 0.0045, EYE_Y - 0.0475], [s * 0.0075, EYE_Y - 0.0462], [s * 0.0102, EYE_Y - 0.0480]], 6); B.pen(F, 'z', [[s * 0.0135, EYE_Y - 0.0470], [s * 0.0178, EYE_Y - 0.0430], [s * 0.0170, EYE_Y - 0.0365]], 8);   // nostril, wing of the nose
      B.pen(F, v, [[0.010, EYE_Y + 0.004], [-0.006, EYE_Y + 0.014], [-0.022, EYE_Y + 0.002], [-0.020, EYE_Y - 0.020], [-0.008, EYE_Y - 0.032]], 16); B.pen(F, v, [[-0.002, EYE_Y - 0.004], [-0.013, EYE_Y + 0.001], [-0.013, EYE_Y - 0.014]], 8);                // ear folds
      for (let i = 0; i < 26; i++) { const u = i / 25, x = lerp(0.0135, 0.0500, u), y = EYE_Y + 0.0175 + 0.0068 * Math.sin(Math.min(1, u * 1.35) * 1.75) - 0.005 * u * u; B.pen(F, 'z', [[s * x, y - 0.0024 * (1 - u)], [s * (x + 0.0052), y + 0.0028 * (1 - 0.7 * u)]], 3); } });
    B.pen(F, 'z', [[-0.0265, EYE_Y - 0.0752], [-0.012, EYE_Y - 0.0762], [0, EYE_Y - 0.0770], [0.012, EYE_Y - 0.0762], [0.0265, EYE_Y - 0.0752]], 26); B.pen(F, 'z', [[-0.0265, EYE_Y - 0.0754], [0, EYE_Y - 0.0773], [0.0265, EYE_Y - 0.0754]], 20); B.pen(F, 'z', [[-0.008, EYE_Y - 0.0930], [0, EYE_Y - 0.0945], [0.008, EYE_Y - 0.0930]], 6);
  });
  blendAt.skull = () => [['head', 1]]; blendAt.jawbone = () => [['jaw', 1]];      /* inside the mouth: upper teeth on the skull, lower teeth and tongue on the jaw */
  const arch = (rx, rz, lo, hi) => up((x, y, z) => smax(Math.abs((Math.hypot(x / rx, (z - 0.0632) / rz) - 1) * rx) - 0.0021, Math.max(lo - y, y - hi, 0.0632 - z), 0.0012));
  add('mouthU', 'skull', 0.4, (B) => { B.soft(up((x, y, z) => egg(x, y, z, [0, -0.078, 0.052], [0.0280, 0.026, 0.0300])), [-0.034, EYE_Y - 0.110, 0.015], [0.034, EYE_Y - 0.046, 0.088], 0.0042, M.maw, false); B.soft(arch(0.0262, 0.0275, -0.0785, -0.0640), [-0.032, EYE_Y - 0.083, 0.060], [0.032, EYE_Y - 0.060, 0.100], 0.0019, M.tooth, false); });
  add('mouthL', 'jawbone', 0.4, (B) => { B.soft(arch(0.0248, 0.0255, -0.0900, -0.0795), [-0.031, EYE_Y - 0.094, 0.060], [0.031, EYE_Y - 0.075, 0.098], 0.0019, M.tooth, false); B.soft(up((x, y, z) => egg(x, y, z, [0, -0.0870, 0.068], [0.0180, 0.0070, 0.0200])), [-0.024, EYE_Y - 0.098, 0.042], [0.024, EYE_Y - 0.076, 0.092], 0.0028, M.tongue, false); });
  add('hair', 'head', 0.6, (B) => { B.soft(H, [-0.105, EYE_Y - 0.10, -0.130], [0.105, EYE_Y + 0.145, 0.115], 0.0056, M.hair);
    for (let i = 0; i < 30; i++) { const x = -0.062 + i * 0.0043; B.pen(H, 'y', [[x * 0.9 - 0.004, 0.058 - x * x * 5], [x + 0.004, 0.020], [x * 1.06 + 0.004, -0.045], [x * 0.85, -0.092]], 14); B.pen(H, 'z', [[x * 0.92 - 0.008, EYE_Y + 0.072], [x - 0.001, EYE_Y + 0.092], [x + 0.010, EYE_Y + 0.112]], 7); }
    sides((s, v) => { for (let i = 0; i < 26; i++) { const z = 0.034 - i * 0.0046, y = EYE_Y + 0.055 + 0.004 * Math.sin(i * 2.1); B.pen(H, v, [[z, y], [z - 0.004, y - 0.022], [z - 0.009, y - 0.046 + 0.004 * Math.sin(i * 3.3)]], 5); } }); });
  sides((s) => { const n = s > 0 ? 'L' : 'R', at = (f) => (x, y, z) => f(x * s, y, z), v = s > 0 ? 'x' : '-x', S = (B, f, lo, hi, r, m, o) => B.soft(at(f), s > 0 ? lo : [-hi[0], lo[1], lo[2]], s > 0 ? hi : [-lo[0], hi[1], hi[2]], r, m, o), wy = SHO[1] - WRI;
    const eye = [s * EYE_AT[0], EYE_Y, EYE_AT[2]], cap = (B, r, th, mat) => { const m = B.mesh(new THREE.SphereGeometry(r, 26, 14, 0, TAU, 0, th).rotateX(Math.PI / 2), mat, eye); m.userData.soft = true; };
    blendAt['eye' + n] = () => [['eye' + n, 1]]; blendAt['lid' + n] = () => [['lid' + n, 1]];
    add('eye' + n, 'eye' + n, 0.5, (B) => { cap(B, EYE_R, Math.PI, M.eyewhite); cap(B, EYE_R + 0.00020, 0.430, M.dark); cap(B, EYE_R + 0.00030, 0.395, M.iris); cap(B, EYE_R + 0.00042, 0.185, M.dark); const g = B.mesh(new THREE.SphereGeometry(0.00125, 8, 6), M.glint, [eye[0] - 0.0030, eye[1] + 0.0034, eye[2] + EYE_R - 0.0012]); g.userData.soft = true; });
    add('lid' + n, 'lid' + n, 0.5, (B) => { const m = B.mesh(new THREE.SphereGeometry(EYE_R + 0.0010, 22, 10, 0, Math.PI, 0, 1.42), M.eyelid, eye); m.userData.soft = true; const r = EYE_R + 0.0012; [-0.0004, 0, 0.0004, 0.0008, 0.0012].forEach((o) => B.line(Array.from({ length: 19 }, (_, i) => { const p = 0.30 + (Math.PI - 0.60) * i / 18; return [eye[0] - r * Math.cos(p) * Math.sin(1.42), eye[1] + r * Math.cos(1.42) + o, eye[2] + r * Math.sin(p) * Math.sin(1.42)]; }))); });   // the lid that blinks: a piece of a ball, turned up out of sight until needed
    const HF = at(handAll), Y0 = wy;
    add('hand' + n, 'hand', 0.55, (B) => { S(B, palmForm, [0.140, wy - 0.120, -0.062], [0.212, wy + 0.045, 0.050], 0.0044, M.skin);
      FINGERS.forEach(([o, l, y0, r], i) => { const z = -0.010 + o; S(B, fingerForm(i), [0.160, wy + y0 - l - 0.012, z - 0.015], [0.198, wy + y0 + 0.026, z + 0.015], 0.0037, M.skin); });
      FINGERS.forEach(([o, l, y0], i) => { const z = (k) => -0.010 + o + o * 0.05 * k, F_ = at(fingerForm(i)); [[0.46, 0.5], [0.76, 0.8]].forEach(([k, e]) => { B.pen(F_, v, [[z(e) - 0.0045, wy + y0 - l * k], [z(e), wy + y0 - l * k - 0.0010], [z(e) + 0.0045, wy + y0 - l * k]], 5); });
        B.pen(F_, v, [[z(1) - 0.0042, wy + y0 - l * 0.98], [z(1) - 0.0044, wy + y0 - l * 0.86], [z(1), wy + y0 - l * 0.825], [z(1) + 0.0044, wy + y0 - l * 0.86], [z(1) + 0.0042, wy + y0 - l * 0.98]], 12); });                      // nails, on the back of the hand
      B.pen(at(palmForm), s > 0 ? '-x' : 'x', [[0.012, wy - 0.028], [0.002, wy - 0.052], [0.010, wy - 0.076]], 10); B.pen(at(palmForm), s > 0 ? '-x' : 'x', [[-0.034, wy - 0.064], [-0.008, wy - 0.070], [0.014, wy - 0.066]], 10); });
    add('thumb' + n, 'thumb', 0.55, (B) => { S(B, thumbForm, [0.145, wy - 0.122, -0.002], [0.192, wy - 0.012, 0.064], 0.0040, M.skin); B.pen(at(thumbForm), 'z', [[s * 0.1605, wy - 0.112], [s * 0.1595, wy - 0.100], [s * 0.1645, wy - 0.095], [s * 0.1695, wy - 0.100], [s * 0.1690, wy - 0.112]], 10);
    });
    if (s > 0) add('watch', 'watch', 0.5, (B) => { const strap = (x, y, z) => Math.max(Math.abs(HF(x, y, z) - 0.002) - 0.0022, Math.abs(y - wy - 0.006) - 0.009); blendAt.watch = () => [['foreL', 1]]; B.soft(strap, [0.145, wy - 0.012, -0.05], [0.220, wy + 0.022, 0.03], 0.0042, M.belt); const f = touch(strap, [1, wy + 0.006, -0.012], [-1, 0, 0]); if (f) { B.disk(f, 'x', 0.0165, 0.009, 28, M.metal); B.disk([f[0] + 0.0045, f[1], f[2]], 'x', 0.0135, 0.004, 28, M.white); B.line([[f[0] + 0.0070, f[1], f[2]], [f[0] + 0.0070, f[1] + 0.009, f[2] + 0.003]]); B.line([[f[0] + 0.0070, f[1], f[2]], [f[0] + 0.0070, f[1] - 0.003, f[2] + 0.006]]); } });
    const SF = at(shoeForm), OF = at(soleForm);
    add('shoe' + n, 'shoe', 0.65, (B) => { S(B, shoeForm, [0.030, 0.016, -0.100], [0.155, 0.125, 0.215], 0.0074, M.shoe); S(B, soleForm, [0.030, -0.006, -0.102], [0.155, 0.045, 0.216], 0.0066, M.sole);
      [0.012, 0.030, 0.048, 0.066, 0.082].forEach((z, i) => { const w = 0.017 - 0.001 * i, q = [-1, -0.4, 0.4, 1].map((k) => touch(SF, [s * (0.094 + k * w), 1, z + 0.004 * k], [0, -1, 0])).filter(Boolean); if (q.length > 2) B.tube(q.map((p) => [p[0], p[1] + 0.0016, p[2]]), 0.0022, M.sole, 8); [-1, 1].forEach((k) => { const p = touch(SF, [s * (0.094 + k * w), 1, z + 0.004 * k], [0, -1, 0]); if (p) B.disk(p, 'y', 0.0034, 0.003, 10, M.metal); }); });
      { const p = touch(SF, [s * 0.094, 1, 0.004], [0, -1, 0]); if (p) [-1, 1].forEach((k) => { B.tube([[p[0], p[1] + 0.003, p[2]], [p[0] + k * 0.014, p[1] + 0.008, p[2] + 0.008], [p[0] + k * 0.018, p[1] + 0.001, p[2] + 0.018], [p[0] + k * 0.004, p[1] + 0.002, p[2] + 0.004]], 0.0017, M.sole, 12); }); }
      B.pen(SF, 'y', [[s * 0.054, 0.118], [s * 0.078, 0.140], [s * 0.096, 0.145], [s * 0.114, 0.140], [s * 0.136, 0.116]], 18); B.stitch(SF, 'y', [[s * 0.056, 0.112], [s * 0.080, 0.134], [s * 0.096, 0.139], [s * 0.112, 0.134], [s * 0.133, 0.110]], 16);   // toe cap
      ['x', '-x'].forEach((q) => { B.pen(SF, q, [[-0.040, 0.105], [-0.036, 0.060], [-0.046, 0.032]], 10); B.stitch(SF, q, [[-0.035, 0.104], [-0.031, 0.060], [-0.041, 0.032]], 10); B.pen(SF, q, [[-0.030, 0.090], [0.010, 0.072], [0.060, 0.058], [0.095, 0.036]], 14); B.stitch(OF, q, [[-0.075, 0.025], [0.05, 0.025], [0.150, 0.030]], 30); for (let i = 0; i < 18; i++) B.pen(OF, q, [[-0.076 + i * 0.0142, 0.003], [-0.074 + i * 0.0142, 0.011]], 2); }); });
  });
  return D;
};
const wob = (t, n) => (Math.sin(t * (0.83 + n * 0.071) + n * 2.1) + 0.6 * Math.sin(t * (1.93 + n * 0.113) + n * 4.7) + 0.35 * Math.sin(t * (4.10 + n * 0.19) + n * 1.3)) / 1.95, dice = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
const qE = new THREE.Euler(), qT = new THREE.Quaternion(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), vT = new THREE.Vector3(), turn = (x, y, z) => qT.setFromEuler(qE.set(x, y, z, 'YXZ'));
/* ---------- WALKING. Numbers come from gait studies, not from the eye ----------
   Left heel lands at u = 0, right heel at u = 0.5. He faces +z and his left is +x.
   Turning about y by a PLUS angle takes his left side BACK. Leaning about z by a plus angle lifts his left side.
   The foot is placed first, then the leg is solved to reach it, so a standing foot cannot slide. */
const STRIDE = 1.30, STAND = 0.62, AHEAD = 0.30 * STRIDE, LINE = 0.052;          // metres per two steps; share of the cycle on the ground; how far ahead he lands; each foot's distance from the middle line
const HEEL = -0.082, BALL = 0.118, ANK = [ANK_Y, -0.010];
const tilt = (p) => 0.36 * (1 - ss(0, 0.10, p)) - 0.80 * ss(0.34, STAND + 0.02, p) * (1 - ss(STAND + 0.02, 0.86, p)) + 0.36 * ss(0.78, 1, p);
function onGround(p) { const f = tilt(p), piv = f > 0 ? HEEL : BALL, dy = ANK[0], dz = ANK[1] - piv, c = Math.cos(f), n = Math.sin(f); return [dy * c + dz * n, AHEAD - p * STRIDE + piv - dy * n + dz * c]; }
function ankleAt(p) { if (p <= STAND) return onGround(p);
  const e = 0.004, k = (p - STAND) / (1 - STAND), h = 1 - STAND, a = onGround(STAND), a0 = onGround(STAND - e), b = onGround(0), b1 = onGround(e), k2 = k * k, k3 = k2 * k, out = [];
  for (let i = 0; i < 2; i++) out.push((2 * k3 - 3 * k2 + 1) * a[i] + (k3 - 2 * k2 + k) * h * (a[i] - a0[i]) / e + (3 * k2 - 2 * k3) * b[i] + (k3 - k2) * h * (b1[i] - b[i]) / e);
  out[0] = Math.max(out[0] + 0.012 * Math.sin(Math.PI * k), ANK[0] + 0.014 * Math.sin(Math.PI * k)); return out; }
const softMin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
function plantLegs(mc, u, w) {
  const legs = [['L', 1, 0], ['R', -1, 0.5]].map(([n, s, o]) => { const p = (((u + o) % 1) + 1) % 1, g = ankleAt(p), hold = p <= STAND, q = hold ? 1 : lerp(1, w, ss(STAND, STAND + 0.12, p)), f = tilt(p) * q, a = mc.byId['leg' + n], b = mc.byId['shin' + n], c = mc.byId['foot' + n]; chain(mc, 'leg' + n, 'hips', turn(0, 0, 0));
    const l = { n, s, f, a, b, c, x: s * lerp(0.108, LINE, q), y: lerp(ANK[0], g[0], q), z: lerp(ANK[1], g[1], q),      // a foot on the ground is never blended, only the one in the air
      A: Math.hypot(b.base.y - a.base.y, b.base.z - a.base.z), B: Math.hypot(c.base.y - b.base.y, c.base.z - b.base.z) };
    const dx = l.x - a.kPos.x, dz = l.z - a.kPos.z; l.reach = l.y + Math.sqrt(Math.max(0.01, ((l.A + l.B) * lerp(0.9992, 0.9968, w)) ** 2 - dx * dx - dz * dz)) - a.kPos.y; return l; });
  const up = softMin(legs[0].reach, legs[1].reach, 0.03 * w + 0.001); mc.root.position.y = up;               // the body rides as high as both legs allow: it rises over the standing leg and dips at each step
  legs.forEach((l) => { const dx = l.x - l.a.kPos.x, dy = l.y - up - l.a.kPos.y, dz = l.z - l.a.kPos.z, roll = Math.atan2(dx, -dy), dv = Math.hypot(dx, dy), D = Math.min(Math.hypot(dv, dz), (l.A + l.B) * 0.99995), aim = Math.atan2(dz, dv);
    const th = aim + Math.acos(clamp((l.A * l.A + D * D - l.B * l.B) / (2 * l.A * D), -1, 1)), sh = th - (Math.PI - Math.acos(clamp((l.A * l.A + l.B * l.B - D * D) / (2 * l.A * l.B), -1, 1)));
    const r1 = Math.atan2(l.b.base.z - l.a.base.z, l.a.base.y - l.b.base.y), r2 = Math.atan2(l.c.base.z - l.b.base.z, l.b.base.y - l.c.base.y); qA.setFromAxisAngle(AZ_, roll);
    l.a.kQuat.copy(qA).multiply(qB.setFromAxisAngle(AX_, -(th - r1))); chain(mc, 'shin' + l.n, 'leg' + l.n, turn(0, 0, 0)); l.b.kQuat.copy(qA).multiply(qB.setFromAxisAngle(AX_, -(sh - r2))); chain(mc, 'foot' + l.n, 'shin' + l.n, turn(0, 0, 0));
    l.c.kQuat.copy(turn(-l.f, 0.09 * l.s, 0)); chain(mc, 'toe' + l.n, 'foot' + l.n, turn(Math.min(0, l.f) * 0.92, 0, 0)); });                  // the toes stay flat while the heel lifts: a shoe bends
}
/* ---------- HANDS. A shape says for each finger how far the knuckle, the middle joint and the end joint are closed (radians, plus = towards the palm).
   Order: index, middle, ring, little; then fan (fingers apart, 1 = wide), thumb across the palm, thumb bend, thumb end joint.
   What real hands do: a loose hand curls more and more towards the little finger; an open hand fans out, the little finger most ---------- */
const HANDS = {
  rest: [0.18, 0.28, 0.16, 0.30, 0.36, 0.20, 0.40, 0.44, 0.24, 0.47, 0.48, 0.26, 0.10, -0.10, 0.08, 0.12],
  soft: [0.32, 0.40, 0.26, 0.44, 0.50, 0.30, 0.54, 0.57, 0.33, 0.60, 0.60, 0.35, 0.10, -0.20, 0.10, 0.18],
  flat: [0.00, 0.02, 0.02, 0.01, 0.03, 0.02, 0.02, 0.04, 0.02, 0.04, 0.05, 0.03, 0.12, 0.05, 0.00, 0.02],
  open: [-0.12, 0.03, 0.02, -0.11, 0.04, 0.02, -0.07, 0.06, 0.03, -0.04, 0.09, 0.05, 1.00, 0.20, -0.38, -0.06],
  fist: [1.48, 1.98, 1.10, 1.52, 2.02, 1.12, 1.54, 2.02, 1.12, 1.55, 1.98, 1.10, 0.00, -0.80, 0.50, 0.95],
  point: [-0.05, 0.02, 0.02, 1.42, 1.86, 1.25, 1.47, 1.88, 1.25, 1.50, 1.85, 1.20, 0.00, -0.90, 0.60, 0.55],
  hold: [0.54, 0.70, 0.48, 0.60, 0.76, 0.52, 0.64, 0.80, 0.54, 0.68, 0.80, 0.52, 0.12, -0.55, 0.15, 0.25],
  grip: [0.98, 1.18, 0.72, 1.04, 1.24, 0.76, 1.08, 1.26, 0.78, 1.12, 1.24, 0.76, 0.06, -0.62, 0.34, 0.46],
  pinch: [0.88, 0.66, 0.34, 0.80, 0.84, 0.42, 0.66, 0.76, 0.40, 0.54, 0.66, 0.36, 0.10, -0.55, 0.42, 0.12],
  two: [-0.06, 0.02, 0.02, -0.06, 0.03, 0.02, 1.45, 1.86, 1.25, 1.48, 1.85, 1.20, 1.10, -0.95, 0.66, 0.70],
  thumb: [1.48, 1.98, 1.10, 1.52, 2.02, 1.12, 1.54, 2.02, 1.12, 1.55, 1.98, 1.10, 0.00, 0.28, -0.72, -0.22],
  okay: [0.92, 0.92, 0.40, 0.22, 0.30, 0.16, 0.08, 0.18, 0.12, -0.02, 0.12, 0.08, 0.80, -0.62, 0.36, 0.34],
};
const FAN = [0.21, 0.045, -0.12, -0.31], F3 = [['ind', 'indt', 'inde'], ['fing', 'tips', 'tipe'], ['ring', 'rint', 'rine'], ['pink', 'pint', 'pine']];
/* one shape to another. A hand never changes all at once: knuckles go first, the ends follow; the little finger leads and the index comes last; the thumb lands after them */
const LATE = [0.12, 0.20, 0.27, 0.08, 0.17, 0.24, 0.04, 0.13, 0.21, 0.00, 0.10, 0.18, 0.00, 0.30, 0.34, 0.38];
const handMix = (a, b, k) => { const A = typeof a === 'string' ? HANDS[a] : a, B = typeof b === 'string' ? HANDS[b] : b; if (k <= 0) return A; if (k >= 1) return B; return A.map((v, i) => lerp(v, B[i], ss(LATE[i], LATE[i] + 0.62, k))); };
/* drag: how the hand was moving a moment ago, [closing, sideways]. Fingers are loose, so they stay behind; the ends stay behind most */
function hold(mc, n, s, h, t = 0, drag = null) { const v = typeof h === 'string' ? HANDS[h] : h, dz = drag ? drag[0] : 0, dx = drag ? drag[1] : 0;
  for (let f = 0; f < 4; f++) { const [a, b, c] = F3[f], o = f * 3, firm = clamp(1 - v[o] / 1.2), br = 0.045 * firm * wob(t * (0.55 + 0.07 * f), 10 + s + f * 1.7), g = v[o] > 0.9 ? v[o] : v[o] * 0.80 + 0.10 * (v[f ? o - 3 : 3] + v[f < 3 ? o + 3 : 6]);      /* neighbours share tendons: none moves quite alone */
    chain(mc, a + n, 'hand' + n, turn(-(FAN[f] * v[12]) + dx * firm * (0.7 + 0.12 * f), 0, -s * Math.max(-0.35, (v[o] > 0.9 || v[o] < 0 ? v[o] : Math.min(g, v[o] + 0.12)) + br + dz * firm * 0.7))); chain(mc, b + n, a + n, turn(0, 0, -s * Math.max(0, v[o + 1] + br * 0.8 + Math.abs(dz) * 0.15 + dz * firm * 0.5))); chain(mc, c + n, b + n, turn(0, 0, -s * Math.max(0, v[o + 2] + br * 0.5 + dz * firm * 0.4))); }
  chain(mc, 'thum' + n, 'hand' + n, turn(v[14] + 0.02 * wob(t * 0.5, 30 + s), s * v[13], -s * v[13] * 0.35)); chain(mc, 'thut' + n, 'thum' + n, turn(v[15] + 0.03 * wob(t * 0.6, 33 + s), 0, 0)); }
const AX_ = new THREE.Vector3(1, 0, 0), AZ_ = new THREE.Vector3(0, 0, 1);
const armSwing = (a, w) => ({ sh: 0.02 + (0.05 + 0.33 * Math.cos(a - 0.12)) * w, el: 0.20 + (0.10 + 0.26 * (0.5 - 0.5 * Math.cos(a - 0.45))) * w });
function personKin(mc, S) {
  const w = S.run, u = S.dist === undefined ? (w ? S.phase * 1.55 / TAU : 0.30) : S.dist / STRIDE, t = S.time || 0, a = TAU * u, br = Math.sin(t * 1.55), still = 1 - w, sway = still * Math.sin(t * 0.62), look = S.look || [0, 0], eye = S.eyes || [0, 0];
  const H = mc.byId.hips; chain(mc, 'hips', null, turn(0.035 * w, -0.085 * Math.cos(a) * w, 0.070 * Math.sin(a) * w + 0.012 * sway)); H.kPos.x = 0.018 * Math.sin(a - 0.25) * w + 0.006 * sway;      // hips turn with the leading leg, drop on the swinging side, shift over the standing foot
  const goal = (id, parent, x, y, z) => { chain(mc, id, parent, turn(0, 0, 0)); mc.byId[id].kQuat.copy(turn(x, y, z)); };                                                      // turned as seen from the street, whatever is below
  goal('spine', 'hips', 0.040 * w + 0.020 * Math.cos(2 * a - 0.8) * w, -0.018 * Math.cos(a) * w, 0.022 * Math.sin(a) * w);
  const cy = 0.058 * Math.cos(a - 0.30) * w; goal('chest', 'spine', 0.030 * w + 0.016 * Math.cos(2 * a - 0.9) * w + 0.008 * br * (0.4 + 0.6 * still), cy + 0.22 * look[0], -0.026 * Math.sin(a - 0.2) * w);     // shoulders turn the other way
  const hy = look[0], hx = look[1]; goal('neck', 'chest', 0.05 * w + 0.4 * hx, 0.5 * hy + 0.3 * cy, 0); goal('head', 'neck', -0.004 + 0.012 * Math.cos(2 * a - 1.3) * w + hx + 0.006 * br * still, hy + 0.05 * cy + 0.012 * Math.sin(t * 0.7), 0.012 * Math.sin(t * 0.43) + 0.012 * Math.sin(a - 0.5) * w);   // the head stays level: the eyes need it
  [['L', 1, 0], ['R', -1, Math.PI]].forEach(([n, s, o]) => {
    const g = S.arms ? S.arms[n] : armSwing(a + o, w);
    chain(mc, 'clav' + n, 'chest', turn(0, s * 0.10 * (g.sh - 0.05), s * (0.012 * br * 0.5 + 0.010 * w)));
    chain(mc, 'arm' + n, 'clav' + n, turn(g.sh, s * -0.10, s * (0.085 + 0.02 * w))); chain(mc, 'fore' + n, 'arm' + n, turn(-g.el, s * -0.22, s * -0.015)); chain(mc, 'hand' + n, 'fore' + n, turn(0.10 * (g.sh - 0.05), s * -0.10, s * -0.04)); hold(mc, n, s, 'rest', t);
    if (s > 0) chain(mc, 'jaw', 'head', turn(0.30 * (S.mouth || 0), 0, 0));
    const blink = S.blink === undefined ? blinkAt(t) : S.blink, sm = S.smile || 0, bw = S.brow || 0;
    chain(mc, 'eye' + n, 'head', turn(-eye[1], eye[0], 0)); chain(mc, 'lid' + n, 'head', turn(lerp(-1.02, 0.52, blink) - eye[1] * 0.5, 0, 0));
    chain(mc, 'lipc' + n, 'head', turn(0, 0, 0)); mc.byId['lipc' + n].kPos.add(vT.set(s * 0.0030 * sm, 0.0046 * sm, -0.0018 * sm).applyQuaternion(mc.byId.head.kQuat));
    chain(mc, 'brow' + n, 'head', turn(0, 0, 0)); mc.byId['brow' + n].kPos.add(vT.set(0, 0.0042 * bw + 0.0006 * sm, 0).applyQuaternion(mc.byId.head.kQuat)); });
  plantLegs(mc, u, w); mc.root.position.x = 0;
}
// people blink about every 3 to 4 seconds; the lid falls faster than it rises
const BLINKS = [1.1, 4.3, 7.15, 9.6, 12.4, 15.1, 18.3, 21.0]; const blinkAt = (t) => { let b = 0; BLINKS.forEach((k) => { const d = t - k; if (d > 0 && d < 0.30) b = Math.max(b, d < 0.09 ? ss(0, 0.09, d) : 1 - ss(0.12, 0.30, d)); }); return b; };
/* Things that hang do not stop when he stops. A spring follows the walk, worked out once for the whole film, so any moment can still be drawn on its own. */
function follow(goal, secs, speed, soft) { const N = Math.ceil(secs * 120) + 2, v = new Float32Array(N); let x = goal(0), d = 0; for (let k = 0; k < 240; k++) { const g = goal(0); d += ((g - x) * speed * speed - 2 * soft * speed * d) / 120; x += d / 120; } for (let i = 0; i < N; i++) { v[i] = x; const g = goal(i / 120); d += ((g - x) * speed * speed - 2 * soft * speed * d) / 120; x += d / 120; } return (t) => { const k = clamp(t * 120, 0, N - 1.001), i = Math.floor(k); return lerp(v[i], v[i + 1], k - i); }; }
/* ==================== END OF PERSON ==================== */
