'use strict';
(()=>{
const T=TAVLA,P=TavlaTactics,$=id=>document.getElementById(id),sound=e=>window.KuzgunSound?.play(e),key='kuzgun-tavla-tactics-v1',date=P.day(),q=P.query(location.search,location.hash,date);
let index=q.index,isDaily=q.daily,target=q.target,position,dice,attempts,hint,finished,stars,chosen=null,notice='',lastSolution=[],history=[];
let records={};try{const r=JSON.parse(localStorage.getItem(key)||'{}');if(r&&typeof r==='object'&&!Array.isArray(r))records=r}catch{}
const p=()=>P.P[index];
function store(){
 if(!isDaily||Number.isInteger(records[date]?.stars))return;
 records[date]=finished?{index,stars}:{index,attempts,hint,history:history.slice()};
 const days=Object.keys(records).sort().slice(-60);records=Object.fromEntries(days.map(d=>[d,records[d]]));try{localStorage.setItem(key,JSON.stringify(records))}catch{}
}
function resetAttempt(){position=T.copy(p().pos);dice=p().dice.slice();chosen=null;notice='Beyaz pullarla hedefi tamamla.';lastSolution=[];history=[]}
function begin(){attempts=0;hint=false;finished=false;stars=0;resetAttempt();if(isDaily&&records[date]?.index===index&&Number.isInteger(records[date].stars)&&records[date].stars>=0&&records[date].stars<=3){finished=true;stars=records[date].stars;notice='İlk günlük sonucun kaydedildi. Tekrar deneyebilirsin.';lastSolution=P.solutions(p())[0]}else if(isDaily){
 const d=records[date];
 if(d?.index===index&&Number.isInteger(d.attempts)&&d.attempts>=0&&d.attempts<3&&Array.isArray(d.history)&&d.history.length<p().dice.length){
  let valid=true;for(const m of d.history){const a=T.legal(position,0,dice).find(z=>z.from===m?.from&&z.to===m?.to&&z.die===m?.die);if(!a){valid=false;break}position=T.apply(position,0,a);dice=T.remove(dice,a.die);history.push(a)}
  if(valid&&T.legal(position,0,dice).length){attempts=d.attempts;hint=d.hint===true;notice='Kaldığın konumdan devam et.'}else resetAttempt()
 }
 }render()}
const label=x=>x==='bar'?'Kırık':x==='off'?'Topla':x;
const moveText=m=>label(m.from)+' → '+label(m.to)+' · '+m.die+(m.hit?' ×':'');
function legal(){return finished?[]:T.legal(position,0,dice)}
function finish(success){finished=true;stars=success?Math.max(1,3-attempts-(hint?1:0)):0;lastSolution=P.solutions(p())[0]||[];notice=success?'Hedef tamamlandı!':'Bu konumun çözümünü incele.';store();sound(success?'win':'click');render()}
function perform(m){if(finished)return;const actual=legal().find(x=>x.from===m.from&&x.to===m.to&&x.die===m.die);if(!actual)return;position=T.apply(position,0,actual);dice=T.remove(dice,actual.die);history.push(actual);chosen=null;notice=moveText(actual);sound(actual.hit?'confirm':'move');
 if(!legal().length){if(P.goal(p(),position)){finish(true);return}attempts++;if(attempts>=3){finish(false);return}resetAttempt();notice='Hedef tamamlanmadı. '+(3-attempts)+' deneme kaldı.';sound('click')}store();render()}
function pick(x){if(finished)return;const m=legal();if(chosen===x){chosen=null;render();return}const pair=m.find(z=>z.from===chosen&&z.to===x);if(pair){perform(pair);return}if(m.some(z=>z.from===x)){chosen=x;render();return}notice='İşaretli beyaz puldan başla.';render()}
function checker(p){const e=document.createElement('span');e.className='check '+(p===0?'white':'black');e.setAttribute('aria-hidden','true');return e}
function board(){const el=$('puzzleBoard');el.replaceChildren();const moves=legal(),src=new Set(moves.map(m=>m.from)),dst=new Set(moves.filter(m=>m.from===chosen).map(m=>m.to));
 for(const row of [0,1])for(let slot=0;slot<13;slot++){const b=document.createElement('button');b.type='button';b.style.gridRow=String(row+1);b.style.gridColumn=String(slot+1);
 if(slot===6){const side=row===0?1:0,n=position.bar[side];b.className='bar'+(row?' bottom':'');if(side===0&&src.has('bar'))b.classList.add('from');if(side===0&&chosen==='bar')b.classList.add('selected');for(let i=0;i<Math.min(4,n);i++)b.append(checker(side));const t=document.createElement('span');t.className='bar-label';t.textContent=n?'KIRIK '+n:'ORTA';b.append(t);b.setAttribute('aria-label',(side?'Siyah':'Beyaz')+' kırık '+n);b.onclick=()=>{if(side===0)pick('bar')};el.append(b);continue}
 const col=slot>6?slot-1:slot,pt=row===0?13+col:12-col,n=position.board[pt-1];b.dataset.point=String(pt);b.className='point'+((pt+row)%2?' alt':'')+(row?' bottom':'');if(src.has(pt))b.classList.add('from');if(chosen===pt)b.classList.add('selected');if(dst.has(pt))b.classList.add('to');b.setAttribute('aria-label',pt+'. hane · '+(n?(n>0?'Beyaz ':'Siyah ')+Math.abs(n):'boş')+(src.has(pt)?' · oynanabilir':'')+(dst.has(pt)?' · hedef':''));
 const no=document.createElement('span');no.className='number';no.textContent=pt;b.append(no);for(let i=0;i<Math.min(5,Math.abs(n));i++)b.append(checker(n>0?0:1));if(Math.abs(n)>5){const c=document.createElement('span');c.className='count';c.textContent=Math.abs(n);b.append(c)}b.onclick=()=>pick(pt);el.append(b)}
 $('puzzleOff').classList.toggle('legal',dst.has('off'));$('puzzleBoff').textContent=position.off[1];$('puzzleWoff').textContent=position.off[0];$('puzzleBlack').textContent='Kırık '+position.bar[1]+' · Toplanan '+position.off[1];$('puzzleWhite').textContent='Kırık '+position.bar[0]+' · Toplanan '+position.off[0];
}
const pipMap={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function render(){window.KuzgunMusic?.setActive(!finished,finished);const x=p();$('puzzleMode').textContent=isDaily?'GÜNLÜK KONUM · '+date:'ANTRENMAN KONUMU';$('puzzleTitle').textContent=x.title;$('puzzleGoal').textContent=x.goal;$('puzzleNumber').textContent='Konum '+(index+1)+' / '+P.P.length;$('puzzleStars').textContent=finished?'★'.repeat(stars)+'☆'.repeat(3-stars):'Deneme '+Math.min(3,attempts+1)+'/3'+(hint?' · ipucu kullanıldı':'');$('puzzleTarget').hidden=target===null;$('puzzleTarget').textContent=target===null?'':'Arkadaş hedefi: '+target+'★';board();
 $('puzzleDiceLabel').textContent=x.dice.join(' + ');const de=$('puzzleDice');de.replaceChildren();const remaining=dice.slice();for(const d of x.dice){let i=remaining.indexOf(d),e=document.createElement('span');e.className='die'+(i<0?' used':'');if(i>=0)remaining.splice(i,1);e.setAttribute('aria-label','Zar '+d+(i<0?' kullanıldı':''));for(let j=0;j<9;j++){const dot=document.createElement('i');if(pipMap[d].includes(j))dot.className='pip';e.append(dot)}de.append(e)}
 $('puzzleNotice').textContent=notice;$('puzzleHint').disabled=finished;$('puzzleActions').hidden=finished;$('puzzleResult').hidden=!finished;
 const moves=$('puzzleMoves');moves.replaceChildren();for(const m of legal()){const b=document.createElement('button');b.type='button';b.textContent=moveText(m);b.onclick=()=>perform(m);if(m.hit)b.className='hits';moves.append(b)}
 if(finished){$('puzzleResultTitle').textContent=stars?'★'.repeat(stars)+'  Hedef tamamlandı':'Çözümü keşfet';$('puzzleResultText').textContent=target!==null?(stars>target?'Arkadaşının hedefini geçtin!':stars===target?'Hedefi yakaladın!':'Hedefin gerisinde kaldın.'):'Bir sonraki konumda kendini dene.';$('puzzleSolution').textContent='Örnek çözüm: '+lastSolution.map(moveText).join(' / ');$('puzzleShare').hidden=!stars}
}
$('puzzleOff').onclick=()=>pick('off');
$('puzzleHint').onclick=()=>{if(finished)return;hint=true;const s=P.solutions(p(),position,dice)[0];notice=s?.length?'İpucu: '+moveText(s[0]):'Bu hamlelerle hedefe ulaşılamıyor. Denemeyi sıfırlayabilirsin.';sound('click');store();render()};
$('puzzleReset').onclick=()=>{if(finished)return;attempts++;if(attempts>=3)finish(false);else{resetAttempt();sound('click');store();render()}};
$('puzzleReveal').onclick=()=>{if(!finished)finish(false)};
$('puzzleRetry').onclick=()=>{isDaily=false;attempts=0;hint=false;finished=false;stars=0;$('puzzleCopy').hidden=true;resetAttempt();render();sound('click')};
$('puzzleNext').onclick=()=>{index=(index+1)%P.P.length;isDaily=false;target=null;$('puzzleCopy').hidden=true;begin();sound('click')};
$('puzzleShare').onclick=async()=>{const url=new URL('/tavla-oyna/taktik.html',location.origin);url.searchParams.set('tahta',index);url.hash='hedef='+stars;const msg='Tavla taktiğini '+stars+' yıldızla çözdüm. Sen de aynı konumu dene! '+url.href;try{if(navigator.share){await navigator.share({text:msg});return}await navigator.clipboard.writeText(msg);$('puzzleCopy').textContent='Meydan okuma kopyalandı.'}catch{$('puzzleCopy').textContent=msg}$('puzzleCopy').hidden=false};
begin()
})();
