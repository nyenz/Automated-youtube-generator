// node acttest.js outdir [names,..] : every action, seen from 3 sides, plus measurements on every picture
const { chromium } = require('playwright'), fs=require('fs'), {execFileSync}=require('child_process');
process.on('unhandledRejection',e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
const P={m:{as:'Young man'},w:{as:'Young woman'},o:{as:'Old man'},h:{as:'Heavy man'}};
const S={
 point:{len:5,who:'m',cast:[{who:'m',at:[-0.5,0],face:'camera',do:[{at:0.6,act:'point',on:[3,1.4,-0.5]}]}]},
 pointback:{len:5,who:'w',cast:[{who:'w',at:[0,0],face:'camera',do:[{at:0.6,act:'point',on:[-1,1.0,-3]}]}]},
 pickup:{len:5.5,who:'m',things:[{prop:'bottle',at:[0.6,0.1]}],cast:[{who:'m',at:[0,0],face:'right',do:[{at:0.6,act:'pickup',on:'bottle'}]}]},
 pickupcrate:{len:6,who:'w',things:[{prop:'crate',at:[0.6,0]}],cast:[{who:'w',at:[0,0],face:'right',do:[{at:0.5,act:'pickup',on:'crate'}]}]},
 suitcase:{len:12,who:'m',things:[{prop:'suitcase',at:[-1.2,0.3]}],cast:[{who:'m',at:[-2,0],face:'right',do:[{at:0.4,act:'carry',on:'suitcase',to:[1.5,0.3]}]}]},
 carry:{len:12,who:'h',things:[{prop:'crate',at:[-1.2,0.3]},{prop:'table',at:[1.8,0]}],cast:[{who:'h',at:[-2,0.3],face:'right',do:[{at:0.4,act:'carry',on:'crate',put:'table'}]}]},
 give:{len:6,who:'m',cast:[{who:'m',at:[-0.8,0],face:'right',do:[{at:0.6,act:'give',with:'letter',to:'w'}]},{who:'w',at:[0.6,0],face:'left'}]},
 givecrate:{len:6,who:'m',cast:[{who:'m',at:[-0.9,0],face:'right',holds:'crate',do:[{at:0.6,act:'give',to:'w'}]},{who:'w',at:[0.6,0],face:'left'}]},
 dig:{len:9,who:'o',cast:[{who:'o',at:[-0.6,0],face:'right',do:[{at:0.3,act:'dig',for:8}]}]},
 push:{len:8,who:'m',cast:[{who:'m',at:[-1.6,0],face:'right',do:[{at:0.3,act:'push',on:'bigcrate',far:1.6}]}]},
 pull:{len:8,who:'h',cast:[{who:'h',at:[-0.2,0],face:'right',do:[{at:0.3,act:'pull',on:'bigcrate',far:1.4}]}]},
 write:{len:6,who:'w',cast:[{who:'w',at:[0,0],face:'camera',do:[{at:0.4,act:'write',for:5}]}]},
 writetable:{len:6,who:'m',things:[{prop:'table',at:[0,0]},{prop:'chair',at:[0,-0.62]}],cast:[{who:'m',at:[0,-0.62],start:'sit',do:[{at:0.4,act:'write',for:5}]}]},
 read:{len:6,who:'o',cast:[{who:'o',at:[0,0],face:'right',do:[{at:0.4,act:'read',on:'book',for:5}]}]},
 open:{len:6,who:'w',things:[{prop:'chest',at:[0.7,0],turn:-90}],cast:[{who:'w',at:[-0.6,0],face:'right',do:[{at:0.3,act:'open',on:'chest'}]}]},
 knock:{len:5,who:'m',things:[{prop:'door',at:[0.9,0],turn:-90}],cast:[{who:'m',at:[-0.2,0],face:'right',do:[{at:0.3,act:'knock',on:'door'}]}]},
 hammer:{len:6,who:'h',cast:[{who:'h',at:[-0.4,0],face:'right',do:[{at:0.3,act:'hammer',for:4.5}]}]},
 putdown:{len:5,who:"w",cast:[{who:"w",at:[0,0],face:"right",holds:"bucket",do:[{at:0.4,act:"putdown"}]}]},
 inspect:{len:5,who:'w',things:[{prop:'campfire',at:[0.8,0]}],cast:[{who:'w',at:[0,0],face:'right',do:[{at:0.4,act:'inspect',on:'campfire'}]}]},
 stir:{len:6,who:'w',things:[{prop:'stove',at:[0.8,0],turn:-90},{prop:'pot',at:[0.8,0.87,0]}],cast:[{who:'w',at:[0,0],face:'right',do:[{at:0.3,act:'stir',on:'pot',for:5}]}]},
 sweep:{len:6,who:'o',cast:[{who:'o',at:[-0.4,0],face:'right',do:[{at:0.3,act:'sweep',on:[0.5,0],for:5}]}]},
 buttons:{len:6,who:'m',things:[{prop:'control panel',at:[0.9,0],turn:-90}],cast:[{who:'m',at:[-0.4,0],face:'right',do:[{at:0.3,act:'press buttons',on:'control panel',for:4}]}]},
 wheel:{len:6,who:'h',things:[{prop:'valve',at:[0.9,0],turn:-90}],cast:[{who:'h',at:[-0.2,0],face:'right',do:[{at:0.3,act:'turn a wheel',on:'valve',for:4}]}]},
 saw:{len:6,who:'m',things:[{prop:'table',at:[0.9,0],turn:90}],cast:[{who:'m',at:[-0.2,0],face:'right',do:[{at:0.3,act:'saw',on:'table',for:4}]}]},
 wipe:{len:6,who:'w',things:[{prop:'table',at:[0.9,0],turn:90}],cast:[{who:'w',at:[-0.2,0],face:'right',do:[{at:0.3,act:'wipe',on:'table',for:4}]}]},
 walk:{len:5,who:'m',cast:[{who:'m',at:[-2,0],face:'right',holds:'shovel',do:[{at:0.3,move:'walk',to:[1.5,0]}]}]},
 opendoor:{place:'room',len:6,who:'m',cast:[{who:'m',at:[1.5,2],do:[{at:0.3,act:'open',on:'door'}]}]},
};
(async()=>{const [,,dir,only]=process.argv; fs.mkdirSync(dir,{recursive:true}); const names=only?only.split(','):Object.keys(S), N=+process.env.N||6, W=+process.env.W||300, HH=Math.round(W*1.05), sides=(process.env.SIDES||'0.6,-0.9,3.6').split(',').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:W,height:HH}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/living-ink.html');await p.waitForFunction(()=>window.LIVING&&LIVING.load,null,{timeout:20000});await p.evaluate(()=>{document.body.classList.add('clean')});
for(const n of names){const q=S[n],len=q.len,sc={place:q.place||'plain',len,ink:'full',cast:q.cast,things:q.things||[],shots:[{at:0,size:'full',on:[q.who],move:'still'}]},pp={};q.cast.forEach(c=>pp[c.who]=P[c.who]);
 const r=await p.evaluate(s=>{const r=LIVING.load(s);LIVING.setLevel(1);return r},{title:n,cinema:false,people:pp,scenes:[sc]}); r.problems.filter(q=>/FIX|act|late|far/.test(q.level+q.msg.slice(0,3))).forEach(x=>console.log(n,x.level,x.msg.slice(0,200))); if(!r.ok)continue;
 const f=await p.evaluate(([w,len])=>{const sc=FILMS.scenes[0],o={};for(let t=0;t<len;t+=1/15){for(const A0 of Object.values(sc.actors)){playActor(sc,A0,t);const A=nowOf(A0,t);bodyFaults(sc,A,t).forEach(([k,v,s])=>{const id=A.id+' '+k+(s||'');const e=o[id]||(o[id]={n:0,max:0,at:0});e.n++;if(v>e.max){e.max=+v.toFixed(3);e.at=+t.toFixed(2)}})}}return {o,acts:Object.values(sc.actors).flatMap(A=>(A.acts||[]).map(e=>e.n+' '+e.a.toFixed(2)+'-'+e.b.toFixed(2))) }},[q.who,len]); console.log(n,f.acts.join(', '),'|',Object.entries(f.o).map(([k,v])=>`${k} n${v.n} max${v.max}@${v.at}`).join('; '));
 if(process.env.NOPIC)continue; const files=[],d=fs.mkdtempSync('/tmp/sc/g');let i=0;const T=process.env.T?process.env.T.split(',').map(Number):Array.from({length:N},(_,i)=>0.3+(len-0.8)*i/(N-1));
 for(const a of sides)for(const t of T){const u=await p.evaluate(([a,t,w,D,LY])=>{const sc=FILMS.scenes[0],q=trackAt(sc.actors[w],t),c=sc.actors[w],ot=Object.values(sc.actors).filter(x=>x!==c)[0],m=ot?trackAt(ot,t):null,x=m?(q[0]+m[0])/2:q[0]+0.35*Math.sin(q[3]),z=m?(q[2]+m[2])/2:q[2]+0.35*Math.cos(q[3]);sc.shots.forEach(s=>{s.path=[0,9e3].map(k=>[k,x+Math.sin(a)*(D||5),D?1.45:1.3,z+Math.cos(a)*(D||5),x,D?LY:0.86,z,24]);s.track=null;s.geo=null;s.mid_=null;s.sunAt=null;s.much=0});sunKey_='';seek(t);return LIVING.canvas.toDataURL('image/jpeg',.9)},[a,t,q.who,+process.env.D||0,+process.env.LY||0.95]);const g=d+'/'+String(i++).padStart(3,'0')+'.jpg';fs.writeFileSync(g,Buffer.from(u.split(',')[1],'base64'));files.push(g)}
 execFileSync('python3',['-c',`
import sys
from PIL import Image,ImageDraw
f=sys.argv[4:];t=sys.argv[3].split(',');c=int(sys.argv[2]);im=[Image.open(x) for x in f];W,H=im[0].size
o=Image.new('RGB',(W*c,H*((len(im)+c-1)//c)))
for i,x in enumerate(im):
  o.paste(x,(i%c*W,i//c*H));ImageDraw.Draw(o).text((i%c*W+5,i//c*H+4),t[i%c],fill=(255,0,0))
o.save(sys.argv[1],quality=86)`,dir+'/'+n+'.jpg',String(T.length),T.map(x=>x.toFixed(2)).join(','),...files]);}
await b.close()})();
