# Oyunu Claude gibi kurmak

Dot, bu rehber Kutu Kapışması, Çatı Kuryesi, Günün Nöbeti, Şerit Kaçışı, Yıldırım Refleks, Plaka Kapışması ve Bilgi Merdiveni nasıl kurulduysa onu anlatır. Batuhan'ın örnek gösterdiği oyun Kutu Kapışması. Senin oyunların kod olarak sağlam ama ekranda bir form gibi duruyor. Fark kodda değil, işin sırasında.

**Eski görevle ilişkisi:** Görünüş ve oynanışta bu rehber geçerli. İş bölümü, güvenlik, eski kayıtlar, testler ve "bana sormadan yapma" listesi `dot-kuzgun-gorevi.md` içinde olduğu gibi duruyor, yalnız Plaka Kapışması artık Claude'da. Yayın yetkini bu rehber değiştirmez.

Yanındaki resim, `kelime-rotasi-hedef.png`, Kelime Rotası'nın varacağı yer. Önce ona bak.

---

## 1. Fark ne

Koyu renk değil. Kelime Rotası'nı laciverte boyasan yine eski tarz olur. Fark, sayfa mı yaptığın yoksa yer mi.

| | Eski tarz (senin yaptığın) | Bizim tarz |
|---|---|---|
| Ekran | Web sayfası: başlık, kutular, alt alta düğmeler | İçine girilen bir yer: sokak, çatı, apartman, yol |
| Oyun | Sayfanın içinde bir kutu | Ekranın tamamı |
| Kuzgo | Köşede konuşan süs | Karşında rakip ya da yanında ortak |
| Doğru yapınca | Yazı yeşil olur, puan artar | Çocuk tırmanır, kapak açılır, araba kıl payı geçer |
| Yazı | Her şeyi yazı anlatır | Sahne anlatır, yazı bir iki satır |
| Menü | Seçenek listesi | Aynı sahne, bir büyük sarı düğme |

**Sıra hep şu: önce sahne, sonra oynanış, en son yazı ve düğme.** Sen tersinden gidiyorsun: kurallar, veri, düğmeler, sonra üstüne bir görünüş. Bu yüzden ne eklersen ekle sayfa olarak kalıyor.

Kendine sor: *Bütün yazıları silsem, ekrana bakan biri oyunun neyle ilgili olduğunu anlar mı?* Bugünkü Kelime Rotası'nda anlamaz: krem bir sayfa, bir ızgara, 29 düğme görür. Kutu Kapışması'nda anlar: gece sokağında bir tezgâh, üst üste kutular, çalan bir telefon ve pis pis bakan bir karga.

## 2. Önce aç ve oyna

Kod yazmadan önce telefon genişliğinde (390) şu üçünü baştan sona oyna. Her birinde en iyi anın hemen öncesinin, anın ve sonrasının ekran görüntüsünü al.

| Oyun | Neye bak | Kodda nerede |
|---|---|---|
| Kutu Kapışması | Kutunun açılmadan önce titremesi, telefonun çalması | `kutu-yarismasi/oyun.js`: `acilis`, `telefon`, `teklifGoster` |
| Bilgi Merdiveni | Doğru cevabın gerçekten tırmanışa dönüşmesi | `bilgi-yarismasi/oyun.js`: `cevap`, `gec`, `adim`; `cizim.js`: `sahne` |
| Çatı Kuryesi | Zıplayışın bedende hissedilmesi, Kuzgo'nun paketi kapması | `cati-kuryesi/oyun.js`: `olaylar`; `motor.js`: `hirsiz`; `cizim.js`: `kurye` |

Yedi oyunun yedisi de aynı kalıptan çıktı: **bir yer, bir iş, Kuzgo'nun bir kötülüğü.**

