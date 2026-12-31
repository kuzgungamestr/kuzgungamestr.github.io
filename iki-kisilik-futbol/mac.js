'use strict';
(()=>{
const $=id=>document.getElementById(id),E=Derbi,A=Saha,app=$('app'),box=$('box'),key='kuzgun-mahalle-derbi-4',portal='kuzgun-portal-preferences-v1',music=v=>window.KuzgunMusic?.setActive(v),sound=e=>window.Ses?.cal(e);
function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let cfg={street:0,level:0,bird:true,history:[],cups:0,...read(key)};
cfg.street=E.clubs[cfg.street]?+cfg.street:0;cfg.level=E.botNames[cfg.level]?+cfg.level:0;
if(!Array.isArray(cfg.history))cfg.history=[];
let idle=0,s,mode='solo',round=0,scene='home',clock=0,acc=0,until=0,ring=[],lastGoal=[],count=0,replayIndex=0,paused=false,from='home',type='',prevScore='';
const pressed=new Map,edges=[{},{}];
const prefs=()=>{save(key,cfg);$('street').innerHTML=E.clubs[cfg.street]+'<small>'+E.botNames[cfg.level]+'</small>';let fav=read(portal).favorites?.includes('mahalle');$('fav').setAttribute('aria-pressed',String(!!fav));$('fav').setAttribute('aria-label',fav?'Favorilerden çıkar':'Favorilere ekle')};
function view(n){app.dataset.scene=scene=n;$('back').setAttribute('aria-label',n==='home'?'Oyun salonuna dön':'Geri');$('pause').setAttribute('aria-label',n==='replay'?'Tekrarı bitir':'Duraklat')}
function clear(){pressed.clear();edges[0]={};edges[1]={};document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
function home(){
 leaveRoom();
 window.HrafelGameSession?.exit();box.close();music(false);window.Ses?.sustur();clear();view('home');paused=false;clock=acc=0;prefs()
}
function dialog(t,h,body,audio=false){
 type=t;box.dataset.panel=t;$('title').textContent=h;$('content').innerHTML=body;$('audio').hidden=!audio;
 if(!box.open)box.showModal();box.scrollTop=0
}
function btn(label,act,cls=''){return '<button class="'+cls+'" data-go="'+act+'">'+label+'</button>'}
function pause(){
 if(linked&&net){clear();tell({op:'pause',value:true});return}
 if(net&&scene==='play'){if(!box.open){clear();net.hold=true;music(false);dialog('onlinePause','Online mola',btn('Maça dön','return','cta')+btn('Maçtan ayrıl','home'),true)}return}
 if(scene!=='play'||paused)return;paused=true;clear();music(false);window.Ses?.sustur();
 dialog('pause','Mola',btn('Maça dön','return','cta')+btn('Kontroller','help')+btn('Ana menü','home'),true)
}
function resume(){idle=0;box.close();paused=false;clear();clock=acc=0;music(true)}
function close(){
 if(type==='onlinePause'&&net){net.hold=false;box.close();music(true);return}
 if(type.startsWith('online')){home();return}
 if(type==='result'){home();return}
 if(paused&&type==='help'){paused=false;pause();return}
 if(paused)resume();else box.close()
}
function help(){dialog('help','Nasıl oynanır?',`<p><b>Mavi soldan sağa hücum eder.</b><br>Topa koş. Yaklaşınca şuta dokun. Kafayla vurmak için topun altına zıpla. Havadayken şut çekersen vole vurursun. Yükselişin tepesinde topu alnınla yakalarsan sert bir kafa vuruşu yaparsın.</p><p>Şutu basılı tutarsan top yaklaşınca vurursun. Geri yön ve şut birlikte aşırtma yapar. Hareket tuşlarını basılı tutabilirsin.</p><p><b>Mavi</b> ← → · ↑ Zıpla · Boşluk Şut<br><b>Kırmızı</b> A D · W Zıpla · F Şut</p><p>İlk 5 gol veya 60 saniye. Kupada 3 gol veya 45 saniye. Beraberlikte altın gol. Kuzgo orta alana inerse topu aşağı sektirir.</p>`+btn('Anladım','return','cta'))}
function settings(){dialog('settings','Maç ayarları',btn('Kuzgo '+(cfg.bird?'sahada':'kapalı'),'bird',cfg.bird?'selected':'')+'<p>İki taraf için de aynı kural geçerli.</p>'+btn('Nasıl oynanır?','help'),true)}
function select(){dialog('select','Rakip sokaklar', '<div class="row">'+E.botNames.map((n,i)=>btn(n,'l'+i,cfg.level===i?'selected':'')).join('')+'</div>'+E.clubs.map((n,i)=>btn(n+' <small>'+['Aşırtma','Savunma','Baskı','Yüksek şut','Hızlı oyun'][i]+'</small>','s'+i,cfg.street===i?'selected':'')).join('')+btn('Maça çık','solo','cta'))}
function stats(){dialog('stats','Maç defteri','<p>'+Number(cfg.cups)+' kupa · '+Number(cfg.total||0)+' maç · '+Number(cfg.goals||0)+' gol</p><p>'+cfg.history.slice(0,8).map(r=>(r.duo?'İki kişi':E.clubs[Number(r.street)])+'　'+Number(r.a)+' – '+Number(r.b)).join('<br>')+'</p>'+(cfg.history.length?'':'<p>İlk düdük henüz çalmadı.</p>')+'<a href="klasik.html">Klasik maç kayıtlarına git</a>')}
function controls(){
 let unit=i=>'<div class="unit">'+['left','right','jump','shoot'].map((a,n)=>'<button data-i="'+i+'" data-a="'+a+'" aria-label="'+(i?'Kırmızı ':'Mavi ')+['sol','sağ','zıpla','şut'][n]+'">'+['‹','›','↑','ŞUT'][n]+'</button>').join('')+'</div>';
 if(net){
   $('pads').className=net.host?'':'red';$('pads').innerHTML=unit(net.host?0:1);
   $('keys').textContent=(net.host?'Mavi':'Kırmızı')+'   ← →   ↑ Zıpla   Boşluk Şut   •   Esc Mola';return
 }
 $('pads').className=s.duo?'two':'';$('pads').innerHTML=unit(0)+(s.duo?unit(1):'');
 $('keys').textContent='Mavi   ← →   ↑ Zıpla   Boşluk Şut'+(s.duo?'       •       Kırmızı   A D   W Zıpla   F Şut':'       •       Esc  Mola')
}
function start(m,r=0){
 document.activeElement?.blur();window.HrafelGameSession?.restart();box.close();mode=m;round=r;
 let cup=m==='cup',duo=m==='duo';
 s=E.fresh({duo,cup,level:cup?round:cfg.level,street:cup?[0,2,4][round]:cfg.street,bird:cfg.bird,seed:Math.floor(Math.random()*4294967296)});
 s.shared=duo;
 const p=read(portal);p.recent=['mahalle',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='mahalle')].slice(0,8);save(portal,p);
 idle=0;ring=[];lastGoal=[];clear();paused=false;view('play');acc=clock=until=count=0;A.reset();controls();music(true);sound('basla');$('event').textContent='';
 $('badge').textContent=duo?'İki kişi · İlk 5 gol':(cup?['Çeyrek final','Yarı final','Final'][round]+' · ':E.botNames[s.level]+' · ')+E.clubs[s.street]+' · '+s.target+' gol';
 hud();A.draw(s,performance.now())
}
function hud(){let t=Math.ceil(s.time);let sig=s.target+'-'+t+'-'+s.score.join('-')+s.extra;if(prevScore===sig)return;prevScore=sig;$('bar').style.scale=(s.extra?1:t/(s.cup?45:60))+' 1';$('board').classList.toggle('last',t<=10);$('clock').textContent=s.extra?'Altın':Math.floor(t/60)+':'+String(t%60).padStart(2,'0');$('left').textContent=s.score[0];$('right').textContent=s.score[1]}
function breakdown(){
 return '<div class="breakdown">'+[['Şut',s.shots],['Blok',s.saves]].map(([name,[a,b]])=>{
   const share=a+b?100*a/(a+b):50;
   return '<div><b>'+a+'</b>'+name+'<b>'+b+'</b></div><i style="--share:'+share+'%"></i>'
 }).join('')+'</div>'
}
function showResult(){
 let won=s.winner===0,next=s.cup&&won&&round<2,champ=s.cup&&won&&round===2;
 dialog('result',champ?'Kupa senin!':s.duo?(won?'Mavi kazandı':'Kırmızı kazandı'):won?'Kazandın!':'Rakip kazandı',
 '<div class="result"><img src="head0.webp" alt="Mavi"><strong>'+s.score.join(' – ')+'</strong><img src="head1.webp" alt="Kırmızı"></div>'+breakdown()+
 btn(next?'Sonraki maç':s.cup?'Yeni kupa':'Rövanş','next','cta')+(lastGoal.length?btn('Son golü izle','watch'):'')+'<div class="row">'+btn('Paylaş','share')+btn('Menü','home')+'</div><p id="shareText"></p>')
}
function finish(){
 window.HrafelGameSession?.complete();music(false);clear();view('result');sound('macBitis');
 cfg.history.unshift({a:s.score[0],b:s.score[1],street:s.street,duo:s.duo,shared:s.shared});cfg.history.length=Math.min(12,cfg.history.length);
 cfg.total=(+cfg.total||0)+1;cfg.goals=(+cfg.goals||0)+s.score[0]+s.score[1];if(s.cup&&round===2&&!s.winner)cfg.cups++;save(key,cfg);showResult()
}
function handle(action){
 if(action==='ko-lobby'){location.assign('/online/?oyun=mac');return}
 if(action==='tayfa'){box.close();Tayfa.open();return}
 if(action.startsWith('net-')){onlineAction(action.slice(4));return}
 if(action==='return')close();if(action==='help')help();if(action==='bird'){cfg.bird=!cfg.bird;prefs();settings()}
 if(action==='home')home();if(action==='solo')start('solo');
 if(/^[ls][0-4]$/.test(action)){cfg[action[0]==='l'?'level':'street']=+action[1];prefs();select()}
 if(action==='next')start(mode,s.cup&&s.winner===0&&round<2?round+1:0);
 if(action==='watch'){clear();view('replay');box.close();replayIndex=0;clock=0;A.reset();$('event').textContent='';$('badge').textContent='GOL TEKRARI'}
 if(action==='share'){
 const text='Mahalle Maçı • '+s.score.join(' – ')+' • Rövanş var mı? '+(location.hostname.endsWith('kuzgungames.com.tr')?location.origin+'/iki-kisilik-futbol/':'');
 if(navigator.share)navigator.share({text}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>$('shareText').textContent='Bağlantı kopyalandı.').catch(()=>$('shareText').textContent=text);else $('shareText').textContent=text
 }
}
$('content').onclick=e=>{const a=e.target.closest('[data-go]');if(a)handle(a.dataset.go)};
$('x').onclick=close;box.oncancel=e=>{e.preventDefault();close()};
$('back').onclick=e=>{if(scene!=='home'){e.preventDefault();if(scene==='replay'){view('result');showResult()}else pause()}};
$('rival').onclick=select;$('stats').onclick=stats;$('info').onclick=help;$('prefs').onclick=settings;
$('fav').onclick=()=>{const p=read(portal),f=Array.isArray(p.favorites)?p.favorites:[];p.favorites=f.includes('mahalle')?f.filter(x=>x!=='mahalle'):[...f,'mahalle'];save(portal,p);prefs();sound('dokun')};
for(let m of ['solo','duo','cup'])$(m).onclick=()=>start(m);
$('pause').onclick=()=>{if(scene==='replay'){view('result');showResult()}else pause()};
function down(id,i,a,b){
 if(scene!=='play'||paused||box.open||pressed.has(id))return;
 idle=0;pressed.set(id,{i,a,b});b?.classList.add('held');
 if(a==='jump'||a==='shoot')edges[i][a]=true
}
function up(id){const q=pressed.get(id);pressed.delete(id);if(q?.b&&![...pressed.values()].some(x=>x.b===q.b))q.b.classList.remove('held')}
const keys={ArrowLeft:[0,'left'],ArrowRight:[0,'right'],ArrowUp:[0,'jump'],Space:[0,'shoot'],KeyA:[1,'left'],KeyD:[1,'right'],KeyW:[1,'jump'],KeyF:[1,'shoot']};
window.addEventListener('keydown',e=>{if(app.hasAttribute('inert'))return;
 if(e.ctrlKey||e.metaKey||e.altKey||box.open||scene!=='play')return;
 if(e.repeat){if(keys[e.code])e.preventDefault();return}
 if(e.code==='Escape'){e.preventDefault();pause();return}
 let k=keys[e.code];if(k){e.preventDefault();down(e.code,net?(net.host?0:1):k[0],k[1])}
});
window.addEventListener('keyup',e=>up(e.code));
$('pads').onpointerdown=e=>{let b=e.target.closest('button');if(!b||e.button!==0)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}down(e.pointerId,+b.dataset.i,b.dataset.a,b)};
$('pads').oncontextmenu=e=>e.preventDefault();
for(let k of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(k,e=>up(e.pointerId));
for(let k of ['blur','pagehide','orientationchange'])window.addEventListener(k,()=>{clear();if(!net||k==='pagehide')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();pause()}clock=0});
function command(i){
 let c=edges[i],axis=0,heldShot=false;for(let v of pressed.values())if(v.i===i){axis+=v.a==='left'?-1:v.a==='right'?1:0;if(v.a==='shoot')heldShot=true}
 if(s.phase!=='ready'||s.wait<=E.dt)edges[i]={};return {...c,shoot:c.shoot||heldShot,axis,lob:axis*(i?-1:1)<0}
}
function record(){
 ring.push({p:s.p.map(p=>({...p})),b:{...s.b},bird:s.bird?{...s.bird}:null,phase:s.phase,scorer:s.scorer,street:s.street,time:s.time,duo:s.duo,shared:s.shared});
 if(ring.length>132)ring.shift()
}
function shout(title,sub,duration){$('event').innerHTML=title+(sub?'<small>'+sub+'</small>':'');until=performance.now()+duration}
function event(e){
 A.event(e);let fx={touch:'topAl',volley:'sut',kick:'sut',peak:'sut',head:'topAl',save:'kurtaris',post:'duvar',wall:'duvar',clash:'kuzgoSek',bird:'kuzgoKon',birdhit:'kuzgoSek',extra:'lamba',goal:s.extra||s.score[e.i]>=s.target?'sonGol':'gol'}[e.type];if(fx)sound(fx);
 if(e.type==='goal'){record();lastGoal=ring.slice();let k=s.goals.at(-1).kind;shout('GOOOL!',(e.i?'Kırmızı':'Mavi')+(k&&k!=='save'?' · '+k:''),1370)}
 if(e.type==='start'){ring=[];$('event').textContent='';if(s.age<.2&&s.duo===false)shout('','Şutu basılı tut, topa koş!',1800);if(s.age>.5)sound('basla')}
 if(e.type==='peak')shout('ZİRVE KAFASI!','',510);if(e.type==='volley')shout('VOLE!','',390);
 if(e.type==='post')shout('DİREK!','',370);
 if(e.type==='bird')shout('','Kuzgo topu sektirir!',1150);if(e.type==='extra')shout('ALTIN GOL','İlk gol kazanır',1600)
 if(e.type==='end'&&!net)finish()
}
let net=null;
const linked=parent!==window&&new URLSearchParams(location.search).get('ko')==='2';
const seat=Number(new URLSearchParams(location.search).get('seat')==='1');
const tell=m=>parent.postMessage(m,location.origin);
function linkMatch(){
 net={host:seat===0,room:{close(){}},arrival:0,sent:0};
 onlineStart(1);net.linked=true;
 $('netstatus').textContent='Saha hazırlanıyor…';
 addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==parent)return;
  if(e.data.stop){clear();music(false);return}if(e.data.resume){music(true);return}
  const next=e.data.world;if(!next?.p)return;
  net.previous=s.phase==='play'&&next.phase==='play'?s:null;
  s=next;s.localSeat=seat;net.arrival=performance.now();
  for(const ev of s.events)event(ev);
  $('netstatus').textContent='';hud()
 });
 tell({op:'screen'})
}
function linkFrame(now){
 const n=net;
 if(!document.hidden){
  const c=command(seat),v=(c.axis<0?1:c.axis>0?2:0)|(c.jump?4:0)|(c.shoot?8:0);
  if(v!==n.bits||now-n.sent>260){tell({op:'input',n:v});n.bits=v;n.sent=now}
 }
 const blend=Math.min(1,(now-n.arrival)/68);
 const mix=(a,b)=>({...b,x:a.x+(b.x-a.x)*blend,y:a.y+(b.y-a.y)*blend});
 if(n.previous&&blend<1)A.draw({...s,p:s.p.map((p,i)=>mix(n.previous.p[i],p)),b:mix(n.previous.b,s.b)},now);
 else A.draw(s,now);
 if(s.phase==='ready')$('event').textContent='Hazır!';
 else if(now>until)$('event').textContent='';
 if(now-n.arrival>2500&&n.arrival)$('netstatus').textContent='Bağlantı bekleniyor…'
}
$('online').onclick=()=>onlineMenu();
function leaveRoom(){
 const old=net;net=null;clearInterval(old?.retry);old?.room.close();$('netstatus').textContent='';
}
function onlineMenu(invite=''){
 if(typeof MacOda==='undefined'||!window.crypto?.subtle||!window.WebSocket){
   dialog('online','Online maç','<p>Bağlantı kurulamadı. Sayfayı yenile veya yerel maça dön.</p>'+btn('Menü','home'));return
 }
 dialog('online','Online maç',
 (invite?'':btn('Arkadaşınla oyna <small>Mikrofonla konuşarak · 2 kişi</small>','ko-lobby','cta route')+btn('Tayfa <small>Özel oda · 2–8 kişi · Lig ve 2’ye 2 · Mikrofonsuz</small>','tayfa','route')+btn('Teke tek <small>Özel oda · 2 kişi · 60 sn · Mikrofonsuz</small>','net-create','route'))+
 '<label for="ticket">Davet bağlantısı veya teke tek kodu</label><input class="ticket" id="ticket" maxlength="220" autocomplete="off" autocapitalize="none" spellcheck="false">'+
 btn('Maça katıl','net-join',invite?'cta':'')+'<p class="notice" id="notice" role="status"></p><p>Odayı kuran cihaz maçı yönetir. Veriler Supabase üzerinden iletilir. Sıralama yok.</p>');
 $('ticket').value=invite;
 $('ticket').onkeydown=e=>{if(e.key==='Enter')onlineAction('join')};
}
function onlineAction(action){
 if(action==='retry'){onlineMenu();return}
 if(action==='copy'){
   const field=$('ticket');field.focus();field.select();
   const note=$('notice');navigator.clipboard?.writeText(field.value).then(()=>note.textContent='Davet kopyalandı.').catch(()=>note.textContent='Seçili bağlantıyı kopyala.');return
 }
 if(action==='again'&&net&&scene==='result'){
   net.again=true;net.room.send('again',net.round);
   $('content').querySelector('[data-go="net-again"]').disabled=true;
   $('notice').textContent='Arkadaşının rövanş kararı bekleniyor.';rematch();return
 }
 if(net||!['create','join'].includes(action))return;
 if(action==='join'){
   const value=$('ticket').value.trim();
   if(value.includes('#tayfa=')){
     try{
       const url=new URL(value);
       if(url.origin===location.origin&&url.pathname==='/iki-kisilik-futbol/'&&/^#tayfa=[a-zA-Z0-9_-]{43}$/.test(url.hash)){
         box.close();Tayfa.open(url.hash.slice(7));return
       }
     }catch{}
   }
 }
 if(action==='join'&&/^\d{6}$/.test($('ticket').value.trim())){location.assign('/online/?oyun=mac#'+$('ticket').value.trim());return}
 const host=action==='create', code=host?MacOda.invite():MacOda.parse($('ticket').value,location.origin);
 if(!code){$('notice').textContent='Geçerli bir maç daveti gir.';return}
 const n=net={host,round:0,remote:{},events:[],sent:0};
 dialog('online','Online maç','<p>Bağlanıyor…</p>'+btn('Vazgeç','home'));
 n.room=MacOda.open(code,host,(kind,data)=>{
   if(net!==n)return;
   if(kind==='error'){
     const ended=scene==='result',score=ended?s.score.join(' – '):'';
     home();dialog('online',ended?'Maç bitti':'Oda kapandı','<p>'+score+'</p><p id="notice"></p>'+btn('Yeni oda veya davet','net-retry','cta')+btn('Menü','home'));
     $('notice').textContent=data;return
   }
   if(kind==='open'){
     dialog('online',host?'Arkadaşını çağır':'Odaya katılıyorsun',host?
       '<p>Bağlantıyı yalnız arkadaşına gönder. Katılınca maç başlar.</p><input id="ticket" class="ticket" aria-label="Davet bağlantısı" readonly>'+btn('Daveti kopyala','net-copy','cta')+'<p id="notice" class="notice" role="status">Arkadaş bekleniyor · 5 dakika</p>'+btn('Odayı kapat','home'):
       '<p>Ev sahibinden yanıt bekleniyor…</p>'+btn('Vazgeç','home'));
     if(host){$('ticket').value=location.origin+location.pathname+'#mac='+code;$('ticket').onclick=()=> $('ticket').select()}
   }
   if(kind==='paired'&&host&&!n.round)onlineStart(1);
   if(kind==='input'&&host&&data?.r===n.round&&scene==='play'){
     n.remote={axis:[-1,1].includes(data.a)?data.a:0,jump:!!data.j||n.remote.jump,shoot:!!data.k,lob:data.a>0};
     n.remoteHold=!!data.h;n.ack=true;n.lastInput=performance.now()
   }
   if(kind==='done'&&host&&data===n.round)clearInterval(n.retry);
   if(kind==='state'&&!host&&validState(data)){
     if(data.s.phase==='end'&&data.r===n.round)n.room.send('done',n.round);
     if(data.r!==n.round){
       if(data.r!==n.round+1||n.round&&(!n.again||scene!=='result'))return;
       onlineStart(data.r);n.room.confirmed()
     }
     if(scene!=='play')return;
     n.remoteHold=!!data.h;
     n.previous=s.phase==='play'&&data.s.phase==='play'?s:null;
     n.arrival=performance.now();s=data.s;s.localSeat=1;
     for(const e of data.events)if(e&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&[-1,0,1].includes(e.i)&&typeof e.type==='string')event(e);
     hud();if(s.phase==='end'){A.draw(s,performance.now());onlineEnd()}
   }
   if(kind==='again'&&data===n.round){n.theirAgain=true;if(scene==='result'){$('notice').textContent='Arkadaşın rövanş istiyor.';rematch()}}
 });
}
function validState(d){
 const x=d?.s,num=Number.isFinite;
 return x&&Number.isInteger(d.r)&&['ready','goal','play','end'].includes(x.phase)&&num(x.time)&&
 [x.score,x.shots,x.saves].every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isSafeInteger))&&
 Array.isArray(x.p)&&x.p.length===2&&x.p.every((p,i)=>p?.i===i&&num(p.x)&&num(p.y))&&num(x.b?.x)&&num(x.b?.y)&&
 Array.isArray(x.goals)&&x.goals.every(g=>typeof g?.kind==='string'&&/^[a-zA-ZğĞıİşŞçÇöÖüÜ ]{0,32}$/.test(g.kind))&&Array.isArray(d.events)&&d.events.length<100
}
function rematch(){
 if(net.host&&net.again&&net.theirAgain)onlineStart(net.round+1)
}
function onlineStart(r){
 const n=net;
 clearInterval(n.retry);Object.assign(n,{signature:'',previous:null,round:r,again:false,theirAgain:false,events:[],sent:0,ack:false,hold:false,remoteHold:false,remote:{},lastInput:0});
 window.HrafelGameSession?.restart();box.close();document.activeElement?.blur();clear();
 s=E.fresh({duo:true,street:cfg.street,bird:cfg.bird,seed:crypto.getRandomValues(new Uint32Array(1))[0]});
 s.wait=2;mode='duel';paused=false;acc=clock=count=until=0;ring=[];lastGoal=[];prevScore='';
 A.reset();view('play');controls();hud();music(true);sound('basla');
 $('badge').textContent=n.host?'Online · Sen mavisin →':'Online · Sen kırmızısın ←';
 $('event').textContent='';$('netstatus').textContent='';
}
function onlineEnd(){
 music(false);sound('macBitis');clear();view('result');window.HrafelGameSession?.complete();
 $('netstatus').textContent='';
 dialog('onlineResult',s.winner===(net.host?0:1)?'Kazandın!':'Arkadaşın kazandı',
 '<div class="result"><img src="head0.webp" alt="Mavi"><strong>'+s.score.join(' – ')+'</strong><img src="head1.webp" alt="Kırmızı"></div>'+
 breakdown()+btn('Rövanş','net-again','cta')+btn('Menü','home')+'<p id="notice" role="status"></p>')
}
function onlineFrame(now,delta){
 const n=net,blocked=n.room.lagging||n.host&&(!n.ack||now-n.lastInput>1600);
 const hold=n.hold||n.remoteHold||blocked;
 $('netstatus').textContent=blocked?'Bağlantı bekleniyor…':n.remoteHold?'Arkadaşın molada':'';
 if(n.host){
   if(!hold){
     acc+=Math.max(0,delta);
     while(acc>=E.dt&&s.phase!=='end'){
       E.tick(s,[command(0),n.remote]);n.remote.jump=false;acc-=E.dt;
       for(const e of s.events){event(e);n.events.push(e)}
     }
   }
   if(now-n.sent>=62||s.phase==='end'){
     n.sent=now;
     const {p,b,phase,wait,score,shots,saves,time,extra,target,scorer,winner,street,bird,goals,age}=s;
     const snapshot={p,b,phase,wait,score,shots,saves,time,extra,target,scorer,winner,street,bird,goals,age,duo:true};
     const update={r:n.round,s:snapshot,events:n.events.splice(0),h:n.hold};
     n.room.send('state',update);
     if(phase==='end'){
       let retries=0;
       n.retry=setInterval(()=>{if(++retries>15)clearInterval(n.retry);else n.room.send('state',update)},600)
     }
   }
   hud()
 }else if(now-n.sent>=48||edges[1].jump||edges[1].shoot){
   const c=command(1);edges[1]={};n.sent=now;
   const input={r:n.round,a:hold?0:Math.sign(c.axis),j:!hold&&!!c.jump,k:!hold&&!!c.shoot,h:n.hold};
   const signature=JSON.stringify(input);
   if(signature!==n.signature||input.j||now-n.inputSent>=200){
     n.signature=signature;n.inputSent=now;n.room.send('input',input)
   }
 }
 const blend=Math.min(1,(now-n.arrival)/65);
 if(!n.host&&n.previous&&blend>=0&&blend<1){
   const mix=(a,b)=>({...b,x:a.x+(b.x-a.x)*blend,y:a.y+(b.y-a.y)*blend});
   A.draw({...s,p:s.p.map((p,i)=>mix(n.previous.p[i],p)),b:mix(n.previous.b,s.b)},now)
 }else A.draw(s,now);
 if(s.phase==='ready')$('event').textContent='Hazır!';
 else if(now>until&&$('event').textContent)$('event').textContent='';
 if(n.host&&s.phase==='end')onlineEnd()
}

