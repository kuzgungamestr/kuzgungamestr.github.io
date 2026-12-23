# Kuzgun Oyun portalı — devir

**Kapsam:** Yalnızca kuzgungames.com.tr. Kullanıcı 24 Aralık 01:54'ten 25 Aralık 2026 akşamına kadar geliştirme ve test edilmiş önemli sürümleri yayımlama yetkisi verdi. Hrafel.com, Kulübe mobil oyun, Play Console, DNS, /test/ ve önceki gizlilik/şartlar korunur. Reklam, ücretli hizmet, izinsiz analitik yok.

## Mevcut 1.0
- Ana sayfa: index.html; katalog, arama, filtreler, 5 özgün oyun. Dört oyun query parametresiyle (?oyun=eslestir, refleks, isiklar, serit), Günün Nöbeti /gunun-nobeti/ altında. Tarayıcı lokal kayıtları ve skor paylaşımı. Oyunlar ve kart görselleri özgün, harici kod yok.
- Commit d7dc6da79f5d3643265092a3f9d5777e61417472 (portal), 44e64d29504b84a9f8f0c9c50dc6e3069a599a01 (Nöbet).
- Gerçek tarayıcı önizlemede kategori ve arama, Çiftini Bul kart açma/hamle, Işıkları Söndür tam bitirme (8 hamle), Yıldırım Refleks erken dokunma ve 5 tur ortalama, Şerit Kaçışı oynama/çarpışma/skor, Nöbet açılış ve eski lokal skorun korunması doğrulandı. Mobil 390×844 ana sayfa ve hafıza oyununda görsel kontrol edildi. Son küçük düzeltme: rekor satırı anında güncellenir, mobil hero kompaktlaştırıldı. Fiziksel iPhone'da test edilmedi.

## Sonraki turlar
1. Önce canlı sitenin yeni katalog ve 5 oyunu açtığını, /test/ ile #gizlilik ve #sartlar erişimini kontrol et. Mobilde final CSS'i kontrol et; rekor satırını tam test et, hafıza oyunu baştan sona test et.
2. Tek dosyadan yönetilebilir ayrı oyun modülleri ve gerçek oyun sayfalarına geçişi planla; önce mevcut URL'ler geriye uyumlu kalsın. Oyun kalitesi için görseller, animasyon, ses kapalı varsayılan, erişilebilir kontroller. Uygun yeni özgün oyunlar: kelime tahmin, kayan blok, top sektirme, labirent, mini golf, sayı birleştirme. Her özellikte başlangıç/bitirme/yeniden oynama ve mobil taşma testi.
3. Favoriler, son oynananlar, günün oyunu, oynanan oyunlara göre öneriler (yerel veri), sonuç paylaşımı. Ölçülmemiş popülerlik iddia etme. SEO başlık/açıklama, ayrı kalıcı URL, sitemap/robots, gerçek içerik; ücretsiz araçlar.
4. Geliştirmeleri küçük anlamlı commit'lerle yap; canlı dağıtımı doğrula. Başka hesap eşzamanlı yazıyorsa son SHA'yı yeniden alıp koru. Her turda bu dosya ve portal/CHANGELOG.md güncellenir.

**02:00 TRT canlı doğrulama:** HTTPS 200 ile katalog, beş oyun kartı, Günün Nöbeti ayrı adresi, /test/ ve hrafel.com doğrulandı. Son mobil kompakt katalog 390×844 ekranında kontrol edildi; hafıza tam oyun 15 hamlede bitirildi ve rekor 15 anında gösterildi. Sonraki tur 03:00 civarı.
