// Write the script by prompt (studio/scriptw.js, docs/SCRIPT-GUIDE.md): prompt W01 from a topic and a length,
// cleaning a reply, the guide checks, "Use this script" into the Script box (with a question when there is something to fix), fits.
const { chromium } = require('playwright'); const SP=process.argv[2];
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
const GOOD=`Sixty-six minutes.

That is how long a seven-year-old boy lay under the ice of a frozen pond. This isn't a movie. It actually happened in January, in a small town in Michigan. His heart had stopped. His body was colder than a fridge.

Every instinct says warm him up. Wrong. A freezing brain works like a phone dropping into battery-saver mode — it shuts down everything it does not need, and that is what keeps it alive. Warm it too fast, and the cold blood rushes back to the heart like ice water into a hot engine.

So the doctors did the opposite. They warmed him slowly — one degree at a time. They pumped his chest for over an hour. Nurses swapped every two minutes when their arms gave out. Nothing. Then a flicker on the monitor. Then another.

Three weeks later, he asked for apple juice. A year later, he rode his tricycle again. In the cold, nobody is dead until they are warm and dead.`;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:720},permissions:['clipboard-read','clipboard-write']});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);
// engine
const e=await p.evaluate(g=>{const W=SCRIPTW,o={};
  const pr=W.prompt({words:155,story:'A boy under the ice'});o.prompt=/Exactly 155 words/.test(pr)&&/about 0:57/.test(pr)&&/RESEARCH FIRST/.test(pr)&&/Cold Open Hook/.test(pr)&&/Zack D\. Films/.test(pr)&&/Beat 5/.test(pr)&&/A boy under the ice/.test(pr)&&/Strict TTS Formatting/.test(pr);
  o.long=/re-hook/.test(W.prompt({words:900,story:'x'}))&&!/re-hook/.test(pr);
  o.clean=W.clean('Here is your script:\n```text\n'+g+'\n```\nWords: 160')===g&&W.clean('**Sixty-six minutes.**\n\nWord count: 160')==='Sixty-six minutes.';
  const c=W.check(g,W.words(g).length);o.good=c.bad===0&&c.warn===0;o.goodLines=c.lines.filter(l=>l.level!=='ok').map(l=>l.label+'='+l.val);
  const bad=W.check('Imagine a boy. [VISUAL: ice] He was 7 years old at -5°C. Subscribe for more!',100);o.bad=bad.bad>=4;
  o.beats=W.beatTimes(328).map(b=>b.to).join(',')==='0:10,0:30,1:01,1:36,2:01';
  return o},GOOD);
ok(e.prompt,'prompt W01: exact words and time, research first, the guide rules, the 5 beats, Zack D. lessons, the story');
ok(e.long,'long videos get re-hooks, shorts do not');
ok(e.clean,'a reply is cleaned: chat lines, code fences, word counts and bold removed');
ok(e.good,'a script that follows the guide passes every check '+JSON.stringify(e.goodLines));
ok(e.bad,'banned opener, tags, digits, symbols and channel talk are caught');
ok(e.beats,'the 5 beats are timed to the length (2:00 = 0:10, 0:30, 1:00, 1:35, 2:00)');
// app
await p.click('.newcard');await p.fill('.modal input','Script test');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);
await p.click('.tabs button:has-text("Write the script")');await p.waitForTimeout(400);
ok(/Topic or story/i.test(await p.locator('.card').innerText())&&/The 5 beats for 2:01/i.test(await p.locator('.panel').innerText()),'Write the script tab: topic, length (2:00 by default), the 5 beats');
await p.click('button:has-text("Copy script prompt W01")');ok(/Write the topic or paste the story first/.test(await toasts()),'asks for a topic first');
await p.fill('.card textarea >> nth=0','The boy who survived sixty-six minutes under ice');await p.click('.seg button:has-text("1:00")');await p.waitForTimeout(300);
ok(/155 words ≈ 0:57/.test(await p.locator('.card').innerText()),'1:00 preset = 155 words');
await p.locator('.card input[type=number]').fill('200');await p.waitForTimeout(200);ok(/200 words ≈ 1:14/.test(await p.locator('.card').innerText())&&/The 5 beats for 1:14/i.test(await p.locator('.panel').innerText()),'custom word count (beats follow)');
await clear();await p.click('button:has-text("Copy script prompt W01")');await p.waitForTimeout(400);const cp=await p.evaluate(()=>navigator.clipboard.readText());
ok(/Exactly 200 words/.test(cp)&&/sixty-six minutes under ice/.test(cp),'the copied prompt has the length and the topic');
// a bad reply: fix first
await p.fill('.card textarea >> nth=1','Imagine a boy. [VISUAL: ice] He was 7 years old. Subscribe!');await p.waitForTimeout(400);
ok(/to fix/.test(await p.locator('.panel').innerText())&&await p.locator('.wr-check.t-bad').count()>=3,'checks show what to fix');
await p.click('button:has-text("Use this script")');await p.waitForTimeout(300);ok(/things to fix/.test(await p.locator('.modal').last().innerText()),'a script with problems asks first');await p.click('.modal .x');
// a good reply
await p.fill('.card textarea >> nth=1','Sure! Here is your script:\n```text\n'+GOOD+'\n```\nWords: 170');await p.waitForTimeout(400);
const words=await p.evaluate(g=>SCRIPTW.words(g).length,GOOD);await p.locator('.card input[type=number]').fill(String(words));await p.waitForTimeout(300);
ok(/Follows the guide/.test(await p.locator('.panel').innerText()),'a good reply: follows the guide');
await clear();await p.click('button:has-text("Use this script")');await p.waitForTimeout(800);
ok(/The script is in the Script box/.test(await toasts())&&(await p.locator('textarea.area').first().inputValue()).trim()===GOOD,'Use this script: the clean script is in the Script box, on the Script & audio tab');
await p.reload();await p.waitForTimeout(1200);
const kept=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Script test')[0];return {s:P.script.slice(0,18),w:P.write.words,st:P.write.story.slice(0,7)}}));ok(kept.s==='Sixty-six minutes.'&&kept.w===words&&kept.st==='The boy','kept after reload (script, length, topic)');
await p.click('.tabs button:has-text("Write the script")').catch(()=>{});await p.waitForTimeout(400);
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'page fits the window');
await p.setViewportSize({width:390,height:780});await p.waitForTimeout(400);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=392),'phone: no sideways spill');
await p.screenshot({path:SP+'/script-write-phone.png'});
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
