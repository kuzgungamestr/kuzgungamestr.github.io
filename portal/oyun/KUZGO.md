# Kuzgo: bütün oyunlarda aynı karga

Her oyunda Kuzgo olur ve oyunu gerçekten etkiler. Süs olarak köşede durması yetmez.

## Kim?
Meraklı, arsız, gece kuşu. Parlak şeylere dayanamaz, her şeyi bildiğini sanır, bazen yanılır, kaybedince bozulur ama küsmez.
- Kısa konuşur: en fazla 8 kelime. "Gak!" arada bir.
- Takılır, aşağılamaz. "Pişman olursun" olur, "beceriksiz" olmaz.
- Oyuncuya "sen" der. Türkçe karakterler tam yazılır.
- Oyun alanını ve düğmeleri kapatmaz, dokunmayı engellemez.

## Ekleme
```html
<link rel="stylesheet" href="/portal/oyun/kuzgo.css?v=1">
<script src="/portal/oyun/kuzgo.js?v=1"></script>
```
Çizim dosyaları: `/img/kuzgo.webp`, `/img/kuzgo-blink.webp`, `/portal/oyun/kuzgo-bas.webp`. Yeni bir karga çizme.

## Üç kullanım
1. **Sahnede durur, konuşur** (kart, bulmaca, masa oyunları):
```js
const k = Kuzgo.kur(kutu, {boy: 110, yan: 'sol'});      // yan: 'sol' ya da 'sag'
k.soyle('Orayı açma derim.', {hal: 'guler', sure: 2500}); // hal: guler, uzgun, dusunur
k.soyle(['Hadi bakalım.', 'Emin misin?']);              // listeden seçer, üst üste aynısını demez
k.sus();
```
2. **Oyun sürerken üstten kısa söz** (hareketli oyunlar): `Kuzgo.bildir('Parlak gördüm, aldım!')`
3. **Tuvalde uçar**: `Kuzgo.ciz(ctx, x, y, 60, saniye, {yon: 1})` (yon: -1 sola bakar)

Ötüş: `Kuzgo.gak()`. Ses dosyası `ses.js` içindedir, burada ses yapılmaz.

## Etki örnekleri
- Kutu Kapışması: teklif verir, bazen yalan söyler.
- Çatı Kuryesi: paketi kapar, kovalayıp geri alırsın. Can giderse seni taşır.
- Günün Nöbeti: telsizden yorum yapar, bazen haklı bazen haksız.
- Masa oyunları: rakip olur, hamlesinden önce yüzünden bir şey sezilir.
- Bulmacalar: parlak bir harfi ya da ipucunu kapar, doğru cevapla geri verir.
Etki kurallı ve adil olsun: oyuncu Kuzgo'nun ne yaptığını anlasın, ona karşı bir hamlesi olsun.

## Sesler (gerçek karga kayıtları, `ses.js` içinde)
`Ses.cal('gak')` düz, `gakMerak` meraklı, `gakSevin` sevinçli, `gakKiz` kızgın, `gakKisa` kısa ve alçak, `kanat` kanat çırpma. Her oyunda hazırdır. `soyle(..., {hal, ses:true})` hâle uygun olanı kendi seçer.

## Olaylara göre tepkiler

| Olay | Beden dili | Sınır |
| --- | --- | --- |
| Üst üste iki hata | Başını yana eğip oyuncuya bakar | Yardım isterse ipucu verir |
| Rekora yaklaşma | Kanatlarını açar | Hedefi örtmez |
| Yeni rekor | Bir kez havalanıp konar | Tekrar düğmesini bekletmez |
| Hareketsizlik | Gözleri kapanır | İlk girdide uyanır |
| Beklenmedik başarı | Gagası açılır | Ana ödül hareketinden sonra |
| Kıl payı kayıp | Başını kanadına gömer | Oyuncuyla alay etmez |

Birden fazla olay çakışırsa önce oyun kuralı, ardından sonuç, en son ortam tepkisi gelir. Azaltılmış harekette tek poz kullan. [Kalite standardı](../OYUN-KALITE-STANDARDI.md) geçerlidir.
