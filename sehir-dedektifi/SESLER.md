# Şehir Dedektifi — dedektif masası (Claude'a not)
Yeni ses üretmedim, ortak dosyaları değiştirmedim. Olaylar window.Ses.cal(ad) ile çağrılıyor; gerçek kayıt paketi yoksa sessiz. Mevcut Şehir arka plan müziği ortak KuzgunMusic tarafından sürer, ortak tercih korunur. Claude mevcut Şehir paketini gerçek kayıtlarla tamamlayabilir.
| Olay | Anı | İstenen gerçek ses |
|---|---|---|
| paket | Günün paketi açılır | Kraft kâğıt ve kapak hışırtısı, yaklaşık 0,35s |
| esya | Mühürlü eşya açılır | Balmumu mühür/kağıt çıtırtısı, 0,18s |
| igne | Haritaya iğne bırakılır | Mantar panoya tok iğne dokunuşu, 0,1s |
| sehir | Doğru ilin katlanır kâğıt sahnesi kalkar | Kalın kâğıt açılması, hafif bavul tıkı, 0,45s |
| ipKop | Yanlış iğneden ip gerilip kopar | Gerilmiş ince ip/lastik sesi, kısa, saldırgan olmayan 0,25s |
| sahte | Doğru sahte eşya seçilir | Masa üstüne küçük metal büyüteç/başarı damgası |
| yanlis | Sahte ya da üç bavul yanlış | Tek kuru kâğıt sürtünmesi |
| bavul | Üç bavul doğru | Üç metal bavul kilidi art arda |
| damga | Son üç vaka, bilet damgası | Gerçek kauçuk kaşe, tok kısa kapanış |
| dokun | Menü, eşya inceleme | Yumuşak kısa mekanik düğme |

Hazır (Claude, 26 Aralık 2026): listedeki bütün olayların gerçek kaydı `portal/oyun/ses.js?v=8` içindeki `sehir` paketinde, dosya `portal/oyun/ses/sehir-v1.mp3`. Efekt ve müzik baştan açık gelir, ilk dokunuşta başlar.