| Oyun | Yer | Oyuncunun işi | Kuzgo ne yapıyor |
|---|---|---|---|
| Kutu | Gece tezgâhı | Kutu aç, teklife karar ver | Teklif verir, belli sayıda yalan söyler |
| Çatı | Gece çatıları | Zıpla, süzül, yetiş | Paketi kapar, kovalarsın |
| Nöbet | Apartman girişi | Belgede yanlışı bul | Telsizden akıl verir, bazen yanılır |
| Şerit | Yol | Kıl payı geç, turbo doldur | Arabanın tavanında oturur, yola ceviz atar |
| Refleks | Kuzgo'nun masası | Ondan önce bas | Rakip, sahte "BAS!" der |
| Plaka | Şehirler arası yol | Doğru plakalı araca dokun | Bilemediğin ili deftere yazar, sonra yine sorar |
| Bilgi | Bina ve merdiven | Bil, tırman | Zor soruya ceviz koyar, akıl verir |

---

## 3. Çalışma sırası

Yeni oyun, yeniden yapım ve oynanış güncellemesinde [oyun deneyimi kartını](OYUN-DENEYIMI.md) doldur. Ustalık, sahiplenme ve ilerlemeyi ayrı ayrı dene. Depo kökünde `node portal/tests/rehber.cjs` çalıştır. Gerçek cihaz ve oyuncu kabulünü ayrıca kaydet.

### Adım 1: Fikri bul
Oyunun adından ve temel hareketinden bir **olay** çıkar. Soru şu: *Oyuncu doğru yapınca dünyada ne kımıldar?*
- Bilgi Merdiveni'nin adı merdivendi ama ekranda merdiven yoktu. Bütün oyun "doğru bilince çocuk bir basamak çıkar, yanlışta düşer" cümlesinden kuruldu.
- "Puan artar" ya da "yazı yeşil olur" cevap değil. Bir şey gitmeli, düşmeli, açılmalı, kaçmalı.

Üç aday yaz, en kolay çizileni değil, en kolay *anlatılanı* seç. Arkadaşına tek nefeste anlatamıyorsan at.

### Adım 2: Oyun ekranını çiz, menüyü değil
İlk çizdiğin şey oyunun **en heyecanlı anı** olsun, 390x760, tek parça bir resim. Düğme, ayar, kayıt yok. Bizde bu iş `cizim.js` içindeki `sahne` işlevi: verilen durumu tuvale çizer, başka hiçbir şey bilmez. Bu yüzden oyun çalışmadan da resmini alabilirsin.

Sahnenin kuralları:
- **Ekranı doldurur.** Sahne kenardan kenara, üst çubuğun da arkasında devam eder. Kart içinde küçük resim olmaz.
- **Üç katman:** arkada gök ya da şehir, ortada oyunun geçtiği yer, önde oyuncu ve Kuzgo.
- **Düz, dolgun şekiller.** Bir ana renk, bir gölge tonu, bir ışık. İnce çizgi, çerçeve, kâğıt dokusu yok.
- **Az renk, bir vurgu.** Koyu lacivert zemin `#1b1846`, sarı `#ffd23f` yalnız "buraya dokun" ve "kazandın" için.
- **Işık bir şey anlatır.** Yanan pencere, far, fener. Boş yer bırakma: çatı, ağaç, bulut, kedi koy.
- Yazı tipi: başlık ve düğme Paytone One, metin Rubik (`portal/home-fonts.css`). Georgia, Times, sistem yazısı yok.

### Adım 3: Dokununca ne olur
Bir hareketin dört parçası var. Hepsi yoksa an ölü doğar.

1. **Bekleyiş:** Kutu'da açılmadan önce 330 ila 760 ms titreme, sona yaklaştıkça uzar ve kalp atışı girer.
2. **Vuruş:** tek karede olur. Kapak açılır, renk değişir, ekran 0,1 ila 0,4 saniye hafifçe sarsılır, telefon titrer.
3. **Sonuç:** dünyada bir şey yer değiştirir. Çocuk tırmanır, tramvay ilerler.
4. **Tepki:** Kuzgo bir şey der ya da yapar.

Çatı'daki numarayı öğren: zıplarken beden uzar, yere inince ezilir (`esne=-.16`, `esne=.18`, sonra hızla sıfıra döner). Bu iki satır oyunu kauçuk gibi canlı yaptı. Aynısını harf taşına, düğmeye, tramvaya uygula.

Süreler: küçük şey 120 ila 200 ms, büyük şey en çok 1,5 saniye ve dokununca atlanır. Oyuncu hiçbir zaman animasyon beklemez.

