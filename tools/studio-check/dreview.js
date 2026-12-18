// Sound design: first tab after music; How many (Low/Mid/High) caps the plan; N01 asks for a different sound per scene;
// 3 · Listen and approve: Approve, Fix chips + note + "more than one", instant Louder / Less hiss / Undo, one improve prompt R01,
// improved designs come back as "listen again", variations take turns; Start over with Undo.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:860},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));
const clip=async()=>{await p.waitForTimeout(1200);return p.evaluate(()=>navigator.clipboard.readText())};
const proj=()=>p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Drev')[0]));
async function pasteR(txt){await clear();await p.click('.card button:has-text("Paste reply")');await p.fill('.modal textarea',txt);await p.click('.modal .btn.primary');await p.waitForTimeout(2500);if(await p.locator('.veil').count())await p.click('.modal .x').catch(()=>{});await p.waitForTimeout(300)}
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Drev');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.click('.seg button:has-text("Long video")');await p.waitForTimeout(200);
await p.fill('textarea',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('button:has-text("Listen and split into parts")');await p.waitForSelector('.tl',{timeout:120000});await p.waitForTimeout(500);
const pid=(await proj()).id;await p.goto('http://localhost:8125/#/'+pid+'/sound');await p.reload();await p.waitForTimeout(1500);
const tabs=await p.locator('.toolbar .tabs button').allInnerTexts();ok(/Background music/.test(tabs[0])&&/Sound design/.test(tabs[1])&&/Sound effects/.test(tabs[2])&&/Library/.test(tabs[3]),'tab order: Background music, Sound design, Sound effects, Library');
await p.click('.tabs button:has-text("Sound design")');await p.waitForTimeout(500);
ok((await p.locator('.plan-bar .seg button.on').innerText()).startsWith('Mid')&&/up to \d+ designed sounds, at least 18 s apart/.test(await p.locator('.plan-bar').innerText()),'How many: Low / Mid / High (Mid to start: at least 18 s apart on a long video)');
await p.click('button:has-text("Copy plan prompt N01")');let n01=await clip();
ok(/HOW MANY: at most \d+ sound moments/.test(n01)&&/VARIETY \(very important\)/.test(n01)&&/three guards marching on gravel/.test(n01),'N01 says how many and asks for a different sound per scene (footsteps example)');
// a plan with too many moments
const sounds=[];for(let i=0;i<12;i++)sounds.push({time:2+i*8,label:'moment '+i,design:i%2?'helicopter-bell-huey':'door-creak-slam',path:[[0,20,0]],space:'open',volume:.4+(i%3)*.2});
await pasteR('```json\n'+JSON.stringify({reply:'SOUND PLAN',sounds,new_designs:[{id:'helicopter-bell-huey',object:'Huey'},{id:'door-creak-slam',object:'door'}]})+'\n```');
let A=await proj();const cap=Math.floor(A.timing.duration/18);
ok(A.sound.design.moments.length<=cap&&A.sound.design.moments.length>=2,'the plan is cut to the limit ('+A.sound.design.moments.length+' of 12 kept)');
// designs
const ex=await p.evaluate(()=>SFXD.EXAMPLE),door=await p.evaluate(()=>Object.assign({},SFXD.EXAMPLE2,{id:'door-creak-slam'}));
await pasteR(JSON.stringify({reply:'SOUND DESIGN D01',designs:[ex,door]}));await p.waitForTimeout(3000);
const rvb=()=>p.locator('.dz-review').innerText();
ok(/Listen and approve/i.test(await rvb())&&await p.locator('.dz-rv').count()===2,'3 · Listen and approve lists each designed sound');
ok(/0 approved/.test(await rvb())&&/2 to listen to/.test(await rvb()),'it counts approved / to fix / to listen to');
// approve one
await p.locator('.dz-rv',{hasText:'Helicopter'}).locator('button:has-text("Approve")').click();await p.waitForTimeout(400);
A=await proj();ok(A.sound.design.review['helicopter-bell-huey'].state==='ok'&&/1 approved/.test(await rvb()),'Approve marks it approved');
// fix the door
const drow=()=>p.locator('.dz-rv',{hasText:'door-creak-slam'});
await drow().locator('button:has-text("Fix")').click();await p.waitForTimeout(300);
ok(await drow().locator('.dz-chips .chip').count()>=10&&/Clean it/.test(await drow().innerText())&&/Denoise/.test(await drow().innerText())&&/Redo it/.test(await drow().innerText()),'Fix shows the choices: redo, clean, less hiss, clearer, stronger, softer, shorter, longer, darker, brighter, no ringing…');
await drow().locator('.dz-chips .chip:has-text("Clean it")').click();await drow().locator('.dz-chips .chip:has-text("Shorter")').click();await p.waitForTimeout(200);
await drow().locator('input[aria-label="Note for door-creak-slam"]').fill('should sound like an old palace door');await drow().locator('button:has-text("+")').click();await p.waitForTimeout(400);
A=await proj();const rd=A.sound.design.review['door-creak-slam'];ok(rd.state==='fix'&&rd.asks.join()==='clean,shorter'&&rd.more===1&&/palace/.test(rd.note),'the marks, the note and "more than one" are kept');
ok(/1 to fix/.test(await rvb())&&await p.locator('button:has-text("Copy improve prompt R01 (1)")').count()===1,'the improve prompt button counts the sounds to fix');
// instant louder + less hiss + undo
const vol0=A.sound.cues.filter(c=>c.from==='design'&&c.query==='door-creak-slam').map(c=>c.vol);
await clear();await drow().locator('button:has-text("Louder")').click();await p.waitForTimeout(600);
A=await proj();const vol1=A.sound.cues.filter(c=>c.from==='design'&&c.query==='door-creak-slam').map(c=>c.vol);ok(vol1.every((v,i)=>v>vol0[i]||v===1),'Louder works at once on every moment of that sound');
await clear();await drow().locator('button:has-text("Less hiss")').click();await p.waitForTimeout(3000);
let ver=await p.evaluate(()=>SFXD.lib.get('door-creak-slam').then(d=>[d.ver,d.tone.denoise]));ok(ver[0]===2,'Less hiss makes a new version at once ('+ver[1]+')');
await drow().locator('button:has-text("Undo")').click();await p.waitForTimeout(3000);
ver=await p.evaluate(()=>SFXD.lib.get('door-creak-slam').then(d=>d.ver));ok(ver===1||ver===3,'Undo goes back to the version before');
// R01
await clear();await p.click('button:has-text("Copy improve prompt R01")');const r01=await clip();
ok(/^PROMPT R01 · IMPROVE SOUND DESIGNS/.test(r01)&&/door-creak-slam/.test(r01)&&!/=== SOUND \d of \d+: helicopter/.test(r01),'R01 holds only the sounds marked to fix');
ok(/Clean it:/.test(r01)&&/Shorter:/.test(r01)&&/old palace door/.test(r01)&&/"door-creak-slam-v2"/.test(r01),'R01 has each fix, the note and the variation id to make');
ok(/USED AT: /.test(r01)&&/THE DESIGN NOW:/.test(r01)&&/"layers"/.test(r01)&&/Keep each id/.test(r01),'R01 has where it is used and the whole design, and keeps the id');
// the improved reply comes back + a variation
const d2=Object.assign({},door,{name:'Old palace door',length:3});const v2=Object.assign({},door,{id:'door-creak-slam-v2',name:'Old palace door, slower'});
await pasteR(JSON.stringify({reply:'SOUND DESIGNS IMPROVED',designs:[d2,v2]}));await p.waitForTimeout(3500);
A=await proj();const rd2=A.sound.design.review['door-creak-slam'];ok(rd2.state==='new'&&rd2.improved,'the improved sound comes back as "listen again"');
ok(/improved, listen again/.test(await rvb()),'its row says improved, listen again');
const ds=A.sound.design.moments.filter(m=>/^door-creak-slam/.test(m.design)).sort((x,y)=>x.time-y.time).map(m=>m.design);
ok(ds.length<2||ds[0]!==ds[1],'the variation takes turns with the first one ('+ds.join(', ')+')');
// start over
await clear();await p.click('.plan-bar button:has-text("Start over")');await p.waitForTimeout(300);ok(/every design stays in the Library/i.test(await p.locator('.modal').innerText()),'Start over asks first; the library keeps the designs');
const nm=A.sound.design.moments.length;await p.click('.modal .btn.primary');await p.waitForTimeout(1500);
A=await proj();ok(A.sound.design.moments.length===0&&!A.sound.cues.some(c=>c.from==='design'),'Start over removes the plan and its sounds');
await p.click('.toast button.act');await p.waitForTimeout(3000);A=await proj();ok(A.sound.design.moments.length===nm,'Undo brings them back');
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'page fits the window');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
