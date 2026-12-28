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
 window.HrafelGameSession?.exit();box.close();music(false);window.Ses?.sustur();clear();view('home');paused=false;clock=acc=0;prefs()
}
function dialog(t,h,body,audio=false){
 type=t;$('title').textContent=h;$('content').innerHTML=body;$('audio').hidden=!audio;
 if(!box.open)box.showModal();box.scrollTop=0
}
function btn(label,act,cls=''){return '<button class="'+cls+'" data-go="'+act+'">'+label+'</button>'}
function pause(){
 if(scene!=='play'||paused)return;paused=true;clear();music(false);window.Ses?.sustur();
 dialog('pause','Mola',btn('Maça dön','return','cta')+btn('Kontroller','help')+btn('Ana menü','home'),true)
}
function resume(){idle=0;box.close();paused=false;clear();clock=acc=0;music(true)}
function close(){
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
 $('pads').className=s.duo?'two':'';$('pads').innerHTML=unit(0)+(s.duo?unit(1):'');
 $('keys').textContent='Mavi   ← →   ↑ Zıpla   Boşluk Şut'+(s.duo?'       •       Kırmızı   A D   W Zıpla   F Şut':'       •       Esc  Mola')
}
function start(m,r=0){
 document.activeElement?.blur();window.HrafelGameSession?.restart();box.close();mode=m;round=r;
 let cup=m==='cup',duo=m==='duo';
 s=E.fresh({duo,cup,level:cup?round:cfg.level,street:cup?[0,2,4][round]:cfg.street,bird:cfg.bird,seed:Math.floor(Math.random()*4294967296)});
 const p=read(portal);p.recent=['mahalle',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='mahalle')].slice(0,8);save(portal,p);
 idle=0;ring=[];lastGoal=[];clear();paused=false;view('play');acc=clock=until=count=0;A.reset();controls();music(true);sound('basla');$('event').textContent='';
 $('badge').textContent=duo?'İki kişi · İlk 5 gol':(cup?['Çeyrek final','Yarı final','Final'][round]+' · ':E.botNames[s.level]+' · ')+E.clubs[s.street];
 hud();A.draw(s,performance.now())
}
function hud(){let t=Math.ceil(s.time);let sig=t+'-'+s.score.join('-')+s.extra;if(prevScore===sig)return;prevScore=sig;$('bar').style.scale=(s.extra?1:t/(s.cup?45:60))+' 1';$('board').classList.toggle('last',t<=10);$('clock').textContent=s.extra?'AG':Math.floor(t/60)+':'+String(t%60).padStart(2,'0');$('left').textContent=s.score[0];$('right').textContent=s.score[1]}
function showResult(){
 let won=s.winner===0,next=s.cup&&won&&round<2,champ=s.cup&&won&&round===2;
 dialog('result',champ?'Kupa senin!':s.duo?(won?'Mavi kazandı':'Kırmızı kazandı'):won?'Kazandın!':'Rakip kazandı',
 '<div class="result"><img src="head0.webp" alt="Mavi"><strong>'+s.score.join(' – ')+'</strong><img src="head1.webp" alt="Kırmızı"></div><p>'+s.shots[0]+'　Şut　'+s.shots[1]+'<br>'+s.saves[0]+'　Blok　'+s.saves[1]+'</p>'+
 btn(next?'Sonraki maç':s.cup?'Yeni kupa':'Rövanş','next','cta')+(lastGoal.length?btn('Son golü izle','watch'):'')+'<div class="row">'+btn('Paylaş','share')+btn('Menü','home')+'</div><p id="shareText"></p>')
}
function finish(){
 window.HrafelGameSession?.complete();music(false);clear();view('result');sound('macBitis');
 cfg.history.unshift({a:s.score[0],b:s.score[1],street:s.street,duo:s.duo});cfg.history.length=Math.min(12,cfg.history.length);
 cfg.total=(+cfg.total||0)+1;cfg.goals=(+cfg.goals||0)+s.score[0]+s.score[1];if(s.cup&&round===2&&!s.winner)cfg.cups++;save(key,cfg);showResult()
}
function handle(action){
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
 let k=keys[e.code];if(k){e.preventDefault();down(e.code,...k)}
});
window.addEventListener('keyup',e=>up(e.code));
$('pads').onpointerdown=e=>{let b=e.target.closest('button');if(!b||e.button!==0)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}down(e.pointerId,+b.dataset.i,b.dataset.a,b)};
$('pads').oncontextmenu=e=>e.preventDefault();
for(let k of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(k,e=>up(e.pointerId));
for(let k of ['blur','pagehide','orientationchange'])window.addEventListener(k,()=>{clear();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();pause()}clock=0});
function command(i){
 let c=edges[i],axis=0,heldShot=false;for(let v of pressed.values())if(v.i===i){axis+=v.a==='left'?-1:v.a==='right'?1:0;if(v.a==='shoot')heldShot=true}
 if(s.phase!=='ready'||s.wait<=E.dt)edges[i]={};return {...c,shoot:c.shoot||heldShot,axis,lob:axis*(i?-1:1)<0}
}
function record(){
 ring.push({p:s.p.map(p=>({...p})),b:{...s.b},bird:s.bird?{...s.bird}:null,phase:s.phase,scorer:s.scorer,street:s.street,time:s.time,duo:s.duo});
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
 if(e.type==='end')finish()
}
function frame(now){
 let delta=clock?Math.min(.09,(now-clock)/1000):0;clock=now;
 if(scene==='play'&&!paused&&!document.hidden){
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
window.HrafelGameSession?.watch(()=>({phase:scene==='home'?'menu':scene==='play'?(paused?'pause':'play'):'result',mode:mode==='duo'?'duo':mode==='cup'?'cup':'solo',stage:mode==='cup'?round+1:1,active:scene==='play'&&!paused&&s.phase==='play',turnBased:false}));
window.KuzgunAcilis?.({
 app, images:[...A.images,...app.querySelectorAll('img')],
 start:()=>{prefs();music(false);requestAnimationFrame(frame);if(location.hash==='#kupa')start('cup');}
});
})();
