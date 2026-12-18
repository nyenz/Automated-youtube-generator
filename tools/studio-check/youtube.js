// Send to YouTube (Watch & improve > Upload): set-up guide, client ID check, then (with Google's servers faked here)
// upload with progress, thumbnail, playlist found or made, privacy, a second upload asks first, failures are shown plainly.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:800}});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));
const proj=()=>p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Tube')[0]));
const calls=[];let failVideo=false,playlists=[{id:'PL1',snippet:{title:'Medical Miracles'}}];
await p.route('https://www.googleapis.com/**',async r=>{const u=r.request().url(),m=r.request().method();calls.push(m+' '+u.replace('https://www.googleapis.com',''));
  const H={'access-control-allow-origin':'*','access-control-expose-headers':'Location','content-type':'application/json'};
  if(m==='OPTIONS')return r.fulfill({status:204,headers:Object.assign(H,{'access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PUT'})});
  if(u.includes('/upload/youtube/v3/videos?uploadType=resumable')){calls.push('META '+r.request().postData());if(failVideo)return r.fulfill({status:403,headers:H,body:JSON.stringify({error:{message:'quota',errors:[{reason:'quotaExceeded'}]}})});return r.fulfill({status:200,headers:Object.assign({},H,{location:'https://www.googleapis.com/upload/session/abc'}),body:''})}
  if(u.includes('/upload/session/abc'))return r.fulfill({status:200,headers:H,body:JSON.stringify({id:'VID123'})});
  if(u.includes('/thumbnails/set'))return r.fulfill({status:200,headers:H,body:'{}'});
  if(u.includes('/playlists?part=snippet&mine'))return r.fulfill({status:200,headers:H,body:JSON.stringify({items:playlists})});
  if(u.includes('/playlists?part=snippet,status')){playlists.push({id:'PL2',snippet:{title:'New Series'}});return r.fulfill({status:200,headers:H,body:JSON.stringify({id:'PL2',snippet:{title:'New Series'}})})}
  if(u.includes('/playlistItems'))return r.fulfill({status:200,headers:H,body:JSON.stringify({id:'it'})});
  return r.fulfill({status:404,headers:H,body:'{}'})});
