# Kuzgun Oyun · Oyun deneyimi ve yayın standardı

27 Aralık 2026 · Dot2, Claude, Codex ve diğer geliştiriciler. Yeni oyun, yeniden yapım ve sonraki iyileştirmelerde [ana rehberin](DOT-OYUN-KURMA-REHBERI.md) 3. bölümünde uygula. Eski sürüm notları aşağıda korunur. Bu metin görev sırasını değiştirmez.

### 1. Oyun hissi

Bir ana hamleyi seç. Dokunuşu ilk çizilen karede göster, sonucu fiziksel hareketle anlat. Örneğin taş yerine otursun, puan hedefine uçsun. Yalnız kritik anda hafif sarsıntı veya 50–100 ms görsel duraklama dene. Girdiyi, gerçek süreyi ve simülasyonu durdurma. Ses çeşidini olayın şiddetine bağla, [ses kurallarını](SES-REHBERI.md) uygula. Son saniyelerde atmosfer değişebilir. Sessiz ve azaltılmış hareketle de sonuç anlaşılmalı.

### 2. Yaşayan dünya

Yakın, orta ve uzak planı ayır. Yoldan geçen biri, rüzgârda çamaşır veya penceredeki komşu ana olaya tepki versin. Oyuncu nerede, ne değişti ve sırada ne var sorularını ekran yazısı olmadan kontrol et. Arka planda, sekme gizliyken ve duraklatmada gereksiz çizimi durdur.

### 3. Kuzgo’nun kişiliği

[Kuzgo tepkilerini](oyun/KUZGO.md) olaylara bağla. Bir oyun kararını etkilemeli. Aynı tepkiyi üst üste oynatma. Kural değişimi ile kozmetik tepkiyi ayrı test et.

### 4. Risk ve ödül

İki seçeneğin getirisi ve kaybı seçimden önce görülsün. Kedi Kuyruğu’nda beş kediyi teslim etmek 25 puan, altıncıyı almak 36 puan. Kazı Var’da eseri koruma veya derine inme, Çatı Kuryesi’nde güvenli yol veya kestirme dene. İki yolu aynı koşullarda oyna. Biri sürekli kazanıyorsa dengeyi düzelt. Klasik masa oyununun kurallarını değiştirme.

### 5. Nadir olaylar

Altın nesne, konuk karakter, hava değişimi, gizli başarım veya özel Kuzgo tepkisini oyuna uygun tek bir koşula bağla. Koşulu zorlayıp hem görüldüğü hem görülmediği turu test et. Sıralamalı parkurda aynı başlangıç aynı fırsatı verir. Kozmetik rastlantı skoru değiştiremez.

### 6. Sosyal rekabet

Önce aynı parkurun bağlantısı ve kullanıcının başlattığı sonuç kartı. Kişisel rekorun hayaleti yalnız aynı parkur ve sürümde görünür, çarpışmaya girmez. Günlük Türkiye sıralaması ve pazartesi başlayan haftalık turnuva İstanbul saatini kullanır. Yayıncı odasında davet kodu, süre, kapanış ve eşit skor kurallarını test et. Ulusal liste ve oda puanlarını sunucuda yeniden hesapla. Katılım isteğe bağlıdır. Sahte oyuncu veya istemci beyanını doğrulanmış sonuç gibi gösterme.

### 7. Ortak oyuncu kimliği

Yerel profil (aday yol `profil/index.html`) için oyunun kendi kayıt anahtarını salt okunur kullan. Oyun adı, rozet, ustalık eşiği ve geçmiş ölçüsünü tanımla. Kostüm görsel olmalı. Sıfır kayıt, bozuk kayıt, mevcut ilerleme ve cihazda kayıt kapalı durumlarını dene. Aynı ödülü iki kez verme. Hesap açmak zorunlu olmasın. Kulübe kariyerini ve portal kayıtlarını kendiliğinden birleştirme.

### Uygulama sırası ve sahiplik

Yeni oyun, yeniden yapım ve oynanış güncellemesinde [oyun deneyimi kartını](OYUN-DENEYIMI.md) doldur. Ustalık, sahiplenme ve ilerlemeyi ayrı ayrı dene. Depo kökünde `node portal/tests/rehber.cjs` çalıştır. Gerçek cihaz ve oyuncu kabulünü ayrıca kaydet.

- Kedi Kuyruğu, Kazı Var ve Çatı Kuryesi için salt okunur profil pilotu ve Kedi Kuyruğu rekor izi `codex/oyuncu-deneyimi-20261227` dalında incelenir. Ana sayfaya ve Dot’un oyunlarına paralel sürüm çıkarma.
- [Kelime Rotası günlük ve haftalık sıralaması](../kelime-bulmaca/ranked.html) ile [Mangala davetleri](../mangala-oyna/online.html) için mevcut sayfaları kullan. Onaylı sürümde katılım, listeden çıkma, yeniden bağlanma ve iki farklı tarayıcı testi geçmeden genel erişim ilan etme. Yayıncı odası çok oyunculu skor yarışıdır, iki kişilik Mangala’dan ayrı test edilir.
- Sıradaki oyuna geçerken mevcut görev listesindeki sırayı koru. İlk beş maddeyi sahneye ve kurala uygula. Son iki başlıkta desteklenen mod, eksik bağlantı ve mahremiyet kararını açıkça yaz.

### Teslim ve oyuncu denemesi

Çalışma notunda her başlık için karar, görülen etki ve kanıtı yaz. Uymayan özellik için gerekçe, eksik test için açık durum bırak. Aynı cihazda aynı 30 saniyelik rotayı önce ve sonra ölç, kare süresini ve takılmayı karşılaştır. 390×760, masaüstü, iPhone koyu mod, sessiz ve azaltılmış hareket kontrollerini kaydet. Üç görsel turu koru.

