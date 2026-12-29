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
check('real room-one deterministic input and actual next-button handler',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../../fener-ve-poyraz/index.html'),'utf8');
 const begin=html.indexOf('const rooms=['),endmark="if(typeof module!=='undefined')module.exports={fresh,tick,step,rooms};",end=html.indexOf(endmark);
 assert(begin>=0&&end>begin);
 const engine={module:{exports:{}}};vm.runInNewContext(html.slice(begin,end+endmark.length),engine);
 const {fresh,tick}=engine.module.exports,s=fresh(0);
 const step=(role,cmd={})=>{const inputs=[{},{}];inputs[role]=cmd;tick(s,inputs)};
 const wait=n=>{for(let i=0;i<n;i++)step(0)};
 function move(role,x,limit=600){const a=s.players[role];for(let i=0;i<limit;i++){const dx=x-a.x;if(Math.abs(dx)<4&&Math.abs(a.vx)<4)return;step(role,Math.abs(dx)<13?{}:dx>0?{right:true}:{left:true})}assert.fail('move timeout')}
 function jump(role,x,target){const a=s.players[role];for(let i=0;i<200;i++){const dx=x-a.x,c=Math.abs(dx)<13?{}:dx>0?{right:true}:{left:true};if(i===0)c.jump=true;step(role,c);if(i>15&&a.ground&&a.on===target&&Math.abs(dx)<28){move(role,x,160);return}}assert.fail('jump timeout')}
 function wind(){step(1,{wind:true});wait(65)}
 move(0,245);wait(60);move(1,727);wind();assert(s.latch);
 jump(0,350,3);jump(0,183,4);jump(0,334,5);wait(300);assert.equal(s.flight,1);
 jump(1,867,6);jump(1,1029,7);step(1,{left:true});step(1);wind();assert(s.drop>0);
 jump(1,868,6);wait(150);assert(s.key);move(0,521);wait(90);move(1,651);wait(100);wait(240);
 assert.equal(s.phase,'won');assert.equal(s.falls,0);
 const match=html.split('\n').find(l=>l.startsWith("$('resume').onclick="));
 assert(match,'real UI binding');const nodes={},calls=[];const t=h();t.tick(state(1));t.session.stop('complete');
 const scope={s,level:0,mode:'solo',$:id=>nodes[id]??(nodes[id]={}),atlas:()=>calls.push('map'),play:(reset,reason)=>{calls.push({reset,reason});if(reset)t.session.restart(reason)}};
 vm.runInNewContext(match,scope);nodes.resume.onclick();assert.equal(scope.level,1);assert.equal(calls.at(-1).reason,'next_room');t.tick(state(2));assert.equal(t.out.at(-1).start_reason,'next_room');assert.equal(t.out.at(-1).round,2);
 nodes.again.onclick();t.tick(state(2));assert.equal(t.out.at(-1).start_reason,undefined);
 scope.level=19;nodes.resume.onclick();assert.equal(calls.at(-1),'map');
 console.log('Room 1 input simulation',s.time.toFixed(3),'seconds, zero falls; UI binding next/retry/map verified');
});
console.log(cases+' cases passed; no network requests performed.');
