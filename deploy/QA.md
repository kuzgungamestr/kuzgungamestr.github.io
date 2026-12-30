# Kuzgun Online · Masa oyunları

30 Aralık 2026 · kg-kuzgun-online · e19424bafb280087bdfd2e8b0637dcf7524ad61e

## Kapsam

Ortak lobinin sekiz oyun bağlantısı var. Satranç, Tavla ve Mangala iki koltuklu, Okey dört kişilik. Özel oda, kod, arkadaş daveti, eşleşme, hamle sırası ve rövanş ortak. Okey dört insan oturumu gerektirir. Otomatik rakip yok. Lobi içindeki sade masalar ayrı oyun sayfalarıyla kayıt paylaşmıyor. Bağımsız oyun dosyaları, mevcut Mangala davetleri ve ayrı Satranç çalışması korunuyor.

## Yerel kanıtlar

- Node 24, PGlite ve WebSocket ile test. Her motorda 20 tam oyun. Her hamle sonrası durumu JSON üzerinden geri yükleme, yanlış sıra ve tekrarlı hamle kontrolü. Satrançta kısa mat senaryosu tekrarlandı. Bu sayı farklı açılış sayısı değildir.
- Chromium dokunma emülasyonunda Satrançta mat ve renk değişen rövanş, Mangala’da iki hamle arasında yenileme, Tavla’da pul seçimi ve oynama doğrulandı.
- Okey’de 390×844, 320×568, 740×390 ve 1366×768 oturumları bir tur oynadı. Yenileme sonrası elde 14 taş vardı. Ayrı protokol testinde 57 farklı başlangıç taşı, dört kişilik oda sınırı, koltuk ve el koruma, yanlış sıra ve görünümde diğer ellerin bulunmaması doğrulandı.
- Portal sekiz rota, Mahalle Maçı çift ekran ve mola, Kutu Kapışması tam tur, arkadaş daveti ve rövanş, Fener ve Poyraz rol ve konum eşleşmesi geçti. 500 Plaka ve 100 futbol motor testi geçti.
- Canlı dört oyunlu sürümde ayrı kesinti kontrolünde oda kodu değişmedi. Fiziksel telefon, gerçek mobil ağ geçişi, üretim üzerindeki sekiz oyunlu sürüm ve yük testi bekliyor. HRAFEL OS 401.

## Tekrar

Kopyanın kökünde Node 24, chess.js 1.4.0, ws 8 ve @electric-sql/pglite 0.6.4 kullanıldı. Python Playwright için CHROME değişkeni Chromium yolunu alır.

- `node deploy/tests/masa.mjs`
- `node deploy/tests/local.mjs` açıkken aynı makinede `node deploy/tests/room.mjs` ve `python deploy/tests/mobile.py`

## Dağıtım sınırı

Yayın onayı sonrası mevcut ko_live şemasını karşılaştır. Yeni masa.sql yalnız iki ek koltuk ve ko_live_v2 yordamını ekler. Mevcut ko.sql ve presence.sql tekrar çalıştırılmaz. Eski sürümdeki oturumları gözet. Sunucuda deploy/deno.json içindeki chess.js bağımlılığıyla birlikte deploy/ altındaki 10 JavaScript modülü kullanılır. GitHub Pages için yalnız portal ve online istemci dosyalarını taşı. Sunucu ve testler aday dalında kalmalı.
