# Kuzgun Oyun ses tasarımı V1
Kaynak: Kullanıcının mevcut Kuzgun-Ses-v1.1-Ek-Paket ses kütüphanesindeki CC0 1.0 ses kayıtları. Yeni müzik, konuşma veya sentez yok. Aşağıdaki sesler yalnızca mevcut kayıt kesitlerinden mono 44.1 kHz MP3, 64 kbps, kısa fade ve pik seviyesi azaltma ile hazırlandı. Ticari kullanım ve yeniden dağıtım CC0 kapsamında; kaynakları koruyoruz.
- click.mp3: Ben Burnes, Flashlight Clicky 1, 0.075–0.225 s.
- card.mp3 ve page.mp3: Ben Burnes, Page Turn 1, 0.17–0.44 ve 0.78–1.57 s.
- thunk.mp3: Ben Burnes, Good Thunk, 0–0.16 s (tok temas, birebir mühür kaydı değil).
- reject.mp3: Soundza SoundKit, grimy-radio-static-texture, 0.03–0.25 s.
- step1/2/3.mp3: Kenney, Impact Sounds, footstep_concrete_000/001/002.
- Ben Burnes üretici ve CC0: https://ben-burnes.gumroad.com/l/MicroPacks2021
- Kenney: https://kenney.nl/assets/impact-sounds
- Soundza: https://github.com/soundza/soundkit/blob/main/LICENSE-AUDIO
- Arşiv: https://github.com/Robj1925/free-sfx-library
- Lisans: https://creativecommons.org/publicdomain/zero/1.0/
(25 Aralık 2026: efektler artık baştan açık, ilk dokunuştan sonra çalar.) Önceki kural: Varsayılan sessiz; sadece kullanıcı etkinleştirince kayıtlı ayar ve tarayıcıda kısa efekt oynatma. Sonuç, rekor veya kişisel veri dışarı gönderilmez. Refleks oyunu yeşil sinyal için ses üretmez, böylece sesli oyuncuya ölçüm avantajı verilmez. Ana sayfada müzik yok.

## V2 — Oyun başına fiziksel kimlik (Plaka / Sarnıç)
Aşağıdaki 14 yeni efekt **aynı CC0 kaynak paketinden gerçek kayıtlar**; yeni ses üretimi yapılmadı. Gerçek sesler kesildi, kısa fade ve EQ uygulandı, mono 44,1 kHz 96 kbps MP3 çıktısı alındı; bazı olaylar iki gerçek kayıt birlikte düzenlenerek zenginleştirildi. İsimler oyundaki kullanımı anlatır; ör. metal menteşe kaydı gerçek plaka kaydı değil, plaka oturma hissi için Foley'dir.
| Dosya | Kayıt ve kesit (sn) | Olay |
|---|---|---|
| plate-touch.mp3 | Ben Burnes Flashlight Clicky 1, .075–.225 | Menü / düello yanıtı |
| plate-lock.mp3 | Ben Burnes Metal Hinge, 3.29–3.55 | Doğru yanıt |
| plate-lock-alt.mp3 | Aynı kayıt, 3.60–3.89 | İkinci doğru yanıt alternatifi |
| plate-dull.mp3 | Ben Burnes Good Thunk, 0–.205, düşük geçiren EQ | Yanlış yanıt |
| plate-round.mp3 | Ben Burnes Page Turn 1, 1.12–1.68 | Tur bitişi / oyuncu değişimi |
| plate-start.mp3 | Ben Burnes Metal Hinge, 1.68–2.18 | Tur başlatma |
| plate-series.mp3 | plate-lock + plate-touch, +70 ms | 3/5/10 doğru beceri serisi |
| plate-finish.mp3 | plate-round + plate-lock, +340 ms | Kusursuz tur |
| stone-plate.mp3 | Ben Burnes Good Thunk, 0–.32 | Taş levha / başlama |
| stone-fall.mp3 | Kenney concrete footstep 002, 0–.112, düşük geçiren EQ | Düşüş |
| seal-pickup.mp3 | Ben Burnes Flashlight Clicky 1, .69–.91 | Mühür toplama |
| gate-open.mp3 | Ben Burnes Metal Hinge, 1.55–2.65 | Zaman kilidi |
| gate-latch.mp3 | Ben Burnes Metal Hinge, 3.28–3.94 | Kalıcı mekanizma |
| gate-finish.mp3 | gate-open + gate-latch, +650 ms | Oda bitişi |

