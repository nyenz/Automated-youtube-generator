/* YOUTUBE: send a finished video straight to your own channel.
   Uses YouTube's official upload API from this page. Your Google sign-in happens in Google's own window;
   the app never sees your password. The sign-in (a token) lives only in memory and ends after about an hour.
   Needs a free "OAuth client ID" from Google Cloud (Settings -> YouTube), made once. */
(function () {
  var Y = {}, TOKEN = null, TOKEN_END = 0, GIS = null, CH = null;
  var SCOPE = 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube';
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
          callback: function (r) { if (r && r.access_token) { TOKEN = r.access_token; TOKEN_END = Date.now() + (+r.expires_in || 3600) * 1000; res() } else rej(new Error(nice(r && r.error) || 'Google did not allow the sign-in.')) },
          error_callback: function (e) { rej(new Error(e && e.type === 'popup_closed' ? 'The Google window was closed before you finished.' : e && e.type === 'popup_failed_to_open' ? 'The browser blocked the Google window. Allow pop-ups for this site and try again.' : 'Google sign-in did not finish.')) } });
        c.requestAccessToken({ prompt: TOKEN ? '' : 'consent' });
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
    var status = { privacyStatus: o.privacy || 'private', selfDeclaredMadeForKids: !!o.forKids, containsSyntheticMedia: !!o.synthetic, embeddable: true };
    if (o.publishAt && o.privacy === 'private') status.publishAt = new Date(o.publishAt).toISOString();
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
  /* playlist by name: found among yours, or made (with the same privacy as the video, never more open) */
  Y.addToPlaylist = function (videoId, name, privacy) {
    name = String(name || '').trim().slice(0, 150); if (!name) return Promise.resolve(null);
    function find(token) { return api('GET', 'playlists?part=snippet&mine=true&maxResults=50' + (token ? '&pageToken=' + token : '')).then(function (j) { var hit = (j.items || []).filter(function (p) { return p.snippet.title.trim().toLowerCase() === name.toLowerCase() })[0]; return hit || (j.nextPageToken ? find(j.nextPageToken) : null) }) }
    return find('').then(function (pl) {
      return pl ? { pl: pl, made: false } : api('POST', 'playlists?part=snippet,status', { snippet: { title: name }, status: { privacyStatus: privacy === 'private' ? 'private' : privacy === 'unlisted' ? 'unlisted' : 'public' } }).then(function (p) { return { pl: p, made: true } });
    }).then(function (o) { return api('POST', 'playlistItems?part=snippet', { snippet: { playlistId: o.pl.id, resourceId: { kind: 'youtube#video', videoId: videoId } } }).then(function () { return { id: o.pl.id, title: o.pl.snippet.title, made: o.made } }) });
  };
  Y.link = function (id) { return 'https://youtu.be/' + id };
  Y.studio = function (id) { return 'https://studio.youtube.com/video/' + id + '/edit' };
  /* for tests: pretend to be signed in */
  Y._fake = function (tok, ch) { TOKEN = tok; TOKEN_END = Date.now() + 3600e3; CH = ch };
  window.YOUTUBE = Y;
})();
