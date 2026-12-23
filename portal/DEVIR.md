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

## V1.1 — 24 Aralık 02:09 TRT
- Firecrawl 11 sayfalık kanıt raporu: portal/FIRECRAWL-2026-12-24-ILK-RAPOR.md. Önce bunu oku, aynı sayfaları tekrarlama. Kullanıcı daha az AI şablonu gibi tasarım istedi; portal/DESIGN.md yönünü takip et.
- c78283550c2d6d589527d8498940ddb971cf5a74 katalog: retro salon görsel kimliği, özel geometrik kuş işareti, favori ekle/sil, son oynananlar, ilgili oyunlar, büyütülmüş oyun alanı; yeni özellikler yerel storage, hesap/analitik yok. Nöbet 9d968f2c6a4db0b194fc0a78df3e4513ade29f94 tarihçeyi vardiya başlatınca ekler.
- Tarayıcı önizlemede favorilere ekle, filtre, yenileme sonrası kalıcılık, oyundaki favoriyi kaldır, son oynanan sırası (Nöbet ve hafıza), ilgili kartlar, büyütme aç/kapat, eski 15 hamle hafıza rekoru ve 446 nöbet sonucu, 390×844 iki görünüm doğrulandı. Portal canlı yayın kontrolü yapılacak.
- Sıradaki: gerçek kalıcı oyun sayfaları, oyun bazlı canonical, OG ve schema/ItemList, site map; özgün daha güçlü kapaklar ve yeni bir nitelikli oyun. Firecrawl raporunun P1/P2 adımlarını uygulayarak devam et. Ana sayfayı reklam/sayaçlarla bozma.

**Canlı 24 Aralık 02:12:** katalog v1.1 HTTPS 200, ayrı Günün Nöbeti yeni geçmiş kodu 200, /test/ 200. Canlı katalog tarayıcıda favorilerle açıldı. Sıradaki tur 03:10; Firecrawl raporunu yeniden çıkarmadan P1/P2'ye geç, DESIGN.md kimliğini daha özgün kapaklarla geliştir.

## V1.2 — 24 Aralık 02:22 TRT
- Kullanıcı V1.1'i fazla AI slop/kalitesiz buldu; yalnızca renk değişimi değil, font, animasyon, gerçek oyun ve kapak istedi. Eski koyu/olive tasarım yerini sıcak kırık beyaz, lacivert ve mercan, Space Grotesk + Barlow Condensed (SIL OFL yerel WOFF subset, /portal-font-licenses.txt) tipografi ve daha sıkı katalog aldı. Yeni kapaklar oyun mekaniğini gösterir (Çatı Kuryesi gerçek oyun renderer sahnesi); önceki basit 5 oyun korunuyor. Hafif kart giriş/hover animasyonları ve hareket azaltma desteği.
- 6. oyun /cati-kuryesi/ bağımsız özgün pixel-art platform oyunu; 6 bölüm, paket ve teslimat, çarpışma, fizik, düşüp yeniden başla, kayıtlı bölüm açılması ve en iyi süre, klavye/dokunmatik, duraklatma, favori ve yerel geçmiş. Oyun renderer'ı kapak.svg ve afis.svg ile aynı görsel dünyayı kullanır. game.js çekirdek; index.html arayüz.
- Node doğrulama: 6/6 bölüm simülasyon çözücü tamamladı, yeniden başlatma/düşüş kontrolü geçti. Gerçek tarayıcı ilk bölümü klavye ile 9.1 sn bitirdi, paket toplandı ve 2. bölüm açıldı; duraklat/devam, düşüş/tekrar, favori, geçmiş, mobil 390×844 iki görünüm ve yerel WOFF fon yüklenmesi kontrol edildi. Tüm 6 bölüm gerçek fizik testi; fiziksel iPhone test edilmedi. 
- Yayın ana commit 7c08c323a729ed10a243f22c7a45b3c655b5d747. Sitemap'e /cati-kuryesi/ eklendi. Sonraki tur önce canlı doğrulama (katalog, oyun, font, görseller), sonra kaliteli ikinci çok bölümlü oyun; basit diğer oyunları daha iyi görsel ve mekaniklerle geliştir. 4 eski query oyununu ayrı gerçek adres ve metadata, ItemList SEO; geriye uyumluluk. Hrafel/Play/DNS değişmez.

**Canlı 02:24:** Pages deployment success, ana sayfada 6 kart ve yeni font; afis.svg yüklendi, gerçek Çatı Kuryesi sayfası açıldı ve SVG sahnesi oluşturuldu. Katalog /?v=oyunsalonu3 ve /cati-kuryesi/ yayında. Supabase bağlantısı kullanıcı tarafından kuruldu; projeler listesi boş. Ücretsiz proje oluşturma ve ortak liderlik backend kapsamı ayrıca belirlenmeden dış kullanıcı verisi toplamaya başlama. Kullanıcı oyun kalitesi konusunda hassas; yeni oyunlar gerçek bölümler, fizik/ilerleme ve zengin özgün mekaniklerle çıksın. Daybreak kurulursa salt okunur güvenlik taraması yapılabilir; ayrı hesap/proje değişiklikleri yok.
