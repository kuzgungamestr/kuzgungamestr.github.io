# HRAFEL QA

GitHub Actions içindeki quality işi yalnızca okur ve test eder. Canlıya dağıtım yapmaz. Ana dala gelen PR, main ve qa/ dalı gönderimleri için tasarlanmıştır. Ana dala alınmadan diğer dallar bu denetimi devralmaz. Doğrudan main gönderimi öncesinde engelleme için dal koruması ayrıca gereklidir.

## Kanıt

Çalıştırma sayfasındaki hrafel-qa paketini açın. index.html yerel filtreleme sunar. summary.json sürüm, zaman, hatalar ve profil bazlı sonuçlar içerir. Saklama süresi beş gündür. PR koşusunda ilk ebeveyn ana dalı temsil eder. Üç profilin ekran görüntülerinde piksel başına renk kanallarından en az birinde 32 birimi aşan değişimler sayılır. Yüzde 5 fark inceleme işaretidir. Animasyon ve içerik değişikliği de bu eşiği aşabilir. Mobil genişlikler 390 ve 412, masaüstü 1366 pikseldir. Android etiketi Chromium mobil emülasyonudur.

## Sınırlar

İzole QA kökeninde ağ istekleri dosyadan karşılanır veya iptal edilir. Dış hizmetlere, gerçek oyuncuya ve sunucuya ihtiyaç yoktur. İşaretli oyun sayfaları otomatik keşfedilir. Yeni sayfada ortak game-touch.css bağlantısı ya da hrafel-game meta işareti kullanın ve game-touch.cjs listesini güncelleyin. CSS kontrolü her sayfada çalışır. Yeni özel etkileşimler için qa-play.cjs dosyasına doğrulama ekleyin.

Oyun betikleri yalnızca Dolmuş ana sayfası, Fener ana sayfası ve Mangala online senaryolarında çalışır. Diğer görüntüler başlangıç HTML ve CSS durumunu gösterir. Dolmuş direksiyon komutu ve hızlanma klavye ile sınanır. Radyo seçimi sesin duyulduğunu kanıtlamaz. Mangala sentetik bir 503 sonrası aynı masaya dönmelidir. Kısa FPS örneği, JS bellek tahmini ve izole yükleme süresi laboratuvar göstergeleridir. Eksik profil veya hatalı senaryo başarısız sonuç verir. Yatay taşma ve performans uyarıları inceleme gerektirir.

## Yayın

Ana dalda PR ve güncel aday için GitHub Actions kaynaklı quality kontrolü zorunlu olmalıdır. Yöneticinin etkin kuralı doğrulaması gerekir. Test sonucu yayın onayı vermez. Batuhan kararından önce cihazda uzun basma, kopyalama, ses, gerçek bağlantı ve oynanış ayrıca incelenir. HRAFEL OS görevine aday SHA, koşu bağlantısı ve açık bulgular kaydedilir. Bu iş akışında OS erişim anahtarı ya da otomatik onay yoktur.

## İkinci aşama

Üç profili de aynı test koduyla önce ilk ebeveynde, sonra adayda çalıştırın. İlk turda GITHUB_SHA referans SHA, QA_OUT qa-before, QA_ROOT referans dizinidir. İkinci turda GITHUB_SHA aday SHA, QA_BASE ilk ebeveyn SHA olmalıdır. Yanlış referans SHA veya karşılaştırmasız profil hata verir. Yeni rota için referans yoksa inceleme işareti çıkar.

Dolmuş hızlanırken 64 × 36 örnekte en az 12 pikselin değişmesi gerekir. Fener ve Poyraz'da mobilde genel görünüm düğmesi, geniş masaüstünde M kısayolu ve tüm profillerde efekt düğmesi iki yönde sınanır. Yalnız Fener testinde gömülü ses paketleri için connect-src data: izni kullanılır. Dış bağlantılar kapalı kalır. Web Audio çıkışına paralel ölçümde 0,0001 üstü tepe aranır. Sessizlik inceleme uyarısıdır. Bu ölçüm hoparlörü, doğru sesi veya görsel kaliteyi doğrulamaz. Bozuk düğme, sabit kare, sessiz ve sesli örnekler qa-signals.test.cjs ile ayrıştırılır.

Yükleme en az %50 ve 250 ms birlikte artarsa rapor işaretler. p95, aynı profilde yükleme süresi alınan rotaların 95. yüzdeliğidir. Tek koşu karşılaştırmasıdır. Hata olursa Actions açıklaması koşu bağlantısını gösterir. Dış mesaj gönderilmez.

Paketin hrafel-os.json dosyası hrafel-qa/v2 şemasıyla aday ve referans SHA, koşu kimliği, geçiş sayıları, sorun ve profil özetlerini taşır. OS tarafında salt okunur içe aktarma ayrıca gerekir. Eksik paket, başarısız adım veya uyuşmayan SHA başarı sayılmaz. Sonuç için Actions işinin nihai durumunu kontrol edin.

## Yerel çalıştırma

Node 22, Playwright 1.56.1 ve pngjs 7 kullanılır. Bağımlılık kurulumu ve sıralı komutlar .github/workflows/hrafel-qa.yml içindedir. GITHUB_SHA değerini denenen sürüme ayarlayın ve boş çıktı klasörü kullanın. QA_ROOT yalnızca karşılaştırılacak oyun kopyasını belirler. QA_OUT varsayılanı qa-out, QA_BEFORE varsayılanı qa-before klasörüdür.
