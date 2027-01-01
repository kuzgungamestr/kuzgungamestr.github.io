(()=>{
'use strict';
const M=DolmusAday,$=id=>document.getElementById(id),draw=mahalle(document.querySelector('canvas'),M);
const touch=matchMedia('(pointer:coarse)'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),file=location.protocol==='file:';
const hash=location.hash;
if(!file&&/^#(sefer=2-|meydan=)/.test(hash)){location.replace((hash.startsWith('#meydan')?'harita.html':'yokus.html')+hash);return}
if(!file&&hash.startsWith('#sefer=3-')){location.replace('klasik/'+hash);return}
const key='kuzgun-dolmus-mahalle-v8',previous={...read('kuzgun-dolmus-mahalle-v4'),...read('kuzgun-dolmus-mahalle-v5'),...read('kuzgun-dolmus-mahalle-v7')},profile={...previous,...read(key)},v3=read('kuzgun-dolmus-mahalle-v3');
let career=Number(profile.career)||0;
const novice=()=>!career; // Henüz bir hattı durak kaçırmadan bitirmedi: ipuçları erken gelir.
const rank=()=>['Çırak','Kalfa','Şoför','Usta'][Math.min(3,Math.floor(career/5))];
function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
const book=M.account(profile.book);
const paints=[['#0879ce',0],['#02857e',100],['#b43754',150]];
const vehicle=()=>{
 const bus=M.create(id);
 if(book.gear.tire&&id===2)bus.grip*=1.12;
 if(window.AnkaraFM)window.AnkaraFM.boost=book.gear.audio;
 return Object.assign(bus,{model:book.model,gear:book.gear,paint:paints[book.paint][0],plate:book.plate,motto:book.motto,cabin:!!profile.cabin});
};
const available=i=>i===7||i<5||i===5&&book.open||i===6&&book.gear.license;
function camera(){profile.cabin=s.cabin=!s.cabin;save()}
$('camera').onclick=camera;
const records=M.lines.map((_,i)=>Number(profile.best?.[i])||0);
const old=M.lines.map((_,i)=>Math.max(...['kuzgun-dolmus-yokus-v2','kuzgun-dolmus-v1'].map(k=>Number(read(k).best?.[i]?.points)||0)));
const challenge=/^#sefer=[45789]-([1-8])-(\d{1,4})$/.exec(hash);
let id=challenge&&available(+challenge[1]-1)?+challenge[1]-1:0,mode,s,lesson=false,taught=!!(profile.taught||v3.taught),notify='',until=0,shake=0;
let via=!!profile.via;
let visualOnly=!!profile.visualOnly;
function guideLabel(){$('guide').textContent='İlk 10 saniye · '+(visualOnly?'Sadece simgeler':'Yazılı ipucu')}
$('guide').onclick=()=>{visualOnly=!visualOnly;guideLabel();save()};
guideLabel();
const taps=new Set();
const held=new Map(),buttons=[...document.querySelectorAll('[data-key]')],sound=n=>window.Ses?.cal(n);
const actions={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowRight:'right',KeyD:'right',ArrowLeft:'left',KeyA:'left',KeyQ:'accept',KeyE:'door'};
function press(code,k){if(mode==='play'&&s.phase==='drive'&&k){held.set(code,k);if(k==='door'||k==='accept')taps.add(k)}}
function clear(){taps.clear();held.clear();buttons.forEach(b=>b.classList.remove('pressed'))}
buttons.forEach(b=>{
 b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId,b.dataset.key)};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>held.delete(e.pointerId);
 b.oncontextmenu=e=>e.preventDefault();
 b.onclick=e=>{if(!e.detail&&!e.pointerType){press('tap',b.dataset.key);setTimeout(()=>held.delete('tap'),130)}};
});
addEventListener('keydown',e=>{
 if(mode==='play'&&e.code==='KeyR'&&!e.repeat)requestSong();
 if(mode==='play'&&e.code==='KeyC'&&!e.repeat)camera();
 if(mode==='play'&&s.phase==='boarding'&&s.fare&&/^(Digit[1-7]|Backspace|Enter)$/.test(e.code)){
  e.preventDefault();if(e.repeat)return;
  if(e.code==='Enter')give();else addNote(e.code==='Backspace'?-1:Number(e.code.at(-1))-1);
  return
 }
 if(e.code==='Escape'&&!e.repeat){if(mode==='play')pause();else if(mode==='settings')$('resume').click();return}
 if(mode==='play'&&actions[e.code]){e.preventDefault();if(e.repeat)return;press(e.code,actions[e.code])}
});
addEventListener('keyup',e=>held.delete(e.code));
function show(name){
 clear();mode=name;document.querySelectorAll('section').forEach(b=>b.hidden=b.id!==name);
 if(name!=='play'){window.Ses?.dongu(null);MaviSes.stop()}
 window.AnkaraFM?.scene(name);
}
function pause(){if(mode==='play'){settings(true)}else clear()}
addEventListener('blur',pause);addEventListener('orientationchange',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function settings(driving){
 $('settingsTitle').textContent=driving?'Mola':'Ayarlar';
 $('reset').hidden=$('exit').hidden=!driving;$('resume').textContent=driving?'Devam et':'Geri';
 show('settings');
}
function save(){try{localStorage.setItem(key,JSON.stringify({best:records,taught,career,book,visualOnly,via,cabin:profile.cabin}));return true}catch{return false}}
const label=i=>'0'+(i+1)+' · '+M.lines[i].name;
function target(){return challenge&&id===+challenge[1]-1?+challenge[2]:0}
function garage(){
 show('garage');
 book.day=M.account(book).day;
 const d=book.day;
 $('balance').textContent=rank()+' · '+book.rep+' itibar · Kasa '+book.cash+' ₺';
 $('daily').innerText='Bugün   +'+d.gross+' ₺ bilet   −'+d.cost+' ₺ mazot   +'+d.bonus+' ₺ görev · +'+(d.tips||0)+' ₺ bahşiş\nFilo +'+(d.fleet||0)+' ₺ · Garaj −'+(d.spent||0)+' ₺\nNet '+(d.gross+d.bonus+(d.tips||0)+(d.fleet||0)-d.cost-(d.spent||0))+' ₺';
 $('jobs').innerText=M.goals.map(([name,n,prize],i)=>name+'   '+d.count[i]+'/'+n+'   '+(d.count[i]===n?'✓':prize+' ₺')).join('\n')+'\n'+(book.open?'06 Bahçelievler açık':'Durak kaçırmadan bitir → 06 Bahçelievler');
 document.querySelectorAll('#paints button').forEach((b,i)=>{
  const [color,cost]=paints[i],owned=book.owned.includes(i);
  b.style.borderTop='8px solid '+color;
  b.textContent=['Gök mavi','Petrol','Bordo'][i]+' '+(i===book.paint?'✓':owned?'Seç':cost+' ₺');
  b.onclick=()=>preview(i);
 });
 if(document.getElementById('shop')?.replaceChildren){
  $('plate').value=book.plate;$('motto').value=book.motto;
  $('stock').textContent='Mazot kredisi '+book.tank+' ₺ · Temiz '+(book.clean||0)+' sefer';
  $('fleet').replaceChildren(...book.fleet.map(i=>{
   const b=document.createElement('button');b.textContent=['Mavi 06','Uzun','Eko'][i]+(i===book.model?' ✓':'');
   b.onclick=()=>{book.model=i;s=vehicle();save();garage()};return b
  }));
  $('shop').replaceChildren(...M.shop.map(([k,label,cost,desc])=>{
   const b=document.createElement('button'),owned=book.gear[k]||k==='tank'&&book.tank>0||k==='wash'&&book.clean;
   b.disabled=!!owned||cost>book.cash;b.textContent=label+(owned?' ✓':' · '+cost+' ₺');
   const span=document.createElement('span');span.textContent=desc;b.append(span);
   if(k==='audio'&&window.AnkaraFM?.supportsBass===false){span.textContent='Bu tarayıcıda bas desteği yok';b.disabled=true}
   b.onclick=()=>{if(!M.buy(book,k))return;s=vehicle();$('receipt').textContent=save()?label+' alındı':'Kaydedilemedi';garage();if(k==='wash'||k==='tank')service(k)};return b;
  }));
 }
 preview(book.paint);
}
let bayStart=0,bayKind='';
function service(k){
 bayKind=k;bayStart=performance.now();show('service');draw.service?.($('bay'),s,k,reduced.matches?3:0);
 $('serviceTitle').textContent=k==='wash'?'06 • Oto yıkama':'06 • Akaryakıt';
 $('serviceText').textContent=(k==='wash'?'3 sefer boyunca +3 memnuniyet':'50 ₺ mazot kredisi')+' · '+$('receipt').textContent;
}
$('serviceBack').onclick=garage;
function preview(i){
 const cost=book.owned.includes(i)?0:paints[i][1],apply=$('applyPaint');
 document.querySelectorAll('#paints button').forEach((b,n)=>b.style.outline=n===i?'2px solid #ffdf87':'none');
 draw.preview?.($('preview'),s,paints[i][0]);
 apply.disabled=i===book.paint||book.cash<cost;
 apply.textContent=i===book.paint?'Kullanımda':book.cash<cost?'Eksik bakiye '+(cost-book.cash)+' ₺':cost?'Satın al ve uygula · '+cost+' ₺':'Uygula';
 apply.onclick=()=>{
  if(i===book.paint||book.cash<cost)return;
  if(!book.owned.includes(i)){book.cash-=cost;book.day.spent=(book.day.spent||0)+cost;book.owned.push(i)}
  book.paint=i;s.paint=paints[i][0];$('receipt').textContent=save()?'Boya uygulandı':'Cihaza kaydedilemedi';garage();
 };
}
$('personal').onclick=()=>{
 book.motto=$('motto').value.trim().slice(0,38)||'ANKARA';book.plate=$('plate').value.toLocaleUpperCase('tr').replace(/[^A-Z0-9 ÇĞİÖŞÜ]/g,'').trim().slice(0,11)||'06 M 1967';
 s=vehicle();$('receipt').textContent=save()?'Kaydedildi':'Kaydedilemedi';garage();
};
$('garageBtn').onclick=()=>{$('receipt').textContent='Gövde boyası seç';garage()};
$('leave').onclick=home;
function home(){
 s=vehicle();lesson=false;show('home');
 const first=!taught&&!id&&!target();
 $('extras').hidden=$('learn').hidden=!taught;
 $('line').textContent=first?M.lines[0].name+' → '+M.lines[0].stops.at(-1).name+'  •  İlk iki durakta Kuzgo yanında':label(id) +' → '+M.lines[id].stops.at(-1).name+'  •  '+(target()?'Hedef '+target():(records[id]?'En iyi '+records[id]+' · ':'')+rank()+(career<15?' '+career%5+'/5':''));
}
$('mamak').onclick=()=>{id=7;start()};
function requestSong(){
 if(mode!=='play'||$('want').hidden||!window.AnkaraFM?.raise())return;
 if(M.respond(s)){message('Eyvallah kaptan! +5 ₺');$('want').hidden=true}
}
$('want').onclick=requestSong;
function start(tutorial=false){
 window.HrafelGameSession?.restart();
 $('fare').hidden=true;s=M.dispatch(M.prepare(vehicle()),tutorial?0:career,via);lastMap='';if(tutorial){s.manual=false;s.eventsOn=false;s.event=0;if(!s.id)s.position=24};lesson=tutorial;until=shake=0;show('play');hud({});sound('green')
}
function roadLabel(){set('via',via?'Güzergâh · Geniş virajlar ⇄':'Güzergâh · İç sokaklar ⇄')}
$('via').onclick=()=>{via=!via;roadLabel();save()};
function pick(){
 roadLabel();
 $('list').replaceChildren(...M.lines.map((a,i)=>{
  let b=document.createElement('button'),sub=document.createElement('span');
  b.textContent=label(i)+'  •  '+a.time+' · '+M.character[i]+' · '+a.weather;
  sub.textContent=a.stops.map(x=>x.name).join(' → ')+' · '+a.stops.length+' durak'+(records[i]?' · '+records[i]+' p':'')+(v3.best?.[i]?' · V3 '+v3.best[i]:'')+(old[i]?' · Eski '+old[i]:'');
  if(i===5&&!book.open){b.disabled=true;sub.textContent='Kilitli · Bir hattı yolcuyla ve durak kaçırmadan tamamla'}
  if(i===6&&!available(i)){b.disabled=true;sub.textContent='Garajdan Terminal ruhsatı al · 340 ₺'}
  if(book.comfort[i]!=null)sub.textContent+=' · En iyi konfor %'+book.comfort[i];
  b.append(sub);b.onclick=()=>{id=i;home()};return b;
 }));show('pick')
}
$('learn').onclick=()=>{id=0;start(true)};$('go').onclick=()=>start(!taught&&!id&&!target());$('routes').onclick=pick;
$('back').onclick=$('exit').onclick=$('menu').onclick=home;$('options').onclick=()=>settings(false);
$('pause').onclick=pause;$('resume').onclick=()=>show($('reset').hidden?'home':'play');
$('reset').onclick=()=>start(lesson);$('again').onclick=()=>start();$('next').onclick=()=>{do{id=(id+1)%M.lines.length}while(!available(id));start()};
$('skip').onclick=()=>{lesson=false;s.manual=true;taught=true;save()};
function result(){
 const score=M.finishedScore(s),before=records[id],stars=M.stars(s),f=s.faults;
 const earned=stars&&!s.missed?s.safe:0;
 career+=earned;
 const bill=M.settle(book,s);
 if(stars)records[id]=Math.max(before,score);
 const advice=s.missed?'Tüm duraklarda dur':s.comfort<85?'Konfor hedefi %85':s.exact<Math.ceil(s.served/2)?'3★ için '+(Math.ceil(s.served/2)-s.exact)+' tam duruş daha':'';
 const saved=save();show('end');$('copy').hidden=true;
 $('routeEnd').textContent=label(id);$('title').textContent=stars?s.missed?'Sefer bitti':'Son durak!':'Yolcu kalmış';
 $('stars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);$('points').textContent=score+' puan';
 $('best').textContent=!saved?'Cihaza kaydedilemedi':!stars?'Yolcuları varışa ulaştır':(before<score?'Yeni rekor!  ':'En iyi '+before+'  ')+(target()?'Hedefe fark '+(score-target()):before?'Fark '+(score-before):'');
 $('report').innerText=rank()+(career<15?' '+career%5+'/5':'')+' · +'+earned+' ilerleme · '+s.change+' doğru üst\n'+s.delivered+' yolcu · %'+s.comfort+' konfor · '+Math.floor(s.time-s.skipped)+' sn\n'+s.exact+' tam duruş · '+s.bonus+' atkılı · '+s.missed+' kaçan durak\n'+f.brake+' sert fren · '+f.following+' takip · '+f.signal+' ışık · '+f.bump+' kasis'+(s.waiting?' · '+s.waiting+' bekleyen':'');
 $('report').innerText+='\nMemnuniyet %'+bill.satisfaction+' · İtibar '+book.rep+'\nBilet '+s.revenue+' − mazot '+bill.cost+' + görev '+bill.bonus+' + filo '+bill.fleet+' + bahşiş '+bill.tips+' = '+bill.net+' ₺'+(s.discount?'\nÖğrenci indirimi '+s.discount+' ₺ dahil':'')+(bill.prepaid?' · Karttan '+bill.prepaid+' ₺':'')+(bill.unlock?'\n06 Bahçelievler açıldı!':'');
 $('report').innerText+='\nKasa farkı '+s.adjust+' ₺ · Fazla '+s.over+' ₺ · Düzeltilen '+s.short+' ₺ · Süre aşımı '+s.expired;
 if(s.manual)$('report').innerText+='\n'+s.won+' rekabet · '+s.turns+' temiz dönüş · '+s.wrong+' destek · '+s.requests+' radyo isteği';
 if(saved&&stars&&!advice)$('best').textContent+=' · Hedef '+(records[id]+1)+' p';
 if(saved&&stars&&advice)$('best').textContent+=' · '+advice;
 $('next').textContent=id===7?'İlk hat':'Sonraki hat';$('share').hidden=!stars;sound(stars?'perfect':'brake');
}
$('share').onclick=async()=>{
 const text='Mahalle Dolmuşu • '+label(id)+' • '+M.finishedScore(s)+' puan. Geçebilir misin?'+(file?'':' '+location.origin+location.pathname+'#sefer=9-'+(id+1)+'-'+M.finishedScore(s));
 try{if(navigator.share)return await navigator.share({text});await navigator.clipboard.writeText(text);$('best').textContent='Kopyalandı'}catch(e){if(e.name!=='AbortError'){$('copy').hidden=false;$('copy').value=text;$('copy').select()}}
};
function message(t){notify=t;until=s.time+1.55}
// Yokuş aşağı fren daha geç tutar; r.warn düz yola göre hesaplanır.
const late=r=>Math.max(0,s.speed*s.speed/(2*Math.max(2.4,4.2*s.grip+7*M.grade(s.position+r.warn/2,s.id)))-s.speed*s.speed/(8.4*s.grip));
// Ders: ilk iki durakta Kuzgo yan koltukta. Gaza basana fren yapmaz, tek düğmeyle de durağa varılır.
function helper(cmd,r){
 const a=M.current(s),near=r.delta<30&&r.delta>-4,out=s.lane<.67;
 cmd={...cmd};
 if(cmd.right&&!cmd.brake&&s.speed<2.4&&r.delta>3)cmd.gas=true;
 if(near&&out&&!cmd.left&&s.speed>.4){
  if(!cmd.right&&!s.helped){s.helped=true;message('Kuzgo dümeni tuttu · Sağa yanaşıyoruz')}
  cmd.right=true;
 }
 if(s.speed>8.7)cmd.gas=false;
 const same=r.car!=null&&r.car>s.position&&Math.abs(s.lane-a.lane)<.36,gap=same?r.car-6-s.position:Infinity;
 const room=v=>v*.3+v*v/7.6+1.5,closing=r.slowing?s.speed:Math.max(0,s.speed-4);
 const light=r.red||r.amber&&(a.mark-3-s.position)>s.speed*(7-r.t);
 const line=light&&s.position<=a.mark-3?a.mark-3-s.position:Infinity;
 if(gap<room(closing)+1||line<room(s.speed)&&s.speed>.3){cmd.gas=false;cmd.brake=s.speed>1.2||line<1.5}
 if(r.delta<=r.warn+.2+late(r)&&s.speed>.45||r.delta<=2){
  if(!cmd.brake&&s.speed>1)message('Kuzgo frene yardım etti');
  cmd.gas=false;cmd.brake=true;
 }
 return cmd;
}
function update(cmd){
 let r=M.road(s);
 if(lesson&&s.phase==='drive')cmd=helper(cmd,r);
 const was=s.comfort,events=M.step(s,cmd);
 for(const e of events){
  switch(e){
   case 'locked':
    message(s.speed>=.45?'Önce dur':Math.abs(M.road(s).delta)>5?'Durağa yaklaş':'Sağa yanaş');break;
   case 'turn':message('Temiz dönüş · +20');break;
   case 'assist':message('Dönüş desteği · Yavaşladın');break;
   case 'rival':message(s.extra?'Ek yolcu · +12 ₺':'Rakipten önce · +12 ₺');break;
   case 'school':message('Güvenli sürüş · +10 ₺');break;
   case 'market':message('Pazar durağı · +8 ₺');break;
   case 'ticket':MaviSes.coin?.();break;
   case 'step':MaviSes.foot?.();break;
   case 'door':if(!MaviSes.hiss())sound('door');clear();break;
   case 'close':if(!MaviSes.hiss(true))sound('doorClose');break;
   case 'guest':sound('gakMerak');message('Kuzgo haber verdi! Atkılı yolcu sırada.');break;
   case 'missed':message('Durak kaçtı · Sıradakine yetiş');break;
   case 'brake':case 'signal':case 'following':case 'bump':
    shake=7;sound('brake');message({signal:'Kırmızı ışık',following:'Yakın takip',brake:'Sert fren',bump:'Kasis!'}[e]+' · −'+(was-s.comfort)+' konfor');break;
   case 'finished':result();break;
  }
 }
 if(lesson&&s.index>1){taught=true;lesson=false;s.manual=true;save()}
}

const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
const coins=[...document.querySelectorAll('[data-note]')];
function addNote(i){
 if(mode!=='play'||s.phase!=='boarding'||s.fare?.answer!==null)return;
 const before=s.fare.sum;M.pickNote(s,i);
 if(before!==s.fare.sum){MaviSes.coin?.();s.fare.hint=''}
}
function give(){
 if(mode==='play'&&s.fare&&(s.fare.sum||!s.fare.due)&&M.settleFare(s)){
  if(s.fare.result.startsWith('Tam'))sound('perfect');else sound('gakMerak')
 }
}
coins.forEach((b,i)=>b.onclick=()=>addNote(i));
$('undo').onclick=()=>addNote(-1);$('give').onclick=give;
$('helper').onclick=()=>{
 const f=s.fare;if(mode!=='play'||!f||f.answer!==null)return;
 const ans=M.breakdown(f.due-f.sum,s.stock);
 f.hint=!ans?'Son parayı geri al':ans.length?'Kuzgo · '+ans.map(i=>M.notes[i]).join(' + ')+' ₺':'Hazır, uzat!'
};
function till(f){
 const done=f.answer!==null,left=M.fareSeconds(s);
 set('clock',done?'✓':Math.ceil(left)+' sn');
 $('clock').style.color=left<3&&!done?'#ffac89':'#94f4d5';
 set('fareType',f.text+' · '+f.price+' ₺');
 set('ask',f.paid+' ₺ uzattı'+(f.tip?' · 5 ₺ bahşiş':'')+(f.help?'  →  '+f.due+' ₺ geri':''));
 set('counted',done?f.result:f.hint||('Hazır '+f.sum+' ₺'+(f.stack.length?'  ·  '+f.stack.slice(-5).map(i=>M.notes[i]).join(' + '):'  ·  Paraya dokun')));
 coins.forEach((b,i)=>{
  set('qty'+i,'×'+s.stock[i]);
  b.disabled=done||!s.stock[i]||f.sum+M.notes[i]>f.paid;
  if(b.dataset.qty!==String(s.stock[i])){b.dataset.qty=String(s.stock[i]);b.setAttribute('aria-label',M.notes[i]+' lira, '+s.stock[i]+' adet')}
 });
 $('undo').disabled=done||!f.sum;$('helper').disabled=done;
 $('give').disabled=done||!f.sum&&f.due>0;
}
function distanceText(delta){
 // Avoid rounding a locked door into the parking band.
 if(delta>10)return Math.round(delta)+' m';
 const d=delta>5?Math.max(5.1,Math.ceil(delta*10-1e-9)/10):Math.abs(delta);
 return (delta<-.05?'+':'')+d.toFixed(1).replace('.',',')+' m';
}
let lastMap='';
function map(s){
 const tag=s.id+'-'+Math.floor(s.position)+'-'+s.index;
 if(tag===lastMap)return;lastMap=tag;
 const c=$('mini').getContext?.('2d');if(!c)return;
 const line=M.lines[s.id],a=M.locate(s,s.position);
 c.clearRect(0,0,216,144);c.save();c.translate(108,112);c.rotate(-a.h);
 const pair=d=>{const p=M.locate(s,d);return [(p.x-a.x)*.84,(p.y-a.y)*.84]};
 c.lineCap='round';c.lineJoin='round';
 for(const [from,to,col,w] of [[-40,176,'#384d62',21],[0,176,'#58e3c1',10]]){
  c.beginPath();for(let i=from;i<=to;i+=3)c.lineTo(...pair(s.position+i));c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(const stop of line.stops)if(stop.at>=s.position&&stop.at-s.position<160){c.beginPath();c.arc(...pair(stop.at),9,0,Math.PI*2);c.fillStyle='#ffd260';c.fill()}
 c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(108,93);c.lineTo(123,125);c.lineTo(108,120);c.lineTo(93,125);c.fill()
}
function hud(cmd){
 const r=M.road(s),a=M.current(s),dist=a.mark-s.position,near=r.delta<=5,parked=s.phase!=='drive';
 let hint='',focus='';
 const early=late(r)+(novice()?1.2*Math.max(0,s.speed-2.5):0); // yokuş payı + yeni oyuncuya tepki payı
 const atLine=dist-3<=r.warn+early+4,pass=dist<14||dist-3<s.speed*(7-r.t); // ışığa fren vakti geldi mi, sarıda geçer mi
 const f=s.fare;
 $('fare').hidden=!f||s.phase!=='boarding';
 if(!$('fare').hidden)till(f);
 let talk='';
 if(parked){
  const p=s.queue.find(p=>!p.done);
  if(p)talk=p.out?(s.comfort<80?'Biraz yavaş kaptan…':'Sağ ol kaptan!'):p.guest?'Yer ayırdığın için sağ ol!':['Şuradan bir öğrenci uzatır mısın?','Evladım, yavaş gidelim.','Pazar çantama dikkat!','Mesaiye yetişir miyim?','Abi radyonun sesini açsana.','Müsait bir yerde kaptan!','Maça yetişelim!','Doğru hatta mı bindim?'][p.role];
  if(f)talk=f.answer!==null?(f.result.startsWith('Tam')?'Eyvallah kaptan!':'Hesaba dikkat kaptan!'):f.tip?'Beş lira da senin olsun kaptan!':f.count>1?'Arkadan '+f.count+' kişi uzattık!':f.students?'Öğrenciyim kaptan.':f.paid===200?'İki yüzlük bozabilir misin?':'Bir tam alır mısın?';
  hint=p?p.out?'İnenlere yol ver':'Biniş · '+M.lines[id].stops[p.to].name:'Kapı kapanıyor';
 }else if(r.can){hint='Kapıyı aç · E';focus='door'}
 else if((r.delta<=r.warn+1+early||near)&&s.speed>.4){hint='Frenle · S';focus='brake'}
 else if(near&&s.lane<.65){hint='Sağa yanaş · D';focus='right'}
 else if(r.delta>5&&r.delta<8&&s.speed<.45){hint='Biraz daha ilerle';focus='gas'}
 else if(r.amber&&!pass&&atLine){hint='Sarı ışık · Yavaşla';focus='brake'}
 else if(r.red&&dist>=2.9&&dist<40){hint=(atLine?'Kırmızı ışık · ':'İleride kırmızı ışık · ')+Math.ceil(3.8-r.t)+' sn';focus=atLine?'brake':''}
 else if(r.slowing&&r.car>s.position&&r.car-s.position<35&&Math.abs(s.lane-a.lane)<.32){hint='Öndeki duruyor · Frenle';focus='brake'}
 else if(r.car!=null&&r.car>s.position&&r.car-s.position<23&&Math.abs(s.lane-a.lane)<.32){focus=a.lane>.5?'left':'right';hint='Önde araç · '+Math.ceil(r.car-s.position)+' m · '+(focus==='left'?'Sola':'Sağa')+' geç'}
 else if(a.kind==='B'&&dist>0&&dist<35){hint='Araç ve kasis · 18 km/sa altına in'}
 else if(r.bump&&dist>0&&dist<35){hint='Kasis · '+((a.kind==='B'?1-a.lane:a.lane)<.5?'Sağdan':'Soldan')+' geç veya 18 km/sa altına in'}
 else if((lesson&&!s.index&&s.position>(s.id?3:27)||r.delta<38)&&s.lane<.65&&s.speed>0){hint='Sağa yanaş · D';focus='right'}
 else if(lesson&&!s.index&&s.position>(s.id?3:27)&&s.lane<.65){hint='Gaz ve sağ yön';focus='right'}
 else if(!s.speed||(lesson||novice()&&s.index<2)&&s.speed<6&&r.delta>r.warn+early+9){hint='Gazı basılı tut · W';focus='gas'}
 else if(r.offer){hint='Kuzgo yolcu buldu · 3 durak yer ayır';focus='accept'}
 else if(s.optional&&r.delta>26)hint='Atkılı yolcu · Varışta +50 puan';
 else if(s.speed>9&&Math.abs(M.curve(s.position,s.id))>.72)hint='Viraj · Gazı bırak';
 else if(s.speed>11){hint='Gazı bırak · Yumuşak fren için 39 km/sa'}
 if(!parked&&lesson&&r.offer&&!s.optional&&r.delta>27){focus='accept';hint='Kuzgo yolcu buldu · Q ile çağır'}
 if(touch.matches)hint=hint.replace(/ · [WSDE]$/,'').replace('Q ile çağır','Atkılıyı al');
 if(!hint&&r.delta<48&&s.people.some(p=>p.to===s.index))hint=a.name+' · İnecek var!';
 if(!parked&&s.people.length&&r.delta<65&&r.delta>48){
  const rider=s.people.find(p=>p.to===s.index);
  if(rider)talk=['Üstüm kaldı mı?','Beni durakta indir evladım.','Poşetleri alayım.','Saat kaç oldu?','Ses biraz daha açılsın mı?','Biraz erken inebilir miyim?','Stada yakın mı?','Burası '+a.name+' mı?'][rider.role];
 }
 if(!parked&&s.people.length&&until>s.time&&notify.includes('konfor'))talk='Biraz sakin kaptan!';
 if(!parked&&!talk&&r.delta<44&&r.delta>28&&s.people.some(p=>p.to===s.index))talk='Müsait bir yerde kaptan!';
 const j=a.junction-s.position,arrow=a.angle<0?'↰':'↱',next=s.manual&&a.angle&&j>=0;
 if(next&&j<=30&&j>0&&focus!=='brake'&&!(r.signal&&dist>0&&(r.red||r.amber))&&(!r.bump||dist<0)&&!r.can){
  hint=s.speed>8.35?'Dönüş · 30 km/sa altına in':s.aligned?'Dönüş hazır · Oku bırak':(a.angle<0?(touch.matches?'← Basılı tut':'← A basılı tut'):(touch.matches?'Basılı tut →':'D basılı tut →'));
  focus=s.speed>8.35?'brake':s.aligned?'':a.angle<0?'left':'right'
 }
 if(parked&&s.time<until&&notify.includes('₺')&&f?.answer==null)hint=notify;
 const greet=lesson&&!s.index&&!parked&&s.time<6;
 if(greet)talk='Kuzgo: '+a.name+' durağında '+a.board+' yolcu bekliyor!';
 set('talk',talk);
 if(!greet&&(!visualOnly||s.time>=10))window.AnkaraFM?.line(talk);
 set('camera',s.cabin?'Dış':'İç');

 if(r.offer)set('guest','Atkılı +50 · '+r.room+' boş / '+a.board+' bekleyen'+(a.board>=r.room?' · biri kalır':''));
 if(!parked&&r.car!=null&&r.car>s.position&&r.car-s.position<20&&Math.abs(s.lane-a.lane)<.32&&r.bump&&dist>0){
   hint='Önde araç ve kasis · 18 km/sa altına in';focus='brake'
 }
 set('hint',!parked&&!r.can&&focus!=='brake'&&until>s.time?notify:hint);
 const icons=visualOnly&&!parked&&s.time<10;
 const calm=lesson&&!s.index;
 $('play').classList.toggle('ders',lesson&&!parked&&!icons);
 $('navigator').hidden=icons||parked||calm;$('camera').hidden=parked||calm;
 $('want').hidden=icons||parked||s.radioDone||r.delta<20||!s.people.some(p=>p.role===4);
 if(!parked&&!icons){
  set('street',a.street+(next&&j<=30?' · '+Math.abs(M.profiles[s.id][s.index])+'°':''));
  $('maneuver').style.backgroundSize=(next&&j<=30?Math.min(100,s.turnHold/.28*100):0)+'% 3px';
  const event=r.rival?(r.rivalLeft>0?'Rakip · '+Math.ceil(r.rivalLeft)+' sn':'Rakip geçti'):s.event===2?'Pazar · +8 ₺':s.event===3?'Okul · +10 ₺':'';
  set('maneuver',next?arrow+' '+Math.ceil(j)+' m'+(j<31?' · 30 km/sa':event?' · '+event:''):event||'↑ '+a.name);
  map(s)
 }
 $('play').classList.toggle('icons',icons);$('radio').hidden=icons;
 if(icons){
  set('hint',({gas:'▲',brake:'■',left:'◀',right:'▶',door:'⇄',accept:'＋'})[focus]||'');
  set('talk','');
 }
 set('speed',String(Math.round(s.speed*3.6)));set('stop',(s.index+1)+'/'+M.lines[id].stops.length+' '+a.name+' · '+distanceText(r.delta));
 set('stat',s.people.length+'/8 yolcu  •  %'+s.comfort+' konfor');
 $('stat').style.color=s.comfort<85?'#ffb08f':'#f8f2dc';
 const bar=document.querySelector('progress');bar.value=(s.position-a.start)/(a.at-a.start);
 $('guest').hidden=parked||!r.offer;$('skip').hidden=!lesson||parked||icons;
 document.querySelector('nav').hidden=parked;
 for(let b of buttons){
  const k=b.dataset.key;b.classList.toggle('ready',r.can&&k==='door');b.classList.toggle('focus',focus===k&&!parked);b.classList.toggle('pressed',!!cmd[k]);
 }
}
let last=0,bank=0,engine=0,lastPaint=-1;
function frame(now){
 const dt=Math.min(.12,(now-last)/1000);last=now;
 const cmd=Object.fromEntries([...held.values()].filter(k=>k!=='door'&&k!=='accept').map(k=>[k,true]));
 if(mode==='play'){
  bank+=dt;
  while(bank>=M.DT&&mode==='play'){
   if(taps.size){
    const oneShot={...cmd};for(const k of taps)oneShot[k]=true;
    taps.clear();update(oneShot);
   }else update(cmd);
   bank-=M.DT}
  if(mode==='play'){
   hud(cmd);MaviSes.run(s,cmd);
   if(now>engine){engine=now+170;window.Ses?.dongu('idle',.85+s.speed*.038,.45)}
  }
 }else bank=0;
 if(mode!=='play'&&now-lastPaint<60){requestAnimationFrame(frame);return}
 lastPaint=now;shake*=.84;
 if(mode==='service')draw.service?.($('bay'),s,bayKind,reduced.matches?3:(now-bayStart)/1000);
 draw(s,reduced.matches?0:mode==='home'?now/1000:s.time,mode,cmd.brake,reduced.matches?0:Math.sin(now*.06)*shake);
 requestAnimationFrame(frame);
}
home();requestAnimationFrame(frame);
window.HrafelGameSession?.watch(()=>({phase:mode==='end'?'result':mode==='play'?'play':mode==='settings'?'pause':'menu',mode:target()?'challenge':'level',active:mode==='play',stage:id+1,turnBased:false}));
addEventListener('hashchange',()=>{if(location.hash!==hash)location.reload()});
// Start loading the existing short fallback as soon as the game loads.
function spare(){
 if(window.FMYedek||!document.createElement)return;
 const x=document.createElement('script');x.src='yedek.js?v=83';x.async=true;
 x.onload=()=>window.dispatchEvent(new Event('fmready'));
 x.onerror=()=>window.addEventListener?.('online',spare,{once:true});
 document.body?.append(x);
}
spare();
})();
