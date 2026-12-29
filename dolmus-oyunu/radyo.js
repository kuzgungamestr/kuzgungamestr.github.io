// 06 FM • Tek oynatıcı, yalnızca ilk kullanıcı girişinden sonra yüklenir.
window.AnkaraFM=(()=>{
 const tracks=[['Ulus Oyun Havası','ulus'],['Seğmenler Akşamı','segmenler'],['Gece Yokuşu','yokus']];
 const $=id=>document.getElementById(id),key='ankara-fm-6';
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
 const prev=read(key),portal=read('kuzgun-portal-music-v1');
 let index=tracks[prev.index]?Number(prev.index):0,on=prev.on??(portal.enabled!==false),
 auto=prev.auto!==false,active=false,token=0,loaded=-1,error=false;
 const player=new Audio();
 player.preload='none';player.volume=.48;
 function save(){try{localStorage.setItem(key,JSON.stringify({index,on,auto}))}catch{}}
 function paint(){
  const title=tracks[index][0];
  $('station').textContent=error?'Yeniden dene':on?title:'Radyo kapalı';
  $('station').setAttribute('aria-pressed',String(on&&!error));
  $('fmToggle').textContent=on?'06 FM açık':'06 FM kapalı';
  $('rotation').textContent=auto?'Sırayla çal':'Parçayı tekrarla';
  $('fmName').textContent=title+' · '+(index+1)+' / '+tracks.length;
 }
 function sync(){
  const seq=++token;error=false;paint();
  if(!active||!on||document.hidden){player.pause();return}
  if(loaded!==index||player.error){
   player.src='radyo/'+tracks[index][1]+'.mp3?v=6';loaded=index;
  }
  player.play().catch(()=>{if(seq===token){error=true;paint()}});
 }
 function change(n){index=(index+n+tracks.length)%tracks.length;on=true;save();sync()}
 function toggle(){on=error?true:!on;save();sync()}
 $('station').onclick=$('fmToggle').onclick=toggle;
 $('prevTrack').onclick=()=>change(-1);
 $('nextTrack').onclick=()=>change(1);
 $('rotation').onclick=()=>{auto=!auto;save();paint()};
 player.onended=()=>{if(active&&on){if(!auto)player.currentTime=0;change(auto?1:0)}};
 player.onerror=()=>{if(active&&on){error=true;paint()}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sync()});
 paint();
 return {scene(mode){
  window.KuzgunMusic?.setActive(false);
  active=mode==='play';sync();
 }};
})();
