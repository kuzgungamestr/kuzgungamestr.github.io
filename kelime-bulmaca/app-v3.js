/* Kelime Rotası — new scene-first game entry; all old data engines remain readable. */
(()=>{'use strict';
const E=KROTA,V=ROTA_V2,M=RotaMotor,P=PUZZLES,A=AktarmaStore,$=id=>document.getElementById(id);
let date=E.dateKey();const format=n=>Number(n).toLocaleString('tr-TR'),cut=V.CUTOVER;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const portalKey='kuzgun-portal-preferences-v1';
let round=null,view='menu',mode='daily',last=null,finishTimer=0,raf=0,puzzle=P[V.dailyId(date)],state=null,target=null,transferTarget=null,junction=null,junctionTimer=0,replayRoute=null;
let storage=rootStore(),img=new Image();img.src='/img/kuzgo.webp';
function rootStore(){return window.RotaStore||{read:()=>null,save:()=>{},record:()=>{},streak:()=>0,all:()=>[],target:()=>null,share:()=>null}}
const q=new URL(location.href),rawId=q.searchParams.getAll('bulmaca').length===1?q.searchParams.get('bulmaca'):null,rawHash=q.hash.startsWith('#meydan=')?q.hash.slice(8):null;
const hasTransfer=q.searchParams.has('aktarma'),rawTransfer=q.searchParams.getAll('aktarma').length===1?q.searchParams.get('aktarma'):null,transferHash=q.hash.startsWith('#bilet=')?q.hash.slice(7):null;
if(rawTransfer&&!rawId&&!rawHash)transferTarget=A.target(rawTransfer,transferHash);
if(!hasTransfer)target=rawId&&rawHash?(storage.target(rawId,rawHash,date)||V.target(rawId,rawHash,date)):rawId&&/^\d{1,3}$/.test(rawId)&&V.playable(+rawId,date,V.CUTOVER,+rawId<V.LEGACY)?{id:+rawId,hard:false,version:0}:null;
$('bad-link').hidden=!(rawId||rawHash||hasTransfer||transferHash)||!!target||!!transferTarget;
function readPref(){try{return JSON.parse(localStorage.getItem(portalKey)||'{}')||{}}catch{return {}}}
function prefWrite(p){try{localStorage.setItem(portalKey,JSON.stringify(p))}catch{}}
function recent(){let p=readPref();p.recent=['kelime',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='kelime')].slice(0,8);if(!Array.isArray(p.favorites))p.favorites=[];prefWrite(p)}
function fav(){let p=readPref(),f=Array.isArray(p.favorites)?p.favorites:[],on=f.includes('kelime');$('favorite').setAttribute('aria-pressed',String(on));$('favorite').textContent=on?'Favorilerden çıkar':'Favorilere ekle'}
$('favorite').onclick=()=>{let p=readPref(),f=Array.isArray(p.favorites)?p.favorites:[];p.favorites=f.includes('kelime')?f.filter(x=>x!=='kelime'):[...f,'kelime'];prefWrite(p);fav();window.Ses?.cal('dokun')};
function sceneLoop(t){if(view==='play')return;const canvas=$('tuval'),W=innerWidth,H=innerHeight,p=Math.min(2,devicePixelRatio||1);if(canvas.width!==Math.round(W*p)||canvas.height!==Math.round(H*p)){canvas.width=W*p;canvas.height=H*p}
 const c=canvas.getContext('2d');c.setTransform(p,0,0,p,0,0);c.fillStyle='#1b1846';c.fillRect(0,0,W,H);
 if(view==='menu'||view==='result'){
  const landscape=W>H&&H<550,sceneWidth=landscape?Math.round(W*.55):W;
  const base=view==='result'?(landscape?H-15:$('finish-vista').getBoundingClientRect().bottom-9):(landscape?H-18:$('billboard').getBoundingClientRect().height-9);
  c.save();c.beginPath();c.rect(0,0,sceneWidth,H);c.clip();RotaCizim.evening(c,{W:sceneWidth,H,base:Math.max(220,base),t:reduce?0:t/1000,kuzgoImage:view==='menu'?img:null,result:view==='result',theme:puzzle.theme});c.restore();
 }else if(view==='transfer'){const landscape=W>H&&H<550,sw=landscape?Math.round(W*.55):Math.min(W,W>=850?560:W),base=landscape?H-5:Math.min(H,$('transfer-vista').getBoundingClientRect().height);const xoffset=landscape?0:(W-sw)/2;c.save();c.translate(xoffset,0);c.beginPath();c.rect(0,0,sw,H);c.clip();const progress=junction?.at?(reduce?1:Math.min(1,(t-junction.at)/340)):0;RotaCizim.transfer(c,{W:sw,H,base,t:reduce?0:t/1000,kuzgoImage:img,choice:junction?.choice??-1,progress});c.restore()}
 raf=requestAnimationFrame(sceneLoop);
}
function show(v){view=v;document.body.dataset.view=v;for(const k of ['menu','play','result','archive','tickets','transfer'])$(k+'-view').hidden=k!==v;$('progress').hidden=v!=='play';$('lives').hidden=v!=='play'||!state?.hard;
 $('back').setAttribute('aria-label',v==='menu'?'Oyunlara dön':'Menüye dön');cancelAnimationFrame(raf);if(v!=='play')raf=requestAnimationFrame(sceneLoop);scrollTo(0,0);
 window.KuzgunMusic?.setActive(window.Ses?.acik!==false&&['play','menu','transfer'].includes(v));
}
function menu(){clearTimeout(finishTimer);clearTimeout(junctionTimer);junction=null;round?.destroy();round=null;date=E.dateKey();const id=V.dailyId(date),p=P[id],old=storage.read(date,false);
 $('start-title').textContent=transferTarget?'Aktarma bileti':target?'Meydan oku':old&&M.status(old)!=='playing'?'Bugünkü biletini gör':old&&old.solved?.length?'Seferi sürdür':'Yola çık';
 $('line-name').textContent=transferTarget?A.get(transferTarget.id).theme+(transferTarget.points!=null?' · '+format(transferTarget.points)+' arkadaş hedefi':' · özel hat'):(target?'Arkadaşının hattı: ':'Bugünün hattı: ')+(target?P[target.id].theme:p.theme)+(target?.points!=null?' · '+format(target.points)+(target.version<3?' eski puan':' puan'):'');
 $('archive-count').textContent=(Math.max(0,V.available(date).length-1))+' geçmiş · Aktarma';$('streak-count').textContent=storage.streak(date)+' günlük seri';fav();show('menu');
}
function enter(id,hard=false,kind='practice',seedOverride=null){window.HrafelGameSession?.restart();
 clearTimeout(finishTimer);clearTimeout(junctionTimer);round?.destroy();puzzle=kind.startsWith('transfer')?A.get(id):P[id];mode=kind;if(!puzzle)return;
 state=kind==='transfer'?A.begin(id):(kind==='daily'||kind==='harddaily')?storage.read(date,hard):null;
 if(!state)state=M.initial(puzzle,{hard,seed:(seedOverride||(kind.startsWith('transfer')?A.seed(id):kind==='challenge'&&target?.seed?target.seed:kind==='daily'||kind==='harddaily'?date:'hat-'+id)),steal:true});
 if(M.status(state)!=='playing'){last=state;result(false);return}
 if(!puzzle.entries.some(e=>e.id===state.active&&!state.solved.includes(e.id)))M.next(puzzle,state);
 show('play');recent();if(mode!=='transfer')window.Ses?.cal('dokun');
 round=new TramRound(puzzle,state,{
  changed:()=>{if(mode==='daily'||mode==='harddaily')storage.save(date,state);else if(mode==='transfer')A.save(puzzle,state,date)},
  speech:msg=>{$('spoken').textContent=msg},
  result:r=>{if(r.type==='won'||r.type==='lost'){last=state;if(mode==='daily'||mode==='harddaily')storage.record(date,puzzle,state);else if(mode==='transfer')A.save(puzzle,state,date);clearTimeout(finishTimer);finishTimer=setTimeout(()=>result(true),r.type==='lost'?360:Math.min(1400,220+(r.positions?.length||0)*95));$('tuval').onclick=()=>result(true)}},
  render:()=>{if(state.hard){$('lives').textContent='Can '+Math.max(0,3-state.mistakes)}}
 });
 // Resume the previous position when a saved round is opened.
 if(state.solved.length){const e=puzzle.entries.find(x=>x.id===state.solved.at(-1));if(e)round.tram={id:e.id,at:e.answer.length-1}}
 round.scheduleCheck();
 if(mode==='daily'||mode==='harddaily')storage.save(date,state);else if(mode==='transfer')A.save(puzzle,state,date);
}
function result(playSound=true){if(!state||M.status(state)==='playing')return;clearTimeout(finishTimer);$('tuval').onclick=null;round?.destroy();round=null;
 const n=M.score(state),won=M.status(state)==='won',medal=M.medal(n),labels={altin:'ALTIN',gumus:'GÜMÜŞ',bronz:'BRONZ',yok:'YOLCU'};
 $('finish-title').textContent=won?(mode.startsWith('transfer')?'Hat tamam!':'Son durak!'):'Sefer yarıda kaldı';$('finish-line').textContent=won?(mode.startsWith('transfer')?puzzle.theme+' · 6 durak':puzzle.id===2?'Sabah sofrasına yetiştin':puzzle.theme+' hattını tamamladın'):'Bugün '+state.solved.length+' durak geçtin';
 $('ticket-head').textContent=(mode.startsWith('transfer')?'AKTARMA · ':'KELİME HATTI ')+(mode==='daily'||mode==='harddaily'?new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',timeZone:'Europe/Istanbul'}).format(new Date(date+'T12:00:00Z')).toUpperCase('tr-TR'):puzzle.theme.toUpperCase('tr-TR'));
 $('ticket-score').textContent=format(n);$('stamp').replaceChildren(document.createTextNode(labels[medal]),document.createElement('br'),document.createTextNode('BİLET'));
 $('ticket-marks').replaceChildren(...puzzle.entries.map(e=>{const m=document.createElement('span');m.className=state.solved.includes(e.id)?(state.attempts[e.id]?'bad':''):'empty';m.textContent=state.solved.includes(e.id)?[...e.answer][0]:'–';return m}));
 const nextMed=[500,700,850].find(x=>n<x),nextLabel=n<500?'Bronz':n<700?'Gümüş':'Altın';
 const quip=won&&mode==='transferchallenge'?'Bu hatta sağlam yarıştın.':won&&mode==='transfer'?['Bir aktarma daha! Rayları sen döşedin.','Bu hattın damgası artık sende.','Kavşakta iyi bir hat seçtin.','Bir sonraki ray seni bekliyor.'][puzzle.id%4]:won?(n>=850?'Rayları ben bile karıştırırdım.':n>=700?'Peki, bu sefer harfler senin.':'Bir dahaki sefere de gel.'): 'Tramvay kaçmadı. Bir daha deneyelim.';
 $('result-quip').textContent=quip+(nextMed?' '+nextLabel+' için '+format(nextMed-n)+' puan daha.':'');
 $('again').textContent=won?(mode==='transfer'?'Yeni aktarma':'Bir sefer daha'):'Tekrar dene';
 $('next-line').textContent=mode.startsWith('transfer')?A.all().length+' / '+AKTARMA_ROUTES.length+' aktarma hattı tamamlandı.':'Yarının hattı: '+P[V.dailyId(E.dayKey(E.dayNumber(date)+1))].theme;if(mode==='transferchallenge'&&transferTarget?.points!=null)$('next-line').textContent=format(transferTarget.points)+' arkadaş hedefi · '+(n>transferTarget.points?'Geçtin!':n===transferTarget.points?'Berabere':'Bir daha dene');
 $('share').hidden=!won;if(mode==='challenge'&&target?.points!=null){$('next-line').textContent=target.version===3?format(target.points)+' arkadaş hedefi · '+(n>target.points?'Geçtin!':n===target.points?'Berabere':'Bir daha dene'):'Eski hedef '+format(target.points)+' (yeni bilet puanı ayrı).'}if(playSound)window.Ses?.cal(won?'kazan':'kaybet');show('result');
}
$('start').onclick=()=>{if(transferTarget){enter(transferTarget.id,false,'transferchallenge');return}if(target){enter(target.id,!!target.hard,'challenge');return}enter(V.dailyId(date),false,'daily')};
$('hard-start').onclick=()=>enter(V.dailyId(date),true,'harddaily');
$('again').onclick=()=>{if(mode==='daily'&&state.finished||mode==='transfer'&&state.finished){transfer(true);return}if(mode==='challenge'){enter(puzzle.id,state.hard,'challenge',state.seed);return}if(mode==='transferchallenge'){enter(puzzle.id,false,'transferchallenge',state.seed);return}enter(puzzle.id,state.hard,'practice',state.seed)};
$('result-menu').onclick=menu;$('back').onclick=()=>{if(view==='menu'){location.href='/';return}menu()};
$('archive').onclick=()=>{round?.destroy();$('transfer-count').textContent=A.all().length+' / '+AKTARMA_ROUTES.length+' damga';const ids=V.available(date).filter(i=>i!==V.dailyId(date)).reverse();$('archive-list').replaceChildren(...ids.map(i=>{const b=document.createElement('button');b.className='world-btn';b.textContent=P[i].theme;b.onclick=()=>enter(i,false,'practice');return b}));show('archive')};

function transfer(fromResult=false){
 clearTimeout(junctionTimer);junction={choice:-1,at:0};for(const n of ['resume-transfer','same-route'])$(n).disabled=false;round?.destroy();round=null;replayRoute=fromResult&&state?{id:puzzle.id,hard:state.hard,seed:state.seed,mode}:null;
 const pick=A.choices();$('transfer-progress').textContent=pick.completed+' / '+pick.total+' hat damgalı';
 for(const [key,p] of [['a',pick.short],['b',pick.long]]){const b=$('route-'+key);b.disabled=!p;b.hidden=!p;if(p){$('route-'+key+'-name').textContent=p.theme;$('route-'+key+'-detail').textContent=A.length(p.id)+' taş · '+p.themes.join(' + ');b.onclick=()=>chooseTransfer(p.id,key==='a'?0:1)}}
 $('resume-transfer').hidden=!pick.resume;if(pick.resume){$('resume-transfer').textContent='Yarım hat · '+pick.resume.theme;$('resume-transfer').onclick=()=>chooseTransfer(pick.resume.id,0)}
 $('same-route').hidden=!replayRoute;$('same-route').textContent='Aynı hattı tekrar oyna';$('same-route').onclick=()=>{if(!replayRoute)return;const t=replayRoute;enter(t.id,t.hard,t.mode==='transfer'?'transfer':'practice',t.seed)};
 show('transfer');
}
function chooseTransfer(id,choice){
 if(junction?.at||!A.get(id))return;junction={choice,at:performance.now()};for(const n of ['route-a','route-b','resume-transfer','same-route'])$(n).disabled=true;
 window.Ses?.cal('dokun');window.Ses?.cal('git');junctionTimer=setTimeout(()=>{for(const n of ['route-a','route-b','resume-transfer','same-route'])$(n).disabled=false;enter(id,false,'transfer')},reduce?0:360);
}
$('transfer-entry').onclick=()=>transfer(false);
$('tickets').onclick=()=>{const x=storage.all();$('ticket-list').replaceChildren(...(x.length?x.map(t=>{const d=document.createElement('div');d.className='world-btn';d.textContent=t.date+' · '+t.theme+' · '+format(t.points)+' puan'+(t.legacy?' (eski puan)':'');return d}):[Object.assign(document.createElement('p'),{textContent:'İlk seferini bitirince biletin burada.'})]));const practice=A.all();$('aktarma-ticket-count').textContent=practice.length+' / '+AKTARMA_ROUTES.length;$('aktarma-ticket-list').replaceChildren(...practice.map(t=>{let d=document.createElement('div');d.className='world-btn';d.textContent=t.theme+' · İlk '+format(t.first)+' · En iyi '+format(t.best);return d}));show('tickets')};
$('share').onclick=()=>{if(!state?.finished)return;const token=mode.startsWith('transfer')?A.share(puzzle,state):storage.share(puzzle,state)||'v3-'+(state.hard?'h':'n')+'-'+M.score(state),u=new URL('https://kuzgungames.com.tr/kelime-bulmaca/');if(mode.startsWith('transfer')){u.searchParams.set('aktarma',puzzle.id);u.hash='bilet='+token}else{u.searchParams.set('bulmaca',puzzle.id);u.hash='meydan='+token}const marks=puzzle.entries.map(e=>state.attempts[e.id]?'🟥':'🟩').join('');$('share-text').value='Kelime Rotası · '+puzzle.theme+'\n'+marks+' '+format(M.score(state))+' puan\n'+u.href;$('native-share').hidden=typeof navigator.share!=='function';$('copy-status').textContent='';$('share-dialog').hidden=false};
$('close-share').onclick=()=>{$('share-dialog').hidden=true};$('copy-share').onclick=async()=>{try{await navigator.clipboard.writeText($('share-text').value);$('copy-status').textContent='Bağlantı kopyalandı.'}catch{$('share-text').select();$('copy-status').textContent='Metni seçip kopyalayabilirsin.'}};
$('native-share').onclick=async()=>{try{await navigator.share({title:'Kelime Rotası',text:$('share-text').value});$('share-dialog').hidden=true}catch(e){if(e.name!=='AbortError')$('copy-status').textContent='Paylaşım açılamadı.'}};
document.addEventListener('visibilitychange',()=>{if(view==='play'){window.KuzgunMusic?.setActive(!document.hidden&&window.Ses?.acik!==false);if(document.hidden&&round){if(mode.endsWith('daily'))storage.save(date,state);else if(mode==='transfer')A.save(puzzle,state,date)}}});
window.addEventListener('pagehide',()=>{if(round){if(mode.endsWith('daily'))storage.save(date,state);else if(mode==='transfer')A.save(puzzle,state,date)}});
document.querySelector('button[data-ses]')?.addEventListener('click',()=>setTimeout(()=>window.KuzgunMusic?.setActive(window.Ses?.acik!==false&&['play','menu','transfer'].includes(view)),0));
menu();

// Optional analytics uses the actual game state; no game rules or stored records changed.
window.HrafelGameSession?.watch(()=>({phase:(view==='result'?'result':view==='play'?(!!document.querySelector('dialog[open]')?'pause':'play'):'menu'),mode:(mode==='harddaily'?'hard':mode.startsWith('transfer')?'transfer':(mode==='daily'||mode==='gun'?'daily':mode==='duo'?'duo':mode==='duel'?'duel':mode==='solo'?'solo':mode==='challenge'?'challenge':mode==='practice'?'practice':mode==='level'?'level':'standard')),active:!!state&&M.status(state)==='playing',stage:(state?.solved?.length??0)+1,turnBased:true}));
})();
