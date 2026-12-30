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
