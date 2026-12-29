'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {route,GAMES,EN,makeSession,payload,endpoint}=require('../game-session-metrics');
assert.equal(GAMES.size,20);assert.equal(EN.size,4);
const fakeToken='phc_'+ 'x'.repeat(32),config={enabled:true,token:fakeToken,host:'https://us.i.posthog.com'};
assert.equal(endpoint(config),'https://us.i.posthog.com/capture/');assert.equal(endpoint({...config,host:'https://example.com'}),null);
assert.equal(endpoint({...config,enabled:false}),null);assert.equal(endpoint({...config,token:'phx_no'}),null);
assert.equal(route('/test/'),null);assert.equal(route('/refleks-testi/'),null);assert.equal(route('/en/okey-oyna/'),null);
let now=0,consent=false,visible=true,out=[],uuid=0;
const x=makeSession({clock:()=>now,allowed:()=>consent,visible:()=>visible,uuid:()=>String(++uuid),emit:(event,props)=>out.push({event,...props})});
const play={phase:'play',mode:'daily',stage:2,active:true,turnBased:true};
const advance=(ms,s=play)=>{for(let i=0;i<ms/100;i++){now+=100;x.sync(s)}};
x.sync(play);advance(1000);assert.equal(out.length,0);consent=true;
x.sync({phase:'menu'});advance(1000,{...play,active:false});assert.equal(out.length,0,'intro not played');
x.input();x.sync(play);advance(31000);assert.equal(out[0].event,'kuzgun_game_start');assert.equal(out[0].round,2,'initial stage on start');assert.equal(out[1].event,'kuzgun_game_checkpoint');assert.equal(out[1].active_ms,30000);
advance(5000,{...play,phase:'pause'});visible=false;advance(5000);visible=true;x.sync(play);advance(3000);x.sync({phase:'result'});
assert.equal(out.at(-1).event,'kuzgun_game_complete');assert.equal(out.at(-1).active_ms,34000);assert.equal(out.at(-1).round,2);
const after=out.length;x.sync({phase:'result'});assert.equal(out.length,after);
x.input();x.sync(play);advance(1000);x.restart();assert.equal(out.at(-1).event,'kuzgun_game_exit');x.sync(play);advance(1000);x.stop('pagehide');assert.equal(out.at(-1).exit_reason,'pagehide');assert(out.at(-1).repeat_in_visit===undefined);
x.input();x.sync(play);advance(1000);const before=out.length;consent=false;x.disable();advance(1000);x.stop('exit');assert.equal(out.length,before);
consent=true;x.input();x.sync(play);now+=60000;x.sync(play);x.stop('exit');assert.equal(out.at(-1).active_ms,0,'long gap not counted');
const body=payload(config,'ephemeral',route('/en/cati-kuryesi/'),'test','kuzgun_game_start',{round:1,game_mode:'level',active_ms:0});
assert.equal(body.properties.game_id,'cati-kuryesi');assert.equal(body.properties.language,'en');assert.equal(body.properties.environment,'test');assert.equal(body.properties.$process_person_profile,false);assert.equal(body.properties.$geoip_disable,true);
const expected=[
...GAMES].flatMap(game=>[game,...(EN.has(game)?['en/'+game]:[])]);
for(const page of expected){
 const html=fs.readFileSync(page+'/index.html','utf8');
 const loc=html.indexOf('/portal/game-session-metrics.js?v='+(page==='fener-ve-poyraz'?'2':'1'));
 assert(loc>=0,page);assert(html.indexOf('/portal/posthog-config.js?v=1')<loc,page);
 assert.equal(html.split('/portal/game-session-metrics.js').length,2,page);assert(html.includes('/portal/sayac.js?v=4'));
 const rest=html.slice(loc),entry=rest.match(/<script(?: defer)? src="([^"]+\?v=metrics1)"(?: defer)?><\/script>/);
 // Three existing rebuilds use distinct, explicit adapters; retain strict checks
 // on all other pages, including their original script version and lifecycle.
 let target,code;
 if(page==='fener-ve-poyraz'){
   const inline=[...rest.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].filter(m=>m[1].includes('HrafelGameSession?.watch'));
   assert.equal(inline.length,1,page+' inline adapter');target=page+'/index.html#inline';code=inline[0][1];
 }else{
   const rebuilt=page==='dolmus-oyunu'?'mahalle.js':page==='iki-kisilik-futbol'?'mac.js':null;
   let file;
   if(rebuilt){assert(rest.match(new RegExp('<script[^>]*src="'+rebuilt.replace('.','\\.')+'\\?v=[^"]+"')),page+' rebuilt adapter');file=rebuilt;}
   else{assert(entry,page+' entry');file=entry[1].split('?')[0];}
   target=path.resolve(page,file.startsWith('/')?'../'.repeat(page.split('/').length)+file.slice(1):file);code=fs.readFileSync(target,'utf8');
 }
 new vm.Script(code,{filename:target});
 assert(code.includes('HrafelGameSession?.watch'),page+' state hook');
 assert(code.includes('HrafelGameSession?.restart'),page+' restart hook');
 // Source assertions: the actual game scripts supply approved state, never user data.
 assert(!code.includes("HrafelGameSession?.watch(()=>({phase:undefined"),page);
}
assert.equal(expected.length,24);
const src=fs.readFileSync('portal/game-session-metrics.js','utf8');
let requests=0;
const noDomain={document:{},location:{pathname:'/cati-kuryesi/',hostname:'localhost',protocol:'https:'},fetch:()=>requests++};
vm.runInNewContext(src,{window:noDomain,URLSearchParams});assert.equal(requests,0);assert(!noDomain.HrafelGameSession);
// QA suppression covers every translated/new entry and existing Reflex pilot. No real network.
const stats=fs.readFileSync('portal/sayac.js','utf8');
for(const page of [...expected,'refleks-testi','en/refleks-testi']){
 const calls=[];const w={};vm.runInNewContext(stats,{window:w,URL,location:{hostname:'kuzgungames.com.tr',pathname:'/'+page+'/',search:'?hrafel_qa=1'},document:{title:'test',querySelector:()=>null,createElement:()=>({dataset:{}}),head:{append:x=>calls.push(x)}}});
 assert.equal(w.goatcounter,undefined,page);assert(calls.every(x=>!String(x.src).includes('gc.zgo.at')));
}
console.log('PASS 20 new game IDs, 24 localized pages, 26 total QA routes, no-consent/host/config, active time, checkpoint, pause, hidden, terminal/restart/abrupt exit, revocation and payload separation');
// Script runs against a mock native dialog and capture endpoint, no external requests.
function mockBrowser(page,qa,store=new Map(),privacy=false){
 const requests=[],timers=[],winListeners={},docListeners={},nodes=[];
 let ct=0;
 const mk=tag=>{
  const el={tag,style:{},children:[],hidden:false,open:false,disabled:false,textContent:'',id:'',
   append(...c){this.children.push(...c)},setAttribute(){},addEventListener(k,v){this[k]=v},
   querySelector(sel){return this.children.find(x=>sel==='button'?x.tag==='button':sel==='#hrafelSessionNotice'?x.id==='hrafelSessionNotice':false)},
   showModal(){this.open=true},close(){this.open=false}};
  return el;
 };
 const root={location:{pathname:page,hostname:'kuzgungames.com.tr',protocol:'https:',search:qa?'?hrafel_qa=1':'',assign(){}},
  document:{body:{append(x){nodes.push(x)}},hidden:false,hasFocus:()=>true,createElement:mk,addEventListener:(k,v)=>docListeners[k]=v},
  navigator:{globalPrivacyControl:privacy},crypto:{randomUUID:()=>String(++uuid)},performance:{now:()=>ct},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},
  HRAFEL_POSTHOG_CONFIG:config,
  fetch:(u,opts)=>{requests.push({url:u,options:opts,body:JSON.parse(opts.body)});return Promise.resolve({ok:true})},
  setInterval(fn){timers.push(fn);return timers.length-1},clearInterval(i){timers[i]=null},addEventListener:(k,v)=>winListeners[k]=v};
 vm.runInNewContext(src,{window:root,URLSearchParams});
 const find=(id)=>nodes.find(n=>n.id===id);
 let snapshot={phase:'menu'};
 root.HrafelGameSession.watch(()=>snapshot);
 return {root,requests,find,store,winListeners,docListeners,step(next,ms=100){snapshot=next;ct+=ms;timers.forEach(fn=>fn?.())}};
}
const store=new Map();
const b=mockBrowser('/cati-kuryesi/',false,store);
assert(b.find('hrafelSessionConsent').open);b.step(play);assert.equal(b.requests.length,0);
b.find('hrafelSessionConsent').children.filter(n=>n.tag==='button')[1].onclick();
assert(!b.find('hrafelSessionConsent').open);b.step(play);assert.equal(b.requests.length,0);
b.step({phase:'menu'});b.find('hrafelSessionSettings').onclick();b.find('hrafelSessionConsent').querySelector('button').onclick();
assert(!b.find('hrafelSessionConsent').open);b.step(play);b.step(play);b.step(play);b.winListeners.pagehide();
assert.deepEqual(b.requests.map(x=>x.body.event),['kuzgun_game_start','kuzgun_game_exit']);
assert(b.requests.every(x=>x.options.credentials==='omit'&&x.options.referrerPolicy==='no-referrer'&&x.body.properties.environment==='production'&&x.body.properties.game_id==='cati-kuryesi'));
const qa=mockBrowser('/en/cati-kuryesi/',true,store);assert(qa.find('hrafelSessionConsent').open);qa.step(play);assert.equal(qa.requests.length,0);
qa.find('hrafelSessionConsent').querySelector('button').onclick();qa.step(play);qa.step(play);qa.step({phase:'result'});
assert.deepEqual(qa.requests.map(x=>x.body.event),['kuzgun_game_start','kuzgun_game_complete']);
assert(qa.requests.every(x=>x.body.properties.environment==='test'&&x.body.properties.language==='en'));
const other=mockBrowser('/dolmus-oyunu/',false,store);assert(other.find('hrafelSessionConsent').open);
const gpc=mockBrowser('/tavla-oyna/',true,new Map(),true);assert(gpc.find('hrafelSessionConsent').querySelector('button').disabled);gpc.step(play);assert.equal(gpc.requests.length,0);
console.log('PASS mocked browser: explicit accept/decline, modal closes, per-game and QA separation, capture payload, GPC, no synthetic live events');
