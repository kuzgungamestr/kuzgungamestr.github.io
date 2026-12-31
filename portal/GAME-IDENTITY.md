# Oyuna özel kimlik — 24 Aralık 11:20

Batu'nun ekran görüntüsü: Plaka oyununda site başlığı, kart biçimli oyun, altında günlük seri/istatistik panosu ve kaydırma. Kullanıcı oyunların siteyle karışmamasını, her oyunun renkleri, ana menüsü ve kendi kimliği olmasını istedi. Görsel değişiklik tek başına yetmez; oyun kabuğu ayrı ve aktif oynanış odaklı.

## İncelenen örnekler (24 Aralık 2026)
- Firecrawl canlı mobil scrape: [Worldle kurumsal/keşif sayfası](https://worldle.com/) logo, oyun açıklaması, bugünün oyunu ve pratik girişleri ve başka oyunlar; [asıl oyun](https://worldle.teuteuf.fr/) ise ülke şekli, tahmin sayısı, oyuna özgü logo, farklı yeşil/açık kimlik. Çıkarım: bilgi ve keşif sayfası ile aktif turun işlevi ayrılabilir; bir tıkla oyuna başlama, oyuncunun ekranında asıl mekaniği büyük tut.
- Firecrawl canlı mobil scrape: [Flockton](https://flockton.city/) şehir silüeti ve özgün güvercin sahnesi, tahmin ve hedef HUD, kuşlar veya kart biçimi seçimi; oyun kendi mor/turuncu paleti, tipografi ve dünya kimliğini taşıyor. Çıkarım: aynı bilgi oyunu türü bile kendine ait bir sahne ve UI diline sahip olabilir, oyunun ana nesnesi dekor değil kararın parçası olmalı. Kodu, logoyu, kuş/siluet çizimlerini, renkleri birebir almadık.
- Firecrawl arama ve [Poki QA gereksinimleri](https://developers.poki.com/guide/requirements-quality): cihaz uyumu, mobil tam oynanabilir alan, yükleme hızı, kısa giriş, görsel öğretim, cihaz kontrolü, oynanış kesintilerinde pause. [CrazyGames gameplay](https://docs.crazygames.com/requirements/gameplay/) ve [kalite](https://docs.crazygames.com/requirements/quality/): akıcı fizik, hızlı giriş, özgün varlıklar, okunur ekran, sezgisel kontroller. Kendi portalımızın reklam/SDK politikası farklı; referansları kalite standardı olarak al, dış SDK/izleyici/ücret ekleme.
- Bu gözlemler tasarım ilkesi, rakip gerçek dönüşüm oranı değil.

## Yeni standard
1. Kuzgun Oyun = katalog/SEO ve oyun keşfi. Her kalıcı oyun adresi kalsın. Oyunun ana ekranı kendi logo/işaret, palet, ortam, tipografi, ana oynama CTA, bir tık giriş. Site markası yalnız küçük dönüş linki; istatistik/yardım ayrı oyun içi menü. SEO açıklaması sayfa sonunda, aktif oyunda görünmez.
2. Oyun turu başlayınca tek, tam kullanılabilir viewport (svh/dvh + safe area, iOS fullscreen şart değil). Yalnız oyun içi HUD, kontrol, durum, menü ve ses. Site başlığı, öneri, oyun kartı, metin, reklam ve istatistik sütunu yok. Önce 390×844 ve 320×740, masaüstü ve uygun yatay. Yatay platformda bir sahne; dikey quizde büyük soru/cevap. Tüm normal kontrol hedefleri yaklaşık 44 px+.
3. Oyun kendi palet/oyun dünyası: Plaka = karayolu kontrol noktası, asfalt/amber/plaka metali; Fener = sıcak altın, taş/koyu turkuaz büyülü sarnıç; Mahalle = akşam halı saha, saha çizgileri/tribün ve maç paneli; Günün Nöbeti = güvenlik masası/fluoresan ve kağıt; Dolmuş = mahallenin rengarenk sokak planı; Kurye = piksel gece çatılar; Refleks = endüstriyel kalkış kontrolü; Kelime = gazete/kitap; Şerit = yarış kokpiti; Okey/Tavla/Mangala kendi ayrı doku/tahtası. Bir ortak CSS kopyasını boyamak değil, oynanış mekaniğine uygun menü/HUD/sonuç tasarımı.
4. Korunacak: kayıtlara/rekorlara ve eski adreslere zarar verme, iki kişilik kontrol, erişilebilirlik, tercihli CC0 ses; varsayılan sessiz. Kullanıcıya ait 12 aktif oyun dışında yeni oyun açma. Hareket azaltma, gerçek oyun verisi, görsel testler. Tema bağımsızlığı; telifli referansları kopyalama.

Sıralama: Plaka bağımsız kitapçık ve oyun sahnesi ilk, Fener ayrı sarnıç dünyası, Mahalle ayrı saha dünyası; portal/KALITE-ONCELIK.md devam. Her geliştirme yayınlanmadan tüm oyun akışı/gerçek sonuç/kayıt ve mobilde viewport doğrulanır.

## 24 Aralık 12:21 TRT — Batu'nun canlı Plaka V1.19 onayı
Plaka'nın tasarım yaklaşımı tüm 12 aktif oyuna uygulanacak; aynı paleti kopyalamadan. Sade menüde tek OYNA; modlar, kayıtlar ve yardım ikincil; oyun sırasında oyun HUD, ses ve kontroller. Sonuç ve tekrar net, gerçek oyun dünyasıyla uyumlu. 2/12 tamam: Plaka, Çatı Kuryesi. Diğer oyunlar kalite sırasıyla; ana katalog değişmeyecek.

4/12 tamamlanan: Plaka, Çatı Kuryesi, Günün Nöbeti, Mahalle Dolmuşu. 18 vaka ve dört hat/önceki kayıtlar korunur. Fener ve Mahalle Maçı sırada, Reflex/Kelime hazırlıkta.

6/12 tamam: Plaka, Fener ve Poyraz, Mahalle Maçı, Günün Nöbeti, Mahalle Dolmuşu, Çatı Kuryesi. Kalan Refleks, Kelime, Şerit, Okey, Tavla, Mangala. Ana katalog yalnız Batu'nun 12:31'de açıkça istediği küçük editör seçimi vitrini eklenerek güncellendi; sahte oyuncu/indirme yok.

9/12 tamam: Plaka, Fener, Mahalle Maçı, Nöbeti, Dolmuş, Çatı, Refleks, Kelime, Şerit. Üç masa oyunu Okey, Tavla, Mangala son doğrulamada.

## 24 Aralık 12:47 TRT — 12/12
Tüm aktif oyunlar Plaka'nın yalın deneyim standardına geçti: Plaka, Fener ve Poyraz, Mahalle Maçı, Günün Nöbeti, Mahalle Dolmuşu, Çatı Kuryesi, Yıldırım Refleks, Kelime Rotası, Şerit Kaçışı, Okey, Tavla, Mangala. Her oyunun ayrı dünya renkleri ve menüsü; özgün ana başlatma, ayrı detaylar, oyun içi HUD/tahta ve sonuç/tekrar. Gerçek tarayıcı tur/sonuç ve mobil testleri her oyun için kayda geçti; fiziksel telefon testi yok. Ana katalog yalnız kullanıcı istediği 4 editör seçimi bölümüyle genişletildi.
