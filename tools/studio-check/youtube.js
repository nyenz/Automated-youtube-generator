// Send to YouTube (Watch & improve > Upload): set-up guide, client ID check, then (with Google's servers faked here)
// upload with progress, thumbnail, playlist found or made, privacy, a second upload asks first, failures are shown plainly.
const { chromium } = require('playwright'); const SP=process.argv[2]; const fs=require('fs');
const R=[]; const ok=(c,m)=>{R.push((c?'PASS ':'FAIL ')+m); if(!c) console.log('FAIL '+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:800}});await ctx.addInitScript(()=>{try{localStorage.setItem('studio.defaultFormat','single')}catch(e){}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));const toasts=()=>p.locator('.toast').allInnerTexts().then(a=>a.join('|'));
const proj=()=>p.evaluate(()=>STORE.list().then(a=>a.filter(x=>x.name==='Tube')[0]));
const calls=[],bodies=[];let failVideo=false,failCaps=true,procState='processed',playlists=[{id:'PL1',snippet:{title:'Medical Miracles'}}];
await p.route('https://www.googleapis.com/**',async r=>{const u=r.request().url(),m=r.request().method();calls.push(m+' '+u.replace('https://www.googleapis.com',''));
  const H={'access-control-allow-origin':'*','access-control-expose-headers':'Location','content-type':'application/json'};
  if(m==='OPTIONS')return r.fulfill({status:204,headers:Object.assign(H,{'access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PUT,DELETE'})});
  if(u.includes('/upload/youtube/v3/videos?uploadType=resumable')){calls.push('META '+r.request().postData());if(failVideo)return r.fulfill({status:403,headers:H,body:JSON.stringify({error:{message:'quota',errors:[{reason:'quotaExceeded'}]}})});return r.fulfill({status:200,headers:Object.assign({},H,{location:'https://www.googleapis.com/upload/session/abc'}),body:''})}
  if(u.includes('/upload/session/abc'))return r.fulfill({status:200,headers:H,body:JSON.stringify({id:'VID123'})});
  if(u.includes('/thumbnails/set'))return r.fulfill({status:200,headers:H,body:'{}'});
  if(u.includes('/playlists?part=snippet&mine'))return r.fulfill({status:200,headers:H,body:JSON.stringify({items:playlists})});
  if(u.includes('/playlists?part=snippet,status')&&m==='PUT')return r.fulfill({status:200,headers:H,body:'{}'});
  if(u.includes('/playlists?part=snippet,status')){playlists.push({id:'PL2',snippet:{title:'New Series'}});return r.fulfill({status:200,headers:H,body:JSON.stringify({id:'PL2',snippet:{title:'New Series'}})})}
  if(u.includes('/playlistItems')&&m==='GET')return r.fulfill({status:200,headers:H,body:JSON.stringify({items:[{snippet:{title:'Old one',resourceId:{videoId:'OLD1'}}}]})});
  if(u.includes('/playlistItems'))return r.fulfill({status:200,headers:H,body:JSON.stringify({id:'it'})});
  if(u.includes('/upload/youtube/v3/captions')){bodies.push('CAP '+r.request().postData());if(failCaps){failCaps=false;return r.fulfill({status:403,headers:H,body:JSON.stringify({error:{message:'The caller does not have permission',errors:[{reason:'forbidden'}]}})})}return r.fulfill({status:200,headers:H,body:JSON.stringify({id:'cap1'})})}
  if(u.includes('/commentThreads')){bodies.push('COM '+r.request().postData());return r.fulfill({status:200,headers:H,body:JSON.stringify({id:'c1'})})}
  if(u.includes('/videos?part=status,processingDetails'))return r.fulfill({status:200,headers:H,body:JSON.stringify({items:[{status:{uploadStatus:procState,privacyStatus:'unlisted',rejectionReason:procState==='rejected'?'duplicate':undefined},processingDetails:{processingStatus:'succeeded'},snippet:{title:'x',thumbnails:{maxres:{url:'u'}}}}]})});
  if(u.includes('/videos?part=snippet&id=')&&m==='GET')return r.fulfill({status:200,headers:H,body:JSON.stringify({items:[{snippet:{title:'T',description:'Desc\n\nSound effects:\nx',tags:['a'],categoryId:'27'}}]})});
  if(u.includes('/videos?part=snippet')&&m==='PUT'){bodies.push('DESC '+r.request().postData());return r.fulfill({status:200,headers:H,body:'{}'})}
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
await p.click('.ws-card button:has-text("Paste package")');await p.fill('.modal textarea','```json\n'+JSON.stringify({titles:[{title:'He Was Dead for 66 Minutes Under the Ice',angle:'story'}],best:1,description:'A boy fell through the ice.\nDoctors refused to give up.\n#medicine #survival',hashtags:['#medicine','#survival'],tags:['cold water drowning','hypothermia','miracle'],playlist:'Medical Miracles',pinned_comment:'Would you have kept going?',playlist_description:'True stories where medicine did the impossible.',category:'Education'})+'\n```');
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
ok(calls.some(c=>c.startsWith('POST')&&c.includes('/playlistItems'))&&!calls.some(c=>c.startsWith('POST')&&c.includes('playlists?part=snippet,status')),'an existing playlist with that name is reused (not made twice)');
ok(calls.some(c=>c.startsWith('PUT')&&c.includes('playlists?part=snippet,status')),'an existing playlist with no description gets the package\'s playlist description');
const cap=(bodies.find(x=>x.startsWith('CAP '))||'');ok(/multipart|"videoId":"VID123"/.test(cap)&&/00:00:0\d,\d{3} --> /.test(cap),'captions are sent as an SRT made from the word timings');
const com=(bodies.find(x=>x.startsWith('COM '))||'');ok(/"videoId":"VID123"/.test(com)&&/textOriginal/.test(com),'the first comment is posted');
const desc=(bodies.find(x=>x.startsWith('DESC '))||'');ok(/Previous video: Old one https:\/\/youtu\.be\/OLD1/.test(desc)&&/playlist\?list=PL1/.test(desc)&&(desc.indexOf('Sound effects')<0||desc.indexOf('Previous video')<desc.indexOf('Sound effects')),'Watch next links (previous video and the series) are added to the description, before the credits');
ok(/Uploaded to world niches as unlisted/.test(await toasts()),'a toast says it was uploaded');const rep=await p.locator('.yt-report').innerText().catch(()=>'');
ok(/Captions added/.test(rep)&&/does not allow captions yet/.test(rep)&&/1 step failed/.test(rep)&&/Retry failed/.test(rep),'a failed step (captions) is shown in red with Retry failed, nothing hidden');
ok(/Ready on YouTube/.test(rep)&&/Thumbnail set/.test(rep)&&/In the playlist/.test(rep)&&/First comment posted/.test(rep)&&/Pin it/.test(rep),'the checklist shows every step, and that YouTube finished processing');
await clear();await p.click('.yt-report button:has-text("Retry failed")');await p.waitForTimeout(1500);
const rep2=await p.locator('.yt-report').innerText();ok(/all done/.test(rep2)&&bodies.filter(x=>x.startsWith('CAP ')).length===2&&calls.filter(c=>c.includes('/upload/session/abc')).length===1,'Retry sends only the failed step again (no second upload), then all done');
let A=await proj();ok(A.youtube&&A.youtube.id==='VID123'&&A.youtube.playlist==='Medical Miracles'&&A.youtube.playlistId==='PL1','done: the video id and playlist are saved');
ok(/Uploaded .* as unlisted/.test(await card())&&/Open the video/.test(await card())&&/Open the playlist/.test(await card()),'the card says it was uploaded, with buttons to open the video and the playlist');
// scheduled: a typed time is checked; quick buttons fill it; the upload goes private with publishAt
await p.click('.yt-card .seg button:has-text("Scheduled")');await p.waitForTimeout(200);
await p.fill('input[aria-label="Publish time"]','2020-01-01 10:00');await p.waitForTimeout(100);ok(/at least 15 minutes from now/.test(await card()),'a time in the past is refused with a plain message');
await p.fill('input[aria-label="Publish time"]','tomorrow');await p.waitForTimeout(100);ok(/YYYY-MM-DD HH:MM/.test(await card()),'a time that cannot be read says how to type it');
await p.click('.yt-card button:has-text("Tomorrow 6 pm")');await p.waitForTimeout(200);ok(/Goes public/.test(await card()),'Tomorrow 6 pm fills the time and says when it goes public');
calls.length=0;await clear();await p.click('.yt-card button:has-text("Upload again")');await p.click('.modal .btn.primary');await p.waitForTimeout(2500);
const meta2=JSON.parse((calls.find(c=>c.startsWith('META '))||'META {}').slice(5));
ok(meta2.status&&meta2.status.privacyStatus==='private'&&/T15:00:00|T\d\d:00:00/.test(meta2.status.publishAt||''),'scheduled: sent as private with the publish time');
ok(/scheduled for/.test(await card()),'the card says it is scheduled');
await p.click('.yt-card .seg button:has-text("Unlisted")');await p.waitForTimeout(200);
await p.fill('input[aria-label="Playlist"]','New Series');await p.waitForTimeout(500);
await clear();await p.click('.yt-card button:has-text("Upload again")');await p.waitForTimeout(300);ok(/second copy/.test(await p.locator('.modal').innerText()),'uploading again asks first (it would make a second copy)');
await p.click('.modal .btn.primary');await p.waitForTimeout(2500);ok(calls.some(c=>c.startsWith('POST')&&c.includes('playlists?part=snippet,status')),'a new playlist name makes the playlist');
failVideo=true;await clear();await p.click('.yt-card button:has-text("Upload again")');await p.click('.modal .btn.primary');await p.waitForTimeout(1500);
ok(/Upload failed: Today.s YouTube upload limit/.test(await toasts())&&/Nothing was published/.test(await toasts()),'a failure is shown in plain words (quota used up), nothing hidden');
ok(!errs.length,'no page errors '+errs.join(' | '));
console.log(R.join('\n'));await b.close()})();
