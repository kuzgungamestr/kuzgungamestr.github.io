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
// Exercise browser adapter in a mocked DOM: no real request, fake capture token only.
const nodes=[],listeners={},posted=[],presences=[];let stored=null,ct=0;
const mk=(tag)=>({tag,style:{},append(...a){this.children=a},setAttribute(){},textContent:''});
const menu={style:{},append(el){nodes.push(el)},insertBefore(el,before){assert.equal(before,scene);nodes.push(el)}};const scene={parentNode:menu};const startIds=['basla','rakipAc','gunluk','testAc','ikiAc'];const panel={insertBefore(el,before){assert.equal(before,controls.basla);nodes.push(el)}};const controls=Object.fromEntries(startIds.map(id=>[id,{disabled:false,parentNode:panel}]));
const mock={document:{hidden:false,hasFocus:()=>true,createElement:mk,getElementById:id=>id==='menu'?menu:id==='manzara'?scene:controls[id]||null,addEventListener:(k,v)=>listeners[k]=v},
 location:{protocol:'https:',hostname:'kuzgungames.com.tr',pathname:'/refleks-testi/'},navigator:{},
 localStorage:{getItem:()=>stored,setItem:(_k,v)=>{stored=v}},crypto:{randomUUID:()=>String(++seq)},
 performance:{now:()=>ct},fetch:(url,opts)=>{(JSON.parse(opts.body).event==='kuzgun_presence'?presences:posted).push({url,...opts});return Promise.resolve({ok:true})},
 addEventListener:(k,v)=>listeners[k]=v,HRAFEL_POSTHOG_CONFIG:{enabled:true,token,host:'https://eu.i.posthog.com'}};
vm.runInNewContext(code,{window:mock});
assert.equal(menu.style.gridTemplateRows,'auto auto auto 1fr');const toggle=nodes[0].children.find(e=>e.tag==='button'),off=nodes.find(e=>e.id==='hrafelMetricsSettings');assert(off.hidden);assert(mock.HrafelGameMetrics.canStart());assert(startIds.every(id=>!controls[id].disabled));mock.HrafelGameMetrics.start('test');assert.equal(posted.length,0);
toggle.onclick();assert(nodes[0].hidden);assert.equal(nodes[0].style.display,'none');assert(!off.hidden);assert.equal(menu.style.gridTemplateRows,'auto auto 1fr');mock.HrafelGameMetrics.start('test');ct=100;mock.HrafelGameMetrics.sample(true);ct=200;mock.HrafelGameMetrics.sample(true);mock.HrafelGameMetrics.stage(2);listeners.pagehide();
assert.equal(presences.length,1);assert.equal(JSON.parse(presences[0].body).properties.presence_state,'browsing');assert.equal(posted.length,2);assert.equal(JSON.parse(posted[1].body).properties.round,2);assert.equal(JSON.parse(posted[1].body).properties.active_ms,100);assert.equal(posted[1].credentials,'omit');assert.equal(posted[1].referrerPolicy,'no-referrer');
off.onclick();assert(!nodes[0].hidden);assert(off.hidden);mock.HrafelGameMetrics.start('test');assert.equal(posted.length,2);
mock.navigator.globalPrivacyControl=true;toggle.onclick();assert.equal(toggle.disabled,true);
// QA link uses separate opt-in and only test event data; no production consent leaks.
mock.location.search='?hrafel_qa=1';mock.navigator.globalPrivacyControl=false;nodes.length=0;posted.length=0;stored=null;
vm.runInNewContext(code,{window:mock});const b=nodes[0].children.find(e=>e.tag==='button'),qaOff=nodes.find(e=>e.id==='hrafelMetricsSettings');
assert(!mock.HrafelGameMetrics.canStart());assert(startIds.every(id=>controls[id].disabled));assert.equal(nodes[0].children.find(e=>e.tag==='a').href,'/refleks-testi/');
mock.HrafelGameMetrics.start('test');assert.equal(posted.length,0);
b.onclick();assert(nodes[0].hidden);assert(!qaOff.hidden);assert(mock.HrafelGameMetrics.canStart());assert(startIds.every(id=>!controls[id].disabled));mock.HrafelGameMetrics.start('test');mock.HrafelGameMetrics.stop('exit');
assert.equal(posted.length,2);assert(posted.every(x=>JSON.parse(x.body).properties.environment==='test'));
qaOff.onclick();assert(!nodes[0].hidden);assert(qaOff.hidden);assert(!mock.HrafelGameMetrics.canStart());assert(startIds.every(id=>controls[id].disabled));mock.HrafelGameMetrics.start('test');assert.equal(posted.length,2);
mock.navigator.globalPrivacyControl=true;b.onclick();assert(b.disabled);assert(!mock.HrafelGameMetrics.canStart());assert.equal(posted.length,2);
mock.navigator.globalPrivacyControl=false;mock.HRAFEL_POSTHOG_CONFIG.enabled=false;nodes.length=0;stored=null;vm.runInNewContext(code,{window:mock});assert(!mock.HrafelGameMetrics.canStart());assert(nodes[0].children.find(e=>e.tag==='button').disabled);assert(startIds.every(id=>controls[id].disabled));
assert(fs.readFileSync('portal/sayac.js','utf8').includes('hrafel_qa=1')); 
for(const lang of ['refleks-testi','en/refleks-testi']){const html=fs.readFileSync(lang+'/index.html','utf8'),js=fs.readFileSync(lang+'/oyun.js','utf8');assert(html.includes('/portal/posthog-config.js?v=1'));assert(html.includes('/portal/game-metrics.js?v=6'));assert(js.includes("sample(evre==='bekle'||evre==='canli')"));assert(js.includes('start(m)'));assert(js.includes("get('hrafel_qa')==='1'&&window.HrafelGameMetrics?.canStart?.()!==true"));assert(js.includes('stage(i+1)'));assert.equal((js.match(/stop\('complete'\)/g)||[]).length,2);assert(js.includes("stop('exit')"));}
console.log('PASS opt-in and host/config gates, active time, paused/background/long gaps, cumulative checkpoint, mode/round, completion, restart, no repeat identity, consent withdrawal, payload separation, TR+EN wiring');
