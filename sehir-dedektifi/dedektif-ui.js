(function(){
'use strict';
const E=Dedektif,C=DedektifCizim,$=i=>document.getElementById(i),game=$('game'),canvas=$('desk'),ctx=canvas.getContext('2d'),img=new Image();img.src='/img/kuzgo.webp';
const P=new URLSearchParams(location.search),requested=P.get('vaka'),challenge=E.validSeed(requested)?requested:null,target=/^\d{1,3}$/.test(P.get('hedef')||'')?Math.min(390,Number(P.get('hedef'))):null;
let scene='menu',mode='daily',seed=E.day(),rounds=[],round=null,selected=0,hover=null,pointer=null,layout=null,animation=null,af=0,W=0,H=0,dirty=true,puzzle=null,assign=[],hardWon=false;
const ACTIVE=E.KEY+'-aktif';
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cue=n=>window.Ses?.cal(n),music=v=>window.KuzgunMusic?.setActive(v);
const lines={menu:['Yine izimi sürebilecek misin?','Bu paket biraz şüpheli.','Haritaya iyi bak, kaçıyorum!','Bir eşya fazladan koydum.','Beni bulmak o kadar kolay mı?','Bugünkü paket epey uzaklardan.'],caught:['Eyvah, bavulu daha kapatamadım!','Ah, iğneyi tam üstüme batırdın!','Beni nasıl buldun?','Bavulum ağır geldi.','O eşyayı ben koymadım… galiba.','İzlerimi iyi takip ettin.','Bu sefer şans benden yana değil.','Ama bir eşya sahte!'],end:['Pekâlâ, bu sefer beni yakaladın!','Bir sonraki paket daha zor.','İyi iz sürdün!','Harita senden korksun.','Bavulları toplamam lazım.','Yarın başka bir ile kaçıyorum.','Bir iki izimi bırakmışım galiba.']};
const pick=(items,key)=>items[(Array.from(String(key)).reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0,0)>>>0)%items.length];
const objectNames={plate:'Tabak',stone:'Taş',ticket:'Bilet',photo:'Fotoğraf'};
function read(){return E.read(localStorage)}
function draft(){
 try{const raw=JSON.parse(localStorage.getItem(ACTIVE));if(!raw||raw.seed!==E.day()||!Number.isInteger(raw.index)||raw.index<0||raw.index>2||!Array.isArray(raw.rounds)||raw.rounds.length!==3||Object.hasOwn(read().daily,raw.seed))return null;
 const restored=E.deck(raw.seed).map((q,i)=>{const s=raw.rounds[i],r=E.create(q);if(s?.code!==q.code||!Array.isArray(s.open)||s.open.length!==4||!s.open.every(v=>typeof v==='boolean')||!s.open[0]||!Array.isArray(s.pins)||s.pins.length>81||s.pins.some(n=>!Number.isInteger(n)||n<1||n>81)||new Set(s.pins).size!==s.pins.length)throw Error('draft');
 if(!Number.isInteger(s.base)||s.base<10||s.base>100||typeof s.correct!=='boolean'||(s.fake!==null&&(!Number.isInteger(s.fake)||s.fake<1||s.fake>3))||s.correct!==s.pins.includes(q.code)||s.fake!==null&&!s.correct)throw Error('draft');
 return {...r,open:s.open,pins:s.pins,correct:s.correct,fake:s.fake,base:s.base}});
 if(restored.slice(0,raw.index).some(r=>r.fake===null)||restored.slice(raw.index+1).some(r=>r.pins.length||r.open.slice(1).some(Boolean)))return null;
 return {rounds:restored,index:raw.index}
 }catch{return null}
}
function saveDraft(){
 if(mode!=='daily'||seed!==E.day()||Object.hasOwn(read().daily,seed)||!round)return;
 try{localStorage.setItem(ACTIVE,JSON.stringify({seed,index:rounds.indexOf(round),rounds:rounds.map(r=>({code:r.round.code,open:r.open,pins:r.pins,base:r.base,correct:r.correct,fake:r.fake}))}))}catch{}
}
function show(s){scene=s;game.dataset.scene=s;for(const [id,n] of [['menu','menu'],['playPanel','play'],['result','result'],['hardPanel','hard']])$(id).hidden=s!==n;$('menuTitle').hidden=$('menuStamp').hidden=s!=='menu';$('progress').hidden=s!=='play';$('objectLabels').hidden=s!=='play';$('exit').href=s==='menu'?'/':'#menu';$('exit').setAttribute('aria-label',s==='menu'?'Oyun salonuna dön':'Oyun menüsü');pointer=null;hover=null;animation=null;dirty=true;window.scrollTo(0,0);}
function repaint(t=performance.now()){
 const width=canvas.clientWidth,height=canvas.clientHeight,D=Math.min(2,devicePixelRatio||1);if(width!==W||height!==H){W=width;H=height;canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);dirty=true}
 if(dirty||animation||hover!==null){dirty=false;ctx.setTransform(D,0,0,D,0,0);
  if(scene==='result'&&rounds.length===3){C.resultScene(ctx,W,H,rounds,img,matchMedia('(min-width:900px) and (min-height:501px) and (orientation:landscape)').matches)}
  else if(scene==='hard'&&puzzle){C.hardScene(ctx,W,H,puzzle,assign,hardWon,matchMedia('(min-width:900px) and (min-height:501px) and (orientation:landscape)').matches)}
  else{
   const desktop=matchMedia('(min-width:900px) and (min-height:501px) and (orientation:landscape)').matches;
   let base=C.layout(W,H);
   if(scene==='menu'){const mw=desktop?Math.min(W-84,H*.86):Math.min(W-40,H*.67),pw=desktop?Math.min(W-72,Math.max(520,Math.min(660,mw))):W-36;base.map=C.mapLayout(W,H,{top:H*(desktop?.39:.49),left:(W-mw)/2,width:mw});base.parcel={x:(W-pw)/2,y:H*(desktop?.82:.73),w:pw,h:H*(desktop?.15:.23)}}
   if(scene==='hard'){base.map=C.mapLayout(W,H,{top:80,left:15,width:W-30});base.parcel={x:18,y:H+25,w:W-36,h:90}}
   if(scene==='play'&&desktop){base=C.desktopPlayLayout(W,H)}
   else if(scene==='play'){const mt=H>490?103:80,mw=Math.min(W-32,(H-mt-170)/.4225);base.map=C.mapLayout(W,H,{top:mt,left:(W-mw)/2,width:mw});const py=base.map.y+base.map.h+53;base.parcel={x:18,y:py,w:W-36,h:H-py-18}}
   const q=animation?Math.min(1,(t-animation.start)/(reduce?1:540)):1;
   const snap=animation?.kind==='wrong'&&q<1?q<.58?q*.9:(1-q)*.6:0;
   layout=C.sahne(ctx,{W,H,layout:base,menu:scene!=='play',menuBird:scene==='menu',captured:read().captured,hover:scene==='play'?hover:null,pins:scene==='play'?round.pins:[],wrongTarget:snap?round.round.code:null,threadProgress:snap||1,reveal:scene==='play'&&round.correct?round.round.code:null,landmark:round?.round.landmark,pop:round?.correct?Math.min(1,q*1.4):1,objects:scene==='play'?round.round.objects.map((o,i)=>({...o,open:round.open[i]})):[],kuzgoImage:img,birdLine:scene==='play'&&round.correct?pick(lines.caught,seed+round.round.code):null});
   if(scene==='play')placeObjects();
   if(q>=1)animation=null;
  }
 }
 af=requestAnimationFrame(repaint)
}
img.addEventListener('load',()=>dirty=true);
function placeObjects(){
 const v=layout.parcel,gap=10,iw=(v.w-28-gap)/2,ih=(v.h-26-gap)/2;
 for(let i=0;i<4;i++){let b=$('objectLabels').children[i];if(!b)continue;Object.assign(b.style,{left:v.x+14+(i%2)*(iw+gap)+'px',top:v.y+13+Math.floor(i/2)*(ih+gap)+'px',width:iw+'px',height:ih+'px'})}
}
function menu(){show('menu');music(true);const s=read();$('menu').querySelector('.speech p').textContent=pick(lines.menu,E.day());$('count').textContent=s.captured.length+'/'+E.codes.length;$('dailyRecord').textContent=Object.hasOwn(s.daily,E.day())?'Bugünkü ilk sonuç: '+s.daily[E.day()]+' / 390':'Her gün yeni üç vaka';$('dateStamp').textContent=new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',timeZone:'Europe/Istanbul'}).format(new Date());$('play').firstChild.textContent=challenge?'Meydan okumayı aç':draft()?'Dosyaya devam et':'Paketi aç';$('play').querySelector('span').textContent=challenge?(target===null?'Arkadaşınla aynı üç vaka':'Arkadaş hedefi: '+target+' / 390'):'Günün üç vakası · En çok 390 puan'}
function start(m,s){mode=m;seed=s;const resume=m==='daily'?draft():null;rounds=resume?resume.rounds:E.deck(s).map(E.create);round=rounds[resume?.index||0];selected=0;show('play');$('feedback').textContent=matchMedia('(min-width:900px) and (min-height:501px) and (orientation:landscape) and (pointer:fine)').matches?'Haritada fareyi gezdir, doğru ili bırak.':'Haritada parmağını gezdir, doğru ili bırak.';cue('paket');music(true);update();saveDraft();dirty=true}
function update(){
 const n=rounds.indexOf(round);$('caseNo').textContent=(n+1)+'. vaka';$('score').textContent=(rounds.slice(0,n).reduce((a,r)=>a+E.points(r),0)+(round.correct?E.points(round):round.base))+' puan';
 $('progress').replaceChildren(...rounds.map((r,i)=>{const e=document.createElement('i');e.className=r.fake!==null?'done':i===n?'current':'';return e}));$('progress').setAttribute('aria-label',(n+1)+' / 3 vaka');
 $('objectLabels').replaceChildren(...round.round.objects.map((o,i)=>{const b=document.createElement('button');b.type='button';b.dataset.item=i;const label=document.createElement('span');label.textContent=round.open[i]?objectNames[o.type]:('Aç · −20');b.append(label);b.setAttribute('aria-label',round.open[i]?objectNames[o.type]+': '+o.text:'Kapalı eşya '+(i+1)+', açmak 20 puan');if(i===selected)b.classList.add('selected');if(round.fake!==null&&o.fake)b.classList.add('fakeCorrect');if(round.fake===i&&!o.fake)b.classList.add('fakeWrong');b.onclick=()=>object(i);return b}));
 $('clue').textContent=round.correct&&round.fake!==null?E.names[round.round.objects[selected].code-1]+': '+round.round.objects[selected].text:round.round.objects[selected].text;
 $('source').hidden=round.fake===null;if(round.fake!==null){const o=round.round.objects[selected];$('source').href=o.source;$('source').textContent='Kaynak: '+o.sourceLabel+' ↗'}
 $('search').hidden=round.correct;$('suspect').hidden=!round.correct||round.fake!==null;$('suspect').disabled=selected===0;$('next').hidden=round.fake===null;$('next').textContent=n===2?'Dosyayı kapat':'Sonraki paket';
 if(round.correct&&round.fake===null)$('feedback').textContent='Eşyaları oku. Başka ilden geleni işaretle: +30 puan.';
 saveDraft();dirty=true;if(layout)placeObjects()
}
function object(i){if(round.correct&&round.fake===null){selected=i;cue('dokun');update();return}
 selected=i;if(E.reveal(round,i)){cue('esya');$('feedback').textContent='Yeni eşya açıldı. −20 puan.'}else cue('dokun');update();if(round.fake!==null)$('clue').textContent=E.names[round.round.objects[i].code-1]+': '+round.round.objects[i].text}
$('suspect').onclick=()=>{if(selected===0)return;const res=E.suspect(round,selected);if(!res)return;cue(res.correct?'sahte':'yanlis');update();$('feedback').textContent=res.correct?'Sahteyi buldun! +30 puan.':'Sahte eşya: '+objectNames[round.round.objects[res.actual].type]+'. Başka ilden gelmiş.'};
function commit(code){if(!code||scene!=='play'||round.correct)return;const q=E.guess(round,code);if(!q)return;animation={kind:q.correct?'correct':'wrong',start:performance.now()};cue('igne');setTimeout(()=>{if(scene==='play'&&animation)cue(q.correct?'sehir':'ipKop')},reduce?0:100);update();$('feedback').textContent=q.correct?E.names[code-1]+'! Kuzgo yakalandı. Eşyaları oku, sahteyi işaretle.':q.km+' km, '+q.direction+' ara. −15 puan.';dirty=true}
function xy(e){const b=canvas.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]}
canvas.addEventListener('pointerdown',e=>{if(scene!=='play'||round.correct||pointer!==null)return;let code=C.hit(ctx,layout.map,...xy(e));if(!code)return;pointer=e.pointerId;canvas.setPointerCapture(pointer);hover=code;dirty=true});
canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;hover=C.hit(ctx,layout.map,...xy(e));dirty=true});
canvas.addEventListener('pointerup',e=>{if(pointer!==e.pointerId)return;const code=C.hit(ctx,layout.map,...xy(e));pointer=null;hover=null;dirty=true;commit(code)});
canvas.addEventListener('pointercancel',e=>{if(pointer===e.pointerId){pointer=null;hover=null;dirty=true}});
canvas.addEventListener('lostpointercapture',()=>{pointer=null;hover=null;dirty=true});
function modal(name){$('dialogTitle').textContent=name;$('dialogBody').replaceChildren();$('modal').showModal();return $('dialogBody')}
$('close').onclick=()=>$('modal').close();
$('search').onclick=()=>{const p=modal('Haritadan il seç'),i=document.createElement('input'),g=document.createElement('div');i.className='searchInput';i.placeholder='İl ara…';i.setAttribute('aria-label','İl adı');g.className='cityList';p.append(i,g);function fill(){g.replaceChildren(...E.names.map((n,j)=>({n,code:j+1})).filter(o=>o.n.toLocaleLowerCase('tr').includes(i.value.toLocaleLowerCase('tr'))).map(o=>{let b=document.createElement('button');b.textContent=o.n;b.disabled=round.pins.includes(o.code);b.onclick=()=>{$('modal').close();commit(o.code)};return b}))}i.oninput=fill;fill();i.focus()};
$('next').onclick=()=>{if(round.fake===null)return;const n=rounds.indexOf(round);if(n===2){finish();return}round=rounds[n+1];selected=0;hover=null;animation=null;$('feedback').textContent=matchMedia('(min-width:900px) and (min-height:501px) and (orientation:landscape) and (pointer:fine)').matches?'Haritada fareyi gezdir, doğru ili bırak.':'Haritada parmağını gezdir, doğru ili bırak.';update();cue('dokun')};
function finish(){show('result');cue('damga');const saved=E.record(localStorage,{seed,mode,rounds}),score=rounds.reduce((a,r)=>a+E.points(r),0);if(mode==='daily'&&seed===E.day())try{localStorage.removeItem(ACTIVE)}catch{};$('total').replaceChildren(document.createTextNode(String(score)),Object.assign(document.createElement('span'),{textContent:' / 390'}));$('stamps').replaceChildren(...rounds.map(r=>{const el=document.createElement('span');el.className='cityStamp';el.textContent=E.names[r.round.code-1];return el}));$('endLabel').textContent=score>=360?'ALTIN DOSYA':score>=260?'GÜMÜŞ DOSYA':'BRONZ DOSYA';$('resultSpeech').textContent=pick(lines.end,seed+score);$('endSummary').textContent=(saved?.captured.length||0)+' / '+E.codes.length+' ilde yakaladın. '+(mode==='daily'?(saved?.first?'İlk günlük sonuç kaydedildi.':'Günün ilk sonucu değişmedi.'):mode==='challenge'&&target!==null?(score>target?'Arkadaş hedefini geçtin.':score===target?'Arkadaş hedefini eşitledin.':'Arkadaş hedefinin altında kaldın.'):'');$('shareStatus').textContent=''}
$('share').onclick=async()=>{const score=rounds.reduce((a,r)=>a+E.points(r),0),u=new URL('/sehir-dedektifi/',location.origin);u.searchParams.set('vaka',seed);u.searchParams.set('hedef',score);const text='Şehir Dedektifi: '+score+'/390. Aynı üç vakada Kuzgo’yu yakala!';try{if(navigator.share){await navigator.share({title:'Şehir Dedektifi',text,url:u.href});$('shareStatus').textContent='Paylaşıldı.'}else{await navigator.clipboard.writeText(u.href);$('shareStatus').textContent='Bağlantı kopyalandı.'}}catch(e){if(e.name==='AbortError')return;const p=modal('Meydan okuma bağlantısı'),i=document.createElement('input');i.className='searchInput';i.readOnly=true;i.value=u.href;p.append(i);i.select()}};
$('play').onclick=()=>start(challenge?'challenge':'daily',challenge||E.day());$('practice').onclick=()=>start('practice',E.fresh());$('again').onclick=()=>start('practice',E.fresh());$('home').onclick=menu;$('exit').onclick=e=>{if(scene!=='menu'){e.preventDefault();menu()}};
$('collection').onclick=()=>{const p=modal('Yakalanan iller'),s=read(),g=document.createElement('div');g.className='collectionGrid';for(const n of E.codes){const a=document.createElement('span');a.className=s.captured.includes(n)?'caught':'';a.textContent=(s.captured.includes(n)?'✓ ':'')+E.names[n-1];g.append(a)}p.append(g)};
$('hard').onclick=()=>{show('hard');puzzle=E.hardDeck(E.day());assign=Array(6).fill(null);hardWon=false;$('hardFeedback').textContent='';$('checkBags').textContent='Bavulları aç';$('checkBags').disabled=true;$('baggage').replaceChildren(...puzzle.objects.map((o,i)=>{let a=document.createElement('label'),t=document.createElement('span'),s=document.createElement('select'),icon=document.createElement('canvas');a.className='bag';icon.width=48;icon.height=48;icon.className='bagIcon';icon.setAttribute('aria-hidden','true');C.evidence(icon.getContext('2d'),{...o,open:true},2,2,44,44,i);t.textContent=o.text;s.setAttribute('aria-label',o.text+' hangi şehir?');s.add(new Option('İl seç',''));for(const n of puzzle.codes)s.add(new Option(E.names[n-1],n));s.onchange=()=>{assign[i]=s.value?Number(s.value):null;dirty=true;const r=E.hardCheck(puzzle,assign);$('checkBags').disabled=!r.complete;$('hardFeedback').textContent=r.complete?'Üç bavul da doldu.':'Her bavula iki eşya.'};a.append(icon,t,s);return a}));cue('dokun')};
$('checkBags').onclick=()=>{if(hardWon){menu();return}const r=E.hardCheck(puzzle,assign);if(!r.complete)return;cue(r.correct?'bavul':'yanlis');$('hardFeedback').textContent=r.correct?'Üç bavul da doğru. Kuzgo yakalandı!':'Bir veya daha fazla bavul yanlış. Yeniden düşün.';if(r.correct){hardWon=true;dirty=true;$('checkBags').textContent='Menüye dön';for(const s of $('baggage').querySelectorAll('select'))s.disabled=true;let d=read();d.hard[E.day()]=true;try{localStorage.setItem(E.KEY,JSON.stringify(d))}catch{}}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pointer=null;hover=null;dirty=true}else dirty=true});menu();af=requestAnimationFrame(repaint);
})();
