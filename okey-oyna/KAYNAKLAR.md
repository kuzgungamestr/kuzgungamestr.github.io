# Okey: kaynaklar ve tasarım kararları
- Var olan düz Okey kural motoru (engine.js) ve 12 özgün günlük ıstaka korunur. Yeni bahçe motoru yalnız zorluk, 20 puan, ıstaka yerleşimi ve rakip sinyalini ekler. Bahis/para yok.
- GameGene, Wilmot's Warehouse (Richard Hogg, 2019), oyuncunun kendi sınıflandırması: https://gamegene.app/library/records/claims/2b88ac97-d184-4088-9882-271f23b95aff — kendi taş düzeni, isteğe bağlı diz.
- GameGene, Balatro (LocalThunk, 2024), sonlu ana mod dengesi: https://gamegene.app/library/records/claims/904f127b-997c-40e2-b064-d4754a3d280b — sınırlı maç; parasal mekanik alınmadı.
- GameGene, Into the Breach (yapımcı açıklaması), önceden görülebilen ve değiştirilebilen tehdit: https://gamegene.app/library/records/claims/98952372-772d-4323-8b64-3613851a3bae — Kuzgo gerçek/yanıltıcı sinyal verir, oyuncu taşını tutabilir.
- Gerçek ses paketi: SESLER.md, portal/tools/sesler/okey.json; mevcut kayıtlar ve tek tek doğrulanmış CC0 Kenney Impact Sounds, Ittaisha Waves bouncing on port #399652.
- Eski kayıt ve paylaşım bağlantıları için eski.html ve değişmeyen engine.js/game.js/puzzles.js/puzzle-ui.js/style.css.

## Okey taşlarının fiziksel tasarımı (26 Aralık 2026)
- Star Oyun Gold: https://www.staroyun.com.tr/urun_detay/472141020141001/star_gold_plastik_okey_takimi/ — kalın ve büyük rakamlı melamin taş.
- Helena Wood Art Classic Oval: https://helenawoodart.com.tr/products/classic-oval-okey-takimi — melamin taş ile masif ahşap ıstaka.
- Standart taşın 2,5×4 cm oranına yaklaşan özgün 5:8 çizim; ürün görseli, markası veya deseni kopyalanmadı. Fildişi yüzey, nötr kalın kenar, ayrı renkli rakam, özgün sekiz yapraklı sahte okey işareti. Renk işaretleri ayardan isteğe bağlı; ekran okuyucu her taşın rengini ve değerini okumaya devam eder. Gösterge, gelen taş, uçuş ve sonuç aynı yüzeyi kullanır.

## V208 masa ve kural referansı
- [Okey Evi – Oyun Kuralları](https://okeyevi.com.tr/OyunKurallari.aspx): 106 fiziksel taş; aynı renk ardışık seri, farklı renk aynı sayı per, yedi çift, gerçek ve sahte okey. Mevcut motorun fiziksel kimlikleri ve per çözümü ayrı regresyon testleriyle doğrulandı.
- Halil Usta ve Rıza Dayı, Kuzgun için ayrı üretilmiş özgün kurgusal çizimlerdir; gerçek kişi veya başka oyunun görseli kullanılmadı.
- V209 Halil Usta ve Rıza Dayı: önceki portreler yerine Kuzgo'nun sağlanan özgün çiziminden stil referansıyla yeni özgün 2B animasyon çizimleri; OpenAI ImageGen ile iki büstlük sayfa, saydam kesit ve WebP küçültme. Gerçek kişi yok; Kuzgo aynı orijinal dosyadan omuz/bel üstü kadrajlandı. 

## V211 — per boşlukları ve mobil ıstaka (26 Aralık)
- Kullanıcı 20:24–20:25: Diz gerçek perleri boşlukla ayırsın; telefonda taşlar ve dokunma alanı büyüsün.
- Aynı 28 mantıksal yuva ve eski kayıt anahtarı korundu. Diz, tamamlanan perleri (ya da ileri çift elini) ayırır; görünüm portrede gereksiz boş uç yuvalarını gizler. 10–14 fiziksel sütun, dolu yuva asla gizlenmez. 390 piksel ölçümünde 35.7×51.0 taş (11 sütunlu ara aday 32.3×46.1), 430’da 39.6×56.5. Dokunmatik sürüklemede taş yukarı kalkar; masaüstünde gerçek sürükleme aynı kalır.
- 1000 sıralanmış el, 20 tam model eli, 60 soldan alma, eski kayıt ve fiziksel kopya kuralları. Gerçek 390 tarayıcıda iki tam el, gerçek sürükle-bırak ve 320/390/430/740/1000 piksel yerleşim. Mevcut sesler, rakipler, oyun motoru kuralları ve paylaşım adresleri değişmedi. Fiziksel iPhone testi değildir.

## V212 — yan oturma ve doğal bekleme tepkisi (26 Aralık 20:42)
- Batuhan: dört kişilik masanın üç rakibi tam karşı, sol ve sağ olmalı; çok beklerse amcalar baloncukla konuşsun.
- Portre sahne: Kuzgo üstte, Halil ve Rıza yan kenarlarda; ıstakaları dikey ve içe bakar, çayları aşağıda. Bilgisayar sahnesi aynı. 13 sn hareketsiz oyuncu sırası için Halil, 32 sn için Rıza; kısa dört saniye, gerçek taş çekme/atma aşamasına özgü, en fazla iki, ceza yok. Dokunma ve klavye, sıra geçişi, mola, sekme, hızlı mod ve hareket beklemeyi sıfırlar.
- Gerçek 390 tarayıcıda Halil çekiş ve atış mesajları, Rıza ikinci mesajı, Diz ile kapanma, mola ile kapanma, 9 tur ve sonuç doğrulandı. 320/430 ve 1000 PC ölçüleri korundu. Motor, sesler ve kayıt anahtarları değişmedi.
- 31 Aralık: eski.html gece çay bahçesi görünümüne geçti (eski-bahce.css, style.css üstüne gelir). Motor, bulmacalar ve kayıt anahtarları değişmedi. Istaka ekranındaki Kuzgo yalnız yorum yapar.
