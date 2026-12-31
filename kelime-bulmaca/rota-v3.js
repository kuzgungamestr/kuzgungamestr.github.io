/* Kelime Rotası: world state, independent from renderer and storage. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./engine.js'):KROTA);if(typeof module==='object'&&module.exports)module.exports=api;else root.RotaMotor=api})(typeof globalThis!=='undefined'?globalThis:this,E=>{
'use strict';
const ALPHABET=[...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'];
const Q=[...'QWERTYUIOPĞÜASDFGHJKLŞİZXCVBNMÖÇ'].filter(x=>ALPHABET.includes(x));
const fold=x=>E.normalize(x).replace(/[ÇĞİÖŞÜ]/g,c=>({Ç:'C',Ğ:'G',İ:'I',Ö:'O',Ş:'S',Ü:'U'}[c]));
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function rng(seed){let a=hash(seed);return ()=>{a|=0;a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function shuffle(list,key){const a=[...list],r=rng(key);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const positions=e=>E.positions(e);
const entry=(p,id)=>p.entries.find(x=>x.id===id);
const known=(p,s)=>E.letters(p,{solved:s.solved,hints:[]});
function stolenPlan(p,seed){const board=E.cells(p),eligible=p.entries.filter(e=>positions(e).filter(x=>board.get(x.key).entries.length===1).length>=1);return Object.fromEntries(shuffle(eligible,seed+'-kuzgo').slice(0,3).map(e=>[e.id,shuffle(positions(e).filter(x=>board.get(x.key).entries.length===1),seed+e.id+'-letter')[0].key]))}
function initial(p,{hard=false,seed=p.id,steal=false}={}){return {id:p.id,hard,seed:String(seed),steal:!!steal,stolen:steal?stolenPlan(p,seed):{},reclaimed:[],paid:[],usedAsk:false,asked:[],solved:[],typed:{},ascii:{},attempts:{},awards:{},mistakes:0,penalty:0,series:0,finished:false,lost:false,active:p.entries[0].id,cursor:null,rack:null}}
const status=s=>s.finished?'won':s.lost?'lost':'playing';
function blockedKey(s,id){return s.stolen[id]&&!s.reclaimed.includes(id)?s.stolen[id]:null}
function letters(p,s){return {...s.typed,...Object.fromEntries(known(p,s))}}
function open(p,s,id=s.active){const e=entry(p,id),locked=known(p,s),stolen=blockedKey(s,id),paid=s.paid.includes(id)?s.stolen[id]:null;return e?positions(e).filter(v=>!locked.has(v.key)&&v.key!==stolen&&v.key!==paid):[]}
function cursor(p,s,id=s.active){const a=open(p,s,id);return a.find(v=>v.key===s.cursor&&!s.typed[v.key])?.key||a.find(v=>!s.typed[v.key])?.key||null}
function setActive(p,s,id,key=null){if(status(s)!=='playing'||!entry(p,id)||s.solved.includes(id))return false;if(s.active!==id||key&&key!==s.cursor)s.rack=null;s.active=id;s.cursor=open(p,s,id).find(x=>x.key===key)?.key||null;return true}
function put(p,s,raw,physical=false,key=null){if(status(s)!=='playing'||s.solved.includes(s.active))return null;const val=E.normalize(raw);if(val.length!==1||!ALPHABET.includes(val))return null;const valid=open(p,s,s.active);const at=key&&valid.some(x=>x.key===key)?key:cursor(p,s);if(!at||s.typed[at])return null;s.typed[at]=val;s.ascii[at]=physical&&/^[a-z]$/i.test(raw);s.cursor=null;return {key:at,letter:val}}
function remove(p,s,key=null){if(status(s)!=='playing')return null;const a=open(p,s,s.active);const at=key&&a.some(x=>x.key===key&&s.typed[key])?key:[...a].reverse().find(x=>s.typed[x.key])?.key;if(!at)return null;const letter=s.typed[at];delete s.typed[at];delete s.ascii[at];s.cursor=at;s.rack=null;return {key:at,letter}}
const compare=(got,expect,ascii)=>got===expect||ascii&&fold(got)===fold(expect);
function ready(p,s,id=s.active){return !!entry(p,id)&&!s.solved.includes(id)&&status(s)==='playing'&&open(p,s,id).every(x=>!!s.typed[x.key])}
function check(p,s,id=s.active){if(!ready(p,s,id))return {type:'ignored'};const e=entry(p,id),places=positions(e),locked=known(p,s),stolen=blockedKey(s,id);
 const wrong=places.filter(x=>x.key!==stolen&&!locked.has(x.key)&&!compare(s.typed[x.key],x.c,s.ascii[x.key])).map(x=>x.key);
 if(wrong.length){const dropped=wrong.map(k=>({key:k,letter:s.typed[k]}));for(const k of wrong){delete s.typed[k];delete s.ascii[k]}s.mistakes++;s.attempts[id]=(s.attempts[id]||0)+1;s.penalty+=10;s.series=0;s.lost=s.hard&&s.mistakes>=3;s.cursor=wrong[0];s.rack=null;return {type:s.lost?'lost':'wrong',dropped,id}}
 const bonus=stolen?50:0;
 if(stolen)s.reclaimed.push(id);
 const gained=100+bonus+s.series*10;s.awards[id]=gained;s.series++;s.solved.push(id);for(const x of places){delete s.typed[x.key];delete s.ascii[x.key]}
 s.finished=s.solved.length===p.entries.length;s.cursor=null;s.rack=null;
 return {type:s.finished?'won':'correct',id,gained,bonus,stolen,positions:places}
}
function recover(p,s){const id=s.active,k=blockedKey(s,id);if(status(s)!=='playing'||!k)return null;s.reclaimed.push(id);s.paid.push(id);s.penalty+=20;const x=positions(entry(p,id)).find(x=>x.key===k);s.typed[k]=x.c;s.ascii[k]=false;s.rack=null;return {key:k,letter:x.c}}
function ask(p,s){if(s.hard||s.usedAsk||status(s)!=='playing')return null;const e=entry(p,s.active),a=open(p,s,e.id).filter(x=>!s.typed[x.key]);if(!a.length)return null;const r=rng(s.seed+'-ask-'+e.id),x=a[Math.floor(r()*a.length)],trust=r(),sure=trust>.55?2:trust>.22?1:0,truth=sure===2||r()<(sure===1?.65:.30);s.usedAsk=true;const letter=truth?x.c:shuffle(ALPHABET.filter(c=>c!==x.c),s.seed+e.id+'-lie')[0];s.asked.push({key:x.key,letter,sure});return {key:x.key,letter,sure,truth}}
function bank(p,s,id=s.active){
 if(s.hard)return [];const e=entry(p,id);if(!e)return [];
 if(s.rack?.id===id)return s.rack.slots;
 let missing=open(p,s,id).filter(x=>!s.typed[x.key]);if(s.cursor){const j=missing.findIndex(x=>x.key===s.cursor);if(j>0)missing=[missing[j],...missing.slice(0,j),...missing.slice(j+1)]}const right=missing.map(x=>({id:'r:'+x.key,letter:x.c,decoy:false}));
 const wrong=shuffle(ALPHABET.filter(c=>!e.answer.includes(c)),s.seed+'-'+id+'-decoy').slice(0,3).map((c,i)=>({id:'d:'+i,letter:c,decoy:true}));
 const pool=shuffle([...right.slice(0,5),...wrong],s.seed+'-'+id+'-mix');while(pool.length<8)pool.push(null);
 s.rack={id,slots:pool,pending:right.slice(5)};return pool;
}
function take(p,s,i){const a=bank(p,s),tile=a[i];if(!tile)return null;const result=put(p,s,tile.letter);if(!result)return null;s.rack.slots[i]=s.rack.pending.shift()||null;return {...result,tile:tile.id,slot:i}}
function physical(p,s,key){const res=put(p,s,key,true);if(res)s.rack=null;return res}
const score=s=>Math.max(0,Object.values(s.awards).reduce((a,b)=>a+b,0)-s.penalty);
const medal=n=>n>=850?'altin':n>=700?'gumus':n>=500?'bronz':'yok';
function next(p,s){const a=p.entries.filter(e=>!s.solved.includes(e.id));if(a.length){s.active=a[0].id;s.cursor=null;s.rack=null}return s.active}
return {ALPHABET,Q,fold,hash,shuffle,initial,stolenPlan,blockedKey,known,letters,open,cursor,setActive,put,take,physical,remove,ready,check,recover,ask,bank,score,medal,next,status}
});
