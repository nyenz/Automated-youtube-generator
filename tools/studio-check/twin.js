// Twin versions: the same story as a long video and a short one. The twin gets the story, the other format and a link;
// it reuses every person and asset already drawn (blocks in the project file, no new jobs for them, named in the plan prompt);
// W01 sees the other version's script; new drawings in the twin's twin are picked up; a deleted twin leaves a copy.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:720},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
const proj=n=>p.evaluate(n=>STORE.list().then(a=>a.filter(x=>x.name===n)[0]),n);
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);
await p.click('.newcard');await p.fill('.modal input','Mercury');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.click('.seg button:has-text("Long video")');await p.waitForTimeout(300);
await p.fill('textarea.area',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('text=Listen and split into parts');await p.waitForSelector('.tl',{timeout:180000});
// give it a story and two drawings (as if the asset and cast replies were picked)
await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Mercury')[0];P.write=Object.assign(P.write||{},{story:'Chinese dynasties',own:false,pick:0,sugs:[{title:'The emperor who drank mercury',breakdown:'He wanted to live forever.'}]});
  P.jobs=Object.assign(P.jobs||{},{'assets-lamp':{id:'assets-lamp',kind:'assets',pick:'A',A:{code:"ASSET('lamp', function(g){ return g })"}},'cast-emperor':{id:'cast-emperor',kind:'cast',pick:'A',A:{code:"CAST.emperor = { skin: '#d9a77a' }"}}});P.jobOrder=(P.jobOrder||[]).concat(['assets-lamp','cast-emperor']);return STORE.put(P)}));
await p.reload();await p.waitForTimeout(1200);await p.click('.tabs button:has-text("Write the script")');await p.waitForTimeout(400);
ok(await p.locator('button:has-text("Make the Short version too")').count()===1,'a long video offers "Make the Short version too"');
await clear();await p.click('button:has-text("Make the Short version too")');await p.waitForTimeout(1200);
ok(/Made the short version: "Mercury · Short"/.test(await toasts())&&/\/audio/.test(p.url()),'makes "Mercury · Short" and opens it');
const T=await proj('Mercury · Short'),A=await proj('Mercury');
ok(T&&T.format==='short'&&T.style==='gilded'&&T.styleChosen&&T.write.story==='Chinese dynasties'&&T.write.sugs[0].title==='The emperor who drank mercury'&&!T.script&&!T.audio,'the twin: same style and story, the other format, its own (empty) script and voice');
ok(T.shared.from===A.id&&T.shared.names.assets.join()==='lamp'&&T.shared.names.cast.join()==='emperor','the twin shares the drawings: 1 person, 1 asset');
ok(A.shared&&A.shared.from===T.id,'the two are linked both ways');
ok(/Twin: Mercury/.test(await p.locator('.side').innerText())&&/reuses 1 person and 1 asset/.test(await p.locator('.wr-twin').innerText()),'sidebar and step 1 show the twin and what it reuses');
ok(/328 words ≈ 2:01/.test(await p.locator('.wr-step').nth(1).innerText()),'the short twin gets a short length (2:00)');
// the project file gets the drawings; no new jobs for them; the plan prompt names them
const j=await p.evaluate(()=>STORE.list().then(a=>{const T=a.filter(x=>x.name==='Mercury · Short')[0],A=a.filter(x=>x.name==='Mercury')[0];const bl=JOBS.blocks(T);
  const C=JSON.parse(JSON.stringify(A));C.shared=T.shared?JSON.parse(JSON.stringify(T.shared)):null;C.shared=Object.assign({},T.shared);C.jobs=null;C.jobOrder=null;C.plan={parts:[{id:1,assets:['lamp','boat'],cast:['emperor','guard']}],assets_info:{},cast_info:{}};
  JOBS.build(C,{assets:['lamp'],cast:['emperor']});const ids=JOBS.list(C).map(x=>x.id);const pr=JOBS.prompt(C,C.jobs.plan);
  return {a:bl.assets.map(x=>x.job),c:bl.cast.map(x=>x.job),ids,twin:/TWIN VERSION/.test(pr)&&/people: emperor; assets: lamp/.test(pr)}}));
