'use strict';
// Kuzgun Online girisi: oyundan gelen dogrudan o oyunun kapisini gorur, digerleri secim ekranini.
// Oda, baglanti ve oyun kurallari app.js'te kalir. app.js bu dosyaya yalniz haber verir.
const Giris=(()=>{
const $=id=>document.getElementById(id);
const OYUN={
 kutu:{ad:'Kutu Kapışması',yol:'kutu-yarismasi',alt:'1’e 1. İkiniz de aynı kutuları açarsınız.',tek:'Kuzgo’ya karşı oyna',tekAlt:'Hemen başlar'},
 mac:{ad:'Mahalle Maçı',yol:'iki-kisilik-futbol',alt:'1’e 1. 60 saniye ya da 5 gol.',tek:'Bilgisayara karşı oyna',tekAlt:'Hemen başlar'},
 fener:{ad:'Fener ve Poyraz',yol:'fener-ve-poyraz',alt:'İki kişi birlikte. 20 oda.',tek:'Aynı ekranda oyna',tekAlt:'Yanındaki arkadaşınla',bul:'Takım arkadaşı bul'},
 plaka:{ad:'Plaka Kapışması',yol:'plaka-oyunu',alt:'1’e 1. Aynı yolda yarışırsınız.',tek:'Tek başına oyna',tekAlt:'Hemen başlar'},
 satranc:{ad:'Satranç',yol:'satranc-aksam-masasi',alt:'2 kişilik masa.',tek:'Kuzgo’ya karşı oyna',tekAlt:'Hemen başlar'},
 tavla:{ad:'Tavla',yol:'tavla-oyna',alt:'2 kişilik masa.',tek:'Kuzgo’ya karşı oyna',tekAlt:'Hemen başlar'},
 mangala:{ad:'Mangala',yol:'mangala-oyna',alt:'2 kişilik masa.',tek:'Kuzgo’ya karşı oyna',tekAlt:'Hemen başlar'},
 okey:{ad:'Okey',yol:'okey-oyna',alt:'Arkadaşınla takım ol. Boş yerlere botlar oturur.',tek:'Bilgisayara karşı oyna',tekAlt:'Üç rakip hazır, hemen başlar'}
};
const adres=()=>{const g=new URLSearchParams(location.search).get('oyun');return OYUN[g]?g:null};
let simdi=null,davetli=false,kisi=null;
function yaz(){
 const h=$('home'),o=OYUN[simdi];
 h.dataset.gorunum=davetli?'davet':o?'oyun':'secim';
 if(o)document.body.dataset.oyun=simdi;else delete document.body.dataset.oyun;
 $('kapi').hidden=$('kapiSoz').hidden=!(o||davetli);
 $('secimBas').hidden=document.querySelector('.games').hidden=!!(o||davetli);
 $('yollar').hidden=!o||davetli;$('digerleri').hidden=!o&&!davetli;
 $('kapiGeri').href=o?'/'+o.yol+'/':'/online/';
 if(o||davetli){
  $('kapiResim').src=o?'/kapaklar/v3/'+o.yol+'.webp':'/portal/brand/kuzgo-gamer.webp';
  $('kapiAd').textContent=davetli?'Oda seni bekliyor':o.ad;
  $('kapiAlt').textContent=davetli?(o?o.ad+' odası.':'Kod yazılı.')+' Adını seç, odaya gir.':o.alt
 }
 if(o){
  const a=$('yalniz');a.href='/'+o.yol+'/';a.firstElementChild.textContent=o.tek;a.lastElementChild.textContent=o.tekAlt;
 }
 $('join').querySelector('button').textContent=davetli?'Odaya gir':'Koda katıl';
 $('levelBox').hidden=simdi!=='fener'||davetli;
 document.title=(o&&!davetli?o.ad+' online':'Kuzgun Online · Oyun odaları');
 say()
}
// Sayi yalniz gercek baska oyuncu varsa yazilir. Kimse yoksa bunu acikca soyler.
function say(){
 const p=$('population'),m=$('matchAlt');
 p.textContent=kisi>0?kisi+' oyuncu daha bağlı':'';
 m.textContent=kisi===0?'Şu an bağlı başka oyuncu yok, bekleyebilirsin':kisi>0?kisi+' oyuncu daha bağlı':'Sıradaki oyuncuyla eşleşirsin'
}
function ozet(){const i=document.querySelector('#icons [aria-pressed=true]');$('kimlikOzet').textContent=(i?i.textContent+' ':'')+($('name').value.trim()||'Gezgin')}
function sec(g){const b=document.querySelector('[data-game="'+g+'"]');if(b)b.click()}
document.querySelector('.games').addEventListener('click',e=>{
 const b=e.target.closest('[data-game]');if(!b||!e.isTrusted)return;
 simdi=b.dataset.game;davetli=false;history.pushState(null,'','/online/?oyun='+simdi);yaz();scrollTo(0,0)
});
$('digerleri').addEventListener('click',e=>{
 if(e.button||e.metaKey||e.ctrlKey)return;
 e.preventDefault();simdi=null;davetli=false;history.pushState(null,'','/online/');yaz();scrollTo(0,0)
});
addEventListener('popstate',()=>{if($('home').hidden)return;simdi=adres();davetli=false;if(simdi)sec(simdi);yaz()});
$('name').addEventListener('input',ozet);
simdi=adres();
return{
 kur(){ozet();yaz()},
 nufus(n){kisi=n;say()},
 davet(){davetli=true;yaz()},
 cagri(g){simdi=g;davetli=true;yaz();const o=OYUN[g];$('kapiAd').textContent=o.ad;$('kapiAlt').textContent='Arkadaşın seni çağırdı. Odaya gir’e bas.'},
 odaBitti(){davetli=false;yaz()},
 tek:g=>OYUN[g]&&{yol:'/'+OYUN[g].yol+'/',ad:OYUN[g].tek},
 bul:g=>OYUN[g]?.bul||'Rakip bul'
}
})();
