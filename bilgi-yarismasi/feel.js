(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.BILGI_FEEL=api})(typeof globalThis!=="undefined"?globalThis:this,function(){"use strict";
const fmt=n=>Number(n).toLocaleString("tr-TR");
function model(g,host=false,paused=false){
 const q=g.deck[g.index],reveal=g.phase==="reveal",labels=host?["1","2","3","4"]:["A","B","C","D"];
 const answers=q.choices.map((choice,i)=>{const eliminated=g.eliminated.includes(i),selected=g.selected===i;
 const kind=reveal&&i===q.answer?"right":reveal&&i===g.last.selected?"wrong":eliminated?"eliminated":selected?"selected":"";
 const mark=kind==="right"?"✓":kind==="wrong"?"×":kind==="eliminated"?"−":kind==="selected"?"●":"";
 const detail={right:"Doğru cevap",wrong:"Yanlış cevap",eliminated:"Elendi",selected:"Seçildi"}[kind];
 return{choice,label:labels[i],kind,mark,disabled:paused||reveal||eliminated,selected,accessible:labels[i]+" "+choice+(detail?", "+detail:"")};
 });
 let title="",detail="",tone="",source=null;
 if(paused){title="Yayın beklemede";detail="Boşluk ile sürdür."}
 else if(reveal){tone=g.last.ok?"correct":"incorrect";title=g.last.ok?"✓ Doğru! "+fmt(g.earned)+" puan":"× Doğru cevap: "+q.choices[q.answer];detail=q.why;if(g.last.ok&&[3,7].includes(g.correct))title="✓ Garanti: "+fmt(g.safe)+" puan";if(!g.last.ok)detail+=" Garanti: "+fmt(g.safe)+" puan.";source=q.source||null}
 else if(g.secondMessage){tone="retry";title="İkinci hakkın açık";detail=g.selected===null?"İlk seçimin elendi. Bir şık daha seç.":"Seçilen: "+labels[g.selected]+". Son kararı kilitle."}
 else if(g.selected!==null){title="Seçilen: "+labels[g.selected];detail="Son kararını kilitle."}
 else{title=host?"Sohbete 1–4 yazdır":"Bir şık seç";detail=host?"Seçimi işaretle, sonra kilitle.":"Kararını vermek için süren sınırsız."}
 const notes=[];if(!reveal&&!paused){if(g.hint)notes.push("İpucu: "+q.hint);if(g.armed)notes.push("İkinci hak hazır.");if(g.used.half&&g.eliminated.length&&!g.secondMessage)notes.push("Elendi: "+g.eliminated.map(i=>labels[i]).join(", ")+".")}
 return{answers,tone,title,detail,source,notes,phase:reveal?"reveal":"question",safeMark:reveal&&g.last.ok&&[3,7].includes(g.correct)};
}
function syncAnswers(container,m,choose){
 const doc=container.ownerDocument;
 if(container.children.length!==4){container.replaceChildren(...m.answers.map((_,i)=>{const b=doc.createElement("button"),l=doc.createElement("span"),t=doc.createElement("span"),mark=doc.createElement("span");b.className="answer";b.dataset.answer=i;l.className="label";t.className="answer-text";mark.className="answer-mark";mark.setAttribute("aria-hidden","true");b.append(l,t,mark);b.onclick=()=>choose(i);return b}))}
 m.answers.forEach((a,i)=>{const b=container.children[i];b.className="answer"+(a.kind?" "+a.kind:"");b.disabled=a.disabled;b.setAttribute("aria-pressed",String(a.selected));b.setAttribute("aria-label",a.accessible);b.children[0].textContent=a.label;b.children[1].textContent=a.choice;b.children[2].textContent=a.mark;});
}
function feedback(el,m){
 el.className="feedback"+(m.tone?" "+m.tone:"");const d=el.ownerDocument,t=d.createElement("strong"),p=d.createElement("span");t.className="feedback-title";t.textContent=m.title;p.className="feedback-detail";p.textContent=m.detail;el.replaceChildren(t,p);if(m.source){const a=d.createElement("a");a.href=m.source.url;a.target="_blank";a.rel="noopener noreferrer";a.className="source-link";a.textContent="Kaynak: "+m.source.label+" ↗";el.append(a)}
}
return{model,syncAnswers,feedback};
});
