# Kuzgun Oyun — Firecrawl araştırma tarifi

## Amaç
Kuzgungames.com.tr'yi Türkçe, mobil öncelikli, ücretsiz, hızlı ve tekrar ziyaret edilen bağımsız mini oyun portalına dönüştür. Firecrawl bulgularına göre her turda test edilebilir somut iyileştirme seç. Firecrawl bağlantısı doğrulanmadan Firecrawl çalıştırılmış gibi rapor verme. Kredi/pakete ücret ödeme.

## İlk tarama
- https://kuzgungames.com.tr/ (katalog ve mobil düzen); /gunun-nobeti/ (oyun), /robots.txt, /sitemap.xml; yeni kalıcı oyun sayfaları. Firecrawl scrape ile markdown + bağlantılar + metadata; gerekliyse tek ekran görüntüsü. Sadece kamuya açık sayfalar. Gereksiz tekrarlı veya sınırsız crawl yok; site haritası ve sınırlı 10-15 sayfa ile başla.
- Karşılaştırma: KralOyun, Poki, CrazyGames, Y8, Miniclip (güncel halka açık sayfalar ve oyun katalogları). Rakip sayfaların kategori, arama, ana sayfa kartı, oyun açılışı, mobil UX, favori/son oynananlar, öneriler, paylaşım, günlük oyun, SEO başlıkları ve kalıcı URL yapılarını karşılaştır. Kategori ve oyun örneği en az 2 sayfa/portal, bütçeyi gözet. Site davranışını sayfa verisiyle gözlemlenebilir olduğu ölçüde belirt. Giriş, paywall veya robot engeli aşma.
- Kullanıcı şikâyetleri: halka açık, erişilebilir yorumlardan ortak temalar; hangi sitede hangi kaynaktan ve ne zaman, ham tekrarları saymadan. Kişi isimleri veya özel verileri saklama. Trafik/ranking sayılarını doğrulamadan popüler olduğunu iddia etme.

## Çıktı ve karar
Her bulgu: URL/tarih, gözlemlenen kanıt, neden önemli, bizim sitedeki mevcut durum, önerilen özgün çözüm, etki/çaba/risk, kabul kriterleri. Firecrawl verisi ile çıkarımı ayır. İlk 3 yüksek etki/düşük risk öneriyi sırala. Motor, animasyon, performans veya mobil dokunmayı crawler doğrulamaz: bunlar için gerçek tarayıcı testleri gerekir. Rakip tasarım, oyun kodu, ticari isim, görsel veya metnini kopyalama; lisans izni olmayan oyunu yayınlama.
- Devir ve changelog'a raporun özetini ve kaynaklarını ekle. Önceki bulguları tekrar tarama, sadece yeni versiyon veya değişen konuyu kontrol et. Kredi tüketimini kontrol et. Oyun başına açılış, oynama, bitirme, tekrar oynama, rekor, mobil 390 px/masaüstü doğrulama. Kullanıcıya sadece anlamlı yenilik ve kanıtı sun.
- Şu an doğrulanan ilk teknik eksik: sitemap yalnızca üç eski adres içeriyordu; Günün Nöbeti eklendi. Dört diğer oyun query ile açılıyor ve katalog kanonik; ayrı kalıcı oyun sayfalarına geçişi önceliklendir, eski adresler kırılmasın.
