(()=>{
'use strict';const O=window.Okey,$=id=>document.getElementById(id),names=['Sen','Cem','Ayşe','Murat'],cl=['red','black','blue','yellow'],key='kuzgun-okey-v1',statsKey='kuzgun-okey-stats-v1',prefKey='kuzgun-portal-preferences-v1';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let saved=read(key,null),stats=read(statsKey,{played:0,wins:0,pairs:0,jokers:0}),s=O.valid(saved?.s)?saved.s:O.start(),handNo=Number.isInteger(saved?.handNo)&&O.valid(saved?.s)?saved.handNo:1,recorded=!!(O.valid(saved?.s)&&saved.recorded),selected=null,lastDraw=null,timer=null,feedback='',started=false,active=false,hasSaved=O.valid(saved?.s);
if(!stats||!['played','wins','pairs','jokers'].every(k=>Number.isInteger(stats[k])&&stats[k]>=0))stats={played:0,wins:0,pairs:0,jokers:0};
const sound=x=>window.KuzgunSound?.play(x);function preferences(){const x=read(prefKey,{});return {favorites:Array.isArray(x?.favorites)?x.favorites:[],recent:Array.isArray(x?.recent)?x.recent:[]}}
function recent(){if(started)return;started=true;const p=preferences();p.recent=['okey',...p.recent.filter(x=>x!=='okey')].slice(0,8);write(prefKey,p)}
function favorite(){const p=preferences(),v=p.favorites.includes('okey');$('fav').textContent=v?'♥':'♡';$('fav').setAttribute('aria-pressed',String(v));$('fav').setAttribute('aria-label',v?'Favorilerden çıkar':'Favorilere ekle')}
$('fav').onclick=()=>{const p=preferences();p.favorites=p.favorites.includes('okey')?p.favorites.filter(x=>x!=='okey'):[...p.favorites,'okey'];write(prefKey,p);favorite();sound('click')};
function save(){hasSaved=true;write(key,{s,handNo,recorded})}
function tile(id,as=null,button=false){
 const e=document.createElement(button?'button':'span'),k=id>=104?O.joker(s.indicator):O.key(id),wild=O.real(id,s.indicator)===-1,fake=id>=104,actual=as??k;
 e.className='tile '+cl[O.color(k)]+(wild?' real':'')+(fake?' fake':'');
 if(button)e.type='button';e.setAttribute('aria-label',O.name(id,s.indicator)+(as!==null&&wild?' yerine '+O.COLORS[O.color(actual)]+' '+O.num(actual):''));
 const n=document.createElement('span');n.className='number';n.textContent=fake?'★':O.num(k);
 const mark=document.createElement('span');mark.className='mark';mark.textContent=fake?'SAHTE':wild?(as===null?'OKEY':'→'+O.num(actual)):['K','S','M','Y'][O.color(k)];
 e.append(n,mark);return e;
}
function render(){
 window.KuzgunMusic?.setActive(active&&!s.result,!active||!!s.result);
 document.body.dataset.scene=active?(s.result?'result':'game'):'menu';
 $('launch').firstChild.textContent=hasSaved&&!s.result?'Devam et ':hasSaved&&s.result?'Yeni el oyna ':'Oyna ';
 $('menuStatus').textContent=hasSaved&&!s.result?'El '+handNo+' · Masan ve taşların bu cihazda kayıtlı.':s.result?'Son el tamamlandı · Yeni bir masa hazır.':'Taşlarını diz, perlerini tamamla.';
 $('reset').hidden=!hasSaved||!!s.result;$('lastResult').hidden=!hasSaved||!s.result;$('menuPlayed').textContent=stats.played+' el';
 $('handNo').textContent='EL '+String(handNo).padStart(2,'0');$('count').textContent=s.hands[0].length+' taş';$('left').textContent=s.stock.length;$('turns').textContent=s.ply+' taş atıldı';
 $('indicator').replaceChildren(tile(s.indicator));const j=O.joker(s.indicator);$('joker').textContent='Okey: '+O.COLORS[O.color(j)]+' '+O.num(j);
 const rv=$('rivals');rv.replaceChildren();
 for(const p of [3,2,1]){const e=document.createElement('div');e.className='rival'+(s.turn===p&&!s.result?' active':'');const label=document.createElement('div'),b=document.createElement('b'),sm=document.createElement('small');b.textContent=names[p];sm.textContent=p===3?'Solunda':p===2?'Karşıda':'Sağında';label.append(b,sm);e.append(label);const last=s.discards[p].at(-1);if(last!==undefined){let t=tile(last);t.classList.add('last');e.append(t)}else{const t=document.createElement('div');t.className='last';e.append(t)}const backs=document.createElement('div');backs.className='backs';backs.setAttribute('aria-label',s.hands[p].length+' kapalı taş');for(let i=0;i<s.hands[p].length;i++)backs.append(document.createElement('i'));e.append(backs);rv.append(e)}
 const own=s.discards[0].at(-1);$('ownLast').replaceChildren();if(own!==undefined){$('ownLast').append(document.createTextNode('Attığın:'),tile(own))}const incoming=s.discards[3].at(-1);$('incoming').replaceChildren(incoming===undefined?document.createTextNode('–'):tile(incoming));$('incoming').disabled=!(s.turn===0&&s.phase==='draw'&&incoming!==undefined);$('stock').disabled=!(s.turn===0&&s.phase==='draw'&&s.stock.length);
 const my=s.turn===0&&!s.result,canDiscard=my&&s.phase==='discard';$('status').textContent=s.result?(s.result.winner===0?'Eli kazandın! Sonuç aşağıda.':s.result.winner<0?'Taşlar bitti. Sonuç aşağıda.':names[s.result.winner]+' eli aldı. Sonuç aşağıda.'):my?(canDiscard?'Sıra sende · Bir taş at veya bitir.':'Sıra sende · Ortadan ya da soldan taş al.'):(names[s.turn]+' düşünüyor…');
 const rack=$('rack');rack.replaceChildren();for(const id of s.hands[0]){const t=tile(id,null,true);t.dataset.tile=id;t.classList.toggle('selected',selected===id);t.classList.toggle('new',lastDraw===id);t.setAttribute('aria-pressed',String(selected===id));t.onclick=()=>{selected=selected===id?null:id;feedback='';sound('card');render();rack.querySelector('[data-tile="'+id+'"]')?.focus({preventScroll:true})};rack.append(t)}for(let i=s.hands[0].length;i<16;i++){const e=document.createElement('span');e.className='empty-slot';rack.append(e)}
 const idx=s.hands[0].indexOf(selected);$('picked').textContent=idx>=0?O.name(selected,s.indicator):'Seç, sırala veya at.';$('moveLeft').disabled=idx<=0||!!s.result;$('moveRight').disabled=idx<0||idx===s.hands[0].length-1||!!s.result;
 $('discard').disabled=!(canDiscard&&idx>=0&&selected!==s.drawnDiscard);$('finish').disabled=$('discard').disabled;$('feedback').textContent=feedback;
 for(const k of ['played','wins','pairs','jokers'])$(k).textContent=stats[k];$('result').hidden=!s.result;
 if(s.result){const r=s.result,won=r.winner===0;$('resultType').textContent=r.kind==='draw'?'BERABERE':r.kind==='pairs'?'ÇİFTE BİTİŞ':r.okey?'OKEY ATARAK BİTİŞ':'NORMAL BİTİŞ';$('resultTitle').textContent=won?'Eli kazandın!':r.winner===-1?'Taşlar bitti.':names[r.winner]+' eli aldı.';$('resultText').textContent=r.winner===-1?'Ortada taş kalmadı. Yeni bir el açabilirsin.':(won?'14 taşını tamamladın.':'Kazananın 14 taşı aşağıda.')+' '+(r.kind==='pairs'?'Yedi çift.':'Geçerli perler.');$('winningGroups').replaceChildren();for(const g of r.groups||[]){const e=document.createElement('div');e.className='meld';for(const x of g)e.append(tile(x.id,x.as));$('winningGroups').append(e)}}
}
function settle(){if(s.result&&!recorded){stats.played++;if(s.result.winner===0){stats.wins++;if(s.result.kind==='pairs')stats.pairs++;if(s.result.okey)stats.jokers++;if(active)sound('win')}else if(active)sound('wrong');recorded=true;write(statsKey,stats)}save();render();schedule()}
function schedule(){clearTimeout(timer);if(active&&!s.result&&s.turn!==0){timer=setTimeout(()=>{if(!active||s.turn===0||s.result)return;if(!O.botTurn(s)){feedback='El sürdürülemedi. Yeni el açabilirsin.';render();return}sound('card');settle()},480)}}
function draw(from){if(!active||s.turn!==0||!O.draw(s,from))return;selected=s.hands[0].at(-1);lastDraw=selected;recent();feedback=from==='discard'?'Soldaki taşı aldın. Başka bir taş at.':'Ortadan taş aldın.';sound('pickup');settle()}
$('stock').onclick=()=>draw('stock');$('incoming').onclick=()=>draw('discard');
function throwTile(declare){if(!active||s.turn!==0||selected===null)return;const id=selected;if(!O.discard(s,id,declare)){feedback=declare?'Seçili taş dışında kalan 14 taş henüz tam per veya yedi çift değil.':'Bu taşı şimdi atamazsın.';sound('wrong');render();return}recent();selected=lastDraw=null;feedback='';sound('card');settle()}
$('discard').onclick=()=>throwTile(false);$('finish').onclick=()=>throwTile(true);
function shift(d){const h=s.hands[0],i=h.indexOf(selected);if(i<0||i+d<0||i+d>=h.length||s.result)return;[h[i],h[i+d]]=[h[i+d],h[i]];sound('click');save();render()}
$('moveLeft').onclick=()=>shift(-1);$('moveRight').onclick=()=>shift(1);
function sort(mode){if(s.result)return;const h=s.hands[0],rank=id=>O.real(id,s.indicator)<0?100:O.real(id,s.indicator);if(mode==='meld'){const a=O.analysis(h,s.indicator),g=a.groups(a.full).flat().map(x=>x.id);s.hands[0]=[...g,...h.filter(x=>!g.includes(x)).sort((x,y)=>rank(x)-rank(y))];feedback=g.length?g.length+' taş geçerli perlerde, diğerleri sonda.':'Henüz üçlü per bulunmadı.'}else h.sort((x,y)=>mode==='num'?(rank(x)%13-rank(y)%13||rank(x)-rank(y)):rank(x)-rank(y));sound('click');save();render()}
$('sortColor').onclick=()=>sort('color');$('sortNum').onclick=()=>sort('num');$('sortMeld').onclick=()=>sort('meld');
function reset(){clearTimeout(timer);active=true;s=O.start(Math.random,handNo%4);handNo++;recorded=false;selected=lastDraw=null;feedback='';recent();sound('start');save();render();schedule();window.scrollTo(0,0)}
function enter(){sound('start');active=true;recent();settle();window.scrollTo(0,0)}
function menu(){active=false;clearTimeout(timer);save();render();window.scrollTo(0,0)}
$('launch').onclick=()=>{if(s.result)reset();else enter()};$('lastResult').onclick=enter;$('gameMenu').onclick=menu;$('resultMenu').onclick=menu;
$('reset').onclick=()=>{if(s.result)reset();else $('resetDialog').showModal()};$('resetDialog').addEventListener('close',()=>{if($('resetDialog').returnValue==='reset')reset()});$('again').onclick=reset;
favorite();if(hasSaved&&s.result&&!recorded)settle();else render();
})();
