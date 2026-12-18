// Sound: the song repeats with soft overlapping joins (whole song or a chosen part), never a gap; prompt S6 finds real
// free sounds on many libraries; its list makes moments with links; downloaded files are placed by name, cut to the sound, credited.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:860},permissions:['clipboard-read','clipboard-write']});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));
const proj=()=>p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Snd')[0]));
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Snd');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.click('.seg button:has-text("Long video")');await p.waitForTimeout(200);
await p.fill('textarea',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('button:has-text("Listen and split into parts")');await p.waitForSelector('.tl',{timeout:120000});await p.waitForTimeout(500);
const pid=(await proj()).id;await p.goto('http://localhost:8125/#/'+pid+'/sound');await p.reload();await p.waitForTimeout(1500);
// ---- music
await p.setInputFiles('.card input[type=file][accept="audio/*"]',SP+'/song.wav');await p.waitForTimeout(1500);
ok(await p.locator('.seg button:has-text("Repeat the whole song")').count()===1&&await p.locator('.seg button:has-text("Repeat a part I choose")').count()===1,'the song card offers: repeat the whole song, or a part I choose');
const note=async()=>p.locator('.fieldgroup:has(.songwave)').innerText();
ok(/repeats \d+ times?, each join a 4\.0 s soft overlap/.test(await note()),'it says how often the song repeats, with soft overlaps ('+(await note()).match(/Song.*overlap[^.]*/)+')');
await p.click('.seg button:has-text("Repeat a part I choose")');await p.waitForTimeout(800);
let A=await proj();ok(A.sound.loopMode==='part'&&A.sound.loopA!=null&&A.sound.loopB-A.sound.loopA>=4,'a part is picked by itself ('+A.sound.loopA+' to '+A.sound.loopB+' s)');
ok(await p.locator('input[aria-label="Repeat from"]').count()===1&&await p.locator('input[aria-label="Repeat to"]').count()===1&&await p.locator('input[aria-label="Soft join length"]').count()===1,'sliders for repeat from, repeat to, and the soft join');
await p.click('button:has-text("Suggest a part")');await p.waitForTimeout(600);ok(/Suggested: repeat/.test(await toasts()),'Suggest a part picks a steady part');
await p.evaluate(()=>{const i=document.querySelector('input[aria-label="Soft join length"]');i.value='6';i.dispatchEvent(new Event('input'))});await p.waitForTimeout(900);A=await proj();ok(A.sound.xfade===6,'the soft join can be made longer (6 s)');
const seg=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Snd')[0];const d=P.timing.duration;const m=SOUND.musicSegments(P.sound,30,d);let gap=-1e9;for(let i=1;i<m.segs.length;i++){const pr=m.segs[i-1];gap=Math.max(gap,m.segs[i].at-(pr.at+pr.len))}const last=m.segs[m.segs.length-1];return {n:m.segs.length,gap,cover:last.at+last.len>=d,X:m.X,first:m.segs[0].off,A:m.A,B:m.B,rest:m.segs.slice(1).every(s=>s.off===m.A&&Math.abs(s.len-(m.B-m.A))<1e-6)}}));
ok(seg.gap<0&&seg.cover&&seg.rest,'the plan: every repeat overlaps the one before (no gap), all repeats are the chosen part, and it covers the whole video ('+seg.n+' pieces)');
const rms=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Snd')[0];return STORE.getBlob(P.id+':music').then(m=>{P.sound.duckDb=0;return SOUND.mix(P,P.timing.duration,{narr:null,music:m,sfx:{}})}).then(buf=>{const d=buf.getChannelData(0),sr=buf.sampleRate,w=Math.round(sr*.25),out=[];for(let i=Math.round(sr*3);i+w<d.length-sr*4;i+=w){let s=0;for(let j=i;j<i+w;j++)s+=d[j]*d[j];out.push(Math.sqrt(s/w))}out.sort((x,y)=>x-y);return {min:out[0],med:out[out.length>>1],len:buf.duration}})}));
ok(rms.min>rms.med*.35,'the rendered music never dips into silence at the joins (lowest '+rms.min.toFixed(3)+' vs usual '+rms.med.toFixed(3)+')');
const jp=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Snd')[0];return STORE.getBlob(P.id+':music').then(m=>SOUND.decode('t:m',m)).then(bf=>SOUND.joinPreview(bf,P.sound)).then(o=>o.duration)}));
ok(jp>15,'Hear the join renders the join with 6 s on each side ('+jp.toFixed(1)+' s)');
await clear();await p.screenshot({path:SP+'/music.png'});await p.click('button:has-text("Hear the join")');await p.waitForTimeout(800);ok(/Playing the join/.test(await toasts()),'Hear the join plays it');await p.click('button:has-text("Stop")');
// ---- real sounds
await p.click('.tabs button:has-text("Sound effects")');await p.waitForTimeout(400);
ok(/Real sounds from free libraries/i.test(await p.locator('.web-sfx').innerText()),'Sound effects has a Real sounds box');
await p.click('button:has-text("Copy prompt S6")');await p.waitForTimeout(1300);const pr=await p.evaluate(()=>navigator.clipboard.readText());
ok(/^PROMPT S6/.test(pr)&&/Pixabay/.test(pr)&&/Mixkit/.test(pr)&&/Freesound/.test(pr)&&/Sonniss/.test(pr)&&/YouTube Audio Library/.test(pr),'S6 searches many free libraries (Pixabay, Mixkit, Freesound, Sonniss, YouTube Audio Library…)');
ok(/NEVER use: anything "non-commercial"/.test(pr)&&/BBC/.test(pr),'S6 forbids non-commercial and BBC sounds');
ok(/VARIETY/.test(pr)&&/Do not fall back on generic boom, bang/.test(pr),'S6 asks for variety, not the same boom and bang');
ok(/words: /.test(pr)&&/"options"/.test(pr)&&/cut_start/.test(pr),'S6 has the word times and asks for options with links, licence, credit and the part to cut');
const reply='Here:\n```json\n'+JSON.stringify({sounds:[
 {time:3.1,label:'Boots on snow',search:'boots snow',volume:.5,options:[{source:'Pixabay',title:'Boots crunching on snow',url:'https://pixabay.com/sound-effects/boots-crunching-on-snow-1/',license:'Pixabay Content License',credit:'',length:3.5,cut_start:0,cut_end:0},{source:'X',title:'snow NC',url:'https://x.org/a',license:'CC BY-NC 4.0',credit:''}]},
 {time:12,label:'Heart monitor',search:'heart monitor beep',volume:.4,options:[{source:'Freesound',title:'Hospital heart monitor beep',url:'https://freesound.org/s/12345/',license:'CC BY 4.0',credit:'Heart monitor by Jane on Freesound.org (CC BY 4.0)',length:2}]},
 {time:24,label:'Wind',search:'cold wind',volume:.3,options:[{source:'BBC',title:'wind',url:'https://sound-effects.bbcrewind.co.uk/x',license:'RemArc'}]}]})+'\n```';
await p.click('.plan-bar .seg button:has-text("High")');await p.waitForTimeout(300);await clear();await p.click('button:has-text("Paste the list")');await p.fill('.modal textarea',reply);await p.click('.modal .btn.primary');await p.waitForTimeout(800);
A=await proj();const web=A.sound.cues.filter(c=>c.from==='web');
ok(web.length===3,'the list makes 3 moments');
ok(web[0].opts.length===1&&web[1].opts.length===1&&web[2].opts.length===0,'non-commercial and BBC options are thrown out');
ok(web.every(c=>!c.pickName),'no code-made boom is put on these moments by itself');
ok(/had no usable free sound/.test(await toasts()),'it says which moment had no usable free sound');
ok(await p.locator('.opt').count()===2&&await p.locator('.opt button:has-text("Open")').count()===2,'each row lists its sounds with an Open button');
ok(/2 of 2 still need their file|3 of 3 still need/.test(await p.locator('.web-sfx').innerText())||/still need their file/.test(await p.locator('.web-sfx').innerText()),'it counts the moments still needing a file');
// drop the downloaded files
await clear();await p.setInputFiles('input[aria-label="Drop the downloaded sound files"]',[SP+'/boots-crunching-on-snow.wav',SP+'/hospital-heart-monitor-beep.mp3',SP+'/notes.txt']);await p.waitForTimeout(2500);
A=await proj();const boots=A.sound.cues.find(c=>c.label==='Boots on snow'),heart=A.sound.cues.find(c=>c.label==='Heart monitor');
ok(boots.pickFrom==='file'&&/boots/.test(boots.pickName)&&heart.pickFrom==='file'&&/heart/.test(heart.pickName),'each file goes to the moment whose sound title matches its name');
ok(/Not matched.*notes\.txt/.test(await toasts()),'a file that matches nothing is named, not dropped silently');
ok(boots.cut&&boots.cut.a>.8&&boots.cut.a<1.1&&boots.cut.b<2.7,'the file is cut to the sound itself (silence before and after removed: '+boots.cut.a+' to '+boots.cut.b+' s)');
ok(heart.credit==='Heart monitor by Jane on Freesound.org (CC BY 4.0)'&&!boots.credit,'the credit comes with the sound that needs it, none for Pixabay');
ok(/1 credit needed/.test(await p.locator('.web-sfx').innerText()),'the box says a credit is needed, with Copy credits');
await clear();await p.screenshot({path:SP+'/sfx.png'});
// cut by hand
await p.locator('.pitem',{hasText:'Boots on snow'}).locator('button:has-text("Cut")').click();await p.waitForTimeout(800);
ok(await p.locator('.modal canvas.songwave').count()===1&&/Uses 0\.\d+ s to/.test(await p.locator('.modal').innerText())||/Uses 1\./.test(await p.locator('.modal').innerText()),'Cut shows the sound with the used part in gold');
await p.locator('input[aria-label="Soft end"]').fill('0.5');await p.click('.modal .btn.primary');await p.waitForTimeout(500);
A=await proj();ok(A.sound.cues.find(c=>c.label==='Boots on snow').cut.fo===.5,'the cut and soft end are saved');
// the mix plays only the cut part
const mixok=await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Snd')[0];P.sound.cues=P.sound.cues.filter(c=>c.label==='Boots on snow');P.sound.cues[0].t=1;return STORE.getBlob(P.id+':sfx:'+P.sound.cues[0].id).then(bl=>SOUND.mix(P,8,{narr:null,music:null,sfx:{[P.sound.cues[0].id]:bl}})).then(buf=>{const d=buf.getChannelData(0),sr=buf.sampleRate;const r=(x,y)=>{let s=0;for(let i=Math.round(x*sr);i<Math.round(y*sr);i++)s+=d[i]*d[i];return Math.sqrt(s/((y-x)*sr))};return {early:r(1.0,1.4),late:r(4,6)}})}));
ok(mixok.early>.01&&mixok.late<.001,'in the mix the sound starts right on its moment (no silent lead-in) and stops after the cut');
ok(JSON.stringify(await p.evaluate(()=>STORE.list().then(a=>SOUND.credits(a.filter(x=>x.name==='Snd')[0])))).includes('Jane'),'the credits list is ready for the YouTube description');
ok(await p.evaluate(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+2}),'page fits the window');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
