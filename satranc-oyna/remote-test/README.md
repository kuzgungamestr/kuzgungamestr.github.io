# Satranç özel internet test adayı — uygulanmadı

Bu paket yerel V2 semantiğini izole, şifreli davet kodu ve tek işlemli karşılaştır-değiştir (CAS) katmanıyla Supabase Edge'e taşımak için taslaktır. **Henüz hiçbir uzak veritabanı veya fonksiyon değiştirilmedi.** Mevcut Kuzgun Oyun projesi aktif, yerel kaynakta Mangala ve Kelime Rotası işlevleri ayrı; mevcut kuzgun_rank_internal şemasına yazma yok.

## Kesin kapsam (yalnız Batuhan açık özel test onayı ve ücretsiz kota doğrulaması sonrası)
- Yeni `kuzgun_chess_test_internal.state` özel şeması ve yalnız service_role çağırabilen iki SQL RPC. Anon/authenticated erişim yok, RLS açık. Başlangıçta gate boş/süresi geçmiş, istek hakkı 0. Gerçek test kodu (48 rastgele hex / 192 bit) sadece kullanıcıya özel kanaldan verilir; kaynak veya ortak göreve ham kod, token veya secret yazılmaz. Sunucuda sadece SHA-256.
- Yeni `kuzgun-chess-test-v1` işlev adı yalnız yokluğu tekrar teyit edilirse; mevcut fonksiyonların yerine yazma yok. Test arayüzü ayrı özel Site önizlemesinde kullanılacak; kesin HTTPS origin allowlist, wildcard ve null origin yok. İşlev platformda public URL'ye sahip olacak ama tüm veri işlemleri kişiye verilen kod ile kapalı. JWT gereksinimi ve key seçimi yayımdan önce test edilmelidir. Secret/service role key yalnız Edge ortamında, istemciye girmez.
- Gate açıkken azami 1800 doğrulanmış okuma/istek denemesi (CAS yeniden denemeleri dahil), 6 saat sona erme, 12 misafir, 8 oda, 512 KiB durum; tarayıcı 3s poll, görünmeyen sekmede poll yok. Endpoint'in geçersiz çağrıları da sağlayıcı faturalama sisteminde istek sayılabilir; **kesin ücretsiz plan ve mevcut tüketim doğrulanmadan deploy yok**. Kullanım limitleri üretim veya DDoS garantisi değildir.
- İki cihazda kullanıcı gerçek oynayacak. Sadece özel test skoru; gerçek kullanıcı trafiği/ulusal sıralama yok. Uzak veriler ayrı, test profili/oda saklama süresi 6 saat; test bitince yeni şemadaki gate kapatılır, test verisi silinmesi için kapsam doğrulanır.
- Rutin okuma ve yerel test sırasında mevcut servislerin tabloları/rolleri/ayarları, kuzgungames.com.tr canlı içeriği, HRAFEL OS, reklamlar, ücretler değiştirilmez.

## Yerel kanıt
`node remote-test/test-edge.mjs`: iki eşzamanlı istek, stale CAS, tek Elo, yanlış kod ve kapalı origin, gate iptali, ham token saklamama.
`node remote-test/test-sql.mjs`: @electric-sql/pglite 0.6.4 yerel PostgreSQL WASM (veri yok), RLS/role izinleri, kapalı başlangıç, doğru ve yanlış gate, request quota, eski revision reddi. PGlite paketi kaynak depoya eklenmez; test için npm pack ve pglite-package dizinine çıkar.
`index.ts` Edge runtime üzerinde henüz deploy/çalıştırma yapılmadı; CORS listesi adayda bilerek boş. Dağıtım dosya listesi index.ts, edge.mjs, core.mjs, rules.mjs (chess importu ./chess.mjs'ye ayarlanır), chess.mjs vendor, BSD lisansı. Özel Site kaynak paketi public/ içinden hazırlanır ve yalnız kendi test endpoint meta ayarı eklenir. Gerçek ortamda izin ve erişim ayrı doğrulanır.

## Geçiş kapısı
Bağlantı ve proje health sağlıklı. Plan/usage faturası MCP get_project/list_projects ile gösterilmedi; dashboard giriş istedi. Ücretsiz plan/limit net değil. Yeni ücretli proje açma, ödeme, plan yükseltme yok. Kullanıcı onayı ve kota doğrulanınca sadece yukarıdaki test alanı, sonra iki gerçek cihaz, ipucu olmadan maç, reconnect, kayıt ve güvenlik kontrolü. Nihai oyun yayını ayrıca onay gerektirir.
