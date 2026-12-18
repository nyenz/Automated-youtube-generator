// Sound design prompts: quick sounds share a prompt (up to 6), hard ones get fewer; each row has Paste (from the clipboard)
// and a copied stamp; Copy mode shows one prompt at a time and moves on after a good paste; wrong pastes are refused.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:860},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));
const setClip=t=>p.evaluate(t=>navigator.clipboard.writeText(t),t);const getClip=async()=>{await p.waitForTimeout(1200);return p.evaluate(()=>navigator.clipboard.readText())};
const proj=()=>p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Dcp')[0]));
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Dcp');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.click('.seg button:has-text("Long video")');await p.waitForTimeout(200);
await p.fill('textarea',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('button:has-text("Listen and split into parts")');await p.waitForSelector('.tl',{timeout:120000});await p.waitForTimeout(500);
const pid=(await proj()).id;await p.goto('http://localhost:8125/#/'+pid+'/sound');await p.reload();await p.waitForTimeout(1500);
await p.click('.tabs button:has-text("Sound design")');await p.waitForTimeout(400);await p.click('.plan-bar .seg button:has-text("High")');await p.waitForTimeout(300);
const ids=['water-drip-jug','latch-click','paper-rustle','pen-scratch','tea-pour-cup','coin-drop-table','steam-engine-chug','lion-roar-cave'];
const sounds=ids.map((id,i)=>({time:3+i*12,label:id,design:id,path:[[0,10,0]],space:'room',volume:.6}));
await p.click('.card button:has-text("Paste reply")');await p.fill('.modal textarea','```json\n'+JSON.stringify({reply:'SOUND PLAN',sounds,new_designs:ids.map(id=>({id,object:id}))})+'\n```');await p.click('.modal .btn.primary');await p.waitForTimeout(2000);
const rows=await p.locator('.dz-group').allInnerTexts();
ok(rows.length===2,'8 new sounds need only 2 prompts ('+rows.length+')');
ok(/water-drip-jug/.test(rows[0])&&/coin-drop-table/.test(rows[0])&&/steam-engine-chug/.test(rows[1])&&/lion-roar-cave/.test(rows[1]),'the 6 quick sounds share D01; the engine and the roar get D02');
ok(/8 sounds in 2 prompts/.test(await p.locator('.fieldgroup:has-text("2 · New sounds")').innerText()),'it says how many sounds in how many prompts');
// copy + stamp
await clear();await p.locator('.dz-group').first().locator('button:has-text("Copy D01")').click();const d01=await getClip();
ok(/water-drip-jug/.test(d01)&&/coin-drop-table/.test(d01),'Copy D01 copies the prompt for its 6 sounds');
ok(/copied \d\d:\d\d/.test(await p.locator('.dz-group').first().innerText())&&await p.locator('.dz-group').first().locator('button.primary:has-text("Paste")').count()===1,'the row shows when it was copied, and Paste becomes the next step');
// paste while the clipboard still holds the prompt
await clear();await p.locator('.dz-group').first().locator('button:has-text("Paste")').click();await p.waitForTimeout(500);ok(/still holds the prompt/.test(await toasts()),'Paste with the prompt still in the clipboard: refused, with a plain reason');
await setClip('hello there');await clear();await p.locator('.dz-group').first().locator('button:has-text("Paste")').click();await p.waitForTimeout(500);ok(/Rejected: this is not a sound design reply/.test(await toasts()),'random text is rejected');
// a good reply for D01 via the clipboard
const des=await p.evaluate(ids=>ids.slice(0,6).map(id=>Object.assign({},SFXD.EXAMPLE2,{id,name:id})),ids);
await setClip('```json\n'+JSON.stringify({reply:'SOUND DESIGN D01',designs:des})+'\n```');await clear();await p.locator('.dz-group').first().locator('button:has-text("Paste")').click();await p.waitForTimeout(4000);if(await p.locator('.veil').count())await p.click('.modal .x').catch(()=>{});
ok(/In the library/.test(await p.locator('.dz-group').first().innerText()),'Paste on the row: D01\'s 6 sounds are made');
// copy mode
await p.click('.fieldgroup:has-text("2 · New sounds") .cm-toggle');await p.waitForTimeout(400);
ok(/D01/.test(await p.locator('.dcm-g.on').innerText())&&/listen/.test(await p.locator('.dcm-g.on').innerText()),'Copy mode opens on the first group with work: D01, made, to listen to');
await p.locator('.dcm-g',{hasText:'D02'}).locator('.dcm-gh').click();await p.waitForTimeout(500);ok(/make/.test(await p.locator('.dcm-g.on').innerText()),'D02 is still to make');
ok(await p.locator('.dcm-g').count()===2&&/D01/.test(await p.locator('.dcm-left').innerText()),'the groups are listed on the left');
await clear();await p.click('.cm-big:has-text("Copy D02")');const d02=await getClip();ok(/steam-engine-chug/.test(d02)&&/Copied just now/.test(await p.locator('.cm-line').innerText()),'1: copies D02 and says so');
const des2=await p.evaluate(()=>['steam-engine-chug','lion-roar-cave'].map(id=>Object.assign({},SFXD.EXAMPLE,{id,name:id})));
await setClip('```json\n'+JSON.stringify({reply:'SOUND DESIGN D02',designs:des2})+'\n```');await clear();await p.click('.cm-big:has-text("Paste the reply")');await p.waitForTimeout(4500);if(await p.locator('.veil').count())await p.click('.modal .x').catch(()=>{});
ok(/D02/.test(await p.locator('.dcm-g.on').innerText())&&/Approve the rest/.test(await p.locator('.cm-steps').innerText()),'2: the reply is used; it stays on D02 to listen');
ok(!/make/.test(await p.locator('.dcm-left').innerText()),'every group is made');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
