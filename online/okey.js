// Online okey masasi. Kurallar ve botlar sunucuda; burasi yalniz kendi elini, acik taslari ve sirayi gosterir.
// Gorunus tek kisilik Kiyi Cay Bahcesi ile ayni dosyalardan gelir (okey-oyna: engine, bahce-motor, masa-cizim, bahce.css).
(()=>{'use strict';
const O=window.Okey,B=window.BahceOkey,$=id=>document.getElementById(id),YUZ=['🦊','🐺','🐼','🦉','🐯','🐸'],colors=['#b31c2a','#202020','#1559ab','#805600'];
const scene=$('scene'),rack=$('rack'),sound=x=>window.Ses?.cal(x),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const soyle=m=>parent.postMessage({okey:true,...m},location.origin);
let oda=null,d=null,s=null,rafta=null,rafAnahtar='',selected=-1,drag=null,incomingDrag=null,skipIncomingClick=false,anim=false,flyingP=null,bekle=0,view='play',bitis=null,kuyruk=[],thinking=null,bildirimZ=0,oylandi=false;
document.documentElement.dataset.marks='off';try{if(JSON.parse(localStorage.getItem('kuzgun-okey-color-marks-v1')||'false')===true)document.documentElement.dataset.marks='on'}catch{}

/* ---------- masa: koltuklar bana gore doner, 0 ben, 1 sagim, 2 karsim, 3 solum ---------- */
const bana=k=>(k-d.ben+4)%4,koltuk=p=>d.masa[(p+d.ben)%4];
const kisi=p=>{const x=koltuk(p);if(x.bot)return{bot:x.bot};const q=oda.players[x.p];return q?{icon:YUZ[q.icon]||'🦉',uzak:q.away,ad:q.name}:{bot:'Kuzgo'}};
const ad=p=>p===0?'Sen':kisi(p).bot||kisi(p).ad;
const seker=p=>d.skor[(p+d.ben)%4];
function cevir(x){
 const don=a=>[0,1,2,3].map(p=>a[(p+x.ben)%4]),eller=x.eller?don(x.eller):don(x.counts).map((n,p)=>p?Array(n).fill(0):x.hand);
 return{indicator:x.indicator,hands:eller,stock:{length:x.stock},discards:don(x.piles).map(id=>id==null?[]:[id]),turn:(x.turn-x.ben+4)%4,phase:x.phase,drawnDiscard:x.turn===x.ben?x.blocked:null,result:x.winner==null?null:{winner:x.winner<0?-1:(x.winner-x.ben+4)%4,kind:x.kind,okey:x.okey,groups:x.gruplar}}
}
function yerlestir(){
 const yeni=oda.code+'/'+oda.round+'/'+d.ben;
 if(rafAnahtar!==yeni){rafAnahtar=yeni;selected=-1;let eski=null;try{eski=JSON.parse(sessionStorage.getItem('ko-okey-raf'))}catch{}rafta=eski?.k===yeni&&Array.isArray(eski.a)&&eski.a.length===B.slotCount?eski.a:B.slots(d.hand)}
 const tas=rafta[selected];rafta=B.syncSlots(rafta,d.hand);selected=tas==null?-1:rafta.indexOf(tas);rafYaz()
}
const rafYaz=()=>{try{sessionStorage.setItem('ko-okey-raf',JSON.stringify({k:rafAnahtar,a:rafta}))}catch{}};
function al(x){d=x;s=cevir(x);bitis=Number.isFinite(x.kalan)?performance.now()+x.kalan:null;yerlestir()}

/* ---------- gelen durum: once son hamle masada gorunur, sonra yeni hal yazilir ---------- */
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||!e.data?.oda)return;kuyruk.push(e.data.oda);if(!anim)sirada()});
function sirada(){
 const m=kuyruk.shift();if(!m)return;
 const x=m.data;if(!x)return sirada();
 const once=d,ayniEl=once&&oda.code===m.code&&oda.round===m.round&&once.ben===x.ben;
 if(!ayniEl){oda=m;bekle=0;oylandi=false;thinking=null;flyingP=null;$('flight').replaceChildren();al(x);if(x.winner!=null){sonuc();return sirada()}show('play');sound('basla');if(x.rev===0)gosterge();return sirada()}
 const ilerledi=x.rev>once.rev,h=ilerledi?x.hamle:null;oda=m;
 if(!ilerledi){const b=bekle;al(x);bekle=b;if(x.winner!=null)sonuc();else render();return sirada()}
 const p=h?bana(h.p):-1,benim=p===0&&!h.yerine;bekle=0;
 const bitir=()=>{anim=false;flyingP=null;thinking=null;al(x);if(x.winner!=null){render();anim=true;setTimeout(()=>{anim=false;sonuc();sirada()},reduced?150:700)}else{render();if(s.turn===0&&!kuyruk.length&&!benim)sound('dokun');sirada()}};
 if(!h||document.hidden||kuyruk.length>1)return bitir();
 if(p===0&&h.yerine)bildir('Bu elde senin yerine bot oynadı.');
 if(benim){
  // tasi zaten attim ya da simdi cektim
  if(h.from){const eski=new Set(once.hand),id=x.hand.find(i=>!eski.has(i));const src=$(h.from==='stock'?'stock':'incoming'),sr=cekKaynak||(src.querySelector('.tile')||src).getBoundingClientRect();al(x);if(id!=null){const at=rafta.indexOf(id);if(Number.isInteger(cekHedef)&&cekHedef!==at)B.moveSlot(rafta,at,cekHedef);selected=rafta.indexOf(id);rafYaz()}cekKaynak=cekHedef=null;anim=true;render();const slot=rack.children[selected],tr=slot?.getBoundingClientRect();if(!tr)return bitir();slot.classList.add('in-flight');flightSize(tr);sound(h.from==='stock'?'cek':'al');return ucur(id,offRect(sr),offRect(tr),bitir)}
  return bitir()
 }
 anim=true;const g=BahceMasa.geom(isLand()),seat=p===2?g.top:p===1?g.right:p===0?g.rack.slice(0,2):g.left;
 const at=()=>{if(h.id==null)return bitir();thinking=null;flyingP=p;s=cevir(x);s.turn=p;s.result=null;drawScene();ucur(h.id,offPoint(seat),offPoint(p===0?g.throwAt:g.discard[p]),()=>{sound('rakipat');bitir()})};
 if(h.from){flyingP=h.from==='discard'?(p+3)%4:null;drawScene();const acik=h.from==='discard'?s.discards[(p+3)%4].at(-1):null;ucur(acik,offPoint(h.from==='discard'?g.discard[(p+3)%4]:g.stock),offPoint(seat),()=>{sound(h.from==='discard'?'al':'cek');if(h.id==null)return bitir();setTimeout(at,reduced?60:260)},h.from==='stock')}else at()
}

