# kg-dolmus-yenileme · Ankara V4 · 28 Aralık 2026

Codex · Yalnız aday dalı. V3 ana sürüm. HRAFEL OS ortak projede görev görünmedi, eski kayda ek ikinci ID oluşturulmadı. Batus kayıt dalı codex/kg-dolmus-v4-kayit-20261228.

## Tasarım ve kaynaklar

[Ankara fotoğrafı](https://commons.wikimedia.org/wiki/File:Ankara_ula%C5%9F%C4%B1m.JPG) ve [Solfasol s.18](https://solfasol.tv/cdn/sayilar/solfasol-2011-10_006.pdf#page=18) oran, cam, kuşak ve kısa burun için incelendi. Çizim Canvas. Ölçek fotoğraftan görsel tahmin. Hatlar, mesafeler ve ücretler oyun kurgusu. Yağmur fren mesafesini uzatıyor. Atkılı yolcu +50, doğru üst +15 ve hatasız 2 m yanaşma +30. Tam seferde güvenli duruşlar çırak, kalfa, şoför, usta kademelerini açıyor.

[CC0 efekt envanteri](../portal/audio/SOURCES.md) esas alındı. dolmus-v1 rölanti ve sürgü, plaka-v1 yol 2.51, sinyal 16.2, fren 16.55, kelime-v1 fren havası 9.54 saniye. Basınç boşalması için arşivdeki kayıt Oscar de Ávila 140036 (tren freni). Ham kayıt ile kesit birebir eşleştirilmedi. Dolmuşun kendi pnömatik kapı kaydı bulunamadı. Ortak müzik, efekt arşivi ve oynatıcı değiştirilmedi. Ses tetikleme teknik olarak denetlendi. Kulakla son miks onayı açık.

## Görsel turlar ve yayın kapısı

1. Yol dilimlerinde çizgi, kabinde açıkta kalan şoför, araca uymayan durak perspektifi görüldü.
2. Asfalt birleştirildi, şoför gövde arkasına alındı, durak yan cepheye geçti. Sıralı ağaçlar, boş dükkânlar ve küçük sonuç ekranı öne çıktı.
3. Çeşitli taçlar, sokak aydınlatması, tezgâh ve kaporta detayları çizildi. 320 ve yatay sonuç ekranı sıkıştırıldı. Geniş PC görüntüsü incelendi. Çevrede modüler tekrar ve dar kabinde koridordan geçerken görüntü örtüşmesi hâlâ mümkün.

| Ölçüt | Kanıt |
|---|---|
| Kutu ile üç ekran | Kutu-Dolmus-V4.jpg, 390×760, üst Kutu, alt aday. Görsel onay açık |
| Yazısız amaç | Araç, yol ve durak görsel. Oyuncu testi açık |
| Hamle dünyayı değiştiriyor | Sürüş, yanaşma, basamak ve koltuk, Dolmus-Kabin-V4.jpg |
| Kuzgo kuralı | Beş hatta çağrı açık ve kapalı motor testi, farklı yolcu ve puan |
| İlk 10 sn | Otomasyon gaz ve yönü kullandı. Yazısız insan testi açık |
| Tekrar isteği | Tekrar düğmesi çalışıyor. Öznel değerlendirme açık |
| Fiziksel iPhone | Cihaz yok. Koyu mod ve Safari doğrulanmadı |
| Ödülsüz gönüllü tekrar | İnsan gözlemi yok |

Yayın kapalı. Fiziksel Safari'de koyu mod, gaz + yön 5 sn, bırakma, yatay dönüş, kabin ve gerçek ses sınanmalı. Yeni oyuncunun ilk hamlesini ve ödülsüz tekrar kararını kaydet. Batuhan onayı gerekli.

## Tekrar çalıştırma

Depo kökünden node dolmus-oyunu/v4.test.cjs ve Playwright ile python3 dolmus-oyunu/v4.browser.py, v4.normal.py, v4.desktop.py. CHROMIUM ile yürütülebilir dosya belirtilebilir. Kısmi depo aynası kullanıldı. Tam depo CI kapsamı iddia edilmiyor. Normal hız ilk hat, diğer hatlar saat kontrollü Chromium. Son kozmetik düzeltmeler ve fren ses aralığından sonra masaüstü ile çevrimdışı açılış tekrarlandı. Beşinci hatta Kuzgo ile 2 kişi kapasiteden bekleyebilir. Üç yıldız tüm yolcuların alınmasını gerektirmiyor.

## Çalıştırma çıktısı
~~~
[motor4]
1 normal 4 7 0 83 4 843 93s
1 Kuzgo 4 8 1 74 4 866 102s
2 normal 5 11 0 91 5 1130 127s
2 Kuzgo 5 13 2 82 5 1229 140s
3 normal 6 16 0 65 6 1245 175s
3 Kuzgo 6 18 2 65 6 1397 183s
4 normal 6 15 0 83 6 1319 167s
4 Kuzgo 6 17 2 83 6 1470 176s
5 normal 7 28 0 57 7 1644 245s
5 Kuzgo 7 29 3 66 7 1819 248s
Usta 1 done 100 0 3 0 { brake: 0, traffic: 0, bump: 0 } 4
Usta 2 done 100 0 3 0 { brake: 0, traffic: 0, bump: 0 } 5
Usta 3 done 100 0 3 0 { brake: 0, traffic: 0, bump: 0 } 6
Usta 4 done 100 0 3 0 { brake: 0, traffic: 0, bump: 0 } 6
Usta 5 done 100 0 3 2 { brake: 0, traffic: 0, bump: 0 } 7
Seats, change, rain and standstill PASS
[normal4.log]
[[0, 'drive', 0, 0, 0, 100, 5, 5]]
[[0, 'drive', 1, 0, 0, 91, 25, 25]]
[[0, 'boarding', 1, 1, 0, 91, 45, 45]]
[[0, 'boarding', 2, 1, 0, 82, 65, 65]]
[[0, 'drive', 3, 3, 0, 74, 85, 85]]
[[0, 'done', 4, 8, 0, 74, 101, 101]]
RESULT [[0, 'done', 4, 8, 0, 74, 101, 101]]
[test4]
1st real time 2/8 yolcu • %100 konfor 2/4 İncirli · 112 m
hash http://game.local/dolmus-oyunu/yokus.html#sefer=2-1-23-1-200
hash http://game.local/dolmus-oyunu/harita.html#meydan=abc
hash http://game.local/dolmus-oyunu/klasik/#sefer=3-4-222
[8.725587960909417, 0.8877333357095112, [9.964897959183673, 9.964897959183673, 43.129229024943314, 33.544761904761906, 33.544761904761906, 33.544761904761906]]
fx music [False, 'true']
touch audio reset PASS
controls 320 640 PASS
controls 390 760 PASS
controls 430 900 PASS
controls 740 390 PASS
controls 1024 600 PASS
controls 1366 768 PASS
controls 1920 1080 PASS
[0, 'drive', 0, 0, 100, 0, 5.783333333333318]
[0, 'boarding', 0, 0, 100, 0, 12.783333333333548]
[0, 'drive', 1, 0, 91, 0, 28.283333333333008]
[0, 'boarding', 1, 0, 91, 0, 40.28333333333233]
[0, 'done', 4, 8, 74, 0, 100.86666666666223]
Çırak · 1 güvenli duruş · 0 doğru üst
8 yolcu · %74 konfor · 100 sn
3 tam duruş · 1 atkılı · 0 kaçan durak
0 sert fren · 2 yakın takip/ışık · 1 kasis {"best":[{"points":401}]}
[1, 'done', 5, 13, 91, 0, 133.3999999999983]
[2, 'done', 6, 18, 56, 0, 183.60000000003825]
[3, 'done', 6, 17, 83, 0, 173.70000000003037]
[4, 'done', 7, 29, 66, 0, 245.36666666675407]
5 hat / 28 durak PASS
[pc4last]
Tam para üstü! +15 [4.7599, 5.2449, 0.15, 16.2, 2.51, 16.2, 16.55, 16.55, 9.54, 0.96]
Desktop / standstill / V3 / FX / fare PASS
[offlog]
portable 18 Gazı basılı tut
[rehber]
Rehber bağlantıları, 7 başlık ve 8 ölçüt doğrulandı.
[durum]
Rehber bağlantıları, 7 başlık ve 8 ölçüt doğrulandı.
Durum dosyalari: 7+12 oyun, 16 adim, Dot bosta, 4 gorev: PASS
[sonraki]
Sonraki adımlar: active-only plan and dynamic queue PASS
[ajan-gorevleri]
Ortak ajan görevleri: şema, çakışma, pano, escaping, bozuk kayıt fallback PASS
[game-touch]
PASS: 41 game pages, editable controls and non-game scope
[arama ilk tarama]
      /dolmus-oyunu/  [51/96 harf, 118 kelime, 253 KB]
    UYARI JavaScript olmadan 118 kelime var (en az 120)
    UYARI "nasil oynanir" h2 basligi yok
    UYARI 1 site ici baglanti (en az 3)

0 hata, 3 uyari
[arama son tarama, Nasıl oynanır ve eski sürüm bağlantıları eklendi]
TAMAM /dolmus-oyunu/  [51/96 harf, 137 kelime, 253 KB]

0 hata, 0 uyari
~~~
