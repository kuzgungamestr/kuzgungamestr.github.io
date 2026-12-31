# Yayıncı dostu oyunlar
25.12.2026 — Batu'nun 24 Aralık 23:37 talebi: Türkçe hızlı tahmin + yayıncı izleyicisi beraber oynasın, her sürüm eskiyle ölçülü karşılaştırılsın.
- Jackbox resmi yayıncı sayfası https://www.jackboxgames.com/jackbox-for-streamers: seyirci etkileşimi, Twitch extension. Words On Stream https://wos.gg/: sohbetten kelime tahmini, yayıncı ekranı, uzaktan katılım. Mekaniğin ilhamı, özgün marka/içerik; kod, logo, varlık ve müzik kopyalanmaz.
- Aşama 1: Plaka ayrı yayın ekranı (16:9, 15/20/30 sn, sabit cevap açıklaması, yayıncı chat'ten seçimi elle işaretler, 10 soru, günlük/yeni deste, normal oyun paylaşımı). Gerçek chat/API bağlanmış değil, izleyici veya otomatik oy uydurulmaz.
- Aşama 2: Şehir Dedektifi (resmi kaynaklardan doğrulanmış yerel ipuçları, kademeli ipucu, yayın ve solo mod, sonuç paylaşımı). Yeni oyun kalite testini geçerse yayınlanır.
- Aşama 3: gerçek chat entegrasyonu için resmi Kick/Twitch API ve güvenli backend/OAuth. Ayrı doğrulama gerekir; üçüncü taraf hesabı açma, credential paylaşma, sahte izleyici olmaz. Sunucusuz sürüm pencere/ekran yakalamayla çalışır; OBS Browser Source aynı tarayıcı durumunu paylaşmaz.
- A/B önce staging; canlı oyuncu deneyimi ancak gerçek anonim/izinli ölçümle. Retention, oyun başlatma/bitirme/tekrar, paylaşım. No payment, no fabricated metrics.

**V1.42 aşama 1 tamamlandı:** Plaka yayıncı ekranı /plaka-oyunu/yayin.html. A/B browser testi EXPERIMENTS.md'de. Manuel chat seçimleri, 10 soru, 15/20/30 sn, pause, reveal, aynı set replay/paylaşım. Kullanıcı ses kalitesini öncelediğinden, kalan tüm mevcut oyunların her birine ayrı ElevenLabs müzik ve seçici efekt tasarımı, gerçek test, eski sesleri aktif kullanımda kaldırma artık birinci öncelik. Yeni tahmin oyunu sonraki.

### V1.47 Şehir Dedektifi
25 farklı il için 75 özgün kısa ipucu; UNESCO Dünya Mirası ve aday kayıtları, kaynağı her cevapta gösterilir (aday alanlar ''Dünya Mirası'' diye etiketlenmez). İlk ipucu 100, ikinci 70, üçüncü 40 puan; 6 vaka/600 puan, sabit günlük set, yeni set ve hedef paylaşımı. Yayıncı 15–30 saniye, manuel chat seçimi ve açıklama; gerçek chat bağlantısı yok. Bütün mevcut 14 oyun korunur. Kaynak rehber: https://whc.unesco.org/en/statesparties/tr/ ve oyun data.js içindeki ilgili 25 doğrudan kayıt.

V1.49: Şehir Dedektifi özel host ekranı https://kuzgungames.com.tr/sehir-dedektifi/?yayin=1. 16:9, 1–4/Space/Enter/F, büyük sayı/cevaplar, pause/cevap/seçim durumları. Pencere yakalama için OBS resmi bağlantısı kurulumda. Doğrudan chat otomasyonu yok, manuel; 5 ekran ölçüleri EXPERIMENTS.md. Sonuç aynı soru setinin solo hedef bağlantısına ve hikâye kartına dönüşür.