/* ---------- cizim ---------- */
function isLand(){return matchMedia('(orientation:landscape) and (min-width:600px)').matches}
function drawScene(){if(!s)return;BahceMasa.draw(scene,{game:{state:s},kisi:[null,kisi(1),kisi(2),kisi(3)],landscape:isLand(),rack:view!=='play',result:view==='result',flyingP})}
function flower(){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 40 40');svg.setAttribute('class','joker-flower');svg.setAttribute('aria-hidden','true');for(let i=0;i<8;i++){const e=document.createElementNS(ns,'ellipse');for(const [k,v] of Object.entries({cx:20,cy:10,rx:3.4,ry:8,transform:'rotate('+i*45+' 20 20)',fill:'currentColor'}))e.setAttribute(k,v);svg.append(e)}const c=document.createElementNS(ns,'circle');for(const [k,v] of Object.entries({cx:20,cy:20,r:3.4,fill:'#f8efcf'}))c.setAttribute(k,v);svg.append(c);return svg}
function tile(id,as=null){
 let k=id>=104?O.joker(d.indicator):O.key(id);const e=document.createElement('span'),wild=O.real(id,d.indicator)===-1,assigned=as!=null&&(wild||id>=104);if(assigned)k=as;
 e.className='tile'+(wild?' real':'')+(id>=104?' fake':'')+(assigned?' assigned-joker':'');e.style.color=id>=104&&!assigned?'#233a62':colors[O.color(k)];e.dataset.color=String(O.color(k));e.setAttribute('role','img');e.setAttribute('aria-label',O.name(id,d.indicator));
 if(id>=104&&!assigned)e.append(flower());else{const n=document.createElement('span');n.className='tile-num';n.textContent=O.num(k);e.append(n)}
 if(assigned){const b=document.createElement('i');b.className='joker-badge';b.textContent=id>=104?'✿':'★';e.append(b)}
 const sm=document.createElement('small');sm.textContent=id>=104?'SAHTE':wild?'OKEY':['●','■','◆','▲'][O.color(k)]+' '+['K','S','M','Y'][O.color(k)];sm.setAttribute('aria-hidden','true');e.append(sm);return e
}
const canPlay=()=>view==='play'&&!anim&&!bekle&&!!s&&!s.result&&s.turn===0;
const selectedID=()=>rafta?.[selected]??null;
function refreshRack(){
 if(drag)return;rack.replaceChildren();const layout=B.rackLayout(rafta,!isLand()),hidden=new Set(layout.hidden);rack.style.setProperty('--rack-cols',layout.columns);
 rafta.forEach((id,i)=>{const b=document.createElement('button');b.className='slot';b.hidden=hidden.has(i);b.dataset.index=i;b.setAttribute('aria-label',id==null?'Boş yer '+(i+1):O.name(id,d.indicator));b.setAttribute('aria-pressed',String(i===selected));if(id!=null)b.append(tile(id));
  b.onclick=e=>{if(e.detail===0)selectSlot(i)};b.onkeydown=e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();const dir=e.key==='ArrowLeft'?-1:1;let to=i+dir;while(hidden.has(to))to+=dir;if(to>=0&&to<B.slotCount){B.moveSlot(rafta,i,to);selected=to;rafYaz();refreshRack();rack.children[to].focus();sound('surukle')}};rack.append(b)})
}
function refreshIncoming(draw){
 const b=$('incoming'),aldim=s.turn===0&&s.drawnDiscard!=null,id=aldim?undefined:s.discards[3].at(-1),ready=draw&&id!==undefined;b.disabled=!ready;b.replaceChildren();b.classList.toggle('has-tile',id!==undefined);b.classList.toggle('can-take',ready);
 if(id!==undefined)b.append(tile(id));else{const x=document.createElement('span');x.className='incoming-empty';x.setAttribute('aria-hidden','true');x.textContent='—';b.append(x)}
 const c=document.createElement('span');c.className='incoming-caption';c.textContent=ready?'Soldan al':aldim?'Aldın':id===undefined?'Taş yok':'Sıra bekle';b.append(c);
 b.setAttribute('aria-label',ready?'Soldan al: '+O.name(id,d.indicator):'Soldan taş şu an alınamaz')
}
function show(v){view=v;$('stage').dataset.view=v;$('game').hidden=$('rackArea').hidden=v!=='play';$('result').hidden=v!=='result';window.KuzgunMusic?.setActive(!document.hidden);render()}
const DUSUN={Kuzgo:'Hmm, ne yapsam?','Rıza Dayı':'Hangisini atsam?','Halil Usta':'Şu taş işe yarar mı?'};
function render(){
 if(!d)return;drawScene();
 $('topLabel').textContent='EL '+d.el+' · '+(d.es?'TAKIM ':'')+seker(0)+' ŞEKER';if(view!=='play')return;
 for(const [id,p] of [['ayse',3],['kuzgo',2],['cem',1]]){const e=$(id),k=kisi(p);e.textContent=ad(p)+(d.es&&p===2?' · takımın':' · '+seker(p));e.classList.toggle('active',s.turn===p);e.classList.toggle('es',d.es&&p===2);e.classList.toggle('uzak',!!k.uzak)}
 $('stockCount').textContent=d.stock;
 const mine=canPlay(),draw=mine&&s.phase==='draw',disc=mine&&s.phase==='discard',id=selectedID(),ready=disc?B.getFinish(s):[];
 $('stock').disabled=!draw||!d.stock;refreshIncoming(draw);$('discard').disabled=!disc||id==null||id===s.drawnDiscard;$('throwZone').disabled=$('discard').disabled;$('finish').disabled=!ready.length;$('finish').classList.toggle('ready',ready.length>0);$('rackArea').classList.toggle('ready',ready.length>0);
 const k=s.turn?kisi(s.turn):null,dusun=k?.bot&&!anim?DUSUN[k.bot]:'';$('thought').hidden=!dusun;$('thought').dataset.player=s.turn;$('thought').textContent=dusun||'';
 $('tell').hidden=!d.tell||!!dusun;$('tell').textContent='Kuzgo tüylerini kabarttı. Bir taş mı bekliyor?';
 yazTurn(ready,id);refreshRack()
}
function yazTurn(ready=canPlay()&&s.phase==='discard'?B.getFinish(s):[],id=selectedID()){
 if(!s||view!=='play')return;const kalan=bitis==null?null:Math.ceil((bitis-performance.now())/1000),acele=kalan!=null&&kalan<=15,k=s.turn?kisi(s.turn):null;
 let y=s.turn?(k.uzak?ad(s.turn)+' koptu, dönene kadar yerine bot oynuyor.':ad(s.turn)+' düşünüyor…'):bekle?'Taş masada…':s.phase==='draw'?'Sıra sende. Ortadan veya soldan taş al.':ready.length?'Bitirebilirsin! Bitir’e dokun.':id!=null&&id===s.drawnDiscard?'Aldığın taş geri atılmaz. Başkasını seç.':'Sıra sende. Taşını masaya sürükle veya seçip at.';
 if(acele&&!k?.uzak)y+=' '+Math.max(0,kalan)+' sn';
 $('turn').classList.toggle('acele',acele&&s.turn===0);if($('turn').textContent!==y)$('turn').textContent=y
}
setInterval(()=>{if(d&&bitis!=null&&!s.result)yazTurn()},500);
setInterval(()=>{if(d&&view==='play'&&!document.hidden)window.Ses?.dongu('deniz',1,.7)},180);
function bildir(y){const n=$('indicatorNotice');clearTimeout(bildirimZ);n.hidden=false;n.textContent=y;bildirimZ=setTimeout(()=>{n.hidden=true},2600)}
function gosterge(){if(d.gosterge<0)return;const p=bana(d.gosterge);sound('gosterge');bildir(ad(p)+(p?' göstergeyi açtı':', göstergeyi açtın')+(d.es?' · rakip takımdan 1 şeker':' · diğerlerinden 1 şeker'))}

