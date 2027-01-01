# every sound is made from what happens on the picture at that second. One sound, one job. Far = duller and softer.
import numpy as np, json
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,resample_poly
from scipy.io import wavfile
import os,sys
PACK=sys.argv[1] if len(sys.argv)>1 else 'pack'   # folder with voice.wav, words.json, dist.json; mix.wav is written there
SR=48000;END=86.58;N=int(SR*(END+1));rg=np.random.default_rng(5);M=np.zeros((N,2));LOG=[]
n=lambda s:int(s*SR);T=lambda s:np.arange(n(s))/SR
def bp(x,lo,hi,o=2):
    if lo<=20:return sosfilt(butter(o,min(hi,23000),'low',fs=SR,output='sos'),x)
    if hi>=22000:return sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x)
    return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
wn=lambda s:rg.standard_normal(n(s))
def brown(s):x=np.cumsum(wn(s));x=bp(x,25,20000);return x/np.abs(x).max()
def nz(x):return x/(np.abs(x).max()+1e-9)
def env(s,pts):t=T(s);return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
def dec(s,k,a=.003):t=T(s);return np.minimum(1,t/a)*np.exp(-t*k)
ROOM=nz(bp(rg.standard_normal(n(.5))*np.exp(-T(.5)*14),200,5000));HILL=bp(rg.standard_normal(n(3.2))*np.exp(-T(3.2)*1.9),80,1800);HILL[:n(.06)]*=.1;HILL=nz(HILL)
def rv(x,ir,w):y=fftconvolve(x,ir)[:len(x)+len(ir)];y=y/(np.sqrt((ir**2).sum()))*w;y[:len(x)]+=x;return y
def put(t,x,db,pan=0,name='',space=None):
    if space=='room':x=rv(x,ROOM,.28)
    if space=='hill':x=rv(x,HILL,.45)
    i=n(t);x=x[:N-i]*10**(db/20);a=(pan+1)*np.pi/4;M[i:i+len(x),0]+=x*np.cos(a)*1.2;M[i:i+len(x),1]+=x*np.sin(a)*1.2
    if name:LOG.append((round(t,2),name))
def loop(t0,t1,f,db,fi=.4,fo=.5,pan=0,name='',sp=None,w=1):
    s=t1-t0;x=nz(f(s));e=env(s,[(0,0),(fi,1),(s-fo,1),(s,0)]);
    put(t0,x*e,db,pan,name,sp)
def grains(s,rate,lo,hi,k,jit=.5):
    x=np.zeros(n(s)+n(.3));t=0
    while t<s:
        r=rate(t/s) if callable(rate) else rate
        if r>.01:
            d=.02+.1*rg.random();f=lo*(hi/lo)**rg.random();g=np.sin(2*np.pi*f*T(d))*np.exp(-T(d)*k*(.6+rg.random()))+.5*bp(wn(d),f*.6,min(f*1.8,20000))*np.exp(-T(d)*k*1.4);i=n(t);x[i:i+len(g)]+=g*(rg.random()**1.5)
        t+=rg.exponential(1/max(r,.5))
    return x
