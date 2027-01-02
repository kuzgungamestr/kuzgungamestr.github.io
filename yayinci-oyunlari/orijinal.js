'use strict';
// Only canonical game routes. Never build a URL from an untrusted query parameter.
const games = Object.freeze({
  plaka: { name: 'Plaka Kapışması', original: '/plaka-oyunu/', classic: '/plaka-oyunu/yayin.html' },
  miras: { name: 'Şehir Dedektifi', original: '/sehir-dedektifi/', classic: '/sehir-dedektifi/?yayin=1' },
  lezzet: { name: 'Lezzet Dosyaları', original: '/sehir-dedektifi/?tema=lezzet', classic: '/sehir-dedektifi/?tema=lezzet&yayin=1' },
  bilgi: { name: 'Bilgi Merdiveni', original: '/bilgi-yarismasi/', classic: '/bilgi-yarismasi/?yayin=1' },
  kutu: { name: 'Kutu Kapışması', original: '/kutu-yarismasi/', classic: '/kutu-yarismasi/?yayin=1' },
  nobet: { name: 'Günün Nöbeti', original: '/gunun-nobeti/' },
  kelime: { name: 'Kelime Rotası', original: '/kelime-bulmaca/' },
  hafiza: { name: 'Çiftini Bul', original: '/hafiza-oyunu/' },
  isik: { name: 'Işıkları Söndür', original: '/isiklari-sondur/' },
  refleks: { name: 'Yıldırım Refleks', original: '/refleks-testi/' },
  kazi: { name: 'Kazı Var', original: '/kazi-var/' },
  fener: { name: 'Fener ve Poyraz', original: '/fener-ve-poyraz/' },
  mac: { name: 'Mahalle Maçı', original: '/iki-kisilik-futbol/' },
  satranc: { name: 'Kuzgun Satranç', original: '/satranc-aksam-masasi/' },
  tavla: { name: 'Klasik Tavla', original: '/tavla-oyna/' },
  mangala: { name: 'Mangala', original: '/mangala-oyna/' },
  okey: { name: 'Kahve Masası: Okey', original: '/okey-oyna/' }
});
const id = new URLSearchParams(location.search).get('oyun');
const $ = id => document.getElementById(id);
if (Object.hasOwn(games, id)) {
  const game = games[id], stage = $('stage'), frame = $('game'), layout = $('layout'), full = $('fullscreen');
  $('name').textContent = game.name;
  document.title = game.name + ' · Yayıncı Odası | Kuzgun Oyun';
  frame.title = game.name + ' — orijinal oyun';
  $('direct').href = game.original;
  // Only the original five have dedicated legacy host screens.
  if (game.classic) {
    $('classic').href = game.classic;
    $('host').href = '/yayinci-oyunlari/studio.html?oyun=' + id;
    $('alternatives').hidden = false;
  } else {
    $('alternatives').hidden = true;
  }
  $('choose').hidden = true;
  $('actions').hidden = $('info').hidden = stage.hidden = false;
  // Same-origin original page: leave its menus, controls, engine, audio and storage untouched.
  frame.src = game.original;
  layout.addEventListener('click', () => {
    const wide = stage.classList.toggle('wide');
    layout.setAttribute('aria-pressed', String(wide));
    layout.textContent = wide ? 'Pencereye sığdır' : '16:9 sahne';
  });
  if (!stage.requestFullscreen) full.hidden = true;
  full.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === stage) await document.exitFullscreen();
      else await stage.requestFullscreen();
      $('message').textContent = '';
    } catch {
      $('message').textContent = 'Tam ekran desteklenmiyor. Ayrı pencereyi kullanabilirsin.';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    full.textContent = document.fullscreenElement === stage ? 'Tam ekrandan çık' : 'Tam ekran';
  });
} else if (id !== null) {
  $('status').textContent = 'Bu yayın formatı bulunamadı. Listeden bir oyun seç.';
}
