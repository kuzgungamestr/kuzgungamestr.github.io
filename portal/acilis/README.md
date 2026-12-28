# kg-oyun-acilis-20261228 · Seçili oyunlar

Codex · Test adayı · 28 Aralık 2026

Açılış yalnız kendi sayfasına ekleyen oyunlarda çalışır. Mahalle Maçı ana dosyaları ve kg-mac-yenileme sahipliği korunuyor. pilot.py, c4d80f1 sürümündeki gerçek oyunla bellekte çalışan bir uyarlama sağlar. Oyun sahibi incelemesi için depo kökünde:

```sh
python3 portal/acilis/pilot.py > /tmp/mac-acilis.patch
git apply --check /tmp/mac-acilis.patch
python3 portal/acilis/test.py
```

Playwright Chromium gerekir. CHROMIUM ile yerel tarayıcı yolu verilebilir. İlk komutlar oyun dosyalarına yazmaz. Entegrasyon yetkisiyle, temiz aday dalında git apply /tmp/mac-acilis.patch kullanılır. Saha ve menüdeki mevcut Image nesneleri paylaşılır. HTML içinde sabit karşılama, oyun içeriğinde inert ve aria-busy, sonunda KuzgunAcilis çağrısı gerekir. Başlatma işlevi ilk oynanabilir kareyi hazırlamalıdır. Müzik, sayaç ve istatistik ağ cevapları açılış koşulu değildir.

Süreye bağlı sahte ilerleme yok. Çubuk gerçek kaynak adedini gösterir. 9. saniyede yeniden deneme görünür, 25. saniyede hata durumuna geçilir. Geç gelen görsel oyunu kendiliğinden başlatamaz. Azaltılmış harekette top animasyonu ve ekran geçişi kapalı.

## Chromium 143 · 28 Aralık 2026

Önce saha eksikken menü tıklanabiliyordu. Denemede saha istekleri tutuldu, hazır olana dek #app inert ve kupa saati başlamadı. Testler gerçek oyunun geçici uyarlaması üzerinde yapıldı. Rehber, durum, sonraki, ajan-gorevleri ve git apply --check geçti. Fiziksel Safari ve oyuncu kabulü açık. Yayın yapılmadı.

```
before: clickable with missing field
slow 390 760 play PASS
cup 1366 768 play PASS
small 320 600 play PASS
error retry and play PASS
fast 1366 768 play PASS
offline retry and play PASS
timeout retry and play PASS
```
