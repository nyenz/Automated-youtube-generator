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
ok(await step(3).locator('button:has-text("Copy the prompt for both")').count()===1&&await step(3).locator('textarea').count()===1,'Both: one prompt and one box');
await step(3).locator('textarea').fill('=== LONG SCRIPT ===\n'+LONG+'\n=== SHORT SCRIPT ===\n'+SHORT);await p.waitForTimeout(500);await step(3).locator('button:has-text("Use both scripts")').click();await p.waitForTimeout(600);if(await p.locator('.modal button:has-text("Use it anyway")').count())await p.click('.modal button:has-text("Use it anyway")');await p.waitForTimeout(900);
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
// one prompt, one reply, two scripts
{await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Duo');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Write the script")');await p.waitForTimeout(300);await step(0).locator('button:has-text("Long video")').click();await p.waitForTimeout(300);await step(0).locator('button:has-text("Both")').click();await p.waitForTimeout(1200);
await step(2).locator('input[aria-label="Topic"]').fill('The hotel that hid a bunker');await step(2).locator('button:has-text("Use my topic as it is")').click();await p.waitForTimeout(400);
let D=await proj('Duo'),E=await proj('Duo · Short');const nL=D.write.words,nS=(E.write||{}).words||328;await step(3).locator('button:has-text("Copy the prompt for both")').click();await p.waitForTimeout(400);const c=await p.evaluate(()=>navigator.clipboard.readText());
ok(/TWO SCRIPTS IN THIS ONE REPLY/.test(c)&&c.includes('Exactly '+nL+' words')&&c.includes('exactly '+nS+' words')&&/=== LONG SCRIPT ===/.test(c)&&/=== SHORT SCRIPT ===/.test(c)&&!/exactly two code blocks/.test(c)&&/The hotel that hid a bunker/.test(c),'one prompt asks for both scripts, each with its own length ('+nL+' and '+nS+')');
await clear();await step(3).locator('button:has-text("Paste the reply")').click();await p.waitForTimeout(400);ok(/This is the prompt, not the reply/.test(await toasts()),'pasting the prompt itself is refused');await clear();
const mk=(n,w)=>{let o=[],k=0;const S=['The '+w+' door closed behind them.','Nobody in the hotel knew what stood under the floor — and nobody asked.','Three men waited.','A cook carried bread down the stairs, like a man feeding a secret, in January, nineteen sixty-two.','It was quiet.'];while(k<n-14){const x=S[o.length%5];o.push(x+(o.length%10===9?'\n\n':' '));k+=x.split(/\s+/).filter(q=>/[a-z]/i.test(q)).length}return o.join('').replace(/ \n/g,'\n').trim()+'\n\nThe door stayed closed.'};const LS=mk(nL,'steel'),SS=mk(nS,'hidden'),plan='```plan\n{"question":"what is under the hotel?","planted":[{"element":"the door","keyword":"door"}],"hero_name":""}\n```\n';
const PL='=== PLAN ===\n{"question":"what is under the hotel?","planted":[{"element":"the door","keyword":"door"}],"hero_name":""}\n',good='```text\n'+PL+'=== LONG SCRIPT ===\n'+LS+'\n'+PL+'=== SHORT SCRIPT ===\n'+SS+'\n```';
const sp=t=>p.evaluate(([t,a,b])=>{const r=SCRIPTW.split(t,a,b);return{l:r.long&&r.long.body,s:r.short&&r.short.body,pl:!!(r.long&&r.long.plan),ps:!!(r.short&&r.short.plan)}},[t,nL,nS]);
let q=await sp(good);ok(q.l===LS&&q.s===SS&&q.pl&&q.ps,'the reply is taken apart exactly: scripts and plans');q=await sp(good.replace(/```(text)?\n?/g,''));ok(q.l===LS&&q.s===SS&&q.ps,'also without the code marks');q=await sp(good.replace(/=== (LONG|SHORT) SCRIPT ===/g,'**$1 SCRIPT**'));ok(q.l===LS&&q.s===SS,'also with another kind of heading');q=await sp('```plan\n{"question":"x"}\n```\n```text\n'+LS+'\n```\n```plan\n{"question":"y"}\n```\n```text\n'+SS+'\n```');ok(q.l===LS&&q.s===SS&&q.pl,'also as separate blocks without names: the longer one is the long script');q=await sp('```text\n'+SS+'\n```');ok(!q.l&&q.s===SS,'one script alone goes to the video it fits');
await p.evaluate(t=>navigator.clipboard.writeText(t),'```text\n=== LONG SCRIPT ===\n'+LS+'\n```');await step(3).locator('button:has-text("Paste the reply")').click();await p.waitForTimeout(500);ok(/Short: not in this reply/.test(await step(3).innerText())&&/Use the long script/.test(await step(3).innerText()),'a missing script is said at once');await step(3).locator('button:has-text("Copy the prompt for the short one")').click();await p.waitForTimeout(300);const c2=await p.evaluate(()=>navigator.clipboard.readText());ok(/Exactly 328|Exactly \d+ words/.test(c2)&&c2.includes('Exactly '+nS+' words')&&c2.includes(LS.slice(0,80)),'and can be asked for alone, from the long one');
await p.evaluate(t=>navigator.clipboard.writeText(t),'```text\n=== PLAN ===\n{"question":"z"}\n=== SCRIPT ===\n'+SS+'\n```');await clear();await step(3).locator('button:has-text("Paste the reply")').click();await p.waitForTimeout(500);ok(/The long one stays/.test(await toasts())&&/Use both scripts/.test(await step(3).innerText()),'the second reply is added, the first stays');
await step(3).locator('button:has-text("Copy the fix")').click();await p.waitForTimeout(300);const w2=await p.evaluate(()=>navigator.clipboard.readText());ok(/PROMPT W02/.test(w2)&&/FIX LONG SCRIPT/.test(w2)&&w2.includes(LS.slice(0,80)),'Copy the fix asks only for the bad sentences');
await p.evaluate(t=>navigator.clipboard.writeText(t),'=== FIX LONG SCRIPT ===\nOLD: The steel door closed behind them.\nNEW: But the steel door closed, and 2 men were missing.\n=== FIX SHORT SCRIPT ===\nOLD: The hidden door closed behind them.\nNEW: You must close a hidden door.');await clear();await step(3).locator('textarea').click();await p.keyboard.press('Control+V');await p.waitForTimeout(500);const bx=await step(3).locator('textarea').inputValue();ok(/2 places fixed/.test(await toasts())&&/But the steel door closed, and 2 men/.test(bx)&&/You must close a hidden door/.test(bx)&&/"2" to "two"/.test(await step(3).innerText()),'Ctrl+V of the fix puts the new sentences in, and the app writes the number out');await p.locator('.toast .act').last().click();await p.waitForTimeout(300);ok(!/men were missing/.test(await step(3).locator('textarea').inputValue()),'Undo takes the fix back');
await p.evaluate(t=>navigator.clipboard.writeText(t),good);await step(3).locator('button:has-text("Paste the reply")').click();await p.waitForTimeout(500);await step(3).scrollIntoViewIfNeeded();await p.screenshot({path:SP+'/duo.png'});console.log('     '+(await step(3).innerText()).replace(/\n/g,' | ').slice(-330));
await step(3).locator('button:has-text("Use both scripts")').click();await p.waitForTimeout(600);if(await p.locator('.modal button:has-text("Use it anyway")').count()){await p.click('.modal button:has-text("Use it anyway")');await p.waitForTimeout(800)}D=await proj('Duo');E=await proj('Duo · Short');ok(D.script===LS&&E.script===SS,'one press puts each script in its own video');ok(await p.locator('.tabs button.on, .tabs button[aria-selected="true"]').first().innerText().then(t=>/Voice/.test(t)),'and Voice & audio opens');
await p.reload();await p.waitForTimeout(1200);await p.click('.tabs button:has-text("Write the script")');await p.waitForTimeout(400);ok(await step(3).locator('.wr-n.done').count()===1,'step 4 is done, also after a reload');await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=391),'phone: not too wide');await p.setViewportSize({width:1366,height:720})}
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
