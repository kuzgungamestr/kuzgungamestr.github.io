'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {route,GAMES,EN,makeSession,payload,endpoint}=require('../game-session-metrics');
assert.equal(GAMES.size,22);assert.equal(EN.size,4);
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
 const loc=html.indexOf('/portal/game-session-metrics.js?v=3');
 assert(loc>=0,page);assert(html.indexOf('/portal/posthog-config.js?v=1')<loc,page);
 const izin=html.indexOf('/portal/olcum-izni.js?v=2');assert(izin>=0&&izin<loc,page+' consent line');
 assert.equal(html.split('/portal/game-session-metrics.js').length,2,page);assert(html.includes('/portal/sayac.js?v=4'));
 const rest=html.slice(loc),entry=rest.match(/<script(?: defer)? src="([^"]+\?v=metrics\d+)"(?: defer)?><\/script>/);
 // Existing rebuilds use distinct, explicit adapters; retain strict checks
 // on all other pages, including their original script version and lifecycle.
 let target,code;
 if(page==='fener-ve-poyraz'){
   const inline=[...rest.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].filter(m=>m[1].includes('HrafelGameSession?.watch'));
   assert.equal(inline.length,1,page+' inline adapter');target=page+'/index.html#inline';code=inline[0][1];
 }else{
   const rebuilt=page==='dolmus-oyunu'?'mahalle.js':page==='iki-kisilik-futbol'?'mac.js':page==='kazi-var'?'v9/oyun.js':null;
   let file;
   if(rebuilt){assert(rest.match(new RegExp('<script[^>]*src="'+rebuilt.replaceAll('.','\\.')+'\\?v=[^"]+"')),page+' rebuilt adapter');file=rebuilt;}
   else{assert(entry,page+' entry');file=entry[1].split('?')[0];}
   target=path.resolve(page,file.startsWith('/')?'../'.repeat(page.split('/').length)+file.slice(1):file);code=fs.readFileSync(target,'utf8');
 }
 new vm.Script(code,{filename:target});
 assert(code.includes('HrafelGameSession?.watch'),page+' state hook');
 assert(code.includes('HrafelGameSession?.restart'),page+' restart hook');
 // Source assertions: the actual game scripts supply approved state, never user data.
 assert(!code.includes("HrafelGameSession?.watch(()=>({phase:undefined"),page);
}
assert.equal(expected.length,26);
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
console.log('PASS 22 game IDs, 26 localized pages, 28 total QA routes, no-consent/host/config, active time, checkpoint, pause, hidden, terminal/restart/abrupt exit, revocation and payload separation');
// Runs the real page script with a stand-in for the shared consent line; no external requests.
function mockBrowser(page,{qa=false,yes=false,privacy=false,line=true}={}){
 const requests=[],timers=[],winListeners={},ticks=[];let ct=0,options=null;
 const root={location:{pathname:page,hostname:'kuzgungames.com.tr',protocol:'https:',search:qa?'?hrafel_qa=1':''},
  document:{hidden:false,hasFocus:()=>true,addEventListener(){}},
  navigator:{globalPrivacyControl:privacy},crypto:{randomUUID:()=>String(++uuid)},performance:{now:()=>ct},
  HRAFEL_POSTHOG_CONFIG:config,
  HrafelConsent:line?{create(o){options=o;return {yes,tick:(phase,active)=>ticks.push([phase,active])}}}:undefined,
  fetch:(u,opts)=>{requests.push({url:u,options:opts,body:JSON.parse(opts.body)});return Promise.resolve({ok:true})},
  setInterval(fn){timers.push(fn);return timers.length-1},clearInterval(i){timers[i]=null},addEventListener:(k,v)=>winListeners[k]=v};
 vm.runInNewContext(src,{window:root,URLSearchParams});
 let snapshot={phase:'menu'};root.HrafelGameSession.watch(()=>snapshot);
 return {requests,ticks,get options(){return options},winListeners,step(next,ms=100){snapshot=next;ct+=ms;timers.forEach(fn=>fn?.())}};
}
const b=mockBrowser('/cati-kuryesi/');
b.step(play);b.step(play);b.step({phase:'result'});assert.equal(b.requests.length,0,'nothing is sent before a yes');
assert.deepEqual(b.ticks.at(-1),['result',true],'the line learns that the round ended');
b.options.change(true);assert.equal(b.requests.length,0,'the round played before the yes is never sent');
b.step(play);b.step(play);b.step(play);b.winListeners.pagehide();
assert.deepEqual(b.requests.map(x=>x.body.event),['kuzgun_game_start','kuzgun_game_exit']);
assert(b.requests.every(x=>x.options.credentials==='omit'&&x.options.referrerPolicy==='no-referrer'&&x.body.properties.environment==='production'&&x.body.properties.game_id==='cati-kuryesi'));
b.options.change(false);b.step(play);assert.equal(b.requests.length,2,'a withdrawn yes stops at once');
const again=mockBrowser('/dolmus-oyunu/',{yes:true});again.step(play);assert.equal(again.requests[0].body.event,'kuzgun_game_start','a saved yes counts from the first round');
const qa=mockBrowser('/en/cati-kuryesi/',{qa:true});assert.equal(qa.options.qa,true);assert.equal(qa.options.language,'en');qa.options.change(true);qa.step(play);qa.step(play);qa.step({phase:'result'});
assert.deepEqual(qa.requests.map(x=>x.body.event),['kuzgun_game_start','kuzgun_game_complete']);
assert(qa.requests.every(x=>x.body.properties.environment==='test'&&x.body.properties.language==='en'));
// Online oda: oyunun kendi adı ve 'online' modu yazılır, oyunu belli olmayan oda hiç yazılmaz.
const oda=mockBrowser('/online/',{yes:true}),tur=(phase,game)=>({phase,game,mode:'online',active:true,stage:1});
oda.step(tur('menu'));oda.step(tur('play','baska'));assert.equal(oda.requests.length,0);
oda.step(tur('play','tavla-oyna'));oda.step(tur('play','tavla-oyna'));oda.step(tur('result','tavla-oyna'));oda.step(tur('play','okey-oyna'));
assert.deepEqual(oda.requests.map(x=>[x.body.event,x.body.properties.game_id,x.body.properties.game_mode]),[['kuzgun_game_start','tavla-oyna','online'],['kuzgun_game_complete','tavla-oyna','online'],['kuzgun_game_start','okey-oyna','online']]);
const {EKRAN,ONLINE}=require('../olcum-ekran');
for(const g of Object.values(ONLINE))assert(GAMES.has(g),g);
const sahte=(parca,data={},acik=false)=>({body:{dataset:data},getElementById:i=>parca[i]||null,querySelector:()=>acik?{}:null}),sinif=(...a)=>({classList:{contains:x=>a.includes(x)}});
assert.equal(EKRAN['/online/'].oku(sahte({room:{hidden:true,dataset:{hal:'play'}}},{oyun:'tavla'})).phase,'menu');
assert.equal(EKRAN['/online/'].oku(sahte({room:{hidden:false,dataset:{hal:'play'}},overlay:{hidden:true}},{oyun:'tavla'})).phase,'play');
assert.equal(EKRAN['/online/'].oku(sahte({room:{hidden:false,dataset:{hal:'play'}},overlay:{hidden:false}},{oyun:'okey'})).phase,'pause');
assert.equal(EKRAN['/online/'].oku(sahte({room:{hidden:false,dataset:{hal:'done'}}},{oyun:'fener'})).phase,'result');
assert.equal(EKRAN['/online/'].oku(sahte({},{oyun:'mac'})),null,'maç kendi sayfasında sayılır');
assert.equal(EKRAN['/satranc-aksam-masasi/'].oku(sahte({modeLabel:{textContent:'AYNI CİHAZ · İKİ KİŞİ'}},{view:'playing'})).mode,'duo');
assert.equal(EKRAN['/satranc-aksam-masasi/'].oku(sahte({},{view:'result'})).phase,'result');
assert.equal(EKRAN['/kozbekci/'].oku(sahte({title:sinif('scr','on')})).phase,'menu');
assert.deepEqual((({phase,stage})=>[phase,stage])(EKRAN['/kozbekci/'].oku(sahte({title:sinif('scr'),phase:{textContent:'2. gece, kalan 4'}}))),['play',2]);
const gpc=mockBrowser('/tavla-oyna/',{yes:true,privacy:true});assert.equal(gpc.options.available(),false);gpc.step(play);assert.equal(gpc.requests.length,0);
const stale=mockBrowser('/tavla-oyna/',{line:false});stale.step(play);assert.equal(stale.requests.length,0,'an old cached page without the line stays silent');
assert(!/showModal|createElement\('dialog'\)/.test(src),'no window over the game');
console.log('PASS mocked browser: no window, nothing before a yes, withdrawal, saved yes, QA separation, GPC, stale page');
