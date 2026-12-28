# Kazı Var V2 — kg-kazi-yenileme / Astra
28 Aralık 2026 · **Yayınlanmamış aday; inceleme ve onay bekliyor.**

## Değişiklikler
- Ayrı sürümlü fizik: 120 Hz sabit adım, süpürülmüş çarpışmada ilk temas noktası, kütleye bağlı ivmelenme ve çekiş, salınım yönünün korunması, sönümlenen cisim salınımı, temas tozu, nadir kaya içi eser (%18).
- Özgün akşamüstü mahalle, katmanlı kesit, daha belirgin farklı eserler, kanca/çıkrık, hedef köşebentleri, kırılganlık uyarısı ve yıkama animasyonu. 40 müze eserinin ID'leri ve bilgileri aynen korundu.
- Günlük/serbest/iki kişilik üç farklı yarım oyun kaydı; günlük tekrar, aynı serbest kazıyı yeniden oynama, rövanş; son 24 kazının kişisel rekoru; üç kalıcı ustalık hedefi ve müzede dönem ilerlemesi.
- Var olan gerçek kayıt sesleri; temas ve çekiş hızına bağlı ses, yeni müzik yok.
- V1 motor/kayıt dosyaları değişmedi. V1 ve V2 oyunlar sürümlerine göre çalışır; V1 k1 bağlantıları, skor ve günlük biletler, yarım oyun ve koleksiyon korunur. V2 kendi k2 bağlantısı ve ayrı saklama anahtarıyla çalışır. Müze iki kaydın birleşimidir. Ortak portal profili, başka oyunlar, canlı sayfalar ve kapaklar değiştirilmedi. V2 müze/skoru ortak profil widget'ına henüz entegre değil.

## QA — doğrulandı
| Test | Sonuç |
|---|---|
| Eski portal/tests/kazi.cjs | PASS (500 çukur, 40 eser, sabit adım, olaylar, kayıt, paylaşım, duel) |
| tests-v2.cjs | PASS (500 V2 çukur; aynı regresyon kapsamı) |
| tests-compat.cjs | PASS (eski ham kaydın bozulmaması, günlük ilk/best, iki sürüm müze, k1/k2, kayıt izolasyonu, bozuk/engelli depolama, havada kayıt/geri yükleme, modlar, rekor, ustalık) |
| tests-ui.cjs | PASS (simüle DOM ve saat ile menü, giriş, mola, devam, üç bağımsız mod, 5 çukur/4 yardımcı seçimli sonuç, müze/ustalık) |
| tests-balance.cjs | PASS (40 seed × 2 strateji, yalnız normal motor girdisi); hedef gözeten 7699,6 ortalama puan / 40,7 eser / 15 hedef / 0 kırık; rastgele 2789,8 / 16,2 / 5,5 / 10 kırık |
| V1 motor, kayıt ve eser katalog SHA256 | bire bir aynı |
| Ses dosyası ffprobe | iki paket sağlam, 20,48 ve 13,06 saniye |
| Çizim | gerçek çizim fonksiyonları bağımsız vektör kayıtçısında çalıştırılıp sahne görseli incelendi; gerçek tarayıcı ekran görüntüsü değildir. |

## Kalan kalite kapıları
27 Aralık oyun kalite standardının gerçek masaüstü/mobil cihaz oynanışı, iki kişilik dokunmatik kontrol, sesin kulakla doğrulanması, performans ve gönüllü tekrar oynama kapıları **henüz tamamlanmadı**. Yerel Chromium çalıştırılabilir dosyası mevcut değil; bulut tarayıcısı yerel HTML protokolünü güvenlik politikasıyla reddetti. Bu nedenle gerçek tarayıcı sonucu olarak sunulmaz. Çevrimdışı tek HTML inceleme dosyası ayrı tarayıcı depolaması kullanır; canlı kayıtlarını değiştirmez. V2 paylaşım bağlantıları ancak onaylı yayın sonrasında canlı sitede çalışır. HRAFEL OS oturum gerektirdi, senkron bekliyor. Kullanıcı onayı alınmadan main'e birleştirme ve yayın yok.

## V3 — Görsel revizyon / 28 Aralık 2026
Kullanıcı V2'nin eski oyuna görsel olarak fazla benzediğini belirtti. V3, aynı V2 fizik ve kayıt motorunun üzerinde yeni görsel katmandır; yeni 3D motor değildir. Orijinal, üretken görsel araçla hazırlanmış mahalle, Dede ve 25 nesne ailesinin WebP dosyaları (yaklaşık 943 KB); 40 orijinal katalog kimliği korunur. Dinamik vinç, bronz kanca, temas animasyonu, hedef halkaları, yük bilgisi, yüksek DPI, dokulu jeolojik kesit, yeni gece/ışık paleti, açılış ve müze görünümü. Görseller yüklenemezse V2 çizimi yedek olarak çalışır. V2 kayıt anahtarları, V1 geçişi ve V2 kurallarına dokunulmadı.
- Gerçek Chromium önizlemesinde yeni menü, kazı sahnesi (dokulu atlas), kancayı salma, ağır taşın tutulması, mola, menüye dönüp kazının saklanması ve 5×8 müze yuvası doğrulandı.
- Beş Node regresyon paketi yeniden geçti. Fizik aynı V2; fiziksel mobil cihaz, sesin kulakla kontrolü ve uzun süreli performans/tekrar oynama kapıları hâlâ açık.
- Kullanıcıya özel test Sites adresi güncellenir; Kuzgun Games canlı sitesi ve diğer oyunlar değişmez. Main'e birleştirme ve kamuya yayın kullanıcı onayına bağlı.
