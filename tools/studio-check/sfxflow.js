// Sound effects workflow: How many (Few/Some/Many) caps and spaces them, Thin out and Start over (with Undo),
// Freesound choices download by themselves (Hear, Use, Get all), no sound used twice, code sounds vary, prompts ask for variety.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:860},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));
const proj=()=>p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Flow')[0]));
const mp3=fs.readFileSync(SP+'/hospital-heart-monitor-beep.mp3');let fsHits=[];
await p.route('https://freesound.org/**',async r=>{const u=r.request().url();fsHits.push(u);const H={'access-control-allow-origin':'*','content-type':'application/json'};
  const m=/sounds\/(\d+)\//.exec(u);if(m){const id=m[1];const lic=id==='3'?'http://creativecommons.org/licenses/by-nc/4.0/':id==='2'?'http://creativecommons.org/licenses/by/4.0/':'http://creativecommons.org/publicdomain/zero/1.0/';return r.fulfill({status:200,headers:H,body:JSON.stringify({id:+id,name:'Sound '+id,username:'jane',duration:2,license:lic,previews:{'preview-hq-mp3':'https://freesound.org/data/previews/'+id+'.mp3'}})})}
  if(u.includes('/data/previews/'))return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'audio/mpeg'},body:mp3});
  return r.fulfill({status:200,headers:H,body:JSON.stringify({results:[]})})});
