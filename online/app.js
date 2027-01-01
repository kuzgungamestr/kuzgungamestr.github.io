(()=>{
'use strict';
const $=id=>document.getElementById(id),icons=['🦊','🐺','🐼','🦉','🐯','🐸'];
const get=k=>{try{return localStorage.getItem('ko1.'+k)}catch{}},set=(k,v)=>{try{localStorage.setItem('ko1.'+k,v)}catch{}};
let game='kutu',icon=Number(get('icon'))||0,socket,room,stage,profile,pending,retry,delay=500,online=false,govde=false,yenile,gecis=null;
const health=$('quality');
let lastPing=0,average=0,refreshPopulation;
function pong(sent){
 if(sent!==lastPing)return;
 const ms=Math.max(1,Date.now()-sent);lastPing=0;
 average=Math.round(average?average*.6+ms*.4:ms);
 health.textContent=(average<100?'İyi':average<220?'Orta':'Gecikmeli')+' · '+average+' ms';
 health.title='Sunucuya gidiş dönüş süresi'
}
function ping(){
 if(document.hidden)return;
 if(!online){health.textContent='';average=0;lastPing=0;return}
 if(lastPing&&Date.now()-lastPing>8000)health.textContent='Yanıt bekleniyor';
 if(lastPing&&Date.now()-lastPing>12000){recover(socket);return}
 if(!lastPing){lastPing=Date.now();send({op:'rtt',at:lastPing})}
}
async function presence(){
 if(document.hidden)return;
 try{
  const res=await fetch('https://zlzxqfovwymihraukyui.supabase.co/functions/v1/kuzgun-online-v1/presence',{cache:'no-store',signal:AbortSignal.timeout(6000)});
  const {active}=await res.json();if(!res.ok||!Number.isInteger(active))throw Error();
  Giris.nufus(Math.max(0,active-(online?1:0)))
 }catch{Giris.nufus(null)}
}
setInterval(ping,3500);setInterval(presence,15000);presence();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){presence();ping()}});
// Plaka: asil oyun /plaka-oyunu/?ko=1 olarak odanin icinde acilir. Kurallar orada, burasi yalniz tasir.
let yolBitti=false,yolKart=false,ciktim=false;
const yolda=r=>r?.game==='plaka'&&r.phase!=='wait'&&!!r.data?.tohum;
// Kutu: asil oyun /kutu-yarismasi/?ko=1. Kurallar sunucuda, telefona yalniz kendi actigi kutular gelir. Eski sunucuda data.g yoktur, eski izgara acilir.
const kutuda=r=>r?.game==='kutu'&&r.phase!=='wait'&&!!r.data?.g;
const asilda=r=>yolda(r)||kutuda(r),ASIL={plaka:['Plaka Kapışması','/plaka-oyunu/?ko=1'],kutu:['Kutu Kapışması','/kutu-yarismasi/?ko=1']};
const yolSinif=()=>yolBitti?'sahne':yolKart?'stage kartli':'stage';
// Okey: tek kisilik Cay Bahcesi masasinin aynisi, masa.js icindeki cercevede. Sunucu botu yurutur, kopan masayi durdurmaz.
const okeyde=r=>r?.game==='okey'&&r.phase!=='wait';
let okeyKopma;
const yolYolla=()=>{const {code,rev,seviye,seat,round,phase,players,friends,data}=room;stage.contentWindow?.postMessage({oda:{code,rev,seviye,seat,round,phase,players,friends,data}},location.origin)};
const nameOf=p=>icons[p.icon]+' '+p.name;
const number=v=>v.toLocaleString('tr-TR');
const say=msg=>{$('notice').hidden=!msg;$('notice').textContent=msg};
function send(m){if(socket?.readyState===1)socket.send(JSON.stringify(m))}
function action(op,extra={}){send({op,code:room?.code,round:room?.round,rev:room?.rev,...extra})}
function setup(){
 $('icons').innerHTML=icons.map((x,i)=>'<button aria-label="Avatar '+(i+1)+'" data-icon="'+i+'" aria-pressed="'+(icon===i)+'">'+x+'</button>').join('');
 for(const b of document.querySelectorAll('[data-game]'))b.setAttribute('aria-pressed',game===b.dataset.game);
 $('match').textContent=Giris.bul(game);Giris.kur()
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
 if(asilda(room)&&!ciktim&&msg==='Oda kapandı.')msg=(room.players[1-room.seat]?.name||'Arkadaşın')+(kutuda(room)?' oyundan':' yarıştan')+' ayrıldı.';
 ciktim=yolBitti=yolKart=false;room=null;stage=null;pending=null;$('game').replaceChildren();$('overlay').hidden=true;
 document.body.className='';$('home').hidden=false;$('room').hidden=true;Giris.odaBitti();say(msg)
}
readInvite();window.addEventListener("hashchange",readInvite);
// kisa yenilenmede masa kapanmaz, uzarsa haber verilir
function okeyKoptu(){okeyKopma??=setTimeout(()=>{okeyKopma=null;if(okeyde(room)&&!online)modal('Yeniden bağlanılıyor…','Yerin duruyor, sıran gelirse bir bot senin yerine oynar.','')},3000)}
function recover(ws){
 if(!ws||ws!==socket)return;
 socket=null;ws.close();online=false;
 stage?.contentWindow.postMessage({stop:true},location.origin);
 if(asilda(room));else if(okeyde(room))okeyKoptu();else if(room)modal('Yeniden bağlanılıyor…','Odanı geri getiriyoruz.','');
 else say('Bağlanılıyor…');
 connect()
}
// yedek: sunucu soketi kapatmadan once ikincisi acilir, hazir olunca yerine gecer. Oyun kesilmez
function connect(yedek){
 const ws=new WebSocket('wss://zlzxqfovwymihraukyui.supabase.co/functions/v1/kuzgun-online-v1');
 if(yedek)gecis=ws;else{gecis=null;clearTimeout(retry);online=false;$('status').textContent='Bağlanıyor…';socket=ws}
 const deadline=setTimeout(()=>yedek?ws.close():recover(ws),12000);
 const sendTo=m=>ws.readyState===1&&ws.send(JSON.stringify(m));
 ws.onopen=()=>{if(yedek||socket===ws)sendTo({op:'hello',frames:2,tables:1,okey:2,yol:1,kutu:1,token:get('token'),name:$('name').value.trim(),icon})};
 ws.onclose=e=>{
  clearTimeout(deadline);
  if(gecis===ws){gecis=null;if(socket?.readyState>1)connect();return}
  if(socket!==ws||gecis)return;
  stage?.contentWindow.postMessage({stop:true},location.origin);
  online=false;$('status').textContent='Bağlantı kesildi';
  if(e.code===4001||e.code===1008||e.code===4002){home(e.code===4001?'Diğer sekmeye geçtin.':'Bağlantı sınırı. Biraz sonra dene.');return}
  if(!room)say('Bağlanılıyor…');if(okeyde(room))okeyKoptu();else if(room&&!asilda(room))modal('Yeniden bağlanılıyor…',room.phase==='wait'?'Odan açık duruyor.':'60 saniye boyunca yerin korunur.','');
  retry=setTimeout(connect,delay);delay=Math.min(5000,delay*2)
 };
 ws.onmessage=e=>{
  const m=JSON.parse(e.data);
  if(yedek&&gecis!==ws){ws.close();return}
  if(yedek&&m.t==='hello'){yedek=false;gecis=null;const eski=socket;socket=ws;eski?.close()}
  if(ws!==socket)return;
  switch(m.t){
   case 'rtt':pong(m.at);break;
   case 'hello':
    clearTimeout(deadline);online=true;govde=m.govde===1;clearTimeout(yenile);
    if(m.renew)yenile=setTimeout(()=>{if(ws!==socket||ws.readyState!==1||document.hidden)return;action('flush');connect(true)},m.renew);
    delay=500;lastPing=0;ping();presence();clearTimeout(refreshPopulation);refreshPopulation=setTimeout(presence,4800);if($('notice').textContent==='Bağlanılıyor…')say('');set('token',m.token);$('status').textContent='Bağlı';
    if(!m.resume&&room)home('Oda artık açık değil.');
    if(!m.resume&&pending)send(pending);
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
   case 'room':if(bosOdam(m,davetKodu)){room=m;action('leave');room=null;break}davetKodu='';katiliyor=false;if(room?.rev!==m.rev||room?.code!==m.code||room?.phase!==m.phase||m.players.length!==room?.players.length)say('');room=m;render();break;
   case 'frame':if(stage&&room){room.data=m.data;stage.contentWindow.postMessage({world:m.data},location.origin)}break
  }
 }
}
function enter(op){
 let name=$('name').value.trim();
 if(!/^[\p{L}\p{N} _-]{2,16}$/u.test(name))return say('Takma ad için 2–16 harf veya rakam kullan.');
 set('name',name);set('icon',icon);say('');katiliyor=op==='join';if(!katiliyor)davetKodu='';
 pending={op,game,level:+$('level').value,code:$('code').value};
 if(online&&profile?.name===name&&profile.icon===icon){send(pending);pending=null}
 else{socket?.close();connect()}
}
$('create').onclick=()=>enter('create');$('matchKutu').onclick=()=>enter('match');
$('join').onsubmit=e=>{e.preventDefault();enter('join')};
$('leave').onclick=()=>{ciktim=true;action('leave')};$('friend').onclick=()=>action('friend');
const btn=(op,label,style='')=>'<button class="'+style+'" data-op="'+op+'">'+label+'</button>';
function modal(title,sub,buttons){
 $('overlay').innerHTML='<h2>'+title+'</h2><p>'+sub+'</p>'+buttons+btn('leave','Odadan çık');
 $('overlay').hidden=false
}
const davetSozu=navigator.share?'Daveti gönder':'Daveti kopyala';
const koltuk=(r,max)=>'<div class="koltuklar">'+Array.from({length:max},(_,j)=>{const x=r.players[j];return x?'<div class="dolu"><i>'+icons[x.icon]+'</i><span>'+x.name+(x.away?'<b>Birazdan dönüyor</b>':x.ready?'<b>Hazır</b>':'')+'</span></div>':'<div><i></i>Boş koltuk</div>'}).join('')+'</div>';
const ara=r=>{const t=Giris.tek(r.game);return '<p class="ara">'+(r.game==='fener'?'Takım arkadaşı':'Rakip')+' aranıyor…</p><a class="tekGec" href="'+t.yol+'">Beklemeden '+t.ad.toLocaleLowerCase('tr-TR').replace('kuzgo','Kuzgo')+'</a>'};
// Kutu: asil oyunun uc rakibi. Secim iki tarafa da gider, hazir olanlar yeniden onaylar
const kuzgoSec=r=>r.seviye==null?'':'<div class="kuzgoSec" role="group" aria-label="Kuzgo nasıl olsun?">'+[['Çırak',1,10000],['Kalfa',2,15000],['Usta',3,20000]].map(([ad,y,h],i)=>'<button data-op="seviye" data-deger="'+i+'" aria-pressed="'+(r.seviye===i)+'"><b>'+ad+' Kuzgo</b><small>'+y+' yalan, hedef '+number(h)+'</small></button>').join('')+'</div>';
function render(){
 const r=room,m=r.players[r.seat],p=r.players[1-r.seat],el=$('game');
 $('home').hidden=true;$('room').hidden=false;$('overlay').hidden=true;document.body.dataset.oyun=r.game;$('room').dataset.hal=r.phase;
 $('vs').textContent=nameOf(m)+(p?' · '+nameOf(p):'');
 $('friend').hidden=!p||r.friends;
 $('friend').textContent=m.request?'İstek gitti':p?.request?'Kabul et':'Arkadaş ekle';
 $('friend').disabled=m.request;
 const football=r.game==='mac',quiz=r.game==='plaka',yol=asilda(r),inStage=yol||okeyde(r)||(football||r.game==='fener')&&r.phase==='play';
 if(!yol)yolBitti=false;
 document.body.className=yol?yolSinif():inStage?'stage':'';
 if(!inStage&&stage){stage.remove();stage=null}
 if(yol){
  if(!stage){stage=document.createElement('iframe');[stage.title,stage.src]=ASIL[r.game];stage.allow='autoplay';el.replaceChildren(stage)}
  else yolYolla();
  return
 }
 if(Masa.titles[r.game]){
  const max=r.game==='okey'?4:2,full=r.players.length===max;
  $('vs').textContent=nameOf(m)
  $('friend').hidden=r.players.length!==2||r.friends
  if(r.game==='okey'&&r.phase==='wait')el.innerHTML='<div class="panel center"><h2>Okey · '+r.players.length+'/4</h2>'+Masa.okeyBekle(r,koltuk(r,4),btn,davetSozu)+(r.random?'':profile.friends.filter(x=>x.online).map(x=>'<button data-invite="'+x.id+'">'+nameOf(x)+' · Davet et</button>').join(''))+'</div>'
  else if(r.phase==='wait'){
   const seats=koltuk(r,max)
   el.innerHTML='<div class="panel center"><h2>'+Masa.titles[r.game]+' · '+r.players.length+'/'+max+'</h2>'+seats+'<p>'+Masa.help[r.game]+'</p>'+
    (full?(m.ready?'Diğer oyuncular bekleniyor…':btn('ready','Hazırım','gold')):r.random?ara(r):'<p class="code">'+r.code+'</p>'+btn('copy',davetSozu,'gold')+
    profile.friends.filter(x=>x.online).map(x=>'<button data-invite="'+x.id+'">'+nameOf(x)+' · Davet et</button>').join(''))+'</div>'
  }else Masa.show(r,el,action)
  const away=r.players.find(x=>x.away)
  if(away&&r.phase==='play'&&r.game!=='okey')modal('Bağlantı koptu',away.name+' geri dönüyor…','')
  return
 }
 if(r.phase==='wait'){
  const title=quiz?'Plaka Kapışması':football?'Mahalle Maçı':r.game==='kutu'?'Kutu Kapışması':'Fener ve Poyraz · '+(r.level+1)+'. oda';
  el.innerHTML='<div class="panel center"><h2>'+title+'</h2>'+
   koltuk(r,2)+(r.game==='kutu'?kuzgoSec(r):'')+(p?'<p>'+(quiz?'İkiniz de aynı yoldasınız. Hızlı bildikçe vites artar, puanı yüksek olan kazanır.':football?(r.seat?'Kırmızı':'Mavi')+' takım sensin. İlk 5 gol veya 60 saniye.':r.game==='kutu'?'Önünüzde aynı 20 kutu var, kararlar ayrı. Puanı yüksek olan kazanır.':r.seat?'Poyraz sensin. Çarklara üfle.':'Fener sensin. Işık halkalarını bul.')+'</p>'+(m.ready?'Diğer oyuncu bekleniyor…':btn('ready','Hazırım','gold')):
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
   stage.src=(football?'/iki-kisilik-futbol/?ko=2&seat=':'./stage.html?v=2&seat=')+r.seat+'&oda='+(r.level+1)+(govde&&!football?'&govde=1':'');el.replaceChildren(stage);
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
 }else if(op==='seviye')action('seviye',{value:+b.dataset.deger})
 else if(op==='es')action('es',{value:b.dataset.deger==='1'})
 else if(op==='resume'){action('pause',{value:false});stage?.focus()}
 else action(op)
});
// Olcum satiri yalniz bu belgeyi gorur: kutu bitisindeki dugme ve kartlarin yerini ona gorunmez kutularla bildirir (masa.js okeyDolu gibi)
let dolu=null;
setInterval(()=>{
 const ic=kutuda(room)&&yolBitti&&stage?.contentDocument;
 if(!ic){dolu?.remove();dolu=null;return}
 if(!dolu){dolu=document.createElement('div');dolu.className='okeyDolu';dolu.setAttribute('aria-hidden','true');document.body.append(dolu)}
 const yer=[...ic.querySelectorAll('.ust>*,#bitis:not([hidden]) :is(button,h2,.puan,p,.ag-kart,.ag-yolda)')].map(x=>x.getBoundingClientRect()).filter(r=>r.width>1&&r.height>1).map(r=>'left:'+Math.round(r.left)+'px;top:'+Math.round(r.top)+'px;width:'+Math.round(r.width)+'px;height:'+Math.round(r.height)+'px');
 if(dolu.dataset.yer!==yer.join()){dolu.dataset.yer=yer.join();dolu.innerHTML=yer.map(s=>'<i role="button" style="'+s+'"></i>').join('')}
},250);
const HAMLE=['sec','ac','pazarlik','al','devam','tut','degistir'];
window.onmessage=e=>{
 if(e.origin!==location.origin||e.source!==stage?.contentWindow||!room)return;
 const m=e.data;
 if(asilda(room)){
  if(m.op==='screen')yolYolla();
  else if(m.op==='gorunum'){yolBitti=!!m.bitis;document.body.className=yolSinif()}
  else if(m.op==='kart'){yolKart=!!m.acik;document.body.className=yolSinif()}
  else if(m.op==='hamle'){if(room.game==='plaka')action('hamle',{rev:m.rev,h:m.h});else if(HAMLE.includes(m.h))action(m.h,{rev:m.rev,n:m.n})}
  else if(m.op==='seviye')action('seviye',{value:m.value});
  else if(m.op==='leave'){ciktim=true;action('leave')}
  else if(['sure','again','friend'].includes(m.op))action(m.op);
  return
 }
 if(m.op==='screen')stage.contentWindow.postMessage({world:room.data},location.origin);
 if(m.op==='input')action('input',{n:m.n,b:m.b});
 if(m.op==='pause')action('pause',{value:true})
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&room&&['mac','fener'].includes(room.game)&&room.phase==='play')action('pause',{value:true})
});
if(get('token'))connect();
})();