Fener ve Poyraz sıçrama/inişleri mevcut üç Kenney ayak kaydından sırayla gelir. Dosyalar toplam ~88 KiB. Bütün sesler isteğe bağlı, kullanıcı dokunmadan hiç yüklenmez; dördü geçerse en eski ses kesilir, aynı olay 65 ms’den kısa aralıkla tekrarlanmaz. Doğru ve yanlış düello sesi tamamen aynıdır; sonuç gizli kalır. Kullanıcı sesi kapatırsa çalışan sesler de kesilir. Görsel geri bildirim ses olmadan aynı biçimde çalışır. Sonuçları yeniden incelemek kutlama sesini tekrar tetiklemez. Rastlantıya dayalı ödül, sahte kazanma ya da kumarhane sesi yok.

### Plaka V1.19 sayaç / menü
- plate-tick.mp3: Ben Burnes Flashlight Clicky 1, 0–0.075 s, kısa fiziksel düğme dokunuşu, son 5 saniye. Yeni sentez veya müzik yok.
- plate-timeout.mp3: Ben Burnes Metal Hinge 1, 2.40–2.80 s, yumuşatılmış tok fiziksel mandal sesi, yalnız sürenin bittiği gerçek olayda. Hatalı yanıt sesinden farklı. Süre bitince ayrı tur kutlaması katmanlanmaz.
- Oyun modları/garaj/kurallar/favori açıkça tıklanınca mevcut mekanik click. Sayaç yalnız 5, 4, 3, 2, 1'de her saniyede en fazla bir defa; yeniden yüklenen/devam edilen turda bu saniyenin sesi tekrar verilmez. Ses kapalıysa veya sayfa arka plandaysa çalmaz, sonradan kuyruğa alınmaz. İki oyuncunun sayaç/timeout ses düzeni aynıdır, doğru yanıtı belli etmez.

### Kutu Kapışması V1.31
Yeni ses üretimi yok; mevcut CC0 kayıtların yeni olay eşlemeleri: click (menü), plate-start (başlangıç), card (kutu seçimi), gate-open (kapak açılması), plate-round (teklif), gate-latch (karar), thunk (sonuç). Yukarıdaki orijinal kayıt kaynakları ve lisansları geçerlidir. Her puana aynı açılma/sonuç sesi; bahis, gerçek ödül, müzik veya programın korunan sesi yok. Opt-in, azaltılmış hareket tercihi, mute; 7/7 WebAudio decode ve sessizken yeni oynatma yok.

### Günün Nöbeti V1.32
Aynı lisanslı, gerçek kayıtlar: click=menü, plate-start=vardiya, page=dosya, gate-latch=doğru karar, reject=yanlış, plate-round=rapor, plate-tick=son 5 saniye, plate-timeout=süre bitti. Ses açıkken, kullanıcı dokunması sonrası. Tüm sekiz kayıt yukarıdaki CC0 kaynaklardan, yeni ses/müzik üretilmedi; 8/8 decode, 9 WebAudio start, mute sonrası artış yok.

