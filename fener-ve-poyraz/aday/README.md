# Fener ve Poyraz • Kayıp Anahtar • V9 adayı

Yayın kapısı açık. V8 kaynağı af320629025e0d399ee97422827aa07d7e62dea7. Dot panosu hâlâ yapımda olduğu için yalnız fener-ve-poyraz/aday/ altında ayrı dosyalar var. Adayı depo kökünden HTTP ile /fener-ve-poyraz/aday/ adresinde açın. V8, ana sayfa, ortak sesler ve pano değiştirilmedi. Eski #rota3/4/5 sürümleri kendi düzenlerine gider. Yeni #rota9 sonuçları kuzgun-sarnic-v9, keşifler ve ayrı mod süreleri kuzgun-sarnic-v9-album anahtarındadır. Açık odalar eski veriyi okuyabilir.

Üç sahne fikri bir köprüyü tutmak, bir yükü kaldırmak ve Kuzgo’yu iki güçle durdurmaktı. Başlangıçta köprü seçildi çünkü ilk oyuncu bırakınca geçişin kapanacağı tek karede gösterilebiliyor. Fener ışığıyla sarnıcı uyandırır, Poyraz rüzgârıyla düzenekleri hareket ettirir. Biri halkada, diğeri baklavada görev alır. Oda başına iki mühür ve iki çıkış zorunlu. Üç yıldız sıfır düşüş, tılsım +80, iki tılsım yalnız görünüşü değiştiren atkı. Günlük oda İstanbul gece yarısında değişir, seri kaybı yok. Aynı gün aynı başlangıç. Oda bağlantısı arkadaş hedefidir, doğrulanmış skor değildir.

## Öncelikli karşılaştırma

| Öncelik ve örnek | V8 | Kuzgun karşılığı | Uygulama | Kanıt |
|---|---|---|---|---|
| 1 Dokunmatik platform | Pointer yakalama var, bağlam menüsü serbest | Oyun alanında seçimi kapat | Ayrı parmaklar, yön ve odak temizliği | kontrol.txt, dokunma.txt. Safari açık |
| 2 Forest, karşılıklı geçiş | Tek levha | Kapanan köprü, bazen ikinci mandal | İki farklı rol, geçici basış ve kalıcı kilit | motor.txt, yanlış rol ve erken bırakma |
| 3 Portal 2, partnerin konumunu anlama | Çift kamera ve yatay şerit | Kat krokisi ve ayrı görüş | Platformlar, iki oyuncu, mühürler ve çıkışlar | tur3.jpg. Etkileşimli işaretleme yok |
| 4 Celeste, tolerans | 110 ms kenar, 145 ms erken basış | Mevcut sabit adım korunuyor | Biriken süre yuvarlaması düzeltildi | İki modda tuş tekrarları |
| 5 Light, ışın yönü | Düz koni | Rüzgârla dönen ayna ve alıcı | 9–12, 18, 20. odalar. Tek yansıtma | İki modda bitiş. Çok aynalı gölge problemi yok |
| 6 Ice, tutuş | Yok | Kristal taşta fren mesafesi | 10, 12, 18. odalar, su perdesi ışığı söndürür | Motor çözümleri. Kayma iki rolde aynı |
| 7 Crystal, geçit | Yok | Ay halkaları | 17–19 tek yön sıçrama | bonus.txt, kapıdan sonra dönüş yolu |
| 8 Elements, birleşik kurallar | Yelken ve çark | Sandıkla ağırlık, asansör, zamanlı geçit, hava kanalı | 5–8 iskele ve 13–16 değirmen | 8, 18, 19 tılsım hizaları tekrar sınandı |
| 9 Fairy Tales, üçüncü aktör | Kuzgo anahtar taşır | Işıkla ürküt, üfleyerek düşür | Yedi odada anahtar zorunlu. 15 ve 20 sabit iniş | solo.txt, duo.txt. Dişli taşıma yok |
| 10 Ustalık ve seçim | Rekor, yıldız, yan yol | Beş dünya, 11 yan galeri, 16 tılsım, günlük oda, atkı | Koleksiyon ilerlemeyi engellemez | Ana ve tılsımlı çözümler. Atkı ve tüm kayıt birleşimleri oyuncuyla denenmedi |

## Nasıl tekrar çalıştırılır

Depo kökünde Node ile node fener-ve-poyraz/aday/test.cjs ve BONUS=1 node fener-ve-poyraz/aday/test.cjs çalışır. Çözücü başlangıçtan itibaren yalnız hareket, güç ve zıplama verir. Sondaki ayrı birim testleri levha, ölüm ve hedef sınırları için durum kurar. Python Playwright ve Chromium ile python fener-ve-poyraz/aday/browser.py solo çalıştırılır. Son argüman duo, size, touch veya checks de olabilir. Özel tarayıcı yolu için CHROME kullanılır. Testler yalnız yerel HTTP sunucusunu kullanır. Ekran çıktısında [] o boyutta sınır dışı veya 44 piksel altı hareket düğmesi bulunmadığını gösterir.

