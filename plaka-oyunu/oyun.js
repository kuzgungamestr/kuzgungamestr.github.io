'use strict';
(()=>{
const M=window.PlakaYol,P=window.Plaka,C=window.PlakaCizim,$=id=>document.getElementById(id),ses=(a,n)=>window.Ses?.cal(a,n),say=n=>Math.round(n).toLocaleString('tr-TR'),sec=l=>window.Kuzgo.sec(l);
const KAYIT='kuzgun-plaka-v2',ESKI='kuzgun-plaka-v1',SURER='kuzgun-plaka-surer',PORTAL='kuzgun-portal-preferences-v1',azHareket=matchMedia('(prefers-reduced-motion:reduce)').matches,YAYIN='https://kuzgungames.com.tr/plaka-oyunu/';
const oku=(a,y)=>{try{return JSON.parse(localStorage.getItem(a))??y}catch{return y}},yaz=(a,v)=>{try{v===null?localStorage.removeItem(a):localStorage.setItem(a,JSON.stringify(v))}catch{}};
// Arkadasla online: bu sayfa /online/ icinde acilinca ayni yolculugu iki kisi yarisir. Kisa ekler arkadas.js'te.
const ARKADAS=parent!==window&&sorguKo();function sorguKo(){return new URLSearchParams(location.search).get('ko')==='1'}
let AG=null;
const tohum=()=>Math.floor(Math.random()*4294967296).toString(36)+Date.now().toString(36);
const buyut=s=>s.toLocaleUpperCase('tr-TR');
/* ---- Turkce ekler ---- */
const kalin=s=>/[aıou]/.test(s.toLocaleLowerCase('tr-TR').match(/[aeıioöuüâî]/g).at(-1)),unluSon=s=>/[aeıioöuüâî]$/.test(s);
const e_=s=>s+"'"+(unluSon(s)?'y':'')+(kalin(s)?'a':'e'),den=s=>s+"'"+(/[fstkçşhp]$/.test(s)?'t':'d')+(kalin(s)?'an':'en');
/* ---- kayit: eski oyunun illeri, gunleri ve maraton rekoru korunur ---- */
function eskidenAl(){
 const v=oku(ESKI,null),k={v:2,il:[],konum:34,seviye:0,rekor:0,gun:{},maraton:0,tanidi:{},yolculuk:0};if(!v)return k;
 try{const il=new Set(Array.isArray(v.collection)?v.collection.filter(n=>Number.isInteger(n)&&n>0&&n<82):[]);
  for(const [g,s] of Object.entries(v.daily||{})){const x=P.restore(s);if(!x||x.ended===null)continue;P.earned(x).forEach(n=>il.add(n));k.gun[g]={eski:P.summarize(x).correct}}
  for(const s of [v.practice,v.marathon]){const x=P.restore(s);if(x)P.earned(x).forEach(n=>il.add(n))}
  const m=P.restore(v.marathon);if(m)k.maraton=P.summarize(m).correct;k.il=[...il].sort((a,b)=>a-b)}catch{}
 return k;
}
const K={...eskidenAl(),...oku(KAYIT,{})};if(!Array.isArray(K.il))K.il=[];if(!K.gun||typeof K.gun!=='object')K.gun={};if(!K.tanidi||typeof K.tanidi!=='object')K.tanidi={};if(!(K.konum>0&&K.konum<82))K.konum=34;if(![0,1,2].includes(K.seviye))K.seviye=0;
const kaydet=()=>yaz(KAYIT,K);
const gunOnce=(g,n=1)=>{const d=new Date(g+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-n);return d.toISOString().slice(0,10)};
const gunSeri=()=>{let g=P.day(),n=0;if(!K.gun[g])g=gunOnce(g);while(K.gun[g]){n++;g=gunOnce(g)}return n};
const RUTBE=[[0,'Yeni yolcu'],[10,'Yol arkadaşı'],[20,'Bölge gezgini'],[40,'Türkiye gezgini'],[60,'Yol ustası'],[81,'81 il ustası']],rutbe=n=>RUTBE.filter(r=>n>=r[0]).at(-1)[1];
const RENK={M:'#5b8fd6',E:'#35aaa4',A:'#f08a3c',I:'#e6b431',K:'#4fa55a',D:'#8d78cc',G:'#d8604f'};
// Arkadas baglantisi: ?gun=2026-12-26#hedef=4250. Eski oyunun baglantilari da ilgili gunu acar.
const sorgu=new URLSearchParams(location.search),cagriGun=P.validDay(sorgu.get('gun'))?sorgu.get('gun'):null,hedef=+(/^#hedef=(\d{1,6})$/.exec(location.hash)||[])[1]||0,gunu=()=>cagriGun||P.day();

/* ---- Kuzgo ---- */
const SOZ={
 basla:['Cam kenarı benim!','Kemerini tak, gidiyoruz.','Simit aldın mı? Neyse, çıkalım.','Yolu ben tarif ederim. Merak etme.','Radyoyu ben açarım.'],
 dogru:['Bildin!','Oh, yol açıldı.','Ben de onu diyecektim.','Bas gaza!','Gak! Doğru.','Şoför dediğin böyle olur.','Bunu ezbere biliyorsun.'],
 seri:['Uçuyoruz resmen!','Beşinci vites! Tüylerim havalandı.','Radara dikkat.'],
 yanlis:['Deftere yazdım. Yine soracağım.','Not aldım, kaçamazsın.','Bir tur attık, olsun.','Yanlış sapak. Yazdım.'],
 sure:['Tabelayı kaçırdık! Yazdım.','Uyudun mu? Yazdım deftere.'],
 defter:['Defterden soruyorum:','Bunu az önce kaçırmıştın.','Hadi, şimdi biliyorsun.'],
 geri:['Aferin! Bidonu doldurdum.','Defterden sildim. Yakıt benden.','Öğrendin işte. Al yakıtını.'],
 az:['Yakıt bitiyor, dikkat!','Son damla. Ben kanat çırparım, sen bil.'],
 arac:['Hangisi oralı?','Plakalara iyi bak.','Sağa sola bak.'],
 tabela:['Bu araç nereli?','Plakayı okudun mu?','Önümüzdeki kim?'],
 yaz:['Bu sefer seçenek yok!','Plakayı sen yaz.'],
 yardim:['Şu değil, gördüm.','Bunu ele. Gözüm keskin.'],
 kestirme:['Kestirmeye girdik. Bil bakalım!'],
 vardi:['Geldik! Bagajı sen indir.','Vardık. Ben hiç yorulmadım.','Ne yoldu ama!'],
 kaldi:['Yakıt bitti. Hadi it, ben direksiyondayım.','Kaldık. Ben uçarak giderim, sen?','Bir dahaki sefere bidon alalım.']
};
let kz=null,kzSon=0;
const konus=(l,o={})=>{kz?.soyle(l,o);kzSon=performance.now()};

/* ---- sahne dongusu ---- */
const tuval=$('tuval'),c=tuval.getContext('2d');let D=null,DM=null,oran=1;
const S={t:0,yol:0,hiz:2,hedefHiz:2,gun:.12,gunHedef:.12,bolge:'M',eski:null,gecis:1,evre:'bos',ev:0,p:0,q:null,tur:[],renk:[],plaka:[],isaret:null,kapali:-1,etiket:false,yazilan:'',ucus:null,menuNo:-1,menuIl:[34],menuSoru:false,menuCevap:false,menuIsik:0};
let gorunum='menu',s=null,kosu=0,kalanSure=0,duraklat=false,sinyalSon=0,yolSesi=0,maratonSure=0,sonAn=0;
// Acilis olculeri. Telefonda ustte yol, altta torpido; genis ekranda solda yol, sagda dugmeler.
function menuOlc(W,H){
 const yan=W>=900||W>=560&&H<=520,mw=yan?(W>=900?W-464:W*.46):W,pan=H<=520?70:150,sahne=yan?H-pan:Math.round(Math.max(H*.43,Math.min(H-352,H*.6,W*1.3))),kisa=!yan&&H<640,us=kisa?4:yan&&H>520?34:56;
 const th=Math.min(sahne*(kisa?.29:.24),kisa?(mw-116)/3.5:mw*.235,150),tw=Math.min(kisa?mw-116:mw*(yan?.8:.88),th*3.75),kb=Math.min((sahne-us-th)*(yan?.86:.98),mw*.62,340),hy=Math.round(sahne*.7);
 DM={W,H,hy,kisa,taban:sahne+6,cx:mw*.63,s:Math.min(mw*.44,H*.3),mw,yan,th,tw,ty:us+8+th/2,kb,kx:yan?Math.max(kb*.36,mw*.2):0,aw:Math.min(mw*.44,(sahne-us-th)*.8,300)};
 const m=$('menu').style;m.setProperty('--sahne',sahne+'px');m.setProperty('--boy',kb+'px');m.setProperty('--kx',(yan?DM.kx-kb*.31:10)+'px');m.setProperty('--pan',pan+'px');menuKz?.kok.style.setProperty('--kz-boy',kb+'px');
}
function boyutla(){
 const W=innerWidth,H=tuval.clientHeight||innerHeight;oran=Math.min(2,devicePixelRatio||1);if(tuval.width!==Math.round(W*oran)||tuval.height!==Math.round(H*oran)){tuval.width=Math.round(W*oran);tuval.height=Math.round(H*oran)}
 D=C.duzen(W,H);menuOlc(W,H);
 const k=$('sutunlar'),g=Math.min(W,D.sutun*3*1.06);k.style.cssText='left:'+(W-g)/2+'px;width:'+g+'px;top:'+D.ust+'px;height:'+(D.taban-D.ust)+'px';
 const p=$('pano'),boy=D.yatay?Math.min(92,D.pano*1.05):Math.min(132,D.pano*.86),alan=D.pano;p.style.height=alan+'px';$('tuslar').style.height=(alan+(D.yatay?26:0))+'px';
 p.style.setProperty('--kz-ust',(D.yatay?-boy*.36:-boy*.36)+'px');p.style.setProperty('--bal-ust',(boy*.36+(D.yatay?6:12))+'px');p.style.setProperty('--kz-boy',boy+'px');if(kz)kz.kok.style.setProperty('--kz-boy',boy+'px');
}
addEventListener('resize',boyutla);
const yumusak=p=>p*p*(3-2*p),cikisE=p=>1-(1-p)**3;
function cizAdim(an){
 requestAnimationFrame(cizAdim);let dt=Math.min(.05,(an-sonAn)/1000||0);sonAn=an;if(document.hidden||!D)return;
 if(gorunum==='harita'||gorunum==='kapis'||gorunum==='bitis')return;
 const menude=gorunum==='menu';if(!duraklat){S.t+=dt;S.hiz+=(S.hedefHiz-S.hiz)*Math.min(1,dt*3);S.yol+=S.hiz*dt*(azHareket?.35:1);S.gun+=(S.gunHedef-S.gun)*Math.min(1,dt*.8);if(S.gecis<1)S.gecis=Math.min(1,S.gecis+dt*.8);S.ev+=dt;if(!menude)ilerle(dt)}
 ciz();
}
function ciz(){
 c.setTransform(oran,0,0,oran,0,0);const menude=gorunum==='menu',d=menude?DM:D;
 if(menude){menuCiz(d);return}
 const v=C.manzara(c,d,{t:S.t,yol:S.yol,gun:S.gun,bolge:S.bolge,eski:S.eski,gecis:S.gecis});
 AG?.yoldaCiz(d);soruCiz(d,v);C.pano(c,d,{koyu:v.koyu});sureCiz(d);kuzgoUcus(d);
}
/* ---- acilis sahnesi: onde bir arac, tabelada oyunun adi, torpidoda Kuzgo. Kuzgo ondeki plakayi sorar, sonra soyler. ---- */
const TUR_SN=9,ONDE=[['kamyon',1.14],['dolmus',1.1],['otobus',1.26],['kamyonet',.9],['taksi',.9],['hatch',.86]];
let menuKz=null;
const menuSaat=()=>{const h=new Date().getHours();return h<6||h>=22?.97:h<9?.06:h<16?.3:h<19?.6:.84};
const menuSoz=(t,o)=>menuKz?.soyle(t,o);
function menuAkis(){
 const no=Math.floor(S.t/TUR_SN),u=S.t%TUR_SN,n=S.menuIl[no%S.menuIl.length];
 if(no!==S.menuNo){S.menuNo=no;S.menuSoru=S.menuCevap=false}
 if(!S.menuSoru&&u>(no?1.3:4)){S.menuSoru=true;menuSoz(sec(['Öndeki '+M.kod(n)+'. Nereli?',M.kod(n)+' neresiydi?','Bak, '+M.kod(n)+'! Bildin mi?']))}
 if(!S.menuCevap&&u>7){S.menuCevap=true;menuSoz(M.ad(n)+' tabii.')}
 return{n,no,u};
}
function menuCiz(d){
 const {n,no,u}=menuAkis(),g=S.gun;c.save();c.beginPath();c.rect(0,0,d.W,d.yan?d.H:d.taban+2);c.clip();
 const v=C.manzara(c,d,{t:S.t,yol:S.yol,gun:g,bolge:S.bolge,eski:null,gecis:1,gok:d.yan&&d.H>520?{x:d.mw*.97,y:d.ty+d.th/2+(d.hy-d.ty-d.th/2)*.3,b:d.ty+d.th/2+(d.hy-d.ty-d.th/2)*.22}:{x:d.mw*(d.kisa?.93:.68),y:d.kisa?d.ty+d.th/2+18:29,b:d.ty+d.th/2+(d.hy-d.ty-d.th/2)*.22}});
 // tabela ve demir ayaklar
 const x1=d.mw/2-Math.min(d.mw*.465,d.tw*.62),x2=d.mw-x1,ust=d.ty-d.th*.38,ka=Math.max(6,d.th*.085);c.strokeStyle=v.koyu>.3?'#6d7488':'#8c939f';c.lineWidth=ka;c.beginPath();c.moveTo(x1,d.taban+4);c.lineTo(x1,ust);c.lineTo(x2,ust);c.lineTo(x2,d.taban+4);c.moveTo(x1,ust+d.th*.3);c.lineTo(x2,ust+d.th*.3);c.stroke();
 c.lineWidth=ka*.45;c.beginPath();for(let i=0;i<14;i++){const a=x1+(x2-x1)*i/14;c.moveTo(a,ust+(i%2?d.th*.3:0));c.lineTo(a+(x2-x1)/14,ust+(i%2?0:d.th*.3))}c.stroke();
 C.tabela(c,d.mw/2,d.ty,d.tw,d.th,'PLAKA KAPIŞMASI',{renk:'#0f7a4b',buyuk:.51,alt:'81 il, tek karga'});
 // ondeki arac: ufuktan yaklasir, sonra gazlayip gider
 const gir=no?cikisE(C.kis(u/1.2)):1,cik=C.kis((u-(TUR_SN-.9))/.9),k=azHareket?1:C.ara(.12,1,gir)*(1-.88*cik*cik),y1=d.taban-(d.yan?4:14),[tur,oran]=ONDE[no%ONDE.length],w=Math.min(d.aw,(y1-d.ty-d.th/2-10)/oran)*k,y=d.hy+(y1-d.hy)*k+(azHareket?0:sin(S.t*9)*.9),x=d.cx+(azHareket?0:sin(S.t*.8)*d.aw*.018);
 c.globalAlpha=Math.min(1,k*3);C.arac(c,{x,y,w,tur,renk:no+4,no:no%5,yazi:M.kod(n)+' '+['KZ 081','GK 340','BT 112','SV 706','KG 555'][no%5],fren:v.koyu>.3,isik:S.menuIsik>S.t?'#ffd23f':''});c.globalAlpha=1;
 if(d.yan){C.pano(c,{W:d.W,H:d.H,taban:d.taban,yatay:d.H<=520,ortu:d.kx},{koyu:v.koyu})}
 c.restore();
}
function menuKarga(){
 if(menuKz)return;menuKz=window.Kuzgo.kur($('menuKuzgo'),{boy:200});menuKz.balon.setAttribute('aria-live','off');menuKz.kus.insertAdjacentHTML('beforebegin','<svg class="ortu" viewBox="-80 -28 160 56" aria-hidden="true">'+Array.from({length:22},(_,i)=>{const a=i*Math.PI/11;return'<ellipse cx="'+(Math.cos(a)*66).toFixed(1)+'" cy="'+(sin(a)*20).toFixed(1)+'" rx="9" ry="4.400"/>'}).join('')+'<ellipse rx="66" ry="20"/><g><ellipse rx="54" ry="16.400"/><ellipse rx="36" ry="11"/></g></svg>');
 menuKz.kus.onclick=()=>{ses(sec(['gak','gakSevin','gakMerak']));menuKz.hal('guler');menuSoz(sec(['Gıdıklama!','Gak! Cam kenarı benim.','Bas gaza, bas!','Simit var mı simit?']))};
 $('menuSahne').onclick=()=>{ses('korna');S.menuIsik=S.t+.5;S.menuSoru=S.menuCevap=true;const n=S.menuIl[S.menuNo%S.menuIl.length];menuKz.hal('guler');menuSoz(M.kod(n)+' '+M.ad(n)+'.')};
}
// secenek kolonu merkezleri ve olcekler
const kolon=(d,s,i)=>d.cx+(i-1)*.667*s;
function olcek(d){const e=S.evre,p=S.p;if(e==='gelis')return d.s*C.ara(.2,.74,cikisE(C.kis(S.ev/.55)));if(e==='cikis')return d.s*C.ara(.74,1,p)*(1+S.ev*2.2+S.ev*S.ev*16);return d.s*C.ara(.74,1,p)}
function soruCiz(d,v){
 const q=S.q;if(S.evre==='bos')return;const s=olcek(d);if(S.evre==='cikis'&&s>d.s*4.5)return;
 if(S.evre==='levha'){const k=d.s*(S.ev<1.7?C.ara(.12,.95,cikisE(C.kis(S.ev/1.1))):.95+(S.ev-1.7)*2+(S.ev-1.7)**2*14);if(k>d.s*5)return;C.kopru(c,d,k);C.tabela(c,d.cx,d.hy-.86*k,1.95*k,.66*k,S.levha[0],{renk:'#0f7a4b',alt:S.levha[1]});return}
 if(!q)return;const is=S.isaret,dur=i=>!is?'':q.secenek[i]===q.n?'dogru':is.i===i?'yanlis':'';C.kopru(c,d,s);
 if(q.tur==='arac'){
  C.tabela(c,d.cx,d.hy-.86*s,1.95*s,.64*s,buyut(M.ad(q.n)),{renk:'#0f7a4b',durum:is&&is.dogru?'dogru':'',alt:S.etiket?M.kod(q.n):''});
  q.secenek.forEach((n,i)=>{const x=kolon(d,s,i),kp=S.kapali===i,durum=dur(i),b=C.arac(c,{x,y:d.hy+s,w:.61*s,tur:S.tur[i],renk:S.renk[i],no:S.renk[i],yazi:kp?'?? ?? ???':M.kod(n)+' '+S.plaka[i],fren:!!is&&!is.dogru||kp,solgun:kp?.55:0,isik:durum==='dogru'?'#35e08a':durum==='yanlis'?'#ff5247':''});
   if(S.etiket&&!kp)C.tabela(c,x,d.hy+s-b-.13*s,.62*s,.2*s,M.ad(n),{renk:durum==='dogru'?'#12874f':durum==='yanlis'?'#c62f34':'#14183a',buyuk:.6})});
 }else{
  if(q.tur==='yaz')C.tabela(c,d.cx,d.hy-.86*s,1.95*s,.64*s,buyut(M.ad(q.n)),{renk:'#0f7a4b',alt:'plakası kaç?',durum:is&&is.dogru?'dogru':''});
  else q.secenek.forEach((n,i)=>{const kp=S.kapali===i;C.tabela(c,kolon(d,s,i),d.hy-.84*s,.645*s,.52*s,M.ad(n),{durum:dur(i),solgun:kp?.6:0,egim:kp?.09:0,buyuk:.42,alt:S.etiket?M.kod(n):''})});
  const ks=Math.min(d.s*1.42,(d.taban-d.hy)*.99)*(S.evre==='gelis'?C.ara(.3,.94,cikisE(C.kis(S.ev/.55))):S.evre==='cikis'?1+S.ev*1.2:C.ara(.94,1,S.p));
  const y=S.yazilan,kod=q.tur==='yaz'?(is?M.kod(q.n):(y+'__').slice(0,2)):M.kod(q.n);if(S.evre!=='cikis'||S.ev<.25)C.arac(c,{x:d.cx+(S.evre==='cikis'?S.ev*S.ev*d.W*5:0),y:d.hy+ks,w:.65*ks,tur:S.tur[0],renk:S.renk[0],no:S.renk[0],yazi:kod+' '+S.plaka[0],fren:!!is&&!is.dogru,isik:is?(is.dogru?'#35e08a':'#ff5247'):'',bos:q.tur==='yaz'&&!is&&!y});
 }
}
function sureCiz(d){
 if(!S.q||(S.evre!=='sor'&&S.evre!=='gelis'))return;const o=s.mod==='maraton'?C.kis(maratonSure/300):C.kis(1-S.p),son=s.mod==='maraton'?maratonSure<15:o*S.q.sure<3;
 c.save();c.lineCap='round';c.lineWidth=8;const y=x=>{const t=x/d.W;return d.taban+4-26*2*t*(1-t)*1},cizgi=(a,b,r)=>{c.strokeStyle=r;c.beginPath();for(let i=0;i<=24;i++){const x=C.ara(a,b,i/24);i?c.lineTo(x,y(x)):c.moveTo(x,y(x))}c.stroke()};
 const g=Math.min(d.W,680)-28,a=(d.W-g)/2;cizgi(a,a+g,'#00000055');if(o>.01)cizgi(a,a+g*o,son?'#ff5247':'#ffd23f');c.restore();
}
function kuzgoUcus(d){
 const u=S.ucus;$('panoKuzgo').classList.toggle('ucuyor',!!u&&(u.t<.5||S.evre==='sor'||S.evre==='gelis'));if(!u)return;const x0=Math.max(66,d.W/2-Math.min(d.W,620)/2+66),y0=d.taban+4,s=olcek(d);u.t+=duraklat?0:1/60;
 const hx=kolon(d,s,u.i),hy=S.q?.tur==='arac'?d.hy+s*.62:d.hy-1.02*s,p=C.kis(u.t/.5);if(u.t<.5){const e=yumusak(p);window.Kuzgo.ciz(c,C.ara(x0,hx,e),C.ara(y0,hy,e)-sin(Math.PI*e)*60,74,u.t,{yon:hx>=x0?1:-1})}else if(S.evre==='sor'||S.evre==='gelis')window.Kuzgo.ciz(c,hx,hy,.34*s,u.t,{yon:-1,kanat:u.t<.7?9:1.2});
}
const sin=Math.sin;

/* ---- yolculuk ---- */
const PLK=['KG','BT','HR','ML','EZ','DS','TN','YR','GZ','KL','SV','NR'];
function gorun(ad){
 gorunum=ad;document.body.dataset.gorunum=ad;for(const [id,g] of [['menu','menu'],['yol','yol'],['bitis','bitis'],['harita','harita'],['kapisma','kapis']])$(id).hidden=g!==ad;$('durum').hidden=ad!=='yol';$('kart').hidden=true;$('geri').setAttribute('aria-label',ad==='menu'?'Oyunlara dön':'Menüye dön');window.KuzgunMusic?.setActive(ad==='yol',ad!=='yol');duraklat=false;boyutla();if(ad!=='kapis')document.querySelector('meta[name=theme-color]').content=ad==='bitis'||ad==='harita'?'#fdf3dc':ad==='menu'?C.vakit(S.gun).ust:'#5fb0e6';
}
function sonOynanan(){const p=oku(PORTAL,{});p.recent=['plaka',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='plaka')].slice(0,8);if(!Array.isArray(p.favorites))p.favorites=[];yaz(PORTAL,p)}
function basla(mod,gun){window.HrafelGameSession?.restart();
 sonOynanan();s=M.yeni({tohum:mod==='gun'?'gun:'+gun:tohum(),mod,seviye:mod==='yol'?K.seviye:1,bas:K.konum,bilinen:K.il});if(mod==='gun')s.gun=gun;maratonSure=300;sakla();yolaGir(false);
}
function yolaGir(devam){
 kosu++;gorun('yol');S.q=null;S.isaret=null;S.kapali=-1;S.ucus=null;S.etiket=false;S.yazilan='';$('tuslar').hidden=true;$('gostergeler').hidden=s.mod==='maraton';
 if(!kz)kz=window.Kuzgo.kur($('panoKuzgo'),{boy:120});boyutla();kz.sus();
 const b=M.bolge(s.yol[s.adim]||s.yol[1]);S.bolge=b;S.eski=null;S.gecis=1;S.gun=S.gunHedef=saat();S.hiz=0;S.hedefHiz=hizi();gosterge();
 ses('kontak');yolSesi=1.3;
 if(s.molada){S.evre='bos';molaAc();return}
 const son=M.ad(s.yol.at(-1));S.levha=s.mod==='maraton'?['81 İL MARATONU','5 dakika']:[buyut(son),(s.yol.length-1-s.adim)+' il sonra'];S.evre='levha';S.ev=0;S.p=0;
 $('soruMetni').textContent=s.mod==='maraton'?'81 il maratonu başlıyor.':'Yolculuk '+den(M.ad(s.yol[s.adim]))+' '+e_(son)+'.';
 konus(devam?'Nerede kalmıştık?':AG?AG.selam():s.mod==='maraton'?'81 il, 5 dakika. Uçuyoruz!':s.mod==='gun'?'Bugün herkes bu yolda. '+den(M.ad(s.yol[0]))+' '+e_(son)+'!':den(M.ad(s.yol[0]))+' '+e_(son)+'. '+sec(SOZ.basla),{ses:true});
}
const saat=()=>s.mod==='maraton'?.05+.95*(s.adim/81):.04+.96*(s.adim/(s.yol.length-1)),hizi=()=>s.mod==='maraton'?5:2.4+s.vites*.55;
const YKT='<svg viewBox="0 0 20 28" class="#"><path d="M4 5h7V2.6A1.6 1.6 0 0 1 12.600 1h3A1.600 1.600 0 0 1 17.200 2.600V5.600A4 4 0 0 1 19 9v15a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z"/></svg>';
function gosterge(){
 const y=$('yakit'),top=Math.max(M.SEVIYE[s.seviye].yakit,s.yakit);y.innerHTML=Array.from({length:top},(_,i)=>YKT.replace('#',i<s.yakit?(s.yakit===1?'az':'dolu'):'')).join('');y.setAttribute('aria-label','Yakıt '+s.yakit);
 $('vites').textContent=s.vites;$('puan').textContent=s.mod==='maraton'?s.gecmis.filter(x=>x.dogru).length:say(s.puan);
 const l=s.yol.length-1,o=s.adim/l*100;$('rota').firstChild.style.width=o+'%';$('rota').lastChild.style.left=o+'%';$('adimYazi').textContent=s.mod==='maraton'?s.adim+' / 81':s.adim+' / '+l+' il';
 AG?.gosterge();$('sorSayi').textContent=s.yardim;$('sor').disabled=!s.yardim||S.kapali>=0||!!S.ucus;
}
function sakla(){if(!ARKADAS)yaz(SURER,s&&!s.bitti&&s.mod!=='maraton'?s:null)}
function soruGetir(){
 const q=S.q=M.soru(s),r=M.rng(s.tohum+'|g'+s.no);S.isaret=null;S.etiket=false;S.kapali=-1;S.ucus=null;S.yazilan='';S.p=0;S.ev=0;S.evre='gelis';sinyalSon=0;
 const t=M.karistir(C.TUR,r);S.tur=q.tur==='arac'?t.slice(0,3):[t.find(x=>x!=='otobus')];S.renk=M.karistir([0,1,2,3,4,5,6,7],r).slice(0,3);S.plaka=[0,1,2].map(()=>PLK[Math.floor(r()*PLK.length)]+' '+String(100+Math.floor(r()*899)));
 kalanSure=q.sure;const b=M.bolge(s.mod==='maraton'?q.n:s.yol[s.adim]);if(b!==S.bolge){S.eski=S.bolge;S.bolge=b;S.gecis=0}S.gunHedef=saat();S.hedefHiz=hizi();
 const dug=[...$('sutunlar').children];$('sutunlar').hidden=q.tur==='yaz';dug.forEach((d,i)=>{d.disabled=false;if(q.secenek.length)d.setAttribute('aria-label',(i+1)+': '+(q.tur==='arac'?'plaka '+M.kod(q.secenek[i]):M.ad(q.secenek[i])))});
 $('soruMetni').textContent=q.tur==='arac'?M.ad(q.n)+' plakası hangi araçta?':q.tur==='yaz'?M.ad(q.n)+' plakası kaç? İki rakam yaz.':M.kod(q.n)+' plakası hangi ilin?';
 $('tuslar').hidden=q.tur!=='yaz';$('pano').hidden=q.tur==='yaz';if(q.tur==='yaz')tuslar();
 gosterge();
 if(s.mod!=='maraton'){const ilk=(K.tanidi[q.tur]||0)<2;if(ilk){K.tanidi[q.tur]=(K.tanidi[q.tur]||0)+1;kaydet()}
  if(q.defterden)konus(sec(SOZ.defter)+' '+(q.tur==='tabela'?M.kod(q.n)+' neresi?':M.ad(q.n)+' kaçtı?'),{hal:'dusunur'});else if(q.kestirme)konus(SOZ.kestirme);
  else if(ilk)konus(q.tur==='arac'?M.ad(q.n)+' plakalı araca dokun.':q.tur==='tabela'?'Plakaya bak, doğru ilin tabelasına dokun.':'Plakayı tuşlarla yaz.');
  else if(s.yakit===1&&Math.random()<.5)konus(SOZ.az,{hal:'uzgun'});else if(Math.random()<.4)konus(SOZ[q.tur]);else if(performance.now()-kzSon>2500)kz.sus()}else if(performance.now()-kzSon>2500)kz.sus();
}
function ilerle(dt){
 yolSesi-=dt;if(yolSesi<=0){ses('yol');yolSesi=6.7}
 if(S.evre==='levha'){if(S.ev>1.75&&!S.gecti){S.gecti=true;ses('gecis')}if(S.ev>2.25){S.gecti=false;soruGetir()}return}
 if(S.evre==='gelis'){if(S.ev>=.55){S.evre='sor';S.ev=0}return}
 if(S.evre==='sor'){
  if(s.mod==='maraton'){maratonSure-=dt;S.p=Math.min(1,S.ev/8);$('adimYazi').textContent=s.adim+' / 81 · '+Math.ceil(Math.max(0,maratonSure))+' sn';tik(maratonSure,10,1);if(maratonSure<=0){s={...s,bitti:'sure'};bitir()}return}
  S.p=C.kis(S.ev/S.q.sure);kalanSure=S.q.sure-S.ev;tik(kalanSure,3,.5);if(kalanSure<=0)cevapla(null);return}
 if(S.evre==='dogru'&&S.ev>(s.mod==='maraton'?.22:.55)){S.evre='cikis';S.ev=0;ses('gecis')}
 if(S.evre==='yanlisKisa'&&S.ev>1.15){S.evre='cikis';S.ev=0}
 if(S.evre==='cikis'&&S.ev>.38)sonraki();
}
function tik(kalan,esik,ara){if(kalan<=esik&&kalan>0){const k=Math.ceil(kalan/ara);if(k!==sinyalSon){sinyalSon=k;ses('sinyal')}}}
function sonraki(){
 S.q=null;S.evre='bos';if(s.bitti)return bitir();if(s.molada)return molaAc();soruGetir();
}
function cevapla(sc,i=-1){
 if(!S.q||(S.evre!=='sor'&&!(S.evre==='gelis'&&S.ev>.3)))return;const q=S.q,once=s;let kalan=S.evre==='gelis'?1:1-S.p;if(AG){kalan=Math.round(C.kis(kalan)*100)/100;AG.hamle([0,sc===null?-1:sc,Math.round(kalan*100)])}s=M.cevap(s,sc,kalan);const g=s.gecmis.at(-1);S.isaret={i,dogru:g.dogru};S.etiket=true;S.ucus=null;for(const d of $('sutunlar').children)d.disabled=true;
 if(g.dogru&&!K.il.includes(q.n)){K.il.push(q.n);K.il.sort((a,b)=>a-b);(s.ilk??=[]).push(q.n);kaydet()}
 sakla();gosterge();$('sor').disabled=true;
 if(g.dogru){
  S.evre='dogru';S.ev=0;S.hedefHiz=hizi()+3;ses('dogru');const v=$('vites').parentNode;if(s.vites>once.vites){setTimeout(()=>ses('vites'),180);v.classList.remove('arti');void v.offsetWidth;v.classList.add('arti')}
  const k=$('kazanc');k.textContent=s.mod==='maraton'?'':'+'+say(g.kazanc);k.classList.remove('gor');void k.offsetWidth;k.classList.add('gor');$('soruMetni').textContent='Doğru. '+M.kod(q.n)+' '+M.ad(q.n)+'.';
  if(s.mod!=='maraton'){if(g.defterden)konus(SOZ.geri,{hal:'guler',ses:true});else if(s.vites===5&&once.vites===4)konus(SOZ.seri,{hal:'guler',ses:true});else if(Math.random()<.45)konus(SOZ.dogru,{hal:'guler',ses:Math.random()<.4})}
  $('tuslar').hidden=true;$('pano').hidden=false;return;
 }
 S.hedefHiz=.6;ses(sc===null?'fren':q.tur==='arac'?(['kamyon','otobus'].includes(S.tur[i])?'kamyon':'korna'):'fren');$('tuslar').hidden=true;$('pano').hidden=false;
 if(s.mod==='maraton'){S.evre='yanlisKisa';S.ev=0;$('soruMetni').textContent='Yanlış. '+M.kod(q.n)+' '+M.ad(q.n)+'.';return}
 S.evre='yanlis';S.ev=0;const bu=kosu;setTimeout(()=>{if(bu===kosu&&S.evre==='yanlis')yanlisKart(q,sc)},azHareket?150:700);
}
function harita({renk,cizgi=[],pim=0,yazi=false,canli=[],pim2=0}={}){
 const n=(o,i)=>'<path d="'+o[1]+'" data-n="'+(i+1)+'" fill="'+renk(i+1)+'"'+(canli.includes(i+1)?' class="yeni" style="animation-delay:'+canli.indexOf(i+1)*140+'ms"':'')+'/>';
 let h='<svg class="tr" viewBox="-6 -6 2012 857">'+M.I.map(n).join('');
 if(cizgi.length>1)h+='<path class="rotacizgi" d="M'+cizgi.map(x=>M.I[x-1][2]+' '+M.I[x-1][3]).join('L')+'"/>';
 if(yazi)h+=M.I.map((o,i)=>'<text x="'+o[2]+'" y="'+(o[3]+9)+'"'+(o[4]<26?' style="font-size:20px"':'')+'>'+M.kod(i+1)+'</text>').join('');
 if(pim){const o=M.I[pim-1];h+='<path class="pim" d="M'+o[2]+' '+o[3]+'c-9-26-33-42-33-68a33 33 0 1 1 66 0c0 26-24 42-33 68z"/>'}
 if(pim2){const o=M.I[pim2-1],y=pim2===pim?34:0;h+='<path class="pim iki" d="M'+(o[2]+y)+' '+o[3]+'c-9-26-33-42-33-68a33 33 0 1 1 66 0c0 26-24 42-33 68z"/>'}
 return h+'</svg>';
}
const pl=(n,k='')=>'<span class="pl '+k+'"><b>'+M.kod(n)+'</b></span>',BOS='#e4d8b9';
function yanlisKart(q,sc){
 const k=$('kart'),bu=kosu;ses('defter');const kl=M.komsu(q.n),komsular=kl.slice(0,6).map(x=>M.ad(x)+' '+M.kod(x)).join(', ');
 k.innerHTML='<h2 id="kartBaslik">'+pl(q.n)+M.ad(q.n)+'</h2><p>'+(sc===null?'Süre bitti.':'Sen <b>'+(M.HEP.includes(sc)?M.kod(sc)+' '+M.ad(sc):M.kod(sc)+', böyle bir plaka yok')+'</b> dedin.')+'</p><div class="deniz">'+harita({renk:n=>n===q.n?'#12874f':n===sc?'#e5484d':'#f6ecd2'})+'</div><p>'+M.not(q.n)+'</p><p>'+(kl.length>6?'Bazı komşuları: ':'Komşuları: ')+komsular+'.</p><div class="kz-satir"><img src="/portal/oyun/kuzgo-bas.webp" width="176" height="192" alt="Kuzgo"><p>'+(s.bitti==='kaldi'?sec(SOZ.kaldi):sec(sc===null?SOZ.sure:SOZ.yanlis))+'</p></div><button class="dugme sari" id="kartDevam" type="button">Devam et</button>';
 k.hidden=false;k.scrollTop=0;$('kartDevam').onclick=()=>{if(bu!==kosu)return;ses('dokun');k.hidden=true;S.evre='cikis';S.ev=0;S.hedefHiz=hizi();ses('gecis')};$('kartDevam').focus({preventScroll:true});AG?.say(9,$('kartDevam'),()=>$('kartDevam').click());$('soruMetni').textContent='Yanlış. '+M.kod(q.n)+' '+M.ad(q.n)+'.';
}
$('sutunlar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!S.q)return;const i=+b.dataset.i;if(i===S.kapali)return;cevapla(S.q.secenek[i],i)});
$('sor').onclick=()=>{
 if(!S.q||S.evre!=='sor')return;const y=M.yardim(s);if(!y)return;s=y.s;AG?.hamle([2]);sakla();ses('kanat');if(y.kapat){const i=S.q.secenek.indexOf(y.kapat);S.kapali=i;S.ucus={i,t:0};$('sutunlar').children[i].disabled=true;konus(SOZ.yardim)}gosterge();
};
/* plaka yazma */
function tuslar(){
 const k=$('tuslar');k.innerHTML=[1,2,3,4,5,'sil',6,7,8,9,0,'sor'].map(t=>typeof t==='number'?'<button type="button" data-t="'+t+'">'+t+'</button>':t==='sil'?'<button type="button" class="kucuk" data-t="sil">Sil</button>':'<button type="button" class="kucuk" data-t="sor"'+(s.yardim?'':' disabled')+'>Kuzgo</button>').join('');
 k.onclick=e=>{const b=e.target.closest('button');if(b)tusBas(b.dataset.t)};
}
function tusBas(t){
 if(S.q?.tur!=='yaz'||(S.evre!=='sor'&&S.evre!=='gelis'))return;
 if(t==='sil'){if(S.yazilan.length===1){S.yazilan='';ses('tus')}return}
 if(t==='sor'){if(!s.yardim)return;const y=M.yardim(s);s=y.s;AG?.hamle([2]);sakla();ses('gakMerak');S.yazilan=y.rakam;S.sabit=true;tuslar();return}
 if(S.yazilan.length>1)return;ses('tus');S.yazilan+=t;if(S.yazilan.length===2){const bu=kosu,no=s.no,n=+S.yazilan;setTimeout(()=>{if(bu===kosu&&no===s.no&&S.yazilan.length===2){if(S.evre==='gelis'){S.evre='sor';S.ev=0}cevapla(n)}},160)}
}
/* mola */
const CAY='<svg viewBox="0 0 56 52"><ellipse cx="28" cy="46" rx="21" ry="5" fill="#e6d7ad"/><path d="M17 7h22c0 11-5 12-5 18s6 9 5 19H17c-1-10 5-13 5-19s-5-7-5-18z" fill="#fff" fill-opacity=".65" stroke="#b9c8cf" stroke-width="1.500"/><path d="M18 13h20c-1 7-4 8-4 13s5 9 4 16H18c-1-7 4-11 4-16s-3-6-4-13z" fill="#c4471c"/><path d="M41 4L31 36" stroke="#9aa4ad" stroke-width="2.500" stroke-linecap="round"/></svg>',YOL2='<svg viewBox="0 0 56 52"><path d="M8 48C10 30 26 34 30 24S36 8 48 5" fill="none" stroke="#50525e" stroke-width="11" stroke-linecap="round"/><path d="M8 48C10 30 26 34 30 24S36 8 48 5" fill="none" stroke="#fff" stroke-width="1.800" stroke-dasharray="5 5"/><path d="M9 6l15 0 0 11-15 0z" fill="#ffd23f" stroke="#2c2440" stroke-width="1.800"/><path d="M16 17v9" stroke="#2c2440" stroke-width="2"/><path d="M12 11.500h8m-3-3l3 3-3 3" fill="none" stroke="#2c2440" stroke-width="1.800"/></svg>',SIMIT='<svg viewBox="0 0 56 52"><circle cx="28" cy="27" r="15" fill="none" stroke="#b8651f" stroke-width="11"/><circle cx="28" cy="27" r="15" fill="none" stroke="#d98a38" stroke-width="6"/><g fill="#fff0c4"><ellipse cx="14" cy="22" rx="2.200" ry="1.300"/><ellipse cx="24" cy="12" rx="2.200" ry="1.300"/><ellipse cx="38" cy="16" rx="2.200" ry="1.300"/><ellipse cx="43" cy="29" rx="2.200" ry="1.300"/><ellipse cx="34" cy="41" rx="2.200" ry="1.300"/><ellipse cx="18" cy="38" rx="2.200" ry="1.300"/><ellipse cx="31" cy="11" rx="2.200" ry="1.300"/><ellipse cx="13" cy="31" rx="2.200" ry="1.300"/></g></svg>';
function molaAc(){
 const k=$('kart'),il=s.yol[s.adim],bu=kosu,dolu=s.yakit>=M.DEPO,gecen=s.yol.slice(0,s.adim+1);S.hedefHiz=0;kz?.sus();
 k.innerHTML='<h2 id="kartBaslik">Mola: '+M.ad(il)+'</h2><div class="deniz">'+harita({renk:n=>s.bilinen.includes(n)?RENK[M.bolge(n)]:'#f6ecd2',cizgi:gecen,pim:il})+'</div><p>'+e_(M.ad(s.yol.at(-1)))+' '+(s.yol.length-1-s.adim)+' il kaldı. Ne yapalım?</p><div class="molalar"><button type="button" data-m="cay"'+(dolu?' disabled':'')+'>'+CAY+'<span><b>Çay iç</b><span>'+(dolu?'Depo zaten dolu':'1 yakıt kazan')+'</span></span></button><button type="button" data-m="simit">'+SIMIT+'<span><b>Kuzgo\'ya simit ver</b><span>Bir kez daha yardım eder</span></span></button><button type="button" data-m="kestirme">'+YOL2+'<span><b>Kuzgo\'nun kestirmesi</b><span>Seçeneksiz tek soru. Bilirsen 3 kat puan ve kısa yol, bilemezsen 1 yakıt gider.</span></span></button></div>';
 k.hidden=false;k.scrollTop=0;k.focus({preventScroll:true});AG?.say(14,$('kartBaslik'),()=>k.querySelector('[data-m='+(dolu?'simit':'cay')+']').click());ses('fren');setTimeout(()=>{if(bu===kosu&&s.molada)ses('gakMerak')},500);
 k.onclick=e=>{const b=e.target.closest('[data-m]');if(!b||bu!==kosu||!s.molada)return;k.onclick=null;AG?.hamle([1,['cay','simit','kestirme'].indexOf(b.dataset.m)]);s=M.mola(s,b.dataset.m);sakla();ses({cay:'cay',simit:'simit',kestirme:'gakSevin'}[b.dataset.m]);k.hidden=true;gosterge();setTimeout(()=>{if(bu===kosu){ses('kontak');yolSesi=1.3;soruGetir()}},azHareket?50:650)};
}
/* ---- varis ---- */
let paylasim='',kartVeri=null;
const YILDIZ='<svg viewBox="0 0 24 24" class="#"><path d="M12 1.800l3.100 6.500 7.100.900-5.200 4.900 1.300 7.100L12 17.800l-6.300 3.400L7 14.100 1.800 9.200l7.100-.900z"/></svg>';
function bitir(){
 if(AG)return AG.bitir();
 const o=M.ozet(s),b=$('bitis'),mar=s.mod==='maraton',gun=s.mod==='gun',ilkler=s.ilk||[],bu=++kosu;yaz(SURER,null);let rekor=false,tekrar=false;
 if(mar){rekor=o.dogru>K.maraton&&K.maraton>0;K.maraton=Math.max(K.maraton,o.dogru)}
 else{if(gun){tekrar=!!K.gun[s.gun];if(!tekrar)K.gun[s.gun]={p:s.puan,d:o.dogru,v:o.vardi?1:0}}else{K.yolculuk++;K.konum=s.yol[s.adim]||K.konum}if(!tekrar&&s.puan>K.rekor){rekor=K.rekor>0;K.rekor=s.puan}}
 kaydet();gorun('bitis');const bas=s.yol[0],son=s.yol[s.adim],varis=s.yol.at(-1),yanlis=s.gecmis.filter(x=>!x.dogru),gecen=mar?[]:s.yol.slice(0,s.adim+1),renkli=s.bilinen;
 const h=mar?(o.dogru===81?'81 ilin hepsi!':o.dogru+' il bildin'):o.vardi?e_(M.ad(varis))+' vardın!':M.ad(son)+' yolunda kaldın';
 const seri=gun?gunSeri():0;
 b.innerHTML='<h2 tabindex="-1" id="bitisBaslik">'+h+'</h2>'+(mar?'':'<div class="yildizlar" role="img" aria-label="'+o.yildiz+' yıldız">'+[1,2,3].map(i=>YILDIZ.replace('#',i<=o.yildiz?'dolu':'')).join('')+'</div>')+'<div class="deniz">'+harita({renk:n=>renkli.includes(n)?RENK[M.bolge(n)]:'#f6ecd2',cizgi:gecen,pim:mar?0:son,canli:azHareket||mar?[]:renkli})+'</div><div class="buyukpuan" id="sonPuan">'+(mar?o.dogru+' / 81':'0')+'</div>'+(rekor?'<p class="rozet">Yeni rekorun</p>':'')+
 '<p>'+(ilkler.length?'<b>'+ilkler.length+' yeni il</b> haritana girdi. ':'')+'Haritanda '+K.il.length+' il var.'+(mar?' En iyin '+K.maraton+'.':K.rekor?' Rekorun '+say(K.rekor)+'.':'')+(gun?(tekrar?' Günün ilk sonucu geçerli.':seri>1?' '+seri+' gün üst üste!':''):'')+'</p>'+(gun&&hedef&&cagriGun?'<p class="rozet">'+(s.puan>hedef?'Arkadaşını geçtin: '+say(hedef):'Arkadaşının puanı: '+say(hedef))+'</p>':'')+'<div id="bitisKuzgo"></div>'+
 '<button class="dugme sari iri" id="yine" type="button"><span>'+(mar||!o.vardi&&!gun?'Tekrar oyna':gun?'Serbest yola çık':'Yola devam et')+'</span></button><div class="ikili"><button class="dugme yesil" id="paylas" type="button">Paylaş</button><button class="dugme mavi" id="menuye" type="button">Menü</button></div>'+
 (yanlis.length?'<section class="liste"><h3>Bir daha bak</h3>'+[...new Map(yanlis.map(x=>[x.n,x])).values()].map(x=>'<div>'+pl(x.n,'kucuk')+'<span>'+M.ad(x.n)+'<small>'+(x.secim===null?'Süre bitti':'Sen '+M.kod(x.secim)+(M.HEP.includes(x.secim)?' '+M.ad(x.secim):'')+' dedin')+(s.gecmis.some(y=>y.n===x.n&&y.dogru)?', sonra bildin':'')+'</small></span></div>').join('')+'</section>':'<p>Hiç yanlışın yok.</p>');
 window.Kuzgo.kur($('bitisKuzgo'),{boy:104}).soyle(sec(mar?['81 il, tek nefes!','Benzin bitti, dil dolaştı.']:o.vardi?SOZ.vardi:SOZ.kaldi),{hal:o.vardi||mar?'guler':'uzgun'});b.scrollTop=0;$('bitisBaslik').focus({preventScroll:true});
 if(!mar){const t0=performance.now(),hx=$('sonPuan');(function a(t){if(bu!==kosu)return;const p=C.kis((t-t0)/(azHareket?1:1100));hx.textContent=say(s.puan*cikisE(p));if(p<1)requestAnimationFrame(a)})(t0)}
 ses(o.vardi||mar?'kazan':'kaybet');if(!azHareket&&!mar)renkli.forEach((_,i)=>setTimeout(()=>bu===kosu&&ses('damga'),1500+i*140));
 const tarih=gun?s.gun:null;paylasim=mar?'Plaka Kapışması, 81 il maratonu: '+o.dogru+' il bildim. Sen kaç bilirsin? '+YAYIN:'Plaka Kapışması'+(gun?', günün yolu '+tarih.split('-').reverse().join('.'):'')+': '+den(M.ad(bas))+' '+e_(M.ad(varis))+', '+say(s.puan)+' puan. '+(o.vardi?'Vardım.':'Yolda kaldım.')+' Sen geçebilir misin? '+YAYIN+(gun?'?gun='+tarih+'#hedef='+s.puan:'');
 kartVeri={bas,son,varis,gecen,renkli,mar,gun,puan:s.puan,dogru:o.dogru,vardi:o.vardi,yildiz:o.yildiz};
 $('yine').onclick=()=>{ses('dokun');basla(mar?'maraton':'yol')};$('menuye').onclick=()=>{ses('dokun');menu()};$('paylas').onclick=paylas;
}
function paylasKart(k){
 const t=document.createElement('canvas');t.width=1080;t.height=1080;const c=t.getContext('2d');c.fillStyle='#fdf3dc';c.fillRect(0,0,1080,1080);c.fillStyle='#0f7a4b';C.yk(c,60,60,960,190,26);c.fill();c.strokeStyle='#fff';c.lineWidth=6;C.yk(c,74,74,932,162,18);c.stroke();c.fillStyle='#fff';c.textAlign='center';c.font='700 104px '+C.YAZI;c.fillText(k.mar?'81 İL MARATONU':buyut(M.ad(k.varis)),540,192,880);
 c.fillStyle='#cfe6ee';C.yk(c,40,290,1000,470,30);c.fill();c.save();c.translate(65,315);c.scale(.475,.475);for(let i=0;i<81;i++){const p=new Path2D(M.I[i][1]);c.fillStyle=k.renkli.includes(i+1)?RENK[M.bolge(i+1)]:'#f6ecd2';c.fill(p);c.strokeStyle='#fdf3dc';c.lineWidth=4;c.stroke(p)}
 if(k.gecen.length>1){c.strokeStyle='#2c2440';c.lineWidth=10;c.lineCap='round';c.setLineDash([2,20]);c.beginPath();k.gecen.forEach((n,i)=>c[i?'lineTo':'moveTo'](M.I[n-1][2],M.I[n-1][3]));c.stroke()}c.restore();
 c.fillStyle='#2c2440';c.font="400 118px 'Paytone One',sans-serif";c.fillText(k.mar?k.dogru+' / 81':say(k.puan),540,900);c.font='600 38px Rubik,sans-serif';c.fillText(k.mar?'il bildim, sen kaç bilirsin?':k.vardi?den(M.ad(k.bas))+' yola çıktım, vardım.':M.ad(k.son)+' yolunda kaldım.',540,962);c.fillStyle='#6a5f73';c.font='600 32px Rubik,sans-serif';c.fillText('Plaka Kapışması · kuzgungames.com.tr',540,1032);return t;
}
async function paylas(e){
 const d=e.currentTarget;let dosya=null;try{const t=paylasKart(kartVeri),b=await new Promise(r=>t.toBlob(r,'image/png'));dosya=new File([b],'plaka-kapismasi.png',{type:'image/png'})}catch{}
 try{if(dosya&&navigator.canShare?.({files:[dosya]}))await navigator.share({text:paylasim,files:[dosya]});else if(navigator.share)await navigator.share({text:paylasim});else throw 0}catch(h){if(h?.name==='AbortError')return;try{await navigator.clipboard.writeText(paylasim);d.textContent='Kopyalandı'}catch{d.textContent='Paylaşılamadı'}setTimeout(()=>d.textContent='Paylaş',2000)}
}
/* ---- menu ---- */
const karis=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[l[i],l[k]]=[l[k],l[i]]}return l};
const yarim=()=>{const y=oku(SURER,null);return M.gecerli(y)&&!y.bitti?y:null};
function seviyeYaz(){$('seviyeAd').textContent=M.SEVIYE[K.seviye].ad;$('seviye').setAttribute('aria-label','Zorluk: '+M.SEVIYE[K.seviye].ad+'. Değiştirmek için dokun')}
function selam(y){
 const n=K.il.length,sira=M.komsu(K.konum).find(x=>!K.il.includes(x));
 if(y)return sec(['Nerede kaldın? Motor sıcak.','Yolun ortasında bıraktın beni!','Hadi, '+M.ad(y.yol.at(-1))+' bekliyor.']);if(cagriGun)return'Arkadaşın meydan okuyor!';if(!n)return sec(['Atla, Türkiye turuna çıkıyoruz!','Plakaları bil, ben yolu bilirim.']);if(n===81)return'81 il bitti. Maratona ne dersin?';
 return sec([n+' il cepte, '+(81-n)+' il kaldı.','Cam kenarı benim, haberin olsun.',...(gunSeri()>1?[gunSeri()+' gün üst üste, helal!']:[]),...(sira?['Sırada '+M.ad(sira)+' var.']:[])]);
}
function menu(){
 kosu++;s=null;S.q=null;S.evre='bos';S.t=0;S.hiz=S.hedefHiz=2.6;S.gun=S.gunHedef=menuSaat();S.bolge=M.bolge(K.konum);S.eski=null;S.gecis=1;menuKarga();gorun('menu');$('menu').scrollTop=$('torpido').scrollTop=0;
 S.menuNo=-1;S.menuIsik=0;S.menuIl=[K.konum,...karis(M.HEP.filter(n=>n!==K.konum&&!K.il.includes(n))),...karis(K.il.filter(n=>n!==K.konum))].slice(0,24);
 const y=yarim(),g=K.gun[gunu()],sr=gunSeri(),n=K.il.length;menuKz.hal();menuSoz(selam(y));
 $('baslaYazi').textContent=y?'Yola devam et':'Yola çık';$('baslaAlt').textContent=y?e_(M.ad(y.yol.at(-1)))+' '+(y.yol.length-1-y.adim)+' il kaldı':den(M.ad(K.konum))+' başla';$('seviye').hidden=!!y;$('yeniYol').hidden=!y;seviyeYaz();
 $('gunAlt').textContent=g?(g.p!==undefined?'Bugün '+say(g.p):'Bugün '+g.eski+'/10'):sr>1?sr+' gün üst üste':'Herkese aynı';$('marAlt').textContent=K.maraton?'Rekor '+K.maraton+'/81':'81 il, 5 dakika';
 $('hedefNot').hidden=!cagriGun;if(cagriGun)$('hedefNot').textContent=hedef?'Arkadaşın günün yolunda '+say(hedef)+' puan yaptı. Geçebilir misin?':'Arkadaşın seni '+cagriGun.split('-').reverse().join('.')+' yoluna çağırdı.';
 const son=RUTBE.find(r=>r[0]>n);$('ilSayi').textContent=n+' / 81 il';$('rutbe').textContent=rutbe(n);$('ilCizgi').style.setProperty('--o',n/81*100+'%');$('sonraki').textContent=son?son[1]+' için '+(son[0]-n)+'\u00a0il':'Türkiye senden sorulur';$('haritaAc').setAttribute('aria-label','Haritanı aç. '+n+' / 81 il, '+rutbe(n));
 $('menuHarita').innerHTML=harita({renk:x=>K.il.includes(x)?RENK[M.bolge(x)]:'#f6ecd2',pim:K.konum});
}
function surdur(){const y=oku(SURER,null);if(!M.gecerli(y))return menu();s=y;sonOynanan();yolaGir(true)}
$('basla').onclick=()=>{ses('dokun');yarim()?surdur():basla('yol')};
$('seviye').onclick=()=>{K.seviye=(K.seviye+1)%3;kaydet();ses('vites');seviyeYaz();menuKz.hal(K.seviye===2?'guler':'');menuSoz(['Acemi: süre bol, yakıt bol.','Şoför: süre kısalır.','Kaptan mı? Kemeri sıkı tak!'][K.seviye])};
$('yeniYol').onclick=()=>{ses('dokun');pencere('<h2>Yeni yolculuk</h2><p>'+den(M.ad(K.konum))+' başlarsın, yarım kalan yol silinir. Zorluğu seç:</p>'+M.SEVIYE.map((v,i)=>'<button class="dugme '+(i===K.seviye?'sari':'beyaz')+'" type="button" data-sv="'+i+'">'+v.ad+'</button>').join('')+'<button class="duz" type="button" id="pVaz">Vazgeç</button>');$('pVaz').onclick=()=>{ses('dokun');kapat()};for(const b of $('pencere').querySelectorAll('[data-sv]'))b.onclick=()=>{K.seviye=+b.dataset.sv;kaydet();kapat();ses('dokun');basla('yol')}};
$('gunluk').onclick=()=>{ses('dokun');basla('gun',gunu())};$('maraton').onclick=()=>{ses('dokun');basla('maraton')};
/* ---- harita sayfasi ---- */
let secili=0;
function haritaAc(){
 kosu++;gorun('harita');secili=K.konum;const h=$('harita');
 h.innerHTML='<h2>Haritan</h2><p>'+(K.il.length===81?'81 ilin hepsini bildin.':(81-K.il.length)+' il kaldı. Bir ile dokun, istersen oradan yola çık.')+'</p><div class="kaydir" tabindex="0" role="region" aria-label="Türkiye haritası, yana kaydırılabilir">'+harita({renk:n=>K.il.includes(n)?RENK[M.bolge(n)]:BOS,yazi:true})+'</div><section class="bilgi" id="bilgi" aria-live="polite"></section><section class="bolgeler">'+Object.entries(C.BOLGE).map(([k,b])=>{const l=M.HEP.filter(n=>M.bolge(n)===k),v=l.filter(n=>K.il.includes(n)).length;return '<div><span>'+b.ad+'</span><i style="--o:'+v/l.length*100+'%;--r:'+RENK[k]+'"></i><span>'+v+' / '+l.length+'</span></div>'}).join('')+'</section><section class="garaj">'+M.HEP.map(n=>'<button type="button" data-n="'+n+'" class="'+(K.il.includes(n)?'var':'')+'" style="--r:'+RENK[M.bolge(n)]+'"><b>'+M.kod(n)+'</b>'+M.ad(n)+'</button>').join('')+'</section>';
 h.onclick=e=>{const b=e.target.closest('[data-n]');if(b){ses('dokun');ilSec(+b.dataset.n,b.tagName==='BUTTON')}};h.scrollTop=0;ilSec(secili);const k=h.querySelector('.kaydir');k.scrollLeft=M.I[secili-1][2]/2000*k.scrollWidth-k.clientWidth/2;
}
function ilSec(n,git){
 secili=n;const h=$('harita');h.querySelector('.secili')?.classList.remove('secili');const p=h.querySelector('path[data-n="'+n+'"]');p.classList.add('secili');p.parentNode.insertBefore(p,p.parentNode.querySelector('text'));
 $('bilgi').innerHTML='<h3>'+pl(n)+M.ad(n)+'</h3><p>'+M.not(n)+'</p><p>Komşuları: '+M.komsu(n).map(x=>M.ad(x)+' '+M.kod(x)).join(', ')+'.</p><button class="dugme sari" type="button" id="burdan">'+den(M.ad(n))+' yola çık</button>';$('burdan').onclick=()=>{K.konum=n;kaydet();ses('dokun');basla('yol')};if(git)$('bilgi').scrollIntoView({block:'center',behavior:azHareket?'auto':'smooth'});
}
$('haritaAc').onclick=()=>{ses('dokun');haritaAc()};
/* ---- iki kisi ---- */
let W=null;
function kapisAc(){window.HrafelGameSession?.restart();kosu++;gorun('kapis');sonOynanan();W={t:tohum(),no:0,p:[0,0],kilit:[false,false],bekle:true};const k=$('kapisma'),taraf=(i,ad)=>'<section class="taraf '+(i?'b':'a')+'" data-t="'+i+'"><header><b>'+ad+'</b><span></span><div class="noktalar" role="img" aria-label="0 puan">'+'<i></i>'.repeat(7)+'</div></header><div class="dortlu"></div></section>';
 k.innerHTML=taraf(1,'Mavi')+'<div class="orta-soru" id="ortaSoru"></div>'+taraf(0,'Kırmızı');
 k.onpointerdown=e=>{const b=e.target.closest('.dortlu button');if(b){e.preventDefault();kapisBas(+b.closest('.taraf').dataset.t,+b.dataset.i)}};k.onclick=e=>{if(e.detail===0){const b=e.target.closest('.dortlu button');if(b)kapisBas(+b.closest('.taraf').dataset.t,+b.dataset.i)}};
 $('ortaSoru').innerHTML='<img src="/portal/oyun/kuzgo-bas.webp" width="176" height="192" alt="Kuzgo">';let n=3;const bu=kosu,yaziT=x=>{for(const h of document.querySelectorAll('.taraf header span'))h.textContent=x};document.querySelectorAll('.taraf .dortlu').forEach(d=>d.innerHTML='');yaziT('Hazır ol');ses('gak');setTimeout(()=>{if(bu===kosu){yaziT('');kapisSor()}},azHareket?500:1500);
}
function kapisSor(){
 const q=W.q=M.kapisSorusu(W.t,W.no),cift=W.no%5===4;W.deger=cift?2:1;if(cift)ses('gakSevin');W.kilit=[false,false];W.bekle=false;const kod=q.tur==='plaka';$('ortaSoru').innerHTML=q.tur==='il'?'<span class="tab ters">'+M.ad(q.n)+'</span><span class="tab">'+M.ad(q.n)+'</span>':pl(q.n,'ters')+pl(q.n);$('ortaSoru').insertAdjacentHTML('beforeend','<span class="hakem"><img src="/portal/oyun/kuzgo-bas.webp" width="176" height="192" alt="Kuzgo">'+(cift?'<b>2 puan!</b>':'')+'</span>');
 if(q.tur==='il')$('ortaSoru').style.flexDirection='column';else $('ortaSoru').style.flexDirection='';
 // soru il adiysa secenekler kod, soru plakaysa secenekler il adi
 document.querySelectorAll('.taraf').forEach(t=>{t.classList.remove('kilit');t.querySelector('header span').textContent=(q.tur==='il'?'Plakası kaç?':'Neresi?')+(cift?' 2 puan!':'');const d=t.querySelector('.dortlu');d.className='dortlu'+(kod?'':' kod');d.innerHTML=q.secenek.map((n,i)=>'<button type="button" data-i="'+i+'">'+(kod?M.ad(n):M.kod(n))+'</button>').join('')});
}
function kapisBas(t,i){
 if(!W||W.bekle||W.kilit[t])return;const q=W.q,n=q.secenek[i],T=document.querySelector('.taraf[data-t="'+t+'"]'),bu=kosu;ses('kapis');
 if(n!==q.n){W.kilit[t]=true;T.classList.add('kilit');T.querySelectorAll('.dortlu button')[i].classList.add('yanlis');T.querySelector('header span').textContent='Kilitlendin';if(W.kilit[1-t]){W.bekle=true;ses('gakKiz');document.querySelectorAll('.taraf').forEach(x=>x.querySelectorAll('.dortlu button')[q.secenek.indexOf(q.n)].classList.add('dogru'));setTimeout(()=>bu===kosu&&(W.no++,kapisSor()),2000)}return}
 W.bekle=true;W.p[t]=Math.min(7,W.p[t]+W.deger);ses('dogru');T.querySelectorAll('.dortlu button')[i].classList.add('dogru');T.querySelector('header span').textContent='Bildin!';const nk=T.querySelector('.noktalar');nk.setAttribute('aria-label',W.p[t]+' puan');[...nk.children].forEach((x,j)=>x.classList.toggle('dolu',j<W.p[t]));
 setTimeout(()=>{if(bu!==kosu)return;if(W.p[t]>=7){ses('kazan');const ad=t?'Mavi':'Kırmızı';pencere('<h2>'+ad+' kazandı!</h2><div class="kz-satir"><img src="/portal/oyun/kuzgo-bas.webp" width="176" height="192" alt="Kuzgo"><p>'+W.p[t]+' - '+W.p[1-t]+'. '+sec(['Rövanş isteyen var mı?','Ben hakemim, itiraz yok.','Kaybeden çay ısmarlar.'])+'</p></div><button class="dugme sari" id="rovans" type="button">Rövanş</button><button class="dugme beyaz" id="kMenu" type="button">Menü</button>');$('rovans').onclick=()=>{kapat();kapisAc()};$('kMenu').onclick=()=>{kapat();menu()}}else{W.no++;kapisSor()}},900);
}
$('kapis').onclick=()=>{ses('dokun');kapisAc()};
/* ---- pencere, klavye ---- */
let donus=null;
function pencere(h){donus=document.activeElement;$('pencere').innerHTML=h;$('perde').hidden=false;$('pencere').focus()}
function kapat(){$('perde').hidden=true;donus?.focus?.({preventScroll:true})}
$('perde').addEventListener('click',e=>{if(e.target===$('perde')&&!$('rovans'))kapat()});
$('nasil').onclick=()=>{ses('dokun');pencere('<h2>Nasıl oynanır?</h2><ol><li>Tabelada il adı varsa o ilin plakasını taşıyan araca dokun.</li><li>Önünde tek araç varsa plakasına bak, doğru ilin tabelasına dokun.</li><li>Üst üste bildikçe vites artar, puan katlanır.</li><li>Yanlışta yakıt azalır. Kuzgo o ili yazar, sonra yine sorar. Bilirsen yakıt geri gelir.</li><li>Takılırsan Kuzgo\'ya sor, yanlış birini kapatır.</li></ol><button class="dugme sari" id="tamam" type="button">Anladım</button>');$('tamam').onclick=()=>{ses('dokun');kapat()}};
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;if(!$('perde').hidden){if(e.key==='Escape'&&!$('rovans'))kapat();return}
 if(gorunum==='yol'&&$('kart').hidden){if(S.q?.tur==='yaz'){if(/^\d$/.test(e.key))tusBas(e.key);else if(e.key==='Backspace')tusBas('sil');return}if(/^[123]$/.test(e.key)){const b=$('sutunlar').children[e.key-1];if(!b.disabled)b.click()}else if(e.key.toLowerCase()==='k'&&!$('sor').disabled)$('sor').click()}
 else if(gorunum==='kapis'&&!e.repeat){const a='qwas'.indexOf(e.key.toLowerCase()),b='opkl'.indexOf(e.key.toLowerCase());if(a>=0)kapisBas(1,a);else if(b>=0)kapisBas(0,b)}
});
$('geri').addEventListener('click',e=>{if(ARKADAS){e.preventDefault();ses('dokun');AG?.cikis();return}if(gorunum==='menu')return;e.preventDefault();ses('dokun');window.Ses?.sustur?.();if(!$('perde').hidden)kapat();sakla();menu()});
document.addEventListener('visibilitychange',()=>{const an=performance.now();if(ARKADAS&&!document.hidden&&S.evre==='sor')S.ev+=Math.max(0,(an-sonAn)/1000);sonAn=an;if(!document.hidden)yolSesi=.4});
function kalp(){const v=oku(PORTAL,{}).favorites?.includes?.('plaka')===true;$('fav').setAttribute('aria-pressed',String(v));$('fav').textContent=v?'Favorilerden çıkar':'Favorilere ekle'}
$('fav').onclick=()=>{const p=oku(PORTAL,{}),f=Array.isArray(p.favorites)?p.favorites:[];p.favorites=f.includes('plaka')?f.filter(x=>x!=='plaka'):[...f,'plaka'];if(!Array.isArray(p.recent))p.recent=[];yaz(PORTAL,p);ses('dokun');kalp()};kalp();
$('kodlar').innerHTML=M.HEP.map(n=>'<li><b>'+M.kod(n)+'</b>'+M.ad(n)+'</li>').join('');
document.fonts?.load?.("700 40px 'Barlow Condensed'",'KAPIŞMASI 81').catch(()=>{});
if(ARKADAS){document.body.classList.add('ag');kz=window.Kuzgo.kur($('panoKuzgo'),{boy:120});S.evre='bos';S.hiz=S.hedefHiz=2.6;S.gun=S.gunHedef=.04;gorun('yol');const e=document.createElement('script');e.src='/plaka-oyunu/arkadas.js?v=1';e.onload=()=>{AG=window.PlakaArkadas({M,S,C,$,ses,sec,say,konus,harita,pl,gorun,yolaGir,pencere,kapat,YILDIZ,RENK,e_,cikisE,azHareket,durum:()=>s,durumYap:x=>{s=x},kosu:()=>kosu,kosuArt:()=>++kosu,duraklatYap:x=>{duraklat=x}})};document.head.append(e)}else menu();
requestAnimationFrame(cizAdim);
window.__plaka={S,durum:()=>s,M,K,D:()=>D,ciz,basla,cevapla};

// Optional analytics uses the actual game state; no game rules or stored records changed.
if(!ARKADAS)window.HrafelGameSession?.watch(()=>({phase:(gorunum==='bitis'||(gorunum==='kapis'&&W?.p.some(n=>n>=7))?'result':gorunum==='yol'||gorunum==='kapis'?(duraklat||!$('perde').hidden?'pause':'play'):'menu'),mode:gorunum==='kapis'?'duo':s?.mod==='gun'?'daily':s?.mod==='maraton'?'marathon':'standard',active:gorunum==='kapis'?!!W&&!W.bekle:S.evre==='sor',stage:gorunum==='kapis'?(W?.no??0)+1:(s?.adim??0)+1,turnBased:true}));
})();
