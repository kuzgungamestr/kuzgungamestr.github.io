(()=>{
'use strict';const M=window.Mangala,$=id=>document.getElementById(id),key='kuzgun-mangala-v1',prefsKey='kuzgun-portal-preferences-v1';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const saved=read(key,{}),stateOk=x=>x&&x.v===1&&['solo','duo'].includes(x.mode)&&['easy','normal','hard'].includes(x.level)&&[1,5].includes(x.total)&&Number.isInteger(x.round)&&x.round>=1&&x.round<=x.total&&[0,1].includes(x.first)&&Array.isArray(x.points)&&x.points.length===2&&x.points.every(v=>Number.isInteger(v)&&v>=0&&v<=10)&&Array.isArray(x.history)&&x.history.length<=x.total&&M.valid(x.board);
let match=stateOk(saved.match)?saved.match:null,stats=saved.stats,fast=!!saved.fast,active=false,animating=false,hintIndex=null,display=null,lit=null,source=null,timer=null,serial=0,msg='',pending=null;
if(!stats||!['games','wins','local'].every(k=>Number.isInteger(stats[k])&&stats[k]>=0))stats={games:0,wins:0,local:0};
const sfx=n=>window.KuzgunSound?.play(n),s=()=>match?.board||M.initial(),names=()=>match?.mode==='solo'?['Sen','Bilgisayar']:['Oyuncu 1','Oyuncu 2'],human=()=>active&&(!match||match.mode==='duo'||s().turn===0),format=n=>String(n/2).replace('.',',');
function save(){write(key,{match,stats,fast})}
function prefs(){const x=read(prefsKey,{});return {favorites:Array.isArray(x?.favorites)?x.favorites:[],recent:Array.isArray(x?.recent)?x.recent:[]}}
function recent(){const p=prefs();p.recent=['mangala',...p.recent.filter(x=>x!=='mangala')].slice(0,8);write(prefsKey,p)}
function fav(){const v=prefs().favorites.includes('mangala');$('fav').textContent=v?'♥':'♡';$('fav').setAttribute('aria-pressed',String(v));$('fav').setAttribute('aria-label',v?'Favorilerden çıkar':'Favorilere ekle')}
$('fav').onclick=()=>{const p=prefs();p.favorites=p.favorites.includes('mangala')?p.favorites.filter(x=>x!=='mangala'):[...p.favorites,'mangala'];write(prefsKey,p);fav();sfx('click')};
const board=$('board'),nodes=[];
function make(i){
 const store=i===6||i===13,el=document.createElement(store?'div':'button');if(!store)el.type='button';el.className=store?'treasury '+(i===6?'t0':'t1'):'well';el.dataset.index=i;el.dataset.side=i<7?0:1;
 if(!store){const col=i<6?i+1:13-i;el.style.setProperty('--col',col);el.style.setProperty('--row',i<6?2:1)}
 const a=document.createElement('span');a.className=store?'label':'idx';a.textContent=store?'HAZİNE':(i<6?i+1: i-6);const field=document.createElement('span');field.className='seedfield';field.setAttribute('aria-hidden','true');const b=document.createElement('b');b.className='num';el.append(a,field,b);if(!store)el.onclick=()=>play(i);board.append(el);nodes[i]={el,field,b,store};}
for(let i=0;i<14;i++)make(i);
function drawBoard(b){
 const game=s(),can=human()&&!animating&&!game.done,legal=can?M.legal(game):[];
 for(let i=0;i<14;i++){
  const {el,field,b:num,store}=nodes[i],count=b[i];num.textContent=count;el.classList.toggle('lit',lit===i);el.classList.toggle('from',source===i);el.classList.toggle('hinted',hintIndex===i);
  if(!store){el.disabled=!legal.includes(i);el.setAttribute('aria-label',names()[i<6?0:1]+' '+(i<6?i+1:i-6)+'. kuyu, '+count+' taş'+(hintIndex===i?', önerilen hamle':''))}else el.setAttribute('aria-label',names()[i===6?0:1]+' hazinesi, '+count+' taş');
  const cap=store?9:9;if(field.dataset.count===String(count))continue;field.dataset.count=count;let c=Math.min(count,cap);field.replaceChildren();for(let j=0,lastPlace=-Infinity,placedSound=false;j<c;j++){const x=document.createElement('i');x.className='seed';x.style.setProperty('--rot',((j*37+i*13)%90-45)+'deg');field.append(x)}if(count>cap){const x=document.createElement('span');x.className='overflow';x.textContent='+'+(count-cap);field.append(x)}
 }
}
function show(){
 const g=s(),n=names(),done=g.done,overall=match&&done&&match.round===match.total;
 window.KuzgunMusic?.setActive(active&&(!done||animating),!active||(done&&!animating));document.body.dataset.screen=active?(done&&!animating?'result':'play'):'menu';
 $('menu').hidden=active;$('resume').hidden=!match||overall;
 $('solo').textContent=match&&!overall?'Yeni tek kişilik masa':'OYNA';
 $('solo').classList.toggle('primary',!match||overall);
 $('solo').classList.toggle('secondary',!!match&&!overall);
 $('menuBtn').textContent='Menü';
 
 $('name0').textContent=n[0];$('name1').textContent=n[1];$('p0').classList.toggle('active',active&&!done&&g.turn===0);$('p1').classList.toggle('active',active&&!done&&g.turn===1);$('topLabel').textContent=n[1].toLocaleUpperCase('tr-TR')+' TARAFI';$('bottomLabel').textContent=(match?.mode==='solo'?'SENİN':n[0].toLocaleUpperCase('tr-TR'))+' TARAFI';
 $('series0').textContent=format(match?.points[0]||0)+' puan';$('series1').textContent=format(match?.points[1]||0)+' puan';
 $('set').textContent='SET '+String(match?.round||1).padStart(2,'0')+' / '+String(match?.total||1).padStart(2,'0');
 $('moves').textContent=g.moves+' hamle';
 $('turnLabel').textContent=!active?'MASA SEÇ':done?'SONUÇ':animating?'TAŞLAR DAĞITILIYOR':human()?'HAMLE SIRASI':'RAKİP DÜŞÜNÜYOR';
 $('turnText').textContent=!active?'Rakibini seç':done?'Set tamamlandı.':animating?'Taşlar dağıtılıyor…':human()?(match.mode==='solo'?'Sıra sende.':n[g.turn]+' sırası.'):n[g.turn]+' düşünüyor…';
 $('message').textContent=msg||(!active?'Masa türünü seç veya kayıtlı maçına devam et.':done?'Sonuç aşağıda.':'Kendi tarafındaki dolu bir kuyuya dokun.');
 $('hint').disabled=!(human()&&!animating&&!done&&active);$('speed').textContent=fast?'Hızlı dağıt':'Normal hız';$('speed').setAttribute('aria-pressed',String(fast));
 $('games').textContent=stats.games;$('wins').textContent=stats.wins;$('local').textContent=stats.local;
 $('result').hidden=!(active&&done&&!animating);if(active&&done){
  const winner=overall?(match.points[0]===match.points[1]?-1:match.points[0]>match.points[1]?0:1):g.winner;
  $('resultLabel').textContent=overall?'MAÇ BİTTİ':'SET BİTTİ';$('resultTitle').textContent=winner===-1?'Berabere!':n[winner]+(winner===0&&match.mode==='solo'?' kazandın!':' kazandı!');
  $('resultText').textContent=overall?match.total+' set tamamlandı. Son set: '+g.b[6]+'–'+g.b[13]+' taş.':'Set sonucu: '+g.b[6]+'–'+g.b[13]+' taş.';
  $('result0').textContent=overall?format(match.points[0]):g.b[6];$('result1').textContent=overall?format(match.points[1]):g.b[13];$('next').hidden=overall;$('rematch').hidden=!overall;
 }
 drawBoard(display||g.b);
}
function describe(last){
 const name=names()[last.player],stem=name+(last.player===0&&match.mode==='solo'?'':'');
 let out=last.reason==='again'?'Son taş hazineye düştü. '+stem+' bir kez daha oynar.':last.reason==='even'?'Çift yakalama: '+last.captured+' taş '+(last.player===0&&match.mode==='solo'?'hazinene':stem+' hazinesine')+' geçti.':last.reason==='across'?'Karşı kuyu: '+last.captured+' taş '+(last.player===0&&match.mode==='solo'?'hazinene':stem+' hazinesine')+' geçti.':(last.player===0&&match.mode==='solo'?'Taşları dağıttın; sıra rakibinde.':stem+' taşları dağıttı; sıra rakibine geçti.');
 if(last.sweeper!==null)out+=' '+names()[last.sweeper]+' tarafı boşaldı; '+last.sweep+' kalan taş toplandı.';return out;
}
function finishSet(){const g=s();if(!g.done||match.history.length>=match.round)return;match.history.push({b:[g.b[6],g.b[13]],winner:g.winner});if(g.winner===-1){match.points[0]++;match.points[1]++}else match.points[g.winner]+=2;if(match.round===match.total){if(match.mode==='duo')stats.local++;else{stats.games++;if(match.points[0]>match.points[1])stats.wins++}}}
function cancel(){clearTimeout(timer);serial++;animating=false;display=null;lit=source=hintIndex=null}
function schedule(){clearTimeout(timer);if(!active||animating||!match||s().done||human())return;timer=setTimeout(()=>{if(!active||animating||s().done||human())return;const i=M.choose(s(),match.level);if(i!==null)play(i,true)},fast?150:450)}
function play(i,bot=false){
 if(!active||animating||!match||s().done||(!human()&&!bot)||!M.legal(s()).includes(i))return;
 const old=s().b.slice(),r=M.move(s(),i,true);if(!r)return;cancel();const seq=serial;animating=true;source=i;display=old;match.board=r.state;finishSet();save();recent();msg='Taşlar dağıtılıyor…';show();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;const delay=reduce?0:fast?24:Math.max(30,Math.min(125,Math.floor(1100/Math.max(1,r.events.length))));let j=0,lastPlace=-Infinity,placedSound=false;
 function step(){if(seq!==serial)return;if(j<r.events.length){const e=r.events[j++];display=e.b;lit=e.index;drawBoard(display);if(e.kind==='place'&&(!placedSound||(!fast&&!reduce&&performance.now()-lastPlace>=360))){sfx('card');placedSound=true;lastPlace=performance.now()}if(e.kind==='capture')sfx('confirm');if(e.kind==='sweep')sfx('pickup');timer=setTimeout(step,reduce?0:delay);return}
  animating=false;display=null;lit=r.last.to;source=null;msg=describe(r.last);if(s().done){const finalBoard=s();setTimeout(()=>{if(active&&s()===finalBoard&&s().done)sfx('win')},650)}save();show();schedule()
 }step();
}
function start(mode){sfx('start');cancel();match={v:1,mode,level:$('level').value,total:Number($('length').value),round:1,first:0,points:[0,0],history:[],board:M.initial()};active=true;msg=mode==='solo'?'İlk hamle senin.':'İlk hamle Oyuncu 1’in.';recent();save();show();schedule()}
function request(mode){if(match&&!(match.board.done&&match.round===match.total)){pending=mode;$('replace').showModal()}else start(mode)}
$('solo').onclick=()=>request('solo');$('duo').onclick=()=>request('duo');$('replace').addEventListener('close',()=>{if($('replace').returnValue==='yes'&&pending)start(pending);pending=null});
$('menuBtn').onclick=()=>{cancel();active=false;msg='';save();show()};$('resume').onclick=()=>{active=true;msg='Kaldığın yerden devam.';recent();show();schedule()};
$('next').onclick=()=>{if(!match||!s().done||match.round>=match.total)return;cancel();match.round++;match.board=M.initial((match.first+match.round-1)%2);msg='Yeni set. '+names()[s().turn]+' başlıyor.';save();show();schedule()};
$('rematch').onclick=()=>{if(!match||!s().done)return;cancel();const {mode,level,total,first}=match;match={v:1,mode,level,total,round:1,first:1-first,points:[0,0],history:[],board:M.initial(1-first)};msg='Rövanş. '+names()[s().turn]+' başlıyor.';recent();save();show();schedule()};
$('hint').onclick=()=>{if(!human()||animating||s().done)return;hintIndex=M.choose(s(),'hard');if(hintIndex===null)return;const r=M.move(s(),hintIndex);msg='Öneri: '+(hintIndex<6?hintIndex+1:hintIndex-6)+'. kuyu. '+(r.last.again?'Tekrar oynama hakkı verir.':r.last.captured?r.last.captured+' taş kazandırır.':'İleriki hamleleri de düşünür.');show();sfx('click')};
$('speed').onclick=()=>{fast=!fast;save();show()};
if(match){$('level').value=match.level;$('length').value=String(match.total)}fav();show();
})();
