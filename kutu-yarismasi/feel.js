(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.KUTU_FEEL=api})(typeof globalThis!=="undefined"?globalThis:this,function(){"use strict";
const label=i=>String(i+1).padStart(2,"0"),fmt=n=>n.toLocaleString("tr-TR");
function boxes(g,selected=null,paused=false,last=null){
 return g.values.map((n,i)=>{const opened=g.opened.includes(i),own=g.own===i,chosen=selected===i;
 return {i,number:label(i),value:opened?fmt(n):null,opened,own,chosen,last:opened&&i===last,disabled:paused||opened||own||!["choose","open"].includes(g.phase),
 aria:opened?label(i)+" açıldı: "+fmt(n)+" puan":own?label(i)+" senin kutun":label(i)+" numaralı kutu"+(chosen?", seçildi":"")};
 });
}
function pool(values,remaining){const set=new Set(remaining);return values.map(n=>({value:fmt(n),removed:!set.has(n),aria:fmt(n)+" puan "+(set.has(n)?"kaldı":"açıldı")}))}
function syncBoxes(el,model,onClick,host=false){
 const doc=el.ownerDocument;
 if(el.children.length!==model.length){el.replaceChildren(...model.map(m=>{const b=doc.createElement("button"),num=doc.createElement("span"),small=doc.createElement("small");b.className="box";b.dataset.box=m.i;num.className="box-number";small.className="box-note";b.append(num,small);b.onclick=()=>onClick(m.i);return b}))}
 for(const m of model){const b=el.children[m.i];b.className=["box",m.opened?"opened":"",m.own?(host?"is-own":"own-box"):"",m.chosen?"selected":"",m.last?"last":""].filter(Boolean).join(" ");b.disabled=m.disabled;if(host)b.setAttribute("aria-pressed",String(m.chosen));b.setAttribute("aria-label",m.aria);
 const top=m.opened?m.value:m.number,bottom=m.opened?m.number+" AÇIK":m.own?"SENİN":m.chosen?"SEÇİLDİ":"";if(b.firstElementChild.textContent!==top)b.firstElementChild.textContent=top;if(b.lastElementChild.textContent!==bottom)b.lastElementChild.textContent=bottom;b.lastElementChild.hidden=!b.lastElementChild.textContent;
 }
}
function syncPool(el,model){
 const doc=el.ownerDocument;if(el.children.length!==model.length)el.replaceChildren(...model.map(()=>doc.createElement("span")));
 model.forEach((m,i)=>{const v=el.children[i];v.className="value"+(i>=10?" high":"")+(m.removed?" removed":"");if(v.textContent!==m.value)v.textContent=m.value;v.setAttribute("aria-label",m.aria)})
}
function nextBox(model,after=-1){for(let n=1;n<=model.length;n++){const i=(after+n+model.length)%model.length;if(!model[i].disabled)return i}return null}
function keyAction(focused,selected,phase,paused){if(paused||!["choose","open"].includes(phase))return null;if(Number.isInteger(focused)&&focused!==selected)return {action:"select",value:focused};return selected===null?null:{action:"commit"}}
function cueGate(){let next=-Infinity;return{reset(){next=-Infinity},allow(name,time){if(name==="finish")return true;if(time<next)return false;next=time+(name==="reveal"?462:352);return true}}}
return{label,fmt,boxes,pool,syncBoxes,syncPool,nextBox,keyAction,cueGate};
});