await p.goto('http://localhost:8125/');await p.evaluate(()=>localStorage.setItem('studio.freesoundKey','testkey'));await p.reload();await p.waitForTimeout(700);
await p.click('.newcard');await p.fill('.modal input','Flow');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.click('.seg button:has-text("Long video")');await p.waitForTimeout(200);
await p.fill('textarea',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('button:has-text("Listen and split into parts")');await p.waitForSelector('.tl',{timeout:120000});await p.waitForTimeout(500);
const pid=(await proj()).id;await p.goto('http://localhost:8125/#/'+pid+'/sound');await p.reload();await p.waitForTimeout(1500);
await p.click('.tabs button:has-text("Sound effects")');await p.waitForTimeout(400);
const bar=()=>p.locator('.plan-bar').innerText();
ok(/How many/i.test(await bar())&&(await p.locator('.plan-bar .seg button.on').innerText()).startsWith('Low'),'the top bar has How many: Few / Some / Many (Few to start)');
const cap=await p.evaluate(()=>STORE.list().then(a=>SOUND.density(a.filter(x=>x.name==='Flow')[0])));
ok(/up to \d+, at least 20 s apart/.test(await bar()),'Few on a long video: up to '+cap.max+', at least 20 s apart');
await p.click('button:has-text("Copy prompt S6")');await p.waitForTimeout(1200);let pr=await p.evaluate(()=>navigator.clipboard.readText());
ok(new RegExp('HOW MANY: at most '+cap.max+' sound effects').test(pr)&&/Include a Freesound option/.test(pr)&&/Never the same sound for two moments/.test(pr),'S6 says how many, asks for a Freesound option, and never the same sound twice');
const s5=await p.evaluate(()=>STORE.list().then(a=>SOUND.cuePrompt(a.filter(x=>x.name==='Flow')[0])));ok(/HOW MANY: at most/.test(s5)&&/VARIETY/.test(s5),'S5 also says how many and asks for variety');
const dp=await p.evaluate(()=>SFXD.designPrompt({},[{id:'door'}],'D01',{made:['heli (pulses+noise)']}));ok(/NOT SOUNDS TO COPY/.test(dp)&&/ALREADY MADE in this video \(do not repeat them\): heli/.test(dp),'the sound design prompt: examples are a way of thinking, not to copy; already-made sounds must not repeat');
// a long list: capped and spaced
const list=[];for(let i=0;i<14;i++)list.push({time:2+i*7.5,label:'Thing '+i,search:'thing '+i,volume:.5,options:[{source:'Freesound',title:'Thing '+i,url:'https://freesound.org/people/jane/sounds/'+(i===1?3:i===2?2:10+i)+'/',license:'CC0',credit:''},{source:'Pixabay',title:'Thing pix '+i,url:'https://pixabay.com/sound-effects/x'+i+'/',license:'Pixabay'}]});
await clear();await p.click('button:has-text("Paste the list")');await p.fill('.modal textarea','```json\n'+JSON.stringify({sounds:list})+'\n```');await p.click('.modal .btn.primary');await p.waitForTimeout(800);
let A=await proj();let on=A.sound.cues;const gaps=on.map(c=>c.t).sort((x,y)=>x-y).map((t,i,a)=>i?t-a[i-1]:99);
ok(on.length<=cap.max&&Math.min(...gaps)>=17,'a long list is cut to the limit and spaced out ('+on.length+' kept of 14)');
ok(/left out to keep it to "few"/.test(await toasts()),'it says how many were left out and why');
ok(/downloads by itself/.test(await p.locator('.opt-list').first().innerText())&&/download by hand/.test(await p.locator('.opt-list').first().innerText()),'each choice says if it downloads by itself (Freesound) or by hand');
// hear + use one
const row=p.locator('.pitem').first();await clear();await row.locator('.opt').first().locator('button:has-text("Hear")').click();await p.waitForTimeout(1200);
ok(fsHits.some(u=>/apiv2\/sounds\/\d+\/\?fields/.test(u)),'Hear gets the Freesound sound to listen before choosing');
await row.locator('.opt').first().locator('button:has-text("Use")').click();await p.waitForTimeout(1500);
A=await proj();const c0=A.sound.cues.sort((x,y)=>x.t-y.t)[0];ok(c0.pickFrom==='file'&&c0.optUrl&&/freesound/.test(c0.optUrl),'Use downloads it and puts it on the moment');
ok(await p.locator('.pitem').first().locator('.opt.on button:has-text("In use")').count()===1,'the chosen one is marked In use');
// get all
await clear();await p.click('button:has-text("Get Freesound sounds")');await p.waitForTimeout(4000);
A=await proj();const withFile=A.sound.cues.filter(c=>c.pickFrom==='file').length;ok(withFile===A.sound.cues.length,'Get Freesound sounds fills every moment ('+withFile+')');
ok(new Set(A.sound.cues.map(c=>c.optUrl)).size===A.sound.cues.length,'no Freesound sound is used twice');
ok(/Varied: no sound used twice/.test(await bar())||/used twice/.test(await bar()),'the bar reports variety');
// a non-commercial Freesound sound is refused
const nc=await p.evaluate(()=>SOUND.freesoundGet('3').then(()=>'took',e=>e.message));ok(/non-commercial/.test(nc),'a non-commercial Freesound sound is refused');
const by=await p.evaluate(()=>SOUND.freesoundGet('2').then(r=>r.credit));ok(/by jane \(freesound\.org, CC BY 4\.0\)/.test(by),'a CC BY Freesound sound brings its credit line');
// sameness warning
await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Flow')[0];P.sound.cues[1].pickKey=P.sound.cues[0].pickKey;return STORE.put(P)}));await p.reload();await p.waitForTimeout(1200);await p.click('.tabs button:has-text("Sound effects")');await p.waitForTimeout(400);
ok(/used twice/.test(await bar()),'the same sound on two moments is pointed out');
// Many -> more; Few -> too many -> Thin out (Undo)
await p.click('.plan-bar .seg button:has-text("High")');await p.waitForTimeout(400);
await clear();await p.click('button:has-text("Paste the list")');await p.fill('.modal textarea','```json\n'+JSON.stringify({sounds:list.map(x=>Object.assign({},x,{time:x.time+3}))})+'\n```');await p.click('.modal .btn.primary');await p.waitForTimeout(800);
const nMany=(await proj()).sound.cues.length;
await p.click('.plan-bar .seg button:has-text("Low")');await p.waitForTimeout(400);
ok(/too many for "few"/.test(await bar())&&await p.locator('.plan-bar button:has-text("Thin out"):not([disabled])').count()===1,'switching to Few says there are too many, and Thin out is ready ('+nMany+')');
await clear();await p.click('.plan-bar button:has-text("Thin out")');await p.waitForTimeout(600);A=await proj();ok(A.sound.cues.length<=cap.max&&A.sound.cues.length<nMany,'Thin out keeps the best ones, spaced ('+A.sound.cues.length+')');
await p.click('.toast button.act');await p.waitForTimeout(600);ok((await proj()).sound.cues.length===nMany,'Undo brings them all back');
// start over
await clear();await p.click('.plan-bar button:has-text("Start over")');await p.waitForTimeout(300);ok(/removes all \d+ sound effects/.test(await p.locator('.modal').innerText()),'Start over asks first and says how many go');
await p.click('.modal .btn.primary');await p.waitForTimeout(600);ok((await proj()).sound.cues.length===0&&/No effects yet|No sound effects yet/.test(await p.locator('.card').first().innerText()),'Start over removes every effect');
await p.click('.toast button.act');await p.waitForTimeout(600);ok((await proj()).sound.cues.length===nMany,'and Undo brings them back');
await p.click('.plan-bar button:has-text("Start over")');await p.click('.modal .btn.primary');await p.waitForTimeout(800);await p.waitForTimeout(1500);
ok((await proj()).sound.cues.length===0,'after Start over the app does not refill the moments by itself');
// code sounds vary: two cues with the same words
await p.click('.plan-bar .seg button:has-text("High")');await p.waitForTimeout(300);
await p.click('button:has-text("Paste cues")');await p.fill('.modal textarea',JSON.stringify({cues:[{time:5,label:'Hit',search:'impact',volume:.6},{time:40,label:'Hit again',search:'impact',volume:.6},{time:80,label:'Third hit',search:'impact',volume:.6}]}));await p.click('.modal .btn.primary');
for(let k=0;k<40;k++){const n=(await proj()).sound.cues.filter(c=>c.pickName).length;if(n===3)break;await p.waitForTimeout(500)}
A=await proj();const keys=A.sound.cues.map(c=>c.pickKey);ok(A.sound.cues.length===3&&new Set(keys).size===3,'three moments with the same words get three different sounds ('+A.sound.cues.map(c=>c.pickName).join(' / ')+')');
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'page fits the window');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
