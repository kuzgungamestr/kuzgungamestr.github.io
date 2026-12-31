# Arama kuralları: her oyun sayfası bunlara uyar

Amaç: Google'da aranan bir oyunu arayan kişi bizim sayfayı bulsun ve gelir gelmez oynasın. Kaynak: Google'ın kendi belgeleri (26 Aralık 2026'da okundu). Birinci sıra sözü yok; Google'ın kendisi de vermiyor.

**Yayından önce tek komut:** `python3 portal/tests/arama-denet.py . <oyun-yolu>`
HATA varsa yayınlama. UYARI kalırsa neden kaldığını devir notuna yaz.

## 1. Önce arama, sonra ad
1. Her sayfa **bir** aramaya cevap verir. En alttaki listeye bak, iki sayfaya aynı aramayı verme.
2. Oyun o aramanın istediği şeyi gerçekten yapmalı. "Balon patlatma oyunu" diyorsak renkli taneler patlamalı. Olmayan oyun için sayfa açılmaz: Google buna kapı sayfası der ve siteyi cezalandırabilir.
3. Başkasının oyun, program ya da karakter adı sayfanın hiçbir yerinde geçmez. Tür adı serbesttir (araba oyunu, kelime oyunu).

## 2. Sayfanın başı
4. `<title>`: `Aranan söz – oyunun farkı | Kuzgun Oyun`, 25 ile 65 harf arası. Aynı sözü iki kez yazma. Her sayfanınki ayrı.
5. `meta description`: 90 ile 165 harf. İlk cümlede ne oynandığı, sonra telefonda/ücretsiz/iki kişi gibi gerçek bilgi. Her sayfanınki ayrı.
6. `<html lang="tr">`, telefon `viewport` satırı, kendi adresini gösteren `canonical`.
7. JSON-LD: `"@type":["VideoGame","WebApplication"]`. Tek başına VideoGame yetmez. Olmayan puan ya da yorum **asla** yazılmaz.
8. `og:title`, `og:description`, `og:url`, `og:image` (1200x630, gerçek oyun sahnesi).

## 3. Görünen yazı
9. İlk ekranda bir `<h1>`: oyunun adı.
10. Menüden açılan ya da menünün altında duran bir "… nasıl oynanır?" bölümü (`<h2>`). En az 120 kelime, HTML'in içinde dursun, JavaScript ile yazılmasın. Gizli yazı yok: oyuncu bir dokunuşla görebilmeli.
11. Yazı oyuncuya yazılır: kurallar, tuşlar, kaç bölüm, iki kişi var mı. Aranan söz bir iki kez doğal geçer. Kelime doldurma yok.
12. Resimlerde ne olduğunu anlatan `alt` yazısı; süs resminde boş `alt=""`.

## 4. Bağlantılar
13. Ana sayfadan `<a href>` ile gelinir. JavaScript düğmesi bağlantı sayılmaz.
14. "Bunları da dene" satırında üç ilgili oyuna gerçek bağlantı.
15. Adres kısa ve Türkçe, sonra **hiç değişmez**. Değişmesi şartsa eski adres yenisine yönlenir.
16. Canlıya çıkınca `sitemap.xml`'e eklenir. `<lastmod>` yalnız sayfa gerçekten değişince güncellenir.
17. Eski sürüm, deneme ve yayıncı kopyaları `noindex` ya da asıl sayfaya `canonical` alır.

## 5. Hız (telefon)
18. pagespeed.web.dev, Mobile: Performance en az 90, LCP 2,5 saniyenin altında, **CLS 0,1'in altında**. Sık hata: sahnenin yüksekliği JavaScript gelince belli oluyor, sayfa zıplıyor. Yüksekliği CSS'te de ver.
19. İlk açılışta js + css 450 KB'ı geçmesin, müzik ve büyük resim sonradan gelsin.

## 6. Yayından sonra
20. Canlı adresi telefonda aç, bir tur oyna, sonra devir notuna yaz: hangi arama, başlık, hız puanı.

Google kaynakları: [başlangıç rehberi](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [başlık](https://developers.google.com/search/docs/appearance/title-link), [spam kuralları](https://developers.google.com/search/docs/essentials/spam-policies), [site haritası](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [JavaScript](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [oyun verisi](https://developers.google.com/search/docs/appearance/structured-data/software-app), [hız](https://developers.google.com/search/docs/appearance/core-web-vitals).

## Hangi sayfa hangi aramayı alır (26 Aralık 2026)
| Sayfa | Arama |
|---|---|
| Ana sayfa | ücretsiz oyunlar, indirmeden, reklamsız |
| Şehir Dedektifi | şehir bulma oyunu, harita oyunu, türkiye haritası oyunu |
| Plaka | plaka kodları, il plakaları, plaka oyunu |
| Mangala | mangala oyna, mangala nasıl oynanır |
| Kelime Rotası | kelime bulmaca oyunu, kelime oyunu |
| Refleks | refleks testi |
| Çatı Kuryesi | zıplama oyunu, parkur oyunu |
| Tam Bacadan | yılbaşı oyunu, yeni yıl oyunu |
| Şerit Kaçışı | araba yarış oyunu |
| Çiftini Bul | hafıza oyunu, kart eşleştirme oyunu |
| Işıkları Söndür | mantık bulmacası |
| Bilgi Yarışması | bilgi yarışması, genel kültür soruları |
| Kutu Kapışması | kutu açma oyunu |
| Günün Nöbeti | güvenlik oyunu |
| Mahalle Maçı | iki kişilik futbol oyunu |
| Dolmuş | dolmuş oyunu |
| Okey | okey oyna, bilgisayara karşı okey |
| Tavla | tavla oyna, iki kişilik tavla |
| Salkım Saçak (gelecek) | balon patlatma oyunu |
| Kedi Kuyruğu (gelecek) | yılan oyunu, kedi oyunu |
| Kazı Var (gelecek) | altın avcısı tarzı kazı oyunu |

"Altın avcısı" bilinen bir oyunun adı olabilir: başlığa koymadan önce Batuhan'a sorulur.
