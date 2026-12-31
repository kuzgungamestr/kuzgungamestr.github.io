/* Local only: daily first ticket never overwritten; museum and session safely persisted. */
(function(root,factory){const A=typeof module==='object'&&module.exports?require('./eserler.js'):root.KaziEser;const M=typeof module==='object'&&module.exports?require('./motor-v2.js'):root.KaziMotor;const a=factory(A,M);if(typeof module==='object'&&module.exports)module.exports=a;else root.KaziKayitV2=a})(typeof globalThis!=='undefined'?globalThis:this,(A,M)=>{
'use strict';
const key='kuzgun-kazi-var-v2',seedRe=/^kazi-(?:d2-\d{4}-\d{2}-\d{2}|p2-[0-9a-f]{8})$/;
const points=n=>Number.isInteger(n)&&n>=0&&n<=25000;
const mastery=[{id:'targets',name:'Tam isabet',detail:'15 müze hedefini tamamla',test:s=>s.stats.goals===15},{id:'care',name:'Usta el',detail:'En az 18 eser, hiç kırık yok',test:s=>s.stats.finds>=18&&s.stats.broken===0},{id:'stone',name:'Taş ustası',detail:'5 taş silkele, en az 12 eser bul',test:s=>s.stats.rocks>=5&&s.stats.finds>=12}];
const draftModes=['daily','practice','duel'];
const dateRe=/^\d{4}-\d{2}-\d{2}$/;
const validIds=ids=>Array.isArray(ids)?[...new Set(ids.filter(id=>Object.hasOwn(A.byId,id)))].slice(0,40):[];
function read(mem){let raw;try{raw=JSON.parse(mem.getItem(key)||'{}')}catch{raw={}}if(!raw||typeof raw!=='object'||Array.isArray(raw))raw={};const days={};for(const [d,k] of Object.entries(raw.days&&typeof raw.days==='object'?raw.days:{}))if(dateRe.test(d)&&k&&points(k.first)&&points(k.best))days[d]={first:k.first,best:Math.max(k.first,k.best)};const seedBests=Object.fromEntries(Object.entries(raw.seedBests||{}).filter(([seed,n])=>seedRe.test(seed)&&points(n)).slice(-24));const drafts=Object.fromEntries(Object.entries(raw.drafts||{}).filter(([mode,d])=>draftModes.includes(mode)&&d?.mode===mode));if(raw.draft&&draftModes.includes(raw.draft.mode)&&!drafts[raw.draft.mode])drafts[raw.draft.mode]=raw.draft;return {v:2,seedBests,medals:Array.isArray(raw.medals)?[...new Set(raw.medals.filter(x=>mastery.some(m=>m.id===x)))]:[],drafts,museum:validIds(raw.museum),days,best:points(raw.best)?raw.best:0,duelBest:points(raw.duelBest)?raw.duelBest:0,draft:null}}
function write(mem,d){try{mem.setItem(key,JSON.stringify(d));return true}catch{return false}}
function validBoard(s){if(!s||s.v!==2||!seedRe.test(s.seed)||!['daily','practice','challenge','duel'].includes(s.mode)||!Number.isInteger(s.pit)||s.pit<0||s.pit>=M.PITS||!['playing','upgrade','done'].includes(s.status)||!['swing','extend','pull','settle','end'].includes(s.phase)||!points(s.score)||!Number.isFinite(s.elapsed)||s.elapsed<0||s.elapsed>45||!Number.isFinite(s.angle)||Math.abs(s.angle)>1.25||!Number.isFinite(s.len)||s.len<30||s.len>620||!Array.isArray(s.objects)||s.objects.length!==11||!Array.isArray(s.results)||s.results.length>5||!Array.isArray(s.goals)||s.goals.length!==3||!Array.isArray(s.holes)||s.holes.length>12||!s.stats||!['reelSpeed','kick','pendulum','pendulumV','swingDirection'].every(k=>Number.isFinite(s[k]))||s.reelSpeed<0||s.reelSpeed>1000||Math.abs(s.pendulum)>2||Math.abs(s.pendulumV)>10||![1,-1].includes(s.swingDirection))return false;const base=M.layout(s.seed,s.pit);if(!['remaining','swingT','stepCarry','settle','shakeCd','mud','crank','totalElapsed','pitScore','pitFinds'].every(k=>Number.isFinite(s[k]))||s.remaining<0||s.remaining>45||s.stepCarry<0||s.stepCarry>1||!Array.isArray(s.all)||!Array.isArray(s.found)||!s.found.every(id=>base.goals.includes(id))||!Array.isArray(s.choices)||s.choices.join('|')!==base.choices.join('|')||s.goals.join('|')!==base.goals.join('|')||!Object.keys({casts:0,miss:0,rocks:0,shakes:0,broken:0,pipes:0,birds:0,finds:0,goals:0}).every(k=>Number.isInteger(s.stats[k])&&s.stats[k]>=0&&s.stats[k]<2000)||!s.holes.every(o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&Number.isFinite(o.r))||s.held&&(!Number.isFinite(s.held.mass)||s.held.mass<0||!Number.isFinite(s.held.r))||s.bird&&(!Number.isFinite(s.bird.x)||!Number.isFinite(s.bird.y)||!Number.isFinite(s.bird.age)))return false;return s.objects.every((o,i)=>o&&o.uid===base.objects[i].uid&&o.id===base.objects[i].id&&typeof o.removed==='boolean'&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&o.x>=0&&o.x<=390&&o.y>=180&&o.y<=720)}
function pack(s){const b=JSON.parse(JSON.stringify(s));b.events=[];return b}
function restore(s){if(!validBoard(s))return null;const b=pack(s);b.events=[];b.all=validIds(b.all);if(b.birdTime===null)b.birdTime=Infinity;return b}
function loadDraft(mem,date,kind){const all=read(mem).drafts;const d=kind?all[kind]:Object.values(all).sort((a,b)=>(b.time||0)-(a.time||0)).find(d=>d.mode!=='daily'||d.date===date);if(!d||!['daily','practice','challenge','duel'].includes(d.mode)||!Array.isArray(d.boards)||d.boards.length!==(d.mode==='duel'?2:1))return null;if(d.mode==='daily'&&d.date!==date)return null;const boards=d.boards.map(restore);return boards.every(Boolean)?{mode:d.mode,date:d.date,boards}:null}
function saveDraft(mem,mode,date,boards){const d=read(mem);if(!draftModes.includes(mode))return true;d.drafts[mode]={mode,date,time:Date.now(),boards:boards.map(pack)};return write(mem,d)}
function clearDraft(mem){const d=read(mem);d.drafts={};write(mem,d)}
function record(mem,mode,date,boards){const d=read(mem);if(mode==='challenge')return d
 const score=boards[0].score;if(mode==='daily'&&dateRe.test(date)){const old=d.days[date];d.days[date]={first:old?.first??score,best:Math.max(old?.best??0,score)}}if(mode==='duel')d.duelBest=Math.max(d.duelBest,...boards.map(x=>x.score));else d.best=Math.max(d.best,score);d.museum=validIds([...d.museum,...boards.flatMap(x=>x.all)]);delete d.drafts[mode];if(mode!=='duel'&&seedRe.test(boards[0].seed)){const seed=boards[0].seed,old=d.seedBests[seed]||0;delete d.seedBests[seed];d.seedBests[seed]=Math.max(old,score);d.seedBests=Object.fromEntries(Object.entries(d.seedBests).slice(-24))}if(mode!=='duel'&&boards[0].status==='done'){d.medals=[...new Set([...d.medals,...mastery.filter(m=>m.test(boards[0])).map(m=>m.id)])]}write(mem,d);return d}
function addFind(mem,mode,boards){if(mode==='challenge')return;const d=read(mem);d.museum=validIds([...d.museum,...boards.flatMap(x=>x.all)]);write(mem,d)}
function share(seed,n){return seedRe.test(seed)&&points(n)?'https://kuzgungames.com.tr/kazi-var/?seed='+encodeURIComponent(seed)+'#hedef=k2-'+n:null}
function target(seed,token){const m=/^k2-(\d{1,5})$/.exec(token||'');return seedRe.test(seed||'')&&m&&points(+m[1])?{seed,score:+m[1]}:null}
return Object.freeze({mastery,key,read,write,record,addFind,validBoard,pack,restore,loadDraft,saveDraft,clearDraft,share,target});
});

