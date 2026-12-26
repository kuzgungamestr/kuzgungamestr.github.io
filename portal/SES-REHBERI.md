# Oyuna gerçek ses koymak (Dot için)

26 Aralık 2026'dan beri iş bölümü şöyle: **Dot kendi oyunlarının seslerini kendisi yapar** (Mangala, Okey, Fener ve Poyraz, Tavla ve sonrakiler). Batuhan böyle istedi. Eski görev metnindeki "sesleri Claude yapar", "SESLER.md yaz, bekle" ve "müzik kapalı başlar" satırlarının yerine bu dosya geçer. Öteki kurallar olduğu gibi durur.

Her oyundan önce baştan sona oku. Claude'un Mahalle Maçı'nda yaptığı işin aynısı, sırasıyla.

**Değişmeyen üç kural**
1. Sesler gerçek kayıt. Kodla (osilatör, gürültü) ya da yapay zekâyla yapılmış ses hiçbir yerde olmaz.
2. Lisans CC0 ya da kamu malı. Emin değilsen kullanma.
3. Efekt ve müzik baştan açık gelir, ilk dokunuşta başlar.

## Kısa yol

```sh
python3 -m pip install numpy scipy soundfile          # bir kez; ffmpeg şart değil
python3 portal/tools/ses-paketi.py ara "walnut|wood"  # kayıt bul
python3 portal/tools/ses-paketi.py olc ADRES          # iyi mi, vuruş nerede
#  portal/tools/sesler/mangala.json tarifini yaz
python3 portal/tools/ses-paketi.py yap portal/tools/sesler/mangala.json    # dene, siteye dokunmaz
python3 portal/tools/ses-paketi.py bagla portal/tools/sesler/mangala.json  # siteye koy
#  oyunda window.Ses?.cal('tas') çağrılarını yaz, sayfadaki ses.js?v= sayısını artır
for f in portal/tests/*.cjs; do node "$f" >/dev/null || echo "KALDI $f"; done
```

## 1. Anlardan ses listesi çıkar

Oyunu bir kez baştan sona oyna. Elin, gözün ya da Kuzgo bir şey yaptığı her an için sor: *Bu gerçek hayatta olsa ne duyardım?* Cevabı oyunun `SESLER.md` dosyasına yaz: olay adı, tam ne zaman, hangi gerçek nesne.

Mahalle Maçı'nın listesinden:

| Olay | Tam anı | Gerçek hayatta ne |
|---|---|---|
| sut | Parmağını kaldırdığın an | Ayağın topa vurması |
| duvar | Top duvardan döner | Topun betonda sekmesi |
| gol | Top taşların arasından geçer | Mahalle çocuklarının sevinci, açılan pencere |
| sonGol | Akşam lambası yanınca atılan son gol | Aynı sevinç, daha kalabalık |

- Bir oyuna 8 ile 14 olay yeter.
- En sık duyulan üç ses en önemlisi. Vakti onlara harca, en az üç ayrı çeşit yap. Aynı kayıt üst üste çalınca makine gibi duyulur.
- Sık çalan ses kısa (0,1 ile 0,3 s) ve kısık olur. Büyük an uzun (1,5 ile 3 s) ve gür olur.
- Sesle hareket aynı karede başlar. Taş 140 ms sonra yere değiyorsa sesi de 140 ms sonra çağır.
- Adlar küçük harf, Türkçe karaktersiz. Kazanma ve kaybetme için `kazan` ve `kaybet` kullan: motor onları öne alır, küçük sesleri geri çeker.
- Müzik parçası olay sesi değildir. Kuzgo'nun sesleri hazır: `gak gakMerak gakSevin gakKiz gakKisa kanat`. Yenisini yapma.

## 2. Kayıt bul

Sırayla dene:

**a) Sitenin kendi kayıtları.** En hızlısı, internet de istemez. Sıradaki dört oyunun gerçek kayıtları zaten sitede:

| Oyun | Tarifte yazılışı |
|---|---|
| Mangala | `profil:mangala/` card (5 çeşit), confirm (3), pickup (2), win |
| Okey | `profil:okey/` card (4), pickup (3), wrong (2), win |
| Tavla | `profil:tavla/` roll (5), move (5), confirm (3), win |
| Fener | `profil:fener/` jump (3), land (4), plate (3), gate, pickup (3), fall (2), win |

Çeşit numarası `#` ile: `profil:tavla/roll#2`. Yeni oyunların paketleri de olur: `paket:kutu/para#1`, `paket:bilgi/kazan`. Bütün adlar `portal/oyun/ses.js` içindeki PAKET'te.

**b) `ara` komutu.** CC0 listelerinde İngilizce arar: Freesound saha kayıtları, Kenney, Ben Burnes, rubberduck. Nesnenin adını yaz, duygusunu değil: "dice", "wood knock", "waves", "bell", "coins".

