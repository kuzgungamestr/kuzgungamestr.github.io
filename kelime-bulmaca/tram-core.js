/* Canvas scene input and feedback; the stable frame is independent from score rules. */
(function(root){
'use strict';
const $=id=>document.getElementById(id),M=root.RotaMotor,C=root.RotaCizim,E=KROTA;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,now=()=>performance.now();
const sound=n=>root.Ses?.cal(n);
const SOZ={kap:['Bir harf bende, kalanı sende!','Parlak gördüm, aldım!','Bu harf bana çok yakıştı.','Geri alabilirsen senindir.','Çatıda biraz bekleteceğim.','Rayını bitir, harfi bırakayım.'],birak:['Tamam, harf senin!','Gak! Bu kez sen kazandın.','Eyvah, planım bozuldu.','Al bakalım, güle güle.','Gözüm kalmadı. Şimdilik.'],geri:['Peki, geri verdim.','Harf bende kalsaydı keşke.','Çok da istememiştim zaten.','Cebime bile sığmadı.'],yanlis:['Tramvayı az daha kaçırdık.','Şu kavşağı bir daha düşün.','Raylar biraz karıştı.','Aceleye gerek yok.'],dogru:['Zil çaldı, yol açık!','Bir durak daha, gak!','Şoför bugün iyi çalışıyor.','Raylar yerine oturdu.','Yola devam!']};
class TramRound{
 constructor(p,state,opts={}){
  this.p=p;this.s=state;this.opts=opts;this.canvas=$('tuval');this.c=this.canvas.getContext('2d');this.stage=$('cells');this.panel=$('play-panel');this.img=new Image();this.img.src='/img/kuzgo.webp';
  this.pulse=null;this.move=null;this.shake=null;this.tram=null;this.kuzgo=null;this.activeSeen=null;this.speech=null;this.lastSaid='';this.kapTime=0;this.timer=0;this.frame=0;this.closed=false;
  this.onresize=()=>this.resize();window.addEventListener('resize',this.onresize);
  this.key=e=>{if(this.closed||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='Backspace'){e.preventDefault();this.erase()}else if(e.key.length===1&&M.ALPHABET.includes(E.normalize(e.key))){e.preventDefault();this.type(e.key)}};
  document.addEventListener('keydown',this.key);$('undo').onclick=()=>{if(M.blockedKey(this.s,this.s.active))this.reclaim();else this.erase()};$('ask').onclick=()=>this.ask();
  this.resize();this.render();this.resize();this.loop(now());
 }
 resize(){if(this.closed)return;const W=innerWidth,H=innerHeight,pr=Math.min(2,devicePixelRatio||1);
  this.canvas.width=Math.round(W*pr);this.canvas.height=Math.round(H*pr);this.c.setTransform(pr,0,0,pr,0,0);this.W=W;this.H=H;
  let isWide=W>H&&(H<550||W>=900),rect=this.panel.getBoundingClientRect(),maxW=isWide?rect.left:W;
  this.sceneWidth=maxW;this.g=C.layout(this.p,maxW,H,isWide&&H<551?12:57,isWide?H-10:rect.top);
  this.makeCells();this.perch();this.draw(now());
 }
 makeCells(){
  this.stage.replaceChildren(...[...E.cells(this.p).values()].map(d=>{
   const b=document.createElement('button');b.type='button';b.style.left=(this.g.x+d.x*this.g.s)+'px';b.style.top=(this.g.y+d.y*this.g.s)+'px';b.style.width=this.g.s+'px';b.style.height=this.g.s+'px';b.dataset.key=d.key;b.setAttribute('aria-label','Sokak taşı '+d.key.replace(',',', ')+', '+(M.letters(this.p,this.s)[d.key]||'boş'));b.onclick=()=>this.cell(d.key);return b;
  }));
 }
 cell(k){const e=this.p.entries.find(a=>a.id===this.s.active),a=E.positions(e).find(x=>x.key===k);
  if(!a){const cell=E.cells(this.p).get(k),next=cell?.entries.find(id=>!this.s.solved.includes(id));if(next&&this.opts.freeSelect){M.setActive(this.p,this.s,next,k);this.render()}return}
  if(this.s.typed[k])this.erase(k);else if(M.setActive(this.p,this.s,e.id,k))this.render();
 }
 loop(t){if(this.closed)return;this.draw(t);this.frame=requestAnimationFrame(x=>this.loop(x))}
 draw(t){
  if(!this.g)return;const n=this.s,p=this.p,pulse=this.pulse&&{key:this.pulse.key,progress:(t-this.pulse.t)/150};let move=this.move,tram=this.tram,wave=null,routeBuild=null;
  if(move){const u=Math.max(0,t-move.t),v=reduce?move.duration:u,len=move.places.length;
   wave=Object.fromEntries(move.places.map((x,i)=>[x.key,(v-i*45)/180]));
   routeBuild={id:move.id,len:Math.min(len,Math.max(1,Math.floor(v/45)+1))};
   let at=Math.min(len-1,Math.max(0,(v-120)/95));tram={id:move.id,at};
   if(v>=move.duration){this.tram=tram;this.move=null;wave=null;routeBuild=null;sound('durak')}
  }
  const shake=this.shake?Math.max(0,1-(t-this.shake.t)/300):0;
  if(shake&&tram)tram={...tram,at:Math.max(0,tram.at-.5*Math.sin(Math.PI*shake))};
  const k=this.kuzgo&&{...this.kuzgo,letter:M.blockedKey(n,n.active)?'?':null,bubble:this.speech&&t<this.speech.until?this.speech.text:null,flight:M.blockedKey(n,n.active)&&t-this.kapTime<230&&!reduce?{from:M.blockedKey(n,n.active),p:(t-this.kapTime)/230}:null};
  C.city(this.c,{W:this.W,H:this.H,sceneWidth:this.sceneWidth,grid:this.g,puzzle:p,solved:n.solved,active:n.active,letters:M.letters(p,n),inFlight:pulse&&pulse.progress<0&&!reduce?pulse.key:null,stolen:M.blockedKey(n,n.active),tram,park:!tram&&!move?this.park:null,wave,routeBuild,pulse:reduce?null:pulse,shake:reduce?0:shake,kuzgo:k,t:reduce?0:t/1000});
 }
 render(){
  const n=this.s,p=this.p,e=p.entries.find(x=>x.id===n.active);if(n.active!==this.activeSeen){this.activeSeen=n.active;this.perch();if(M.blockedKey(n,n.active)){this.kapTime=now();this.say('kap');sound('kap')}}$('stop').textContent=Math.min(6,n.solved.length+1)+'. durak';$('points').textContent=M.score(n).toLocaleString('tr-TR')+' puan';
  $('clue').textContent=e.clue;$('undo').textContent=M.blockedKey(n,n.active)?'Harfi geri al −20':'Harfi geri al';$('ask').disabled=n.hard||n.usedAsk||!n.steal;$('ask').textContent=n.usedAsk?'Kuzgo hakkın bitti':"Kuzgo'ya sor";const rack=n.hard?M.Q.map((letter,i)=>({letter,id:'q'+i})):M.bank(p,n);$('tiles').classList.toggle('q-keyboard',n.hard);$('tiles').replaceChildren(...rack.map((tile,i)=>{
   const b=document.createElement('button');b.type='button';b.className='tile';b.disabled=!tile||M.status(n)!=='playing';b.textContent=tile?.letter||'';b.dataset.slot=i;b.setAttribute('aria-label',tile?'Harf '+tile.letter:'Boş taş');if(tile)b.onclick=()=>{if(n.hard){const a=M.put(p,n,tile.letter);if(a){this.fly(a.letter,b.getBoundingClientRect(),a.key);this.placed(a)}}else this.take(i,b)};return b
  }));
  // Invisible accessible button locations, with spoken letters for assistive users.
  const l=M.letters(p,n);for(const b of this.stage.children){const k=b.dataset.key;b.setAttribute('aria-label','Sokak taşı '+k.replace(',',', ')+', '+(l[k]||'boş'))}
  this.opts.render?.(this);if($('progress'))$('progress').innerHTML=p.entries.map((x,i)=>'<i class="'+(n.solved.includes(x.id)?'done':x.id===n.active?'now':'')+'"></i>').join('');if($('progress'))$('progress').setAttribute('aria-label',n.solved.length+' / 6 durak'+(n.hard?', '+(3-n.mistakes)+' can':''));
 }
 perch(){if(!this.g||!this.s.steal)return;const g=this.g,e=this.p.entries.find(a=>a.id===this.s.active),active=E.positions(e),board=[...E.cells(this.p).values()];
 const candidates=[];for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++){if(E.cells(this.p).has(x+','+y))continue;const cx=g.x+(x+.5)*g.s,cy=g.y+(y+.5)*g.s;if(cx<42||cx>(this.sceneWidth||this.W)-42||cy<88||cy>g.bottom-52)continue;const dist=Math.min(...active.map(v=>Math.hypot(x-v.x,y-v.y))),all=Math.min(...board.map(v=>Math.hypot(x-v.x,y-v.y)));candidates.push({x:x+.5,y:y+.5,score:dist*2+all})}
 candidates.sort((a,b)=>b.score-a.score);const z=candidates[0];this.kuzgo=z||null;const alt=candidates.find(a=>!z||Math.hypot(a.x-z.x,a.y-z.y)>2);this.park=alt?{x:g.x+alt.x*g.s,y:g.y+alt.y*g.s,angle:Math.PI/2}:null;
 }
 say(kind,plain){const list=SOZ[kind]||SOZ.dogru;const choices=list.filter(x=>x!==this.lastSaid);const pick=plain||choices[M.hash(this.s.seed+kind+this.s.solved.length+this.s.mistakes)%choices.length];this.lastSaid=pick;this.speech={text:pick,until:now()+3200};this.opts.speech?.(pick)}
 reclaim(){const r=M.recover(this.p,this.s);if(!r)return;this.say('geri');sound('birak');const bx=this.kuzgo&&this.g.x+this.kuzgo.x*this.g.s||this.W/2,by=this.kuzgo&&this.g.y+this.kuzgo.y*this.g.s||80;this.fly(r.letter,{left:bx-10,top:by-10,width:20,height:20},r.key);this.placed(r)}
 ask(){const r=M.ask(this.p,this.s);if(!r)return;this.say('dogru',(r.sure===2?'Bunu bilirim: ':r.sure===1?'Galiba ':'Sallıyorum: ')+r.letter+'.');M.setActive(this.p,this.s,this.s.active,r.key);sound('gakMerak');this.render();this.opts.changed?.(this)}
 fly(letter,rect,key,reverse=false){
  if(reduce)return;const [x,y]=key.split(',').map(Number),[cx,cy]=C.center(this.g,x,y),sz=Math.min(this.g.s*.82,36);
  const d=document.createElement('div');d.className='fly';d.textContent=letter;d.style.width=sz+'px';d.style.height=sz+'px';d.style.left=(rect.left+rect.width/2-sz/2)+'px';d.style.top=(rect.top+rect.height/2-sz/2)+'px';document.body.append(d);
  const dx=cx-(rect.left+rect.width/2),dy=cy-(rect.top+rect.height/2);
  const a=d.animate([{transform:'translate(0,0) scale(1.2)'},{transform:`translate(${dx}px,${dy}px) scale(.98)`}],{duration:140,easing:'cubic-bezier(.15,.8,.2,1)',direction:reverse?'reverse':'normal'});a.finished.catch(()=>{}).finally(()=>d.remove());
 }
 type(letter){if(this.closed)return;const a=M.physical(this.p,this.s,letter);if(a)this.placed(a)}
 take(i,button){if(this.closed)return;const rect=button.getBoundingClientRect();const a=M.take(this.p,this.s,i);if(!a)return;this.fly(a.letter,rect,a.key);this.placed(a)}
 placed(a){this.pulse={key:a.key,t:now()+(reduce?0:140)};if(reduce)sound('tas');else setTimeout(()=>{if(!this.closed)sound('tas')},140);this.render();this.opts.changed?.(this);this.scheduleCheck()}
 erase(k){if(this.closed)return;clearTimeout(this.timer);const a=M.remove(this.p,this.s,k);if(!a)return;this.render();const tile=[...$('tiles').children].find(b=>b.textContent===a.letter);if(tile)this.fly(a.letter,tile.getBoundingClientRect(),a.key,true);sound('geri');this.opts.changed?.(this)}
 scheduleCheck(){clearTimeout(this.timer);if(M.ready(this.p,this.s)){const id=this.s.active;this.timer=setTimeout(()=>this.check(id),180)}}
 check(id){if(this.closed||this.s.active!==id)return;const r=M.check(this.p,this.s,id);if(r.type==='ignored')return;
  if(r.type==='wrong'||r.type==='lost'){this.shake={t:now()};this.say('yanlis');sound('fren');this.render();for(const a of r.dropped){const tile=[...$('tiles').children].find(b=>b.textContent===a.letter)||$('tiles').firstElementChild;if(tile)this.fly(a.letter,tile.getBoundingClientRect(),a.key,true)}if(navigator.vibrate&&!reduce)try{navigator.vibrate(35)}catch{}}
  else {this.move={t:now(),id:r.id,places:r.positions,duration:Math.min(1400,220+r.positions.length*95)};sound('ray');if(reduce){sound('zil');sound('git')}else{setTimeout(()=>{if(!this.closed)sound('zil')},120);setTimeout(()=>{if(!this.closed)sound('git')},175)}if(navigator.vibrate&&!reduce)try{navigator.vibrate(18)}catch{}
   if(r.bonus){this.say('birak');sound('birak');const a=r.positions.find(x=>x.key===r.stolen),z=this.kuzgo;if(a&&z)this.fly(a.c,{left:this.g.x+z.x*this.g.s-10,top:this.g.y+z.y*this.g.s-10,width:20,height:20},a.key)}else this.say('dogru');if(!this.opts.single&&r.type==='correct')M.next(this.p,this.s);this.render();
  }
  this.opts.result?.(r,this);this.opts.changed?.(this);if(!this.opts.single&&r.type==='correct')this.scheduleCheck();
 }
 destroy(){this.closed=true;clearTimeout(this.timer);cancelAnimationFrame(this.frame);window.removeEventListener('resize',this.onresize);document.removeEventListener('keydown',this.key);this.stage.replaceChildren()}
}
root.TramRound=TramRound;
})(window);
