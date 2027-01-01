// Kişisel dosyalar yalnızca açık oturumda, nesne adresleriyle çalınır.
window.AnkaraFM=(()=>{
 const $=id=>document.getElementById(id),key='ankara-fm-81';
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
 const old=read(key),bank=[['Misket','misket',222.62],['Ah Bir Ataş Ver','ah-bir-atas-ver',168.54],['Süt İçtim Dilim Yandı','sut-ictim',139.13]];
 // Gerçek kayıtlar: Turku, Nomads of the Silk Road, CC BY 4.0. Üçüncü değer süredir (saniye).
 const ankara=[['Fidayda','fidayda',208.35],['Misket','misket',222.62]],folk=[['Harmandalı','harmandali',115.28],['Aman Avcı Vurma Beni','aman-avci',153.47],['Maçka Yolları','macka-yollari',108.04]];
 // Previously credited recordings from this site's audio library.
 const rampi=['Rampi Rampi','kedi',53.71],uskudar=['Üsküdar’a Gider İken','dolmus',43.18],saz=['Saz · Chen','okey',60.29],jazz=['Jazz at the Park','nobet',38.77];
 const dance=[rampi,ankara[0],bank[0],uskudar,bank[2]],night=[jazz,bank[1],saz,folk[1]];
 ankara.push(rampi,bank[2],uskudar);
 folk.push(saz,bank[1]);
 const lists={fm:bank,dance,night,ankara,halk:folk};
 const memory={dance:[0,0],night:[0,0]};
 for(const k in memory){
  const [i,m]=Array.isArray(old.channels?.[k])?old.channels[k]:[];
  if(Number.isInteger(i)&&lists[k][i]&&[0,1,2,3].includes(m))memory[k]=[i,m]
 }
 const labels={fm:'06 FM',dance:'Oyun Havaları',ankara:'Ankara',halk:'Türk Halk Müziği',night:'Gece FM',local:'Müziğim'};
 const buttons={fm:'chFM',dance:'chDance',night:'chNight',ankara:'chAnkara',halk:'chHalk',local:'chLocal'};
 // Müzik açık başlar. Sitede müziği kapatmış oyuncunun seçimi burada da geçerli.
 const choice=read('kuzgun-portal-music-v1'),musicOn=!(choice.v===2&&choice.enabled===false);
 let band='fm',tracks=bank,personal=[],note='',timer=null,spare=false;
 const timed=()=>band==='ankara'||band==='halk';
 let index=Number.isInteger(old.index)&&tracks[old.index]?old.index:0,on=old.on??musicOn,rotation=old.rotation||0,
 preview=false,active=false,loaded=-1,error=false,token=0,local=false,voices=old.voices!==false,level=old.level??.45;
 const baseFav=new Set(old.fav||[]),ownFav=new Set();let fav=baseFav;
 let fmIndex=index,fmRotation=rotation,ownIndex=0,ownRotation=0;
 const player=new Audio(),speech=window.speechSynthesis;
 let ctx,gain,bass,duck=false,lastLine='',intro='',introCount=0,seq=0;
 player.preload='none';
 function remember(){
  if(memory[band])memory[band]=[index,rotation];
  if(band==='fm'){fmIndex=index;fmRotation=rotation}
  if(local){ownIndex=index;ownRotation=rotation}
 }
 function save(){
  remember();
  try{localStorage.setItem(key,JSON.stringify({channels:memory,index:fmIndex,on:on&&!local,rotation:fmRotation,voices,level,fav:[...baseFav],band:local?'fm':band}))}catch{}
 }
 function volume(){
  const v=level*(duck?.23:1);
  if(gain)gain.gain.setTargetAtTime(v,ctx.currentTime,.055);else player.volume=v;
 }
 // WebKit can terminate the page at a media boundary with MediaElementSource.
 const ua=window.navigator?.userAgent||'';
 const nativePlayback=/AppleWebKit/i.test(ua)&&!/Chrome\/|Chromium\//i.test(ua);
 const supportsBass=!nativePlayback&&!!(window.AudioContext||window.webkitAudioContext);
 function graph(){
  if(!supportsBass||!ctx&&!window.AnkaraFM.boost)return;
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C)return;
  try{
   if(!ctx){
    ctx=new C();gain=ctx.createGain();bass=ctx.createBiquadFilter();bass.type='lowshelf';bass.frequency.value=180;
    ctx.createMediaElementSource(player).connect(bass).connect(gain).connect(ctx.destination);player.volume=1;
   }
   bass.gain.value=window.AnkaraFM.boost?4:0;
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{}
 }
 function silence(){
  seq++;if(duck){speech?.cancel();if(intro)intro.pause()}
  duck=false;volume();
 }
 function say(line,host=false){
  if(!line||!active||!voices||document.hidden||(!host&&window.Ses?.acik===false))return;
  silence();const turn=seq;
  const done=()=>{if(turn===seq){duck=false;volume()}};
  if(host&&intro){duck=true;volume();intro.currentTime=0;intro.onended=done;intro.play().catch(done);return}
  const list=speech?.getVoices().filter(v=>v.localService&&/^tr/i.test(v.lang))||[];
  if(!list.length||!window.SpeechSynthesisUtterance)return;
  const u=new SpeechSynthesisUtterance(line);u.lang='tr-TR';u.voice=list[host?0:1%list.length];
  u.pitch=host?.91:1.06;u.rate=1.02;u.onend=u.onerror=done;duck=true;volume();speech.speak(u);
  setTimeout(done,7000);
 }
 function paint(){
  const title=tracks[index][0];
  const list=$('playlist');
  if(list?.replaceChildren){
   list.hidden=timed()||local;
   if(!list.hidden)list.replaceChildren(...tracks.map(([name,,seconds],i)=>{
    const b=document.createElement('button');
    b.textContent=(i===index?'♪  ':'')+name;
    b.setAttribute('aria-pressed',String(i===index));
    const duration=document.createElement('span');
    duration.textContent=Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
    b.append(duration);
    b.onclick=()=>{if(local||timed())return;index=i;preview=!active;on=true;note='';spare=false;loaded=-1;save();sync()};
    return b
   }))
  }
  for(const k in buttons)$(buttons[k]).setAttribute('aria-pressed',String(k===band));
  $('station').setAttribute('data-band',labels[band]);
  $('tuneInfo').textContent=error?'Ses açılamadı. Yeniden dene veya başka bir kayıt seç.':note||(timed()?'Saatli oyun kanalı · Oklarla kanal değiştir':local?'Kişisel liste · Yalnızca bu sekmede':band==='fm'?(window.FMYedek?'06 FM · Yedek hazır':'06 FM · Yedek hazırlanıyor'):labels[band]+' · Oklarla parça seç');
  for(const k of ['favorite','rotation'])$(k).disabled=timed();
  for(const k of ['listenPrev','listenNext','prevTrack','nextTrack'])$(k).setAttribute('aria-label',(/prev/i.test(k)?'Önceki ':'Sonraki ')+(timed()?'kanal':'parça'));
  $('station').textContent=error?'Yeniden dene':on?title:'Radyo kapalı';
  $('station').setAttribute('aria-pressed',String(on&&!error));
  $('listen').textContent=error?'Yeniden dene':preview?'Ⅱ Duraklat':'▶ Dinle';
  $('fmToggle').textContent=labels[band]+(on?' açık':' kapalı');
  $('rotation').textContent=timed()?'Saatli':['Sırayla','Tekrar','Karışık','Favoriler'][rotation];
  $('fmName').textContent=title+' · '+(index+1)+' / '+tracks.length;
  $('favorite').textContent=fav.has(title)?'★ Favoride':'☆ Favori';
  $('voices').textContent=voices?'Konuşma açık':'Konuşma kapalı';
  $('level').value=Math.round(level*100);
  $('musicInfo').textContent=(local?'Cihaz listesi':labels[band]+' · Kayıtlar ve anons')+' · '+tracks.length+' parça';
 }
 function select(k){
  remember();band=k;local=k==='local';loaded=-1;spare=false;
  tracks=local?personal:lists[k];
  index=local?ownIndex:fmIndex;rotation=local?ownRotation:fmRotation;
  if(memory[k])[index,rotation]=memory[k];
  fav=local?ownFav:baseFav;
 }
 function tune(k){
  if(k==='local'&&!personal.length){$('pickMusic').click();return}
  note='';select(k);on=true;preview=!active;save();sync()
 }
 function cycle(step){
  const keys=Object.keys(labels).filter(k=>k!=='local'||personal.length);
  tune(keys[(keys.indexOf(band)+step+keys.length)%keys.length])
 }
 function position(){
  const lengths=tracks.map(t=>t[2]);
  let t=(Date.now()/1000)%lengths.reduce((a,b)=>a+b);
  index=0;while(t>=lengths[index])t-=lengths[index++];
  if(lengths[index]-t<.25){index=(index+1)%lengths.length;return 0}
  return t
 }
 function clearWatch(){if(timer!==null)clearTimeout(timer);timer=null}
 function fallback(){
  if(local||band==='fm')return;
  note='Bağlantı kesildi veya kayıt açılamadı. 06 FM devrede.';
  select('fm');save();sync()
 }
 function sync(){
  const id=++token;error=false;clearWatch();
  player.onloadedmetadata=player.onwaiting=player.onstalled=player.onplaying=player.onerror=null;
  const offset=timed()?position():0;
  paint();
  if((!preview&&(!active||!on))||document.hidden){player.pause();silence();return}
  if(!local&&band!=='fm'&&window.navigator?.onLine===false)return fallback();
  graph();volume();
  const fail=e=>{
   if(id!==token)return;
   clearWatch();
   if(!local&&band!=='fm'&&e?.name!=='NotAllowedError')return fallback();
   // Dosya açılamazsa aynı parçanın gömülü kısa yedeği çalar.
   if(!spare&&!local&&e?.name!=='NotAllowedError'&&window.FMYedek?.[tracks[index][1]]){spare=true;loaded=-1;return sync()}
   player.pause();error=true;paint()
  };
  player.onerror=fail;
  if(!local&&!spare&&typeof clearTimeout==='function'){
   const watch=()=>{if(id===token&&timer===null)timer=setTimeout(fail,7000)};
   player.onwaiting=watch;
   player.onstalled=()=>{if(player.readyState<3)watch()};
   player.onplaying=()=>{if(id===token)clearWatch()};
   watch()
  }
  if(loaded!==index||player.error||timed()){
   const [,name]=tracks[index],data=local&&tracks[index][2],store=!timed()&&!local&&window.FMYedek?.[name];
   if(timed())player.onloadedmetadata=()=>{if(id===token&&offset<player.duration)player.currentTime=offset};
   player.src=data||((spare||window.navigator?.onLine===false||window.location?.protocol==='file:')&&store)||(['kedi','okey','nobet','dolmus'].includes(name)?'/portal/audio/'+name+'-music-v2.mp3?v=182':'radyo/'+name+'.mp3?v=83');loaded=index;
  }
  player.play().catch(fail);
 }
 window.addEventListener?.('offline',()=>{if(local||!(preview||active&&on))return;
  if(band!=='fm')fallback();else if(window.FMYedek&&!spare){loaded=-1;spare=true;sync()}});
 for(const k in buttons)$(buttons[k]).onclick=()=>tune(k);
 $('switchStation').onclick=()=>cycle(1);
 for(const a of document.querySelectorAll?.('.external a')||[])a.onclick=()=>{preview=false;sync()};
 if(['ankara','halk','dance','night'].includes(old.band)){select(old.band);if(timed())position()}
 else if(!old.band&&old.index==null&&document.documentElement?.dataset.startBand==='dance')select('dance');
 window.addEventListener?.('fmready',()=>{
  if(band==='fm'&&error&&(preview||active&&on)){loaded=-1;spare=true;sync()}else paint()
 });
 function change(n,ended=false){
  if(timed())return ended?sync():cycle(n);
  note='';spare=false;
  const prev=index;
  if(ended&&rotation===2&&tracks.length>1)n=1+Math.floor(Math.random()*(tracks.length-1));
  if(ended&&rotation===1)n=0;
  index=(index+n+tracks.length)%tracks.length;
  if(rotation===3&&tracks.some(t=>fav.has(t[0])))for(let i=0;i<tracks.length&&!fav.has(tracks[index][0]);i++)index=(index+(n<0?-1:1)+tracks.length)%tracks.length;
  if(prev===index)player.currentTime=0;
  if(!preview)on=true;save();sync();
  if(ended&&!local&&++introCount%2===1){
   const hour=new Date().getHours();
   say((hour<6||hour>=21?'İyi geceler':hour<12?'Günaydın':'İyi seferler')+' kaptan! '+labels[band]+'. Sırada '+tracks[index][0],true)
  }
 }
 $('pickMusic').onchange=e=>{
  const files=Array.from(e.target.files||[]).filter(f=>f.type.startsWith('audio/')||/\.(mp3|wav|m4a|ogg)$/i.test(f.name));
  if(!files.length){note='Bir ses dosyası seç.';paint();return}
  if(local)select('fm');
  for(const t of personal)URL.revokeObjectURL(t[2]);
  personal=files.map(f=>[f.name.replace(/\.[^.]+$/,''),null,URL.createObjectURL(f)]);
  ownFav.clear();ownIndex=ownRotation=0;e.target.value='';tune('local');
 };
 $('voiceFile').onchange=e=>{
  const f=e.target.files?.[0];if(!f)return;
  silence();if(intro){intro.pause();URL.revokeObjectURL(intro.src)}
  intro=new Audio(URL.createObjectURL(f));voices=true;save();paint();
 };
 $('level').oninput=e=>{level=+e.target.value/100;volume();save()};
 $('voices').onclick=()=>{voices=!voices;if(!voices)silence();save();paint()};
 $('favorite').onclick=()=>{const k=tracks[index][0];if(fav.has(k))fav.delete(k);else fav.add(k);if(rotation===3&&!fav.size)rotation=0;save();paint()};
 $('station').onclick=$('fmToggle').onclick=()=>{preview=false;on=error?true:!on;save();sync()};
 $('listen').onclick=()=>{preview=error||!preview;sync()};
 $('listenPrev').onclick=()=>{preview=true;change(-1)};
 $('listenNext').onclick=()=>{preview=true;change(1)};
 $('prevTrack').onclick=()=>change(-1);$('nextTrack').onclick=()=>change(1);
 $('rotation').onclick=()=>{rotation=(rotation+1)%4;if(rotation===3&&!tracks.some(t=>fav.has(t[0])))rotation=0;save();paint()};
 // Let WebKit release the previous decoder before switching media.
 player.onended=()=>{
  const n=token;
  setTimeout(()=>{if(n===token&&(preview||active&&on)&&!document.hidden)change(1,true)},150)
 };

 document.addEventListener('visibilitychange',()=>{if(document.hidden)preview=false;sync()});
 paint();
 return {line(line){if(line&&line!==lastLine&&!duck)say(line);lastLine=line},
 scene(mode){window.KuzgunMusic?.setActive(false);preview=false;active=mode==='play';sync()},
 raise(){
   if(!on||error){on=true;level=Math.max(.45,level);sync()}
   else {level=Math.min(1,level+.15);volume();paint()}
   save();return !error
  },supportsBass,boost:false};
})();