await p.goto('http://localhost:8125/');await p.waitForTimeout(700);await p.click('.newcard');await p.fill('.modal input','Tube');await p.press('.modal input','Enter');await p.waitForTimeout(700);await p.click('text=Use Gilded');await p.waitForTimeout(600);await p.click('.tabs button:has-text("Voice & audio")');await p.waitForTimeout(300);
await p.fill('textarea',fs.readFileSync(SP+'/script-long.txt','utf8'));await p.setInputFiles('.drop input[type=file]',SP+'/long.wav');await p.waitForTimeout(1200);await p.click('button:has-text("Listen and split into parts")');await p.waitForSelector('.tl',{timeout:120000});await p.waitForTimeout(500);
// a thumbnail picture and an upload package
await p.evaluate(()=>STORE.list().then(a=>{const P=a.filter(x=>x.name==='Tube')[0];const c=document.createElement('canvas');c.width=320;c.height=180;c.getContext('2d').fillRect(0,0,320,180);return new Promise(r=>c.toBlob(r)).then(bl=>STORE.putBlob(P.id+':thumb:1',bl)).then(()=>{P.thumbs={concepts:[{n:1,name:'Ice',has:true}]};return STORE.put(P)})}));
const pid=(await proj()).id;await p.goto('http://localhost:8125/#/'+pid+'/export');await p.reload();await p.waitForTimeout(2500);await p.screenshot({path:SP+'/yt0.png'});
await p.click('.side .stage:has-text("Thumbnails")');await p.waitForTimeout(500);
ok(await p.locator('.yt-card').count()===1,'Upload has a Send to YouTube card');
await p.click('.yt-card button:has-text("How to set it up")');await p.waitForTimeout(300);
ok(await p.locator('.yt-step').count()===8&&/nyenz\.github\.io/.test(await p.locator('.modal').innerText()),'the set-up guide has 8 steps, with the exact address to type');
await p.click('.modal .x');
await p.fill('input[aria-label="YouTube client ID"]','my password 123');await clear();await p.click('.yt-card button:has-text("Connect")');await p.waitForTimeout(300);
ok(/not a client ID/.test(await toasts())&&!(await p.evaluate(()=>localStorage.getItem('studio.ytClient'))),'a wrong client ID is refused and not kept');
await p.evaluate(()=>YOUTUBE._fake('tok',{id:'UC1',title:'world niches'}));
await p.click('.side .stage:has-text("Sound")');await p.waitForTimeout(300);await p.click('.side .stage:has-text("Thumbnails")');await p.waitForTimeout(300);
ok(/world niches/.test(await p.locator('.yt-card').innerText())&&/upload package above/.test(await p.locator('.yt-card').innerText()),'connected: the channel name shows, and it asks for the upload package first');
await p.click('.ws-card button:has-text("Paste package")');await p.fill('.modal textarea','```json\n'+JSON.stringify({titles:[{title:'He Was Dead for 66 Minutes Under the Ice',angle:'story'}],best:1,description:'A boy fell through the ice.\nDoctors refused to give up.\n#medicine #survival',hashtags:['#medicine','#survival'],tags:['cold water drowning','hypothermia','miracle'],playlist:'Medical Miracles',pinned_comment:'Would you have kept going?',category:'Education'})+'\n```');
await p.click('.modal .btn.primary');await p.waitForTimeout(600);if(await p.locator('.veil').count())await p.click('.modal .x');await p.waitForTimeout(300);
const card=()=>p.locator('.yt-card').innerText();
ok(/He Was Dead for 66 Minutes/.test(await card())&&(await p.locator('input[aria-label="Playlist"]').inputValue())==='Medical Miracles','the card shows the title and the playlist from the package');
ok(/No video yet/.test(await card()),'it says when there is no video file yet');
ok(await p.locator('.yt-thumb').count()===1&&await p.locator('.yt-thumb.on').count()===1,'the thumbnail picture is picked');
ok(await p.locator('.yt-card .seg button.on').innerText()==='Private','Private is the safe default');
await clear();await p.click('.yt-card button:has-text("Upload to world niches")');await p.waitForTimeout(300);ok(/no video file/.test(await toasts())&&!calls.length,'without a video it says so and sends nothing');
await p.setInputFiles('input[aria-label="Pick the video file"]',{name:'tube.mp4',mimeType:'video/mp4',buffer:fs.readFileSync(SP+'/tiny.mp4')});await p.waitForTimeout(200);
ok(/tube\.mp4/.test(await card()),'a picked MP4 file is shown');await p.locator('.yt-card').screenshot({path:SP+'/yt1.png'});
await p.click('.yt-card .seg button:has-text("Unlisted")');await p.waitForTimeout(200);
await clear();await p.click('.yt-card button:has-text("Upload to world niches")');await p.waitForTimeout(2500);
const meta=JSON.parse((calls.find(c=>c.startsWith('META '))||'META {}').slice(5));
ok(meta.snippet&&meta.snippet.title==='He Was Dead for 66 Minutes Under the Ice'&&meta.snippet.tags.length===3&&meta.status.privacyStatus==='unlisted'&&meta.status.selfDeclaredMadeForKids===false&&meta.snippet.categoryId==='27','the upload sends the title, tags, privacy (unlisted), made-for-kids No and the category');
ok(calls.some(c=>c.includes('/thumbnails/set?videoId=VID123')),'the thumbnail is set on the new video');
ok(calls.some(c=>c.startsWith('POST')&&c.includes('/playlistItems'))&&!calls.some(c=>c.includes('playlists?part=snippet,status')),'an existing playlist with that name is reused (not made twice)');
let A=await proj();ok(A.youtube&&A.youtube.id==='VID123'&&A.youtube.playlist==='Medical Miracles'&&/Uploaded/.test(await toasts()),'done: the video id and playlist are saved, and a toast says so');
ok(/Uploaded .* as unlisted/.test(await card())&&/Open in YouTube Studio/.test(await card()),'the card says it was uploaded, with a way to open it in Studio');
await p.fill('input[aria-label="Playlist"]','New Series');await p.waitForTimeout(500);
await clear();await p.click('.yt-card button:has-text("Upload again")');await p.waitForTimeout(300);ok(/second copy/.test(await p.locator('.modal').innerText()),'uploading again asks first (it would make a second copy)');
await p.click('.modal .btn.primary');await p.waitForTimeout(2500);ok(calls.some(c=>c.includes('playlists?part=snippet,status')),'a new playlist name makes the playlist');
failVideo=true;await clear();await p.click('.yt-card button:has-text("Upload again")');await p.click('.modal .btn.primary');await p.waitForTimeout(1500);
ok(/Upload failed: Today.s YouTube upload limit/.test(await toasts())&&/Nothing was published/.test(await toasts()),'a failure is shown in plain words (quota used up), nothing hidden');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
