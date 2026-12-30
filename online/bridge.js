// Loaded only in the online iframe, inside the existing game closure.
function connectStage(){
 if(parent===window)return;
 active=Number(params.get('seat')==='1');mode='solo';updatePad();
 $('rooms').disabled=true;
 $('swap').disabled=true;$('swap').textContent=active?'Poyraz':'Fener';
 $('swap').setAttribute('aria-label','Karakterin '+$('swap').textContent);
 $('rooms').textContent=(level+1)+' · '+s.room.name;
 $('pause').textContent='Ⅱ';
 $('keys').textContent='A D / ← →  Yürü   •   W / ↑  Zıpla'+(active?'   •   E  Üfle':'');
 const send=m=>parent.postMessage(m,location.origin);
 pause=()=>{clearInput();send({op:'pause',value:true})};
 document.onvisibilitychange=()=>{clearInput();if(document.hidden)pause()};
 let previous=-1,when=0;
 function input(){
  let n=0;
  for(const v of held.values())n|=({left:1,right:2})[v.a]||0;
  for(const v of pulses.values())n|=({jump:4,wind:8})[v.a]||0;
  pulses.clear();
  if(previous!==n||performance.now()-when>400){
   send({op:'input',n});previous=n;when=performance.now()
  }
 }
 window.onmessage=e=>{
  if(e.source!==parent||e.origin!==location.origin)return;
  if(e.data.stop){clearInput();previous=-1;return}
  const world=e.data.world;
  if(!world||world.index!==level)return;
  if(!world.room){
   world.room=s.room;
   if(world.devices){
    world.by=Object.fromEntries(world.tiles.map(t=>[t.id,t]));
    for(const d of world.devices)for(const k of ['from','to','other'])d[k]=world.by[d[k]]||null;
   }
  }
  s=world;started=true;
  for(const key of s.events)Ses.cal(key);
  if(s.events.includes('levha'))message('Poyraz, çarka git ve üfle.');
  if(s.events.includes('gakMerak'))message('Kuzgo konunca altından üfle.');
  $('clock').textContent=Math.floor(s.time/60)+':'+String(Math.floor(s.time)%60).padStart(2,'0');
  C.dataset.positions=s.players.map(p=>Math.round(p.x)).join(',')
 };
 message(active?'Poyraz sensin. E ile üfle.':'Fener sensin. Işık halkalarını bul.');
 function paint(now){input();if(now>notice)$('hint').hidden=true;draw(now/1000);requestAnimationFrame(paint)}
 requestAnimationFrame(paint)
}
