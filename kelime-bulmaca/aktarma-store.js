/* Separate, optional transfer journey; daily tickets and calendar are untouched. */
(function(root,factory){
 const api=factory(typeof module==='object'&&module.exports?require('./rota-v3.js'):RotaMotor);
 if(typeof module==='object'&&module.exports)module.exports=api;
 else {let storage;try{storage=root.localStorage}catch{}root.AktarmaStore=api.create(AKTARMA_ROUTES,storage||{getItem(){return null},setItem(){}},RotaStore.sanitizeState)}
})(typeof window!=='undefined'?window:globalThis,function(M){
 'use strict';
 const KEY='kuzgun-kelime-aktarma-v1',seed=id=>'aktarma-'+id;
 function create(routes,storage,sanitize){
  const byId=new Map(routes.map(p=>[p.id,p])),dateRx=/^\d{4}-\d{2}-\d{2}$/;
  const isId=v=>Number.isInteger(v)&&byId.has(v),clamp=(x,max)=>Number.isInteger(x)?Math.min(max,Math.max(0,x)):0;
  const amount=p=>{const s=M.initial(p,{seed:seed(p.id),steal:true});let n=0;for(let i=0;i<p.entries.length;i++){for(const x of M.open(p,s)){n++;M.put(p,s,x.c)}const r=M.check(p,s);if(r.type==='ignored')return p.totalLetters;M.next(p,s)}return n};
  const length=new Map(routes.map(p=>[p.id,amount(p)]));
  function base(){let obj={};try{obj=JSON.parse(storage.getItem(KEY)||'{}')||{}}catch{}let rec={},drafts={};
   if(obj.records&&typeof obj.records==='object'&&!Array.isArray(obj.records))for(const [raw,x] of Object.entries(obj.records)){const id=Number(raw);if(!isId(id)||!x||typeof x!=='object')continue;let first=clamp(x.first,900),best=Math.max(first,clamp(x.best,900));rec[id]={first,best,date:dateRx.test(x.date)?x.date:null}}
   if(obj.drafts&&typeof obj.drafts==='object'&&!Array.isArray(obj.drafts))for(const [raw,x] of Object.entries(obj.drafts)){const id=Number(raw);if(!isId(id)||!x||typeof x!=='object')continue;const v=sanitize(byId.get(id),x,false,seed(id));if(M.status(v)==='playing')drafts[id]=v}
   let last=Array.isArray(obj.last)?obj.last.map(Number).filter(isId).slice(-5):[],serial=clamp(obj.serial,1000000);
   return {records:rec,drafts,last,serial}
  }
  function write(a){try{storage.setItem(KEY,JSON.stringify(a))}catch{}}
  function get(id){return byId.get(id)||null}
  function choices(){
   const a=base();let draftIds=a.last.slice().reverse().filter(id=>a.drafts[id]);const resume=draftIds[0];
   let pool=routes.filter(p=>!a.records[p.id]&&p.id!==resume&&!a.last.slice(-2).includes(p.id));
   if(pool.length<2)pool=routes.filter(p=>!a.records[p.id]&&p.id!==resume);
   if(pool.length===1){const alternate=routes.find(p=>p.id!==resume&&p.id!==pool[0].id);if(alternate)pool.push(alternate)}
   if(pool.length<2)pool=routes.filter(p=>p.id!==resume&&!a.last.slice(-2).includes(p.id));if(pool.length<2)pool=routes.filter(p=>p.id!==resume);
   pool.sort((a,b)=>length.get(a.id)-length.get(b.id)||a.id-b.id);
   let split=Math.ceil(pool.length/2),short=M.shuffle(pool.slice(0,split),'aktarma-kisa-'+a.serial)[0],long=M.shuffle(pool.slice(split),'aktarma-uzun-'+a.serial)[0]||pool.find(p=>p.id!==short?.id);
   return {short,long,resume:byId.get(resume)||null,completed:Object.keys(a.records).length,total:routes.length}
  }
  function begin(id){const p=get(id);if(!p)return null;const a=base();let s=a.drafts[id]||M.initial(p,{seed:seed(id),steal:true});a.last.push(id);a.last=a.last.slice(-5);a.serial=Math.min(1000000,a.serial+1);a.drafts[id]=s;write(a);return s}
  function save(p,s,date){if(!isId(p?.id)||s?.id!==p.id||String(s.seed)!==seed(p.id)||s.hard)return false;let a=base();let v=sanitize(p,s,false,seed(p.id));if(M.status(v)==='playing')a.drafts[p.id]=v;else{delete a.drafts[p.id];if(v.finished){let m=M.score(v),old=a.records[p.id];a.records[p.id]=old?{...old,best:Math.max(old.best,m)}:{first:m,best:m,date:dateRx.test(date)?date:null}}}write(a);return true}
  function all(){const a=base();return routes.filter(p=>a.records[p.id]).map(p=>({id:p.id,theme:p.theme,...a.records[p.id]}))}
  function share(p,s){return isId(p?.id)&&s?.finished&&s.id===p.id?'a1-'+M.score(s):null}
  function target(raw,token){if(!/^10\d{2}$/.test(String(raw)))return null;const id=+raw;if(!isId(id))return null;if(token===null||token==='')return {id,points:null};const m=/^a1-(\d{1,3})$/.exec(token);if(!m||Number(m[1])>900)return null;return {id,points:+m[1]}}
  return {key:KEY,seed,get,choices,begin,save,all,length:id=>length.get(id),share,target}
 }
 return {KEY,seed,create}
});
