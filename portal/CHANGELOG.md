# Kuzgun Oyun değişiklik günlüğü

## 2026-12-24 02:00 TRT — 1.0
- Günün Nöbeti ayrı oyun adresine taşındı; eski skorlar aynı origin üzerinden korunur.
- Ana sayfaya 5 oyun, kategori filtresi, Türkçe arama, mobil 2 sütunlu katalog, özgün SVG kartlar geldi.
- Çiftini Bul, Yıldırım Refleks, Işıkları Söndür, Şerit Kaçışı eklendi; yerel rekor ve paylaşım.
- Test ve gizlilik/şartlar bağlantıları, eski stüdyo bağlantılarının Hrafel yönlendirmeleri korunmuştur.
- Tarayıcı önizleme doğrulandı; canlı Pages dağıtımı ayrıca kontrol edilecek.

**02:00 TRT canlı doğrulama:** HTTPS 200 ile katalog, beş oyun kartı, Günün Nöbeti ayrı adresi, /test/ ve hrafel.com doğrulandı. Son mobil kompakt katalog 390×844 ekranında kontrol edildi; hafıza tam oyun 15 hamlede bitirildi ve rekor 15 anında gösterildi. Sonraki tur 03:00 civarı.

## 2026-12-24 02:09 TRT — 1.1
- Firecrawl 11 sayfa analizi, rapor portal/FIRECRAWL-2026-12-24-ILK-RAPOR.md.
- Geometrik kuş logosu, daha keskin retro salon kimliği, yerel favoriler, son oynananlar, oyun önerileri ve büyütülmüş oyun alanı.
- Favori ekle/sil, kalıcılık, geçmiş, oyun alanı, eski skorlar ve 390×844 tarayıcı önizlemesi test edildi.
- Sitemap'e Günün Nöbeti eklendi; özgün görsel kimlik kılavuzu portal/DESIGN.md.

## V1.2 — 24 Aralık 02:22 TRT
- Kullanıcı V1.1'i fazla AI slop/kalitesiz buldu; yalnızca renk değişimi değil, font, animasyon, gerçek oyun ve kapak istedi. Eski koyu/olive tasarım yerini sıcak kırık beyaz, lacivert ve mercan, Space Grotesk + Barlow Condensed (SIL OFL yerel WOFF subset, /portal-font-licenses.txt) tipografi ve daha sıkı katalog aldı. Yeni kapaklar oyun mekaniğini gösterir (Çatı Kuryesi gerçek oyun renderer sahnesi); önceki basit 5 oyun korunuyor. Hafif kart giriş/hover animasyonları ve hareket azaltma desteği.
- 6. oyun /cati-kuryesi/ bağımsız özgün pixel-art platform oyunu; 6 bölüm, paket ve teslimat, çarpışma, fizik, düşüp yeniden başla, kayıtlı bölüm açılması ve en iyi süre, klavye/dokunmatik, duraklatma, favori ve yerel geçmiş. Oyun renderer'ı kapak.svg ve afis.svg ile aynı görsel dünyayı kullanır. game.js çekirdek; index.html arayüz.
- Node doğrulama: 6/6 bölüm simülasyon çözücü tamamladı, yeniden başlatma/düşüş kontrolü geçti. Gerçek tarayıcı ilk bölümü klavye ile 9.1 sn bitirdi, paket toplandı ve 2. bölüm açıldı; duraklat/devam, düşüş/tekrar, favori, geçmiş, mobil 390×844 iki görünüm ve yerel WOFF fon yüklenmesi kontrol edildi. Tüm 6 bölüm gerçek fizik testi; fiziksel iPhone test edilmedi. 
- Yayın ana commit 7c08c323a729ed10a243f22c7a45b3c655b5d747. Sitemap'e /cati-kuryesi/ eklendi. Sonraki tur önce canlı doğrulama (katalog, oyun, font, görseller), sonra kaliteli ikinci çok bölümlü oyun; basit diğer oyunları daha iyi görsel ve mekaniklerle geliştir. 4 eski query oyununu ayrı gerçek adres ve metadata, ItemList SEO; geriye uyumluluk. Hrafel/Play/DNS değişmez.

