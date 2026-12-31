/* Kendi kodunda ölçüm bağlantısı olmayan sayfalar: hangi ekran açıksa ona bakar, oyunu değiştirmez.
   Satranç, Közbekçi ve online odalar. İzin satırı ve sayım kuralları ötekilerle aynı: ALL-GAME-METRICS.md */
(function(root){
'use strict';
const ONLINE={kutu:'kutu-yarismasi',fener:'fener-ve-poyraz',plaka:'plaka-oyunu',satranc:'satranc-aksam-masasi',tavla:'tavla-oyna',mangala:'mangala-oyna',okey:'okey-oyna'};
const EKRAN={
 '/satranc-aksam-masasi/':{yeniden:'#again,#rematch',oku(doc){
  const v=doc.body.dataset.view||'menu',ad=doc.getElementById('modeLabel')?.textContent||'';
  return {phase:v==='playing'?(doc.querySelector('dialog[open]')?'pause':'play'):v==='result'?'result':'menu',active:true,stage:1,turnBased:true,
   mode:/AYNI CİHAZ/.test(ad)?'duo':/GÜNÜN/.test(ad)?'daily':/OKUL|TAKTİK|ATÖLYE|YARDIMSIZ/.test(ad)?'practice':'solo'}
 }},
 '/kozbekci/':{yeniden:'#quit,#again,#retry',oku(doc){
  const on=id=>doc.getElementById(id)?.classList.contains('on');
  return {phase:on('title')?'menu':on('end')?'result':on('pause')||on('shop')?'pause':'play',active:true,mode:'standard',stage:Number(/\d+/.exec(doc.getElementById('phase')?.textContent||'')?.[0])||1}
 }},
 '/online/':{oku(doc){
  const oda=doc.getElementById('room'),kod=doc.body.dataset.oyun;
  /* Mahalle Maçı online turunu kendi sayfası sayar, iki kez yazılmasın. */
  if(kod==='mac')return null;
  const hal=oda&&!oda.hidden?oda.dataset.hal:null;
  return {game:ONLINE[kod],phase:hal==='done'?'result':hal==='play'?(doc.getElementById('overlay')?.hidden===false?'pause':'play'):'menu',active:true,mode:'online',stage:1,turnBased:kod!=='fener'}
 }}
};
if(typeof module!=='undefined'&&module.exports){module.exports={EKRAN,ONLINE};return}
const e=EKRAN[root.location.pathname],doc=root.document;if(!e)return;
if(e.yeniden)doc.addEventListener('click',ev=>{if(ev.target.closest?.(e.yeniden))root.HrafelGameSession?.restart()},true);
root.HrafelGameSession?.watch(()=>e.oku(doc));
})(typeof window!=='undefined'?window:null);
