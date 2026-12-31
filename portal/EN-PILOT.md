# Kuzgun Oyun İngilizce pilotu

Başlangıç noktası 970cb1a, uygulama 6b00096. Yayın ve main birleştirmesi için Batuhan’ın ayrıca onayı gerekir. İlk pilot #4 ile yayımlandı. Tasarım ve otomatik dil seçimi ayrı bir güncellemedir.

## Adresler ve kapsam

Türkçe kök / ve İngilizce kök /en/ kullanılır. İki kökte de aynı oyun yolları bulunur.

| Yol | TR | EN |
|---|---|---|
| iki-kisilik-futbol/ | Mahalle Maçı | Street Football |
| fener-ve-poyraz/ | Fener ve Poyraz | Fener and Poyraz |
| refleks-testi/ | Yıldırım Refleks | Lightning Reflexes |
| tavla-oyna/ | Klasik Tavla | Classic Backgammon |
| cati-kuryesi/ | Çatı Kuryesi | Rooftop Courier |

Her sayfa statik. Her eş kendi canonical adresini ve karşılıklı tr, en ile varsayılan Türkçe x-default bağlantılarını içerir. İngilizce sayfa cihaz dilinden bağımsız olarak İngilizce açılır. Ana girişte önce kuzgun-language-v1 okunur. Tercih yoksa tarayıcının Türkçe dili Türkçe sayfayı, diğer diller İngilizce sayfayı açar. Açık /en/ adresi, oyun yolları, ?oyun ve # bağlantıları korunur. Bilinen arama robotları ve JavaScript çalıştırmayan istemciler kökte statik Türkçe sayfayı alır. Dil geçişinde ara sayfa sayılmaz.

Ana sayfalar aynı stil, sokak, ses ve katalog kodunu kullanır. İngilizce dizindeki statik kartlar İngilizce başlık, açıklama ve bağlantı kaynağıdır. Yeni oyun eklendiğinde aynı kimlikle İngilizce kartını ekle. TR etiketi oyun içinin Türkçe olduğunu gösterir. node portal/tests/language.cjs komutu dil ve katalog eşleşmesini çevrimdışı denetler. Eski sürümler ve günlük tavla taktiği pilotun dışındadır. Paylaşım görsellerinde mevcut Türkçe sanat kullanılır.

## Ölçüm ve panel

portal/sayac.js yalnız üretim alanında çalışır. Mevcut GoatCounter hesabında yol canonical adresin yoluna /kuzgun eklenerek oluşturulur. Örneğin /kuzgun/tavla-oyna/ ve /kuzgun/en/tavla-oyna/ ayrı satırlardır. Dil, sayfanın dilidir. Kullanıcının ülkesi veya tarayıcı diliyle eşdeğer değildir.

- EN için /kuzgun/en/ önekini filtrele. TR karşılaştırmasında yalnız tabloda yer alan beş Türkçe yol ile /kuzgun/ ana sayfasını kullan. /kuzgun/ önekini tek başına seçmek iki dili karıştırır.
- Sitedeki istatistik/index.html sayfası TOTAL ve %2F sorguluyor. Dil ve oyun kırılımını şu haliyle göstermiyor. HRAFEL OS importunda orijinal path korunmalı. Oyun eşleştirmesinde yalnızca baştaki dil bölümü kaldırılmalı. HRAFEL OS üzerinde canlı veri aktarımı sınanmadı, panel değiştirilmedi.
- Sayfa görüntülemeleri oyun başlangıcı, tamamlama veya oturum sayısı değildir. Tekil ziyaretçi sayılarını sayfalar arasında toplama. Yeni izleme olayı eklenmedi.
- Onaylı yayından itibaren 4–6 hafta boyunca haftalık olarak Search Console üzerinden /en/ dizine alınan URL sayısı, seçilen canonical, ülke, sorgu, gösterim, tıklama ve TO değerlerini kaydet. Aynı dönem, cihaz ve oyun için GoatCounter görüntülemelerini karşılaştır. İndekslenmeyen sayfalarda talep sonucu çıkarma. Ölçüm tamamlanmadan pt-BR veya es açma.

## Bakım ve geri dönüş

İngilizce metin taşıyan JS dosyaları en/ altında statik kopyadır. TR motoru veya oyun arayüzü değiştiğinde karşılık gelen EN dosyasını da incele. Ortak ses dosyaları, görseller, oyun CSS dosyaları ve tavla motoru kaynak sayfalardan kullanılır. Kayıt anahtarları ve kuzgun-portal-preferences-v1 ortaktır. Tavla son hamleyi Türkçe kayıt biçiminde tutup İngilizce arayüzde çevirir.

Depo kökünde node portal/tests/en-pilot.cjs ve node portal/tests/sayac.cjs çalıştır. Mekanik testleri mahalle-sokak-v3, sarnic-dikey-v3, refleks-tur, tavla-vapur ve cati için aynı klasörde çalıştır. Tarayıcı testlerinde yalnız yerel sunucuya izin ver.

Yayın öncesi geri dönüş için dalı birleştirmeden bırakmak yeterlidir. Yayından sonra gerekirse ayrı dalda yalnız pilotun birleşim commit’ini geri alan PR hazırla. Squash için git revert, merge commit’i için git revert -m 1 kullan. Sonraki bağımsız değişiklikleri koru. TR adresleri, sitemap, sayaç ve kayıtları tekrar test et. Onay sonrası dağıt. Tarayıcı depolamasını silme. Dizin kontrolünde kaldırılan İngilizce sayfaları ayrıca takip et.
