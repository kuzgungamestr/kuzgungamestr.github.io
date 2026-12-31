# Kedi Kuyruğu — gerçek ses paketi
`portal/SES-REHBERI.md` geçerli. Yeni müzik Claude'un; kodla/AI ile ses yok. Paket bağlandı: gerçek kayıtlar ve ölçüm tarifi aşağıda.

| Olay | Anı | Gerçek kaynak |
|---|---|---|
| adim | yürüyüş adımı, ~0,29 s aralık | taş yüzeyde adım, 3 ayrı vuruş |
| miyav | yeni kedi kuyruğa katılır | yetişkin ve yavru kedi, 3 ayrı kayıt |
| mirilti | kuyruk 4 kediden uzunken, molada kesilir | gerçek kedi mırıltısı, yumuşak döngü |
| hirlama | kuyruk dolandığında | gerçek kısa kedi hırıltısı, rahatsız edici değil |
| hav | köpek bir kez uyanınca | tek gerçek köpek havlaması |
| halka | yeni kediler çevrelenince | gerçek hafif fişek değil, dolgun küçük nesne/tezgâh hareketi veya kedi sesi |
| balik | Kuzgo balığı geri bırakınca | çanağa düşen yumuşak nesne, kısa |
| tepsi | avluya girilip bütün sıra teslim edilince | metal/seramik tepsiye dokunma + kedilerin mutlu sesi |
| kazan/kaybet | 90 s bittiğinde | ayrı gerçek sıcak kapanış, hataya rahatsız edici gürültü yok |
| dokun | menüden başlatmada | ortak gerçek düğme sesi |
| gakKiz/gakSevin | Kuzgo balık çalar/verir | ortak hazır Kuzgo paketi |

## Doğrulanan CC0 kaynak sayfaları (henüz ölçülmemiş)
- Ghostlung, Cat Meow: https://freesound.org/people/ghostlung/sounds/381783/ — CC0, gerçek kendi kedisi.
- Lolamadeus, Kitten Meowing: https://freesound.org/people/lolamadeus/sounds/196251/ — CC0, yavru kedi.
- Skymary, cat meow short: https://freesound.org/people/skymary/sounds/412017/ — CC0.
- Veridiansunrise, Cat Purr: https://freesound.org/people/Veridiansunrise/sounds/337200/ — CC0, 2.775 saniye.
- Icceleste, Throaty dog bark: https://freesound.org/people/iccleste/sounds/260773/ — CC0, yetişkin labrador.
- Esperri, Dog Bark 1: https://freesound.org/people/esperri/sounds/118961/ — CC0; ölçümde kliplenme uyarısı varsa reddet.
- Launemax, walking fast on stones: https://freesound.org/people/launemax/sounds/249922/ — CC0, taş yüzey. Helper listesinde eski kullanıcı adı hintringer, kaynak sayfasındaki güncel ad launemax.
- TheWoodlandNomad, Kitten Growl and Hiss: https://freesound.org/people/TheWoodlandNomad/sounds/363105/ — CC0, gerçek kayıt; yetkili indirilebilir kayıt henüz bulunmadı, kullanma.

`ses-paketi.py ara` çıktısı gerçek kayıt adaylarının açık CC0 depo kopyalarını buldu, birincil sayfa doğrulananları yalnız ölçümden sonra kullan. Sahne seslerinde martı/ıslak taş/tepsi için uygun kayıt araştırması sürüyor. Müzik yok, paket yok, kulakla dinlenmedi; yayın yok.

## 13:26 Aday paket oluşturuldu
9 birincil sayfadan CC0 gerçek kayıtlar ve mevcut Fener suya düşme kaydıyla 10 olay, ayrıca kısa gerçek mırıltı döngüsü. `portal/tools/sesler/kedi.json` tarifidir; ölçülen 16,3 sn / 117 KB, hedef dB'ler geçti, ilk ses 0,0515 sn. TheWoodlandNomad kaydı klipli olduğu için reddedildi; yerine Dinoroki gerçek CC0 hırıltısı -18,5 dB tepe, 48 dB dip gürültü farkı. Martı Nigelcoop ve tabak Hinzebeat CC0 sayfaları tarifte. Henüz kulakla dinleme ve gerçek sesli tam tarayıcı turu yapılmadı; yeni müzik henüz yok (Claude).

## Tarayıcı ses doğrulaması
Gerçek Kedi 16,31 s ve Kuzgo 13,03 s paketleri çözüldü. Başlatma, yürüme, mırıltı döngüsü, susturma, yeniden açma, mola ve tur sonunda kesilme gerçek WebAudio kaynaklarıyla doğrulandı. Fiziksel cihazda kulakla dinleme yapılmadı. Müzik Claude tarafından eklenecek.

## 16:28 sahne yeniden yapımı
Eski kayıtlı ses paketi korunuyor. `kanat` hazır gerçek Kuzgo kaydı uyarı anında, `gakKiz` balığın kapıldığı karede, `gakSevin` gerçek çevreleme sonucu, `gakKisa` kuyruk artık halka kuramayacak kadar kısalınca balığı iade etme anında, `balik` balığın uçuşuna eşlik eder. Yeni ses veya müzik üretilmedi; müzik Claude. Yeni sahnenin sesli canlı turu yayın öncesi yeniden kontrol edilecek.
