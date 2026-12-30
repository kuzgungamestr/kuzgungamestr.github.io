/* Kuzgun Oyun · ölçüm izni. Oyun hemen açılır; soru ilk tur bitince küçük bir satırda gelir.
   "Evet" denmeden hiçbir şey gönderilmez. Cevap bütün oyunlar için geçerlidir ve menüden değişir.
   game-session-metrics.js ve game-metrics.js ortak kullanır. Kurallar: portal/ALL-GAME-METRICS.md */
(function(root){
'use strict';
const KEY='hrafel.game.measurement.v2',SEEN='hrafel.game.measurement.seen',OLD=['hrafel.game.measurement.v1.','hrafel.game.posthog.consent.v1'],MAX_VISITS=3;
/* Ortak cevap yoksa eski, oyuna özel cevaplara bakılır: eski "evet" yalnız kendi oyununda sayılır,
   eski "hayır" her yerde geçerlidir ve soru yeniden sorulmaz. */
function read(store,oldKey,qa){
 const tail=qa?'.qa':'';
 try{
  const now=store.getItem(KEY+tail);if(now==='yes'||now==='no')return now;
  if(store.getItem(oldKey+tail)==='yes')return 'yes';
  for(let i=0;i<store.length;i++){const k=store.key(i);if(k&&OLD.some(p=>k.startsWith(p))&&k.endsWith('.qa')===!!qa&&store.getItem(k)==='no')return 'no'}
 }catch{}
 return null;
}
/* Ne zaman sorulur: biten turdan ya da en az 45 saniyelik oyundan menüye dönünce. Oyun sürerken asla. */
function makeFlow({clock,ask,hide}){
 let last=clock(),played=0,due=null,seen='menu',done=false;
 function tick(phase,active=true){
  const now=clock(),step=Math.min(Math.max(now-last,0),350),before=seen;last=now;seen=phase;
  if(phase==='play'||phase==='pause'){if(phase==='play'){if(active)played+=step;hide()}due=null;return}
  if(before==='play'||before==='pause'){if(!done&&played>=(phase==='result'?4000:45000))due=now+1200}
  if(due!==null&&now>=due&&!done){due=null;ask()}
 }
 return {tick,finish(){done=true;due=null}};
}
const touch=(a,b,gap=0)=>a.left<b.right+gap&&a.right>b.left-gap&&a.top<b.bottom+gap&&a.bottom>b.top-gap;
/* Boş yer: önce alt kenar, sonra alttan yukarı. Hiçbir düğmenin ve yazının üstüne gelmez. */
function spot(taken,box,view){
 const {width:w,height:h}=box,m=10,mid=(view.width-w)/2,xs=view.width-w>120?[mid,view.width-w-m,m]:[mid];
 const free=(x,y)=>{const r={left:x,right:x+w,top:y,bottom:y+h};return !taken.some(t=>touch(r,t,6))};
 const low=view.height-view.safe-m-h;
 for(const x of xs)if(free(x,low))return{x,y:low,edge:true};
 for(let y=low-4;y>=view.height*.12;y-=4)if(free(mid,y))return{x:mid,y};
 return null;
}
if(typeof module!=='undefined'&&module.exports){module.exports={KEY,SEEN,read,makeFlow,spot,touch};return}
if(!root?.document)return;
const doc=root.document,PRESS='a[href],button,input,select,textarea,summary,[role="button"],[onclick]';
const SLOT='[data-imza],#menu .alt-dugmeler,#menu-view .world-links,#menu .links,#menu .mini-links,#menu-view .menu-links,#actions nav,#credit,#settings article>p:last-of-type,footer.footer>span:last-child';
/* Alt kenar doluysa ve sonuç ekranında bu düğme sırası varsa (Kutu, Plaka, Nöbet) satır onun hemen altına, akışın içine girer. */
const ROW='[data-olcum-yeri],#bitis .ikili';
function shown(el){
 if(typeof el.checkVisibility==='function'&&!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true,opacityProperty:true,visibilityProperty:true}))return false;
 return !el.closest('[hidden],[inert]');
}
function onTop(el,r,view){
 const x=(Math.max(r.left,0)+Math.min(r.right,view.width))/2,y=(Math.max(r.top,0)+Math.min(r.bottom,view.height))/2,t=doc.elementFromPoint(x,y);
 return !t||t===el||el.contains(t)||t.contains(el)||root.getComputedStyle(el).pointerEvents==='none';
}
function taken(view){
 const list=[],inside=r=>r.width>1&&r.height>1&&r.bottom>0&&r.right>0&&r.top<view.height&&r.left<view.width;
 for(const el of doc.querySelectorAll(PRESS)){const r=el.getBoundingClientRect();if(inside(r)&&r.width*r.height<view.width*view.height*.6&&shown(el)&&onTop(el,r,view))list.push(r)}
 const walk=doc.createTreeWalker(doc.body,4),range=doc.createRange();
 for(let n;(n=walk.nextNode());){
  const el=n.parentElement;if(!n.data.trim()||!el||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|OPTION)$/.test(el.tagName))continue;
  range.selectNodeContents(n);const r=range.getBoundingClientRect();if(!inside(r)||!shown(el)||!onTop(el,r,view))continue;
  for(const part of range.getClientRects())if(inside(part))list.push(part);
 }
 return list;
}
function create({language,qa,oldKey,available,change}){
 const en=language==='en',tail=qa?'.qa':'',t=(tr,e)=>en?e:tr;
 let decision=read(root.localStorage,oldKey,qa),host=null,line=null,settings=null,forced=false,readyAt=0,openAt=0,watch=null,askedNow=false;
 const store=(k,v)=>{try{root.localStorage.setItem(k,v)}catch{}};
 const visits=()=>{try{return Number(root.localStorage.getItem(SEEN+tail))||0}catch{return 0}};
 const flow=makeFlow({clock:()=>root.performance.now(),ask:()=>open(false),hide:()=>{if(host&&!host.hidden)close()}});
 if(decision!==null)flow.finish();
 function answer(value){decision=value?'yes':'no';store(KEY+tail,decision);flow.finish();change(value);row()}
 function close(){
  if(watch!==null){root.clearInterval(watch);watch=null}
  /* Göz açıp kapayana kadar göründüyse sayma; sonraki turda bir kez daha sorulabilir. */
  if(!forced&&decision===null&&!askedNow&&root.performance.now()-openAt>2500){askedNow=true;store(SEEN+tail,String(visits()+1));flow.finish()}
  forced=false;if(host){host.hidden=true;host.style.display=''}
 }
 function build(){
  host=doc.createElement('div');host.id='hrafelMeasurementAsk';host.hidden=true;
  host.style.cssText='position:fixed;left:0;top:0;right:auto;bottom:auto;width:max-content;height:auto;max-width:none;min-width:0;margin:0;padding:0;border:0;z-index:2147483000;transform:none;pointer-events:auto;user-select:none;-webkit-user-select:none';
  const box=host.attachShadow?host.attachShadow({mode:'open'}):host;
  const css=doc.createElement('style');
  css.textContent=':host([hidden]){display:none!important}*{box-sizing:border-box}section{width:min(430px,calc(100vw - 20px));max-width:100%;margin:0;padding:8px 8px 8px 14px;border:1px solid #ffffff3d;border-radius:14px;background:#171c46;color:#fff;font:500 14px/1.32 Rubik,system-ui,sans-serif;text-align:left;box-shadow:0 6px 20px #0005;color-scheme:dark}.top{display:flex;align-items:center;gap:8px}p{margin:0}.top p{flex:1;min-width:0}button{font:600 15px/1.2 Rubik,system-ui,sans-serif;color:#fff;background:#343c80;border:0;border-radius:10px;min-width:54px;min-height:44px;padding:0 10px;margin:0;cursor:pointer;touch-action:manipulation}.more{all:unset;color:#c9d3ff;text-decoration:underline;text-underline-offset:2px;cursor:pointer;padding:6px 0;font:inherit}a{color:#c9d3ff}#why{padding:8px 6px 6px 0;color:#e2e6ff;font-size:13px}#why[hidden]{display:none}:focus-visible{outline:2px solid #fff;outline-offset:2px}';
  line=doc.createElement('section');line.setAttribute('aria-label',t('Oyun ölçümü','Game measurement'));
  const top=doc.createElement('div'),ask=doc.createElement('p'),more=doc.createElement('button'),yes=doc.createElement('button'),no=doc.createElement('button'),why=doc.createElement('p'),link=doc.createElement('a');
  top.className='top';more.className='more';more.type=yes.type=no.type='button';yes.id='yes';no.id='no';why.id='why';why.hidden=true;
  ask.append((qa?'QA · ':'')+t('Daha iyi oyunlar için oynama süreni sayalım mı? ','May we count your play time to make better games? '),more);
  more.textContent=t('Ayrıntı','Details');more.setAttribute('aria-expanded','false');yes.textContent=t('Evet','Yes');no.textContent=t('Hayır','No');
  link.href=en?'/en/#gizlilik':'/#gizlilik';link.target='_blank';link.rel='noopener';link.textContent=t('Gizlilik','Privacy');
  why.append(t('Evet dersen oyunun adı, dili, modu, bölümü, başlama, bitirme, çıkma ve oynama süresi PostHog hizmetine gider. İsim, skor ve ekran kaydı gitmez. Cevabın bütün oyunlarımız için geçerli, oyun menüsünden değiştirebilirsin. ','If you say yes, the game, language, mode, level, starts, finishes, exits and play time go to PostHog. No name, score or screen recording. Your answer covers all our games and you can change it in the game menu. '),link);
  more.onclick=()=>{why.hidden=!why.hidden;more.setAttribute('aria-expanded',String(!why.hidden));put()};
  /* Satır tam parmağın altında belirirse o dokunuş cevap sayılmaz. */
  yes.onclick=()=>{if(root.performance.now()<readyAt)return;close2(true)};
  no.onclick=()=>{if(root.performance.now()<readyAt)return;close2(false)};
  top.append(ask,yes,no);line.append(top,why);box.append(css,line);
  for(const e of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','keydown','keyup'])host.addEventListener(e,ev=>ev.stopPropagation());
 }
 function close2(value){answer(value);close()}
 function put(){
  const v={width:doc.documentElement.clientWidth||root.innerWidth,height:root.innerHeight,safe:0};
  let probe=0;try{const s=doc.createElement('i');s.style.cssText='position:fixed;visibility:hidden;height:env(safe-area-inset-bottom)';doc.body.append(s);probe=s.offsetHeight;s.remove()}catch{}
  v.safe=probe;
  const modal=[...doc.querySelectorAll('dialog[open]')].filter(d=>{try{return d.matches(':modal')}catch{return false}}).pop()||doc.body;
  const flow=host.style.position==='static';
  if(flow&&!host.hidden&&host.isConnected&&shown(host))return true;
  if(host.parentNode!==modal||flow)modal.append(host);
  host.style.position='fixed';host.style.display='';host.style.width='max-content';host.style.margin='0';
  const stays=!host.hidden;host.style.pointerEvents='none';host.hidden=false;
  const size=line.getBoundingClientRect(),why=!line.querySelector('#why').hidden;
  const busy=why?null:taken(v),now={left:size.left,right:size.right,top:size.top,bottom:size.bottom};
  /* Yeri hâlâ boşsa kıpırdama. */
  if(busy&&stays&&!forced&&now.bottom<=v.height&&!busy.some(b=>touch(now,b,2))){host.style.pointerEvents='auto';return true}
  const free=busy&&spot(busy,size,v);
  const after=free?.edge||forced||why?null:[...doc.querySelectorAll(ROW)].filter(x=>x.getBoundingClientRect().width>0&&shown(x)).pop();
  if(after){
   for(const [k,v] of Object.entries({position:'static',width:'100%',margin:'0 auto',display:'flex',justifyContent:'center',pointerEvents:'auto'}))host.style[k]=v;
   after.after(host);return true;
  }
  const place=free||(forced||why?{x:(v.width-size.width)/2,y:Math.max(10,v.height-v.safe-10-size.height)}:null);
  if(!place){host.hidden=true;return false}
  const x=Math.round(place.x),y=Math.round(place.y);host.style.left=x+'px';host.style.top=y+'px';
  const got=line.getBoundingClientRect();if(Math.abs(got.left-x)>1||Math.abs(got.top-y)>1){host.style.left=x-(got.left-x)+'px';host.style.top=y-(got.top-y)+'px'}
  host.style.pointerEvents='auto';return true;
 }
 function open(byPlayer){
  if(!available()||(!byPlayer&&(decision!==null||askedNow||visits()>=MAX_VISITS)))return;
  if(!host)build();
  forced=byPlayer;line.querySelector('#why').hidden=!byPlayer;
  let shownYet=put();openAt=root.performance.now();readyAt=openAt+600;
  if(watch!==null)root.clearInterval(watch);
  /* Sonuç ekranı geç yerleşir ya da kayarsa yer yeniden aranır; boş yer yoksa satır görünmez. */
  watch=root.setInterval(()=>{const was=host.style.top+host.style.left,had=shownYet;shownYet=put();if(shownYet&&(!had||was!==host.style.top+host.style.left)){readyAt=root.performance.now()+600;if(!had)openAt=root.performance.now()}if(!shownYet)openAt=root.performance.now()},700);
 }
 /* Cevap verildikten sonra menüdeki küçük bağlantı satırına "Ölçüm: açık/kapalı" gelir. */
 function row(){
  if(decision===null||!available()){settings?.remove();settings=null;return}
  if(!settings){settings=doc.createElement('button');settings.id='hrafelSessionSettings';settings.type='button';settings.onclick=ev=>{ev.stopPropagation();if(decision==='yes')answer(false);else open(true)}}
  settings.textContent=decision==='yes'?t('Ölçüm: açık','Measurement: on'):t('Ölçüm: kapalı','Measurement: off');
  if(settings.isConnected)return;
  const place=doc.querySelector(SLOT)||doc.querySelector('#menu a.studio-credit,.menu a.studio-credit')?.parentElement||doc.querySelector('#home .row');
  if(!place)return;
  const like=[...place.children].find(x=>x.tagName==='BUTTON');
  if(like)settings.className=like.className;
  else settings.style.cssText='background:none;border:0;color:inherit;font:inherit;text-decoration:underline;min-height:44px;padding:0 6px;cursor:pointer';
  if(place.id!=='credit'&&root.getComputedStyle(place).display.includes('flex'))place.style.flexWrap='wrap';
  settings.style.pointerEvents='auto';place.append(settings);
  /* Komşu düğmenin görünümü kendi kimliğine yazılmışsa (Mangala) aynı görünümü al. */
  if(like){const a=root.getComputedStyle(like),b=root.getComputedStyle(settings);if(a.color!==b.color||a.backgroundColor!==b.backgroundColor)for(const k of ['font','color','background','borderWidth','borderStyle','borderColor','borderRadius','textDecoration','textUnderlineOffset','textShadow','padding','minHeight'])settings.style[k]=a[k]}
 }
 row();
 root.addEventListener('storage',e=>{if(e.key===null||e.key===KEY+tail){decision=read(root.localStorage,oldKey,qa);if(decision!==null){flow.finish();if(host&&!host.hidden)close()}change(decision==='yes');row()}});
 return {get yes(){return decision==='yes'},tick(phase,active){flow.tick(phase,active);if(phase!=='play'&&decision!==null&&!settings?.isConnected)row()},ask:()=>open(true)};
}
root.HrafelConsent={create};
})(typeof window!=='undefined'?window:null);
