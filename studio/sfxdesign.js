/* SFXD — sound design by prompt (rules: docs/SOUND-GUIDE.md, part B).
   1. SOUND PLAN: Sonnet reads the built video (parts, words, beats, shots, the scene code) and says which sound happens when,
      how the thing moves (distance and side over time) and in what space. It reuses designs from the library.
   2. SOUND DESIGN: for every new sound Sonnet researches how that exact thing SOUNDS, writes it in long sound words,
      splits it into at most 5 layers (each with its own words and how it changes near and far), then turns that into numbers.
   3. The app renders every moment here with physics: the real delay of sound, Doppler (the pitch rises as it comes, falls as it goes),
      loudness by distance (detail layers fade fast, deep layers carry far), air that eats the highs of far sounds, echo of the space,
      and pulses (rotor slaps, engine firing) that blur into a hum far away and become single hits up close.
   4. Every design goes into the sound library (kept in the browser and in the backup folder) to reuse in other videos. */
(function () {
  'use strict';
  var D = {}; window.SFXD = D;
  var SR = 48000;
  D.MAX_LAYERS = 5;
  /* the space around the listener: echo time, how dark the echo is, how much echo, extra muffling, speed of sound */
  D.SPACES = {
    open: { label: 'Open air', t60: .5, damp: .55, wet: .05, c: 343 },
    street: { label: 'Street', t60: 1.1, damp: .45, wet: .12, c: 343 },
    forest: { label: 'Forest', t60: .9, damp: .7, wet: .09, c: 343 },
    mountains: { label: 'Mountains / valley', t60: 2.6, damp: .55, wet: .16, c: 343 },
    room: { label: 'Room', t60: .45, damp: .35, wet: .16, c: 343 },
    hall: { label: 'Hall / warehouse', t60: 2.2, damp: .3, wet: .26, c: 343 },
    cave: { label: 'Cave / tunnel', t60: 3, damp: .4, wet: .34, c: 343 },
    vehicle: { label: 'Inside a vehicle', t60: .2, damp: .6, wet: .06, muffle: 2200, c: 343 },
    underwater: { label: 'Under water', t60: 1.3, damp: .8, wet: .24, muffle: 650, c: 1480 }
  };
  D.MOVES = {
    close: { label: 'Close', path: function (L) { return [[0, 4, 0], [L, 4, 0]] } },
    far: { label: 'Far away', path: function (L) { return [[0, 250, 0], [L, 250, 0]] } },
    comes: { label: 'Comes closer', path: function (L) { return [[0, 300, -.5], [L, 8, 0]] } },
    passes: { label: 'Passes by', path: function (L) { return [[0, 160, -.9], [L * .5, 12, 0], [L, 160, .9]] } },
    leaves: { label: 'Goes away', path: function (L) { return [[0, 8, 0], [L, 300, .5]] } }
  };

  function rng(seed) { var a = (seed >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
  function num(v, lo, hi, d) { v = +v; if (!isFinite(v)) return d; return Math.max(lo, Math.min(hi, v)) }
  function words(s) { return String(s || '').trim().split(/\s+/).filter(Boolean).length }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) }
  D.slug = slug; D.hash = hash;

  /* ---------- cleaning what a model wrote (never trust it, never break) ---------- */
  var TYPES = { noise: 1, tone: 1, pulses: 1, grains: 1, voice: 1, hits: 1 }, FOLLOW = { level: 1, rate: 1, pitch: 1, both: 1, none: 1 }, FILT = { lowpass: 1, highpass: 1, bandpass: 1, none: 1 }, COLORS = { white: 1, pink: 1, brown: 1 }, WAVES = { sine: 1, triangle: 1, sawtooth: 1, square: 1 };
  function filt(o, pr) { o = o || {}; var t = FILT[o.filter] ? o.filter : (o.freq ? 'bandpass' : 'none'); return { filter: t, freq: num(o.freq, 20, 20000, 1000), q: num(o.q, .2, 30, t === 'bandpass' ? 1.5 : .7) } }
  function changes(a) {
    if (!Array.isArray(a)) return [];
    return a.filter(function (x) { return Array.isArray(x) && isFinite(+x[0]) && x[1] && typeof x[1] === 'object' }).map(function (x) { var o = {}; ['freq', 'rate', 'level'].forEach(function (k) { if (x[1][k] != null && isFinite(+x[1][k])) o[k] = num(x[1][k], 0, 20, 1) }); return [Math.max(0, +x[0]), o] }).sort(function (a, b) { return a[0] - b[0] }).slice(0, 40);
  }
  /* one hit: a short burst through a filter, or through a bank of resonant modes (wood, metal, glass) */
  function cleanHit(hit) { hit = hit || {}; var f3 = filt(hit); if (f3.filter === 'bandpass' && f3.freq > 2000) f3.q = Math.min(f3.q, 4); return { color: COLORS[hit.color] ? hit.color : 'white', filter: f3.filter, freq: f3.freq, q: f3.q, decay: num(hit.decay, .0005, 2, .05), tone: hit.tone ? num(hit.tone, 15, 12000, 100) : 0, tone_level: num(hit.tone_level, 0, 1, hit.tone ? .5 : 0), modes: Array.isArray(hit.modes) && hit.modes.length ? hit.modes.slice(0, 10).map(function (m) { m = Array.isArray(m) ? m : [m, 20, 1]; var mf = num(m[0], 25, 16000, 500); return [mf, Math.min(num(m[1], 1, 200, 20), mf > 2000 ? 12 : 200), num(m[2], 0, 1.5, 1)] }) : null, q2: 0 } }
  D.normDesign = function (raw) {
    var pr = [], d = {}; raw = raw || {};
    function bad(t) { pr.push({ level: 'bad', text: t }) } function warn(t) { pr.push({ level: 'warn', text: t }) }
    d.id = slug(raw.id || raw.name); if (!d.id) { bad('The design has no "id".'); d.id = 'sound-' + Date.now().toString(36) }
    d.name = String(raw.name || raw.id || 'Sound').slice(0, 80);
    d.words = String(raw.words || '').slice(0, 200);
    d.sounds_like = String(raw.sounds_like || raw.description || '').slice(0, 3000);
    d.behaviour = String(raw.behaviour || raw.behavior || '').slice(0, 3000);
    d.research = String(raw.research || '').slice(0, 2000);
    d.type = raw.type === 'loop' ? 'loop' : 'oneshot';
    d.length = num(raw.length, .05, 30, d.type === 'loop' ? 6 : 2);
    d.size_m = num(raw.size_m, .02, 500, 2); d.tonal = raw.tonal === true;
    if (words(d.sounds_like) < 20) warn('"sounds_like" is short (' + words(d.sounds_like) + ' words). Describe how the whole thing sounds in at least 20 words.');
    if (words(d.behaviour) < 12) warn('"behaviour" is short. Say how it changes when it is close, far, coming or going.');
    var L = Array.isArray(raw.layers) ? raw.layers : [];
    if (!L.length) bad('The design has no layers.');
    if (L.length > D.MAX_LAYERS) warn('It has ' + L.length + ' layers; only the first ' + D.MAX_LAYERS + ' are used.');
    d.layers = L.slice(0, D.MAX_LAYERS).map(function (l, i) {
      l = l || {}; var s = l.source || {}, o = { name: String(l.name || 'layer ' + (i + 1)).slice(0, 40), job: String(l.job || '').slice(0, 40), sounds_like: String(l.sounds_like || '').slice(0, 1500), near: String(l.near || '').slice(0, 600), far: String(l.far || '').slice(0, 600) };
      o.carry = num(l.carry, 0, 1, .5); o.level = num(l.level, 0, 1, .7); o.pan = num(l.pan, -1, 1, 0);
      o.start = num(l.start, 0, 30, 0); o.end = l.end != null ? num(l.end, 0, 30, d.length) : null;
      var e = l.envelope || {}; o.envelope = { attack: num(e.attack, .0005, 20, .005), hold: num(e.hold, 0, 30, 0), release: num(e.release, .005, 30, d.type === 'loop' ? 30 : Math.max(.05, d.length - o.start)) };
      o.changes = changes(l.changes); o.follow = FOLLOW[l.follow] ? l.follow : 'level'; o.saturate = num(l.saturate, 0, 1, 0);
      o.wobble = l.wobble ? { rate: num(l.wobble.rate, .05, 60, 1), depth: num(l.wobble.depth, 0, 1, .3) } : null;
      if (words(o.sounds_like) < 12) warn('Layer "' + o.name + '": write how it sounds in at least 12 words.');
      if (!o.near || !o.far) warn('Layer "' + o.name + '": say what you hear of it near and far.');
      var t = TYPES[s.type] ? s.type : null; if (!t) { bad('Layer "' + o.name + '": source type must be noise, tone, pulses or grains.'); t = 'noise' }
      var src = { type: t };
      if (t === 'noise') { src.color = COLORS[s.color] ? s.color : 'pink'; var f = filt(s); src.filter = f.filter; src.freq = f.freq; src.q = f.q }
      if (t === 'tone') { src.wave = WAVES[s.wave] ? s.wave : 'sine'; src.freq = num(s.freq, 10, 16000, 220); src.harmonics = Array.isArray(s.harmonics) ? s.harmonics.slice(0, 24).map(function (x) { return num(x, 0, 1, 0) }) : null; src.vibrato = s.vibrato ? { rate: num(s.vibrato.rate, .1, 40, 5), depth: num(s.vibrato.depth, 0, 1200, 10) } : null; src.filter = FILT[s.filter] && s.filter !== 'none' ? s.filter : 'lowpass'; src.ffreq = s.filter_freq ? num(s.filter_freq, 20, 20000, 4000) : 0; src.q = num(s.q, .2, 30, .7); src.noise = num(s.noise, 0, 1, 0) }
      if (t === 'hits') { var tm = Array.isArray(s.times) ? s.times : [0]; src.times = tm.slice(0, 64).map(function (x) { return num(x, 0, 30, 0) }); src.amps = Array.isArray(s.amps) ? s.amps.slice(0, 64).map(function (x) { return num(x, 0, 1.5, 1) }) : null; src.hit = cleanHit(s.hit) }
      if (t === 'voice') { src.f0 = num(s.f0, 20, 1200, 80); var fm = Array.isArray(s.formants) && s.formants.length ? s.formants : [[300, 80], [700, 100], [1300, 150], [2000, 200]]; src.formants = fm.slice(0, 4).map(function (x) { x = Array.isArray(x) ? x : [x, 100]; return [num(x[0], 40, 8000, 500), num(x[1], 25, 800, 100)] }); src.formants_end = Array.isArray(s.formants_end) && s.formants_end.length === src.formants.length ? s.formants_end.map(function (x, j) { x = Array.isArray(x) ? x : [x, src.formants[j][1]]; return [num(x[0], 40, 8000, src.formants[j][0]), num(x[1], 25, 800, src.formants[j][1])] }) : null; src.grr = num(s.grr, 0, 1, .5); src.flutter = num(s.flutter, 4, 60, 21); src.sub = num(s.sub, 0, 1, .5); src.breath = num(s.breath, 0, 1, .1); src.tension = num(s.tension, 0, 1, .6) }
      if (t === 'pulses') { src.rate = num(s.rate, .2, 1200, 8); src.jitter = num(s.jitter, 0, .5, .02); src.accent = Array.isArray(s.accent) && s.accent.length ? s.accent.slice(0, 16).map(function (x) { return num(x, 0, 1, 1) }) : [1]; src.smear_far = s.smear_far !== false; src.hit = cleanHit(s.hit) }
      if (t === 'grains') { var fr = Array.isArray(s.freq) ? s.freq : [800, 5000], dc = Array.isArray(s.decay) ? s.decay : [.005, .03]; src.density = num(s.density, .1, 400, 30); src.freq = [num(fr[0], 30, 16000, 800), num(fr[1], 30, 18000, 5000)].sort(function (a, b) { return a - b }); src.decay = [num(dc[0], .001, 1, .005), num(dc[1], .001, 2, .03)].sort(function (a, b) { return a - b }); src.color = COLORS[s.color] ? s.color : 'white'; src.q = Math.min(num(s.q, .5, 30, 4), src.freq[1] > 2000 ? 5 : 30) }
      o.source = src; return o;
    });
    if (d.type === 'oneshot') d.layers.forEach(function (l) { if (l.start >= d.length) warn('Layer "' + l.name + '" starts after the sound ends.') });
    var tn = raw.tone || {}; d.tone = { bass_db: num(tn.bass_db, -6, 9, 0), clarity: num(tn.clarity, .5, 1.5, 1), denoise: num(tn.denoise, 0, 1, .6) };
    d.ver = (raw.ver | 0) || 1;
    return { design: d, problems: pr, ok: !pr.some(function (p) { return p.level === 'bad' }) };
  };
  /* a placed moment of a sound plan */
  D.normMoment = function (m, dur) {
    m = m || {}; var pr = [], t = num(m.time, 0, dur || 1e4, NaN);
    if (!isFinite(t)) return null;
    var o = { time: t, end: m.end != null && isFinite(+m.end) ? num(m.end, t + .05, (dur || 1e4) + 10, t + 2) : null, label: String(m.label || m.design || 'Sound').slice(0, 80), design: slug(m.design || m.id || ''), object: String(m.object || '').slice(0, 200), why: String(m.why || '').slice(0, 300), volume: num(m.volume, .05, 1.5, .8), space: D.SPACES[m.space] ? m.space : 'open', path: [] };
    var pa = Array.isArray(m.path) ? m.path : [];
    o.path = pa.filter(function (x) { return Array.isArray(x) && isFinite(+x[0]) && isFinite(+x[1]) }).map(function (x) { return [Math.max(0, +x[0]), num(x[1], .3, 20000, 10), num(x[2], -1, 1, 0)] }).sort(function (a, b) { return a[0] - b[0] }).slice(0, 30);
    var dv = Array.isArray(m.drive) ? m.drive : []; o.drive = dv.filter(function (x) { return Array.isArray(x) && isFinite(+x[0]) && isFinite(+x[1]) }).map(function (x) { return [Math.max(0, +x[0]), num(x[1], 0, 1.5, 1)] }).sort(function (a, b) { return a[0] - b[0] }).slice(0, 60);
    o.tier = +m.tier ? Math.max(1, Math.min(3, Math.round(+m.tier))) : null; if (m.main === true || m.star === true) o.star = true;
    if (!o.design) pr.push('no design id');
    o.key = o.design + '@' + t.toFixed(2);
    o.problems = pr; return o;
  };
  /* the fastest the thing moves (metres per second) along its path; faster than sound is impossible */
  D.speeds = function (path) { var mx = 0; for (var i = 1; i < (path || []).length; i++) { var dt = path[i][0] - path[i - 1][0]; if (dt > 0) mx = Math.max(mx, Math.abs(path[i][1] - path[i - 1][1]) / dt) } return mx };

  /* ---------- a small DSP kit (sample by sample, so physics is exact) ---------- */
  function Biquad(type, f, q, db) { this.x1 = this.x2 = this.y1 = this.y2 = 0; this.set(type, f, q, db) }
  Biquad.prototype.set = function (type, f, q, db) {
    this.type = type; if (type === 'none') return;
    if (type === 'lowshelf') { var A = Math.pow(10, (db || 0) / 40), w0 = 2 * Math.PI * Math.max(20, Math.min(SR * .4, f)) / SR, cw = Math.cos(w0), sq = 2 * Math.sqrt(A) * Math.sin(w0) * .5 * Math.SQRT2, A0 = (A + 1) + (A - 1) * cw + sq; this.b0 = A * ((A + 1) - (A - 1) * cw + sq) / A0; this.b1 = 2 * A * ((A - 1) - (A + 1) * cw) / A0; this.b2 = A * ((A + 1) - (A - 1) * cw - sq) / A0; this.a1 = -2 * ((A - 1) + (A + 1) * cw) / A0; this.a2 = ((A + 1) + (A - 1) * cw - sq) / A0; return } f = Math.max(10, Math.min(SR * .45, f)); var w = 2 * Math.PI * f / SR, cs = Math.cos(w), al = Math.sin(w) / (2 * Math.max(.1, q)), b0, b1, b2, a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al;
    if (type === 'lowpass') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0 } else if (type === 'highpass') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0 } else { b0 = al; b1 = 0; b2 = -al }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
  };
  Biquad.prototype.run = function (x) { if (this.type === 'none') return x; var y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y };
  function Noise(color, r) { this.c = color; this.r = r; this.b0 = this.b1 = this.b2 = this.last = 0 }
  Noise.prototype.next = function () { var w = this.r() * 2 - 1; if (this.c === 'pink') { this.b0 = .99765 * this.b0 + w * .099046; this.b1 = .963 * this.b1 + w * .2965164; this.b2 = .57 * this.b2 + w * 1.0526913; return (this.b0 + this.b1 + this.b2 + w * .1848) * .25 } if (this.c === 'brown') { this.last = (this.last + .02 * w) / 1.02; return this.last * 3.5 } return w };
  /* a resonant mode (from David's sound lab): rings at f with quality Q */
  function Modal(f, Q) { this.x1 = this.x2 = this.y1 = this.y2 = 0; this.set(f, Q) }
  Modal.prototype.set = function (f, Q) { f = Math.max(25, Math.min(SR * .44, f)); var w0 = 2 * Math.PI * f / SR, bw = f / Math.max(1, Q), r = Math.exp(-Math.PI * bw / SR); this.a1 = -2 * r * Math.cos(w0); this.a2 = r * r; this.g = (1 - this.a2) * .5 };
  Modal.prototype.run = function (x) { var y = this.g * (x - this.x2) - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y };
  /* a formant (Klatt): a vocal-tract resonance with its own bandwidth */
  function Formant() { this.y1 = this.y2 = 0; this.a0 = 1; this.a1 = this.a2 = 0 }
  Formant.prototype.set = function (f, bw) { f = Math.max(35, Math.min(SR * .43, f)); var r = Math.exp(-Math.PI * Math.max(25, bw) / SR); this.a1 = -2 * r * Math.cos(2 * Math.PI * f / SR); this.a2 = r * r; this.a0 = 1 + this.a1 + this.a2 };
  Formant.prototype.run = function (x) { var y = this.a0 * x - this.a1 * this.y1 - this.a2 * this.y2; this.y2 = this.y1; this.y1 = y; return y };
  /* a soft glottal pulse: opens slowly, closes fast (tension = firmer) */
  function glottal(p, ten) { var tp = .46 - .1 * ten, tn = .2 - .07 * ten; if (p < tp) return .5 * (1 - Math.cos(Math.PI * p / tp)); if (p < tp + tn) return Math.cos(Math.PI * (p - tp) / (2 * tn)); return 0 }
  /* run an excitation track through either the hit's filter or its bank of modes */
  function shape(out, a0, a1, hit, fM) {
    var i;
    if (hit.modes) { var bank = hit.modes.map(function (m) { return { f: m[0], q: m[1], g: m[2], r: new Modal(m[0], m[1]) } }), src = out.slice(a0, a1);
      for (i = a0; i < a1; i++) { if (((i - a0) & 127) === 0) { var k = fM((i - a0) / SR); bank.forEach(function (b) { b.r.set(b.f * k, b.q) }) } var x = src[i - a0], y = 0; for (var j = 0; j < bank.length; j++) y += bank[j].g * bank[j].r.run(x); out[i] = y } return }
    if (hit.filter !== 'none') { var bq = new Biquad(hit.filter, hit.freq, hit.q); for (i = a0; i < a1; i++) { if (((i - a0) & 31) === 0) bq.set(hit.filter, hit.freq * fM((i - a0) / SR), hit.q); out[i] = bq.run(out[i]) } }
  }
  function burst(out, st, end, hit, amp, decMul, nz, toneF) { var dec = hit.decay * decMul, len = Math.min(end - st, Math.floor(dec * 1.3 * SR) + 2), tc = dec / 6.9, i; for (i = 0; i < len; i++) { var e = Math.exp(-i / SR / tc) * Math.min(1, i / (SR * .0004) + .05), v = nz.next() * (1 - hit.tone_level); if (hit.tone) v += hit.tone_level * Math.sin(2 * Math.PI * hit.tone * toneF * i / SR); out[st + i] += v * e * amp } }
  function curve(ch, key) { // multiplier over the layer's own time
    var pts = ch.filter(function (c) { return c[1][key] != null }); if (!pts.length) return function () { return 1 };
    return function (t) { if (t <= pts[0][0]) return pts[0][1][key]; for (var i = 1; i < pts.length; i++) if (t <= pts[i][0]) { var a = pts[i - 1], b = pts[i], u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return a[1][key] + (b[1][key] - a[1][key]) * u } return pts[pts.length - 1][1][key] };
  }
  function pathFn(path, k, def) { if (!path || !path.length) return function () { return def }; return function (t) { if (t <= path[0][0]) return path[0][k]; for (var i = 1; i < path.length; i++) if (t <= path[i][0]) { var a = path[i - 1], b = path[i], u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return a[k] + (b[k] - a[k]) * u } return path[path.length - 1][k] } }

  /* one layer as the thing itself makes it (before distance): a mono signal over the source's own time */
  function layerSignal(L, design, n, seed, distAt, driveAt) {
    var out = new Float32Array(n), r = rng(seed), s = L.source, i, t, fl = L.follow, dAt = function (x) { return driveAt ? driveAt(L.start + x) : 1 };
    var fM0 = curve(L.changes, 'freq'), rM0 = curve(L.changes, 'rate'), tone = design.tone || { bass_db: 0, clarity: 1, denoise: .6 };
    var fM = (fl === 'pitch' || fl === 'both') && driveAt ? function (x) { return fM0(x) * (.8 + .4 * dAt(x)) } : fM0;
    var rM = (fl === 'rate' || fl === 'both') && driveAt ? function (x) { return rM0(x) * Math.max(.05, dAt(x)) } : rM0;
    var a0 = Math.floor(L.start * SR), a1 = design.type === 'loop' ? n : Math.min(n, Math.floor((L.end != null ? L.end : design.length) * SR));
    if (s.type === 'noise') {
      var nz = new Noise(s.color, r), bq = new Biquad(s.filter, s.freq, s.q);
      for (i = a0; i < a1; i++) { if (((i - a0) & 31) === 0 && s.filter !== 'none') bq.set(s.filter, s.freq * fM((i - a0) / SR), s.q); out[i] = bq.run(nz.next()) }
    } else if (s.type === 'tone') {
      var ph = 0, hs = s.harmonics, base = s.wave, K, amps = []; var nz2 = s.noise ? new Noise('pink', r) : null, bq2 = s.ffreq ? new Biquad(s.filter, s.ffreq, s.q) : null;
      if (hs && hs.length) amps = hs.slice(); else { for (var k = 1; k <= 24; k++) amps.push(base === 'sine' ? (k === 1 ? 1 : 0) : base === 'sawtooth' ? 1 / k : base === 'square' ? (k % 2 ? 1 / k : 0) : (k % 2 ? (((k - 1) / 2) % 2 ? -1 : 1) / (k * k) : 0)) }
      for (i = a0; i < a1; i++) {
        t = (i - a0) / SR; var f = s.freq * fM(t); if (s.vibrato) f *= Math.pow(2, s.vibrato.depth / 1200 * Math.sin(2 * Math.PI * s.vibrato.rate * t));
        ph += 2 * Math.PI * f / SR; if (ph > 1e6) ph -= Math.floor(ph / (2 * Math.PI)) * 2 * Math.PI;
        K = Math.min(amps.length, Math.max(1, Math.floor(SR * .45 / f))); var v = 0; for (var h = 0; h < K; h++) if (amps[h]) v += amps[h] * Math.sin((h + 1) * ph);
        if (nz2) v += s.noise * (1 - tone.denoise * .7) * nz2.next() * 2;
        if (bq2) { if (((i - a0) & 31) === 0) bq2.set(bq2.type, s.ffreq * fM(t), s.q); v = bq2.run(v) }
        out[i] = v;
      }
    } else if (s.type === 'pulses') {
      var hit = s.hit, nz3 = new Noise(hit.color, r), tt = 0, idx = 0, end = (a1 - a0) / SR;
      while (tt < end) {
        var rate = s.rate * rM(tt), dist = distAt ? distAt(L.start + tt) : 10, amp = s.accent[idx % s.accent.length] * (1 - s.jitter * r() * .6);
        if (rate >= .25) burst(out, a0 + Math.floor(tt * SR), a1, hit, amp, s.smear_far ? (1 + dist / 35) : 1, nz3, fM(tt));
        idx++; tt += (1 / Math.max(.25, rate)) * Math.max(.2, 1 + s.jitter * (r() * 2 - 1));
      }
      shape(out, a0, a1, hit, fM);
    } else if (s.type === 'hits') {
      var nz5 = new Noise(s.hit.color, r);
      s.times.forEach(function (ht, j) { var st2 = a0 + Math.floor(ht * SR); if (st2 < a1) burst(out, st2, a1, s.hit, s.amps ? (s.amps[j] != null ? s.amps[j] : 1) : 1, 1, nz5, fM(ht)) });
      shape(out, a0, a1, s.hit, fM);
    } else if (s.type === 'voice') {
      var F = s.formants.map(function () { return new Formant() }), nzv = new Noise('pink', r), gPh = 0, subPh = 0, flPh = 0, flRate = s.flutter, cyc = 0, jit = 1, cAmp = 1, drift = 0, prev = 0, brLP = 0, warm = new Biquad('lowpass', 2400, .707), vEnd = (a1 - a0) / SR;
      for (i = a0; i < a1; i++) {
        t = (i - a0) / SR; var u = vEnd > 0 ? t / vEnd : 0, jaw = (fl === 'pitch' || fl === 'both') && driveAt ? Math.min(1, dAt(t)) : u;
        var f0 = s.f0 * fM(t); drift = Math.max(-.008, Math.min(.008, drift * .9993 + (r() * 2 - 1) * .0005));
        var fi = Math.max(20, f0 * (1 + drift + .006 * Math.sin(2 * Math.PI * 4.9 * t)) * jit);
        gPh += fi / SR; subPh = (subPh + fi * .5 / SR) % 1;
        if (gPh >= 1) { gPh -= 1; cyc++; jit = 1 + (r() * 2 - 1) * (.005 + .016 * s.grr); cAmp = (cyc & 1) ? 1 - .3 * s.grr : 1 }
        flPh += flRate / SR; if (flPh >= 1) { flPh -= 1; flRate = s.flutter * (.88 + .24 * r()) }
        var bell = Math.exp(-Math.pow((flPh - .34) / .21, 2)), pinch = 1 - s.grr * .4 * bell, throb = s.grr * (bell - .32) * .78;
        var gp = glottal(gPh, s.tension) * cAmp * pinch, sp = glottal(subPh, .45) * (.38 + .62 * s.grr) * s.sub;
        var raw = gp + sp * .48 + throb * .4, lip = raw - .87 * prev; prev = raw;
        var exc = .66 * raw + .34 * lip; brLP += .14 * (nzv.next() - brLP); exc += brLP * s.breath * (1 - tone.denoise * .9) * 1.5;
        if (((i - a0) & 7) === 0) { for (var q = 0; q < F.length; q++) { var A = s.formants[q], B = s.formants_end ? s.formants_end[q] : A; F[q].set(A[0] + (B[0] - A[0]) * jaw, A[1] + (B[1] - A[1]) * jaw) } warm.set('lowpass', (1400 + 1150 * jaw) * tone.clarity, .707) }
        var v3 = exc * .05; for (q = 0; q < F.length; q++) v3 = F[q].run(v3);
        out[i] = Math.tanh(warm.run(v3) * 1.75);
      }
    } else if (s.type === 'grains') {
      var nz4 = new Noise(s.color, r), t2 = 0, end2 = (a1 - a0) / SR;
      while (t2 < end2) {
        var dens = Math.max(.05, s.density * rM(t2)); t2 += -Math.log(1 - r() * .999) / dens; if (t2 >= end2) break;
        var gf = s.freq[0] * Math.pow(s.freq[1] / s.freq[0], r()) * fM(t2), gd = s.decay[0] + (s.decay[1] - s.decay[0]) * r(), ga = .3 + .7 * r(), g0 = a0 + Math.floor(t2 * SR), gl = Math.min(a1 - g0, Math.floor(gd * 1.3 * SR)), gb = new Biquad('bandpass', gf, s.q), gtc = gd / 6.9;
        for (i = 0; i < gl; i++) out[g0 + i] += gb.run(nz4.next()) * Math.exp(-i / SR / gtc) * ga;
      }
    }
    // normalise the layer to a standard peak, then its level, envelope, level changes and wobble
    var pk = 0; for (i = 0; i < n; i++) pk = Math.max(pk, Math.abs(out[i])); var g = pk > 1e-9 ? 1 / pk : 0;
    if (L.saturate || tone.bass_db) { var kS = 1 + 3 * L.saturate, nS = Math.tanh(kS), sh = tone.bass_db ? new Biquad('lowshelf', 130, .7, tone.bass_db) : null; for (i = a0; i < n; i++) { var xs = out[i] * g; if (L.saturate) xs = Math.tanh(xs * kS) / nS; if (sh) xs = sh.run(xs); out[i] = xs } pk = 0; for (i = 0; i < n; i++) pk = Math.max(pk, Math.abs(out[i])); g = pk > 1e-9 ? 1 / pk : 0 }
    var lM = curve(L.changes, 'level'), E = L.envelope, w = L.wobble, wp1 = r() * 6.28, wp2 = r() * 6.28;
    for (i = a0; i < n; i++) {
      t = (i - a0) / SR; var env = 1;
      if (design.type === 'oneshot') env = t < E.attack ? t / E.attack : t < E.attack + E.hold ? 1 : Math.exp(-6.9 * (t - E.attack - E.hold) / E.release);
      else env = t < E.attack ? t / E.attack : 1;
      var wob = w ? 1 - w.depth * (.5 + .25 * Math.sin(2 * Math.PI * w.rate * t + wp1) + .25 * Math.sin(2 * Math.PI * w.rate * 1.73 * t + wp2)) : 1;
      out[i] *= g * L.level * env * lM(t) * wob * ((fl === 'level' || fl === 'both') && driveAt ? dAt(t) : 1);
    }
    return out;
  }

  /* the echo of the space: a smooth, dark noise tail (convolution), so it never rings like metal (comb filters did) */
  function echo(inp, sp) {
    var n = inp.length, any = false; for (var i = 0; i < n; i += 64) if (inp[i]) { any = true; break }
    if (!any || typeof OfflineAudioContext === 'undefined') return Promise.resolve([new Float32Array(n), new Float32Array(n)]);
    var ctx = new OfflineAudioContext(2, n, SR), len = Math.max(64, Math.floor(SR * Math.min(3.5, sp.t60 * 1.1))), ir = ctx.createBuffer(2, len, SR), r = rng(4242);
    for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c), y = 0, y2 = 0; for (var j = 0; j < len; j++) { var x = j / len, a = Math.min(.985, .35 + sp.damp * .5 + .3 * x); y = a * y + (1 - a) * (r() * 2 - 1); y2 = a * y2 + (1 - a) * y; d[j] = y2 * Math.exp(-6.9 * j / SR / sp.t60) * Math.min(1, j / (SR * .008)) } }
    var src = ctx.createBufferSource(), b = ctx.createBuffer(1, n, SR); b.copyToChannel(inp, 0); src.buffer = b;
    var cv = ctx.createConvolver(); cv.buffer = ir; var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500 - 3000 * sp.damp; var g = ctx.createGain(); g.gain.value = 1.4;
    src.connect(cv); cv.connect(lp); lp.connect(g); g.connect(ctx.destination); src.start(0);
    return ctx.startRendering().then(function (out) { return [out.getChannelData(0), out.getChannelData(1)] });
  }
  /* the old comb echo (kept only for reference; it rang at high pitches) */
  function reverb(inp, sp) {
    var n = inp.length, L = new Float32Array(n), R = new Float32Array(n), cd = [1557, 1617, 1491, 1422].map(function (x) { return Math.floor(x * SR / 44100) }), ad = [556, 441].map(function (x) { return Math.floor(x * SR / 44100) });
    [L, R].forEach(function (out, side) {
      var combs = cd.map(function (d) { d += side * 23; return { b: new Float32Array(d), i: 0, f: 0, g: Math.pow(10, -3 * d / SR / sp.t60) } }), aps = ad.map(function (d) { d += side * 23; return { b: new Float32Array(d), i: 0 } });
      for (var i = 0; i < n; i++) {
        var x = inp[i], y = 0;
        for (var c = 0; c < 4; c++) { var C = combs[c], o = C.b[C.i]; C.f = o * (1 - sp.damp) + C.f * sp.damp; C.b[C.i] = x + C.f * C.g; C.i = (C.i + 1) % C.b.length; y += o }
        y *= .25;
        for (var a = 0; a < 2; a++) { var A = aps[a], bo = A.b[A.i]; A.b[A.i] = y + bo * .5; A.i = (A.i + 1) % A.b.length; y = bo - y * .5 }
        out[i] = y;
      }
    });
    return [L, R];
  }

  /* ---------- render one moment: the design + how it moves + the space ---------- */
  /* one design played at many exact times (the steps of a walk): m.hits = [[seconds, strength, pitch], ...]. No two are the same: strength, pitch and the roll of the foot change a little */
  function unfold(design, m, seed) {
    var d = JSON.parse(JSON.stringify(design)), rr = rng((hash(design.id) ^ (seed * 7919)) >>> 0), last = 0, H = m.hits.slice(0, 80).map(function (x) { last = Math.max(last, +x[0] || 0); return { t: Math.max(0, +x[0] || 0), a: (x[1] == null ? 1 : +x[1]) * (.86 + .28 * rr()), p: (+x[2] || 1) * (+m.pitch || 1) * (.96 + .08 * rr()), roll: (+m.roll || 1) * (.78 + .44 * rr()) } });
    d.type = 'oneshot'; d.length = last + design.length;
    d.layers = d.layers.filter(function (L) { return L.source.type === 'hits' }).map(function (L) {
      var bt = L.source.times, ba = L.source.amps, T = [], A = [], C = [], side = L.job !== 'body';      // the knock is steady; clicks, grit and scuffs come and go from step to step
      H.forEach(function (h) { var mine = side ? (rr() < .16 ? .12 : .5 + .95 * rr()) : .84 + .3 * rr(); C.push([Math.max(0, h.t - .012), { freq: h.p }], [h.t + design.length * .7, { freq: h.p }]); bt.forEach(function (b, i) { T.push(h.t + L.start + b * h.roll); A.push((ba && ba[i] != null ? ba[i] : 1) * h.a * mine * (.88 + .24 * rr())) }) });
      C.sort(function (x, y) { return x[0] - y[0] }); L.source.times = T; L.source.amps = A; L.changes = C; L.start = 0; L.end = null; L.wobble = null; L.envelope = { attack: .0005, hold: d.length, release: .05 }; return L;
    });
    return d;
  }
  D.unfold = unfold;
  /* a recorded, AI or own version of the sound, laid out in time by the same facts: every hit takes another take, never the same twice in a row */
  function takeSignal(segs, design, m, n, seed) {
    var out = new Float32Array(n), rr = rng((hash(design.id + 'take') ^ (seed * 7919)) >>> 0), order = [], last = -1;
    function next() { if (!order.length) { order = segs.map(function (_, i) { return i }); for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(rr() * (i + 1)), x = order[i]; order[i] = order[j]; order[j] = x } if (order.length > 1 && order[order.length - 1] === last) order.unshift(order.pop()) } last = order.pop(); return segs[last] }
    function lay(s, at, amp, speed, soft) { var st = s.sr / SR * speed, len = Math.floor(s.d.length / st), a = Math.floor(at * SR), y = 0, k = soft ? .35 : 1; for (var i = 0; i < len && a + i < n; i++) { if (a + i < 0) continue; var q = i * st, j = q | 0, f = q - j, v = s.d[j] + ((s.d[j + 1] || 0) - s.d[j]) * f; y += k * (v - y); out[a + i] += y * s.g * amp } }
    if (m.hits && m.hits.length) m.hits.slice(0, 80).forEach(function (x) { var a = x[1] == null ? 1 : +x[1]; var s = next(); lay(s, Math.max(0, +x[0] || 0) - (s.at || 0), a * (.88 + .24 * rr()), Math.pow(+m.pitch || 1, .35) * (.975 + .05 * rr()), a < .55) });
    else if (design.type === 'loop' && (!(m.drive && m.drive.length) || !/^app-/.test(design.id))) { var L = segs.slice().sort(function (a, b) { return b.d.length - a.d.length })[0], dur = L.d.length / L.sr, X = Math.min(1.5, dur * .25), t = 0; if (dur < .3) lay(L, 0, 1, 1); else while (t < n / SR) { var one = { d: L.d, sr: L.sr, g: L.g }, tmp = new Float32Array(L.d); for (var i = 0, fx = Math.floor(X * L.sr); i < fx; i++) { var u = i / fx; if (t > 0) tmp[i] *= Math.sin(u * Math.PI / 2); tmp[tmp.length - 1 - i] *= Math.sin(u * Math.PI / 2) } one.d = tmp; lay(one, t, 1, 1); t += dur - X } if (m.drive && m.drive.length) { var dr = pathFn(m.drive, 1, 1); for (i = 0; i < n; i++) out[i] *= .3 + .7 * Math.min(1.2, dr(i / SR)) } }
    else { var s = next(), want = design.type === 'loop' && m.end != null ? Math.max(.15, m.end - m.time) : 0, sd = s.d.length / s.sr; /* a slide or a swing: as long as the movement, the take is stretched a little and fades with it */ var sp = want ? Math.max(.75, Math.min(1.3, sd / want)) : .98 + .04 * rr(); lay(s, 0, 1, sp); if (want && sd / sp < want) { var t2 = sd / sp * .7; while (t2 < want) { lay(next(), t2, .8, sp); t2 += sd / sp * .7 } } }
    return out;
  }
  D.withTakes = function (design, m, bank, seed) {
    var d = JSON.parse(JSON.stringify(design)), mix = bank.two ? Math.max(0, Math.min(1, bank.mix)) : 0, sum = 0, long = 0; d.layers.forEach(function (L) { sum += L.level });
    [bank.a, bank.b].forEach(function (b) { if (b) b.forEach(function (s) { long = Math.max(long, s.d.length / s.sr) }) }); if (d.type === 'oneshot') d.length = Math.max(d.length, (m.hits && m.hits.length ? m.hits[m.hits.length - 1][0] : 0) + Math.min(12, long * 1.05));
    var ga = bank.two ? Math.cos(mix * Math.PI / 2) : 1, gb = Math.sin(mix * Math.PI / 2), code = bank.two && !bank.b ? gb : !bank.a ? ga : 0, out = code > .01 ? d.layers.map(function (L) { L.level *= code; return L }) : [];
    [[bank.a, ga, 'a'], [bank.two ? bank.b : null, gb, 'b']].forEach(function (x) { if (x[0] && x[1] > .01) out.push({ name: 'version ' + x[2], level: Math.max(.6, Math.min(1.5, sum)) * x[1], carry: .5, pan: 0, take: x[0] }) });
    d.layers = out; return d;
  };
  D.duration = function (design, m) {
    var len = design.type === 'loop' ? (m && m.end != null && isFinite(+m.end) ? +m.end - (+m.time || 0) : design.length) : design.length; if (!isFinite(len) || len <= 0) len = design.length || 2;
    var pl = m && m.path && m.path.length ? m.path[m.path.length - 1][0] : 0; if (design.type === 'loop' && !(m && m.end != null)) len = Math.max(len, pl);
    return Math.max(.05, Math.min(60, len));
  };
  D.render = function (design, m, opts) {
    opts = opts || {}; m = m || {}; if (m.hits && m.hits.length) design = unfold(design, m, opts.seed || 1); if (opts.bank) design = D.withTakes(design, m, opts.bank, opts.seed || 1);
    return new Promise(function (res, rej) {
      setTimeout(function () {
        try {
          var sp = D.SPACES[m.space] || D.SPACES.open, c = sp.c, Ls = D.duration(design, m), path = m.path && m.path.length ? m.path : [[0, Math.max(3, design.size_m * 1.5), 0]];
          var dAt = pathFn(path, 1, 10), pAt = pathFn(path, 2, 0), dmin = Infinity, dmax = 0, k;
          for (k = 0; k <= 100; k++) { var dd = dAt(Ls * k / 100); dmin = Math.min(dmin, dd); dmax = Math.max(dmax, dd) }
          var tail = Math.min(3, sp.t60 * .8) + .05, nOut = Math.ceil((Ls + tail) * SR), nSrc = Math.ceil((Ls + (dmax - dmin) / c + .2) * SR), d0 = dAt(0);
          var outL = new Float32Array(nOut), outR = new Float32Array(nOut), revIn = new Float32Array(nOut), r0 = Math.max(1, design.size_m / 2);
          var levels = 0, mute = opts.mute || [];
          design.layers.forEach(function (L) { if (mute.indexOf(L.name) < 0) levels += L.level });
          var master = 1.5 / Math.max(.6, levels) * (opts.gain || 1);
          // listener-time tables (every 32 samples): distance, side, emitted time
          var step = 32, nT = Math.ceil(nOut / step) + 2, Td = new Float32Array(nT), Tp = new Float32Array(nT);
          for (k = 0; k < nT; k++) { var tl = Math.min(Ls, k * step / SR); Td[k] = dAt(tl); Tp[k] = pAt(tl) }
          var fair = Math.exp(-2 * Math.PI * (sp.muffle || 20000) / SR);
          design.layers.forEach(function (L, li) {
            if (mute.indexOf(L.name) >= 0) return;
            var srcAt = function (ts) { return dAt(Math.max(0, ts)) };
            var sig = L.take ? takeSignal(L.take, design, m, nSrc, opts.seed || 1).map(function (v) { return v * L.level }) : layerSignal(L, design, nSrc, (hash(design.id + ':' + L.name) ^ ((opts.seed || 1) * 7919)) >>> 0, srcAt, m.drive && m.drive.length ? pathFn(m.drive, 1, 1) : null);
            var lp = 0, mf = 0, ex = 1 + (1 - L.carry) * .7; L._ca = Math.exp(-2 * Math.PI * Math.min(18000, 20000 / (1 + d0 / 60) * ((design.tone && design.tone.clarity) || 1)) / SR);      // set before the first sample: without it a sound could be silent the first time it was built
            for (var i = 0; i < nOut; i++) {
              var kk = i / step, k0 = kk | 0, u = kk - k0, d = Td[k0] + (Td[k0 + 1] - Td[k0]) * u, pn = Tp[k0] + (Tp[k0 + 1] - Tp[k0]) * u;
              var tl2 = i / SR; if (tl2 > Ls) break;
              var ts = (tl2 - (d - d0) / c) * SR; if (ts < 0) continue; var j = ts | 0, fr = ts - j; if (j + 1 >= nSrc) continue;
              var x = sig[j] + (sig[j + 1] - sig[j]) * fr;                              // read with the real travel time: Doppler comes by itself
              var gdist = Math.pow(r0 / Math.max(d, r0), ex);                          // detail fades fast, deep layers carry
              if ((i & 31) === 0) { var fc = Math.min(18000, 20000 / (1 + d / 60) * ((design.tone && design.tone.clarity) || 1)); var ca = Math.exp(-2 * Math.PI * fc / SR); lp = lp; L._ca = ca }   // the air eats highs
              lp = (1 - L._ca) * x + L._ca * lp; var y = lp;
              if (sp.muffle) { mf = (1 - fair) * y + fair * mf; y = mf }
              var pan = Math.max(-1, Math.min(1, pn + L.pan * .5)), a = (pan + 1) * Math.PI / 4;
              y *= master;
              outL[i] += y * gdist * Math.cos(a); outR[i] += y * gdist * Math.sin(a);
              revIn[i] += y * sp.wet * 2.2 * Math.pow(r0 / Math.max(d, r0), .35 + (1 - L.carry) * .6);       // the echo falls slower than the direct sound, so far = wetter
            }
          });
          // fade the moving sound in and out a little (a loop has no natural start or end)
          var drv = m.drive && m.drive.length, fin = Math.floor(SR * (design.type === 'loop' ? (drv ? .004 : .25) : .002)), fout = Math.floor(SR * (design.type === 'loop' ? (drv ? .06 : .4) : .02)), endI = Math.floor(Ls * SR);
          for (k = 0; k < fin && k < nOut; k++) { var gg = k / fin; outL[k] *= gg; outR[k] *= gg; revIn[k] *= gg }
          for (k = 0; k < fout; k++) { var ii = endI - 1 - k; if (ii < 0) break; var g2 = k / fout; outL[ii] *= g2; outR[ii] *= g2; revIn[ii] *= g2 }
          for (k = endI; k < nOut; k++) { outL[k] = 0; outR[k] = 0; revIn[k] = 0 }
          return echo(revIn, sp).then(function (rv) {
          var buf = new AudioBuffer({ numberOfChannels: 2, length: nOut, sampleRate: SR }), BL = buf.getChannelData(0), BR = buf.getChannelData(1), lim = Math.pow(10, -1 / 20);
          var soft = function (v) { var a2 = Math.abs(v); return a2 <= lim * .85 ? v : Math.sign(v) * (lim * .85 + lim * .15 * Math.tanh((a2 - lim * .85) / (lim * .15))) };
          var mL = 0, mR = 0; for (k = 0; k < nOut; k++) { mL += outL[k] + rv[0][k]; mR += outR[k] + rv[1][k] } mL /= nOut; mR /= nOut;
          var fe = Math.min(nOut, Math.floor(SR * .04));
          var hpL = new Biquad('highpass', 25, .707), hpR = new Biquad('highpass', 25, .707);   // remove rumble nobody can hear (it only eats loudness)
          for (k = 0; k < nOut; k++) { var f2 = k > nOut - fe ? (nOut - k) / fe : 1, f1 = k < 96 ? k / 96 : 1; BL[k] = soft(hpL.run(outL[k] + rv[0][k] - mL)) * f1 * f2; BR[k] = soft(hpR.run(outR[k] + rv[1][k] - mR)) * f1 * f2 }
          res(buf);
          }).catch(rej);
        } catch (e) { rej(e) }
      }, 0);
    });
  };
  /* when to place a one-shot: light arrives at once, the sound d/c seconds later (a far explosion is heard after it is seen) */
  D.arrival = function (design, m) { if (design.type !== 'oneshot' || !m) return 0; var sp = D.SPACES[m.space] || D.SPACES.open, d = m.path && m.path.length ? m.path[0][1] : 0; return Math.min(3, d / sp.c) };

  /* ---------- checks ---------- */
  D.check = function (buf, design, m, taken) {
    var lines = [], F = window.FORGE, me = F ? F.measure(buf) : null;
    function t(ok, label, val) { lines.push({ ok: !!ok, label: label, val: val }) }
    if (me) {
      t(me.peakDb <= -.9, 'No clipping (loudest point at or under -1 dB)', me.peakDb.toFixed(1) + ' dB');
      t(me.peakDb > -60, 'It can be heard (loudest point above -60 dB)', me.peakDb.toFixed(1) + ' dB');
      t(me.dc < .01, 'No offset (the wave is centred)', me.dc.toFixed(4));
      t(me.startAbs < .02, 'Clean start (no click)', me.startAbs.toFixed(3));
      t(me.endDb < -45, 'Clean end (fades to silence)', me.endDb.toFixed(0) + ' dB');
    }
    if (me && !design.tonal && !taken) t(me.ring.score < F.RING_MAX, 'No high ringing (no whistle above 2 kHz)', me.ring.score.toFixed(0) + ' dB at ' + me.ring.hz + ' Hz');
    if (!design.stub) {
    t(design.layers.length >= 1 && design.layers.length <= D.MAX_LAYERS, '1 to 5 layers', design.layers.length + ' layers');
    var short = design.layers.filter(function (l) { return words(l.sounds_like) < 12 }).map(function (l) { return l.name });
    t(!short.length, 'Every layer is described in sound words (12+ words)', short.length ? 'short: ' + short.join(', ') : 'yes');
    var nf = design.layers.filter(function (l) { return !l.near || !l.far }).map(function (l) { return l.name });
    t(!nf.length && words(design.behaviour) >= 12, 'Near and far behaviour is written', nf.length ? 'missing: ' + nf.join(', ') : words(design.behaviour) < 12 ? 'behaviour is short' : 'yes');
    }
    if (m && m.path && m.path.length > 1) { var v = D.speeds(m.path), c = (D.SPACES[m.space] || D.SPACES.open).c; t(v < c * .9, 'It moves slower than sound', Math.round(v) + ' m/s') }
    return { pass: lines.every(function (l) { return l.ok }), lines: lines, m: me };
  };

  /* ---------- the sound library: every design, kept for every video ---------- */
  var LIBKEY = 'soundLibrary', CACHE = null;
  D.lib = {
    all: function () { if (CACHE) return Promise.resolve(CACHE.slice()); return window.STORE.setting(LIBKEY).then(function (a) { CACHE = Array.isArray(a) ? a : []; return CACHE.slice() }).catch(function () { return [] }) },
    get: function (id) { return D.lib.all().then(function (a) { return a.filter(function (x) { return x.id === id })[0] || null }) },
    /* add or replace a design; the old one is kept (5 back) so a change can be undone */
    put: function (design, note) {
      return D.lib.all().then(function (a) {
        var i = a.findIndex(function (x) { return x.id === design.id }), old = i >= 0 ? a[i] : null, d = JSON.parse(JSON.stringify(design));
        d.ver = old ? (old.ver || 1) + 1 : 1; d.updated = Date.now(); d.created = old ? old.created || d.updated : d.updated; d.note = note || '';
        d.prev = old ? [stripPrev(old)].concat(old.prev || []).slice(0, 5) : [];
        if (i >= 0) a[i] = d; else a.push(d);
        return save(a).then(function () { return d });
      });
    },
    undo: function (id) { return D.lib.all().then(function (a) { var i = a.findIndex(function (x) { return x.id === id }); if (i < 0 || !(a[i].prev || []).length) return null; var p = a[i].prev, back = JSON.parse(JSON.stringify(p[0])); back.prev = p.slice(1); back.ver = (a[i].ver || 1) + 1; back.updated = Date.now(); back.note = 'Undo'; a[i] = back; return save(a).then(function () { return back }) }) },
    remove: function (id) { return D.lib.all().then(function (a) { return save(a.filter(function (x) { return x.id !== id })) }) },
    /* every design as one file (for the backup folder or to move to another PC) */
    json: function () { return D.lib.all().then(function (a) { return JSON.stringify({ app: 'Nyenz Auto-Edit', kind: 'sound library', at: new Date().toISOString(), designs: a }, null, 1) }) },
    importJson: function (text) {
      var j = null; try { j = JSON.parse(text) } catch (e) { return Promise.reject(new Error('That file is not a sound library.')) }
      var list = j && Array.isArray(j.designs) ? j.designs : Array.isArray(j) ? j : null; if (!list) return Promise.reject(new Error('That file is not a sound library.'));
      return D.lib.all().then(function (a) { var n = 0; list.forEach(function (x) { var c = D.normDesign(x); if (!c.ok) return; var d = c.design; d.ver = x.ver || 1; d.prev = Array.isArray(x.prev) ? x.prev.slice(0, 5) : []; d.created = x.created || Date.now(); d.updated = x.updated || Date.now(); var i = a.findIndex(function (y) { return y.id === d.id }); if (i >= 0) { if ((a[i].updated || 0) >= d.updated) return; a[i] = d } else a.push(d); n++ }); return save(a).then(function () { return n }) });
    },
    _reset: function () { CACHE = null }
  };
  function stripPrev(d) { var c = JSON.parse(JSON.stringify(d)); delete c.prev; return c }
  function save(a) {
    CACHE = a.slice();
    return window.STORE.setting(LIBKEY, a).then(function () { return D.lib.json() }).then(function (txt) { return window.STORE.saveRoot ? window.STORE.saveRoot('sound-library.json', new Blob([txt], { type: 'application/json' })) : null }).catch(function () { }).then(function () { return a });
  }

  /* ---------- reading Sonnet's replies ---------- */
  function jsonIn(text) {
    text = String(text || ''); var f = text.match(/```(?:json)?\s*([\s\S]*?)```/); var body = f ? f[1] : text;
    var a = body.indexOf('{'), b = body.lastIndexOf('}'), a2 = body.indexOf('['), b2 = body.lastIndexOf(']');
    if (a2 >= 0 && (a < 0 || a2 < a)) { try { return JSON.parse(body.slice(a2, b2 + 1)) } catch (e) { } }
    try { return JSON.parse(body.slice(a, b + 1)) } catch (e) { return null }
  }
  D.parseReply = function (text, dur) {
    var j = jsonIn(text); if (!j) return { kind: 'none', error: 'No JSON found in the reply. Paste the whole reply, including the code block.' };
    if (j.sounds || j.moments) {
      var list = (j.sounds || j.moments || []).map(function (m) { return D.normMoment(m, dur) }).filter(Boolean);
      var nd = (Array.isArray(j.new_designs) ? j.new_designs : []).map(function (x) { return { id: slug(x.id || x.name), object: String(x.object || x.name || '').slice(0, 300), needs: String(x.needs || x.notes || '').slice(0, 600), like: String(x.sounds_like || '').slice(0, 400), search: String(x.search || '').slice(0, 60) } }).filter(function (x) { return x.id });
      return { kind: 'plan', moments: list, needs: nd, dropped: (j.sounds || j.moments || []).length - list.length };
    }
    var designs = Array.isArray(j) ? j : Array.isArray(j.designs) ? j.designs : j.layers ? [j] : null;
    if (designs) return { kind: 'designs', results: designs.map(function (d) { return D.normDesign(d) }) };
    return { kind: 'none', error: 'The reply has neither "sounds" (a sound plan) nor "designs" (sound designs).' };
  };

  /* ---------- the prompts ---------- */
  var NOVOICE = 'No human voices of any kind: no talking, shouting, screaming, singing, crowds or chatter (they cannot be made well in code); breathing and gasps are not designed here either. Animal and creature calls (roars, growls, snarls) are fine with the voice source.';
  D.planPrompt = function (P, ctx) {
    var plan = ctx.plan, W = (P.timing && P.timing.words) || [], built = ctx.built || [], code = ctx.code || [], lib = ctx.lib || [];
    var parts = plan.parts.map(function (p) {
      var b = built.filter(function (x) { return x.id === p.id })[0], ws = W.filter(function (w) { return w[1] >= p.start && w[1] < p.end }).map(function (w) { return w[0] + '@' + w[1].toFixed(2) }).join(' ');
      var shots = (plan.shots || []).filter(function (s) { return s.part === p.id }).map(function (s) { return s.shot + (s.word ? ' on "' + s.word + '"' : '') + (s.what ? ' (' + s.what + ')' : '') }).join('; ');
      return 'PART ' + p.id + ' — narration ' + p.start.toFixed(2) + ' to ' + p.end.toFixed(2) + ' s' + (b ? ' (the scene\'s own clock t = 0 is narration ' + Number(b.AUDIO_START || p.start).toFixed(2) + ' s)' : ' (not built yet)') + '\n' +
        (p.place ? 'place: ' + p.place + '\n' : '') + (p.time ? 'time: ' + p.time + '\n' : '') + (p.beats ? 'seen: ' + [].concat(p.beats).join(' / ') + '\n' : '') + (shots ? 'special shots: ' + shots + '\n' : '') +
        (b && b.HITS && b.HITS.length ? 'big hits (scene time, strength): ' + b.HITS.map(function (h) { return (+h[0]).toFixed(2) + ' s (' + h[1] + ')' }).join(', ') + '\n' : '') +
        'join in: ' + (p.in || '-') + ', join out: ' + (p.out || '-') + '\nwords: ' + ws;
    }).join('\n\n');
    var effects = plan.effects ? '\nWHAT BIG EVENTS MUST SHOW (from the plan): ' + JSON.stringify(plan.effects) : '', world = plan.world ? '\nLASTING CHANGES TO THE PLACE: ' + JSON.stringify(plan.world) : '';
    var libTxt = lib.length ? lib.map(function (d) { return '- ' + d.id + ' — ' + d.name + ' (' + d.type + (d.type === 'oneshot' ? ', ' + d.length + ' s' : '') + ', ' + d.layers.length + ' layers; words: ' + d.words + ')' }).join('\n') : '(the library is empty: every sound will be new)';
    var codeTxt = code.length ? code.map(function (c) { return '----- SCENE CODE, PART ' + c.id + ' -----\n' + c.code }).join('\n\n') : '(no scenes are built yet: use the parts above)';
    return 'PROMPT N01 · SOUND PLAN\nYou are the sound designer of this narrated video. The pictures are finished. Your job: decide exactly which sounds happen, when, where the thing is (how far, which side, how it moves) and in what space, so the sound matches the picture to the frame. The sounds are made later, so you only plan them here.\n\n' +
      (ctx.count ? 'HOW MANY: at most ' + ctx.count.max + ' sound moments in this ' + Math.round(ctx.count.dur) + ' s video, at least ' + ctx.count.gap + ' s apart (fewer is fine; pick the moments that matter most).\n' + (ctx.count.key === 'min' ? 'THIS IS A VERY LOW PLAN: the limit above counts for ALL sounds, tier 1 too. Plan only the few sounds the story cannot do without: the one main sound of a scene, all tier 1. Leave the other scenes quiet. This rule is stronger than the TIERS text below.\n' : '') : '') +
      D.TIERS + (ctx.hints && ctx.hints.length ? 'THE NARRATION NAMES THESE THINGS (each one that is seen or happens needs a tier 1 sound unless it is only talked about): ' + ctx.hints.join('; ') + '\n' : '') + '\n' +
      'VARIETY (very important): the same kind of thing in different scenes gets its OWN design id and its own sound. Footsteps of one man walking slowly on stone, three guards marching on gravel and a child running on a wooden floor are three different designs. Make the id say what makes it different (e.g. "footsteps-guards-3-gravel-march"). Reuse one id only for truly the same thing again (same object, surface, number, size, speed and place). Never the same sound twice in a row.\n\n' +
      'RULES\n1. Targeted, never random. A sound only where something physical happens on screen or in the story at that moment (a machine, an impact, water, weather, a door, an animal, an engine). Read the scene code to find the exact second it happens and where it is in the frame.\n2. Times are seconds of the narration. Scene time t becomes narration time = the part\'s start + t (given for each part).\n3. Distance in metres from the camera, side from -1 (left) to 1 (right), over time. Use "path": [[seconds from the start of this sound, metres, side], ...]. A helicopter that flies in from far away and stops overhead: [[0, 400, -0.6], [6, 30, 0], [8, 25, 0]]. Make the path follow what the camera shows: when the camera flies towards it, the distance shrinks; when the camera goes under water, use space "underwater" from that moment (split it into two moments if needed).\n4. "drive" is the highs and lows of the action over the sound\'s own time, 0 to 1, read from the scene code and the words: how fast the door swings, how hard the lion roars, how much the engine works, when a hit lands. [[0, 0], [0.6, 1], [1.8, 0.3], [2.2, 0]] = a door that swings open fast, slows, then stops. The sound follows it exactly, so match it to the movement on screen.\n4a. Silence is a sound: drop the sounds about 0.5 to 1.5 s before the big turn of the story (the midpoint flip) and right before the peak, so the hit lands; put the strongest sound on the peak moment of the script (a last-second rescue, a reveal), not on every loud word.\n4b. "space" is one of: ' + Object.keys(D.SPACES).join(', ') + '.\n5. A thing that keeps going (engine, rotor, rain, river, wind, fire) is a loop: give "time" and "end". A single event (explosion, slam, splash) is a one-shot: give "time" only. Do not put a sound under every sentence: usually 1 to 4 per 20 seconds, plus the loops that run under the scenes they belong to. Keep the narration clear: volume 0.3 to 0.6 under speech, up to 1 between sentences.\n6. ' + NOVOICE + '\n7. Reuse a design from the library when the same thing appears (same id). A new thing gets a new id (lowercase-with-dashes, specific: "helicopter-bell-huey", not "helicopter") and goes into "new_designs" with exactly what it is (model, material, size, condition), which moments it must cover, "sounds_like" (one plain sentence on how it sounds, close by) and "search" (2 to 4 words to look it up in a sound library). The same plan is used to make the sounds in several ways (code, real recordings, AI sound makers), so describe the real thing, not a method.\n\n' +
      (ctx.film || '') + 'EMPHASIS: in each scene at most ONE sound is the main one, the sound the viewer must notice because the story turns on it. Give it "main": true (it is a little louder, and the background steps back for it). Most scenes have none.\n\n' + 'THE SOUND LIBRARY (reuse these ids)\n' + libTxt + '\n\nTHE PARTS\n' + parts + effects + world + '\n\nTHE SCENE CODE (what is really drawn and when; use it to time sounds exactly)\n' + codeTxt + '\n\n' +
      'Reply with one JSON code block only, exactly this shape:\n```json\n{"reply": "SOUND PLAN",\n "sounds": [{"time": 12.40, "end": 20.0, "label": "rescue helicopter arrives", "design": "helicopter-bell-huey", "path": [[0, 400, -0.6], [6, 30, 0], [7.6, 25, 0]], "drive": [[0, 0.6], [6, 1], [7.6, 0.8]], "space": "mountains", "volume": 0.7, "tier": 1, "main": false, "why": "the helicopter enters frame left at t = 3.1 in part 2"}],\n "new_designs": [{"id": "helicopter-bell-huey", "object": "Bell UH-1 Huey, two-blade main rotor, turbine engine", "needs": "arrives from far, hovers close overhead", "sounds_like": "A deep chopping wop-wop-wop with a hard slap on every blade and a rush of air.", "search": "huey helicopter hover"}]}\n```';
  };
  D.EXAMPLE = {
    id: 'helicopter-bell-huey', name: 'Helicopter (Bell UH-1 Huey)', words: 'helicopter chopper huey rotor',
    research: 'Searched: "Huey helicopter sound description", "why helicopters go wop wop", "UH-1 rotor blade slap". Two-blade main rotor at about 324 rpm = about 10.8 blade passes per second; the advancing blade tip goes near the speed of sound and makes a sharp slap (blade-vortex interaction), strongest when descending or turning. Turbine whine is high and steady. Tail rotor buzzes at about 55 passes per second.',
    sounds_like: 'A deep, chopping "wop-wop-wop" that you feel in your chest before you hear it clearly, with a hard cracking slap on every blade pass, a rushing roar of air pushed down by the rotor, a thin high turbine whine on top and a fast buzzing rasp from the tail. From far away it is a soft throbbing thud; as it comes closer every blade slap becomes a separate crack and the whine and buzz appear.',
    behaviour: 'Far away only the low throb and a dull wash carry; the slaps are smeared into a hum and the whine is gone. As it comes closer the slaps sharpen into single cracks, the roar of the down-wash grows, and the whine and tail buzz appear. Moving towards you everything is slightly higher (Doppler), moving away slightly lower. Overhead the down-wash roars and the slaps are loudest.',
    type: 'loop', length: 8, size_m: 15,
    layers: [
      { name: 'blade slap', job: 'texture', sounds_like: 'A hard, cracking, slightly metallic slap on every pass of the blade, about eleven a second, like a wet towel snapped right next to your ear, each slap with a short papery tail.', near: 'every slap is a separate sharp crack', far: 'slaps melt into a soft dull throb', carry: .45, level: .9, source: { type: 'pulses', rate: 10.8, jitter: .02, accent: [1, .82], smear_far: true, hit: { color: 'white', filter: 'bandpass', freq: 650, q: .9, decay: .045, tone: 90, tone_level: .35 } } },
      { name: 'low throb', job: 'body', sounds_like: 'A very deep, rounded, pumping pressure that rises and falls with each blade, more felt in the chest than heard, like a huge slow heart under everything.', near: 'a strong pumping pressure', far: 'still there: this is what you hear first from kilometres away', carry: .95, level: .8, wobble: { rate: 10.8, depth: .7 }, source: { type: 'noise', color: 'brown', filter: 'lowpass', freq: 140, q: .7 } },
      { name: 'down-wash', job: 'air', sounds_like: 'A broad rushing roar of air pushed down by the rotor, like a strong wind through a wide open window, swelling slightly with every blade.', near: 'a loud wide roar all around', far: 'a soft distant rush', carry: .6, level: .55, wobble: { rate: 10.8, depth: .25 }, source: { type: 'noise', color: 'pink', filter: 'bandpass', freq: 500, q: .6 } },
      { name: 'turbine whine', job: 'hum', sounds_like: 'A steady, breathy whine of the jet turbine under the chop, like a fast electric motor heard through a wall, smooth and never piercing.', near: 'a soft steady whine on top of the chop', far: 'gone: high sounds die first in the air', carry: .1, level: .16, source: { type: 'tone', wave: 'sine', freq: 1250, harmonics: [1, .2], noise: .4, vibrato: { rate: 4, depth: 6 }, filter: 'lowpass', filter_freq: 2200 } },
      { name: 'tail rotor buzz', job: 'texture', sounds_like: 'A fast buzzing rasp, much quicker than the main rotor, like a big angry insect or a playing card in bicycle spokes, coming from behind the main sound.', near: 'a clear fast buzz', far: 'lost under the main rotor', carry: .25, level: .3, pan: .2, source: { type: 'pulses', rate: 55, jitter: .01, smear_far: true, hit: { color: 'white', filter: 'bandpass', freq: 1100, q: 1.5, decay: .012 } } }
    ]
  };
  D.EXAMPLE2 = {
    id: 'door-creak-old-wood', name: 'Old wooden door creaking open, then shut', words: 'door creak hinge squeak wood',
    research: 'From David\'s sound lab (docs/sound-reference/lion_creatures_doors_v3.html): a hinge squeak is stick-slip friction. The pin sticks, then slips, many times a second; the slip rate follows the swing speed (wood about 22 to 380 slips a second, metal about 42 to 780). Each slip rings the wood and hinge modes (wood about 180 to 2450 Hz, quality 9 to 28). The closing pinch squeaks high (about 1850 to 2900 Hz). It must end with a dry stamp of wood on the frame, never a ringing bell.',
    sounds_like: 'A slow, rough, wooden groaning creak that rises into a thin, whining squeak as the door speeds up, stutters and catches when it slows down, then a short high pinch squeak as it closes and a dry, dead wooden thud on the frame with no ring at all.',
    behaviour: 'Close by every stick and slip is a separate tiny tick inside the creak and the final thud is sharp and woody; from the next room only the squeak\'s whine and a dull knock come through, darker and smaller. The creak follows the door: silent when it stops, higher when it swings faster.',
    type: 'oneshot', length: 4.5, size_m: 2, tone: { bass_db: 2, clarity: 1.1, denoise: .95 },
    layers: [
      { name: 'hinge squeak', job: 'texture', sounds_like: 'A rough, rhythmic wooden creak made of thousands of tiny ticks, rising to a thin whine when fast and stuttering into separate clicks when slow.', near: 'clear ticks inside a sharp creak', far: 'a soft whining squeak', carry: .35, level: 1, follow: 'rate', end: 4.35, source: { type: 'pulses', rate: 380, jitter: .25, smear_far: false, hit: { decay: .004, modes: [[180, 9, .65], [340, 14, .95], [620, 18, 1], [1050, 22, .85], [1680, 26, .55], [2450, 28, .3]] } } },
      { name: 'second hinge', job: 'texture', sounds_like: 'The lower hinge creaking a little lower and softer, slightly out of step with the first, which makes the creak sound thick and real.', near: 'a second creak under the first', far: 'merges into the first', carry: .3, level: .6, follow: 'rate', pan: -.2, end: 4.35, source: { type: 'pulses', rate: 280, jitter: .3, smear_far: false, hit: { decay: .004, modes: [[250, 12, .8], [460, 16, 1], [780, 20, .8], [1240, 24, .5]] } } },
      { name: 'closing pinch', job: 'snap', sounds_like: 'A short, high, tight squeak, like a wet finger on glass, just before the door meets the frame.', near: 'a sharp high squeak', far: 'a faint chirp', carry: .2, level: .5, start: 3.25, end: 4.3, envelope: { attack: .15, hold: .5, release: .3 }, source: { type: 'pulses', rate: 900, jitter: .05, smear_far: false, hit: { decay: .003, modes: [[1850, 24, 1], [2900, 24, .6]] } } },
      { name: 'dry stamp', job: 'body', sounds_like: 'A dead, dry knock of wood on the door frame with a deep thud behind it, over in a moment, with no ring and no tail.', near: 'a hard wooden thwack and a thud you feel', far: 'a dull knock', carry: .7, level: .9, start: 4.35, envelope: { attack: .001, hold: 0, release: .12 }, saturate: .3, source: { type: 'hits', times: [0], hit: { color: 'white', filter: 'bandpass', freq: 340, q: .75, decay: .004, tone: 48, tone_level: .55 } } }
    ]
  };
  var METHODS = 'PROVEN METHODS (from David\'s sound lab; copy these approaches, they sound real):\n' +
    '- MACHINES (helicopters, engines): pulses at the real rate from rpm x blades or cylinders, a low throb with wobble at the same rate, an air/wash layer, a thin whine on top. See example 1.\n' +
    '- FRICTION (creaking doors, hinges, ropes, wooden ships, brakes): stick-slip. A pulses layer whose rate follows the movement speed (follow "rate"; wood about 22 to 380 slips a second, metal 42 to 780), with high jitter, each slip ringing a bank of "modes" (wood about 180 to 2450 Hz with quality 9 to 28, metal 680 to 3650 Hz with quality 32 to 70). Two or three hinges offset in pitch (x1, x0.74, x1.37). A closing pinch squeak near 1850 to 2900 Hz. END DRY: a "hits" stamp (a 3 to 4 ms bandpass crack plus a 48 Hz thud), never ringing modes at the end. See example 2.\n' +
    '- IMPACTS (door slam, crash, fall): use "hits" for exact timing. Air rushing in before the hit, rising steeply (a noise layer, lowpass 100 to 720 Hz, level changes rising like t to the 4th power), then the crack (bandpass about 480 Hz, 3 ms), the seal thump (about 52 Hz, 24 ms) and the sub body (lowpass 110 Hz), latch clicks 2 ms before and 14 ms after (bandpass 2350 and 1850 Hz), a small rebound at +42 ms (about 62 Hz), and slap-backs off the walls at +14, +27, +44, +68 ms, each quieter and darker. Hard and loud, but dry: no bell, no ring.\n' +
    '- CREATURES (roars, growls, snarls; never human voices): the "voice" source. A glottal pulse at the real fundamental (lion roar about 66 to 98 Hz rising then falling, growl 48 to 68 Hz, snarl 94 to 68 Hz) with "grr" flutter about 20 a second, a sub-octave, and 4 formants with TIGHT bandwidths (about 68, 92, 145, 200 Hz) gliding from a closed jaw (about 225, 460, 1220, 1920 Hz) to an open jaw (about 395, 770, 1480, 1920 Hz), scaled for the throat size. Add a second voice layer an octave lower for the chest bass. Only a tiny inhale BEFORE the roar: no breath or wind noise during the voiced part (breath near 0, denoise high).\n' +
    '- EVERY SOUND: set "tone": {"bass_db": about 2 to 4.5 (a warm low shelf at 130 Hz), "clarity": about 1.1, "denoise": about 0.95 for clean sounds}. Keep each layer in its own band, use "saturate" 0.2 to 0.4 for weight on hard hits and roars, and let the moment\'s "drive" carry the highs and lows of the action (follow "rate" for speed, "pitch" for effort, "level" for strength).\n';
  D.designPrompt = function (P, needs, tag, opts) {
    return 'PROMPT ' + tag + ' · SOUND DESIGN\nYou design sound effects that code will make (no recordings). For each sound below follow these steps in order. Quality comes from being exact about how the real thing SOUNDS.\n\n' +
      'STEP 1 · RESEARCH (use web search). Search for how this exact thing sounds to a listener: descriptions by sound designers, pilots, mechanics, field recordists, physics of what makes each part of the sound (rates, pitches, rpm, how many blades or cylinders). Write what you found in "research" (sources and the numbers you will use). Describe how it SOUNDS, not how it is built.\n' +
      'STEP 2 · SOUND WORDS. In "sounds_like" describe the whole sound in long, vivid sound words (at least 20 words): pitch, texture, rhythm, weight, attack, tail, what it reminds you of.\n' +
      'STEP 3 · LAYERS. Split it into the parts a listener can pick out: at most 5 layers. Complex machines and big events use all 5 (a helicopter: blade slap, low throb, down-wash, turbine whine, tail rotor). Simple sounds use fewer. Every layer gets its own "sounds_like" (12+ words) and "near" and "far": what you hear of it close up and from far away.\n' +
      'STEP 4 · LOGIC. In "behaviour" explain how the whole sound changes with distance and movement, and set each layer\'s "carry" from it (1 = still heard from far away, like deep rumbles; 0 = only heard up close, like small details and high whines). The app adds the physics itself: the delay of sound, Doppler, air that removes highs far away, the echo of the space, and pulses that smear into a hum far away (smear_far).\n' +
      'STEP 5 · NUMBERS. Turn every layer into one source:\n' +
      '- noise: {"type": "noise", "color": "white|pink|brown", "filter": "lowpass|highpass|bandpass|none", "freq": Hz, "q": 0.3 to 20} — air, wash, roar, hiss, rumble (brown = deep).\n' +
      '- tone: {"type": "tone", "wave": "sine|triangle|sawtooth|square", "freq": Hz, "harmonics": [1, 0.5, ...] (optional, strength of each overtone), "noise": 0 to 1 (air in the tone), "vibrato": {"rate": Hz, "depth": cents}, "filter": "lowpass|highpass|bandpass" and "filter_freq": Hz (optional)} — whines, hums, motors, bells.\n' +
      '- pulses: {"type": "pulses", "rate": hits per second (from the real rpm, blades, cylinders, steps), "jitter": 0 to 0.5, "accent": [1, 0.8, ...] (a repeating pattern of strengths), "smear_far": true, "hit": {"color": "white|pink|brown", "filter": "bandpass|lowpass|highpass", "freq": Hz, "q": number, "decay": seconds to silence, "tone": Hz (optional body of each hit), "tone_level": 0 to 1}} — rotor slaps, engine firing, footsteps, ticking, hammering.\n' +
      '- grains: {"type": "grains", "density": per second, "freq": [low Hz, high Hz], "decay": [shortest s, longest s], "q": number, "color": "white"} — debris, crackle, rain, gravel, fire, splinters.\n' +
      '- hits: {"type": "hits", "times": [seconds from the layer start, ...], "amps": [1, 0.6, ...], "hit": {...same as a pulse hit...}} — single hits at exact moments: a latch click, a stamp, slap-backs, a knock.\n' +
      '- voice: {"type": "voice", "f0": Hz, "formants": [[Hz, bandwidth], up to 4], "formants_end": [[Hz, bandwidth], ...] (where the jaw ends), "grr": 0 to 1 (flutter), "flutter": about 20, "sub": 0 to 1 (sub-octave), "breath": 0 to 1, "tension": 0 to 1} — animal and creature calls only.\n' +
      'A pulse or hit can ring a bank of resonant modes instead of a filter: "hit": {"decay": seconds, "modes": [[Hz, quality, strength], ...up to 10]} — wood, metal, glass, hinges. High quality = long ring; keep endings dry with low quality and short decays.\n' +
      'Every layer also has: "level" 0 to 1, "carry" 0 to 1, "pan" -1 to 1 (offset), "follow": "level|rate|pitch|both|none" (how it follows the moment\'s drive curve: the highs and lows of the action on screen), "saturate" 0 to 1, and optional "start" and "end" (seconds, one-shots), "envelope": {"attack": s, "hold": s, "release": seconds to silence} (one-shots), "wobble": {"rate": Hz, "depth": 0 to 1} (a living rise and fall: gusts, rotor pumping at the blade rate), "changes": [[seconds, {"freq": x, "rate": x, "level": x}], ...] (multipliers over the sound\'s own time: an engine spooling up = rate 0.6 to 1; a blast darkening = freq 1 to 0.2).\n' +
      'The whole design: "type": "loop" (keeps going: engines, rotors, rain, fire, wind) or "oneshot" (one event, with "length" in seconds), "size_m" (the real size of the source in metres), "words" (search words for the library), "tone": {"bass_db", "clarity", "denoise"}.\n\n' + METHODS + '\n' +
      'RULES: ' + NOVOICE + ' NO HIGH RINGING: no pure whistles or long-ringing tones or modes above 2 kHz (the app checks it and limits mode quality above 2 kHz to 12); keep high layers breathy (tone noise 0.3 or more) and short. Only a thing that IS a tone (bell, alarm, beep) may set "tonal": true. At most 5 layers. Layers in real order in time (the crack before the blast, the debris after it). Each layer in its own frequency band so they do not fight. Numbers come from the research, not guesses.\n\n' +
      'THE SOUNDS TO DESIGN\n' + needs.map(function (n, i) { return (i + 1) + '. id "' + n.id + '": ' + (n.object || n.id) + (n.needs ? ' — must cover: ' + n.needs : '') }).join('\n') + '\n\n' +
      'THE EXAMPLES BELOW SHOW A WAY OF THINKING, NOT SOUNDS TO COPY: never reuse their layers, numbers or structure for another thing. Every design starts from the research on ITS own sound. Two designs in one reply must not share the same set of layer types and frequencies; if two sounds are alike, make them clearly different (size, material, speed, distance).' + (opts && opts.made && opts.made.length ? ' ALREADY MADE in this video (do not repeat them): ' + opts.made.join('; ') + '.' : '') + '\n\n' +
      'EXAMPLE 1 (a helicopter, all five layers):\n```json\n' + JSON.stringify(D.EXAMPLE, null, 1) + '\n```\n\nEXAMPLE 2 (a creaking door: stick-slip modes, a dry stamp, follows the door\'s speed):\n```json\n' + JSON.stringify(D.EXAMPLE2, null, 1) + '\n```\n\n' +
      'Reply with one JSON code block only: {"reply": "SOUND DESIGN ' + tag + '", "designs": [ one design per sound above, same shape as the example, using the ids given ]}';
  };
  /* what each fix button asks for, in sound-designer words */
  D.TIERS = 'TIERS (very important). Judge every scene from what is SHOWN and SAID, then give each sound a "tier":\n' +
    '- tier 1 = MUST-HAVE: the sound of what happens on screen or in the story right now (the person walking -> their footsteps; a group walking -> many steps; a door opens; an explosion; birds in a park; water dripping). Never miss one: a step, a door, a hit or an explosion with no sound breaks the video.\n' +
    '- tier 2 = BACKGROUND of the same scene: what is around it (people talking behind, distant traffic, wind in the trees, a room tone).\n' +
    '- tier 3 = EXTRA DETAIL that adds life (small rustles, a distant dog, a clock ticking).\n' +
    'Plan all tiers now. The person makes tier 1 first and may stop there, so tier 1 alone must already feel complete. The "how many" limit is for tiers 2 and 3; tier 1 is never left out.\n';
  D.FIXES = {
    redo: ['Redo it', 'Start again from new research on how the real thing sounds. Keep the id. Make it clearly better and clearly different from the version below.'],
    real: ['More real', 'It sounds fake or synthetic. Research the real recording again and match its textures, timing and the small irregular details (jitter, uneven hits, little rattles).'],
    clean: ['Clean it', 'It sounds dirty or messy. Remove the layers or noise that do not belong; keep each layer in its own band; no hiss or fizz that the real thing does not have.'],
    denoise: ['Denoise (hiss)', 'There is too much noise or hiss. Lower the noise in tones and voices ("noise", "breath"), raise "tone.denoise", narrow noisy layers or drop the noisiest one.'],
    clear: ['Clearer', 'It is muddy or unclear. Separate the layers in frequency, reduce overlapping low-mids, raise "tone.clarity" a little, make the attack of hits sharper.'],
    louder: ['Fuller / stronger', 'It is too weak. Make it bigger and stronger: more body (bass_db, a body layer), a little "saturate" on hits, a stronger attack.'],
    softer: ['Softer / gentler', 'It is too harsh or aggressive. Soften the attack, lower the bright layers, less saturate, rounder hits.'],
    shorter: ['Shorter', 'It goes on too long. Shorten the length and tails (release, decay).'],
    longer: ['Longer', 'It ends too soon. Make it longer, with a natural tail.'],
    darker: ['Darker', 'It is too bright or sharp. Lower the high layers and filters; no piercing tones.'],
    brighter: ['Brighter', 'It is dull. Add some high detail (texture layer, a little more clarity).'],
    noring: ['No ringing', 'There is a ringing or whistling tone. Remove narrow resonances above 2 kHz (lower q, fewer high modes) and steady high tones.'],
    variety: ['More than one', 'This sound is used more than once and must not sound the same each time. Make the extra variations asked below as separate designs: same object, but clearly different (speed, weight, surface, number, distance feel), each with its own id.']
  };
  /* one prompt for every sound you marked: the design now, where it is used, what the checks said, and what you asked */
  D.improvePrompt = function (items) {
    var parts = items.map(function (it, k) {
      var d = stripPrev(it.design); delete d.updated; delete d.created; delete d.note;
      var asks = (it.asks || []).filter(function (a) { return D.FIXES[a] }).map(function (a) { return '- ' + D.FIXES[a][0] + ': ' + D.FIXES[a][1] }).join('\n');
      var vars = it.more > 0 ? '\nVARIATIONS: also make ' + it.more + ' more design' + (it.more > 1 ? 's' : '') + ', ids ' + Array.from({ length: it.more }, function (_, i) { return '"' + d.id + '-v' + (i + 2) + '"' }).join(', ') + ' (same thing, clearly different each time).' : '';
      return '=============== SOUND ' + (k + 1) + ' of ' + items.length + ': ' + d.id + ' (' + d.name + ') ===============\n' +
        (it.uses && it.uses.length ? 'USED AT: ' + it.uses.join('; ') + '\n' : '') +
        (it.checks && it.checks.length ? 'THE APP\u2019S CHECKS FOUND: ' + it.checks.join('; ') + '\n' : '') +
        'WHAT TO FIX (from the person who listened):\n' + (asks || '- (see the note)') + (it.note ? '\nTHEIR NOTE: ' + it.note : '') + vars + '\n\nTHE DESIGN NOW:\n```json\n' + JSON.stringify(d, null, 1) + '\n```';
    }).join('\n\n');
    return 'PROMPT R01 · IMPROVE SOUND DESIGNS\nA person listened to these sounds (made by code from your layers; the app adds distance, Doppler, air and echo) and marked what to fix. Fix every one. Research with web search again when the fix is about how the real thing sounds. Keep each id (so the app replaces the old version; the old one is kept for undo). Keep at most 5 layers, keep every layer\u2019s "sounds_like", "near" and "far" true to the new numbers, and never copy the layers of another sound.\n\n' + NOVOICE + '\n\n' + parts +
      '\n\nReply with one JSON code block only: {"reply": "SOUND DESIGNS IMPROVED", "designs": [every fixed design, whole, plus any variations]}';
  };
  D.changePrompt = function (design, ask) {
    var d = stripPrev(design); delete d.updated; delete d.created; delete d.note;
    return 'PROMPT · CHANGE A SOUND DESIGN\nHere is a sound design that code renders (layers of noise, tone, pulses or grains; the app adds distance, Doppler, air and echo itself). Change it as asked. Research with web search again if the change is about how the real thing sounds. Keep the same id, keep at most 5 layers, keep every layer\'s "sounds_like", "near" and "far" up to date, and keep numbers tied to the research.\n\nWHAT TO CHANGE: ' + (ask || '(say what is wrong)') + '\n\nTHE DESIGN NOW:\n```json\n' + JSON.stringify(d, null, 1) + '\n```\n\n' + NOVOICE + '\n\nReply with one JSON code block only: {"reply": "SOUND DESIGN CHANGE", "designs": [the whole changed design]}';
  };
})();
