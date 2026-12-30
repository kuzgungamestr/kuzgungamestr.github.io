# kg-mac-yenileme • Tayfa test kaydı

30 Aralık 2026 · Codex · Aday, ana dalda yayınlanmadı.

## Kapsam

Mevcut Online → Oda kur ve #mac= bağlantıları hızlı karşılaşmada kaldı. Online → Tayfa üzerinden 2–8 oyuncu aynı gruba girer. Maçı kaptan cihazı yönetir. Supabase Realtime aktarım sağlar. Davet bağlantısı gizlidir. Maçlar arkadaş arasındadır, sunucunun doğruladığı bir sıralama yok. Arşiv tarayıcıda kalır. Aynı lakaplar birleşebilir. Önceki kayıt anahtarları korunur.

İlk karşılaşmada iki galibiyetlik seriyi seç. Rövanş isteği her iki oyuncunun kararını bekler. Daha zor senaryoda dört arkadaş takım arkadaşını değiştirsin, pasla kaleyi açsın, geri yönle havada şut çekip röveşata denesin. Her oyuncu kendi takımının rengi ve yönünü doğrulasın. Kaptan ayrıldığında yarım kalan maç sonuç olarak kaydedilmez.

## Gözlemler

1. Kontrol hissi. Yön, şut, zıplama, pas. Gecikmeli pasın şut sayılması düzeltildi. Takım maçında savunmacı çarpışmaları daraltıldı.
2. Dünya. Sekiz Ankara saha varyasyonu, ortak Ankara görseli üzerine saha çizimleri. Rüzgâr, karda yavaş durma ve dar sokak oynanışı değiştirir. Sekiz bağımsız çizilmiş arka plan yok.
3. Kuzgo. İsteğe bağlı top sektirme kuralı ve metin yorumları. Gerçek spiker ses kaydı eksik.
4. Risk. Volede iki sayı, kaçan sıçramada savunma boşluğu. Başarıma bağlı güç yok.
5. Nadir anlar. Röveşata, son gol tekrarı, altın gol. Uyumlu tarayıcıda sessiz dikey video kaydı. Video dışa aktarımı iOS’ta doğrulanmadı.
6. Sosyal. Seri, kupa, lig, kazanan kalır, tribün oyu, kaptan devri ve 2’ye 2. Oyunlar arası ortak oda ve doğrulanmış ulusal sıralama mevcut değil.
7. Kimlik. Futbolcu, forma, desen, bant, numara, krampon, sevinç ve yerel arşiv. Hesaplar arası eşitleme yok.

## Yayın ölçütleri

Üç görsel turda 390×760 Kutu Kapışması ile karşılaştırma yapıldı. İlk turdaki form görünümü, zayıf sonuç ekranı ve dokunmatik oklar iyileştirildi. Topa vuruşun fiziksel etkisi, skor ve Kuzgo kuralı mevcut. Yazılar kapalıyken anlaşılabilirlik, ilk on saniyede bağımsız doğru hareket, tekrar isteği, gerçek iPhone Safari koyu mod, ödülsüz gönüllü ikinci maç ve farklı hamle insan testi bekliyor. Otomatik rövanş bunları karşılamaz. 8/8 kabul verilmedi.

## Testler

[Chrome ve gerçek Realtime, 6 senaryo](https://github.com/kuzgungamestr/kuzgungamestr.github.io/actions/runs/52726687698) · f1d2ec8f. İki kişilik seri, üç kişide kaptan devri, üçlü lig, dört kişilik eleme, dört kişilik takım maçı ve sekiz kişilik sıra/oy. Lig ve kupa sonuna kadar, diğerleri ilk karşılaşma ve sonraki maça geçiş. Tarayıcılar tek otomasyon ortamında çalıştı. Farklı operatör ve fiziksel telefon koşulları ölçülmedi. Bundan sonraki HTML değişikliği yalnız JavaScript kapalıyken görülen açıklama. Yerel testlerde ağ kesintisi ve taşınabilir çift tarayıcı simüle aktarımla çalıştı.

Eski ve aday yerel iki kişilik modda 390×760 Chromium, 30 saniye aynı tuş rotası, iki koşu. Önce p95 16,7 / 16,7 ms, sonra 16,8 / 16,8 ms. 50 ms üstü kare sayıları önce 2 / 1, sonra 0 / 1. Bellek sayacı dört koşuda aynı yuvarlanmış değeri verdi, bellek iyileşmesi çıkarılamaz. Bu ara sürüm ölçümüdür, online yük testi sayılmaz.

```text
16 saha/takım kombinasyonu + pas geçti
penalty PASS
post PASS
double PASS
volley PASS
head PASS
Gecikmeli pas, şut sayacı, sektirme, çalım ve kaleci refleksi PASS
duo 740 390 play PASS
slow 390 760 play PASS
cup 1366 768 play PASS
small 320 600 play PASS
error retry and play PASS
fast 1366 768 play PASS
offline retry and play PASS
timeout retry and play PASS
390 [] Tayfa
320 [] Tayfa
430 [] Tayfa
740 [] Tayfa
1366 [] Tayfa
1920 [] Tayfa
6/6 PASS
Rehber bağlantıları, 7 başlık ve 8 ölçüt doğrulandı.
Durum dosyalari: 7+12 oyun, 16 adim, Dot bosta, 4 gorev: PASS
Sonraki adımlar: active-only plan and dynamic queue PASS
PASS: 44 game pages, editable controls and non-game scope
Ortak ajan görevleri: şema, çakışma, pano, escaping, bozuk kayıt fallback PASS
TAMAM /iki-kisilik-futbol/  [53/129 harf, 154 kelime, 166 KB]

0 hata, 0 uyari
PASS series 2
PASS king 3
PASS series 2
[STREAM]
codec_name=vp8
width=540
height=960
[/STREAM]
[FORMAT]
duration=5.846002
[/FORMAT]
```

## Tekrarlama ve geri dönüş

Oyun dizininde `node fizik.cjs`. Python Playwright ile `python tayfa-test.py 3 king drop` yerel aktarıcı kullanır. `python tayfa-test.py 4 team real` gerçek bağlantı kullanır. `python paket.py /tmp/Mahalle-Maci-Tayfa.html` ve `python paket-test.py /tmp/Mahalle-Maci-Tayfa.html` özel sürümü üretir ve kontrol eder. Bu sürümde Tayfa doğrudan açılır, iki tarafta da aynı dosya gerekir. Portal ölçümü ve müziği yalnız site sürümünde kalır. Fiziksel cihaz denemesi yapılana kadar ana dalı değiştirme. Geri dönüş için adayı birleştirmeden kapatmak yeterli. Canlı veri tabanı şeması değişmedi.
