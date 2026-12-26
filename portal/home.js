'use strict';
(()=>{
const en=document.documentElement.lang==='en';
const kok=document.documentElement,dugme=document.getElementById('vakit'),kaydir=document.getElementById('kaydir');
// Sokak, ziyaretcinin saatine gore gunduz ya da gece acilir.
const saat=new Date().getHours();let gece=saat<7||saat>=19;
function boya(){kok.dataset.vakit=gece?'gece':'gunduz';dugme.textContent=en?(gece?'Day mode':'Night mode'):gece?'Gündüze geç':'Geceye geç';dugme.setAttribute('aria-pressed',String(gece));const m=document.querySelector('meta[name="theme-color"]');if(m){for(const x of document.querySelectorAll('meta[name="theme-color"]'))x.content=gece?'#1b2360':'#7fd0f2'}}
dugme.onclick=()=>{gece=!gece;boya()};boya();
const tarih=document.getElementById('bugunTarih');
if(tarih)tarih.textContent=new Intl.DateTimeFormat(en?'en-GB':'tr-TR',{day:'numeric',month:'long',weekday:'long'}).format(new Date())+(en?'. Four fresh challenges every day.':'. Bu dördü her gün yenilenir.');
// Arama yazilinca sonuc gorunsun.
const ara=document.getElementById('search');
ara.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ara.blur();document.getElementById('tum-oyunlar').scrollIntoView({block:'start'})}});
// Klavye odagi sokakta gezerken yer gorunur kalsin.
for(const y of document.querySelectorAll('.spot,.kuzgo,.oneri-dugme'))y.addEventListener('focus',()=>{const a=y.getBoundingClientRect(),b=kaydir.getBoundingClientRect();if(a.left<b.left||a.right>b.right)kaydir.scrollLeft+=a.left-b.left-(b.width-a.width)/2});
// Telefonda sokak kahvehanenin onunden acilir.
if(kaydir.scrollWidth>kaydir.clientWidth+40)kaydir.scrollLeft=(kaydir.scrollWidth*.444)-kaydir.clientWidth/2;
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
