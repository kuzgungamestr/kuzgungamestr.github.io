/* Kelime Rotası: daily crossword interface. */
'use strict';
(()=>{
const E=KROTA,V=ROTA_V2,P=PUZZLES,$=id=>document.getElementById(id);
const STORE=document.documentElement.dataset.storeKey||'kuzgun-kelime-rotasi-v1',HARD=STORE+'-zor',prefs='kuzgun-portal-preferences-v1';
const cutover=V.CUTOVER,sound=(e,after=false)=>window.KuzgunSound?.play(e,after);
function read(k){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const today=E.dateKey(),days=()=>read(STORE),hardDays=()=>read(HARD);
function dailyId(hard=false){const data=hard?hardDays():days(),id=data[today]?.id;
 return Number.isInteger(id)&&P[id]?id:(P[V.dailyId(today,cutover)]?V.dailyId(today,cutover):E.choose(today,V.LEGACY))}
const url=new URL(location.href),target=url.searchParams.getAll('bulmaca').length===1&&url.hash.startsWith('#meydan=')?V.target(url.searchParams.get('bulmaca'),url.hash.slice(8),today,cutover):null;
const incoming=target&&P[target.id]?target:null;
const KZ={
 start:['Altı kelime, tek rota. Başla.','Bakalım kalemin mi keskin, gagam mı.','Kesişen harfler en iyi arkadaşındır.','Bugün sözlerim biraz keskin olabilir.'],
 good:['Gak! Tam isabet.','Gagalamadan çözdün, bravo.','Bir kesişme daha açıldı.','Kafamdaki harf yerine oturdu.','Kalemin hızlıymış.','İşler iyi gidiyor, sıradaki ipucu!'],
 wrong:['Bir harf kaçmış olabilir.','Kesişimleri bir daha oku.','Acelem yok; düşün bakalım.','Bu sefer gagam güldü.','Bir başka kelimeden başlamak serbest.'],
 trap:['Bu ipucu biraz kurnaz.','İlk denemede yardımsız bul: elli puan.','Bu kelimeyi gagamın ucunda saklıyorum.'],
 hint:['Peki, bir harfi sana bıraktım.','Sır ortaya çıktı; tek harf verdim.','Bu desteği dikkatli kullan.'],
 bonus:['Tuzaktan çıktın! Elli puan senin.','Gak! Yazarı bile şaşırttın.','Tuzak kelimesini yakaladın.'],
 win:['Altı kelime de tamam, güzel rota.','Bugünkü defteri kapattık.','Ben bile bunu alkışlarım.'],
 lost:['Bu zor rota bitti; tekrar deneyebilirsin.','Üç hata. Bir sonraki tur senin.']
};
let face=null,lastSaid='';
function say(kind,hal=''){if(!face)return;const list=KZ[kind]||KZ.start,choices=list.filter(x=>x!==lastSaid);let phrase=choices[Math.floor(Math.random()*choices.length)]||list[0];lastSaid=phrase;face.soyle(phrase,{hal,sure:0})}
if(window.Kuzgo&&$('kuzgo'))face=window.Kuzgo.kur($('kuzgo'),{boy:48,yan:'sol'});
let puzzle=P[dailyId()],state=V.initial(puzzle),mode='daily',activeTarget=null,active=puzzle.entries[0].id,at=0,playing=false,marked=false,lastClue='',boardId=-1;
const format=n=>Number(n).toLocaleString('tr-TR'),current=()=>puzzle.entries.find(e=>e.id===active)||puzzle.entries[0],known=()=>E.letters(puzzle,state);
function markRecent(){if(marked)return;marked=true;const p=read(prefs);p.favorites=Array.isArray(p.favorites)?p.favorites:[];p.recent=['kelime',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='kelime')].slice(0,8);write(prefs,p)}
function favorite(){const p=read(prefs),on=Array.isArray(p.favorites)&&p.favorites.includes('kelime');$('favorite').setAttribute('aria-pressed',String(on));$('favorite').textContent=on?'Favoride':'Favoriye ekle'}
$('favorite').onclick=()=>{const p=read(prefs),f=Array.isArray(p.favorites)?p.favorites:[];p.favorites=f.includes('kelime')?f.filter(x=>x!=='kelime'):[...f,'kelime'];write(prefs,p);favorite();sound('click')};
function save(){if(!['daily','harddaily'].includes(mode))return;const storage=mode==='harddaily'?HARD:STORE,prior=read(storage),old=V.sanitize(puzzle,prior[today],state.hard);
 // The first completed normal daily or finished hard attempt is immutable; practice is separate.
 if(V.status(old)!=='playing'){state=old;return}const obj={...prior,[today]:state};
 // Keep every legacy record, not just the last 60; old streak code already enforces its own bound.
 write(storage,obj);
}
function menuRender(){const p=P[dailyId()],s=V.sanitize(p,days()[today],false),hp=P[dailyId(true)],hs=V.sanitize(hp,hardDays()[today],true);
 if($('issueDate'))$('issueDate').textContent=today.split('-').reverse().join('.');
 const preview=$('dailyPreview'),cells=E.cells(p);if(preview){preview.style.setProperty('--cols',p.w);preview.style.setProperty('--rows',p.h);
 preview.replaceChildren(...Array.from({length:p.w*p.h},(_,i)=>{const n=document.createElement('span'),c=cells.get((i%p.w)+','+Math.floor(i/p.w));n.className=c?'preview-cell':'preview-block';if(c?.num)n.textContent=c.num;return n}));}
 $('menuTheme').textContent=p.theme;$('menuStreak').textContent=E.streak(days(),today)+' gün';
 $('start').textContent=s.finished?'Bugünkü sonucu gör':s.solved.length||Object.keys(s.typed).length?'Kaldığın yerden devam et':'Bulmacayı çöz';
 $('hardStart').textContent=V.status(hs)==='playing'?'Zor rota · 3 hata hakkı':'Zor rota · Sonucu gör';
 const ids=V.available(today,cutover).filter(id=>P[id]&&id!==dailyId());const select=$('archiveSelect'),old=select.value;
 select.replaceChildren(...ids.slice().reverse().map(id=>{const opt=document.createElement('option');opt.value=id;opt.textContent=P[id].theme;return opt}));if(ids.includes(+old))select.value=old;
 $('archivePlay').disabled=!ids.length;$('archiveCount').textContent=ids.length+' geçmiş tema';
}
function enter(next,id,hard=false,target=null){
 if(!P[id])return;marked=false;mode=next;activeTarget=target;puzzle=P[id];const saved=next==='daily'?days()[today]:next==='harddaily'?hardDays()[today]:null;
 state=V.sanitize(puzzle,saved,hard);active=puzzle.entries.find(e=>!state.solved.includes(e.id))?.id||puzzle.entries[0].id;at=V.firstCell(puzzle,state,current());boardId=-1;
 $('modeLabel').textContent=next==='daily'?'GÜNÜN ROTASI':next==='harddaily'?'ZOR ROTA':next==='challenge'?'MEYDAN OKUMA':hard?'ZOR ANTRENMAN':'ANTRENMAN';
 $('theme').textContent=puzzle.theme;$('dateLabel').textContent=['daily','harddaily'].includes(next)?today.split('-').reverse().join('.'):'';$('targetStrip').hidden=!target;$('targetStrip').textContent=target?'Hedef: '+format(target.points)+' puan · '+target.hints+' ipucu · '+target.errors+' yanlış':'';
 $('trapRule').hidden=!puzzle.trap;$('trapRule').textContent=puzzle.trap?'Tuzak: ipucusuz ilk deneme +50':'';
 playing=true;$('menu').hidden=true;$('gamePanel').hidden=false;$('about').hidden=true;document.body.classList.add('playing-view');$('message').textContent='';$('message').className='play-message';
 $('clueDialog').close();markRecent();render();say('start');window.scrollTo(0,0);if(V.status(state)==='playing'){sound('start');focusCell()}else $('replay').focus({preventScroll:true})
}
function showMenu(){playing=false;window.KuzgunMusic?.setActive(false,true);$('gamePanel').hidden=true;$('menu').hidden=false;$('about').hidden=false;document.body.classList.remove('playing-view');menuRender();window.scrollTo(0,0);$('start').focus({preventScroll:true})}
function select(id,pos=null,focus=true){
 if(!puzzle.entries.some(e=>e.id===id)||V.status(state)!=='playing')return;const changed=active!==id;active=id;at=pos===null?V.firstCell(puzzle,state,current()):pos;$('message').textContent='';$('message').className='play-message';render();
 if(changed&&puzzle.trap===id&&!state.solved.includes(id))say('trap','dusunur');
 if(focus)focusCell()
}
function nextOpen(step=1){const list=puzzle.entries.filter(e=>!state.solved.includes(e.id));if(!list.length)return;const i=list.findIndex(e=>e.id===active);select(list[(i+step+list.length)%list.length].id)}
function selectCell(k,dir=null){
 const c=E.cells(puzzle).get(k);if(!c)return;const list=c.entries.filter(id=>!state.solved.includes(id));const pool=list.length?list:c.entries;
 let id=dir&&pool.find(id=>puzzle.entries.find(e=>e.id===id).dir===dir);
 if(!id){const i=pool.indexOf(active);id=i>=0&&V.cells(current())[at]===k&&pool.length>1?pool[(i+1)%pool.length]:pool.includes(active)?active:pool[0]}
 const index=V.cells(puzzle.entries.find(x=>x.id===id)).indexOf(k);select(id,index)
}
function focusCell(){const p=V.cells(current())[at],b=p&&document.getElementById('cell-'+p.replace(',','-'));(b||$('board')).focus({preventScroll:true})}
function makeBoard(){if(boardId===puzzle.id)return;boardId=puzzle.id;const data=E.cells(puzzle),board=$('board');board.style.setProperty('--cols',puzzle.w);board.style.setProperty('--rows',puzzle.h);board.style.setProperty('--ratio',puzzle.w/puzzle.h);board.replaceChildren();
 for(let y=0;y<puzzle.h;y++)for(let x=0;x<puzzle.w;x++){const k=x+','+y,c=data.get(k),b=document.createElement(c?'button':'span');b.className=c?'letter-cell':'blocked-cell';if(!c)b.setAttribute('aria-hidden','true');else{b.type='button';b.dataset.cell=k;b.id='cell-'+x+'-'+y;b.tabIndex=-1;const n=document.createElement('span'),v=document.createElement('span');n.className='cell-num';n.textContent=c.num||'';n.setAttribute('aria-hidden','true');v.className='cell-value';b.append(n,v);b.onclick=()=>selectCell(k)}board.append(b)}
}
function renderBoard(){makeBoard();const map=known(),pos=V.cells(current()),chosen=pos[at],data=E.cells(puzzle);for(const b of $('board').querySelectorAll('[data-cell]')){const k=b.dataset.cell,v=V.glyph(state,k,map),c=data.get(k),[x,y]=k.split(',').map(Number);b.classList.toggle('in-word',pos.includes(k));b.classList.toggle('cursor',k===chosen);b.classList.toggle('locked',map.has(k));b.classList.toggle('draft',!map.has(k)&&!!v);b.lastChild.textContent=v;b.setAttribute('aria-label','Satır '+(y+1)+', sütun '+(x+1)+', '+(v||'boş')+(map.has(k)?', bulunan harf':'')+(c.num?', '+c.num+'. ipucu':''));b.setAttribute('aria-pressed',String(k===chosen));b.tabIndex=k===chosen?0:-1}
 
}
function renderClue(){const e=current(),done=state.solved.includes(e.id);$('clueNo').textContent=e.num+(e.dir==='across'?' yatay':' dikey')+' · '+e.answer.length+' harf'+(e.id===puzzle.trap?' · Tuzak':'');$('clue').textContent=e.clue;$('clueTrap').hidden=true;
 $('hint').hidden=state.hard;$('hint').disabled=done||state.hints.length>=3||V.cells(e).every(k=>known().has(k));$('hint').textContent='Harf aç ('+(3-state.hints.length)+')';$('check').disabled=done;
 const selector=$('clueTabs');if(selector.children.length!==puzzle.entries.length){selector.replaceChildren(...puzzle.entries.map((entry,i)=>{const b=document.createElement('button');b.type='button';b.dataset.index=i;b.onclick=()=>select(puzzle.entries[i].id);return b}))}for(let i=0;i<puzzle.entries.length;i++){const entry=puzzle.entries[i],b=selector.children[i],solved=state.solved.includes(entry.id);b.textContent=String(entry.num)+(solved?' ✓':'');b.dataset.current=String(active===entry.id);b.dataset.solved=String(solved);b.setAttribute('aria-pressed',String(active===entry.id));b.setAttribute('aria-label',entry.num+'. ipucu'+(solved?', çözüldü':''))}
 $('lives').hidden=!state.hard;$('lives').textContent=(3-state.errors)+' hata';$('lives').setAttribute('aria-label',(3-state.errors)+' hata hakkı kaldı');$('score').textContent=format(V.score(state))+' puan';$('count').textContent=state.solved.length+'/'+puzzle.entries.length;
 $('trapRule').hidden=!puzzle.trap||state.trapBonus||e.id!==puzzle.trap;$('trapRule').textContent=puzzle.trap?(V.earnedTrap(puzzle,state,puzzle.trap)?'İlk sefer ipucusuz +50':'Tuzak bonusu yok'):'';$('bonusLabel').hidden=!state.trapBonus;$('bonusLabel').textContent='+50 Kuzgo';
}
function targetText(t){return format(t.points)+' puan · '+t.hints+' ipucu · '+t.errors+' yanlış'}
function render(){
 const outcome=V.status(state),done=outcome!=='playing';$('score').textContent=format(V.score(state))+' puan';$('count').textContent=state.solved.length+'/'+puzzle.entries.length;$('playArea').hidden=done;$('result').hidden=!done;$('targetStrip').hidden=done||!activeTarget;
 window.KuzgunMusic?.setActive(playing&&!done,!playing||done);
 if(!done){renderBoard();renderClue();return}
 $('resultTitle').textContent=outcome==='lost'?'Zor rota burada bitti':'Rota tamamlandı!';
 $('resultText').textContent=state.solved.length+'/'+puzzle.entries.length+' kelime · '+format(V.score(state))+' puan · '+state.hints.length+' ipucu · '+state.errors+' yanlış'+(state.trapBonus?' · Kuzgo +50':'');
 $('resultNote').textContent=['daily','harddaily'].includes(mode)?'İlk günlük sonuç bu cihazda saklandı. Tekrarı antrenmandır.':'Bu tur günlük sonucunu değiştirmez.';
 $('share').hidden=outcome!=='won';$('replay').textContent='Tekrar oyna';$('comparison').hidden=!activeTarget||outcome!=='won';if(!$('comparison').hidden){const c=V.compare(state,activeTarget);$('comparison').textContent=(c>0?'Hedefi geçtin!':c===0?'Berabere!':'Hedefe ulaşamadın.')+' '+targetText(activeTarget)}
}
function message(t,bad=false){$('message').textContent=t;$('message').classList.toggle('bad',bad);$('message').classList.toggle('success',!bad&&t.startsWith('Doğru'));if(t.startsWith('Tuzak çözüldü'))$('message').classList.add('success')}
function letter(raw,physical=false){const r=V.setLetter(puzzle,state,active,at,raw,physical);at=r.at;if(r.changed){save();renderBoard();message('');sound('click')}focusCell()}
function erase(){const r=V.erase(puzzle,state,active,at);at=r.at;if(r.changed){save();renderBoard();sound('click')}message('');focusCell()}
function submit(){
 const before=state.trapBonus,e=current(),r=V.submit(puzzle,state,active);if(r==='length'){message('Önce kelimenin bütün kutularını doldur.',true);return}if(r==='same'){message('Aynı cevap. Harfleri değiştir.',true);return}if(r==='ignored')return;
 save();
 if(r==='wrong'||r==='lost'){sound('wrong');say(r==='lost'?'lost':'wrong','uzgun');render();if(r==='lost'){$('replay').focus({preventScroll:true});return}message('Henüz değil. Kesişenlere bak.',true);at=V.firstCell(puzzle,state,e);renderBoard();focusCell();return}
 sound(r==='finished'?'win':'confirm',r==='finished');const wonBonus=!before&&state.trapBonus;
 if(r==='finished'){say(wonBonus?'bonus':'win','guler');render();$('replay').focus({preventScroll:true});return}
 say(wonBonus?'bonus':'good','guler');nextOpen();message(wonBonus?'Tuzak çözüldü! +150 puan':'Doğru! +100 puan');
}
const kb=$('keyboard');for(const raw of V.alphabet){const b=document.createElement('button');b.className='key';b.type='button';b.dataset.letter=raw;b.textContent=raw;b.onclick=()=>letter(raw,false);kb.append(b)}
$('erase').onclick=erase;$('check').onclick=submit;$('prev').onclick=()=>nextOpen(-1);$('next').onclick=()=>nextOpen(1);
$('hint').onclick=()=>{const p=V.hint(puzzle,state,active);if(!p)return;save();say('hint','dusunur');sound('pickup');at=V.firstCell(puzzle,state,current());render();message('Bir harf açıldı. −20 puan.');focusCell()};
document.addEventListener('keydown',e=>{
 if(!playing||V.status(state)!=='playing'||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||$('clueDialog').open||$('shareDialog').open)return;
 const target=e.target;if(target.matches?.('input,textarea,select')||target.closest?.('[data-sound-toggle],[data-music-toggle]'))return;
 if(e.key==='Backspace'){e.preventDefault();erase();return}
 if(e.key==='Enter'&&$('board').contains(target)){e.preventDefault();submit();return}
 const dirs={ArrowLeft:[-1,0,'across'],ArrowRight:[1,0,'across'],ArrowUp:[0,-1,'down'],ArrowDown:[0,1,'down']};
 if(dirs[e.key]&&$('board').contains(target)){e.preventDefault();const [dx,dy,dir]=dirs[e.key],k=V.cells(current())[at],[x,y]=k.split(',').map(Number);selectCell((x+dx)+','+(y+dy),dir);return}
 if(e.key.length===1&&V.normalize(e.key).length===1&&V.alphabet.includes(V.normalize(e.key))){e.preventDefault();letter(e.key,true)}
});
$('board').addEventListener('paste',e=>{if(!playing||V.status(state)!=='playing')return;e.preventDefault();const raw=e.clipboardData?.getData('text')||'';const e0=current(),ps=V.cells(e0),locked=known();let i=at;for(const c of raw){if(!V.normalize(c))continue;while(i<ps.length&&locked.has(ps[i]))i++;if(i>=ps.length)break;V.setLetter(puzzle,state,active,i,c,true);i++}at=Math.min(ps.length-1,i);save();renderBoard()});
$('cluesOpen').onclick=()=>{const list=$('allClues');list.replaceChildren(...puzzle.entries.map(e=>{const b=document.createElement('button');b.type='button';b.textContent=e.num+' '+(e.dir==='across'?'yatay':'dikey')+' · '+e.clue+(state.solved.includes(e.id)?' ✓':'');b.onclick=()=>{$('clueDialog').close();select(e.id)};return b}));$('clueDialog').showModal()};$('cluesClose').onclick=()=>{$('clueDialog').close();focusCell()};
$('start').onclick=()=>enter('daily',dailyId(),false);$('hardStart').onclick=()=>enter('harddaily',dailyId(true),true);$('archivePlay').onclick=()=>{const id=+$('archiveSelect').value;if(V.playable(id,today,cutover,false)&&id!==dailyId())enter('practice',id,false)};
$('challengeStart').onclick=()=>{if(incoming)enter('challenge',incoming.id,incoming.hard,incoming)};
$('replay').onclick=()=>enter(activeTarget?'challenge':'practice',puzzle.id,state.hard,activeTarget);
$('backMenu').onclick=$('resultMenu').onclick=showMenu;
$('practiceBtn').onclick=()=>{const options=V.available(today,cutover).filter(id=>id!==puzzle.id&&id!==dailyId()&&P[id]);if(options.length)enter('practice',options[options.length-1],false);else showMenu()};
$('share').onclick=()=>{const token=V.shareToken(puzzle,state);if(!token)return;const u=new URL('https://kuzgungames.com.tr/kelime-bulmaca/');u.searchParams.set('bulmaca',puzzle.id);u.hash='meydan='+token;$('shareText').value='Kelime Rotası · '+puzzle.theme+'\n'+format(V.score(state))+' puan · '+state.hints.length+' ipucu · '+state.errors+' yanlış\nAynı bulmacada beni geç: '+u.href;$('copyStatus').textContent='';$('shareDialog').showModal()};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('shareText').value);$('copyStatus').textContent='Bağlantı kopyalandı.'}catch{$('shareText').select();$('copyStatus').textContent='Metni seçip kopyalayabilirsin.'}};
if($('nativeShare')){
 $('nativeShare').hidden=typeof navigator.share!=='function';
 $('nativeShare').onclick=async()=>{try{await navigator.share({title:'Kelime Rotası',text:$('shareText').value});$('shareDialog').close()}catch(e){if(e.name!=='AbortError')$('copyStatus').textContent='Paylaşım açılamadı; bağlantıyı kopyalayabilirsin.'}};
}
$('closeShare').onclick=()=>$('shareDialog').close();
window.addEventListener('storage',e=>{if(e.key!==STORE&&e.key!==HARD)return;if(playing&&((mode==='daily'&&e.key===STORE)||(mode==='harddaily'&&e.key===HARD))){const latest=read(e.key)[today],fresh=V.sanitize(puzzle,latest,state.hard);if(latest?.id===puzzle.id){state=fresh;if(state.solved.includes(active)){active=puzzle.entries.find(e=>!state.solved.includes(e.id))?.id||puzzle.entries[0].id;at=V.firstCell(puzzle,state,current())}render()}}else if(!playing)menuRender()});
if(incoming){$('challengeCard').hidden=false;$('challengeTheme').textContent=P[incoming.id].theme;$('challengeGoal').textContent=targetText(incoming)}else if(url.searchParams.has('bulmaca')||url.hash.startsWith('#meydan='))$('invalidChallenge').hidden=false;
favorite();menuRender();
})();
