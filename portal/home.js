'use strict';
(()=>{
const kok=document.documentElement,dugme=document.getElementById('vakit'),kaydir=document.getElementById('kaydir');
// Sokak, ziyaretcinin saatine gore gunduz ya da gece acilir.
const saat=new Date().getHours();let gece=saat<7||saat>=19;
function boya(){kok.dataset.vakit=gece?'gece':'gunduz';dugme.textContent=gece?'Gündüze geç':'Geceye geç';dugme.setAttribute('aria-pressed',String(gece));const m=document.querySelector('meta[name="theme-color"]');if(m){for(const x of document.querySelectorAll('meta[name="theme-color"]'))x.content=gece?'#1b2360':'#7fd0f2'}}
dugme.onclick=()=>{gece=!gece;boya()};boya();
const tarih=document.getElementById('bugunTarih');
if(tarih)tarih.textContent=new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',weekday:'long'}).format(new Date())+'. Bu dördü her gün yenilenir.';
// Arama yazilinca sonuc gorunsun.
const ara=document.getElementById('search');
ara.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ara.blur();document.getElementById('tum-oyunlar').scrollIntoView({block:'start'})}});
// Klavye odagi sokakta gezerken yer gorunur kalsin.
for(const y of document.querySelectorAll('.spot'))y.addEventListener('focus',()=>{const a=y.getBoundingClientRect(),b=kaydir.getBoundingClientRect();if(a.left<b.left||a.right>b.right)kaydir.scrollLeft+=a.left-b.left-(b.width-a.width)/2});
// Telefonda sokak kahvehanenin onunden acilir.
if(kaydir.scrollWidth>kaydir.clientWidth+40)kaydir.scrollLeft=(kaydir.scrollWidth*.42)-kaydir.clientWidth/2;
})();
