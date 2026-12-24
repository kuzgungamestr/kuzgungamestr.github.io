'use strict';
(()=>{
const E=KROTA,$=id=>document.getElementById(id),key='kuzgun-kelime-rotasi-v1',prefsKey='kuzgun-portal-preferences-v1';
const sound=e=>window.KuzgunSound?.play(e);
function get(k,fallback){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:fallback}catch{return fallback}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let days=get(key,{}),today=E.dateKey(),dailyId=Number.isInteger(days[today]?.id)&&PUZZLES[days[today].id]?days[today].id:E.choose(today,PUZZLES.length),puzzle=PUZZLES[dailyId],state=E.sanitize(puzzle,days[today]),mode='daily',active=null,recentMarked=false,finishedBefore=false;
const link=new URL(location.href),rawTarget=link.hash.startsWith('#meydan=')?link.hash.slice(8):null,
 incoming=link.searchParams.getAll('bulmaca').length===1?E.target(link.searchParams.get('bulmaca'),rawTarget,PUZZLES.length):null;
let activeTarget=null;
const targetText=t=>t.points+' puan · '+t.hints+' ipucu · '+t.errors+' yanlış';
if(incoming){$('challengeCard').hidden=false;$('challengeTheme').textContent=PUZZLES[incoming.id].theme;$('challengeGoal').textContent=targetText(incoming)}
else if(link.searchParams.has('bulmaca')||link.hash.startsWith('#meydan='))$('invalidChallenge').hidden=false;
const board=$('board'),clues=$('clues'),answer=$('answer');let inGame=false;
function menuRender(){const d=E.sanitize(PUZZLES[dailyId],get(key,{})[today]);$('menuTheme').textContent=PUZZLES[dailyId].theme;$('menuStreak').textContent=E.streak(get(key,{}),today)+' gün';$('start').firstChild.textContent=d.finished?'Bugünkü sonucu gör ': d.solved.length||d.hints.length||Object.values(d.drafts).some(Boolean)?'Kaldığın yerden devam et ':'Bulmacayı çöz ';}
function showGame(on){inGame=on;window.KuzgunMusic?.setActive(inGame&&!!state&&!state.finished,!inGame||!!state?.finished);$('menu').hidden=on;$('gamePanel').hidden=!on;$('about').hidden=on;document.body.classList.toggle('playing-view',on);menuRender();if(!on)answer.blur();window.scrollTo({top:0,behavior:'auto'})}
function persist(){if(mode!=='daily')return;const latest=get(key,{}),stored=E.sanitize(puzzle,latest[today]);if(stored.finished){state=stored}days={...latest,[today]:state};const sorted=Object.keys(days).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-60);days=Object.fromEntries(sorted.map(k=>[k,days[k]]));put(key,days)}
function playMark(){if(recentMarked)return;recentMarked=true;const p=get(prefsKey,{});p.favorites=Array.isArray(p.favorites)?p.favorites:[];p.recent=['kelime',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='kelime')].slice(0,8);put(prefsKey,p)}
function favorite(){const p=get(prefsKey,{}),on=Array.isArray(p.favorites)&&p.favorites.includes('kelime');$('favorite').setAttribute('aria-pressed',String(on));$('favorite').setAttribute('aria-label',on?'Favorilerden çıkar':'Favorilere ekle');$('favorite').textContent=on?'♥':'♡'}
$('favorite').onclick=()=>{const p=get(prefsKey,{});p.favorites=Array.isArray(p.favorites)?p.favorites:[];p.recent=Array.isArray(p.recent)?p.recent:[];p.favorites=p.favorites.includes('kelime')?p.favorites.filter(x=>x!=='kelime'):[...p.favorites,'kelime'];put(prefsKey,p);favorite();sound('click')};
function current(){return puzzle.entries.find(x=>x.id===active)||puzzle.entries[0]}
function nextOpen(){const entries=puzzle.entries.filter(e=>!state.solved.includes(e.id));if(!entries.length)return current();const i=entries.findIndex(e=>e.id===active);return entries[(i+1)%entries.length]}
function msg(t='',bad=false){$('message').textContent=t;$('message').classList.toggle('bad',bad)}
function renderBoard(){
 const cells=E.cells(puzzle),known=E.letters(puzzle,state),selected=new Set(E.positions(current()).map(p=>p.key));
 board.replaceChildren();board.style.setProperty('--cols',puzzle.w);board.style.setProperty('--rows',puzzle.h);board.style.setProperty('--ratio',puzzle.w/puzzle.h);$('playArea').classList.toggle('tall-board',puzzle.h>puzzle.w);
 for(let y=0;y<puzzle.h;y++)for(let x=0;x<puzzle.w;x++){
  const k=x+','+y,c=cells.get(k);
  if(!c){const div=document.createElement('div');div.className='cell blank';div.setAttribute('aria-hidden','true');board.append(div);continue}
  const b=document.createElement('button');b.type='button';b.className='cell'+(selected.has(k)?' active':'')+(known.has(k)?' known':'');
  b.setAttribute('aria-label','Satır '+(y+1)+', sütun '+(x+1)+', '+(known.get(k)||'boş')+(c.num?' · '+c.num+'. ipucu':''));
  if(c.num){const num=document.createElement('span');num.className='num';num.textContent=c.num;b.append(num)}
  const letter=document.createElement('span');letter.textContent=known.get(k)||'';b.append(letter);
  b.onclick=()=>{let available=c.entries.filter(id=>!state.solved.includes(id));if(!available.length)available=c.entries;const i=available.indexOf(active);select(available[(i+1)%available.length]);sound('click')};board.append(b)
 }
}
function renderClues(){clues.replaceChildren();for(const e of puzzle.entries){const b=document.createElement('button');b.type='button';const solved=state.solved.includes(e.id);b.className='clue-choice'+(active===e.id?' current':'')+(solved?' solved':'');b.setAttribute('aria-pressed',String(active===e.id));const id=document.createElement('span');id.className='id';id.textContent=e.num+(e.dir==='across'?' →':' ↓');const t=document.createElement('span');t.textContent=e.clue+' ('+e.answer.length+')';const tick=document.createElement('span');tick.className='check';tick.textContent=solved?'✓':'';b.append(id,t,tick);b.onclick=()=>{select(e.id);sound('click')};clues.append(b)}}
function renderClue(){
 const e=current(),known=E.letters(puzzle,state),done=state.solved.includes(e.id);
 $('clueNo').textContent=e.num+(e.dir==='across'?' →':' ↓');$('clueLen').textContent=e.answer.length+' HARF';$('clue').textContent=e.clue;
 $('pattern').replaceChildren();for(const pos of E.positions(e)){const s=document.createElement('span');s.textContent=known.get(pos.key)||'·';if(known.has(pos.key))s.className='letter';$('pattern').append(s)}
 answer.maxLength=e.answer.length;answer.disabled=done||state.finished;answer.value=done?e.answer:(state.drafts[e.id]||'');$('check').disabled=done||state.finished;$('hint').disabled=done||state.finished||state.hints.length>=3||E.positions(e).every(pos=>known.has(pos.key));$('hints').textContent=(3-state.hints.length)+'/3';$('next').disabled=state.finished;
}
function renderSummary(){window.KuzgunMusic?.setActive(inGame&&!state.finished,!inGame||state.finished);
 $('count').textContent=state.solved.length+'/'+puzzle.entries.length;$('meter').style.width=(state.solved.length/puzzle.entries.length*100)+'%';$('score').textContent=E.score(state)+' puan';$('streak').textContent='Günlük seri: '+E.streak(days,today);
 $('result').hidden=!state.finished;$('playArea').hidden=state.finished;$('clueList').hidden=state.finished;menuRender();
 $('resultTitle').textContent=mode==='daily'?'Bugünün rotası tamam!':mode==='challenge'?'Meydan okuma tamam!':'Antrenman tamam!';
 const comparison=$('challengeResult');comparison.hidden=!(state.finished&&activeTarget);
 if(!comparison.hidden){const result=E.compare(state,activeTarget);comparison.dataset.outcome=result>0?'win':result<0?'lose':'tie';comparison.textContent=(result>0?'Hedefi geçtin!':result<0?'Hedefe bu kez ulaşamadın.':'Berabere!')+' Hedef: '+targetText(activeTarget)}
 $('replay').textContent=activeTarget?'Aynı hedefle rövanş':'Aynı bulmacayı yeniden çöz';
 $('resultText').textContent=state.finished?E.score(state)+' puan · '+state.hints.length+' ipucu · '+state.errors+' yanlış. '+(mode==='daily'?'Bugünkü sonucun bu cihazda kaydedildi.':'Bu tur günlük sonucunu değiştirmez.'):'';
}
function select(id){if(!puzzle.entries.some(e=>e.id===id))return;active=id;msg();renderBoard();renderClues();renderClue()}
function redraw(){renderBoard();renderClues();renderClue();renderSummary()}
function enterMode(next,id,target=null){
 activeTarget=next==='challenge'?target:null;$('activeChallenge').hidden=!activeTarget;$('activeChallenge').textContent=activeTarget?'Hedef: '+targetText(activeTarget):'';$('shareStatus').textContent='';
 if(next==='daily')days=get(key,{});mode=next;puzzle=PUZZLES[id];state=mode==='daily'?E.sanitize(puzzle,days[today]):E.initial(puzzle);active=puzzle.entries.find(e=>!state.solved.includes(e.id))?.id||puzzle.entries[0].id;
 $('theme').textContent=puzzle.theme;$('modeLabel').textContent=mode==='daily'?'BUGÜNÜN ROTASI':mode==='challenge'?'MEYDAN OKUMA':'ANTRENMAN';$('dateLabel').textContent=mode==='daily'?new Intl.DateTimeFormat('tr-TR',{dateStyle:'medium',timeZone:'Europe/Istanbul'}).format(new Date()):mode==='challenge'?'Aynı bulmaca':'14 temalı arşiv';$('daily').hidden=mode==='daily';
 msg();redraw();finishedBefore=state.finished;
}
answer.addEventListener('input',()=>{const v=E.normalize(answer.value).slice(0,current().answer.length);if(answer.value!==v)answer.value=v;state.drafts[active]=v;persist();msg()});
$('answerForm').addEventListener('submit',e=>{
 e.preventDefault();if(!inGame)return;playMark();const result=E.submit(puzzle,state,active,answer.value);if(result==='ignored')return;
 if(result==='length'){msg('Tam '+current().answer.length+' harf yaz.',true);return}
 persist();
 if(result==='wrong'){sound('wrong');renderSummary();msg('Bu kelime değil. Kesişen harflere bir daha bak.',true);answer.focus();answer.select();return}
 sound(result==='finished'?'win':'confirm');if(result==='correct'){const n=nextOpen();active=n.id;redraw();msg('Doğru! Yeni ipucu seçildi.')}else{redraw();msg('Son kelimeyi de buldun!');if(!finishedBefore){finishedBefore=true;answer.blur();window.scrollTo({top:0,behavior:'auto'})}}
});
$('hint').onclick=()=>{playMark();const pos=E.hint(puzzle,state,active);if(!pos)return;persist();sound('pickup');redraw();msg('Bir harf açıldı. −20 puan.')};
$('next').onclick=()=>{select(nextOpen().id);sound('click')};
for(const p of PUZZLES){const o=document.createElement('option');o.value=String(p.id);o.textContent=p.theme;$('archiveSelect').append(o)}$('archiveSelect').value=String((dailyId+1)%PUZZLES.length);
$('archivePlay').onclick=()=>{const i=Number($('archiveSelect').value);if(!PUZZLES[i])return;enterMode('practice',i);showGame(true);playMark();sound('start')};
$('challengeStart').onclick=()=>{if(!incoming)return;enterMode('challenge',incoming.id,incoming);showGame(true);playMark();sound('start')};
$('replay').onclick=()=>{if(!state.finished)return;enterMode(activeTarget?'challenge':'practice',puzzle.id,activeTarget);showGame(true);playMark();sound('start')};
$('practiceBtn').onclick=()=>{$('archiveSelect').value=String((puzzle.id+1)%PUZZLES.length);$('archivePlay').click()};
$('daily').onclick=()=>{enterMode('daily',dailyId);showGame(true);sound('start')};$('start').onclick=()=>{enterMode('daily',dailyId);showGame(true);playMark();sound('start')};$('backMenu').onclick=$('resultMenu').onclick=()=>showGame(false);
$('share').onclick=()=>{if(!state.finished)return;const url=new URL('https://kuzgungames.com.tr/kelime-bulmaca/');url.searchParams.set('bulmaca',String(puzzle.id));url.hash='meydan='+E.score(state)+'-'+state.hints.length+'-'+state.errors;
const txt='Kelime Rotası · '+puzzle.theme+'\n'+puzzle.entries.map(e=>state.solved.includes(e.id)?'🟩':'⬜').join('')+' '+E.score(state)+' puan\n'+state.hints.length+' ipucu · '+state.errors+' yanlış\nAynı bulmacada beni geçebilir misin?\n'+url.href;
$('shareText').value=txt;$('copyStatus').textContent='';$('nativeShare').hidden=!navigator.share;$('shareDialog').showModal()};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('shareText').value);$('copyStatus').textContent='Meydan okuma bağlantısı kopyalandı.'}catch{$('shareText').focus();$('shareText').select();$('copyStatus').textContent='Metni seçip kopyalayabilirsin.'}};
$('nativeShare').onclick=async()=>{try{await navigator.share({title:'Kelime Rotası',text:$('shareText').value})}catch{}};
$('closeShare').onclick=()=>$('shareDialog').close();

window.addEventListener('storage',e=>{if(e.key!==key)return;days=get(key,{});if(mode!=='daily'){renderSummary();return}state=E.sanitize(puzzle,days[today]);if(state.finished||state.solved.includes(active))active=puzzle.entries.find(x=>!state.solved.includes(x.id))?.id||puzzle.entries[0].id;redraw()});
favorite();enterMode('daily',dailyId);showGame(false);
})();

