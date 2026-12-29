# Kazı Var V7 — Canlı Kazı (28.12.2026)
**Aday. Ana dala/canlı oyuna uygulanmadı.** Kullanıcının onayladığı V6 üzerine Dede animasyonu, müzik ve efekt iyileştirmesi. Motor, kayıt şeması ve 40 eserlik müze aynı; diğer oyunlar değişmedi.

- Dede'nin özgün dört yeni pozu (makara A/B; ağır yük; sevinç), salınım, sarsılma; motor durumuyla senkron makara ve Kuzgo kanadı.
- Toprak, kaya, su, altın, kristal halkaları ve parçacıkları; puan geri bildirimi, seri ve hedef/bonus uyarıları; son 10 saniye sesli geri bildirim. Parçacık üst sınırları, azaltılmış hareket tercihine uyum.
- Sound ile özgün 48 s Anadolu esintili enstrümantal arka plan müziği; kısa giriş/son çapraz geçişi, MP3. Sekiz özel efekt kesiti (atış, altın, taş, kristal, sandık, uyarı, başarı, başarısızlık). Diğer olaylarda mevcut lisanslı portal efektleri. Müzik tercihi ayrı, genel ses kapalıysa müzik de kapalı. Müzik ilk gerçek etkileşimden sonra başlar; mola/sekme gizleme sırasında durur. Efekt geldiğinde müzik kısılır.
- Üretilen sesler WAV üzerinden süre, seviye, sinyal boşlukları ve MP3 çözümleme açısından kontrol edildi; sesli dinleme bu ortamda desteklenmedi. Bu nedenle son miks için kullanıcının dinleyerek onayı gerekli.

## QA
- V6 motor 6000 saha / 90 otomatik tam sefer (30 adet 15 katmanlık ustalık) PASS; V5/V6 kayıt uyumluluğu, bozuk kayıt, 40 müze eseri PASS.
- V7 UI simüle DOM: ilk atış, klavye/dokunma bağlantısı, 4 eğitim, 4 mod, mola, müze, yükseltme ve 2 kişilik yarış PASS.
- V7 ses durum makinesi mock WebAudio: ilk etkileşimden önce sessizlik, tek döngü, efekt, fallback, mola/geri dönüş, tercih, odak, genel ses kapatma PASS.
- Gerçek Chrome PC (1348×926): MP3'ler çözüldü, 5 sprite hazır, yeni Dede pozu değişti, atış ve ses sayacı çalıştı, mola ile döngü durdu, müzik tercihi kapatılıp açıldı, oyun kaynaklı konsol hatası yok.
- Chrome 390×760 mobil iframe: eğitimde altın 135 puan; atış, grab, altın, yıkama ses olayları; animasyon ve 3D parçacıklar; 370 px saha. Chrome 844×390 yatay iframe: atış, animasyon, ses döngüsü ve 434 px saha; oyun kaynaklı konsol hatası yok.
- Fiziksel Android/iPhone cihazı ve ses çıkışı dinleme testi yapılmadı. Tarayıcı CPU render yolunda; gerçek GPU/FPS kabulü fiziksel donanım gerektirir. Gösterim sırasında iframe'ler eşzamanlı render etti; gözlenen FPS donanım ölçümü değildir.

## Değişiklik sınırı
Sadece `kazi-var/index.html`, `kazi-var/v7/`, `kazi-var/sanat/v7/`, bu rapor. V6 fizikleri ve eski kayıtlar değiştirilmedi. Özel test bağlantısı sahibi dışında erişime açılmadı; canlı site için V7 onayı beklenir.
