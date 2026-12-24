'use strict';
(()=>{
const M=MATCH,$=id=>document.getElementById(id),canvas=$('pitch'),ctx=canvas.getContext('2d'),prefsKey='kuzgun-portal-preferences-v1',recordKey='kuzgun-mahalle-maci-v1';
const cupKey='kuzgun-mahalle-cup-v1';
const color=['#d35d50','#478fc4'],dark=['#803532','#245775'],light=['#f49a75','#86d1ef'];
const sound=e=>window.KuzgunSound?.play(e);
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
let s=M.fresh(),intro=true,keys=new Set(),pointers=new Map(),targets=[null,null],last=0,acc=0,saved=false,particles=[],trail=[],flash=0,screen='menu',lastMode='solo',lastDiff='normal',selectedMode='solo',lastWall=0,selectedFormat='match',lastFormat='match',cup=M.freshCup();
function clearInputs(){keys.clear();pointers.clear();targets=[null,null]}
let lastGoalSound=-Infinity;function setScreen(kind){window.KuzgunMusic?.setActive(kind==='play',kind!=='play'&&kind!=='pause');screen=kind;document.body.dataset.screen=kind;$('menuView').hidden=kind!=='menu';$('matchView').hidden=kind==='menu';if(scrollY)window.scrollTo(0,0)}
function selectFormat(format,quiet=false){selectedFormat=format;$('regularFormat').setAttribute('aria-pressed',String(format==='match'));$('cupFormat').setAttribute('aria-pressed',String(format==='cup'));$('ruleSeconds').textContent=format==='cup'?'30':'90';$('ruleGoals').textContent=format==='cup'?'3':'5';$('playStart').textContent=format==='cup'?'KUPAYA BAŞLA ▶':'MAÇA BAŞLA ▶';if(!quiet)sound('click')}
function selectMode(mode){selectedMode=mode;$('solo').setAttribute('aria-pressed',String(mode==='solo'));$('duo').setAttribute('aria-pressed',String(mode==='duo'));$('difficultyRow').hidden=mode!=='solo';$('modeHint').textContent=mode==='solo'?'Bilgisayara karşı':'Aynı cihazda iki oyuncu';sound('click')}
function showOverlay(kind){setScreen(kind);$('overlay').hidden=false;$('resultControls').hidden=kind!=='result';$('pauseControls').hidden=kind!=='pause';if(kind==='pause'){$('overTag').textContent='DEVRE ARASI';$('overTitle').textContent='Maç durdu.';$('overText').textContent='Hazır olduğunda kaldığın yerden devam et.';$('resume').focus({preventScroll:true})}}
function start(mode=selectedMode,difficulty=$('difficulty').value,format=selectedFormat,continuing=false){lastMode=mode;lastDiff=difficulty;lastFormat=format;if(!continuing)cup=M.freshCup();s=M.fresh(mode,difficulty,format);$('matchBrand').textContent=format==='cup'?'KUPA · MAÇ '+(cup.rounds.length+1)+'/3':'MAHALLE MAÇI';$('scoreRule').textContent=format==='cup'?'SERİ '+cup.wins.join('–')+' · 3 GOL':'5 GOL';$('sharePanel').hidden=true;$('shareStatus').textContent='';intro=false;saved=false;setScreen('play');clearInputs();particles=[];trail=[];flash=0;lastWall=0;$('overlay').hidden=true;$('pause').disabled=false;$('pause').textContent='Ⅱ Mola';$('redName').textContent=mode==='solo'?'RAKİP':'KIRMIZI';$('instruction').textContent=mode==='solo'?'Mavi: sürükle / yön tuşları':'Üst ve alt yarıya dokunup sürükle';played();lastGoalSound=-Infinity;sound('start');last=0;acc=0;hud()}
function menu(){intro=true;s=M.fresh(lastMode,lastDiff);clearInputs();particles=[];trail=[];flash=0;$('pause').disabled=true;$('toast').hidden=true;$('overlay').hidden=true;$('redName').textContent='KIRMIZI';$('instruction').textContent='Mavi: ↑ ↓ ← → · Kırmızı: W A S D';setScreen('menu');selectMode(lastMode);selectFormat(lastFormat,true);$('difficulty').value=lastDiff;hud();$('playStart').focus({preventScroll:true})}
function pause(){if(intro||s.phase==='over'||s.paused)return;s.paused=true;clearInputs();$('pause').textContent='▶ Devam';$('toast').hidden=true;showOverlay('pause');hud()}
function resume(){if(!s.paused)return;s.paused=false;clearInputs();last=0;acc=0;setScreen('play');$('overlay').hidden=true;$('pause').textContent='Ⅱ Mola';hud()}
function finish(){
 if(saved)return;saved=true;clearInputs();$('pause').disabled=true;$('toast').hidden=true;
 const isCup=s.format==='cup';let winner=null;
 if(isCup){cup=M.cupResult(cup,s);winner=M.cupWinner(cup);if(winner!==null){const r=cupRecords();if(s.mode==='solo'){r.matches++;if(winner===1)r.wins++}else r.local++;put(cupKey,r)}}
 else{const r=getRecords();if(s.mode==='solo'){r.matches++;if(s.winner===1)r.wins++}else r.local++;put(recordKey,r)}
 records();showOverlay('result');$('overTag').textContent=isCup?'SOKAK KUPASI / '+(winner===null?'MAÇ '+cup.rounds.length:'FİNAL'):'MAHALLE MAÇI / SONUÇ';
 const champion=isCup&&winner!==null?winner:s.winner;
 $('overTitle').textContent=isCup&&winner!==null?(s.mode==='solo'?(champion===1?'Kupa senin!':'Rakip kupayı aldı.'):(champion===0?'Kupa kırmızının!':'Kupa mavinin!')):(s.mode==='solo'?(s.winner===1?'Maçı kazandın!':'Rakip kazandı.'):(s.winner===0?'Kırmızı kazandı!':'Mavi kazandı!'));
 $('resultRed').textContent=s.score[0];$('resultBlue').textContent=s.score[1];$('resultRedLabel').textContent=s.mode==='solo'?'RAKİP':'KIRMIZI';$('overText').textContent=isCup?(winner===null?'İki galibiyete ulaşan kupayı alır.':'Kupa tamamlandı.'):(s.overtime?'Altın gol.':'Maç tamamlandı.');
 $('cupSeries').hidden=!isCup;$('cupScore').textContent='Seri '+cup.wins.join(' – ');$('cupRounds').textContent=cup.rounds.map(r=>r.score.join(':')).join('  ·  ');
 $('again').textContent=isCup?(winner===null?'Sıradaki maç ▶':'Kupa rövanşı'):'Rövanş';$('shareResult').textContent=isCup&&winner===null?'Maçı paylaş':'Sonucu paylaş';$('sharePanel').hidden=true;
 const finishedMatch=s,remaining=Math.max(0,323-(performance.now()-lastGoalSound));if(remaining)setTimeout(()=>{if(s===finishedMatch&&screen==='result')sound('win')},remaining);else sound('win');$('again').focus({preventScroll:true});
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
 setText('redScore',s.score[0]);setText('blueScore',s.score[1]);const sec=Math.ceil(s.time);setText('clock',s.overtime?'ALTIN':Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'));setText('phase',intro?'MAÇ ÖNCESİ':s.paused?'MOLA':s.phase==='over'?'BİTTİ':s.overtime?'ALTIN GOL':s.phase==='goal'?'GOOOL!':'MAÇ');
 const toast=$('toast');if(intro||s.paused||s.phase==='over'||s.phase==='playing'){toast.hidden=true;return}toast.hidden=false;toast.classList.toggle('goal',s.phase==='goal');setText('toast',s.phase==='goal'?'GOOOL!':s.delay<.55?'BAŞLA!':Math.ceil(s.delay))
}
function drawPlayer(p,i){
 circle(ctx,p.x+2,p.y+4,M.PLAYER+2,'#20403788');circle(ctx,p.x,p.y,M.PLAYER+1,dark[i],'#fae2b9',1.5);circle(ctx,p.x,p.y,M.PLAYER-2,color[i]);circle(ctx,p.x,p.y,M.PLAYER-7,null,light[i],1.4);
 const angle=(i===0?Math.PI/2:-Math.PI/2);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.fillStyle=light[i];ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(5,-6);ctx.lineTo(5,6);ctx.closePath();ctx.fill();ctx.restore();
 ctx.fillStyle='#f9ecd4';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i===0?'7':'10',p.x,p.y+1)
}
function drawBall(b){
 circle(ctx,b.x+1.5,b.y+2.5,M.BALL+1,'#172d377a');circle(ctx,b.x,b.y,M.BALL,'#f5f0db','#203637',1);ctx.save();ctx.translate(b.x,b.y);ctx.rotate((s.age*(Math.hypot(b.vx,b.vy)/60))%6.28);ctx.fillStyle='#243c3f';ctx.beginPath();for(let j=0;j<5;j++){let a=j*2*Math.PI/5,x=Math.cos(a)*3.8,y=Math.sin(a)*3.8;if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath();ctx.fill();for(let j=0;j<5;j++){const a=j*2*Math.PI/5;line(ctx,Math.cos(a)*4,Math.sin(a)*4,Math.cos(a)*8,Math.sin(a)*8,'#243c3f',1)}ctx.restore()
}
function draw(){
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(field,0,0);ctx.setTransform(2,0,0,2,0,0);
 if(!intro&&s.phase==='playing'&&!s.paused){trail.push([s.ball.x,s.ball.y]);if(trail.length>7)trail.shift()}else trail=[];
 if(Math.hypot(s.ball.vx,s.ball.vy)>180)for(let i=0;i<trail.length-1;i++){let x=trail[i];circle(ctx,x[0],x[1],2+i*.35,'rgba(239,230,197,'+(i/trail.length*.18)+')')}
 drawPlayer(s.players[0],0);drawPlayer(s.players[1],1);drawBall(s.ball);
 for(const p of particles){ctx.globalAlpha=Math.max(0,p.life);rect(ctx,p.x,p.y,p.size,p.size,p.color);ctx.globalAlpha=1}
 if(flash>0){ctx.fillStyle='rgba(255,224,162,'+Math.min(.16,flash)+')';ctx.fillRect(19,24,282,452)}
}
function goalFX(side){flash=.22;const yy=side===0?M.BOTTOM:M.TOP;for(let i=0;i<30;i++)particles.push({x:160,y:yy,vx:(i*83%150)-75,vy:(side===0?-1:1)*(45+i*29%120),life:.95,size:2+i%4,color:i%2?color[side]:'#ffe1a3'});lastGoalSound=performance.now();sound('goal')}
const keymap=[['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']];
function inputs(){const out=[null,null];for(let i=0;i<2;i++){
 if(s.mode==='solo'&&i===0)continue;
 const p=s.players[i],k=keymap[i],dx=Number(keys.has(k[1]))-Number(keys.has(k[0])),dy=Number(keys.has(k[3]))-Number(keys.has(k[2]));
 out[i]=targets[i]||(dx||dy?{x:p.x+dx*110,y:p.y+dy*110}:null)
 }return out}
function loop(t){
 if(!last)last=t;const frame=Math.min(.05,(t-last)/1000);last=t;
 if(!intro&&!s.paused&&s.phase!=='over'){acc+=frame;while(acc>=M.DT){const events=M.step(s,inputs(),M.DT);for(const e of events){if(e.type==='kick')sound('confirm');if(e.type==='wall'&&s.age-lastWall>.15){sound('wall');lastWall=s.age}if(e.type==='goal')goalFX(e.side);if(e.type==='untrap')sound('click')}acc-=M.DT;if(s.phase==='over'){finish();break}}}
 if(!s.paused){flash=Math.max(0,flash-frame*.6);particles=particles.filter(p=>p.life>0);for(const p of particles){p.x+=p.vx*frame;p.y+=p.vy*frame;p.vy+=40*frame;p.life-=frame}}
 if(!intro)draw();hud();requestAnimationFrame(loop)
}
function loc(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
canvas.addEventListener('pointerdown',e=>{if(intro||s.paused||s.phase==='over')return;e.preventDefault();const p=loc(e),i=p.y<M.MID?0:1;if(s.mode==='solo'&&i===0)return;if([...pointers.values()].includes(i))return;pointers.set(e.pointerId,i);targets[i]=p;try{canvas.setPointerCapture(e.pointerId)}catch{}});
canvas.addEventListener('pointermove',e=>{const i=pointers.get(e.pointerId);if(i===undefined)return;e.preventDefault();targets[i]=loc(e)});
function release(e){const i=pointers.get(e.pointerId);if(i===undefined)return;pointers.delete(e.pointerId);targets[i]=null}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,release);
document.addEventListener('keydown',e=>{if(e.code==='Escape'){if(s.paused)resume();else pause();return}if(intro||s.paused||s.phase==='over'||e.target instanceof HTMLSelectElement||!keymap.flat().includes(e.code))return;e.preventDefault();keys.add(e.code)});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('solo').onclick=()=>selectMode('solo');$('duo').onclick=()=>selectMode('duo');$('playStart').onclick=()=>start();$('again').onclick=()=>start(lastMode,lastDiff,lastFormat,lastFormat==='cup'&&M.cupWinner(cup)===null);$('regularFormat').onclick=()=>selectFormat('match');$('cupFormat').onclick=()=>selectFormat('cup');$('menu').onclick=menu;$('leave').onclick=menu;$('resume').onclick=resume;$('pause').onclick=()=>s.paused?resume():pause();
$('helpOpen').onclick=()=>{$('helpDialog').showModal();sound('click')};$('statsOpen').onclick=()=>{records();$('statsDialog').showModal();sound('click')};
$('closeHelp').onclick=$('helpBack').onclick=()=>$('helpDialog').close();$('closeStats').onclick=$('statsBack').onclick=()=>$('statsDialog').close();
selectFormat(location.hash==='#kupa'?'cup':'match',true);favorite();records();hud();draw();requestAnimationFrame(loop);
})();