function frame(now){
 let delta=clock?Math.min(.09,(now-clock)/1000):0;clock=now;
 if(net?.linked){linkFrame(now)}else if(net&&scene==='play'){onlineFrame(now,delta)}else if(scene==='play'&&!paused&&!document.hidden){
  if(!s.duo&&s.phase==='play'&&!pressed.size){idle+=delta;if(idle>12){pause();requestAnimationFrame(frame);return}}
  acc+=Math.max(0,delta);
  while(acc>=E.dt&&s.phase!=='end'){
   E.tick(s,[command(0),s.duo?command(1):E.bot(s,1)]);acc-=E.dt;
   if(s.phase==='play'&&++count%2===0)record();
   for(let e of s.events)event(e)
  }
  hud();A.draw(s,now);
  if(s.phase==='ready'&&$('event').textContent!=='Hazır!')shout('Hazır!','',60);
  else if(s.phase!=='ready'&&now>until&&$('event').textContent)$('event').textContent=''
 }else if(scene==='replay'){
  replayIndex+=delta*40;let q=lastGoal[Math.min(lastGoal.length-1,Math.floor(replayIndex))];if(q)A.draw(q,now);
  if(replayIndex>=lastGoal.length+17){view('result');showResult()}
 }
 requestAnimationFrame(frame)
}
window.HrafelGameSession?.watch(()=>({phase:scene==='home'?'menu':scene==='play'?(paused?'pause':'play'):'result',mode:net?'duel':mode==='duo'?'duo':mode==='cup'?'cup':'solo',stage:mode==='cup'?round+1:1,active:scene==='play'&&!paused&&s.phase==='play'&&!net?.hold&&!net?.remoteHold&&!net?.room.lagging,turnBased:false}));
window.KuzgunAcilis?.({
 app, images:[...A.images,...app.querySelectorAll('img')],
 start:()=>{prefs();music(false);requestAnimationFrame(frame);if(linked)linkMatch();else if(/^#tayfa=[a-zA-Z0-9_-]{43}$/.test(location.hash)){let code=location.hash.slice(7);history.replaceState(null,'',location.pathname+location.search);Tayfa.open(code)}else if(location.hash==='#kupa')start('cup');else if(location.hash.startsWith('#mac=')){const invite=location.href;history.replaceState(null,'',location.pathname+location.search);onlineMenu(invite)}}
});
})();
