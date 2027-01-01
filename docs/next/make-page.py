import re,html,base64,os,json
D=os.path.dirname(os.path.abspath(__file__))+'/'
# stage file, line under the title, group
META=[['00-start', 'Read, build once, change nothing', 1], ['01-known-bugs', 'Floating food, wrong download sound, see-through lamp', 1], ['02-checks-that-look', 'The app catches physical faults by itself', 1], ['03-grey-film', 'See the plan before any beauty', 1], ['04-one-next-button', 'Small jobs, locked when good', 2], ['05-understand-and-logic', 'Heart, truth, how many people, who really does the job', 2], ['06-journey-and-map', 'Plan where everything stands and how the eye travels', 2], ['06b-script-and-plan-critics', 'Repair the story before anybody draws it', 2], ['07-camera', 'Fluid, few moves, angles with a meaning', 2], ['08-acting-and-hands', 'People who think, touch and react', 2], ['08b-movement-critic', 'No weird bodies, ever', 2], ['08c-connect-the-brains', 'He picks the brain, the middle one is the default', 2], ['09-critic-that-sees', 'Criticise, correct only what is wrong, lock', 2], ['09b-continuity-and-flow', 'One film, not many scenes', 2], ['GATE', 'Nothing in colour before this is good', 2], ['10-asset-desk', 'Detail where the camera goes near', 3], ['11-characters', 'Different, clean faces, clothes that tell', 3], ['12-light-colour-focus', 'Every resting picture could hang on a wall', 3], ['13-ink-and-picture-ideas', 'A drop falls and the world gets colour', 3], ['14-beauty-critic', 'Would I hang this picture on a wall?', 3], ['15-shorts', 'Not a cropped long video', 3], ['16-faster-download', 'Never draw the same picture twice', 3], ['17-full-test', 'Two whole stories, honest report', 3]]
st=[]
for f,sub,ph in META:
    x=open(D+'stages/'+f+'.md').read(); t=x.split('\n',1)[0][2:]; why,body=x.split('Why: ',1)[1].split('\n\n',1); st.append(dict(f=f,t=t,sub=sub,why=why,ph=ph,body=body.strip()))
