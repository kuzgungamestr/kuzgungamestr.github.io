/* Çiftini Bul: 16 kart, 8 es. Kural eski surumle ayni: iki kart ac, ayniysa kalir, degilse 0,65 sn sonra kapanir. */
'use strict';
(()=>{
const ESYA={
 'Çay':['#ffd9b8','<ellipse cx="50" cy="82" rx="31" ry="8" fill="#fff"/><ellipse cx="50" cy="80" rx="21" ry="4" fill="#e3d8ea"/><path d="M34 21h32c1 14-7 19-7 29 0 11 7 13 6 23-1 7-29 7-30 0-1-10 6-12 6-23 0-10-8-15-7-29z" fill="#fff"/><path d="M36 31h28c-1 8-6 12-6 19 0 11 7 13 5 21-2 5-24 5-26 0-2-8 5-10 5-21 0-7-5-11-6-19z" fill="#d8431f"/><path d="M41 36c1 5 5 9 5 15" stroke="#ff9a6b" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M58 24l10-14" stroke="#8d93b8" stroke-width="4" stroke-linecap="round"/>'],
 'Simit':['#bfe6ff','<circle cx="50" cy="50" r="25" fill="none" stroke="#a9541a" stroke-width="21"/><circle cx="50" cy="48.5" r="25" fill="none" stroke="#d98430" stroke-width="17"/><circle cx="50" cy="46" r="26" fill="none" stroke="#efa550" stroke-width="5" stroke-dasharray="34 20" stroke-linecap="round"/><g fill="#fff1cf"><ellipse cx="30" cy="35" rx="3" ry="2"/><ellipse cx="44" cy="25" rx="3" ry="2"/><ellipse cx="62" cy="27" rx="3" ry="2"/><ellipse cx="74" cy="41" rx="2" ry="3"/><ellipse cx="73" cy="58" rx="2" ry="3"/><ellipse cx="60" cy="71" rx="3" ry="2"/><ellipse cx="43" cy="73" rx="3" ry="2"/><ellipse cx="28" cy="62" rx="2" ry="3"/><ellipse cx="25" cy="48" rx="2" ry="3"/></g>'],
 'Karpuz':['#fff0b8','<path d="M10 38a40 40 0 0 0 80 0z" fill="#1f7a45"/><path d="M16 38a34 34 0 0 0 68 0z" fill="#e9f7cf"/><path d="M20 38a30 30 0 0 0 60 0z" fill="#ef4351"/><g fill="#3a1623"><ellipse cx="34" cy="46" rx="2.5" ry="4"/><ellipse cx="50" cy="45" rx="2.5" ry="4"/><ellipse cx="66" cy="46" rx="2.5" ry="4"/><ellipse cx="42" cy="57" rx="2.5" ry="4"/><ellipse cx="58" cy="57" rx="2.5" ry="4"/></g>'],
 'Top':['#c9f0c4','<circle cx="50" cy="50" r="34" fill="#fff"/><path d="M50 36l13 9.5-5 15.500H42l-5-15.500z" fill="#231c3d"/><path d="M50 36V22M63 45.500L77 41M58 61l8 12M42 61l-8 12M37 45.500L23 41" stroke="#231c3d" stroke-width="3.5"/><path d="M40 17.500a34 34 0 0 1 20 0L50 24zM83.5 44a34 34 0 0 1-4.5 23l-5-13zM16.5 44a34 34 0 0 0 4.5 23l5-13zM60 82.500a34 34 0 0 1-20 0l3-9h14z" fill="#231c3d"/>'],
 'Kedi':['#ffc9d3','<path d="M22 20l18 13h20l18-13 4 36c0 18-15 28-32 28S18 74 18 56z" fill="#f08a34"/><path d="M27 29l9 7-8 7zM73 29l-9 7 8 7z" fill="#ffd3b0"/><path d="M44 33h4v12h-3zM56 33h-4v12h3z" fill="#b85b17"/><ellipse cx="50" cy="69" rx="17" ry="11" fill="#fff1de"/><ellipse cx="36" cy="54" rx="5" ry="6.5" fill="#231c3d"/><ellipse cx="64" cy="54" rx="5" ry="6.5" fill="#231c3d"/><circle cx="38" cy="51.5" r="1.8" fill="#fff"/><circle cx="66" cy="51.5" r="1.8" fill="#fff"/><path d="M45 62h10l-5 5z" fill="#d9486b"/><path d="M50 67c0 6-8 7-10 3M50 67c0 6 8 7 10 3" fill="none" stroke="#231c3d" stroke-width="2.5" stroke-linecap="round"/><path d="M9 60l16 3M10 71l15-2M91 60l-16 3M90 71l-15-2" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>'],
 'Şemsiye':['#e2d5ff','<path d="M50 22v54c0 11-15 11-15 1" fill="none" stroke="#5b4636" stroke-width="5" stroke-linecap="round"/><path d="M50 13v8" stroke="#5b4636" stroke-width="5" stroke-linecap="round"/><path d="M12 55a38 38 0 0 1 76 0c-5-6-14-6-19 0-5-6-14-6-19 0-5-6-14-6-19 0-5-6-14-6-19 0z" fill="#7a4be0"/><path d="M31 55c0-18 8-32 19-38 11 6 19 20 19 38-5-6-14-6-19 0-5-6-14-6-19 0z" fill="#ffd23f"/>'],
 'Balık':['#b9efe6','<path d="M66 50l22-17v34z" fill="#1c5fc4"/><path d="M42 30c8-12 20-11 25-9l-6 17z" fill="#1c5fc4"/><path d="M10 51c12-24 46-28 64-1-18 27-52 24-64 1z" fill="#3b8df0"/><path d="M15 57c14 14 40 15 55-2-14 5-38 7-55 2z" fill="#d6ecff"/><path d="M37 34c7 10 7 24 0 34" stroke="#1c5fc4" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="26" cy="47" r="5.5" fill="#fff"/><circle cx="25" cy="47" r="3" fill="#231c3d"/><path d="M48 45q4 5 0 10M57 45q4 5 0 10" stroke="#1c5fc4" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 'Uçurtma':['#d3dcff','<path d="M46 66c-8 5 3 9-5 14s2 8-6 11" fill="none" stroke="#4a4370" stroke-width="3" stroke-linecap="round"/><path d="M56 8L82 36 46 68 26 30z" fill="#e5484d"/><path d="M56 8L82 36 50.5 41z" fill="#ffd23f"/><path d="M50.5 41L46 68 26 30z" fill="#2fb36a"/><path d="M56 8L46 68M82 36L26 30" stroke="#fff" stroke-width="2.5"/><path d="M41 74l-8-5v9zM41 74l8-4v9zM36 86l-8-3 1 8zM36 86l8-5v9z" fill="#ff8a3c"/>']
};
const ADLAR=Object.keys(ESYA),tahta=document.getElementById('board');
let saat=0;
function baslat(){
 clearTimeout(saat);tahta.replaceChildren();
 const deste=Kucuk.karistir(ADLAR.flatMap(a=>[a,a])),kartlar=[];let ilk=-1,kilit=false,hamle=0,es=0,ust=0;
 const yaz=()=>Kucuk.sayilar(['Eş',es+'/8'],hamle);
 yaz();Kucuk.durum('Bir karta dokun.');Kucuk.soyle('Aynı iki eşyayı bul.');
 deste.forEach((ad,i)=>{
  const b=document.createElement('button');b.type='button';b.style.setProperty('--i',i);
  b.innerHTML='<span class="kart"><i class="sirt"></i><i class="yuz"></i></span>';
  const yuz=b.querySelector('.yuz');const kapat=()=>{b.classList.remove('acik','degil');b.setAttribute('aria-label','Kapalı kart '+(i+1));saatler.push(setTimeout(()=>{if(!b.classList.contains('acik'))yuz.innerHTML=''},300))};const saatler=[];
  b.setAttribute('aria-label','Kapalı kart '+(i+1));b.kapat=kapat;
  b.onclick=()=>{
   if(kilit||b.disabled||ilk===i)return;
   Kucuk.oynandi();window.Ses?.cal('kart');
   yuz.style.background=ESYA[ad][0];yuz.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true">'+ESYA[ad][1]+'</svg>';b.classList.add('acik');b.setAttribute('aria-label','Kart '+(i+1)+': '+ad);
   if(ilk<0){ilk=i;return}
   hamle++;const a=kartlar[ilk];
   if(deste[ilk]===ad){
    es++;ust++;a.disabled=b.disabled=true;a.classList.add('es');b.classList.add('es');ilk=-1;yaz();window.Ses?.cal('dogru');Kucuk.durum(ad+' bulundu.');
    if(es===8)Kucuk.bitir(hamle,hamle+' hamlede tamamladın!','Tezgâh tamam!','Hepsi eşleşti. Gak!');
    else if(ust>1)Kucuk.soyle(['Hafızan kuvvetli!','Üst üste! Bravo.','Hiç kaçırmıyorsun.'],{hal:'guler',sure:2200});
    else Kucuk.soyle(ad+' tamam!',{hal:'guler',sure:2000});
   }else{
    kilit=true;ust=0;a.classList.add('degil');b.classList.add('degil');yaz();window.Ses?.cal('yanlis');Kucuk.durum('Eş değil.');if(hamle%4===0)Kucuk.soyle(['Yerlerini aklında tut.','Az önce gördün onu.','Acele etme.'],{sure:2400});
    saat=setTimeout(()=>{a.kapat();b.kapat();ilk=-1;kilit=false},650);
   }
  };
  kartlar.push(b);tahta.append(b);
 });
}
Kucuk.kur({id:'eslestir',ad:'Çiftini Bul',yol:'/hafiza-oyunu/',en:4,baslat});
})();
