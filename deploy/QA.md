# Kuzgun Online · Plaka Kapışması ve bağlantı testi

30 Aralık 2026 · kg-kuzgun-online · Taban d34a060f2f2b640aabf589edc3caa1d72978ef99

## Kapsam

Plaka Kapışması portalın Online filtresinden ve lobiden açılır. Bağımsız oyunun dosyaları aynı kaldı. Sunucu iki oyuncuya aynı 10 soruyu verir. Her doğru 1 puan, eşitlik beraberlik. Sonuçta cevaplar incelenebilir. Sunucu tekrar gönderilen cevapları sıra numarasıyla reddeder.

## Yerel kanıt

- 500 otomatik düelloda aynı seçenekler, 10 farklı il, geçersiz ve tekrarlı yanıt, beraberlik ve kazanan kontrolü geçti. Futbol motoru 100 tur geçti.
- İki Chromium oturumunda dokunma ile tam maç, dördüncü soruda yenileme, karşılıklı sonuç, rövanş ve arkadaş daveti geçti. Son maç 2–5 ve 5–2 olarak gösterildi.
- 320×568, 390×844, 430×932, 740×390 ve 1366×768 boyutlarında soru ekranında yatay taşma yok. İlk yanıt düğmesi en az 44 piksel.
- Eski istemci sunucudan gelen mesajlar engellendiğinde tek bağlantıda kaldı. Yeni istemci yanıt bekleme süresi aşılınca yeniden bağlandı, kod korundu. Aynı güncellemede oda kapanışı davetten önce işleniyor. Çevrim dışı arkadaşlar pasif görünüyor.
- Kutu 6600–5500, üçüncü kişi reddi, rövanş, davet ve arkadaş silme geçti. Fener ve Poyraz yenileme sonrası iki ekranda [232,333]. Mahalle Maçı çift istemci, mola, devam ve çıkış geçti. Dört portal rotası eşleşti.
- Bağlı profil sayısı ilk sorguda önbellek nedeniyle sıfır görünebiliyordu. Gecikmeli yenilemede üç test profili görüldü. Gerçek oyuncu ölçümü yapılmadı.

## Tekrar

Node 24 ile `node deploy/tests/plaka.mjs`. Yerel kopyada ws ve @electric-sql/pglite ile `node deploy/tests/mock.mjs` çalıştır. Aynı ağ alanında Python Playwright ile `python deploy/tests/plaka.py` ve `python deploy/tests/drop.py` çalıştır. CHROME değişkeni isteğe bağlıdır. Test sunucusu yalnız yerel kullanıma yöneliktir.

## Yayın

Önce kuzgun-online-v1 için index.js, plaka.js, games.js, frames.js, derbi.js, football.js birlikte dağıtılmalı. Var olan SQL tekrar uygulanmamalı. deploy/ statik siteye taşınmamalı. Onay sonrası canlı dağıtım, eski sekmelerle uyum ve iki fiziksel cihazda mobil ağ geçişleri bekliyor.
