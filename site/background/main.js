import {$ as effectScope,q as watch} from './vendor/B1_SKZdg.js';
import {mountBackground,backgroundState,grainDefaults,heroDefaults} from './vendor/CR8Qz-fc.js';
import {t as palettes} from './vendor/CUufEOvh.js';
import {settings} from './settings.js';
Object.assign(grainDefaults,settings.grain);
Object.assign(heroDefaults,settings.hero);
palettes.themeblue=settings.palette;
globalThis.backgroundSettings=settings;
const status=document.querySelector('#status');
const canvas=document.querySelector('#background');
const scope=effectScope();
let settleBackground;
export const backgroundReady = new Promise(resolve => { settleBackground = resolve; });
let settled=false;
function finishBackground(ready){
  if(settled)return;
  settled=true;
  settleBackground(ready);
}
function showError(){
  status.hidden=false;
  status.textContent='Animated backdrop unavailable. The Veil preview is still ready.';
  finishBackground(false);
}
window.addEventListener('backgrounderror',showError);
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finishBackground(false);}
else{
  setTimeout(()=>{if(!settled){status.hidden=false;status.textContent='Showing a still backdrop. Veil is ready to explore.';finishBackground(false);}},5000);
  try{scope.run(()=>{mountBackground(canvas,{preset:'home'});const state=backgroundState();watch(state.ready,ready=>{if(ready){status.hidden=true;finishBackground(true);}},{immediate:true});});}catch(error){console.error(error);showError();}
}
window.addEventListener('pagehide',()=>scope.stop(),{once:true});
