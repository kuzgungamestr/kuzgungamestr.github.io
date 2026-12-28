(()=>{
'use strict';
const M=DolmusAday,$=id=>document.getElementById(id),draw=mahalle(document.querySelector('canvas'),M);
const touch=matchMedia('(pointer:coarse)'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),file=location.protocol==='file:';
const hash=location.hash;
if(!file&&/^#(sefer=2-|meydan=)/.test(hash)){location.replace((hash.startsWith('#meydan')?'harita.html':'yokus.html')+hash);return}
if(!file&&hash.startsWith('#sefer=3-')){location.replace('klasik/'+hash);return}
const key='kuzgun-dolmus-mahalle-v4',v3=read('kuzgun-dolmus-mahalle-v3');
let career=Number(read(key).career)||0;
const rank=()=>['Çırak','Kalfa','Şoför','Usta'][Math.min(3,Math.floor(career/5))];
function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
const records=M.lines.map((_,i)=>Number(read(key).best?.[i])||0);
const old=M.lines.map((_,i)=>Math.max(...['kuzgun-dolmus-yokus-v2','kuzgun-dolmus-v1'].map(k=>Number(read(k).best?.[i]?.points)||0)));
const challenge=/^#sefer=4-([1-5])-(\d{1,4})$/.exec(hash);
let id=challenge?+challenge[1]-1:0,mode,s,lesson=false,taught=!!(read(key).taught||v3.taught),notify='',until=0,shake=0;
const held=new Map(),buttons=[...document.querySelectorAll('[data-key]')],sound=n=>window.Ses?.cal(n);
const actions={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowRight:'right',KeyD:'right',ArrowLeft:'left',KeyA:'left',KeyQ:'accept',KeyE:'door'};
function press(code,k){if(mode==='play'&&s.phase==='drive'&&k)held.set(code,k)}
function clear(){held.clear();buttons.forEach(b=>b.classList.remove('pressed'))}
buttons.forEach(b=>{
 b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId,b.dataset.key)};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>held.delete(e.pointerId);
 b.oncontextmenu=e=>e.preventDefault();
 b.onclick=e=>{if(!e.detail&&!e.pointerType){press('tap',b.dataset.key);setTimeout(()=>held.delete('tap'),130)}};
});
addEventListener('keydown',e=>{
 if(mode==='play'&&/^Digit[123]$/.test(e.code)&&!e.repeat)M.pay(s,20+5*Number(e.code.at(-1)));
 if(e.code==='Escape'&&!e.repeat){if(mode==='play')pause();else if(mode==='settings')$('resume').click();return}
 if(mode==='play'&&actions[e.code]){e.preventDefault();press(e.code,actions[e.code])}
});
addEventListener('keyup',e=>held.delete(e.code));
function show(name){
 clear();mode=name;document.querySelectorAll('section').forEach(b=>b.hidden=b.id!==name);
 if(name!=='play'){window.Ses?.dongu(null);MaviSes.stop()}
 window.KuzgunMusic?.setActive(name!=='settings');
}
function pause(){if(mode==='play'){settings(true)}else clear()}
addEventListener('blur',pause);addEventListener('orientationchange',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function settings(driving){
 $('settingsTitle').textContent=driving?'Mola':'Ayarlar';
 $('reset').hidden=$('exit').hidden=!driving;$('resume').textContent=driving?'Devam et':'Geri';
 show('settings');
}
function save(){try{localStorage.setItem(key,JSON.stringify({best:records,taught,career}));return true}catch{return false}}
const label=i=>'0'+(i+1)+' · '+M.lines[i].name;
function target(){return challenge&&id===+challenge[1]-1?+challenge[2]:0}
function home(){
 s=M.create(id);lesson=false;show('home');
 $('go').textContent=taught||id?'Sefere çık':'Sürerek öğren';
 $('line').textContent=label(id) +' → '+M.lines[id].stops.at(-1).name+'  •  '+(target()?'Hedef '+target():records[id]?'En iyi '+records[id]:rank()+' · '+career);
}
function start(tutorial=false){
 window.HrafelGameSession?.restart();
 $('fare').hidden=true;s=M.create(id);lesson=tutorial;until=shake=0;show('play');hud({});sound('green')
}
function pick(){
 $('list').replaceChildren(...M.lines.map((a,i)=>{
  let b=document.createElement('button'),sub=document.createElement('span');
  b.textContent=label(i)+'  •  '+a.time+' · '+a.weather;
  sub.textContent=a.stops.map(x=>x.name).join(' → ')+' · '+a.stops.length+' durak'+(records[i]?' · '+records[i]+' p':'')+(v3.best?.[i]?' · V3 '+v3.best[i]:'')+(old[i]?' · Eski '+old[i]:'');
  b.append(sub);b.onclick=()=>{id=i;home()};return b;
 }));show('pick')
}
$('learn').onclick=()=>{id=0;start(true)};$('go').onclick=()=>start(!taught&&!id&&!target());$('routes').onclick=pick;
$('back').onclick=$('exit').onclick=$('menu').onclick=home;$('options').onclick=()=>settings(false);
$('pause').onclick=pause;$('resume').onclick=()=>show($('reset').hidden?'home':'play');
$('reset').onclick=()=>start(lesson);$('again').onclick=()=>start();$('next').onclick=()=>{id=(id+1)%5;start()};
$('skip').onclick=()=>{lesson=false;taught=true;save()};
function result(){
 const score=M.finishedScore(s),before=records[id],stars=M.stars(s),f=s.faults;
 if(stars&&!s.missed)career+=s.safe;
 if(stars)records[id]=Math.max(before,score);
 const saved=save();show('end');$('copy').hidden=true;
 $('routeEnd').textContent=label(id);$('title').textContent=stars?s.missed?'Sefer bitti':'Son durak!':'Yolcu kalmış';
 $('stars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);$('points').textContent=score+' puan';
 $('best').textContent=!saved?'Cihaza kaydedilemedi':!stars?'Yolcuları varışa ulaştır':(before<score?'Yeni rekor!  ':'En iyi '+before+'  ')+(target()?'Hedefe fark '+(score-target()):before?'Fark '+(score-before):'');
 $('report').innerText=rank()+' · '+s.safe+' güvenli duruş · '+s.change+' doğru üst\n'+s.delivered+' yolcu · %'+s.comfort+' konfor · '+Math.floor(s.time)+' sn\n'+s.exact+' tam duruş · '+s.bonus+' atkılı · '+s.missed+' kaçan durak\n'+f.brake+' sert fren · '+f.traffic+' yakın takip/ışık · '+f.bump+' kasis'+(s.waiting?' · '+s.waiting+' bekleyen':'');
 $('next').textContent=id===4?'İlk hat':'Sonraki hat';$('share').hidden=!stars;sound(stars?'perfect':'brake');
}
$('share').onclick=async()=>{
 const text='Mahalle Dolmuşu • '+label(id)+' • '+M.finishedScore(s)+' puan. Geçebilir misin?'+(file?'':' '+location.origin+location.pathname+'#sefer=4-'+(id+1)+'-'+M.finishedScore(s));
 try{if(navigator.share)return await navigator.share({text});await navigator.clipboard.writeText(text);$('best').textContent='Kopyalandı'}catch(e){if(e.name!=='AbortError'){$('copy').hidden=false;$('copy').value=text;$('copy').select()}}
};
function message(t){notify=t;until=s.time+1.55}
function update(cmd){
 let r=M.road(s);
 if(lesson&&s.index===0&&s.phase==='drive'){
  if(r.delta<52&&s.lane<.65)cmd={right:cmd.right,left:cmd.left,brake:true};
  if(s.speed>8.7)cmd={...cmd,gas:false};
  if((s.speed>.4&&r.delta<=r.warn+1)||r.delta<=2)cmd={...cmd,gas:false,brake:cmd.brake||r.delta<2.5};
  
  if(r.delta<=r.warn+.2&&s.speed>.45&&!heldHas('brake')){s.time+=M.DT;return}
 }
 const events=M.step(s,cmd);
 for(const e of events){
  switch(e){
   case 'door':MaviSes.hiss();sound('door');clear();break;
   case 'close':MaviSes.hiss();sound('doorClose');break;
   case 'guest':sound('gakMerak');message('Kuzgo haber verdi! Atkılı yolcu sırada.');break;
   case 'missed':message('Durak kaçtı · Sıradakine yetiş');break;
   case 'brake':case 'traffic':case 'bump':
    shake=7;sound('brake');message({traffic:'Güvenlik freni',brake:'Sert fren',bump:'Kasis!'}[e]+' · Konfor %'+s.comfort);break;
   case 'finished':result();break;
  }
 }
 if(lesson&&(s.index>1||s.optional)){taught=true;lesson=false;save()}
}
function heldHas(k){return [...held.values()].includes(k)}
const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
const coins=[...document.querySelectorAll('#fare button')];
coins.forEach((b,i)=>b.onclick=()=>{if(mode==='play')M.pay(s,25+5*i)});
function hud(cmd){
 const r=M.road(s),a=M.current(s),dist=a.mark-s.position,near=r.delta<5,parked=s.phase!=='drive';
 let hint='',focus='';
 const f=s.fare;
 $('fare').hidden=!f||s.phase!=='boarding';
 if(!$('fare').hidden){
  set('ask',f.answer===null?'50 ₺ verdi · Ücret '+f.price+' ₺ · Üstü?':f.answer===50-f.price?'Tam para üstü! +15':'Para üstü '+(50-f.price)+' ₺');
  coins.forEach(b=>b.disabled=f.answer!==null)
 }
 if(parked){
  const p=s.queue.find(p=>!p.done);
  hint=p?p.out?'İnenlere yol ver':'Biniş · '+M.lines[id].stops[p.to].name:'Kapı kapanıyor';
 }else if(r.can){hint='Kapıyı aç · E';focus='door'}
 else if((r.delta<=r.warn+1||near)&&s.speed>.4){hint='Frenle · S';focus='brake'}
 else if(near&&s.lane<.65){hint='Sağa yanaş · D';focus='right'}
 else if(r.amber&&dist>=3&&dist<32){hint='Sarı ışık · Yavaşla';focus='brake'}
 else if(r.red&&dist>=2.9&&dist<40){hint='Kırmızı ışık · '+Math.ceil(3.8-r.t)+' sn';focus='brake'}
 else if(r.car!=null&&r.car>s.position&&r.car-s.position<23&&Math.abs(s.lane-a.lane)<.32){focus=a.lane>.5?'left':'right';hint='Yavaş araç · '+(focus==='left'?'Sola':'Sağa')+' geç'}
 else if(a.kind==='B'&&dist>0&&dist<35){hint='Araç ve kasis · 18 km/sa altına in'}
 else if(r.bump&&dist>0&&dist<35){hint='Kasis · '+((a.kind==='B'?1-a.lane:a.lane)<.5?'Sağdan':'Soldan')+' geç veya 18 km/sa altına in'}
 else if(lesson&&!s.index&&s.position>3&&s.lane<.65||r.delta<38&&s.lane<.65){hint='Sağa yanaş · D';focus='right'}
 else if(!s.speed||lesson&&!s.index&&s.speed<7){hint='Gazı basılı tut · W';focus='gas'}
 else if(r.offer){hint='Kuzgo yolcu buldu · 3 durak yer ayır';focus='accept'}
 else if(s.optional&&r.delta>26)hint='Atkılı yolcu · Varışta +50 puan';
 else if(s.speed>11){hint='Gazı bırak · Yumuşak fren için 39 km/sa'}
 if(!parked&&lesson&&r.offer&&!s.optional&&r.delta>27){focus='accept';hint='Kuzgo yolcu buldu · Q ile çağır'}
 if(touch.matches)hint=hint.replace(/ · [WSDE]$/,'').replace('Q ile çağır','Atkılıyı al');
 if(!hint&&r.delta<48&&s.people.some(p=>p.to===s.index))hint=a.name+'’da inecek var!';
 set('hint',!parked&&until>s.time?notify:hint);
 set('speed',String(Math.round(s.speed*3.6)));set('stop',(s.index+1)+'/'+M.lines[id].stops.length+' '+a.name+' · '+Math.max(0,Math.round(r.delta))+' m');
 set('stat',s.people.length+'/8 yolcu  •  %'+s.comfort+' konfor');
 $('stat').style.color=s.comfort<85?'#ffb08f':'#f8f2dc';
 const bar=document.querySelector('progress');bar.value=(s.position-a.start)/(a.at-a.start);
 $('guest').hidden=parked||!r.offer;$('skip').hidden=!lesson||parked;
 document.querySelector('nav').hidden=parked;
 for(let b of buttons){
  const k=b.dataset.key;b.classList.toggle('ready',r.can&&k==='door');b.classList.toggle('focus',focus===k&&!parked);b.classList.toggle('pressed',!!cmd[k]);
 }
}
let last=0,bank=0,engine=0,lastPaint=-1;
function frame(now){
 const dt=Math.min(.12,(now-last)/1000);last=now;
 const cmd=Object.fromEntries([...held.values()].map(k=>[k,true]));
 if(mode==='play'){
  bank+=dt;
  while(bank>=M.DT&&mode==='play'){update(cmd);bank-=M.DT}
  if(mode==='play'){
   hud(cmd);MaviSes.run(s,cmd);
   if(now>engine){engine=now+170;window.Ses?.dongu('idle',.85+s.speed*.038,.45)}
  }
 }else bank=0;
 if(mode!=='play'&&now-lastPaint<60){requestAnimationFrame(frame);return}
 lastPaint=now;shake*=.84;
 draw(s,reduced.matches?0:mode==='home'?now/1000:s.time,mode,cmd.brake,reduced.matches?0:Math.sin(now*.06)*shake);
 requestAnimationFrame(frame);
}
home();requestAnimationFrame(frame);
window.HrafelGameSession?.watch(()=>({phase:mode==='end'?'result':mode==='play'?'play':mode==='settings'?'pause':'menu',mode:target()?'challenge':'level',active:mode==='play',stage:id+1,turnBased:false}));
addEventListener('hashchange',()=>{if(location.hash!==hash)location.reload()});
})();