- Motor ve Chromium 143. Solo ve duo 390×760, 120 Hz simülasyon, kontrollü kare saati ve sentetik klavye olayları. 20 odanın her birinde iki oyuncu kendi kapısında. Çözücü süreleri insan oynama süresi sayılmaz.
- Gerçek zamanlı ölçüm için browser.py metrics fener-ve-poyraz ve ardından browser.py metrics fener-ve-poyraz/aday. Aynı ortam ve giriş dizisi, ilk odada her saniye A/D değişir. Geometri farklı olduğu için dünya koordinatları farklı. Her sürümde iki kez 30 sn. Ortanca 16,7 ms, p95 16,8 ms. V8 6+1, aday 5+2 kare 50 ms üzerinde. JS yığını başlangıç ve bitiş baytları performans.txt içinde. Toplam cihaz belleği ölçülmedi. Daha hızlı olduğu iddia edilemez.
- portal.txt ana rehber, durum, sıra ve arama komutlarının çıktısıdır. Arama komutu kanonik V8 sayfasını inceler. Aday noindex. Testler GitHub’dan alınan seçili dosyalı çalışma kopyasında yürütüldü. Ortak sayaç ve müzik yerelde yüklenmedi. Mevcut fener-v1 ve kuzgo-v1 kayıtları kullanıldı. Zincir için ayrı yeni kayıt yok. Üst ses düğmesi genel sessiz, müzik ayarı duraklatmada. Cihazda işitsel denetim bekliyor.
- İlk Kutu görüntülerinde eksik çözülen WebP dosyaları yeniden taşındı. Gerçek kutu seçimi, teklif kabulü ve sonuç yeniden çekildi. Bilgi ve Çatı girişleri de oynandı. Tam referans çözüm serisi kaydedilmedi.

## Görsel kapı ve yedi başlık

1. Hissiyat. Hareket girdisi beklemez, V8 esneme ve farklı siluetler korunur. Kontrol kaybında tuşlar sıfırlanır.
2. Dünya. Beş bölgeye kemer, yelken, kristal, dişli ve ay katmanları eklenir. V8 arka plan önbelleği korunur. Hâlâ bazı oda dönüşleri ve taş ritmi benzerdir.
3. Kuzgo. Anahtar alınmadan iki kapı açılmaz. Düşmeden kurtarmak ayrı tepki verir.
4. Risk. Ana yol ve isteğe bağlı tılsım rotası ayrı oynandı. Gizli oda sistemi ve iki ayrı zorunlu rota her odada yoktur.
5. Nadir olay. Anahtar ve sıfır hata koşulu sabit. Hatalı sonuçta özel tepkinin yokluğu ayrı doğrulanmadı.
6. Sosyal. Kişisel süre ve bağlantı yerel. Sunucu, sıralama veya çevrimiçi eşleşme yok.
7. Kimlik. Geçmiş kayıtları silmeden ayrı albüm. Dış profile veri gönderilmez.

Tur 1. Menü kuşu ilk karede eksik, oklar emoji, orta kat fazla uzak. Baş resmi önceden yüklendi, yönler yazı karakterine çevrildi ve kamera yaklaştırıldı.
Tur 2. Yatay şerit katları anlatmıyor, menüde anahtar ve mühür çakışıyor, bitiş puanı küçük. Kroki eklendi, fazla mühür kaldırıldı ve puan büyütüldü.
Tur 3. tur3.jpg solda Kutu sağda Fener. Üç çift gerçek 390×760 ekran. Kalıcı eksikler küçük krokide rol ayrımı, aynı merdiven ritmi ve bazı odalarda ekran dışında kalan mekanizmalar.

| Yayın ölçütü | Durum |
|---|---|
| 1 Kutu ile aynı dünyaya ait kalite | Üç görsel var, insan onayı bekliyor |
| 2 Yazısız anlaşılma | Doğrulanmadı |
| 3 Fiziksel sonuç | Köprü açılma/kilit testi geçti. Eş kare belgesi eksik |
| 4 Kuzgo kuralı | Anahtar koşulu ve başarılı çözümler var |
| 5 İlk doğru hamle 10 sn | İnsan denemesi yok |
| 6 Tekrar isteği | Bilinmiyor |
| 7 Fiziksel iPhone koyu mod | Bekliyor |
| 8 Ödülsüz gönüllü tekrar | 0 katılımcı, oran hesaplanmadı |

A/B hipotezi. Kamera için yatay şerit ve kroki, kontrol için iki tuş aralığı, hata için güvenli taş ve oda başı ayrı deneylerde karşılaştırılmalı. Aynı oda ve cihazda tek değişkenle ilk doğru hareket saniyesi, düşüş/deneme, tamamlanma, teşviksiz tekrar, ikinci rota ve 1–5 keyif puanı kaydedilmeli. Bekleyiş yalnız gerçek hareketin işareti. Sahte ramak kala, kayıp kovalamaca, bahis, sayaçla baskı ve ücretli rastgele ödül yok.

## İnceleme kaynakları

- [Oyunlar arası mekanik farklar](https://www.coolmathgames.com/blog/fireboy-and-watergirl-differences-from-game-to-game)
- [Seçim, beceri ve beraberlik](https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf)
- [GameGene Celeste](https://gamegene.app/game/celeste?utm_source=mcp) ve [Portal 2](https://gamegene.app/game/portal-2?utm_source=mcp), [ortak işaret](https://theportalwiki.com/wiki/Ping_Tool)
- [Yanıltıcı ramak kala etkisi](https://www.sciencedirect.com/science/article/pii/S0896627309000373)
- [Pointer Events](https://www.w3.org/TR/pointerevents/) ve [Apple Safari CSS](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariCSSRef/Articles/StandardCSSProperties.html)
- [Mobil sıçrama girdisi](https://www.nintendo.com/en-gb/Games/Smart-device-games/Super-Mario-Run-1140496.html). Tek dokunuş ile tepki ilkesi zıplamada korundu. Otomatik ilerleme, levhada bekleme kararını kaldıracağı için alınmadı.
