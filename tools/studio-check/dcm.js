// Sound design Copy mode: one calm view (no plan bar, no timeline), groups on the left, the current group on the right with
// make -> listen -> fix (R01 for that group) -> done; moving on approves what has nothing to fix; un-approve; the page never jumps.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:768},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));
const setClip=t=>p.evaluate(t=>navigator.clipboard.writeText(t),t);const getClip=async()=>{await p.waitForTimeout(1200);return p.evaluate(()=>navigator.clipboard.readText())};
const proj=()=>p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Dcm')[0]));
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Dcm');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.click('.seg button:has-text("Long video")');await p.waitForTimeout(200);
await p.fill('textarea',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('button:has-text("Listen and split into parts")');await p.waitForSelector('.tl',{timeout:120000});await p.waitForTimeout(500);
const pid=(await proj()).id;await p.goto('http://localhost:8125/#/'+pid+'/sound');await p.reload();await p.waitForTimeout(1500);
await p.click('.tabs button:has-text("Sound design")');await p.waitForTimeout(400);await p.click('.plan-bar .seg button:has-text("High")');await p.waitForTimeout(300);
const ids=['water-drip-jug','latch-click','paper-rustle','pen-scratch','tea-pour-cup','coin-drop-table','steam-engine-chug','lion-roar-cave'];
await p.click('.card button:has-text("Paste reply")');await p.fill('.modal textarea','```json\n'+JSON.stringify({reply:'SOUND PLAN',sounds:ids.map((id,i)=>({time:3+i*12,label:id,design:id,path:[[0,10,0]],space:'room',volume:.6})),new_designs:ids.map(id=>({id,object:id}))})+'\n```');await p.click('.modal .btn.primary');await p.waitForTimeout(1500);
// no jump in the normal view: scroll down, press something, the place stays
await p.evaluate(()=>{const c=document.querySelector('.tabpane, [data-keep^="snd-design"]');c.scrollTop=260;c.dispatchEvent(new Event('scroll'))});
await p.locator('.dz-group').first().locator('button:has-text("Copy D01")').click();await p.waitForTimeout(900);
const st1=await p.evaluate(()=>document.querySelector('[data-keep="snd-design"]').scrollTop);ok(st1>200,'the normal view keeps its place after a button press ('+st1+')');
ok(await p.locator('[data-keep="snd-design"].tabpane').count()===0,'and it does not replay the page animation on every change');
// copy mode
await p.click('.fieldgroup:has-text("2 · New sounds") .cm-toggle');await p.waitForTimeout(500);
ok(await p.locator('.card.dcm').count()===1&&await p.locator('.plan-bar').count()===0&&!/1 · Sound plan|On the timeline/.test(await p.locator('.card.dcm').innerText()),'Copy mode: one calm view (no How many bar, no plan, no timeline)');
ok(await p.locator('.dcm-g').count()===2&&/D01/.test(await p.locator('.dcm-g.on').innerText()),'left: the groups (D01, D02); D01 is open');
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'it fits the window (no page scrolling)');
ok(/Copy again/.test(await p.locator('.cm-steps').innerText())&&await p.locator('.cm-big.primary:has-text("Paste the reply")').count()===1,'right: D01 was copied, so 2 · Paste the reply is the next step');
// paste D01 -> stays on D01, now listen
const des=await p.evaluate(ids=>ids.slice(0,6).map(id=>Object.assign({},SFXD.EXAMPLE2,{id,name:id.replace(/-/g,' ')})),ids);
await setClip('```json\n'+JSON.stringify({reply:'SOUND DESIGN D01',designs:des})+'\n```');await clear();await p.click('.cm-big:has-text("Paste the reply")');await p.waitForTimeout(5000);if(await p.locator('.veil').count())await p.click('.modal .x').catch(()=>{});
ok(/D01/.test(await p.locator('.dcm-g.on').innerText())&&/Approve the rest/.test(await p.locator('.cm-steps').innerText()),'after the paste it stays on D01 and moves to listening (no jumping)');
ok(await p.locator('.dcm-list .dz-rv').count()===6,'the 6 sounds of D01 are listed to hear, approve or fix');
// mark one to fix
const row=p.locator('.dcm-list .dz-rv',{hasText:'latch click'});await row.locator('button:has-text("Fix")').click();await p.waitForTimeout(300);
await row.locator('.dz-chips .chip:has-text("Clean it")').click();await p.waitForTimeout(400);
ok(/Copy fix prompt R01 \(1\)/.test(await p.locator('.cm-steps').innerText()),'one sound marked: the group step becomes Copy fix prompt R01 (1)');
await clear();await p.click('.cm-big:has-text("Copy fix prompt R01")');const r01=await getClip();
ok(/PROMPT R01/.test(r01)&&/latch-click/.test(r01)&&!/water-drip-jug \(/.test(r01),'R01 holds only this group\'s marked sound');
// move on: the rest of D01 is approved by itself
await clear();await p.locator('.dcm-g',{hasText:'D02'}).locator('.dcm-gh').click();await p.waitForTimeout(600);
let A=await proj();const rv=A.sound.design.review;
ok(rv['water-drip-jug'].state==='ok'&&rv['water-drip-jug'].auto&&rv['latch-click'].state==='fix','moving on approves the sounds with nothing to fix; the marked one stays to fix');
ok(/had nothing to fix: approved/.test(await toasts()),'it says so');
ok(/D02/.test(await p.locator('.dcm-g.on').innerText())&&/Copy D02/.test(await p.locator('.cm-steps').innerText()),'D02 opens on its first step (make)');
// back to D01, un-approve one
await p.locator('.dcm-g',{hasText:'D01'}).locator('.dcm-gh').click();await p.waitForTimeout(500);
ok(/Auto-approved/.test(await p.locator('.dcm-list').innerText()),'auto-approved sounds say so');
await p.locator('.dcm-list .dz-rv',{hasText:'water drip jug'}).locator('button.on[title="Un-approve"]').click();await p.waitForTimeout(400);
A=await proj();ok(A.sound.design.review['water-drip-jug'].state==='new','a sound can be un-approved');
// the fixed sound comes back to listen to
const fixed=await p.evaluate(()=>Object.assign({},SFXD.EXAMPLE2,{id:'latch-click',name:'latch click v2',length:.8}));
await setClip('```json\n'+JSON.stringify({reply:'SOUND DESIGNS IMPROVED',designs:[fixed]})+'\n```');await clear();await p.click('.cm-big:has-text("Paste the fixed sounds")');await p.waitForTimeout(4000);if(await p.locator('.veil').count())await p.click('.modal .x').catch(()=>{});
A=await proj();ok(A.sound.design.review['latch-click'].state==='new'&&A.sound.design.review['latch-click'].improved,'the fixed sound comes back to listen to');
ok(/D01/.test(await p.locator('.dcm-g.on').innerText()),'and the view stays on D01');await p.screenshot({path:SP+'/dcm.png'});
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'still fits the window');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