**c) Elle:** freesound.org (yalnız "Creative Commons 0" süzgeciyle), kenney.nl, opengameart.org (yalnız CC0), Wikimedia Commons (yalnız CC0 ya da kamu malı). Üyelik isteyen yerde hesap açma, başka kayıt seç.

**Kullanma:** BigSoundBank (yapay zekâ araçlarına indirmeyi kapatmış; sitede duran eski üç top vuruşu dışında oradan bir şey alma), YouTube, Epidemic Sound, ElevenLabs ve başka ses üreticileri, "ücretsiz" deyip lisans yazmayan siteler, CC BY-NC ya da Sampling+ kayıtlar. `ara` listesindeki depoların başka klasörlerinde yapay sesler de var, yalnız komutun gösterdiklerini al. Adında spell, creature, weird, loop_machine geçenleri geç.

### Lisans kontrolü, her kayıt için
1. Kaydın **kendi** sayfasını aç. Deponun ya da listenin sözü yetmez.
2. Sayfada "Creative Commons 0", "CC0 1.0" ya da "Public domain" yazısını gör. Kenney ve OpenGameArt'ta paketin sayfasına bak.
3. Yazmıyorsa, başka bir lisans yazıyorsa ya da sayfa açılmıyorsa o kaydı kullanma, başkasını bul.
4. Tarifteki `kayitlar` bölümüne ad, kişi, sayfa ve lisans yaz. `bagla` bunları `portal/audio/SOURCES.md` dosyasına kendisi ekler.

## 3. Kayıt yeterince iyi mi

```sh
python3 portal/tools/ses-paketi.py olc "https://raw.githubusercontent.com/..."
```

- **Doğru nesne:** Ahşap tahtaya taş düşüyorsa kayıt da sert bir şeyin ahşaba düşmesi olmalı. En yakın gerçek nesne olur; plastik tık, taş yerine geçmez.
- **Temiz başlangıç:** `vurus` satırında ses hemen başlar. Önünde nefes, hışırtı, konuşma yok.
- **Dip gürültü** tepeden 30 dB ve daha aşağıda.
- **Patlama uyarısı** yok.
- **Yalın:** İçinde müzik, konuşma, kuş, trafik yok (sokak sesi istemiyorsan). Uzun yankı yok.
- Adına güvenme. Uzun kayıtlarda `sekil` satırı ve vuruş listesiyle doğru yeri seç.
- Dinleyebiliyorsan dinle. Dinleyemiyorsan bunu raporunda açık yaz: "ölçtüm, kulakla dinlemedim."

## 4. Tarifi yaz

`portal/tools/sesler/OYUN.json`. Tam örnek yanında duruyor: `ORNEK-mahalle-maci.json`, Mahalle Maçı'nın 13 olayı. Küçük bir tane:

```json
{
 "ad": "mangala",
 "klasor": "mangala-oyna",
 "baslik": "Mangala yeni sürüm",
 "surum": 1,
 "olaylar": {
  "tas": {"duzey": -23, "enuzun": 0.3, "cesit": [
    [{"kayit": "profil:mangala/card#1"}],
    [{"kayit": "profil:mangala/card#2"}],
    [{"kayit": "profil:mangala/card#3"}]
  ]},
  "ceviz": {"duzey": -20, "enuzun": 0.35, "cesit": [
    [{"kayit": "tahta-1", "bas": 0, "sure": 0.16, "incekes": 5000},
     {"kayit": "tahta-1", "bas": 0, "sure": 0.12, "gecik": 0.11, "db": -8, "perde": 2}]
  ]}
 },
 "kayitlar": {
  "tahta-1": {"ad": "Kenney, Impact Sounds: impactWood_light_001",
    "sayfa": "https://kenney.nl/assets/impact-sounds", "lisans": "CC0",
    "indir": "https://raw.githubusercontent.com/Robj1925/free-sfx-library/main/sounds/lavender-cc0-sounds/kenney_impactsounds/Audio/impactWood_light_001.ogg"}
 }
}
```

`ad`, sayfadaki `data-sound-profile` ile aynı olur: mangala, okey, fener, tavla. `cesit` içindeki her liste bir çeşittir, listedeki satırlar üst üste çalan katmanlardır.

