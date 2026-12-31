/* Original progressive clues. Linked official tourism pages document regional specialties, not exclusive origins. */
(function(root){
const go='https://goturkiye.com/';
const rows=[
['gaziantep','Gaziantep','kolay','tr/blog/gastro-rotalari-guneydogu-turkiye','Beyran çorbası ile başlayan bir lezzet turu.','Ali nazik de bu şehrin ünlü yemeklerinden.','İnce katlı fıstıklı baklava.','Beyran, ali nazik ve baklava Gaziantep mutfağının bilinen tatlarıdır.'],
['adana','Adana','kolay','tr/blog/gastro-rotalar-akdeniz-bolgesi','Yazın buz ve şerbetle serinleten bir tatlı.','Bici bici ve şırdan ile tanınan şehir.','Kuyruk yağlı, şişte pişen ünlü kebap.','Bici bici ve şırdan Adana’nın sevilen lezzetleridir.'],
['hatay','Hatay','kolay','tr/blog/gastro-rotalar-akdeniz-bolgesi','Oruk adıyla bir içli köfte çeşidi.','Tuzsuz peynir, kadayıf ve şerbet aynı tatlıda buluşur.','Antakya künefesi.','Künefe ve oruk Hatay mutfağının tanınan örnekleridir.'],
['mersin','Mersin','kolay','tr/blog/gastro-rotalar-akdeniz-bolgesi','Kerebiç tatlısıyla tanınan kıyı kenti.','Havuçlu cezeryesi ve sacda kavrulmuş küçük et parçaları.','Tantuni dürümü.','Tantuni, cezerye ve kerebiç Mersin ile özdeşleşmiş tatlardır.'],
['bursa','Bursa','kolay','gastronomy/marmara','Kestanenin şekerle buluştuğu bir şehir.','Ekmek, domates sosu, yoğurt ve tereyağlı et.','İskender kebabı.','İskender kebabı ve kestane şekeri Bursa’nın tanınan lezzetleridir.'],
['kayseri','Kayseri','kolay','tr/kayseri/tat','Sonbaharda kızaran gilaburu meyvesi.','Çemenlenen et ürünü ve kıymalı küçük hamur parçaları.','Pastırma ve mantı.','Gilaburu, pastırma ve mantı Kayseri mutfağında önemli yer tutar.'],
['konya','Konya','kolay','tr/konya/tat','Düğün sofralarında bamya çorbası.','Uzun açılan hamurun üstünde kıyma, soğan ve domates.','Etli ekmek.','Etli ekmek ve bamya çorbası Konya’nın tanınan yerel tatlarıdır.'],
['nevsehir','Nevşehir','kolay','tr/nevsehir/tat','Üzüm suyuyla hazırlanan köftür adlı tatlı.','Et ve sebzeler kil kapta ağır ağır pişirilir.','Testi kebabı ve Kapadokya sofraları.','Testi kebabı Nevşehir mutfağının ünlü yemeklerindendir.'],
['antalya','Antalya','orta','tr/blog/gastro-rotalar-akdeniz-bolgesi','Dumanımsı tadıyla tanınan yanık dondurma.','Küçük Çandır fasulyeleriyle bir yemek.','Tahinli tarator soslu piyaz.','Tahinli piyaz ve yanık dondurma Antalya mutfağında öne çıkar.'],
['edirne','Edirne','orta','tr/edirne/tat','İpsala pirinci ve Meriç yer fıstığı.','İncecik dilimlenmiş ciğer, ayçiçek yağında kızarır.','Yaprak ciğer, yanında kızarmış kırmızı biber.','Tava ciğeri Edirne’nin ünlü yemeklerindendir.'],
['trabzon','Trabzon','orta','tr/trabzon/tat','Tonya tereyağı ve Sürmene pidesi.','Hamsiköy’ün sütlü tatlısı.','Akçaabat köftesi.','Hamsiköy sütlacı ve Akçaabat köftesi Trabzon’da tanınan lezzetlerdir.'],
['samsun','Samsun','orta','tr/samsun/tat','Çakallı menemeni ve Çarşamba kıvratması.','Nokul adı verilen hamur işinin Bafra çeşidi.','Bafra ve Terme pideleri.','Bafra ve Terme pideleri Samsun mutfağının tanınan tatlarıdır.'],
['canakkale','Çanakkale','orta','tr/canakkale/tat','Bayramiç Beyazı adı verilen nektarin.','Kaz Dağları çevresinden gelen koyun, keçi ve inek sütleri.','Ezine peyniri.','Ezine peyniri ve Bayramiç Beyazı Çanakkale’nin yöresel ürünleridir.'],
['afyon','Afyonkarahisar','orta','tr/afyon/tat','Şuhut keşkeği, Sultandağı kirazı.','Manda sütünden yapılan kaymak.','Sucuk ve kaymaklı ekmek kadayıfı.','Sucuk ve kaymaklı ekmek kadayıfı Afyonkarahisar ile anılan lezzetlerdir.'],
['tekirdag','Tekirdağ','orta','tr/tekirdag/tat','Hayrabolu tatlısı ve Velimeşe bozası.','Izgara öncesi bir gün dinlendirilen özel köfte.','Köfte ardından peynir helvası; Şarköy zeytini.','Tekirdağ köftesi ve peynir helvası bu ilin ünlü lezzetleridir.'],
['sanliurfa','Şanlıurfa','orta','tr/blog/gastro-rotalari-guneydogu-turkiye','Borani, bostana ve ayran aşı.','Yemeklerinde nar ekşisiyle birlikte yöresel biber öne çıkar.','İsot ve patlıcan kebabı.','İsot Şanlıurfa mutfağının önemli bir malzemesidir.'],
['rize','Rize','zor','tr/rize/tat','Minci adı verilen çökelek ve lobia denen fasulye.','Mısır unu, peynir ve kaymakla yapılan hoşmer.','Hamsikoli ve lazut (mısır) ekmeği.','Hoşmer ve hamsikoli Rize mutfağının yöresel tatlarındandır.'],
['ordu','Ordu','zor','tr/ordu/tat','Melocan, galdirik ve sakarca kavurmaları.','Yalıköy köftesi ile fındıklı bal topu.','Akkuş kuru fasulyesi.','Akkuş kuru fasulyesi ve Yalıköy köftesi Ordu’nun yerel tatlarıdır.'],
['denizli','Denizli','zor','tr/denizli/tat','Kale biberi, Çameli fasulyesi.','Babadağ’da keşkek geleneği; Serinhisar’da leblebi.','Tavas baklavası.','Serinhisar leblebisi ve Tavas baklavası Denizli’nin tanınan ürünleridir.'],
['diyarbakir','Diyarbakır','zor','tr/blog/gastro-rotalari-guneydogu-turkiye','Bulgur, sarımsak ve yoğurtla hazırlanan pıçık.','Ağır ateşte pişirilen kuzu etli yöresel yemek.','Meftune ile adını duyuran mutfak.','Pıçık ve meftune Diyarbakır mutfağının öne çıkan örnekleridir.'],
['mardin','Mardin','zor','tr/blog/gastro-rotalari-guneydogu-turkiye','Tarçın, mahlep ve kakule; meyveli et yemekleri.','Frikiye ve ikbebet yöresel tatlar arasında.','İpek Yolu üzerindeki şehir; kaburga dolmasıyla tanınır.','Frikiye, ikbebet ve kaburga dolması Mardin mutfağının sevilen örnekleridir.'],
['siirt','Siirt','zor','tr/blog/gastro-rotalari-guneydogu-turkiye','Ceviz sucuğu ve bol çeşitli güveçleriyle tanınır.','Yöreye özgü fıstığıyla ünlü bir Güneydoğu ili.','Büryan kebabı da bu şehrin öne çıkan yemeklerinden.','Büryan ve yöresel fıstık Siirt mutfağında öne çıkar.'],
['adiyaman','Adıyaman','zor','tr/blog/gastro-rotalari-guneydogu-turkiye','Meyir çorbası ve dövmeç.','Parmak kebabı yöresel yemekleri arasında.','Çiğ köftesiyle de tanınan Güneydoğu Anadolu ili.','Meyir çorbası ve parmak kebabı Adıyaman’ın yöresel yemekleridir.'],
['aydin','Aydın','zor','tr/aydin/tat','Ege’nin zeytinyağlı ot yemekleri ve verimli ovaları.','Yazın yol kenarında taze olarak satılan meyvesi.','Kuru inciriyle tanınan il; zeytin de başlıca ürünlerinden.','Aydın inciri ilin tanınan tarımsal ürünlerindendir.']
];
const data=rows.map(([id,city,level,source,...rest])=>Object.freeze({id,city,level,source:go+source,sourceLabel:'GoTürkiye',clues:Object.freeze(rest.slice(0,3)),fact:rest[3]}));
if(typeof module==='object')module.exports=data;else root.FoodCases=Object.freeze(data)
})(globalThis);
