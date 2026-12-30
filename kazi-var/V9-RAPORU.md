# Kazı Var V9.1 — aday kalite raporu

**30 Aralık 2026, görev kg-kazi-yenileme.** Kullanıcıya ait V8 mobil ekranlarında sahne ve hedef görselleri boş geldi; kullanıcı menü ve tasarım dilini reddetti. Kesin cihaz/HTTP nedeni doğrulanmadı.

- Menü ve oyun arayüzü Kuzgun sahne-öncelikli lacivert/sarı diline geçti; masaüstünde sahne yanında kontroller, mobilde sahne üstte, kanca düğmesi ve hedefler hemen altında. Mevcut 3D fizik, 40 eser, kayıt anahtarı/biçimi, ses ve diğer modlar değişmedi.
- Önceki V9 özel Sites testinde sahne/atlas için mevcut artwork'ün gömülü kopyaları kullanıldı. GitHub adayında yalnız mevcut repo görsellerinin URL'leri vardır; yeni gömülü kopya GitHub'a gönderilmedi. V9.1'de ana sahne dosyası yoksa mevcut mahalle.webp ve en son renkli zemin; atlas yüklenmezse anlamlı hedef sembolleri, yeniden deneme ve kaynak değişiminde gerçek ikonlar kullanılır.
- Tarayıcı kontrolü: önceki V9 masaüstü 1363×936, 390×690, yatay 844×390; V9.1 390×690 normal ve iki görseli kasıtlı eksik bırakılan ayrı yerel fikstür. Normalde gerçek ikonlar; eksik durumda yedek mahalle ve hedef sembolleri, kanca atışı ile otobüs bileti +100, normal görünümde aynı 100 puanlık kayıtla devam. Yanlış pozitif yok: bunlar Chromium boyut testleri, fiziksel iPhone/Safari veya GPU ölçümü değil.
- Node UI mock: 4 eğitim adımı, klavye/touch, 4 mod, kayıtlar, 5 katman & yükseltme, 40 müze kartı, iki oyuncu, ölçüm adaptörü PASS. Kayıt ve V7 ses testleri PASS. 6000 saha/90 bot seferi V9 öncesi geçen değişmeyen fizik motoru regresyonu.
- Özel test sürümü erişimi yalnızca sahibi. Canlı main ve diğer oyunlara dokunulmadı. Gerçek iPhone'da ve oyuncu onayında son kontrol gerekiyor. Onaysız merge/yayın yok.
