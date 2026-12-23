/* EXPORT — the finished MP4: every frame drawn by the project file (seek), the soundtrack mixed by SOUND, encoded in the browser.
   H.264 + AAC in an MP4 when the browser can (Chrome and Edge can); otherwise VP9 + Opus in a WebM. */
(function () {
  'use strict';
  var X = {}; window.EXPORTER = X;
  var CANCEL = false;
  X.cancel = function () { CANCEL = true };
  X.supported = function () { return !!(window.VideoEncoder && window.AudioEncoder && window.VideoFrame) };
  function pick(W, H, FPS, br, abr) {
    var vids = [{ c: 'avc1.640028', fmt: 'mp4' }, { c: 'avc1.4d0028', fmt: 'mp4' }, { c: 'avc1.42003e', fmt: 'mp4' }, { c: 'vp09.00.40.08', fmt: 'webm' }, { c: 'vp8', fmt: 'webm' }];
    return vids.reduce(function (pr, v) {
      return pr.then(function (got) {
        if (got) return got;
        var cfg = { codec: v.c, width: W, height: H, bitrate: br, framerate: FPS }; if (v.fmt === 'mp4') cfg.avc = { format: 'avc' };
        return VideoEncoder.isConfigSupported(cfg).then(function (r) {
          if (!r.supported) return null;
          var auds = v.fmt === 'mp4' ? [['mp4a.40.2', 'aac'], ['opus', 'opus']] : [['opus', 'A_OPUS']];
          return auds.reduce(function (p2, a) { return p2.then(function (g) { if (g) return g; var ac = { codec: a[0], sampleRate: 48000, numberOfChannels: 2, bitrate: abr || 192000 }; return AudioEncoder.isConfigSupported(ac).then(function (ra) { return ra.supported ? { fmt: v.fmt, vcfg: cfg, acfg: ac, amux: a[1] } : null }).catch(function () { return null }) }) }, Promise.resolve(null));
        }).catch(function () { return null });
      });
    }, Promise.resolve(null));
  }
  /* the small copy (to send in a chat): picture size, frame rate and bitrate chosen so the file lands near MB megabytes */
  X.SMALL_MB = 22;
  X.small = function (dur, wide) {
    var abr = 96000, v = X.SMALL_MB * 8e6 / Math.max(1, dur) - abr, q = v >= 900e3 ? [1280, 720, 30, 1500e3] : v >= 350e3 ? [854, 480, 24, 900e3] : [640, 360, 15, 350e3];
    return { w: wide ? q[0] : q[1], h: wide ? q[1] : q[0], fps: q[2], br: Math.round(Math.max(110e3, Math.min(q[3], v))), abr: abr };
  };
  /* host: the project file frame; mix: AudioBuffer; onProgress(stage, done 0..1, secondsLeft); size: null (full quality) or X.small() */
  X.run = async function (host, mix, dur, wide, onProgress, size) {
    CANCEL = false;
    var W = size ? size.w : wide ? 1920 : 1080, H = size ? size.h : wide ? 1080 : 1920, FPS = size ? size.fps : 30, N = Math.ceil(dur * FPS);
    var P = await pick(W, H, FPS, size ? size.br : 12e6, size && size.abr);
    if (!P) throw new Error('This browser cannot make video files. Use Chrome or Edge on a computer.');
    var mp4 = P.fmt === 'mp4', Mx = mp4 ? window.Mp4Muxer : window.WebMMuxer, target = new Mx.ArrayBufferTarget();
    var muxer = mp4 ? new Mx.Muxer({ target: target, video: { codec: 'avc', width: W, height: H, frameRate: FPS }, audio: { codec: P.amux, sampleRate: 48000, numberOfChannels: 2 }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' })
      : new Mx.Muxer({ target: target, video: { codec: P.vcfg.codec === 'vp8' ? 'V_VP8' : 'V_VP9', width: W, height: H, frameRate: FPS }, audio: { codec: 'A_OPUS', sampleRate: 48000, numberOfChannels: 2 }, firstTimestampBehavior: 'offset' });
    onProgress && onProgress('audio', 0, 0);
    var aq = [], aerr = null, aenc = new AudioEncoder({ output: function (c, m) { aq.push([c, m]) }, error: function (e) { aerr = e } });
    aenc.configure(P.acfg);
    var A1 = Math.min(mix.length, Math.round(dur * 48000)), L = mix.getChannelData(0), R = mix.numberOfChannels > 1 ? mix.getChannelData(1) : L, step = 4800;
    for (var i = 0; i < A1; i += step) {
      var n = Math.min(step, A1 - i), buf = new Float32Array(n * 2); buf.set(L.subarray(i, i + n), 0); buf.set(R.subarray(i, i + n), n);
      var ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / 48000 * 1e6), data: buf });
      aenc.encode(ad); ad.close();
    }
    await aenc.flush(); if (aerr) throw aerr;
    var ai = 0;
    function flushAudio(ts) { while (ai < aq.length && aq[ai][0].timestamp <= ts) { muxer.addAudioChunk(aq[ai][0], aq[ai][1]); ai++ } }
    var verr = null, venc = new VideoEncoder({ output: function (c, m) { flushAudio(c.timestamp); muxer.addVideoChunk(c, m) }, error: function (e) { verr = e } });
    venc.configure(P.vcfg);
    var t0 = performance.now(), AHEAD = 3, slots = [], Q = {};
    for (var q0 = 0; q0 < AHEAD + 1; q0++) slots.push(document.createElement('canvas'));
    /* the next pictures are already being drawn while this one is packed: same pictures, less waiting */
    async function picture(f) {
      var t = Math.min(dur - .001, f / FPS), svg, src;
      if (host.direct) {      // Living Ink hands over the finished picture itself: no detour, no loss
        src = await host.ask({ cmd: 'bitmap', t: t, w: W, h: H }) || await host.ask({ cmd: 'bitmap', t: t, w: W, h: H });
        if (!src || src.error) throw new Error('Picture ' + f + ' could not be drawn.' + (src && src.error ? ' ' + src.error : ''));
        return src;
      }
      svg = await host.ask({ cmd: 'frame', t: t });
      if (!svg || typeof svg !== 'string') svg = await host.ask({ cmd: 'frame', t: t });      // one slow picture must not stop a whole video: ask once more
      if (!svg || typeof svg !== 'string') throw new Error('Frame ' + f + ' could not be drawn.');
      return window.GK.raster(svg, W, H, slots[f % slots.length]);
    }
    function ahead(f) { for (var k = f; k <= Math.min(N - 1, f + AHEAD); k++) if (!Q[k]) { Q[k] = picture(k); Q[k].catch(function () { }) } }
    for (var f = 0; f < N; f++) {
      if (CANCEL) throw new Error('Export stopped.');
      ahead(f); var src = await Q[f]; delete Q[f];
      var vf = new VideoFrame(src, { timestamp: Math.round(f * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
      venc.encode(vf, { keyFrame: f % (FPS * 2) === 0 }); vf.close(); if (src.close) src.close();
      if (verr) throw verr;
      while (venc.encodeQueueSize > 6) await new Promise(function (r) { setTimeout(r, 4) });
      if (f % 6 === 0) { var el = (performance.now() - t0) / 1000; onProgress && onProgress('video', f / N, f ? el / f * (N - f) : 0); await new Promise(function (r) { setTimeout(r, 0) }) }
    }
    await venc.flush(); if (verr) throw verr; flushAudio(1e15);
    muxer.finalize();
    onProgress && onProgress('done', 1, 0);
    return { blob: new Blob([target.buffer], { type: mp4 ? 'video/mp4' : 'video/webm' }), ext: mp4 ? 'mp4' : 'webm', seconds: (performance.now() - t0) / 1000 };
  };
})();
