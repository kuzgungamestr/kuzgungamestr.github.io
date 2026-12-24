'use strict';
(()=>{const K=window.Kutu,$=id=>document.getElementById(id),fmt=n=>n.toLocaleString('tr-TR'),pref='kuzgun-portal-preferences-v1';let state=null,last=null,shareText='';
function read(){try{const q=JSON.parse(localStorage.getItem(pref)||'{}');return {favorites:Array.isArray(q.favorites)?q.favorites:[],recent:Array.isArray(q.recent)?q.recent:[]}}catch{return {favorites:[],recent:[]}}}
function write(p){try{localStorage.setItem(pref,JSON.stringify(p))}catch{}}
function recent(){const p=read();p.recent=['kutu',...p.recent.filter(x=>x!=='kutu')].slice(0,8);write(p)}
function fav(){const yes=read().favorites.includes('kutu');$('fav').textContent=yes?'♥':'♡';$('fav').setAttribute('aria-pressed',yes);$('fav').setAttribute('aria-label',yes?'Favorilerden çıkar':'Favorilere ekle')}
$('fav').onclick=()=>{const p=read();p.favorites=p.favorites.includes('kutu')?p.favorites.filter(x=>x!=='kutu'):[...p.favorites,'kutu'];write(p);fav()};fav();
function sound(n){window.KuzgunSound?.play(n)}
function view(v){const playing=['choose','open','offer','final'].includes(v);window.KuzgunMusic?.setActive(playing,!playing);const changed=document.body.dataset.view!==v;document.body.dataset.view=v;$('menuView').hidden=v!=='menu';$('gameView').hidden=!['choose','open','offer','final'].includes(v);$('resultView').hidden=v!=='done';$('menu').hidden=v==='menu';if(changed)window.scrollTo(0,0)}
function newGame(){state=K.fresh();last=null;recent();render()}
function home(){state=null;last=null;view('menu')}
function label(i){return String(i+1).padStart(2,'0')}
function render(){const s=state;view(s.phase);if(s.phase==='done'){finish();return}
 $('ownBadge').hidden=s.own===null;$('ownNo').textContent=s.own===null?'—':label(s.own);
 $('roundLabel').textContent=s.phase==='choose'?'KUTU SEÇİMİ':s.phase==='final'?'FİNAL':'TUR '+(s.round+1)+' / '+K.ROUNDS.length;
 $('headline').textContent={choose:'KUTUNU SEÇ.',open:'KUTULARI AÇ.',offer:'TEKLİF GELDİ.',final:'SON KARAR.'}[s.phase];
 $('stageLabel').textContent=s.phase==='choose'?'KUTU SAHASI':s.phase==='open'?'AÇILAN KUTU':s.phase==='offer'?'TEKLİF MASASI':'KUTU FİNALİ';
 $('prompt').textContent=s.phase==='choose'?'Yirmi kutudan birini tut.':s.phase==='open'?'Bu turda '+(K.ROUNDS[s.round]-s.roundOpened)+' kutu daha aç.':s.phase==='offer'?(last===null?'':'Son açılan '+label(last)+' · '+fmt(s.values[last])+' puan. ' )+'Teklif için süre sınırı yok.':'';
 $('revealBox').hidden=s.phase!=='open'||last===null;$('revealBox').classList.remove('revealing');
 if(last!==null){$('revealedValue').textContent=fmt(s.values[last]);$('revealNote').textContent=label(last)+' NUMARALI KUTU · PUAN';if(s.phase==='open'){$('revealBox').getBoundingClientRect();$('revealBox').classList.add('revealing')}}
 $('offerPanel').hidden=s.phase!=='offer';$('finalPanel').hidden=s.phase!=='final';
 if(s.phase==='offer'){const o=s.offers.at(-1);$('offerValue').textContent=fmt(o.amount)+' PUAN';$('offerMeta').textContent=o.count+' kutu · ortalama '+fmt(o.avg)+' · teklif %'+o.rate}
 if(s.phase==='final'){const other=s.values.findIndex((_,i)=>i!==s.own&&!s.opened.includes(i));$('finalLabel').textContent=label(s.own)+'  /  '+label(other)}
 $('remainingLabel').textContent=(K.VALUES.length-s.opened.length)+' kapalı';$('poolCount').textContent=K.remaining(s).length+' kaldı';
 $('boxes').replaceChildren();for(let i=0;i<s.values.length;i++){const b=document.createElement('button');b.className='box';b.dataset.box=i;const open=s.opened.includes(i),own=i===s.own;b.disabled=open||own||!['choose','open'].includes(s.phase);b.classList.toggle('opened',open);b.classList.toggle('own-box',own);
 b.textContent=open?fmt(s.values[i]):label(i);b.setAttribute('aria-label',open?label(i)+' açıldı: '+fmt(s.values[i])+' puan':own?label(i)+' senin kutun':label(i)+' numaralı kutu');b.onclick=()=>select(i);$('boxes').append(b)}
 const available=new Set(K.remaining(s));$('values').replaceChildren();K.VALUES.forEach((n,i)=>{const d=document.createElement('span');d.className='value'+(i>=10?' high':'')+(available.has(n)?'':' removed');d.textContent=fmt(n);d.setAttribute('aria-label',fmt(n)+' puan '+(available.has(n)?'kaldı':'açıldı'));$('values').append(d)});
 // Focus the next decision rather than pulling the page to the top for every box.
 if(s.phase==='offer')$('accept').focus({preventScroll:true});else if(s.phase==='final')$('keep').focus({preventScroll:true})
}
function select(i){if(!state)return;const before=state;if(state.phase==='choose'){state=K.choose(state,i);if(state===before)return;sound('select')}else if(state.phase==='open'){state=K.open(state,i);if(state===before)return;last=i;sound('reveal');if(state.phase==='offer'){const offered=state;setTimeout(()=>{if(state===offered&&state.phase==='offer')sound('offer')},491)}}render()}
function decide(yes){const before=state;state=K.decide(state,yes);if(state!==before){last=null;if(!yes)sound('decision');render()}}
function final(swap){const before=state;state=K.final(state,swap);if(state!==before){render()}}
function finish(){const r=state.result;$('resultTitle').textContent=r.kind==='offer'?'TEKLİF KABUL EDİLDİ.':'KUTUN AÇILDI.';$('resultPoints').textContent=fmt(r.points);$('resultDetail').textContent=r.kind==='offer'?' '+r.round+'. tur teklifini kabul ettin.':r.kind==='swap'?'Son kararda '+label(r.chosen)+' numaralı kutuya geçtin.':label(r.chosen)+' numaralı kutunu tuttun.';$('resultComparison').textContent=r.kind==='offer'?'Başlangıçtaki '+label(r.original)+' numaralı kutunun puanı: '+fmt(r.ownValue)+'.':'İlk kutu: '+fmt(r.ownValue)+' puan · Diğer kutu: '+fmt(r.otherValue)+' puan';shareText='Kutu Kapışması — '+fmt(r.points)+' oyun puanı · '+(r.kind==='offer'?r.round+'. tur teklifi':'son kutu')+'. Sen de dene: https://kuzgungames.com.tr/kutu-yarismasi/';$('shareStatus').hidden=true;sound('finish')}
$('start').onclick=$('replay').onclick=newGame;$('menu').onclick=$('back').onclick=home;$('accept').onclick=()=>decide(true);$('decline').onclick=()=>decide(false);$('keep').onclick=()=>final(false);$('swap').onclick=()=>final(true);
$('share').onclick=async()=>{if(!shareText)return;try{if(navigator.share){await navigator.share({text:shareText});return}await navigator.clipboard.writeText(shareText);$('shareStatus').textContent='Sonucun kopyalandı.'}catch(e){if(e.name==='AbortError')return;$('shareStatus').textContent=shareText}$('shareStatus').hidden=false};
})();
