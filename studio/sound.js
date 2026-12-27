/* SOUND — background music that drops while the narrator speaks, and sound effects placed on the right moments.
   Music: your own file; it fades in, ducks under every piece of speech (from the audio map) and fades out.
   Effects: cues come from the video itself (whip joins and the big shake hits on key words) and, if you like, from a Sonnet prompt.
   Each cue gets a sound from your own folder first, then one made by code (studio/forge.js, rules in docs/SOUND-GUIDE.md), then Freesound (free key, CC0 only).
   "Redo" on a cue takes the next best sound. The final mix is brought to a YouTube-friendly loudness. */
(function () {
  'use strict';
  var SD = {}; window.SOUND = SD;
  function get(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v } catch (e) { return d } }
  function set(k, v) { try { if (v == null || v === '') localStorage.removeItem(k); else localStorage.setItem(k, v) } catch (e) { } }
  SD.fsKey = function () { return get('studio.freesoundKey', '') };
  SD.setFsKey = function (k) { set('studio.freesoundKey', String(k || '').trim()) };

  /* your own defaults (Set as my defaults) win over the app's */
  SD.USERDEF = null; try { SD.USERDEF = JSON.parse(localStorage.getItem('studio.soundDefaults') || 'null') } catch (e) { }
  SD.DEFKEYS = ['musicVol', 'duckDb', 'attack', 'release', 'hold', 'fadeIn', 'fadeOut', 'sfxVol', 'narrVol', 'level', 'clean', 'xfade', 'density'];
  SD.setUserDefaults = function (S) { var o = {}; SD.DEFKEYS.forEach(function (k) { if (S[k] !== undefined) o[k] = S[k] }); SD.USERDEF = o; try { localStorage.setItem('studio.soundDefaults', JSON.stringify(o)) } catch (e) { } if (window.STORE && STORE.setting) STORE.setting('soundDefaults', o).catch(function () { }); return o };
  SD.applyUserDefaults = function (S) { var u = SD.USERDEF || {}; SD.DEFKEYS.forEach(function (k) { if (u[k] !== undefined) S[k] = u[k] }); return S };
  SD.defaults = function () { return Object.assign({ music: null, musicVol: 0.35, musicStart: 0, duckDb: -10, attack: .3, release: 1.5, hold: 1.5, level: .6, clean: true, fadeIn: 1.5, fadeOut: 2.5, sfxLevel: true, density: 'few', loopMode: 'whole', loopA: null, loopB: null, xfade: 4, narrVol: 1, sfxVol: 0.8, cues: [], useHits: true, useWhips: true, listen: { voice: true, music: true, sfx: true } }, SD.USERDEF || {}) };
  SD.cfg = function (P) { // fills missing settings in place: the same object stays in use, so a change made while playing is never lost
    var d = SD.defaults(); if (!P.sound) P.sound = {}; Object.keys(d).forEach(function (k) { if (P.sound[k] === undefined) P.sound[k] = d[k] }); return P.sound };

  /* speech regions: pieces of the audio map joined when the gap is short, so the music does not pump */
  SD.speech = function (P) {
    var map = (P.timing && P.timing.map) || [], out = [];
    map.forEach(function (m) { var l = out[out.length - 1]; if (l && m[0] - l[1] < .6) l[1] = m[1]; else out.push([m[0], m[1]]) });
    return out;
  };
  /* the music level over the whole video, worked out in one go: down under speech, staying down through short pauses
     ("hold"), moving smoothly in decibels (attack / release), with the fade in and fade out on top. No jumps, no pumping. */
  SD.duckCurve = function (P, dur, step) {
    var S = SD.cfg(P), st = step || .02, n = Math.max(2, Math.ceil(dur / st) + 1), out = new Float32Array(n), hold = S.hold == null ? 1.5 : +S.hold;
    var reg = []; SD.speech(P).forEach(function (r) { var l = reg[reg.length - 1]; if (l && r[0] - l[1] < hold) l[1] = r[1]; else reg.push([r[0], r[1]]) });
    var k = 0, db = 0, aT = Math.max(.02, +S.attack || .3), rT = Math.max(.05, +S.release || 1.5), lead = Math.min(aT, .6);
    var aC = 1 - Math.exp(-st / (aT / 3)), rC = 1 - Math.exp(-st / (rT / 3)), v = S.musicVol, fi = Math.max(.01, S.fadeIn), fo = Math.max(.01, S.fadeOut);
    for (var i = 0; i < n; i++) {
      var t = i * st; while (k < reg.length && reg[k][1] < t) k++;
      var down = k < reg.length && t >= reg[k][0] - lead && t <= reg[k][1], tgt = down ? S.duckDb : 0;
      db += (tgt - db) * (tgt < db ? aC : rC);
      var env = Math.min(1, t / fi, Math.max(0, (dur - t) / fo));
      out[i] = v * Math.pow(10, db / 20) * Math.max(0, env);
    }
    return { curve: out, step: st, regions: reg };
  };
  function applyMusicGain(g, P, dur, t0, base) { // t0 = video time at context time `base`
    var c = SD.duckCurve(P, dur), i0 = Math.max(0, Math.min(c.curve.length - 2, Math.floor(t0 / c.step))), part = c.curve.slice(i0);
    g.gain.cancelScheduledValues(base); g.gain.setValueAtTime(part[0], base);
    if (part.length > 1) try { g.gain.setValueCurveAtTime(part, base + .001, Math.max(.05, dur - i0 * c.step)) } catch (e) { g.gain.value = part[0] }
  }

  /* ---------- the song itself: clean (cut rumble and hiss), level (loud parts down, quiet parts up, gently), and no peaks ---------- */
  var PREP = {};
  SD.prepMusic = function (key, buf, S) {
    var amt = Math.max(0, Math.min(1, S.level == null ? .6 : +S.level)), clean = S.clean !== false, k = key + '|' + amt + '|' + clean;
    if (!amt && !clean) return Promise.resolve(buf);
    if (PREP[k]) return PREP[k];
    var ch = buf.numberOfChannels, sr = buf.sampleRate, off = new OfflineAudioContext(ch, buf.length, sr), src = off.createBufferSource(), node = src; src.buffer = buf;
    if (clean) { var hp = off.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 32; hp.Q.value = .7; var lp = off.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 15000; lp.Q.value = .5; var hs = off.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 9000; hs.gain.value = -2; node.connect(hp); hp.connect(lp); lp.connect(hs); node = hs }
    node.connect(off.destination); src.start(0);
    PREP[k] = off.startRendering().then(function (b) {
      var d = [], c, i, j, N = b.length; for (c = 0; c < ch; c++) d.push(b.getChannelData(c));
      var blk = Math.round(sr * .05), nb = Math.ceil(N / blk), e = new Float32Array(nb);
      for (j = 0; j < nb; j++) { var a = 0, s0 = j * blk, s1 = Math.min(N, s0 + blk); for (i = s0; i < s1; i += 2) for (c = 0; c < ch; c++) a += d[c][i] * d[c][i]; e[j] = a / Math.max(1, (s1 - s0) / 2 * ch) }
      // loudness over about 1.5 s, the song's usual level, and a gentle gain toward it (at most 9 dB either way)
      var W = 15, lv = new Float32Array(nb);
      for (j = 0; j < nb; j++) { var sum = 0, cnt = 0; for (var q = Math.max(0, j - W); q <= Math.min(nb - 1, j + W); q++) { sum += e[q]; cnt++ } lv[j] = sum / cnt }
      var dbs = []; for (j = 0; j < nb; j++) if (lv[j] > 1e-7) dbs.push(10 * Math.log10(lv[j])); dbs.sort(function (x, y) { return x - y });
      var med = dbs.length ? dbs[Math.floor(dbs.length * .6)] : -20, gdb = new Float32Array(nb), sm = 0, sc = 1 - Math.exp(-1 / 10);
      for (j = 0; j < nb; j++) { var L = lv[j] > 1e-7 ? 10 * Math.log10(lv[j]) : med - 40, want = L < med - 30 ? 0 : Math.max(-9, Math.min(9, (med - L) * amt)); sm += (want - sm) * sc; gdb[j] = sm }
      var norm = Math.pow(10, (-20 - med) / 20);   // the song brought to about -20 dB, so Music volume means the same for every song
      for (j = 0; j < nb; j++) { var g0 = Math.pow(10, gdb[j] / 20) * norm, g1 = Math.pow(10, gdb[Math.min(nb - 1, j + 1)] / 20) * norm, s0b = j * blk, s1b = Math.min(N, s0b + blk);
        for (i = s0b; i < s1b; i++) { var g = g0 + (g1 - g0) * (i - s0b) / blk; for (c = 0; c < ch; c++) d[c][i] *= g } }
      // peaks: a soft limiter (looks 5 ms ahead, lets go over 150 ms)
      var la = Math.round(sr * .005), rel = 1 - Math.exp(-1 / (sr * .15)), gl = 1, lim = .89;
      for (i = 0; i < N; i++) { var pk = 0, ia = Math.min(N - 1, i + la); for (c = 0; c < ch; c++) pk = Math.max(pk, Math.abs(d[c][ia])); var need = pk > lim ? lim / pk : 1; if (need < gl) gl = need; else gl += (1 - gl) * rel; for (c = 0; c < ch; c++) d[c][i] *= gl }
      return b;
    });
    return PREP[k];
  };
  function musicBuf(P, blob) { var S = SD.cfg(P); return SD.decode(P.id + ':music', blob).then(function (b) { return SD.prepMusic(P.id + ':music:' + blob.size, b, S) }) }
  SD.musicBuf = musicBuf;

  /* ---------- cues ---------- */
  var LIB = {
    whoosh: 'whoosh swish transition', impact: 'impact hit boom cinematic', heavy: 'deep boom impact sub', soft: 'soft hit thud',
    heartbeat: 'heartbeat', ice: 'ice crack', splash: 'water splash', siren: 'ambulance siren distant', wind: 'cold wind', click: 'click beep', door: 'car door', engine: 'car engine start', footsteps: 'footsteps snow', breath: 'breath gasp'
  };
  SD.autoCues = function (P, built) {
    var S = SD.cfg(P), cues = [];
    (built || []).forEach(function (b, i) {
      if (S.useWhips && b.OUT === 'whip' && i < built.length - 1) cues.push({ t: Math.max(0, b.AUDIO_END - .25), label: 'Whip to part ' + (b.id + 1), query: LIB.whoosh, vol: .55, from: 'auto' });
      if (S.useHits) (b.HITS || []).forEach(function (h) { var t = b.AUDIO_START + h[0]; if (h[1] >= 9 && !cues.some(function (c) { return c.from === 'auto' && /hit/i.test(c.label) && Math.abs(c.t - t) < 8 })) cues.push({ t: b.AUDIO_START + h[0], label: (h[1] >= 10 ? 'Big hit' : 'Hit') + ' in part ' + b.id, query: h[1] >= 10 ? LIB.heavy : LIB.impact, vol: Math.min(.9, .35 + h[1] * .05), from: 'auto' }) });
    });
    return cues;
  };
  /* how many effects: Few / Some / Many -> the smallest gap between two effects, and the most in this video */
  SD.DENS = { short: { few: 9, some: 6, many: 4 }, long: { few: 20, some: 12, many: 7 } };
  SD.density = function (P) {
    var S = SD.cfg(P), dur = (P.timing && P.timing.duration) || 60, k = S.density || 'few', gap = SD.DENS[P.format === 'long' ? 'long' : 'short'][k] || 9;
    return { key: k, gap: gap, max: Math.max(2, Math.floor(dur / gap)), dur: dur };
  };
  /* things the narration names that usually make a sound: a tier 1 sound should be near each one that is seen or happens */
  SD.HINT = /\b(walk|walks|walked|walking|step|steps|stepped|footsteps?|run|runs|ran|running|march|marched|door|doors|gate|gates|knock|knocked|explo\w*|blast|bang|crash\w*|shot|shoots?|gun\w*|fire[sd]?|flames?|burn\w*|scream\w*|shout\w*|cry|cried|splash\w*|drip\w*|rain\w*|thunder|storm|wind|waves?|bell|bells|car|cars|engine|horse|horses|crowd|crowds|cheer\w*|glass|shatter\w*|slam\w*|punch\w*|hit|hits|struck|strike|fell|falls?|drop\w*|bird|birds|dog|dogs|clock|heartbeat|breath\w*|whip\w*|sword|swords|chain|chains|lock\w*)\b/i;
  SD.hints = function (P) {
    var W = (P.timing && P.timing.words) || [], out = [], last = {};
    W.forEach(function (w) { var m = SD.HINT.exec(String(w[0])); if (!m) return; var k = m[1].toLowerCase().replace(/(s|ed|ing)$/, ''); if (last[k] != null && w[1] - last[k] < 8) return; last[k] = w[1]; out.push({ word: String(w[0]).replace(/[^\w'-]/g, ''), t: w[1] }) });
    return out;
  };
  /* likely must-have moments with no sound near them (within 3 s), counting only the tiers that are on */
  SD.missing = function (P) {
    var S = SD.cfg(P), on = S.cues.filter(function (c) { return SD.cueActive(S, c) });
    var dm = (S.design && S.design.moments) || [];
    return SD.hints(P).filter(function (h) { return !on.some(function (c) { return Math.abs(c.t - h.t) < 3 }) && !dm.some(function (m) { return Math.abs(m.time - h.t) < 3 }) });
  };
  SD.TIERS = 'TIERS: judge every scene from what is SHOWN and SAID and give each sound a "tier": 1 = must-have (the sound of what happens: the person\u2019s footsteps, a group walking, a door, an explosion, birds in a park, dripping water; never miss one), 2 = background of the same scene (people behind, distant traffic, wind), 3 = extra detail (small rustles, a distant dog). Tier 1 alone must feel complete; the limit below is for tiers 2 and 3.\n';
  SD.densityRule = function (P) { var d = SD.density(P), hs = SD.hints(P).slice(0, 40); return SD.TIERS + (hs.length ? 'THE NARRATION NAMES (a tier 1 sound near each one that is seen or happens): ' + hs.map(function (x) { return x.word + '@' + x.t.toFixed(1) }).join(', ') + '\n' : '') + 'HOW MANY: at most ' + d.max + ' sound effects in this ' + Math.round(d.dur) + ' s video, at least ' + d.gap + ' s apart (fewer is fine). Quiet stretches are good: a sound only means something when it stands out.\n' };
  /* keep at most d.max effects, at least d.gap apart; the loudest / most important stay (sound-plan moments and files first) */
  SD.thin = function (P, cues) {
    var S = SD.cfg(P), d = SD.density(P), on = cues.filter(function (c) { return SD.cueActive(S, c) });
    var rank = function (c) { return (4 - (+c.tier || 1)) * 10 + (c.from === 'design' ? 3 : 0) + (c.pickFrom === 'file' ? 2 : 0) + (c.from === 'web' ? 1 : 0) + (c.vol || .5) };
    var keep = on.filter(function (c) { return +c.tier === 1 }), extra = 0;
    on.filter(function (c) { return +c.tier !== 1 }).sort(function (a, b) { return rank(b) - rank(a) }).forEach(function (c) { if (extra < d.max && keep.every(function (k) { return Math.abs(k.t - c.t) >= d.gap * .85 })) { keep.push(c); extra++ } });
    return { keep: keep, drop: on.filter(function (c) { return keep.indexOf(c) < 0 }) };
  };

  /* sameness: the same sound (file, Freesound id or code recipe) used again, and kinds that take over */
  SD.sameness = function (P) {
    var S = SD.cfg(P), seen = {}, rep = [], kinds = {}, on = S.cues.filter(function (c) { return !c.off && c.pickName });
    on.forEach(function (c) { var k = c.pickFrom === 'code' && c.code ? 'code:' + c.code.name + ':' + (c.code.p && c.code.p.take) : c.pickKey || c.pickName; if (seen[k]) rep.push([c, seen[k]]); else seen[k] = c;
      var kind = c.pickFrom === 'code' && c.code ? c.code.name : (c.query || c.label || '').toLowerCase().split(/\s+/).slice(-1)[0]; kinds[kind] = (kinds[kind] || 0) + 1 });
    var top = Object.keys(kinds).sort(function (a, b) { return kinds[b] - kinds[a] })[0];
    return { repeats: rep, top: top, topN: top ? kinds[top] : 0, n: on.length, heavy: on.length >= 5 && top && kinds[top] / on.length > .3 };
  };
  /* Freesound sound page -> its id */
  SD.fsId = function (url) { var m = /freesound\.org\/(?:people\/[^/]+\/sounds|s|sounds)\/(\d+)/.exec(String(url || '')); return m ? m[1] : null };
  /* download one Freesound sound by id (its high-quality preview), with its licence; non-commercial ones are refused */
  SD.freesoundGet = function (id, key) {
    var k = key || SD.fsKey(); if (!k) return Promise.reject(new Error('Add your free Freesound key in Settings so the app can download Freesound sounds by itself.'));
    return fetch('https://freesound.org/apiv2/sounds/' + id + '/?fields=id,name,previews,license,username,duration&token=' + encodeURIComponent(k)).then(function (r) {
      if (r.status === 404) throw new Error('This Freesound sound does not exist any more.'); if (!r.ok) throw new Error('Freesound answered ' + r.status + '.'); return r.json();
    }).then(function (j) {
      var lic = String(j.license || ''), u = j.previews && (j.previews['preview-hq-mp3'] || j.previews['preview-lq-mp3']);
      if (/-nc|noncommercial|sampling\+/i.test(lic)) throw new Error('This Freesound sound is non-commercial: not allowed on a monetized video. Pick another.');
      if (!u) throw new Error('Freesound gave no file for this sound.');
      var cc0 = /publicdomain\/zero|cc0/i.test(lic), by = /\/by\//i.test(lic) || /licenses\/by/i.test(lic);
      return fetch(u).then(function (r) { if (!r.ok) throw new Error('The Freesound file could not be downloaded.'); return r.blob() }).then(function (b) {
        return { blob: b, name: j.name, by: j.username, dur: j.duration, license: cc0 ? 'CC0' : by ? 'CC BY' : lic, credit: cc0 ? '' : '"' + j.name + '" by ' + j.username + ' (freesound.org, CC BY 4.0)' };
      });
    });
  };
  /* Living Ink: what the film itself reports (steps, doors, chairs, cuts) */
  SD.filmNote = function (P) { var I = window.INK, S = SD.cfg(P); if (!I || !I.on(P) || !window.FOLEY || (S.design && S.design.foley && S.design.foley.on === false)) return ''; return window.FOLEY.tell(I.heard(P), I.shoes(P)) };
  /* S6: real recorded sounds, found on the web by a model with web search, from many free libraries (not only one) */
  SD.SOURCES = [
    ['Pixabay Sound Effects', 'pixabay.com/sound-effects', 'Pixabay Content License: free, also for monetized videos, no credit needed'],
    ['Mixkit', 'mixkit.co/free-sound-effects', 'Mixkit Sound Effects Free License: free, no credit needed'],
    ['YouTube Audio Library (sound effects tab)', 'studio.youtube.com > Audio Library', 'free for YouTube videos, no credit needed'],
    ['Freesound', 'freesound.org', 'only CC0 (no credit) or CC BY (credit the author); never CC BY-NC'],
    ['Sonniss GameAudioGDC bundles', 'sonniss.com/gameaudiogdc', 'royalty-free, commercial use allowed, no credit needed'],
    ['OpenGameArt', 'opengameart.org', 'only CC0 or CC BY'],
    ['Zapsplat', 'zapsplat.com', 'free account; the free licence needs a credit to zapsplat.com'],
    ['SoundBible', 'soundbible.com', 'only items marked Public Domain or CC BY'],
    ['Uppbeat (sound effects)', 'uppbeat.io/sfx', 'free plan; check the credit it asks for']];
  /* list: the sounds of the plan [{ id, name, like, uses: ['0:12 door opens'], loop }] */
  SD.findPrompt = function (P, list) {
    return 'PROMPT S6 \u00B7 REAL RECORDINGS FOR THE PLANNED SOUNDS (use web search)\nThe sounds of a narrated ' + (P.format === 'long' ? 'long YouTube video' : 'YouTube Short') + ' are already planned. Your job: find a real recording for EACH sound in the list, in free online sound libraries. Use your web search: open the library pages and check that each recording really exists, what it sounds like (title, tags, description), its length and its licence. Do not add sounds and do not leave any out.\n\n' +
      'WHERE TO LOOK (search several; use the best matching recording for each sound):\n' + SD.SOURCES.map(function (x, i) { return (i + 1) + '. ' + x[0] + ' (' + x[1] + '): ' + x[2] }).join('\n') + '\n' +
      'NEVER use: anything "non-commercial" (NC), BBC Sound Effects (non-commercial licence), paid libraries, ripped movie or game sounds, or sounds with music or speech in them.\n\n' +
      'WHAT A GOOD CHOICE IS\n- The real thing, exactly as described: material, size, speed, number, place. Not a generic boom, bang or whoosh.\n- Recorded close and clean, with little echo: the app adds the distance and the room.\n- One event: 0.3 to 6 s. "keeps going" sounds: 10 to 30 s, steady.\n- Never the same recording for two sounds.\n- If the page shows where the useful part is, give cut_start and cut_end in seconds; otherwise 0 and the full length.\n\n' +
      'THE SOUNDS\n' + list.map(function (x, i) { return (i + 1) + '. id "' + x.id + '" \u2014 ' + x.name + (x.loop ? ' (keeps going)' : ' (one event)') + (x.like ? '. ' + x.like : '') + (x.uses && x.uses.length ? '. Used at: ' + x.uses.slice(0, 4).join('; ') : '') }).join('\n') +
      '\n\nANSWER with ONE ```json block and nothing else:\n{"reply": "REAL SOUNDS", "found": [{"id": "the id from the list, exactly", ' +
      '"options": [{"source": "library name", "title": "the exact title on the page", "url": "the direct page of that one sound", "license": "its licence", "credit": "the credit line for the description, or empty if none is needed", "length": seconds, "cut_start": seconds, "cut_end": seconds}]}]}\n' +
      'Give 2 or 3 options for each sound, from different libraries when you can, best first. Include a Freesound option (CC0 or CC BY) whenever a good one exists: the app downloads Freesound by itself, the others are downloaded by hand. Every url must be a real page you opened, never a guess.';
  };
  SD.parseFind = function (text) {
    text = String(text || ''); var m = /```(?:json)?\s*([\s\S]*?)```/.exec(text), src = m ? m[1] : text, a = src.indexOf('{'), b = src.lastIndexOf('}'), j = null;
    try { j = JSON.parse(src.slice(a, b + 1)) } catch (e) { return null }
    var list = j && (j.found || (Array.isArray(j.sounds) && j.sounds.some(function (x) { return x && x.options }) ? j.sounds : null)); if (!Array.isArray(list)) return null;
    function num(x, d) { x = +x; return isFinite(x) ? x : d }
    return list.filter(function (c) { return c && c.id }).map(function (c) {
      return { id: String(c.id), opts: (Array.isArray(c.options) ? c.options : []).filter(function (o) { return o && /^https?:\/\//.test(String(o.url || '')) && !/non.?commercial|\bNC\b|BY-NC/i.test(String(o.license || '')) && !/bbcrewind/i.test(String(o.url)) }).slice(0, 4).map(function (o) {
        var cs = Math.max(0, num(o.cut_start, 0)), ce = num(o.cut_end, 0);
        return { source: String(o.source || '').slice(0, 60), title: String(o.title || 'sound').slice(0, 120), url: String(o.url).slice(0, 500), license: String(o.license || '').slice(0, 120), credit: String(o.credit || '').trim().slice(0, 200), len: num(o.length, 0), cut: ce > cs + .05 ? { a: cs, b: ce } : null };
      }) };
    });
  };
  /* credit lines for the description: only sounds in use that need one, each once */
  SD.credits = function (P) {
    var S = SD.cfg(P), seen = {}, out = [];
    S.cues.forEach(function (c) { if (c.off || !c.pickName || !c.credit) return; var k = c.credit.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(c.credit) } });
    if (S.music && S.music.credit) out.unshift(S.music.credit);
    return out;
  };
  /* ---------- finding a sound ---------- */
  function tokens(s) { return String(s || '').toLowerCase().replace(/\.[a-z0-9]+$/, '').split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2 }) }
  SD.indexFolder = function (dir) {
    var out = [];
    function walk(d, depth, path) {
      if (depth > 3) return Promise.resolve();
      var jobs = [];
      return (async function () { for await (var e of d.values()) { if (e.kind === 'file' && /\.(wav|mp3|ogg|m4a|flac|aac|webm)$/i.test(e.name)) out.push({ name: e.name, path: path + e.name, h: e }); else if (e.kind === 'directory') jobs.push(walk(e, depth + 1, path + e.name + '/')) } return Promise.all(jobs) })();
    }
    return walk(dir, 0, '').then(function () { return out });
  };
  SD.indexFiles = function (list) {
    return Array.prototype.filter.call(list || [], function (f) { return /\.(wav|mp3|ogg|m4a|flac|aac|webm)$/i.test(f.name) })
      .map(function (f) { return { name: f.name, path: (f.webkitRelativePath || f.name).split('/').slice(1).join('/') || f.name, file: f } });
  };
  SD.matchFolder = function (files, query) {
    var q = tokens(query); if (!q.length) return [];
    return files.map(function (f) { var t = tokens(f.path), s = 0; q.forEach(function (w, i) { if (t.indexOf(w) >= 0) s += 3 - Math.min(2, i * .5); else if (t.some(function (x) { return x.indexOf(w) === 0 || w.indexOf(x) === 0 })) s += 1 }); return { f: f, s: s } })
      .filter(function (x) { return x.s > 0 }).sort(function (a, b) { return b.s - a.s }).slice(0, 8).map(function (x) { return { kind: 'folder', name: x.f.name, path: x.f.path, h: x.f.h, file: x.f.file } });
  };
  var BLOCKED = 'This browser blocked the connection to Freesound. In Brave: click the lion icon in the address bar and turn Shields off for this app, then try again. Also check the internet connection.';
  SD.freesound = function (query, key, long) {
    var k = key || SD.fsKey(); if (!k) return Promise.resolve([]);
    var u = 'https://freesound.org/apiv2/search/text/?query=' + encodeURIComponent(query) + '&filter=' + encodeURIComponent('license:"Creative Commons 0" duration:[' + (long ? '8 TO 60' : '0.2 TO 12') + ']') + '&fields=id,name,previews,duration,username&sort=score&page_size=8&token=' + encodeURIComponent(k);
    return fetch(u).catch(function () { throw new Error(BLOCKED) }).then(function (r) {
      if (r.status === 401 || r.status === 403) throw new Error('Freesound did not accept the key (error ' + r.status + '). Open Settings and paste the "Client secret/Api key" from freesound.org/apiv2/apply.');
      if (r.status === 429) throw new Error('Freesound says too many searches for now (error 429). Wait a minute and try again.');
      if (!r.ok) throw new Error('Freesound answered with error ' + r.status + '. Try again in a minute.');
      return r.json() })
      .then(function (j) { return (j.results || []).map(function (x) { return { kind: 'freesound', name: x.name, id: x.id, by: x.username, url: x.previews && (x.previews['preview-hq-mp3'] || x.previews['preview-lq-mp3']), dur: x.duration } }).filter(function (x) { return x.url }) });
  };
  /* related searches, used when the exact words find nothing: shorter words first, then sounds that do the same job */
  var RELATED = { beep: ['bleep', 'electronic beep', 'alarm beep'], alarm: ['siren', 'beep', 'alert'], crack: ['snap', 'break', 'ice crack'], ice: ['ice crack', 'freeze', 'crunch'], fall: ['thud', 'impact', 'body fall'], drop: ['thud', 'fall', 'impact'], thud: ['impact', 'hit', 'knock'], hit: ['impact', 'punch', 'thud'], punch: ['hit', 'impact'], impact: ['hit', 'thud', 'boom'],
    whoosh: ['swoosh', 'swish', 'woosh'], whip: ['whoosh', 'swish'], swoosh: ['whoosh', 'swish'], heart: ['heartbeat', 'heart beat', 'pulse'], heartbeat: ['heart beat', 'pulse'], monitor: ['heart monitor', 'beep', 'hospital beep'], splash: ['water splash', 'water'], water: ['splash', 'water drip', 'bubbles'], wind: ['cold wind', 'howling wind', 'wind blow'],
    door: ['door open', 'door close', 'door slam'], step: ['footstep', 'footsteps'], footsteps: ['footstep', 'walking'], phone: ['phone ring', 'phone vibrate', 'notification'], click: ['button click', 'tick'], tick: ['clock tick', 'click'], clock: ['clock tick', 'ticking'], breath: ['gasp', 'breathing', 'inhale'], gasp: ['breath', 'inhale'],
    boom: ['explosion', 'impact', 'thud'], siren: ['ambulance siren', 'alarm'], scream: ['shout', 'yell'], crowd: ['people talking', 'murmur'], paper: ['paper rustle', 'page turn'], rise: ['riser', 'swell'], riser: ['rise', 'swell'], ding: ['bell', 'chime'], bell: ['ding', 'chime'], pop: ['bubble pop', 'click'] };
  var GENERIC = ['impact', 'whoosh', 'click'];
  SD.related = function (query) {
    var STOP = ['the', 'and', 'with', 'from', 'into', 'onto', 'that', 'this', 'his', 'her', 'their', 'its', 'as', 'of', 'on', 'in', 'at', 'a', 'an'];
    var w = String(query || '').toLowerCase().split(/[^a-z0-9]+/).filter(function (x) { return x.length > 2 && STOP.indexOf(x) < 0 }), out = [];
    function base(x) { return RELATED[x] ? x : RELATED[x.replace(/e?s$/, '')] ? x.replace(/e?s$/, '') : RELATED[x.replace(/s$/, '')] ? x.replace(/s$/, '') : null }
    function add(q) { q = q.trim(); if (q && out.indexOf(q) < 0 && q !== String(query).toLowerCase().trim()) out.push(q) }
    var snd = w.map(base).filter(Boolean);
    snd.forEach(add);                                            // 1. the sound word alone: "beep"
    snd.forEach(function (x) { RELATED[x].forEach(add) });       // 2. sounds that do the same job: "bleep", "alarm beep"
    if (!snd.length) { if (w.length > 1) add(w.slice(-2).join(' ')); w.slice().reverse().forEach(add); GENERIC.forEach(add) } // 3. no sound word: shorter words, then a soft general sound
    return out.slice(0, 6);
  };
  SD.testKey = function (key) { return SD.freesound('beep', key).then(function (l) { return l.length }) };
  SD.fetchBlob = function (cand) {
    if (cand.kind === 'code') return window.FORGE.blob(cand.code);
    if (cand.kind === 'folder') return cand.file ? Promise.resolve(cand.file) : cand.h.getFile();
    return fetch(cand.url).catch(function () { throw new Error('The sound "' + cand.name + '" could not be downloaded from Freesound. ' + BLOCKED) })
      .then(function (r) { if (!r.ok) throw new Error('The sound "' + cand.name + '" could not be downloaded (error ' + r.status + ').'); return r.blob() });
  };
  /* the music file: its length and a picture of its loudness, for choosing where the song starts */
  SD.musicInfo = function (key, blob, n) {
    return SD.decode(key, blob).then(function (b) {
      var d = b.getChannelData(0), N = n || 400, step = Math.max(1, Math.floor(d.length / N)), out = [];
      for (var i = 0; i < N; i++) { var m = 0, o = i * step; for (var j = 0; j < step && o + j < d.length; j += 8) { var v = Math.abs(d[o + j]); if (v > m) m = v } out.push(m) }
      return { dur: b.duration, peaks: out };
    });
  };

  /* ---------- decoding and mixing ---------- */
  var DEC = {};
  SD.decode = function (key, blob) {
    if (DEC[key]) return DEC[key];
    DEC[key] = blob.arrayBuffer().then(function (ab) { return new OfflineAudioContext(2, 48000, 48000).decodeAudioData(ab) });
    DEC[key].catch(function () { delete DEC[key] });
    return DEC[key];
  };
  SD.forget = function (key) { delete DEC[key] };
  /* TWIN 2-for-1: move the other version's sounds onto this version's words.
     Each sound is placed where the same words are said in this version; a sound whose words are not in this version is left out. */
  var STOP = /^(the|and|but|that|this|with|from|then|they|them|their|there|were|was|have|has|had|into|onto|what|when|which|while|just|very|your|you|our|for|are|not|its|his|her|him|she|all|one|out|off|who|how|now|been|than|over)$/;
  function wkey(w) { var k = String(w).toLowerCase().replace(/[^a-z0-9]/g, ''); if (k.length < 3 || STOP.test(k)) return ''; return k.length > 4 ? k.replace(/(ing|ed|es|s)$/, '') : k }
  SD.twinTime = function (WL, WS, t, label) {
    var near = [], lab = String(label || '').toLowerCase().split(/[^a-z0-9]+/).map(wkey).filter(Boolean);
    WL.forEach(function (w) { if (Math.abs(w[1] - t) <= 2.5) { var k = wkey(w[0]); if (k) near.push({ k: k, d: w[1] - t }) } });
    if (!near.length && !lab.length) return null;
    var best = null, bs = 0;
    for (var j = 0; j < WS.length; j++) {
      var k = wkey(WS[j][0]); if (!k) continue;
      var anchor = near.filter(function (n) { return n.k === k })[0], isLab = lab.indexOf(k) >= 0; if (!anchor && !isLab) continue;
      var t0 = WS[j][1] - (anchor ? anchor.d : 0), sc = 0, seen = {};
      WS.forEach(function (w) { if (Math.abs(w[1] - t0) > 3) return; var kk = wkey(w[0]); if (!kk || seen[kk]) return; if (near.some(function (n) { return n.k === kk })) { seen[kk] = 1; sc += 1 } if (lab.indexOf(kk) >= 0) { seen[kk] = 1; sc += 1.5 } });
      if (sc > bs) { bs = sc; best = t0 }
    }
    return bs >= 2 ? Math.max(0, Math.round(best * 100) / 100) : null;
  };
  SD.mapTwin = function (src, dst) {
    var WL = (src.timing && src.timing.words) || [], WS = (dst.timing && dst.timing.words) || [];
    var from = JSON.parse(JSON.stringify(src.sound || {})), out = Object.assign({}, from), dur = WS.length ? WS[WS.length - 1][2] || WS[WS.length - 1][1] + 1 : 0, kept = 0, dropped = [];
    /* the sounds of the movement belong to the film of the other version: this version reads its own */
    if (from.cues) from.cues = from.cues.filter(function (c) { return !(c.from === 'design' && /^app-/.test(c.dmom || '')) }); if (from.design) { from.design.moments = (from.design.moments || []).filter(function (m) { return m.by !== 'app' }); delete from.design.foley }
    out.cues = (from.cues || []).map(function (c) {
      var t = SD.twinTime(WL, WS, c.t, c.label || c.name);
      if (t == null || (dur && t > dur + 1)) { dropped.push(c.label || c.name || 'sound'); return null }
      kept++; c.fromT = c.t; c.t = t; return c;
    }).filter(Boolean);
    var ids = {}; out.cues.forEach(function (c) { ids[c.id] = 1 });
    if (from.design) {
      out.design = from.design;
      out.design.moments = (from.design.moments || []).map(function (m) { var t = SD.twinTime(WL, WS, m.time, m.what || m.name || m.key); if (t == null) return null; m.time = t; return m }).filter(Boolean);
    }
    out.twinFrom = { id: src.id, name: src.name, at: Date.now(), kept: kept, dropped: dropped.length };
    return { sound: out, kept: kept, dropped: dropped, blobs: Object.keys(ids) };
  };
  function musicAt(S, b) { return Math.max(0, Math.min(+S.musicStart || 0, b.duration - 1)) }
  /* ---------- the music bed: the song plays from its start point, then a chosen part repeats with soft overlapping joins
     (each repeat fades in while the one before fades out, equal-power, so there is never a gap or a jump) ---------- */
  SD.loopRange = function (S, bdur) {
    var s0 = Math.max(0, Math.min(+S.musicStart || 0, bdur - 1)), A, B;
    if (S.loopMode === 'part' && S.loopA != null && S.loopB != null && S.loopB - S.loopA >= 4) { A = Math.max(0, Math.min(S.loopA, bdur - 4)); B = Math.max(A + 4, Math.min(S.loopB, bdur)) }
    else { A = s0; B = bdur }
    return { s0: s0, A: A, B: B };
  };
  SD.musicSegments = function (S, bdur, dur) {
    var r = SD.loopRange(S, bdur), L = r.B - r.A, X = Math.max(.3, Math.min(+S.xfade || 4, L / 2.5)), segs = [];
    var off = r.s0 < r.B - 1 ? r.s0 : r.A, len = r.B - off, at = 0, n = 0;
    while (at < dur && n < 2000) {
      segs.push({ at: at, off: off, len: len, fin: n ? X : 0, fout: X });
      at = at + len - X; off = r.A; len = L; n++;
    }
    return { segs: segs, X: X, A: r.A, B: r.B, s0: r.s0 };
  };
  /* equal-power fade on a gain param, from video time a to b; only the part after t0 is scheduled */
  function fade(param, up, a, b, t0, at) {
    var lo = Math.max(a, t0); if (b <= lo) return;
    var N = 24, curve = new Float32Array(N);
    for (var i = 0; i < N; i++) { var t = lo + (b - lo) * i / (N - 1), x = (t - a) / (b - a); curve[i] = up ? Math.sin(x * Math.PI / 2) : Math.cos(x * Math.PI / 2) }
    try { param.setValueCurveAtTime(curve, at(lo), Math.max(.01, b - lo)) } catch (e) { param.setValueAtTime(curve[N - 1], at(b)) }
  }
  /* schedule the bed on a context: out = the ducking gain node; t0 = video time at context time base */
  function scheduleMusic(ctx, buf, out, S, dur, t0, base, srcs) {
    var plan = SD.musicSegments(S, buf.duration, dur), at = function (t) { return base + (t - t0) };
    plan.segs.forEach(function (g) {
      var end = g.at + g.len; if (end <= t0) return;
      var src = ctx.createBufferSource(), gn = ctx.createGain(); src.buffer = buf; src.connect(gn); gn.connect(out);
      var skip = Math.max(0, t0 - g.at), x = g.at + skip;
      var inFin = g.fin && x < g.at + g.fin, inFout = end < dur && x > end - g.fout;
      if (!inFin && !inFout) gn.gain.setValueAtTime(1, at(x)); else gn.gain.value = 0;
      if (g.fin) fade(gn.gain, true, g.at, g.at + g.fin, t0, at);
      if (end < dur) fade(gn.gain, false, end - g.fout, end, t0, at);
      src.start(at(Math.max(t0, g.at)), g.off + skip, g.len - skip);
      if (srcs) srcs.push(src);
    });
    return plan;
  }
  SD.scheduleMusic = scheduleMusic;
  /* a good part of the song to repeat: steady and full (not the quiet intro or the ending), with ends that sound alike */
  SD.suggestLoop = function (buf) {
    var d = buf.getChannelData(0), sr = buf.sampleRate, fr = Math.round(sr * .5), n = Math.floor(d.length / fr), e = [];
    for (var i = 0; i < n; i++) { var a = 0; for (var j = i * fr; j < (i + 1) * fr; j += 4) a += d[j] * d[j]; e.push(Math.sqrt(a / (fr / 4))) }
    var sorted = e.slice().sort(function (a, b) { return a - b }), med = sorted[Math.floor(sorted.length / 2)] || 0, best = null;
    function win(k, w) { var s = 0, c = 0; for (var i = Math.max(0, k - w); i < Math.min(n, k + w); i++) { s += e[i]; c++ } return c ? s / c : 0 }
    var minL = Math.min(60, Math.max(16, Math.floor(n * .25))), maxL = Math.min(n - 4, 180);
    for (var A = Math.floor(n * .1); A < n * .6; A++) {
      for (var L = minL; L <= maxL && A + L < n - 4; L += 2) {
        var B = A + L, ea = win(A, 6), eb = win(B, 6); if (ea < med * .7 || eb < med * .7) continue;
        var steady = 0; for (var k = A; k < B; k += 2) steady += Math.abs(e[k] - med); steady /= (L / 2);
        var sc = -Math.abs(ea - eb) / (med || 1) * 3 - steady / (med || 1) + L / maxL * .4;
        if (!best || sc > best.sc) best = { sc: sc, A: A * .5, B: B * .5 };
      }
    }
    return best ? { A: Math.round(best.A * 10) / 10, B: Math.round(best.B * 10) / 10 } : { A: 0, B: buf.duration };
  };
  /* hear the join: 6 s before the end of the repeated part, the soft join, and 6 s after */
  SD.joinPreview = function (buf, S) {
    var plan = SD.musicSegments(S, buf.duration, 1e9), g1 = plan.segs[0], j = g1.at + g1.len - plan.X, from = Math.max(0, j - 6), len = plan.X + 12;
    var off = new OfflineAudioContext(2, Math.ceil(len * 48000), 48000), out = off.createGain(); out.gain.value = 1; out.connect(off.destination);
    scheduleMusic(off, buf, out, S, from + len, from, 0, null);
    return off.startRendering();
  };
  /* where the sound really is: the quiet start and end are cut off (-45 dB) */
  SD.trimSilence = function (buf) {
    var d = buf.getChannelData(0), lim = Math.pow(10, -45 / 20), a = 0, b = d.length - 1;
    while (a < b && Math.abs(d[a]) < lim) a++; while (b > a && Math.abs(d[b]) < lim) b--;
    return { a: Math.max(0, a / buf.sampleRate - .01), b: Math.min(buf.duration, b / buf.sampleRate + .05) };
  };
  function cueSpan(c, b) { var a = c.cut ? Math.max(0, Math.min(+c.cut.a || 0, b.duration - .05)) : 0, e = c.cut && c.cut.b ? Math.max(a + .05, Math.min(+c.cut.b, b.duration)) : b.duration; return { a: a, len: e - a } }
  /* ---------- sound tiers: 1 must-have, 2 background of the scene, 3 extra detail. Few/Low = tier 1, Some/Mid = up to 2, Many/High = up to 3 ---------- */
  SD.TIERMAX = { min: 1, few: 1, some: 2, many: 3, low: 1, mid: 2, high: 3 };
  SD.tierMax = function (S, c) { var k = c && c.from === 'design' ? (S.design && S.design.count) || 'mid' : S.density || 'few'; return SD.TIERMAX[k] || 3 };
  SD.cueActive = function (S, c) { return !c.off && !c.skip && (+c.tier || 1) <= SD.tierMax(S, c) };
  /* ---------- even out the effects: every sound brought to the same loudness for its kind (one-shot or ambience), peaks kept safe ---------- */
  var NORM = {};
  SD.cueNorm = function (c, b) {
    var sp = cueSpan(c, b), k = c.id + '|' + (c.pickKey || '') + '|' + sp.a.toFixed(2) + '|' + sp.len.toFixed(2) + '|' + b.length;
    if (NORM[k]) return NORM[k];
    var sr = b.sampleRate, a0 = Math.floor(sp.a * sr), a1 = Math.min(b.length, a0 + Math.floor(sp.len * sr)), fr = Math.max(64, Math.round(sr * .05)), en = [], pk = 0, chs = [];
    for (var ch = 0; ch < b.numberOfChannels; ch++) chs.push(b.getChannelData(ch));
    for (var i = a0; i < a1; i += fr) { var e = 0, n = 0; for (var j = i; j < Math.min(a1, i + fr); j += 2) { for (ch = 0; ch < chs.length; ch++) { var v = chs[ch][j]; e += v * v; if (Math.abs(v) > pk) pk = Math.abs(v) } n += chs.length } en.push(n ? e / n : 0) }
    en.sort(function (x, y) { return y - x }); var top = en.slice(0, Math.max(1, Math.ceil(en.length / 2))), m = top.reduce(function (x, y) { return x + y }, 0) / top.length;
    var db = m > 1e-9 ? 10 * Math.log10(m) : -80, amb = sp.len > 6 || /ambien|wind|rain|room|crowd|murmur|traffic|forest|night|sea|ocean|river|birds?\b/i.test((c.label || '') + ' ' + (c.query || ''));
    var target = amb ? -27 : -19, g = Math.pow(10, Math.max(-12, Math.min(18, target - db)) / 20);
    if (pk * g > .95) g = .95 / Math.max(pk, 1e-6);
    NORM[k] = g; return g;
  };
  /* ---------- NORMAL LOUDNESS: every effect is measured the way ears hear it and set to one level under the voice of THIS video.
     So no effect is very loud while another one next to it is very soft. What matters is only a little stronger (1.5 to 2.5 dB between the tiers),
     long backgrounds sit lower and step back 3 dB while a tier 1 sound plays. The volumes a chat writes in a plan are not used ---------- */
  SD.TIERDB = { 1: 0, 2: -1.5, 3: -2.5 }; SD.UNDER = 5; SD.BACK = 11;
  function biq(b0, b1, b2, a1, a2) { var x1 = 0, x2 = 0, y1 = 0, y2 = 0; return function (x) { var y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y } }
  function kfilter(sr) { // the ear's curve (ITU BS.1770)
    var K = Math.tan(Math.PI * 1681.974 / sr), Q = .70718, V = Math.pow(10, 3.99984 / 20), Vb = Math.pow(V, .49967), a0 = 1 + K / Q + K * K, f = biq((V + Vb * K / Q + K * K) / a0, 2 * (K * K - V) / a0, (V - Vb * K / Q + K * K) / a0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0);
    var K2 = Math.tan(Math.PI * 38.1355 / sr), Q2 = .50033, d = 1 + K2 / Q2 + K2 * K2, g = biq(1, -2, 1, 2 * (K2 * K2 - 1) / d, (1 - K2 / Q2 + K2 * K2) / d); return function (x) { return g(f(x)) } }
  /* how loud a piece sounds, in dB. Short: its loudest 0.4 s. Long: the parts that really sound (silence between steps does not count) */
  SD.loud = function (b, from, len) {
    var sr = b.sampleRate, i0 = Math.floor((from || 0) * sr), i1 = Math.min(b.length, i0 + Math.floor((len == null ? b.duration : len) * sr)), bl = Math.round(sr * .05), n = Math.max(1, Math.ceil((i1 - i0) / bl)), E = new Float64Array(n), pk = 0;
    for (var c = 0; c < b.numberOfChannels; c++) { var d = b.getChannelData(c), k = kfilter(sr); for (var i = i0; i < i1; i++) { var v = d[i], y = k(v); if (v > pk) pk = v; else if (-v > pk) pk = -v; E[Math.floor((i - i0) / bl)] += y * y } }
    var W = Math.min(8, Math.max(4, n)), win = [], sum = 0, mx = 0; for (i = 0; i < n; i++) { sum += E[i]; if (i >= W) sum -= E[i - W]; if (i >= W - 1 || i === n - 1) { var m = Math.max(0, sum) / (W * bl); win.push(m); if (m > mx) mx = m } }
    if (!(mx > 1e-10)) return { db: -90, pk: pk }; var use = mx; if (n > 80) { var g = win.filter(function (x) { return x > mx * .063 }); use = g.reduce(function (x, y) { return x + y }, 0) / g.length } return { db: -.691 + 10 * Math.log10(use), pk: pk };
  };
  var VL = new WeakMap(), READY = new WeakMap();
  SD.voiceLevel = function (S, buf) { if (!buf) return -20; var v = VL.get(buf); if (v == null) { v = SD.loud(buf).db; VL.set(buf, v) } return Math.max(-34, Math.min(-10, (v < -60 ? -20 : v) + 20 * Math.log10(Math.max(.05, S.narrVol == null ? 1 : +S.narrVol)))) };
  SD.isBack = function (c, len) { return !/^app-/.test(c.dmom || '') && (((+c.tier || 1) > 1 && len > 4) || (len > 3 && /ambien|wind|rain|room tone|crowd|murmur|traffic|forest|night|ocean|river|birds?\b/i.test((c.label || '') + ' ' + (c.query || ''))) || len > 12) };
  SD.trim = function (c) { var t = +c.trim || 0; if (c.from !== 'design' && c.vol) t += Math.max(-4, Math.min(4, 20 * Math.log10(c.vol / .6))); return Math.max(-12, Math.min(9, t)) };
  function limit(D, lim, sr) { var N = D[0].length, la = Math.round(sr * .003), rel = 1 - Math.exp(-1 / (sr * .09)), att = 1 - Math.exp(-1 / (sr * .0008)), g = 1, i, c; for (i = 0; i < N; i++) { var p = 0, j = Math.min(N - 1, i + la); for (c = 0; c < D.length; c++) p = Math.max(p, Math.abs(D[c][i]), Math.abs(D[c][j])); var need = p > lim ? lim / p : 1; g += (need - g) * (need < g ? att : rel); for (c = 0; c < D.length; c++) { var v = D[c][i] * g; D[c][i] = v > lim ? lim : v < -lim ? -lim : v } } }
  /* the sound at its place in the mix: gently evened inside (long ones), brought to the level, peaks caught */
  SD.level = function (b, sp, want, even) {
    var sr = b.sampleRate, L = SD.loud(b, sp.a, sp.len), out = new AudioBuffer({ numberOfChannels: b.numberOfChannels, length: b.length, sampleRate: sr }), D = [], c, i; for (c = 0; c < b.numberOfChannels; c++) { out.copyToChannel(b.getChannelData(c), c); D.push(out.getChannelData(c)) } if (L.db < -80) return { buf: out, db: -90 };
    if (even && sp.len > 3) { var bl = Math.round(sr * .1), n = Math.ceil(b.length / bl), G = new Float32Array(n + 1), e = []; for (i = 0; i < n; i++) { var s = 0; for (c = 0; c < D.length; c++) for (var j = i * bl; j < Math.min(b.length, (i + 1) * bl); j += 3) s += D[c][j] * D[c][j]; e.push(s) } var top = Math.max.apply(null, e), sm = 0;
      for (i = 0; i < n; i++) { var w = 0, k = 0; for (j = Math.max(0, i - 6); j <= Math.min(n - 1, i + 6); j++) { w += e[j]; k++ } w /= k; var ref = 0; /* loud parts come down, soft parts come up, at most 6 dB, silence stays silence */ var q = w > top * 3e-4 ? 10 * Math.log10(w / (top * .3)) : 0; ref = Math.max(-6, Math.min(6, -q * .5)); sm += (ref - sm) * .25; G[i] = Math.pow(10, sm / 20) } G[n] = G[n - 1];
      for (c = 0; c < D.length; c++) for (i = 0; i < b.length; i++) { var p = i / bl, p0 = p | 0; D[c][i] *= G[p0] + (G[p0 + 1] - G[p0]) * (p - p0) } L = SD.loud(out, sp.a, sp.len) }
    for (var r = 0; r < 3; r++) { var up = Math.pow(10, Math.max(-40, Math.min(r ? 6 : 34, want - L.db)) / 20); for (c = 0; c < D.length; c++) for (i = 0; i < b.length; i++) D[c][i] *= up; if (L.pk * up > .7) limit(D, .7, sr); L = SD.loud(out, sp.a, sp.len); if (Math.abs(want - L.db) < .5) break }
    return { buf: out, db: L.db };
  };
  SD.place = function (S, c, b, V) {
    var sp = cueSpan(c, b), back = SD.isBack(c, sp.len), want = V - (back ? SD.BACK : SD.UNDER) + (back ? 0 : SD.TIERDB[+c.tier || 1] || 0) + (SD.isMain(S, c) ? 1.5 : 0) + SD.trim(c), k = [sp.a.toFixed(2), sp.len.toFixed(2), want.toFixed(1)].join('|'), m = READY.get(b); if (!m) READY.set(b, m = {});
    if (!m[k]) { Object.keys(m).slice(0, -2).forEach(function (x) { delete m[x] }); m[k] = SD.level(b, sp, want, true) } return { buf: m[k].buf, db: m[k].db, back: back };
  };
  /* done in small pieces, so the page stays alive while many effects are measured */
  SD.warm = function (S, bufs, V) { var i = 0; function go() { var t = Date.now(); while (i < S.cues.length && Date.now() - t < 40) { var c = S.cues[i], b = bufs[2 + i]; i++; if (b && SD.cueActive(S, c)) SD.place(S, c, b, V) } return i < S.cues.length ? new Promise(function (ok) { setTimeout(ok, 0) }).then(go) : bufs } return Promise.resolve().then(go) };
  SD.fxGain = function (S) { return Math.max(0, +S.sfxVol) / .8 };
  /* what the loudness step shows: how far under the voice every effect that plays really is */
  SD.levels = function (P, blobs) {
    var S = SD.cfg(P), on = S.cues.filter(function (c) { return SD.cueActive(S, c) && blobs.sfx && blobs.sfx[c.id] });
    return (blobs.narr ? SD.decode(P.id + ':narr', blobs.narr) : Promise.resolve(null)).then(function (n) { var V = SD.voiceLevel(S, n), out = [], f = 20 * Math.log10(Math.max(.01, SD.fxGain(S))); return on.reduce(function (p, c) { return p.then(function () { return SD.decode(P.id + ':sfx:' + c.id + ':' + (c.pickKey || ''), blobs.sfx[c.id]).then(function (b) { var x = SD.place(S, c, b, V); out.push({ c: c, under: x.db + f - V, back: x.back, silent: x.db < -60 }) }).catch(function () { out.push({ c: c, silent: true }) }) }) }, Promise.resolve()).then(function () { return { voice: V, list: out } }) });
  };
  SD.isMain = function (S, c) { return !!(c.star || (c.dmom && ((S.design && S.design.moments) || []).some(function (m) { return m.key === c.dmom && m.star }))) };
  SD.emphasis = function (S, c) { return S.sfxLevel === false ? 1 : Math.pow(10, ((SD.TIERDB[+c.tier || 1] || 0) + (SD.isMain(S, c) ? 1.5 : 0)) / 20) };
  SD.dips = function (S, bufs) { if (S.sfxLevel === false) return []; var L = []; S.cues.forEach(function (c, i) { var b = bufs[2 + i]; if (!b || (+c.tier || 1) !== 1 || !SD.cueActive(S, c)) return; var sp = cueSpan(c, b); if (sp.len > 6 && !(c.dmom && /^app-/.test(c.dmom))) return; L.push([c.t, c.t + sp.len]) }); L.sort(function (a, b) { return a[0] - b[0] }); return L.reduce(function (o, x) { var l = o[o.length - 1]; if (l && x[0] <= l[1] + .6) l[1] = Math.max(l[1], x[1]); else o.push(x.slice()); return o }, []) };
  function playCue(ctx, c, b, gain, when, skip, srcs, dips) {
    var sp = cueSpan(c, b), s = ctx.createBufferSource(), g = ctx.createGain(), out = ctx.destination; s.buffer = b; s.connect(g);
    if (dips && dips.length && sp.len > 2.5 && ((+c.tier || 1) > 1 || sp.len > 6 && !/^app-/.test(c.dmom || ''))) { var dg = ctx.createGain(), t0v = c.t + skip; dg.gain.setValueAtTime(1, when); dips.forEach(function (d) { if (d[1] <= t0v || d[0] >= c.t + sp.len) return; dg.gain.setTargetAtTime(.71, Math.max(when, when + d[0] - t0v - .1), .06); dg.gain.setTargetAtTime(1, when + d[1] - t0v, .35) }); dg.connect(out); out = dg }
    g.connect(out);
    var t = when, fi = c.cut && c.cut.fi || 0, fo = c.cut && c.cut.fo != null ? c.cut.fo : (c.cut ? .03 : 0), left = sp.len - skip; if (left <= 0) return;
    g.gain.setValueAtTime(fi && !skip ? 0 : gain, t); if (fi && !skip) g.gain.linearRampToValueAtTime(gain, t + Math.min(fi, left));
    if (fo) { g.gain.setValueAtTime(gain, t + Math.max(0, left - fo)); g.gain.linearRampToValueAtTime(0, t + left) }
    s.start(t, sp.a + skip, left); if (srcs) srcs.push(s);
  }
  SD.cueSpan = cueSpan;
  /* the whole soundtrack as one buffer (for the MP4); blobs: { narr, music, sfx: {cueId: blob} } */
  SD.mix = function (P, dur, blobs) {
    var S = SD.cfg(P), NV = null;
    return Promise.all([blobs.narr ? SD.decode(P.id + ':narr', blobs.narr) : null, blobs.music ? musicBuf(P, blobs.music) : null].concat(S.cues.map(function (c) { var b = blobs.sfx && blobs.sfx[c.id]; return b ? SD.decode(P.id + ':sfx:' + c.id + ':' + (c.pickKey || ''), b) : null })))
      .then(function (bufs) { return SD.warm(S, bufs, SD.voiceLevel(S, NV || bufs[0])) }).then(function (bufs) {
        var off = new OfflineAudioContext(2, Math.ceil(dur * 48000), 48000);
        if (bufs[0]) { var n = off.createBufferSource(), ng = off.createGain(); ng.gain.value = S.narrVol; n.buffer = bufs[0]; n.connect(ng); ng.connect(off.destination); n.start(0) }
        if (bufs[1]) { var mg = off.createGain(); mg.connect(off.destination); applyMusicGain(mg, P, dur, 0, 0); scheduleMusic(off, bufs[1], mg, S, dur, 0, 0, null) }
        var dipL = SD.dips(S, bufs), Vo = SD.voiceLevel(S, NV || bufs[0]);
        S.cues.forEach(function (c, i) { var b = bufs[2 + i]; if (!b || !SD.cueActive(S, c)) return; playCue(off, c, SD.place(S, c, b, Vo).buf, SD.fxGain(S), Math.max(0, c.t), 0, null, dipL) });
        return off.startRendering();
      }).then(function (buf) { return SD.loudness(buf, -14, -1) });
  };
  /* live preview from time t0 (returns a stop function) */
  var LIVE = null;
  SD.play = function (P, t0, dur, blobs, layers) {
    SD.stop();
    var L = layers || { voice: true, music: true, sfx: true }, NV = null, nb = blobs.narr; blobs = { narr: L.voice ? blobs.narr : null, music: L.music ? blobs.music : null, sfx: L.sfx ? blobs.sfx : {} };
    var S = SD.cfg(P), ctx = new (window.AudioContext || window.webkitAudioContext)(), live = { ctx: ctx, srcs: [], t0: t0, base: 0 };
    LIVE = live;
    return (nb ? SD.decode(P.id + ':narr', nb).then(function (b) { NV = b }).catch(function () { }) : Promise.resolve()).then(function () { return Promise.all([blobs.narr ? SD.decode(P.id + ':narr', blobs.narr) : null, blobs.music ? musicBuf(P, blobs.music) : null].concat(S.cues.map(function (c) { var b = blobs.sfx && blobs.sfx[c.id]; return b ? SD.decode(P.id + ':sfx:' + c.id + ':' + (c.pickKey || ''), b) : null }))) })
      .then(function (bufs) { return SD.warm(S, bufs, SD.voiceLevel(S, NV || bufs[0])) }).then(function (bufs) {
        if (LIVE !== live) return live;
        var base = ctx.currentTime + .08; live.base = base;
        if (bufs[0]) { var n = ctx.createBufferSource(), ng = ctx.createGain(); ng.gain.value = S.narrVol; n.buffer = bufs[0]; n.connect(ng); ng.connect(ctx.destination); n.start(base, t0); live.srcs.push(n) }
        if (bufs[1]) { var mg = ctx.createGain(); mg.connect(ctx.destination); applyMusicGain(mg, P, dur, t0, base); scheduleMusic(ctx, bufs[1], mg, S, dur, t0, base, live.srcs) }
        var dipL = SD.dips(S, bufs), Vo = SD.voiceLevel(S, NV || bufs[0]);
        S.cues.forEach(function (c, i) { var b = bufs[2 + i]; if (!b || !SD.cueActive(S, c)) return; var sp = cueSpan(c, b); if (c.t + sp.len < t0) return; playCue(ctx, c, SD.place(S, c, b, Vo).buf, SD.fxGain(S), base + Math.max(0, c.t - t0), Math.max(0, t0 - c.t), live.srcs, dipL) });
        return live;
      });
  };
  SD.now = function () { return LIVE && LIVE.base ? LIVE.t0 + (LIVE.ctx.currentTime - LIVE.base) : null };
  SD.stop = function () { if (!LIVE) return; var l = LIVE; LIVE = null; l.srcs.forEach(function (s) { try { s.stop() } catch (e) { } }); shut(l.ctx) };
  function shut(c) { try { if (c && c.state !== 'closed') { var r = c.close(); if (r && r.catch) r.catch(function () { }) } } catch (e) { } }
  var ONE = null;
  SD.stopOne = function () { if (ONE) { try { ONE.s.stop() } catch (e) {} shut(ONE.ctx); ONE = null } };
  /* one sound alone; from = start second, len = how long (the song preview plays 12 s) */
  SD.playOne = function (key, blob, vol, from, len) {
    SD.stopOne();
    return SD.decode(key, blob).then(function (b) { var ctx = new (window.AudioContext || window.webkitAudioContext)(), s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = vol == null ? .8 : vol; s.buffer = b; s.connect(g); g.connect(ctx.destination);
      var me = { ctx: ctx, s: s }; ONE = me; s.start(0, from || 0, len || undefined); s.onended = function () { if (ONE === me) ONE = null; shut(ctx) }; return me });
  };
  SD.hear = function (buf) { SD.stopOne(); var b = SD.level(buf, { a: 0, len: buf.duration }, -18, false).buf, ctx = new (window.AudioContext || window.webkitAudioContext)(), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); var me = { ctx: ctx, s: s }; ONE = me; return new Promise(function (ok) { s.onended = function () { var on = ONE === me; if (on) ONE = null; shut(ctx); ok(on) }; s.start(0) }) };
  SD.hearBlob = function (blob) { return SD.decode('hear' + Math.random(), blob).then(SD.hear) };
  /* a gentle gain so the mix sits near the target loudness without clipping */
  SD.loudness = function (buf, target, ceil) {
    var ch = [], n = buf.length, sum = 0, cnt = 0, pk = 0; for (var c = 0; c < buf.numberOfChannels; c++) ch.push(buf.getChannelData(c));
    var win = 4800; for (var i = 0; i + win <= n; i += win) { var a = 0; for (var j = i; j < i + win; j++) { var x = ch[0][j]; a += x * x; var y = Math.abs(x); if (y > pk) pk = y; if (ch[1]) { y = Math.abs(ch[1][j]); if (y > pk) pk = y } } a /= win; if (a > 1e-5) { sum += a; cnt++ } }
    if (!cnt || !pk) return buf;
    var rms = 10 * Math.log10(sum / cnt), g = Math.min(6, Math.pow(10, (target - 2 - rms) / 20)), lim = Math.pow(10, ceil / 20);
    var soft = function (v) { var a = Math.abs(v); return a <= lim * .8 ? v : Math.sign(v) * (lim * .8 + (lim * .2) * Math.tanh((a - lim * .8) / (lim * .2))) };
    ch.forEach(function (d) { for (var i = 0; i < n; i++) d[i] = soft(d[i] * g) });
    return buf;
  };
})();