// No destructive migration. Old scores, dates and drafts remain under their original
// key; the museum view is the union, and the v2 score board is separate.
if(typeof window!=='undefined'){
 const L=window.KaziKayit,V=window.KaziKayitV2;
 const merge=(fresh,legacy)=>({...fresh,museum:[...new Set([...legacy.museum,...fresh.museum])],legacyBest:legacy.best,legacyDuelBest:legacy.duelBest,legacyDays:legacy.days});
 const read=mem=>merge(V.read(mem),L.read(mem));
 const pick=boards=>boards?.[0]?.v===1?L:V;
 window.KaziKayit=Object.freeze({...V,legacy:L,read,
 loadDraft(mem,date,kind){const modern=V.loadDraft(mem,date,kind),legacy=L.loadDraft(mem,date);return [modern,legacy].find(d=>d&&(!kind||d.mode===kind))||null},
 legacyDraft:(mem,date)=>L.loadDraft(mem,date),
 saveDraft(mem,mode,date,boards){if(mode==='challenge')return true;return pick(boards).saveDraft(mem,mode,date,boards)},
 addFind(mem,mode,boards){if(mode==='challenge')return;pick(boards).addFind(mem,mode,boards)},
 record(mem,mode,date,boards){if(mode==='challenge')return read(mem);const store=pick(boards),d=store.record(mem,mode,date,boards);return store===L?{...merge(V.read(mem),d),days:d.days,best:d.best}:merge(d,L.read(mem))},
 share(seed,n){return (/^kazi-[dp]1-/.test(seed)?L:V).share(seed,n)},
 target(seed,token){return L.target(seed,token)||V.target(seed,token)},
 restore(s){return (s?.v===1?L:V).restore(s)}
 });
}