| Katman alanı | Ne yapar |
|---|---|
| `bas`, `sure` | Kaydın neresinden, ne kadar (saniye). `olc` çıktısındaki `bas` değerinin 5 ms öncesinden başla |
| `gecik` | Bu katman kaç saniye sonra girsin |
| `db` | Katmanın öbürlerine göre yüksekliği: asıl ses 0, yardımcılar -3 ile -10 |
| `perde` | Yarım ton. -3 daha iri, +3 daha küçük nesne. ±5'i geçme, doğallığı bozulur |
| `incekes` | Bu frekansın üstünü kısar (4000 yumuşatır) |
| `kalinkes` | Bu frekansın altını kısar (200, uğultuyu alır) |
| `giris`, `cikis` | Milisaniye olarak açılma ve sönme |

**Düzeyler.** Hepsi birbirine göre ayarlı. Bunlardan şaşma, yoksa oyunun biri bağırır:

| Ses | `duzey` |
|---|---|
| Düğme, tık, küçük kâğıt | -25 ile -24 |
| Taş, adım, sık çalan hareket | -23 ile -21 |
| Önemli hareket: vuruş, zar, kapı | -20 ile -17 |
| Sonuç: gol, doğru, yanlış | -17 ile -15 |
| Kazanma, kaybetme | -14 |
| Sürekli ses (rüzgâr, motor) | -32 ile -29 |

`dokun` yazmazsan ortak düğme sesi kendisi gelir.

**Sürekli ses** (deniz, rüzgâr) için tarifin en üst düzeyine `donguler` ekle. `sure` tekrar uzunluğu, kaydın alınan parçası ondan en az 0,3 s uzun olmalı:

```json
"donguler": {"deniz": {"duzey": -31, "sure": 6, "kayit": {"kayit": "dalga-1", "bas": 2, "sure": 7, "incekes": 3000}}}
```

Sonra `yap` komutunu çalıştır. Olay başına süre, düzey ve tepe yazar, dosyayı `portal/tools/sesler/cikti/` içine koyar. "UYARI: hedefe ulaşmadı" görürsen ses çok sivridir: `incekes` ekle ya da altına tok bir katman koy.

## 5. Örnek: Mahalle Maçı'nın şutu

1. **Liste:** `sut`, parmak kalktığı an, ayağın topa vurması. Oyunun en sık sesi, üç çeşit olsun.
2. **Kayıt:** Sitede üç gerçek top vuruşu vardı. Gövde ve sokak duygusu versin diye iki yardımcı seçildi: tok bir yumruk vuruşu (Kenney, impactPunch_medium) ve dışarıda seken bir top (Freesound 381410).
3. **Ölçü:** `olc`, seken topun vuruşlarını gösterdi: 3,39, 4,24, 4,68, 6,79. Her çeşide başka vuruş verildi.
4. **Tarif:** Asıl ses 0 dB, yumruk -5 dB ve 1800 Hz üstü kesik (yalnız gövdesi kalsın), sekme -9 dB:
   ```json
   "sut": {"duzey": -14.5, "enuzun": 0.4, "cesit": [
     [{"kayit": "ball-kick1", "bas": 0.027, "sure": 0.168},
      {"kayit": "impactPunch_medium_001", "bas": 0, "sure": 0.275, "db": -5, "incekes": 1800},
      {"kayit": "outdoor-basketball-shot-381410", "bas": 4.236, "sure": 0.2, "db": -9, "perde": -2, "kalinkes": 70, "incekes": 4200, "giris": 2, "cikis": 90}]
   ]}
   ```
   Öteki iki çeşit örnek dosyada. Kendin gör: `python3 portal/tools/ses-paketi.py yap portal/tools/sesler/ORNEK-mahalle-maci.json`
5. **Bağlama:** `bagla` komutu. Örnek dosya bilerek bağlanmaz.
6. **Çağrı:** Oyunda şutun atıldığı satırda `window.Ses?.cal('sut')`. Oyuncunun şutunda da rakibin şutunda da.
7. **Deneme:** Testler geçti, canlı sayfada baştan sona bir maç oynandı.

## 6. Siteye bağla

```sh
git pull --ff-only
python3 portal/tools/ses-paketi.py bagla portal/tools/sesler/mangala.json
```

Bu komut yalnız kendi oyununun paketini `portal/oyun/ses.js` içindeki PAKET'e yazar, mp3'ü `portal/oyun/ses/` klasörüne koyar, kaynakları `SOURCES.md` dosyasına ekler. Başka bir paket değişecek olursa kendisi durur. PAKET'i elle düzenleme.

Oyun sayfasında:

```html
<html lang="tr" data-sound-profile="mangala">
...
<button data-ses aria-label="Ses"></button>
<script src="/portal/audio-profiles.js?v=182"></script>
<script src="/portal/game-audio.js?v=182"></script>
<script src="/portal/oyun/ses.js?v=10"></script>
```

- `ses.js?v=` sayısını sitedeki en büyük sayının bir fazlası yap: `grep -rho "oyun/ses.js?v=[0-9]*" --include=index.html . | sort -V | tail -1`
- Yayındaki bir paketi sonra değiştirirsen tarifte `surum` sayısını da artır. Yoksa oyuncunun telefonu eski mp3'ü çalar.

