const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:860},acceptDownloads:true,permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
// one prompt mode (the default): one reply per job; a reply with LINT problems is put in use with "Use this reply"
async function pasteIn(card,which,text){await clear();await p.locator('.jt-body .jt-row',{hasText:card}).locator('button:has-text("Paste reply"), button:has-text("Replace reply")').first().click();await p.fill('.modal textarea',text);await p.click('.modal .btn.primary');await p.waitForFunction(()=>!document.querySelector('.veil')||document.querySelector('.veil .rep'),null,{timeout:60000});if(await p.locator('.veil').count())await p.click('.modal .x');await p.waitForTimeout(300)}
async function useIt(id){const pid=await p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Export test')[0].id));await p.goto('http://localhost:8125/#/'+pid+'/pick/'+id);await p.waitForTimeout(900);if(await p.locator('.panel button:has-text("Use this reply")').count())await p.click('.panel button:has-text("Use this reply")');await p.waitForTimeout(600)}
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Export test');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.fill('textarea',fs.readFileSync(SP+'/script-short.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/a.wav');await p.waitForTimeout(1200);await p.click('text=Listen and split into parts');await p.waitForSelector('.tl',{timeout:120000});
ok(await p.locator('.pitem').count()===1,'a 22 s narration is one part');
await p.addScriptTag({path:SP+'/fixtures.js'});
await p.click('.side .stage:has-text("Prompts")');await p.waitForTimeout(700);
await pasteIn('The plan','A','```json\n{"parts":[{"id":1,"title":"The reading","place":"pond","time":"night","moods":["night"],"cast":["boy","medic"],"assets":["pine","hills"],"in":"dip","out":"none"}],"continuity":{}}\n```');
await useIt('plan');
await p.click('.side .stage:has-text("Prompts")');await p.waitForTimeout(700);
await p.click('.tabs button:has-text("All")');await p.waitForTimeout(300);const t=await p.locator('.jt-body .jt-row b').allInnerTexts();ok(t.length===2&&/Part 1/.test(t[1]),'library people and assets need no new jobs: '+t.join(' | '));
const fx=await p.evaluate(async()=>{const tpl=await (await fetch('styles/gilded-kasumi/project.html')).text();const P=(await STORE.list()).filter(x=>x.name==='Export test')[0];const plan=GK.plan(P);return FIX.scene(tpl,plan.parts[0],P.timing.words,plan,1)});
await pasteIn('Part 1','A',fx);
// before the scene is there: a plain message, no job started
await p.click('.side .stage:has-text("Sound")');await p.waitForTimeout(500);await clear();
await p.click('.vid-btn');await p.waitForTimeout(300);
if(!await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Export test')[0];return !!JOBS.blocks(P).parts.length}))){await p.locator('.vid-row').first().locator('button:has-text("Make and download")').click();await p.waitForTimeout(400);
ok(/not built yet: S01/.test((await p.locator('.toast').allInnerTexts()).join('|')),'missing parts: it says which part is missing');if(await p.locator('.veil').count())await p.click('.modal .x')}else{await p.click('.modal .x')}
await useIt('scene-1');
await p.click('.side .stage:has-text("Sound")');await p.waitForTimeout(600);await p.click('.toolbar .tabs button:has-text("Music")');await p.waitForTimeout(400);await p.setInputFiles('.card input[type=file]',SP+'/a.wav');await p.waitForTimeout(1000);
// from Sound: the small copy, while moving to another stage
await p.click('.vid-btn');await p.waitForTimeout(300);await p.screenshot({path:SP+'/vid1.png'});
ok(await p.locator('.vid-row').count()===2&&/1080 x 1920/.test(await p.locator('.vid-row').nth(0).innerText())&&/720 x 1280/.test(await p.locator('.vid-row').nth(1).innerText()),'Sound: Download video offers full quality and a small copy');
{const w=p.waitForEvent('download',{timeout:600000});await p.locator('.vid-row').nth(1).locator('button:has-text("Make and download")').click();await p.waitForTimeout(1500);
ok(await p.locator('.veil').count()===0&&await p.locator('.vid-line').isVisible(),'the progress line shows on the page');
await p.click('.side .stage:has-text("Thumbnails")');await p.waitForTimeout(800);ok(await p.locator('.vid-line').isVisible(),'it keeps going on another stage');await p.screenshot({path:SP+'/vid2.png'});
const d=await w,fp=await d.path();fs.copyFileSync(fp,SP+'/small.'+d.suggestedFilename().split('.').pop());ok(/ - small\./.test(d.suggestedFilename())&&fs.statSync(fp).size>20000&&fs.statSync(fp).size<25e6,'small copy made: '+d.suggestedFilename()+' '+(fs.statSync(fp).size/1048576).toFixed(2)+' MB')}
await p.waitForTimeout(1200);ok(!await p.locator('.vid-line').isVisible(),'the progress line goes away when it is done');
// Stop
await p.click('.vid-btn');await p.locator('.vid-row').nth(0).locator('button:has-text("Make and download")').click();await p.waitForTimeout(1500);await clear();await p.click('.vid-line button:has-text("Stop")');await p.waitForFunction(()=>/Stopped/.test(document.body.innerText),null,{timeout:30000});ok(true,'Stop ends it');
await p.click('.side .stage:has-text("Watch")');await p.waitForTimeout(3000);
ok((await p.locator('.panel .muted').first().innerText()).includes('All 1 parts are built')||(await p.locator('.panel').first().innerText()).includes('All 1 parts'),'the part is built');
await p.click('.ws-tabs button:has-text("Export")');await p.waitForTimeout(300);
const t0=Date.now();
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:600000}),p.click('button:has-text("Make the MP4")')]);
const f=await dl.path();const size=fs.statSync(f).size;fs.copyFileSync(f,SP+'/export.'+(dl.suggestedFilename().split('.').pop()));
ok(size>100000,'video made: '+dl.suggestedFilename()+' '+(size/1048576).toFixed(1)+' MB in '+((Date.now()-t0)/1000).toFixed(0)+' s');
// kept in the app after a restart: one press downloads it again, on all three stages; the upload card finds it
await p.waitForTimeout(800);await p.reload();await p.waitForTimeout(2500);
for(const st of ['Sound','Watch','Thumbnails']){await p.click('.side .stage:has-text("'+st+'")');await p.waitForTimeout(900);await p.click('.vid-btn');await p.waitForTimeout(300);
const [d2]=await Promise.all([p.waitForEvent('download',{timeout:15000}),p.locator('.vid-row').first().locator('button:has-text("Download")').click()]);ok(fs.statSync(await d2.path()).size===size,st+': after a restart the kept video downloads straight away');await p.waitForTimeout(300)}
// a change makes it "old"
await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Export test')[0];P.sound.musicVol=.11;return STORE.put(P)}));await p.reload();await p.waitForTimeout(2500);await p.click('.side .stage:has-text("Sound")');await p.waitForTimeout(600);await p.click('.vid-btn');await p.waitForTimeout(300);
const old=await p.locator('.vid-row').first().innerText();ok(/changed the video after/.test(old)&&/Make the new one/.test(old)&&/Download the old one/.test(old),'after a change it says the file is old and offers a new one');
await p.setViewportSize({width:390,height:800});await p.waitForTimeout(400);await p.screenshot({path:SP+'/vid3.png'});ok(await p.evaluate(()=>document.documentElement.scrollWidth<=391),'phone: nothing is cut off sideways');
ok(!errs.length,'no page errors');
console.log(R.join('\n'));console.log('PAGE ERRORS',JSON.stringify(errs.slice(0,5)));await b.close();})();
