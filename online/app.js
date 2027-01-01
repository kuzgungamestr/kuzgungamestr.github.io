(()=>{
'use strict';
const $=id=>document.getElementById(id),icons=['🦊','🐺','🐼','🦉','🐯','🐸'];
const get=k=>{try{return localStorage.getItem('ko1.'+k)}catch{}},set=(k,v)=>{try{localStorage.setItem('ko1.'+k,v)}catch{}};
let game='kutu',icon=Number(get('icon'))||0,socket,room,stage,profile,pending,retry,delay=500,online=false;
const health=$('quality'),directory=$('directory'),list=$('rooms');
let pingStart=0,lastPing=0,average=0,refreshPopulation,listTimer,disconnected=false;
const directoryVisible=()=>!room&&directory.open&&$('home').dataset.gorunum==='oyun';
function pong(sent){
 if(sent!==lastPing)return;
 const ms=Math.max(1,performance.now()-pingStart);lastPing=0;
 average=Math.round(average?average*.6+ms*.4:ms);
 health.textContent=(average<100?'İyi':average<220?'Orta':'Gecikmeli')+' · '+average+' ms';
 health.title='Sunucuya gidiş dönüş süresi'
}
function ping(){
 if(document.hidden||!navigator.onLine)return;
 if(!online){health.textContent='';average=0;lastPing=0;return}
 if(lastPing&&performance.now()-pingStart>4500)health.textContent='Yanıt bekleniyor';
 if(lastPing&&performance.now()-pingStart>9000){recover(socket);return}
 if(!lastPing){pingStart=performance.now();lastPing=Date.now();send({op:'rtt',at:lastPing})}
}
// Oda listesi, birkaç saniye önbellekte kalan oyuncu sayısından daha güncel olabilir.
let population=null;
function showPopulation(){
 Giris.nufus(population===0&&directoryVisible()&&list.querySelector('button')?null:population)
}
async function presence(){
 if(document.hidden)return;
 try{
  const res=await fetch('https://zlzxqfovwymihraukyui.supabase.co/functions/v1/kuzgun-online-v1/presence',{cache:'no-store',signal:AbortSignal.timeout(6000)});
  const {active}=await res.json();if(!res.ok||!Number.isInteger(active))throw Error();
  population=Math.max(0,active-(online?1:0))
 }catch{population=null}
 showPopulation()
}
setInterval(ping,2500);setInterval(presence,15000);presence();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){presence();ping()}});
const nameOf=p=>icons[p.icon]+' '+p.name;
const number=v=>v.toLocaleString('tr-TR');
const say=msg=>{$('notice').hidden=!msg;$('notice').textContent=msg};
function send(m){if(socket?.readyState===1)socket.send(JSON.stringify(m))}
function action(op,extra={}){send({op,code:room?.code,round:room?.round,rev:room?.rev,...extra})}
function setup(){
 $('icons').innerHTML=icons.map((x,i)=>'<button aria-label="Avatar '+(i+1)+'" data-icon="'+i+'" aria-pressed="'+(icon===i)+'">'+x+'</button>').join('');
 for(const b of document.querySelectorAll('[data-game]'))b.setAttribute('aria-pressed',game===b.dataset.game);
 $('match').textContent=Giris.bul(game);Giris.kur();if(directoryVisible())browse();else if(directory.open)directory.open=false
}
$('name').value=get('name')||'Gezgin';
for(let i=0;i<20;i++)$('level').add(new Option((i+1)+'. oda',i));
const selected=new URLSearchParams(location.search).get('oyun');
if(['mac','fener','plaka',...Object.keys(Masa.titles)].includes(selected))game=selected;
setup();
// davetKodu: linkle gelinen oda. Eski bos odam aciksa once ondan cikilir, sonra davete girilir
let davetKodu='',katiliyor=false;
function readInvite(){
const invite=location.hash.slice(1);
if(/^\d{6}$/.test(invite)){if(room&&!bosOdam(room,invite))return;davetKodu=invite;if(room)action('leave');$('code').value=invite;history.replaceState(null,'','/online/');Giris.davet()}
}
const bosOdam=(r,kod)=>!!kod&&r.code!==kod&&r.phase==='wait'&&r.players.length<2;
function home(msg){
 room=null;stage=null;pending=null;$('game').replaceChildren();$('overlay').hidden=true;
 document.body.className='';$('home').hidden=false;$('room').hidden=true;Giris.odaBitti();say(msg)
}
readInvite();window.addEventListener("hashchange",readInvite);
function recover(ws){
 if(!ws||ws!==socket)return;
 if(!navigator.onLine){offline();return}
 socket=null;ws.close();online=false;
 stage?.contentWindow.postMessage({stop:true},location.origin);
 if(room)modal('Yeniden bağlanılıyor…','Odanı geri getiriyoruz.','');
 else say('Bağlanılıyor…');
 connect()
}
function connect(){
 clearTimeout(retry);online=false;average=0;lastPing=0;health.textContent='';
 if(!navigator.onLine){offline();return}
 disconnected=false;$('status').textContent='Bağlanıyor…';
 const ws=socket=new WebSocket('wss://zlzxqfovwymihraukyui.supabase.co/functions/v1/kuzgun-online-v1');
 const deadline=setTimeout(()=>recover(ws),12000);
 ws.onopen=()=>{if(socket===ws)send({op:'hello',frames:2,tables:1,token:get('token'),name:$('name').value.trim(),icon})};
 ws.onclose=e=>{
  clearTimeout(deadline);if(socket!==ws)return;
  stage?.contentWindow.postMessage({stop:true},location.origin);
  online=false;$('status').textContent='Bağlantı kesildi';
  if(directoryVisible())listStatus('Bağlantı kesildi.');
  if(e.code===4001||e.code===1008||e.code===4002){disconnected=false;home(e.code===4001?'Diğer sekmeye geçtin.':'Bağlantı sınırı. Biraz sonra dene.');return}
  if(!navigator.onLine){offline();return}
  if(!room)say('Bağlanılıyor…');if(room)modal('Yeniden bağlanılıyor…',room.phase==='wait'?'Odan açık duruyor.':'60 saniye boyunca yerin korunur.','');
  retry=setTimeout(connect,delay);delay=Math.min(5000,delay*2)
 };
 ws.onmessage=e=>{
  if(ws!==socket)return;
  const m=JSON.parse(e.data);
  switch(m.t){
   case 'directory':rooms(m);break;
   case 'rtt':pong(m.at);break;
   case 'hello':
    clearTimeout(deadline);online=true;delay=500;lastPing=0;ping();presence();clearTimeout(refreshPopulation);refreshPopulation=setTimeout(presence,4800);if($('notice').textContent==='Bağlanılıyor…')say('');set('token',m.token);$('status').textContent='Bağlı';
    if(!m.resume&&room)home('Oda artık açık değil.');
    if(!m.resume&&pending)send(pending);else if(!m.resume&&directoryVisible())browse();
    pending=null;break;
   case 'profile':
    profile=m;if(room?.phase==='wait')render();$('count').textContent=m.friends.length;
    $('friends').innerHTML=m.friends.map(x=>'<div class="row"><span>'+nameOf(x)+(x.online?' · Bağlı':'')+'</span><button data-remove="'+x.id+'">Çıkar</button></div>').join('')||'<small>Odadayken karşılıklı arkadaş ekleyebilirsin.</small>';break;
   case 'home':home(davetKodu?'':m.msg);if(davetKodu){Giris.davet();if(katiliyor)send({op:'join',game,code:davetKodu})}break;
   case 'invite':
    if(!room){game=m.game;setup();$('code').value=m.code;Giris.cagri(game);say(m.from+' seni çağırdı.')}
    break;
   case 'info':
   case 'error':say(m.msg);break;
   case 'room':
    if(bosOdam(m,davetKodu)){room=m;action('leave');room=null;break}
    davetKodu='';katiliyor=false;
    if(room?.rev!==m.rev||room?.code!==m.code||room?.phase!==m.phase||m.players.length!==room?.players.length)say('');
    const previous=room;
    room=m;directory.open=false;render(previous);break;
   case 'frame':if(stage&&room){room.data=m.data;stage.contentWindow.postMessage({world:m.data},location.origin)}break
  }
 }
}
function title(){return Masa.titles[game]||({kutu:'Kutu Kapışması',fener:'Fener ve Poyraz',mac:'Mahalle Maçı',plaka:'Plaka Kapışması'})[game]}
function listStatus(message){
 clearTimeout(listTimer);
 delete list.dataset.signature;
 list.textContent=message;showPopulation()
}
function browse(){
 if(!directoryVisible())return;
 listStatus(title()+' · Odalar aranıyor…');
 listTimer=setTimeout(()=>{
  if(!directoryVisible())return;
  if(online){
   send({op:'directory',game});
   listTimer=setTimeout(()=>{
    if(directoryVisible())listStatus('Listeye ulaşılamadı. Yenile veya “'+Giris.bul(game)+'” seçeneğini kullan.')
   },7000)
  }
  else if(!socket||socket.readyState>1)connect()
 },150)
}
function rooms(m){
 if(!directoryVisible()||m.game!==game||!Array.isArray(m.rooms))return;
 clearTimeout(listTimer);
 const size=game==='okey'?4:2;
 const available=m.rooms.filter(x=>typeof x?.id==='string'&&/^[a-f0-9]{32}$/.test(x.id)&&Number.isInteger(x.used)&&x.used>0&&x.used<size);
 const signature=JSON.stringify([game,available]);
 if(list.dataset.signature===signature)return;
 list.dataset.signature=signature;
 const children=available.map((x,j)=>{
  const b=document.createElement('button');b.type='button';
  b.textContent=title()+' · '+(j+1)+'. oda · '+x.used+'/'+size+' · Katıl';
  b.onclick=()=>enter('match',x.id);
  return b
 });
 if(children.length)list.replaceChildren(...children);
 else list.textContent=title()+' için açık oda yok. “'+Giris.bul(game)+'” ile ilk odayı sen aç.'
 showPopulation()
}
directory.ontoggle=()=>{
 if(directoryVisible())browse();
 else{clearTimeout(listTimer);showPopulation();if(online&&!room)send({op:'directory',game:null})}
};
$('refreshRooms').onclick=browse;
new MutationObserver(()=>{if(!directoryVisible()&&directory.open)directory.open=false}).observe($('home'),{attributes:true,attributeFilter:['data-gorunum']});
function enter(op,target){
 let name=$('name').value.trim();
 if(!/^[\p{L}\p{N} _-]{2,16}$/u.test(name))return say('Takma ad için 2–16 harf veya rakam kullan.');
 set('name',name);set('icon',icon);say('');katiliyor=op==='join';if(!katiliyor)davetKodu='';
 pending={op,game,level:+$('level').value};
 if(op==='match')Object.assign(pending,{public:true,target});
 if(op==='join')pending.code=$('code').value;
 if(online&&profile?.name===name&&profile.icon===icon){send(pending);pending=null}
 else{socket?.close();connect()}
}
$('create').onclick=()=>enter('create');$('matchKutu').onclick=()=>enter('match');
$('join').onsubmit=e=>{e.preventDefault();enter('join')};
$('leave').onclick=()=>action('leave');$('friend').onclick=()=>action('friend');
const btn=(op,label,style='')=>'<button class="'+style+'" data-op="'+op+'">'+label+'</button>';
function modal(title,sub,buttons){
 $('overlay').innerHTML='<h2>'+title+'</h2><p>'+sub+'</p>'+buttons+btn('leave','Odadan çık');
 $('overlay').hidden=false
}
const davetSozu=navigator.share?'Daveti gönder':'Daveti kopyala';
const koltuk=(r,max)=>'<div class="koltuklar">'+Array.from({length:max},(_,j)=>{const x=r.players[j];return x?'<div class="dolu"><i>'+icons[x.icon]+'</i><span>'+x.name+(x.away?'<b>Birazdan dönüyor</b>':x.ready?'<b>Hazır</b>':'')+'</span></div>':'<div><i></i>Boş koltuk</div>'}).join('')+'</div>';
const ara=r=>{const t=Giris.tek(r.game);return '<p class="ara">'+(r.game==='fener'?'Takım arkadaşı':'Rakip')+' aranıyor…</p><a class="tekGec" href="'+t.yol+'">Beklemeden '+t.ad.toLocaleLowerCase('tr-TR').replace('kuzgo','Kuzgo')+'</a>'};
function render(previous=room){
 const r=room,m=r.players[r.seat],p=r.players[1-r.seat],el=$('game');
 $('home').hidden=true;$('room').hidden=false;$('overlay').hidden=true;document.body.dataset.oyun=r.game;$('room').dataset.hal=r.phase;
 $('vs').textContent=nameOf(m)+(p?' · '+nameOf(p):'');
 $('friend').hidden=!p||r.friends;
 $('friend').textContent=m.request?'İstek gitti':p?.request?'Kabul et':'Arkadaş ekle';
 $('friend').disabled=m.request;
 const football=r.game==='mac',quiz=r.game==='plaka',inStage=(football||r.game==='fener')&&r.phase==='play';
 document.body.className=inStage?'stage':'';
 if(!inStage&&stage){stage.remove();stage=null}
 const max=r.game==='okey'?4:2,full=r.players.length===max;
 if(Masa.titles[r.game]){
  $('vs').textContent=nameOf(m);
  $('friend').hidden=max===4||!p||r.friends
 }
 // Diğer oyuncu hazır olduğunda basılmakta olan düğmeyi DOM'dan kaldırma.
 if(r.phase==='wait'&&full&&!m.ready&&previous?.code===r.code&&previous.seat===r.seat&&
    previous.game===r.game&&el.querySelector('[data-op="ready"]')){
  el.querySelector('.koltuklar').outerHTML=koltuk(r,max);
  return
 }
 if(Masa.titles[r.game]){
  if(r.phase==='wait'){
   const seats=koltuk(r,max)
   el.innerHTML='<div class="panel center"><h2>'+Masa.titles[r.game]+' · '+r.players.length+'/'+max+'</h2>'+seats+'<p>'+Masa.help[r.game]+'</p>'+
    (full?(m.ready?'Diğer oyuncular bekleniyor…':btn('ready','Hazırım','gold')):r.random?ara(r):'<p class="code">'+r.code+'</p>'+btn('copy',davetSozu,'gold')+
    profile.friends.filter(x=>x.online).map(x=>'<button data-invite="'+x.id+'">'+nameOf(x)+' · Davet et</button>').join(''))+'</div>'
  }else Masa.show(r,el,action)
  const away=r.players.find(x=>x.away)
  if(away&&r.phase==='play')modal('Bağlantı koptu',away.name+' geri dönüyor…','')
  return
 }
 if(r.phase==='wait'){
  const title=quiz?'Plaka Kapışması':football?'Mahalle Maçı':r.game==='kutu'?'Kutu Kapışması':'Fener ve Poyraz · '+(r.level+1)+'. oda';
  el.innerHTML='<div class="panel center"><h2>'+title+'</h2>'+
   koltuk(r,2)+(p?'<p>'+(quiz?'Aynı 10 soru. Her doğru 1 puan. Hız puanı yok.':football?(r.seat?'Kırmızı':'Mavi')+' takım sensin. İlk 5 gol veya 60 saniye.':r.game==='kutu'?'Aynı dizilimde ayrı kararlar. En yüksek puan kazanır. İlk teklifte bitirebilirsin.':r.seat?'Poyraz sensin. Çarklara üfle.':'Fener sensin. Işık halkalarını bul.')+'</p>'+(m.ready?'Diğer oyuncu bekleniyor…':btn('ready','Hazırım','gold')):
   r.random?ara(r):'<small>Oda kodu</small><p class="code">'+r.code+'</p>'+btn('copy',davetSozu,'gold')+'<p>Bağlantıyı yalnız arkadaşına gönder.</p>')+
   (r.random?'<small>İki dakika içinde başlayın.</small>':'<small>Oda 30 dakika açık kalır.</small>')+'</div>';
  if(!p&&!r.random)el.innerHTML+=profile.friends.map(x=>'<button '+(x.online?'':'disabled ')+'data-invite="'+x.id+'">'+nameOf(x)+(x.online?' · Davet et':' · Çevrim dışı')+'</button>').join('')
 }else if(r.phase==='done'){
  const d=r.data,k=quiz||r.game==='kutu';
  const title=football?(d.winner===r.seat?'Kazandın!':'Rakibin kazandı'):k?(d.score===d.opponent?'Berabere':d.score>d.opponent?'Kazandın!':'Rakibin kazandı'):'Odayı birlikte geçtiniz!';
  el.innerHTML='<div class="panel center"><h2>'+title+'</h2><p class="score">'+(football?'Mavi '+d.score[0]+' – '+d.score[1]+' Kırmızı':k?number(d.score)+' – '+number(d.opponent):Math.floor(d.time)+' saniye · '+d.falls+' düşüş')+'</p>'+
   (m.vote?'<p>Tercihin: '+(m.vote==='next'?'Sonraki oda':'Rövanş')+'</p>':'')+
   (p.vote?'<p>Arkadaşının tercihi: '+(p.vote==='next'?'Sonraki oda':'Rövanş')+'</p>':'')+
   btn('again','Rövanş','gold')+(r.game==='fener'&&r.level<19?btn('next','Sonraki oda'):'')+'</div>'
  if(quiz)el.innerHTML+='<details class="panel"><summary>Cevaplarını incele</summary>'+d.review.map(x=>'<p>'+(x.ok?'✓ ':'✗ ')+x.prompt+' · '+x.solution+(x.ok?'':' (seçimin '+x.pick+')')+'</p>').join('')+'</details>';
 }else if(quiz)plates(r.data);
 else if(inStage){
  if(!stage){
   stage=document.createElement('iframe');stage.title=football?'Mahalle Maçı':'Fener ve Poyraz';
   stage.src=(football?'/iki-kisilik-futbol/?ko=2&seat=':'./stage.html?v=2&seat=')+r.seat+'&oda='+(r.level+1);el.replaceChildren(stage);
   stage.onload=()=>{if(stage){stage.focus();stage.contentWindow.postMessage({world:room.data},location.origin)}}
  }
 }else boxes(r.data);
 if(p?.away&&r.phase!=='wait'||p?.pause||m.pause){
  stage?.contentWindow.postMessage({stop:true},location.origin);
  modal(p?.away?'Bağlantı koptu':'Mola',p?.away?'60 saniye içinde geri dönebilir.':p?.pause?'Arkadaşın molada.':'Oyun durdu.',m.pause?btn('resume','Devam et','gold'):'')
 }else if(stage){stage.contentWindow.postMessage({resume:true},location.origin);stage.focus()}
}
function plates(d){
 const q=d.question,l=d.last;
 const feedback=l?(l.ok?'✓ Doğru':'✗ Yanlış')+' · '+l.prompt+' → '+l.solution:'Her doğru 1 puan';
 const head='<small>Sen '+d.k+'/10 · Rakip '+d.progress+'/10 · '+d.score+' doğru</small>';
 const board=q?'<h2>'+(d.k%2?'Plakası kaç?':'Hangi il?')+'</h2><strong class="plate">'+q.prompt+'</strong><div class="choices">'+q.choices.map((x,n)=>'<button data-index="'+d.k+'" data-answer="'+n+'">'+x+'</button>').join('')+'</div>':'<h2>Etap tamam!</h2><p>Rakibin cevapları bekleniyor.</p>';
 $('game').innerHTML='<div class="panel center quiz">'+head+board+'<p role="status">'+feedback+'</p></div>'
}
function boxes(d){
 const opened=new Map(d.opened),cl=d.clue;
 const text=cl?({az:'Kutun '+cl.n+' puandan az.',cok:'Kutun en az '+cl.n+' puan.',yok:'Kutunda '+cl.n+' yok.',uc:'Şunlardan biri: '+cl.list?.join(', ')})[cl.type]:'';
 let info=d.phase==='sec'?'Kendi kutunu seç':d.phase==='ac'?d.left+' kutu aç':d.phase==='teklif'?'Teklif · '+number(d.offer):'Kutunu değiştirecek misin?';
 if(d.phase==='bitti'){$('game').innerHTML='<div class="panel center"><h2>'+number(d.score)+' puan</h2>Diğer oyuncunun kararı bekleniyor.</div>';return}
 let out='<small>Tur '+d.round+' · Rakip '+(d.finished?'bitirdi':d.progress+' kutu açtı')+'</small><h2>'+info+'</h2>';
 if(d.phase==='teklif')out+='<p>Kuzgo: '+text+'<small>Altı ipucundan biri yalan.</small></p><div class="row">'+btn('al','Kabul','gold')+btn('devam','Devam')+(d.deal?'':btn('pazarlik','Pazarlık'))+'</div>';
 if(d.phase==='son')out+='<div class="row">'+btn('tut','Kutumu tut','gold')+btn('degistir','Değiştir')+'</div>';
 out+='<div class="grid">';
 for(let n=0;n<20;n++){
  const mine=d.mine===n,open=opened.has(n);
  out+='<button data-box="'+n+'" class="'+(mine?'mine':open?'opened':'')+'" '+(mine||open||!['sec','ac'].includes(d.phase)?'disabled':'')+'>'+(mine?'★ ': '')+(open?number(opened.get(n)):n+1)+'</button>'
 }
 const last=d.opened.at(-1);
 out+='</div><small>★ Senin kutun · Değerler yalnızca oyun puanıdır.</small>';
 out+='<div class="panel pool"><small>'+(last?'Son açılan · '+(last[0]+1)+'. kutu · '+number(last[1])+' puan':'Seçtiğin kutu sona kadar kapalı kalır.')+'</small><h3>Kalan puanlar</h3><div>'+d.remaining.map(n=>'<span>'+number(n)+'</span>').join('')+'</div></div>';
 $('game').innerHTML=out
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 const {game:g,icon:i,op,box,remove}=b.dataset;
 if(g){game=g;setup()}
 if(i!=null){icon=+i;setup()}
 if(b.dataset.invite){action('invite',{id:b.dataset.invite});say('Davet gönderiliyor…')}
 if(b.dataset.answer!=null&&room&&room.rev===+b.dataset.index&&online){
  action('answer',{n:+b.dataset.answer});
  for(const el of document.querySelectorAll('[data-answer]'))el.disabled=true
 }
 if(remove)action('forget',{id:remove});
 if(box!=null&&room)action(room.data.phase,{n:+box});
 if(!op)return;
 if(op==='copy'){
  const url=location.origin+'/online/?oyun='+room.game+'#'+room.code;
  if(navigator.share)try{await navigator.share({title:'Kuzgun Oyun',text:'Oda kodu '+room.code,url});return}catch(x){if(x.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);say('Davet kopyalandı.')}catch{say(url)}
 }else if(op==='resume'){action('pause',{value:false});stage?.focus()}
 else action(op)
});
window.onmessage=e=>{
 if(e.origin!==location.origin||e.source!==stage?.contentWindow||!room)return;
 const m=e.data;
 if(m.op==='screen')stage.contentWindow.postMessage({world:room.data},location.origin);
 if(m.op==='input')action('input',{n:m.n});
 if(m.op==='pause')action('pause',{value:true})
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&room&&['mac','fener'].includes(room.game)&&room.phase==='play')action('pause',{value:true})
});
function offline(){
 if(!room&&!online&&!pending&&!directoryVisible()&&!get('token'))return;
 disconnected=true;online=false;clearTimeout(retry);
 if(directoryVisible())listStatus('İnternet yok. Bağlanınca liste yenilenecek.');
 const ws=socket;socket=null;ws?.close();
 $('status').textContent='İnternet yok';health.textContent='';
 stage?.contentWindow.postMessage({stop:true},location.origin);
 if(room)modal('Bağlantı kesildi','Ağ geri geldiğinde odana dönmeyi deneyeceğiz.','')
}
window.addEventListener('offline',offline);
window.addEventListener('online',()=>{
 if(disconnected)connect();else if(online)ping()
});
if(get('token'))connect();
})();
