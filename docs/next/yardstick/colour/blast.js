/* A building that really breaks. Every part knows its own centre; the shock reaches the near parts first (the ripple),
   throws them, gravity brings them down, they stop on the ground. Time can also run backwards. */
import * as T from 'three';
import {V,rng,ss,mix,geo,MAT,many,put,cl} from './world.js';
const R=rng(91);
const split=(q,S)=>{if(!q.box||q.turn||q.keep)return[q];const n=q.size.map(s=>Math.max(1,Math.round(s/S)));if(n[0]*n[1]*n[2]===1)return[q];const o=[];for(let i=0;i<n[0];i++)for(let j=0;j<n[1];j++)for(let k=0;k<n[2];k++)o.push({...q,size:q.size.map((s,c)=>s/n[c]),box:q.box.map((b,c)=>b-q.size[c]/2+([i,j,k][c]+.5)*q.size[c]/n[c])});return o;};
export function breakable(parts,S=7.5){const P=[],N=[],C=[],M=[],Z=[];
 for(const q0 of parts)for(const q of split(q0,S)){const g=geo([q]),p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array,G=new Map(),big=(q.rod&&q.r>9)||q.lathe;
  for(let i=0;i<p.length;i+=9){const x=(p[i]+p[i+3]+p[i+6])/3,y=(p[i+1]+p[i+4]+p[i+7])/3,z=(p[i+2]+p[i+5]+p[i+8])/3,k=big?Math.floor((Math.atan2(z,x)+Math.PI)/.5236)+'_'+Math.floor(y/5):'a';let e=G.get(k);if(!e)G.set(k,e={i:[],s:[0,0,0]});e.i.push(i);e.s[0]+=x;e.s[1]+=y;e.s[2]+=z;}
  for(const e of G.values()){const m=e.s.map(v=>v/e.i.length),r=R();for(const i of e.i)for(let v=0;v<9;v+=3){P.push(p[i+v],p[i+v+1],p[i+v+2]);N.push(n[i+v],n[i+v+1],n[i+v+2]);C.push(c[i+v],c[i+v+1],c[i+v+2]);M.push(...m);Z.push(r,q.keep?0:1);}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aC',new T.Float32BufferAttribute(M,3));g.setAttribute('aR',new T.Float32BufferAttribute(Z,2));
 const U={uB:{value:0},uO:{value:new V(60,12,-40)}};
 const head=`attribute vec3 aC;attribute vec2 aR;uniform float uB;uniform vec3 uO;
 mat3 rotA(vec3 a,float w){float s=sin(w),c=cos(w),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
 void blast(inout vec3 p,inout vec3 n){if(aR.y<.5)return;vec3 d=aC-uO;float L=length(d),tt=uB-L/135.-aR.x*.10;if(tt<=0.)return;d/=L;
  float pw=mix(9.,21.,fract(aR.x*7.3))*mix(1.15,.55,clamp((L-30.)/90.,0.,1.));vec3 v=d*pw;v.y=abs(v.y)*.5+2.+7.*fract(aR.x*13.7);float fl=.4+1.9*fract(aR.x*5.1);
  float tl=(v.y+sqrt(v.y*v.y+30.*max(0.,aC.y-fl)))/15.,te=min(tt,tl);vec3 o=vec3(v.x*(1.-exp(-te*.8))/.8,v.y*te-7.5*te*te,v.z*(1.-exp(-te*.8))/.8);
  vec3 ax=normalize(vec3(fract(aR.x*3.1)-.5,.25,fract(aR.x*9.7)-.5)+.001);mat3 m=rotA(ax,te*(.7+1.9*fract(aR.x*17.)));p=m*(p-aC)+aC+o;n=m*n;}\n`;
 const fix=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=head+s.vertexShader;
   if(!m.isMeshDepthMaterial)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 bP=position;blast(bP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=bP;');
   else s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vec3 bN=vec3(0.,1.,0.);blast(transformed,bN);');};m.customProgramCacheKey=()=>'blast'+m.type;return m;};
 const mt=fix(MAT.clone()),o=new T.Mesh(g,mt);o.customDepthMaterial=fix(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}));/* depth shader has beginnormal only when displaced */
 o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.userData.U=U;return o;}
/* fireball, rolling cloud, the ring of dust that runs along the ground */
export function bang(par,at,dot){const g=new T.Group();par.add(g);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,emissive:0xff8a30,emissiveIntensity:2}),n=340,puff=many([{ball:[0,0,0],r:1,tone:.42,n:14}],n,mat);puff.castShadow=false;g.add(puff);
 const Q=Array.from({length:n},()=>[R()*6.283,R()*6.283,R(),R()]);
 const fire=new T.PointLight(0xff9a48,0,420,1.0);g.add(fire);
 const ring=(N,size,col,op)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));const m=new T.Points(q,new T.PointsMaterial({map:dot,size,color:col,transparent:true,opacity:op,depthWrite:false}));m.frustumCulled=false;g.add(m);return m;};
 const D=ring(2600,15,'#a08a70',.3),S=Array.from({length:2600},()=>[R()*6.283,R(),R(),R()]);
 const air=new T.Mesh(new T.SphereGeometry(1,64,32,0,6.2832,0,Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{o:{value:0}},vertexShader:'varying float f;void main(){vec3 n=normalize(normalMatrix*normal),v=normalize((modelViewMatrix*vec4(position,1.)).xyz);f=1.-abs(dot(n,v));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float f;uniform float o;void main(){gl_FragColor=vec4(vec3(1.,.86,.66)*pow(f,5.)*o,1.);}'}));air.position.set(at[0],0,at[2]);air.frustumCulled=false;g.add(air);
 return{g,fire,set(u){g.visible=u>.01;if(!g.visible){fire.intensity=0;return;}const k=1-Math.exp(-u*1.5),hot=Math.exp(-u*1.15),y=at[1]+10+78*(1-Math.exp(-u*.75)),b0=ss(0,.16,u),Rr=(8+34*k)*b0;
  for(let i=0;i<n;i++){const q=Q[i];if(i<240){const roll=q[1]+u*1.7,a=q[0],rr=Rr*(.72+.34*Math.cos(roll));put(puff,i,at[0]+Math.cos(a)*rr,y+Math.sin(roll)*Rr*.42,at[2]+Math.sin(a)*rr,0,(3.4+7*k)*(.6+q[2]*.7)*b0);}
   else{const s=(i-240)/100,h=y*s*.95;put(puff,i,at[0]+Math.cos(q[0])*(4+5*q[2])*(1+(1-s)*(1-s)*2.2*k),h,at[2]+Math.sin(q[0])*(4+5*q[2])*(1+(1-s)*(1-s)*2.2*k),0,(3+4.4*k)*(.6+q[3]*.6)*b0);}}
  puff.instanceMatrix.needsUpdate=true;mat.emissiveIntensity=.06+3.4*hot*hot;mat.emissive.setRGB(1,mix(.20,.62,hot),mix(.03,.28,hot));fire.position.set(at[0]-10,y,at[2]);fire.intensity=620*(.12+hot)*b0;
  const r=135*u;air.scale.setScalar(Math.max(.01,r));air.material.uniforms.o.value=1.1*Math.exp(-u*1.3);
  const p=D.geometry.attributes.position;S.forEach((s,i)=>{const back=s[1]*s[1]*Math.min(70,r*.6),rr=Math.max(0,r-back),age=back/135;p.setXYZ(i,at[0]+Math.cos(s[0])*rr,1+s[2]*(3+Math.min(16,age*26+u*3)),at[2]+Math.sin(s[0])*rr);});p.needsUpdate=true;D.material.opacity=.34*ss(0,.2,u)*(1-.55*ss(1.3,2.4,u));}};}
