# Şerit Kaçışı ses olayları
Oyun `Ses.cal('ad', n)` çağırır (portal/oyun/ses.js), sayfa `data-sound-profile="serit"`. Yer: şehirler arası yol, sarı ralli arabası, tavanında Kuzgo. Oyun hızlı: sesler kısa, üst üste binince boğmamalı.
- dokun: düğme (ortak)
- motor: araba çalışır ve kalkar, 1-1,3 sn (yolun başında bir kez)
- gec: şerit değiştirme, kısa lastik ya da hava sesi, 0,15-0,2 sn, çok kısık (en sık çalan ses, en az 4 çeşit)
- kil: kıl payı geçiş, yanından geçen arabanın "vın"ı, bazen kısa korna, 0,4-0,6 sn (n: üst üste kaçıncı)
- ceviz: tekerlek altında ceviz kırılması, kuru çıtırtı, 0,15-0,25 sn, en az 4 çeşit (art arda dörder dörder çalar)
- bidon: benzin bidonu alma, teneke tık ve kısa lıkırtı, 0,5 sn
- hazir: turbo doldu, kısa ve temiz bir işaret (çan ya da metal tık), 0,3 sn
- turbo: turbo açılır, üfleme ve motor yüklenmesi, 1-1,5 sn
- savur: turboyla arabaya çarpıp uçurma, tok kaporta sesi, neşeli, 0,4-0,6 sn, en az 3 çeşit
- carp: kaza, fren ve kaporta, 0,8-1 sn
- sinyal: dolmuş sinyal veriyor, 3 tık, 0,6 sn, kısık
- koyun: sürü, bir iki meleme, 0,8-1 sn
- rampa: tahta rampaya vurup havalanma, 0,4 sn
- indi: yere iniş, süspansiyon ve lastik, 0,3 sn
- az: benzin bitiyor uyarısı, iki kısa ding, 0,6 sn
- kazan / kaybet: ortak
- Kuzgo'nun kanat, gakSevin, gakMerak, gakKiz sesleri de kullanılır

## Sürekli motor sesi (yeni özellik isteği, olursa çok fark eder)
Yarış oyununda motor susunca oyun boş kalıyor. ses.js'e sürekli çalan bir kayıt eklenebilirse oyun şöyle çağırır:
`Ses.dongu?.('motorDongu', hiz, ses)` her 0,1 sn'de bir; hiz 0,8-1,6 arası çalma hızı, ses 0-1 arası düzey. `Ses.dongu?.(null)` susturur.
Kayıt: içeriden ya da arkadan sabit devirli gerçek araba motoru, başı sonu dikişsiz, 2-4 sn, kısık ve yumuşak (tiz değil). Yoksa oyun onsuz da çalışır.
