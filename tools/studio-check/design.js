// Sound design by prompt (studio/sfxdesign.js, rules in docs/SOUND-GUIDE.md part B):
// engine physics (distance, carry, air, Doppler, arrival delay, under water), cleaning replies, the library (versions, undo, file),
// and the app: plan prompt N01 -> paste plan -> design prompt D01 -> paste designs -> built and placed -> hear, mix, variation,
// library window (layers, near/far, spaces, change with Sonnet, undo, delete), kept after reload, reused by a new video, fits.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:1366,height:720},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);

// ---------- the engine ----------
const eng=await p.evaluate(async()=>{
  const o={};const ex=SFXD.normDesign(SFXD.EXAMPLE);o.exOk=ex.ok&&ex.problems.length===0&&ex.design.layers.length===5;
  const seven=SFXD.normDesign(Object.assign({},SFXD.EXAMPLE,{layers:SFXD.EXAMPLE.layers.concat(SFXD.EXAMPLE.layers.slice(0,2))}));o.seven=seven.design.layers.length===5&&seven.problems.some(p=>/only the first 5/.test(p.text));
  o.noLayers=!SFXD.normDesign({id:'x',name:'x'}).ok;o.badType=!SFXD.normDesign({id:'x',layers:[{name:'a',source:{type:'laser'}}]}).ok;
  o.clamp=SFXD.normDesign({id:'Big Bang!!',layers:[{name:'a',level:9,carry:-3,source:{type:'tone',freq:99999}}]}).design;
  const d=ex.design,runs=[];
  for(const mv of Object.keys(SFXD.MOVES))for(const sp of Object.keys(SFXD.SPACES)){const m={time:0,end:6,path:SFXD.MOVES[mv].path(6),space:sp};const buf=await SFXD.render(d,m);const c=SFXD.check(buf,d,m);if(!c.pass)runs.push(mv+'/'+sp+': '+c.lines.filter(l=>!l.ok).map(l=>l.label+'='+l.val).join(';'))}
  o.runs=runs;o.nRuns=Object.keys(SFXD.MOVES).length*Object.keys(SFXD.SPACES).length;
  const meas=async(des,m)=>FORGE.measure(await SFXD.render(SFXD.normDesign(des).design,m));
  const near=await meas(SFXD.EXAMPLE,{end:4,path:[[0,5,0]],space:'open'}),far=await meas(SFXD.EXAMPLE,{end:4,path:[[0,400,0]],space:'open'});
  o.quieter=far.peakDb<near.peakDb-15;o.duller=far.highs<near.highs*.8;o.near=near;o.far=far;
  // carry: a deep layer (carry 1) loses far less with distance than a detail layer (carry 0)
  const one=(carry)=>({id:'c'+carry,name:'c',type:'loop',length:3,size_m:2,behaviour:'x',layers:[{name:'n',level:1,carry,source:{type:'noise',color:'pink',filter:'bandpass',freq:300,q:1}}]});
  const c1n=await meas(one(1),{end:3,path:[[0,3,0]]}),c1f=await meas(one(1),{end:3,path:[[0,200,0]]}),c0n=await meas(one(0),{end:3,path:[[0,3,0]]}),c0f=await meas(one(0),{end:3,path:[[0,200,0]]});
  o.carry=(c1n.rmsDb-c1f.rmsDb)<(c0n.rmsDb-c0f.rmsDb)-6;o.carryV=[(c1n.rmsDb-c1f.rmsDb).toFixed(1),(c0n.rmsDb-c0f.rmsDb).toFixed(1)];
  // Doppler: a 1000 Hz tone passing at 40 m/s is higher coming and lower going
  const tone={id:'t',name:'t',type:'loop',length:10,size_m:1,behaviour:'x',layers:[{name:'t',level:1,carry:1,source:{type:'tone',wave:'sine',freq:1000}}]};
  const tb=await SFXD.render(SFXD.normDesign(tone).design,{end:10,path:[[0,200,-1],[5,2,0],[10,200,1]],space:'open'});
  const fr=(a,b2)=>{const x=tb.getChannelData(0).subarray(Math.floor(a*48000),Math.floor(b2*48000)).map((v,i,arr)=>v+tb.getChannelData(1)[Math.floor(a*48000)+i]);let z=0;for(let i=1;i<x.length;i++)if((x[i]>=0)!==(x[i-1]>=0))z++;return z/2/(b2-a)};
  o.dop=[fr(1,3),fr(7,9)];o.doppler=o.dop[0]>1080&&o.dop[0]<1160&&o.dop[1]<925&&o.dop[1]>860;
  // a far one-shot is placed later (sound travels at 343 m/s; light at once)
  o.arrive=Math.abs(SFXD.arrival({type:'oneshot'},{path:[[0,343,0]],space:'open'})-1)<.01&&SFXD.arrival({type:'loop'},{path:[[0,343,0]]})===0;
  // under water: muffled
  const air=await meas(SFXD.EXAMPLE,{end:4,path:[[0,10,0]],space:'open'}),wat=await meas(SFXD.EXAMPLE,{end:4,path:[[0,10,0]],space:'underwater'});o.water=wat.highs<air.highs*.5;
  // the same moment always gives the same sound; another variation differs
  const a1=await SFXD.render(d,{end:3}),a2=await SFXD.render(d,{end:3}),a3=await SFXD.render(d,{end:3},{seed:2});let s12=0,s13=0;const A=a1.getChannelData(0),B=a2.getChannelData(0),C=a3.getChannelData(0);for(let i=0;i<A.length;i++){s12+=Math.abs(A[i]-B[i]);s13+=Math.abs(A[i]-C[i])}o.det=s12===0&&s13>1;
  // faster than sound is flagged
  o.fast=!SFXD.check(a1,d,{path:[[0,1000,0],[1,1,0]]}).pass;
  // reading replies
  const plan=SFXD.parseReply('Here you go:\n```json\n{"reply":"SOUND PLAN","sounds":[{"time":3,"end":9,"label":"heli","design":"Helicopter Huey","path":[[0,300,-1],[4,20,0]],"space":"mountains"},{"label":"no time"}],"new_designs":[{"id":"helicopter-huey","object":"Huey"}]}\n```',60);
  o.plan=plan.kind==='plan'&&plan.moments.length===1&&plan.moments[0].design==='helicopter-huey'&&plan.dropped===1&&plan.needs[0].id==='helicopter-huey';
  o.designsReply=SFXD.parseReply('{"designs":['+JSON.stringify(SFXD.EXAMPLE)+']}').kind==='designs'&&SFXD.parseReply(JSON.stringify(SFXD.EXAMPLE)).results.length===1;
  o.none=SFXD.parseReply('sorry I cannot').kind==='none';
  // library: versions, undo, remove, file
  await SFXD.lib.put(d,'first');const v2=await SFXD.lib.put(Object.assign({},d,{name:'Changed name'}),'second');const back=await SFXD.lib.undo(d.id);
  o.lib=v2.ver===2&&v2.prev.length===1&&back.name===d.name&&back.ver===3;
  const js=await SFXD.lib.json();await SFXD.lib.remove(d.id);o.removed=!(await SFXD.lib.get(d.id));const n=await SFXD.lib.importJson(js);o.imported=n===1&&!!(await SFXD.lib.get(d.id));
  await SFXD.lib.remove(d.id);
  // David's sound lab methods: stick-slip modes, dry stamp at an exact time, the drive curve, voice formants, tone
  const door=SFXD.normDesign(SFXD.EXAMPLE2);o.doorOk=door.ok&&!door.problems.length;
  const dm={path:[[0,3,0]],space:'room',drive:[[0,1],[1.5,1],[1.6,0],[3,0],[3.1,1]]};const db=await SFXD.render(door.design,dm);o.doorPass=SFXD.check(db,door.design,dm).pass;
  const rmsAt=(buf,a,b2)=>{const d=buf.getChannelData(0);let s=0,n=0;for(let i=Math.floor(a*48000);i<Math.floor(b2*48000);i++){s+=d[i]*d[i];n++}return Math.sqrt(s/n)};
  o.follows=rmsAt(db,2,2.8)<rmsAt(db,.5,1.3)*.2;o.followV=[rmsAt(db,.5,1.3),rmsAt(db,2,2.8)];
  const stampOnly=await SFXD.render(door.design,{path:[[0,3,0]],space:'open'},{mute:['hinge squeak','second hinge','closing pinch']});o.stamp=rmsAt(stampOnly,4.35,4.45)>rmsAt(stampOnly,4.0,4.3)*20&&rmsAt(stampOnly,4.6,4.7)<rmsAt(stampOnly,4.35,4.45)*.1;
  const lion={id:'lion',name:'lion',type:'oneshot',length:3,size_m:2,tone:{bass_db:4.5,clarity:1.1,denoise:.95},behaviour:'b',layers:[{name:'v',level:1,follow:'pitch',source:{type:'voice',f0:80,formants:[[225,68],[460,92],[1220,145],[1920,200]],formants_end:[[395,90],[770,118],[1480,145],[1920,200]],grr:.8,sub:.6,breath:0},envelope:{attack:.3,hold:1,release:1.5}}]};
  const lb=await SFXD.render(SFXD.normDesign(lion).design,{path:[[0,5,0]]});const lm=FORGE.measure(lb);o.voice=lm.peakDb>-60&&lm.bright<1500&&lm.bright>80;o.voiceV=Math.round(lm.bright);
  const flat=Object.assign({},lion,{tone:{bass_db:0,clarity:1,denoise:.95}});const fb=await SFXD.render(SFXD.normDesign(flat).design,{path:[[0,5,0]]});o.bass=FORGE.measure(lb).bright<FORGE.measure(fb).bright;
  const pp=SFXD.planPrompt({timing:{words:[]}},{plan:{parts:[]},built:[],code:[],lib:[]}),dp=SFXD.designPrompt({},[{id:'x',object:'y'}],'D01');
  o.prompts=/"drive"/.test(pp)&&/PROVEN METHODS/.test(dp)&&/stick-slip/.test(dp)&&/formants/.test(dp)&&/EXAMPLE 2/.test(dp)&&/dry stamp/.test(dp);
  return o});
