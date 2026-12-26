# Kelime Rotası — tramvay sesleri (Claude'a not)
Rehber 4. bölüm: yeni ses üretme yok. Oyun `window.Ses?.cal(ad)` ile olay çağırır; paket yoksa sessiz kalır. Bütün ortak ses dosyaları ve kodu Claude'da. Efekt ve müzik baştan açık gelir (Batuhan, 26 Aralık 2026), ilk dokunuşta başlar; oyuncu kapattıysa kapalı kalır.

| Olay | Tam anı | Gerçek ses tanımı |
|---|---|---|
| tas | Taş 140 ms uçup harf kutusuna inerken | Kısa mat seramik ya da ahşap tık, kuru, 0,10–0,17s |
| geri | Taş seçili kutudan banka geri dönerken | Ufak kuru kayma ve tok yerine oturuş |
| ray | Doğru kelime kabulü ve raylar sırayla döşenirken | Birkaç hafif metal ray bağlantı tıkı, ≤0,4s |
| zil | Doğru kelimenin kabulünden 120ms sonra | Eski tramvaydan tek kısa mekanik zil (yaklaşık 0,35s) |
| git | Zilden 55ms sonra tramvay hareket ederken | Kısa tekerlek ray yuvarlanması (≤0,65s), çevrim yok |
| fren | Yanlış kelime veya zor sefer kaybı | Kısa mekanik fren, sert olmayan |
| kap | Kuzgo kesişmeyen harfi pençesine alırken | Hafif kanat ve gerçek karga hareketi, kısa |
| birak | Kuzgo harfi iade ederken (+50 veya -20) | Taşın düşmesi ve kısa kanat sesi |
| durak | Tramvay hareketi bitip durak ışığı yanarken | Tek hafif tramvay mekanik duruş sesi |
| kazan | Son durak, bilet damgası | Kısa neşeli gerçek ortam tepkisi/zil; müzik değil |
| dokun | Menü ana düğmeleri | Kısa gerçek mekanik düğme |
| gakMerak | Tek riskli ipucu istenince | Ortak gerçek Kuzgo merak ötüşü |

Listedeki bütün olayların gerçek kaydı hazır: `portal/oyun/ses.js?v=7`, `portal/oyun/ses/kelime-v1.mp3` (Claude, 26 Aralık 2026). Kamusal ortak ses dosyalarına Dot dokunmadı.

## Aktarma kavşağı (ikinci sefer)
- İki yeni hattın seçimi: mevcut ortak dokun ve mevcut gerçek tramvay git kaydı, ray seçimi anında. Yeni ses dosyası üretilmedi; var olan kelime paketi, sanatçının seçilmiş müziği ve diğer oyun paketleri aynı.
- Harf taşı, ray, fren, çalıntı harf ve sonuç olayları mevcut gerçek kayıtlardan aynı anlarda çalar. Üst hoparlör hem efektleri hem duyulan müziği durdurur; menüdeki müzik tercihi korunur.
