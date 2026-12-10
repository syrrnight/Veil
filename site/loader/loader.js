// DOM adapter for the captured Loader component (DjRDFmgJ.js).
// The progress/state machine and GSAP are unmodified captured modules.
import {q as watch} from './vendor/B1_SKZdg.js';
import {t as gsap} from './vendor/CvDoa17S.js';
import {n as getLoader,t as onPhase} from './vendor/BxBRZb5j.js';

export function mountLoader({wrapper=document.querySelector('.page-wrapper'),
  gpu=Promise.resolve(),font=document.fonts.ready,
  revealBackground=()=>Promise.resolve()}={}) {
  if(!wrapper) throw new Error('Missing .page-wrapper');
  const counter=wrapper.querySelector('.loader-wrapper');
  const content=wrapper.querySelector('.page-container');
  if(!counter || !content) throw new Error('Missing loader or content element');
  const loader=getLoader();
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    wrapper.dataset.loader='done';
    counter.remove();
    content.inert=false;
    return loader;
  }
  const number={value:0};
  let countTween;
  document.documentElement.classList.add('loader-active');
  content.inert=true;
  watch(loader.phase,phase=>{wrapper.dataset.loader=phase},{immediate:true});
  watch(loader.progress,progress=>{
    countTween=gsap.to(number,{value:progress*100,duration:.6,ease:'power2.out',overwrite:true,
      onUpdate:()=>{counter.textContent=String(Math.round(number.value));}});
  },{immediate:true});
  onPhase('revealing',async()=>{
    await countTween;
    await gsap.to(counter,{autoAlpha:0,duration:.8,ease:'power2.inOut'});
    loader.revealDone('loader');
  });
  onPhase('revealing',async()=>{
    try{await revealBackground()}catch(error){console.error('Background reveal failed',error)}
    finally{loader.revealDone('webgl')}
  });
  onPhase('done',()=>{
    counter.remove();content.inert=false;
    document.documentElement.classList.remove('loader-active');
  });
  loader.start();
  loader.track('gpu',Promise.resolve(gpu));
  loader.track('font',Promise.resolve(font));
  return loader;
}
