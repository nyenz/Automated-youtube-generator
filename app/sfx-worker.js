/* SFX worker — runs Stable Audio 3 Small SFX on this computer, away from the page, so the page never freezes. Powered by Stability AI.
   in:  {type:'get', base} download only | {type:'run', base, prompt, seconds, seed, takes}
   out: {type:'dl', loaded, total} | {type:'got'} | {type:'nospace'} (it works, but must be downloaded again next time) | {type:'step', text, done, of} | {type:'take', k, left, right, sr, how, secs} | {type:'done'} | {type:'error', message}
   The steps follow the reference pipeline: words -> conditioning, 8 ping-pong steps, decode in windows. */
const STORE = 'nyenz-models-v1', V = new URL('../vendor/sound-ai/', self.location.href).href;
const PARTS = { text: ['onnx/text_encoder_q4.onnx', 'onnx/text_encoder_q4-00.data', 'onnx/text_encoder_q4-01.data'], dit: ['onnx/dit_q4.onnx', 'onnx/dit_q4-00.data', 'onnx/dit_q4-01.data', 'onnx/dit_q4-02.data'], dec: ['onnx/decoder_q4.onnx', 'onnx/decoder_q4-00.data'] };
const SIZE = { 'onnx/text_encoder_q4.onnx': 586197, 'onnx/text_encoder_q4-00.data': 98697216, 'onnx/text_encoder_q4-01.data': 48193536, 'onnx/dit_q4.onnx': 2856888, 'onnx/dit_q4-00.data': 99934208, 'onnx/dit_q4-01.data': 99237888, 'onnx/dit_q4-02.data': 72529920, 'onnx/decoder_q4.onnx': 642289, 'onnx/decoder_q4-00.data': 30720000, 'tokenizer.json': 34400000 };
const TOTAL = Object.values(SIZE).reduce((a, b) => a + b, 0) + 28747738, GOT = {};
const say = (m, t) => postMessage(m, t || []);
/* a file is fetched once and kept; a broken download is never kept, so a retry goes on where it stopped */
async function file(url, name, size) {
  const c = await caches.open(STORE), hit = await c.match(url); if (hit) { const b = await hit.arrayBuffer(); if (!SIZE[name] || name === 'tokenizer.json' || b.byteLength === SIZE[name]) { GOT[name] = size || b.byteLength; tell(); return b } await c.delete(url) }
  let r; try { r = await fetch(url) } catch (e) { throw new Error('The download stopped. Check the internet and press the button again: finished parts are kept.') }
  if (!r.ok) throw new Error('The model could not be downloaded (error ' + r.status + ').');
  const R = r.body.getReader(), A = []; let n = 0; for (;;) { let q; try { q = await R.read() } catch (e) { throw new Error('The download stopped. Check the internet and press the button again: finished parts are kept.') } if (q.done) break; A.push(q.value); n += q.value.length; GOT[name] = n; tell() }
  if (SIZE[name] && name !== 'tokenizer.json' && n !== SIZE[name]) throw new Error('A part of the model arrived broken. Press the button again.');
  const o = new Uint8Array(n); let p = 0; for (const a of A) { o.set(a, p); p += a.length }
  try { await c.put(url, new Response(o, { headers: { 'content-type': 'application/octet-stream' } })) } catch (e) { if (!WARNED) { WARNED = 1; say({ type: 'nospace' }) } }
  return o.buffer;
}
let WARNED = 0, lastTell = 0; function tell() { const t = Date.now(); if (t - lastTell < 150) return; lastTell = t; say({ type: 'dl', loaded: Object.values(GOT).reduce((a, b) => a + b, 0), total: TOTAL }) }
async function all(base) { for (const f of ['tokenizer.json'].concat(PARTS.text, PARTS.dit, PARTS.dec)) await file(base + f, f); await file(V + 'ort-wasm-simd-threaded.asyncify.wasm', 'runtime', 28747738); say({ type: 'dl', loaded: TOTAL, total: TOTAL }) }

