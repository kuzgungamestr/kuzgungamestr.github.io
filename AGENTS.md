# Kuzgun Oyun geliştirme kuralları

**İlk iş:** Her Kuzgun Games isteğinde önce özel `kuzgungamestr/batus` ana dalındaki AGENTS.md ve AI-CALISMA-STANDARDI.md kurallarını, ardından aşağıdaki güncel oyun rehberlerini ve HRAFEL OS görev/sorumlu durumunu kontrol et. İş başlamadan ortak [ajan görev kaydını](portal/AJAN-GOREV-KAYDI.md) oku; uygulama öncesi kendi kaydını oluştur/güncelle. Gerçek aşama, engel ve devirlerde aynı kaydı güncelle. Erişim eksikse bildir; başka ajanın işini ezme.

Yeni oyun, devam, yeniden yapım ve yayın incelemesinde başlamadan önce güncel ana daldaki [devir notlarının üst bölümünü](portal/DEVIR.md), [görevleri](portal/gorevler.json), [oyun kurma rehberini ekleriyle birlikte](portal/DOT-OYUN-KURMA-REHBERI.md) ve [kalite standardını](portal/OYUN-KALITE-STANDARDI.md) oku. Bu sıra Dot2, Codex, Claude ve diğer geliştiriciler için ortaktır. Portal dışı işler kendi proje kurallarını izler.

- Aktif sorumluyu ve bekleyen işleri kontrol et. Aynı oyun üzerinde paralel değişiklik yapma. Proje sahibinin iş bölümü ve yayın yetkilerini koru.
- İlgili işte [Kuzgo](portal/oyun/KUZGO.md), [ses](portal/SES-REHBERI.md) ve [nostalji](portal/FACEBOOK-NOSTALJISI.md) kurallarını da uygula.
- Oyun değişikliğinde yedi başlığı değerlendir, kanıtı çalışma notuna ekle. Yayın öncesi sekiz ölçütü kontrol et. Yalnız belge veya altyapı değiştiyse ilgili testi çalıştır. Depo kökünden `node portal/tests/rehber.cjs` bağlantıları ve ölçüt sayısını denetler. Görsel kaliteyi ve insanın oynama isteğini otomatik olarak ölçmez.

- Dokunmatik regresyon: oyun sayfalarının head bölümünde /portal/game-touch.css?v=1 bulunmalı; iOS uzun basışında ve çift dokunuşta oyun metni seçilmemeli. Yazı girişleri, paylaşım kodları, normal bağlantılar, kaydırma, klavye ve mevcut pointer kontrolleri korunur. node portal/tests/game-touch.cjs çalıştır; gerçek iPhone kabulünü emülasyondan ayrı kaydet. Yeni oyun sayfasını test kapsamına ekle.

Yeni oyun, yeniden yapım ve oynanış güncellemesinde [oyun deneyimi kartını](portal/OYUN-DENEYIMI.md) doldur. Ustalık, sahiplenme ve ilerlemeyi ayrı ayrı dene. Depo kökünde `node portal/tests/rehber.cjs` çalıştır. Gerçek cihaz ve oyuncu kabulünü ayrıca kaydet.