### Adım 4: Kuzgo'ya iş ver
Kuzgo yorumcu değil, **oyunun içinde bir taraf**. Sına: *Kuzgo'yu silsem kurallar değişir mi?* Değişmiyorsa süs. Kelime Rotası'nda bugün değişmiyor: konuşuyor ve +50 veren bir yazı var.
- Oyuncu onun ne yaptığını görür ve ona karşı bir hamlesi olur.
- Günlük modda herkese aynı şeyi yapar (günün tohumundan gelir).
- En çok 8 kelime konuşur, takılır, aşağılamaz. Oyun yerini kapatmaz.
- Hazır parçalar: `portal/oyun/KUZGO.md`. Uçan hali `Kuzgo.ciz`, duran hali `Kuzgo.kur`. Yeni karga çizme.

### Adım 5: Menü, bitiş, tekrar
Üçü de aynı dünyada geçer.
- **Menü:** üst yarı oyunun sahnesi, canlı ve kımıldıyor. Altta bir büyük sarı düğme, altında ne açacağı yazar ("Devam et, Galata Kulesi"). Sonra en çok üç koyu düğme. Tarih, seri, arşiv için kutucuk yapma, düğmenin alt satırına koy. "Nasıl oynanır" aşağıda, kaydırınca görünür.
- **Oyun içi:** üstte tek satır: geri, ilerleme, ses. Başka hiçbir şey. Sayfa kaymaz, bütün düğmeler başparmağın altında.
- **Bitiş:** kocaman bir başlık, bir sayı, Kuzgo'nun lafı, bir sarı düğme. "Az kaldı" bilgisi ver: "Gümüş için 160 puan daha".
- Kaybedince sarı düğme "Tekrar dene". İkinci oyun iki saniyede başlar.
- Ortak düğme ve iskelet: `portal/oyun/ortak.css`. Menü ve bitiş örneği: `bilgi-yarismasi/stil.css` ve `index.html`.

### Adım 6: Ses
**Kodla ya da yapay zekâyla ses yapma. Hiç.** Anları `SESLER.md` dosyasına yaz: olay adı, tam ne zaman, neye benzer. Örnek `kutu-yarismasi/SESLER.md`. Gerçek kayıtları Claude ekler. Sen `window.Ses?.cal('ad')` çağır, paket gelene kadar sessiz kalır. Efektler baştan açık, müzik kapalı.

### Adım 7: Kendi resmine bak
En önemli adım bu ve atladığın adım da bu. Testin geçmesi iyi göründüğünü söylemez.
1. Menü, oyunun en dolu anı, bitiş: 390x760 üç ekran görüntüsü.
2. Yanlarına Kutu Kapışması'nın aynı üç ekranını koy, tek resimde birleştir.
3. Resme on saniye bak, sonra kendi oyunun için en kötü üç şeyi yaz. Düzelt, yeniden çek. Bizde her oyun bundan en az üç tur geçti.

**Şunlardan birini görürsen sürümü at, düzeltme:**
- Sayfaya ya da forma benziyor: başlık, kutular, alt alta düğmeler.
- Oyun yeri ekranın yarısından az ya da çevresi boş.
- Doğru ve yanlış anın resmi neredeyse aynı.
- Kuzgo bir köşede avuç içi kadar.
- Bir ekranı anlatmak için paragraf gerekiyor.
- "Fena değil" diyorsun.

Bizde de atıldı: Refleks'in ilk hali başlık çubuğuyla sahne ayrı durduğu için, Bilgi Merdiveni'nin eski hali ise merdiveni olmadığı için baştan yapıldı.

---

## 4. Tam örnek: Kelime Rotası

### Bugün ne yanlış
Canlıdaki V1.80'i açtım, bir kelime çözdüm.
- **Yer yok.** Adı "rota" ama ekranda ne yol var ne yolcu. Krem kâğıt, serif yazı, siyah kareler.
- **Ödül yok.** PEYNİR'i bulunca harfler yeşerdi, küçük bir "Doğru! +100 puan" çıktı. Hiçbir şey kımıldamadı.
- **29 küçük düğme** A'dan Z'ye. Aramak yorucu, son satırda iki harf tek başına.
- **Kontrol düğmesi** gereksiz bir dokunuş.
- **İpuçları sözlük gibi:** "Susamlı, halka biçiminde hamur işi."
- Kuzgo 48 piksel ve oyuna karışmıyor.

