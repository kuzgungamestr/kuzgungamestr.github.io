# Mahalle Dolmuşu — gerçek kayıt istekleri (Claude)
Mevcut dolmuş profilinin board/alight/transfer/wrong/win kayıtları ve ortak gerçek kanat sesi kullanılıyor. Yeni yokuş motorunda aşağıdaki gerçek kayıt eksik olduğundan sessiz kalır. Ortak ses dosyaları ve kodu Claude sorumluluğunda.
- `door`: kısa dolmuş sürgülü kapı mekanizması açılır/kapanır, ayrı kayıtlar, 0.2–0.5 sn.
- `perfect`: gerçek kısa durak zili, 0.15–0.35 sn, yumuşak.
- `brake`: sert frenle poşette portakal yuvarlanması, 0.3–0.6 sn, komik ama doğal.
- `idle`: sessiz dolmuş motoru rölantisi, döngü; müziği örtmesin.
- `green`: hafif sinyal/ışık değişimi, 0.2 sn.
Sırf eksik ses için yapay ses, osilatör, gürültü üretimi yok.

Hazır (Claude, 26 Aralık 2026): beş sesin gerçek kaydı `portal/oyun/ses.js?v=9` içindeki `dolmus` paketinde, dosya `portal/oyun/ses/dolmus-v1.mp3`. Sayfa bunları çağırmıyordu, `yokus-ui.js` içine yalnız şu çağrılar eklendi, korunsun:
- `Ses.cal('door')` kapı açılırken, `Ses.cal('doorClose')` yolcular bindikten sonra kapanırken, `Ses.cal('perfect')`, `Ses.cal('brake')`, `Ses.cal('green')`.
- `Ses.dongu('idle',hız)` her karede; oyun dışında, molada ve gizli sekmede `null` verilir, motor susar.

## V5.1 — kayıt onarımı (29 Aralık 2026)

V5'teki kapı hışırtısı, adım, bozuk para ve çevrimdışı osilatör/sentetik gürültü kaldırıldı. Yalnız gerçek kayıt parçaları; ortak müzik ve ses bankaları değişmedi. Yeni `audio/v51-realcues.wav` tek PCM bankasıdır (44.1 kHz, mono, 16 bit, 256416 bayt, 2.907 s, SHA-256 `6974388692fb5a9ce68d1a2d446f1809df05d3ef63db4dec44ee65730364c7b7`). Kapı açılışı ve kapanışı ayrı olaydır; yeni ses hazır değilse yalnız mevcut gerçek `door` / `doorClose` çalar, üst üste iki kapı kaydı çalmaz. Çevrimdışı bankalar yüklenemezse sessiz kalır; dosya yokken yapay ses üretilmez.

