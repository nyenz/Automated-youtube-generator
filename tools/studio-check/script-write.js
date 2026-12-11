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
  const c=W.check(g,W.words(g).length,{plan:W.plan('```plan\n{"planted":[{"element":"warming","keyword":"warm"}]}\n```')});o.good=c.bad===0&&c.warn===0;const c0=W.check(g,W.words(g).length);o.noPlanOnlyLook=c0.bad===0&&c0.warn===1&&/plan/.test(c0.lines.filter(l=>l.level==='warn')[0].label);o.goodLines=c.lines.filter(l=>l.level!=='ok').map(l=>l.label+'='+l.val);
  const bad=W.check('Imagine a boy. [VISUAL: ice] He was 7 years old at -5°C. Subscribe for more!',100);o.bad=bad.bad>=4;
  o.beats=W.beatTimes(328).map(b=>b.to).join(',')==='0:10,0:30,1:01,1:36,2:01';
  return o},GOOD);
ok(e.prompt,'prompt W01: exact words and time, research first, the guide rules, the 5 beats, Zack D. lessons, the story');
ok(e.long,'long videos get re-hooks, shorts do not');
ok(e.clean,'a reply is cleaned: chat lines, code fences, word counts and bold removed');
ok(e.good,'a script that follows the guide (with its plan) passes every check '+JSON.stringify(e.goodLines));ok(e.noPlanOnlyLook,'without a plan block the only note is "no plan"');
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
await p.fill('.card textarea >> nth=1','Sure! Here is the plan and your script:\n```plan\n{"question":"How did he survive?","planted":[{"element":"warming","keyword":"warm"}],"hero_name":""}\n```\n```text\n'+GOOD+'\n```\nWords: 170');await p.waitForTimeout(400);
const words=await p.evaluate(g=>SCRIPTW.words(g).length,GOOD);await p.locator('.card input[type=number]').fill(String(words));await p.waitForTimeout(300);
ok(/Follows the guide/.test(await p.locator('.panel').innerText()),'a good reply: follows the guide');
await clear();await p.click('button:has-text("Use this script")');await p.waitForTimeout(800);
ok(/The script is in the Script box/.test(await toasts())&&(await p.locator('textarea.area').first().inputValue()).trim()===GOOD,'Use this script: the clean script is in the Script box, on the Script & audio tab');
// story shapes and blueprints
await p.click('.tabs button:has-text("Write the script")');await p.waitForTimeout(400);
await p.click('.seg button:has-text("8 steps")');await p.waitForTimeout(400);
ok(/The 8 steps for/i.test(await p.locator('.panel').innerText())&&/peak at/i.test(await p.locator('.panel').innerText()),'8-step Broken-Rule Rescue shape: steps with times, words and peak');
await clear();await p.click('button:has-text("Copy script prompt W01")');await p.waitForTimeout(400);const cp8=await p.evaluate(()=>navigator.clipboard.readText());
ok(/Broken-Rule Rescue/.test(cp8)&&/Rare world rule/.test(cp8)&&/Planted early, paid off later/.test(cp8)&&/```plan/.test(cp8)&&/Do not name the hero before 15%/.test(cp8),'8-step prompt: hook formulas, planted-early rule, plan block, hero-name rule');
const PLAN='```plan\n{"question":"Will they get back?","planted":[{"element":"the conch","keyword":"conch"},{"element":"the ladder","keyword":"ladder"},{"element":"mom","keyword":"mom"}],"hero_name":"Mia"}\n```\n';
const FIC='Mia counts. In this world, once every fifty years, the sea walks away for one day.\n\nMia blows her conch. The ladder waits. Mom waves.\n\nNoon. Hours early. The sea comes back. I screamed. Nobody heard me.\n\nThe conch. The ladder. Mom. Everyone made it.';
await p.fill('.card textarea >> nth=1',PLAN+'```text\n'+FIC+'\n```');await p.waitForTimeout(500);
const t8=await p.locator('.panel').innerText();ok(/Planted early, paid off later/.test(t8)&&/Hero not named before 15%/.test(t8)&&/named at 0%/.test(t8),'plan checks run: planted elements and the hero name rule (named too early is caught)');
await p.click('button:has-text("Blueprints")');await p.waitForTimeout(300);
await p.click('.modal button:has-text("Copy blueprint prompt B01")');ok(/Paste at least one link/.test(await toasts()),'blueprint prompt asks for references first');
await p.fill('.modal textarea >> nth=0','https://example.com/short1\nhttps://example.com/short2');await clear();await p.click('.modal button:has-text("Copy blueprint prompt B01")');await p.waitForTimeout(300);
const bpp=await p.evaluate(()=>navigator.clipboard.readText());ok(/PASS 2 \(second look\)/.test(bpp)&&/PLANTED EARLY, PAID OFF LATER/.test(bpp)&&/short2/.test(bpp)&&/"story_arc_steps"/.test(bpp),'B01: two looks, planted/payoff, the references, the blueprint shape');
const BPR='notes...\n```json\n'+JSON.stringify({blueprint_name:'Double-Twist Arc',archetype_summary:'two twists',story_arc_steps:[{name:'Hook',start_pct:0,end_pct:15,intensity_target:7,narrative_function:'a strange sound'},{name:'First twist',start_pct:15,end_pct:50,intensity_target:6,narrative_function:'it was not a bell'},{name:'Second twist',start_pct:50,end_pct:90,intensity_target:10,narrative_function:'it was a warning'},{name:'Close',start_pct:90,end_pct:100,intensity_target:5,narrative_function:'new meaning'}],peak_placement:{target_pct:80,peak_type:'twist'},language_rules:{sentence_word_range:[3,9]}})+'\n```';
await p.fill('.modal textarea >> nth=1',BPR);await p.click('.modal button:has-text("Save blueprint")');await p.waitForTimeout(800);
ok(/Double-Twist Arc/.test(await p.locator('.modal').innerText())&&/saved and picked/.test(await toasts()),'a blueprint from a reply is saved and picked');
await p.click('.modal .x');await p.waitForTimeout(400);ok(/The 4 steps for/i.test(await p.locator('.panel').innerText())&&await p.locator('.seg button:has-text("Double-Twist Arc")').count()===1,'the new blueprint is a story shape with its own steps');
await p.click('button:has-text("Blueprints")');await p.waitForTimeout(300);await p.click('.modal button.danger');await p.waitForTimeout(300);await p.click('.modal >> nth=-1 >> button:has-text("Delete it")');await p.waitForTimeout(600);
ok(/No blueprints of your own yet/.test(await p.locator('.modal').first().innerText()),'delete a blueprint (asks first)');await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(/The 5 beats for/i.test(await p.locator('.panel').innerText()),'back on the 5 beats after deleting the picked blueprint');
await p.reload();await p.waitForTimeout(1200);
const kept=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Script test')[0];return {s:P.script.slice(0,18),w:P.write.words,st:P.write.story.slice(0,7)}}));ok(kept.s==='Sixty-six minutes.'&&kept.w===words&&kept.st==='The boy','kept after reload (script, length, topic)');
await p.click('.tabs button:has-text("Write the script")').catch(()=>{});await p.waitForTimeout(400);
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'page fits the window');
await p.setViewportSize({width:390,height:780});await p.waitForTimeout(400);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=392),'phone: no sideways spill');
await p.screenshot({path:SP+'/script-write-phone.png'});
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