/* ---------- ucan tas ---------- */
function offRect(r){const f=$('flight').getBoundingClientRect();return [r.left+r.width/2-f.left-f.width/2,r.top+r.height/2-f.top-f.height/2]}
function offPoint(q){const a=scene.getBoundingClientRect(),g=BahceMasa.geom(isLand());return offRect({left:a.left+q[0]/g.W*a.width,top:a.top+q[1]/g.H*a.height,width:0,height:0})}
function flightSize(r){const f=$('flight');f.style.width=r?r.width+'px':'';f.style.height=r?r.height+'px':''}
function ucur(id,from,to,bitince,kapali=false,shrink=1){const f=$('flight');f.replaceChildren();if(kapali||id==null){const b=document.createElement('span');b.className='tile';b.style.background='#e2d2ad';f.append(b)}else f.append(tile(id));const ms=reduced?60:250;if(!reduced)f.animate?.([{transform:'translate('+from[0]+'px,'+from[1]+'px) rotate(-5deg)'},{transform:'translate('+to[0]+'px,'+to[1]+'px) rotate(3deg) scale('+shrink+')'}],{duration:ms,easing:'ease-out'});setTimeout(()=>{f.replaceChildren();flightSize(null);bitince()},ms+5)}

/* ---------- oyuncunun hamlesi ---------- */
let cekKaynak=null,cekHedef=null,bekleNo=0;
function gonder(x){const n=++bekleNo;bekle=n;soyle({hamle:x});
 // yanit gelmezse (kopma, gec kalan hamle) el sunucudaki haline doner
 setTimeout(()=>{if(bekle===n){bekle=0;cekKaynak=cekHedef=null;anim=false;flyingP=null;al(d);render();sirada()}},4500)}
