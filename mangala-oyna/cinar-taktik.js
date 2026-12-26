'use strict';(()=>{
const M=Mangala,T=MangalaTactics,R=CinarRakip,C=CinarMotor,D=CinarCizim,$=id=>document.getElementById(id),day=T.day(),q=T.query(location.search,location.hash,day),p=T.P[q.index],KEY='kuzgun-mangala-taktik-v1',canvas=$('scene'),ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),bird=new Image();bird.src='/img/kuzgo.webp';
function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}}
const store=read();let records=store.records&&typeof store.records==='object'?store.records:{},drafts=store.drafts&&typeof store.drafts==='object'?store.drafts:{},draft=T.normalize(p,q.daily&&drafts[day]?.index===q.index?drafts[day].draft:null);
let replay=false,active=false,held=null,heldId=null,cancelled=false,feedback='Kendi dolu kuyundan birini seç.',guideUntil=0,guide='',toastTimer;
function persist(){if(!q.daily)return;const latest=read();records={...records,...(latest.records||{})};drafts={...drafts,...(latest.drafts||{})};drafts[day]={index:q.index,draft};if(draft.finished&&!(records[day]?.index===q.index&&Number.isInteger(records[day]?.stars)&&records[day].stars>=0&&records[day].stars<=3))records[day]={index:q.index,stars:draft.stars};const trim=o=>Object.fromEntries(Object.entries(o).filter(([k])=>/^20\d\d-\d\d-\d\d$/.test(k)).sort(([a],[b])=>b.localeCompare(a)).slice(0,60));try{localStorage.setItem(KEY,JSON.stringify({records:trim(records),drafts:trim(drafts)}))}catch{}}
const fake=()=>({...C.init({mode:'duo',total:1,seed:0}),board:T.state(p)});
const ctrl=CinarSurec.create(fake(),{change:s=>{if(!active)return;render(s)},event:(t,e)=>{if(t==='lift')window.Ses?.cal('topla');if(t==='place')window.Ses?.cal(e.index===6||e.index===13?'hazine':'tas');if(t==='capture')window.Ses?.cal('cift');if(t==='sweep')window.Ses?.cal('kalan')},reduced:()=>reduce.matches});
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const buttons={};for(let i of [...M.side(0),...M.side(1)]){
 let b=document.createElement('button');b.type='button';b.className='pit';b.dataset.index=i;let n=document.createElement('span');n.className='count';b.append(n);$('pits').append(b);buttons[i]=b;
 b.onpointerdown=e=>{if(b.disabled||heldId!==null)return;e.preventDefault();held=i;heldId=e.pointerId;cancelled=false;b.classList.add('held');b.setPointerCapture(e.pointerId)};
 b.onpointermove=e=>{if(heldId!==e.pointerId)return;const r=b.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){cancelled=true;b.classList.remove('held')}};
 b.onpointerup=e=>{if(heldId!==e.pointerId)return;heldId=held=null;b.classList.remove('held');if(!cancelled)attempt(i)};
 b.onpointercancel=b.onlostpointercapture=()=>{if(held===i){heldId=held=null;b.classList.remove('held')}};
 b.onclick=e=>{if(e.detail===0&&!b.disabled)attempt(i)}
}
function render(s=ctrl.get()){
 const finished=draft.finished&&!active,score=draft.finished?draft.stars:T.rating(draft.wrong.length,draft.hint),legal=!draft.finished&&!active?M.legal(T.state(p)):[];
 $('stage').dataset.view=finished?'result':'play';$('playing').hidden=finished;$('result').hidden=!finished;
 $('mode').textContent=q.daily?'Günlük · '+day.slice(8)+'.'+day.slice(5,7):q.target!==null?'Meydan okuma':'Antrenman';$('stars').textContent=stars(score);$('title').textContent=p.title;$('attempts').textContent=(3-draft.wrong.length)+' hak';$('goal').textContent=p.goal;$('target').hidden=q.target===null;$('target').textContent=q.target===null?'':'Arkadaş hedefi '+stars(q.target);
 $('hint').disabled=active||draft.hint||draft.finished;$('reveal').disabled=active||draft.finished;
 for(let [i,b] of Object.entries(buttons)){i=+i;b.disabled=!legal.includes(i)||draft.wrong.includes(i);b.classList.toggle('tried',draft.wrong.includes(i));b.querySelector('.count').textContent=s.display[i];b.setAttribute('aria-label',(i<6?'Senin '+(i+1):"Kuzgo'nun "+(i-6))+'. kuyu, '+s.display[i]+' ceviz')}
 $('opStore').textContent='Kuzgo · '+s.display[13];$('myStore').textContent='Sen · '+s.display[6];$('cue').hidden=finished;
 if(finished){$('resultNumber').textContent='Konum '+(q.index+1)+' / 12';$('resultTitle').textContent=draft.stars?'Doğru hamle!':'Çözüm hazır';$('resultStars').textContent=stars(draft.stars);$('explain').textContent=T.explain(p,M.move(T.state(p),p.solution));$('resultTarget').hidden=q.target===null;$('resultTarget').textContent=q.target===null?'':draft.stars>q.target?'Arkadaş hedefini geçtin.':draft.stars===q.target?'Arkadaşınla aynı sonuç.':'Arkadaş hedefinin altında kaldın.';$('watch').textContent=replay?'Yeniden izle':'Hamleyi izle';}
 window.KuzgunMusic?.setActive(!document.hidden&&!finished);if(finished||document.hidden)window.Ses?.dongu(null)
}
async function playSolution(i){active=true;replay=true;ctrl.set(fake());render();await ctrl.play(i);active=false;render()}
async function attempt(i){if(active||draft.finished)return;const r=T.attempt(p,draft,i);if(!r)return;draft=r.draft;persist();if(r.won){feedback='Doğru hamle!';await playSolution(i);window.Ses?.cal('kazan')}else{feedback='Bu hamle hedefi karşılamadı.';guide=T.explain(p,r.move);guideUntil=performance.now()+2600;window.Ses?.cal('yanlis');render()}}
$('hint').onclick=()=>{if(active||draft.finished||draft.hint)return;draft={...draft,hint:true};persist();window.Ses?.cal('ipucu');guide=p.hint;guideUntil=performance.now()+5000;render()};$('reveal').onclick=()=>{if(active||draft.finished)return;draft=T.reveal(draft);persist();render()};
$('watch').onclick=()=>playSolution(p.solution);
function practice(i,target=null){let u=new URL('/mangala-oyna/taktik.html',location.origin);u.searchParams.set('tahta',i);if(target!==null)u.hash='#hedef='+target;location.assign(u)}
$('retry').onclick=()=>practice(q.index,q.target);$('next').onclick=()=>practice((q.index+1)%T.P.length);$('pick').replaceChildren(...T.P.map(x=>{let o=document.createElement('option');o.value=x.id;o.textContent=(x.id+1)+'. '+x.title;return o}));$('pick').value=q.index;$('pickOpen').onclick=()=>$('pickDialog').showModal();$('pickClose').onclick=()=>$('pickDialog').close();$('pickGo').onclick=()=>practice(+$('pick').value);
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4500)}
$('share').onclick=async()=>{if(!draft.finished)return;const u=new URL('/mangala-oyna/taktik.html',location.origin);u.searchParams.set('tahta',q.index);u.hash='#hedef='+draft.stars;const t='Mangala Günün Hamlesi: '+draft.stars+'/3 yıldız. Aynı konumda beni geçebilir misin? '+u.href;try{if(navigator.share){await navigator.share({text:t});return}await navigator.clipboard.writeText(t);toast('Meydan okuma kopyalandı.')}catch(e){if(e.name!=='AbortError')toast(u.href)}};
let lastWind=0;function frame(t){if(!document.hidden&&(!draft.finished||active)&&t-lastWind>210){window.Ses?.dongu('ruzgar',1,.72);lastWind=t}let s=ctrl.get(),world=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),w=Math.max(1,Math.round(world.width*dpr)),h=Math.max(1,Math.round(world.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const v=D.draw(ctx,{W:w,H:h,compact:world.width/world.height>.86,tactic:true,tacticResult:draft.finished&&!active,t:reduce.matches?0:t/1000,b:s.display,birdImg:bird,round:1,highlight:active?s.highlight:held,anim:active?s.anim:null,bounce:active?s.bounce:null});
 const scale=v.scale/dpr,ox=v.x/dpr,oy=v.y/dpr,place=(el,x,y)=>{el.style.left=ox+x*scale+'px';el.style.top=oy+y*scale+'px'};
 for(const [i,b] of Object.entries(buttons)){let [x,y]=D.pitPos(+i),bw=Math.max(44,58*scale),bh=Math.max(44,52*scale);b.style.width=bw+'px';b.style.height=bh+'px';b.style.left=ox+x*scale-bw/2+'px';b.style.top=oy+y*scale-bh/2+'px'}
 place($('opStore'),302,264);place($('myStore'),draft.finished&&!active&&world.width/world.height<=.86?215:169,world.width/world.height>.86?598:draft.finished&&!active?378:550);place($('cue'),195,378);
 let msg=active?(s.anim?.kind==='capture'?'Cevizler sepete!':'Hamleyi izliyoruz…'):guideUntil>performance.now()?guide:feedback;if($('cue').textContent!==msg)$('cue').textContent=msg;
 requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active){ctrl.settle();active=false;render()}window.KuzgunMusic?.setActive(!document.hidden&&!draft.finished)});document.addEventListener('click',e=>{if(e.target.closest('#pickOpen,#pickClose,#reveal,#share,#next,#retry'))window.Ses?.cal('dokun')});render();requestAnimationFrame(frame)
})();
