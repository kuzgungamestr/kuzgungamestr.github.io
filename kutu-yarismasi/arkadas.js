/* Kutu Kapismasi, arkadasla online. Yalniz /online/ icinde (?ko=1) yuklenir.
   Iki oyuncunun onunde ayni 20 kutu ve ayni Kuzgo var, kararlar ayri. Ekran asil oyunun kendisi (oyun.js).
   Kurallar sunucuda yurur: buraya yalniz oyuncunun kendi actigi kutular gelir, kapali kutularin ici gelmez. */
'use strict';
window.KutuArkadas=A=>{
const {K,$,ses,say,say2,sec,konus,no}=A,YUZ=['🦊','🐺','🐼','🦉','🐯','🐸'];
const html=t=>String(t).replace(/[&<>"]/g,x=>'&#'+x.charCodeAt(0)+';'),yolla=m=>parent.postMessage(m,location.origin);
let oda=null,el='',g=null,sira=0,bek=null,kopuk=false,bitisAn=0,sayfa='',rk=null,soylenecek=null;
const ben=()=>oda.players[oda.seat]||{},rakip=()=>oda.players[1-oda.seat]||{},adi=()=>rakip().name||'Arkadaşın',yuz=p=>YUZ[p.icon]||YUZ[0];
const kalan=s=>{const git=new Set(s.acilan.map(i=>s.kutular[i]));return K.DEGERLER.filter(d=>!git.has(d))};
/* ---- hamle: sunucu kabul edince yeni durumla doner, onay gelmezse yeniden gider ---- */
const AD={karar:al=>({h:al?'al':'devam'}),son:d=>({h:d?'degistir':'tut'})};
function hamle(ad,x){const m=AD[ad]?AD[ad](x):{h:ad,n:x};return new Promise(r=>{bek={...m,rev:sira,r,an:0};gonder()})}
function gonder(){if(!bek||kopuk)return;bek.an=Date.now();yolla({op:'hamle',h:bek.h,n:bek.n,rev:bek.rev})}
setInterval(()=>{if(bek&&!kopuk&&Date.now()-bek.an>2200)gonder()},400);
const coz=x=>{const b=bek;bek=null;b?.r(x)};
/* ---- odadan gelen ---- */
function geldi(o){
 const d=o.data;if(!d?.g)return;
 const geri=kopuk;kopuk=false;const yeni=o.code+'/'+o.round!==el,once=rk;oda=o;g=d.g;rk=d.rakip;
 bitisAn=d.kalan==null?0:performance.now()+d.kalan;
 if(yeni){
  el=o.code+'/'+o.round;sira=o.rev;coz(null);sayfa='';soylenecek=null;A.kosuArt();A.serbest();A.kapat();A.durumYap(g);A.isaretYap(isaretOku());
  if(g.sonuc||o.phase==='done'){sayfaAc();return}
  gorunum(false);basla();gosterge();return
 }
 if(o.rev>sira){sira=o.rev;if(bek)coz(g);else if(!sayfa){A.durumYap(g);kaldigiYer()}}
 else if(geri&&bek)gonder();
 const s=A.durum();
 // sure doldu: elimdeki kutu sunucuda acildi
 if(o.phase==='done'&&!sayfa&&g.sonuc?.tur==='sure'){coz(null);A.kosuArt();A.serbest();A.durumYap(g);sayfaAc();return}
 if(sayfa)sayfaAc();else if(s.evre!=='bitti'){olay(once);gosterge()}
}
addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent)return;
 if(e.data.oda)geldi(e.data.oda);else if(e.data.stop){kopuk=true;gosterge()}
});
/* ---- baslangic ve kaldigi yer ---- */
function basla(){
 const s=A.durum();if(!$('agSerit'))$('saha').insertAdjacentHTML('afterbegin','<div class="ag-serit" id="agSerit"><span id="agBen"><b>Sen</b><i class="noktalar"></i></span><span id="agO" role="status"><b></b><i class="noktalar"></i></span></div>');
 if(s.evre!=='sec'){kaldigiYer(true);return}
 A.sahaKur();konus('Bir kutu seç, senin olsun. '+adi()+' de aynı kutulara bakıyor.');ses('gak');if(!A.tanidi())A.nasil();
}
function kaldigiYer(ilk){
 const s=A.durum();A.kosuArt();A.serbest();A.sahaKur();
 if(s.evre==='teklif')A.teklifGoster(true);else if(s.evre==='son')A.sonGoster();else konus(ilk?'Nerede kalmıştık?':s.evre==='sec'?'Bir kutu seç, senin olsun.':'Devam edelim.')
}
const isaretOku=()=>{try{const x=JSON.parse(sessionStorage.getItem('ko.kutu'));return x?.el===el?x.i:{}}catch{return {}}};
const sakla=i=>{try{sessionStorage.setItem('ko.kutu',JSON.stringify({el,i}))}catch{}};
/* ---- ustteki iki serit ---- */
const sn=()=>bitisAn?Math.max(0,Math.ceil((bitisAn-performance.now())/1000)):0,saat=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const bitti=()=>rk?.evre==='bitti';
function noktalar(e,tur,evre){const h=K.TURLAR.map((_,i)=>'<u class="'+(evre==='bitti'||evre==='son'||i<tur?'gecti':i===tur&&evre!=='sec'?'simdi':'')+'"></u>').join('');if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}
function gosterge(){
 const s=A.durum(),o=$('agO');if(!s||!o||!oda)return;
 noktalar($('agBen').lastChild,s.tur,s.evre);noktalar(o.lastChild,rk.tur,rk.evre);
 o.firstChild.textContent=yuz(rakip())+' '+adi();o.classList.toggle('koptu',!!rakip().away);o.classList.toggle('bitti',bitti());
 const y=kopuk?'Bağlanıyor…':bitti()?'Bitirdi'+(bitisAn?' · '+saat(sn()):''):rakip().away?'Koptu, bekleniyor':'';
 o.dataset.y=y;$('agSerit').classList.toggle('uyari',!!bitisAn&&sn()<=30&&!kopuk);o.setAttribute('aria-label',adi()+', '+(y||rk.acilan+' kutu açtı'))
}
setInterval(()=>{
 if(!oda||oda.phase!=='play')return;
 if(sayfa){sayac();if(bitisAn&&sn()<=0)yolla({op:'sure'})}else if(bitisAn)gosterge();
 if(soylenecek&&!sayfa&&bosMu()){const x=soylenecek;soylenecek=null;if(Date.now()-x.an<9000)konus(x.yazi,x.hal)}
},1000);
/* ---- Kuzgo rakipten haber verir, yalniz oyuncu kutu secerken ---- */
const bosMu=()=>{const s=A.durum();return !A.mesgul()&&(s.evre==='ac'||s.evre==='sec')&&$('teklif').hidden&&$('acilis').hidden&&$('perde').hidden};
function olay(once){
 if(!once)return;let yazi='',hal='';
 if(bitti()&&once.evre!=='bitti'){yazi=adi()+' bitirdi! Sana '+(sn()>=170?'üç dakika':saat(sn()))+' kaldı.';hal='guler'}
 else if(rk.tur>once.tur){yazi=sec([adi()+' '+rk.tur+'. teklifimi geri çevirdi.',adi()+' '+(rk.tur+1)+'. tura geçti.','Karşıda da telefonu kapattılar!']);hal=rk.tur>2?'uzgun':''}
 else if(rk.evre==='son'&&once.evre!=='son'){yazi=adi()+' son iki kutuya kaldı!';hal='dusunur'}
 if(yazi)soylenecek={yazi,hal,an:Date.now()}
}
/* ---- bitis: once bekleme, sonra karsilastirma ---- */
function gorunum(b){yolla({op:'gorunum',bitis:b})}
function sayfaAc(){
 const d=oda.phase==='done',ad=d?'sonuc':'bekle';
 if(sayfa!==ad){sayfa=ad;gorunum(true);A.kapat();A.kosuArt();A.durumYap(g);A.gorun('bitis');d?sonucKur():bekleKur();
  // kutu acilisini gecmek icin arka arkaya dokunan parmak Rovans'a denk gelmesin
  const b=$('bitis');b.style.pointerEvents='none';setTimeout(()=>b.style.pointerEvents='',600)}
 sayfaYaz()
}
function bitir(){A.durumYap(g);sayfaAc()}
const nasilBitti=(x,benMi)=>x.tur==='teklif'?x.hangi+'. teklifi '+(benMi?'aldın':'aldı'):x.tur==='sure'?'Süre doldu, kutu açıldı':x.tur==='tut'?(benMi?'Kutunu tuttun':'Kutusunu tuttu'):(benMi?'Kutunu değiştirdin':'Kutusunu değiştirdi');
const kutuda=x=>(x.tur==='teklif'||x.tur==='degistir')?'Kutuda '+say(x.kutu)+' vardı':x.diger!==undefined?'Ötekinde '+say(x.diger)+' vardı':'';
const kuzgoResmi=(hal,yazi)=>'<div class="ag-kuzgo"><div class="kuzgo '+hal+'"><img src="/img/kuzgo.webp" alt="" width="432" height="700"></div><p class="balon" id="agSoz">'+html(yazi)+'</p></div>';
function bekleKur(){
 const x=g.sonuc,b=$('bitis');b.className='bitis';
 b.innerHTML='<h2 tabindex="-1" id="bitisBaslik">Puanın belli</h2><div class="puan" id="sonPuan">0</div><p>'+nasilBitti(x,true)+'. '+kutuda(x)+(kutuda(x)?'.':'')+'</p><section class="ag-yolda"><i>'+yuz(rakip())+'</i><b>'+html(adi())+'</b><span id="agDurum"></span><i class="noktalar" id="agNokta"></i></section><p class="ag-sayac" id="agSayac" role="status"></p>'+kuzgoResmi(x.kazandi?'uzgun':'guler',x.kazandi?'Benden iyi kopardın. Bakalım '+adi()+' ne yapacak?':adi()+' hâlâ düşünüyor. Çayını iç, bekle.')+(g.teklifler.length?'<section class="ozet"><h3>Sana tekliflerim</h3><div class="grafik">'+K.TURLAR.map((_,i)=>{const t=g.teklifler[i];return '<div class="'+(x.tur==='teklif'&&x.hangi===i+1?'aldin':'')+'">'+(t===undefined?'<span>–</span>':'<span>'+say(t)+'</span><i style="height:'+Math.max(5,t/Math.max(...g.teklifler)*78)+'px"></i>')+'</div>'}).join('')+'</div></section>':'');
 say2($('sonPuan'),0,x.puan,A.azHareket?1:900,A.kosu()).then(()=>ses(x.kazandi?'kazan':'para'));
 b.scrollTop=0;$('bitisBaslik').focus({preventScroll:true})
}
const DURUM={sec:()=>'Kutusunu seçiyor',ac:()=>rk.acilan+' kutu açtı',teklif:()=>(rk.tur+1)+'. teklifi düşünüyor',son:()=>'Son iki kutuya kaldı',bitti:()=>'Bitirdi'};
function sayac(){const e=$('agSayac');if(e)e.textContent=kopuk?'Bağlanıyor…':rakip().away?adi()+' koptu. Geri dönmezse oda kapanır.':sn()?adi()+' için '+saat(sn())+' kaldı. Süre dolarsa kutusu açılır.':'Sonuç hazırlanıyor…'}
function sayfaYaz(){
 if(sayfa==='bekle'){$('agDurum').textContent=DURUM[rk.evre]?.()||'';noktalar($('agNokta'),rk.tur,rk.evre);sayac();return}
 const m=ben(),k=rakip(),b=$('agYine');
 b.disabled=m.vote==='again';b.textContent=m.vote==='again'?'Rövanş istedin':k.vote==='again'?'Rövanşı kabul et':'Rövanş';
 $('agIstek').textContent=m.vote==='again'?adi()+' bekleniyor…':k.vote==='again'?adi()+' rövanş istiyor!':'';
 const f=$('agDost');f.hidden=!!oda.friends;f.disabled=!!m.request;f.textContent=m.request?'İstek gitti':k.request?'Arkadaşlığı kabul et':'Arkadaş ekle';
 for(const x of $('agSeviye').children)x.setAttribute('aria-pressed',String(+x.dataset.s===(oda.seviye||0)))
}
const kart=(p,x,benMi,kazandi)=>'<div class="ag-kart'+(kazandi?' kazanan':'')+'"><i>'+yuz(p)+'</i><b>'+(benMi?'Sen':html(p.name||'Arkadaşın'))+'</b><strong>'+say(x.puan)+'</strong><small>'+nasilBitti(x,benMi)+'</small><small>'+kutuda(x)+'</small><em class="'+(x.kazandi?'var':'')+'">'+(x.kazandi?'Hedefi geçti':'Hedefe yetmedi')+'</em></div>';
function sonucKur(){
 const x=g.sonuc,y=rk.sonuc,f=x.puan-y.puan,b=$('bitis'),bu=A.kosu();b.className='bitis'+(f>0?' kazandi':'');
 const soz=f>0?(x.kazandi?'İkimizi de yendin, aferin.':'Onu yendin ama beni yenemedin!'):f<0?sec(['Rövanş iste. Kutuları karıştırdım bile.','Sana bir kere doğru söylemiştim!']):'Aynı puan mı? Bir daha!';
 const hucre=(t,s,i)=>'<td class="'+(s.tur==='teklif'&&s.hangi===i+1?'aldi':'')+'">'+(t[i]===undefined?'–':say(t[i]))+'</td>';
 b.innerHTML='<h2 tabindex="-1" id="bitisBaslik">'+(f>0?'Kazandın!':f<0?html(adi())+' kazandı':'Berabere!')+'</h2><div class="ag-kartlar">'+kart(ben(),x,true,f>0)+kart(rakip(),y,false,f<0)+'</div>'+kuzgoResmi(f>0&&x.kazandi?'uzgun':'guler',soz)+
 '<p class="rekor" id="agIstek" role="status"></p><button class="dugme sari iri" id="agYine" type="button">Rövanş</button><div class="seviyeler" id="agSeviye" role="group" aria-label="Rövanşta rakip">'+K.SEVIYELER.map((v,i)=>'<button type="button" class="seviye" data-s="'+i+'"><b>'+v.ad.split(' ')[0]+'</b><span>'+v.yalan+' yalan</span></button>').join('')+'</div><div class="ikili"><button class="dugme yesil" id="agDost" type="button">Arkadaş ekle</button><button class="dugme koyu" id="agCik" type="button">Odadan çık</button></div>'+
 '<section class="ozet"><h3>Kuzgo’nun teklifleri</h3><table class="ag-teklif"><tr><th>Tur</th><th>Sen</th><th>'+html(adi())+'</th></tr>'+K.TURLAR.map((_,i)=>g.teklifler[i]===undefined&&rk.teklifler[i]===undefined?'':'<tr><td>'+(i+1)+'</td>'+hucre(g.teklifler,x,i)+hucre(rk.teklifler,y,i)+'</tr>').join('')+'</table></section>'+
 (g.sozler.length?'<section class="ozet"><h3>Kuzgo’nun sana sözleri</h3>'+g.sozler.map(z=>'<div class="gercek"><span>'+A.sozYazi(z)+'</span><b class="'+(z.dogru?'d':'y')+'">'+(z.dogru?'Doğru':'Yalan')+'</b></div>').join('')+'</section>':'');
 setTimeout(()=>{if(bu!==A.kosu())return;ses(f<0?'kaybet':'kazan');if(f>0)A.konfeti()},250);
 $('agYine').onclick=()=>{ses('dokun');yolla({op:'again'});$('agYine').disabled=true};$('agDost').onclick=()=>{ses('dokun');yolla({op:'friend'})};$('agCik').onclick=()=>{ses('dokun');yolla({op:'leave'})};
 for(const d of $('agSeviye').children)d.onclick=()=>{ses('dokun');yolla({op:'seviye',value:+d.dataset.s})};
 b.scrollTop=0;$('bitisBaslik').focus({preventScroll:true})
}
function cikis(){
 if(sayfa==='sonuc'){yolla({op:'leave'});return}
 if(!$('perde').hidden){A.kapat();return}
 A.pencere('<h2>Oyundan çıkılsın mı?</h2><p>Oda '+html(adi())+' için de kapanır.</p><button class="dugme sari" type="button" id="agKal">Oyuna devam et</button><button class="dugme koyu" type="button" id="agGit">Odadan çık</button>');
 $('agKal').onclick=()=>{ses('dokun');A.kapat()};$('agGit').onclick=()=>yolla({op:'leave'})
}
setTimeout(()=>yolla({op:'screen'}));
window.__arkadas={oda:()=>oda,g:()=>g,bekleyen:()=>bek,sayfa:()=>sayfa,kalan:sn};
return {hamle,kalan,gosterge,bitir,cikis,sakla}
};
