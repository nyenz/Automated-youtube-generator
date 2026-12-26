/* TAKES — one sound, several versions. Every sound can come from code, a real recording, an AI sound maker, or my own file. They are kept side by side:
   hear each one, compare two, use one, or mix two. The app still decides WHEN, HOW HARD, HOW NEAR and IN WHICH ROOM: a version only gives the raw sound.
   Files stay in the app (and in the backup folder) and are used again in every video. */
(function () {
  'use strict';
  var T = {}; window.TAKES = T; var KEY = 'soundTakes', IDX = null, SEG = {};
  T.WAYS = { code: { label: 'Code', tip: 'Designed by a chat, made by the sound engine of the app' }, quick: { label: 'Ready code', tip: 'A ready-made sound of the app' }, real: { label: 'Real', tip: 'A recording of the real thing' }, sa3: { label: 'Stable Audio', tip: 'Made by Stable Audio 3 on this computer' }, sa3net: { label: 'Stable Audio online', tip: 'Made by Stable Audio 3 on its free page' }, moss: { label: 'MOSS', tip: 'Made by MOSS SoundEffect 2' }, woosh: { label: 'Woosh', tip: 'Made by Woosh (Sony). Not for paid videos' }, hunyuan: { label: 'Hunyuan', tip: 'Made by Hunyuan Foley, which watched the film' }, ai: { label: 'AI file', tip: 'A file from another AI sound maker' }, mine: { label: 'Mine', tip: 'Your own file' } };
  T.ORDER = ['quick', 'real', 'sa3', 'sa3net', 'moss', 'woosh', 'hunyuan', 'ai', 'mine'];
  T.load = function () { if (IDX) return Promise.resolve(IDX); return window.STORE.setting(KEY).then(function (x) { IDX = x && typeof x === 'object' && !Array.isArray(x) ? x : {}; return IDX }).catch(function () { return (IDX = {}) }) };
  function keep() { return window.STORE.setting(KEY, IDX).then(function () { if (window.STORE.saveRoot) return Promise.resolve(window.STORE.saveRoot('sound-versions.json', new Blob([JSON.stringify(IDX)], { type: 'application/json' }))).catch(function () { }) }) }
  T.files = function (id, way) { return IDX && IDX[id] && IDX[id][way] || [] };
  T.hasCode = function () { return true };      // the app says which sounds have a design
  T.ways = function (id) { return (T.hasCode(id) ? ['code'] : []).concat(T.ORDER.filter(function (w) { return T.files(id, w).length })) };

  /* ---------- a long recording holds many single sounds (ten steps in a row): cut it into the single ones ---------- */
  T.cut = function (buf, longest, join) {
    var sr = buf.sampleRate, n = buf.length, d = new Float32Array(n), c, i; for (c = 0; c < buf.numberOfChannels; c++) { var x = buf.getChannelData(c); for (i = 0; i < n; i++) d[i] += x[i] / buf.numberOfChannels }
    var h = Math.round(sr * .005), E = [], pk = 0; for (i = 0; i + h <= n; i += h) { var s = 0; for (var j = i; j < i + h; j++) s += d[j] * d[j]; s = Math.sqrt(s / h); E.push(s); pk = Math.max(pk, s) }
    if (!(pk > 1e-5)) return [];
    var sorted = E.slice().sort(function (a, b) { return a - b }), floor = sorted[Math.floor(sorted.length * .2)] || 0, on = Math.max(pk * .16, floor * 3.5), off = Math.max(pk * .02, floor * 1.5), out = [], k = 0;
    while (k < E.length) {
      if (E[k] < on) { k++; continue }
      var a = k; while (a > 0 && k - a < 5 && E[a - 1] > off) a--;
      var b = k, top = 0, quiet = 0; while (b < E.length && (b - a) * .005 < longest) { top = Math.max(top, E[b]); if (E[b] < Math.max(off, top * .06)) { if (++quiet > 12) break } else quiet = 0; /* the next sound begins */ if (b - k > 50 && E[b] > on && E[b] > 2.6 * Math.max(E[b - 6] || 0, off)) break; b++ }
      out.push([a, b, top]); k = Math.max(b, k + 1);
    }
    if (join) out = out.reduce(function (o, q) { var l = o[o.length - 1]; if (l && (q[0] - l[1]) * .005 < join) { l[1] = q[1]; l[2] = Math.max(l[2], q[2]) } else o.push(q.slice()); return o }, []);      // a creak with small stops is one sound
    var tops = out.map(function (q) { return q[2] }).sort(function (x, y) { return x - y }), med = tops[Math.floor(tops.length / 2)] || pk;
    return out.filter(function (q) { return q[2] > med * .35 && (q[1] - q[0]) * .005 > .03 }).slice(0, 40).map(function (q) { return [Math.max(0, q[0] * .005 - .004), Math.min(buf.duration, q[1] * .005)] });
  };
  function ctx() { return new OfflineAudioContext(1, 8, 48000) }
  function mono(buf, a, b) {
    var sr = buf.sampleRate, i0 = Math.floor(a * sr), n = Math.max(1, Math.min(buf.length, Math.floor(b * sr)) - i0), o = new Float32Array(n), c, i, pk = 0; for (c = 0; c < buf.numberOfChannels; c++) { var x = buf.getChannelData(c); for (i = 0; i < n; i++) o[i] += x[i0 + i] / buf.numberOfChannels }
    var m = 0; for (i = 0; i < n; i++) m += o[i]; m /= n; var fi = Math.min(n, Math.round(sr * .0015)), fo = Math.min(n, Math.round(sr * Math.min(.06, (b - a) * .2)));
    for (i = 0; i < n; i++) o[i] -= m; for (i = 0; i < fi; i++) o[i] *= i / fi; for (i = 0; i < fo; i++) o[n - 1 - i] *= i / fo; for (i = 0; i < n; i++) pk = Math.max(pk, Math.abs(o[i])); var at = 0; while (at < n && Math.abs(o[at]) < pk * .5) at++; return { d: o, pk: pk, sr: sr, at: Math.min(.09, at / sr) };      // at: where the knock itself is, so it lands exactly on the foot
  }
  /* add one file as a version. many: it holds single sounds (steps, clicks); otherwise it is one sound or a background */
  T.add = function (id, way, blob, info, kind) {
    return T.load().then(function () { return blob.arrayBuffer() }).then(function (ab) { return ctx().decodeAudioData(ab) }).then(function (buf) {
      var part = info && info.cut && info.cut.a < buf.duration - .1 ? [Math.max(0, info.cut.a), Math.min(buf.duration, info.cut.b)] : null, all = kind === 'loop' && !part ? window.SOUND.trimSilence(buf) : null, cuts = part ? [part] : kind === 'loop' ? (all.b - all.a > .05 && buf.duration > .1 ? [[all.a, Math.min(all.a + 60, all.b)]] : []) : T.cut(buf, kind === 'step' ? .6 : 8, kind === 'whole' ? .45 : 0); if (!cuts.length) throw new Error('This file is silent.');
      if (kind === 'one' || kind === 'whole') cuts = cuts.slice(0, 12); var key = 'take:' + id + ':' + way + ':' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
      return window.STORE.putBlob(key, blob).then(function () { var e = IDX[id] = IDX[id] || {}; (e[way] = e[way] || []).push({ key: key, name: String(info && info.name || 'sound').slice(0, 90), credit: info && info.credit || '', from: info && info.from || '', cuts: cuts, at: Date.now() }); delete SEG[id + way];
        if (window.STORE.saveRoot) Promise.resolve(window.STORE.saveRoot(key.replace(/[^\w.-]+/g, '-') + (/mpeg|mp3/.test(blob.type) ? '.mp3' : /ogg/.test(blob.type) ? '.ogg' : '.wav'), blob)).catch(function () { }); return keep() }).then(function () { return cuts.length });
    });
  };
  /* remove a version; gives back what is needed for Undo */
  T.remove = function (id, way, key) { return T.load().then(function () { var L = T.files(id, way), i = L.findIndex(function (f) { return f.key === key }); if (i < 0) return null; var f = L.splice(i, 1)[0]; delete SEG[id + way]; return keep().then(function () { return f }) }) };
  T.putBack = function (id, way, f) { return T.load().then(function () { var e = IDX[id] = IDX[id] || {}; (e[way] = e[way] || []).push(f); delete SEG[id + way]; return keep() }) };
  /* the single sounds of a version, ready to play */
  T.bank = function (id, way) {
    var L = T.files(id, way); if (way === 'code' || !L.length) return Promise.resolve(null); var k = id + way; if (SEG[k]) return SEG[k];
    return (SEG[k] = Promise.all(L.map(function (f) { return window.STORE.getBlob(f.key).then(function (b) { if (!b) return []; return b.arrayBuffer().then(function (ab) { return ctx().decodeAudioData(ab) }).then(function (buf) { return f.cuts.map(function (c) { return mono(buf, c[0], c[1]) }) }) }) })).then(function (a) { var o = [].concat.apply([], a); if (!o.length) { delete SEG[k]; throw new Error('The file of this version is missing. Add it again.') } var pk = o.map(function (s) { return s.pk }).sort(function (x, y) { return x - y }), med = pk[Math.floor(pk.length / 2)] || 1; o.forEach(function (s) { s.g = 1 / Math.max(med, s.pk * .6, 1e-5) }); return o }).catch(function (e) { delete SEG[k]; throw e }));
  };
  /* what is chosen for a sound in this video: { a: way, b: second way or null, mix: 0..1 (how much of b) } */
  T.choice = function (Dz, id, key) { var c = key && Dz.waysM && Dz.waysM[key] || Dz.ways && Dz.ways[id], have = T.ways(id), std = Dz.wayAll && have.indexOf(Dz.wayAll) >= 0 ? Dz.wayAll : (Dz.methods || []).filter(function (w) { return have.indexOf(w) >= 0 })[0] || have[0] || null; if (!c) return { a: std, b: null, mix: .5 }; var a = have.indexOf(c.a) >= 0 ? c.a : std, b = c.b && c.b !== a && have.indexOf(c.b) >= 0 ? c.b : null; return { a: a, b: b, mix: c.mix == null ? .5 : +c.mix } };
  T.sig = function (Dz, id, key) { var c = T.choice(Dz, id, key); if (c.a === 'code' && !c.b) return ''; return JSON.stringify([c.a, c.b, c.b ? c.mix : 0, T.files(id, c.a).map(function (f) { return f.key }), c.b ? T.files(id, c.b).map(function (f) { return f.key }) : 0]) };
  T.banks = function (id, c) { return Promise.all([T.bank(id, c.a), c.b ? T.bank(id, c.b) : null]).then(function (r) { if (!r[0] && !r[1]) return null; return { a: r[0], b: r[1], two: !!c.b, mix: c.b ? c.mix : 0 } }) };
  /* Woosh may not be used in paid videos: say so where the video is made */
  T.unpaid = function (Dz) { var o = {}; (Dz.moments || []).forEach(function (m) { var c = T.choice(Dz, m.design, m.key); if (c.a === 'woosh' || c.b === 'woosh') o[m.design] = 1 }); return Object.keys(o) };
  T.credits = function (Dz) { var o = {}; (Dz.moments || []).forEach(function (m) { var c = T.choice(Dz, m.design, m.key); [c.a, c.b].forEach(function (w) { if (w && w !== 'code') T.files(m.design, w).forEach(function (f) { if (f.credit) o[f.credit] = 1 }) }) }); return Object.keys(o) };

  /* ---------- the words for an AI sound maker (ChatGPT, Stable Audio, any other) ---------- */
  T.words = function (d) {
    var step = /^app-step/.test(d.id), loop = d.type === 'loop' && !/^app-/.test(d.id);
    return 'Make a sound effect: ' + d.name + '. ' + d.sounds_like + ' ' + (step ? 'Ten separate single footsteps by the same person, about one second of silence between them, each one slightly different.' : loop ? 'A steady background of 20 seconds that can be repeated, without a clear start or end.' : 'Five separate takes of this one sound, about one second of silence between them, each one slightly different.') + ' Recorded very close and dry: no echo, no room, no music, no voices, no background noise. Realistic, not like a video game. Give it as a WAV file.';
  };
  T.search = function (d) { if (d.find) return d.find; return (d.words || d.name).split(/\s+/).slice(0, 4).join(' ') };
})();
