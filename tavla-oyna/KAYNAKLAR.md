# Tasarım kaynakları — Vapurda Klasik Tavla

- [Citizen Sleeper, GameGene](https://gamegene.app/en/library/records/claims/1d91d086-a507-4db7-b697-77355ee86422): gerçek zar görünüşü şans/gerilim hissini korur. Bu oyunda fiziksel görünen özgün zar.
- [XCOM, GameGene](https://gamegene.app/en/library/records/claims/e432ae4f-395c-435f-8ee0-d2dbe061bc0b): olasılık görünürlüğü; kayıt düşük zorluktaki gizli düzeltmeyle çelişkileri de bildiriyor. Tavla'da bu düzeltme alınmadı: 36 sıralı zar sonucu ve her zorlukta aynı gerçek rastgele zar.
- [GNU Backgammon el kitabı](https://www.gnu.org/software/gnubg/manual/gnubg.html): hamle adaylarını derecelendirme, daha derin arama ve zar sonuç istatistiği. Kod alınmadı, eski bağımsız tavla motorumuz kullanıldı.
- [Backgammon.com: Fair Dice](https://backgammon.com/fair-dice): eşit olasılıklı adil zar; istemcideki kriptografik üretecimiz değişmedi, sertifikasyon iddiası yok.

Tek cümle: Vapur karşı kıyıya varmadan Kuzgo'ya karşı hamleni seç, riskini gör ve beş puana ulaş. İskele, vapur camı, çay, gazete, kıyı, zar ve tahta özgün SVG ve CSS; mevcut Kuzgo varlığı /img/kuzgo.webp korunur. Eski oyun ve taktik motoru, paylaşım bağlantıları ve müzik dosyası korunur.

## V210 — masaüstü fiziksel oran
World Backgammon Association, General Rules: https://world-backgammon-association.com/about-us/general-rules — açık tahta boyutları 44×55 ila 66×88 cm. Bir tam tahta genişliğini dikey pencerenin yüksekliğine zorlamak gerçek bir tavlayı andırmıyor. Oyun açık tahtası, yan toplama gözü dahil 1.40 yatay oranı seçildi; masaüstü pul çapı kendi hanesine ve beş pulun istifine sığar. Üç aday: uzayan mevcut grid, saf tam ekran tahta, vapur sahnesi yanındaki oranı sabit gerçek tahta. Sonuncusu; mevcut hikâye, kurallar, zar, kayıt ve paylaşım korunur.
- V210 gerçek tarayıcı: 1363×936 tahta 915×654 ve pul 56×56; önceki 48×371 haneler yerine 66×313. 1280×720 736×526, pul ~49×49; 1000×600 594×424, pul 38×38. 320/390/430 ve 740 yatay ayrıca incelendi; taşma yok. Masaüstünde Siyah 0–1, mobilde Kuzgo 0–2 (mars) iki gerçek tam el, gerçek sürükleme, kayıt, dönüm hamlesi ve pul toplama. Aynı anda iki sekme yeni kaydı geri yazıp menüye döndürebiliyordu; yeni depolama alıcısı geleni bir daha yazmaz. Koyu tema ve eski motor değişmedi.
