# Poyraz ve Kuzgo · V12

Oyunda çalışan efektlerin kaynağı V11'de gömülü iki gerçek kayıt paketi. Kaynak dökümü portal/audio/SOURCES.md içinde Fener ve Poyraz, dikey sarnıç ve ortak Kuzgo başlıklarında. Ortak portal dosyaları değişmedi. Müzik eklenmedi.

| Olay | Kayıt ve kullanım |
|---|---|
| ufle | Sazlıklarda rüzgâr, SamuelGremaud #411846, https://freesound.org/s/411846/. V11'in üç ayrı kesitinden iki katman. Her üfleme sırasında 365 ms ayrılır. 20 ms oynatıcı payıyla 385 ms. |
| kanat, gakMerak | Ortak Kuzgo kaydı, Fener kuşu kaçırdığında ve Poyraz anahtarı düşürttüğünde |
| dokun, zipla, in, levha | V11 düğme, sıçrama, taş iniş ve basınç levhası |
| cark, isik, tasi, yelken | V11 mekanizma, ışık, geçit ve yelken kayıtları |
| muhur, kapi, suya, kazan | V11 toplama, kapı, düşüş ve bitiş |

Üç rüzgâr kesitinin eski RMS düzeyleri yaklaşık -25,7 dBFS idi. Yeni montajda her biri kodlama öncesi -28 dBFS. Önce 145–2500 Hz bandında kısa esinti, altına başka bir kaydın 90–750 Hz aralığı. İlk 67 ms içinde yükselir ve 360 ms'de söner. Yeni dalga, sentezleyici, yapay zekâ sesi yok. MP3 yeniden kodlandı. Ortak ses motorunun sadece bu iki profilini içeren yerel fx.js kullanılır. Yeniden üretmek için V11 önizlemesine gömülü fener MP3 kaydını src.mp3 olarak alıp qa/mix.py tarifini uygulayın.
