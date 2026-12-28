# Kuzgo Kalesi — V6 + 3D aday
Görev: kg-satranc-online. V6 kaynak tabanı: 44d07713ece5fc92db581683736e96fec981278e.
28.12.2026 · ayrı aday; V6 canlı özel test/uzak backend/main değişmez.

## İçerik
- Varsayılan klasik tahta korunur. 3D savaş modu isteğe bağlı.
- İki özgün minyatür tarafı, 6 farklı taş türü, 12 karakter varyasyonu, taş alma halinde hareket ve yakın plan çarpışma. Kan/şiddet görüntüsü yok.
- Sunucu ve chess.js kuralları değişmedi; 3D yalnız görsel. Hamle, saat, derece ve eğitim aynı.
- Savaş animasyonu en çok 1,1 saniye hedefli; kullanıcı atlayabilir veya kapatabilir. Sistem azaltılmış hareket tercihi animasyonu kapatır.
- Eğik ve üstten iki kamera, siyah/beyaz yönü, hedef ve şah tehdidi işaretleri. Klavye için klasik modu seç.
- WebGL2 yoksa otomatik klasik moda dönüş. 3D yalnız istekle yüklenir. Fiziksel iPhone/Android ve gerçek internet performansı bu adayda henüz ölçülmedi.

## Yerel açma
Node.js (V6 gereksinimi; node:sqlite içeren sürüm) ile aday klasöründe `node server.mjs`, ardından http://127.0.0.1:8080.
İki bağımsız tarayıcı oturumunda aynı davet kodu ile yerel masa kurulur. Gerçek kullanıcı trafiği yaratmaz. Sunucu varsayılan olarak bellek içi veritabanı açar.
3D modu seç; taş seçip hedef kareye dokun. İkinci oyuncu klasik modda kalabilir.

## Kaynak ve lisans
- Minyatürler, tahta ve çarpışma animasyonları: özgün prosedürel Hrafel Studio tasarımı. Dış oyun varlıkları kullanılmadı.
- Three.js v0.183.2, MIT: https://github.com/mrdoob/three.js/tree/r183 ; yerel lisans public/three/LICENSE.txt.
- Tür araştırması: Battle Chess, Battle Chess: Game of Kings ve Chess Ultra; yalnız görsel sunum fikri, hiçbir model, animasyon, ses veya kod kopyalanmadı.
- V6 mevcut lisansları, Stockfish, chess.js, bulmaca verisi ve CC0 sesler korunur. Yeni müzik veya ses eklenmedi.

## Test
`node test.mjs` temel kural ve sunucu protokolü.
`python test_3d_ui.py` iki Chromium bağlamı (1120×880 ve 390×850), özel yerel maç; iki tarafta gerçek yasal hamle, tahta senkronizasyonu, 2D–3D geçişi, yakın plan, kamera, hareket kapatma.
`python test_3d_positions.py` ayrı render denetimi: rok, geçerken alma, terfi, at/fil/kale/vezir/şah alışı, tekrar inceleme, WebGL2 devre dışı 2D dönüş.
Python Playwright ve Chromium (ANGLE SwiftShader ile) gerektirir. Test portu 8938; ayrı terminalde PORT=8938 node server.mjs. Test scriptlerinin tarayıcı yolu mevcut QA ortamına özeldir, CHROMIUM_BIN değişkeni ile seçilebilir.
