/* Plaka Kapismasi, arkadasla online. Yalniz /online/ icinde (?ko=1) yuklenir.
   Iki oyuncu ayni yolculugu ayni anda surer: kurallar motor.js, goruntu cizim.js ve oyun.js, hepsi asil oyunun kendisi.
   Sunucu yalniz hamle listesini tutar; iki ekran da listeyi motordan gecirip ayni sonucu bulur.
   Hamle: [0, il ya da -1, kalan sure %] cevap · [1, 0 cay 1 simit 2 kestirme] mola · [2] Kuzgo'ya sor · [9] yol bitti. */
'use strict';
window.PlakaArkadas=A=>{
const {M,S,C,$,ses,sec,say,konus,harita,pl,YILDIZ,RENK,e_}=A,YUZ=['🦊','🐺','🐼','🦉','🐯','🐸'],MOLA=['cay','simit','kestirme'];
const html=t=>String(t).replace(/[&<>"]/g,x=>'&#'+x.charCodeAt(0)+';'),yolla=m=>parent.postMessage(m,location.origin);
let oda=null,tohum='',temel=null,liste=[],onay=0,rs=null,rn=-1,son=0,yon=0,gecen=null,sonGecis=-1e9,sayfa='',bitisAn=0,bekleyen=0,kopuk=false;
const ben=()=>oda.players[oda.seat]||{},rakip=()=>oda.players[1-oda.seat]||{},adi=()=>rakip().name||'Arkadaşın',yuz=p=>YUZ[p.icon]||YUZ[0];
/* ---- hamlelerden yolculuk ---- */
function oynat(l){
 let z={...temel};
 for(const [t,a,b] of l)if(t===0)z=M.cevap(z,a<0?null:a,b/100);else if(t===1)z=M.mola(z,MOLA[a]);else if(t===2)z=M.yardim(z)?.s||z;
 return z;
}
const bittiMi=l=>l.at(-1)?.[0]===9;
/* ---- sunucuya gonderme: sira numarasiyla, onay gelene kadar yeniden ---- */
function hamle(h){liste.push(h);yolla({op:'hamle',rev:liste.length-1,h})}
setInterval(()=>{if(!oda||kopuk||oda.phase!=='play')return;if(onay<liste.length&&Date.now()-bekleyen>2200){bekleyen=Date.now();for(let i=onay;i<Math.min(liste.length,onay+6);i++)yolla({op:'hamle',rev:i,h:liste[i]})}},500);
/* ---- odadan gelen ---- */
function geldi(o){
 const d=o.data;kopuk=false;oda=o;if(!d?.tohum)return;
 const yeni=d.tohum!==tohum;
 if(yeni){tohum=d.tohum;temel=M.yeni({tohum:'ag:'+tohum,mod:'gun'});rs=null;rn=-1;yon=0;gecen=null;sonGecis=-1e9;sayfa='';liste=d.ben.slice();onay=liste.length;A.kosuArt()}
 if(d.ben.length>onay){onay=d.ben.length;bekleyen=Date.now()}
 const uzak=d.ben.length>liste.length;if(uzak)liste=d.ben.slice();
 bitisAn=d.kalan==null?0:performance.now()+d.kalan;
 const once=rs,degisti=d.rakip.length!==rn;if(degisti){rn=d.rakip.length;rs=oynat(d.rakip)}
 if(yeni||uzak){
  A.durumYap(oynat(liste));
  if(bittiMi(liste)||o.phase==='done'){if(!A.durum().bitti)A.durumYap({...A.durum(),bitti:'sure'});sayfaAc()}
  else if(yeni){A.kapat();gorunum(false);A.yolaGir(liste.length>0)}
 }else if(o.phase==='done'&&sayfa!=='sonuc'){
  // sure doldu ya da ikimiz de bitirdik: sonuc iki tarafta da sunucudaki listeden hesaplanir
  const z=oynat(d.ben);A.durumYap(z.bitti?z:{...z,bitti:'sure'});A.kosuArt();sayfaAc()
 }else if(sayfa)sayfaYaz();
 if(degisti&&once&&!sayfa)olay(once);
 gosterge();
}
addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent)return;
 if(e.data.oda)geldi(e.data.oda);else if(e.data.stop){kopuk=true;gosterge()}
});
/* ---- rakip yolda ---- */
const kzBos=()=>S.evre!=='yanlis'&&$('kart').hidden;
function olay(once){
 if(bittiMi(oda.data.rakip)){if(rs.bitti==='vardi'){ses('gakKiz');konus(adi()+' vardı! '+kalan()+' saniyen var.',{hal:'dusunur'})}else if(kzBos())konus(adi()+' yakıtsız kaldı. '+kalan()+' saniyen var, topla puanları!',{hal:'guler',ses:true});return}
 if(!kzBos())return;
 if(rs.yakit<once.yakit)konus(rs.yakit===1?adi()+' son yakıtında!':adi()+' yanlış saptı.',{hal:'guler'});
 else if(rs.vites===5&&once.vites<5)konus(adi()+' beşinci viteste!',{hal:'dusunur'});
}
function gecisBak(){
 const s=A.durum();if(!s||!rs||sayfa)return;const f=Math.sign(rs.adim-s.adim);
 if(!f||f===yon)return;const an=performance.now();if(an-sonGecis<4200)return;
 yon=f;sonGecis=an;gecen={yon:f,t:0,an};ses(f>0?'korna':'gecis');if(kzBos())konus(f>0?[adi()+' seni solladı!',adi()+' öne geçti, gaza bas!']:[adi()+' arkada kaldı!','Solladık! El salla.'],{hal:f>0?'uzgun':'guler'});
}
// Rakibin arabasi sol seritten gecer. Tabela ve seceneklerin arkasinda kalir, dokunmayi engellemez.
function yoldaCiz(d){
 gecisBak();if(!gecen)return;const c=$('tuval').getContext('2d'),an=performance.now(),p=(an-gecen.an)/1500;if(p>=1){gecen=null;return}
 const u=gecen.yon>0?p:1-p,k=Math.pow(1-u,1.7),olc=.07+k*1.15,y=d.hy+(d.taban-d.hy)*(.03+k*1.25),x=d.cx-d.s*(.05+k*1.08),w=d.s*.66*olc;
 c.save();c.globalAlpha=Math.min(1,(1-Math.abs(u-.5)*2)*6);const b=C.arac(c,{x,y,w,tur:'hatch',renk:oda.seat?0:1,no:1,yazi:'34 '+rakip().name.toLocaleUpperCase('tr-TR').replace(/[^A-ZÇĞİÖŞÜ0-9]/g,'').slice(0,5),fren:gecen.yon<0});
 C.tabela(c,x,y-b-w*.17,w*1.05,w*.26,rakip().name,{renk:'#1d4fb8',buyuk:.6});c.restore();
}
const kalan=()=>bitisAn?Math.max(0,Math.ceil((bitisAn-performance.now())/1000)):0;
/* ---- ust gosterge: iki puan, iki isaret, tek yol ---- */
function gosterge(){
 const s=A.durum();if(!oda||!s)return;const d=$('durum');
 if(!$('rkPuan')){d.insertAdjacentHTML('beforeend','<span class="rk"><b id="rkPuan"></b><small id="rkAd"></small></span>');$('rota').lastChild.insertAdjacentHTML('beforebegin','<u id="rkNokta"></u>')}
 const r=rs||temel,l=temel.yol.length-1,n=$('rkNokta');$('rkPuan').textContent=say(r.puan);$('rkAd').textContent=rakip().away?'Koptu':r.bitti&&oda.data.rakip.length?(r.bitti==='vardi'?'Vardı':'Kaldı'):adi();n.textContent=yuz(rakip());n.style.left=r.adim/l*100+'%';
 d.classList.toggle('koptu',!!rakip().away);
 $('adimYazi').textContent=kopuk?'Bağlanıyor…':!bittiMi(liste)&&bitisAn?kalan()+' sn kaldı':s.adim+' / '+l+' il';d.classList.toggle('sure',!kopuk&&!!bitisAn&&!bittiMi(liste));
}
setInterval(()=>{
 if(!oda)return;if(bitisAn&&oda.phase==='play'){if(sayfa)sayacYaz();else gosterge();if(kalan()<=0&&bittiMi(liste)&&performance.now()-bitisAn<30000)yolla({op:'sure'})}
},1000);
/* ---- kartlar kendiliginden ilerler: karsi taraf beklemesin ---- */
function geriSay(sn,yer,is){
 const bu=A.kosu(),k=$('kart'),e=document.createElement('small');e.className='ag-say';yer.append(e);let n=sn;
 (function t(){if(bu!==A.kosu()||k.hidden||!e.isConnected)return;if(n<=0)return is();e.textContent=n--;setTimeout(t,1000)})();
}
/* ---- varis sayfasi: once bekleme, sonra karsilastirma ---- */
function gorunum(bitti){yolla({op:'gorunum',bitis:bitti})}
// bilgi karti acikken sohbet dugmeleri kartin ustunden cekilir
new MutationObserver(()=>yolla({op:'kart',acik:!$('kart').hidden})).observe($('kart'),{attributes:true,attributeFilter:['hidden']});
function bitir(){A.kosuArt();hamle([9]);sayfaAc()}
function sayfaAc(){
 const d=oda.phase==='done';if(sayfa===(d?'sonuc':'bekle'))return sayfaYaz();sayfa=d?'sonuc':'bekle';gorunum(true);$('kart').hidden=true;A.kapat();if(document.body.dataset.gorunum!=='bitis')A.gorun('bitis');
 d?sonucKur():bekleKur();
}
const durumYazi=(z,l)=>z.bitti==='vardi'?'Vardı':z.bitti==='kaldi'?'Yakıtı bitti':bittiMi(l)?'Bitirdi':'Süresi doldu';
const yildiz=z=>{const n=M.ozet(z).yildiz;return'<div class="yildizlar" role="img" aria-label="'+n+' yıldız">'+[1,2,3].map(i=>YILDIZ.replace('#',i<=n?'dolu':'')).join('')+'</div>'};
function bekleKur(){
 const s=A.durum(),b=$('bitis'),vardi=s.bitti==='vardi',son=s.yol[s.adim];
 b.innerHTML='<h2 tabindex="-1" id="bitisBaslik">'+(vardi?e_(M.ad(s.yol.at(-1)))+' vardın!':M.ad(son)+' yolunda kaldın')+'</h2>'+yildiz(s)+'<div class="buyukpuan" id="sonPuan">'+say(s.puan)+'</div><div class="ag-yolda" id="agYolda"></div><div class="deniz" id="agHarita"></div><div id="bitisKuzgo"></div><p id="agSayac" role="status"></p>';
 window.Kuzgo.kur($('bitisKuzgo'),{boy:104}).soyle(vardi?[adi()+' hâlâ yolda. Çayı demledim.','Biz geldik. Bakalım '+adi()+' ne yapacak?']:['Biz ittik, '+adi()+' sürüyor.'],{hal:vardi?'guler':'uzgun'});
 b.scrollTop=0;$('bitisBaslik').focus({preventScroll:true});ses(vardi?'damga':'kaybet');sayfaYaz();
}
function sayacYaz(){const e=$('agSayac');if(e)e.textContent=rakip().away?adi()+' bağlantısını kaybetti, geri dönmesi bekleniyor.':kalan()?adi()+' için '+kalan()+' saniye kaldı.':'Sonuç hazırlanıyor…'}
function sayfaYaz(){
 const s=A.durum(),r=rs||temel,l=temel.yol.length-1;
 if(sayfa==='bekle'){
  $('agYolda').innerHTML='<i>'+yuz(rakip())+'</i><b>'+html(adi())+'</b><span>'+r.adim+' / '+l+' il</span><em>'+say(r.puan)+'</em>';
  $('agHarita').innerHTML=harita({renk:n=>s.bilinen.includes(n)?RENK[M.bolge(n)]:'#f6ecd2',cizgi:temel.yol,pim:s.yol[s.adim],pim2:r.yol[r.adim]});sayacYaz()
 }else if(sayfa==='sonuc'){
  const b=$('agYine'),m=ben(),k=rakip();if(b){b.disabled=m.vote==='again';b.firstChild.textContent=m.vote==='again'?'Rövanş istedin':k.vote==='again'?'Rövanşı kabul et':'Rövanş'}
  $('agIstek').textContent=m.vote==='again'?adi()+' bekleniyor…':k.vote==='again'?adi()+' rövanş istiyor!':'';
  const f=$('agDost');f.hidden=!!oda.friends;f.disabled=!!m.request;f.textContent=m.request?'İstek gitti':k.request?'Arkadaşlığı kabul et':'Arkadaş ekle'
 }
}
const kartI=(p,z,l,kazandi,benMi)=>{const o=M.ozet(z);return'<div class="ag-kart'+(kazandi?' kazanan':'')+'"><i>'+yuz(p)+'</i><b>'+(benMi?'Sen':html(p.name||'Arkadaşın'))+'</b><strong>'+say(z.puan)+'</strong>'+yildiz(z)+'<small>'+o.dogru+' doğru, '+o.yanlis+' yanlış</small><small>'+durumYazi(z,l)+'</small></div>'};
function sonucKur(){
 const d=oda.data,x=A.durum(),y=rs||temel,fark=x.puan-y.puan,b=$('bitis'),ilk=z=>{const m=new Map();for(const g of z.gecmis)if(!g.defterden&&!m.has(g.n))m.set(g.n,g.dogru);return m},bx=ilk(x),by=ilk(y);
 const isaret=(m,n)=>!m.has(n)?'<u class="yok">–</u>':m.get(n)?'<u class="var">✓</u>':'<u class="hata">✗</u>';
 b.innerHTML='<h2 tabindex="-1" id="bitisBaslik">'+(fark>0?'Kazandın!':fark<0?html(adi())+' kazandı':'Berabere!')+'</h2><div class="ag-kartlar">'+kartI(ben(),x,d.ben,fark>0,true)+kartI(rakip(),y,d.rakip,fark<0,false)+'</div><p class="rozet" id="agIstek" role="status"></p><button class="dugme sari iri" id="agYine" type="button"><span>Rövanş</span></button><div class="ikili"><button class="dugme yesil" id="agDost" type="button">Arkadaş ekle</button><button class="dugme mavi" id="agCik" type="button">Odadan çık</button></div><div id="bitisKuzgo"></div><div class="deniz">'+harita({renk:n=>x.bilinen.includes(n)?RENK[M.bolge(n)]:'#f6ecd2',cizgi:temel.yol,pim:x.yol[x.adim],pim2:y.yol[y.adim]})+'</div><section class="liste ag-liste"><h3>Yol boyunca</h3><div class="bas"><span></span><u>Sen</u><u>'+yuz(rakip())+'</u></div>'+temel.yol.slice(1).filter(n=>bx.has(n)||by.has(n)).map(n=>'<div>'+pl(n,'kucuk')+'<span>'+M.ad(n)+'</span>'+isaret(bx,n)+isaret(by,n)+'</div>').join('')+'</section>';
 window.Kuzgo.kur($('bitisKuzgo'),{boy:104}).soyle(fark>0?['Direksiyon sende, belli!','Bu yolların kaptanı sensin.']:fark<0?['Rövanş iste, yolu ezberledim.','Kaybeden çay ısmarlar.']:['Hakem de şaşırdı. Bir daha!'],{hal:fark<0?'uzgun':'guler'});
 b.scrollTop=0;$('bitisBaslik').focus({preventScroll:true});ses(fark<0?'kaybet':'kazan');
 $('agYine').onclick=()=>{ses('dokun');yolla({op:'again'});$('agYine').disabled=true};$('agDost').onclick=()=>{ses('dokun');yolla({op:'friend'})};$('agCik').onclick=()=>{ses('dokun');yolla({op:'leave'})};sayfaYaz();
}
function cikis(){
 if(sayfa==='sonuc'){yolla({op:'leave'});return}
 if(!$('perde').hidden){A.kapat();return}
 A.pencere('<h2>Yarıştan çıkılsın mı?</h2><p>Oda '+html(adi())+' için de kapanır.</p><button class="dugme sari" type="button" id="agKal">Yola devam et</button><button class="dugme beyaz" type="button" id="agGit">Odadan çık</button>');
 $('agKal').onclick=()=>{ses('dokun');A.kapat()};$('agGit').onclick=()=>yolla({op:'leave'});
}
const selam=()=>{const y=temel.yol;return sec(['Yol aynı, direksiyon iki. Puanı çok olan kazanır!',adi()+' yan şeritte. Hedef '+M.ad(y.at(-1))+'!'])};
yolla({op:'screen'});
window.__arkadas={oda:()=>oda,rakip:()=>rs,gecir:y=>{gecen={yon:y,an:performance.now()}},liste:()=>liste,onay:()=>onay,sayfa:()=>sayfa,kalan};
return{hamle,gosterge,bitir,yoldaCiz,cikis,selam,say:geriSay};
};