# ---------- the study ----------
def room(s):return bp(brown(s),40,350)+.02*bp(wn(s),800,4000)
loop(0,7.3,room,-37,.6,.8,name='quiet room')
for i,t in enumerate(np.arange(.35,7,.5)):put(t,bp(wn(.03),1800+600*(i%2),5200)*dec(.03,220,.0005),-42,-.5,'clock' if i==0 else '','room')
def paper(s,soft=1):x=bp(wn(s),900,7500*soft);g=np.interp(T(s),np.linspace(0,s,max(4,int(s*34))),rg.random(max(4,int(s*34)))**2.2);return nz(x*g)*env(s,[(0,0),(s*.2,1),(s*.8,.8),(s,0)])
put(.5,paper(.5,.7),-25,0,'hands on paper','room')
# ink runs into colour: a soft wet breath upward
s=2.9;t=T(s);x=bp(wn(s),300,2600)*env(s,[(0,0),(1.9,.6),(2.5,1),(2.9,0)])*(.6+.4*np.sin(2*np.pi*(3+5*t/s)*t));put(.15,nz(x),-33,0,'ink becomes colour','room')
put(2.93,bp(wn(.05),700,3800)*dec(.05,90,.001)+np.pad(bp(wn(.03),1200,5000)*dec(.03,120,.001),(n(.02),0))[:n(.05)],-25,.6,'door handle','room')
s=1.05;t=T(s);f=260+90*np.sin(2.2*t)+40*np.sin(9*t);ph=np.cumsum(f)/SR;st=np.maximum(0,np.sin(2*np.pi*np.cumsum(26+18*t)/SR))**6;x=bp((2*(ph%1)-1)*st,300,2600)*env(s,[(0,0),(.1,.5),(.6,1),(1.05,0)]);put(3.05,nz(x),-31,.6,'door opens','room')
def step(h=1,wood=1):x=np.sin(2*np.pi*np.cumsum(150*h*np.exp(-T(.16)*18)+62*h)/SR)*dec(.16,38,.002)+.5*bp(wn(.16),900*h,4200)*dec(.16,110,.001)*wood;return nz(x)
for i,t in enumerate([3.75,4.3,4.84,5.3]):put(t,step(1.5),-27-2*(i==3),.6-.05*i,'her steps' if i==0 else '','room')
put(3.78,paper(.78),-22,-.15,'papers over the letter','room')
def clink(f):t=T(.35);return nz(sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k) for m,a,k in[(1,1,14),(2.71,.6,22),(5.1,.3,40)]))*np.minimum(1,t/.001)
for t,f in[(4.5,2150),(5.0,2480),(5.38,2210)]:put(t,clink(f),-35,.5,'cups' if t<4.6 else '','room')
put(5.95,nz(bp(brown(.45),120,900)*(1+.8*np.sin(2*np.pi*31*T(.45))))*env(.45,[(0,0),(.1,1),(.45,0)]),-30,0,'chair','room')
for t in[6.35,6.85]:put(t,step(.95),-27,-.3,'his steps' if t<6.5 else '','room')
# ---------- night, the crowd, the bomb ----------
def air(s):return bp(wn(s),180,900)*(.7+.3*np.interp(T(s),np.linspace(0,s,int(s*1.5)+2),rg.random(int(s*1.5)+2)))
put(6.9,nz(bp(wn(1.5),200,1600)*env(1.5,[(0,0),(.7,1),(1.5,0)])),-29,0,'out of the window')
def crick(s):t=T(s);return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*16*t)>.2)*(np.sin(2*np.pi*.9*t+1)>-.1)+.7*np.sin(2*np.pi*3900*t)*(np.sin(2*np.pi*13*t)>.3)*(np.sin(2*np.pi*.7*t)>0)
loop(7.0,12.0,crick,-47,.6,.4,.3,'night insects');loop(7,12.3,air,-40,.5,.1)
def murmur(s,k=26,f0=115):
    t=T(s);x=np.zeros(len(t))
    for i in range(k):
        f=f0*(1+rg.random())*(1+.05*np.sin(2*np.pi*rg.uniform(.2,.6)*t+rg.random()*6));g=np.interp(t,np.linspace(0,s,int(s*5)+2),rg.random(int(s*5)+2)**2);ph=np.cumsum(f)/SR+rg.random();x+=bp((2*(ph%1)-1),rg.uniform(300,700),rg.uniform(900,2200))*g
    return x
