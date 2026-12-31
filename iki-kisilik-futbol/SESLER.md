# Mahalle Maçı — gerçek sokak sesleri (Claude'a not)
Yeni ses üretimi yok. Shared Ses.cal(ad) olayları zamanında çağrılır; ortak ses dosyaları Claude'da. Mevcut futbol arka plan müziği ortak KuzgunMusic ile menüden maça sürer, ortak hoparlör ve tercih korunur. 
| Olay | Tam anı | Gerçek kayıt |
|---|---|---|
| basla | Maç başlar | Kısa mahalle düdüğü veya hakem el düdüğü |
| topAl | Ayak topu 0,6 saniyelik kontrole alır | Ayakkabı üstünden kısa mat deri top sürtünmesi |
| sut | Oyuncu parmağını kaldırır / AI topa vurur | Gerçek futbol topuna net ayak vuruşu; 3 farklı şiddet |
| kurtaris | Kaleci ileri vuruşu keser | Eldivene çarpan gerçek top |
| duvar | Top duvara/çizgi dışına sekip geri gelir | Kısa beton sekme ve lastik top darbesi |
| gol | Taş kaleden top geçer, ilgili pencere yanar | Mahalle arkadaşlarının doğal kısa sevinci, bir pencere açılma tıkı |
| sonGol | Son vuruş yarım hızdan çıkıp gol olur | Birkaç çocuğun birlikte sevincinin daha belirgin gerçek kaydı |
| lamba | Akşam süresi dolar, son top | Sokak lambası röle/anahtar tıkı ve çok kısa ortam |
| kuzgoKon | Kuzgo tele iner, sahada gezer | Gerçek kuş kanat çırpışı ve kısa ayak inişi |
| kuzgoSek | Top Kuzgo'dan seker, çift gol fırsatı | Yumuşak gerçek top sekmesi + kısa karga |
| kuzgoGetir | Top hareketsizken 1,5 saniyede ortaya atılır | Kanat + hafif top yuvarlanışı |
| macBitis | Galip belirlenir | Kısa gerçek alkış/çocuk gülüşü, müzik değil |
| dokun | Menü düğmesi | Mat, tok mekanik tuş |

Hazır (Claude, 26 Aralık 2026): listedeki bütün olayların gerçek kaydı `portal/oyun/ses.js?v=9` içindeki `football` paketinde, dosya `portal/oyun/ses/football-v1.mp3`. Oyunun koduna dokunulmadı.
