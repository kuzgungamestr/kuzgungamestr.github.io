/* Kucuk mahalle oyunlarinin ortak isi: rekor, favori, sayilar, sonuc penceresi, paylasma, Kuzgo'nun tahtaya inmesi. Kurallar oyunun kendi dosyasinda.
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
function basla(){clearTimeout(z);clearTimeout(donus);kusKaldir();window.HrafelGameSession?.restart();evre='menu';sonuc='';perde?.remove();perde=null;$('yeniden').textContent='Yeniden başla';o.baslat()}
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
/* Kuzgo'nun tahtaya inmesi. Kucuk bir tuval ucar, dokunmayi engellemez. Zamani oyun tutar, burasi yalniz gosterir. */
const sakin=matchMedia('(prefers-reduced-motion:reduce)');let kus=null,donus=0;
function kusSakla(){if(kus){cancelAnimationFrame(kus.kare);kus.c.remove();kus=null}}
function kusKaldir(){kusSakla();kuzgo?.kok.classList.remove('kz-uzak')}
function yer(e,k){if(e){const r=e.getBoundingClientRect();return [r.x+r.width/2-k.x,r.y+r.height/2-k.y]}const r=kuzgo.kus.getBoundingClientRect();return r.width?[r.x+r.width/2-k.x,r.y+r.height*.42-k.y]:[k.width-30,-10]}
// hedef: bir pencere ya da kart, bossa yuvaya doner. ms: yol suresi. ustte: hedefi ortmeden hemen ustunde durur. nereden: konmus oldugu yer
function uc(hedef,ms=460,ustte=false,nereden=null){
 clearTimeout(donus);kuzgo.kok.classList.add('kz-uzak');
 if(sakin.matches){if(!hedef)kusKaldir();return}
 const kap=$('board').closest('.tahta'),k=kap.getBoundingClientRect(),boy=innerWidth>899?104:84,S=Math.round(boy*1.9),d=Math.min(devicePixelRatio||1,2);
 const son=yer(hedef,k);if(ustte)son[1]-=hedef.offsetHeight/2+boy*.3;
 if(!kus){const c=document.createElement('canvas');c.className='ucanKuzgo';c.width=c.height=S*d;c.style.width=c.style.height=S+'px';c.setAttribute('aria-hidden','true');kap.append(c);const [x,y]=yer(nereden,k);kus={c,x,y,yon:-1,kare:0}}
 const b=kus,x0=b.x,y0=b.y,g=b.c.getContext('2d'),t0=performance.now();if(Math.abs(son[0]-x0)>6)b.yon=son[0]<x0?-1:1;cancelAnimationFrame(b.kare);
 const ciz=t=>{if(kus!==b)return;const u=Math.max(0,Math.min(1,(t-t0)/ms)),e=u*u*(3-2*u);b.x=x0+(son[0]-x0)*e;b.y=y0+(son[1]-y0)*e-Math.sin(u*Math.PI)*40;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,S,S);Kuzgo.ciz(g,S/2,S/2,boy,t/1000,{yon:b.yon});b.c.style.transform=`translate(${b.x-S/2}px,${b.y-S/2}px)`;b.kare=requestAnimationFrame(ciz)};
 ciz(t0);if(!hedef)donus=setTimeout(kusKaldir,ms);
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
return {kur,sayilar,bitir,karistir,uc,kusSakla,sakin:()=>sakin.matches,oynandi(){evre='play'},soyle:(...a)=>kuzgo.soyle(...a),durum:t=>{$('status').textContent=t}};
})();
