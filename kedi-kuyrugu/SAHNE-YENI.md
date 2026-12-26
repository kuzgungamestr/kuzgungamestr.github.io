# Kedi Kuyruğu — sahne-first yeniden yapım 26 Aralık 16:13

## Referanslar (gerçek 390×760 tarayıcı)
- Kutu Kapışması: 7 numara kendi kutu, 5 kutu açılışı, 6500 teklif, 750 kutu; öncesi kutu tam, anında büyük kapak açılır, sonrası kutu boş ve ızgara değişir, Kuzgo anlamlı karşı taraf; sonuç bir büyük sayı ve tekrar.
- Bilgi Merdiveni: 4/4 doğru, 6/6, 2170 puan, 3 yıldız; Olimpiyat halkası sorusu önce/işaretleme/doğru sonrası +205 ve fiziksel bir basamak, ceviz bir ek basamak. Yalın objeler, karakter ve çevrenin net ilişkisi.
- Çatı Kuryesi: Çarşı 1 gerçek kontrol, bir paket, sıçrayıştan önce çatı üzerindeki kurye, anında beden yükselir, sonra bina boşluğuna düşüp tekrar doğar; günlük rota gerçek tam tur 21 m, sonuç 229 m bronza, tek sarı tekrar. Çarşı 1 Kuzgo paket kapma anına kadar ulaşmadım, kod ve rehberdeki mekanik ayrı kaynak.

## Üç aday, anlaşılma sırasına göre
1. Balığın peşindeki on iki kediyle çatıyı sar; çatıda balığı kaçıran Kuzgo kaçacak yer kalmayınca balığı düşürür.
2. Mahalle avlusuna uzun kedi kuyruğunu getir, balıklar tepsiye sıçrar ve kediler birer birer oturur.
3. Uyuyan köpeğe fazla yaklaşırsan zincirin yarısı duvara sıçrayıp dağılır, tekrar toplarsın.

Seçim: birinci. Tek bakışta kedi kuyruğu, balık ve rakip Kuzgo; kayıp/geri alış fiziksel olarak görülebilmeli. Rehberdeki 12 kedi viraj, köşe köpek, çatıda balıklı Kuzgo anı. Gerçek oyun motoru korunur, yeni görsel sahne onaylanmadan UI ve motor değişmez. Eski sahne reddedildi: soluk ve ince çizgili, kedi/oyuncu minik, kuş bir küçük resim gibi. Yeni sahne büyük doygun yeşil/su mavisi, mercan çatılar, gölgeler, vurgulu balık. Ön plan çocuk/kediler/kuş, orta plan çatı, balık tezgâhı/uyuyan köpek, arka plan mahalle. Koyu lacivert ve parlak sarı CTA/başarı için saklanacak.

## Sahne kontrolü (kod/arayüzden önce)
16:16 390×760 ilk ekran gerçek tarayıcıda görüldü. 3 kusur: balık kuşun göğsünde görünüyordu; Kuzgo'nun kafası üst sıradaki kedilerce kapatılmıştı; iri yuvarlak taşlar oyun tahtası gibi duruyordu. İkinci çekim: balık gagada, kuşun yüzü görünür ve orta planda 120 px yüksekliğinde, kediler 40 px civarı, taşlar gerçek sokak döşeme ritminde. Çatı ve balıkçı tezgâhıyla dar sokak okunuyor. Bütün yazılar kapalı. Alt sokak daha canlı olmalı; sonraki oyun sahnesinde gerçek kediler ve avlu hareketi dolduracak. Henüz motor veya arayüz değişmedi, yayın yok.

## Tur 1 karşılaştırma (16:22)
Gerçek oyun menü, sıra 6 kedi ve bitiş 26 puan/6 kedi/2 sefer (390×760) Kutu'nun gerçek ekranlarıyla yan yana görüldü. Üç en kötü kusur: (1) Kuzgo normal oynanış karesinde görünmüyor (yerel prova kökünde ortak Kuzgo dosyaları eksikti; ayrıca ilk 24 sn kuşun aktif takibi gösterilmiyordu); (2) kuşu çevreleme sırasında çatı görseli çarpışma sınırından büyük, kısa kuyrukta oyuncu nereye döneceğini anlayamaz; (3) bitişte tekrar mesajı mükerrer, meydan oku düğmesi gereksiz uzun. Düzeltme: ortak Kuzgo gerçek dosyası yerel provaya, bekleyen kuş fiziksel takip ve yaklaşma, kuşun aldığı balığa uygun çevreleme izi, çatı/kedi ölçek uyumu, yalın bitiş. Fikir ve oyun motoru farklı denetimler: 65 ve 75 yarıçapındaki halka yeni sokakta gerçek motorla başarılı, eski sokakta 75 başarısızdı; yoldaki duvarın konumu düzeltildi, 8 kedi 41–45 yarıçapında başarılı. Motor kayıt/bağlantı biçimleri değişmedi.

## Tur 2 karşılaştırma (16:25)
Gerçek menü + oyun + bitiş 390×760, ikinci tur gerçek 6 kedi topladı ama avluya dönemedim (0 puan). Kutu ile yan yana ekranı gördüm. Üç en kötü kusur: (1) harita kenarında kamera çocuğu ve uçan Kuzgo'yu üst şeride kadar itiyor; (2) ilk düz sokakta 5–7 kedi kolay ancak ilk 8–10 kedi ve çatıya dönüş için yönlendirici fiziksel yol daha okunur olmalı; (3) kayıpta sarı başlık kazanmış gibi, sığdırılmış sonuç alt metni daha kısa olmalı. Düzeltme: dünya sınırlarında kamera güvenli orta bölgede, mahalle sınırı/su kanalı görseli; kuş güvenli ekranda çocuğu gerçekten izler; ilk sokakta üç açıkça erişilebilir kedi daha var; kayıpta krem başlık, sarı yalnız tekrar/kazanma. Karşılaştırmanın üçüncü turu bekleniyor.

## Üçüncü turda motor kusuru (16:28)
390×760 gerçek oyunda ilk 4 saniyede 8 kedi, sonrasında Kuzgo gerçekten balığı çaldı. Görselde büyük kuş gagasında balık, yerde çevreleme rotası, oyuncu balıksız. Tam karşılaştırma için geçerli tam tur yeniden oynanacak; geliştirme sunucusu motor değişince eski turu menüye çevirdi. Gerçek kusur: kuşun zamanla bir kediyi bırakması 8'i 7'ye indirip çevrelemeyi imkânsız yapabiliyordu. Düzeltildi: kuş normalde kuyruğu 8'in altına indirmez; köpek/dolanma/avlu teslimi sonucu kuyruk gerçekten yetersiz kalırsa balık görünür biçimde geri gelir, kaybedilen kediler/zaman geri gelmez. 8/10/12/17 kediyle gerçek motor çevreleme, fiziksel balık uçuşu/avlu animasyonu, 500 deterministik harita, 200 tam tur, 100 hareketsiz sıfır puan ve yeni kısa-kuyruk kilidi testi PASS. Üçüncü görsel kapısı tekrar görüntüleniyor.
