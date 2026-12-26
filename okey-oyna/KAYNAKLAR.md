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

## Tek masa, V207 — 101 Okey yerleşiminden alınan fikir
- Kullanıcının istediği 101 Okey Plus yerleşim örneği: https://play.google.com/store/apps/details?id=net.peakgames.Yuzbir ve https://www.zynga.com/games/101-okey-plus/ resmi mağaza/ürün ekranları. Öğrenilen: tek çuha yüzeyi, dört taraflı oturma, ıstaka ön kenarda, göstergenin ve discard alanlarının masada konumlanması. 101 kuralları, para/çip, markalı varlıklar, renkler ve ekran çizimleri kopyalanmadı. Özgün kıyı çay bahçesi, oyuncular ve Kuzgo korundu.
- Üç tasarım seçeneğinden hafif üst perspektifli tek masa seçildi. Yazısız 390×760 ve 1280×720 sahne önceden çizildi. Gerçek oyuncu sayısı ve rakip taş adetleri motordan gelir.
- Üç gerçek görsel tur: (1) ayrı panel ve büyük boş alan kaldırıldı; (2) taş oranı 5:8, masada hedefler, taş uçuşu gerçek koordinata; (3) başlık çakışması, sonucu arka plandaki temsili taşlardan arındırma, küçük yatay yerleşim, yan rakiplerin yüzleri ve 14 gerçek kapalı taş görünümü düzeltildi.
- Mobil soldan Mavi 10 boş 18. slota sürüklendi, aynı taş atılamadı, Kırmızı 1 masaya sürüklendi. PC'de gerçek el ve mobilde iki gerçek el, maç sonu ve tekrar 20 şekerlik el açıldı; eski yerel kayıt korunuyor. 320×640, 390×760, 430×850, 740×390, 1000×600, 1280×720 gerçek görüntü; taş oranları, görünür kontroller, taşıma ve kayıt doğrulandı. Kutu üç ekranıyla ayrı görsel karşılaştırma yapıldı.
