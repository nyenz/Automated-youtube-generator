/* the finish: soft contact shadows with a colour, focus, glow, pen lines, hatching in the shade, the mood of each place, and ink <-> colour */
import * as T from 'three';import{NOISE}from'./look3d.js';import{tr,cl}from'./world.js';
const QV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function finish(R){const sc=new T.Scene(),cm=new T.Camera(),qd=new T.Mesh(new T.PlaneGeometry(2,2));qd.frustumCulled=false;sc.add(qd);
 const mk=(o)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
 const A=mk({depthBuffer:true,samples:4});A.depthTexture=new T.DepthTexture(4,4,T.FloatType);const H=mk({generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),O=mk(),O2=mk(),B=mk();
 const U={tS:{value:A.texture},tD:{value:A.depthTexture},tH:{value:H.texture},tO:{value:O2.texture},tO1:{value:O.texture},tB:{value:B.texture},px:{value:new T.Vector2()},nf:{value:new T.Vector2()},iP:{value:new T.Matrix4()},iV:{value:new T.Matrix4()},eye:{value:new T.Vector3()},foc:{value:3},ap:{value:0},t:{value:0},ex:{value:1},sat:{value:1},con:{value:1},sh:{value:new T.Color()},hi:{value:new T.Color()},vig:{value:.6},line:{value:1},hat:{value:.5},ink:{value:new T.Vector4(0,0,0,0)},inkR:{value:0},inkM:{value:0},glow:{value:.5},fade:{value:0},asp:{value:16/9},bur:{value:0}};
 const COM=`varying vec2 v;uniform sampler2D tS,tD,tH,tO,tO1,tB;uniform vec2 px,nf;uniform mat4 iP,iV;uniform vec3 eye;uniform float foc,ap,t,ex,sat,con,vig,line,hat,inkR,inkM,glow,fade,asp,bur;uniform vec3 sh,hi;uniform vec4 ink;
 float zz(vec2 u){float d=texture2D(tD,u).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
 vec3 vp(vec2 u){float z=zz(u);vec4 q=iP*vec4(u*2.-1.,1.,1.);q.xyz/=q.w;return q.xyz/-q.z*z;}
 vec3 nn(vec2 u,vec3 p){vec3 r=vp(u+vec2(px.x,0.)),l=vp(u-vec2(px.x,0.)),a=vp(u+vec2(0.,px.y)),b=vp(u-vec2(0.,px.y));vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(a.z-p.z)<abs(b.z-p.z)?a-p:p-b;return normalize(cross(dx,dy));}
 float coc(float z){return clamp(ap*(abs(z-foc)-.06*foc)/z,0.,1.)*(z<foc?1.25:1.);}
 float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}\n`;
 const M=f=>new T.ShaderMaterial({uniforms:U,vertexShader:QV,fragmentShader:COM+f,depthTest:false,depthWrite:false,toneMapped:false});
 const half=M(`void main(){vec3 c=min(texture2D(tS,v).rgb,vec3(12.));gl_FragColor=vec4(c,coc(zz(v)));}`);
 const occ=M(`void main(){vec3 p=vp(v);float z=-p.z;if(z>1400.){gl_FragColor=vec4(1.);return;}vec3 n=nn(v,p);float r=clamp(z*.075,.10,16.),j=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))*6.283,o=0.;vec2 s=r/z*.9*vec2(iP[1][1]/iP[0][0]/(iP[1][1]*1.),1.);s=vec2(r/z/iP[0][0],r/z/iP[1][1])*.5;
  for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,a=j+float(i)*2.4;vec3 q=vp(v+vec2(cos(a),sin(a))*s*k)-p;float d=length(q)+1e-4;o+=max(0.,dot(q,n)/d-.10)*smoothstep(r*1.6,r*.3,d);}gl_FragColor=vec4(vec3(clamp(1.-o/14.*2.3,0.,1.)),1.);}`);
 const occ2=M(`void main(){float z=zz(v),s=0.,w=0.;for(int i=-2;i<=2;i++)for(int k=-2;k<=2;k++){vec2 u=v+vec2(i,k)*px*2.;float a=1./(1.+abs(zz(u)-z)*30./z);s+=texture2D(tO1,u).r*a;w+=a;}gl_FragColor=vec4(vec3(s/w),1.);}`);
 const blur=M(`void main(){vec4 c=texture2D(tH,v);float w=1.;vec3 s=c.rgb;float m0=c.a,near=c.a;for(int i=0;i<26;i++){float r=sqrt((float(i)+.5)/26.),a=float(i)*2.39996;vec4 q=textureLod(tH,v+vec2(cos(a)/asp,sin(a))*.017*r,.8);float k=smoothstep(r-.2,r+.1,q.a);k*=1.+1.5*smoothstep(.8,3.,lu(q.rgb));s+=q.rgb*k;w+=k;near=max(near,q.a*k*.0);}gl_FragColor=vec4(s/w,m0);}`);
 const fin=M(NOISE+`
 float strokes(float c,float tone,float pxs){float f=max(length(vec2(dFdx(c),dFdy(c))),1e-6),L=log2(1./(f*pxs)),k=floor(L),fr=L-k,q=exp2(k),w=clamp(tone,0.,1.)*.6;float t0=abs(fract(c*q)-.5)*2.,t1=abs(fract(c*q*2.)-.5)*2.,a0=f*q*1.7,a1=a0*2.,w1=w*fr;return max(smoothstep(1.-w-a0,1.-w+a0,t0)*smoothstep(.02,.1,w),smoothstep(1.-w1-a1,1.-w1+a1,t1)*smoothstep(.04,.2,w1));}
 vec3 tone(vec3 x){x=max(x,0.);return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 fc=v/px;float z=zz(v);vec3 P=vp(v),N=nn(v,P),W=(iV*vec4(P,1.)).xyz,WN=mat3(iV)*N;float sky=step(2600.,z);
  vec3 c=texture2D(tS,v).rgb;float ao=texture2D(tO,v).r;
  /* shade where things meet: violet, never grey */c*=mix(vec3(.30,.24,.46),vec3(1.),mix(1.,ao,1.-sky));
  vec4 bl=texture2D(tB,v);float k=coc(z)*(1.-sky*.3);c=mix(c,bl.rgb*mix(vec3(.30,.24,.46),vec3(1.),mix(1.,ao,1.-sky)),smoothstep(.03,.22,k));
  vec3 g=vec3(0.);g+=max(textureLod(tH,v,2.5).rgb-1.05,0.)*.5+max(textureLod(tH,v,4.).rgb-.75,0.)*.7+max(textureLod(tH,v,5.5).rgb-.55,0.)*.7;c+=g*glow*vec3(1.05,.92,.80);
  vec3 raw=c*ex;
  /* pen lines: where one thing ends and another begins, and along sharp corners. The hand shakes a little */
  float wob=.6*(vnoise(fc*.045)-.5);vec2 w=px*(1.15*px.y*0.+1.)*(720.*px.y<1.?1./(720.*px.y)*.9:1.1);w*=1.+wob;
  float l=0.;if(sky<.5){float za=zz(v+vec2(w.x,0.)),zb=zz(v-vec2(w.x,0.)),zc=zz(v+vec2(0.,w.y)),zd=zz(v-vec2(0.,w.y));float gr=1./max(.12,abs(N.z/1.));float e=max(abs(za+zb-2.*z),abs(zc+zd-2.*z))/z;l=smoothstep(.010,.035,e/ (1.+.6*gr*.15));
   vec2 w2=w*1.0;vec3 n1=nn(v+w2,vp(v+w2)),n2=nn(v-w2,vp(v-w2)),n3=nn(v+vec2(w2.x,-w2.y),vp(v+vec2(w2.x,-w2.y))),n4=nn(v+vec2(-w2.x,w2.y),vp(v+vec2(-w2.x,w2.y)));float q=max(1.-dot(n1,n2),1.-dot(n3,n4));l=max(l,smoothstep(.25,.75,q)*.72*(1.-smoothstep(60.,240.,z)));}
  l*=.55+.45*smoothstep(.25,.6,vnoise(fc*.03+9.));float far=exp(-z*.0022);float focL=1.-smoothstep(.05,.3,k);
  vec3 col=raw;col*=mix(vec3(1.),vec3(.26,.17,.24),l*.80*line*mix(.25,1.,far)*focL);
  col=tone(col);float L=lu(col);
  /* hatching in the shade, laid on the real surface */float hc=abs(WN.y)>.75?W.x*.8+W.z*.6:W.y+(abs(WN.x)>abs(WN.z)?W.z:W.x)*.55;float hs=strokes(hc+.01*vnoise(W.xz*9.),smoothstep(.34,.05,L)*.62,7.)*(1.-sky)*focL*mix(.4,1.,far);col*=1.-hs*hat*.34*smoothstep(.012,.10,L);
  col=pow(col,vec3(1./2.2));
  /* mood */float l2=lu(col);col=mix(vec3(l2),col,sat);col=mix(col,col*col*(3.-2.*col),con);l2=lu(col);col+=(sh-.5)*.34*(1.-smoothstep(0.,.55,l2));col*=mix(vec3(1.),hi*2.,.55*smoothstep(.35,.95,l2));
  /* INK: a drawing on old paper. Colour is what is happening now, ink is a plan, a memory or a fear */
  if(inkM>.5){float pap=.5*vnoise(fc*.35)+.3*vnoise(fc*.09)+.2*vnoise(fc*.02);vec3 paper=mix(mix(vec3(.96,.90,.77),vec3(.90,.80,.62),pap*.7),mix(vec3(.93,.72,.47),vec3(.80,.52,.30),pap*.9),bur);
   float lr=lu(pow(tone(raw),vec3(1./2.2)));vec3 wash=paper*mix(vec3(1.),vec3(.72,.60,.52),smoothstep(.52,.30,lr+.10*(pap-.5)));wash*=mix(vec3(1.),vec3(.66,.55,.52),smoothstep(.26,.10,lr));
   float h1=strokes(hc,smoothstep(.62,.12,lr)*.78,5.5),h2=strokes(W.x*.7-W.y*.8+W.z*.5,smoothstep(.30,.02,lr)*.7,5.5);vec3 ik=mix(vec3(.24,.13,.12),vec3(.16,.05,.06),bur);vec3 d=mix(wash,ik,max(h1,h2)*.62*(1.-sky)*mix(.35,1.,far));d=mix(d,ik,min(1.,l*1.05)*mix(.35,1.,far));if(sky>.5)d=paper*(.97+.05*pap);
   /* the secret stays orange even in the drawing */vec3 cn=col;float keep=bur<.5?step(W.y,ink.y+.02)*smoothstep(-.1,.0,cn.r):smoothstep(.20,.42,cn.r-cn.b)*smoothstep(.10,.30,cn.r-cn.g)*smoothstep(.35,.6,cn.r);if(bur>.5)keep=smoothstep(.22,.42,cn.r-cn.b)*smoothstep(.45,.75,cn.r);keep*=bur>.5?1.:smoothstep(ink.y-.0006,ink.y+.0016,W.y)*step(length(W-ink.xyz),.24);d=mix(d,cn,keep*(bur>.5?.95:1.));
   float dist=sky>.5?length(eye-ink.xyz)+(bur>.5?260.:60.)+v.y*80.:length(W-ink.xyz);float ns=(fbm(W.xz*1.3/max(1.,inkR*.25)+W.y/max(1.,inkR*.3))-.48);float edge=(inkR-dist)/max(.05,inkR*.22+.02)+ns*3.2;float m=smoothstep(-.06,.06,edge);/* wet edge */float wet=exp(-abs(edge)*4.);
   if(bur>.5){col=mix(col,d,m);col=mix(col,vec3(1.,.62,.25),wet*.75*(1.-sky));}else{col=mix(d,col,m);col*=mix(vec3(1.),vec3(.80,.58,.48),wet*.55*(1.-m*.5));}}
  vec2 q=(v-.5)*vec2(asp/1.9,1.);col*=1.-vig*smoothstep(.14,.62,dot(q,q)*1.5);
  col*=.985+.03*vnoise(fc*.5);col+=(h31(vec3(fc,mod(t*24.,97.)))-.5)*.022;col=mix(col,vec3(.03,.025,.04),fade);gl_FragColor=vec4(col,1.);}`);
 const run=(m,rt)=>{qd.material=m;R.setRenderTarget(rt);R.render(sc,cm);};let W=0,Hh=0;
 return{U,render(scene,cam,o){const s=R.getDrawingBufferSize(new T.Vector2());if(s.x!==W||s.y!==Hh){W=s.x;Hh=s.y;A.setSize(W,Hh);for(const r of[H,O,O2,B])r.setSize(W>>1,Hh>>1);U.px.value.set(1/W,1/Hh);U.asp.value=W/Hh;}
  R.setRenderTarget(A);R.render(scene,cam);U.nf.value.set(cam.near,cam.far);U.iP.value.copy(cam.projectionMatrixInverse);U.iV.value.copy(cam.matrixWorld);U.eye.value.copy(cam.position);for(const k in o){const u=U[k];if(u.value&&u.value.isColor)u.value.setRGB(...o[k]);else if(Array.isArray(o[k]))u.value.set(...o[k]);else u.value=o[k];}
  run(half,H);run(occ,O);run(occ2,O2);run(blur,B);run(fin,null);}};}
