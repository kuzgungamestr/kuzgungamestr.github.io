/* Isiklari Sondur: 5x5 pencere. Kural eski surumle ayni: dokunulan pencere ve dort komsusu degisir, baslangic her zaman cozulur. */
'use strict';
(()=>{
const tahta=document.getElementById('board'),bina=document.getElementById('bina');
// Pencerelerin icindeki golgeler yalniz gorunus, oyuna etkisi yok
const IC=['<path d="M18 100V70h14l-3 30zM24 72c-9-12-6-24-2-28 2 8 2 14 3 20 2-9 7-15 12-16-1 10-6 18-11 24z"/>','<path d="M54 100c0-20 4-26 12-30l-2-12 7 6h8l7-6-2 14c5 6 6 16 6 28z"/>','<path d="M49 0h3v22h-3zM36 38c0-10 6-17 14.5-17S65 28 65 38z"/>','<path d="M0 0h26c0 34-7 60-22 78L0 80zM100 0H74c0 34 7 60 22 78l4 2z"/>','<path d="M34 100c0-20 6-28 16-28s17 8 17 28z"/><circle cx="50.5" cy="58" r="12"/>'];
function degis(a,i){const r=Math.floor(i/5),c=i%5;for(const [y,x] of [[r,c],[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(y>=0&&y<5&&x>=0&&x<5)a[y*5+x]=!a[y*5+x]}
function baslat(){
 tahta.replaceChildren();bina.classList.remove('uyudu');
 const a=Array(25).fill(false);Kucuk.karistir(Array.from({length:25},(_,i)=>i)).slice(0,8).forEach(i=>degis(a,i));if(!a.some(Boolean))degis(a,12);
 let hamle=0,bitti=false,az=false;
 const pencere=a.map((_,i)=>{
  const b=document.createElement('button');b.type='button';b.innerHTML='<span class="cam"><svg viewBox="0 0 100 100" aria-hidden="true">'+IC[(i*7+Math.floor(i/5)*3)%5]+'</svg></span>';
  b.onclick=()=>{
   if(bitti)return;Kucuk.oynandi();hamle++;degis(a,i);window.Ses?.cal('isik');ciz();
   const acik=a.filter(Boolean).length;
   if(!acik){bitti=true;pencere.forEach(x=>x.disabled=true);bina.classList.add('uyudu');Kucuk.bitir(hamle,hamle+' hamlede tüm ışıkları söndürdün!','Mahalle uyudu','İyi geceler mahalle.')}
   else if(acik<=3&&!az){az=true;Kucuk.soyle('Az kaldı, şşş...',{sure:2600})}
   else if(hamle%9===0)Kucuk.soyle(['Üst kattan aşağı in.','Kim bu saatte uyanık?','Komşusu da değişiyor.'],{sure:2600});
  };
  tahta.append(b);return b;
 });
 function ciz(){
  pencere.forEach((b,i)=>{b.classList.toggle('lit',a[i]);b.setAttribute('aria-label','Satır '+(Math.floor(i/5)+1)+', sütun '+(i%5+1)+': '+(a[i]?'Açık':'Kapalı'))});
  Kucuk.sayilar(['Açık',a.filter(Boolean).length],hamle);
 }
 ciz();Kucuk.durum('Bir lambayı seç; komşuları da değişir.');Kucuk.soyle('Bütün ışıkları söndür.');
}
Kucuk.kur({id:'isiklar',ad:'Işıkları Söndür',yol:'/isiklari-sondur/',en:5,baslat});
})();
