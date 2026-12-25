/* Kelime Rotası — new scene-first game entry; all old data engines remain readable. */
(()=>{'use strict';
const E=KROTA,V=ROTA_V2,M=RotaMotor,P=PUZZLES,$=id=>document.getElementById(id);
const date=E.dateKey(),format=n=>Number(n).toLocaleString('tr-TR'),cut=V.CUTOVER;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const portalKey='kuzgun-portal-preferences-v1';
let round=null,view='menu',mode='daily',last=null,finishTimer=0,raf=0,puzzle=P[V.dailyId(date)],state=null,target=null;
let storage=rootStore(),img=new Image();img.src='/img/kuzgo.webp';
function rootStore(){return window.RotaStore||{read:()=>null,save:()=>{},record:()=>{},streak:()=>0,all:()=>[],target:()=>null,share:()=>null}}
const q=new URL(location.href),rawId=q.searchParams.getAll('bulmaca').length===1?q.searchParams.get('bulmaca'):null,rawHash=q.hash.startsWith('#meydan=')?q.hash.slice(8):null;
target=rawId&&rawHash?(storage.target(rawId,rawHash,date)||V.target(rawId,rawHash,date)):rawId&&/^\d{1,3}$/.test(rawId)&&V.playable(+rawId,date,V.CUTOVER,+rawId<V.LEGACY)?{id:+rawId,hard:false,version:0}:null;
$('bad-link').hidden=!(rawId||rawHash)||!!target;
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
 }
 raf=requestAnimationFrame(sceneLoop);
}
function show(v){view=v;document.body.dataset.view=v;for(const k of ['menu','play','result','archive','tickets'])$(k+'-view').hidden=k!==v;$('progress').hidden=v!=='play';$('lives').hidden=v!=='play'||!state?.hard;
 $('back').setAttribute('aria-label',v==='menu'?'Oyunlara dön':'Menüye dön');cancelAnimationFrame(raf);if(v!=='play')raf=requestAnimationFrame(sceneLoop);scrollTo(0,0);
 window.KuzgunMusic?.setActive(v==='play',v==='menu');
}
function menu(){clearTimeout(finishTimer);round?.destroy();round=null;const id=V.dailyId(date),p=P[id],old=storage.read(date,false);
 $('start-title').textContent=target?'Meydan oku':old&&M.status(old)!=='playing'?'Bugünkü biletini gör':old&&old.solved?.length?'Seferi sürdür':'Yola çık';
 $('line-name').textContent=(target?'Arkadaşının hattı: ':'Bugünün hattı: ')+(target?P[target.id].theme:p.theme)+(target?.points!=null?' · '+format(target.points)+(target.version<3?' eski puan':' puan'):'');
 $('archive-count').textContent=(V.available(date).length-1)+' / 90';$('streak-count').textContent=storage.streak(date)+' günlük seri';fav();show('menu');
}
function enter(id,hard=false,kind='practice',seedOverride=null){
 clearTimeout(finishTimer);round?.destroy();puzzle=P[id];mode=kind;if(!puzzle)return;
 state=(kind==='daily'||kind==='harddaily')?storage.read(date,hard):null;
 if(!state)state=M.initial(puzzle,{hard,seed:(seedOverride||(kind==='challenge'&&target?.seed?target.seed:kind==='daily'||kind==='harddaily'?date:'hat-'+id)),steal:true});
 if(M.status(state)!=='playing'){last=state;result(false);return}
 if(!puzzle.entries.some(e=>e.id===state.active&&!state.solved.includes(e.id)))M.next(puzzle,state);
 show('play');recent();window.Ses?.cal('dokun');
 round=new TramRound(puzzle,state,{
  changed:()=>{if(mode==='daily'||mode==='harddaily')storage.save(date,state)},
  speech:msg=>{$('spoken').textContent=msg},
  result:r=>{if(r.type==='won'||r.type==='lost'){last=state;if(mode==='daily'||mode==='harddaily')storage.record(date,puzzle,state);clearTimeout(finishTimer);finishTimer=setTimeout(()=>result(true),r.type==='lost'?360:Math.min(1400,220+(r.positions?.length||0)*95));$('tuval').onclick=()=>result(true)}},
  render:()=>{if(state.hard){$('lives').textContent='Can '+Math.max(0,3-state.mistakes)}}
 });
 // Resume the previous position when a saved round is opened.
 if(state.solved.length){const e=puzzle.entries.find(x=>x.id===state.solved.at(-1));if(e)round.tram={id:e.id,at:e.answer.length-1}}
 round.scheduleCheck();
 if(mode==='daily'||mode==='harddaily')storage.save(date,state);
}
function result(playSound=true){if(!state||M.status(state)==='playing')return;clearTimeout(finishTimer);$('tuval').onclick=null;round?.destroy();round=null;
 const n=M.score(state),won=M.status(state)==='won',medal=M.medal(n),labels={altin:'ALTIN',gumus:'GÜMÜŞ',bronz:'BRONZ',yok:'YOLCU'};
 $('finish-title').textContent=won?'Son durak!':'Sefer yarıda kaldı';$('finish-line').textContent=won?(puzzle.id===2?'Sabah sofrasına yetiştin':puzzle.theme+' hattını tamamladın'):'Bugün '+state.solved.length+' durak geçtin';
 $('ticket-head').textContent='KELİME HATTI '+(mode==='daily'||mode==='harddaily'?new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',timeZone:'Europe/Istanbul'}).format(new Date(date+'T12:00:00Z')).toUpperCase('tr-TR'):puzzle.theme.toUpperCase('tr-TR'));
 $('ticket-score').textContent=format(n);$('stamp').replaceChildren(document.createTextNode(labels[medal]),document.createElement('br'),document.createTextNode('BİLET'));
 $('ticket-marks').replaceChildren(...puzzle.entries.map(e=>{const m=document.createElement('span');m.className=state.solved.includes(e.id)?(state.attempts[e.id]?'bad':''):'empty';m.textContent=state.solved.includes(e.id)?[...e.answer][0]:'–';return m}));
 const nextMed=[500,700,850].find(x=>n<x),nextLabel=n<500?'Bronz':n<700?'Gümüş':'Altın';
 const quip=won?(n>=850?'Rayları ben bile karıştırırdım.':n>=700?'Peki, bu sefer harfler senin.':'Bir dahaki sefere de gel.'): 'Tramvay kaçmadı. Bir daha deneyelim.';
 $('result-quip').textContent=quip+(nextMed?' '+nextLabel+' için '+format(nextMed-n)+' puan daha.':'');
 $('again').textContent=won?'Bir sefer daha':'Tekrar dene';
 $('next-line').textContent='Yarının hattı: '+P[V.dailyId(E.dayKey(E.dayNumber(date)+1))].theme;
 $('share').hidden=!won;if(mode==='challenge'&&target?.points!=null){$('next-line').textContent=target.version===3?format(target.points)+' arkadaş hedefi · '+(n>target.points?'Geçtin!':n===target.points?'Berabere':'Bir daha dene'):'Eski hedef '+format(target.points)+' (yeni bilet puanı ayrı).'}if(playSound)window.Ses?.cal(won?'kazan':'fren');show('result');
}
$('start').onclick=()=>{if(target){enter(target.id,!!target.hard,'challenge');return}enter(V.dailyId(date),false,'daily')};
$('hard-start').onclick=()=>enter(V.dailyId(date),true,'harddaily');
$('again').onclick=()=>enter(puzzle.id,state.hard,'practice',state.seed);
$('result-menu').onclick=menu;$('back').onclick=()=>{if(view==='menu'){location.href='/';return}menu()};
$('archive').onclick=()=>{round?.destroy();const ids=V.available(date).filter(i=>i!==V.dailyId(date)).reverse();$('archive-list').replaceChildren(...ids.map(i=>{const b=document.createElement('button');b.className='world-btn';b.textContent=P[i].theme;b.onclick=()=>enter(i,false,'practice');return b}));show('archive')};
$('tickets').onclick=()=>{const x=storage.all();$('ticket-list').replaceChildren(...(x.length?x.map(t=>{const d=document.createElement('div');d.className='world-btn';d.textContent=t.date+' · '+t.theme+' · '+format(t.points)+' puan'+(t.legacy?' (eski puan)':'');return d}):[Object.assign(document.createElement('p'),{textContent:'İlk seferini bitirince biletin burada.'})]));show('tickets')};
$('share').onclick=()=>{if(!state?.finished)return;const token=storage.share(puzzle,state)||'v3-'+(state.hard?'h':'n')+'-'+M.score(state),u=new URL('https://kuzgungames.com.tr/kelime-bulmaca/');u.searchParams.set('bulmaca',puzzle.id);u.hash='meydan='+token;const marks=puzzle.entries.map(e=>state.attempts[e.id]?'🟥':'🟩').join('');$('share-text').value='Kelime Rotası · '+puzzle.theme+'\n'+marks+' '+format(M.score(state))+' puan\n'+u.href;$('native-share').hidden=typeof navigator.share!=='function';$('copy-status').textContent='';$('share-dialog').hidden=false};
$('close-share').onclick=()=>{$('share-dialog').hidden=true};$('copy-share').onclick=async()=>{try{await navigator.clipboard.writeText($('share-text').value);$('copy-status').textContent='Bağlantı kopyalandı.'}catch{$('share-text').select();$('copy-status').textContent='Metni seçip kopyalayabilirsin.'}};
$('native-share').onclick=async()=>{try{await navigator.share({title:'Kelime Rotası',text:$('share-text').value});$('share-dialog').hidden=true}catch(e){if(e.name!=='AbortError')$('copy-status').textContent='Paylaşım açılamadı.'}};
document.addEventListener('visibilitychange',()=>{if(view==='play'){window.KuzgunMusic?.setActive(!document.hidden);if(document.hidden&&round&&mode.endsWith('daily'))storage.save(date,state)}});
window.addEventListener('pagehide',()=>{if(round&&mode.endsWith('daily'))storage.save(date,state)});
menu();
})();
