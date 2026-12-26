/* SOUND AI — every AI sound maker in one place. I choose which one; each makes its own version of a sound, so they can be compared.
   Stable Audio runs on this computer. The others are too heavy for a laptop and run on free places on Hugging Face: they can be busy, asleep or gone, and then the app says so. */
(function () {
  'use strict';
  var A = {}; window.SOUNDAI = A;
  A.BASE = 'https://huggingface.co/emojiiii98/magekit-stable-audio-3-small-sfx-q4-onnx/resolve/main/';
  A.MODELS = [
    { id: 'sa3', label: 'Stable Audio 3', where: 'On this computer', say: 'Runs inside the app, also without internet. Needs one download of about 500 MB.', law: 'Free under 1 million dollars a year. For paid videos, register once (free) at stability.ai/community-license. Powered by Stability AI.', paid: true },
    { id: 'sa3net', label: 'Stable Audio 3 online', where: 'Online', say: 'The same model on its maker\u2019s free page. Quicker, no download.', law: 'Same rules as Stable Audio 3. Powered by Stability AI.', paid: true, host: 'https://stabilityai-stable-audio-3.hf.space', fn: 'infer', data: function (o) { return ['small-sfx', o.prompt, o.seconds, 8, 1, 'pingpong', o.seed] }, key: true },
    { id: 'moss', label: 'MOSS SoundEffect 2', where: 'Online', say: 'A larger model, up to 30 seconds.', law: 'Free for paid videos (Apache 2.0).', paid: true, host: 'https://openmoss-team-moss-soundeffect-v2-0.hf.space', fn: 'run_inference', data: function (o) { return [o.prompt, o.seconds, 50, 4, 5, o.seed] }, key: true },
    { id: 'woosh', label: 'Woosh (Sony)', where: 'Online', say: 'Made for sound effects. Up to 5 seconds at a time.', law: 'NOT for paid videos: only to try and compare.', paid: false, max: 5, host: 'https://teamup-tech-woosh-dflow.hf.space', fn: 'process', data: function (o) { return [o.prompt, o.seconds, o.seed] } },
    { id: 'hunyuan', label: 'Hunyuan Foley', where: 'Online', say: 'Watches a short piece of your film and makes the sound for it.', law: 'Tencent\u2019s own licence: read it before a paid video. Not for the EU, the UK and South Korea.', paid: true, film: true, host: 'https://tencent-hunyuanvideo-foley.hf.space', fn: 'process_inference', data: function (o) { return [{ video: { path: o.path, orig_name: 'film.mp4', mime_type: 'video/mp4', meta: { _type: 'gradio.FileData' } }, subtitles: null }, o.prompt, 'music, voices, speech, noise', 4.5, 50, 1] }, key: true }
  ];
  A.get = function (id) { return A.MODELS.filter(function (m) { return m.id === id })[0] };
  A.key = function () { try { return localStorage.getItem('studio.hfKey') || '' } catch (e) { return '' } };
  A.setKey = function (k) { try { localStorage.setItem('studio.hfKey', String(k || '').trim()) } catch (e) { } };
  /* short words: these models want a picture of the sound, not orders */
  A.words = function (d) {
    var step = /^app-step/.test(d.id), loop = d.type === 'loop' && !/^app-/.test(d.id), s = String(d.sounds_like || d.name).split(/(?<=\.)\s+/)[0].slice(0, 230);
    return (step ? 'Single ' + d.name.replace(/^Footsteps/, 'footsteps').toLowerCase().replace(/^(flat shoes|high heels|sneakers|boots|bare feet)/, 'footsteps in $1').replace('footsteps in bare feet', 'barefoot footsteps') + ', walking slowly, each step clearly separate. ' : d.name + '. ') + s + (loop ? ' Steady background ambience.' : ' Very close and dry, clean foley recording.') + ' No music, no voices.';
  };
  A.seconds = function (d, m) { var s = /^app-step/.test(d.id) ? 8 : d.type === 'loop' && !/^app-/.test(d.id) ? 20 : 6; return Math.min(s, m && m.max || 30) };

  /* ---------- on this computer ---------- */
  var W = null, STOP = null;
  function worker() { if (!W) W = new Worker('app/sfx-worker.js?v=' + (window.APP_VERSION || ''), { type: 'module' }); return W }
  A.ready = function () { if (!window.caches) return Promise.resolve(false); return caches.open('nyenz-models-v1').then(function (c) { return Promise.all(['onnx/dit_q4-00.data', 'onnx/dit_q4-01.data', 'onnx/dit_q4-02.data', 'onnx/text_encoder_q4-00.data', 'onnx/text_encoder_q4-01.data', 'onnx/decoder_q4-00.data', 'tokenizer.json'].map(function (f) { return c.match(A.BASE + f) })) }).then(function (a) { return a.every(Boolean) }).catch(function () { return false }) };
  A.forget = function () { if (W) { W.terminate(); W = null } return caches.delete('nyenz-models-v1') };
  function local(o, on) {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { });
    return new Promise(function (ok, no) {
      var w = worker(), out = []; STOP = function () { w.terminate(); W = null; no(new Error('Stopped.')) };
      w.onerror = function (e) { W = null; no(new Error('The sound maker could not start in this browser. Use Chrome or Edge.' + (e.message ? ' (' + e.message + ')' : ''))) };
      w.onmessage = function (e) { var m = e.data; if (m.type === 'dl') { if (m.loaded < m.total * .999) on('Downloading the model once: ' + Math.round(m.loaded / 1e6) + ' of ' + Math.round(m.total / 1e6) + ' MB', m.loaded / m.total) } else if (m.type === 'nospace') on('There is little free space: the model works, but is downloaded again next time', 0); else if (m.type === 'step') on(m.text, m.done / m.of);
        else if (m.type === 'take') { var b = new AudioBuffer({ length: m.left.length, numberOfChannels: 2, sampleRate: m.sr }); b.copyToChannel(m.left, 0); b.copyToChannel(m.right, 1); out.push({ blob: window.FORGE.wav(b), how: 'made on this computer (' + m.how + ', ' + Math.round(m.secs) + ' s)' }) } else if (m.type === 'done') ok(out); else if (m.type === 'error') no(new Error(m.message)) };
      w.postMessage({ type: 'run', base: A.BASE, prompt: o.prompt, seconds: o.seconds, seed: o.seed, takes: 1, slow: !!o.slow });
    });
  }

  /* ---------- online places (Gradio on Hugging Face) ---------- */
  function plain(m, t) {
    t = String(t || ''); if (/quota/i.test(t)) return m.label + ': the free minutes are used up for now.' + (!m.key || A.key() ? ' Try again later, or use another model.' : ' With your own free Hugging Face key (Settings, top right) you get more. Or use another model.');
    if (/queue|busy|too many/i.test(t)) return m.label + ' is very busy. Try again in a few minutes, or use another model.'; return m.label + ' did not make a sound' + (t && t !== 'null' ? ': ' + t.slice(0, 160) : m.key && !A.key() ? '. It often needs a free Hugging Face key (Settings, top right).' : '.') + ' Try again, or use another model.';
  }
  async function online(m, o, on) {
    var ac = new AbortController(), H = {}, k = A.key(), t0 = Date.now(), tick; STOP = function () { ac.abort() }; if (k && m.key) H.Authorization = 'Bearer ' + k;
    function net(u, i) { return fetch(m.host + u, Object.assign({ signal: ac.signal, headers: H }, i || {})).catch(function (e) { if (ac.signal.aborted) throw new Error('Stopped.'); throw new Error(m.label + ' cannot be reached. The place may be closed, or the internet is off. Use another model.') }) }
    try {
      if (m.film) { on('Sending ' + Math.round(o.video.size / 1024) + ' KB of the film', .1); var fd = new FormData(); fd.append('files', o.video, 'film.mp4'); var up = await net('/gradio_api/upload', { method: 'POST', body: fd }); if (!up.ok) throw new Error(plain(m, 'the film piece was not accepted (error ' + up.status + ')')); o.path = (await up.json())[0] }
      on('Asking ' + m.label, .15); var r = await net('/gradio_api/call/' + m.fn, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, H), body: JSON.stringify({ data: m.data(o) }) });
      if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Hugging Face did not accept the key. Check it in Settings.' : r.status === 503 || r.status === 404 ? m.label + ' is asleep or closed right now (error ' + r.status + '). Use another model.' : plain(m, 'error ' + r.status));
      var id = (await r.json()).event_id, s = await net('/gradio_api/call/' + m.fn + '/' + id), R = s.body.getReader(), D = new TextDecoder(), buf = '', res = null, end = Date.now() + 6 * 60000;
      tick = setInterval(function () { on(m.label + ' is working: ' + Math.round((Date.now() - t0) / 1000) + ' s', Math.min(.92, .2 + (Date.now() - t0) / 150000)); if (Date.now() > end) ac.abort() }, 1000);
      while (!res) { var q; try { q = await R.read() } catch (e) { throw new Error(Date.now() > end ? m.label + ' took longer than 6 minutes. Try again later, or use another model.' : 'Stopped.') } if (q.value) buf += D.decode(q.value, { stream: true }); var P = buf.split('\n\n'); buf = P.pop(); if (q.done && buf) { P.push(buf); buf = '' }
        P.forEach(function (x) { var ev = (/^event: (.*)$/m.exec(x) || [])[1], da = (/^data: (.*)$/m.exec(x) || [])[1]; if (ev === 'error') { var t = da; try { var j = JSON.parse(da); t = j && (j.error || j.message) || '' } catch (e) { } throw new Error(plain(m, t)) } if (ev === 'complete') res = JSON.parse(da) }); if (q.done && !res) throw new Error(plain(m, '')) }
      var f = res[0]; if (f && f.video) f = f.video; if (!f || !(f.url || f.path)) throw new Error(plain(m, typeof res[res.length - 1] === 'string' ? res[res.length - 1] : '')); on('Fetching the sound', .95);
      /* only from the place itself */ var g = await net('/gradio_api/file=' + (f.path || String(f.url).split('/file=')[1])); if (!g.ok) throw new Error(plain(m, 'the file could not be fetched')); return [{ blob: await g.blob(), how: 'made online in ' + Math.round((Date.now() - t0) / 1000) + ' s' }];
    } finally { clearInterval(tick) }
  }
  A.busy = false; A.stop = function () { if (STOP) STOP() };
  A.make = function (id, o, on) { var m = A.get(id); if (!m) return Promise.reject(new Error('Unknown model.')); if (A.busy) return Promise.reject(new Error('Another sound is being made. Wait for it, or press Stop.')); A.busy = true; o = Object.assign({ seconds: 6, seed: 1 + Math.floor(Math.random() * 99999) }, o); if (m.max) o.seconds = Math.min(m.max, o.seconds); return (id === 'sa3' ? local(o, on || function () { }) : online(m, o, on || function () { })).finally(function () { A.busy = false; STOP = null }) };
  /* a short silent piece of a Living Ink film, for the model that watches */
  A.piece = async function (P, from, sec, on) {
    var I = window.INK, st = I.film(P); delete st.notes_; var H = await I.desk(), r = await H.ask({ cmd: 'load', story: st }); if (!r || !r.ok) throw new Error('The film cannot be played yet.');
    var wide = P.format === 'long', quiet = new AudioBuffer({ length: Math.round(sec * 48000), numberOfChannels: 2, sampleRate: 48000 }), host = { direct: true, ask: function (q) { return H.ask(q.t == null ? q : Object.assign({}, q, { t: q.t + from })) } };
    var out = await window.EXPORTER.run(host, quiet, sec, wide, function (s, d) { on('Filming ' + sec + ' seconds for the model', .1 * (d || 0)) }, { w: wide ? 640 : 360, h: wide ? 360 : 640, fps: 16, br: 900e3, abr: 64000 }); return out.blob;
  };
})();
