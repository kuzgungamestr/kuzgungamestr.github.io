'use strict';
(()=>{
const M=MATCH,$=id=>document.getElementById(id),canvas=$('pitch'),ctx=canvas.getContext('2d'),prefsKey='kuzgun-portal-preferences-v1',recordKey='kuzgun-mahalle-maci-v1';
const cupKey='kuzgun-mahalle-cup-v1';
const color=['#d35d50','#478fc4'],dark=['#803532','#245775'],light=['#f49a75','#86d1ef'];
const sound=(e,after=false)=>window.KuzgunSound?.play(e,after);
function get(k,f){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:f}catch{return f}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
function getRecords(){const r=get(recordKey,{});return {matches:Math.max(0,Number(r.matches)||0),wins:Math.max(0,Number(r.wins)||0),local:Math.max(0,Number(r.local)||0)}}
function cupRecords(){const r=get(cupKey,{});return {matches:Math.max(0,Number(r.matches)||0),wins:Math.max(0,Number(r.wins)||0),local:Math.max(0,Number(r.local)||0)}}
function records(){const r=getRecords();$('matches').textContent=r.matches;$('wins').textContent=r.wins;$('localMatches').textContent=r.local;const c=cupRecords();$('cupCount').textContent=c.matches;$('cupWins').textContent=c.wins;$('cupLocal').textContent=c.local}
function favorite(){const p=get(prefsKey,{}),f=Array.isArray(p.favorites)&&p.favorites.includes('mahalle');$('fav').setAttribute('aria-pressed',String(f));$('fav').setAttribute('aria-label',f?'Favorilerden çıkar':'Favorilere ekle');$('fav').textContent=f?'♥':'♡'}
$('fav').onclick=()=>{const p=get(prefsKey,{});p.favorites=Array.isArray(p.favorites)?p.favorites:[];p.recent=Array.isArray(p.recent)?p.recent:[];p.favorites=p.favorites.includes('mahalle')?p.favorites.filter(x=>x!=='mahalle'):[...p.favorites,'mahalle'];put(prefsKey,p);favorite();sound('click')};
function played(){const p=get(prefsKey,{});p.favorites=Array.isArray(p.favorites)?p.favorites:[];p.recent=['mahalle',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='mahalle')].slice(0,8);put(prefsKey,p)}
const W=M.W,H=M.H;
const field=document.createElement('canvas');field.width=640;field.height=1000;const f=field.getContext('2d');f.scale(2,2);
function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
function line(c,x1,y1,x2,y2,fill,width=1){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=fill;c.lineWidth=width;c.stroke()}
function circle(c,x,y,r,fill,stroke=null,width=1){c.beginPath();c.arc(x,y,r,0,2*Math.PI);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function backdrop(){
 rect(f,0,0,W,H,'#374e49');rect(f,0,0,W,24,'#b7a183');rect(f,0,476,W,24,'#b79c7b');rect(f,0,24,19,452,'#655d4f');rect(f,301,24,19,452,'#655d4f');
 // A painted concrete courtyard, worn chalk, curb, goal nets and building details.
 rect(f,19,24,282,452,'#4f7166');for(let i=0;i<10;i++){rect(f,19,24+i*45.2,282,45.2,i%2===0?'#54796b':'#4d7065')}
 for(let i=0;i<700;i++){const x=22+(i*73%276),y=27+(i*139%446);rect(f,x,y,1+(i%3===0?1:0),1,i%3===0?'#698578':'#456b5e')}
 f.strokeStyle='#d4c8a0';f.lineWidth=1.6;f.strokeRect(20,25,280,450);line(f,19,250,301,250,'#d4c8a0',1.5);circle(f,160,250,42,null,'#d4c8a0',1.6);circle(f,160,250,2,'#e2d0a5');
 for(const top of [true,false]){let y=top?25:418;f.strokeRect(77,y,166,57);f.strokeRect(108,top?25:451,104,24);circle(f,160,top?71:429,1.8,'#d4c8a0');let base=top?4:476;rect(f,102,base,116,20,'#263e3a');for(let i=0;i<=14;i++)line(f,102+i*8.3,base,102+i*8.3,base+20,'#9db4a0',.6);for(let i=0;i<4;i++)line(f,102,base+i*6,218,base+i*6,'#9db4a0',.6);line(f,102,base,218,base,'#e4d0a4',3);circle(f,102,top?24:476,3,'#ede3cb');circle(f,218,top?24:476,3,'#ede3cb')}
 for(let y=29;y<476;y+=22){rect(f,3,y,8,12,'#4a4a45');rect(f,309,y,8,12,'#4a4a45');line(f,0,y+17,19,y+17,'#8b7c66',1);line(f,301,y+17,320,y+17,'#8b7c66',1)}
 for(let y=35;y<474;y+=36){rect(f,15,y,4,19,'#d5c29b');rect(f,301,y,4,19,'#d5c29b')}
 f.save();f.translate(11,243);f.rotate(-Math.PI/2);f.fillStyle='#e5c396';f.font='bold 8px monospace';f.textAlign='center';f.fillText('MAHALLE SAHASI',0,0);f.restore();
 f.save();f.translate(310,252);f.rotate(Math.PI/2);f.fillStyle='#e5c396';f.font='bold 7px monospace';f.textAlign='center';f.fillText('KUZGUN OYUN',0,0);f.restore();
 // Apartment silhouettes, terracotta curb and two small painted fan flags.
 rect(f,3,3,88,17,'#937a5e');rect(f,229,3,88,17,'#937a5e');rect(f,3,480,88,17,'#94785d');rect(f,229,480,88,17,'#94785d');for(const y of [7,484])for(let x=9;x<85;x+=12){rect(f,x,y,8,9,'#273e3d');rect(f,240+x-9,y,8,9,'#273e3d')}
}backdrop();
let s=M.fresh(),intro=true,last=0,acc=0,saved=false,trail=[],screen='menu',lastMode='solo',lastDiff='normal',selectedMode='solo',selectedFormat='match',lastFormat='match',cup=M.freshCup();
const controls=MatchFeel.create(W,H,M.MID),motion=matchMedia('(prefers-reduced-motion: reduce)');let effects=[],scorer=null,goalAge=0,previousCue=null,angles=[Math.PI/2,-Math.PI/2],lastTrailAge=-1,lastWallCue=-Infinity;
function clearInputs(){for(const id of controls.clear())try{if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)}catch{}}
function resetFeel(){effects=[];trail=[];scorer=null;goalAge=0;previousCue=null;angles=[Math.PI/2,-Math.PI/2];lastTrailAge=-1;lastWallCue=-Infinity;window.KuzgunSound?.clear();for(const e of document.querySelectorAll('.team'))e.classList.remove('scored')}
function setScreen(kind){window.KuzgunMusic?.setActive(kind==='play',kind!=='play'&&kind!=='pause');screen=kind;document.body.dataset.screen=kind;$('menuView').hidden=kind!=='menu';$('matchView').hidden=kind==='menu';if(scrollY)window.scrollTo(0,0)}
function selectFormat(format,quiet=false){selectedFormat=format;$('regularFormat').setAttribute('aria-pressed',String(format==='match'));$('cupFormat').setAttribute('aria-pressed',String(format==='cup'));$('ruleSeconds').textContent=format==='cup'?'30':'90';$('ruleGoals').textContent=format==='cup'?'3':'5';$('playStart').textContent=format==='cup'?'KUPAYA BAŞLA ▶':'MAÇA BAŞLA ▶';if(!quiet)sound('click')}
function selectMode(mode){selectedMode=mode;$('solo').setAttribute('aria-pressed',String(mode==='solo'));$('duo').setAttribute('aria-pressed',String(mode==='duo'));$('difficultyRow').hidden=mode!=='solo';$('modeHint').textContent=mode==='solo'?'Bilgisayara karşı':'Aynı cihazda iki oyuncu';sound('click')}
function showOverlay(kind){setScreen(kind);$('overlay').hidden=false;$('resultControls').hidden=kind!=='result';$('pauseControls').hidden=kind!=='pause';if(kind==='pause'){$('overTag').textContent='DEVRE ARASI';$('overTitle').textContent='Maç durdu.';$('overText').textContent='Hazır olduğunda kaldığın yerden devam et.';$('resume').focus({preventScroll:true})}}
function start(mode=selectedMode,difficulty=$('difficulty').value,format=selectedFormat,continuing=false){lastMode=mode;lastDiff=difficulty;lastFormat=format;if(!continuing)cup=M.freshCup();s=M.fresh(mode,difficulty,format);$('matchBrand').textContent=format==='cup'?'KUPA · MAÇ '+(cup.rounds.length+1)+'/3':'MAHALLE MAÇI';$('scoreRule').textContent=format==='cup'?'SERİ '+cup.wins.join('–')+' · 3 GOL':'5 GOL';$('sharePanel').hidden=true;$('shareStatus').textContent='';intro=false;saved=false;setScreen('play');clearInputs();resetFeel();$('overlay').hidden=true;$('pause').disabled=false;$('pause').textContent='Ⅱ Mola';$('redName').textContent=mode==='solo'?'RAKİP':'KIRMIZI';$('instruction').textContent=mode==='solo'?'Mavi: sürükle / yön tuşları':'Üst ve alt yarıya dokunup sürükle';played();sound('start');last=0;acc=0;hud()}
function menu(){intro=true;s=M.fresh(lastMode,lastDiff);clearInputs();resetFeel();$('pause').disabled=true;$('toast').hidden=true;$('overlay').hidden=true;$('redName').textContent='KIRMIZI';$('instruction').textContent='Mavi: ↑ ↓ ← → · Kırmızı: W A S D';setScreen('menu');selectMode(lastMode);selectFormat(lastFormat,true);$('difficulty').value=lastDiff;hud();$('playStart').focus({preventScroll:true})}
function pause(){if(intro||s.phase==='over'||s.paused)return;s.paused=true;clearInputs();window.KuzgunSound?.clear();previousCue=null;$('pause').textContent='▶ Devam';$('toast').hidden=true;showOverlay('pause');hud()}
function resume(){if(!s.paused)return;s.paused=false;clearInputs();last=0;acc=0;setScreen('play');$('overlay').hidden=true;$('pause').textContent='Ⅱ Mola';hud()}
function finish(){
 if(saved)return;saved=true;clearInputs();$('pause').disabled=true;$('toast').hidden=true;
 const isCup=s.format==='cup';let winner=null;
 if(isCup){cup=M.cupResult(cup,s);$('scoreRule').textContent='SERİ '+cup.wins.join('–')+' · 3 GOL';winner=M.cupWinner(cup);if(winner!==null){const r=cupRecords();if(s.mode==='solo'){r.matches++;if(winner===1)r.wins++}else r.local++;put(cupKey,r)}}
 else{const r=getRecords();if(s.mode==='solo'){r.matches++;if(s.winner===1)r.wins++}else r.local++;put(recordKey,r)}
 records();showOverlay('result');$('overTag').textContent=isCup?'SOKAK KUPASI / '+(winner===null?'MAÇ '+cup.rounds.length:'FİNAL'):'MAHALLE MAÇI / SONUÇ';
 const champion=isCup&&winner!==null?winner:s.winner;
 $('overTitle').textContent=isCup&&winner!==null?(s.mode==='solo'?(champion===1?'Kupa senin!':'Rakip kupayı aldı.'):(champion===0?'Kupa kırmızının!':'Kupa mavinin!')):(s.mode==='solo'?(s.winner===1?'Maçı kazandın!':'Rakip kazandı.'):(s.winner===0?'Kırmızı kazandı!':'Mavi kazandı!'));
 $('resultRed').textContent=s.score[0];$('resultBlue').textContent=s.score[1];$('resultRedLabel').textContent=s.mode==='solo'?'RAKİP':'KIRMIZI';$('overText').textContent=isCup?(winner===null?'İki galibiyete ulaşan kupayı alır.':'Kupa tamamlandı.'):(s.overtime?'Altın gol.':'Maç tamamlandı.');
 $('cupSeries').hidden=!isCup;$('cupScore').textContent='Seri '+cup.wins.join(' – ');$('cupRounds').textContent=cup.rounds.map(r=>r.score.join(':')).join('  ·  ');
 $('again').textContent=isCup?(winner===null?'Sıradaki maç ▶':'Kupa rövanşı'):'Rövanş';$('shareResult').textContent=isCup&&winner===null?'Maçı paylaş':'Sonucu paylaş';$('sharePanel').hidden=true;
 const done=s;queueMicrotask(()=>{if(s===done&&screen==='result')sound('win',true)});$('again').focus({preventScroll:true});
}
function shareText(){
 const isCup=s.format==='cup',done=isCup&&M.cupWinner(cup)!==null;
 const score=s.score.join('–'),opponent=s.mode==='solo'?'Rakip':'Kırmızı',link='https://kuzgungames.com.tr/iki-kisilik-futbol/'+(isCup?'#kupa':'');
 const mode=s.mode==='solo'?'Tek kişi · '+({easy:'Kolay',normal:'Normal',hard:'Zor'}[s.difficulty]):'Aynı cihazda iki kişi';
 return 'Mahalle Maçı | '+(done?'Sokak Kupası: '+opponent+' '+cup.wins[0]+'–'+cup.wins[1]+' Mavi. Maçlar: '+cup.rounds.map(r=>r.score.join('–')).join(', '):opponent+' '+score+' Mavi'+(isCup?' · Kupa maçı '+cup.rounds.length:''))+'. '+mode+'. Rövanşa var mısın? '+link
}
$('shareResult').onclick=()=>{$('sharePanel').hidden=false;$('shareText').value=shareText();$('shareStatus').textContent='';$('shareText').focus({preventScroll:true});$('shareText').select()};
$('copyResult').onclick=async()=>{try{await navigator.clipboard.writeText($('shareText').value);$('shareStatus').textContent='Kopyalandı.'}catch{$('shareText').select();$('shareStatus').textContent='Metni seçip kopyalayabilirsin.'}};
function setText(id,v){const el=$(id);const text=String(v);if(el.textContent!==text)el.textContent=text}
function hud(){
 setText('redScore',s.score[0]);setText('blueScore',s.score[1]);const sec=Math.ceil(s.time);setText('clock',s.overtime?'ALTIN':Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'));setText('phase',intro?'MAÇ ÖNCESİ':s.paused?'MOLA':s.phase==='over'?'BİTTİ':s.phase==='goal'?'GOL':s.overtime?'ALTIN GOL':s.phase==='countdown'?'BAŞLAMA':'MAÇ');
 const toast=$('toast');if(intro||s.paused||s.phase==='over'||s.phase==='playing'){toast.hidden=true;return}toast.hidden=false;toast.classList.toggle('goal',s.phase==='goal');setText('toast',s.phase==='goal'?(scorer===1?'MAVİ GOL!':s.mode==='solo'?'RAKİP GOL!':'KIRMIZI GOL!'):s.delay<.55?'BAŞLA!':Math.ceil(s.delay))
}
function drawPlayer(p,i){
 circle(ctx,p.x+2,p.y+4,M.PLAYER+2,'#20403788');circle(ctx,p.x,p.y,M.PLAYER+1,dark[i],'#fae2b9',1.5);circle(ctx,p.x,p.y,M.PLAYER-2,color[i]);circle(ctx,p.x,p.y,M.PLAYER-7,null,light[i],1.4);
 const speed=Math.hypot(p.vx,p.vy);if(speed>6)angles[i]=Math.atan2(p.vy,p.vx);const angle=angles[i];ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.fillStyle=light[i];ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(5,-6);ctx.lineTo(5,6);ctx.closePath();ctx.fill();ctx.restore();
 ctx.fillStyle='#f9ecd4';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i===0?'7':'10',p.x,p.y+1)
}
function drawBall(b){
 circle(ctx,b.x+1.5,b.y+2.5,M.BALL+1,'#172d377a');circle(ctx,b.x,b.y,M.BALL,'#f5f0db','#203637',1);ctx.save();ctx.translate(b.x,b.y);ctx.rotate((s.age*(Math.hypot(b.vx,b.vy)/60))%6.28);ctx.fillStyle='#243c3f';ctx.beginPath();for(let j=0;j<5;j++){let a=j*2*Math.PI/5,x=Math.cos(a)*3.8,y=Math.sin(a)*3.8;if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath();ctx.fill();for(let j=0;j<5;j++){const a=j*2*Math.PI/5;line(ctx,Math.cos(a)*4,Math.sin(a)*4,Math.cos(a)*8,Math.sin(a)*8,'#243c3f',1)}ctx.restore()
}
function draw(){
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(field,0,0);ctx.setTransform(2,0,0,2,0,0);
 if(!intro&&s.phase==='playing'&&!s.paused&&!motion.matches){if(lastTrailAge!==s.age){trail.push([s.ball.x,s.ball.y]);if(trail.length>6)trail.shift();lastTrailAge=s.age}}else trail=[];
 if(Math.hypot(s.ball.vx,s.ball.vy)>180)for(let i=0;i<trail.length-1;i++){const x=trail[i];ctx.globalAlpha=(i+1)/trail.length*.24;circle(ctx,x[0],x[1],2+i*.5,'#f5edce');ctx.globalAlpha=1}
 // The target indicator belongs to the original touch's team, even across midfield.
 if(s.phase==='playing'&&!s.paused)for(const {side,p} of controls.pointers()){
  const y=M.limits(side),x=M.clamp(p.x,M.LEFT+M.PLAYER,M.RIGHT-M.PLAYER),yy=M.clamp(p.y,y.min,y.max),player=s.players[side];
  ctx.globalAlpha=.6;ctx.setLineDash([3,5]);line(ctx,player.x,player.y,x,yy,light[side],1);ctx.setLineDash([]);circle(ctx,x,yy,7,null,light[side],1.4);ctx.globalAlpha=1;
 }
 if(scorer!==null&&goalAge>0){const y=scorer===1?0:476;ctx.globalAlpha=motion.matches?.50:Math.min(.66,goalAge*.85);rect(ctx,102,y,116,24,light[scorer]);ctx.globalAlpha=1;line(ctx,102,y+(scorer===1?23:0),218,y+(scorer===1?23:0),light[scorer],3)}
 drawPlayer(s.players[0],0);drawPlayer(s.players[1],1);drawBall(s.ball);
 for(const p of effects){const t=1-p.life/p.duration;ctx.globalAlpha=Math.max(0,1-t)*.8;circle(ctx,p.x,p.y,motion.matches?11:9+t*13,null,p.color,1.8);ctx.globalAlpha=1}
}
function eventFX(e){
 if(e.type==='goal'){scorer=e.side;goalAge=1.35;for(const [i,el] of [...document.querySelectorAll('.team')].entries())el.classList.toggle('scored',i===scorer);trail=[];return}
 if(e.type==='kick'||e.type==='wall'){const duration=e.type==='kick'?.20:.12;effects.push({x:s.ball.x,y:s.ball.y,color:e.type==='kick'?light[e.side]:'#e4d0a4',life:duration,duration});if(effects.length>8)effects.shift()}
 if(e.type==='serve'||e.type==='untrap')trail=[];
}
function loop(t){
 if(!last)last=t;const frame=Math.min(.05,(t-last)/1000);last=t;
 if(!intro&&!s.paused&&s.phase!=='over'){
  acc+=frame;const all=[];while(acc>=M.DT){const targets=controls.targets(s.players,s.mode,true);const events=M.step(s,targets,M.DT);for(const e of events){if(!MatchFeel.meaningful(e,s.ball))continue;eventFX(e);if(e.type!=='wall'||s.age-lastWallCue>=.6)all.push(e)}acc-=M.DT;if(s.phase==='over')break}
  const next=MatchFeel.cue(all,s.age,previousCue);if(next){previousCue=next;if(next.event==='wall')lastWallCue=s.age;sound(next.sound)}
  if(s.phase==='over')finish();
 }
 if(!s.paused){goalAge=Math.max(0,goalAge-frame);if(goalAge===0&&scorer!==null){scorer=null;for(const e of document.querySelectorAll('.team'))e.classList.remove('scored')}effects=effects.filter(p=>p.life>frame);for(const p of effects)p.life-=frame}
 if(!intro)draw();hud();requestAnimationFrame(loop)
}
function loc(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
canvas.addEventListener('pointerdown',e=>{if(intro||s.paused||s.phase==='over'||e.button!==0)return;e.preventDefault();if(controls.begin(e.pointerId,loc(e),s.mode)){try{canvas.setPointerCapture(e.pointerId)}catch{}}});
canvas.addEventListener('pointermove',e=>{if(controls.move(e.pointerId,loc(e)))e.preventDefault()});
canvas.addEventListener('pointerup',e=>controls.end(e.pointerId));
for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>controls.end(e.pointerId,true));
document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!e.repeat){if(s.paused)resume();else pause();return}if(intro||s.paused||s.phase==='over'||e.target instanceof HTMLSelectElement)return;if(controls.key(e.code,true,e.repeat))e.preventDefault()});
document.addEventListener('keyup',e=>controls.key(e.code,false));
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('solo').onclick=()=>selectMode('solo');$('duo').onclick=()=>selectMode('duo');$('playStart').onclick=$('soundStart').onclick=()=>start();$('again').onclick=()=>start(lastMode,lastDiff,lastFormat,lastFormat==='cup'&&M.cupWinner(cup)===null);$('regularFormat').onclick=()=>selectFormat('match');$('cupFormat').onclick=()=>selectFormat('cup');$('menu').onclick=menu;$('leave').onclick=menu;$('resume').onclick=resume;$('pause').onclick=()=>s.paused?resume():pause();
$('helpOpen').onclick=()=>{$('helpDialog').showModal();sound('click')};$('statsOpen').onclick=()=>{records();$('statsDialog').showModal();sound('click')};
$('closeHelp').onclick=$('helpBack').onclick=()=>$('helpDialog').close();$('closeStats').onclick=$('statsBack').onclick=()=>$('statsDialog').close();
selectFormat(location.hash==='#kupa'?'cup':'match',true);favorite();records();hud();draw();requestAnimationFrame(loop);
})();