## V1.3 — 24 Aralık 02:36 TRT, SEO temel
- Kullanıcı arama görünürlüğünü birincil hedef belirledi. Firecrawl ve DataForSEO araştırması portal/SEO-STRATEJISI.md: Türkiye'de 35 terim hacmi ve 20 tahmini zorluk; Google Search Console site verisi görülmedi, üçüncü taraf tahminleri gerçek trafik değil. İki kişilik (165 bin), kelime bulmaca (246 bin), parkur (12.100), hafıza (5.400), refleks (1.300) aylık tahmin; Google'da ilk sıra garantisi yok.
- Katalog artık statik HTML bağlantıları + ItemList/VideoGame JSON-LD; tüm altı oyun kanonik kalıcı adresli. /hafiza-oyunu/, /refleks-testi/, /isiklari-sondur/, /serit-kacisi/ gerçek bağımsız HTML sayfaları, özgün title/description/canonical, nasıl oynanır, cihaz kontrolü, ilgili oyunlar, OG görseller. Eski query parametreleri yeni sayfalara yönlenir; yerel skorlar ve favoriler korunur. Ortak kod portal/arcade.js ve arcade.css, eski ana sayfa yasal hashler ve /test/ korunuyor. Günün Nöbeti ve Çatı Kuryesi meta, schema ve sitemap güncel.
- Gerçek tarayıcı: dört yeni rota, 16 kart/hamle, refleks erken tıklama, 25 lamba/hamle, yarış başlat/şerit, eski ?oyun=refleks yönlendirmesi, önceki rekorlar, 390×844 hafıza/refleks görüntüsü. HTML statik bağlantı ve schema parse doğrulandı. Canlı doğrulama sonraki adım.
- Supabase ücretsiz Frankfurt projesi kullanıcı onayıyla açıldı ve ACTIVE_HEALTHY; public tablo yok. Proje yönetim/secret detayları GitHub'a yazılmaz. Ortak skor ancak güvenli sunucu doğrulaması, RLS, açık opt-in, gizlilik metni ve ayrı test ortamı ile; mevcut el ile uydurulabilen client skorlarına kamu leaderboard açma. Kullanıcı trafik ölçümü sordu; Search Console var, portal analitik henüz aktif değil; izinsiz takip yok. Haftalık Google görünürlüğü otomasyonu güncellendi.
- Sıradaki: 1) kelime bulmaca (günlük, gerçek Türkçe sözlük veya özgün çözümlü bulmaca, paylaşma, mobil) 2) özgün kaliteli iki kişilik oyun. Bu iki oyun yüksek arama niyeti nedeniyle öncelikli. 3) Search Console yetkili bağlantı varsa sitemap/URL denetimi ve gerçek tıklama raporu. 4) kaliteli oyun, gerçek kapak, hız ve erişilebilirlik. User sabaha kadar çalışma istedi, küçük rutin mesajlar gönderme, önemli çıktı bırak.


## V1.4 — 24 Aralık 03:14 TRT, mobil vitrin
Kullanıcının iPhone ekran görüntüsündeki sorun: ilk ekran büyük başlık, hero, iki satır filtre ile doluyor ve oyunlar eksik görünüyor. Mobilde tek satır logo/arama, kısa başlık, 155px tam genişlikte görsel hero ve kaydırılabilir kategori, 390px'de üç sütun kare kapak, 350px altı iki sütun; beş özgün mobil kapak (oyun mekaniklerine dayalı illüstrasyon) ve belirgin lacivert koyu mod. Favoriler 44px dokunma alanını korur; arama/filtre seçildiğinde hero gizlenir. Masaüstü korunur. 390×844 ve 320×740 gerçek tarayıcı gömülü görünüm, masaüstü katalog, favoriler, refleks araması, 6 oyun dönüşü, hafıza sayfası 16 kart/önceki 15 rekor doğrulandı. Fiziksel iPhone test edilmedi. Yeni oyun üretimi (günlük Türkçe kelime bulmaca) 04:10 turunda devam; mevcut SEO, oyun kodları, yasal metin ve /test/ korunuyor.


## V1.5 — 24 Aralık 03:21 TRT, ses sanatı
Kullanıcı ses tasarımını eklemeyi, ardından arama talebi analizindeki oyunları geliştirmeye devam etmeyi istedi. Mevcut lisanslı CC0 Foley kayıtlarından 8 kısa mono MP3 (toplam 20.020 bayt), 6 oyun için olaylara bağlı: Çatı Kuryesi zıplama/adım/iniş/paket/teslimat/düşme; Günün Nöbeti sayfa/karar/rapor; hafıza kart ve eşleşme; refleks yalnızca tıklama sonrası geri bildirim (yeşil hedefte ses yok, ölçüm adaleti); ışık düğmesi ve tamamlanma; yarış şerit ve çarpışma. Ses aç-kapat portal ve tüm oyunlarda, varsayılan kapalı, açık ayarı cihazda kalır; gerçek kullanıcı etkileşimi olmadan AudioContext ve dosya yükleme yok. Yeni müzik veya konuşma yok, kaynak/lisans portal/sfx/SOURCES.md. Gerçek tarayıcıda sessiz 0 fetch/0 playback; açınca sekiz gerçek MP3 decode, iki AudioBufferSource start, kapattıktan sonra yeni start yok; 390px hafıza ve Nöbet, önceki skorlar, kurye başlangıç/zıpla/duraklatma, bağlantılı tercih test edildi. FFmpeg 8/8 decode, mevcut yasal metinler birebir aynı. Fiziksel iPhone ve hoparlör dinlemesi yapılmadı. Her yeni oyunda sound.js/sound.css, mekanik tabanlı efekt, açık-kapalı tercih; müzik ve izinsiz veri toplama yok. Sıradaki 04:10: kaliteli günlük Türkçe kelime bulmaca; ardından iki kişilik oyun, portal/SEO-STRATEJISI.md sırasını izle.
