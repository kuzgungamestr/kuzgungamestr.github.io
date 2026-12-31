(function(root,factory){const x=factory();if(typeof module==="object"&&module.exports)module.exports=x;else root.BILGI_QUESTIONS_V2=x})(typeof globalThis!=="undefined"?globalThis:this,function(){"use strict";
const q=(question,answer,wrong,hint,why,category,url=null,label=null)=>({question,answer,wrong,hint,why,category,...(url?{source:{url,label}}:{})});
const U="https://whc.unesco.org/en/list/",I="https://ich.unesco.org/en/RL/",N="https://science.nasa.gov/",P="https://iupac.org/what-we-do/periodic-table-of-elements/";
return [
[
q("Karagöz gösterisinde figürler seyirciye nasıl görünür?","Perdeye düşen gölgelerle",["Tahta kukla sahnesinde","Sahnede dans ederek","Radyodan sesle"],"Işık ile beyaz perde arasını düşün.","Karagöz, figürlerin perdeye düşen gölgeleriyle oynanan geleneksel tiyatrodur.","Kültür",I+"karagz-turkish-shadow-theatre-00180","UNESCO"),
q("Bir minibüste 8 yolcu var. 3 kişi iner, 5 kişi binerse kaç yolcu olur?","10",["6","11","16"],"İnenleri çıkar, binenleri ekle.","8 − 3 + 5 = 10.","Matematik")
],
[
q("Güneş Sistemi'nin en büyük gezegeni hangisidir?","Jüpiter",["Satürn","Neptün","Dünya"],"Güneş'e uzaklık sıralamasında beşincidir.","Jüpiter, Güneş Sistemi'nin en büyük gezegenidir.","Uzay",N+"jupiter/","NASA"),
q("Saat 13.45'ten 30 dakika sonrası kaçtır?","14.15",["13.55","14.05","14.30"],"14.00'a ulaşmak için 15 dakika gerekir.","15 dakika sonra saat 14.00, kalan 15 dakika sonra 14.15 olur.","Matematik")
],
[
q("Su üzerindeki renkli desenlerin kâğıda aktarılması hangi geleneksel sanattır?","Ebru",["Hat","Çini","Tezhip"],"Desen önce kâğıtta değil, sıvının yüzeyinde oluşur.","Ebru sanatında renkler sıvı yüzeyinde şekillendirilir ve kâğıda aktarılır.","Kültür",I+"traditional-turkish-art-of-ebru-00644","UNESCO"),
q("3 arkadaşın her biri 6 kitap getirirse toplam kaç kitap olur?","18",["9","12","24"],"Her bir grupta altı kitap var.","3 × 6 = 18.","Matematik")
],
[
q("Mimar Sinan'ın Selimiye Camii hangi ilimizdedir?","Edirne",["Bursa","Konya","Sivas"],"Osmanlı'nın İstanbul'dan önceki başkentidir.","Selimiye Camii ve külliyesi Edirne'nin önemli mimari mirasıdır.","Mimari",U+"1366/","UNESCO"),
q("2,5 kilometre yürüyen biri kaç metre yol almıştır?","2.500",["250","1.500","25.000"],"1 kilometre 1.000 metredir.","2,5 × 1.000 = 2.500 metre.","Matematik")
],
[
q("Sodyum elementinin simgesi hangisidir?","Na",["S","So","Sn"],"Adı Latince natrium ile ilişkilidir.","Sodyumun atom numarası 11, simgesi Na'dır.","Kimya",P,"IUPAC"),
q("Bir çay ocağında 4 farklı çay ve 3 farklı kurabiye var. Birer tane seçmenin kaç yolu vardır?","12",["7","9","16"],"Her çay, üç kurabiyeden biriyle eşleşebilir.","4 × 3 farklı eşleşme vardır.","Matematik")
],
[
q("Tek sanatçının hikâyeler anlatarak farklı kişileri canlandırdığı geleneksel sahne sanatı hangisidir?","Meddahlık",["Orta oyunu","Ebru","Karagöz"],"Anlatıcı, dinleyiciye hikâyeyi kendi başına aktarır.","Meddahlık, tek anlatıcıyla icra edilen geleneksel hikâye ve tiyatro sanatıdır.","Kültür",I+"arts-of-the-meddah-public-storytellers-00037","UNESCO"),
q("Güneş'e en uzak sekizinci gezegen hangisidir?","Neptün",["Uranüs","Satürn","Jüpiter"],"Uranüs'ten daha dıştaki yörüngededir.","Neptün sekizinci ve Güneş'e en uzak gezegendir.","Uzay",N+"solar-system/planets/","NASA")
],
[
q("Ankara yakınlarındaki Gordion hangi antik krallığın başkentiydi?","Frigya",["Urartu","Likya","Lidya"],"Kral Midas ile özdeşleşmiştir.","Gordion, Demir Çağı Frigya Krallığı'nın merkezidir.","Tarih",U+"1669/","UNESCO"),
q("240 puanın dörtte birini kaybeden yarışmacının kaç puanı kalır?","180",["60","160","200"],"Önce 240'ın dörtte birini hesapla.","240 − 60 = 180.","Matematik")
],
[
q("Çatalhöyük'te bitişik evlerin içine çoğunlukla nasıl giriliyordu?","Çatıdaki açıklıklardan",["Sokak kapılarından","Yer altı tünellerinden","Avlu kemerlerinden"],"Evlerin arasında modern anlamda sokaklar yoktu.","Çatalhöyük'ün Neolitik evleri yoğun yerleşmişti; çoğuna çatıdan giriliyordu.","Arkeoloji",U+"1405/","UNESCO"),
q("Bir yolun 3/8'i 24 km ise yolun tamamı kaç km'dir?","64",["48","72","96"],"Önce sekizde birinin kaç kilometre olduğunu bul.","24 ÷ 3 × 8 = 64 km.","Matematik")
],
[
q("Louvre'da sergilenen Hammurabi steli hangi eski krallığın hükümdarıyla ilişkilidir?","Babil",["Hitit","Pers","Frigya"],"Mezopotamya'daki bir krallık.","Stel, Babil kralı Hammurabi dönemindeki adalet kararlarını içerir.","Tarih","https://www.louvre.fr/en/the-code-of-hammurabi","Louvre"),
q("Titan hangi gezegenin en büyük uydusudur?","Satürn",["Jüpiter","Uranüs","Neptün"],"Belirgin halka sistemiyle ünlü gezegen.","Titan, Satürn'ün en büyük uydusudur.","Uzay",N+"learn/basics-of-space-flight/chapter1-2/","NASA")
],
[
q("Topkapı Sarayı Kütüphanesi'nde 1929'da bulunan Piri Reis dünya haritası hangi tarihte çizilmiştir?","1513",["1453","1492","1526"],"Kanuni'nin tahta çıkışından önce, 16. yüzyılın hemen başlarındadır.","Piri Reis'in kısmen günümüze ulaşan dünya haritası 1513 tarihlidir.","Tarih","https://www.unesco.org/en/memory-world/piri-reis-world-map-1513","UNESCO"),
q("Periyodik tabloda W simgesi hangi elemente aittir?","Tungsten (volfram)",["Vanadyum","Titanyum","Kalay"],"Atom numarası 74 olan metaldir.","Atom numarası 74 olan tungstenin simgesi W'dir.","Kimya",P,"IUPAC")
],
[
q("Triton, hangi gezegenin dönüşüne ters yönde yörüngede dolanan büyük uydusudur?","Neptün",["Uranüs","Jüpiter","Satürn"],"Güneş Sistemi'nin en uzak gezegenini düşün.","Triton'un yörünge yönü Neptün'ün kendi eksenindeki dönüşüne terstir.","Uzay",N+"neptune/moons/triton/","NASA"),
q("Bir torbada 3 mavi, 2 kırmızı taş var. Geri koymadan çekilen iki taşın da mavi olma olasılığı nedir?","3/10",["9/25","2/5","1/5"],"İlk maviden sonra torbada 2 mavi ve 4 taş kalır.","3/5 × 2/4 = 6/20 = 3/10.","Matematik")
],
[
q("Bir dikdörtgenin çevresi 44 cm, alanı 120 cm². Uzun kenarı kaç cm'dir?","12",["10","14","16"],"Kenarların toplamı 22, çarpımı 120 olmalı.","10 ve 12'nin toplamı 22, çarpımı 120. Uzun kenar 12 cm.","Matematik"),
q("Geleneksel âşıklıkta ağızda iğne tutularak söylenen dizelerde hangi seslerden kaçınılır?","B, P, V, M, F",["S, Z, Ş, J, Ç","K, G, H, T, D","L, R, N, Y, C"],"Dudakların birbirine veya dişlere yaklaşması gereken sesleri düşün.","UNESCO'nun âşıklık kaydında bu teknik B, P, V, M ve F seslerinden kaçınma olarak açıklanır.","Kültür",I+"aiklik-minstrelsy-tradition-00179","UNESCO")
]
];
});