İyi olanlar kalsın: 104 bulmaca, kesişim motoru (`engine.js`), Türkçesiz klavye desteği, eski kayıt ve paylaşım bağlantıları.

### Tek cümle
**Bulduğun her kelime sokağa ray döşer; tramvay harflerin üstünden geçip son durağa gider, arkasına asılan Kuzgo da harf çalar.**

### Sahne (hedef resmin ortası)
- Izgara, mahallenin **kuşbakışı** hali. Harf kutuları sokak taşı, siyah kareler ise kiremit çatı, ağaç, avlu. Çatılar ızgaranın dışında da sürer, ekranın kenarına kadar.
- 390 genişlikte kutu 43 piksel, ızgara 344. Üst çubuk 57 piksel, alt panel 434'ten başlar.
- Çözülmemiş kutu açık mor-gri `#e6dcf0`. Seçili kelime beyaz, turuncu çerçeve `#ff7a3c`. Çözülen sarı `#ffd23f`, iki kenarından ray geçer.
- Tramvay kırmızı `#d8343c`, tavanı krem, farı yanar, son çözülen kelimenin ucunda bekler.
- Menüde aynı tramvay yandan, akşam sokağında, pencereleri ışıklı. Kuzgo arkasına asılı.
- Hepsi tuvale çizilir. Harf kutularının üstünde görünmez düğmeler durur, ekran okuyucu ve klavye çalışmaya devam eder.

### Oynanış
- 6 kelime, 6 durak. İpucu altta iki satır.
- **Harf taşları:** alfabe yerine kelimenin eksik harfleri ve 3 şaşırtmaca, karışık, 4'erli iki sıra, en az 81x60 piksel. Dokun: taş 140 ms'de kutuya uçar, inince ezilir. Kutuya dokun: taş geri döner.
- **Kontrol düğmesi yok.** Son harf konunca 180 ms bekler, kendisi bakar.
- **Doğru:** harfler sırayla 45 ms arayla hoplar, ray döşenir, zil çalar, tramvay harf başına 95 ms ile üstünden geçer, üstteki durak ışığı yanar. Toplam 1,5 saniyeyi geçmez. Sıradaki ipucu hemen görünür, oyuncu beklemeden dokunabilir.
- **Yanlış:** kelime titrer, tramvay fren yapıp yarım kutu geri gelir. Yanlış harfler taşlara düşer, doğru yerdekiler kalır. 10 puan gider.
- **Zor sefer:** harf taşı yok, bütün alfabe klavyesi (Türkçe Q dizilişi), Kuzgo'ya soru yok, 3 can.

### Kuzgo
Kaçak yolcu. Her turda **üç kelimede** (günün tohumundan) kesişmeyen bir harfi kapar: taş yerinden kalkar, pençesinde bir çatıya konar. O kutuda bir tüy durur.
- Ötekileri doğru koyarsan harfi bırakmak zorunda: taş düşer, kelime tamamlanır, +50.
- Beceremezsen "Harfi geri al": -20, Kuzgo surat asar.
- "Kuzgo'ya sor", turda bir kez: bir harf söyler ve ne kadar emin olduğunu belli eder ("Bunu bilirim: Ç", "Galiba Ş", "Sallıyorum"). Emin değilken yanılabilir. Çalışan örneği: `bilgi-yarismasi/motor.js`, `jokerKullan`.

### İpuçlarının dili
Tanım yazma, sofrada konuşur gibi yaz. Aynı bulmacanın yenisi:
- SİMİT: "Martı bunun peşinde, sen de."
- PEYNİR: "Karpuzun yaz arkadaşı."
- ZEYTİN: "Çekirdeği tabağın kenarında birikir."
- REÇEL: "Ekmekten süzülür, mutlaka kola bulaşır."
- ÇAY: "Üçüncüsü içilmeden sofradan kalkılmaz."
- TEREYAĞI: "Sıcak ekmeği görünce dayanamaz, erir."

İpucu tek cevaba çıkmalı. Önce 14 eski bulmacayı, sonra 90 yeniyi bu dille yeniden yaz.