let ORT = null, S = {}, TOK = null, HOW = '';
async function sess(base, k) {
  if (S[k]) return S[k]; const P = PARTS[k], bufs = []; for (const f of P) bufs.push(new Uint8Array(await file(base + f, f)));
  const make = (ep) => ORT.InferenceSession.create(bufs[0], { executionProviders: ep, externalData: P.slice(1).map((f, i) => ({ path: f.split('/').pop(), data: bufs[i + 1] })), graphOptimizationLevel: 'all', logSeverityLevel: 3 });
  if (HOW !== 'processor') { try { S[k] = await make(['webgpu']); HOW = 'graphics chip'; return S[k] } catch (e) { const x = new Error('graphics ' + (e && e.message || e)); x.gpu = 1; throw x } }
  return (S[k] = await make(['wasm']));
}
/* two engines: one for the graphics chip (fast), one for the processor (slow, always works) */
async function engine() {
  const gpu = HOW !== 'processor', n = gpu ? 'ort-wasm-simd-threaded.asyncify' : 'ort-wasm-simd-threaded'; ORT = await import(V + (gpu ? 'ort.webgpu.min.mjs' : 'ort.wasm.min.mjs'));
  ORT.env.wasm.wasmBinary = await file(V + n + '.wasm', gpu ? 'runtime' : 'runtime2', gpu ? 28747738 : 14848852); ORT.env.wasm.wasmPaths = { mjs: V + n + '.mjs' }; ORT.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(6, navigator.hardwareConcurrency || 1) : 1;
}
function rng(seed) { let s = seed >>> 0 || 1, spare = null; const u = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }; return (n) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) { if (spare !== null) { o[i] = spare; spare = null; continue } const r = Math.sqrt(-2 * Math.log(1 - u())), a = 2 * Math.PI * u(); o[i] = r * Math.cos(a); spare = r * Math.sin(a) } return o } }
async function run(m) {
  const base = m.base, SR = 44100, DS = 4096, sec = Math.max(1, Math.min(30, m.seconds)), T = (t, d, s) => new ORT.Tensor(t, d, s);
  await all(base); say({ type: 'step', text: 'Starting the model', done: 0, of: 1 });
  if (!ORT) { if (m.slow || !navigator.gpu || !(await navigator.gpu.requestAdapter().catch(() => null))) HOW = 'processor'; await engine() }
  if (!TOK) { const K = await import(V + 'tokenizers.min.mjs'), j = JSON.parse(new TextDecoder().decode(await file(base + 'tokenizer.json', 'tokenizer.json'))); TOK = new K.Tokenizer(j, {}) }
  const ids = TOK.encode(m.prompt).ids.slice(0, 256), I = new BigInt64Array(256), A = new BigInt64Array(256); ids.forEach((v, i) => { I[i] = BigInt(v); A[i] = 1n });
  const text = await sess(base, 'text'), c = await text.run({ input_ids: T('int64', I, [1, 256]), attention_mask: T('int64', A, [1, 256]), seconds: T('float32', new Float32Array([sec]), [1]) });
  const cross = T('float32', (await c.cross_attn_cond.getData()).slice(), [1, 257, 768]), glob = T('float32', (await c.global_cond.getData()).slice(), [1, 768]);
  let n = Math.ceil(Math.floor((sec + 6) * SR) / DS); n += n % 2; const eff = Math.ceil(Math.floor(sec * SR) / DS), valid = Math.min(eff + Math.floor(6 * SR / DS), n), pad = new Uint8Array(n).map((_, i) => i < valid ? 1 : 0), N = 256 * n, ts = []; for (let i = 0; i <= 8; i++) { const t = 1 - i / 8; ts.push(i === 0 ? 1 : i === 8 ? 0 : 1 / (1 + Math.exp(2 - t * 8.2))) }
  const takes = Math.max(1, Math.min(6, m.takes || 1));
  for (let k = 0; k < takes; k++) {
    const t0 = Date.now(), gauss = rng((m.seed || 1) + k * 7919), dit = await sess(base, 'dit'); let x = gauss(N);
    for (let i = 0; i < 8; i++) { say({ type: 'step', text: 'Making take ' + (k + 1) + ' of ' + takes, done: k * 9 + i, of: takes * 9 }); const o = await dit.run({ x: T('float32', x, [1, 256, n]), t: T('float32', new Float32Array([ts[i]]), [1]), cross_attn_cond: cross, global_cond: glob, local_add_cond: T('float32', new Float32Array(257 * n), [1, 257, n]), padding_mask: T('bool', pad, [1, n]) }), v = await o.v.getData(), z = gauss(N), y = new Float32Array(N), b = ts[i + 1]; for (let j = 0; j < N; j++) y[j] = (1 - b) * (x[j] - ts[i] * v[j]) + b * z[j]; o.v.dispose && o.v.dispose(); x = y }
    say({ type: 'step', text: 'Finishing take ' + (k + 1) + ' of ' + takes, done: k * 9 + 8, of: takes * 9 });
    const dec = await sess(base, 'dec'), size = 128, hop = 96, out = [new Float32Array(n * DS), new Float32Array(n * DS)], one = async (a, w) => { const l = new Float32Array(256 * w); for (let q = 0; q < 256; q++) l.set(x.subarray(q * n + a, q * n + a + w), q * w); const o = await dec.run({ latents: T('float32', l, [1, 256, w]), noise_latents: T('float32', gauss(256 * w), [1, 256, w]), noise_tokens: T('float32', gauss(w * 16 * 768), [w, 16, 768]) }), d = (await o.audio.getData()).slice(); o.audio.dispose && o.audio.dispose(); return d };
    if (n < size) { const d = await one(0, n); out[0].set(d.subarray(0, n * DS)); out[1].set(d.subarray(n * DS, 2 * n * DS)) } else { const st = []; for (let a = 0; a <= n - size; a += hop) st.push(a); if (st[st.length - 1] !== n - size) st.push(n - size); for (let q = 0; q < st.length; q++) { const d = await one(st[q], size), L = q ? 16 * DS : 0, W = size * DS; for (let ch = 0; ch < 2; ch++) out[ch].set(d.subarray(ch * W + L, ch * W + W), st[q] * DS + L) } }
    const len = Math.floor(sec * SR), l = out[0].slice(0, len), r = out[1].slice(0, len); let pk = 0, nan = 0; for (let i = 0; i < len; i++) { if (l[i] !== l[i]) nan++; pk = Math.max(pk, Math.abs(l[i]), Math.abs(r[i])) }
    if (nan || !(pk > 1e-4)) { if (HOW !== 'processor') { const x = new Error('no sound'); x.gpu = 1; throw x } throw new Error('The model gave no sound for these words. Try other words.') }
    say({ type: 'take', k, left: l, right: r, sr: SR, how: HOW, secs: (Date.now() - t0) / 1000 }, [l.buffer, r.buffer]);
  }
  say({ type: 'done' });
}
onmessage = (ev) => { const m = ev.data; (m.type === 'get' ? all(m.base).then(() => say({ type: 'got' })) : run(m).catch((e) => { /* any trouble with the graphics chip: once more on the processor */ if (HOW === 'processor') throw e; HOW = 'processor'; ORT = null; S = {}; say({ type: 'step', text: 'The graphics chip could not do it (' + String(e && e.message || e).slice(0, 80) + '). Trying the processor, slower', done: 0, of: 1 }); return run(m) })).catch((e) => { let t = String(e && e.message || e); if (/memory|allocat|bad_alloc/i.test(t)) t = 'This computer has not enough free memory right now. Close other programs and try again.'; say({ type: 'error', message: t }) }) };
