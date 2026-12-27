// Write the script by prompt (studio/scriptw.js, docs/SCRIPT-GUIDE.md): prompt W01 from a topic and a length,
// cleaning a reply, the guide checks, "Use this script" into the Script box (with a question when there is something to fix), fits.
const { chromium } = require('playwright'); const SP=process.argv[2];
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
const GOOD=`Sixty-six minutes.

That is how long a seven-year-old boy lay under the ice of a frozen pond. January. A small town in Michigan. His heart had stopped. His body was colder than a fridge.

Every instinct says warm him up. Wrong. A freezing brain works like a phone dropping into battery-saver mode — it shuts down everything it does not need, and that is what keeps it alive. Warm it too fast, and the cold blood rushes back to the heart like ice water into a hot engine.

So the doctors did the opposite. They warmed him slowly — one degree at a time. They pumped his chest for over an hour. Nurses swapped every two minutes when their arms gave out. Nothing. Then a flicker on the monitor. Then another.

Three weeks later, he asked for apple juice. A year later, he rode his tricycle again. In the cold, nobody is dead until they are warm and dead.`;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:720},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);
// engine
const e=await p.evaluate(g=>{const W=SCRIPTW,o={};
  const pr=W.prompt({words:155,story:'A boy under the ice'});o.prompt=/Exactly 155 words/.test(pr)&&/about 0:57/.test(pr)&&/RESEARCH FIRST/.test(pr)&&/Cold Open Hook/.test(pr)&&/Zack D\. Films/.test(pr)&&/Beat 5/.test(pr)&&/A boy under the ice/.test(pr)&&/Strict TTS Formatting/.test(pr);
  o.long=/re-hook/.test(W.prompt({words:900,story:'x'}))&&!/re-hook/.test(pr);
  o.clean=W.clean('Here is your script:\n```text\n'+g+'\n```\nWords: 160')===g&&W.clean('**Sixty-six minutes.**\n\nWord count: 160')==='Sixty-six minutes.';
  const c=W.check(g,W.words(g).length,{plan:W.plan('```plan\n{"planted":[{"element":"warming","keyword":"warm"}]}\n```')});o.good=c.bad===0&&c.warn===0;const c0=W.check(g,W.words(g).length);o.noPlanOnlyLook=c0.bad===0&&c0.warn===1&&/plan/.test(c0.lines.filter(l=>l.level==='warn')[0].label);o.goodLines=c.lines.filter(l=>l.level!=='ok').map(l=>l.label+'='+l.val);
  const bad=W.check('Imagine a boy. [VISUAL: ice] He was 7 years old at -5°C. Subscribe for more!',100);o.bad=bad.bad>=4;
  const cl=W.check('Sixty-six minutes. This isn\'t a movie. Think of a water filter. Historians say it was cold.',20);o.cliche=cl.lines.some(l=>l.level==='bad'&&/clich/.test(l.label));o.prompt2=/ANTI-CLICHÉ RULE/.test(pr)&&!/This isn.t a movie. It actually happened on/.test(pr);
  o.beats=W.beatTimes(328).map(b=>b.to).join(',')==='0:10,0:30,1:01,1:36,2:01';
  return o},GOOD);