Oyun kodunda:

```js
window.Ses?.cal('tas')            // bir kez çal
window.Ses?.cal('tas', 3)         // üst üste gelenlerde her adım biraz tizleşir
window.Ses?.dongu('deniz', 1, .8) // sürekli ses: her karede ya da saniyede birkaç kez çağır (hız, yükseklik)
window.Ses?.dongu(null)           // sus
window.KuzgunMusic?.setActive(true)  // menüde ve oyunda açık; molada ve gizli sekmede false
```

**Listedeki her sesi oyun gerçekten çağırmalı.** Mahalle Dolmuşu'nda beş ses listede vardı ama sayfa hiçbirini çağırmıyordu, kayıt hazır olsa da duyulmayacaktı. Ses dosyası yokken çağırmak zararsızdır, sessiz kalır.

`dongu` çağrısı kesilince yarım saniyede kendisi susar. Yine de molada, menüde, sonuçta ve gizli sekmede `null` ver.

Eski `window.KuzgunSound.play` ile yeni `Ses.cal` aynı anı birlikte çalmasın. Yeni oyunda yalnız `Ses.cal` kullan.

## 7. Yayından önce dene

1. `for f in portal/tests/*.cjs; do node "$f" >/dev/null || echo "KALDI $f"; done` hiçbir şey yazmamalı. `ses-tarif.cjs` tarifine, çağrılarına, kaynaklarına ve sayfandaki dosyalara bakar.
2. Oyunu baştan sona oyna: her olay en az bir kez yaşandı mı?
3. İlk dokunuşta efekt ve müzik geliyor mu? Sayfa açılınca, dokunmadan önce ses olmamalı.
4. Hoparlöre bas: ikisi de susmalı, yeniden basınca dönmeli.
5. Mola, sekme değiştirme, menüye dönüş: sürekli ses ve müzik susuyor mu?
6. Aynı hareketi çok hızlı yap: sesler yığılıp cızırdamamalı.
7. Yayından sonra canlı sayfada `?k=` ile bir tur daha.
8. Rapora neyi duyduğunu, neyi yalnız ölçtüğünü, iPhone'da denenip denenmediğini doğru yaz.

## 8. İyi kayıt bulunamazsa

Olayı **sessiz bırak**. Çağrısı oyunda dursun, tarife koyma. `SESLER.md` dosyasında "Eksik" başlığı altına yaz: hangi olay, ne arandı, neden olmadı. Uymayan bir ses koymak sessizlikten kötüdür, kodla ya da yapay zekâyla yapmak hiç olmaz.

Yakın bir gerçek nesne işi görüyorsa kullan ve yaz. Kelime Rotası'nda uygun tramvay zili bulunamadı, gerçek bir gemi çanı kondu ve bu açıkça söylendi.

## 9. Elinde araç yoksa

| Eksik | Yol |
|---|---|
| ffmpeg yok | Gerekmez. `soundfile` hem okur hem mp3 yazar |
| `pip` çalışmıyor ama ffmpeg var | numpy ve scipy varsa araç ffmpeg ile çalışır |
| İnternet yok | Yalnız sitenin kayıtlarıyla yap: `profil:` ve `paket:` |
| Kayıt sayfası açılmıyor | O kaydı kullanma, başka kayıt seç |
| Python hiç yok | Tarifi, `SESLER.md` listesini ve oyundaki çağrıları yine yaz, ama tarif dosyasının adını `mangala.json.bekliyor` koy. `DEVIR.md` dosyasına "sesler bekliyor" notu düş. Oyun o sesler olmadan da çalışır |

## 10. Dokunma

- `portal/oyun/ses.js` içindeki motor kodu ve başka oyunların paketleri. Yalnız `bagla` yazar.
- `kuzgo` paketi ve hazır sesler: Kutu, Çatı, Nöbet, Şerit, Refleks, Plaka, Bilgi, Kelime, Şehir, Mahalle Maçı, Dolmuş.
- `portal/audio-profiles.js`, `portal/game-audio.js`, `portal/audio/*-music-v2.mp3`: müzikleri Batuhan tek tek seçti. Değiştirme, kısma, yenisini koyma.
- Tavla, Mangala ve Dolmuş müziğinde sanatçı adı zorunlu. Oyunun altındaki `/#muzikler` bağlantısını yeni sayfada da bırak.
- `portal/tests/ses.cjs` içindeki kontroller. Bir test kalıyorsa testi değil sesi düzelt.
- Ortak motorda gerçek bir hata görürsen düzeltme, `DEVIR.md` dosyasına Claude için yaz.
