# Fener ve Poyraz — Kayıp Anahtar
27 Aralık 2026. Yayın adayı, **canlı değildir**. Sadece Fener dosyaları; Astra'nın Kazı Var ve başka oyunlarına dokunulmadı.

## Rehber
`portal/DOT-OYUN-KURMA-REHBERI.md`, `SES-REHBERI.md`, `OYUN-KALITE-STANDARDI.md` ve son DEVIR okundu. 390 Kutu tam turu (2.566 puan sonuç), Bilgi tam turu (2 doğru/3 yanlış sonuç) ve Çatı başlangıç, gerçek zıplama/koşu incelendi; Çatı'da bitiş ekranı doğrudan yakalanmadı. Üç fikir:
- Işık taşları var eder; rüzgâr hareketli yelkenleri sürer, Kuzgo çaldığı anahtarı bırakır.
- İki vana suyun yönünü değiştirir.
- Fenerle çalışan bir asansör, Poyraz'ın taşıdığı yükle ilerler.
İlk fikir seçildi: fiziksel etki ve ayrı iki rol hiçbir yazıya gerek kalmadan okunuyor.

İlk kelimesiz sahne tek tuval 390 ve 1366'da incelendi; önce gölgeli köprü ve Kuzgo anahtarı, ardından motor, en sonda metin/düğmeler. Çatıdaki esneme hissi: zıplamada uzama, inişte ezilme; kutu açılması örneği: ışıkla bekleyiş ve fiziksel sonuç. Erişilebilirlik kaynağı: https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/ - isim/renk değil, katılaşma ve kapı açılması, ayrı şekilli levhalar ve mühür doluluğu.

## Yeni kalite standardı
1. Hareket: 120 Hz motor, kısa tuş dokunuşu tutulur, 0.145s jump buffering ve 0.11s coyote, yönlü üfleme, görünen çark/taş. Işık 0.28s bekleyiş, katılaşma; mekanik kesintisiz. Sessizde fiziksel sonuç aynı. Azaltılmış hareket sabit dekor animasyonu ve squash'ı durdurur; gerçek hareket korunur. 
2. Yaşayan dünya: gece sarnıcı, kemer/pencereler, kırmızı ve mavi iki özgün oyun karakteri, lamba/ışık, su, üç plan. Görünmeyen sekmede ve molada tuval tekrar çizilmez; ses döngüsü ve müzik durur, fizik ve süre donmuş. 
3. Kuzgo: yedi odada parlayan anahtarı çalıp tüneğe kaçar; Fener ışığıyla ilk hareketi yapar, Poyraz yönlü esintisiyle anahtarı düşürür. Anahtar alınmadıkça kapı açılmaz. Kemik/rol gerçek dünyayı etkiler, karga varlığı kazanma kuralına bağlıdır. 
4. Risk/ödül: ilk odanın yarığı kısa doğrudan sıçrama veya aşağıdaki güvenli ara taş üzerinden iki aşama. Düşüş yıldızı azaltır; süre puana yansır. İki yol yasal motor girdileriyle aynı üst terasa ulaştı. Rekorlar oyuncunun yerel cihazında.
5. Nadir tepki: Kuzgo anahtarlı odada hiç düşmeden bitirilirse farklı kısa sevinç ve söz; aynı durum, aynı fırsat. Ek puan, rozet, şans/para ödülü yok. Aynı koşul olmayan sıradan odada tetiklenmez.
6. Sosyal: tek kişi ya da aynı cihaz iki kişi, oda/mod/yıldız/süre içeren kullanıcının başlattığı `#rota3` hedef bağlantısı. Gerçek ulusal/haftalık liste, hayalet, davetli ağ eşleştirme ve yayıncı odası desteklenmez; sahte oyuncu yok.
7. Kimlik: `kuzgun-sarnic-v3` yerel sonuç, en iyi yıldız sonra süre, her mod ayrı. `v2` ve `v1` salt okunur bırakılır. V2 odaları ayrı sayfada, eski linkin hedefi aynıdır. Çakışan ve karşılaştırılamayan skorlar birleştirilmez. Merkezi profil henüz bağlanmadı; hesap, kişisel veri veya sunucu puanı gönderilmez. Mevcut çerezsiz sayaç korunur.

