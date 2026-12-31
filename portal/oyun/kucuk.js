/* Kucuk mahalle oyunlarinin ortak isi: rekor, favori, sayilar, sonuc penceresi, paylasma. Kurallar oyunun kendi dosyasinda.
   Rekor ve favori anahtarlari eski surumle aynidir, eski kayitlar durur. */
'use strict';
window.Kucuk=(()=>{
const $=id=>document.getElementById(id),REKOR='kuzgun-portal-records-v1',TERCIH='kuzgun-portal-preferences-v1';
const oku=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}},yaz=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let o,evre='menu',sonuc='',perde=null,z=0,kuzgo=null;
const rekor=()=>{const n=oku(REKOR)[o.id];return typeof n==='number'?n:null};
const dizi=a=>Array.isArray(a)?a.filter(x=>typeof x==='string'):[];
const tercih=()=>{const t=oku(TERCIH);return {...t,favorites:dizi(t.favorites),recent:dizi(t.recent)}};
function favYaz(){const f=tercih().favorites.includes(o.id);$('fav').setAttribute('aria-pressed',String(f));$('fav').setAttribute('aria-label',f?'Favorilerden çıkar':'Favorilere ekle')}
function sayilar(ilk,hamle){$('stats').replaceChildren(...[ilk,['Hamle',hamle],['Rekor',rekor()??'—']].map(([ad,n])=>{const e=document.createElement('span'),b=document.createElement('b');e.className='stat';b.textContent=n;e.append(b,ad);return e}))}
function basla(){clearTimeout(z);window.HrafelGameSession?.restart();evre='menu';sonuc='';perde?.remove();perde=null;$('yeniden').textContent='Yeniden başla';o.baslat()}
async function paylas(){
 const metin=o.ad+' — '+sonuc+'\n'+location.origin+o.yol;
 try{if(navigator.share){await navigator.share({title:o.ad,text:metin});return}}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(metin);perde.querySelector('#paylas').textContent='Kopyalandı'}catch{prompt('Sonucu kopyala:',metin)}
}
function bitir(hamle,yazi,baslik,soz){
 evre='result';window.HrafelGameSession?.complete();window.Ses?.cal('kazan');
 const eski=rekor(),yeni=eski===null||hamle<eski;if(yeni){const r=oku(REKOR);r[o.id]=hamle;yaz(REKOR,r)}
 $('stats').lastElementChild.firstElementChild.textContent=rekor()??hamle;sonuc=yazi+(yeni?' • Yeni rekor!':'');kuzgo.soyle(soz,{hal:'guler'});$('yeniden').textContent='Tekrar oyna';$('status').textContent=sonuc;
 z=setTimeout(()=>{
  perde=document.createElement('div');perde.className='perde';
  perde.innerHTML='<div class="pencere bitti" role="dialog" aria-modal="true" aria-labelledby="bittiAd"><img src="/img/kuzgo-s.webp" alt=""><h2 id="bittiAd"></h2><p></p><span class="rekor"></span><button class="dugme sari" id="tekrar" type="button">Tekrar oyna</button><button class="dugme koyu" id="paylas" type="button">Sonucumu paylaş</button><a class="duz" href="/">Başka oyun seç</a></div>';
  perde.querySelector('h2').textContent=baslik;perde.querySelector('p').textContent=yazi;const r=perde.querySelector('.rekor');r.textContent=yeni?'Yeni rekor!':'Rekorun '+rekor()+' hamle';
  document.body.append(perde);const t=perde.querySelector('#tekrar');t.onclick=()=>{basla();$('board').querySelector('button')?.focus({preventScroll:true})};perde.querySelector('#paylas').onclick=paylas;t.focus({preventScroll:true});
  perde.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();perde.remove();perde=null;$('yeniden').focus()}else if(e.key==='Tab'){const l=[...perde.querySelectorAll('button,a')],i=l.indexOf(document.activeElement);e.preventDefault();l[(i+(e.shiftKey?-1:1)+l.length)%l.length].focus()}};
 },1100);
}
function kur(ayar){
 o=ayar;kuzgo=Kuzgo.kur($('kuzgo'),{boy:innerWidth>899?128:innerHeight<=640?78:104,yan:'sag'});
 const t=tercih();t.recent=[o.id,...t.recent.filter(x=>x!==o.id)].slice(0,8);yaz(TERCIH,t);favYaz();
 $('fav').onclick=()=>{const t=tercih();t.favorites=t.favorites.includes(o.id)?t.favorites.filter(x=>x!==o.id):[...t.favorites,o.id];yaz(TERCIH,t);favYaz()};
 $('yeniden').onclick=basla;
 // Klavyede oklar tahtada gezdirir
 $('board').addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-o.en,ArrowDown:o.en}[e.key];if(!d)return;const l=[...$('board').children],i=l.indexOf(document.activeElement);if(i<0)return;e.preventDefault();if(Math.abs(d)===1&&Math.floor(i/o.en)!==Math.floor((i+d)/o.en))return;l[i+d]?.focus()});
 window.HrafelGameSession?.watch(()=>({phase:evre,mode:'standard',active:true,stage:1,turnBased:true}));
 basla();
}
const karistir=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
return {kur,sayilar,bitir,karistir,oynandi(){evre='play'},soyle:(...a)=>kuzgo.soyle(...a),durum:t=>{$('status').textContent=t}};
})();
