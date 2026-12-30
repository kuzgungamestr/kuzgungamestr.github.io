// Kişisel dosyalar yalnızca açık oturumda, nesne adresleriyle çalınır.
window.AnkaraFM=(()=>{
 const $=id=>document.getElementById(id),key='ankara-fm-7';
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
 const old=read(key),tracks=[['Ulus','ulus'],['Seğmenler','segmenler'],['Gece Yokuşu','yokus']];
 let index=Number.isInteger(old.index)&&tracks[old.index]?old.index:0,on=!!old.on,rotation=old.rotation||0,
 active=false,loaded=-1,error=false,token=0,local=false,voices=old.voices!==false,level=old.level??.45;
 const fav=new Set(old.fav||[]),player=new Audio(),speech=window.speechSynthesis;
 let ctx,gain,bass,duck=false,lastLine='',intro='',introCount=0,seq=0;
 player.preload='none';
 function save(){try{localStorage.setItem(key,JSON.stringify({index:local?0:index,on:on&&!local,rotation:local?0:rotation,voices,level,fav:local?(old.fav||[]):[...fav]}))}catch{}}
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
  $('station').textContent=error?'Yeniden dene':on?title:'Radyo kapalı';
  $('station').setAttribute('aria-pressed',String(on&&!error));
  $('fmToggle').textContent=on?'06 FM açık':'06 FM kapalı';
  $('rotation').textContent=['Sırayla','Tekrar','Karışık','Favoriler'][rotation];
  $('fmName').textContent=title+' · '+(index+1)+' / '+tracks.length;
  $('favorite').textContent=fav.has(title)?'★ Favoride':'☆ Favori';
  $('voices').textContent=voices?'Konuşma açık':'Konuşma kapalı';
  $('level').value=Math.round(level*100);
  $('musicInfo').textContent=(local?'Cihaz listesi':'Kendi müziğini ekle · V6')+' · '+tracks.length+' parça';
 }
 function sync(){
  const id=++token;error=false;paint();
  if(!active||!on||document.hidden){player.pause();silence();return}
  graph();volume();
  if(loaded!==index||player.error){
   player.src=tracks[index][2]||'radyo/'+tracks[index][1]+'.mp3?v=6';loaded=index;
  }
  player.play().catch(()=>{if(id===token){error=true;paint()}});
 }
 function change(n,ended=false){
  const prev=index;
  if(ended&&rotation===2&&tracks.length>1)n=1+Math.floor(Math.random()*(tracks.length-1));
  if(ended&&rotation===1)n=0;
  index=(index+n+tracks.length)%tracks.length;
  if(rotation===3&&tracks.some(t=>fav.has(t[0])))for(let i=0;i<tracks.length&&!fav.has(tracks[index][0]);i++)index=(index+(n<0?-1:1)+tracks.length)%tracks.length;
  if(prev===index)player.currentTime=0;
  on=true;save();sync();
  if(ended&&++introCount%2===1)say('Sıfır altı F M. Ankara yollarındaki bütün kaptanlara selam olsun!',true);
 }
 $('pickMusic').onchange=e=>{
  const files=Array.from(e.target.files||[]).filter(f=>f.type.startsWith('audio/')||/\.(mp3|wav|m4a|ogg)$/i.test(f.name));
  if(!files.length)return;
  player.pause();for(const t of tracks)if(t[2])URL.revokeObjectURL(t[2]);
  tracks.length=0;for(const f of files)tracks.push([f.name.replace(/\.[^.]+$/,''),null,URL.createObjectURL(f)]);
  if(!local)old.fav=[...fav];fav.clear();local=on=true;index=0;loaded=-1;rotation=0;save();sync();
 };
 $('voiceFile').onchange=e=>{
  const f=e.target.files?.[0];if(!f)return;
  silence();if(intro){intro.pause();URL.revokeObjectURL(intro.src)}
  intro=new Audio(URL.createObjectURL(f));voices=true;save();paint();
 };
 $('level').oninput=e=>{level=+e.target.value/100;volume();save()};
 $('voices').onclick=()=>{voices=!voices;if(!voices)silence();save();paint()};
 $('favorite').onclick=()=>{const k=tracks[index][0];if(fav.has(k))fav.delete(k);else fav.add(k);if(rotation===3&&!fav.size)rotation=0;save();paint()};
 $('station').onclick=$('fmToggle').onclick=()=>{on=error?true:!on;save();sync()};
 $('prevTrack').onclick=()=>change(-1);$('nextTrack').onclick=()=>change(1);
 $('rotation').onclick=()=>{rotation=(rotation+1)%4;if(rotation===3&&!tracks.some(t=>fav.has(t[0])))rotation=0;save();paint()};
 // Let WebKit release the previous decoder before switching media.
 player.onended=()=>{
  const n=token;
  setTimeout(()=>{if(n===token&&active&&on&&!document.hidden)change(1,true)},150)
 };
 player.onerror=()=>{if(active&&on){error=true;paint()}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sync()});
 paint();
 return {line(line){if(line&&line!==lastLine&&!duck)say(line);lastLine=line},
 scene(mode){window.KuzgunMusic?.setActive(false);active=mode==='play';sync()},
 supportsBass,boost:false};
})();
