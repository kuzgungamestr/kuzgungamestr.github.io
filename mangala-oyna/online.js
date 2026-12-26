'use strict';(()=>{
 const $=id=>document.getElementById(id),M=Mangala,D=CinarCizim,canvas=$('scene'),ctx=canvas.getContext('2d');
 const ENDPOINT='https://zlzxqfovwymihraukyui.supabase.co/functions/v1/kuzgun-friends-v1',KEY='kuzgun-online-guest-v1',ROOM='kuzgun-mangala-room-v1',CODE='kuzgun-mangala-invite-v1';
 const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},save=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch{}};
 let guest=read(KEY),roomId=read(ROOM),code=read(CODE),r=null,view='menu',busy=false,timer=0,serial=0,waiting=null;
 const bird=new Image();bird.src='/img/kuzgo.webp';const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const buttons={};for(const i of [...M.side(0),...M.side(1)]){let b=document.createElement('button');b.className='pit';b.type='button';let n=document.createElement('span');n.className='count';b.append(n);$('pits').append(b);buttons[i]=b;b.onclick=()=>move(i)}
 const localIndex=i=>r?.seat===1?(i+7)%14:i;
 const values=()=>r?Array.from({length:14},(_,i)=>r.state.b[localIndex(i)]):M.initial().b;
 const sound=(s)=>window.Ses?.cal(s);
 const msg=t=>$(view==='menu'?'menuStatus':'playStatus').textContent=t;
 async function api(action,args={}){
  const headers={'Content-Type':'application/json'};if(guest?.token)headers['X-Kuzgun-Guest']=guest.token;
  const c=new AbortController(),timeout=setTimeout(()=>c.abort(),9000);
  try{let x=await fetch(ENDPOINT,{method:'POST',headers,body:JSON.stringify({action,...args}),signal:c.signal}),j=await x.json();if(!x.ok){if(x.status===401){guest=null;save(KEY,null)}throw new Error(j.error||'Bağlantı kurulamadı.')}return j}finally{clearTimeout(timeout)}
 }
 function change(v){view=v;$('stage').dataset.view=v;for(const k of ['menu','play','result'])$(k).hidden=k!==v;$('fieldLabels').hidden=v==='menu';$('pits').hidden=v!=='play';if(v==='menu'){$('resume').hidden=!roomId;clearTimeout(timer)}window.KuzgunMusic?.setActive(!document.hidden&&v!=='result'&&window.Ses?.acik!==false);hud()}
 function register(next){if(guest?.token)return next();waiting=next;$('consent').showModal()}
 $('approve').onclick=async()=>{if(busy)return;busy=true;try{const g=await api('consent',{policy:'rank-v1'});guest=g;save(KEY,g);$('consent').close();let n=waiting;waiting=null;busy=false;await n?.()}catch(e){$('consent').close();msg(e.message)}finally{busy=false}};
 $('cancelConsent').onclick=()=>{waiting=null;$('consent').close()};
 function valid(x){return x&&[0,1].includes(x.seat)&&typeof x.room==='string'&&Number.isInteger(x.revision)&&M.valid(x.state)&&x.state.moves===x.revision&&typeof x.ready==='boolean'}
 function install(x){if(!valid(x))throw Error('Masa doğrulanamadı.');if(r&&r.room===x.room&&x.revision<r.revision)return;if(x.room!==roomId){code=x.code||null;save(CODE,code)}else if(x.code){code=x.code;save(CODE,code)}roomId=x.room;save(ROOM,roomId);const old=r;r=x;if(old&&old.room===x.room&&x.revision>old.revision){sound('tas');if(x.state.last?.captured)sound('cift')}if(x.state.done){sound(x.state.winner===x.seat?'kazan':'kaybet');change('result')}else change('play');if(!x.state.done)poll()}
 async function run(action,args={}){if(busy)return;busy=true;hud();const n=++serial;try{const x=await api(action,args);if(n===serial)install(x)}catch(e){msg(e.message);if(view==='play')poll()}finally{busy=false;hud()}}
 function poll(){clearTimeout(timer);if(view!=='play'||document.hidden||!roomId)return;timer=setTimeout(async()=>{if(busy){poll();return}await run('room-read',{room:roomId})},3000)}
 function move(i){if(busy||!r?.ready||r.state.done||r.state.turn!==r.seat)return;const w=localIndex(i);if(!M.legal(r.state).includes(w))return;sound('topla');run('room-move',{room:r.room,revision:r.revision,well:w})}
 $('create').onclick=()=>register(()=>run('room-create'));$('resume').onclick=()=>register(()=>run('room-read',{room:roomId}));$('join').onclick=()=>{$('joinDialog').showModal();$('joinCode').focus()};$('joinCancel').onclick=()=>$('joinDialog').close();
 function inviteCode(s){let x=s.trim().toLowerCase();if(/^[a-f0-9]{24}$/.test(x))return x;try{const u=new URL(x);if(u.origin===location.origin&&u.pathname==='/mangala-oyna/online.html'&&/^#davet=[a-f0-9]{24}$/.test(u.hash))return u.hash.slice(7)}catch{}return null}
 $('joinGo').onclick=()=>{const c=inviteCode($('joinCode').value);if(!c){$('joinError').textContent='Geçerli davet bağlantısı gir.';return}$('joinDialog').close();register(()=>run('room-join',{code:c}))};
 $('invite').onclick=async()=>{if(!code)return;const u=new URL('/mangala-oyna/online.html',location.origin);u.hash='davet='+code;try{await navigator.clipboard.writeText(u.href);msg('Davet kopyalandı.')}catch{msg('Davet kodu: '+code)}};
 $('exit').onclick=$('resultMenu').onclick=()=>{serial++;change('menu')};$('again').onclick=()=>register(()=>run('room-create'));
 $('privacy').onclick=()=>{$('alias').textContent=guest?.alias||'Henüz misafir oturumun yok.';$('deleteSession').disabled=!guest;$('privacyDialog').showModal()};$('closePrivacy').onclick=()=>$('privacyDialog').close();
 $('deleteSession').onclick=async()=>{if(!guest||busy)return;busy=true;try{await api('remove');guest=null;r=null;roomId=null;code=null;for(const k of [KEY,ROOM,CODE])save(k,null);$('privacyDialog').close();change('menu');msg('Misafir oturumu silindi.')}catch(e){$('alias').textContent=e.message}finally{busy=false}};
 function hud(){if(!r)return;const b=values(),legal=r.ready&&!r.state.done&&r.state.turn===r.seat&&!busy?M.legal(r.state):[];
 $('turn').textContent=!r.ready?'Arkadaş bekleniyor':r.state.done?'Maç bitti':r.state.turn===r.seat?'Sıra sende':'Arkadaşın oynuyor';$('moves').textContent=r.revision+' hamle';$('invite').hidden=r.ready||!code;$('playStatus').textContent=!r.ready?'Davetini gönder.':r.state.turn===r.seat?'Kendi kuyularından birine dokun.':'Arkadaşının hamlesini bekle.';
 for(const [i,el] of Object.entries(buttons)){el.disabled=!legal.includes(localIndex(+i));el.firstChild.textContent=b[i];el.setAttribute('aria-label',(+i<6?'Senin':'Arkadaşının')+' '+(+i<6?+i+1:+i-6)+'. kuyu: '+b[i]+' ceviz')}
 $('opStore').textContent='Arkadaşın · '+b[13];$('myStore').textContent='Sen · '+b[6];$('cue').textContent=r.ready?(r.state.turn===r.seat?'Bir kuyu seç.':'Sıra arkadaşında.'):'Davetle bir arkadaş çağır.';
 if(r.state.done){$('resultTitle').textContent=r.state.winner===-1?'Berabere!':r.state.winner===r.seat?'Kazandın!':'Arkadaşın kazandı!';$('resultScore').textContent=b[6]+' – '+b[13];$('resultText').textContent=r.revision+' gerçek hamle · 48 ceviz'}
 }
 function draw(t){const w=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),W=Math.round(w.width*dpr),H=Math.round(w.height*dpr);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}if(W&&H){const v=D.draw(ctx,{W,H,compact:w.width/w.height>.86,menu:view==='menu',result:view==='result',t:reduced?0:t/1000,b:values(),round:1,birdImg:bird,results:[],highlight:r?.state.last?.to,preview:undefined});const s=v.scale/dpr,ox=v.x/dpr,oy=v.y/dpr;const place=(el,x,y)=>{el.style.left=ox+x*s+'px';el.style.top=oy+y*s+'px'};for(const [i,el] of Object.entries(buttons)){let [x,y]=D.pitPos(+i),bw=Math.max(44,58*s),bh=Math.max(44,52*s);el.style.width=bw+'px';el.style.height=bh+'px';place(el,x-bw/2/s,y-bh/2/s)}place($('opStore'),302,264);place($('myStore'),169,view==='result'&&w.width/w.height<=.86?505:598);place($('cue'),195,378);$('cue').hidden=view!=='play'}requestAnimationFrame(draw)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else if(view==='play'&&roomId)run('room-read',{room:roomId})});window.addEventListener('pagehide',()=>{clearTimeout(timer);serial++});
 change('menu');requestAnimationFrame(draw);const invite=inviteCode(location.href);if(invite){history.replaceState(null,'',location.pathname);$('joinCode').value=invite;$('joinDialog').showModal()}
})();
