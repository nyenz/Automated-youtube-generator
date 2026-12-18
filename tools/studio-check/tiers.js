// Sound tiers (1 must-have, 2 background, 3 detail): prompts explain them and list what the narration names; Low/Mid/High switch tiers
// on and off in the mix; tier 1 is never thinned; design groups put tier 1 first; effects are evened out in loudness; missing must-haves are flagged.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:800},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));
const getClip=async()=>{await p.waitForTimeout(1200);return p.evaluate(()=>navigator.clipboard.readText())};
const proj=()=>p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Tier')[0]));
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Tier');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.click('.seg button:has-text("Long video")');await p.waitForTimeout(200);
const script=fs.readFileSync(SP+'/script-long.txt','utf8');
await p.fill('textarea',script);await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('button:has-text("Listen and split into parts")');await p.waitForSelector('.tl',{timeout:120000});await p.waitForTimeout(500);
// put a few action words into the timing so the hints have something to find
await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Tier')[0];const W=P.timing.words;[10,40,70].forEach((i,k)=>{if(W[i])W[i][0]=['walked','door','explosion'][k]});return STORE.put(P)}));
const pid=(await proj()).id;await p.goto('http://localhost:8125/#/'+pid+'/sound');await p.reload();await p.waitForTimeout(1500);
const hints=await p.evaluate(()=>STORE.list().then(a=>SOUND.hints(a.filter(x=>x.name==='Tier')[0]).map(x=>x.word)));
ok(hints.includes('walked')&&hints.includes('door')&&hints.includes('explosion'),'the app finds what the narration names (walked, door, explosion)');
await p.click('.tabs button:has-text("Sound effects")');await p.waitForTimeout(400);
ok(/likely must-have sound.* with nothing near it: .*walked/.test(await p.locator('.plan-bar').innerText()),'with no sounds yet, it warns which likely must-have sounds are missing');
ok((await p.locator('.plan-bar .seg button.on').innerText()).startsWith('Low')&&/tier 1/.test(await p.locator('.plan-bar .seg').innerText()),'How many shows the tiers: Low · tier 1, Mid · + tier 2, High · + tier 3');
await p.click('button:has-text("Copy prompt S6")');const s6=await getClip();
ok(/TIERS: judge every scene/.test(s6)&&/THE NARRATION NAMES .*walked@/.test(s6)&&/"tier": 1 or 2 or 3/.test(s6),'S6 explains the tiers, lists what the narration names, and asks for a tier per sound');
const s5=await p.evaluate(()=>STORE.list().then(a=>SOUND.cuePrompt(a.filter(x=>x.name==='Tier')[0])));ok(/TIERS/.test(s5)&&/"tier": 1 or 2 or 3/.test(s5),'S5 too');
// tiered list: tier 1 close together is never thinned; tiers 2 and 3 switch on with Mid / High
const W=(await proj()).timing.words;const tw=i=>W[i][1];
const list=[{time:tw(10),label:'Footsteps',search:'footsteps',tier:1},{time:tw(10)+1.5,label:'Coat rustle',search:'rustle',tier:1},{time:tw(40),label:'Door',search:'door',tier:1},{time:tw(70),label:'Explosion',search:'explosion',tier:1},{time:tw(25),label:'Crowd behind',search:'crowd murmur',tier:2},{time:tw(55),label:'Distant dog',search:'dog',tier:3}].map(x=>Object.assign(x,{volume:.6,options:[{source:'Pixabay',title:x.label,url:'https://pixabay.com/sound-effects/'+x.search.replace(/ /g,'-')+'/',license:'Pixabay'}]}));
await clear();await p.click('button:has-text("Paste the list")');await p.fill('.modal textarea','```json\n'+JSON.stringify({sounds:list})+'\n```');await p.click('.modal .btn.primary');await p.waitForTimeout(800);
let A=await proj();const tiers=A.sound.cues.map(c=>c.tier).sort().join('');
ok(A.sound.cues.filter(c=>c.tier===1).length===4,'all 4 tier 1 sounds are kept, even 1.5 s apart (never thinned)');
ok(tiers==='111123','the tier 2 and tier 3 sounds are kept too, ready for Mid and High');
const act=lvl=>p.evaluate(lvl=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Tier')[0];P.sound.density=lvl;return P.sound.cues.filter(c=>SOUND.cueActive(P.sound,c)).length}),lvl);
ok(await act('few')===4&&await act('some')===5&&await act('many')===6,'in the mix: Low plays tier 1 (4), Mid adds tier 2 (5), High adds tier 3 (6)');
ok(!/walked/.test(await p.locator('.plan-bar').innerText())||!/nothing near it/.test(await p.locator('.plan-bar').innerText()),'once tier 1 sounds are there, the warning goes');
// levelling: a loud and a quiet file come out at about the same loudness
const loud=fs.readFileSync(SP+'/boots-crunching-on-snow.wav').toString('base64'),quiet=fs.readFileSync(SP+'/boots-quiet.wav').toString('base64');
const L=await p.evaluate(([l,q])=>{const toB=b64=>new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],{type:'audio/wav'});const P={id:'lv',timing:{map:[],duration:8},sound:{}};const S=SOUND.cfg(P);S.cues=[{id:'a',t:1,vol:.6,label:'boots',query:'boots',tier:1,pickKey:'a'},{id:'b',t:5,vol:.6,label:'boots',query:'boots',tier:1,pickKey:'b'}];
  const rms=(bf,x,y)=>{const d=bf.getChannelData(0),sr=bf.sampleRate;let s=0;for(let i=Math.round(x*sr);i<Math.round(y*sr);i++)s+=d[i]*d[i];return Math.sqrt(s/((y-x)*sr))};
  return SOUND.mix(P,8,{narr:null,music:null,sfx:{a:toB(l),b:toB(q)}}).then(on=>{S.sfxLevel=false;return SOUND.mix(P,8,{narr:null,music:null,sfx:{a:toB(l),b:toB(q)}}).then(off=>({on:rms(on,2,2.6)/rms(on,6,6.6),off:rms(off,2,2.6)/rms(off,6,6.6)}))})},[loud,quiet]);
