import * as T from 'three';import {film} from './film.js';
const c=document.querySelector('canvas'),r=new T.WebGLRenderer({canvas:c,antialias:false,preserveDrawingBuffer:true});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.outputColorSpace=T.SRGBColorSpace;
window.size=(w,h)=>{r.setPixelRatio(1);r.setSize(w,h,false);};size(960,540);const F=film(r);window.F=F;window.shot=(t,q=.9)=>{F.draw(t);return c.toDataURL('image/jpeg',q);};window.READY=1;
