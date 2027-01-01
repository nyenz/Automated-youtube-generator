/* paint on everything: soft colour changes, brush marks, rain streaks, wear. And coloured noise shared by all */
export const NOISE=`float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vnoise(vec2 p){return vn3(vec3(p,1.7));}
float fbm(vec2 p){return .5*vnoise(p)+.27*vnoise(p*2.03+3.1)+.14*vnoise(p*4.1+7.7)+.07*vnoise(p*8.3);}
`;
export const look=s=>s;
/* for the world: object position, fades when too fine to see */
export const painted=(m,strength=1)=>{const old=m.onBeforeCompile;m.onBeforeCompile=s=>{if(old)old(s);s.vertexShader='varying vec3 vOb;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position;\n#ifdef USE_INSTANCING\nvOb=(instanceMatrix*vec4(position,1.)).xyz;\n#endif\n');
 s.fragmentShader='varying vec3 vOb;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {float fw=length(fwidth(vOb));vec3 P=vOb;float a=0.,w;
  w=smoothstep(8.,2.,fw);a+=w*.9*(vn3(P*.11)-.5);w=smoothstep(1.2,.3,fw);a+=w*.8*(vn3(P*vec3(.9,.35,.9))-.5);w=smoothstep(.16,.04,fw);a+=w*.55*(vn3(P*vec3(7.,1.6,7.))-.5);w=smoothstep(.02,.005,fw);a+=w*.40*(vn3(P*vec3(46.,13.,46.))-.5);
  float h=vn3(P*.43+9.)-.5;diffuseColor.rgb*=1.+${strength.toFixed(2)}*.55*a;diffuseColor.rgb*=1.+${strength.toFixed(2)}*h*vec3(.16,.02,-.15);}`);};const k=m.customProgramCacheKey;m.customProgramCacheKey=()=>'paint'+strength+(m.userData.key||'');return m;};