| Olay | Kayıt / kaynak | Kırpma ve oynatma | Dinamik düzey |
|---|---|---|---|
| `door` | [puerta del bus que se abre.wav · mariana045 #409230 · CC0](https://freesound.org/people/mariana045/sounds/409230/), [bus door · zombiechick #380320 · CC0](https://freesound.org/people/zombiechick/sounds/380320/) | Gerçek otobüs kapısı kaydındaki belirgin hava benzeri salım 5.555–6.195 s, okul otobüsü mekanizma darbesi 0.245–0.475 s daha alçak düzeyde aynı kayda karıştırıldı. Tek klip 0.64 s, baş/son kısa fade. | −19 dB |
| `close` | Mevcut gerçek `dolmus-v1.mp3` bankasının V4 `doorClose` kesiti (önceki kaynaklar: [SOURCES.md](../portal/audio/SOURCES.md), [V4-KANIT.md](V4-KANIT.md)). | Bankadan 2.070–2.545 s; 0.475 s, kısa fade. | −20 dB |
| `step` | [Kenney RPG Audio · CC0](https://kenney.nl/assets/rpg-audio): footstep00, 01, 02 gerçek foley | 0.249 / 0.282 / 0.242 s; üç sıra dönüşümlü, tek etkin adım. | −22 dB |
| `ticket` | [Kenney RPG Audio · CC0](https://kenney.nl/assets/rpg-audio): handleCoins2 | 0.338 s, kısa fade. | −23 dB |

Doğrudan kaynak sayfaları 29 Aralık 2026'da CC0 olduğuna dair yeniden okundu. Freesound ana ses dosyası oturum istiyor; rehberin izin verdiği açık CC0 kayıt arşivlerinden okundu ve arşiv katalog SHA-256'ları birebir doğrulandı:

- [RezAIT00/rezsfx #409230](https://github.com/RezAIT00/rezsfx/blob/main/packs/field/audio/bus-door-opening-409230.ogg) SHA-256 `79e50b00b8bf59542fa8f801bd4923ed2a455e8acbb6e3794fbd9dace776d1b4`.
- [RezAIT00/rezsfx #380320](https://github.com/RezAIT00/rezsfx/blob/main/packs/field/audio/bus-door-380320.ogg) SHA-256 `5723a89540b2ca54305d417defcdcdf6d343496231c4544cd4a25168c6040e99`.
- [Kenney foley arşivi (RPG Audio)](https://github.com/Robj1925/free-sfx-library/tree/main/sounds/lavender-cc0-sounds/kenney_rpgaudio/Audio): footstep00 `6fe61ef1fc3bcf0e253bf2eb64759db6cb69e2fe452f4d88cc597ecf78a3d601`; footstep01 `313472dba31fd0c855376069fa368bb5a198c27251cc8398ef464578b7047a4c`; footstep02 `2d9575b7dead6e1217ca113991fc5229e9b6d998ea0726ebbb277e7398ab888f`; handleCoins2 `4b857968d64f9ac9336a10ffac6694d7547e1f01566ad6857b30bc8db3ee6c32`.
- Mevcut `dolmus-v1.mp3` bankası Git blob `99b0deb9f4333debf593ef3b978e7ec630e2e97a`, kaynak SHA doğrulandı. Eski V4 tren freni yerine açılış için gerçek otobüs sahası kaydı seçildi.
- Yüksek frekanslı salım, açılış kaydının yaklaşık 5.6–8.7 s bölgesinde ölçüldü. En yüksek bankadaki net tepe −4.25 dBFS; tanımlı olay düzeyi, stüdyo 200 ms K-ağırlıklı ölçümüne göre ayarlandı. V5.1'de ses üretimi değil, kayıt kırpma/fade/filtre/seviye işlemleri kullanıldı.

**Eksik:** Tam Ankara dolmuşunun kendi pnömatik kapı donanımına ait ses kaydı kesinleşmedi; #409230 gerçek otobüs kapısı kaydıdır, basınç mekanizmasının fiziksel modeli belirtilmemiştir. Kapanışa mevcut gerçek banka kaydı kullanıldı. Kulakla son miks ve fiziksel iPhone Safari kabulü henüz yapılmadı; ölçüm bunların yerine geçmez.

## V8 · Radyo

Ayarlar’da bir kanal seçerek hem önizlemeyi hem sefer radyosunu aç. Sürüşte FM kanalları dolaşır. Parça adına dokunarak sesi açıp kapatabilirsin. Radyo açık başlar; oyuncunun kapalı kaydı korunur.

- 1 Ocak 2027: yapay zekâyla üretilmiş beş demo kaldırıldı. Yedi parça da gerçek topluluk kaydıdır: Turku, Nomads of the Silk Road, CC BY 4.0. Adı oyunda (Radyo yardımı) ve ana sayfadaki Müzikler listesinde yazar. Kaynak sayfaları tek tek görüldü:
  - 06 FM: Misket, Ah Bir Ataş Ver (https://freemusicarchive.org/music/Turku_Nomads_of_the_Silk_Road/Alleys_of_Istanbul), Süt İçtim Dilim Yandı (https://freemusicarchive.org/music/Turku_Nomads_of_the_Silk_Road/Nomads_of_the_Silk_Road).
  - Ankara Oyun Havası: Fidayda, Misket. Türk Halk Müziği: Harmandalı, Aman Avcı Vurma Beni, Maçka Yolları.
  - Değişiklik: düzey −18 LUFS, 96 kbps; Fidayda ritmin başladığı yerden, Maçka Yolları ilk 108 saniye. Parça süreleri radyo.js'te üçüncü değerdir; dosya değişirse süre de değişmeli.
- `yedek.js` 06 FM parçalarının ilk 45 saniyesini taşır. Yalnız bağlantı yokken, dosya açılmazsa ya da tek HTML'de çalar.
- Site kaynaklarında saatli kanallar MP3 dosyalarını oyunun sunucusundan alır. Tek HTML’de hepsi gömülüdür. Tarayıcı çevrimdışı bildirimi verir, kayıt açılamaz veya yükleme 7 saniye takılırsa 06 FM devreye girer. Bağlantı döndüğünde istediğin kanalı yeniden seç.
- Radyo Seymen ve TRT Türkü bağlantıları ayrı sekme açar. Bu harici yayınlar oyuna aktarılmaz. Oyun bu sekmelerdeki sesi veya kesintiyi yönetemez.
- Müziğim için cihazdan bir veya daha fazla ses dosyası seç. Tekrar seçim listeyi değiştirir. Parça adları ve dosyalar sunucuya gönderilmez. Sekme yenilenince kişisel liste silinir.
- WebKit ile 320×568 boyutunda Mamak seferinde çevrimdışı geçiş ve kişisel liste kontrol edildi. test/drop.cjs ses hatasını ve zaman aşımını taklit eder. Fiziksel iPhone doğrulaması yapılmadı.
