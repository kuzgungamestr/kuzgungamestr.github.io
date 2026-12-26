/* Separate ticket-era storage. Legacy dictionaries/scores are never overwritten. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./engine.js'):KROTA,typeof module==='object'&&module.exports?require('./rota-v2.js'):ROTA_V2,typeof module==='object'&&module.exports?require('./rota-v3.js'):RotaMotor);if(typeof module==='object'&&module.exports)module.exports=api;else {let store;try{store=root.localStorage}catch{}root.RotaStore=api.create(PUZZLES,store||{getItem(){return null},setItem(){}})}})(typeof globalThis!=='undefined'?globalThis:this,(E,V,M)=>{
'use strict';
const KEY='kuzgun-kelime-rotasi-v3',OLD='kuzgun-kelime-rotasi-v1';
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
function readObj(st,k){try{const v=JSON.parse(st.getItem(k)||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}}
function sanitize(p,raw,hard,seed,legacyRaw=null){
 const s=M.initial(p,{hard,seed,steal:true});if(!raw||raw.id!==p.id||!!raw.hard!==hard||String(raw.seed)!==String(seed))return s;
 const ids=p.entries.map(e=>e.id),valid=new Set(ids),solved=Array.isArray(raw.solved)?[...new Set(raw.solved.filter(x=>valid.has(x)))]:[];
 const legacy=legacyRaw&&legacyRaw.id===p.id?V.sanitize(p,legacyRaw,hard):null;const migrated=raw.migrated===true&&legacy&&V.status(legacy)==='playing';const prefix=migrated?legacy.solved:[];s.migrated=!!migrated;s.legacyPenalty=migrated?legacy.hints.length*20:0;
 // Ordinary completed words are strictly ordered. Existing imported words keep their actual completion order.
 s.solved=[...prefix];const order=ids.filter(id=>!prefix.includes(id));for(const id of order){if(solved[s.solved.length]!==id)break;s.solved.push(id)}
 const strict=hard?3:9999;
 for(const id of ids)s.attempts[id]=Number.isInteger(raw.attempts?.[id])?Math.min(strict,Math.max(0,raw.attempts[id])):0;
 s.mistakes=Math.min(strict,Object.values(s.attempts).reduce((a,b)=>a+b,0));
 s.paid=Array.isArray(raw.paid)?[...new Set(raw.paid.filter(id=>s.stolen[id]&&(s.solved.includes(id)||id===(ids.find(x=>!s.solved.includes(x))||ids.at(-1)))))]:[];
 s.reclaimed=Object.keys(s.stolen).filter(id=>s.solved.includes(id)||s.paid.includes(id));
 s.series=0;for(const id of s.solved){if(prefix.includes(id)){s.awards[id]=100;continue}if(s.attempts[id])s.series=0;s.awards[id]=100+(s.stolen[id]&&!s.paid.includes(id)?50:0)+10*s.series;s.series++}
 const active=ids.find(id=>!s.solved.includes(id))||ids.at(-1);if(s.attempts[active])s.series=0;
 s.finished=s.solved.length===ids.length;s.lost=!s.finished&&hard&&s.mistakes>=3;
 s.penalty=10*s.mistakes+20*s.paid.length+s.legacyPenalty;
 s.active=active;const allowed=M.open(p,s,s.active),dict=raw.typed&&typeof raw.typed==='object'?raw.typed:{};
 if(!s.finished&&!s.lost)for(const x of allowed){let c=E.normalize(dict[x.key]);if(c.length===1&&M.ALPHABET.includes(c)){s.typed[x.key]=c;s.ascii[x.key]=raw.ascii?.[x.key]===true&&/^[A-Z]$/.test(c)}}
 // Paid letter remains an automatically placed correct tile, including after reload.
 if(!s.finished&&!s.lost&&s.paid.includes(s.active)){const k=s.stolen[s.active],x=E.positions(p.entries.find(e=>e.id===s.active)).find(v=>v.key===k);if(x){s.typed[k]=x.c;s.ascii[k]=false}}
 s.usedAsk=!hard&&raw.usedAsk===true;
 s.asked=Array.isArray(raw.asked)&&s.usedAsk?raw.asked.slice(0,1).filter(x=>typeof x.key==='string'&&E.cells(p).has(x.key)&&M.ALPHABET.includes(x.letter)&&[0,1,2].includes(x.sure)):[];
 if(allowed.some(x=>x.key===raw.cursor))s.cursor=raw.cursor;
 return s;
}
function create(P,st){
 function base(){const a=readObj(st,KEY);return {normal:a.normal&&typeof a.normal==='object'?a.normal:{},hard:a.hard&&typeof a.hard==='object'?a.hard:{},legacy:a.legacy&&typeof a.legacy==='object'?a.legacy:{}}}
 function write(a){try{st.setItem(KEY,JSON.stringify(a))}catch{}}
 function importLegacy(){const a=base();let changed=false;
  for(const hard of [false,true]){const records=readObj(st,OLD+(hard?'-zor':''));
   for(const [date,raw] of Object.entries(records)){if(!datePattern.test(date)||!P[raw?.id])continue;const p=P[raw.id],s=V.sanitize(p,raw,hard),status=V.status(s);
    if(status==='won'||status==='lost'){const key=date+(hard?'-h':'-n');if(!a.legacy[key]){a.legacy[key]={date,id:p.id,theme:p.theme,points:V.score(s),legacy:true,hard,finished:status==='won',status};changed=true}}
   }
  }
  if(changed)write(a);return a;
 }
 importLegacy();
 function oldRaw(date,hard){return readObj(st,OLD+(hard?'-zor':''))[date]}
 function read(date,hard){const p=P[V.dailyId(date)],raw=base()[hard?'hard':'normal'][date],old=oldRaw(date,hard);if(!p)return null;if(raw)return sanitize(p,raw,hard,date,old);
  if(!old||old.id!==p.id)return null;const o=V.sanitize(p,old,hard);if(V.status(o)!=='playing'||(!o.solved.length&&!o.errors&&!Object.keys(o.typed).length&&!o.hints.length))return null;
  const n=M.initial(p,{hard,seed:date,steal:true});n.migrated=true;n.solved=[...o.solved];n.active=p.entries.find(e=>!n.solved.includes(e.id))?.id||p.entries[0].id;n.attempts[n.active]=o.errors;n.typed={...o.typed,...Object.fromEntries(E.letters(p,o))};n.ascii=o.ascii;return sanitize(p,n,hard,date,old)
 }
 function save(date,state){if(!datePattern.test(date))return false;const p=P[V.dailyId(date)];if(!p||p.id!==state.id)return false;const a=base(),table=a[state.hard?'hard':'normal'],old=table[date]&&sanitize(p,table[date],state.hard,date,oldRaw(date,state.hard));
  if(old&&M.status(old)!=='playing')return false;table[date]=sanitize(p,state,state.hard,date,oldRaw(date,state.hard));write(a);return true}
 function record(date,p,state){return save(date,state)}
 function all(){const a=importLegacy(),r=[...Object.values(a.legacy)];for(const [mode,hard] of [['normal',false],['hard',true]])for(const [date,s] of Object.entries(a[mode])){
  if(!datePattern.test(date))continue;const p=P[V.dailyId(date)];if(!p)continue;const n=sanitize(p,s,hard,date,oldRaw(date,hard));if(M.status(n)!=='playing')r.push({date,id:p.id,theme:p.theme,points:M.score(n),hard,finished:n.finished,legacy:false,status:M.status(n)})}
  return r.sort((a,b)=>b.date.localeCompare(a.date)||Number(a.legacy)-Number(b.legacy));
 }
 function streak(date){const a=all(),set=new Set(a.filter(x=>x.finished&&!x.hard).map(x=>x.date));let n=E.dayNumber(date);if(!set.has(E.dayKey(n)))n--;let count=0;while(set.has(E.dayKey(n))){count++;n--}return count}
 function share(p,s){if(!s.finished)return null;const seed=datePattern.test(s.seed)?'d'+s.seed.replaceAll('-',''):'p'+p.id;return ['v3',s.hard?'h':'n',M.score(s),seed].join('-')}
 function target(id,raw,today){if(!/^\d{1,3}$/.test(String(id))||!P[+id]||!V.playable(+id,today,V.CUTOVER,+id<V.LEGACY))return null;const m=/^v3-([nh])-(\d{1,3})-(d\d{8}|p\d{1,3})$/.exec(raw);if(!m||+m[2]>900)return null;
  const seed=m[3][0]==='d'?m[3].slice(1,5)+'-'+m[3].slice(5,7)+'-'+m[3].slice(7,9):'hat-'+m[3].slice(1);
  if(m[3][0]==='d'){if(!Number.isFinite(Date.parse(seed+'T12:00:00Z'))||V.dailyId(seed)!==+id||seed>today)return null}else if(+m[3].slice(1)!==+id)return null;
  return {id:+id,hard:m[1]==='h',points:+m[2],seed,version:3}
 }
 return {read,save,record,all,streak,share,target,key:KEY,sanitizeState:(p,raw,hard,seed)=>sanitize(p,raw,hard,seed)};
}
return {create,sanitize,KEY,OLD}
});
