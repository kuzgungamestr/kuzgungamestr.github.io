# Kazı Var V8 — tasarım adayı
29 Aralık 2026 · kg-kazi-yenileme · Astra · Canlıya alınmadı

## Değişiklik
- V7'nin tek tuşlu sallanan kanca, 3D sahne ve fizik, 40 eser, kayıt biçimi, müzik, ses efektleri ve karakter animasyonları korunur.
- Yeni özgün, resimli mahalle nalburu; turkuaz/krem/altın palet, altı ekipman ikonu, görünür jeton bakiyesi, katman sonuçları, belirgin güçlendirme ve ücretsiz devam kartları.
- Ana menü, saha HUD, müze, mola ve sonuç ekranları aynı tasarım diline geçirildi. Görseller AI üretimi ve WebP olarak sıkıştırıldı.
- Masaüstü ve telefon dikey/yatay düzeni. Oyun motoru yerine sunum katmanı değiştirilmiştir.

## Test kanıtı
- `node v8/tests-ui.cjs`: dört eğitim, klavye/dokunma akışları (mock DOM), 4 mod, kayıt ayrılığı, 5 katman, düello, müze 40, sonuç ve süre PASS.
- `node v7/tests-ses.cjs`, `node v6/tests-kayit.cjs`, `node v6/tests.cjs`: ses, kayıt, fizik regresyonu PASS; 6.000 saha ve 90 bot seferi, 15 katmanlı 30/30.
- Chrome tarayıcısında aynı V7 kaydıyla A/B test (2.374 puan, 13 buluntu, 3/3 eser, 23 jeton); V8'in alışveriş ekranı 390×760, 844×390, 1280×800 boyutlarında yatay taşma olmadan görünür. Dikeyde kartlar 78px, ücretsiz devam 45px; yatayda 66/40px; masaüstünde 113/49px.
- Dikey tarayıcıda Usta vardiyası alımı 23→18 jeton, sonraki katman 2, süre 51 sn, puan 2.374 korunmuş; müzik yüklenip çalmıştır. Yerel masaüstü gözleminde JS konsol hatası yok.
- Fiziksel iPhone/Android veya gerçek donanım GPU/performans ölçümü yapılmadı. Tarayıcı boyutları fiziksel cihaz testi değildir.

## Yayın sınırı
Kullanıcının görsel yönü onaylaması, ana dal/canlı yayın onayı sayılmaz. Sadece aday dal ve özel test sitesi; diğer oyunlar ve canlı oyun değişmez. Canlıya geçmeden önce kullanıcıdan açık onay beklenir.

29 Aralık yayın hazırlığı: kullanıcının açık yayın isteğiyle, mevcut ortak dokunmatik CSS sürüm etiketi üç sayfada tamamlandı; eski canlı oyunun izinli oyun ölçümü ve sayacı V8 girişine geri bağlandı. Eğitim ve ilk atış öncesi ölçüm dışı. Gerçek canlı dağıtım ve doğrulama ayrı kaydedilir.
