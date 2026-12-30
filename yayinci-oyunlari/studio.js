'use strict';
(()=>{
const E=window.YayinStudio,$=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const arts={plaka:'/kapaklar/v2/plaka-oyunu.webp',bilgi:'/kapaklar/v2/bilgi-yarismasi.webp',kutu:'/kapaklar/v2/kutu-yarismasi.webp',miras:'/kapaklar/v2/sehir-dedektifi.webp',lezzet:'/sehir-dedektifi/lezzet.svg'};
const intro={plaka:'Yeni yolculuk: rota, yakıt, vites ve Kuzgo yardımı.',bilgi:'Yeni merdiven: konu kartları, üç joker, sahanlık hediyeleri.',kutu:'Yeni Kutu Kapışması: Kuzgo’nun yalanları, hedef puan ve pazarlık.',miras:'Yeni Şehir Dedektifi: haritada il bul, kanıtları aç ve sahte kanıtı seç.',lezzet:'Yeni harita mekaniğiyle yöresel lezzet kanıtlarını çöz.'};
let s=null,key='',left=0,last=0,map=null,currentView=null;
const game=Object.hasOwn(E.games,params.get('oyun'))?params.get('oyun'):'plaka';
$('game').value=game;$('level').value='0';
$('seconds').value=['15','20','30','0'].includes(params.get('sure'))?params.get('sure'):'30';
function setup(){const g=$('game').value;$('setup-art').src=arts[g];$('setup-description').textContent=intro[g]+' İzleyici tahminlerini yayıncı elle işaretler.';$('level-wrap').hidden=['miras','lezzet'].includes(g);$('time-wrap').hidden=!['plaka','miras','lezzet'].includes(g);$('time-label').textContent=g==='plaka'?'Soru süresi':'Kanıt açma aralığı';const levels=g==='bilgi'?BilgiMotor.YER.map(x=>x.ad):g==='kutu'?KutuMotor.SEVIYELER.map(x=>x.ad):PlakaYol.SEVIYE.map(x=>x.ad);$('level').replaceChildren(...levels.map((name,i)=>{const o=make('option',name);o.value=String(i);return o}));$('level').value=levels[Number(params.get('seviye'))]&&/^\d$/.test(params.get('seviye')||'')?params.get('seviye'):'0'}
setup();
$('game').onchange=()=>{location.href='studio.html?oyun='+encodeURIComponent($('game').value)};
function make(tag,text,cls){const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el}
function button(label,fn,disabled=false){const b=make('button',label);b.type='button';b.disabled=disabled;b.onclick=fn;return b}
function timed(){if(!s||!s.seconds||s.done||s.feedback)return '';
 if(s.game==='plaka'&&!s.data.molada)return 'p'+s.data.no;
 if(['miras','lezzet'].includes(s.game)&&!s.data.correct&&s.data.open.some(x=>!x))return 'd'+s.roundIndex+':'+s.data.open.filter(Boolean).length;
 return '';
}
function timer(){const k=timed();if(k!==key){key=k;left=s.seconds*1000;last=performance.now()}$('timer').hidden=!key;updateTime()}
function updateTime(){if(!s)return;$('time-bar').max=s.seconds||30;$('time-bar').value=Math.max(0,left/1000);$('time-text').textContent=Math.ceil(left/1000)+' sn'}
function sound(event){window.KuzgunSound?.play(event)}
function choose(value){if(!E.select(s,value))return;for(const b of $('choices').querySelectorAll('[data-value]'))b.setAttribute('aria-pressed',String(s.selected===b.dataset.value));const select=$('choices').querySelector('select');if(select)select.value=s.selected;$('confirm').disabled=false;draw()}
function action(a){if(!E.act(s,a))return;sound(a==='next'?'click':'hint');render()}
function commit(timeout=false){if(!s)return;const ratio=s.seconds?left/(s.seconds*1000):0;if(!E.commit(s,ratio,timeout))return;sound('choice');render()}
function start(e){e?.preventDefault();const seed=E.validSeed(params.get('tohum'))?params.get('tohum'):String(crypto.getRandomValues(new Uint32Array(1))[0]);
 s=E.create($('game').value,seed,Number($('level').value),['plaka','miras','lezzet'].includes($('game').value)?Number($('seconds').value):0);
 $('share-status').textContent='';$('setup').hidden=true;$('stage').hidden=false;$('scene-art').src=arts[s.game];key='';window.KuzgunMusic?.setActive(true);render()}
$('settings').onsubmit=start;
function draw(){
 const c=$('canvas'),ctx=c.getContext('2d');map=null;c.hidden=true;if(!ctx||!s)return;
 const W=c.width,H=c.height;ctx.clearRect(0,0,W,H);
 try{
  if(s.game==='plaka'&&!s.feedback&&!s.data.bitti&&!s.data.molada){
   const q=PlakaYol.soru(s.data);if(!q)return;
   const C=PlakaCizim;c.hidden=false;
   if(q.tur==='arac')C.plaka(ctx,W/2,H/2,W*.55,PlakaYol.kod(q.n)+' KG 001');
   else C.tabela(ctx,W/2,H/2,W*.83,H*.34,PlakaYol.ad(q.n),{renk:'#2258a3'});
  }else if(s.game==='bilgi'){
   const d=s.data,C=BilgiCizim;c.hidden=false;
   C.sahne(ctx,{W,H,en:W,R:70,x:W/2,taban:H*.79,cam:d.b,n:d.yer.n,yer:s.level,t:0,enY:d.enY,cocuk:{b:d.b,ip:d.ip},ceviz:d.soru?.ceviz,kuzgo:{x:65,b:d.b+1},parca:[]},window.Kuzgo?.ciz||(()=>{}));
  }else if(s.game==='miras'||s.game==='lezzet'){
   const C=DedektifCizim,d=s.data;c.hidden=false;ctx.fillStyle='#403141';ctx.fillRect(0,0,W,H);
   map=C.mapLayout(W,H,{top:42,left:30,width:W-60});
   C.paperMap(ctx,map,{hover:!d.correct?Number(s.selected)||null:null,reveal:d.correct?d.round.code:null,captured:s.rounds.map(x=>x.round.code)});
   for(const n of d.pins){const [x,y]=C.point(map,n);C.pin(ctx,x,y,.85,n===d.round.code)}
   if(s.selected&&!d.correct){const xy=C.point(map,Number(s.selected));if(xy)C.pin(ctx,...xy,.85,false)}
  }
 }catch(err){c.hidden=true;map=null;console.error('Yayın sahnesi:',err)}
}
$('canvas').addEventListener('click',e=>{if(!map||s.paused||s.feedback||s.data.correct||s.done)return;const c=e.currentTarget,r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height;const n=DedektifCizim.hit(c.getContext('2d'),map,x,y);if(n)choose(String(n))});
function render(){
 if(!s)return;const v=currentView=E.view(s),locked=s.paused||s.done;
 $('stage').dataset.paused=String(s.paused);$('game-title').textContent=v.title;$('prompt').textContent=v.prompt;$('message').textContent=v.message;$('phase-label').textContent=s.done?'Sonuç':v.feedback?'Tur sonucu':'Seyirci kararı';
 $('pause').disabled=s.done;$('pause').textContent=s.paused?'Sürdür':'Duraklat';$('pause').setAttribute('aria-pressed',String(s.paused));
 $('stats').replaceChildren(...v.stats.map(([k,n])=>{const el=make('div','');el.append(make('small',k),make('strong',String(n)));return el}));
 $('scene-status').textContent=s.paused?'Duraklatıldı':s.done?'Tur tamamlandı':v.title;
 $('evidence').replaceChildren(...(v.evidence||[]).map(o=>make('p',(o.i+1)+'. '+o.text)));
 $('evidence').hidden=!(v.evidence||[]).length;
 const list=$('choices');list.className='choices '+v.kind;list.replaceChildren();
 if(v.kind==='map'){
  const sel=document.createElement('select');sel.setAttribute('aria-label','İl seç');sel.disabled=locked;const none=make('option','Haritaya tıkla veya il seç');none.value='';sel.append(none);
  for(const c of v.choices){const o=make('option',c.label);o.value=c.value;o.disabled=c.disabled;sel.append(o)}
  sel.value=s.selected||'';sel.onchange=()=>{if(!sel.value){s.selected=null;$('confirm').disabled=true;draw()}else choose(sel.value)};list.append(sel);
 }else if(v.kind==='code'){
  const inp=document.createElement('input');inp.inputMode='numeric';inp.maxLength=2;inp.placeholder='Plaka kodunu yaz';inp.setAttribute('aria-label','Plaka kodu');inp.value=s.selected||'';inp.disabled=locked;inp.oninput=()=>{if(!E.select(s,inp.value))s.selected=null;$('confirm').disabled=!s.selected};list.append(inp);
 }else v.choices.forEach((c,i)=>{const b=button(c.label,()=>choose(c.value),locked||c.disabled);b.dataset.value=c.value;b.setAttribute('aria-pressed',String(s.selected===c.value));if(v.kind==='choices'&&v.choices.length<=4)b.prepend(make('small',String(i+1)));list.append(b)});
 $('actions').replaceChildren(...v.actions.filter(c=>c.value!=='next').map(c=>button(c.label,()=>action(c.value),locked)));
 $('confirm').hidden=!!s.done||!v.choices.length&&v.kind!=='code'&&!v.feedback;
 $('confirm').textContent=v.feedback?'Devam et · Enter':'Seçimi onayla · Enter';
 $('confirm').disabled=locked||(!v.feedback&&!s.selected);
 $('history').replaceChildren(...(v.history||[]).map(x=>make('p',x)));if((s.game==='miras'||s.game==='lezzet')&&s.data.fake!==null){for(const [i,o] of s.data.round.objects.entries()){try{const url=new URL(o.source);if(url.protocol!=='https:')continue;const a=make('a',(i+1)+'. kanıt · '+o.sourceLabel);a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';$('history').append(a)}catch{}}}
 $('result-tools').hidden=!s.done;
 if(s.done)window.KuzgunMusic?.setActive(false,true);
 timer();draw();
}
$('confirm').onclick=()=>currentView?.feedback?action('next'):commit();
$('pause').onclick=()=>{action('pause');last=performance.now();window.KuzgunMusic?.setActive(!s.paused)};
$('exit').onclick=()=>{if(s&&!s.done&&!confirm('Bu yayın turu kapanacak. Yeni tur açılsın mı?'))return;s=null;key='';$('stage').hidden=true;$('setup').hidden=false;window.KuzgunMusic?.setActive(false)};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').textContent='Tam ekran desteklenmiyor'}};
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'Tam ekrandan çık':'Tam ekran'});
$('share').onclick=async()=>{const url=E.share(s,location.origin);try{await navigator.clipboard.writeText(url);$('share-status').textContent='Aynı başlangıç ve ayarlarla tur bağlantısı kopyalandı.'}catch{const a=make('a','Aynı turu aç');a.href=url;$('share-status').replaceChildren(a)}};
document.addEventListener('keydown',e=>{if(!s||s.done||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('input,select,textarea')||e.target.closest?.('a,button:not([data-value])'))return;if(e.key===' '){e.preventDefault();$('pause').click();return}if(s.paused)return;if(e.key==='Enter'){e.preventDefault();$('confirm').click();return}if(/^[1-4]$/.test(e.key)&&currentView.kind==='choices'){const c=currentView.choices[Number(e.key)-1];if(c){e.preventDefault();choose(c.value)}}});
setInterval(()=>{if(!s||!key||s.paused)return;const now=performance.now();left=Math.max(0,left-(now-last));last=now;updateTime();if(left<=0){if(s.game==='plaka')commit(true);else{const i=s.data.open.findIndex(x=>!x);if(i>=0)action('reveal:'+i)}}},100);
document.addEventListener('visibilitychange',()=>{if(s&&!s.done&&!s.paused&&document.hidden)$('pause').click()});
})();
