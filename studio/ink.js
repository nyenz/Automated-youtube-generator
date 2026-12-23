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
  I.groupState = function (P, g) { var d = I.data(P), done = g.parts.filter(function (p) { return d.scenes[p.id] && d.scenes[p.id].length }).length, f = d.forms[g.id]; return { done: done, all: g.parts.length, fixes: f && f.problems ? f.problems.filter(function (q) { return q.level === 'FIX' }).length : 0, looks: f && f.problems ? f.problems.filter(function (q) { return q.level === 'LOOK' }).length : 0, form: f || null } };
  I.ready = function (P) { var d = I.data(P), parts = window.AUDIO.plan(P).parts; return parts.length > 0 && parts.every(function (p) { return d.scenes[p.id] && d.scenes[p.id].length }) };

  /* ---------- ready recipes: whole scenes that pass every check. The model copies the shape and changes the story ---------- */
  I.RECIPES = {
    'coming home and looking for someone': { place: 'room', len: 11, mood: 'warm', why: 'She comes in, looks for him and is glad to find him', cast: [{ who: 'ada', at: [1.5, 0.1], enter: 0.2, do: [{ at: 3.4, find: 'tom' }] }, { who: 'tom', at: [-1.6, -1.5], start: 'sit', seat: 'sofa', feel: 'think', much: 0.4, do: [{ at: 7.4, feel: 'happy' }, { at: 9, say: 1.6 }] }], shots: 'auto' },
    'sitting down at the table': { place: 'kitchen', len: 11, mood: 'cold', why: 'He pulls out a chair and sits down alone', cast: [{ who: 'tom', at: [2.0, 0.2], feel: 'sad', much: 0.5, do: [{ at: 0.2, sit: 'chair', pull: true }] }], shots: [{ at: 0, size: 'wide', on: 'tom', move: 'still' }, { at: 8.6, size: 'bust', on: 'tom', move: 'push' }] },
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
  I.HOW = 'HOW THE FORM WORKS\n' +
    '- You are the director. You do NOT write code and you do NOT draw. You fill in a form; a machine with real bones, faces, clothes and light plays it.\n' +
    '- Metres and seconds. x goes right, z comes towards the viewer, y is up. "face" is a direction: "camera", "left", "right", "away", a person\'s id, or degrees (0 = camera, 90 = right).\n' +
    '- Times ("at") count from the start of THAT SCENE. A time may also be a spoken word: "@gate" = the moment the voice says "gate". Use this for the moment that matters.\n' +
    '- The lengths ("len") of the scenes of one part add up to the seconds of that part.\n' +
    'THE BOXES\n' +
    '- people: {"<id>": {"as": "<person type>", "part": "who this is in the story", "look": {"age", "height" (metres), "weight" (-1.25 slim to 2.6 heavy), "muscle" (0 to 1), "skin", "hair", "hairColour", "eyes", "beard" ("beard" or "moustache"), "glasses", "outfit", "top", "bottom" (cloth colour or "#rrggbb")}}}. Leave out what does not matter.\n' +
    '- scene: {"part": 1, "place", "time": "day|morning|evening|night", "len", "ink": "full" (colour) | "grow" (a pencil drawing that slowly turns to colour: for the first scene or a big moment) | "wash" (colour floods in fast) | "none" (pencil only: a memory), "mood": the light for the feeling, "why": "one line: what happens and what the viewer must feel", "cast": [...], "things": [{"prop", "at": [x, z], "turn"}], "shots": [...] or "auto" (the machine chooses good shots: use it when you are unsure)}\n' +
    '- cast: {"who": id, "at": [x, z] or "same" (where this person was at the end of the last scene in this place), "enter": 0 (comes in through the door at that second, then walks to "at"; places with a door only), "energy": "small|normal|big" (normal is already quiet, big only for one great moment), "face", "look" (whom the eyes follow: id, "camera", "down", "up", "ahead"), "feel", "much" (0 to 1), "holds": a thing, "start": "sit" + "seat": "sofa", "do": [...]}\n' +
    '- do: {"at", then any of: "move" (whole body), "to": [x, z], a person or a thing (walk there, round everything), "find": id (stops, looks both ways, sees the person, goes there), "leave": true (out through the door), "face", "look", "feel" + "much", "say": seconds of talking, "gesture" + "hand": "L|R", "point": id or [x, y, z], "hides": a feeling that flashes for a third of a second and is swallowed, "sit": true, "chair", "sofa", "bench" (walks there and sits, the body fits the seat; add "pull": true to pull the chair out) or false (stands up), "cut": true (a long walk is finished in the next cut), "holds"}\n' +
    '- shots: {"at", "size", "on": id or [ids], "angle", "move", "height": "low|high", "focus": id, "blur": "none|soft|strong", "join": "glide" (no cut)}\n' +
    '- props (only for a NEW thing): {"<name>": {"tags": "words to find it again", "parts": [5 to 30 of: {"box": [x,y,z middle], "size": [w,h,d]}, {"rod": [[x,y,z],[x,y,z]], "r"}, {"ball": [x,y,z], "r": number or [x,y,z]}, {"disk": [x,y,z], "axis": "x|y|z", "r", "h"}, {"tube": [[x,y,z],...], "r"}], each with "mat" or "colour": "#rrggbb" + "finish"}}. y = 0 is the floor, z looks at the viewer.\n' +
    '- places (only for a NEW place): {"<name>": {"like": a place, "keep": false to clear its furniture, "things": [{"prop", "at", "turn", "big"}]}}\n';
  I.STEPS = 'WORK IN THIS ORDER (silently)\n1 STORY: what must the viewer feel at the end of each part?\n2 CAST: who is needed? Few people, easy to tell apart (age, body, hair, one clear clothes colour each).\n3 SEARCH FIRST: look in MY LIBRARY and THE LISTS for every person, thing and place. Reuse what fits. Build new only when nothing fits.\n4 PLACES: few places, used well. Put things and people on free spots.\n5 SHOTS: 1 shot every 3 to 5 seconds. Start a new place wide or full, then go closer. Two shots in a row differ by two sizes or by the angle.\n6 MOVEMENT AND FEELINGS: everybody does something small. A feeling changes on a word, never at random. The listener reacts too, a moment later.\n7 LOGIC: play the scene in your head as a stranger. Where did he come from? How does he know? Whom does he look at? Is the way free? Somebody who searches must first look round. If showing it takes too long, cut: the next shot shows him already there.\n8 CHECK the list at the end, repair, then answer.\n';
  I.RULES = 'PASS OR FAIL (a machine checks every line)\n- Every "who" is in people. Every name comes from THE LISTS or is defined in this form.\n- People stand 0.8 m or more apart, inside the walking area of the place, and never inside a thing.\n- Somebody walking is filmed with "move": "follow" or size "full" or wider.\n- A strong feeling or "hides" is filmed with size "face" or "eyes".\n- We see faces, not backs of heads: people who talk to each other stand side by side along x and "face" each other; the camera sees them from the front half.\n- One thing at a time. One person speaks, the others listen. An answer comes 0.3 to 0.8 s later.\n- Nobody searches for a person who stands in front of him: 3 m or more apart, then "find".\n- The same place again: "at": "same", or "out": "dip" when time has passed.\n- Two people who talk: the camera stays on one side of the line between them. Angle "front" for both is always right.\n- One mood for a scene; change it only when the feeling of the story changes. Push = it gets important, pull = alone or the end, low = strong, high = small.\n- Sitting down with a walk needs 5 s, with "pull" 8 s, coming in through the door 3 s, "find" 3 s and the walk. No time? Start the scene later: he already sits.\n- No shot under 1.5 s, none over 8 s.\n- Walking needs time: walk 1.2 m, stroll 0.6 m, brisk 2 m, jog 2.9 m in a second.\n- One scene has 1 to 4 people. More only for a crowd.\n- The picture shows what the voice says at that moment, literally or as a clear example. Never text on screen.\n- Real, named people are never copied: use an invented person who fits the role.\n';
  function wordsOf(P, p) { var W = (P.timing && P.timing.words) || [], out = [], next = p.start; W.forEach(function (w) { if (w[1] < p.start - .02 || w[1] >= p.end) return; var t = w[1] - p.start; if (!out.length || w[1] >= next) { out.push('[' + t.toFixed(1) + ']'); next = w[1] + 2.5 } out.push(w[0]) }); return out.length ? out.join(' ') : p.text }
  I.prompt = function (P, g, lists, lib) {
    var d = I.data(P), all = I.groups(P), n = all.findIndex(function (x) { return x.id === g.id }), T = lists.tags, have = Object.keys(d.people).filter(function (k) { return !g.redo || true });
    function tagged(o) { return Object.keys(o).map(function (k) { return k + (o[k] ? ' (' + o[k] + ')' : '') }).join(', ') }
    var mine = function (k) { return lib[k].slice(0, k === 'people' ? 14 : 30).map(function (x) { return '- ' + x.name + ': ' + (k === 'people' ? line(x.def) : x.tags) }).join('\n') };
    var ex = Object.keys(I.RECIPES).map(function (k) { return k + ': ' + line(I.RECIPES[k]) }).join('\n');
    return 'PROMPT ' + g.id + ' of K' + (all.length < 10 ? '0' : '') + all.length + ' · LIVING INK · THE FILM FORM · PARTS ' + g.parts[0].id + ' TO ' + g.parts[g.parts.length - 1].id + '\n\n' +
      'You direct a narrated ' + (P.format === 'long' ? 'video, wide 16:9' : 'short, tall 9:16 (keep people in the middle, prefer waist, bust and face)') + ' in the style Living Ink: ink drawings on paper that turn into warm colour, with people who move and feel like real ones.\n\n' + I.HOW + '\n' + I.STEPS + '\n' + I.RULES + '\n' +
      'THE LISTS (use these exact words)\n- person types: ' + Object.keys(T.people).map(function (k) { var r = T.people[k]; return k + ' (' + r.age + ')' }).join(', ') + '\n- places: ' + Object.keys(T.places).map(function (k) { var w = T.walk[k]; return k + ' (' + T.places[k] + '; people at x ' + w[0] + ' to ' + w[1] + ', z ' + w[2] + ' to ' + w[3] + ')' }).join('; ') + '\n- things: ' + tagged(T.props) + '\n- move: ' + lists.moves.join(', ') + '\n- gesture: ' + lists.gestures.join(', ') + '\n- mood: ' + (lists.moods || []).join(', ') + ' (warm = home, hope = it turns good, sad, cold = distance, tense = quarrel or decision, danger, mystery = secret, memory = the past)\n- seats: ' + (lists.seats || []).join(', ') + '\n- places with a door (enter, leave): ' + (T.doors || []).join(', ') + '\n- feel: ' + lists.feelings.join(', ') + '\n- size: ' + lists.sizes.join(', ') + '\n- angle: ' + lists.angles.join(', ') + ' (seen from the person: left = we see the left side of the face)\n- camera move: ' + lists.camera.join(', ') + '\n- hair: ' + lists.hair.join(', ') + '\n- hairColour: ' + lists.hairColours.join(', ') + '\n- skin: ' + lists.skins.join(', ') + '\n- outfit: ' + lists.outfits.join(', ') + '\n- cloth colours: ' + lists.clothColours.join(', ') + '\n- mat: ' + lists.materials.join(', ') + '\n- finish: ' + lists.finishes.join(', ') + '\n\n' +
      'MY LIBRARY (made for earlier videos, tested; reuse before you build)\n' + (lib.props.length ? 'things:\n' + mine('props') + '\n' : '') + (lib.places.length ? 'places:\n' + mine('places') + '\n' : '') + (lib.people.length ? 'people (when the story needs nobody special: copy one and CHANGE clothes, hair colour or age, so nobody returns as someone else by accident):\n' + mine('people') + '\n' : '') + (!lib.props.length && !lib.places.length && !lib.people.length ? 'empty so far\n' : '') + '\n' +
      (have.length ? 'ALREADY IN THIS VIDEO (keep these ids and looks exactly; do not send them again)\npeople: ' + line(d.people) + '\n' + (Object.keys(d.props).length ? 'things: ' + Object.keys(d.props).join(', ') + '\n' : '') + (Object.keys(d.places).length ? 'places: ' + Object.keys(d.places).join(', ') + '\n' : '') + '\n' : '') +
      'READY RECIPES (whole scenes that pass every check: copy the shape, change the story)\n' + ex + '\n\n' +
      'THE WHOLE SCRIPT (so you know the story; you only make parts ' + g.parts[0].id + ' to ' + g.parts[g.parts.length - 1].id + ')\n' + (P.script || window.AUDIO.plan(P).parts.map(function (p) { return p.text }).join('\n')).trim() + '\n\n' +
      'YOUR PARTS ([2.5] = seconds from the start of the part)\n' + g.parts.map(function (p) { return 'PART ' + p.id + ' · ' + (p.end - p.start).toFixed(1) + ' seconds: ' + wordsOf(P, p) }).join('\n') + '\n\n' +
      'YOUR ANSWER\n1. ONE ```json code block and nothing else. No words before or after.\n2. Exactly this shape: {"REPLY": "' + g.id + '", "people": {...new people...}, "props": {...only new things...}, "places": {...only new places...}, "scenes": [ {"part": ' + g.parts[0].id + ', ...}, ... ]}\n3. Every part from ' + g.parts[0].id + ' to ' + g.parts[g.parts.length - 1].id + ' has 1 to 4 scenes, in order' + (n === 0 ? '; the very first scene has "ink": "grow"' : '') + '.\n4. Valid JSON: double quotes, no comments, no trailing commas, no "...".\n5. Never ask a question. If unsure, take the simplest choice that passes the rules.';
  };
  I.fixPrompt = function (P, g, form, problems, note, ids) {
    var d = I.data(P), sc = []; (ids || g.parts.map(function (p) { return p.id })).forEach(function (id) { (d.scenes[id] || []).forEach(function (s) { sc.push(Object.assign({ part: id }, s)) }) }); var parts = window.AUDIO.plan(P).parts.filter(function (p) { return !ids || ids.indexOf(p.id) >= 0 }).filter(function (p) { return g.parts.some(function (q) { return q.id === p.id }) });
    var F = problems.filter(function (q) { return q.level === 'FIX' }), K = problems.filter(function (q) { return q.level === 'LOOK' }), cur = form || { people: d.people, props: d.props, places: d.places, scenes: sc };
    return 'PROMPT ' + g.id + ' · REPAIR · LIVING INK FILM FORM\n\nBelow is a filled-in film form and what the checks found. Repair it: change as little as possible and keep everything that works.\n\n' + I.HOW + '\n' + I.RULES + '\n' + (F.length ? 'MUST BE FIXED\n' + F.map(function (q, i) { return (i + 1) + '. ' + q.where + ': ' + q.msg }).join('\n') + '\n\n' : '') + (K.length ? 'WORTH A LOOK\n' + K.slice(0, 12).map(function (q) { return '- ' + q.where + ': ' + q.msg }).join('\n') + '\n\n' : '') + (note ? 'WHAT I WANT CHANGED (most important)\n' + note + '\n\n' : '') +
      'THE VOICE\n' + parts.map(function (p) { return 'PART ' + p.id + ' · ' + (p.end - p.start).toFixed(1) + ' seconds: ' + wordsOf(P, p) }).join('\n') + '\n\nTHE FORM NOW\n```json\n' + JSON.stringify(cur) + '\n```\n\nYOUR ANSWER\nONE ```json code block and nothing else: {"REPLY": "' + g.id + '", "people": {...}, "props": {...}, "places": {...}, "scenes": [all scenes of ' + (parts.length === 1 ? 'part ' + parts[0].id : 'parts ' + parts.map(function (p) { return p.id }).join(', ')) + ', complete]}. Valid JSON, no comments, no "...". Never ask a question.';
  };

  /* ---------- reading a reply: small models make small mistakes. Repair what is certain, report the rest ---------- */
  I.parse = function (text) {
    text = String(text || '').trim(); if (!text) return { error: 'Nothing was pasted.' };
    var c = [], m, re = /```[\w-]*\s*\n?([\s\S]*?)```/g; while ((m = re.exec(text))) c.push(m[1]); var a = text.indexOf('{'), b = text.lastIndexOf('}'); if (a >= 0 && b > a) c.push(text.slice(a, b + 1));
    function tidy(s) { return s.replace(/^\uFEFF/, '').replace(/[\u201C\u201D]/g, '"').replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/,(\s*[}\]])/g, '$1') }
    var why = '';
    for (var i = 0; i < c.length; i++) for (var k = 0; k < 2; k++) { try { var o = JSON.parse(k ? tidy(c[i]) : c[i]); if (Array.isArray(o)) o = { scenes: o }; if (o && Array.isArray(o.scenes)) return { form: o, id: /K\d+/.test(o.REPLY || '') ? /K\d+/.exec(o.REPLY)[0] : null }; if (o && o.film && Array.isArray(o.film.scenes)) return { form: o.film, id: null } } catch (e) { why = e.message } }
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
    /* names that live in my own library are copied into the video, so a later change in the library can never change an old video */
    var used = JSON.stringify(by); ['props', 'places'].forEach(function (t) { lib[t].forEach(function (x) { if (next[t][x.name] || lists[t].indexOf(x.name) >= 0) return; if (used.indexOf('"' + x.name + '"') >= 0) { next[t][x.name] = clone(x.def); next.fromLib[t + ':' + x.name] = x.id; keepN[t][x.name] = 1 } }) });
    return { next: next, problems: prob, reused: Object.keys(keepN.props).concat(Object.keys(keepN.places)) };
  };
  I.TH = ['STYLE: Living Ink. A hand-made ink and watercolour illustration on warm, slightly rough paper. Clean confident pen outlines in dark brown ink (#3B2614) that swell and thin, soft flat colour washes inside them, a few pencil hatching strokes in the shadows.', 'PEOPLE: believable, well-proportioned people with natural faces and clear feelings, drawn with pen lines and flat washes. Not anime, not 3D render, not photo, not a caricature.', 'LIGHT: low golden evening sun from one side, long soft shadows with a blue-violet tint, warm rim light, gentle haze in the distance.', 'COLOURS: warm paper cream, honey gold, brick red, deep green, navy, muted violet shadows. One strong accent colour on the key object.', 'TOUCH: one part of the picture may still be uncoloured brown ink drawing, with colour bleeding into it like wet paint.'].join('\n');
})();
