# Kazı Var gerçek kayıt sesleri
Yeni müzik üretilmez. Kazının havası: akşamüstü mahalle, sıcak ve hareketli ama kancanın, taşın ve çıkrığın sesini bastırmayan gerçek enstrüman kaydı. Müzik için Claude'a not; şu anda bu oyun için seçilmiş parça olmadığı için müzik çalmıyor. Mevcut diğer oyun müzikleri değişmez.
| Olay | Tam anı | Gerçek kayıt |
|---|---|---|
| sal | Kanca uzamaya başladığı kare | Gerçek ip sürtünmesi, üç ayrı kesit |
| toprak | Kanca toprağa girer; temasla aynı kareyse ayrı ses çalmaz | Toprak/çakıl adımı, üç gerçek foley kaydı |
| tut | Cisim kancaya takılır | Taş vuruşu ve ip sürtünmesi, üç çeşit |
| silk | Silkeleme hareketi | İp ve toprak sesi |
| tas | Taş takılır/çıkar | Gerçek taşların birbirine vuruşu, üç çeşit |
| catlak | Ağır taş hafifler | Taşın parçalanma kaydı |
| kir | Kırılgan cisim dağılır | Gerçek çömlek kırılması, üç farklı vuruş |
| su | Boruya değince 3 saniyelik çamur | Kovaya akan gerçek su |
| sikke | Küçük metal müzeye çıkar | Madeni nesne düşüşünün kaydı |
| esya | Müze eşyası çıkar | Yumuşak taş/toprak, üç çeşit |
| hedef | Müzenin istediği eser yıkandıktan sonra | Kısa gerçek alkış |
| yika | Dede kovayı döker | Kovadan akan su, iki kesit |
| durak | Çukur kapanır | Çıkrık duruşu, taş ve ip |
| kazan | Sonuç ekranı | Mahalle seyircilerinin yerine gerçek kısa alkış |
| kaybet | Hiç eser olmadan biter | Kısık tok taş |
| cikrik | Çekiş sırasında, ağırlıkla değişen hız | Gerçek büyük ip makarası, 3,1 s çapraz geçişli döngü |
| gak, gakMerak, gakSevin, gakKiz, kanat | Kuzgo görünür, çalar, yakalanır | Sitedeki hazır karga kayıtları |
Kaynak sayfaları CC0 olarak ayrı ayrı kontrol edildi; araç ölçümleri ve kaynaklar portal/tools/sesler/kazi.json ve portal/audio/SOURCES.md. Müzik yok, yeni müzik uydurulmadı. Gerçek kayıtların kesitleri dışında ses üretilmedi. 

## V2 adayı
Aynı iki doğrulanmış MP3 paketi kullanılır; ortak Ses motoruna veya diğer oyunlara dokunulmadı. Kancanın gerçek temasında taş ya da eşya kaydı, hafif temasta küçük perde farkı duyulur. Çıkrığın hızı artık motorun anlık çekiş hızına bağlanır; ağırlık arttığında ses seviyesi kademeli artar. Kazı duraklatıldığında, menüye dönüldüğünde veya sayfa gizlendiğinde döngü kesilir. Yeni müzik/sentezlenen kayıt yok. İki MP3 dosyası ffprobe ile okunabildi (20,48 s ve 13,06 s); tarayıcı hoparlöründe dinleme testi yapılmadı.

## 1 Ocak 2027: yapay sesler kaldırıldı
- `kazi-efekt.mp3` (sekiz yapay efekt) ve `mahalle-ritmi.mp3` (yapay müzik) silindi. Batuhan'ın kuralı: oyunlarda kodla ya da yapay zekâyla yapılan ses kullanılmaz.
- Altın, mücevher ve sandık: `sanat/v7/define-v1.mp3` (gerçek madeni para, cam çan, bavul kilidi; tarif `define-tarif.json`). Sal, taş, uyarı, başarı ve kaybetme olayları kazi-v1 ve kuzgo-v1 paketlerindeki gerçek kayıtları çalar.
- Müzik: Fidayda, `portal/audio/kazi-music-v2.mp3`. Kaynaklar portal/audio/SOURCES.md.
