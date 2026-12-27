/* Ziyaret sayaci: GoatCounter (cerezsiz). Yalniz canli sitede calisir, oyunu bekletmez.
   Ayni oyunun yayin ve tur sayfalari canonical adres uzerinden tek oyun sayilir.
   hrafel.com ayni hesabi kullanir: adresler /kuzgun ile baslar ki iki sitenin sayilari karismasin. */
'use strict';
(() => {
  if (window.kuzgunChangingLanguage) return;
  // Oyun menulerindeki Hrafel Studio imzasi (portal/imza.js) her sayfada zaten olan bu dosyadan gelir.
  const imza = document.createElement('script');
  imza.src = '/portal/imza.js?v=2';
  document.head.append(imza);
  if (!/^(www\.)?kuzgungames\.com\.tr$/.test(location.hostname)) return;
  // QA link does not increment real visitor counts. Production pages are unchanged.
  if (/^\/(en\/)?(bilgi-yarismasi|cati-kuryesi|dolmus-oyunu|fener-ve-poyraz|gunun-nobeti|hafiza-oyunu|iki-kisilik-futbol|isiklari-sondur|kazi-var|kedi-kuyrugu|kozbekci|kelime-bulmaca|kutu-yarismasi|mangala-oyna|okey-oyna|plaka-oyunu|refleks-testi|salkim-sacak|sehir-dedektifi|sekerci-dukkani|serit-kacisi|tavla-oyna)\/$/.test(location.pathname)&&/(?:^|[?&])hrafel_qa=1(?:&|$)/.test(location.search||'')) return;
  const ADLAR = {
    '/en/': 'Kuzgun Oyun English',
    '/en/iki-kisilik-futbol/': 'Street Football',
    '/en/fener-ve-poyraz/': 'Fener and Poyraz',
    '/en/refleks-testi/': 'Lightning Reflexes',
    '/en/tavla-oyna/': 'Classic Backgammon',
    '/en/cati-kuryesi/': 'Rooftop Courier',
    '/': 'Kuzgun Oyun ana sayfa',
    '/bilgi-yarismasi/': 'Bilgi Merdiveni',
    '/cati-kuryesi/': 'Çatı Kuryesi',
    '/dolmus-oyunu/': 'Mahalle Dolmuşu',
    '/fener-ve-poyraz/': 'Fener ve Poyraz',
    '/gunun-nobeti/': 'Günün Nöbeti',
    '/hafiza-oyunu/': 'Çiftini Bul',
    '/iki-kisilik-futbol/': 'Mahalle Maçı',
    '/isiklari-sondur/': 'Işıkları Söndür',
    '/kazi-var/': 'Kazı Var',
    '/kedi-kuyrugu/': 'Kedi Kuyruğu',
    '/kozbekci/': 'Közbekçi',
    '/kozbekci/SESLER.html': 'Közbekçi - ses kaynakları',
    '/salkim-sacak/': 'Salkım Saçak',
    '/sekerci-dukkani/': 'Şekerci Dükkânı',
    '/kelime-bulmaca/': 'Kelime Rotası',
    '/kutu-yarismasi/': 'Kutu Kapışması',
    '/mangala-oyna/': 'Mangala',
    '/mangala-oyna/taktik.html': 'Mangala: Günün Hamlesi',
    '/okey-oyna/': 'Okey',
    '/plaka-oyunu/': 'Plaka Kapışması',
    '/plaka-oyunu/yayin.html': 'Plaka Kapışması: yayın',
    '/refleks-testi/': 'Yıldırım Refleks',
    '/sehir-dedektifi/': 'Şehir Dedektifi',
    '/serit-kacisi/': 'Şerit Kaçışı',
    '/tavla-oyna/': 'Klasik Tavla',
    '/tavla-oyna/taktik.html': 'Tavla: Günün Hamlesi'
  };
  const asil = document.querySelector('link[rel="canonical"][href]');
  const yol = asil ? new URL(asil.href).pathname : location.pathname;
  window.goatcounter = { path: '/kuzgun' + yol, title: ADLAR[yol] || document.title };
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = 'https://kuzgungames.goatcounter.com/count';
  document.head.append(s);
})();
