/* SOUNDUI — the Sound effects page: one road with five steps.
   1 Plan: which sounds happen and when (the same plan for every method).  2 Choose methods: code, real recordings, AI, own files; one or several.
   3 Make: every method has its own page.  4 Compare and pick: hear the methods side by side, keep the best for each sound, or mix two.  5 Loudness: every effect at one normal level.
   It borrows the app's own building blocks (A). Rules: docs/SOUND-GUIDE.md part H. */
window.SOUNDUI = function (A) {
  'use strict';
  var h = A.h, icon = A.icon, toast = A.toast, plural = A.plural, fmtT = A.fmtT, SD = window.SOUND, T = window.TAKES, AI = window.SOUNDAI, FG = window.FORGE, U = {};
  function P() { return A.P() } function Sx() { return SD.cfg(P()) } function Dz() { return A.dcfg(Sx()) }
  function save(r) { return A.save(true).then(function () { if (r !== false) A.render() }) }
  function small(t, cls) { return h('div', { class: (cls || 'muted') + ' sm' }, t) }
  function err(e) { return e && e.message || String(e) }

  /* ================= the methods ================= */
  var M = [
    { id: 'code', name: 'Code, designed by a chat', how: 'Copy and paste', group: 'Made by code', say: 'Sonnet researches each sound and writes it layer by layer. You can ask for changes.', law: 'Free for paid videos.' },
    { id: 'quick', name: 'Code, ready-made', how: 'By itself', group: 'Made by code', say: 'The ' + (FG ? FG.list().length : 0) + ' sounds inside the app. Done in seconds, simple sounds only.', law: 'Free for paid videos.' },
    { id: 'real', name: 'Real recordings', how: 'By itself or copy and paste', group: 'Recorded', say: 'Freesound with your free key, or a chat that searches many free libraries.', law: 'Only free licences for paid videos.' },
    { id: 'mine', name: 'My own files', how: 'Add files', group: 'Recorded', say: 'Your recordings, or your sound folder.', law: 'Only use what you may use.' }
  ].concat(AI.MODELS.map(function (m) { return { id: m.id, name: m.label, how: m.where === 'Online' ? 'By itself, online' : 'By itself, on this computer', group: 'AI sound makers', say: m.say, law: m.law, short: { sa3: 'For paid videos: register once, free.', sa3net: 'For paid videos: register once, free.', hunyuan: 'Has its own licence: read it first.' }[m.id], warn: !m.paid, film: m.film, ai: m } }),
    [{ id: 'ai', name: 'Another AI', how: 'Copy the words, add the file', group: 'AI sound makers', say: 'ChatGPT or any other sound maker you like.', law: 'Check its rules for paid videos.' }]);
  function meth(id) { return M.filter(function (m) { return m.id === id })[0] }
  function lab(id) { return T.WAYS[id] ? T.WAYS[id].label : id }
  function auto(id) { return id === 'quick' || !!AI.get(id) || (id === 'real' && !!SD.fsKey()) }
  function chosen(D) {
    if (!D.methods) { /* a video from before the five steps: the methods it already uses */ var o = {}; A.planned(D).forEach(function (m) { if (!T.ways(m.design).length) return; var c = T.choice(D, m.design, m.key); [c.a, c.b].forEach(function (w) { if (w) o[w] = 1 }) }); D.methods = Object.keys(o) }
    D.methods = (D.methods || []).filter(meth); return D.methods }

  /* the sounds of this video, each once, in the order they are heard */
  function sounds() {
    var o = {}, L = []; A.active().slice().sort(function (a, b) { return a.time - b.time }).forEach(function (m) { var s = o[m.design]; if (!s) { s = o[m.design] = { id: m.design, ms: [], tier: 3, app: /^app-/.test(m.design) }; L.push(s) } s.ms.push(m); s.tier = Math.min(s.tier, m.tier || 1) });
    L.forEach(function (s) { s.d = A.designOf(s.id); s.name = s.d.name }); return L;
  }
  function has(id, way) { return way === 'code' ? T.hasCode(id) : T.files(id, way).length > 0 }
  function kind(s) { return s.app ? (/step/.test(s.id) ? 'step' : 'one') : s.d.type === 'loop' ? 'loop' : 'whole' }
  function words(s) { var D = Dz(); return D.words && D.words[s.id] || AI.words(s.d) }
  function findWords(s) { var D = Dz(); return D.find && D.find[s.id] || T.search(s.d) }

  /* ================= hearing: always the real room, always the same loudness ================= */
  var HEAR = 0;
  function clip(s, m) { m = JSON.parse(JSON.stringify(m || s.ms.slice().sort(function (a, b) { return ((b.hits || []).length > 3 ? 1 : 0) - ((a.hits || []).length > 3 ? 1 : 0) })[0])); if (m.hits) m.hits = m.hits.slice(0, 6); if (m.end != null) m.end = Math.min(m.end, m.time + 7); return m }
  function hear(s, ch, m) { return T.banks(s.id, ch).then(function (b) { return SFXD.render(s.d, clip(s, m), { seed: 1, bank: b }) }).then(SD.hear) }
  function stopHear() { HEAR++; SD.stopOne(); document.querySelectorAll('.sx-play.on').forEach(function (b) { b.classList.remove('on', 'busy'); b.replaceChildren(icon('play')) }) }
  function playBtn(s, ch, title, m) {
    var b = h('button', { class: 'sx-play', title: title || 'Hear it', 'aria-label': title || 'Hear ' + s.name, onclick: function (e) { e.stopPropagation(); if (b.classList.contains('on')) { stopHear(); return } go() } }, icon('play'));
    function go() { A.stopMix(); stopHear(); var my = HEAR; b.classList.add('on', 'busy'); return hear(s, ch, m).then(function (full) { if (my === HEAR) { b.classList.remove('on', 'busy'); b.replaceChildren(icon('play')) } return full && my === HEAR }, function (e) { b.classList.remove('on', 'busy'); toast('It could not be played: ' + err(e), 'bad', 7000); return false }) }
    b.go = go; setTimeout(function () { }, 0); return b;
  }
  function blobBtn(get, title) { var b = h('button', { class: 'sx-play', title: title || 'Hear it', 'aria-label': title || 'Hear it', onclick: function () { if (b.classList.contains('on')) { stopHear(); return } A.stopMix(); stopHear(); var my = HEAR; b.classList.add('on', 'busy'); Promise.resolve().then(get).then(SD.hearBlob).catch(function (e) { toast('It could not be played: ' + err(e), 'bad', 7000) }).then(function () { if (my === HEAR) { b.classList.remove('on', 'busy'); b.replaceChildren(icon('play')) } }) } }, icon('play')); return b }

  /* ================= big numbered buttons: copy, then paste ================= */
  function big(list) { return h('div', { class: 'sx-big' }, list.filter(Boolean).map(function (x, i) { return h('button', { class: 'sx-tile' + (x.now ? ' now' : '') + (x.done ? ' done' : ''), disabled: x.off ? true : null, onclick: x.do }, h('span', { class: 'sx-n' }, x.done ? icon('check') : String(i + 1)), h('span', { class: 'sx-tt' }, h('b', null, x.t), h('span', null, x.s)), icon(x.icon)) })) }
  function clock(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) }
  /* the clipboard, or a box to paste in when the browser does not allow it */
  function paste(title, use) {
    function box() { var ta = h('textarea', { class: 'area', style: { minHeight: '220px' }, placeholder: 'Paste the whole reply here.' }); A.modal({ title: title, body: ta, actions: [{ label: 'Use this reply', primary: true, do: function () { if (use(ta.value) === false) { ta.classList.add('field-bad'); return false } } }] }) }
    if (!navigator.clipboard || !navigator.clipboard.readText) return box();
    navigator.clipboard.readText().then(function (t) { if (!t || !t.trim()) return toast('The clipboard is empty. Copy the whole reply in the chat first.', 'warn'); if (COPIED && t.indexOf(COPIED) >= 0) return toast('The clipboard still holds the prompt. In the chat, copy the reply first.', 'warn', 8000); use(t) }, box);
  }
  var COPIED = null;
  function copy(t, what, hint) { COPIED = t.slice(0, 200); return A.copyText(t, what, hint) }

  /* ================= the steps ================= */
  var STEPS = [{ id: 'plan', t: 'Plan' }, { id: 'how', t: 'Choose methods' }, { id: 'make', t: 'Make' }, { id: 'pick', t: 'Compare and pick' }, { id: 'level', t: 'Loudness' }];
  function state() {
    var D = Dz(), L = sounds(), C = chosen(D), made = 0, all = 0, ready = L.filter(function (s) { return T.ways(s.id).length }).length; C.forEach(function (w) { L.forEach(function (s) { all++; if (has(s.id, w)) made++ }) });
    return { L: L, C: C, made: made, all: all, ready: ready, plan: L.length > 0, how: C.length > 0, make: all > 0 && made === all, pick: L.length > 0 && ready === L.length && !!D.picked, level: !!D.leveled };
  }
  function cur(D, st) { return STEPS.some(function (x) { return x.id === D.step }) ? D.step : A.planned(D).length && st.ready ? 'pick' : 'plan' }
  U.go = function (id) { stopHear(); var D = Dz(), now = cur(D, state()); if (now === 'pick' && id !== 'pick' && sounds().length) D.picked = true; if (id === 'level') D.leveled = true; D.step = id; save() };
  U.count = function () { return A.loaded() ? sounds().length : 0 };
  U.card = function () {
    if (!A.loaded()) return h('div', { class: 'sx fill' }, h('div', { class: 'card empty sx-empty sx-body' }, 'Reading your sounds\u2026'));      // first the library: what is made decides where this page opens
    var D = Dz(), st = state(), now = D.step = cur(D, st), i = STEPS.findIndex(function (x) { return x.id === now });
    var sub = { plan: st.plan ? plural(st.L.length, 'sound') : 'start here', how: st.how ? st.C.length + ' chosen' : 'none yet', make: st.all ? st.made + ' of ' + st.all + ' made' : '', pick: st.L.length ? st.ready + ' of ' + st.L.length + ' ready' : '', level: 'one normal level' };
    var bar = h('div', { class: 'sx-steps noscroll', role: 'tablist' }, STEPS.map(function (x, k) { var on = x.id === now, off = k > 0 && !st.plan && !on; return h('button', { class: 'sx-step' + (on ? ' on' : '') + (st[x.id] ? ' ok' : ''), role: 'tab', 'aria-selected': String(on), disabled: off ? true : null, title: off ? 'Make the plan first' : '', onclick: function () { if (!on) U.go(x.id) } }, h('span', { class: 'sx-n' }, st[x.id] && !on ? icon('check') : String(k + 1)), h('span', { class: 'sx-tt' }, h('b', null, x.t), h('span', null, sub[x.id]))) }));
    setTimeout(function () { var o = bar.querySelector('.on'); if (o && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = o.offsetLeft - bar.offsetLeft - 40 }, 0);
    var body = { plan: planStep, how: howStep, make: makeStep, pick: pickStep, level: levelStep }[now](D, st); body.classList.add('sx-body');
    return h('div', { class: 'sx fill' }, bar, A.busy() ? h('div', { class: 'dz-busy t-warn' }, A.busy()) : null, body);
  };
  U.next = function () {
    if (!A.loaded()) return {};
    var D = Dz(), st = state(), i = STEPS.findIndex(function (x) { return x.id === cur(D, st) }), n = STEPS[i + 1], good = [st.plan, st.how, st.ready > 0, true, true][i], soft = i === 2 && !st.make;
    return { back: i ? { label: STEPS[i - 1].t, act: function () { U.go(STEPS[i - 1].id) } } : null, next: n ? { label: 'Next: ' + n.t, off: !good, soft: soft, act: function () { U.go(n.id) } } : null };
  };
  function keep(el, k) { el.setAttribute('data-keep', 'sx-' + k); el.classList.add('scrollbox'); el.addEventListener('scroll', function () { A.scrolls['sx-' + k] = el.scrollTop }); return el }

  /* ---------- 1 plan ---------- */
  var AMOUNT = { min: ['Very low', 'Only the main sounds.'], low: ['Low', 'All steps, doors and hits.'], mid: ['Medium', 'Also the background.'], high: ['High', 'Also small details.'] }, ORD = ['min', 'low', 'mid', 'high'];
  function planStep(D, st) {
    var cnt = A.dCount(D), ms = A.active().slice().sort(function (a, b) { return a.time - b.time }), pl = A.planned(D), cp = D.planCopied, open = cp && cp > (D.at || 0), less = pl.length && D.planFor && ORD.indexOf(D.count) > ORD.indexOf(D.planFor), old = Sx().cues.filter(function (c) { return c.from !== 'design' });
    var left = keep(h('div', { class: 'card sx-col' }, h('span', { class: 'label' }, 'How many sounds'),
      h('div', { class: 'sx-amt' }, ORD.map(function (k) { return h('button', { class: 'sx-opt' + (D.count === k ? ' on' : ''), 'aria-pressed': String(D.count === k), onclick: function () { if (D.count === k) return; D.count = k; A.build(false, true).then(function () { save() }) } }, h('b', null, AMOUNT[k][0]), h('span', null, AMOUNT[k][1]), pl.length ? h('span', { class: 'mono' }, A.active(k).length + ' times') : null) })),
      small((D.count === 'min' ? 'At most ' + cnt.max + ' sounds in the whole video.' : D.count === 'low' ? 'Every sound of what happens.' : 'Every sound of what happens, and up to ' + cnt.max + ' extra ones.') + (less ? '' : pl.length ? ' You can change this at any time; nothing is lost.' : '')),
      less ? small('This plan was made for ' + AMOUNT[D.planFor][0] + '. Copy the prompt again to get more sounds.', 't-warn') : null,
      big([{ t: 'Copy the prompt', s: open ? 'Copied at ' + clock(cp) + '. Paste it in Sonnet' : 'Then paste it in a new Sonnet chat', icon: 'copy', now: !open && (!pl.length || less), done: open || (pl.length && !less), do: function () { A.planPrompt(function (t) { return copy(t, 'The plan prompt is copied', 'Paste it in a new Sonnet chat.').then(function () { D.planCopied = Date.now(); save() }) }) } },
        { t: 'Paste the reply', s: pl.length && !open ? plural(pl.length, 'moment') + ' planned' : 'Copy the whole reply first', icon: 'paste', now: open, done: pl.length > 0 && !open, do: function () { paste('Paste the sound plan', usePlan) } }]),
      h('div', { class: 'row sx-alt' }, h('span', { class: 'muted sm' }, 'No chat?'), h('button', { class: 'btn small', title: 'The joins and the big hits of the built scenes become sounds', onclick: fromScenes }, icon('spark'), 'Plan from the scenes'), h('button', { class: 'btn small', onclick: function () { editMoment(null) } }, icon('plus'), 'Add a sound by hand')),
      A.foleyBox(D)), 'plan-l');
    var right = h('div', { class: 'card sx-col sx-listcard' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, 'The plan'), ms.length ? h('span', { class: 'muted sm' }, plural(st.L.length, 'sound') + ' at ' + plural(ms.length, 'moment')) : null, pl.length ? h('button', { class: 'btn small', onclick: startOver }, icon('redo'), 'Start over') : null));
    var miss = SD.missing(P()); if (pl.length && miss.length) right.appendChild(small('Named in the story but without a sound: ' + miss.slice(0, 5).map(function (x) { return x.word + ' ' + fmtT(x.t) }).join(', ') + (miss.length > 5 ? ' and ' + (miss.length - 5) + ' more' : '') + '.', 't-warn'));
    var list = keep(h('div', { class: 'sx-list' }), 'plan-r'); right.appendChild(list);
    if (!ms.length) list.appendChild(h('div', { class: 'empty sx-empty' }, h('b', null, 'No plan yet'), h('span', null, 'The plan says which sounds happen and when. Every method uses this same plan, so you only make it once.')));
    ms.forEach(function (m) { list.appendChild(h('div', { class: 'sx-row' }, h('button', { class: 'sx-time mono', title: 'Hear the video from here', onclick: function () { A.playFrom(Math.max(0, m.time - 2)) } }, fmtT(m.time)), h('div', { class: 'grow sx-nm' }, h('b', null, m.label), (function (nm) { return nm !== m.label || m.by === 'app' ? h('span', null, (nm !== m.label ? nm : '') + (m.by === 'app' ? (nm !== m.label ? ' \u00b7 ' : '') + 'from the film' : '')) : null })(A.designOf(m.design).name)), m.star ? h('span', { class: 't-warn sm' }, 'main') : null, h('span', { class: 'tier-tag t' + (m.tier || 1) }, ['', 'happens', 'background', 'detail'][m.tier || 1]), h('button', { class: 'btn small', onclick: function () { editMoment(m) } }, 'Edit'))) });
    if (old.length) list.appendChild(A.oldCues(old));
    return h('div', { class: 'sx-two' }, left, right);
  }
  function usePlan(t) {
    var r = SFXD.parseReply(t, A.dur()); if (r.kind === 'designs') { A.applyDesigns(r.results); return } if (r.kind !== 'plan') { toast('This is not a sound plan. ' + (r.error || ''), 'warn', 8000); return false }
    if (!r.moments.length) { toast('The plan has no moments with a time.', 'warn'); return false } var D = Dz(); D.planFor = D.count; D.step = 'plan'; A.applyPlan(r);
  }
  function startOver() {
    A.modal({ title: 'Start over with the plan?', body: h('p', null, 'This removes the ' + plural(A.planned(Dz()).length, 'planned moment') + ' from this video. The sounds you made stay in the Library, and you can Undo straight after.'), actions: [{ label: 'Remove the plan', primary: true, do: function () {
      var D = Dz(), was = JSON.stringify([D.moments, D.needs, D.review, D.at, D.planCopied]); D.moments = D.moments.filter(function (m) { return m.by === 'app' }); D.needs = []; D.review = {}; D.at = 0; D.planCopied = 0;
      A.build(false, true).then(function () { save(); toast('The plan was removed.', 'info', 9000, { label: 'Undo', do: function () { var o = JSON.parse(was), E = Dz(); E.moments = o[0]; E.needs = o[1]; E.review = o[2]; E.at = o[3]; E.planCopied = o[4]; A.build(false, true).then(function () { save() }) } }) });
    } }] });
  }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 44) }
  function addMoments(list) { var D = Dz(), n = 0; list.forEach(function (x) { var m = SFXD.normMoment({ time: x.t, end: x.end, label: x.label, design: x.id, tier: x.tier || 1, space: 'open', path: [[0, 3, 0]] }, A.dur()); if (!m || D.moments.some(function (y) { return y.key === m.key })) return; m.by = x.by; D.moments.push(m); if (!D.needs.some(function (y) { return y.id === m.design })) D.needs.push({ id: m.design, object: x.name, needs: x.like || x.name, like: x.like || '', search: x.search || '' }); n++ }); if (n) { D.at = Date.now(); D.planFor = D.planFor || 'high' } return n }
  function fromScenes() {
    A.built().then(function (b) { var n = addMoments(SD.autoCues(P(), b).map(function (c) { var w = c.query.split(' ').slice(0, 2).join(' '); return { t: c.t, label: c.label, id: 'scene-' + slug(w), name: w.charAt(0).toUpperCase() + w.slice(1), search: c.query, by: 'video' } })); A.build(false, true).then(function () { save() }); toast(n ? plural(n, 'moment') + ' found in the built scenes: joins and big hits. For steps, doors and places, use the plan prompt.' : b.length ? 'Nothing new was found in the built scenes.' : 'No scenes are built yet.', n ? 'ok' : 'info', 8000) });
  }
  /* one form for a new sound and for changing one */
  function editMoment(m) {
    var neu = !m, o = m || { time: Math.round((A.now() || 0) * 10) / 10, label: '', tier: 1, end: null }, tier = o.tier || 1, star = !!o.star, goes = o.end != null, close;
    var name = h('input', { class: 'input', value: o.label, placeholder: 'For example: glass breaks', 'aria-label': 'What happens' }), t = h('input', { class: 'input mono', value: (+o.time).toFixed(2), inputmode: 'decimal', 'aria-label': 'Time in seconds' }), e = h('input', { class: 'input mono', value: goes ? (+o.end).toFixed(2) : '', placeholder: 'empty = one short sound', inputmode: 'decimal', 'aria-label': 'End in seconds' }), like = neu ? h('input', { class: 'input', placeholder: 'For example: a thin wine glass on a stone floor', 'aria-label': 'What it is' }) : null, tb = h('div'), D = Dz();
    function paint() { tb.replaceChildren(A.seg([{ id: 1, label: 'It happens' }, { id: 2, label: 'Background' }, { id: 3, label: 'Small detail' }], tier, function (v) { tier = v; paint() }), h('button', { class: 'chip' + (star ? ' on' : ''), style: { marginLeft: '8px' }, 'aria-pressed': String(star), title: 'The one sound the scene is about: a little stronger', onclick: function () { star = !star; paint() } }, 'Main sound')) } paint();
    function f(l, el) { return h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, l), el) }
    close = A.modal({ title: neu ? 'Add a sound' : 'Edit: ' + o.label, body: h('div', null, f('What happens', name), neu ? f('What it is exactly', like) : null, h('div', { class: 'sx-pair' }, f('Starts at (seconds)', t), f('Ends at (seconds)', e)), f('Kind', tb)), actions: [neu ? null : { label: 'Remove', danger: true, do: function () { var was = JSON.stringify(D.moments), g = JSON.stringify(D.foley || null); A.dropMoment(m); A.build(false, true).then(function () { save(); toast('"' + o.label + '" was removed.', 'info', 8000, { label: 'Undo', do: function () { var E = Dz(); E.moments = JSON.parse(was); if (JSON.parse(g)) E.foley = JSON.parse(g); A.build(false, true).then(function () { save() }) } }) }) } }, { label: neu ? 'Add it' : 'Save', primary: true, do: function () {
      var a = parseFloat(t.value), b = e.value.trim() ? parseFloat(e.value) : null; if (!(a >= 0 && a <= A.dur())) { t.classList.add('field-bad'); toast('The time must be between 0 and ' + A.dur().toFixed(1) + ' s.', 'warn'); return false } if (b != null && !(b > a)) { e.classList.add('field-bad'); toast('The end must be later than the start.', 'warn'); return false } if (!name.value.trim()) { name.classList.add('field-bad'); toast('Say what happens.', 'warn'); return false }
      if (neu) { var nm = name.value.trim(), lk = like.value.trim(); addMoments([{ t: a, end: b, label: nm, id: slug(nm) || 'sound', name: nm.charAt(0).toUpperCase() + nm.slice(1), like: lk || nm, search: nm, tier: tier, by: 'me' }]); var x = D.moments[D.moments.length - 1]; if (star) x.star = true } else { m.time = a; m.end = b; m.label = name.value.trim(); m.tier = tier; m.star = star || undefined }
      A.build(false, true).then(function () { save() });
    } }].filter(Boolean) });
  }

  /* ---------- 2 choose methods ---------- */
  function howStep(D, st) {
    var C = st.C, box = keep(h('div', { class: 'card' }, h('div', { class: 'row' }, h('div', { class: 'grow' }, h('h2', null, 'How should the sounds be made?'), h('p', { class: 'sub' }, 'Tick one, or tick several to compare them later. All of them use your plan of ' + plural(st.L.length, 'sound') + '.')))), 'how'), cols = h('div', { class: 'sx-cols' });
    ['Made by code', 'Recorded', 'AI sound makers'].forEach(function (g) { cols.appendChild(h('div', { class: 'sx-grp' }, h('span', { class: 'label' }, g), h('div', { class: 'sx-cards' }, M.filter(function (m) { return m.group === g }).map(function (m) {
      var on = C.indexOf(m.id) >= 0, n = st.L.filter(function (s) { return has(s.id, m.id) }).length, off = m.film && !A.inkOn();
      return h('button', { class: 'sx-card' + (on ? ' on' : ''), 'aria-pressed': String(on), disabled: off && !on ? true : null, onclick: function () { if (on) D.methods = C.filter(function (x) { return x !== m.id }); else D.methods = M.map(function (x) { return x.id }).filter(function (x) { return x === m.id || C.indexOf(x) >= 0 }); D.makeTab = null; A.build(false, true).then(function () { save() }) } },
        h('span', { class: 'sx-ch' }, h('span', { class: 'sx-tick' }, icon('check')), h('b', null, m.name)), h('span', { class: 'sx-how' }, m.how + (n ? ' \u00b7 ' + n + ' of ' + st.L.length + ' made' : '')), h('span', null, off ? 'It watches the film, so it works with Living Ink videos only.' : m.say), h('span', { class: m.warn ? 't-warn' : 'muted' }, m.short || m.law)) })))) });
    box.appendChild(cols); return box;
  }

  /* ---------- 3 make: one page for each method ---------- */
  var OPEN = null, FAIL = {}, FOUND = {}, JOB = null, SLOW = false, GSEL = null;
  function makeStep(D, st) {
    if (!st.C.length) return h('div', { class: 'card empty sx-empty' }, h('b', null, 'No method chosen yet'), h('button', { class: 'btn primary', onclick: function () { U.go('how') } }, 'Choose methods'));
    var w = st.C.indexOf(D.makeTab) >= 0 ? D.makeTab : st.C.filter(function (x) { return st.L.some(function (s) { return !has(s.id, x) }) })[0] || st.C[0], L = st.L; D.makeTab = w;      // stay on this method when it is finished: first listen
    var todo = []; st.C.filter(auto).forEach(function (x) { L.forEach(function (s) { if (!has(s.id, x)) todo.push({ way: x, id: s.id }) }) });    var head = h('div', { class: 'row sx-mh' }, st.C.map(function (x) { var n = L.filter(function (s) { return has(s.id, x) }).length; return h('button', { class: 'chip sx-mt' + (x === w ? ' on' : ''), 'aria-pressed': String(x === w), title: meth(x).name, onclick: function () { stopHear(); D.makeTab = x; OPEN = null; save() } }, lab(x), h('span', { class: n === L.length ? 't-ok' : 'muted' }, n === L.length ? icon('check') : n + '/' + L.length)) }), h('div', { class: 'grow' }), todo.length && !auto(w) && !JOB ? h('button', { class: 'btn small', title: waysOf(todo).map(lab).join(', ') + ', one after the other', onclick: function () { run(todo) } }, icon('spark'), 'Make the ' + todo.length + ' automatic sounds') : null);
    return h('div', { class: 'sx-make' }, head, JOB && (w === 'code' || !meth(w)) ? jobBar() : null, w === 'code' ? codePane(D, L) : filePane(D, L, w));
  }

  function waysOf(L) { return L.map(function (x) { return x.way }).filter(function (x, i, a) { return a.indexOf(x) === i }) }
  /* one press, then no waiting for the person: this method first, then every other automatic method that is ticked. The slow one on this computer goes last */
  function queue(L, st, w) { var W = st.filter(auto).filter(function (x) { return x !== w }).sort(function (a, b) { return (a === 'sa3' ? 1 : 0) - (b === 'sa3' ? 1 : 0) }), o = []; (auto(w) ? [w] : []).concat(W).forEach(function (x) { L.forEach(function (s) { if (!has(s.id, x) && !waits(x + s.id) && (x === w || x !== 'quick' || !FAIL[x + s.id])) o.push({ way: x, id: s.id }) }) }); return o }
  function waits(k) { return !!JOB && !JOB.stop && JOB.items.some(function (x, i) { return i >= JOB.i && x.way + x.id === k }) }
  function jobBar() {
    var left = waysOf(JOB.items.slice(JOB.i)).filter(function (x) { return x !== JOB.way });
    return h('div', { class: 'sx-job' }, h('button', { class: 'btn', onclick: function () { JOB.stop = true; AI.stop() } }, icon('stop'), 'Stop'), h('div', { class: 'grow' }, h('div', { class: 'sm sx-jobmsg', 'aria-live': 'polite' }, JOB.msg), h('div', { class: 'progress' }, h('i', { class: 'sx-jobbar', style: { width: Math.round(JOB.f * 100) + '%' } })), left.length ? h('div', { class: 'muted sm' }, 'Then by itself: ' + left.map(lab).join(', ')) : null), left.length ? h('button', { class: 'btn small', title: 'Leave the rest of ' + lab(JOB.way) + ' for later', onclick: function () { JOB.skip[JOB.way] = 1; AI.stop() } }, 'Skip to ' + lab(left[0])) : null);
  }
  /* --- code: groups of sounds, one prompt at a time --- */
  function review(D, id) { return D.review[id] || (D.review[id] = { state: 'new', asks: [], more: 0, note: '' }) }
  function codePane(D, L) {
    var gs = A.needGroups(D).map(function (g) { return { tag: g.tag, key: g.key, g: g, L: g.needs.map(function (n) { return L.filter(function (s) { return s.id === n.id })[0] }).filter(Boolean) } }).filter(function (g) { return g.L.length }), inG = {}; gs.forEach(function (g) { g.L.forEach(function (s) { inG[s.id] = 1 }) }); var rest = L.filter(function (s) { return !inG[s.id] }); if (rest.length) gs.push({ tag: 'Ready', key: 'ready', L: rest });
    function stt(g) { var m = g.L.filter(function (s) { return T.hasCode(s.id) }).length, f = g.L.filter(function (s) { return T.hasCode(s.id) && review(D, s.id).state === 'fix' }).length, c = D.copied && D.copied[g.key]; return { made: m, fix: f, need: g.L.length - m, copied: c && c.open ? c.at : 0, s: m < g.L.length ? (c && c.open ? 'waits for the reply' : 'to copy') : f ? plural(f, 'fix').replace('fixs', 'fixes') : 'done' } }
    var c = gs.filter(function (g) { return g.key === GSEL })[0] || gs.filter(function (g) { return stt(g).s !== 'done' })[0] || gs[0], S = stt(c), i = gs.indexOf(c), done = gs.filter(function (g) { return stt(g).s === 'done' }).length;
    var q = keep(h('div', { class: 'cm-queue' }, gs.map(function (g) { var x = stt(g); return h('button', { class: 'cm-item' + (g === c ? ' cm-cur' : ''), style: { borderLeftColor: x.s === 'done' ? 'var(--ok)' : x.copied || x.fix ? 'var(--warn)' : 'var(--line-2)' }, onclick: function () { GSEL = g.key; OPEN = null; A.render() } }, h('span', { class: 'cm-t' }, h('b', null, g.tag + ' \u00b7 ' + plural(g.L.length, 'sound')), h('span', { class: x.s === 'done' ? 't-ok' : x.copied || x.fix ? 't-warn' : 'muted' }, x.s))) })), 'code-q');
    var fixK = 'r01|' + c.key, fc = D.copied && D.copied[fixK], fo = fc && fc.open, tiles;
    if (S.need) tiles = big([{ t: 'Copy prompt ' + c.tag, s: S.copied ? 'Copied at ' + clock(S.copied) + '. Paste it in a new chat' : 'For ' + plural(S.need, 'sound') + '. Use a new Sonnet chat', icon: 'copy', now: !S.copied, done: !!S.copied, do: function () { copy(A.dPrompt(c.g), 'Prompt ' + c.tag + ' is copied', 'Paste it in a new Sonnet chat with web search on.').then(function () { D.copied = D.copied || {}; D.copied[c.key] = { at: Date.now(), open: true, n: 1 }; GSEL = c.key; save() }) } },
      { t: 'Paste the reply', s: S.copied ? 'Copy the whole reply first' : 'After step 1', icon: 'paste', now: !!S.copied, do: function () { pasteDesigns(D, c.key) } }]);
    else if (S.fix) tiles = big([{ t: 'Copy the fix prompt', s: fo ? 'Copied at ' + clock(fc.at) : 'Asks for ' + plural(S.fix, 'sound') + ' again, with your remarks', icon: 'copy', now: !fo, done: fo, do: function () { copy(A.fixPrompt(c.L.map(function (s) { return s.id })), 'The fix prompt is copied', 'Paste it in Sonnet.').then(function () { D.copied = D.copied || {}; D.copied[fixK] = { at: Date.now(), open: true }; GSEL = c.key; save() }) } },
      { t: 'Paste the fixed sounds', s: 'Copy the whole reply first', icon: 'paste', now: fo, do: function () { pasteDesigns(D, fixK) } }]);
    else tiles = h('div', { class: 'cm-line sx-okline' }, icon('check'), c.key === 'ready' ? 'These were already made: by the film or for another video.' : 'All made. Listen, and mark what sounds wrong.');
    var list = keep(h('div', { class: 'sx-list' }, c.L.map(function (s) { return codeRow(D, s) })), 'code-l');
    return h('div', { class: 'cm-wrap sx-code' }, q, h('div', { class: 'card sx-col sx-listcard' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, c.tag + ' \u00b7 ' + S.made + ' of ' + plural(c.L.length, 'sound') + ' made'), h('span', { class: 'muted sm' }, done + ' of ' + plural(gs.length, 'group') + ' done'), h('button', { class: 'btn small', 'aria-label': 'Previous group', disabled: i ? null : true, onclick: function () { GSEL = gs[i - 1].key; OPEN = null; A.render() } }, h('span', { style: { display: 'inline-flex', transform: 'rotate(180deg)' } }, icon('chev'))), h('button', { class: 'btn small', 'aria-label': 'Next group', disabled: i < gs.length - 1 ? null : true, onclick: function () { GSEL = gs[i + 1].key; OPEN = null; A.render() } }, icon('chev'))), tiles, list));
  }
  function pasteDesigns(D, key) {
    paste('Paste the sound designs', function (t) { var r = SFXD.parseReply(t, A.dur()); if (r.kind === 'plan') return usePlan(t); if (r.kind !== 'designs') { toast('This is not a sound design reply. ' + (r.error || ''), 'warn', 8000); return false }
      if (r.results.some(function (x) { return x.ok }) && D.copied && D.copied[key]) D.copied[key].open = false; GSEL = null; A.applyDesigns(r.results) });
  }
  function codeRow(D, s) {
    var ok = T.hasCode(s.id), r = review(D, s.id), open = OPEN === 'code' + s.id, lib = A.libGet(s.id), chk = ok ? A.checks(s.id) : [];
    var row = h('div', { class: 'sx-item' }, h('div', { class: 'sx-row' }, ok ? playBtn(s, { a: 'code', b: null }) : h('span', { class: 'sx-noplay' }), h('div', { class: 'grow sx-nm' }, h('b', null, s.name), h('span', null, plural(s.ms.length, 'moment') + (chk.length ? ' \u00b7 check: ' + chk[0] : ''))), h('span', { class: 'sm ' + (!ok ? 'muted' : r.state === 'fix' ? 't-warn' : 't-ok') }, !ok ? 'not made yet' : r.state === 'fix' ? 'to fix' : r.improved ? 'improved' : 'made'),
      ok && !s.app ? h('button', { class: 'btn small' + (open ? ' on' : ''), 'aria-expanded': String(open), onclick: function () { OPEN = open ? null : 'code' + s.id; A.render() } }, 'Sounds wrong?') : null, ok && lib ? h('button', { class: 'btn small', title: 'See its layers, hear it near and far', onclick: function () { stopHear(); A.designModal(lib, s.ms[0]) } }, 'Layers') : null));
    if (!open) return row;
    function mark() { r.state = r.asks.length || r.more || r.note ? 'fix' : 'new'; A.save() }
    var nt = h('input', { class: 'input', placeholder: 'Or say it in your own words', value: r.note || '', 'aria-label': 'What is wrong with ' + s.name }); nt.addEventListener('input', function () { r.note = nt.value.trim(); mark() }); nt.addEventListener('change', function () { save() });
    row.appendChild(h('div', { class: 'sx-more' }, small('Mark what is wrong. Your remarks go into one fix prompt.'), h('div', { class: 'dz-chips' }, Object.keys(SFXD.FIXES).filter(function (k) { return k !== 'variety' && k !== 'louder' }).map(function (k) { var on = r.asks.indexOf(k) >= 0; return h('button', { class: 'chip' + (on ? ' on' : ''), 'aria-pressed': String(on), title: SFXD.FIXES[k][1], onclick: function () { if (on) r.asks.splice(r.asks.indexOf(k), 1); else r.asks.push(k); mark(); A.render() } }, SFXD.FIXES[k][0]) })), nt,
      lib ? h('div', { class: 'row' }, h('span', { class: 'muted sm' }, 'Change it now, without a chat'), [['Less hiss', function (x) { x.tone.denoise = Math.min(1, (x.tone.denoise || .6) + .25) }], ['Clearer', function (x) { x.tone.clarity = Math.min(1.5, (x.tone.clarity || 1) + .12) }], ['More bass', function (x) { x.tone.bass_db = Math.min(9, (x.tone.bass_db || 0) + 2) }], ['Less bass', function (x) { x.tone.bass_db = Math.max(-6, (x.tone.bass_db || 0) - 2) }]].map(function (q) { return h('button', { class: 'btn small', onclick: function () { A.tweak(lib, q[1], q[0]) } }, q[0]) }), lib.prev && lib.prev.length ? h('button', { class: 'btn small', onclick: function () { A.undoDesign(s.id) } }, icon('undo'), 'Undo') : null) : null));
    return row;
  }

  /* --- every other method gives files --- */
  function filePane(D, L, w) {
    var m = meth(w), miss = L.filter(function (s) { return !has(s.id, w) }), on = JOB && JOB.items.some(function (x) { return x.way === w }), top = h('div', { class: 'sx-top' });
    var many = h('input', { type: 'file', multiple: true, accept: 'audio/*,.wav,.mp3,.ogg,.m4a,.flac', class: 'hidden-file', 'aria-label': 'Add several files' }); many.addEventListener('change', function () { drop(w, [].slice.call(many.files)); many.value = '' });
    var addMany = h('span', null, many, h('button', { class: 'btn', title: 'Each file goes to the sound whose name fits best', onclick: function () { many.click() } }, icon('upload'), 'Add several files'));
    function job(label) { return h('button', { class: 'btn sx-go' + (miss.length ? ' primary' : ''), disabled: miss.length && !JOB ? null : true, onclick: function () { run(queue(L, chosen(D), w)) } }, icon('spark'), miss.length ? label : 'All made') }
    var next = !JOB && miss.length ? waysOf(queue(L, chosen(D), w)).filter(function (x) { return x !== w }) : [], free = auto(w) ? miss.filter(function (s) { return !waits(w + s.id) }).length : 0;
    if (JOB) { top.appendChild(jobBar()); if (free) top.appendChild(h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: function () { run(miss.map(function (s) { return { way: w, id: s.id } })) } }, icon('plus'), 'Add the ' + plural(free, 'missing sound') + ' to the queue'))) }
    else if (w === 'quick') top.appendChild(h('div', { class: 'row' }, job('Make the ' + plural(miss.length, 'sound')), h('span', { class: 'muted sm grow' }, 'Takes a few seconds. No internet needed.')));
    else if (m.ai) {
      var info = h('span', { class: 'muted sm grow' }, m.ai.film ? 'A short piece of your film and the words are sent to this online place.' : 'Only the words are sent to this online place.' + (m.ai.key && !AI.key() ? ' A free Hugging Face key gives you more turns.' : ''));
      if (w === 'sa3') { info.textContent = ''; AI.ready().then(function (y) { info.textContent = y ? 'The model is on this computer. About 1 to 2 minutes for each sound.' : 'The first time it downloads about 500 MB and keeps it. Then it needs no internet.' }) }
      top.appendChild(h('div', { class: 'row' }, job('Make the ' + plural(miss.length, 'sound')), w === 'sa3' ? h('button', { class: 'chip' + (SLOW ? ' on' : ''), 'aria-pressed': String(SLOW), title: 'If the graphics chip hangs or sounds broken: slower, but it always works', onclick: function () { SLOW = !SLOW; A.render() } }, 'Slow but safe') : null, info, m.ai.key && !AI.key() ? h('button', { class: 'btn small', onclick: A.settings }, 'Add the key') : null)); top.appendChild(small(m.law, m.warn ? 't-warn' : 'muted'));
    } else if (w === 'real') {
      var cp = D.realCopied, wait = cp && cp > (D.realAt || 0), hand = L.filter(function (s) { return !has(s.id, 'real') && (D.real && D.real[s.id] || []).length }).length;
      top.appendChild(h('div', { class: 'sx-duo' }, h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'By itself, from Freesound'), SD.fsKey() ? job('Find ' + plural(miss.length, 'recording')) : h('button', { class: 'btn primary sx-go', onclick: A.settings }, 'Add the free Freesound key'), small(SD.fsKey() ? 'It takes the best match. Press Change on a sound to pick another.' : 'You need it once. It is typed only in Settings.')),
        h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Or with a chat, from many libraries'), big([{ t: 'Copy the search prompt', s: wait ? 'Copied at ' + clock(cp) : 'For a chat with web search', icon: 'copy', now: !wait && !SD.fsKey() && !hand, done: !!wait, do: function () { copy(SD.findPrompt(P(), L.filter(function (s) { return !s.app }).map(function (s) { return { id: s.id, name: s.name, like: s.d.sounds_like, loop: s.d.type === 'loop', uses: s.ms.map(function (x) { return fmtT(x.time) + ' ' + x.label }) } })), 'The search prompt is copied', 'Paste it in a chat with web search on.').then(function () { D.realCopied = Date.now(); save() }) } },
          { t: 'Paste the list', s: hand ? plural(hand, 'sound') + ' to download' : 'Copy the whole reply first', icon: 'paste', now: wait, done: !!D.realAt && !wait, do: function () { paste('Paste the list of recordings', useReal) } }]), hand ? h('div', { class: 'row' }, addMany, h('span', { class: 'muted sm grow' }, 'Open each link below, download it, then add the files here.')) : null)));
    } else if (w === 'mine') top.appendChild(h('div', { class: 'row' }, addMany, h('button', { class: 'btn', onclick: folder }, icon('folder'), 'Match from my sound folder'), h('span', { class: 'muted sm grow' }, 'The app matches files to sounds by their names.')));
    else top.appendChild(h('div', { class: 'row' }, addMany, h('span', { class: 'muted sm grow' }, 'On each sound: copy the words, paste them in the AI, then add its file.')));
    if (next.length) top.appendChild(small('After this it goes on by itself: ' + next.map(lab).join(', ') + '. You can listen and work on the other pages meanwhile.'));
    var list = h('div', { class: 'sx-list' }, L.map(function (s) { return fileRow(D, s, w, m) })), whole = w === 'real'; if (!whole) keep(list, 'files-' + w);      // this page has a tall top: it scrolls as a whole
    var out = h('div', { class: 'card sx-col' + (whole ? '' : ' sx-listcard') }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, m.name), h('span', { class: miss.length ? 'muted sm' : 't-ok sm' }, (L.length - miss.length) + ' of ' + plural(L.length, 'sound') + ' made')), top, list); return whole ? keep(out, 'files-real') : out;
  }
  function fileRow(D, s, w, m) {
    var F = T.files(s.id, w), ok = F.length > 0, k = w + s.id, open = OPEN === k, bad = FAIL[k], now = JOB && JOB.now === k, wait = !now && waits(k), opts = w === 'real' && D.real && D.real[s.id] || [], one = h('input', { type: 'file', multiple: true, accept: 'audio/*,.wav,.mp3,.ogg,.m4a,.flac', class: 'hidden-file', 'aria-label': 'Add a file for ' + s.name });
    one.addEventListener('change', function () { var fs = [].slice.call(one.files); if (fs.length) put(s, w, fs.map(function (f) { var o = bestOpt(opts, f.name); return { blob: f, info: { name: f.name, from: 'file', credit: o && o.credit || '', cut: o && o.cut || null } } })).then(function () { done([s], w) }, fail(s, w)) });
    var acts = []; function more(l) { acts.push(h('button', { class: 'btn small' + (open ? ' on' : ''), 'aria-expanded': String(open), onclick: function () { OPEN = open ? null : k; A.render() } }, l)) }
    if (w === 'ai') acts.push(h('button', { class: 'btn small', onclick: function () { copy(T.words(s.d), 'The words are copied', 'Paste them in the AI sound maker.') } }, icon('copy'), 'Copy words'));
    if (w === 'ai' || w === 'mine') acts.push(h('button', { class: 'btn small' + (ok ? '' : ' primary'), onclick: function () { one.click() } }, icon('upload'), ok ? 'Change file' : 'Add file'));
    if (m.ai || w === 'quick' || (w === 'real' && SD.fsKey())) acts.push(h('button', { class: 'btn small', disabled: now || wait ? true : null, title: ok ? 'Make a new one. You can undo it' : '', onclick: function () { run([{ way: w, id: s.id, again: ok }]) } }, icon(ok ? 'redo' : 'spark'), w === 'real' ? (ok ? 'Another' : 'Find') : ok ? 'Another' : 'Make'));
    if (m.ai) more('Words'); else if (w === 'quick') more('Change'); else if (w === 'real') more(opts.length && !ok ? plural(opts.length, 'link') : 'Change');
    var row = h('div', { class: 'sx-item' + (now ? ' now' : '') }, one, h('div', { class: 'sx-row' }, ok ? playBtn(s, { a: w, b: null }) : h('span', { class: 'sx-noplay' }), h('div', { class: 'grow sx-nm' }, h('b', null, s.name), h('span', { class: bad && !ok ? 't-bad' : '' }, now ? 'Being made now' : bad ? bad : ok ? F.map(function (f) { return f.name }).join(', ') + (F.some(function (f) { return f.credit }) ? ' \u00b7 credit is added for you' : '') : s.ms.map(function (x) { return fmtT(x.time) }).slice(0, 4).join(', ') + (s.ms.length > 4 ? '\u2026' : ''))), h('span', { class: 'sm ' + (wait ? 'muted' : ok ? 't-ok' : bad ? 't-bad' : 'muted') }, now ? '' : wait ? 'waiting' : ok ? 'made' : bad ? 'failed' : 'not made yet'), acts));
    if (open) row.appendChild(h('div', { class: 'sx-more' }, m.ai ? wordsBox(D, s) : w === 'quick' ? quickBox(D, s) : realBox(D, s, opts, one)));
    return row;
  }
  function wordsBox(D, s) { var ta = h('textarea', { class: 'input ai-words', rows: 3, 'aria-label': 'What ' + s.name + ' should sound like' }); ta.value = words(s); ta.addEventListener('input', function () { D.words = D.words || {}; D.words[s.id] = ta.value.trim() || undefined; A.save() }); return h('div', { class: 'sx-stack' }, small('What it should sound like. Change the words, then press ' + 'Make or Another.'), ta, D.words && D.words[s.id] ? h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: function () { delete D.words[s.id]; save() } }, icon('undo'), 'Back to the words of the plan')) : null) }
  function quickBox(D, s) { var C = FG.candidates(findWords(s) + ' ' + s.name, 6); return h('div', { class: 'sx-stack' }, small(C.length ? 'Pick another ready-made sound, or shape one.' : 'No ready-made sound fits these words.'), h('div', { class: 'dz-chips' }, C.map(function (c) { return h('button', { class: 'chip', onclick: function () { quickPut(s, c.code).then(function () { done([s], 'quick') }, fail(s, 'quick')) } }, FG.RECIPES[c.code.name].title) }), h('button', { class: 'chip', onclick: function () { stopHear(); A.codeLab({ t: s.ms[0].time, label: s.name, query: findWords(s), code: C[0] && C[0].code, use: function (blob, code) { put(s, 'quick', [{ blob: blob, info: { name: FG.label(code), from: 'code' } }]).then(function () { done([s], 'quick') }, fail(s, 'quick')) } }) } }, icon('wave'), 'Shape a sound'))) }
  function realBox(D, s, opts, one) {
    var q = h('input', { class: 'input grow', value: findWords(s), 'aria-label': 'Search words for ' + s.name }), res = h('div', { class: 'sx-stack' }), L = FOUND[s.id];
    function hit(x) { return h('div', { class: 'sx-row' }, blobBtn(function () { return x.blob || fetch(x.url).then(function (r) { return r.blob() }).then(function (b) { return (x.blob = b) }) }), h('div', { class: 'grow sx-nm' }, h('b', null, x.name), h('span', null, (+x.dur).toFixed(1) + ' s \u00b7 free, no credit needed')), h('button', { class: 'btn small', onclick: function () { Promise.resolve(x.blob || fetch(x.url).then(function (r) { return r.blob() })).then(function (b) { return put(s, 'real', [{ blob: b, info: { name: x.name, from: 'freesound ' + x.id } }]) }).then(function () { done([s], 'real') }, fail(s, 'real')) } }, 'Use')) }
    function show() { res.replaceChildren.apply(res, (L || []).map(hit)) } show();
    function find() { D.find = D.find || {}; D.find[s.id] = q.value.trim() || undefined; A.save(); res.replaceChildren(small('Searching\u2026')); SD.freesound(q.value, null, s.d.type === 'loop').then(function (l) { L = FOUND[s.id] = l; if (l.length) show(); else res.replaceChildren(small('Nothing found. Try fewer or simpler words.')) }).catch(function (e) { res.replaceChildren(small(err(e), 't-bad')) }) }
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') find() });
    return h('div', { class: 'sx-stack' }, opts.map(function (o) { var id = SD.fsId(o.url), key = id && SD.fsKey(); return h('div', { class: 'sx-row' }, h('div', { class: 'grow sx-nm' }, h('b', null, o.title), h('span', null, o.source + (o.license ? ' \u00b7 ' + o.license : ''))), h('button', { class: 'btn small', title: o.url, onclick: function () { window.open(o.url, '_blank', 'noopener') } }, 'Open'), key ? h('button', { class: 'btn small primary', onclick: function () { fromFs(o).then(function (x) { return put(s, 'real', [x]) }).then(function () { done([s], 'real') }, fail(s, 'real')) } }, 'Use') : null) }),
      SD.fsKey() ? h('div', { class: 'row sx-nowrap' }, q, h('button', { class: 'btn small', onclick: find }, 'Search Freesound')) : null, res, h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: function () { one.click() } }, icon('upload'), 'Add a file'), h('span', { class: 'muted sm' }, 'Only recordings you may use in paid videos.')));
  }

  /* ---------- files going in: the new one replaces the old one, and Undo puts it back ---------- */
  var LASTPUT = null;
  function put(s, w, list) {
    var old = T.files(s.id, w).slice(), n = 0; return list.reduce(function (p, x) { return p.then(function () { return T.add(s.id, w, x.blob, x.info, kind(s)).then(function () { n++ }) }) }, Promise.resolve()).then(function () { return old.reduce(function (p, f) { return p.then(function () { return T.remove(s.id, w, f.key) }) }, Promise.resolve()) }).then(function () { delete FAIL[w + s.id]; LASTPUT = old.length ? { id: s.id, w: w, old: old, neu: T.files(s.id, w).slice() } : null });
  }
  function undoPut(u) { return u.old.reduce(function (p, f) { return p.then(function () { return T.putBack(u.id, u.w, f) }) }, Promise.resolve()).then(function () { return u.neu.reduce(function (p, f) { return p.then(function () { return T.remove(u.id, u.w, f.key) }) }, Promise.resolve()) }).then(function () { return A.build(false, true) }).then(function () { save() }) }
  function done(L, w) { var u = LASTPUT; LASTPUT = null; return A.build(false, true).then(function () { save(); toast(L.length === 1 ? L[0].name + ': the ' + lab(w) + ' version is ready.' : plural(L.length, 'sound') + ' ready.', 'ok', 7000, u && L.length === 1 ? { label: 'Undo', do: function () { undoPut(u) } } : null) }) }
  function fail(s, w) { return function (e) { var m = err(e); if (/decode/i.test(m + (e && e.name || ''))) m = 'This is not a sound file the browser can read. Try MP3 or WAV.'; FAIL[w + s.id] = m; toast(s.name + ': ' + m, 'bad', 9000); A.render() } }
  function wset(t) { return String(t || '').toLowerCase().replace(/\.[a-z0-9]{2,4}$/, '').split(/[^a-z0-9]+/).filter(function (x) { return x.length > 2 && !/^(the|and|sound|effect|effects|sfx|free|mp3|wav|with|for|from)$/.test(x) }) }
  function score(a, b) { var B = wset(b); return wset(a).filter(function (x) { return B.some(function (y) { return x === y || (x.length > 3 && y.length > 3 && (x.indexOf(y) === 0 || y.indexOf(x) === 0)) }) }).length }
  function bestOpt(opts, name) { var b = null, n = 0; (opts || []).forEach(function (o) { var k = score(name, o.title); if (k > n) { n = k; b = o } }); return b }
  function drop(w, files) {
    var D = Dz(), L = sounds(), used = {}, plan = [], miss = []; files.forEach(function (f) { var b = null, n = 0; L.forEach(function (s) { if (used[s.id]) return; var o = w === 'real' ? bestOpt(D.real && D.real[s.id], f.name) : null, k = (o ? 2 * score(f.name, o.title) : 0) + score(f.name, s.name + ' ' + s.id + ' ' + s.ms[0].label) - (has(s.id, w) ? .5 : 0); if (k > n) { n = k; b = { s: s, o: o } } }); if (b) { used[b.s.id] = 1; plan.push([b, f]) } else miss.push(f.name) });
    var ok = []; plan.reduce(function (p, x) { return p.then(function () { return put(x[0].s, w, [{ blob: x[1], info: { name: x[1].name, from: 'file', credit: x[0].o && x[0].o.credit || '', cut: x[0].o && x[0].o.cut || null } }]).then(function () { ok.push(x[0].s) }, fail(x[0].s, w)) }) }, Promise.resolve()).then(function () { if (ok.length) return done(ok, w) }).then(function () { if (miss.length) toast('No sound fits these file names: ' + miss.slice(0, 5).join(', ') + (miss.length > 5 ? ' and ' + (miss.length - 5) + ' more' : '') + '. Use Add a file on the right sound.', 'warn', 12000) });
  }
  function folder() {
    A.folder().then(function (F) { if (!F) return; if (!F.length) return toast('No sounds were found in that folder.', 'warn'); var L = sounds().filter(function (s) { return !has(s.id, 'mine') }), ok = [];
      return L.reduce(function (p, s) { return p.then(function () { var m = SD.matchFolder(F, findWords(s) + ' ' + s.name)[0]; if (!m) return; return Promise.resolve(m.file || m.h.getFile()).then(function (f) { return put(s, 'mine', [{ blob: f, info: { name: m.name, from: 'folder' } }]) }).then(function () { ok.push(s) }, fail(s, 'mine')) }) }, Promise.resolve()).then(function () { if (ok.length) return done(ok, 'mine'); toast('No file name in the folder fits your sounds.', 'info') });
    }).catch(function (e) { toast('The folder could not be read: ' + err(e), 'bad') });
  }
  function useReal(t) {
    var r = SD.parseFind(t); if (!r) { toast('No list was found. The reply must hold "found" in a json block.', 'warn', 8000); return false } var D = Dz(), L = sounds(), n = 0; D.real = D.real || {};
    r.forEach(function (x) { if (L.some(function (s) { return s.id === x.id })) { D.real[x.id] = x.opts; if (x.opts.length) n++ } }); if (!n) { toast('This list is for other sounds, or it has no free recording.', 'warn', 8000); return false } D.realAt = Date.now(); save();
    var go = SD.fsKey() ? L.filter(function (s) { return !has(s.id, 'real') && (D.real[s.id] || []).some(function (o) { return SD.fsId(o.url) }) }) : []; toast('Links for ' + plural(n, 'sound') + ' are in.' + (go.length ? ' The Freesound ones are downloaded now.' : ''), 'ok', 7000); if (go.length) run(go.map(function (s) { return { way: 'real', id: s.id } }));
  }

  /* ---------- the machine: one job after the other, failures are said on the row ---------- */
  function quickPut(s, code) { var c = JSON.parse(JSON.stringify(code)), n = s.d.type !== 'loop' && s.ms.length > 1 ? 3 : 1, L = [], t0 = c.p.take || 1; for (var i = 0; i < n; i++) { var x = JSON.parse(JSON.stringify(c)); x.p.take = t0 + i; L.push(x) } return L.reduce(function (p, x) { return p.then(function (o) { return Promise.resolve(FG.blob(x)).then(function (b) { o.push({ blob: b, info: { name: FG.label(x), from: 'code' } }); return o }) }) }, Promise.resolve([])).then(function (o) { return put(s, 'quick', o) }) }
  function fromFs(o) { return SD.freesoundGet(SD.fsId(o.url)).then(function (r) { return { blob: r.blob, info: { name: r.name, credit: r.credit, from: o.url, cut: o.cut } } }) }
  function makeOne(w, s, again, on) {
    var D = Dz();
    if (w === 'quick') { var C = FG.candidates(findWords(s) + ' ' + s.name, 6); if (!C.length) return Promise.reject(new Error('No ready-made sound fits. Use another method for this one.')); var c = JSON.parse(JSON.stringify(C[0].code)); if (again) c.p.take = (c.p.take || 1) + 3 + Math.floor(Math.random() * 90); return quickPut(s, c) }
    if (w === 'real') {
      var used = {}; sounds().forEach(function (x) { T.files(x.id, 'real').forEach(function (f) { used[f.from] = 1 }) }); var o = (D.real && D.real[s.id] || []).filter(function (x) { return SD.fsId(x.url) && !used[x.url] })[0]; if (o) return fromFs(o).then(function (x) { return put(s, 'real', [x]) });
      var tries = [findWords(s)].concat(SD.related(findWords(s))).slice(0, 5), next = function (i) { if (i >= tries.length) return Promise.reject(new Error('Nothing found on Freesound. Press Change and use simpler words.')); on('Searching "' + tries[i] + '"', .3); return SD.freesound(tries[i], null, s.d.type === 'loop').then(function (l) { if (l.length) FOUND[s.id] = l; var x = l.filter(function (y) { return !used['freesound ' + y.id] })[0]; return x || next(i + 1) }) };
      return next(0).then(function (x) { return fetch(x.url).then(function (r) { if (!r.ok) throw new Error('The recording could not be downloaded.'); return r.blob() }).then(function (b) { return put(s, 'real', [{ blob: b, info: { name: x.name, from: 'freesound ' + x.id } }]) }) });
    }
    var m = AI.get(w), sec = AI.seconds(s.d, m); if (m.film && !A.inkOn()) return Promise.reject(new Error('It watches the film: this works for Living Ink videos only.'));
    return Promise.resolve(m.film ? AI.piece(P(), Math.max(0, Math.min(clip(s).time - .4, A.dur() - Math.min(8, sec))), Math.min(8, sec), on) : null).then(function (v) { return AI.make(w, { prompt: words(s), seconds: m.film ? Math.min(8, sec) : sec, video: v, slow: SLOW }, on) }).then(function (l) { return put(s, w, [{ blob: l[0].blob, info: { name: m.label + ', ' + l[0].how, from: w } }]) });
  }
  function run(items) {
    if (!items.length) return; if (JOB && !JOB.stop) { var add = items.filter(function (x) { return !waits(x.way + x.id) }); JOB.items = JOB.items.concat(add); if (add.length) toast(plural(add.length, 'sound') + ' added to the queue.', 'ok'); A.render(); return } if (JOB) return; var pid = P().id, bad = {}, ok = [], i = 0, J = JOB = { items: items, msg: 'Starting', f: 0, i: 0, skip: {}, way: items[0].way, tally: {}, stop: false, now: null }; stopHear(); if (items.length === 1) LASTPUT = null;
    function paint() { document.querySelectorAll('.sx-jobmsg').forEach(function (e) { e.textContent = J.msg }); document.querySelectorAll('.sx-jobbar').forEach(function (e) { e.style.width = Math.round(J.f * 100) + '%' }) }
    function soft() { var a = document.activeElement; if (P() && P().id === pid && A.stage() === 'sound' && !(a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) && !document.querySelector('.veil')) A.render() }
    function step() {
      items = J.items; J.i = i; if (J.stop || i >= items.length || !P() || P().id !== pid) return Promise.resolve(); var x = items[i], s = sounds().filter(function (y) { return y.id === x.id })[0]; if (!s || J.skip[x.way] || (!x.again && has(x.id, x.way))) { i++; return Promise.resolve().then(step) } var tl = J.tally[x.way] = J.tally[x.way] || { ok: 0, bad: 0, err: '' }; J.way = x.way; if (AI.get(x.way) && (bad[x.way] || 0) > 2) { FAIL[x.way + x.id] = 'Not tried: ' + lab(x.way) + ' failed three times.'; i++; return Promise.resolve().then(step) }
      J.now = x.way + x.id; soft(); function on(t, f) { J.msg = (items.length > 1 ? (i + 1) + ' of ' + items.length + ' \u00b7 ' : '') + s.name + ' \u00b7 ' + lab(x.way) + ' \u00b7 ' + t; J.f = (i + Math.min(1, f || 0)) / items.length; paint() } on('starting', 0);
      return Promise.resolve().then(function () { return makeOne(x.way, s, x.again, on) }).then(function () { ok.push(s); tl.ok++; bad[x.way] = 0 }, function (e) { if (err(e) !== 'Stopped.') { FAIL[x.way + x.id] = err(e); bad[x.way] = (bad[x.way] || 0) + 1; tl.bad++; tl.err = err(e); J.err = err(e); J.nb = (J.nb || 0) + 1 } }).then(function () { i++; return step() });
    }
    A.render(); step().then(function () {
      var skipped = items.length - ok.length - (J.nb || 0), u = LASTPUT; LASTPUT = null; JOB = null; if (!P() || P().id !== pid) { toast('The sounds stopped because you opened another video. What was made is kept.', 'warn', 9000); return }
      items = J.items; var W = Object.keys(J.tally);
      return A.build(false, true).then(function () { save(); if (W.length > 1) toast((J.stop ? 'Stopped. ' : '') + W.map(function (w) { var t = J.tally[w]; return lab(w) + ': ' + t.ok + ' made' + (t.bad ? ', ' + plural(t.bad, 'failure') + ' (' + t.err.slice(0, 90) + ')' : '') }).join(' \u00b7 '), J.nb ? 'warn' : 'ok', 15000); else if (J.nb) toast((ok.length ? ok.length + ' made, ' : '') + plural(J.nb, 'sound') + ' failed: ' + J.err, ok.length ? 'warn' : 'bad', 12000); else if (J.stop) toast('Stopped. What was made is kept.', 'info'); else if (ok.length) toast(items.length === 1 ? ok[0].name + ': the ' + lab(items[0].way) + ' version is ready.' : plural(ok.length, 'sound') + ' made.', 'ok', 8000, u && items.length === 1 ? { label: 'Undo', do: function () { undoPut(u) } } : null) });
    });
  }
  U.working = function () { return JOB };

  /* ---------- 4 compare and pick ---------- */
  var MOPEN = {};
  function setChoice(D, s, ch, m) { if (m) { D.waysM = D.waysM || {}; if (ch) D.waysM[m.key] = ch; else delete D.waysM[m.key] } else { D.ways = D.ways || {}; D.ways[s.id] = ch; s.ms.forEach(function (x) { if (D.waysM) delete D.waysM[x.key] }) } D.picked = true; A.build(false, true).then(function () { save() }) }
  function pickStep(D, st) {
    var L = st.L, W = ['code'].concat(T.ORDER).filter(function (w) { return st.C.indexOf(w) >= 0 || L.some(function (s) { return has(s.id, w) && T.choice(D, s.id).a === w }) }), tally = {}, none = 0; L.forEach(function (s) { var c = T.choice(D, s.id); if (!c.a) none++; else { var k = c.b ? 'mixed' : c.a; tally[k] = (tally[k] || 0) + 1 } });
    var box = h('div', { class: 'card sx-col sx-listcard' }, h('div', { class: 'row' }, h('div', { class: 'grow' }, h('h2', null, 'Compare and pick'), h('p', { class: 'sub sx-nom' }, W.length > 1 ? 'Press play to hear a version, press its name to keep it. The best parts of every method become your final sound effects.' : 'Listen to each sound. Choose a second method in step 2 if you want to compare.')), Object.keys(tally).length ? h('span', { class: 'sm' }, 'In use: ' + Object.keys(tally).map(function (k) { return (k === 'mixed' ? 'Mixed' : lab(k)) + ' ' + tally[k] }).join(' \u00b7 ')) : null));
    if (none) box.appendChild(small(plural(none, 'sound') + (none === 1 ? ' has' : ' have') + ' no version yet and will be silent. Go back to Make.', 't-warn'));
    if (T.unpaid(D).length) box.appendChild(small('Woosh is used for ' + plural(T.unpaid(D).length, 'sound') + '. It is not allowed in paid videos: use it only to compare.', 't-warn'));
    var wrap = keep(h('div', { class: 'sx-table', style: '--n:' + W.length }), 'pick'), head = h('div', { class: 'sx-tr sx-th' }, h('span', { class: 'muted sm' }, plural(L.length, 'sound')), W.map(function (w) { var n = L.filter(function (s) { return has(s.id, w) }).length, all = L.every(function (s) { var c = T.choice(D, s.id); return !has(s.id, w) || (c.a === w && !c.b) }); return h('button', { class: 'sx-all' + (all && n ? ' on' : ''), disabled: n ? null : true, title: n ? 'Use ' + lab(w) + ' for every sound that has it' : 'Nothing made yet', onclick: function () { useAll(D, L, w) } }, h('b', null, lab(w)), h('span', null, n < L.length ? n + ' of ' + L.length + ' made' : all ? 'used for all' : 'use for all')) }), h('span')); wrap.appendChild(head);
    L.forEach(function (s) { wrap.appendChild(pickRow(D, s, W, null)); if (MOPEN[s.id]) s.ms.forEach(function (m) { wrap.appendChild(pickRow(D, s, W, m)) }); var c = T.choice(D, s.id); if (c.b) wrap.appendChild(mixRow(D, s, c)) }); box.appendChild(wrap); return box;
  }
  function useAll(D, L, w) { var was = JSON.stringify([D.ways || {}, D.waysM || {}, D.wayAll || null]); D.wayAll = w; D.ways = D.ways || {}; L.forEach(function (s) { if (has(s.id, w)) { D.ways[s.id] = { a: w, b: null, mix: .5 }; s.ms.forEach(function (m) { if (D.waysM) delete D.waysM[m.key] }) } }); D.picked = true; var n = L.filter(function (s) { return has(s.id, w) }).length; A.build(false, true).then(function () { save(); toast(lab(w) + ' is used for ' + (n === L.length ? 'every sound.' : n + ' of ' + L.length + ' sounds. The others keep their version.'), 'ok', 8000, { label: 'Undo', do: function () { var o = JSON.parse(was), E = Dz(); E.ways = o[0]; E.waysM = o[1]; E.wayAll = o[2]; A.build(false, true).then(function () { save() }) } }) }) }
  function pickRow(D, s, W, m) {
    var c = T.choice(D, s.id, m && m.key), own = m && D.waysM && D.waysM[m.key], btns = [], have = W.filter(function (w) { return has(s.id, w) });
    var cells = W.map(function (w) { if (!has(s.id, w)) return h('span', { class: 'sx-cell none' }, FAIL[w + s.id] ? 'failed' : 'not made'); var on = c.a === w || c.b === w, b = playBtn(s, { a: w, b: null }, 'Hear ' + lab(w), m); btns.push(b); return h('span', { class: 'sx-cell' + (on ? ' on' : '') }, b, h('button', { class: 'sx-use', 'aria-pressed': String(on), 'aria-label': (on ? 'In use: ' : 'Use ') + lab(w) + ' for ' + (m ? m.label : s.name), onclick: function () { if (c.a !== w || c.b) setChoice(D, s, { a: w, b: null, mix: .5 }, m) } }, on ? (c.b ? 'Mixed' : 'In use') : 'Use')) });
    var diff = !m && s.ms.some(function (x) { return D.waysM && D.waysM[x.key] }), end = h('span', { class: 'sx-end' });
    if (!m && have.length > 1) { end.appendChild(h('button', { class: 'btn small', title: 'Hear all versions, one after the other', onclick: function () { btns.reduce(function (p, b) { return p.then(function (go) { return go === false ? false : b.go() }) }, Promise.resolve(true)) } }, 'Hear all')); end.appendChild(h('button', { class: 'btn small' + (c.b ? ' on' : ''), 'aria-pressed': String(!!c.b), title: 'Play two versions together', onclick: function () { setChoice(D, s, c.b ? { a: c.a, b: null, mix: .5 } : { a: c.a, b: have.filter(function (w) { return w !== c.a })[0], mix: .5 }) } }, 'Mix')) }
    if (m && own) end.appendChild(h('button', { class: 'btn small', onclick: function () { setChoice(D, s, null, m) } }, 'Same as the others')); end.appendChild(h('button', { class: 'btn small', title: 'Hear it in the video, with the voice', disabled: c.a ? null : true, onclick: function () { stopHear(); A.playFrom(Math.max(0, (m || s.ms[0]).time - 2)) } }, icon('wave'), 'In video'));
    return h('div', { class: 'sx-tr' + (m ? ' sub' : '') }, h('div', { class: 'sx-nm' }, h('b', null, m ? fmtT(m.time) + ' ' + m.label : s.name), m ? h('span', null, own ? 'its own choice' : 'same as the others') : s.ms.length > 1 ? h('button', { class: 'sx-link', 'aria-expanded': String(!!MOPEN[s.id]), onclick: function () { MOPEN[s.id] = !MOPEN[s.id]; A.render() } }, (MOPEN[s.id] ? 'Hide the ' : 'Choose for each of the ') + s.ms.length + ' moments' + (diff ? ' (different)' : '')) : h('span', null, fmtT(s.ms[0].time) + ' ' + (s.ms[0].label === s.name ? '' : s.ms[0].label))), cells, end);
  }
  function mixRow(D, s, c) {
    var out = h('span', { class: 'mono sm' }), r = h('input', { type: 'range', class: 'range', min: 0, max: 100, step: 5, value: Math.round(c.mix * 100), 'aria-label': 'How much of ' + lab(c.b) }); function t() { out.textContent = (100 - r.value) + '% / ' + r.value + '%' } t(); r.addEventListener('input', t); r.addEventListener('change', function () { setChoice(D, s, { a: c.a, b: c.b, mix: r.value / 100 }) });
    return h('div', { class: 'sx-mix' }, h('span', { class: 'sm' }, lab(c.a)), r, T.ways(s.id).filter(function (w) { return w !== c.a }).map(function (w) { return h('button', { class: 'chip' + (w === c.b ? ' on' : ''), 'aria-pressed': String(w === c.b), onclick: function () { if (w !== c.b) setChoice(D, s, { a: c.a, b: w, mix: c.mix }) } }, lab(w)) }), out, playBtn(s, c, 'Hear the mix'));
  }

  /* ---------- 5 loudness ---------- */
  function levelStep(D, st) {
    var X = Sx(), pc = h('span', { class: 'mono' }), all = h('input', { type: 'range', class: 'range', min: 0, max: 1.2, step: .02, value: X.sfxVol, 'aria-label': 'All effects together' }), sum = h('div', { class: 'cm-line', 'aria-live': 'polite' }, 'Measuring every effect\u2026'), list = keep(h('div', { class: 'sx-list' }), 'level');
    function pcs() { pc.textContent = Math.round(all.value / .8 * 100) + '%' } pcs(); all.addEventListener('input', function () { X.sfxVol = +all.value; pcs(); A.save(); A.live() }); all.addEventListener('change', function () { fill() });
    var trims = D.moments.some(function (m) { return m.trim }) || X.cues.some(function (c) { return c.from !== 'design' && c.trim }) || Math.abs(X.sfxVol - .8) > .005;
    function fill() {
      A.blobs().then(function (b) { return SD.levels(P(), b) }).then(function (R) {
        if (!list.isConnected) return; list.replaceChildren(); var G = {}, O = []; R.list.forEach(function (x) { var k = x.c.from === 'design' ? x.c.query : x.c.id, g = G[k]; if (!g) { g = G[k] = { name: x.c.from === 'design' ? A.designOf(k).name : x.c.label, back: x.back, v: [], cs: [], silent: true }; O.push(g) } if (!x.silent) { g.v.push(x.under); g.silent = false } g.cs.push(x.c) });
        var fr = O.filter(function (g) { return !g.back && !g.silent }), mx = -99, mn = 99, sil = O.filter(function (g) { return g.silent }).length; fr.forEach(function (g) { g.v.forEach(function (v) { mx = Math.max(mx, v); mn = Math.min(mn, v) }) }); var spread = fr.length ? mx - mn : 0;
        sum.className = 'cm-line ' + (sil ? 't-warn' : ''); sum.textContent = !O.length ? 'No effect has a sound yet.' : (spread <= 6 ? 'Even: ' : 'You made some effects louder or softer: ') + 'the loudest and the softest effect are ' + spread.toFixed(1) + ' dB apart.' + (O.some(function (g) { return g.back }) ? ' Long backgrounds sit lower on purpose, so the voice stays clear.' : '') + (sil ? ' ' + plural(sil, 'effect') + ' cannot be heard: choose another version.' : '');
        [['What happens', fr.concat(O.filter(function (g) { return g.silent }))], ['Long backgrounds', O.filter(function (g) { return g.back && !g.silent })]].forEach(function (q) { if (!q[1].length) return; list.appendChild(h('span', { class: 'label sx-gl' }, q[0])); q[1].forEach(function (g) {
          var v = g.v.reduce(function (a, b) { return a + b }, 0) / (g.v.length || 1), tr = +(g.cs[0].trim || 0), pos = Math.max(0, Math.min(100, (v + 24) / 28 * 100)); function by(d) { A.trim(g.cs, Math.max(-9, Math.min(9, tr + d))) }
          list.appendChild(h('div', { class: 'sx-row' }, h('div', { class: 'grow sx-nm' }, h('b', null, g.name), h('span', { class: g.silent ? 't-bad' : '' }, g.silent ? 'silent' : tr ? (tr > 0 ? 'louder than normal' : 'softer than normal') : 'normal')), h('div', { class: 'sx-meter', title: g.silent ? '' : Math.abs(v).toFixed(1) + ' dB ' + (v < 0 ? 'under' : 'over') + ' the voice' }, h('i', { style: { width: pos + '%' } }), h('u', null)), h('button', { class: 'btn small', 'aria-label': 'Softer: ' + g.name, onclick: function () { by(-1.5) } }, 'Softer'), h('button', { class: 'btn small', 'aria-label': 'Louder: ' + g.name, onclick: function () { by(1.5) } }, 'Louder'), h('button', { class: 'btn small', onclick: function () { A.playFrom(Math.max(0, g.cs[0].t - 2)) } }, icon('wave'), 'In video'))) }) });
      }).catch(function (e) { sum.className = 'cm-line t-bad'; sum.textContent = 'The effects could not be measured: ' + err(e) });
    }
    setTimeout(fill, 30);
    return h('div', { class: 'card sx-col sx-listcard' }, h('div', { class: 'row' }, h('div', { class: 'grow' }, h('h2', null, 'Loudness'), h('p', { class: 'sub sx-nom' }, 'The app sets every effect to the same normal level, just under the voice. The line on each bar is the voice.')), h('button', { class: 'btn small', disabled: trims ? null : true, onclick: function () { A.trimReset() } }, icon('undo'), 'All back to normal')), h('div', { class: 'fieldgroup row sx-nowrap' }, h('span', { style: { flex: 'none' } }, 'All effects together'), all, pc), sum, list);
  }
  U.stop = stopHear; U.usePlan = usePlan; U.sounds = sounds; return U;
};