function draw(from,hedef=null,kaynak=null){if(!canPlay()||s.phase!=='draw'||from==='stock'&&!d.stock||from==='discard'&&!s.discards[3].length)return false;cekHedef=hedef;cekKaynak=kaynak;gonder({move:'draw',from});render();return true}
function doThrow(declare=false,id=selectedID(),kaynak=null){
 if(!canPlay()||s.phase!=='discard')return false;const son=B.getFinish(s);if(declare&&!son.includes(id))id=son[0];
 if(id==null||id===s.drawnDiscard||declare&&!son.length){sound('yanlis');return false}
 const origin=kaynak||rack.children[rafta.indexOf(id)]?.getBoundingClientRect(),g=BahceMasa.geom(isLand());
 gonder({move:'discard',n:id,finish:declare});
 rafta=rafta.map(x=>x===id?null:x);selected=-1;anim=true;render();flightSize(origin);
 ucur(id,origin?offRect(origin):offPoint(g.rack.slice(0,2)),offPoint(g.throwAt),()=>{sound('at');anim=false;if(bekle)s.discards[0]=[id];drawScene();sirada()},false,.68);return true
}
function selectSlot(i){if(view!=='play'||!rafta)return;const v=rafta[i];if(v==null&&selected>=0){if(B.moveSlot(rafta,selected,i)){sound('surukle');selected=i;rafYaz()}}else if(v!=null){selected=selected===i?-1:i;sound('dokun')}render()}
function attachGhost(a,src,e){const r=src.getBoundingClientRect();a.ghost=tile(a.id);a.ghost.classList.add('ghost');a.ghost.style.width=r.width+'px';a.ghost.style.height=r.height+'px';a.ghost.style.fontSize=getComputedStyle(src).fontSize;a.offsetX=a.x-r.left;a.offsetY=a.y-r.top+(e.pointerType==='touch'?Math.max(24,r.height*.7):0);a.source=src;src.classList.add('drag-origin');document.body.append(a.ghost);moveGhost(a,e)}
function moveGhost(a,e){if(a.ghost){a.ghost.style.left=(e.clientX-a.offsetX)+'px';a.ghost.style.top=(e.clientY-a.offsetY)+'px'}}
function cleanupGhost(a){a?.ghost?.remove();a?.source?.classList.remove('drag-origin')}
const incoming=$('incoming');
incoming.addEventListener('pointerdown',e=>{if(incoming.disabled||e.button!==0)return;skipIncomingClick=false;incomingDrag={ptr:e.pointerId,id:s.discards[3].at(-1),x:e.clientX,y:e.clientY};incoming.setPointerCapture(e.pointerId)});
incoming.addEventListener('pointermove',e=>{const a=incomingDrag;if(!a||a.ptr!==e.pointerId)return;if(!a.ghost&&Math.hypot(e.clientX-a.x,e.clientY-a.y)>4)attachGhost(a,incoming.querySelector('.tile')||incoming,e);moveGhost(a,e)});
const incomingCancel=()=>{cleanupGhost(incomingDrag);incomingDrag=null};incoming.addEventListener('pointercancel',incomingCancel);
incoming.addEventListener('pointerup',e=>{const a=incomingDrag;if(!a||a.ptr!==e.pointerId)return;incomingDrag=null;if(!a.ghost)return;moveGhost(a,e);skipIncomingClick=true;const r=a.ghost.getBoundingClientRect(),el=document.elementFromPoint(e.clientX,e.clientY),slot=el?.closest('.slot');cleanupGhost(a);if(slot||el?.closest('#rackArea'))draw('discard',slot?Number(slot.dataset.index):null,r);setTimeout(()=>{skipIncomingClick=false},0)});
rack.addEventListener('pointerdown',e=>{const b=e.target.closest('.slot');if(!b||!rafta||e.button!==0)return;const i=Number(b.dataset.index);if(rafta[i]==null){selectSlot(i);return}drag={i,id:rafta[i],x:e.clientX,y:e.clientY,ptr:e.pointerId,slot:b};rack.setPointerCapture(e.pointerId)});
rack.addEventListener('pointermove',e=>{if(!drag||drag.ptr!==e.pointerId)return;if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4){attachGhost(drag,drag.slot.querySelector('.tile'),e);sound('surukle')}moveGhost(drag,e)});
rack.addEventListener('pointerup',e=>{
 if(!drag||drag.ptr!==e.pointerId)return;const a=drag;drag=null;if(!a.ghost){selectSlot(a.i);return}
 moveGhost(a,e);const el=document.elementFromPoint(e.clientX,e.clientY),b=el?.closest('.slot'),r=a.ghost.getBoundingClientRect(),i=rafta.indexOf(a.id);cleanupGhost(a);if(i<0){render();return}
 if(b){const j=Number(b.dataset.index);if(B.moveSlot(rafta,i,j)){selected=j;sound('surukle');rafYaz()}render()}
 else if((el?.closest('#throwZone')||e.clientY<rack.getBoundingClientRect().top-24)&&canPlay()&&s.phase==='discard'){selected=i;if(!doThrow(false,a.id,r))render()}else render()
});
rack.addEventListener('pointercancel',()=>{cleanupGhost(drag);drag=null;render()});

