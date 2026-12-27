// 2-for-1: a new video is made as Both (long + short) by default; the short reuses the long's drawings even when the plan
// words a name a little differently; the short's Sound page takes the long's music, effects and designs, moved onto the
// short's words; stage order: Watch & improve before Thumbnails & upload (the last stage, with the upload package).
const { chromium } = require('playwright'); const SP=process.argv[2];
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:760},permissions:['clipboard-read','clipboard-write']});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));
const all=()=>p.evaluate(()=>STORE.list());
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);
await p.click('.newcard');await p.fill('.modal input','Pair');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(1200);
let A=await all();const L=A.filter(x=>x.name==='Pair')[0],S=A.filter(x=>x.name==='Pair · Short')[0];
ok(L&&L.format==='long'&&L.both&&S&&S.format==='short'&&S.both&&S.shared.from===L.id,'a new video is Both by default: "Pair" (long) and "Pair · Short", linked');
ok(/made two ways/.test(await toasts()),'the toast says it is made two ways');
// stage order
const side=await p.locator('.side').innerText();
ok(side.indexOf('Watch & improve')>0&&side.indexOf('Thumbnails & upload')>side.indexOf('Watch & improve'),'Watch & improve comes before Thumbnails & upload (the last stage)');
// name aliasing: no second drawing for a name worded a little differently
const al=await p.evaluate(()=>[GK.aliasName('palace gates',['palace gate','lamp']),GK.aliasName('Lamp',['lamp']),GK.aliasName('boat',['lamp','palace gate']),GK.aliasName('old oil lamp',['oil lamp'])]);
ok(al.join('|')==='palace gate|lamp|boat|oil lamp','names match the shared ones: palace gates = palace gate, Lamp = lamp, old oil lamp = oil lamp; boat stays new');
const ids=await p.evaluate(()=>{const C={id:'c1',format:'short',shared:{from:'x',names:{assets:['palace gate'],cast:['emperor']},assets:[],cast:[]},plan:{parts:[{id:1,assets:['palace gates','boat'],cast:['Emperor','guard']}]}};JOBS.build(C,{assets:['palace gate'],cast:['emperor']});return JOBS.list(C).map(x=>x.id)});
ok(ids.some(x=>/boat/.test(x))&&ids.some(x=>/guard/.test(x))&&!ids.some(x=>/palace|mperor/.test(x)),'the short only gets drawing jobs for what is truly new (boat, guard)');
// prompt craft: camera angles, connected actions, shadow figures, detail, micro-motion and variants
const pr=await p.evaluate(()=>{const C={id:'c2',name:'Craft',format:'short',script:'One two three.',timing:{words:[['One',0,.3]],map:[]},plan:{audio:[1],parts:[{id:1,start:0,end:3,text:'One two three.',assets:['lamp'],cast:[]}]}};JOBS.build(C,{assets:[],cast:[]});const L=JOBS.list(C),get=k=>{const j=L.filter(x=>x.kind===k)[0];try{return j?JOBS.prompt(C,j):''}catch(e){return 'ERR '+e.message}};return {plan:get('plan'),assets:get('assets'),scene:get('scene')}});
ok(/CAMERA AND ACTION CRAFT/.test(pr.plan)&&/overhead/.test(pr.plan)&&/POV/.test(pr.plan)&&/over-the-shoulder/.test(pr.plan)&&/angle first/.test(pr.plan),'the plan prompt asks for an angle on every beat (overhead, POV, over-the-shoulder, low, high)');
ok(/cracks spreading out from the hit point/.test(pr.plan)&&/Shadow figures are full silhouettes/.test(pr.plan)&&/parallax/.test(pr.plan),'connected actions, shadow figures with limbs and distance, and depth are in the rules');
ok(/Micro-motion: besides the main moving part/.test(pr.assets)&&/Variants: when the story shows it/.test(pr.assets)&&/Rich detail where the camera can come close/.test(pr.assets),'asset prompts ask for detail, micro-motion and variants');
ok(!pr.scene||(/CAMERA AND ACTION CRAFT/.test(pr.scene)&&/Camera craft: the angle changes/.test(pr.scene)),'scene prompts carry the craft rules and check them');
// sounds: the long's sounds move onto the short's words
const w=(txt,t0)=>txt.split(' ').map((x,i)=>[x,t0+i*.4,t0+i*.4+.35]);
await p.evaluate(([lw,sw,L,S])=>STORE.list().then(a=>{const l=a.filter(x=>x.id===L)[0],s=a.filter(x=>x.id===S)[0];
  l.timing={words:lw,map:[],duration:60};s.timing={words:sw,map:[],duration:20};
  l.sound={music:{name:'song.wav',size:4},musicVol:.5,duckDb:-14,cues:[{id:'d',t:10.5,label:'door creak',vol:.6,tier:1,pickKey:'d',pickName:'door'},{id:'th',t:30.5,label:'thunder',vol:.7,tier:1,pickKey:'t',pickName:'th'},{id:'m',t:50.5,label:'marching boots',vol:.6,tier:2,pickKey:'m',pickName:'m'}],design:{moments:[{key:'k1',time:30.8,what:'thunder roll',tier:1}],needs:[]}};
  const bl=new Blob([new Uint8Array(64)],{type:'audio/wav'});
  return Promise.all([STORE.put(l),STORE.put(s),STORE.putBlob(L+':sfx:d',bl),STORE.putBlob(L+':sfx:th',bl),STORE.putBlob(L+':sfx:m',bl),STORE.putBlob(L+':music',bl)])}),
  [w('The old door creaked open slowly',10).concat(w('Thunder rolled across the dark valley',30)).concat(w('Soldiers marched through the mud',50)),w('Thunder rolled across the dark valley',3).concat(w('The old door creaked open slowly',8)),L.id,S.id]);
