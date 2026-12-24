'use strict';
(()=>{
const T=TAVLA,$=id=>document.getElementById(id),key='kuzgun-tavla-v1',prefKey='kuzgun-portal-preferences-v1',sound=e=>window.KuzgunSound?.play(e);
function read(k,f){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:f}catch{return f}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const old=read(key,{});
const n=x=>Number.isInteger(x)&&x>=0?Math.min(x,999999):0;
let stats={games:n(old.stats?.games),wins:n(old.stats?.wins),local:n(old.stats?.local),points:n(old.stats?.points)};
function safeSession(s){
 if(!s||!T.valid(s.pos)||!['solo','duo'].includes(s.mode)||!['easy','normal','hard'].includes(s.difficulty)||![0,1].includes(s.turn)||!['opening','roll','play','won'].includes(s.phase)||!Array.isArray(s.dice)||s.dice.length>4||!s.dice.every(d=>Number.isInteger(d)&&d>=1&&d<=6)||!Array.isArray(s.base)||s.base.length>4||!s.base.every(d=>Number.isInteger(d)&&d>=1&&d<=6))return null;
 if(s.phase==='won'&&![0,1].some(p=>s.pos.off[p]===15))return null;if(s.phase!=='won'&&s.pos.off.some(n=>n===15))return null;
 let rem=s.base.slice();for(const d of s.dice){if(!rem.includes(d))return null;rem=T.remove(rem,d)}
 const undo=(Array.isArray(s.undo)?s.undo:[]).filter(x=>T.valid(x.pos)&&Array.isArray(x.dice)&&x.dice.every(d=>Number.isInteger(d)&&d>=1&&d<=6)).slice(-4);
 return {...s,undo,last:typeof s.last==='string'?s.last.slice(0,140):'',recorded:!!s.recorded}
}
let game=safeSession(old.game),menu=game?.phase!=='won',chosen=null,timer=null,status=game?.last||'',currentLegal=[],moveAnim=null;
let modePick=game?.mode||'solo',lastScene='menu';
if(game)$('difficulty').value=game.difficulty;
const color=p=>p===0?'white':'black',side=p=>p===0?'Beyaz':game?.mode==='solo'?'Bilgisayar':'Siyah',label=p=>p==='bar'?'Kırık':p==='off'?'Topla':String(p);
function save(){write(key,{game,stats})}
function prefs(){let p=read(prefKey,{});return {favorites:Array.isArray(p.favorites)?p.favorites:[],recent:Array.isArray(p.recent)?p.recent:[]}}
function favorite(){const on=prefs().favorites.includes('tavla');$('fav').setAttribute('aria-pressed',String(on));$('fav').setAttribute('aria-label',on?'Favorilerden çıkar':'Favorilere ekle');$('fav').textContent=on?'♥':'♡'}
$('fav').onclick=()=>{let p=prefs();p.favorites=p.favorites.includes('tavla')?p.favorites.filter(x=>x!=='tavla'):[...p.favorites,'tavla'];write(prefKey,p);favorite();sound('click')};
function played(){const p=prefs();p.recent=['tavla',...p.recent.filter(x=>x!=='tavla')].slice(0,8);write(prefKey,p)}
function cancelBot(){clearTimeout(timer);timer=null}
function newGame(mode){cancelBot();game={pos:T.fresh(),mode,difficulty:$('difficulty').value,turn:0,phase:'opening',dice:[],base:[],undo:[],last:'',recorded:false};chosen=null;menu=false;status='Başlangıç için birer zar atılır; yüksek atan iki zarla başlar.';played();save();render();sound('click')}
function resume(){if(!game)return;menu=false;chosen=null;status=game.phase==='opening'?'Başlangıç zarı için hazır.':game.phase==='won'?'Oyun tamamlandı.':game.last||'Kaldığın yerden devam et.';render();scheduleBot()}
function toMenu(){cancelBot();menu=true;chosen=null;status='Oyun türünü seç.';render()}
function isBot(){return !!game&&game.mode==='solo'&&game.turn===1&&game.phase!=='opening'}
function setRoll(){
 if(!game||menu||!['opening','roll'].includes(game.phase))return;
 if(game.phase==='opening'){const opening=T.opening();game.turn=opening.turn;game.base=opening.dice.slice();status='Beyaz '+opening.dice[0]+' · Siyah '+opening.dice[1]+'! '+side(game.turn)+' başlıyor.'}
 else{let [a,b]=T.roll();game.base=T.expand(a,b);status=side(game.turn)+' '+a+' ve '+b+' attı.'+(a===b?' Çift: dört hamle.':'')}
 game.dice=game.base.slice();game.phase='play';game.undo=[];game.last=status;chosen=null;save();render();sound('roll');scheduleBot()
}
function recordWinner(){
 if(game.recorded)return;
 const winner=game.pos.off[0]===15?0:1;const r=T.result(game.pos,winner);
 if(game.mode==='solo'){stats.games++;if(winner===0){stats.wins++;stats.points+=r.points}}
 else stats.local++;
 game.recorded=true;save()
}
function perform(m,bot=false){
 if(menu||!game||game.phase!=='play'||(!bot&&isBot()))return;
 const legal=T.legal(game.pos,game.turn,game.dice);const valid=legal.find(x=>x.from===m.from&&x.to===m.to&&x.die===m.die);if(!valid)return;
 game.undo.push({pos:T.copy(game.pos),dice:game.dice.slice(),last:game.last});game.pos=T.apply(game.pos,game.turn,valid);game.dice=T.remove(game.dice,valid.die);
 status=side(game.turn)+' '+label(valid.from)+' → '+label(valid.to)+' ('+valid.die+')'+(valid.hit?' · Pul kırıldı!':'');
 game.last=status;chosen=null;moveAnim=valid;sound(valid.hit?'confirm':'move');
 if(game.pos.off[game.turn]===15){game.phase='won';game.dice=[];recordWinner();sound('win')}
 save();render();scheduleBot()
}
function endTurn(bot=false){
 if(!game||menu||game.phase!=='play'||(!bot&&isBot())||T.legal(game.pos,game.turn,game.dice).length)return;
 game.turn=T.other(game.turn);game.phase='roll';game.dice=[];game.base=[];game.undo=[];chosen=null;status='Sıra '+side(game.turn)+' oyuncuda. Zar at.';game.last=status;save();render();scheduleBot()
}
function undo(){
 if(!game||menu||game.phase!=='play'||isBot()||!game.undo.length)return;
 const x=game.undo.pop();game.pos=x.pos;game.dice=x.dice;game.last=x.last||'';chosen=null;status='Son hamle geri alındı.';save();render();sound('click')
}
function scheduleBot(){
 cancelBot();if(menu||!isBot()||game.phase==='won'||document.hidden)return;
 timer=setTimeout(()=>{timer=null;if(menu||!isBot()||document.hidden)return;if(game.phase==='roll'){setRoll();return}
 if(game.phase==='play'){const m=T.bestMove(game.pos,game.turn,game.dice,game.difficulty);if(m)perform(m,true);else endTurn(true)}
 },game.phase==='roll'?530:570)
}
function pick(from){
 if(menu||!game||game.phase!=='play'||isBot())return;
 if(chosen===from){chosen=null;render();return}
 if(chosen!==null){const to=currentLegal.filter(m=>m.from===chosen&&m.to===from);if(to.length){perform(to[0]);return}}
 if(currentLegal.some(m=>m.from===from)){chosen=from;render();return}
 if(from==='off'&&chosen!==null){status='Bu pul henüz toplanamaz.';render();return}
 status=game.pos.bar[game.turn]?'Önce kırık pulu oyuna sokman gerekiyor.':'İşaretli pullardan birini seç.';render()
}
function makeChecker(p){const b=document.createElement('span');b.className='check '+color(p);b.setAttribute('aria-hidden','true');return b}
function renderBoard(pos){
 const board=$('board');board.replaceChildren();
 const src=new Set(currentLegal.map(m=>m.from));const dest=new Set(chosen!==null?currentLegal.filter(m=>m.from===chosen).map(m=>m.to):[]);
 for(const row of [0,1]){
 for(let slot=0;slot<13;slot++){
  if(slot===6){const p=row===0?1:0,b=document.createElement('button');b.type='button';b.className='bar'+(row?' bottom':'');b.style.gridRow=String(row+1);b.setAttribute('aria-label',side(p)+' kırık pul '+pos.bar[p]);b.dataset.from='bar'+p;const count=pos.bar[p];if(p===game?.turn&&src.has('bar'))b.classList.add('from');if(p===game?.turn&&chosen==='bar')b.classList.add('selected');for(let k=0;k<Math.min(count,4);k++)b.append(makeChecker(p));const v=document.createElement('span');v.className='bar-label';v.textContent=count?'KIRIK '+count:'ORTA';b.append(v);b.onclick=()=>{if(p===game?.turn)pick('bar')};board.append(b);continue}
  const col=slot>6?slot-1:slot,pt=row===0?13+col:12-col,n=pos.board[pt-1],p=n>=0?0:1,b=document.createElement('button');b.type='button';b.dataset.point=String(pt);b.style.gridColumn=String(slot+1);b.style.gridRow=String(row+1);b.className='point'+((pt+row)%2?' alt':'')+(row?' bottom':'');
  if(moveAnim?.to===pt)b.classList.add('landed');if(src.has(pt))b.classList.add('from');if(chosen===pt)b.classList.add('selected');if(dest.has(pt))b.classList.add('to');
  b.setAttribute('aria-label',pt+'. hane · '+(n?side(p)+' '+Math.abs(n)+' pul':'boş')+(src.has(pt)?' · oynanabilir':'')+(dest.has(pt)?' · hedef':''));
  const number=document.createElement('span');number.className='number';number.textContent=pt;b.append(number);
  for(let k=0;k<Math.min(Math.abs(n),5);k++)b.append(makeChecker(p));
  if(Math.abs(n)>5){const count=document.createElement('span');count.className='count';count.textContent=Math.abs(n);b.append(count)}
  b.onclick=()=>pick(pt);board.append(b)
 }}
 $('blackOffButton').classList.toggle('legal',game?.turn===1&&dest.has('off'));$('whiteOffButton').classList.toggle('legal',game?.turn===0&&dest.has('off'));
}
const pipMap={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function renderDice(base,dice){
 const container=$('dice');container.replaceChildren();if(!base.length){const s=document.createElement('span');s.className='placeholder';s.textContent='Zarlar';container.append(s);return}
 const pending=dice.slice();for(const d of base){const el=document.createElement('span');let index=pending.indexOf(d);el.className='die'+(index<0?' used':'');if(index>=0)pending.splice(index,1);el.setAttribute('aria-label','Zar '+d+(index<0?' kullanıldı':''));for(let j=0;j<9;j++){const i=document.createElement('i');if(pipMap[d].includes(j))i.className='pip';el.append(i)}container.append(el)}
}
function showMoves(){
 const c=$('moves');c.replaceChildren();const available=chosen!==null?currentLegal.filter(m=>m.from===chosen):currentLegal;$('movesWrap').hidden=!available.length;$('moveCount').textContent=available.length?String(available.length):'';
 for(const m of available){const b=document.createElement('button');b.type='button';b.textContent=label(m.from)+' → '+label(m.to)+' · '+m.die+(m.hit?' ×':'');b.setAttribute('aria-label',label(m.from)+' hanesinden '+label(m.to)+' hedefine, zar '+m.die+(m.hit?', pul kır':''));
  if(m.hit)b.className='hits';b.onclick=()=>perform(m);c.append(b)}
}
function render(){
 const pos=game?.pos||T.fresh(),human=game&&!menu&&!isBot(),playing=human&&game.phase==='play';
 currentLegal=playing?T.legal(pos,game.turn,game.dice):[];
 const scene=menu?'menu':game.phase==='won'?'result':'play',hasSave=!!game&&game.phase!=='won';
 window.KuzgunMusic?.setActive(scene==="play",scene!=="play");document.body.dataset.scene=scene;
 if(scene!==lastScene){window.scrollTo(0,0);lastScene=scene}
 $('menu').hidden=!menu;$('start').hidden=hasSave;$('continue').hidden=!hasSave;$('newMatch').hidden=!hasSave;
 $('menuNote').textContent=hasSave?'Kaldığın masa hazır · '+(game.mode==='duo'?'İki kişi':'Tek kişi')+'.':'Bir arkadaşınla aynı cihazda ya da bilgisayara karşı oyna.';
 $('solo').setAttribute('aria-pressed',String(modePick==='solo'));$('duo').setAttribute('aria-pressed',String(modePick==='duo'));
 $('difficulty').disabled=modePick==='duo';$('difficultyLabel').hidden=modePick==='duo';$('difficulty').hidden=modePick==='duo';
 $('modeSummary').textContent=modePick==='duo'?'İki kişi':'Tek kişi · '+$('difficulty').selectedOptions[0].textContent;
 $('whiteName').textContent=game?.mode==='solo'?'Sen (Beyaz)':'Beyaz';$('blackName').textContent=game?.mode==='solo'?'Bilgisayar':'Siyah';$('whiteBar').textContent=pos.bar[0];$('blackBar').textContent=pos.bar[1];$('whiteOff').textContent=$('woff').textContent=pos.off[0];$('blackOff').textContent=$('boff').textContent=pos.off[1];$('whitePip').textContent=T.pip(pos,0);$('blackPip').textContent=T.pip(pos,1);
 $('whitePanel').classList.toggle('current',!menu&&game?.turn===0&&game.phase!=='won');$('blackPanel').classList.toggle('current',!menu&&game?.turn===1&&game.phase!=='won');renderBoard(pos);moveAnim=null;renderDice(game?.base||[],game?.dice||[]);
 $('turnLabel').textContent=menu?'MASA HAZIR':game.phase==='opening'?'BAŞLANGIÇ':game.phase==='won'?'MAÇ BİTTİ':isBot()?'RAKİP OYNUYOR':'SIRADAKİ OYUNCU';$('turnText').textContent=menu?'Rakibini seç':game.phase==='opening'?'Birer zar':game.phase==='won'?'Tamamlandı':side(game.turn);
 $('roll').textContent=game?.phase==='opening'?'Başlangıç zarı':'Zar at';$('roll').disabled=!human||!['roll','opening'].includes(game.phase);$('undo').disabled=!playing||!game.undo.length;$('next').disabled=!playing||!!currentLegal.length;$('next').textContent=playing&&!currentLegal.length&&game.dice.length?'Pas geç / bitir':'Sırayı bitir';
 let message=status||'Masa hazır.';if(playing&&!currentLegal.length)message+=' '+(game.dice.length?'Kalan zarla hamle yok; sırayı bitir.':'Zarlar tamam; sırayı bitir.');$('notice').textContent=message;showMoves();
 $('result').hidden=menu||game?.phase!=='won';if(!menu&&game?.phase==='won'){const r=T.result(pos,pos.off[0]===15?0:1);$('resultLabel').textContent=r.mars?'MARS · 2 EĞLENCE PUANI':'NORMAL GALİBİYET · 1 PUAN';$('resultTitle').textContent=game.mode==='solo'?(r.winner===0?'Tavlayı kazandın!':'Bilgisayar kazandı.'):(side(r.winner)+' kazandı!');$('resultText').textContent='Beyaz '+pos.off[0]+' · Siyah '+pos.off[1]+' pul topladı.';$('again').textContent='Rövanş'}
 $('games').textContent=stats.games;$('wins').textContent=stats.wins;$('localGames').textContent=stats.local
}
$('continue').onclick=resume;
$('solo').onclick=()=>{modePick='solo';render();sound('click')};$('duo').onclick=()=>{modePick='duo';render();sound('click')};
$('difficulty').onchange=render;$('start').onclick=()=>newGame(modePick);
$('newMatch').onclick=()=>{$('replace').returnValue='cancel';$('replace').showModal()};
$('replace').addEventListener('close',()=>{if($('replace').returnValue==='yes')newGame(modePick)});
$('roll').onclick=()=>{if(!isBot())setRoll()};$('undo').onclick=undo;$('next').onclick=()=>endTurn();$('menuBtn').onclick=toMenu;$('different').onclick=toMenu;$('again').onclick=()=>{const mode=game.mode;$('difficulty').value=game.difficulty;newGame(mode)};
$('blackOffButton').onclick=()=>{if(game?.turn===1)pick('off')};$('whiteOffButton').onclick=()=>{if(game?.turn===0)pick('off')};
window.addEventListener('storage',e=>{if(e.key!==key)return;cancelBot();const v=read(key,{});game=safeSession(v.game);stats={games:n(v.stats?.games),wins:n(v.stats?.wins),local:n(v.stats?.local),points:n(v.stats?.points)};menu=true;chosen=null;status='Bu masa başka sekmede güncellendi. Devam edebilirsin.';render()});
window.addEventListener('pagehide',cancelBot);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelBot();else scheduleBot()});
favorite();if(game?.phase==='won'&&!game.recorded)recordWinner();render();
})();
