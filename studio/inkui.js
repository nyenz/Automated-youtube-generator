/* INKUI — the two Living Ink pages (3. The film form, 4. Check the pictures), the library window and the Improve tab for this style.
   It borrows the app's own building blocks (U), so it looks and behaves like every other page. */
(function () {
  'use strict';
  var V = {}; window.INKUI = V; var I = window.INK, SEL = null, BUSY = {}, LTAB = 'people', PICS = {}, NOTE = {};
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's') }
  function gone(U) { return function (e) { U.toast((e && e.message) || String(e), 'bad', 10000) } }
  function need(U) { return Promise.all([I.lists(), I.lib()]) }
  function picKey(P, id) { return P.id + ':' + id + ':' + JSON.stringify([I.data(P).scenes[id], I.data(P).people, Object.keys(I.data(P).props), P.cuts, P.format]).length + ':' + (I.data(P).at || 0) }

  /* the two videos of one story: { L, S }, only when both are split into parts */
  function split(P) { return !!(P && P.timing && P.timing.words && P.timing.words.length) }
  V.duo = function (U, P) { var t = U.pair && U.pair(); if (!t || !split(P) || !split(t)) return null; return P.format === 'long' ? { L: P, S: t } : { L: t, S: P } };
  /* the same tools, but for the other video of the pair: it is saved by itself */
  function forV(U, Q, P) { return Q === P ? U : Object.assign({}, U, { save: function () { return window.STORE.put(Q) }, current: function () { return U.current() === P.id ? Q.id : null }, twin: function () { return P }, parts: function () { return window.AUDIO.plan(Q).parts } }) }
  function saveBoth(U, g) { var o = U.current() === g.L.id ? g.S : g.L; return Promise.all([U.save(true), window.STORE.put(o)]) }
  function keepOld(d, g, at) { d.old.push({ at: at, g: g, pair: true, was: JSON.parse(JSON.stringify({ people: d.people, props: d.props, places: d.places, scenes: d.scenes, fromLib: d.fromLib || {} })) }); d.old = d.old.slice(-6) }

  /* ---------- copy, paste, check ---------- */
  V.copy = function (U, P, g, fix) {
    return need(U).then(function (r) {
      var f = I.data(g.pair ? g.L : P).forms[g.id], t = fix ? I.fixPrompt(P, g, f && f.form, (f && f.problems) || [], NOTE[g.id] || '') : I.prompt(P, g, r[0], r[1]);
      var d = I.data(g.pair ? g.L : P), F = d.forms[g.id] = d.forms[g.id] || {}; F.copied = Date.now(); if (g.pair) saveBoth(U, g); else U.save(true);
      return U.copyText(t, (fix ? 'Repair prompt ' : 'Prompt ') + g.id + ' is copied (' + U.fmtN(t.length) + ' characters)', fix ? 'Paste it into the same chat, or a new one. Then paste the reply back here.' : 'Paste it into a NEW chat (Sonnet, DeepSeek or Qwen). Nothing to attach.').then(function () { U.render() });
    }).catch(gone(U));
  };
  V.paste = function (U, P, g) {
    function hand() { var ta = U.h('textarea', { class: 'area', style: { minHeight: '240px' }, placeholder: 'Paste the whole reply for ' + g.id + ' here.' }); U.modal({ title: 'Paste the reply · ' + g.id, body: ta, actions: [{ label: 'Check it', primary: true, do: function () { V.read(U, P, g, ta.value) } }] }) }
    if (!navigator.clipboard || !navigator.clipboard.readText) return hand();
    navigator.clipboard.readText().then(function (t) { if (!t || t.length < 40 || t.indexOf('{') < 0) { U.toast('The clipboard does not hold a film form. Copy the whole reply first, or paste it by hand.', 'warn', 7000); return hand() } V.read(U, P, g, t) }, hand);
  };
  function readPair(U, P, g, text) {
    var r = I.parse(text), dL = I.data(g.L), dS = I.data(g.S), here = function () { return U.current() === g.L.id || U.current() === g.S.id };
    function bad(list, form) { dL.forms[g.id] = Object.assign(dL.forms[g.id] || {}, { problems: list, at: Date.now(), form: form || null, bad: true }); SEL = g.id; return saveBoth(U, g).then(function () { if (here()) U.render() }) }
    if (r.error) { bad([{ level: 'FIX', where: 'reply', msg: r.error, part: 0 }]); U.toast(r.error, 'bad', 9000); return Promise.resolve(false) }
    if (r.id && r.id !== g.id) { var o = I.pairGroups(g.L, g.S).filter(function (x) { return x.id === r.id })[0]; if (o) { U.toast('This reply is for ' + r.id + ', so it was put there.', 'info', 6000); g = o } else { U.toast('This reply is for ' + r.id + ', which is not in this list. Copy the prompt ' + g.id + ' again.', 'bad', 9000); return Promise.resolve(false) } }
    SEL = g.id; function say(t) { BUSY[g.id] = t; if (here()) U.render() } say('Checking the long video\u2026');
    return need(U).then(function (L) {
      var t = I.takePair(g, r.form, L[0], L[1]), lifted = 0, out = {};
      function one(P0, tk, parts, short) {
        var ids = parts.map(function (p) { return p.id }).filter(function (id) { return tk.next.scenes[id] && tk.next.scenes[id].length }), trial = I.copyFor(P0, tk.next); if (!parts.length) return Promise.resolve({ ok: true, ids: [], pics: [], problems: tk.problems });
        return (ids.length ? I.lift(trial, ids, false).then(function (l) { lifted += l.done; if (!l.res.ok) return l.res; tk.next.scenes = trial.ink.scenes; return I.test(trial, ids, true) }) : Promise.resolve({ ok: false, problems: [], pics: [] })).then(function (res) {
          return { ok: res.ok && !!ids.length, ids: ids, pics: res.pics || [], problems: tk.problems.concat(res.problems.map(function (q) { return { level: q.level, where: q.where.replace(/^scene (\d+)/, function (m, n) { var s = res.story && res.story.scenes[+n - 1]; if (!s) return m; return 'part ' + (short ? 'S' : '') + s.part + ', scene ' + (res.story.scenes.filter(function (x) { return x.part === s.part }).indexOf(s) + 1) }), msg: q.msg, part: q.part, short: short || undefined } })) };
        });
      }
      return one(g.L, t.L, g.lp, false).then(function (a) { out.L = a; say('Checking the short\u2026'); return one(g.S, t.S, g.sp, true) }).then(function (b) {
        out.S = b; delete BUSY[g.id]; var probs = out.L.problems.concat(b.problems), ok = out.L.ok && b.ok, at = Date.now();
        if (!ok) return bad(probs, r.form).then(function () { U.toast('The form of ' + g.id + ' cannot be played yet (' + (out.L.ok ? 'the short' : b.ok ? 'the long' : 'both videos') + '). Copy the repair prompt: it says what to change.', 'warn', 9000); return false });
        [[g.L, dL, t.L, out.L], [g.S, dS, t.S, b]].forEach(function (x) { keepOld(x[1], g.id, at); Object.assign(x[1], x[2].next); x[1].at = at; x[1].forms[g.id] = { at: at, copied: (dL.forms[g.id] || {}).copied, ids: x[3].ids, problems: x[0] === g.L ? probs : b.problems, form: null, bad: false, reused: t.L.reused }; x[3].ids.forEach(function (id) { PICS[picKey(x[0], id)] = x[3].pics.filter(function (y) { return y.part === id }) }) });
        NOTE[g.id] = '';
        return saveBoth(U, g).then(function () { return I.keep(g.L, { ok: true, problems: probs }) }).then(function (n) {
          if (here()) U.render(); var F = probs.filter(I.under).length;
          U.toast(g.id + ' is in both videos.' + (lifted ? ' The app improved ' + plural(lifted, 'scene') + ' by itself.' : '') + (F ? ' ' + plural(F, 'thing') + ' must be repaired: copy the repair prompt.' : ' Nothing must be repaired.') + (n ? ' ' + plural(n, 'new thing') + ' saved to the library.' : ''), F ? 'warn' : 'ok', 8000); return true;
        });
      });
    }).catch(function (e) { delete BUSY[g.id]; if (here()) U.render(); U.toast('The form could not be checked: ' + (e && e.message || e), 'bad', 10000); I.closeDesk(); return false });
  }
  V.read = function (U, P, g, text) {
    if (g.pair) return readPair(U, P, g, text);
    var r = I.parse(text), d = I.data(P), pid = P.id;
    if (r.error) { d.forms[g.id] = Object.assign(d.forms[g.id] || {}, { problems: [{ level: 'FIX', where: 'reply', msg: r.error, part: 0 }], at: Date.now(), form: null, bad: true }); U.save(true); SEL = g.id; U.render(); U.toast(r.error, 'bad', 9000); return Promise.resolve(false) }
    if (r.id && r.id !== g.id && !g.some) { var o = I.groups(P).filter(function (x) { return x.id === r.id })[0]; if (o) { U.toast('This reply is for ' + r.id + ', so it was put there.', 'info', 6000); g = o } }
    SEL = g.id; BUSY[g.id] = 'Checking the form and looking at every shot…'; U.render();
    return need(U).then(function (L) {
      var t = I.take(P, g, r.form, L[0], L[1]), ids = g.parts.map(function (p) { return p.id }).filter(function (id) { return t.next.scenes[id] && t.next.scenes[id].length });
      var trial = I.copyFor(P, t.next), lifted = 0;
      return (ids.length ? I.lift(trial, ids, !!g.some).then(function (l) { lifted = l.done; if (!l.res.ok) return l.res; t.next.scenes = trial.ink.scenes; return I.test(trial, ids, true) }) : Promise.resolve({ ok: false, problems: [], pics: [] })).then(function (res) {
        var probs = t.problems.concat(res.problems.map(function (q) { return { level: q.level, where: q.where.replace(/^scene (\d+)/, function (m, n) { var s = res.story && res.story.scenes[+n - 1]; if (!s) return m; var k = res.story.scenes.filter(function (x) { return x.part === s.part }).indexOf(s) + 1; return 'part ' + s.part + ', scene ' + k }), msg: q.msg, part: q.part } })), ok = res.ok && !!ids.length;
        delete BUSY[g.id]; d.forms[g.id] = { at: Date.now(), copied: (d.forms[g.id] || {}).copied, problems: probs, form: ok ? null : r.form, bad: !ok, reused: t.reused, ids: g.some ? (d.forms[g.id] || {}).ids : ids };
        if (!ok) { U.save(true); if (U.current() === pid) U.render(); U.toast('The form of ' + g.id + ' cannot be played yet. Copy the repair prompt: it says what to change.', 'warn', 9000); return false }
        d.old.push({ at: Date.now(), g: g.id, was: JSON.parse(JSON.stringify({ people: d.people, props: d.props, places: d.places, scenes: d.scenes, fromLib: d.fromLib || {} })) }); d.old = d.old.slice(-6); Object.assign(d, t.next); d.at = Date.now(); NOTE[g.id] = '';
        ids.forEach(function (id) { PICS[picKey(P, id)] = res.pics.filter(function (x) { return x.part === id }) });
        return U.save(true).then(function () { return I.keep(P, { ok: true, problems: probs }) }).then(function (n) {
          if (U.current() === pid) U.render(); var F = probs.filter(I.under).length;
          U.toast(g.id + ' is in the film.' + (lifted ? ' The app improved ' + plural(lifted, 'scene') + ' by itself.' : '') + (F ? ' ' + plural(F, 'thing') + ' must be repaired: copy the repair prompt.' : ' Nothing must be repaired.') + (n ? ' ' + plural(n, 'new thing') + ' saved to the library.' : ''), F ? 'warn' : 'ok', 8000); return true;
        });
      });
    }).catch(function (e) { delete BUSY[g.id]; if (U.current() === pid) U.render(); U.toast('The form could not be checked: ' + (e && e.message || e), 'bad', 10000); I.closeDesk(); return false });
  };
  V.undo = function (U, P) {
    var tw = U.pair && U.pair(), dt = tw && tw.ink && I.data(tw), o0 = I.data(P).old.slice(-1)[0], ot = dt && dt.old.slice(-1)[0];
    if (o0 && o0.pair && ot && ot.pair && ot.at === o0.at) { /* one reply made both: both go back */
      var f = function (o) { return JSON.parse(JSON.stringify({ people: o.people, props: o.props, places: o.places, scenes: o.scenes, fromLib: o.fromLib || {} })) }, d0 = I.data(P), n0 = f(d0), nt = f(dt), put = function (a, b) { Object.assign(d0, f(a)); Object.assign(dt, f(b)); d0.at = dt.at = Date.now(); return Promise.all([U.save(true), window.STORE.put(tw)]).then(U.render) };
      d0.old.pop(); dt.old.pop(); put(o0.was, ot.was).then(function () { U.toast('Back to before ' + (/^better/.test(o0.g) ? 'the new ' + o0.g.slice(8) : 'the last reply (' + o0.g + ')') + ', in both videos.', 'ok', 8000, { label: 'Redo', do: function () { d0.old.push(o0); dt.old.push(ot); put(n0, nt) } }) }); return }
    var d = I.data(P), o = d.old.pop(); if (!o) return; var now = JSON.parse(JSON.stringify({ people: d.people, props: d.props, places: d.places, scenes: d.scenes, fromLib: d.fromLib || {} })); Object.assign(d, o.was); d.at = Date.now(); U.save(true).then(function () { U.render(); U.toast(/^better/.test(o.g) ? 'The old ' + o.g.slice(8) + ' is back.' : 'Back to the form before the last reply (' + o.g + ').', 'ok', 8000, { label: 'Redo', do: function () { d.old.push(o); Object.assign(d, now); d.at = Date.now(); U.save(true).then(U.render) } }) }) };

  /* ---------- page 3: the film form ---------- */
  /* must be repaired: open. Small ideas, and what the app already mended: folded, so nobody thinks he has to work through them */
  function problems(U, list) {
    var h = U.h, must = list.filter(I.under), did = list.filter(function (q) { return !I.told(q) }), nice = list.filter(function (q) { return !I.under(q) && I.told(q) });
    function rows(l, c) { return h('div', { class: 'ws-issues' }, l.slice(0, 40).map(function (q) { return h('div', { class: 'ws-issue ' + c }, h('div', { class: 'ws-it' }, h('div', { class: 'ws-ih' }, h('b', null, q.where)), h('div', { class: 'ws-id muted' }, q.msg))) }), l.length > 40 ? h('div', { class: 'muted' }, 'Showing 40 of ' + l.length) : null) }
    function fold(t, l, c) { return l.length ? h('details', { class: 'dz-det' }, h('summary', null, t + ' (' + l.length + ')'), rows(l, c)) : null }
    return h('div', null, must.length ? rows(must, 'bad') : h('div', { class: 't-ok', style: { fontSize: '13px', marginBottom: '6px' } }, 'Nothing must be repaired.'), fold('Small ideas, only if you want', nice, 'warn'), fold('What the app mended by itself', did, 'done'));
  }
  V.formPage = function (U, P) {
    var h = U.h, icon = U.icon, duo = V.duo(U, P), tw = U.twin(), ti = tw && tw.ink, d = I.data(P), G, gs = function (x) { return x.pair ? I.pairState(x) : I.groupState(P, x) };
    if (duo) { var dl = I.data(duo.L), ds = I.data(duo.S); ['people', 'props', 'places', 'fromLib'].forEach(function (k) { dl[k] = dl[k] || {}; ds[k] = ds[k] || {}; if (!Object.keys(dl.scenes).length && !Object.keys(dl[k]).length) dl[k] = JSON.parse(JSON.stringify(ds[k])) }) }
    G = duo ? I.pairGroups(duo.L, duo.S) : I.groups(P);
    /* the other version of the same story: same people, things and places from the start */
    if (!duo && ti && !Object.keys(d.people).length && ti.people && Object.keys(ti.people).length) { ['people', 'props', 'places', 'fromLib'].forEach(function (k) { d[k] = JSON.parse(JSON.stringify(ti[k] || {})) }); U.save(true) } if (!G.some(function (g) { return g.id === SEL })) SEL = (G.filter(function (g) { var s = gs(g); return s.done < s.all })[0] || G[0]).id;
    var g = G.filter(function (x) { return x.id === SEL })[0], s = gs(g), f = s.form, need_ = s.fixes > 0;
    var rows = h('div', { class: 'ink-rows' }, G.map(function (x) {
      var q = gs(x), st = BUSY[x.id] ? ['t-info', 'Checking…'] : q.form && q.form.bad ? ['t-bad', 'Needs repair'] : q.done === q.all ? (q.fixes ? ['t-warn', 'In the film · ' + plural(q.fixes, 'repair')] : ['t-ok', 'In the film']) : q.form && q.form.copied ? ['t-warn', 'Waiting for the reply'] : ['muted', 'Not started'];
      return h('button', { class: 'ink-row' + (x.id === SEL ? ' on' : ''), 'aria-pressed': String(x.id === SEL), onclick: function () { SEL = x.id; U.render() } }, h('span', { class: 'num mono' }, x.id), h('span', { class: 'ink-rt' }, x.pair ? [x.lp.length ? h('b', null, 'Long ' + I.span(x.lp, '')) : null, x.sp.length ? h('b', { class: 'ink-sh' }, 'Short ' + I.span(x.sp, '')) : null] : h('b', null, x.parts.length === 1 ? 'Part ' + x.parts[0].id : 'Parts ' + x.parts[0].id + ' to ' + x.parts[x.parts.length - 1].id), x.pair ? null : h('span', { class: 'muted' }, U.fmtT(x.parts[0].start) + ' – ' + U.fmtT(x.parts[x.parts.length - 1].end))), h('span', { class: st[0] + ' ink-st' }, st[1]));
    }));
    var note = h('textarea', { class: 'area', rows: '2', placeholder: 'Your own wish for the repair (optional). For example: the mother should look at the boy.' }, NOTE[g.id] || ''); note.addEventListener('input', function () { NOTE[g.id] = note.value });
    var step = function (n, t, sub, btn) { return h('div', { class: 'ink-step' }, h('span', { class: 'cm-n' }, String(n)), h('div', { style: { flex: 1, minWidth: 0 } }, h('b', null, t), h('div', { class: 'muted' }, sub)), btn) };
    var waiting = f && f.copied && s.done < s.all && !f.bad;
    var box = h('div', { class: 'panel ink-box' }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('h2', { style: { fontSize: '20px' } }, g.id + ' · ' + (g.pair ? [g.lp.length ? 'long ' + I.span(g.lp, '') : '', g.sp.length ? 'short ' + I.span(g.sp, '') : ''].filter(Boolean).join(' and ') : g.parts.length === 1 ? 'part ' + g.parts[0].id : 'parts ' + g.parts[0].id + ' to ' + g.parts[g.parts.length - 1].id)), d.old.length ? h('button', { class: 'btn small', onclick: function () { V.undo(U, P) } }, icon('undo'), 'Undo last reply') : null),
      BUSY[g.id] ? h('div', null, h('div', { class: 'muted', style: { margin: '10px 0' } }, BUSY[g.id]), h('div', { class: 'progress' }, h('i', { style: { width: '65%' } }))) : h('div', { class: 'ink-steps' },
        step(1, 'Copy the prompt', g.pair ? 'One prompt for both videos: the long and the short get the same people, places and things.' : 'One prompt holds everything: the rules, the lists, your library and the words with their times.', h('button', { class: 'btn' + (!waiting && !need_ && s.done < s.all ? ' primary' : ''), onclick: function () { V.copy(U, P, g) } }, icon('copy'), 'Copy prompt ' + g.id)),
        step(2, 'Paste the reply', g.pair ? 'The app puts each scene in its video, looks at every shot and tells you what is wrong.' : 'The app plays the form, looks at every shot and tells you what is wrong.', h('button', { class: 'btn' + (waiting ? ' primary' : ''), onclick: function () { V.paste(U, P, g) } }, icon('paste'), 'Paste reply ' + g.id)),
        f && f.problems ? step(3, need_ ? 'This must be repaired' : 'Done: go on', need_ ? 'The repair prompt holds the form and the list below.' : s.looks ? 'Nothing must be repaired. ' + plural(s.looks, 'small idea') + ' below, only if you want.' : 'Nothing to repair.', h('button', { class: 'btn' + (need_ ? ' primary' : ''), onclick: function () { V.copy(U, P, g, true) } }, icon('copy'), need_ ? 'Copy repair prompt' : 'Copy polish prompt')) : null),
      f && f.problems && !BUSY[g.id] ? h('div', null, note, h('div', { class: 'ws-k', style: { margin: '12px 0 6px' } }, h('span', null, 'What the checks found')), problems(U, f.problems)) : null,
      f && f.reused && f.reused.length ? h('div', { class: 't-ok', style: { fontSize: '12.5px', marginTop: '8px' } }, 'Reused from your library: ' + f.reused.join(', ') + '.') : null);
    var done = I.ready(P), was = duo && I.data(duo.L).pair && I.data(duo.L).pair.was, wait = !duo && U.pair && U.pair();
    var lead = duo ? plural(G.length, 'prompt') + ' for both videos' + (was ? ', ' + was + ' made before' : '') : plural(G.length, 'prompt') + ' for ' + plural(U.parts().length, 'part');
    return h('div', { class: 'page fit' }, U.pageHead(3, 'The film form', 'The model fills in who, where, what and which camera. The app draws it.', h('button', { class: 'btn', onclick: function () { V.library(U, P) } }, 'Library')),
      h('div', { class: 'cols fitcols fill ink-cols' }, h('div', { class: 'panel scrollbox', 'data-keep': 'inkrows' }, h('div', { class: 'ws-k', style: { marginBottom: '8px' } }, h('span', null, lead)), wait ? h('div', { class: 'warnline', style: { marginBottom: '8px' } }, h('div', null, 'The ' + wait.format + ' video is not split into parts yet, so these prompts are only for the ' + P.format + ' one. '), h('button', { class: 'btn small', style: { marginTop: '6px' }, onclick: function () { U.go(wait.id + '/audio') } }, 'Add the ' + wait.format + ' voice')) : null, rows), h('div', { class: 'scrollbox', 'data-keep': 'inkbox' }, box)),
      U.nextBar({ label: 'Script & audio', go: 'audio' }, done ? { label: 'Next: Check the pictures', go: 'pick' } : { label: 'Next: Check the pictures', go: 'pick' }));
  };

  /* ---------- the last look before the MP4: is the film ready? ---------- */
  V.gate = function (U, P, close) {
    var h = U.h, box = h('div', { class: 'fieldgroup ink-gate' }), pid = P.id;
    function show() {
      box.textContent = ''; box.appendChild(h('div', { class: 'muted' }, 'Looking at the whole film once more…')); box.appendChild(h('div', { class: 'progress' }, h('i', { style: { width: '55%' } })));
      I.gate(P).then(function (g) {
        box.textContent = ''; if (!g.list.length) { box.appendChild(h('div', { class: 't-ok' }, 'Checked: the film is ready.' + (g.could ? ' ' + plural(g.could, 'small idea') + ' on the film form, only if you want.' : ''))); return }
        box.appendChild(h('b', { class: 't-warn' }, plural(g.list.length, 'thing') + ' must be repaired first'));
        box.appendChild(h('ul', { class: 'muted', style: { margin: '6px 0 10px', paddingLeft: '18px', maxHeight: '150px', overflow: 'auto' } }, g.list.slice(0, 12).map(function (q) { return h('li', null, h('b', null, q.where + ': '), q.msg) }), g.list.length > 12 ? h('li', null, 'Showing 12 of ' + g.list.length) : null));
        var b = h('button', { class: 'btn primary', onclick: function () { b.disabled = true; b.textContent = 'Repairing…'; I.liftAll(P).then(function (r) { if (!r.done) { b.textContent = 'Nothing more to repair here'; U.toast('The app cannot repair these by itself. Open the film form and copy the repair prompt.', 'warn', 9000); return } return U.save(true).then(function () { U.toast('The app improved ' + plural(r.done, 'scene') + '.' + (r.left.length ? ' ' + plural(r.left.length, 'thing') + ' left.' : ' The film is ready now.') + ' Undo is on the film form.', 'ok', 8000); if (U.current() === pid) U.render(); show() }) }).catch(bad) } }, 'Let the app repair it');
        box.appendChild(h('div', { class: 'row', style: { gap: '8px' } }, b, h('button', { class: 'btn', onclick: function () { close(); U.go(pid + '/prompts') } }, 'Open the film form')));
        box.appendChild(h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '8px' } }, 'You can still make the video as it is.'));
      }).catch(bad);
    }
    function bad(e) { box.textContent = ''; box.appendChild(h('div', { class: 't-bad' }, 'The quality check could not run: ' + (e && e.message || e) + ' The video can still be made.')) }
    show(); return box;
  };

  /* ---------- page 4: one picture of every shot ---------- */
  var SHOW = 'all';
  V.picturesPage = function (U, P) {
    var h = U.h, duo = V.duo(U, P), vids = duo ? [duo.L, duo.S].filter(function (Q) { return SHOW === 'all' || Q.format === SHOW }) : [P], pid = P.id, holder = h('div', { class: 'scrollbox ink-pics', 'data-keep': 'inkpics' }), queue = [];
    var any = (duo ? [duo.L, duo.S] : [P]).some(function (Q) { var d = I.data(Q); return window.AUDIO.plan(Q).parts.some(function (p) { return d.scenes[p.id] }) });
    if (!any) holder.appendChild(h('div', { class: 'card' }, h('h2', null, 'No pictures yet'), h('p', { class: 'muted' }, 'Paste the first film form in stage 3. Then every shot shows here.'), h('button', { class: 'btn primary', onclick: function () { U.go(P.id + '/prompts') } }, 'Go to The film form')));
    vids.forEach(function (Q) {
      var d = I.data(Q), parts = window.AUDIO.plan(Q).parts, UQ = forV(U, Q, P), who = duo ? (Q.format === 'long' ? 'Long · ' : 'Short · ') : '';
      if (duo && any) holder.appendChild(h('div', { class: 'ink-vh' }, h('b', null, Q.format === 'long' ? 'The long video' : 'The short'), h('span', { class: 'muted' }, parts.filter(function (p) { return d.scenes[p.id] }).length + ' of ' + plural(parts.length, 'part') + ' made')));
      parts.forEach(function (p) {
        if (!d.scenes[p.id]) { if (any) holder.appendChild(h('div', { class: 'ink-part muted' }, who + 'Part ' + p.id + ' has no form yet.')); return }
        var g = I.groups(Q).filter(function (x) { return x.parts.some(function (q) { return q.id === p.id }) })[0], probs = I.partNotes(Q, p.id), strip = h('div', { class: 'ink-strip' + (Q.format === 'long' ? '' : ' tall') });
        holder.appendChild(h('div', { class: 'ink-part' }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('div', { style: { minWidth: 0, flex: 1 } }, h('b', null, who + 'Part ' + p.id), h('span', { class: 'muted' }, '  ' + U.fmtT(p.start) + ' – ' + U.fmtT(p.end) + '  “' + p.text.slice(0, 130) + (p.text.length > 130 ? '…' : '') + '”')), probs.length ? h('span', { class: probs.some(function (q) { return q.level === 'FIX' }) ? 't-bad' : 't-warn' }, plural(probs.length, 'note')) : h('span', { class: 't-ok' }, 'Checked')), strip, probs.length ? problems(U, probs) : null,
          h('div', { class: 'row', style: { marginTop: '8px' } }, h('button', { class: 'btn small', onclick: function () { V.change(UQ, Q, g, p) } }, U.icon('spark'), 'Change this part'))));
        function paint(list) { strip.innerHTML = ''; list.forEach(function (x) { strip.appendChild(h('figure', null, x.svg ? h('img', { src: V.jpg(x.svg), alt: who + 'Part ' + p.id + ' at ' + x.a.toFixed(1) + ' s' }) : h('div', { class: 'muted' }, 'no picture'), h('figcaption', { class: 'mono' }, (x.b - x.a).toFixed(1) + ' s · ' + x.size))) }) }
        var k = picKey(Q, p.id); if (PICS[k]) paint(PICS[k]); else { strip.appendChild(h('div', { class: 'ink-wait' }, 'Drawing the shots…')); queue.push(function () { if (U.current() !== pid || !strip.isConnected) return; return I.test(Q, [p.id], true).then(function (r) { PICS[k] = r.pics; if (strip.isConnected) paint(r.pics) }).catch(function (e) { if (strip.isConnected) strip.innerHTML = 'Could not draw: ' + (e.message || e) }) }) }
      });
    });
    setTimeout(function () { queue.reduce(function (pr, q) { return pr.then(q) }, Promise.resolve()) }, 60);
    var tabs = duo ? U.tabs([['all', 'Both videos'], ['long', 'Long'], ['short', 'Short']].map(function (x) { return { id: x[0], label: x[1] } }), SHOW, function (x) { SHOW = x; U.render() }) : null;
    return h('div', { class: 'page fit' }, U.pageHead(4, 'Check the pictures', duo ? 'One picture of every shot of both videos, with what the checks found.' : 'One picture of every shot, with what the checks found.', any ? h('button', { class: 'btn', onclick: function () { V.things(U, P) } }, U.icon('spark'), 'Improve things') : null, h('button', { class: 'btn', onclick: function () { V.library(U, P) } }, 'Library')), tabs, h('div', { class: 'fill', style: { minHeight: 0, display: 'flex', flexDirection: 'column' } }, holder), U.nextBar({ label: 'The film form', go: 'prompts' }, { label: 'Next: Sound', go: 'sound' }));
  };
  V.jpg = function (svg) { var m = /href="(data:image[^"]+)"/.exec(svg || ''); return m ? m[1] : '' };
  /* change one part: a note, a prompt, a reply */
  V.change = function (U, P, g, p) {
    var h = U.h, one = { id: g.id, parts: [p], some: true }, ta = h('textarea', { class: 'area', rows: '3', placeholder: 'What should be different? For example: closer to his face when he reads the letter.' }, NOTE[P.id + 'p' + p.id] || ''), rep = h('textarea', { class: 'area', rows: '5', placeholder: 'Paste the reply here.' }), close;
    ta.addEventListener('input', function () { NOTE[P.id + 'p' + p.id] = ta.value }); var notes = I.partNotes(P, p.id);
    close = U.modal({ title: 'Change part ' + p.id + (U.pair && U.pair() ? ' of the ' + P.format + ' video' : ''), body: h('div', null, h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, '1. What to change'), ta, h('button', { class: 'btn small', style: { marginTop: '8px' }, onclick: function () { var pr = notes; if (!ta.value.trim() && !pr.length) { U.toast('Write what should be different first.', 'warn'); return } U.copyText(I.fixPrompt(P, one, null, pr, ta.value.trim(), [p.id]), 'The prompt for part ' + p.id + ' is copied', 'Paste it into any chat, then paste the reply below.') } }, U.icon('copy'), 'Copy prompt')), h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, '2. The reply'), rep)),
      actions: [{ label: 'Check and use it', primary: true, do: function () { if (!rep.value.trim()) { U.toast('Paste the reply first.', 'warn'); return false } NOTE[P.id + 'p' + p.id] = ''; V.read(U, P, one, rep.value) } }] });
  };

  /* ---------- make one thing or one person look more real: pick, copy, paste, compare, keep ---------- */
  var CARD = {}, ASKED = {};
  function cardOf(P, u) { var d = I.data(P), k = u.kind + u.name + JSON.stringify(d[u.kind][u.name] || 0); if (!CARD[k]) CARD[k] = I.shot(u.kind, u.name, d[u.kind][u.name] ? JSON.parse(JSON.stringify(d[u.kind][u.name])) : undefined, 24, 240).catch(function () { delete CARD[k]; return '' }); return CARD[k] }
  /* the rows: a picture, the name, where it is used, Improve */
  V.thingRows = function (U, P, part) {
    var h = U.h, box = h('div', { class: 'ink-things' }, h('div', { class: 'muted', style: { fontSize: '12.5px' } }, 'Looking for the things and people…')), pid = P.id;
    I.lists().then(function (L) {
      var list = I.uses(P, L, part), all = I.uses(P, L), d = I.data(P); box.innerHTML = ''; if (!list.length) { box.appendChild(h('div', { class: 'muted', style: { fontSize: '12.5px' } }, 'Nothing here yet.')); return }
      list.forEach(function (u) { u = all.filter(function (x) { return x.kind === u.kind && x.name === u.name })[0] || u; var img = h('div', { class: 'ink-nopic' }), n = (d.better || {})[u.kind + ':' + u.name];
        box.appendChild(h('div', { class: 'ink-thing' }, img, h('div', { class: 'ink-ct' }, h('b', null, u.name), h('div', { class: n ? 't-ok' : 'muted' }, (u.kind === 'people' ? 'Person' : 'Thing') + ' · in ' + plural(u.parts.length, 'part') + (n ? ' · improved' : ''))), h('button', { class: 'btn small', onclick: function () { V.better(U, P, u) } }, U.icon('spark'), 'Improve')));
        u.img = img });
      list.reduce(function (pr, u0) { return pr.then(function () { var u = all.filter(function (x) { return x.kind === u0.kind && x.name === u0.name })[0] || u0; if (!box.isConnected || U.current() !== pid || !u.img) return; return cardOf(P, u).then(function (j) { if (j && u.img.parentNode) u.img.parentNode.replaceChild(h('img', { src: j, alt: u.name }), u.img) }) }) }, new Promise(function (r) { setTimeout(r, 60) }));
    }).catch(function (e) { box.innerHTML = ''; box.appendChild(h('div', { class: 't-bad', style: { fontSize: '12.5px' } }, e.message || String(e))) });
    return box;
  };
  var LISTW = null;
  V.things = function (U, P) { LISTW = U.modal({ title: 'Make things and people look more real', wide: true, body: h2(U, P), actions: [], onClose: function () { LISTW = null } }) };
  function h2(U, P) { return U.h('div', null, U.h('p', { class: 'muted', style: { margin: '0 0 10px', fontSize: '12.5px' } }, 'Pick one. The better version is used in every part of this video at once. The old one stays: Undo brings it back.'), U.h('div', { class: 'scroller ink-thingbox' }, V.thingRows(U, P))) }
  V.better = function (U, P, u) {
    var h = U.h, key = P.id + u.kind + u.name, A = ASKED[key] = ASKED[key] || { kinds: u.kind === 'people' ? ['face', 'clothes'] : ['shape', 'detail', 'material'], note: '', last: null }, body = h('div', { class: 'ink-better' }, h('div', { class: 'muted' }, 'Drawing it…')), pid = P.id, close, T, L, PIC;
    if (LISTW) LISTW();
    close = U.modal({ title: 'Improve: ' + u.name, wide: true, body: body, actions: [] });
    function two(pics, cap) { return h('figure', null, h('div', { class: 'ink-two' }, pics.map(function (j) { return j ? h('img', { src: j, alt: cap }) : h('div', { class: 'ink-nopic' }) })), h('figcaption', null, cap)) }
    Promise.all([I.lists(), I.lib()]).then(function (r) { L = r[0]; return I.thing(P, u) }).then(function (t) { T = t; return I.bothSides(u.kind, u.name, JSON.parse(JSON.stringify(t.def)), 420) }).then(function (p) { PIC = p; ask() }).catch(function (e) { body.innerHTML = ''; body.appendChild(h('div', { class: 't-bad' }, 'It could not be drawn: ' + (e.message || e))) });
    function ask(problems) {
      if (!body.isConnected) return; body.innerHTML = ''; var weak = (T.look && T.look.weak) || [];
      var note = h('textarea', { class: 'area', rows: '2', placeholder: u.kind === 'people' ? 'Your own wish (optional). For example: older, with tired eyes, a fisherman.' : 'Your own wish (optional). For example: an old farmhouse chair with a woven seat.' }, A.note), rep = h('textarea', { class: 'area', rows: '4', placeholder: 'Paste the whole reply here.' }); note.addEventListener('input', function () { A.note = note.value });
      var chips = h('div', { class: 'ws-types' }, I.MORE[u.kind].map(function (k) { var on = A.kinds.indexOf(k.id) >= 0; var b = h('button', { class: 'chip toggle' + (on ? ' on' : ''), title: k.hint, 'aria-pressed': String(on), onclick: function () { var i = A.kinds.indexOf(k.id); if (i >= 0) A.kinds.splice(i, 1); else A.kinds.push(k.id); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', String(i < 0)) } }, h('span', { class: 'tick' }, U.icon('check')), h('span', null, k.label)); return b }));
      body.appendChild(h('div', { class: 'ink-bcols' }, h('div', null, two(PIC, 'Now · used in ' + plural(u.parts.length, 'part')), weak.length ? h('div', { style: { marginTop: '10px' } }, h('span', { class: 'label' }, 'Weak points the app found'), h('ul', { class: 'rep-list' }, weak.map(function (w) { return h('li', null, w) }))) : h('div', { class: 't-ok', style: { fontSize: '12.5px', marginTop: '10px' } }, 'The app found no weak point. You can still ask for a change.')),
        h('div', null, problems ? h('div', { style: { marginBottom: '12px' } }, h('div', { class: 't-bad', style: { fontWeight: 600, fontSize: '13px', marginBottom: '6px' } }, 'The reply cannot be used yet. Your video is unchanged.'), problemList(U, problems)) : null,
          h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, '1. What to improve'), chips, h('div', { style: { marginTop: '10px' } }, note), h('button', { class: 'btn small' + (A.copied && !problems ? '' : ' primary'), style: { marginTop: '8px' }, onclick: function () { if (!A.kinds.length && !A.note.trim()) { U.toast('Pick what to improve, or write your wish.', 'warn'); return } if (!A.tag) { var d = I.data(P); d.tn = (d.tn || 0) + 1; A.tag = I.tagT(d.tn); U.save(true) } var tx = I.morePrompt(P, u, T, A.kinds, A.note.trim(), L, A.tag, A.last); A.copied = true; U.copyText(tx, 'Prompt ' + A.tag + ' is copied (' + U.fmtN(tx.length) + ' characters)', 'Paste it into any chat (Sonnet, DeepSeek or Qwen), then paste the reply below.') } }, U.icon('copy'), problems ? 'Copy repair prompt' : 'Copy prompt')),
          h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, '2. The reply'), rep, h('button', { class: 'btn small' + (A.copied ? ' primary' : ''), style: { marginTop: '8px' }, onclick: function () { check(rep.value) } }, U.icon('check'), 'Check and compare')))));
    }
    function check(text) {
      var r = I.moreParse(text, u); if (r.error) { U.toast(r.error, 'bad', 9000); return } body.innerHTML = ''; body.appendChild(h('div', null, h('div', { class: 'muted', style: { margin: '10px 0' } }, 'Building it, checking it, and looking at the parts that use it…'), h('div', { class: 'progress indeterminate' }, h('i'))));
      I.moreTry(P, u, T, r.now, A.kinds).then(function (res) { if (!res.ok) { A.last = res.problems.filter(function (q) { return q.level === 'FIX' }).slice(0, 20); ask(A.last); return } A.last = null; return I.bothSides(u.kind, u.name, JSON.parse(JSON.stringify(res.def)), 420).then(function (pics) { compare(res, pics) }) }).catch(function (e) { ask(); U.toast('It could not be checked: ' + (e.message || e), 'bad', 9000) });
    }
    function compare(res, pics) {
      if (!body.isConnected) return; body.innerHTML = ''; var info = res.was && res.now ? h('div', { class: 'muted', style: { fontSize: '12.5px', margin: '10px 0' } }, 'Before: ' + plural(res.was.n, 'piece') + ', ' + plural(res.was.cols, 'material') + '. After: ' + plural(res.now.n, 'piece') + ', ' + plural(res.now.cols, 'material') + '. Every part that uses it was checked.') : h('div', { class: 'muted', style: { fontSize: '12.5px', margin: '10px 0' } }, 'Every part with this person was checked.');
      body.appendChild(h('div', null, h('div', { class: 'ink-ba' }, two(PIC, 'Before'), two(pics, 'After')), info, res.problems.length ? problemList(U, res.problems) : h('div', { class: 't-ok', style: { fontSize: '13px' } }, 'Every check passed.'),
        h('div', { class: 'row', style: { marginTop: '14px', gap: '8px', justifyContent: 'flex-end' } }, h('button', { class: 'btn quiet', onclick: function () { ask() } }, 'Try again'), h('button', { class: 'btn', onclick: function () { close(); U.toast('The old ' + u.name + ' stays. Nothing was changed.', 'info') } }, 'Keep the old one'), h('button', { class: 'btn primary', onclick: function () { keep(res) } }, U.icon('check'), 'Use the new one'))));
    }
    function keep(res) { I.moreKeep(P, u, res.def).then(function (lib) { return alsoTwin(U, P, u, res.def).then(function () { return lib }) }).then(function (lib) { delete ASKED[key]; PICS = {}; return U.save(true).then(function () { close(); if (U.current() === pid) U.render(); U.toast('The new ' + u.name + ' is in ' + plural(u.parts.length, 'part') + ' of the video.' + (lib ? ' It is saved to the library too.' : ''), 'ok', 9000, { label: 'Undo', do: function () { V.undo(U, P) } }) }) }).catch(gone(U)) }
  };
  /* one story, one look: the better version goes into the other video of the pair too */
  function alsoTwin(U, P, u, def) {
    var t = U.pair && U.pair(); if (!t || !t.ink || !Object.keys(I.data(t).scenes).length) return Promise.resolve();
    var d = I.data(t), at = Date.now(), mine = I.data(P).old.slice(-1)[0]; if (u.kind === 'people' && !d.people[u.name]) return Promise.resolve();
    keepOld(d, 'better: ' + u.name, at); if (mine) { mine.pair = true; mine.at = at } d[u.kind][u.name] = JSON.parse(JSON.stringify(def)); d.at = at; return window.STORE.put(t);
  }
  function problemList(U, l) { return problems(U, l) }

  /* ---------- the library window ---------- */
  V.library = function (U, P) {
    var h = U.h, body = h('div'), q = '', close, NAMES = { people: 'People', props: 'Things', places: 'Places' };
    function paint() {
      Promise.all([q ? I.search(q, LTAB) : I.lib().then(function (L) { return L[LTAB].slice().reverse() }), I.lib()]).then(function (r) {
        var list = q ? r[0].filter(function (x) { return x.score > 0 || (x.name + ' ' + x.tags).toLowerCase().indexOf(q.toLowerCase()) >= 0 }) : r[0]; body.innerHTML = '';
        var inp = h('input', { class: 'input', placeholder: 'Search the library', value: q }); inp.addEventListener('input', function () { q = inp.value; clearTimeout(V.t_); V.t_ = setTimeout(function () { paint(); setTimeout(function () { var i2 = body.querySelector('input'); if (i2) { i2.focus(); i2.setSelectionRange(q.length, q.length) } }, 30) }, 260) });
        body.appendChild(U.tabs(I.KINDS.map(function (k) { return { id: k, label: NAMES[k], count: String(r[1][k].length) } }), LTAB, function (k) { LTAB = k; paint() })); body.appendChild(h('div', { style: { margin: '10px 0' } }, inp));
        body.appendChild(list.length ? h('div', { class: 'ink-lib scroller' }, list.map(function (x) { return h('div', { class: 'glass ink-card' }, x.pic ? h('img', { src: x.pic, alt: x.name }) : h('div', { class: 'ink-nopic' }), h('div', { class: 'ink-ct' }, h('b', null, x.name), h('div', { class: 'muted' }, 'Passed the checks · ' + (x.video || 'a video')), h('button', { class: 'btn small', onclick: function () { var k = LTAB; I.drop(k, x.id).then(function (old) { paint(); U.toast('"' + x.name + '" is out of the library. Videos that use it keep it.', 'ok', 8000, { label: 'Undo', do: function () { I.putBack(k, old).then(paint) } }) }) } }, 'Remove'))) }))
          : h('p', { class: 'muted', style: { padding: '14px 0' } }, q ? 'Nothing found for "' + q + '".' : 'Empty so far. New ' + NAMES[LTAB].toLowerCase() + ' that pass the checks are saved here by themselves, and the next prompt tells the model to use them.'));
        body.appendChild(h('p', { class: 'muted', style: { fontSize: '12px', marginTop: '10px' } }, 'The style also brings its own starter set: 16 person types, 30 things and 8 places.'));
      });
    }
    close = U.modal({ title: 'Living Ink library', body: body, actions: [] }); paint(); return close;
  };
})();
