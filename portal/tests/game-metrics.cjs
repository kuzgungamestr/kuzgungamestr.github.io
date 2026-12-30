const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
const {createTracker,payload,endpoint}=require('../game-metrics.js');
let t=0,allowed=false,visible=true,events=[],seq=0;
const x=createTracker({allowed:()=>allowed,visible:()=>visible,clock:()=>t,uuid:()=>String(++seq),send:(event,props)=>events.push({event,...props})});
const advance=(sec,active)=>{for(let i=0;i<sec*10;i++){t+=100;x.sample(active)}};
x.start('test');advance(10,true);assert.deepEqual(events,[]);
allowed=true;x.start('test');advance(10,false);assert.equal(events.length,1);assert.equal(events[0].event,'kuzgun_game_start');
x.stage(2);advance(21,true);x.pause();advance(10,false);visible=false;advance(30,true);
visible=true;x.pause();advance(10,true);t+=60000;x.sample(true);advance(30,true);
assert.equal(events.filter(e=>e.event==='kuzgun_game_checkpoint').length,1);
assert.equal(events[1].round,2);assert.equal(events[1].active_ms,60000);
x.stop('complete');x.stop('complete');const terminal=events.at(-1);assert.equal(terminal.event,'kuzgun_game_complete');assert(terminal.active_ms>=60000&&terminal.active_ms<61000);assert.equal(terminal.run_id,'1');
x.start('lig');assert.equal(events.at(-1).repeat_in_visit,true);x.stage(5);x.start('gun');
assert.equal(events.at(-2).event,'kuzgun_game_exit');assert.equal(events.at(-2).round,5);assert.notEqual(events.at(-2).run_id,events.at(-1).run_id);
allowed=false;x.disable();const old=events.length;advance(60,true);x.stop('exit');assert.equal(events.length,old);
const token='phc_'+ 'x'.repeat(32);
assert.equal(endpoint({enabled:false,token,host:'https://eu.i.posthog.com'}),null);
assert.equal(endpoint({enabled:true,token,host:'https://bad.example'}),null);
assert.equal(endpoint({enabled:true,token:'phx_secret',host:'https://eu.i.posthog.com'}),null);
assert.equal(endpoint({enabled:true,token,host:'https://eu.i.posthog.com'}),'https://eu.i.posthog.com/capture/');
const body=payload(token,'ephemeral','en','kuzgun_game_complete',terminal);
assert.equal(body.properties.app_id,'kuzgun_oyun');assert.equal(body.properties.game_id,'refleks-testi');assert.equal(body.properties.environment,'production');assert.equal(body.properties.$process_person_profile,false);assert.equal(body.properties.$geoip_disable,true);assert.equal(payload(token,'ephemeral','en','kuzgun_game_complete',terminal,'test').properties.environment,'test');
const code=fs.readFileSync('portal/game-metrics.js','utf8');
let requests=0;const win={document:{},location:{protocol:'https:',hostname:'localhost',pathname:'/refleks-testi/'},fetch:()=>requests++,HRAFEL_POSTHOG_CONFIG:{enabled:true,token,host:'https://eu.i.posthog.com'}};
vm.runInNewContext(code,{window:win});assert.equal(requests,0);assert(!win.HrafelGameMetrics);
win.location.hostname='kuzgungames.com.tr';win.HRAFEL_POSTHOG_CONFIG.enabled=false;vm.runInNewContext(code,{window:win});assert.equal(requests,0);assert(!win.HrafelGameMetrics);
// Exercise the page adapter with a stand-in for the shared consent line: no real request, fake capture token only.
const adapter=(search='',yes=false)=>{
 const posted=[],listeners={},timers=[],ticks=[];let ct=0,options=null;
 const w={document:{hidden:false,hasFocus:()=>true,addEventListener(){}},location:{protocol:'https:',hostname:'kuzgungames.com.tr',pathname:'/refleks-testi/',search},navigator:{},crypto:{randomUUID:()=>String(++seq)},performance:{now:()=>ct},
  HrafelConsent:{create(o){options=o;return {yes,tick:(...a)=>ticks.push(a),ask(){}}}},setInterval:f=>timers.push(f),
  fetch:(url,opts)=>{posted.push({url,...opts});return Promise.resolve({ok:true})},addEventListener:(k,v)=>listeners[k]=v,HRAFEL_POSTHOG_CONFIG:{enabled:true,token,host:'https://eu.i.posthog.com'}};
 vm.runInNewContext(code,{window:w});
 return {m:w.HrafelGameMetrics,w,posted,listeners,ticks,answer:v=>options.change(v),options:()=>options,at:v=>{ct=v},tick:()=>timers.forEach(f=>f())};
};
const g=adapter();assert(g.m.canStart());assert.equal(g.options().oldKey,'hrafel.game.posthog.consent.v1');
g.m.start('test');g.m.sample(true);g.tick();assert.equal(JSON.stringify(g.ticks.at(-1)),'["play",true]');g.m.stop('complete');g.tick();assert.equal(JSON.stringify(g.ticks.at(-1)),'["result",false]');assert.equal(g.posted.length,0,'nothing before a yes');
g.answer(true);assert.equal(g.posted.length,0,'finished round is not sent afterwards');
g.m.start('test');g.at(100);g.m.sample(true);g.at(200);g.m.sample(true);g.m.stage(2);g.listeners.pagehide();
assert.equal(g.posted.length,2);const last=JSON.parse(g.posted[1].body).properties;assert.equal(last.round,2);assert.equal(last.active_ms,100);assert.equal(last.environment,'production');assert.equal(g.posted[1].credentials,'omit');assert.equal(g.posted[1].referrerPolicy,'no-referrer');
g.answer(false);g.m.start('test');assert.equal(g.posted.length,2);
g.answer(true);g.w.navigator.globalPrivacyControl=true;assert.equal(g.options().available(),false);g.m.start('test');assert.equal(g.posted.length,2);
const q=adapter('?hrafel_qa=1');assert.equal(q.options().qa,true);q.answer(true);q.m.start('test');q.m.stop('exit');assert.equal(q.posted.length,2);assert(q.posted.every(x=>JSON.parse(x.body).properties.environment==='test'));
const saved=adapter('',true);saved.m.start('test');assert.equal(saved.posted.length,1,'a saved yes counts from the first round');
assert(fs.readFileSync('portal/sayac.js','utf8').includes('hrafel_qa=1')); 
for(const lang of ['refleks-testi','en/refleks-testi']){const html=fs.readFileSync(lang+'/index.html','utf8'),js=fs.readFileSync(lang+'/oyun.js','utf8');assert(html.includes('/portal/posthog-config.js?v=1'));assert(html.includes('/portal/game-metrics.js?v=6'));assert(html.indexOf('/portal/olcum-izni.js?v=2')<html.indexOf('/portal/game-metrics.js?v=6'));assert(js.includes("sample(evre==='bekle'||evre==='canli')"));assert(js.includes('start(m)'));assert(js.includes("get('hrafel_qa')==='1'&&window.HrafelGameMetrics?.canStart?.()!==true"));assert(js.includes('stage(i+1)'));assert.equal((js.match(/stop\('complete'\)/g)||[]).length,2);assert(js.includes("stop('exit')"));}
console.log('PASS opt-in and host/config gates, active time, paused/background/long gaps, cumulative checkpoint, mode/round, completion, restart, no repeat identity, consent withdrawal, payload separation, TR+EN wiring');
