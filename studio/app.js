/* NYENZ AUTO-EDIT — Studio (the redesigned app).
   Stage 1: Home, 1 Style, 2 Script & audio. Stages 3–7 are shown but not built yet. */
(function () {
  'use strict';
  var S = window.STORE, AU = window.AUDIO, ST = window.STYLES;

  /* ================= small helpers ================= */
  function h(tag, props) {
    var el = document.createElement(tag), kids = Array.prototype.slice.call(arguments, 2);
    if (props) Object.keys(props).forEach(function (k) {
      var v = props[k]; if (v == null || v === false) return;
      if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
    });
    (function add(list) { list.forEach(function (c) { if (c == null || c === false) return; if (Array.isArray(c)) add(c); else el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c))) }) })(kids);
    return el;
  }
  var ICONS = { x: '<path d="M6 6l12 12M18 6L6 18"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
    loop: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>', play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M7 4h4v16H7zM14 4h4v16h-4z"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', wave: '<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10M21 12h0"/>',
    split: '<path d="M12 3v18M5 8l-3 4 3 4M19 8l3 4-3 4"/>', check: '<path d="M5 12l4 4 10-10"/>', chev: '<path d="M9 6l6 6-6 6"/>', download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', prev: '<path d="M18 5L8 12l10 7z"/><path d="M6 5v14"/>', next: '<path d="M6 5l10 7-10 7z"/><path d="M18 5v14"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', paste: '<path d="M9 4h6v3H9z"/><path d="M7 5H5v16h14V5h-2"/>', image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>', spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>', redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>', film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>', install: '<path d="M12 3v12M7 10l5 5 5-5"/><rect x="3" y="17" width="18" height="4" rx="1"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
  };
  function icon(n, cls) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic ' + (cls || '')); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.innerHTML = ICONS[n] || ''; return s }
  /* the app logo (Ink N), drawn inline so it can never show an old cached picture */
  function logo() {
    var w = h('span', { class: 'logo', 'aria-hidden': 'true' });
    w.innerHTML = '<svg viewBox="0 0 120 120"><defs><linearGradient id="lgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26262a"/><stop offset="1" stop-color="#101012"/></linearGradient></defs>' +
      '<rect width="120" height="120" rx="28" fill="url(#lgA)"/><rect x="1" y="1" width="118" height="118" rx="27" fill="none" stroke="rgba(236,230,216,.18)"/>' +
      '<path d="M34 88 V32 h10 l32 40 V32 h10 v56 h-10 L44 48 v40z" fill="#ECE6D8"/><path d="M30 96 C52 80 70 56 92 26 C96 22 100 24 98 30 C82 60 62 84 38 100 C32 104 26 100 30 96Z" fill="#C8202B"/>' +
      '<circle cx="96" cy="94" r="5" fill="#C8202B"/><circle cx="86" cy="102" r="2.6" fill="#C8202B"/></svg>';
    return w;
  }
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true }
  function fmtT(t) { t = Math.max(0, t || 0); var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1) }
  function fmtLen(t) { t = Math.round(t || 0); var m = Math.floor(t / 60), s = t % 60; return m ? m + ' min ' + s + ' s' : s + ' s' }
  function ago(ms) { var d = (Date.now() - ms) / 1000; if (d < 60) return 'just now'; if (d < 3600) return Math.floor(d / 60) + ' min ago'; if (d < 86400) return Math.floor(d / 3600) + ' h ago'; return Math.floor(d / 86400) + ' days ago' }
  function words(t) { return window.TIMING.words(t || '') }

  /* ================= shared components ================= */
  var TOASTS = h('div', { class: 'toasts' });
  function toast(msg, kind, ms, action) {
    var t = h('div', { class: 'toast ' + (kind || '') }, h('div', null, msg),
      action ? h('button', { class: 'act', onclick: function () { t.remove(); action.do() } }, action.label) : null,
      h('button', { class: 'x', 'aria-label': 'Close', onclick: function () { t.remove() } }, '×'));
    TOASTS.appendChild(t); setTimeout(function () { t.remove() }, ms || 4200);
    return t;
  }
  var MENU = null;
  function closeMenu() { if (MENU) { MENU.remove(); MENU = null } }
  function menu(anchor, items) {
    closeMenu();
    var m = h('div', { class: 'menu' }, items.map(function (it) { return it === '-' ? h('div', { class: 'sep' }) : h('button', { class: it.danger ? 'danger' : '', onclick: function (e) { e.stopPropagation(); closeMenu(); it.do() } }, it.icon ? icon(it.icon) : null, it.label) }));
    document.body.appendChild(m); MENU = m;
    var r = anchor.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight, W = innerWidth, H = innerHeight;
    var left = Math.min(Math.max(8, r.right - mw), W - mw - 8), top = r.bottom + 6; if (top + mh > H - 8) top = Math.max(8, r.top - mh - 6); // never cut off: open where there is room
    m.style.left = left + 'px'; m.style.top = top + 'px';
  }
  document.addEventListener('click', closeMenu); window.addEventListener('resize', closeMenu);
  function modal(o) {
    var v = h('div', { class: 'veil', onclick: function (e) { if (e.target === v) close() } }), close = function () { v.remove(); document.removeEventListener('keydown', esc); if (o.onClose) try { o.onClose() } catch (e) { } }, esc = function (e) { if (e.key === 'Escape') close() };
    var box = h('div', { class: 'modal' + (o.wide ? ' wide' : ''), role: 'dialog' }, h('button', { class: 'x', 'aria-label': 'Close', onclick: close }, '×'), h('h3', null, o.title), o.body, h('div', { class: 'acts' }, (o.actions || []).map(function (a) { return h('button', { class: 'btn ' + (a.primary ? 'primary' : '') + (a.danger ? ' danger' : ''), onclick: function () { var r = a.do && a.do(); if (r !== false) close() } }, a.label) })));
    v.appendChild(box); document.body.appendChild(v); document.addEventListener('keydown', esc);
    var f = box.querySelector('input'); if (f) setTimeout(function () { f.focus(); f.select() }, 30);
    return close;
  }
  function tabs(list, cur, onPick) { return h('div', { class: 'tabs noscroll', role: 'tablist' }, list.map(function (t) { return h('button', { class: t.id === cur ? 'on' : '', role: 'tab', onclick: function () { onPick(t.id) } }, t.label, t.count != null ? h('span', { class: 'count' }, t.count) : null) })) }
  function seg(list, cur, onPick) { return h('div', { class: 'seg' }, list.map(function (t) { return h('button', { class: t.id === cur ? 'on' : '', onclick: function () { onPick(t.id) } }, t.icon || null, t.label) })) }
  function chip(v, k, kind, title) { return h('span', { class: 'chip ' + (kind || ''), title: title || '' }, h('b', null, v), h('span', null, k)) }
  function stat(v, k, kind) { return h('div', { class: 'stat ' + (kind || '') }, h('div', { class: 'v' }, v), h('div', { class: 'k' }, k)) }
  function art(id) { return h('div', { class: 'art ' + id }) }

  /* ================= state ================= */
  var STAGES = [
    { id: 'style', t: 'Style', s: 'Pick the look' },
    { id: 'audio', t: 'Script & audio', s: 'Timing and parts' },
    { id: 'prompts', t: 'Prompts', s: 'Plan, assets, scenes' },
    { id: 'pick', t: 'Pick the best', s: 'A/B and the critic' },
    { id: 'sound', t: 'Sound', s: 'Music and effects' },
    { id: 'export', t: 'Watch & improve', s: 'Improve and the MP4' },
    { id: 'thumbs', t: 'Thumbnails & upload', s: 'Thumbnail, YouTube' }
  ];
  var ALL = [], P = null, STAGE = 'style', HOMETAB = 'videos', AUDIOTAB = 'inputs', SELPART = 0, SELWORD = -1, PREVIEW = null, INSTALL = null;
  var AUDIOEL = new Audio(), AUDIOURL = '', PLAYEND = null, RAF = 0, BUSY = false, PROG = { msg: '', f: null };
  var root, topEl, sideEl, mainEl, saveEl, folderChip;

  /* saving: debounced, with a visible state */
  var saveTimer = 0;
  /* a pending save is written at once when the page is closed or hidden, so a quick close never loses the last change */
  var SAVEPEND = false;
  function flushSave() { if (SAVEPEND && P) { clearTimeout(saveTimer); SAVEPEND = false; S.put(P).catch(function () { }) } }
  window.addEventListener('pagehide', flushSave); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flushSave() });
  function save(now) {
    if (!P) return Promise.resolve();
    saveEl.textContent = 'Saving…'; saveEl.className = 'save-state';
    clearTimeout(saveTimer); SAVEPEND = true;
    return new Promise(function (res) {
      saveTimer = setTimeout(function () {
        SAVEPEND = false;
        S.put(P).then(function () { saveEl.textContent = 'Saved'; saveEl.className = 'save-state ok'; ALL = ALL.filter(function (x) { return x.id !== P.id }).concat([P]); res() })
          .catch(function (e) { saveEl.textContent = 'Not saved'; saveEl.className = 'save-state'; toast('Could not save: ' + (e && e.message || e) + '. Your work is still on screen; try again.', 'bad', 8000); res() });
      }, now ? 0 : 400);
    });
  }

  /* refresh: first everything is saved, then the same page opens again. Never in the middle of making or sending a video without asking */
  function refreshApp(sure) {
    if (!sure && (BUSY || VJOB || YTBUSY)) { toast('A video or sound is being made right now. Refreshing stops it.', 'warn', 9000, { label: 'Refresh anyway', do: function () { refreshApp(true) } }); return }
    clearTimeout(saveTimer); SAVEPEND = false; BUSY = false; VJOB = null; saveEl.textContent = 'Saving…';
    (P ? S.put(P) : Promise.resolve()).then(function () { location.reload() }, function (e) { saveEl.textContent = 'Not saved'; toast('Not refreshed, because your last change could not be saved: ' + (e && e.message || e), 'bad', 9000) });
  }

  /* ================= frame ================= */
  function frame() {
    saveEl = h('span', { class: 'save-state' });
    folderChip = h('button', { class: 'chip', onclick: folderAction });
    var installBtn = h('button', { class: 'chip', style: { display: 'none' }, onclick: function () { if (INSTALL) { INSTALL.prompt(); INSTALL.userChoice.then(function () { INSTALL = null; installBtn.style.display = 'none' }) } } }, icon('install'), h('span', { class: 'lbl' }, 'Install app'));
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); INSTALL = e; if (!standalone()) installBtn.style.display = '' });
    window.addEventListener('appinstalled', function () { INSTALL = null; installBtn.style.display = 'none'; toast('Installed. Nyenz Auto-Edit now has its own window and icon.', 'ok') });
    topEl = h('header', { class: 'top' },
      h('div', { class: 'brand', onclick: function () { go('') }, title: 'Home' }, logo(), h('span', null, 'Nyenz Auto-Edit')),
      h('div', { class: 'crumb', id: 'crumb' }), h('div', { class: 'grow' }), saveEl, installBtn, h('button', { class: 'chip', title: 'Save and load this page again', 'aria-label': 'Refresh', onclick: function () { refreshApp(false) } }, icon('loop'), h('span', { class: 'lbl' }, 'Refresh')), h('button', { class: 'chip', title: 'Settings: keys, folders and motion', onclick: settings }, icon('gear'), h('span', { class: 'lbl' }, 'Settings')), folderChip);
    sideEl = h('nav', { class: 'side' });
    mainEl = h('main', { class: 'main' });
    root = h('div', { class: 'app' }, topEl, sideEl, mainEl);
    document.body.appendChild(root); document.body.appendChild(TOASTS);
    paintFolder();
  }
  function paintFolder() {
    var f = S.folder(); folderChip.innerHTML = '';
    if (f.state === 'unsupported') { folderChip.style.display = 'none'; return }
    folderChip.className = 'chip ' + (f.state === 'ok' ? 'ok' : 'warn');
    folderChip.appendChild(icon('folder'));
    folderChip.appendChild(h('span', { class: 'lbl' }, f.state === 'ok' ? 'Backup: ' + f.name : f.state === 'ask' ? 'Reconnect backup folder' : 'Pick a backup folder'));
    folderChip.title = f.state === 'ok' ? 'Every project is also saved in this folder on your PC.' : 'Pick a folder on your PC. Every project is copied there, so nothing is lost if the browser is cleared.';
  }
  function folderAction() {
    var f = S.folder();
    var job = f.state === 'ask' ? S.reconnect() : S.pickFolder();
    job.then(function (r) { paintFolder(); if (r && r.state === 'ok') toast('Backup folder ready: every project is now also saved in "' + r.name + '".', 'ok') })
      .catch(function (e) { if (e && e.name === 'AbortError') return; toast('Could not use that folder. Pick another one.', 'bad') });
  }
  function sidebar() {
    sideEl.innerHTML = '';
    if (!P) {
      sideEl.appendChild(h('div', { class: 'cap' }, 'Home'));
      sideEl.appendChild(h('div', { class: 'stage on' }, h('span', { class: 'n' }, icon('wave')), h('span', { class: 'l' }, h('span', { class: 't' }, 'Your videos'), h('span', { class: 's' }, (function () { var L = ALL.filter(function (p) { return !p.trashed }), n = projects(L).length; return n === L.length ? n + ' saved' : plural(n, 'project') + ', ' + plural(L.length, 'video') })()))));
      sideEl.appendChild(h('div', { class: 'foot' }, h('div', null, 'Old app: ', h('a', { href: 'legacy.html', style: { color: 'var(--gold)' } }, 'open it here')), h('div', { class: 'mono', style: { marginTop: '6px', fontSize: '10.5px' } }, 'Version ' + (window.APP_VERSION || ''))));
      return;
    }
    sideEl.appendChild(h('div', { class: 'cap' }, 'Stages'));
    STAGES.forEach(function (s, i) {
      var done = stageDone(s.id), nm = inkOn() && s.id === 'prompts' ? { t: 'The film form', s: 'Who, where, which camera' } : inkOn() && s.id === 'pick' ? { t: 'Check the pictures', s: 'One of every shot' } : s.id === 'pick' ? stageNames() : s;
      sideEl.appendChild(h('div', { class: 'stage' + (s.id === STAGE ? ' on' : '') + (s.locked ? ' locked' : '') + (done ? ' done' : ''), title: s.locked ? 'Coming next' : '', onclick: function () { if (!s.locked) go(P.id + '/' + s.id) } },
        h('span', { class: 'n' }, s.locked ? icon('lock') : done ? icon('check') : String(i + 1)), h('span', { class: 'l' }, h('span', { class: 't' }, nm.t), h('span', { class: 's' }, s.locked ? 'Coming next' : s.id === 'style' && done ? window.styleById(P.style).name + ' · done' : s.id === 'audio' && !done && (P.script || '').trim() ? (P.audio ? 'Ready to listen' : 'Script ready · add the voice') : nm.s))));
    });
    sideEl.appendChild(h('div', { class: 'foot' }, h('div', null, 'Style: ', h('b', null, window.styleById(P.style).name)), h('div', null, pairOf() ? 'A long video and a short' : P.format === 'long' ? 'Long video, 16:9' : 'Short, 9:16'), twinOf(P) && !pairOf() ? h('div', null, 'Twin: ', h('b', null, twinOf(P).name)) : null));
  }
  function inkOn() { return !!(window.INK && window.INK.on(P)) }
  /* what the Living Ink pages borrow from the app */
  var UI = { h: h, icon: function (n) { return icon(n) }, toast: function () { return toast.apply(null, arguments) }, modal: function (o) { return modal(o) }, tabs: function () { return tabs.apply(null, arguments) }, copyText: function () { return copyText.apply(null, arguments) }, fmtN: function (n) { return fmtN(n) }, fmtT: function (t) { return fmtT(t) }, save: function (n) { return save(n) }, render: function () { render() }, go: function (p) { go(p) }, current: function () { return P ? P.id : null }, twin: function () { return twinOf(P) }, pair: function () { return pairOf() }, parts: function () { return AU.plan(P).parts }, pageHead: function () { return pageHead.apply(null, arguments) }, nextBar: function (a, b) { return nextBar(a, b) } };
  function stageDone(id) {
    if (id === 'style') return !!P.styleChosen;
    if (id === 'audio') return !!(P.timing && P.timing.words && P.timing.words.length);
    var L = [], two = id === 'prompts' || id === 'pick' ? both() : [P]; if (two.every(function (p) { return p.jobs && window.JOBS.list(p).length > 1 })) two.forEach(function (p) { L = L.concat(window.JOBS.list(p)) });
    if (inkOn() && (id === 'prompts' || id === 'pick')) return both().every(function (p) { return split(p) && window.INK.ready(p) });
    if (id === 'prompts') return L.length > 1 && L.every(function (j) { return j.A || j.B });
    if (id === 'pick') return L.length > 1 && L.every(function (j) { return window.JOBS.picked(j) });
    if (id === 'sound') return !!(P.sound && (P.sound.music || (P.sound.cues || []).length));
    if (id === 'thumbs') return !!(P.thumbs && P.thumbs.concepts && P.thumbs.concepts.length);
    if (id === 'export') return !!P.exported;
    return false;
  }
  function crumb() {
    var c = document.getElementById('crumb'); c.innerHTML = '';
    if (P) c.appendChild(h('span', null, h('a', { onclick: function () { go('') } }, 'Your videos'), '  /  ', h('b', { title: 'Rename', onclick: function () { rename(P) } }, twinOf(P) ? baseName(P) : P.name), twinOf(P) ? h('span', { class: 'muted' }, '  ' + VN(P)) : null));
  }

  /* ================= routing ================= */
  function go(path) { if (location.hash.slice(2) === path) route(); else location.hash = '#/' + path }
  function setP(p) { flushSave(); closeMaster(); SD.stop(); UNDO = []; CURKEY = ''; P = p; SELPART = 0; SELWORD = -1; AUDIOTAB = p.timing ? 'parts' : 'inputs'; PREVIEW = p.style; loadAudio(); refreshShared(); loadVideos(p.id) }
  function route() {
    stopAudio(); SD.stop(); WATCH.on = false; SPLAY.on = false;
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    if (!parts[0]) { closeMaster(); SD.stop(); P = null; render(); return }
    var id = parts[0], stage = parts[1] || 'style';
    PICKVIEW = stage === 'pick' && parts[2] ? decodeURIComponent(parts[2]) : null;
    var have = ALL.filter(function (x) { return x.id === id })[0];
    var load = have ? Promise.resolve(have) : S.get(id);
    load.then(function (p) {
      if (!p) { toast('That video was not found. It may have been deleted.', 'warn'); go(''); return }
      if (!P || P.id !== p.id) setP(p);
      STAGE = STAGES.some(function (s) { return s.id === stage && !s.locked }) ? stage : 'style';
      if (PICKVIEW && !(p.jobs && p.jobs[PICKVIEW])) PICKVIEW = null;
      render();
    });
  }
  function render() {
    PLAYBTNS = []; PLAYERUI = null;
    if (P && fixPair(P)) toast('This pair had two ' + (P.format === 'long' ? 'short' : 'long') + ' videos by mistake. Put right: "' + P.name + '" is the ' + P.format + ' one.', 'info', 9000);
    sidebar(); crumb();
    var keep = {}; mainEl.querySelectorAll('[data-keep]').forEach(function (el) { keep[el.getAttribute('data-keep')] = el.scrollTop });
    mainEl.innerHTML = ''; mainEl.scrollTop = 0;
    if (!P) { saveEl.textContent = ''; mainEl.appendChild(home()); return }
    if (!saveEl.textContent) { saveEl.textContent = 'Saved'; saveEl.className = 'save-state ok' }
    var pages = { style: stylePage, audio: audioPage, prompts: promptsPage, pick: pickPage, sound: soundPage, thumbs: thumbsPage, export: exportPage };
    mainEl.appendChild((pages[STAGE] || stylePage)()); paintVideo();
    mainEl.querySelectorAll('[data-keep]').forEach(function (el) { var k = el.getAttribute('data-keep'); if (keep[k] != null) el.scrollTop = keep[k]; else if (SCROLLS[k] != null) el.scrollTop = SCROLLS[k] });
    var cur = mainEl.querySelector('[data-keep] .cm-cur'); if (cur) { var box = cur.closest('[data-keep]'), top = cur.offsetTop - box.offsetTop; if (top < box.scrollTop || top + cur.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = Math.max(0, top - box.clientHeight / 3) }
  }
  var SCROLLS = {};

  /* ================= home ================= */
  function home() {
    var live = ALL.filter(function (p) { return !p.trashed }), bin = ALL.filter(function (p) { return p.trashed });
    var list = HOMETAB === 'trash' ? bin : live;
    var pg = h('div', { class: 'page' },
      h('div', { class: 'titlebar' }, h('div', null, h('h1', null, 'Your videos'), h('p', null, 'Every video keeps its style, script, audio and parts. Nothing is lost.')), h('div', { class: 'grow' }),
        h('button', { class: 'btn primary', onclick: newVideo }, icon('plus'), 'New video')),
      tabs([{ id: 'videos', label: projects(live).length === live.length ? 'Videos' : 'Projects', count: projects(live).length }, { id: 'trash', label: 'Trash', count: bin.length }], HOMETAB, function (t) { HOMETAB = t; render() }));
    var grid = h('div', { class: 'grid tabpane' });
    if (HOMETAB === 'videos') grid.appendChild(h('div', { class: 'newcard', onclick: newVideo }, h('div', null, h('div', { class: 'plus' }, icon('plus')), h('div', { style: { fontWeight: 600 } }, 'New video'), h('div', { class: 'muted', style: { fontSize: '12px' } }, 'Pick a style, add the script and audio'))));
    var trash = HOMETAB === 'trash';
    function openV(p) { go(p.id + '/' + (p.styleChosen ? 'audio' : 'style')) }
    function bin1(v, what) { v.forEach(function (p) { p.trashed = true }); Promise.all(v.map(function (p) { return S.put(p) })).then(function () { toast('"' + what + '" moved to Trash. You can restore it there.', 'warn', 8000, { label: 'Undo', do: function () { v.forEach(function (p) { p.trashed = false }); Promise.all(v.map(function (p) { return S.put(p) })).then(render) } }); render() }) }
    (trash ? list.map(function (p) { return [p] }) : projects(list)).forEach(function (v, i) {
      var last = v.slice().sort(function (a, b) { return (b.updated || 0) - (a.updated || 0) })[0], p = last, pair = v.length === 2, sty = window.styleById(p.style), T = p.timing, parts = T ? AU.parts(T.words, p.cuts || [], T.duration).length : 0, nm = pair ? baseName(p) : p.name;
      var more = h('button', { class: 'btn small', 'aria-label': 'More', onclick: function (e) { e.stopPropagation(); menu(more, trash ? [
        { label: 'Restore', icon: 'undo', do: function () { p.trashed = false; S.put(p).then(function () { toast('"' + p.name + '" is back in your videos.', 'ok'); render() }) } },
        '-', { label: 'Delete for good', icon: 'trash', danger: true, do: function () { forever(p) } }] : pair ? [
        { label: 'Open the long version', icon: 'chev', do: function () { openV(v[0]) } }, { label: 'Open the short version', icon: 'chev', do: function () { openV(v[1]) } },
        { label: 'Rename', icon: 'copy', do: function () { rename(p) } },
        '-', { label: 'Move only the long to trash', icon: 'trash', do: function () { bin1([v[0]], nm + ' (long)') } }, { label: 'Move only the short to trash', icon: 'trash', do: function () { bin1([v[1]], nm + ' (short)') } },
        { label: 'Move the whole project to trash', icon: 'trash', danger: true, do: function () { bin1(v, nm) } }] : [
        { label: 'Open', icon: 'chev', do: function () { openV(p) } },
        { label: 'Rename', icon: 'copy', do: function () { rename(p) } },
        { label: 'Duplicate', icon: 'copy', do: function () { duplicate(p) } },
        { label: 'Make the ' + (p.format === 'long' ? 'short' : 'long') + ' version', icon: 'plus', do: function () { makeTwin(p) } },
        '-', { label: 'Move to trash', icon: 'trash', danger: true, do: function () { bin1([p], p.name) } }]) } }, icon('more'));
      grid.appendChild(h('div', { class: 'vcard' + (pair ? ' pair' : ''), style: { animationDelay: (i * 40) + 'ms' }, onclick: function () { if (!trash) openV(p) } },
        h('div', { class: 'thumb' }, art(sty.art)), h('div', { class: 'more' }, more),
        h('div', { class: 'body' }, h('div', { class: 'name' }, nm),
          pair ? h('div', { class: 'vlines' }, v.map(function (x) { var f = howFar(x); return h('button', { class: 'vline', title: 'Open the ' + x.format + ' version', onclick: function (e) { e.stopPropagation(); openV(x) } }, vtag(x), h('span', { class: 'mono' }, x.timing ? fmtLen(x.timing.duration) : ''), h('span', { class: f[1] + ' vf' }, f[0])) }))
            : h('div', { class: 'meta' }, h('span', null, sty.name), h('span', null, p.format === 'long' ? 'Long 16:9' : 'Short 9:16'), T ? h('span', { class: 'mono' }, fmtLen(T.duration)) : null, parts ? h('span', null, parts + ' parts') : null),
          h('div', { class: 'meta' }, pair ? h('span', null, sty.name) : null, h('span', null, 'Opened ' + ago(p.updated || p.created))))));
    });
    if (!list.length && HOMETAB === 'trash') grid.appendChild(h('div', { class: 'empty' }, 'Trash is empty.'));
    pg.appendChild(grid);
    return pg;
  }
  function newVideo() {
    var inp = h('input', { class: 'input', placeholder: 'For example: Under the Ice', maxlength: 80 });
    modal({ title: 'New video', body: h('div', null, h('p', { class: 'muted', style: { margin: '0 0 12px', fontSize: '13px' } }, 'Give it a name. You can change it later.'), h('label', { class: 'label' }, 'Name'), inp),
      actions: [{ label: 'Create', primary: true, do: function () {
        var name = inp.value.trim(); if (!name) { inp.classList.remove('field-bad'); void inp.offsetWidth; inp.classList.add('field-bad'); inp.focus(); return false }
        var both = (function () { try { return localStorage.getItem('studio.defaultFormat') !== 'single' } catch (e) { return true } })();
        var p = { id: S.newId(), name: name, created: Date.now(), style: 'gilded', format: both ? 'long' : 'short', script: '', cuts: [], wantBoth: both, write: both ? { words: window.SCRIPTW ? window.SCRIPTW.defaultWords('long') : 1296 } : undefined };
        S.put(p).then(function () { ALL.push(p); toast('Created "' + name + '". Now pick its style.', 'ok'); go(p.id + '/style') });
      } }] });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') inp.closest('.modal').querySelector('.btn.primary').click() });
  }
  function rename(p) {
    var t = twinOf(p), inp = h('input', { class: 'input', value: t ? baseName(p) : p.name, maxlength: 80 }), w = [p, t].map(function (x) { return x && x.write }).filter(function (x) { return x && x.sugs && x.sugs[x.pick] && x.sugs[x.pick].title })[0], title = w && String(w.sugs[w.pick].title).slice(0, 80);
    modal({ title: t ? 'Rename project' : 'Rename video', body: h('div', null, h('label', { class: 'label' }, 'Name'), inp, title && title !== inp.value ? h('div', { class: 'row', style: { marginTop: '10px', gap: '8px' } }, h('span', { class: 'muted', style: { fontSize: '12px' } }, 'The title of the story:'), h('button', { class: 'btn small', onclick: function () { inp.value = title; inp.focus() } }, title)) : null, t ? h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '8px' } }, 'The long and the short both get this name.') : null),
      actions: [{ label: 'Save', primary: true, do: function () { var n = inp.value.trim(); if (!n) return false; if (t) n = n.replace(/ · (Short|Long)$/, ''); (t ? [p, t] : [p]).forEach(function (x) { newName(x, n + (t && / · (Short|Long)$/.test(x.name) ? ' · ' + VN(x) : '')) }); Promise.all((t ? [p, t] : [p]).map(function (x) { return S.put(x) })).then(function () { toast('Renamed to "' + n + '".', 'ok'); render() }) } }] });
  }
  /* ================= one project, two videos: the long and the short of one story =================
     The story, the voice and the drawings are made once for both. From Sound on, the page shows how far each one is, and you do one, the other, or both. */
  function pairOf(p) { p = p || P; return p && p.both ? twinOf(p) : null }
  function split(p) { return !!(p && p.timing && p.timing.words && p.timing.words.length) }
  /* both videos, the long one first; only this one when there is no pair (or the other one is not split into parts yet) */
  function both(ready) { var t = pairOf(); if (!t || (ready && !split(t))) return [P]; return [P, t].sort(function (a, b) { return a.format === 'long' ? -1 : b.format === 'long' ? 1 : 0 }) }
  /* do something quickly as if the other video was open (no waiting inside) */
  function asP(p, fn) { var o = P; P = p; try { return fn() } finally { P = o } }
  asP.P = function () { return P };
  /* the other video becomes the open one, without leaving the page */
  function use(p) { if (!p || !P || P.id === p.id) return; flushSave(); setP(p); try { history.replaceState(null, '', '#/' + p.id + '/' + STAGE) } catch (e) { } }
  function owned(el, p) { el.addEventListener('click', function () { use(p) }, true); return el }
  function VN(p) { return p.format === 'long' ? 'Long' : 'Short' }
  function baseName(p) { return String(p && p.name || '').replace(/ · (Short|Long)$/, '') }
  function vtag(p) { return h('span', { class: 'vtag ' + p.format }, VN(p)) }
  function projects(list) { var seen = {}, out = []; list.forEach(function (p) { if (seen[p.id]) return; var t = twinOf(p), v = t && !seen[t.id] && twinOf(t) === p ? [p, t] : [p]; v.forEach(function (x) { seen[x.id] = 1 }); out.push(v.sort(function (a, b) { return a.format === 'long' ? -1 : b.format === 'long' ? 1 : 0 })) }); return out }
  /* how far a video is, in a few words */
  function howFar(p) {
    if (p.youtube && p.youtube.id) return ['On YouTube', 't-ok']; if (p.exported) return ['MP4 made', 't-ok'];
    if (!split(p)) return p.audio ? ['Voice is in, not split yet', 't-warn'] : (p.script || '').trim() ? ['Script ready, no voice yet', 't-warn'] : ['No script yet', 'muted'];
    var n = AU.parts(p.timing.words, p.cuts || [], p.timing.duration).length, m = p.style === 'ink' ? Object.keys((p.ink && p.ink.scenes) || {}).filter(function (k) { return p.ink.scenes[k] && p.ink.scenes[k].length && +k <= n }).length : Object.keys(p.jobs || {}).filter(function (k) { return p.jobs[k].kind === 'scene' && J.picked(p.jobs[k]) }).length;
    return m >= n ? ['Pictures ready', 't-ok'] : [m ? m + ' of ' + plural(n, 'part') + ' drawn' : plural(n, 'part') + ', not drawn', 'muted'];
  }

  /* ================= twin versions: the same story as a long video and a short, sharing people and assets ================= */
  function twinOf(p) { return p && p.shared && p.shared.from ? ALL.filter(function (x) { return x.id === p.shared.from && !x.trashed })[0] || null : null }
  function ownShare(src) {
    var b = J.blocks(src, null, { own: true }), na = {}, nc = {};
    b.assets.forEach(function (x) { GK.namesIn(x.code, 'assets').forEach(function (n) { na[n] = 1 }) });
    b.cast.forEach(function (x) { GK.namesIn(x.code, 'cast').forEach(function (n) { nc[n] = 1 }) });
    return { from: src.id, name: src.name, format: src.format, assets: b.assets, cast: b.cast, names: { assets: Object.keys(na), cast: Object.keys(nc) }, at: Date.now() };
  }
  /* pick up the twin's newest drawings (kept as a copy, so they stay even if the twin is deleted) */
  function refreshShared() {
    var t = twinOf(P); if (!t) return false;
    var sh = ownShare(t);
    if (JSON.stringify([sh.assets, sh.cast, sh.name]) === JSON.stringify([P.shared.assets, P.shared.cast, P.shared.name])) return false;
    P.shared = sh; save(); return true;
  }
  function libHave() { var L = GK.libraryNames(), sh = P.shared && P.shared.names || { assets: [], cast: [] }; return { assets: Object.keys(L.assets).concat(sh.assets), cast: Object.keys(L.cast).concat(sh.cast) } }
  function makeTwin(p) {
    var t = twinOf(p); if (t) { go(t.id + '/audio'); return }
    createTwin(p).then(function (c) { toast('Made the ' + (c.format === 'long' ? 'long' : 'short') + ' version: "' + c.name + '". Same story; it reuses every person and asset already drawn.', 'ok', 9000); go(c.id + '/audio') }).catch(function () { toast('The other version could not be made. Try again.', 'bad') });
  }
  /* make the twin without leaving this page (returns it; an existing twin is returned as it is) */
  /* a pair must be one long and one short; a mix-up (both the same) is put right from the names */
  function fixPair(p) {
    var t = twinOf(p); if (!t) return false;
    if (t.format !== p.format) { [p, t].forEach(function (x) { var o = x === p ? t : p, m = / · (Short|Long)$/.exec(x.name); if (m && m[1].toLowerCase() !== x.format && baseName(o) === baseName(x)) { var b = baseName(x); newName(x, b + (/ · (Short|Long)$/.test(o.name) ? ' · ' + VN(x) : '')); newName(o, b + ' · ' + VN(o)); S.put(x); S.put(o) } }); return false }
    var mine = / · Short$/.test(p.name) ? 'short' : / · Long$/.test(p.name) ? 'long' : / · Short$/.test(t.name) ? 'long' : / · Long$/.test(t.name) ? 'short' : null;
    if (!mine) return false;
    var fix = mine === p.format ? t : p; fix.format = fix.format === 'long' ? 'short' : 'long';
    if (fix.write && fix.write.lenMode !== 'custom' && window.SCRIPTW) fix.write.words = window.SCRIPTW.defaultWords(fix.format);
    S.put(fix); return true;
  }
  function createTwin(p) {
    var t = twinOf(p); if (t) return Promise.resolve(t);
    var other = p.format === 'long' ? 'short' : 'long', w = p.write || {}, Wr = window.SCRIPTW;
    var c = { id: S.newId(), name: p.name + (other === 'long' ? ' · Long' : ' · Short'), created: Date.now(), style: p.style, styleChosen: !!p.styleChosen, format: other, script: '', cuts: [],
      write: { story: w.story || '', sugs: (w.sugs || []).slice(), pick: w.pick == null ? -1 : w.pick, own: !!w.own, words: Wr.defaultWords(other), lenMode: 'preset', reply: '', bp: w.bp } };
    c.shared = ownShare(p);
    p.shared = Object.assign(ownShare(c), { assets: [], cast: [], names: { assets: [], cast: [] } });
    return S.put(c).then(function () { return S.put(p) }).then(function () { ALL.push(c); return c });
  }
  /* 2 · Voice & audio: your own script and audio for the other version, uploaded here (it becomes the twin) */
  var TWSAVE = 0;
  function twinUploadBox() {
    var t = twinOf(P), other = P.format === 'long' ? 'short' : 'long', Other = other === 'long' ? 'Long' : 'Short', open = P.both && t ? (P.twinOpen !== false) : P.twinOpen != null ? P.twinOpen : !!t;
    var head = h('div', { class: 'collapse-head' + (open ? ' open' : '') }, icon('chev', 'chev'), h('b', null, Other + ' version' + (P.both && t ? '' : ' (optional)')), h('span', { class: 'muted' }, t ? (t.script && t.script.trim() ? window.SCRIPTW.words(t.script).length + ' words' : 'no script') + ' · ' + (t.audio ? 'audio ' + fmtLen(t.audio.duration || 0) : 'no audio') : 'Your own ' + other + ' script and audio of the same story'));
    head.addEventListener('click', function () { P.twinOpen = !open; save(); render() });
    if (!open) return h('div', { class: 'fieldgroup twin-box' }, head);
    var area = h('textarea', { class: 'area', style: { minHeight: '110px' }, placeholder: 'Paste the ' + other + ' script here (or load a .txt file).' }, t ? t.script || '' : '');
    var note = h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '6px' } }, t ? (window.SCRIPTW.words(t.script || '').length + ' words · about ' + fmtLen(window.SCRIPTW.words(t.script || '').length / window.SCRIPTW.WPS) + ' of speech') : 'It becomes a linked ' + other + ' video that reuses every person and asset drawn here.');
    area.addEventListener('input', function () {
      var v = area.value; clearTimeout(TWSAVE);
      TWSAVE = setTimeout(function () { createTwin(P).then(function (c) { if (c.script !== v) { if (c.timing && (c.script || '').trim() !== v.trim()) { S.snapshot(c, 'Before a new script'); c.timing = null; c.cuts = [] } c.script = v } return S.put(c) }).then(function () { var n = window.SCRIPTW.words(v).length; note.textContent = n + ' words · about ' + fmtLen(n / window.SCRIPTW.WPS) + ' of speech · saved in "' + (twinOf(P) || {}).name + '"' }) }, 500);
    });
    var txt = h('input', { type: 'file', accept: '.txt,text/plain', class: 'hidden-file', 'aria-label': 'Load the ' + other + ' script from a file' });
    txt.addEventListener('change', function () { var f = txt.files[0]; if (!f) return; f.text().then(function (v) { area.value = v; area.dispatchEvent(new Event('input')) }) });
    var af = h('input', { type: 'file', accept: 'audio/*,.wav,.mp3,.m4a,.ogg,.webm', class: 'hidden-file', 'aria-label': 'The ' + other + ' audio' });
    function takeTwinAudio(fl) {
      if (!fl) return; if (!isAudio(fl)) { toast(fl.name + ' is not audio. Pick WAV, MP3 or M4A.', 'bad'); return }
      createTwin(P).then(function (c) { return probeDur(fl).then(function (d) { return S.putBlob(c.id + ':audio', fl).then(function () {
        if (c.timing) { S.snapshot(c, 'Before new audio'); c.timing = null; c.cuts = [] }
        c.audio = { name: fl.name, size: fl.size, type: fl.type, duration: Math.round(d * 100) / 100 }; c.audioParts = null; return S.put(c) }) }) })
        .then(function () { toast('The ' + other + ' audio is in "' + twinOf(P).name + '". Open it to listen and split.', 'ok', 8000); render() }).catch(function () { toast('Could not keep that audio. Try again.', 'bad') });
    }
    af.addEventListener('change', function () { takeTwinAudio(af.files[0]) });
    var drop = h('div', { class: 'tdrop', tabindex: 0, onclick: function () { af.click() } }, h('div', { class: 'big', style: { fontSize: '14px' } }, t && t.audio ? 'Replace the ' + other + ' audio (' + t.audio.name + ')' : 'Drop the ' + other + ' audio here'), h('div', { class: 'muted', style: { fontSize: '12px' } }, 'or click to pick a file'), af);
    drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('over') }); drop.addEventListener('dragleave', function () { drop.classList.remove('over') });
    drop.addEventListener('drop', function (e) { e.preventDefault(); drop.classList.remove('over'); takeTwinAudio(e.dataTransfer.files[0]) });
    return h('div', { class: 'fieldgroup twin-box' }, head, h('div', { style: { marginTop: '10px' } },
      h('div', { class: 'row', style: { gap: '8px', marginBottom: '6px' } }, h('span', { class: 'label', style: { margin: 0 } }, Other + ' script'), h('div', { class: 'grow' }), h('button', { class: 'btn small', onclick: function () { txt.click() } }, icon('folder'), 'Load .txt'), txt), area, note,
      h('span', { class: 'label', style: { marginTop: '10px', display: 'block' } }, Other + ' audio'), drop,
      t ? h('div', { class: 'row', style: { gap: '8px', marginTop: '8px' } }, h('span', { class: 'muted', style: { fontSize: '12px' } }, 'Kept together with this one: "' + t.name + '".'), h('button', { class: 'btn small', onclick: function () { go(t.id + '/audio') } }, 'Open')) : null));
  }
  function twinLine() {
    var t = twinOf(P), other = P.format === 'long' ? 'Short' : 'Long';
    if (t) return h('div', { class: 'row wr-twin', style: { gap: '8px', marginTop: '8px' } }, icon('copy'), h('span', { style: { fontSize: '12.5px' } }, 'Twin: ', h('b', null, t.name), ' (' + (t.format === 'long' ? 'long' : 'short') + ')' + (P.shared && P.shared.names && (P.shared.names.cast.length + P.shared.names.assets.length) ? ' · reuses ' + plural(P.shared.names.cast.length, 'person') + ' and ' + plural(P.shared.names.assets.length, 'asset') : '')), h('button', { class: 'btn small', onclick: function () { go(t.id + '/audio') } }, 'Open'));
    return h('div', { class: 'row', style: { gap: '8px', marginTop: '8px' } }, h('button', { class: 'btn small', title: 'Make the same story as a ' + other.toLowerCase() + ' video too; it reuses the people and assets', onclick: function () { makeTwin(P) } }, icon('plus'), 'Make the ' + other + ' version too'), h('span', { class: 'muted', style: { fontSize: '12px' } }, 'Same story, same drawings, its own script and voice.'));
  }
  function duplicate(p) {
    var c = JSON.parse(JSON.stringify(p)); c.id = S.newId(); c.name = p.name + ' (copy)'; c.created = Date.now();
    S.getBlob(p.id + ':audio').then(function (b) { return b ? S.putBlob(c.id + ':audio', b) : null }).then(function () { return S.put(c) }).then(function () { ALL.push(c); toast('Made a copy: "' + c.name + '".', 'ok'); render() });
  }
  function forever(p) {
    modal({ title: 'Delete "' + p.name + '" for good?', body: h('p', { style: { fontSize: '13px', color: 'var(--ink-2)' } }, 'This removes its script, audio, timing and parts from the app. A copy stays in your backup folder if you picked one. This cannot be undone.'),
      actions: [{ label: 'Delete "' + p.name + '"', danger: true, do: function () { S.remove(p.id).then(function () { ALL = ALL.filter(function (x) { return x.id !== p.id }); toast('"' + p.name + '" was deleted.', 'ok'); render() }) } }] });
  }

  /* ================= stage 1: style ================= */
  function stylePage() {
    var cur = window.styleById(P.style), prev = window.styleById(PREVIEW || P.style), main = ST[0], fresh = ST.filter(function (s) { return s.fresh }), aside = ST.slice(1).filter(function (s) { return !s.fresh });
    var asideOpen = aside.some(function (s) { return s.id === prev.id || s.id === P.style });
    function useStyle(s) {
      function apply() { P.style = s.id; P.styleChosen = true; PREVIEW = s.id;
        var mk = P.wantBoth && !twinOf(P) ? createTwin(P).then(function (c) { P.both = true; c.both = true; P.wantBoth = false; (P.write = P.write || {}).fmtSet = true; return S.put(c) }) : Promise.resolve();
        mk.then(function () { return save(true) }).then(function () { toast('Style set to ' + s.name + '.' + (P.both ? ' This video is made two ways: long and short, sharing everything.' : ''), 'ok', 6000); go(P.id + '/audio') }) }
      if (s.ready) return apply();
      modal({ title: s.name + ' is kept aside', body: h('p', { style: { fontSize: '13px', color: 'var(--ink-2)' } }, s.name + ' is not finished. Script & audio will work, but the next stages (prompts, assets, scenes) are built for Gilded only for now.'),
        actions: [{ label: 'Use ' + s.name + ' anyway', do: apply }, { label: 'Keep Gilded', primary: true, do: function () { PREVIEW = 'gilded'; render() } }] });
    }
    var demo = h('div', { class: 'demo' },
      h('div', { class: 'bar' }, h('b', null, prev.name), h('span', { class: 'muted' }, 'demo'), h('div', { class: 'grow' }), prev.demo ? h('a', { class: 'btn small', href: prev.demo, target: '_blank', rel: 'noopener' }, 'Open full size') : null),
      prev.demo ? h('iframe', { src: prev.demo, title: prev.name + ' demo', loading: 'lazy' }) : h('div', { class: 'none' }, h('p', null, 'This style has no demo page yet.'), prev.oldApp ? h('a', { class: 'btn small', href: 'legacy.html', style: { marginTop: '8px' } }, 'See it in the old app') : null));
    function bigCard(main) { return h('div', { class: 'panel' },
      h('div', { class: 'stylemain' }, h('div', { class: 'thumb' }, art(main.art)),
        h('div', null,
          h('div', { class: 'row' }, h('span', { class: 'badge-word ' + (main.fresh ? 't-info' : 't-ok') }, main.fresh ? 'New style' : 'Main style'), cur.id === main.id && P.styleChosen ? h('span', { class: 'badge-word t-info' }, 'In use') : null),
          h('h2', { style: { fontSize: '24px', marginTop: '6px' } }, main.name), h('p', { class: 'sub' }, main.full + '. ' + main.line),
          h('div', { class: 'row', style: { marginBottom: '12px' } },
            h('button', { class: 'btn primary', onclick: function () { useStyle(main) } }, cur.id === main.id && P.styleChosen ? 'Continue with ' + main.name : 'Use ' + main.name),
            h('button', { class: 'btn', onclick: function () { PREVIEW = main.id; render() } }, 'Show demo'),
            h('span', { class: 'muted', style: { fontSize: '12px' } }, 'Asset library: kept for this style only')),
          h('div', { class: 'facts' }, main.facts.map(function (f) { return h('div', { class: 'glass' }, h('div', { class: 'k' }, f[0]), h('div', { class: 'v' }, f[1])) }))))); }
    var head = h('div', { class: 'collapse-head' + (asideOpen ? ' open' : '') }, icon('chev', 'chev'), h('b', null, 'Set aside'), h('span', { class: 'muted' }, aside.length + ' older styles, not finished'));
    var body = h('div', { class: 'aside-list', style: { display: asideOpen ? '' : 'none', marginTop: '10px' } }, aside.map(function (s) {
      return h('div', { class: 'mini' + (prev.id === s.id ? ' on' : ''), onclick: function () { PREVIEW = s.id; render() } }, h('div', { class: 'thumb' }, art(s.art)),
        h('div', { style: { minWidth: 0, flex: 1 } }, h('div', { class: 'nm' }, s.name), h('div', { class: 'ds' }, s.line), h('div', { class: 'ds t-warn' }, P.style === s.id ? 'In use' : 'Unfinished')),
        h('button', { class: 'btn small', onclick: function (e) { e.stopPropagation(); useStyle(s) } }, 'Use'));
    }));
    head.addEventListener('click', function () { var open = body.style.display === 'none'; body.style.display = open ? '' : 'none'; head.classList.toggle('open', open) });
    return h('div', { class: 'page fit' },
      h('div', { class: 'titlebar' }, backBtn(), h('div', null, h('h1', null, '1. Pick a style'), h('p', null, 'Every video in a style looks the same, and each style keeps its own assets.')), h('div', { class: 'grow' }), pairBar()),
      h('div', { class: 'cols fitcols fill' }, h('div', { class: 'stack scrollbox' }, bigCard(main), fresh.map(bigCard), h('div', { class: 'card' }, head, body)), demo),
      nextBar(null, P.styleChosen ? { label: 'Next: Script & audio', go: 'audio' } : { label: 'Continue with ' + main.name, act: function () { useStyle(main) } }));
  }

  /* ================= shared page pieces ================= */
  function backBtn() { return h('button', { class: 'back', title: 'Back to your videos', 'aria-label': 'Back to your videos', onclick: function () { go('') } }, icon('chev')) }
  function nextBar(back, next) {
    return h('div', { class: 'nextbar' },
      back ? h('button', { class: 'btn quiet', onclick: function () { if (back.act) back.act(); else go(P.id + '/' + back.go) } }, h('span', { style: { display: 'inline-flex', transform: 'rotate(180deg)' } }, icon('chev')), back.label) : h('button', { class: 'btn quiet', onclick: function () { go('') } }, h('span', { style: { display: 'inline-flex', transform: 'rotate(180deg)' } }, icon('chev')), 'Your videos'),
      h('div', { class: 'grow' }),
      next ? h('button', { class: 'btn' + (next.off || next.soft ? '' : ' primary'), disabled: next.off ? true : null, onclick: function () { if (next.off) return; if (next.act) next.act(); else go(P.id + '/' + next.go) } }, next.label, next.off ? null : icon('chev')) : null);
  }

  /* ================= playback: one player, every play button shows its real state ================= */
  var CURKEY = '', PLAYBTNS = [], PLAYERUI = null;
  function playToggle(key, a, b) {
    if (!AUDIOEL.src) { toast('Add the audio first.', 'warn'); return }
    if (CURKEY === key && !AUDIOEL.paused) { AUDIOEL.pause(); return }
    var t = AUDIOEL.currentTime;
    if (CURKEY === key && t > a + .05 && t < b - .05) { PLAYEND = b; AUDIOEL.play().catch(function () {}); return }   // resume where it paused
    CURKEY = key; playRange(a, b);
  }
  function playBtn(key, a, b, label, cls) {
    var btn = h('button', { class: 'btn ' + (cls || 'small'), 'aria-label': 'Play', onclick: function (e) { e.stopPropagation(); playToggle(key, a(), b()) } });
    btn._key = key; btn._label = label; PLAYBTNS.push(btn); paintBtn(btn); return btn;
  }
  function paintBtn(btn) {
    var on = CURKEY === btn._key && !AUDIOEL.paused;
    btn.innerHTML = ''; btn.appendChild(icon(on ? 'pause' : 'play')); if (btn._label) btn.appendChild(document.createTextNode(on ? 'Pause' : btn._label));
    btn.classList.toggle('playing', on); btn.setAttribute('aria-label', on ? 'Pause' : 'Play'); btn.title = on ? 'Pause (Space)' : 'Play (Space)';
  }
  function syncPlay() { PLAYBTNS = PLAYBTNS.filter(function (b) { return b.isConnected }); PLAYBTNS.forEach(paintBtn); paintPlayer() }
  function stopAll() { stopAudio(); AUDIOEL.currentTime = 0; CURKEY = ''; syncPlay(); paintPlayhead(0, true) }
  function playerBar(parts) {
    var dur = (P.timing && P.timing.duration) || (P.audio && P.audio.duration) || 0;
    var time = h('span', { class: 'time' }), where = h('span', { class: 'where' }), fill = h('i');
    var bar = h('div', { class: 'bar', title: 'Click to play from here', onclick: function (e) { var r = bar.getBoundingClientRect(), t = (e.clientX - r.left) / r.width * dur; CURKEY = 'all'; playRange(t, dur) } }, fill);
    function stepPart(d) { if (!parts.length) return; SELPART = Math.max(0, Math.min(parts.length - 1, SELPART + d)); SELWORD = -1; render(); var q = parts[SELPART]; CURKEY = 'part' + SELPART; playRange(q.start, q.end) }
    var el = h('div', { class: 'player' },
      parts.length ? h('button', { class: 'btn round', title: 'Previous part (Left arrow)', 'aria-label': 'Previous part', onclick: function () { stepPart(-1) } }, icon('prev')) : null,
      playBtn(parts.length && AUDIOTAB === 'parts' ? 'part' + SELPART : 'all', function () { return parts.length && AUDIOTAB === 'parts' ? parts[SELPART].start : 0 }, function () { return parts.length && AUDIOTAB === 'parts' ? parts[SELPART].end : dur }, null, 'round primary'),
      h('button', { class: 'btn round', title: 'Stop', 'aria-label': 'Stop', onclick: stopAll }, icon('stop')),
      parts.length ? h('button', { class: 'btn round', title: 'Next part (Right arrow)', 'aria-label': 'Next part', onclick: function () { stepPart(1) } }, icon('next')) : null,
      time, bar, where, h('span', { class: 'keys' }, 'Space: play or pause'));
    PLAYERUI = { time: time, fill: fill, where: where, dur: dur, parts: parts };
    paintPlayer();
    return el;
  }
  function paintPlayer() {
    if (!PLAYERUI || !PLAYERUI.time.isConnected) return;
    var t = AUDIOEL.currentTime || 0, d = PLAYERUI.dur || 0, ps = PLAYERUI.parts, cur = -1;
    for (var i = 0; i < ps.length; i++) if (t >= ps[i].start && t < ps[i].end) cur = i;
    PLAYERUI.time.textContent = fmtT(t) + ' / ' + fmtT(d);
    PLAYERUI.fill.style.width = (d ? Math.min(100, t / d * 100) : 0) + '%';
    PLAYERUI.where.textContent = cur >= 0 ? 'Part ' + ps[cur].id : '';
  }

  /* ================= undo for small edits (cuts, word times) ================= */
  var UNDO = [];
  function remember(label) { UNDO.push({ label: label, cuts: (P.cuts || []).slice(), words: P.timing ? JSON.stringify(P.timing.words) : null, guessed: P.timing && P.timing.guessed ? P.timing.guessed.slice() : null }); if (UNDO.length > 50) UNDO.shift() }
  function undo() {
    var u = UNDO.pop(); if (!u) { toast('Nothing to undo.', 'info'); return }
    P.cuts = u.cuts; if (u.words && P.timing) { P.timing.words = JSON.parse(u.words); P.timing.guessed = u.guessed }
    save(); render(); toast('Undone: ' + u.label + '.', 'info');
  }
  var undoAct = { label: 'Undo', do: function () { undo() } };

  /* ================= stage 2: script & audio ================= */
  function loadAudio() {
    if (AUDIOURL) { URL.revokeObjectURL(AUDIOURL); AUDIOURL = '' }
    AUDIOEL.removeAttribute('src');
    if (!P || !P.audio) return;
    S.getBlob(P.id + ':audio').then(function (b) { if (b && P) { AUDIOURL = URL.createObjectURL(b); AUDIOEL.src = AUDIOURL } });
  }
  function stopAudio() { AUDIOEL.pause(); PLAYEND = null; cancelAnimationFrame(RAF) }
  function playRange(a, b) {
    if (!AUDIOEL.src) { toast('Add the audio first.', 'warn'); return }
    stopAudio(); AUDIOEL.currentTime = a; PLAYEND = b; AUDIOEL.play().catch(function () {}); tick();
  }
  function tick() {
    cancelAnimationFrame(RAF);
    RAF = requestAnimationFrame(function step() {
      var t = AUDIOEL.currentTime;
      if (PLAYEND != null && t >= PLAYEND) { AUDIOEL.pause(); PLAYEND = null }
      paintPlayhead(t); paintPlayer();
      if (!AUDIOEL.paused) RAF = requestAnimationFrame(step); else paintPlayhead(t, true);
    });
  }
  var paintPlayhead = function () {};

  var WROTE = {};
  function audioPage() {
    if (!WROTE[P.id]) { WROTE[P.id] = true; if (!(P.script || '').trim() && !P.audio) AUDIOTAB = 'write' }
    var T = P.timing, parts = T ? AU.parts(T.words, P.cuts || [], T.duration) : [];
    var pg = h('div', { class: 'page fit' },
      h('div', { class: 'titlebar' }, backBtn(), h('div', null, h('h1', null, '2. Script & audio'), h('p', null, 'Write the script by prompt, then the app listens to your narration, matches every word to the script and splits it into parts.')), h('div', { class: 'grow' }), pairBar(),
        T ? h('button', { class: 'btn', onclick: function (e) { e.stopPropagation(); menu(e.currentTarget, [
          { label: 'Copy the plan (JSON)', icon: 'copy', do: copyPlan }, { label: 'Download the plan', icon: 'download', do: downloadPlan }, '-', { label: 'Undo: earlier versions', icon: 'undo', do: versions }]) } }, icon('more'), 'More') : null),
      h('div', { class: 'toolbar' }, tabs([{ id: 'write', label: '1 · Write the script' }, { id: 'inputs', label: '2 · Voice & audio' }, { id: 'parts', label: '3 · Timing & parts', count: T ? parts.length : null }], AUDIOTAB, function (t) { if (t === 'parts' && !T) { toast('Press "Listen and split" first.', 'warn'); return } AUDIOTAB = t; render() }), h('div', { class: 'grow' }), P.audio ? playerBar(parts) : null));
    var pane = AUDIOTAB === 'parts' && T ? partsPane(T, parts) : AUDIOTAB === 'write' ? writePane() : inputsPane(); pane.classList.add('fill'); pg.appendChild(pane);
    pg.appendChild(nextBar({ label: 'Style', go: 'style' }, (function () { var tb = P.both ? twinOf(P) : null, its = tb ? (tb.format === 'long' ? 'long' : 'short') : '';
      if (T && (!tb || tb.timing)) return { label: 'Next: Prompts', go: 'prompts' };
      if (AUDIOTAB === 'write') return { label: 'Next: Voice & audio', act: function () { AUDIOTAB = 'inputs'; render() } };
      if (tb && !tb.audio) return { label: 'Add the ' + its + ' audio first', off: true };
      return { label: tb ? 'Listen and split both first' : 'Listen and split first', off: true } })()));
    return pg;
  }

  /* ================= write the script by prompt (SCRIPTW, docs/SCRIPT-GUIDE.md) ================= */
  var SCRIPTBP = null;
  function loadBps() { return S.setting('scriptBlueprints').then(function (a) { SCRIPTBP = Array.isArray(a) ? a : []; return SCRIPTBP }).catch(function () { SCRIPTBP = []; return [] }) }
  function allBps() { return window.SCRIPTW.BLUEPRINTS.concat(SCRIPTBP || []) }
  function curBp() { var w = wcfg(), l = allBps(); var id = w.bp || ((P.script || '').trim() ? 'nyenz5' : 'chain'); return l.filter(function (b) { return b.id === id })[0] || l[0] }      // new videos start with the Problem Chain; a script that is there keeps its shape
  function blueprintModal() {
    var Wr = window.SCRIPTW, refs = h('textarea', { class: 'area', style: { minHeight: '80px' }, placeholder: 'Links to 1 to 5 reference shorts, or their transcripts and notes. Several videos of the same kind give a better blueprint.' }), rep = h('textarea', { class: 'area', style: { minHeight: '90px' }, placeholder: 'Paste the whole reply (it ends with a json code block).' });
    var mine = h('div', { class: 'stack', style: { gap: '6px' } });
    function fillMine() { mine.replaceChildren.apply(mine, (SCRIPTBP || []).length ? SCRIPTBP.map(function (b) { return h('div', { class: 'row glass', style: { gap: '8px', flexWrap: 'nowrap' } }, h('div', { style: { flex: 1, minWidth: 0 } }, h('b', null, b.blueprint_name), h('div', { class: 'muted', style: { fontSize: '12px' } }, b.story_arc_steps.length + ' steps' + (b.peak_placement ? ' · peak at ' + b.peak_placement.target_pct + '%' : ''))), h('button', { class: 'btn small danger', onclick: function () { modal({ title: 'Delete the blueprint "' + b.blueprint_name + '"?', body: h('p', { style: { fontSize: '13px' } }, 'This cannot be undone.'), actions: [{ label: 'Delete it', danger: true, primary: true, do: function () { SCRIPTBP = SCRIPTBP.filter(function (x) { return x.id !== b.id }); S.setting('scriptBlueprints', SCRIPTBP).then(function () { if (wcfg().bp === b.id) { wcfg().bp = 'nyenz5'; save() } fillMine(); render() }) } }] }) } }, icon('trash'))) }) : [h('div', { class: 'muted', style: { fontSize: '12.5px' } }, 'No blueprints of your own yet.')]) }
    fillMine();
    modal({ title: 'Story blueprints', wide: true, body: h('div', { class: 'stack', style: { gap: '12px' } },
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Make one from reference shorts'), refs, h('div', { class: 'row', style: { marginTop: '8px', gap: '8px' } }, h('button', { class: 'btn primary', onclick: function () { if (!refs.value.trim()) { refs.classList.add('field-bad'); toast('Paste at least one link or transcript first.', 'warn'); return } copyText(Wr.blueprintPrompt(refs.value), 'The blueprint prompt (B01) is copied', 'Paste it into a model that can watch videos (Gemini) or read transcripts (Opus), then paste the reply below.') } }, icon('copy'), 'Copy blueprint prompt B01'), h('span', { class: 'muted', style: { fontSize: '12px' } }, 'Two looks at each video, then one shape in percent of runtime.'))),
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Paste the reply'), rep, h('div', { class: 'row', style: { marginTop: '8px' } }, h('button', { class: 'btn', onclick: function () {
        var b = Wr.parseBlueprint(rep.value); if (!b) { rep.classList.add('field-bad'); toast('No usable blueprint in that reply (it needs at least 3 steps in a json block).', 'warn', 8000); return }
        SCRIPTBP = (SCRIPTBP || []).filter(function (x) { return x.id !== b.id }).concat([b]); S.setting('scriptBlueprints', SCRIPTBP).then(function () { wcfg().bp = b.id; save(); rep.value = ''; fillMine(); render(); toast('Blueprint "' + b.blueprint_name + '" saved and picked.', 'ok') });
      } }, icon('check'), 'Save blueprint'))),
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Your blueprints'), mine)), actions: [] });
  }
  function wcfg() { var w = P.write || (P.write = { story: '', words: window.SCRIPTW.defaultWords(P.format), reply: '', pick: -1 }); if (!w.words) w.words = window.SCRIPTW.defaultWords(P.format); if (w.pick == null) w.pick = -1; return w }
  /* the one format switch (Write the script and Voice & audio): short, long, or both */
  function formatSeg() {
    var w = wcfg(), both = !!(P.both && twinOf(P)), Wr = window.SCRIPTW;
    return seg([{ id: 'short', label: 'Short 9:16' }, { id: 'long', label: 'Long video 16:9' }, { id: 'both', label: 'Both · long + short' }], w.fmtSet !== false ? (both ? 'both' : P.format) : '', function (f) {
      var tw1 = twinOf(P);
      if (f !== 'both' && tw1 && tw1.format === f) { toast('"' + tw1.name + '" is already the ' + (f === 'long' ? 'long' : 'short') + ' video of this story. Use the Long / Short switch at the top to open it.', 'warn', 9000); return }
      w.fmtSet = true;
      if (f === 'both') { if (both) { save(true); render(); return } setBoth(true); return }
      if (both) setBoth(false);
      if (f !== P.format) { var wasPreset = w.lenMode !== 'custom'; P.format = f; if (wasPreset) w.words = Wr.defaultWords(f) }
      save(true); render() });
  }
  /* Both: turn the pair on (makes the twin if needed, no page change) or off (the other video is kept) */
  function setBoth(on, quiet) {
    var t = twinOf(P);
    if (!on) { P.both = false; if (t) { t.both = false; S.put(t) } save(true); render(); if (!quiet && t) toast('Only this video now. "' + t.name + '" is kept on the home page.', 'info', 8000); return }
    createTwin(P).then(function (c) { P.both = true; c.both = true; return S.put(c).then(function () { return save(true) }).then(function () { render(); toast('Both: this ' + (P.format === 'long' ? 'long' : 'short') + ' video and "' + c.name + '". Same story, same drawings.', 'ok', 8000) }) }).catch(function () { toast('The second video could not be made. Try again.', 'bad') });
  }
  /* Both: the pair's length, saved in the pair */
  function pairLength(t) {
    var Wr = window.SCRIPTW, tw = t.write = t.write || {}, L = Wr.lengthsFor(t.format);
    if (!tw.words) tw.words = Wr.defaultWords(t.format);
    var mode = tw.lenMode === 'custom' ? 'custom' : (L.filter(function (x) { return x.words === tw.words })[0] || { id: 'custom' }).id;
    var secs0 = Math.round(Wr.secs(tw.words)), mIn = h('input', { class: 'input mono', type: 'number', min: 0, max: 30, value: Math.floor(secs0 / 60), style: { width: '64px' }, 'aria-label': 'Pair minutes' }), sIn = h('input', { class: 'input mono', type: 'number', min: 0, max: 59, value: secs0 % 60, style: { width: '64px' }, 'aria-label': 'Pair seconds' });
    var note = h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '6px' } }, tw.words + ' words ≈ ' + Wr.fmt(Wr.secs(tw.words)) + '.');
    function fromCustom() { var s = Math.max(0, +mIn.value || 0) * 60 + Math.max(0, Math.min(59, +sIn.value || 0)); if (s < 20 || s > 1800) { note.textContent = 'Pick between 0:20 and 30:00.'; return } tw.words = Math.round(s * Wr.WPS); tw.lenMode = 'custom'; note.textContent = tw.words + ' words ≈ ' + Wr.fmt(Wr.secs(tw.words)) + '.'; S.put(t) }
    [mIn, sIn].forEach(function (x) { x.addEventListener('input', fromCustom) });
    return h('div', { style: { marginTop: '12px' } }, h('span', { class: 'label', style: { margin: '0 0 6px' } }, (t.format === 'long' ? 'Long' : 'Short') + ' video'),
      h('div', { class: 'row', style: { gap: '10px' } }, seg(L.map(function (p) { return { id: p.id, label: p.label } }).concat([{ id: 'custom', label: 'Custom' }]), mode, function (id) { var p = L.filter(function (x) { return x.id === id })[0]; if (p) { tw.words = p.words; tw.lenMode = 'preset' } else tw.lenMode = 'custom'; S.put(t).then(render) }),
        mode === 'custom' ? h('span', { class: 'row wr-time', style: { gap: '6px' } }, mIn, h('span', { class: 'muted' }, 'min'), sIn, h('span', { class: 'muted' }, 'sec')) : null), note);
  }
  function writePane() {
    var Wr = window.SCRIPTW, w = wcfg(), checkBox = h('div', { class: 'stack', style: { gap: '6px' } });
    if (SCRIPTBP === null) loadBps().then(function () { if (STAGE === 'audio' && AUDIOTAB === 'write') render() });
    var bp = curBp(), five = bp.id === 'nyenz5', long = P.format === 'long', L = Wr.lengthsFor(P.format);
    var sugs = w.sugs || [], pick = sugs[w.pick] || null, topicDone = !!(pick || (w.own && (w.story || '').trim()));
    function stepHead(n, title, done, extra) { return h('div', { class: 'wr-head' }, h('span', { class: 'wr-n' + (done ? ' done' : '') }, done ? icon('check') : String(n)), h('b', null, title), h('div', { class: 'grow' }), extra || null) }
    /* a Clear button for a finished step; it says what it undid and offers Undo */
    function clearBtn(what, undoFn) { return h('button', { class: 'btn small', title: 'Clear the ' + what + ' and choose again', onclick: undoFn }, icon('x'), 'Clear') }
    function withUndo(label, doIt) { var before = JSON.stringify({ w: P.write || {}, f: P.format, b: !!P.both }); doIt(); save(true); render(); toast(label, 'info', 8000, { label: 'Undo', do: function () { var o = JSON.parse(before); P.write = o.w; P.format = o.f; P.both = o.b; save(true); render() } }) }
    /* step 1 · format: short, long, or both (both = this video plus a linked twin in the other format) */
    var tw0 = twinOf(P), both = !!(P.both && tw0), fmtDone = w.fmtSet !== false;
    var s1 = h('div', { class: 'fieldgroup wr-step' }, stepHead(1, 'Format', fmtDone, fmtDone ? clearBtn('format', function () { withUndo('Format cleared. Pick one again.', function () { w.fmtSet = false; if (P.both) setBoth(false, true) }) }) : null),
      h('div', { class: 'row', style: { gap: '10px' } }, formatSeg(),
        h('span', { class: 'muted', style: { fontSize: '12px' } }, both ? 'Two videos of one story, sharing every drawing.' : long ? 'For YouTube.' : 'For Shorts, TikTok and Reels.')), both ? h('div', { class: 'row wr-twin', style: { gap: '8px', marginTop: '8px' } }, icon('copy'), h('span', { style: { fontSize: '12.5px' } }, 'This video is the ', h('b', null, long ? 'long' : 'short'), ' one. Its pair: ', h('b', null, tw0.name), '.'), h('div', { class: 'grow' }), h('button', { class: 'btn small', onclick: function () { go(tw0.id + '/audio') } }, 'Open the ' + (long ? 'short' : 'long'))) : twinLine());
    /* step 3 · topic: the story finder (T01: angles -> 6 stories -> one finished story, all in one chat) */
    var topic = h('input', { class: 'input', placeholder: 'A broad topic, e.g. Chinese dynasties', value: w.story || '', 'aria-label': 'Topic' });
    topic.addEventListener('input', function () { w.story = topic.value; save() });
    function needTopic() { if (topic.value.trim()) return false; topic.classList.remove('field-bad'); void topic.offsetWidth; topic.classList.add('field-bad'); topic.focus(); toast('Write a topic first.', 'warn'); return true }
    var sugIn = h('textarea', { class: 'area', style: { minHeight: '64px' }, placeholder: 'At the end of the chat, paste the finished story here (the block that starts with chosen_story).' }, w.sugReply || '');
    var cards = h('div', { class: 'wr-sugs' });
    function paintSugs() {
      cards.replaceChildren.apply(cards, (w.sugs || []).map(function (sg, i) { return h('button', { class: 'wr-sug' + (w.pick === i ? ' on' : ''), 'aria-pressed': String(w.pick === i), onclick: function () { w.pick = i; w.own = false; w.sugOpen = false; save(true); render() } },
        h('b', null, sg.title), sg.hook ? h('span', { class: 'wr-hook' }, '“' + sg.hook + '”') : null, sg.angle ? h('span', { class: 'muted' }, sg.angle) : null, sg.facts ? h('span', { class: 'muted mono wr-facts' }, sg.facts) : null) }));
    }
    sugIn.addEventListener('input', function () { w.sugReply = sugIn.value; var st = Wr.parseStory(sugIn.value); if (st) { w.sugs = [st]; w.pick = 0; w.own = false; w.sugOpen = false; save(true); render(); toast('Story in: ' + st.title, 'ok'); return } var l = Wr.parseSuggestions(sugIn.value); if (l.length) { w.sugs = l; w.pick = -1 } save(); paintSugs(); sugNote.textContent = l.length ? l.length + ' stories. Press the one you want, or finish the chat and paste the finished story.' : sugIn.value.trim() ? 'No finished story in that yet. Paste the last reply of the chat (it starts with chosen_story).' : '' });
    var sugNote = h('div', { class: 'muted', style: { fontSize: '12px', margin: '6px 0' } }, sugs.length > 1 ? sugs.length + ' stories. Press the one you want.' : '');
    paintSugs();
    var s2;
    if (topicDone && !w.sugOpen) s2 = h('div', { class: 'fieldgroup wr-step' }, stepHead(3, 'Topic', true, h('span', { class: 'row', style: { gap: '6px' } }, h('button', { class: 'btn small', onclick: function () { w.sugOpen = true; render() } }, 'Change'), clearBtn('topic', function () { withUndo('Topic cleared. Write a new one.', function () { w.story = ''; w.sugs = []; w.pick = -1; w.own = false; w.sugReply = ''; w.sugOpen = false }) }))),
      h('div', { class: 'wr-chosen' }, h('b', null, pick ? pick.title : w.story), pick && (pick.breakdown || pick.angle) ? h('div', { class: 'muted', style: { fontSize: '12.5px', marginTop: '3px' } }, (pick.angle && pick.breakdown ? pick.angle + ' · ' : '') + (pick.breakdown || pick.angle)) : h('div', { class: 'muted', style: { fontSize: '12.5px', marginTop: '3px' } }, pick ? 'Under "' + w.story + '"' : 'Your own topic, as it is')));
    else s2 = h('div', { class: 'fieldgroup wr-step' }, stepHead(3, 'Topic', false, topicDone ? h('button', { class: 'btn small', onclick: function () { w.sugOpen = false; render() } }, 'Keep "' + (pick ? pick.title : w.story).slice(0, 40) + '"') : null),
      h('div', { class: 'muted', style: { fontSize: '12px', marginBottom: '8px' } }, 'One Opus chat in 3 rounds: it shows 10 angles, you pick one; 6 stories, you pick one; then it gives the finished story to paste here.'),
      topic,
      h('div', { class: 'row', style: { gap: '8px', margin: '8px 0' } },
        h('button', { class: 'btn primary', onclick: function () { if (needTopic()) return; copyText(Wr.suggestPrompt({ topic: topic.value, format: P.format, words: w.words }), 'The story finder prompt (T01) is copied', 'Paste it into Opus with web search on. Pick an angle, then a story; paste its finished story here.') } }, icon('copy'), 'Copy story finder T01'),
        h('button', { class: 'btn', title: 'Skip the ideas and write about this topic as it is', onclick: function () { if (needTopic()) return; w.own = true; w.pick = -1; w.sugOpen = false; save(true); render() } }, 'Use my topic as it is')),
      sugIn, sugNote, cards);
    /* step 3 · length */
    var mode = w.lenMode === 'custom' ? 'custom' : (L.filter(function (x) { return x.words === w.words })[0] || { id: 'custom' }).id;
    var secs0 = Math.round(Wr.secs(w.words)), mIn = h('input', { class: 'input mono', type: 'number', min: 0, max: 30, value: Math.floor(secs0 / 60), style: { width: '64px' }, 'aria-label': 'Minutes' }), sIn = h('input', { class: 'input mono', type: 'number', min: 0, max: 59, value: secs0 % 60, style: { width: '64px' }, 'aria-label': 'Seconds' });
    var lenNote = h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '8px' } });
    function fromCustom() { w.lenSet = true; var t = Math.max(0, +mIn.value || 0) * 60 + Math.max(0, Math.min(59, +sIn.value || 0)); if (t < 20 || t > 1800) { lenNote.textContent = 'Pick between 0:20 and 30:00.'; lenNote.className = 't-warn'; return } w.words = Math.round(t * Wr.WPS); w.lenMode = 'custom'; save(); paintLen(); paintChecks() }
    [mIn, sIn].forEach(function (x) { x.addEventListener('input', fromCustom) });
    var lenDone = w.lenSet !== false;
    var s3 = h('div', { class: 'fieldgroup wr-step' }, stepHead(2, 'Length', lenDone, lenDone ? clearBtn('length', function () { withUndo('Length cleared. It is back to the usual ' + Wr.fmt(Wr.secs(Wr.defaultWords(P.format))) + '.', function () { w.lenSet = false; w.lenMode = 'preset'; w.words = Wr.defaultWords(P.format) }) }) : null),
      both ? h('span', { class: 'label', style: { margin: '0 0 6px' } }, (long ? 'Long' : 'Short') + ' video') : null,
      h('div', { class: 'row', style: { gap: '10px' } }, seg(L.map(function (p) { return { id: p.id, label: p.label } }).concat([{ id: 'custom', label: 'Custom' }]), lenDone ? mode : '', function (id) { var p = L.filter(function (x) { return x.id === id })[0]; w.lenSet = true; if (p) { w.words = p.words; w.lenMode = 'preset' } else w.lenMode = 'custom'; save(true); render() }),
        mode === 'custom' && lenDone ? h('span', { class: 'row wr-time', style: { gap: '6px' } }, mIn, h('span', { class: 'muted' }, 'min'), sIn, h('span', { class: 'muted' }, 'sec')) : null), lenNote, both ? pairLength(tw0) : null);
    var beatBox = h('div'); function paintBeats() { var st = Wr.stepTimes(bp, w.words); beatBox.replaceChildren(h('div', { class: 'fl-cap', style: { marginTop: '14px' } }, 'The ' + st.length + (five ? ' beats' : ' steps') + ' for ' + Wr.fmt(Wr.secs(w.words)) + (bp.peak_placement ? ' · peak at ' + Wr.fmt(bp.peak_placement.target_pct / 100 * Wr.secs(w.words)) : '')), h('div', { class: 'stack', style: { gap: '6px' } }, st.map(function (b) { return h('div', { class: 'glass' }, h('div', { class: 'row', style: { gap: '8px' } }, h('span', { class: 'mono', style: { color: 'var(--gold)' } }, b.from + '–' + b.to), h('b', null, b.name), h('span', { class: 'muted mono', style: { marginLeft: 'auto', fontSize: '11.5px' } }, '~' + b.words + ' words · ' + b.intensity + '/10')), h('div', { class: 'muted', style: { fontSize: '12.5px', marginTop: '3px' } }, b.what)) }))) }
    function paintLen() { paintBeats(); var p = L.filter(function (x) { return x.words === w.words })[0]; lenNote.className = 'muted'; lenNote.style.fontSize = '12px'; lenNote.textContent = w.words + ' words ≈ ' + Wr.fmt(Wr.secs(w.words)) + ' with your voice (162 words a minute)' + (p && w.lenMode !== 'custom' ? ' · ' + p.use : '') + '.' }
    /* step 4 · write: one prompt, one paste, one button, also when the video is a long and short pair. */
    var K = both ? ['long', 'short'] : [P.format], WR = {}, NOW = {}, box, t0 = 0; function vid(k) { return k === P.format ? P : tw0 }
    K.forEach(function (k) { WR[k] = k === P.format ? w : tw0.write || (tw0.write = {}) });
    function need(k) { return WR[k].words || Wr.defaultWords(k) }      // asked each time: the length can change while this page is open
    function cap(k) { return k === 'long' ? 'Long' : 'Short' }
    function packAll(o) { return K.filter(function (k) { return o[k] }).map(function (k) { return Wr.pack(o[k].plan, o[k].body, both ? k : '') }).join('\n') }
    function readBox(t) { var o = {}; if (both) { var q = Wr.split(t, need('long'), need('short')); K.forEach(function (k) { if (q[k]) o[k] = { plan: q[k].plan, body: q[k].body } }) } else { var L = Wr.read(t), x = L.filter(function (y) { return y.k === P.format })[0] || L[0]; if (x) o[P.format] = { plan: x.plan, body: x.body } } return o }
    function startText() { if (both ? w.bothText : w.reply) return both ? w.bothText : w.reply; if (!both) return ''; var o = {}; K.forEach(function (k) { var L = Wr.read(WR[k].reply || ''); if (L.length) o[k] = { plan: L[0].plan, body: L[0].body } }); return packAll(o) }
    function keepBox() { if (both) w.bothText = box.value; else w.reply = box.value; save() }
    box = h('textarea', { class: 'area', style: { minHeight: '120px' }, 'aria-label': 'The reply', placeholder: 'Paste the whole reply here, copied any way you like. The app takes the script' + (both ? 's' : '') + ' out of it.' }, startText());
    var lines = h('div', { class: 'stack', style: { gap: '4px', marginTop: '8px', fontSize: '12.5px' }, 'aria-live': 'polite' }), useBtn = h('button', { class: 'btn primary', onclick: useIt }, icon('check'), h('span', null, 'Use this script')), fixBtn = h('button', { class: 'btn', title: 'Asks the chat to change only the places that need it', onclick: copyFix }, icon('copy'), h('span', null, 'Copy the fix'));
    box.addEventListener('input', function () { clearTimeout(t0); keepBox(); t0 = setTimeout(paintChecks, 150) });
    box.addEventListener('paste', function (e) { var t = e.clipboardData && e.clipboardData.getData('text') || ''; if (Wr.words(t).length > 60 || Wr.parseFix(t)) { e.preventDefault(); take(t) } });
    /* a pasted reply: both scripts, one of them (the other stays), or the fixed sentences */
    function take(t) {
      if (/PROMPT W0[12]\b/.test(t.slice(0, 300))) { toast('This is the prompt, not the reply. In the chat, copy the reply first.', 'warn', 8000); return }
      var was = box.value, had = readBox(was), F = Wr.parseFix(t), msg, kind = 'ok';
      if (F && F.length) {
        if (!K.some(function (k) { return had[k] })) { toast('These are fixed sentences, but there is no script here to put them in.', 'warn', 8000); return }
        var n = 0, miss = []; F.forEach(function (x) { var KK = x.k && had[x.k] ? [x.k] : K.filter(function (k) { return had[k] }), ok = false; KK.forEach(function (k) { if (ok) return; var r = Wr.applyFix(clean(had[k]).body, [x]); if (r.n) { had[k] = { plan: had[k].plan, body: r.text }; ok = true } }); if (ok) n++; else miss.push(x.old) });
        box.value = packAll(had); msg = n ? plural(n, 'place') + ' fixed.' : 'Nothing was changed.'; if (miss.length) { kind = 'warn'; msg += ' ' + plural(miss.length, 'old sentence') + ' could not be found: "' + miss[0].slice(0, 70) + '"' }
      } else {
        var neu = readBox(t); if (!K.some(function (k) { return neu[k] })) { toast('No script was found in what you pasted.', 'warn', 8000); return }
        var got = K.filter(function (k) { return neu[k] }), kept = K.filter(function (k) { return !neu[k] && had[k] }); kept.forEach(function (k) { neu[k] = had[k] }); box.value = kept.length ? packAll(neu) : t; msg = both ? got.map(cap).join(' and ') + ' script' + (got.length > 1 ? 's' : '') + ' in.' + (kept.length ? ' The ' + kept[0] + ' one stays.' : '') : 'The script is in.';
      }
      keepBox(); paintChecks(); toast(msg, kind, 8000, was.trim() ? { label: 'Undo', do: function () { box.value = was; keepBox(); paintChecks() } } : null);
    }
    function pasteIt() { if (!navigator.clipboard || !navigator.clipboard.readText) { box.focus(); toast('Press Ctrl and V in the box.', 'info'); return } navigator.clipboard.readText().then(function (t) { if (!t.trim()) toast('The clipboard is empty. Copy the whole reply in the chat first.', 'warn'); else take(t) }, function () { box.focus(); toast('Press Ctrl and V in the box.', 'info') }) }
    function clean(x) { return w.noTidy ? { body: x.body, done: [] } : (function (q) { return { body: q.text, done: q.done } })(Wr.tidy(x.body)) }
    function look() { var o = readBox(box.value); NOW = {}; K.forEach(function (k) { if (!o[k]) return; var c = clean(o[k]); if (!Wr.words(c.body).length) return; NOW[k] = { plan: o[k].plan, body: c.body, done: c.done, r: Wr.check(c.body, need(k), { blueprint: bp, plan: o[k].plan ? Wr.plan(o[k].plan) : null }) } }); return NOW }
    function copyW(k) {
      if (!topicDone) { toast('Choose the story in step 3 first.', 'warn'); return } if (!w.bp) { w.bp = bp.id; save() } var o = { words: need(k || K[0]), story: Wr.storyFor(w.story, pick), blueprint: bp, format: k || K[0] };
      if (k) { var other = k === 'long' ? 'short' : 'long', os = NOW[other] ? NOW[other].body : vid(other).script; o.twin = { format: other, script: os || '', names: P.shared && P.shared.names } } else if (both) o.also = { words: need('short'), format: 'short' }; else { var tw = twinOf(P); if (tw && (tw.script || '').trim()) o.twin = { format: tw.format, script: tw.script, names: P.shared && P.shared.names } }
      copyText(Wr.prompt(o), k ? 'The prompt for the ' + k + ' script is copied' : both ? 'The prompt for both scripts is copied' : 'The script prompt (W01) is copied', 'Paste it into the same chat, with web search on. Then paste the reply here.');
    }
    function copyFix() { look(); var parts = K.filter(function (k) { return NOW[k] && NOW[k].r.fixes.length }).map(function (k) { return { k: both ? k : '', text: NOW[k].body, want: need(k), lines: NOW[k].r.fixes } }); if (parts.length) copyText(Wr.fixPrompt(parts), 'The fix prompt (W02) is copied', 'Paste it into the same chat, then paste the reply here. The app puts the new sentences in.') }
    var SHOW = K[0];
    function paintChecks() {
      look(); var any = Wr.words(box.value).length, have = K.filter(function (k) { return NOW[k] }), nf = 0, tidy = []; have.forEach(function (k) { nf += NOW[k].r.fixes.length; tidy = tidy.concat(NOW[k].done) });
      useBtn.disabled = !have.length; useBtn.lastChild.textContent = !both ? 'Use this script' : have.length === 1 ? 'Use the ' + have[0] + ' script' : 'Use both scripts'; fixBtn.style.display = nf ? '' : 'none'; fixBtn.lastChild.textContent = 'Copy the fix (' + nf + ')';
      lines.replaceChildren.apply(lines, K.map(function (k) {
        var x = NOW[k], c = Wr.words(vid(k).script || '').length, N = both ? cap(k) + ': ' : ''; if (!x) return both ? h('div', { class: 'row', style: { gap: '8px' } }, h('span', { class: any ? 't-warn' : 'muted' }, N + (c ? 'has a script (' + c + ' words)' : any ? 'not in this reply' : 'no script yet')), any && !c ? h('button', { class: 'btn small', onclick: function () { copyW(k) } }, icon('copy'), 'Copy the prompt for the ' + k + ' one') : null) : null;
        return h('div', { class: x.r.bad ? 't-bad' : x.r.fixes.length ? 't-warn' : 't-ok' }, N + x.r.words + ' words, about ' + Wr.fmt(x.r.secs) + ' · ' + (x.r.bad ? x.r.bad + ' to fix' + (x.r.fixes.length > x.r.bad ? ', ' + (x.r.fixes.length - x.r.bad) + ' could be better' : '') : x.r.fixes.length ? 'can be used, ' + x.r.fixes.length + ' could be better' : 'follows the guide') + '. Details on the right.');
      }).filter(Boolean).concat(tidy.length || (w.noTidy && any) ? [h('div', { class: 'row muted', style: { gap: '8px' } }, h('span', { title: tidy.join('\n') }, w.noTidy ? 'Small fixes by the app are off.' : 'The app put ' + plural(tidy.length, 'small thing') + ' right: ' + tidy.slice(0, 3).join(', ') + (tidy.length > 3 ? '…' : '')), h('button', { class: 'btn small', onclick: function () { w.noTidy = !w.noTidy; save(); paintChecks() } }, w.noTidy ? 'Turn on' : 'Undo'))] : []));
      if (!NOW[SHOW]) SHOW = have[0] || K[0]; var y = NOW[SHOW], r = y && y.r;
      if (!y) { checkBox.replaceChildren(h('div', { class: 'muted', style: { fontSize: '12.5px' } }, 'Paste a reply to check it against the guide.')); return }
      function line(l) { return h('div', { class: 'wr-check ' + (l.level === 'ok' ? 't-ok' : l.level === 'warn' ? 't-warn' : 't-bad') }, h('span', null, (l.level === 'ok' ? 'PASS ' : l.level === 'warn' ? 'LOOK ' : 'FIX ') + l.label), h('span', { class: 'mono' }, l.val)) }
      var bad = r.lines.filter(function (l) { return l.level !== 'ok' }).sort(function (a, b) { return (a.level === 'bad' ? 0 : 1) - (b.level === 'bad' ? 0 : 1) }), good = r.lines.filter(function (l) { return l.level === 'ok' }), T = r.pace.secs || 1;
      checkBox.replaceChildren.apply(checkBox, [have.length > 1 ? seg(have.map(function (k) { return { id: k, label: cap(k) + ' script' } }), SHOW, function (k) { SHOW = k; paintChecks() }) : null,
        h('div', { class: 'glass' }, h('b', { class: r.bad ? 't-bad' : r.warn ? 't-warn' : 't-ok' }, r.bad ? r.bad + ' to fix' + (r.warn ? ', ' + r.warn + ' to look at' : '') : r.warn ? 'Good · ' + r.warn + ' to look at' : 'Follows the guide'), h('div', { class: 'muted mono', style: { fontSize: '12px', marginTop: '3px' } }, r.words + ' words · about ' + Wr.fmt(r.secs) + ' of speech')),
        h('div', { class: 'glass wr-pace' }, h('b', null, 'Where it gets slow'), h('div', { class: 'wr-strip', role: 'img', 'aria-label': 'The script from start to end; amber parts have no turn for a long time' }, r.pace.gaps.map(function (g) { return h('i', { class: g.s > r.limit ? 'slow' : '', style: { width: (100 * g.s / T) + '%' }, title: Wr.fmt(g.from) + ' to ' + Wr.fmt(g.to) + (g.s > r.limit ? ': no turn for ' + Math.round(g.s) + ' s' : '') }) })), h('div', { class: 'row mono wr-ends' }, h('span', null, '0:00'), h('span', null, Wr.fmt(T))), (function (S) { return S.length ? S.sort(function (a, b) { return b.s - a.s }).slice(0, 3).map(function (g) { return h('div', { class: 't-warn' }, Wr.fmt(g.from) + ' to ' + Wr.fmt(g.to) + ', from "' + g.text.slice(0, 60) + '"') }) : h('div', { class: 't-ok' }, 'No slow part: something turns all the time.') })(r.pace.gaps.filter(function (g) { return g.s > r.limit })))
      ].filter(Boolean).concat(bad.map(line), [h('button', { class: 'btn small', 'aria-expanded': String(!!w.showOk), style: { alignSelf: 'flex-start' }, onclick: function () { w.showOk = !w.showOk; save(); paintChecks() } }, (w.showOk ? 'Hide the ' : 'Show the ') + good.length + ' passed')], w.showOk ? good.map(line) : []));
    }
    function useIt() {
      look(); var have = K.filter(function (k) { return NOW[k] }), bad = []; if (!have.length) { box.classList.add('field-bad'); toast('Paste the reply first.', 'warn'); return }
      have.forEach(function (k) { NOW[k].r.lines.forEach(function (l) { if (l.level === 'bad') bad.push((both ? cap(k) + ' · ' : '') + l.label + ': ' + l.val) }) });
      function put() {
        have.reduce(function (p, k) { return p.then(function () { var v = vid(k), txt = NOW[k].body, old = (v.script || '').trim(); return (old && old !== txt ? S.snapshot(v, 'Before a new script').catch(function () { }) : Promise.resolve()).then(function () { WR[k].reply = Wr.pack(NOW[k].plan, txt); delete WR[k].fromAudio; if (!w.bp) w.bp = bp.id; if (v !== P && v.timing && old !== txt) { v.timing = null; v.cuts = [] } v.script = txt; return v === P ? save(true) : S.put(v) }) }) }, Promise.resolve()).then(function () {
          var all = K.every(function (k) { return (vid(k).script || '').trim() }); if (all) AUDIOTAB = 'inputs'; render();
          toast(!both ? 'The script is in the Script box. Make the voice from it, then drop the audio here.' : have.length === 2 ? 'Both scripts are in. Make a voice for each one, then drop the audio here (Long and Short are at the top).' : 'The ' + have[0] + ' script is in' + (all ? '. Make its voice, then drop the audio here.' : '. The ' + (have[0] === 'long' ? 'short' : 'long') + ' one is still missing.'), 'ok', 10000);
        }, function (e) { toast('The script could not be saved: ' + (e && e.message || e), 'bad', 10000) });
      }
      if (!bad.length) return put();
      modal({ title: 'The script has ' + bad.length + ' thing' + (bad.length > 1 ? 's' : '') + ' to fix', body: h('div', { class: 'stack', style: { gap: '6px' } }, bad.map(function (x) { return h('div', { class: 't-bad', style: { fontSize: '13px' } }, x) }), h('p', { class: 'muted', style: { fontSize: '12.5px' } }, 'Best: press "Copy the fix", paste it in the chat, and paste the reply here. Or use it as it is.')), actions: [{ label: 'Copy the fix', do: copyFix }, { label: 'Use it anyway', primary: true, do: put }] });
    }
    var BPN = { chain: 'Problem Chain', nyenz5: '5 beats', rescue8: 'Broken-rule rescue' };
    var s4 = h('div', { class: 'fieldgroup wr-step' + (topicDone ? '' : ' wr-wait') }, stepHead(4, both ? 'Write both scripts' : 'Write the script', K.every(function (k) { return (vid(k).script || '').trim() })),
      w.fromAudio ? h('div', { class: 'wr-from-audio', style: { marginBottom: '8px' } }, icon('wave'), h('span', null, 'The script now follows your audio (the audio wins). A new reply here would replace it.')) : null,
      h('span', { class: 'label', style: { margin: '0 0 6px' } }, 'How the story is told'), h('div', { class: 'row', style: { gap: '10px' } }, seg(allBps().slice().sort(function (a, b) { return (a.id === 'chain' ? 0 : 1) - (b.id === 'chain' ? 0 : 1) }).map(function (b) { return { id: b.id, label: BPN[b.id] || b.blueprint_name } }), bp.id, function (id) { w.bp = id; save(true); render() }), h('button', { class: 'btn small', title: 'Make a story shape from reference shorts, or manage yours', onclick: blueprintModal }, icon('plus'), 'Blueprints')),
      h('div', { class: 'muted', style: { fontSize: '12px', margin: '6px 0 12px' } }, bp.archetype_summary),
      h('div', { class: 'row', style: { gap: '8px', marginBottom: '8px' } }, h('button', { class: 'btn primary', onclick: function () { copyW() } }, icon('copy'), both ? 'Copy the prompt for both' : 'Copy script prompt W01'), h('button', { class: 'btn', onclick: pasteIt }, icon('paste'), 'Paste the reply'), h('span', { class: 'muted', style: { fontSize: '12px' } }, !topicDone ? 'Choose the story in step 3 first.' : both ? 'One prompt, one reply, two scripts.' : 'Paste it into the same chat.')),
      box, lines, h('div', { class: 'row', style: { gap: '8px', marginTop: '8px' } }, useBtn, fixBtn, h('button', { class: 'btn', onclick: function () { var was = box.value; box.value = ''; keepBox(); paintChecks(); if (was.trim()) toast('The reply was cleared.', 'info', 8000, { label: 'Undo', do: function () { box.value = was; keepBox(); paintChecks() } }) } }, 'Clear')));
    var left = h('div', { class: 'card' }, s1, s3, s2, s4);
    var right = h('div', { class: 'panel' }, h('h2', null, 'Guide checks'), h('p', { class: 'sub' }, 'The NYENZ LEARN guide, the story shape and the Zack D. Films lessons, checked on the pasted script.'), checkBox, beatBox);
    paintLen(); paintChecks();
    left.classList.add('scrollbox'); right.classList.add('scrollbox');
    return h('div', { class: 'cols fitcols tabpane' }, left, right);
  }
  /* ================= narration in parts: several audio files of one video, joined into one ================= */
  var PARTPLAY = null, JOINING = false;
  function audioParts() { return P.audioParts && P.audioParts.length ? P.audioParts : (P.audio ? [{ name: P.audio.name, size: P.audio.size, type: P.audio.type, duration: P.audio.duration, key: P.id + ':audio', legacy: true }] : []) }
  function isAudio(f) { return /^audio\//.test(f.type) || /\.(wav|mp3|m4a|ogg|webm|aac|flac)$/i.test(f.name) }
  function partKey() { return P.id + ':audio:p:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }
  /* make sure every part has its own copy (the old single file becomes part 1) */
  function ownParts() {
    var list = audioParts();
    if (!list.length || !list[0].legacy) return Promise.resolve(list.slice());
    var k = partKey();
    return S.getBlob(P.id + ':audio').then(function (b) { if (!b) return []; return S.putBlob(k, b).then(function () { var x = Object.assign({}, list[0]); delete x.legacy; x.key = k; return [x] }) });
  }
  function addAudioParts(files, replaceAt) {
    files = Array.prototype.slice.call(files || []);
    var bad = files.filter(function (f) { return !isAudio(f) }); if (bad.length) { toast(bad[0].name + ' is not audio. Pick WAV, MP3 or M4A files.', 'bad'); return Promise.resolve() }
    if (!files.length) return Promise.resolve();
    if (replaceAt == null && !audioParts().length && files.length === 1) { takeAudio(files[0]); return Promise.resolve() } // one file: exactly as before
    files.sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }) });
    return ownParts().then(function (list) {
      return files.reduce(function (pr, f) { return pr.then(function (acc) { var k = partKey(); return S.putBlob(k, f).then(function () { acc.push({ name: f.name, size: f.size, type: f.type, key: k }); return acc }) }) }, Promise.resolve([])).then(function (added) {
        var old = null;
        if (replaceAt != null) { old = list[replaceAt]; list.splice(replaceAt, 1, added[0]) } else list = list.concat(added);
        P.audioParts = list;
        return joinAudio().then(function () { if (old && old.key && old.key !== P.id + ':audio') S.delBlob && S.delBlob(old.key) });
      });
    }).catch(function (e) { JOINING = false; render(); toast('The audio parts could not be added: ' + (e && e.message || e) + '.', 'bad', 9000) });
  }
  /* join: trim the silence at the ends, match the loudness of every part, 0.6 s pause between parts, one WAV (44.1 kHz mono) */
  function joinAudio() {
    var list = P.audioParts || [];
    if (!list.length) { P.audio = null; P.audioParts = null; return save(true).then(render) }
    JOINING = true; render();
    var had = !!P.timing;
    function done(blob, dur, name, meta) {
      return S.putBlob(P.id + ':audio', blob).then(function () {
        P.audio = { name: name, size: blob.size, type: blob.type || 'audio/wav', duration: Math.round(dur * 100) / 100, parts: list.length };
        if (had) { S.snapshot(P, 'Before new audio parts'); P.timing = null; P.cuts = [] }
        JOINING = false; loadAudio(); return save(true);
      }).then(function () { render(); toast(list.length === 1 ? 'Audio ready.' : 'Joined ' + list.length + ' parts into one narration (' + fmtLen(dur) + ')' + (meta || '') + '.' + (had ? ' Press "Listen and split" again.' : ''), 'ok', 9000) });
    }
    if (list.length === 1) return S.getBlob(list[0].key).then(function (b) { return probeDur(b).then(function (d) { list[0].duration = d; return done(b, d, list[0].name) }) });
    var dec = new OfflineAudioContext(1, 1, 44100);
    return Promise.all(list.map(function (p) { return S.getBlob(p.key).then(function (b) { if (!b) throw new Error(p.name + ' is missing; add it again'); return b.arrayBuffer() }).then(function (ab) { return dec.decodeAudioData(ab) }) })).then(function (bufs) {
      var info = bufs.map(function (b) {
        var d = b.getChannelData(0), n = d.length, sr = b.sampleRate, pk = 0, i; for (i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i]));
        var thr = pk * .02, w = Math.max(1, Math.floor(sr * .01)), first = 0, last = n, levels = [];
        for (i = 0; i + w <= n; i += w) { var e = 0; for (var j = i; j < i + w; j++) e += d[j] * d[j]; var r = Math.sqrt(e / w); if (r > thr) { if (!first) first = i || 1; last = i + w } if (r > pk * .05) levels.push(r) }
        var a = Math.max(0, (first || 1) / sr - .08), z = Math.min(b.duration, last / sr + .15), lv = levels.length ? levels.reduce(function (x, y) { return x + y }, 0) / levels.length : pk;
        return { buf: b, a: a, len: Math.max(.05, z - a), lv: lv || 1e-6 };
      });
      var sorted = info.map(function (x) { return x.lv }).sort(function (x, y) { return x - y }), target = sorted[sorted.length >> 1], gap = .6, total = 0;
      info.forEach(function (x, i) { x.gain = Math.max(.5, Math.min(3, target / x.lv)); x.at = total; total += x.len + (i < info.length - 1 ? gap : 0); list[i].duration = Math.round(x.buf.duration * 100) / 100; list[i].gain = Math.round(x.gain * 100) / 100 });
      var ctx = new OfflineAudioContext(1, Math.ceil(total * 44100), 44100);
      info.forEach(function (x) { var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = x.buf; g.gain.value = x.gain; s.connect(g); g.connect(ctx.destination); s.start(x.at, x.a, x.len) });
      return ctx.startRendering().then(function (out) {
        var d = out.getChannelData(0), pk = 0, i; for (i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i]));
        if (pk > .89) for (i = 0; i < d.length; i++) d[i] *= .89 / pk; // never clip
        var moved = info.filter(function (x) { return Math.abs(x.gain - 1) > .12 }).length;
        return done(window.FORGE.wav(out), out.duration, 'Narration · ' + list.length + ' parts joined', moved ? ', loudness matched' : '');
      });
    }).catch(function (e) { JOINING = false; render(); toast('The parts could not be joined: ' + (e && e.message || e) + '. Check that every file plays.', 'bad', 10000) });
  }
  function probeDur(blob) { return new Promise(function (res) { var a = new Audio(), u = URL.createObjectURL(blob); a.preload = 'metadata'; a.src = u; a.onloadedmetadata = function () { URL.revokeObjectURL(u); res(isFinite(a.duration) ? a.duration : 0) }; a.onerror = function () { URL.revokeObjectURL(u); res(0) } }) }
  function playPart(p, btn) {
    if (PARTPLAY && PARTPLAY.key === p.key) { PARTPLAY.el.pause(); PARTPLAY = null; render(); return }
    if (PARTPLAY) PARTPLAY.el.pause();
    S.getBlob(p.key).then(function (b) { if (!b) { toast('That part is missing. Replace it.', 'bad'); return } var el = new Audio(URL.createObjectURL(b)); PARTPLAY = { key: p.key, el: el }; el.onended = function () { PARTPLAY = null; render() }; el.play().catch(function () { PARTPLAY = null; toast('This browser could not play that part.', 'bad') }); render() });
  }
  function partsBox() {
    var list = audioParts(); if (!list.length) return null;
    var add = h('input', { type: 'file', multiple: true, accept: 'audio/*,.wav,.mp3,.m4a,.ogg,.webm', class: 'hidden-file', 'aria-label': 'Add audio parts' });
    add.addEventListener('change', function () { if (add.files.length) addAudioParts(add.files) });
    function move(i, d) { ownParts().then(function (l) { var j = i + d; if (j < 0 || j >= l.length) return; var t = l[i]; l[i] = l[j]; l[j] = t; P.audioParts = l; joinAudio() }) }
    return h('div', { class: 'ap-box' },
      h('div', { class: 'row', style: { gap: '8px' } }, h('b', { style: { fontSize: '12.5px' } }, list.length > 1 ? 'Audio parts, joined in this order' : 'Long video? Add the next part'), h('div', { class: 'grow' }),
        JOINING ? h('span', { class: 't-warn', style: { fontSize: '12px' } }, 'Joining…') : null,
        h('button', { class: 'btn small', disabled: JOINING ? true : null, title: 'Add part 2, part 3… of the same narration', onclick: function () { add.click() } }, icon('plus'), 'Add part'), add),
      list.length > 1 ? h('div', { class: 'ap-list' }, list.map(function (p, i) {
        var rep = h('input', { type: 'file', accept: 'audio/*,.wav,.mp3,.m4a,.ogg,.webm', class: 'hidden-file', 'aria-label': 'Replace part ' + (i + 1) });
        rep.addEventListener('change', function () { if (rep.files[0]) addAudioParts([rep.files[0]], i) });
        var on = PARTPLAY && PARTPLAY.key === p.key;
        return h('div', { class: 'ap-row' }, h('span', { class: 'mono ap-n' }, String(i + 1)),
          h('button', { class: 'btn small', 'aria-label': on ? 'Stop' : 'Play part ' + (i + 1), title: on ? 'Stop' : 'Hear this part', onclick: function () { playPart(p) } }, icon(on ? 'stop' : 'play')),
          h('div', { style: { minWidth: 0, flex: 1 } }, h('div', { class: 'nm' }, p.name), h('div', { class: 'muted mono', style: { fontSize: '11px' } }, (p.duration ? fmtLen(p.duration) : '') + (p.gain && Math.abs(p.gain - 1) > .12 ? ' · loudness ×' + p.gain : ''))),
          h('button', { class: 'btn small', disabled: i === 0 || JOINING ? true : null, 'aria-label': 'Move up', title: 'Move up', onclick: function () { move(i, -1) } }, h('span', { style: { display: 'inline-flex', transform: 'rotate(-90deg)' } }, icon('chev'))),
          h('button', { class: 'btn small', disabled: i === list.length - 1 || JOINING ? true : null, 'aria-label': 'Move down', title: 'Move down', onclick: function () { move(i, 1) } }, h('span', { style: { display: 'inline-flex', transform: 'rotate(90deg)' } }, icon('chev'))),
          h('button', { class: 'btn small', disabled: JOINING ? true : null, title: 'Put a new recording in place of this part', onclick: function () { rep.click() } }, 'Replace'), rep,
          h('button', { class: 'btn small danger', disabled: JOINING ? true : null, 'aria-label': 'Remove part ' + (i + 1), title: 'Remove this part', onclick: function () {
            modal({ title: 'Remove part ' + (i + 1) + ' (' + p.name + ')?', body: h('p', { style: { fontSize: '13px' } }, 'The other parts are joined again without it.'), actions: [{ label: 'Remove it', danger: true, primary: true, do: function () { ownParts().then(function (l) { var gone = l.splice(i, 1)[0]; P.audioParts = l; return joinAudio().then(function () { if (gone && S.delBlob) S.delBlob(gone.key) }) }) } }] });
          } }, icon('trash')));
      })) : h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '4px' } }, 'If your voice tool spoils long texts, make the voice in parts (see "Voice it in parts" above) and add them here in order. The app joins them into one narration.'));
  }
  /* the script cut into voice parts of about 2.5 minutes, each ready to copy into the voice tool */
  function voicePartsBox(text) {
    var Wr = window.SCRIPTW; if (!Wr) return null;
    var n = Wr.words(text).length, max = P.voiceMax || 405; if (n < 430) return null;
    var vp = Wr.voiceParts(text, max), open = P.voiceOpen !== false;
    var head = h('div', { class: 'collapse-head' + (open ? ' open' : '') }, icon('chev', 'chev'), h('b', null, 'Voice it in parts'), h('span', { class: 'muted' }, vp.length + ' parts · free voices often spoil after a few minutes'));
    head.addEventListener('click', function () { P.voiceOpen = !open; save(); render() });
    var body = open ? h('div', { style: { marginTop: '10px' } },
      h('div', { class: 'row', style: { gap: '10px', marginBottom: '8px' } }, h('span', { class: 'muted', style: { fontSize: '12px' } }, 'Each part at most'), seg([{ id: '324', label: '2:00' }, { id: '405', label: '2:30' }, { id: '486', label: '3:00' }], String(max), function (id) { P.voiceMax = +id; save(); render() })),
      h('div', { class: 'stack', style: { gap: '6px' } }, vp.map(function (v) { return h('div', { class: 'row glass', style: { gap: '10px', flexWrap: 'nowrap' } }, h('b', { class: 'mono' }, 'Part ' + v.n), h('span', { class: 'muted mono', style: { fontSize: '11.5px' } }, v.from + '–' + v.to + ' · ' + v.words + ' words'), h('span', { class: 'muted', style: { flex: 1, minWidth: 0, fontSize: '12px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' } }, v.text.slice(0, 80)), h('button', { class: 'btn small', onclick: function () { copyText(v.text, 'Voice part ' + v.n + ' is copied', 'Make its voice, then add the file below as part ' + v.n + '.') } }, icon('copy'), 'Copy part ' + v.n)) })),
      h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '6px' } }, 'Cut only at paragraph ends (or sentence ends), so every part sounds complete. Use the same voice and settings for every part.')) : null;
    return h('div', { class: 'fieldgroup' }, head, body);
  }
  function inputsPane() {
    var area = h('textarea', { class: 'area', placeholder: 'Paste the exact script the narrator reads. Leave a blank line between paragraphs: the app likes to start a new part there.' }, P.script || '');
    var counts = h('div', { class: 'counts' });
    function paintCounts() { var n = words(area.value).length; counts.innerHTML = ''; counts.appendChild(h('span', { class: 'mono' }, n + ' words')); counts.appendChild(h('span', null, 'about ' + fmtLen(n / (window.SCRIPTW ? SCRIPTW.WPS : 2.7)) + ' of speech')) }
    area.addEventListener('input', function () { P.script = area.value; paintCounts(); save() }); paintCounts();
    var file = h('input', { type: 'file', multiple: true, accept: 'audio/*,.wav,.mp3,.m4a,.ogg,.webm', class: 'hidden-file' });
    var drop = h('div', { class: 'drop', tabindex: '0', role: 'button', onclick: function () { file.click() }, onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') file.click() } },
      h('div', { class: 'ico' }, icon('music')), h('div', null, h('div', { class: 'big' }, P.audio ? (P.audioParts && P.audioParts.length > 1 ? 'Drop more parts to add them at the end' : 'Replace the narration audio') : 'Drop the narration audio here'), h('div', { class: 'muted', style: { fontSize: '12px' } }, 'One file, or several parts of the same narration (part 1, part 2…) · WAV, MP3, M4A')), file);
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over') }) });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over') }) });
    function takeFiles(fs) { if (!fs || !fs.length) return; if (fs.length === 1 && !(P.audioParts && P.audioParts.length > 1)) { P.audioParts = null; takeAudio(fs[0]) } else addAudioParts(fs) }
    drop.addEventListener('drop', function (e) { takeFiles(e.dataTransfer.files) });
    file.addEventListener('change', function () { takeFiles(file.files) });
    var playBtn0 = playBtn('all', function () { return 0 }, function () { return (P.timing && P.timing.duration) || (P.audio && P.audio.duration) || 1e9 });
    var line = P.audio ? h('div', { class: 'audio-line' }, playBtn0, h('div', { style: { minWidth: 0, flex: 1 } }, h('div', { class: 'nm' }, P.audio.name), h('div', { class: 'muted mono', style: { fontSize: '11.5px' } }, (P.audio.duration ? fmtLen(P.audio.duration) + ' · ' : '') + (P.audio.size / 1048576).toFixed(1) + ' MB'))) : null;

    var go1 = h('button', { class: 'btn primary', onclick: run }, icon('split'), P.both && twinOf(P) ? (P.timing && twinOf(P).timing ? 'Listen and split both again' : 'Listen and split both') : P.timing ? 'Listen and split again' : 'Listen and split into parts');
    var prog = h('div', { style: { display: BUSY ? '' : 'none', marginTop: '12px' } }, h('div', { class: 'status-line' }, PROG.msg), h('div', { class: 'progress' + (PROG.f == null ? ' indeterminate' : '') }, h('i', { style: { width: ((PROG.f || 0) * 100) + '%' } })));
    if (BUSY) go1.setAttribute('disabled', '');
    var left = h('div', { class: 'card' },
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Format'),
        formatSeg(),
        h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '8px' } }, P.both && twinOf(P) ? 'This is the ' + (P.format === 'long' ? 'long' : 'short') + ' one. Put the ' + (P.format === 'long' ? 'short' : 'long') + ' script and audio in the box beside it.' : P.format === 'long' ? 'Wide 16:9 for YouTube.' : 'Vertical 9:16 for Shorts and TikTok.')),
      h('div', { class: 'fieldgroup' }, h('div', { class: 'row', style: { gap: '8px', marginBottom: '6px' } }, h('span', { class: 'label', style: { margin: 0 } }, (P.format === 'long' ? 'Long' : 'Short') + ' script'), h('div', { class: 'grow' }), (function () { var tf = h('input', { type: 'file', accept: '.txt,text/plain', class: 'hidden-file', 'aria-label': 'Load the script from a file' }); tf.addEventListener('change', function () { var f = tf.files[0]; if (!f) return; f.text().then(function (v) { area.value = v; area.dispatchEvent(new Event('input')) }) }); return h('span', null, h('button', { class: 'btn small', onclick: function () { tf.click() } }, icon('folder'), 'Load .txt'), tf) })()), area, counts, (P.write && P.write.fromAudio) ? h('div', { class: 'wr-from-audio' }, icon('wave'), h('span', null, P.write.fromAudio.empty ? 'Written from your audio.' : 'Taken from your audio: the old script matched only ' + Math.round(P.write.fromAudio.fit * 100) + '%, so what you said wins. The old one is in Versions.')) : null),
      voicePartsBox(P.script || ''),
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, (P.format === 'long' ? 'Long' : 'Short') + ' narration audio'), drop, line, partsBox()),
      pairOf() ? null : twinUploadBox(),
      h('div', { style: { marginTop: '16px' } }, go1, prog));
    var right = h('div', { class: 'panel' }, h('h2', null, 'What the app does'), h('p', { class: 'sub' }, 'You only paste and drop. The rest is automatic.'),
      h('div', { class: 'stack', style: { gap: '8px' } }, [
        ['Listens', 'Whisper hears every word and its time. The first time it downloads the speech model once (about 150 MB).'],
        ['Matches', 'Each heard word is matched to your script, so the spelling is yours and the times are real.'],
        ['Finds the pauses', 'Every piece of speech between pauses goes into the audio map.'],
        ['Splits into parts', 'Parts of 12 to 25 s, cut only at a long pause (0.45 s or more) after a sentence, as the Gilded rulebook says.'],
        ['Fills the plan', 'The times go into the project plan, so Sonnet never has to guess them.']
      ].map(function (x, i) { return h('div', { class: 'glass' }, h('div', { class: 'row', style: { gap: '8px' } }, h('span', { class: 'mono', style: { color: 'var(--gold)' } }, String(i + 1)), h('b', null, x[0])), h('div', { class: 'muted', style: { fontSize: '12.5px', marginTop: '4px' } }, x[1])) })));
    function run() {
      if (!P.audio) { drop.scrollIntoView({ block: 'center', behavior: 'smooth' }); drop.classList.add('field-bad'); setTimeout(function () { drop.classList.remove('field-bad') }, 1200); toast('Add the narration audio first.', 'warn'); return }
      var tb = P.both ? twinOf(P) : null;
      if (tb && !tb.audio) { if (P.twinOpen === false) { P.twinOpen = true; render() } var bx = mainEl.querySelector('.twin-box'); if (bx) { bx.scrollIntoView({ block: 'center', behavior: 'smooth' }); bx.classList.remove('field-bad'); void bx.offsetWidth; bx.classList.add('field-bad') } toast('Add the ' + (tb.format === 'long' ? 'long' : 'short') + ' audio too. In Both, the two go through together.', 'warn', 7000); return }
      analyse();
    }
    if (pairOf()) right = h('div', { class: 'stack' }, h('div', { class: 'card' }, twinUploadBox()), right);
    left.classList.add('scrollbox'); right.classList.add('scrollbox');
    return h('div', { class: 'cols fitcols tabpane' + (pairOf() ? ' even' : '') }, left, right);
  }

  function takeAudio(f) {
    if (!/^audio\//.test(f.type) && !/\.(wav|mp3|m4a|ogg|webm|aac|flac)$/i.test(f.name)) { toast('That file is not audio. Pick a WAV, MP3 or M4A file.', 'bad'); return }
    var probe = new Audio(), url = URL.createObjectURL(f);
    probe.preload = 'metadata'; probe.src = url;
    probe.onloadedmetadata = function () { finish(probe.duration) }; probe.onerror = function () { finish(0) };
    function finish(dur) {
      URL.revokeObjectURL(url);
      S.putBlob(P.id + ':audio', f).then(function () {
        var changed = P.audio && (P.audio.name !== f.name || P.audio.size !== f.size);
        P.audio = { name: f.name, size: f.size, type: f.type, duration: Math.round(dur * 100) / 100 }; P.audioParts = null;
        if (changed && P.timing) { S.snapshot(P, 'Before new audio'); P.timing = null; P.cuts = []; toast('New audio added. Press "Listen and split" again to time it.', 'info') }
        else toast('Audio added: ' + f.name + '.', 'ok');
        loadAudio(); save(true).then(render);
      }).catch(function () { toast('Could not keep that audio file. Try again.', 'bad') });
    }
  }

  /* listen to one video's audio and split it; the audio wins when it says other words than the script */
  function listen(p, status) {
    return S.getBlob(p.id + ':audio').then(function (blob) {
      if (!blob) throw new Error('The audio of "' + p.name + '" is missing. Add it again.');
      return AU.analyse(p.script || '', blob, status);
    }).then(function (r) {
      var wp = p.write = p.write || {}, note = null;
      if (p.timing) S.snapshot(p, 'Before listening again');
      if (r.fromAudio && r.fromAudio.text && r.fromAudio.text !== (p.script || '').trim()) {
        if ((p.script || '').trim()) S.snapshot(p, 'Before the script from the audio');
        p.script = r.fromAudio.text; wp.fromAudio = { fit: r.fromAudio.fit, empty: !!r.fromAudio.empty, at: Date.now() };
        note = r.fromAudio.empty ? 'there was no script, so it was written from the audio' : 'the audio did not match the script (only ' + Math.round(r.fromAudio.fit * 100) + '% the same). The audio wins: the script now follows what is said. The old script is kept in Versions';
      } else if (r.method === 'whisper' && wp.fromAudio) wp.fromAudio = null;
      r.script = p.script; p.timing = r; p.audio.duration = r.duration;
      p.cuts = AU.split(r.words, p.script, r.duration);
      return { r: r, note: note, n: p.cuts.length + 1 };
    });
  }
  function analyse() {
    var t = P.both ? twinOf(P) : null, pair = !!(t && t.audio), mine = P.format === 'long' ? 'Long' : 'Short', its = P.format === 'long' ? 'Short' : 'Long';
    BUSY = true; AUDIOTAB = 'inputs'; PROG = { msg: 'Reading the audio…', f: null }; render();
    function stat(pre) { return function (msg, f) { msg = pre ? pre + ': ' + msg : msg; PROG = { msg: msg, f: f == null ? null : f }; var pl = mainEl.querySelector('.status-line'), bar = mainEl.querySelector('.progress'); if (pl) pl.textContent = msg; if (bar) { bar.classList.toggle('indeterminate', f == null); bar.firstChild.style.width = ((f || 0) * 100) + '%' } } }
    var a, b = null;
    listen(P, stat(pair ? mine + ' (1 of 2)' : '')).then(function (x) { a = x; return save(true) }).then(function () {
      if (!pair) return;
      return listen(t, stat(its + ' (2 of 2)')).then(function (y) { b = y; return S.put(t) });
    }).then(function () {
      BUSY = false; AUDIOTAB = 'parts'; SELPART = 0;
      function line(x, who) { return (who ? who + ': ' : '') + (x.r.method === 'whisper' ? Math.round(x.r.matched * 100) + '% heard clearly, ' + x.n + ' parts' : 'pause timing (Whisper could not run here), ' + x.n + ' parts') + '.' }
      toast(pair ? 'Both done. ' + line(a, mine) + ' ' + line(b, its) : 'Done. ' + line(a, ''), a.r.method === 'whisper' ? 'ok' : 'warn', 9000);
      [[a, pair ? mine : 'Your'], [b, its]].forEach(function (z) { if (z[0] && z[0].note) { var who = z[1]; setTimeout(function () { toast(who + ' video: ' + z[0].note + '.', 'info', 12000) }, 60) } });
      render();
    }).catch(function (e) { BUSY = false; render(); toast('Could not finish: ' + (e && e.message || e), 'bad', 9000) });
  }

  function partsPane(T, parts) {
    if (SELPART >= parts.length) SELPART = 0;
    var bad = parts.filter(function (p, i) { return AU.check(p, i === parts.length - 1).some(function (c) { return c.level === 'bad' }) }).length;
    var warn = parts.filter(function (p, i) { return AU.check(p, i === parts.length - 1).length }).length;
    var wps = T.words.length / Math.max(1, T.duration), guessed = (T.guessed || []).filter(Boolean).length;
    var heard = T.method === 'whisper' ? Math.round((1 - guessed / Math.max(1, T.words.length)) * 100) : null;
    var box = h('div', { class: 'tabpane fitpane' },
      h('div', { class: 'chips' },
        chip(fmtT(T.duration), 'long'), chip(String(T.words.length), 'words'), chip(String(parts.length), parts.length === 1 ? 'part' : 'parts', bad ? 'bad' : warn ? 'warn' : 'ok', bad || warn ? plural(warn, 'part') + ' to look at' : 'Every part follows the rules'),
        chip(wps.toFixed(1), 'words a second', wps < AU.RULES.wpsLow || wps > AU.RULES.wpsHigh ? 'warn' : 'ok'),
        heard == null ? h('button', { class: 'chip warn click', title: 'Why are the times estimated?', onclick: function () { modal({ title: 'The times are estimated', body: h('p', { class: 'muted', style: { fontSize: '13px', lineHeight: 1.6, margin: 0 } }, 'Whisper could not run in this browser, so words were placed from the pauses (rulebook timing level B). Use Chrome or Edge and press "Listen and split again" for exact times.'), actions: [{ label: 'Listen and split again', primary: true, do: function () { analyse() } }] }) } }, h('b', null, 'Times estimated'), h('span', null, 'from pauses · why?'))
          : chip(heard + '%', 'heard clearly', heard >= 90 ? 'ok' : 'warn')));
    if (T.script != null && T.script !== P.script) box.appendChild(h('div', { class: 'warnline' },
      h('div', { class: 'row' }, h('div', { style: { flex: 1, minWidth: '220px' } }, h('b', null, 'The script changed after the timing was made. '), h('span', { class: 'muted' }, 'The parts below still use the old words. Listen again so the words, times and parts match.')),
        h('button', { class: 'btn primary', onclick: function () { analyse() } }, icon('split'), 'Listen and split again'))));
    // the 'times are estimated' note is the orange chip above (click it for why)
    box.appendChild(timeline(T, parts));
    var listBox = h('div', { class: 'plist scrollbox' }, parts.map(function (p, i) {
      var checks = AU.check(p, i === parts.length - 1), lvl = checks.some(function (c) { return c.level === 'bad' }) ? 'bad' : checks.length ? 'warn' : '';
      return h('div', { class: 'pitem ' + lvl + (i === SELPART ? ' on' : ''), onclick: function () { if (SELPART !== i) { SELPART = i; SELWORD = -1; render() } } },
        h('div', { class: 'num' }, String(p.id)),
        h('div', { style: { minWidth: 0 } },
          h('div', { class: 'hd' }, h('span', { class: 'mono' }, fmtT(p.start) + ' – ' + fmtT(p.end)), h('span', { class: 'mono muted' }, p.len.toFixed(1) + ' s'), h('span', { class: 'mono muted' }, p.wps.toFixed(1) + ' w/s'),
            checks.length ? h('span', { class: lvl === 'bad' ? 't-bad' : 't-warn' }, checks[0].short) : h('span', { class: 't-ok' }, 'Good')),
          h('div', { class: 'txt' }, p.text)),
        playBtn('part' + i, function () { return p.start }, function () { return p.end }));
    }));
    function markSel() { Array.prototype.forEach.call(listBox.children, function (c, k) { c.classList.toggle('on', k === SELPART) }) }
    var det = partDetail(T, parts[SELPART], SELPART === parts.length - 1); det.classList.add('scrollbox');
    box.appendChild(h('div', { class: 'cols fitcols grow-row', style: { marginTop: '12px' } }, listBox, det));
    return box;
  }

  function timeline(T, parts) {
    var wrap = h('div', { class: 'tl' }), scroller = h('div', { class: 'scroller' }), inner = h('div', { class: 'inner' }), cv = h('canvas');
    scroller.appendChild(inner); inner.appendChild(cv); wrap.appendChild(scroller);
    var gaps = AU.gaps(T.words, P.script), cutSet = {}; (P.cuts || []).forEach(function (c) { cutSet[c] = 1 });
    var head = h('div', { class: 'head', style: { display: 'none' } });
    wrap.appendChild(h('div', { class: 'bar2' }, h('span', { class: 'legend' }, h('i'), 'Cut between parts'), h('span', { class: 'legend' }, h('i', { class: 'c' }), 'Other long pause after a sentence (click to cut here)'), h('div', { class: 'grow' }),
      h('button', { class: 'btn small', onclick: function () { S.snapshot(P, 'Before automatic split'); remember('the automatic split'); P.cuts = AU.split(T.words, P.script, T.duration); save(); toast('Split again automatically: ' + (P.cuts.length + 1) + ' parts.', 'ok', 6000, undoAct); render() } }, icon('split'), 'Split again automatically'),
      h('button', { class: 'btn small', title: 'Copy all the words of this ' + (P.format === 'long' ? 'long video' : 'short'), onclick: function () { copyText((P.script || parts.map(function (p) { return p.text }).join('\n\n')).trim(), 'The whole script of the ' + (P.format === 'long' ? 'long video' : 'short') + ' is copied', 'Paste it where you want.') } }, icon('copy'), 'Copy whole script')));
    function layout() {
      var W = Math.max(200, scroller.clientWidth - 24), pps = Math.max(W / T.duration, 9), full = Math.ceil(T.duration * pps);
      inner.style.width = full + 'px';
      Array.prototype.slice.call(inner.querySelectorAll('.part,.cut,.shade,.ruler')).forEach(function (n) { n.remove() });
      var dpr = window.devicePixelRatio || 1; cv.width = full * dpr; cv.height = 80 * dpr; cv.style.width = full + 'px';
      var g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, full, 80);
      var pk = T.peaks || [], n = pk.length;
      // speech pieces (the audio map) as a faint band, then the waveform
      g.fillStyle = 'rgba(255,255,255,.05)'; (T.map || []).forEach(function (m) { g.fillRect(m[0] * pps, 0, (m[1] - m[0]) * pps, 80) });
      var grad = g.createLinearGradient(0, 0, 0, 80); grad.addColorStop(0, '#b9b2a4'); grad.addColorStop(.5, '#ECE6D8'); grad.addColorStop(1, '#b9b2a4');
      g.fillStyle = grad;
      for (var x = 0; x < full; x++) { var v = pk[Math.min(n - 1, Math.floor(x / full * n))] || 0, hh = Math.max(1, v * 36); g.fillRect(x, 40 - hh, 1, hh * 2) }
      var sel = parts[SELPART]; if (sel) inner.appendChild(h('div', { class: 'shade', style: { left: sel.start * pps + 'px', width: (sel.end - sel.start) * pps + 'px' } }));
      parts.forEach(function (p, i) {
        var checks = AU.check(p, i === parts.length - 1), lvl = checks.some(function (c) { return c.level === 'bad' }) ? ' bad' : checks.length ? ' warn' : '';
        inner.appendChild(h('div', { class: 'part' + (i === SELPART ? ' on' : '') + lvl, style: { left: p.start * pps + 1 + 'px', width: Math.max(10, (p.end - p.start) * pps - 2) + 'px' }, title: 'Part ' + p.id + ': ' + p.len.toFixed(1) + ' s', onclick: function () { SELPART = i; SELWORD = -1; render(); CURKEY = 'part' + i; playRange(p.start, p.end) } }, 'Part ' + p.id + ' · ' + p.len.toFixed(0) + ' s'));
      });
      gaps.forEach(function (gp) {
        var isCut = cutSet[gp.after + 1]; if (!isCut && !AU.isCandidate(gp)) return;
        var c = h('div', { class: 'cut' + (isCut ? '' : ' cand'), style: { left: gp.at * pps + 'px' }, onclick: function () { toggleCut(gp.after + 1) } }, h('span', { class: 'tip' }, (isCut ? 'Click to join the parts · ' : 'Click to cut here · ') + 'pause ' + gp.gap.toFixed(2) + ' s'));
        inner.appendChild(c);
      });
      var ru = h('div', { class: 'ruler', style: { width: full + 'px' } }), step = pps > 30 ? 1 : pps > 14 ? 5 : pps > 6 ? 10 : 30;
      for (var t = 0; t <= T.duration; t += step) ru.appendChild(h('span', { style: { left: t * pps + 'px' } }, fmtT(t).replace(/\.\d$/, '')));
      inner.appendChild(ru); inner.appendChild(head);
      paintPlayhead = function (tt, stopped) { head.style.display = stopped && tt <= 0 ? 'none' : ''; head.style.left = tt * pps + 'px'; paintWord(tt) };
      inner.onclick = function (e) { if (e.target !== inner && e.target !== cv) return; var r = inner.getBoundingClientRect(), tt = (e.clientX - r.left) / pps; CURKEY = 'all'; playRange(tt, T.duration) };
      if (sel && full > W) scroller.scrollLeft = Math.max(0, sel.start * pps - 40);
    }
    requestAnimationFrame(layout);
    var ro = new ResizeObserver(function () { layout() }); ro.observe(scroller);
    return wrap;
  }
  function toggleCut(idx) {
    S.snapshot(P, 'Before moving a cut'); remember('the cut change');
    var i = (P.cuts || []).indexOf(idx);
    if (i >= 0) { P.cuts.splice(i, 1); toast('Joined the two parts.', 'info', 6000, undoAct) } else { P.cuts.push(idx); P.cuts.sort(function (a, b) { return a - b }); toast('Cut added: a new part starts at "' + P.timing.words[idx][0] + '".', 'info', 6000, undoAct) }
    save(); render();
  }

  var paintWord = function () {};
  function partDetail(T, p, isLast) {
    if (!p) return h('div');
    var checks = AU.check(p, isLast), wordsEl = h('div', { class: 'words' });
    var spans = [];
    for (var i = p.w0; i <= p.w1 && i >= 0; i++) (function (i) {
      var s = h('span', { class: (T.guessed && T.guessed[i] ? 'g' : '') + (i === SELWORD ? ' sel' : ''), title: fmtT(T.words[i][1]) + ' – ' + fmtT(T.words[i][2]) + (T.guessed && T.guessed[i] ? ' · not clearly heard, time placed between its neighbours' : ''), onclick: function () { SELWORD = i; render(); CURKEY = 'word'; playRange(T.words[i][1], T.words[i][2] + .05) } }, T.words[i][0]);
      spans.push([i, s]); wordsEl.appendChild(s); wordsEl.appendChild(document.createTextNode(' '));
    })(i);
    paintWord = function (t) { spans.forEach(function (x) { var w = T.words[x[0]]; x[1].classList.toggle('now', t >= w[1] && t < w[2] + .02 && !AUDIOEL.paused) }) };
    var nud = null;
    if (SELWORD >= 0 && SELWORD >= p.w0 && SELWORD <= p.w1 && T.words[SELWORD]) {
      var w = T.words[SELWORD];
      function shift(which, d) {
        remember('the word time change');
        var W = T.words, k = SELWORD, lo = k > 0 ? W[k - 1][2] : 0, hi = k < W.length - 1 ? W[k + 1][1] : T.duration;
        if (which === 'start') W[k][1] = Math.round(Math.min(W[k][2] - .03, Math.max(lo, W[k][1] + d)) * 100) / 100;
        else W[k][2] = Math.round(Math.max(W[k][1] + .03, Math.min(hi, W[k][2] + d)) * 100) / 100;
        if (T.guessed) T.guessed[k] = false;
        save(); render(); CURKEY = 'word'; playRange(W[k][1], W[k][2] + .05);
      }
      nud = h('div', { class: 'glass', style: { marginTop: '12px' } }, h('div', { class: 'row' }, h('b', null, '"' + w[0] + '"'), h('span', { class: 'mono muted' }, fmtT(w[1]) + ' – ' + fmtT(w[2]))),
        h('div', { class: 'nudger' }, h('span', { class: 'muted' }, 'Starts'), h('button', { class: 'btn small', onclick: function () { shift('start', -.05) } }, 'Earlier'), h('button', { class: 'btn small', onclick: function () { shift('start', .05) } }, 'Later'),
          h('span', { class: 'muted', style: { marginLeft: '8px' } }, 'Ends'), h('button', { class: 'btn small', onclick: function () { shift('end', -.05) } }, 'Earlier'), h('button', { class: 'btn small', onclick: function () { shift('end', .05) } }, 'Later')),
        h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '6px' } }, 'Each press moves it 0.05 s. Only fix a word if its caption is clearly early or late.'));
    }
    return h('div', { class: 'panel' },
      h('div', { class: 'row' }, h('h2', { style: { margin: 0 } }, 'Part ' + p.id), h('span', { class: 'mono muted' }, fmtT(p.start) + ' – ' + fmtT(p.end)), h('div', { style: { flex: 1 } }),
        playBtn('part' + SELPART, function () { return p.start }, function () { return p.end }, 'Play part', 'small primary')),
      h('div', { class: 'facts' }, [['Length', p.len.toFixed(1) + ' s'], ['Words', String(p.words)], ['Words a second', p.wps.toFixed(1)]].map(function (f) { return h('div', { class: 'glass' }, h('div', { class: 'k' }, f[0]), h('div', { class: 'v mono' }, f[1])) })),
      checks.length ? h('div', { style: { marginBottom: '10px' } }, checks.map(function (c) { return h('div', { class: c.level === 'bad' ? 't-bad' : 't-warn', style: { fontSize: '12.5px' } }, c.text) })) : h('div', { class: 't-ok', style: { fontSize: '12.5px', marginBottom: '10px' } }, 'This part follows the rulebook.'),
      h('span', { class: 'label' }, 'Words (click one to hear it)'), wordsEl,
      T.guessed && T.guessed.some(function (g, k) { return g && k >= p.w0 && k <= p.w1 }) ? h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '6px' } }, h('span', { class: 't-warn' }, 'Orange words'), ' were not clearly heard; their times were placed between their neighbours.') : null,
      nud);
  }

  /* ================= the project file in the locked frame (one at a time, rebuilt when the picks change) ================= */
  var J = window.JOBS, GK = window.GK, CR = window.CRITIC, SD = window.SOUND, REPLY = window.REPLY, WS = window.WS;
  var MASTER = { key: '', host: null, info: null, job: null };
  function masterKey() { return JSON.stringify([GK.plan(P), J.blocks(P)]) }
  function master() {
    var k = masterKey();
    if (MASTER.key === k && MASTER.job) return MASTER.job;
    if (MASTER.host) MASTER.host.close();
    MASTER.key = k; MASTER.host = null; MASTER.info = null;
    MASTER.job = GK.open(P, J.blocks(P)).then(function (H) { MASTER.host = H; return H.ask({ cmd: 'info' }) }).then(function (info) { MASTER.info = info || { errors: ['The project file did not answer.'], built: [], lint: {}, assets: [], cast: [] }; return MASTER });
    return MASTER.job;
  }
  function closeMaster() { if (MASTER.host) MASTER.host.close(); MASTER = { key: '', host: null, info: null, job: null } }
  function ensureJobs() { refreshShared(); if (!P.jobs || !P.jobs.plan) J.build(P, libHave()) }
  function rebuildJobs() { refreshShared(); J.build(P, libHave()) }
  function download(name, blob) { var a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 60000) }
  function safeName(n) { return String(n || 'video').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'video' }
  function fileForModel() {
    return GK.compose(P, J.blocks(P)).then(function (t) { if (inkOn()) { download(safeName(P.name) + ' - film.html', new Blob([t], { type: 'text/html' })); toast('The film is downloaded as one page. It plays in any browser, without the voice.', 'ok', 7000); return } download(J.fileName(P), new Blob([t], { type: 'text/html' })); toast('Project file ' + J.stamp(P) + ' is downloaded. Attach it in the Sonnet chat together with the prompt (the number must match).', 'ok', 7000) })
      .catch(function (e) { toast('Could not make the file: ' + e.message, 'bad') });
  }
  /* a prompt for Sonnet: with the whole project file inside it (one paste, nothing to attach), unless turned off in Settings */
  function copyPrompt(t, tag) {
    if (!J.embed()) return copyText(t, 'Prompt ' + tag + ' is copied (' + fmtN(t.length) + ' characters)', 'Open a NEW Sonnet chat, attach project file ' + J.stamp(P) + ' and paste.');
    return GK.compose(P, J.blocks(P)).then(function (file) {
      var all = J.withFile(P, file, t);
      return copyText(all, 'Prompt ' + tag + ' is copied with project file ' + J.stamp(P) + ' inside (' + fmtN(all.length) + ' characters)', 'Open a NEW Sonnet chat and paste. Nothing to attach.');
    }).catch(function (e) { toast('Could not add the project file to the prompt: ' + e.message + '. Turn off "Project file inside each prompt" in Settings and attach the file instead.', 'bad', 10000) });
  }
  function copyText(t, what, hint) { return navigator.clipboard.writeText(t).then(function () { toast((what || 'Copied') + '. ' + (hint || 'Paste it into the Sonnet chat.'), 'ok', hint ? 6500 : 4200) }, function () { modal({ title: 'Copy this', body: h('textarea', { class: 'area', style: { minHeight: '260px' } }, t), actions: [] }) }) }
  function needTiming() {
    if (P.timing && P.timing.words && P.timing.words.length) return null;
    return h('div', { class: 'card locked-page' }, h('h2', null, 'Finish Script & audio first'), h('p', { class: 'muted' }, 'This stage uses the parts and word times from stage 2.'), h('button', { class: 'btn primary', onclick: function () { go(P.id + '/audio') } }, 'Go to Script & audio'));
  }
  /* the last pages: how far each video is, and what to do for one or for both */
  var LATE = { sound: 1, export: 1, thumbs: 1 };
  function playing(p) { return ((p.sound && p.sound.cues) || []).filter(function (c) { return !c.skip && !c.off && (c.pickName || c.from !== 'design') }).length }
  function isFresh(p) { return !p.exportKey || sameVideo(p, p.exportKey) }
  function lateState(p) {
    var n = playing(p), th = ((p.thumbs && p.thumbs.concepts) || []).filter(function (c) { return c.has }).length, drawn = p.style === 'ink' ? split(p) && window.INK.ready(p) : split(p) && GK.plan(p).parts.every(function (q) { return J.blocks(p).parts.some(function (b) { return b.id === q.id }) });
    return [!drawn ? { id: 'pics', t: 'Pictures not finished', k: 'warn' } : null,
      { id: 'sound', t: n || (p.sound && p.sound.music) ? [n ? plural(n, 'sound') : '', p.sound && p.sound.music ? 'music' : ''].filter(Boolean).join(' + ') : 'Sound', say: 'Sound: not made yet', k: n || (p.sound && p.sound.music) ? 'ok' : '' },
      { id: 'export', t: p.exported && !isFresh(p) ? 'MP4 is old' : 'MP4', say: !p.exported ? 'MP4: not made yet' : isFresh(p) ? 'MP4: made' : 'You changed the video after the last MP4', k: !p.exported ? '' : isFresh(p) ? 'ok' : 'warn' },
      { id: 'thumbs', t: 'Thumbnail', say: th ? plural(th, 'thumbnail') + ' added' : 'Thumbnail: not made yet', k: th ? 'ok' : '' },
      { id: 'thumbs', t: 'YouTube', say: p.youtube && p.youtube.id ? 'On YouTube' : 'YouTube: not sent yet', k: p.youtube && p.youtube.id ? 'ok' : '' }].filter(Boolean);
  }
  function pairStrip(right) {
    var V = both(); if (V.length < 2) return null;
    return h('div', { class: 'pairstrip', role: 'group', 'aria-label': 'Both videos' }, V.map(function (p) {
      var on = p.id === P.id; return h('button', { class: 'ps-v' + (on ? ' on' : ''), 'aria-pressed': String(on), title: on ? 'You are working on this one' : 'Work on the ' + p.format + ' video', onclick: function () { if (!on) go(p.id + '/' + STAGE) } },
        h('b', null, VN(p)), h('span', { class: 'ps-l' }, split(p) ? lateState(p).map(function (x) { return h('span', { class: 'ps-i ' + x.k, title: x.say || x.t }, x.k === 'ok' ? icon('check') : h('i'), x.t) }) : h('span', { class: 'ps-i warn' }, h('i'), 'Not split into parts yet')));
    }), right ? h('div', { class: 'ps-r' }, right) : null);
  }
  /* Both: one switch in every page head to jump to the same stage of the other video, with how far each one is */
  function pairBar() {
    var t = P && P.both ? twinOf(P) : null; if (!t || LATE[STAGE] || (split(P) && split(t) && (STAGE === 'prompts' || STAGE === 'pick'))) return null;
    function state(p) { return !p.audio ? 'no audio yet' : !(p.timing && p.timing.words && p.timing.words.length) ? 'audio in, not split' : plural((p.cuts || []).length + 1, 'part') }
    var two = [P, t].sort(function (a, b) { return a.format === 'long' ? -1 : b.format === 'long' ? 1 : 0 });
    return h('div', { class: 'pairbar', role: 'group', 'aria-label': 'Both versions' }, two.map(function (p) {
      var on = p.id === P.id, ready = !!(p.timing && p.timing.words && p.timing.words.length);
      return h('button', { class: (on ? 'on' : '') + (ready ? ' ready' : ''), title: on ? 'You are here' : 'Open the same step in the ' + p.format + ' video', onclick: function () { if (!on) go(p.id + '/' + STAGE) } },
        ready ? icon('check') : null, h('b', null, p.format === 'long' ? 'Long' : 'Short'), h('span', null, state(p)));
    }));
  }
  function pageHead(n, title, sub) { var extra = Array.prototype.slice.call(arguments, 3).filter(Boolean); return h('div', { class: 'titlebar' }, backBtn(), h('div', null, h('h1', null, n + '. ' + title), h('p', null, sub)), h('div', { class: 'grow' }), pairBar(), extra.length ? h('div', { class: 'row headacts', style: { gap: '8px', justifyContent: 'flex-end' } }, extra) : null) }

  /* ================= checking and saving replies ================= */
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's') }
  function fmtN(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }
  function finishCheck(statics, run, r) {
    var problems = statics.concat(run), c = REPLY.counts(problems);
    return { ok: !c.errors, notes: c.notes, problems: problems, issues: problems.filter(function (p) { return p.level === 'error' }).map(function (p) { return p.title }),
      lintPass: r && r.lint ? r.lint.filter(function (x) { return x.ok }).length : null, lintAll: r && r.lint ? r.lint.length : null, at: Date.now() };
  }
  /* run one saved version in the locked frame: does it draw, does it pass LINT */
  function checkVersion(job, ver, statics) {
    if (job.kind === 'plan') { ver.check = finishCheck(statics, [], null); return Promise.resolve(ver) }
    return CR.inspect(P, job, ver === job.A ? 'A' : 'B').then(function (r) {
      if (job.kind === 'scene' && r && r.info) { var me = (r.info.built || []).filter(function (b) { return b.id === job.part })[0]; if (me && me.CAM0) ver.cam = { start: me.CAM0, end: me.CAMEND } }
      ver.check = finishCheck(statics, REPLY.runProblems(P, job, ver, r), r); return ver;
    }).catch(function (e) {
      ver.check = finishCheck(statics, [{ id: 'check-failed', level: 'error', title: 'The check could not run', detail: e.message, fix: 'Paste the reply again. If it keeps failing, the code may hang the page.' }], null); return ver;
    });
  }
  /* read, save and check one reply. Rejects with { res } when there is nothing to save (the report says why). */
  function storeVersion(job, v, text, o) {
    var res = REPLY.read(P, job, text, { version: J.mode(P) === 'single' ? null : v, allowMany: o && o.allowMany });
    if (!res.usable) return Promise.reject({ res: res });
    if (job[v]) S.snapshot(P, 'Before replacing ' + J.tag(P, job) + (J.mode(P) === 'single' ? '' : ' ' + v));
    var ver = { at: Date.now(), raw: String(text).slice(0, 200000), found: res.found };
    if (job.kind === 'plan') ver.plan = res.plan; else { ver.code = res.code; ver.full = !!res.full; ver.note = res.note || '' }
    job[v] = ver; if (job.pick === v) job.pick = null; job.critic = null; job.fail = null;
    return checkVersion(job, ver, res.problems).then(function () {
      if (J.mode(P) === 'single' && v === 'A' && ver.check.ok) usePick(job, 'A', true);   // one prompt: a reply that passes is used straight away
      return save(true);
    }).then(function () { return { ver: ver, res: res } });
  }
  function noteFail(job, res, v, text) {
    job.fail = { at: Date.now(), v: v, found: res.found, problems: res.problems, redirect: res.redirect ? res.redirect.id : null, raw: String(text).slice(0, 200000), rejected: REPLY.rejected(res.problems, res) };
    return save(true);
  }

  /* the problem report: what the app found, each problem with its fix, what to do next, and the buttons to do it */
  function problemPanel(job, d, o) {
    o = o || {};
    var probs = d.problems || [], c = REPLY.counts(probs), tag = J.tag(P, job), redirect = d.redirect ? P.jobs[d.redirect] : null, res = { found: d.found || [], redirect: redirect, tag: d.tag || null };
    var rej = !o.saved && (d.rejected != null ? d.rejected : REPLY.rejected(probs, res));
    var box = h('div', { class: 'rep' + (rej ? ' rejected' : '') });
    var headTxt = rej && !redirect ? 'Rejected: this is not an answer to ' + tag : !o.saved ? 'Reply for ' + tag + ' was NOT saved' : c.errors ? tag + ' saved, but it needs a fix' : tag + ' saved' + (o.inUse ? ' and in use' : '') + (c.notes ? ', with ' + plural(c.notes, 'note') : '');
    box.appendChild(h('div', { class: 'rep-head ' + (c.errors || !o.saved ? 'bad' : 'warn') }, h('b', null, headTxt), h('span', { class: 'mono' }, plural(c.errors, 'problem') + (c.notes ? ' · ' + plural(c.notes, 'note') : ''))));
    box.appendChild(h('div', { class: 'rep-sec' }, h('div', { class: 'rep-k' }, 'What the app found'), h('ul', { class: 'rep-list' }, res.found.map(function (f) { return h('li', null, f) }))));
    if (probs.length) box.appendChild(h('div', { class: 'rep-sec' }, h('div', { class: 'rep-k' }, 'Problems'),
      probs.map(function (p, i) { return h('div', { class: 'prob ' + p.level }, h('div', { class: 't' }, h('span', { class: 'n mono' }, String(i + 1)), h('span', null, p.title), h('span', { class: 'lv' }, p.level === 'error' ? 'problem' : 'note')), h('div', { class: 'd' }, p.detail), h('div', { class: 'f' }, h('b', null, 'Fix: '), p.fix)) })));
    box.appendChild(h('div', { class: 'rep-sec' }, h('div', { class: 'rep-k' }, 'What to do next'), h('ol', { class: 'rep-list' }, REPLY.steps(P, job, probs, res).map(function (s) { return h('li', null, s) }))));
    var acts = h('div', { class: 'row' });
    if (redirect && o.onMove) acts.appendChild(h('button', { class: 'btn small primary', onclick: function () { o.onMove(redirect) } }, icon('paste'), 'Save it in ' + J.tag(P, redirect)));
    var canFix = probs.length && !redirect && !rej && !o.promptFn;
    if (canFix && c.errors) acts.appendChild(h('button', { class: 'btn small primary', title: 'For a NEW chat: the project file, the first prompt, this answer and every problem', onclick: function () { copyFixPrompt(job, { v: o.fixVer || null, raw: o.raw, problems: probs }) } }, icon('copy'), 'Copy fix prompt (new chat)'));
    if (probs.length && !redirect && !rej) acts.appendChild(h('button', { class: 'btn small' + (canFix && c.errors ? '' : ' primary'), title: 'A short message for the same Sonnet chat', onclick: function () { copyText(REPLY.fixMessage(P, job, probs, o.fixVer || null), 'The fix message for ' + tag + ' is copied', 'Send it in the same Sonnet chat.') } }, icon('copy'), 'Fix in the same chat'));
    acts.appendChild(h('button', { class: 'btn small' + (rej && !redirect ? ' primary' : ''), onclick: function () { copyPrompt(o.promptFn ? o.promptFn() : J.prompt(P, job, J.mode(P)), tag) } }, icon('copy'), 'Copy prompt again'));
    acts.appendChild(h('button', { class: 'btn small', onclick: function () { copyText(REPLY.report(P, job, res, probs), 'The details are copied', 'Paste them wherever you need them.') } }, icon('copy'), 'Copy all details'));
    if (o.saved && c.errors && o.onUse) acts.appendChild(h('button', { class: 'btn small', onclick: o.onUse }, icon('check'), 'Use it anyway'));
    box.appendChild(acts);
    return box;
  }
  /* the saved problems of a job (and the last paste that was refused), opened from a card */
  function detailsModal(job) {
    var body = h('div', { class: 'rep-stack' }), single = J.mode(P) === 'single', close;
    ['A', 'B'].forEach(function (v) {
      var x = job[v]; if (!x || !x.check || !(x.check.problems || []).length) return;
      body.appendChild(h('div', null, single ? null : h('div', { class: 'rep-k', style: { margin: '0 0 6px' } }, 'Version ' + v),
        problemPanel(job, { found: x.found || [], problems: x.check.problems }, { saved: true, v: v, raw: x.raw, fixVer: single ? null : v, inUse: job.pick === v, onUse: function () { usePick(job, v); close(); render() } })));
    });
    if (job.fail && (!job.A || job.fail.at > job.A.at)) body.appendChild(problemPanel(job, job.fail, { saved: false, v: job.fail.v, raw: job.fail.raw, onMove: function (o2) { moveReply(job, o2, job.fail.raw, job.fail.v, close) } }));
    if (!body.children.length) body.appendChild(h('div', { class: 'muted' }, 'No problems were found.'));
    close = modal({ title: 'Details · ' + J.label(P, job), body: body, actions: [] });
  }
  /* a reply pasted into the wrong prompt: save it where it belongs */
  function moveReply(from, to, text, v, close) {
    var m = J.mode(P), v2 = m === 'single' ? 'A' : (v || 'A');
    storeVersion(to, v2, text).then(function (r) { if (close) close(); render(); toast('Saved in ' + J.label(P, to) + (r.ver.check.ok ? '. It draws and passes the checks.' : '. It needs a fix: open its card.'), r.ver.check.ok ? 'ok' : 'warn', 7000) },
      function (e) { toast(e && e.res ? 'It could not be saved in ' + J.tag(P, to) + ' either: ' + ((e.res.problems[0] || {}).title || 'see its card') + '.' : 'Could not save: ' + (e && e.message), 'bad', 8000) });
  }

  function pasteBox(job, v, opt) {
    opt = opt || {};
    var mode = J.mode(P), one = mode === 'one' && !v, tag = J.tag(P, job), close;
    if (mode === 'single') v = 'A';
    var ta = h('textarea', { class: 'area', style: { minHeight: '170px' }, placeholder: 'Paste the whole Sonnet reply here.' }), out = h('div', { class: 'rep-stack' });
    var first = J.replyLine(P, job, one ? 'A' : (mode === 'single' ? null : v));
    var title = (one ? 'Paste the reply with both versions' : mode === 'single' ? 'Paste the reply' : 'Paste version ' + v) + ' · ' + J.label(P, job);
    var body = h('div', null,
      h('p', { class: 'muted', style: { margin: '0 0 8px', fontSize: '12.5px' } }, 'Paste everything Sonnet wrote. The app checks the format, the numbers and that the code draws.'),
      h('div', { class: 'expect' }, h('span', { class: 'k' }, 'First line expected'), h('code', null, first)), ta, out);
    var label = 'Check and save';
    function run() {
      var txt = ta.value, btn = document.querySelector('.modal .btn.primary');
      btn.setAttribute('disabled', ''); btn.textContent = 'Checking…'; out.innerHTML = '';
      function restore() { btn.removeAttribute('disabled'); btn.textContent = label }
      var items;
      if (one) {
        var pairs = txt.trim() ? GK.splitVersions(txt) : null;
        if (!pairs) {
          var d0 = txt.trim() ? { found: ['Characters pasted: ' + fmtN(txt.length) + '.', 'Lines "=== VERSION A ===" and "=== VERSION B ===": not both found.'], problems: [{ id: 'no-versions', level: 'error', title: 'The two versions were not found', detail: 'The reply must hold the line "=== VERSION A ===" before the first code block and "=== VERSION B ===" before the second.', fix: 'Ask for exactly two code blocks, each after its VERSION line. Or switch to "Compare: two chats" and paste each version on its own.' }] } : REPLY.read(P, job, '', {});
          restore(); out.appendChild(problemPanel(job, d0, { saved: false })); noteFail(job, d0, null, txt); render(); return false;
        }
        items = [['A', pairs.A], ['B', pairs.B]];
      } else items = [[v, txt]];
      var shown = [], chain = Promise.resolve();
      items.forEach(function (x) {
        chain = chain.then(function () {
          return storeVersion(job, x[0], x[1]).then(function (r) { shown.push({ v: x[0], saved: true, raw: x[1], d: { found: r.res.found, problems: job[x[0]].check.problems } }) },
            function (e) { if (!e || !e.res) throw e; noteFail(job, e.res, x[0], x[1]); shown.push({ v: x[0], saved: false, text: x[1], raw: x[1], d: { found: e.res.found, problems: e.res.problems, redirect: e.res.redirect && e.res.redirect.id, tag: e.res.tag, rejected: REPLY.rejected(e.res.problems, e.res) } }) });
        });
      });
      chain.then(function () {
        restore(); render();
        var bad = shown.some(function (s) { return !s.saved || !job[s.v].check.ok }), notes = shown.reduce(function (n, s) { return n + (s.saved ? job[s.v].check.notes || 0 : 0) }, 0);
        if (!bad && opt.onSaved) setTimeout(function () { opt.onSaved(job) }, 0);
        if (!bad) { close(); toast(tag + ' saved and checked: it draws and passes.' + (mode === 'single' ? ' It is in use.' : '') + (notes ? ' ' + plural(notes, 'note') + ' about the format.' : ''), notes ? 'warn' : 'ok', notes ? 8000 : 6000, notes ? { label: 'See notes', do: function () { detailsModal(job) } } : null); return }
        shown.forEach(function (s) {
          out.appendChild(h('div', null, shown.length > 1 ? h('div', { class: 'rep-k', style: { margin: '0 0 6px' } }, 'Version ' + s.v) : null,
            problemPanel(job, s.d, { saved: s.saved, v: s.v, raw: s.raw, fixVer: mode === 'single' ? null : s.v, inUse: s.saved && job.pick === s.v, onMove: function (o2) { moveReply(job, o2, s.text, s.v, close) }, onUse: function () { usePick(job, s.v); close(); render() } })));
        });
        out.scrollIntoView && out.firstChild && out.firstChild.scrollIntoView({ block: 'nearest' });
      }).catch(function (e) { restore(); out.appendChild(h('div', { class: 't-bad', style: { fontSize: '12.5px' } }, 'Something went wrong while checking: ' + (e && e.message || e) + '. Your pasted text is still here; try again.')) });
      return false;
    }
    close = modal({ title: title, body: body, actions: [{ label: label, primary: true, do: run }] });
    if (opt.text) { ta.value = opt.text; setTimeout(run, 30) }
  }

  /* ================= copy mode: one prompt at a time, copy -> paste -> next, with a short history ================= */
  var COPYMODE = false, LASTCOPY = null;
  try { COPYMODE = localStorage.getItem('studio.copyMode') === '1' } catch (e) {}
  function copyModeBtn() {
    return h('button', { class: 'btn small cm-toggle' + (COPYMODE ? ' on' : ''), title: COPYMODE ? 'Back to the full list' : 'Only what you need to copy and paste, one prompt at a time', onclick: function () { COPYMODE = !COPYMODE; try { localStorage.setItem('studio.copyMode', COPYMODE ? '1' : '0') } catch (e) {} render() } },
      h('span', { class: 'cm-sw' }, h('i')), 'Copy mode');
  }
  function ago(t) { var s = Math.max(0, (Date.now() - t) / 1000); return s < 50 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : new Date(t).toLocaleDateString() }
  function clock(t) { var d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') }
  function replyAt(job) { return Math.max(job.A && job.A.at || 0, job.B && job.B.at || 0, job.fail && job.fail.at || 0) }
  /* copied, and no reply pasted since */
  function copiedOpen(job) { return !!(job.copied && job.copied.at > replyAt(job)) }
  function copyStamp(job) {
    if (!job.copied) return null;
    var open = copiedOpen(job);
    return h('span', { class: 'cm-stamp' + (open ? ' open' : ''), title: 'Copied ' + job.copied.n + (job.copied.n === 1 ? ' time' : ' times') }, (open ? 'Copied ' : 'Last copied ') + clock(job.copied.at) + (open && job.copied.n > 1 ? ' · ' + job.copied.n + '×' : ''));
  }
  function doCopy(job, after, first) {
    var fsx = first ? null : fixSource(job); if (fsx) return copyFixPrompt(job, fsx, after);
    var mode = J.mode(P), tag = J.tag(P, job), again = copiedOpen(job), t = J.prompt(P, job, mode);
    return copyPrompt(t, tag).then(function () {
      job.copied = { at: Date.now(), n: again ? (job.copied.n || 1) + 1 : 1 };
      P.copyLog = [{ id: job.id, at: job.copied.at }].concat((P.copyLog || []).filter(function (x) { return x.id !== job.id })).slice(0, 30);
      LASTCOPY = { id: job.id, head: t.slice(0, 200) };
      if (again) setTimeout(function () { toast(tag + ' was already copied at ' + clock(job.copied.at) + ' with no reply yet. This is copy number ' + job.copied.n + '.', 'warn', 6000) }, 60);
      save(true); render(); if (after) after();
    });
  }
  /* the answer that needs a fix (the newest one with errors that was close to right), or null */
  function fixSource(job) {
    var single = J.mode(P) === 'single';
    if (job.fail && (!job.A || job.fail.at > job.A.at) && (!job.B || job.fail.at > job.B.at)) {
      if (!(job.fail.rejected || job.fail.redirect)) return { v: single ? null : job.fail.v, raw: job.fail.raw, problems: job.fail.problems || [] };
    }
    if (J.picked(job)) return null;
    var v = ['A', 'B'].filter(function (k) { return job[k] && job[k].check && REPLY.counts(job[k].check.problems || []).errors }).sort(function (a, b) { return job[b].at - job[a].at })[0];
    return v ? { v: single ? null : v, raw: job[v].raw, problems: job[v].check.problems } : null;
  }
  function copyFixPrompt(job, fs, after) {
    var tag = J.tag(P, job), t = REPLY.fixPrompt(P, job, fs.problems || [], fs.v, fs.raw);
    return copyPrompt(t, tag + ' fix').then(function () {
      job.copied = { at: Date.now(), n: copiedOpen(job) ? (job.copied.n || 1) + 1 : 1, fix: true };
      P.copyLog = [{ id: job.id, at: job.copied.at, fix: true }].concat((P.copyLog || []).filter(function (x) { return x.id !== job.id })).slice(0, 30);
      LASTCOPY = { id: job.id, head: t.slice(0, 200) }; save(true); render(); if (after) after();
    });
  }
  function pasteVersion(job) { var m = J.mode(P); return m === 'single' ? 'A' : m === 'one' ? null : (job.A && !job.B ? 'B' : 'A') }
  /* the reply straight from the clipboard; warns when the clipboard still holds a prompt */
  function pasteClip(job, onSaved) {
    if (!navigator.clipboard || !navigator.clipboard.readText) { pasteBox(job, pasteVersion(job), { onSaved: onSaved }); return }
    navigator.clipboard.readText().then(function (txt) {
      if (!txt || !txt.trim()) { toast('The clipboard is empty. Copy Sonnet’s whole reply first.', 'warn', 6000); return }
      if ((LASTCOPY && txt.indexOf(LASTCOPY.head) >= 0) || /PROJECT FILE|^You are /m.test(txt.slice(0, 400)) && txt.length > 4000 && !/```/.test(txt.slice(-200))) { toast('The clipboard still holds a prompt, not Sonnet’s reply. Copy the reply in the Sonnet chat first.', 'warn', 8000); return }
      pasteBox(job, pasteVersion(job), { text: txt, onSaved: onSaved });
    }, function () { pasteBox(job, pasteVersion(job), { onSaved: onSaved }) });
  }
  function copyModePage() {
    var V = both(true), L = allJobs(V), mode = J.mode(P), T = jobTabs('copy', L, 'To do'), list = T.list, own = function (j) { return ownerOf(V, j) }, stop = function (j) { return asP(own(j), function () { return blockedBy(j) }) };
    var sel = list.filter(function (j) { return j.id === P.copySel && own(j) === P })[0] || list.filter(function (j) { return !J.picked(j) && !stop(j) })[0] || list[0];
    if (sel && own(sel) !== P) use(own(sel));
    function pick(j) { use(own(j)); P.copySel = j.id; save(); render() }
    function tagOf(j) { return (V.length > 1 ? VN(own(j)) + ' ' : '') + J.tag(own(j), j) }
    function nextAfter(j) { var i = list.indexOf(j); for (var k = 1; k <= list.length; k++) { var x = list[(i + k) % list.length]; if (!J.picked(x) && !stop(x)) return x } return null }
    function saved(j) { if (mode === 'two' && !(j.A && j.B)) { render(); toast('Version A is in. Copy the prompt into a second chat for B.', 'ok', 6000); return } var n = nextAfter(j);
      if (!n) { bothJobs(); n = allJobs(V).filter(function (x) { return x !== j && !J.picked(x) && !stop(x) })[0]; if (n) JTAB.copy = J.group(n) || 'todo' }
      if (n) { var was = tagOf(j); use(own(n)); P.copySel = n.id; save(true); render(); toast(was + ' is done. Next up: ' + tagOf(n) + ' · ' + n.title + '.', 'ok', 5000) } else { save(true); render(); toast('Every prompt has a reply. Well done. Next: ' + stageNames().t + '.', 'ok', 6000) } }
    var done = L.filter(function (j) { return J.picked(j) }).length;
    var pg = h('div', { class: 'page fit copymode' }, pageHead(3, 'Prompts · copy mode', done + ' of ' + L.length + ' done. Copy, paste the reply, and it moves on by itself.', copyModeBtn()));
    pg.appendChild(h('div', { class: 'toolbar' }, T.el));
    var queue = h('div', { class: 'cm-queue scrollbox', 'data-keep': 'cm-q-' + T.cur }, list.length ? list.map(function (j) {
      var st = J.state(j, own(j));
      return h('button', { class: 'cm-item ' + st.key + (sel && j === sel ? ' cm-cur' : ''), style: { borderLeftColor: BORDER[st.key] || 'var(--line-2)' }, onclick: function () { pick(j) } },
        h('span', { class: 'num' }, J.tag(own(j), j)), h('span', { class: 'cm-t' }, h('b', null, V.length > 1 ? vtag(own(j)) : null, j.title), h('span', { class: st.cls }, st.text)), copiedOpen(j) ? h('span', { class: 'cm-dot', title: 'Copied, waiting for its reply' }) : null);
    }) : h('div', { class: 'muted', style: { padding: '14px' } }, 'Nothing here.'));
    queue.addEventListener('scroll', function () { SCROLLS['cm-q-' + T.cur] = queue.scrollTop });
    var right = h('div', { class: 'cm-right' });
    if (sel) {
      var st = J.state(sel, P), tag = J.tag(P, sel), block = blockedBy(sel), open = copiedOpen(sel), has = sel.A || sel.B, i = list.indexOf(sel);
      var fixS = block ? null : fixSource(sel);
      var prompt = block ? '' : fixS ? REPLY.fixPrompt(P, sel, fixS.problems, fixS.v, fixS.raw) : J.prompt(P, sel, mode);
      var steps = block ? h('div', { class: 'cm-block muted' }, block) : h('div', { class: 'cm-steps' },
        h('button', { class: 'btn cm-big' + (open ? '' : ' primary'), title: fixS ? 'For a NEW chat: the project file, the first prompt, the answer with problems and the problems' : '', onclick: function () { doCopy(sel) } }, h('span', { class: 'cm-n' }, '1'), icon('copy'), fixS ? (open ? 'Copy fix again' : 'Copy fix prompt ' + tag) : open ? 'Copy again' : 'Copy prompt ' + tag),
        h('button', { class: 'btn cm-big' + (open ? ' primary' : ''), title: 'Reads the reply from your clipboard and checks it', onclick: function () { pasteClip(sel, saved) } }, h('span', { class: 'cm-n' }, '2'), icon('paste'), has ? 'Replace with the reply' : 'Paste the reply'),
        h('button', { class: 'btn small', title: 'Paste it yourself into a box', onclick: function () { pasteBox(sel, pasteVersion(sel), { onSaved: saved }) } }, 'Paste by hand'),
        fixS ? h('button', { class: 'btn small', title: 'Copy the first prompt instead (start over in a new chat)', onclick: function () { doCopy(sel, null, true) } }, 'Copy first prompt') : null,
        fixS ? h('button', { class: 'btn small', onclick: function () { detailsModal(sel) } }, 'See problems') : null);
      var line = h('div', { class: 'cm-line' + (open ? ' open' : '') }, block ? '' : open ? 'Copied ' + ago(sel.copied.at) + ' (' + clock(sel.copied.at) + ')' + (sel.copied.n > 1 ? ', ' + sel.copied.n + ' times' : '') + '. Next: copy Sonnet’s reply, then press 2.' : sel.copied ? 'Last copied ' + clock(sel.copied.at) + '. ' + (has ? 'It has a reply.' : '') : 'Not copied yet.');
      var pv = h('pre', { class: 'cm-prompt scrollbox', 'data-keep': 'cm-pv-' + sel.id }, prompt ? prompt : '');
      right.appendChild(h('div', { class: 'card cm-card' },
        h('div', { class: 'row', style: { gap: '10px', alignItems: 'flex-start' } }, h('span', { class: 'num big' }, tag), h('div', { class: 'grow' }, h('h3', null, sel.title), h('div', { class: 'muted', style: { fontSize: '12px' } }, jobDetail(sel))),
          h('button', { class: 'btn small', disabled: i > 0 ? null : true, title: 'Previous', onclick: function () { pick(list[i - 1]) } }, h('span', { style: { display: 'inline-flex', transform: 'rotate(180deg)' } }, icon('chev'))),
          h('button', { class: 'btn small', disabled: i < list.length - 1 ? null : true, title: 'Next', onclick: function () { pick(list[i + 1]) } }, icon('chev'))),
        h('div', { class: 'cm-state' }, h('span', { class: st.cls }, st.text), h('span', { class: 'muted' }, ' · '), mode === 'single' ? verInfo(sel, 'A') : [verInfo(sel, 'A'), ' ', verInfo(sel, 'B')],
          has ? h('button', { class: 'btn small', style: { marginLeft: 'auto' }, onclick: function () { PICKBACK = 'prompts'; go(P.id + '/pick/' + encodeURIComponent(sel.id)) } }, icon('play'), 'See the result') : null),
        steps, block ? null : line,
        prompt ? h('div', { class: 'cm-pv' }, h('div', { class: 'row', style: { gap: '8px' } }, h('span', { class: 'label', style: { margin: 0 } }, fixS ? 'The fix prompt (for a new chat)' : 'The prompt'), h('span', { class: 'muted', style: { fontSize: '11.5px' } }, fmtN(prompt.length) + ' characters' + (J.embed() ? ' + project file ' + J.stamp(P) + ' added when copied' : ''))), pv) : null));
    }
    var log = (P.copyLog || []).map(function (x) { return { x: x, j: P.jobs[x.id] } }).filter(function (o) { return o.j }).slice(0, 5);
    right.appendChild(h('div', { class: 'card cm-hist' }, h('span', { class: 'label', style: { margin: '0 0 6px' } }, 'Last copied'),
      log.length ? log.map(function (o) { var j = o.j, wait = copiedOpen(j); return h('button', { class: 'cm-h' + (sel && j.id === sel.id ? ' on' : ''), onclick: function () { pick(j) } },
        h('span', { class: 'mono' }, clock(o.x.at)), h('span', { class: 'num' }, J.tag(P, j)), h('span', { class: 'cm-ht' }, j.title), h('span', { class: wait ? 't-warn' : J.picked(j) ? 't-ok' : 'muted' }, wait ? 'waiting for reply' : J.picked(j) ? 'done' : 'reply pasted')) })
        : h('div', { class: 'muted', style: { fontSize: '12px' } }, 'Nothing copied yet.')));
    pg.appendChild(h('div', { class: 'cm-wrap' }, queue, right));
    pg.appendChild(nextBar({ label: 'Script & audio', go: 'audio' }, { label: 'Next: ' + stageNames().t, go: 'pick' }));
    return pg;
  }
  /* keys in copy mode: C copy, V paste the reply, arrows move */
  document.addEventListener('keydown', function (e) {
    if (!COPYMODE || !P || STAGE !== 'prompts' || e.ctrlKey || e.metaKey || e.altKey) return;
    var tg = (e.target && e.target.tagName) || ''; if (/INPUT|TEXTAREA|SELECT/.test(tg) || e.target.isContentEditable || document.querySelector('.veil')) return;
    var b = mainEl.querySelectorAll('.cm-steps .cm-big');
    if (e.key === 'c' && b[0]) { e.preventDefault(); b[0].click() } else if (e.key === 'v' && b[1]) { e.preventDefault(); b[1].click() }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { var it = Array.prototype.slice.call(mainEl.querySelectorAll('.cm-item')), k = it.findIndex(function (x) { return x.classList.contains('cm-cur') }); var n = it[k + (e.key === 'ArrowDown' ? 1 : -1)]; if (n) { e.preventDefault(); n.click() } }
  });

  /* ================= stage 3: prompts ================= */
  var GROUPS = [['plan', 'The plan', 'Sonnet plans places, people, assets and beats for every part. The times and words are already fixed by the app.'],
    ['make', 'Assets and people', 'Hard things get a prompt of their own; simple ones are bunched. They can run in many chats at the same time.'],
    ['scene', 'Scenes', 'One part per prompt, in any order, each in its own chat with the same project file.']];
  /* job tabs and job tables, shared by Prompts and Results: little scrolling, the list scrolls inside its own box */
  var JTAB = { prompts: null, pick: null, copy: null }, HOWOPEN = false;
  try { HOWOPEN = localStorage.getItem('studio.howOpen') === '1' } catch (e) {}
  function groupShort(g) { return g[0] === 'make' ? 'Assets & people' : g[1] }
  function jobTabs(page, L, todoLabel) {
    var todo = L.filter(function (j) { return !J.picked(j) });
    var list = [{ id: 'all', label: 'All', count: String(L.length) }];
    GROUPS.forEach(function (g) { var gl = L.filter(function (j) { return J.group(j) === g[0] }); list.push({ id: g[0], label: groupShort(g), count: gl.filter(function (j) { return J.picked(j) }).length + '/' + gl.length }) });
    list.push({ id: 'todo', label: todoLabel, count: String(todo.length) });
    var cur = JTAB[page];
    if (!cur || !list.some(function (t) { return t.id === cur })) { cur = todo.length ? (J.group(todo[0]) || 'todo') : 'all'; JTAB[page] = cur }
    var shown = cur === 'all' ? L : cur === 'todo' ? todo : L.filter(function (j) { return J.group(j) === cur });
    return { el: tabs(list, cur, function (t) { JTAB[page] = t; render() }), list: shown, cur: cur };
  }
  function groupNote(cur, P0) {
    var g = GROUPS.filter(function (x) { return x[0] === cur })[0];
    return g ? g[2] : cur === 'todo' ? 'Prompts that still need a reply, or a reply that needs a fix.' : 'Every prompt, in order. Do them top to bottom: the plan first, then assets and people, then scenes.';
  }
  function jobTable(cls, head, rows, empty, key) {
    var k = 'jt-' + cls + '-' + (key || ''), body = h('div', { class: 'jt-body scrollbox', 'data-keep': k }, rows.length ? rows : h('div', { class: 'jt-empty muted' }, empty));
    body.addEventListener('scroll', function () { SCROLLS[k] = body.scrollTop });
    return h('div', { class: 'jtable fill ' + cls },
      h('div', { class: 'jt-row jt-head' }, head.map(function (x) { return h('div', null, x) })), body);
  }
  /* the prompts of both videos in one list. Order: the long plan and its drawings, then the short plan (it uses them), then every scene */
  function bothJobs() { var V = both(true); V.forEach(function (p) { asP(p, ensureJobs) }); return V }
  function ownerOf(V, j) { return V.filter(function (p) { return p.jobs && p.jobs[j.id] === j })[0] || P }
  function allJobs(V) { if (V.length < 2) return J.list(P); var a = J.list(V[0]), b = J.list(V[1]), sc = function (j) { return j.kind === 'scene' }, no = function (j) { return j.kind !== 'scene' }; return a.filter(no).concat(b.filter(no), a.filter(sc), b.filter(sc)) }
  function blockedBy(job) {
    var b = J.blockedBy(P, job), t; if (b || job.kind !== 'plan' || P.format !== 'short' || J.picked(job) || !(t = pairOf()) || !split(t) || !t.jobs) return b;
    if (!J.picked(t.jobs.plan)) return 'The long plan comes first: the short uses its people and things.';
    var n = J.list(t).filter(function (j) { return J.group(j) === 'make' && !J.picked(j) }).length; return n ? 'First finish the people and things of the long video (' + n + ' left). The short uses them.' : null;
  }
  function promptsPage() {
    if (inkOn()) { var nt0 = needTiming(); return nt0 ? h('div', { class: 'page' }, pageHead(3, 'The film form', 'The model fills in a form; the app draws the film.'), nt0) : window.INKUI.formPage(UI, P) }
    var nt = needTiming(); if (nt) return h('div', { class: 'page' }, pageHead(3, 'Prompts', 'Numbered prompts for Sonnet.'), nt);
    var V = bothJobs(); if (COPYMODE) return copyModePage();
    var mode = J.mode(P), single = mode === 'single', L = allJobs(V), done = L.filter(function (j) { return J.picked(j) }).length;
    var MODES = [{ id: 'single', label: 'One prompt' }, { id: 'two', label: 'Compare: two chats' }, { id: 'one', label: 'Compare: one chat' }];
    var pg = h('div', { class: 'page fit' }, pageHead(3, 'Prompts', 'Copy a numbered prompt, paste it in a new Sonnet chat with the project file, paste the reply back.',
      J.embed() ? h('span', { class: 'chip', title: 'Every Copy prompt already holds the whole project file. Nothing to attach.' }, h('b', null, J.stamp(P)), h('span', null, 'file inside each prompt')) : V.map(function (p) { return owned(h('button', { class: 'btn', onclick: fileForModel, title: 'Attach this file in every Sonnet chat. Its number changes when a plan, asset or person is picked.' }, icon('download'), (V.length > 1 ? VN(p) + ' file ' : 'Project file ') + J.stamp(p)), p) })));
    pg.appendChild(h('div', { class: 'stats compact' }, stat(String(L.length), 'Prompts'), stat(String(done), 'Done', done === L.length ? 'ok' : ''), stat(String(L.length - done), 'To do or fix', L.length - done ? 'warn' : ''), stat(single ? '1 prompt' : '2 versions', 'Per job')));
    if (V.length > 1) pg.appendChild(h('div', { class: 'wr-from-audio', style: { margin: '0 0 10px' } }, icon('copy'), h('span', null, 'One list for both videos. People and things are drawn once, for the long; the short only asks for what is new.')));
    else if (pairOf()) pg.appendChild(h('div', { class: 'warnline' }, 'The ' + pairOf().format + ' video is not split into parts yet, so this list is only for the ' + P.format + ' one.'));
    var how = single ? '1. Press Copy prompt on a row. 2. Open a NEW Sonnet chat, attach the project file (the F-number must match) and paste. 3. Copy Sonnet’s reply (it is only code) and press Paste reply. The app checks it and uses it. If something is wrong you get a report with a message to send back.'
      : mode === 'two' ? '1. Copy the prompt. 2. Do it in two new Sonnet chats with the project file. 3. Paste each reply as A and B. Then compare them in stage 4.'
      : '1. Copy the prompt (it asks for two versions). 2. Open a new Sonnet chat with the project file and paste. 3. Paste the whole reply. The app splits it into A and B. Then compare them in stage 4.';
    var T = jobTabs('prompts', L, 'To do');
    var howBox = h('div', { class: 'howbox', style: { display: HOWOPEN ? '' : 'none' } }, h('div', null, how), h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '6px' } }, single ? 'Best quality for the least work: every prompt is built to be right the first time, and a reply that passes its checks is used straight away. Compare modes make each job twice and let a critic pick (about double the work).' : 'Compare modes cost about double. Switch back to One prompt any time; nothing you made is lost.'));
    var howBtn = h('button', { class: 'btn small' + (HOWOPEN ? ' on' : ''), onclick: function () { HOWOPEN = !HOWOPEN; try { localStorage.setItem('studio.howOpen', HOWOPEN ? '1' : '0') } catch (e) {} howBox.style.display = HOWOPEN ? '' : 'none'; howBtn.classList.toggle('on', HOWOPEN) } }, icon('spark'), 'How it works');
    var modeBtn = h('button', { class: 'btn small', title: 'How many versions Sonnet makes of each job', onclick: function (e) { e.stopPropagation(); menu(e.currentTarget, MODES.map(function (m) { return { label: m.label, icon: m.id === mode ? 'check' : null, do: function () { if (m.id !== mode) { P.abMode = m.id; save(); render() } } } })) } },
      h('span', { class: 'muted' }, 'Mode:'), MODES.filter(function (m) { return m.id === mode })[0].label, h('span', { style: { display: 'inline-flex', transform: 'rotate(90deg)' } }, icon('chev')));
    pg.appendChild(h('div', { class: 'toolbar' }, T.el, h('div', { class: 'grow' }), copyModeBtn(), howBtn, modeBtn));
    pg.appendChild(howBox);
    pg.appendChild(h('div', { class: 'muted note-line' }, groupNote(T.cur)));
    var rows = T.list.map(function (j) { var p = ownerOf(V, j); return owned(asP(p, function () { return jobRow(j) }), p) });
    var empty = T.cur === 'make' && J.picked(P.jobs.plan) ? 'Nothing new to make: every planned person and asset is already in the library.' : T.cur === 'todo' ? 'Nothing to do here: every prompt has a reply in use.' : 'These prompts appear when the plan is done.';
    pg.appendChild(jobTable('prompts', ['No.', 'Prompt', 'Status', 'Reply', ''], rows, empty, T.cur));
    pg.appendChild(nextBar({ label: 'Script & audio', go: 'audio' }, { label: 'Next: ' + stageNames().t, go: 'pick' }));
    return pg;
  }
  var BORDER = { done: 'var(--ok)', pick: 'var(--info)', fix: 'var(--bad)', fail: 'var(--bad)', one: 'var(--warn)', todo: 'var(--line-2)' };
  function verInfo(job, v) {
    var single = J.mode(P) === 'single', x = job[v];
    if (!x) return h('span', { class: 'muted' }, single ? 'No reply yet' : v + ': not pasted');
    var c = x.check || {}, n = REPLY.counts(c.problems || []), pre = single ? 'Reply' : v;
    if (c.ok) return h('span', { class: 't-ok' }, pre + ': ' + (c.lintAll ? 'checks pass (' + c.lintPass + '/' + c.lintAll + ')' : 'checks pass') + (n.notes ? ' · ' + plural(n.notes, 'note') : ''));
    return h('span', { class: 't-bad' }, pre + ': ' + plural(n.errors || (c.issues || []).length || 1, 'problem') + ' to fix');
  }
  function jobDetail(job) {
    if (job.kind === 'scene') { var p = GK.plan(P).parts.filter(function (x) { return x.id === job.part })[0] || {}; return fmtT(p.start) + ' – ' + fmtT(p.end) + ' · ' + (p.len ? p.len.toFixed(1) + ' s' : ((p.end - p.start) || 0).toFixed(1) + ' s') }
    return job.items ? job.items.map(function (x) { return x.name + (x.level ? ' (' + ['', 'simple', 'medium', 'hard'][x.level] + ')' : '') }).join(', ') : 'Places, people, assets and beats for all parts';
  }
  function jobRow(job) {
    var mode = J.mode(P), single = mode === 'single', st = J.state(job, P), block = blockedBy(job), tag = J.tag(P, job);
    var fail = job.fail && (!job.A || job.fail.at > job.A.at) ? job.fail : null;
    var hasProblems = ['A', 'B'].some(function (v) { return job[v] && job[v].check && (job[v].check.problems || []).length }) || !!fail;
    var hasErrors = !!fail || ['A', 'B'].some(function (v) { return job[v] && job[v].check && REPLY.counts(job[v].check.problems || []).errors });
    var acts = h('div', { class: 'jt-acts' });
    if (block) acts.appendChild(h('span', { class: 'muted', style: { fontSize: '12px' } }, block));
    else {
      acts.appendChild(h('button', { class: 'btn small', title: 'Copy prompt ' + tag, onclick: function () { doCopy(job) } }, icon('copy'), fixSource(job) ? (copiedOpen(job) ? 'Copy fix again' : 'Copy fix prompt') : copiedOpen(job) ? 'Copy again' : 'Copy prompt'));
      if (single) acts.appendChild(h('button', { class: 'btn small' + (job.A && job.A.check && job.A.check.ok ? '' : ' primary'), onclick: function () { pasteBox(job, 'A') } }, icon('paste'), job.A ? 'Replace reply' : 'Paste reply'));
      else if (mode === 'two') { acts.appendChild(h('button', { class: 'btn small' + (job.A ? '' : ' primary'), onclick: function () { pasteBox(job, 'A') } }, icon('paste'), job.A ? 'Replace A' : 'Paste A')); acts.appendChild(h('button', { class: 'btn small' + (job.A && !job.B ? ' primary' : ''), onclick: function () { pasteBox(job, 'B') } }, icon('paste'), job.B ? 'Replace B' : 'Paste B')) }
      else acts.appendChild(h('button', { class: 'btn small primary', onclick: function () { pasteBox(job, null) } }, icon('paste'), job.A ? 'Replace reply' : 'Paste reply'));
      if (job.A || job.B) acts.appendChild(h('button', { class: 'btn small', title: 'Open ' + tag + ' on its own page', onclick: function () { PICKBACK = 'prompts'; go(P.id + '/pick/' + encodeURIComponent(job.id)) } }, icon('play'), 'Preview'));
    }
    var lastC = (P.copyLog || [])[0];
    return h('div', { class: 'jt-row job ' + st.key + (lastC && lastC.id === job.id ? ' lastcopy' : ''), style: { borderLeftColor: BORDER[st.key] || 'var(--line-2)' } },
      h('div', null, h('span', { class: 'num' }, tag)),
      h('div', { class: 'jt-name' }, h('b', null, pairOf() ? vtag(P) : null, job.title), h('span', { class: 'muted' }, jobDetail(job))),
      h('div', null, h('span', { class: st.cls }, st.text), copyStamp(job)),
      h('div', { class: 'jt-reply' }, single ? verInfo(job, 'A') : [verInfo(job, 'A'), verInfo(job, 'B')], fail ? h('span', { class: 't-bad' }, 'Last paste NOT saved · ' + plural(REPLY.counts(fail.problems || []).errors || 1, 'problem')) : null,
        hasProblems ? h('button', { class: 'linkbtn' + (hasErrors ? '' : ' soft'), onclick: function () { detailsModal(job) } }, hasErrors ? 'See problems' : 'See notes') : null),
      acts);
  }

  /* ================= stage 4: results (one prompt) or pick the best (compare) ================= */
  var PICKVIEW = null, PICKBACK = 'list', SHEETS = {}, PIECES = {};
  function skey(job) { return job.id + ':' + (job.A && job.A.at) + ':' + (job.B && job.B.at) }
  function stageNames() { return J.mode(P) === 'single' ? { t: 'Results', s: 'Preview each reply' } : { t: 'Pick the best', s: 'A/B and the critic' } }
  function pickPage() {
    if (inkOn()) { var nt1 = needTiming(); return nt1 ? h('div', { class: 'page' }, pageHead(4, 'Check the pictures', 'One picture of every shot.'), nt1) : window.INKUI.picturesPage(UI, P) }
    var single = J.mode(P) === 'single', nm = stageNames().t;
    var nt = needTiming(); if (nt) return h('div', { class: 'page' }, pageHead(4, nm, single ? 'Preview each reply.' : 'The critic compares A and B.'), nt);
    ensureJobs();
    if (PICKVIEW && P.jobs[PICKVIEW]) return resultPage(P.jobs[PICKVIEW]);
    return resultsList();
  }
  function openResult(j, from) { PICKBACK = from || 'list'; go(P.id + '/pick/' + encodeURIComponent(j.id)) }
  function resultsList() {
    var V = bothJobs(), single = J.mode(P) === 'single', nm = stageNames().t, L = allJobs(V), any = L.some(function (j) { return j.A || j.B });
    var pg = h('div', { class: 'page fit' }, pageHead(4, nm, single ? 'Every reply, numbered like its prompt. Open one to see its pictures, its checks and what to fix.' : 'The app runs both versions, then the critic compares them. You can always overrule it.',
      single ? null : h('button', { class: 'btn', onclick: judgeAll, disabled: CR.mode() === 'gemini' && CR.ready() ? null : true, title: 'Gemini judges every job that has both versions' }, icon('spark'), 'Judge all with Gemini')));
    if (!any) { pg.appendChild(h('div', { class: 'card empty' }, 'No replies yet. Paste replies in Prompts first.', h('div', { style: { marginTop: '12px' } }, h('button', { class: 'btn primary', onclick: function () { go(P.id + '/prompts') } }, 'Go to Prompts')))); pg.appendChild(nextBar({ label: 'Prompts', go: 'prompts' }, { label: 'Next: Sound', go: 'sound' })); return pg }
    var T = jobTabs('pick', L, single ? 'Not in use' : 'Not picked');
    var bar = h('div', { class: 'toolbar' }, T.el, h('div', { class: 'grow' }));
    if (!single) {
      bar.appendChild(h('span', { class: 'muted', style: { fontSize: '12px' }, title: CR.mode() === 'gemini' ? (CR.ready() ? 'Gemini judges by itself with your free key.' : 'Add your free Gemini key in Settings, or use Sonnet copy-paste.') : 'You copy the critic prompt and the comparison picture into Sonnet and paste back its answer.' }, 'Critic'));
      bar.appendChild(seg([{ id: 'gemini', label: 'Gemini (automatic)' }, { id: 'sonnet', label: 'Sonnet (copy-paste)' }], CR.mode(), function (m) { CR.setMode(m); render() }));
      if (CR.mode() === 'gemini' && !CR.ready()) bar.appendChild(h('button', { class: 'btn small primary', onclick: settings }, 'Add key'));
    }
    pg.appendChild(bar);
    pg.appendChild(h('div', { class: 'muted note-line' }, 'Click a row to open that result on its own page.'));
    var rows = T.list.map(function (j) { var p = ownerOf(V, j); return owned(asP(p, function () {
      var st = J.state(j, P), has = j.A || j.B;
      return h('div', { class: 'jt-row job ' + st.key + (has ? ' click' : ' idle'), style: { borderLeftColor: BORDER[st.key] || 'var(--line-2)' }, onclick: function () { if (has) openResult(j, 'list') } },
        h('div', null, h('span', { class: 'num' }, J.tag(P, j))),
        h('div', { class: 'jt-name' }, h('b', null, V.length > 1 ? vtag(P) : null, j.title), h('span', { class: 'muted' }, jobDetail(j))),
        h('div', null, h('span', { class: st.cls }, st.text + (j.critic ? ' · critic: ' + j.critic.winner : ''))),
        h('div', { class: 'jt-reply' }, has ? (single ? verInfo(j, 'A') : [verInfo(j, 'A'), verInfo(j, 'B')]) : h('span', { class: 'muted' }, 'No reply yet')),
        h('div', { class: 'jt-acts' }, has ? h('button', { class: 'btn small', onclick: function (e) { e.stopPropagation(); openResult(j, 'list') } }, icon('play'), 'Preview') : h('button', { class: 'btn small', onclick: function (e) { e.stopPropagation(); go(P.id + '/prompts') } }, 'Go to prompt')));
    }), p) });
    pg.appendChild(jobTable('results', ['No.', 'Result', 'Status', 'Reply', ''], rows, 'Nothing here: every result in this list is in use.', T.cur));
    pg.appendChild(nextBar({ label: 'Prompts', go: 'prompts' }, { label: 'Next: Sound', go: 'sound' }));
    return pg;
  }
  /* one result on its own page: only this prompt, with back and previous / next */
  function resultPage(job) {
    var single = J.mode(P) === 'single', L = J.list(P), i = L.indexOf(job), prev = L[i - 1], next = L[i + 1], tag = J.tag(P, job), st = J.state(job, P);
    var back = PICKBACK === 'prompts' ? { label: 'Prompts', go: 'prompts' } : { label: 'All ' + stageNames().t.toLowerCase(), go: 'pick' };
    var rot = function (n) { return h('span', { style: { display: 'inline-flex', transform: 'rotate(180deg)' } }, n) };
    function navBtn(j, dir, long) {
      var lab = j ? J.tag(P, j) : (dir < 0 ? 'Previous' : 'Next');
      return h('button', { class: 'btn' + (long ? '' : ' small'), disabled: j ? null : true, title: j ? J.label(P, j) : '', onclick: function () { if (j) openResult(j, PICKBACK) } }, dir < 0 ? rot(icon('chev')) : null, (long && j ? (dir < 0 ? 'Previous: ' : 'Next: ') : '') + lab, dir > 0 ? icon('chev') : null);
    }
    var pg = h('div', { class: 'page fit' }, h('div', { class: 'titlebar' },
      h('button', { class: 'back', title: 'Back to ' + back.label, 'aria-label': 'Back to ' + back.label, onclick: function () { go(P.id + '/' + back.go) } }, icon('chev')),
      h('div', null, h('h1', null, tag + ' · ' + job.title), h('p', null, J.kindName(job) + ' · ' + J.no(P, job) + ' of ' + J.total(P, job.kind) + ' · ', h('span', { class: st.cls }, st.text))),
      h('div', { class: 'grow' }), navBtn(prev, -1), navBtn(next, 1)));
    if (!(job.A || job.B)) pg.appendChild(h('div', { class: 'card empty' }, 'No reply yet for ' + tag + '.', h('div', { class: 'row', style: { marginTop: '12px', justifyContent: 'center' } },
      h('button', { class: 'btn', onclick: function () { var t = J.prompt(P, job, J.mode(P)); copyPrompt(t, tag) } }, icon('copy'), 'Copy prompt'),
      h('button', { class: 'btn primary', onclick: function () { pasteBox(job, 'A') } }, icon('paste'), 'Paste reply'))));
    else if (single) pg.appendChild(singleResult(job));
    else { var pd = pickDetail(job); pd.classList.add('fill', 'scrollbox'); pg.appendChild(pd) }
    pg.appendChild(h('div', { class: 'nextbar' },
      h('button', { class: 'btn quiet', onclick: function () { go(P.id + '/' + back.go) } }, rot(icon('chev')), 'Back to ' + back.label), h('div', { class: 'grow' }), navBtn(prev, -1, true), navBtn(next, 1, true)));
    return pg;
  }
  var RTAB = 'pics';
  /* the plan's state sheet as a table: people down, parts across; each cell = conditions at the start, changes inside, feeling */
  function stateSheet(pl) {
    var plan = Object.assign({}, GK.plan(P), { state: pl.state, arcs: pl.arcs, world: pl.world, effects: pl.effects }), parts = plan.parts, people = [];
    Object.keys(pl.state || {}).concat(Object.keys(pl.arcs || {})).forEach(function (n) { if (people.indexOf(n) < 0) people.push(n) });
    var rows = parts.map(function (p) { return J.stateRow(plan, p.id) });
    function cTxt(c) { var k = Object.keys(c || {}); return k.length ? k.map(function (x) { var v = c[x]; return x + (v === 1 || v === true ? '' : ' ' + (Array.isArray(v) ? v.join('+') : v)) }).join(', ') : 'clean' }
    var t = h('table', { class: 'sheet' }, h('thead', null, h('tr', null, h('th', null, 'Person'), parts.map(function (p) { return h('th', null, 'S' + (p.id < 10 ? '0' : '') + p.id, h('div', { class: 'muted', style: { fontWeight: 400, fontSize: '11px' } }, p.title || '')) }))),
      h('tbody', null, people.map(function (n) {
        return h('tr', null, h('th', null, n), rows.map(function (r, i) {
          var inPart = (parts[i].cast || []).indexOf(n) >= 0, f = r.feel[n], d = r.during.filter(function (x) { return x.who === n });
          return h('td', { class: inPart ? '' : 'off' }, h('div', null, cTxt(r.cond[n])),
            d.map(function (x) { return h('div', { class: 't-warn' }, (x.word ? '→ at "' + x.word + '": ' : '→ from the start: ') + cTxt(x.set) + (x.why ? ' (' + x.why + ')' : '')) }),
            f ? h('div', { class: 'muted' }, 'feels ' + f.start + (f.during.length ? ' → ' + f.during.map(function (x) { return x.feel }).join(' → ') : '')) : null);
        }));
      })));
    var box = h('div', null, h('div', { class: 'muted', style: { fontSize: '12px', marginBottom: '8px' } }, 'What each person looks like and feels at the start of each scene, and what changes inside it. Grey cells: the person is not in that scene.'), h('div', { class: 'sheetwrap' }, t));
    var wl = (pl.world || []).map(function (w) { return 'S' + (w.part < 10 ? '0' : '') + w.part + ': ' + w.fact }), ef = (pl.effects || []).map(function (e) { return 'S' + (e.part < 10 ? '0' : '') + e.part + ': ' + e.cause + ' → ' + e.effect });
    if (wl.length) box.appendChild(h('div', { style: { marginTop: '10px', fontSize: '12.5px' } }, h('b', null, 'The world: '), wl.join(' · ')));
    if (ef.length) box.appendChild(h('div', { style: { marginTop: '6px', fontSize: '12.5px' } }, h('b', null, 'Cause and effect: '), ef.join(' · ')));
    return box;
  }
  function singleResult(job) {
    var v = job.pick || (job.A ? 'A' : 'B'), ver = job[v], c = ver.check || { problems: [] }, probs = c.problems || [], n = REPLY.counts(probs);
    var part = job.kind === 'scene' ? GK.plan(P).parts.filter(function (x) { return x.id === job.part })[0] : null;
    var panel = h('div', { class: 'panel fill result-box' });
    panel.appendChild(h('div', { class: 'row' }, h('b', { class: c.ok ? 't-ok' : 't-bad' }, c.ok ? 'Draws and passes the checks' + (c.lintAll ? ' (' + c.lintPass + '/' + c.lintAll + ')' : '') : plural(n.errors || 1, 'problem') + ' to fix'),
      n.notes ? h('span', { class: 't-warn', style: { fontSize: '12.5px' } }, plural(n.notes, 'note')) : null, h('div', { class: 'grow', style: { flex: 1 } }), h('span', { class: 'muted mono', style: { fontSize: '11.5px' } }, 'Reply saved ' + ago(ver.at))));
    var list = [{ id: 'pics', label: job.kind === 'plan' ? 'The plan' : job.kind === 'scene' ? 'Frames' : 'Pictures' }];
    if (job.kind === 'plan' && ver.plan && (ver.plan.state || ver.plan.arcs)) list.push({ id: 'state', label: 'State sheet' });
    if (probs.length) list.push({ id: 'probs', label: 'Problems', count: String(probs.length) });
    if (part) list.push({ id: 'script', label: 'Script' });
    if (!list.some(function (t) { return t.id === RTAB })) RTAB = 'pics';
    var body = h('div', { class: 'scrollbox rbody' });
    function paint() {
      body.innerHTML = '';
      if (RTAB === 'probs') body.appendChild(problemPanel(job, { found: ver.found || [], problems: probs }, { saved: true, v: v, inUse: !!J.picked(job), onUse: J.picked(job) ? null : function () { usePick(job, v) } }));
      else if (RTAB === 'state') body.appendChild(stateSheet(ver.plan));
      else if (RTAB === 'script') body.appendChild(h('div', { class: 'glass' }, h('div', { class: 'mono muted', style: { fontSize: '11.5px', marginBottom: '6px' } }, 'Part ' + part.id + ' · ' + fmtT(part.start) + ' – ' + fmtT(part.end)), h('div', { style: { fontSize: '14px', lineHeight: 1.6 } }, '“' + part.text + '”')));
      else { var view = h('div', { class: 'viewbox' }); body.appendChild(view); fillView(view, job, v) }
    }
    var tb = tabs(list, RTAB, function (t) { RTAB = t; Array.prototype.forEach.call(tb.children, function (b, i) { b.classList.toggle('on', list[i].id === t) }); paint() });
    panel.appendChild(tb); panel.appendChild(body); paint();
    panel.appendChild(h('div', { class: 'row result-acts' },
      h('button', { class: 'btn', onclick: function () { pasteBox(job, 'A') } }, icon('paste'), 'Paste a new reply'),
      h('button', { class: 'btn', onclick: function () { var t = J.prompt(P, job, 'single'); copyPrompt(t, J.tag(P, job)) } }, icon('copy'), 'Copy prompt'),
      probs.length && REPLY.counts(probs).errors ? h('button', { class: 'btn', title: 'For a NEW chat: the project file, the first prompt, this answer and every problem', onclick: function () { var fs = fixSource(job); copyFixPrompt(job, fs || { v: null, raw: '', problems: probs }) } }, icon('copy'), 'Copy fix prompt') : null,
      probs.length ? h('button', { class: 'btn', onclick: function () { copyText(REPLY.fixMessage(P, job, probs, null), 'The fix message for ' + J.tag(P, job) + ' is copied', 'Send it in the same Sonnet chat.') } }, icon('copy'), 'Fix in the same chat') : null,
      canImprove(job) ? h('button', { class: 'btn', title: 'Make it look more real, in the whole video', onclick: function () { improveAsset(job) } }, icon('spark'), 'Improve') : null,
      job.was && job.was.length ? h('button', { class: 'btn', onclick: function () { oldAsset(job) } }, icon('undo'), 'Bring back the old one') : null,
      h('div', { class: 'grow', style: { flex: 1 } }),
      J.picked(job) ? h('span', { class: 't-ok', style: { fontWeight: 600 } }, 'In use') : h('button', { class: 'btn primary', onclick: function () { usePick(job, v) } }, icon('check'), 'Use this reply')));
    return panel;
  }
  /* Improve an asset or a person everywhere in the video: pick, copy, paste, compare before and after, then decide. The version in use is untouched until "Use the new one" */
  var BETTER = {};
  function canImprove(job) { return !!job && (job.kind === 'assets' || job.kind === 'cast') && !!J.picked(job) }
  function improveAsset(job, name) {
    var v = job.pick, old = job[v], key = P.id + job.id, all = job.items.map(function (x) { return x.name }), pid = P.id, single = J.mode(P) === 'single', close, body = h('div', { class: 'ink-better' });
    var A = BETTER[key] = BETTER[key] || { kinds: REPLY.MORE[job.kind].slice(0, 3).map(function (k) { return k.id }), names: name ? [name] : [all[0]], note: '', last: null }; if (name) A.names = [name];
    function toggles(list, sel) { return h('div', { class: 'ws-types' }, list.map(function (k) { var on = sel.indexOf(k.id) >= 0, b = h('button', { class: 'chip toggle' + (on ? ' on' : ''), title: k.hint || '', 'aria-pressed': String(on), onclick: function () { var i = sel.indexOf(k.id); if (i >= 0) sel.splice(i, 1); else sel.push(k.id); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', String(i < 0)) } }, h('span', { class: 'tick' }, icon('check')), h('span', null, k.label)); return b })) }
    function view(r, cap) { return h('div', null, h('span', { class: 'label' }, cap), r ? piecesGrid(job, { broken: r.broken, items: r.items.map(function (it) { if (!it.canvas) return it; var c = document.createElement('canvas'); c.width = it.canvas.width; c.height = it.canvas.height; c.getContext('2d').drawImage(it.canvas, 0, 0); return Object.assign({}, it, { canvas: c }) }) }) : h('div', { class: 'muted' }, 'Drawing…')) }
    function ask(problems, found) {
      body.innerHTML = ''; var note = h('textarea', { class: 'area', rows: '2', placeholder: 'Your own wish (optional). For example: an old wooden boat with peeling paint.' }, A.note), rep = h('textarea', { class: 'area', rows: '4', placeholder: 'Paste the whole reply here.' }), now = h('div', null, view(null, 'Now')); note.addEventListener('input', function () { A.note = note.value });
      drawPieces(job, v).then(function (r) { if (now.isConnected) { now.innerHTML = ''; now.appendChild(view(r, 'Now, in the whole video')) } }).catch(function () { });
      body.appendChild(h('div', { class: 'ink-bcols' }, now, h('div', null,
        problems ? h('div', { style: { marginBottom: '12px' } }, h('div', { class: 't-bad', style: { fontWeight: 600, fontSize: '13px', marginBottom: '6px' } }, 'The reply cannot be used yet. Your video is unchanged.'), problemPanel(job, { found: found || [], problems: problems }, { saved: false, v: v })) : null,
        h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, '1. What to improve'), all.length > 1 ? h('div', { style: { marginBottom: '8px' } }, toggles(all.map(function (n) { return { id: n, label: n } }), A.names)) : null, toggles(REPLY.MORE[job.kind], A.kinds), h('div', { style: { marginTop: '10px' } }, note),
          h('button', { class: 'btn small' + (A.copied && !problems ? '' : ' primary'), style: { marginTop: '8px' }, onclick: function () { if (!A.names.length) { toast('Pick at least one name.', 'warn'); return } if (!A.kinds.length && !A.note.trim()) { toast('Pick what to improve, or write your wish.', 'warn'); return } A.copied = true; copyPrompt(REPLY.improvePrompt(P, job, single ? null : v, old.raw || old.code, A.names, A.kinds, A.note.trim(), A.last), J.tag(P, job) + ' improve') } }, icon('copy'), problems ? 'Copy repair prompt' : 'Copy prompt')),
        h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, '2. The reply'), rep, h('button', { class: 'btn small' + (A.copied ? ' primary' : ''), style: { marginTop: '8px' }, onclick: function () { if (!rep.value.trim()) { toast('Paste the reply first.', 'warn'); return } test(rep.value) } }, icon('check'), 'Check and compare')))));
    }
    function test(text) {
      body.innerHTML = ''; body.appendChild(h('div', null, h('div', { class: 'muted', style: { margin: '10px 0' } }, 'Drawing it and running the checks…'), h('div', { class: 'progress indeterminate' }, h('i'))));
      /* a stand-in for the job: the real one is not touched while the new version is tried */
      var res = REPLY.read(P, job, text, { version: single ? null : v }); if (!res.usable) { A.last = res.problems.filter(function (q) { return q.level === 'error' }); ask(res.problems, res.found); return }
      var ver = { at: Date.now(), raw: String(text).slice(0, 200000), found: res.found, code: res.code, full: !!res.full, note: res.note || '' }, trial = Object.assign({}, job, { critic: null, fail: null }); trial[v] = ver; trial.pick = v;
      checkVersion(trial, ver, res.problems).then(function () {
        if (!ver.check.ok) { A.last = ver.check.problems.filter(function (q) { return q.level === 'error' }); ask(ver.check.problems, res.found); return }
        A.last = null; return Promise.all([drawPieces(job, v), drawPieces(trial, v)]).then(function (r) { compare(ver, r[0], r[1]) });
      }).catch(function (e) { ask(); toast('It could not be checked: ' + (e && e.message || e), 'bad', 9000) });
    }
    function compare(ver, a, b) {
      if (!body.isConnected) return; body.innerHTML = '';
      body.appendChild(h('div', null, h('div', { class: 'ink-ba' }, view(a, 'Before'), view(b, 'After')), h('div', { class: 't-ok', style: { fontSize: '13px', marginTop: '10px' } }, 'It draws and passes the checks. It changes in every part that uses it.'),
        h('div', { class: 'row', style: { marginTop: '14px', gap: '8px', justifyContent: 'flex-end' } }, h('button', { class: 'btn quiet', onclick: function () { ask() } }, 'Try again'), h('button', { class: 'btn', onclick: function () { close(); toast('The old version stays. Nothing was changed.', 'info') } }, 'Keep the old one'),
          h('button', { class: 'btn primary', onclick: function () { if (!P || P.id !== pid) { close(); return } S.snapshot(P, 'Before improving ' + J.tag(P, job)); job.was = (job.was || []).concat([{ v: v, ver: old }]).slice(-3); job[v] = ver; job.pick = v; job.critic = null; delete BETTER[key]; save(true).then(function () { close(); render(); toast(J.tag(P, job) + ' is better in the whole video now.', 'ok', 9000, { label: 'Undo', do: function () { oldAsset(job) } }) }) } }, icon('check'), 'Use the new one'))));
    }
    close = modal({ title: 'Improve · ' + J.label(P, job), wide: true, body: body, actions: [] }); ask();
  }
  function oldAsset(job) { var o = (job.was || []).pop(); if (!o) return; var now = { v: o.v, ver: job[o.v] }; job[o.v] = o.ver; job.pick = o.v; save(true).then(function () { render(); toast('The old version of ' + J.tag(P, job) + ' is back.', 'ok', 8000, { label: 'Redo', do: function () { (job.was = job.was || []).push(o); job[now.v] = now.ver; save(true).then(render) } }) }) }
  /* the assets and people of one part (Watch & improve) */
  function partAssets(p) {
    var names = (p.assets || []).concat(p.cast || []), seen = {}, rows = []; J.list(P).forEach(function (j) { if (!canImprove(j)) return; j.items.forEach(function (x) { if (names.indexOf(x.name) < 0 || seen[x.name]) return; seen[x.name] = 1; rows.push(h('div', { class: 'ink-thing' }, h('span', { class: 'num mono' }, J.tag(P, j)), h('div', { class: 'ink-ct' }, h('b', null, x.name), h('div', { class: 'muted' }, j.kind === 'cast' ? 'Person' : 'Asset')), h('button', { class: 'btn small', onclick: function () { stopAllPlay(); improveAsset(j, x.name) } }, icon('spark'), 'Improve'))) }) });
    return rows.length ? h('div', { class: 'ink-things' }, rows) : null;
  }
  function stopAllPlay() { document.querySelectorAll('audio,video').forEach(function (a) { try { a.pause() } catch (e) { } }) }
  function planTable(pl) {
    var ps = pl.parts || [], ppl = {}, as = {}; ps.forEach(function (p) { (p.cast || []).forEach(function (n) { ppl[n] = 1 }); (p.assets || []).forEach(function (n) { as[n] = 1 }) });
    var box = h('div', { class: 'plan-view' }, h('div', { class: 'muted', style: { fontSize: '12.5px', marginBottom: '8px' } }, ps.length + ' parts · ' + Object.keys(ppl).length + ' people · ' + Object.keys(as).length + ' assets'));
    if (pl.continuity && Object.keys(pl.continuity).length) box.appendChild(h('div', { class: 'glass', style: { marginBottom: '10px' } }, h('div', { class: 'k', style: { font: '700 9.5px/1 var(--f-sans)', letterSpacing: '1.2px', textTransform: 'uppercase', color: 'var(--on-dark-2)', marginBottom: '6px' } }, 'Continuity'), Object.keys(pl.continuity).map(function (k) { return h('div', { style: { fontSize: '12.5px', marginTop: '3px' } }, h('b', null, k + ': '), String(pl.continuity[k])) })));
    box.appendChild(h('div', { class: 'ptable' }, ps.map(function (p) {
      return h('div', { class: 'prow' }, h('div', { class: 'pn mono' }, String(p.id)),
        h('div', { style: { minWidth: 0 } }, h('b', null, p.title || ''), h('div', { class: 'muted', style: { fontSize: '12px' } }, [p.place, p.time, p.job].filter(Boolean).join(' · ')),
          (p.beats || []).length ? h('ul', { class: 'beats' }, p.beats.map(function (b) { return h('li', null, b) })) : null,
          h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '4px' } }, [(p.cast || []).length ? 'People: ' + p.cast.join(', ') : '', (p.assets || []).length ? 'Assets: ' + p.assets.join(', ') : ''].filter(Boolean).join('  ·  '))));
    })));
    return box;
  }
  function drawPieces(job, v) {
    var k = pkey(job, v);
    if (PIECES[k] && PIECES[k].promise) return PIECES[k].promise;
    var W = (P.timing && P.timing.words) || [];
    function words(t) { var p = GK.plan(P).parts.filter(function (x) { return x.id === job.part })[0], at = (p ? p.start : 0) + t; return W.filter(function (w) { return w[1] <= at + .4 && w[2] >= at - .6 }).map(function (w) { return w[0] }).slice(0, 5).join(' ') }
    var pr = CR.inspect(P, job, v).then(function (r) {
      var st = (r.info && r.info.stage) || { W: 540, H: 960 }, list = CR.pieces(job, r, job.kind === 'scene' ? words : null);
      return Promise.all(list.map(function (it) {
        var w, h2, bg = null;
        if (job.kind === 'scene') { var k2 = 360 / Math.max(st.W, st.H); w = Math.round(st.W * k2); h2 = Math.round(st.H * k2) } else if (it.kind === 'cast') { w = 660; h2 = 300; bg = '#EDE6D6' } else { w = 400; h2 = 400 }
        if (it.contain) bg = it.light ? '#EDE6D6' : '#1d1d20';
        if (!it.svg) return { cap: it.cap, sub: it.sub, bad: true };
        var svg = it.contain ? it.svg.replace('<svg ', '<svg preserveAspectRatio="xMidYMid meet" ') : it.svg;
        return GK.raster(svg, w, h2, null, bg).then(function (c) { return { canvas: c, cap: it.cap, sub: it.sub, dim: it.dim, bad: it.bad } }, function () { return { cap: it.cap, sub: it.sub, bad: true } });
      })).then(function (items) { return { items: items, broken: r.broken || '' } });
    }).then(function (res) { PIECES[k] = res; return res }, function (e) { delete PIECES[k]; throw e });
    PIECES[k] = { promise: pr };
    return pr;
  }
  function pkey(job, v) { return job.id + ':' + v + ':' + (job[v] && job[v].at) }
  function enlarge(it) {
    var c = document.createElement('canvas'); c.width = it.canvas.width; c.height = it.canvas.height; c.getContext('2d').drawImage(it.canvas, 0, 0); c.style.cssText = 'max-width:100%;max-height:74vh;border-radius:10px;display:block;margin:0 auto';
    modal({ title: it.cap + (it.sub ? ' · ' + it.sub : ''), body: c, actions: [] });
  }
  function piecesGrid(job, r) {
    var wide = P.format === 'long';
    if (!r.items.length) return h('div', { class: 'glass', style: { textAlign: 'center', padding: '24px 12px' } }, h('div', { class: 't-bad' }, 'Nothing could be drawn.'), h('div', { class: 'muted', style: { fontSize: '12.5px', marginTop: '4px' } }, (r.broken || 'The code did not register.') + ' See the problems below.'));
    return h('div', { class: 'pgrid ' + (job.kind === 'scene' ? (wide ? 'frames wide' : 'frames') : job.kind === 'cast' ? 'cards cast' : 'cards') }, r.items.map(function (it) {
      return h('figure', { class: 'pc' + (it.dim ? ' dim' : '') + (it.bad ? ' bad' : ''), title: it.canvas ? 'Click to enlarge' : '', onclick: function () { if (it.canvas) enlarge(it) } },
        it.canvas ? it.canvas : h('div', { class: 'nopic' }, 'not drawn'), h('figcaption', null, h('b', null, it.cap), it.sub ? h('span', null, it.sub) : null));
    }));
  }
  function fillView(view, job, v) {
    if (job.kind === 'plan') { view.appendChild(planTable(job[v].plan)); return }
    var hit = PIECES[pkey(job, v)];
    if (hit && hit.items) { view.appendChild(piecesGrid(job, hit)); return }
    view.appendChild(h('div', { class: 'drawing' }, h('div', { class: 'progress indeterminate' }, h('i')), h('div', { class: 'muted', style: { fontSize: '12.5px', marginTop: '8px' } }, job.kind === 'scene' ? 'Drawing frames of this part…' : 'Drawing…')));
    drawPieces(job, v).then(function (r) { if (!view.isConnected) return; view.innerHTML = ''; view.appendChild(piecesGrid(job, r)) },
      function (e) { if (!view.isConnected) return; view.innerHTML = ''; view.appendChild(h('div', { class: 't-bad', style: { fontSize: '12.5px' } }, 'The pictures could not be drawn: ' + (e && e.message || e))) });
  }
  function pickDetail(job) {
    var box = h('div', { class: 'panel' }), both = job.A && job.B && !job.A.error && !job.B.error;
    box.appendChild(h('div', { class: 'row' }, h('span', { class: J.state(job, P).cls }, J.state(job, P).text)));
    var verdict = h('div', { style: { margin: '10px 0' } });
    if (job.critic) verdict.appendChild(h('div', { class: 'glass' }, h('div', { class: 'row' }, h('b', null, (job.critic.by || 'Critic') + ' picks ' + job.critic.winner), job.critic.score_a != null ? h('span', { class: 'mono muted' }, 'A ' + job.critic.score_a + ' · B ' + job.critic.score_b) : null),
      h('div', { class: 'muted', style: { fontSize: '12.5px', marginTop: '4px' } }, job.critic.why || ''), job.critic.fix_for_winner ? h('div', { class: 't-info', style: { fontSize: '12.5px', marginTop: '4px' } }, 'Next fix: ' + job.critic.fix_for_winner) : null));
    box.appendChild(verdict);
    var view = h('div', { style: { marginTop: '6px' } });
    if (job.kind === 'plan') view.appendChild(planCompare(job));
    else if (SHEETS[skey(job)]) view.appendChild(h('img', { src: SHEETS[skey(job)].url, alt: 'A and B side by side', style: { width: '100%', borderRadius: '10px', border: '1px solid var(--edge)', display: 'block' } }));
    else view.appendChild(h('div', { class: 'glass', style: { textAlign: 'center', padding: '30px 12px' } }, h('div', { class: 'muted', style: { marginBottom: '10px' } }, 'Draw both versions side by side to compare them.'), h('button', { class: 'btn primary', onclick: function (e) { e.currentTarget.setAttribute('disabled', ''); e.currentTarget.textContent = 'Drawing…'; makeSheet(job).then(render, function (er) { toast(er.message, 'bad'); render() }) } }, icon('image'), 'Draw A and B')));
    box.appendChild(view);
    var facts = ['A', 'B'].map(function (v) { var x = job[v]; return h('div', { class: 'glass' }, h('div', { class: 'k', style: { font: '700 9.5px/1 var(--f-sans)', letterSpacing: '1.2px', textTransform: 'uppercase', color: 'var(--on-dark-2)', marginBottom: '6px' } }, 'Version ' + v),
      !x ? h('div', { class: 'muted' }, 'Not pasted yet') : h('div', null, h('div', { class: x.check && x.check.ok ? 't-ok' : 't-warn', style: { fontSize: '12.5px' } }, x.check && x.check.ok ? 'Draws and passes the checks' + (x.check.lintAll ? ' (' + x.check.lintPass + '/' + x.check.lintAll + ')' : '') : 'Problems found'),
        (x.check && x.check.issues || []).slice(0, 4).map(function (s) { return h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '3px' } }, '· ' + s) }))) });
    box.appendChild(h('div', { class: 'facts' }, facts));
    var acts = h('div', { class: 'row', style: { marginTop: '6px' } });
    if (both) {
      if (CR.mode() === 'gemini') acts.appendChild(h('button', { class: 'btn primary', disabled: CR.ready() ? null : true, onclick: function (e) { var b = e.currentTarget; b.setAttribute('disabled', ''); b.textContent = 'Gemini is judging…'; judge(job).then(function () { toast('Gemini picked ' + job.critic.winner + '.', 'ok'); render() }, function (er) { toast(er.message, 'bad', 8000); render() }) } }, icon('spark'), 'Ask Gemini'));
      else {
        acts.appendChild(h('button', { class: 'btn', onclick: function () { sonnetCritic(job) } }, icon('copy'), 'Copy critic prompt'));
        acts.appendChild(h('button', { class: 'btn', onclick: function () { (SHEETS[skey(job)] ? Promise.resolve() : makeSheet(job)).then(function () { if (SHEETS[skey(job)]) download(safeName(P.name) + ' - ' + job.id + ' A vs B.png', SHEETS[skey(job)].blob); else toast('Plans are compared as text; no picture is needed.', 'info') }) } }, icon('image'), 'Comparison picture'));
        acts.appendChild(h('button', { class: 'btn', onclick: function () { pasteCritic(job) } }, icon('paste'), 'Paste critic answer'));
      }
    }
    acts.appendChild(h('div', { class: 'grow', style: { flex: 1 } }));
    ['A', 'B'].forEach(function (v) { if (job[v] && !job[v].error) acts.appendChild(h('button', { class: 'btn' + (job.pick === v ? ' primary' : ''), onclick: function () { usePick(job, v) } }, job.pick === v ? 'Using ' + v : 'Use ' + v)) });
    box.appendChild(acts);
    if (!both) box.appendChild(h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '8px' } }, 'Only one version so far. Paste the second one in Prompts to let the critic compare, or use this one now.'));
    return box;
  }
  function planCompare(job) {
    function sum(x) { if (!x || !x.plan) return h('div', { class: 'muted' }, 'Not pasted'); var pl = x.plan, ps = pl.parts || []; var ppl = {}, as = {}; ps.forEach(function (p) { (p.cast || []).forEach(function (n) { ppl[n] = 1 }); (p.assets || []).forEach(function (n) { as[n] = 1 }) });
      return h('div', null, h('div', { style: { fontSize: '12.5px' } }, ps.length + ' parts · ' + Object.keys(ppl).length + ' people · ' + Object.keys(as).length + ' assets'),
        ps.slice(0, 8).map(function (p) { return h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '4px' } }, h('b', { style: { color: 'var(--ink)' } }, p.id + ' '), (p.title || '') + (p.place ? ' · ' + p.place : '') + (p.job ? ' · ' + p.job : '')) })) }
    return h('div', { class: 'facts', style: { gridTemplateColumns: '1fr 1fr' } }, ['A', 'B'].map(function (v) { return h('div', { class: 'glass' }, h('b', null, 'Plan ' + v), sum(job[v])) }));
  }
  function makeSheet(job) {
    if (job.kind === 'plan') return Promise.resolve();
    return Promise.all([CR.inspect(P, job, 'A'), CR.inspect(P, job, 'B')]).then(function (r) {
      var W = (P.timing && P.timing.words) || [];
      function words(t) { var p = GK.plan(P).parts.filter(function (x) { return x.id === job.part })[0], at = (p ? p.start : 0) + t; return W.filter(function (w) { return w[1] <= at + .4 && w[2] >= at - .6 }).map(function (w) { return w[0] }).slice(0, 3).join(' ') }
      job._facts = CR.facts(job, r[0], r[1]); job._auto = [CR.score(r[0]), CR.score(r[1])];
      return CR.sheet(job, r[0], r[1], job.kind === 'scene' ? words : null);
    }).then(function (c) { return new Promise(function (res) { c.toBlob(function (b) { if (SHEETS[skey(job)]) URL.revokeObjectURL(SHEETS[skey(job)].url); SHEETS[skey(job)] = { blob: b, url: URL.createObjectURL(b), data: c.toDataURL('image/png') }; res() }, 'image/png') }) });
  }
  function judge(job) {
    if (job.kind === 'plan') return CR.gemini(J.criticAsk(P, job, ''), null, 'PLAN A:\n' + JSON.stringify(job.A.plan) + '\n\nPLAN B:\n' + JSON.stringify(job.B.plan)).then(function (v) { job.critic = v; return save(true) });
    return (SHEETS[skey(job)] ? Promise.resolve() : makeSheet(job)).then(function () {
      var a = job._auto || [0, 0];
      if (a[0] <= -100 && a[1] > -100) { job.critic = { winner: 'B', by: 'The checks', why: 'Version A does not draw.' }; return }
      if (a[1] <= -100 && a[0] > -100) { job.critic = { winner: 'A', by: 'The checks', why: 'Version B does not draw.' }; return }
      return CR.gemini(J.criticAsk(P, job, job._facts), SHEETS[skey(job)].data).then(function (v) { job.critic = v });
    }).then(function () { return save(true) });
  }
  function judgeAll() {
    var todo = J.list(P).filter(function (j) { return j.A && j.B && !j.A.error && !j.B.error && !j.critic });
    if (!todo.length) { toast('Every job with two versions already has a verdict.', 'info'); return }
    toast('Gemini is judging ' + todo.length + ' job' + (todo.length > 1 ? 's' : '') + '. Keep this page open.', 'info', 5000);
    var n = 0;
    todo.reduce(function (pr, j) { return pr.then(function () { return judge(j).then(function () { n++; if (!j.pick) usePick(j, j.critic.winner, true) }) }) }, Promise.resolve())
      .then(function () { toast('Done: ' + n + ' verdict' + (n > 1 ? 's' : '') + '. The winners are picked; change any you disagree with.', 'ok', 7000); render() }, function (e) { toast(e.message + ' (' + n + ' judged before this)', 'bad', 8000); render() });
  }
  function sonnetCritic(job) {
    var extra = job.kind === 'plan' ? '\n\nPLAN A:\n```json\n' + JSON.stringify(job.A.plan, null, 1) + '\n```\n\nPLAN B:\n```json\n' + JSON.stringify(job.B.plan, null, 1) + '\n```' : '\n\nThe attached picture shows both versions.';
    var go2 = job.kind === 'plan' || SHEETS[skey(job)] ? Promise.resolve() : makeSheet(job);
    go2.then(function () { copyText(J.criticAsk(P, job, job._facts || '') + extra, job.kind === 'plan' ? 'The critic prompt is copied' : 'The critic prompt is copied. Also attach the comparison picture') });
  }
  function pasteCritic(job) {
    var ta = h('textarea', { class: 'area', style: { minHeight: '160px' }, placeholder: 'Paste the critic answer here.' });
    modal({ title: 'Paste the critic answer · ' + job.title, body: ta, actions: [{ label: 'Save verdict', primary: true, do: function () { var v = J.parseCritic(ta.value); if (!v) { ta.classList.add('field-bad'); toast('No winner (A or B) was found in that answer.', 'warn'); return false } v.by = 'Sonnet'; job.critic = v; if (!job.pick) usePick(job, v.winner, true); save(true).then(render); toast('Sonnet picked ' + v.winner + '.', 'ok') } }] });
  }
  function usePick(job, v, quiet) {
    if (!job[v] || job[v].error) return;
    var single = J.mode(P) === 'single'; S.snapshot(P, 'Before ' + (single ? 'using the reply' : 'picking ' + v) + ' for ' + J.label(P, job));
    job.pick = v;
    if (job.kind === 'plan') { P.plan = job[v].plan; rebuildJobs() }
    save(true).then(function () { if (!quiet) { toast((single ? 'Now using the reply for ' : 'Now using version ' + v + ' for ') + J.label(P, job) + '.', 'ok'); render() } });
  }

  /* ================= stage 5: sound ================= */
  var SFXFILES = null;
  function soundBlobs(p0) {
    var P = p0 && p0.id ? p0 : asP.P(), Sx = SD.cfg(P), keys = Sx.cues.map(function (c) { return c.id });
    return Promise.all([S.getBlob(P.id + ':audio'), Sx.music ? S.getBlob(P.id + ':music') : null].concat(keys.map(function (k) { return S.getBlob(P.id + ':sfx:' + k) })))
      .then(function (r) { var sfx = {}; keys.forEach(function (k, i) { if (r[2 + i]) sfx[k] = r[2 + i] }); return { narr: r[0], music: r[1], sfx: sfx } });
  }
  function totalDur(p0) { var P = p0 && p0.id ? p0 : asP.P(); return (P.timing && P.timing.duration) || (P.audio && P.audio.duration) || 0 }
  var SPLAY = { on: false, raf: 0 };
  function soundPage() {
    var nt = needTiming(); if (nt) return h('div', { class: 'page' }, pageHead(5, 'Sound', 'Music and sound effects.'), nt);
    var tw = twinOf(P), twHas = tw && tw.timing && tw.sound && ((tw.sound.cues || []).length || tw.sound.music || (tw.sound.design && (tw.sound.design.moments || []).length));
    var mine = P.sound && ((P.sound.cues || []).some(function (c) { return !/^app-/.test(c.dmom || '') }) || P.sound.music || (P.sound.design && (P.sound.design.moments || []).some(function (m) { return m.by !== 'app' })));
    var lk = linkOf(); if (lk === 'both' && P.format === 'short') { if (LIBLIST !== null) setTimeout(function () { bringSounds().then(foleySync) }, 40) } else if (twHas && !mine && !P.soundTwinAsked) { P.soundTwinAsked = true; twinSounds(tw, true) } else setTimeout(foleySync, 60);
    var Sx = SD.cfg(P);
    var pg = h('div', { class: 'page fit sndpage' }, pageHead(5, 'Sound', lk ? soundSay(lk) : twHas && Sx.twinFrom ? plural(Sx.twinFrom.kept, 'sound') + ' came from ' + tw.name + (Sx.twinFrom.dropped ? ', ' + Sx.twinFrom.dropped + ' left out (not said here)' : '') + '.' : 'Sound effects and music. Optional.', twHas && lk !== 'both' ? h('button', { class: 'btn', title: Sx.twinFrom ? 'Copied from ' + tw.name + '. Copy the music and sounds again (yours are kept in History)' : 'Copy the music and sounds of ' + tw.name + ', moved onto this version\u2019s words', onclick: function () { twinSounds(tw, false) } }, icon('copy'), Sx.twinFrom ? 'Copy again' : 'Use the ' + tw.format + ' version\u2019s sounds') : null, videoBtn()), videoLine(), pairStrip(soundLink(lk)));
    var mfile = h('input', { type: 'file', accept: 'audio/*', class: 'hidden-file' });
    mfile.addEventListener('change', function () { var f = mfile.files[0]; if (!f) return; S.putBlob(P.id + ':music', f).then(function () { SD.forget(P.id + ':music'); Sx.music = { name: f.name, size: f.size }; save(true).then(render); toast('Music added: ' + f.name + '.', 'ok') }) });
    function slider(label, key, min, max, step, fmt) {
      var val = h('span', { class: 'mono', style: { minWidth: '64px', textAlign: 'right' } }, fmt(Sx[key])), inp = h('input', { type: 'range', class: 'range', min: min, max: max, step: step, value: Sx[key] });
      inp.addEventListener('input', function () { Sx[key] = +inp.value; val.textContent = fmt(Sx[key]); save(); liveRestart() });
      return h('div', { class: 'row', style: { gap: '12px', marginTop: '10px', flexWrap: 'nowrap' } }, h('span', { style: { width: '150px', flex: 'none', fontSize: '12.5px' } }, label), inp, val);
    }
    var music = h('div', { class: 'card' }, h('h2', null, 'Background music'), h('p', { class: 'sub' }, 'Your own music file. It fades in, drops under every piece of speech and fades out at the end.'),
      h('div', { class: 'fieldgroup' },
        h('div', { class: 'drop', onclick: function () { mfile.click() } }, h('div', { class: 'ico' }, icon('music')), h('div', null, h('div', { class: 'big' }, Sx.music ? Sx.music.name : 'Add a music file'), h('div', { class: 'muted', style: { fontSize: '12px' } }, Sx.music ? 'Click to replace it' : 'MP3, WAV or M4A')), mfile),
        Sx.music ? h('div', { class: 'row', style: { marginTop: '8px' } }, h('button', { class: 'btn small danger', onclick: function () { SD.stopOne(); Sx.music = null; save(true).then(render); toast('Music removed.', 'info') } }, icon('trash'), 'Remove music')) : null),
      Sx.music ? songStart(Sx) : null,
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Levels'),
        slider('Music volume', 'musicVol', 0, 1, .01, function (v) { return Math.round(v * 100) + '%' }),
        slider('Drop while speaking', 'duckDb', -30, 0, 1, function (v) { return v + ' dB' }),
        slider('Drop speed', 'attack', .03, .6, .01, function (v) { return v.toFixed(2) + ' s' }),
        slider('Come back speed', 'release', .1, 4, .05, function (v) { return v.toFixed(2) + ' s' }),
        slider('Stay down in pauses', 'hold', 0, 4, .1, function (v) { return v < .05 ? 'off' : 'under ' + v.toFixed(1) + ' s' }),
        slider('Fade in', 'fadeIn', 0, 6, .1, function (v) { return v.toFixed(1) + ' s' }),
        slider('Fade out', 'fadeOut', 0, 8, .1, function (v) { return v.toFixed(1) + ' s' }),
        h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '4px' } }, 'The music drops a little before each sentence, stays down through short pauses, and comes back slowly: the listener should hardly notice.'),
        h('span', { class: 'label', style: { marginTop: '14px', display: 'block' } }, 'The song'),
        slider('Even out the song', 'level', 0, 1, .05, function (v) { return v < .03 ? 'off' : Math.round(v * 100) + '%' }),
        h('div', { class: 'row', style: { gap: '12px', marginTop: '10px', flexWrap: 'nowrap' } }, h('span', { style: { width: '150px', flex: 'none', fontSize: '12.5px' } }, 'Clean the song'),
          seg([{ id: 'on', label: 'Cut rumble and hiss' }, { id: 'off', label: 'Leave as it is' }], Sx.clean !== false ? 'on' : 'off', function (v) { Sx.clean = v === 'on'; save(true).then(render); liveRestart() })),
        h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '6px' } }, 'Even out: loud parts of the song come down and quiet parts come up (gently, up to 9 dB), peaks are caught, and every song starts at the same loudness. The final mix is brought to about -14 LUFS, the loudness YouTube plays at, without clipping.'),
        h('div', { class: 'row', style: { gap: '8px', marginTop: '12px' } },
          h('button', { class: 'btn small', title: 'Use these levels for every new video', onclick: function () { SD.setUserDefaults(Sx); render(); toast('Saved as your defaults: new videos start with these levels.', 'ok') } }, icon('check'), 'Set as my defaults'),
          h('button', { class: 'btn small', disabled: SD.USERDEF ? null : true, title: 'Put your saved levels on this video', onclick: function () { var before = JSON.stringify(Sx); SD.applyUserDefaults(Sx); save(true).then(render); liveRestart(); toast('Your default levels are on this video.', 'ok', 7000, { label: 'Undo', do: function () { Object.assign(Sx, JSON.parse(before)); save(true).then(render); liveRestart() } }) } }, icon('redo'), 'Use my defaults'),
          SD.USERDEF ? h('span', { class: 'muted', style: { fontSize: '11.5px' } }, 'You have saved defaults.') : null)));
    // preview
    var tm = h('span', { class: 'mono' }, fmtT(SPLAY.t || 0) + ' / ' + fmtT(totalDur())), pbtn = h('button', { class: 'btn primary', onclick: function () { if (SPLAY.on) stopMix(); else startMix() } }, icon(SPLAY.on ? 'pause' : 'play'), SPLAY.on ? 'Pause' : 'Play');
    var seek = h('input', { type: 'range', class: 'range', min: 0, max: Math.max(1, totalDur()), step: .1, value: SPLAY.t || 0, 'aria-label': 'Where to play from' });
    seek.addEventListener('input', function () { SPLAY.t = +seek.value; SPLAY.jump = true; tm.textContent = fmtT(SPLAY.t) + ' / ' + fmtT(totalDur()); if (SPLAY.on) liveRestart() });
    function setBtn(on, busy) { pbtn.innerHTML = ''; pbtn.disabled = !!busy; pbtn.appendChild(icon(busy ? 'spark' : on ? 'pause' : 'play')); pbtn.appendChild(document.createTextNode(busy ? 'Loading' : on ? 'Pause' : 'Play')) }
    function startMix() {
      stopAudio(); SUI().stop(); setBtn(false, true);
      soundBlobs().then(function (b) { if (!b.narr && Lx.voice) throw new Error('The narration file is missing. Add it again in stage 2'); if (!Lx.voice && !Lx.music && !Lx.sfx) throw new Error('Voice, Music and Effects are all off. Turn at least one on'); return SD.play(P, SPLAY.t || 0, totalDur(), b, Lx) })
        .then(function () { SPLAY.on = true; setBtn(true); loop() })
        .catch(function (e) { SPLAY.on = false; setBtn(false); toast('The mix could not play: ' + (e && e.message ? e.message : 'a sound file could not be read') + '.', 'bad', 9000) });
    }
    function stopMix() { SPLAY.t = SD.now() || SPLAY.t || 0; SD.stop(); SPLAY.on = false; cancelAnimationFrame(SPLAY.raf); setBtn(false) }
    function loop() { var t = SD.now(); if (t != null) { tm.textContent = fmtT(t) + ' / ' + fmtT(totalDur()); seek.value = t; if (t >= totalDur()) { stopMix(); SPLAY.t = 0; seek.value = 0; return } } if (tm.isConnected) SPLAY.raf = requestAnimationFrame(loop); else { SD.stop(); SPLAY.on = false } }
    SPLAY.restart = function () { if (!SPLAY.on) return; if (!SPLAY.jump) SPLAY.t = SD.now() || SPLAY.t; SPLAY.jump = false; SD.stop(); cancelAnimationFrame(SPLAY.raf); soundBlobs().then(function (b) { return SD.play(P, SPLAY.t, totalDur(), b, Lx) }).then(loop).catch(function () {}) };
    var Lx = Sx.listen || (Sx.listen = { voice: true, music: true, sfx: true });
    function layer(id, label) { var b = h('button', { class: 'chip toggle' + (Lx[id] ? ' on' : ''), 'aria-pressed': String(!!Lx[id]), onclick: function () { Lx[id] = !Lx[id]; b.classList.toggle('on', Lx[id]); b.setAttribute('aria-pressed', String(Lx[id])); save(); if (SPLAY.on) liveRestart() } }, h('span', { class: 'tick' }, icon('check')), h('span', null, label)); return b }
    SPLAY.stop = function () { if (SPLAY.on) stopMix() };
    SPLAY.playFrom = function (t) { SPLAY.t = t; seek.value = t; if (SPLAY.on) { SPLAY.jump = true; liveRestart() } else startMix() };
    var player = h('div', { class: 'sndbar', title: 'Hear the voice, the music and the effects together' }, pbtn, h('button', { class: 'btn small', title: 'From the start', 'aria-label': 'From the start', onclick: function () { var was = SPLAY.on; if (was) stopMix(); SPLAY.t = 0; seek.value = 0; tm.textContent = '0:00.0 / ' + fmtT(totalDur()); if (was) startMix() } }, icon('prev')), seek, tm, layer('voice', 'Voice'), layer('music', 'Music'), layer('sfx', 'Effects'));
    if (LIBLIST === null) loadLib().then(function () { if (STAGE === 'sound') render() }).catch(function () { LIBLIST = [] });
    pg.appendChild(h('div', { class: 'toolbar' }, tabs([{ id: 'sfx', label: 'Sound effects', count: String(SUI().count()) }, { id: 'music', label: 'Music', count: Sx.music ? '1' : '0' }, { id: 'lib', label: 'Library', count: LIBLIST ? String(LIBLIST.length) : '…' }], SNDTAB, function (t) { SUI().stop(); SNDTAB = t; render() }), h('div', { class: 'grow' }), player));
    var sfx = SNDTAB === 'sfx', main = sfx ? SUI().card() : SNDTAB === 'lib' ? libraryCard() : music, kk = sfx ? 'sfx' + dcfg(Sx).step : SNDTAB; main.classList.add('fill');
    if (!sfx) { main.classList.add('scrollbox'); main.setAttribute('data-keep', 'snd-' + SNDTAB); main.addEventListener('scroll', function () { SCROLLS['snd-' + SNDTAB] = main.scrollTop }) }
    if (LASTSNDTAB !== kk + P.id) { (sfx ? main.lastChild : main).classList.add('tabpane'); LASTSNDTAB = kk + P.id }
    pg.appendChild(main);
    var nx = sfx ? SUI().next() : {};
    pg.appendChild(nextBar(nx.back || { label: stageNames().t, go: 'pick' }, nx.next || { label: 'Next: Watch & improve', go: 'export' }));
    return pg;
  }
  var SNDTAB = 'sfx', LIVET = 0, LASTSNDTAB = '';
  function liveRestart() { clearTimeout(LIVET); LIVET = setTimeout(function () { if (SPLAY.restart) SPLAY.restart() }, 250) }
  /* the song: where it starts, which part repeats for a long video, and how soft the joins are */
  function songStart(Sx) {
    var cv = h('canvas', { class: 'songwave', width: 800, height: 76, title: 'Click to move the nearest marker' }), info = { dur: 0 }, BUF = null;
    var part = Sx.loopMode === 'part';
    function rng(label, aria) { return h('input', { type: 'range', class: 'range', min: 0, max: 1, step: .1, value: 0, 'aria-label': aria }) }
    var sIn = rng('', 'Start the song at'), aIn = rng('', 'Repeat from'), bIn = rng('', 'Repeat to'), xIn = h('input', { type: 'range', class: 'range', min: .5, max: 10, step: .5, value: Sx.xfade || 4, 'aria-label': 'Soft join length' });
    var sV = h('span', { class: 'mono sv' }), aV = h('span', { class: 'mono sv' }), bV = h('span', { class: 'mono sv' }), xV = h('span', { class: 'mono sv' }), note = h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '8px' } });
    function rr() { return SD.loopRange(Sx, info.dur || 1) }
    function paintVals() { var r = rr(); sV.textContent = fmtT(Sx.musicStart || 0); aV.textContent = fmtT(r.A); bV.textContent = fmtT(r.B); xV.textContent = (+Sx.xfade || 4).toFixed(1) + ' s';
      if (!info.dur) return; var plan = SD.musicSegments(Sx, info.dur, totalDur()), reps = Math.max(0, plan.segs.length - 1);
      note.textContent = 'Song ' + fmtT(info.dur) + ' · video ' + fmtT(totalDur()) + '. ' + (reps ? 'The ' + (part ? 'chosen part (' + fmtT(r.B - r.A) + ')' : 'song') + ' repeats ' + plural(reps, 'time') + ', each join a ' + plan.X.toFixed(1) + ' s soft overlap: no gap, no jump.' : 'The song is long enough: it plays once, no repeat needed.') }
    function draw() {
      var g = cv.getContext('2d'), W = cv.width, H = cv.height; g.clearRect(0, 0, W, H); if (!info.peaks) return;
      var r = rr(), X = function (t) { return t / info.dur * W }, x0 = X(Sx.musicStart || 0);
      if (part) { g.fillStyle = 'rgba(217,180,90,.13)'; g.fillRect(X(r.A), 0, X(r.B) - X(r.A), H) }
      info.peaks.forEach(function (v, i) { var x = i / info.peaks.length * W, t = x / W * info.dur, on = t >= (Sx.musicStart || 0) && (!part || t <= r.B || true), inLoop = part && t >= r.A && t <= r.B, hh = Math.max(1, v * H * .9);
        g.fillStyle = x < x0 && !inLoop ? 'rgba(236,230,216,.2)' : inLoop ? 'rgba(246,222,140,.9)' : on ? 'rgba(236,230,216,.75)' : 'rgba(236,230,216,.2)'; g.fillRect(x, (H - hh) / 2, Math.max(1, W / info.peaks.length - .5), hh) });
      g.fillStyle = '#C8202B'; g.fillRect(x0 - 1, 0, 3, H);
      if (part) { g.fillStyle = '#D9B45A'; [r.A, r.B].forEach(function (t) { g.fillRect(X(t) - 1, 0, 2, H) }); g.font = '600 11px sans-serif'; g.fillText('repeat', X(r.A) + 5, 12) }
    }
    function set(k, t) {
      var D = info.dur || 1;
      if (k === 's') Sx.musicStart = Math.max(0, Math.min(t, D - 1));
      if (k === 'a') { Sx.loopA = Math.max(0, Math.min(t, (Sx.loopB || D) - 4)) }
      if (k === 'b') { Sx.loopB = Math.min(D, Math.max(t, (Sx.loopA || 0) + 4)) }
      sIn.value = Sx.musicStart || 0; if (part) { aIn.value = Sx.loopA; bIn.value = Sx.loopB } paintVals(); draw(); save(); liveRestart();
    }
    sIn.addEventListener('input', function () { set('s', +sIn.value) }); aIn.addEventListener('input', function () { set('a', +aIn.value) }); bIn.addEventListener('input', function () { set('b', +bIn.value) });
    xIn.addEventListener('input', function () { Sx.xfade = +xIn.value; paintVals(); save(); liveRestart() });
    cv.addEventListener('click', function (e) { var r0 = cv.getBoundingClientRect(); if (!info.dur) return; var t = (e.clientX - r0.left) / r0.width * info.dur, r = rr();
      if (!part) return set('s', t); var d = [['s', Math.abs(t - (Sx.musicStart || 0))], ['a', Math.abs(t - r.A)], ['b', Math.abs(t - r.B)]].sort(function (x, y) { return x[1] - y[1] })[0][0]; set(d, t) });
    function hearJoin() { if (!BUF) return; SD.stopOne(); SD.joinPreview(BUF, Sx).then(function (b) { return SD.playOne('join:' + Date.now(), new Blob([FORGE.wav(b)], { type: 'audio/wav' }), Sx.musicVol * 1.6) }).then(function () { toast('Playing the join: 6 s before, the soft overlap, and 6 s after.', 'info') }).catch(function () { toast('The join could not be played.', 'bad') }) }
    function suggest() { if (!BUF) return; var r = SD.suggestLoop(BUF); Sx.loopMode = 'part'; Sx.loopA = r.A; Sx.loopB = r.B; if ((Sx.musicStart || 0) > r.B) Sx.musicStart = 0; save(true).then(render); toast('Suggested: repeat ' + fmtT(r.A) + ' to ' + fmtT(r.B) + ' (a steady part with ends that sound alike). Press Hear the join to check it.', 'ok', 8000) }
    S.getBlob(P.id + ':music').then(function (b) { if (!b) return; return SD.musicBuf(P, b).then(function (buf) { BUF = buf; return SD.musicInfo(P.id + ':music', b) }).then(function (i) {
      info = i; [sIn, aIn, bIn].forEach(function (x) { x.max = Math.max(1, i.dur) });
      if (part && (Sx.loopA == null || Sx.loopB == null)) { var sg = SD.suggestLoop(BUF); Sx.loopA = sg.A; Sx.loopB = sg.B; save() }
      sIn.value = Sx.musicStart || 0; aIn.value = Sx.loopA || 0; bIn.value = Sx.loopB || i.dur; paintVals(); draw() }) }).catch(function () { note.textContent = 'This music file could not be read. Try an MP3 or WAV.'; note.className = 't-bad' });
    note.textContent = 'Reading the song…';
    function line(label, inp, v) { return h('div', { class: 'row', style: { gap: '12px', marginTop: '8px', flexWrap: 'nowrap' } }, h('span', { style: { width: '110px', flex: 'none', fontSize: '12.5px' } }, label), inp, v) }
    return h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'The song'), cv,
      h('div', { style: { marginTop: '8px' } }, seg([{ id: 'whole', label: 'Repeat the whole song' }, { id: 'part', label: 'Repeat a part I choose' }], part ? 'part' : 'whole', function (v) { Sx.loopMode = v; save(true).then(render); liveRestart() })),
      line('Start at', sIn, sV), part ? line('Repeat from', aIn, aV) : null, part ? line('Repeat to', bIn, bV) : null, line('Soft join', xIn, xV), note,
      h('div', { class: 'row', style: { marginTop: '10px', gap: '8px' } },
        h('button', { class: 'btn small', onclick: function () { (BUF ? Promise.resolve().then(function () { var f0 = Math.floor((Sx.musicStart || 0) * BUF.sampleRate), n = Math.min(BUF.length - f0, Math.floor(12 * BUF.sampleRate)), cut = new AudioBuffer({ length: Math.max(1, n), numberOfChannels: BUF.numberOfChannels, sampleRate: BUF.sampleRate }); for (var ch = 0; ch < BUF.numberOfChannels; ch++) cut.copyToChannel(BUF.getChannelData(ch).subarray(f0, f0 + n), ch); return SD.playOne('mstart:' + Date.now(), new Blob([FORGE.wav(cut)], { type: 'audio/wav' }), Sx.musicVol * 2) }) : S.getBlob(P.id + ':music').then(function (b) { if (b) return SD.playOne(P.id + ':music', b, Sx.musicVol, Sx.musicStart || 0, 12) })).then(function () { toast('Playing 12 s of the song from ' + fmtT(Sx.musicStart || 0) + '.', 'info') }).catch(function () { toast('The music file could not be played.', 'bad') }) } }, icon('play'), 'Hear the start'),
        h('button', { class: 'btn small', title: 'Hear one repeat: 6 s before the join, the overlap, 6 s after', onclick: hearJoin }, icon('wave'), 'Hear the join'),
        h('button', { class: 'btn small', title: 'Let the app pick a steady part of the song to repeat', onclick: suggest }, icon('spark'), 'Suggest a part'),
        h('button', { class: 'btn small', onclick: function () { SD.stopOne() } }, icon('stop'), 'Stop')));
  }
  /* ================= Sound design by prompt (SFXD, rules: docs/SOUND-GUIDE.md part B) ================= */
  var LIBLIST = null, DSN = { busy: false, msg: '' }, LIBQ = '';
  function loadLib() { return TAKES.load().then(function () { return SFXD.lib.all() }).then(function (l) { LIBLIST = l; return l }) }
  function libGet(id) { return (LIBLIST || []).filter(function (d) { return d.id === id })[0] || (window.FOLEY ? FOLEY.get(id) : null) }
  function dcfg(Sx) { var d = Sx.design || (Sx.design = { moments: [], needs: [], at: 0 }); d.moments = d.moments || []; d.needs = d.needs || []; d.review = d.review || {}; d.count = d.count || 'mid'; return d }
  /* how many designed sounds: Very low (only the main ones, a hard limit) / Low / Mid / High -> the most moments and the smallest gap */
  var DCOUNT = { short: { min: 10, low: 12, mid: 8, high: 5 }, long: { min: 15, low: 30, mid: 18, high: 10 } };
  function dCount(Dz, k) { k = k || Dz.count; var dur = totalDur() || 60, gap = DCOUNT[P.format === 'long' ? 'long' : 'short'][k] || 8; return { key: k, gap: gap, max: Math.max(2, Math.floor(dur / gap)), dur: dur } }
  function thinMoments(all, cnt) { var app = all.filter(function (m) { return m.by === 'app' }), list = all.filter(function (m) { return m.by !== 'app' }); return app.concat(thinPlan(list, cnt)).sort(function (a, b) { return a.time - b.time }) }
  function planned(Dz) { return Dz.moments.filter(function (m) { return m.by !== 'app' }) }
  function thinPlan(list, cnt) {
    if (cnt.key === 'min') { /* the main sounds first, then the strongest; the limit counts for every one of them */
      var few = []; list.slice().sort(function (a, b) { return (b.star ? 1 : 0) - (a.star ? 1 : 0) || (b.volume || .6) - (a.volume || .6) || a.time - b.time }).forEach(function (m) { if (few.length < cnt.max && few.every(function (k) { return Math.abs(k.time - m.time) >= cnt.gap * .5 })) few.push(m) });
      return few.sort(function (a, b) { return a.time - b.time });
    }
    var keep = list.filter(function (m) { return m.tier === 1 }); list.filter(function (m) { return m.tier !== 1 }).sort(function (a, b) { return ((a.tier || 1) - (b.tier || 1)) || ((b.volume || .6) - (a.volume || .6)) }).forEach(function (m) { if (keep.length < cnt.max + list.filter(function (x) { return x.tier === 1 }).length && keep.every(function (k) { return Math.abs(k.time - m.time) >= cnt.gap * .85 })) keep.push(m) }); return keep.sort(function (a, b) { return a.time - b.time }) }
  /* the moments of the tiers that are on (Low = tier 1, Mid = up to 2, High = up to 3) */
  /* the moments that play: the kinds of the chosen amount, and not more than fit. The whole plan is kept, so the amount can change at any time */
  function active(k) { var Dz = dcfg(SD.cfg(P)); return thinMoments(Dz.moments.filter(function (m) { return tierOn(Dz, m, k) }), dCount(Dz, k)) }
  /* a sound that has no design yet still has a name, a kind and words: enough for recordings and AI */
  function designOf(id) {
    id = String(id || 'sound'); var d = libGet(id); if (d) return d; var Dz = dcfg(SD.cfg(P)), n = Dz.needs.filter(function (x) { return x.id === id })[0] || {}, ms = Dz.moments.filter(function (m) { return m.design === id }), said = String(n.object || '').split(/[,;(.]/)[0].trim(), nm = said.length > 2 && said.length < 46 ? said : id.replace(/^scene-/, '').replace(/-/g, ' ').trim() || 'sound';
    return { id: id, ver: 'p', stub: true, name: nm.charAt(0).toUpperCase() + nm.slice(1), words: n.search || nm, find: n.search || nm.split(' ').slice(0, 3).join(' '), sounds_like: n.like || [n.object, n.needs].filter(Boolean).join('. ') || nm, behaviour: '', type: ms.some(function (m) { return m.end != null }) ? 'loop' : 'oneshot', length: 1.5, size_m: 2, layers: [] };
  }
  TAKES.hasCode = function (id) { return !!libGet(id) };
  function tierOn(Dz, m, k) { return (m.tier || 1) <= (SD.TIERMAX[k || Dz.count] || 2) }
  function rv(Dz, id) { return Dz.review[id] || (Dz.review[id] = { state: 'new', asks: [], more: 0, note: '' }) }
  /* how hard a sound is to design: machines, creatures, crowds and big events take a whole prompt's attention; drips, clicks and rustles are quick */
  var D_HARD = /engine|motor|helicopter|plane|jet|car\b|truck|train|ship|boat|machine|roar|growl|snarl|creature|beast|lion|tiger|dragon|horse|crowd|battle|army|explosion|blast|thunder|storm|earthquake|avalanche|waterfall|furnace|collapse|siren/i;
  var D_MID = /wind|rain|fire|flame|crackl|river|stream|sea|wave|ocean|ambien|room|hall|bell|gate|door|footstep|march|walk|run|gallop|whip|flog|cart|wheel|chain|rope|bird|insect|crickets|sparrow/i;
  function needWeight(n) { var t = n.id + ' ' + (n.object || '') + ' ' + (n.needs || ''); return D_HARD.test(t) ? 3 : D_MID.test(t) ? 2 : 1 }
  /* prompts by weight: up to 6 points each (6 quick sounds, 3 medium, or 2 hard ones) */
  function needGroups(Dz) {
    var g = [], cur = null, w = 0, tierOf = {};
    active().forEach(function (m) { var t = m.tier || 1; if (!tierOf[m.design] || t < tierOf[m.design]) tierOf[m.design] = t });
    var needs = Dz.needs.filter(function (n) { return tierOf[n.id] }).sort(function (a, b) { return tierOf[a.id] - tierOf[b.id] });
    var lastT = 0;
    needs.forEach(function (n) { if (tierOf[n.id] !== lastT) { cur = null; lastT = tierOf[n.id] } n.tier = tierOf[n.id]; var k = needWeight(n); if (!cur || w + k > 6 || cur.length >= 6) { cur = []; w = 0; g.push(cur) } cur.push(n); w += k });
    return g.map(function (needs, i) { return { tag: 'D' + String(i + 1).padStart(2, '0'), needs: needs, tier: needs[0].tier || 1, key: needs.map(function (n) { return n.id }).join('|') } });
  }
  function dPrompt(g) { return SFXD.designPrompt(P, g.needs, g.tag, { made: (LIBLIST || []).filter(function (d) { return !g.needs.some(function (n) { return n.id === d.id }) }).slice(0, 20).map(function (d) { return d.id + ' (' + (d.layers || []).map(function (l) { return (l.source && l.source.type) || l.type || '?' }).join('+') + ')' }) }) }
  function momentKey(d, m, c) { return 'design:' + d.id + ':' + (d.ver || 1) + ':' + SFXD.hash(JSON.stringify([m.path, m.space, m.time, m.end, c.seed || 1].concat(m.by === 'app' ? [m.hits, m.pitch, m.drive, m.roll] : []).concat(TAKES.sig(dcfg(SD.cfg(P)), d.id, m.key) || []).concat(c.nth ? ['n' + c.nth] : []))).toString(36) }
  function pathText(m) { if (!m.path || !m.path.length) return 'default distance'; var a = m.path[0], b = m.path[m.path.length - 1]; return Math.round(a[1]) === Math.round(b[1]) ? Math.round(a[1]) + ' m' : Math.round(a[1]) + ' m to ' + Math.round(b[1]) + ' m' }
  function renderMoment(c, d, m) {
    var pick = TAKES.choice(dcfg(SD.cfg(P)), d.id, m.key), lost = '';
    return TAKES.banks(d.id, pick).catch(function (e) { lost = (e && e.message || 'A version could not be read.') + (libGet(d.id) ? ' Code is used for now.' : ''); if (!libGet(d.id)) throw new Error(lost); return null }).then(function (bank) { return SFXD.render(d, m, { seed: (c.seed || 1) + (c.nth || 0) * 13, bank: bank }) }).then(function (buf) {
      var taken = pick.a !== 'code' || pick.b, chk = SFXD.check(buf, d, m, taken);
      return S.putBlob(P.id + ':sfx:' + c.id, FORGE.wav(buf)).then(function () {
        c.t = Math.max(0, Math.min(totalDur(), m.time + SFXD.arrival(d, m))); c.label = m.label; c.query = d.id;
        c.pickName = d.name + ((c.seed || 1) > 1 ? ' (variation ' + c.seed + ')' : ''); c.pickFrom = 'design'; c.pickKey = momentKey(d, m, c); c.design = { id: d.id, ver: d.ver || 1 }; c.credit = [pick.a, pick.b].map(function (w) { return w && w !== 'code' ? TAKES.files(d.id, w).map(function (f) { return f.credit }).filter(Boolean).join('; ') : '' }).filter(Boolean).join('; '); c.err = null;
        c.warn = lost ? lost : chk.pass ? null : 'Check: ' + chk.lines.filter(function (l) { return !l.ok }).map(function (l) { return l.label + ' (' + l.val + ')' }).join('; ');
        return true;
      });
    }).catch(function (e) { c.err = 'Could not build this sound: ' + (e && e.message || 'unknown problem'); return false });
  }
  /* put every planned moment whose design is in the library on the timeline (only what changed is built again) */
  /* 2-for-1: bring the other version's music, effects, designs and settings here, moved onto this version's words */
  /* ---------- the same sounds in both videos: planned and made once, in the long. The short brings over what fits its words.
     What was changed in the short stays: only what the short left as it was follows the long ---------- */
  var SHARE_NOT = { cues: 1, design: 1, listen: 1, twinFrom: 1 }, DES_NOT = { step: 1, makeTab: 1, copied: 1, planCopied: 1, realCopied: 1, picked: 1, leveled: 1, foley: 1, at: 1, realAt: 1, moments: 1 };
  function eq(a, b) { return JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b) }
  function plain(x) { return !!x && typeof x === 'object' && !Array.isArray(x) }
  function merge3(base, mine, theirs) {
    if (eq(mine, base)) return theirs; if (eq(theirs, base)) return mine; if (!plain(mine) || !plain(theirs)) return mine; var o = {}, b = plain(base) ? base : {};
    Object.keys(Object.assign({}, mine, theirs)).forEach(function (k) { var v = merge3(b[k], mine[k], theirs[k]); if (v !== undefined) o[k] = v }); return o;
  }
  function planOf(p) { return p && p.sound && (p.sound.music || (p.sound.cues || []).some(function (c) { return c.from !== 'design' }) || (p.sound.design && (p.sound.design.moments || []).some(function (m) { return m.by !== 'app' }))) }
  /* both = the short follows the long; own = each on its own. A short that already had its own sounds is never changed by itself */
  function linkOf() { var V = both(true); if (V.length < 2) return null; var s = V[1]; return s.soundLink || (planOf(s) && !s.soundSync ? 'own' : 'both') }
  function pack(x) { /* what is shared, as one flat object with names, so three versions can be compared */
    var o = {}, D = x.design || {}; Object.keys(x).forEach(function (k) { if (!SHARE_NOT[k]) o[k] = x[k] }); o.d = {}; Object.keys(D).forEach(function (k) { if (!DES_NOT[k]) o.d[k] = D[k] });
    o.m = {}; (D.moments || []).forEach(function (m) { if (m.by !== 'app') o.m[m.key] = m }); o.old = {}; o.cue = {}; (x.cues || []).forEach(function (c) { if (c.from !== 'design') o.old[c.id] = c; else if (o.m[c.dmom]) o.cue[c.dmom] = { vol: c.vol, off: !!c.off, seed: c.seed || 1 } }); return JSON.parse(JSON.stringify(o));
  }
  function srcKey(l, s) { return SFXD.hash(JSON.stringify([pack(l.sound || {}), l.timing.words.length, l.timing.duration, s.timing.words.length, s.timing.duration])).toString(36) }
  function bringSounds() {
    var V = both(true); if (V.length < 2 || P !== V[1] || linkOf() !== 'both' || DSN.busy || !planOf(V[0])) return Promise.resolve(0);
    var l = V[0], pid = P.id, key = srcKey(l, P); if (P.soundSync && P.soundSync.key === key) return Promise.resolve(0);
    var r = SD.mapTwin(l, P), Sx = SD.cfg(P), Dz = dcfg(Sx), theirs = pack(r.sound), mine = pack(Sx), base = P.soundSync ? P.soundSync.base : mine, first = !P.soundSync, now, blobs = [];
    /* the long's own settings of each placed sound */
    (l.sound.cues || []).forEach(function (c) { if (c.from === 'design' && theirs.m[c.dmom]) theirs.cue[c.dmom] = { vol: c.vol, off: !!c.off, seed: c.seed || 1 } });
    now = merge3(base, mine, theirs); if (!planOf(P) && first) now = theirs;
    if (now.music && !eq(now.music, mine.music) && eq(now.music, theirs.music)) blobs.push(':music'); Object.keys(now.old).forEach(function (id) { if (!mine.old[id]) blobs.push(':sfx:' + id) });
    return Promise.all(blobs.map(function (k) { return S.getBlob(l.id + k).then(function (b) { if (b) SD.forget(pid + k); return b ? S.putBlob(pid + k, b) : null }) })).then(function () {
      if (!P || P.id !== pid) return 0;
      Object.keys(now).forEach(function (k) { if (['d', 'm', 'old', 'cue'].indexOf(k) < 0) Sx[k] = now[k] }); Object.keys(now.d).forEach(function (k) { Dz[k] = now.d[k] });
      Dz.moments = Dz.moments.filter(function (m) { return m.by === 'app' }).concat(Object.keys(now.m).map(function (k) { return now.m[k] })).sort(function (a, b) { return a.time - b.time }); Dz.at = Dz.at || Date.now();
      Sx.cues = Sx.cues.filter(function (c) { return c.from === 'design' && (/^app-/.test(c.dmom || '') || now.m[c.dmom]) }).concat(Object.keys(now.old).map(function (k) { return now.old[k] }));
      Object.keys(now.m).forEach(function (k) { var w = now.cue[k], c = Sx.cues.filter(function (x) { return x.dmom === k })[0]; if (!w) return; if (!c) { c = { id: newCueId(), t: now.m[k].time, label: now.m[k].label, query: now.m[k].design, from: 'design', dmom: k }; Sx.cues.push(c) } if (w.vol != null) c.vol = w.vol; c.off = !!w.off; c.seed = w.seed || 1 });
      P.soundSync = { key: key, base: theirs, at: Date.now(), kept: Object.keys(theirs.m).length + Object.keys(theirs.old).length, left: r.dropped.length }; Sx.twinFrom = { id: l.id, name: l.name, at: Date.now(), kept: r.kept, dropped: r.dropped.length };
      return placeDesigns(false, true).then(function () { return save(true) }).then(function () { if (P && P.id === pid && LATE[STAGE]) render(); return 1 });
    }).catch(function (e) { toast('The sounds of the long video could not be brought over: ' + (e && e.message || e), 'bad', 9000); return 0 });
  }
  function soundSay(lk) {
    var V = both(true), l = V[0], s = V[1], onShort = P === s; if (lk !== 'both') return 'Music and sound effects. Each video has its own.';
    if (!planOf(l)) return onShort ? 'Plan and make the sounds once, in the long video.' : 'Plan and make the sounds here once. The short gets them too.'; if (onShort) return 'These come from the long. What you change here stays only in the short.';
    var ms = ((l.sound.design && l.sound.design.moments) || []).filter(function (m) { return m.by !== 'app' }), fit = ms.filter(function (m) { return SD.twinTime(l.timing.words, s.timing.words, m.time, m.what || m.name || m.key) != null }).length;
    return ms.length ? 'Made once for both: ' + fit + ' of ' + plural(ms.length, 'moment') + ' also happen in the short.' : 'Made once for both: the short gets the same music and sounds.';
  }
  function soundLink(lk) {
    var V = both(true); if (V.length < 2) return null; var l = V[0], s = V[1], btn = null;
    if (lk === 'both' && P === s && !planOf(l)) btn = h('button', { class: 'btn small primary', onclick: function () { go(l.id + '/sound') } }, 'Open the long');
    return [h('div', { class: 'ps-seg' }, seg([{ id: 'both', label: 'Same sounds in both' }, { id: 'own', label: 'Each its own' }], lk, function (v) { if (v === lk) return; setLink(v) })), btn];
    function setLink(v) {
      var was = JSON.stringify([s.soundLink || null, s.sound || null, s.soundSync || null]), run = function () {
        s.soundLink = v; if (v === 'both' && planOf(l)) { s.soundSync = null; if (s.sound) { s.sound.music = null; s.sound.cues = (s.sound.cues || []).filter(function (c) { return /^app-/.test(c.dmom || '') }); if (s.sound.design) s.sound.design.moments = (s.sound.design.moments || []).filter(function (m) { return m.by === 'app' }) } }
        return S.put(s).then(function () { render(); toast(v === 'both' ? 'The short now uses the sounds of the long video.' : 'Each video now has its own sounds. Nothing was removed.', 'ok', 9000, { label: 'Undo', do: function () { var o = JSON.parse(was); s.soundLink = o[0] || undefined; if (o[1]) s.sound = o[1]; s.soundSync = o[2]; S.put(s).then(render) } }) }) };
      if (v !== 'both' || !planOf(s) || !planOf(l)) return run();
      modal({ title: 'Use the long video\u2019s sounds in the short?', body: h('p', { class: 'muted', style: { fontSize: '13px' } }, 'The short has its own ' + plural(playing(s), 'sound') + ' now. They are put away in Earlier versions, and Undo brings them back.'), actions: [{ label: 'Keep its own', do: function () { } }, { label: 'Use the long\u2019s', primary: true, do: function () { S.snapshot(s, 'Before the sounds of the long video').catch(function () { }).then(run) } }] });
    }
  }
  function twinSounds(tw, auto) {
    var r = SD.mapTwin(tw, P), pid = P.id, before = P.sound ? JSON.parse(JSON.stringify(P.sound)) : null;
    if (P.sound && ((P.sound.cues || []).length || P.sound.music)) S.snapshot(P, 'Before copying sounds from ' + tw.name);
    var keys = r.blobs.map(function (id) { return ':sfx:' + id }).concat(r.sound.music ? [':music'] : []);
    return Promise.all(keys.map(function (k) { return S.getBlob(tw.id + k).then(function (b) { return b ? S.putBlob(pid + k, b) : null }) })).then(function () {
      if (!P || P.id !== pid) return;
      keys.forEach(function (k) { SD.forget(pid + k) }); P.sound = r.sound; SD.cfg(P);
      return save(true).then(function () { render();
        toast((auto ? '2-for-1: ' : '') + 'Copied ' + plural(r.kept, 'sound') + ' and the music from "' + tw.name + '", moved onto this version\u2019s words.' + (r.dropped.length ? ' ' + r.dropped.length + ' left out: their words are not in this version.' : ''), 'ok', 9000, before || auto ? { label: 'Undo', do: function () { P.sound = before; save(true).then(render) } } : null) });
    }).catch(function () { toast('Could not copy the sounds from "' + tw.name + '". Try Copy again.', 'bad') });
  }
  function placeDesigns(force, quiet) {
    if (!P) return Promise.resolve(0); if (DSN.busy) return Promise.resolve(DSN.p).then(function () { return placeDesigns(force, quiet) });
    var pid = P.id;
    return loadLib().then(function () {
      if (!P || P.id !== pid) return 0;
      var Sx = SD.cfg(P), Dz = dcfg(Sx), keys = {}, todo = [];
      Dz.moments.forEach(function (m) { keys[m.key] = m }); var act = {}, nth = {}; active().forEach(function (m) { act[m.key] = 1 });
      Sx.cues = Sx.cues.filter(function (c) { return c.from !== 'design' || (keys[c.dmom] && (c.pickName || TAKES.ways(keys[c.dmom].design).length)) });      // a sound that is in the video stays, even when its design was deleted
      Dz.moments.slice().sort(function (a, b) { return a.time - b.time }).forEach(function (m) {
        if (!TAKES.ways(m.design).length) { Sx.cues.forEach(function (c) { if (c.dmom === m.key) c.skip = !act[m.key] }); return } var d = designOf(m.design), n = m.by === 'app' ? 0 : nth[m.design] = nth[m.design] == null ? 0 : nth[m.design] + 1;
        var c = Sx.cues.filter(function (x) { return x.dmom === m.key })[0];
        if (!c) { c = { id: newCueId(), t: m.time, label: m.label, query: m.design, vol: m.volume, from: 'design', dmom: m.key, seed: 1 }; Sx.cues.push(c) }
        c.tier = m.tier || 1; c.nth = n; c.trim = m.trim || 0; c.skip = !act[m.key]; c.label = m.label; if (c.skip) return;
        if (force || c.pickKey !== momentKey(d, m, c) || c.err) todo.push([c, d, m]);
      });
      if (!todo.length) return save(true).then(function () { render(); return 0 });
      DSN.busy = true; DSN.msg = 'Placing the sounds: 0 of ' + todo.length; if (!quiet || todo.length > 4) render();
      var i = 0, bad = 0;
      return DSN.p = todo.reduce(function (pr, x) { return pr.then(function () { return renderMoment(x[0], x[1], x[2]).then(function (ok) { i++; if (!ok) bad++; DSN.msg = 'Placing the sounds: ' + i + ' of ' + todo.length; var el = document.querySelector('.dz-busy'); if (el) el.textContent = DSN.msg }) }) }, Promise.resolve())
        .then(function () { DSN.busy = false; return save(true) })
        .then(function () { if (!quiet || bad) render(); if (!quiet || bad) toast(bad ? 'Built ' + (todo.length - bad) + ' of ' + todo.length + ' sounds. ' + plural(bad, 'moment') + ' could not be built: ' + ((Sx.cues.filter(function (c) { return c.err })[0] || {}).err || '') : 'Built ' + plural(todo.length, 'sound') + ' and placed them on the timeline.', bad ? 'warn' : 'ok', 7000); if (SPLAY.on) liveRestart(); return todo.length });
    }).catch(function (e) { DSN.busy = false; render(); toast('The sounds could not be built: ' + (e && e.message || 'unknown problem') + '.', 'bad', 9000); return 0 });
  }
  function copyPlanPrompt(out) {
    var go = function (M) { return SFXD.planPrompt(P, { film: SD.filmNote(P), plan: GK.plan(P), built: (M && M.info && M.info.built) || [], code: J.blocks(P).parts, lib: LIBLIST || [], count: dCount(dcfg(SD.cfg(P))), hints: SD.hints(P).slice(0, 40).map(function (x) { return x.word + ' at ' + x.t.toFixed(1) + ' s' }) }) };
    if (MASTER.info) return out(go(MASTER));
    toast('Reading the built scenes…', 'info', 2500); master().then(function (M) { return out(go(M)) }, function () { return out(go(null)) });
  }
  function applyPlan(res) {
    var Sx = SD.cfg(P), Dz = dcfg(Sx);
    return S.snapshot(P, 'Before a new sound plan').catch(function () { }).then(function () {
      var needs = res.needs.slice(), have = {}; needs.forEach(function (n) { have[n.id] = 1 });
      res.moments.forEach(function (m) { if (!have[m.design] && !libGet(m.design)) { have[m.design] = 1; needs.push({ id: m.design, object: m.object || m.label, needs: m.label }) } }); SNDTAB = 'sfx';
      Dz.moments = Dz.moments.filter(function (m) { return m.by === 'app' }).concat(res.moments); Dz.needs = needs; Dz.at = Date.now();
      toast('The plan is in: ' + plural(res.moments.length, 'moment') + '.' + (res.dropped ? ' ' + res.dropped + ' without a time were left out.' : ''), 'ok', 7000);
      return placeDesigns(false, true).then(function () { render() });
    });
  }
  function applyDesigns(results, forceId) {
    var good = results.filter(function (r) { return r.ok }), badR = results.filter(function (r) { return !r.ok });
    return good.reduce(function (pr, r) { if (forceId) r.design.id = forceId; return pr.then(function () { return SFXD.lib.put(r.design, forceId ? 'Changed with Sonnet' : 'From a design reply') }) }, Promise.resolve()).then(loadLib).then(function () {
      var Dz = dcfg(SD.cfg(P));
      good.forEach(function (r) { var id = r.design.id; if (Dz.review[id]) Dz.review[id] = { state: 'new', asks: [], more: 0, note: '', improved: Dz.review[id].state === 'fix' ? Date.now() : Dz.review[id].improved } });
      spreadVariations(Dz);
      var warns = []; results.forEach(function (r) { r.problems.forEach(function (p) { warns.push((r.ok ? '' : 'NOT ADDED · ') + r.design.name + ': ' + p.text) }) });
      if (warns.length) modal({ title: 'Sound designs: ' + good.length + ' added' + (badR.length ? ', ' + badR.length + ' not added' : ''), body: h('div', { class: 'dz-warns scroller' }, warns.map(function (w) { return h('div', { class: /NOT ADDED/.test(w) ? 't-bad' : 't-warn' }, w) })), actions: [] });
      else toast(plural(good.length, 'sound design') + ' made.', 'ok');
      return placeDesigns(false, true).then(function () { render() });
    });
  }
  /* "base", "base-v2", "base-v3" in the library: the moments of that sound take turns, so no two in a row sound the same */
  function spreadVariations(Dz) {
    var bases = {};
    Dz.moments.forEach(function (m) { var b = m.design.replace(/-v\d+$/, ''); (bases[b] = bases[b] || []).push(m) });
    Object.keys(bases).forEach(function (b) {
      var vars = [b].concat((LIBLIST || []).map(function (d) { return d.id }).filter(function (id) { return id.indexOf(b + '-v') === 0 && /^\d+$/.test(id.slice(b.length + 2)) }).sort());
      if (vars.length < 2 || !libGet(b)) return;
      bases[b].sort(function (x, y) { return x.time - y.time }).forEach(function (m, i) { m.design = vars[i % vars.length] });
    });
  }
  /* ---------- Living Ink: the film knows when every foot lands, a door swings, a chair slides. These sounds are made and placed without any prompt ---------- */
  var FOLEYJOB = null;
  function foleyGone(c) { var Dz = dcfg(SD.cfg(P)); if (!c.dmom || !/^app-/.test(c.dmom)) return; Dz.foley = Dz.foley || { on: true }; (Dz.foley.gone = Dz.foley.gone || {})[c.dmom] = 1; Dz.moments = Dz.moments.filter(function (m) { return m.key !== c.dmom }) }
  function foleySync(force) {
    force = force === true; if (!P || !inkOn() || !window.FOLEY || !window.INK.ready(P) || FOLEYJOB || DSN.busy || VJOB) return;
    var Dz = dcfg(SD.cfg(P)), pr = P, pid = P.id, f = Dz.foley = Dz.foley || { on: true }, key = window.INK.soundKey(P);
    if (f.on === false) return; if (!force && f.key === key && window.INK.heard(P)) return; if (!force && f.err && f.key === key) return;
    FOLEYJOB = { pid: pid };
    return window.INK.sounds(pr).then(function (v) {
      FOLEYJOB = null; if (!P || P.id !== pid) return; Dz = dcfg(SD.cfg(P)); f = Dz.foley = Dz.foley || { on: true }; if (force) f.gone = {};
      var n = {}; v.events.forEach(function (e) { n[e.kind] = (n[e.kind] || 0) + 1 }); var same = f.key === key && !force; f.key = key; f.n = n; delete f.err;
      if (same) { render(); return }
      Dz.moments = Dz.moments.filter(function (m) { return m.by !== 'app' }).concat(FOLEY.merge(Dz.moments, FOLEY.moments(v.events, window.INK.shoes(pr)), f.gone)).sort(function (a, b) { return a.time - b.time });
      return placeDesigns();
    }).catch(function (e) { FOLEYJOB = null; if (!P || P.id !== pid) return; f = dcfg(SD.cfg(P)).foley; f.err = String(e && e.message || e); f.key = key; save(true).then(render) });
  }
  /* what is on the feet of each person: the choice is heard in every step */
  function shoeRows(Dz) {
    var v = window.INK.heard(P); if (!v) return null; var who = []; v.events.forEach(function (e) { if (e.kind === 'step' && who.indexOf(e.who) < 0) who.push(e.who) }); if (!who.length) return null; var now = window.INK.shoes(P);
    return h('div', { class: 'shoes' }, who.map(function (w) { return h('div', { class: 'row shoe-row' }, h('b', null, w), h('div', { class: 'dz-chips' }, Object.keys(FOLEY.SHOES).map(function (k) { return h('button', { class: 'chip' + (now[w] === k ? ' on' : ''), 'aria-pressed': String(now[w] === k), onclick: function () { if (now[w] === k || DSN.busy) return; var f = Dz.foley = Dz.foley || { on: true }; (f.shoes = f.shoes || {})[w] = k; f.key = null; foleySync() } }, FOLEY.SHOES[k]) }))) }));
  }
  /* sounds whose checks failed go straight to "to fix" (their check lines go into R01); nothing to fix -> approved when you move on */
  function failingChecks(Sx, Dz, id) {
    var keys = Dz.moments.filter(function (m) { return m.design === id }).map(function (m) { return m.key });
    return Sx.cues.filter(function (c) { return keys.indexOf(c.dmom) >= 0 && (c.err || (c.warn && /^Check/.test(c.warn))) }).map(function (c) { return (c.err || c.warn).replace(/^Check: /, '') });
  }
  /* 3 · listen and approve: each designed sound, its fixes (some act at once, the rest go into one improve prompt) */
  function tweak(d, fn, label) {
    var x = JSON.parse(JSON.stringify(d)); delete x.prev; x.tone = x.tone || { bass_db: 0, clarity: 1, denoise: .6 }; fn(x);
    SFXD.lib.put(x, label + ' (in the app)').then(loadLib).then(function () { return placeDesigns() }).then(function () { toast(d.name + ': ' + label.toLowerCase() + '. Listen again; Undo is there if it was better before.', 'ok', 6000) });
  }
  function copyImprove(Sx, Dz, ids) {
    var items = ids.filter(function (id) { return rv(Dz, id).state === 'fix' }).map(function (id) {
      var r = rv(Dz, id), ms = Dz.moments.filter(function (m) { return m.design === id });
      var checks = Sx.cues.filter(function (c) { return ms.some(function (m) { return m.key === c.dmom }) && c.warn }).map(function (c) { return c.warn.replace(/^Check: /, '') });
      return { design: libGet(id), asks: r.asks, note: r.note, more: r.more, checks: checks.slice(0, 3), uses: ms.map(function (m) { return fmtT(m.time) + ' ' + m.label + ' (' + pathText(m) + ', ' + SFXD.SPACES[m.space].label + ')' }) };
    });
    return SFXD.improvePrompt(items);
  }
  function foleyBox(Dz) {
    var f = Dz.foley || { on: true }, n = f.n || {}, on = f.on !== false, ready = window.INK.ready(P), L = Dz.moments.filter(function (m) { return m.by === 'app' }), placed = L.filter(function (m) { return SD.cfg(P).cues.some(function (c) { return c.dmom === m.key && c.pickName }) }).length;
    var said = [n.step ? plural(n.step, 'step') : '', n.door ? plural(n.door, 'door') : '', n.slide ? plural(n.slide, 'chair slide') : '', n.sit || n.rise ? plural((n.sit || 0) + (n.rise || 0), 'time') + ' sitting down or getting up' : ''].filter(Boolean).join(', ');
    return h('div', { class: 'fieldgroup foley' }, h('div', { class: 'row', style: { gap: '8px' } }, h('span', { class: 'label', style: { margin: 0 } }, 'Sounds of the movement · made by the app'), h('div', { class: 'grow' }),
      seg([{ id: 'on', label: 'On' }, { id: 'off', label: 'Off' }], on ? 'on' : 'off', function (v) { var fo = Dz.foley = Dz.foley || {}; fo.on = v === 'on'; if (!fo.on) { fo.key = null; Dz.moments = Dz.moments.filter(function (m) { return m.by !== 'app' }); placeDesigns() } else save(true).then(function () { render(); foleySync() }) }),
      h('button', { class: 'btn small', disabled: on && ready && !FOLEYJOB ? null : true, title: 'Read the film again. Sounds of the movement you removed come back', onclick: function () { foleySync(true); render() } }, icon('redo'), 'Read again')),
      h('div', { class: f.err ? 't-bad' : FOLEYJOB ? 't-warn' : on && L.length ? 't-ok' : 'muted', style: { fontSize: '12.5px', marginTop: '6px' } },
        !ready ? 'Finish The film form first. Then the app makes the steps, doors and chairs by itself.' : !on ? 'Off. The film has no steps, doors or chairs unless you plan them.' : FOLEYJOB ? 'Reading every movement of the film…' : f.err ? 'The film could not be read: ' + f.err : L.length ? said + '. ' + placed + ' of ' + L.length + ' sounds placed at their exact time.' : f.key ? 'Nobody walks, sits or opens a door in this film.' : 'Not read yet.'), on && ready ? shoeRows(Dz) : null);
  }
  /* effects from before the five steps: they keep playing and can still be changed here */
  function oldCues(L) {
    var Sx = SD.cfg(P); return h('div', { class: 'sx-old' }, h('div', { class: 'row' }, h('span', { class: 'label grow', style: { margin: 0 } }, 'Earlier effects (' + L.length + ')'), h('button', { class: 'btn small', onclick: function () { var was = JSON.stringify(Sx.cues); S.snapshot(P, 'Before: earlier effects removed').catch(function () { }); Sx.cues = Sx.cues.filter(function (c) { return c.from === 'design' }); save(true).then(render); toast('The earlier effects were removed.', 'info', 9000, { label: 'Undo', do: function () { SD.cfg(P).cues = JSON.parse(was); save(true).then(render) } }) } }, icon('trash'), 'Remove them all')), h('div', { class: 'muted sm' }, 'Added before the plan existed. They still play in the video.'),
      L.slice().sort(function (a, b) { return a.t - b.t }).map(function (c) { return h('div', { class: 'sx-item' }, h('div', { class: 'sx-row' }, h('button', { class: 'sx-time mono', title: 'Hear the video from here', onclick: function () { SPLAY.playFrom(Math.max(0, c.t - 2)) } }, fmtT(c.t)), h('div', { class: 'grow sx-nm' }, h('b', null, c.label), h('span', { class: c.err ? 't-bad' : '' }, c.busy ? 'Looking for a sound…' : c.err ? c.err : c.off ? 'Off' : c.pickName || 'No sound yet')),
        h('button', { class: 'btn small', onclick: function () { redoCue(c) } }, c.pickName ? 'Another' : 'Find'), dropOne(c), h('button', { class: 'btn small', onclick: function () { editCue(c) } }, 'Edit'), c.pickName && c.pickFrom !== 'code' ? h('button', { class: 'btn small', onclick: function () { cutModal(c) } }, 'Cut') : null, h('button', { class: 'btn small', onclick: function () { c.off = !c.off; save(true).then(render); liveRestart() } }, c.off ? 'Turn on' : 'Turn off'), h('button', { class: 'btn small', 'aria-label': 'Remove ' + c.label, onclick: function () { var was = JSON.stringify(Sx.cues); Sx.cues = Sx.cues.filter(function (x) { return x !== c }); save(true).then(render); toast('Removed.', 'info', 8000, { label: 'Undo', do: function () { SD.cfg(P).cues = JSON.parse(was); save(true).then(render) } }) } }, icon('trash'))), c.opts && c.opts.length && !c.pickName ? optList(c) : null) }));
  }
  /* the Sound effects page (studio/soundui.js) and what it borrows */
  var SUIO = null;
  function SUI() {
    return SUIO || (SUIO = window.SOUNDUI({ h: h, icon: icon, toast: toast, modal: modal, seg: seg, plural: plural, fmtT: fmtT, copyText: copyText, P: function () { return P }, stage: function () { return STAGE }, save: save, render: render, settings: settings, scrolls: SCROLLS, inkOn: inkOn, dur: totalDur, now: function () { return SD.now() || SPLAY.t || 0 }, dcfg: dcfg, dCount: dCount, active: active, planned: planned, designOf: designOf, libGet: libGet, needGroups: needGroups, dPrompt: dPrompt, applyPlan: applyPlan, applyDesigns: applyDesigns, designModal: designModal, codeLab: codeLab, tweak: tweak, oldCues: oldCues, planPrompt: copyPlanPrompt, loaded: function () { return LIBLIST !== null },
      build: placeDesigns, busy: function () { return DSN.busy ? DSN.msg : '' }, blobs: soundBlobs, live: function () { if (SPLAY.on) liveRestart() }, playFrom: function (t) { SPLAY.playFrom(t) }, stopMix: function () { if (SPLAY.stop) SPLAY.stop() },
      built: function () { return master().then(function (M) { return M.info.built || [] }).catch(function () { return [] }) },
      foleyBox: function (Dz) { return inkOn() ? foleyBox(Dz) : null }, checks: function (id) { var Sx = SD.cfg(P); return failingChecks(Sx, dcfg(Sx), id) }, fixPrompt: function (ids) { var Sx = SD.cfg(P); return copyImprove(Sx, dcfg(Sx), ids) },
      undoDesign: function (id) { SFXD.lib.undo(id).then(loadLib).then(function () { return placeDesigns(false, true) }).then(function () { render(); toast('Back to the version before.', 'info') }) },
      dropMoment: function (m) { if (m.by === 'app') foleyGone({ dmom: m.key }); var Dz = dcfg(SD.cfg(P)); Dz.moments = Dz.moments.filter(function (x) { return x !== m && x.key !== m.key }) },
      trim: function (cs, v) { var Sx = SD.cfg(P), Dz = dcfg(Sx), k = {}, ids = {}; cs.forEach(function (c) { c.trim = v; if (c.dmom) k[c.dmom] = 1; if (c.from === 'design') ids[c.query] = 1 }); Dz.moments.forEach(function (m) { if (k[m.key] || ids[m.design]) m.trim = v }); save(true).then(render); if (SPLAY.on) liveRestart() },
      trimReset: function () { var Sx = SD.cfg(P), Dz = dcfg(Sx), was = JSON.stringify([Dz.moments, Sx.cues, Sx.sfxVol]); Dz.moments.forEach(function (m) { delete m.trim }); Sx.cues.forEach(function (c) { c.trim = 0 }); Sx.sfxVol = .8; save(true).then(render); if (SPLAY.on) liveRestart(); toast('Every effect is back at the normal level.', 'ok', 8000, { label: 'Undo', do: function () { var o = JSON.parse(was), X = SD.cfg(P); dcfg(X).moments = o[0]; X.cues = o[1]; X.sfxVol = o[2]; save(true).then(render) } }) },
      folder: function () { return loadSfxFolder().then(function (f) { if (f) return f; return new Promise(function (ok) { pickSfxFolder(ok) }) }) } }));
  }
  function libraryCard() {
    var lib = LIBLIST || [], Sx = SD.cfg(P), q = h('input', { class: 'input', placeholder: 'Search the library', value: LIBQ, 'aria-label': 'Search the library' });
    var file = h('input', { type: 'file', accept: '.json,application/json', class: 'hidden-file' });
    file.addEventListener('change', function () { var f = file.files[0]; if (!f) return; f.text().then(SFXD.lib.importJson).then(function (n) { return loadLib().then(function () { render(); toast(plural(n, 'design') + ' loaded into the library.', n ? 'ok' : 'info') }) }).catch(function (e) { toast(e.message, 'bad') }) });
    var card = h('div', { class: 'card' }, h('div', { class: 'row' }, h('div', { style: { flex: 1, minWidth: '240px' } }, h('h2', null, 'Sound library'), h('p', { class: 'sub', style: { margin: 0 } }, 'Every sound designed by a chat, kept for all your videos (in this browser and in your backup folder). New plans use them again.')),
      h('button', { class: 'btn', title: 'Hear and shape the sounds inside the app', onclick: function () { codeLab(null) } }, icon('wave'), 'Ready-made sounds'),
      h('button', { class: 'btn', title: 'Save the whole library as one file', disabled: lib.length ? null : true, onclick: function () { SFXD.lib.json().then(function (t) { var a = h('a', { href: URL.createObjectURL(new Blob([t], { type: 'application/json' })), download: 'sound-library.json' }); document.body.appendChild(a); a.click(); a.remove() }) } }, icon('install'), 'Save to a file'),
      h('button', { class: 'btn', title: 'Load a saved library file (newer designs win)', onclick: function () { file.click() } }, icon('folder'), 'Load a file'), file));
    if (!lib.length) { card.appendChild(h('div', { class: 'empty', style: { padding: '18px' } }, 'The library is empty. Sounds land here when you make them with Code, designed by a chat.')); return card }
    var list = h('div', { class: 'plist' });
    function fill() {
      list.replaceChildren();
      var t = LIBQ.toLowerCase(), shown = lib.filter(function (d) { return !t || (d.name + ' ' + d.id + ' ' + d.words).toLowerCase().indexOf(t) >= 0 }).sort(function (a, b) { return (b.updated || 0) - (a.updated || 0) });
      if (!shown.length) list.appendChild(h('div', { class: 'empty', style: { padding: '14px' } }, 'Nothing in the library matches "' + LIBQ + '".'));
      shown.forEach(function (d) {
        var used = (dcfg(Sx).moments || []).filter(function (m) { return m.design === d.id }).length;
        list.appendChild(h('button', { class: 'pitem dz-lib', onclick: function () { designModal(d, null) } },
          h('div', { style: { minWidth: 0 } }, h('div', { class: 'hd' }, h('b', null, d.name), h('span', { class: 'muted mono' }, d.id)),
            h('div', { class: 'txt' }, (d.type === 'loop' ? 'Keeps going' : 'One event, ' + d.length + ' s') + ' · ' + plural(d.layers.length, 'layer') + ' · version ' + (d.ver || 1) + (used ? ' · used ' + used + ' times in this video' : '')))));
      });
    }
    q.addEventListener('input', function () { LIBQ = q.value; fill() });
    card.appendChild(h('div', { class: 'row', style: { margin: '10px 0' } }, q));
    fill(); card.appendChild(list);
    return card;
  }
  /* one design: its words and layers, hear it near, far, coming, passing or going, change it with Sonnet, undo, delete */
  function designModal(d0, m) {
    var d = d0, st = { move: m ? 'this' : (d.type === 'loop' ? 'passes' : 'close'), space: m ? m.space : 'open', mute: [], buf: null, src: null, ctx: null, busy: 0 };
    var wave = h('canvas', { class: 'fl-wave', width: 700, height: 80 }), checks = h('div', { class: 'fl-checks' }), status = h('span', { class: 'muted fl-status' }, '');
    var playBtn = h('button', { class: 'btn primary', onclick: toggle }, icon('play'), 'Play'), left = h('div', { class: 'dz-left scroller' }), right = h('div', { class: 'dz-right' });
    function stopS() { if (st.src) { try { st.src.stop() } catch (e) { } st.src = null } playBtn.replaceChildren(icon('play'), 'Play') }
    function toggle() { if (st.src) { stopS(); return } if (!st.buf) return; SD.stop(); SD.stopOne(); try { if (!st.ctx) st.ctx = new (window.AudioContext || window.webkitAudioContext)(); var s = st.ctx.createBufferSource(); s.buffer = st.buf; s.connect(st.ctx.destination); s.onended = function () { if (st.src === s) stopS() }; s.start(); st.src = s; playBtn.replaceChildren(icon('stop'), 'Stop') } catch (e) { toast('This browser could not play the sound.', 'bad') } }
    function moment() { if (st.move === 'this' && m) return m; var L = d.type === 'loop' ? 8 : d.length; return { time: 0, end: d.type === 'loop' ? L : null, path: SFXD.MOVES[st.move].path(L), space: st.space } }
    function make() {
      var my = ++st.busy, mm = moment(); status.textContent = 'Building the sound…'; status.className = 'muted fl-status';
      SFXD.render(d, mm, { mute: st.mute }).then(function (buf) {
        if (my !== st.busy) return; st.buf = buf;
        var g = wave.getContext('2d'), W = wave.width, H = wave.height, ch = buf.getChannelData(0), stp = Math.max(1, Math.floor(ch.length / W)); g.clearRect(0, 0, W, H); g.fillStyle = '#C8202B';
        for (var x = 0; x < W; x++) { var mx = 0; for (var j = 0; j < stp; j += 4) mx = Math.max(mx, Math.abs(ch[x * stp + j] || 0)); var hh = Math.max(1, mx * (H - 6)); g.fillRect(x, (H - hh) / 2, 1, hh) }
        var r = SFXD.check(buf, d, mm);
        checks.replaceChildren.apply(checks, r.lines.map(function (l) { return h('div', { class: 'fl-check ' + (l.ok ? 't-ok' : 't-bad') }, h('span', null, (l.ok ? 'PASS ' : 'FAIL ') + l.label), h('span', { class: 'mono' }, l.val)) }));
        status.textContent = (r.pass ? 'Passes all ' + r.lines.length + ' checks' : 'Fails ' + r.lines.filter(function (l) { return !l.ok }).length + ' check(s)') + ' · ' + buf.duration.toFixed(1) + ' s'; status.className = (r.pass ? 't-ok' : 't-bad') + ' fl-status';
      }).catch(function (e) { if (my === st.busy) { status.textContent = 'Could not build it: ' + e.message; status.className = 't-bad fl-status' } });
    }
    function chips(list, cur, pick) { return h('div', { class: 'chips' }, list.map(function (x) { return h('button', { class: 'chip toggle' + (x.id === cur ? ' on' : ''), 'aria-pressed': String(x.id === cur), onclick: function () { pick(x.id) } }, h('span', null, x.label)) })) }
    function draw() {
      left.replaceChildren(
        h('div', { class: 'fl-box' }, h('div', { class: 'fl-cap' }, 'How it sounds'), h('p', { class: 'dz-p' }, d.sounds_like || '—'), h('div', { class: 'fl-cap', style: { marginTop: '8px' } }, 'Near and far'), h('p', { class: 'dz-p' }, d.behaviour || '—'),
          d.research ? h('details', { class: 'dz-det' }, h('summary', null, 'Research'), h('p', { class: 'dz-p' }, d.research)) : null),
        h('div', { class: 'fl-box' }, h('div', { class: 'fl-cap' }, 'Layers (' + d.layers.length + ' of at most 5) · press one to turn it off'), d.layers.map(function (L) {
          var on = st.mute.indexOf(L.name) < 0;
          return h('button', { class: 'fl-layer dz-layer' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: function () { if (on) { if (st.mute.length >= d.layers.length - 1) { toast('At least one layer stays on.', 'info'); return } st.mute.push(L.name) } else st.mute = st.mute.filter(function (x) { return x !== L.name }); draw(); make() } },
            h('span', { class: 'fl-tick' }), h('span', { class: 'fl-ln' }, h('b', null, L.name + (L.job ? ' · ' + L.job : '') + ' · carries ' + Math.round(L.carry * 100) + '% · ' + L.source.type), h('span', null, L.sounds_like), h('span', { class: 'dz-nf' }, 'Near: ' + (L.near || '—') + ' · Far: ' + (L.far || '—'))));
        })));
      var moves = Object.keys(SFXD.MOVES).map(function (k) { return { id: k, label: SFXD.MOVES[k].label } }); if (m) moves.unshift({ id: 'this', label: 'This moment' });
      right.replaceChildren(
        h('div', { class: 'fl-box' }, h('div', { class: 'fl-cap' }, 'Hear it'), chips(moves, st.move, function (k) { st.move = k; draw(); make() }),
          h('div', { class: 'fl-cap', style: { marginTop: '8px' } }, 'Space'), chips(Object.keys(SFXD.SPACES).map(function (k) { return { id: k, label: SFXD.SPACES[k].label } }), st.space, function (k) { st.space = k; if (st.move === 'this') st.move = 'close'; draw(); make() }),
          h('div', { class: 'row', style: { marginTop: '10px' } }, playBtn), wave),
        h('div', { class: 'fl-box' }, h('div', { class: 'fl-cap' }, 'Checks · ', status), checks),
        changeBox());
    }
    var askIn = h('textarea', { class: 'area', style: { minHeight: '56px' }, placeholder: 'What should change? e.g. "the blade slap is too thin, make it deeper and heavier"' }), repIn = h('textarea', { class: 'area', style: { minHeight: '56px' }, placeholder: 'Paste the Sonnet reply here' });
    function changeBox() {
      return h('div', { class: 'fl-box' }, h('div', { class: 'fl-cap' }, 'Change it with Sonnet'), askIn,
        h('div', { class: 'row', style: { margin: '6px 0' } }, h('button', { class: 'btn small', onclick: function () { if (!askIn.value.trim()) { askIn.classList.add('field-bad'); toast('First write what should change.', 'warn'); return } copyText(SFXD.changePrompt(d, askIn.value.trim()), 'The change prompt is copied') } }, icon('copy'), 'Copy change prompt')),
        repIn, h('div', { class: 'row', style: { marginTop: '6px' } }, h('button', { class: 'btn small primary', onclick: function () {
          var r = SFXD.parseReply(repIn.value); if (r.kind !== 'designs' || !r.results.length) { repIn.classList.add('field-bad'); toast(r.error || 'The reply has no design in it.', 'warn'); return }
          var x = r.results[0]; if (!x.ok) { repIn.classList.add('field-bad'); toast('The changed design has a problem: ' + x.problems.filter(function (p) { return p.level === 'bad' }).map(function (p) { return p.text }).join(' '), 'bad', 9000); return }
          x.design.id = d.id; SFXD.lib.put(x.design, 'Changed: ' + askIn.value.trim().slice(0, 80)).then(function (nd) { d = nd; askIn.value = ''; repIn.value = ''; return loadLib() }).then(function () { draw(); make(); toast('Changed. Moments that use it are built again.', 'ok'); placeDesigns() });
        } }, 'Use the changed design'),
          d.prev && d.prev.length ? h('button', { class: 'btn small', title: 'Go back to the version before the last change', onclick: function () { SFXD.lib.undo(d.id).then(function (nd) { if (!nd) return; d = nd; return loadLib().then(function () { draw(); make(); toast('Back to the earlier version.', 'ok'); placeDesigns() }) }) } }, icon('undo'), 'Undo last change') : null,
          h('button', { class: 'btn small danger', onclick: function () {
            modal({ title: 'Delete "' + d.name + '" from the library?', body: h('p', { style: { fontSize: '13px' } }, 'It is removed for every video. Sounds already placed keep playing until you build them again. This cannot be undone.'), actions: [{ label: 'Delete it', danger: true, primary: true, do: function () { SFXD.lib.remove(d.id).then(loadLib).then(function () { if (closeMain) closeMain(); render(); toast('"' + d.name + '" was removed from the library.', 'info') }) } }] });
          } }, icon('trash'), 'Delete')));
    }
    var closeMain = null;
    draw(); make();
    closeMain = modal({ title: d.name + ' · ' + (d.type === 'loop' ? 'keeps going' : 'one event, ' + d.length + ' s') + ' · version ' + (d.ver || 1), wide: true, body: h('div', { class: 'dz' }, left, right), actions: [], onClose: function () { st.busy++; stopS(); if (st.ctx) try { st.ctx.close() } catch (e) { } } });
  }
  /* Code sounds: hear and shape the sound effects made by code (rules: docs/SOUND-GUIDE.md). c = the cue to use it for, or null to just listen */
  function codeLab(c) {
    var FG = window.FORGE; if (!FG) { toast('The code sound maker did not load. Refresh the app.', 'bad'); return }
    var start = c && c.code ? c.code : { name: FG.match((c && (c.query + ' ' + (c.label || ''))) || '') ? FG.match(c.query + ' ' + (c.label || '')).name : 'impact', p: c ? (FG.match(c.query + ' ' + (c.label || '')) || {}).p : null };
    var st = { name: start.name, p: FG.norm(start.p), buf: null, busy: 0, ctx: null, src: null };
    var listEl = h('div', { class: 'fl-list scroller', role: 'listbox', 'aria-label': 'Code sounds' }), side = h('div', { class: 'fl-side' });
    var wave = h('canvas', { class: 'fl-wave', width: 760, height: 96 }), checks = h('div', { class: 'fl-checks' }), status = h('span', { class: 'muted fl-status' }, '');
    var playBtn = h('button', { class: 'btn primary', onclick: togglePlay }, icon('play'), 'Play'), takeEl = h('span', { class: 'mono fl-take' }, '');
    function stopSound() { if (st.src) { try { st.src.stop() } catch (e) { } st.src = null } playBtn.replaceChildren(icon('play'), 'Play') }
    function togglePlay() {
      if (st.src) { stopSound(); return }
      if (!st.buf) return;
      SD.stop(); SD.stopOne();
      try { if (!st.ctx) st.ctx = new (window.AudioContext || window.webkitAudioContext)(); var s = st.ctx.createBufferSource(); s.buffer = st.buf; s.connect(st.ctx.destination); s.onended = function () { if (st.src === s) stopSound() }; s.start(); st.src = s; playBtn.replaceChildren(icon('stop'), 'Stop') } catch (e) { toast('This browser could not play the sound.', 'bad') }
    }
    function draw() {
      var g = wave.getContext('2d'), W = wave.width, H = wave.height; g.clearRect(0, 0, W, H);
      if (!st.buf) return; var d = st.buf.getChannelData(0), step = Math.max(1, Math.floor(d.length / W));
      g.fillStyle = 'rgba(236,230,216,.06)'; g.fillRect(0, H / 2, W, 1);
      var grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#E2575F'); grd.addColorStop(.5, '#C8202B'); grd.addColorStop(1, '#E2575F'); g.fillStyle = grd;
      for (var x = 0; x < W; x++) { var mx = 0, o = x * step; for (var j = 0; j < step; j += 4) { var v = Math.abs(d[o + j] || 0); if (v > mx) mx = v } var hh = Math.max(1, mx * (H - 8)); g.fillRect(x, (H - hh) / 2, 1, hh) }
    }
    function make() {
      var my = ++st.busy; status.textContent = 'Making the sound…'; status.className = 'muted fl-status';
      return FG.render(st.name, st.p).then(function (buf) {
        if (my !== st.busy) return; st.buf = buf; draw();
        var r = FG.check(buf, st.name, st.p);
        checks.replaceChildren.apply(checks, r.lines.map(function (l) { return h('div', { class: 'fl-check ' + (l.ok ? 't-ok' : 't-bad') }, h('span', null, (l.ok ? 'PASS ' : 'FAIL ') + l.label), h('span', { class: 'mono' }, l.val)) }));
        status.textContent = (r.pass ? 'Passes all ' + r.lines.length + ' checks' : 'Fails ' + r.lines.filter(function (l) { return !l.ok }).length + ' check(s)') + ' · ' + buf.duration.toFixed(2) + ' s';
        status.className = (r.pass ? 't-ok' : 't-bad') + ' fl-status';
      }).catch(function (e) { if (my === st.busy) { status.textContent = 'Could not make it: ' + e.message; status.className = 't-bad fl-status' } });
    }
    var timer = 0; function later() { clearTimeout(timer); timer = setTimeout(make, 140) }
    function slider(def) {
      var min = def.min == null ? 0 : def.min, max = def.max == null ? 1 : def.max, fmt = function (v) { return def.id === 'length' ? (+v).toFixed(2) + 'x' : Math.round(v * 100) + '%' };
      var val = h('span', { class: 'mono fl-val' }, fmt(st.p[def.id])), inp = h('input', { type: 'range', class: 'range', min: min, max: max, step: .01, value: st.p[def.id], 'aria-label': def.label });
      inp.addEventListener('input', function () { st.p[def.id] = +inp.value; val.textContent = fmt(inp.value); later() });
      return h('div', { class: 'fl-row', title: def.tip }, h('span', { class: 'fl-lab' }, def.label, h('small', null, def.tip)), inp, val);
    }
    function drawSide() {
      var rc = FG.RECIPES[st.name]; takeEl.textContent = 'Take ' + st.p.take;
      Array.prototype.forEach.call(listEl.children, function (b) { b.classList.toggle('on', b.dataset.n === st.name); b.setAttribute('aria-selected', b.dataset.n === st.name ? 'true' : 'false') });
      var layers = h('div', { class: 'fl-box' }, h('div', { class: 'fl-cap' }, 'Layers (' + rc.layers.length + ' of at most 5)'), rc.layers.map(function (L) {
        var on = st.p.mute.indexOf(L.name) < 0;
        return h('button', { class: 'fl-layer' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', title: on ? 'Turn this layer off to hear what it adds' : 'Turn this layer back on', onclick: function () { if (on) st.p.mute.push(L.name); else st.p.mute = st.p.mute.filter(function (m) { return m !== L.name }); if (st.p.mute.length >= rc.layers.length) { st.p.mute.pop(); toast('At least one layer stays on.', 'info'); } drawSide(); later() } },
          h('span', { class: 'fl-tick' }), h('span', { class: 'fl-ln' }, h('b', null, L.name), h('span', null, L.job)));
      }));
      var ctrls = h('div', { class: 'fl-box' }, h('div', { class: 'fl-cap' }, 'Controls'), FG.PARAMS.map(slider));
      side.replaceChildren(
        h('div', { class: 'fl-head' }, h('div', { style: { minWidth: 0 } }, h('h4', null, rc.title), h('p', { class: 'muted' }, rc.what)),
          h('div', { class: 'row', style: { gap: '6px', flexWrap: 'nowrap' } }, playBtn,
            h('button', { class: 'btn small', title: 'Previous take', 'aria-label': 'Previous take', disabled: st.p.take > 1 ? null : true, onclick: function () { st.p.take = Math.max(1, st.p.take - 1); drawSide(); make() } }, icon('prev')), takeEl,
            h('button', { class: 'btn small', title: 'Another natural variation of the same sound', 'aria-label': 'Next take', onclick: function () { st.p.take++; drawSide(); make() } }, icon('next')),
            h('button', { class: 'btn small', title: 'Back to the starting settings', onclick: function () { var m = c && c.code && c.code.name === st.name ? c.code.p : (c && FG.match(c.query) && FG.match(c.query).name === st.name ? FG.match(c.query).p : null); st.p = FG.norm(m); drawSide(); make() } }, icon('undo'), 'Reset'))),
        wave, h('div', { class: 'fl-grid' }, layers, ctrls), h('div', { class: 'fl-box' }, h('div', { class: 'fl-cap' }, st.p.mute.length ? 'Checks (a layer is off: the checks are for the full sound) · ' : 'Checks (every sound must pass all of them) · ', status), checks));
    }
    FG.list().forEach(function (rc) { listEl.appendChild(h('button', { class: 'fl-item', 'data-n': rc.name, role: 'option', title: rc.what, onclick: function () { if (st.name === rc.name) return; stopSound(); st.name = rc.name; st.p = FG.norm(null); drawSide(); make() } }, rc.title)) });
    drawSide(); make();
    var acts = c ? [{ label: 'Use for this effect', primary: true, do: function () {
      if (!st.buf) { toast('Wait a moment: the sound is still being made.', 'info'); return false }
      var code = { name: st.name, p: FG.norm(st.p) }, blob = FG.wav(st.buf); if (c.use) { c.use(blob, code); return }
      S.putBlob(P.id + ':sfx:' + c.id, blob).then(function () {
        c.code = code; c.pickName = FG.label(code); c.pickFrom = 'code'; c.pickKey = FG.key(code); c.pickVia = null; c.credit = ''; c.err = null;
        return save(true);
      }).then(function () { render(); toast('Sound for ' + fmtT(c.t) + ': ' + c.pickName, 'ok'); if (SPLAY.on) liveRestart() }).catch(function () { toast('The sound could not be saved. Try again.', 'bad') });
    } }] : [];
    modal({ title: c ? 'Shape the sound at ' + fmtT(c.t) + ' · ' + c.label : 'Code sounds', wide: true, body: h('div', { class: 'fl' }, listEl, side), actions: acts,
      onClose: function () { clearTimeout(timer); st.busy++; stopSound(); if (st.ctx) try { st.ctx.close() } catch (e) { } } });
  }
  function editCue(c) {
    var tIn = h('input', { class: 'input mono', value: c.t.toFixed(2), inputmode: 'decimal' }), lab = h('input', { class: 'input', value: c.label || '' }), q = h('input', { class: 'input', value: c.query || '' });
    var vv = h('span', { class: 'mono', style: { minWidth: '48px', textAlign: 'right' } }, Math.round((c.vol || .6) * 100) + '%'), vol = h('input', { type: 'range', class: 'range', min: 0, max: 1.5, step: .05, value: c.vol || .6 });
    vol.addEventListener('input', function () { vv.textContent = Math.round(vol.value * 100) + '%' });
    function nudge(d) { tIn.value = Math.max(0, (+tIn.value || 0) + d).toFixed(2) }
    modal({ title: 'Edit sound effect at ' + fmtT(c.t), body: h('div', null,
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Time (seconds)'), h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, h('button', { class: 'btn small', onclick: function () { nudge(-.1) } }, '-0.1 s'), tIn, h('button', { class: 'btn small', onclick: function () { nudge(.1) } }, '+0.1 s'))),
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Name'), lab),
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Search words (short English sound words work best, e.g. "ice crack")'), q),
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Volume of this effect'), h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, vol, vv))),
      actions: [{ label: 'Save', primary: true, do: function () {
        var t = +tIn.value; if (!isFinite(t) || t < 0 || t > totalDur()) { tIn.classList.add('field-bad'); toast('The time must be between 0 and ' + totalDur().toFixed(1) + ' s.', 'warn'); return false }
        var newQ = q.value.trim() || c.query, changed = newQ !== c.query;
        if (c.from === 'design') { var Dz = dcfg(SD.cfg(P)), mm = Dz.moments.filter(function (x) { return x.key === c.dmom })[0], dd = libGet(c.query);
          if (changed) { c.from = 'edit'; delete c.dmom; delete c.design; c.seed = 1 } else if (mm) { mm.time = Math.max(0, t - (dd ? SFXD.arrival(dd, mm) : 0)); mm.label = lab.value.trim() || mm.label; mm.volume = +vol.value } }
        c.t = t; c.label = lab.value.trim() || c.label; c.vol = +vol.value; c.query = newQ; c.err = null; c.warn = null;
        if (changed) { c.pickName = null; c.pickVia = null; delete CANDS[c.id] }
        save(true).then(function () { render(); if (changed) redoCue(c); else if (SPLAY.on) liveRestart() });
      } }] });
  }
  /* ---------- real sounds: the list from S6, a file per moment, the useful part of it ---------- */
  function SDcutLen(c) { return c.cut ? (c.cut.b - c.cut.a).toFixed(1) + ' s' : '' }
  function sWords(s) { return String(s || '').toLowerCase().replace(/\.[a-z0-9]{2,4}$/, '').split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2 && !/^(the|and|sound|effect|effects|sfx|free|mp3|wav|with|for|from)$/.test(w) }) }
  function sScore(a, b) { var A = sWords(a), B = sWords(b); return A.filter(function (w) { return B.some(function (x) { return x === w || (x.length > 4 && w.length > 4 && (x.indexOf(w) === 0 || w.indexOf(x) === 0)) }) }).length }
  function bestOpt(c, name) { var best = null, bs = 0; (c.opts || []).forEach(function (o) { var sc = sScore(name, o.title + ' ' + o.source); if (sc > bs) { bs = sc; best = o } }); return { o: best, s: bs } }
  function takeFile(c, f, opt) {
    if (!/^audio\//.test(f.type) && !/\.(wav|mp3|ogg|m4a|flac|aac|webm)$/i.test(f.name)) { toast(f.name + ' is not a sound file.', 'bad'); return Promise.resolve(false) }
    var key = 'file:' + Date.now().toString(36), m = opt || bestOpt(c, f.name).o;
    return S.putBlob(P.id + ':sfx:' + c.id, f).then(function () { return SD.decode(P.id + ':sfx:' + c.id + ':' + key, f) }).then(function (buf) {
      var tr = SD.trimSilence(buf), cut = m && m.cut && m.cut.a < buf.duration ? { a: Math.max(m.cut.a, tr.a), b: Math.min(m.cut.b, tr.b) } : tr;
      if (cut.b - cut.a < .05) cut = { a: 0, b: buf.duration };
      var maxLen = /wind|rain|crowd|room|ambien|traffic|forest|ocean|sea|river|night/i.test(c.label + ' ' + c.query) ? 30 : 8;
      if (cut.b - cut.a > maxLen) cut.b = cut.a + maxLen;
      c.cut = { a: Math.round(cut.a * 100) / 100, b: Math.round(cut.b * 100) / 100, fi: 0, fo: cut.b < buf.duration - .05 ? .25 : .03 };
      c.pickName = f.name; c.pickFrom = 'file'; c.pickKey = key; c.pickVia = null; c.err = null; c.warn = null; delete c.code;
      var needs = (c.opts || []).some(function (o) { return o.credit });
      c.credit = m ? m.credit || '' : ''; c.optUrl = m ? m.url : null;
      if (!m && needs) c.warn = 'Which sound is this? If it needs a credit, press Edit and check it (the file name did not match a title in the list).';
      return save(true).then(function () { return true });
    }).catch(function () { c.err = 'This file could not be read. Try an MP3 or WAV.'; save(); return false });
  }
  function dropOne(c) {
    var fi = h('input', { type: 'file', accept: 'audio/*,.wav,.mp3,.ogg,.m4a,.flac', class: 'hidden-file', 'aria-label': 'Add a file for ' + c.label });
    fi.addEventListener('change', function () { var f = fi.files[0]; if (!f) return; takeFile(c, f).then(function (ok) { render(); if (ok) toast('Added ' + f.name + ' at ' + fmtT(c.t) + ', cut to ' + SDcutLen(c) + '. Press Cut to change the part.', 'ok', 7000); if (SPLAY.on) liveRestart() }) });
    return h('span', { style: { display: 'contents' } }, h('button', { class: 'btn small' + (c.opts && c.opts.length && c.pickFrom !== 'file' ? ' primary' : ''), title: 'Use your own downloaded sound file here', onclick: function () { fi.click() } }, icon('upload'), c.pickFrom === 'file' ? 'Change file' : 'Add file'), fi);
  }
  function optList(c) {
    return h('div', { class: 'opt-list' }, c.opts.map(function (o, i) {
      var fid = SD.fsId(o.url), on = c.pickFrom === 'file' && c.optUrl === o.url;
      return h('div', { class: 'opt' + (on ? ' on' : '') }, h('span', { class: 'mono muted' }, on ? '✓' : String(i + 1)), h('div', { class: 'opt-t' }, h('b', null, o.title), h('span', { class: 'muted' }, o.source + (o.license ? ' · ' + o.license : '') + (o.credit ? ' · credit needed' : '') + (o.cut ? ' · use ' + o.cut.a + '–' + o.cut.b + ' s' : '') + (fid ? ' · downloads by itself' : ' · download by hand'))),
        h('div', { class: 'row', style: { gap: '6px', flexWrap: 'nowrap' } },
          fid ? h('button', { class: 'btn small', title: 'Hear it before choosing', onclick: function () { hearFs(fid) } }, icon('play'), 'Hear') : null,
          fid ? h('button', { class: 'btn small' + (on ? '' : ' primary'), disabled: on ? true : null, onclick: function () { useFs(c, o).then(function (ok) { render(); if (ok) toast('Using "' + o.title + '" at ' + fmtT(c.t) + ', cut to ' + SDcutLen(c) + '.', 'ok', 6000) }) } }, on ? 'In use' : 'Use') : null,
          h('button', { class: 'btn small', title: o.url, onclick: function () { window.open(o.url, '_blank', 'noopener') } }, 'Open')));
    }));
  }
  var FSPREV = {};
  function hearFs(id) {
    (FSPREV[id] ? Promise.resolve(FSPREV[id]) : SD.freesoundGet(id).then(function (r) { FSPREV[id] = r; return r })).then(function (r) { return SD.playOne('fs:' + id, r.blob, .8) }).catch(function (e) { toast(e.message, 'bad', 8000) });
  }
  function useFs(c, o) {
    var id = SD.fsId(o.url); c.busy = true; render();
    return (FSPREV[id] ? Promise.resolve(FSPREV[id]) : SD.freesoundGet(id).then(function (r) { FSPREV[id] = r; return r })).then(function (r) {
      var f = new File([r.blob], r.name.replace(/[^\w .-]+/g, '') + '.mp3', { type: r.blob.type || 'audio/mpeg' });
      return takeFile(c, f, Object.assign({}, o, { credit: r.credit, license: r.license })).then(function (ok) { if (ok) { c.optUrl = o.url; return save(true).then(function () { return true }) } return false });
    }).catch(function (e) { c.err = e.message; save(); toast(e.message, 'bad', 9000); return false }).then(function (r) { c.busy = false; return r });
  }
  /* the part of the sound that is used, with soft ends */
  function cutModal(c) {
    var Sx = SD.cfg(P), BUF = null, cut = Object.assign({ a: 0, b: 0, fi: 0, fo: .03 }, c.cut || {});
    var cv = h('canvas', { class: 'songwave', width: 760, height: 90 });
    var aIn = h('input', { type: 'range', class: 'range', min: 0, max: 1, step: .01, 'aria-label': 'Start of the part' }), bIn = h('input', { type: 'range', class: 'range', min: 0, max: 1, step: .01, 'aria-label': 'End of the part' });
    var fiIn = h('input', { type: 'range', class: 'range', min: 0, max: 2, step: .01, value: cut.fi, 'aria-label': 'Soft start' }), foIn = h('input', { type: 'range', class: 'range', min: 0, max: 3, step: .01, value: cut.fo, 'aria-label': 'Soft end' });
    var vals = h('div', { class: 'muted mono', style: { fontSize: '12px', marginTop: '6px' } });
    function draw() {
      if (!BUF) return; var g = cv.getContext('2d'), W = cv.width, H = cv.height, d = BUF.getChannelData(0), N = 380, st = Math.max(1, Math.floor(d.length / N)); g.clearRect(0, 0, W, H);
      var X = function (t) { return t / BUF.duration * W };
      g.fillStyle = 'rgba(217,180,90,.14)'; g.fillRect(X(cut.a), 0, X(cut.b) - X(cut.a), H);
      for (var i = 0; i < N; i++) { var m = 0; for (var j = i * st; j < (i + 1) * st && j < d.length; j += 8) m = Math.max(m, Math.abs(d[j])); var x = i / N * W, t = x / W * BUF.duration, hh = Math.max(1, m * H * .9); g.fillStyle = t >= cut.a && t <= cut.b ? 'rgba(246,222,140,.9)' : 'rgba(236,230,216,.22)'; g.fillRect(x, (H - hh) / 2, Math.max(1, W / N - .5), hh) }
      g.fillStyle = '#D9B45A'; g.fillRect(X(cut.a) - 1, 0, 2, H); g.fillRect(X(cut.b) - 1, 0, 2, H);
      vals.textContent = 'Uses ' + cut.a.toFixed(2) + ' s to ' + cut.b.toFixed(2) + ' s (' + (cut.b - cut.a).toFixed(2) + ' s of ' + BUF.duration.toFixed(2) + ' s) · soft start ' + cut.fi.toFixed(2) + ' s · soft end ' + cut.fo.toFixed(2) + ' s';
    }
    function upd() { cut.a = Math.min(+aIn.value, cut.b - .05); cut.b = Math.max(+bIn.value, cut.a + .05); aIn.value = cut.a; bIn.value = cut.b; cut.fi = +fiIn.value; cut.fo = +foIn.value; draw() }
    [aIn, bIn, fiIn, foIn].forEach(function (x) { x.addEventListener('input', upd) });
    cv.addEventListener('click', function (e) { if (!BUF) return; var r = cv.getBoundingClientRect(), t = (e.clientX - r.left) / r.width * BUF.duration; if (Math.abs(t - cut.a) < Math.abs(t - cut.b)) aIn.value = t; else bIn.value = t; upd() });
    function hear() { S.getBlob(P.id + ':sfx:' + c.id).then(function (b) { if (!b || !BUF) return; var off = new OfflineAudioContext(2, Math.ceil((cut.b - cut.a + .1) * 48000), 48000); var s2 = off.createBufferSource(), g2 = off.createGain(); s2.buffer = BUF; s2.connect(g2); g2.connect(off.destination); var L = cut.b - cut.a; g2.gain.setValueAtTime(cut.fi ? 0 : 1, 0); if (cut.fi) g2.gain.linearRampToValueAtTime(1, Math.min(cut.fi, L)); if (cut.fo) { g2.gain.setValueAtTime(1, Math.max(0, L - cut.fo)); g2.gain.linearRampToValueAtTime(0, L) } s2.start(0, cut.a, L); return off.startRendering().then(function (o) { return SD.playOne('cut:' + Date.now(), new Blob([FORGE.wav(o)], { type: 'audio/wav' }), (c.vol || .6) * Sx.sfxVol) }) }) }
    S.getBlob(P.id + ':sfx:' + c.id).then(function (b) { if (!b) return; return SD.decode(P.id + ':sfx:' + c.id + ':' + c.pickKey, b).then(function (buf) { BUF = buf; [aIn, bIn].forEach(function (x) { x.max = buf.duration }); if (!cut.b || cut.b > buf.duration) { var tr = SD.trimSilence(buf); cut.a = tr.a; cut.b = tr.b } aIn.value = cut.a; bIn.value = cut.b; draw() }) });
    function line(l, inp) { return h('div', { class: 'row', style: { gap: '12px', marginTop: '8px', flexWrap: 'nowrap' } }, h('span', { style: { width: '90px', flex: 'none', fontSize: '12.5px' } }, l), inp) }
    modal({ title: 'Cut · ' + c.label + ' at ' + fmtT(c.t), wide: true, body: h('div', null, h('div', { class: 'muted', style: { fontSize: '12.5px', marginBottom: '8px' } }, 'Gold is the part that plays. Click the picture to move the nearest edge.'), cv, line('Start', aIn), line('End', bIn), line('Soft start', fiIn), line('Soft end', foIn), vals,
      h('div', { class: 'row', style: { gap: '8px', marginTop: '10px' } }, h('button', { class: 'btn small', onclick: hear }, icon('play'), 'Hear the part'), h('button', { class: 'btn small', onclick: function () { if (!BUF) return; var tr = SD.trimSilence(BUF); aIn.value = tr.a; bIn.value = tr.b; upd() } }, 'Only the sound (cut silence)'), h('button', { class: 'btn small', onclick: function () { SD.stopOne() } }, icon('stop'), 'Stop'))),
      actions: [{ label: 'Save the cut', primary: true, do: function () { c.cut = { a: Math.round(cut.a * 100) / 100, b: Math.round(cut.b * 100) / 100, fi: cut.fi, fo: cut.fo }; save(true).then(function () { render(); if (SPLAY.on) liveRestart() }); toast('Cut saved: ' + SDcutLen(c) + '.', 'ok') } }] });
  }
  function newCueId() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) }
  function pickSfxFolder(ok) {
    if (!S.folderSupported()) { // Brave, Firefox, Safari: a normal folder upload (kept until the app is closed; the chosen sounds are saved with the video)
      var fi = h('input', { type: 'file', multiple: true, webkitdirectory: true, class: 'hidden-file' }); fi.webkitdirectory = true; document.body.appendChild(fi);
      fi.addEventListener('change', function () { SFXFILES = SD.indexFiles(fi.files); CANDS = {}; fi.remove(); toast(SFXFILES.length + ' sounds found in that folder.', SFXFILES.length ? 'ok' : 'warn'); render(); if (ok) ok(SFXFILES) });
      fi.click(); return;
    }
    window.showDirectoryPicker({ id: 'nyenz-sfx', mode: 'read' }).then(function (d) { return S.setting('sfxDir', d).then(function () { return SD.indexFolder(d) }) }).then(function (f) { SFXFILES = f; toast(f.length + ' sounds found in that folder.', f.length ? 'ok' : 'warn'); render(); if (ok) ok(f) })
      .catch(function (e) { if (e && e.name === 'AbortError') return; toast('Could not read that folder.', 'bad') });
  }
  function loadSfxFolder() {
    if (SFXFILES || !S.folderSupported()) return Promise.resolve(SFXFILES);
    return S.setting('sfxDir').then(function (d) { if (!d) return null; return d.queryPermission({ mode: 'read' }).then(function (p) { if (p !== 'granted') return null; return SD.indexFolder(d).then(function (f) { SFXFILES = f; return f }) }) }).catch(function () { return null });
  }
  function search(q, files, errs) {
    var local = files ? SD.matchFolder(files, q) : [], code = window.FORGE ? FORGE.candidates(q, 3) : [];
    return (SD.fsKey() ? SD.freesound(q).catch(function (e) { errs.push(e.message); return [] }) : Promise.resolve([])).then(function (fs) { return local.concat(code, fs) });
  }
  /* exact words first; when nothing is found, related sounds (shorter words, sounds that do the same job) */
  function candidates(c) {
    return loadSfxFolder().then(function (files) {
      var errs = [], tries = [c.query].concat(SD.related(c.query + ' ' + (c.label || '')));
      function next(i) {
        if (i >= tries.length || (errs.length && /blocked|accept the key|too many/.test(errs[0]))) { var l = []; l.fsErr = errs[0] || null; l.tried = tries.slice(0, i); return Promise.resolve(l) }
        return search(tries[i], files, errs).then(function (l) { if (l.length) { l.via = i ? tries[i] : null; return l } return next(i + 1) });
      }
      return next(0);
    });
  }
  function redoCue(c, quiet) {
    if (c.from === 'design') {
      var Dz = dcfg(SD.cfg(P)), m = Dz.moments.filter(function (x) { return x.key === c.dmom })[0], d = libGet(c.query);
      if (!m || !d) { c.err = 'Its design is not in the library any more. Paste a new sound plan or design.'; save(); if (!quiet) render(); return Promise.resolve(false) }
      if (c.pickName) c.seed = (c.seed || 1) + 1; c.busy = true; if (!quiet) render();
      return renderMoment(c, d, m).then(function (ok) { c.busy = false; return save(true).then(function () { if (!quiet) { render(); toast(ok ? 'New variation for ' + fmtT(c.t) + ': ' + c.pickName : c.err, ok ? 'ok' : 'bad') } if (SPLAY.on) liveRestart(); return ok }) });
    }
    var key = c.query;
    c.busy = true; if (!quiet) render();
    return (CANDS[c.id] && CANDS[c.id].q === key && CANDS[c.id].list.length ? Promise.resolve(CANDS[c.id].list) : candidates(c).then(function (l) { CANDS[c.id] = { q: key, list: l }; return l })).then(function (list) {
      if (!list.length) throw new Error(list.fsErr || (SFXFILES || SD.fsKey() ? 'No sound found for "' + c.query + '", nor for related words (' + (list.tried || []).slice(1).join(', ') + '). Press Edit to change the search words.' : 'No code-made sound fits "' + c.query + '", and there is no sound folder and no Freesound key yet. Press Edit and use simple sound words (e.g. "impact", "whoosh"), pick a sound folder, or add a free Freesound key in Settings.'));
      var use = {}; SD.cfg(P).cues.forEach(function (o) { if (o === c || !o.pickName) return; var k = o.pickFrom === 'code' && o.code ? 'code:' + o.code.name : o.pickKey || o.pickName; use[k] = (use[k] || 0) + 1 });
      function ck(x) { return x.kind === 'code' ? 'code:' + x.code.name : x.kind + ':' + (x.id || x.path) }
      var via = list.via; if (!c.pickName) list = list.map(function (x, i) { return [x, i] }).sort(function (a, b) { return ((use[ck(a[0])] || 0) - (use[ck(b[0])] || 0)) || (a[1] - b[1]) }).map(function (x) { return x[0] }); list.via = via;
      var i = c.pickName ? (list.findIndex(function (x) { return x.name === c.pickName }) + 1) % list.length : 0, cand = list[i];
      if (cand.kind === 'code' && use[ck(cand)]) { var n0 = use[ck(cand)], cp = JSON.parse(JSON.stringify(cand.code)), hsh = 0; String(c.id + c.label).split('').forEach(function (ch) { hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0 });
        cp.p.take = (cp.p.take || 1) + n0 * 3; cp.p.size = Math.max(0, Math.min(1, (cp.p.size || .5) + ((hsh % 7) - 3) * .06)); cp.p.distance = Math.max(0, Math.min(1, (cp.p.distance || .15) + ((hsh >> 3) % 5) * .05)); cp.p.bright = Math.max(0, Math.min(1, (cp.p.bright || .5) + (((hsh >> 6) % 7) - 3) * .05));
        cand = { kind: 'code', name: FORGE.label(cp), id: cp.name + '-v' + cp.p.take, code: cp } }
      return SD.fetchBlob(cand).then(function (b) { return S.putBlob(P.id + ':sfx:' + c.id, b) }).then(function () {
        c.pickName = cand.name; c.pickFrom = cand.kind; c.pickVia = list.via || null; c.pickKey = cand.kind === 'code' ? FORGE.key(cand.code) : cand.kind + ':' + (cand.id || cand.path); if (cand.kind === 'code') c.code = cand.code; else delete c.code; c.credit = cand.kind === 'freesound' ? cand.name + ' by ' + cand.by + ' (freesound.org, CC0)' : ''; c.err = null;
        return save(true);
      }).then(function () { if (!quiet) toast('Sound for ' + fmtT(c.t) + ': ' + cand.name, 'ok'); return true });
    }).catch(function (e) { c.err = e.message; save(); if (!quiet) toast(e.message, 'bad', 9000); return false })
      .then(function (r) { c.busy = false; if (!quiet) render(); if (SPLAY.on) liveRestart(); return r });
  }
  var CANDS = {};

  /* ================= stage 6: thumbnails ================= */
  /* thumbnails: Sonnet designs the scene in fields; the app builds the image prompt with a fixed FORMAT and STYLE block,
     so every image fills the whole frame and is clearly Gilded Kasumi */
  function thumbFormat() {
    var long = P.format === 'long';
    return long ? { ar: '16:9', size: '1280 x 720 px (or 1920 x 1080)', shape: 'horizontal landscape', safe: 'Keep the face and any words away from the bottom-right corner (YouTube puts the video length there).' }
      : { ar: '9:16', size: '1080 x 1920 px', shape: 'tall vertical portrait', safe: 'Keep the face and any words inside the middle area: not in the top 13% and not in the bottom 22% (the app covers those parts).' };
  }
  var THUMB_STYLE = [
    'STYLE: Gilded Kasumi. A Japanese woodblock print (ukiyo-e) rebuilt as an Art Deco cut-paper diorama. Every object is a flat cut-paper shape with a thin gold edge, standing in layers at different distances like a theatre set made of paper.',
    'LAYERS: 4 to 5 clear depth layers: a dark framing shape in the foreground, the subject, a middle layer, far shapes that get paler and bluer with distance, and the sky or back wall. Soft mist bands with rounded ends slice across the far layers.',
    'SHAPES: flat colour shapes, no realistic shading. Each shape has 3 flat tones (lit, base, shadow). Long simple curves; man-made things are geometric and streamlined (1930s Art Deco); natural things are soft. Every object reads clearly as a silhouette.',
    'GOLD: thin gold lines (#D9B45A, lit edge #F6DE8C) only on the edges facing the light, plus small gold trims. Gold is never a big fill. No black outlines.',
    'PEOPLE: flat jointed paper-puppet figures: simple rounded head, small simple eyes and brows that clearly show the emotion, simple hair shape, clothes as flat paper pieces with a gold edge on the lit side, slight visible joints at shoulders, elbows and knees. Not anime, not 3D, not realistic.',
    'COLOURS (use only these and mixes of them): paper cream #F3E4BE, mist white #FBF3DC, warm peach #F5BE8C, indigo #2F4A7A, deep indigo #1B2A4A, night navy #0C1630, haze blue #A9B9D0, vermilion #C8402F, dark vermilion #9E2A1C, gold #D9B45A, pine green #17382C. Balance: about 60% cream, peach and sky tones, 25% indigo tones, 10% vermilion, 5% gold. At most two strong red objects.',
    'TEXTURE AND LIGHT: one fine paper grain over the whole image; a clear light source with soft glows; the sky is a vertical fade from a dark strip at the top to pale paper; a large simple sun or moon or lamp glow with fine Art Deco sunburst rays is welcome when it fits.'
  ].join('\n');
  var THUMB_NEVER = 'NEVER: borders, frames, letterbox or black/blank bars, empty bands at the top or bottom, white margins, rounded-corner card look, photo textures, 3D render, plastic or glossy look, bevels, neon, lens flare, sparkles, anime style, emojis, watermark, signature, logos, random letters.';
  function thumbImagePrompt(c) {
    var F = thumbFormat(), sc = c.scene || {};
    var scene = c.scene ? [
      'SUBJECT: ' + (sc.subject || ''), 'EMOTION: ' + (sc.emotion || ''), 'SETTING: ' + (sc.setting || ''), 'COMPOSITION: ' + (sc.composition || ''), 'LIGHT AND MOOD: ' + (sc.light || ''), sc.key_object ? 'KEY OBJECT: ' + sc.key_object : null
    ].filter(Boolean).join('\n') : 'SCENE: ' + (c.prompt || '');
    var text = c.text ? 'TEXT ON THE IMAGE: exactly "' + c.text + '" and no other words. PLACE: ' + (c.place || 'large, in the upper middle') + '. LOOK: very bold, heavy, rounded sans-serif in capitals, white #FFFDF4 with a thick dark navy outline; the key word in gold #F6C956. Big enough to read on a phone. Spell it exactly.'
      : 'TEXT ON THE IMAGE: none. No letters or words anywhere.';
    return [
      'IMAGE T0' + c.n + ' of T03 · YouTube thumbnail · ' + c.name,
      '',
      'FORMAT (most important): a ' + F.shape + ' image, aspect ratio exactly ' + F.ar + ', ' + F.size + '. FULL-BLEED: the artwork fills the whole canvas edge to edge. The sky, wall, water or ground continues right into all four edges and corners. No border, no frame, no bars, no empty area. ' + F.safe,
      '',
      scene,
      '',
      inkOn() ? window.INK.TH : THUMB_STYLE,
      '',
      text,
      '',
      'CLICK POWER: one clear focal point that reads at phone size, strong contrast between the subject and the background, the face (if any) large with an easy-to-read emotion, calm empty space around the subject, no clutter.',
      inkOn() ? THUMB_NEVER.replace(', anime style', ', anime style, cut-paper look') : THUMB_NEVER,
      '',
      'Before you finish: the image is ' + F.ar + ' and full-bleed (no bars at the top or bottom), it looks like ' + (inkOn() ? 'a pen and watercolour drawing on paper' : 'cut paper with gold edges') + ', and it uses only the colours above.'
    ].join('\n');
  }
  function thumbPrompt() {
    var plan = GK.plan(P), F = thumbFormat();
    return 'PROMPT T · THUMBNAILS · 3 DESIGNS (the app numbers them T01, T02, T03)\n' +
      'ROLE: you are the thumbnail designer of a fast-growing YouTube channel. Design 3 thumbnails for this video that make people click AND show honestly what the video delivers.\n\n' +
      'VIDEO: "' + (P.name || plan.title) + '" · ' + (P.format === 'long' ? 'long YouTube video' : 'YouTube Short') + ' · thumbnail ' + F.ar + ', ' + F.size + '.\n' +
      'STYLE: the app adds the full ' + (inkOn() ? 'Living Ink style block and the format rules to every image prompt by itself (pen and watercolour on paper, evening light).' : 'Gilded Kasumi style block and the format rules to every image prompt by itself (cut-paper diorama, gold edges, woodblock sky, mist, the palette).') + ' Do NOT describe the style, colours or format. Describe only WHAT is in the picture.\n\n' +
      'THE STORY:\n' + plan.parts.map(function (p) { return 'Part ' + p.id + (p.job ? ' (' + p.job + ')' : '') + ': ' + p.text }).join('\n') + '\n\n' +
      'MAKE THE 3 REALLY DIFFERENT:\n1. The moment of greatest danger or tension.\n2. The impossible fact or number of the story.\n3. The human emotion: a large face with the key object.\n\n' +
      'RULES FOR EVERY DESIGN:\n- Only things that really happen in the story. No fake moments.\n- One focal point, readable at phone size. A face with a strong, clear emotion, or a striking object.\n- The scene fills the whole ' + F.ar + ' frame: describe what is at the top, the middle and the bottom so nothing is left empty.\n- Text: 0 to 4 words, never repeating the title. Leave "text" empty for no words.\n- Each field is 1 or 2 plain sentences. Concrete: who, where, what pose, what shot.\n\n' +
      J.jsonRules() + '{"thumbnails": [{"name": "2 to 4 words", "idea": "one line: why people will click", "subject": "who or what, the pose and what they do", "emotion": "the feeling on the face, very clear (e.g. eyes wide in shock, jaw tight)", "key_object": "the one object that tells the story, or empty", "setting": "the place, and what fills the top, the middle and the bottom of the frame", "composition": "shot size and camera angle, where the subject sits (rule of thirds), what frames it in the foreground", "light": "the light source, the mood, day or night", "text": "the words on the thumbnail, or empty", "text_place": "where the words go"}]}\n' +
      'Exactly 3 items in "thumbnails".';
  }
  var THOWOPEN = false;
  function thumbsPage() {
    var nt = needTiming(); if (nt) return h('div', { class: 'page' }, pageHead(7, 'Thumbnails & upload', 'Three designs.'), nt);
    P.thumbs = P.thumbs || {}; var T = P.thumbs, cs = T.concepts || [], F = thumbFormat();
    function pasteDesigns() {
      var ta = h('textarea', { class: 'area', style: { minHeight: '220px' }, placeholder: 'Paste the Sonnet reply with the thumbnails JSON.' });
      modal({ title: 'Paste the thumbnail designs', body: ta, actions: [{ label: 'Save', primary: true, do: function () {
        var txt = ta.value, a = txt.indexOf('{'), b = txt.lastIndexOf('}'), j = null; try { j = JSON.parse(txt.slice(a, b + 1)) } catch (e) { }
        var l = j && (j.thumbnails || j.designs); if (!Array.isArray(l) || !l.length) { ta.classList.add('field-bad'); toast('No thumbnails were found. The reply must hold {"thumbnails": [...]} in a json code block.', 'warn'); return false }
        T.concepts = l.slice(0, 3).map(function (x, i) { return { n: i + 1, name: x.name || 'Design ' + (i + 1), idea: x.idea || '', scene: x.subject || x.setting ? { subject: x.subject || '', emotion: x.emotion || '', key_object: x.key_object || '', setting: x.setting || '', composition: x.composition || '', light: x.light || '' } : null, prompt: x.image_prompt || x.prompt || '', text: x.text || '', place: x.text_place || '' } });
        save(true).then(render); toast(T.concepts.length + ' designs saved. Press Image prompt 1 to start.', 'ok');
      } }] });
    }
    var howBox = h('div', { class: 'howbox', style: { display: THOWOPEN || !cs.length ? '' : 'none' } }, '1. Copy the prompt for Sonnet. It writes 3 designs from your story. 2. Paste its reply. 3. Press Image prompt 1, 2 or 3: the app adds the Gilded style and the full-frame rules. Paste it in an image AI (Gemini, ChatGPT, Ideogram) and set the aspect ratio to ' + F.ar + ' in its settings too. 4. Add each picture here and pick your favourite.');
    var howBtn = h('button', { class: 'btn' + (THOWOPEN ? ' on' : ''), onclick: function () { THOWOPEN = !THOWOPEN; howBox.style.display = THOWOPEN ? '' : 'none'; howBtn.classList.toggle('on', THOWOPEN) } }, icon('spark'), 'How it works');
    var pg = h('div', { class: 'page fit' }, pageHead(7, 'Thumbnails & upload', 'Three thumbnail designs, then the upload package and your YouTube channel. ' + F.ar + ', full frame.',
      cs.length ? howBtn : null,
      h('button', { class: 'btn', onclick: function () { copyText(thumbPrompt(), 'Thumbnail prompt T is copied', 'Paste it in a new Sonnet chat (no file needed).') } }, icon('copy'), 'Copy prompt for Sonnet'),
      h('button', { class: 'btn' + (cs.length ? '' : ' primary'), onclick: pasteDesigns }, icon('paste'), cs.length ? 'Replace designs' : 'Paste designs'), videoBtn()), videoLine());
    var ps = pairStrip(pairOf() ? [h('button', { class: 'btn primary', disabled: YTBUSY ? true : null, onclick: bothUploads }, icon('upload'), 'Upload both'), YTBUSY ? h('span', { class: 'muted ps-up' }, YTBUSY.msg) : null] : null); if (ps) pg.appendChild(ps);
    pg.appendChild(howBox);
    var upCol = h('div', { class: 'scrollbox up-col', 'data-keep': 'thumbs-up' }, uploadCards(render));
    if (!cs.length) { pg.appendChild(h('div', { class: 'cols fill fitcols' }, h('div', { class: 'card empty' }, 'No thumbnail designs yet. Copy the prompt for Sonnet, then paste its reply.'), upCol)); pg.appendChild(nextBar({ label: 'Watch & improve', go: 'export' }, null)); return pg }
    var grid = h('div', { class: 'grid thumbgrid fill' });
    cs.forEach(function (c) {
      var fav = T.fav === c.n;
      var img = h('div', { class: 'thumbbox ' + (P.format === 'long' ? 'wide' : 'tall') }, h('span', { class: 'muted', style: { fontSize: '12px' } }, 'No picture yet'));
      if (c.has) S.getBlob(P.id + ':thumb:' + c.n).then(function (b) { if (b) { img.innerHTML = ''; img.appendChild(h('img', { src: URL.createObjectURL(b), alt: c.name })) } });
      var fin = h('input', { type: 'file', accept: 'image/*', class: 'hidden-file' });
      fin.addEventListener('change', function () { var f = fin.files[0]; if (!f) return; S.putBlob(P.id + ':thumb:' + c.n, f).then(function () { c.has = true; save(true).then(render); toast('Picture added to T0' + c.n + '.', 'ok') }) });
      grid.appendChild(h('div', { class: 'panel thumbcard' + (fav ? ' fav' : '') },
        h('div', { class: 'row', style: { flexWrap: 'nowrap', alignItems: 'flex-start' } }, h('span', { class: 'num' }, 'T0' + c.n), h('div', { style: { minWidth: 0, flex: 1 } }, h('h2', { style: { margin: 0 } }, c.name, fav ? h('span', { class: 't-ok', style: { fontSize: '12px', marginLeft: '8px', fontFamily: 'var(--f-sans)' } }, 'Favourite') : null), h('div', { class: 'sub', style: { margin: '2px 0 0', fontSize: '12px' } }, c.idea))),
        img,
        h('div', { style: { fontSize: '12px', minHeight: '18px' } }, c.text ? [h('span', { class: 'muted' }, 'Text: '), h('b', null, c.text), c.place ? h('span', { class: 'muted' }, ' · ' + c.place) : null] : h('span', { class: 'muted' }, 'No text on the picture')),
        h('div', { class: 'row', style: { gap: '6px' } },
          h('button', { class: 'btn small primary', title: 'The full image prompt: format, scene, style and text', onclick: function () { copyText(thumbImagePrompt(c), 'Image prompt T0' + c.n + ' is copied', 'Paste it in the image AI and set its aspect ratio to ' + F.ar + ' too.') } }, icon('copy'), 'Image prompt T0' + c.n),
          h('button', { class: 'btn small', onclick: function () { fin.click() } }, icon('image'), c.has ? 'Replace' : 'Add picture'), fin,
          fav ? null : h('button', { class: 'btn small', title: 'Make this the favourite', onclick: function () { T.fav = c.n; save(true).then(render) } }, icon('check'), 'Favourite?'),
          c.has ? h('button', { class: 'btn small', title: 'Download', 'aria-label': 'Download', onclick: function () { S.getBlob(P.id + ':thumb:' + c.n).then(function (b) { if (b) download(safeName(P.name) + ' - T0' + c.n + '.' + ((b.type.split('/')[1] || 'png').replace('jpeg', 'jpg')), b) }) } }, icon('download')) : null)));
    });
    pg.appendChild(h('div', { class: 'cols fill fitcols' }, h('div', { class: 'scrollbox', 'data-keep': 'thumbs-grid' }, grid), upCol));
    pg.appendChild(nextBar({ label: 'Watch & improve', go: 'export' }, null));
    return pg;
  }

  /* ================= stage 7: watch & export ================= */
  var WATCH = { on: false, t: 0, raf: 0, busy: false };
  /* upload package: Sonnet writes titles, description, tags, hashtags and a pinned comment as JSON; the app checks lengths and shows each piece with its own Copy button */
  function channelName() { try { return localStorage.getItem('studio.channel') || '' } catch (e) { return '' } }
  function uploadPrompt() {
    var plan = GK.plan(P), long = P.format === 'long', ch = channelName();
    return 'PROMPT U01 · UPLOAD PACKAGE · ' + (long ? 'YOUTUBE VIDEO' : 'YOUTUBE SHORT') + '\n' +
      'ROLE: you are the YouTube growth editor of a fast-growing ' + (long ? 'channel' : 'Shorts channel') + '. Write the words people see before they watch: titles, description, hashtags and tags. Goal: the most clicks and watch time WITHOUT misleading anyone (YouTube removes videos with misleading titles, tags or hashtags).\n\n' +
      'VIDEO: "' + (P.name || plan.title) + '" · ' + fmtLen(totalDur()) + (ch ? ' · channel: ' + ch : '') + '\n' +
      'SCRIPT:\n' + (P.script || '').trim() + '\n\n' +
      (long ? 'PARTS (for chapters):\n' + plan.parts.map(function (p) { return fmtT(p.start).replace(/\.\d$/, '') + ' ' + (p.title || 'Part ' + p.id) }).join('\n') + '\n\n' : '') +
      'TITLES (most important): write 6, each from a different angle: 1 a "why" curiosity gap, 2 the shocking number or fact, 3 a question, 4 the story hook (who + what happened), 5 a "this is how / the science" promise, 6 your free best.\n' +
      '- ' + (long ? '45 to 65 characters; the hook and the main search words in the first 45.' : '30 to 55 characters; the hook in the first 40 characters (the Shorts feed cuts the rest).') + '\n' +
      '- Use the words people would search (e.g. the main thing, the place, the condition) in plain language.\n' +
      '- Every promise must be paid off in the video. No fake shock, no words like "you won\'t believe".\n' +
      '- No "#Shorts" in the title (YouTube decides Shorts by length and shape; it wastes title space). At most 1 emoji, only at the end. No ALL-CAPS title (1 or 2 caps words are fine).\n' +
      'Pick the best one and say why in one line.\n\n' +
      'DESCRIPTION:\n' + (long ? '- Line 1 (under 150 characters): the hook with the main search words; it shows in search and under the title.\n- Then 3 to 5 short lines: what happens and why it matters, in plain words.\n- Then the chapters (from the parts above, 0:00 first).\n'
        : '- Line 1 (under 150 characters): the hook with the main search words; it shows in search and under the title.\n- Line 2 and 3: the true story in plain words and the question the video answers.\n') +
      (ch ? '- Last line: one subscribe line that names ' + ch + ' and what the channel gives.\n' : '- Last line: one subscribe line that says what the channel gives.\n') +
      '- Natural sentences only. No list of keywords, no repeated phrases (YouTube removes keyword stuffing).\n- Put the hashtags on the very last line.\n\n' +
      'HASHTAGS: 3 to 5, all about this video. The FIRST 3 appear above the title, so put the strongest topic first' + (long ? '' : ' and include #Shorts') + '. No unrelated trending hashtags.\n\n' +
      'TAGS: 10 to 15 (YouTube says tags matter little; they help with misspellings and other names for the topic): the exact topic, 2 or 3 other ways or misspellings people write it, the science or medical term, the broader topic' + (ch ? ', the channel name' : '') + '. All together under 450 characters.\n\n' +
      'PINNED COMMENT: one or two lines that ask a question viewers want to answer about THIS story (an opinion, a "did you know", or what to cover next).\n\n' +
      J.jsonRules() + '{"titles": [{"title": "", "angle": "why | number | question | story | science | free"}], "best": 1, "why_best": "one line", "description": "the full description with \\n between lines, hashtags on the last line", "hashtags": ["#..."], "tags": ["..."], "playlist": "a short series name this video belongs in (2 to 4 words, e.g. Medical Miracles); reuse the same name for videos of the same kind", "playlist_description": "2 or 3 sentences about the series this playlist holds, with its main search words (used when the playlist is first made)", "pinned_comment": "", "category": "Education or Science & Technology"' + (long ? ', "chapters": "0:00 ...\\n..."' : '') + '}';
  }
  function parsePack(text) {
    var a = text.indexOf('{'), b = text.lastIndexOf('}'), j = null;
    try { j = JSON.parse(text.slice(a, b + 1)) } catch (e) { return { err: 'The reply is not valid JSON. Ask Sonnet: "Send it again as ONE json code block, valid JSON, nothing else."' } }
    if (!j || !Array.isArray(j.titles) || !j.titles.length || !j.description) return { err: 'The reply has no "titles" list or no "description". Ask Sonnet to follow the JSON shape exactly.' };
    j.titles = j.titles.map(function (t) { return typeof t === 'string' ? { title: t, angle: '' } : t }).filter(function (t) { return t && t.title });
    j.hashtags = (j.hashtags || []).map(function (x) { x = String(x).trim().replace(/\s+/g, ''); return x.charAt(0) === '#' ? x : '#' + x });
    j.tags = (j.tags || []).map(function (x) { return String(x).trim() }).filter(Boolean);
    j.best = Math.max(1, Math.min(j.titles.length, +j.best || 1));
    j.playlist = String(j.playlist || '').trim().slice(0, 150);
    j.playlist_description = String(j.playlist_description || '').trim().slice(0, 5000);
    return { pack: j };
  }
  function packChecks(j) {
    var long = P.format === 'long', max = long ? 70 : 55, out = [];
    j.titles.forEach(function (t, i) { var n = t.title.length; if (n > 100) out.push(['bad', 'Title ' + (i + 1) + ' is ' + n + ' characters; YouTube allows 100.']); else if (n > max) out.push(['warn', 'Title ' + (i + 1) + ' is ' + n + ' characters; aim for ' + (long ? '65' : '55') + ' or less so it is not cut.']); if (/#shorts/i.test(t.title)) out.push(['warn', 'Title ' + (i + 1) + ' has #Shorts; it only wastes space.']) });
    var tl = j.tags.join(',').length; if (tl > 500) out.push(['bad', 'Tags are ' + tl + ' characters together; YouTube allows 500. Remove some.']);
    if (j.hashtags.length > 15) out.push(['bad', j.hashtags.length + ' hashtags; YouTube ignores more than 15. Keep 3 to 5.']); else if (j.hashtags.length > 5) out.push(['warn', j.hashtags.length + ' hashtags; 3 to 5 work best.']);
    if (j.description.length > 5000) out.push(['bad', 'The description is over 5,000 characters.']);
    return out;
  }
  /* ---------- send to YouTube: your channel, straight from the app ---------- */
  var YTBUSY = null, YTFILE = null;
  function ytGuide() {
    var steps = [
      ['Verify your channel (once)', 'Open studio.youtube.com, press Settings (bottom left) > Channel > Feature eligibility > Intermediate features > Verify phone number. This allows custom thumbnails and videos longer than 15 minutes.'],
      ['Open Google Cloud', 'Go to console.cloud.google.com and sign in with the SAME Google account as your channel. Accept the terms if it asks.'],
      ['Make a project', 'Top left, press the project picker > New project. Name it Nyenz Auto-Edit and press Create. Make sure it is picked at the top.'],
      ['Turn on YouTube', 'In the search bar type YouTube Data API v3, open it and press Enable.'],
      ['Sign-in screen', 'Search for Google Auth Platform (or OAuth consent screen) > Get started. App name: Nyenz Auto-Edit. Your email twice. Audience: External. Finish and Create.'],
      ['Add yourself as a tester', 'In Google Auth Platform > Audience > Test users > Add users: type your own Gmail and Save.'],
      ['Make the client ID', 'Google Auth Platform > Clients > Create client. Type: Web application. Under Authorized JavaScript origins press Add URI and type https://nyenz.github.io  then Create.'],
      ['Paste it here', 'Copy the Client ID (it ends with .apps.googleusercontent.com), paste it in the box in this card and press Connect. In the Google window pick your channel’s account. If it says "Google hasn’t verified this app", press Continue (it is your own app).']];
    modal({ title: 'Connect YouTube · one-time setup (about 10 minutes)', wide: true, body: h('div', { class: 'yt-guide' }, steps.map(function (st, i) { return h('div', { class: 'yt-step' }, h('span', { class: 'cm-n' }, String(i + 1)), h('div', null, h('b', null, st[0]), h('div', { class: 'muted' }, st[1]))) }),
      h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '8px' } }, 'The client ID is not a password: it only says which app is asking. Your Google password is typed only in Google’s own window. The app never keeps it.')), actions: [] });
  }
  /* ---------- the upload, step by step: each step is saved with its result, so nothing is hidden and a failed step can be retried alone ---------- */
  function ytFmt(d) { function p(n) { return (n < 10 ? '0' : '') + n } return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) }
  function ytWhen(txt) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})$/.exec(String(txt || '').trim());
    if (!m) return { ok: false, err: 'Type the time as YYYY-MM-DD HH:MM, e.g. ' + ytFmt(new Date(Date.now() + 864e5)).slice(0, 11) + '18:00, or press a quick button.' };
    var d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    if (isNaN(d) || d.getMonth() !== +m[2] - 1 || +m[4] > 23) return { ok: false, err: 'That date or time does not exist.' };
    if (d < Date.now() + 15 * 60e3) return { ok: false, err: 'Pick a time at least 15 minutes from now.' };
    return { ok: true, date: d, label: d.toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) };
  }
  var YTSTEPS = { video: 'Video uploaded', thumb: 'Thumbnail set', captions: 'Captions added', playlist: 'In the playlist', next: 'Watch next links', twin: 'Link from the other version', comment: 'First comment posted', process: 'YouTube finished processing' };
  function ytPlan(p, opt) {
    var tw = twinOf(p), L = [{ id: 'video' }];
    if (opt.thumb) L.push({ id: 'thumb' });
    if (opt.captions && p.timing && (p.timing.words || []).length) L.push({ id: 'captions' });
    if (opt.playlist) L.push({ id: 'playlist' });
    if (opt.next && (opt.playlist || (tw && tw.youtube))) L.push({ id: 'next' });
    if (tw && tw.youtube) L.push({ id: 'twin' });
    if (opt.comment && p.uploadPack && p.uploadPack.pinned_comment) L.push({ id: 'comment' });
    L.push({ id: 'process' });
    return L.map(function (x) { return { id: x.id, state: 'wait', msg: '' } });
  }
  function ytStep(p, id, state, msg) { var st = (p.youtube.steps || []).filter(function (x) { return x.id === id })[0]; if (!st) { st = { id: id }; p.youtube.steps.splice(p.youtube.steps.length - 1, 0, st) } st.state = state; st.msg = msg || ''; st.at = Date.now() }
  /* the description as sent: the package's words + chapters (long) + Watch next + sound credits */
  function ytDescription(p, links) {
    var UP = p.uploadPack, d = UP.description || '', crd = SD.credits(p);
    if (p.format === 'long' && UP.chapters && !/(^|\n)0:00\b/.test(d)) d += '\n\nChapters:\n' + String(UP.chapters).trim();
    if (links && links.length) d += '\n\n' + links.join('\n');
    if (crd.length) d += '\n\nSound effects:\n' + crd.join('\n');
    return d;
  }
  function ytLinks(p) {
    var y = p.youtube || {}, tw = twinOf(p), L = [];
    if (tw && tw.youtube) L.push((tw.format === 'long' ? '▶ Watch the full story: ' : '▶ Watch the short version: ') + 'https://youtu.be/' + tw.youtube.id);
    if (y.prev) L.push('◀ Previous video: ' + y.prev.title + ' https://youtu.be/' + y.prev.id);
    if (y.playlistId) L.push('☰ The whole series: https://www.youtube.com/playlist?list=' + y.playlistId);
    return L;
  }
  function ytFinish(p, opt, say) {
    var Y = window.YOUTUBE, y = p.youtube, UP = p.uploadPack, tw = twinOf(p), pid = p.id;
    function has(id) { return y.steps.some(function (x) { return x.id === id && x.state !== 'ok' && x.state !== 'skip' }) }
    function step(id, label, fn) { if (!has(id)) return Promise.resolve(); say(label); return Promise.resolve().then(fn).then(function (m) { ytStep(p, id, 'ok', m); return S.put(p) }, function (e) { ytStep(p, id, 'bad', e && e.status === 403 && (id === 'captions' || id === 'comment') ? 'Your sign-in does not allow ' + (id === 'captions' ? 'captions' : 'comments') + ' yet. Press Disconnect, then Connect, and allow everything in Google\u2019s window. Then press Retry failed.' : e && e.message || String(e)); return S.put(p) }) }
    return step('thumb', 'Setting the thumbnail…', function () { return S.getBlob(pid + ':thumb:' + opt.thumb).then(function (b) { if (!b) throw new Error('The thumbnail picture is missing in the app.'); return Y.thumbnail(y.id, b).then(function () { return 'T0' + opt.thumb + ' is the thumbnail.' }) }) })
      .then(function () { return step('captions', 'Adding the captions…', function () { var srt = Y.srt(p.timing.words); return Y.captions(y.id, srt, 'en').then(function () { return plural(srt.split('\n\n').filter(Boolean).length, 'caption line') + ', English.' }) }) })
      .then(function () { return step('playlist', 'Adding it to the playlist…', function () { Y.playlistName(opt.playlist); return Y.addToPlaylist(y.id, opt.playlist, opt.privacy === 'scheduled' ? 'public' : opt.privacy, UP.playlist === opt.playlist ? UP.playlist_description : '').then(function (pl) { y.playlist = pl.title; y.playlistId = pl.id; y.prev = pl.prev; return '"' + pl.title + '"' + (pl.made ? ' (new, with its description)' : '') + (pl.opened ? ', now public' : '') + (pl.described ? ', description added' : '') + '.' }) }) })
      .then(function () { return step('next', 'Adding Watch next links…', function () { var L = ytLinks(p); if (!L.length) return 'Nothing to link yet (first video of the series).'; return Y.editDescription(y.id, function () { return ytDescription(p, L) }).then(function () { return plural(L.length, 'link') + ': ' + L.map(function (x) { return x.split(':')[0].replace(/^\W+/, '') }).join(', ') + '.' }) }) })
      .then(function () { return step('twin', 'Linking from the other version…', function () { var back = (p.format === 'long' ? '▶ Watch the full story: ' : '▶ Watch the short version: ') + 'https://youtu.be/' + y.id; return Y.editDescription(tw.youtube.id, function (d) { if (d.indexOf(y.id) >= 0) return null; var i = d.indexOf('\n\nSound effects:'); return i >= 0 ? d.slice(0, i) + '\n\n' + back + d.slice(i) : d + '\n\n' + back }).then(function (ch) { return ch ? '"' + tw.name + '" now links here.' : 'It already linked here.' }) }) })
      .then(function () { return step('comment', 'Posting the first comment…', function () { var c = UP.pinned_comment + (tw && tw.youtube ? '\n\n' + (tw.format === 'long' ? 'Full story: ' : 'Short version: ') + 'https://youtu.be/' + tw.youtube.id : ''); return Y.comment(y.id, c).then(function () { return 'Posted. Pin it: open the video on your phone, tap the comment ⋮ > Pin.' }) }) })
      .then(function () { return ytCheck(p) });
  }
  /* asks YouTube where the video stands; keeps asking every 20 s for up to 20 minutes while the app is open */
  function ytCheck(p) {
    var Y = window.YOUTUBE, y = p.youtube; if (!y || !Y.ready()) return Promise.resolve();
    return Y.status(y.id).then(function (st) {
      var pub = st.publishAt ? new Date(st.publishAt).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
      y.live = { at: Date.now(), upload: st.upload, privacy: st.privacy, publishAt: st.publishAt || null };
      if (st.gone) ytStep(p, 'process', 'bad', 'YouTube no longer has this video (deleted?).');
      else if (st.upload === 'processed') ytStep(p, 'process', 'ok', 'Ready on YouTube · ' + (st.publishAt && st.privacy === 'private' ? 'goes public ' + pub : st.privacy) + '.');
      else if (st.upload === 'failed') ytStep(p, 'process', 'bad', 'YouTube could not process it (' + (st.failure || 'unknown reason') + '). Make the MP4 again and upload again.');
      else if (st.upload === 'rejected') ytStep(p, 'process', 'bad', 'YouTube rejected it: ' + (st.rejection || 'unknown reason') + (st.rejection === 'duplicate' ? ' (the same video is already on the channel).' : '.'));
      else ytStep(p, 'process', 'wait', 'Processing' + (st.left ? ', about ' + Math.max(1, Math.round(st.left / 60000)) + ' min left' : '') + '…');
      if (y.steps.some(function (x) { return x.id === 'thumb' && x.state === 'ok' }) && st.upload === 'processed' && !st.customThumb) ytStep(p, 'thumb', 'warn', 'Sent, but YouTube still shows a frame. Wait a minute and press Check again.');
      return S.put(p);
    }, function (e) { ytStep(p, 'process', 'wait', 'Could not ask YouTube: ' + e.message); return S.put(p) });
  }
  var YTWATCH = {};
  function ytWatch(p, repaint) {
    if (YTWATCH[p.id]) return; var t0 = Date.now();
    (function tick() {
      YTWATCH[p.id] = setTimeout(function () {
        var st = (p.youtube.steps || []).filter(function (x) { return x.id === 'process' })[0];
        if (!st || st.state !== 'wait' || Date.now() - t0 > 20 * 60e3 || !window.YOUTUBE.ready()) { delete YTWATCH[p.id]; return }
        ytCheck(p).then(function () { if (P === p && STAGE === 'thumbs') repaint(); tick() });
      }, 20000);
    })();
  }
  function ytReport(y, repaint) {
    var Y = window.YOUTUBE, p = P, nBad = y.steps.filter(function (x) { return x.state === 'bad' }).length, nWait = y.steps.filter(function (x) { return x.state === 'wait' }).length;
    var head = h('div', { class: 'row', style: { gap: '8px', marginBottom: '6px' } }, h('b', null, 'What happened'), h('span', { class: nBad ? 't-bad' : nWait ? 't-warn' : 't-ok' }, nBad ? plural(nBad, 'step') + ' failed' : nWait ? 'still working' : 'all done'), h('div', { class: 'grow' }),
      h('button', { class: 'btn small', disabled: Y.ready() ? null : true, title: Y.ready() ? 'Ask YouTube again' : 'Connect first', onclick: function () { ytCheck(p).then(repaint) } }, icon('redo'), 'Check again'),
      nBad ? h('button', { class: 'btn small primary', disabled: Y.ready() ? null : true, onclick: function (e) { var b = e.currentTarget; b.setAttribute('disabled', ''); b.textContent = 'Retrying…'; y.steps.forEach(function (x) { if (x.state === 'bad' && x.id !== 'video' && x.id !== 'process') x.state = 'wait' }); ytFinish(p, p.ytOpt, function () { }).then(function () { repaint(); ytWatch(p, repaint) }) } }, 'Retry failed') : null);
    var list = h('div', { class: 'yt-steps' }, y.steps.map(function (x) {
      return h('div', { class: 'yt-step2 ' + x.state }, h('span', { class: 'yt-dot' }, x.state === 'ok' ? icon('check') : x.state === 'bad' ? '!' : x.state === 'warn' ? '!' : ''), h('div', null, h('b', null, YTSTEPS[x.id] || x.id), x.msg ? h('div', { class: x.state === 'bad' ? 't-bad' : 'muted' }, x.msg) : null));
    }));
    var links = h('div', { class: 'row', style: { gap: '8px', marginTop: '8px' } },
      h('button', { class: 'btn small', onclick: function () { window.open(Y.link(y.id), '_blank', 'noopener') } }, 'Open the video'),
      y.playlistId ? h('button', { class: 'btn small', onclick: function () { window.open('https://www.youtube.com/playlist?list=' + y.playlistId, '_blank', 'noopener') } }, 'Open the playlist') : null,
      y.live && y.live.privacy === 'private' && !y.live.publishAt ? h('button', { class: 'btn small', disabled: Y.ready() ? null : true, onclick: function () { Y.goPublic(y.id).then(function () { y.privacy = 'public'; return ytCheck(p) }).then(function () { toast('It is public now.', 'ok'); repaint() }, function (e) { toast('Could not make it public: ' + e.message, 'bad', 9000) }) } }, 'Go public') : null);
    return h('div', { class: 'yt-report' }, head, list, links, Y.ready() ? null : h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '6px' } }, 'Connect again to check or retry (the sign-in lasts about an hour).'));
  }
  function ytSend(pr, v, opt, when, stat, onUp) {
    var Y = window.YOUTUBE, ch = Y.channel(), UP = pr.uploadPack, title = UP.titles[UP.best - 1].title, privacy = when ? 'private' : opt.privacy, plan0 = ytPlan(pr, opt), upped = false;
    var meta = Y.meta({ title: title, description: ytDescription(pr, null), tags: UP.tags, categoryId: Y.category(UP.category), privacy: privacy, publishAt: when && when.date, synthetic: opt.synthetic });
    return Y.upload(v, meta, function (f) { stat('Uploading the video: ' + Math.round(f * 100) + '%', f) }).then(function (r) {
      upped = true; pr.youtube = { id: r.id, at: Date.now(), privacy: when ? 'scheduled' : privacy, publishAt: when ? when.date.toISOString() : null, title: title, channel: ch.title, steps: plan0 };
      ytStep(pr, 'video', 'ok', 'Uploaded (' + (v.size / 1048576).toFixed(1) + ' MB).'); S.put(pr); YTBUSY = null; if (onUp) onUp();
      return ytFinish(pr, opt, function (m) { stat(m, 1) });
    }).then(function () {
      var nb = pr.youtube.steps.filter(function (x) { return x.state === 'bad' }).length;
      return { bad: nb, text: 'Uploaded to ' + ch.title + (when ? ', goes public ' + when.label : ' as ' + privacy) + '.' + (nb ? ' ' + plural(nb, 'step') + ' did not work: see the list and press Retry.' : ' Every step worked. YouTube is processing it; the list shows when it is ready.') };
    }, function (e) { throw new Error((upped ? 'Something went wrong after the upload: ' : 'Upload failed: ') + e.message + (upped ? ' The video is on YouTube; see the list below.' : ' Nothing was published.')) });
  }
  function ytOpt(p) { var UP = p.uploadPack || {}, o = p.ytOpt = p.ytOpt || { privacy: 'private', thumb: 0, synthetic: false }; if (o.captions == null) o.captions = true; if (o.comment == null) o.comment = true; if (o.next == null) o.next = true; if (o.playlist == null) o.playlist = UP.playlist || window.YOUTUBE.playlistName() || ''; return o }
  /* is this video ready to go up? says what is missing */
  function ytCan(p) {
    var UP = p.uploadPack, o = ytOpt(p), th = ((p.thumbs && p.thumbs.concepts) || []).filter(function (c) { return c.has }); if (!th.some(function (c) { return c.n === o.thumb })) o.thumb = th.length ? th[0].n : 0;
    return S.getBlob(p.id + ':video').then(function (v) {
      var need = [], bad = UP ? asP(p, function () { return packChecks(UP) }).filter(function (c) { return c[0] === 'bad' }) : [], when = o.privacy === 'scheduled' ? ytWhen(o.at) : null;
      if (!v || !v.blob) need.push('Make its MP4 first.'); else if (!sameVideo(p, v.key)) need.push('You changed it after the last MP4. Make the new one first.');
      if (!UP) need.push('Its upload package (title, description, tags) is missing.'); else if (bad.length) need.push(bad[0][1]); if (when && !when.ok) need.push(when.err);
      return { p: p, v: v && v.blob, opt: o, when: when, need: need, done: !!(p.youtube && p.youtube.id), title: UP ? UP.titles[UP.best - 1].title : '', thumb: o.thumb };
    });
  }
  function bothUploads() {
    var V = both(true), Y = window.YOUTUBE, close; if (V.length < 2) { toast('The ' + pairOf().format + ' video is not split into parts yet.', 'warn'); return } if (YTBUSY) { toast('An upload is running. Wait for it, or press Stop.', 'warn'); return }
    Promise.all(V.map(ytCan)).then(function (L) {
      var todo = L.filter(function (x) { return !x.need.length && !x.done });
      close = modal({ title: 'Upload both videos', body: h('div', null, L.map(function (x) {
        var ok = !x.need.length; return h('div', { class: 'fieldgroup vid-row' }, h('div', { class: 'vid-t' }, h('b', null, VN(x.p) + (x.title ? ' · ' + x.title : '')), x.done ? h('div', { class: 't-ok' }, 'Already on YouTube.') : ok ? h('div', { class: 't-ok' }, 'Ready · ' + (x.when ? 'goes public ' + x.when.label : x.opt.privacy) + ' · ' + (x.thumb ? 'thumbnail T0' + x.thumb : 'no thumbnail') + ' · ' + (x.v.size / 1048576).toFixed(1) + ' MB') : x.need.map(function (n) { return h('div', { class: 't-warn' }, n) }), x.done || !ok || x.thumb ? null : h('div', { class: 'muted', style: { fontSize: '12px' } }, 'YouTube will pick a frame as the thumbnail.')), x.done ? null : h('button', { class: 'btn', onclick: function () { close(); go(x.p.id + '/thumbs') } }, ok ? 'Change' : 'Open')) }),
        Y.ready() ? h('div', { class: 'muted', style: { fontSize: '12.5px' } }, 'The long goes first, so the short can link to it. Each keeps its own title, thumbnail and time.') : h('div', { class: 'warnline' }, 'First press Connect in "Send to YouTube" on this page.')),
        actions: [{ label: todo.length === 2 ? 'Upload both' : todo.length ? 'Upload the ' + todo[0].p.format + ' one' : 'Nothing to upload', primary: true, do: function () {
          if (!Y.ready()) { toast('Connect your YouTube channel first.', 'warn'); return false } if (!todo.length) return;
          BUSY = true; var say = function (x) { return function (m, f) { YTBUSY = { msg: VN(x.p) + ' · ' + m, f: f }; document.querySelectorAll('.ps-up').forEach(function (e) { e.textContent = YTBUSY.msg }) } }, bad = [];
          say(todo[0])('Starting\u2026', 0); render();
          todo.reduce(function (pr, x) { return pr.then(function () { return ytSend(x.p, x.v, x.opt, x.when, say(x), null).then(function (m) { toast(VN(x.p) + ': ' + m.text, m.bad ? 'warn' : 'ok', 12000); ytWatch(x.p, render) }, function (e) { bad.push(x); toast(VN(x.p) + ': ' + e.message, 'bad', 14000) }) }) }, Promise.resolve()).then(function () { YTBUSY = null; BUSY = false; if (STAGE === 'thumbs') render() });
        } }] });
    }).catch(function (e) { toast('Could not look at the two videos: ' + (e && e.message || e), 'bad', 9000) });
  }
  function ytCard(repaint) {
    var Y = window.YOUTUBE, UP = P.uploadPack, ch = Y.channel(), done = P.youtube, card = h('div', { class: 'card ws-card yt-card' });
    card.appendChild(h('div', { class: 'row', style: { gap: '8px' } }, h('h2', { class: 'ws-h2', style: { margin: 0 } }, 'Send to YouTube'), h('div', { class: 'grow' }), h('button', { class: 'btn small', onclick: ytGuide }, icon('spark'), 'How to set it up')));
    if (done) card.appendChild(h('div', { class: 'wr-from-audio' }, icon('check'), h('span', null, 'Uploaded ' + ago(done.at) + ' as ', h('b', null, done.privacy === 'scheduled' && done.publishAt ? 'scheduled for ' + new Date(done.publishAt).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : done.privacy), (done.playlist ? ' · in playlist "' + done.playlist + '"' : '') + '.')));
    if (done && done.steps && !Y.ready()) card.appendChild(ytReport(done, repaint));
    if (!Y.ready()) {
      var idIn = h('input', { class: 'input mono', placeholder: '1234567890-abc....apps.googleusercontent.com', value: Y.clientId(), 'aria-label': 'YouTube client ID', style: { height: '34px', flex: 1, minWidth: '0' } });
      var cBtn = h('button', { class: 'btn primary', onclick: function () {
        var v = idIn.value.trim(); if (!Y.validId(v)) { idIn.classList.remove('field-bad'); void idIn.offsetWidth; idIn.classList.add('field-bad'); toast('That is not a client ID. It looks like 1234567890-abc123.apps.googleusercontent.com. Press How to set it up.', 'warn', 8000); return }
        Y.clientId(v); cBtn.setAttribute('disabled', ''); cBtn.textContent = 'Waiting for Google…';
        Y.connect().then(function (c) { toast('Connected to ' + c.title + '.', 'ok'); repaint() }, function (e) { toast(e.message, 'bad', 10000); repaint() });
      } }, 'Connect');
      card.appendChild(h('p', { class: 'sub muted', style: { fontSize: '12.5px' } }, Y.clientId() ? 'Press Connect and pick your channel’s account in Google’s window. The sign-in lasts about an hour.' : 'Upload, thumbnail, tags and playlist in one press. First a one-time setup: press How to set it up.'));
      card.appendChild(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'nowrap' } }, idIn, cBtn));
      return card;
    }
    card.appendChild(h('div', { class: 'row yt-ch', style: { gap: '10px', margin: '4px 0 10px' } }, ch.thumb ? h('img', { src: ch.thumb, alt: '' }) : null, h('div', null, h('b', null, ch.title), h('div', { class: 'muted', style: { fontSize: '11.5px' } }, 'Connected')), h('div', { class: 'grow' }), h('button', { class: 'btn small', onclick: function () { Y.disconnect(); repaint() } }, 'Disconnect')));
    if (!UP) { card.appendChild(h('div', { class: 'warnline' }, 'First make the upload package above (title, description, tags). Then send it here.')); return card }
    var opt = ytOpt(P);
    var title = UP.titles[UP.best - 1].title;
    var plIn = h('input', { class: 'input', value: opt.playlist, placeholder: 'Playlist (made if new), e.g. Medical Miracles', style: { height: '34px' }, 'aria-label': 'Playlist' });
    plIn.addEventListener('input', function () { opt.playlist = plIn.value.trim(); save() });
    var vidLine = h('span', { class: 'muted', style: { fontSize: '12px' } }), file = h('input', { type: 'file', accept: 'video/mp4,video/webm,.mp4,.webm', class: 'hidden-file', 'aria-label': 'Pick the video file' });
    var picked = YTFILE && YTFILE.pid === P.id ? YTFILE.file : null;
    function vid() { return picked || (VIDS.pid === P.id && VIDS.full ? VIDS.full.blob : null) }
    function paintVid() { var v = vid(), old = v && !picked && !videoFresh('full'); vidLine.textContent = v ? (picked ? picked.name : VIDS.full.name) + ' · ' + (v.size / 1048576).toFixed(1) + ' MB' + (old ? ' · you changed the video after this was made; press Download video to make the new one' : '') : 'No video yet: press Download video at the top, or pick the file.'; vidLine.className = v && !old ? 't-ok' : 't-warn' }
    file.addEventListener('change', function () { picked = file.files[0] || null; YTFILE = picked ? { pid: P.id, file: picked } : null; paintVid() });
    paintVid();
    var thumbs = ((P.thumbs && P.thumbs.concepts) || []).filter(function (c) { return c.has });
    if (opt.thumb && !thumbs.some(function (c) { return c.n === opt.thumb })) opt.thumb = 0;
    if (!opt.thumb && thumbs.length) opt.thumb = thumbs[0].n;
    var tRow = h('div', null, h('div', { class: 'row', style: { gap: '8px' } }, thumbs.length ? thumbs.map(function (c) {
      var b = h('button', { class: 'yt-thumb' + (opt.thumb === c.n ? ' on' : ''), title: c.name, onclick: function () { opt.thumb = c.n; save(); repaint() } }, h('span', { class: 'mono' }, 'T0' + c.n));
      S.getBlob(P.id + ':thumb:' + c.n).then(function (bl) { if (bl) b.insertBefore(h('img', { src: URL.createObjectURL(bl), alt: c.name }), b.firstChild) }); return b;
    }) : h('span', { class: 'muted', style: { fontSize: '12px' } }, 'No thumbnail picture yet (add one on the left). YouTube will pick a frame.')),
      thumbs.length > 1 ? h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '4px' } }, 'YouTube lets apps send one thumbnail. Its own 3-thumbnail test (Test & compare) can only be started in Studio.') : null);
    var tw = twinOf(P), twY = tw && tw.youtube, words = (P.timing && P.timing.words) || [];
    var prog = h('div', { style: { display: YTBUSY ? '' : 'none', marginTop: '10px' } }, h('div', { class: 'status-line' }, YTBUSY ? YTBUSY.msg : ''), h('div', { class: 'progress' }, h('i', { style: { width: ((YTBUSY && YTBUSY.f) || 0) * 100 + '%' } })));
    var go1 = h('button', { class: 'btn primary', disabled: YTBUSY ? true : null, onclick: send }, icon('upload'), done ? 'Upload again' : 'Upload to ' + ch.title);
    var stop = h('button', { class: 'btn', style: { display: YTBUSY ? '' : 'none' }, onclick: function () { Y.cancel() } }, 'Stop');
    /* when it goes public: now, or at a time you type (YYYY-MM-DD HH:MM, your clock) */
    var whenIn = h('input', { class: 'input mono', placeholder: 'YYYY-MM-DD HH:MM', value: opt.at || '', style: { height: '32px', width: '170px' }, 'aria-label': 'Publish time' });
    var whenNote = h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '4px' } });
    function paintWhen() { var t = ytWhen(opt.at); whenIn.classList.toggle('field-bad', !!opt.at && !t.ok); whenNote.className = !opt.at || t.ok ? 'muted' : 't-bad'; whenNote.textContent = !opt.at ? '' : t.ok ? 'Goes public ' + t.label + '. Private until then.' : t.err }
    whenIn.addEventListener('input', function () { opt.at = whenIn.value.trim(); save(); paintWhen() });
    function quick(label, fn) { return h('button', { class: 'btn small', onclick: function () { var d = fn(); opt.at = ytFmt(d); whenIn.value = opt.at; opt.privacy = 'scheduled'; save(); repaint() } }, label) }
    var sched = opt.privacy === 'scheduled' ? h('div', { style: { marginTop: '8px' } }, h('div', { class: 'row', style: { gap: '6px' } }, whenIn,
      quick('Today 6 pm', function () { var d = new Date(); d.setHours(18, 0, 0, 0); if (d < Date.now() + 20 * 60e3) d.setDate(d.getDate() + 1); return d }),
      quick('Tomorrow 6 pm', function () { var d = new Date(); d.setDate(d.getDate() + 1); d.setHours(18, 0, 0, 0); return d }),
      quick('Tomorrow 8 am', function () { var d = new Date(); d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); return d })), whenNote) : null;
    paintWhen();
    var nCap = Y.srt(words).split('\n\n').filter(Boolean).length;
    function chk(key, label) { return h('label', { class: 'yt-chk' }, h('input', { type: 'checkbox', checked: opt[key] ? true : null, onchange: function (e) { opt[key] = e.target.checked; save() } }), h('span', null, label)) }
    card.appendChild(h('div', { class: 'yt-grid' },
      h('span', { class: 'label' }, 'Title'), h('div', { class: 'yt-v' }, h('b', null, title), h('span', { class: 'muted' }, ' · ' + title.length + ' characters · change it in Open package')),
      h('span', { class: 'label' }, 'Words'), h('div', { class: 'yt-v muted' }, UP.description.length + ' characters of description · ' + plural(UP.tags.length, 'tag') + ' · ' + UP.hashtags.join(' ') + (P.format === 'long' && UP.chapters ? ' · chapters' : '')),
      h('span', { class: 'label' }, 'Video'), h('div', { class: 'yt-v row', style: { gap: '8px' } }, vidLine, h('button', { class: 'btn small', onclick: function () { file.click() } }, 'Pick file'), file),
      h('span', { class: 'label' }, 'Thumbnail'), tRow,
      h('span', { class: 'label' }, 'Playlist'), h('div', null, plIn, UP.playlist_description && opt.playlist === UP.playlist ? h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '4px' } }, 'If it is new, it is made with its own description from the package.') : null),
      h('span', { class: 'label' }, 'Who sees it'), h('div', null, seg([{ id: 'private', label: 'Private' }, { id: 'unlisted', label: 'Unlisted' }, { id: 'public', label: 'Public' }, { id: 'scheduled', label: 'Scheduled' }], opt.privacy, function (v) { opt.privacy = v; save(); repaint() }),
        opt.privacy === 'scheduled' ? sched : h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '4px' } }, opt.privacy === 'private' ? 'Only you. Make it public later here (Go public) or pick Scheduled.' : opt.privacy === 'unlisted' ? 'Anyone with the link; not in search or on your channel page.' : 'Everyone, straight away.')),
      h('span', { class: 'label' }, 'Also'), h('div', { class: 'muted', style: { fontSize: '12px' } },
        chk('captions', words.length ? 'Captions file from your word timings (' + plural(nCap, 'line') + '): helps search and viewers who turn CC on' : 'Captions file (needs the timing from Script & audio)'),
        chk('next', 'Watch next links in the description: ' + (tw ? 'the ' + (tw.format === 'long' ? 'long' : 'short') + ' version' + (twY ? '' : ' (added when it is uploaded)') + ' and ' : '') + 'the previous video in the playlist'),
        chk('comment', UP.pinned_comment ? 'Post the first comment from the package (pin it with one tap; YouTube does not let apps pin)' : 'Post the first comment (the package has none)')),
      h('span', { class: 'label' }, 'Labels'), h('div', { class: 'muted', style: { fontSize: '12px' } }, h('label', { class: 'yt-chk' }, h('input', { type: 'checkbox', checked: opt.synthetic ? true : null, onchange: function (e) { opt.synthetic = e.target.checked; save() } }), h('span', null, 'Altered or synthetic content (only for realistic people or events that did not happen)')), h('div', null, 'Made for kids: No · Language: English · Category: ' + (/science|tech/i.test(UP.category || '') ? 'Science & Technology' : 'Education')))));
    card.appendChild(h('div', { class: 'row', style: { gap: '8px', marginTop: '12px' } }, go1, stop));
    card.appendChild(prog);
    if (done && done.steps) card.appendChild(ytReport(done, repaint));
    function stat(msg, f) { YTBUSY = { msg: msg, f: f }; prog.style.display = ''; prog.querySelector('.status-line').textContent = msg; prog.querySelector('.progress i').style.width = ((f || 0) * 100) + '%' }
    function send() {
      var v = vid(); if (!v) { toast('There is no video file yet. Press Download video at the top to make it, or Pick file.', 'warn', 7000); return }
      var bad = packChecks(UP).filter(function (c) { return c[0] === 'bad' }); if (bad.length) { toast('Fix the package first: ' + bad[0][1], 'bad', 9000); return }
      var when = opt.privacy === 'scheduled' ? ytWhen(opt.at) : null; if (when && !when.ok) { toast(when.err, 'warn', 8000); whenIn.focus(); return }
      function run() {
        BUSY = true; go1.setAttribute('disabled', ''); stop.style.display = ''; stat('Uploading the video…', 0); var pr = P;
        ytSend(pr, v, opt, when, stat, function () { stop.style.display = 'none' }).then(function (m) { YTBUSY = null; BUSY = false; repaint(); toast(m.text, m.bad ? 'warn' : 'ok', 12000); ytWatch(pr, repaint) })
          .catch(function (e) { YTBUSY = null; BUSY = false; repaint(); toast(e.message, 'bad', 12000) });
      }
      if (done) modal({ title: 'Upload again?', body: h('p', null, 'This video was already uploaded ' + ago(done.at) + '. Uploading again makes a second copy on your channel.'), actions: [{ label: 'Upload a second copy', primary: true, do: function () { run() } }] });
      else run();
    }
    return card;
  }
  function uploadCards(paintRight) {
    var body = { list: [], appendChild: function (el) { this.list.push(el) } };
      var chIn = h('input', { class: 'input', placeholder: 'Channel name (optional), e.g. NYENZ LEARN', value: channelName(), style: { height: '34px' } });
      chIn.addEventListener('input', function () { try { localStorage.setItem('studio.channel', chIn.value.trim()) } catch (e) { } });
      function pastePack() {
        var ta = h('textarea', { class: 'area', style: { minHeight: '220px' }, placeholder: 'Paste the whole Sonnet reply (the json code block).' });
        modal({ title: 'Paste the upload package', body: ta, actions: [{ label: 'Check and save', primary: true, do: function () { var r = parsePack(ta.value); if (r.err) { ta.classList.add('field-bad'); toast(r.err, 'warn', 9000); return false } P.uploadPack = r.pack; P.upload = ta.value; save(true).then(function () { paintRight(); packModal() }) } }] });
      }
      var UP = P.uploadPack, upChecks = UP ? packChecks(UP) : [];
      body.appendChild(h('div', { class: 'card ws-card' }, h('h2', { class: 'ws-h2' }, 'Upload package'), h('p', { class: 'sub muted', style: { fontSize: '12.5px' } }, 'Titles, description, tags, hashtags and a pinned comment, written for clicks without misleading.'),
        chIn,
        h('div', { class: 'row', style: { margin: '10px 0 0' } }, h('button', { class: 'btn', onclick: function () { copyText(uploadPrompt(), 'Upload prompt U01 is copied', 'Paste it in a new Sonnet chat (no file needed).') } }, icon('copy'), 'Copy prompt'),
          h('button', { class: 'btn' + (UP ? '' : ' primary'), onclick: pastePack }, icon('paste'), UP ? 'Replace' : 'Paste package'),
          UP ? h('button', { class: 'btn primary', onclick: packModal }, icon('spark'), 'Open package') : null),
        UP ? h('div', { style: { marginTop: '10px', fontSize: '12.5px' } }, h('div', null, h('span', { class: 'muted' }, 'Title: '), h('b', null, UP.titles[UP.best - 1].title)), h('div', { class: upChecks.some(function (c) { return c[0] === 'bad' }) ? 't-bad' : upChecks.length ? 't-warn' : 't-ok', style: { marginTop: '4px', fontSize: '12px' } }, upChecks.length ? plural(upChecks.length, 'thing') + ' to look at' : UP.titles.length + ' titles · ' + UP.tags.length + ' tags · ' + UP.hashtags.length + ' hashtags · all within YouTube’s limits')) : null));
      body.appendChild(ytCard(paintRight));
      return body.list;
  }
  function packModal() {
    var j = P.uploadPack; if (!j) return;
    var long = P.format === 'long', shut = null;
    function piece(label, text, note) { return h('div', { class: 'fieldgroup' }, h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, h('span', { class: 'label', style: { flex: 1, margin: 0 } }, label), note ? h('span', { class: 'muted', style: { fontSize: '11.5px' } }, note) : null, h('button', { class: 'btn small', onclick: function () { copyText(text, label + ' is copied', 'Paste it in YouTube Studio.') } }, icon('copy'), 'Copy')), h('div', { class: 'packtext' }, text)) }
    var titles = h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Titles (click one to use it)'), j.titles.map(function (t, i) {
      var on = j.best === i + 1, n = t.title.length, max = long ? 65 : 55;
      return h('div', { class: 'titlerow' + (on ? ' on' : ''), onclick: function () { j.best = i + 1; save(true); if (shut) shut(); packModal(); render() } },
        h('span', { class: 'num' }, String(i + 1)), h('div', { style: { flex: 1, minWidth: 0 } }, h('b', null, t.title), h('div', { class: 'muted', style: { fontSize: '11.5px' } }, (t.angle ? t.angle + ' · ' : '') + n + ' characters' + (on ? ' · in use' : ''))),
        h('span', { class: n > 100 ? 't-bad' : n > max ? 't-warn' : 't-ok', style: { fontSize: '11.5px' } }, n > max ? 'long' : 'good'),
        h('button', { class: 'btn small', onclick: function (e) { e.stopPropagation(); copyText(t.title, 'Title ' + (i + 1) + ' is copied', 'Paste it in YouTube Studio.') } }, icon('copy')));
    }), j.why_best ? h('div', { class: 'muted', style: { fontSize: '12px', marginTop: '6px' } }, 'Sonnet’s pick: ' + j.why_best) : null);
    var checks = packChecks(j);
    shut = modal({ title: 'Upload package · ' + (P.name || ''), body: h('div', { class: 'packbody' },
      checks.length ? h('div', { class: 'warnline' }, checks.map(function (c) { return h('div', { class: c[0] === 'bad' ? 't-bad' : 't-warn' }, c[1]) })) : h('div', { class: 't-ok', style: { fontSize: '12.5px', marginBottom: '8px' } }, 'Lengths and counts are within YouTube’s limits.'),
      titles,
      piece('Description', j.description, j.description.length + ' characters'),
      piece('Tags', j.tags.join(', '), j.tags.length + ' tags · ' + j.tags.join(',').length + ' / 500 characters'),
      piece('Hashtags', j.hashtags.join(' '), j.hashtags.length + ' · the first 3 show above the title'),
      piece('Pinned comment', j.pinned_comment || ''),
      j.playlist ? piece('Playlist', j.playlist + (j.playlist_description ? '\n\n' + j.playlist_description : '')) : null,
      j.chapters ? piece('Chapters', j.chapters) : null,
      h('div', { class: 'muted', style: { fontSize: '12px' } }, 'Category: ' + (j.category || 'Education') + ' · Audience: not made for kids (comments stay on) · A captions file is sent from your word timings.')),
      actions: [{ label: 'Copy title + description', primary: true, do: function () { copyText(j.titles[j.best - 1].title + '\n\n' + j.description, 'Title and description are copied'); return false } }] });
  }
  /* ================= 7. Watch & improve ================= */
  var LASTWSTAB = '';
  var WSS = { tab: 'improve', copy: false, cmSel: null, types: ['logic'], shot: 'dive', scope: 'here', focus: 0, notes: {}, ticks: {}, loop: false, checksOpen: false, part: null };
  var WSA = { key: '', parts: {}, done: 0, total: 0, run: null, onStep: null };
  var WSKEY = null;
  function ensureWS() { if (!P.workshop || typeof P.workshop !== 'object') P.workshop = { n: 0, items: [], review: null }; if (!Array.isArray(P.workshop.items)) P.workshop.items = []; P.workshop.n = P.workshop.n || P.workshop.items.length; return P.workshop }
  function codeOf(id) { var b = J.blocks(P).parts.filter(function (x) { return x.id === id })[0]; return b ? b.code : '' }
  function blocksWith(id, code) { var b = J.blocks(P); b.parts = b.parts.filter(function (x) { return x.id !== id }).concat([{ id: id, code: code }]); return b }
  function tagS(id) { return 'S' + (id < 10 ? '0' : '') + id }
  function tagI(n) { return 'I' + (n < 10 ? '0' : '') + n }
  function issueKey(x) { return x.part + '@' + x.key }
  function ticked(x) { var k = issueKey(x); return k in WSS.ticks ? WSS.ticks[k] : x.level !== 'info' }
  function partIssues(id) { var a = WSA.key === MASTER.key ? WSA.parts[id] : null; return (a ? a.issues : []).concat(WS.reviewIssues(P).filter(function (x) { return x.part === id })) }
  function allIssues() { var o = []; GK.plan(P).parts.forEach(function (p) { o = o.concat(partIssues(p.id)) }); return o }
  function lastWaiting(id) { return P.workshop.items.filter(function (i) { return i.part === id && i.status === 'waiting' }).pop() || null }
  /* look at every built part once per version of the project (frames, checks, camera, faces, frozen moments) */
  function analyseAll() {
    var key = MASTER.key, M = MASTER; if (inkOn()) { WSA.key = key; WSA.parts = {}; WSA.total = WSA.done = 0; return Promise.resolve() }
    if (WSA.key === key && WSA.run) return WSA.run;
    var built = ((M.info && M.info.built) || []).map(function (b) { return b.id });
    WSA.key = key; WSA.parts = {}; WSA.done = 0; WSA.total = built.length;
    WSA.run = built.reduce(function (pr, id) {
      return pr.then(function () { if (WSA.key !== key || !M.host) return; return WS.analyse(P, M.host, M.info, id, codeOf(id)).then(function (r) { if (WSA.key !== key) return; WSA.parts[id] = r; WSA.done++; if (WSA.onStep) WSA.onStep() }) });
    }, Promise.resolve()).catch(function () { });
    return WSA.run;
  }
  function moment() {
    var plan = GK.plan(P), t = WSS.focus, p = plan.parts.filter(function (x) { return t >= x.start && t < x.end })[0] || plan.parts[plan.parts.length - 1];
    if (!p) return null;
    var len = p.end - p.start, loc = Math.max(0, Math.min(len, t - p.start));
    if (WSS.scope === 'whole') return { part: p, a: 0, b: +len.toFixed(2), whole: true };
    var b = Math.min(len, Math.max(loc - 1.5, 0) + 3), a = Math.max(0, b - 3);
    return { part: p, a: +a.toFixed(2), b: +b.toFixed(2), whole: false };
  }
  function wsSec(label, body, extra) { return h('div', { class: 'ws-sec' }, h('div', { class: 'ws-k' }, h('span', null, label), extra ? h('span', { class: 'muted' }, extra) : null), body) }

  function exportPage() {
    var nt = needTiming(); if (nt) return h('div', { class: 'page' }, pageHead(6, 'Watch & improve', 'The finished video.'), nt);
    ensureJobs(); ensureWS();
    var plan = GK.plan(P), wide = P.format === 'long', dur = totalDur(), WSD = P.workshop;
    if (!(WSS.focus >= 0 && WSS.focus < dur)) WSS.focus = 0;
    if (WSS.pid !== P.id) { WSS.pid = P.id; WSS.focus = 0; WSS.notes = {}; WSS.ticks = {}; WATCH.t = 0 }
    WATCH.rate = WATCH.rate || 1;
    var pg = h('div', { class: 'page fit ws-page' }, pageHead(6, 'Watch & improve', inkOn() ? 'Watch the video, say what should change in a part, then make the MP4.' : 'Watch the video, pick what to make better, send it to Sonnet, then compare before and after.',
      h('button', { class: 'btn', onclick: fileForModel }, icon('download'), inkOn() ? 'Film page' : 'Project file'), videoBtn()), videoLine(), pairStrip(pairOf() ? h('button', { class: 'btn primary', onclick: bothVideos }, icon('film'), 'Make both videos') : null));
    if (linkOf() === 'both' && P.format === 'short' && !VJOB) setTimeout(function () { if (STAGE === 'export') (LIBLIST === null ? loadLib() : Promise.resolve()).then(bringSounds) }, 400);

    /* ---------- the player ---------- */
    var stage = h('canvas', { class: 'ws-stage', width: wide ? 960 : 540, height: wide ? 540 : 960 });
    var status = h('div', { class: 'muted ws-status' }, 'Loading the project file…');
    var tm = h('span', { class: 'time' }), where = h('span', { class: 'where' });
    var pbtn = h('button', { class: 'btn round primary', 'aria-label': 'Play', title: 'Play or pause (Space)', onclick: toggle }, icon('play'));
    var loopBtn = h('button', { class: 'btn round' + (WSS.loop ? ' on' : ''), 'aria-label': 'Loop', title: 'Loop the moment (L)', onclick: toggleLoop }, icon('loop'));
    var rateBox = h('span', { class: 'ws-rate' });
    function paintRate() { rateBox.innerHTML = ''; rateBox.appendChild(seg([{ id: '0.5', label: '0.5x' }, { id: '1', label: '1x' }], String(WATCH.rate), function (v) { var was = WATCH.on; if (was) stopWatch(true); WATCH.rate = +v; paintRate(); if (was) startWatch() })); rateBox.title = WATCH.rate === 1 ? 'Normal speed, with sound' : 'Half speed, no sound' }
    paintRate();
    var player = h('div', { class: 'player ws-controls' }, pbtn,
      h('button', { class: 'btn round', 'aria-label': 'Stop', title: 'Stop and go to the start', onclick: function () { stopWatch(true); seek(0) } }, icon('stop')),
      h('button', { class: 'btn round', 'aria-label': 'One frame back', title: 'One frame back (←), one second with Shift', onclick: function () { step(-1 / 30) } }, icon('prev')),
      h('button', { class: 'btn round', 'aria-label': 'One frame forward', title: 'One frame forward (→), one second with Shift', onclick: function () { step(1 / 30) } }, icon('next')),
      tm, h('div', { class: 'grow' }), rateBox, loopBtn, where);
    var cells = plan.parts.map(function (p) {
      var cv = h('canvas', { width: 9, height: 16 });
      var c = h('button', { class: 'ws-cell', style: { flexGrow: String(Math.max(.2, p.end - p.start)) }, title: tagS(p.id) + (p.title ? ' · ' + p.title : ''), onclick: function (e) { var r = c.getBoundingClientRect(); seek(p.start + Math.max(0, Math.min(.999, (e.clientX - r.left) / r.width)) * (p.end - p.start)) } }, cv, h('span', { class: 'lb mono' }, tagS(p.id)));
      c._cv = cv; c._p = p; return c;
    });
    var marks = h('div', { class: 'ws-marks' }), head = h('i', { class: 'ws-head' }), band = h('i', { class: 'ws-band' });
    var strip = h('div', { class: 'ws-strip' }, h('div', { class: 'ws-cells' }, cells), band, marks, head);
    var wordsEl = h('div', { class: 'ws-words scroller' });   // a clipped ticker strip (like the timeline)
    var left = h('div', { class: 'panel ws-left' }, h('div', { class: 'ws-screen' }, stage), status, player, strip, wordsEl);

    function partAt(t) { return plan.parts.filter(function (x) { return t >= x.start && t < x.end })[0] || null }
    var WORDS = (P.timing && P.timing.words) || [], lastWi = -2;
    function paintWords(t) {
      var lo = 0, hi = WORDS.length - 1, wi = -1;
      while (lo <= hi) { var mid = (lo + hi) >> 1; if (WORDS[mid][1] <= t + .02) { wi = mid; lo = mid + 1 } else hi = mid - 1 }
      var on = wi >= 0 && t <= WORDS[wi][2] + .25, k = wi + (on ? 'on' : '');
      if (k === lastWi) return; lastWi = k; wordsEl.innerHTML = '';
      for (var i = Math.max(0, wi - 5); i < Math.min(WORDS.length, wi + 10); i++) wordsEl.appendChild(h('span', { class: i === wi && on ? 'on' : i <= wi ? 'past' : '' }, WORDS[i][0]));
    }
    function paint() {
      var t = WATCH.t, p = partAt(t);
      tm.textContent = fmtT(t) + ' / ' + fmtT(dur); head.style.left = (dur ? t / dur * 100 : 0) + '%';
      where.textContent = p ? tagS(p.id) + ' · ' + (t - p.start).toFixed(1) + ' s' : '';
      cells.forEach(function (c) { c.classList.toggle('cur', c._p === p) });
      paintWords(t);
    }
    function paintBand() { var m = moment(); if (!m || !dur) { band.style.display = 'none'; return } band.style.display = ''; band.style.left = ((m.part.start + m.a) / dur * 100) + '%'; band.style.width = ((m.b - m.a) / dur * 100) + '%' }
    function paintStrip() {
      cells.forEach(function (c) {
        var a = WSA.key === MASTER.key ? WSA.parts[c._p.id] : null, f = a && a.frames[Math.floor(a.frames.length / 2)];
        if (f && f.c && !c._done) { c._cv.width = f.c.width; c._cv.height = f.c.height; c._cv.getContext('2d').drawImage(f.c, 0, 0); c._done = true }
        var L = partIssues(c._p.id).map(function (x) { return x.level });
        c.classList.toggle('bad', L.indexOf('bad') >= 0); c.classList.toggle('warn', L.indexOf('bad') < 0 && L.indexOf('warn') >= 0);
      });
      marks.innerHTML = '';
      allIssues().forEach(function (x) {
        if (x.t == null || !dur) return; var p = plan.parts.filter(function (q) { return q.id === x.part })[0]; if (!p) return;
        marks.appendChild(h('button', { class: 'ws-mark ' + x.level, style: { left: ((p.start + x.t) / dur * 100) + '%' }, title: tagS(x.part) + ' at ' + x.t.toFixed(1) + ' s: ' + x.title, onclick: function (e) { e.stopPropagation(); seek(p.start + x.t); WSS.tab = 'improve'; paintRight() } }));
      });
    }
    var posterDone = false;
    function drawAt(t) {
      paint();
      if (!MASTER.host || WATCH.busy) return Promise.resolve();
      WATCH.busy = true;
      return MASTER.host.ask({ cmd: 'frame', t: t }).then(function (svg) { if (!svg || typeof svg !== 'string') return; return GK.raster(svg, stage.width, stage.height).then(function (c) { stage.getContext('2d').drawImage(c, 0, 0) }) }).catch(function () { }).then(function () { WATCH.busy = false });
    }
    /* the first picture shows at once; when the video opens on black (a fade in), show a moment a little later instead */
    function poster() {
      if (posterDone) return; posterDone = true;
      return drawAt(WATCH.t).then(function () {
        if (WATCH.t > .05 || WATCH.on) return;
        var d = stage.getContext('2d').getImageData(0, 0, stage.width, stage.height).data, s = 0; for (var i = 0; i < d.length; i += 4000) s += d[i] + d[i + 1] + d[i + 2];
        if (s > 400 || !MASTER.host) return;
        var p0 = plan.parts[0], tt = Math.min(dur - .1, (p0 ? p0.start : 0) + 1.2);
        return MASTER.host.ask({ cmd: 'frame', t: tt }).then(function (svg) { if (typeof svg === 'string' && !WATCH.on && WATCH.t < .05) return GK.raster(svg, stage.width, stage.height).then(function (c) { stage.getContext('2d').drawImage(c, 0, 0) }) }).catch(function () { });
      });
    }
    function setP(on) { pbtn.innerHTML = ''; pbtn.appendChild(icon(on ? 'pause' : 'play')); pbtn.setAttribute('aria-label', on ? 'Pause' : 'Play') }
    function clockNow() { return WATCH.rate === 1 ? SD.now() : WATCH.t0 + (performance.now() - WATCH.p0) / 1000 * WATCH.rate }
    function loopRange() { if (!WSS.loop) return null; var m = moment(); return m ? [m.part.start + m.a, m.part.start + m.b] : null }
    function startWatch() {
      stopAudio();
      var L = loopRange(); if (L && (WATCH.t < L[0] - .01 || WATCH.t >= L[1] - .05)) WATCH.t = L[0];
      if (WATCH.t >= dur - .1) WATCH.t = 0;
      function go2() { WATCH.on = true; setP(true); WATCH.raf = requestAnimationFrame(loop) }
      if (WATCH.rate === 1) soundBlobs().then(function (b) { return SD.play(P, WATCH.t, dur, b) }).then(go2);
      else { SD.stop(); WATCH.t0 = WATCH.t; WATCH.p0 = performance.now(); go2() }
    }
    function stopWatch(keepFocus) {
      if (WATCH.on) { var n = clockNow(); if (n != null) WATCH.t = Math.max(0, Math.min(n, dur - .02)) }
      SD.stop(); WATCH.on = false; cancelAnimationFrame(WATCH.raf); setP(false);
      if (!keepFocus) setFocus(WATCH.t);
    }
    function loop() {
      if (!stage.isConnected) { SD.stop(); WATCH.on = false; return }
      var n = clockNow();
      if (n != null) {
        var L = loopRange();
        if (L && n >= L[1]) { SD.stop(); WATCH.on = false; WATCH.t = L[0]; startWatch(); return }
        if (n >= dur) { WATCH.t = dur - .02; stopWatch(); drawAt(WATCH.t); return }
        WATCH.t = n; drawAt(n);
      }
      WATCH.raf = requestAnimationFrame(loop);
    }
    function toggle() { if (WATCH.on) stopWatch(); else startWatch() }
    function seek(t) { t = Math.max(0, Math.min(dur - .02, t)); var was = WATCH.on; if (was) stopWatch(true); WATCH.t = t; setFocus(t); if (was) startWatch(); else drawAt(t) }
    function step(d) { seek(WATCH.t + d) }
    function toggleLoop() { WSS.loop = !WSS.loop; loopBtn.classList.toggle('on', WSS.loop); toast(WSS.loop ? 'Loop on: the moment plays again and again. Press L to stop.' : 'Loop off.', 'ok', 2500) }
    function setFocus(t) {
      var before = moment(); WSS.focus = t; var now = moment();
      paintBand();
      if (WSS.tab === 'improve' && (!before || !now || before.part.id !== now.part.id || before.a !== now.a || before.b !== now.b)) paintRight();
    }
    WSKEY = function (e) {
      if (!stage.isConnected) return false;
      if (e.code === 'Space') { e.preventDefault(); toggle(); return true }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step((e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 1 : 1 / 30)); return true }
      if (e.key === 'l' || e.key === 'L') { toggleLoop(); return true }
      if (e.key === 'Home') { seek(0); return true }
      return false;
    };

    /* ---------- the right side: Improve · Issues · Changes · Export · Upload ---------- */
    var tabBar = h('div', { class: 'ws-tabs' }), body = h('div', { class: 'scrollbox ws-body' }), foot = h('div', { class: 'ws-foot' });
    var right = h('div', { class: 'panel ws-right' }, tabBar, body, foot);
    /* paint the tabs even when no part is built yet (the player never moves then), so Export and Upload can always be reached */
    setTimeout(function () { if (body.isConnected && !tabBar.children.length) paintRight() }, 0);
    function tabList() {
      if (inkOn()) return [{ id: 'improve', label: 'Improve' }, { id: 'export', label: 'Export' }];
      var n = allIssues().filter(function (x) { return x.level !== 'info' }).length;
      return [{ id: 'improve', label: 'Improve' }, { id: 'issues', label: 'Issues', count: String(n) }, { id: 'changes', label: 'Changes', count: WSD.items.length ? String(WSD.items.length) : null }, { id: 'export', label: 'Export' }];
    }
    function paintTabs() { tabBar.innerHTML = ''; tabBar.appendChild(tabs(tabList(), WSS.tab, function (t) { WSS.tab = t; paintRight() })) }
    function paintRight() {
      if (!body.isConnected && body.parentNode) return;
      var keepTop = body.scrollTop; paintTabs(); body.innerHTML = ''; foot.innerHTML = ''; foot.style.display = '';
      if (WSS.tab === 'upload') WSS.tab = 'export'; if (inkOn() && WSS.tab !== 'export') WSS.tab = 'improve';
      ({ improve: improveTab, issues: issuesTab, changes: changesTab, export: exportTab, upload: uploadTab })[WSS.tab]();
      if (!foot.children.length) foot.style.display = 'none';
      if (WSS.tab === LASTWSTAB) body.scrollTop = keepTop; LASTWSTAB = WSS.tab; // no jump to the top after a copy or a paste
    }
    function issueRow(x, withPart) {
      var p = plan.parts.filter(function (q) { return q.id === x.part })[0];
      var box = h('button', { class: 'ws-tick' + (ticked(x) ? ' on' : ''), 'aria-pressed': String(ticked(x)), 'aria-label': 'Tick', onclick: function () { WSS.ticks[issueKey(x)] = !ticked(x); paintRight() } }, icon('check'));
      return h('div', { class: 'ws-issue ' + x.level }, box,
        h('div', { class: 'ws-it' },
          h('div', { class: 'ws-ih' }, withPart ? h('span', { class: 'mono muted' }, tagS(x.part)) : null, h('b', null, x.title)),
          h('div', { class: 'ws-im' }, h('span', { class: x.level === 'bad' ? 't-bad' : x.level === 'warn' ? 't-warn' : 't-info' }, WS.LEVEL[x.level]), ' · ' + (WS.type(x.type) || {}).label + (x.source ? ' · ' + x.source : '') + (x.t != null ? ' · ' : ''),
            x.t != null && p ? h('button', { class: 'linkbtn', onclick: function () { seek(p.start + x.t) } }, 'at ' + x.t.toFixed(1) + ' s') : null),
          h('div', { class: 'ws-id muted' }, x.detail)));
    }
    function kindChips() {
      return h('div', { class: 'ws-types' }, WS.TYPES.map(function (t) {
        var on = WSS.types.indexOf(t.id) >= 0;
        return h('button', { class: 'chip toggle' + (on ? ' on' : ''), title: t.hint, 'aria-pressed': String(on), onclick: function () { var i = WSS.types.indexOf(t.id); if (i >= 0) WSS.types.splice(i, 1); else WSS.types.push(t.id); paintRight() } }, h('span', { class: 'tick' }, icon('check')), h('span', null, t.label));
      }));
    }
    function modeSwitch() { return h('div', { class: 'row ws-mode' }, seg([{ id: 'one', label: 'One moment' }, { id: 'copy', label: 'Copy mode' }], WSS.copy ? 'copy' : 'one', function (v) { WSS.copy = v === 'copy'; paintRight() }), h('span', { class: 'muted' }, WSS.copy ? 'Every part in one list: copy, paste, compare.' : 'The part at the playhead.')) }
    /* copy mode: one calm list of every part; the row you work on stays where it is */
    function improveCopy() {
      var built = (MASTER.info && MASTER.info.built || []).map(function (b) { return b.id });
      body.appendChild(wsSec('What to improve (for every prompt)', kindChips()));
      body.appendChild(h('div', { class: 'cm-line' }, h('span', { class: 'cm-n' }, '1'), ' Tick problems or write a note (One moment) or pick kinds above  ', h('span', { class: 'cm-n' }, '2'), ' Copy  ', h('span', { class: 'cm-n' }, '3'), ' Paste the reply  ', h('span', { class: 'cm-n' }, '4'), ' Compare before and after, keep the better one'));
      var list = h('div', { class: 'ws-cm' }), todo = 0;
      plan.parts.forEach(function (p) {
        var its = WSD.items.filter(function (i) { return i.part === p.id }), it = its[its.length - 1], isB = built.indexOf(p.id) >= 0;
        var nT = partIssues(p.id).filter(ticked).length, note = (WSS.notes[p.id] || '').trim(), sel = WSS.cmSel === p.id;
        var mm = { part: p, a: 0, b: Math.max(.1, p.end - p.start), whole: true };
        var stt = !it ? (nT || note ? ['t-warn', 'Ready to copy'] : ['muted', 'Nothing asked yet']) : it.status === 'waiting' ? (it.reply ? ['t-warn', 'Reply in · compare it'] : ['t-warn', 'Waiting for the reply to ' + it.id]) : it.status === 'checked' ? ['t-warn', 'Compared · pick the better one'] : it.status === 'kept' ? ['t-ok', it.id + ': new version kept'] : it.status === 'dropped' ? ['muted', it.id + ': old version kept'] : ['muted', it.id + ' undone'];
        if (stt[0] === 't-warn') todo++;
        var acts = [];
        if (!isB) acts.push(h('span', { class: 'muted' }, 'not built yet'));
        else if (it && it.status === 'waiting' && !it.reply) { acts.push(h('button', { class: 'btn small primary', onclick: function (e) { e.stopPropagation(); WSS.cmSel = p.id; pasteImprove(it) } }, icon('paste'), 'Paste ' + it.id)); acts.push(h('button', { class: 'btn small', onclick: function (e) { e.stopPropagation(); WSS.cmSel = p.id; copyImprove(mm, note) } }, icon('copy'), 'Copy again')) }
        else if (it && (it.status === 'checked' || (it.status === 'waiting' && it.reply))) acts.push(h('button', { class: 'btn small primary', onclick: function (e) { e.stopPropagation(); WSS.cmSel = p.id; runCompare(it) } }, icon('spark'), 'Compare'));
        else acts.push(h('button', { class: 'btn small' + (nT || note ? ' primary' : ''), onclick: function (e) { e.stopPropagation(); WSS.cmSel = p.id; copyImprove(mm, note) } }, icon('copy'), 'Copy ' + (it ? tagI(WSD.n + 1) : 'prompt')));
        acts.push(h('button', { class: 'btn small', title: 'Watch this part', 'aria-label': 'Watch ' + tagS(p.id), onclick: function (e) { e.stopPropagation(); WSS.cmSel = p.id; seek(p.start + .05); paintRight() } }, icon('play')));
        list.appendChild(h('div', { class: 'ws-cmr' + (sel ? ' on' : ''), onclick: function () { WSS.cmSel = p.id; paintRight() } },
          h('span', { class: 'num mono' }, tagS(p.id)),
          h('div', { class: 'ws-cmt' }, h('b', null, p.title || 'Part ' + p.id), h('div', { class: 'muted' }, (nT ? plural(nT, 'problem') + ' ticked' : 'no problems ticked') + (note ? ' · your note' : '') + (its.length > 1 ? ' · ' + its.length + ' rounds' : ''))),
          h('span', { class: stt[0] + ' ws-cms' }, stt[1]), h('div', { class: 'row ws-cma' }, acts)));
      });
      body.appendChild(wsSec('Parts', list, todo ? todo + ' to do' : 'nothing waiting'));
    }
    /* Living Ink: say what should change, copy one prompt, paste the reply. The checks and Undo are the same as on The film form */
    function inkImprove() {
      var m = moment(); if (!m) { body.appendChild(h('p', { class: 'muted' }, 'This video has no parts yet.')); return }
      var p = m.part, g = window.INK.groups(P).filter(function (x) { return x.parts.some(function (q) { return q.id === p.id }) })[0], pr = (((window.INK.data(P).forms[g.id] || {}).problems) || []).filter(function (q) { return q.part === p.id });
      body.appendChild(h('div', { class: 'ws-moment' }, h('div', { class: 'ws-mh' }, h('span', { class: 'num mono' }, tagS(p.id)), h('div', { style: { minWidth: 0, flex: 1 } }, h('b', null, p.title || 'Part ' + p.id), h('div', { class: 'muted mono', style: { fontSize: '11.5px' } }, fmtT(p.start) + ' – ' + fmtT(p.end)))), h('div', { class: 'ws-quote' }, '“' + p.text + '”')));
      body.appendChild(wsSec('Found in ' + tagS(p.id), h('div', { class: 'ws-issues' }, pr.length ? pr.map(function (q) { return h('div', { class: 'ws-issue ' + (q.level === 'FIX' ? 'bad' : 'warn') }, h('div', { class: 'ws-it' }, h('div', { class: 'ws-ih' }, h('b', null, q.where)), h('div', { class: 'ws-id muted' }, q.msg))) }) : h('div', { class: 't-ok', style: { fontSize: '12.5px' } }, 'Nothing found in this part.'))));
      if (window.INK.data(P).scenes[p.id]) body.appendChild(wsSec('Things and people in ' + tagS(p.id), window.INKUI.thingRows(UI, P, p.id), 'make one look more real'));
      foot.appendChild(h('button', { class: 'btn primary', onclick: function () { stopWatch(true); window.INKUI.change(UI, P, g, p) } }, icon('spark'), 'Change ' + tagS(p.id)));
      if (window.INK.data(P).old.length) foot.appendChild(h('button', { class: 'btn', onclick: function () { stopWatch(true); window.INKUI.undo(UI, P) } }, icon('undo'), 'Undo last change'));
    }
    function improveTab() {
      if (inkOn()) return inkImprove();
      body.appendChild(modeSwitch());
      if (WSS.copy) return improveCopy();
      var m = moment(); if (!m) { body.appendChild(h('p', { class: 'muted' }, 'This video has no parts yet.')); return }
      var p = m.part, built = MASTER.info && (MASTER.info.built || []).some(function (b) { return b.id === p.id });
      body.appendChild(h('div', { class: 'ws-moment' },
        h('div', { class: 'ws-mh' }, h('span', { class: 'num mono' }, tagS(p.id)),
          h('div', { style: { minWidth: 0, flex: 1 } }, h('b', null, p.title || 'Part ' + p.id), h('div', { class: 'muted mono', style: { fontSize: '11.5px' } }, fmtT(p.start + m.a) + ' – ' + fmtT(p.start + m.b) + (m.whole ? ' · whole part' : ' · 3 s around the playhead'))),
          seg([{ id: 'here', label: 'Around here' }, { id: 'whole', label: 'Whole part' }], WSS.scope, function (v) { WSS.scope = v; paintBand(); paintRight() })),
        h('div', { class: 'ws-quote' }, '“' + ((m.whole ? p.text : WS.words(P, p.start + m.a, p.start + m.b)) || '(no words here)') + '”')));
      if (!built) body.appendChild(h('div', { class: 'warnline' }, 'This part is not built yet. Build it in Prompts, then improve it here.'));
      body.appendChild(wsSec('What to improve', kindChips()));
      if (WSS.types.indexOf('special') >= 0) {
        var sh = WS.shot(WSS.shot), sb = h('button', { class: 'btn small', onclick: function (e) { e.stopPropagation(); menu(sb, WS.SHOTS.map(function (s) { return { label: s[1], icon: s[0] === sh[0] ? 'check' : null, do: function () { WSS.shot = s[0]; paintRight() } } })) } }, h('span', { class: 'muted' }, 'Shot:'), sh[1], h('span', { style: { display: 'inline-flex', transform: 'rotate(90deg)' } }, icon('chev')));
        body.appendChild(h('div', { class: 'ws-shot' }, sb, h('span', { class: 'muted' }, sh[2])));
      }
      var nC = WSS.types.reduce(function (s, id) { return s + ((WS.type(id) || {}).checks || []).length }, 0);
      if (nC) {
        body.appendChild(h('button', { class: 'linkbtn', style: { margin: '2px 0 8px' }, onclick: function () { WSS.checksOpen = !WSS.checksOpen; paintRight() } }, (WSS.checksOpen ? 'Hide' : 'See') + ' the ' + nC + ' checks that go into the prompt'));
        if (WSS.checksOpen) body.appendChild(h('div', { class: 'howbox' }, WSS.types.map(function (id) { var t = WS.type(id); return t && t.checks.length ? h('div', { style: { marginBottom: '6px' } }, h('b', null, t.label), h('ul', { class: 'rep-list' }, t.checks.map(function (c) { return h('li', null, c) }))) : null })));
      }
      var found = partIssues(p.id), fl = h('div', { class: 'ws-issues' }), ready = WSA.key === MASTER.key && WSA.parts[p.id];
      if (!ready && built) fl.appendChild(h('div', { class: 'muted', style: { fontSize: '12.5px' } }, 'Looking for problems in this part…'));
      else if (!found.length && built) fl.appendChild(h('div', { class: 't-ok', style: { fontSize: '12.5px' } }, 'Nothing found in this part.'));
      found.forEach(function (x) { fl.appendChild(issueRow(x, false)) });
      body.appendChild(wsSec('Found in ' + tagS(p.id), fl, found.length ? found.filter(ticked).length + ' of ' + found.length + ' ticked' : ''));
      var note = h('textarea', { class: 'area', rows: '3', placeholder: 'Your own words (optional). For example: the mother should look at the boy; the room is too dark.' }, WSS.notes[p.id] || '');
      note.addEventListener('input', function () { WSS.notes[p.id] = note.value });
      body.appendChild(wsSec('Your note', note));
      var pa = partAssets(plan.parts.filter(function (x) { return x.id === p.id })[0] || p); if (pa) body.appendChild(wsSec('Assets and people in ' + tagS(p.id), pa, 'changes in the whole video'));
      var w = lastWaiting(p.id), nextId = w && !w.reply ? w.id : tagI(WSD.n + 1);
      foot.appendChild(h('button', { class: 'btn primary', disabled: !built, onclick: function () { copyImprove(m, note.value.trim()) } }, icon('copy'), 'Copy prompt ' + nextId));
      foot.appendChild(h('button', { class: 'btn', disabled: !w, title: w ? 'Paste the Sonnet reply for ' + w.id : 'Copy a prompt first', onclick: function () { pasteImprove(w) } }, icon('paste'), w ? 'Paste reply ' + w.id : 'Paste reply'));
    }
    function copyImprove(m, note) {
      var p = m.part, picks = partIssues(p.id).filter(ticked);
      if (!WSS.types.filter(function (t) { return t !== 'free' }).length && !picks.length && !note) { toast('Pick a kind of improvement, tick a problem or write a note first.', 'warn'); return }
      if (WSS.types.length === 1 && WSS.types[0] === 'free' && !note) { toast('"Free note" needs your note. Write what you want changed.', 'warn'); return }
      var w = lastWaiting(p.id), item = w && !w.reply ? w : null;
      if (!item) { WSD.n += 1; item = { id: tagI(WSD.n), no: WSD.n, part: p.id, status: 'waiting', at: Date.now() }; WSD.items.push(item) }
      Object.assign(item, { a: m.a, b: m.b, whole: m.whole, types: WSS.types.slice(), shot: WSS.types.indexOf('special') >= 0 ? WSS.shot : null, picks: picks.map(function (x) { return { key: x.key, part: x.part, level: x.level, type: x.type, title: x.title, detail: x.detail, fix: x.fix, t: x.t, source: x.source || null } }), note: note, at: Date.now() });
      save(true); copyPrompt(WS.prompt(P, item, codeOf(p.id)), item.id); paintRight();
    }
    function issuesTab() {
      var all = allIssues(), vid = WS.videoIssues(P), rv = WSD.review;
      var c = { bad: 0, warn: 0, info: 0 }; all.forEach(function (x) { c[x.level]++ });
      body.appendChild(h('div', { class: 'chips' }, chip(String(c.bad), 'problems', c.bad ? 'bad' : 'ok'), chip(String(c.warn), 'to look at', c.warn ? 'warn' : 'ok'), chip(String(c.info), 'ideas'),
        WSA.key === MASTER.key && WSA.done < WSA.total ? chip(WSA.done + ' / ' + WSA.total, 'parts checked', 'warn') : null));
      if (rv) body.appendChild(h('div', { class: 'muted', style: { fontSize: '12px', margin: '-4px 0 8px' } }, 'Includes ' + plural(rv.issues.length, 'issue') + ' from the Sonnet review (' + ago(rv.at) + ').'));
      plan.parts.forEach(function (p) {
        var L = partIssues(p.id); if (!L.length) return;
        body.appendChild(h('div', { class: 'ws-group' }, h('div', { class: 'ws-gh' }, h('span', { class: 'num mono' }, tagS(p.id)), h('b', null, p.title || 'Part ' + p.id), h('div', { class: 'grow' }),
          h('button', { class: 'btn small', onclick: function () { seek(p.start + .05); WSS.scope = 'whole'; WSS.tab = 'improve'; paintBand(); paintRight() } }, icon('spark'), 'Improve ' + tagS(p.id))), L.map(function (x) { return issueRow(x, false) })));
      });
      if (vid.length) body.appendChild(h('div', { class: 'ws-group' }, h('div', { class: 'ws-gh' }, h('b', null, 'Assets and people'), h('span', { class: 'muted', style: { fontSize: '11.5px' } }, 'fixed in their own result')),
        vid.map(function (x) { return h('div', { class: 'ws-issue ' + x.level }, h('span', { class: 'num mono' }, x.tag), h('div', { class: 'ws-it' }, h('div', { class: 'ws-ih' }, h('b', null, x.title)), h('div', { class: 'ws-id muted' }, x.detail), h('button', { class: 'linkbtn', onclick: function () { go(P.id + '/pick/' + x.job) } }, 'Open ' + x.tag))) })));
      if (!all.length && !vid.length) body.appendChild(h('div', { class: 'muted', style: { padding: '14px 4px' } }, WSA.key === MASTER.key && WSA.done >= WSA.total ? 'No problems found. Ask Sonnet for a full review below for a second opinion.' : 'Checking the parts…'));
      foot.appendChild(h('button', { class: 'btn', onclick: function () { copyPrompt(WS.reviewPrompt(P), 'R01') } }, icon('copy'), 'Copy review prompt R01'));
      foot.appendChild(h('button', { class: 'btn', onclick: pasteReview }, icon('paste'), rv ? 'Replace review' : 'Paste review'));
      if (rv) foot.appendChild(h('button', { class: 'btn quiet', onclick: function () { WSD.review = null; save(true); paintRight(); paintStrip() } }, 'Clear review'));
    }
    function pasteReview() {
      var ta = h('textarea', { class: 'area', style: { minHeight: '220px' }, placeholder: 'Paste the whole Sonnet reply for R01 (the json code block).' });
      modal({ title: 'Paste the review (R01)', body: h('div', null, h('p', { class: 'muted', style: { margin: '0 0 8px', fontSize: '12.5px' } }, 'Each issue becomes a marker on the timeline and a line in Issues, ready to tick.'), ta), actions: [{ label: 'Check and add', primary: true, do: function () {
        var r = WS.parseReview(ta.value, P); if (r.err) { ta.classList.add('field-bad'); toast(r.err, 'warn', 9000); return false }
        WSD.review = { at: Date.now(), issues: r.issues }; save(true).then(function () { paintRight(); paintStrip(); toast(plural(r.issues.length, 'issue') + ' from the review added' + (r.skipped ? ' (' + r.skipped + ' skipped: no real part)' : '') + '.', 'ok', 6000) });
      } }] });
    }
    var STATUS = { waiting: ['Waiting for the reply', 't-warn'], checked: ['Checked: decide', 't-info'], kept: ['Kept', 't-ok'], dropped: ['Old version kept', 'muted'], undone: ['Undone', 'muted'] };
    var VERD = { changed: ['Changed', 't-ok'], partly: ['Partly changed', 't-warn'], nothing: ['Nothing changed', 't-bad'] };
    function changesTab() {
      if (!WSD.items.length) { body.appendChild(h('div', { class: 'muted', style: { padding: '14px 4px', fontSize: '13px' } }, 'No improvements yet. In Improve, pick what to make better and press Copy prompt. Each one gets a number (I01, I02 …) and shows here.')); return }
      WSD.items.slice().reverse().forEach(function (it) {
        var st = STATUS[it.status] || STATUS.waiting, vd = it.report ? VERD[it.report.verdict] : null;
        var acts = h('div', { class: 'ws-acts' });
        if (it.status === 'waiting') acts.appendChild(h('button', { class: 'btn small primary', onclick: function () { pasteImprove(it) } }, icon('paste'), 'Paste reply'));
        if (it.code && it.status !== 'waiting') acts.appendChild(h('button', { class: 'btn small' + (it.status === 'checked' ? ' primary' : ''), onclick: function () { runCompare(it) } }, icon('spark'), 'Compare'));
        if (it.status === 'kept') acts.appendChild(h('button', { class: 'btn small', onclick: function () { undoItem(it) } }, icon('undo'), 'Undo'));
        acts.appendChild(h('button', { class: 'btn small', title: 'Copy the prompt again', onclick: function () { copyPrompt(WS.prompt(P, it, it.status === 'kept' && it.prev ? it.prev.code : codeOf(it.part)), it.id) } }, icon('copy')));
        body.appendChild(h('div', { class: 'ws-change' }, h('span', { class: 'num mono' }, it.id),
          h('div', { class: 'ws-it' }, h('div', { class: 'ws-ih' }, h('span', { class: 'mono muted' }, tagS(it.part)), h('b', null, ((it.types || []).map(function (t) { return (WS.type(t) || {}).label }).concat((it.picks || []).length ? [plural(it.picks.length, 'problem')] : []).join(', ')) || 'Note')),
            h('div', { class: 'ws-im' }, h('span', { class: st[1] }, st[0]), vd ? h('span', null, ' · ', h('span', { class: vd[1] }, vd[0])) : null, ' · ' + ago(it.at)), it.note ? h('div', { class: 'ws-id muted' }, '“' + it.note + '”') : null),
          acts));
      });
    }
    function exportTab() {
      body.appendChild(h('h2', { class: 'ws-h2' }, 'Make the MP4'));
      body.appendChild(h('p', { class: 'sub muted', style: { fontSize: '12.5px' } }, (wide ? '1920 x 1080' : '1080 x 1920') + ', 30 frames a second, with the narration, music and effects. Keep this window open while it works.'));
      body.appendChild(h('div', { class: 'row' }, h('button', { class: 'btn primary', disabled: VJOB ? true : null, onclick: function () { makeVideo('full') } }, icon('film'), 'Make the MP4'),
        h('button', { class: 'btn', onclick: videoModal }, icon('download'), 'All downloads')));
      var rdy = VIDS.full; if (rdy) body.appendChild(h('div', { class: 'row', style: { marginTop: '10px' } }, h('span', { class: videoFresh('full') ? 't-ok' : 't-warn' }, (videoFresh('full') ? 'Ready: ' : 'Made before your last changes: ') + rdy.name), h('button', { class: 'btn small', onclick: function () { download(rdy.name, rdy.blob) } }, icon('download'), 'Download again')));
      var open = WSD.items.filter(function (i) { return i.status === 'checked' });
      if (open.length) body.appendChild(h('div', { class: 'warnline', style: { marginTop: '12px' } }, plural(open.length, 'improvement') + ' checked but not decided (' + open.map(function (i) { return i.id }).join(', ') + '). The MP4 uses the versions in use now.'));
    }
    function uploadTab() { uploadCards(paintRight).forEach(function (el) { body.appendChild(el) }) }

    /* ---------- paste a reply, check it, compare before and after ---------- */
    function pasteImprove(item) {
      if (!item) return;
      var ta = h('textarea', { class: 'area', style: { minHeight: '190px' }, placeholder: 'Paste the whole Sonnet reply for ' + item.id + ' here.' }), out = h('div', { class: 'rep-stack', style: { marginTop: '10px' } }), close;
      var fake = { id: 'scene-' + item.part, kind: 'scene', part: item.part, title: 'Improve part ' + item.part, tagName: item.id, replyOverride: WS.replyLine(item) };
      close = modal({ title: 'Paste the reply · ' + item.id + ' · ' + tagS(item.part), body: h('div', null, h('div', { class: 'expect' }, h('span', { class: 'k' }, 'First line expected'), h('code', null, WS.replyLine(item))), ta, out),
        actions: [{ label: 'Check and compare', primary: true, do: function () {
          out.innerHTML = ''; ta.classList.remove('field-bad');
          var txt = ta.value, other = /REPLY\W{0,6}I(\d+)\b/i.exec(txt), r;
          if (other && +other[1] !== item.no) {
            var o2 = WSD.items.filter(function (i) { return i.no === +other[1] })[0];
            ta.classList.add('field-bad');
            out.appendChild(h('div', { class: 'warnline' }, 'This reply is for ' + tagI(+other[1]) + ', not ' + item.id + '.', o2 && o2.status === 'waiting' ? h('button', { class: 'btn small', onclick: function () { close(); pasteImprove(o2); setTimeout(function () { var t2 = document.querySelector('.modal textarea'); if (t2) t2.value = txt }, 50) } }, 'Paste it in ' + o2.id) : null));
            return false;
          }
          r = REPLY.read(P, fake, txt, {});
          if (!r.usable) { ta.classList.add('field-bad'); out.appendChild(problemPanel(fake, { found: r.found, problems: r.problems, redirect: null }, { saved: false, promptFn: function () { return WS.prompt(P, item, codeOf(item.part)) } })); return false }
          item.reply = txt.slice(0, 80000); item.code = r.code; item.format = r.problems.map(function (p) { return { level: p.level, title: p.title } }); item.repliedAt = Date.now();
          save(true).then(function () { runCompare(item) });
        } }] });
    }
    function runCompare(item) {
      var id = item.part, kept = item.status === 'kept', beforeCode = kept && item.prev ? item.prev.code : codeOf(id), afterCode = item.code;
      var wait = modal({ title: 'Comparing ' + item.id + ' · ' + tagS(id), body: h('div', { class: 'drawing' }, h('div', { class: 'muted', style: { marginBottom: '10px' } }, 'Drawing the old and the new version and checking both…'), h('div', { class: 'progress' }, h('i', { style: { width: '60%' } }))), actions: [] });
      var hosts = [];
      function side(code) {
        var useCache = code === codeOf(id) && WSA.key === MASTER.key && WSA.parts[id] && MASTER.host;
        if (useCache) return Promise.resolve({ a: WSA.parts[id], H: MASTER.host, own: false });
        return GK.open(P, blocksWith(id, code)).then(function (H) { hosts.push(H); return H.ask({ cmd: 'info' }).then(function (info) { info = info || { built: [], lint: {}, errors: ['The file did not answer.'] }; return WS.analyse(P, H, info, id, code).then(function (a) { return { a: a, H: H, own: true } }) }) });
      }
      side(beforeCode).then(function (B) { return side(afterCode).then(function (A) { return [B, A] }) }).then(function (r) {
        var rep = WS.report(P, item, r[0].a, r[1].a);
        item.report = { verdict: rep.verdict, summary: rep.summary, at: Date.now() };
        if (item.status === 'waiting') item.status = 'checked';
        save(true); wait(); var cleaned = false; compareModal(item, rep, r[0], r[1], function () { if (cleaned) return; cleaned = true; hosts.forEach(function (H) { H.close() }) });
        if (WSS.tab === 'changes' || WSS.tab === 'improve') paintRight();
      }).catch(function (e) { wait(); hosts.forEach(function (H) { H.close() }); toast('The comparison could not run: ' + (e && e.message || e), 'bad', 9000) });
    }
    function compareModal(item, rep, B, A, cleanup) {
      var id = item.part, pp = plan.parts.filter(function (x) { return x.id === id })[0], me = (A.a.info.built || []).filter(function (b) { return b.id === id })[0] || (B.a.info.built || []).filter(function (b) { return b.id === id })[0] || { END: pp.end - pp.start };
      var END = me.END, st = (B.a.info && B.a.info.stage) || { W: 540, H: 960 }, k = 300 / Math.max(st.W, st.H), cw = Math.round(st.W * k), ch = Math.round(st.H * k);
      var cb = h('canvas', { width: cw * 2, height: ch * 2 }), ca = h('canvas', { width: cw * 2, height: ch * 2 });
      var CT = { t: Math.min(END - .05, item.whole ? .3 : (item.a || 0) + .2), on: false, raf: 0, busy: false };
      var tl = h('span', { class: 'mono', style: { fontSize: '12px', minWidth: '96px' } }), slider = h('input', { type: 'range', class: 'range', min: '0', max: String(END), step: '0.01', value: String(CT.t) });
      var cp = h('button', { class: 'btn round primary', 'aria-label': 'Play both', onclick: function () { CT.on ? cstop() : cplay() } }, icon('play'));
      function cdraw(t) {
        tl.textContent = t.toFixed(2) + ' / ' + END.toFixed(1) + ' s'; slider.value = String(t);
        if (CT.busy) return; CT.busy = true;
        Promise.all([B.H.ask({ cmd: 'frame', t: t, id: id }), A.H.ask({ cmd: 'frame', t: t, id: id })]).then(function (s) {
          return Promise.all(s.map(function (svg, i) { return typeof svg === 'string' ? GK.raster(svg, cb.width, cb.height).then(function (c) { (i ? ca : cb).getContext('2d').drawImage(c, 0, 0) }) : null }));
        }).catch(function () { }).then(function () { CT.busy = false });
      }
      function cplay() {
        CT.on = true; cp.innerHTML = ''; cp.appendChild(icon('pause')); cp.setAttribute('aria-label', 'Pause');
        if (WATCH.on) stopWatch(true);
        var t0 = CT.t >= END - .1 ? 0 : CT.t;
        soundBlobs().then(function (b) { return SD.play(P, pp.start + t0, totalDur(), b) }).catch(function () { }).then(function () { CT.p0 = performance.now(); CT.t0 = t0; ctick() });
      }
      function ctick() {
        if (!cb.isConnected || !CT.on) return;
        var n = SD.now(), t = n != null ? n - pp.start : CT.t0 + (performance.now() - CT.p0) / 1000;
        if (t >= END - .02) { SD.stop(); CT.t = 0; cplay(); return }
        CT.t = t; cdraw(t); CT.raf = requestAnimationFrame(ctick);
      }
      function cstop() { CT.on = false; SD.stop(); cancelAnimationFrame(CT.raf); cp.innerHTML = ''; cp.appendChild(icon('play')); cp.setAttribute('aria-label', 'Play both') }
      slider.addEventListener('input', function () { if (CT.on) cstop(); CT.t = +slider.value; cdraw(CT.t) });
      var VD = { changed: ['ok', 'Changed', 'The improvement shows in the pictures.'], partly: ['warn', 'Partly changed', 'Some of it worked. Send the message back for the rest.'], nothing: ['bad', 'Nothing changed', 'The pictures look the same as before. Send the message back.'] }[rep.verdict];
      var ST = { fixed: ['t-ok', 'Fixed'], still: ['t-bad', 'Still there'], eye: ['t-info', 'Check by eye'] };
      var frames = h('div', { class: 'ws-cframes' }, (A.a.frames || []).map(function (f, i) {
        var d = rep.frames[i] ? rep.frames[i].d : 0, cv = h('canvas', { width: f.c ? f.c.width : 9, height: f.c ? f.c.height : 16 }); if (f.c) cv.getContext('2d').drawImage(f.c, 0, 0);
        return h('button', { class: 'ws-cf' + (d > .004 ? ' on' : ''), title: 'Show ' + f.t.toFixed(1) + ' s', onclick: function () { if (CT.on) cstop(); CT.t = f.t; cdraw(f.t) } }, cv, h('span', { class: 'mono' }, f.t.toFixed(1) + ' s'), h('span', { class: d > .004 ? 't-ok' : 'muted' }, d > .004 ? Math.round(d * 100) + '% new' : 'same'));
      }));
      var bodyC = h('div', { class: 'ws-compare' },
        h('div', { class: 'rep-head ' + VD[0] }, h('b', null, VD[1] + ' · ' + item.id), h('span', null, rep.summary)),
        h('div', { class: 'ws-cgrid' },
          h('div', { class: 'ws-cview' },
            h('div', { class: 'ws-pair' }, h('figure', null, cb, h('figcaption', null, 'Before')), h('figure', null, ca, h('figcaption', null, 'After'))),
            h('div', { class: 'row ws-cctl' }, cp, slider, tl),
            wsSec('Changed pictures', frames, rep.moved + ' of ' + rep.frames.length)),
          h('div', { class: 'ws-cinfo scrollbox' },
            wsSec('What you asked', h('div', null, rep.asked.length ? rep.asked.map(function (x) { var s = ST[x.state]; return h('div', { class: 'ws-ask' }, h('span', { class: s[0] + ' ws-st' }, s[1]), h('span', null, x.text)) }) : h('div', { class: 'muted' }, 'Nothing was asked.'))),
            rep.fresh.length ? wsSec('New problems', h('div', null, rep.fresh.map(function (x) { return h('div', { class: 'ws-ask' }, h('span', { class: (x.level === 'bad' ? 't-bad' : 't-warn') + ' ws-st' }, 'New'), h('span', null, x.title)) }))) : null,
            wsSec('What changed in the code', h('ul', { class: 'rep-list' }, rep.code.map(function (l) { return h('li', null, l) }))),
            wsSec('Nothing broken around it', h('div', null, rep.around.map(function (x) { return h('div', { class: 'ws-ask' }, h('span', { class: (x.ok ? 't-ok' : 't-bad') + ' ws-st' }, x.ok ? 'OK' : 'Broken'), h('span', null, x.text)) }))),
            (item.format || []).length ? wsSec('Format notes', h('ul', { class: 'rep-list' }, item.format.map(function (x) { return h('li', { class: x.level === 'error' ? 't-bad' : '' }, x.title) }))) : null)));
      var acts = [];
      if (item.status === 'checked') {
        acts.push({ label: 'Keep the new version', primary: true, do: function () { cstop(); cleanup(); keepItem(item) } });
        acts.push({ label: 'Keep the old version', do: function () { cstop(); cleanup(); item.status = 'dropped'; save(true).then(function () { paintRight(); toast(item.id + ': the old version stays. The reply is kept in Changes if you change your mind.', 'ok', 6000) }) } });
      }
      if (rep.message) acts.push({ label: 'Copy message to send back', do: function () { copyText(rep.message, 'The message for ' + item.id + ' is copied', 'Send it in the same Sonnet chat, then paste the new reply.'); item.status = item.status === 'checked' ? 'waiting' : item.status; if (item.status === 'waiting') { item.reply = null } save(true).then(paintRight); return false } });
      var close = modal({ title: 'Before and after · ' + item.id + ' · ' + tagS(id), body: bodyC, actions: acts, wide: true });
      // the modal closes with X, Escape or a click outside: always stop the sound and close the frames
      var veil = cb.closest('.veil'), mo = new MutationObserver(function () { if (!veil.isConnected) { mo.disconnect(); cstop(); cleanup() } }); mo.observe(document.body, { childList: true });
      cdraw(CT.t);
      return close;
    }
    function keepItem(item) {
      var id = item.part, prevEntry = (P.improved || []).filter(function (b) { return b.id === id })[0] || null;
      S.snapshot(P, 'Before keeping ' + item.id + ' (part ' + id + ')').then(function () {
        item.prev = { code: codeOf(id), improved: prevEntry ? { id: prevEntry.id, code: prevEntry.code, at: prevEntry.at, by: prevEntry.by || null } : null };
        P.improved = (P.improved || []).filter(function (b) { return b.id !== id }).concat([{ id: id, code: item.code, at: Date.now(), by: item.id, note: item.note || '' }]);
        item.status = 'kept'; item.keptAt = Date.now();
        return save(true);
      }).then(function () { closeMaster(); render(); toast(item.id + ' is kept: part ' + id + ' now uses the new version. Undo it any time in Changes.', 'ok', 7000) });
    }
    function undoItem(item) {
      var later = WSD.items.filter(function (i) { return i.part === item.part && i.status === 'kept' && i.keptAt > item.keptAt })[0];
      if (later) { toast('Undo ' + later.id + ' first: it changed part ' + item.part + ' after ' + item.id + '.', 'warn', 7000); return }
      S.snapshot(P, 'Before undoing ' + item.id).then(function () {
        P.improved = (P.improved || []).filter(function (b) { return b.id !== item.part });
        if (item.prev && item.prev.improved) P.improved.push(item.prev.improved);
        item.status = 'undone';
        return save(true);
      }).then(function () { closeMaster(); render(); toast(item.id + ' is undone: part ' + item.part + ' is back to the version before it.', 'ok', 6000) });
    }

    pg.appendChild(h('div', { class: 'ws fill' }, left, right));
    pg.appendChild(nextBar({ label: 'Sound', go: 'sound' }, { label: 'Next: Thumbnails & upload', go: 'thumbs' }));
    WSA.onStep = function () { if (!stage.isConnected) return; paintStrip(); if (WSS.tab === 'improve' || WSS.tab === 'issues') paintRight(); else paintTabs() };
    master().then(function (M) {
      if (!stage.isConnected) return;
      var b = M.info.built.map(function (x) { return x.id }), miss = plan.parts.filter(function (p) { return b.indexOf(p.id) < 0 }).map(function (p) { return p.id });
      var bad = Object.keys(M.info.lint || {}).filter(function (k) { return (M.info.lint[k] || []).some(function (r) { return !r.ok }) });
      status.innerHTML = '';
      status.appendChild(h('span', { class: miss.length ? 't-warn' : 't-ok' }, miss.length ? (b.length ? 'Built parts: ' + b.join(', ') + '. Not built yet: ' + miss.join(', ') + '.' : 'No parts are built yet. Build them in Prompts and pick them in Results.') : 'All ' + b.length + ' parts are built.'));
      if (bad.length) status.appendChild(h('span', { class: 't-warn' }, '  Checks with problems: ' + bad.join(', ') + '.'));
      if ((M.info.errors || []).length) status.appendChild(h('span', { class: 't-bad' }, '  Script errors: ' + M.info.errors.slice(0, 2).join('; ')));
      if (b.length) { poster(); analyseAll(); paintStrip(); paintRight() }
      else { var g = stage.getContext('2d'); g.fillStyle = '#141416'; g.fillRect(0, 0, stage.width, stage.height); g.fillStyle = 'rgba(236,230,216,.7)'; g.font = '600 22px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('No parts are built yet', stage.width / 2, stage.height / 2 - 10); g.font = '15px Inter, Arial, sans-serif'; g.fillText('Build and pick them in stages 3 and 4', stage.width / 2, stage.height / 2 + 20) }
    });
    VIDHOOK = function () { if (stage.isConnected && WSS.tab === 'export') paintRight() };
    paint(); paintBand(); paintRight();
    return pg;
  }
  /* ================= the finished video: made once, kept in the app, downloadable from the last three stages =================
     full = for YouTube; small = a light copy to send in a chat. The job has its own copy of the project and its own frame,
     so you can move between stages (or keep working) while it runs. */
  var VIDS = { pid: null, full: null, small: null }, VJOB = null, VIDHOOK = null;
  var VKEY = { full: ':video', small: ':video-small' };
  /* what the video is made from: when this changes, the kept file is no longer the newest */
  function videoKey(p) {
    var Sx = JSON.parse(JSON.stringify(SD.cfg(p))); ['design', 'twinFrom'].forEach(function (k) { delete Sx[k] });
    var t = JSON.stringify([GK.plan(p), J.blocks(p), Sx, p.format, p.audio && [p.audio.name, p.audio.size], p.timing && p.timing.duration]), a = 5381, b = 52711;
    for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0 }
    return t.length + '-' + a.toString(36) + b.toString(36);
  }
  /* a new name does not make the video old: the names it had before count too */
  function sameVideo(p, key) { return [p.name].concat(p.names || []).some(function (n) { return videoKey(Object.assign({}, p, { name: n })) === key }) }
  function newName(p, n) { if (p.name === n) return; p.names = [p.name].concat((p.names || []).filter(function (x) { return x !== p.name })).slice(0, 4); p.name = n }
  function videoFresh(kind) { var v = VIDS.pid === P.id && VIDS[kind]; return !!v && sameVideo(P, v.key) }
  function loadVideos(pid) {
    VIDS = { pid: pid, full: null, small: null }; var mine = VIDS;
    return Promise.all(['full', 'small'].map(function (k) { return S.getBlob(pid + VKEY[k]).then(function (v) { if (v && v.blob) mine[k] = v }) })).then(function () {
      if (P && P.id === pid && VIDS === mine && (mine.full || mine.small)) videoChanged();
    }).catch(function () { });
  }
  function videoChanged() { paintVideo(); if (STAGE === 'thumbs' && !YTBUSY) render(); else if (STAGE === 'export' && VIDHOOK) VIDHOOK() }
  function videoBtn() { return h('button', { class: 'btn vid-btn', title: 'Download this video: full quality, or a small copy for a chat', onclick: videoModal }, icon('download'), h('span', null, 'Download video')) }
  function videoLine() {
    return h('div', { class: 'vid-line row', style: { display: 'none' } }, icon('film'), h('div', { class: 'vid-t' }, h('div', { class: 'status-line' }), h('div', { class: 'progress' }, h('i', { style: { width: '0%' } }))), h('button', { class: 'btn small', onclick: function () { window.EXPORTER.cancel(); if (VJOB) { VJOB.msg = 'Stopping…'; paintVideo() } } }, 'Stop'));
  }
  function paintVideo() {
    document.querySelectorAll('.vid-line').forEach(function (el) {
      el.style.display = VJOB ? '' : 'none'; if (!VJOB) return;
      el.querySelector('.status-line').textContent = (P && pairOf() && (VJOB.pid === P.id || VJOB.pid === pairOf().id) ? (VJOB.pid === P.id ? VN(P) : VN(pairOf())) + ' · ' : P && VJOB.pid === P.id ? '' : '"' + VJOB.name + '": ') + VJOB.msg + (VQ.length ? ' · then the ' + VQ[0].format : '');
      el.querySelector('.progress i').style.width = (VJOB.f * 100).toFixed(1) + '%';
    });
  }
  function sizeText(kind) { var wide = P.format === 'long'; if (kind === 'full') return (wide ? '1920 x 1080' : '1080 x 1920') + ', best quality. For YouTube.'; var q = window.EXPORTER.small(totalDur(), wide); return q.w + ' x ' + q.h + ', about ' + Math.max(1, Math.ceil((q.br + q.abr) * totalDur() / 8e6)) + ' MB. For sending in a chat.' }
  function videoModal() {
    if (VIDS.pid !== P.id) VIDS = { pid: P.id, full: null, small: null };
    var close;
    function row(kind, title) {
      var v = VIDS[kind], fresh = videoFresh(kind), mine = VJOB && VJOB.pid === P.id && VJOB.kind === kind;
      function make() { if (makeVideo(kind)) close() }
      return h('div', { class: 'fieldgroup vid-row' }, h('div', { class: 'vid-t' }, h('b', null, title), h('div', { class: 'muted' }, sizeText(kind)),
        v ? h('div', { class: fresh ? 't-ok' : 't-warn' }, (fresh ? 'Ready' : 'You changed the video after this was made') + ' · ' + (v.blob.size / 1048576).toFixed(1) + ' MB · ' + ago(v.at)) : h('div', { class: 'muted' }, mine ? 'Being made now…' : 'Not made yet. It downloads by itself when it is done.')),
        h('div', { class: 'row vid-a' },
          v ? h('button', { class: 'btn' + (fresh ? ' primary' : ''), onclick: function () { download(v.name, v.blob); toast('Downloading ' + v.name + '.', 'ok'); close() } }, icon('download'), fresh ? 'Download' : 'Download the old one') : null,
          fresh ? null : h('button', { class: 'btn primary', disabled: VJOB ? true : null, onclick: make }, icon('film'), v ? 'Make the new one' : 'Make and download')));
    }
    close = modal({ title: 'Download video · ' + (P.name || ''), body: h('div', null, inkOn() && window.INK.ready(P) && !VJOB ? window.INKUI.gate(UI, P, function () { close() }) : null, TAKES.unpaid(dcfg(SD.cfg(P))).length ? h('div', { class: 'fieldgroup t-warn' }, plural(TAKES.unpaid(dcfg(SD.cfg(P))).length, 'sound') + ' in this video ' + (TAKES.unpaid(dcfg(SD.cfg(P))).length === 1 ? 'comes' : 'come') + ' from Woosh, which is not allowed in paid videos. Choose another version on the Sound page before you upload.') : null, row('full', 'Full quality'), row('small', 'Small, for a chat'), VJOB ? h('div', { class: 't-warn', style: { fontSize: '12.5px' } }, 'One video is being made now. Wait for it, or press Stop on the page.') : h('div', { class: 'muted', style: { fontSize: '12.5px' } }, 'You can move between stages while it is made. Keep the app open and on screen: a hidden window works much slower.')), actions: [] });
  }
  function makeVideo(kind, which) {
    if (VJOB) { toast('A video is already being made. Wait for it, or press Stop.', 'warn'); return false }
    if (!window.EXPORTER.supported()) { toast('This browser cannot make video files. Use Chrome or Edge on a computer.', 'bad', 8000); return false }
    var P = which || asP.P(); asP(P, ensureJobs);
    var pr = P, pid = P.id, copy = JSON.parse(JSON.stringify(P)), key = videoKey(P), dur = totalDur(P), wide = P.format === 'long', blocks = J.blocks(copy), H = null;
    var need = GK.plan(P).parts, have = blocks.parts.map(function (b) { return b.id });
    function gone(ids) { return new Error('these parts are not built yet: ' + ids.map(tagS).join(', ') + '. Paste and pick them in Prompts and ' + stageNames().t + ' first.') }
    var miss = need.filter(function (p) { return have.indexOf(p.id) < 0 }).map(function (p) { return p.id });
    if (!need.length || miss.length) { toast('The video cannot be made yet: ' + (need.length ? gone(miss).message : 'the plan has no parts.'), 'warn', 10000, { label: 'Open Prompts', do: function () { go(pid + '/prompts') } }); return false }
    VJOB = { pid: pid, name: pr.name, kind: kind, f: 0, msg: 'Mixing the sound…' }; var job = VJOB; videoChanged();
    var label = kind === 'small' ? 'Small copy' : 'Video';
    soundBlobs(P).then(function (b) { return SD.mix(copy, dur, b) }).then(function (mix) {
      return GK.open(copy, blocks).then(function (host) { H = host; return host.ask({ cmd: 'info' }) }).then(function (info) {
        var built = ((info && info.built) || []).map(function (b) { return b.id }), bad = need.filter(function (p) { return built.indexOf(p.id) < 0 }).map(function (p) { return p.id });
        if (bad.length) throw gone(bad);
        return window.EXPORTER.run(H, mix, dur, wide, function (st, f, left) { job.f = f; if (job.msg !== 'Stopping…') job.msg = st === 'audio' ? 'Encoding the sound…' : st === 'done' ? 'Finishing…' : label + ': ' + Math.round(f * 100) + '% · about ' + fmtLen(left) + ' left'; paintVideo() }, kind === 'small' ? window.EXPORTER.small(dur, wide) : null);
      });
    }).then(function (r) {
      var v = { name: safeName(pr.name) + (kind === 'small' ? ' - small' : '') + '.' + r.ext, blob: r.blob, key: key, at: Date.now() };
      download(v.name, v.blob);
      if (VIDS.pid === pid) VIDS[kind] = v;
      if (kind === 'full') { pr.exported = Date.now(); pr.exportKey = key; S.put(pr).catch(function () { }); S.saveFile(pr, v.name, v.blob) }
      toast((kind === 'small' ? 'Your small copy' : 'Your video') + ' is ready: ' + v.name + ' (' + (r.blob.size / 1048576).toFixed(1) + ' MB, made in ' + fmtLen(r.seconds) + ').', 'ok', 9000);
      return S.putBlob(pid + VKEY[kind], v).catch(function () { toast('The video was downloaded, but there was no room to keep a copy in the app. Keep the downloaded file.', 'warn', 10000) });
    }).catch(function (e) { var m = e && e.message || String(e); if (m === 'Export stopped.') { VQ = []; toast('Stopped. ' + (kind === 'full' && pairOf(pr) ? 'This video was not made.' : 'No video was made.'), 'info') } else toast('The MP4 could not be made: ' + m, 'bad', 10000) })
      .then(function () { if (H) H.close(); VJOB = null; paintVideo(); if (asP.P()) { sidebar(); videoChanged(); if (LATE[STAGE] && pairOf() && !document.querySelector('.veil')) render() } var n = VQ.shift(); if (n) makeVideo('full', n) });
    return true;
  }
  /* both videos, one after the other: first the sounds of each are brought up to date, then the MP4s are made */
  var VQ = [];
  function bothVideos() {
    var V = both(true); if (VJOB) { toast('A video is already being made. Wait for it, or press Stop.', 'warn'); return } if (V.length < 2) { toast('The ' + pairOf().format + ' video is not split into parts yet. Do that in Script & audio first.', 'warn', 8000); return }
    var close, back = P, rows = V.map(function (p) { var st = lateState(p), notDrawn = st[0].id === 'pics'; return { p: p, bad: notDrawn, fresh: p.exported && p.exportKey && isFresh(p) } });
    var todo = rows.filter(function (r) { return !r.bad && !r.fresh }), ink = rows.filter(function (r) { return !r.bad && r.p.style === 'ink' });
    function look(r) { return h('div', { class: 'fieldgroup vid-row' }, h('div', { class: 'vid-t' }, h('b', null, VN(r.p) + ' video'), h('div', { class: 'muted' }, (r.p.format === 'long' ? '1920 x 1080' : '1080 x 1920') + ' · ' + fmtLen(totalDur(r.p)) + ' · ' + (playing(r.p) ? plural(playing(r.p), 'sound') : 'no sound effects')), h('div', { class: r.bad ? 't-bad' : r.fresh ? 't-ok' : 't-warn' }, r.bad ? 'Its pictures are not finished, so it cannot be made yet.' : r.fresh ? 'Already made, and nothing changed since.' : r.p.exported ? 'You changed it after the last MP4. It is made again.' : 'Ready to make.')), r.bad ? h('button', { class: 'btn', onclick: function () { close(); go(r.p.id + '/prompts') } }, 'Open the pictures') : null) }
    var gates = ink.map(function (r) { var box = h('div'); return { r: r, box: box } });
    close = modal({ title: 'Make both videos', body: h('div', null, rows.map(look), gates.map(function (g) { return h('div', null, h('span', { class: 'label' }, VN(g.r.p) + ': quality check'), g.box) }), h('div', { class: 'muted', style: { fontSize: '12.5px' } }, 'They are made one after the other and download by themselves. Keep the app open and on screen.')),
      actions: [{ label: todo.length === 2 ? 'Make both' : todo.length ? 'Make the ' + todo[0].p.format + ' one' : 'Make both again', primary: true, do: function () { var L = (todo.length ? todo : rows.filter(function (r) { return !r.bad })).map(function (r) { return r.p }); if (!L.length) { toast('No video can be made yet: finish the pictures first.', 'warn', 8000); return false } prepare(L, back).then(function (ok) { if (!ok) return; VQ = L.slice(1); makeVideo('full', L[0]) }) } }] });
    gates.reduce(function (pr, g) { return pr.then(function () { if (!g.box.isConnected) return; return window.INK.gate(g.r.p).then(function (v) { g.box.appendChild(h('div', { class: v.list.length ? 't-warn' : 't-ok', style: { fontSize: '12.5px', marginBottom: '8px' } }, v.list.length ? plural(v.list.length, 'thing') + ' must be repaired first (' + v.list[0].where + '). Open Download video in the ' + g.r.p.format + ' video, or make it as it is.' : 'Checked: this film is ready.')) }).catch(function (e) { g.box.appendChild(h('div', { class: 't-warn' }, 'The check could not run: ' + (e && e.message || e))) }) }) }, Promise.resolve());
  }
  /* the sounds are placed by the open video, so each one is opened for a moment */
  function prepare(L, back) {
    toast('Bringing the sounds of both videos up to date\u2026', 'info', 4000);
    return (LIBLIST === null ? loadLib().catch(function () { LIBLIST = [] }) : Promise.resolve()).then(function () { return L.reduce(function (pr, p) { return pr.then(function () { use(p); return Promise.resolve(DSN.busy ? DSN.p : 0).then(bringSounds).then(function () { return Promise.resolve(foleySync()) }).then(function () { return placeDesigns(false, true) }) }) }, Promise.resolve()) })
      .then(function () { use(back); render(); return true }).catch(function (e) { use(back); render(); toast('The sounds could not be prepared: ' + (e && e.message || e), 'bad', 9000); return false });
  }

  /* ================= settings ================= */
  function settings() {
    var gk = h('input', { class: 'input', type: 'password', placeholder: 'Paste your free Gemini key', value: CR.key(), autocomplete: 'off' });
    var fk = h('input', { class: 'input', type: 'password', placeholder: 'Paste your free Freesound key', value: SD.fsKey(), autocomplete: 'off' });
    var hk = h('input', { class: 'input', type: 'password', placeholder: 'Paste your free Hugging Face key', value: SOUNDAI.key(), autocomplete: 'off' });
    var calm = h('div', null, seg([{ id: 'on', label: 'Animations on' }, { id: 'off', label: 'Calm (no animations)' }], document.body.classList.contains('calm') ? 'off' : 'on', function (v) { try { localStorage.setItem('studio.calm', v === 'off' ? '1' : '') } catch (e) { } document.body.classList.toggle('calm', v === 'off'); document.querySelector('.veil').remove(); settings() }));
    modal({ title: 'Settings', body: h('div', null,
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Gemini key (the automatic critic)'), gk, h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '6px' } }, 'Free at aistudio.google.com, Get API key. It stays only in this browser.')),
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Project file inside each prompt'),
        (function () { var box = h('div'); function paint() { box.innerHTML = ''; box.appendChild(seg([{ id: 'on', label: 'On: one paste' }, { id: 'off', label: 'Off: attach the file' }], J.embed() ? 'on' : 'off', function (v) { J.setEmbed(v === 'on'); paint(); render(); toast(v === 'on' ? 'Each Copy prompt now holds the whole project file. Nothing to attach.' : 'Prompts no longer hold the file. Download it with "Project file" and attach it.', 'ok') })) } paint(); return box })(),
        h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '6px' } }, 'On: Copy prompt puts the full project file (rulebook, plan, library) and the prompt in one paste. Sonnet reads the same thing as with an attached file.')),
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Freesound key (sound effects)'), h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, fk, h('button', { class: 'btn small', onclick: function (e) { var b = e.currentTarget, k = fk.value.trim(); if (!k) { toast('Paste the Freesound key first.', 'warn'); return } b.disabled = true; SD.testKey(k).then(function (n) { toast('The Freesound key works (' + n + ' test sounds found).', 'ok') }).catch(function (er) { toast(er.message, 'bad', 12000) }).then(function () { b.disabled = false }) } }, 'Test key')), h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '6px' } }, 'Free at freesound.org/apiv2/apply after making an account. Only free-to-use (CC0) sounds are taken.')),
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Hugging Face key (AI sound makers online)'), hk, h('div', { class: 'muted', style: { fontSize: '11.5px', marginTop: '6px' } }, 'Optional. Free at huggingface.co: make an account, then Settings, Access Tokens, Create new token, type Read. It gives you more free turns. It stays in this browser and is sent only to the sound makers on Hugging Face.')),
      h('div', { class: 'fieldgroup' }, h('span', { class: 'label' }, 'Motion'), calm)),
      actions: [{ label: 'Save', primary: true, do: function () { CR.setKey(gk.value); SD.setFsKey(fk.value); SOUNDAI.setKey(hk.value); toast('Settings saved.', 'ok'); render() } }] });
  }

  /* ================= plan, versions ================= */
  function planJSON() { return JSON.stringify(AU.plan(P), null, 1) }
  function copyPlan() { navigator.clipboard.writeText(planJSON()).then(function () { toast('The plan is copied.', 'ok') }, function () { toast('Could not copy. Use "Download the plan" instead.', 'bad') }) }
  function downloadPlan() { var a = h('a', { href: URL.createObjectURL(new Blob([planJSON()], { type: 'application/json' })), download: (P.name || 'plan').replace(/[^\w\- ]+/g, '') + ' - plan.json' }); document.body.appendChild(a); a.click(); a.remove() }
  function versions() {
    S.versions(P.id).then(function (list) {
      var body = list.length ? h('div', { class: 'stack', style: { gap: '6px' } }, list.map(function (v) {
        return h('div', { class: 'row', style: { justifyContent: 'space-between', padding: '8px 10px', border: '1px solid var(--line)', borderRadius: '8px' } }, h('div', null, h('div', { style: { fontWeight: 600, fontSize: '13px' } }, v.label), h('div', { class: 'muted', style: { fontSize: '12px' } }, ago(v.at))),
          h('button', { class: 'btn small', onclick: function () { S.snapshot(P, 'Before going back').then(function () { var keep = P.id; P = v.data; P.id = keep; return save(true) }).then(function () { document.querySelector('.veil').remove(); toast('Went back to: ' + v.label + '.', 'ok'); render() }) } }, 'Go back to this'));
      })) : h('p', { class: 'muted' }, 'No earlier versions yet. One is kept before every big change.');
      modal({ title: 'Earlier versions', body: body, actions: [] });
    });
  }

  /* ================= start ================= */
  function start() {
    frame();
    var calmOn = false; try { calmOn = !!localStorage.getItem('studio.calm') } catch (e) { }
    if (calmOn || /[?&]calm/.test(location.search)) document.body.classList.add('calm');
    GK.template().catch(function () { });
    S.persist();
    Promise.all([S.list(), S.loadFolder()]).then(function (r) { ALL = r[0]; paintFolder(); route() })
      .catch(function (e) { mainEl.appendChild(h('div', { class: 'card' }, 'The app could not open its storage: ' + (e && e.message || e) + '. Close other tabs of this app and reload.')) });
    window.addEventListener('hashchange', route);
    AUDIOEL.addEventListener('play', function () { tick(); syncPlay() });
    AUDIOEL.addEventListener('pause', syncPlay); AUDIOEL.addEventListener('ended', syncPlay);
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '', typing = /INPUT|TEXTAREA/.test(tag) || e.target.isContentEditable;
      if (e.key === 'Escape') closeMenu();
      if (typing || document.querySelector('.veil')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && P && STAGE === 'audio') { e.preventDefault(); undo(); return }
      if (P && STAGE === 'export' && WSKEY && WSKEY(e)) return;
      if (!P || STAGE !== 'audio' || !AUDIOEL.src) return;
      var T = P.timing, parts = T ? AU.parts(T.words, P.cuts || [], T.duration) : [], onParts = AUDIOTAB === 'parts' && parts.length;
      if (e.code === 'Space') { e.preventDefault(); var q = onParts ? parts[SELPART] : null; playToggle(q ? 'part' + SELPART : 'all', q ? q.start : 0, q ? q.end : (T ? T.duration : AUDIOEL.duration || 1e9)) }
      else if (onParts && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); SELPART = Math.max(0, Math.min(parts.length - 1, SELPART + (e.key === 'ArrowRight' ? 1 : -1))); SELWORD = -1; render(); CURKEY = 'part' + SELPART; playRange(parts[SELPART].start, parts[SELPART].end) }
    });
    window.addEventListener('beforeunload', function (e) { if (BUSY || VJOB) { e.preventDefault(); e.returnValue = '' } });
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      var hadController = !!navigator.serviceWorker.controller, reloaded = false;
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        // look for a new version when the app comes back to the front, and every 30 minutes
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') reg.update().catch(function () {}) });
        setInterval(function () { reg.update().catch(function () {}) }, 30 * 60 * 1000);
      }).catch(function () {});
      // a new version took over: reload once to use it, but never in the middle of listening to audio
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!hadController || reloaded) return;
        function tryReload() { if (BUSY || VJOB) return setTimeout(tryReload, 3000); reloaded = true; save(true).then(function () { location.reload() }) }
        tryReload();
      });
    }
  }
  start();
})();