loop(7.9,12.35,lambda s:murmur(s,40),-30,1.0,.08,0,'five hundred voices')
put(9.75,nz(bp(wn(.7),500,2600))*env(.7,[(0,0),(.22,1),(.7,0)]),-29,0,'they see it','hill')
s=3.35;t=T(s);f=1750*np.exp(-.18*t)-420*np.clip((t-2.65)/.7,0,1)**2*1.4;x=(np.sin(2*np.pi*np.cumsum(f)/SR)+.25*np.sin(4*np.pi*np.cumsum(f)/SR)+.25*nz(bp(wn(s),900,2600)))*env(s,[(0,0),(1.2,.25),(2.6,.6),(3.28,1),(3.35,0)]);put(9.02,nz(x),-25,-.35,'the bomb falls')
# the blast: light first, then the blow, the ring, the stones, the falling dome
B=np.zeros(n(2.45));t=T(2.45);B+=1.1*np.sin(2*np.pi*np.cumsum(30+62*np.exp(-t*3.2))/SR)*np.exp(-t*1.15)*np.minimum(1,t/.008);B+=.85*nz(bp(brown(2.45),35,420))*env(2.45,[(0,0),(.02,1),(.5,.8),(2.45,.35)]);B+=.55*nz(bp(wn(2.45),500,6500))*np.exp(-t*7)*np.minimum(1,t/.002)
B+=.42*nz(bp(wn(2.45),150,1500))*env(2.45,[(0,0),(.5,.1),(.95,1),(1.5,.45),(2.45,.2)])
d=grains(1.75,lambda u:46*(1-.45*u),90,900,26);B[n(.65):n(.65)+min(len(d),len(B)-n(.65))]+=.55*nz(d)[:len(B)-n(.65)]
g=grains(1.2,lambda u:30*(1-u),2200,7000,45);B[n(.6):n(.6)+len(g)]+=.13*nz(g)[:len(B)-n(.6)]
B=np.tanh(nz(B)*2.0);put(12.42,B,-8.5,0,'flash, blow, ring, falling stone')
r=B[::-1].copy();q=resample_poly(r,1,2)[:n(1.2)];q=bp(q,60,6000)*env(len(q)/SR,[(0,.15),(.9,1),(len(q)/SR-.02,1),(len(q)/SR,0)]);put(14.77,nz(q),-15,0,'time runs back')
put(15.96,nz(np.sin(2*np.pi*55*T(.7)))*dec(.7,6,.004),-20,0,'whole again')
# ---------- the target, the way out ----------
loop(16.0,21.5,air,-38,.6,1,name='high wind')
for i,t0 in enumerate([16.75,17.0,17.3,17.62,18.05,18.6,19.2]):f=392*.89**i;tt=T(1.1);put(t0,nz(np.sin(2*np.pi*f*tt)+.35*np.sin(2*np.pi*f*2.01*tt))*np.exp(-tt*5)*np.minimum(1,tt/.006),-29-.6*i,0,'target rings' if i==0 else '','hill')
def train(s):
    t=T(s);x=np.zeros(len(t));tt=0;k=0
    while tt<s-.3:
        d=.17;c=bp(wn(d),220,2400)*dec(d,20,.012)*(1.3 if k%4==0 else .8);x[n(tt):n(tt)+len(c)]+=c
        if k%4 in(1,2):
            c=bp(wn(.05),900,3600)*dec(.05,80,.001);x[n(tt+.05):n(tt+.05)+len(c)]+=.55*c
        tt+=.128;k+=1
    return x+.5*nz(bp(brown(s),40,260))*x.std()*3
s=6.2;x=nz(train(s))*env(s,[(0,0),(1.6,.5),(2.9,1),(4.1,.85),(5.0,.3),(6.2,0)]);put(20.0,x,-22,.3,'the train','hill')
tt=T(1.25);x=sum(np.sin(2*np.pi*f*tt*(1-.006*tt)) for f in(311,370,466))*env(1.25,[(0,0),(.09,1),(.95,.9),(1.25,0)])+.3*nz(bp(wn(1.25),600,2600))*env(1.25,[(0,0),(.1,1),(1.25,0)]);put(23.7,nz(x),-31,.3,'whistle far away','hill')
# ---------- the valley ----------
def birds(s):
    x=np.zeros(n(s)+n(1))
    for _ in range(int(s*1.3)):
        t0=rg.random()*s;f=rg.uniform(2400,4300)
        for k in range(rg.integers(2,6)):
            d=rg.uniform(.05,.12);tt=T(d);c=np.sin(2*np.pi*np.cumsum(f*(1+rg.uniform(-.2,.25)*tt/d))/SR)*np.sin(np.pi*tt/d)**2;i=n(t0+k*.14);x[i:i+len(c)]+=c*rg.uniform(.3,1)
    return x[:n(s)]
