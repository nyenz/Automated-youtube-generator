// Sound page: music start point, live levels, play the mix, Freesound (faked in the browser), blocked Freesound, folder pick without the folder picker (Brave).
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:1366,height:720},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});
await ctx.addInitScript(()=>{ delete window.showDirectoryPicker; }); // like Brave
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
let fsMode='ok'; const wav=fs.readFileSync(SP+'/a.wav');
await p.route('https://freesound.org/**',r=>{ if(fsMode==='blocked') return r.abort(); if(fsMode==='badkey') return r.fulfill({status:401,body:'{}'});
  const q=new URL(r.request().url()).searchParams.get('query'); if(/zorbtron|glowing/.test(q)) return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"results":[]}'}); return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({results:[{id:1,name:q+' one',username:'tester',duration:1,previews:{'preview-hq-mp3':'https://cdn.freesound.org/previews/1.wav'}},{id:2,name:q+' two',username:'tester',duration:1,previews:{'preview-hq-mp3':'https://cdn.freesound.org/previews/2.wav'}}]})})});
await p.route('https://cdn.freesound.org/**',r=>fsMode==='blocked'?r.abort():r.fulfill({status:200,contentType:'audio/wav',headers:{'access-control-allow-origin':'*'},body:wav}));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Sound test');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.fill('textarea',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('text=Listen and split into parts');await p.waitForSelector('.tl',{timeout:120000});
await p.click('.side .stage:has-text("Sound")');await p.waitForTimeout(800);await p.click('.toolbar .tabs button:has-text("Music")');await p.waitForTimeout(400);
// music
await p.setInputFiles('.card input[type=file]',SP+'/a.wav');await p.waitForTimeout(1500);
ok(await p.locator('.songwave').count()===1,'song picture shown after adding music');
await p.waitForFunction(()=>/Song 0:2/.test(document.body.innerText),null,{timeout:15000}).catch(()=>{});
ok(/Song 0:22/.test(await p.locator('.card').innerText()),'song length read');
const box=await p.locator('.songwave').boundingBox();await p.mouse.click(box.x+box.width*.5,box.y+box.height/2);await p.waitForTimeout(2000);
const ms=await p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Sound test')[0].sound.musicStart));ok(ms>9&&ms<13,'click on the song sets where it starts ('+ms.toFixed(1)+' s)');
await p.click('button:has-text("Hear the start")');await p.waitForTimeout(600);ok(!(await p.locator('.toast.bad').count()),'hear the song from here plays');await p.click('.fieldgroup button:has-text("Stop")');
// play the mix, change volume live
await p.click('.sndbar .btn.primary');await p.waitForFunction(()=>/Pause/.test(document.querySelector('.sndbar .btn.primary').innerText),null,{timeout:15000}).catch(()=>{});
ok(/Pause/.test(await p.locator('.sndbar .btn.primary').innerText()),'play the mix starts');
const t1=await p.evaluate(()=>SOUND.now());await p.waitForTimeout(1200);const t2=await p.evaluate(()=>SOUND.now());ok(t2>t1+.5,'mix time moves ('+t1.toFixed(1)+' to '+t2.toFixed(1)+')');
await p.locator('.card input[type=range]').nth(2).fill('0.8');await p.waitForTimeout(2000);
const t3=await p.evaluate(()=>SOUND.now());ok(t3>t2,'still playing after the volume changed');
{const mv=await p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Sound test')[0].sound.musicVol));const rv=await p.locator('.card input[type=range]').evaluateAll(l=>l.map(x=>x.value));ok(mv===0.8,'music volume saved ('+mv+') ranges '+rv.join(','));}
await p.locator('.sndbar input[type=range]').fill('30');await p.waitForTimeout(900);const t4=await p.evaluate(()=>SOUND.now());ok(t4>=29&&t4<33,'seek bar moves the mix ('+t4.toFixed(1)+' s)');
await p.click('.sndbar .btn.primary');await p.waitForTimeout(300);ok(/Play/.test(await p.locator('.sndbar .btn.primary').innerText()),'pause works');
// Freesound: blocked, wrong key, working
for(const [m,re] of [['blocked',/Shields/],['badkey',/did not accept the key/]]){fsMode=m;ok(re.test(await p.evaluate(()=>SOUND.freesound('ice','k').then(()=>'',e=>e.message))),'Freesound '+m+': said in plain words')}
fsMode='ok';ok(await p.evaluate(()=>SOUND.freesound('ice','k').then(l=>l.length===2&&!!l[0].url)),'Freesound gives a list to choose from');
// listen choices
await p.click('.chip.toggle:has-text("Music")');await p.click('.chip.toggle:has-text("Effects")');await p.waitForTimeout(1800);
ok(await p.evaluate(()=>STORE.list().then(a=>{const L=a.filter(x=>x.name==='Sound test')[0].sound.listen;return L.voice&&!L.music&&!L.sfx})),'listen choices saved');
await p.click('.sndbar .btn.primary');await p.waitForTimeout(1500);ok(/Pause/.test(await p.locator('.sndbar .btn.primary').innerText()),'plays voice only');
await p.click('.chip.toggle:has-text("Voice")');await p.click('.chip.toggle:has-text("Effects")');await p.waitForTimeout(900);ok(await p.evaluate(()=>SOUND.now()!=null),'switching to effects only while playing keeps playing');
await p.click('.sndbar .btn.primary');await p.waitForTimeout(300);
await p.click('.chip.toggle:has-text("Effects")');await clear();await p.click('.sndbar .btn.primary');await p.waitForTimeout(800);ok(/all off/.test((await p.locator('.toast').allInnerTexts()).join('|')),'all three off: a clear message');
await p.click('.chip.toggle:has-text("Voice")');await p.click('.chip.toggle:has-text("Music")');await p.click('.chip.toggle:has-text("Effects")');
await p.click('.sndbar .btn.primary');await p.screenshot({path:SP+'/snd-1.png'});
await p.click('.toolbar .tabs button:has-text("Music")');await p.waitForTimeout(500);await p.screenshot({path:SP+'/snd-2.png'});
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'sound page fits the window');
console.log(R.join('\n'));console.log('PAGE ERRORS',JSON.stringify(errs.slice(0,6)));await b.close();})();
