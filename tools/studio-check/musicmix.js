// Background music: the drop under speech is smooth (no jumps), stays down in short pauses and comes back slowly in long ones;
// Even out the song (leveler) brings loud and quiet parts closer and catches peaks; Clean; Set as my defaults / Use my defaults.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:900}});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));
const proj=n=>p.evaluate(n=>STORE.list().then(a=>a.filter(x=>x.name===n)[0]),n);
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Mus');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.click('.seg button:has-text("Long video")');await p.waitForTimeout(200);
await p.fill('textarea',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('button:has-text("Listen and split into parts")');await p.waitForSelector('.tl',{timeout:120000});await p.waitForTimeout(500);
const pid=(await proj('Mus')).id;
// the curve, on made-up speech: talk 0-5, pause 0.8 s, talk 5.8-10, pause 4 s, talk 14-20
const c=await p.evaluate(()=>{const P={id:'x',timing:{map:[[0,5],[5.8,10],[14,20]],duration:30},sound:{}};const S=SOUND.cfg(P);S.duckDb=-12;S.fadeIn=0;S.fadeOut=.01;S.musicVol=.5;const r=SOUND.duckCurve(P,30,.02);const a=Array.from(r.curve);const at=t=>a[Math.round(t/.02)];let mx=0;for(let i=3;i<a.length-3;i++){const x=Math.abs(20*Math.log10((a[i]+1e-6)/(a[i-1]+1e-6)));mx=Math.max(mx,x)}return {mx,inTalk:at(3),shortPause:at(5.4),longPauseEnd:at(13.5),afterAll:at(27),hold:S.hold,release:S.release}});
ok(c.mx<2.5,'the music level moves smoothly: never more than '+c.mx.toFixed(2)+' dB in 20 ms (no spikes)');
ok(Math.abs(c.shortPause-c.inTalk)<.01,'in a short pause (0.8 s) the music stays down (hold '+c.hold+' s)');
ok(c.longPauseEnd>c.inTalk*2.5,'in a long pause (4 s) the music comes back up, slowly');
ok(c.afterAll>.45,'after the talking it is back to its normal level');
ok(c.release>=1.5&&c.hold===1.5,'new videos start with a slow come-back (1.5 s) and hold (1.5 s)');
// leveler on a song with a quiet half and a loud half
const lv=await p.evaluate(()=>fetch('/'+'tmp-song2').catch(()=>null).then(()=>0));
const song2=fs.readFileSync(SP+'/song2.wav').toString('base64');
const L=await p.evaluate(b64=>{const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const blob=new Blob([bin],{type:'audio/wav'});return SOUND.decode('t:s2',blob).then(buf=>{const rms=(bf,a,z)=>{const d=bf.getChannelData(0),sr=bf.sampleRate;let s=0;for(let i=Math.round(a*sr);i<Math.round(z*sr);i++)s+=d[i]*d[i];return Math.sqrt(s/((z-a)*sr))};const pk=bf=>{let m=0;const d=bf.getChannelData(0);for(let i=0;i<d.length;i++)m=Math.max(m,Math.abs(d[i]));return m};
  const raw=rms(buf,2,8)/rms(buf,12,18);return SOUND.prepMusic('t:s2',buf,{level:1,clean:true}).then(o=>{const ev=rms(o,2,8)/rms(o,12,18);return SOUND.prepMusic('t:s2',buf,{level:0,clean:false}).then(z=>({raw,ev,peak:pk(o),off:z===buf}))})})},song2);
ok(L.ev>L.raw*2.5,'Even out the song: the quiet half comes much closer to the loud half (ratio '+L.raw.toFixed(2)+' -> '+L.ev.toFixed(2)+')');
ok(L.peak<=.9,'peaks are caught (highest '+L.peak.toFixed(2)+')');
ok(L.off,'with Even out off and Clean off the song is left as it is');
// UI
await p.goto('http://localhost:8125/#/'+pid+'/sound');await p.reload();await p.waitForTimeout(1500);
await p.click('.toolbar .tabs button:has-text("Music")');await p.waitForTimeout(400);await p.setInputFiles('.card input[type=file][accept="audio/*"]',SP+'/song.wav');await p.waitForTimeout(1500);
const card=await p.locator('.card').first().innerText();
ok(/Stay down in pauses/.test(card)&&/Even out the song/.test(card)&&/Cut rumble and hiss/.test(card),'the card has Stay down in pauses, Even out the song, and Clean');
ok(/Set as my defaults/.test(card)&&/Use my defaults/.test(card),'and Set as my defaults / Use my defaults');
// change levels, save as defaults, new video gets them
await p.evaluate(()=>{const i=[...document.querySelectorAll('.card input[type=range]')];const dd=i.find(x=>x.max==='0'&&x.min==='-30');dd.value='-18';dd.dispatchEvent(new Event('input'))});await p.waitForTimeout(600);
await clear();await p.click('button:has-text("Set as my defaults")');await p.waitForTimeout(400);ok(/Saved as your defaults/.test(await toasts()),'Set as my defaults says so');
const ud=await p.evaluate(()=>JSON.parse(localStorage.getItem('studio.soundDefaults')));ok(ud&&ud.duckDb===-18&&ud.level!=null&&ud.hold!=null,'your defaults are kept (drop -18 dB, even out, hold…)');
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Mus2');await p.press('.modal input','Enter');await p.waitForTimeout(800);
const nd=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Mus2')[0];return SOUND.cfg(P).duckDb}));ok(nd===-18,'a new video starts with your defaults');
// the mix: music under speech is lower than in the song alone, and no sample above 1
const mx=await p.evaluate(id=>STORE.list().then(a=>{const P=a.find(x=>x.id===id);return STORE.getBlob(P.id+':music').then(m=>SOUND.mix(P,P.timing.duration,{narr:null,music:m,sfx:{}})).then(buf=>{let pk=0;const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)pk=Math.max(pk,Math.abs(d[i]));return pk})}),pid);
ok(mx<=1,'the mix never clips ('+mx.toFixed(2)+')');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
