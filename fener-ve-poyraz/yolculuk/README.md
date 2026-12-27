# Fener ve Poyraz · Yirmi Oda

Aday klasör `/fener-ve-poyraz/yolculuk/`. Depo kökünden HTTP ile sunulur. Üretim adresi değiştirilmedi. Ortak Kuzgo, font ve ses dosyaları salt okunur kullanılır. Beş WebP dosyası dörder özgün sahne içerir. Arka planlar görsel üretim aracıyla oluşturuldu. Kahramanlar, kapılar ve çarpışmalar çalışma anında çizilir. Yeni ses ve müzik eklenmedi.

Sol üstten oda değiştir. Tüm odalar açıktır. A D W veya yön tuşları ile hareket et. Q karakter değiştirir. E üfler. İki kişilik modda ikinci oyuncu oklar ve Enter kullanır. M genel görünümü açar. Soru işareti o anki hedefi gösterir. Kapıda beklerken yönü bırakıp tekrar basarak geri çıkılabilir. Altın halka Fener, turkuaz baklava Poyraz, pembe kristal isteğe bağlı tılsımdır.

Oda ve mod bağlantısı için `?oda=19&mod=duo`. Günün odası UTC gününe göre dönüşümlüdür. V11 kişisel süre ve yıldızları tek ve iki kişi için ayrı tutar. Eski kayıt anahtarlarına yazmaz. Yeni odalar farklı kurallara sahip olduğundan eski süreler taşınmaz. Eski rota bağlantıları adayın web sürümünde V9'a yönlenir. Başlangıçtaki kayıtların tamamı ve eski bağlantıların tüm sürümleri gerçek hesapta denenmedi.

## Odalar
1. İki Kemer — köprü, iki kule, Kuzgo, avluya dönüş
2. Zeytin Değirmeni — ışık, çift üfleme
3. Yıldızlı Hamam — Fener levhası, çift üfleme
4. Fener Çarşısı — Poyraz levhası, Kuzgo
5. Gün Doğumu — yelken, ışık
6. Yel Sırtı — çift üfleme, ışık kilidi
7. Tersane — sandık, çift üfleme
8. Fırtına Burnu — Fener levhası, Kuzgo, çift üfleme
9. Mavi Oyuk — Poyraz levhası, ayna
10. Cam Boğaz — ışık, çift üfleme, buz, buz
11. Mor Damar — ayna, Kuzgo
12. Tuz Ocağı — sandık, çift üfleme, süreli zemin
13. Su Terazisi — sandık, yelkenli geçit
14. Akrep ile Yelkovan — Poyraz levhası, çift üfleme, süreli zemin, süreli zemin
15. Taşkın — yelken, Kuzgo, süreli zemin
16. Bakırhane — sandık, çift üfleme, ışık kilidi
17. Hilal Rasathanesi — ayna, ışık kilidi, ışınlanma
18. Mor Avlu — Fener levhası, ayna, Kuzgo
19. Güneş Tutulması — Poyraz levhası, Kuzgo, çift üfleme, ışınlanma
20. Son Vapur — sandık, çift üfleme, Kuzgo, süreli zemin, buz

## Test

`qa` içinde Node ile sırasıyla `node test.cjs`, `node solve.cjs`, `node solve.cjs --bonus`, `node replay.cjs` çalıştırılır. Motor kopyası game.js içinde birebir bulunmalıdır. Tarayıcı için Python Playwright, CHROME ve URL ortam değişkenleri gerekir. verify.py kontrollü saat ve klavye girdileriyle oyun döngüsünü çalıştırır. touch.py gerçek zamanlı Chromium dokunma olayları gönderir. Performans betiği aynı dizinde V10 ve V11 tek dosya önizlemelerini bekler. test.txt ham sonuçları içerir. Bellek değeri Chromium'un yuvarlanmış JS heap tahminidir, cihaz belleği değildir.

## Yayın engelleri

Fiziksel iPhone Safari, bağımsız oyuncuyla yazısız ilk hamle ve gönüllü tekrar, Kutu Kapışması ile üç görsel tur, tam depo üzerinde portal ve arama denetimleri, düşük güçlü cihaz performansı ve açık yayın onayı bekleniyor. Görsel düzenler ayrı olsa da bazı oda çiftleri ortak platform geometrisi kullanıyor. Yelkenli geçit ve ayna birer anahtar olarak çalışıyor. Fiziksel karşı ağırlık dengesi, serbest ışın yansıması, kostüm vitrini ve çevrimiçi oyun bu adayda yok.