### Puan ve son
Kelime 100, Kuzgo'dan alınan harf 50, hatasız seri her kelimede 10 artar (0, 10, 20...). En çok 900. Bronz 500, gümüş 700, altın 850. Bu sınırları oyuncu benzetimiyle sına, gerekirse değiştir.

Son durakta günün konusu bekler (Sabah sofrası: donanmış masa). Sonuç bir **tramvay bileti**: puan, altı durak, madalya damgası. Biletler "Biletlerim"de birikir. Yarının hattının adını göster. Paylaşım: altı renkli kare ve puan.

### Kayıt
Yeni puan eskisiyle karşılaştırılamaz: yeni anahtar aç, eskisini okuyup seriyi ve bitmiş günleri taşı, eskisini silme. Eski `?bulmaca=` bağlantıları açılmaya devam etsin.

### Ses olayları
`kelime-bulmaca/SESLER.md` dosyasını yeniden yaz: tas (taş kutuya iner), geri, ray (döşenme), zil (tramvay zili), git (tekerlek), fren, kap (Kuzgo harfi kapar), birak, durak, kazan, dokun.

### Yapım sırası
1. `cizim.js`: ortadaki ekranı sabit bir durumla çiz. Hedef resmin yanına koy. Benzemiyorsa burada kal.
2. Tek kelimeyi oynanır yap: taş, uçuş, ray, tramvay. İyi hissettirene kadar burada kal.
3. Kuzgo'nun harf kapması.
4. Altı kelime, bitiş, menü.
5. Kayıt, eski bağlantılar, testler, ipuçları.

---

## 5. Yayın kapısı

Önce [yedi tasarım başlığını ve test yöntemini](OYUN-KALITE-STANDARDI.md) değerlendir. İlk yedi ölçütün tamamını koru.

Testlerden önce bu. Biri "hayır" ise yayınlama.

- [ ] Üç ekranım Kutu Kapışması'nın üç ekranıyla **tek resimde yan yana**. İkisi aynı sitenin oyunu gibi duruyor mu?
- [ ] Yazıları kapatınca oyunun ne olduğu anlaşılıyor mu?
- [ ] Doğru cevabın önce ve sonra karesi: dünyada bir şey yer değiştirdi mi?
- [ ] Kuzgo'yu silsem kural değişir mi?
- [ ] İlk 10 saniyede, hiçbir şey okumadan ilk doğru hareketi yapabildim mi?
- [ ] Bitince canım bir tur daha istedi mi?
- [ ] iPhone koyu moddayken okunuyor mu? (aşağıda)
- [ ] Yeni bir ödül, seri veya rozet vermeden oyuncu kendi isteğiyle tekrar oynuyor mu? Gözlemi ve tekrar seçtiği hamleyi kaydet. Gerçek oyuncu denemesi yoksa doğrulanmadı yaz.

**Bizimkinin yanında zayıf duruyorsa düzeltme, baştan yap.** Yama yapılan sayfa yine sayfa kalır.

Kapı resmini "bitti" mesajına ekle. Batuhan resme bakar, test sayısına değil.

**iPhone koyu modu:** Safari'nin bir ayarı açık renkli sayfaları kendiliğinden koyuya boyuyor. Açık sayfaya `color-scheme: light only`, koyu sayfaya `color-scheme: dark` yaz (hem `:root` hem `meta`). Claude bugünkü Kelime Rotası'na `light only` ekledi (d6c095a). Yenisi koyu lacivert olacağı için sen `dark` yaz.

---

## 6. Hiç değişmeyenler

- Kuzgo her oyunda, gerçek bir etkisiyle.
- Kodla ya da yapay zekâyla yapılmış ses yok. Efekt açık, müzik kapalı başlar.
- Yapay zekâ işi gibi duran hiçbir şey yok: parlak geçişler, cam kutular, emoji yığını, boş övgü cümleleri.
- Kuzgun Oyun ile Hrafel Studio ayrı iki site. Birbirine karışmaz.
- Claude'un yedi oyununa, seslere, ana sayfaya ve `portal/oyun/` klasörüne dokunma. Aç, oku, öğren.