ok(eng.exOk,'the helicopter example is a clean 5-layer design');
ok(eng.seven,'more than 5 layers: only 5 are used, and it says so');
ok(eng.noLayers&&eng.badType,'a design without layers or with an unknown source is refused');
ok(eng.clamp.id==='big-bang'&&eng.clamp.layers[0].level===1&&eng.clamp.layers[0].carry===0&&eng.clamp.layers[0].source.freq===16000,'wild numbers from a model are clamped, ids cleaned');
ok(!eng.runs.length,'the helicopter passes every check in all '+eng.nRuns+' moves x spaces'+(eng.runs.length?': '+eng.runs.slice(0,3).join(' | '):''));
ok(eng.quieter&&eng.duller,'physics: 400 m away is much quieter and loses its highs ('+eng.near.peakDb.toFixed(1)+' -> '+eng.far.peakDb.toFixed(1)+' dB)');
ok(eng.carry,'physics: a deep layer carries far, a detail layer fades fast (loss '+eng.carryV.join(' dB vs ')+' dB)');
ok(eng.doppler,'physics: Doppler, a 1000 Hz tone passing at 40 m/s is '+Math.round(eng.dop[0])+' Hz coming and '+Math.round(eng.dop[1])+' Hz going');
ok(eng.arrive,'physics: a one-shot 343 m away is heard 1 s after it is seen');
ok(eng.water,'under water is muffled');
ok(eng.det,'the same moment always sounds the same (preview = MP4); a variation differs');
ok(eng.fast,'a path faster than sound is flagged');
ok(eng.plan,'a SOUND PLAN reply is read (ids cleaned, moments without a time skipped)');
ok(eng.designsReply&&eng.none,'design replies are read in any wrapping; a reply with no JSON is explained');
ok(eng.lib,'library: every change is a new version and can be undone');
ok(eng.removed&&eng.imported,'library: remove, save to a file, load it back');
ok(eng.doorOk&&eng.doorPass,'the creaking door example (stick-slip modes, dry stamp) is clean and passes every check');
ok(eng.follows,'the door follows the drive curve: silent while the door stands still '+JSON.stringify(eng.followV));
ok(eng.stamp,'the dry stamp lands exactly at 4.35 s and dies at once (no ring)');
ok(eng.voice,'creature voice: glottal pulses through tight formants ('+eng.voiceV+' Hz brightness)');
ok(eng.bass,'tone: the bass shelf makes it warmer');
ok(eng.prompts,'prompts: drive curve in the plan; proven methods, new sources and the door example in the design prompt');

