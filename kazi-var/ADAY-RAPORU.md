# Kazı Var V2 — kg-kazi-yenileme / Astra
28 Aralık 2026 · **Yayınlanmamış aday; inceleme ve onay bekliyor.**

## Değişiklikler
- Ayrı sürümlü fizik: 120 Hz sabit adım, süpürülmüş çarpışmada ilk temas noktası, kütleye bağlı ivmelenme ve çekiş, salınım yönünün korunması, sönümlenen cisim salınımı, temas tozu, nadir kaya içi eser (%18).
- Özgün akşamüstü mahalle, katmanlı kesit, daha belirgin farklı eserler, kanca/çıkrık, hedef köşebentleri, kırılganlık uyarısı ve yıkama animasyonu. 40 müze eserinin ID'leri ve bilgileri aynen korundu.
- Günlük/serbest/iki kişilik üç farklı yarım oyun kaydı; günlük tekrar, aynı serbest kazıyı yeniden oynama, rövanş; son 24 kazının kişisel rekoru; üç kalıcı ustalık hedefi ve müzede dönem ilerlemesi.
- Var olan gerçek kayıt sesleri; temas ve çekiş hızına bağlı ses, yeni müzik yok.
- V1 motor/kayıt dosyaları değişmedi. V1 ve V2 oyunlar sürümlerine göre çalışır; V1 k1 bağlantıları, skor ve günlük biletler, yarım oyun ve koleksiyon korunur. V2 kendi k2 bağlantısı ve ayrı saklama anahtarıyla çalışır. Müze iki kaydın birleşimidir. Ortak portal profili, başka oyunlar, canlı sayfalar ve kapaklar değiştirilmedi. V2 müze/skoru ortak profil widget'ına henüz entegre değil.

## QA — doğrulandı
| Test | Sonuç |
|---|---|
| Eski portal/tests/kazi.cjs | PASS (500 çukur, 40 eser, sabit adım, olaylar, kayıt, paylaşım, duel) |
| tests-v2.cjs | PASS (500 V2 çukur; aynı regresyon kapsamı) |
| tests-compat.cjs | PASS (eski ham kaydın bozulmaması, günlük ilk/best, iki sürüm müze, k1/k2, kayıt izolasyonu, bozuk/engelli depolama, havada kayıt/geri yükleme, modlar, rekor, ustalık) |
| tests-ui.cjs | PASS (simüle DOM ve saat ile menü, giriş, mola, devam, üç bağımsız mod, 5 çukur/4 yardımcı seçimli sonuç, müze/ustalık) |
| tests-balance.cjs | PASS (40 seed × 2 strateji, yalnız normal motor girdisi); hedef gözeten 7699,6 ortalama puan / 40,7 eser / 15 hedef / 0 kırık; rastgele 2789,8 / 16,2 / 5,5 / 10 kırık |
| V1 motor, kayıt ve eser katalog SHA256 | bire bir aynı |
| Ses dosyası ffprobe | iki paket sağlam, 20,48 ve 13,06 saniye |
| Çizim | gerçek çizim fonksiyonları bağımsız vektör kayıtçısında çalıştırılıp sahne görseli incelendi; gerçek tarayıcı ekran görüntüsü değildir. |

## Kalan kalite kapıları
27 Aralık oyun kalite standardının gerçek masaüstü/mobil cihaz oynanışı, iki kişilik dokunmatik kontrol, sesin kulakla doğrulanması, performans ve gönüllü tekrar oynama kapıları **henüz tamamlanmadı**. Yerel Chromium çalıştırılabilir dosyası mevcut değil; bulut tarayıcısı yerel HTML protokolünü güvenlik politikasıyla reddetti. Bu nedenle gerçek tarayıcı sonucu olarak sunulmaz. Çevrimdışı tek HTML inceleme dosyası ayrı tarayıcı depolaması kullanır; canlı kayıtlarını değiştirmez. V2 paylaşım bağlantıları ancak onaylı yayın sonrasında canlı sitede çalışır. HRAFEL OS oturum gerektirdi, senkron bekliyor. Kullanıcı onayı alınmadan main'e birleştirme ve yayın yok.