e=html.escape
def inl(x): x=e(x,quote=False); x=re.sub(r'`([^`]+)`',r'<code>\1</code>',x); return re.sub(r'\*\*([^*]+)\*\*',r'<b>\1</b>',x)
def md(t):
    o=[];L=t.split('\n');i=0
    while i<len(L):
        l=L[i]
        if l.startswith('|'):
            R=[]
            while i<len(L) and L[i].startswith('|'): R.append([c.strip() for c in L[i].strip('|').split('|')]); i+=1
            o.append('<table class="stack"><thead><tr>'+''.join(f'<th>{inl(c)}</th>' for c in R[0])+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{inl(c)}</td>' for c in r)+'</tr>' for r in R[2:])+'</tbody></table>'); continue
        m=re.match(r'(- |\d+\. )',l)
        if m:
            tag='ul' if l[0]=='-' else 'ol'; o.append(f'<{tag}>')
            while i<len(L) and re.match(r'(- |\d+\. )',L[i]): o.append('<li>'+inl(re.sub(r'^(- |\d+\. )','',L[i]))+'</li>'); i+=1
            o.append(f'</{tag}>'); continue
        if l.startswith('## '): o.append(f'<h3>{inl(l[3:])}</h3>')
        elif l.startswith('# '): pass
        elif l.strip(): o.append(f'<p>{inl(l)}</p>')
        i+=1
    return '\n'.join(o)
HEAD='Work on the GitHub repo nyenz/Automated-youtube-generator. Read docs/next/HANDOFF.md first. If this prompt says something different, HANDOFF.md wins.\n\n'
hand=open(D+'HANDOFF.md').read(); start=open(D+'START-PROMPT.txt').read().strip(); ctx=open(D+'CONTEXT.md').read(); son=open(D+'SONNET-PROMPTS.md').read()
P={1:('Job details: ground','Repairs, checks, grey film'),2:('Job details: planning','Story, map, camera, people'),3:('Job details: beauty','Things, light, ink, shorts, download')}
nav='';secs='';n=0
for k in (1,2,3):
    nav+=f'<h4>{P[k][0]}</h4>'
    for s in [x for x in st if x['ph']==k]:
        num='Stop' if s['f']=='GATE' else (s['f'].split('-')[0].lstrip('0') or '0'); idd='s-'+s['f'].lower()
        nav+=f'<button class="nv" data-go="{idd}"><i>{num}</i><span>{e(s["t"])}</span></button>'
        size=len(HEAD+s['body'])
        secs+=f'''<section class="pg" id="{idd}" hidden><header><p class="ph ph{k}">{P[k][0]} · {P[k][1]}</p><h2>{e(s["t"])}</h2><p class="sub">{e(s["sub"])}</p></header>
<div class="why"><b>Why this stage</b><p>{e(s["why"])}</p></div>
<div class="bar"><button class="cp" data-cp="{idd}">Copy this prompt</button><label class="dn"><input type="checkbox" id="d-{idd}"><span></span>Done</label><em>{size:,} characters · only if you want to work on this one job</em></div>
<pre id="t-{idd}">{e(HEAD+s["body"])}</pre><div class="pn"><button data-step="-1">Back</button><button data-step="1">Next</button></div></section>'''
drafts=''
for b in son.split('\n## ')[1:]:
    t,body=b.split('\n',1); i='x-'+t.split()[0].lower(); drafts+=f'<div class="dr"><div class="bar"><b>{e(t)}</b><button class="cp" data-cp="{i}">Copy</button></div><pre id="t-{i}">{e(body.strip())}</pre></div>'
H={}
for b in hand.split('\n## ')[1:]:
    t,body=b.split('\n',1); H[t.strip()]=body.strip()
TABS=[('open','Yes','Approved and still open',['Approved and still open','The rule that lets both go on at the same time'],'What goes into the app now, and what you will improve later.'),('order','Do','The order of work',['The order of work','Small things still waiting'],'Eleven steps. One new chat for each.'),('sound','Ear','Sound and amounts',['Sound: what he wants'],'You choose how many sounds you get, every time.'),('real','Top','Real things, not fake',['Real things, never fake ones'],'Detail is planned first, then built, checked and improved.'),('look','Eye','Art style and detail',['The look: what he is not happy with yet'],'Kept apart, so you can improve it at any time.'),('rules','Law','Rules for the new chat',['How to work with him','How to save tokens','The workspace'],'So you never have to repeat yourself.')]
hnav='';hsec=''
for i,ic,t,L,sub in TABS:
    hnav+=f'<button class="nv" data-go="h-{i}"><i>{ic}</i><span>{t}</span></button>'
    hsec+=f'<section class="pg" id="h-{i}" hidden><header><h2>{t}</h2><p class="sub">{sub}</p></header>'+''.join((f'<h3>{k}</h3>' if len(L)>1 and k!=t else '')+md(H[k]) for k in L)+'<div class="pn"><button data-step="-1">Back</button><button data-step="1">Next</button></div></section>'
film=base64.b64encode(open(D+'film.jpg','rb').read()).decode()
img=base64.b64encode(open(D+'faults.jpg','rb').read()).decode()
page=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Nyenz Auto-Edit: handoff</title>
<meta name="claude:search" content="Handoff page for the Nyenz Auto-Edit video app. One prompt to copy into a new Claude chat, what is approved, what is still open, the order of work, sound amounts, art style wishes, rules, and the details of every job. Formerly called Living Ink: the next build.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#17101d);--ink:light-dark(#22152c,#f3ecf6);--soft:light-dark(#6a5b74,#b9a9c4);--card:light-dark(#f4eff7,#23182c);--card2:light-dark(#e9e1ee,#30223b);--line:light-dark(#d9cde1,#46344f);--side:#2a1838;--hot:#e4502b;--teal:light-dark(#0b7a6c,#4cc7b4)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0;scrollbar-width:thin;scrollbar-color:#e4502b88 transparent}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Figtree,system-ui,sans-serif;overflow-x:clip}}
button{{font:inherit;cursor:pointer;border:0;color:inherit;background:none}}button:focus-visible,input:focus-visible+span{{outline:0;box-shadow:0 0 0 3px #e4502b66}}
code{{overflow-wrap:anywhere;background:var(--card2);border-radius:5px;padding:1px 5px;font-size:.9em}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
.app{{display:grid;grid-template-columns:288px minmax(0,1fr)}}
aside{{background:linear-gradient(170deg,#3a2350,var(--side) 45%);color:#f6eef9;height:100dvh;position:sticky;top:0;overflow:auto;padding:22px 14px 30px;box-shadow:inset -1px 0 0 #ffffff26}}
aside h1{{font:800 23px/1.05 Figtree;margin:0 8px 4px}}aside>p{{margin:0 8px 14px;color:#d3c1dd;font-size:14px}}aside h4{{margin:18px 8px 6px;font-size:13px;color:#ffb49f}}
.nv{{display:flex;gap:10px;align-items:center;width:100%;min-height:44px;padding:6px 8px;border-radius:9px;text-align:left;transition:background .2s}}.nv:hover{{background:#ffffff14}}.nv.on{{background:#ffffff26;box-shadow:inset 0 0 0 1px #ffffff33}}
.nv i{{font-style:normal;font-weight:800;font-size:13px;flex:none;width:34px;text-align:center;border-radius:7px;background:#ffffff1c;padding:4px 0;transition:background .2s}}.nv.on i{{background:var(--hot)}}.nv.ok i{{background:#0f8b7c}}
main{{max-width:1080px;width:100%;padding:34px clamp(16px,4vw,54px) 60px}}.pg{{animation:in .3s ease-out}}@keyframes in{{from{{opacity:0;transform:translateY(8px)}}}}
h2{{font:800 clamp(30px,4.4vw,46px)/1.05 Figtree;margin:0 0 10px;max-width:20ch;text-wrap:balance}}h3{{font:800 22px/1.2 Figtree;margin:34px 0 10px}}p,li,td{{overflow-wrap:anywhere}}p{{max-width:70ch}}li{{max-width:72ch;margin:4px 0}}
.sub{{font-size:19px;color:var(--soft);margin:0 0 20px}}.ph{{font-weight:600;font-size:14px;margin:0 0 8px;color:var(--hot)}}.ph1{{color:var(--teal)}}
.why{{background:var(--card);border-radius:12px;padding:16px 20px;margin:0 0 18px;box-shadow:inset 0 0 0 1px var(--line)}}.why p{{margin:4px 0 0}}
.bar{{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px;margin:0 0 12px}}.bar em{{font-style:normal;color:var(--soft);font-size:14px}}
.cp,.big{{background:var(--hot);color:#fff;font-weight:600;border-radius:9px;min-height:44px;padding:9px 20px;transition:filter .2s,background .2s}}.cp:hover,.big:hover{{filter:brightness(1.1)}}.cp.ok{{background:#0f8b7c}}.cp.no{{background:#8d2a14}}
.dn{{display:inline-flex;align-items:center;gap:9px;min-height:44px;cursor:pointer}}.dn input{{position:absolute;opacity:0;pointer-events:none}}.dn span{{width:24px;height:24px;border-radius:7px;background:var(--card2);box-shadow:inset 0 0 0 1px var(--line)}}.dn input:checked+span{{background:#0f8b7c;box-shadow:inset 0 0 0 6px #0f8b7c,inset 0 0 0 12px #fff}}
pre{{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--card);border-radius:12px;padding:20px 22px;font:15px/1.6 Figtree,system-ui,sans-serif;box-shadow:inset 0 0 0 1px var(--line)}}
.pn{{display:flex;justify-content:space-between;margin-top:18px}}.pn button{{background:var(--card2);border-radius:9px;min-height:44px;padding:8px 22px;font-weight:600}}
table{{width:100%;border-collapse:collapse;margin:12px 0;font-size:15px}}th{{text-align:left;font-size:14px;color:var(--soft)}}th,td{{padding:9px 12px 9px 0;vertical-align:top;border-bottom:1px solid var(--line)}}
figure{{margin:0 0 26px}}figure img{{width:100%;display:block;border-radius:12px}}figcaption{{color:var(--soft);font-size:14px;margin-top:8px}}
.flow{{list-style:none;padding:0;margin:14px 0 26px;display:grid;gap:8px;counter-reset:a}}.flow li{{display:grid;grid-template-columns:42px minmax(0,1fr);gap:14px;align-items:center;background:var(--card);border-radius:10px;padding:10px 14px;max-width:none;margin:0}}.flow li::before{{counter-increment:a;content:counter(a);font-weight:800;font-size:22px;color:var(--hot);text-align:center}}.flow li.me{{background:var(--hot);color:#fff}}.flow li.me::before{{color:#fff}}
.dr{{margin:0 0 26px}}.dr .bar b{{flex:1;font-size:18px}}
@media(max-width:860px){{.app{{display:block}}aside{{position:static;height:auto;max-height:46dvh}}}}
@media(max-width:600px){{.stack thead{{display:none}}.stack tr{{display:grid;padding-block:10px;border-bottom:1px solid var(--line)}}.stack td{{border:0;padding:3px 0}}.stack td:empty{{display:none}}.stack td::before{{content:attr(data-l) ": ";color:var(--soft)}}}}
</style></head><body><div class="app"><aside><h1>Nyenz Auto-Edit: handoff</h1><p>Updated 1 January 2027</p><p id="pg" hidden></p>
<h4>Start</h4><button class="nv on" data-go="s-home"><i>Go</i><span>Copy this into a new chat</span></button>{hnav}<h4>Background</h4><button class="nv" data-go="s-context"><i>All</i><span>What went wrong, and film laws</span></button><button class="nv" data-go="s-sonnet"><i>AI</i><span>Prompts the app will send</span></button>{nav}</aside><main>
<section class="pg" id="s-home"><header><h2>Copy this into a new chat</h2><p class="sub">It continues exactly where we stopped. Use the same prompt for every new chat.</p></header>
<div class="bar"><button class="cp" data-cp="start">Copy the start prompt</button><em>{len(start):,} characters</em></div><pre id="t-start">{e(start)}</pre>
<h3>What to click</h3><ol class="flow"><li>Press Copy the start prompt.</li><li>Open a new Claude chat and choose the strongest model you have.</li><li>Attach living-ink-pack.zip. It holds your voice, the word times and your private planning pack.</li><li>Paste and send. If it asks for GitHub, allow the repo Automated-youtube-generator.</li><li>Watch what it shows you and say what is wrong, with the second.</li><li class="me">When it says the step is finished, open a new chat and paste the same prompt again. It finds the next step by itself.</li></ol>
<figure><img src="data:image/jpeg;base64,{film}" alt="Twelve pictures from the approved bunker film in colour"><figcaption>The level you approved on 1 January 2027: your bunker film. Story, camera, movement and sound planning go into the app. Art style, light and detail stay open.</figcaption></figure>
<div class="why"><b>Why not one long chat?</b><p>A long chat sends everything again with every message, so it eats tokens. The memory is now in your repo instead. Each chat reads only what it needs.</p></div></section>
{hsec}<section class="pg" id="s-context" hidden><header><h2>What went wrong, and film laws</h2><p class="sub">Older background from 29 December, still true. The faults of the first bunker video and the laws for story, camera and beauty.</p></header><figure><img src="data:image/jpeg;base64,{img}" alt="Twelve pictures from the old bunker video that show its faults"><figcaption>The old video, 2 out of 10. This must never come back.</figcaption></figure><div class="bar"><button class="cp" data-cp="ctx">Copy this background</button><em>{len(ctx):,} characters</em></div><template id="t-ctx">{e(ctx)}</template>{md(ctx)}</section>
<section class="pg" id="s-sonnet" hidden><header><h2>Prompts the app will send</h2><p class="sub">First drafts of the small prompts that you will later copy from the app into Sonnet. The building stages use them.</p></header>{drafts}</section>
{secs}</main></div>
<script>{{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],ids=$$('.pg').map(x=>x.id),keep={{}};
try{{Object.assign(keep,JSON.parse(localStorage.getItem('ink-next')||'{{}}'))}}catch(e){{}}
const save=()=>{{try{{localStorage.setItem('ink-next',JSON.stringify(keep))}}catch(e){{}}}};
function count(){{let n=0;$$('.dn input').forEach(c=>{{const id=c.id.slice(2);c.checked=!!keep[id];if(c.checked)n++;$('[data-go="'+id+'"]').classList.toggle('ok',c.checked)}});$('#pg').textContent=n+' of {len(st)} stages done'}}
function go(id,top){{if(!ids.includes(id))id='s-home';$$('.pg').forEach(p=>p.hidden=p.id!==id);$$('.nv').forEach(b=>b.classList.toggle('on',b.dataset.go===id));if(top){{const m=$('main').getBoundingClientRect().top;scrollBy(0,innerWidth<861?m:-scrollY)}}}}
$$('.nv').forEach(b=>b.onclick=()=>{{location.hash=b.dataset.go;go(b.dataset.go,1)}});$$('[data-step]').forEach(b=>b.onclick=()=>{{const i=ids.indexOf(b.closest('.pg').id)+(+b.dataset.step),id=ids[Math.max(0,Math.min(ids.length-1,i))];location.hash=id;go(id,1)}});
$$('.dn input').forEach(c=>c.onchange=()=>{{keep[c.id.slice(2)]=c.checked;save();count()}});
$$('.cp').forEach(b=>b.onclick=async()=>{{const s=$('#t-'+CSS.escape(b.dataset.cp)),t=s.tagName==='TEMPLATE'?s.content.textContent:s.textContent,was=b.dataset.was||(b.dataset.was=b.textContent);let ok=true;try{{await navigator.clipboard.writeText(t)}}catch(e){{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}}b.textContent=ok?'Copied':'Select the text and copy it';b.classList.add(ok?'ok':'no');setTimeout(()=>{{b.textContent=was;b.classList.remove('ok','no')}},1800)}});
$$('.stack td').forEach(c=>c.dataset.l=c.closest('table').rows[0].cells[c.cellIndex].textContent);
addEventListener('hashchange',()=>go(location.hash.slice(1)));count();go(location.hash.slice(1)||'s-home')}}</script></body></html>'''
open(D+'index.html','w').write(page); print(len(page)//1024,'KB',len(st))
