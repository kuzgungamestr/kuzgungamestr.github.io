'use strict';
(()=>{const K=window.Kutu,F=window.KUTU_FEEL,$=id=>document.getElementById(id),fmt=n=>n.toLocaleString('tr-TR'),pref='kuzgun-portal-preferences-v1';let state=null,last=null,shareText='';const gate=F.cueGate();
function read(){try{const q=JSON.parse(localStorage.getItem(pref)||'{}');return {favorites:Array.isArray(q.favorites)?q.favorites:[],recent:Array.isArray(q.recent)?q.recent:[]}}catch{return {favorites:[],recent:[]}}}
function write(p){try{localStorage.setItem(pref,JSON.stringify(p))}catch{}}
function recent(){const p=read();p.recent=['kutu',...p.recent.filter(x=>x!=='kutu')].slice(0,8);write(p)}
function fav(){const yes=read().favorites.includes('kutu');$('fav').textContent=yes?'♥':'♡';$('fav').setAttribute('aria-pressed',yes);$('fav').setAttribute('aria-label',yes?'Favorilerden çıkar':'Favorilere ekle')}
$('fav').onclick=()=>{const p=read();p.favorites=p.favorites.includes('kutu')?p.favorites.filter(x=>x!=='kutu'):[...p.favorites,'kutu'];write(p);fav()};fav();
function sound(n,after=false){if(gate.allow(n,performance.now()))window.KuzgunSound?.play(n,after)}
function view(v){const playing=['choose','open','offer','final'].includes(v);window.KuzgunMusic?.setActive(playing,!playing);const changed=document.body.dataset.view!==v;document.body.dataset.view=v;$('menuView').hidden=v!=='menu';$('gameView').hidden=!['choose','open','offer','final'].includes(v);$('resultView').hidden=v!=='done';$('menu').hidden=v==='menu';if(changed)window.scrollTo(0,0)}
function newGame(){window.KuzgunSound?.clear();gate.reset();state=K.fresh();last=null;recent();render();focusBox()}
function home(){window.KuzgunSound?.clear();gate.reset();state=null;last=null;view('menu');$('start').focus({preventScroll:true})}
function label(i){return F.label(i)}
function focusBox(after=-1){if(!state)return;const i=F.nextBox(F.boxes(state),after);if(i!==null)$('boxes').children[i]?.focus({preventScroll:true})}
function render(){const s=state;view(s.phase);if(s.phase==='done'){finish();return}
 $('ownBadge').hidden=s.own===null;$('ownNo').textContent=s.own===null?'—':label(s.own);
 $('roundLabel').textContent=s.phase==='choose'?'KUTU SEÇİMİ':s.phase==='final'?'FİNAL':'TUR '+(s.round+1)+' / '+K.ROUNDS.length;
 $('headline').textContent={choose:'KUTUNU SEÇ.',open:'KUTULARI AÇ.',offer:'TEKLİF GELDİ.',final:'SON KARAR.'}[s.phase];
 $('stageLabel').textContent=s.phase==='choose'?'KUTU SAHASI':s.phase==='open'?'AÇILAN KUTU':s.phase==='offer'?'TEKLİF MASASI':'KUTU FİNALİ';
 $('prompt').textContent=s.phase==='choose'?'20 kutudan birini seç.':s.phase==='open'?(last===null?'':'Son açılan '+label(last)+' · '+fmt(s.values[last])+' puan. ')+'Bu turda '+(K.ROUNDS[s.round]-s.roundOpened)+' kutu kaldı.':s.phase==='offer'?(last===null?'':'Son açılan '+label(last)+' · '+fmt(s.values[last])+' puan. ')+'Süre sınırı yok.':'';
 $('offerPanel').hidden=s.phase!=='offer';$('finalPanel').hidden=s.phase!=='final';
 if(s.phase==='offer'){const o=s.offers.at(-1);$('offerValue').textContent=fmt(o.amount)+' PUAN';$('offerMeta').textContent=o.count+' kapalı kutu · ortalama '+fmt(o.avg)+' puan · %'+o.rate;$('accept').textContent='TURU BİTİR';$('decline').textContent='TEKLİFİ GEÇ'}
 if(s.phase==='final'){const other=s.values.findIndex((_,i)=>i!==s.own&&!s.opened.includes(i));$('finalLabel').textContent=label(s.own)+'  /  '+label(other)}
 $('remainingLabel').textContent=(K.VALUES.length-s.opened.length)+' kapalı';$('poolCount').textContent=K.remaining(s).length+' kaldı';
 F.syncBoxes($('boxes'),F.boxes(s,null,false,last),select);F.syncPool($('values'),F.pool(K.VALUES,K.remaining(s)));

}
function select(i){if(!state||$('leaveDialog').open)return;const before=state;if(state.phase==='choose'){state=K.choose(state,i);if(state===before)return;sound('select')}else if(state.phase==='open'){state=K.open(state,i);if(state===before)return;last=i;sound('reveal')}render();if(state.phase==='offer')$('offerValue').focus({preventScroll:true});else if(state.phase==='open')focusBox(i)}
function decide(yes){if(!state)return;const before=state;state=K.decide(state,yes);if(state!==before){last=null;render();if(state.phase==='final')$('finalLabel').focus({preventScroll:true});else if(state.phase==='open')focusBox()}}
function final(swap){if(!state)return;const before=state;state=K.final(state,swap);if(state!==before)render()}
function finish(){const r=state.result;$('resultTitle').textContent=r.kind==='offer'?'TEKLİF KABUL EDİLDİ.':'KUTUN AÇILDI.';$('resultPoints').textContent=fmt(r.points);$('resultDetail').textContent=r.kind==='offer'?' '+r.round+'. tur teklifini kabul ettin.':r.kind==='swap'?'Son kararda '+label(r.chosen)+' numaralı kutuya geçtin.':label(r.chosen)+' numaralı kutunu tuttun.';$('resultComparison').textContent=r.kind==='offer'?'Başlangıçtaki '+label(r.original)+' numaralı kutunun puanı: '+fmt(r.ownValue)+'.':'İlk kutu: '+fmt(r.ownValue)+' puan · Diğer kutu: '+fmt(r.otherValue)+' puan';shareText='Kutu Kapışması — '+fmt(r.points)+' oyun puanı · '+(r.kind==='offer'?r.round+'. tur teklifi':'son kutu')+'. Sen de dene: https://kuzgungames.com.tr/kutu-yarismasi/';$('shareStatus').hidden=true;sound('finish',true);$('resultTitle').focus({preventScroll:true})}
$('start').onclick=$('soundStart').onclick=$('replay').onclick=newGame;$('back').onclick=home;$('menu').onclick=()=>{if(!state||state.phase==='done'){home();return}window.KuzgunSound?.clear();gate.reset();window.KuzgunMusic?.setActive(false);$('leaveDialog').showModal()};$('cancelLeave').onclick=()=>$('leaveDialog').close();$('confirmLeave').onclick=()=>{$('leaveDialog').close();home()};$('leaveDialog').addEventListener('close',()=>{if(state&&state.phase!=='done')window.KuzgunMusic?.setActive(true)});$('accept').onclick=()=>decide(true);$('decline').onclick=()=>decide(false);$('keep').onclick=()=>final(false);$('swap').onclick=()=>final(true);
$('share').onclick=async()=>{if(!shareText)return;try{if(navigator.share){await navigator.share({text:shareText});return}await navigator.clipboard.writeText(shareText);$('shareStatus').textContent='Sonucun kopyalandı.'}catch(e){if(e.name==='AbortError')return;$('shareStatus').textContent=shareText}$('shareStatus').hidden=false};
})();
