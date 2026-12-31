/* Kelime Rotası — standalone crossword game logic; deterministic, local-only. */
'use strict';
const KROTA=(()=>{
const normalize=s=>String(s??'').normalize('NFC').toLocaleUpperCase('tr-TR').replace(/[^A-ZÇĞİÖŞÜ]/g,'');
const positions=e=>[...e.answer].map((c,i)=>({x:e.x+(e.dir==='across'?i:0),y:e.y+(e.dir==='down'?i:0),c,key:(e.x+(e.dir==='across'?i:0))+','+(e.y+(e.dir==='down'?i:0))}));
const dateKey=(date=new Date())=>{const d=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);const obj=Object.fromEntries(d.map(x=>[x.type,x.value]));return obj.year+'-'+obj.month+'-'+obj.day};
const dayNumber=key=>Math.floor(Date.parse(key+'T00:00:00Z')/86400000);
const dayKey=n=>new Date(n*86400000).toISOString().slice(0,10);
const choose=(key,total)=>((dayNumber(key)-dayNumber('2026-12-24'))%total+total)%total;
const cells=p=>{const a=new Map();for(const e of p.entries)for(const x of positions(e)){if(!a.has(x.key))a.set(x.key,{...x,entries:[],num:0});const c=a.get(x.key);if(c.c!==x.c)throw Error('Kesişim hatası');c.entries.push(e.id);if(x.x===e.x&&x.y===e.y)c.num=e.num}return a};
const initial=p=>({id:p.id,solved:[],hints:[],errors:0,drafts:{},finished:false});
const sanitize=(p,obj)=>{const s=initial(p);if(!obj||obj.id!==p.id)return s;const c=cells(p),valid=new Set(p.entries.map(e=>e.id));if(Array.isArray(obj.solved))s.solved=[...new Set(obj.solved.filter(v=>valid.has(v)))];if(Array.isArray(obj.hints))s.hints=[...new Set(obj.hints.filter(v=>c.has(v)))].slice(0,3);s.errors=Number.isInteger(obj.errors)?Math.max(0,Math.min(9999,obj.errors)):0;if(obj.drafts&&typeof obj.drafts==='object')for(const e of p.entries)s.drafts[e.id]=normalize(obj.drafts[e.id]).slice(0,e.answer.length);s.finished=s.solved.length===p.entries.length;return s};
const letters=(p,s)=>{const m=new Map();for(const e of p.entries)if(s.solved.includes(e.id))for(const pos of positions(e))m.set(pos.key,pos.c);const c=cells(p);for(const k of s.hints)if(c.has(k))m.set(k,c.get(k).c);return m};
function submit(p,s,id,word){const e=p.entries.find(e=>e.id===id);if(!e||s.finished||s.solved.includes(id))return 'ignored';const guess=normalize(word);if(guess.length!==e.answer.length)return 'length';if(guess!==e.answer){s.errors=Math.min(9999,s.errors+1);s.drafts[id]=guess;return 'wrong'}s.solved.push(id);delete s.drafts[id];s.finished=s.solved.length===p.entries.length;return s.finished?'finished':'correct'}
function hint(p,s,id){if(s.finished||s.hints.length>=3)return null;const e=p.entries.find(x=>x.id===id);if(!e||s.solved.includes(id))return null;const known=letters(p,s);const pos=positions(e).find(pos=>!known.has(pos.key));if(!pos)return null;s.hints.push(pos.key);return pos}
const score=(s)=>Math.max(0,s.solved.length*100-s.hints.length*20-s.errors*10);
function streak(days,key){let n=dayNumber(key);if(!days[key]?.finished)n--;let sum=0;while(sum<60&&days[dayKey(n)]?.finished){sum++;n--}return sum}
// Every shared target describes a completed six-word board, not a verified server record.
const compare=(s,t)=>Math.sign(score(s)-t.points||t.hints-s.hints.length||t.errors-s.errors);
function target(id,raw,total){
 if(typeof id!=='string'||!/^(0|[1-9]\d{0,2})$/.test(id)||+id>=total||typeof raw!=='string'||!/^\d{1,3}-[0-3]-\d{1,4}$/.test(raw))return null;
 const [points,hints,errors]=raw.split('-').map(Number);
 if(points>600||errors>9999||points!==Math.max(0,600-hints*20-errors*10))return null;
 return {id:+id,points,hints,errors};
}
return {compare,target,normalize,positions,dateKey,dayNumber,dayKey,choose,cells,initial,sanitize,letters,submit,hint,score,streak};
})();
if(typeof module==='object'&&module.exports)module.exports=KROTA;
