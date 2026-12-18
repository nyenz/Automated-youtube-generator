// Narration in parts: several audio files of one video are joined in name order (silence trimmed, loudness matched, 0.6 s pause),
// reorder / replace / remove / add parts, an old single file becomes part 1, Listen and split works on the joined narration,
// and "Voice it in parts" cuts a long script into copyable pieces. Fits, phone, no errors.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
// make 3 parts of the long narration, cut in pauses; part 2 much quieter (a different session of the voice tool)
function wavRead(f){const b=fs.readFileSync(f);let o=12,fmt,data;while(o<b.length){const id=b.toString('ascii',o,o+4),sz=b.readUInt32LE(o+4);if(id==='fmt ')fmt={ch:b.readUInt16LE(o+10),sr:b.readUInt32LE(o+12)};if(id==='data'){data=b.subarray(o+8,o+8+sz);break}o+=8+sz}const n=data.length/2,s=new Float32Array(n);for(let i=0;i<n;i++)s[i]=data.readInt16LE(i*2)/32768;return {sr:fmt.sr,s}}
function wavWrite(f,sr,s){const b=Buffer.alloc(44+s.length*2);b.write('RIFF',0);b.writeUInt32LE(36+s.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(s.length*2,40);for(let i=0;i<s.length;i++)b.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(s[i]*32767))),44+i*2);fs.writeFileSync(f,b)}
const W=wavRead(SP+'/long.wav'),sr=W.sr;
function quietNear(t){let best=t*sr,bv=1e9;for(let c=Math.floor((t-6)*sr);c<(t+6)*sr;c+=sr/20){let e=0;for(let i=c;i<c+sr*.3;i++)e+=W.s[i]*W.s[i];if(e<bv){bv=e;best=c+sr*.15}}return Math.floor(best)}
const c1=quietNear(38),c2=quietNear(77);
const P1=W.s.slice(0,c1),P2=W.s.slice(c1,c2).map(x=>x*.35),P3=W.s.slice(c2);
wavWrite(SP+'/narr-part-1.wav',sr,P1);wavWrite(SP+'/narr-part-2.wav',sr,P2);wavWrite(SP+'/narr-part-3.wav',sr,P3);
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ctx=await b.newContext({viewport:{width:1366,height:720},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
const proj=n=>p.evaluate(n=>STORE.list().then(a=>a.filter(x=>x.name===n)[0]),n);
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);
// engine: voice parts
const vp=await p.evaluate(()=>{const t='One two three four five.\n\nSix seven eight nine ten.\n\nEleven twelve thirteen fourteen fifteen sixteen seventeen. Eighteen nineteen twenty.';const v=SCRIPTW.voiceParts(t,6);return {n:v.length,w:v.map(x=>x.words),all:v.map(x=>x.text).join(' ').split(/\s+/).length}});
ok(vp.n===4&&vp.all===20&&vp.w.every(x=>x<=7),'voice parts: cut at paragraph ends, a long paragraph at sentence ends, no word lost '+JSON.stringify(vp));
await p.click('.newcard');await p.fill('.modal input','Parts test');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
const script=fs.readFileSync(SP+'/script-long.txt','utf8');
await p.fill('textarea.area',script);await p.waitForTimeout(300);
ok(!(await p.locator('.collapse-head:has-text("Voice it in parts")').count()),'a short script needs no voice parts');
// three parts, picked out of order
await clear();await p.setInputFiles('.drop input[type=file]',[SP+'/narr-part-2.wav',SP+'/narr-part-3.wav',SP+'/narr-part-1.wav']);
await p.waitForFunction(()=>[...document.querySelectorAll('.toast')].some(t=>/Joined 3 parts/.test(t.innerText)),null,{timeout:30000}).catch(()=>{});
ok(/Joined 3 parts into one narration/.test(await toasts())&&/loudness matched/.test(await toasts()),'three files are joined into one narration, loudness matched: '+(await toasts()));
const names=await p.locator('.ap-row .nm').allInnerTexts();ok(names.join(',')==='narr-part-1.wav,narr-part-2.wav,narr-part-3.wav','joined in name order (part 1, 2, 3) even when picked out of order');
ok(/loudness ×/.test(await p.locator('.ap-row').nth(1).innerText()),'the quiet part 2 shows its loudness boost');
let P0=await proj('Parts test');const total=(P1.length+P2.length+P3.length)/sr;
ok(P0.audio.parts===3&&P0.audio.duration>total-8&&P0.audio.duration<total+2,'joined length makes sense ('+P0.audio.duration+' s from '+total.toFixed(1)+' s of parts, silences trimmed, 2 pauses added)');
const lv=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Parts test')[0];return STORE.getBlob(P.id+':audio').then(b=>b.arrayBuffer()).then(ab=>new OfflineAudioContext(1,1,44100).decodeAudioData(ab)).then(buf=>{const d=buf.getChannelData(0),sr=buf.sampleRate;const rms=(a,b)=>{let s=0,n=0;for(let i=Math.floor(a*sr);i<Math.floor(b*sr);i++){if(Math.abs(d[i])>.003){s+=d[i]*d[i];n++}}return Math.sqrt(s/Math.max(1,n))};let pk=0;for(let i=0;i<d.length;i++)pk=Math.max(pk,Math.abs(d[i]));return {a:rms(8,30),b:rms(45,68),pk,sr}})}));
ok(Math.abs(20*Math.log10(lv.a/lv.b))<3,'part 1 and the quiet part 2 now sound equally loud ('+(20*Math.log10(lv.a/lv.b)).toFixed(1)+' dB apart)');
ok(lv.pk<=.9&&lv.sr===44100,'the joined file never clips (peak '+lv.pk.toFixed(2)+'), 44.1 kHz');
// play a part
await clear();await p.locator('.ap-row').first().locator('button[aria-label="Play part 1"]').click();await p.waitForTimeout(500);
ok(await p.locator('.ap-row').first().locator('button[aria-label="Stop"]').count()===1&&!/bad/.test(await p.locator('.toast').evaluateAll(t=>t.map(x=>x.className).join(' '))),'hear one part (play / stop)');
await p.locator('.ap-row').first().locator('button[aria-label="Stop"]').click();await p.waitForTimeout(200);
// reorder
await p.locator('.ap-row').nth(1).locator('button[aria-label="Move up"]').click();await p.waitForFunction(()=>/narr-part-2/.test((document.querySelector('.ap-row .nm')||{}).innerText||''),null,{timeout:20000}).catch(()=>{});
ok((await p.locator('.ap-row .nm').first().innerText())==='narr-part-2.wav','move a part up: the order changes and it is joined again');
await p.locator('.ap-row').nth(1).locator('button[aria-label="Move up"]').click();await p.waitForFunction(()=>/narr-part-1/.test((document.querySelector('.ap-row .nm')||{}).innerText||''),null,{timeout:20000}).catch(()=>{});
// remove (asks first), then add it back
await p.locator('.ap-row').nth(2).locator('button[aria-label="Remove part 3"]').click();await p.waitForTimeout(300);ok(/Remove part 3/.test(await p.locator('.modal').last().innerText()),'remove asks first');
await p.click('.modal >> nth=-1 >> button:has-text("Remove it")');await p.waitForFunction(()=>document.querySelectorAll('.ap-row').length===2,null,{timeout:20000}).catch(()=>{});
ok(await p.locator('.ap-row').count()===2,'removed: 2 parts left, joined again');
await clear();await p.setInputFiles('.ap-box input[type=file][aria-label="Add audio parts"]',SP+'/narr-part-3.wav');await p.waitForFunction(()=>document.querySelectorAll('.ap-row').length===3,null,{timeout:20000}).catch(()=>{});
ok(await p.locator('.ap-row').count()===3&&(await p.locator('.ap-row .nm').nth(2).innerText())==='narr-part-3.wav','Add part puts it at the end');
// replace part 1 with itself
await clear();await p.setInputFiles('.ap-row >> nth=0 >> input[type=file]',SP+'/narr-part-1.wav');await p.waitForFunction(()=>[...document.querySelectorAll('.toast')].some(t=>/Joined 3 parts/.test(t.innerText)),null,{timeout:20000}).catch(()=>{});
ok(/Joined 3 parts/.test(await toasts())&&await p.locator('.ap-row').count()===3,'Replace a part');
// listen and split on the joined narration
await p.click('text=Listen and split into parts');await p.waitForSelector('.tl',{timeout:180000}).catch(()=>{});
P0=await proj('Parts test');ok(P0.timing&&P0.timing.words&&P0.timing.words.length>200&&Math.abs(P0.timing.duration-P0.audio.duration)<.5,'Listen and split works on the joined narration ('+(P0.timing?P0.timing.words.length+' words, '+P0.timing.method:'no timing')+')');
// changing the parts after timing resets the timing (with an undo snapshot)
await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.locator('.ap-row').nth(2).locator('button[aria-label="Move up"]').click();await p.waitForFunction(()=>[...document.querySelectorAll('.toast')].some(t=>/Listen and split" again/.test(t.innerText)),null,{timeout:20000}).catch(()=>{});
ok(/Listen and split" again/.test(await toasts())&&!(await proj('Parts test')).timing,'new order after timing: timing is cleared and you are told to listen again');
// voice parts for a long script
const long=script+'\n\n'+script;await p.fill('textarea.area',long);await p.waitForTimeout(300);await p.click('.tabs button:has-text("Write the script")');await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
ok(await p.locator('.collapse-head:has-text("Voice it in parts")').count()===1,'a long script shows "Voice it in parts"');
await p.click('.seg button:has-text("2:00")');await p.waitForTimeout(300);const rows=await p.locator('button:has-text("Copy part")').count();ok(rows>=2,'2:00 parts: '+rows+' copy buttons');
await p.click('button:has-text("Copy part 1")');await p.waitForTimeout(200);const cp=await p.evaluate(()=>navigator.clipboard.readText());ok(long.startsWith(cp.slice(0,60))&&cp.split(/\s+/).length<=330,'Copy part 1 gives the start of the script, at most 2:00 of words');
// an old single file becomes part 1
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Single then parts');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.setInputFiles('.drop input[type=file]',SP+'/narr-part-1.wav');await p.waitForTimeout(1200);
ok((await proj('Single then parts')).audio.name==='narr-part-1.wav'&&!(await proj('Single then parts')).audioParts,'one file works exactly as before (no joining)');
await clear();await p.setInputFiles('.ap-box input[type=file][aria-label="Add audio parts"]',SP+'/narr-part-2.wav');await p.waitForFunction(()=>[...document.querySelectorAll('.toast')].some(t=>/Joined 2 parts/.test(t.innerText)),null,{timeout:20000}).catch(()=>{});
const sp=await proj('Single then parts');ok(sp.audioParts&&sp.audioParts.length===2&&sp.audioParts[0].name==='narr-part-1.wav'&&sp.audio.parts===2,'Add part on a single file: the old file becomes part 1');
await p.reload();await p.waitForTimeout(1200);await p.click('.tabs button:has-text("Voice & audio")').catch(()=>{});await p.waitForTimeout(300);
ok(await p.locator('.ap-row').count()===2,'kept after reload');
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'page fits the window');
await p.setViewportSize({width:390,height:780});await p.waitForTimeout(400);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=392),'phone: no sideways spill');
await p.screenshot({path:SP+'/audio-parts-phone.png'});
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
