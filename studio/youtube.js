/* YOUTUBE: send a finished video straight to your own channel.
   Uses YouTube's official upload API from this page. Your Google sign-in happens in Google's own window;
   the app never sees your password. The sign-in (a token) lives only in memory and ends after about an hour.
   Needs a free "OAuth client ID" from Google Cloud (Settings -> YouTube), made once. */
(function () {
  var Y = {}, TOKEN = null, TOKEN_END = 0, GIS = null, CH = null, TOKEN_R = null;
  /* upload + manage your videos and playlists + captions and comments (force-ssl is what YouTube asks for those two) */
  var SCOPE = 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.force-ssl';
  var API = 'https://www.googleapis.com/youtube/v3/', UP = 'https://www.googleapis.com/upload/youtube/v3/';

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; if (v) localStorage.setItem(k, v); else localStorage.removeItem(k) } catch (e) { return '' } }
  Y.clientId = function (v) { if (v !== undefined) { ls('studio.ytClient', String(v || '').trim()); TOKEN = null; CH = null } return ls('studio.ytClient') };
  Y.validId = function (v) { return /^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/i.test(String(v || '').trim()) };
  Y.ready = function () { return !!(TOKEN && Date.now() < TOKEN_END - 60000) };
  Y.channel = function () { return CH };
  Y.playlistName = function (v) { if (v !== undefined) ls('studio.ytPlaylist', String(v || '').trim()); return ls('studio.ytPlaylist') };

  /* Google's sign-in library: loaded only when you press Connect */
  function loadGis() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    if (GIS) return GIS;
    GIS = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = function () { res() }; s.onerror = function () { GIS = null; rej(new Error('Google sign-in could not load. Check the internet connection and try again.')) };
      document.head.appendChild(s);
    });
    return GIS;
  }
  /* opens Google's window: pick your channel's account and allow uploads */
  Y.connect = function () {
    var id = Y.clientId();
    if (!Y.validId(id)) return Promise.reject(new Error('Add your YouTube client ID first (it ends with .apps.googleusercontent.com).'));
    return loadGis().then(function () {
      return new Promise(function (res, rej) {
        var c = google.accounts.oauth2.initTokenClient({ client_id: id, scope: SCOPE,
          callback: function (r) { if (r && r.access_token) { TOKEN_R = r; TOKEN = r.access_token; TOKEN_END = Date.now() + (+r.expires_in || 3600) * 1000; res() } else rej(new Error(nice(r && r.error) || 'Google did not allow the sign-in.')) },
          error_callback: function (e) { rej(new Error(e && e.type === 'popup_closed' ? 'The Google window was closed before you finished.' : e && e.type === 'popup_failed_to_open' ? 'The browser blocked the Google window. Allow pop-ups for this site and try again.' : 'Google sign-in did not finish.')) } });
        c.requestAccessToken({ prompt: TOKEN ? '' : 'consent' });
      });
    }).then(function () {
      return new Promise(function (res, rej) { // older sign-ins did not allow captions and comments: say so plainly
        if (google.accounts.oauth2.hasGrantedAllScopes && TOKEN_R && !google.accounts.oauth2.hasGrantedAllScopes(TOKEN_R, 'https://www.googleapis.com/auth/youtube.force-ssl')) Y.partial = true; else Y.partial = false; res();
      });
    }).then(function () { return api('GET', 'channels?part=snippet,status&mine=true') }).then(function (j) {
      var it = j.items && j.items[0]; if (!it) throw new Error('This Google account has no YouTube channel. Sign in with the account that owns your channel.');
      CH = { id: it.id, title: it.snippet.title, thumb: it.snippet.thumbnails && it.snippet.thumbnails['default'] && it.snippet.thumbnails['default'].url, longOk: it.status && it.status.longUploadsStatus };
      return CH;
    });
  };
  Y.disconnect = function () { if (TOKEN && window.google && google.accounts) try { google.accounts.oauth2.revoke(TOKEN, function () { }) } catch (e) { } TOKEN = null; CH = null };

  function nice(code, msg) {
    var m = { access_denied: 'You said no in the Google window, so nothing was allowed.', quotaExceeded: 'Today\'s YouTube upload limit for your Google project is used up. Try again tomorrow (it resets at midnight US Pacific time).',
      uploadLimitExceeded: 'YouTube says this channel has reached its upload limit for now. Try again later.', forbidden: 'YouTube refused. Check that you signed in with the account that owns the channel.',
      youtubeSignupRequired: 'This Google account has no YouTube channel yet.', invalidTitle: 'YouTube did not accept the title (max 100 characters, no < or >).', invalidDescription: 'YouTube did not accept the description (max 5,000 characters, no < or >).',
      invalidTags: 'YouTube did not accept the tags (500 characters together at most).', mediaBodyRequired: 'The video file is missing.', uploadRateLimitExceeded: 'Too many uploads in a short time. Wait a few minutes.' };
    if (code && m[code]) return m[code];
    if (/verif|phone|custom thumbnail|permission/i.test(msg || '')) return 'YouTube says the channel must be verified first (Studio > Settings > Channel > Feature eligibility: verify with your phone). ' + (msg || '');
    return msg || code || '';
  }
  function fail(r, j) { var e = j && j.error, reason = e && e.errors && e.errors[0] && e.errors[0].reason; var err = new Error(nice(reason, e && e.message) || ('YouTube answered ' + r.status + '.')); err.reason = reason; err.status = r.status; return err }
  function api(method, path, body) {
    if (!Y.ready()) return Promise.reject(new Error('The sign-in ended. Press Connect again.'));
    return fetch(API + path, { method: method, headers: Object.assign({ Authorization: 'Bearer ' + TOKEN }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : {} } catch (e) { } if (!r.ok) throw fail(r, j); return j || {} }) });
  }

  /* the video's words, cleaned to what YouTube accepts */
  Y.meta = function (o) {
    function clean(s) { return String(s || '').replace(/[<>]/g, '') }
    var tags = [], len = 0;
    (o.tags || []).forEach(function (t) { t = clean(t).replace(/,/g, ' ').trim(); if (!t) return; var add = t.length + (/\s/.test(t) ? 2 : 0) + (tags.length ? 1 : 0); if (len + add <= 490 && tags.indexOf(t) < 0) { tags.push(t); len += add } });
    var snippet = { title: clean(o.title).slice(0, 100), description: clean(o.description).slice(0, 5000), tags: tags, categoryId: o.categoryId || '27', defaultLanguage: 'en', defaultAudioLanguage: 'en' };
    var status = { privacyStatus: o.publishAt ? 'private' : o.privacy || 'private', selfDeclaredMadeForKids: !!o.forKids, containsSyntheticMedia: !!o.synthetic, embeddable: true, publicStatsViewable: true, license: 'youtube' };
    if (o.publishAt) status.publishAt = new Date(o.publishAt).toISOString(); // scheduled: private until then, then public by itself
    return { snippet: snippet, status: status };
  };
  Y.category = function (txt) { return /science|tech/i.test(txt || '') ? '28' : '27' };

  /* resumable upload, with progress; returns the new video's id */
  Y.upload = function (blob, meta, onProgress) {
    if (!Y.ready()) return Promise.reject(new Error('The sign-in ended. Press Connect again.'));
    return fetch(UP + 'videos?uploadType=resumable&part=snippet,status', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': blob.type || 'video/mp4', 'X-Upload-Content-Length': String(blob.size) }, body: JSON.stringify(meta) })
      .then(function (r) { if (!r.ok) return r.text().then(function (t) { var j = null; try { j = JSON.parse(t) } catch (e) { } throw fail(r, j) }); var loc = r.headers.get('Location'); if (!loc) throw new Error('YouTube did not give an upload address. Try again.'); return loc })
      .then(function (loc) {
        return new Promise(function (res, rej) {
          var x = new XMLHttpRequest(); Y._xhr = x; x.open('PUT', loc); x.setRequestHeader('Authorization', 'Bearer ' + TOKEN); x.setRequestHeader('Content-Type', blob.type || 'video/mp4');
          x.upload.onprogress = function (e) { if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total) };
          x.onload = function () { Y._xhr = null; var j = null; try { j = JSON.parse(x.responseText) } catch (e) { } if (x.status >= 200 && x.status < 300 && j && j.id) res(j); else rej(fail({ status: x.status }, j)) };
          x.onerror = function () { Y._xhr = null; rej(new Error('The connection dropped during the upload. Nothing is published; press Upload again.')) };
          x.onabort = function () { Y._xhr = null; rej(new Error('Upload stopped.')) };
          x.send(blob);
        });
      });
  };
  Y.cancel = function () { if (Y._xhr) Y._xhr.abort() };

  /* thumbnail: at most 2 MB, so a big picture is made into a 1280-wide JPEG first */
  function shrink(blob) {
    if (blob.size <= 2000000) return Promise.resolve(blob);
    return new Promise(function (res, rej) {
      var img = new Image(); img.onload = function () {
        var w = Math.min(1280, img.naturalWidth), hgt = Math.round(img.naturalHeight * w / img.naturalWidth), c = document.createElement('canvas'); c.width = w; c.height = hgt; c.getContext('2d').drawImage(img, 0, 0, w, hgt);
        (function tryQ(q) { c.toBlob(function (b) { if (b && (b.size <= 2000000 || q < .5)) res(b); else tryQ(q - .1) }, 'image/jpeg', q) })(.9);
      }; img.onerror = function () { rej(new Error('The thumbnail picture could not be read.')) }; img.src = URL.createObjectURL(blob);
    });
  }
  Y.thumbnail = function (videoId, blob) {
    return shrink(blob).then(function (b) {
      return fetch(UP + 'thumbnails/set?videoId=' + encodeURIComponent(videoId), { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': b.type || 'image/jpeg' }, body: b })
        .then(function (r) { if (!r.ok) return r.text().then(function (t) { var j = null; try { j = JSON.parse(t) } catch (e) { } throw fail(r, j) }) });
    });
  };
  /* playlist by name: found among yours, or made with its description (with the same privacy as the video, never more open).
     A private playlist is opened up when a public video goes in; an empty description is filled. Gives back the video before this one. */
  Y.addToPlaylist = function (videoId, name, privacy, desc) {
    name = String(name || '').trim().slice(0, 150); if (!name) return Promise.resolve(null);
    function find(token) { return api('GET', 'playlists?part=snippet&mine=true&maxResults=50' + (token ? '&pageToken=' + token : '')).then(function (j) { var hit = (j.items || []).filter(function (p) { return p.snippet.title.trim().toLowerCase() === name.toLowerCase() })[0]; return hit || (j.nextPageToken ? find(j.nextPageToken) : null) }) }
    return find('').then(function (pl) {
      var pv = privacy === 'private' ? 'private' : privacy === 'unlisted' ? 'unlisted' : 'public', d = String(desc || '').replace(/[<>]/g, '').slice(0, 5000);
      if (!pl) return api('POST', 'playlists?part=snippet,status', { snippet: { title: name, description: d, defaultLanguage: 'en' }, status: { privacyStatus: pv } }).then(function (p) { return { pl: p, made: true } });
      var rank = { 'private': 0, unlisted: 1, 'public': 2 }, cur = (pl.status && pl.status.privacyStatus) || 'public', needD = d && !(pl.snippet.description || '').trim(), needP = rank[pv] > rank[cur];
      if (!needD && !needP) return { pl: pl, made: false };
      return api('PUT', 'playlists?part=snippet,status', { id: pl.id, snippet: { title: pl.snippet.title, description: needD ? d : pl.snippet.description || '' }, status: { privacyStatus: needP ? pv : cur } }).then(function () { return { pl: pl, made: false, opened: needP, described: needD } }, function () { return { pl: pl, made: false } });
    }).then(function (o) {
      return Y.playlistLast(o.pl.id).catch(function () { return null }).then(function (prev) {
        return api('POST', 'playlistItems?part=snippet', { snippet: { playlistId: o.pl.id, resourceId: { kind: 'youtube#video', videoId: videoId } } }).then(function () { return { id: o.pl.id, title: o.pl.snippet.title, made: o.made, opened: o.opened, described: o.described, prev: prev && prev.id !== videoId ? prev : null } });
      });
    });
  };
  /* the last video already in a playlist (for "Previous video" links) */
  Y.playlistLast = function (plId) {
    function page(token, last) { return api('GET', 'playlistItems?part=snippet&maxResults=50&playlistId=' + encodeURIComponent(plId) + (token ? '&pageToken=' + token : '')).then(function (j) { var it = (j.items || []).slice(-1)[0]; last = it ? { id: it.snippet.resourceId.videoId, title: it.snippet.title } : last; return j.nextPageToken ? page(j.nextPageToken, last) : last }) }
    return page('', null);
  };
  /* captions from the app's own word timings (SRT), sent as a finished track */
  Y.srt = function (words, opt) {
    opt = opt || {}; var max = opt.max || 42, gap = opt.gap || .7, out = [], cur = null;
    function ts(t) { t = Math.max(0, t); var hh = Math.floor(t / 3600), mm = Math.floor(t / 60) % 60, ss = Math.floor(t) % 60, ms = Math.round((t - Math.floor(t)) * 1000); if (ms === 1000) { ms = 999 } function p(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n } return p(hh, 2) + ':' + p(mm, 2) + ':' + p(ss, 2) + ',' + p(ms, 3) }
    (words || []).forEach(function (w) {
      var txt = String(w[0] || '').trim(); if (!txt) return; var a = +w[1] || 0, b = +w[2] || a + .3;
      if (cur && (cur.t.length + 1 + txt.length > max || a - cur.b > gap || /[.!?]$/.test(cur.t))) { out.push(cur); cur = null }
      if (!cur) cur = { a: a, b: b, t: txt }; else { cur.t += ' ' + txt; cur.b = b }
    });
    if (cur) out.push(cur);
    return out.map(function (c, i) { var nx = out[i + 1], end = Math.max(c.b, c.a + .8); if (nx) end = Math.min(end, nx.a - .01); return (i + 1) + '\n' + ts(c.a) + ' --> ' + ts(end) + '\n' + c.t + '\n' }).join('\n');
  };
  Y.captions = function (videoId, srt, lang) {
    if (!Y.ready()) return Promise.reject(new Error('The sign-in ended. Press Connect again.'));
    var bd = 'nyenz' + Date.now(), meta = { snippet: { videoId: videoId, language: lang || 'en', name: 'English', isDraft: false } };
    var body = '--' + bd + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) + '\r\n--' + bd + '\r\nContent-Type: application/octet-stream\r\n\r\n' + srt + '\r\n--' + bd + '--';
    return fetch(UP + 'captions?uploadType=multipart&part=snippet', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'multipart/related; boundary=' + bd }, body: body })
      .then(function (r) { return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : {} } catch (e) { } if (!r.ok) throw fail(r, j); return j || {} }) });
  };
  /* the first comment under the video (YouTube does not let apps pin it: one tap on your phone or in Studio) */
  Y.comment = function (videoId, text) { return api('POST', 'commentThreads?part=snippet', { snippet: { videoId: videoId, topLevelComment: { snippet: { textOriginal: String(text || '').slice(0, 9000) } } } }) };
  /* where the video stands on YouTube: uploaded, processing, done, failed or rejected */
  Y.status = function (videoId) {
    return api('GET', 'videos?part=status,processingDetails,snippet&id=' + encodeURIComponent(videoId)).then(function (j) {
      var it = j.items && j.items[0]; if (!it) return { gone: true };
      var st = it.status || {}, pd = it.processingDetails || {}, th = (it.snippet && it.snippet.thumbnails) || {};
      return { upload: st.uploadStatus, privacy: st.privacyStatus, publishAt: st.publishAt, failure: st.failureReason, rejection: st.rejectionReason, processing: pd.processingStatus, left: pd.processingProgress && +pd.processingProgress.timeLeftMs || null,
        title: it.snippet && it.snippet.title, customThumb: !!(th.maxres || th.standard) };
    });
  };
  /* change a video's description (e.g. add a link to the twin that went up later) */
  Y.editDescription = function (videoId, fn) {
    return api('GET', 'videos?part=snippet&id=' + encodeURIComponent(videoId)).then(function (j) {
      var it = j.items && j.items[0]; if (!it) throw new Error('That video is no longer on the channel.');
      var sn = it.snippet, d = fn(sn.description || ''); if (d == null || d === sn.description) return false;
      return api('PUT', 'videos?part=snippet', { id: videoId, snippet: { title: sn.title, description: String(d).replace(/[<>]/g, '').slice(0, 5000), tags: sn.tags, categoryId: sn.categoryId, defaultLanguage: sn.defaultLanguage, defaultAudioLanguage: sn.defaultAudioLanguage } }).then(function () { return true });
    });
  };
  Y.goPublic = function (videoId) { return api('GET', 'videos?part=status&id=' + encodeURIComponent(videoId)).then(function (j) { var it = j.items && j.items[0]; if (!it) throw new Error('That video is no longer on the channel.'); var st = it.status; st.privacyStatus = 'public'; delete st.publishAt; delete st.uploadStatus; delete st.failureReason; delete st.rejectionReason; return api('PUT', 'videos?part=status', { id: videoId, status: st }) }) };
  Y.link = function (id) { return 'https://youtu.be/' + id };
  Y.studio = function (id) { return 'https://studio.youtube.com/video/' + id + '/edit' };
  /* for tests: pretend to be signed in */
  Y._fake = function (tok, ch) { TOKEN = tok; TOKEN_END = Date.now() + 3600e3; CH = ch };
  window.YOUTUBE = Y;
})();