[Rehberin 5. bölümündeki sekiz ölçütü](DOT-OYUN-KURMA-REHBERI.md) tek tek değerlendir. Son ölçüt için gerçek oyuncuya ikinci turu önermeden bitiş ekranını bırak. Ek ödül sunma. Kaç kişinin yeniden başladığını ve neyi farklı denediğini anonim olarak yaz. Kişisel gözlem, otomasyon ve gerçek oyuncu sonuçlarını ayrı tut.

---

# Kuzgun Oyun – Oyun kalite standardı, V1
Kullanıcının 24 Aralık 03:26 TRT geri bildirimi: mevcut oyunların çoğu basit, yalnız son iki oyun beğenildi. Son iki oyun ifadesinin Çatı Kuryesi ve Günün Nöbeti gibi son üretilen özgün oyunları kastettiği varsayılıyor; kullanıcı düzeltirse değiştir. Sırf sayıyı artıran prototipler değil, gerçekten oyun hissi veren, tekrar ziyaret ettiren ürünler. İlk dört starter oyunun mevcut kanonik URL ve yerel skorları korunur; zaman içinde işlevsel, özgün, tasarım ve içerik iyileştirmesi yapılır.

## Her yeni oyun kabul kriterleri
- Özgün bir temel döngü ve gerçek oyun mekaniği (tek tıklama/mekanik demo değil).
- Oyunun türüne bağlı olarak bölüm/ilerleme, günlük değişken içerik, zorluk artışı ve beceri ustalaşması, kişisel rekor veya aynı cihazda tekrar oynama. İlk 30 saniye kendini anlatır, ikinci oturum için neden vardır.
- El işi görsel kimlik ve özgün oyun sahnesi/kapak. Hazır oyun şablonu, generik ikon kartı, sahte popülerlik yok. Çözünürlük 390×844 ve masaüstü; gerçek mobil kontrol hedefleri, okunur metin ve açık/koyu tema.
- Ses: portal/sound.js ve sound.css, varsayılan sessiz; ses varsa kullanıcı tercihi ve oyun mekaniğine atanmış kayıtlar. Lisans ve kaynakları koru; yeni özgün müzik veya efekt üretimi kullanıcı talebi ve uygun ses aracı olmadan yapılmaz.
- Oyun başlangıç/bitirme/kaybetme veya hata/yeniden oynama, yenileme ve yerel kayıt, mümkünse fizik veya çözücü ile tüm bölümlerin doğrulaması. Masaüstü ve mobil boyutta gerçek tarayıcıdan oyna. Fiziksel cihaz test edilmediğinde bunu söyle.
- Arama niyeti ile eşleşen kanonik URL, gerçek nasıl oynanır, benzersiz meta, katalogdaki statik link, sitemap, gerçek kapak ve ilişkili oyunlar. Analiz yüksek hacim gösterse bile niteliksiz kopya yapma.
- Yeni bir oyun gerçekten tatmin edici olana kadar yayına almayıp geliştir. İlk dört oyunu büyük ürün gibi tanıtma, gelişim önceliğini anlamlı yeni oyunlara ver.

Sonraki: Kelime Rotası (14 altı kelimelik gerçek kesişimli bulmaca, 84 özgün ipucu); ardından aynı cihazda iki kişilik, özgün, gerçek maç/tekrar oynama ve mobil kontrol; sonra SEO verisindeki yarış/park, Sudoku temaları. Önceki gerçek kullanıcı verisi yoksa başarı iddia etme.


## V1.7 — 24 Aralık 03:43 TRT, Mahalle Maçı ve Türk oyuncu odağı
Kullanıcı Türk insanını çeken oyunlar istedi. Yeni /iki-kisilik-futbol/ Mahalle Maçı: özgün mahalle sahası arcade masa futbolu, 2 kişilik aynı cihaz modu, tek kişi 3 bot zorluğu, gerçek zamanlı top/oyuncu/duvar çarpışması (120Hz sabit adım), 5 gol/90 saniye/altın gol, bağımsız WASD ve ok tuşları, telefonun her yarısına bağımsız pointer drag, skor ve rövanş, duraklatma/odak modu, yerel maç kayıtları, ses, özgün kapak, SEO ve sitemap. Node test portal/tests/mahalle-maci.cjs: iki bağımsız yön, saha sınırı/post, çarpışma, gol, beş gol, süre bitimi ve altın gol, pause, üç rakip seviyesi 3 simüle maçta gol ve sonuca ulaşma. Gerçek tarayıcı 390×844 ve 320×740, iki kişilik iki oyuncunun ayrı ayrı pointer sürüklemesi, gerçek maçta solo zor rakip 5–0 bitiş, rövanş sıfır skor, kayıt yeniden açınca 1 maç, duraklatma saati sabit, odak modu, masaüstü W/D ve ok kontrolleri, katalog 8 oyun ve İki kişilik filtresi doğrulandı. Fiziksel iPhone eşzamanlı iki gerçek parmak test edilmedi; iki bağımsız input fizik simülasyonunda doğrulandı. Canlı yayın doğrulanacak. Firecrawl yeni 28 terim araştırması portal/SEO-STRATEJISI.md; yerel talep yönü Okey/Tavla/Batak/Mangala/İsim-Şehir. Sıradaki: kaliteli geleneksel Tavla, sonra 101/Okey veya Mangala/Dama; gerçek kurallar, ücretsiz eğlence, bahis yok, sayıdan kalite. Hrafel, test, yasal metin ve önceki oyunlar korunur.
