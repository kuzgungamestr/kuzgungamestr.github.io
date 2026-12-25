(function(root,f){const api=f();if(typeof module==='object')module.exports=api;else root.CityFeel=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
function clues(known,tier,elapsed,duration,review=false){
 // Locked rows contain only a label; actual clue text is never copied into their hidden DOM.
 return known.map((text,i)=>{const opened=i<=tier||review;return {opened,text:opened?text:i===tier+1?Math.max(1,Math.ceil((i*duration*1000/3-elapsed)/1000))+' sn sonra açılır':'Kilitli ipucu'}})
}
function feedback(r,city,fact,timeout){
 return {kind:r.correct?'correct':r.choice?'wrong':'timeout',title:r.correct?'✓ Doğru · '+city+' · +'+r.points+' puan':r.choice?'× Doğru cevap: '+city:timeout?'Süre doldu · '+city:'Cevap verilmedi · '+city,detail:fact};
}
function mark(id,q,r){return id===q.case.id?'✓ DOĞRU CEVAP':id===r.choice&&!r.correct?'× SEÇİMİN':''}
return {clues,feedback,mark};
});
