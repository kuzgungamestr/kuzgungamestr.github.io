# Kuzgun Online · kg-kuzgun-online

Kutu Kapışması ve Fener ve Poyraz için ayrı test lobisi. Mevcut oyun sayfaları ve Mahalle Maçı değişmez. Node 24 ve WebSocket kullanır. GitHub Pages bu sunucuyu çalıştıramaz.

## Yerel deneme

Depoyu bu daldan indirip açın. Windows'ta Node.js 24 kuruluysa bu klasörde Baslat.cmd çalıştırılabilir. Linux ve macOS için bu klasörde aşağıdaki komutları çalıştırın.

```sh
npm ci --ignore-scripts
npm test
npm start
```

http://127.0.0.1:8787 adresini normal ve gizli pencerede açın. İki sekme aynı misafir anahtarını paylaşır. Oda kurup kodla katılın veya aynı oyunda eşleşme başlatın. İki kişi de Hazırım düğmesine basar. Özel oda kodu bir davettir. Her iki oyuncu da hazır olmadan oyun başlamaz. Rastgele eşleşmede Fener ilk odadan başlar. İki kişi aynı seçimi yapınca rövanş veya yeni oda başlar.

## Sunucu

Tek işlem ve tek kopya kullanılır. Depo kökünde yerel konteyner denemesi için aşağıdaki komutlar kullanılabilir.

```sh
docker build -t kuzgun-online -f portal/online/Dockerfile .
docker run --rm -p 127.0.0.1:8787:8787 -v kuzgun-data:/data kuzgun-online
```

Dış erişim için HTTPS ve WebSocket yükseltmesini destekleyen sunucu, tam ORIGIN değeri ve kalıcı /data gerekir. Bir ters vekil arkasında hız sınırları için istemci adresi politikasını doğrulayın. Anahtarı tarayıcı yerel deposunda, özetini ve takma adı, avatarı, arkadaş ilişkilerini SQLite içinde tutar. KO_DB varsayılanı kullanıcının ev dizinindeki .kuzgun-online.sqlite dosyasıdır. Test için KO_DB=:memory: kullanın. Son bağlantıdan 30 gün sonra kayıtlar temizlenir. Tarayıcı verileri silinirse hesap kurtarma yok. Odalar bellektedir. Sunucu yeniden başlarsa aktif oyunlar kapanır. Bekleme 2 dakika, oyun başına sınır 30 dakika, kopma sonrası dönüş yaklaşık 60 saniye.

## Doğrulama

- npm test ile 300 düello ve 20 odada 12.000 fizik adımı geçti. Kutu motorunda sunucu aynı dizilimi iki oyuncuya uygular, açılmayan değerlerin kutu eşlemesini göndermez.
- Python Playwright ve Chromium kurulu ortamda sunucu açıkken python qa.py çalıştırın. Gerekirse CHROME değişkeniyle çalıştırılabilir dosyayı belirtin.
- Yerel Chromium otomasyonunda 320, 390, 430, 740 ve 1366 genişlikte lobi taşma kontrolü, 390 ve 740 genişlikte davet, oda kapasitesi, arkadaş ekleme, çıkarma, doğrudan çağrı, skorların iki tarafta karşılaştırılması, rövanş, rastgele eşleşme, ilk odada iki farklı karakter, mola ve sayfa yenileyerek dönüş geçti.
- Kutu için sade online arayüz kullanıldı. Fener'in sabitlenmiş kaynak sürümünden sunucu fiziği ve oynanış ekranı alınır. Kaynak değiştiğinde oyun bütünlüğü denetimi bilinçli olarak durur. Tekrar doğrulamadan özeti değiştirmeyin.
- 20 odanın tamamını iki insanla bitirme, fiziksel telefon, gerçek internet gecikmesi, ses, yük testi, Windows başlatıcısı ve Docker derlemesi bekliyor. Genel yayın öncesi takma ad denetimi, kötüye kullanım, gizlilik, kapasite ve yedekleme değerlendirilmelidir. Genel sıralama yoktur.
