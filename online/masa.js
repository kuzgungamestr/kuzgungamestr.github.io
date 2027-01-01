'use strict';
const Masa=(()=>{
const titles={satranc:'Satranç',tavla:'Tavla',mangala:'Mangala',okey:'Okey'};
const help={satranc:'Taşını seç, işaretli kareye dokun. Beyaz başlar.',tavla:'Açılış zarı otomatik. Pulunu seç, sonra hedefe dokun.',mangala:'Alt sıradaki kuyularından birini seç. 25 taşı toplayan kazanır.'};
let selected=null,promotion=null,key='',root,room,send;
const range=n=>Array.from({length:n},(_,i)=>i);
const button=(text,cmd,cls='',disabled=false,label='')=>'<button type="button" class="'+cls+'" data-play="'+cmd+'" '+(disabled?'disabled ':'')+(label?'aria-label="'+label+'"':'')+'>'+text+'</button>';
const pieces={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
function chess(d,i){
 let squares=range(64);if(i!==d.first)squares.reverse()
 const sq=n=>'abcdefgh'[n%8]+(8-(n>>3));
 return '<div class="squares">'+squares.map(n=>{
  const a=sq(n),p=d.board[n],can=d.legal.some(m=>m.startsWith(a)),target=d.legal.some(m=>m.startsWith(selected+a))
  const pawn='<svg aria-hidden="true" viewBox="0 0 40 40" width="82%" height="82%" fill="currentColor" stroke="#392c24" stroke-width="1.4"><path d="M16 15a6 6 0 1 1 8 0c4 2 5 6 3 8h-2c0 6 6 5 6 10H9c0-5 6-4 6-10h-2c-2-2-1-6 3-8Z"/><path d="M14 23h12M11 30h18"/></svg>'
  return button((p[1]==='p'?pawn:p?pieces['b'+p[1]]+'︎':'')+'<sup>'+a+'</sup>',a,[(n+(n>>3))%2?'dark':'light',a===selected?'chosen':'',target?'target':'',p[0]==='w'?'white':'black'].join(' '),!can&&!target,a+' '+(pieces[p]||''))
 }).join('')+'</div>'+(promotion?'<div class="row">'+['q','r','b','n'].map((x,n)=>button(['Vezir','Kale','Fil','At'][n],promotion+x)).join('')+'</div>':'')+'<small>'+(i===d.first?'Beyaz':'Siyah')+' · '+(d.last||'İlk hamle')+(d.check?' · Şah!':'')+'</small>'
}
function mangala(d,i){
 const row=(p,up)=>{const a=range(6).map(n=>n+p*7);if(up)a.reverse()
 return '<div class="wells">'+a.map(n=>button('<i>'+range(Math.min(8,d.b[n])).map(()=>'<b></b>').join('')+'</i>'+d.b[n],n,n===d.last?.to?'chosen':'',!d.legal.includes(n),'Kuyu '+(n%7+1)+' · '+d.b[n]+' taş')).join('')+'</div>'}
 return '<div class="wood"><strong>Rakip · '+d.b[13-7*i]+'</strong>'+row(1-i,true)+row(i,false)+'<strong>Sen · '+d.b[6+7*i]+'</strong></div><small>'+(d.last?.again?'Ek hamle':d.last?.captured?d.last.captured+' taş alındı':'48 taş · 12 kuyu')+'</small>'
}
function tavla(d,i){
 const point=n=>{
  const count=d.board[n-1],src=d.legal.some(x=>x.from===n),dst=d.legal.some(x=>x.from===selected&&x.to===n)
  return button('<small>'+n+'</small>'+(count?range(Math.min(4,Math.abs(count))).map(j=>'<b class="'+(count>0?'cream':'coal')+'">'+(j?'':Math.abs(count))+'</b>').join(''):''),n,dst?'target':selected===n?'chosen':'',!src&&!dst,n+'. hane · '+Math.abs(count)+' pul')
 }
 const a=range(12).map(x=>i?12-x:x+13),b=range(12).map(x=>25-a[x])
 return '<small>'+(i?'Siyah · 1 → 24':'Beyaz · 24 → 1')+' · Toplanan '+d.off[i]+' / 15 · Rakip '+d.off[1-i]+'</small><div class="points">'+a.concat(b).map(point).join('')+'</div><div class="dice">'+d.remain.map(n=>'⚀⚁⚂⚃⚄⚅'[n-1]).join(' ')+'</div>'+
 (d.bar[i]?button('Kırık · '+d.bar[i],'bar',selected==='bar'?'chosen':'',!d.legal.length):'')+
 d.legal.filter(x=>x.from===selected&&x.to==='off').map(x=>button('Topla · '+x.die,'off'+x.die,'gold')).join('')+
 (d.turn===i&&d.winner==null&&!d.legal.length?button(d.remain.length?'Kapalı · Pas':'Zar at',d.remain.length?'pass':'roll','gold'):'')+
 '<small>'+(d.last||'Açılış zarları')+' · Rakibin kırığı '+d.bar[1-i]+'</small>'
}
/* Okey: tek kisilik Kiyi Cay Bahcesi masasi, kendi cercevesinde (okey.html). Burasi yalniz tasir. */
let kare=null
const yolla=()=>kare?.contentWindow?.postMessage({oda:room},location.origin)
function okeyMasa(el){
 if(!kare||!el.contains(kare)){kare=document.createElement('iframe');kare.title='Okey masası';kare.allow='autoplay';kare.src='./okey.html?v=1';el.replaceChildren(kare);return}
 yolla()
}
window.addEventListener('message',e=>{
 const m=e.data;if(e.origin!==location.origin||!kare||e.source!==kare.contentWindow||!m?.okey||!send)return
 if(m.hazir)yolla();else if(m.hamle)send('table',m.hamle);else if(['again','leave'].includes(m.op))send(m.op)
})
// Olcum satiri yalniz bu belgedeki dugmeleri gorur. Cercevedeki sonuc ekraninin yerini ona gorunmez kutularla bildirir, boylece "Bir el daha"nin ustune binmez.
let dolu=null
setInterval(()=>{
 const ic=kare?.isConnected&&kare.contentDocument,sayfa=ic&&ic.querySelector('#result:not([hidden]) .result-sheet')
 if(!sayfa){dolu?.remove();dolu=null;return}
 if(!dolu){dolu=document.createElement('div');dolu.className='okeyDolu';dolu.setAttribute('aria-hidden','true');document.body.append(dolu)}
 const k=kare.getBoundingClientRect(),yer=[...sayfa.children].map(x=>x.getBoundingClientRect()).filter(r=>r.width>1&&r.height>1).map(r=>'left:'+Math.round(r.left+k.left)+'px;top:'+Math.round(r.top+k.top)+'px;width:'+Math.round(r.width)+'px;height:'+Math.round(r.height)+'px')
 if(dolu.dataset.yer!==yer.join()){dolu.dataset.yer=yer.join();dolu.innerHTML=yer.map(s=>'<i role="button" style="'+s+'"></i>').join('')}
},250)
// Bekleme: kim varsa onunla baslanir, bos koltuklara bot oturur
function okeyBekle(r,koltuklar,btn,davet){
 const n=r.players.length,ben=r.players[r.seat],bos=4-n,bot=['Kuzgo','Halil Usta','Rıza Dayı'].slice(0,bos),botlar=bot.join(n===2?' ile ':', ')
 let sira=0;const kart=koltuklar.replace(/Boş koltuk/g,()=>'<span class="botYer">'+bot[sira++]+'<small>bot</small></span>')
 const es=n<2?'':'<div class="esSec" role="group" aria-label="Nasıl oynayalım?">'+[['1',n===2?'İkimiz takım':'Eşli, karşılıklı'],['0','Herkes tek']].map(([v,y])=>'<button data-op="es" data-deger="'+v+'" aria-pressed="'+(r.es===(v==='1'))+'">'+y+'</button>').join('')+'</div>'
 const soz=n===1?'Arkadaşın gelirse takım olursunuz, gelmezse botlarla oynarsın.':r.es?(n===2?'Karşılıklı oturursunuz. Biriniz bitirince ikiniz de kazanırsınız. Rakip: '+botlar+'.':'Karşılıklı oturanlar takım: '+esler(r)+'.'):bos?'Herkes kendine oynar. Boş yere '+botlar+' oturur.':'Herkes kendine oynar.'
 const basla=ben.ready?'<p class="bekliyor">'+(r.players.filter(x=>!x.ready).map(x=>x.name).join(' ve ')||'Diğerleri')+' bekleniyor…</p>':btn('ready',n===1?'Beklemeden botlarla başla':bos?'Hazırım, botlarla başla':'Hazırım',n===1&&!r.random?'sade':'gold')
 const davetKismi=r.random?(bos?'<p class="ara">Oyuncu aranıyor…</p>':''):bos?(n>1?'<p class="ayrac">Bot yerine başka arkadaş da çağırabilirsiniz</p>':'')+'<p class="code">'+r.code+'</p>'+btn('copy',davet,n===1?'gold':''):''
 return kart+es+'<p>'+soz+'</p>'+(n===1?davetKismi+basla:basla+davetKismi)
}
const esler=r=>{const a=j=>r.players[j]?.name||'Kuzgo';return a(0)+' ile '+a(2)+', '+a(1)+' ile '+a(3)}
function paint(){
 const r=room,d=r.data,i=r.seat,turn=d.turn,win=d.winner;
 const status=win!=null?(win===-1?'Berabere':win===i?'Kazandın!':r.players[win].name+' kazandı')+(d.mars?' · Mars':''):turn===i?'Sıra sende':(turn+1)+'. oyuncu · '+r.players[turn].name;
 root.innerHTML='<div class="mesa"><div class="strip"><b>'+titles[r.game]+'</b><strong role="status">'+status+'</strong></div>'+({satranc:chess,tavla,mangala})[r.game](d,i)+(win!=null?button('Rövanş · '+r.players.filter(x=>x.vote).length+'/'+r.players.length,'again','gold',!!r.players[i].vote):'')+'<small>'+help[r.game]+'</small></div>'
}
function click(e){
 const b=e.target.closest('[data-play]');if(!b||b.disabled||!root.contains(b))return
 const a=b.dataset.play,d=room.data
 if(a==='again')return send('again')
 const go=m=>{send('table',m)}
 if(room.game==='mangala')return go({n:+a})
 if(room.game==='satranc'){
  if(a.length===5)return go({move:a})
  const targets=d.legal.filter(x=>x.startsWith(selected+a))
  if(targets.length===1)return go({move:targets[0]})
  if(targets.length>1)promotion=selected+a
  else{promotion=null;selected=a}
 }else if(room.game==='tavla'){
  if(['pass','roll'].includes(a))return go({move:a})
  const x=d.legal.find(m=>m.from===selected&&(m.to===+a||m.to==='off'&&a==='off'+m.die))
  if(x)return go(x)
  selected=a==='bar'?a:+a
 }
 paint()
}
function show(r,el,act){
 if(root!==el){root=el;root.addEventListener('click',click)}
 room=r;send=act
 if(r.game==='okey'){if(r.phase!=='wait'&&r.data)okeyMasa(el);return}
 const next=[r.code,r.round,r.rev].join('/')
 if(next!==key){selected=promotion=null;key=next}
 paint()
}
return {show,titles,help,okeyBekle}
})()
