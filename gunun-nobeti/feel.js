(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.NOBET_FEEL=api})(typeof globalThis!=="undefined"?globalThis:this,function(){"use strict";
const labels={pass:"İçeri al",verify:"Teyit iste",deny:"Geri çevir"};
function decision(chosen,answer,left){const ok=chosen===answer;return {ok,points:ok?100+left:0,chosen,answer,label:labels[answer],title:ok?"✓ Doğru karar":"× Hatalı karar"}}
function choiceState(key,result){if(!result)return {mark:"",selected:false,correct:false,wrong:false,disabled:false,label:labels[key]};const selected=key===result.chosen,correct=key===result.answer;return {mark:correct?"✓":selected?"×":"",selected,correct,wrong:selected&&!correct,disabled:true,label:labels[key]+(selected?", kararın":"")+(correct?", doğru karar":selected?", hatalı karar":"")}}
function reportCue(reason,correct,total){return reason==="timeout"?"timeout":correct===total?"win":"page"}
function cueGate(){let until=-Infinity;return {reset(){until=-Infinity},allow(name,now){if(name==="confirm"||name==="wrong"){until=now+(name==="confirm"?490:320);return true}if(now<until)return false;until=now+(name==="page"?0:name==="tick"?240:0);return true}}}
return {labels,decision,choiceState,reportCue,cueGate};
});
