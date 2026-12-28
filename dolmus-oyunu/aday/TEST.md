# Mahalle Dolmuşu · kg-dolmus-yenileme

28 Aralık 2026 · Aday testte. Başlangıç 4e23e35. PLAN.md ilk prototipin tarihçesidir. Bu sürümün girişi dolmus-oyunu/aday/index.html. Önceki prototip adresi aynı adaya gider. Site kökünden HTTP ile çalıştırılır.

## Oyun

Gaz W, fren S, yön A/D veya oklar. Sarı durağa 5 metre içinde sağa yanaş ve 0,45 m/sn altında E ile aç. Önce inenler, ardından binenler hareket eder. Kapı kapanana kadar sürüş kilitli. Q, Kuzgo’nun haber verdiği atkılı yolcuyu çağırır. Üç durağa kadar koltuk tutar. Son hatta iki normal yolcu yer bulamayabilir. Sekiz koltuk sınırı var. Öndeki aracı geçmek, ışığa uymak ve kasiste 18 km/sa altına inmek konforu korur. Üç yıldız için yolcu teslimi, sıfır kaçan durak, en az %85 konfor ve durakların en az yarısında iki metre içinde duruş gerekir.

Hat başına rekor ve ders tercihi kuzgun-dolmus-mahalle-v3 içinde. İki eski kayıt salt okunur. Eski sürüm bağlantıları önceki sayfalarına gider. Paylaşım kişisel hedeftir. Aday adresi yayınlanmadığı için dışarıdan erişim garantisi yoktur. Çevrimdışı sürüm yalnız sonuç metni paylaşır. Eski sayfalar tek dosyalık pakete dahil değildir.

## Yeniden çalıştırma

Depo kökünde Node ve Python Playwright Chromium ile çalıştır. İsteğe bağlı CHROMIUM değişkeni tarayıcı yoludur.

~~~sh
node dolmus-oyunu/aday/motor.test.cjs
python3 dolmus-oyunu/aday/tarayici.test.py
node portal/tests/ajan-gorevleri.cjs
node portal/tests/rehber.cjs
node portal/tests/durum.cjs
node portal/tests/sonraki.cjs
python3 portal/tests/arama-denet.py . dolmus-oyunu
~~~

Motor 15/15 sefer. Beş normal, beş ek yolculu ve beş dikkatli sürüş. Dikkatli sürüşlerin tamamında %100 konfor ve 3 yıldız. Ek kontrol olarak hareketli kapı engeli, sert fren, kaçan durak, ışık, takip, kasis ve kapasite sınandı.

Chromium normal hızda ilk ders sonunda 2/8 yolcu ve %100 konfor. Tam hatlar kontrollü tarayıcı saati ve klavye girdileriyle sınandı. Simülasyon hızlandırıldı, fizik veya puan değiştirilmedi.

| Hat | Durak | Teslim | Kaçan | Konfor |
|---|---:|---:|---:|---:|
| Sabah pazarı | 4 | 8 | 0 | %74 |
| Okul çıkışı | 5 | 13 | 0 | %91 |
| Aktarma saati | 6 | 18 | 0 | %65 |
| Son sefer | 6 | 17 | 0 | %83 |
| Pazar dönüşü | 7 | 29 | 0 | %57 |

Tarayıcı testi ayrıca 5,1 saniye gaz, ikinci parmakla yön verme, dışarı taşıma, iptal, odak ve yön kaybı, yeniden başlatma, kayıt, ses ve müzik ayrımı ile tekrar tuşunu kapsar. 320×640, 390×760, 430×900, 740×390, 1024×600, 1366×768 ve 1920×1080 görünümünde sürüş tuşlarının tamamı en az 44×44 CSS piksel. Kayıtlı efekt ve müzik tamponlarının çalması doğrulandı. Sesin hoparlördeki kalitesi ölçülmedi.

Rehber, durum, sıradaki işler, ayrı pano önerisi ve arama testi geçti. Arama denetimi ilk kısmi kopyada eksik sitemap ve bağlantı dosyaları yüzünden başarısızdı. Depodan gerçek bağımlılıklar alındıktan sonra mevcut oyun sayfasında 0 hata, 0 uyarı. Aday noindex. Rehber testi belge yapısını denetler, sekiz koşulu tek başına kanıtlamaz.

## Görsel turlar ve yayın kapısı

1. Kutu karşılaştırmasında sonuç paneli aracı örttü, tabela kırpıldı, takipte araç kayboldu. Sonuç kamerası değişti, tabela araca taşındı, mesafe eklendi.
2. İkinci turda araç hâlâ kısmen gizliydi, geniş dükkânlar birbirini tekrarlıyordu, kuyruk aniden ilerliyordu. Perspektif, vitrinler, yürüyüş ve basamaklar değişti.
3. Üçüncü turda ışığın aniden kırmızıya dönmesi, birleşik engelde yön tavsiyesi ve konfor eşiğinin belirsizliği ele alındı. Sarı ışık, birleşik uyarı ve düşük konfor vurgusu eklendi. Son görüntüler tekrar alındı.

| Ölçüt | Kanıt ve açık kalanlar |
|---|---|
| Kutu ile üç ekran | Gerçek 390×760 menü, tur, sonuç karşılaştırıldı. Sanat onayı açık. |
| Yazısız anlaşılma | Yol, şerit ve araç görünür. Bağımsız oyuncu doğrulamadı. |
| Fiziksel tepki | Açılan sürgü, sırayla yürüyüş, basamak ve koltuklar. Stilize 2B çizim. |
| Kuzgo | İlk hatta kabul 8, ret 7 teslim. Ek yolcu ve kapasite kararı var. |
| İlk 10 saniye | Otomatik gaz ve yön gerçekleşti. Yazısız insan deneyi açık. |
| Yeniden deneme isteği | Tekrar düğmesi çalıştı. İstek ölçülmedi. |
| Fiziksel iPhone koyu mod | Bekliyor. Chromium görünüm testi cihaz kanıtı sayılmadı. |
| Ödülsüz gönüllü tekrar | Bekliyor. Gerçek oyuncu gözlemi gerekli. |

Yayın verilmedi. Bağımsız normal hız QA, fiziksel cihaz ve oyuncu gözlemleri sonrası ayrıca yayın kararı gerekir.