// ---------- the app ----------
await p.click('.newcard');await p.fill('.modal input','Design test');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.fill('textarea',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('text=Listen and split into parts');await p.waitForSelector('.tl',{timeout:120000});
await p.click('.side .stage:has-text("Sound")');await p.waitForTimeout(800);
await p.click('.tabs button:has-text("Sound design")');await p.waitForTimeout(500);
ok(/1 · Sound plan/i.test(await p.locator('.card').innerText())&&/Not planned yet/.test(await p.locator('.card').innerText()),'Sound design tab: the three steps, nothing planned yet');
await p.click('button:has-text("Copy plan prompt N01")');await p.waitForTimeout(2500);const pp=await p.evaluate(()=>navigator.clipboard.readText());
ok(/SOUND PLAN/.test(pp)&&/THE SOUND LIBRARY/.test(pp)&&/PART 1/.test(pp)&&/words: /.test(pp)&&/No human voices of any kind/.test(pp)&&/"path"/.test(pp),'plan prompt: parts, word times, library, path, no voices');
const plan={reply:'SOUND PLAN',sounds:[{time:3,end:11,label:'Helicopter flies in',design:'helicopter-bell-huey',path:[[0,300,-.8],[5,20,0],[8,25,.2]],space:'mountains',volume:.7},{time:15,label:'Far explosion',design:'explosion-far-test',path:[[0,343,.4]],space:'open',volume:.9}],new_designs:[{id:'helicopter-bell-huey',object:'Bell UH-1'},{id:'explosion-far-test',object:'a fuel tank explosion'}]};
await clear();await p.click('.card button:has-text("Paste reply")');await p.fill('.modal textarea','```json\n'+JSON.stringify(plan)+'\n```');await p.click('.modal .btn.primary');await p.waitForTimeout(1500);
ok(/2 moments, 2 new sounds to design/.test(await toasts()),'paste plan: '+(await toasts()));
const card=await p.locator('.card').innerText();ok(/D01/.test(card)&&/helicopter-bell-huey, explosion-far-test/.test(card)&&/0 of 2 made/.test(card),'step 2 lists D01 with both new sounds');
ok((card.match(/Waiting for its design/g)||[]).length===2,'both moments wait for their design');
await p.click('button:has-text("Copy D01")');await p.waitForTimeout(500);const dp=await p.evaluate(()=>navigator.clipboard.readText());
ok(/STEP 1 · RESEARCH/.test(dp)&&/web search/.test(dp)&&/at most 5 layers/.test(dp)&&/helicopter-bell-huey/.test(dp)&&/explosion-far-test/.test(dp)&&/"blade slap"/.test(dp),'design prompt D01: research, words, layers, logic, numbers, the example, both ids');
const boom={id:'explosion-far-test',name:'Fuel tank explosion',words:'explosion blast fuel',type:'oneshot',length:4,size_m:20,research:'test',
 sounds_like:'A sudden splitting crack followed by a heavy rolling roar of burning fuel that tears the air, then a long deep rumble that rolls away over the hills with debris pattering down.',
 behaviour:'Close the crack is sharp and the roar fills everything; far away only a dull thud and a long low rumble arrive, a second after the flash, with the echo of the hills.',
 layers:[{name:'crack',job:'snap',sounds_like:'a very short splitting crack like a giant whip, sharp and bright, over in a moment',near:'a painful sharp crack',far:'a dull knock',carry:.2,level:.8,envelope:{attack:.001,release:.08},source:{type:'noise',color:'white',filter:'highpass',freq:1500}},
 {name:'roar',job:'body',sounds_like:'a heavy tearing roar of burning fuel that swells and darkens quickly, like a huge gas burner lighting',near:'a wide tearing roar',far:'a soft whoomp',carry:.6,level:1,envelope:{attack:.01,release:1.6},changes:[[0,{freq:1}],[1.5,{freq:.25}]],source:{type:'noise',color:'pink',filter:'lowpass',freq:2500}},
 {name:'rumble',job:'tail',sounds_like:'a long low rolling rumble that you feel in the chest and that slowly rolls away like distant thunder',near:'a strong pressure',far:'the main thing you hear',carry:1,level:.9,start:.05,envelope:{attack:.15,release:3.6},source:{type:'noise',color:'brown',filter:'lowpass',freq:120}},
 {name:'debris',job:'texture',sounds_like:'small pieces of metal and dirt pattering and clinking down for a few seconds, fewer and fewer',near:'clear clinks and thumps',far:'lost',carry:.1,level:.4,start:.4,envelope:{attack:.05,release:2.5},source:{type:'grains',density:40,freq:[700,5000],decay:[.004,.03]}}]};
await clear();await p.click('.card button:has-text("Paste reply")');await p.fill('.modal textarea',JSON.stringify({reply:'SOUND DESIGN D01',designs:[SFXDEX=await p.evaluate(()=>SFXD.EXAMPLE),boom]}));await p.click('.modal .btn.primary');
await p.waitForFunction(()=>[...document.querySelectorAll('.toast')].some(t=>/Built 2 sounds/.test(t.innerText)),null,{timeout:40000}).catch(()=>{});
ok(/Built 2 sounds and placed them/.test(await toasts()),'paste designs: added to the library, built and placed: '+(await toasts()));
const card2=await p.locator('.card').innerText();ok(/In the library/.test(card2)&&/2 of 2 moments placed/.test(card2),'step 2 and 3 show done');
const cues=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Design test')[0];return P.sound.cues.map(c=>({t:c.t,f:c.pickFrom,n:c.pickName,w:c.warn,e:c.err,id:c.id}))}));
ok(cues.length===2&&cues.every(c=>c.f==='design'&&!c.e),'two sound design cues on the timeline '+JSON.stringify(cues.map(c=>c.n)));
const ex=cues.filter(c=>/Fuel/.test(c.n))[0];ok(ex&&Math.abs(ex.t-16)<.02,'the far explosion is placed 1 s after it is seen (343 m): '+(ex&&ex.t));
ok(cues.every(c=>!c.w),'both pass every check '+cues.map(c=>c.w||'').join(' '));
await clear();await p.locator('.card .pitem',{hasText:'Helicopter flies in'}).locator('button[title="Hear it"]').click();await p.waitForTimeout(600);ok(!/bad/.test(await p.locator('.toast').evaluateAll(t=>t.map(x=>x.className).join(' '))),'hear a moment');
// the Sound effects list shows them, and Redo makes a variation
await p.click('.tabs button:has-text("Sound effects")');await p.waitForTimeout(500);
ok(/Sound design: Helicopter \(Bell UH-1 Huey\)/.test(await p.locator('.card').innerText())&&/from the sound plan/.test(await p.locator('.card').innerText()),'Sound effects tab lists them as Sound design');
const b1=await p.evaluate(id=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Design test')[0];return STORE.getBlob(P.id+':sfx:'+id).then(b=>b.size)}),cues[0].id);
await clear();await p.locator('.card .pitem',{hasText:'Helicopter flies in'}).locator('button:has-text("Redo")').click();await p.waitForTimeout(3000);
ok(/variation 2/.test(await p.locator('.card .pitem',{hasText:'Helicopter flies in'}).innerText()),'Redo builds variation 2');
// the mix (same path as the MP4): helicopter heard from 3 s, explosion from 16 s
const mix=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Design test')[0];return Promise.all(P.sound.cues.map(c=>STORE.getBlob(P.id+':sfx:'+c.id).then(b=>[c.id,b]))).then(l=>{const sfx={};l.forEach(x=>sfx[x[0]]=x[1]);return SOUND.mix(P,20,{narr:null,music:null,sfx})}).then(buf=>{const d=buf.getChannelData(0),pk=(a,b)=>{let m=0;for(let i=Math.floor(a*48000);i<Math.floor(b*48000);i++)m=Math.max(m,Math.abs(d[i]));return m};return {pre:pk(0,2.9),heli:pk(5,9),gap:pk(14.6,15.9),boom:pk(16,17)}})}));
ok(mix.pre<.001&&mix.heli>.05&&mix.boom>mix.gap*2,'in the mix: silent before 3 s, helicopter after, explosion arrives at 16 s '+JSON.stringify(mix));
// Edit the time of a design moment: the moment follows
await p.locator('.card .pitem',{hasText:'Helicopter flies in'}).locator('button:has-text("Edit")').click();await p.click('.modal button:has-text("+0.1 s")');await p.click('.modal .btn.primary');await p.waitForTimeout(800);
const mt=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Design test')[0];return P.sound.design.moments.filter(m=>/Helicopter/.test(m.label))[0].time}));ok(Math.abs(mt-3.1)<.01,'Edit moves the planned moment too ('+mt+')');
// library tab and the design window
await p.click('.tabs button:has-text("Library")');await p.waitForTimeout(600);
ok(await p.locator('.dz-lib').count()===2,'library lists both designs');
await p.fill('.card input.input','fuel');await p.waitForTimeout(200);ok(await p.locator('.dz-lib').count()===1,'library search');await p.fill('.card input.input','');await p.waitForTimeout(200);
await p.locator('.dz-lib',{hasText:'Helicopter'}).click();await p.waitForSelector('.dz');await p.waitForFunction(()=>/Passes all/.test((document.querySelector('.dz .fl-status')||{}).innerText||''),null,{timeout:20000}).catch(()=>{});
ok((await p.locator('.dz-layer').count())===5&&/Near: /.test(await p.locator('.dz-layer').first().innerText()),'design window: 5 layers with their words, near and far');
ok(/Passes all/.test(await p.locator('.dz .fl-status').innerText()),'design window: checks pass ('+(await p.locator('.dz .fl-status').innerText())+')');
await p.click('.dz .chip:has-text("Far away")');await p.waitForTimeout(1500);ok(/Passes all/.test(await p.locator('.dz .fl-status').innerText()),'hear it far away');
await p.click('.dz .chip:has-text("Under water")');await p.waitForTimeout(1500);ok(/Passes all/.test(await p.locator('.dz .fl-status').innerText()),'hear it under water');
await p.locator('.dz-layer').nth(3).click();await p.waitForTimeout(800);ok(await p.locator('.dz-layer.on').count()===4,'a layer can be turned off');
await clear();await p.click('.dz .btn.primary:has-text("Play")');await p.waitForTimeout(400);ok(/Stop/.test(await p.locator('.dz .btn.primary').first().innerText()),'Play plays');await p.click('.dz .btn.primary:has-text("Stop")');
const mb=await p.locator('.modal').boundingBox();ok(mb.y>=0&&mb.y+mb.height<=720,'design window fits 1366 x 720 ('+Math.round(mb.height)+' px)');
await p.screenshot({path:SP+'/design-1.png'});
await p.click('.dz button:has-text("Copy change prompt")');ok(/First write what should change/.test(await toasts()),'change prompt asks what to change first');
await p.fill('.dz textarea >> nth=0','make the blade slap deeper');await p.click('.dz button:has-text("Copy change prompt")');await p.waitForTimeout(400);const cp=await p.evaluate(()=>navigator.clipboard.readText());
ok(/CHANGE A SOUND DESIGN/.test(cp)&&/make the blade slap deeper/.test(cp)&&/"blade slap"/.test(cp),'change prompt holds the request and the design');
const changed=await p.evaluate(()=>{const d=JSON.parse(JSON.stringify(SFXD.EXAMPLE));d.layers[0].source.hit.freq=420;d.layers[0].source.hit.tone=70;return JSON.stringify({designs:[d]})});
const k1=await p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Design test')[0].sound.cues.filter(c=>/Helicopter/.test(c.pickName))[0].pickKey));
await p.fill('.dz textarea >> nth=1',changed);await p.click('.dz button:has-text("Use the changed design")');await p.waitForTimeout(4000);
const after=await p.evaluate(()=>SFXD.lib.get('helicopter-bell-huey').then(d=>({ver:d.ver,f:d.layers[0].source.hit.freq})));
const k2=await p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Design test')[0].sound.cues.filter(c=>/Helicopter/.test(c.pickName))[0].pickKey));
ok(after.ver===2&&after.f===420&&k1!==k2,'change with Sonnet: version 2 in the library and the moment is built again');
await p.click('.dz button:has-text("Undo last change")');await p.waitForTimeout(3000);
const undone=await p.evaluate(()=>SFXD.lib.get('helicopter-bell-huey').then(d=>({ver:d.ver,f:d.layers[0].source.hit.freq})));ok(undone.ver===3&&undone.f===650,'Undo last change goes back to the earlier design');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
// delete (with a question)
await p.locator('.dz-lib',{hasText:'Fuel'}).click();await p.waitForSelector('.dz');await p.click('.dz button:has-text("Delete")');await p.waitForTimeout(300);
ok(/cannot be undone/.test(await p.locator('.modal').last().innerText()),'Delete asks first');
await p.click('.modal >> nth=-1 >> button:has-text("Delete it")');await p.waitForTimeout(1200);
ok(!(await p.locator('.dz').count())&&await p.locator('.dz-lib').count()===1,'deleted: the window closes and the library has 1');
// file save / load
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('button:has-text("Save to a file")')]);const dpath=SP+'/sound-library.json';await dl.saveAs(dpath);
ok(/"designs"/.test(fs.readFileSync(dpath,'utf8')),'Save to a file gives the library as JSON');
await p.setInputFiles('.card input[type=file]',dpath);await p.waitForTimeout(1000);ok(/loaded into the library/.test(await toasts()),'Load a file works (nothing newer, so nothing replaced)');
// reload: everything kept; the deleted design's moment waits again
await p.reload();await p.waitForTimeout(1500);await p.click('.side .stage:has-text("Sound")').catch(()=>{});await p.waitForTimeout(800);await p.click('.tabs button:has-text("Sound design")');await p.waitForTimeout(1500);
const c3=await p.locator('.card').innerText();ok(/2 moments planned/.test(c3)&&/Waiting for its design "explosion-far-test"/.test(c3),'after reload: plan kept; the deleted design\'s moment waits for it');
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'sound page fits the window');
// a new video reuses the library
await p.goto('http://localhost:8125/');await p.waitForTimeout(800);await p.click('.newcard');await p.fill('.modal input','Design test 2');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.fill('textarea',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('text=Listen and split into parts');await p.waitForSelector('.tl',{timeout:120000});
await p.click('.side .stage:has-text("Sound")');await p.waitForTimeout(800);await p.click('.tabs button:has-text("Sound design")');await p.waitForTimeout(500);
await p.click('button:has-text("Copy plan prompt N01")');await p.waitForTimeout(2500);ok(/- helicopter-bell-huey — Helicopter/.test(await p.evaluate(()=>navigator.clipboard.readText())),'a new video\'s plan prompt offers the library designs');
await clear();await p.click('.card button:has-text("Paste reply")');await p.fill('.modal textarea',JSON.stringify({sounds:[{time:2,end:6,label:'Same helicopter',design:'helicopter-bell-huey',path:[[0,50,0]],space:'open'}],new_designs:[]}));await p.click('.modal .btn.primary');
await p.waitForFunction(()=>[...document.querySelectorAll('.toast')].some(t=>/Built 1 sound/.test(t.innerText)),null,{timeout:30000}).catch(()=>{});
ok(/every sound is already in the library/.test(await toasts())&&/Built 1 sound/.test(await toasts()),'a reused design is built at once, nothing new to design');
// phone
await p.setViewportSize({width:390,height:780});await p.waitForTimeout(400);await p.click('.tabs button:has-text("Library")');await p.waitForTimeout(500);await p.locator('.dz-lib').first().click();await p.waitForSelector('.dz');await p.waitForTimeout(1500);
ok(await p.evaluate(()=>{const m=document.querySelector('.modal');return m.scrollWidth<=m.clientWidth+2&&document.documentElement.scrollWidth<=392}),'phone: design window has no sideways spill');
await p.screenshot({path:SP+'/design-2-phone.png'});
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.filter(x=>x!=='PASS ').join('\n'));await b.close()})();
var SFXDEX;
