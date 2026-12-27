const $=id=>document.getElementById(id),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let s=fresh(),mode='solo',active=0,cam=null,paused=false,last=0,acc=0,started=false,notice=0;
const held=new Map(),pulses=new Map();
let overview=false;
function look(v){
 overview=v;cam=null;$('overview').setAttribute('aria-pressed',String(v));
 $('overview').setAttribute('aria-label',v?'Karakteri izle':'Tüm odayı göster');
 if(v)message('Odayı incele. Hareket edince yaklaşırsın.')
 else $('hint').hidden=true
}
$('overview').onclick=()=>{clearInput();look(!overview)};
function clearInput(){held.clear();pulses.clear();for(let b of document.querySelectorAll('.down'))b.classList.remove('down');for(let p of s.players)p.queue=0}
function swap(){
 if(mode!=='solo'||paused)return;
 clearInput();active=1-active;cam=null;updatePad();Ses.cal('dokun')
}
function message(str){$('hint').hidden=false;$('hint').textContent=str;notice=performance.now()+3300}
function updatePad(){
 const control=(a,label,r)=>'<button data-a="'+a+'" data-r="'+r+'" aria-label="'+(r?'Poyraz ':'Fener ')+({left:'sol',right:'sağ',jump:'zıpla',wind:'üfle'}[a])+'">'+label+'</button>';
 const arrows=r=>control('left','‹',r)+control('right','›',r);
 const actions=r=>(r?control('wind','≈',r):'')+control('jump','↑',r);
 $('pad').className=mode;
 $('pad').innerHTML=mode==='solo'?'<div>'+arrows(active)+'</div><button id="swap" aria-label="Karakteri değiştir">'+(active?'Poyraz':'Fener')+' ⇄</button><div>'+actions(active)+'</div>':'<div class="f">'+arrows(0)+actions(0)+'</div><div class="p">'+arrows(1)+actions(1)+'</div>';
 if($('swap')){$('swap').onclick=swap;if(active)$('swap').style.background=mint}
 $('keys').textContent=mode==='solo'?'A D / ← →  Yürü　 •　 W / ↑  Zıpla　 •　 Q  Değiştir　 •　 E  Üfle':'Fener　 A D W　　 Poyraz　 ← → ↑　 Enter ile üfle'
}
function press(id,r,a,b){
 if(paused||s.finish||held.has(id))return;
 if(overview)look(false);started=true;held.set(id,{r,a,b});if(a==='jump'||a==='wind')pulses.set(id,{r,a});b?.classList.add('down')
}
function unpress(id,cancel=false){let v=held.get(id);held.delete(id);if(cancel)pulses.delete(id);if(v?.b&&![...held.values()].some(x=>x.b===v.b))v.b.classList.remove('down')}
for(let el of [C,$('pad')])el.oncontextmenu=e=>e.preventDefault();
$('pad').onpointerdown=e=>{let b=e.target.closest('[data-a]');if(!b||e.button!==0)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}press(e.pointerId,+b.dataset.r,b.dataset.a,b)};
for(let evt of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(evt,e=>{if(held.has(e.pointerId))unpress(e.pointerId,evt!=='pointerup')});
window.onkeydown=e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Escape'&&!paused){pause();return}
 if(paused||e.target.closest('dialog'))return;
 if(e.code==='KeyM'){clearInput();look(!overview);return}
 if(e.code==='KeyQ'){swap();return}
 const a={KeyA:'left',KeyD:'right',KeyW:'jump',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',Space:'jump',KeyE:'wind',Enter:'wind'}[e.code];
 if(!a)return;
 let r=mode==='solo'?active:+(e.code.startsWith('Arrow')||a==='wind');
 if(!r&&a==='wind')return;
 e.preventDefault();press(e.code,r,a)
};
window.onkeyup=e=>unpress(e.code);
function pause(won=false){
 if(paused)return;
 paused=true;clearInput();$('hint').hidden=true;
 $('title').textContent=won?'İki kemer açıldı!':'İki Kemer';
 $('info').textContent=won?Math.round(s.time*10)/10+' sn · '+s.falls+' düşüş'+(s.falls?'':' · Hatasız geçiş'):'Fener halkalı levhayı tutar. Poyraz çarkı üfler. İki kuleye çıkıp Kuzgo’dan anahtarı alın. Ortadaki kapılara dönün.';
 $('resume').textContent=won?'Yeniden oyna':'Devam et';$('again').hidden=won;
 $('change').textContent=mode==='solo'?'İki kişiyle başla':'Tek kişiyle başla';
 $('menu').showModal()
}
function play(reset){
 look(false);if(reset){s=fresh();started=false;active=0;cam=null;updatePad()}
 $('menu').close();last=acc=0;paused=false;clearInput()
}
$('resume').onclick=()=>play(!!s.finish);$('again').onclick=()=>play(true);$('change').onclick=()=>{mode=mode==='solo'?'duo':'solo';play(true)};
$('menu').oncancel=e=>{e.preventDefault();play(!!s.finish)};
$('pause').onclick=()=>pause();$('help').onclick=()=>message(!s.latch?s.held?'Poyraz’ı çarka götür ve üfle.':'Fener’i soldaki altın halkada beklet.':!s.flight?'Fener sol kulede sağa baksın.':!s.drop?'Poyraz sağ kuleden sola üflesin.':!s.key?'Anahtar sağdaki asma geçitte.':'Avluya dön. Halka Fener’in, baklava Poyraz’ın.');
$('sound').onclick=()=>setTimeout(()=>{$('sound').textContent=Ses.acik?'♪':'×'},0);
window.onblur=clearInput;window.addEventListener('pagehide',clearInput);window.addEventListener('orientationchange',clearInput);screen.orientation?.addEventListener?.('change',clearInput);
document.onvisibilitychange=()=>{clearInput();if(document.hidden&&started)pause();last=0};
function draw(t){
 let w=C.clientWidth,h=C.clientHeight,d=Math.min(devicePixelRatio,2);
 if(C.width!==Math.round(w*d)||C.height!==Math.round(h*d)){C.width=Math.round(w*d);C.height=Math.round(h*d);cam=null}
 g.setTransform(d,0,0,d,0,0);g.fillStyle='#10162d';g.fillRect(0,0,w,h);
 const wide=overview||w/h>1.48,split=!wide&&mode==='duo'&&Math.abs(s.players[0].x-s.players[1].x)>w*.8;
 for(let i=0;i<(split?2:1);i++){
  const hh=split?h/2:h,p=s.players[split?i:active],z=wide?Math.min(w/1190,hh/635):Math.max(.65,Math.min(1.14,hh/(split?340:610)));
  let tx=p.x+p.face*58,ty=p.y-106;
  if(mode==='duo'&&!split){tx=(s.players[0].x+s.players[1].x)/2;ty=(s.players[0].y+s.players[1].y)/2-80}
  if(!cam||reduce||split)cam={x:tx,y:ty};
  cam.x+=(tx-cam.x)*.17;cam.y+=(ty-cam.y)*.14;
  let x=wide||w/z>=1200?600-w/z/2:clamp(cam.x-w/z/2,0,1200-w/z);
  let y=wide?340-hh/z/2:clamp(cam.y-hh/z/2,-50,710-hh/z);
  g.save();g.translate(0,i*hh);g.beginPath();g.rect(0,0,w,hh);g.clip();g.scale(z,z);g.translate(-x,-y);
  paint(s,reduce?0:t);
  if(overview){
   for(let a of s.players)if(!a.entering)rune(a.x,a.y-107,a.role);
   g.fillStyle='#10162d';g.fillRect(-500,-2000,2200,1970);g.fillRect(-500,720,2200,2000)
  }
  g.restore();
  if(!wide&&!split){let [fx,fy,r]=focus(s);if(fx<x||fx>x+w/z){let xx=fx<x?21:w-21;oval(xx,hh*.44,18,18,ink);rune(xx,hh*.44,r);let sign=fx<x?-1:1;shape([[xx+sign*19,hh*.44],[xx+sign*12,hh*.44-5],[xx+sign*12,hh*.44+5]],white)}}
 }
 if(split)rect(0,h/2-2,w,4,gold)
}
function frame(now){
 if(!paused&&!document.hidden){
  if(now>notice)$('hint').hidden=true;
  if(started&&!overview){
   acc=Math.min(.1,acc+(last?(now-last)/1000:0));
   while(acc+1e-10>=step){
    let cmd=[{},{}];for(let map of [held,pulses])for(let v of map.values())cmd[v.r][v.a]=true;pulses.clear();
    tick(s,cmd);acc-=step;
    for(let e of s.events){Ses.cal(e);if(e==='levha'&&mode==='solo')message('Poyraz’a geç. Çarkı üfle.');if(e==='cark')message('Fener’i sol kuleye çıkar.');if(e==='kapi')message('Anahtar sende. Avluya dön.');if(e==='gakMerak')message('Kuzgo sağ kuleye kaçıyor!')}
    if(s.phase==='won'){pause(true);break}
   }
  }
  last=now;let sec=Math.floor(s.time);$('clock').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');draw(now/1000)
 }
 requestAnimationFrame(frame)
}
updatePad();requestAnimationFrame(frame)