loop(25.6,48.6,birds,-27,1.5,1,.2,'birds','hill');loop(25,49,air,-35,1,1,-.2,'breeze')
loop(29.5,36.8,lambda s:bp(wn(s),900,5200)*(.8+.2*np.sin(2*np.pi*7*T(s))),-34,1.4,1,-.3,'fountain');loop(30.5,36,lambda s:murmur(s,10,140),-31,1.2,.9,.3,'guests')
put(33.34,nz(bp(wn(.30),700,3800)*env(.30,[(0,0),(.24,1),(.30,0)])),-27,.1,'the swing')
put(33.63,nz(np.sin(2*np.pi*1900*T(.06))*dec(.06,90,.0006)+bp(wn(.06),2500,8000)*dec(.06,150,.0005)),-22,0,'the ball','hill')
for i,t in enumerate([34.0,34.35]):put(t,step(.9,.4),-34,.2,'he comes' if i==0 else '')
put(35.55,paper(1.0),-23,0,'the plan opens')
s=1.25;x=nz(bp(brown(s),40,420)*(1+.5*np.sin(2*np.pi*17*T(s))))*env(s,[(0,0),(.35,1),(.9,.8),(1.25,0)]);put(36.95,x,-19,0,'the ground opens','hill');tt=T(2.0);put(37.5,nz(sum(np.sin(2*np.pi*f*tt) for f in(98,147,196)))*env(2.0,[(0,0),(.7,1),(1.3,.8),(2,0)]),-30,0,'warm rooms below')
put(38.65,x[::-1],-22,0,'it closes');put(38.9,nz(bp(wn(1.7),220,1700)*env(1.7,[(0,0),(.9,1),(1.7,0)])),-33,0,'down to the table')
for i in range(34):f=rg.uniform(620,1150);put(41.95+i*.062+rg.random()*.02,nz(np.sin(2*np.pi*f*T(.07))*dec(.07,60,.001)+.3*bp(wn(.07),1500,5000)*dec(.07,140,.0006)),-25-3*rg.random(),rg.uniform(-.5,.5),'beds, one by one' if i==0 else '')
tt=T(1.8);put(44.35,nz(np.sin(2*np.pi*146.8*tt)+.5*np.sin(2*np.pi*174.6*tt))*env(1.8,[(0,0),(.12,1),(1.8,0)])**1.3,-29,0,'no bed for them','room')
put(46.35,paper(.9),-24,0,'the plan is folded');put(47.6,nz(bp(wn(.3),500,2600)*env(.3,[(0,0),(.16,1),(.3,0)])),-33,.1,'his arm')
# ---------- digging ----------
def motor(f0,rough=.5):
    def g(s):
        t=T(s);f=f0*(1+.06*np.sin(2*np.pi*.35*t)+.04*np.interp(t,np.linspace(0,s,int(s*2)+2),rg.standard_normal(int(s*2)+2)));p=np.cumsum(f)/SR;x=np.sin(2*np.pi*p)+.7*np.sin(4*np.pi*p+.5)+.5*(2*((p*3)%1)-1)*.6;return bp(x+rough*nz(bp(wn(s),150,1400))*(.6+.4*np.sin(2*np.pi*p)),40,1500)
    return g
