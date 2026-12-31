/* Kurgu mahalle müzesi: özgün biçimler, gerçek nesne türlerinden kısa açıklamalar.
   Tarihi örneklerin kaynakları KAYNAKLAR.md dosyasında. */
(function(root,factory){const a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.KaziEser=a})(typeof globalThis!=='undefined'?globalThis:this,()=>{
const ERAS=['Annenin gençliği','Dedenin çocukluğu','Osmanlı çinileri','Roma katı','Hitit katı'];
const rows=[
 ['misket','Renkli misket','marble',12,45,.65,false,'Camdan küçük oyun bilyesi.'],
 ['kaset','Kaset','cassette',21,75,1.1,false,'İki makaraya sarılı bant ses taşır.'],
 ['gazoz','Gazoz kapağı','cap',12,45,.55,false,'Dişli kenarı şişeye tutunur.'],
 ['bilet','Otobüs bileti','paper',16,50,.5,true,'Yolculuktan kalan küçük kâğıt.'],
 ['anahtar','Ev anahtarı','key',16,70,.8,false,'Gövdesindeki dişler kilide uyar.'],
 ['saat','Kol saati','watch',17,90,1.1,true,'Akrep ve yelkovan zamanı gösterir.'],
 ['oyuncak','Oyuncak araba','car',24,95,1.6,false,'Küçük tekerlekli mahalle oyuncağı.'],
 ['yuzuk','Bakır yüzük','ring',13,65,.6,false,'Dairesel metal takı.'],
 ['topac','Tahta topaç','top',19,80,1.0,false,'İp çekilince kendi etrafında döner.'],
 ['dugme','Palto düğmesi','cap',12,45,.5,false,'İplik delikleri paltoda tutunmasını sağlar.'],
 ['radyo','Cep radyosu','radio',25,110,1.8,false,'Radyo yayınının sesini hoparlör verir.'],
 ['cay','Çay bardağı','glass',19,85,1.0,true,'İnce belli cam bardak.'],
 ['gazozsise','Gazoz şişesi','bottle',19,85,1.25,true,'Cam şişe içeceği saklar.'],
 ['cini_masa','Çiçekli fincan','cup',20,95,1.3,true,'Küçük kulplu içecek kabı.'],
 ['kalem','Dolma kalem','pen',17,70,.8,false,'Mürekkebi ucuna taşıyan yazı aracı.'],
 ['kumbara','Kil kumbara','pot',26,130,2.2,true,'Üstündeki yarık para atmak içindir.'],
 ['iznik_saz','Saz yapraklı tabak','dish',24,155,1.7,true,'İznik tabaklarında mavi ve yeşil saz yaprakları görülür.','934485'],
 ['iznik_cini','İznik duvar çinisi','tile',23,140,1.5,true,'İznik çinileri Osmanlı yapılarının duvarlarını süsledi.','447014'],
 ['iznik_gemi','Gemicili tabak','dish',25,170,1.9,true,'Bazı İznik tabaklarında yelkenli gemi tasvirleri bulunur.','451838'],
 ['iznik_pul','Pul desenli tabak','dish',21,150,1.5,true,'İznik seramiklerinde balık pulunu andıran desenler de vardı.','449104'],
 ['iznik_kab','Sırlı küçük tabak','dish',19,130,1.3,true,'İznik örnekleri arasında sırlı toprak kaplar yer alır.','451064'],
 ['iznik_tas','Boyanmış çini tabağı','tile',25,165,1.7,true,'Çok renkli İznik seramiklerinde boyama sırın altındadır.','451848'],
 ['iznik_sarma','Çiçekli duvar parçası','tile',22,145,1.4,true,'Tekrarlanan çini desenleri yapı içlerini canlandırır.','447013'],
 ['iznik_lamba','Çinili kandil','pot',29,195,2.65,true,'Osmanlı kandillerinde sır altı boya ve kulplar görülebilir.','bm:RRM10384'],
 ['roma_sikke','Roma bronz sikkesi','coin',15,140,.85,false,'Roma sikkelerinin üzerinde imparator portresi bulunabilir.','248047'],
 ['roma_kopru','Köprülü sikke','coin',16,155,.9,false,'Trajan dönemi bir bronz sikke kemerli köprü tasviri taşır.','248042'],
 ['roma_kandil','Pişmiş toprak kandil','lamp',23,165,1.45,true,'Kalıpla üretilen Roma kandillerinde yağ doldurma deliği vardır.','241745'],
 ['roma_cam','Cam şişe','bottle',21,150,1.3,true,'Roma cam ustaları kaplarını üfleme yöntemiyle de biçimlendirdi.','239715'],
 ['roma_kulp','Çift kulplu cam kap','amphora',28,195,2.3,true,'İki kulplu Roma cam kapları müze koleksiyonlarında korunuyor.','255485'],
 ['roma_kaburga','Yivli cam şişe','bottle',24,175,1.8,true,'Roma cam şişelerinde spiral kaburgalı süsleme örnekleri vardır.','245221'],
 ['roma_kase','Sırlı olmayan kandil','lamp',22,165,1.5,true,'Roma döneminden pişmiş toprak kandiller günümüze kaldı.','244720'],
 ['roma_br','Bronz imparator sikkesi','coin',16,160,.9,false,'Roma sikkeleri imparator ve simgesel figürler taşıyabilir.','248041'],
 ['hitit_muhur','Damga mühür','seal',16,185,1.2,false,'Damga mühürler kil yüzeylere iz bırakmak için kullanıldı.','327799'],
 ['hitit_yesil','Yeşil taş mühür','seal',17,190,1.3,false,'Hitit mühürleri arasında yeşil taştan saplı örnekler vardır.','327798'],
 ['hitit_kar','Dikdörtgen mühür','seal',18,200,1.35,false,'Hitit damga mühürleri farklı geometrik biçimlerde yapılırdı.','322241'],
 ['hitit_gumus','Gümüş mühür','seal',17,210,1.35,false,'Hitit mühürlerinde gümüş ve hiyeroglif yazı görülebilir.','326717'],
 ['hitit_testi','Akıtacaklı seramik kap','amphora',28,220,2.45,true,'Hitit Eski Krallık döneminden akıtacaklı seramik kaplar bulunur.','325957'],
 ['hitit_geyik','Geyik başlı kap','stag',32,260,2.8,true,'Hitit sanatında gümüşten hayvan biçimli kaplar da yapılmıştır.','327399'],
 ['hitit_boga','Boğa başlı kap','stag',32,260,2.9,true,'Hitit döneminden boğa biçimli gümüş içecek kabı örneği vardır.','327400'],
 ['hitit_kulce','Gümüş külçe','ingot',21,205,2.1,false,'Hitit hiyeroglifleri taşıyan gümüş külçe örneği bilinmektedir.','327405']
];
const ALL=rows.map((r,i)=>Object.freeze({id:r[0],name:r[1],kind:r[2],r:r[3],points:r[4],mass:r[5],fragile:r[6],fact:r[7],source:r[8]||null,era:Math.floor(i/8),metal:['coin','cap','key','watch','ring','radio','seal','ingot'].includes(r[2])}));
return Object.freeze({ERAS:Object.freeze(ERAS),ALL:Object.freeze(ALL),byId:Object.freeze(Object.fromEntries(ALL.map(o=>[o.id,o]))),era:n=>ALL.filter(o=>o.era===n)});
});