## V3 — Görsel revizyon / 28 Aralık 2026
Kullanıcı V2'nin eski oyuna görsel olarak fazla benzediğini belirtti. V3, aynı V2 fizik ve kayıt motorunun üzerinde yeni görsel katmandır; yeni 3D motor değildir. Orijinal, üretken görsel araçla hazırlanmış mahalle, Dede ve 25 nesne ailesinin WebP dosyaları (yaklaşık 943 KB); 40 orijinal katalog kimliği korunur. Dinamik vinç, bronz kanca, temas animasyonu, hedef halkaları, yük bilgisi, yüksek DPI, dokulu jeolojik kesit, yeni gece/ışık paleti, açılış ve müze görünümü. Görseller yüklenemezse V2 çizimi yedek olarak çalışır. V2 kayıt anahtarları, V1 geçişi ve V2 kurallarına dokunulmadı.
- Gerçek Chromium önizlemesinde yeni menü, kazı sahnesi (dokulu atlas), kancayı salma, ağır taşın tutulması, mola, menüye dönüp kazının saklanması ve 5×8 müze yuvası doğrulandı.
- Beş Node regresyon paketi yeniden geçti. Fizik aynı V2; fiziksel mobil cihaz, sesin kulakla kontrolü ve uzun süreli performans/tekrar oynama kapıları hâlâ açık.
- Kullanıcıya özel test Sites adresi güncellenir; Kuzgun Games canlı sitesi ve diğer oyunlar değişmez. Main'e birleştirme ve kamuya yayın kullanıcı onayına bağlı.

## V4 — Gerçek 3D oynanış / 28 Aralık 2026
**Ayrı aday; canlı yayın ve main birleştirme yok.** V3 geri dönüş noktası 88afac02d4aeddf757fe56a663980272b250f378. V4 ayrı `astra/kg-kazi-yenileme-v4` dalı. Klasik V3 `klasik.html` adresinde ve önceki kayıtları aynen kullanılabilir. V1/V2 paylaşım bağlantıları klasik sayfaya yönlenir. V4 ayrı saklama anahtarında; müze V1/V2/V4 kimlik birleşimi. V1/V2 motor, eser kataloğu, kayıt ve ortak portal dosyaları değişmedi.

### 3D standardı ve tasarım kararları
- Web masaüstü + mobil; 12×9 metre kazı alanı, metre/kg/saniye koordinatları, izometrik ortografik kamera ±63°; yatay masaüstü sahne/yan kontrol, dar ekranda iki düzen. 120 Hz sabit fizik adımı. Görsel bütçe: dinamik yaklaşık 6–9 bin üçgen ve önbellekli statik sahne; WebGL için DPR en fazla 1.6, CPU yedekte en fazla 840×630 (kare çizim süresine göre adaptif çözünürlük).
- Tamamen fiziksel X/Z vinç taşıyıcısı, Y yönünde halat sarma, yerçekimi/salınım, halat uzunluğu kısıtı, kütleye göre hız, 3D küresel yaklaşık cisim çarpışmaları, sürtünme, hasar ve sahaya fiziksel teslim. Gömülü buluntuyu temizlemeden kavrama yok. Gerçek rigid-body kütüphanesi değil; özgün kısıt ve çarpışma çözücüsü. Cisim şekilleri görüntüde ayrıntılı modeller, çarpıştırıcıları küresel yaklaşım; zemin kazma/voxel motoru değil.
- WebGL gerçek 3D model ve ışıklandırma; WebGL yoksa **aynı geometri ve fizik** CPU üçgen rasterizer + depth buffer ile çiziliyor. Dış JS/CDN bağımlılığı, yeni müzik veya yeni ortak dosya yok. 23 eser ailesi için özgün 3D modeller; 40 kimlik korunmuş, orijinal V3 atlası hedef/müze görselinde. Beş farklı zemin paleti. Kamera çevirmeli kazı, W/A/S/D/oklar, boşluk, F, Enter, X; tıklama/dokunma ile yönelim.
- Beş katmanın süresi yeni taşıma döngüsüne uygun 75 sn (V3 45 sn); üç ekipman, günlük tohum, serbest kazı, aynı cihazda eşit tohumla sırayla iki oyuncu (bir katman), aynı tohum paylaşımı. Klasik V3'ün salınımlı oyunu ve eşzamanlı iki kişilik modu erişilebilir.