loop(48.0,56.4,motor(38),-29,1.3,1.4,0,'diggers','hill');loop(49.6,64.4,motor(31),-31,1,1.2,.5,'')
put(49.48,nz(np.sin(2*np.pi*np.cumsum(38+70*np.exp(-T(.6)*14))/SR)*dec(.6,7,.003)+.7*nz(bp(wn(.6),150,1900))*dec(.6,9,.002)),-12,0,'the bucket hits the earth','hill')
x=nz(grains(1.5,lambda u:55*(1-u),160,1400,40));put(49.6,x,-23,0,'earth falls')
s=4.4;put(50.2,nz(bp(brown(s),28,230))*env(s,[(0,0),(.8,1),(3.6,.9),(4.4,0)]),-17,0,'the hole grows','hill')
loop(51.0,55.5,lambda s:murmur(s,48),-31,1.6,.5,0,'more than a thousand','hill')
loop(55.3,61.2,lambda s:murmur(s,9,130),-33,.8,1,-.2,'the town talks');loop(55.5,64.5,birds,-44,.8,1,-.4,'')
def clang(f,s=1.1):t=T(s);return nz(sum(a*np.sin(2*np.pi*f*m*t+m)*np.exp(-t*k) for m,a,k in[(1,1,4),(1.58,.7,5),(2.24,.55,7),(2.92,.5,9),(4.1,.3,14)]))*np.minimum(1,t/.0008)
for t in[55.9,57.3,58.6,59.5]:put(t,clang(rg.uniform(500,800),.8),-41,.6,'hammers far away' if t<56 else '','hill')
put(59.95,nz(bp(wn(.35),300,1500)*env(.35,[(0,0),(.3,1),(.35,0)])),-30,0);put(60.28,nz(np.sin(2*np.pi*np.cumsum(70+60*np.exp(-T(.35)*20))/SR)*dec(.35,14,.002)+.5*bp(wn(.35),400,2600)*dec(.35,40,.001)),-17,0,'the sign stands','hill')
for i in range(16):put(61.5+i*.17+rg.random()*.06,clang(rg.uniform(240,620)),-31-4*rg.random(),rg.uniform(-.7,.7),'steel lands' if i==0 else '','hill')
# ---------- trucks: as loud as they are near ----------
D=json.load(open(PACK+'/dist.json'));tm=np.array([q[0] for q in D])
for k in range(3):
    ds=np.array([q[1+k] if len(q)>1+k else 200 for q in D]);s=86.3-63.5;tt=T(s)+63.5;d=np.interp(tt,tm,ds);g=np.clip(5.5/np.maximum(d,4),0,1)**1.15*(tt<82.5)+np.clip(5.5/np.maximum(d,4),0,1)**1.15*(tt>=82.5)*.45;g=sosfiltfilt(butter(1,3,'low',fs=SR,output='sos'),g)
    dop=1+.05*np.tanh(-np.gradient(d)*SR/8);f=[43,37,48][k]*dop*(1+.03*np.sin(2*np.pi*.4*tt+k));p=np.cumsum(f)/SR;x=np.sin(2*np.pi*p)+.8*np.sin(4*np.pi*p)+.6*(2*((p*2)%1)-1);x=bp(x,45,1100)+.8*nz(bp(wn(s),120,1700))[:len(tt)]*(.55+.45*np.sin(2*np.pi*p));x=nz(x)*g;x*=env(s,[(0,0),(1,1),(s-1.5,1),(s,.4)])
    put(63.5,x,-19-2*k,[-.25,.4,-.5][k],'trucks' if k==0 else '','hill')
