// Fix prompts for a NEW chat: a close-but-wrong reply gets a "Copy fix prompt" with the project file, the first prompt,
// the answer with problems and the problems; random text or another prompt's reply is rejected (nothing saved, no fix offered).
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:860},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));const clip=async()=>{await p.waitForTimeout(1300);return p.evaluate(()=>navigator.clipboard.readText())};
const proj=()=>p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Fix')[0]));
async function paste(row,text){await clear();await p.locator('.jt-body .jt-row',{hasText:row}).locator('button:has-text("Paste reply"), button:has-text("Replace reply")').first().click();await p.fill('.modal textarea',text);await p.click('.modal .btn.primary');await p.waitForFunction(()=>!document.querySelector('.veil')||document.querySelector('.veil .rep'),null,{timeout:60000});await p.waitForTimeout(400)}
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Fix');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.fill('textarea',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('button:has-text("Listen and split into parts")');await p.waitForSelector('.tl',{timeout:120000});await p.waitForTimeout(500);
await p.addScriptTag({path:SP+'/fixtures.js'});
await p.click('.nextbar >> text=Next: Prompts');await p.waitForTimeout(800);await p.click('.tabs button:has-text("All")');await p.waitForTimeout(300);
const parts=await p.evaluate(()=>STORE.list().then(a=>AUDIO.plan(a.filter(x=>x.name==='Fix')[0]).parts.map(x=>({id:x.id}))));
await paste('The plan',await p.evaluate(ps=>FIX.plan(ps,0),parts));if(await p.locator('.veil').count())await p.click('.modal .x');await p.waitForTimeout(300);
const job=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Fix')[0];const j=Object.values(P.jobs).filter(j=>j.kind==='assets'&&j.items.some(i=>i.name==='crate'))[0];return {id:j.id,title:j.title}}));
const tag=await p.evaluate(id=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Fix')[0];return JOBS.tag(P,P.jobs[id])}),job.id);
// 1. random text: rejected
await paste(job.title,'hello, here is a nice poem about the sea and the sky');
let rep=await p.locator('.modal .rep').innerText();
ok(/Rejected: this is not an answer to /.test(rep),'random text is rejected ("not an answer to '+tag+'")');
ok(await p.locator('.modal button:has-text("Copy fix prompt")').count()===0&&await p.locator('.modal button:has-text("Fix in the same chat")').count()===0&&await p.locator('.modal button.primary:has-text("Copy prompt again")').count()===1,'a rejected paste offers no fix, only Copy prompt again');
await p.click('.modal .x');await p.waitForTimeout(300);
let A=await proj();ok(!A.jobs[job.id].A&&A.jobs[job.id].fail.rejected,'nothing was saved, and it is marked rejected');
ok(/Last paste rejected/.test(await p.locator('.jt-row',{hasText:job.title}).innerText())&&/Copy prompt/.test(await p.locator('.jt-row',{hasText:job.title}).innerText()),'the row says "Last paste rejected" and still offers the first prompt');
// 2. close but wrong: saved, needs a fix, and a fix prompt for a new chat
const bad=await p.evaluate(()=>FIX.asset('crate','#C8402F').replace("ASSET('crate'","ASSET('cratee'"));
await paste(job.title,bad);rep=await p.locator('.modal .rep').innerText();
ok(/needs a fix|NOT saved/.test(rep)&&!/Rejected/.test(rep),'a close-but-wrong reply is not rejected');
ok(await p.locator('.modal button.primary:has-text("Copy fix prompt (new chat)")').count()===1&&await p.locator('.modal button:has-text("Fix in the same chat")').count()===1,'it offers Copy fix prompt (new chat) first, and the short same-chat message too');
await p.click('.modal button:has-text("Copy fix prompt (new chat)")');let raw=await clip();
const fix=raw.includes('</project_file>')?raw.slice(raw.indexOf('</project_file>')+15).trim():raw;
ok(/^<project_file/.test(raw),'the fix prompt carries the whole project file ('+raw.length+' characters)');
ok(fix.startsWith('PROMPT '+tag+' · FIX IN A NEW CHAT'),'it starts with its number and says it is for a new chat');
ok(fix.includes('1. THE ORIGINAL PROMPT')&&fix.includes('PROMPT '+tag+' of'),'it holds the original prompt');
ok(fix.includes('2. THE ANSWER WITH PROBLEMS')&&fix.includes("ASSET('cratee'"),'it holds the answer that had problems');
ok(fix.includes('3. THE PROBLEMS')&&/Not made: crate/.test(fix),'it lists the problems');
ok(/first line inside it exactly .*REPLY/.test(fix)&&/Keep everything in the answer above that already works/.test(fix),'it says how to answer (REPLY line, complete code, keep what works)');
if(await p.locator('.veil').count())await p.click('.modal .x');await p.waitForTimeout(300);
ok(/Copy fix/.test(await p.locator('.jt-row',{hasText:job.title}).innerText()),'the row button now copies the fix prompt');
// 3. a rejected paste after that keeps the fix
await paste(job.title,'random words with no code');if(await p.locator('.veil').count())await p.click('.modal .x');await p.waitForTimeout(300);
ok(/Copy fix/.test(await p.locator('.jt-row',{hasText:job.title}).innerText()),'a later rejected paste does not lose the fix prompt for the saved answer');
// 4. copy mode uses it too
await p.click('.cm-toggle');await p.waitForTimeout(400);await p.click('.tabs button:has-text("All")');await p.waitForTimeout(300);await p.click('.cm-item:has-text("'+job.title+'")');await p.waitForTimeout(300);
ok(await p.locator('.cm-big:has-text("Copy fix prompt '+tag+'")').count()===1&&/The fix prompt \(for a new chat\)/i.test(await p.locator('.cm-card').innerText())&&(await p.locator('.cm-prompt').innerText()).startsWith('PROMPT '+tag+' · FIX'),'copy mode: step 1 is Copy fix prompt, and the preview shows the fix prompt');
ok(await p.locator('.cm-steps button:has-text("Copy first prompt")').count()===1&&await p.locator('.cm-steps button:has-text("See problems")').count()===1,'copy mode can still copy the first prompt, and show the problems');
await clear();await p.click('.cm-big:has-text("Copy fix prompt")');raw=await clip();ok(raw.includes('FIX IN A NEW CHAT')&&(await proj()).jobs[job.id].copied.fix,'copy mode copies the fix prompt and marks it copied');
// 5. the corrected reply: done, back to normal
await p.evaluate(()=>FIX.asset('crate','#C8402F')).then(t=>p.evaluate(t=>navigator.clipboard.writeText(t),t));
await clear();await p.click('.cm-big:has-text("Paste the reply"), .cm-big:has-text("Replace with the reply")');await p.waitForFunction(()=>!document.querySelector('.veil'),null,{timeout:60000}).catch(()=>{});await p.waitForTimeout(500);
A=await proj();ok(A.jobs[job.id].A.check.ok&&A.jobs[job.id].pick==='A','the corrected reply passes and is used');
ok(!/Copy fix/.test(await p.locator('.cm-card').innerText()),'once fixed, no fix prompt is offered any more');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
