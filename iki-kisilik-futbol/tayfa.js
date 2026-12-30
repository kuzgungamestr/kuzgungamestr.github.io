'use strict';
// Davetli, sıralamasız arkadaş maçları. Hızlı maçın oda protokolünden ayrıdır.
const Tayfa=(()=>{
 const $=id=>document.getElementById(id), root=document.createElement('section');
 root.id='tayfa';root.hidden=true;document.body.append(root);
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('t5-'+k))??d}catch{return d}};
 const save=(k,v)=>{try{localStorage.setItem('t5-'+k,JSON.stringify(v))}catch{}};
 const clean=v=>String(v??'').replace(/[^0-9a-zA-ZçÇğĞıİöÖşŞüÜ _-]/g,'').trim().slice(0,12);
 const clamp=(v,n)=>Number.isInteger(+v)&&+v>=0&&+v<n?+v:0;
 const fields=['Keçiören • Duvar','Etlik • Projektörler','Ulus • Çarşı','Mamak • Yokuş','Gölbaşı • Rüzgâr','Kızılay • Gece','Ankara • Kar','Okul bahçesi'];
 const formats={series:'İki galibiyet',king:'Kazanan kalır',cup:'Eleme kupası',league:'Mini lig',team:'2’ye 2',single:'Tek maç'};
 const rules={classic:'Klasik',gold:'Altın gol',volley:'Vole çift sayılır',head:'Sadece kafa',narrow:'Dar sokak',bird:'Kuzgo sahada',double:'İki top',penalty:'Penaltı düellosu',post:'Direk avı'};
 const emoji=['👏','😂','🔥','😱','🐦','Haydi!'],colors=['Mavi','Kırmızı','Yeşil','Mor','Turuncu','Siyah'];
 const btn=(a,t,c='')=>'<button data-act="'+a+'" class="'+c+'">'+t+'</button>';
 const select=(id,label,obj,v)=>'<label>'+label+'<select id="'+id+'">'+Object.entries(obj).map(([k,t])=>'<option value="'+k+'" '+(String(v)===k?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
 const profile=p=>({stripe:clamp(p?.stripe,3),boot:clamp(p?.boot,4),dance:clamp(p?.dance,3),hat:clamp(p?.hat,4),name:clean(p?.name)||'Misafir',no:clamp(p?.no,100),face:clamp(p?.face,2),col:clamp(p?.col,6)});
 let kit=profile(read('kit',{name:'Oyuncu',no:6})), code='',room,me,owner,host=false,offline=false,live=false;
 let state,s,screen='',token=0,last=0,acc=0,tx=0,lastInput=0,lastHost=0,heartbeat=0,joined=false;
 let ring=[],clip=[],replay=0,previous,received=0,held=new Map(),edge={},now=()=>performance.now();
 let inputs={},seen={},taps={},nextReaction=0,mute=read('mute',false),recents=read('history',[]);
 recents=Array.isArray(recents)?recents.filter(r=>r&&typeof r.op==='string').slice(0,80):[];
 let disconnected=false,video=null,recorder=null,exporting=null,queued=[],bannerTimer,transition=0;
 function view(key,html){
   screen=key;root.hidden=false;root.scrollTop=0;root.className=key;root.innerHTML=html;
   $('app').dataset.scene='tayfa';clear()
 }
 function clear(){held.clear();edge={};root.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
 function leave(){
   stopVideo();
   if(room){const old=room;old.send('leave').finally(()=>old.close())}room=null;live=false;token++;state=null;s=null;owner=null;joined=false;screen='';clear();
   root.hidden=true;root.innerHTML='';$('app').dataset.scene='home';window.KuzgunMusic?.setActive(false)
 }
 const frame=(title,body)=>'<div class="club"><div class="top"><b>06　/　MAHALLE MAÇI</b>'+btn('exit','Çık')+'</div><h2>'+title+'</h2>'+body+'<small id="tip" role="status"></small></div>';
 function open(invite=''){
   leave();code=invite;
   view('setup',frame(invite?'Tayfaya katıl':'Tayfa odası',
    '<div class="banner"><div><b>06</b><strong id="badgeName"></strong></div><img id="portrait" src="head'+kit.face+'.webp" alt=""></div><div class="kit">'+
    '<label>Lakap<input id="nick" maxlength="12" value="'+kit.name+'"></label><label>No<input id="number" type="number" min="0" max="99" value="'+kit.no+'"></label></div>'+
    '<details><summary>Formamı tasarla</summary><div class="grid">'+select('face','Futbolcu',['Kaptan','Golcü'],kit.face)+select('shirt','Forma',colors,kit.col)+select('stripe','Desen',['Düz','Çubuklu','Çapraz'],kit.stripe)+select('boot','Krampon',['Portakal','Buz','Limon','Mercan'],kit.boot)+select('hat','Saç bandı',['Yok','Beyaz','Sarı','Yeşil'],kit.hat)+select('dance','Gol sevinci',['Zıpla','Dön','Dans'],kit.dance)+'</div></details>'+
    (invite?btn('join','Tayfaya katıl','go'):'<label>Mahalle adı<input id="hood" maxlength="12" value="'+clean(read('hood','Keçiören'))+'"></label>'+
     btn('create','Arkadaş odası kur','go')+btn('local','Antrenman • Bilgisayara karşı')+(location.protocol==='file:'?'<input id="portable" placeholder="#tayfa=…">'+btn('portable','Davet koduyla gir'):'')+btn('history','Rekabet defteri'))+
     '<p>2–8 kişi · Sıralamasız · Odayı kuran cihaz yönetir. Lakap ve forma odada görünür. Sonuçlar bu cihazda saklanır. Online maçlar Supabase üzerinden iletilir.</p>'));
   function refresh(){
    $('portrait').src='head'+$('face').value+'.webp';
    $('badgeName').textContent=clean($('nick').value)+' • '+String(clamp($('number').value,100)).padStart(2,'0');
    root.querySelector('.banner').style.setProperty('--shirt',['#126cee','#d22f4c','#0a887e','#7935d3','#db580e','#202947'][$('shirt').value]);
   }
   for(let id of ['face','number','nick','shirt'])$(id).oninput=refresh;refresh()
 }
 function setup(action){
   kit=profile({name:$('nick').value,no:$('number').value,col:$('shirt').value,stripe:$('stripe').value,boot:$('boot').value,hat:$('hat').value,dance:$('dance').value,face:$('face').value});save('kit',kit);
   host=action!=='join';offline=action==='local';live=true;disconnected=false;
   if(host)code=MacOda.invite();
   let hood=clean($('hood')?.value)||'Mahalle';if(host)save('hood',hood);
   state={hood,phase:'lobby',mode:'series',rule:'classic',field:1,players:[],ids:[],queue:[],series:[0,0],fixtures:[],winners:[],results:[],round:0,champ:'',paused:false};
   inputs={};seen={};taps={};last=tx=lastInput=heartbeat=0;lastHost=now();transition=0;joined=host;
   view('waiting',frame('Sahaya çıkıyoruz','<p>Bağlantı kuruluyor…</p>'));
   let stamp=++token;
   if(offline){me=owner='local';add(me,kit);add('bot',{name:'Kuzgo',no:99,face:1,col:1});lobby()}
   else{
    room=MacOda.open(code,host,(type,m)=>{
     if(stamp!==token)return;
     if(type==='error')return fail(m);
     if(type==='retrying'){disconnected=true;clear();tip('Bağlantı yeniden kuruluyor…');return}
     if(type==='resumed'&&owner){disconnected=false;tip('Bağlantı yenilendi.');if(host)sendState();else room.send(joined?'ping':'hello',joined?null:kit,owner);return}
     if(type==='open'||type==='resumed'){
      disconnected=false;
      if(host){owner=me;add(me,kit);lobby()}else room.send('hello',kit);
     }else if(type==='party')receive(m)
    },true);me=room.me;
   }
   requestAnimationFrame(t=>loop(t,stamp))
 }
 function fail(msg){leave();view('error',frame('Oda kapandı','<p>'+msg+'</p>'+btn('againSetup','Yeni oda','go')))}
 function add(id,p){
   if(state.players.some(x=>x.id===id))return;
   let k=profile(p),base=k.name,count=2;while(state.players.some(x=>x.name===k.name))k.name=base.slice(0,8)+' '+count++;
   state.players.push({...k,id,wins:0,gf:0,ga:0});seen[id]=now()
 }
 const name=id=>clean(state.players.find(p=>p.id===id)?.name)||'Ayrıldı';
 const label=ids=>ids.map(name).join(' + ');
 const sides=()=>[0,1].map(i=>label(state.ids.filter((_,j)=>j%2===i)));
 const sendState=()=>room?.send('room',state);
 function lobby(){
   stopVideo();
   state.phase='lobby';s=null;window.KuzgunMusic?.setActive(false);
   let cfg=host?'<div class="grid">'+select('format','Maç biçimi',offline?{series:formats.series,single:formats.single}:formats,state.mode)+select('field','Saha',fields,state.field)+'</div>'+select('rule','Kural',rules,state.rule):
     '<p>'+formats[state.mode]+' · '+fields[state.field]+' · '+rules[state.rule]+'</p>';
   view('lobby',frame(clean(state.hood),'<strong id="count"></strong><div id="people"></div>'+
    (host&&!offline?'<div class="grid">'+btn('invite','Daveti kopyala')+btn('share','Davet gönder')+'</div>':'')+
    cfg+'<p id="desc"></p><div id="teamOrder"></div><details><summary>Saha hareketleri</summary><p>Oklar veya A/D ile koş. ↑ veya W ile zıpla. Boşlukla şut çek. Havadayken geriye koşup vurursan röveşata yaparsın.</p><p>Top ayağındayken yön değiştirerek çalım at. Yerde geri ve şutla topu sektir. Kaleye gelen sert şuta zıplarsan uzanarak kurtarırsın. 2’ye 2 maçta E ile pas ver.</p></details>'+(host?btn('start','Başlat','go'):'<p>Kaptan maçı başlatacak.</p>')+btn('history','Rekabet defteri')));
   if(host)for(let id of ['format','field','rule'])$(id).onchange=()=>{
    Object.assign(state,{mode:$('format').value,field:+$('field').value,rule:$('rule').value});roster();sendState()
   };
   roster()
 }
 function roster(){
   if(!$('count'))return;
   $('count').textContent=state.players.length+' / 8 · '+(host?'Kaptansın':'Oda açık');
   $('people').innerHTML=state.players.map(p=>'<span>'+clean(p.name)+' #'+p.no+(p.id===me?' ★':'')+'</span>').join('');
   $('teamOrder').innerHTML=state.mode==='team'&&host?btn('rotate','Takım arkadaşını değiştir'):'';
   if(state.mode==='team')$('people').innerHTML=state.players.map((p,i)=>'<span style="border-left:5px solid '+(i%2?'#ff5169':'#38adff')+'">'+clean(p.name)+(p.id===me?' ★':'')+'</span>').join('');
   $('desc').textContent=({series:'İlk iki galibiyet kupayı getirir. 2 oyuncu.',king:'30 sn • 3 gol. Üç galibiyette taç ve sıra değişimi. 3–8 kişi.',team:'1 ve 3 mavi, 2 ve 4 kırmızı. Pas için E. 4 kişi.',cup:'4 veya 8 kişi. Kazananlar finale ilerler.',league:'Herkes bir kez karşılaşır. Galibiyet 3 puan. 3–8 kişi.',single:'60 sn • 5 gol. 2 kişi.'})[state.mode]+' '+(state.rule==='head'?'Yalnız kafa vuruşları gol olur.':state.rule==='post'?'Rakibin üst direğini vur.':state.rule==='penalty'?'Üçer atış. Şut alçak, ↑ yüksek. Kalede ↑ ile sıçra.':'')
 }
 function start(){
   const order=state.players.map(p=>p.id),n=order.length,m=state.mode;
   if(m==='team'&&state.rule==='penalty')return tip('Penaltı için teke tek biçim seç.');
   if(!(m==='cup'?[4,8].includes(n):m==='team'?n===4:['league','king'].includes(m)?n>=3:n===2))return tip('Oyuncu sayısı bu biçime uymuyor.');
   for(let p of state.players)Object.assign(p,{wins:0,gf:0,ga:0});
   Object.assign(state,{ids:order.slice(0,m==='team'?4:2),fixtures:[],results:[],series:[0,0],winners:[],champ:'',streak:0,king:'',queue:order.slice(2)});
   if(m==='cup')pairs(order);
   if(m==='league'){
    const arr=order.slice();if(n%2)arr.push(null);
    for(let j=0;j<arr.length-1;j++){
      for(let i=0;i<arr.length/2;i++){let pair=[arr[i],arr[arr.length-1-i]];if(pair.every(Boolean))state.fixtures.push(pair)}
      arr.splice(1,0,arr.pop())
    }
   }
   if(state.fixtures.length)state.ids=state.fixtures.shift();
   kickOff()
 }
 function pairs(arr){for(let i=0;i<arr.length;i+=2)state.fixtures.push(arr.slice(i,i+2))}
 function kickOff(){
   const quick=['king','cup','league'].includes(state.mode);
   state.final=state.mode==='cup'&&!state.fixtures.length&&!state.winners.length;
   state.paused=false;state.phase='match';state.round++;state.votes={};state.ready=[];
   s=Derbi.fresh({team:state.mode==='team',duo:true,bird:state.rule==='bird',seed:Date.now()>>>0});
   Object.assign(s,{party:true,field:state.field,rule:state.rule,final:state.final,time:quick?30:60,target:state.rule==='gold'?1:quick?3:5,wait:2});
   begin();sendState()
 }
 function begin(){
   stopVideo();
   inputs={};acc=0;tx=0;lastInput=0;ring=[];clip=[];queued=[];previous=null;video=null;replay=0;
   Saha.reset();window.KuzgunMusic?.setActive(true);
   const i=state.ids.indexOf(me),[a,b]=sides();
   const waiting=state.mode==='king'?state.queue.indexOf(me)+1:0;
   const pad=(k,t)=>'<button aria-label="'+({left:'Sola git',right:'Sağa git',jump:'Zıpla',pass:'Pas ver',shoot:'Şut çek'})[k]+'" data-key="'+k+'">'+t+'</button>';
   view('match','<div class="strip">'+btn('exit','Çık')+'<div><b>'+a+'</b><strong id="goals">0 – 0</strong><b>'+b+'</b></div>'+btn(host?'pause':'mute',host?'Ⅱ':'♪').replace('<button','<button aria-label="'+(host?'Mola':'Ses')+'"')+'</div>'+
   '<div id="status"></div><div id="call" role="status"></div><div class="pad">'+
   (i<0?'':'<span class="hotkeys">← → Koş　↑ Zıpla　Boşluk Şut'+(state.mode==='team'?'　E Pas':'')+'</span>')+
   (i<0?emoji.map((e,j)=>btn('react'+j,e)).join(''):pad('left','‹')+pad('right','›')+'<i></i>'+pad('jump','↑')+(state.mode==='team'?pad('pass','Pas'):'')+pad('shoot','Şut'))+'</div>');
   shout(state.final?'Kupa finali!':i<0?(waiting?'Sıran • '+waiting:'Tribündesin'):i%2?'Kırmızı • Sola hücum':'Mavi • Sağa hücum')
 }
 function shout(msg){
   if(!$('call'))return;$('call').textContent=msg;clearTimeout(bannerTimer);
   bannerTimer=setTimeout(()=>{if($('call'))$('call').textContent=''},1450)
 }
 function tip(msg){if($('tip'))$('tip').textContent=msg}
 function end(){
   let w=s.winner,m=state.mode,ids=state.ids,win=ids[w],lost=ids[1-w];
   state.phase='result';state.score=s.score;state.shots=s.shots;state.saves=s.saves;state.winner=w;
   state.highlights=s.goals.map((g,i)=>(i+1)+'. '+(g.i?'Kırmızı':'Mavi')+' · '+(g.kind||'Gol')).slice(-10);
   state.lastGoal=s.goals.at(-1)?.kind||'Gol';state.assists=s.goals.filter(g=>g.assist!=null).length;
   state.series[w]++;state.results.push([...ids,...s.score]);state.results=state.results.slice(-32);
   for(let j=0;j<ids.length;j++){let p=state.players.find(p=>p.id===ids[j]);p.wins+=+(j%2===w);p.gf+=s.score[j%2];p.ga+=s.score[1-j%2]}
   if(m==='king'){
    state.streak=state.king===win?state.streak+1:1;state.king=win;state.queue.push(lost);
    if(state.streak===3){state.queue.push(win);state.next=[state.queue.shift(),state.queue.shift()];state.king='';state.crown=name(win)}
    else{state.next=[win,state.queue.shift()];state.crown=''}
   }
   if(m==='cup'){
     state.winners.push(win);
     if(!state.fixtures.length){
       if(state.winners.length===1)state.champ=name(win);
       else{pairs(state.winners);state.winners=[]}
     }
   }
   if(m==='league'&&!state.fixtures.length){
     const top=ranking()[0];state.champ=ranking().filter(p=>p.wins===top.wins&&p.gf-p.ga===top.gf-top.ga&&p.gf===top.gf).map(p=>p.name).join(' · ')
   }
   if(m==='series'&&state.series[w]===2)state.champ=name(win);
   showResult();sendState()
 }
 const ranking=()=>[...state.players].sort((a,b)=>b.wins-a.wins||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);
 function comment(){
   if(state.champ)return 'Kupa sahibini buldu! Bu geceyi deftere yazdım.';
   if(state.assists)return 'O pası gördünüz mü? '+state.assists+' asist!';
   if(state.lastGoal==='Röveşata')return 'Bu röveşatayı mahalle bir hafta konuşur!';
   if(state.series[0]===1&&state.series[1]===1)return 'Bir bir! Son maç kupayı belirleyecek.';
   if(state.score.includes(0))return 'Kaleye kilidi kim vurdu?';
   if(Math.abs(state.score[0]-state.score[1])===1)return 'Bir gol fark! Şu son pozisyonu tekrar izleyelim.';
   return 'Son sözü '+clean(state.lastGoal).toLocaleLowerCase('tr')+' söyledi.'
 }
 function votes(){
   if(!$('votes'))return;
   const options=state.highlights||[],counts=options.map((_,i)=>Object.values(state.votes).filter(j=>j===i).length);
   $('votes').innerHTML=state.players.length<=state.ids.length||!options.length?'':'<summary>Tribünün golü • '+Object.keys(state.votes).length+' oy</summary>'+options.map((x,i)=>btn('vote'+i,String(x).replace(/[<>&]/g,'')+' ('+counts[i]+')')).join('')
 }
 function showResult(){
   stopVideo();
   window.KuzgunMusic?.setActive(false);
   const [a,b]=sides(),m=state.mode,score=state.score.join(' – '),title=state.champ?'🏆 '+state.champ:state.crown?'👑 '+clean(state.crown):sides()[state.winner]+' kazandı';
   if(screen==='match'&&state.ids.includes(me)){
    recents.unshift({a,b,score,date:new Date().toLocaleDateString('tr'),goal:clean(state.lastGoal),mode:m,won:state.ids.indexOf(me)%2===state.winner,op:sides()[1-state.ids.indexOf(me)%2],gf:state.score[state.ids.indexOf(me)%2],ga:state.score[1-state.ids.indexOf(me)%2],hood:clean(state.hood)});
    recents=recents.slice(0,80);save('history',recents)
   }
   if(screen==='match'&&m==='league'&&state.champ){
    const book=read('seasons',[]);
    const row={hood:clean(state.hood),date:new Date().toLocaleDateString('tr'),players:ranking().map(p=>({name:clean(p.name),wins:p.wins,gf:p.gf,ga:p.ga}))};
    save('seasons',[row,...(Array.isArray(book)?book:[])].slice(0,20))
   }
   if(screen==='match'&&state.champ){
    const titles=read('titles',[]);
    if(Array.isArray(titles))save('titles',[{hood:clean(state.hood),champ:clean(state.champ),mode:m,date:new Date().toLocaleDateString('tr')}].concat(titles).slice(0,20))
   }
   let next=m==='king'?state.next:state.fixtures[0];
   let stats=['league','cup','king'].includes(m)?'<ol>'+ranking().map(p=>'<li>'+clean(p.name)+' · '+p.wins*3+' puan · '+p.gf+'–'+p.ga+'</li>').join('')+'</ol>':'<p>Seri　'+state.series.join(' – ')+'</p>';
   view('result',frame(title.replace(/[<>&]/g,''),(state.champ?'<div class="trophy"><img src="/img/kuzgo.webp" alt="Kuzgo"><span>🏆</span></div>':'')+'<div class="finish"><img src="head'+state.players.find(x=>x.id===state.ids[0]).face+'.webp" alt=""><b>'+score+'</b><img src="head'+state.players.find(x=>x.id===state.ids[1]).face+'.webp" alt=""></div><div class="captions"><b>'+a+'</b><b>'+b+'</b></div>'+
    '<div class="numbers">'+[['Şut',state.shots],['Kurtarış',state.saves]].map(([label,v])=>'<div>'+v[0]+'<b>'+label+'</b>'+v[1]+'</div>').join('')+'</div>'+
    '<div class="comment"><img src="/img/kuzgo.webp" alt="Kuzgo"><span>'+comment()+'</span></div>'+stats+
    (next?'<p>Sırada　'+label(next)+'</p>':'')+
    (state.champ?(host?btn('return','Odaya dön','go'):'<p>Kaptan odayı açacak.</p>'):next&&!host?'<small>Kaptan maçı başlatacak.</small>':btn('next',next?'Sıradaki maç':'Rövanş','go'))+
    '<div class="grid">'+(clip.length?btn('replay','Son golü izle'):'')+btn('card','Skoru paylaş')+'</div>'+(clip.length&&window.MediaRecorder&&$('arena').captureStream?btn('video',video?'Klibi kaydet / paylaş':'Dikey klip oluştur'):'')+btn('history','Rekabet defteri')+'<details id="votes"></details>'));votes()
 }
 function next(id){
   if(state.phase!=='result'||state.champ)return;
   if(['league','cup','king'].includes(state.mode)){
    if(id!==owner)return;
    state.ids=state.mode==='king'?state.next:state.fixtures.shift()
   }else{
    if(!state.ready.includes(id))state.ready.push(id);
    if(!offline&&!state.ids.every(x=>state.ready.includes(x))){tip('Rövanş bekleniyor…');sendState();return}
   }
   kickOff()
 }
 function receive({me:id,type,data:d,host:captain}){
   if(!live)return;
   if(host){
     if(captain)return;
     if(type==='hello'){
       if(!state.players.some(p=>p.id===id)){
         if(state.players.length>=8||state.phase!=='lobby')return room.send('full',null,id);
         add(id,d);roster()
       }
       sendState();return
     }
     if(!state.players.some(p=>p.id===id))return;
     seen[id]=now();
     if(type==='leave')return remove(id);
     if(type==='vote'&&state.phase==='result'&&!state.ids.includes(id)&&Number.isInteger(d)&&d>=0&&d<state.highlights.length){state.votes[id]=d;sendState();votes();return}
     if(type==='next'&&d===state.round)return next(id);
     if(type==='input'&&d?.r===state.round&&state.ids.includes(id)){
       const old=inputs[id]||{};
       inputs[id]={axis:Math.sign(+d.axis||0),jump:old.jump||!!d.jump,shoot:old.shoot||!!d.shoot,pass:old.pass||!!d.pass,lob:old.lob||!!d.lob,at:now()}
     }
     if(type==='react'&&now()-(taps[id]||-2000)>1200){
       taps[id]=now();const msg=name(id)+' '+emoji[clamp(d,emoji.length)];
       if(!mute)shout(msg);room.send('cheer',msg)
     }
     return
   }
   if(!captain||owner&&owner!==id)return;
   if(type==='full')return fail('Oda dolu veya maç başladı.');
   if(type==='room'&&Array.isArray(d?.players)&&d.players.some(p=>p.id===me)){
    if(!Array.isArray(d.fixtures)||!Array.isArray(d.series)||!Array.isArray(d.queue)||!Array.isArray(d.ids)||d.players.some(p=>typeof p?.id!=='string')||d.phase!=='lobby'&&(d.ids.length!==(d.mode==='team'?4:2)||d.ids.some(x=>!d.players.some(p=>p.id===x))))return;
    if(!['lobby','match','result'].includes(d.phase)||d.phase==='result'&&(!Array.isArray(d.highlights)||d.highlights.length>10||!d.votes||!d.score||!d.shots||!d.saves||!Array.isArray(d.ready))||!Number.isInteger(d.field)||!fields[d.field]||![d.score,d.shots,d.saves,d.series].every(a=>a===undefined||Array.isArray(a)&&a.length===2&&a.every(Number.isFinite))||!d.players.every(p=>p&&[p.no,p.wins,p.ga,p.gf].every(Number.isFinite))||!Number.isInteger(d.round)||!Number.isInteger(d.assists??0)||!Object.hasOwn(formats,d.mode)||!Object.hasOwn(rules,d.rule)||!Array.isArray(d.ids)||d.players.length>8)return;
    owner=id;joined=true;lastHost=now();
    d.players=d.players.map(p=>({...p,...profile(p)}));
    const configChange=state.players.map(p=>p.id).join()!==d.players.map(p=>p.id).join()||state.field!==d.field||state.mode!==d.mode||state.rule!==d.rule;
    const changed=state.round!==d.round||state.phase!==d.phase;state=d;
    if(changed||screen==='waiting'||configChange&&screen==='lobby'){
     if(d.phase==='match'){s=null;begin()}
     else if(d.phase==='result')showResult();
     else lobby()
    }else if(screen==='lobby'&&$('count').textContent.split(' ')[0]!==String(d.players.length))roster();
    else if(screen==='result'&&state.ready.length)tip(state.ready.length+' / '+state.ids.length+' rövanşa hazır');
    if(screen==='result')votes();
    return
   }
   if(id!==owner)return;lastHost=now();
   if(type==='leave')return transfer();
   if(type==='cheer'&&!mute)shout(String(d).slice(0,26));
   if(type==='snap'&&state.phase==='match'&&d?.r===state.round&&d.p?.length===state.ids.length&&d.b){
    previous=s;received=now();s=d;
    for(let event of d.fx||[])effect(event);
    capture()
   }
 }
 function transfer(){
    const remaining=state.players.filter(p=>p.id!==owner);
    if(!remaining.some(p=>p.id===me))return fail('Davet süresi doldu.');
    owner=remaining[0].id;state.players=remaining;lastHost=now();host=owner===me;
    if(host){room.captain();for(let p of remaining)seen[p.id]=now()}
    state.results=[];state.ids=[];state.phase='lobby';lobby();
    if(host)sendState();
    tip(host?'Kaptan ayrıldı. Oda sende. Yarım maç sayılmadı.':'Kaptan değişti. Yeni maç bekleniyor.')
 }
 function remove(id){
    state.players=state.players.filter(p=>p.id!==id);delete seen[id];
    if(state.phase!=='lobby'){
      stopVideo();state.results=[];lobby();tip('Bir oyuncu ayrıldı. Oda açık.')
    }else if(screen==='lobby')roster();
    sendState()
 }
 function effect(e){
   Saha.event(e);
   let fx={kick:'sut',volley:'sut',save:'kurtaris',bird:'kuzgoKon',goal:'gol',head:'topAl',post:'duvar'};
   if(fx[e.type])window.Ses?.cal(fx[e.type]);
   if(e.type==='goal'){clip=ring.concat([structuredClone(packet())]);shout((e.i?'Kırmızı':'Mavi')+' • '+(e.kind||'Gol')+'!')}
   if(e.type==='bird')shout('Kuzgo topu sektirir!');
   if(e.type==='post')shout('Direkten döndü!');
   if(e.type==='save')shout('Kurtardı!');
   if(e.type==='extra')shout('Altın gol!');
 }
 function packet(){
   let {p,b,phase,time,score,scorer,bird,age,team,field,rule,final}=s;
   return {second:s.second,attempt:s.attempt,pen:s.pen,p,b,phase,time,score,scorer,bird,age,team,field,rule,final,street:0,party:true,duo:true,r:state.round}
 }
 function capture(){
   if(s.phase!=='play')return;
   ring.push(structuredClone(packet()));if(ring.length>58)ring.shift()
 }
 function draw(q,t){
    const localSeat=state.ids.indexOf(me);
    Saha.draw({...q,localSeat,kits:state.ids.map(id=>state.players.find(p=>p.id===id))},t)
 }
 function simulate(t,delta){
   if(screen!=='match')return;
   const index=state.ids.indexOf(me);
   if(index>=0){
    const keys=[...held.values()],input={axis:+keys.includes('right')-keys.includes('left'),...edge,r:state.round};
    if(host){inputs[me]=input;if(acc+delta>=Derbi.dt)edge={}}
    else if(t-lastInput>85||input.axis!==transition||edge.shoot||edge.jump){
     room.send('input',input,owner);lastInput=t;transition=input.axis;edge={}
    }
   }
   const missing=disconnected||host&&!offline&&state.ids.some(id=>id!==me&&t-seen[id]>2400);
   if(host&&!state.paused&&!missing){
    acc+=delta;
    while(acc>=Derbi.dt&&s.phase!=='end'){
     const data=state.ids.map(id=>id==='bot'?Derbi.bot(s,1):inputs[id]&&!(t-inputs[id].at>350)?inputs[id]:{});
     Derbi.tick(s,data);acc-=Derbi.dt;
     for(let x of data)x.jump=x.shoot=x.pass=x.lob=false;
     for(let e of s.events){if(e.type==='goal')e.kind=s.goals.at(-1).kind;effect(e);queued.push(e)}
    }
    if(t-tx>54||s.phase==='end'){
     capture();room?.send('snap',{...packet(),fx:queued.slice(-9)});queued=[];tx=t
    }
    if(s.phase==='end'){end();return}
   }
   if(!s)return;
   let show=s;
   if(!host&&previous&&previous.phase===s.phase&&s.phase==='play'){
     let f=Math.max(0,Math.min(1,(t-received)/62)),blend=(a,b)=>({...b,x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f});
     show={...s,p:s.p.map((p,i)=>blend(previous.p[i],p)),b:blend(previous.b,s.b)}
   }
   draw(show,t);
   $('goals').textContent=s.score.join(' – ');
   $('status').textContent=missing?'Bağlantı yenileniyor…':state.paused?'Mola':!host&&t-lastHost>1500?'Bağlantı bekleniyor…':s.rule==='penalty'?((s.attempt||0)%2?'Kırmızı':'Mavi')+' vuruyor • '+Math.ceil(s.time)+' sn • '+(index===((s.attempt||0)%2)?'Şut / ↑+Şut':'↑ Kaleci') :Math.ceil(s.time)+' sn　·　'+fields[state.field].split(' •')[0]+'　·　'+(index<0?'Tribün':rules[state.rule])
 }
 function loop(t,stamp){
   if(stamp!==token||!live)return;
   const dt=last?Math.max(0,Math.min(.075,(t-last)/1000)):0;last=t;
   if(!offline&&t-heartbeat>950){
     heartbeat=t;
     if(host){
       for(let p of state.players)if(p.id!==me&&t-seen[p.id]>17000)remove(p.id);
       if(state.players.length>1)sendState()
     }else{
       if(t-lastHost>17000){if(joined)transfer();else return fail('Kaptana ulaşılamıyor. Yeni davet iste.')}
       room.send(joined?'ping':'hello',joined?null:kit,owner||'')
     }
   }
   if(screen==='watch'){
     const i=Math.floor((t-replay)/(exporting?5900/clip.length:94));
     if(i>=clip.length)showResult();else if(i>=0){draw(clip[i],t);exporting?.()}
   }else if(state.phase==='match')simulate(t,dt);
   requestAnimationFrame(v=>loop(v,stamp))
 }
 function stopVideo(){
   if(recorder?.state==='recording')recorder.stop();
   recorder=null;exporting=null
 }
 function makeVideo(){
   if(!clip.length)return;
   const canvas=document.createElement('canvas');canvas.width=540;canvas.height=960;
   const ctx=canvas.getContext('2d'),round=state.round,generation=token;
   try{
     const stream=canvas.captureStream(25);
     const rec=new MediaRecorder(stream,{videoBitsPerSecond:2400000}),pieces=[];
     rec.ondataavailable=e=>{if(e.data.size)pieces.push(e.data)};
     rec.onstop=()=>{
       stream.getTracks().forEach(t=>t.stop());
       if(token!==generation||round!==state?.round||!pieces.length||screen!=='result')return;
       const type=rec.mimeType.split(';')[0];
       video=new File(pieces,['mahalle-gol.',type.includes('mp4')?'mp4':'webm'].join(''),{type});
       const button=root.querySelector('[data-act=video]');if(button)button.textContent='Klibi kaydet / paylaş'
     };
     exporting=()=>{
       const arena=$('arena'),h=Math.min(960,540*arena.height/arena.width);
       ctx.fillStyle='#0a1738';ctx.fillRect(0,0,540,960);ctx.drawImage(arena,0,(960-h)/2,540,h);
       ctx.fillStyle='#071838e6';ctx.fillRect(0,0,540,155);ctx.fillRect(0,830,540,130);
       ctx.textAlign='center';ctx.fillStyle='#ffdc51';ctx.font='900 39px sans-serif';ctx.fillText('MAHALLE MAÇI',270,74);
       ctx.fillStyle='white';ctx.font='700 25px sans-serif';ctx.fillText(sides().join('  '+state.score.join(' – ')+'  '),270,121,505);
       ctx.fillText(clean(state.lastGoal)+'  •  '+fields[state.field],270,882,510);
       ctx.fillStyle='#88dffa';ctx.fillText('Kuzgun Games',270,925)
     };
     recorder=rec;rec.start();replay=now();view('watch','<b>Klip hazırlanıyor…</b>')
   }catch{stopVideo();tip('Bu tarayıcıda video kaydı desteklenmiyor.')}
 }
 async function shareVideo(){
   if(!video)return makeVideo();
   if(navigator.canShare?.({files:[video]})){
    try{await navigator.share({files:[video]});return}catch(e){if(e.name==='AbortError')return}
   }
   const a=document.createElement('a');a.download=video.name;a.href=URL.createObjectURL(video);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 function history(){
   let rows=recents.slice(0,16).map(r=>'<p>'+clean(r.a)+'　'+String(r.score).replace(/[^0-9 –]/g,'')+'　'+clean(r.b)+'<br><small>'+clean(r.goal)+' · '+String(r.date).replace(/[^0-9.]/g,'')+'</small></p>').join('');
   const opponents=new Set(recents.map(x=>x.op));
   let stats=[...opponents].map(op=>{const list=recents.filter(x=>x.op===op),wins=list.filter(x=>x.won).length;return '<p>'+clean(op)+' · '+wins+'G / '+(list.length-wins)+'M · Goller '+list.reduce((n,r)=>n+(Number(r.gf)||0),0)+'–'+list.reduce((n,r)=>n+(Number(r.ga)||0),0)+'</p>'}).join('');
   let titles=read('titles',[]);let medals=Array.isArray(titles)?titles.filter(Boolean).map(t=>'<p>🏆 '+clean(t.hood)+' · '+clean(t.champ)+' · '+clean(formats[t.mode])+'</p>').join(''):'';
   const seasons=read('seasons',[]);
   const clubs=new Map();
   if(Array.isArray(seasons))for(const season of seasons){
    if(!Array.isArray(season?.players))continue;
    const key=clean(season.hood);
    if(!clubs.has(key))clubs.set(key,new Map());
    const table=clubs.get(key);
    for(const p of season.players){
     const nick=clean(p?.name);
     let stat=table.get(nick)||{nick,points:0,gf:0,ga:0};
     stat.points+=3*(Number(p?.wins)||0);stat.gf+=Number(p?.gf)||0;stat.ga+=Number(p?.ga)||0;table.set(nick,stat)
    }
   }
   const tables=[...clubs].map(([club,table])=>'<details><summary>'+club+' • Lig arşivi</summary><ol>'+[...table.values()].sort((a,b)=>b.points-a.points||b.gf-b.ga-a.gf+a.ga).map(x=>'<li>'+x.nick+' · '+x.points+' puan · '+x.gf+'–'+x.ga+'</li>').join('')+'</ol></details>').join('');
   view('history',frame('Rekabet defteri',btn('closeHistory','Geri','go')+'<p>Bu cihazdaki son 80 maç · Aynı lakaplar birlikte sayılır. Lig arşivi son 20 turnuvayı kapsar.</p>'+tables+medals+stats+(rows||'İlk maçını oyna.')))
 }
 async function share(text,copy){
   try{if(!copy&&navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);tip('Kopyalandı.')}}catch(e){
    if(e.name!=='AbortError'&&$('tip')){let input=document.createElement('input');input.value=text;input.readOnly=true;$('tip').replaceChildren(input);input.select()}
   }
 }
 root.addEventListener('click',e=>{
   let a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;
   if(a==='exit'){leave();return}
   if(a==='againSetup')return open();
   if(a==='history')return history();
   if(a==='closeHistory')return !state?open():state.phase==='result'?showResult():lobby();
   if(a==='portable'){
     const id=$('portable').value.trim().split('#tayfa=').pop();
     if(!/^[A-Za-z0-9_-]{43}$/.test(id))return tip('Davet kodunu kontrol et.');
     code=id;return setup('join')
   }
   if(['local','create','join'].includes(a))return setup(a);
   if(a==='invite'||a==='share')return share((location.protocol==='file:'?'':location.origin+location.pathname)+'#tayfa='+code,a==='invite');
   if(a==='card')return share('Mahalle Maçı • '+sides().join(' – ')+' • '+state.score.join(' – ')+' • '+clean(state.lastGoal)+' • Rövanş var mı? '+location.origin+location.pathname);
   if(a==='rotate'&&host&&state.mode==='team'&&state.players.length===4){
     state.players.splice(1,0,state.players.pop());roster();sendState();return
   }
   if(a==='start'&&host)return start();
   if(a==='pause'&&host){state.paused=!state.paused;clear();sendState();return}
   if(a==='return'&&host){lobby();sendState();return}
   if(a==='next'){
    if(host)return next(me);
    if(['cup','league','king'].includes(state.mode))return tip('Sıradaki maçı kaptan başlatır.');
    room.send('next',state.round,owner);tip('Rövanş istedin.');return
   }
   if(a.startsWith('vote')){
    if(state.ids.includes(me))return tip('Golü tribün seçiyor.');
    let index=Number(a.slice(4));if(host){state.votes[me]=index;sendState();votes()}else room.send('vote',index,owner);return
   }
   if(a==='video')return shareVideo();
   if(a==='replay'){replay=now();view('watch',btn('stop','Tekrarı bitir'));return}
   if(a==='stop')return showResult();
   if(a==='mute'){mute=!mute;save('mute',mute);shout(mute?'Tribün sessiz':'Tribün açık');return}
   if(a.startsWith('react')&&now()>nextReaction){
    nextReaction=now()+1300;const j=Number(a.slice(5));
    if(host){shout(emoji[j]);room.send('cheer',name(me)+' '+emoji[j])}else room.send('react',j,owner)
   }
 });
 function press(id,k){
   held.set(id,k);if(k==='jump'){edge.jump=true;if(state.rule==='penalty'&&state.ids.indexOf(me)===((s?.attempt||0)%2)){edge.shoot=true;edge.lob=true}}
   if(k==='shoot'||k==='pass'){edge.shoot=true;edge.pass=k==='pass';edge.lob=[...held.values()].includes('jump')}
 }
 root.addEventListener('pointerdown',e=>{
   const b=e.target.closest('[data-key]');if(!b)return;e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('held');press(e.pointerId,b.dataset.key)
 });
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(ev,e=>{held.delete(e.pointerId);e.target.classList.remove('held')});
 root.oncontextmenu=e=>{if(e.target.closest('.pad'))e.preventDefault()};
 const mapping={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'shoot',KeyW:'jump',ArrowUp:'jump',KeyE:'pass'};
 window.addEventListener('keydown',e=>{
   if(root.hidden)return;e.stopImmediatePropagation();
   if(screen==='match'&&mapping[e.code]){e.preventDefault();if(!e.repeat)press(e.code,mapping[e.code])}
 },true);
 window.addEventListener('keyup',e=>held.delete(e.code));
 for(let e of ['blur','orientationchange','pagehide'])window.addEventListener(e,clear);
 document.addEventListener('visibilitychange',clear);
 return {open}
})();
