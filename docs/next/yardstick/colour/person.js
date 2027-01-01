/* A Living Ink person in the film: real shape, clothes and face, hands that reach, feet that stay where they stand, eyes that look. Same orders as the clay doll. */
import * as T from 'three';
import {V,cl,ss,mix} from './world.js';
import DATA from './people.json';
import G from './glsl.json';
import {NOISE,look} from './look3d.js';
const bin=(s,K)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new K(u.buffer);};
Object.assign(DATA.randy,{wear:[6,0,0,0],c2:[.80,.31,.24],c3:[.95,.8,.4]});
const GEO={},par=id=>{const n=id.slice(0,-1),s=id.slice(-1);return{spine:'hips',chest:'spine',neck:'chest',head:'neck',jaw:'head',mane:'head'}[id]||{clav:'chest',arm:'clav'+s,fore:'arm'+s,hand:'fore'+s,fing:'hand'+s,tips:'fing'+s,tipe:'tips'+s,ind:'hand'+s,indt:'ind'+s,inde:'indt'+s,ring:'hand'+s,rint:'ring'+s,rine:'rint'+s,pink:'hand'+s,pint:'pink'+s,pine:'pint'+s,thum:'hand'+s,thut:'thum'+s,leg:'hips',shin:'leg'+s,foot:'shin'+s,toe:'foot'+s}[n]||(id==='hips'?null:'head');};
const build=n=>{if(GEO[n])return GEO[n];const d=DATA[n],g=new T.BufferGeometry(),P=bin(d.P,Int16Array),A=bin(d.A,Int16Array),f=a=>Float32Array.from(a,v=>v/15000);g.setAttribute('position',new T.BufferAttribute(f(P),3));g.setAttribute('aP0',new T.BufferAttribute(f(A),3));g.setAttribute('normal',new T.BufferAttribute(bin(d.N,Int8Array),3,true));g.setAttribute('skinIndex',new T.BufferAttribute(bin(d.BI,Uint8Array),4));{const w=Float32Array.from(bin(d.BW,Uint8Array));for(let i=0;i<w.length;i+=4){const q=w[i]+w[i+1]+w[i+2]+w[i+3]||1;for(let k=0;k<4;k++)w[i+k]/=q;}g.setAttribute('skinWeight',new T.BufferAttribute(w,4));}g.setAttribute('aCol',new T.BufferAttribute(bin(d.C,Uint8Array),3,true));g.setAttribute('aMat',new T.BufferAttribute(Float32Array.from(bin(d.M,Uint8Array)),1));g.setIndex(new T.BufferAttribute(bin(d.I,Uint32Array),1));return GEO[n]={g,d};};
const clothes=d=>{const m=new T.MeshStandardMaterial({roughness:.82,side:T.DoubleSide});const U={uFace:{value:new T.Vector4(0,0,0,d.years*.6)},uMan:{value:new T.Vector4(...d.man)},uWear:{value:new T.Vector4(...d.wear)},uTie:{value:new T.Vector4(...d.tie)},uC2:{value:new V(...d.c2)},uC3:{value:new V(...d.c3)},uHairC:{value:new V(...d.hair)}};m.userData.U=U;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec3 aP0,aCol;attribute float aMat;varying vec3 vP,vC;varying float vM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=aP0;vC=aCol;vM=aMat;');
  const fix=c=>c.replace(/gl_FrontFacing/g,'true');
  s.fragmentShader='varying vec3 vP,vC;varying float vM;uniform vec4 uFace,uMan,uWear,uTie;uniform vec3 uC2,uC3,uHairC;\n'+NOISE+G.lines+'\n'+s.fragmentShader.replace('#include <color_fragment>',`{vec3 C=vC;float lit=1.,pat=0.,mott=0.;int M=int(vM+.5);
   if(M==1)${G.top}
   ${''}else if(M==2)${G.pants.replace(/#define.*\n/g,'')}
   else if(M==3)${G.skirt.replace(/#define.*\n/g,'')}
   else if(M==4){${fix(G.face)} {vec2 f=vec2(abs(vP.x),vP.y-1.685);${G.neck}}}
   else if(M==5||M==6){float s=vnoise(vec2(atan(vP.x,vP.z+.02)*26.+vP.y*9.,vP.y*7.));C*=.72+.62*smoothstep(.2,.85,s);C+=.05*vec3(1.,.7,.4)*smoothstep(.7,.95,s);}
   if(M>=1&&M<=3){float w=vnoise(vP.xy*26.+vP.z*19.)+.5*vnoise(vP.xy*71.+vP.z*50.);C*=.90+.14*w;C+=(vnoise(vP.yx*9.+vP.z*7.)-.5)*vec3(.035,.01,-.03);}
   if(M==4||M==7)C+=(vnoise(vP.xy*38.)-.5)*vec3(.035,.012,-.01);
   diffuseColor.rgb=pow(max(C,0.),vec3(2.2));}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(vM>7.5&&vM<8.5)roughnessFactor=.38;if(vM>8.5&&vM<10.5)roughnessFactor=.15;if(vM>3.5&&vM<4.5||vM>6.5&&vM<7.5)roughnessFactor=.62;if(vM>11.5)roughnessFactor=.3;').replace('#include <opaque_fragment>',`/* light goes a little way into skin: the edge of the shadow is warm */if(vM>3.5&&vM<4.5||vM>6.5&&vM<7.5)outgoingLight+=diffuseColor.rgb*vec3(.27,.17,.13);\n#include <opaque_fragment>`);look(s);};
 m.customProgramCacheKey=()=>'person';return m;};
const q0=new T.Quaternion(),q1=new T.Quaternion(),E=new T.Euler(),v0=new V(),v1=new V(),v2=new V(),m4=new T.Matrix4(),m5=new T.Matrix4(),turn=(x,y,z,o=new T.Quaternion())=>o.setFromEuler(E.set(x,y,z,'YXZ'));
/* turn that brings the rest direction (and its bending side) to the wanted ones */
const frame=(d,p,o)=>{const y=v0.copy(d).normalize(),x=v1.crossVectors(y,p).normalize(),z=v2.crossVectors(x,y);return o.makeBasis(x,y,z);};
const aim=(d0,p0,d1,p1)=>{const a=frame(d0,p0,m4.clone()),b=frame(d1,p1,new T.Matrix4());return new T.Quaternion().setFromRotationMatrix(b.multiply(a.transpose()));};
const wob=(t,s)=>Math.sin(t*1.3+s*7.1)*.5+Math.sin(t*2.17+s*3.3)*.3+Math.sin(t*.71+s)*.2;
const FAN=[.21,.045,-.12,-.31],F3=[['ind','indt','inde'],['fing','tips','tipe'],['ring','rint','rine'],['pink','pint','pine']];
export class Person{constructor(kind,o={}){const{g,d}=build(kind);this.o=o;this.d=d;this.g=new T.Group();this.seed=o.seed??kind.length*1.7+kind.charCodeAt(0);const m=this.m=new T.SkinnedMesh(g,clothes(d));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.g.add(m);this.b={};const L=[];
  for(const[id,x,y,z]of d.bones){const b=new T.Bone();b.matrixAutoUpdate=false;b.matrixWorldAutoUpdate=false;L.push(b);this.b[id]={id,b,base:new V(x,y,z),p:new V(x,y,z),q:new T.Quaternion()};}
  m.bind(new T.Skeleton(L,d.bones.map(k=>new T.Matrix4().makeTranslation(-k[1],-k[2],-k[3]))),new T.Matrix4());m.bindMode='detached';const B=this.b;this.sk=m.skeleton;
  this.ord=d.bones.map(k=>k[0]).sort((a,b)=>{const dep=i=>{let n=0;while(i=par(i))n++;return n;};return dep(a)-dep(b);});
  this.UA=B.armL.base.distanceTo(B.foreL.base);this.FA=B.foreL.base.distanceTo(B.handL.base);this.PALM=.062*d.s;this.TH=B.legL.base.distanceTo(B.shinL.base);this.SH=B.shinL.base.distanceTo(B.footL.base);this.hat=null;}
 wearHat(mesh){this.hat=mesh;mesh.scale.multiplyScalar(this.d.fs);this.g.add(mesh);return this;}
 ch(id,pid,q){const k=this.b[id],p=this.b[pid];k.q.copy(p.q).multiply(q);k.p.copy(k.base).sub(p.base).applyQuaternion(p.q).add(p.p);return k;}
 /* same orders as the doll, plus: smile, brow, mouth, worry, eyes [side, up], rollL / rollR, hands {L, R}, arch */
 pose(q,t){const B=this.b,g=this.g,d=this.d,s=d.s,sit=q.sit||0,sp=cl((q.speed||0)/1.15),bend=q.bend||0;g.position.set(q.x,q.y||0,q.z);g.rotation.y=(q.yaw||0)+Math.PI/2;g.updateMatrixWorld(true);
  const LEN=1.42*s,cyc=(q.walk||0)/LEN+(this.seed*.37%1)*0,H=B.hips,stand=H.base.y,br=Math.sin(t*1.7+this.seed),sw=Math.sin(cyc*6.283);
  const hy=mix(stand-.022*s*sp*(1-Math.cos(cyc*12.566))/2-.012*sp,.585,sit),sway=.008*wob(t*.45,this.seed)*(1-sit)*(1-sp);
  H.p.set(sway+.016*sw*sp,hy,mix(H.base.z,-.06,sit)-Math.sin(bend)*.10*(1-sit));turn(bend*.42*(1-sit*.5),(q.twist||0)*.35-.10*Math.cos(cyc*6.283)*sp,.035*sw*sp,H.q);
  const tw=(q.twist||0);this.ch('spine','hips',turn(bend*.30+.03*sp,tw*.3,0));this.ch('chest','spine',turn(bend*.28+.012*br*.5-(q.arch||0),tw*.35+.13*Math.cos(cyc*6.283)*sp,-.03*sw*sp));
  const lk=q.look||0,nd=(q.nod||0);this.ch('neck','chest',turn(-nd*.38-bend*.12,lk*.42,0));this.ch('head','neck',turn(-nd*.62-bend*.10+.006*br,lk*.58+.012*wob(t*.6,this.seed+3),(q.tilt||0)+.012*wob(t*.5,this.seed+9)));
  /* legs: a foot on the ground stays where it is */
  for(const[n,sd,ph]of[['L',1,0],['R',-1,.5]]){const leg=B['leg'+n],shin=B['shin'+n],foot=B['foot'+n],hip=v0.copy(leg.base).sub(H.base).applyQuaternion(H.q).add(H.p).clone();const f=((cyc+ph)%1+1)%1,S=.30*LEN;let fz,fy=0,pit=0;if(f<.6){fz=S-f*LEN;pit=f<.08?-.30*(1-f/.08):f>.42?.75*ss(.42,.6,f):0;fy=f>.42?.085*s*ss(.42,.6,f):0;}else{const u=(f-.6)/.4;fz=mix(S-.6*LEN,S,ss(0,1,u));fy=.085*s*(1-ss(0,.5,u))+.05*s*Math.sin(u*3.1416);pit=mix(.75,-.30,ss(0,.9,u));}
   const rest=[sd*.095*s+(q.step&&sd<0?0:0),foot.base.y,foot.base.z+(sd>0?.035:-.03)*s*(1-sit)];const st=q.foot&&q.foot[n];const ax=mix(rest[0]*(1+.1*(1-sp)),sd*.062*s,sp),az=mix(mix(rest[2],.415*s,sit),fz+foot.base.z,sp),ay=foot.base.y+fy*sp;const A=st?g.worldToLocal(v1.set(...st)).clone():new V(ax,ay,az);
   const D0=A.clone().sub(hip),L=Math.min(D0.length(),(this.TH+this.SH)*.9995),dir=D0.normalize(),c=cl((this.TH**2+L*L-this.SH**2)/(2*this.TH*L),-1,1),pole=new V(sd*mix(.10,.16,sit),0,1);pole.addScaledVector(dir,-pole.dot(dir)).normalize();const K=hip.clone().addScaledVector(dir,c*this.TH).addScaledVector(pole,Math.sqrt(1-c*c)*this.TH),An=hip.clone().addScaledVector(dir,L);
   const z=new V(0,0,1);leg.p.copy(hip);leg.q.copy(aim(shin.base.clone().sub(leg.base),z,K.clone().sub(hip),pole));shin.p.copy(K);shin.q.copy(aim(foot.base.clone().sub(shin.base),z,An.clone().sub(K),pole));foot.p.copy(An);turn(pit*sp,sd*.10*(1-sp*.6),0,foot.q);this.ch('toe'+n,'foot'+n,turn(-.5*sp*(f>.42&&f<.62?ss(.42,.58,f):0),0,0));}
  /* arms: two bones reach for a point, the elbow hangs down and out */
  for(const[n,sd]of[['L',1],['R',-1]]){const tg=q['h'+n],k=tg?(q['k'+n]??1):0;this.ch('clav'+n,'chest',turn(0,0,sd*(.014*br+(q.shrug||0)*.3)));const arm=this.ch('arm'+n,'clav'+n,q0.identity()),fore=B['fore'+n],hand=B['hand'+n],pa=arm.p.clone();
   const swg=-sw*sd*.42*sp;const qa=new T.Quaternion().copy(B.chest.q).multiply(turn(-bend*.75*1-swg+.03*br*.3-.02,0,sd*(.085+(d.girth?0:0)+(d.wide||0)*1.9))),qf=qa.clone().multiply(turn(-.18-.35*sp-Math.max(0,swg)*.6,sd*-.2,0));
   let Q=qa,F=qf;if(k>0){const P=g.worldToLocal(v1.set(...tg)).clone(),fa=this.FA+this.PALM,Dv=P.sub(pa),L=cl(Dv.length(),.12,(this.UA+fa)*.998),dir=Dv.normalize(),c=cl((this.UA**2+L*L-fa*fa)/(2*this.UA*L),-1,1),pole=new V(sd*.55,-.85,-.25).applyQuaternion(H.q);pole.addScaledVector(dir,-pole.dot(dir)).normalize();const El=pa.clone().addScaledVector(dir,c*this.UA).addScaledVector(pole,Math.sqrt(1-c*c)*this.UA),W=pa.clone().addScaledVector(dir,L),back=new V(0,0,-1);
     const qA=aim(fore.base.clone().sub(arm.base),back,El.clone().sub(pa),pole),qF=aim(hand.base.clone().sub(fore.base),back,W.clone().sub(El),pole);Q=qa.clone().slerp(qA,k);F=qf.clone().slerp(qF,k);}
   arm.q.copy(Q);const roll=(q['roll'+n]||0)*k;fore.p.copy(fore.base).sub(arm.base).applyQuaternion(Q).add(arm.p);fore.q.copy(F).multiply(turn(0,roll*.45,0));hand.p.copy(hand.base).sub(fore.base).applyQuaternion(fore.q).add(fore.p);const wr=q['wr'+n]||[0,0];hand.q.copy(F).multiply(turn(wr[0]*k,roll,wr[1]*k*sd));
   const hs=(q.hands&&q.hands[n])||(k>.3?'hold':'rest'),v=typeof hs==='string'?G.hands[hs]:hs;for(let f=0;f<4;f++){const[a,b,c]=F3[f],o=f*3,w=.04*wob(t*.5,f+sd*3+this.seed);this.ch(a+n,'hand'+n,turn(-(FAN[f]*v[12]),0,-sd*(v[o]+w)));this.ch(b+n,a+n,turn(0,0,-sd*Math.max(0,v[o+1]+w)));this.ch(c+n,b+n,turn(0,0,-sd*Math.max(0,v[o+2])));}this.ch('thum'+n,'hand'+n,turn(v[14],sd*v[13],-sd*v[13]*.35));this.ch('thut'+n,'thum'+n,turn(v[15],0,0));}
  /* face: blinks, looks, feels */
  const e=q.eyes||[cl(lk*.25,-.3,.3),0],sm=q.smile||0,bw=q.brow||0,wo=q.worry||0,bt=(t+this.seed*1.9)%3.7,bl=q.blink??(bt<.16?Math.sin(bt/.16*3.1416):0),dx=.02*Math.sign(Math.sin(t*1.9+this.seed*5));this.ch('jaw','head',turn(.30*(q.mouth||0),0,0));this.ch('mane','head',turn(0,0,0));
  const mv=(id,x,y,z)=>{const k=this.ch(id,'head',q0.identity());k.p.add(v1.set(x*s,y*s,z*s).applyQuaternion(B.head.q));};
  for(const[n,sd]of[['L',1],['R',-1]]){this.ch('eye'+n,'head',turn(-e[1],e[0]+dx,0));this.ch('lid'+n,'head',turn(mix(-1.02+(q.lids||0)*.6,.52,bl)-e[1]*.5,0,0));mv('lipc'+n,sd*.003*sm,.0046*sm,-.0018*sm);mv('brow'+n,0,.0042*bw+.004*wo+.0006*sm,0);mv('browo'+n,0,.0042*bw-.0035*wo,0);mv('cheek'+n,0,.002*Math.max(0,sm),.001*sm);mv('lipu'+n,0,.0008*(q.mouth||0),0);mv('lipd'+n,0,-.010*(q.mouth||0),0);}
  const inv=new T.Matrix4();g.updateMatrixWorld(true);for(const id in B){const k=B[id];k.b.matrixWorld.compose(k.p,k.q,v2.set(1,1,1));}this.m.updateMatrixWorld(true);
  if(this.hat){const h=v0.set(d.head[0],d.head[1]-.030*d.fs,d.head[2]).sub(B.head.base).applyQuaternion(B.head.q).add(B.head.p);this.hat.position.copy(h);this.hat.quaternion.copy(B.head.q);}}
 hand(n,f=0,u=0,o=0){const h=this.b['hand'+n];return v0.set(u*(n==='L'?1:-1),-this.PALM-f,o).applyQuaternion(h.q).add(h.p).applyMatrix4(this.g.matrixWorld).clone();}}
