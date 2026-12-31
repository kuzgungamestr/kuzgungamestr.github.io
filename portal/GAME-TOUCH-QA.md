# Kuzgun Games • Dokunmatik regresyon raporu

28 Aralık 2026 · İncelenen main sürümü [c4d80f1](https://github.com/kuzgungamestr/kuzgungamestr.github.io/commit/c4d80f156d7d2fcd4419121d61258757d0c29e77)

## Rota farkı

[Eski liste](https://github.com/kuzgungamestr/kuzgungamestr.github.io/blob/dcfcc3c4fc1391ed88272afc70c589d946486e25/portal/tests/game-touch.cjs) ile [güncel liste](https://github.com/kuzgungamestr/kuzgungamestr.github.io/blob/c4d80f156d7d2fcd4419121d61258757d0c29e77/portal/tests/game-touch.cjs) karşılaştırıldı. Ortak 41 kayıt var. Tek ekleme dolmus-oyunu/yokus.html. Silinen veya tekrarlanan kayıt yok. GAME-TOUCH-QA.md önceki koşuyu belgeliyor. Eski Chromium betiği eski listede 31, bugünkü listede 32 rota seçiyor. 32 sayısı filtre hesabıdır. Eski Chromium koşusu burada tekrarlanmadı.

## Yerel sonuçlar

- Statik test 42/42 geçti. Dört oyun dışı sayfa da kapsam dışında kaldı.
- Playwright 1.62.1 ve Linux WebKit 26.5 ile 390 × 844, DPR 3, mobil dokunma emülasyonu. 42/42 sayfada ortak CSS yüklemesi, body, 745 kontrol ve 23 form/seçim öğesinin hesaplanan user-select değerleri geçti. Gizli öğeler sayıya dahil.
- Önceden atlanan 10 sayfada 29 sabit öğe ve 10/10 dokunma denemesi geçti. Her hedefte güvenilir touchstart, touchend, click sırası ve boş metin seçimi arandı. Tıklamanın varsayılan işlemi testte engellendi.
- Dört Node testi envanter, eksik kontrol, istek filtresi ve yapay CSS hata senaryolarını doğruladı. Rota bazında sonuçlar komut çıktısında listelenir.

| Rota | Dokunulan düğme |
|---|---|
| bilgi-yarismasi/yayin.html | #start |
| kutu-yarismasi/yayin.html | #start |
| plaka-oyunu/yayin.html | #start |
| kelime-bulmaca/ranked.html | #back |
| mangala-oyna/online.html | #create |
| fener-ve-poyraz/eski.html | #solo |
| iki-kisilik-futbol/eski.html | #solo |
| mangala-oyna/eski.html | #solo |
| okey-oyna/eski.html | #launch |
| sehir-dedektifi/eski.html | #daily |

## Sınırlar ve gizlilik

Her sayfa boş bir tarayıcı bağlamında açılır. Sanal touch.invalid adresindeki belge ve yerel CSS istekleri diskten karşılanır. Diğer istekler kesilir. CSP oyun ve ölçüm betiklerini engeller. WebSocket ve servis çalışanları kapalıdır. QA sorgu parametresi tek başına güvenlik önlemi olarak kullanılmaz. Gerçek kullanıcı, skor, oda, yayın veya canlı ölçüm üretilmedi. Dinamik kontroller, oyun mantığı, görsel kalite ve ağ servisleri test kapsamı dışında. WebKit bu ortamda -webkit-touch-callout desteği bildirmedi. callout=false bu kontrolün uygulanamadığını gösterir.

## Tekrar çalıştırma

Node 24 ile depo kökünden çalıştırın. İlk iki komut yalnızca bağımlılık kurulumu içindir. Linux sisteminde Playwright sistem kitaplıkları gerekebilir.

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install webkit
node portal/tests/game-touch.cjs
node --test portal/tests/game-touch-guards.cjs
node portal/tests/game-touch-webkit.cjs
```

Sadece dosya denetimi için son komuta --check eklenebilir. Yeni betik listeyi game-touch.cjs dosyasından alır. Özel sayfa grubunda değişiklik olduğunda hedeflerin gözden geçirilmesini ister. Hata halinde sıfırdan farklı çıkış kodu verir.

## Fiziksel iPhone • Bekliyor

Yalnızca dış bağlantıları ve ölçümleri engellenmiş yerel QA kopyasında, sentetik değerlerle Safari'de deneyin. Cihaz modeli ve iOS sürümüyle her sonucu kaydedin.

1. Fener ve Poyraz'da duraklatın. Devam düğmesine 900 ms basın. Seçim tutamaçları veya kopyalama menüsü açılmamalı. Ardından normal dokunuşla duraklatma ve devamı kontrol edin.
2. Tablodaki düğmelere uzun basın. İstenmeyen seçim ve sistem menüsü çıkmamalı. Ranked modunda skor göndermeyin, online ve yayın sayfalarında servisleri kapalı tutun.
3. Mangala katılım alanına sentetik metin girin. Seçim, klavye, kopyalama ve yapıştırmayı doğrulayın. Arşiv paylaşım alanında salt okunur metin kopyalanabilmeli. Normal bağlantıda Safari menüsü korunmalı.
4. Dikey ve yatay konumda kaydırma, yakınlaştırma ve oyun yüzeyinde sürüklemeyi doğrulayın. Yokuş sayfasını da kontrol edin.

---

## Önceki doğrulama kaydı

### Game touch fix — 2026-12-28

Base: 26617cc9a871801903f546342276038ea5666e98.
The original Fener game suppresses selection on canvas and #pad only; the pause dialog resume button had no protection. The common stylesheet now loads at the end of head on 41 game routes (TR/EN, archives, practice and multiplayer pages). No JS, saves, audio, telemetry, site homepage, access or zoom settings change. Native text selection remains available in form inputs, editable text, share-code fields, and explicit opt-in text zones. Normal links retain native link callouts. No event cancellation is added.

Tests: game-touch.cjs 41/41 link checks; game-touch-browser.cjs 31/31 routes in isolated Chromium at 390x844 (all tested controls and editable fields computed expected styles), Fener pause / 900ms held resume / pause / resume plus desktop drag. Ten archive/online/ranked/stream routes have static checks only. HTTPS telemetry blocked in local browser. 14/16 existing suites passed; all-game-metrics and ses-tarif fail identically in untranslated baseline (Fener entry and source-doc errors). Physical iPhone native selection handles, actual WebKit, independent human gameplay still need verification. No production change. Rollback: revert this one commit; no migration or data changes.
