# Közbekçi v0.2 — Ses ve kabul notu
Kullanıcının mevcut 3D prototipini koruyan ses düzenlemesi. Özgün gündüz/gece/boss bestesi tekil ses kayıtlarıyla düzenlendi: flüt, çekme telli çalgı, çello, korno ve çerçeve davulu. Hazır şarkı, osilatör veya gürültü üreteci yok. Sadece gerçek örnekler ve kayıt düzenleme kullanıldı.

## Olaylar
- swing/hit/chop/stone: 3 kayıt çeşidi, saldırı/kaynak vuruşu; varyasyon, limit, tepe ölçümü.
- hurt/ice/die/roll: gerçek vuruş, buz kırılması, cam kırılması, savurma. Bu son ikisi yakın gerçek nesne tercihidir.
- boom/horn: gerçek ateş sesi, gerçek korno notası. koz/buy: çekme telli çalgı kayıtlarından kısa özgün bildirim.
- fire/wind: gerçek ateş/rüzgâr kayıtları, çapraz bitiş döngüsü. Gündüz/gece/Zemheri için üç ayrı özgün parça.
- İlk oynama dokunuşu Web Audio açar; ses kapatma, duraklatma, sayfa gizlendiğinde durdurma; 8 ses eşzamanlı sınır. Yeni izleme entegrasyonu yok.
- Kaydı sabit konumda ve gerçek mekanik çağrısında koruduk; kayıt anahtarı değişmedi. Three.js mevcut sürümü MIT lisansıyla yerel taşındı.

## Teknik test
- 1366×768, 390×844, 320×740 ve 740×390 Chromium: gerçek başlangıç, yetenek, ses kapatma/açma, ara ver/devam, girişler, 25/25 çözülmüş ses dosyası, yatay taşma ve 44 px ses düğmesi; mobil düğme çakışması yok. HTTP hata ve JS istisnası yok.
- İzole ses motoru kontrolü: gece/boss geçişleri, 12 olay, ses sınırı, durma. Tam üç gece oyun testi veya fiziksel iPhone testi değildir. İşitsel değerlendirme yok; dijital RMS/tepe ölçümleri mevcut. Kayıt, ödül/rekabet, ortak katalog değiştirilmedi.
- Bu, ana katalog kabulü değil, mevcut bağımsız prototipin paylaşılabilir ses denemesi. Kuzgo mekanik etkisi, aynı site üç ekran karşılaştırması ve gönüllü gerçek ikinci tur doğrulanmadı; ana katalog, sitemap ve arama dizinlemesi açılmadı.
- Depo tabanında fener-ve-poyraz metrics ve fener ses-tarif başlığı iki başarısız kontrol; bu ses denemesiyle ilgili değil, diğer ajanların dosyaları değişmedi.

## Doğrulanan kaynaklar
- swing: qubodup — https://freesound.org/people/qubodup/sounds/59992/ — CC0 1.0 — SHA-256 9503cb8193bcaa66f594a0f6c764359527cabbe4020f15b058ee98509e38cfb5
- wood: micahlg — https://freesound.org/people/micahlg/sounds/421928/ — CC0 1.0 — SHA-256 bde28673ac52907111749c4c6d888959bb02e70d4bdeb643e30cdc96546c6859
- chop: CamoMano — https://freesound.org/people/CamoMano/sounds/431019/ — CC0 1.0 — SHA-256 4931b810647c8254bc1310bcbbb02fe148c6b31d4abf0d47fa6a841ffa019057
- stone: aerror — https://freesound.org/people/aerror/sounds/350749/ — CC0 1.0 — SHA-256 f0acc02d5bcee8620338cb77d3f76e21cdc14476481d404a61823005755bfdee
- ice: AugustSandberg — https://freesound.org/people/AugustSandberg/sounds/677719/ — CC0 1.0 — SHA-256 6b1319fe4f31f2c7fdd1572f3ed59e9c15a0174c4e35a5207f07c8fa02557b47
- fire: HECKFRICKER — https://freesound.org/people/HECKFRICKER/sounds/729395/ — CC0 1.0 — SHA-256 2b7533bba55456bfd45b887ab94d7cc1e4e7ba330510d26131147e69f4185342
- wind: ERR0 — https://freesound.org/people/ERR0/sounds/210220/ — CC0 1.0 — SHA-256 fc4d493a07d0e64790ec9951afc1ff99f2309863ee670dd6b5fe2dd045abaeff
- boom: kingsrow — https://freesound.org/people/kingsrow/sounds/181577/ — CC0 1.0 — SHA-256 32a39e33c5d5069ab2739f26740b2273af3644101180875f775d47a5bb55720b
- hit: danlucaz — https://freesound.org/people/danlucaz/sounds/517744/ — CC0 1.0 — SHA-256 a35af73c1a8c35f1c418c638fbf0809eedabdb489fcfc51d731ae21bd060ccbb
- die: C_Rogers — https://freesound.org/people/C_Rogers/sounds/203371/ — CC0 1.0 — SHA-256 b445d3fac027d71b74f7a34c8ceff58badd107aa52c0d520811550e0c740fb76
- flute: sgossner — https://freesound.org/people/sgossner/sounds/373282/ — CC0 1.0 — SHA-256 f15c2e6ed110143eecfc68f5f37a261089f307c38c529719b2ebfd42eab25f73
- pluck: spt3125 — https://freesound.org/people/spt3125/sounds/24563/ — CC0 1.0 — SHA-256 5c5df1cf7c94c9427b7952c0b507c9843b9d96259c8a08bf74c1f75a934e06e1
- drum: cabled_mess — https://freesound.org/people/cabled_mess/sounds/345622/ — CC0 1.0 — SHA-256 ea4ebca9af670682a2f6435896c3610f8bb87be86f7de92d130bb2ac880ff1cf
- drum2: cabled_mess — https://freesound.org/people/cabled_mess/sounds/345632/ — CC0 1.0 — SHA-256 f550927ef179c654669776beb4ab8d4705af081879ff0825959b67388a523178
- cello: sgossner — https://freesound.org/people/sgossner/sounds/372845/ — CC0 1.0 — SHA-256 b3958c47fe73b9b6dbd90224fa8941f373d2cccdeb89f72473a457f092ff8ea3
- horn: sgossner — https://freesound.org/people/sgossner/sounds/373263/ — CC0 1.0 — SHA-256 818e7f5c31725982ac1a3e4bbaa201b1820f36ed4b3012bf5a200b88a1e97516

28 Aralık 00:30 TRT: Batuhan doğrudan ana kataloğa eklenmesini istedi. 20. oyun olarak TR/EN kartları, gerçek oyun görüntüsünden 840×600 kapak, Prototip/Prototype ve EN TR etiketi eklendi. Noindex ve sitemap dışı durum fiziksel kabul gerçekleşene kadar korunur; tam 8/8 kalite kabulü iddiası yok.
