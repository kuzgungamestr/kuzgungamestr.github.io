# HRAFEL QA

GitHub Actions içindeki quality işi yalnızca okur ve test eder. Canlıya dağıtım yapmaz. Ana dala gelen PR, main ve qa/ dalı gönderimleri için tasarlanmıştır. Ana dala alınmadan diğer dallar bu denetimi devralmaz. Doğrudan main gönderimi öncesinde engelleme için dal koruması ayrıca gereklidir.

## Kanıt

Çalıştırma sayfasındaki hrafel-qa paketini açın. index.html yerel filtreleme sunar. summary.json sürüm, zaman, hatalar ve profil bazlı sonuçlar içerir. Saklama süresi beş gündür. PR koşusunda ilk ebeveyn ana dalı temsil eder. WebKit ekran görüntülerinde piksel başına renk kanallarından en az birinde 32 birimi aşan değişimler sayılır. Yüzde 5 fark inceleme işaretidir. Animasyon ve içerik değişikliği de bu eşiği aşabilir. Mobil genişlikler 390 ve 412, masaüstü 1366 pikseldir. Android etiketi Chromium mobil emülasyonudur.

## Sınırlar

İzole QA kökeninde ağ istekleri dosyadan karşılanır veya iptal edilir. Dış hizmetlere, gerçek oyuncuya ve sunucuya ihtiyaç yoktur. İşaretli oyun sayfaları otomatik keşfedilir. Yeni sayfada ortak game-touch.css bağlantısı ya da hrafel-game meta işareti kullanın ve game-touch.cjs listesini güncelleyin. CSS kontrolü her sayfada çalışır. Yeni özel etkileşimler için qa-play.cjs dosyasına doğrulama ekleyin.

Oyun betikleri yalnızca Dolmuş ana sayfası, Fener ana sayfası ve Mangala online senaryolarında çalışır. Diğer görüntüler başlangıç HTML ve CSS durumunu gösterir. Dolmuş direksiyon komutu ve hızlanma klavye ile sınanır. Radyo seçimi sesin duyulduğunu kanıtlamaz. Mangala sentetik bir 503 sonrası aynı masaya dönmelidir. Kısa FPS örneği, JS bellek tahmini ve izole yükleme süresi laboratuvar göstergeleridir. Eksik profil veya hatalı senaryo başarısız sonuç verir. Yatay taşma ve performans uyarıları inceleme gerektirir.

## Yayın

Ana dalda PR ve güncel aday için GitHub Actions kaynaklı quality kontrolü zorunlu olmalıdır. Yöneticinin etkin kuralı doğrulaması gerekir. Test sonucu yayın onayı vermez. Batuhan kararından önce cihazda uzun basma, kopyalama, ses, gerçek bağlantı ve oynanış ayrıca incelenir. HRAFEL OS görevine aday SHA, koşu bağlantısı ve açık bulgular kaydedilir. Bu iş akışında OS erişim anahtarı ya da otomatik onay yoktur.

## Yerel çalıştırma

Node 22, Playwright 1.56.1 ve pngjs 7 kullanılır. Bağımlılık kurulumu ve sıralı komutlar .github/workflows/hrafel-qa.yml içindedir. GITHUB_SHA değerini denenen sürüme ayarlayın ve boş çıktı klasörü kullanın. QA_ROOT yalnızca karşılaştırılacak oyun kopyasını belirler. QA_OUT varsayılanı qa-out, QA_BEFORE varsayılanı qa-before klasörüdür.
