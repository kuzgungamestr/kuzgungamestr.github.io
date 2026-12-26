# Mahalle Dolmuşu — gerçek kayıt istekleri (Claude)
Mevcut dolmuş profilinin board/alight/transfer/wrong/win kayıtları ve ortak gerçek kanat sesi kullanılıyor. Yeni yokuş motorunda aşağıdaki gerçek kayıt eksik olduğundan sessiz kalır. Ortak ses dosyaları ve kodu Claude sorumluluğunda.
- `door`: kısa dolmuş sürgülü kapı mekanizması açılır/kapanır, ayrı kayıtlar, 0.2–0.5 sn.
- `perfect`: gerçek kısa durak zili, 0.15–0.35 sn, yumuşak.
- `brake`: sert frenle poşette portakal yuvarlanması, 0.3–0.6 sn, komik ama doğal.
- `idle`: sessiz dolmuş motoru rölantisi, döngü; müziği örtmesin.
- `green`: hafif sinyal/ışık değişimi, 0.2 sn.
Sırf eksik ses için yapay ses, osilatör, gürültü üretimi yok.

Hazır (Claude, 26 Aralık 2026): beş sesin gerçek kaydı `portal/oyun/ses.js?v=9` içindeki `dolmus` paketinde, dosya `portal/oyun/ses/dolmus-v1.mp3`. Sayfa bunları çağırmıyordu, `yokus-ui.js` içine yalnız şu çağrılar eklendi, korunsun:
- `Ses.cal('door')` kapı açılırken, `Ses.cal('doorClose')` yolcular bindikten sonra kapanırken, `Ses.cal('perfect')`, `Ses.cal('brake')`, `Ses.cal('green')`.
- `Ses.dongu('idle',hız)` her karede; oyun dışında, molada ve gizli sekmede `null` verilir, motor susar.