ok(j.a.join()==='twin-assets-lamp'&&j.c.join()==='twin-cast-emperor','the twin\'s project file carries the shared asset and person');
ok(j.ids.some(x=>/boat/.test(x))&&!j.ids.some(x=>/lamp/.test(x))&&j.ids.some(x=>/guard/.test(x))&&!j.ids.some(x=>/emperor/.test(x)),'only what is new gets a drawing job (boat, guard), not the shared lamp and emperor');
ok(j.twin,'the plan prompt says: reuse these with exactly these names');
// W01 in the twin sees the long script
await p.click('.wr-step >> nth=2 >> button:has-text("Change")').catch(()=>{});await p.waitForTimeout(200);
await p.evaluate(()=>0);await p.reload();await p.waitForTimeout(1200);await p.click('.tabs button:has-text("Write the script")').catch(()=>{});await p.waitForTimeout(300);
await clear();await p.click('button:has-text("Copy script prompt W01")');await p.waitForTimeout(400);const w=await p.evaluate(()=>navigator.clipboard.readText());
ok(/THE OTHER VERSION: this story already has a long version/.test(w)&&/keeps only the strongest question/.test(w)&&/already drawn: emperor, lamp/.test(w)&&/THE OTHER VERSION'S SCRIPT/.test(w)&&/The emperor who drank mercury/.test(w),'W01 in the twin: same story and drawings, the long script as reference, cut down for the short');
// home menu
await p.goto('http://localhost:8125/');await p.waitForTimeout(800);
const card=p.locator('.vcard',{hasText:'Mercury · Short'});await card.locator('button').last().click().catch(()=>{});await p.waitForTimeout(300);
ok(/Open the long version/.test(await p.locator('.menu').innerText().catch(()=>'')),'video menu: "Open the long version"');await p.keyboard.press('Escape');
// new drawings in the long video reach the twin; a deleted twin leaves a copy
await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Mercury')[0];P.jobs['assets-cup']={id:'assets-cup',kind:'assets',pick:'A',A:{code:"ASSET('cup', function(g){ return g })"}};P.jobOrder.push('assets-cup');return STORE.put(P)}));
await p.reload();await p.waitForTimeout(1000);const tid=(await proj('Mercury · Short')).id;await p.goto('http://localhost:8125/#/'+tid+'/audio');await p.waitForTimeout(1200);
ok((await proj('Mercury · Short')).shared.names.assets.sort().join()==='cup,lamp','a drawing added to the long video later is picked up by the short');
await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Mercury')[0];P.trashed=Date.now();return STORE.put(P)}));await p.reload();await p.waitForTimeout(1200);
const T2=await proj('Mercury · Short');ok(T2.shared.names.assets.length===2&&(await p.evaluate(id=>STORE.list().then(a=>JOBS.blocks(a.filter(x=>x.id===id)[0]).assets.length),tid))===2,'the long video deleted: the short keeps its copy of the drawings');
// your own two versions: upload the short script and audio from the long video's Voice & audio tab
await p.goto('http://localhost:8125/');await p.waitForTimeout(800);await p.click('.newcard');await p.fill('.modal input','Two own');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.click('.seg button:has-text("Long video")');await p.waitForTimeout(300);
ok(/Long script/i.test(await p.locator('.main').innerText())&&/Long narration audio/i.test(await p.locator('.main').innerText()),'the labels say which version this is (Long script, Long narration audio)');
fs.writeFileSync(SP+'/long-script.txt',fs.readFileSync(SP+'/script-long.txt','utf8'));
await p.setInputFiles('input[aria-label="Load the script from a file"]',SP+'/long-script.txt');await p.waitForTimeout(400);
ok((await p.locator('textarea.area').first().inputValue()).length>100,'Load .txt fills the script');
await p.click('.collapse-head:has-text("Short version (optional)")');await p.waitForTimeout(300);
const SHORT='Sixty-six minutes under the ice.\n\nHe lived. Warm and dead, or not dead at all.';
await p.fill('.fieldgroup:has(.collapse-head:has-text("Short version")) textarea',SHORT);await p.waitForTimeout(1500);
let T3=await proj('Two own · Short');ok(T3&&T3.script===SHORT&&T3.format==='short'&&T3.shared&&T3.shared.from===(await proj('Two own')).id,'typing a short script makes the linked short video and saves the script there');
await p.setInputFiles('input[aria-label="The short audio"]',SP+'/narr-part-1.wav').catch(async()=>{await p.setInputFiles('input[aria-label="The short audio"]',SP+'/long.wav')});await p.waitForTimeout(1500);
T3=await proj('Two own · Short');ok(T3.audio&&T3.audio.duration>5&&/Open it to listen and split/.test(await toasts()),'the short audio is kept in the short video ('+(T3.audio&&T3.audio.name)+')');
ok(/Saved in its own linked video: "Two own · Short"/.test(await p.locator('.main').innerText()),'the box says where it is saved, with Open');
await p.click('.fieldgroup:has(.collapse-head:has-text("Short version")) button:has-text("Open")');await p.waitForTimeout(1200);
ok(/Short script/i.test(await p.locator('.main').innerText())&&(await p.locator('textarea.area').first().inputValue())===SHORT&&/narr-part-1|long\.wav/.test(await p.locator('.main').innerText()),'Open: the short video has its script and audio, ready to listen and split');
await p.click('text=Listen and split into parts');await p.waitForSelector('.tl',{timeout:120000}).catch(()=>{});ok(!!(await proj('Two own · Short')).timing,'Listen and split works on the uploaded short version');
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'page fits the window');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
