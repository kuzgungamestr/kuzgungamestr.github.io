# Kelime Rotası — içerik ve tasarım doğrulaması
26 Aralık 2026. 90 temalı özgün sayı, 540 yeni ipucu. Metinler ve ızgara yerleşimleri burada yazıldı; dış oyundan soru, düzen, çizim veya kod alınmadı. Eski 14 sayının metinleri ve kimlikleri korunuyor.

## Oyun tasarımı araştırması
- [NYT Crossword Help](https://help.nytimes.com/360011158491-New-York-Times-Games/360052406391-The-New-York-Times-Crossword-Puzzle) ve [arşiv](https://help.nytimes.com/360011158491-New-York-Times-Games/360051947672-New-York-Times-Crossword-Archive) — doğrudan kutuda harf, geçmiş günlük sayılar.
- [Puzzmo Cross|word Hints v2](https://blog.puzzmo.com/posts/2024/07/22/hints-v2/) — yardım katmanı, oyuncuya çözüm yolu gösterme.
- [Guardian Quick Cryptic](https://www.theguardian.com/crosswords/series/quick-cryptic) — anlaşılır özgün kelime oyunları.

## Dil ve özel terim kontrolü
- [Zemberek Türkçe kök sözlüğü](https://github.com/ahmetaa/zemberek-nlp/blob/master/morphology/src/main/resources/tr/master-dictionary.dict) — 540 yanıtın sözlükteki yazımı kontrol edildi; sözlük projeye kopyalanmadı. Sözlük eşleşmesi anlamın tek başına doğrulandığı anlamına gelmez. Güncel TDK uç noktası 503 döndürdüğünden kaynak gerektiren anlamlar için aşağıdaki yayınlara bakıldı.
- [Kubbealtı Lugati](https://www.lugatim.com/s/dolmu%C5%9F), [optik karşılık](https://lugatim.com/s/O); [MEB Basketbol okul kılavuzu](https://tbfbasketbolsporlisesi.meb.k12.tr/meb_iys_dosyalar/34/24/775964/dosyalar/2026_05/6a12ba38eb495334397880_YETENEK_SINAVIYLA_OGRENCI_ALAN_OKULLAR_KILAVUZU-20052026.pdf) — çift anlamlı araç, fotoğraf, spor terimleri.
- [FIDE satranç kuralları](https://handbook.fide.com/chapter/E012023), madde 3 ve 5 — taş hareketleri ve mat.
- [MGM meteoroloji sözlüğü](https://mgm.gov.tr/Genel/Meteorolojisozlugu.Aspx?k=aa115&m=S), [hidrometeoroloji ders kitabı](https://mgm.gov.tr/FILES/genel/kitaplar/hidrometeoroloji.pdf) — sis ve hava olayları.
- [Tarım ve Orman Bakanlığı Anlaşılabilir Arıcılık](https://samsun.tarimorman.gov.tr/Belgeler/Yayinlar/Kitaplarimiz/anlasilabilir_aricilik.pdf) — kovan, polen ve ana arı.
- [NASA Science: Sun facts](https://science.nasa.gov/sun/facts/), [What is a planet?](https://science.nasa.gov/solar-system/planets/what-is-a-planet/) — güneş, gezegen ve yörünge.
- [MEB matematik](https://kastamonuodm.meb.gov.tr/meb_iys_dosyalar/2019_02/28135928_M6-06-C.pdf) — çap ve daire.
- [ADA diş anatomisi](https://www.ada.org/-/media/project/ada-organization/ada/mouthhealthy/files/smile-smarts/ada_watchyourmouth_presentation.pdf#page=19) — kök ve mine.
- [MEB seramik atölyesi](https://www.megep.meb.gov.tr/mte_program_modul/moduller_pdf/Antik%20Form%20%C5%9Eekillendirme.pdf#page=48) — seramik sır kaplaması.
- [MEB basit elektrik devreleri](https://www.megep.meb.gov.tr/mte_program_modul/moduller_pdf/Basit%20Elektrik%20Devreleri.pdf), [temel elektrik](https://www.megep.meb.gov.tr/mte_program_modul/moduller/Biyomedikal%20Sistemlerde%20Temel%20Elektrik.pdf) — priz, fiş, anahtar, iletken, sigorta.
- [KGM trafik işaretleri yönetmeliği](https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/Trafik/KanunYonetmelik/TrafikIsaretYonetmelik.pdf#page=3) — trafik ışığı renkleri.

Bu kaynaklar belirli teknik anlamları desteklemek için kullanıldı; gündelik kelime tanımları ve mecazlar editoryal olarak yazıldı. Oyun sağlık/elektrik/trafik uygulaması için talimat vermez.

## Tramvay dönemi: sahne odaklı yeniden kurulum
- Batuhan'ın 26 Aralık 01:49 TRT rehberi ve hedef görseli: 104 aynı çözüm geometrisi; yeni 624 özgün Türkçe konuşma dili ipucu `clues-v3.tsv`, çalışma zamanı kaynağı `clues-v3.js`. Eski `puzzles.js`, `puzzles-new.js`, cevaplar ve indeksler değişmedi. Altı örnek Sabah sofrası ipucu kullanıcının rehberinden; diğerleri özgün. Kelime/konu ortak bilgisi, önceki sözlük ve cevap doğrulama kayıtları; yeni metinler kaynak sayfalarından alınmadı.
- Kutu Kapışması, Bilgi Merdiveni, Çatı Kuryesi: güncel ana dalın 390×760 gerçek tam turları. Öğrenilen ilkeler: dünyanın içinde bir eylem, fiziksel hareketin öncesi/vuruş/sonrası, Kuzgo'nun karar etkisi. Kod, karakter ya da sahne başka oyunlardan alınmadı; izinli ortak Kuzgo çizimi kullanıldı.