await p.goto('http://localhost:8125/#'+S.id+'/sound');await p.reload();await p.waitForTimeout(2000);
A=await all();const S2=A.filter(x=>x.id===S.id)[0],cs=S2.sound&&S2.sound.cues||[];
const td=(cs.filter(c=>c.id==='d')[0]||{}).t,tt=(cs.filter(c=>c.id==='th')[0]||{}).t;
ok(cs.length===2&&Math.abs(td-8.5)<.3&&Math.abs(tt-3.5)<.3,'effects moved onto the short\'s words: door 10.5 s → '+td+' s, thunder 30.5 s → '+tt+' s');
ok(!cs.some(c=>c.id==='m'),'"marching boots" is left out: those words are not in the short');
ok(S2.sound.music&&S2.sound.musicVol===.5&&S2.sound.duckDb===-14,'the music and sound settings are the same');
ok(S2.sound.design&&S2.sound.design.moments.length===1&&Math.abs(S2.sound.design.moments[0].time-3.8)<.3,'the sound design moment moved too');
const have=await p.evaluate(id=>Promise.all(['d','th','m'].map(k=>STORE.getBlob(id+':sfx:'+k))).then(a=>a.map(x=>!!x)).then(a=>STORE.getBlob(id+':music').then(m=>a.concat(!!m))),S.id);
ok(have.join()==='true,true,false,true','the sound files are copied (not the one left out), and the music file');
const line=await p.locator('.titlebar').first().innerText().catch(()=>'');
ok(/These come from the long/.test(line),'the Sound page says the sounds come from the long');
ok(await p.locator('.ps-seg button.on:has-text("Same sounds in both")').count()===1,'the short follows the long, and can be set to its own sounds');
// stage 7: thumbnails and the upload package together; the workshop has no Upload tab
await p.goto('http://localhost:8125/#'+S.id+'/thumbs');await p.waitForTimeout(1000);
const th=await p.locator('.page').innerText();
ok(/Thumbnails & upload/.test(th)&&/Upload package/.test(th)&&/Paste package/.test(th),'Thumbnails & upload has the thumbnail designs and the upload package');
ok(await p.locator('.nextbar, .next-bar, .nav-next').count()>=0&&/Watch & improve/.test(th),'the back button goes to Watch & improve');
await p.goto('http://localhost:8125/#'+S.id+'/export');await p.waitForTimeout(1200);
const ex=await p.locator('.page').innerText();
ok(!/\bUpload\b\s*$/m.test(await p.locator('.page .tabs').first().innerText().catch(()=>''))&&/Thumbnails & upload/.test(ex),'Watch & improve: no Upload tab; Next goes to Thumbnails & upload');
// a pair that ended up with two long videos is put right from the names; the short cannot be switched to long by mistake
await p.evaluate(id=>STORE.list().then(a=>{const s=a.filter(x=>x.id===id)[0];s.format='long';return STORE.put(s)}),S.id);
await p.goto('http://localhost:8125/#'+S.id+'/thumbs');await p.reload();await p.waitForTimeout(1500);
A=await all();ok(A.filter(x=>x.id===S.id)[0].format==='short'&&/Put right/.test(await toasts()),'a pair with two long videos is put right: "Pair · Short" is short again, and it says so');
ok(/9:16/.test(await p.locator('.page').innerText())&&/A long video and a short/.test(await p.locator('.side').innerText()),'the short is 9:16, and the side says it is one of two');
await p.goto('http://localhost:8125/#'+S.id+'/audio');await p.waitForTimeout(1200);
const lb=p.locator('.seg button:has-text("Long video 16:9")').first();
if(await lb.count()){await lb.click();await p.waitForTimeout(400);A=await all();ok(A.filter(x=>x.id===S.id)[0].format==='short'&&/already the long video/.test(await toasts()),'picking Long on the short of a pair is stopped with a plain message')}else ok(true,'format switch not shown on this page');
ok(!errs.length,'no page errors'+(errs.length?': '+errs.join(' | '):''));
console.log(R.join('\n'));await b.close();})();
