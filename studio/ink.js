/* INK — the Living Ink style. The model never writes code here: it fills in a FORM (JSON) that says who is there, what they do and what the camera shows.
   The page styles/living-ink/player.html draws the form (real people with bones, clothes, faces; ink that turns into colour).
   This file: puts the forms of all parts together into one film, writes the prompts, reads the replies, and keeps the library of people, things and places. */
(function () {
  'use strict';
  var I = {}; window.INK = I;
  I.URL = 'styles/living-ink/player.html';
  I.on = function (P) { return !!P && P.style === 'ink' };
  I.data = function (P) { var d = P.ink; if (!d || typeof d !== 'object') d = P.ink = {}; d.people = d.people || {}; d.props = d.props || {}; d.places = d.places || {}; d.scenes = d.scenes || {}; d.forms = d.forms || {}; d.old = d.old || []; d.n = d.n || 0; return d };
  function clone(o) { return JSON.parse(JSON.stringify(o)) }
  function hash(s) { var a = 2166136261; for (var i = 0; i < s.length; i++) { a ^= s.charCodeAt(i); a = Math.imul(a, 16777619) } return a >>> 0 }
  function dice(seed) { var x = seed >>> 0; return function () { x = Math.imul(x ^ x >>> 15, 2246822519) + 1 >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296 } }

  /* ---------- the player page ---------- */
  var TPL = null;
  I.template = function () { if (TPL) return Promise.resolve(TPL); return fetch(I.URL + '?v=' + (window.APP_VERSION || ''), { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('The Living Ink player could not be loaded.'); return r.text() }).then(function (t) { TPL = t; return t }) };
  I.compose = function (story) { return I.template().then(function (t) { var open = '<script type="application/json" id="story">', a = t.indexOf(open) + open.length, b = t.indexOf('</script>', a); return t.slice(0, a) + '\n' + JSON.stringify(story).replace(/<\//g, '<\\/') + '\n' + t.slice(b) }) };
  I.EMPTY = { title: '', cinema: false, people: {}, scenes: [{ place: 'plain', len: 3, cast: [], shots: [{ size: 'full' }] }] };
  var DESK = null;      // one player kept open for checks and library pictures
  I.desk = function () { if (!DESK) DESK = I.compose(I.EMPTY).then(function (t) { return new window.GK.Host(t) }); return DESK };
  I.closeDesk = function () { if (DESK) DESK.then(function (H) { H.close() }); DESK = null };
  var LISTS = null;
  I.lists = function () { if (LISTS) return Promise.resolve(LISTS); return I.desk().then(function (H) { return H.ask({ cmd: 'lists' }) }).then(function (l) { if (!l || l.error) { DESK = null; throw new Error('The Living Ink player did not answer. It needs 3D graphics (WebGL): use Chrome or Edge.') } LISTS = l; return l }) };

  /* ---------- one film out of all the parts ----------
     The narration is the boss: the scenes of a part are stretched to fit its seconds exactly. A time written as "@word" lands on that spoken word. */
  I.film = function (P, only) {
    var d = I.data(P), plan = window.AUDIO.plan(P), W = (P.timing && P.timing.words) || [], out = { title: P.name || '', stage: P.format === 'long' ? 'wide' : 'tall', cinema: false, people: clone(d.people), props: clone(d.props), places: clone(d.places), scenes: [] }, notes = [];
    plan.parts.forEach(function (p) {
      if (only && only.indexOf(p.id) < 0) return;
      var list = (only && only.scenes && only.scenes[p.id]) || d.scenes[p.id], len = p.end - p.start;
      if (!list || !list.length) { out.scenes.push({ part: p.id, place: 'plain', start: p.start, len: len, cast: [], shots: [{ size: 'far', move: 'still' }] }); return }
      var sum = list.reduce(function (s, q) { return s + (+q.len || 4) }, 0) || 1, k = len / sum, at = 0;
      if (k < .6 || k > 1.7) notes.push({ level: 'LOOK', where: 'part ' + p.id, msg: 'The scenes add up to ' + sum.toFixed(1) + ' s but the voice needs ' + len.toFixed(1) + ' s. They are stretched to fit. Write lengths that add up.' });
      list.forEach(function (q, n) {
        var s = clone(q), L = (+q.len || 4) * k, s0 = p.start + at; at += L; s.part = p.id; s.start = +s0.toFixed(3); s.len = +(n === list.length - 1 ? p.end - s0 : L).toFixed(3);
        function T(v) {
          if (typeof v === 'number') return +Math.max(0, v * k).toFixed(2);
          var w = String(v || '').replace(/^@/, '').toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, '').trim().split(' ')[0];
          if (!w) return 0; if (/^\d+(\.\d+)?$/.test(w) && String(v)[0] !== '@') return +(+w * k).toFixed(2);
          var hit = W.filter(function (x) { return x[1] >= p.start - .05 && x[1] < p.end && String(x[0]).toLowerCase().replace(/[^\p{L}\p{N}']/gu, '') === w && x[1] >= s0 - .3 })[0] || W.filter(function (x) { return x[1] >= p.start - .05 && x[1] < p.end && String(x[0]).toLowerCase().indexOf(w) === 0 })[0];
          if (!hit) { notes.push({ level: 'FIX', where: 'part ' + p.id, msg: 'The word "' + w + '" is not spoken in this part, so "' + v + '" has no time. Use a word from the text of part ' + p.id + ', or a number of seconds.' }); return 0 }
          return +Math.max(0, Math.min(s.len - .4, hit[1] - s0)).toFixed(2);
        }
        (s.cast || []).forEach(function (c) { if (c.enter !== undefined && c.enter !== false) c.enter = T(c.enter === true ? 0 : c.enter); (c.do || []).forEach(function (a) { if (a.at !== undefined) a.at = T(a.at); if (typeof a['for'] === 'number' && k < 1) a['for'] = +(a['for'] * k).toFixed(2) }) });
        (Array.isArray(s.shots) ? s.shots : []).forEach(function (h) { if (h.at !== undefined) h.at = T(h.at); if (h.path) h.path = h.path.map(function (r) { return [r[0] * k].concat(r.slice(1)) }) });
        out.scenes.push(s);
      });
    });
    out.notes_ = notes; return out;
  };
  I.blocks = function (P) { var d = I.data(P); return { assets: [], cast: [], parts: Object.keys(d.scenes).map(Number).filter(function (id) { return d.scenes[id] && d.scenes[id].length }).sort(function (a, b) { return a - b }).map(function (id) { return { id: id, code: JSON.stringify({ people: d.people, props: d.props, places: d.places, scenes: d.scenes[id] }) } }) } };
  /* the same questions the app asks the Gilded file, answered by the player */
  I.open = function (P, blocks) {
    var story = I.film(P), notes = story.notes_, plan = window.AUDIO.plan(P), have = {}; delete story.notes_;
    (blocks ? blocks.parts : I.blocks(P).parts).forEach(function (b) { have[b.id] = 1 });
    return I.compose(I.EMPTY).then(function (t) {
      var H = new window.GK.Host(t), first = H.ask({ cmd: 'load', story: story }), ask = H.ask; I.last = first;
      function abs(m) { if (m.id == null) return m.t; var p = plan.parts.filter(function (x) { return x.id === m.id })[0]; return (p ? p.start : 0) + m.t }
      return {
        direct: true, where: function () { return 'app' }, locate: function () { return { label: 'app', line: null } }, close: function () { H.close() },
        ask: function (m) {
          return first.then(function (r) {
            if (m.cmd === 'info') {
              var probs = (r && r.problems || []).concat(notes), bad = !r || r.error || !r.ok, by = {};
              probs.forEach(function (q) { var p = I.partOf(story, q.where); (by['part ' + p] = by['part ' + p] || []).push({ ok: q.level !== 'FIX', msg: q.msg, level: q.level, where: q.where }) });
              return { built: bad ? [] : plan.parts.filter(function (p) { return have[p.id] }).map(function (p) { var cuts = story.scenes.filter(function (s) { return s.part === p.id }).reduce(function (a, s) { return a.concat((Array.isArray(s.shots) ? s.shots : []).map(function (h) { return +(s.start - p.start + (h.at || 0)).toFixed(2) })) }, []); return { id: p.id, END: p.end - p.start, AUDIO_START: p.start, AUDIO_END: p.end, title: '', IN: 'cut', OUT: 'cut', HITS: [], KEYS: [], TRACK: [], CUTS: cuts, COND: null } }),
                lint: by, problems: probs, assets: [], cast: Object.keys(story.people), errors: r && r.error ? [r.error] : !r ? ['The player did not answer.'] : bad ? probs.filter(function (q) { return q.level === 'FIX' }).slice(0, 3).map(function (q) { return q.where + ': ' + q.msg }) : [], stage: P.format === 'long' ? { W: 960, H: 540, name: 'wide' } : { W: 540, H: 960, name: 'vertical' }, timeline: [] };
            }
            if (m.cmd === 'frame' || m.cmd === 'bitmap') return ask({ cmd: m.cmd, t: abs(m), w: m.w, h: m.h });
            return null;
          });
        }
      };
    });
  };
  I.partOf = function (story, where) { var m = /scene (\d+)/.exec(where || ''), s = m && story.scenes[+m[1] - 1]; if (s) return s.part; m = /part (\d+)/.exec(where || ''); return m ? +m[1] : 0 };
  /* check parts without touching what is in use: gives problems with the part they belong to, and pictures */
  I.test = function (P, ids, shots) {
    var only = ids.slice(), story = I.film(P, only), notes = story.notes_, t0 = 0; delete story.notes_;
    story.scenes.forEach(function (s) { s.start = t0; t0 += s.len });
    return I.desk().then(function (H) { return H.ask({ cmd: 'load', story: story }).then(function (r) {
      if (!r) throw new Error('The player did not answer.'); if (r.error) return { ok: false, problems: [{ level: 'FIX', where: 'film', msg: r.error, part: 0 }], pics: [] };
      var probs = r.problems.concat(notes).map(function (q) { return Object.assign({ part: I.partOf(story, q.where) }, q) }), pics = [];
      if (!r.ok || !shots) return { ok: r.ok, problems: probs, pics: pics, story: story };
      var L = []; r.scenes.forEach(function (s, i) { s.shots.forEach(function (h) { L.push({ part: story.scenes[i].part, t: h.a + (h.b - h.a) * .55, a: h.a, b: h.b, size: h.size, on: h.on }) }) });
      var tall = story.stage === 'tall';
      return L.reduce(function (pr, x) { return pr.then(function () { return H.ask({ cmd: 'frame', t: x.t, w: tall ? 270 : 384, h: tall ? 480 : 216 }).then(function (svg) { x.svg = typeof svg === 'string' ? svg : null; pics.push(x) }) }) }, Promise.resolve()).then(function () { return { ok: true, problems: probs, pics: pics, story: story } });
    }) });
  };

  /* ---------- the floor: the least that is good enough (set 25 Dec 2026 by the restaurant film) ----------
     1 what the machine can repair for certain, it repairs by itself   2 what is left must be repaired by the model   3 the film is checked once more before the MP4 is made */
  var HINT = /does nothing in this scene|parts is a lot|More than 7 people|stretched to fit|library already has|keeps going until|came with the new version/;
  I.under = function (q) { return q.level === 'FIX' || (q.level === 'LOOK' && !HINT.test(q.msg)) };
  function sceneAt(story, where) { var m = /scene (\d+)/.exec(where || ''), s = m && story.scenes[+m[1] - 1]; return s ? { s: s, part: s.part, k: story.scenes.filter(function (x) { return x.part === s.part }).indexOf(s) } : null }
  function counts(r) { var o = { all: 0 }; r.problems.forEach(function (q) { if (!I.under(q)) return; var a = sceneAt(r.story, q.where), k = a ? a.part + ':' + a.k : 'film'; o[k] = (o[k] || 0) + 1; o.all++ }); return o }
  /* P2 = the video with the new scenes in it (a copy). gentle: my own wish for the camera is never changed */
  I.lift = function (P2, ids, gentle) {
    function round(r, n, done) {
      var c0 = counts(r); if (!r.ok || !c0.all || n > 2) return Promise.resolve({ res: r, done: done });
      var was = P2.ink.scenes, now = clone(was), hit = {};
      function own(q) { return Array.isArray(q.shots) && q.shots.length }
      r.problems.forEach(function (q) {
        if (!I.under(q)) return; var a = sceneAt(r.story, q.where), S = a && now[a.part] && now[a.part][a.k], m, c, k = S && a.s.len ? (+S.len || 4) / a.s.len : 1;
        if (!a) { if (!gentle && /same size/.test(q.msg)) ids.forEach(function (id) { (now[id] || []).forEach(function (s, i) { if (own(s)) { s.shots = 'auto'; hit[id + ':' + i] = 1 } }) }); return }
        if (!S) return; var key = a.part + ':' + a.k, who = function (n) { return (S.cast || []).filter(function (x) { return x.who === n })[0] };
        if (/light comes from another side/.test(q.msg) && own(S)) { S.shots.forEach(function (h) { delete h.sun }); hit[key] = 1 }
        else if (/shot \d+/.test(q.where)) { if (!gentle && own(S)) { S.shots = 'auto'; hit[key] = 1 } }
        else if ((m = /Let (.+) look: \{ "at": ([\d.]+), "look": "(.+)" \}/.exec(q.msg)) && (c = who(m[1]))) { c['do'] = (c['do'] || []).concat([{ at: +(m[2] * k).toFixed(2), look: m[3] }]).sort(function (x, y) { return (+x.at || 0) - (+y.at || 0) }); hit[key] = 1 }
        else if ((m = /^(.+) ended the scene before at/.exec(q.msg)) && (c = who(m[1]))) { c.at = 'same'; hit[key] = 1 }
      });
      if (!Object.keys(hit).length) return Promise.resolve({ res: r, done: done });
      P2.ink.scenes = now;
      return I.test(P2, ids, false).then(function (r1) {
        var c1 = r1.ok ? counts(r1) : null, back = 0;
        if (!c1) { P2.ink.scenes = was; return { res: r, done: done } }
        /* a scene that did not get better goes back to how it was */
        Object.keys(hit).forEach(function (key) { if ((c1[key] || 0) >= (c0[key] || 0) && c0[key]) { var x = key.split(':'); now[x[0]][+x[1]] = clone(was[x[0]][+x[1]]); delete hit[key]; back++ } });
        return (back ? I.test(P2, ids, false) : Promise.resolve(r1)).then(function (r2) { if (!r2.ok || counts(r2).all >= c0.all) { P2.ink.scenes = was; return { res: r, done: done } } return round(r2, n + 1, done + Object.keys(hit).length) });
      });
    }
    return I.test(P2, ids, false).then(function (r) { return round(r, 1, 0) });
  };
  I.copyFor = function (P, next) { return Object.assign({}, P, { ink: Object.assign({}, I.data(P), next || {}) }) };
  /* the whole film against the floor, before the MP4 */
  var GATE = {};
  I.gate = function (P) { var d = I.data(P), ids = window.AUDIO.plan(P).parts.map(function (p) { return p.id }).filter(function (id) { return d.scenes[id] && d.scenes[id].length }), key = hash(JSON.stringify([P.id, d.people, d.props, d.places, d.scenes, P.format, window.APP_VERSION, P.timing && P.timing.words && P.timing.words.length])); if (GATE.key === key) return Promise.resolve(GATE.v); return I.test(P, ids, false).then(function (r) { GATE = { key: key, v: { ids: ids, ok: r.ok, list: r.problems.filter(I.under) } }; return GATE.v }) };
  /* what is on the feet: my own choice first, then the form, then flat shoes */
  I.shoes = function (P) { var d = I.data(P), my = ((P.sound || {}).design || {}).foley || {}, o = {}; my = my.shoes || {}; Object.keys(d.people).forEach(function (k) { var v = my[k] || String((d.people[k].look || {}).shoe || '').toLowerCase(); v = /heel|pump|stiletto/.test(v) ? 'heels' : /sneak|trainer|sport/.test(v) ? 'sneakers' : /boot/.test(v) ? 'boots' : /bare/.test(v) ? 'bare' : 'shoes'; o[k] = v }); return o };
  /* what can be heard in the film: every step, door and chair with its exact time (player "sounds"). Asked once for each version of the film */
  var HEARD = {};
  I.soundKey = function (P) { var d = I.data(P); return hash(JSON.stringify([P.id, d.people, d.places, d.scenes, P.format, window.APP_VERSION, P.timing && P.timing.words && P.timing.words.length, P.timing && P.timing.duration])) };
  I.heard = function (P) { return HEARD.key === I.soundKey(P) ? HEARD.v : null };
  I.sounds = function (P) { var key = I.soundKey(P); if (HEARD.key === key) return Promise.resolve(HEARD.v); var story = I.film(P); delete story.notes_; return I.desk().then(function (H) { return H.ask({ cmd: 'load', story: story }).then(function (r) { if (!r || r.error || !r.ok) throw new Error(r && r.error || 'The film has parts that cannot be played yet.'); return H.ask({ cmd: 'sounds' }) }) }).then(function (v) { if (!v || v.error) throw new Error(v && v.error || 'The player did not answer.'); HEARD = { key: key, v: v }; return v }) };
  I.liftAll = function (P) { var d = I.data(P), P2 = I.copyFor(P, { scenes: clone(d.scenes) }); return I.gate(P).then(function (g) { return I.lift(P2, g.ids) }).then(function (r) { if (r.done) { d.old.push({ at: Date.now(), g: 'the app\'s own repair', was: clone({ people: d.people, props: d.props, places: d.places, scenes: d.scenes, fromLib: d.fromLib || {} }) }); d.old = d.old.slice(-6); d.scenes = P2.ink.scenes; d.at = Date.now() } return { done: r.done, left: r.res.problems.filter(I.under) } }) };

  /* ---------- the library: people, things, places that passed the checks. It belongs to the app, not to one video ---------- */
  var LIB = null; I.KINDS = ['people', 'props', 'places'];
  I.lib = function () { if (LIB) return Promise.resolve(LIB); return window.STORE.setting('inkLibrary').then(function (l) { LIB = l && typeof l === 'object' ? l : {}; I.KINDS.forEach(function (k) { LIB[k] = Array.isArray(LIB[k]) ? LIB[k] : [] }); return LIB }) };
  function saveLib() { return window.STORE.setting('inkLibrary', LIB).then(function () { window.STORE.saveRoot('living-ink-library.json', new Blob([JSON.stringify(LIB)], { type: 'application/json' })) }) }
  function sig(def) { return JSON.stringify(def) }
  /* save the good ones: only what passed, never twice */
  I.keep = function (P, res) {
    var d = I.data(P), n = 0; if (!res || !res.ok || res.problems.some(function (q) { return q.level === 'FIX' })) return Promise.resolve(0);
    return I.lib().then(function (L) {
      var add = [];
      I.KINDS.forEach(function (k) { Object.keys(d[k]).forEach(function (name) { var def = d[k][name]; if (d.fromLib && d.fromLib[k + ':' + name]) return; if (k !== 'people' && def.saved_) return; if (L[k].some(function (x) { return sig(x.def) === sig(def) })) return; add.push({ k: k, name: name, def: clone(def) }) }) });
      return add.reduce(function (pr, a) { return pr.then(function () { return I.picture(a.k, a.name, a.def).then(function (jpg) { L[a.k].push({ id: 'L' + Date.now().toString(36) + (n++), name: a.name, def: a.def, tags: [a.def.tags || '', a.def.part || '', a.def.as || ''].join(' ').trim(), pic: jpg, from: P.id, video: P.name || '', at: Date.now(), test: 'passed' }) }) }) }, Promise.resolve()).then(function () { return n ? saveLib().then(function () { return n }) : 0 });
    });
  };
  I.picture = function (kind, name, def) { return I.desk().then(function (H) { return H.ask({ cmd: 'card', kind: { people: 'person', props: 'prop', places: 'place' }[kind], name: name, def: def }) }).then(function (r) { return r && r.jpg || '' }).catch(function () { return '' }) };
  I.drop = function (kind, id) { return I.lib().then(function (L) { var i = L[kind].findIndex(function (x) { return x.id === id }), x = i >= 0 ? L[kind].splice(i, 1)[0] : null; return saveLib().then(function () { return x }) }) };
  I.putBack = function (kind, x) { return I.lib().then(function (L) { L[kind].push(x); return saveLib() }) };
  var SKIP = {}; 'the a an of and or in on at to is was were are be been it its this that with for from by as he she they his her their then when what who which into out up down not no but so very just one two three had has have did do does said'.split(' ').forEach(function (w) { SKIP[w] = 1 });
  function keyWords(t) { return String(t || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(function (w) { return w.length > 2 && !SKIP[w] }).map(function (w) { return w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w }) }
  /* the search that comes BEFORE building: what do we have that fits these words? */
  I.search = function (text, kind) { var K = {}; keyWords(text).forEach(function (w) { K[w] = 1 }); return I.lib().then(function (L) { return L[kind].map(function (x) { var t = keyWords(x.name + ' ' + x.tags), s = t.filter(function (w) { return K[w] }).length; return { x: x, s: s } }).sort(function (a, b) { return b.s - a.s || b.x.at - a.x.at }).map(function (q) { return Object.assign({ score: q.s }, q.x) }) }) };

  /* ---------- nobody looks like somebody else by accident ----------
     A person who only says "Old man" gets a face, hair and clothes of their own, worked out from the video and the name: always the same in this video, never the same in the next */
  var TOPS = ['navy', 'wine', 'olive', 'cream', 'charcoal', 'mustard', 'teal', 'rust', 'plum', 'sand'], FACES = ['faceWidth', 'faceLength', 'cheekbones', 'eyeSize', 'eyeSpacing', 'eyeTilt', 'browHeight', 'browArch', 'noseWidth', 'noseLength', 'noseForward', 'mouthWidth', 'lipFull', 'jawWidth', 'chinWidth', 'chinLength', 'earOut'];
  I.ownLook = function (P, id, c, lists) {
    c = clone(c); var look = c.look = c.look || {}, base = (lists.tags.people || {})[c.as] || {}, r = dice(hash(P.id + '|' + id)); if (!look.face) { look.face = {}; FACES.forEach(function (f) { var v = (r() + r() - 1) * .75; if (Math.abs(v) > .12) look.face[f] = +v.toFixed(2) }) }
    var known = lists.clothColours || TOPS; if (!look.top) look.top = TOPS.filter(function (t) { return known.indexOf(t) >= 0 })[Math.floor(r() * 997) % TOPS.length] || base.top; var out = look.outfit || base.outfit; if ((out === 'dress') && !look.bottom) look.bottom = look.top; return c;
  };

  /* ---------- the parts are shared out: one prompt for about 6 parts ---------- */
  I.PER = 6;
  I.groups = function (P) { var parts = window.AUDIO.plan(P).parts, out = [], n = Math.max(1, Math.ceil(parts.length / I.PER)); for (var i = 0; i < n; i++) { var a = Math.round(i * parts.length / n), b = Math.round((i + 1) * parts.length / n), id = 'K' + (i < 9 ? '0' : '') + (i + 1); out.push({ id: id, parts: parts.slice(a, b) }) } return out };
  I.groupState = function (P, g) { var d = I.data(P), done = g.parts.filter(function (p) { return d.scenes[p.id] && d.scenes[p.id].length }).length, f = d.forms[g.id]; return { done: done, all: g.parts.length, fixes: f && f.problems ? f.problems.filter(I.under).length : 0, looks: f && f.problems ? f.problems.filter(function (q) { return !I.under(q) }).length : 0, form: f || null } };
  I.ready = function (P) { var d = I.data(P), parts = window.AUDIO.plan(P).parts; return parts.length > 0 && parts.every(function (p) { return d.scenes[p.id] && d.scenes[p.id].length }) };

  /* ---------- ready recipes: whole scenes that pass every check. The model copies the shape and changes the story ---------- */
  I.RECIPES = {
    'coming home to someone': { place: 'room', len: 11, mood: 'warm', why: 'She comes in, sees him on the sofa and goes to him', cast: [{ who: 'ada', at: [1.5, 0.1], enter: 0.2, do: [{ at: 3.4, look: 'tom', feel: 'happy', much: 0.6 }, { at: 4.6, to: 'tom' }] }, { who: 'tom', at: [-1.6, -1.5], start: 'sit', seat: 'sofa', feel: 'think', much: 0.4, do: [{ at: 4, look: 'ada', feel: 'happy' }, { at: 9, say: 1.6 }] }], shots: 'auto' },
    'sitting down at the table': { place: 'kitchen', len: 14, mood: 'cold', why: 'He pulls out a chair and sits down alone', cast: [{ who: 'tom', at: [2.0, 0.2], feel: 'sad', much: 0.5, do: [{ at: 0.2, sit: 'chair', pull: true }] }], shots: [{ at: 0, size: 'wide', on: 'tom', move: 'still' }, { at: 5, size: 'full', on: 'tom', angle: 'left' }, { at: 10.8, size: 'bust', on: 'tom', move: 'push' }] },
    'she comes in and finds him in a restaurant': { place: 'restaurant', len: 22.8, mood: 'warm', ink: 'grow', why: 'She opens the door, looks round among the guests, sees him only when he waves, and walks to him', cast: [{ who: 'ada', at: [0, 2.2], enter: 1.1, do: [{ at: 7.3, find: 'tom', found: 'happy' }] }, { who: 'tom', at: [3.64, 4.6], start: 'sit', seat: 'right chair', look: 'down' }, { who: 'guest', at: [-3.62, 2.3], start: 'sit', seat: 'chair', look: 'down' }], shots: 'auto' },
    'then he helps her into her chair': { place: 'restaurant', len: 24, mood: 'warm', why: 'He gets up, pulls out her chair, pushes it in while she sits, and sits down again', cast: [{ who: 'ada', at: 'same' }, { who: 'tom', at: 'same', do: [{ at: 0.1, seats: 'ada' }, { at: 14.6, sit: 'own' }] }], shots: 'auto' },
    'later, they talk over dinner': { place: 'restaurant', len: 14, time: 'evening', mood: 'warm', why: 'Time has passed: the colour runs into the drawing and comes back in the light of the lamp above them. They talk', cast: [{ who: 'ada', at: 'same', do: [{ at: 6.2, feel: 'happy', much: 0.7 }, { at: 8.2, say: 2.4 }] }, { who: 'tom', at: 'same', do: [{ at: 2.5, say: 3.4 }] }], shots: 'auto' },
    'fast: walk, cut, he sits': { place: 'park', len: 6, mood: 'hope', why: 'He goes to the bench; after the cut he already sits', cast: [{ who: 'tom', at: [-3.2, 1.6], do: [{ at: 0, sit: 'bench', cut: true }, { at: 4, feel: 'happy' }] }], shots: [{ at: 0, size: 'full', on: 'tom', move: 'follow' }, { at: 2.8, size: 'waist', on: 'tom', move: 'push' }] },
    'someone arrives': { place: 'street', len: 8, ink: 'grow', cast: [{ who: 'ada', at: [-5, 2.2], face: 'right', do: [{ at: 0, move: 'walk', to: [0.4, 2.4] }, { at: 6, look: 'camera', feel: 'surprise' }] }], shots: [{ at: 0, size: 'full', on: 'ada', angle: 'left', move: 'follow' }, { at: 4.4, size: 'bust', on: 'ada', angle: 'right', move: 'push' }] },
    'two people talk': { place: 'park', len: 10, cast: [{ who: 'ada', at: [-0.6, 1.4], face: 'tom', look: 'tom', feel: 'happy', do: [{ at: 0.2, move: 'talk', 'for': 4.5 }, { at: 5.4, feel: 'think' }] }, { who: 'tom', at: [0.6, 1.4], face: 'ada', look: 'ada', do: [{ at: 2, gesture: 'nod' }, { at: 5, move: 'explain', 'for': 4 }] }], shots: [{ at: 0, size: 'waist', on: ['ada', 'tom'] }, { at: 3, size: 'bust', on: 'ada', angle: 'front' }, { at: 5.4, size: 'bust', on: 'tom', angle: 'front' }, { at: 8, size: 'full', on: ['ada', 'tom'], move: 'pull' }] },
    'a hidden feeling': { place: 'room', len: 8, cast: [{ who: 'tom', at: [0.2, 0.8], face: 'camera', look: 'camera', feel: 'happy', do: [{ at: 0.3, say: 2.4 }, { at: 4.4, hides: 'sad' }, { at: 6, look: 'down', feel: 'sad' }] }], shots: [{ at: 0, size: 'waist', on: 'tom' }, { at: 3.6, size: 'face', on: 'tom', move: 'push' }] },
    'alone, thinking': { place: 'desert', len: 7, time: 'evening', cast: [{ who: 'ada', at: [0.6, 1], face: 30, feel: 'think', do: [{ at: 1.2, gesture: 'chin', 'for': 3.4 }, { at: 5, look: 'up' }] }], shots: [{ at: 0, size: 'far', on: 'ada', move: 'slide' }, { at: 3, size: 'bust', on: 'ada', angle: 'left', move: 'push' }] },
    'bad news on the phone': { place: 'kitchen', len: 9, cast: [{ who: 'ada', at: [-0.4, 0.9], face: 'camera', holds: 'phone', do: [{ at: 0.2, gesture: 'call', 'for': 6 }, { at: 1, say: 1.6 }, { at: 3.6, feel: 'fear' }, { at: 6.6, feel: 'sad', look: 'down' }] }], shots: [{ at: 0, size: 'full', on: 'ada' }, { at: 2.6, size: 'face', on: 'ada', angle: 'left', move: 'push' }, { at: 6.2, size: 'waist', on: 'ada', angle: 'front', move: 'pull' }] },
    'sitting and telling': { place: 'park', len: 8, cast: [{ who: 'tom', at: [-1.2, 1.5], face: 25, start: 'sit', look: 'ada', do: [{ at: 0.4, say: 5 }, { at: 3, gesture: 'point', point: [3, 1.2, 1] }] }, { who: 'ada', at: [0.35, 1.7], face: 'tom', look: 'tom', do: [{ at: 4, feel: 'surprise' }] }], shots: [{ at: 0, size: 'full', on: ['tom', 'ada'] }, { at: 3.6, size: 'bust', on: 'ada', angle: 'front' }] },
    'big joy': { place: 'street', len: 7, cast: [{ who: 'tom', at: [-1.2, 2.8], face: 'camera', do: [{ at: 0.2, move: 'joy' }, { at: 5, gesture: 'wave', look: 'camera' }] }, { who: 'ada', at: [0.4, 3.0], face: 'tom', look: 'tom', feel: 'happy', do: [{ at: 1, move: 'laugh' }] }], shots: [{ at: 0, size: 'full', on: 'tom', move: 'pull' }, { at: 3.6, size: 'waist', on: ['tom', 'ada'], move: 'push' }] }
  };

  /* ---------- the prompt: a starter kit a small model can follow ---------- */
  function line(o) { return JSON.stringify(o) }
  /* what people can DO to things. The player works out the whole body; the model only chooses the word and the target */
  I.ACTS = { point: 'points at it with the whole body, eyes first (3 s)', pickup: 'bends down and takes it (3 s)', putdown: 'puts down what he holds (3 s)', carry: 'takes it, walks "to" a spot with it and puts it down, or "put" on a table (7 s + the walk)', give: 'hands "with" over "to" a person, who takes it (3 s)', dig: 'digs with a shovel: a hole and a heap of earth grow (3.5 s for each stroke)', push: 'pushes a heavy thing away, "far" metres (3 s + 2 s a metre)', pull: 'pulls a heavy thing towards himself, "far" metres', write: 'writes: on the table he sits at, or on a notepad', read: 'reads: a book, or with "on": "letter" a letter', open: 'opens a "chest" or the "door" of a room (3 s)', knock: 'knocks on a "door" (2 s)', hammer: 'hammers a nail', inspect: 'bends forward and looks at it closely (3.5 s)' };
  I.OLDMOVES = { bend: 1, squat: 1, carry: 1, point: 1, write: 1 };
  I.HOW = 'HOW THE FORM WORKS\n' +
    '- You are the director. You do NOT write code and you do NOT draw. You fill in a form; a machine with real bones, faces, clothes and light plays it.\n' +
    '- Metres and seconds. x goes right, z comes towards the viewer, y is up. "face" is a direction: "camera", "left", "right", "away", a person\'s id, or degrees (0 = camera, 90 = right).\n' +
    '- Times ("at") count from the start of THAT SCENE. A time may also be a spoken word: "@gate" = the moment the voice says "gate". Use this for the moment that matters.\n' +
    '- The lengths ("len") of the scenes of one part add up to the seconds of that part.\n' +
    'THE BOXES\n' +
    '- people: {"<id>": {"as": "<person type>", "part": "who this is in the story", "look": {"age", "height" (metres), "weight" (-1.25 slim to 2.6 heavy), "muscle" (0 to 1), "skin", "hair", "hairColour", "eyes", "beard" ("beard" or "moustache"), "glasses", "outfit", "shoe": "shoes|heels|sneakers|boots|bare" (you HEAR it in every step), "top", "bottom" (cloth colour or "#rrggbb")}}}. Leave out what does not matter.\n' +
    '- scene: {"part": 1, "place", "time": "day|morning|evening|night", "len", "ink": leave it out and the machine does the sign of the style: the video opens as a drawing that fills with colour, and when place or time changes the colour runs back into the drawing and the next scene starts as a drawing. Or choose: "grow" (slowly), "wash" (fast), "none" (pencil only: a memory), "full" (colour from the start); "out": "ink" (ends as a drawing: for the last scene), "mood": the light for the feeling, "why": "one line: what happens and what the viewer must feel", "cast": [...], "things": [{"prop", "at": [x, z], "turn"}], "shots": [...] or "auto" (the machine chooses good shots: use it when you are unsure)}\n' +
    '- cast: {"who": id, "at": [x, z] or "same" (where this person was at the end of the last scene in this place), "enter": 0 (comes in through the door at that second, then walks to "at"; places with a door only), "energy": "small|normal|big" (normal is already quiet, big only for one great moment), "face", "look" (whom the eyes follow: id, "camera", "down", "up", "ahead"), "feel", "much" (0 to 1), "holds": a thing, "start": "sit" + "seat": "sofa", "do": [...]}\n' +
    '- do: {"at", then any of: "move" (whole body), "to": [x, z], a person or a thing (walk there, round everything), "find": id (stops, looks both ways, sees the person, goes there. When other people are in the room the machine shows them through his eyes first, then the right one waves: that is WHY he looks round. So add 1 to 3 guests), "leave": true (out through the door), "face", "look", "feel" + "much", "say": seconds of talking, "gesture" + "hand": "L|R", "point": id or [x, y, z], "hides": a feeling that flashes for a third of a second and is swallowed, "sit": true, "chair", "sofa", "bench" (walks there and sits, the body fits the seat; add "pull": true to pull the chair out) or false (stands up), "cut": true (a long walk is finished in the next cut), "seats": id (a kind host: gets up, pulls the other person\'s chair out with both hands, pushes it in while that person sits down; the other person needs no "sit"), "sit": "own" (goes back to the chair he had), "chair": the id of a chair, "holds", "act" + "on" (see DOING)}\n' +
    '- DOING something with a thing or a place is always {"at", "act", "on"}, never a "move" and never "holds" alone. You only say what and on what: the machine walks him there, turns him, bends him as far as needed, brings the tool and puts his hands on it. "on" = the prop or the id of a thing in this scene, a person, or a spot [x, z] / [x, y, z]. More words: "for": seconds, "to": person or spot, "with": a thing, "put": a table, "far": metres. The acts:\n' + Object.keys(I.ACTS).map(function (k) { return '    ' + k + ': ' + I.ACTS[k] }).join('\n') + '\n  Examples: {"at": 1, "act": "point", "on": "door"}   {"at": 0.5, "act": "dig", "on": [1, 1.5], "for": 10}   {"at": 1, "act": "carry", "on": "suitcase", "to": [2, 1]}   {"at": 2, "act": "give", "with": "letter", "to": "tom"}\n' +
    '- shots: {"at", "size" (also "hands" and "feet"), "on": id or [ids], "angle", "move", "height": "low|high", "focus": id, "blur": "none|soft|strong", "join": "glide" (no cut), "eyes": id (we see "on" through the eyes of this person: strong when somebody finds somebody; "on" may be a list: the eyes go from one to the next and stay on the last), "over": id (over the shoulder of this person we see "on": best for two who talk, and for somebody who comes and sits down), "door": "out" (we stand outside behind the person: shoes, hand on the door) or "in" (we wait inside, light falls in with the person; restaurant only)}\n' +
    '- props (only for a NEW thing): {"<name>": {"tags": "words to find it again", "parts": [5 to 30 of: {"box": [x,y,z middle], "size": [w,h,d]}, {"rod": [[x,y,z],[x,y,z]], "r"}, {"ball": [x,y,z], "r": number or [x,y,z]}, {"disk": [x,y,z], "axis": "x|y|z", "r", "h"}, {"tube": [[x,y,z],...], "r"}, {"turned": [x,y,z foot], "outline": [[how far from the middle, how high],...]} (bottles, cups, lamps, turned legs), {"plate": [x,y,z], "outline": [[x,y],...], "depth"} (any flat shape)], each with "mat" or "colour": "#rrggbb" + "finish"}}. A box may have "round": 0.01 (soft edge: nearly every real thing has one). Any part may have "repeat": 5 + "step": [x,y,z] or "ring": 6. y = 0 is the floor, z looks at the viewer.\n' +
    '- places (only for a NEW place): {"<name>": {"like": a place, "keep": false to clear its furniture, "things": [{"prop", "at", "turn", "big"}]}}\n';
  I.STEPS = 'WORK IN THIS ORDER (silently)\n1 STORY: what must the viewer feel at the end of each part?\n2 CAST: who is needed? Few people, easy to tell apart (age, body, hair, one clear clothes colour each).\n3 SEARCH FIRST: look in MY LIBRARY and THE LISTS for every person, thing and place. Reuse what fits. Build new only when nothing fits.\n4 PLACES: few places, used well. Put things and people on free spots.\n5 SHOTS: 1 shot every 3 to 5 seconds. Start a new place wide or full, then go closer. Two shots in a row differ by two sizes or by the angle.\n6 MOVEMENT AND FEELINGS: everybody does something small. A feeling changes on a word, never at random. The listener reacts too, a moment later.\n7 REASONS: ask of every action WHY? She looks round because she sees others first. He waves because she has not seen him. If there is no reason, change the scene until there is one. Ask of every arrival: who opens the door, and do we see it?\n8 HANDS AND FEET: go through every movement and ask three things. What moves this object? Where are both hands? What do the feet do? A door, a chair, a cup never moves alone.\n9 LOGIC: play it twice the scene in your head as a stranger. Where did he come from? How does he know? Whom does he look at? Is the way free? Somebody who searches must first look round. If showing it takes too long, cut: the next shot shows him already there.\n10 CHECK the list at the end, repair, then answer.\n';
  I.RULES = 'PASS OR FAIL (a machine checks every line)\n- Every "who" is in people. Every name comes from THE LISTS or is defined in this form.\n- People stand 0.8 m or more apart, inside the walking area of the place, and never inside a thing.\n- Somebody walking is filmed with "move": "follow" or size "full" or wider.\n- A strong feeling or "hides" is filmed with size "face" or "eyes".\n- We see faces, not backs of heads: people who talk to each other stand side by side along x and "face" each other; the camera sees them from the front half.\n- One thing at a time. One person speaks, the others listen. An answer comes 0.3 to 0.8 s later.\n- Nobody searches for a person who stands in front of him: 3 m or more apart, then "find".\n- The same place again: "at": "same", or "out": "dip" when time has passed.\n- Two people who talk: the camera stays on one side of the line between them. Angle "front" for both is always right.\n- One mood for a scene; change it only when the feeling of the story changes. Push = it gets important, pull = alone or the end, low = strong, high = small.\n- Sitting down with a walk needs 5 s, with "pull" 12 s, "seats" 16 s and 8 s more to go back and sit himself, coming in through the door 3 s, "find" 3 s and the walk. No time? Start the scene later: he already sits.\n- Nothing moves by itself: a door opens because a hand pushes it ("enter", "leave"), a chair because somebody pulls it ("pull", "seats"). Never put a door or a chair in two different places in two shots.\n- Every action has a reason and a target: "act" + "on". If the voice says he digs, he digs; nobody only stands beside the thing the voice talks about. "stretch" is only for somebody who wakes up.\n- Doing something important with the hands (chair, letter, key, cup) gets one shot of size "hands", 1.5 to 2 s.\n- Never three far shots (full, wide, far) in a row: then we see floor, not feelings.\n- Nobody looks round in an empty room, and nobody jumps: when somebody crosses a room we see him start, walk and arrive, or we cut to another person meanwhile.\n- Two people sit and talk: over one shoulder, then over the other, then both. Small movements only.\n- Natural, not a robot: one movement flows into the next. Nobody stops to turn: write only where he goes ("to", "sit") and the machine turns him during his steps. Do not add "turn" before or after a walk. Nobody stands still without a reason.\n- Light tells us who matters. For a quiet or closing scene in a room set "time": "evening": the lamp nearest to the people the scene is about lights them and the rest of the room goes dark ("light": "lamp" or "window" decides it yourself).\n- No shot under 1.5 s, none over 8 s.\n- Walking needs time: walk 1.2 m, stroll 0.6 m, brisk 2 m, jog 2.9 m in a second.\n- One scene has 1 to 4 people. More only for a crowd.\n- The picture shows what the voice says at that moment, literally or as a clear example. Never text on screen.\n- Real, named people are never copied: use an invented person who fits the role.\n';
  function wordsOf(P, p) { var W = (P.timing && P.timing.words) || [], out = [], next = p.start; W.forEach(function (w) { if (w[1] < p.start - .02 || w[1] >= p.end) return; var t = w[1] - p.start; if (!out.length || w[1] >= next) { out.push('[' + t.toFixed(1) + ']'); next = w[1] + 2.5 } out.push(w[0]) }); return out.length ? out.join(' ') : p.text }
  I.prompt = function (P, g, lists, lib) {
    var two = g.pair, L = two ? g.L : P; if (two) P = L;
    var d = I.data(P), all = two ? I.pairGroups(g.L, g.S) : I.groups(P), n = all.findIndex(function (x) { return x.id === g.id }), T = lists.tags, have = Object.keys(d.people).filter(function (k) { return !g.redo || true });
    function tagged(o) { return Object.keys(o).map(function (k) { return k + (o[k] ? ' (' + o[k] + ')' : '') }).join(', ') }
    var mine = function (k) { return lib[k].slice(0, k === 'people' ? 14 : 30).map(function (x) { return '- ' + x.name + ': ' + (k === 'people' ? line(x.def) : x.tags) }).join('\n') };
    var ex = Object.keys(I.RECIPES).map(function (k) { return k + ': ' + line(I.RECIPES[k]) }).join('\n');
    return 'PROMPT ' + g.id + ' of ' + (two ? 'B' : 'K') + (all.length < 10 ? '0' : '') + all.length + ' · LIVING INK · THE FILM FORM · ' + (two ? I.partsText(g) : 'PARTS ' + g.parts[0].id + ' TO ' + g.parts[g.parts.length - 1].id) + '\n\n' +
      'You direct ' + (two ? 'one story as two narrated videos, a long one and a short one,' : 'a narrated ' + (P.format === 'long' ? 'video, wide 16:9' : 'short, tall 9:16 (keep people in the middle, prefer waist, bust and face)')) + ' in the style Living Ink: ink drawings on paper that turn into warm colour, with people who move and feel like real ones.\n\n' + I.HOW + '\n' + I.STEPS + '\n' + I.RULES + '\n' +
      'THE LISTS (use these exact words)\n- person types: ' + Object.keys(T.people).map(function (k) { var r = T.people[k]; return k + ' (' + r.age + ')' }).join(', ') + '\n- places: ' + Object.keys(T.places).map(function (k) { var w = T.walk[k]; return k + ' (' + T.places[k] + '; people at x ' + w[0] + ' to ' + w[1] + ', z ' + w[2] + ' to ' + w[3] + ')' }).join('; ') + '\n- things: ' + tagged(T.props) + '\n- move: ' + lists.moves.filter(function (m) { return !I.OLDMOVES[m] }).join(', ') + '\n- act: ' + (lists.acts || []).join(', ') + '\n- gesture: ' + lists.gestures.filter(function (m) { return m !== 'point' }).join(', ') + '\n- mood: ' + (lists.moods || []).join(', ') + ' (warm = home, hope = it turns good, sad, cold = distance, tense = quarrel or decision, danger, mystery = secret, memory = the past)\n- seats: ' + (lists.seats || []).join(', ') + '\n- places with a door (enter, leave): ' + (T.doors || []).join(', ') + '\n- feel: ' + lists.feelings.join(', ') + '\n- size: ' + lists.sizes.join(', ') + '\n- angle: ' + lists.angles.join(', ') + ' (seen from the person: left = we see the left side of the face)\n- camera move: ' + lists.camera.join(', ') + '\n- hair: ' + lists.hair.join(', ') + '\n- hairColour: ' + lists.hairColours.join(', ') + '\n- skin: ' + lists.skins.join(', ') + '\n- outfit: ' + lists.outfits.join(', ') + '\n- cloth colours: ' + lists.clothColours.join(', ') + '\n- mat: ' + lists.materials.join(', ') + '\n- finish: ' + lists.finishes.join(', ') + '\n\n' +
      'MY LIBRARY (made for earlier videos, tested; reuse before you build)\n' + (lib.props.length ? 'things:\n' + mine('props') + '\n' : '') + (lib.places.length ? 'places:\n' + mine('places') + '\n' : '') + (lib.people.length ? 'people (when the story needs nobody special: copy one and CHANGE clothes, hair colour or age, so nobody returns as someone else by accident):\n' + mine('people') + '\n' : '') + (!lib.props.length && !lib.places.length && !lib.people.length ? 'empty so far\n' : '') + '\n' +
      (have.length ? 'ALREADY IN THIS VIDEO (keep these ids and looks exactly; do not send them again)\npeople: ' + line(d.people) + '\n' + (Object.keys(d.props).length ? 'things: ' + Object.keys(d.props).join(', ') + '\n' : '') + (Object.keys(d.places).length ? 'places: ' + Object.keys(d.places).join(', ') + '\n' : '') + '\n' : '') +
      'READY RECIPES (whole scenes that pass every check: copy the shape, change the story)\n' + ex + '\n\n' +
      (two ? I.pairTail(g, n) :
      'THE WHOLE SCRIPT (so you know the story; you only make parts ' + g.parts[0].id + ' to ' + g.parts[g.parts.length - 1].id + ')\n' + (P.script || window.AUDIO.plan(P).parts.map(function (p) { return p.text }).join('\n')).trim() + '\n\n' +
      'YOUR PARTS ([2.5] = seconds from the start of the part)\n' + g.parts.map(function (p) { return 'PART ' + p.id + ' · ' + (p.end - p.start).toFixed(1) + ' seconds: ' + wordsOf(P, p) }).join('\n') + '\n\n' +
      'YOUR ANSWER\n1. ONE ```json code block and nothing else. No words before or after.\n2. Exactly this shape: {"REPLY": "' + g.id + '", "people": {...new people...}, "props": {...only new things...}, "places": {...only new places...}, "scenes": [ {"part": ' + g.parts[0].id + ', ...}, ... ]}\n3. Every part from ' + g.parts[0].id + ' to ' + g.parts[g.parts.length - 1].id + ' has 1 to 4 scenes, in order' + (n === 0 ? '; the very first scene has "ink": "grow"' : '') + '.\n4. Valid JSON: double quotes, no comments, no trailing commas, no "...".\n5. Never ask a question. If unsure, take the simplest choice that passes the rules.');
  };
  I.fixPrompt = function (P, g, form, problems, note, ids) {
    if (g.pair) return pairFix(g, form, problems, note);
    var d = I.data(P), sc = []; (ids || g.parts.map(function (p) { return p.id })).forEach(function (id) { (d.scenes[id] || []).forEach(function (s) { sc.push(Object.assign({ part: id }, s)) }) }); var parts = window.AUDIO.plan(P).parts.filter(function (p) { return !ids || ids.indexOf(p.id) >= 0 }).filter(function (p) { return g.parts.some(function (q) { return q.id === p.id }) });
    var F = problems.filter(I.under), K = problems.filter(function (q) { return !I.under(q) }), cur = form || { people: d.people, props: d.props, places: d.places, scenes: sc };
    return 'PROMPT ' + g.id + ' · REPAIR · LIVING INK FILM FORM\n\nBelow is a filled-in film form and what the checks found. Repair it: change as little as possible and keep everything that works.\n\n' + I.HOW + '\n' + I.RULES + '\n' + (F.length ? 'MUST BE FIXED\n' + F.map(function (q, i) { return (i + 1) + '. ' + q.where + ': ' + q.msg }).join('\n') + '\n\n' : '') + (K.length ? 'WORTH A LOOK\n' + K.slice(0, 12).map(function (q) { return '- ' + q.where + ': ' + q.msg }).join('\n') + '\n\n' : '') + (note ? 'WHAT I WANT CHANGED (most important)\n' + note + '\n\n' : '') +
      'THE VOICE\n' + parts.map(function (p) { return 'PART ' + p.id + ' · ' + (p.end - p.start).toFixed(1) + ' seconds: ' + wordsOf(P, p) }).join('\n') + '\n\nTHE FORM NOW\n```json\n' + JSON.stringify(cur) + '\n```\n\nYOUR ANSWER\nONE ```json code block and nothing else: {"REPLY": "' + g.id + '", "people": {...}, "props": {...}, "places": {...}, "scenes": [all scenes of ' + (parts.length === 1 ? 'part ' + parts[0].id : 'parts ' + parts.map(function (p) { return p.id }).join(', ')) + ', complete]}. Valid JSON, no comments, no "...". Never ask a question.';
  };


  /* ================= one story, two videos: one set of prompts makes the long and the short together (27 Dec 2026) =================
     Parts of the long are 1, 2, 3; parts of the short are S1, S2, S3. Every prompt holds the same moments of both, about 7 parts, so a free chat can answer it.
     A short scene that shows the same moment is not written twice: "like": "4.1" copies scene 1 of part 4 and the app fits it to the time and the tall picture. */
  I.PAIR = 7;
  function planParts(P) { return window.AUDIO.plan(P).parts }
  function made(P, id) { var s = I.data(P).scenes[id]; return !!(s && s.length) }
  I.pairGroups = function (L, S) {
    var d = I.data(L), pl = planParts(L), ps = planParts(S), key = hash(JSON.stringify([pl, ps].map(function (a) { return a.map(function (p) { return [p.id, +p.start.toFixed(2), +p.end.toFixed(2)] }) })));
    if (!d.pair || d.pair.key !== key) {
      var ml = pl.filter(function (p) { return !made(L, p.id) }), ms = ps.filter(function (p) { return !made(S, p.id) }), was = pl.length - ml.length + ps.length - ms.length; if (!ml.length && !ms.length) { ml = pl; ms = ps; was = 0 }
      var n = Math.max(1, Math.ceil((ml.length + ms.length) / I.PAIR)), G = [], i, cap = Math.max(2, Math.ceil(ms.length / n) + 1);
      for (i = 0; i < n; i++) G.push({ L: ml.slice(Math.round(i * ml.length / n), Math.round((i + 1) * ml.length / n)), S: [] });
      ms.forEach(function (p, k) { /* the prompt that already tells this moment; otherwise the one at the same place in the story */
        var W = {}; keyWords(p.text).forEach(function (w) { W[w] = 1 }); var here = (k + .5) / ms.length * n - .5;
        var best = G.map(function (g, x) { var hit = {}; g.L.forEach(function (q) { keyWords(q.text).forEach(function (w) { if (W[w]) hit[w] = 1 }) }); return { g: g, s: Object.keys(hit).length - Math.abs(x - here) * .8 } }).filter(function (x) { return x.g.S.length < cap && x.g.L.length + x.g.S.length < I.PAIR + 2 }).sort(function (a, b) { return b.s - a.s })[0];
        (best ? best.g : G.slice().sort(function (a, b) { return a.S.length - b.S.length })[0]).S.push(p);
      });
      G = G.filter(function (g) { return g.L.length || g.S.length }); d.pair = { key: key, was: was, groups: G.map(function (g, k) { return { id: 'B' + (k < 9 ? '0' : '') + (k + 1), L: g.L.map(function (p) { return p.id }), S: g.S.map(function (p) { return p.id }) } }) };
      [L, S].forEach(function (P) { var f = I.data(P).forms; Object.keys(f).forEach(function (k) { if (k[0] === 'B') delete f[k] }) });
    }
    return d.pair.groups.map(function (g) { var lp = pl.filter(function (p) { return g.L.indexOf(p.id) >= 0 }), sp = ps.filter(function (p) { return g.S.indexOf(p.id) >= 0 }); return { id: g.id, pair: true, L: L, S: S, lp: lp, sp: sp, parts: lp.concat(sp) } });
  };
  function span(a, pre) { if (!a.length) return ''; var ids = a.map(function (p) { return p.id }), run = ids.every(function (x, i) { return !i || x === ids[i - 1] + 1 }); return ids.length === 1 ? pre + ids[0] : run ? pre + ids[0] + ' to ' + pre + ids[ids.length - 1] : ids.map(function (x) { return pre + x }).join(', ') }
  I.span = span;
  I.partsText = function (g) { return [g.lp.length ? 'LONG PARTS ' + span(g.lp, '').toUpperCase() : '', g.sp.length ? 'SHORT PARTS ' + span(g.sp, 'S').toUpperCase() : ''].filter(Boolean).join(' AND ') };
  I.pairState = function (g) {
    var done = g.lp.filter(function (p) { return made(g.L, p.id) }).length + g.sp.filter(function (p) { return made(g.S, p.id) }).length, f = I.data(g.L).forms[g.id];
    return { done: done, all: g.parts.length, fixes: f && f.problems ? f.problems.filter(I.under).length : 0, looks: f && f.problems ? f.problems.filter(function (q) { return !I.under(q) }).length : 0, form: f || null };
  };
  /* the notes of one part: from the newest reply that made it */
  I.partNotes = function (P, id) {
    var d = I.data(P), f = null; Object.keys(d.forms).forEach(function (k) { var x = d.forms[k]; if (x && x.ids && x.ids.indexOf(id) >= 0 && x.problems && (!f || (x.at || 0) > (f.at || 0))) f = x });
    if (!f) { var g = I.groups(P).filter(function (x) { return x.parts.some(function (q) { return q.id === id }) })[0]; f = g && d.forms[g.id] } return (f && f.problems || []).filter(function (q) { return q.part === id });
  };
  function rules2(g) {
    return 'TWO VIDEOS, ONE STORY\n- Parts with a number (1, 2, 3) are the LONG video, wide 16:9. Parts with an S (S1, S2) are the SHORT, tall 9:16: people in the middle of the picture, mostly waist, bust and face.\n- Both use the same people, clothes, things and places. Define each of them once.\n' +
      (g.sp.length ? '- The short shows the same moment as a long scene? Do not write it twice. Write {"part": "S2", "like": "4.1", "len": 6}: the machine copies scene 1 of long part 4 (people, place, actions) and chooses shots for the tall picture. Add only the boxes that differ, for example "mood", "ink" or "shots". Keep "len" near the length of that scene (three quarters or more), or its last actions are cut off.\n- Write a full scene for the short when no long scene fits, and always for its first seconds: they must catch the eye at once, a face or a strong action, no slow arrival.\n- Times as spoken words ("@gate") use the words of the part the scene belongs to.\n' : '');
  }
  I.pairTail = function (g, n) {
    var d = I.data(g.L), have = []; planParts(g.L).forEach(function (p) { if (g.lp.some(function (q) { return q.id === p.id })) return; (d.scenes[p.id] || []).forEach(function (s, k) { have.push(p.id + '.' + (k + 1) + ' (' + (+s.len || 4).toFixed(0) + ' s, ' + s.place + '): ' + String(s.why || p.text).slice(0, 90)) }) });
    function txt(P) { return (P.script || planParts(P).map(function (p) { return p.text }).join('\n')).trim() } function parts(a, P, pre) { return a.map(function (p) { return 'PART ' + pre + p.id + ' · ' + (p.end - p.start).toFixed(1) + ' seconds: ' + wordsOf(P, p) }).join('\n') }
    var first = g.lp[0] ? String(g.lp[0].id) : '"S' + g.sp[0].id + '"', firsts = [g.lp.some(function (p) { return p.id === 1 }) ? 'part 1' : '', g.sp.some(function (p) { return p.id === 1 }) ? 'part S1' : ''].filter(Boolean);
    return rules2(g) + '\n' + (g.sp.length && have.length ? 'LONG SCENES THAT ARE ALREADY MADE (you may use them with "like")\n' + have.slice(0, 40).join('\n') + '\n\n' : '') +
      'THE WHOLE LONG SCRIPT (so you know the story; you only make ' + I.partsText(g).toLowerCase().replace(/\bs(\d)/g, 'S$1') + ')\n' + txt(g.L) + '\n\n' +
      (g.lp.length ? 'YOUR LONG PARTS ([2.5] = seconds from the start of the part)\n' + parts(g.lp, g.L, '') + '\n\n' : '') + (g.sp.length ? 'YOUR SHORT PARTS ([2.5] = seconds from the start of the part)\n' + parts(g.sp, g.S, 'S') + '\n\n' : '') +
      'YOUR ANSWER\n1. ONE ```json code block and nothing else. No words before or after.\n2. Exactly this shape: {"REPLY": "' + g.id + '", "people": {...new people...}, "props": {...only new things...}, "places": {...only new places...}, "scenes": [ {"part": ' + first + ', ...}, ... ]}\n3. Every part has 1 to 4 scenes, in order: ' + g.lp.map(function (p) { return p.id }).concat(g.sp.map(function (p) { return '"S' + p.id + '"' })).join(', ') + (firsts.length ? '; the first scene of ' + firsts.join(' and ') + ' has "ink": "grow"' : '') + '.\n4. Valid JSON: double quotes, no comments, no trailing commas, no "...".\n5. Never ask a question. If unsure, take the simplest choice that passes the rules.';
  };
  function sceneList(P, parts, pre) { var o = []; parts.forEach(function (p) { (I.data(P).scenes[p.id] || []).forEach(function (s) { o.push(Object.assign({ part: pre ? pre + p.id : p.id }, s)) }) }); return o }
  function pairFix(g, form, problems, note) {
    var d = I.data(g.L), F = problems.filter(I.under), K = problems.filter(function (q) { return !I.under(q) }), cur = form || { people: d.people, props: d.props, places: d.places, scenes: sceneList(g.L, g.lp).concat(sceneList(g.S, g.sp, 'S')) };
    function v(a, P, pre) { return a.map(function (p) { return 'PART ' + pre + p.id + ' · ' + (p.end - p.start).toFixed(1) + ' seconds: ' + wordsOf(P, p) }) }
    return 'PROMPT ' + g.id + ' · REPAIR · LIVING INK FILM FORM\n\nBelow is a filled-in film form for two videos and what the checks found. Repair it: change as little as possible and keep everything that works.\n\n' + I.HOW + '\n' + I.RULES + '\n' + rules2(g) + '\n' + (F.length ? 'MUST BE FIXED\n' + F.map(function (q, i) { return (i + 1) + '. ' + q.where + ': ' + q.msg }).join('\n') + '\n\n' : '') + (K.length ? 'WORTH A LOOK\n' + K.slice(0, 12).map(function (q) { return '- ' + q.where + ': ' + q.msg }).join('\n') + '\n\n' : '') + (note ? 'WHAT I WANT CHANGED (most important)\n' + note + '\n\n' : '') +
      'THE VOICE\n' + v(g.lp, g.L, '').concat(v(g.sp, g.S, 'S')).join('\n') + '\n\nTHE FORM NOW\n```json\n' + JSON.stringify(cur) + '\n```\n\nYOUR ANSWER\nONE ```json code block and nothing else: {"REPLY": "' + g.id + '", "people": {...}, "props": {...}, "places": {...}, "scenes": [all scenes of ' + I.partsText(g).toLowerCase().replace(/\bs(\d)/g, 'S$1') + ', complete]}. Valid JSON, no comments, no "...". Never ask a question.';
  }
  /* "like": a scene of the long, cut to the short: the same people, place and actions, the times of the new length, the words of the short's own voice */
  function copyScene(s, L2, S, id, before) {
    var m = /(\d+)(?:\s*\.\s*(\d+))?/.exec(String(s.like)), part = m && +m[1], k = m && m[2] ? +m[2] - 1 : 0, list = part && L2.ink.scenes[part]; if (!list || !list[k]) return { bad: '"like": "' + s.like + '" is not a scene of the long video. Use "part.scene", for example "4.1", or write the scene in full.' };
    var film = I.film(L2, [part]).scenes[k], q = clone(film), own = clone(s), was = q.len; delete q.start; delete q.part; delete q.shots; delete own.like; delete own.part; var len = +own.len || was, r = len / was;
    var f = r < 1 && r >= .74 ? r : 1; (q.cast || []).forEach(function (c) {
      if (typeof c.enter === 'number') c.enter = +(c.enter * f).toFixed(2);
      if (Array.isArray(c['do'])) c['do'] = c['do'].filter(function (a) { if (a.at === undefined) return true; a.at = +(a.at * f).toFixed(2); return a.at < len - .5 }).map(function (a) { if (typeof a['for'] === 'number') a['for'] = +Math.min(a['for'] * f, Math.max(.6, len - (a.at || 0) - .2)).toFixed(2); return a });
      if (c.at === 'same' && !before.some(function (o) { return o.place === q.place && (o.cast || []).some(function (x) { return x.who === c.who }) })) { /* in the short nobody saw him before: put him where the long last put him */
        var all = [], stop = false; planParts(L2).forEach(function (p) { (L2.ink.scenes[p.id] || []).forEach(function (o, n) { if (p.id === part && n === k) stop = true; if (!stop && o.place === q.place) (o.cast || []).forEach(function (x) { if (x.who === c.who) all.push(x) }) }) });
        var src = all.slice().reverse().filter(function (x) { return Array.isArray(x.at) })[0], at = null, sat = null; if (src) { at = src.at; all.slice(all.indexOf(src)).forEach(function (x) { if (x.start === 'sit' || x.seat) sat = x.seat || 'chair'; (x['do'] || []).forEach(function (a) { if (Array.isArray(a.to)) { at = a.to; sat = null } if (typeof a.sit === 'string' && a.sit !== 'own') sat = a.sit }) }) }
        c.at = at || [0, 1.4]; if (sat && !c.start) { c.start = 'sit'; if (!c.seat) c.seat = sat } }
    });
    Object.keys(own).forEach(function (x) { q[x] = own[x] }); q.len = len; if (!own.shots) q.shots = 'auto'; return { scene: q };
  }
  /* one reply, two videos. The long is taken first: its people, things and places are the ones of the short too */
  I.takePair = function (g, form, lists, lib) {
    var isS = function (s) { return /^\s*s\s*\d+/i.test(String(s.part)) }, all = (form.scenes || []), prob = [];
    var tL = I.take(g.L, { parts: g.lp, some: !g.lp.length }, Object.assign({}, form, { scenes: all.filter(function (s) { return !isS(s) }) }), lists, lib), L2 = I.copyFor(g.L, tL.next), done = {}, sc = [];
    all.filter(isS).forEach(function (s) {
      var id = +/\d+/.exec(String(s.part))[0]; if (!s.like) { var o = Object.assign({}, clone(s), { part: id }); sc.push(o); return }
      var before = sc.filter(function (x) { return +x.part <= id }); planParts(g.S).forEach(function (p) { if (p.id < id && !g.sp.some(function (q) { return q.id === p.id })) before = before.concat(I.data(g.S).scenes[p.id] || []) });
      var c = copyScene(s, L2, g.S, id, before); if (c.bad) prob.push({ level: 'FIX', where: 'part S' + id, msg: c.bad, part: id, short: true }); else sc.push(Object.assign({ part: id }, c.scene));
    });
    var nx = tL.next, tS = I.take(g.S, { parts: g.sp, some: !g.sp.length }, { people: nx.people, props: nx.props, places: nx.places, scenes: sc }, lists, lib); Object.keys(nx.fromLib).forEach(function (k) { tS.next.fromLib[k] = tS.next.fromLib[k] || nx.fromLib[k] });
    tS.problems = prob.concat(tS.problems.filter(function (q) { return !/library already has/.test(q.msg) }).map(function (q) { return Object.assign({}, q, { where: q.where.replace(/^part (\d+)/, 'part S$1'), short: true }) }));
    return { L: tL, S: tS };
  };

  /* ---------- reading a reply: small models make small mistakes. Repair what is certain, report the rest ---------- */
  I.parse = function (text) {
    text = String(text || '').trim(); if (!text) return { error: 'Nothing was pasted.' };
    var c = [], m, re = /```[\w-]*\s*\n?([\s\S]*?)```/g; while ((m = re.exec(text))) c.push(m[1]); var a = text.indexOf('{'), b = text.lastIndexOf('}'); if (a >= 0 && b > a) c.push(text.slice(a, b + 1));
    function tidy(s) { return s.replace(/^\uFEFF/, '').replace(/[\u201C\u201D]/g, '"').replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/,(\s*[}\]])/g, '$1') }
    var why = '';
    for (var i = 0; i < c.length; i++) for (var k = 0; k < 2; k++) { try { var o = JSON.parse(k ? tidy(c[i]) : c[i]); if (Array.isArray(o)) o = { scenes: o }; if (o && Array.isArray(o.scenes)) return { form: o, id: /[KB]\d+/.test(o.REPLY || '') ? /[KB]\d+/.exec(o.REPLY)[0] : null }; if (o && o.film && Array.isArray(o.film.scenes)) return { form: o.film, id: null } } catch (e) { why = e.message } }
    if (/```json|"scenes"/.test(text) && !/\}\s*`*\s*$/.test(text)) return { error: 'The reply stops in the middle (it was too long for the chat). Write "go on" in that chat, or ask again for fewer parts, and paste the whole form.' };
    return { error: 'No film form was found in this reply. It must be one JSON block with "scenes".' + (why ? ' (' + why + ')' : '') };
  };
  /* put a form into the video. Nothing is replaced before the new version was checked; the old one is kept for Undo */
  I.take = function (P, g, form, lists, lib) {
    var d = I.data(P), ids = g.parts.map(function (p) { return p.id }), prob = [], by = {}, keepN = { people: {}, props: {}, places: {} }, next = { people: clone(d.people), props: clone(d.props), places: clone(d.places), scenes: clone(d.scenes), fromLib: clone(d.fromLib || {}) };
    var elsewhere = JSON.stringify(Object.keys(d.scenes).filter(function (id) { return ids.indexOf(+id) < 0 }).map(function (id) { return d.scenes[id] }));
    Object.keys(form.people || {}).forEach(function (k) { if (next.people[k] && elsewhere.indexOf('"who":"' + k + '"') >= 0) return; next.people[k] = I.ownLook(P, k, form.people[k], lists) });      // a person who is already in other parts keeps the same look
    ['props', 'places'].forEach(function (t) { Object.keys(form[t] || {}).forEach(function (k) { if (lists[t].indexOf(k) >= 0) { prob.push({ level: 'LOOK', where: t + '.' + k, msg: 'The library already has "' + k + '": yours is used under this name only in this video.', part: 0 }) } next[t][k] = form[t][k] }) });
    (form.scenes || []).forEach(function (s, i) { var id = +s.part; if (!id && ids.length === 1) id = ids[0]; if (ids.indexOf(id) < 0) { prob.push({ level: 'FIX', where: 'scene ' + (i + 1), msg: '"part" must be one of ' + ids.join(', ') + '.', part: 0 }); return } var q = clone(s); delete q.part; (by[id] = by[id] || []).push(q) });
    ids.forEach(function (id) { if (by[id]) next.scenes[id] = by[id]; else if (!(g.some)) prob.push({ level: 'FIX', where: 'part ' + id, msg: 'Part ' + id + ' has no scene in this form.', part: id }) });
    /* a thing from the starter set that I made better before: a NEW video uses the better one. A video that already has scenes is never changed by this */
    if (!Object.keys(d.scenes).length) lib.props.forEach(function (x) { if (x.better && !next.props[x.name]) { next.props[x.name] = clone(x.def); next.fromLib['props:' + x.name] = x.id } });
    /* names that live in my own library are copied into the video, so a later change in the library can never change an old video */
    var used = JSON.stringify(by); ['props', 'places'].forEach(function (t) { lib[t].forEach(function (x) { if (next[t][x.name] || lists[t].indexOf(x.name) >= 0) return; if (used.indexOf('"' + x.name + '"') >= 0) { next[t][x.name] = clone(x.def); next.fromLib[t + ':' + x.name] = x.id; keepN[t][x.name] = 1 } }) });
    return { next: next, problems: prob, reused: Object.keys(keepN.props).concat(Object.keys(keepN.places)) };
  };
  /* ---------- make ONE thing or ONE person look more real. It changes everywhere in this video at once ---------- */
  I.MORE = {
    props: [
      { id: 'shape', label: 'Real shape', hint: 'built like the real thing', checks: ['Think how the real thing is built: which pieces, joined where? Give every piece its own part (frame, joints, handle, rim, feet, lid).', 'Use the right shape: "turned" for everything round (legs, bottles, lamps, cups), "plate" for cut outlines, "round" on boxes. Straight razor edges only where the real thing has them.', 'The proportions are those of the real thing: thickness of wood 2 to 4 cm, of metal 2 to 6 mm, of cloth and cushions 5 to 12 cm.'] },
      { id: 'detail', label: 'Fine detail', hint: 'what you see from near', checks: ['Add 5 to 12 small details that this thing really has: screws, seams, buttons, hinges, clasps, rims, slots, stitches, a label without words.', 'Put them where the hand and the eye go: handle, front, edge. The back stays simple.', 'Repeat small pieces with "repeat" and "step" or "ring", evenly spaced.'] },
      { id: 'material', label: 'Material and colour', hint: 'wood, metal, cloth look different', checks: ['Use 2 to 4 materials with the right "finish". Two tones of the same material: lighter where hands touch, darker in gaps and at the foot.', 'Colours are a little muted and warm, as in real rooms. One small bright accent at most (brass, a red cushion).'] },
      { id: 'wear', label: 'Used and lived with', hint: 'not fresh from the shop', checks: ['Show use in 2 or 3 places only: a worn lighter edge, a patch, a scratch (a thin dark plate), a slightly tilted label, one missing button.', 'The wear fits the story and the age of its owner.'] },
      { id: 'size', label: 'Right size', hint: 'fits the people next to it', checks: ['Give it the size of the real thing in metres. A grown person is 1.75 m, a seat 0.45 m high, a table 0.75 m, a door 2.0 m, a cup 0.09 m.'] }],
    people: [
      { id: 'face', label: 'Face', hint: 'a face you remember', checks: ['Give the face 5 to 8 values under "face" that fit this person: age, character, life. Not the average, not a caricature: most values between -0.8 and 0.8, one or two stronger.', 'No real, known person.'] },
      { id: 'body', label: 'Body and age', hint: 'height, weight, muscle', checks: ['Age, height, weight and muscle fit the role and each other. A fisherman is not built like a clerk.'] },
      { id: 'clothes', label: 'Clothes', hint: 'fit the life and the scene', checks: ['Outfit and colours fit the work, the money, the time of day and the place. Top and bottom differ in tone. Nobody else in the video wears the same main colour.'] },
      { id: 'hair', label: 'Hair, beard, glasses', hint: 'finishing touches', checks: ['Hair, hair colour, beard and glasses fit the age and the character. Grey starts at 45 to 60.'] }]
  };
  var RICH = "[{\"box\":[0,0.27,0],\"size\":[0.62,0.42,0.19],\"round\":0.03,\"colour\":\"#7a4a30\",\"finish\":\"leather\"},{\"box\":[-0.2,0.27,0],\"size\":[0.045,0.43,0.2],\"round\":0.008,\"colour\":\"#4e2e1c\",\"finish\":\"leather\",\"repeat\":2,\"step\":[0.4,0,0]},{\"box\":[0,0.3,0],\"size\":[0.626,0.008,0.196],\"colour\":\"#3a2216\",\"finish\":\"leather\"},{\"tube\":[[-0.09,0.48,0],[-0.08,0.535,0],[0,0.55,0],[0.08,0.535,0],[0.09,0.48,0]],\"r\":0.013,\"colour\":\"#4e2e1c\",\"finish\":\"leather\"},{\"box\":[-0.2,0.36,0.103],\"size\":[0.055,0.045,0.01],\"round\":0.004,\"colour\":\"#c9a050\",\"finish\":\"metal\",\"repeat\":2,\"step\":[0.4,0,0]},{\"ball\":[-0.29,0.08,0.08],\"r\":0.028,\"colour\":\"#4e2e1c\",\"finish\":\"leather\",\"repeat\":2,\"step\":[0.58,0,0]},{\"ball\":[-0.29,0.46,0.08],\"r\":0.028,\"colour\":\"#4e2e1c\",\"finish\":\"leather\",\"repeat\":2,\"step\":[0.58,0,0]},{\"plate\":[0.05,0.2,0.097],\"outline\":[[-0.07,-0.04],[0.07,-0.035],[0.068,0.04],[-0.072,0.036]],\"depth\":0.004,\"colour\":\"#d8c398\",\"finish\":\"plain\"},{\"rod\":[[-0.25,0.05,0.06],[-0.25,0.065,0.06]],\"r\":0.014,\"colour\":\"#c9a050\",\"finish\":\"metal\",\"repeat\":2,\"step\":[0.5,0,0]}]";
  /* who and what is in the video (or in one part), with how often it is seen */
  I.uses = function (P, lists, part) {
    var d = I.data(P), out = { people: {}, props: {} }; function add(k, n, id) { if (!n || n === 'none') return; var o = out[k][n] = out[k][n] || { name: n, kind: k, parts: [] }; if (o.parts.indexOf(+id) < 0) o.parts.push(+id) }
    Object.keys(d.scenes).forEach(function (id) { if (part && +id !== +part) return; (d.scenes[id] || []).forEach(function (s) {
      (s.cast || []).forEach(function (c) { add('people', c.who, id); add('props', c.holds, id); (c.do || []).forEach(function (a) { add('props', a.holds, id) }) }); (s.things || []).forEach(function (t) { add('props', t.prop, id) });
      var own = d.places[s.place], like = own ? own.like : s.place; if (!own || own.keep !== false) (((lists.tags.inside || {})[like]) || []).forEach(function (n) { add('props', n, id) }); if (own) (own.things || []).forEach(function (t) { add('props', t.prop, id) }) }) });
    return Object.keys(out.people).filter(function (n) { return d.people[n] }).map(function (n) { return out.people[n] }).concat(Object.keys(out.props).map(function (n) { return out.props[n] }));
  };
  /* the thing as it is now, and what makes it look poor */
  I.thing = function (P, u) { var d = I.data(P); if (u.kind === 'people') return Promise.resolve({ def: d.people[u.name], look: { weak: personWeak(d.people[u.name]) } }); return I.desk().then(function (H) { return H.ask({ cmd: 'thing', name: u.name, def: d.props[u.name] ? clone(d.props[u.name]) : undefined }) }).then(function (r) { if (!r || r.error) throw new Error(r && r.error || 'The player did not answer.'); r.starter = !d.props[u.name]; return r }) };
  function personWeak(c) { var l = (c && c.look) || {}, o = []; if (!l.face || Object.keys(l.face).filter(function (k) { return Math.abs(l.face[k]) > .25 }).length < 3) o.push('The face is close to the average face. Three or more clear features make a person easy to remember.'); if (!l.age) o.push('No own age is given.'); if (!l.height && !l.weight) o.push('Height and weight are the standard ones.'); if (l.top && l.top === l.bottom && l.outfit !== 'dress') o.push('Top and bottom have the same colour.'); return o }
  I.shot = function (kind, name, def, turn, px) { return I.desk().then(function (H) { return H.ask({ cmd: 'card', kind: kind === 'people' ? 'person' : 'prop', name: name, def: def, turn: turn, px: px || 420, near: kind === 'people' && turn < 0 ? 'face' : undefined }) }).then(function (r) { return r && r.jpg || '' }) };
  I.bothSides = function (kind, name, def, px) { return I.shot(kind, name, def, 24, px).then(function (a) { return I.shot(kind, name, def, -60, px).then(function (b) { return [a, b] }) }) };
  I.tagT = function (n) { return 'T' + (n < 10 ? '0' : '') + n };
  I.morePrompt = function (P, u, t, kinds, note, lists, tag, last) {
    var pe = u.kind === 'people', K = I.MORE[u.kind].filter(function (k) { return kinds.indexOf(k.id) >= 0 }), n = 0, def = clone(t.def), base = pe ? def : { parts: def.parts }, S = t.look && t.look.size;
    var says = window.AUDIO.plan(P).parts.filter(function (p) { return u.parts.indexOf(p.id) >= 0 }).slice(0, 4).map(function (p) { return '- part ' + p.id + ': "' + p.text.slice(0, 260) + '"' }).join('\n');
    return 'PROMPT ' + tag + ' · LIVING INK · MAKE ONE ' + (pe ? 'PERSON' : 'THING') + ' LOOK MORE REAL: ' + u.name.toUpperCase() + '\n\nYou are a ' + (pe ? 'character designer' : 'prop maker') + ' for a film drawn in ink and warm colour with real light. You write no code: you ' + (pe ? 'fill in the look of a person' : 'list the parts of a thing') + ', a machine builds it. It is used in ' + u.parts.length + ' part' + (u.parts.length === 1 ? '' : 's') + ' of the video and changes in all of them.\n\n' +
      'WHERE IT IS SEEN\n' + (says || '- everywhere') + '\n\nHOW IT IS NOW\n```json\n' + JSON.stringify(base) + '\n```\n\n' + (note ? 'MY WISH (most important)\n' + note + '\n\n' : '') + (t.look && t.look.weak && t.look.weak.length ? 'WHAT THE MACHINE FOUND WEAK\n' + t.look.weak.map(function (w) { return '- ' + w }).join('\n') + '\n\n' : '') + (last && last.length ? 'YOUR LAST ANSWER DID NOT PASS. REPAIR THIS FIRST\n' + last.map(function (q) { return '- ' + q.where + ': ' + q.msg }).join('\n') + '\n\n' : '') +
      'WHAT TO IMPROVE (do every point; each must be visible)\n' + (K.length ? K.map(function (k) { return (++n) + '. ' + k.label.toUpperCase() + '\n' + k.checks.map(function (c) { return '   - ' + c }).join('\n') }).join('\n') : '1. Only my wish above.') + '\n\n' +
      (pe ? 'THE LOOK\n"look": {"age", "height" (metres), "weight" (-1.25 slim to 2.6 heavy), "muscle" (0 to 1), "skin", "hair", "hairColour", "eyes", "beard" ("beard" or "moustache"), "glasses" (true), "outfit", "top", "bottom", "face": {' + FACES.join(', ') + ': each from -1 (small, narrow, low) to 1}}\n- hair: ' + lists.hair.join(', ') + '\n- hairColour: ' + lists.hairColours.join(', ') + '\n- skin: ' + lists.skins.join(', ') + '\n- outfit: ' + lists.outfits.join(', ') + '\n- cloth colours: ' + lists.clothColours.join(', ') + ' or "#rrggbb"\n- person types for "as": ' + lists.people.join(', ') + '\n\nPASS OR FAIL\n- It stays the same person of the story: same role, same sex, about the same age, unless my wish says otherwise.\n- Only words from the lists.\n'
        : 'THE SHAPES (metres; x right, y up from the floor, z to the viewer = the front)\n- {"box": [x,y,z middle], "size": [w,h,d], "round": 0.01}   may be turned with "turn", "tip", "lean" in degrees\n- {"rod": [[x,y,z],[x,y,z]], "r": 0.01, "r2": 0.02 (thickness at the other end)}\n- {"ball": [x,y,z], "r": 0.02 or [x,y,z]}\n- {"disk": [x,y,z], "axis": "x|y|z", "r", "h"}\n- {"tube": [[x,y,z],...], "r"} a bent pipe, a handle, a cable, piping on a cushion\n- {"turned": [x,y,z of the foot], "outline": [[how far from the middle, how high],...]} everything round: legs, bottles, lamps, bowls\n- {"plate": [x,y,z], "outline": [[x,y],...], "depth": 0.02} any cut shape: a curved chair back, a leaf, a shield\n- any part may have "repeat": 6 + "step": [x,y,z] (six in a row) or "ring": 6 (six around the middle line)\n- each part has "colour": "#rrggbb" + "finish": ' + lists.finishes.join(' | ') + '\n\nAN EXAMPLE OF THE LEVEL I WANT (an old suitcase; do not copy it, learn from it)\n' + RICH + '\n\nPASS OR FAIL (a machine checks every line)\n- 12 to 45 lines in "parts", under 150 pieces counted with every repeat.\n- ' + (kinds.indexOf('size') >= 0 ? 'The size is the real size of this thing.' : 'The outer size stays ' + (S || []).map(function (v) { return v.toFixed(2) }).join(' x ') + ' m (wide, high, deep) and the lowest point stays at y = ' + (t.look.low || 0) + '. ' + (def.seat ? 'The seat stays at the same height. ' : '') + (def.hold ? 'It is held in a hand at the middle [0, 0, 0]: that spot stays free to grip. ' : '')) + '\n- Every piece touches another piece. Nothing hangs in the air, nothing goes below the floor.\n- Pieces that lie on top of another stand out by 2 mm or more, never at exactly the same height (that flickers).\n- No readable words, no logos, no known brand or character.\n') +
      '\nYOUR ANSWER\nONE ```json code block and nothing else: ' + (pe ? '{"REPLY": "' + tag + '", "person": "' + u.name + '", "as": "...", "look": {...}}' : '{"REPLY": "' + tag + '", "thing": "' + u.name + '", "parts": [...]}') + '. Complete, valid JSON, no comments, no "...". Never ask a question.';
  };
  I.moreParse = function (text, u) {
    text = String(text || '').trim(); if (!text) return { error: 'Nothing was pasted.' }; if (/^PROMPT T\d+/.test(text)) return { error: 'This is the prompt, not the reply. Copy the answer of the model first.' };
    var c = [], m, re = /```[\w-]*\s*\n?([\s\S]*?)```/g; while ((m = re.exec(text))) c.push(m[1]); var a = text.indexOf('{'), b = text.lastIndexOf('}'); if (a >= 0 && b > a) c.push(text.slice(a, b + 1));
    for (var i = 0; i < c.length; i++) for (var k = 0; k < 2; k++) { try { var o = JSON.parse(k ? c[i].replace(/^\uFEFF/, '').replace(/[\u201C\u201D]/g, '"').replace(/^\s*\/\/.*$/gm, '').replace(/,(\s*[}\]])/g, '$1') : c[i]);
      if (u.kind === 'people') { var l = o.look || (o.people && o.people[u.name] && o.people[u.name].look); if (l) return other(o.person) || { now: { as: o.as || (o.people && o.people[u.name] && o.people[u.name].as), look: l } } }
      else { var p = o.parts || (o.props && o.props[u.name] && o.props[u.name].parts) || (Array.isArray(o) ? o : null); if (Array.isArray(p) && p.length) return other(o.thing) || { now: { parts: p } } } } catch (e) { } }
    function other(n) { return n && n !== u.name ? { error: 'This reply is for "' + n + '", not for "' + u.name + '".' } : null }
    return { error: /"parts"|"look"/.test(text) ? 'The reply stops in the middle or is not valid. Write "go on" in that chat, or ask again, and paste the whole answer.' : 'No answer for "' + u.name + '" was found. It must be one JSON block with ' + (u.kind === 'people' ? '"look".' : '"parts".') };
  };
  /* try the new version WITHOUT touching the video: checks, and the parts where it is used are looked at again */
  I.moreTry = function (P, u, t, now, kinds) {
    var d = I.data(P), def = clone(t.def); if (u.kind === 'people') { def = Object.assign({}, def, { as: now.as || def.as, look: now.look }) } else def.parts = now.parts;
    var trial = Object.assign({}, P, { ink: Object.assign({}, d, {}) }); trial.ink[u.kind] = Object.assign({}, d[u.kind]); trial.ink[u.kind][u.name] = def;
    var first = u.kind === 'people' ? Promise.resolve({ ok: true, problems: JSON.stringify(def.look) === JSON.stringify((t.def || {}).look) ? [{ level: 'FIX', where: u.name, msg: 'Nothing changed: this is the same look as before.' }] : [] }) : I.desk().then(function (H) { return H.ask({ cmd: 'checkThing', name: u.name, was: clone(t.def), now: def, size: kinds.indexOf('size') >= 0 }) });
    return first.then(function (c) { if (!c) throw new Error('The player did not answer.'); var bad = c.problems.some(function (q) { return q.level === 'FIX' }); if (bad) return { ok: false, def: def, problems: c.problems, was: c.was, now: c.now };
      var ids = u.parts.slice(0, 6); return I.test(P, ids, false).then(function (r0) { return I.test(trial, ids, false).then(function (r1) { var old = {}; r0.problems.forEach(function (q) { old[q.where + q.msg.replace(/[\d.]+/g, '')] = 1 }); var more = r1.problems.filter(function (q) { return q.level === 'FIX' && !old[q.where + q.msg.replace(/[\d.]+/g, '')] }); /* a camera fault in a part is not the fault of the thing: it is shown, and repaired with "Change this part" */ if (r1.ok) more = more.map(function (q) { return { level: 'LOOK', where: q.part ? 'part ' + q.part : q.where, msg: q.msg + ' This came with the new version: repair it with "Change this part".' } }); return { ok: r1.ok || !r0.ok, def: def, problems: more.concat(c.problems), was: c.was, now: c.now } }) }) });
  };
  I.moreKeep = function (P, u, def) {
    var d = I.data(P); d.old.push({ at: Date.now(), g: 'better: ' + u.name, was: clone({ people: d.people, props: d.props, places: d.places, scenes: d.scenes, fromLib: d.fromLib || {} }) }); d.old = d.old.slice(-6);
    var before = d[u.kind][u.name]; d[u.kind][u.name] = clone(def); d.better = d.better || {}; d.better[u.kind + ':' + u.name] = (d.better[u.kind + ':' + u.name] || 0) + 1; d.at = Date.now();
    if (u.kind === 'people') return Promise.resolve(false);
    /* the library gets the better one; the one before stays inside the entry, and other videos keep their own copy */
    return Promise.all([I.lib(), I.lists()]).then(function (r) { var L = r[0], x = L.props.filter(function (q) { return q.name === u.name && (q.better || before && sig(q.def) === sig(before)) })[0]; return I.picture('props', u.name, def).then(function (jpg) { if (x) { x.was = (x.was || []).concat([x.def]).slice(-3); x.def = clone(def); x.pic = jpg; x.at = Date.now() } else L.props.push({ id: 'L' + Date.now().toString(36), name: u.name, def: clone(def), tags: def.tags || '', pic: jpg, from: P.id, video: P.name || '', at: Date.now(), test: 'passed', better: r[1].props.indexOf(u.name) >= 0 || undefined }); d.fromLib = d.fromLib || {}; d.fromLib['props:' + u.name] = x ? x.id : L.props[L.props.length - 1].id; return saveLib() }) }).then(function () { return true });
  };
  I.TH = ['STYLE: Living Ink. A hand-made ink and watercolour illustration on warm, slightly rough paper. Clean confident pen outlines in dark brown ink (#3B2614) that swell and thin, soft flat colour washes inside them, a few pencil hatching strokes in the shadows.', 'PEOPLE: believable, well-proportioned people with natural faces and clear feelings, drawn with pen lines and flat washes. Not anime, not 3D render, not photo, not a caricature.', 'LIGHT: low golden evening sun from one side, long soft shadows with a blue-violet tint, warm rim light, gentle haze in the distance.', 'COLOURS: warm paper cream, honey gold, brick red, deep green, navy, muted violet shadows. One strong accent colour on the key object.', 'TOUCH: one part of the picture may still be uncoloured brown ink drawing, with colour bleeding into it like wet paint.'].join('\n');
})();