## Doğrulama
- `node fener-ve-poyraz/test-liman.cjs`: 20/20, 0 düşüş; girdiyle çözülen süreler 12.92–21.09s. Tek oyuncu kapıyı açamaz; Fener yelkeni itemez, Poyraz ters yönde üfleyince yelken hareket etmez, ileri yönde gerçek mesafe kateder. Düşmeden Kuzgo tepkisi 7 odada koşullu. Model testi kullanıcı gözlemi değildir.
- Gerçek 390×760 dokunmatik düğme turu, 3 yıldız, 1.628 puan, 43,07s, 0 düşüş. Sağ basılı tut, sıçrama ardından sağ, karakter değiştir, diğer mühürü al, fiziksel kapı açıldı. Masaüstü 1366×768 gerçek D/W/Q tuşları, 2 yıldız, 1.550 puan, 39,97s, 1 güvenli-taş dönüşü. Eski v2 #rota önizlemede doğru eski hedef, ?bolum=1 eski sekiz odalı oyunu açtı ve eski 3/8 kaydı gösterdi.
- Mobil iki kişi ayrılınca gerçek 390 ekranda iki izometri bozulmayan yakın kamera, birinde Fener, ötekinde Poyraz; düzeltilen ikinci kamera aynı 0.8 ölçek; 320 menü/başlangıçta kontroller okunur. 430/740/1920 gerçek tam tur henüz doğrulanmadı; fiziksel iPhone/Android cihazı veya gerçek iki parmak testi yok.
- Görsel tur 1: kelimesiz sahne, yarım Fener ve çok boş kemer. Tur 2: yakın kamera, asma lambalar ve taş mozaikleri; menü/oyun/bitiş gerçek mobil/PC görüldü ve bitişte karakterler panelin altında kaldığı fark edildi. Tur 3: menü/bitiş büyük gerçek karakterler, sonuç sahnesinde açık kapı ve Kuzgo; çift kamerada ikinci ekran ufak kaldığı için eşitlendi ve tekrar gerçek görüntü kontrolü yapıldı. Kutu karşılaştırmasının tek 390 görsel dosyası ve son PC sonuç kanıtı için kök ajanın çekimi bekleniyor.
- Aynı bulut Chrome görünür sekme, 390 iframe, 30s RAF örneklemi: eski 1771 kare, p50 16.70ms, p95 16.70ms, 3 >50ms, max99.90ms; yeni 1775 kare, p50 16.70ms, p95 16.70ms, 4 >50ms, max66.70ms. Aynı D/W/A/Q döngüsü denenmiş olsa da iframe odaklanması nedeniyle yeterli hareket gözlenmedi: bu **açık sahne çizim** karşılaştırmasıdır, aynı oynanış rotası olarak doğrulanmadı. Gerçek 30s aynı girdi rotası yeniden çekilmeli.
- Efekt çağrıları SESLER.md ile eşleşir; mevcut kayıtlar referans edildi, yeni ses üretimi yok. Ses kulakla / fiziksel cihazda kontrol edilmedi.
- Koyu renk şeması meta + CSS; iPhone gerçek cihaz ve azaltılmış hareket tarayıcı tercihi ile son doğrulama bekliyor. Eski paylaşım/meta ve katalog kapağı henüz değiştirilmedi; yayımdan önce güncel gerçek kapak ve metadata yayıma hazırlanmalı. 8. bağımsız gerçek oyuncu, teşviksiz tekrar oynama testi mevcut değil; **doğrulanmadı**. Yedi önceki ölçüt insan gözlemi, karşılaştırma ve gerçek ekranla tamamlanmadan, sekizinci ölçüt doğrulanmadan canlıya alma.
