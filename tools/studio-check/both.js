// Write the script page: the format has Short, Long and Both (this video plus a linked pair); Format, Length and Topic
// can be cleared (with Undo); in Both the pair's length and script are set on the same page; on Voice & audio the pair's
// box is open. The audio wins: when the audio says other words than the script, the script follows the audio.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:720},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,4).join(' ')));
const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
const proj=n=>p.evaluate(n=>STORE.list().then(a=>a.filter(x=>x.name===n)[0]),n);
const step=n=>p.locator('.wr-step').nth(n);
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);
await p.click('.newcard');await p.fill('.modal input','Pair');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);
await p.click('.tabs button:has-text("Write the script")');await p.waitForTimeout(300);
ok(await step(0).locator('.seg button').count()===3&&/Both/.test(await step(0).innerText()),'format has three choices on one line: Short, Long, Both');
await step(0).locator('button:has-text("Long video")').click();await p.waitForTimeout(300);
await clear();await step(0).locator('button:has-text("Both")').click();await p.waitForTimeout(1200);
let A=await proj('Pair'),T=await proj('Pair · Short');
ok(A.both&&T&&T.both&&T.format==='short'&&T.shared&&T.shared.from===A.id,'Both makes the linked short video and stays on this page');
ok(/Its pair: Pair · Short/.test(await step(0).innerText())&&(await step(0).locator('.seg button.on').innerText()).startsWith('Both'),'step 1 shows Both and names the pair');
ok(/Short video/i.test(await step(1).innerText())&&await step(1).locator('.seg').count()===2,'Length shows both videos, each with its own length');
await step(1).locator('.seg').nth(1).locator('button').nth(2).click();await p.waitForTimeout(500);
T=await proj('Pair · Short');ok(T.write.words&&T.write.words!==A.write.words,'the short length is saved in the short video ('+T.write.words+' words)');
// clear + undo: length
const w0=(await proj('Pair')).write.words;await step(1).locator('.seg').first().locator('button').nth(3).click();await p.waitForTimeout(300);
const w1=(await proj('Pair')).write.words;ok(w1!==w0,'picked another long length');
await clear();await step(1).locator('button:has-text("Clear")').click();await p.waitForTimeout(500);
A=await proj('Pair');ok(A.write.lenSet===false&&!(await step(1).locator('.wr-n.done').count())&&/Length cleared/.test(await toasts()),'Clear length: step not done, back to the usual length, a toast with Undo');
await p.click('.toast button.act');await p.waitForTimeout(500);A=await proj('Pair');ok(A.write.words===w1&&A.write.lenSet!==false,'Undo brings the length back');
// topic: set, clear, undo
await step(2).locator('input[aria-label="Topic"]').fill('Mercury poisoning in hat makers');await step(2).locator('button:has-text("Use my topic as it is")').click();await p.waitForTimeout(400);
ok(await step(2).locator('.wr-n.done').count()===1,'topic set');
await clear();await step(2).locator('button:has-text("Clear")').click();await p.waitForTimeout(400);A=await proj('Pair');
ok(!A.write.story&&!A.write.own&&await step(2).locator('input[aria-label="Topic"]').inputValue()==='','Clear topic: empty again, ready for a new one');
await p.click('.toast button.act');await p.waitForTimeout(400);A=await proj('Pair');ok(A.write.story==='Mercury poisoning in hat makers'&&A.write.own,'Undo brings the topic back');
// Change topic shows a Keep button
await step(2).locator('button:has-text("Change")').click();await p.waitForTimeout(300);ok(await step(2).locator('button:has-text("Keep")').count()===1,'Change topic can be cancelled with Keep');
await step(2).locator('button:has-text("Keep")').click();await p.waitForTimeout(300);ok(await step(2).locator('.wr-n.done').count()===1,'Keep: the topic is unchanged');
// write both scripts on this page
const LONG=fs.readFileSync(SP+'/script-long.txt','utf8'),SHORT='Sixty-six minutes under the ice.\n\nHe lived.';
ok(await step(3).locator('button:has-text("Copy W01 · Short")').count()===1,'step 4 has the short script too');
await step(3).locator('button:has-text("Copy W01 · Short")').click();await p.waitForTimeout(300);ok(/Use the long script first/.test(await toasts()),'the short prompt waits for the long script');
await step(3).locator('textarea').first().fill('```text\n'+LONG+'\n```');await p.waitForTimeout(300);await step(3).locator('button:has-text("Use this script")').click();await p.waitForTimeout(700);
const mod=await p.locator('.modal button:has-text("Use it anyway")').count();if(mod)await p.click('.modal button:has-text("Use it anyway")');await p.waitForTimeout(600);
await p.click('.tabs button:has-text("Write the script")');await p.waitForTimeout(300);await clear();
await step(3).locator('button:has-text("Copy W01 · Short")').click();await p.waitForTimeout(300);
const clip=await p.evaluate(()=>navigator.clipboard.readText());ok(/short/i.test(clip)&&clip.includes(LONG.trim().slice(0,60)),'Copy W01 · Short: a short prompt with the long script as reference');
await step(3).locator('textarea').nth(1).fill('```text\n'+SHORT+'\n```');await p.waitForTimeout(500);await step(3).locator('button:has-text("Use as the short script")').click();await p.waitForTimeout(700);
T=await proj('Pair · Short');ok(T.script===SHORT,'the short script is saved in the short video');
// Voice & audio: the same switch, the pair box open
await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(400);
ok((await p.locator('.card .seg button.on').first().innerText()).startsWith('Both'),'Voice & audio uses the same switch (Both)');
ok(await p.locator('.fieldgroup:has(.collapse-head:has-text("Short version")) textarea').count()===1&&!/optional/.test(await p.locator('.collapse-head:has-text("Short version")').innerText()),'the short box is open (not optional in Both)');
ok((await p.locator('.fieldgroup:has(.collapse-head:has-text("Short version")) textarea').inputValue())===SHORT,'it shows the short script');
// clear format: back to one video, the pair is kept
await p.click('.tabs button:has-text("Write the script")');await p.waitForTimeout(300);await clear();
await step(0).locator('button:has-text("Clear")').click();await p.waitForTimeout(500);A=await proj('Pair');
ok(A.write.fmtSet===false&&!A.both&&!(await step(0).locator('.seg button.on').count()),'Clear format: nothing picked, Both is off');
ok(!!(await proj('Pair · Short')),'the short video is kept');
await step(0).locator('button:has-text("Long video")').click();await p.waitForTimeout(400);A=await proj('Pair');ok(A.write.fmtSet&&A.format==='long'&&!A.both,'picking Long again: one long video');
await step(0).locator('button:has-text("Both")').click();await p.waitForTimeout(900);A=await proj('Pair');
ok(A.both&&(await p.evaluate(()=>STORE.list().then(a=>a.filter(x=>/^Pair · Short/.test(x.name)).length)))===1,'Both again reuses the same short video (no copy)');
// the audio wins: fake Whisper hears other words than the script
await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1500);
await p.evaluate(()=>{const said='Seven degrees and falling. The boy went through the ice at noon. Nobody saw him go. Sixty six minutes later a diver touched his coat. His heart had stopped. The doctors did not stop. They warmed him slowly, one degree at a time. On the third day he opened his eyes. He asked for his dog.'.split(' ');let t=.3;window.TIMING.whisper=()=>Promise.resolve(said.map(w=>{const a=t;t+=.38+(/[.]$/.test(w)?1.1:0);return [w,a,a+.33]}))});
ok(/Add the short audio first/.test(await p.locator('.nextbar').innerText()),'Both: Next waits for the short audio');
await clear();await p.click('button:has-text("Listen and split both")');await p.waitForTimeout(800);
ok(/Add the short audio too/.test(await toasts())&&!(await proj('Pair')).timing,'Both: Listen and split asks for the short audio first (nothing runs)');
await p.setInputFiles('input[aria-label="The short audio"]',SP+'/narr-part-1.wav');await p.waitForTimeout(1500);
await clear();await p.click('button:has-text("Listen and split both")');await p.waitForSelector('.tl',{timeout:120000}).catch(()=>{});await p.waitForTimeout(800);
A=await proj('Pair');T=await proj('Pair · Short');ok(A.timing&&T.timing&&/Both done/.test(await toasts()),'Listen and split both: the long and the short are both split in one go');
ok(/Next: Prompts/.test(await p.locator('.nextbar').innerText()),'Next opens once both are split');
ok(await p.locator('.pairbar button').count()===2&&/Long/.test(await p.locator('.pairbar button.on').innerText()),'the page head has the Long | Short switch');
ok(/^Seven degrees and falling\./.test(A.script)&&/He asked for his dog\.$/.test(A.script),'the audio wins: the script now has the words that were said');
ok(A.script.includes('\n\n'),'long pauses after a sentence become new paragraphs');
ok(/The audio wins/.test(await toasts()),'a toast says the audio won, and where the old script is');
ok(A.timing&&A.timing.matched>.95&&A.timing.script===A.script,'the timing matches the new script ('+Math.round(A.timing.matched*100)+'%)');
const snaps=await p.evaluate(id=>STORE.versions(id).then(a=>a.map(x=>x.label)),A.id);
ok(snaps.some(s=>/script from the audio/.test(s)),'the old script is kept in Versions');
await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);ok(/Taken from your audio/.test(await p.locator('.main').innerText()),'Voice & audio shows the script was taken from the audio');
await p.click('.tabs button:has-text("Write the script")');await p.waitForTimeout(300);ok(/now follows your audio/.test(await step(3).innerText())&&await step(3).locator('.wr-n.done').count()===1,'step 4 is done and says the script follows the audio');
// a matching audio keeps the script's own spelling
await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
const mine=A.script.replace('Sixty six','Sixty-six');await p.locator('textarea.area').first().fill(mine);await p.waitForTimeout(700);
await clear();await p.click('button:has-text("Listen and split both again")');await p.waitForTimeout(2500);A=await proj('Pair');
ok(A.script===mine&&!(A.write.fromAudio),'when the audio matches, your script (and spelling) stays');
await p.click('.pairbar button:not(.on)');await p.waitForTimeout(900);ok(/Short/.test(await p.locator('.pairbar button.on').innerText())&&(await p.evaluate(()=>location.hash)).includes((await proj('Pair · Short')).id),'the switch opens the same step of the short video');
ok(/Taken from your audio|Written from your audio/.test(await p.locator('.main').innerText())||(await proj('Pair · Short')).script===(await proj('Pair · Short')).timing.script,'the short video follows its own audio too');
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'page fits the window');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
