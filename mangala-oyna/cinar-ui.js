'use strict';(()=>{
const M=Mangala,R=CinarRakip,C=CinarMotor,Draw=CinarCizim,$=id=>document.getElementById(id),stage=$('stage'),canvas=$('scene'),ctx=canvas.getContext('2d');
const KEY='kuzgun-mangala-cinar-v2',OLD='kuzgun-mangala-v1',PREF='kuzgun-portal-preferences-v1';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const raw=read(KEY,{}),old=read(OLD,{});let match=C.restore(raw.match),level=['easy','normal','hard'].includes(raw.level)?raw.level:'normal',total=[1,5].includes(raw.total)?raw.total:5,fast=!!raw.fast,stats=raw.stats&&['games','wins','local','leaves'].every(k=>Number.isInteger(raw.stats[k])&&raw.stats[k]>=0)?raw.stats:{games:0,wins:0,local:0,leaves:0},recorded=typeof raw.recorded==='string'?raw.recorded:'';
let lastWind=0;let view='menu',paused=false,controller=null,botTimer=null,pending=null,pointer=null,heldIndex=null,cancelled=false,stamp='',toastTimer,notice='',noticeUntil=0,now=0;
const bird=new Image();bird.src='/img/kuzgo.webp';const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function pref(){const p=read(PREF,{});return {...p,favorites:Array.isArray(p?.favorites)?p.favorites:[],recent:Array.isArray(p?.recent)?p.recent:[]}}
function fav(){const p=pref(),yes=p.favorites.includes('mangala');$('favorite').textContent=yes?'Favoriler ✓':'Favorilere ekle';$('favorite').setAttribute('aria-pressed',String(yes))}
$('favorite').onclick=()=>{let p=pref();p.favorites=p.favorites.includes('mangala')?p.favorites.filter(x=>x!=='mangala'):[...p.favorites,'mangala'];write(PREF,p);fav()};
function recent(){let p=pref();p.recent=['mangala',...p.recent.filter(x=>x!=='mangala')].slice(0,8);write(PREF,p)}
const names=m=>m?.mode==='duo'?['Oyuncu 1','Oyuncu 2']:['Sen','Kuzgo'];
function sound(s,n=1){window.Ses?.cal(s,n)}
function music(){window.KuzgunMusic?.setActive(!document.hidden&&!paused&&(view==='menu'||view==='play'));if(view!=='play'||paused||document.hidden)window.Ses?.dongu(null)}
const points=p=>Number(p/2).toLocaleString('tr-TR');
function save(force=false){
 if(match){const r=C.result(match),k=match.seed+':'+match.first+':'+match.total;if(r?.overall&&recorded!==k){recorded=k;if(match.mode==='duo')stats.local++;else{stats.games++;if(r.winner===0)stats.wins++;if(r.leaf)stats.leaves++}}}
 const next=JSON.stringify({match,level,total,fast,stats,recorded});if(force||stamp!==next){stamp=next;write(KEY,JSON.parse(next))}
}
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3000)}
function note(t){notice=t;noticeUntil=performance.now()+1800}
const comments={disrupt:['Planımı bozdun!','Gak! O kuyuyu düşünmüştüm.','Peki, başka kuyuya bakayım.'],again:['Sepetine düştü! Bir hamle daha.','Son ceviz hazinede, sıra yine sende.'],even:['Çift! Cevizler sepete.','Bütün kuyuyu aldın!'],across:['Karşı kuyu senin.','Boş kuyuya tam isabet.'],normal:['Sıra değişti.','Cevizler yerinde.']};
const say=(type,move=0)=>{const a=comments[type]||comments.normal;return a[move%a.length]};
function update(q){
 match=q.match;save();
 if(view==='play'){
  updateHUD(q);
  if(!q.busy&&match.board.done){showResult();return}
  if(!q.busy)schedule()
 }
}
function handle(type,detail){
 if(type==='lift')sound('topla');
 if(type==='place')sound(detail.index===6||detail.index===13?'hazine':'tas');
 if(type==='capture')sound('cift');if(type==='sweep')sound('kalan');
 if(type==='again'&&detail.player===1&&match.mode==='solo')sound('gakSevin');
 if(type==='disrupt'){sound('gakKiz');note(say('disrupt',match?.board.moves))}
 if(type==='move'&&detail.reason!=='normal')note(detail.player===0?say(detail.reason,match?.board.moves):detail.reason==='again'?'Kuzgo bir kez daha oynuyor.':'Rakip ceviz topladı.');
 if(type==='finish'){const r=C.result(match);sound(r?.winner===1&&match.mode==='solo'?'kaybet':'kazan');if(r?.leaf){const key=match.seed;setTimeout(()=>{if(view==='result'&&match?.seed===key)sound('yaprak')},450)}}
}
function build(m){clearTimeout(botTimer);match=m;controller=CinarSurec.create(m,{change:update,event:handle,reduced:()=>reduce.matches,fast:()=>fast});save(true)}
function menuData(){
 const r=match&&C.result(match),unfinished=match&&!r?.overall;
 $('start').firstChild.nodeValue=unfinished?'Devam et':'Otur bakalım';$('startSub').textContent=unfinished?(match.mode==='solo'?'Kuzgo ile ':'İki kişi · ')+match.round+'. set / '+match.total:'Kuzgo\'ya karşı '+total+' set';$('total').value=String(total);
 for(const b of document.querySelectorAll('[data-level]')){b.classList.toggle('active',b.dataset.level===level);b.setAttribute('aria-pressed',String(b.dataset.level===level))}
 const os=old.stats||{};$('records').textContent='Yeni oyun: '+stats.wins+'/'+stats.games+' galibiyet · '+stats.leaves+' yaprak. Eski oyun: '+(Number.isInteger(os.wins)?os.wins:0)+' galibiyet.'+(old.match?' Eski yarım maçın ayrı duruyor.':'');
}
function clearPointer(){if(heldIndex!==null){controller?.cancel();buttons[heldIndex]?.classList.remove('held')}pointer=null;heldIndex=null;cancelled=false}
function setView(v){
 clearTimeout(botTimer);clearPointer();view=v;stage.dataset.view=v;for(const k of ['menu','play','result'])$(k).hidden=k!==v;$('pits').hidden=v!=='play';$('fieldLabels').hidden=v==='menu';
 $('back').href=v==='menu'?'/':'#';$('back').setAttribute('aria-label',v==='menu'?'Oyun salonuna dön':'Mola ver');paused=false;
 if(v==='menu')menuData();music()
}
function start(mode){window.HrafelGameSession?.restart();sound('basla');const seed=crypto.getRandomValues(new Uint32Array(1))[0];build(C.init({mode,level,total,seed,first:0}));recent();notice='';setView('play');updateHUD(controller.get());schedule()}
function resume(){if(!match)return;sound('basla');build(match);setView('play');if(match.board.done){const r=C.result(match);if(r?.overall){showResult();return}showResult();return}recent();updateHUD(controller.get());schedule()}
$('start').onclick=()=>{if(match&&!C.result(match)?.overall)resume();else start('solo')};
$('duo').onclick=()=>{if(match&&!C.result(match)?.overall){pending='duo';$('replaceDialog').showModal()}else start('duo')};
$('confirmNew').onclick=()=>{const m=pending;pending=null;$('replaceDialog').close();start(m||'solo')};$('cancelNew').onclick=()=>{pending=null;$('replaceDialog').close()};
document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{level=b.dataset.level;save(true);menuData()});
$('newSolo').onclick=()=>{$('settingsDialog').close();if(match&&!C.result(match)?.overall){pending='solo';$('replaceDialog').showModal()}else start('solo')};
$('settings').onclick=()=>{$('settingsDialog').showModal();menuData()};$('total').onchange=()=>{total=+$('total').value;save(true);menuData()};
document.querySelectorAll('[data-close]').forEach(el=>el.onclick=()=>$(el.dataset.close).close());
$('back').onclick=e=>{if(view==='menu')return;e.preventDefault();if(view==='result'){setView('menu');return}pause()};
function pause(){if(view!=='play'||paused)return;paused=true;clearTimeout(botTimer);clearPointer();controller.settle();save(true);if(view==='result'){paused=false;return}$('pauseDialog').showModal();music()}
$('resume').onclick=()=>$('pauseDialog').close();$('pauseDialog').onclose=()=>{paused=false;music();if(view==='play')schedule()};
$('leave').onclick=()=>{save(true);$('pauseDialog').close();setView('menu')};
function schedule(){clearTimeout(botTimer);if(view!=='play'||paused||document.hidden||!controller||controller.get().busy||match.board.done||C.human(match))return;
 botTimer=setTimeout(()=>{if(view!=='play'||paused||document.hidden||controller.get().busy||C.human(match)||match.board.done)return;const i=C.bot(match);if(i!==null)controller.play(i,true)},fast?160:400)
}
function showResult(){
 const r=C.result(match);if(!r)return;setView('result');save(true);const n=names(match);$('resultRound').textContent=r.overall?match.total+' set tamamlandı':match.round+'. set tamamlandı';
 $('resultTitle').textContent=r.winner===-1?'Berabere!':r.winner===0&&match.mode==='solo'?'Kazandın!':n[r.winner]+' kazandı!';$('resultScore').textContent=points(match.points[0])+' – '+points(match.points[1]);$('resultText').textContent='Son set: '+match.board.b[6]+' – '+match.board.b[13]+' ceviz.';$('leafBadge').hidden=!r.leaf;$('again').textContent=r.overall?'Bir daha':'Sonraki set';$('share').hidden=!r.overall;$('resultComment').textContent=r.winner===0&&match.mode==='solo'?'Gak! Sepetini iyi doldurdun.':r.winner===1&&match.mode==='solo'?'Yuvam doldu! Bir set daha?':r.winner===-1?'Cevizleri eşit bölüşmüşüz.':'Çınar ikinizi de gördü!';
}
$('again').onclick=()=>{sound('basla');const r=C.result(match);if(!r)return;if(r.overall){const first=1-match.first,seed=crypto.getRandomValues(new Uint32Array(1))[0];build(C.init({mode:match.mode,level:match.level,total:match.total,seed,first}))}else build(C.nextSet(match));setView('play');recent();updateHUD(controller.get());schedule()};
$('menuBack').onclick=()=>setView('menu');$('share').onclick=async()=>{const r=C.result(match);if(!r?.overall)return;const t='Mangala · '+points(match.points[0])+' – '+points(match.points[1])+' · '+(r.leaf?'İpucusuz galibiyet! ':'')+'https://kuzgungames.com.tr/mangala-oyna/';try{if(navigator.share){await navigator.share({text:t});return}await navigator.clipboard.writeText(t);toast('Sonuç kopyalandı.')}catch(e){if(e.name!=='AbortError')toast(t)}};
$('hint').onclick=()=>{const h=controller?.hint();if(h){sound('ipucu');note('Önerilen kuyu: '+(h.index<6?h.index+1:h.index-6))}};$('speed').onclick=()=>{fast=!fast;save(true);updateHUD(controller.get())};
const buttons={};for(let i of [...M.side(0),...M.side(1)]){
 const b=document.createElement('button');b.type='button';b.className='pit';b.dataset.index=i;const n=document.createElement('span');n.className='count';b.append(n);$('pits').append(b);buttons[i]=b;
 b.onpointerdown=e=>{if(view!=='play'||paused||pointer!==null||!controller.hold(i))return;e.preventDefault();pointer=e.pointerId;heldIndex=i;cancelled=false;b.classList.add('held');b.setPointerCapture(e.pointerId)}
 b.onpointermove=e=>{if(pointer!==e.pointerId)return;let r=b.getBoundingClientRect();if(e.clientX<r.left-3||e.clientX>r.right+3||e.clientY<r.top-3||e.clientY>r.bottom+3){cancelled=true;b.classList.remove('held');controller.cancel()}}
 b.onpointerup=e=>{if(pointer!==e.pointerId)return;pointer=null;heldIndex=null;b.classList.remove('held');let r=b.getBoundingClientRect();if(cancelled||e.clientX<r.left-3||e.clientX>r.right+3||e.clientY<r.top-3||e.clientY>r.bottom+3){controller.cancel();sound('yanlis');return}controller.play(i)}
 b.onpointercancel=b.onlostpointercapture=()=>{if(heldIndex===i)clearPointer()};
 b.onclick=e=>{if(e.detail===0&&view==='play'&&!paused)controller.play(i)}
}
function updateHUD(q){
 const m=q.match,b=q.display,n=names(m),legal=!paused&&!q.busy&&C.human(m)?M.legal(m.board):[];
 $('roundLabel').textContent=m.round+'. set / '+m.total;$('turnLabel').textContent=q.busy?'Dağıtılıyor…':m.board.done?'Set bitti':m.mode==='duo'?n[m.board.turn]+' sırası':m.board.turn===0?'Sıra sende':'Kuzgo düşünüyor';$('matchScore').textContent=points(m.points[0])+' – '+points(m.points[1]);
 for(const [k,el] of Object.entries(buttons)){let i=+k;el.disabled=!legal.includes(i);el.querySelector('.count').textContent=b[i];el.setAttribute('aria-label',n[i<6?0:1]+' '+(i<6?i+1:i-6)+'. kuyu, '+b[i]+' ceviz')}
 $('hint').textContent='İpucu · '+(C.HINTS-m.hints);$('hint').disabled=q.busy||!C.human(m)||m.hints>=C.HINTS||m.board.done;$('speed').setAttribute('aria-pressed',String(fast));$('speed').textContent=fast?'Normal hız':'Hızlı dağıt';
 $('opStore').textContent=n[1]+' · '+b[13];$('myStore').textContent=n[0]+' · '+b[6];
}
function cue(q){
 if(view!=='play'){return ''}
 if(q.preview){let p=q.preview;if(p.last===6||p.last===13)return 'Son ceviz hazineye!';if(p.captured)return p.captured+' ceviz yakala!';return 'Son ceviz: '+(p.last<6?p.last+1:p.last-6)+'. kuyu'}
 if(noticeUntil>performance.now())return notice;
 if(q.busy)return q.anim?.kind==='capture'?'Cevizler sepete yuvarlanıyor…':'Cevizler dağıtılıyor…';
 if(q.match.mode==='solo'&&q.match.planVisible&&q.match.board.turn===0)return "Kuzgo'nun gözü bir kuyuda!";
 return C.human(q.match)?'Kuyuya basılı tut.':'Kuzgo düşünüyor…'
}
function layout(t){
 if(view==='play'&&!paused&&!document.hidden&&t-lastWind>210){window.Ses?.dongu('ruzgar',1,.72);lastWind=t}
 const world=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),w=Math.max(1,Math.round(world.width*dpr)),h=Math.max(1,Math.round(world.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const q=controller?.get(),active=view!=='menu'&&q,b=active?q.display:M.initial().b,compact=world.width/world.height>0.86;
 const v=Draw.draw(ctx,{W:w,H:h,compact,menu:view==='menu',result:view==='result',t:reduce.matches?0:t/1000,b,round:active?q.match.round:1,birdImg:bird,results:active?q.match.history.map(x=>x.winner):[],highlight:active?q.highlight:undefined,preview:active?q.preview?.places:undefined,anim:active?q.anim:null,bounce:active?q.bounce:null,gaze:active&&view==='play'&&!q.busy&&q.match.planVisible&&q.match.board.turn===0?q.match.plan:null,birdTilt:active&&q.match.mode==='solo'?q.birdTilt:0});
 const s=v.scale/dpr,ox=v.x/dpr,oy=v.y/dpr;
 if(view!=='menu'&&q){
  const place=(el,x,y)=>{el.style.left=ox+x*s+'px';el.style.top=oy+y*s+'px'};
  for(const [key,el] of Object.entries(buttons)){const [x,y]=Draw.pitPos(+key),bw=Math.max(44,58*s),bh=Math.max(44,52*s);el.style.width=bw+'px';el.style.height=bh+'px';el.style.left=ox+x*s-bw/2+'px';el.style.top=oy+y*s-bh/2+'px'}
  place($('opStore'),302,264);place($('myStore'),169,view==='result'&&!compact?505:598);place($('cue'),195,378);$('cue').hidden=view!=='play';
  if(view==='play'){const txt=cue(q);if($('cue').textContent!==txt)$('cue').textContent=txt;$('cue').className='cue '+(q.preview?.captured||q.preview?.again?'good':noticeUntil>performance.now()?'warn':'');}
  else{$('opStore').textContent=names(q.match)[1]+' · '+b[13];$('myStore').textContent=names(q.match)[0]+' · '+b[6]}
 }
 requestAnimationFrame(layout)
}
document.addEventListener('visibilitychange',()=>{clearTimeout(botTimer);clearPointer();if(document.hidden){controller?.settle();save(true)}else schedule();music()});window.addEventListener('pagehide',()=>{clearTimeout(botTimer);save(true)});window.addEventListener('blur',clearPointer);window.addEventListener('keydown',e=>{if(e.key==='Escape'&&view==='play'&&!paused){e.preventDefault();pause()}});
document.addEventListener('click',e=>{if(e.target.closest('#settings,#favorite,[data-level],[data-close],#menuBack,#speed,#pickOpen,#cancelNew,#share'))sound('dokun')});
if(match)build(match);fav();menuData();music();requestAnimationFrame(layout);

// Optional analytics uses the actual game state; no game rules or stored records changed.
window.HrafelGameSession?.watch(()=>({phase:(view==='result'?'result':view==='play'?(paused?'pause':'play'):'menu'),mode:(match?.mode==='daily'||match?.mode==='gun'?'daily':match?.mode==='duo'?'duo':match?.mode==='duel'?'duel':match?.mode==='solo'?'solo':match?.mode==='challenge'?'challenge':match?.mode==='practice'?'practice':match?.mode==='level'?'level':'standard'),active:!!match&&!match.board.done,stage:1,turnBased:true}));
})();