put(63.95,nz(bp(wn(.9),500,2600)*(.4+.6*(np.sin(2*np.pi*22*T(.9))>0))*env(.9,[(0,0),(.1,.6),(.9,0)])),-34,.2,'the gate')
put(68.2,nz(bp(wn(.55),1500,7000))*env(.55,[(0,0),(.03,1),(.55,0)]),-29,-.3,'air brakes','hill')
s=3.4;tt=T(s);put(70.0,nz(np.sin(2*np.pi*np.cumsum(210+110*np.clip(tt/2.8,0,1))/SR)+.5*np.sin(4*np.pi*np.cumsum(210+110*np.clip(tt/2.8,0,1))/SR)+.5*nz(bp(wn(s),200,1400)))*env(s,[(0,0),(.4,1),(2.9,1),(3.4,0)]),-31,.35,'the loader lifts')
def rock():f=rg.uniform(70,170);return nz(np.sin(2*np.pi*np.cumsum(f*(1+.8*np.exp(-T(.3)*30)))/SR)*dec(.3,20,.002)+.8*nz(bp(wn(.3),300,2600))*dec(.3,45,.001))
for i in range(40):put(73.45+i*.0315+rg.random()*.03,rock(),-22+4*rg.random()-.05*i,.3+rg.uniform(-.3,.3),'the stones' if i==0 else '')
s=.9;put(74.15,nz(bp((2*((np.cumsum(70+25*np.sin(7*T(s)))/SR)%1)-1),90,900))*env(s,[(0,0),(.1,1),(.5,.5),(.9,0)]),-26,.3,'the springs groan')
def gravel():return nz(grains(.16,120,700,4200,60))*env(len(grains(.0001,1,700,900,60))/SR+.16,[(0,0),(.03,1),(.2,0)])[:1].sum()+nz(grains(.16,120,700,4200,60))*.0+nz(bp(wn(.16),900,5200)*(rg.random(n(.16))>.7))*env(.16,[(0,0),(.03,1),(.16,0)])[:n(.16)] if False else nz(bp(wn(.17),700,4800)*np.interp(T(.17),np.linspace(0,.17,14),rg.random(14)**2))*env(.17,[(0,0),(.03,1),(.17,0)])
for i,t in enumerate([74.15,74.45,74.75,75.0]):put(t,gravel(),-25,-.4+.1*i,'the policeman' if i==0 else '')
s=.34;put(75.02,nz(bp(wn(s),1200,8500)*(.5+.5*np.sin(2*np.pi*np.cumsum(70+160*T(s)/s)/SR)))*env(s,[(0,.3),(.3,1),(.34,0)]),-22,-.1,'the fine is torn off')
# ---------- concrete, and the sky ----------
def pour(s):x=bp(wn(s),140,1500)*(.55+.45*np.interp(T(s),np.linspace(0,s,int(s*15)),rg.random(int(s*15))));return nz(x)+.5*nz(grains(s,38,140,520,22))[:n(s)]
loop(77.5,83.2,pour,-24,.9,1.4,.1,'concrete','hill');loop(77.0,83,motor(23,.9),-29,.8,1.5,-.3,'the drums turn')
s=4.3;x=nz(bp(brown(s),26,170)*np.interp(T(s),[0,.25,.6,.9,1.5,1.9,2.6,4.3],[0,.9,.5,1,.45,.7,.25,0]));put(82.2,x,-15,-.2,'thunder far away','hill')
def rain(s):t=T(s);return nz(bp(wn(s),1100,9000))*.7+.5*nz(grains(s,lambda u:30+190*u,1800,6000,70))[:n(s)]
s=3.68;put(82.9,nz(rain(s))*env(s,[(0,0),(.5,.15),(1.6,.6),(2.6,1),(3.68,1)]),-24,0,'rain')
# ---------- under the voice: give way where he speaks ----------
sr,v=wavfile.read(PACK+'/voice.wav');v=v.astype(float)/32768;W=json.load(open(PACK+'/words.json'));L=min(len(v),len(M));M=M[:L];v=v[:L]
sp=np.zeros(L)
for w in W:sp[n(w[1]):n(w[2])]=1
sp=sosfiltfilt(butter(1,4,'low',fs=SR,output='sos'),sp).clip(0,1)
mid=np.stack([bp(M[:,c],700,4200,1) for c in(0,1)],1);M=M-mid*(.5*sp)[:,None];M*=(1-.16*sp)[:,None]
wavfile.write(PACK+'/fx.wav',SR,(np.clip(M,-1,1)*32767).astype(np.int16))
M*=10**(11/20)
from scipy.ndimage import uniform_filter1d as uf
lv=np.sqrt(uf((M**2).mean(1),n(.06))+1e-12);th=10**(-19/20);cg=np.where(lv>th,(lv/th)**(-.55),1);M*=uf(cg,n(.03))[:,None]
mixd=v*.84+M;e=np.maximum(np.abs(mixd).max(1),1e-6);# soft limiter with look-ahead
from scipy.ndimage import maximum_filter1d,uniform_filter1d
lim=.89;g=np.minimum(1,lim/maximum_filter1d(e,n(.012)));g=uniform_filter1d(g,n(.008));mixd*=g[:,None];fo=np.ones(L);fo[-n(.6):]=np.linspace(1,0,n(.6))**1.5;mixd*=fo[:,None]
wavfile.write(PACK+'/mix.wav',SR,(np.clip(mixd,-.95,.95)*32767).astype(np.int16))
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
print('fx peak',round(20*np.log10(np.abs(M).max()),1),'limiter deepest',round(20*np.log10(g.min()),1),'voice',round(db(v),1))
for a in range(0,86,4):print(a,'voice',round(db(v[n(a):n(a+4)]),1),'fx',round(db(M[n(a):n(a+4)]),1),end=' | ')
print();print(len(LOG),'sounds');open(PACK+'/soundplan.txt','w').write('\n'.join(f'{t:6.2f}  {k}' for t,k in sorted(LOG)))
