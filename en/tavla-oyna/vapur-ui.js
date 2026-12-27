'use strict';
(()=>{
const T=TAVLA,V=VAPUR,$=id=>document.getElementById(id),key='kuzgun-tavla-v3',oldKey='kuzgun-tavla-v1',pref='kuzgun-portal-preferences-v1';
const read=(k,f)=>{try{const x=JSON.parse(localStorage.getItem(k)||'null');return x&&typeof x==='object'&&!Array.isArray(x)?x:f}catch{return f}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const n=x=>Number.isInteger(x)&&x>=0?Math.min(999999,x):0;
const standard=()=>({games:0,wins:0,local:0,points:0});
const old=read(oldKey,{}),stored=read(key,{});
let stats={...standard(),...Object.fromEntries(Object.keys(standard()).map(k=>[k,n(stored.stats?.[k]??old.stats?.[k])]))};
const validDice=ds=>Array.isArray(ds)&&ds.length<=4&&ds.every(d=>Number.isInteger(d)&&d>=1&&d<=6);
const emptyDiceStats=()=>[{sum:0,count:0,doubles:0},{sum:0,count:0,doubles:0}];
function safe(raw){
 if(!raw||!T.valid(raw.pos)||!['solo','duo'].includes(raw.mode)||!['easy','normal','hard'].includes(raw.difficulty)||![0,1].includes(raw.turn)||!['opening','roll','play','hand','won'].includes(raw.phase)||!validDice(raw.dice)||!validDice(raw.base))return null;
 let ds=raw.base.slice();for(const d of raw.dice){if(!ds.includes(d))return null;ds=T.remove(ds,d)}
 const winner=raw.pos.off.includes(15);if(['hand','won'].includes(raw.phase)&&!winner)return null;if(winner&&!['play','hand','won'].includes(raw.phase))return null;
 const scores=Array.isArray(raw.scores)&&raw.scores.length===2?raw.scores.map(n):[0,0],goal=[1,3,5].includes(raw.goal)?raw.goal:1;
 const diceStats=Array.isArray(raw.diceStats)&&raw.diceStats.length===2?raw.diceStats.map(x=>({sum:n(x?.sum),count:n(x?.count),doubles:n(x?.doubles)})):emptyDiceStats();
 const undo=(Array.isArray(raw.undo)?raw.undo:[]).filter(x=>T.valid(x.pos)&&validDice(x.dice)).slice(-4);
 let review=raw.review&&T.valid(raw.review.before)&&T.valid(raw.review.after)?{before:raw.review.before,after:raw.review.after,from:raw.review.from,to:raw.review.to,side:raw.review.side,hit:!!raw.review.hit}:null;
 return {pos:T.copy(raw.pos),mode:raw.mode,difficulty:raw.difficulty,turn:raw.turn,phase:raw.phase,dice:raw.dice.slice(),base:raw.base.slice(),goal,scores,diceStats,undo,review,recorded:!!raw.recorded,hand:n(raw.hand)||1,roundWinner:[0,1].includes(raw.roundWinner)?raw.roundWinner:null,last:typeof raw.last==='string'?raw.last.slice(0,120):'',handPoints:n(raw.handPoints),mars:!!raw.mars}
}
let g=safe(stored.game);
if(!g&&stored.migrated!==true&&old.game){const z=old.game;if(z.phase!=='won')g=safe({...z,goal:1,scores:[0,0],diceStats:emptyDiceStats(),hand:1,review:null,recorded:false})}
let scene='menu',chosen=null,targets=[],modePick=g?.mode||'solo',goalPick=g?.goal||5,levelPick=g?.difficulty||'normal',timer=0,rolling=false,animating=false,botPlan=[],holdTimer=0,pointer=null,suppressClick=0,reviewVisible=false,lastQuote='',activeQuote='',audioTimer=0,rollAuto=true;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const phrases={start:['Order tea. We’ll be here a while.','Let’s finish before we dock.','No luck with the dice today.'],easy:['I just need one hit!','An opening? Here I come.','Got my eye on that checker.','Better hurry before my tea gets cold.'],normal:['I’ll block that point and wait.','Safety first.','Those dice made me think.','No rushing backgammon.'],hard:['That point will be hard to break.','Think about the next roll too.','I remember my back checkers.','Already blocked your way back.'],hit:['Whoa! Nearly spilled my tea.','One blot, one hit.','After me again?','I’ll catch up before we dock.'],made:['Solid block.','Tough to enter here.','Nice pair.'],lose:['We’ve docked. Tea’s on me.','You earned that win.','See you in the rematch.'],win:['I saw land first!','Again? Be ready this time.','Luck and skill both matter.'],pass:['All blocked. Turn passes.','No moves for that roll.'],undo:['Take your time.','You can undo your move.']};
function quote(group){const arr=phrases[group]||phrases.normal;let candidates=arr.filter(x=>x!==lastQuote),q=candidates[Math.floor(Math.random()*candidates.length)]||arr[0];lastQuote=q;activeQuote=q;$('quote').textContent=g?.mode==='duo'?'':q;}
const say=e=>window.Ses?.cal(e),loop=x=>window.Ses?.dongu(x),music=on=>window.KuzgunMusic?.setActive(on);
const save=()=>put(key,{game:g,stats,migrated:true});
if(g&&!stored.game)save();
const isBot=()=>g&&g.mode==='solo'&&g.turn===1&&g.phase!=='opening';
// Keep last-move text compatible with existing Turkish saves.
const savedName=p=>g?.mode==='duo'?(p?'Siyah':'Beyaz'):(p?'Kuzgo':'Sen');
function moveLabel(text){
 const labels={'Başlangıç zarı.':'Opening roll.','Pul kırıldı!':'Hit!','Bir pul toplandı.':'Checker borne off.','Son hamle geri alındı.':'Move undone.','Yeni el.':'New game.'};
 if(Object.hasOwn(labels,text))return labels[text];
 const name=text?.split(' ')[0];
 const player=({Sen:'You',Siyah:'Black',Beyaz:'White',Kuzgo:'Kuzgo'})[name];
 if(!player)return '';
 if(text.endsWith(' oynadı.'))return player+' moved '+text.split(' ')[1]+'.';
 if(text.endsWith(' çift attı!'))return player+' rolled doubles!';
 if(text.endsWith(' eli aldı.'))return player+' won the game.';
 if(text.endsWith(' zar atacak.'))return player==='You'?'You roll next.':player+' rolls next.';
 return player==='You'?'Your turn.':player+' to move.';
}
const who=p=>g?.mode==='duo'?(p?'Black':'White'):(p?'Kuzgo':'You');
function prefRead(){const p=read(pref,{});return {favorites:Array.isArray(p.favorites)?p.favorites:[],recent:Array.isArray(p.recent)?p.recent:[]}}
function favorite(){let p=prefRead(),on=p.favorites.includes('tavla');$('fav').textContent=on?'Remove favourite':'Favourite';$('fav').setAttribute('aria-pressed',String(on))}
$('fav').onclick=()=>{let p=prefRead();p.favorites=p.favorites.includes('tavla')?p.favorites.filter(x=>x!=='tavla'):[...p.favorites,'tavla'];put(pref,p);favorite();say('dokun')};
function recent(){let p=prefRead();p.recent=['tavla',...p.recent.filter(x=>x!=='tavla')].slice(0,8);put(pref,p)}
function clear(){clearTimeout(timer);timer=0;clearTimeout(holdTimer);holdTimer=0;pointer=null;botPlan=[]}
function ambience(){clearInterval(audioTimer);audioTimer=0;loop(null);let visible=!document.hidden,active=scene==='play'||scene==='menu';music(visible&&active);if(visible&&scene==='play'){loop('deniz');audioTimer=setInterval(()=>loop('deniz'),200)}}
function view(s){scene=s;document.body.dataset.scene=s;$('menu').hidden=s!=='menu';$('table').hidden=s!=='play';$('result').hidden=s!=='result';$('back').setAttribute('aria-label',s==='play'?'Pause':'Back to games');ambience();}
function newMatch(mode){window.HrafelGameSession?.restart();clear();rolling=animating=false;chosen=null;g={pos:T.fresh(),mode,difficulty:levelPick,turn:0,phase:'opening',dice:[],base:[],goal:goalPick,scores:[0,0],diceStats:emptyDiceStats(),undo:[],review:null,recorded:false,hand:1,roundWinner:null,last:'Başlangıç zarı.',mars:false,handPoints:0};recent();save();activeQuote='';view('play');quote('start');render();schedule();say('iskele')}
function resume(){if(!g)return;clear();chosen=null;rolling=animating=false;view(['won','hand'].includes(g.phase)?'result':'play');render();if(scene==='play')schedule()}
function menu(){clear();rolling=animating=false;chosen=null;view('menu');renderMenu();save()}
function setMenu(){for(const b of $('goal').querySelectorAll('[data-goal]'))b.setAttribute('aria-pressed',String(+b.dataset.goal===goalPick));for(const b of $('difficulty').querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',String(b.dataset.level===levelPick))}
function renderMenu(){const saveExists=g&&g.phase!=='won';$('start').hidden=!!saveExists;$('resume').hidden=!saveExists;$('newGame').hidden=!saveExists;$('duo').textContent='Two players';setMenu();favorite()}
function modal(title,body,yes=null){$('modalTitle').textContent=title;$('modalBody').textContent=body;$('modalYes').hidden=!yes;$('modalYes').textContent=yes||'Confirm';$('modal').returnValue='cancel';$('modal').showModal()}
let modalAction=null;
$('modal').addEventListener('close',()=>{const a=modalAction;modalAction=null;if($('modal').returnValue==='yes')a?.();else if(scene==='play')schedule()});
$('goal').onclick=e=>{const b=e.target.closest('[data-goal]');if(!b)return;goalPick=+b.dataset.goal;setMenu();say('dokun')};
$('difficulty').onclick=e=>{const b=e.target.closest('[data-level]');if(!b)return;levelPick=b.dataset.level;setMenu();say('dokun')};
$('start').onclick=()=>newMatch('solo');$('resume').onclick=resume;
function confirmNew(m){if(g&&g.phase!=='won'){modalAction=()=>newMatch(m);modal('New match?','This replaces your unfinished game. Completed results stay saved.','New match')}else newMatch(m)}
$('newGame').onclick=()=>confirmNew('solo');$('duo').onclick=()=>confirmNew('duo');
$('records').onclick=()=>modal('Records',`Solo: ${stats.games.toLocaleString('en-GB')} matches · ${stats.wins.toLocaleString('en-GB')} wins. Two players: ${stats.local.toLocaleString('en-GB')} matches. Older results are safe.`);
$('rules').onclick=()=>{$('rulesDialog').showModal();say('dokun')};
function roll(){
 if(scene!=='play'||!g||rolling||animating||!['opening','roll'].includes(g.phase)||document.hidden)return;
 clearTimeout(timer);timer=0;rolling=true;chosen=null;botPlan=[];
 let pair;if(g.phase==='opening'){let o=T.opening();g.turn=o.turn;pair=o.dice;g.diceStats[0].sum+=pair[0];g.diceStats[0].count++;g.diceStats[1].sum+=pair[1];g.diceStats[1].count++;g.base=pair.slice()}
 else{pair=T.roll();g.base=T.expand(...pair);let ds=g.diceStats[g.turn];ds.sum+=pair[0]+pair[1];ds.count+=2;if(pair[0]===pair[1])ds.doubles++}
 // Persist the actual unbiased roll immediately; reload cannot reroll it.
 g.dice=g.base.slice();g.undo=[];g.phase='play';g.last=savedName(g.turn)+(g.base.length===4?' çift attı!':' oynuyor.');save();render();$('diceArea').classList.add('rolling');say('zar');
 timer=setTimeout(()=>{rolling=false;$('diceArea').classList.remove('rolling');say('zarDur');render();schedule()},reduce?40:500)
}
function posButton(pt,p=g.turn){return pt==='off'?$('off'+p):pt==='bar'?$ ('bar'+p):$('pt'+pt)}
const pipCells={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function checker(p){let e=document.createElement('span');e.className='checker '+(p?'black':'white');e.setAttribute('aria-hidden','true');return e}
function makeBoard(){const b=$('board');for(let r=0;r<2;r++)for(let slot=0;slot<13;slot++){
  const e=document.createElement('button');e.type='button';e.style.gridRow=String(r+1);e.style.gridColumn=String(slot+1);
  if(slot===6){const p=r?0:1;e.className='bar'+(r?' bottom':'');e.id='bar'+p;e.dataset.bar=p}
  else{const col=slot>6?slot-1:slot,pt=r?12-col:13+col;e.className='point'+((col+r)%2?' teal':'')+(r?' bottom':'');e.id='pt'+pt;e.dataset.point=pt}
  b.append(e)
 }}
makeBoard();
function source(e){if(e.dataset.point)return +e.dataset.point;if(e.dataset.bar!==undefined&&+e.dataset.bar===g?.turn)return 'bar';if(e.dataset.off!==undefined&&+e.dataset.off===g?.turn)return 'off';return null}
function renderBoard(){
 const legal=g&&scene==='play'&&g.phase==='play'&&!isBot()&&!rolling?T.legal(g.pos,g.turn,g.dice):[];
 const src=new Set(legal.map(x=>x.from)),dest=new Map(targets.map(x=>[x.to,x.seq.length]));
 for(const e of $('board').children){
  e.replaceChildren();const pt=source(e),isBar=e.dataset.bar!==undefined,isPoint=e.dataset.point!==undefined;
  let c=0,p=0;
  if(isBar){p=+e.dataset.bar;c=g.pos.bar[p]}else{const val=g.pos.board[+e.dataset.point-1];p=val<0?1:0;c=Math.abs(val)}
  e.classList.toggle('source',src.has(pt));e.classList.toggle('selected',chosen!==null&&pt===chosen);e.classList.toggle('dest',chosen!==null&&dest.has(pt));e.classList.toggle('chain',(dest.get(pt)||0)>1);
  if(isPoint){let num=document.createElement('b');num.className='num';num.textContent=e.dataset.point;e.append(num)}
  for(let i=0;i<Math.min(c,5);i++)e.append(checker(p));if(c>5){let count=document.createElement('b');count.className='count';count.textContent=c;e.append(count)}
  e.setAttribute('aria-label',(isBar?who(p)+' on the bar':'Point '+e.dataset.point)+' · '+c+' '+(c?who(p)+' checkers':'empty')+(src.has(pt)?' · playable':'')+(dest.has(pt)?' · target'+(dest.get(pt)>1?', two dice':''):''))
 }
 for(const p of [0,1]){let e=$('off'+p);e.querySelector('b').textContent=g.pos.off[p];e.classList.toggle('dest',p===g.turn&&chosen!==null&&dest.has('off'));e.setAttribute('aria-label',who(p)+' borne off · '+g.pos.off[p]+' checkers'+(dest.has('off')?', target':''))}
}
function renderDice(){const box=$('dice');box.replaceChildren();let ds=g.dice.slice(),base=g.base.length?g.base:[1,1];for(let d of base){let el=document.createElement('span'),idx=ds.indexOf(d);el.className='die'+(g.base.length&&idx<0?' used':'');if(idx>=0)ds.splice(idx,1);el.setAttribute('aria-label','Die '+d+(idx<0&&g.base.length?' used':''));for(let i=0;i<9;i++){let dot=document.createElement('i');if(g.base.length&&pipCells[d].includes(i))dot.className='pip';el.append(dot)}box.append(el)}}
function render(){
 if(scene==='menu'){renderMenu();return}if(scene==='result'){renderResult();return}if(!g)return;
 const legal=g.phase==='play'&&!rolling?T.legal(g.pos,g.turn,g.dice):[],bot=isBot(),ready=['roll','opening'].includes(g.phase);
 if(chosen!==null&&!legal.some(x=>x.from===chosen)){chosen=null;targets=[]}
 if(chosen!==null)targets=V.targets(g.pos,g.turn,g.dice,chosen);else targets=[];
 $('whiteName').textContent=who(0);$('blackName').textContent=who(1);$('score0').textContent=g.scores[0];$('score1').textContent=g.scores[1];
 const progress=Math.min(1,Math.max(...g.scores)/g.goal);$('steps').replaceChildren();for(let i=0;i<g.goal;i++){let v=document.createElement('i');if(i<Math.max(...g.scores))v.className='on';$('steps').append(v)}
 $('kiyi').setAttribute('transform',`translate(${-32*progress} ${-55*progress}) scale(${1+.24*progress})`);$('aksam').setAttribute('opacity',String(progress*.35));
 $('quote').textContent=g.mode==='duo'?'':activeQuote;$('logHand').textContent='Game '+g.hand+' · '+who(0)+' / '+who(1);$('logDice').textContent='Dice total: '+g.diceStats[0].sum+' – '+g.diceStats[1].sum+' · Doubles: '+g.diceStats[0].doubles+' – '+g.diceStats[1].doubles;$('logMove').textContent=moveLabel(g.last)||'We’re off!';
 $('pip').textContent=T.pip(g.pos,0)+' · '+T.pip(g.pos,1);
 $('turnText').textContent=rolling?'Rolling…':g.phase==='opening'?'Opening roll':g.phase==='roll'?(bot?'Kuzgo is rolling':who(g.turn)+' to roll'):bot?'Kuzgo is thinking':who(g.turn)+' to move';
 $('notice').textContent=rolling?'':chosen!==null?`${targets.length} targets · diamonds use both dice`:g.phase==='play'&&!legal.length?(g.dice.length?'No moves. Turn passes.':'Turn over. Undo within 2 seconds.'):(moveLabel(g.last)||'Tap a checker, then a lit point.');
 $('roll').disabled=!ready||bot||rolling||animating;$('undo').disabled=bot||rolling||animating||!g.undo.length||g.phase!=='play';$('riskToggle').hidden=!targets.some(x=>typeof x.to==='number'&&Math.abs(x.pos.board[x.to-1])===1);
 $('next').textContent=ready?'Roll dice':!legal.length?'Pass turn':'Your turn';$('next').disabled=bot||rolling||animating||(!ready&&!!legal.length);
 renderBoard();renderDice();
}
function animateMove(from,to,p,hit,done){
 if(reduce){done();return}
 const a=posButton(from,p)?.getBoundingClientRect(),b=posButton(to,p)?.getBoundingClientRect();if(!a||!b){done();return}
 const fromEl=posButton(from,p),endEl=posButton(to,p),old=fromEl?.querySelector('.checker:last-of-type'),land=endEl?.querySelector('.checker:not(.fly):last-of-type');
 let r=old?.getBoundingClientRect()||a;const size=Math.min(31,Math.max(18,a.width-1)),y1=old?r.y:a.y+(a.height-size)/2,y2=land?land.getBoundingClientRect().y:b.y+(b.height-size)/2;
 const fly=checker(p);fly.classList.add('fly');Object.assign(fly.style,{left:(a.left+a.width/2-size/2)+'px',top:y1+'px',width:size+'px',height:size+'px'});document.body.append(fly);requestAnimationFrame(()=>{fly.style.transform=`translate(${b.left+b.width/2-a.left-a.width/2}px,${y2-y1}px)`});setTimeout(()=>{fly.remove();done()},155)
}
function applyPath(path,bot=false){
 if(!g||scene!=='play'||g.phase!=='play'||rolling||animating||(!bot&&isBot())||!path?.length)return;
 // Verify each actual move under original mandatory-dice rules.
 let pos=T.copy(g.pos),ds=g.dice.slice();for(const m of path){if(!T.legal(pos,g.turn,ds).some(z=>z.from===m.from&&z.to===m.to&&z.die===m.die))return;pos=T.apply(pos,g.turn,m);ds=T.remove(ds,m.die)}
 clearTimeout(timer);timer=0;chosen=null;targets=[];animating=true;g.undo.push({pos:T.copy(g.pos),dice:g.dice.slice(),last:g.last,review:g.review});g.undo=g.undo.slice(-4);
 const p=g.turn,originalGame=g;
 function step(i){
  if(g!==originalGame){animating=false;return}
  if(i>=path.length){animating=false;save();render();schedule();return}
  const m=path[i],before=T.copy(g.pos),after=T.apply(before,p,m);
  if(m.hit)animateMove(m.to,'bar',1-p,true,()=>{});
  animateMove(m.from,m.to,p,m.hit,()=>{
   if(g!==originalGame)return;
   g.pos=after;g.dice=T.remove(g.dice,m.die);g.last=m.hit?'Pul kırıldı!':m.to==='off'?'Bir pul toplandı.':savedName(p)+' '+m.die+' oynadı.';
   if(m.hit||!g.review)g.review={before,after:T.copy(after),from:m.from,to:m.to,side:p,hit:m.hit};
   if(m.hit){say('kir');$('cay').classList.remove('spill');void $('cay').getBoundingClientRect();$('cay').classList.add('spill');quote('hit');$('kuzgo').classList.add('reacts');setTimeout(()=>$('kuzgo').classList.remove('reacts'),450)}
   else if(m.to==='off')say('topla');else if(Math.abs(after.board[m.to-1])===2){say('kapi');quote('made');$('board').classList.add('flash');setTimeout(()=>$('board').classList.remove('flash'),350)}else say('pul');
   save();render();step(i+1)
  })
 }step(0)
}
function endTurn(){
 if(!g||scene!=='play'||rolling||animating||g.phase!=='play'||T.legal(g.pos,g.turn,g.dice).length)return;
 clearTimeout(timer);timer=0;if(g.pos.off[g.turn]===15){finishHand();return}
 if(g.dice.length){say('pas');quote('pass')}
 g.turn=T.other(g.turn);g.phase='roll';g.dice=[];g.base=[];g.undo=[];chosen=null;targets=[];botPlan=[];g.last=savedName(g.turn)+' zar atacak.';save();render();schedule()
}
function undo(){
 if(!g||scene!=='play'||rolling||animating||isBot()||g.phase!=='play'||!g.undo.length)return;
 clearTimeout(timer);timer=0;let x=g.undo.pop();g.pos=T.copy(x.pos);g.dice=x.dice.slice();g.last='Son hamle geri alındı.';g.review=x.review||null;chosen=null;targets=[];quote('undo');say('geri');save();render();schedule()
}
function finishHand(){
 if(!g||g.phase!=='play'||!g.pos.off.includes(15))return;
 let winner=g.pos.off.indexOf(15),r=T.result(g.pos,winner);g.scores[winner]+=r.points;g.roundWinner=winner;g.handPoints=r.points;g.mars=r.mars;g.phase=g.scores[winner]>=g.goal?'won':'hand';g.undo=[];g.dice=[];g.last=savedName(winner)+' eli aldı.';
 if(g.phase==='won'&&!g.recorded){if(g.mode==='duo')stats.local++;else{stats.games++;if(winner===0){stats.wins++;stats.points+=g.scores[0]}}g.recorded=true}
 save();clear();view('result');render();if(g.mars)say('mars');else say(winner===0||g.mode==='duo'?'kazan':'kaybet')
}
function nextHand(){if(!g||g.phase!=='hand')return;g.pos=T.fresh();g.phase='opening';g.dice=[];g.base=[];g.turn=0;g.undo=[];g.hand++;g.review=null;g.last='Yeni el.';g.mars=false;g.handPoints=0;chosen=null;targets=[];save();view('play');quote('start');render();schedule();say('iskele')}
function schedule(){
 clearTimeout(timer);timer=0;if(scene!=='play'||!g||document.hidden||rolling||animating||$('modal').open)return;
 if(['opening','roll'].includes(g.phase)){timer=setTimeout(roll,reduce?65:480);return}
 if(g.phase!=='play')return;
 let legal=T.legal(g.pos,g.turn,g.dice);if(!legal.length){timer=setTimeout(endTurn,isBot()?(reduce?30:240):(reduce?2000:2000));return}
 if(isBot()){timer=setTimeout(()=>{
  const turn=V.bestTurn(g.pos,g.turn,g.dice,g.difficulty);
  if(turn?.seq.length){quote(g.difficulty);applyPath(turn.seq,true)}else endTurn()
 },reduce?40:380)}
}
function select(pt){
 if(scene!=='play'||!g||rolling||animating||isBot()||g.phase!=='play'||pt===null)return;
 const legal=T.legal(g.pos,g.turn,g.dice);
 if(chosen!==null&&pt!==chosen){let t=targets.find(x=>x.to===pt);if(t){applyPath(t.seq);return}}
 if(pt===chosen){chosen=null;targets=[];render();return}
 if(legal.some(x=>x.from===pt)){chosen=pt;targets=V.targets(g.pos,g.turn,g.dice,pt);say('sec');render();if(targets.length===1) $('notice').textContent='One target. Tap or drag.'}
}
function inspectRisk(pt){const t=targets.find(x=>x.to===pt);if(!t||typeof pt!=='number'||Math.abs(t.pos.board[pt-1])!==1){$('notice').textContent='Safe from hits here.';return}const count=V.risk(t.pos,g.turn,pt);$('notice').textContent=`Risk out of 36: ${count} · possible opposing rolls.`;say('dokun')}
function elemAt(x,y){return document.elementFromPoint(x,y)?.closest('#board button,.offtray button')}
function pointerDown(e){let el=e.target.closest('#board button,.offtray button');if(!el||!g||scene!=='play'||rolling||animating||isBot())return;
 let pt=source(el);if(pt===null)return;pointer={id:e.pointerId,pt,x:e.clientX,y:e.clientY,drag:false,held:false};let candidate=chosen!==null&&targets.find(t=>t.to===pt);
 if(candidate&&typeof pt==='number')holdTimer=setTimeout(()=>{if(pointer){pointer.held=true;inspectRisk(pt)}},480);
}
function pointerMove(e){if(!pointer||e.pointerId!==pointer.id)return;
 if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>9&&!pointer.drag){clearTimeout(holdTimer);let legal=T.legal(g.pos,g.turn,g.dice);if(legal.some(x=>x.from===pointer.pt)){pointer.drag=true;say('sec');chosen=pointer.pt;targets=V.targets(g.pos,g.turn,g.dice,chosen);render()}}
}
function pointerUp(e){if(!pointer||e.pointerId!==pointer.id)return;let x=pointer;pointer=null;clearTimeout(holdTimer);holdTimer=0;suppressClick=Date.now()+500;
 if(x.held)return;if(x.drag){let el=elemAt(e.clientX,e.clientY),pt=el?source(el):null,move=targets.find(t=>t.to===pt);if(move)applyPath(move.seq);else render()}else select(x.pt)
}
$('table').addEventListener('pointerdown',pointerDown);window.addEventListener('pointermove',pointerMove);window.addEventListener('pointerup',pointerUp);window.addEventListener('pointercancel',e=>{if(pointer?.id===e.pointerId){pointer=null;clearTimeout(holdTimer)}});$('table').addEventListener('click',e=>{let el=e.target.closest('#board button,.offtray button');if(el&&Date.now()>suppressClick)select(source(el))});
$('riskToggle').onclick=()=>{let x=targets.find(t=>typeof t.to==='number'&&Math.abs(t.pos.board[t.to-1])===1);if(x)inspectRisk(x.to)};
$('next').onclick=()=>['opening','roll'].includes(g?.phase)?roll():endTurn();let swipeId=null;$('roll').addEventListener('pointerdown',e=>{e.preventDefault();if(!$('roll').disabled){clearTimeout(timer);timer=0;swipeId=e.pointerId;try{$('roll').setPointerCapture(e.pointerId)}catch{}}});$('roll').addEventListener('pointerup',e=>{if(e.pointerId===swipeId){swipeId=null;roll()}});$('roll').addEventListener('pointercancel',()=>{swipeId=null;schedule()});$('roll').addEventListener('click',()=>{if(!$('roll').disabled)roll()});$('undo').onclick=undo;
function pause(){clear();if(scene==='play'){if(animating||rolling)return;clearInterval(audioTimer);audioTimer=0;modalAction=menu;modal('Pause','Game saved. Close to resume or return to the menu.','Back to menu');music(false);loop(null)}}
$('pause').onclick=pause;$('back').onclick=()=>scene==='play'?pause():location.assign('/en/');
const shareText=()=>`Classic Backgammon · ${who(0)} ${g.scores[0]} – ${g.scores[1]} ${who(1)}\nKuzgun Games: https://kuzgungames.com.tr/en/tavla-oyna/`;
$('share').onclick=async()=>{let text=shareText();try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);$('share').textContent='Copied'}}catch{}};
$('endMenu').onclick=menu;$('again').onclick=()=>g.phase==='hand'?nextHand():newMatch(g.mode);
function miniReview(r){const box=document.createElement('div');box.className='mini-review';for(const [name,pos,mark] of [['Before',r.before,r.from],['After',r.after,r.to]]){let card=document.createElement('div'),head=document.createElement('b'),board=document.createElement('div');head.textContent=name;board.className='mini-board';for(let i=0;i<24;i++){const pt=i<12?13+i:24-i,v=pos.board[pt-1];let ptEl=document.createElement('span');ptEl.className=(pt===mark?'marked ':'')+(v<0?'dark':'light');ptEl.textContent=v?String(Math.abs(v)):'·';ptEl.title=pt+' point';board.append(ptEl)}card.append(head,board);box.append(card)}return box}
$('review').onclick=()=>{reviewVisible=!reviewVisible;$('reviewText').hidden=!reviewVisible;if(reviewVisible&&g.review){let r=g.review;const from=r.from==='bar'?'the bar':'point '+r.from;
 const to=r.to==='off'?'the bear-off tray':'point '+r.to;
 $('reviewText').textContent=who(r.side)+' moved from '+from+' to '+to+(r.hit?' and hit a blot. Two checkers secure a point.':'. Moving closer to home makes the next roll easier.')}};
$('review').addEventListener('click',()=>{if(reviewVisible&&g.review){let p=$('reviewText');p.append(miniReview(g.review))}});
function renderResult(){
 const won=g.phase==='won',p=g.roundWinner??(g.pos.off[0]===15?0:1);$('arrival').textContent=won?'FERRY DOCKED':'GAME '+g.hand;$('outcome').textContent=won?(p===0||g.mode==='duo'?(who(p)==='You'?'You win!':who(p)+' wins!'):'Kuzgo wins!'):who(p)+' won the game!';
 $('resultDesc').textContent=(g.mars?'Gammon · 2 points':'Single · 1 point')+(won?' · Across the bay':' · Ready for the next game');$('resultNames').textContent=who(0)+' – '+who(1);$('scoreFinal').textContent=g.scores[0]+' – '+g.scores[1];let [a,b]=g.diceStats;$('totalStats').textContent=`You/White: ${a.sum} total (${a.count} dice), ${a.doubles} doubles · ${who(1)}: ${b.sum} total (${b.count} dice), ${b.doubles} doubles`;
 $('review').hidden=!g.review;$('reviewText').hidden=true;reviewVisible=false;$('again').textContent=won?'Play again':'Next game';$('share').textContent='Share';
 const art=$('result').querySelector('.finish-art');if(!art.querySelector('svg')){let v=$('menu').querySelector('.iskele').cloneNode(true);v.querySelector('#iskeleG').id='iskeleGResult';for(const e of v.querySelectorAll('[fill]'))if(e.getAttribute('fill')==='url(#iskeleG)')e.setAttribute('fill','url(#iskeleGResult)');art.append(v)}art.classList.toggle('dock',won);art.classList.toggle('mars',g.mars);const v=art.querySelector('svg');let gull=v.querySelector('.result-gulls');if(!gull){gull=document.createElementNS('http://www.w3.org/2000/svg','path');gull.setAttribute('class','result-gulls');gull.setAttribute('d','M100 81q8-9 16 0 8-9 16 0M242 59q8-9 16 0 8-9 16 0M300 99q7-7 14 0 7-7 14 0');gull.setAttribute('fill','none');gull.setAttribute('stroke','#284852');gull.setAttribute('stroke-width','3');gull.setAttribute('stroke-linecap','round');v.append(gull)}gull.style.display=g.mars?'':'none';
}
$('modal').addEventListener('close',()=>{if(scene==='play')ambience()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);timer=0;clearInterval(audioTimer);audioTimer=0;loop(null);music(false);if(rolling){rolling=false;$('diceArea').classList.remove('rolling')}if(pointer)pointer=null}else{if(scene==='play'&&!$('modal').open){ambience();render();schedule()}else if(scene==='menu')ambience()}});
window.addEventListener('pagehide',()=>{clear();loop(null);music(false)});
window.addEventListener('storage',e=>{if(e.key!==key)return;const z=read(key,{});g=safe(z.game);stats={...standard(),...z.stats};menu()});
favorite();view('menu');renderMenu();

// Optional analytics uses the actual game state; no game rules or stored records changed.
window.HrafelGameSession?.watch(()=>({phase:(scene==='result'?'result':scene==='play'?(!!$('modal').open?'pause':'play'):'menu'),mode:(g?.mode==='daily'||g?.mode==='gun'?'daily':g?.mode==='duo'?'duo':g?.mode==='duel'?'duel':g?.mode==='solo'?'solo':g?.mode==='challenge'?'challenge':g?.mode==='practice'?'practice':g?.mode==='level'?'level':'standard'),active:!!g&&!['won','hand'].includes(g.phase),stage:g?.hand??1,turnBased:true}));
})();
