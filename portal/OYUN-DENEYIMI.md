# Oyun deneyimi standardı · 1.0

Yeni oyun, yeniden yapım ve oynanışı etkileyen güncellemede kullanılır. [Kalite standardındaki](OYUN-KALITE-STANDARDI.md) yedi başlık ve [ana rehberdeki](DOT-OYUN-KURMA-REHBERI.md) sekiz yayın ölçütü korunur. Bu belge oyunlara kod eklemez ve yayın izni vermez.

## Uygulama sırası

1. Sorumluyu ve mevcut kaydı kontrol et. HRAFEL OS görevine aşağıdaki kartı ekle. Web oyununda [deneyim listesine](deneyim.json) tek satır grubu ekle. Taslağı mevcut özelliğin kanıtı sayma.
2. **Ustalık.** Oyuncunun kontrol edebildiği bir hareket seç. Doğru ve hatalı davranışın sonucunu göster. Şans, satın alma veya otomatik yardım beceri sayılmaz. Yanlış hamleden dönüş yolu olsun.
3. **Sahiplenme.** Anlamlı ve ücretsiz bir tercih sun. Geri alınabilsin. Mevcut profil, kayıt, puan ve oynanış dengesi korunsun. Depolama çalışmazsa kullanıcıya seçimin yalnız o oturumda geçerli olduğunu bildir.
4. **İlerleme.** Hedefi, kalan miktarı ve son aşamayı açıkla. Zorunlu günlük seri, sahte ramak kala, ücretli rastgele ödül ve ara verince kayıp yok. İkinci bir para birimi veya sayaç eklemeden önce mevcut sistemi kullan.
5. Her adımı ayrı dene. Bir önceki sürümle aynı koşullarda karşılaştır. Başarı, hata, tekrar gönderim, yeniden başlatma, eski kayıt, depolama hatası ve erişilebilirliği kontrol et. Uymayan mekaniğe gerekçeli alternatif yaz. Örneğin hikâye oyununda keşif defteri kullan, gerilimi bölen rütbe ekranı ekleme.
6. Yeni ödül göstermeden oyuncunun kendiliğinden tekrar seçtiği hamleyi gözle. Oynanabilirlik sorunu, baskı veya kayıt kaybı varsa değişikliği geri çek. Gerçek cihaz ve gönüllü oyuncu gözlemi eksikse kabul açık kalır. Simülasyon insan tercihini ölçmez.

## HRAFEL OS görev kartı

Aynı görev kimliğiyle güncelle. Hassas bilgi ve oyuncu kimliği yazma.

- Oyun, sürüm, sorumlu, taban commit ve değişen dosyalar
- İlk 10 saniyede anlaşılacak hareket ve oyuncunun tekrar seçme nedeni
- Ustalık için doğru hareket, hata ve geri bildirim
- Sahiplenme için tercih, varsayılan, geri alma ve eski kayıt testi
- İlerleme için hedef, eşik, bitiş ve ara verme davranışı
- Önceki sürüm, tek değişken, başarı ölçütü ve geri alma koşulu
- Otomatik test komutu ve sonucu, fiziksel cihaz, gönüllü tekrar gözlemi
- Açık risk, kanıt, sonraki adım ve ayrı yayın kararı

## Yeni web oyunu

Aşağıdaki örneği gerçek oyun değerleriyle doldur. Oyun kimliği ana sayfanın VideoGame adresindeki klasördür. Dil sürümü ve çevrim içi mod ayrı oyun sayılmaz.

~~~json
{"oyun":"ornek-oyun","ustalik":"Dengeli iniş","sahiplenme":"Kanat deseni","ilerleme":"Tamamlanan parkur","durum":"taslak","kanit":""}
~~~

Ana sayfaya eklemeden önce yeni klasörü denetlemek için `node portal/tests/deneyim.cjs ornek-oyun` çalıştır. Katalog güncellendikten sonra `node portal/tests/rehber.cjs` tüm listeyi kontrol eder. Taslak yalnız fikir, pilot test adayı, kabul ise insan incelemesi yapılmış karttır. Pilot ve kabul için kanıt kaydı gerekir. Kabulde `cihaz` alanına fiziksel cihaz ve test sonucunu, `oyuncu` alanına ödülsüz tekrar gözlemini yaz. Kişisel veri ekleme. Otomatik kontrol yalnız kayıt yapısını denetler.

## Ölçüm ve oyun dışı kapsam

Önce ve sonra aynı oyun, mod, izin koşulu ve tamamlanmış dönem kullanılır. Test trafiği ayrılır. Tekrar ölçülemiyorsa eksik yazılır. Yeni izleme veya kimlik ekleme. 30 Aralık izin ve 1 Ocak kapsam değişikliklerini ayrı değerlendir.

Kulübe için doğru kimlik kontrolü, kişisel kulübe panosu ve vardiya özeti düşünülebilir. Yarın Ararım için ipucu bağlantısı, günlük ve keşif uygundur. Bu projeler kendi depolarında aynı görev kartını kullanır. Web testi bu depoları taramaz.