### Doğrulama
- `v4/tests.cjs`: 500 deterministik saha, 40 eser, 3D halat/kavrama/taşıma/tepsiye indirme, gömülü toprak, yerçekimi, kırılganlık/çarpışma, eski ham kayıt değişmezliği, V4 müze birleşimi, günlük taslak ve skor, 100 normal-input turu PASS. Dikkatli otomatik strateji 8/8 eser, 3/3 hedef, 0 kırık ortalama (8 minimum); gerçek insan ölçümü değildir. Tüm eski testler PASS, eski UI testi V3 klasik yoluna taşındı.
- Gerçek Chromium önizleme: WebGL bağlamı kapalı olduğundan CPU z-buffer yedeğiyle 1363×926 masaüstü, 390×844 ve 844×390 iframe viewport düzenleri; yeni geometri farklı açılarda, hedef seçme, kazı toprağı temizleme, Boşluk tuşu, taşıma, fiziki indirme, iki teslim 280 puan/2 eser, mola/numerik devam kaydı ve sayfa yenilenmesinden taslak geri yükleme doğrulandı. İlk yatay düzende kontrol kayması giderildi ve aynı çevre içinde tekrar görüldü. Önceki V3'ün 2D bakışından farklı olduğu için aynı 3D kamera ile V3 A/B mümkün değil.
- Bulut CPU önizleme zaman aralıkları dalgalı: 328 karede ortalama ~8.8 FPS, p95/p99 ~1016 ms (sekme/önizleme kısıtları dahil; cihaz ölçümü değil). O ortamda 3D oynanışı tamamladım fakat akıcılık kabul kapısı karşılanmış sayılmaz; adaptif CPU çözünürlüğü eklendi. GPU WebGL gerçek cihazda, fiziksel iPhone/Android, en az 6 boyut, VRAM, kararlı FPS/frame time, uzun oyun, ses dinleme, iki oyuncu uçtan uca ve gönüllü tekrar oynama testleri bekliyor. Açıkça profesyonel yayın adayı kalite kapısı tamamlanmadı; yalnız sahibi olan özel test adresinde kullanıcı incelemesi.

## V5 — Altın ve Eser Avı (28 Aralık 2026)
Batu'nun geri bildirimi: V4 vinç simülasyonu oyunun zamanlamaya dayalı karakterini kaybetti. V5, Kazı Var'ın kendi klasik tek tuş kanca döngüsüne geri döner. Başka bir oyunun grafikleri, seviyeleri ya da sesleri kullanılmadı. V4 ayrı vinc.html, V3 klasik.html; eski paylaşımlar orijinal sürüme yönlendirilir.

- Yandan sabit kamera, 840×640 mantıksal alan; 52 oyun birimi/metre gösterim ölçeği. Özgün 3D WebGL modelleri ve yandan okunaklı katmanlı mahalle. GPU yoksa yazılım Z-buffer ile gerçek geometri. Fizik 120 Hz, üç eksenli süpürülen küre çarpışması, kütleye bağlı makara ivmesi ve yaylı yük salınımı; X/Z serbest vinç simülasyonu değil, zamanlama için kısıtlı atış doğrultusu.
- 5×45 saniye, 8 eser/katman, 3 puan bonusu (küçük/büyük altın ve kristal), 2 taş ve 1 su borusu, Kuzgo karşı hamlesi, ardışık buluntu serileri (%30 tavan), katman puan hedefi bonusu, dört olası donanımdan üç seçim. Altın ve kristal koleksiyon kimliği değildir. Masaüstünde boşluk/aşağı ok/fare, dokunmatikte saha veya ana düğme. Süre dolunca sonraki katman; iki kişide aynı tohumda sırayla beş katman.
- Kahverengi katmanlar ve altın rengine karşı okunabilirlik, alt katman hedef halkaları, mevcut özgün Dede ve eser atlası, mevcut ses profili; fazladan müzik eklenmedi. Eski sürümler saklı. Kayıt anahtarı V5 ayrı; V1/V2/V4 eser birleşimi, önceki skor/taslaklar değişmez.
- Otomatik kanıt: 2500 deterministik saha, 30 tam sefer (1787 atış, 1670 buluntu, puan 13783–15024; bot stratejisi, insan başarısı değil). Hafif yük çekişi 0.58 s, ağır 1.28 s, yağlı ağır 0.86 s. 40 kimlik, uzaklık, çakışmasız yerleşim, rock/fragile/glove/bonus/kayıt PASS. Simüle DOM: klavye/dokunma, mola/yeniden açma, üç mod, beş katman ve dört donanım, 40 müze kartı, iki tam düello turu PASS. V1/V2/V4 eski regresyon paketleri PASS. 
- Gerçek renderer masaüstü 656×500 ve 390×297 yazılımsal raster testinde çizim üretip incelendi. 120 sabit sahne kareleri (Node CPU, DOM/browser/ekran kopyalama dahil değil) yaklaşık 0.46 ms ortalama, p95 0.63 ms, p99 1.68 ms; bu **oyuncu FPS ölçümü değildir**. Yerel tarayıcı erişimi güvenlik politikasıyla engellendi; gerçek tarayıcı akışı, WebGL/GPU/VRAM ve fiziksel telefon test bekliyor. Kullanıcı oynama onayı, altı boyut ve ses/gerçek cihaz kalite kapısı açık. Main/yayın yok; yalnız özel test alanı.
