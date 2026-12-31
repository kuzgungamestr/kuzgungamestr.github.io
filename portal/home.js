'use strict';
(()=>{
const en=document.documentElement.lang==='en';
const kok=document.documentElement,dugme=document.getElementById('vakit'),kaydir=document.getElementById('kaydir');
// Mahallede saat kaçsa sayfa da o vakitte açılır. Ziyaretçi kendisi seçtiyse o seçim kalır.
const saat=new Date().getHours();let gece=saat<7||saat>=19;
try{const x=localStorage.getItem('kg.street.light');if(x)gece=x!=='day'}catch{}
function boya(){kok.dataset.vakit=gece?'gece':'gunduz';dugme.title=en?(gece?'Day mode':'Night mode'):gece?'Gündüze geç':'Geceye geç';dugme.setAttribute('aria-label',dugme.title);dugme.setAttribute('aria-pressed',String(gece));const m=document.querySelector('meta[name="theme-color"]');if(m){for(const x of document.querySelectorAll('meta[name="theme-color"]'))x.content=gece?'#1b2360':'#6cc6ee';const c=document.querySelector('meta[name="color-scheme"]');if(c)c.content=gece?'dark':'light only'}}
dugme.onclick=()=>{gece=!gece;boya();try{localStorage.setItem('kg.street.light',gece?'night':'day')}catch{}};boya();
const tarih=document.getElementById('bugunTarih');
if(tarih)tarih.textContent=new Intl.DateTimeFormat(en?'en-GB':'tr-TR',{day:'numeric',month:'long',weekday:'long'}).format(new Date())+(en?'. Four fresh challenges every day.':'. Bu dördü her gün yenilenir.');
// Arama yazilinca sonuc gorunsun.
const ara=document.getElementById('search');
ara.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ara.blur();document.getElementById('tum-oyunlar').scrollIntoView({block:'start'})}});
// Klavye odagi sokakta gezerken yer gorunur kalsin.
for(const y of document.querySelectorAll('.spot,.kuzgo,.oneri-dugme'))y.addEventListener('focus',()=>{const a=y.getBoundingClientRect(),b=kaydir.getBoundingClientRect();if(a.left<b.left||a.right>b.right)kaydir.scrollLeft+=a.left-b.left-(b.width-a.width)/2});
// Sokak sesleri: ses acikken yere basinca kisa ses calar, oyun hemen ardindan acilir. Ses kapaliyken baglantilar oldugu gibi calisir.
const sesAcik=()=>document.querySelector('[data-sound-toggle]')?.getAttribute('aria-pressed')==='true',cal=ad=>window.KuzgunSound?.play(ad);
let gidiyor=0;
function git(adres){location.href=adres}
function yeriAc(e,ad,adres){
 if(!sesAcik())return;
 const calan=cal(ad);
 if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();if(gidiyor)return;
 // Ses basladiktan 0,28 sn sonra acilir; ses gecikirse en cok 0,52 sn beklenir, ses calamiyorsa hic beklenmez.
 const cik=()=>{if(gidiyor!==sira)return;gidiyor=0;git(adres)},sira=setTimeout(()=>cik(),520);gidiyor=sira;
 Promise.resolve(calan).then(c=>c?setTimeout(cik,280):cik());
}
// Basildigi anda oyun sayfasi arkada istenir, boylece ses acilisi geciktirmez.
const istenen=new Set();
function hazirla(adres){if(!sesAcik()||istenen.has(adres))return;istenen.add(adres);const l=document.createElement('link');l.rel='prefetch';l.href=adres;document.head.append(l)}
window.addEventListener('pageshow',()=>{clearTimeout(gidiyor);gidiyor=0});
const shuttleLink=document.getElementById('shuttle');
shuttleLink?.addEventListener('click',e=>yeriAc(e,'dolmus',shuttleLink.getAttribute('href')));
const yerler=[...document.querySelectorAll('.spot')].map(y=>({y,id:y.id.slice(4),adres:y.getAttribute('href'),ad:y.getAttribute('aria-label').replace(' oyununu aç','').replace(/^Play /,'').replace(/^.*: /,'')}));
for(const o of yerler){o.y.addEventListener('pointerdown',()=>hazirla(o.adres));o.y.addEventListener('click',e=>yeriAc(e,o.id,o.adres))}
// Kuzgo: basinca oter ve rastgele bir oyun onerir. Hepsi cikmadan ayni oyun tekrar gelmez.
const kuzgo=document.getElementById('kuzgo'),oneri=document.getElementById('oneri'),ac=document.getElementById('oneriAc'),baska=document.getElementById('oneriBaska');
let torba=[],secili=null;
function oner(){
 if(!torba.length){torba=yerler.slice();for(let i=torba.length;i>1;){const j=Math.floor(Math.random()*i--);[torba[i],torba[j]]=[torba[j],torba[i]]}if(torba.at(-1)===secili)torba.reverse()}
 secili=torba.pop();
 document.getElementById('oneriAd').textContent=secili.ad;ac.setAttribute('href',secili.adres);ac.setAttribute('aria-label',en?'Play '+secili.ad:secili.ad+' oyununu aç');
 oneri.removeAttribute('display');
 const title=document.getElementById('oneriAd');
 title.removeAttribute('textLength');
 if(title.getComputedTextLength()>304){
   title.setAttribute('lengthAdjust','spacingAndGlyphs');
   title.setAttribute('textLength','304');
 }
 oneri.parentNode.classList.add('onerili');
 document.getElementById('kuzgoDuyuru').textContent=en?'Kuzgo suggests '+secili.ad:'Kuzgo '+secili.ad+' oyununu öneriyor.';
 kuzgo.classList.remove('gak');void kuzgo.getBoundingClientRect();kuzgo.classList.add('gak');cal('kuzgo');
 const a=oneri.getBoundingClientRect(),b=kaydir.getBoundingClientRect();if(a.right>b.right-8)kaydir.scrollLeft+=a.right-b.right+10;
}
function kapat(){if(!secili)return;const odak=oneri.contains(document.activeElement);oneri.setAttribute('display','none');oneri.parentNode.classList.remove('onerili');if(odak)kuzgo.focus()}
for(const d of [kuzgo,baska]){d.addEventListener('mousedown',e=>e.preventDefault());d.addEventListener('click',oner);d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)oner()}})}
ac.addEventListener('pointerdown',()=>secili&&hazirla(secili.adres));ac.addEventListener('click',e=>yeriAc(e,secili.id,secili.adres));
document.addEventListener('keydown',e=>{if(e.key==='Escape')kapat()});
})();

