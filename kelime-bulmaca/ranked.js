(()=>{'use strict';
const $=id=>document.getElementById(id),E=KROTA,C=RotaCizim,ENDPOINT='https://zlzxqfovwymihraukyui.supabase.co/functions/v1/kuzgun-word-v1',KEY='kuzgun-online-guest-v1',PUBLIC_ANON="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpsenhxZm92d3ltaWhyYXVreXVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwNjIzMjYsImV4cCI6MjExMzYzODMyNn0.Om3-FGfuFfOxCwUJtlSh3GG2MPyi8RmcpM9WUeiZ8xE"; // Supabase public legacy anon JWT; not a service key.
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fmt=n=>Number(n).toLocaleString('tr-TR'),now=()=>performance.now();
const sound=n=>window.Ses?.cal(n),read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}},save=v=>{try{if(v===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,JSON.stringify(v))}catch{}};
let guest=read(),screen='menu',run=null,mode='normal',pendingMode='normal',period='day',listMode='normal',busy=false,nav=0,raf=0,finishTimer=0;
let puzzle=null,g=null,sceneWidth=0,tram=null,park=null,perch=null,wave=null,pulse=null,shake=null,speech=null,seen=null,flightAt=0;
const canvas=$('tuval'),c=canvas.getContext('2d'),img=new Image();img.src='/img/kuzgo.webp';
const views=['menu','play','result','archive'];
function cleanGuest(){guest=null;save(null);try{localStorage.removeItem('kuzgun-mangala-room-v1');localStorage.removeItem('kuzgun-mangala-invite-v1')}catch{}}
async function api(action,params={},retryAnon=false){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),10000);
 try{
  const headers={'content-type':'application/json','apikey':PUBLIC_ANON,'authorization':'Bearer '+PUBLIC_ANON};if(guest?.token)headers['x-kuzgun-guest']=guest.token;
  const r=await fetch(ENDPOINT,{method:'POST',body:JSON.stringify({action,...params}),headers,signal:ctrl.signal});const data=await r.json();
  if(!r.ok){if(r.status===401){cleanGuest();if(retryAnon)return api(action,params,false)}const e=new Error(data.error||'Bağlantı kurulamadı.');e.status=r.status;throw e}return data;
 }catch(e){if(e.name==='AbortError')throw Error('Bağlantı gecikti.');throw e}finally{clearTimeout(timeout)}
}
function show(v){
 nav++;clearTimeout(finishTimer);screen=v;document.body.dataset.view=v;for(const x of views)$(x+'-view').hidden=x!==v;
 $('progress').hidden=v!=='play';$('lives').hidden=v!=='play'||!run?.game.hard;$('back').setAttribute('aria-label',v==='menu'?'Kelime Rotası menüsüne dön':'Sıralamalı sefer menüsüne dön');
 $('network').hidden=true;scrollTo(0,0);if(v==='play')resize();window.KuzgunMusic?.setActive(!document.hidden&&window.Ses?.acik!==false&&v!=='archive');
}
function resize(){
 const W=innerWidth,H=innerHeight,p=Math.min(2,devicePixelRatio||1);if(canvas.width!==Math.round(W*p)||canvas.height!==Math.round(H*p)){canvas.width=Math.round(W*p);canvas.height=Math.round(H*p)}
 c.setTransform(p,0,0,p,0,0);
 if(screen==='play'&&puzzle){
  const wide=W>H&&(H<550||W>=900),r=$('play-panel').getBoundingClientRect();sceneWidth=wide?r.left:W;
  g=C.layout(puzzle,sceneWidth,H,wide&&H<551?12:57,wide?H-10:r.top);findPerch();cells();
 }
}
function refreshPuzzle(){
 const a=run.game; // Only lengths and server-revealed letters create the display geometry.
 puzzle={...a.puzzle,id:1,entries:a.puzzle.entries.map(e=>({...e,answer:Array.from({length:e.length},(_,i)=>a.letters[(e.x+(e.dir==='across'?i:0))+','+(e.y+(e.dir==='down'?i:0))]||'X').join('')}))};
}
function findPerch(){
 if(!g||!puzzle)return;const active=puzzle.entries.find(e=>e.id===run.game.active),spots=E.positions(active),board=E.cells(puzzle),options=[];
 for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++){if(board.has(x+','+y))continue;const cx=g.x+(x+.5)*g.s,cy=g.y+(y+.5)*g.s;if(cx<42||cx>sceneWidth-42||cy<88||cy>g.bottom-52)continue;const a=Math.min(...spots.map(i=>Math.hypot(x-i.x,y-i.y))),b=Math.min(...[...board.values()].map(i=>Math.hypot(x-i.x,y-i.y)));options.push({x:x+.5,y:y+.5,score:a*2+b})}
 options.sort((a,b)=>b.score-a.score);perch=options[0]||{x:.5,y:.5};const alt=options.find(x=>Math.hypot(x.x-perch.x,x.y-perch.y)>2);park=alt?{x:g.x+alt.x*g.s,y:g.y+alt.y*g.s,angle:Math.PI/2}:null;
}
function cells(){
 const a=run.game,active=puzzle.entries.find(e=>e.id===a.active),keys=new Set(E.positions(active).map(x=>x.key));
 $('cells').replaceChildren(...[...E.cells(puzzle).values()].map(d=>{const b=document.createElement('button');b.type='button';b.style.left=(g.x+d.x*g.s)+'px';b.style.top=(g.y+d.y*g.s)+'px';b.style.width=g.s+'px';b.style.height=g.s+'px';b.dataset.key=d.key;
 const activeCell=keys.has(d.key)&&d.key!==a.stolen&&!d.entries.some(id=>a.solved.includes(id));
 b.disabled=!activeCell||a.status!=='playing';b.dataset.cursor=String(a.cursor===d.key);b.setAttribute('aria-label','Sokak taşı '+d.key.replace(',',', ')+', '+(a.letters[d.key]||'boş'));
 b.onclick=()=>act(a.typed[d.key]?{type:'erase',key:d.key}:{type:'select',key:d.key});return b}))
}
function say(s){speech={text:s,until:now()+3200};$('spoken').textContent=s}
function draw(t){
 const W=innerWidth,H=innerHeight;const pixel=Math.min(2,devicePixelRatio||1);if(canvas.width!==Math.round(W*pixel)||canvas.height!==Math.round(H*pixel))resize();
 if(screen==='play'&&g&&run){
  const a=run.game;let routeBuild=null,ripple=null,cart=tram;
  if(wave){const u=reduce?wave.duration:t-wave.t,len=wave.places.length;ripple=Object.fromEntries(wave.places.map((x,i)=>[x.key,(u-i*45)/180]));routeBuild={id:wave.id,len:Math.min(len,Math.max(1,Math.floor(u/45)+1))};
   cart={id:wave.id,at:Math.min(len-1,Math.max(0,(u-120)/95))};if(u>=wave.duration){tram=cart;wave=null;ripple=null;routeBuild=null;sound('durak')}}
  const sh=shake?Math.max(0,1-(t-shake)/300):0;if(sh&&cart)cart={...cart,at:Math.max(0,cart.at-.5*Math.sin(Math.PI*sh))};
  C.city(c,{W,H,sceneWidth,grid:g,puzzle,solved:a.solved,active:a.active,letters:a.letters,stolen:a.stolen,tram:cart,park:!cart&&!wave?park:null,
   wave:ripple,routeBuild,pulse:pulse&&{key:pulse.key,progress:(t-pulse.t)/150},shake:reduce?0:sh,kuzgo:perch&&{...perch,letter:a.stolen?'?':null,bubble:speech&&t<speech.until?speech.text:null,flight:a.stolen&&t-flightAt<230&&!reduce?{from:a.stolen,p:(t-flightAt)/230}:null},t:reduce?0:t/1000});
 }else{
  const landscape=W>H&&H<550,w=landscape?Math.round(W*.55):W,base=screen==='result'?(landscape?H-15:$('finish-vista').getBoundingClientRect().bottom-9):screen==='menu'?(landscape?H-18:$('billboard').getBoundingClientRect().height-9):$('rank-station').getBoundingClientRect().bottom-8;
  c.fillStyle='#1b1846';c.fillRect(0,0,W,H);c.save();c.beginPath();c.rect(0,0,w,H);c.clip();C.evening(c,{W:w,H,base:Math.max(160,base),t:reduce?0:t/1000,kuzgoImage:screen==='menu'?img:null,result:screen==='result',theme:run?.game.puzzle.theme||''});c.restore();
 }
 raf=requestAnimationFrame(draw)
}
function render(){
 const a=run.game;refreshPuzzle();$('stop').textContent=Math.min(6,a.solved.length+1)+'. durak';$('points').textContent=fmt(a.score)+' puan';$('clue').textContent=a.clue;
 $('lives').hidden=!a.hard;$('lives').textContent='Can '+Math.max(0,3-a.mistakes);
 $('undo').textContent=a.stolen?'Harfi geri al −20':'Harfi geri al';$('undo').disabled=!a.stolen&&!Object.keys(a.typed).length;$('ask').disabled=a.hard||a.usedAsk||a.status!=='playing';$('ask').textContent=a.usedAsk?'Kuzgo hakkın bitti':"Kuzgo'ya sor";
 $('tiles').classList.toggle('q-keyboard',a.hard);$('tiles').replaceChildren(...a.rack.map((letter,i)=>{const b=document.createElement('button');b.className='tile';b.disabled=!letter||a.status!=='playing';b.textContent=letter||'';b.dataset.slot=i;b.setAttribute('aria-label',letter?'Harf '+letter:'Boş taş');b.onclick=()=>act(a.hard?{type:'letter',letter}:{type:'tile',slot:i},b);return b}));
 $('progress').replaceChildren(...puzzle.entries.map(e=>{const i=document.createElement('i');i.className=a.solved.includes(e.id)?'done':e.id===a.active?'now':'';return i}));$('progress').setAttribute('aria-label',a.solved.length+' / 6 durak');
 if(seen!==a.active){seen=a.active;flightAt=now();if(a.stolen){say('Bir harf bende, kalanı sende!');sound('kap')}}
 resize();
}
function fly(letter,rect,key,reverse=false){if(reduce||!g||!rect)return;const [x,y]=key.split(',').map(Number),[cx,cy]=C.center(g,x,y),sz=Math.min(g.s*.82,36),d=document.createElement('div');d.className='fly';d.textContent=letter;d.style.cssText='width:'+sz+'px;height:'+sz+'px;left:'+(rect.left+rect.width/2-sz/2)+'px;top:'+(rect.top+rect.height/2-sz/2)+'px';document.body.append(d);
 const dx=cx-(rect.left+rect.width/2),dy=cy-(rect.top+rect.height/2);const anim=d.animate([{transform:'scale(1.2)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.98)'}],{duration:140,easing:'cubic-bezier(.15,.8,.2,1)',direction:reverse?'reverse':'normal'});anim.finished.catch(()=>{}).finally(()=>d.remove())
}
function impact(event,rect){
 if(!event)return;if(event.placed){pulse={key:event.placed.key,t:now()+(reduce?0:140)};fly(event.placed.letter,rect,event.placed.key);sound('tas')}
 if(event.removed){const b=[...$('tiles').children].find(b=>b.textContent===event.removed.letter)||$('tiles').firstElementChild;fly(event.removed.letter,b?.getBoundingClientRect(),event.removed.key,true);sound('geri')}
 if(event.hint){say((event.hint.sure===2?'Bunu bilirim: ':event.hint.sure===1?'Galiba ':'Sallıyorum: ')+event.hint.letter);sound('gakMerak')}
 if(event.type==='recover'){say('Peki, geri verdim.');sound('birak')}
 if(event.outcome==='wrong'||event.outcome==='lost'){shake=now();say('Şu kavşağı bir daha düşün.');sound('fren');for(const x of event.dropped||[]){const b=[...$('tiles').children].find(b=>b.textContent===x.letter)||$('tiles').firstElementChild;fly(x.letter,b?.getBoundingClientRect(),x.key,true)}}
 if(event.outcome==='correct'||event.outcome==='won'){wave={id:event.id,places:event.route,t:now(),duration:Math.min(1400,220+event.route.length*95)};say(event.bonus?'Tamam, harf senin!':'Zil çaldı, yol açık!');sound('ray');if(event.bonus)sound('birak');setTimeout(()=>{if(screen==='play'){sound('zil');sound('git')}},120)}
}
function enter(r){
 run=r;mode=r.mode;seen=null;tram=null;wave=null;shake=null;pulse=null;speech=null;refreshPuzzle();
 if(r.game.status!=='playing'){result();return}
 show('play');if(r.game.solved.length){const id=r.game.solved.at(-1),e=puzzle.entries.find(e=>e.id===id);tram={id,at:e.answer.length-1}}render()
}
function notice(t){$('network-msg').textContent=t;$('network').hidden=false}
async function act(move,button){
 if(busy||screen!=='play'||run.game.status!=='playing')return;busy=true;const n=nav,rect=button?.getBoundingClientRect();$('tiles').setAttribute('aria-busy','true');
 try{const r=await api('move',{mode,id:run.id,revision:run.revision,move});if(n!==nav)return;run=r;render();impact(r.event,rect);$('network').hidden=true;if(r.game.status!=='playing'){const delay=reduce?0:Math.min(1400,220+(r.event?.route?.length||0)*95);finishTimer=setTimeout(result,delay);$('tuval').onclick=result}}
 catch(e){if(n===nav){if(e.status===401){show('menu');$('menu-msg').textContent='Misafir oturumu kapandı. Tekrar katılabilirsin.'}else notice(e.message)}}finally{busy=false;$('tiles').removeAttribute('aria-busy')}
}
async function resume(){if(busy||screen!=='play')return;busy=true;const n=nav;try{const r=await api('read',{mode});if(n===nav&&r){enter(r);$('network').hidden=true}else if(n===nav)notice('Sefer bulunamadı.')}catch(e){if(n===nav)notice(e.message)}finally{busy=false}}
$('retry').onclick=resume;$('undo').onclick=()=>act(run.game.stolen?{type:'recover'}:{type:'erase'});$('ask').onclick=()=>act({type:'ask'});
document.addEventListener('keydown',e=>{if(screen!=='play'||e.altKey||e.ctrlKey||e.metaKey||e.repeat||busy)return;if(e.key==='Backspace'){e.preventDefault();act({type:'erase'});return}if(e.key.length!==1)return;const key=E.normalize(e.key);if(run.game.hard){if(run.game.rack.includes(key)){e.preventDefault();act({type:'letter',letter:e.key})}}else{let i=run.game.rack.indexOf(key);if(i>=0){e.preventDefault();act({type:'tile',slot:i},$('tiles').children[i])}}});
async function choose(m){
 if(busy)return;pendingMode=m;$('menu-msg').textContent='';busy=true;const n=nav;
 try{if(guest){const r=await api('read',{mode:m});if(n!==nav)return;if(r){enter(r);return}}if(n===nav)$('consent').showModal()}
 catch(e){if(n===nav){if(e.status===401)$('consent').showModal();else $('menu-msg').textContent=e.message}}finally{busy=false}
}
$('normal').onclick=()=>choose('normal');$('hard').onclick=()=>choose('hard');
$('cancel').onclick=()=>$('consent').close();
$('accept').onclick=async()=>{if(busy)return;busy=true;$('accept').disabled=true;const n=nav;
 try{if(!guest){guest=await api('consent',{policy:'rank-v1'});save(guest)}const r=await api('start',{mode:pendingMode,policy:'word-public-score-v1'});$('consent').close();if(n===nav)enter(r)}
 catch(e){$('consent').close();if(n===nav)$('menu-msg').textContent=e.message}finally{busy=false;$('accept').disabled=false}
};
function result(){if(!run||run.game.status==='playing')return;clearTimeout(finishTimer);$('tuval').onclick=null;const a=run.game,n=a.score,won=a.status==='won';$('finish-title').textContent=won?'Son durak!':'Sefer yarıda kaldı';$('finish-line').textContent=a.puzzle.theme+' · '+a.solved.length+'/6 durak';$('ticket-head').textContent='SIRALAMALI BİLET · '+run.day.split('-').reverse().join('.');$('ticket-score').textContent=fmt(n);$('stamp').replaceChildren(document.createTextNode(n>=850?'ALTIN':n>=700?'GÜMÜŞ':n>=500?'BRONZ':'YOLCU'),document.createElement('br'),document.createTextNode('BİLET'));
 $('ticket-marks').replaceChildren(...a.puzzle.entries.map(e=>{const b=document.createElement('span');b.className=a.solved.includes(e.id)?(a.attempts[e.id]?'bad':''):'empty';b.textContent=a.solved.includes(e.id)?a.letters[e.x+','+e.y]:'–';return b}));$('result-quip').textContent=won?'Rayları ben bile karıştırırdım.':'Yarın yine aynı yerdeyim.';$('next-line').textContent='Puan sunucuda kaydedildi. Tekrar için antrenman açık.';sound(won?'kazan':'kaybet');show('result')
}
function row(r){const li=document.createElement('li');li.className='rank-row'+(r.own?' own':'');const rank=document.createElement('strong');rank.textContent='#'+r.rank;const name=document.createElement('span');name.textContent=r.alias+(r.own?' · sen':'');const detail=document.createElement('small');detail.textContent=fmt(r.games)+' sefer · '+fmt(r.mistakes)+' hata';name.append(detail);const pts=document.createElement('b');pts.textContent=fmt(r.score);li.append(rank,name,pts);return li}
async function list(){const n=nav,ticket=++listTick;for(const m of ['normal','hard'])$('rank-'+m).setAttribute('aria-pressed',String(m===listMode));for(const p of ['day','week','all'])$('rank-'+p).setAttribute('aria-pressed',String(p===period));$('rank-rows').replaceChildren();$('rank-mine').hidden=true;$('rank-empty').textContent='Biletler geliyor...';
 try{const r=await api('list',{mode:listMode,period},true);if(n!==nav||ticket!==listTick)return;$('rank-date').textContent=fmt(r.count)+' yolcu · '+r.day.split('-').reverse().join('.');$('rank-rows').replaceChildren(...r.rows.map(row));$('rank-empty').textContent=r.count?'':'Henüz tamamlanan bilet yok. İlk sefer senin olabilir.';if(r.mine&&!r.rows.some(x=>x.own)){$('rank-mine').replaceChildren(row(r.mine));$('rank-mine').hidden=false}}
 catch(e){if(n===nav&&ticket===listTick)$('rank-empty').textContent=e.message}
}
let listTick=0;const openList=()=>{show('archive');list()};
$('leader').onclick=openList;$('again').onclick=()=>{listMode=mode;period='day';openList()};$('share').onclick=()=>location.href='./';$('result-menu').onclick=() => show('menu');
for(const m of ['normal','hard'])$('rank-'+m).onclick=()=>{listMode=m;list()};for(const p of ['day','week','all'])$('rank-'+p).onclick=()=>{period=p;list()};
$('rank-back').onclick=()=>show('menu');$('back').onclick=()=>{if(screen==='menu')location.href='./';else show('menu')};
let deletePending=false;$('privacy').onclick=()=>{deletePending=false;$('guest-name').textContent=guest?'Bilet adı: '+guest.alias:'Henüz misafir bileti yok.';$('remove').hidden=!guest;$('remove').textContent='Misafir oturumunu ve skorları sil';$('privacy-msg').textContent='';$('privacy-dialog').showModal()};
$('close-privacy').onclick=()=>$('privacy-dialog').close();
$('remove').onclick=async()=>{if(!guest||busy)return;if(!deletePending){deletePending=true;$('remove').textContent='Evet, tüm misafir verilerini sil';$('privacy-msg').textContent='Mangala odaları ve bu misafirin bütün skorları da silinecek.';return}busy=true;try{await api('remove');cleanGuest();$('privacy-dialog').close();$('menu-msg').textContent='Misafir oturumu ve bağlı skorlar silindi.'}catch(e){$('privacy-msg').textContent=e.message}finally{busy=false}};
window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>window.KuzgunMusic?.setActive(!document.hidden&&window.Ses?.acik!==false&&screen!=='archive'));document.querySelector('[data-ses]').addEventListener('click',()=>setTimeout(()=>window.KuzgunMusic?.setActive(window.Ses?.acik!==false&&screen!=='archive'),0));
show('menu');resize();for(const id of ['normal','hard','leader'])$(id).disabled=false;raf=requestAnimationFrame(draw);
})();
