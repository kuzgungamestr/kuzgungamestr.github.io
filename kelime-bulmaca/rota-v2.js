/* Kelime Rotası: pure daily calendar, cell-first input, versioned records. */
(function(root,factory){const E=typeof module==='object'&&module.exports?require('./engine.js'):root.KROTA||typeof KROTA!=='undefined'&&KROTA;const api=factory(E);if(typeof module==='object'&&module.exports)module.exports=api;else root.ROTA_V2=api})(typeof globalThis!=='undefined'?globalThis:this,function(E){'use strict';
 const LEGACY=14,NEW_COUNT=90,ANCHOR='2026-12-24';
 // Set to the Istanbul date AFTER the actual successful deployment.
 const CUTOVER='2026-12-27';
 const alphabet=[...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'];
 const normalize=s=>String(s??'').normalize('NFC').toLocaleUpperCase('tr-TR').replace(/[^A-ZÇĞİÖŞÜ]/g,'');
 const fold=s=>normalize(s).replace(/[ÇĞİÖŞÜ]/g,c=>({Ç:'C',Ğ:'G',İ:'I',Ö:'O',Ş:'S',Ü:'U'}[c]));
 const equal=(a,b)=>normalize(a).length===normalize(b).length&&fold(a)===fold(b);
 const day=k=>Math.floor(Date.parse(k+'T00:00:00Z')/86400000);
 const mod=(n,d)=>((n%d)+d)%d;
 function dailyId(k,cutover=CUTOVER){return day(k)<day(cutover)?mod(day(k)-day(ANCHOR),LEGACY):LEGACY+mod(day(k)-day(cutover),NEW_COUNT)}
 function available(k,cutover=CUTOVER){const until=day(k),first=day(ANCHOR),split=day(cutover),set=new Set();for(let n=first;n<=Math.min(until,split-1,first+LEGACY-1);n++)set.add(mod(n-first,LEGACY));for(let n=split;n<=Math.min(until,split+NEW_COUNT-1);n++)set.add(LEGACY+n-split);return [...set]}
 const playable=(id,key,cutover=CUTOVER,legacyShared=false)=>Number.isInteger(id)&&id>=0&&id<LEGACY+NEW_COUNT&&(legacyShared&&id<LEGACY||available(key,cutover).includes(id));
 const cells=e=>E.positions(e).map(p=>p.key);
 function draftFromLegacy(entries,drafts,locked=new Map()){const typed={};for(const e of entries){const str=normalize(drafts?.[e.id]);cells(e).forEach((k,i)=>{if(str[i]&&!locked.has(k)&&!typed[k])typed[k]=str[i]})}return typed}
 const glyph=(s,k,locked)=>locked.get(k)||s.typed[k]||'';
 function word(entry,typed,locked=new Map()){return cells(entry).map(k=>locked.get(k)||typed[k]||'').join('')}
 function nextCell(entry,at,locked=new Map(),dir=1){const p=cells(entry);for(let i=at+dir;i>=0&&i<p.length;i+=dir)if(!locked.has(p[i]))return i;return at}
 function firstCell(p,s,e){const known=E.letters(p,s),ps=cells(e);let i=ps.findIndex(k=>!known.has(k)&&!s.typed[k]);if(i<0)i=ps.findIndex(k=>!known.has(k));return Math.max(0,i)}
 const earnedTrap=(p,s,id)=>p.id>=LEGACY&&p.trap===id&&!s.hints.some(k=>cells(p.entries.find(e=>e.id===id)).includes(k))&&!(s.trapErrors>0);
 const score=(s)=>Math.max(0,s.solved.length*100-(s.hints||[]).length*20-s.errors*10+(s.trapBonus?50:0));
 function status(s){return s.finished?'won':s.hard&&s.errors>=3?'lost':'playing'}
 function initial(p,hard=false){return {...E.initial(p),typed:{},ascii:{},hard:!!hard,trapBonus:false,trapErrors:0,lastWrong:{}}}
 function sanitize(p,raw,hard=false){
  const s={...E.sanitize(p,raw),typed:{},ascii:{},hard:!!hard,trapBonus:false,trapErrors:0,lastWrong:{}};
  if(!raw||raw.id!==p.id||!!raw.hard!==!!hard)return initial(p,hard);
  if(hard){s.hints=[];s.errors=Math.min(3,s.errors)}
  const valid=E.cells(p),known=E.letters(p,s);const source=raw.typed&&typeof raw.typed==='object'?raw.typed:draftFromLegacy(p.entries,s.drafts,known);
  for(const k of valid.keys()){if(known.has(k))continue;const v=normalize(source[k]);if(v.length===1&&alphabet.includes(v)){s.typed[k]=v;if(raw.typed?raw.ascii?.[k]===true:/^[A-Z]$/.test(v))s.ascii[k]=true}}
  s.trapErrors=Number.isInteger(raw.trapErrors)?Math.max(0,Math.min(9999,raw.trapErrors)):0;for(const e of p.entries){const fp=raw.lastWrong?.[e.id];if(typeof fp==="string"&&fp.length<=e.answer.length*3)s.lastWrong[e.id]=fp}
  s.trapBonus=raw.trapBonus===true&&s.solved.includes(p.trap)&&earnedTrap(p,s,p.trap);
  return s;
 }
 function syncDrafts(p,s){const known=E.letters(p,s);for(const e of p.entries){if(s.solved.includes(e.id)){delete s.drafts[e.id];continue}const ps=cells(e);const chars=ps.map(k=>glyph(s,k,known));const firstGap=chars.findIndex(c=>!c);s.drafts[e.id]=(firstGap===-1?chars:chars.slice(0,firstGap)).join('')}}
 function setLetter(p,s,id,at,raw,physical=false){
  if(status(s)!=='playing')return {changed:false,at};const e=p.entries.find(x=>x.id===id);if(!e||s.solved.includes(id))return {changed:false,at};
  const ps=cells(e),k=ps[at],known=E.letters(p,s),v=normalize(raw);if(!k||known.has(k)||v.length!==1||!alphabet.includes(v))return {changed:false,at};
  const changed=s.typed[k]!==v||!!s.ascii[k]!==!!(physical&&/^[A-Za-z]$/.test(raw));s.typed[k]=v;if(physical&&/^[A-Za-z]$/.test(raw))s.ascii[k]=true;else delete s.ascii[k];syncDrafts(p,s);
  return {changed,at:nextCell(e,at,known,1)};
 }
 function erase(p,s,id,at){
  if(status(s)!=='playing')return {changed:false,at};const e=p.entries.find(x=>x.id===id);if(!e||s.solved.includes(id))return {changed:false,at};const ps=cells(e),known=E.letters(p,s);let k=ps[at];
  if(known.has(k)||!s.typed[k]){const prev=nextCell(e,at,known,-1);if(prev!==at){at=prev;k=ps[prev]}}
  if(known.has(k)||!s.typed[k])return {changed:false,at};delete s.typed[k];delete s.ascii[k];syncDrafts(p,s);return {changed:true,at};
 }
 function submit(p,s,id){
  if(status(s)!=='playing')return 'ignored';const e=p.entries.find(x=>x.id===id);if(!e||s.solved.includes(id))return 'ignored';
  const known=E.letters(p,s),ps=cells(e);if(ps.some(k=>!glyph(s,k,known)))return 'length';
  const valid=ps.every((k,i)=>{const v=glyph(s,k,known);return v===e.answer[i]||(!known.has(k)&&s.ascii[k]===true&&fold(v)===fold(e.answer[i]))});
  if(!valid){const fp=ps.map(k=>glyph(s,k,known)).join('');if(s.lastWrong[id]===fp)return 'same';s.lastWrong[id]=fp;s.errors=Math.min(s.hard?3:9999,s.errors+1);if(id===p.trap)s.trapErrors=Math.min(9999,s.trapErrors+1);return status(s)==='lost'?'lost':'wrong'}
  if(earnedTrap(p,s,id))s.trapBonus=true;delete s.lastWrong[id];s.solved.push(id);for(const k of ps){delete s.typed[k];delete s.ascii[k]}s.finished=s.solved.length===p.entries.length;syncDrafts(p,s);return s.finished?'finished':'correct';
 }
 function hint(p,s,id){if(status(s)!=='playing'||s.hard)return null;const pos=E.hint(p,s,id);if(pos){delete s.typed[pos.key];delete s.ascii[pos.key];if(s.trapBonus&&p.trap){const e=p.entries.find(x=>x.id===p.trap);if(e&&cells(e).includes(pos.key))s.trapBonus=false}syncDrafts(p,s)}return pos}
 function target(id,raw,key,cutover=CUTOVER){
  if(!/^(0|[1-9]\d{0,2})$/.test(String(id)))return null;const n=Number(id);
  if(n<LEGACY&&typeof raw==="string"&&!raw.startsWith("v2-")){const old=E.target(String(id),raw,LEGACY);return old&&playable(n,key,cutover,true)?{...old,hard:false,bonus:false,version:1}:null}
  if(!playable(n,key,cutover,n<LEGACY)||typeof raw!=='string')return null;
  const m=/^v2-([nh])-(\d{1,3})-([0-3])-(\d{1,4})-([01])$/.exec(raw);if(!m)return null;
  const hard=m[1]==='h',points=+m[2],hints=+m[3],errors=+m[4],bonus=m[5]==='1';
  if(n<LEGACY&&(!hard||bonus)||hard&&(hints!==0||errors>=3)||points!==Math.max(0,600-20*hints-10*errors+(bonus?50:0)))return null;
  return {id:n,points,hints,errors,bonus,hard,version:2};
 }
 function shareToken(p,s){if(status(s)!=='won')return null;if(p.id<LEGACY&&!s.hard)return [score(s),s.hints.length,s.errors].join('-');return ['v2',s.hard?'h':'n',score(s),s.hints.length,s.errors,s.trapBonus?1:0].join('-')}
 function compare(s,t){return Math.sign(score(s)-t.points||t.hints-s.hints.length||t.errors-s.errors)}
 return {LEGACY,NEW_COUNT,CUTOVER,alphabet,normalize,fold,equal,dailyId,available,playable,cells,draftFromLegacy,word,glyph,nextCell,firstCell,earnedTrap,score,status,initial,sanitize,setLetter,erase,submit,hint,target,shareToken,compare};
});