## V1.33 — 13 oyun için fiziksel ses profilleri
Yeni kaynaklar: Joseph Sardin / BigSoundBank, her sesin kendi sayfasında CC0 (public domain) şartı ve orijinal kayıt tanımı doğrulandı. Her efekt gerçek kaydın aşağıdaki seçili kısa bölümünden, mono 44.1 kHz MP3, fade/peak ayarıyla düzenlendi; hiçbir sentez veya müzik yok. Oyun içindeki kullanım bir Foley yorumu, küçük tabak okey taşı veya büyük taş mangala tohumu diye sunulmuyor.
| Dosya | Kaynak, kesit (sn) | Kullanım |
|---|---|---|
| ball-kick1/2/3 | [Ball Kicked](https://bigsoundbank.com/ball-kicked-s1044.html), .28–.49 / 2.39–2.61 / 7.92–8.14 | Futbol vuruşu, sıra değişen gerçek top kayıtları |
| match-whistle, match-finish | [Plastic Whistle #1](https://bigsoundbank.com/plastic-whistle-s1017.html), 2.24–2.67 / 5.35–5.85 | Maç başlangıcı, gol ve maç sonu |
| dice-roll1/2 | [Two dice on wooden table](https://bigsoundbank.com/2-des-sur-table-en-bois-s0581.html), 0–.61 / 4.08–5.10 | Tavla gerçek zar atışı |
| wood-tap | [Gavel, 1 blow](https://bigsoundbank.com/gavel-1-blow-s1588.html), 0–.17 | Ahşap tok temas, pul/duvar |
| stone-tap/2 | [Fall of Stone](https://bigsoundbank.com/fall-of-stone-s1022.html), .18–.45 / 1.69–2.15 | Mangala taş dağıtımı, fiziksel çarpışma Foley |
| ceramic-tap/2 | [Small plate, set on Table](https://bigsoundbank.com/small-plate-set-on-table-s1190.html), .34–.61 / 1.31–1.55 | Seramik temas, okey taşı Foley |
| traffic-horn | [Klaxons, inside car](https://bigsoundbank.com/klaxons-inside-car-s0558.html), 2.34–2.87 | Dolmuş trafik hatası; alçak ses |
| pencil-mark | Ben Burnes, kullanıcının CC0 Ortak/08_Kalem_Yazi.wav, 1.1–1.48 | Kelime doğru yanıt/harf açma |
| booth-vent | Ben Burnes, kullanıcının CC0 Kulube/01_AVM_Havalandirma.wav, 12–22, 0.5s dikiş | Nöbet aktif oyun çevre sesi |
| road-interior | [Car interior, 50 km/h](https://bigsoundbank.com/car-interior-50-km-h-s3099.html), 110–120, 0.5s dikiş | Şerit Kaçışı aktif yarış çevre sesi |
Kayıt kaynağının lisans sayfası: https://bigsoundbank.com/licenses.html ; CC0 https://creativecommons.org/publicdomain/zero/1.0/. Seslerin tamamı sessiz başlangıç, kullanıcı opt-in, dört kısa efekt sesi üst sınırı; iki ayrı düşük düzeyli ortam döngüsü yalnız aktif oyun, duraklama/sonuç/arka plan/mute durumunda durur. Bunlar müzik değildir. Refleks görsel sinyal öncesi ses verilmez. Gerçek WebAudio 13/13 profil ve 10/10 oyun giriş/olay smoke, sessize alındığında yeni kaynak çalışmadı. Fiziksel telefon dinlemesi ayrıca gerekir.

## V1.34 — Her oyun kendi ses dünyası
Kullanıcının aynı sesin farklı oyunlara kopyalanmaması isteği üzerine her aktif oyun için **tek ayrı ses paketi** (world-<oyun>.mp3) düzenlendi. Her olay ilgili fiziksel kaydın aralığından çalınır; bu dosyalar şarkı veya müzik değildir. 13 bağımsız paket, 104 farklı PCM kesiti; çapraz oyun birebir tekrar yok. Orijinal kayıtlar, kaynak URL/atanmış lisans, kesit aralıkları, gerçek PCM ve paket SHA-256 bilgileri [WORLD-SOUNDS.json](WORLD-SOUNDS.json) içinde.
Özel ses dünyaları: Plaka metal kilit/atölye, Fener taş/kilitler, Çatı çakıl ayak sesleri ve kapıya teslim, Dolmuş sinyal/araç kapısı/korna, Mahalle Maçı gerçek top/düdük/yerel küçük seyirci alkışı, Kelime kalem ve kağıt, Mangala taş sesleri, Okey seramik, Tavla gerçek zar/ahşap, Refleks mekanik tepki (sinyal öncesi ses yok), Şerit araç sinyal/kaporta temas Foley, Nöbet evrak/kalem/radyo/saat, Kutu fiziksel kutu kapağı/kağıt. Bir sesin kaynağı oyun içindeki nesneye birebir denk değilse Foley olarak değerlendirilir, gerçek nesne kaydı iddiası yok.
Yeni kayıt kaynaklarının tümü Joseph Sardin, BigSoundBank, CC0: [Switch #5](https://bigsoundbank.com/switch-5-s0321.html), [Car door #1](https://bigsoundbank.com/car-door-1-s0971.html), [Car sliding door, closing](https://bigsoundbank.com/car-sliding-door-closing-s1511.html), [Applause about 25–50 people](https://bigsoundbank.com/applause-about-25-50-people-2-s0813.html), [Clock](https://bigsoundbank.com/clock-s0007.html), [Mechanical alarm clock, short ring](https://bigsoundbank.com/mechanical-alarm-clock-short-ring-s1373.html), [Car turn signal](https://bigsoundbank.com/blinker-s1021.html), [Metal box lid](https://bigsoundbank.com/metal-box-lid-s0053.html), [Light door](https://bigsoundbank.com/light-door-s0224.html), [Marker](https://bigsoundbank.com/marker-indelible-marker-s0220.html), [Step on gravels](https://bigsoundbank.com/step-on-gravel-s0085.html). Önceki CC0 kayıtları ve iki gerçek ortam döngüsü korunur.
Opt-in sonrasında oyun başına 1 kısa MP3 decode (Nöbet/Şerit ayrıca ortam). Her sample gerçek WebAudio offset/süre ile çalınır. 13/13 profil gerçek tarayıcı testi (her olay, offset, mute), 13/13 gerçek oyun giriş/etkileşim smoke; 104 event varyasyonu regresyon ve çapraz PCM duplicate testi, 14 Node seti; fiziksel iPhone işitsel A/B henüz yok. Özgün arka plan müziği henüz yok.

### Bilgi Merdiveni V1.35
14. bağımsız ses dünyası, 10 benzersiz gerçek kayıt kesiti. Joseph Sardin / BigSoundBank CC0: [Clapperboard](https://bigsoundbank.com/clapperboard-s1011.html) (menü, başlama, seçme, karar kilidi, sonraki soru, rapor; ayrı kayıt kesitleri), [Counter bell #4](https://bigsoundbank.com/counter-bell-4-s2532.html) (doğru), [Buzzer #5](https://bigsoundbank.com/buzzer-5-s1587.html) (yanlış, düşük ses), [Small bell](https://bigsoundbank.com/small-bell-s0010.html) (joker ve final, iki ayrı kayıt kesiti). WORLD-SOUNDS.json kaynak/offset/hash. 14 paket 114 ayrı PCM, çapraz birebir tekrar yok. Orijinal televizyon programı sesi/müziği yok. Gerçek WebAudio 1 decode, gerçek 390 oyun karar/joker/sonuç/paylaşımda 17 kısa efekt çalıştı, mute 17 sabit. Oyun sadece sanal puan, para veya ödül yok.

### V1.39 — recorded Foley refinement
All audio is still edited real CC0 recorded material. Four updated packs have cache-safe file names; other packs byte-identical. Tavla three actual wooden-table dice cuts from Joseph Sardin 2 dés sur table en bois; Mahalle Maçı two actual crowd applause cuts; both use transient dynamics compression on recordings. Şerit actual switch/door/blinker clips for pedal controls and split checkpoints (stylized tactile feedback, not authentic pedal recording). Dolmuş separate recorded door/footstep/sliding-door cues for boarding/alighting/combined stop. Full source, clip interval, SHA-256 and license in WORLD-SOUNDS.json. MIX-LEVELS.json contains decoded per-variant measurement and gain; four concurrent voices individually peak-capped at 0.22. No generated music or effects. Existing CC0 ambience preserved.

### Ana sayfa sokak sesleri (world-sokak.mp3)
15 yerin kısa sesi, bu klasördeki mevcut CC0 kayıtlardan kesildi (plate-touch, thunk, step1-3, pencil-mark, ceramic-tap/2, dice-roll1, stone-tap/2, plate-lock/alt, ball-kick1, match-whistle, gate-open, world-kutu, world-merdiven, card, world-refleks, traffic-horn, road-interior). Kuzgo'nun üç gak sesi kayıt değildir, kodla üretildi. Yalnız ses açıkken iner.

## V1.74 — Ana sayfa sokağı
`world-sokak-v2.mp3` yeniden kesildi, Kuzgo'nun sesi artık gerçek karga kaydı. Kaynaklar: portal/audio/SOURCES.md, "Ana sayfa sokağı". `world-sokak.mp3` kullanılmıyor.