(()=>{
 const street=document.getElementById('kaydir');
 const stops=[...document.querySelectorAll('.stops button')];
 const picks=[...document.querySelectorAll('#spotlight article')];
 const dots=[...document.querySelectorAll('#spotlight .pager button')];
 if(!street||!stops.length)return;
 const less=matchMedia('(prefers-reduced-motion: reduce)');
 const sol=document.getElementById('okSol'),sag=document.getElementById('okSag');
 if(sol)for(const [b,y] of [[sol,-1],[sag,1]])b.onclick=()=>{hedef=-1;street.scrollBy({left:y*street.clientWidth*.7,behavior:less.matches?'instant':'smooth'})};
 // Her bolge kendi ilk dukkaninin sol kenarindan baslar; ekranin sol ucuna yakin duran bolge secili gorunur.
 const bas=i=>i?document.getElementById('yer-'+stops[i].dataset.stop).getBoundingClientRect().left-street.getBoundingClientRect().left+street.scrollLeft-14:0;
 let hedef=-1;
 function sync(){
  if(!street.clientWidth)return;
  const x=street.scrollLeft,son=x+street.clientWidth>=street.scrollWidth-2;
  let current=hedef;
  if(hedef<0){const cizgi=x+Math.min(170,street.clientWidth*.42);current=0;stops.forEach((_,i)=>{if(bas(i)<=cizgi)current=i});if(son)current=stops.length-1}
  stops.forEach((el,i)=>el.setAttribute('aria-pressed',String(current===i)));
  if(sol){sol.disabled=x<=2;sag.disabled=son;sag.classList.toggle('bas',x<=24)}
 }
 function go(i,animated){
  hedef=i;sync();
  street.scrollTo({left:bas(i),behavior:animated&&!less.matches?'smooth':'instant'});
 }
 // Parmak, tekerlek ya da ok ile yuruyunce secim yeniden yere gore olur.
 for(const t of ['pointerdown','wheel','touchstart','keydown'])street.addEventListener(t,()=>{hedef=-1},{passive:true});
 stops.forEach((btn,i)=>btn.onclick=()=>go(i,true));
 street.addEventListener('scroll',sync,{passive:true});
 // Sokak hep bastan acilir; oyundan geri donen ayni sekmede kaldigi yeri bulur. Ekran donunce de ayni yerde kalir.
 const yerAnahtar='kg.street.at';let oran=0,en=street.clientWidth;
 try{oran=Math.min(1,Math.max(0,+sessionStorage.getItem(yerAnahtar)||0))}catch{}
 function yerles(){street.scrollTo({left:oran*street.scrollWidth,behavior:'instant'});sync()}
 yerles();
 street.addEventListener('scroll',()=>{if(street.clientWidth===en)oran=street.scrollLeft/street.scrollWidth},{passive:true});
 window.addEventListener('pagehide',()=>{try{sessionStorage.setItem(yerAnahtar,oran.toFixed(4))}catch{}});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(street.clientWidth&&street.clientWidth!==en){en=street.clientWidth;yerles()}}).observe(street);
 dots.forEach((d,i)=>d.onclick=()=>{
  picks.forEach((p,j)=>{p.hidden=j!==i; dots[j].setAttribute('aria-pressed',i===j)});
 });
})();

(()=>{
 const street=document.querySelector('.avenue'), btn=document.getElementById('motion');
 if(!street||!btn)return;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const en=document.documentElement.lang==='en';
 let stopped=!!navigator.connection?.saveData, visible=false, leaving=false;
 try {stopped=stopped||localStorage.getItem('kg.street.pause')==='1'}catch{}
 function update(){
  street.classList.toggle('moving',!media.matches);
  street.classList.toggle('hold',stopped||!visible||document.hidden||leaving);
  btn.setAttribute('aria-pressed',String(stopped));
  btn.title=stopped?(en?'Resume motion':'Hareketi başlat'):(en?'Pause motion':'Hareketi durdur');
  btn.setAttribute('aria-label',btn.title);
 }
 btn.onclick=()=>{stopped=!stopped;update();try{localStorage.setItem('kg.street.pause',stopped?'1':'0')}catch{}};
 if('IntersectionObserver' in window){
  const obs=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
  obs.observe(document.getElementById('kaydir'));
 }else visible=true;
 document.addEventListener('visibilitychange',update);
 window.addEventListener('pagehide',()=>{leaving=true;update()});
 window.addEventListener('pageshow',()=>{leaving=false;update()});
 media.addEventListener?.('change',update);
 update();
})();

// Kahvedeki kod kutusu: online girisini kod yazili acar.
document.getElementById('koKod')?.addEventListener('submit',e=>{e.preventDefault();const k=document.getElementById('koKodu').value.trim();if(/^\d{6}$/.test(k))location.href='/online/#'+k});