ok(L.off>8&&L.on>.7&&L.on<1.4,'Even out effects: a loud and a very quiet file play at about the same loudness (ratio '+L.off.toFixed(1)+' -> '+L.on.toFixed(2)+')');
// design: tiers in N01, tier 1 groups first, tier 3 off at Mid
await p.click('.tabs button:has-text("Sound design")');await p.waitForTimeout(400);
await p.click('button:has-text("Copy plan prompt N01")');const n01=await getClip();ok(/TIERS \(very important\)/.test(n01)&&/THE NARRATION NAMES THESE THINGS/.test(n01)&&/"tier": 1/.test(n01),'N01 explains the tiers and lists what the narration names');
const ids=[['footsteps-gravel-man',1],['door-oak-palace',1],['crowd-murmur-hall',2],['dog-bark-distant',3]];
await p.click('.card button:has-text("Paste reply")');await p.fill('.modal textarea','```json\n'+JSON.stringify({reply:'SOUND PLAN',sounds:ids.map(([id,t],i)=>({time:5+i*20,label:id,design:id,tier:t,path:[[0,10,0]],space:'room',volume:.6})),new_designs:ids.map(([id])=>({id,object:id}))})+'\n```');await p.click('.modal .btn.primary');await p.waitForTimeout(1500);
const rows=await p.locator('.dz-group').allInnerTexts();
ok(rows.length>=1&&/tier 1/.test(rows[0])&&/footsteps-gravel-man/.test(rows[0])&&!rows.join(' ').includes('dog-bark-distant'),'D prompts: tier 1 sounds come first; tier 3 is not asked for while Mid is on');
ok(/tier 1: 2 on · tier 2: 1 on · tier 3: 1 off/.test(await p.locator('.plan-bar').innerText()),'the bar shows how many sounds each tier has, and which tiers are on');
await p.click('.plan-bar .seg button:has-text("High")');await p.waitForTimeout(500);ok((await p.locator('.dz-group').allInnerTexts()).join(' ').includes('dog-bark-distant'),'High switches tier 3 on: its sound is asked for too');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
