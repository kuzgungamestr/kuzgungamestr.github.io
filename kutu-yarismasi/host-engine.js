(function(root,factory){const x=factory(typeof module==="object"&&module.exports?require("./engine.js"):root.Kutu);if(typeof module==="object"&&module.exports)module.exports=x;else root.KUTU_HOST=x})(typeof globalThis!=="undefined"?globalThis:this,function(K){"use strict";
function create(rnd){return{game:K.fresh(rnd),selected:null,last:null,paused:false}}
function apply(s,action,value){const g=s.game;if(action==="pause"&&g.phase!=="done")return{...s,paused:!s.paused};if(s.paused||g.phase==="done")return s;if(action==="select"){if(!["choose","open"].includes(g.phase)||!Number.isInteger(value)||value<0||value>=K.VALUES.length||g.own===value||g.opened.includes(value))return s;return{...s,selected:s.selected===value?null:value}}
let n=g,last=s.last;if(action==="commit"&&s.selected!==null){n=g.phase==="choose"?K.choose(g,s.selected):K.open(g,s.selected);if(g.phase==="open"&&n!==g)last=s.selected}
else if(action==="decide"){n=K.decide(g,value);if(n!==g&&!value)last=null}
else if(action==="final")n=K.final(g,value);
return n===g?s:{...s,game:n,selected:null,last}}
function share(s){if(s.game.phase!=="done")return null;return "Kutu Kapışması • "+s.game.result.points.toLocaleString("tr-TR")+" oyun puanı. Sen de yeni kutularla dene: https://kuzgungames.com.tr/kutu-yarismasi/"}
return{create,apply,share};
});
