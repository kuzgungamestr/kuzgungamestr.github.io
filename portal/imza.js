/* Studyo imzasi: oyunlarin MENU ekranindaki kucuk baglanti satirina "Hrafel Studio yapimi" ekler.
   Oyun surerken gorunmez, cunku satir menuyle birlikte gizlenir. sayac.js cagirir; oyun sayfasina ayrica yazma.
   Yeni oyunda da ciksin: menudeki kucuk baglanti satirina class="alt-dugmeler" ya da data-imza ver. */
'use strict';
(() => {
  const ekle = () => {
    if (document.querySelector('[data-hrafel],footer a[href^="https://hrafel.com"]')) return;
    const yer = document.querySelector('[data-imza],#menu .alt-dugmeler,#menu-view .world-links,#menu .links,footer:not([class])');
    if (!yer) return;
    const a = document.createElement('a');
    a.href = document.documentElement.lang === 'en' ? 'https://hrafel.com/en/' : 'https://hrafel.com/';
    a.dataset.hrafel = '';
    a.textContent = document.documentElement.lang === 'en' ? 'By Hrafel Studio' : 'Hrafel Studio yapımı';
    if (yer.classList.contains('alt-dugmeler')) { a.className = 'duz'; a.style.cssText = 'display:inline-flex;align-items:center'; }
    else if (yer.classList.contains('world-links')) a.style.cssText = 'display:inline-flex;align-items:center';
    else if (yer.lastElementChild) a.style.fontSize = getComputedStyle(yer.lastElementChild).fontSize;
    yer.style.flexWrap = 'wrap';
    yer.append(a);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ekle); else ekle();
})();
