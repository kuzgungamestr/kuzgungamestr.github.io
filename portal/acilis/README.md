# Mahalle Maçı · kg-oyun-acilis-20261228

Bağlı iş kg-mac-yenileme. Açık devirle 2c4db64 pilotu c08e404 tabanındaki Türkçe oyuna bağlandı. Yalnız seçili oyun yükleyiciyi çağırır. Oyun başlangıcı menü ve saha görsellerinin çözülmesini ve yazı tiplerini bekler. Yavaş yükte 9 saniye sonra tekrar deneme görünür. 25 saniyelik zaman aşımından sonra geç gelen resim maçı başlatamaz. Kupa bağlantısı, aktif tuşlar ve menü bu sırada kilitlidir. Müzik ve ölçüm istekleri beklenmez.

Depo kökünden Playwright ile python3 portal/acilis/test.py çalıştırılır. CHROMIUM değişkeni özel tarayıcı yolunu alabilir. Test geçici sayfa yerine oyun dosyalarını kullanır.

## Chromium 143 · 28 Aralık 2026

```
duo 740 390 play PASS
slow 390 760 play PASS
cup 1366 768 play PASS
small 320 600 play PASS
error retry and play PASS
fast 1366 768 play PASS
offline retry and play PASS
timeout retry and play PASS
```

Rehber, durum, sonraki, ajan-gorevleri ve game-touch geçti. SEO denetiminde 0 hata ve 3 uyarı (kısa statik metin, öğretici başlığı, iç bağlantılar). Fiziksel Safari ve insan gözlemi bu açılış güncellemesinde yapılmadı. Oyun fiziği, kayıt anahtarları, sesler ve diğer oyunlar değişmedi.
