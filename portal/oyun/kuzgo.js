/* Ortak Kuzgo: butun oyunlarda ayni karga. Kullanim: KUZGO.md */
'use strict';
(()=>{
const RESIM='/img/kuzgo.webp',GOZ='/img/kuzgo-blink.webp',BAS='/portal/oyun/kuzgo-bas.webp',son={};
const el=(ad,sinif)=>{const e=document.createElement(ad);if(sinif)e.className=sinif;return e};
// Listeden bir soz secer, ust uste ayni sozu soylemez.
function sec(liste){if(!Array.isArray(liste))return liste;const a=liste[0];let i;do i=Math.floor(Math.random()*liste.length);while(liste.length>1&&son[a]===i);son[a]=i;return liste[i]}
const gak=(h='')=>window.Ses?.cal({guler:'gakSevin',uzgun:'gakKiz',dusunur:'gakMerak'}[h]||'gak');
/* 1) Sahnede duran Kuzgo ve konusma balonu */
function kur(kap,{boy=110,yan='sol'}={}){
 const kok=el('div','kz kz-'+yan),kus=el('div','kz-kus'),a=el('img'),b=el('img','kz-goz'),bal=el('p','kz-balon');kok.style.setProperty('--kz-boy',boy+'px');
 a.src=RESIM;b.src=GOZ;a.alt='Kuzgo';b.alt='';a.width=b.width=432;a.height=b.height=700;a.draggable=b.draggable=false;bal.setAttribute('role','status');bal.setAttribute('aria-live','polite');kus.append(a,b);kok.append(kus,bal);kap.append(kok);
 let z1=0,z2=0;
 const hal=(h='',ms=1500)=>{clearTimeout(z1);kus.className='kz-kus'+(h?' kz-'+h:'');if(h&&h!=='dusunur'&&ms)z1=setTimeout(()=>kus.className='kz-kus',ms)};
 const sus=()=>{clearTimeout(z2);bal.textContent=''};
 const soyle=(s,{hal:h='',sure=0,ses=false}={})=>{clearTimeout(z2);bal.textContent=sec(s);bal.classList.remove('kz-yeni');void bal.offsetWidth;bal.classList.add('kz-yeni');hal(h);if(ses)gak(h);if(sure)z2=setTimeout(sus,sure)};
 return {kok,kus,balon:bal,soyle,hal,sus};
}
/* 2) Oyun surerken ustten gelen kucuk soz. Dokunmayi engellemez. */
let bilgi=null,bz=0;
function bildir(s,{sure=1900,ses=false,kap=document.body}={}){
 if(!bilgi){bilgi=el('div','kz-bildir');const i=el('img');i.src=BAS;i.alt='';i.width=176;i.height=192;const p=el('p');p.setAttribute('role','status');p.setAttribute('aria-live','polite');bilgi.append(i,p)}
 if(bilgi.parentNode!==kap)kap.append(bilgi);clearTimeout(bz);bilgi.lastChild.textContent=sec(s);bilgi.classList.remove('kz-acik');void bilgi.offsetWidth;bilgi.classList.add('kz-acik');if(ses)gak();bz=setTimeout(()=>bilgi.classList.remove('kz-acik'),sure);
}
const bildirSus=()=>{clearTimeout(bz);bilgi?.classList.remove('kz-acik')};
/* 3) Tuvale ucan Kuzgo. x,y govdenin ortasi, boy yaklasik yukseklik. */
let bas=null;
function ciz(c,x,y,boy,t,{yon=1,kanat=9,egim=0}={}){
 if(!bas){bas=new Image();bas.src=BAS}
 const s=boy/100,f=Math.sin(t*kanat*2),K='#0a0d1c',G='#10183a',M='#2450d8';
 c.save();c.translate(x,y+f*-3*s);c.scale(yon*s,s);c.rotate(egim);c.lineJoin='round';c.lineWidth=4;c.strokeStyle=K;
 const kanatCiz=(on)=>{c.save();c.translate(on?-6:4,-4);c.scale(on?1:.9,.15+f*(on?.85:.75));const u=46;c.beginPath();c.moveTo(12,2);c.quadraticCurveTo(-6,-10-u*.5,-34,-6-u);c.lineTo(-54,-2-u*1.15);c.lineTo(-46,4-u*.9);c.lineTo(-52,10-u*.85);c.lineTo(-38,12-u*.55);c.lineTo(-40,19-u*.45);c.lineTo(-24,17-u*.2);c.quadraticCurveTo(-8,20,12,10);c.closePath();c.fillStyle=on?M:'#1a3796';c.fill();c.stroke();if(on){c.beginPath();c.moveTo(10,3);c.quadraticCurveTo(-6,-5-u*.45,-30,-2-u*.85);c.quadraticCurveTo(-14,8-u*.2,10,8);c.fillStyle=G;c.fill()}c.restore()};
 kanatCiz(false);
 c.beginPath();c.moveTo(-28,6);c.lineTo(-58,8);c.lineTo(-50,14);c.lineTo(-58,20);c.lineTo(-46,22);c.lineTo(-46,28);c.lineTo(-22,20);c.closePath();c.fillStyle=M;c.fill();c.stroke();
 c.beginPath();c.ellipse(-4,9,32,20,-.16,0,6.2832);c.fillStyle=G;c.fill();c.stroke();c.beginPath();c.ellipse(-2,15,20,9,-.16,0,6.2832);c.fillStyle='#16307e';c.fill();
 c.strokeStyle='#55555f';c.lineWidth=4.5;c.lineCap='round';c.beginPath();c.moveTo(-6,27);c.lineTo(-9,36);c.moveTo(6,27);c.lineTo(5,36);c.stroke();
 if(bas.complete&&bas.naturalWidth)c.drawImage(bas,-2,-46,58,63);
 c.strokeStyle=K;c.lineWidth=4;c.lineCap='butt';kanatCiz(true);
 c.restore();
}
window.Kuzgo={kur,bildir,bildirSus,ciz,sec,gak,BAS,RESIM};
})();
