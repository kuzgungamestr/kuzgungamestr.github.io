# Kuzgun Online V2 • 31 Aralık 2026

kg-kuzgun-online · 9d3c5fa2f2ee05c67d1859818f2a68032eac46dd · codex/ko-v2-acik-odalar

Aday kapsamı ortak lobi ve bağlantı. Özel odalar listelenmez. Hızlı eşleşmede yeni açılan odalar için ayrı bir katılım kimliği üretilir. Liste yalnız bu kimlik ve doluluğu içerir. Dolu, başlamış, süresi geçmiş veya bağlantısı kopmuş oyuncusu olan odalar dışarıda kalır. Okey'de doluluğu yüksek oda önceliklidir. Katılım sunucu işleminde yeniden doğrulanır.

## Yerel testler

- Sekiz oyunda son koltuğu iki istemci aynı anda istedi. Her yarışta yalnız biri katıldı, diğeri hata mesajı aldı.
- Mangala özel odası listeden gizlendi. Açık oda üzerinden katılım ve ağ kapatılıp açıldıktan sonra aynı tahtadan devam geçti. 320, 390, 430, 740 ve 1366 genişliklerde yatay taşma yok.
- Sunucu mesajları 12 saniye engellendiğinde yeni bağlantı aynı oda koduna döndü.
- Okey'de dört farklı el, beşinci istemcinin reddi, sıra dışı hamle reddi ve üçüncü koltuğun aynı elle dönmesi geçti.

Node 24, ws 8, chess.js 1.4.0 ve @electric-sql/pglite 0.6.4 ile kökte node deploy/tests/local.mjs çalıştır. Aynı ağ ortamında node deploy/tests/room.mjs ve node deploy/tests/public.mjs, Python Playwright ile deploy/tests/browse.py ve deploy/tests/drop.py çalıştır. CHROME yürütülebilir tarayıcı yolu.

## Sınırlar

Otomasyon gerçek telefon ve oyuncu testi değildir. V2 için üretim gecikmesi ölçülmedi. Canlı V1 ölçülerini V2 sonucu olarak kullanma. HRAFEL OS 401. Onay sonrasında mevcut v2 veritabanı yordamını koruyarak yalnız lobby.sql eklenir, sonra sunucu ve online istemci dağıtılır. deploy/ klasörünü Pages'e taşıma.

## 2 Ocak 2027 · PR #44 · 5db7b35

Uygulanan SQL sürümü 20270102055926. ko_live_v3 işlevi yalnız service_role için açık. Mevcut ko_live_v2 ve diğer işlevler korunur. Geçiş öncesinde mevcut Edge sürümü 6. Bu dizin siteye dahil edilmez.

- Özel davette ilk süre 30 dakika. Katılımda 30 dakika yenilenir. Rastgele oda için süre 2 dakika. Bekleme aşamasındaki özel odaya kurucu çevrim dışıyken de katılım mümkün.
- Deno 2.9.10 üzerinde WebSocket yükseltmesinden sonra başlık okuma ilk çağrıyı düşürdü. Hız sınırı için gereken başlıklar yükseltmeden önce okunuyor. Reddedilen köken 403 döndü.
- PostgreSQL 17.12 ve yerel Deno ile Chromium ve WebKit üzerinde 8 oyunun 8'i geçti. Son koltuk yarışında iki istekten biri kabul edildi. Okey'de 57 farklı taş, 5. kişinin ve sıra dışı hamlenin reddi, aynı ele dönüş geçti.
- node deploy/tests/lobby-isolated.mjs tek işlem için SQL üretir. ko_live tablolarının boş geçici kopyalarını kullanır. Aynı test Supabase üzerinde de geçti. Asıl işlevin gövdesi ve izinleri ayrıca doğrulandı.
- node deploy/tests/permissions-local.mjs için aynı makinede yalnız test verisiyle çalışan oyun ve sohbet uçları gerekir. Oyun 8961, sohbet 8962. Sekiz rastgele oda için her iki kullanıcının yazı ve ses izinleri kapalı kaldı. Serbest yazı, WebRTC sinyali ve kayıt iletimi 403, hazır söz başarılı. Yerel kota dakikada 60 bağlantı. Uzun test grupları arasında kotanın yenilenmesini bekleyin.
- Ses aktarımı iki Chromium oturumu arasında sanal mikrofon ile denendi. Fiziksel mikrofon veya oyuncu kabulü sayılamaz. Gerçek telefon ve mobil ağ geçişi bekliyor.