ok(e.prompt,'prompt W01: exact words and time, research first, the guide rules, the 5 beats, Zack D. lessons, the story');
ok(e.long,'long videos get re-hooks, shorts do not');
ok(e.clean,'a reply is cleaned: chat lines, code fences, word counts and bold removed');
ok(e.good,'a script that follows the guide (with its plan) passes every check '+JSON.stringify(e.goodLines));ok(e.noPlanOnlyLook,'without a plan block the only note is "no plan"');
ok(e.cliche&&e.prompt2,'anti-cliché: the prompt forbids meta-commentary and the check catches it');ok(e.bad,'banned opener, tags, digits, symbols and channel talk are caught');
ok(e.beats,'the 5 beats are timed to the length (2:00 = 0:10, 0:30, 1:00, 1:35, 2:00)');
// however it is copied, the script comes out clean
const rd=await p.evaluate(g=>{const W=SCRIPTW,J='{\n  "question": "Why?",\n  "planted": [\n    {"element": "warming {slow}", "keyword": "warm"}\n  ],\n  "hero_name": ""\n}',C={one:'```text\n=== PLAN ===\n'+J+'\n=== SCRIPT ===\n'+g+'\n```',oneBare:'=== PLAN ===\n'+J+'\n=== SCRIPT ===\n'+g,two:'```plan\n'+J+'\n```\n\n```text\n'+g+'\n```\n\nWords: 40',mouse:'Read 2 pages, searched the web\nplan\n\n'+J+'\ntext\n\n'+g+'\n\nWords: 1,621',open:'```plan\n'+J+'\n\n'+g,openText:'```text\n'+g,planThen:'```plan\n'+J+'\n```\n'+g,bare:g,left:g+'\n```\n\nWords: 1621',heads:'## PLAN\n'+J+'\n**SCRIPT**\n'+g};const o={};for(const k in C)o[k]=[W.clean(C[k])===g,/openText|bare|left/.test(k)||!!(W.plan(C[k])&&W.plan(C[k]).planted.length)];return o},GOOD);ok(Object.values(rd).every(x=>x[0]&&x[1]),'ten ways of copying give the exact script and the plan '+JSON.stringify(Object.entries(rd).filter(([k,x])=>!x[0]||!x[1])));
const td=await p.evaluate(()=>{const W=SCRIPTW,q=W.tidy('In 1962, 3 men paid $25 million for 1,000 beds at -5\u00b0C. 29th May. 30% of 7 km. At 7:30, seat 3B. [SFX boom] The 1960s & 2.5 tons.'),h=W.check('He sets a recorder on the hotel historian\'s desk. He could not imagine it.',14).lines.some(l=>l.level==='bad'&&/clich/.test(l.label)),h2=W.check('Historians say it was cold. According to experts it was.',10).lines.some(l=>l.level==='bad'&&/clich/.test(l.label));return{t:q.text,h,h2,keep:W.tidy('No change — here. "Yes," he said... So be it.').done.length}});ok(td.t==='In nineteen sixty-two, three men paid twenty-five million dollars for one thousand beds at minus five degrees Celsius. Twenty-ninth May. Thirty percent of seven kilometers. At seven thirty, seat three B. The nineteen sixties and two point five tons.'&&td.keep===0,'numbers and signs are written out by the app: '+td.t);ok(!td.h&&td.h2,'a historian in the story is fine, "historians say" is not');
const fx=await p.evaluate(g=>{const W=SCRIPTW,r='```text\n=== FIX SCRIPT ===\nOLD: So the doctors did the opposite. They warmed him slowly - one degree at a time.\nNEW: But the doctors did the opposite. So they warmed him, one degree at a time.\n**OLD:** Nothing. Then a flicker on the monitor.\n**NEW:** DELETE\nOLD: This is not in it.\nNEW: x\n```'.replace('slowly - one','slowly \u2014 one'),L=W.parseFix(r),q=W.applyFix(g,L);return{n:q.n,m:q.miss.length,ok:q.text.includes('But the doctors did the opposite. So they warmed him, one degree at a time. They pumped')&&!/flicker/.test(q.text)&&q.text.split('\n\n').length===g.split('\n\n').length,none:W.parseFix(g)}},GOOD);ok(fx.n===2&&fx.m===1&&fx.ok&&!fx.none,'fixed sentences go to the right place, a wrong one is reported');
const ch=await p.evaluate(()=>{const W=SCRIPTW,c=W.BLUEPRINTS.find(b=>b.id==='chain'),pr=W.prompt({words:1620,story:'Bunker',blueprint:c,format:'long'}),old=W.prompt({words:1620,story:'Bunker',format:'long'}),dull=Array(30).fill('The room has a wide grey wall and a long table.').join(' '),r=W.check(dull,300,{blueprint:c});return{p:/HOW A PROBLEM CHAIN IS TOLD/.test(pr)&&/Mission Hook/.test(pr)&&!/Cold Open Hook/.test(pr)&&/ONE ```text code block/.test(pr)&&/hidden_answer/.test(pr),o:/Cold Open Hook/.test(old)&&!/PROBLEM CHAIN IS TOLD/.test(old)&&/KEEP THEM WATCHING/.test(old),d:r.lines.some(l=>/boring/.test(l.label)&&l.level==='warn'&&l.fix)&&r.lines.some(l=>/mission/.test(l.label)&&l.level==='warn')}});ok(ch.p&&ch.o,'the Problem Chain prompt, and the old shapes with the new rules');ok(ch.d,'a flat text is called boring, with the place');
// app: the style stage, then the 4 steps of Write the script
await p.click('.newcard');await p.fill('.modal input','Script test');await p.press('.modal input','Enter');await p.waitForTimeout(700);
ok(/Continue with Gilded/.test(await p.locator('.nextbar').innerText()),'style page: the bottom button picks the style (no hidden button)');
await p.click('.nextbar button:has-text("Continue with Gilded")');await p.waitForTimeout(800);
ok(p.url().includes('/audio'),'Continue with Gilded goes to Script & audio');
ok(await p.locator('.side .stage.done:has-text("Style") svg').count()===1&&/Gilded · done/.test(await p.locator('.side').innerText()),'sidebar: Style shows a check and "Gilded · done"');
ok(/1 · Write the script/.test(await p.locator('.tabs button[aria-selected="true"], .tabs button.on').first().innerText().catch(()=>''))||(await p.locator('.wr-step').count())===4,'a new video opens on Write the script (4 steps)');
// step 1 format
await p.click('.wr-step >> nth=0 >> button:has-text("Long video 16:9")');await p.waitForTimeout(300);
ok(/Long video, 16:9/.test(await p.locator('.side').innerText())&&/8:00/.test(await p.locator('.wr-step').nth(1).innerText()),'step 1: Long video is shown here and in the sidebar; lengths switch to long ones (8:00 default)');
ok(/1296 words ≈ 8:00/.test(await p.locator('.wr-step').nth(1).innerText())&&/Length/.test(await p.locator('.wr-step').nth(1).innerText())&&/Topic/.test(await p.locator('.wr-step').nth(2).innerText()),'step 2 is Length, step 3 is Topic; long default 8:00 = 1296 words');
// step 2 topic and ideas
await p.click('button:has-text("Copy story finder T01")');ok(/Write a topic first/.test(await toasts()),'asks for a topic first');
await p.fill('.wr-step >> nth=2 >> input','Chinese dynasties');await clear();await p.click('button:has-text("Copy story finder T01")');await p.waitForTimeout(300);
const tp=await p.evaluate(()=>navigator.clipboard.readText());ok(/STORY FINDER/.test(tp)&&/Chinese dynasties/.test(tp)&&/long YouTube video \(16:9\) of about 8:00/.test(tp)&&/ROUND 1 · ANGLES/.test(tp)&&/10 angles/.test(tp)&&/ROUND 2 · SIX STORIES/.test(tp)&&/ROUND 3 · THE FINISHED STORY/.test(tp)&&/STOP and wait for my choice/.test(tp)&&/tappable options/.test(tp)&&/Reply with a number/.test(tp)&&/chosen_story/.test(tp)&&/Start now with ROUND 1/.test(tp),'T01: one chat in 3 rounds (10 angles, 6 stories, finished story), stops for my choice each round, knows the length');
await p.click('button:has-text("Copy script prompt W01")');ok(/Choose the story in step 3 first/.test(await toasts()),'the script prompt waits for the story');
const IDEAS={suggestions:[1,2,3,4,5,6].map(i=>({title:'Idea '+i+(i===3?': the emperor who drank mercury':''),hook:'Hook '+i,angle:'Angle '+i,facts:'210 BC, Xianyang',why:'Why '+i}))};
await p.fill('.wr-step >> nth=2 >> textarea','Here are six:\n```json\n'+JSON.stringify(IDEAS)+'\n```');await p.waitForTimeout(400);
ok(await p.locator('.wr-sug').count()===6,'the 6 ideas show as cards');
const FIN={chosen_story:{title:'The emperor who drank mercury',angle:'Weird but true',hook:'Hook 3',breakdown:'Qin Shi Huang wanted to live forever. His doctors gave him mercury pills. He died on a journey in 210 BC.',key_facts:['210 BC','Shaqiu'],sources:['https://example.com/qin'],why_viral:'Why 3',length_fit:'enough events'}};
await p.fill('.wr-step >> nth=2 >> textarea','Final:\n```json\n'+JSON.stringify(FIN)+'\n```');await p.waitForTimeout(600);
ok(/Story in: The emperor who drank mercury/.test(await toasts())&&/The emperor who drank mercury/.test(await p.locator('.wr-step').nth(2).innerText())&&/His doctors gave him mercury pills/.test(await p.locator('.wr-step').nth(2).innerText())&&await p.locator('.wr-step >> nth=2 >> .wr-n.done').count()===1,'paste the finished story: step 3 closes with a check and shows the story');
// step 3 length: custom works
await p.click('.wr-step >> nth=1 >> button:has-text("Custom")');await p.waitForTimeout(300);
await p.fill('.wr-time input >> nth=0','6');await p.fill('.wr-time input >> nth=1','30');await p.waitForTimeout(300);
ok(/1053 words ≈ 6:30/.test(await p.locator('.wr-step').nth(1).innerText())&&/for 6:30/i.test(await p.locator('.panel').innerText()),'custom length 6:30 = 1053 words; the beats follow');
// step 4
ok(/on/.test(await p.locator('.seg button:has-text("Problem Chain")').getAttribute('class')),'a new video starts with the Problem Chain');await p.click('.seg button:has-text("5 beats")');await p.waitForTimeout(400);
await clear();await p.click('button:has-text("Copy script prompt W01")');await p.waitForTimeout(300);const cp=await p.evaluate(()=>navigator.clipboard.readText());
ok(/Exactly 1053 words/.test(cp)&&/long YouTube video \(16:9\)/.test(cp)&&/Chosen story: The emperor who drank mercury/.test(cp)&&/Hook 3/.test(cp)&&/His doctors gave him mercury pills/.test(cp)&&/example.com\/qin/.test(cp)&&/re-hook/.test(cp),'W01: the picked idea, the custom length, the format, re-hooks for long');
const reply=()=>p.locator('.wr-step >> nth=3 >> textarea');
await reply().fill('Imagine a boy. [VISUAL: ice] He was 7 years old = young. Subscribe!');await p.waitForTimeout(400);
ok(/to fix/.test(await p.locator('.panel').innerText())&&/taken out/.test(await p.locator('.wr-step').nth(3).innerText())&&/seven/.test(await p.locator('.wr-step').nth(3).innerText())&&await p.locator('.wr-check.t-bad').count()>=3&&/Details on the right/.test(await p.locator('.wr-step').nth(3).innerText()),'checks: a short summary under the reply, details on the right');
await p.click('button:has-text("Use this script")');await p.waitForTimeout(300);ok(/things to fix/.test(await p.locator('.modal').last().innerText()),'a script with problems asks first');await p.click('.modal .x');
// shorter custom length to match the good test script
const words=await p.evaluate(g=>SCRIPTW.words(g).length,GOOD);const secs=Math.round(words/2.7);
await p.fill('.wr-time input >> nth=0',String(Math.floor(secs/60)));await p.fill('.wr-time input >> nth=1',String(secs%60));await p.waitForTimeout(300);
await reply().fill('Sure! Here is the plan and your script:\n```plan\n{"question":"How did he survive?","planted":[{"element":"warming","keyword":"warm"}],"hero_name":""}\n```\n```text\n'+GOOD+'\n```\nWords: 170');await p.waitForTimeout(400);
ok(/Follows the guide|Good/.test(await p.locator('.panel').innerText())&&await p.locator('.wr-strip i').count()>1,'a good reply passes: '+(await p.locator('.panel .glass b').first().innerText()));
await clear();await p.click('button:has-text("Use this script")');await p.waitForTimeout(800);
ok(/The script is in the Script box/.test(await toasts())&&(await p.locator('textarea.area').first().inputValue()).trim()===GOOD,'Use this script: on to 2 · Voice & audio with the script in the box');
ok(/Script ready · add the voice/.test(await p.locator('.side').innerText()),'sidebar: "Script ready · add the voice"');
await p.click('.tabs button:has-text("Write the script")');await p.waitForTimeout(400);
await p.click('.seg button:has-text("Broken-rule rescue")');await p.waitForTimeout(400);
ok(/The 8 steps for/i.test(await p.locator('.panel').innerText()),'another way of telling is one press away');
await p.click('button:has-text("Blueprints")');await p.waitForTimeout(300);
await p.click('.modal button:has-text("Copy blueprint prompt B01")');ok(/Paste at least one link/.test(await toasts()),'blueprint prompt asks for references first');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
// change the topic again
await p.click('.wr-step >> nth=2 >> button:has-text("Change")');await p.waitForTimeout(300);ok(await p.locator('.wr-step >> nth=2 >> input').isVisible(),'Change reopens the topic step');
await p.click('button:has-text("Use my topic as it is")');await p.waitForTimeout(300);ok(/Your own topic, as it is/.test(await p.locator('.wr-step').nth(2).innerText()),'use my own topic as it is');
// kept
await p.reload();await p.waitForTimeout(1200);
const kept=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Script test')[0];return {s:P.script.slice(0,18),f:P.format,st:P.write.story,own:P.write.own,n:P.write.sugs.length,lm:P.write.lenMode}}));
ok(kept.s==='Sixty-six minutes.'&&kept.f==='long'&&kept.st==='Chinese dynasties'&&kept.own===true&&kept.n===1&&kept.lm==='custom','kept after reload (script, format, topic, ideas, custom length)');
await p.click('.tabs button:has-text("Write the script")').catch(()=>{});await p.waitForTimeout(400);
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'page fits the window');
await p.screenshot({path:SP+'/script-write-desktop.png'});
await p.setViewportSize({width:390,height:780});await p.waitForTimeout(400);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=392),'phone: no sideways spill');
await p.screenshot({path:SP+'/script-write-phone.png'});
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
