'use strict';
(()=>{
const O=window.Okey,P=window.OkeyPuzzles,$=id=>document.getElementById(id),key='kuzgun-okey-puzzles-v1',today=P.day(),daily=P.dailyId(today),colors=['red','black','blue','yellow'];
const read=()=>{try{const v=JSON.parse(localStorage.getItem(key)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
let data=read(),id=daily,p=P.bank[id],s=P.sanitize(p,data[today]?.id===id?data[today].state:null),mode='daily',selected=null,incoming=null,active=false;
const sound=e=>window.KuzgunSound?.play(e);
const link=new URL(location.href);if(link.searchParams.getAll('istaka').length===1&&link.hash.startsWith('#hedef='))incoming=P.target(link.searchParams.get('istaka'),link.hash.slice(7));
if(incoming){$('puzzleChallenge').hidden=false;$('puzzleChallengeText').textContent=P.bank[incoming.id].title+' · hedef '+incoming.stars+'/3 yıldız'}
else if(link.searchParams.has('istaka')||link.hash.startsWith('#hedef='))$('puzzleInvalid').hidden=false;
function stored(){const v=read()[today];return P.sanitize(P.bank[daily],v?.id===daily?v.state:null)}
function persist(){if(mode!=='daily')return;const fresh=read(),prior=stored();if(P.ended(prior))s=prior;fresh[today]={id,state:s};const keys=Object.keys(fresh).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-60);try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(keys.map(k=>[k,fresh[k]]))))}catch{}data=fresh}
function tile(id,as=null,button=false){
 const e=document.createElement(button?'button':'span'),k=id>=104?O.joker(p.indicator):O.key(id),wild=O.real(id,p.indicator)===-1,fake=id>=104;
 e.className='tile '+colors[O.color(k)]+(wild?' real':'')+(fake?' fake':'');
 if(button)e.type='button';e.setAttribute('aria-label',O.name(id,p.indicator)+(as!==null&&wild?' yerine '+O.COLORS[O.color(as)]+' '+O.num(as):''));
 const n=document.createElement('span');n.className='number';n.textContent=fake?'★':O.num(k);
 const mark=document.createElement('span');mark.className='mark';mark.textContent=fake?'SAHTE':wild?(as===null?'OKEY':'→'+O.num(as)):['K','S','M','Y'][O.color(k)];e.append(n,mark);return e;
}
function menuStatus(){const x=stored();$('dailyPuzzleStatus').textContent=P.ended(x)?(P.stars(x)+'/3 ★ · Sonucunu gör'):x.wrong.length||x.hint?'Kaldığın yerden devam et':'Her gün bir yeni 15 taşlık görev'}
function show(){
 const done=P.ended(s),solved=s.solved!==null;window.KuzgunMusic?.setActive(active&&!done,!active||done);
 $('puzzleTitle').textContent=p.title;$('puzzleLabel').textContent=mode==='daily'?'Günün Istakası':mode==='challenge'?'Arkadaş hedefi':'Antrenman';
 $('puzzleGoal').textContent=p.goal==='pairs'?'Bir taş seç; kalan 14 taşla yedi çift yap.':p.goal==='joker'?'Gerçek okeyi atarak, kalan 14 taşla bit.':'Bir taşı at; kalan 14 taş geçerli perlere ayrılsın.';
 $('puzzleIndicator').replaceChildren(tile(p.indicator));const j=O.joker(p.indicator);$('puzzleJoker').textContent='Okey: '+O.COLORS[O.color(j)]+' '+O.num(j);
 $('puzzleTries').textContent=(3-s.wrong.length)+'/3';$('puzzleHintText').hidden=!s.hint;$('puzzleHintText').textContent=p.hint;
 const rack=$('puzzleRack');rack.replaceChildren();
 for(const tid of P.shuffled(p,id)){const b=tile(tid,null,true);b.dataset.puzzleTile=tid;b.classList.toggle('selected',tid===selected);b.classList.toggle('wrong-puzzle',s.wrong.includes(tid));b.classList.toggle('solution-puzzle',done&&P.solve(p,tid)!==null);b.disabled=done||s.wrong.includes(tid);b.setAttribute('aria-pressed',String(tid===selected));b.onclick=()=>{selected=selected===tid?null:tid;sound('card');show();rack.querySelector('[data-puzzle-tile="'+tid+'"]')?.focus({preventScroll:true})};rack.append(b)}
 $('puzzleCheck').disabled=done||selected===null;$('puzzleHint').disabled=done||s.hint;$('puzzleActions').hidden=done;
 $('puzzleSelected').textContent=selected!==null?O.name(selected,p.indicator):'Atacağın taşı seç.';
 $('puzzleResult').hidden=!done;$('puzzleCompare').hidden=mode!=='challenge'||!done;
 if(done){const sol=solved?s.solved:P.solutions(p)[0],fin=P.solve(p,sol),n=P.stars(s);$('puzzleStars').textContent='★'.repeat(n)+'☆'.repeat(3-n);$('puzzleResultTitle').textContent=solved?'Doğru bitiş!':'Sıradaki görevde tekrar dene.';$('puzzleResultText').textContent='Atılabilecek '+(P.solutions(p).length===1?'taş':'taşlardan biri')+': '+O.name(sol,p.indicator)+'. '+(fin.kind==='pairs'?'Yedi çift.':'Geçerli perler.')+(mode==='daily'?' Bugünkü ilk sonuç kaydedildi.':' Bu tur günlük kaydı değiştirmez.');
 $('puzzleGroups').replaceChildren();for(const group of fin.groups){const row=document.createElement('div');row.className='meld';for(const t of group)row.append(tile(t.id,t.as));$('puzzleGroups').append(row)}
 if(mode==='challenge'){$('puzzleCompare').textContent=(n>incoming.stars?'Hedefi geçtin!':n<incoming.stars?'Hedefe bu kez ulaşamadın.':'Berabere!')+' · Hedef '+incoming.stars+'/3 ★ (oyuncu bildirimi).'}
 $('puzzleReplay').textContent=mode==='challenge'?'Aynı hedefle rövanş':'Aynı ıstakayı yeniden çöz';
 }
 menuStatus();kuzgoSoyle(done?(solved?['Bitirdin! Gak!','Tertemiz bitiş.']:'Yarın yenisi gelir.'):s.wrong.length?['O taş değil.','Bir daha say bakalım.']:'Hangi taş fazla?',done?(solved?'guler':'uzgun'):'');
}
// Kuzgo yalniz yorum yapar, bulmacayi etkilemez
let kuzgo=null,sonSoz='';
function kuzgoSoyle(soz,hal){if(!window.Kuzgo||!active)return;kuzgo??=Kuzgo.kur($('kuzgoYer'),{boy:104,yan:'sol'});const k=id+mode+s.wrong.length+(s.solved!==null);if(k===sonSoz)return;sonSoz=k;kuzgo.soyle(soz,{hal})}
function enter(next,i){id=i;p=P.bank[id];mode=next;selected=null;s=mode==='daily'?stored():P.sanitize(p,null);active=true;document.body.dataset.scene='puzzle';$('puzzleScreen').hidden=false;$('puzzleFeedback').textContent='';$('puzzleCopyStatus').textContent='';show();sound('start');window.scrollTo(0,0)}
$('dailyPuzzle').onclick=()=>enter('daily',daily);
$('puzzleChallengePlay').onclick=()=>{if(incoming)enter('challenge',incoming.id)};
$('puzzleBack').onclick=()=>{active=false;window.KuzgunMusic?.setActive(false,true);$('puzzleScreen').hidden=true;document.body.dataset.scene='menu';menuStatus();window.scrollTo(0,0)};
$('puzzleCheck').onclick=()=>{if(!active||selected===null||P.ended(s))return;const ok=P.solve(p,selected);if(ok){s.solved=selected;sound('win');$('puzzleFeedback').textContent='Doğru taş!'}else{const a=O.analysis(p.hand.filter(x=>x!==selected),p.indicator);s.wrong.push(selected);sound('wrong');$('puzzleFeedback').textContent=p.goal==='pairs'?'Bu taşla yedi çift tamamlanmıyor.':p.goal==='joker'?'Bu taş gerçek okey değil.':'Bu hamlede '+a.covered(a.full)+'/14 taş geçerli perlerde. Tekrar dene.';selected=null}persist();show();if(P.ended(s))$('puzzleResult').scrollIntoView({block:'nearest',behavior:'auto'})};
$('puzzleHint').onclick=()=>{if(P.ended(s)||s.hint)return;s.hint=true;sound('pickup');persist();show()};
$('puzzleReplay').onclick=()=>enter(mode==='challenge'?'challenge':'practice',id);
$('puzzleNext').onclick=()=>enter('practice',(id+1)%P.bank.length);
$('puzzleShare').onclick=()=>{if(!P.ended(s))return;const u=new URL('https://kuzgungames.com.tr/okey-oyna/');u.searchParams.set('istaka',String(id));u.hash='hedef='+P.stars(s);$('puzzleShareText').value='Kahve Masası · '+p.title+'\n'+('★'.repeat(P.stars(s))+'☆'.repeat(3-P.stars(s)))+' · '+s.wrong.length+' yanlış'+(s.hint?' · İpucuyla':'')+'\nAynı ıstakada beni geçebilir misin?\n'+u.href;$('puzzleCopyStatus').textContent='';$('puzzleNativeShare').hidden=!navigator.share;$('puzzleShareDialog').showModal()};
$('puzzleCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('puzzleShareText').value);$('puzzleCopyStatus').textContent='Meydan okuma bağlantısı kopyalandı.'}catch{$('puzzleShareText').focus();$('puzzleShareText').select();$('puzzleCopyStatus').textContent='Metni seçip kopyalayabilirsin.'}};
$('puzzleNativeShare').onclick=async()=>{try{await navigator.share({title:'Günün Istakası',text:$('puzzleShareText').value})}catch{}};
$('puzzleShareClose').onclick=()=>$('puzzleShareDialog').close();
window.addEventListener('storage',e=>{if(e.key!==key)return;menuStatus();if(active&&mode==='daily'){s=stored();selected=null;show()}});
menuStatus();
})();
