'use strict';
// One short-lived invite per friendly. Only the channel digest goes in the topic.
const MacOda = (() => {
 const endpoint='wss://zlzxqfovwymihraukyui.supabase.co/realtime/v1/websocket?vsn=1.0.0&apikey=sb_publishable_lFUjmp_vfXuYWmHWCQlrag_rsGflat2';
 const encode=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
 const random=n=>crypto.getRandomValues(new Uint8Array(n));
 const invite=()=>encode(random(32));
 function parse(value,origin){
   let code=value.trim();
   if(code.includes('#')){
     try{const u=new URL(code);if(u.origin!==origin||u.pathname!=='/iki-kisilik-futbol/'||!u.hash.startsWith('#mac='))return null;code=u.hash.slice(5)}catch{return null}
   }
   return /^[a-zA-Z0-9_-]{43}$/.test(code)?code:null
 }
 function open(code,host,notify,group=false){
   let socket,topic,key,timer,connected=false,closed=false,peer='',seq=0,lastSeq=0,ref=1;
   const me=encode(random(12)),created=Date.now();
   let last=created,hello=0,beat=created,lastSent=0,lastAttempt=0,queue=Promise.resolve();
   const emit=(type,data)=>{if(!closed)notify(type,data)};
   function packet(event,payload,channel=topic){
     if(socket?.readyState!==1)return;
     socket.send(JSON.stringify({topic:channel,event,payload,ref:String(ref++),join_ref:channel===topic?'1':null}))
   }
   async function send(type,data=null,to=peer){
     if(!connected||(closed&&type!=='bye')||socket.readyState!==1||socket.bufferedAmount>32000)return;
     const iv=random(12), raw=new TextEncoder().encode(JSON.stringify({me,to,host,n:++seq,type,data}));
     lastSent=Date.now();
     try{
       const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw);
       packet('broadcast',{type:'broadcast',event:'mac1',payload:{iv:encode(iv),body:encode(bytes)}})
     }catch{fail('Mesaj gönderilemedi.')}
   }
   function close(reason){
     if(closed)return;
     closed=true;clearInterval(timer);clearTimeout(retryTimer);
     if(reason)notify('error',reason);
     if(connected&&peer)send('bye').finally(()=>socket?.close());else socket?.close()
   }
   function fail(reason){close(reason)}
   async function receive(p){
     let m;
     try{
       if(typeof p?.body!=='string'||p.body.length>12000||p.iv?.length!==16)return;
       const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(p.iv)},key,decode(p.body));
       m=JSON.parse(new TextDecoder().decode(raw))
     }catch{return}
     if(closed||!m||(!group&&m.host!==!host)||!Number.isSafeInteger(m.n)||!/^[-\w]{16}$/.test(m.me)||m.to&&m.to!==me)return;
     if(group){
       if(m.me===me||m.n<=(seen.get(m.me)||0)||seen.size>64)return;
       seen.set(m.me,m.n);last=Date.now();emit('party',m);return
     }
     if(host&&m.type==='hello'){
       if(peer&&m.me!==peer){send('full',null,m.me);return}
       if(!peer){peer=m.me;last=Date.now()}
       send('welcome');return
     }
     if(!host&&!peer&&m.type==='full'){fail('Oda dolu. Yeni bir davet iste.');return}
     if(!host&&!peer&&m.type==='welcome'){peer=m.me;last=Date.now();send('ready');emit('paired');return}
     if(!peer||peer!==m.me||m.n<=lastSeq||m.to!==me)return;
     lastSeq=m.n;last=Date.now();
     if(m.type==='bye'){fail('Arkadaşın odadan ayrıldı.');return}
     if(m.type==='ready'&&host){if(!started){started=true;emit('paired')}return}
     if(m.type!=='ping'&&m.type!=='welcome')emit(m.type,m.data);
   }
   const seen=new Map();let started=false,errors=0,deadline=created+12000,retryTimer;
   function pulse(){
     const now=Date.now();
     if(!connected&&now>deadline)return fail('Sunucuya ulaşılamadı. Bağlantını kontrol et.');
     if(group){if(connected&&now-beat>15000){packet('heartbeat',{},'phoenix');beat=now}return}
     if(peer&&now-last>15000)return fail('Bağlantı kesildi. Yeni bir maç kurabilirsin.');
     if(!peer&&now-created>(host?300000:16000))return fail(host?'Davet süresi doldu.':'Oda bulunamadı. Daveti kontrol et.');
     if(!connected)return;
     if(now-beat>15000){packet('heartbeat',{},'phoenix');beat=now}
     if(!host&&!peer&&now-hello>850){hello=now;send('hello')}
     if(peer&&now-lastSent>650)send('ping');
     if(peer&&!host&&!started&&now-lastAttempt>900){lastAttempt=now;send('ready')}
   }
   async function connect(){
     const raw=decode(code);
     topic=(group?'realtime:kg-tayfa1-':'realtime:kg-mac1-')+encode(await crypto.subtle.digest('SHA-256',raw));
     key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
     if(closed)return;
     ref=1;socket=new WebSocket(endpoint);
     const current=socket;
     socket.onopen=()=>packet('phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:false},private:false}});
     socket.onmessage=({data})=>{
       if(current!==socket||closed||typeof data!=='string'||data.length>16000)return;
       let m;try{m=JSON.parse(data)}catch{return}
       if(m?.topic!==topic)return;
       if(m.event==='phx_reply'&&m.ref==='1'){
         if(m.payload?.status!=='ok')return fail('Oda açılamadı.');
         connected=true;deadline=Infinity;emit(errors?'resumed':'open');errors=0;pulse()
       }else if(m.event==='broadcast'&&m.payload?.event==='mac1'){
         queue=queue.then(()=>receive(m.payload.payload)).catch(()=>fail('Maç verisi okunamadı.'))
       }else if(['phx_close','phx_error'].includes(m.event))fail('Oda kapandı.')
     };
     socket.onerror=socket.onclose=()=>{
       if(closed||current!==socket)return;
       if(!group||errors>=3)return fail('Bağlantı kesildi. Tekrar dene.');
       connected=false;socket=null;current.close();
       if(!errors)deadline=Date.now()+12000;
       emit('retrying');
       retryTimer=setTimeout(()=>{if(!closed)connect().catch(()=>fail('Bağlantı kurulamadı.'))},700*++errors)
     };
   }
   timer=setInterval(pulse,250);connect().catch(()=>fail('Güvenli bağlantı kurulamadı.'));
   return {me,send,close,captain(){if(group)host=true},confirmed(){started=true},get lagging(){return Date.now()-last>1600}}
 }
 return {open,invite,parse}
})();
if(typeof module!=='undefined')module.exports=MacOda;
