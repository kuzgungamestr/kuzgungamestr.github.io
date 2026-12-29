'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const path=require('node:path');
const source=process.argv[2]||path.join(__dirname,'../game-session-metrics.js');
const src=fs.readFileSync(source,'utf8');
const {route,GAMES,EN,makeSession,payload,endpoint}=require(path.resolve(source));
let cases=0;
const check=(name,fn)=>{fn();cases++;console.log('PASS', name)};
const state=(stage,mode='solo')=>({phase:'play',active:true,stage,mode});
function h(){
 let t=0,permission=true,visible=true,id=0,out=[];
 const session=makeSession({clock:()=>t,visible:()=>visible,allowed:()=>permission,uuid:()=>String(++id),emit:(event,props)=>out.push({event,...props})});
 return {session,out,tick(s,ms=100){t+=ms;session.sync(s)},allowed(v){permission=v},visible(v){visible=v}};
}
for (const stage of [1,2,20,10000])check('start/result stage '+stage,()=>{
 const x=h();x.tick(state(stage));x.tick(state(stage));x.tick({phase:'result'});
 assert.deepEqual(x.out.map(e=>[e.event,e.round]),[['kuzgun_game_start',stage],['kuzgun_game_complete',stage]]);
});
for(const stage of [undefined,null,0,-1,1.5,10001,'2',NaN])check('invalid stage defaults to 1 '+String(stage),()=>{
 const x=h();x.tick(state(stage));assert.equal(x.out[0].round,1);
});
check('next only after explicit restart and actual active play',()=>{
 const x=h();x.tick(state(1));x.tick({phase:'result'});x.session.restart('next_room');
 x.tick({...state(2),active:false});assert.equal(x.out.length,2);
 x.tick(state(2));x.tick(state(2));assert.equal(x.out[2].round,2);assert.equal(x.out[2].start_reason,'next_room');assert.equal(x.out.length,3);
 x.session.restart();x.tick(state(2));assert.equal(x.out.at(-1).start_reason,undefined);
});
check('cancel pending next on map/retry/mode and menu',()=>{
 const x=h();x.session.restart('next_room');x.session.restart();x.tick(state(20,'duo'));assert.equal(x.out[0].round,20);assert.equal(x.out[0].start_reason,undefined);
 x.session.restart('next_room');x.tick({phase:'menu'});x.tick(state(3));assert.equal(x.out.at(-1).start_reason,undefined);
});
check('do not carry next across withdrawal or denied consent',()=>{
 const x=h();x.session.restart('next_room');x.allowed(false);x.session.disable();x.tick(state(2));assert.equal(x.out.length,0);
 x.allowed(true);x.tick(state(2));assert.equal(x.out.at(-1).start_reason,undefined);
 const y=h();y.allowed(false);y.session.restart('next_room');y.allowed(true);y.tick(state(2));assert.equal(y.out.at(-1).start_reason,undefined);
});
check('pause/hidden/checkpoint existing lifecycle',()=>{
 const x=h();x.tick(state(2));for(let i=0;i<301;i++)x.tick(state(2));assert.equal(x.out[1].event,'kuzgun_game_checkpoint');assert.equal(x.out[1].round,2);
 x.visible(false);x.tick(state(2),5000);x.visible(true);x.tick({...state(2),phase:'pause'});x.session.stop('pagehide');assert.equal(x.out.at(-1).exit_reason,'pagehide');assert.equal(x.out.at(-1).active_ms,30100);
});
const cfg={enabled:true,token:'phc_'+ 'x'.repeat(32),host:'https://us.i.posthog.com'};
function mock(page,qa=false,privacy=false){
 let clock=0,id=0,out=[],nodes=[],snapshot={phase:'menu'},ticks=[],listeners={},store=new Map();
 const mk=tag=>({tag,style:{},children:[],open:false,hidden:false,disabled:false,id:'',append(...x){this.children.push(...x)},setAttribute(){},addEventListener(){},querySelector(sel){return this.children.find(n=>sel==='button'?n.tag==='button':sel==='#hrafelSessionNotice'?n.id==='hrafelSessionNotice':false)},showModal(){this.open=true},close(){this.open=false}});
 const w={location:{pathname:page,hostname:'kuzgungames.com.tr',protocol:'https:',search:qa?'?hrafel_qa=1':'',assign(){}},document:{body:{append(x){nodes.push(x)}},hidden:false,hasFocus:()=>true,createElement:mk,addEventListener(){}},navigator:{globalPrivacyControl:privacy},crypto:{randomUUID:()=>String(++id)},performance:{now:()=>clock},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},HRAFEL_POSTHOG_CONFIG:cfg,fetch:(_u,o)=>{out.push(JSON.parse(o.body));return Promise.resolve({ok:true})},setInterval(f){ticks.push(f);return ticks.length-1},clearInterval(i){ticks[i]=null},addEventListener(k,v){listeners[k]=v}};
 vm.runInNewContext(src,{window:w,URLSearchParams});
 const api=w.HrafelGameSession;api.watch(()=>snapshot);
 return {api,out,dialog:nodes.find(n=>n.id==='hrafelSessionConsent'),button:nodes.find(n=>n.id==='hrafelSessionSettings'),step(s){clock+=100;snapshot=s;ticks.forEach(fn=>fn?.())},listeners};
}
for(const game of GAMES) for(const lang of EN.has(game)?['tr','en']:['tr']){
 const page='/'+(lang==='en'?'en/':'')+game+'/';
 check('mock opt-in/out and route '+page,()=>{
  const x=mock(page,true);x.step(state(2));assert.equal(x.out.length,0);
  x.dialog.querySelector('button').onclick();x.step({...state(2),active:false});assert.equal(x.out.length,0);
  x.api.restart('next_room');x.step(state(2));assert.equal(x.out[0].properties.round,2);assert.equal(x.out[0].properties.environment,'test');assert.equal(x.out[0].properties.language,lang);assert.equal(x.out[0].properties.game_id,game);
  assert.equal(x.out[0].properties.start_reason,game==='fener-ve-poyraz'&&lang==='tr'?'next_room':undefined);assert.equal(x.out[0].properties.$process_person_profile,false);
  x.api.complete();assert.equal(x.out.at(-1).event,'kuzgun_game_complete');
  x.button.onclick();x.step(state(3));assert.equal(x.out.length,2);
 });
}
check('GPC opt-out blocks capture',()=>{let x=mock('/fener-ve-poyraz/',true,true);assert(x.dialog.querySelector('button').disabled);x.step(state(2));assert.equal(x.out.length,0)});
check('production separation and aggregate field',()=>{let x=mock('/fener-ve-poyraz/',false);x.dialog.querySelector('button').onclick();x.step(state(20));assert.equal(x.out[0].properties.environment,'production');assert.equal(x.out[0].properties.round,20)});
console.log(cases+' cases passed; no network requests performed.');
