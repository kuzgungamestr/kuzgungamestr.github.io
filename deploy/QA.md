# Kuzgun Online • 30 Aralık 2026

Görev `kg-kuzgun-online` · Aday dalı `codex/kuzgun-online-tayfa-uyum` · Başlangıç `c78c26e5ebfb4644ea4568ac880477a61f5b5407`

## Yerel doğrulama

Chromium otomasyonu, yerel WebSocket sunucusu ve PGlite üzerinde ko.sql ile presence.sql kullanıldı.

- Ana sayfada Online filtresi üç oyunu, kutu araması tek oyunu gösterdi. Kartların normal oyun bağlantıları korundu.
- Portal, Mahalle Maçı, Kutu Kapışması ve Fener ve Poyraz duraklatma menüsünde 320×568, 390×844, 430×932, 740×390 ve 1366×768 boyutlarında 20 giriş kontrolü geçti. Dokunma hedefleri, yatay taşma ve düğme merkezleri kontrol edildi.
- Mahalle Maçı iki istemcide aynı skorla bitti (Mavi 5–1 Kırmızı). Duraklatma, devam ve rövanş geçti. İlk iki sabit girdili deneme golsüz uzatmada test süresini aştı. Topu takip eden otomasyonla maç tamamlandı.
- Kutu Kapışması 6.400 ve 8.000 puanla tamamlandı. Üçüncü katılım reddedildi. Rövanş, yeniden bağlanma, arkadaş ekleme, silme ve davet geçti.
- Fener ve Poyraz roller ve yenileme sonrası konumlar iki ekranda eşleşti.
- Bağlı oyuncu göstergesinde iki test profili görüldü. Gösterge son 14 saniyede etkin profilleri sayar. Gecikme sunucuya gidiş dönüş süresidir.
- `node deploy/tests/bench.mjs` ile 100 maç simülasyonu ve durum geri yükleme geçti. 20 odada 3.000 karenin toplam JSON boyutu 8.457.125 bayttan 4.873.895 bayta düştü (%42,37). Bu ölçüm ağ gecikmesini kapsamaz.

## Yayın öncesi ve sonrası

Onay alındı. Önce presence.sql, ardından kuzgun-online-v1 ve son olarak portal dosyaları dağıtılmalı. Sunucu kaynakları statik siteye taşınmamalı. Canlıda eski maç daveti, üç oyun, bağlantı kesintisi ve rövanş yeniden sınanmalı. Fiziksel telefonlar, mobil ağ ve gerçek oyuncu davranışı henüz doğrulanmadı.

## Tayfa uyumu
Güncel ana dalda Online menüsüne Kuzgun Online seçeneği eklendi. Mevcut Oda kur ve Tayfa seçenekleri korundu. Beş boyutta girişler yeniden denendi. Lobinin ve Tayfa kurulumunun açıldığı doğrulandı. İki istemciyle tekrar oynanan maç her iki ekranda 3–5 bitti. Duraklatma, devam, rövanş ve çıkış geçti. Tayfa grup maçı test edilmedi.
