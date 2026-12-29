import re,runpy,sys
sys.argv=['mke.py']; G=runpy.run_path('mke.py')      # the engine first: the film page uses the same parts
setup,g,ink,b,leaf,sub=[G[k] for k in('setup','g','ink','b','leaf','sub')]
R=lambda f:open(f,encoding='utf8').read()
eng=R('engine.js'); film=R('film.js')
def between(s,a,z): i=s.index(a); return s[i:s.index(z,i)]
act='\n'.join([between(eng,'const over = ','const glance'),between(eng,'/* A WAVE.','const SHOW = '),between(eng,'const frus = ','// [sharpness'),between(film,'function track(','const SOLE')])
pan=R('panel.js'); people=pan[pan.index('const PEOPLE = {'):pan.index('const TOGETHER')]
mach='FINE = 1.25; const MACHINES = {};\nconst mc = { paperSeed: 4.1 }, page = { w: 1, h: 1, sx: 0, st: 0, sb: 0, bh: 0, full: true, portrait: false };'
js='\n'.join([setup,g,R('kit.js'),ink,b,R('person.js'),R('props2.js'),R('places2.js'),R('dress.js'),'const { CAR_PARTS, carKin } = (() => {'+R('car.js')+'\nreturn { CAR_PARTS, carKin }; })();',R('street.js'),mach,leaf,R('moves.js'),R('life.js'),R('bodies.js'),R('figure.js'),act,people,R('cine.js'),R('logic.js'),R('acts.js'),R('story.js'),R('flow.js'),R('events.js'),R('check.js'),R('repair.js'),R('page.js')])
head=R('head_story.html').replace('@@LICENSE@@',open('THREE-LICENSE').read().strip()).replace('@@STORY@@',R('films/street.json').replace('</','<\\/'))
out=head.replace('@@LIB@@',R('lib.min.js').replace('</script','<\\/script'))+js+'\n</script>\n</body>\n</html>\n'
open('living-ink.html','w',encoding='utf8').write(out); open('app_s.js','w').write(js); print('living-ink.html',len(out)//1024,'KB')