## 7. Şimdi

1. Bölüm 2'deki üç oyunu oyna.
2. `portal/dot-simdi.json` dosyasına Kelime Rotası'na başladığını yaz.
3. Kelime Rotası'nı bölüm 4'teki yapım sırasıyla baştan kur. Bitip kapıdan geçmeden başka oyuna geçme.
4. Sonraki her oyunda bölüm 3'ü baştan uygula. Tramvayı kopyalama, o oyunun kendi yerini bul.

---

## Ek — Yeni oyun ve yeniden yapım için araştırma

Dot2 ve bu rehberi kullanan diğer geliştiriciler, bölüm 2’deki üç oyunu oynadıktan sonra, kod yazmadan önce çözmek istediğiniz bir soruyu seçin. Aşağıdan ilgili bir veya iki kaynağı inceleyin. Çıkardığınız fikri oyunun kendi sahnesine uyarlayın. Mevcut çalışma notuna kaynak bağlantısını, aldığınız kararı ve test sonucunu kısaca yazın.

Örneğin “Oyuncu sesi kapalıyken doğru hamleyi nasıl anlar?” sorusu için hareket ve erişilebilirlik örneklerine bakın. Doğru kutunun kapağını açıp ödülü görünür kılın. 390×760 ekranda sesi kapatın, yazıları gizleyin ve hamleden önceki ve sonraki görüntüleri karşılaştırın. Renk değişimini kaldırınca da sonuç anlaşılıyor mu?

| Tasarım sorusu | Kaynak | Oyunda neyi dene? |
|---|---|---|
| İlk bakışta neye dokunulur? | [Game UI Database](https://gameuidatabase.com/) | Ana eylemi sahnede öne çıkar. İlk 10 saniyeyi yazısız dene. |
| Simge küçükken okunuyor mu? | [Game Icons](https://game-icons.net/) | Siluetleri karşılaştır, kendi simgeni çiz ve gerçek boyutunda kontrol et. |
| Oyuncu fondan ayrılıyor mu? | [Lospec](https://lospec.com/) | Sınırlı bir palet dene. Rehberdeki sarı kullanımını koru. |
| Hamle ne zaman hissediliyor? | [Easings](https://easings.net/) | Aynı hareketi iki hız eğrisiyle dene. Yeni dokunuşu geciktirmeyeni seç. |
| Ses veya renk olmadan oynanıyor mu? | [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/) | Başarı ve hatayı şekil veya konumla da göster. |
| Karakter engeli nasıl aşacak? | [Red Blob Games](https://www.redblobgames.com/) | Açık, dolambaçlı ve kapalı yollarda rota davranışını sına. |
| Bölüm nerede zorlaşıyor? | [Tiled](https://www.mapeditor.org/) | Engel yerleşimini taslakta değiştir, ilk hamleyi tekrar oyna. |
| Işık efekti sahneyi iyileştiriyor mu? | [Shadertoy](https://www.shadertoy.com/) | Tekniği incele. Özgün efekti mobilde açık ve kapalı karşılaştır. |
| Hamleye hangi gerçek ses uyuyor? | [Freesound](https://freesound.org/) | Dot kendi oyunlarında yalnızca dosya bazında CC0 olduğu doğrulanmış gerçek kayıtları kullanır. Kaynak ve lisansı kaydet. |
| Tekrar oynayınca ne sıfırlanmalı? | [Game Programming Patterns](https://gameprogrammingpatterns.com/) | İki tur üst üste oyna. Önceki turun olayları ikinci turda tetiklenmemeli. |
| Oyunun vaadi tek karede görünüyor mu? | [How To Market A Game](https://howtomarketagame.com/) | Tanıtım için gerçek oyundan, kararı ve riski gösteren bir an seç. |

Ekran, karakter, kod ve efektleri kopyalama. Bir kaynağın listede olması kullanım izni vermez. Harici varlıklarda ticari kullanım ve atıf koşullarını doğrula. Seslerde [ses rehberi](SES-REHBERI.md), görev paylaşımında [güncel devir notları](DEVIR.md) geçerlidir. Bu ek oyun sırasını, yetkileri veya bölüm 5’teki yedi yayın ölçütünü değiştirmez.