/* ---------- el sonu ---------- */
const PERI={pairs:'Yedi çift. ',melds:'Perler tamam. '};
function sonuc(){
 const r=s.result,yeni=view!=='result';if(!r)return;view='result';$('stage').dataset.view='result';$('game').hidden=$('rackArea').hidden=true;$('result').hidden=false;cleanupGhost(drag);drag=null;incomingCancel();render();
 const takim=p=>d.es&&p%2===0,kazandim=r.winner===0||d.es&&r.winner===2,es=ad(2);
 $('handResult').textContent=d.over?'MAÇ BİTTİ':'EL '+d.el+' BİTTİ';
 if(d.over){const en=Math.max(...[0,1,2,3].map(seker)),ilk=[0,1,2,3].filter(p=>seker(p)===en);$('resultTitle').textContent=d.es?(seker(0)===seker(1)?'Takımlar eşit.':seker(0)>seker(1)?'Masa sizin!':'Maçı rakip takım aldı.'):ilk.length>1?ilk.map(ad).join(' ve ')+' eşit.':ilk[0]===0?'Masa senin!':ad(ilk[0])+' maçı aldı.'}
 else $('resultTitle').textContent=r.winner<0?'Deste bitti.':r.winner===0?(d.es?'Takımına eli aldın!':'Eli sen aldın!'):takim(r.winner)?es+' bitirdi, el sizin!':ad(r.winner)+' eli aldı.';
 const ceza=r.winner<0?0:r.kind==='pairs'||r.okey?4:2,bek=[1,2,3,0].filter(p=>p!==r.winner).map(p=>[p,B.legalWaiting(s.hands[p],d.indicator,d.yerde)[0]]).find(x=>x[1]!=null);
 $('resultInfo').textContent=(r.winner<0?'Berabere, şekerler yerinde.':(r.okey?'Okeyle bitiş. ':PERI[r.kind]||'')+(d.es?'Kaybeden takımdan ':'Diğerlerinden ')+ceza+' şeker gitti.')+(bek?' '+(bek[0]?ad(bek[0])+' ':'Sen ')+O.COLORS[O.color(bek[1])].toLocaleLowerCase('tr-TR')+' '+O.num(bek[1])+(bek[0]?' bekliyordu.':' bekliyordun.'):'');
 const sc=$('score');sc.replaceChildren();sc.classList.toggle('ikili',d.es);for(const [y,n] of d.es?[['Sen ve '+es,seker(0)],[ad(1)+' ve '+ad(3),seker(1)]]:[0,1,2,3].map(p=>[ad(p),seker(p)])){const e=document.createElement('span'),b=document.createElement('b');e.textContent=y;b.textContent=n;e.append(b);sc.append(e)}
 if(yeni||!$('reveals').children.length){const v=$('reveals');v.replaceChildren();for(const p of [r.winner,0,1,2,3].filter((q,i,a)=>q>=0&&a.indexOf(q)===i)){const row=document.createElement('div');row.className='reveal-row';const l=document.createElement('label');l.textContent=ad(p);row.append(l);const grup=p===r.winner?r.groups:null,tas=grup?grup.flat():B.arrange(s.hands[p],d.indicator).filter(x=>x!=null).map(id=>({id,as:null})),bas=new Set();if(grup){let o=0;for(const g of grup){bas.add(o);o+=g.length}}tas.forEach((x,i)=>{const e=tile(x.id,x.as);if(i&&bas.has(i))e.classList.add('meld-start');e.style.animationDelay=i*25+'ms';row.append(e)});if(grup)grup.forEach((_,i)=>setTimeout(()=>{if(view==='result')sound('per')},i*145+120));v.append(row)}}
 if(yeni){sound('seker');setTimeout(()=>{if(view==='result')sound(kazandim?'kazan':'kaybet')},750)}
 oylar()
}
function oylar(){
 const ben=oda.players[oda.seat],b=$('again'),diger=oda.players.filter((_,j)=>j!==oda.seat),hazir=diger.filter(x=>x.vote).map(x=>x.name),yok=diger.filter(x=>!x.vote&&!x.away).map(x=>x.name);oylandi=!!ben?.vote;
 b.disabled=oylandi;b.textContent=oylandi?'Hazırsın':d.over?'Yeni maç':'Bir el daha';
 $('oylar').textContent=oylandi?(yok.length?yok.join(' ve ')+' bekleniyor…':'Taşlar dağıtılıyor…'):hazir.length?hazir.join(' ve ')+' hazır, seni bekliyor.':''
}
$('again').onclick=()=>{if(oylandi)return;sound('dokun');soyle({op:'again'})};
$('stock').onclick=()=>draw('stock');incoming.onclick=()=>{if(!skipIncomingClick)draw('discard')};$('discard').onclick=()=>doThrow();$('throwZone').onclick=()=>doThrow();$('finish').onclick=()=>doThrow(true);
$('sort').onclick=()=>{if(!d||view!=='play'||bekle)return;rafta=B.arrange(d.hand,d.indicator);selected=-1;sound('diz');rafYaz();render()};
const sor=()=>{if(!d)return soyle({op:'leave'});const n=oda.players.length-1;$('kalkSoz').textContent=n?'Yerine bir bot oturur, '+(n===1?oda.players.find((_,j)=>j!==oda.seat).name+' oynamaya devam eder.':'diğerleri oynamaya devam eder.'):'Masada başka oyuncu yok, oda kapanır.';$('pause').showModal()};
$('back').onclick=$('kalk').onclick=sor;$('resume').onclick=()=>$('pause').close();$('leave').onclick=()=>{$('pause').close();soyle({op:'leave'})};
document.addEventListener('visibilitychange',()=>{window.KuzgunMusic?.setActive(!document.hidden);if(!document.hidden)render()});
window.addEventListener('resize',()=>{drawScene();if(d&&view==='play'&&!anim&&!drag)refreshRack()});
BahceMasa.ready().then(drawScene);soyle({hazir:true});
})();
