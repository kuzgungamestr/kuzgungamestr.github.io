/* Gunun Nobeti: ziyaretci ureten ve karari denetleyen motor. Ekrandan bagimsiz. */
(function(kok,kur){const m=kur();if(typeof module==='object')module.exports=m;else kok.NobetMotor=m})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
function zar(t){let a=t>>>0;return()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
const KADIN=['Elif','Selin','Buse','Derya','Melis','İrem','Seda','Nisa','Lale','Sibel','Duru','Azra','Ceren','Gizem','Pınar','Zehra','Esra','Hülya','Nurten','Şule','Ayşe','Fatma','Gülay','Tuğba'];
const ERKEK=['Mert','Emir','Onur','Kaan','Berk','Eren','Tolga','Baran','Efe','Umut','Kemal','Can','Hasan','Yusuf','Serkan','Murat','Orhan','Cemal','Burak','Volkan','Rıza','Tarık','İlker','Sinan'];
// Benzer soyadlari: dikkatsiz bakan karistirir.
const SOYAD=[['Demir','Demirci'],['Yılmaz','Yılmazer'],['Kaya','Kayalı'],['Aydın','Aydınlı'],['Çelik','Çelikkol'],['Koç','Koçak'],['Arslan','Aslan'],['Şahin','Şahinoğlu'],['Doğan','Doğanay'],['Kurt','Kurtuluş'],['Polat','Bolat'],['Tekin','Teker'],['Güneş','Güner'],['Işık','Işıklı'],['Özer','Özel'],['Acar','Acaröz'],['Bulut','Buldu'],['Yıldız','Yıldırım'],['Ekin','Ekinci'],['Toprak','Topak'],['Uçar','Uçan'],['Genç','Gençer'],['Taş','Taşkın'],['Akın','Akıncı']];
const BLOK=['A','B','C'],AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
/* Kusur turleri ve her birinin talimattaki cumlesi */
const TUR={
 defter:{kural:'Defterde adı olmayan giremez.',kisa:'Defter'},
 ad:{kural:'Kimlikteki ad ile fişteki ad harfi harfine aynı olacak.',kisa:'Ad'},
 sure:{kural:'Kimliğin tarihi geçmiş olmayacak.',kisa:'Tarih'},
 daire:{kural:'Fişteki daire defterdekiyle aynı olacak.',kisa:'Daire'},
 foto:{kural:'Yüz, kimlikteki fotoğrafla aynı olacak.',kisa:'Fotoğraf'},
 saat:{kural:'Defterdeki saat aralığının dışında gelen giremez.',kisa:'Saat'},
 plaka:{kural:'Arabanın plakası fişteki plakayla aynı olacak.',kisa:'Plaka'},
 kart:{kural:'Kayıp kartla gelen giremez.',kisa:'Kart no'},
 kapali:{kural:'blok bu gece kapalı. Oraya yalnız görevli girer.',kisa:'Kapalı blok'}
};
const SIRA=Object.keys(TUR);
/* Meslek yolu: her nobet yeni bir sey ogretir. ms: ziyaretci basina saniye */
const NOBET=[
 {ad:'İlk gece',tur:['defter','sure'],adet:5,sn:26},
 {ad:'Harfi harfine',tur:['defter','ad','sure'],adet:6,sn:24},
 {ad:'Hangi daire?',tur:['defter','ad','daire'],adet:6,sn:23},
 {ad:'Yüzünü göreyim',tur:['foto','sure','daire'],adet:7,sn:22},
 {ad:'Saat kaç?',tur:['saat','defter','daire','foto'],adet:7,sn:22},
 {ad:'Farlar geldi',tur:['plaka','ad','saat','sure'],adet:7,sn:21},
 {ad:'Kayıp kartlar',tur:['kart','foto','daire','defter'],adet:8,sn:21},
 {ad:'Telefon çalıyor',tur:['kapali','saat','ad','sure','plaka'],adet:8,sn:21},
 {ad:'Yağmurlu gece',tur:['foto','plaka','kart','daire','saat'],adet:8,sn:19},
 {ad:'Bayram kalabalığı',tur:['defter','ad','sure','daire','kart','kapali'],adet:9,sn:18},
 {ad:'Denetim var',tur:['ad','sure','foto','saat','plaka','kart','daire'],adet:9,sn:17},
 {ad:'Uzun gece',tur:SIRA,adet:10,sn:16}
];
const gun=(s,n=0)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const tarihYaz=s=>{const [y,a,g]=s.split('-');return g+'.'+a+'.'+y},tarihSoz=s=>{const [y,a,g]=s.split('-');return +g+' '+AY[a-1]+' '+y};
const saatYaz=d=>{d=((d%1440)+1440)%1440;return String(Math.floor(d/60)).padStart(2,'0')+':'+String(d%60).padStart(2,'0')};
/* yuz: numaralarla anlatilir, cizimi ekranda yapilir */
function yuz(r,kadin){const s=n=>Math.floor(r()*n);return {k:kadin?1:0,ten:s(4),sekil:s(3),sac:s(kadin?7:6),renk:s(5),kas:s(3),burun:s(3),agiz:s(3),biyik:kadin?0:[0,0,1,2,3][s(5)],gozluk:r()<.22?1:0,giysi:s(6)}}
function baskaYuz(r,y){const b=yuz(r,!!y.k),s=n=>Math.floor(r()*n);b.ten=y.ten;b.renk=r()<.5?y.renk:b.renk;b.giysi=y.giysi;b.sac=(y.sac+1+s(y.k?5:4))%(y.k?7:6);b.sekil=(y.sekil+1+s(2))%3;b.burun=(y.burun+1+s(2))%3;if(!y.k&&r()<.6)b.biyik=(y.biyik+1+s(3))%4;return b}
/* ---- nobet kur ---- */
function kur({tohum,tarih,tur,adet,sn}){
 const r=zar(tohum),s=n=>Math.floor(r()*n),sec=a=>a[s(a.length)],karis=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=s(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const kapali=tur.includes('kapali')?sec(BLOK):null,kapaliDan=kapali?Math.floor(adet/2):0; // telefon bu ziyaretciden once calar
 const kartNo=()=>'K-'+(100+s(900)),kayip=tur.includes('kart')?(()=>{const a=new Set();while(a.size<3)a.add(kartNo());return [...a]})():[];
 // kusurlu ve kusursuz sirasi: yaridan biraz fazlasi kusurlu, ust uste en cok uc ayni karar
 const kusurSay=Math.round(adet*(.5+r()*.12));let plan;do{plan=karis([...Array(kusurSay).fill(1),...Array(adet-kusurSay).fill(0)])}while(plan.some((v,i)=>i>2&&v===plan[i-1]&&v===plan[i-2]&&v===plan[i-3])||(adet<7&&plan[0]));
 let torba=[];const kusurSec=i=>{const uy=k=>k!=='kapali'||i>=kapaliDan;if(!torba.some(uy))torba=[...torba,...karis(tur)];const j=torba.findIndex(uy);return torba.splice(j,1)[0]};
 let saat=21*60+s(4)*10;const adlar=new Set(),L=[];
 const kisi=()=>{let k,a,so,i;do{k=r()<.48;a=sec(k?KADIN:ERKEK);i=s(SOYAD.length);so=s(2);}while(adlar.has(a+i));adlar.add(a+i);return {kadin:k,on:a,ad:a+' '+SOYAD[i][so],benzer:a+' '+SOYAD[i][1-so]}};
 const daire=b=>(b||sec(BLOK))+'-'+(1+s(40));
 const plaka=()=>['06','34','35','07','16','42'][s(6)]+' '+[0,0,0].map(()=>'ABCDEFGHJKLMNPRSTUVYZ'[s(21)]).join('').slice(0,2+s(2))+' '+(100+s(899));
 for(let i=0;i<adet;i++){
  saat+=8+s(5)*4+s(3)*9;const K=plan[i]?kusurSec(i):null,p=kisi(),y=yuz(r,p.kadin);
  let is=K==='kapali'?sec(['misafir','kurye']):sec(['misafir','misafir','kurye','gorevli']);
  const acik=kapali&&i>=kapaliDan;let blok=sec(BLOK);if(K==='kapali')blok=kapali;else if(acik&&blok===kapali){if(r()<.55)is='gorevli';else blok=sec(BLOK.filter(b=>b!==kapali))}
  const d=daire(blok),bas=saat-(10+s(9)*10),bit=saat+(20+s(9)*10),yuv=x=>Math.round(x/10)*10;let aralik=[yuv(bas),yuv(bit)];if(aralik[0]>saat)aralik[0]-=10;if(aralik[1]<saat)aralik[1]+=10;
  const gecer=gun(tarih,r()<.14?0:20+s(2400)),kart=(()=>{let k;do k=kartNo();while(kayip.includes(k));return k})();
  const arabali=tur.includes('plaka')&&(K==='plaka'||r()<.4),pl=arabali?plaka():null;
  const z={i,is,saat,yuz:y,kadin:p.kadin,kusur:K,kimlik:{ad:p.ad,gecer,yuz:y},fis:{ad:p.ad,daire:d,kart,plaka:pl},plaka:pl,defter:[],hedef:0};
  let defAd=p.ad,defDaire=d,durum='';
  if(K==='sure')z.kimlik.gecer=gun(tarih,-(1+s(r()<.5?20:400)));
  else if(K==='ad'){if(r()<.5)z.kimlik.ad=p.benzer;else{z.fis.ad=p.benzer;defAd=p.benzer}}
  else if(K==='daire'){const [b,n]=d.split('-');let x;do x=r()<.4?sec(BLOK)+'-'+n:b+'-'+(r()<.5&&+n>9?n.split('').reverse().join('').replace(/^0/,'1'):1+s(40));while(x===d||+x.split('-')[1]>49);if(acik&&(x[0]===kapali)&&is!=='gorevli')x=b+'-'+(+n%40+1);defDaire=x}
  else if(K==='saat'){if(r()<.5)aralik=[yuv(saat)+20+s(4)*10,yuv(saat)+110+s(4)*10];else aralik=[yuv(saat)-140-s(4)*10,yuv(saat)-10-s(3)*10]}
  else if(K==='foto')z.kimlik.yuz=baskaYuz(r,y);
  else if(K==='plaka'){const c=pl.split('');let q,e;do{q=c.length-1-s(3);e=String((+c[q]+1+s(8))%10)}while(e===c[q]||q===c.length-3&&e==='0');c[q]=e;if(r()<.4){const w=pl.split(' ');const m=w[2][0]+w[2][2]+w[2][1];if(m!==w[2]){z.plaka=w[0]+' '+w[1]+' '+m}else z.plaka=c.join('')}else z.plaka=c.join('')}
  else if(K==='kart')z.fis.kart=sec(kayip);
  // kayip karta benzeyen saglam kart
  if(K!=='kart'&&kayip.length&&r()<.35){const k=sec(kayip);let q;do q=k.slice(0,4)+s(10);while(kayip.includes(q));z.fis.kart=q}
  // defter: hedef satir ve benzer adlar
  const sat=[];if(K!=='defter')sat.push({ad:defAd,daire:defDaire,saat:aralik,hedef:true});
  if(K==='defter'||r()<.45&&K!=='ad')sat.push({ad:K==='defter'||defAd===p.ad?p.benzer:p.ad,daire:r()<.5?d:daire(),saat:[aralik[0]-s(3)*10,aralik[1]+s(3)*10]});
  while(sat.length<4){const q=kisi();const a=yuv(saat)-60+s(9)*10;sat.push({ad:q.ad,daire:daire(),saat:[a,a+60+s(9)*10]})}
  sat.sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));z.hedef=sat.findIndex(q=>q.hedef);z.defter=sat.map(({ad,daire,saat})=>({ad,daire,saat}));
  L.push(z);
 }
 // Kuzgo: her nobette belli sayida yanilir, oyuncu sayiyi bilir
 const yanlis=adet<7?1:2,yan=new Set(karis(L.map((_,i)=>i)).slice(0,yanlis));
 L.forEach((z,i)=>{const dogru=!yan.has(i);z.kuzgo={dogru,tur:dogru?z.kusur:z.kusur?null:sec(tur.filter(k=>k!=='kapali'&&(k!=='plaka'||z.plaka)))}});
 return {tarih,tur,adet,sn,sure:adet*sn,ziyaretci:L,kapali,kapaliDan,kayip,yanlis};
}
/* Bagimsiz denetim: talimata gore kusurlari belgelerden yeniden bulur. */
function denetle(N,z){
 const k=[],h=z.defter.find(q=>q.ad===z.fis.ad),T=N.tur.includes.bind(N.tur);
 if(T('sure')&&z.kimlik.gecer<N.tarih)k.push('sure');
 if(z.kimlik.ad!==z.fis.ad)k.push('ad');
 if(!h)k.push('defter');
 if(h){if(h.daire!==z.fis.daire)k.push('daire');if(z.saat<h.saat[0]||z.saat>h.saat[1])k.push('saat')}
 if(JSON.stringify(z.kimlik.yuz)!==JSON.stringify(z.yuz))k.push('foto');
 if(z.plaka!==z.fis.plaka)k.push('plaka');
 if(N.kayip.includes(z.fis.kart))k.push('kart');
 if(N.kapali&&z.i>=N.kapaliDan&&z.fis.daire[0]===N.kapali&&z.is!=='gorevli')k.push('kapali');
 return k;
}
/* Hangi alana dokunmak dogru sayilir */
function dogruAlan(z,alan){
 const h='d'+z.hedef,A={sure:['gecer'],ad:['kad','fad',h+'ad'],defter:['kad','fad','dad'],daire:['daire',h+'daire'],saat:['saat',h+'saat'],foto:['foto','yuz'],plaka:['fplaka','plaka'],kart:['kart'],kapali:['daire',h+'daire','is']}[z.kusur]||[];
 return A.includes(alan)||z.kusur==='defter'&&/^d\dad$/.test(alan);
}
/* Karar: kabul ya da ret + gosterilen alan. kalan: sure cubugunda kalan oran */
function karar(z,kabul,alan,hiz=0){
 const dogru=kabul?!z.kusur:!!z.kusur,yer=!kabul&&dogru&&dogruAlan(z,alan);
 return {dogru,yer,puan:!dogru?0:kabul?100+Math.round(50*hiz):yer?120+Math.round(50*hiz):60};
}
const gunTohumu=g=>{let h=2166136261;for(const c of 'nobet-'+g){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
function gunluk(g){const r=zar(gunTohumu(g)^77),d=(new Date(g+'T12:00:00Z').getUTCDay()+6)%7,n=4+Math.floor((d+1)/2.4);const t=['sure','ad','defter','daire','foto','saat','plaka','kart','kapali'];const sabit=[t.splice(Math.floor(r()*4),1)[0]];while(sabit.length<n)sabit.push(t.splice(Math.floor(r()*t.length),1)[0]);return kur({tohum:gunTohumu(g),tarih:g,tur:SIRA.filter(x=>sabit.includes(x)),adet:8,sn:22})}
const meslek=(i,tohum,tarih)=>kur({...NOBET[i],tohum,tarih});
const yildiz=(d,adet,ihtar)=>ihtar>=3?0:d===adet?3:d>=adet-1?2:d>=Math.ceil(adet*.6)?1:0;
return {TUR,SIRA,NOBET,zar,kur,denetle,dogruAlan,karar,gunluk,gunTohumu,meslek,yildiz,gun,tarihYaz,tarihSoz,saatYaz};
});
